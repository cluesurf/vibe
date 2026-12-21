# Five-Dimensional Warped Brane-Loop Unification and Predictive Z/24 Flavor Hierarchies

This note documents a strictly deterministic computational laboratory auditing two open unification and flavor walls on the five-dimensional warped `{3, 3, 3, 4, 3}` orthoplex geometry:

1. **Dynamical five-dimensional warped orbifold one-loop brane-kinetic counterterms and Bessel Kaluza-Klein thresholds at $L_5 = 34$ ($M_{\mathrm{KK}} = 3459.47\ \mathrm{GeV} \ge 3.4\ \mathrm{TeV}$):** Computing the exact one-loop ultraviolet brane-localized logarithmic counterterm $\Delta_i^{\mathrm{UV-loop}} = (b_i^{\mathrm{orb}} / 2\pi) \ln(\Lambda_{\mathrm{UV}} / k)$ together with the exact zeta-regularized warped modified-Bessel Kaluza-Klein threshold directly from explicit bulk $\mathrm{SU}(5)$ and $\mathrm{Spin}(10)$ multiplets (`24` gauge, `5_H`, `2x 5_H`, bulk `24_F` plus `5_F + 5bar_F`, and `Spin(10)` `45` plus `10_H` plus `3x 16_i`), avoiding the $1.98\ \mathrm{TeV}$ LHC infrared-BLKT resonance tension completely while cross-checking analytical coefficients against direct numerical Bessel KK-tower mode summation (`N = 200` vs `400`, convergence `< 1e-6`) and full two-loop Machacek-Vaughn gauge renormalization with exact PDG 5-flavor top decoupling (`RK4 64 vs 128` convergence `3.20e-13`).
2. **Strictly under-parameterized predictive ($k_{\mathrm{continuous}} = 0$, $k_{\mathrm{discrete}} \in \{6, 9, 12\} < 18$, $\mathrm{dof} \in \{12, 9, 6\}$) $\mathbb{Z}/24$ bulk-flux and native $\mathbb{Z}[\zeta_9]$ flavor audit:** Replacing the over-parameterized $k_{\mathrm{discrete}} = 25 > 18$ coarse $\partial\beta_5$ scan with three strictly nested $\mathrm{SU}(5)$ and orbifold-split models on the native `D_4` bulk-flux lattice $c_i \in \frac{1}{24}\mathbb{Z}$ with strictly unitary UV textures ($\mathrm{cond} = 1.000$) and zero non-$\mathbb{Z}_9$ phase $i$ ($\max |\sin(9\arg z)| = 2.82 \times 10^{-15}$), audited via dual complex Jacobi SVD vs Hermitian $Y Y^\dagger$ eigendecomposition, zero-leakage out-of-sample split-sector cross-validation (`10` training vs `7` held-out observables), exact BIC and bits-per-integer MDL comparisons against `SM_18`, and a pinned-seed `5,000`-trial deterministic random $\mathbb{Z}/24$ flux null ensemble.

All computations contain zero `Math.random` calls, zero wall-clock timestamps, zero external imports, and zero silent numerical clamps or hardcoded sentinel penalties. The implementation lives in `code/physics/five-d-brane-loop-unification-and-predictive-z24-flavor-lab.ts` and is verified by `test/verify/five-d-brane-loop-unification-and-predictive-z24-flavor-lab.ts` (`31/31` assertions passing, `0` strict TypeScript errors, bit-identical stdout across repeated runs).

---

## Regulator Convergence and Parameter-Count Disclosure

| Investigation | Numerical Regulators and Convergence Guards | Continuous Parameters $k_{\mathrm{continuous}}$ | Discrete Parameters $k_{\mathrm{discrete}}$ | Silent-Clamp Policy |
| --- | --- | --- | --- | --- |
| Part A (Warped 5D Orbifold One-Loop Unification) | PDG 2024 $\overline{\mathrm{MS}}$ inputs at $M_Z = 91.188\ \mathrm{GeV}$, exact 5-flavor neutral-current top decoupling ($\Delta b_{1,2,3}^{\mathrm{top}} = 2/3$, $b_{\mathrm{em}}^{(5f)} = 17/9$, $B_{33}^{(5f)} = -116/3$), two-loop CKS top threshold at $m_t(m_t) = 162.5\ \mathrm{GeV}$, RK4 step-doubling `64 vs 128` steps/decade (`3.20e-13`), machine-precision Bessel $J_0, J_1, Y_0, Y_1$ (`7.63e-16` Wronskian) and scaled $I_0, I_1, K_0, K_1$ (`1.79e-15` Wronskian), direct KK mode summation `N = 200 vs 400` (`< 1e-6`), 7 UV cutoff ratios $\Lambda_{\mathrm{UV}}/k \in \{2, 3, 4, M_{\mathrm{Pl,red}}/k = 4.329, 5, 2\pi, 8\}$ compared to NDA $\Lambda_{\mathrm{NDA}} = 24\pi^3 / (N_5 g_5^2)$, explicit $\mu = k$ UV-brane matching-spread audit, and 5D `(-,+)` $X,Y$ proton-decay localization disclosure. | $0$ for discrete multiplet and cutoff audits (effectively $1$ if $\Lambda_{\mathrm{UV}}/k$ is treated as a continuous UV-matching parameter) | $3$ (fixed depth $L_5 = 34$, multiplet model choice among 6 explicit assignments, UV cutoff choice among 7 values including $M_{\mathrm{Pl,red}}/k = 4.329$) against 3 PDG couplings plus Super-K plus $M_{\mathrm{KK}} \ge 3.4\ \mathrm{TeV}$ | Zero clamps. Bessel functions throw on non-positive $x$. Root bracketing throws on same-sign bounds. RGE throws on $\alpha_i^{-1} \le 0$. |
| Part B (Predictive $\mathbb{Z}/24$ Flux and $\mathbb{Z}[\zeta_9]$ Flavor) | Exact $\mathbb{Z}/24$ bulk-flux lattice $c_i = n_i / 24$ at $L_{\mathrm{EW}} = 38$ ($kL = 36.572099$, $e^{-kL/24} = 0.21787$), strictly unitary canonical $F_3 / F_3^\dagger$ UV textures ($\mathrm{cond} = 1.000$), native $\mathbb{Z}[\zeta_9]$ triality phases ($\max|\sin(9\arg z)| \le 2.82 \times 10^{-15}$), dual complex Jacobi SVD vs Hermitian $Y Y^\dagger$ eigendecomposition (`1e-16` sweep tolerance), zero-leakage out-of-sample CV (`10` train / `7` held-out), and `5,000`-trial pinned SplitMix64 (`seed = 0x24093434`) null ensemble with degenerate trials partitioned separately (`46/5000` degenerate, `4954/5000` finite). | $0$ across all discrete tiers against 18 PDG 2024 and NuFIT 6.0 observables (`SM_18` baseline has $k_{\mathrm{continuous}} = 18$) | `P6`: $6$ ($\mathrm{dof} = 12$), `P9`: $9$ ($\mathrm{dof} = 9$), `P12`: $12$ ($\mathrm{dof} = 6$), Real Control: $10$ ($\mathrm{dof} = 8$), compared against over-parameterized $\partial\beta_5$ baseline $19$ ($\mathrm{dof} = -1$) and Tier-4 $25$ ($\mathrm{dof} = -7$) | Zero clamps and zero hardcoded sentinel penalties. `checkedUnitInterval` fails closed beyond $10^{-11}$ rounding noise. Non-positive observables yield `null` log-residuals (never zero fill-ins or `return 100` sentinels), setting `all18RMS = null` and `BIC_2x = null` when fewer than `18/18` log-residuals are finite. |

