# Quark CKM Unification and Dynamical Moduli Stabilization Audit

This technical audit extends the warped $`\{3,4,3,4\}`$ and $`\mathrm{Spin}(10)`$ unification benchmark in [zero-hack-obstruction-breakers.md](./zero-hack-obstruction-breakers.md) across two decisive stress tests: joint quark and lepton unification under the double cover $`2T = \mathrm{SL}(2, 3)`$ and $`A_4`$ at shared $`\mathbb{Z}[\zeta_{72}]`$ or dynamically stabilized moduli, and dynamical stabilization of both the modular parameter $`\tau`$ via $`\mathrm{SL}(2, \mathbb{Z})`$-invariant supergravity potentials and the warped depth $`\Delta D = 5`$ and de Sitter horizon depth $`D_\Lambda \approx 97`$ via Goldberger-Wise, Casimir, flux, and instanton dynamics.

All calculations live in the zero-dependency deterministic module [code/physics/quark-ckm-and-moduli-stabilization-lab.ts](../code/physics/quark-ckm-and-moduli-stabilization-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/quark-ckm-and-moduli-stabilization-lab.ts](../test/experiment/quark-ckm-and-moduli-stabilization-lab.ts):

```sh
node --experimental-strip-types test/experiment/quark-ckm-and-moduli-stabilization-lab.ts
```

The full run passes all fail-closed invariants (0 failures) in $`~5.3 s`$.

---

## Executive Verdict

