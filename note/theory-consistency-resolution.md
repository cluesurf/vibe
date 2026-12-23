# Cross-Sector Consistency Resolution Across the Five Theoretical Walls

Matching the Planck length to the microscopic $`\{3,4,3,4\}`$ and $`D_4`$ mesh spacing across horizon entropy (Route 1), Sakharov one-loop induced gravity (Route 2), and bare Regge geometry (Route 3) exposed five cross-sector walls. Each wall tests whether separate sectors of Vibe Theory agree quantitatively or collide.

1. On 4D $`D_4`$, Wilson-Dirac fermions at $`r_W = 1`$ yielded $`I_W / I_0 = 0.916175 < 11/12`$, flipping the induced Newton constant `G_ind` negative for both the minimal Standard Model and the Standard Model plus three right-handed neutrinos.
2. Earlier single-beat checks on the microscopic bare-beat rule $`U = S \circ \Phi_{\mathrm{odd}} \circ D \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ D \circ \Phi_{\mathrm{odd}}`$ gave 51.19% of $`\ln 3`$ for a lone excitation and 5.96% of $`\ln 3`$ for an identical pair, leaving multi-beat dynamical entanglement uncomputed.
3. Heavy UV fermion towers used to induce gauge stiffness $`1 / g_0^2`$ ($`48 \times 16`$ Dirac fermions, $`N_{\mathrm{eff}} = 1360`$) and extended $`\mathrm{Spin}(10)`$ Higgs sectors (307 scalars, $`N_{\mathrm{eff}} = 175`$) exceeded the single-qutrit Bekenstein species ceiling ($`N_{\mathrm{eff}} \le 16.10`$) at microscopic spacing $`a = a_0`$.
4. Hyperbolic hierarchy discussions required an exact audit separating the $`\{3,4,3,4\}`$ cell-center hop distance `arccosh(3)` from the 24-cell inradius `arccosh(√2)` and the distinct constant `arccosh(2)`.
5. Remaining gaps across the 41-item master closure ledger needed a single partition separating unconditionally proved identities, conditional mathematical constraints, and irreducible open physics boundaries.

All numerical results below are reproduced by `test/verify/theory-consistency-closure.ts` (seven deterministic fail-closed gates), alongside `test/verify/planck-length-mesh-ratio.ts`. Every exact algebraic and $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ geometric theorem is formalized in `code/proof/Vibe/PlanckLengthMeshRatio.lean` (eight theorems, zero placeholders, zero custom axioms).

## Wall 1 on the 4D $`D_4`$ Fermion Heat Kernel and Induced Newton Sign

In Sakharov one-loop induced gravity on a 4D lattice with scalar and Feynman-gauge vector tadpole $`I_0`$ and fermion tadpole $`I_{1/2} = r \cdot I_0`$, the effective minimally coupled species count is

```text
N_eff(r) = N₀ (1 − 6 ξ) + N_Weyl · r − 4 N₁
```

Theorem `thm_plm_fermion_ratio_positivity_criterion` proves that $`N_{\mathrm{eff}}(r) > 0`$ holds if and only if $`r > (4 N_1 - N_0 (1 - 6 \xi)) / N_{\mathrm{Weyl}}`$. At minimal Higgs coupling $`\xi = 0`$, positive induced gravity ($`G_{\mathrm{ind}} > 0`$) requires $`r > 11/12 = 0.916667`$ for $`\mathrm{SM} + 3 \nu_R`$ (`4 H, 48 W, 12 V`), $`r > 44/45 = 0.977778`$ for the minimal Standard Model (`4 H, 45 W, 12 V`), and $`r > 85/24 = 3.541667`$ for minimal $`\mathrm{Spin}(10)`$ (`10 H, 48 W, 45 V`).

Evaluating $`r = I_{1/2} / I_0`$ on the $`S_4`$-reduced 4D $`D_4`$ Brillouin zone across $`L \in \{16, 24, 32, 48, 64\}`$ with Neville extrapolation in $`1 / L^2`$ classifies all four physically distinct discrete fermion operators cleanly.