---

## 1. Part A: Dynamical 5D Warped Orbifold One-Loop Brane-Kinetic Counterterm on `{3, 3, 3, 4, 3}`

### 1.1 Warped Geometry, Bessel KK Eigenvalues, NDA Scales, and Dual-Method Verification

On the `{3, 3, 3, 4, 3}` warped interval at depth $L_5 = 34$, the warp logarithm is $k\pi R = 34 \ln(\varphi^2) = 32.722404$ with warp factor $\epsilon = \varphi^{-68} = 6.1495 \times 10^{-15}$ and bulk infrared scale $M_{\mathrm{KK}} = k \epsilon = 3459.47\ \mathrm{GeV} \ge 3.4\ \mathrm{TeV}$. Solving the exact warped $AdS_5$ Bessel boundary conditions across all four orbifold parities yields:

- Exact first Kaluza-Klein resonance masses: $m_1^{(+,+)} = 8486.44\ \mathrm{GeV}$ (SM gauge KK boson), $m_1^{(-,+)} = 8319.41\ \mathrm{GeV}$ (broken GUT $X,Y$ KK boson), and $m_0^{(+,-)} = 865.18\ \mathrm{GeV}$ (Agashe-Delgado-Sundrum light $(+,-)$ mode matching $x_0 \simeq \sqrt{2 / (k\pi R)}$). Avoiding $(+,-)$ gauge assignments and infrared BLKT mass lowering keeps all colored and electroweak KK resonances above $8.3\ \mathrm{TeV}$, eliminating the $1.98\ \mathrm{TeV}$ LHC resonance tension.
- Exact 5D bulk coupling and strong-coupling NDA scales from the unified baseline $\alpha_{\mathrm{bulk}}^{-1} = 35.333$: $k g_5^2 = 4\pi (k\pi R) / \alpha_{\mathrm{bulk}}^{-1} = 11.6378$, giving $\Lambda_{\mathrm{NDA}}^{\mathrm{SU}(5)} / k = 24\pi^3 / (5 k g_5^2) = 12.789$, $\Lambda_{\mathrm{NDA}}^{\mathrm{Spin}(10)} / k = 24\pi^3 / (8 k g_5^2) = 7.993$, reduced Planck ratio $M_{\mathrm{Pl,red}} / k = 1 / 0.231 = 4.329$, and 5D gravity scale $M_5 / k = (M_{\mathrm{Pl,red}} / k)^{2/3} = 2.656$.
- Exact Bessel Wronskian self-checks across all evaluation regimes: maximum relative error `7.63e-16` for $J_1 Y_0 - J_0 Y_1 = 2/(\pi x)$ and `1.79e-15` for $e^{-x} I_0 \cdot e^x K_1 + e^{-x} I_1 \cdot e^x K_0 = 1/x$.
- Exact two-loop RGE engine self-checks: $b_{\mathrm{em}}^{(5f)} = 1.888889 = 17/9$, $B_{33}^{(5f)} = -38.666667 = -116/3$, and RK4 step-doubling convergence (`64` vs `128` steps/decade from $M_Z$ to $1.212 \times 10^{16}\ \mathrm{GeV}$) of `3.20e-13`.

Dual-method cross-checks between analytical zeta-regularized modified-Bessel Wronskians and direct numerical KK-tower mode summation (`N = 200` vs `400` exact Bessel zeros):

1. **Warped spectral determinant on $L_5 = 34$ ($k\pi R = 32.722404$, $u = 4.0$):** Direct mode sum $\frac{1}{2}\sum_{n=1}^{N} [\ln(1 + u^2 / (x_n^{(+,+)})^2) - \ln(1 + u^2 / (x_n^{(-,+)})^2)]$ gives `-0.019813357` at $N = 200$ (`err = 3.90e-7`) and `-0.019813646` at $N = 400$ (`err = 1.00e-7`, `|N400 - N200| = 2.90e-7`), matching the exact analytical modified-Bessel Wronskian `-0.019813746` with strict $O(1/N^2)$ convergence well below $10^{-6}$.
2. **Direct KK mode-sum extraction of UV-brane orbifold coefficient $\Delta b_i^{\mathrm{orb}} = b_0 - \frac{1}{2} b_{\mathrm{KK}}$ ($k\pi R = 0.8$, $u = 6.0$):** Direct mode sum of the logarithmic slope $\sum_{n=1}^{N} [u^2/(u^2 + (x_n^{(+,+)})^2) - u^2/(u^2 + (x_n^{(-,+)})^2)]$ gives `-0.422988080` at $N = 200$ (`err = 1.38e-5`), `-0.422998414` at $N = 400$ (`err = 3.45e-6`, exact $4.0\times$ reduction), and Richardson extrapolation `-0.423001859` vs analytical Bessel slope `-0.423001866` (`err = 6.81e-9`). Converting to traceless $\Delta b_i^{\mathrm{orb}}$ matches exact analytical coefficients to `3.98e-8` for bulk `24` gauge (`(3.194444, -0.638889, -2.555556)`) and `6.06e-10` for bulk `5_H` scalar (`(0.005556, 0.038889, -0.044444)`).

