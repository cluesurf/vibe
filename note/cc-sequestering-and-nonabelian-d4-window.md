# Cosmological Constant Sequestering and Non-Abelian D₄ Quantum-Link Window Audit

This technical audit directly confronts the two remaining observational and non-perturbative walls uncovered in [five-d-hyperbolic-d4-unification.md](five-d-hyperbolic-d4-unification.md) without fitted fudge factors. First, it tests three concrete mechanisms for generating a strictly positive, radiatively immune dark energy density matching Planck 2018 and DESI 2024 bounds: sequestered M₉₆ BPST instanton axion quintessence, exact local two-4-form Kaloper-Padilla sequestering, and global unimodular frozen-horizon volume fixing. Second, it evaluates whether D₄'s strictly positive B²-matched 5D Coulomb window actually contains the physical unified couplings at $`L_5 = \Delta D = 5`$ (g₅² = 1.392) and $`L_5 = \Delta D = 16`$ (g₅² = 4.455) across Abelian U(1) and non-Abelian SU(2), SU(3), and SO(10) finite-state quantum links.

All calculations live in the zero-dependency deterministic module [code/physics/cc-sequestering-and-nonabelian-d4-window-lab.ts](../code/physics/cc-sequestering-and-nonabelian-d4-window-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts](../test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts):

```sh
node --experimental-strip-types test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts
```

The full suite passes every fail-closed check (0 failures) in ~3.3 s with zero external packages and zero PRNGs.

---

## Executive Verdict

| Frontier & Mechanism | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Obstacles |
| :--- | :--- | :--- | :--- |
| **1A. Sequestered M₉₆ BPST Instanton Quintessence ($`V(\varphi) = \Lambda_{\mathrm{inst}}^4 (1 - \cos(\varphi/f))`$)** | Combines global vacuum-energy sequestering with a non-constant BPST instanton potential whose minimum sits at V(0) = 0. Proves numerically that once φ(t) rolls to 0 in the future ($`T \gg t_{\mathrm{roll}}`$), both $`\langle\rho_m\rangle_T`$ and $`\langle4 V - \dot{\varphi}^2\rangle_T`$ decay as $`O(T^{-2}) \to 0`$, killing 100% of UV/EW/QCD constant shifts (0 residual), eliminating minimal sequestering's negative-sign $`-\langle\rho_m\rangle/4`$ wall, and leaving 99.99% of today's positive $`V(\varphi(t_0)) > 0`$ intact with $`\Omega_\varphi(1100) \sim 1.2 \times 10^{-9}`$ | With bare unfixed minimal Pati-Salam $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ and $`M_{\mathrm{Pl},\mathrm{full}}`$: $`\Lambda_{\mathrm{inst}}^4 = 1.58 \times 10^{-47}\,\mathrm{GeV}^4`$, hitting $`\Omega_\varphi(0) = 0.671\text{–}0.681`$, $`\Omega_\varphi(1100) = 1.23 \times 10^{-9}`$ ($`7.3 \times 10^6\times`$ below Planck < 0.009), w(0) = -0.990 at $`f = 2 M_{\mathrm{Pl},\mathrm{red}}`$ (1.3σ from Planck) and $`(w_0, w_a) = (-0.814, -0.301)`$ at $`f = 0.5 M_{\mathrm{Pl},\mathrm{red}}`$ (inside DESI 2024 thawing band). By T = 100 t₀, $`\vert offset\vert / V_0 = 5.7\text{–}6.7 \times 10^{-5}`$ (99.993%–99.994% survival) | **MAJOR MECHANISM CLOSURE WITH TWO HARD OBSTACLES** (1. Strict Weak Gravity Conjecture $`f \le M_{\mathrm{Pl},\mathrm{red}} / S_{\mathrm{BPST}} = 3.53 \times 10^{-3} M_{\mathrm{Pl},\mathrm{red}}`$ gives $`m_\varphi / H_0 = 406.4`$, failing dark energy at generic angles ($`\langle w\rangle = -0.0026`$) and demanding 10⁻¹¹⁶ hilltop tuning unless $`f_{\mathrm{eff}} \sim M_{\mathrm{Pl},\mathrm{red}}`$ is lifted by $`K = 7\text{–}10`$ clockwork alignment, which faces sharpened-WGC caveats. 2. Exponential $`e^{2\pi} = 535.5\times`$ sensitivity per ±1 in $`\alpha_{\mathrm{GUT}}^{-1}`$ and prefactor choice $`M_{\mathrm{Pl},\mathrm{full}}`$ vs $`M_{\mathrm{Pl},\mathrm{red}}`$) |
| **1B. Local Two-4-Form Kaloper-Padilla Sequestering (PRL 116, 051302)** | Local $`F_4 + \tilde{F}_4`$ action enforces $`\partial_\mu \Lambda = \partial_\mu \kappa^2 = 0`$ (w(z) = -1.000 exact), cancels $`10^{72}\,\mathrm{GeV}^4`$ UV/EW/QCD shifts with literal `0n` residual across 125 exact `BigInt` digits, and flips minimal sequestering's negative sign to positive $`\rho_{\Lambda,eff} = \Delta\Lambda_{\mathrm{flux}} - (1/4)\langle\rho_m\rangle > 0`$ | Verified exact across $`t_{\mathrm{turn}} / t_0 \in \{1, 2, 5, 10, \infty\}`$ with $`\rho_{\Lambda,eff} = +2.510 \times 10^{-47}\,\mathrm{GeV}^4`$, w = -1.000, `0n` radiative residual | **CLEAN RADIATIVE & SIGN CLOSURE** ($`\Delta\Lambda_{\mathrm{flux}}`$ remains an unselected boundary/topological flux constant ($`D_\Lambda = 146`$) unless set to 0 and paired with Mechanism 1A) |
| **1C. Unimodular Frozen-Horizon ($`N_{4,tot} = \mathrm{const}`$)** | Fixing global total 4-volume N₄,ₜₒₜ eliminates naive Sorkin $`1/\sqrt{N}_4(z)`$ tracking completely while preserving radiative shift immunity | $`N_4(0) = 6.404 \times 10^{242}`$ (`EdS` analytic error $`3.18 \times 10^{-11}`$), $`1 / (8\pi \sqrt{N}_4) = 1.572 \times 10^{-123}`$ (1.392× obs), w(z) = -1.000, $`\Omega_\Lambda(1100) = 1.715 \times 10^{-9}`$ ($`5.25 \times 10^6\times`$ below Planck < 0.009) | **OBSERVATIONALLY VIABLE WITH GLOBAL BOUNDARY CONDITION** (N₄,ₜₒₜ is fixed globally at $`D_\Lambda = 146`$, not derived dynamically) |
| **2. Non-Abelian Finite-State Quantum Links on D₄ (B²-Matched Window vs g₅² = 1.392)** | Even though D₄ shrinks relative to ℤ⁴ (0.37×–0.45×), **D₄'s strictly positive B²-matched 5D Coulomb window CONTAINS minimal Pati-Salam's g₅² = 1.392 (Δ D = 5)** across finite-state SU(2), SU(3) ($`n_r = 1`$ AND $`n_r = 2`$), and SO(10) links, generating $`M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}}`$ in L₅ = 9.20 2-loop layers while suppressing Lorentz breaking by $`4.25 \times 10^8\times`$ at $`M_{\mathrm{GUT}}`$ (0 at O(k⁴)) | $`g_{cont,c}^2(D_4, B^2)`$: SU(2) 5-state 2.616 (125-tri cluster), 14-state 2.020, 30-state 1.756; SU(3) 20-state $`n_r = 1`$ 1.924 (400-state cluster), 175-state $`n_r = 2`$ 1.425 (P₁₇₅ idemp $`4.4 \times 10^{-16}`$, $`comm = 6.7 \times 10^{-16}`$); SO(10) 209-state 1.721. Bonus discovery: SU(2) 4-state spinor ($`E_{\mathrm{gap}} = 0`$) has 0 isolated triangle singlets (odd-cycle parity), confines at all g² on ℤ³ and ℤ⁴ ($`maxEv(sq256) = 2.0 > 1.3125`$), yet stays ordered on D₄ ($`u^* = 0.3345`$) for all g² > 0 | **POSITIVE CONTAINMENT AT Δ D = 5 WITH SHARP FINITE-$`n_r`$ AND MONTE CARLO WALLS** (1. Increasing link dimension monotonically shrinks $`g_{cont,c}^2(D_4, B^2)`$ down to the exact Kogut-Susskind rotor limit: SU(2) 1.166, SU(3) 0.606, both below 1.392. 2. Δ D = 16 (g₅² = 4.455) sits outside all gapped models except SU(2) 10-state adjoint 4.619. 3. Full non-perturbative 5D lattice Monte Carlo on $`D_4 \times [0, L_5]`$ remains required to pin $`g_c^2`$ to 1%) |

