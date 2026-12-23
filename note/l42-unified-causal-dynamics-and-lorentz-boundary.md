# Unified Causal Quantum Dynamics on $`D_{3,1} \subset L_{4,2}`$ and Universal Radiative Lorentz Boundary

## Executive Summary

This study investigates three structural boundaries (`B-23`, `B-45`, and `B-41`) on the $`D_{3,1}`$ sublattice of the Lorentzian $`AdS_5`$ parent lattice $`L_{4,2} = D_{3,1} \oplus U`$, pairing one deterministic computational lab (`code/physics/l42-unified-causal-dynamics-and-lorentz-boundary-lab.ts`), a fail-closed verifier with paired negative controls and 6/6 killed mutants (`test/verify/l42-unified-causal-dynamics-and-lorentz-boundary-lab.ts`, 150 fail-closed assertions, 0 failures, bit-identical stdout across repeated runs), and three custom-axiom-free Lean `4.35.0` public headline theorems (`code/proof/Vibe/L42UnifiedCausalDynamicsAndLorentzBoundary.lean`, 0 errors, 0 warnings, 0 external-kernel portability traps).

The verified findings establish sharp constructive resolutions alongside explicit open boundaries:

1. **Fixed-clock $`D_{3,1}`$ gauge-covariant dynamics breaks the 0-link `B-23` lock, while single-spinor $`2T`$ double-cover monodromy is cleanly separated from many-body `B-45` exchange statistics.** On the exact $`6 + 12 + 6 = 24`$ minimal $`D_4`$ shell (6 future null rays at $`\Delta t = +1, \eta = 0`$, 12 spacelike $`D_3`$ links at $`\Delta t = 0, \eta = +2`$, 6 past null rays, with 24/24 ordered orthogonal null-ray differences landing in the 12 spacelike $`D_3`$ links), Part A tests four distinct fixed-clock operators transparently:
   - **Operator 1 (288-dim dense $`2 \times 2 \times 2`$ $`U_{\dagger}`$ on $`\mathbb{C}^6_{\mathrm{null}} \otimes \mathbb{C}^2_{\mathrm{Weyl}} \otimes \mathbb{C}^3_{\mathrm{matter}}`$):** achieves exact unitarity ($`\lVert U_{\dagger}^{\dagger} U_{\dagger} - I \rVert_F = 1.811 \times 10^{-14}`$), exact local non-Abelian gauge covariance under both $`2T = \mathrm{SL}(2, 3)`$ ($`2.107 \times 10^{-15}`$) and continuous $`\mathrm{SU}(2)`$ ($`5.923 \times 10^{-15}`$), and fails strongly when links are frozen to identity (0-link `B-23` control violation 18.761663).
   - **Operator 2 (96-dim 2-site non-static $`2T`$ quantum-link operator $`U_{\mathrm{dyn}} = U_E U_{\mathrm{hop}}`$ on $`\mathbb{C}^2_{\mathrm{site}} \otimes \mathbb{C}^2_{\mathrm{color}} \otimes \mathbb{C}[2T]`$):** combines covariant hopping $`U_{\mathrm{hop}}`$ with a conjugation-invariant electric-field link kinetic step $`U_E = \exp(i \varepsilon H_E)`$ built from the order-6 conjugacy class $`C_4 = \{\pm Q_i, \pm Q_j, \pm Q_k\}`$ ($`\lVert U_E^{\dagger} U_E - I \rVert_F = 2.706 \times 10^{-14}`$), commutes with both site Gauss generators $`G_0(g)`$ ($`1.797 \times 10^{-14}`$) and $`G_1(g)`$ ($`1.797 \times 10^{-14}`$) across all 24 elements of $`2T`$, is genuinely non-static ($`\lVert [U_E, U_{\mathrm{hop}}] \rVert_F = 8.540598`$), and fails $`G_0`$ commutation when links are frozen (13.856406).
   - **Operator 3 (4,116-dim $`7 \times 7 \times 7`$ sparse 3D $`\mathrm{SU}(2)`$-linked light-cone walk on $`\mathbb{C}^6_{\mathrm{ray}} \otimes \mathbb{C}^2_{\mathrm{doublet}}`$):** exhibits $`0.000 \times 10^{+0}`$ spacelike leakage at $`t = 1, 2`$ with norm preservation $`1.110 \times 10^{-15}`$.
   - **Operator 4 (128-site 1D null-channel 2-wavepacket scattering walk):** achieves exact 2-body ring unitarity ($`1.020 \times 10^{-16}`$), unitary nontrivial scattering ($`\lVert S^{\dagger} S - I \rVert \le 4.88 \times 10^{-16}`$, $`\lVert S - I \rVert = 1.778\text{–}1.930`$ vs $`\le 1.17 \times 10^{-15}`$ free control), exact optical theorem ($`\le 4.44 \times 10^{-16}`$), and dual-method live wavepacket agreement (`8.14e-4..1.53e-2`).
   - **Single-spinor $`2T`$ double-cover $`2\pi`$ rotational monodromy:** verified via both exact group square $`Q_i^2 = -I_2`$ ($`-1.000000000000`$) and a 32-step discretized $`\mathrm{SU}(2)`$ rotational path ($`-1.000000000000`$), contrasted with $`+1.000000000000`$ on the paired $`A_4 \subset \mathrm{SO}(3)`$ bosonic control. This does not yet establish many-body fermionic 2-defect exchange statistics inside $`U_{\dagger}`$ (`B-45` remains open for dynamical multi-defect braiding).