### 1.2 Paired Negative Controls

| Control Configuration ($L_5 = 34$, $M_{\mathrm{KK}} = 3459.47\ \mathrm{GeV}$) | $\Delta_{\mathrm{unif}}$ | $M_{\mathrm{GUT}}$ (GeV) | $\sin^2\hat{\theta}_W$ (prop / bare pull) | $\alpha_s(M_Z)$ (pull) | $\tau_p$ (yr) |
| --- | --- | --- | --- | --- | --- |
| Baseline (`BLKT = 0`, PDG 5f, 2-loop) | `0.1247` | `1.212e+16` | `0.23052` (`-3.36s` / `-19.3s`) | `0.11743` (`-0.64s`) | `4.54e+35` |
| Negative Control A1 (Unbroken $\mathrm{SU}(5)$ `(+,+)` everywhere) | `0.1247` (`diff = 0.00e+0`) | `1.212e+16` | `0.23052` (`-3.36s` / `-19.3s`) | `0.11743` (`-0.64s`) | `4.54e+35` |
| Negative Control A2 (Wrong-sign parity on bulk `24` gauge, $\Lambda_{\mathrm{UV}}/k = 4$) | `0.2809` | `3.873e+15` | `0.22955` (`-7.57s` / `-43.4s`) | `0.11671` (`-1.43s`) | `4.70e+33` |

Unbroken $\mathrm{SU}(5)$ boundary conditions yield exact zero differential beta spread (`0.00e+0`) and exact zero unification shift (`0.00e+0`). Reversing the orbifold parity on bulk `24` gauge flips the sign of the threshold and widens $\Delta_{\mathrm{unif}}$ past `0.25` to `0.2809`.

### 1.3 Zero-Continuous-Parameter Bulk Multiplet Audit Across $\Lambda_{\mathrm{UV}} / k$

For each bulk multiplet component with UV-broken boundary conditions `(+,+)` vs `(-,+)`, the exact zeta-regularized 5D matching threshold combines the UV-brane logarithmic counterterm $\Delta b_i^{\mathrm{UV}} \ln(\Lambda_{\mathrm{UV}}/k) / (2\pi)$ with the exact warped Bessel KK-tower shift $c_{i,\mathrm{KK}} [\ln(k\pi R) - \ln(K_0(r) / K_1(r))] / (2\pi)$, where $c_{i,\mathrm{KK}} = -\frac{1}{2} \Delta b_{i,\mathrm{KK}}$. Projecting onto the unification invariant $I(\Delta) = \Delta_2 - \frac{5}{12}\Delta_1 - \frac{7}{12}\Delta_3$ gives exact analytical invariants $I_{\mathrm{UV}} = -5/12, I_{\mathrm{KK}} = +3/8$ for `M1`, $I_{\mathrm{UV}} = -17/48, I_{\mathrm{KK}} = +5/16$ for `M2`, $I_{\mathrm{UV}} = -23/48, I_{\mathrm{KK}} = +7/16$ for `M3`, $I_{\mathrm{UV}} = -17/48, I_{\mathrm{KK}} = -17/48$ for `M4`, $I_{\mathrm{UV}} = +3, I_{\mathrm{KK}} = 0$ for `M5`, and $I_{\mathrm{UV}} = -5/12, I_{\mathrm{KK}} = 0$ for `M6`.