| Discrete 4D $`D_4`$ Fermion Operator | $`I_{1/2} / I_0`$ | Minimal SM `N_eff` | $`\mathrm{SM} + 3 \nu_R`$ `N_eff` | $`\mathrm{SM} + 3 \nu_R`$ $`\ell_P / a_{\mathrm{vol1}}`$ | Sign Status ($`\kappa_R = 0`$) |
| --- | --- | --- | --- | --- | --- |
| Wilson-Dirac ($`r_W = 1.000`$) | 0.916175 | $`-2.772`$ | $`-0.024`$ | Negative `G_ind` | Knife-edge negative (0.054% below $`11/12`$) |
| Wilson-Dirac ($`r_W = 0.900`$) | 1.084383 | $`+4.797`$ | $`+8.050`$ | 0.3895 | Positive for both spectra |
| Neuberger Overlap ($`m_0 = 1.000`$, $`r_W = 1`$) | 1.084753 | $`+4.814`$ | $`+8.068`$ | 0.3891 | Positive for both spectra |
| Neuberger Overlap ($`m_0 = 1.500`$, $`r_W = 1`$) | 0.608541 | $`-16.616`$ | $`-14.790`$ | Negative `G_ind` | Negative above $`m_0^* = 1.1084`$ |
| Naive or Staggered ($`r_W = 0`$, 48 cones) | 0.7034 per cone (0.0129 IR-wt) | Negative | Negative | Negative `G_ind` | Negative ($`\mathbb{Z}^4`$ exact 0.2500) |
| 24-port isotropic walk $`\omega^2 = 2 (2 - 2 \cos E)`$ | 1.000000 | $`+1.000`$ | $`+4.000`$ | 0.5525 | Exact universal positive |
| 24-port isotropic walk $`E(k)^2 = 2 arccos(1 - \Delta_0/4)^2`$ | 0.828226 | $`-6.730`$ | $`-4.245`$ | Negative `G_ind` | Negative ($`\theta^2 > 2(1 - \cos \theta)`$) |
| Unitary Wilson walk $`E_W(k)^2`$ | 0.739815 | $`-10.708`$ | $`-8.489`$ | Negative `G_ind` | Negative |

Four quantitative conclusions resolve Wall 1 without ambiguity.

1. The negative sign at $`r_W = 1`$ Wilson-Dirac was a knife-edge artifact of the Wilson parameter. Because $`I_W(r_W) / I_0`$ decreases monotonically with $`r_W`$, bisection pins the exact sign-crossing thresholds at $`r_W^* = 0.999667`$ ($`\mathrm{SM} + 3 \nu_R`$, only 0.033% below unity) and $`r_W^{**} = 0.960256`$ (minimal SM). Any sub-critical Wilson parameter $`0 < r_W < 0.999667`$ restores strictly positive `G_ind` for $`\mathrm{SM} + 3 \nu_R`$.
2. Replacing Wilson fermions with exact chiral Neuberger Overlap (Ginsparg-Wilson) fermions $`D_{\mathrm{ov}}(p) = m_0 (1 + A(p) / \sqrt{A(p)^{\dagger} A(p)})`$ inside the exact doubler-free topological window $`0 < m_0 < 2`$ ($`\min M_W = 2`$ at the $`(\pi, 0, 0, 0)`$ and $`(\pi/2)^4`$ doubler points) restores strictly positive `G_ind` across the entire canonical lower half of the window. At the exact midpoint $`m_0 = 1`$, $`I_{\mathrm{ov}} / I_0 = 1.084753`$, yielding $`N_{\mathrm{eff}} = +4.814`$ ($`\ell_P / a_{\mathrm{vol1}} = 0.5037`$) for minimal SM and $`N_{\mathrm{eff}} = +8.068`$ ($`\ell_P / a_{\mathrm{vol1}} = 0.3891`$, $`a_{\mathrm{vol1}} / \ell_P = 2.570`$) for $`\mathrm{SM} + 3 \nu_R`$. Exact bisection fixes the positive-gravity chiral overlap windows at $`0 < m_0 < 1.108442`$ ($`\mathrm{SM} + 3 \nu_R`$) and $`0 < m_0 < 1.064765`$ (minimal SM), crossing universal equality $`I_{\mathrm{ov}} / I_0 = 1`$ at $`m_0 = 1.050206`$.
3. Naive and staggered fermions ($`r_W = 0`$) fail on both lattices. On $`\mathbb{Z}^4`$, halving the Brillouin zone across 16 isotropic tastes gives $`I_{per-taste} / I_0 = 1/4 = 0.25`$ exactly. On $`D_4`$, $`S_\mu(p) = (1/3) \sin p_\mu \sum_{\nu \neq \mu} \cos p_\nu`$ produces 48 discrete Dirac cones across five symmetry orbits (1 origin cone of slope 1, 4 anisotropic $`(\pi, 0, 0, 0)`$ cones, 3 isotropic $`(\pi, \pi, 0, 0)`$ cones of slope $`1/3`$, 8 $`(\pm\pi/2)^4`$ cones, and 32 $`(\pm2\pi/3, \pm2\pi/3, \pm2\pi/3, 0)`$ cones) with total IR Jacobian weight `2616`. Both the unweighted per-cone average (0.7034) and the IR-normalized ratio (0.0129) sit well below $`11/12`$.
4. Unitary 24-port $`D_4`$ quantum-walk dispersion splits by operator definition. The discrete kinetic operator $`\omega^2_{\mathrm{walk}}(k) = 2 (2 - 2 \cos E(k))`$ for the isotropic 24-root walk $`\cos E(k) = (1/24) \sum_r \cos(r \cdot k) = 1 - \Delta_0(k)/4`$ equals $`\Delta_0(k)`$ identically across the entire Brillouin zone ($`I / I_0 = 1.000000`$, giving $`\mathrm{SM} + 3 \nu_R`$ $`\ell_P / a_{\mathrm{vol1}} = 0.5525`$). By contrast, squaring the eigenfrequency directly ($`\Delta_{E^2}(k) = 2 [arccos(1 - \Delta_0(k)/4)]^2`$) suppresses UV modes because $`\theta^2 > 2 (1 - \cos \theta)`$ on $`(0, \pi]`$, yielding $`I / I_0 = 0.828226 < 11/12`$. Meanwhile, the bare single-vibe `BareBeat` coin $`C = D^2`$ along a single line obeys $`\cos E(k) = (1/2) \cos(k \cdot r)`$, carrying an intrinsic mass gap $`E(0) = \pi/3`$ rather than a massless chiral mode.