2. **Exact universal finite-degree radiative Lorentz floor (`B-41` root obstruction) versus foliation-free Poisson causal-set escape.** Exact `BigInt` rational linear algebra and Lean `4.35.0` prove that ANY finite-degree local stencil on $`D_{3,1}`$ fails closure under $`\Lambda_{xy} \in \mathrm{SO}^+(3, 1; \mathbb{Z})`$ ($`\gamma = 3`$, orbit growth $`\ge 4 \cdot 5^m`$, escaping $`18/24`$ vectors at $`R = 1`$, $`36/48`$ at $`R = 2`$, and 106/144 at $`R = 3`$) while preserving all 5 spatial $`O_h = W(B_3)`$ generators. Under $`O_h`$ alone, the space of traceless mixed $`(1, 1)`$ rank-2 tensors is strictly 1-dimensional, spanned by $`\mathrm{diag}(-3/4, 1/4, 1/4, 1/4)`$ (live $`O_h`$ commutator residue $`0.000 \times 10^{+0}`$, lowered symmetric form $`\mathrm{diag}(3/4, 1/4, 1/4, 1/4)`$ with speed splitting $`T_{00} + T_{11} = 1 \neq 0`$), whereas adjoining $`\Lambda_{xy}`$ collapses every invariant rank-2 tensor to $`c \eta`$ and annihilates every traceless tensor identically ($`\dim = 0`$). In Wick-rotated Euclidean 4D Brillouin-zone 1-loop self-energy calculations ($`G(k) = (K_E(k) + m_{\mathrm{IR}}^2)^{-1}`$, dual-method analytic vs finite-difference agreement $`\le 5.74 \times 10^{-8}`$), the single-species $`R = 1`$ shell exhibits accidental Euclidean $`W(F_4)`$ $`k_0 \leftrightarrow k_1`$ cancellation (`-1.30e-18`, matching the Euclidean $`\mathbb{Z}^4`$ control `-6.51e-19`), whereas every non-$`W(F_4)`$ finite-degree rule produces a nonzero radiative splitting (`-8.996e-4` for fixed-clock $`D_3`$, `-1.569e-2` for 6-ray octahedral Weyl, `+5.647e-4` for 2-species $`R = 1 \times D_3`$, and `+7.961e-5 / +3.087e-4` for single-species Minkowski-interval-weighted $`R = 2, 3`$ shells). Explicit matrix conjugation $`\Lambda^T (\eta \cdot lv) \Lambda`$ verifies the analytical rank-2 tensor projection factors $`11.666667\times`$ at $`\gamma = 3`$ and $`65.000000\times`$ at $`\gamma = 7`$ ($`0.000 \times 10^{+0}`$ error). Conversely, foliation-free Poisson-sprinkled 3+1D causal sets ($`N = 200\text{–}2{,}000`$, 24 native boosted-diamond realizations per frame) evaluated solely via the intrinsic discrete poset Johnston-type causal-matrix resolvent $`K_R(C) = (1/N) C (I + (4/N) C)^{-1}`$ (linear-solve residual $`1.11 \times 10^{-16}`$, distinct from Johnston's continuum-matched 4D Hasse link propagator) preserve the causal matrix identically (0 diffs) and $`I_{\mathrm{Johnston}}(C)`$ to $`\le 2.43 \times 10^{-17}`$ under $`\Lambda_{xy}`$ and $`\Lambda_{111}`$, recover Myrheim-Meyer dimension 3.983 at $`N = 2{,}000`$, scale in RMS variance as $`N^{-0.4751}`$ (theory $`-0.5000`$), and stay statistically frame-consistent (`0.95%..5.16%` finite-sample fluctuations) against a `53.48%..59.20%` boost-frame shift when preferred-frame coordinate-time weighting $`\exp(-1.5 t'^2)`$ is introduced.
3. **Warped 5D $`\{3, 3, 3, 4, 3\}`$ horosphere IR-RG suppression dichotomy.** With the algebraically defined golden-ratio cell warp factor $`\lambda = \varphi^2 = (3 + \sqrt{5}) / 2 = 2.618033988750`$ over $`N_{\mathrm{cells}} = 41`$ discrete radial cells ($`z_{\mathrm{IR}} = \lambda^{41} = 1.3708 \times 10^{17}`$, 17.14 decades), an $`O(10^{-2})`$ UV finite-degree $`O_h`$ radiative splitting is suppressed to $`7.571 \times 10^{-18} < 10^{-16} << 10^{-15}`$ (Crab Nebula bound) whenever $`\gamma_{\mathrm{LV}} \ge 15/17`$ (0.882353), while $`\gamma_{\mathrm{LV}} = 0.75`$ stays exposed ($`1.404 \times 10^{-15}`$). Across bulk localization parameter $`c`$, deep IR-localized modes ($`c \le 1/17`$) pass under both continuous and discrete overlaps ($`\le 6.680 \times 10^{-18}`$ continuous, $`\le 4.332 \times 10^{-18}`$ discrete), whereas UV-localized modes ($`c > 1/2`$) hit an unsuppressed $`O(1)`$ overlap floor ($`F_{\mathrm{UV}}^{cont} > 2c - 1`$, $`F_{\mathrm{UV}}^{disc} > 1 - \lambda^{1 - 2c}`$) leaving $`|\Delta c_{\mathrm{IR}}|`$ exposed 12 to 13 orders of magnitude above $`10^{-15}`$.

## Scope and Limitations

**Scope:**
- Exact algebraic and numerical verification of four fixed-clock $`D_{3,1} \subset L_{4,2}`$ operators (dense 288-dim $`U_{\dagger}`$ gauge covariance, 96-dim non-static $`2T`$ quantum-link Gauss law with electric-field step $`U_E`$, 4,116-dim 3D $`\mathrm{SU}(2)`$-linked light-cone walk, and 128-site 1D 2-wavepacket scattering walk) plus single-spinor $`2T`$ $`2\pi`$ rotational double-cover monodromy versus $`A_4`$ control.
- Exact `BigInt` and Lean `4.35.0` classification of $`O_h`$-invariant vs $`\langle O_h, \Lambda_{xy}\rangle`$-invariant traceless rank-2 Lorentz tensors, finite-degree $`D_{3,1}`$ stencil non-closure under $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$, Wick-rotated Euclidean 4D Brillouin-zone 1-loop radiative speed splitting across single-species and coupled models, foliation-free native boosted-diamond Poisson causal-set intrinsic Johnston poset observables and $`O(N^{-1/2})`$ scaling, and exact warped 5D $`\{3, 3, 3, 4, 3\}`$ IR-RG suppression vs UV-localization exposure bounds.

**Does not prove:**
- Many-body fermionic 2-defect exchange statistics inside $`U_{\dagger}`$ (`B-45` remains distinct from single-spinor $`2T`$ double-cover $`2\pi`$ rotational monodromy).
- Foliation-free dynamics for the fixed-clock $`D_{3,1}`$ operators in Part A (foliation-free Lorentz covariance is demonstrated strictly via the Poisson-sprinkled causal set in Part B, using the causal-matrix resolvent $`K_R(C)`$ rather than Johnston's continuum-matched 4D Hasse link propagator).
- Re-derivation of $`warpLambda = (3 + \sqrt{5}) / 2`$ from the $`\{3, 3, 3, 4, 3\}`$ Coxeter transfer matrix (it is defined algebraically in the Lean module and lab).
- Non-perturbative continuum interacting 4D QFT limits, dynamical 3+1D multi-particle bound-state scattering across the full 36-dimensional per-site register, or all-loop RG beta functions in curved discrete 5D honeycombs.
- Automatic dynamical emergence of $`\gamma_{\mathrm{LV}} \ge 15/17`$ for every Standard Model sector without bulk localization constraints (UV-localized modes $`c > 1/2`$ are proved to remain exposed).

## Parameter Disclosure

- **Part A (Fixed-Clock $`D_{3,1}`$ Operators):** $`k_{\mathrm{continuous}} = 4`$ ($`g_{\mathrm{plaq}} = 0.65`$, $`eps_E = 0.45`$, $`theta = 0.55`$, $`g_{\mathrm{int}} = 1.15`$), $`k_{\mathrm{discrete}} = 4`$ (6 future null rays, 12 spacelike $`D_3`$ links, $`|2T| = 24`$, per-site register dimension 36).
- **Part B (Lorentz Boundary):** $`k_{\mathrm{continuous}} = 3`$ ($`m_{\mathrm{IR}} = 0.50`$, $`m_0 = 2.0`$, $`gamma_{\mathrm{LV}} = 15/17`$), $`k_{\mathrm{discrete}} = 4`$ (truncated $`D_{3,1}`$ shells $`R = 1, 2, 3`$, 4D Brillouin-zone grids $`N_{\mathrm{grid}} = 8, 10, 12, 16`$, causal-set sizes $`N_{\mathrm{cs}} = 200, 500, 1000, 2000`$, warped bulk depth $`N_{\mathrm{cells}} = 41`$).

## Part A: Four Fixed-Clock $`D_{3,1}`$ Operators and Single-Spinor $`2T`$ Monodromy

| Operator / Structure | Verified Observable | Control / Benchmark |
| --- | --- | --- |
| $`D_{3,1} \subset L_{4,2}`$ minimal shell | 6 future null + 12 spacelike $`D_3`$ + 6 past null (24), 24/24 orth pairs in $`D_3`$ | 4th-moment anisotropy $`+6`$ vs $`-12`$, `2:1` Euclidean $`D_4`$ sum $`= 0`$ |
| $`2T = \mathrm{SL}(2, 3)`$ double cover | $`\vert 2T\vert = 24`$, $`\vert A_4\vert = 12`$, $`2\pi`$ spinor square $`-1.000000000000`$ (32-step path $`-1.000000000000`$) | $`A_4`$ boson control $`+1.000000000000`$ (32-step path $`+1.000000000000`$) |
| Op 1: Dense $`2 \times 2 \times 2`$ $`U_{\dagger}`$ ($`\dim = 288`$) | $`\lVert U_{\dagger}^{\dagger} U_{\dagger} - I \rVert_F = 1.811 \times 10^{-14}`$, $`2T`$ cov $`2.107 \times 10^{-15}`$, $`\mathrm{SU}(2)`$ cov $`5.923 \times 10^{-15}`$ | 0-link `B-23` control violation 18.761663 |
| Op 2: 2-site $`2T`$ quantum link ($`\dim = 96`$) | $`\lVert [U_{\mathrm{dyn}}, G_0] \rVert_F = 1.797 \times 10^{-14}`$, $`\lVert [U_{\mathrm{dyn}}, G_1] \rVert_F = 1.797 \times 10^{-14}`$, $`\lVert [U_E, U_{\mathrm{hop}}] \rVert_F = 8.540598`$ | $`\lVert U_E^{\dagger} U_E - I \rVert_F = 2.706 \times 10^{-14}`$, 0-link $`G_0`$ violation 13.856406 |
| Op 3: 3D $`7 \times 7 \times 7`$ $`\mathrm{SU}(2)`$ walk ($`\dim = 4{,}116`$) | Spacelike max $`0.000 \times 10^{+0}`$ ($`t = 1, 2`$), `norm_err_t2 = 1.110e-15` | Null-shell min 0.4082 ($`t = 1`$), 0.1361 ($`t = 2`$) |
| Op 4: 1D 2-body scattering ($`g_{\mathrm{int}} = 1.15`$) | $`\lVert S^{\dagger} S - I \rVert \le 4.88 \times 10^{-16}`$, $`\lVert S - I \rVert = 1.778\text{–}1.930`$, optical err $`\le 4.44 \times 10^{-16}`$ | Free control $`\le 1.17 \times 10^{-15}`$, live packet err `8.14e-4..1.53e-2` |

## Part B: Universal Radiative Lorentz Floor vs Causal-Set Escape & Warped 5D IR-RG

### B1. Wick-Rotated Euclidean 1-Loop Radiative Speed Splitting ($`N = 12`$, $`m_{\mathrm{IR}} = 0.50`$)

Here $`Pi(p) = int_{BZ_4} (d^4k / (2\pi)^4) G_A(k) G_B(p - k)`$ uses Wick-rotated Euclidean propagators $`G(k) = (K_E(k) + m_{\mathrm{IR}}^2)^{-1}`$. Single-species `d31_shell_R1_single` cancels to $`10^{-18}`$ because fixing $`c_{\mathrm{tree}} = 1`$ on its two $`O_h`$ orbits restores accidental Euclidean $`W(F_4)`$ $`k_0 \leftrightarrow k_1`$ symmetry, whereas 2-species coupling ($`d31_{\mathrm{shell},\mathrm{R1},x,\mathrm{d3},\mathrm{coupled}}`$) and single-species Minkowski-weighted $`R = 2, 3`$ shells break $`k_0 \leftrightarrow k_1`$ and yield nonzero splittings. The $`\gamma = 3, 7`$ columns are analytical rank-2 tensor projections $`((\gamma^2 - 1/4) / (3/4)) |\Delta c / g^2|`$ ($`11.666667\times`$ and $`65.000000\times`$), verified against explicit matrix conjugation $`\Lambda^T (\eta \cdot lv) \Lambda`$ to $`0.000 \times 10^{+0}`$.

| Discrete Dynamics ($`G_A \times G_B`$) | $`\Delta c / g^2`$ (Analytic) | $`\Delta c / g^2`$ (Finite Diff) | Dual $`\vert diff\vert`$ | Rank-2 Proj ($`\gamma = 3`$) | Rank-2 Proj ($`\gamma = 7`$) |
| --- | --- | --- | --- | --- | --- |
| `z4_euclidean_control` (single) | `-6.505213e-19` | `-5.701886e-10` | $`5.701886 \times 10^{-10}`$ | $`7.589 \times 10^{-18}`$ | $`4.228 \times 10^{-17}`$ |
| `octahedral_d3_fixed_clock` (single) | `-8.995528e-4` | `-8.995562e-4` | $`3.424742 \times 10^{-9}`$ | $`1.049 \times 10^{-2}`$ | $`5.847 \times 10^{-2}`$ |
| `octahedral_6ray_weyl` (single) | `-1.569405e-2` | `-1.569410e-2` | $`5.739749 \times 10^{-8}`$ | $`1.831 \times 10^{-1}`$ | $`1.020 \times 10^{+0}`$ |
| `d31_shell_R1_single` (24 vecs, $`W(F_4)`$) | `-1.301043e-18` | `+1.425472e-9` | $`1.425472 \times 10^{-9}`$ | $`1.518 \times 10^{-17}`$ | $`8.457 \times 10^{-17}`$ |
| $`d31_{\mathrm{shell},\mathrm{R1},x,\mathrm{d3},\mathrm{coupled}}`$ ($`R1 \times D_3`$) | `+5.647187e-4` | `+5.647156e-4` | $`3.058594 \times 10^{-9}`$ | $`6.588 \times 10^{-3}`$ | $`3.671 \times 10^{-2}`$ |
| `d31_shell_R2` (48 vecs, single) | `+7.961373e-5` | `+7.961662e-5` | $`2.888593 \times 10^{-9}`$ | $`9.288 \times 10^{-4}`$ | $`5.175 \times 10^{-3}`$ |
| `d31_shell_R3` (144 vecs, single) | `+3.086716e-4` | `+3.086715e-4` | $`8.233357 \times 10^{-11}`$ | $`3.601 \times 10^{-3}`$ | $`2.006 \times 10^{-2}`$ |

Grid convergence for `octahedral_d3_fixed_clock` across $`N = 8, 10, 12, 16`$: $`-5.809 \times 10^{-4} \to -7.986 \times 10^{-4} \to -8.996 \times 10^{-4} \to -9.646 \times 10^{-4}`$.

### B2. Foliation-Free Poisson Causal-Set Escape (24 Native Boosted-Diamond Realizations per Frame)

All observables are computed purely from the discrete causal matrix $`C`$ (zero continuum proper-time coordinates): the Johnston-type causal-matrix resolvent $`K_R(C) = (1/N) C (I + (4/N) C)^{-1}`$ (triangular-solve residual $`1.11 \times 10^{-16}`$, distinct from Johnston's continuum-matched 4D Klein-Gordon propagator built from the Hasse link matrix $`L`$), 3-chain fraction $`R_3(C)`$, and Myrheim-Meyer dimension $`d_{\mathrm{MM}}`$. Boosted ensembles are sampled natively inside $`\Lambda(D)`$ using boosted null-aligned coordinates and boosted light-cone inequalities $`p' \prec x' \prec q'`$. The preferred-frame negative control applies the same coordinate-time density $`\exp(-1.5 t'^2)`$ in rest ($`\gamma = 1`$) versus $`\Lambda_{xy}`$ ($`\gamma = 3`$) frames and records the resulting shift in $`I_{\mathrm{Johnston}}(C)`$.

| $`N`$ | Exact $`C`$ Diff ($`\gamma = 3, 7`$) | Exact $`K_R`$ Diff ($`\gamma = 3, 7`$) | $`d_{\mathrm{MM}}`$ | $`R_3`$ | RMS ($`I_{\mathrm{Johnston}}`$) | Native Bias ($`\gamma = 3, 7`$) | Biased Shift ($`\gamma = 1 \to 3`$) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 200 | $`(0, 0)`$ | `(2.602e-18, 2.602e-18)` | 3.953 | 0.00302 | $`1.938 \times 10^{-3}`$ | `(1.06%, 5.16%)` | 53.48% |
| 500 | $`(0, 0)`$ | `(3.469e-18, 3.469e-18)` | 3.991 | 0.00301 | $`1.198 \times 10^{-3}`$ | `(0.95%, 1.40%)` | 59.20% |
| `1000` | $`(0, 0)`$ | `(8.674e-18, 1.388e-17)` | 3.987 | 0.00282 | $`7.393 \times 10^{-4}`$ | `(2.87%, 1.78%)` | 56.73% |
| `2000` | $`(0, 0)`$ | `(2.429e-17, 2.082e-17)` | 3.983 | 0.00301 | $`6.898 \times 10^{-4}`$ | `(4.96%, 4.86%)` | 55.93% |

Fitted RMS statistical scaling exponent: $`-0.4751`$ (theoretical $`O(N^{-1/2}) = -0.5000`$).

### B3. Coupled 5D $`\{3, 3, 3, 4, 3\}`$ Warped Horosphere IR-RG Dichotomy ($`N_{\mathrm{cells}} = 41`$, $`z_{\mathrm{IR}} = 1.371 \times 10^{17}`$)

- **RG Flow ($`|\Delta c_{\mathrm{UV}}| = 10^{-2}`$):** $`\gamma_{\mathrm{LV}} = 0.75 \to 1.404 \times 10^{-15}`$ (EXPOSED), $`\gamma_{\mathrm{LV}} = 15/17 \to 7.571 \times 10^{-18}`$ (PASS, $`< 10^{-16}`$), $`\gamma_{\mathrm{LV}} = 1.00 \to 7.295 \times 10^{-20}`$ (PASS), $`\gamma_{\mathrm{LV}} = 1.20 \to 2.727 \times 10^{-23}`$ (PASS).
- **Bulk Localization Scan ($`c`$, reporting both continuous AdS₅ overlap $`|\Delta c_{\mathrm{IR}}(cont)|`$ and discrete cell-sum overlap $`|\Delta c_{\mathrm{IR}}(disc)|`$):** $`c = -0.50, 0.00, 1/17`$ (`IR_localized`) pass (`1.064e-36 / 4.545e-37`, `7.295e-20 / 4.508e-20`, `6.680e-18 / 4.332e-18`), $`c = 0.25`$ gives `1.350e-11 / 1.032e-11` (EXPOSED), $`c = 0.50`$ (`critical_flat`) gives `2.534e-4 / 2.381e-4` (EXPOSED), and $`c = 0.60, 0.75, 1.00`$ (`UV_localized`) saturate the $`O(1)`$ continuous floor `2c - 1` (`0.20, 0.50, 1.00`) giving `2.001e-3 / 1.751e-3`, `5.000e-3 / 3.820e-3`, and `1.000e-2 / 6.180e-3` (EXPOSED).

## Part C: Lean `4.35.0` Formalization

Module: `code/proof/Vibe/L42UnifiedCausalDynamicsAndLorentzBoundary.lean`
- Headline theorems (3, custom-axiom-free, `0 sorry`, `0 axiom`, `0 native_decide`, `0 open Classical`, 0 warnings, 0 findings under `task/check-lean-hygiene.ts --strict-portability`):
  1. `Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary.thm_l42_unified_spinor_link_gauss_and_monodromy`
  2. `Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary.thm_l42_universal_finite_degree_lorentz_tensor_floor`
  3. `Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary.thm_l42_warped_ir_lorentz_suppression_dichotomy`

## Reproduction Commands

```bash
npx tsx --no-warnings=ExperimentalWarning test/verify/l42-unified-causal-dynamics-and-lorentz-boundary-lab.ts
(cd code/proof && lake build Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary)
npx tsx --tsconfig tsconfig.json --no-warnings=ExperimentalWarning task/check-lean-hygiene.ts --strict-portability --module L42UnifiedCausalDynamicsAndLorentzBoundary
```

## Verbatim Verifier Stdout

```text
=================================================================================
D_{3,1} SUBSET L_{4,2} CAUSAL DYNAMICS & UNIVERSAL RADIATIVE LORENTZ BOUNDARY LAB
=================================================================================
Parameter disclosure: Part A (k_continuous = 4 [g_plaq=0.65, eps_E=0.45, theta=0.55, g_int=1.15], k_discrete = 4 [6 rays, 12 D3 links, |2T|=24, dim_site=36]). Part B (k_continuous = 3 [m_IR=0.50, m_0=2.0, gamma_LV=15/17], k_discrete = 4 [shells R=1..3, N_grid=8..16, N_cs=200..2000, N_cells=41])

