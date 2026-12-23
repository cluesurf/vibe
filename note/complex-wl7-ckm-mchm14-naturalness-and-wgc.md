# Complex WL7 Mixing Modular Departure Custodial Naturalness and Lattice WGC Dark Energy

This note records the deterministic numerical audit of three interconnected open boundaries in warped five-dimensional unification on the discrete $`\{3, 3, 3, 4, 3\}`$ deep-funnel geometry:

1. Resolving the `+4.8 deg` (`+3.09 sigma`, or `71.51 deg` / `+3.86 sigma` on the two-loop $`B_5`$ baseline) discrete $`\mathbb{Z}_{12}`$ CKM phase overshoot under strict Akaike ($`\mathrm{AIC} = \chi^2 + 2 k`$) and Bayesian ($`\mathrm{BIC} = \chi^2 + k \ln 18`$) penalties across all 18 PDG 2026 observables by testing off-diagonal complex $`\mathbb{Z}_{12}`$ `WL7` $`\bar{5}`$ vector-like mixing (Mechanism 1A) head-to-head against dynamically stabilized modular departure $`\tau = \omega + \varepsilon`$ (Mechanism 1B).
2. Scanning exact 1-loop holographic Coleman-Weinberg electroweak symmetry breaking and Barbieri-Giudice naturalness $`\Delta_{\mathrm{BG}}`$ across all standard custodial $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ top-partner representations ($`MCHM_5`$, $`MCHM_{10}`$, $`MCHM_{14}`$, $`MCHM_{14+1}`$, $`14_L + composite t_R`$, $`14_L + 5_R`$, and $`14_L + 10_R`$) under simultaneous LHC Run-3 Higgs couplings, ATLAS/CMS vector-like top-partner exclusions, KK-gluon exclusions, custodial $`P_{LR}`$ $`Z \to b_L \bar{b}_L`$ bounds, and correlated Peskin-Takeuchi $`(S, T)`$ bounds.
3. Auditing three discrete-lattice Weak Gravity Conjecture dark-energy mechanisms against DESI DR2 (2025) $`(w_0, w_a)`$ constraints and the Strong Single-Dominant-Instanton WGC: Kim-Nilles-Peloso 2-axion alignment on the integer $`L_{5, 2} \subset E_{10} \oplus U_2`$ lattice, multi-instanton harmonic phase interference, and Kaloper-Padilla unimodular sequestering paired with late-time thawing quintessence.

All computations are strictly deterministic (zero pseudorandom generators) and live in `code/physics/complex-wl7-ckm-mchm14-naturalness-and-wgc-lab.ts`, verified by `test/experiment/complex-wl7-ckm-mchm14-naturalness-and-wgc-lab.ts` (14/14 assertions passing, 0 strict TypeScript errors, $`11.80 s`$ runtime).

---

## 1. Complex Off-Diagonal WL7 Mixing and Modular Departure

### 1.1 Plaquette-Phase Invariance Audit and Exact SVD Projection

Every quark and lepton observable is evaluated against the exact two-loop Standard Model targets at the two-funnel matching scale $`M_{\mathrm{IR}} = 2446.21\ \mathrm{GeV}`$. For $`3 \times (5 \oplus \bar{5})`$ vector-like `WL7` pairs mixing with the three chiral $`\bar{5} = (d^c, L)`$ families through a $`3 \times 3`$ matrix $`m_{\mathrm{mix}}`$ and diagonal $`24_H`$-split vector-like mass matrices $`M_r`$, the exact chiral zero-mode projection is the $`3 \times 3`$ upper block of the nullspace of the $`3 \times 6`$ Dirac mass matrix $`[m_{\mathrm{mix}}, M_r]`$. Up to a right-acting $`U(3)`$ zero-mode basis rotation, this equals the positive-definite Hermitian inverse square root:

$$C_r = \left(I_3 + m_{\mathrm{mix}}^\dagger (M_r^\dagger M_r)^{-1} m_{\mathrm{mix}}\right)^{-1/2}$$

Direct numerical cross-checks establish the following invariants:

- Real positive diagonal $`Q`$ profile rescaling preserves quartic Hermitian plaquette phases $`\arg[(H_u)_{12} (H_d)_{21} (H_u)_{23} (H_d)_{32}]`$ to $`4.44 \times 10^{-16}\ \mathrm{rad}`$, and uniform positive scaling on $`d^c`$ preserves $`\delta_{\mathrm{CKM}}`$ to $`3.08 \times 10^{-13}\ \mathrm{rad}`$.
- Turning on a single complex off-diagonal `WL7` entry $`E_{21}`$ ($`|\kappa| = 0.45`$, phase $`\pi / 3`$) breaks plaquette invariance by $`0.0722\ \mathrm{rad}`$ and shifts $`\delta_{\mathrm{CKM}}`$ by $`1.73^\circ`$ even at frozen couplings.
- Direct $`6 \times 6`$ SVD nullspace computation matches the analytic polar matrix $`C_r = G_r^{-1/2}`$ to $`4.47 \times 10^{-16}`$ on the Gram identity $`C_r^{\mathrm{SVD}} (C_r^{\mathrm{SVD}})^\dagger = G_r^{-1}`$, $`4.10 \times 10^{-16}`$ on the Dirac kernel residual $`m_{\mathrm{mix}} C_r + M_r S_r = 0`$, and $`4.18 \times 10^{-11}`$ across all 18 physical observables.
- Right-acting $`U(3)`$ basis invariance $`C_r \to C_r W`$ holds across all quark, charged-lepton, and neutrino observables to $`2.31 \times 10^{-11}`$.
- Exact $`2T`$ modular equivariance of $`Y_2(\tau), Y_4(\tau), Y_6(\tau)`$ at displaced $`\tau = \omega + 0.032 + 0.041 i`$ holds to $`1.92 \times 10^{-14}`$, and the $`D_4`$ lattice theta function $`\Theta_{D_4}(\tau) = 1 + 24 \sum_{n \ge 1} \sigma_1^{\mathrm{odd}}(n) q^n`$ matches direct 4D lattice summation to $`3.99 \times 10^{-15}`$.