Pure one-loop induced gravity ($`\kappa_R = 0`$) on 4D $`D_4`$ is UV-action selective rather than universally negative. Exact chiral overlap fermions at $`m_0 = 1`$ (or $`0 < m_0 < 1.1084`$) and $`\omega^2_{\mathrm{walk}} = 2 (2 - 2 \cos E)`$ universal walks both give strictly positive Newton gravity for $`\mathrm{SM} + 3 \nu_R`$ without requiring extra scalars or a nonzero bare Regge term, whereas minimal $`\mathrm{Spin}(10)`$ (`10 H`) still requires either $`N_0 > 132`$ scalars or $`\kappa_R > 0`$.

## Wall 2 on Dynamical Multi-Beat `BareBeat` Entanglement Across a Cut

To test what entropy per cut link $`s_{\mathrm{link}}(t)`$ the microscopic unitary rule $`U = S \circ \Phi_{\mathrm{odd}} \circ D \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ D \circ \Phi_{\mathrm{odd}}`$ dynamically builds beyond a single beat, `test/verify/theory-consistency-closure.ts` evaluates both live multi-beat `code/rule/bare-beat.ts` trajectories over exact $`\mathbb{Z}[\zeta_9][1/6]`$ arithmetic and finite-density multi-qutrit unitary lattices ($`3^8 = 6561`$ states, $`t = 1\text{–}16`$ beats).

A structural conservation law governs every finite-density `BareBeat` state. Every layer in $`U`$ ($`\Phi_{\mathrm{odd}}`$, $`D`$, $`K`$, $`M_{\mathrm{pair}}`$, $`M_{\mathrm{meet}}`$, $`S`$) preserves both the total $`+1`$ count $`N_+`$ and the total $`-1`$ count $`N_-`$ independently. On a cut with tone filling fractions $`(\rho_+, \rho_-, \rho_0)`$, the single-link von Neumann entropy cannot exceed the charge-sector Shannon ceiling

```text
s_max(ρ_+, ρ_-, ρ₀) = −ρ_+ ln ρ_+ − ρ_- ln ρ_- − ρ₀ ln ρ₀ ≤ ln 3
```

Saturating $`\ln 3`$ requires balanced `(1/3, 1/3, 1/3)` filling rather than the sparse $`|V_1\rangle`$ vacuum ($`\rho_0 = 1`$, $`s_{\mathrm{link}} = 0`$).