| Sector / Test | Headline Result | Exact Metrics | Status & Remaining Wall |
| :--- | :--- | :--- | :--- |
| **$`2T = \mathrm{SL}(2, 3)`$ Modular Algebra** | Exact double-cover algebra, formal $`q^{1/3}`$-series, weights `1..11`, and $`j(\tau)`$ certified | `\|\|S²+I\|\| = 3.1 × 10⁻¹⁶`, $`q`$-series error $`1.28 \times 10^{-15}`$, weights `1..11` max `S, T` error $`1.89 \times 10^{-14}`$, $`j(\tau)`$ $`\mathrm{SL}(2, \mathbb{Z})`$ error $`8.05 \times 10^{-15}`$ | **Verified** |
| **Quark Unification ($`2T`$ Weight $`11/10`$)** | Exact first-quadrant CKM ($`\delta_{\mathrm{CKM}} = 61.1^{\circ}\text{–}61.4^{\circ}`$, $`\vert V_{\mathrm{td}}\vert = 0.00937\text{–}0.00940`$) + 4 mass ratios at $`M_{\mathrm{GUT}} = 7.350 \times 10^{15}\,\mathrm{GeV}`$ with zero complex coupling phases | $`8-obs \mathrm{RMS} = 2.18\%\text{–}2.34\%`$ ($`\chi^2 = 3.32\text{–}3.85`$), $`uSpread = 16.5\times\text{–}52.0\times`$, $`dSpread = 29.6\times\text{–}38.2\times`$ ($`14\times\text{–}31\times`$ tighter than classic wt-$`6/5`$'s $`4{,}304\times`$) | **Partial Closure** ($`\vert Y^{(4)}_{1'}/Y^{(4)}_1\vert = 28.44\times`$ blocks strict $`[0.25, 4]`$ at 92.97% RMS and leaves $`~4^{\circ}`$ $`\delta_{\mathrm{CKM}}`$ offset) |
| **Joint 14-Observable Flavor ($`6\ell + 8q`$)** | Shared dynamical $`\tau_q = \tau_\ell = \tau_{\mathrm{dS}}(3, 0)`$ (or native $`\mathbb{Z}[\zeta_{36}]`$ $`130^{\circ}`$ ray) + $`\tau_\nu`$ fits all 14 SM flavor observables with 11 real couplings ($`DoF = 3`$) | **Best ($`\tau_{\mathrm{dS}}(3,0) + \tau_\nu`$)**: 2.20% RMS, $`\chi^2 = 5.43`$ ($`\chi^2/DoF = 1.81`$), $`\delta_{\mathrm{CP}}^\ell = 204.6^{\circ}`$, $`\Sigma m_\nu = 61.4 meV`$, $`\delta_{\mathrm{CKM}} = 61.1^{\circ}`$ | **Strong Partial Closure** (still needs $`\tau_\nu \neq \tau_\ell`$ and splits `L ~ 3` vs $`Q \sim 2 \oplus 1`$ inside $`16_L`$) |
| **Dynamical $`V_{\mathrm{eff}}(\tau)`$ Near $`\omega`$** | Zero-parameter $`H = (j - 1728)^{m/2}`$ ($`m = 1\text{–}6`$) dynamically stabilizes strictly in the CP-violating interior at $`arg(\tau - \omega_+) \approx 130.1^{\circ}`$ and $`\vert \tau - \omega_+\vert \approx 0.0245 / m`$ | $`m = 2`$ gives $`\vert \tau_{\mathrm{dS}} - \omega\vert = 0.01186`$ ($`Seesaw E2\,\mathrm{s} = 2.25\%`$) and $`m = 3`$ gives $`\vert \tau_{\mathrm{dS}} - \omega\vert = 0.00797`$ ($`Seesaw E2\,\mathrm{s} = 2.05\%`$, $`\chi^2 = 1.68`$, bracketing $`1/108 = 0.00926`$) | **Breakthrough** (dynamically derives both the `~1/108` offset and the $`130^{\circ}`$ CKM phase ray without hand-picked moduli) |
| **Dynamical $`V_{\mathrm{eff}}(\tau)`$ Near $`i`$** | `(0, n)`, positive $`P(j)`$, and $`h = 2, 4`$ all pin dead-on $`\tau = i`$ ($`\vert \tau - i\vert = 0`$). Mixed `(1, n)` slides along $`\vert \tau\vert = 1`$ as $`\vert \tau - i\vert \approx 0.31 / \sqrt{n}`$ | At $`(1, 24)`$: $`\vert \tau_{\mathrm{arc}} - i\vert = 0.06472`$ (vs $`1/(12\sqrt{2}) = 0.05893`$), **zero-hand-picked** $`Seesaw E2\,\mathrm{s} = 2.78\%`$ ($`\chi^2 = 2.94`$, $`\delta_{\mathrm{CP}}^\ell = 180.9^{\circ}`$) | **Honest Caveat** (requires large exponent $`n = 24`$, locks $`\delta_{\mathrm{CP}}^\ell \approx \pi`$ on $`\vert \tau\vert = 1`$, and still needs two moduli $`\tau_\ell \neq \tau_\nu`$) |
| **Goldberger-Wise $`\Delta D = 5`$ and Higgs Stability** | Natural $`O(1)`$ bulk scalar ($`m_\Phi^2 L^2 \in [2/3, 3/4]`$, $`v_{\mathrm{UV}}/v_{\mathrm{IR}} = 3`$) locks $`D_* = 4.81\text{–}5.47`$ ($`Int = 5`$), yet its radion ($`10^{14}\text{–}10^{15}\,\mathrm{GeV}`$) sits far above SM $`\Lambda_I \approx 1.07 \times 10^{10}\,\mathrm{GeV}`$ | $`\Delta D = 5`$: $`m_{\mathrm{rad}} = 1.04 \times 10^{15}\,\mathrm{GeV}`$, $`\lambda_{\mathrm{eff}} = -0.0055`$ (**metastable**). **IR Pati-Salam brane ($`\Delta D = 16`$, $`m^2 L^2 = 1/5`$, $`v = 5/2`$)**: $`D_* = 15.94`$, $`m_{\mathrm{rad}} = 1.11 \times 10^{10}\,\mathrm{GeV}`$, $`\lambda_{\mathrm{eff}} = +0.0140`$, $`m_H = 125.20\,\mathrm{GeV}`$ (**stable**) | **Sharp Split** ($`\Delta D = 5`$ is dynamically stabilized with $`O(1)`$ inputs, while absolute Higgs stability requires an IR Pati-Salam brane near $`\Delta D = 16`$) |
| **Horizon Depth $`D_\Lambda \in \{97, 98\}`$** | Pure Casimir is monotonic (0 sign changes), GW does not cancel UV/EW vacuum energy, Bousso-Polchinski ($`M_{640}`$) populates $`D = 97\text{–}98`$ without selecting it | $`M_{96}`$ Pati-Salam BPST instanton gives $`D_{\mathrm{inst}} = 2\pi \alpha_{\mathrm{GUT}}^{-1} / \ln(18) = 98.11`$ ($`e^{-283.56} = 7.10 \times 10^{-124}`$ vs $`\rho_\Lambda / M_{Pl,full}^4 = 1.15 \times 10^{-123}`$, $`1.62\times`$ ratio) | **Genuine Open Problem** (instantonic match is conditional on prior exact UV + EW + QCD CC cancellation and shifts $`535.5\times`$ per $`\pm1`$ in $`\alpha_{\mathrm{GUT}}^{-1}`$) |

---

## Part 1 Quark and Lepton Unification under $`2T = \mathrm{SL}(2, 3)`$

### Double-Cover Presentation and Modular Covariance Certification

Before testing any Yukawa texture, the laboratory verifies the exact double-cover $`2T = \mathrm{SL}(2, 3)`$ representation matrices and modular forms in the $`T`$-diagonal basis:

- Double-cover generator relations: `||ρ₂(S)² + I₂|| = 3.1 × 10⁻¹⁶`, `||ρ₂(S)⁴ − I₂|| = 6.3 × 10⁻¹⁶`, `||ρ₂(T)³ − I₂|| = 2.5 × 10⁻¹⁶`, and `||(ρ₂(S) ρ₂(T))³ + I₂|| = 3.4 × 10⁻¹⁶`.
- Weight-1 spinorial doublet $`Y^{(1)}_2(\tau) = (Y_1(\tau), Y_2(\tau))`$: direct formal $`q^{1/3}`$-series matches the Dedekind $`\eta(\tau)`$ ratio construction to $`1.28 \times 10^{-15}`$ relative error, with modular transformation residuals $`S = 1.85 \times 10^{-15}`$ and $`T = 2.73 \times 10^{-16}`$.
- Higher-weight ring closure (`weights 1..11`, spanning doublets `2, 2', 2''`, triplets 3, and singlets `1, 1', 1''`): maximum $`S`$ and $`T`$ covariance error $`1.89 \times 10^{-14}`$.
- Klein invariant $`j(\tau) = E_4(\tau)^3 / \eta(\tau)^{24} = 1728 E_4(\tau)^3 / (E_4(\tau)^3 - E_6(\tau)^2)`$: algebraic identity error $`2.79 \times 10^{-13}`$ and $`\mathrm{SL}(2, \mathbb{Z})`$ invariance error $`8.05 \times 10^{-15}`$.

All quark singular values and right-unitary mixing matrices are extracted via direct complex one-sided Jacobi SVD (`svd3x3RightUnitary`) rather than squaring $`M^{\dagger} M`$, preserving full machine precision across the $`10^{-6}`$ $`m_u / m_t`$ hierarchy.

### Running Quark and Georgi-Jarlskog Targets at $`M_{\mathrm{GUT}} = 7.350 \times 10^{15}\,\mathrm{GeV}`$

Integrating the coupled $`3 \times 3`$ matrix Yukawa RGEs ($`Y_u`$, $`Y_d`$, $`Y_e`$) with two-loop gauge couplings from $`M_Z = 91.1876\,\mathrm{GeV}`$ up to the warped $`\Delta D = 5`$ unification scale $`M_{\mathrm{GUT}} = \Lambda_{\mathrm{UV}} / 18^{5/3} = 7.350 \times 10^{15}\,\mathrm{GeV}`$ gives exact scale-consistent flavor targets:

| Scale | $`m_u / m_c`$ | $`m_c / m_t`$ | $`m_d / m_s`$ | $`m_s / m_b`$ | $`\vert V_{\mathrm{us}}\vert`$ | $`\vert V_{\mathrm{cb}}\vert`$ | $`\vert V_{\mathrm{ub}}\vert`$ | $`\vert V_{\mathrm{td}}\vert`$ | $`J_{\mathrm{CKM}}`$ | $`\delta_{\mathrm{CKM}}`$ | $`m_b / m_\tau`$ | $`m_\mu / m_s`$ | $`m_d / m_e`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`M_Z`$ (PDG MS-bar) | 0.00200 | 0.00368 | 0.05028 | 0.01874 | 0.22500 | 0.04182 | 0.00369 | 0.00856 | $`3.07 \times 10^{-5}`$ | $`65.4^{\circ}`$ | 1.6350 | 1.920 | 5.528 |
| **SM at $`M_{\mathrm{GUT}}`$ ($`\Delta D = 5`$)** | **0.00200** | **0.00326** | **0.05029** | **0.02117** | **0.22504** | **0.04726** | **0.00417** | **0.00968** | **$`3.93 \times 10^{-5}`$** | **$`65.4^{\circ}`$** | **0.6328** | **4.391** | **2.418** |
| MSSM ($`\tan \beta = 10`$) at $`M_{\mathrm{GUT}}`$ | 0.00200 | 0.00277 | 0.05027 | 0.01739 | 0.22498 | 0.03894 | 0.00344 | 0.00797 | $`2.66 \times 10^{-5}`$ | $`65.4^{\circ}`$ | 0.7869 | 4.280 | 2.480 |

Crucially, evaluating the CKM fit on the canonical unambiguous basis $`(|V_{\mathrm{us}}|, |V_{\mathrm{cb}}|, |V_{\mathrm{ub}}|, \delta_{\mathrm{CKM}})`$ (with PDG $`\sigma_\delta = 2.2^{\circ}`$, alongside $`|V_{\mathrm{td}}|`$ and $`J_{\mathrm{CKM}}`$) eliminates a subtle second-quadrant trap ($`\delta \leftrightarrow 180^{\circ} - \delta`$) where $`|J_{\mathrm{CKM}}|`$ alone can match $`3.8 \times 10^{-5}`$ at $`\delta = 118.9^{\circ}`$ while inflating $`|V_{\mathrm{td}}|`$ by `+36%` to 0.0132.

### Three Structural Obstructions and the CKM Phase-Angle Law

Direct testing uncovers three sharp algebraic laws governing real-coupling $`2T`$ and $`A_4`$ quark unification near $`\omega`$:

1. **Exact left-boundary CP wall at $`\tau_\ell = \omega + i / 108`$.** Because $`\mathrm{Re}(\tau_\ell) = -1/2`$ is fixed by the generalized CP symmetry $`CP' = T^{-1} \circ CP`$, every real-coupling $`2T`$ or $`A_4`$ quark matrix evaluated at $`\tau_u = \tau_d = \tau_\ell`$ enforces $`J_{\mathrm{CKM}} = 0`$ identically (measured live: $`\max |J_{\mathrm{CKM}}| = 4.99 \times 10^{-17}`$). Splitting $`\tau_u = \tau_\ell`$ and $`\tau_d = \tau_\nu`$ in a $`2T`$ $`2 \oplus 1`$ assignment is algebraically forbidden because $`k(Q_D) - k(Q_3)`$ is odd and breaks diagonal $`S`$-invariance of $`V_{\mathrm{CKM}}`$. Even in an $`A_4`$ `Q ~ 3` dual-modulus assignment (which preserves independent $`\mathrm{SL}(2, \mathbb{Z})_u \times \mathrm{SL}(2, \mathbb{Z})_d`$ invariance to $`5.2 \times 10^{-14}`$), evaluating $`M_d`$ at $`\tau_\nu = i + (1 + i)/(12 \sqrt{2})`$ destroys the down-quark hierarchy ($`m_s / m_b = 0.468`$, 997.32% RMS, $`\chi^2 = 606{,}858`$).
2. **Intrinsic $`28.44\times`$ triplet norm wall blocking strict $`[0.25, 4.0]`$ $`O(1)`$ couplings.** Near $`\omega`$, every single-Higgs-weight $`\mathrm{SL}(2, \mathbb{Z})`$-invariant $`2T`$ quark block combines two independent triplets whose norm ratio is fixed by $`|Y^{(4)}_{1'}(\tau) / Y^{(4)}_1(\tau)| = 28.44\times`$ at $`\tau_{\mathrm{dS}}(m = 2, n = 0)`$. Mixing different Higgs weights ($`k(10_H) = 0`$ and $`k(126_H) = 4`$) inside the same $`2 \times 2`$ block explicitly breaks $`\mathrm{SL}(2, \mathbb{Z})`$ $`S`$-invariance by a relative phase $`e^{4 i arg(\tau)}`$. Consequently, hard-clamped $`[0.25, 4.0]`$ real couplings stall at 92.97% RMS ($`p_q = 6`$), while allowing the single-sector ratio to match the intrinsic $`~20\times\text{–}40\times`$ triplet ratio immediately drops the 8-observable error to 2.18%–2.48% RMS.
3. **Exact CKM phase-angle law near $`\omega_+ = 1/2 + i \sqrt{3} / 2`$.** Near the $`\mathbb{Z}_3`$ cusp, the `ST` cubic phase of $`Y^{(4)}_1 / Y^{(4)}_{1'}`$ locks the first-quadrant CKM phase tightly to the departure angle $`arg(\tau - \omega_+)`$:

$$\delta_{\text{CKM}} \approx 90^\circ - 3\bigl(\arg(\tau - \omega_+) - 120^\circ\bigr)$$

As a result, hand-picked $`45^{\circ}`$-diagonal $`\mathbb{Z}[\zeta_{72}]`$ points ($`arg = 135^{\circ}`$, $`\omega_+ + (-1 + i)/(N \sqrt{2})`$) are algebraically pinned to $`\delta_{\mathrm{CKM}} = 46.2^{\circ}\text{–}47.5^{\circ}`$ ($`8.5\sigma`$ below PDG $`65.4^{\circ}`$, $`\chi^2 = 66\text{–}76`$), and pure $`\mathbb{Z}[\omega]`$ $`120^{\circ}`$ rays sit at $`\delta_{\mathrm{CKM}} \approx 91.2^{\circ}`$. By contrast, the **zero-parameter dynamical supergravity minimum $`\tau_{\mathrm{dS}}(m, 0)`$ dynamically selects $`arg(\tau - \omega_+) = 130.1^{\circ}`$**, matching the native $`\mathbb{Z}[\zeta_{36}] \subset \mathbb{Z}[\zeta_{72}]`$ ray $`\omega_+ + e^{i 13\pi/18} / 96`$ ($`130^{\circ}`$) to $`0.1^{\circ}`$ and landing squarely inside the physical first quadrant at **$`\delta_{\mathrm{CKM}} = 61.1^{\circ}\text{–}61.4^{\circ}`$** ($`~1.9\sigma`$ below PDG $`65.4^{\circ} \pm 2.2^{\circ}`$).

### Parameter-Tiered Confrontation of Exact Weight-11/10 $`2T`$ Quarks

To eliminate both ad-hoc zero entries and the $`4{,}304\times`$ coupling hierarchy of classic weight-$`6/5`$ $`2T`$ models ($`k(Q_D) = 1`$, $`k(u_D^c) = k(d_D^c) = 5`$), the holomorphically exact weight-$`11/10`$ assignment places $`Q_D \sim 2`$ ($`k = -1`$), $`Q_3 \sim 1`$ ($`k = 0`$), $`u_D^c \sim 2'`$ ($`k = 11`$), $`d_D^c \sim 2''`$ ($`k = 11`$), and $`u_3^c, d_3^c \sim 1`$ ($`k = 0`$). Row `(3, 1..2)` has modular weight $`-1 < 0`$ and vanishes by holomorphy alone, cutting global coupling spread by $`14\times\text{–}31\times`$ relative to classic weight-$`6/5`$ while preserving $`\mathrm{SL}(2, \mathbb{Z})`$ observable invariance to $`\le 2.6 \times 10^{-12}`$.