| Model and $\Lambda_{\mathrm{UV}} / k$ | $I_{\mathrm{tot}}$ | $\Delta_{\mathrm{unif}}$ | $M_{\mathrm{GUT}}$ (GeV) | $\sin^2\hat{\theta}_W$ (prop / bare pull) | $\alpha_s(M_Z)$ (pull) | $\tau_p$ (yr) | Bare $1\sigma$ / Prop $1\sigma$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **`M1`: Bulk `SU(5)` `24` gauge + `1x 5_H` (IR split-adjoint)** | | | | | | | |
| $\Lambda_{\mathrm{UV}}/k = 2$ | `+0.17447` | `0.0659` | `6.15e+16` | `0.23170` (`+1.77s` / `+10.2s`) | `0.11831` (`+0.34s`) | `3.02e+38` | No / No |
| $\Lambda_{\mathrm{UV}}/k = 3$ | `+0.14397` | `0.0326` | `4.65e+16` | `0.23149` (`+0.88s` / `+5.0s`) | `0.11815` (`+0.17s`) | `9.89e+37` | No / **Yes** |
| $\Lambda_{\mathrm{UV}}/k = 4$ | `+0.12294` | `0.0097` | `3.84e+16` | `0.23135` (`+0.26s` / `+1.5s`) | `0.11804` (`+0.05s`) | `4.58e+37` | No / **Yes** |
| $\Lambda_{\mathrm{UV}}/k = M_{\mathrm{Pl,red}}/k = 4.329$ | `+0.11723` | **`0.0035`** | `3.64e+16` | **`0.23131` (`+0.09s` / `+0.5s`)** | `0.11802` (`+0.02s`) | `3.72e+37` | **Yes / Yes** |
| $\Lambda_{\mathrm{UV}}/k = 5$ | `+0.10691` | `0.0078` | `3.32e+16` | `0.23124` (`-0.21s` / `-1.2s`) | `0.11796` (`-0.04s`) | `2.55e+37` | No / **Yes** |
| $\Lambda_{\mathrm{UV}}/k = 2\pi$ | `+0.09072` | `0.0255` | `2.86e+16` | `0.23113` (`-0.69s` / `-3.9s`) | `0.11788` (`-0.13s`) | `1.41e+37` | No / **Yes** |
| $\Lambda_{\mathrm{UV}}/k = 8$ | `+0.07380` | `0.0439` | `2.45e+16` | `0.23102` (`-1.18s` / `-6.8s`) | `0.11780` (`-0.23s`) | `7.58e+36` | No / No |
| **`M2`: Bulk `SU(5)` `24` gauge + `2x 5_H`** | | | | | | | |
| Best discrete $\Lambda_{\mathrm{UV}}/k = 3$ | `+0.11876` | `0.0075` | `4.72e+16` | `0.23134` (`+0.20s` / `+1.2s`) | `0.11803` (`+0.04s`) | `1.04e+38` | No / **Yes** |
| $\Lambda_{\mathrm{UV}}/k = 4$ | `+0.10092` | `0.0122` | `3.88e+16` | `0.23121` (`-0.33s` / `-1.9s`) | `0.11794` (`-0.06s`) | `4.80e+37` | No / **Yes** |
| **`M3`: Bulk `SU(5)` `24` gauge only (IR Higgs)** | | | | | | | |
| $\Lambda_{\mathrm{UV}}/k = 5$ | `+0.12650` | `0.0117` | `3.28e+16` | `0.23136` (`+0.31s` / `+1.8s`) | `0.11805` (`+0.06s`) | `2.44e+37` | No / **Yes** |
| Best discrete $\Lambda_{\mathrm{UV}}/k = 2\pi$ | `+0.10787` | `0.0084` | `2.83e+16` | `0.23124` (`-0.23s` / `-1.3s`) | `0.11796` (`-0.04s`) | `1.36e+37` | No / **Yes** |
| **`M4`: Full bulk `24` + `2x 5_H` + `24_F` + `5_F+5bar_F` + `3x 16_i` at $c=1/2$** | | | | | | | |
| Range $\Lambda_{\mathrm{UV}}/k \in [2, 8]$ | `-0.247` to `-0.317` | `0.3618` to `0.4406` | `3.37e+16` to `1.37e+16` | `0.22906` to `0.22857` (`-9.74s` to `-11.87s` prop) | `0.11635` to `0.11599` | `2.72e+37` to `7.30e+35` | No / No |
| **`M5`: Bulk `Spin(10)` `45` (UV Pati-Salam) + `10_H` (pure UV log)** | | | | | | | |
| Best discrete $\Lambda_{\mathrm{UV}}/k = 2$ | `+0.33095` | `0.2046` | `1.02e+16` | `0.23255` (`+5.51s` / `+31.6s`) | `0.11896` (`+1.06s`) | `2.26e+35` | No / No |
| **`M6`: Diagnostic pure UV log only (`24` + `5_H`, warped KK OFF)** | | | | | | | |
| Range $\Lambda_{\mathrm{UV}}/k \in [2, 8]$ | `-0.046` to `-0.138` | `0.1748` to `0.2750` | `7.97e+15` to `3.44e+15` | `0.23021` to `0.22959` (`-4.71s` to `-7.41s` prop) | `0.11720` to `0.11674` | `8.45e+34` to `2.93e+33` | No / No |

### 1.4 Candid Sensitivity, Matching-Scale, and Proton-Decay Disclosures for $\Lambda_{\mathrm{UV}} / k$

Evaluating the exact cutoff sensitivity, bridge constants, and UV-brane scale audit of primary Model `M1` (`24` gauge plus `1x 5_H` with IR split-adjoint at $M_{\mathrm{KK}} = 3459.47\ \mathrm{GeV}$):

- Asymptotic UV-log slope: $I_{\mathrm{UV}} / (2\pi) = -0.06631$.
- Exact local total cutoff derivative at $r_* = 4.5243$ (including the Bessel threshold term $-\frac{d}{d\ln r}\ln(K_0(r)/K_1(r))$): $dI_{\mathrm{tot}} / d\ln r \big|_{r_*} = -0.07178$ (central finite-difference cross-check `-0.07178`, analytic-vs-FD discrepancy `8.78e-12`).
- Exact central closure point and Lean Theorem 2 bridge constants: $r_* = \Lambda_{\mathrm{UV}} / k = 4.5243$, required unification invariant $I_{\mathrm{req}}(r_*) = 0.114061 \in [0.1140, 0.1141]$, and effective warped logarithm $L_{\mathrm{warp}}(r_*) = \ln(k\pi R) - \ln(K_0(r_*)/K_1(r_*)) = 3.588295 \in [3.588, 3.589]$.
- **Propagated $1\sigma$ simultaneous closure band:** $\Lambda_{\mathrm{UV}} / k \in [2.836, 7.321]$, spanning a $2.58\times$ wide window that covers four of the six non-Planck discrete ratios (`3, 4, 5, 2pi`) plus the canonical reduced-Planck ratio $M_{\mathrm{Pl,red}}/k = 4.329$, with 4D dimension-6 proton lifetimes $\tau_p \in [1.41 \times 10^{37}, 9.89 \times 10^{37}]\ \mathrm{yr}$ ($588\times$ to $4120\times$ Super-K) and zero $1.98\ \mathrm{TeV}$ LHC resonance tension.
- **Bare $1\sigma$ simultaneous closure band (`±0.00004` on $\sin^2\hat{\theta}_W$):** $\Lambda_{\mathrm{UV}} / k \in [4.166, 4.916]$ ($\pm 8.3\%$ width around `4.5243`). The canonical reduced-Planck cutoff $\Lambda_{\mathrm{UV}} = M_{\mathrm{Pl,red}}$ ($4.329\, k$) falls cleanly inside this bare $1\sigma$ window ($\Delta_{\mathrm{unif}} = 0.0035$, $\sin^2\hat{\theta}_W = 0.23131$ at $+0.5\sigma$ bare and $+0.09\sigma$ propagated). However, none of the coarse integer ratios `{2, 3, 4, 5, 2pi, 8}` lands inside `[4.166, 4.916]` (integer `4` sits at `+1.5s` bare and integer `5` at `-1.2s` bare). Thus propagated $1\sigma$ closure is robust across the NDA/Planck scale, whereas sub-$0.00004$ bare $1\sigma$ closure still depends continuously on $\ln(\Lambda_{\mathrm{UV}}/k)$ and on any $O(1)$ UV-brane bare kinetic matching constant.
- **UV-brane matching-scale gap ($M_{\mathrm{GUT}}$ vs $\mu = k$):** For `M1` at $\Lambda_{\mathrm{UV}} = M_{\mathrm{Pl,red}}$, effective 4D coupling unification occurs at $M_{\mathrm{GUT}} = 3.6440 \times 10^{16}\ \mathrm{GeV}$, which sits $15.44\times$ below the UV brane curvature scale $k = 5.6256 \times 10^{17}\ \mathrm{GeV}$. Evaluating $\alpha_i^{-1}(\mu = k) - \Delta_i$ directly at the UV brane yields `spreadAtUvBraneK = 4.1728`. Matching directly at $\mu = k$ would therefore require either lowering $k$ to $\sim 3.64 \times 10^{16}\ \mathrm{GeV}$ (reducing warp depth to $L_5 \approx 31$ to keep $M_{\mathrm{KK}} \ge 3.4\ \mathrm{TeV}$) or adding non-universal $O(4.2)$ bare UV-brane kinetic shifts.
- **5D `(-,+)` $X,Y$ KK proton-decay localization caveat:** The reported $\tau_p = 3.72 \times 10^{37}\ \mathrm{yr}$ uses standard 4D dimension-6 $X, Y$ exchange at $M_{\mathrm{GUT}}$. In the 5D `(-,+)` orbifold, the first $X, Y$ Kaluza-Klein boson sits at $m_1^{(-,+)} = 8.32\ \mathrm{TeV}$, so five-dimensional proton stability relies on UV-localized first- and second-generation fermion wavefunctions ($c > 1/2$) suppressing the $X, Y$ KK overlap and on the absence of flavor-mixing decay through the IR-localized third-generation $c(10_3) = 0$.
- **Essential mechanism isolated by `M4` and `M6`:** Dropping the exact warped Bessel KK threshold (`M6`) flips the shift negative ($\Delta_{\mathrm{unif}} \ge 0.1748$), and placing the vector-like `24_F` and `5_F + 5bar_F` multiplets in the bulk at conformal $c = 1/2$ (`M4`) also flips $I_{\mathrm{KK}}$ negative ($\Delta_{\mathrm{unif}} \ge 0.3618$). Closure specifically relies on the positive warped gauge KK mass splitting $m_n^{(+,+)} > m_n^{(-,+)}$ with split-adjoint matter localized on the IR brane (or UV-localized with $c > 1/2$).

