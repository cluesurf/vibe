# Discrete Unitary-Walk Induced Gravity and Curved-Horizon Entropy Closure

Three quantitative ambiguities remained open after establishing the Planck-to-mesh ratio on the 4D $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local $`D_4`$ lattice in [planck-length-mesh-ratio.md](planck-length-mesh-ratio.md) and [chiral-walk-and-curved-horizon.md](chiral-walk-and-curved-horizon.md). First, for a chiral unitary walk $`V_{\mathrm{GW}}(k, m_0) = \exp(-i H_{\mathrm{GW}}(k))`$ at canonical overlap mass $`m_0 = 1`$, the chordal squared operator $`\Delta_{\mathrm{chord}} = D_{\mathrm{ov}}^{\dagger} D_{\mathrm{ov}} = 2 m_0^2 (1 - \cos E)`$ produces attractive one-loop induced gravity ($`r = 1.084753 > 11/12`$, $`N_{\mathrm{eff}} = +8.068`$, $`\ell_P / a_{\mathrm{vol1}} = 0.3891`$), while the logarithmic quasienergy operator $`\Delta_{E^2} = m_0^2 E^2`$ flips repulsive ($`r = 0.634293`$, $`N_{\mathrm{eff}} = -13.554`$). Second, dynamical many-body horizon entanglement on curved branching trees had only been measured up to 9 qutrits ($`\dim = 1{,}680`$), leaving the thermodynamic scaling of $`s_{\mathrm{link}} / \ln 3`$ and the reconciliation of `s_link`, $`m_0`$, and bare Regge stiffness $`\kappa_R`$ unresolved. Third, the $`\{3,4,3,4\}`$ warp exponents $`k_{\mathrm{EW}}`$ and $`k_\Lambda`$ needed an explicit single-convention Planck-mass audit separating algebraic power identities from actual observational matching and open stabilization scales.

This note resolves all three questions with exact derivations, deterministic numerical verification in `test/verify/walk-induced-gravity-and-horizon-entropy.ts` (seven fail-closed gates, wall time $`< 0.2 s`$, RSS $`< 150 MB`$, seven negative-control mutants killed with zero survivors), and five public headline theorems in `code/proof/Vibe/WalkInducedGravityAndHorizonEntropy.lean` (zero placeholders, zero custom axioms, zero classical escapes).

## Discrete Trace-Log Derivation of Walk Induced Gravity

On a 4D Euclidean lattice with chiral overlap Dirac operator $`D_{\mathrm{ov}} = m_0 (I - V_{\mathrm{GW}})`$ built from a unitary walk $`V_{\mathrm{GW}} = \exp(-i H_{\mathrm{GW}})`$ with quasienergy spectrum $`\pm E(k) \in [-\pi, \pi]`$, the fermionic Grassmann path integral defines the one-loop effective action directly from $`D_{\mathrm{ov}}^{\dagger} D_{\mathrm{ov}}`$,

```text
Γ_1-loop^chord = −(1/2) Tr ln(m₀² (2 I − V_GW − V_GW†))
```

On each eigenmode $`e^{\pm i E}`$ of the Ginsparg-Wilson circle, the squared kinetic eigenvalue is the chordal dispersion $`\omega_{\mathrm{chord}}^2(E) = 2 - 2 \cos E = 4 \sin^2(E / 2)`$. Replacing $`I - V_{\mathrm{GW}}`$ by the logarithmic Hamiltonian $`H_{\mathrm{GW}} = i \ln V_{\mathrm{GW}}`$ produces the truncated action $`\Gamma_1-loop^{E^2} = -(1/2) \mathrm{Tr} \ln(m_0^2 H_{\mathrm{GW}}^2)`$ with logarithmic dispersion $`\omega_{E^2}^2(E) = E^2`$.

The exact Euler infinite product for sine connects the chordal and logarithmic dispersions on the Ginsparg-Wilson circle at every momentum in the Brillouin zone,

```text
4 sin²(E / 2) = E² ∏_{n ≥ 1} (1 − E² / (2 π n)²)²
```

Taking logarithms separates $`\Gamma_1-loop^{chord}`$ into the logarithmic branch $`\Gamma_1-loop^{E^2}`$ plus the Ginsparg-Wilson circle chordal-versus-logarithmic dispersion tower at $`\pm2 \pi n`$,