### 1.2 Mechanism 1A: Discrete $`\mathbb{Z}_{12}`$ Off-Diagonal WL7 Mixing

Scanning all 9 minimal one-parameter off-diagonal textures ($`E_{12}, E_{21}, E_{23}, E_{32}, E_{13}, E_{31}, \mathrm{Sym}_{12}, \mathrm{Sym}_{23}`$, and cyclic $`\mathbb{Z}_3`$) across every distinct discrete $`\mathbb{Z}_{12}`$ phase $`e^{2\pi i k / 12}`$ ($`k \in \{0, 1, 2, 3, 4, 5\}`$, $`k_c = 13`$ continuous parameters) yields the top five models below:

| Texture | $`\mathbb{Z}_{12}`$ Step | $`\chi^2_{18}`$ ($`q / l / \nu`$) | AIC | BIC | $`\Delta\mathrm{BIC}`$ vs $`B_5`$ | $`\delta_{\mathrm{CKM}}`$ (PDG pull) | $`J_{\mathrm{CP}}^q`$ (pull) | $`\delta_{\mathrm{PMNS}}`$ | $`\vert \kappa\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`E_{21}`$ ($`2 \to 1`$) | $`k = 1`$ ($`30^\circ`$) | $`4.89`$ ($`2.7 / 0.1 / 2.0`$) | $`30.9`$ | $`42.5`$ | $`-7.63`$ | $`65.71^\circ`$ ($`+0.10\sigma`$) | $`3.19 \times 10^{-5}`$ ($`+0.76\sigma`$) | $`217.2^\circ`$ | $`0.927`$ |
| $`E_{21}`$ ($`2 \to 1`$) | $`k = 0`$ ($`0^\circ`$) | $`5.96`$ ($`3.8 / 0.1 / 2.0`$) | $`32.0`$ | $`43.5`$ | $`-6.56`$ | $`65.66^\circ`$ ($`+0.07\sigma`$) | $`3.17 \times 10^{-5}`$ ($`+0.60\sigma`$) | $`217.2^\circ`$ | $`1.111`$ |
| $`E_{21}`$ ($`2 \to 1`$) | $`k = 2`$ ($`60^\circ`$) | $`7.23`$ ($`5.1 / 0.1 / 2.0`$) | $`33.2`$ | $`44.8`$ | $`-5.29`$ | $`66.92^\circ`$ ($`+0.89\sigma`$) | $`3.33 \times 10^{-5}`$ ($`+1.64\sigma`$) | $`217.1^\circ`$ | $`0.768`$ |
| $`E_{21}`$ ($`2 \to 1`$) | $`k = 5`$ ($`150^\circ`$) | $`7.55`$ ($`5.4 / 0.1 / 2.0`$) | $`33.6`$ | $`45.1`$ | $`-4.97`$ | $`67.10^\circ`$ ($`+1.00\sigma`$) | $`3.22 \times 10^{-5}`$ ($`+0.96\sigma`$) | $`217.2^\circ`$ | $`1.145`$ |
| $`E_{21}`$ ($`2 \to 1`$) | $`k = 4`$ ($`120^\circ`$) | $`11.31`$ ($`9.2 / 0.1 / 2.0`$) | $`37.3`$ | $`48.9`$ | $`-1.21`$ | $`69.81^\circ`$ ($`+2.76\sigma`$) | $`3.33 \times 10^{-5}`$ ($`+1.65\sigma`$) | $`217.1^\circ`$ | $`0.966`$ |

A single directed $`E_{21}`$ mixing term with discrete $`\mathbb{Z}_{12}`$ phase $`k = 1`$ ($`30^\circ`$) at exact $`\tau = \omega`$ drops $`\chi^2_{18}`$ from $`15.41`$ to $`4.89`$, beats $`B_5`$ on BIC by $`\Delta\mathrm{BIC} = -7.63`$ ($`42.5`$ vs $`50.1`$), beats the continuous-phase baseline by $`\Delta\mathrm{BIC} = -19.2`$, pulls $`\delta_{\mathrm{CKM}}`$ from $`71.51^\circ`$ ($`+3.86\sigma`$) right onto PDG ($`65.71^\circ`$, $`+0.10\sigma`$), keeps $`\delta_{\mathrm{PMNS}} = 217.2^\circ`$ inside the NuFIT $`1\sigma`$ window, and places all $`18/18`$ observables within $`1.53\sigma`$. Even pure real off-diagonal mixing ($`k = 0`$) achieves $`\chi^2_{18} = 5.96`$ ($`\Delta\mathrm{BIC} = -6.56`$) because mixing rows of $`Y_d`$ combines distinct complex $`2T`$ modular phases at $`\tau = \omega`$.

### 1.3 Mechanism 1B: Modular Departure $`\tau = \omega + \varepsilon`$ vs CFIQL Stabilization

Evaluating exact $`2T`$ modular forms along fixed rays $`\tau = \omega + \varepsilon e^{i\phi}`$ gives strong linear sensitivity along $`\mathrm{Re}(\tau)`$ and nearly zero sensitivity along $`\mathrm{Im}(\tau)`$:

| Direction $`\phi`$ | Inside $`\mathcal{F}`$ Cusp | $`d\delta_{\mathrm{CKM}} / d\varepsilon`$ | $`\varepsilon_{\mathrm{est}}`$ | $`\varepsilon_{\mathrm{opt}}`$ | $`\chi^2_{18}`$ | BIC | $`\Delta\mathrm{BIC}`$ vs $`B_5`$ | $`\delta_{\mathrm{CKM}}`$ (pull) | $`\delta_{\mathrm{PMNS}}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\phi = 0`$ ($`\mathrm{Re}`$ axis) | No ($`T`$-equiv.) | $`+516.3^\circ`$ | $`-0.0116`$ | $`-0.0136`$ | $`3.94`$ | $`41.5`$ | $`-8.58`$ | $`65.70^\circ`$ ($`+0.10\sigma`$) | $`221.4^\circ`$ |
| $`\phi = \pi / 6`$ ($`\vert \tau\vert = 1`$ arc) | Yes | $`+438.5^\circ`$ | $`-0.0136`$ | $`-0.0109`$ | $`5.51`$ | $`43.1`$ | $`-7.01`$ | $`66.49^\circ`$ ($`+0.61\sigma`$) | $`219.8^\circ`$ |
| $`\phi = \pi / 3`$ (bisector) | Yes | $`+243.1^\circ`$ | $`-0.0245`$ | $`-0.0062`$ | $`10.75`$ | $`48.3`$ | $`-1.77`$ | $`69.26^\circ`$ ($`+2.40\sigma`$) | $`217.8^\circ`$ |
| $`\phi = \pi / 2`$ ($`\mathrm{Re}\,\tau = -1/2`$) | Yes | $`-17.4^\circ`$ | $`+0.3435`$ | $`-0.0028`$ | $`14.28`$ | $`51.9`$ | $`+1.76`$ | $`71.05^\circ`$ ($`+3.56\sigma`$) | $`217.0^\circ`$ |

Comparing against exact CFIQL supergravity and $`D_4`$-theta Casimir stabilization yields:

| Superpotential / Potential | Stabilized $`\tau_*`$ | $`\vert \tau_* - \omega\vert`$ | Angle $`\phi`$ | Ratio to Flavor $`\vert \varepsilon\vert`$ | Relative Gradient | Pos. Def. Hessian |
| --- | --- | --- | --- | --- | --- | --- |
| CFIQL $`(m=0, n=2)`$: $`W = E_4^2 / \eta^{22}`$ | $`0.00000 + 1.00000 i`$ | $`0.51764`$ | $`15.0^\circ`$ | $`38.25\times`$ | $`3.2 \times 10^{-11}`$ | Yes |
| CFIQL $`(m=1, n=0)`$: $`W = E_6 / \eta^{18}`$ | $`-0.48444 + 0.88424 i`$ | $`0.02395`$ | $`49.5^\circ`$ | $`1.77\times`$ | $`3.7 \times 10^{-9}`$ | Yes |
| CFIQL $`(m=2, n=0)`$: $`W = E_6^2 / \eta^{30}`$ | $`-0.49207 + 0.87539 i`$ | $`0.01228`$ | $`49.7^\circ`$ | $`0.91\times`$ | $`7.7 \times 10^{-14}`$ | Yes |
| CFIQL $`(m=3, n=0)`$: $`W = E_6^3 / \eta^{42}`$ | $`-0.49468 + 0.87233 i`$ | $`0.00825`$ | $`49.8^\circ`$ | $`0.61\times`$ | $`2.3 \times 10^{-10}`$ | Yes |
| CFIQL $`(m=0, n=0)`$: $`W = \eta^{-6}`$ | $`0.00000 + 1.23458 i`$ | $`0.62115`$ | $`36.4^\circ`$ | $`45.90\times`$ | $`5.6 \times 10^{-15}`$ | Yes |
| CFIQL $`(1, 0) + D_4`$-theta ($`c_{D_4} = 0.05`$) | $`-0.48502 + 0.88473 i`$ | $`0.02396`$ | $`51.3^\circ`$ | $`1.77\times`$ | $`5.7 \times 10^{-10}`$ | Yes |
| CFIQL $`(1, 0) + D_4`$-theta ($`c_{D_4} = 0.20`$) | $`-0.48640 + 0.88577 i`$ | $`0.02398`$ | $`55.5^\circ`$ | $`1.77\times`$ | $`4.3 \times 10^{-10}`$ | Yes |

### 1.4 Unified Honest AIC and BIC Table

| Model | $`k_c`$ | $`\chi^2_{18}`$ ($`q / l / \nu`$) | AIC | BIC | $`\Delta\mathrm{BIC}`$ vs $`B_5`$ | $`\delta_{\mathrm{CKM}}`$ (pull) | $`J_{\mathrm{CP}}^q`$ | $`\delta_{\mathrm{PMNS}}`$ ($`1\sigma`$) | $`\le 3\sigma`$ (max pull) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`B_{2a}`$ ($`\mathbb{Z}_{12}`$ canonical baseline) | $`7`$ | $`57.19`$ ($`37.7 / 15.3 / 4.2`$) | $`71.2`$ | $`77.4`$ | $`+27.33`$ | $`70.44^\circ`$ ($`+3.17\sigma`$) | $`3.27 \times 10^{-5}`$ | $`215.4^\circ`$ (Yes) | $`17/18`$ ($`3.34\sigma`$, $`m_b`$) |
| Continuous-Phases (+5 continuous) | $`12`$ | $`27.04`$ ($`18.4 / 8.6 / 0.0`$) | $`51.0`$ | $`61.7`$ | $`+11.63`$ | $`67.94^\circ`$ ($`+1.55\sigma`$) | $`3.43 \times 10^{-5}`$ | $`156.5^\circ`$ (No) | $`18/18`$ ($`2.58\sigma`$, $`m_t`$) |
| $`B_5`$ ($`Z_r`$ BKT + real diag `WL7`) | $`12`$ | $`15.41`$ ($`13.3 / 0.1 / 2.0`$) | $`39.4`$ | $`50.1`$ | $`0.00`$ | $`71.51^\circ`$ ($`+3.86\sigma`$) | $`3.37 \times 10^{-5}`$ | $`217.1^\circ`$ (Yes) | $`18/18`$ ($`2.78\sigma`$, $`\delta_{\mathrm{CP}}^q`$) |
| $`B_5`$ at frozen CFIQL$`(2, 0)`$ (0 extra) | $`12`$ | $`25.12`$ ($`18.8 / 0.8 / 5.6`$) | $`49.1`$ | $`59.8`$ | $`+9.71`$ | $`69.11^\circ`$ ($`+2.31\sigma`$) | $`3.23 \times 10^{-5}`$ | $`220.1^\circ`$ (Yes) | $`18/18`$ ($`2.28\sigma`$, $`m_d`$) |
| $`B_5`$ at frozen CFIQL$`(1, 0)`$ (0 extra) | $`12`$ | $`63.89`$ ($`51.6 / 2.2 / 10.1`$) | $`87.9`$ | $`98.6`$ | $`+48.48`$ | $`66.20^\circ`$ ($`+0.43\sigma`$) | $`3.03 \times 10^{-5}`$ | $`222.6^\circ`$ (Yes) | $`15/18`$ ($`4.58\sigma`$, $`V_{us}`$) |
| $`B_{2a} + \tau = \omega + \varepsilon`$ (2-param) | $`9`$ | $`35.45`$ ($`25.0 / 8.9 / 1.5`$) | $`53.5`$ | $`61.5`$ | $`+11.37`$ | $`62.77^\circ`$ ($`-1.79\sigma`$) | $`3.06 \times 10^{-5}`$ | $`221.2^\circ`$ (Yes) | $`17/18`$ ($`3.31\sigma`$, $`m_b`$) |
| $`B_5`$ + `WL7` 1A ($`E_{21}`$, $`k=1`$) | $`13`$ | $`4.89`$ ($`2.7 / 0.1 / 2.0`$) | $`30.9`$ | $`42.5`$ | $`-7.63`$ | $`65.71^\circ`$ ($`+0.10\sigma`$) | $`3.19 \times 10^{-5}`$ | $`217.2^\circ`$ (Yes) | $`18/18`$ ($`1.53\sigma`$, $`m_u`$) |
| $`B_5`$ + `WL7` 1A-2p ($`E_{21}+E_{32}`$) | $`14`$ | $`9.71`$ ($`7.6 / 0.1 / 2.0`$) | $`37.7`$ | $`50.2`$ | $`+0.08`$ | $`69.35^\circ`$ ($`+2.46\sigma`$) | $`3.42 \times 10^{-5}`$ | $`217.1^\circ`$ (Yes) | $`18/18`$ ($`1.79\sigma`$, $`\delta_{\mathrm{CP}}^q`$) |
| $`B_5 + \tau = \omega + \varepsilon`$ ($`\phi = 0^\circ`$) | $`13`$ | $`3.94`$ ($`3.1 / 0.4 / 0.4`$) | $`29.9`$ | $`41.5`$ | $`-8.58`$ | $`65.70^\circ`$ ($`+0.10\sigma`$) | $`3.21 \times 10^{-5}`$ | $`221.4^\circ`$ (Yes) | $`18/18`$ ($`1.56\sigma`$, $`m_u`$) |
| $`B_5 + \tau = \omega + \varepsilon`$ (2-param) | $`14`$ | $`3.33`$ ($`2.9 / 0.3 / 0.2`$) | $`31.3`$ | $`43.8`$ | $`-6.30`$ | $`65.43^\circ`$ ($`-0.08\sigma`$) | $`3.21 \times 10^{-5}`$ | $`221.2^\circ`$ (Yes) | $`18/18`$ ($`1.52\sigma`$, $`m_u`$) |
| $`B_5`$ + 1A + 1B (combined) | $`14`$ | $`3.82`$ ($`3.0 / 0.4 / 0.4`$) | $`31.8`$ | $`44.3`$ | $`-5.81`$ | $`65.57^\circ`$ ($`+0.01\sigma`$) | $`3.21 \times 10^{-5}`$ | $`221.8^\circ`$ (Yes) | $`18/18`$ ($`1.55\sigma`$, $`m_u`$) |

**Honest Part 1 Boundaries:**
- Both 1-parameter mechanisms decisively resolve the `+3.86 sigma` $`\delta_{\mathrm{CKM}}`$ overshoot and beat $`B_5`$ by $`\Delta\mathrm{BIC} = -7.63`$ (Mechanism 1A) and $`\Delta\mathrm{BIC} = -8.58`$ (Mechanism 1B), while remaining $`\sim 20`$ BIC points better than continuous phase fitting.
- Mechanism 1A preserves exact $`\tau = \omega`$ and discrete $`\mathbb{Z}_{12}`$ phases, yet selecting the specific directed texture $`E_{21}`$ ($`k = 1`$) requires a heterotic singlet-VEV selection rule on $`T^6 / \mathbb{Z}_{12}\text{-I}`$.
- Mechanism 1B shows a sharp directional mismatch with pure CFIQL supergravity: `CFIQL(2, 0)` matches the required displacement *magnitude* ($`|\varepsilon| = 0.0123`$ vs $`0.0136`$, $`0.91\times`$), yet points along $`\phi = 49.7^\circ`$ (and adding $`D_4`$-theta Casimir pushes $`\phi`$ up to $`55.5^\circ`$), so evaluating $`B_5`$ directly at the frozen CP-conjugate `CFIQL(2, 0)` or `CFIQL(1, 0)` vacuum pulls $`\delta_{\mathrm{CKM}}`$ downward ($`69.11^\circ`$ and $`66.20^\circ`$) while worsening $`\chi^2_{18}`$ to $`25.12`$ and $`63.89`$ via $`\mathrm{Im}(\tau)`$-induced distortions in $`V_{us}`$ and light masses.

---

## 2. Custodial $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ Electroweak Naturalness Under Full LHC Run-3 and EWPT Bounds

### 2.1 Group Theory and Experimental Constraints

Explicit $`5 \times 5`$ matrix verification confirms all six top-partner representations ($`5 + 5`$, $`10 + 10`$, $`14 + 14`$, $`14 + 1`$, $`14 + 5`$, and $`14 + 10`$) to $`\le 3.33 \times 10^{-16}`$, Goldstone shift symmetry to $`1.11 \times 10^{-16}`$, and exact custodial $`P_{LR}`$ protection of tree-level $`Z \to b_L \bar{b}_L`$ across every embedding. Every vacuum is solved on an 88-point composite Gauss-Legendre holographic Coleman-Weinberg potential with explicit origin instability $`V'(10^{-6}) < 0`$, and Barbieri-Giudice tuning $`\Delta_{\mathrm{BG}}`$ matches independent finite-difference bisection across all 87 evaluated benchmarks to maximum error $`7.84 \times 10^{-5}`$.