---

## 2. Part B: Strictly Predictive ($k_{\mathrm{discrete}} \le 12 < 18$, $k_{\mathrm{continuous}} = 0$) $\mathbb{Z}/24$ Bulk-Flux and $\mathbb{Z}[\zeta_9]$ Flavor Audit

### 2.1 Native $\mathbb{Z}/24$ Cabibbo Scale and Strictly Nested Predictive Tiers

At electroweak warp depth $L_{\mathrm{EW}} = 38$ ($k L_{\mathrm{EW}} = 36.572099$), a single step $\Delta c = 1/24$ on the native `D_4` bulk-flux lattice multiplies the warped zero-mode overlap by

$$\lambda_{24} = e^{-k L_{\mathrm{EW}} / 24} = 0.21787,$$

directly matching the Cabibbo scale $|V_{us}| = 0.22500$ without fitting a continuous Froggatt-Nielsen parameter. Fixing all UV flavor textures strictly to canonical unitary $F_3$ (up, charged leptons, $M_R^{-1}$) and $\mathrm{diag}(1, \zeta_9^{p_1}, \zeta_9^{p_2}) F_3^\dagger$ (down, Dirac neutrinos) with flat $\mathrm{SU}(5)$-singlet right-handed neutrinos $c(\nu_R) = 0$ defines three strictly nested under-parameterized tiers with $k_{\mathrm{continuous}} = 0$ and $\mathrm{dof} = 18 - k_{\mathrm{discrete}} > 0$:

- **`P6` ($k_{\mathrm{discrete}} = 6$, $\mathrm{dof} = 12$):** $n_{10} = [n_{10,1}, n_{10,2}, 0]$ (`2` ints, 3rd generation pinned to IR boundary), $n_{\bar{5}} = [n_{\bar{5},12}, n_{\bar{5},12}, n_{\bar{5},3}]$ (`2` ints, $\mathbb{Z}_2$ 1-2 symmetry), seesaw depth $L_R$ (`1` int), and one $\mathbb{Z}_9$ character $p$ with $(p_1, p_2) = (p, 2p \bmod 9)$ (`1` int).
- **`P9` ($k_{\mathrm{discrete}} = 9$, $\mathrm{dof} = 9$):** Full monotone $n_{10}$ triple (`3` ints), full monotone $n_{\bar{5}}$ triple (`3` ints), $L_R$ (`1` int), and full $(p_1, p_2) \in \mathbb{Z}_9^2$ (`2` ints).
- **`P12` ($k_{\mathrm{discrete}} = 12$, $\mathrm{dof} = 6$):** `P9` plus three orbifold-splitting shifts $(s_{u1}, s_{e1}, s_{e3})$ in units of $1/24$ for first-generation $u_R^c$, first-generation $e_R^c$, and third-generation $e_R^c$ (`3` ints).

Side-by-side comparison across all tiers, over-parameterized baselines, continuous `SM_18`, and the purely real $k = 0$ negative control:

| Model Tier | $(k_c, k_d)$ | $\mathrm{dof}$ | Charged / All-18 RMS (dex) | $|V_{us}|$ / $|V_{cb}|$ / $|V_{ub}|$ | $\delta_{\mathrm{CKM}}$ (deg) / $|J_{\mathrm{CP}}|$ | $\sin^2\theta_{12}$ / $\sin^2\theta_{23}$ / $\sin^2\theta_{13}$ | $\chi^2$ ($\chi^2/\mathrm{dof}$) | $\mathrm{BIC}_{\chi^2}$ / $\mathrm{BIC}_{2\times}$ | MDL Bits (Params) | Within $2\times$ / $\le 3\sigma$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SM_18` continuous baseline | `(18, 0)` | `0` | `0.0000` / `0.0000` | exact | exact | exact | `0.0` (`N/A`) | `52.03` / `52.03` | `126.71` (`126.7`) | `18/18` / `18/18` |
| **`P6_SU5_MINIMAL_Z24_Z9`** | `(0, 6)` | **`12`** | `0.2495` / `0.3379` | `0.0235` / `0.0414` / `0.00149` | `53.63` / `1.160e-6` | `0.5833` / `0.1842` / `0.04270` | `54709.3` (`4559.1`) | `54726.6` / **`40.02`** | `39483.8` (`19.4`) | `13/18` / `1/18` |
| **`P9_SU5_FULL_Z24_Z9`** | `(0, 9)` | **`9`** | `0.3628` / `0.3041` | `0.1495` / `0.0453` / `0.00909` | `74.60` / `5.864e-5` | `0.1904` / `0.2116` / `0.01253` | `104180.3` (`11575.6`) | `104206.3` / **`44.38`** | `75177.3` (`27.2`) | `14/18` / `2/18` |
| **`P12_SU5_ORBIFOLD_SPLIT_Z24_Z9`** | `(0, 12)` | **`6`** | `0.1505` / **`0.1943`** | `0.1502` / `0.0453` / `0.00912` | `74.28` / `5.898e-5` | `0.1919` / `0.2111` / `0.01274` | `11554.7` (`1925.8`) | `11589.4` / **`42.18`** | `8372.2` (`37.2`) | **`16/18`** / `4/18` |
| `COARSE_PARTIAL_BETA5_K19` | `(0, 19)` | `-1` | `0.4520` / `0.3627` | `0.2587` / `0.0239` / `0.01258` | `28.44` / `3.574e-5` | `0.3185` / `0.3250` / `0.02021` | `50635.7` (`OVERPARAM`) | `50690.6` / `81.04` | `36564.1` (`38.2`) | `9/18` / `1/18` |
| `TIER4_PARTIAL_BETA5_Z9_K25` | `(0, 25)` | `-7` | `0.3839` / `0.2778` | `0.1529` / `0.0374` / `0.00368` | `67.72` / `1.925e-5` | `0.2928` / `0.3978` / `0.02502` | `26425.9` (`OVERPARAM`) | `26498.1` / `87.58` | `19117.1` (`54.8`) | `13/18` / `4/18` |
| `NEGATIVE_CONTROL_REAL_K0_P12` | `(0, 10)` | `8` | `0.3010` / `null` (`0.6154` on `17/18`) | `0.0044` / `0.1978` / `0.00770` | `0.00` / `0.000e+0` | `0.0629` / `0.4399` / `0.00159` | `159303.9` (`19913.0`) | `159332.8` / `null` | `114944.4` (`30.9`) | `9/18` / `3/18` |

Dual-method verification and discrete flux assignments:

- **Exact dual-method SVD vs Hermitian $Y Y^\dagger$ agreement:** Across all six discrete models, CKM unitarity residuals satisfy $\|V^\dagger V - I\| \le 1.50 \times 10^{-15}$ (both methods), maximum $|V_{ij}|$ discrepancy is $\le 2.33 \times 10^{-10}$ (matching the IEEE-754 floor of $\kappa(Y_u Y_u^\dagger) \approx 2 \times 10^{10}$), and maximum $|\Delta J_{\mathrm{CP}}|$ is $\le 1.68 \times 10^{-13}$.
- **Strict native $\mathbb{Z}[\zeta_9]$ purity:** `P6`, `P9`, `P12`, `TIER4`, and the real control all satisfy $\max |\sin(9 \arg z)| \le 2.82 \times 10^{-15}$ and $\mathrm{UV\_cond} = 1.000$ (versus `1.00e+0` on the legacy `K19` baseline containing phase $i$).
- **Optimal discrete flux vectors:**
  - `P6`: `n10 = [16, 13, 0]/24`, `n5bar = [15, 15, 14]/24`, `L_R = 16`, `Z_9 = (p1 = 4, p2 = 8)`.
  - `P9`: `n10 = [15, 13, 0]/24`, `n5bar = [16, 15, 14]/24`, `L_R = 16`, `Z_9 = (p1 = 5, p2 = 0)`.
  - `P12`: `n10 = [15, 13, 0]/24`, `n5bar = [16, 15, 14]/24`, `L_R = 16`, `Z_9 = (p1 = 5, p2 = 0)`, `split = (sU1 = 1, sE1 = 1, sE3 = 3)`.
- **Paired CP negative control (`NEGATIVE_CONTROL_REAL_K0_P12`):** Replacing $F_3$ and $D F_3^\dagger$ with purely real orthogonal $H_3$ and $P_3 M_3$ at zero $\mathbb{Z}_9$ phase eliminates CP violation identically ($|J_{\mathrm{CP}}| = 0.000 \times 10^0$, $\delta_{\mathrm{CKM}} = 0.00^\circ$, `log10Residual = null` on $\delta_{\mathrm{CKM}}$), yielding `all18RMS = null`, `BIC_2x = null`, and `finiteOnlyRMS = 0.6154 dex` across the `17/18` finite observables (vs `0.1943 dex` across all `18/18` observables for `P12`).

### 2.2 Full 18-Observable Breakdown for Strictly Predictive `P12` ($k_c = 0, k_d = 12, \mathrm{dof} = 6$)

| Observable | Predicted | PDG 2024 / NuFIT 6.0 Target | Ratio | $\log_{10}(\mathrm{pred}/\mathrm{target})$ | Pull ($\sigma$) |
| --- | --- | --- | --- | --- | --- |
| $m_u(M_Z)$ [GeV] | `2.0219e-3` | `1.2400e-3` | `1.631x` | `+0.212` | `+3.50s` |
| $m_c(M_Z)$ [GeV] | `7.2252e-1` | `6.2000e-1` | `1.165x` | `+0.066` | `+4.72s` |
| $m_t(M_Z)$ [GeV] | `1.0094e+2` | `1.6826e+2` | `0.600x` | `-0.222` | `-40.01s` |
| $m_d(M_Z)$ [GeV] | `1.9582e-3` | `2.6900e-3` | `0.728x` | `-0.138` | `-2.72s` |
| $m_s(M_Z)$ [GeV] | `5.7869e-2` | `5.3500e-2` | `1.082x` | `+0.034` | `+0.96s` |
| $m_b(M_Z)$ [GeV] | `2.0259e+0` | `2.8550e+0` | `0.710x` | `-0.149` | `-19.36s` |
| $m_e(M_Z)$ [GeV] | `4.9384e-4` | `4.8658e-4` | `1.015x` | `+0.006` | `+1.49s` |
| $m_\mu(M_Z)$ [GeV] | `5.7694e-2` | `1.0272e-1` | `0.562x` | `-0.251` | `-43.83s` |
| $m_\tau(M_Z)$ [GeV] | `1.7554e+0` | `1.7462e+0` | `1.005x` | `+0.002` | `+0.53s` |
| $|V_{us}|$ | `1.5016e-1` | `2.2500e-1` | `0.667x` | `-0.176` | `-33.26s` |
| $|V_{cb}|$ | `4.5326e-2` | `4.1820e-2` | `1.084x` | `+0.035` | `+4.19s` |
| $|V_{ub}|$ | `9.1151e-3` | `3.6900e-3` | `2.470x` | `+0.393` | `+49.01s` |
| $\delta_{\mathrm{CKM}}$ [deg] | `7.4277e+1` | `6.5550e+1` | `1.133x` | `+0.054` | `+5.63s` |
| $\sin^2(\theta_{12})$ | `1.9187e-1` | `3.0800e-1` | `0.623x` | `-0.206` | `-9.68s` |
| $\sin^2(\theta_{23})$ | `2.1108e-1` | `4.7000e-1` | `0.449x` | `-0.348` | `-15.23s` |
| $\sin^2(\theta_{13})$ | `1.2736e-2` | `2.2150e-2` | `0.575x` | `-0.240` | `-16.23s` |
| $\Delta m^2_{21}$ [$\mathrm{eV}^2$] | `4.8144e-5` | `7.4900e-5` | `0.643x` | `-0.192` | `-14.08s` |
| $\Delta m^2_{31}$ [$\mathrm{eV}^2$] | `3.7134e-3` | `2.5130e-3` | `1.478x` | `+0.170` | `+57.16s` |

With only `12` discrete integers against `18` observables ($\mathrm{dof} = 6$), `P12` places `16/18` observables within a factor of `2x` (`all18RMS = 0.1943 dex`), outperforming both the over-parameterized `K19` baseline (`0.3627 dex`, `9/18`) and `K25` Tier-4 (`0.2778 dex`, `13/18`) while cutting total $\chi^2$ by $4.4\times$ relative to `K19` and $2.3\times$ relative to `K25`.

### 2.3 Out-of-Sample Split-Sector Cross-Validation and 5,000-Trial Null Ensemble

Fitting discrete bulk fluxes strictly on the `10` charged-sector training observables (`9` charged-fermion masses plus $|V_{us}|$, with zero access to $|V_{cb}|, |V_{ub}|, \delta_{\mathrm{CKM}}, |J_{\mathrm{CP}}|$, or any neutrino observable) and predicting the `7` scale-invariant held-out observables (`|V_cb|, |V_ub|, delta_CKM, sin^2(12), sin^2(23), sin^2(13), r_nu = Delta m^2_21 / Delta m^2_31`) with zero refitting yields:

| CV Split (`10` Train -> `7` Held-Out) | $k_{\mathrm{train}}$ | Train-10 RMS | Held-Out-7 RMS | $|V_{cb}|$ (`0.04182`) | $|V_{ub}|$ (`0.00369`) | $\delta_{\mathrm{CKM}}$ (`65.55`) | $|J_{\mathrm{CP}}|$ (`3.08e-5`) | $\sin^2\theta_{12}$ (`0.308`) | $\sin^2\theta_{23}$ (`0.470`) | $\sin^2\theta_{13}$ (`0.02215`) | $r_\nu$ (`0.02981`) | Null $p_{\mathrm{emp}}$ (`z_log`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CV_P6_TRAIN10_PRED7` | `5` | `0.3674` | **`0.5429`** | `0.10081` | `0.003413` | `33.36` | `5.47e-6` | `1.0000` | `0.0922` | `0.22392` | `0.01706` | **`8.80e-3`** (`-1.98`) |
| `CV_P9_TRAIN10_PRED7` | `8` | `0.3487` | **`0.5887`** | `0.07500` | `0.005546` | `12.01` | `1.28e-5` | `0.2065` | `0.0381` | `0.00485` | `0.01296` | **`1.54e-2`** (`-1.85`) |
| `CV_P12_TRAIN10_PRED7` | `11` | `0.1454` | `1.1562` | `0.00492` | `0.025089` | `37.69` | `1.40e-5` | `0.0023` | `0.1770` | `0.00045` | `0.01187` | `2.61e-1` (`-0.77`) |

