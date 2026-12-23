# Five-Dimensional $`\{3, 3, 3, 4, 3\}`$ Discrete Hodge-Star Calibration, Octahedral Four-Cycle Actions, Deep Negative-Adjoint $`\mathrm{SU}(2)`$ Phase Structure, and Foliation-Free $`O^+(3, 1, \mathbb{Z})`$ One-Loop Lorentz Protection

This study resolves two interlocking finite-cutoff questions for five-dimensional non-Abelian gauge theory on the hyperbolic $`\{3, 3, 3, 4, 3\}`$ honeycomb and four-dimensional radiative Lorentz invariance on discrete spacetime:

1. **Exact hyperbolic Discrete Exterior Calculus (DEC) Hodge-star calibration, octahedral four-cycle plaquette actions, and the deep negative-adjoint $`(\beta_F, \beta_A)`$ phase diagram on closed $`\{3, 3, 3, 4, 3\}`$ quotients ($`Q_2`$ and $`V_4`$):** We derive the exact hyperbolic areas, ideal three-simplex ridge volume, and ideal five-orthoplex five-volume $`Vol_5 = (7 / 12) \zeta(3)`$ directly from the $`\mathrm{GL}(6, \mathbb{Z})`$ Coxeter geometry, compute the exact continuum-matched Hodge stars $`\star_2^{vol}`$ for both triangular three-cycles and octahedral four-cycles, compare bare three-cycle, pure octahedral four-cycle, and combined actions head-to-head in $`\mathrm{SU}(2)`$ Monte Carlo, and push the fundamental-adjoint plane down to $`\beta_A = -2.4`$ with exact $`\mathbb{Z}_2`$ center-flip ergodic Metropolis and 320-sweep metastability probes.
2. **Foliation-free $`\Gamma \subset O^+(3, 1, \mathbb{Z})`$-covariant one-loop QED self-energy versus fixed-clock $`O_h \times \mathbb{Z}_t`$ and the $`D_{3,1}`$ hyperboloid non-compactness theorem:** We compute the clock-rescaling-invariant one-loop electron-photon speed splitting $`|c_e - c_\gamma|`$ across a $`\Gamma`$-covariant Lorentz-invariant Pauli-Villars kernel, a fixed-clock $`O_h \times \mathbb{Z}_t`$ Brillouin-zone cutoff, and a finite-degree Euclidean $`D_4`$ $`W(F_4)`$ lattice continued via the Bargmann-Hall-Wightman forward tube $`T_+`$, then quantify the exact $`D_{3,1}`$ hyperboloid lattice-point growth $`N(s = 0, 1 \le t \le T) \sim C_0 T^2`$ and quartic second-moment UV divergence $`\sum t^2 \sim T^4`$ that prohibit any finite-degree strictly $`O^+(3, 1, \mathbb{Z})`$-invariant local QCA.