Simultaneous experimental bounds enforced at every benchmark:
- Exact $`m_H = 125.25 \pm 0.17\ \mathrm{GeV}`$, $`v = 246.22\ \mathrm{GeV}`$, and running $`m_t(M_{\mathrm{IR}})`$.
- LHC Run-3 Higgs couplings: $`\kappa_V = \sqrt{1 - \xi} \in [0.96, 1.04]`$ ($`\xi \le 0.0784`$, hard minimal floor $`1/\xi \ge 12.8`$), $`\kappa_t \in [0.90, 1.12]`$, $`\kappa_b \in [0.85, 1.12]`$. For $`MCHM_5`$, $`MCHM_{10}`$, and $`MCHM_{14+10}`$, $`\kappa_t = (1 - 2\xi)/\sqrt{1 - \xi} \ge 0.90`$ tightens the misalignment ceiling further to $`\xi \le 0.0648`$ ($`1/\xi \ge 15.4`$).
- ATLAS/CMS Run-3 direct searches: $`m_{T'} \ge 1.50\ \mathrm{TeV}`$, $`m_{X_{5/3}} \ge 1.50\ \mathrm{TeV}`$, and KK-gluon $`m_{\mathrm{KK}} \ge 4.50\ \mathrm{TeV}`$.
- Custodial $`P_{LR}`$ 1-loop $`Z \to b_L \bar{b}_L`$ shift $`|\delta g_{b_L} / g_{b_L}| < 0.25\%`$ using the solved $`q_L`$ compositeness coupling $`y_L = g_* f(c_q) / \sqrt{2}`$.
- Correlated Peskin-Takeuchi $`(S, T)`$ 95% CL ellipse ($`\chi^2_{ST} \le 5.99`$ around $`S = -0.01 \pm 0.07`$, $`T = +0.04 \pm 0.06`$, $`\rho = 0.92`$), reporting both boson-only $`\chi^2_{ST}`$ and full 1-loop (boson + custodial-breaking top-partner $`\Delta T_{\mathrm{ferm}}`$) $`\chi^2_{ST}`$.