[PASS] GATE-A1: D_{3,1} Incidence & Single-Spinor 2T Double-Cover 2pi Monodromy
  minimal_D4=24 (6_future_null=6, 12_D3_links=12, 6_past_null=6), orth_pairs_in_D3=24/24
  cubic_4th_anisotropy: octahedron=+6, D3_links=-12, 2:1_Euclidean_D4_sum=0
  |2T|=24, |A_4|=12, unitarity_err=0.000000e+0, det_err=0.000000e+0
  single_spinor_2pi_monodromy: 2T_square=-1.000000000000 (32step_SU2_path=-1.000000000000), A4_boson_control=1.000000000000 (32step_SO3_path=1.000000000000)

[PASS] GATE-A2: Fixed-Clock D_{3,1} Gauge Covariance (B-23), Non-Static Quantum Link, & 3D Lightcone
  op1_dense_2x2x2_dim=288: ||U^dag U - I||_F=1.810996e-14, 2T_cov_err=2.107323e-15, SU2_cov_err=5.922578e-15, zero_link_violation=18.761663
  op2_qlink_dim=96: ||U_E^dag U_E - I||_F=2.706156e-14, ||[U_dyn,G_0]||_F=1.797353e-14, ||[U_dyn,G_1]||_F=1.797353e-14, ||[U_E,U_hop]||_F=8.540598, zero_link_G0_violation=13.856406
  op3_3D_SU2_lightcone_7x7x7 (dim=4116): spacelike_t1=0.000000e+0, spacelike_t2=0.000000e+0, null_shell_min_t1=0.408248, null_shell_min_t2=0.136083, norm_err_t2=1.110223e-15