---

## Part 1 Cosmological Constant Sequestering and BPST Instanton Quintessence

### Mechanism 1A Prefactor Sensitivity and Exact Coupled Friedmann + Klein-Gordon Dynamics

In the sequestered BPST instanton mechanism, local or global vacuum-energy sequestering cancels every spacetime-constant vacuum offset ($`\Lambda_{\mathrm{UV}}^4 = 6.82 \times 10^{71}`$, electroweak $`-1.20 \times 10^8`$, and QCD $`-1.94 \times 10^{-3}\,\mathrm{GeV}^4`$) with zero algebraic residual. Meanwhile, a non-constant periodic potential $`V(\varphi) = \Lambda_{\mathrm{inst}}^4 (1 - \cos(\varphi / f))`$ with V(0) = 0 is generated by M₉₆ Pati-Salam / Spin(10) BPST instantons at scale $`\Lambda_{\mathrm{inst}}^4 = M_{\mathrm{scale}}^4 \exp(-2\pi \alpha_{\mathrm{GUT}}^{-1})`$.

Because $`M_{\mathrm{Pl},\mathrm{full}}^4 / M_{\mathrm{Pl},\mathrm{red}}^4 = (8\pi)^2 = 631.655`$, shifting the prefactor from $`M_{\mathrm{Pl},\mathrm{full}}`$ to $`M_{\mathrm{Pl},\mathrm{red}}`$ shifts the required $`\alpha_{\mathrm{GUT}}^{-1}`$ by only $`\ln(631.655) / (2\pi) = 1.026286`$. At the same time, exponential sensitivity cuts both ways: shifting $`\alpha_{\mathrm{GUT}}^{-1}`$ by ±1 multiplies $`\Lambda_{\mathrm{inst}}^4`$ by $`e^{2\pi} = 535.49\times`$.

| Prefactor Scale `M_scale` | $`\alpha_{\mathrm{GUT}}^{-1}`$ Required ($`\Lambda_{\mathrm{inst}}^4 = \rho_\Lambda,obs`$) | $`\Delta(\alpha_{\mathrm{GUT}}^{-1})`$ vs $`M_{\mathrm{Pl},\mathrm{full}}`$ | $`\Lambda_{\mathrm{inst}}^4`$ at $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ (GeV⁴) | Ratio to $`\rho_\Lambda,obs`$ at 45.13 | Exact θ₀ / π at 45.13 | Ratio to $`\rho_\Lambda,obs`$ at 39.39 (5D Orbifold) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **$`M_{\mathrm{Pl},\mathrm{full}}`$ ($`1.221 \times 10^{19}\,\mathrm{GeV}`$)** | **45.056** | 0.000 | **$`1.58 \times 10^{-47}`$** | **0.629** | **0.701** | $`2.89 \times 10^{15}`$ |
| $`M_{\mathrm{Pl},\mathrm{red}} = M_{\mathrm{Pl}} / \sqrt{8\pi}`$ ($`2.435 \times 10^{18}\,\mathrm{GeV}`$) | 44.030 | −1.026 | $`2.50 \times 10^{-50}`$ | $`9.95 \times 10^{-4}`$ | none | $`4.58 \times 10^{12}`$ |
| $`\Lambda_{\mathrm{UV}} = M_{\mathrm{Pl}} / \sqrt{4 \alpha_{\mathrm{GUT}}^{-1}}`$ ($`9.087 \times 10^{17}\,\mathrm{GeV}`$) | 43.402 | −1.654 | $`4.84 \times 10^{-52}`$ | $`1.93 \times 10^{-5}`$ | none | $`8.88 \times 10^{10}`$ |
| $`M_{\mathrm{GUT}}`$ minimal Pati-Salam ($`7.943 \times 10^{15}\,\mathrm{GeV}`$) | 40.385 | −4.671 | $`2.83 \times 10^{-60}`$ | $`1.13 \times 10^{-13}`$ | none | $`5.19 \times 10^2`$ |
| $`M_{\mathrm{GUT}}`$ 5D orbifold Pati-Salam ($`1.000 \times 10^{15}\,\mathrm{GeV}`$) | 39.066 | −5.991 | $`7.10 \times 10^{-64}`$ | $`2.83 \times 10^{-17}`$ | none | 0.130 |