### 2.2 Best LHC-Viable Benchmark Per $`\mathrm{SO}(5)`$ Representation

| Representation | Best Deep-Funnel Scale | $`g_*`$ ($`f`$ GeV) | $`\xi`$ ($`1/\xi`$) | $`\Delta_{\mathrm{BG}}`$ (5D) | 4D EFT | Double Tuning | $`m_{T'} / X_{5/3}`$ (TeV) | $`\kappa_V / \kappa_t`$ | $`Z b_L \bar{b}_L`$ | $`S / T`$ ($`\chi^2_{ST}`$, boson) | Pass All |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`MCHM_5`$ ($`5_L + 5_R`$) | $`\Delta D = 34`$ 2-funnel ($`2.45\ \mathrm{TeV}`$) | $`3.62`$ ($`1351`$) | $`0.0332`$ ($`30.1`$) | **$`30.3`$** | $`11.6`$ | **$`1.00\times`$** | $`2.14 / 2.14`$ | $`0.983 / 0.949`$ | $`0.187\%`$ | $`0.055 / 0.109`$ ($`1.41`$, $`23.02`$) | **Yes (`<100`)** |
| $`MCHM_5`$ ($`5_L + 5_R`$) | $`\Delta D = 34`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`3.62`$ ($`1911`$) | $`0.0166`$ ($`60.3`$) | **$`63.8`$** | $`22.7`$ | **$`1.06\times`$** | $`3.02 / 3.02`$ | $`0.992 / 0.975`$ | $`0.107\%`$ | $`0.028 / 0.059`$ ($`0.49`$, $`11.99`$) | **Yes (`<100`)** |
| $`MCHM_{10}`$ ($`10_L + 10_R`$) | $`\Delta D = 34`$ 2-funnel ($`2.45\ \mathrm{TeV}`$) | $`3.62`$ ($`1351`$) | $`0.0332`$ ($`30.1`$) | $`115.5`$ | $`29.1`$ | $`3.83\times`$ | $`1.95 / 1.97`$ | $`0.983 / 0.950`$ | $`0.101\%`$ | $`0.055 / 0.053`$ ($`3.39`$, $`23.02`$) | Yes ($`>100`$) |
| $`MCHM_{14+1}`$ ($`\mathbb{Z}/24`$, $`c_u=+0.25`$) | $`\Delta D = 34`$ 2-funnel ($`2.45\ \mathrm{TeV}`$) | $`4.80`$ ($`1019`$) | $`0.0584`$ ($`17.1`$) | $`163.8`$ | $`27.4`$ | $`9.56\times`$ | $`1.62 / 1.79`$ | $`0.970 / 0.910`$ | $`0.048\%`$ | $`0.060 / -0.023`$ ($`26.25`$, $`31.46`$) | No (EWPT) |
| Hybrid $`MCHM_{14+5}`$ | $`\Delta D = 34`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`3.62`$ ($`1911`$) | $`0.0166`$ ($`60.3`$) | $`308.0`$ | $`34.5`$ | $`5.11\times`$ | $`1.55 / 1.55`$ | $`0.992 / 0.941`$ | $`0.013\%`$ | $`0.028 / 0.001`$ ($`8.81`$, $`11.99`$) | No (EWPT) |
| $`MCHM_{14}`$ ($`14_L + 14_R`$) | $`\Delta D = 34`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`3.62`$ ($`1911`$) | $`0.0166`$ ($`60.3`$) | $`364.4`$ | $`210.3`$ | $`6.05\times`$ | $`3.01 / 3.17`$ | $`0.992 / 0.942`$ | $`0.032\%`$ | $`0.028 / 0.002`$ ($`8.48`$, $`11.99`$) | No (EWPT) |
| $`MCHM_{14+1}`$ ($`c_u=-0.30`$) | $`\Delta D = 34`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`5.50`$ ($`1258`$) | $`0.0383`$ ($`26.1`$) | $`397.8`$ | $`57.9`$ | $`15.24\times`$ | $`1.95 / 2.10`$ | $`0.981 / 0.941`$ | $`0.034\%`$ | $`0.032 / -0.017`$ ($`15.05`$, $`17.87`$) | No (EWPT) |
| $`MCHM_{14}`$ ($`14_L`$ + comp. $`t_R`$) | $`\Delta D = 34`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`3.62`$ ($`1911`$) | $`0.0166`$ ($`60.3`$) | $`452.7`$ | $`53.1`$ | $`7.51\times`$ | $`2.47 / 2.47`$ | $`0.992 / 0.975`$ | $`0.072\%`$ | $`0.028 / 0.101`$ ($`2.12`$, $`11.99`$) | Yes ($`>100`$) |
| Hybrid $`MCHM_{14+10}`$ | $`\Delta D = 34`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`5.50`$ ($`1258`$) | $`0.0383`$ ($`26.1`$) | $`1632.3`$ | $`333.2`$ | $`62.53\times`$ | $`2.56 / 2.56`$ | $`0.981 / 0.907`$ | $`0.265\%`$ | $`0.032 / 0.195`$ ($`27.11`$, $`17.87`$) | No (EWPT/$`Zbb`$) |