[PASS] GATE-A3: Op4 1D-Channel Live 2-Wavepacket Interacting Scattering & Optical Theorem
  two_body_ring_unitarity_err=1.019805e-16
  k=0.45: ||S^dag S - I||=3.250189e-16, ||S - I||=1.930209 (free_ctrl=1.170351e-15), optical_err=0.000000e+0, live_packet_err=1.534284e-2
  k=0.75: ||S^dag S - I||=4.879972e-16, ||S - I||=1.831024 (free_ctrl=4.355780e-16), optical_err=4.440892e-16, live_packet_err=2.270363e-3
  k=1.05: ||S^dag S - I||=5.519856e-17, ||S - I||=1.782298 (free_ctrl=3.621627e-16), optical_err=0.000000e+0, live_packet_err=8.138049e-4
  k=1.35: ||S^dag S - I||=3.544359e-16, ||S - I||=1.777906 (free_ctrl=3.384645e-16), optical_err=2.220446e-16, live_packet_err=8.557014e-4

[PASS] GATE-B1: Exact BigInt Rank-2 Traceless Tensor Rigidity & Stencil Escape
  traceless_rank2_dim: O_h_only=1 (span{diag(-3/4,1/4,1/4,1/4)}), O_h+Lambda_xy=0, live_Oh_residue=0.000000e+0, ||[Lambda_xy, lvTensor]||_F=4.000000
  rank2_matrix_conjugation_ratio: T'_00/T_00(g=3)=11.666667, T'_00/T_00(g=7)=65.000000, formula_err=0.000000e+0
  D31_shell_R=1: vectors=24, all_5_Oh_preserved=24/24, Lambda_xy_escaped=18/24, max_boosted_normSq=50
  D31_shell_R=2: vectors=48, all_5_Oh_preserved=48/48, Lambda_xy_escaped=36/48, max_boosted_normSq=100
  D31_shell_R=3: vectors=144, all_5_Oh_preserved=144/144, Lambda_xy_escaped=106/144, max_boosted_normSq=198