```text
Γ_1-loop^chord = Γ_1-loop^{E²} − ∑_{n ≥ 1} Tr ln(I − H_GW² / (2 π n)²)
```

The corresponding Schwinger proper-time heat-kernel propagator $`\int_0^\infty ds \exp(-s \omega_{\mathrm{chord}}^2(E)) = 1 / (4 \sin^2(E / 2))`$ obeys Euler's exact Mittag-Leffler and Poisson summation identity over the Ginsparg-Wilson circle,

```text
1 / (4 sin²(E / 2)) = ∑_{n ∈ ℤ} 1 / (E + 2 π n)² = 1 / E² + ∑_{n ≥ 1} (1 / (E − 2 π n)² + 1 / (E + 2 π n)²)
```

Every $`n \neq 0`$ circle-dispersion term is strictly positive. At small $`E`$, the UV softening $`4 \sin^2(E / 2) = E^2 - E^4 / 12 + O(E^6)`$ shifts the propagator upward by the exact constant $`\zeta(2) / (2 \pi^2) = 1 / 12`$, and `thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket` proves $`1 / 12 - E^2 / 360 < 1 / (4 \sin^2(E / 2)) - 1 / E^2`$ across the entire Brillouin zone $`0 < E \le \pi`$.

A second distinct derivative arises when a mass-squared perturbation $`\delta M^2`$ is inserted inside the phase argument $`E \mapsto \sqrt{E^2 + \delta M^2}`$ before taking the chordal trace-log, yielding the circle phase derivative

```text
∂ / ∂(E²) ln(4 sin²(E / 2)) = cot(E / 2) / (2 E) = 1 / E² − ∑_{n ≥ 1} 2 / ((2 π n)² − E²)
```

A third derivative arises when a local Lichnerowicz shift $`\delta(S^2) = R / 4`$ is inserted directly inside the overlap sign-function kernel $`V_{\mathrm{GW}} = -(b I + i S_\mu \gamma_\mu) / \sqrt{b^2 + S^2}`$ at fixed Wilson mass function $`b(k) = \Delta_0(k) / 2 - m_0`$, yielding $`\partial \ln \Delta_{\mathrm{chord}} / \partial(S^2) = -b / (2 r^2 (r + b))`$ with $`r = \sqrt{b^2 + S^2}`$. Because $`b(k) > 0`$ across the high-momentum doubler region ($`\Delta_0(k) > 2 m_0`$), this direct kernel derivative changes sign in the UV half of the Brillouin zone.

Theorem `thm_wig_cotangent_derivative_ordering_and_floquet_positivity` proves the strict pointwise ordering $`0 \le cot(E / 2) / (2 E) < 1 / E^2 < 1 / (4 \sin^2(E / 2))`$ on $`(0, \pi]`$ with $`cot(\pi / 2) / (2 \pi) = 0`$. Gate `WIG-1` confirms the Euler product to $`2.37 \times 10^{-14}`$, the Ginsparg-Wilson circle Poisson sum to $`9.01 \times 10^{-15}`$, and centered finite differences of $`\partial\Gamma_1-loop / \partial M^2`$ on 4D $`D_4`$ to $`1.24 \times 10^{-10}`$, while Gate `WIG-5` verifies the Schwinger proper-time identity $`\int_0^\infty ds K_{\mathrm{chord}}(s) = I_{\mathrm{chord}}`$ to $`3.47 \times 10^{-12}`$.

