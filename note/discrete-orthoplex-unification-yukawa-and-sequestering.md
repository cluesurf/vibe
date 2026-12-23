# Discrete Orthoplex Gauge Unification Quantized Bulk-Mass Yukawas and Kaloper-Padilla Vacuum Sequestering

This note records a strictly deterministic numerical audit of zero-continuous-parameter discrete mechanisms for Standard Model gauge unification, fermion flavor hierarchies, and cosmological-constant radiative stability on the warped $`\{3, 3, 3, 4, 3\}`$ hyperbolic orthoplex geometry:

1. Exact two-loop Machacek-Vaughn gauge-coupling renormalization from PDG 2024 electroweak inputs at $`M_Z = 91.188\ \mathrm{GeV}`$ across zero-continuous-parameter integer-depth Kaluza-Klein thresholds $`M_{\mathrm{IR}}(L_5) = k_{\mathrm{UV}} w^{L_5}`$ ($`L_5 \in \{32, \dots, 40\}`$, $`k_{\mathrm{UV}} = 0.231 M_{\mathrm{Pl,red}} = 5.6256 \times 10^{17}\ \mathrm{GeV}`$, $`w = \varphi^{-2} = (3 - \sqrt{5}) / 2`$), paired with an untuned ultraviolet geometric boundary audit against Super-Kamiokande dimension-6 proton lifetime bounds.
2. Exact combinatorial chain complex, Hodge-Laplacians $`L_0 \dots L_4`$, and signed Dirac-Kahler operator $`D_{\mathrm{orth}} = d + d^\dagger`$ on the regular 5-orthoplex boundary $`\partial\beta_5 = \{3, 3, 3, 4\} \cong S^4`$, mapped with zero continuous parameters ($`k_{\mathrm{continuous}} = 0`$, with 19 discrete integer level and seesaw-depth assignments fitted deterministically across three normalization rules) onto warped bulk-localization exponents at $`L_{\mathrm{EW}} = 38`$ ($`M_{\mathrm{Pl,red}} w^{38} = 318.8\ \mathrm{GeV}`$) and audited against all 18 PDG 2024 and NuFIT 6.0 flavor observables.
3. Exact discrete global Kaloper-Padilla vacuum-energy sequestering on a 32-epoch positive-volume discrete closed spacetime history verified in arbitrary-precision rational arithmetic across 120 orders of magnitude of radiative vacuum-energy injections (with any added radiatively stable flux constant $`\Delta\Lambda_{\mathrm{flux}}`$ from local two-4-form sequestering obeying the identical algebraic cancellation), paired with a strict anti-numerology audit of $`(M_{\mathrm{Pl,red}} w^{2 L_{\mathrm{EW}}})^4`$ scaling.

All computations are strictly deterministic (zero pseudorandom generators) and reside in `code/physics/discrete-orthoplex-unification-yukawa-and-sequestering-lab.ts`, verified by `test/verify/discrete-orthoplex-unification-yukawa-and-sequestering-lab.ts` (16/16 assertions passing, 0 strict TypeScript errors, $`1.62 s`$ runtime).

---

## 1. Two-Loop Gauge Unification Across Integer-Depth Warped Thresholds

### 1.1 Renormalization Engine Checks and Minimal Standard Model Control

Using PDG 2024 $`\overline{\mathrm{MS}}`$ electroweak inputs at $`M_Z = 91.188\ \mathrm{GeV}`$ ($`\hat{\alpha}^{-1}(M_Z) = 127.930 \pm 0.008`$, $`\sin^2\hat{\theta}_W(M_Z) = 0.23129 \pm 0.00004`$, $`\alpha_s(M_Z) = 0.1180 \pm 0.0009`$, hypercharge normalization $`k_1 = 5/3`$), the coupled two-loop Machacek-Vaughn gauge and one-loop $`(y_t, y_b, y_\tau)`$ Yukawa integrator with two-loop top-quark threshold matching at $`m_t(m_t) = 162.5\ \mathrm{GeV}`$ satisfies:

- Exact 6-flavor Standard Model one-loop and two-loop beta-matrix verification error: $`6.22 \times 10^{-15}`$.
- Fourth-order Runge-Kutta step convergence between 64 and 128 steps per decade integrated from $`M_Z`$ to $`10^{17}\ \mathrm{GeV}`$: $`3.06 \times 10^{-13}`$ (strictly below $`10^{-10}`$).
- Downward two-loop renormalization round-trip error on $`\alpha_s(M_Z)`$ from $`M_{\mathrm{GUT}}`$ back to $`M_Z`$: $`8.57 \times 10^{-9}`$.

The Minimal Standard Model negative control confirms non-unification quantitatively:

- Pairwise crossings occur at $`M_{12} = 1.031 \times 10^{13}\ \mathrm{GeV}`$, $`M_{13} = 1.686 \times 10^{14}\ \mathrm{GeV}`$, and $`M_{23} = 3.037 \times 10^{16}\ \mathrm{GeV}`$, spanning $`3.469`$ orders of magnitude.
- Minimum triple-unification residual $`\Delta_{\mathrm{unif}} = \min_\mu \max_{i,j} |\alpha_i^{-1}(\mu) - \alpha_j^{-1}(\mu)|`$ is $`3.2286`$ at $`\mu = 1.686 \times 10^{14}\ \mathrm{GeV}`$ ($`\bar{\alpha}^{-1} = 41.51`$), where the conservative dimension-6 proton lifetime formula gives $`\tau_p = 2.34 \times 10^{28}\ \mathrm{yr}`$ (excluded by six orders of magnitude against Super-Kamiokande $`2.4 \times 10^{34}\ \mathrm{yr}`$).
- Imposing exact triple unification $`g_1 = g_2 = g_3`$ predicts $`\sin^2\hat{\theta}_W(M_Z) = 0.21044`$ at the forced triple-unification scale $`M_{\mathrm{GUT}} = 4.151 \times 10^{14}\ \mathrm{GeV}`$ ($`\alpha_{\mathrm{GUT}}^{-1} = 41.445`$), missing PDG 2024 by $`-79.8\sigma`$ when propagating PDG $`\alpha_s(M_Z)`$ and $`\hat{\alpha}^{-1}(M_Z)`$ uncertainties ($`\sigma_{\mathrm{prop}} = 0.00026`$) and by $`-521.2\sigma`$ against the bare experimental uncertainty ($`0.00004`$). Evaluated at that forced triple-unification scale $`M_{\mathrm{GUT}} = 4.151 \times 10^{14}\ \mathrm{GeV}`$ ($`\alpha_{\mathrm{GUT}}^{-1} = 41.445`$), the same conservative dimension-6 proton lifetime formula gives $`\tau_p = 8.58 \times 10^{29}\ \mathrm{yr}`$ (excluded by $`4.4`$ orders of magnitude against Super-Kamiokande $`2.4 \times 10^{34}\ \mathrm{yr}`$).

### 1.2 Discrete Split-Multiplet Kaluza-Klein Threshold Scan

Scanning all nine integer warped depths $`L_5 \in \{32, \dots, 40\}`$ across nine discrete $`\mathrm{SO}(5)`$, Pati-Salam, $`\mathrm{SU}(5)`$, and $`\mathrm{Spin}(10)`$ Kaluza-Klein multiplet assignments with zero continuous parameters gives the best LHC-viable ($`M_{\mathrm{IR}}(L_5) \ge 1.5\ \mathrm{TeV}`$) point per model below:

| Discrete Kaluza-Klein Model | Best LHC Depth $`L_5`$ ($`M_{\mathrm{IR}}`$) | $`\Delta_{\mathrm{unif}}`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`\alpha_{\mathrm{GUT}}^{-1}`$ | $`\sin^2\hat{\theta}_W^{\mathrm{pred}}`$ (prop / exp pull) | $`\tau_p^{\mathrm{cons}}`$ (yr) | Super-K Pass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`SU5_{\mathrm{SPLIT},\mathrm{ADJOINT},\mathrm{EW},\mathrm{DOUBLET},\mathrm{SCALAR}}`$ | $`34`$ ($`3459.5\ \mathrm{GeV}`$) | **$`0.1624`$** | $`1.20 \times 10^{16}`$ | $`35.34`$ | $`0.23029`$ ($`-4.4\sigma`$ / $`-25.1\sigma`$) | **$`4.43 \times 10^{35}`$** | **Yes** |
| $`PATI_{\mathrm{SALAM},\mathrm{SPLIT},\mathrm{FERMION},Q,\mathrm{2D},L}`$ | $`34`$ ($`3459.5\ \mathrm{GeV}`$) | $`0.6459`$ | $`1.70 \times 10^{16}`$ | $`32.56`$ | $`0.22728`$ ($`-17.2\sigma`$ / $`-100.2\sigma`$) | $`1.48 \times 10^{36}`$ | Yes |
| $`SU5_{\mathrm{SPLIT},\mathrm{ADJOINT},\mathrm{FERMION},\mathrm{ONLY}}`$ | $`34`$ ($`3459.5\ \mathrm{GeV}`$) | $`0.7656`$ | $`1.65 \times 10^{16}`$ | $`35.79`$ | $`0.22653`$ ($`-20.1\sigma`$ / $`-119.1\sigma`$) | $`1.58 \times 10^{36}`$ | Yes |
| $`SO5_{\mathrm{MCHM5},\mathrm{PLUS},\mathrm{CUSTODIAL},\mathrm{GAUGINO}}`$ | $`34`$ ($`3459.5\ \mathrm{GeV}`$) | $`0.3760`$ | $`1.11 \times 10^{11}`$ | $`22.34`$ | $`0.22899`$ ($`-10.0\sigma`$ / $`-57.6\sigma`$) | $`1.28 \times 10^{15}`$ | No |
| $`PATI_{\mathrm{SALAM},\mathrm{SPLIT},\mathrm{LEPTOQUARK},\mathrm{SCALAR}}`$ | $`34`$ ($`3459.5\ \mathrm{GeV}`$) | $`0.7954`$ | $`7.89 \times 10^{14}`$ | $`38.66`$ | $`0.22630`$ ($`-21.6\sigma`$ / $`-124.7\sigma`$) | $`9.75 \times 10^{30}`$ | No |
| $`SU5_{\mathrm{SPLIT},\mathrm{2X},\mathrm{EW},\mathrm{DOUBLET},\mathrm{SCALAR}}`$ | $`34`$ ($`3459.5\ \mathrm{GeV}`$) | $`2.1815`$ | $`1.08 \times 10^{14}`$ | $`40.67`$ | $`0.21738`$ ($`-55.9\sigma`$ / $`-347.8\sigma`$) | $`3.83 \times 10^{27}`$ | No |
| $`MINIMAL_{\mathrm{SM},\mathrm{CONTROL}}`$ | N/A (threshold-independent) | $`3.2286`$ | $`1.69 \times 10^{14}`$ | $`41.51`$ | $`0.21044`$ ($`-79.8\sigma`$ / $`-521.2\sigma`$) | $`2.34 \times 10^{28}`$ | No |
| $`SU5_{\mathrm{SPLIT},\mathrm{COLOR},\mathrm{TRIPLET},\mathrm{CONTROL}}`$ | $`32`$ ($`23711.5\ \mathrm{GeV}`$) | $`3.7378`$ | $`2.10 \times 10^{14}`$ | $`41.28`$ | $`0.20701`$ ($`-90.5\sigma`$ / $`-607.1\sigma`$) | $`5.57 \times 10^{28}`$ | No |
| $`SO5_{\mathrm{MCHM5},\mathrm{TOP},\mathrm{PARTNERS}}`$ | $`32`$ ($`23711.5\ \mathrm{GeV}`$) | $`5.6021`$ | $`2.96 \times 10^{11}`$ | $`25.81`$ | $`0.19446`$ ($`-125.0\sigma`$ / $`-920.8\sigma`$) | $`8.59 \times 10^{16}`$ | No |