Two non-circular coincidences stand out immediately alongside the sensitivity caveat. First, with $`M_{\mathrm{scale}} = M_{\mathrm{Pl},\mathrm{full}}`$ and bare minimal Pati-Salam $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$, $`\Lambda_{\mathrm{inst}}^4 = 1.58 \times 10^{-47}\,\mathrm{GeV}^4`$ lands at $`0.629 \times \rho_\Lambda,obs`$, matching observed dark energy at the completely natural misalignment angle $`\theta_0 = 0.701 \pi`$. Second, with the 5D orbifold Pati-Salam coupling $`\alpha_{\mathrm{GUT}}^{-1} = 39.39`$ from [five-d-hyperbolic-d4-unification.md](five-d-hyperbolic-d4-unification.md) evaluated at its own unification scale $`M_{\mathrm{GUT}} = 1.00 \times 10^{15}\,\mathrm{GeV}`$, $`\Lambda_{\mathrm{inst}}^4`$ lands at $`0.130 \times \rho_\Lambda,obs`$ (within $`\Delta(\alpha_{\mathrm{GUT}}^{-1}) = 0.32`$ of exact matching). Conversely, pairing $`\alpha_{\mathrm{GUT}}^{-1} = 39.39`$ with $`M_{\mathrm{Pl},\mathrm{full}}`$ overshoots by +15.5 orders of magnitude, showing that the prefactor scale must be fixed by an explicit instanton zero-mode calculation.

Integrating the exact coupled Friedmann and Klein-Gordon equations via fourth-order Runge-Kutta in $`N = \ln a`$ from a = 10⁻⁴ (z = 10,000, passing matter-radiation equality $`z_{\mathrm{eq}} \approx 3{,}400`$ and CMB recombination z = 1,100 to z = 0, verified against exact Λ CDM at $`f = 10^4 M_{\mathrm{Pl},\mathrm{red}}`$ to $`6.29 \times 10^{-5}`$ and continuity equation conservation $`< 7 \times 10^{-6}`$ on every dark-energy branch) exposes a sharp physical boundary in (f, θ₀) space:

| Scenario ($`M_{\mathrm{Pl},\mathrm{full}}`$ unless noted) | $`\alpha_{\mathrm{GUT}}^{-1}`$ | $`m_\varphi / H_0`$ | $`\Omega_\varphi(0)`$ | $`\Omega_\varphi(1100)`$ | w(z = 0) | CPL w₀ (z ∈ [0,2]) | CPL wₐ (z ∈ [0,2]) | DESI Thawing Band? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Calibrated $`f = 0.1 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.50 \pi`$ (capped) | 45.26 | 7.50 | 0.0140 | $`3.38 \times 10^{-10}`$ | −0.1627 | −0.1341 | +0.3896 | `false` |
| Calibrated $`f = 0.1 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.75 \pi`$ (capped) | 45.36 | 5.48 | 0.0531 | $`3.08 \times 10^{-10}`$ | −0.1164 | +0.2211 | −1.3999 | `false` |
| Calibrated $`f = 0.3 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.50 \pi`$ (capped) | 45.28 | 2.39 | 0.1507 | $`3.08 \times 10^{-10}`$ | +0.2984 | −0.0291 | −1.6314 | `false` |
| Calibrated $`f = 0.3 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.75 \pi`$ (capped) | 45.20 | 3.04 | 0.4279 | $`8.50 \times 10^{-10}`$ | −0.0519 | −0.3537 | −1.1200 | `false` |
| Calibrated $`f = 0.3 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.90 \pi`$ | 45.12 | 3.88 | 0.6847 | $`1.58 \times 10^{-9}`$ | −0.6191 | −0.7553 | −0.4327 | `true` |
| Calibrated $`f = 0.3 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.95 \pi`$ | 45.16 | 3.47 | 0.6847 | $`1.29 \times 10^{-9}`$ | −0.9335 | −0.9564 | −0.0765 | `false` |
| Calibrated $`f = 0.5 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.50 \pi`$ (capped) | 45.11 | 2.38 | 0.3715 | $`8.50 \times 10^{-10}`$ | −0.0075 | −0.2318 | −1.2618 | `false` |
| **Calibrated $`f = 0.5 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.75 \pi`$** | 45.09 | 2.53 | **0.6847** | **$`1.64 \times 10^{-9}`$** | −0.7093 | **−0.7676** | **−0.3768** | **`true`** |
| Calibrated $`f = 0.5 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.90 \pi`$ | 45.16 | 2.09 | 0.6847 | $`1.27 \times 10^{-9}`$ | −0.9691 | −0.9747 | −0.0408 | `false` |
| **Calibrated $`f = 1.0 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.50 \pi`$** | 45.01 | 1.67 | **0.6847** | **$`1.68 \times 10^{-9}`$** | −0.7570 | **−0.7809** | **−0.3322** | **`true`** |
| Calibrated $`f = 1.0 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.67 \pi`$ | 45.11 | 1.22 | 0.6847 | $`1.34 \times 10^{-9}`$ | −0.9358 | −0.9410 | −0.0892 | `false` |
| **Calibrated $`f = 1.0 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.75 \pi`$** | **45.13** | 1.12 | **0.6847** | **$`1.28 \times 10^{-9}`$** | **−0.9684** | **−0.9708** | −0.0441 | `false` |
| Calibrated $`f = 2.0 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.50 \pi`$ | 45.05 | 0.74 | 0.6847 | $`1.30 \times 10^{-9}`$ | −0.9592 | −0.9611 | −0.0576 | `false` |
| **Calibrated $`f = 2.0 M_{\mathrm{Pl},\mathrm{red}}`$, $`\theta_0 = 0.75 \pi`$** | 45.14 | 0.55 | **0.6847** | **$`1.24 \times 10^{-9}`$** | **−0.9933** | **−0.9936** | −0.0095 | `false` |
| **Bare unfixed M₉₆ (45.13, f = 0.5, $`\theta_0 = 0.75 \pi`$)** | **45.13** | 2.27 | **0.6485** | **$`1.32 \times 10^{-9}`$** | −0.7686 | **−0.8141** | **−0.3012** | **`true`** |
| **Bare unfixed M₉₆ (45.13, f = 1.0, $`\theta_0 = 0.701 \pi`$)** | **45.13** | 1.14 | **0.6711** | **$`1.23 \times 10^{-9}`$** | **−0.9534** | **−0.9572** | −0.0649 | `false` |
| **Bare unfixed M₉₆ (45.13, f = 2.0, $`\theta_0 = 0.701 \pi`$)** | **45.13** | 0.57 | **0.6811** | **$`1.23 \times 10^{-9}`$** | **−0.9900** | **−0.9905** | −0.0141 | `false` |
| Bare $`M_{\mathrm{Pl},\mathrm{red}}`$ (44.10, f = 1.0, $`\theta_0 = 0.69 \pi`$) | 44.10 | 1.15 | 0.6710 | $`1.24 \times 10^{-9}`$ | −0.9490 | −0.9532 | −0.0710 | `false` |
| Bare 5D orbifold (39.39, $`M_{\mathrm{GUT}}^{orb}`$, f = 1.0, 0.90 π) | 39.39 | 0.52 | 0.3546 | $`3.12 \times 10^{-10}`$ | −0.9983 | −0.9986 | −0.0022 | `false` |

