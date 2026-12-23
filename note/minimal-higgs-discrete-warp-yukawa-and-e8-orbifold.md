# Minimal-Higgs FRG Resolution, Discrete-Warp 2T Yukawa Closure, and E8 Chiral Orbifold Audit

This note documents a deterministic numerical and algebraic investigation of two coupled structural boundaries in the $`\{3,3,3,4,3\}`$ hyperbolic unification program: the scalar-screening contradiction between a 4D $`\mathrm{Spin}(10)`$ $`10_H + 126bar_H + 120_H`$ Higgs sector ($`N_S \ge 262`$) and 4D asymptotic safety, and the 14-parameter ($`chi^2/DoF = 17.0`$, $`DoF = 3`$) Yukawa sector together with `E_8 -> E_6 x A_2` chiral mirror projection and $`W(A_2)`$ generation-basis selection.

All numbers below are reproduced deterministically (zero PRNGs) by `code/physics/minimal-higgs-discrete-warp-yukawa-and-e8-orbifold-lab.ts` and verified by `test/experiment/minimal-higgs-discrete-warp-yukawa-and-e8-orbifold-lab.ts` (46/46 checks passing).

---

## 1. Resolution of the Scalar-Screening Contradiction in 4D Type-II Litim FRG

### 1.1 Exact Analytic Scalar Ceilings

In the 4D Type-II covariant Litim-cutoff Einstein-Hilbert truncation with minimally coupled matter ($`N_S`$ real scalars, $`N_D`$ Dirac fermions, $`N_V`$ gauge vectors), the gravitational anomalous dimension and beta functions are

```text
eta_N = g B_1(lambda) / (1 - g B_2(lambda))
beta_g = (2 + eta_N) g
beta_lambda = (eta_N - 2) lambda + (g / (4 pi)) [10 (1 - eta_N / 6) / (1 - 2 lambda) - 8 + N_S - 4 N_D + 2 N_V]
```

with

```text
B_1(lambda) = (1 / (2 pi)) [10 / (3 (1 - 2 lambda)) - 6 / (1 - 2 lambda)^2 - 14 / 3] + (N_S + 2 N_D - 4 N_V) / (6 pi)
B_2(lambda) = (1 / (2 pi)) [-5 / (6 (1 - 2 lambda)) + 1 / (1 - 2 lambda)^2]
```

At any non-Gaussian UV fixed point ($`eta_N = -2`$), $`g_*(lambda) = -2 / D(lambda)`$ where $`D(lambda) = B_1(lambda) - 2 B_2(lambda) = (1 / (6 pi)) [15 / (1 - 2 lambda) - 24 / (1 - 2 lambda)^2 - 14 + N_S + 2 N_D - 4 N_V]`$. This yields three exact closed-form integer ceilings for $`N_S`$:

1. **Asymptotic negative-`lambda` divergence ($`D(-infinity) = 0`$)**: $`N_S^{div} = 14 - 2 N_D + 4 N_V`$.
2. **Flat-space graviton anti-screening sign flip ($`B_1(0) = 0`$)**: $`N_S^{screen} = 22 - 2 N_D + 4 N_V`$.
3. **Flat-space unimodular denominator flip ($`D(0) = 0`$)**: $`N_S^{unimod} = 23 - 2 N_D + 4 N_V`$.

Evaluated for three generations with right-handed neutrinos ($`N_D = 24`$) across the three effective gauge regimes:

| Gauge Regime | $`N_D`$ | $`N_V`$ | $`N_S^{div}`$ | $`N_S^{screen}`$ ($`B_1(0)=0`$) | $`N_S^{unimod}`$ ($`D(0)=0`$) | No-FP Gap | First Pole-Artifact Screening |
|---|---:|---:|---:|---:|---:|---|---:|
| Standard Model + $`3 nu_R`$ | 24 | 12 | 14 | 22 | 23 | $`[14, 57]`$ | 58 |
| Pati-Salam $`G_{422}`$ | 24 | 21 | 50 | 58 | 59 | none (crosses $`lambda = 0`$ at `52 -> 53`) | 58 |
| $`\mathrm{Spin}(10)`$ | 24 | 45 | 146 | 154 | 155 | none (positive $`lambda_*`$ throughout) | 154 |

### 1.2 Exact Fixed-Point Sweep Across $`N_S in \{4, 10, 20, 45, 126, 262, 382\}`$

Every row below reports the exact root $`(g_*, lambda_*)`$, flat-space $`B_1(0)`$, critical exponents $`(theta_1, theta_2)`$, and the upward RK4 trajectory value $`g(k_{\mathrm{UV}})`$ evaluated at the $`D_4`$ lattice UV cutoff $`k_{\mathrm{UV}} = 0.231 M_{Pl,red}`$ starting from $`t_0 = -10`$ ($`lambda_{\mathrm{IR}} = 10^{-12}`$).

#### Standard Model + $`3 nu_R`$ ($`N_D = 24, N_V = 12`$)