| Overlap Mass $`m_0`$ | `r_chord` | $`r_{E^2}`$ | `r_excess` ($`n \neq 0`$) | `r_cot` | `r_lichOv` | `N_eff` (Chordal) | `N_eff` ($`E^2`$) | $`\ell_P / a_{\mathrm{vol1}}`$ (Chordal) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.500 | 3.895983 | 2.015633 | 1.880350 | 0.616732 | $`-0.299651`$ | $`+143.007`$ | $`+52.750`$ | 0.0924 |
| 0.700 | 2.052684 | 1.107516 | 0.945167 | 0.397526 | $`-0.351987`$ | $`+54.529`$ | $`+9.161`$ | 0.1497 |
| 0.800 | 1.605061 | 0.887501 | 0.717560 | 0.345524 | $`-0.384382`$ | $`+33.043`$ | $`-1.400`$ | 0.1922 |
| 0.900 | 1.300330 | 0.738568 | 0.561762 | 0.311719 | $`-0.422268`$ | $`+18.416`$ | $`-8.549`$ | 0.2575 |
| 1.000 | 1.084753 | 0.634293 | 0.450460 | 0.289761 | $`-0.467023`$ | $`+8.068`$ | $`-13.554`$ | 0.3891 |
| 1.100 | 0.927866 | 0.559689 | 0.368177 | 0.276049 | $`-0.520464`$ | $`+0.538`$ | $`-17.135`$ | 1.5072 |
| 1.200 | 0.811389 | 0.505783 | 0.305607 | 0.268456 | $`-0.585023`$ | $`-5.053`$ | $`-19.722`$ | Negative `G_ind` |
| 1.500 | 0.608541 | 0.421706 | 0.186835 | 0.272186 | $`-0.885153`$ | $`-14.790`$ | $`-23.758`$ | Negative `G_ind` |

Two exact conclusions follow from Gate `WIG-1`.

1. The $`D_{\mathrm{ov}} = m_0 (I - V_{\mathrm{GW}})`$ lattice action sits on the Ginsparg-Wilson circle and selects the chordal operator $`\Delta_{\mathrm{chord}} = D_{\mathrm{ov}}^{\dagger} D_{\mathrm{ov}}`$ for its Seeley-DeWitt heat kernel. At $`m_0 = 1.0`$, the Ginsparg-Wilson circle chordal-versus-logarithmic dispersion excess contributes $`r_{\mathrm{excess}} = 0.450460`$, adding $`+48 \times 0.450460 = +21.622`$ to `N_eff` and flipping $`\mathrm{SM} + 3 \nu_R`$ induced gravity from repulsive $`-13.554`$ (logarithmic $`E^2`$) to attractive $`+8.068`$ ($`r_{\mathrm{chord}} = 1.084753 > 11/12`$, threshold $`m_0^* = 1.108442`$ versus 0.784176 for $`E^2`$).
2. Inserting a curvature shift directly inside the phase argument ($`r_{\mathrm{cot}} = 0.289761`$, $`N_{\mathrm{eff}} = -30.091`$) or inside the overlap sign-function kernel ($`r_{\mathrm{lichOv}} = -0.467023`$, $`N_{\mathrm{eff}} = -66.417`$ due to $`b(k) > 0`$ UV sign reversal) suppresses the fermionic contribution below $`11/12`$ at $`m_0 = 1`$. Computing the full non-perturbative curved-space overlap graviton vacuum polarization beyond the Seeley-DeWitt heat kernel of $`D_{\mathrm{ov}}^{\dagger} D_{\mathrm{ov}}`$ remains an open Tier-C problem.

## Curved-Horizon Link Entropy Scaling Beyond Nine Qutrits

Gate `WIG-2` pushes exact $`(N_+, N_-, N_0)`$ charge-sector evolution of a `BareBeat`-inspired toy qutrit circuit (two-site pair coins plus four-site $`\pi/9`$ pair-transfer gates, not unmodified $`\mathbb{Z}[\zeta_9][1/6]`$ `BareBeat`) on curved branching trees from $`N = 6`$ ($`\dim = 90`$) through $`N = 8, 9, 10`$ up to $`N = 12`$ ($`\dim = 34{,}650`$), benchmarking every finite-size run against the exact Bianchi-Dona-Page fixed-charge Haar average $`S_{\mathrm{BDP}} = -\sum_k p_k \ln p_k + \sum_k p_k S_{\mathrm{Page}}(d_A(k), d_B(N - k))`$ and the exact hyperbolic $`\{3,4,3,4\}`$ thermodynamic limit ($`|B| / |A| = 18^D \to \infty`$).