[PASS] GATE-B2: Wick-Rotated Euclidean 1-Loop Speed Splitting & Rank-2 Tensor Projection
  z4_euclidean_control       N=12: Delta_c/g^2=-6.505213e-19, FD=-5.701886e-10, |diff|=5.701886e-10, proj(g=3)=7.589415e-18, proj(g=7)=4.228388e-17
  octahedral_d3_fixed_clock  N=12: Delta_c/g^2=-8.995528e-4, FD=-8.995562e-4, |diff|=3.424742e-9, proj(g=3)=1.049478e-2, proj(g=7)=5.847093e-2
  octahedral_6ray_weyl       N=12: Delta_c/g^2=-1.569405e-2, FD=-1.569410e-2, |diff|=5.739749e-8, proj(g=3)=1.830972e-1, proj(g=7)=1.020113e+0
  d31_shell_R1_single        N=12: Delta_c/g^2=-1.301043e-18, FD=1.425472e-9, |diff|=1.425472e-9, proj(g=3)=1.517883e-17, proj(g=7)=8.456777e-17
  d31_shell_R1_x_d3_coupled  N=12: Delta_c/g^2=5.647187e-4, FD=5.647156e-4, |diff|=3.058594e-9, proj(g=3)=6.588384e-3, proj(g=7)=3.670671e-2
  d31_shell_R2               N=12: Delta_c/g^2=7.961373e-5, FD=7.961662e-5, |diff|=2.888593e-9, proj(g=3)=9.288269e-4, proj(g=7)=5.174893e-3
  d31_shell_R3               N=12: Delta_c/g^2=3.086716e-4, FD=3.086715e-4, |diff|=8.233357e-11, proj(g=3)=3.601168e-3, proj(g=7)=2.006365e-2
  octahedral_D3_grid_convergence (N=8,10,12,16): 8:-5.809016e-4, 10:-7.985730e-4, 12:-8.995528e-4, 16:-9.646111e-4