| $`N_S`$ | $`B_1(0)`$ | Classification | $`g_*`$ | $`lambda_*`$ | $`theta_1`$ | $`theta_2`$ | $`g(k_{\mathrm{UV}})`$ | $`g(k_{\mathrm{UV}}) / g_*`$ | IR to UV |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| 4 | -0.955 | `physical_uv_fixed_point` | 4.1800 | -6.2377 | 3.95 | 2.10 | $`2.12 \times 10^{-3}`$ | $`5.07 \times 10^{-4}`$ | true |
| 10 | -0.637 | `physical_uv_fixed_point` | 10.6665 | -14.7616 | 3.97 | 2.15 | $`2.12 \times 10^{-3}`$ | $`1.99 \times 10^{-4}`$ | true |
| 20 | -0.106 | `no_uv_fixed_point` | NONE | NONE | NONE | NONE | NONE | NONE | false |
| 45 | +1.220 | `no_uv_fixed_point` | NONE | NONE | NONE | NONE | NONE | NONE | false |
| 126 | +5.517 | `pole_artifact_screening` | 0.1905 | +0.3724 | 17.22 | 6.94 | $`2.14 \times 10^{-3}`$ | $`1.12 \times 10^{-2}`$ | true |
| 262 | +12.732 | `pole_artifact_screening` | 0.0802 | +0.4137 | 38.16 | 5.00 | $`2.15 \times 10^{-3}`$ | $`2.68 \times 10^{-2}`$ | true |
| 382 | +19.099 | `pole_artifact_screening` | 0.0545 | +0.4282 | 50.61 | 4.71 | $`2.17 \times 10^{-3}`$ | $`3.98 \times 10^{-2}`$ | true |

#### Pati-Salam $`G_{422}`$ ($`N_D = 24, N_V = 21`$)

| $`N_S`$ | $`B_1(0)`$ | Classification | $`g_*`$ | $`lambda_*`$ | $`theta_1`$ | $`theta_2`$ | $`g(k_{\mathrm{UV}})`$ | $`g(k_{\mathrm{UV}}) / g_*`$ | IR to UV |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| 4 | -2.865 | `physical_uv_fixed_point` | 0.8627 | -0.9146 | 3.77 | 1.93 | $`2.12 \times 10^{-3}`$ | $`2.45 \times 10^{-3}`$ | true |
| 10 | -2.546 | `physical_uv_fixed_point` | 1.0004 | -0.9430 | 3.75 | 1.93 | $`2.12 \times 10^{-3}`$ | $`2.12 \times 10^{-3}`$ | true |
| 20 | -2.016 | `physical_uv_fixed_point` | 1.3628 | -1.0198 | 3.69 | 1.92 | $`2.12 \times 10^{-3}`$ | $`1.55 \times 10^{-3}`$ | true |
| 45 | -0.690 | `physical_uv_fixed_point` | 10.9355 | -3.3186 | 3.53 | 2.32 | $`2.12 \times 10^{-3}`$ | $`1.94 \times 10^{-4}`$ | true |
| 126 | +3.608 | `pole_artifact_screening` | 0.1610 | +0.3725 | 13.86 | 6.83 | $`2.13 \times 10^{-3}`$ | $`1.32 \times 10^{-2}`$ | true |
| 262 | +10.823 | `pole_artifact_screening` | 0.0750 | +0.4135 | 34.41 | 4.97 | $`2.15 \times 10^{-3}`$ | $`2.86 \times 10^{-2}`$ | true |
| 382 | +17.189 | `pole_artifact_screening` | 0.0521 | +0.4281 | 47.03 | 4.70 | $`2.16 \times 10^{-3}`$ | $`4.15 \times 10^{-2}`$ | true |

#### $`\mathrm{Spin}(10)`$ ($`N_D = 24, N_V = 45`$)

| $`N_S`$ | $`B_1(0)`$ | Classification | $`g_*`$ | $`lambda_*`$ | $`theta_1`$ | $`theta_2`$ | $`g(k_{\mathrm{UV}})`$ | $`g(k_{\mathrm{UV}}) / g_*`$ | IR to UV |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| 4 | -7.958 | `physical_uv_fixed_point` | 0.2475 | +0.0190 | 3.34 | 2.10 | $`2.11 \times 10^{-3}`$ | $`8.51 \times 10^{-3}`$ | true |
| 10 | -7.639 | `physical_uv_fixed_point` | 0.2522 | +0.0551 | 3.12 | 2.25 | $`2.11 \times 10^{-3}`$ | $`8.35 \times 10^{-3}`$ | true |
| 20 | -7.109 | `physical_uv_fixed_point` | 0.2552 | +0.1194 | 2.65 | 2.65 | $`2.11 \times 10^{-3}`$ | $`8.26 \times 10^{-3}`$ | true |
| 45 | -5.783 | `physical_uv_fixed_point` | 0.2206 | +0.2558 | 2.99 | 2.99 | $`2.11 \times 10^{-3}`$ | $`9.57 \times 10^{-3}`$ | true |
| 126 | -1.485 | `near_pole_positive_lambda` | 0.1140 | +0.3726 | 8.18 | 7.63 | $`2.12 \times 10^{-3}`$ | $`1.86 \times 10^{-2}`$ | true |
| 262 | +5.730 | `pole_artifact_screening` | 0.0640 | +0.4129 | 27.22 | 4.92 | $`2.14 \times 10^{-3}`$ | $`3.34 \times 10^{-2}`$ | true |
| 382 | +12.096 | `pole_artifact_screening` | 0.0467 | +0.4277 | 39.49 | 4.67 | $`2.15 \times 10^{-3}`$ | $`4.60 \times 10^{-2}`$ | true |