| Tier / Benchmark | Moduli $`\tau_u = \tau_d`$ | `Strict O(1)` / Spread ($`u`$, $`d`$, global) | $`m_u / m_c`$ (0.00200) | $`m_c / m_t`$ (0.00326) | $`m_d / m_s`$ (0.05029) | $`m_s / m_b`$ (0.02117) | $`\vert V_{\mathrm{us}}\vert`$ (0.22504) | $`\vert V_{\mathrm{cb}}\vert`$ (0.04726) | $`\vert V_{\mathrm{ub}}\vert`$ (0.00417) | $`\vert V_{\mathrm{td}}\vert`$ (0.00968) | $`J_{\mathrm{CKM}}`$ ($`3.93 \times 10^{-5}`$) | $`\delta_{\mathrm{CKM}}`$ ($`65.4^{\circ}`$) | 8-Obs RMS ($`\chi^2`$) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`p_q = 0`$ (signs $`\pm1`$) | $`\tau_{\mathrm{dS}}(2,0)`$ | `true` ($`1.0\times`$, $`1.0\times`$, $`1.0\times`$) | 0.00012 | 0.02239 | 0.73226 | 0.13001 | 0.92786 | 0.73024 | 0.00128 | 0.67724 | $`3.44 \times 10^{-5}`$ | $`8.9^{\circ}`$ | 762.74% (670,928) |
| $`p_q = 2`$ (hard $`[0.25, 4]`$) | $`\tau_{\mathrm{dS}}(2,0)`$ | `true` ($`4.0\times`$, $`4.0\times`$, $`4.0\times`$) | 0.00111 | 0.02239 | 0.59141 | 0.14449 | 0.78848 | 0.73170 | 0.00658 | 0.57426 | $`3.47 \times 10^{-4}`$ | $`12.6^{\circ}`$ | 708.25% (632,267) |
| $`p_q = 4`$ (hard $`[0.25, 4]`$) | $`\tau_{\mathrm{dS}}(2,0)`$ | `true` ($`14.0\times`$, $`16.0\times`$, $`16.0\times`$) | 0.00166 | 0.00320 | 0.10655 | 0.05346 | 0.41913 | 0.13310 | 0.00073 | 0.05557 | $`3.44 \times 10^{-5}`$ | $`70.1^{\circ}`$ | 102.07% (16,894) |
| $`p_q = 6`$ (hard $`[0.25, 4]`$) | $`\tau_{\mathrm{dS}}(2,0)`$ | `true` ($`16.0\times`$, $`16.0\times`$, $`16.0\times`$) | 0.00288 | 0.00422 | 0.07294 | 0.05068 | 0.25009 | 0.14268 | 0.00153 | 0.03504 | $`4.66 \times 10^{-5}`$ | $`62.9^{\circ}`$ | 92.97% (11,125) |
| **$`p_q = 6`$ ($`DoF = 2`$)** | **$`\tau_{\mathrm{dS}}(2,0)`$** | `false` ($`39.9\times`$, $`24.0\times`$, $`339.2\times`$) | **0.00200** | **0.00326** | **0.05126** | **0.02154** | **0.22500** | **0.04723** | **0.00417** | **0.00937** | **$`3.78 \times 10^{-5}`$** | **$`61.1^{\circ}`$** | **2.48% (3.84)** |
| **$`p_q = 7`$** | **$`\tau_{\mathrm{dS}}(2,0)`$** | `false` ($`34.4\times`$, $`29.6\times`$, $`307.8\times`$) | **0.00200** | **0.00326** | **0.05024** | **0.02124** | **0.22505** | **0.04727** | **0.00417** | **0.00937** | **$`3.78 \times 10^{-5}`$** | **$`61.1^{\circ}`$** | **2.34% (3.85)** |
| **$`p_q = 7`$** | **$`\tau_{\mathrm{dS}}(3,0)`$** | `false` ($`52.0\times`$, $`38.2\times`$, $`473.7\times`$) | **0.00200** | **0.00326** | **0.05026** | **0.02121** | **0.22505** | **0.04727** | **0.00417** | **0.00938** | **$`3.78 \times 10^{-5}`$** | **$`61.1^{\circ}`$** | **2.30% (3.75)** |
| **$`p_q = 7`$ (tightest)** | **$`\tau_{\mathrm{AdS}}(1,0)`$** | `false` ($`16.5\times`$, $`29.6\times`$, $`140.5\times`$) | **0.00200** | **0.00326** | **0.05022** | **0.02131** | **0.22507** | **0.04727** | **0.00417** | **0.00940** | **$`3.79 \times 10^{-5}`$** | **$`61.4^{\circ}`$** | **2.18% (3.32)** |
| **$`p_q = 7`$ ($`\mathbb{Z}[\zeta_{36}]`$ $`130^{\circ}`$)** | **$`\omega_+ + e^{i 13\pi/18}/96`$** | `false` ($`39.4\times`$, $`29.6\times`$, $`354.7\times`$) | **0.00200** | **0.00326** | **0.05025** | **0.02123** | **0.22505** | **0.04727** | **0.00417** | **0.00939** | **$`3.78 \times 10^{-5}`$** | **$`61.3^{\circ}`$** | **2.24% (3.54)** |
| $`p_q = 7`$ ($`\mathbb{Z}[\zeta_{72}]`$ $`135^{\circ}`$) | $`\omega_+ + (-1+i)/(72\sqrt{2})`$ | `false` ($`29.2\times`$, $`29.6\times`$, $`262.6\times`$) | 0.00200 | 0.00326 | 0.05009 | 0.02147 | 0.22510 | 0.04727 | 0.00416 | 0.00839 | $`3.13 \times 10^{-5}`$ | $`46.6^{\circ}`$ | 10.15% (72.73) |
| $`p_q = 5`$ ($`A_4`$ dual wall) | $`\tau_u = \tau_\ell`$, $`\tau_d = \tau_\nu`$ | `true` ($`4.0\times`$, $`15.4\times`$, $`15.4\times`$) | 0.02094 | 0.00923 | 0.43217 | 0.46819 | 0.72131 | 0.70552 | 0.00398 | 0.50946 | $`9.53 \times 10^{-4}`$ | $`106.2^{\circ}`$ | 997.32% (606,858) |
| **Pure $`\mathbb{Z}[1/6]`$ (0 cont.)** | **$`\omega_+ + e^{i 13\pi/18}/96`$** | `false` ($`39.6\times`$, $`27.7\times`$, $`329.7\times`$) | **0.00200** | **0.00324** | **0.04388** | **0.02115** | **0.18813** | **0.04943** | **0.00416** | **0.00816** | **$`3.32 \times 10^{-5}`$** | **$`61.2^{\circ}`$** | **7.87% (279.54)** |
| Control (`wt-6/5`, $`p_q = 7`$) | $`\tau_{\mathrm{dS}}(2,0)`$ | `false` ($`481.5\times`$, $`2073.4\times`$, $`4304.3\times`$) | 0.00200 | 0.00326 | 0.05024 | 0.02124 | 0.22505 | 0.04727 | 0.00417 | 0.00937 | $`3.78 \times 10^{-5}`$ | $`61.1^{\circ}`$ | 2.34% (3.85) |

The pure $`\mathbb{Z}[1/6]`$ rational coupling vector at $`\omega_+ + e^{i 13\pi/18} / 96`$ (denominators dividing 36) is $`[989/36, -25/36, -38/9, 9/4, 5/36, -1/12, 83/36]`$. It preserves all four mass ratios and first-quadrant $`\delta_{\mathrm{CKM}} = 61.2^{\circ}`$ to 7.87% RMS, while coarse $`1/36`$ rounding on $`d_2 = 5/36`$ and $`d_3 = -1/12`$ pulls $`|V_{\mathrm{us}}|`$ down by $`-16.4\%`$ (0.1881 vs 0.2250), inflating $`\chi^2`$ to 279.54.

### Joint 14-Observable Flavor Unification and Georgi-Jarlskog Audit