For a fixed-density sector $`(\rho_+, \rho_-, \rho_0)`$ as $`|B| / |A| \to \infty`$, the hypergeometric block weights converge to the multinomial distribution $`\rho_+^{k_+} \rho_-^{k_-} \rho_0^{k_0}`$ while every block reduced density matrix approaches the maximally mixed identity $`I_{d_A} / d_A`$. The subsystem reduced state converges exponentially to $`\mathrm{diag}(\rho_+, \rho_-, \rho_0)^{\otimes N_A}`$, locking the exact thermodynamic per-link entropy to the ternary Shannon entropy

```text
lim_{N_B / N_A → ∞} s_link(ρ_+, ρ_-, ρ_0) = H(ρ_+, ρ_-, ρ_0) = −ρ_+ ln ρ_+ − ρ_- ln ρ_- − ρ_0 ln ρ_0 ≤ ln 3
```

Theorem `thm_wig_ternary_filling_entropy_ceiling_and_page_saturation` proves $`0 \le H(\rho_+, \rho_-, \rho_0) \le \ln 3`$ via Gibbs' inequality, verifies exact saturation $`H(1/3, 1/3, 1/3) = \ln 3`$ and vacuum vanishing $`H(0, 0, 1) = 0`$, and bridges the resulting Bekenstein ratio bound to hyperbolic $`\{3,4,3,4\}`$ Page-deficit suppression ($`3^{17} = 129{,}140{,}163`$ per qutrit).

| Balanced Sector and Cut ($`\vert A\vert : \vert B\vert`$) | Sector `dim` | Dynamical $`s_{\mathrm{link}} / \ln 3`$ | Exact $`s_{\mathrm{BDP}} / \ln 3`$ | $`s_{\mathrm{link}} / H_{\mathrm{th}}`$ | Route 1 $`\ell_P / a_{\mathrm{vol1}}`$ |
| --- | --- | --- | --- | --- | --- |
| $`N = 6`$ $`(2,2,2)`$, `2 : 4` (`1 : 2`) | 90 | 90.98% | 95.75% | 90.98% | 0.2887 |
| $`N = 8`$ $`(3,3,2)`$, `2 : 6` (`1 : 3`) | 560 | 96.80% | 97.14% | 98.27% | 0.2799 |
| $`N = 9`$ $`(3,3,3)`$, `3 : 6` (`1 : 2`) | 1,680 | 97.44% | 97.59% | 97.44% | 0.2790 |
| $`N = 10`$ $`(3,3,4)`$, `2 : 8` (`1 : 4`) | 4,200 | 98.33% | 98.48% | 99.20% | 0.2777 |
| $`N = 12`$ $`(4,4,4)`$, `3 : 9` (`1 : 3`) | 34,650 | 99.11% | 99.13% | 99.11% | 0.2766 |
| $`N = 12`$ $`(4,4,4)`$, `2 : 10` (`1 : 5`) | 34,650 | 99.56% | 99.60% | 99.56% | 0.2760 |
| Hyperbolic BDP $`D = 2`$ ($`N = 972`$, $`\vert A\vert = 3`$) | Exact | $`n/a`$ | 99.9999% | 100.00% | 0.2754 |
| Hyperbolic BDP $`D = 3`$ ($`N = 17{,}496`$, $`\vert A\vert = 3`$) | Exact | $`n/a`$ | 100.0000% | 100.00% | 0.2754 |

Across fixed neutral sub-maximal fillings $`(\rho / 2, \rho / 2, 1 - \rho)`$ on $`N = 12`$ ($`|A| = 2`$, $`|B| = 10`$), dynamical curved-tree evolution of the `BareBeat`-inspired toy qutrit circuit tracks the exact Bianchi-Dona-Page curve tightly and converges monotonically onto $`H(\rho / 2, \rho / 2, 1 - \rho)`$.

| Neutral Filling Sector ($`N = 12`$, `2 : 10`) | Excitation $`\rho`$ | $`H_{\mathrm{th}} / \ln 3`$ | Dynamical $`s_{\mathrm{link}} / \ln 3`$ | Exact $`s_{\mathrm{BDP}} / \ln 3`$ | Route 1 $`\ell_P / a_{\mathrm{vol1}}`$ |
| --- | --- | --- | --- | --- | --- |
| $`(1, 1, 10)`$ ($`\dim = 132`$) | 16.67% | 51.53% | 47.00% | 49.33% | 0.4017 |
| $`(2, 2, 8)`$ ($`\dim = 2{,}970`$) | 33.33% | 78.97% | 77.93% | 78.47% | 0.3120 |
| $`(3, 3, 6)`$ ($`\dim = 18{,}480`$) | 50.00% | 94.64% | 94.38% | 94.23% | 0.2835 |
| $`(4, 4, 4)`$ ($`\dim = 34{,}650`$) | 66.67% | 100.00% | 99.56% | 99.60% | 0.2760 |
| Hyperbolic BDP `(0.08, 0.08, 0.84)` ($`N = 10{,}000`$) | 16.00% | 50.12% | $`n/a`$ | 50.12% | 0.3890 |