### 1.3 Verdict and 5D $`S^1 / (Z_2 x Z_2')`$ Orbifold Escape

The scalar-screening contradiction is confirmed quantitatively. A 4D $`10_H + 126bar_H + 120_H`$ Higgs sector ($`N_S = 262`$, or 382 with $`45_H`$ and complexified $`120_H`$) violates flat-space graviton anti-screening ($`B_1(0) > 0`$) in all three gauge regimes, including full $`\mathrm{Spin}(10)`$ where $`N_S^{screen} = 154`$. The roots that persist at $`N_S = 262`$ and 382 are truncation-dependent Litim pole artifacts jammed near $`lambda = 1/2`$ ($`lambda_* = 0.413 - 0.428`$) with unphysically large critical exponents $`theta_1 in [27.2, 50.6]`$.

Breaking `Spin(10) -> G_{422} -> G_{SM}` by discrete $`S^1 / (Z_2 x Z_2')`$ orbifold boundary conditions eliminates $`45_H`$, $`126bar_H`$, and $`120_H`$ altogether and automatically splits the color triplets `(3, 1, -1/3) + (3bar, 1, +1/3)` inside $`10_H`$ to $`M_{\mathrm{KK}} \sim M_{\mathrm{GUT}}`$ via `(-, +)` parity. The surviving light 4D scalar content is either $`N_S = 4`$ (one Standard Model Higgs doublet) or $`N_S = 10`$ (two Higgs doublets plus one complex `B-L` breaking singlet). Both lie strictly inside the joint FRG-safe window $`N_S < 14`$ across all three EFT scales, with $`B_1(0) < 0`$ (exact $`-3 / pi = -0.9549`$ in SM and $`-9 / pi = -2.8648`$ in Pati-Salam at $`N_S = 4`$), $`theta_{1,2} in [1.9, 4.0]`$, smooth IR-to-UV flows, and perturbative gravity $`g(k_{\mathrm{UV}}) < 0.009 g_*`$ at $`k_{\mathrm{UV}} = 0.231 M_{Pl,red}`$.

Two caveats remain open. First, the beta functions above are evaluated in the 4D Einstein-Hilbert truncation below $`M_{\mathrm{KK}}`$, and the 5D bulk Kaluza-Klein tower plus higher-curvature $`R^2`$ and $`C^2`$ operators above $`M_{\mathrm{KK}}`$ are not yet included in a full 5D Wetterich computation. Second, in the SM gauge regime $`N_V = 12`$, $`g_* = 4.18`$ at $`N_S = 4`$ (10.67 at $`N_S = 10`$), whereas Pati-Salam ($`g_* = 0.86 - 1.00`$) and $`\mathrm{Spin}(10)`$ ($`g_* = 0.25`$) keep $`g_* \le 1`$, so the gauge enhancement `N_V = 12 -> 21 -> 45` above $`M_{\mathrm{GUT}}`$ works together with scalar removal.

---

## 2. Overdetermined Discrete-Warp + $`2T`$ Minimal-Higgs Yukawa Closure

### 2.1 Setup and Exact $`2T`$ Modular Equivariance

We eliminate $`126bar_H`$ and $`120_H`$ completely and evaluate all 18 PDG fermion flavor observables at the $`\{3,3,3,4,3\}`$ electroweak throat IR scale $`M_{\mathrm{IR}} = 3460.0\,\mathrm{GeV}`$ ($`Delta D = 34`$, $`w = phi^{-2}`$, $`k L = 34 \ln(phi^2) = 32.722404`$, $`epsilon_{\mathrm{IR}} = phi^{-68} = 6.1495 \times 10^{-15}`$). SM quark and charged-lepton Yukawas and CKM parameters are evolved from $`M_Z = 91.1876\,\mathrm{GeV}`$ to $`3460.0\,\mathrm{GeV}`$ by exact 2-loop gauge and 1-loop matrix Yukawa RK4 integration.

Bulk fermion localization parameters are strictly quantized on $`Z/24`$ (zero continuous $`c_i`$):

```text
n_Q = [17, 15, 11],  n_u = [17, 13, 6],  n_d = [14, 16, 14],  n_L = [13, 11, 12],  n_e = [20, 17, 14]
```

with IR-brane wavefunctions $`f(c) = sqrt((1 - 2 c) / (1 - epsilon_{\mathrm{IR}}^{1 - 2 c}))`$. On the IR brane, the charged-fermion Yukawa matrices and dimension-5 Weinberg neutrino operator use strictly $`2T = \mathrm{SL}(2, 3)`$ triplet-triplet and singlet contractions:

```text
Y_u = g_u F_u [sym3(Y_3^{(4)}) + e^{i 4 pi / 6} a_u anti3(Y_3^{(4)})] F_Q
Y_d = g_d F_d [sym3(Y_3^{(2)}) + e^{i pi / 6} a_d anti3(Y_3^{(2)})] F_Q
Y_e = g_e F_e [sym3(Y_3^{(2)}) + e^{i pi / 6} a_e anti3(Y_3^{(2)})] F_L
M_nu = (v^2 / Lambda_W) F_L [sym3(Y_3^{(2)}) + e^{i 4 pi / 6} c_1 Y_{1'}^{(4)} M_{1''} + c_2 sym3(Y_3^{(4)})] F_L
```

Every matrix contraction ($`sym3(Y_3^{(2)})`$, $`anti3(Y_3^{(2)})`$, $`sym3(Y_3^{(4)})`$, $`anti3(Y_3^{(4)})`$, $`M_1`$, and the `1' x 1'' -> 1` singlet $`Y_{1'}^{(4)} M_{1''}`$) is verified numerically at $`tau = 0.17 + 1.13 i`$ to satisfy exact $`S`$ and $`T`$ modular equivariance to $`4.60 \times 10^{-15}`$ relative error. Notice that $`Y_{1'}^{(4)}`$ must pair with $`(3 x 3)_{1''} = a_2 b_2 + a_1 b_3 + a_3 b_1`$ (not $`(3 x 3)_{1'}`$) to form a $`2T`$ singlet.

### 2.2 Head-to-Head Comparison Across Parameter Budgets

All models below are evaluated on the same 18 PDG observables (9 charged fermion masses with 1% theoretical matching floor on `t, e, mu, tau`, 1.5% on $`b`$, 3.5% on $`c`$, 8.5% on $`s`$, 10% on $`d`$, 18% on $`u`$, plus $`V_{\mathrm{us}}`$ 1%, $`V_{\mathrm{cb}}`$ 2%, $`V_{\mathrm{ub}}`$ 3%, $`delta_{\mathrm{CP}}^q`$ 2.2 deg, $`\sin^2(theta_{12}) = 0.307 +- 0.013`$, $`\sin^2(theta_{23}) = 0.546 +- 0.021`$, $`\sin^2(theta_{13}) = 0.0220 +- 0.0007`$, $`Delta m^2_{21}`$ 2.8%, $`Delta m^2_{31}`$ 1.1%).

| Model | $`N_S`$ | $`p`$ | `DoF` | `tau` | $`chi^2_{18}`$ | $`chi^2/DoF`$ | Max Pull | $`\le 3 sigma`$ | $`O(1)`$ Range | $`J_{\mathrm{CKM}}`$ | $`delta_{\mathrm{CP}}^l`$ | $`sum m_{\mathrm{nu}}`$ [meV] | $`m_{beta beta}`$ [meV] |
|---|---:|---:|---:|---|---:|---:|---:|---:|---|---:|---:|---:|---:|
| Previous 4D $`\mathrm{Spin}(10)`$ (`10+126bar+120`) | >=262 | 14 | 3 (17 obs) | interior | 51.0 | 17.00 | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Model C (`p=0`, $`Lambda_W = M_{\mathrm{PS}}`$) | 4 | 0 | 18 | `omega` | $`4.59 \times 10^{17}`$ | $`2.55 \times 10^{16}`$ | >10^8 | 0/18 | $`[1.00, 1.00]`$ | N/A | N/A | N/A | N/A |
| Model C (`p=0`, $`Lambda_W = M_{\mathrm{GUT}}`$) | 4 | 0 | 18 | `omega` | $`2.32 \times 10^{4}`$ | `1287` | >100 | 0/18 | $`[1.00, 1.00]`$ | N/A | N/A | N/A | N/A |
| Model A-i (fixed $`tau = i`$, $`Z/24`$) | 4 | 6 | 12 | $`i`$ | `17700.65` | `1475.05` | `100.0 sigma` | 1/18 | $`[0.35, 2.29]`$ | $`5.32 \times 10^{-5}`$ | 211.7 deg | 65.28 | 6.24 |
| Model A-Z12 (fixed $`tau = omega`$, $`Z/12`$) | 4 | 6 | 12 | `omega` | `7114.72` | 592.89 | `73.8 sigma` | 5/18 | $`[0.01, 1.02]`$ | $`2.47 \times 10^{-5}`$ | 157.3 deg | 61.64 | 0.83 |
| **Model A** (fixed $`tau = omega`$, $`a_d = a_e`$) | **4** | **6** | **12** | `omega` | **70.61** | **5.88** | **3.35 sigma** | **16/18** | $`[0.41, 1.95]`$ | $`3.02 \times 10^{-5}`$ | 212.8 deg | 61.27 | 2.33 |
| **Model B1** (fixed $`tau = omega`$, $`a_d \neq a_e`$) | **4** | **7** | **11** | `omega` | **51.08** | **4.64** | **3.02 sigma** | **17/18** | $`[0.48, 2.20]`$ | $`3.31 \times 10^{-5}`$ | 215.3 deg | 61.61 | 2.45 |
| **Model B2a** (free 2D `tau`, $`a_d = a_e`$) | **4** | **8** | **10** | `-0.5175 + 0.8641 i` | **49.64** | **4.96** | **2.98 sigma** | **18/18** | $`[0.45, 2.13]`$ | $`2.77 \times 10^{-5}`$ | 219.0 deg | 61.55 | 2.65 |
| **Model B2b** (2HDM $`N_S=10`$, fixed $`tau = omega`$) | **10** | **8** | **10** | `omega` | **46.49** | **4.65** | **3.52 sigma** | **17/18** | $`[0.47, 2.18]`$ | $`3.32 \times 10^{-5}`$ | 215.1 deg | 61.58 | 2.44 |
| **Model B2c** (free `Im tau`, $`a_d \neq a_e`$) | **4** | **8** | **10** | `-0.5000 + 0.8640 i` | **50.16** | **5.02** | **2.93 sigma** | **18/18** | $`[0.49, 2.26]`$ | $`3.31 \times 10^{-5}`$ | 215.4 deg | 61.69 | 2.49 |