Two structural findings emerge directly from the exact ODE integration:

1. **Every trajectory crushes the Planck CMB bound by six orders of magnitude.** Unlike naive $`1/\sqrt{N}_4(z)`$ tracking ($`\Omega_\Lambda(1100) = 1.499`$), the cosine axion sits Hubble-frozen during radiation and early matter domination ($`\Omega_\varphi(1100) = 1.23\text{–}1.68 \times 10^{-9}`$, over $`5 \times 10^6\times`$ below Planck < 0.009).
2. **Exact sub-Planckian oscillation ceiling.** For $`f \lesssim 0.5 M_{\mathrm{Pl},\mathrm{red}}`$ at generic angles ($`\theta_0 \le \pi/2`$), increasing $`\Lambda_{\mathrm{inst}}^4`$ simultaneously raises $`m_\varphi = \Lambda_{\mathrm{inst}}^2 / f`$, triggering early oscillations when $`3 H(a_{\mathrm{osc}}) \approx m_\varphi`$ where $`\Lambda_{\mathrm{inst}}^4`$ cancels out of $`\rho_\varphi(a = 1) \propto f^2 H_0^2`$. Consequently f = 0.1 and $`f = 0.3 M_{\mathrm{Pl},\mathrm{red}}`$ cannot reach $`\Omega_\varphi(0) = 0.6847`$ at $`\theta_0 \le 0.75 \pi`$ for any $`\Lambda_{\mathrm{inst}}^4`$, requiring either $`f \in [0.5, 2.0] M_{\mathrm{Pl},\mathrm{red}}`$ or hilltop placement ($`\theta_0 \ge 0.90 \pi`$). Inside $`f \in [0.5, 2.0] M_{\mathrm{Pl},\mathrm{red}}`$, bare unfixed M₉₆ ($`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$) continuously bridges DESI 2024 thawing dark energy ($`(w_0, w_a) = (-0.814, -0.301)`$ at f = 0.5) to Planck 2018 Λ CDM (w₀ = -0.990, 1.3σ from −1.03 ± 0.03 at f = 2.0).

### Brutally Honest Weak Gravity Conjecture Sub-Planckian Audit

The axion Weak Gravity Conjecture bounds a single instanton's decay constant by $`S_{\mathrm{inst}} \cdot f \le M_{\mathrm{Pl},\mathrm{red}}`$. For the M₉₆ BPST instanton ($`S_{\mathrm{BPST}} = 2\pi \times 45.13 = 283.560`$), this caps a single unaligned axion at:

$$f_{\text{WGC}} = \frac{M_{\text{Pl,red}}}{S_{\text{BPST}}} = 3.5266 \times 10^{-3} M_{\text{Pl,red}}$$

Direct exact integration exposes the full severity of this bound:

- **Generic misalignment ($`\theta_0 = \pi / 2`$) fails completely.** At $`f = f_{\mathrm{WGC}}`$, $`m_\varphi / H_0 = 406.40`$, so the field begins oscillating during matter domination long before today, diluting to $`\Omega_\varphi(0) = 1.830 \times 10^{-5}`$ with time-averaged $`\langle w(0)\rangle = -0.0026`$ (cold dark matter, not dark energy).
- **Hilltop tuning at $`f = f_{\mathrm{WGC}}`$ is exponentially severe.** Integrating the exact Riccati tachyonic growth equation on the flat Λ CDM background ($`m_{\mathrm{hilltop}} / H_0 = 287.48`$) yields $`\ln(\delta_{\mathrm{today}} / \delta_0) = 266.59`$, requiring $`log_{10}(\pi - \theta_0) \le -116.28`$ to hold w(0) < -0.95. That trades the 10¹²⁰ CC tuning for a 10¹¹⁶ initial-angle tuning.
- **Lifting $`f_{\mathrm{eff}} \sim M_{\mathrm{Pl},\mathrm{red}}`$ requires alignment or clockwork.** Unaligned N-flation ($`f_{\mathrm{eff}} = \sqrt{N} f_{\mathrm{WGC}}`$) requires N = 80,407 axions. By contrast, a warped-throat clockwork chain ($`f_{\mathrm{eff}} = q^{K - 1} f_{\mathrm{WGC}}`$) lifts $`f_{\mathrm{WGC}}`$ to $`M_{\mathrm{Pl},\mathrm{red}}`$ in just K = 7 sites at charge q = 3 (3⁵ = 243 at K = 6 matching Δ D = 5 steps 0–5, 3⁶ = 729 at K = 7) or K = 10 sites at q = 2 (2⁹ = 512). Honest caveat: the sublattice and sharpened WGC still restrict clockwork and Kim-Nilles-Peloso alignment against higher instanton harmonics, leaving super-WGC $`f_{\mathrm{eff}} \sim 0.5\text{–}1.0 M_{\mathrm{Pl},\mathrm{red}}`$ as an open quantum-gravity requirement.

### Exact Numerical Proof of the Global Sequestering $`\langle V(\varphi)\rangle \to 0`$ Future-Integral Theorem

In global Kaloper-Padilla sequestering, the effective constant CC offset is $`\rho_{\Lambda,\mathrm{const}}(T) = \Lambda_{\mathrm{bare}} + \rho_{\mathrm{vac}} = -(1/4) \langle\rho_m\rangle_T - (1/4) \langle4 V(\varphi) - \dot{\varphi}^2\rangle_T`$. Constant radiative shifts (10⁷², 10⁸, $`10^{-3}\,\mathrm{GeV}^4`$) cancel identically (0 residual). If φ sits forever on a constant plateau, global sequestering subtracts V(φ₀) right back out. However, because $`V(\varphi) = \Lambda_{\mathrm{inst}}^4 (1 - \cos(\varphi / f))`$ has its true global minimum at V(0) = 0, once φ(t) exits cosmic acceleration at `t_roll` and oscillates harmonically around φ = 0, the virial identity $`\langle\dot{\varphi}^2\rangle = 2 \langle V\rangle`$ makes $`4 V - \dot{\varphi}^2 \to 2 V \approx \rho_\varphi \propto a^{-3}`$, so the spacetime-averaged offset decays strictly as $`O(T^{-2}) \to 0`$ while $`a(t)^3 \propto t^2`$ grows.

Integrating the exact coupled Friedmann, Klein-Gordon, and rescaled 4-volume ODEs ($`dR_X / d\tau = X - 3 E R_X`$, zero overflow up to `a ~ 7,000`) from t = 0 to T = 100 t₀ verifies this theorem across all four decay constants:

| $`f / M_{\mathrm{Pl},\mathrm{red}}`$ (at θ₀) | T / t₀ | `a(T)` | θ(T) (rad) | $`\langle\rho_m\rangle_T / V_0`$ | $`\langle V(\varphi)\rangle_T / V_0`$ | $`\langle4 V - \dot{\varphi}^2\rangle_T / (4 V_0)`$ | Total $`\vert offset\vert / V_0`$ | Surviving Positive V(t₀) Today |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.3 (0.95 π) | 1 | 1.00 | 2.562 | 1.69 | 1.04 | 1.04 | 1.46 | 0.000% |
| 0.3 (0.95 π) | 5 | 4.19 | 0.118 | $`2.16 \times 10^{-2}`$ | $`4.36 \times 10^{-2}`$ | $`2.38 \times 10^{-2}`$ | $`2.92 \times 10^{-2}`$ | 97.084% |
| 0.3 (0.95 π) | 20 | 11.14 | −0.055 | $`1.06 \times 10^{-3}`$ | $`2.45 \times 10^{-3}`$ | $`1.28 \times 10^{-3}`$ | $`1.55 \times 10^{-3}`$ | 99.845% |
| 0.3 (0.95 π) | **100** | 33.02 | −0.012 | $`3.99 \times 10^{-5}`$ | $`9.35 \times 10^{-5}`$ | $`4.69 \times 10^{-5}`$ | **$`5.69 \times 10^{-5}`$** | **99.994%** |
| 0.5 (0.75 π) | 1 | 1.00 | 1.665 | 1.92 | 1.23 | 1.17 | 1.65 | 0.000% |
| 0.5 (0.75 π) | 5 | 3.63 | −0.187 | $`3.58 \times 10^{-2}`$ | $`3.91 \times 10^{-2}`$ | $`1.94 \times 10^{-2}`$ | $`2.83 \times 10^{-2}`$ | 97.169% |
| 0.5 (0.75 π) | **100** | 27.63 | 0.011 | $`7.68 \times 10^{-5}`$ | $`9.43 \times 10^{-5}`$ | $`4.72 \times 10^{-5}`$ | **$`6.64 \times 10^{-5}`$** | **99.993%** |
| 1.0 (0.70 π) | 2 | 2.24 | 1.634 | $`2.00 \times 10^{-1}`$ | $`8.42 \times 10^{-1}`$ | $`8.15 \times 10^{-1}`$ | $`8.65 \times 10^{-1}`$ | 13.494% |
| 1.0 (0.70 π) | 5 | 8.10 | −0.116 | $`4.01 \times 10^{-3}`$ | $`8.51 \times 10^{-2}`$ | $`4.09 \times 10^{-2}`$ | $`4.19 \times 10^{-2}`$ | 95.806% |
| 1.0 (0.70 π) | 20 | 24.28 | 0.072 | $`1.07 \times 10^{-4}`$ | $`3.13 \times 10^{-3}`$ | $`1.55 \times 10^{-3}`$ | $`1.57 \times 10^{-3}`$ | 99.843% |
| 1.0 (0.70 π) | **100** | 73.93 | 0.013 | $`3.55 \times 10^{-6}`$ | $`1.13 \times 10^{-4}`$ | $`5.74 \times 10^{-5}`$ | **$`5.82 \times 10^{-5}`$** | **99.994%** |
| 2.0 (0.70 π) | 5 | 20.72 | 1.710 | $`5.44 \times 10^{-4}`$ | $`7.70 \times 10^{-1}`$ | $`7.60 \times 10^{-1}`$ | $`7.61 \times 10^{-1}`$ | 23.940% |
| 2.0 (0.70 π) | 10 | 337.42 | 0.895 | $`1.65 \times 10^{-7}`$ | $`3.06 \times 10^{-1}`$ | $`2.88 \times 10^{-1}`$ | $`2.88 \times 10^{-1}`$ | 71.164% |
| 2.0 (0.70 π) | 20 | `1710.85` | −0.072 | $`5.06 \times 10^{-10}`$ | $`9.48 \times 10^{-3}`$ | $`5.55 \times 10^{-3}`$ | $`5.55 \times 10^{-3}`$ | 99.445% |
| 2.0 (0.70 π) | **100** | `6904.65` | −0.015 | $`4.62 \times 10^{-12}`$ | $`1.31 \times 10^{-4}`$ | $`6.70 \times 10^{-5}`$ | **$`6.70 \times 10^{-5}`$** | **99.993%** |

Between T = 50 t₀ and T = 100 t₀, the offset drops by 4.05×–4.79× (matching exact O(T⁻²) scaling). Notice also the sharp dynamical condition: if the universe turned around too early ($`T \lesssim t_{\mathrm{roll}}`$, such as T = 5 t₀ at f = 2.0), global sequestering would still cancel 76% of V(φ₀). Whenever $`T \gg t_{\mathrm{roll}}`$, global sequestering simultaneously cancels 100% of constant UV/EW/QCD shifts, drives minimal sequestering's negative $`-\langle\rho_m\rangle / 4`$ wall below 10⁻⁴ V₀ (and in fact that tiny negative residual $`-6 \times 10^{-5} V_0`$ naturally triggers a finite future turnaround at $`T_{\mathrm{turn}} \sim 100 t_0`$, keeping total V₄ finite), and preserves > 99.99% of today's positive BPST instanton dark energy.

### Mechanisms 1B and 1C Exact Local Two-4-Form Sequestering and Frozen-Horizon Unimodular Check

1. **Mechanism 1B (Local Two-4-Form Kaloper-Padilla Sequestering, PRL 116, 051302 (2016)).** Varying A₃ and $`\tilde{A}_3`$ in $`S = \int \sqrt{}-g [(\kappa^2/2) R - \Lambda - \rho_{\mathrm{vac}} - \mathcal{L}_m] + \int \sigma(\Lambda / \mu^4) F_4 + \int \tilde{\sigma}(\kappa^2 / M^4) \tilde{F}_4`$ fixes $`\partial_\mu \Lambda = \partial_\mu \kappa^2 = 0`$ (w(z) = -1.000 identically) and sets $`\rho_{\Lambda,eff} = \Delta\Lambda_{\mathrm{flux}} - (1/4) \langle\rho_m\rangle`$ where $`\Delta\Lambda_{\mathrm{flux}} = (\kappa^2 / 4) \langle R\rangle`$ is fixed by the 4-form flux ratio $`\int \tilde{F}_4 / \int F_4`$. Across turnaround ratios $`t_{\mathrm{turn}} / t_0 \in \{1, 2, 5, 10, \infty\}`$ ($`\langle\rho_m\rangle = 2.11 \times 10^{-47}`$ down to $`0\,\mathrm{GeV}^4`$), exact 125-digit `BigInt` verification proves literal `0n` residual across $`10^{72}\,\mathrm{GeV}^4`$ UV, $`-1.20 \times 10^8\,\mathrm{GeV}^4`$ EW, and $`-1.94 \times 10^{-3}\,\mathrm{GeV}^4`$ QCD shifts while yielding strictly positive $`\rho_{\Lambda,eff} = +2.510 \times 10^{-47}\,\mathrm{GeV}^4`$ for $`\Delta\Lambda_{\mathrm{flux}} = 3.038 \times 10^{-47}`$ down to $`2.510 \times 10^{-47}\,\mathrm{GeV}^4`$. Honest caveat: $`\Delta\Lambda_{\mathrm{flux}}`$ itself is a boundary flux constant (M₆₄₀ landscape / $`D_\Lambda = 146`$) rather than dynamically derived unless set to zero and paired with Mechanism 1A.
2. **Mechanism 1C (Unimodular Frozen-Horizon $`N_{4,tot} = \mathrm{const}`$).** Fixing global total 4-volume $`N_{4,tot} = N_4(0) = 6.4040 \times 10^{242}`$ (verified against the exact Einstein-de Sitter past-lightcone analytic formula $`(3\pi / 55) t^4`$ to $`3.18 \times 10^{-11}`$) produces w(z) = -1.000, $`1 / (8\pi \sqrt{N}_4(0)) = 1.5723 \times 10^{-123}`$ (1.392× observed $`1.130 \times 10^{-123}`$), and $`\Omega_\Lambda(z = 1100) = 1.232 \times 10^{-9}`$ calibrated or $`1.715 \times 10^{-9}`$ raw ($`5.25 \times 10^6\times`$ below Planck < 0.009), while honestly leaving N₄,ₜₒₜ ($`D_\Lambda = 146`$ in {3,3,3,4,3}) as a global boundary condition.

---

## Part 2 Non-Abelian Finite-State Quantum Links on D₄ Physical Window Audit

### Exact Algebra Certification of Higher Non-Abelian Quantum-Link Representations

Beyond the U(1) S = 1, SU(2) 4- and 5-state, and SU(3) 20-state representations verified previously, the laboratory constructs and verifies four higher non-Abelian finite-state representations directly from first principles:

1. **SU(2) SO(5) 10-state adjoint ($`\Lambda^2 \mathbb{R}^5 = (3, 1) \oplus (1, 3) \oplus (2, 2)`$):** $`\max commErr = 1.1 \times 10^{-16}`$, $`\max linkErr < 10^{-13}`$, symmetric electric Casimir $`(1/2)(E_L^2 + E_R^2) = \{3/4 (\times4), 1 (\times6)\}`$ with electric gap Δ = 1/4.
2. **SU(2) SO(5) 14-state symmetric traceless ($`Sym^2_0 \mathbb{R}^5 = (1, 1) \oplus (2, 2) \oplus (3, 3)`$):** $`\max commErr = 2.2 \times 10^{-16}`$, `||E_L² − E_R²|| < 10⁻¹³`, electric spectrum $`\{0 (\times1), 3/4 (\times4), 2 (\times9)\}`$, matching the exact $`(k + 1) \times (k + 1)`$ $`\mathrm{SO}(3)_{\mathrm{diag}}`$-invariant tridiagonal tower $`\langle\ell + 1 | \mathrm{Tr}(U_{\mathrm{coh}}) + h.c. | \ell\rangle = (2/k) \sqrt{(k - \ell)(k + \ell + 3)}`$ (k = 2) to $`6.66 \times 10^{-16}`$.
3. **SU(3) SU(6) 175-state $`n_r = 2`$ rectangular 3 × 2 rishon (V(2 ω₃)):** Constructed directly on Sym²(20) ($`\dim = 210 = 175 \oplus 35`$) via the exact rational Casimir projector $`P_{175} = (S_{\mathrm{swap}} + 3 I) / 6`$ (`||P₁₇₅² − P₁₇₅|| = 4.4 × 10⁻¹⁶`, $`\mathrm{Tr}(P_{175}) = 175.000000`$), verifying $`\max \mathrm{SU}(3) commErr = 6.7 \times 10^{-16}`$, $`\max linkErr = 5.6 \times 10^{-16}`$, `||E_L² − E_R²|| = 1.8 × 10⁻¹⁵`, exact 10-irrep branching $`3\times(1,1) + 2\times(3,\bar{3}) + 2\times(\bar{3},3) + (6,\bar{6}) + (\bar{6},6) + (8,8) = 175`$ with exact Casimir multiplicities $`\{0: 3, 4/3: 36, 3: 64, 10/3: 72\}`$, exact $`u_{\mathrm{max}} = 1.000000`$, and 175 × 175 Lanczos vs exact 10 × 10 $`\mathrm{SU}(3)_{\mathrm{diag}}`$-singlet response agreement $`2.2 \times 10^{-15}`$. Note on SU(6) dimensions: the rectangular 3 × 2 $`n_r = 2`$ rishon representation has exact Weyl dimension 175, whereas $`V(\omega_1 + \omega_5)`$ ($`\dim = 35`$) is the SU(6) adjoint and V(2 ω₂) ($`\dim = 105`$) has 4 boxes ($`4 mod 3 \neq 0`$, carrying nonzero baryon charge with no (1, 1) electric vacuum).
4. **Spin(10) / SO(10) minimal link hierarchy:** Explicit 20 × 20 SO(20) vector $`(10, 1) \oplus (1, 10)`$ (commErr = 0.0, linkErr = 0.0, constant $`E_L^2 + E_R^2 = 9/2`$, zero electric gap), 190-state SO(20) adjoint $`(45, 1) \oplus (1, 45) \oplus (10, 10)`$, 209-state SO(20) $`Sym^2_0(\mathbb{R}^{20}) = (1, 1) \oplus (10, 10) \oplus (54, 1) \oplus (1, 54)`$ (gapped with (1, 1) vacuum and $`\Delta = C_2(10) = 9/2`$ in GUT normalization $`\mathrm{Tr}(T^A T^B) = 1`$), 512-state Spin(20) chiral spinor $`(16, 16) \oplus (\overline{16}, \overline{16})`$ (minimal faithful Spin(10) link, zero gap), versus $`C(20, 10) = 184{,}756`$ for SU(20) $`n_r = 1`$ rishons.

Exact $`c_B`$-invariance of $`g_{cont,c}^2(D_4)`$ across $`c_E c_B = 3`$ ($`c_B \in \{0.25, 0.5, 1.0, 2.0\}`$) holds to 0.00 error across all new SU(2), SU(3), and SO(10) representations.

### Exact SU(2) SO(5) 4-State Spinor Gauss-Law and Cluster Discovery

Because the 4-state SO(5) spinor $`(2, 1) \oplus (1, 2)`$ satisfies $`E_L^2 + E_R^2 = (3/4) I_4`$ identically, 1 / g² factors completely out of the purely magnetic Hamiltonian and the phase is 100% independent of g². Exact Gauss-law projection (Gₓ² = 0) and sparse-Lanczos multi-link cluster MF reveal an unexpected lattice-topology split:

- **Gauss-law odd-cycle parity:** An isolated 3-link triangle ($`\dim = 64`$) carries 3 spin-1/2 rishons and therefore has **0 pure-gauge Gauss-law singlets** (whereas the full D₄ lattice has even coordination 24 at every site, admitting exponentially many Gauss-law singlets). An isolated 4-link square ($`\dim = 256`$) has **exact 2 Gauss-law singlets** (`(L,R,L,R)` and `(R,L,R,L)`), which $`\mathrm{Tr}(U_{\mathrm{square}}) + h.c.`$ flips non-trivially.
- **Exact multi-link confining vs ordered split:** On the 256-state square cluster, the unpolarized plaquette-singlet resonance reaches $`maxEv(sq256) = 2.0000`$, beating the polarized coherent energy on both ℤ³ (nₚ = 4) and ℤ⁴ (nₚ = 6, polarized energy −1.3125), driving **u* = 0 (confining plaquette-singlet phase at ALL couplings g² > 0)** ($`\max(u_{\mathrm{out}} - u) = -0.0353 < 0`$). On D₃ (64-state triangle, nₚ = 4), $`\max(u_{\mathrm{out}} - u) = -0.0036 < 0`$ is also confining. By contrast, on **`4 + 1D` D₄ (64-state triangle, nₚ = 8, $`maxEv(tri64) = 1.4142`$)**, the 8 triangles per link beat the 3-link singlet resonance decisively ($`\max(u_{\mathrm{out}} - u) = +0.0425 > 0`$, $`u^* = 0.3345`$ out of $`u_{\mathrm{max}} = 0.3536`$), keeping the 4-state spinor in an ordered `4 + 1D` Coulomb phase for all g² > 0 in single-triangle cluster MF.

### Complete D₄ vs ℤ⁴ B²-Matched 5D Coulomb Window Table

In 5D D-theory ($`1 / g_4^2 = L_5 / g_5^2`$), minimal Pati-Salam unification ($`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$) requires $`g_5^2 = 1.3922`$ at $`L_5 = \Delta D = 5`$ and $`g_5^2 = 4.4552`$ at $`L_5 = \Delta D = 16`$, while 5D orbifold Pati-Salam ($`\alpha_{\mathrm{GUT}}^{-1} = 39.39`$) requires $`g_5^2 = 1.5951`$ at Δ D = 5. Evaluating every finite-state representation and its exact Kogut-Susskind rotor limit yields:

| Finite-State Quantum Link Model | Link Dim | D₄ Raw $`g_c^2`$ | D₄ B² $`g_c^2`$ | ℤ⁴ B² $`g_c^2`$ | $`D_4 / \mathbb{Z}^4`$ (B²) | Holds 1.392 (Δ D=5)? | Holds 1.595 (Orb)? | Holds 4.455 (Δ D=16)? | Max L₅ (2L $`\Lambda_{\mathrm{QCD}}`$) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| U(1) S = 1 Qutrit | 3 | 0.687 | 1.155 | 3.039 | 0.380 | `false` | `false` | `false` | n/a |
| U(1) S = 2 Link | 5 | 0.705 | 0.956 | 2.424 | 0.394 | `false` | `false` | `false` | n/a |
| U(1) S = 3 Link | 7 | 0.710 | 0.882 | 2.191 | 0.402 | `false` | `false` | `false` | n/a |
| U(1) Kogut-Susskind Rotor (S = 24) | 49 | 0.738 | 0.738 | 1.742 | 0.424 | `false` | `false` | `false` | n/a |
| SU(2) SO(5) 4-State Spinor (64-tri vs 256-sq) | 4 | ∞ | ∞ | 0.000 | ∞ | `true` | `true` | `true` | ∞ |
| SU(2) SO(5) 5-State Vector (single-link) | 5 | 0.943 | **2.667** | 7.019 | 0.380 | **`true`** | **`true`** | `false` | 11.75 |
| **SU(2) SO(5) 5-State Vector (125-tri vs 625-sq cluster)** | 5 | 0.925 | **2.616** | 5.899 | 0.444 | **`true`** | **`true`** | `false` | **11.53** |
| SU(2) SO(5) 10-State Adjoint (Δ = 1/4) | 10 | n/a | **4.619** | 12.157 | 0.380 | **`true`** | **`true`** | **`true`** | 20.35 |
| SU(2) SO(5) 14-State Sym²₀ (k = 2) | 14 | n/a | **2.020** | 5.166 | 0.391 | **`true`** | **`true`** | `false` | 8.90 |
| SU(2) SO(5) 30-State Sym³₀ (k = 3) | 30 | n/a | **1.756** | 4.400 | 0.399 | **`true`** | **`true`** | `false` | 7.74 |
| SU(2) Kogut-Susskind Rotor Limit (k = 30) | 10,416 | 1.166 | 1.166 | 2.655 | 0.439 | **`false`** | **`false`** | `false` | 5.14 |
| SU(3) SU(6) 20-State $`n_r = 1`$ Rishon (single-link) | 20 | 0.689 | **1.949** | 5.324 | 0.366 | **`true`** | **`true`** | `false` | 12.88 |
| **SU(3) SU(6) 20-State $`n_r = 1`$ Rishon (400-state cluster)** | 20 | 0.680 | **1.924** | 5.104 | 0.377 | **`true`** | **`true`** | `false` | **12.72** |
| SU(3) SU(6) 35-State Adjoint $`V(\omega_1 + \omega_5)`$ | 35 | n/a | **2.449** | 6.447 | 0.380 | **`true`** | **`true`** | `false` | 16.19 |
| **SU(3) SU(6) 175-State $`n_r = 2`$ Rishon V(2 ω₃)** | 175 | 1.425 | **1.425** | 3.793 | 0.376 | **`true`** | `false` | `false` | **9.41** |
| SU(3) Kogut-Susskind Peter-Weyl Limit (p + q ≤ 8) | 45 | 0.606 | 0.606 | 1.357 | 0.446 | **`false`** | **`false`** | `false` | 4.00 |
| **SO(10) SO(20) 209-State $`Sym^2_0(\mathbb{R}^{20})`$ (GUT norm)** | 209 | 0.154 | **1.721** | 4.531 | 0.380 | **`true`** | **`true`** | `false` | n/a |