## Three-Handle Reconciliation of the Planck Ratio

Joint closure of Route 1 (horizon entropy at $`D_3`$ $`S^2`$-average $`\tilde{\sigma}_{\mathrm{vol1}} = 3`$), Route 2 (chordal one-loop induced gravity at $`I_0^{vol1} = 0.1954874121`$), and Route 3 (bare Regge stiffness $`\kappa_R`$) reduces to the single spacing-invariant identity

```text
(σ̃ s_link) / (4 π) = κ_R + (N_eff(m₀) / 12) I₀
```

Theorem `thm_wig_three_handle_planck_ratio_reconciliation` formalizes all three single-handle solutions and the exact trade-off law shifting $`\kappa_R`$ by $`\Delta\kappa`$ while lowering required `N_eff` by $`(12 / I_0) \Delta\kappa`$. Gate `WIG-3` solves each branch numerically and maps the joint closure locus.

| Closure Handle | Fixed Anchors | Exact Solution | Resulting $`\ell_P / a_{\mathrm{vol1}}`$ | Local Sensitivity |
| --- | --- | --- | --- | --- |
| Handle (i) Sub-maximal neutral filling | $`m_0 = 1.0`$, $`\kappa_R = 0`$ | $`\rho^* = 16.00\%`$ ($`s_{\mathrm{link}} = 50.11\% \ln 3`$) | 0.3891 | $`\partial(\ell_P / a) / \partial\rho = -0.831`$ |
| Handle (ii) Overlap mass shift | Balanced $`s_{\mathrm{link}} = \ln 3`$, $`\kappa_R = 0`$ | $`m_0^{sat} = 0.91967`$ ($`E^2`$: 0.65185) | 0.2754 | $`\partial(\ell_P / a) / \partial m_0 = +0.974`$ |
| Handle (iii) Bare Regge stiffness | Balanced $`s_{\mathrm{link}} = \ln 3`$, $`m_0 = 1.0`$ | $`\kappa_R = 0.130839`$ (49.9% bare, 50.1% 1-loop) | 0.2754 | $`\partial(\ell_P / a) / \partial\kappa_R = -0.525`$ |

Along the continuous $`m_0 = 1.0`$ closure curve, varying the neutral horizon excitation density $`\rho`$ from 16.0% ($`s_{\mathrm{link}} = 50.11\% \ln 3`$, $`\kappa_R = 0`$, 100% induced) through 25.0% ($`\kappa_R = 0.044182`$, 74.8% induced) and 35.0% ($`\kappa_R = 0.081048`$, 61.9% induced) to balanced saturation 66.7% ($`\kappa_R = 0.130839`$, 50.1% induced) smoothly interpolates $`\ell_P / a_{\mathrm{vol1}}`$ from 0.3891 down to 0.2754. Because $`N_{\mathrm{eff}}(m_0 = 1) = 8.068 < N_{\mathrm{match}} = 16.0997`$, theorem `thm_wig_three_handle_planck_ratio_reconciliation` proves that saturating $`s_{\mathrm{link}} = \ln 3`$ at $`m_0 = 1.0`$ strictly requires positive bare Regge stiffness $`\kappa_R > 0`$.

## Discrete Warp Selection and Single-Convention Planck-Mass Audit