### 2.3 Observable-by-Observable Pulls for Model B1 ($`p = 7, DoF = 11`$, Fixed $`tau = omega`$, $`N_S = 4`$)

Model B1 parameters are $`g_0 = 1.4496`$, $`a_u = -1.6732`$, $`a_d = -0.6609`$, $`a_e = -0.5537`$, $`c_1 = -2.2010`$, $`c_2 = -0.4765`$, and $`Lambda_W = 6.628 \times 10^{14}\,\mathrm{GeV}`$ (with exact Takagi residual $`< 1 \times 10^{-13}`$ and $`m_{beta beta}`$ direct-vs-PMNS cross-check error $`< 1 \times 10^{-13}`$).

| Observable | Predicted | Target ($`3.46\,\mathrm{TeV}`$) | Relative Error | Pull |
|---|---:|---:|---:|---:|
| $`m_u`$ [GeV] | $`7.764 \times 10^{-4}`$ | $`1.022 \times 10^{-3}`$ | -24.03% | -1.33 sigma |
| $`m_c`$ [GeV] | $`5.475 \times 10^{-1}`$ | $`5.110 \times 10^{-1}`$ | +7.15% | +2.04 sigma |
| $`m_t`$ [GeV] | $`1.444 \times 10^{+2}`$ | $`1.425 \times 10^{+2}`$ | +1.34% | +1.34 sigma |
| $`m_d`$ [GeV] | $`2.602 \times 10^{-3}`$ | $`2.224 \times 10^{-3}`$ | +17.01% | +1.70 sigma |
| $`m_s`$ [GeV] | $`4.406 \times 10^{-2}`$ | $`4.422 \times 10^{-2}`$ | -0.36% | -0.04 sigma |
| $`m_b`$ [GeV] | $`2.194 \times 10^{+0}`$ | $`2.297 \times 10^{+0}`$ | -4.49% | -2.99 sigma |
| $`m_e`$ [GeV] | $`5.123 \times 10^{-4}`$ | $`4.973 \times 10^{-4}`$ | +3.02% | +3.02 sigma |
| $`m_{\mathrm{mu}}`$ [GeV] | $`1.033 \times 10^{-1}`$ | $`1.050 \times 10^{-1}`$ | -1.60% | -1.60 sigma |
| `m_tau` [GeV] | $`1.753 \times 10^{+0}`$ | $`1.785 \times 10^{+0}`$ | -1.78% | -1.78 sigma |
| $`V_{\mathrm{us}}`$ | 0.21979 | 0.22501 | -2.32% | -2.32 sigma |
| $`V_{\mathrm{cb}}`$ | 0.04400 | 0.04297 | +2.40% | +1.20 sigma |
| $`V_{\mathrm{ub}}`$ | 0.00373 | 0.00379 | -1.64% | -0.55 sigma |
| $`delta_{\mathrm{CP}}^q`$ [deg] | 70.38 | 65.40 | +7.61% | +2.26 sigma |
| $`\sin^2(theta_{12})`$ | 0.2899 | 0.3070 | -5.56% | -1.31 sigma |
| $`\sin^2(theta_{23})`$ | 0.5719 | 0.5460 | +4.75% | +1.23 sigma |
| $`\sin^2(theta_{13})`$ | 0.02272 | 0.02200 | +3.28% | +1.03 sigma |
| $`Delta m^2_{21}`$ [eV^2] | $`7.358 \times 10^{-5}`$ | $`7.410 \times 10^{-5}`$ | -0.71% | -0.25 sigma |
| $`Delta m^2_{31}`$ [eV^2] | $`2.514 \times 10^{-3}`$ | $`2.511 \times 10^{-3}`$ | +0.11% | +0.10 sigma |

Sector breakdown for Model B1 is $`chi^2_Q = 31.82`$, $`chi^2_E = 14.87`$, and $`chi^2_{\mathrm{Nu}} = 4.39`$ (all five neutrino observables inside `1.31 sigma`). Across all five viable minimal-Higgs models ($`A`$, `B1`, `B2a`, `B2b`, `B2c`), the unmeasured lepton predictions remain stable: $`delta_{\mathrm{CP}}^l in [212.8, 219.0] deg`$, $`sum m_{\mathrm{nu}} in [61.27, 61.69] meV`$, $`m_{beta beta} in [2.33, 2.65] meV`$, and $`Lambda_W in [6.05, 6.79] x 10^{14}\,\mathrm{GeV}`$. Freeing `tau` around `omega` moves `tau` by only $`|tau - omega| = 0.0020`$ (Model B2c) to 0.0176 (Model B2a), showing that the $`\mathrm{SL}(2, Z)`$ cusp $`tau = omega`$ is already a sharp local minimum of the discrete $`Z/24`$ scaffold.