### Physical Unified Matching, 2-Loop $`\Lambda_{\mathrm{QCD}}`$ Layers, and Exact O(k⁶) SO(4) Isotropy Advantage

| Coupling Benchmark | g₅² | SU(2) 2-Loop L₅ ($`M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}}`$) | SU(3) 2-Loop L₅ ($`M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}}`$) | Inside SU(2) 5-State Cluster? | Inside SU(3) 20-State Cluster? | Inside SU(3) 175-State $`n_r = 2`$? | Inside SO(10) 209-State? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Weak benchmark | 0.500 | 2.20 | 3.30 | `true` | `true` | `true` | `true` |
| Weak benchmark | 0.800 | 3.52 | 5.29 | `true` | `true` | `true` | `true` |
| Unit benchmark | 1.000 | 4.41 | 6.61 | `true` | `true` | `true` | `true` |
| **Minimal Pati-Salam at Δ D = 5 ($`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$)** | **1.392** | **6.13** | **9.20** | **`true`** | **`true`** | **`true`** | **`true`** |
| 5D Orbifold Pati-Salam at Δ D = 5 ($`\alpha_{\mathrm{GUT}}^{-1} = 39.39`$) | 1.595 | 7.03 | 10.54 | `true` | `true` | `false` | `true` |
| Minimal Pati-Salam at Δ D = 16 ($`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$) | 4.455 | 19.63 | 29.44 | `false` | `false` | `false` | `false` |