### 2.3 Key Finding and Honest Naturalness Walls

**Opposite-Sign $`MCHM_5`$ Double-Tuning Cancellation ($`Delta_{\mathrm{BG}} = 30.3`$ and 63.8):** Scanning both signs of the IR-brane mass parameters $`(M_1, M_4)`$ uncovers an opposite-sign branch ($`M_1 = -0.180, M_4 = +0.275, c_q = 0.137`$ at $`2.45\ \mathrm{TeV}`$, and $`M_1 = -0.161, M_4 = +0.271, c_q = 0.122`$ at $`3.46\ \mathrm{TeV}`$). Because the kinetic mixing invariants scale as $`M_1^2 - M_4^2 = (M_1 - M_4)(M_1 + M_4)`$ while the top Yukawa scales as $`M_1 - M_4`$, opposite signs suppress $`M_1^2 - M_4^2`$ relative to $`(M_1 - M_4)^2`$ and drive the double-tuning index to $`1.00\times`$ ($`\Delta_{\mathrm{BG}} = 30.3`$ at $`1/\xi = 30.1`$) and $`1.06\times`$ ($`\Delta_{\mathrm{BG}} = 63.8`$ at $`1/\xi = 60.3`$) while keeping $`m_{T'} = 2.14\ \mathrm{TeV}`$ and $`3.02\ \mathrm{TeV}`$ safely above LHC Run-3 limits. Independently verified against the separate `evaluateHolographicMchm5Potential` solver.