| Dynamical `BareBeat` System and Bipartition | Beats $`t`$ | Measured `s_link` (nats) | Fraction of $`\ln d`$ | Route 1 $`\ell_P / a_{\mathrm{vol1}}`$ ($`D_3 S^2`$) |
| --- | --- | --- | --- | --- |
| Live `BareBeat` vacuum $`\vert V_1\rangle`$ ($`x_0 \le 0 \Vert x_0 > 0`$) | `1..16` | 0.000000 | 0.00% of $`\ln 3`$ | Infinite ($`S = 0`$) |
| Live `BareBeat` 1-vibe Fock state ($`D^2 = C`$) | `1..16` mean | 0.629853 (total cut) | 57.33% of $`\ln 3`$ ($`\le \ln 2`$) | Single-particle bound |
| Live `BareBeat` 2-vibe opposite-role ($`M_{\mathrm{meet}}`$) | `1..8` max | 1.593236 (total cut) | 145.02% of $`\ln 3`$ (rank 55) | Multi-link entanglement |
| Live `BareBeat` 2-vibe identical pair ($`M_{\mathrm{pair}}`$) | $`1 \to 4`$ | $`0.065445 \to 0.773672`$ | $`5.96\% \to 70.42\%`$ of $`\ln 3`$ | Transient resolved by $`t = 4`$ |
| 8-qutrit 4-dock 1-line ring (balanced $`(3,3,2)`$, per edge $`S/2`$) | `5..16` mean | 0.615014 | 55.98% of $`\ln 3`$ | 0.3681 |
| 8-qutrit 4-dock 1-line ring (balanced $`(3,3,2)`$, per slot $`S/4`$) | `5..16` mean | 0.307507 | 27.99% of $`\ln 3`$ | 0.5206 |
| 8-qutrit 2-dock 2-line plus $`M_{\mathrm{pair}}(\zeta_{18})`$ (per link $`S/2`$) | `5..16` mean | 0.824809 | 75.08% of $`\ln 3`$ | 0.3179 |
| Exact Page curve (`12 \| 12` 24-cell equator, $`d = 3`$) | Haar steady | 1.056946 | 96.21% of $`\ln 3`$ | 0.2808 |
| Exact Page curve (`12 \| 12` 24-cell equator, $`d = 19`$) | Haar steady | 2.902772 | 98.58% of $`\ln 19`$ | 0.1694 |
| 5-uniform $`[[24, 1, 8]]_3`$ holographic stabilizer code | Code state | 1.098612 | 100.00% of $`\ln 3`$ | 0.2754 |

Three physical findings emerge from these measurements.

1. The tiny 5.96% value at $`t = 1`$ for the identical two-vibe pair was strictly a one-beat transient before $`D`$ and $`S`$ spread the $`M_{\mathrm{pair}}(\zeta_{18})`$ branches across the cut. By $`t = 4`$, entanglement rises monotonically more than elevenfold to 0.7737 nats (70.42% of $`\ln 3`$, Schmidt rank 169), while $`M_{\mathrm{meet}}`$ role mixing exceeds $`\ln 3`$ across the full cut by $`t = 4`$ (1.129 nats) and reaches 1.593 nats by $`t = 7`$.
2. On a decoupled 1D line, `BareBeat` is Yang-Baxter integrable and equilibrates below the Haar Page value at 55.98% of $`\ln 3`$ per undirected cut edge (27.99% per directed slot). Turning on inter-line coupling $`M_{\mathrm{pair}}(\zeta_{18})`$ breaks 1D integrability and lifts late-time per-link entanglement to 75.08% of $`\ln 3`$, bridging toward the 96.21% 24-cell equator Page curve and the 100% 5-uniform $`[[24, 1, 8]]_3`$ code bound.
3. Plugging the dynamical `BareBeat` values into $`\ell_P / a_{\mathrm{vol1}} = 1 / (2 \sqrt{3 s_{\mathrm{link}}})`$ matches Route 2 without any bare Regge tuning ($`\kappa_R = 0`$). The per-edge dynamical ring value (55.98% of $`\ln 3`$, $`\ell_P / a_{\mathrm{vol1}} = 0.3681`$) sits within 5.7% of canonical $`m_0 = 1`$ Neuberger overlap $`\mathrm{SM} + 3 \nu_R`$ ($`\ell_P / a_{\mathrm{vol1}} = 0.3891`$, exact match at 50.11% of $`\ln 3`$). Likewise, the per-slot value (27.99% of $`\ln 3`$, $`\ell_P / a_{\mathrm{vol1}} = 0.5206`$) sits within 6.1% of universal-walk $`\mathrm{SM} + 3 \nu_R`$ ($`\ell_P / a_{\mathrm{vol1}} = 0.5525`$, exact match at 24.85% of $`\ln 3`$).

## Wall 3 on the Dvali Species Ceiling and Heavy UV Towers

At microscopic spacing $`a = a_0`$ with $`D_3`$ $`S^2`$-average cut density $`\tilde{\sigma}_{\mathrm{vol1}} = 3`$ and $`D_4`$ scalar tadpole $`I_0^{vol1} = 0.1954874121`$, single-qutrit ($`d = 3`$) Bekenstein consistency caps the effective induced species count at $`N_{\mathrm{crit}}(3) = (3 \tilde{\sigma} \ln 3) / (\pi I_0) = 16.0997`$ (and $`N_{\mathrm{crit}}(19) = 43.1496`$ for 19-state 9-role single-dock ports). Both $`\mathrm{Spin}(10) + 307 H`$ ($`N_{\mathrm{eff}} = 175`$) and the $`48 \times 16`$ Dirac UV fermion tower used in `test/verify/induced-uv-tomboulis.ts` ($`N_{\mathrm{eff}} = 1360`$ universal, `1231.24` Wilson $`r_W = 1`$) violate this microscopic bound.