Full depth scan for the top unifier $`SU5_{\mathrm{SPLIT},\mathrm{ADJOINT},\mathrm{EW},\mathrm{DOUBLET},\mathrm{SCALAR}}`$ (Weyl $`(1, 3, 0) \oplus (8, 1, 0)`$ plus Dirac $`(1, 2, 1/2)`$ plus complex scalar $`(1, 2, 1/2)`$, one-loop ratio $`(b_2 - b_3)/(b_1 - b_2) = 5/7 = 0.7143`$):

| Depth $`L_5`$ | $`M_{\mathrm{IR}}(L_5)`$ (GeV) | LHC $`\ge 1.5\ \mathrm{TeV}`$ | $`\Delta_{\mathrm{unif}}`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`\alpha_{\mathrm{GUT}}^{-1}`$ | $`\sin^2\hat{\theta}_W^{\mathrm{pred}}`$ (prop / exp pull) | $`\tau_p^{\mathrm{cons}}`$ / JLQCD (yr) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`32`$ | $`23711.53`$ | Yes | $`0.3873`$ | $`8.401 \times 10^{15}`$ | $`35.842`$ | $`0.22889`$ ($`-10.49\sigma`$ / $`-59.9\sigma`$) | $`1.08 \times 10^{35}`$ / $`4.64 \times 10^{35}`$ |
| $`33`$ | $`9057.00`$ | Yes | $`0.2740`$ | $`1.005 \times 10^{16}`$ | $`35.592`$ | $`0.22960`$ ($`-7.40\sigma`$ / $`-42.4\sigma`$) | $`2.17 \times 10^{35}`$ / $`9.36 \times 10^{35}`$ |
| $`34`$ | $`3459.47`$ | Yes | $`0.1624`$ | $`1.205 \times 10^{16}`$ | $`35.341`$ | $`0.23029`$ ($`-4.37\sigma`$ / $`-25.1\sigma`$) | $`4.43 \times 10^{35}`$ / $`1.91 \times 10^{36}`$ |
| $`35`$ | $`1321.40`$ | No | $`0.0528`$ | $`1.449 \times 10^{16}`$ | $`35.087`$ | $`0.23096`$ ($`-1.41\sigma`$ / $`-8.2\sigma`$) | $`9.13 \times 10^{35}`$ / $`3.93 \times 10^{36}`$ |
| $`36`$ | $`504.73`$ | No | $`0.0543`$ | $`1.749 \times 10^{16}`$ | $`34.831`$ | $`0.23162`$ ($`+1.45\sigma`$ / $`+8.4\sigma`$) | $`1.91 \times 10^{36}`$ / $`8.23 \times 10^{36}`$ |
| $`37`$ | $`192.79`$ | No | $`0.1581`$ | $`2.120 \times 10^{16}`$ | $`34.571`$ | $`0.23227`$ ($`+4.19\sigma`$ / $`+24.4\sigma`$) | $`4.06 \times 10^{36}`$ / $`1.75 \times 10^{37}`$ |
| $`38 \dots 40`$ | $`73.64 \dots 10.74`$ | No ($`< M_Z`$, clamped to $`M_Z`$) | $`0.2360`$ | $`2.472 \times 10^{16}`$ | $`34.367`$ | $`0.23275`$ ($`+6.22\sigma`$ / $`+36.4\sigma`$) | $`7.42 \times 10^{36}`$ / $`3.20 \times 10^{37}`$ |

For $`L_5 \in \{38, 39, 40\}`$, the curvature-anchored threshold $`M_{\mathrm{IR}}(L_5) = k_{\mathrm{UV}} w^{L_5}`$ falls below $`M_Z = 91.188\ \mathrm{GeV}`$, so the renormalization-group integrator clamps any threshold $`M_{\mathrm{IR}} < M_Z`$ to $`M_Z = 91.188\ \mathrm{GeV}`$, producing identical running across $`L_5 = 38 \dots 40`$.

Two physical conclusions stand out sharply. First, pure custodial $`MCHM_5`$ top partners degrade unification ($`\Delta_{\mathrm{unif}} = 5.6021`$, $`M_{\mathrm{GUT}} = 2.96 \times 10^{11}\ \mathrm{GeV}`$) because those top partners alone contribute a large hypercharge shift ($`\Delta b_1 = 116/15`$) that pulls $`\alpha_1^{-1}`$ downward prematurely. Adding a custodial gaugino Weyl $`(1, 3, 0)`$ plus Dirac lepton partner $`(1, 2, -1/2)`$ adds another $`\Delta b_1 = 6/15`$, bringing the total hypercharge shift of $`SO5_{\mathrm{MCHM5},\mathrm{PLUS},\mathrm{CUSTODIAL},\mathrm{GAUGINO}}`$ to $`\Delta b_1 = 122/15`$ and leaving $`M_{\mathrm{GUT}} = 1.11 \times 10^{11}\ \mathrm{GeV}`$ excluded by 19 orders of magnitude on proton decay. Second, the split adjoint plus electroweak-doublet Kaluza-Klein spectrum at $`L_5 = 34`$ ($`3459.47\ \mathrm{GeV}`$) cuts $`\Delta_{\mathrm{unif}}`$ by $`19.9\times`$ ($`3.2286 \to 0.1624`$) while clearing Super-Kamiokande by $`18.5\times`$ ($`\tau_p = 4.43 \times 10^{35}\ \mathrm{yr}`$), though eliminating the remaining $`-4.37\sigma`$ ($`\Delta_{\mathrm{unif}} = 0.1624`$) residual at $`L_5 = 34`$ still requires $`O(1)`$ ultraviolet threshold corrections (whereas $`L_5 = 35`$ hits $`-1.41\sigma`$ at $`1321.40\ \mathrm{GeV}`$, below LHC colored-octet bounds).