Evaluating `Seesaw E2s` (4 real $`O(1)`$ couplings, 6 lepton observables + 2 predictions) and the $`2T`$ weight-$`11/10`$ quark sector (7 real couplings, 8 quark observables) at the **exact same shared modulus $`\tau_q = \tau_\ell`$** yields genuinely overconstrained (11 real parameters for 14 observables, $`DoF = 3`$) joint benchmarks:

| Joint Benchmark (11 Real → 14 Obs, $`DoF = 3`$) | Shared $`\tau_q = \tau_\ell`$ | Neutrino $`\tau_\nu`$ | Lepton RMS ($`\chi^2`$) / $`\delta_{\mathrm{CP}}^\ell`$ / $`\Sigma m_\nu`$ | Quark RMS ($`\chi^2`$) / $`\delta_{\mathrm{CKM}}`$ | Joint 14-Obs RMS | Joint $`\chi^2`$ ($`\chi^2/DoF`$) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **Joint A (Dynamical $`m = 2`$)** | $`\tau_{\mathrm{dS}}(2,0) = 0.49236 + 0.87509i`$ | `i + (1+i)/(12√2)` | 2.25% (2.07) / $`205.8^{\circ}`$ / `60.8 meV` | 2.34% (3.85) / $`61.1^{\circ}`$ | 2.30% | 5.92 (1.97) |
| **Joint B (Dynamical $`m = 3`$, BEST)** | **$`\tau_{\mathrm{dS}}(3,0) = 0.49488 + 0.87214i`$** | **`i + (1+i)/(12√2)`** | **2.05% (1.68) / $`204.6^{\circ}`$ / `61.4 meV`** | **2.30% (3.75) / $`61.1^{\circ}`$** | **2.20%** | **5.43 (1.81)** |
| **Joint C (ZERO hand-picked moduli)** | **$`\tau_{\mathrm{dS}}(3,0) = 0.49488 + 0.87214i`$** | **$`\tau_{\mathrm{arc}}(1,24) = 0.06468 + 0.99791i`$** | **2.78% (2.94) / $`180.9^{\circ}`$ / `61.6 meV`** | **2.30% (3.75) / $`61.1^{\circ}`$** | **2.52%** | **6.69 (2.23)** |
| **Joint D (Pure $`\mathbb{Z}[\zeta_{36}]`$ $`130^{\circ}`$ ray)** | **$`\omega_+ + e^{i 13\pi/18}/96`$** | **`i + (1+i)/(12√2)`** | **2.16% (1.89) / $`205.3^{\circ}`$ / `61.0 meV`** | **2.24% (3.54) / $`61.3^{\circ}`$** | **2.20%** | **5.42 (1.81)** |
| Joint E ($`\mathbb{Z}[\zeta_{72}]`$ $`135^{\circ}`$ diagonal wall) | $`\omega_+ + (-1+i)/(72\sqrt{2})`$ | `i + (1+i)/(12√2)` | 2.43% (2.40) / $`206.0^{\circ}`$ / `60.6 meV` | 10.15% (72.73) / $`46.6^{\circ}`$ | 7.84% | 75.14 (25.05) |

On the $`\mathrm{Spin}(10)`$ Georgi-Jarlskog $`10_H \oplus 126_H`$ Clebsch link ($`M_d = M_{10} + M_{126}`$, $`M_e = M_{10} - 3 M_{126}`$), the pure minimal asymptotic textbook ratios ($`m_b = m_\tau`$, $`m_\mu = 3 m_s`$, $`m_d = 3 m_e`$) miss the exact SM $`M_{\mathrm{GUT}}`$ targets ($`m_b / m_\tau = 0.6328`$, $`m_\mu / m_s = 4.391`$, $`m_d / m_e = 2.418`$, $`\det(Y_e) / \det(Y_d) = 2.870`$) by 20%–46% (and MSSM $`\tan \beta = 10`$ targets 0.7869, 4.280, 2.480 by 17%–43%). Allowing both $`10_H`$ and $`126_H`$ to contribute across all three diagonal rows reproduces all five down/lepton ratios to 0.00% RMS at $`\tau_{\mathrm{dS}}(3, 0)`$ with $`O(1)`$ weights $`c_{10} = (0.269, -0.136, 1.000)`$ and $`c_{126} = (0.147, 0.527, -0.127)`$, though this uses 5 real ratios for 5 mass targets and is therefore an exact consistency match rather than an overconstrained prediction.

### Honest Remaining Boundaries on Quark Unification

1. **Strict single-$`16_L`$ modular representation mismatch.** `Seesaw E2s` puts `L ~ 3` under $`A_4`$, whereas the clean quark sector puts $`Q \sim 2 \oplus 1`$ under $`2T`$. Unifying both into a single $`16_L`$ multiplet without representation splitting remains unresolved.
2. **Intrinsic $`~20\times\text{–}40\times`$ single-sector coupling spread.** No single-Higgs-weight $`\mathrm{SL}(2, \mathbb{Z})`$-invariant $`2T`$ texture near $`\omega`$ achieves $`< 5\%`$ RMS inside strict $`[0.25, 4.0]`$ because $`|Y^{(4)}_{1'} / Y^{(4)}_1| = 28.44\times`$. Tightening `uSpread` to $`16.5\times`$ requires moving outward to $`\tau_{\mathrm{AdS}}(1, 0)`$ ($`|\tau - \omega| = 0.02395`$).
3. **Structural $`~4^{\circ}`$ residual on $`\delta_{\mathrm{CKM}}`$.** Along the dynamical SUGRA ray $`arg(\tau - \omega_+) = 130.1^{\circ}`$, first-quadrant $`2T`$ weight-$`11/10`$ predicts $`\delta_{\mathrm{CKM}} = 61.1^{\circ}\text{–}61.4^{\circ}`$ ($`|V_{\mathrm{td}}| = 0.00937\text{–}0.00940`$), sitting $`~1.9\sigma`$ below PDG $`65.4^{\circ} \pm 2.2^{\circ}`$ ($`|V_{\mathrm{td}}| = 0.00968`$ at $`M_{\mathrm{GUT}}`$).

---

## Part 2 Dynamical Moduli and Warped Scale Stabilization

### Exact Analytical $`\mathrm{SL}(2, \mathbb{Z})`$-Invariant Moduli Potential $`V_{\mathrm{eff}}(\tau)`$

We implement the exact $`N = 1`$ modular supergravity scalar potential $`V(\tau) = (2 \mathrm{Im} \tau)^h |\eta(\tau)|^{4 h} (|D_\tau W|^2 - 3 |W|^2)`$ ($`h = 3`$ canonical Kähler curvature $`K = -3 \ln(-i(\tau - \bar{\tau}))`$) with $`W(\tau) = H(\tau) / \eta(\tau)^6`$ and $`H(\tau) = (j(\tau) - 1728)^{m/2} j(\tau)^{n/3} P(j(\tau))`$, using exact analytical $`\partial_\tau V`$ gradients ($`4.49 \times 10^{-10}`$ agreement against central finite differences) to eliminate cancellation noise on high-exponent `(m, n)` vacua.