Against the `5,000`-trial deterministic SplitMix64 (`seed = 0x24093434`) random $\mathbb{Z}/24$ flux null ensemble drawn uniformly over the exact `P12` monotone search domain (`46/5000` trials have at least one non-positive observable and are tracked as degenerate with zero hardcoded sentinel penalties, ranked strictly worse than any finite model in nonparametric $p_{\mathrm{emp}}$ over all `5,000` trials and excluded from parametric statistics; across the `4,954` non-degenerate finite trials: `null all-18 mean = 2.6224 dex`, `std = 1.3554 dex`, `median = 2.3190 dex`, `1st percentile = 0.9967 dex`, `min = 0.6122 dex`, `null held-out-7 mean = 2.3159 dex`, `std = 1.8227 dex`, `1st percentile = 0.5519 dex`):

- **Full-18 statistical significance:** All three predictive tiers (`P6` `0.3379 dex`, `P9` `0.3041 dex`, `P12` `0.1943 dex`) beat every single one of the `5,000` random trials (`0 / 5000`), yielding nonparametric empirical $p_{\mathrm{emp}} = 2.00 \times 10^{-4} < 0.01$ with finite-ensemble log-RMS z-scores `z_log = -4.79` (`P6`), `-5.05` (`P9`), and `-6.15` (`P12`) (`z_raw = -1.69, -1.71, -1.79` on the right-skewed linear RMS scale).
- **Out-of-sample bias-variance transition:** Under-parameterized `CV_P6` ($k_{\mathrm{train}} = 5 < 10$) and `CV_P9` ($k_{\mathrm{train}} = 8 < 10$) recover the exact bulk fluxes (`[16,13,0]/[15,15,14]` and `[15,13,0]/[16,15,14]`) from charged-sector data alone and generalize out-of-sample at $p_{\mathrm{emp}} = 8.80 \times 10^{-3}$ (`P6`, `0.5429 dex`, `z_log = -1.98`) and $p_{\mathrm{emp}} = 1.54 \times 10^{-2}$ (`P9`, `0.5887 dex`, `z_log = -1.85`). By contrast, `CV_P12` has $k_{\mathrm{train}} = 11 > 10$ training observables, so it overfits the charged-sector training set (`0.1454 dex`) by shifting $n_{10} \to [14,13,0]$ and $n_{\bar{5}} \to [17,15,14]$, which degrades held-out generalization to `1.1562 dex` ($p_{\mathrm{emp}} = 0.261$, `z_log = -0.77`).
- **Candid MDL / BIC verdict:** In parameter-complexity bits alone, `P6` (`19.4 bits`), `P9` (`27.2 bits`), and `P12` (`37.2 bits`) compress `SM_18` (`126.71 bits`) by $3.4\times$ to $6.5\times$, and at coarse factor-of-2 texture tolerance all three beat `SM_18` (`BIC_dex2x = 40.02, 44.38, 42.18` vs `52.03`). However, at exact sub-percent PDG and NuFIT uncertainties, none of `P6`, `P9`, or `P12` beats `SM_18` $\mathrm{BIC}_{\chi^2} = 52.03$ (`P12` sits at $\chi^2 = 11554.7$, $\chi^2/\mathrm{dof} = 1925.8$, $\mathrm{BIC}_{\chi^2} = 11589.4$, $\mathrm{MDL} = 8372.2\ \mathrm{bits}$) due to the irreducible quantization floor of the $\Delta c = 1/24$ overlap lattice and fixed unitary UV matrices.