On $`\{3,4,3,4\}`$, the exact cell-center hop warp factor is $`\lambda = 3 + 2 \sqrt{2} = (1 + \sqrt{2})^2 = 5.828427`$ ($`\eta_0 = arccosh(3) = \ln \lambda = 1.762747`$), yielding $`\lambda^{-20} = 4.8862 \times 10^{-16}`$ and $`\lambda^{-160} = 3.2492 \times 10^{-123}`$. Against version-locked PDG 2024, CODATA 2022, and Planck 2018 values, $`\Lambda \ell_P^2 = 2.845 \times 10^{-122}`$ ($`k_\Lambda = 79.38`$) and Gibbons-Hawking de Sitter entropy $`S_{\mathrm{dS}} = 3 \pi / (\Lambda \ell_P^2) = 3.313 \times 10^{122}`$.

Testing the $`k_\Lambda = 4 k_{\mathrm{EW}}`$ scaling relation ($`(v_{\mathrm{EW}} / M_{\mathrm{Pl}})^8`$ versus $`\rho_\Lambda / M_{\mathrm{Pl}}^4`$) in a single consistent Planck-mass convention exposes a large numerical mismatch that was previously masked by mixing reduced $`M_{\mathrm{Pl},\mathrm{red}}`$ for $`v_{\mathrm{EW}}`$ with full $`M_{\mathrm{Pl}}`$ for $`\rho_\Lambda`$:

| Consistent Planck-Mass Convention | $`(v_{\mathrm{EW}} / M_{\mathrm{Pl}})^8`$ ($`4 k_{\mathrm{EW}}`$) | $`\rho_\Lambda / M_{\mathrm{Pl}}^4`$ ($`k_\Lambda`$) | Exact Ratio Mismatch | Shell Mismatch $`4 k_{\mathrm{EW}} - k_\Lambda`$ |
| --- | --- | --- | --- | --- |
| Reduced Planck mass $`M_{\mathrm{Pl},\mathrm{red}} = M_{\mathrm{Pl}} / \sqrt{8 \pi}`$ | $`1.092 \times 10^{-128}`$ (83.57) | $`7.151 \times 10^{-121}`$ (78.47) | $`6.55 \times 10^7`$ | 5.10 shells |
| Full Planck mass $`M_{\mathrm{Pl}} = \sqrt{\hbar c / G_N}`$ | $`2.736 \times 10^{-134}`$ (87.23) | $`1.132 \times 10^{-123}`$ (80.30) | $`4.14 \times 10^{10}`$ | 6.93 shells |

Gate `WIG-4` and theorem `thm_wig_3434_warp_hierarchy_and_foata_slope_separation` separate what $`\{3,4,3,4\}`$ proves algebraically from what fails or remains open.