| `(m, n)` | Global Minimum $`\tau_{\mathrm{min}}`$ | $`\vert \tau - \omega_+\vert`$ | $`\vert \tau - i\vert`$ | Location Class | `Stable` | `V_min` | Secondary Local Minimum |
| :---: | :---: | :---: | :---: | :--- | :---: | :---: | :--- |
| $`(0, 0)`$ | `0.00000 + 1.23458i` | 0.62115 | 0.23458 | $`BOUNDARY_{\mathrm{IMAG}}`$ | `true` | $`-8.93 \times 10^0`$ | none |
| **$`(1, 0)`$** | **`0.48444 + 0.88424i`** | **0.02395** | 0.49808 | **$`INTERIOR_{\mathrm{CPV}}`$** | **`true`** | $`-1.44 \times 10^4`$ | none |
| **$`(2, 0)`$** | **`0.49207 + 0.87539i`** | **0.01228** | 0.50760 | **$`INTERIOR_{\mathrm{CPV}}`$** | **`true`** | $`-2.49 \times 10^7`$ | $`\tau = i`$ ($`V = 0`$ Minkowski) |
| **$`(3, 0)`$** | **`0.49468 + 0.87233i`** | **0.00825** | 0.51088 | **$`INTERIOR_{\mathrm{CPV}}`$** | **`true`** | $`-4.30 \times 10^{10}`$ | $`\tau = i`$ ($`V = 0`$ Minkowski) |
| **$`(4, 0)`$** | **`0.49599 + 0.87078i`** | **0.00622** | 0.51255 | **$`INTERIOR_{\mathrm{CPV}}`$** | **`true`** | $`-7.43 \times 10^{13}`$ | $`\tau = i`$ ($`V = 0`$ Minkowski) |
| **$`(5, 0)`$** | **`0.49679 + 0.86984i`** | **0.00499** | 0.51356 | **$`INTERIOR_{\mathrm{CPV}}`$** | **`true`** | $`-1.28 \times 10^{17}`$ | $`\tau = i`$ ($`V = 0`$ Minkowski) |
| **$`(6, 0)`$** | **`0.49732 + 0.86921i`** | **0.00416** | 0.51423 | **$`INTERIOR_{\mathrm{CPV}}`$** | **`true`** | $`-2.22 \times 10^{20}`$ | $`\tau = i`$ ($`V = 0`$ Minkowski) |
| $`(0, 1)`$ | `0.00000 + 1.00000i` | 0.51764 | 0.00000 | $`EXACT_I`$ | `true` | $`-1.28 \times 10^3`$ | none |
| $`(0, 2)`$ | `0.00000 + 1.00000i` | 0.51764 | 0.00000 | $`EXACT_I`$ | `true` | $`-1.84 \times 10^5`$ | $`\tau = \omega_+`$ ($`V = 0`$ Minkowski) |
| $`(0, 3)`$ | `0.00000 + 1.00000i` | 0.51764 | 0.00000 | $`EXACT_I`$ | `true` | $`-2.65 \times 10^7`$ | $`\tau = \omega_+`$ ($`V = 0`$ Minkowski) |
| $`(0, 4)`$ | `0.00000 + 1.00000i` | 0.51764 | 0.00000 | $`EXACT_I`$ | `true` | $`-3.82 \times 10^9`$ | $`\tau = \omega_+`$ ($`V = 0`$ Minkowski) |
| $`(1, 1)`$ | `0.23776 + 0.97132i` | 0.28259 | 0.23949 | $`BOUNDARY_{\mathrm{ARC}}`$ | `true` | $`-7.03 \times 10^5`$ | none |
| $`(2, 1)`$ | `0.28568 + 0.95832i` | 0.23335 | 0.28871 | $`BOUNDARY_{\mathrm{ARC}}`$ | `true` | $`-8.25 \times 10^8`$ | $`\tau = i`$ ($`V = 0`$) |
| $`(1, 2)`$ | `0.19009 + 0.98177i` | 0.33082 | 0.19096 | $`BOUNDARY_{\mathrm{ARC}}`$ | `true` | $`-6.36 \times 10^7`$ | $`\tau = \omega_+`$ ($`V = 0`$) |
| $`(2, 2)`$ | `0.23886 + 0.97105i` | 0.28147 | 0.24061 | $`BOUNDARY_{\mathrm{ARC}}`$ | `true` | $`-5.69 \times 10^{10}`$ | both $`\tau = i`$ and $`\tau = \omega_+`$ ($`V = 0`$) |

Additional checks confirm that positive rational polynomials $`P(j) = 1 + c j / 1728`$ ($`c = 1, 1/2, 1/6`$) and higher Kähler curvatures ($`h = 2, 4`$ at $`m = 0`$) all stay pinned dead-on $`\tau = i`$ ($`|\tau - i| = 0.00000`$), while $`P(j) = 1 - j / 1728`$ at $`(0, 2)`$ collapses algebraically onto $`(2, 2)`$ ($`BOUNDARY_{\mathrm{ARC}}`$ at $`|\tau - i| = 0.24061`$) and $`(m = 2, n = 0, h = 4)`$ remains strictly in the CP-violating interior (`0.48866 + 0.87763i`, $`|\tau - \omega_+| = 0.01623`$).

### AdS-to-dS Nilpotent Goldstino Uplift and Arc-Slide Bridge to `Seesaw E2s`

Adding a modular-covariant nilpotent Goldstino uplift term $`\Delta V = \alpha (2 \mathrm{Im} \tau)^{-k_X} |F_X|^2`$ (preserving exact $`\mathrm{SL}(2, \mathbb{Z})`$ invariance to $`< 10^{-11}`$, with spontaneous CP-breaking pitchfork threshold $`\alpha_{CP,crit} = 0.07505`$) lifts both $`(2, 0)`$ and $`(3, 0)`$ to positive metastable de Sitter vacua with huge potential barriers against both collapse to $`\omega_+`$ and decompactification ($`\mathrm{Im} \tau \to \infty`$):

- **$`(m = 2, n = 0)`$ dS vacuum:** $`\tau_{\mathrm{dS}} = 0.49236 + 0.87509i`$ ($`|\tau_{\mathrm{dS}} - \omega_+| = 0.01186`$), $`V_{\mathrm{dS}} = +2.49 \times 10^1`$, barrier to $`\omega_+`$ $`= 1.08 \times 10^3`$, barrier to $`\mathrm{Im} \tau = 3`$ $`= 8.74 \times 10^{20}`$, $`\lambda_{\mathrm{min}}(H) = 7.05 \times 10^3`$. Direct live `Seesaw E2s` evaluation at $`\tau_{\mathrm{dS}}(2, 0)`$ yields **2.25% RMS ($`\chi^2 = 2.07`$, $`\delta_{\mathrm{CP}}^\ell = 205.8^{\circ}`$, $`\Sigma m_\nu = 60.8 meV`$)**.
- **$`(m = 3, n = 0)`$ dS vacuum:** $`\tau_{\mathrm{dS}} = 0.49488 + 0.87214i`$ ($`|\tau_{\mathrm{dS}} - \omega_+| = 0.00797`$, bracketing $`1/108 = 0.00926`$ together with $`m = 2`$), $`V_{\mathrm{dS}} = +4.30 \times 10^4`$, barrier to $`\omega_+`$ $`= 8.44 \times 10^5`$, barrier to $`\mathrm{Im} \tau = 3`$ $`= 2.74 \times 10^{29}`$, $`\lambda_{\mathrm{min}}(H) = 6.23 \times 10^6`$. Direct live `Seesaw E2s` evaluation at $`\tau_{\mathrm{dS}}(3, 0)`$ yields **2.05% RMS ($`\chi^2 = 1.68`$, $`\delta_{\mathrm{CP}}^\ell = 204.6^{\circ}`$, $`\Sigma m_\nu = 61.4 meV`$)**, improving upon the hand-selected $`\omega + i / 108`$ point (2.26%, $`\chi^2 = 1.98`$).