### 1.3 Untuned Discrete Geometric Ultraviolet Boundary Audit

Testing nine untuned geometric formulas for $`\alpha_{\mathrm{GUT}}^{-1}`$ directly against the best LHC-viable Super-Kamiokande unifier ($`SU5_{\mathrm{SPLIT},\mathrm{ADJOINT},\mathrm{EW},\mathrm{DOUBLET},\mathrm{SCALAR}}`$ at $`L_5 = 34`$, $`\alpha_{\mathrm{GUT}}^{-1} = 35.3406`$) by downward two-loop renormalization to $`M_Z`$:

| Geometric Formula | Candidate $`\alpha_{\mathrm{GUT}}^{-1}`$ | Difference vs $`35.3406`$ | Relative Discrepancy | Implied $`\alpha_s(M_Z)`$ | Pull vs PDG ($`0.1180 \pm 0.0009`$) |
| --- | --- | --- | --- | --- | --- |
| $`4 \pi`$ (unit gauge $`g_{\mathrm{GUT}} = 1`$) | $`12.5664`$ | $`-22.7742`$ | $`-64.44\%`$ | Confined above $`M_Z`$ | Excluded |
| $`32`$ (5-orthoplex facets $`f_4`$) | $`32.0000`$ | $`-3.3406`$ | $`-9.45\%`$ | $`0.19223`$ | $`+82.5\sigma`$ |
| $`12 \pi`$ (3-generation $`4\pi`$) | $`37.6991`$ | $`+2.3586`$ | $`+6.67\%`$ | $`0.09199`$ | $`-28.9\sigma`$ |
| $`24 \varphi`$ (24-cell kissing $`\times \varphi`$) | $`38.8328`$ | $`+3.4923`$ | $`+9.88\%`$ | $`0.08335`$ | $`-38.5\sigma`$ |
| $`4 \pi^2`$ (3-sphere volume normalization) | $`39.4784`$ | $`+4.1379`$ | $`+11.71\%`$ | $`0.07913`$ | $`-43.2\sigma`$ |
| $`40`$ (5-orthoplex edges $`f_1`$) | $`40.0000`$ | $`+4.6594`$ | $`+13.18\%`$ | $`0.07601`$ | $`-46.7\sigma`$ |
| $`45`$ ($`\dim \mathrm{Spin}(10)`$) | $`45.0000`$ | $`+9.6594`$ | $`+27.33\%`$ | $`0.05517`$ | $`-69.8\sigma`$ |
| $`32 \sqrt{2}`$ (32-facet Coxeter normalization) | $`45.2548`$ | $`+9.9143`$ | $`+28.05\%`$ | $`0.05441`$ | $`-70.7\sigma`$ |
| $`16 \pi^2`$ (one-loop denominator) | $`157.9137`$ | $`+122.5731`$ | $`+346.83\%`$ | $`0.00764`$ | $`-122.6\sigma`$ |

**Part 1 Verdict:** None of the nine untuned geometric boundary constants reproduces $`\alpha_{\mathrm{GUT}}^{-1} = 35.3406`$ within $`6\%`$ or $`28\sigma`$ in $`\alpha_s(M_Z)`$. While exact integer-depth split Kaluza-Klein thresholds remove $`95\%`$ of the Standard Model unification gap and clear Super-Kamiokande comfortably, fixing the absolute value of $`\alpha_{\mathrm{GUT}}^{-1}`$ to experimental precision requires dynamical bulk-volume or brane-kinetic normalization rather than a bare combinatorial integer.

---

## 2. Exact 5-Orthoplex Spectrum and Zero-Continuous-Parameter Flavor Audit

### 2.1 Combinatorial Hodge-Laplacians and Dirac Operator on $`\partial\beta_5`$

Constructing the exact oriented simplicial complex of the regular 5-orthoplex boundary $`\partial\beta_5 = \{3, 3, 3, 4\} \cong S^4`$ (vertices $`\pm e_1, \dots, \pm e_5`$) yields:

- Exact face vector $`f_k = 2^{k+1} \binom{5}\{k+1\} = (10, 40, 80, 80, 32)`$, total chain dimension $`242`$, and Euler characteristic $`\chi(\partial\beta_5) = 10 - 40 + 80 - 80 + 32 = 2`$.
- Exact boundary nilpotency $`\max |B_p B_{p+1}| = 0`$ identically for $`p \in \{1, 2, 3\}`$.
- Exact $`S^4`$ Betti numbers $`\beta = (1, 0, 0, 0, 1)`$.
- Exact $`242 \times 242`$ signed Dirac-Kahler operator $`D_{\mathrm{orth}} = d + d^\dagger`$ satisfying $`D_{\mathrm{orth}}^2 = \bigoplus_{p=0}^4 L_p`$ with residual $`0`$, graded anticommutation $`\Gamma D_{\mathrm{orth}} + D_{\mathrm{orth}} \Gamma = 0`$ with residual $`0`$, and grading trace $`\mathrm{tr}(\Gamma) = 2`$.
- Householder-QL diagonalization matches the exact analytical Kunneth spectra across all five Laplacians $`L_0 \dots L_4`$ and $`D_{\mathrm{orth}}`$ with maximum error $`4.22 \times 10^{-14}`$:

| Operator | Dimension | Exact Eigenvalue Spectrum (Multiplicity) |
| --- | --- | --- |
| $`L_0`$ | $`10 \times 10`$ | $`0\ (\times 1)`$, $`8\ (\times 5)`$, $`10\ (\times 4)`$ |
| $`L_1`$ | $`40 \times 40`$ | $`6\ (\times 10)`$, $`8\ (\times 20)`$, $`10\ (\times 10)`$ |
| $`L_2`$ | $`80 \times 80`$ | $`4\ (\times 10)`$, $`6\ (\times 30)`$, $`8\ (\times 30)`$, $`10\ (\times 10)`$ |
| $`L_3`$ | $`80 \times 80`$ | $`2\ (\times 5)`$, $`4\ (\times 20)`$, $`6\ (\times 30)`$, $`8\ (\times 20)`$, $`10\ (\times 5)`$ |
| $`L_4`$ | $`32 \times 32`$ | $`0\ (\times 1)`$, $`2\ (\times 5)`$, $`4\ (\times 10)`$, $`6\ (\times 10)`$, $`8\ (\times 5)`$, $`10\ (\times 1)`$ |
| $`D_{\mathrm{orth}}`$ | $`242 \times 242`$ | $`0\ (\times 2)`$, $`\pm\sqrt{2}\ (\times 5)`$, $`\pm 2\ (\times 20)`$, $`\pm\sqrt{6}\ (\times 40)`$, $`\pm 2\sqrt{2}\ (\times 40)`$, $`\pm\sqrt{10}\ (\times 15)`$ |

### 2.2 Zero-Continuous-Parameter Audit Against All 18 PDG 2024 and NuFIT 6.0 Observables

Mapping the six nonnegative orthoplex eigenvalues onto warped zero-mode overlaps $`f(c) = \sqrt{(1 - 2c)/(1 - e^{-(1 - 2c) k L})}`$ at exact integer depth $`L_{\mathrm{EW}} = 38`$ ($`k L = 38 \cdot 2 \ln\varphi = 36.572099`$) with fixed strictly unitary discrete $`3 \times 3`$ ultraviolet textures ($`F_3`$ for $`Y_u`$, $`Y_e`$, and the symmetric inverse Majorana texture $`M_R^{(0)-1}`$, and $`\mathrm{diag}(1, i, \omega) F_3^\dagger`$ with $`\omega = e^{2\pi i / 3}`$ for $`Y_d`$ and $`Y_\nu`$, unitarity error $`1.95 \times 10^{-16}`$, singular values identically $`1`$ so zero artificial hierarchy enters the textures) and discrete Type-I seesaw scale $`M_R(L_R) = k_{\mathrm{UV}} w^{L_R}`$ yields the three zero-continuous-parameter normalizations below. While continuous parameters are strictly zero ($`k_{\mathrm{continuous}} = 0`$, giving nominal $`\mathrm{dof} = 18`$ for the 18 observables), **19 discrete integer assignments** (six monotone level triplets $`Q, u, d, L, e, \nu_R`$ drawn from the six orthoplex levels plus the integer seesaw depth $`L_R \in \{2, \dots, 20\}`$, and selection of the best of the three normalization rules) were fitted by deterministic search against the 18 PDG 2024 and NuFIT 6.0 targets. Note also the cross-part warp-anchor convention: Part 1 anchors the Kaluza-Klein threshold to the curvature cutoff $`M_{\mathrm{IR}}(L_5) = k_{\mathrm{UV}} w^{L_5}`$ ($`k_{\mathrm{UV}} = 0.231 M_{\mathrm{Pl,red}}`$, giving $`3459.47\ \mathrm{GeV}`$ at $`L_5 = 34`$ and $`73.64\ \mathrm{GeV} < M_Z`$ at $`L_5 = 38`$), whereas Part 2 fixes the electroweak depth $`L_{\mathrm{EW}} = 38`$ using the reduced-Planck anchor $`M_{\mathrm{Pl,red}} w^{38} = 318.8\ \mathrm{GeV}`$ (matching Part 3) while anchoring the Type-I seesaw scale $`M_R(L_R) = k_{\mathrm{UV}} w^{L_R}`$ to $`k_{\mathrm{UV}}`$.