**Honest Part 2 Walls:**
- **EWPT Reliance on Positive Top-Partner $`\Delta T_{\mathrm{ferm}}`$:** Under the tight $`\rho = 0.92`$ correlated $`(S, T)`$ ellipse, **zero** tested models at $`M_{\mathrm{IR}} \le 3.46\ \mathrm{TeV}`$ survive boson-only oblique shifts ($`\chi^2_{ST, \mathrm{boson}} = 11.99`$ to $`31.46 > 5.99`$). The opposite-sign $`MCHM_5`$ branch clears EWPT ($`\chi^2_{ST} = 1.41`$ and $`0.49`$) specifically because its IR-localized $`q_L`$ ($`c_q \approx 0.12 - 0.14`$) generates positive 1-loop $`\Delta T_{\mathrm{ferm}} \approx +0.07`$ to $`+0.13`$ while keeping 1-loop $`Z \to b_L \bar{b}_L = 0.187\% < 0.25\%`$ and 4-top $`c_{4t} / \Lambda^2 \approx 0.21\ \mathrm{TeV}^{-2} \ll 3.5\ \mathrm{TeV}^{-2}`$.
- **Hard $`MCHM_{14}`$ Floor:** Every 14-plet top-partner family (`14+14`, `14+1`, `14+5`, `14+10`, and $`14 + composite t_R`$) remains strictly above $`\Delta_{\mathrm{BG}} > 160`$ once $`m_{\mathrm{KK}} \ge 4.50\ \mathrm{TeV}`$, $`m_{T'} \ge 1.50\ \mathrm{TeV}`$, and $`\kappa_t \ge 0.90`$ are enforced simultaneously. UV-leaning $`c_q \approx 0.45`$ vacua such as $`\mathbb{Z}/24`$ `14+1` ($`\Delta_{\mathrm{BG}} = 163.8`$) fail strict correlated EWPT ($`\chi^2_{ST} = 26.25`$), leaving $`14 + composite t_R`$ at $`3.46\ \mathrm{TeV}`$ ($`\Delta_{\mathrm{BG}} = 452.7`$, $`\chi^2_{ST} = 2.12`$) as the lowest-tuning 14-plet passing all constraints.
- **Hard $`\Delta D = 35`$ Curvature-Anchor Exclusion:** The $`\Delta D = 35`$ curvature-anchor scale ($`M_{\mathrm{IR}} = 1.32\ \mathrm{TeV}`$) is hard-excluded by LHC KK-gluon bounds ($`m_{\mathrm{KK}} = 3.18\ \mathrm{TeV} < 4.50\ \mathrm{TeV}`$).

---