Meanwhile, sliding $`(m = 1, n)`$ along the unit-circle arc $`|\tau| = 1`$ monotonically approaches $`\tau = i`$ as $`|\tau_{\mathrm{arc}} - i| \approx 0.31 / \sqrt{n}`$:

| `(1, n)` | $`\tau_{\mathrm{arc}}`$ on $`\vert \tau\vert = 1`$ | $`\vert \tau_{\mathrm{arc}} - i\vert`$ (target 0.05893) | $`\lambda_{\mathrm{min}}(H)`$ | Live `Seesaw E2s` at $`(\tau_{\mathrm{dS}}(3,0), \tau_{\mathrm{arc}})`$ | $`\chi^2`$ | Predicted $`\delta_{\mathrm{CP}}^\ell`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`(1, 1)`$ | `0.23776 + 0.97132i` | 0.23949 | $`8.9 \times 10^8`$ | 71.86% | 3,029.21 | $`180.6^{\circ}`$ |
| $`(1, 4)`$ | `0.14568 + 0.98933i` | 0.14607 | $`6.4 \times 10^{15}`$ | 20.47% | 202.42 | $`180.9^{\circ}`$ |
| $`(1, 8)`$ | `0.10808 + 0.99414i` | 0.10824 | $`4.8 \times 10^{24}`$ | 9.89% | 38.24 | $`181.0^{\circ}`$ |
| $`(1, 16)`$ | `0.07848 + 0.99692i` | 0.07855 | $`1.6 \times 10^{42}`$ | 4.84% | 9.07 | $`180.9^{\circ}`$ |
| **$`(1, 24)`$** | **`0.06468 + 0.99791i`** | **0.06472** | **$`4.4 \times 10^{59}`$** | **2.78%** | **2.94** | **$`180.9^{\circ}`$** |

This gives the first completely dynamical, zero-hand-picked-moduli lepton and quark benchmark (`Joint C`, 2.52% RMS, $`\chi^2/DoF = 2.23`$), with three explicit caveats: reaching $`|\tau - i| \approx 0.06`$ demands a large integer exponent $`n = 24`$, sitting on the unit-circle boundary $`|\tau| = 1`$ pins leptonic CP near $`\delta_{\mathrm{CP}}^\ell = 180.9^{\circ}`$ (losing the $`205^{\circ}`$ central NuFIT value), and the charged-fermion and neutrino sectors still require two distinct moduli $`\tau_\ell \neq \tau_\nu`$.

### Goldberger-Wise Stabilization of $`\Delta D = 5`$ and Live Higgs Vacuum Stability Bridge

Solving the exact two-field Goldberger-Wise + 5D $`\{3,4,3,4\}`$ warped Casimir effective potential ($`V_{\mathrm{eff}}(D, \chi)`$) with exact Hessian verification (`||∇V|| < 10⁻¹⁰`, $`\det H > 0`$, $`\mathrm{Tr} H > 0`$) and feeding each dynamically computed radion mass `m_rad` directly into the live 2-loop SM + 1-loop $`\sigma`$/radion portal RGE (starting from exact PDG $`M_Z \to M_t`$ gauge evolution and tracking $`min_\mu \lambda(\mu)`$ across the entire run to catch SM metastability above $`\Lambda_I \approx 1.07 \times 10^{10}\,\mathrm{GeV}`$) reveals a sharp structural split:

| Warped Goldberger-Wise Scenario | $`D_*`$ | Int $`\Delta D`$ | IR Scale (GeV) | `m_rad` (GeV) | In $`10^8\text{–}10^{11}`$? | $`\lambda_{\mathrm{eff}}(m_{\mathrm{rad}})`$ | $`min_\mu \lambda(\mu)`$ | $`m_H`$ (GeV) | Abs. Stable? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| GUT brane: $`m^2L^2 = 5/7`$, $`v = 3`$, $`l = 0.2`$ | 5.07 | **5** | $`6.85 \times 10^{15}`$ | $`1.04 \times 10^{15}`$ | `false` | $`-0.0055`$ | $`-0.0055`$ | 125.20 | **`false`** |
| GUT brane: $`m^2L^2 = 3/4`$, $`v = 3`$, $`l = 0.2`$ | 4.81 | **5** | $`8.82 \times 10^{15}`$ | $`1.40 \times 10^{15}`$ | `false` | $`-0.0059`$ | $`-0.0059`$ | 125.20 | **`false`** |
| GUT brane: $`m^2L^2 = 2/3`$, $`v = 3`$, $`l = 0.2`$ | 5.47 | **5** | $`4.68 \times 10^{15}`$ | $`6.75 \times 10^{14}`$ | `false` | $`-0.0050`$ | $`-0.0050`$ | 125.20 | **`false`** |
| GUT brane: $`m^2L^2 = 5/7`$, $`v = 3`$, $`l = 0.05`$ | 5.07 | **5** | $`6.85 \times 10^{15}`$ | $`2.61 \times 10^{14}`$ | `false` | $`-0.0038`$ | $`-0.0038`$ | 125.20 | **`false`** |
| Geodesic warp: $`m^2L^2 = 1/2`$, $`v = 3`$, $`l = 0.2`$ | 4.08 | 4 | $`6.86 \times 10^{14}`$ | $`7.88 \times 10^{13}`$ | `false` | $`-0.0022`$ | $`-0.0022`$ | 125.20 | **`false`** |
| **IR Pati-Salam: $`m^2L^2 = 2/9`$, $`v = 5/2`$, $`l = 0.2`$** | **14.24** | **14** | **$`1.00 \times 10^{12}`$** | **$`6.18 \times 10^{10}`$** | **`true`** | **$`+0.0101`$** | **$`+0.0101`$** | **125.20** | **`true`** |
| **IR Pati-Salam: $`m^2L^2 = 1/5`$, $`v = 5/2`$, $`l = 0.2`$** | **15.94** | **16** | **$`1.95 \times 10^{11}`$** | **$`1.11 \times 10^{10}`$** | **`true`** | **$`+0.0140`$** | **$`+0.0140`$** | **125.20** | **`true`** |
| **IR Pati-Salam: $`m^2L^2 = 1/6`$, $`v = 5/2`$, $`l = 0.2`$** | **19.35** | **19** | **$`7.30 \times 10^9`$** | **$`3.64 \times 10^8`$** | **`true`** | **$`+0.0232`$** | **$`+0.0232`$** | **125.20** | **`true`** |
| **IR Pati-Salam: $`m^2L^2 = 1/8`$, $`v = 2`$, $`l = 0.1`$** | **18.75** | **19** | **$`1.30 \times 10^{10}`$** | **$`2.64 \times 10^8`$** | **`true`** | **$`+0.0242`$** | **$`+0.0242`$** | **125.20** | **`true`** |