### 2.4 Model C Negative Control and Sharp Lower Bound on Continuous Parameters

Locking all $`O(1)`$ brane couplings to 1 ($`p = 0, DoF = 18`$) at $`tau = omega`$ fails quantitatively even on scale-independent dimensionless ratios:

| Dimensionless Ratio | Model C ($`p = 0`$) | Target ($`3.46\,\mathrm{TeV}`$) | Relative Error |
|---|---:|---:|---:|
| $`m_t / m_b`$ | 34.7056 | 62.0344 | -44.1% |
| $`V_{\mathrm{us}}`$ | 0.1110 | 0.2250 | -50.7% |
| $`m_{\mathrm{mu}} / m_e`$ | 64.1135 | 211.1058 | -69.6% |
| $`m_{\mathrm{tau}} / m_{\mathrm{mu}}`$ | 93.0882 | 16.9995 | +447.6% |
| $`m_c / m_t`$ | 0.0027 | 0.0036 | -24.4% |
| $`V_{\mathrm{cb}}`$ | 0.0253 | 0.0430 | -41.1% |
| $`\sin^2(theta_{13})`$ | 0.0358 | 0.0220 | +62.6% |

The mechanism is elementary. At $`Delta D = 34`$ ($`k L = 32.722`$), a single $`Z/24`$ bulk-localization step rescales an IR profile by $`\exp(k L / 24) = 3.9096`$ (coarser $`Z/12`$ rescales by 15.285, which explains why Model A-Z12 fails at $`chi^2/DoF = 592.9`$). The worst-case half-step discretization factor on $`Z/24`$ is $`\exp(k L / 48) = 1.9773`$ (a ~49.4% rounding floor per Yukawa ratio). Meeting 1% to 3% PDG precision on nine masses, CKM, and neutrino observables on a fixed $`Z/24`$ grid therefore has an irreducible lower bound of 5 to 7 $`O(1)`$ continuous brane couplings plus $`Lambda_W`$.

### 2.5 Honest Remaining Walls in the Yukawa Sector

1. The 15 rational integers $`n_i in Z/24`$ and the discrete `pi/6` phase steps are found by discrete search rather than derived from bulk flux quantization or anomaly matching on $`\{3,3,3,4,3\}`$.
2. Even at $`p = 7`$ ($`chi^2/DoF = 4.64`$) and $`p = 8`$ ($`chi^2/DoF = 4.65 - 5.02`$), $`chi^2/DoF`$ remains above 1.0 because the 1% matching floors on $`m_t, m_b, m_e, m_{\mathrm{mu}}, m_{\mathrm{tau}}, V_{\mathrm{us}}, Delta m^2_{31}`$ resolve sub-percent tensions inside the rigid $`Z/24`$ grid.
3. The 2-term $`2T`$ Weinberg operator combines weight-2 ($`Y_3^{(2)}`$) and weight-4 ($`Y_{1'}^{(4)} M_{1''}`$, $`Y_3^{(4)}`$) modular forms, which is consistent in a non-SUSY 5D warped brane EFT after `SL(2, Z) -> Z_3` stabilization at $`tau = omega`$. A strictly homogeneous weight-4 Weinberg operator ($`sym3(Y_3^{(4)}) + e^{i phi} c_1 Y_{1'}^{(4)} M_{1''}`$) alone gives $`chi^2_{18} = 243.75`$ ($`chi^2/DoF = 20.31`$) at $`p = 6`$.
4. Replacing 4D $`126bar_H`$ with the dimension-5 Weinberg operator at $`Lambda_W \sim 6.6 x 10^{14}\,\mathrm{GeV}`$ requires heavy right-handed neutrinos (Type-I seesaw) or UV-brane Majorana masses above $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$.

---

## 3. Exact `E_8 -> E_6 x A_2` Chiral Orbifold Projection and $`W(A_2)`$ Selection

All 240 roots of $`E_8`$ (112 $`D_8`$ roots plus 128 spinor roots) are enumerated in exact doubled `bigint` coordinates and partitioned under $`E_6 x A_2`$ ($`A_2`$ simple roots $`e_6 - e_7`$, $`e_7 - e_8`$, $`Q_{\mathrm{psi}} = -2(x_6 + x_7 + x_8)`$):

```text
248 = (78, 1) [72 roots + 6 Cartan] + (1, 8) [6 roots + 2 Cartan] + (27, 3) [81 roots] + (27bar, 3bar) [81 roots]
```

Every inner orbifold shift $`V in E_8 tensor Q`$ of order $`N`$ ($`N V in E_8`$) assigns exact residue $`q(alpha) = (N V . alpha) mod N in \{0, \text{–}., N - 1\}`$ to each root `alpha`.

### 3.1 Exact $`Z_2`$ No-Go Theorem on 248