[PASS] GATE-B3: Foliation-Free Causal-Set Intrinsic Johnston Poset Escape (gamma = 1, 3, 7)
  N= 200: exact_C_diff(g3,g7)=(0,0), exact_K_R_diff(g3,g7)=(2.602085e-18,2.602085e-18), res=1.110223e-16, d_MM=3.953, R3=0.00302, rms=1.937843e-3, native_bias(g3,g7)=(1.06%,5.16%), biased_frame_shift(g1->g3)=53.48%
  N= 500: exact_C_diff(g3,g7)=(0,0), exact_K_R_diff(g3,g7)=(3.469447e-18,3.469447e-18), res=1.110223e-16, d_MM=3.991, R3=0.00301, rms=1.197774e-3, native_bias(g3,g7)=(0.95%,1.40%), biased_frame_shift(g1->g3)=59.20%
  N=1000: exact_C_diff(g3,g7)=(0,0), exact_K_R_diff(g3,g7)=(8.673617e-18,1.387779e-17), res=1.110223e-16, d_MM=3.987, R3=0.00282, rms=7.393298e-4, native_bias(g3,g7)=(2.87%,1.78%), biased_frame_shift(g1->g3)=56.73%
  N=2000: exact_C_diff(g3,g7)=(0,0), exact_K_R_diff(g3,g7)=(2.428613e-17,2.081668e-17), res=1.110223e-16, d_MM=3.983, R3=0.00301, rms=6.898037e-4, native_bias(g3,g7)=(4.96%,4.86%), biased_frame_shift(g1->g3)=55.93%
  fitted_RMS_scaling_exponent=-0.4751 (theory = -0.5000)