1. The identity $`(\lambda^{-1k})^8 = (\lambda^{-1(4 k)})^2`$ is purely an algebraic power law ($`8 k = 2 (4 k)`$). In any consistent Planck-mass convention, $`(v_{\mathrm{EW}} / M_{\mathrm{Pl}})^8`$ underpredicts $`\rho_\Lambda / M_{\mathrm{Pl}}^4`$ by $`6.55 \times 10^7`$ (5.10 shells in $`M_{\mathrm{Pl},\mathrm{red}}`$) to $`4.14 \times 10^{10}`$ (6.93 shells in full $`M_{\mathrm{Pl}}`$). The earlier $`m_\nu \sim v_{\mathrm{EW}}^2 / M_{\mathrm{Pl}}`$ seesaw rationalization is explicitly withdrawn because it contradicts the heavy right-handed neutrino seesaw scale $`M_R = 1.436 \times 10^{11}\,\mathrm{GeV}`$ and does not close the cosmological constant problem.
2. The exact $`\{3,4,3,4\}`$ Cartier-Foata cubic $`foataCubic(x) = x^3 - 21 x^2 + 51 x - 23`$ satisfies $`foataCubic(18) = -77 < 0 < foataCubic(18.28)`$ (proved directly in Lean) with dominant shell-growth root $`\gamma_{3434} = 18.27870777 < 18.28 < 33 < \lambda^2 = 17 + 12 \sqrt{2} = 33.970563`$. The combinatorial horizon depth `k_hor` needed to match $`S_{\mathrm{dS}} \sim \lambda^{2 k_\Lambda}`$ exceeds $`k_\Lambda`$ strictly by the irrational slope ratio $`\ln(\lambda^2) / \ln(\gamma_{3434}) = 1.213288`$ (1.219737 against the $`18^k`$ lower bound), placing $`k_\Lambda = 80`$ at $`k_{\mathrm{hor}} = 97.69`$ shells (96.95 for observed $`S_{\mathrm{dS}}`$).
3. Single-equation de Sitter horizon matching $`c_0 \gamma_{3434}^{k_{\mathrm{hor}}} \ln 3 = 3 \pi \lambda^{2 k_\Lambda}`$ is one linear relation in two depths $`(k_\Lambda, k_{\mathrm{hor}})`$. Theorem `thm_wig_3434_warp_hierarchy_and_foata_slope_separation` proves that a unique real $`k_{\mathrm{hor}}(k_\Lambda)`$ exists for every real $`k_\Lambda`$, so horizon-entropy counting locks the slope $`2 \ln \lambda / \ln \gamma_{3434}`$ without selecting $`k_\Lambda = 80`$ uniquely.
4. Intrinsic $`\{3,4,3,4\}`$ adjacency and Laplacian spectral ratios ($`\rho / 24 = 0.4768`$, normalized gap $`1 - \rho / 24 = 0.5232`$, $`\gamma_{3434} = 18.2787`$) are all $`O(1)`$ and do not generate $`k_{\mathrm{EW}} = 20`$ on their own. The only small dimensionless bare-beat invariant is the $`M_{\mathrm{pair}}(\zeta_{18})`$ cyclotomic gap $`|1 - \zeta_{18}|^2 = 2 - 2 \cos(\pi / 9) = 0.120615`$, whose Goldberger-Wise scaling $`\varepsilon = \sqrt{4 + |1 - \zeta_{18}|^2} - 2 = 0.029930`$ gives $`1 / (\varepsilon \eta_0) = 18.95`$ (20.82 when multiplied by $`\ln 3`$). Because no derivation currently maps $`|1 - \zeta_{18}|^2`$ to a 5D bulk radion mass squared or fixes the $`O(1)`$ brane VEV ratio, the absolute integers $`k_{\mathrm{EW}}`$ and $`k_\Lambda`$ remain open stabilization problems.

## Formal Verification Summary and Open Boundaries

All five public headline theorems in `code/proof/Vibe/WalkInducedGravityAndHorizonEntropy.lean` include explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes.

| Theorem (`Vibe.WalkInducedGravityAndHorizonEntropy`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket` | $`4 \sin^2(E/2) = 2 - 2 \cos E`$, 4th-order Taylor bracket, $`1/12 - E^2/360 < 1/\omega_{\mathrm{chord}}^2 - 1/E^2`$ on $`(0, \pi]`$ | Non-perturbative curved-space overlap graviton vacuum polarization |
| `thm_wig_cotangent_derivative_ordering_and_floquet_positivity` | $`0 \le cot(E/2)/(2 E) < 1/E^2 < 1/(4 \sin^2(E/2))`$ on $`(0, \pi]`$ and exact $`E = \pi`$ vanishing | Full curved-metric insertion inside the overlap sign-function kernel |
| `thm_wig_ternary_filling_entropy_ceiling_and_page_saturation` | Gibbs ceiling $`0 \le H(\rho_+, \rho_-, \rho_0) \le \ln 3`$, balanced/vacuum values, Bekenstein & Page bounds | Infinite-volume non-perturbative curved black-hole horizon equilibrium |
| `thm_wig_three_handle_planck_ratio_reconciliation` | Exact closed-form solutions for $`(s_{\mathrm{link}}, m_0, \kappa_R)`$, $`\kappa_R > 0 \leftrightarrow N_{\mathrm{eff}} < N_{\mathrm{match}}`$, $`12/I_0`$ trade-off | Dynamical selection among Handle (i), Handle (ii), and Handle (iii) |
| `thm_wig_3434_warp_hierarchy_and_foata_slope_separation` | $`(\lambda^{-1k})^8 = (\lambda^{-1(4 k)})^2`$, $`foataCubic 18 < 0 < foataCubic (1828/100)`$, $`\ln(\lambda^2)/\ln(18.28) > 1`$, horizon underdetermination | First-principles stabilization pinning $`k_{\mathrm{EW}}`$ and closing the 5.10 to 6.93 shell $`\Lambda`$ mismatch |