Inside this exact same 5D Coulomb window, direct summation over the 24 unit roots of D₄ versus the 8 axes of ℤ⁴ quantifies the exact SO(4) rotational-symmetry reason for choosing D₄:

- **D₄ fourth-moment isotropy:** $`M_4(axial) = M_4(face) = M_4(body) = 0.5000`$, giving exact O(k⁴) rotational anisotropy $`2.22 \times 10^{-16}`$ (identically 0). The leading lattice dispersion anisotropy enters only at O(k⁶) with coefficient $`1 / 2880 = 3.472 \times 10^{-4} (a k)^4`$.
- **ℤ⁴ fourth-moment breaking:** $`M_4(axial) = 1.0000`$ versus $`M_4(body) = 0.2500`$, generating O(k⁴) speed-of-light anisotropy $`(1 - 0.25) / 12 = 1 / 16 = 0.0625 (a k)^2`$.
- **Suppression factor:** At $`M_{\mathrm{GUT}} = 7.943 \times 10^{15}\,\mathrm{GeV}`$, D₄ suppresses rotational and Lorentz symmetry breaking relative to ℤ⁴ by **$`4.25 \times 10^8\times`$**, and at 100 TeV by **$`2.68 \times 10^{30}\times`$**.

### Brutally Honest Remaining Walls on Part 2