| Normalization Scheme | Charged $`\log_{10}`$ RMS | All-18 $`\log_{10}`$ RMS | $`m_t / m_u`$ (PDG $`1.36 \times 10^5`$) | $`m_\tau / m_e`$ (PDG $`3589`$) | $`\vert V_{us}\vert`$ (PDG $`0.2250`$) | Within $`2\times`$ | $`\le 3\sigma`$ | $`\chi^2_0`$ ($`\chi^2/\mathrm{dof}`$) | $`\chi^2_{4\text{-scale}}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`DIRAC_{\mathrm{OVER},\mathrm{BOUNDARY},\mathrm{DIMENSION}}`$ ($`\mu_k / 4`$) | **$`0.452\ \mathrm{dex}`$** | **$`0.363\ \mathrm{dex}`$** | **$`1.13 \times 10^5`$** | $`724`$ | **$`0.2587`$** | $`9/18`$ | $`1/18`$ | $`50{,}635.7`$ ($`2813.1`$) | $`24{,}290.9`$ |
| $`DIRAC_{\mathrm{OVER},\mathrm{SPECTRAL},\mathrm{RADIUS}}`$ ($`\mu_k / \sqrt{10}`$) | $`0.547\ \mathrm{dex}`$ | $`0.464\ \mathrm{dex}`$ | $`1.33 \times 10^4`$ | $`269`$ | $`0.2587`$ | $`7/18`$ | $`1/18`$ | $`207{,}484.8`$ ($`11526.9`$) | $`20{,}600.5`$ |
| $`LAPLACIAN_{\mathrm{OVER},\mathrm{SPECTRAL},\mathrm{RADIUS}}`$ ($`\lambda_k / 10`$) | $`0.669\ \mathrm{dex}`$ | $`0.536\ \mathrm{dex}`$ | $`3.88 \times 10^3`$ | $`1168`$ | $`0.7071`$ | $`9/18`$ | $`0/18`$ | $`697{,}311.9`$ ($`38739.5`$) | $`76{,}997.7`$ |

Detailed 18-observable breakdown for the top zero-continuous-parameter scheme $`DIRAC_{\mathrm{OVER},\mathrm{BOUNDARY},\mathrm{DIMENSION}}`$ ($`c_k = \sqrt{2k}/4 = [0, 0.35355, 0.50000, 0.61237, 0.70711, 0.79057]`$, overlaps $`f(c_k) = [1.000, 5.412 \times 10^{-1}, 1.654 \times 10^{-1}, 7.782 \times 10^{-3}, 3.305 \times 10^{-4}, 1.849 \times 10^{-5}]`$, adjacent step ratios $`[1.85\times, 3.27\times, 21.25\times, 23.55\times, 17.87\times]`$, selected integer levels $`Q = [3, 3, 1]`$, $`u = [4, 1, 0]`$, $`d = [3, 3, 2]`$, $`L = [2, 1, 1]`$, $`e = [5, 4, 3]`$, $`\nu_R = [5, 1, 0]`$, discrete seesaw depth $`L_R = 9`$ giving $`M_R = 9.736 \times 10^{13}\ \mathrm{GeV}`$). Reported pulls and $`\chi^2`$ use PDG 2024 quark-mass and CKM uncertainties and NuFIT 6.0 normal-ordering uncertainties, paired with a $`1\%`$ theoretical matching uncertainty for charged-lepton running masses ($`chargedLeptonMatchingRelative = 0.010`$):

| Observable | Zero-Continuous-Parameter Prediction | PDG 2024 / NuFIT 6.0 Target | Ratio (Pred / Target) | $`\log_{10}`$ Residual | Exact Pull ($`\sigma`$) |
| --- | --- | --- | --- | --- | --- |
| $`m_u(M_Z)`$ [GeV] | $`5.4833 \times 10^{-4}`$ | $`1.2400 \times 10^{-3}`$ | $`0.442\times`$ | $`-0.354`$ | $`-3.10\sigma`$ |
| $`m_c(M_Z)`$ [GeV] | $`9.1194 \times 10^{-1}`$ | $`6.2000 \times 10^{-1}`$ | $`1.471\times`$ | $`+0.168`$ | $`+13.45\sigma`$ |
| $`m_t(M_Z)`$ [GeV] | $`6.1863 \times 10^{1}`$ | $`1.6826 \times 10^{2}`$ | $`0.368\times`$ | $`-0.435`$ | $`-63.23\sigma`$ |
| $`m_d(M_Z)`$ [GeV] | $`1.0543 \times 10^{-2}`$ | $`2.6900 \times 10^{-3}`$ | $`3.919\times`$ | $`+0.593`$ | $`+29.19\sigma`$ |
| $`m_s(M_Z)`$ [GeV] | $`1.8218 \times 10^{-2}`$ | $`5.3500 \times 10^{-2}`$ | $`0.341\times`$ | $`-0.468`$ | $`-7.76\sigma`$ |
| $`m_b(M_Z)`$ [GeV] | $`9.0174 \times 10^{0}`$ | $`2.8550 \times 10^{0}`$ | $`3.158\times`$ | $`+0.499`$ | $`+143.90\sigma`$ |
| $`m_e(M_Z)`$ [GeV] | $`8.4573 \times 10^{-4}`$ | $`4.8658 \times 10^{-4}`$ | $`1.738\times`$ | $`+0.240`$ | $`+73.81\sigma`$ |
| $`m_\mu(M_Z)`$ [GeV] | $`2.3462 \times 10^{-2}`$ | $`1.0272 \times 10^{-1}`$ | $`0.228\times`$ | $`-0.641`$ | $`-77.16\sigma`$ |
| $`m_\tau(M_Z)`$ [GeV] | $`6.1261 \times 10^{-1}`$ | $`1.7462 \times 10^{0}`$ | $`0.351\times`$ | $`-0.455`$ | $`-64.92\sigma`$ |
| $`\vert V_{us}\vert`$ | $`2.5870 \times 10^{-1}`$ | $`2.2500 \times 10^{-1}`$ | $`1.150\times`$ | $`+0.061`$ | $`+14.98\sigma`$ |
| $`\vert V_{cb}\vert`$ | $`2.3885 \times 10^{-2}`$ | $`4.1820 \times 10^{-2}`$ | $`0.571\times`$ | $`-0.243`$ | $`-21.44\sigma`$ |
| $`\vert V_{ub}\vert`$ | $`1.2576 \times 10^{-2}`$ | $`3.6900 \times 10^{-3}`$ | $`3.408\times`$ | $`+0.533`$ | $`+80.27\sigma`$ |
| $`\delta_{\mathrm{CKM}}`$ [deg] | $`28.440`$ | $`65.550`$ | $`0.434\times`$ | $`-0.363`$ | $`-23.94\sigma`$ |
| $`\sin^2\theta_{12}`$ | $`3.1850 \times 10^{-1}`$ | $`3.0800 \times 10^{-1}`$ | $`1.034\times`$ | $`+0.015`$ | $`+0.87\sigma`$ |
| $`\sin^2\theta_{23}`$ | $`3.2495 \times 10^{-1}`$ | $`4.7000 \times 10^{-1}`$ | $`0.691\times`$ | $`-0.160`$ | $`-8.53\sigma`$ |
| $`\sin^2\theta_{13}`$ | $`2.0214 \times 10^{-2}`$ | $`2.2150 \times 10^{-2}`$ | $`0.913\times`$ | $`-0.040`$ | $`-3.34\sigma`$ |
| $`\Delta m^2_{21}`$ [$`\mathrm{eV}^2`$] | $`9.4458 \times 10^{-5}`$ | $`7.4900 \times 10^{-5}`$ | $`1.261\times`$ | $`+0.101`$ | $`+10.29\sigma`$ |
| $`\Delta m^2_{31}`$ [$`\mathrm{eV}^2`$] | $`3.2762 \times 10^{-3}`$ | $`2.5130 \times 10^{-3}`$ | $`1.304\times`$ | $`+0.115`$ | $`+36.34\sigma`$ |

**Part 2 Verdict:** With zero continuous parameters (and 19 discrete integer level and seesaw-depth assignments fitted deterministically across the three normalization rules), the discrete 5-orthoplex Dirac spectrum reproduces the five-decade charged-fermion mass hierarchy to $`0.452\ \mathrm{dex}`$ RMS ($`0.363\ \mathrm{dex}`$ across all 18 observables, $`m_t / m_u = 1.13 \times 10^5`$ vs $`1.36 \times 10^5`$, $`|V_{us}| = 0.2587`$ vs $`0.2250`$, $`9/18`$ observables within a factor of $`2\times`$, and $`\sin^2\theta_{12}`$ at $`+0.87\sigma`$). At the same time, its irreducible $`\chi^2 / \mathrm{dof} = 2813.1`$ (remaining $`\chi^2 = 24{,}290.9`$ even after releasing four global sector prefactors) proves quantitatively that a six-level orthoplex spectrum with $`18\times`$ to $`24\times`$ overlap step jumps cannot fix the $`O(1)`$ prefactors or finer $`\mathbb{Z}/24`$ bulk-flux moduli needed to satisfy $`1\%`$ to $`3\%`$ experimental pulls.

---

## 3. Exact Discrete Kaloper-Padilla Sequestering and Anti-Numerology Lambda Audit

### 3.1 Discrete Closed Spacetime History Variational Cancellation

On a 32-epoch positive-volume discrete closed spacetime history ($`V_{\mathrm{tot}} = 13{,}582`$, spacetime-averaged matter trace $`\langle T^\mu_\mu \rangle_{\mathrm{hist}} = -6.2103 \times 10^{-47}\ \mathrm{GeV}^4`$), the discrete global Kaloper-Padilla stationarity equations $`\delta S / \delta \Lambda_{\mathrm{bare}} = 0`$ and $`\delta S / \delta \lambda_{\mathrm{scale}} = 0`$ enforce

$$\Lambda_{\mathrm{bare}} + \lambda_{\mathrm{scale}}^4 \rho_{\mathrm{vac}} = \frac{1}{4}\langle T^\mu_\mu \rangle_{\mathrm{hist}}$$

identically in Einstein frame (equivalently $`\Lambda_{\mathrm{bare}} / \lambda_{\mathrm{scale}}^4 + \rho_{\mathrm{vac}} = \frac{1}{4}\langle \tilde{T}^\mu_\mu \rangle_{\mathrm{hist}}`$ in Jordan frame, with $`T^\mu_\mu = \lambda_{\mathrm{scale}}^4 \tilde{T}^\mu_\mu`$). For pure pressureless matter this yields the negative turnaround constant $`\frac{1}{4}\langle T^\mu_\mu \rangle_{\mathrm{hist}} = -1.5526 \times 10^{-47}\ \mathrm{GeV}^4`$ guaranteeing finite spacetime 4-volume, while an accelerating transient scalar potential $`V(\phi_0) = 5.00 \times 10^{-47}\ \mathrm{GeV}^4`$ produces positive dark energy today $`\rho_{\mathrm{DE}}(t_0) = V(\phi_0) - \langle V(\phi) \rangle_{\mathrm{hist}} + \frac{1}{4}\langle T^\mu_\mu \rangle_{\mathrm{matter}} = +2.6066 \times 10^{-47}\ \mathrm{GeV}^4`$.

Injecting synthetic radiative vacuum-energy shifts $`\Delta\rho_{\mathrm{vac}} \in \{10^{-10}, 1, 10^{+60}, 10^{+120}\} \rho_{\Lambda,\mathrm{obs}}`$ ($`\rho_{\Lambda,\mathrm{obs}} = 2.51 \times 10^{-47}\ \mathrm{GeV}^4`$) into the global stationarity solution in exact arbitrary-precision `BigInt` rational arithmetic verifies exact algebraic radiative cancellation ($`\frac{1}{4}\langle T^\mu_\mu \rangle_{\mathrm{hist}} - \Delta\rho_{\mathrm{vac}} + \Delta\rho_{\mathrm{vac}} = \frac{1}{4}\langle T^\mu_\mu \rangle_{\mathrm{hist}}`$) alongside floating-point stationarity residuals. Any added radiatively stable flux constant $`\Delta\Lambda_{\mathrm{flux}}`$ from local two-4-form sequestering cancels $`\Delta\rho_{\mathrm{vac}}`$ by the identical algebraic mechanism (no separate numerical local two-4-form cochain simulation is performed here):

| Injected $`\Delta\rho_{\mathrm{vac}}`$ | Unsequestered GR Shift | Sequestered Exact Rational Shift | $`\vert \delta S / \delta \Lambda_{\mathrm{bare}}\vert`$ Residual | $`\vert \delta S / \delta \lambda\vert`$ Residual |
| --- | --- | --- | --- | --- |
| $`10^{-10}\ \rho_{\Lambda,\mathrm{obs}}`$ ($`2.51 \times 10^{-57}\ \mathrm{GeV}^4`$) | $`+1.0 \times 10^{-10}\times`$ | `0n / 1n` | $`0.0`$ | $`0.0`$ |
| $`10^{0}\ \rho_{\Lambda,\mathrm{obs}}`$ ($`2.51 \times 10^{-47}\ \mathrm{GeV}^4`$) | $`+1.0 \times 10^{0}\times`$ | `0n / 1n` | $`0.0`$ | $`0.0`$ |
| $`10^{+60}\ \rho_{\Lambda,\mathrm{obs}}`$ ($`2.51 \times 10^{+13}\ \mathrm{GeV}^4`$) | $`+1.0 \times 10^{+60}\times`$ | `0n / 1n` | $`0.0`$ | $`0.0`$ |
| $`10^{+120}\ \rho_{\Lambda,\mathrm{obs}}`$ ($`2.51 \times 10^{+73}\ \mathrm{GeV}^4`$) | $`+1.0 \times 10^{+120}\times`$ | `0n / 1n` | $`0.0`$ | $`0.0`$ |

### 3.2 Anti-Numerology Audit of Seesaw Depth Scaling

Evaluating $`(M_{\mathrm{Pl,red}} w^{2 L_{\mathrm{EW}}})^4`$ (and the curvature-anchor variant $`(k_{\mathrm{UV}} w^{2 L_{\mathrm{EW}}})^4`$) across integer depths $`L_{\mathrm{EW}} \in \{35, 36, 37, 38, 39\}`$ against $`\rho_{\Lambda,\mathrm{obs}} = 2.51 \times 10^{-47}\ \mathrm{GeV}^4`$ exposes an exact per-step jump multiplier $`w^{-8} = \varphi^{16} \approx 2206.999547\times`$ ($`3.344`$ orders of magnitude per single integer cell):

| Depth $`L_{\mathrm{EW}}`$ | $`M_{\mathrm{Pl,red}} w^{L_{\mathrm{EW}}}`$ (GeV) | Seesaw Scale $`M_{\mathrm{Pl,red}} w^{2 L_{\mathrm{EW}}}`$ (GeV) | $`\rho_{\mathrm{seesaw}}`$ ($`\mathrm{GeV}^4`$) | Ratio vs $`\rho_{\Lambda,\mathrm{obs}}`$ | $`\log_{10}(\rho / \rho_{\mathrm{obs}})`$ | $`k_{\mathrm{UV}}`$ Variant $`\log_{10}`$ |
| --- | --- | --- | --- | --- | --- | --- |
| $`35`$ | $`5.720 \times 10^{3}`$ | $`1.344 \times 10^{-11}`$ | $`3.259 \times 10^{-44}`$ | $`1.299 \times 10^{3}`$ | $`+3.113`$ | $`+0.568`$ |
| $`36`$ | $`2.185 \times 10^{3}`$ | $`1.960 \times 10^{-12}`$ | $`1.477 \times 10^{-47}`$ | $`5.884 \times 10^{-1}`$ | $`-0.230`$ | $`-2.776`$ |
| $`37`$ | $`8.346 \times 10^{2}`$ | $`2.860 \times 10^{-13}`$ | $`6.692 \times 10^{-51}`$ | $`2.666 \times 10^{-4}`$ | $`-3.574`$ | $`-6.120`$ |
| $`38`$ | $`3.188 \times 10^{2}`$ | $`4.173 \times 10^{-14}`$ | $`3.032 \times 10^{-54}`$ | $`1.208 \times 10^{-7}`$ | $`-6.918`$ | $`-9.463`$ |
| $`39`$ | $`1.218 \times 10^{2}`$ | $`6.088 \times 10^{-15}`$ | $`1.374 \times 10^{-57}`$ | $`5.474 \times 10^{-11}`$ | $`-10.262`$ | $`-12.807`$ |

**Exact Parameter-Fixing Scope Separation:**

- **Constructively closed:** Radiative stability of $`\Lambda_{\mathrm{eff}}`$ against arbitrary quantum vacuum-energy shifts across 120 orders of magnitude is closed algebraically (`0n / 1n` rational shift and exact Lean variational stationarity) by discrete global Kaloper-Padilla sequestering, with any added radiatively stable flux constant $`\Delta\Lambda_{\mathrm{flux}}`$ from local two-4-form sequestering preserving the identical cancellation of $`\Delta\rho_{\mathrm{vac}}`$.
- **Not closed by bare orthoplex depth numerology:** Pinning the residual cosmological constant to $`1\%`$ observational precision cannot follow from $`(M_{\mathrm{Pl,red}} w^{2 L_{\mathrm{EW}}})^4`$ alone. The closest integer depth ($`L_{\mathrm{EW}} = 36`$, where $`M_{\mathrm{Pl,red}} w^{36} = 2.185\ \mathrm{TeV}`$) still misses $`\rho_{\Lambda,\mathrm{obs}}`$ by $`-41.16\%`$ ($`0.5884\times`$), adjacent integer steps jump by $`\varphi^{16} \approx 2207\times`$ ($`2206.9995\times`$), and the electroweak depth $`L_{\mathrm{EW}} = 38`$ ($`318.8\ \mathrm{GeV}`$) undershoots $`\rho_{\Lambda,\mathrm{obs}}`$ by $`1.208 \times 10^{-7}`$. Fixing the residual $`O(1)`$ dark-energy value requires global cosmic history selection (turnaround matter density) or discrete four-form flux-vacuum selection rather than bare orthoplex depth exponents.