Theorem `thm_plm_dvali_coarse_graining_and_regge_tightening` proves the exact algebraic boundary governing every possible resolution.

1. Positive bare Regge stiffness $`\kappa_R > 0`$ cannot relieve a Dvali species violation. Because $`(\tilde{\sigma} s_{\mathrm{link}}) / (4 \pi) = \kappa_R + (N_{\mathrm{eff}} / 12) I_0`$, any $`\kappa_R \ge 0`$ forces $`N_{\mathrm{eff}} \le N_{\mathrm{crit}} - (12 / I_0) \kappa_R`$, which is strictly tighter for every $`\kappa_R > 0`$ (for example, $`\kappa_R = 0.1`$ reduces the $`\mathbb{Z}_3`$ ceiling from 16.10 down to 9.96). Negative bare Regge stiffness $`\kappa_R < 0`$ is excluded by Euclidean reflection positivity.
2. Coarse-graining the effective field theory to a composite block spacing $`a_{\mathrm{UV}} = b \cdot a_0`$ ($`b \ge 1`$ microscopic mesh hops) encloses $`b^2`$ microscopic qutrit links per coarse horizon face, transforming the consistency law to $`(b^2 \tilde{\sigma} s_{\mathrm{link}}) / (4 \pi) = \kappa_R + (N_{\mathrm{eff}} / 12) I_0`$. At $`\kappa_R = 0`$, exact Bekenstein consistency ($`s_{\mathrm{link}} \le \ln d_{\mathrm{port}}`$) holds if and only if $`b \ge b_{\mathrm{min}} = \sqrt{N_{\mathrm{eff}} / N_{\mathrm{crit}}(d_{\mathrm{port}})}`$.
3. Equivalently, keeping $`a_{\mathrm{UV}} = a_0`$ ($`b = 1`$) requires composite multi-trit cut ports of dimension $`d_{\mathrm{port}} = 3^m`$ with $`m \ge m_{\mathrm{min}} = \lceil N_{\mathrm{eff}} / N_{\mathrm{crit}}(3)\rceil`$.

Evaluating the joint $`(1 / g_0^2, 1 / G_{\mathrm{eff}}, S_{\mathrm{BH}} / A)`$ compatibility equations against the live $`D_4`$ one-loop gauge vacuum polarization artifact (`code/compute/physics/induced-uv-tomboulis-rust/results-full.json`, requiring $`1 / g_0^2 = 5.613251`$ for $`\mathrm{SO}(10)`$ unification to match PDG $`\alpha_{\mathrm{EM}}^{-1}(M_Z) = 127.951 \pm 0.009`$) isolates three self-consistent branches anchored at $`a_0^{-1} = (\ell_P / a_0) M_{\mathrm{Pl},\mathrm{full}} = 3.3625 \times 10^{18}\,\mathrm{GeV}`$ (saturated $`\mathbb{Z}_3`$).