1. **Finite-$`n_r`$ boost versus Kogut-Susskind $`n_r \to \infty`$ shrink.** Raising the link Hilbert space (U(1): $`S = 1 \to 2 \to 3 \to 24`$; SU(2): $`5 \to 14 \to 30 \to KS`$; SU(3): $`20 \to 175 \to KS`$) monotonically **decreases** $`g_{cont,c}^2(D_4, B^2)`$ rather than increasing it. Finite-spin B²-matching ($`U_{\mathrm{coh}} = U / u_{\mathrm{max}}`$) enhances the vacuum-to-first-excited operator norm above unity ($`U_{\mathrm{coh}}^{\dagger} U_{\mathrm{coh}} |0\rangle = u_{\mathrm{max}}^{-2} |0\rangle`$), widening the B²-matched window for minimal finite-state links (SU(3) $`n_r = 1`$: 1.924, $`n_r = 2`$: 1.425) above 1.392, whereas in the exact Kogut-Susskind continuum-link limit (SU(2): 1.166, SU(3): 0.606) or raw vacuum-unitary normalization (SU(3) $`n_r = 1`$: 0.680), $`g_c^2(D_4)`$ drops below 1.392 (still strictly positive and cleanly holding $`g_5^2 = 0.50\text{–}1.0`$ for SU(2) and g₅² = 0.50 for SU(3)).
2. **Δ D = 16 (g₅² = 4.455) lies outside the gapped window.** Except for the SU(2) 10-state adjoint (4.619) and zero-gap 4-state spinor, g₅² = 4.455 sits far in the strong-coupling confined phase of D₄. Matching Δ D = 16 in D-theory therefore requires weak g₅² ≤ 1.4 with a correspondingly smaller effective 4D coupling or a warped bulk gauge kinetic function rather than flat L₅ = 16 layers at g₅² = 4.455.
3. **Full 5D lattice Monte Carlo on $`D_4 \times [0, L_5]`$ remains mandatory.** Exact multi-link clusters ($`\dim = 64, 125, 256, 400, 625`$) prove $`g_{cont,c}^2(D_4) > 0`$, uncover the 4-state spinor D₄ vs ℤ⁴ split, and show containment of g₅² = 1.392 for finite-state non-Abelian links, yet full non-perturbative 5D Monte Carlo on $`D_4 \times [0, L_5]`$ is still required to pin down the exact critical coupling to 1% beyond cluster mean field.