Two sharp physical conclusions follow directly from this table:

1. **Natural $`O(1)`$ stabilization of $`\Delta D = 5`$ works cleanly.** An $`O(1)`$ bulk mass $`m_\Phi^2 L^2 \in [2/3, 3/4]`$ and boundary VEV ratio $`v_{\mathrm{UV}} / v_{\mathrm{IR}} = 3`$ dynamically stabilize the GUT brane right at $`D_* = 4.81\text{–}5.47`$ ($`Int = 5`$, $`\mathrm{IR} scale = 4.68\text{–}8.82 \times 10^{15}\,\mathrm{GeV}`$).
2. **A $`\Delta D = 5`$ GUT-brane radion does NOT stabilize the Higgs vacuum.** Every natural $`\Delta D = 5`$ radion has $`m_{\mathrm{rad}} \sim 2.6 \times 10^{14} \text{–} 1.4 \times 10^{15}\,\mathrm{GeV} \gg \Lambda_I \approx 1.07 \times 10^{10}\,\mathrm{GeV}`$, leaving the electroweak vacuum metastable ($`\lambda_{\mathrm{eff}} = -0.0059`$ to $`-0.0038 < 0`$). Lowering a $`\Delta D = 5`$ radion to $`10^{10}\,\mathrm{GeV}`$ would demand severe backreaction fine-tuning $`l_{\mathrm{req}} = 1.92 \times 10^{-6}`$. By contrast, stabilizing an intermediate **IR Pati-Salam brane at $`\Delta D = 16`$** ($`m_\Phi^2 L^2 = 1/5`$, $`v_{\mathrm{UV}} / v_{\mathrm{IR}} = 5/2`$, $`l = 0.2`$, $`D_* = 15.94`$, $`\mathrm{IR} scale = 1.95 \times 10^{11}\,\mathrm{GeV}`$ right at $`M_{\mathrm{PS}} = 1.45 \times 10^{11}\,\mathrm{GeV}`$) naturally produces **$`m_{\mathrm{rad}} = 1.11 \times 10^{10}\,\mathrm{GeV}`$**, placing the portal directly inside the $`10^8\text{–}10^{11}\,\mathrm{GeV}`$ window with **$`m_H = 125.20\,\mathrm{GeV}`$** and strictly positive quartic **$`min_\mu \lambda(\mu) = +0.0140 > 0`$** everywhere below the portal scale.

### Brutally Honest Audit of Horizon Depth Selection $`D_\Lambda \in \{97, 98\}`$

Observed de Sitter benchmarks require $`D(H_0^{-1} / l_{\mathrm{Pl}} = 18^{D/2}) = 97.21`$ and $`D(S_{\mathrm{GH}} = \pi (R_{\mathrm{dS}} / l_{\mathrm{Pl}})^2 = 18^D) = 97.61`$. Testing all four candidate selection mechanisms on $`\{3,4,3,4\}`$ gives a clear negative verdict on uniqueness:

1. **Pure 5D Casimir potential ($`V_{\mathrm{Cas}} \propto -e^{-4 x} / (1 - e^{-x})^4`$).** Strictly monotonic runaway (0 derivative sign changes across $`D = 1\text{–}200`$). Pinning $`D = 97`$ against brane tension requires $`e^{-97 \ln(18)/2} = 1.32 \times 10^{-61}`$ fine-tuning, which is circular.
2. **Goldberger-Wise at $`D = 97`$.** A mild bulk mass $`m_\Phi^2 L^2 = 0.0198`$ ($`k y = 140.18`$) stabilizes an IR Hubble scale $`3.21 \times 10^{-34}\,\mathrm{eV} \sim H_0`$, while $`m_\Phi^2 L^2 = 0.0397`$ ($`k y = 70.09`$) stabilizes an IR dark-energy scale $`8.83 \times 10^{-4}\,\mathrm{eV} \sim 2.25 meV`$. However, neither cancels the UV Planck-brane tension ($`f_4 \Lambda_{\mathrm{UV}}^4`$) or electroweak/QCD vacuum energy ($`cancelsUvAndEwVacuumEnergy = false`$).
3. **Bousso-Polchinski flux landscape on $`M_{640}`$ ($`b_2 = 953`$).** With charge unit $`q = 1 / \sqrt{24}`$, even $`J = 256`$ active fluxes give $`log_{10}(\Delta\Lambda / M_{\mathrm{Pl}}^4) = -65.7`$ (too coarse). At $`J = 128`$ with horosphere unit $`q = 1 / 18`$, $`log_{10} N_{\mathrm{vac}} = 122.7`$ and $`log_{10}(\Delta\Lambda / M_{\mathrm{Pl}}^4) = -124.8`$, proving the $`\{3,4,3,4\}`$ flux grid densely populates $`D_\Lambda \in \{97, 98\}`$ yet does not uniquely select it over $`D = 40`$ or $`D = 200`$ without an external measure or anthropic filter.
4. **$`M_{96}`$ Pati-Salam BPST instanton / $`\mathrm{SU}(2)`$ gaugino condensate.** Using the independent gauge coupling $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ from Pati-Salam unification produces the striking non-circular match:

$$S_{\text{BPST}} = 2 \pi \alpha_{\text{GUT}}^{-1} = 283.56, \qquad D_{\text{inst}} = \frac{S_{\text{BPST}}}{\ln 18} = 98.11$$

$$e^{-S_{\text{BPST}}} = 7.10 \times 10^{-124} \quad \text{vs} \quad \frac{\rho_\Lambda}{M_{\text{Pl,full}}^4} = 1.15 \times 10^{-123} \quad (\text{ratio } 1.62\times)$$

By contrast, SUSY $`\mathrm{SU}(5)`$ ($`\alpha_{\mathrm{GUT}}^{-1} = 24.3`$) yields $`D_{\mathrm{inst}} = 52.82`$ ($`e^{-S} = 4.91 \times 10^{-67}`$), missing observation by 57 orders of magnitude. Even so, two severe honest caveats keep $`D_\Lambda \approx 97`$ classified as a **genuine open selection problem**: shifting $`\alpha_{\mathrm{GUT}}^{-1}`$ by $`\pm1`$ changes $`e^{-S}`$ by a factor of $`e^{2\pi} = 535.5\times`$, and an instanton term of size $`e^{-283.56} M_{\mathrm{Pl}}^4`$ explains $`\rho_\Lambda`$ only conditional on a prior exact mechanism cancelling all perturbative UV, electroweak, and QCD vacuum energy contributions.