| Matter Branch | `N_eff` | $`\mathbb{Z}_3`$ `b_min` (hops) | $`\mathbb{Z}_3`$ `m_min` (trits) | 19-Role `b_min` | $`a_{\mathrm{UV}}^{-1}`$ at `b_min` | $`1 / g_0^2`$ Status |
| --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SM} + 3 \nu_R`$ (walk / univ) | 4.0 | 1.000 | 1 | 1.000 | $`3.36 \times 10^{18}\,\mathrm{GeV}`$ | Bare $`1 / g_0^2`$ required (3 Weyl 16s induce $`< 0.3\%`$) |
| $`\mathrm{SM} + 3 \nu_R`$ (overlap $`m_0 = 1`$) | 8.1 | 1.000 | 1 | 1.000 | $`3.36 \times 10^{18}\,\mathrm{GeV}`$ | Bare $`1 / g_0^2`$ required ($`< 0.3\%`$ induced) |
| 24 bare port modes | 24.0 | 1.221 | 2 | 1.000 | $`2.75 \times 10^{18}\,\mathrm{GeV}`$ | Bare $`1 / g_0^2`$ required |
| $`\mathrm{Spin}(10) + 307 H`$ | 175.0 | 3.297 | 11 | 2.014 | $`1.02 \times 10^{18}\,\mathrm{GeV}`$ | Bare $`1 / g_0^2`$ required ($`a_{\mathrm{UV}}^{-1} \approx 50 M_{\mathrm{GUT}}`$) |
| $`48 \times 16`$ Dirac (univ) | `1360.0` | 9.191 | 85 | 5.614 | $`3.66 \times 10^{17}\,\mathrm{GeV}`$ | Induced $`1 / g_0^2 = 5.613`$ at $`M_{\mathrm{heavy}} = 1.24 \times 10^{16}\,\mathrm{GeV}`$ |
| $`48 \times 16`$ Dirac (Wilson $`r_W = 1`$) | `1231.2` | 8.745 | 77 | 5.342 | $`3.85 \times 10^{17}\,\mathrm{GeV}`$ | Induced $`1 / g_0^2 = 5.613`$ at $`M_{\mathrm{heavy}} = 1.30 \times 10^{16}\,\mathrm{GeV}`$ |

Two structural consequences stand out. First, at $`b = 1`$, $`\mathrm{SM} + 3 \nu_R`$ is Bekenstein-consistent directly on single $`\mathbb{Z}_3`$ ports (4.0 or $`8.1 \le 16.10`$), which mathematically rules out inducing $`1 / g_0^2 = 5.613`$ via a heavy $`48 \times 16`$ fermion tower at $`a = a_0`$ and forces a bare lattice gauge coupling on the $`b = 1`$ branch. Second, if the effective $`\mathrm{SO}(10)`$ field theory with $`48 \times 16`$ Dirac fermions sits at coarse-graining block size $`b \approx 9`$ to 10 microscopic hops ($`a_{\mathrm{UV}}^{-1} \approx 3.4 \times 10^{17}`$ to $`3.8 \times 10^{17}\,\mathrm{GeV}`$), the Bekenstein bound is restored identically AND the required induced-gauge fermion mass $`M a_{\mathrm{UV}} = 0.033814`$ maps to $`M_{\mathrm{heavy}} = 1.24 \times 10^{16}`$ to $`1.30 \times 10^{16}\,\mathrm{GeV}`$, landing directly on the $`\mathrm{SO}(10)`$ grand unification scale (with finite-mass Sakharov shift $`\Delta I / I = 0.0125\%`$). This establishes exact joint mathematical compatibility while keeping the open boundary explicit: unmodified bare $`U`$ does not derive a $`48 \times 16`$ fermion tower or its 0.082% mass-ratio lock.

## Wall 4 on $`\{3,4,3,4\}`$ Hyperbolic Geometry and the `arccosh(3)` Audit

Theorem `thm_plm_coxeter_3434_exact_hop_and_inradius` bridges `PlanckLengthMeshRatio.lean` directly to the exact $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ Coxeter form `2 B` in `Vibe.CoxeterTransport`. Across all 24 facets $`a \in Fin 24`$ of the base 24-cell centered at $`c_0 = (2, 4, 3\sqrt{2}, 2\sqrt{2}, 1)`$ with facet normals $`n_a`$ and adjacent cell centers $`k_a c_0 = c_0 + 2 n_a`$, exact integer arithmetic proves:

1. $`2 B(c_0, c_0) = -2`$, so $`c_0`$ is a unit timelike point ($`B(c_0, c_0) = -1`$) on $`\mathbb{H}^4`$.
2. $`2 B(k_a c_0, c_0) = -6`$ for all 24 neighbors, so $`cosh \eta_0 = -B(k_a c_0, c_0) = 3`$, fixing the exact $`\{3,4,3,4\}`$ cell-center hop distance at $`\eta_0 = arccosh(3) = \ln(3 + 2 \sqrt{2}) = 1.762747`$ and per-shell warp factor $`\lambda = 3 + 2 \sqrt{2} = (1 + \sqrt{2})^2 = 5.828427`$.
3. For every facet midpoint vector $`m_a = c_0 + n_a \in \mathbb{Z}[\sqrt{2}]^5`$, $`2 B(m_a, n_a) = 0`$ (the point lies strictly on the facet hyperplane), $`2 B(m_a, m_a) = -4`$, and $`2 B(m_a, c_0) = -4`$. Unit-normalizing $`f_a = m_a / \sqrt{2}`$ yields $`B(f_a, f_a) = -1`$ and $`cosh r_{\mathrm{in}} = -B(f_a, c_0) = \sqrt{2}`$, fixing the exact 24-cell inradius at $`r_{\mathrm{in}} = arccosh(\sqrt{2}) = \ln(1 + \sqrt{2}) = \eta_0 / 2 = 0.881374`$ via $`2 (\sqrt{2})^2 - 1 = 3`$.

A repository-wide audit across all seven active $`\{3,4,3,4\}`$ geometry and hierarchy files checked by `TC-4` confirms zero misattributions of `arccosh(2)` to $`\{3,4,3,4\}`$ (retired legacy wrappers `AllLoopLorentzAndScaleHierarchy.lean`, `HyperbolicHierarchyAndD4Matching.lean`, and `YukawaHierarchy.lean` are preserved under tag `v2.9.0`). Every occurrence of $`2 + \sqrt{3} = \exp(arccosh(2))`$ in the active codebase belongs to a distinct lower-dimensional or algebraic object.

| Module or File | Quantity | Exact Value | Geometric Role |
| --- | --- | --- | --- |
| `Vibe/CoxeterTransport.lean` | $`2 B(k_a c_0, c_0) = -6`$ | $`cosh \eta_0 = 3`$, $`\eta_0 = 1.762747`$ | Exact $`\{3,4,3,4\}`$ cell-center hop |
| `Vibe/CurvedHoneycombBridge.lean` | $`2 B(W c_0, W c_0) = -2`$ | Shells $`[1, 24, 456, 8376]`$ | Exact $`\{3,4,3,4\}`$ ball growth and $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ norm |
| `Vibe/CurvedHoneycombDiracWalk.lean` | $`cosh \eta_0 = 3`$, $`sinh \eta_0 = 2 \sqrt{2}`$ | $`\eta_0 = 1.762747`$ | Exact $`\{3,4,3,4\}`$ $`\mathrm{Spin}(4,1)`$ boost |
| `Vibe/LoopLorentzProtectionAndHierarchy.lean` | $`\eta_0 = \ln(3 + 2 \sqrt{2})`$ | $`cosh \eta_0 = 3`$, $`\Theta(\eta_0) = 2 \pi / 3`$ | Exact $`\{3,4,3,4\}`$ hop rapidity and geodesic rhombus holonomy |
| `Vibe/HyperbolicMorphismsAndDistortion.lean` | $`sinh \ell_{3434} = 2 \sqrt{2} \notin \mathbb{Q}(\sqrt{5})`$ | $`2 B = -2 - 16 \lVert k \rVert^2`$ | Exact $`\{3,4,3,4\}`$ geodesic step and horosphere conformal metric |
| `Vibe/MultiscaleHierarchies.lean` | $`ballCapacity R \ge 18^R`$ | $`O(\log N)`$ binding | Exact $`\{3,4,3,4\}`$ causal ball scaling bridged to `CuspGrowth` |
| `note/master-closure-ledger.md` | Row 28 ($`k_* = 20`$, $`4.89 \times 10^{-16}`$) | $`\lambda = 3 + 2 \sqrt{2}`$ | Consistent with `arccosh(3)` |
| `Vibe/SixUniverseKaluzaKleinAblation.lean` | $`lambdaH2 = 2 + \sqrt{3}`$ | $`\ln \lambda_{6,4} = arccosh(2) = 1.316958`$ | 2D hyperbolic $`\{6,4\}`$ tiling control |
| `Vibe/MorseFibrationAndSubgroupDistillation3434.lean` | $`C_6`$ RACG growth `2 + √3` | $`1 < 2 + \sqrt{3} < 5 < 18`$ | 2D $`\{6,4\}`$ subgroup ablation below 3D $`Q_3`$ and 4D $`\Gamma_{24}`$ |

No correction to `note/master-closure-ledger.md` is needed because the ledger already records the exact `arccosh(3)` ($`k_* = 20`$, $`\lambda^{-20} = 4.89 \times 10^{-16}`$) scaling.

## Wall 5 on Cross-Sector Consistency Across the Full Physics Stack

Auditing all 41 items in `note/master-closure-ledger.md` (6 bare-rule items, 20 minimal-extension items, 11 irreducible physics frontiers, 4 postulates and laboratory boundaries, zero duplicates across 8 domains) together with the four walls above yields a complete consistency classification.

| Issue or Tension | Classification | Exact Proof, Constraint, or Remaining Open Wall |
| --- | --- | --- |
| $`D_4`$, $`D_3`$, and $`\{4,3,4\}`$ horizon cut densities and $`W(F_4)`$ duality | Resolved unconditionally | $`\sigma_{D_4}(1000) = \sigma_{D_4}(1/2,1/2,1/2,1/2) = 3 / a_{\mathrm{coord}}^3`$, $`\langle\sigma_{\mathrm{D3}}\rangle a_{\mathrm{vol1}}^2 = 3`$ (`thm_plm_d4_hyperplane_cut_counts_and_wf4_duality`) |
| $`\{3,4,3,4\}`$ `arccosh(3)` vs `arccosh(√2)` vs `arccosh(2)` provenance | Resolved unconditionally | Exact $`2 B(k_a c_0, c_0) = -6`$, $`2 B(c_0 + n_a, c_0) = -4`$ (`thm_plm_coxeter_3434_exact_hop_and_inradius`), 0/7 active $`\{3,4,3,4\}`$ files misattribute `arccosh(2)` (`TC-4`) |
| $`D_4`$ $`r_W = 1`$ Wilson-Dirac negative `G_ind` sign wall | Resolved conditionally | Positive `G_ind` is restored by exact chiral Neuberger overlap $`0 < m_0 < 1.1084`$ ($`m_0 = 1`$ gives $`I_{\mathrm{ov}} / I_0 = 1.0848`$, $`\mathrm{SM} + 3 \nu_R`$ $`\ell_P / a_{\mathrm{vol1}} = 0.3891`$), sub-critical Wilson $`r_W < 0.999667`$, or $`\omega^2_{\mathrm{walk}} = 2(2 - 2 \cos E)`$ ($`I / I_0 = 1`$). Naive or staggered $`r_W = 0`$ and $`E(k)^2`$ walks stay negative (`TC-1`, `thm_plm_fermion_ratio_positivity_criterion`). |
| Dynamical multi-beat `BareBeat` horizon entropy $`s_{\mathrm{link}}(t)`$ | Resolved on finite systems (infinite curved equilibrium open) | Balanced 8-qutrit `BareBeat` reaches 55.98% of $`\ln 3`$ per edge (27.99% per slot) on a 1D integrable ring and 75.08% with $`M_{\mathrm{pair}}(\zeta_{18})`$, matching overlap $`m_0 = 1`$ (5.7%) and universal walk (6.1%) at $`\kappa_R = 0`$. Charge conservation $`(N_+, N_-)`$ caps `s_link` by filling entropy, and infinite curved $`\{3,4,3,4\}`$ black-hole horizon equilibrium remains open (`TC-2`). |
| Dvali species ceiling vs $`\mathrm{Spin}(10) + 307 H`$ and $`48 \times 16`$ Dirac tower | Resolved conditionally | Positive $`\kappa_R > 0`$ strictly tightens `N_eff_max`. Single-qutrit Bekenstein consistency requires either $`b = 1`$ ($`\mathrm{SM} + 3 \nu_R`$ with bare $`1 / g_0^2`$) or coarse-graining $`b \ge \sqrt{N_{\mathrm{eff}} / 16.10}`$ ($`b \ge 3.30`$ for $`\mathrm{Spin}(10) + 307 H`$, $`b \ge 8.75\text{–}9.19`$ for $`48 \times 16`$ Dirac placing $`M_{\mathrm{heavy}} \approx 1.2\text{–}1.3 \times 10^{16}\,\mathrm{GeV} \approx M_{\mathrm{GUT}}`$). The $`48 \times 16`$ tower and its 0.082% mass lock are not derived from bare $`U`$ (`TC-3`, `thm_plm_dvali_coarse_graining_and_regge_tightening`). |
| SI meter or second anchor | Irreducible open boundary | Dimensionless dynamics are strictly invariant under $`(a, \ell_P) \mapsto (c a, c \ell_P)`$ (`thm_plm_bekenstein_ratio_uniqueness_and_monotonicity`). One external physical measurement is required. |
| Bare Regge coupling $`\kappa_R`$ and 4D non-perturbative quantum gravity RG | Irreducible open physics wall | Unmodified $`U`$ does not fix $`\kappa_R = 0`$ vs $`\kappa_R > 0`$, and all-orders 4D quantum-gravity running of `G_eff` remains unsolved |
| Continuum 4D Yang-Mills mass gap ($`\beta \to \infty`$) | Irreducible open physics wall | Strong-coupling $`D_4`$ gaps and 4D Balaban blocking are certified, while unconditional $`lim_{a \to 0^+} \Delta(a)/a > 0`$ remains open |
| Continuous Standard Model couplings ($`\alpha`$, Yukawas, $`v_{\mathrm{EW}}`$, $`m_H`$, $`\tau`$) | Irreducible open physics wall | Discrete charge quantization, 3 generations, and $`k_* = 20`$ warp are proved, while zero-input continuous couplings and moduli remain open |
| Cosmological constant $`\Lambda \sim 10^{-122} M_{\mathrm{Pl}}^2`$ | Irreducible open physics wall | Unimodular shift cancellation is proved, while fixing the tiny surviving global integration constant without fine-tuning remains open |
| Single-rule unification of $`\mathrm{Spin}(10)`$, Regge gravity, and QEC from bare $`U`$ | Irreducible open physics wall | Bare $`U`$ carries proved obstructions ($`Z_2^{216}`$ gauge obstruction, odd-dimension $`3^k`$ spinor obstruction, closed-box `NoContraction`), so minimal extensions currently carry gauge, spinor, and gravity dynamics |
| Psychophysical postulate `AxiomE` and prospective TMS-EEG trial ($`N = 84`$) | Postulate and lab boundary | Active boundary and agency modules (`ExperientialUnityBoundary.lean` and `FreeWillArchitectures3434.lean`, with retired legacy `QualiaIndependence.lean` preserved under tag `v2.9.0`) separate structural math from `AxiomE`, and prospective human TMS-EEG acquisition remains outside pure computation |