For any $`Z_2`$ shift ($`2 V in E_8`$), $`q(-alpha) = (-q(alpha)) mod 2 = q(alpha)`$ for every root `alpha`. Exhaustive evaluation over all $`2^8 = 256`$ cosets of $`(1/2) E_8 / E_8`$ recovers the exact $`W(E_8)`$ orbit split:

- 1 trivial coset ($`248_+`$)
- 120 cosets in the $`E_7 x \mathrm{SU}(2)`$ Kac class ($`136_+ + 112_-`$, witness $`V = (1/2, 1/2, 0^6)`$)
- 135 cosets in the $`\mathrm{SO}(16)`$ Kac class ($`120_+ + 128_-`$, witness $`V = (1, 0^7)`$)
- `0 / 256` cosets separate any root `alpha` from `-alpha`

Consequently, no $`Z_2`$ inner automorphism of $`E_8`$ can separate $`(27, 3)`$ from `(27bar, 3bar)` or yield a chiral 4D zero-mode spectrum from the 248 gauge adjoint. On a 5D $`S^1 / Z_2`$ interval, chiral 4D $`(16_L, 3)`$ matter must therefore arise from bulk Dirac/hypermultiplets (where the 5D chirality matrix $`gamma_5`$ distinguishes $`psi_L`$ from $`psi_R`$), not from the 248 gauge multiplet alone.

### 3.2 Exact Chiral Orbifold Projections and $`W(A_2)`$ Breaking

| Shift $`V`$ ($`N V in E_8`$) | Order $`N`$ | Surviving $`q = 0`$ Gauge Algebra (dim) | Residual $`\vert W(A_2)\vert`$ | Mirror-Free Chiral Sectors | Mirror Sectors | Notes |
|---|---:|---|---:|---|---|---|
| $`(0^5, 2/3, 2/3, 2/3)`$ | 3 | $`E_6 x \mathrm{SU}(3)_F`$ (86) | 6 ($`S_3`$) | $`q = 2`$: all 81 roots of $`(27, 3)`$ | $`q = 1`$: `(27bar, 3bar)` | Pure chiral 3-gen 27 on $`T^2/Z_3`$ |
| $`(0^5, 1/3, 1/3, 1/3)`$ | 6 | $`\mathrm{Spin}(10) x U(1)_{\mathrm{psi}} x \mathrm{SU}(3)_F`$ (54) | 6 ($`S_3`$) | $`q = 5`$: $`(16_{+1}, 3)`$ [48], $`q = 2`$: $`(10_{-2}, 3) + (1_{+4}, 3)`$ [33] | $`q = 1`$: `(16bar, 3bar)`, $`q = 4`$: $`(10_{+2}, 3bar) + (1_{-4}, 3bar)`$ | Exact $`Z_6`$ Yukawa $`5 + 5 + 2 = 0 mod 6`$ |
| $`(0^5, 1/6, 1/6, 4/6)`$ | 6 | $`\mathrm{Spin}(10) x \mathrm{SU}(2)_F x U(1)_{\mathrm{psi}} x U(1)_F`$ (50) | 2 ($`S_2`$) | $`q = 4`$: $`(16_1, 16_2) + 10_{H,3} + 1_3`$, $`q = 1`$: $`16_3 + 10_{H,1,2} + 1_{1,2}`$ | $`q = 2`$: $`(16bar_1, 16bar_2)`$, $`q = 5`$: $`16bar_3`$ | `2 + 1` split, top Yukawa $`1 + 1 + 4 = 0 mod 6`$ |
| $`(0^5, 2/7, 4/7, 8/7)`$ | 7 | $`E_6 x U(1)_1 x U(1)_2`$ (80) | 1 ($`\{1\}`$) | $`q = 1`$: $`27_3`$, $`q = 2`$: $`27_1`$, $`q = 4`$: $`27_2`$ (each + 1 $`A_2`$ root) | `q in {6, 5, 3}` | Crystallographic $`T^6/Z_7`$, CY $`1 + 2 + 4 = 7 = 0 mod 7`$ |
| $`(0^5, 1/12, 4/12, 19/12)`$ | 12 | $`E_6 x U(1)_1 x U(1)_2`$ (80) | 1 ($`\{1\}`$) | $`q = 1`$: pure $`27_1`$ [27], $`q = 4`$: pure $`27_2`$ [27], $`q = 7`$: pure $`27_3`$ [27] | `q in {11, 8, 5}` | Crystallographic $`T^6/Z_{12}-I`$, all six $`A_2`$ roots in $`\{3, 6, 9\}`$, CY $`1 + 4 + 7 = 12`$ |

### 3.3 Exact $`Z_6`$ Pigeonhole and Crystallographic $`T^6 / Z_{12}-II`$ No-Go

Modulo 6, the residues 0 and 3 are self-conjugate ($`2 q = 0 mod 6`$), leaving only two conjugate pairs $`\{1, 5\}`$ and $`\{2, 4\}`$. Assigning three distinct residues to $`(16_1, 16_2, 16_3)`$ must either hit a self-conjugate residue or occupy both members of a conjugate pair, causing mirror contamination. Exhaustive enumeration over all 108 even-sum flavor shifts $`(0^5, k_6/6, k_7/6, k_8/6)`$ verifies that 60 shifts give three distinct 16 residues and `0 / 108` are mirror-free. Complete `1 + 1 + 1` mirror-free `W(A_2) = S_3 -> {1}` breaking therefore requires $`N \ge 7`$.