All exact geometric derivations, sparse modular cohomology rank solvers, Monte Carlo engines, Brillouin-zone integrals, and hyperboloid enumerations live in [code/physics/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts](../code/physics/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts) and execute fail-closed via [test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts](../test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts
```

The complete suite finishes in $`10.65 s`$ with 0 failures and passes strict TypeScript checking (`--strict --noUncheckedIndexedAccess`).

---

## Executive Verdict

| Investigation | Exact Verified Quantitative Result | Honest Scientific Verdict |
| :--- | :--- | :--- |
| **1A. Exact $`\{3, 3, 3, 4, 3\}`$ DEC Hodge-Star Calibration** | $`r_{\mathrm{in}} = \ln \varphi = 0.48121183`$, $`d_{\mathrm{cell}} = 2 \ln \varphi = 0.96242365`$ ($`\vert cosh d_{\mathrm{cell}} - 3/2\vert = 0`$), dual triangle $`\cos \theta_3 = 3/5`$, $`A_3 = \pi - 3 arccos(3/5) = 0.35970700`$, dual octahedral square $`\cos \theta_4 = 1/5`$, $`A_4 = 2\pi - 4 arccos(1/5) = 0.80543168`$, ideal ridge $`Vol_3 = Cl_2(\pi/3) = 1.01494167`$, ideal five-orthoplex $`Vol_5 = (7/12) \zeta(3) = 0.7011998602`$ (4D quadrature rel error $`1.54 \times 10^{-8}`$), exact $`W(B_5)`$ plane isotropy error $`1.39 \times 10^{-16}`$. Exact volume-matched Hodge stars: **$`\star_2^{vol}(3-cycle) = 2.032241 L_{\mathrm{AdS}}`$** ($`1.3884\times`$ curvature defect vs naive flat-wedge DEC $`Vol_3 / A_3 = 2.821579`$) and **$`\star_2^{vol}(4-cycle) = 0.270224 L_{\mathrm{AdS}}`$** ($`7.5206\times`$ smaller) | **EXACT CONTINUUM CALIBRATION PLACES $`g_5^2 = 1.39224`$ ON THE COULOMB SIDE OF BARE THREE-CYCLES.** Because each dual ridge triangle has small area $`A_3 = 0.3597 L_{\mathrm{AdS}}^2`$, $`g_5^2 = 1.39224`$ maps to $`\mathrm{SU}(3)`$ $`\beta_{\mathrm{phys}} = 8.758`$ ($`L_{\mathrm{AdS}} = 1`$) or 9.100 ($`d_{\mathrm{cell}} = 1`$), sitting `+18.4%` to `+23.0%` above the non-hierarchical $`V_4`$ $`\mathrm{SU}(3)`$ bulk transition $`\beta_c \approx 7.40`$ ($`g_{5,c}^2 = 1.6478 > 1.39224`$) |
| **1B. Octahedral Four-Cycle vs Triangular Three-Cycle $`\mathrm{SU}(2)`$ MC** | Zero-degeneracy enumeration yields exact 1,920 octahedral 4-cycles on $`Q_2`$ (48 cells, $`z_4 = 10.0`$, $`\rho_B = 2.6630`$) and 3,840 on $`V_4`$ (96 cells, $`z_4 = 10.0`$, $`\rho_B = 2.6648`$). Pure 4-cycles cut bare $`\beta_c`$ nearly in half ($`2.90 \to 1.45`$ on $`V_4`$, $`3.30 \to 1.60`$ on $`Q_2`$), **triple** first-order hysteresis ($`\Delta P = +0.1667`$ vs $`+0.0560`$ on $`V_4`$, $`+0.2178`$ vs $`+0.0701`$ on $`Q_2`$), introduce **$`b_1 = 46`$ ($`Q_2`$) and $`b_1 = 142`$ ($`V_4`$) spurious flat odd-cycle zero modes** ($`b_1 = 0, 16`$ on 3-cycles), and **shrink** the physical $`g_{5,c}^2`$ Coulomb window by **$`3.65\times`$ to $`3.76\times`$** (0.7454 vs 2.8031 on $`V_4`$) | **OCTAHEDRAL FOUR-CYCLES HURT RATHER THAN HELP.** Higher coordination $`z_4 = 10`$ lowers bare $`\beta_c`$ while strengthening the first-order latent heat, opening extensive flat odd-cycle zero modes that destroy odd Wilson loops, and narrowing the calibrated physical $`g_5^2`$ Coulomb window nearly fourfold |
| **1C. Deep Negative-Adjoint $`(\beta_F, \beta_A)`$ Plane on $`Q_2`$ and $`V_4`$** | Ergodic $`\mathbb{Z}_2`$-flip Metropolis ($`\vert Z\vert \le 0.10`$ vs exact 64-pt Gauss-Legendre at $`\beta_A = -1.6, -2.4`$) pushed across $`\beta_A \in \{0.0, -1.2, -1.6, -2.0, -2.4\}`$ cuts short-run peak $`\Delta P`$ on $`V_4`$ from $`+0.0690`$ ($`\beta_A = 0`$) to $`+0.0298`$ ($`-2.0`$) and $`+0.0311`$ ($`-2.4`$). Over 320 sweeps, $`\beta_A \in \{-1.2, -1.6, -2.0\}`$ tunnel and close the gap ($`\vert \Delta P\vert \le 0.008`$ vs persistent $`+0.067`$ at $`\beta_A = 0`$), while $`\chi_P \le 0.20`$ shows no diverging critical peak and $`\beta_{\mathrm{eff}} = \beta_F + (8/3) \beta_A`$ collapses from 2.90 through 0.17 to $`-0.45`$ ($`+0.022`$ slow relaxation at $`s = 320`$) | **STRONG BARRIER SUPPRESSION, NO VERIFIED SECOND-ORDER UV FIXED POINT.** Negative $`\beta_A`$ weakens the first-order barrier substantially, yet drives $`\beta_{\mathrm{eff}}`$ straight to the classical stability boundary $`\beta_{\mathrm{eff}} = 0`$ without a clear diverging susceptibility peak, leaving a continuous 5D UV fixed point unproven on finite closed quotients |
| **2A. One-Loop $`\vert c_e - c_\gamma\vert`$ Under Three Regulators** | $`\Gamma`$-covariant Pauli-Villars QED: Ward residual $`2.71 \times 10^{-20}`$, $`\Lambda_{xy}`$/$`\Lambda_{111}`$ covariance $`\le 1.73 \times 10^{-18}`$, position-space $`K_{\mathrm{PV}}(s)`$ invariance 0.00 across $`80 \times 4`$ tests, and **$`\vert c_e - c_\gamma\vert = 0.000`$** ($`< 10^{-14}`$). Euclidean $`D_4`$ $`W(F_4)`$ + $`T_+`$ with distinct stencils and $`m_e \neq m_\gamma`$: **$`\vert c_e - c_\gamma\vert = 3.09 \times 10^{-16}`$**. Fixed-clock $`O_h \times \mathbb{Z}_t`$ (tree $`c_e = c_\gamma = 1`$): clock-rescaling-invariant **$`\vert c_e - c_\gamma\vert = 4.19 \times 10^{-5}`$** (identical stencils, $`m_e \neq m_\gamma`$, **$`+10.18\,\mathrm{dex}`$** above Crab Nebula after SM Chadha-Nielsen IR RG) and **$`6.14 \times 10^{-5}`$** (distinct stencils, **$`+10.34\,\mathrm{dex}`$** above Crab) | **CLOCK-RESCALING-INVARIANT PROOF OF FIXED-CLOCK FAILURE AND COVARIANT PROTECTION.** Both $`\Gamma`$-covariant Lorentzian kernels and finite-degree Euclidean $`W(F_4)`$ + $`T_+`$ enforce $`\vert c_e - c_\gamma\vert < 10^{-14}`$, whereas any fixed-clock $`O_h \times \mathbb{Z}_t`$ cutoff violates astrophysical bounds by over 10 orders of magnitude |
| **2B. $`D_{3,1}`$ Hyperboloid Lattice Growth and Non-Compactness No-Go** | Exact $`D_{3,1}`$ enumeration up to $`T = 64`$ gives $`N(s = 0, 1 \le t \le 64) = 11{,}208`$ ($`N_0 / T^2 = 2.736`$, slope **1.980**), $`N(s = 2) = 10{,}932`$ (slope **1.983**), $`N(s = 4) = 12{,}289`$ (slope **1.993**), raw second moment $`\sum_{s=0} t^2 = 2.336 \times 10^7`$ (slope **3.971** quartic divergence), and `BigInt` $`\Lambda_{xy}`$ orbits growing by exact $`3 + 2\sqrt{2} = 5.828427`$ per step. Damped hyperboloid sums diverge for $`\alpha \le 1`$ ($`I(0.5) = 148.1`$, $`I(1.0) = 3.866`$) and suffer $`O(T^{-1}.^{88})`$ boost breaking under any finite time-shell cutoff $`t \le T`$ | **SHARP TWO-WAY ESCAPE THEOREM.** No finite-degree local Lorentzian QCA on $`D_{3,1}`$ can be strictly $`O^+(3, 1, \mathbb{Z})`$-invariant because every nonzero causal orbit is infinite ($`~ T^2`$ per shell). Exact radiative Lorentz protection requires either (a) infinite-degree non-local causal-set / BHS links or (b) finite-degree Euclidean $`W(F_4)`$ path integrals analytically continued through the forward tube $`T_+`$ |

---

## 1. Fail-Closed Engine Audit and Cohomology-Corrected Equipartition

Every Monte Carlo observable is gated by six algebraic, cohomological, and statistical checks on $`Q_2`$:

| Fail-Closed Verification Check | Measured Value | Exact Target / Bound | Status |
| :--- | :---: | :---: | :---: |
| Bit-reproducibility across repeated `SplitMix32 / xoshiro128++` runs | `true` (0 bit diffs) | exact identity | PASS |
| Hybrid Creutz + Kennedy-Pendleton $`\mathrm{SU}(2)`$ heatbath vs exact $`I_2(\alpha) / I_1(\alpha)`$ | $`\max \vert Z\vert = 1.25`$ | $`< 4.5`$ | PASS |
| Ergodic $`\mathbb{Z}_2`$-flip Metropolis at $`(\beta_F, \beta_A) = (4.8, -1.6)`$ vs 64-pt Gauss-Legendre | 0.57057 vs 0.57028 ($`\vert Z\vert = 0.10`$) | $`< 4.5`$ | PASS |
| Ergodic $`\mathbb{Z}_2`$-flip Metropolis at $`(\beta_F, \beta_A) = (6.4, -2.4)`$ vs 64-pt Gauss-Legendre | 0.60740 vs 0.60747 ($`\vert Z\vert = 0.03`$) | $`< 4.5`$ | PASS |
| Local $`\mathrm{SU}(2)`$ gauge invariance $`\Delta S`$ (3-cycle / 4-cycle) and over-relaxation drift | $`4.55 \times 10^{-13} / 0.00`$ and $`9.09 \times 10^{-13} / 4.55 \times 10^{-13}`$ | $`< 10^{-10}`$ | PASS |
| Weak-coupling cohomology-corrected equipartition at $`\beta = 22`$ ($`Q_2`$ 3-cycle / 4-cycle) | 1.0154 ($`b_1 = 0`$) / 1.0116 ($`b_1 = 46`$) | $`1.00 \pm 0.05`$ | PASS |

Computing the exact oriented plaquette boundary rank $`rank(d_1)`$ over $`\mathbb{F}_P`$ ($`P = 10^9 + 7`$) explains an essential structural difference between three-cycles and four-cycles. On any two-complex, the weak-coupling quadratic equipartition law counts only the non-flat physical modes $`rank(d_1) = |E| - |V| + 1 - b_1`$:

$$\langle 1 - P \rangle_{\beta \to \infty} = \frac{3 \, \operatorname{rank}(d_1)}{2 \beta |F|}$$

While $`Q_2`$'s triangular three-cycle complex has full rank `721 / 721` ($`b_1 = 0`$), replacing triangles with pure octahedral four-cycles drops the rank to `675 / 721` ($`b_1 = 46`$ unconstrained flat odd-cycle zero modes). On $`V_4`$ ($`|E| - |V| + 1 = 1{,}441`$), three-cycles yield $`rank(d_1) = 1{,}425`$ ($`b_1 = 16`$, matching $`\dim H^1(V_4, \mathbb{Z}_2) = 16`$), whereas pure octahedral four-cycles drop the rank to 1,299 ($`b_1 = 142`$, adding 126 spurious flat gauge zero modes).

---

## 2. Exact Hyperbolic $`\{3, 3, 3, 4, 3\}`$ Geometry and DEC Hodge-Star Calibration

From the exact $`\mathrm{GL}(6, \mathbb{Z})`$ Gram matrix $`G`$ of $`\{3, 3, 3, 4, 3\}`$ (signature $`(5, 1)`$), the base cell center $`c_0 = (2, 4, 6, 8, 5, 2)`$ and outward facet normal $`n_0 = (0, 0, 0, 0, 0, 1)`$ satisfy $`\langle c_0, c_0\rangle = -4`$, $`\langle n_0, n_0\rangle = +4`$, and $`\langle c_0, n_0\rangle = -2`$. In $`L_{\mathrm{AdS}} = 1`$ units:

1. **Inradius and dual link length:** $`sinh(r_{\mathrm{in}}) = |\langle\hat{c}_0, \hat{n}_0\rangle| = 1/2`$, giving $`r_{\mathrm{in}} = arsinh(1/2) = \ln \varphi = 0.48121183`$ and center-to-center distance $`d_{\mathrm{cell}} = 2 \ln \varphi = 0.96242365`$ with exact $`cosh(d_{\mathrm{cell}}) = 3/2`$ ($`error = 0.00`$).
2. **Facet inner-product orbit decomposition:** Across the 32 facets of the ideal five-orthoplex, the 496 pairs split by Hamming distance $`h \in \{1, 2, 3, 4, 5\}`$ into $`\langle n_a, n_b\rangle \in \{+2, 0, -2, -4, -6\}`$ with exact multiplicities $`\{80, 160, 160, 80, 16\}`$:
   - The 80 pairs with $`\langle n_a, n_b\rangle = +2`$ ($`h = 1`$, exterior normal angle $`\pi/3`$, interior cell dihedral angle $`2\pi/3`$) share a primal three-simplex ridge, dual to an equilateral hyperbolic triangle with $`\cos \theta_3 = 3/5`$, $`\sin \theta_3 = 4/5`$, and exact Gauss-Bonnet area:
     $$A_3 = \pi - 3 \arccos\!\left(\frac{3}{5}\right) = 0.35970700\, L_{\text{AdS}}^2$$
   - The 160 orthogonal pairs with $`\langle n_a, n_b\rangle = 0`$ ($`h = 2`$, commuting reflections $`s_a s_b = s_b s_a`$) share a primal triangular two-face surrounded by a six-cell dual octahedron. Each pair bounds an equatorial totally geodesic hyperbolic four-cycle square with diagonal $`cosh(d_{\mathrm{diag}}) = 2`$, interior angle $`\cos \theta_4 = 1/5`$, and exact Gauss-Bonnet area:
     $$A_4 = 2\pi - 4 \arccos\!\left(\frac{1}{5}\right) = 0.80543168\, L_{\text{AdS}}^2$$
3. **Exact ideal five-orthoplex five-volume and ideal ridge three-volume:** Each primal three-simplex ridge is a regular ideal hyperbolic tetrahedron with $`Vol_3 = 3 \Lambda(\pi/3) = Cl_2(\pi/3) = 1.01494167 L_{\mathrm{AdS}}^3`$. Integrating the Klein-ball hyperbolic volume element $`d^5x / (1 - |x|^2)^3`$ over the ideal five-orthoplex $`\sum |x_i| \le 1`$ matches the exact analytical volume:
   $$\operatorname{Vol}_5(\mathcal{O}_5^{\text{ideal}}) = \frac{7}{12} \zeta(3) = 0.7011998602\, L_{\text{AdS}}^5$$
   to relative error $`1.54 \times 10^{-8}`$ via stretched 4D Gauss-Legendre quadrature (0.7011998710).
4. **Exact continuum Yang-Mills Hodge-star matching:** Because $`W(B_5)`$ acts irreducibly on $`\Lambda^2(\mathbb{R}^5)`$ (verified across all $`10 \times 10`$ bivector components with maximum deviation $`1.39 \times 10^{-16}`$), matching the small-curvature Wilson action per cell $`\beta_{\mathrm{lat}} \cdot n_p \cdot (A_p^2 / (40 N_c)) \sum_{\mu<\nu} (F^a_{\mu\nu})^2`$ to $`(Vol_5 / (2 g_5^2)) \sum_{\mu<\nu} (F^a_{\mu\nu})^2`$ yields:
   $$\beta_{\text{lat}} = \frac{2 N_c}{g_5^2} \star_2^{\text{vol}}(p), \qquad \star_2^{\text{vol}}(p) = \frac{10 \, \operatorname{Vol}_5(\mathcal{O}_5^{\text{ideal}})}{n_p \, A_p^2}$$

| Plaquette Family & Calibration | $`n_p`$ / Cell | Area $`A_p`$ ($`L_{\mathrm{AdS}}^2`$) | Hodge Star $`\star_2`$ ($`L_{\mathrm{AdS}}`$) | $`\mathrm{SU}(3)`$ $`\beta_{\mathrm{phys}}`$ at $`g_5^2 = 1.39224`$ | $`\mathrm{SU}(2)`$ $`\beta_{\mathrm{phys}}`$ at $`g_5^2 = 1.39224`$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Triangular 3-cycle (exact curved 5-vol, $`L_{\mathrm{AdS}} = 1`$)** | `80 / 3` | 0.359707 | **2.032241** | **8.7581** (`+18.4%` above 7.40) | 5.8388 |
| **Triangular 3-cycle (exact curved 5-vol, $`d_{\mathrm{cell}} = 1`$)** | `80 / 3` | 0.359707 | $`2.111587 d_{\mathrm{cell}}`$ | **9.1001** (`+23.0%` above 7.40) | 6.0667 |
| **Triangular 3-cycle (naive flat-wedge DEC $`Vol_3 / A_3`$)** | `80 / 3` | 0.359707 | 2.821579 | 12.1599 ($`1.3884\times`$ flat-wedge overshoot) | 8.1066 |
| **Triangular 3-cycle (Euclidean chord area $`\sqrt{3} d^2 / 4`$)** | `80 / 3` | 0.401082 | 1.634582 | 7.0444 (7.3195 in $`d_{\mathrm{cell}} = 1`$ units) | 4.6963 |
| **Octahedral 4-cycle (exact curved 5-vol, $`L_{\mathrm{AdS}} = 1`$)** | 40 | 0.805432 | **0.270224** | **1.1646** ($`7.5206\times`$ below 3-cycle) | 0.7764 |

Direct single-cell small-field $`\mathrm{SU}(2)`$ holonomy probes confirm exact continuum $`F_{\mu\nu}^2`$ action recovery to $`1.43 \times 10^{-11}`$ (3-cycle) and $`7.92 \times 10^{-11}`$ (4-cycle). Crucially, the naive flat-space DEC ratio $`Vol_3 / A_3 = 2.8216`$ overshoots the true curved 5-volume Hodge star 2.0322 by $`1.3884\times`$ because negative hyperbolic curvature breaks the flat orthogonal-wedge volume product $`Vol_5 = (1/10) A_p Vol_3`$. Even after accounting for this exact hyperbolic curvature correction, the small dual triangle area $`A_3 = 0.3597 L_{\mathrm{AdS}}^2`$ lifts $`\beta_{\mathrm{phys}}(\mathrm{SU}(3))`$ to 8.7581 ($`L_{\mathrm{AdS}} = 1`$) or 9.1001 ($`d_{\mathrm{cell}} = 1`$), placing $`g_5^2 = 1.39224`$ on the deconfined Coulomb side of the non-hierarchical $`V_4`$ $`\mathrm{SU}(3)`$ transition $`\beta_c \approx 7.40`$ ($`g_{5,c}^2 = 1.6478`$, `+18.4%` margin).

---

## 3. Closed-Quotient Three-Cycle Versus Octahedral Four-Cycle $`\mathrm{SU}(2)`$ Monte Carlo

Enumerating all minimal orthogonal-facet four-cycles on $`Q_2`$ (48 cells, 768 links) and $`V_4`$ (96 cells, 1,536 links) produces 0 degenerate four-cycles on either quotient, with exact link coordination $`z_{\mathrm{plaq}}^{(4)} = 10.0`$ (every dual link lies in 10 dual octahedra and in 1 equatorial four-cycle per octahedron), giving combined coordination $`z_{\mathrm{plaq}}^{(3+4)} = 5 + 10 = 15.0`$.

| Closed Quotient & Action | $`\vert F\vert`$ | `z_plaq` | $`\rho_{\mathrm{Bianchi}}`$ | $`b_1`$ | $`\mathrm{SU}(2)`$ Peak $`\beta_c`$ | Peak $`\Delta P`$ | Calibrated $`g_{5,c}^2`$ ($`\mathrm{SU}(2)`$) |
| :--- | ---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **$`Q_2`$ (48 cells) Triangular 3-Cycles** | 1,280 | 5.0 | 1.7753 | 0 | `2.90–3.30` | $`+0.0701`$ | 2.4633 (2.80 at 2.90) |
| **$`Q_2`$ (48 cells) Octahedral 4-Cycles** | 1,920 | 10.0 | 2.6630 | 46 | `1.52–1.60` | **$`+0.2178`$** | 0.6756 ($`3.65\times`$ narrower) |
| **$`Q_2`$ (48 cells) Combined 3+4-Cycles (eq-$`\beta`$)** | 3,200 | 15.0 | 4.4383 | 0 | `0.90–0.98` | **$`+0.2959`$** | $`n/a`$ (mixed $`\star_2`$) |
| **$`V_4`$ (96 cells) Triangular 3-Cycles** | 2,560 | 5.0 | 1.7765 | 16 | `2.84–2.98` (2.90) | $`+0.0560`$ | **2.8031** |
| **$`V_4`$ (96 cells) Octahedral 4-Cycles** | 3,840 | 10.0 | 2.6648 | 142 | `1.45–1.52` (1.45) | **$`+0.1667`$** | **0.7454** ($`3.76\times`$ narrower) |
| **$`V_4`$ (96 cells) Combined 3+4-Cycles (eq-$`\beta`$)** | 6,400 | 15.0 | 4.4414 | 16 | 0.90 | **$`+0.2727`$** | $`n/a`$ (mixed $`\star_2`$) |

Three unambiguous physical conclusions emerge:

1. **Higher plaquette coordination strengthens the first-order jump:** Raising `z_plaq` from 5 to 10 (4-cycles) and 15 (combined 3+4-cycles) lowers the bare critical coupling ($`2.90 \to 1.45 \to 0.90`$ on $`V_4`$) while monotonically **increasing** the first-order hysteresis jump ($`+0.0560 \to +0.1667 \to +0.2727`$).
2. **Physical $`g_5^2`$ calibration reverses the naive bare-$`\beta`$ impression:** Because $`\star_2^{vol}(3-cycle) / \star_2^{vol}(4-cycle) = 7.5206`$ while $`\beta_c^{(3)} / \beta_c^{(4)} \approx 2.00`$, pure octahedral four-cycles actually **shrink** the physical $`\mathrm{SU}(2)`$ Coulomb window $`g_{5,c}^2`$ by $`3.76\times`$ on $`V_4`$ (0.7454 versus 2.8031).
3. **Pure four-cycles destroy odd Wilson loops via flat odd-cycle zero modes:** Because pure four-cycles carry $`b_1 = 142`$ flat zero modes on $`V_4`$ (126 extra beyond the 16 manifold cohomology classes), triangular Wilson loops $`W_1`$ remain pure noise even in the 4-cycle Coulomb phase ($`\beta = 1.85`$, $`\langle P_4\rangle = 0.679`$). Re-introducing three-cycles restores $`b_1 = 16`$ and clean horosphere Creutz ratios ($`\chi_{\mathrm{horo}}`$ drops from 0.568 at $`\beta = 0.90`$ hot to 0.007 at $`\beta = 1.20`$).

---

## 4. Deep Negative-Adjoint $`(\beta_F, \beta_A)`$ Phase Diagram on $`Q_2`$ and $`V_4`$

With $`S = -\sum_p [\beta_F P_p + \beta_A (4 P_p^2 - 1) / 3]`$, the quadratic continuum action around $`P = 1`$ carries effective coupling $`\beta_{\mathrm{eff}} = \beta_F + (8/3) \beta_A`$, which hits classical instability at $`\beta_{\mathrm{eff}} = 0`$ ($`\beta_F = (8/3) |\beta_A|`$), where the single-plaquette maximum leaves $`P = +1`$ for the interior ring $`P_* = 3 \beta_F / (8 |\beta_A|) < 1`$.

| $`V_4`$ (96 cells) $`\beta_A`$ | Scan Peak $`\beta_F`$ | Scan $`\beta_{\mathrm{eff}}`$ | Scan Peak $`\Delta P`$ | Peak $`\chi_P`$ | Cold / Hot $`\chi_W`$ at Peak | 320-Sweep Probe $`(\beta_F, \beta_{\mathrm{eff}})`$ | $`\Delta P`$ at $`s = 40 \to 160 \to 320`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.0 | 3.05 | $`+3.05`$ | $`+0.0690`$ | 0.14 | `0.148 / 0.288` | `(2.90, +2.90)` | $`+0.090 \to +0.062 \to +0.067`$ (persistent) |
| $`-1.2`$ | 4.40 | $`+1.20`$ | $`+0.0459`$ | 0.20 | `0.157 / 0.361` | `(4.40, +1.20)` | $`+0.045 \to +0.021 \to +0.008`$ (tunnels) |
| $`-1.6`$ | 5.00 | $`+0.73`$ | $`+0.0363`$ | 0.12 | `0.165 / 0.313` | `(4.80, +0.53)` | $`+0.032 \to +0.029 \to -0.002`$ (tunnels) |
| $`-2.0`$ | 5.40 | $`+0.07`$ | $`+0.0298`$ | 0.12 | `0.185 / 0.279` | `(5.50, +0.17)` | $`+0.039 \to +0.013 \to -0.003`$ (tunnels) |
| $`-2.4`$ | 6.80 | $`+0.40`$ | $`+0.0311`$ | 0.10 | `0.110 / 0.236` | $`(5.95, -0.45)`$ | $`+0.035 \to +0.012 \to +0.022`$ (slow relax) |

On $`Q_2`$ (48 cells), the identical trend appears ($`\Delta P`$ drops from $`+0.0658`$ at $`\beta_A = 0`$ to $`+0.0434`$ at $`\beta_A = -2.0`$ and $`+0.0447`$ at $`-2.4`$, with $`\chi_P \le 0.14`$ throughout). Combining the scans and 320-sweep trajectories gives a disciplined conclusion: negative $`\beta_A`$ suppresses $`\mathbb{Z}_2`$ monopoles enough to cut the short-run hysteresis amplitude by more than $`2\times`$ and reduce the metastable free-energy barrier across $`\beta_A \in [-1.2, -2.0]`$ so that hot and cold trajectories tunnel together by $`s = 240\text{–}320`$. However, the susceptibility peak stays flat ($`\chi_P \le 0.20`$, showing no finite-size critical divergence), and by $`\beta_A = -2.0`$ to $`-2.4`$ the transition ridge reaches the classical stability wall $`\beta_{\mathrm{eff}} = 0`$. No verified second-order continuum 5D UV fixed point opens on these closed quotients before $`\beta_{\mathrm{eff}} \to 0`$.

---

## 5. Foliation-Free $`\Gamma \subset O^+(3, 1, \mathbb{Z})`$ One-Loop QED Protection Versus Fixed-Clock $`O_h \times \mathbb{Z}_t`$

Evaluating both the one-loop electron self-energy (one massive electron plus one photon) and photon vacuum polarization (two massive electrons) isolates the clock-rescaling-invariant observable $`|c_e - c_\gamma|`$, which cannot be absorbed into any rescaling of temporal versus spatial lattice spacing.

| Regulator & Symmetry | $`\delta c_e`$ | $`\delta c_\gamma`$ | Raw $`\vert c_e - c_\gamma\vert`$ | After SM Chadha-Nielsen IR RG ($`\times 0.3588`$) | Excess vs Crab Bound ($`10^{-15}`$) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **$`\Gamma`$-covariant $`s`$-invariant Pauli-Villars QED** ($`\Gamma \subset O^+(3, 1, \mathbb{Z})`$) | 0.000 | 0.000 | **0.000** | **0.000** | exact zero ($`< 10^{-14}`$) |
| **Euclidean $`D_4`$ $`W(F_4)`$ + OS $`T_+`$** (distinct 24-root / 24-dual stencils, $`m_e \neq m_\gamma`$) | $`3.05 \times 10^{-16}`$ | $`-3.10 \times 10^{-18}`$ | **$`3.09 \times 10^{-16}`$** | **$`1.11 \times 10^{-16}`$** | exact zero ($`< 10^{-14}`$) |
| **Fixed-clock $`O_h \times \mathbb{Z}_t`$** (identical $`D_3 \times \mathbb{Z}_t`$ stencils, $`m_e \neq m_\gamma`$) | $`-1.360 \times 10^{-4}`$ | $`-9.404 \times 10^{-5}`$ | **$`4.191 \times 10^{-5}`$** | **$`1.504 \times 10^{-5}`$** | **$`+10.18\,\mathrm{dex}`$** |
| **Fixed-clock $`O_h \times \mathbb{Z}_t`$** (cubic electron + $`D_3`$ photon, tree $`c_e = c_\gamma = 1`$) | $`-6.142 \times 10^{-5}`$ | $`1.635 \times 10^{-17}`$ | **$`6.142 \times 10^{-5}`$** | **$`2.204 \times 10^{-5}`$** | **$`+10.34\,\mathrm{dex}`$** |

Under the $`\Gamma`$-covariant Pauli-Villars kernel, independent Richardson probes approaching $`p^2 = 0`$ from timelike ($`p^2 < 0`$) and spacelike ($`p^2 > 0`$) sides yield $`|c_e - c_\gamma| = 0.000`$, exact Ward identity residual $`2.71 \times 10^{-20}`$, exact integer boost covariance residuals $`2.17 \times 10^{-19}`$ ($`\Lambda_{xy}`$ electron), $`1.30 \times 10^{-18}`$ ($`\Lambda_{111}`$ electron), and $`1.73 \times 10^{-18}`$ ($`\Lambda_{xy}`$ photon tensor), and exact 0.00 relative error for the position-space causal Bessel kernel $`K_{\mathrm{PV}}(s)`$ across 80 $`D_{3,1}`$ causal vectors and 4 integer boosts. By contrast, fixed-clock $`O_h \times \mathbb{Z}_t`$ splits $`c_e`$ and $`c_\gamma`$ by $`O(\alpha) \sim 4 \times 10^{-5}`$ to $`6 \times 10^{-5}`$ even when both species share the exact same kinetic operator and tree-level speed $`c = 1`$, exceeding the Crab Nebula synchrotron bound by $`+10.18`$ to $`+10.34`$ orders of magnitude after SM Chadha-Nielsen IR running.

---

## 6. Exact $`D_{3,1}`$ Hyperboloid Lattice-Point Growth and the Non-Compactness No-Go Theorem

Although $`\Gamma = \langle O_h, \Lambda_{xy}, \Lambda_{yz}, \Lambda_{zx}\rangle \subset O^+(3, 1, \mathbb{Z})`$ kills every anisotropic tensor invariant of every order, the Lorentzian hyperboloids $`H_s = \{x \in D_{3,1} : t^2 - |x|^2 = s, t > 0\}`$ are non-compact and contain infinitely many lattice points. Exact enumeration on $`D_{3,1}`$ up to $`T = 64`$ quantifies this trade-off directly:

| Time Ceiling $`T`$ | $`N(s = 0)`$ | $`N(s = 0) / T^2`$ | $`N(s = 2)`$ | $`N(s = 4)`$ | $`N(s = 8)`$ | $`\sum_{s=0} t^2`$ | $`I(\alpha = 0.5)`$ | $`I(\alpha = 1.0)`$ | $`I(\alpha = 2.0)`$ | $`\Lambda_{xy}`$ Boost Violation ($`\alpha = 2`$) |
| :---: | ---: | :---: | ---: | ---: | ---: | :---: | :---: | :---: | :---: | :---: |
| 4 | 48 | 3.0000 | 60 | 33 | 18 | $`3.960 \times 10^2`$ | 8.08 | 1.201 | 0.03675 | $`6.27 \times 10^{-1}`$ |
| 8 | 168 | 2.6250 | 204 | 165 | 210 | $`5.256 \times 10^3`$ | 17.15 | 1.784 | 0.03931 | $`2.43 \times 10^{-1}`$ |
| 12 | 408 | 2.8333 | 360 | 453 | 402 | $`3.028 \times 10^4`$ | 23.87 | 2.076 | 0.03986 | $`1.54 \times 10^{-1}`$ |
| 16 | 696 | 2.7188 | 792 | 749 | 786 | $`8.933 \times 10^4`$ | 37.11 | 2.483 | 0.04026 | $`1.01 \times 10^{-1}`$ |
| 24 | 1,584 | 2.7500 | 1,560 | 1,661 | 1,902 | $`4.628 \times 10^5`$ | 53.58 | 2.840 | 0.04043 | $`4.04 \times 10^{-2}`$ |
| 32 | 2,712 | 2.6484 | 2,664 | 2,981 | 3,390 | $`1.361 \times 10^6`$ | 70.93 | 3.114 | 0.04050 | $`2.72 \times 10^{-2}`$ |
| 48 | 6,192 | 2.6875 | 6,120 | 7,049 | 7,422 | $`7.103 \times 10^6`$ | 109.98 | 3.561 | 0.04056 | $`1.15 \times 10^{-2}`$ |
| 64 | 11,208 | 2.7363 | 10,932 | 12,289 | 13,134 | $`2.336 \times 10^7`$ | 148.11 | 3.866 | 0.04058 | $`6.93 \times 10^{-3}`$ |

Log-log fits over $`T \in [12, 64]`$ verify every theoretical exponent:

- **Quadratic hyperboloid shell growth:** $`N(s = 0, 1 \le t \le T) \sim T^{1.980}`$, $`N(s = 2) \sim T^{1.983}`$, and $`N(s = 4) \sim T^{1.993}`$ ($`N_0 / T^2 \approx 2.74`$).
- **Quartic UV divergence of raw position-space Taylor moments:** Summing $`t^2`$ over the null shell $`s = 0`$ grows as $`T^{3.971}`$, proving that any raw constant-weight $`s`$-invariant hyperboloid sum has a quartically divergent second moment $`Z_2^{\mu\nu}`$.
- **Exact `BigInt` infinite orbits:** Under $`\Lambda_{xy} \in \Gamma`$, the minimal vectors $`(1, 1, 0, 0)`$ ($`s = 0`$), $`(2, 1, 1, 0)`$ ($`s = 2`$), and $`(2, 0, 0, 0)`$ ($`s = 4`$) preserve $`s`$ identically while their time coordinates explode exponentially ($`t_{10} / t_9 = 5.828427 = 3 + 2\sqrt{2}`$), proving that every non-origin $`\Gamma`$-orbit is infinite.
- **Convergence and truncation trade-off:** Damped hyperboloid sums $`I(\alpha) = \sum_{H_2, t \le T} (1 + \eta(p, x)^2)^{-\alpha}`$ diverge linearly at $`\alpha = 0.5`$ ($`8.08 \to 148.11`$) and logarithmically at $`\alpha = 1.0`$ ($`1.201 \to 3.866`$), converge only for $`\alpha > 1`$ ($`I(2.0) \to 0.04058`$), and suffer $`O(T^{-1.879})`$ boost violation under any finite time-shell cutoff $`t \le T`$.

This closes the discrete radiative Lorentz dichotomy cleanly. A strictly finite-cardinality local QCA update on $`D_{3,1}`$ cannot be strictly $`O^+(3, 1, \mathbb{Z})`$-invariant, because including even one causal neighbor forces an infinite $`\Gamma`$-orbit ($`deg = \infty`$). Consequently, radiative dim-4 and dim-6 Lorentz protection on a discrete substrate has exactly two honest realizations:

1. **Infinite-degree non-local causal-set / hyperboloid links** (such as Bombelli-Henson-Sorkin Poisson sprinkling with alternating-layer cancellation along non-compact hyperboloids), or
2. **Finite-degree local Euclidean $`W(F_4)`$ path integrals on $`D_4`$** ($`z = 24`$ finite neighbors on compact Euclidean spheres, exact $`|c_e - c_\gamma| < 10^{-14}`$ and zero dim-6 anisotropy) analytically continued to Lorentzian signature through the Bargmann-Hall-Wightman forward tube $`T_+`$.

---

## 7. Honest Boundary Ledger

1. **What is rigorously established here:**
   - Exact curved 5D continuum calibration on $`\{3, 3, 3, 4, 3\}`$ gives $`Vol_5 = (7/12) \zeta(3)`$, $`\star_2^{vol}(3-cycle) = 2.032241 L_{\mathrm{AdS}}`$, and $`\star_2^{vol}(4-cycle) = 0.270224 L_{\mathrm{AdS}}`$, shifting $`g_5^2 = 1.39224`$ onto the Coulomb side ($`\beta_{\mathrm{phys}} = 8.758`$ vs $`\beta_c \approx 7.40`$, $`g_{5,c}^2 = 1.6478`$) of the bare triangular $`\mathrm{SU}(3)`$ transition on closed $`V_4`$.
   - Pure octahedral four-cycles ($`z_4 = 10`$) strengthen first-order hysteresis ($`+0.1667`$ vs $`+0.0560`$ on $`V_4`$), introduce $`b_1 = 46`$ ($`Q_2`$) and $`b_1 = 142`$ ($`V_4`$) spurious flat odd-cycle zero modes that wash out odd Wilson loops, and shrink the calibrated physical $`\mathrm{SU}(2)`$ Coulomb window $`g_{5,c}^2`$ by $`3.76\times`$.
   - Deep negative $`\beta_A`$ weakens the first-order barrier substantially on closed $`Q_2`$ and $`V_4`$ (closing 320-sweep hysteresis across $`\beta_A \in [-1.2, -2.0]`$), but drives $`\beta_{\mathrm{eff}} = \beta_F + (8/3) \beta_A`$ to 0 without a diverging susceptibility peak.
   - One-loop electron-photon speed splitting $`|c_e - c_\gamma|`$ vanishes to $`< 10^{-14}`$ under both $`\Gamma`$-covariant Pauli-Villars QED and finite-degree Euclidean $`D_4`$ $`W(F_4)`$ + $`T_+`$, while fixed-clock $`O_h \times \mathbb{Z}_t`$ violates Crab Nebula bounds by $`+10.18`$ to $`+10.34`$ orders of magnitude.
   - Exact $`D_{3,1}`$ hyperboloid counting ($`N \sim T^2`$, $`\sum t^2 \sim T^4`$) and `BigInt` $`\Lambda_{xy}`$ orbits prove sharply that finite-degree local Lorentzian QCAs cannot preserve $`O^+(3, 1, \mathbb{Z})`$.
2. **What remains open outside this interactive finite-volume study:**
   - **Larger closed quotients and $`\mathrm{SU}(3)`$ fundamental-adjoint scaling:** Confirming whether a genuine second-order 5D critical endpoint exists anywhere in the $`(\beta_F, \beta_A)`$ plane (or for $`\mathrm{SU}(3)`$ with mixed fundamental-adjoint couplings) requires finite-size scaling of susceptibility and Binder cumulants across larger closed congruence manifolds (such as $`V_4^{(4)}`$ at 384 cells and $`Q_3`$ at 6,318 cells) using multicanonical reweighting.
   - **Direct dynamical $`\mathrm{SU}(3)`$ confirmation at $`\beta = 8.76`$:** While $`8.758 > 7.40`$ places $`g_5^2 = 1.39224`$ on the Coulomb side of $`V_4`$'s $`\mathrm{SU}(3)`$ transition under the exact hyperbolic triangle area $`A_3 = 0.3597`$, using the flat Euclidean chord area $`A_{\mathrm{Euc}} = 0.4011`$ lowers $`\beta_{\mathrm{phys}}`$ to 7.04–7.32 (right on the transition edge), so finite-curvature $`O(a^2 / L_{\mathrm{AdS}}^2)`$ lattice-to-continuum matching uncertainties are $`O(15\%\text{–}20\%)`$ at $`d_{\mathrm{cell}} \approx L_{\mathrm{AdS}}`$.
   - **Real-time Lorentzian QCA construction:** The non-compactness theorem proves that a finite-neighbor fixed-clock unitary QCA cannot avoid $`O_h \times \mathbb{Z}_t`$ radiative dim-4 splitting on its own, leaving Euclidean $`W(F_4)`$ + $`T_+`$ reconstruction or infinite-degree causal-set dynamics as the only two mathematically consistent routes to radiative Lorentz protection.