[PASS] GATE-B4: Coupled 5D {3,3,3,4,3} Warped Horosphere IR-RG Suppression Dichotomy
  lambda_cell=phi^2=2.618033988750, N_cells=41, z_IR=1.370839e+17 (17.14 decades), uv_input=1.000000e-2
  RG_flow gamma_LV=0.750000: |Delta_c_IR|=1.403654e-15 (Crab_1e-15: EXPOSED)
  RG_flow gamma_LV=0.882353: |Delta_c_IR|=7.570587e-18 (Crab_1e-15: PASS)
  RG_flow gamma_LV=1.000000: |Delta_c_IR|=7.294802e-20 (Crab_1e-15: PASS)
  RG_flow gamma_LV=1.200000: |Delta_c_IR|=2.726567e-23 (Crab_1e-15: PASS)
  mode c=-0.5000 [IR_localized ]: F_UV_cont=1.064283e-34, F_UV_disc=4.545030e-35, floor=0.000, |Delta_c_IR(cont)|=1.064283e-36, |Delta_c_IR(disc)|=4.545030e-37 (PASS)
  mode c= 0.0000 [IR_localized ]: F_UV_cont=7.294802e-18, F_UV_disc=4.508435e-18, floor=0.000, |Delta_c_IR(cont)|=7.294802e-20, |Delta_c_IR(disc)|=4.508435e-20 (PASS)
  mode c= 0.0588 [IR_localized ]: F_UV_cont=6.679930e-16, F_UV_disc=4.332207e-16, floor=0.000, |Delta_c_IR(cont)|=6.679930e-18, |Delta_c_IR(disc)|=4.332207e-18 (PASS)
  mode c= 0.2500 [IR_localized ]: F_UV_cont=1.350445e-9, F_UV_disc=1.031648e-9, floor=0.000, |Delta_c_IR(cont)|=1.350445e-11, |Delta_c_IR(disc)|=1.031648e-11 (EXPOSED)
  mode c= 0.5000 [critical_flat]: F_UV_cont=2.534252e-2, F_UV_disc=2.380952e-2, floor=0.000, |Delta_c_IR(cont)|=2.534252e-4, |Delta_c_IR(disc)|=2.380952e-4 (EXPOSED)
  mode c= 0.6000 [UV_localized ]: F_UV_cont=2.000748e-1, F_UV_disc=1.751471e-1, floor=0.200, |Delta_c_IR(cont)|=2.000748e-3, |Delta_c_IR(disc)|=1.751471e-3 (EXPOSED)
  mode c= 0.7500 [UV_localized ]: F_UV_cont=5.000000e-1, F_UV_disc=3.819660e-1, floor=0.500, |Delta_c_IR(cont)|=5.000000e-3, |Delta_c_IR(disc)|=3.819660e-3 (EXPOSED)
  mode c= 1.0000 [UV_localized ]: F_UV_cont=1.000000e+0, F_UV_disc=6.180340e-1, floor=1.000, |Delta_c_IR(cont)|=1.000000e-2, |Delta_c_IR(disc)|=6.180340e-3 (EXPOSED)

[PASS] GATE-C1: Lean 4.35.0 Static Audit (3/3 headline theorems, 0 banned tokens)

[PASS] GATE-D1: Negative-Control Mutant Suite (6/6 killed, 0 survived)
  [M1] zero-link-gauge-violation: KILLED
  [M2] boson-a4-lacks-spinor-sign: KILLED
  [M3] corrupted-link-breaks-dense-u-dagger: KILLED
  [M4] fixed-clock-lorentz-splitting-nonzero: KILLED
  [M5] preferred-frame-density-breaks-boost-invariance: KILLED
  [M6] uv-localized-mode-fails-crab-bound: KILLED

ALL GATES PASSED (150 fail-closed assertions, 0 failures)
```