At order $`N = 12`$, crystallographic embedding `A in GL(6, Z)` on $`T^6`$ requires the characteristic polynomial to lie in `Z[x]`. Because the 12th cyclotomic polynomial $`Phi_{12}(x) = x^4 - x^2 + 1`$ has roots $`\exp(+- 2 pi i / 12)`$ and $`\exp(+- 10 pi i / 12)`$, any crystallographic $`T^6 / Z_{12}`$ orbifold with eigenangle $`1/12`$ must also carry `+- 5/12`. Consequently:

- The naive twist $`(1, 3, 8)/12 = (1, 3, -4)/12`$ is NOT crystallographic on $`T^6`$ (it lacks the $`Phi_{12}`$ Galois partner `+- 5/12`).
- True crystallographic $`T^6 / Z_{12}-II`$ has twist $`v = (1, 5, -6)/12 = (1, 5, 6)/12`$ ($`Phi_{12}(x) Phi_2(x)^2`$). Its third plane $`q = 6`$ is self-conjugate ($`-6 = 6 mod 12`$), so exhaustive evaluation over all 6,912 even-sum flavor shifts $`(0^5, k_6/12, k_7/12, k_8/12)`$ ($`k_i in \{0, \text{–}., 23\}`$) confirms 24 shifts realize $`\{1, 5, 6\}`$ and `0 / 24` (and `0 / 6,912` placing any generation at $`q = 6`$) are mirror-free.
- True crystallographic $`T^6 / Z_{12}-I`$ has twist $`v = (1, 4, -5)/12 = (1, 4, 7)/12`$ ($`Phi_{12}(x) Phi_3(x)`$). Its canonical shift $`V = (0^5, 1/12, 4/12, 19/12)`$ ($`1 + 4 + 19 = 24`$, so $`12 V in E_8`$) breaks `E_8 -> E_6 x U(1)_1 x U(1)_2` (80 states, $`|W_{\mathrm{rem}}(A_2)| = 1`$), isolates pure $`27_1`$ in $`q = 1`$, pure $`27_2`$ in $`q = 4`$, and pure $`27_3`$ in $`q = 7`$ (27 states each, 0 mirrors, 0 $`A_2`$ roots), places all mirrors in $`\{11, 8, 5\}`$, and confines all six $`A_2`$ roots to $`\{3, 6, 9\}`$ (`24 / 24` shifts realizing $`\{1, 4, 7\}`$ are mirror-free and $`A_2`$-clean).

### 3.4 Untwisted Anomaly Audit and Dimensional Caveat

In $`T^6 / Z_{12}-I`$, evaluating the integer-scaled $`A_2`$ Cartan generators $`2 T_3 = e_6 - e_7`$ and $`2 sqrt(3) T_8 = e_6 + e_7 - 2 e_8`$ across the 81 roots of $`27_1 + 27_2 + 27_3`$ yields:

- Mixed gauge and gravitational traces cancel identically: $`\mathrm{Tr}([E_6]^2 (2 T_3)) = 0`$, $`\mathrm{Tr}([E_6]^2 (2 sqrt(3) T_8)) = 0`$, $`\mathrm{Tr}(2 T_3) = 0`$, $`\mathrm{Tr}(2 sqrt(3) T_8) = 0`$.
- Pure $`T_3`$ cubic and $`T_3 T_8^2`$ mixed cubic cancel identically: $`\mathrm{Tr}((2 T_3)^3) = 0`$, $`\mathrm{Tr}((2 T_3)(2 sqrt(3) T_8)^2) = 0`$.
- Cubic traces involving $`T_8`$ do NOT cancel in the untwisted sector alone: $`\mathrm{Tr}((2 sqrt(3) T_8)^3) = -162`$ and $`\mathrm{Tr}((2 T_3)^2 (2 sqrt(3) T_8)) = +54`$ (reflecting the complex 3 of $`\mathrm{SU}(3)_F`$). Full 4D gauge consistency of the broken $`U(1)_8`$ factor requires twisted-sector states, a Green-Schwarz mechanism, or orbifold-scale breaking of $`U(1)_8`$.

Finally, a single complex plane $`T^2 / Z_N`$ keeps only one holomorphic internal gauge component $`A_z`$ (one eigenspace $`q`$), so placing $`27_1, 27_2, 27_3`$ into three distinct residues $`\{1, 4, 7\}`$ requires a three-plane 6D orbifold $`T^6 / Z_{12}-I`$ (with untwisted $`A_{z_1}, A_{z_2}, A_{z_3}`$ and external heterotic modular-invariance level matching for twisted sectors). A single-throat 5D/6D realization instead keeps all three generations in a single eigenspace ($`T^2 / Z_3`$ or $`T^2 / Z_6`$) and breaks $`W(A_2)`$ via bulk $`U(1)_F`$ Wilson lines or discrete bulk localizations $`c_i in Z/24`$.