## 3. Multi-Instanton and Lattice-WGC Dark-Energy Audit vs DESI DR2

### 3.1 Test 3A: Kim-Nilles-Peloso 2-Axion Alignment on Integer $`L_{5, 2}`$

Using the bare $`M_{96}`$ BPST instanton action $`S_{\mathrm{IR}} = 2\pi \alpha_{\mathrm{GUT}}^{-1} = 283.560`$ ($`f_{\mathrm{WGC}} = 3.527 \times 10^{-3}\ M_{\mathrm{Pl,red}}`$) and fundamental unit-charge lattice spectators $`e_1 = (1, 0), e_2 = (0, 1)`$ at action $`S_0 = 310`$ ($`f = 1 / (\sqrt{2} S_0) = 2.281 \times 10^{-3}\ M_{\mathrm{Pl,red}}`$, spectator potential suppressed by $`e^{-(310 - 283.56)} = 3.3 \times 10^{-12}`$):

| Integer Charge Matrix $`Q`$ | $`\det Q`$ (Index) | $`f_{\mathrm{eff}} / M_{\mathrm{Pl}}`$ | $`R_{\mathrm{CH}}`$ (2-inst) | $`R_{\mathrm{CH}}`$ (+spec) | $`f_{\mathrm{eff}} S_{\mathrm{IR}} / M_{\mathrm{Pl}}`$ | $`\Lambda_{\mathrm{sp}} / M_{\mathrm{GUT}}`$ |
| --- | --- | --- | --- | --- | --- | --- |
| Fibonacci $`F_{12}/F_{13}`$ $`[[144,89],[233{,}144]]`$ | $`-1`$ ($`1`$) | $`0.3861`$ | $`3.68 \times 10^{-3}`$ | $`1.0000`$ | $`109.5`$ | $`12.3\times`$ |
| Fibonacci $`F_{13}/F_{14}`$ $`[[233{,}144],[377{,}233]]`$ | $`+1`$ ($`1`$) | $`0.6248`$ | $`2.27 \times 10^{-3}`$ | $`1.0000`$ | $`177.2`$ | $`9.7\times`$ |
| Fibonacci $`F_{14}/F_{15}`$ $`[[377{,}233],[610{,}377]]`$ | $`-1`$ ($`1`$) | $`1.0109`$ | $`1.40 \times 10^{-3}`$ | $`1.0000`$ | $`286.7`$ | $`7.6\times`$ |
| Unimodular KNP $`[[200{,}199],[201{,}200]]`$ | $`+1`$ ($`1`$) | $`0.6436`$ | $`2.85 \times 10^{-3}`$ | $`1.0000`$ | $`182.5`$ | $`12.1\times`$ |
| Non-unimodular coprime $`[[144,89],[610{,}377]]`$ | $`-2`$ ($`2`$) | $`0.1931`$ | $`3.74 \times 10^{-3}`$ | $`1.0000`$ | $`54.7`$ | $`7.6\times`$ |
| Non-unimodular coprime $`[[144,89],[1309{,}809]]`$ | $`-5`$ ($`5`$) | $`0.0772`$ | $`4.89 \times 10^{-3}`$ | $`1.0000`$ | $`21.9`$ | $`5.2\times`$ |
| Non-unimodular coprime $`[[144,89],[3173,1961]]`$ | $`-13`$ ($`13`$) | $`0.0297`$ | $`5.60 \times 10^{-3}`$ | $`1.0000`$ | $`8.4`$ | $`3.3\times`$ |

Full coupled 2-axion stiff L-stable 2-stage SDIRK evolution of Fibonacci $`F_{12}/F_{13}`$ ($`f_{\mathrm{eff}} = 0.3861\ M_{\mathrm{Pl}}`$, heavy barrier scale $`\Omega_{\mathrm{heavy}} = 200 \gg \Omega_{\mathrm{light}}`$, $`\theta_0 = 0.86\pi`$) from $`z = 10{,}000`$ to $`z = 0`$ locks the heavy valley to $`3.05 \times 10^{-3}\ \mathrm{rad}`$ with continuity residual $`2.14 \times 10^{-5}`$ and yields $`\Omega_\phi(0) = 0.6842`$, $`\Omega_\phi(\mathrm{CMB}) = 1.47 \times 10^{-9} \ll 0.009`$, $`w_0 = -0.847`$, $`w_a = -0.277`$, landing strictly inside the DESI DR2 95% CL correlated ellipse ($`\chi^2_{\mathrm{corr}} = 3.85 \le 5.99`$, $`\chi^2_{\mathrm{ind}} = 5.57`$).

### 3.2 Test 3B: Multi-Instanton Harmonic Phase Interference Breakdown

For $`V(\phi) = \Lambda_1^4 (1 - \cos(\phi / f)) + \Lambda_2^4 (1 - \cos(N \phi / f + \delta))`$ with $`\delta = -N \pi`$, exact hilltop curvature cancellation $`V''(\pi) = 0`$ (verified to $`0.0 \times 10^0`$) requires $`\Lambda_2^4 / \Lambda_1^4 = 1 / N^2`$. In any single instanton tower ($`S_N = N S_1`$), this forces $`S_1 \le 2 \ln N / (N - 1)`$:

| Harmonic $`N`$ | $`f / M_{\mathrm{Pl}}`$ | Required $`r = 1/N^2`$ | Max Single-Tower $`S_1`$ | $`M_{96}`$ Shortfall | Plateau $`\Delta\phi`$ ($`M_{\mathrm{Pl}}`$) | Amplitude Tuning | $`\epsilon_V`$ / $`\eta_V`$ at Half-Plateau |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`2`$ | $`0.0035`$ | $`0.2500`$ | $`1.386`$ | $`10^{122.5}`$ | $`1.44 \times 10^{-5}`$ | $`7.5 \times 10^{-6}`$ | $`1.8 \times 10^{-13}`$ / $`-0.250`$ |
| $`2`$ | $`0.0500`$ | $`0.2500`$ | $`1.386`$ | $`10^{122.5}`$ | $`2.89 \times 10^{-3}`$ | $`1.5 \times 10^{-3}`$ | $`7.2 \times 10^{-9}`$ / $`-0.250`$ |
| $`2`$ | $`0.1500`$ | $`0.2500`$ | $`1.386`$ | $`10^{122.5}`$ | $`2.60 \times 10^{-2}`$ | $`1.3 \times 10^{-2}`$ | $`5.8 \times 10^{-7}`$ / $`-0.249`$ |
| $`2`$ | $`0.3000`$ | $`0.2500`$ | $`1.386`$ | $`10^{122.5}`$ | $`1.04 \times 10^{-1}`$ | $`5.4 \times 10^{-2}`$ | $`9.2 \times 10^{-6}`$ / $`-0.247`$ |
| $`3`$ | $`0.1500`$ | $`0.1111`$ | $`1.099`$ | $`10^{245.3}`$ | $`1.59 \times 10^{-2}`$ | $`1.3 \times 10^{-2}`$ | $`2.2 \times 10^{-7}`$ / $`-0.249`$ |
| $`4`$ | $`0.1500`$ | $`0.0625`$ | $`0.924`$ ($`< 1`$) | $`10^{368.2}`$ | $`1.16 \times 10^{-2}`$ | $`1.3 \times 10^{-2}`$ | $`1.2 \times 10^{-7}`$ / $`-0.249`$ |

Because $`S_1 \le 1.386`$ (and $`S_1 < 1`$ for all $`N \ge 4`$), single-tower harmonic flattening destroys the semiclassical dilute instanton expansion completely and misses the bare $`M_{96}`$ instanton action by $`122.5`$ to $`368.2`$ orders of magnitude.

### 3.3 Test 3C: Kaloper-Padilla Sequestering and DESI DR2 Thawing Window

- **Global Sequestering Survival ($`f = 0.78\ M_{\mathrm{Pl}}`$):** Surviving positive dark-energy fraction today rises from $`0.00\%`$ ($`T = t_0`$) to $`97.09\%`$ ($`T = 5 t_0`$), $`99.90\%`$ ($`T = 25 t_0`$), and $`99.99\%`$ ($`T = 100 t_0`$), while local two-4-form sequestering cancels all UV, electroweak, and QCD radiative vacuum shifts with $`0.0 \times 10^0`$ residual.
- **DESI DR2 2D Thawing Scan ($`w_0 = -0.75 \pm 0.07`$, $`w_a = -0.85 \pm 0.30`$):**
  - Best correlated 95% CL thawing point in the scanned grid: $`f = 0.78\ M_{\mathrm{Pl}}`$, $`\theta_0 = 0.65\pi`$, $`S_{\mathrm{inst}} = 283.29`$, $`f S = 221.0\ M_{\mathrm{Pl}}`$, $`\Omega_\phi(0) = 0.6847`$, $`\Omega_\phi(\mathrm{CMB}) = 1.48 \times 10^{-9}`$, $`w_0 = -0.864`$, $`w_a = -0.218`$ ($`\chi^2_{\mathrm{corr}} = 4.52 \le 5.99`$, $`\chi^2_{\mathrm{ind}} = 7.10`$).
  - DESI DR2 $`1\sigma`$ box hits only $`1/27`$ scanned points at extreme hilltop tuning ($`f = 0.15\ M_{\mathrm{Pl}}`$, $`\theta_0 = 0.992\pi`$, $`S_{\mathrm{inst}} = 283.59`$, $`f S = 42.5\ M_{\mathrm{Pl}}`$).

**What KNP Alignment Achieves vs What Remains Strictly Obstructed:**
- **Achieved:** Integer unimodular KNP alignment ($`|\det Q| = 1`$) on $`L_{5, 2}`$ combined with unit-charge lattice spectators satisfies the Sublattice and Convex-Hull WGC ($`R_{\mathrm{CH}} = 1.0000 \ge 1`$), suppresses spectator backreaction to $`3.3 \times 10^{-12}`$, keeps the species scale $`7.6\times`$ to $`12.3\times`$ above $`M_{\mathrm{GUT}}`$, and dynamically tracks a DESI DR2 95% CL thawing trajectory ($`\chi^2_{\mathrm{corr}} = 3.85`$).
- **Strictly Obstructed:**
  1. **Strong Single-Dominant-Instanton WGC:** Every DESI DR2 viable thawing point violates $`f_{\mathrm{eff}} S_{\mathrm{inst}} \le M_{\mathrm{Pl}}`$ by $`42.5\times`$ to $`286.7\times`$ ($`109.5\times`$ on KNP $`F_{12}/F_{13}`$), and without spectator instantons the two aligned instantons collapse to $`R_{\mathrm{CH}} = 1.40 \times 10^{-3}`$ to $`3.68 \times 10^{-3} \ll 1`$.
  2. **Non-Phantom Thawing Wall vs DESI DR2 Central Value:** Canonical cosine quintessence satisfies $`w(z) \ge -1`$ everywhere, so its CPL slope cannot match the phantom-crossing DESI DR2 center ($`w_0 = -0.75, w_a = -0.85 \Rightarrow w(z = 1) = -1.175 < -1`$) without extreme hilltop tuning ($`\theta_0 \ge 0.99\pi`$ at $`f \sim 0.15\ M_{\mathrm{Pl}}`$).
  3. **Bare-Scale Coincidence:** Local Kaloper-Padilla sequestering cancels radiative loops identically ($`0.0`$ residual) yet leaves the bare flux constant $`\Delta\Lambda_{\mathrm{flux}}`$ unpredicted, and global sequestering plus thawing quintessence still relies on an $`O(1)`$ coincidence between $`M_{\mathrm{Pl}}^4 e^{-S_{\mathrm{IR}}}`$ and $`3 M_{\mathrm{Pl}}^2 H_0^2`$.