---

## 3. Open Boundaries (What This Laboratory Does Not Prove)

1. **No microscopic UV completion fixing $\Lambda_{\mathrm{UV}} / k$, no direct unification at $\mu = k$, and 5D $X,Y$ proton-decay localization assumption:** Part A demonstrates that dynamical one-loop orbifold brane-kinetic counterterms combined with the exact warped Bessel KK-tower threshold (`M1`: bulk $\mathrm{SU}(5)$ `24` gauge plus `5_H`, or `M3`: bulk `24` gauge only) close the $L_5 = 34$ effective 4D gauge-unification gap inside propagated $1\sigma$ across $\Lambda_{\mathrm{UV}}/k \in [2.84, 7.32]$ with $M_{\mathrm{KK}} = 3459.47\ \mathrm{GeV}$ (first KK gauge boson at $8.49\ \mathrm{TeV}$, eliminating the $1.98\ \mathrm{TeV}$ LHC tension) and achieve bare $1\sigma$ closure at the canonical reduced-Planck cutoff $\Lambda_{\mathrm{UV}} = M_{\mathrm{Pl,red}} = 4.329\, k$ ($\Delta_{\mathrm{unif}} = 0.0035$, $+0.5\sigma$ bare). It does not derive the exact UV-brane bare kinetic matching constant at $\Lambda_{\mathrm{UV}}$ from a UV-complete quantum gravity theory, so bare $1\sigma$ closure remains sensitive to $\ln(\Lambda_{\mathrm{UV}}/k)$ at the $\pm 8.3\%$ level and fails on bulk-conformal `24_F + 5_F` (`M4`) or pure UV-log-only approximations (`M6`). Furthermore, effective 4D matching occurs at $M_{\mathrm{GUT}} = 3.6440 \times 10^{16}\ \mathrm{GeV} = k / 15.44$ rather than directly at the UV brane $\mu = k = 5.6256 \times 10^{17}\ \mathrm{GeV}$ (where `spreadAtUvBraneK = 4.1728`; matching directly at $\mu = k$ would require lowering $k$ to $\sim 3.64 \times 10^{16}\ \mathrm{GeV}$ and reducing $L_5$ to $\sim 31$ to keep $M_{\mathrm{KK}} \ge 3.4\ \mathrm{TeV}$, or adding non-universal $O(4.2)$ bare UV-brane shifts), and the quoted 4D dimension-6 proton lifetime $\tau_p = 3.72 \times 10^{37}\ \mathrm{yr}$ does not bound 5D `(-,+)` $m_1^{(-,+)} = 8.32\ \mathrm{TeV}$ $X, Y$ KK exchange, whose suppression relies on UV-localized first- and second-generation fermion wavefunctions ($c > 1/2$) and absence of flavor-mixing decay through $c(10_3) = 0$.
2. **No sub-percent flavor derivation beating `SM_18` PDG BIC:** Part B proves that strictly under-parameterized ($k_c = 0$, $k_d \in \{6, 9, 12\} < 18$) $\mathbb{Z}/24$ bulk-flux and native $\mathbb{Z}[\zeta_9]$ models achieve `0.1943 dex` all-18 RMS (`16/18` within `2x`), beat `5,000` random discrete trials at $p_{\mathrm{emp}} = 2.00 \times 10^{-4}$ (`z_log = -6.15` over the `4,954` finite null trials), beat `SM_18` BIC at the factor-of-2 texture scale (`40.02` to `44.38` vs `52.03`), and generalize out-of-sample when $k_{\mathrm{train}} < 10$ (`CV_P6` $p_{\mathrm{emp}} = 8.80 \times 10^{-3}$, `CV_P9` $p_{\mathrm{emp}} = 1.54 \times 10^{-2}$). It does not derive the discrete flux integers from a unique topological action principle, it shows explicit overfitting when `CV_P12` fits $k_{\mathrm{train}} = 11 > 10$ training observables, and it retains an irreducible sub-percent precision floor ($\chi^2/\mathrm{dof} = 1925.8$, worst pull $+57.2\sigma$ on $\Delta m^2_{31}$, $-43.8\sigma$ on $m_\mu$, $-40.0\sigma$ on $m_t$) that prevents beating `SM_18` $\mathrm{BIC}_{\chi^2} = 52.03$ without continuous $O(1)$ UV Yukawa deformations.
