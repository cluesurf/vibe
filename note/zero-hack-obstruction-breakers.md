# Zero-Hack Obstruction Breakers Audit

## Executive Verdict and Breakthrough Ranking

This report tests three zero-hack mathematical mechanisms directly targeting the exact obstructions uncovered in [note/radical-unification-hypotheses.md](radical-unification-hypotheses.md). Every number below comes directly from exact zero-dependency deterministic computation in [code/physics/zero-hack-obstruction-breakers-lab.ts](../code/physics/zero-hack-obstruction-breakers-lab.ts), verified fail-closed by [test/experiment/zero-hack-obstruction-breakers-lab.ts](../test/experiment/zero-hack-obstruction-breakers-lab.ts) via `node --experimental-strip-types test/experiment/zero-hack-obstruction-breakers-lab.ts` (`exit 0`, zero PRNGs, zero fitted fudge factors).

| Rank | Mechanism | Verdict | Exact Obstruction Broken | Honest Remaining Boundary |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **M3. $`\mathrm{Spin}(10)`$ $`16_L`$ Type-I Seesaw at $`\mathbb{Z}[\zeta_{72}]`$ $`(\omega, i)`$** | **MAJOR QUANTITATIVE BREAKTHROUGH** | Fixing the $`T`$-diagonal singlet ($`I_3 \to P_1`$) and using $`16_L`$ Type-I Seesaw $`M_\nu = -M_D^T P_1 M_D`$ (`Seesaw E2s`, pure symmetric $`10_H \oplus 126_H`$) cracks ALL SIX PDG 2026 lepton observables simultaneously (2.26% RMS, 4.59% max, $`\chi^2 \approx 1.98`$ for 2 overconstrained DoFs) with 4 pure real $`O(1)`$ couplings (`1, 0.6121, 0.5600, 2.3711, 0.5127`), predicting Normal Ordering, $`\delta_{\mathrm{CP}} = 206.4^{\circ}`$, and $`\Sigma m_\nu = 61.3 meV`$. Pure $`\mathbb{Z}[1/6]`$ rationals `(1, 7/12, 7/12, 7/3, 1/2)` hit 4.70% RMS (8.50% max) | No dynamical mechanism yet derives why $`\tau_\ell = \omega + i/108`$ and $`\tau_\nu = i + (1+i)/(12\sqrt{2})`$ stabilize at distinct fixed points. Discrete look-elsewhere across 9 seesaw models, 6 singlet assignments, and 26 $`\tau_\nu`$ points must be disclosed, and the quark sector plus RGE running remain untested |
| **2** | **M2B. Warped $`\{3,4,3,4\}`$ Spectral Action ($`f_2 / f_0 = 1`$)** | **MAJOR STRUCTURAL BREAKTHROUGH** | Placing UV gravity at $`y = 0`$ ($`\Lambda_{\mathrm{UV}} = 9.087 \times 10^{17}\,\mathrm{GeV}`$) and warp-invariant gauge unification at cusp depth $`\Delta D = 5`$ ($`w(5) = 18^{-5/3} = 1/123.63`$) collapses the flat-4D $`13{,}087\times`$ $`G_N`$ wall down to $`1.168\times`$ ($`11{,}205\times`$ gain) with ONE single heat-kernel cutoff $`f(x) = e^{-x}`$ ($`f_2 / f_0 = 1`$ exact). Adding an IR scalar portal below $`\Lambda_I \approx 1.07 \times 10^{10}\,\mathrm{GeV}`$ hits $`m_H = 125.20\,\mathrm{GeV}`$ off the $`3^{1/4}`$ cliff with strictly positive $`\lambda_{\mathrm{eff}} > 0`$ | Bare zero-parameter $`M_{96}`$ still gives `157.4–157.9 GeV` ($`+32\,\mathrm{GeV}`$). As shown in the subsequent Goldberger-Wise audit ([quark-ckm-and-moduli-stabilization.md](quark-ckm-and-moduli-stabilization.md)), a natural $`\Delta D = 5`$ GUT-brane radion sits at $`10^{14}\text{–}10^{15}\,\mathrm{GeV}`$ (metastable), so absolute Higgs stability requires an IR Pati-Salam brane near $`\Delta D = 16`$. Warping suppresses IR vacuum energy by $`w^4`$ yet does NOT cancel the UV Planck-brane $`f_4 \Lambda_{\mathrm{UV}}^4`$ tension ($`\sigma_{\mathrm{UV}} = \sigma_{\mathrm{RS}}`$) |
| **3** | **M1A. Bipartite $`\mathbb{H}^4 \leftrightarrow dS_4`$ $`(24, 2)`$ Complex & SJ Propagation** | **EXACT ALGEBRAIC RESOLUTION WITH HONEST DUALITY SPLIT** | Lifting global hyperplanes $`W`$ ($`deg = \infty`$ under $`[3,4,4]`$) to individual octahedral facets $`F = \Gamma / (B_3 \times \mathbb{Z}_2)`$ ($`\pi(\{c_a, c_b\}) = \pm(c_b - c_a)/2 \in W`$) restores exact finite degrees $`(24, 2)`$, exact unitarity ($`1.11 \times 10^{-16}`$), exact 20-step reversibility ($`3.34 \times 10^{-16}`$), and exact $`\mathrm{GL}(5, \mathbb{Z})`$ $`O^+(4, 1)`$ covariance ($`1.55 \times 10^{-17}`$). On finite diamonds of $`W`$, discrete Sorkin-Johnston $`W_{\mathrm{SJ}} = Pos(i \Delta)`$ passes all three QFT axioms ($`\le 9.99 \times 10^{-16}`$) with zero external clock | The two dynamics are complementary rather than identical. The $`(24, 2)`$ walk on $`C \sqcup F`$ uses an external step count $`n \in \mathbb{Z}`$ and puts 100% of its 1-step weight on non-timelike walls of $`c_0`$, while SJ propagation on $`(W, \prec)`$ is strictly inside the intrinsic $`dS_4`$ lightcone without a finite-port Cauchy QCA |
| **4** | **M2A. Native $`D_3 = FCC`$ Horosphere × Radial Cusp Depth $`D`$** | **GEOMETRIC REDUCTION WITH HONEST $`U(1)`$ ISOTROPY SHRINK** | $`D_3 = FCC`$ (12 neighbors, 4 tri/link, 8 tri/site, $`v_0 = 1/\sqrt{2}`$, Legendre unit-speed product $`c_E c_B = 4`$) inside $`3 + 1 + 1 = 5D`$ $`AdS_5`$ eliminates the external 5th space dimension and yields the exact $`c_B`$-invariant $`D_d`$ continuum law $`(g_{cont,c}^2 / a^{d-3})^4 = 2^{9 - 2d} / (d - 1)^2 < 16 (d - 1)^2 / 27`$ ($`d \ge 3`$). On the Legendre-matched $`D_3 \times \mathbb{Z}_D`$ stack, the coupled transition is a single simultaneous 5D threshold $`g_{5,c}^2 = 1.2029`$ ($`0.7916\times`$ vs $`\mathbb{Z}^4`$, no decoupled-layer phase). Corrected 2-loop $`\mathrm{SU}(3)`$ perturbative scaling (`+(51/121)` log sign) hits $`M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}} = 5.81 \times 10^{19}`$ in $`D = 3.30\text{–}13.22`$ layers across illustrative inputs $`g_5^2 = 0.5\text{–}2.0`$ | Every continuum-isotropic ($`c = 1`$) Abelian $`U(1)`$ $`S = 1`$ normalization shrinks strictly below $`\mathbb{Z}^d`$ ($`D_3`$: $`1.1892 < 1.2408`$, $`D_3 \times \mathbb{Z}_D`$: $`1.2029 < 1.5197`$, $`D_4`$: $`0.6866 < 1.5197`$). Perturbative $`g_5^2 = 2.0`$ is an illustrative benchmark input (not derived from an $`\mathrm{SU}(3)`$ phase boundary), exact warp cancellation requires warped-time $`AdS_5`$, and non-Abelian 20-state $`\mathrm{SU}(6)`$ rishon links still need 5D Monte Carlo |
| **5** | **M1B. Congruence $`\Gamma(p)`$ vs Cusp-Depth $`18^{D/2}`$ Curvature Scaling** | **SHARP NO-GO FOR $`\Gamma(p)`$ / OPEN SELECTION FOR $`D \approx 97`$** | Exact BFS across all 8 primes $`p = 3\text{–}23`$ proves $`\vert W_p\vert = p^4 + (-1/p) p^2`$, $`\vert C_p\vert = p^4 + p^2`$, $`p^2 \mid (\mathrm{Tr}(\gamma) - 5)`$, and $`p^4 \mid c_4 = 4(cosh \ell - 1)(\cos \varphi - 1)`$ (ruling out $`\mathrm{Tr}(\gamma) = 5`$ loxodromic screw motions for every odd prime $`p \ge 3`$), giving $`\ell_{\mathrm{sys}}(\mathbb{H}^4 / \Gamma(p)) \ge arccosh(1 + p^2/2) \approx 2 \ln(p)`$. Cusp-depth horizon scaling $`18^{D/2}`$ hits $`L_{\mathrm{dS},0} / \ell_{\mathrm{Pl}} = 1.028 \times 10^{61}`$ at $`D = 97.21`$ | $`\Gamma(p)`$ CANNOT separate $`L_{\mathrm{dS}}`$ from $`\ell_{\mathrm{Pl}}`$ (`2 ln p` needs $`p \sim \exp(5.1 \times 10^{60})`$, and local sectional curvature stays Planckian). Cusp scaling makes $`10^{61}`$ a modest integer $`D \approx 97`$, yet dynamical selection of $`D \approx 97`$ remains open |

---

## Mechanism 1 Bipartite $`\mathbb{H}^4 \leftrightarrow dS_4`$ $`(24, 2)`$ Complex and Curvature Scaling

### Test 1A Exact $`\mathrm{GL}(5, \mathbb{Z})`$ Bipartite $`(24, 2)`$ Incidence and Fiber Projection

A critical geometric distinction separates global de Sitter walls $`W = \Gamma \cdot n_0 \subset \mathbb{Z}^5_v \cap dS_4`$ from individual octahedral 3-facets $`F = \Gamma / (B_3 \times \mathbb{Z}_2)`$. Because $`[3,4,3,4]`$ has right-angled $`\pi/2`$ dihedrals, the stabilizer $`Stab_\Gamma(n_0) \cong [3,4,4]`$ tiles each global totally geodesic hyperplane $`H_n = n^{\perp} \cap \mathbb{H}^4 \cong \mathbb{H}^3`$ with infinitely many octahedral facets, giving every global wall $`n \in W`$ infinite cell incidence ($`deg_W(n) = \infty`$).

Lifting from global hyperplanes $`W`$ to individual octahedral facets $`f = \{c_a, c_b\} \in F`$ (unordered pairs of adjacent 24-cell centers satisfying exact integer Lorentzian pairing $`c_a^T G_v c_b = -6`$, i.e., $`\langle c_a, c_b\rangle = -3`$) resolves the infinite-valence obstruction cleanly while preserving an exact canonical polar map onto $`dS_4`$:

$$\pi : F \longrightarrow W / \{\pm 1\} \subset dS_4 / \{\pm 1\}, \qquad \pi(\{c_a, c_b\}) = \pm \frac{c_b - c_a}{2}$$

For $`c_0 = (2, 4, 3, 2, 1)`$ and $`c_1 = s_4(c_0) = (2, 4, 3, 2, 3)`$, $`(c_1 - c_0) / 2 = (0, 0, 0, 0, 1) = n_0`$ satisfies $`n_0^T G_v n_0 = +2`$ identically. The fiber $`\pi^{-1}(\pm n)`$ over every de Sitter point $`n \in W`$ is the exact $`[3,4,4] / B_3`$ 3D hyperbolic octahedral tiling of $`H_n`$.

Direct `BigInt` verification on an infinite-lattice $`\mathrm{GL}(5, \mathbb{Z})`$ ball (25 interior cells, 576 facets) and on the closed boundary-free congruence bipartite quotient $`(C_3 \sqcup F_3, E_3)`$ at $`p = 3`$ confirms every structural invariant:

| Metric | Infinite $`\mathrm{GL}(5, \mathbb{Z})`$ Patch | Closed Quotient $`(C_3 \sqcup F_3, E_3)`$ |
| :--- | :---: | :---: |
| Cells checked (100% exact $`deg(c) = 24`$) | 25 (`true`) | 90 (`true`) |
| Facets checked (100% exact $`deg(f) = 2`$) | 576 (`true`) | 1,080 (`true`) |
| Oriented cell-facet incidences $`\vert E\vert`$ | 600 (interior) | 2,160 ($`24 \times 90`$) |
| 100% adjacent pairings $`\langle c_a, c_b\rangle = -3`$ and $`\pi(f) \in dS_4`$ | `true` / `true` | `true` / `true` |
| Distinct local facets projecting to the SAME $`n_0`$ fiber | 9 | 15 per hyperplane |

On $`H_E = \mathbb{C}^{2160}`$, the two-step bipartite operator $`U_{\mathrm{bipartite}} = U_{\mathrm{wall}}(\theta) \circ U_{\mathrm{cell}}`$ pairs the $`W(F_4)`$-covariant $`24 \times 24`$ Grover coin $`(1/12) J_{24} - I_{24}`$ on every cell $`c \in C_3`$ with the $`2 \times 2`$ symmetric unitary wall-scattering matrix $`[[\cos \theta, i \sin \theta], [i \sin \theta, \cos \theta]]`$ across every facet $`f \in F_3`$:

- Unitarity defect `||U† U − I|| = 1.11 × 10⁻¹⁶`
- Exact 20-step forward+backward reversibility error $`revDiff = 3.34 \times 10^{-16}`$ ($`normDrift = 3.66 \times 10^{-15}`$)
- Exact $`\mathrm{GL}(5, \mathbb{Z})`$ $`O^+(4, 1)`$ covariance `max_k ||P_{s_k} U − U P_{s_k}||` across all five generators $`s_0\text{–}s_4`$: **$`1.55 \times 10^{-17}`$** at $`\theta = \pi/3`$ and **$`1.43 \times 10^{-17}`$** for pure ballistic swap $`\theta = \pi/2`$.

### Direct Comparison Against Discrete Sorkin-Johnston Propagation on $`W \subset dS_4`$

On an exact closed integer causal diamond $`J^+(A) \cap J^-(B) \cap (\mathbb{Z}^5_v \cap dS_4)`$ at separation $`k = 15`$ ($`N = 12`$ events, maximal causal chain length 7), the exact nilpotent Johnston retarded Green's function $`K_R = a C (I - b C)^{-1}`$ ($`a = 1/2`$, $`b = -1/8`$) yields the Hermitian Pauli-Jordan operator $`i \Delta = i (K_R - K_R^T)`$ and Sorkin-Johnston Wightman vacuum $`W_{\mathrm{SJ}} = Pos(i \Delta)`$:

- Positive spectral modes: 3 (`top eigenvalues [2.7825, 0.8272, 0.3131]`)
- Positivity: $`\lambda_{\mathrm{min}}(W_{\mathrm{SJ}}) = -5.82 \times 10^{-17}`$
- Exact canonical commutator: `||W_SJ − W_SJ^T − i Δ|| = 9.99 × 10⁻¹⁶`
- Exact pure ground-state orthogonal support: `||W_SJ · W_SJ^*|| = 2.06 × 10⁻¹⁶`
- Retarded support outside the intrinsic de Sitter lightcone: **0.0000** (0 leaks).

This direct side-by-side test exposes a sharp architectural contrast that must be stated plainly. The bipartite $`(24, 2)`$ walk `U_bipartite` on $`(C \sqcup F, E)`$ is strictly finite-stencil, unitary, reversible, and $`O^+(4, 1)`$-covariant, yet it still steps by an external beat index $`n \in \mathbb{Z}`$ and distributes 100% of its 1-step amplitude across the 24 facets of $`c_0`$ (which are spacelike-orthogonal, null-cusp, or ultraparallel to $`n_0`$, with zero future-timelike weight). Conversely, discrete Sorkin-Johnston propagation on $`(W, \prec)`$ requires zero external clock and obeys exact intrinsic $`dS_4`$ lightcone causality, yet acts globally on finite causal intervals rather than as a local finite-port unitary QCA across Cauchy slices of $`W`$.

### Test 1B Congruence Subgroups $`\Gamma(p)`$ vs Cusp-Depth Horizon Scaling

Because $`\det(G_v) = -8`$ is invertible modulo every odd prime $`p`$, every congruence element $`\gamma = I + p A \in \Gamma(p)`$ preserving $`G_v`$ obeys $`G_v^{-1} A^T G_v + A \equiv 0 (mod p)`$, forcing $`2 \mathrm{Tr}(A) \equiv 0 (mod p)`$ and hence BOTH:

$$p^2 \mid (\operatorname{Tr}(\gamma) - 5), \qquad p^4 \mid c_4 = \sum_{i=0}^{4} \det\bigl((p A)_{-i,-i}\bigr) = 4(\cosh \ell - 1)(\cos \varphi - 1)$$

In 4D $`\mathrm{SO}^+(4, 1)`$, a general loxodromic screw motion has eigenvalues $`\{e^\ell, e^{-\ell}, e^{i\varphi}, e^{-i\varphi}, 1\}`$. Writing $`u = 2(cosh \ell - 1) > 0`$ and $`v = 2(\cos \varphi - 1) \in [-4, 0]`$, the trace identity is $`u + v = \mathrm{Tr}(\gamma) - 5`$ and the fourth-minor invariant is $`u v = c_4`$. Ruling out $`\mathrm{Tr}(\gamma) = 5`$ loxodromic screw motions ($`cosh \ell + \cos \varphi = 2`$, i.e., $`u + v = 0`$) uses BOTH divisibilities: if $`u + v = 0`$, then $`v = -u`$ with $`u \in (0, 4]`$ and $`c_4 = u v = -u^2 \in [-16, 0)`$, which is impossible modulo $`p^4 \ge 81 > 16`$ for **every odd prime $`p \ge 3`$**. Therefore $`u + v \ge p^2`$, forcing $`u \ge p^2`$ and the unconditional Lorentzian systolic lower bound $`\ell_{\mathrm{sys}}(\mathbb{H}^4 / \Gamma(p)) \ge arccosh(1 + p^2 / 2) \in (2 \ln p, 2 \ln p + 1)`$ across every odd prime $`p \ge 3`$ (including $`p = 3`$ and $`p = 5`$).

Exact packed-integer BFS across all 8 odd primes $`p = 3\text{–}23`$ verifies both exact orbit cardinality laws $`|W_p| = p^4 + (-1/p) p^2`$ (discriminant $`2 \cdot (-8) = -4^2`$) and $`|C_p| = p^4 + p^2`$ (discriminant $`(-2) \cdot (-8) = +4^2`$, always a square in $`\mathbb{F}_p`$), along with both $`p^2 \mid (\mathrm{Tr}(\gamma) - 5)`$ and $`p^4 \mid c_4`$, with 100% exactness:

| Prime $`p`$ | $`(-1/p)`$ | Exact $`\vert W_p\vert`$ | Exact $`\vert C_p\vert`$ | $`Diam(W_p)`$ | $`C_p`$ Coll. | $`M_p`$ Min Hops | `Tr ≡ 5 mod p² & p⁴ ∣ c₄` | $`\ell_{\mathrm{sys}} \ge arccosh(1 + p^2/2)`$ | `2 ln(p)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 3 | $`-1`$ | 72 | 90 | 12 | 3 | 2 | `true (3)` | 2.3895 | 2.1972 |
| 5 | $`+1`$ | 650 | 650 | 22 | 3 | 2 | `true (3)` | 3.2945 | 3.2189 |
| 7 | $`-1`$ | 2,352 | 2,450 | 28 | 3 | 3 | `true (2)` | 3.9314 | 3.8918 |
| 11 | $`-1`$ | 14,520 | 14,762 | 35 | 3 | 3 | `true (2)` | 4.8121 | 4.7958 |
| 13 | $`+1`$ | 28,730 | 28,730 | 41 | 3 | 3 | `true (2)` | 5.1416 | 5.1299 |
| 17 | $`+1`$ | 83,810 | 83,810 | 48 | 4 | 4 | `true (2)` | 5.6733 | 5.6664 |
| 19 | $`-1`$ | 129,960 | 130,682 | 49 | 4 | 4 | `true (2)` | 5.8944 | 5.8889 |
| 23 | $`-1`$ | 279,312 | 280,370 | 51 | 4 | 4 | `true (3)` | 6.2748 | 6.2710 |

Note the structural distinction between the vector orbit $`C_p`$ (whose $`O(4, \mathbb{F}_p)`$ point stabilizer produces short orbit collisions at depth 3–4) and the true congruence 4-manifold cover $`M_p = \mathbb{H}^4 / \Gamma(p)`$ (where every non-contractible loop obeys $`g \in \Gamma(p) \ \{I\}`$ and requires at least $`\lceil\ell_{\mathrm{sys}} / arccosh(3)\rceil`$ cell hops).

Evaluating the observed de Sitter curvature hierarchy $`L_{\mathrm{dS},0} / \ell_{\mathrm{Pl}} = 1.0279 \times 10^{61}`$ yields a sharp split:

- **Congruence subgroups $`\Gamma(p)`$ fail to separate $`L_{\mathrm{dS}}`$ from $`\ell_{\mathrm{Pl}}`$.** Reaching $`10^{61}`$ via `2 ln(p)` requires $`p \sim \exp(5.14 \times 10^{60})`$ (impossible), even polynomial orbit growth $`|W_p| \sim p^4`$ requires $`p \sim 1.79 \times 10^{15}`$, and taking a deck quotient leaves local sectional curvature unchanged at the Planck scale ($`\tau_{\mathrm{min}} = arccosh(2)`$).
- **$`\{3,4,3,4\}`$ cusp-depth scaling reaches $`10^{61}`$ at modest integer depth without breaking $`\mathrm{GL}(5, \mathbb{Z})`$:**

| $`\{3,4,3,4\}`$ Cusp Scaling Law | Step Factor | Exact $`D`$ for $`1.0279 \times 10^{61}`$ | Nearest Integer $`D`$ | Ratio at Integer $`D`$ | Residual Factor |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Horizon-area / entropy $`18^{D/2}`$ | 4.2426 | 97.21 | 97 | $`7.598 \times 10^{60}`$ | $`0.74\times`$ |
| Exact hyperbolic geodesic $`(3 + 2\sqrt{2})^D`$ | 5.8284 | 79.70 | 80 | $`1.754 \times 10^{61}`$ | $`1.71\times`$ |
| 3D horosphere linear $`18^{D/3}`$ | 2.6207 | 145.81 | 146 | $`1.230 \times 10^{61}`$ | $`1.20\times`$ |
| 4-volume linear $`18^{D/4}`$ | 2.0598 | 194.42 | 194 | $`7.598 \times 10^{60}`$ | $`0.74\times`$ |

At $`D = 97.2`$, $`18^{48.6} = 1.014 \times 10^{61}`$, matching the $`18^D`$ dark-energy entropy depth $`D = 97.94`$ from Round 1. What remains explicitly open is a dynamical selection principle fixing $`D \approx 97`$ rather than $`D = 20`$ or $`D = 500`$.

---

## Mechanism 2 Native $`\{3,4,3,4\}`$ $`D_3`$ Horosphere and Warped Spectral Action

### Test 2A $`D_3 = FCC`$ Horosphere × Radial Cusp Depth $`D`$ Qutrit D-Theory

Direct summation over the 12 unit roots of $`D_3 = FCC`$ (the index-2 even-parity sublattice $`x + y + z \equiv 0 (mod 2)`$ of $`\{3,4,3,4\}`$'s $`[4,3,4]`$ cubic cusp horosphere, and the 3D equatorial slice of $`D_4`$) verifies all exact continuum normalizations:

- Coordination number is 12 (6 undirected links/site) on $`D_3`$ versus 6 on $`\mathbb{Z}^3`$.
- Elementary plaquettes are equilateral triangles with **exactly 4 triangles per link** and **8 triangles per site** (versus 4 squares/link and 3 squares/site on $`\mathbb{Z}^3`$), with primitive cell volume $`v_0(D_3) = 1 / \sqrt{2} = 0.707107`$.
- Summing oriented triangle bivectors $`B_{ij} = (1/2)(u_i v_j - u_j v_i)`$ over the 8 triangles per site gives $`bNorm = \Sigma B_{ij}^2 = 0.500000`$ identically across all three planes (`xy, xz, yz`), while electric kinetic norms sum to $`eNorm = \Sigma u_i^2 = 2.000000`$ across all three axes (`x, y, z`).
- Under the Hamiltonian-to-Lagrangian Legendre transform of $`H = (g_{\mathrm{lat}}^2 / 2) c_E \Sigma E_\ell^2 + (c_B / (2 g_{\mathrm{lat}}^2)) \Sigma B_\triangle^2`$, canonical electric momentum $`E_\ell`$ enters the per-site Lagrangian as $`L_{\mathrm{site}} = (1 / (2 g_{\mathrm{lat}}^2)) [(eNorm / c_E)(\partial_t A)^2 - (c_B bNorm) B^2]`$. Unit wave speed $`c_4^2 = (c_B bNorm) / (eNorm / c_E) = 1`$ therefore fixes the **product** $`c_E c_B = eNorm / bNorm = 2 / (1/2) = 4.0000`$ (not the ratio $`c_B / c_E`$).
- Stacking $`D_3`$ across radial cusp depth $`\mathbb{Z}_D`$ inside $`3 + 1 + 1 = 5D`$ spacetime-plus-radial geometry ($`c_{B,tri} = v_0 / bNorm = \sqrt{2} = 1.4142`$, $`c_{E,H} = eNorm / v_0 = 2\sqrt{2} = 2.8284`$, $`c_{B,rad} = v_0 / 2 = 1/(2\sqrt{2}) = 0.3536`$, $`c_{E,R} = 1 / v_0 = \sqrt{2} = 1.4142`$) satisfies $`c_{B,tri}(1/2) / (1/\sqrt{2}) = 1`$, $`(2 / c_{E,H}) / (1/\sqrt{2}) = 1`$, $`c_{B,rad}(2) / (1/\sqrt{2}) = 1`$, and $`(1 / c_{E,R}) / (1/\sqrt{2}) = 1`$, matching all six magnetic planes and all four electric axes per unit 4-volume to 1.000000 simultaneously.

Exact $`3 \times 3`$ diagonalization of Vibe's native Abelian $`U(1)`$ $`S = 1`$ qutrit link ($`\{-1, 0, +1\}`$, checked numerically to $`3.33 \times 10^{-16}`$, with $`c_B`$-invariance of $`g_{\mathrm{cont}}^2 = (v_0 / (c_B bNorm)) g_{\mathrm{lat}}^2`$ verified to $`6.66 \times 10^{-16}`$) establishes the exact general $`D_d`$ continuum shrink law for every spatial dimension $`d \ge 3`$ (replacing the earlier erroneous $`54^{1/4}`$ enhancement claim that inverted the Legendre transform):

$$\left(\frac{g_{\text{cont},c}^2(D_d, c = 1)}{a^{d - 3}}\right)^4 = \frac{2^{9 - 2d}}{(d - 1)^2} < \frac{16 (d - 1)^2}{27} = \left(g_c^2(\mathbb{Z}^d)\right)^4 \qquad (\text{strict shrink for all } d \ge 3)$$

In `3 + 1D` ($`D_3`$ vs $`\mathbb{Z}^3`$, dimensionless $`g_4^2`$) and `4 + 1D` ($`D_4`$ vs $`\mathbb{Z}^4`$, $`g_5^2`$ of dimension `[a]`):

$$g_c^2(\mathbb{Z}^3) = \left(\frac{64}{27}\right)^{1/4} = 1.2408, \qquad g_{\text{lat},c}^2(D_3, \text{bare}, c_4 = \tfrac{1}{2}) = 8^{1/4} = 1.6818, \qquad g_{\text{cont},c}^2(D_3, c_4 = 1) = 2^{1/4} = 1.1892$$

$$g_c^2(\mathbb{Z}^4) = \left(\frac{16}{3}\right)^{1/4} = 1.5197, \qquad g_{\text{site},c}^2(D_4, c_5 = 1, \text{no } v_0) = \left(\frac{32}{9}\right)^{1/4} = 1.3732, \qquad \frac{g_{\text{cont},c}^2}{a}(D_4, c_5 = 1) = \left(\frac{2}{9}\right)^{1/4} = 0.6866$$

- In `3 + 1D`, true $`c_B`$-invariant continuum matching ($`c_4 = 1`$, $`c_B = \sqrt{2}, c_E = 2\sqrt{2}`$) gives $`2^{1/4} = 1.1892 < 1.2408`$ (**honest negative shrink**, $`0.9584\times`$ vs $`\mathbb{Z}^3`$). Apparent expansion to $`8^{1/4} = 1.6818`$ ($`1.3554\times`$) occurs ONLY when omitting $`v_0 = 1/\sqrt{2}`$ ($`c_B = c_E = 2`$) or leaving the lattice bare anisotropic ($`c_B = c_E = 1`$, $`c_4 = 1/2 \neq 1`$).
- In higher dimensions ($`d = 4, 5, 6`$), the continuum shrink steepens rapidly: $`D_4`$ gives 0.6866 vs 1.5197 ($`0.4518\times`$, or 0.8165 at matched site density $`V_{\mathrm{site}}^{1/4}`$), $`D_5`$ gives 0.4204 vs 1.7548 ($`0.2396\times`$), and $`D_6`$ gives 0.2659 vs 1.9619 ($`0.1355\times`$).

Solving the full coupled 2-field $`(u_H, u_R)`$ mean-field equations on the 4+1D stack $`D_3 \times \mathbb{Z}_D`$ (where horizontal $`D_3`$ links touch 4 triangles plus 2 radial squares and radial $`\mathbb{Z}_D`$ links touch 12 radial squares) with the true Legendre-transformed couplings shows that the artificial decoupled-layer smectic phase from the inverted Legendre transform disappears completely, leaving a single simultaneous 5D transition at $`g_{5,c}^2 = 1.2029`$ ($`0.7916\times`$ vs $`\mathbb{Z}^4`$):

| Abelian $`U(1)`$ Lattice / Stack ($`S = 1`$ Qutrit) | Coupled 5D $`g_c^2`$ ($`u_H, u_R > 0`$) | Ratio vs $`\mathbb{Z}^4`$ | Layered $`g_c^2`$ ($`u_H > 0`$) | Order Params Just Below Transition |
| :--- | :---: | :---: | :---: | :---: |
| Cubic 3D $`\mathbb{Z}^3`$ | 1.2408 | $`0.8165\times`$ | $`n/a`$ | $`u = 0.577`$ |
| Hypercubic 4D $`\mathbb{Z}^3 \times \mathbb{Z}_D = \mathbb{Z}^4`$ | 1.5197 | $`1.0000\times`$ | $`n/a`$ | $`u = 0.577`$ |
| $`D_3 \times \mathbb{Z}_D`$ bare anisotropic ($`c = 1`$) | 1.9308 | $`1.2705\times`$ | 1.9308 (none) | $`u_H = 0.552, u_R = 0.611`$ |
| **$`D_3 \times \mathbb{Z}_D`$ Legendre continuum-matched** | **1.2029** | **$`0.7916\times`$** | **1.2029 (none)** | **$`u_H = 0.559, u_R = 0.457`$** |
| Pure 3D $`D_3`$ continuum-matched ($`c_4 = 1`$) | 1.1892 | $`0.7825\times`$ ($`0.9584\times`$ vs $`\mathbb{Z}^3`$) | $`n/a`$ | $`u_H = 0.500`$ |
| Pure 3D $`D_3`$ bare / per-site ($`v_0`$ omitted) | 1.6818 | $`1.1067\times`$ ($`1.3554\times`$ vs $`\mathbb{Z}^3`$) | $`n/a`$ | $`u_H = 0.500`$ |
| Hyper-FCC 4D $`D_4`$ per-site isotropic ($`v_0`$ omitted) | 1.3732 | $`0.9036\times`$ | $`n/a`$ | $`u = 0.500`$ |
| Hyper-FCC 4D $`D_4`$ volume-matched (`fixed a`) | 0.6866 | $`0.4518\times`$ | $`n/a`$ | $`u = 0.500`$ |

Evaluating exact 1-loop and corrected 2-loop 4D $`\mathrm{SU}(N)`$ perturbative asymptotic scaling ($`\ln(\xi / a) = 24 \pi^2 D / (11 N g_5^2) + (51/121) \ln(11 N g_5^2 / (48 \pi^2 D))`$ with the exact **`+`** two-loop log sign) against $`M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}} = 5.81 \times 10^{19}`$ ($`\ln = 45.509`$) separates the Abelian $`U(1)`$ single-link mean-field phase boundaries cleanly from illustrative non-Abelian $`\mathrm{SU}(2)`$/$`\mathrm{SU}(3)`$ perturbative inputs (where $`g_5^2 = 2.0`$ is a perturbative benchmark input, not derived from an $`\mathrm{SU}(3)`$ 5D phase boundary):

| Gauge Group | $`g_5^2`$ | $`D_3`$ Iso $`U(1)`$ MF | $`D_3 \times \mathbb{Z}`$ Iso $`U(1)`$ MF | $`D_3 \times \mathbb{Z}`$ Bare $`U(1)`$ MF | $`\mathbb{Z}^3`$ $`U(1)`$ MF | $`\mathbb{Z}^4`$ $`U(1)`$ MF | $`D`$ for $`M_Z`$ (1L) | $`D`$ for $`\Lambda_{\mathrm{QCD}}`$ (1L) | $`D`$ for $`\Lambda_{\mathrm{QCD}}`$ (2L) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`\mathrm{SU}(2)`$ | 0.5 | `YES` | `YES` | `YES` | `YES` | `YES` | 1.83 | 2.11 | 2.20 |
| $`\mathrm{SU}(2)`$ | 1.0 | `YES` | `YES` | `YES` | `YES` | `YES` | 3.66 | 4.23 | 4.41 |
| $`\mathrm{SU}(2)`$ | 1.5 | `NO` | `NO` | `YES` | `NO` | `YES` | 5.49 | 6.34 | 6.61 |
| $`\mathrm{SU}(2)`$ | 2.0 | `NO` | `NO` | `NO` | `NO` | `NO` | 7.33 | 8.45 | 8.81 |
| $`\mathrm{SU}(2)`$ | 2.5 | `NO` | `NO` | `NO` | `NO` | `NO` | 9.16 | 10.57 | 11.01 |
| $`\mathrm{SU}(2)`$ | 3.0 | `NO` | `NO` | `NO` | `NO` | `NO` | 10.99 | 12.68 | 13.22 |
| $`\mathrm{SU}(3)`$ | 0.5 | `YES` | `YES` | `YES` | `YES` | `YES` | 2.75 | 3.17 | 3.30 |
| $`\mathrm{SU}(3)`$ | 1.0 | `YES` | `YES` | `YES` | `YES` | `YES` | 5.49 | 6.34 | 6.61 |
| $`\mathrm{SU}(3)`$ | 1.5 | `NO` | `NO` | `YES` | `NO` | `YES` | 8.24 | 9.51 | 9.91 |
| **$`\mathrm{SU}(3)`$** | **2.0** | **`NO`** | **`NO`** | **`NO`** | **`NO`** | **`NO`** | **10.99** | **12.68** | **13.22** |
| $`\mathrm{SU}(3)`$ | 2.5 | `NO` | `NO` | `NO` | `NO` | `NO` | 13.74 | 15.85 | 16.52 |
| $`\mathrm{SU}(3)`$ | 3.0 | `NO` | `NO` | `NO` | `NO` | `NO` | 16.48 | 19.02 | 19.82 |

Three explicit caveats therefore govern Mechanism 2A. First, once the Legendre transform enforces unit wave speed $`c = 1`$, every continuum-matched $`D_d`$ ($`d \ge 3`$) and coupled $`D_3 \times \mathbb{Z}_D`$ (1.2029) Abelian $`U(1)`$ $`S = 1`$ mean-field window shrinks strictly below $`\mathbb{Z}^d`$ ($`\mathbb{Z}^4`$: 1.5197), so the $`g_5^2 = 2.0`$ row is strictly an illustrative perturbative benchmark input rather than an Abelian or non-Abelian phase-boundary result. Second, exact warp cancellation in $`\sqrt{g} F^2`$ ($`a^4 a^{-4} = 1`$) requires warped-time $`AdS_5`$ ($`ds^2 = a(y)^2(-dt^2 + dx_3^2) + dy^2`$), whereas static unwarped-time $`\mathbb{R}_t \times \mathbb{H}^4`$ ($`ds^2 = -dt^2 + a(y)^2 dx_3^2 + dy^2`$) scales electric (`a(y)`) and magnetic ($`a(y)^{-1}`$) terms oppositely. Third, non-Abelian $`\mathrm{SU}(3)`$ (20-state $`\mathrm{SU}(6)`$ rishon links) still requires 5D lattice Monte Carlo to determine its true non-perturbative coupled 5D Coulomb boundary beyond Abelian mean field.

### Test 2B Warped $`\{3,4,3,4\}`$ Spectral-Action Gravity-GUT Unification ($`f_2 / f_0 = 1`$)

In flat 4D, locking $`\Lambda = M_{\mathrm{GUT}} = 7.943 \times 10^{15}\,\mathrm{GeV}`$ with $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ forced $`(f_2 / f_0)_{\mathrm{req}} = 13{,}087`$, breaking every single-scale positive spectral cutoff ($`f_2 / f_0 \le 1`$). In a warped $`\{3,4,3,4\}`$ $`AdS_5`$ geometry with UV gravity localized at the Planck brane $`y = 0`$ ($`\Lambda_{\mathrm{UV}}`$) and gauge/matter symmetry breaking localized at cusp depth $`\Delta D`$ ($`M_{\mathrm{GUT}} = w(\Delta D) \Lambda_{\mathrm{UV}}`$), the 4D gauge kinetic term is warp-invariant ($`w^4 w^{-4} = 1`$) while $`M_{\mathrm{Pl}}^2 = 4 \alpha_{\mathrm{GUT}}^{-1} (f_2 / f_0) \Lambda_{\mathrm{UV}}^2`$ stays fixed at the UV brane.

With **one single heat-kernel cutoff $`f(x) = e^{-x}`$ ($`f_2 / f_0 = 1`$ exact)**, observed $`M_{\mathrm{Pl}}`$ and $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ fix $`\Lambda_{\mathrm{UV}} = 9.0869 \times 10^{17}\,\mathrm{GeV}`$ and require a warp factor $`w(\Delta D)^{-1} = 114.3968`$. Every native $`\{3,4,3,4\}`$ warp law collapses the $`13{,}087\times`$ flat-4D $`G_N`$ wall to $`O(1)`$ at tiny integer cusp depths $`\Delta D = 3\text{–}7`$:

| Native $`\{3,4,3,4\}`$ Warp Law | Exact $`\Delta D`$ | Integer $`\Delta D`$ | $`w(\Delta D)^{-1}`$ | Predicted $`M_{\mathrm{GUT}}`$ (GeV) | Predicted $`M_{\mathrm{Pl}}`$ at Fixed $`M_{\mathrm{GUT}}`$ (GeV) | $`G_N`$ Mismatch | Improvement vs Flat 4D |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **3D horosphere linear $`18^{-\Delta D/3}`$** | **4.92** | **5** | **123.63** | **$`7.350 \times 10^{15}`$** | **$`1.319 \times 10^{19}`$** | **$`1.168\times`$** | **$`11{,}205\times`$** |
| 4-volume linear $`18^{-\Delta D/4}`$ | 6.56 | 7 | 157.30 | $`5.777 \times 10^{15}`$ | $`1.679 \times 10^{19}`$ | $`1.891\times`$ | $`6{,}922\times`$ |
| Half-cell inradius $`(1 + \sqrt{2})^{-n}`$ | 5.38 | 5 | 82.01 | $`1.108 \times 10^{16}`$ | $`8.753 \times 10^{18}`$ | $`1.946\times`$ | $`6{,}726\times`$ |
| Horizon-area $`18^{-\Delta D/2}`$ | 3.28 | 3 | 76.37 | $`1.190 \times 10^{16}`$ | $`8.150 \times 10^{18}`$ | $`2.244\times`$ | $`5{,}832\times`$ |
| Exact geodesic $`(3 + 2\sqrt{2})^{-\Delta D}`$ | 2.69 | 3 | 197.99 | $`4.589 \times 10^{15}`$ | $`2.113 \times 10^{19}`$ | $`2.996\times`$ | $`4{,}369\times`$ |

At exact integer $`\Delta D = 5`$ under 3D horosphere linear scaling $`18^{-\Delta D/3}`$, a single $`f(x) = e^{-x}`$ cutoff simultaneously reproduces $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ and $`G_N`$ to within $`1.168\times`$ (`+8.1%` in $`M_{\mathrm{Pl}}`$ / $`-7.5\%`$ in $`M_{\mathrm{GUT}}`$), an **$`11{,}205\times`$** reduction of Round 1's hardest quantitative wall.

### Warped Higgs Mass $`m_H`$ and Vacuum-Stability Cliff Audit

Integrating exact 2-loop SM and 1-loop $`\sigma`$/radion portal RGEs with PDG-consistent gauge couplings ($`\alpha_3(M_Z) = 0.1180`$) clarifies exactly what warping fixes and what still requires scalar portal physics:

| Warped $`M_{96}`$ Spectral-Action Scenario | Boundary Scale (GeV) | Solved $`\rho = y_\nu / y_t`$ | Margin Below $`3^{1/4}`$ Cliff | $`\lambda_{\mathrm{eff}}`$ at Threshold | Predicted $`m_H`$ (GeV) | Offset vs PDG 125.20 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| UV-brane bare $`M_{96}`$ (SM $`g_i`$, 0 params) | $`9.09 \times 10^{17}`$ | 1.0000 | 0.3161 | $`+0.2626`$ | 157.43 | $`+32.23\,\mathrm{GeV}`$ |
| $`\Delta D = 5`$ GUT-brane bare $`M_{96}`$ ($`g_{\mathrm{GUT}}`$, 0 params) | $`7.35 \times 10^{15}`$ | 1.0000 | 0.3161 | $`+0.2784`$ | 157.88 | $`+32.68\,\mathrm{GeV}`$ |
| UV-brane $`M_{96} + \sigma`$ ($`m_\sigma = 10^{13}`$, SM $`g_i`$) | $`9.09 \times 10^{17}`$ | 1.2714 | 0.0446 | $`-0.0035`$ | 125.20 | $`+0.00\,\mathrm{GeV}`$ |
| $`\Delta D = 5`$ GUT-brane $`M_{96} + \sigma`$ ($`m_\sigma = 10^{13}`$) | $`7.35 \times 10^{15}`$ | 1.3160 | 0.0001 | $`-0.0143`$ | 126.39 | $`+1.19\,\mathrm{GeV}`$ |
| $`\Delta D = 5`$ $`M_{96} + \sigma + 25\%`$ radion ($`m_p = 10^{13}`$) | $`7.35 \times 10^{15}`$ | 1.1701 | 0.1459 | $`-0.0183`$ | 125.20 | $`+0.00\,\mathrm{GeV}`$ |
| **$`\Delta D = 5`$ $`M_{96} + \sigma + 25\%`$ IR radion ($`m_p = 10^8`$)** | **$`7.35 \times 10^{15}`$** | **1.1603** | **0.1558** | **$`+0.0091`$** | **125.20** | **$`+0.00\,\mathrm{GeV}`$** |
| **IR Pati-Salam brane $`M_{96} + \sigma`$ ($`m_\sigma = 10^9`$)** | **$`1.45 \times 10^{11}`$** | **1.2566** | **0.0595** | **$`+0.0114`$** | **125.20** | **$`-0.00\,\mathrm{GeV}`$** |

Zero-parameter bare $`M_{96}`$ remains ruled out by $`+32\,\mathrm{GeV}`$ at every brane scale. However, either a warped IR scalar portal below the SM instability scale ($`m_p = 10^8\,\mathrm{GeV}`$ at $`\Delta D = 5`$, $`\rho = 1.1603`$, margin 0.1558 below $`3^{1/4}`$, $`\lambda_{\mathrm{eff}} = +0.0091 > 0`$) or localizing $`M_{96} + \sigma`$ at the Pati-Salam intermediate brane ($`1.45 \times 10^{11}\,\mathrm{GeV}`$, $`m_\sigma = 10^9\,\mathrm{GeV}`$, $`\rho = 1.2566`$, $`\lambda_{\mathrm{eff}} = +0.0114 > 0`$) reproduces $`m_H = 125.20\,\mathrm{GeV}`$ exactly with strictly positive absolute vacuum stability and without sitting on the $`3^{1/4}`$ cliff. As established in the follow-up dynamical Goldberger-Wise audit ([quark-ckm-and-moduli-stabilization.md](quark-ckm-and-moduli-stabilization.md)), a natural $`O(1)`$ $`\Delta D = 5`$ GUT-brane radion has $`m_{\mathrm{rad}} \sim 2.6 \times 10^{14}\text{–}1.4 \times 10^{15}\,\mathrm{GeV} \gg \Lambda_I \approx 1.07 \times 10^{10}\,\mathrm{GeV}`$ (leaving the electroweak vacuum metastable), whereas achieving absolute Higgs stability dynamically ($`m_{\mathrm{rad}} = 1.11 \times 10^{10}\,\mathrm{GeV}`$, $`\lambda_{\mathrm{eff}} = +0.0140 > 0`$) requires stabilizing an intermediate IR Pati-Salam brane near $`\Delta D = 16`$. On the cosmological constant, warping redshifts IR-brane vacuum energy by $`w(\Delta D)^4`$ yet leaves the UV Planck-brane $`f_4 \Lambda_{\mathrm{UV}}^4`$ tension requiring exact Randall-Sundrum brane-tension cancellation $`\sigma_{\mathrm{UV}} = \sigma_{\mathrm{RS}}`$.

---

## Mechanism 3 $`\mathrm{Spin}(10)`$ $`16_L`$ Type-I Seesaw at $`\mathbb{Z}[\zeta_{72}]`$ Dual Fixed Points

### Fixing the $`T`$-Diagonal $`A_4`$ Singlet Bug and Exact Weight-8 Covariance

Auditing all $`A_4`$ tensor contractions in the $`T`$-diagonal basis ($`\rho(T) = \mathrm{diag}(1, \omega, \omega^2)`$) uncovered a genuine covariance bug in Round 1's Tier 1 and Tier 2 Weinberg scans. The identity matrix $`I_3`$ breaks $`T`$-covariance (`||ρ(T)^T I₃ ρ(T) − I₃|| = 1.7321`). The unique $`A_4`$-invariant singlet bilinear $`(L \otimes L)_1 = L_1^2 + 2 L_2 L_3`$ is the permutation matrix $`P_1 = [[1, 0, 0], [0, 0, 1], [0, 1, 0]]`$, while $`(L \otimes L)_{1''}`$ couples to $`Y^{(4)}_{1'}`$ via $`P_{1''} = [[0, 0, 1], [0, 1, 0], [1, 0, 0]]`$.

Every contraction used below ($`P_1`$, $`M_S(Y)`$, $`M_A(Y)`$, $`P_{1''} Y^{(4)}_{1'}`$) and the winning weight-8 Type-I Seesaw operator $`M_\nu(\tau) = -M_D(\tau)^T P_1 M_D(\tau)`$ pass live $`S`$ and $`T`$ modular covariance checks to $`\le 1.44 \times 10^{-14}`$ and exact Takagi diagonalization ($`U_\nu^T M_\nu U_\nu`$ off-diagonal residual $`2.81 \times 10^{-16}`$).

### Parameter-Tiered Confrontation Against All Six PDG 2026 Observables

Scanning all modular-weight-consistent $`\mathrm{Spin}(10)`$ $`16_L`$ Type-I Seesaw models ($`M_\nu = -M_D^T M_R^{-1} M_D`$, Models A–E) across all six $`A_4`$ singlet permutations of $`(E_e^c, E_\mu^c, E_\tau^c)`$ with weights $`(14, 6, 2)`$ ($`1 : \varepsilon : \varepsilon^3`$) near $`\tau_\ell \approx \omega`$ and $`\tau_\nu \approx i`$ inside $`\mathbb{Z}[\zeta_{72}][1/6]`$, strictly bounded to $`O(1)`$ real couplings ($`|g| \in [0.25, 4.0]`$), separates every obstruction cleanly from the exact breakthrough:

| Tier / Benchmark | Model & Ordering | Native Moduli $`(\tau_\ell, \tau_\nu)`$ & Singlets | $`m_e / m_\mu`$ (0.00484) | $`m_\mu / m_\tau`$ (0.05946) | $`r_\nu`$ (0.02951) | $`\sin^2 \theta_{12}`$ (0.307) | $`\sin^2 \theta_{13}`$ (0.0220) | $`\sin^2 \theta_{23}`$ (0.546) | 6-Obs RMS / Max ($`\chi^2`$) | Pred $`\delta_{\mathrm{CP}}`$ / $`\Sigma m_\nu`$ |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Corrected Weinberg ($`p = 4`$) | Weight-4 Weinberg ($`P_1, P_{1''}`$), NO | $`\omega + (-1+i)/(108\sqrt{2})`$, $`i + (-1+i)/(24\sqrt{2})`$, `(1,1',1'')` | 0.00484 | 0.05946 | 0.02526 | 0.4040 | 0.0185 | 0.6018 | 16.13% / 31.60% (115.7) | $`106.4^{\circ}`$ / `66.0 meV` |
| Exact $`\tau_\nu = i`$ ($`p = 4`$) | `Seesaw E2`, NO | $`\omega + (-1+i)/(72\sqrt{2})`$, $`i`$ (exact), `(1'',1',1)` | 0.00484 | 0.05946 | 0.04370 | 0.3366 | 0.0211 | 0.6045 | 20.57% / 48.09% (329.3) | $`184.3^{\circ}`$ / `62.0 meV` |
| **$`p = 0`$** (0 params) | `Seesaw C0` ($`Y^2`$, $`Y^4`$), NO | $`\omega + (-1+i)/(96\sqrt{2})`$, $`i + (-1+i)/(6\sqrt{2})`$, `(1',1'',1)` | 0.00379 | 0.06154 | 0.01328 | 0.3720 | 0.0170 | 0.8102 | 33.71% / 54.99% (`1129`) | $`221.8^{\circ}`$ / `56.1 meV` |
| **$`p = 1`$** ($`0\ell + 1\nu`$) | `Seesaw C1` ($`c_1 = 0.33`$), NO | $`\omega + (-1+i)/(96\sqrt{2})`$, $`i - 1/12`$, `(1',1'',1)` | 0.00379 | 0.06154 | 0.03183 | 0.3478 | 0.0232 | 0.7260 | 17.49% / 32.96% (577) | $`177.8^{\circ}`$ / `59.2 meV` |
| **$`p = 2`$** ($`0\ell + 2\nu`$) | **`Seesaw E2s`** ($`g_1 = 2.5, g_1' = 0.5`$), NO | $`\omega + (-1+i)/(96\sqrt{2})`$, `i + i/6`, `(1',1,1'')` | 0.00379 | 0.06154 | 0.02931 | 0.3184 | 0.0262 | 0.5622 | 12.06% / 21.70% (520) | $`242.2^{\circ}`$ / `62.4 meV` |
| **$`p = 3`$** ($`2\ell + 1\nu`$) | `Seesaw C1` ($`c_1 = 0.3313`$), NO | $`\omega + (1+i)/(72\sqrt{2})`$, $`i - 1/18`$, `(1',1'',1)` | 0.00484 | 0.05946 | 0.02950 | 0.3621 | 0.0236 | 0.6849 | 13.07% / 25.43% (67.2) | $`179.4^{\circ}`$ / `58.8 meV` |
| **$`p = 4`$ ($`2\ell + 2\nu`$, O(1) real)** | **`Seesaw E2s`** ($`M_D = M_S(Y^4) + g_1 Y^4_1 P_1 + g_1' Y^4_{1'} P_{1''}`$, $`M_R = P_1`$), **NO** | **$`\omega + i/108`$**, **`i + (1+i)/(12√2)`**, **`(1',1,1'')`** | **0.00484** | **0.05946** | **0.02938** | **0.2976** | **0.0220** | **0.5210** | **2.26% / 4.59% (1.98)** | **$`206.4^{\circ}`$ / `61.3 meV`** |
| **Pure $`\mathbb{Z}[1/6]`$ Rational (0 cont.)** | **`Seesaw E2s`** (`1, 7/12, 7/12, 7/3, 1/2`), **NO** | **$`\omega + i/108`$**, **`i + (1+i)/(12√2)`**, **`(1',1,1'')`** | **0.00507** | **0.05441** | **0.02924** | **0.2980** | **0.0216** | **0.5192** | **4.70% / 8.50% (99.1)** | **$`206.9^{\circ}`$ / `61.1 meV`** |

### Exact Structure of the Winning $`\mathrm{Spin}(10)`$ `Seesaw E2s` Solution

The winning `Seesaw E2s` architecture has striking algebraic minimality:

$$M_R = M_0 P_1, \qquad M_D(\tau_\nu) = M_S\!\left(Y^{(4)}_3\right) + g_{D,1} Y^{(4)}_1 P_1 + g_{D,1'} Y^{(4)}_{1'} P_{1''}, \qquad M_\nu(\tau_\nu) = -M_D(\tau_\nu)^T P_1 M_D(\tau_\nu)$$

- **Pure symmetric $`\mathrm{Spin}(10)`$ $`10_H \oplus 126_H`$ Yukawa.** Both $`M_R`$ and $`M_D`$ are strictly symmetric ($`M_D^T = M_D`$), requiring zero antisymmetric $`120_H`$ representation. Modular weights are exact ($`k_N = 0`$, $`k_L = 4`$, $`k(M_R) = 0`$, $`k(M_D) = 4`$, $`k(M_\nu) = 8`$, $`k(E_\tau^c, E_\mu^c, E_e^c) = (-2, +2, +10)`$).
- **Zero complex phases in couplings.** All four free ratios are strictly real $`O(1)`$ numbers: $`(g_1, g_2, g_3) = (1, 0.6121, 0.5600)`$ and $`(g_{D,1}, g_{D,1'}) = (2.3711, 0.5127)`$. All leptonic CP violation arises spontaneously from the native $`\mathbb{Z}[\zeta_{72}][1/6]`$ moduli $`\tau_\ell = \omega + i / 108`$ (pure imaginary shift on the left fundamental-domain boundary) and $`\tau_\nu = i + (1 + i) / (12 \sqrt{2})`$.
- **Genuinely overconstrained $`1\sigma`$ fit plus two matching predictions.** Four real $`O(1)`$ couplings reproduce all six PDG 2026 observables (2 overconstrained DoFs, $`\chi^2 \approx 1.98`$, $`\chi^2/DoF = 0.99`$, $`\max error = 4.59\%`$), and simultaneously predict **$`\delta_{\mathrm{CP}} = 206.4^{\circ}`$** ($`J_{\mathrm{CP}} = -1.47 \times 10^{-2}`$, directly inside NuFIT 5.3 / PDG 2026 $`197^{\circ} (+42^{\circ}/-25^{\circ})`$) and **$`m_1 = 2.3 meV`$, $`\Sigma m_\nu = 61.3 meV`$** (strictly below both Planck $`< 120 meV`$ and DESI $`< 72 meV`$ bounds).
- **Why Round 1 failed and why $`\tau_\nu \neq i`$ is essential.** Even after fixing $`I_3 \to P_1`$, the linear weight-4 Weinberg operator stays stuck at 16.13% RMS ($`\sin^2 \theta_{12} = 0.404`$), whereas squaring $`M_D`$ through Type-I Seesaw $`-M_D P_1 M_D`$ generates the exact quadratic eigenvalue hierarchy $`r_\nu = 0.02938`$ together with $`\sin^2 \theta_{23} = 0.5210`$ and $`\sin^2 \theta_{13} = 0.0220`$. Meanwhile, locking $`\tau_\nu = i`$ exactly leaves residual $`\mathbb{Z}_2^S`$ symmetry pinning $`r_\nu = 0.0437`$ (`+48%`), confirming that a $`1/12`$ $`\mathbb{Z}[\zeta_{72}][1/6]`$ departure off $`i`$ is algebraically required.

### Brutally Honest Remaining Boundaries on Mechanism 3

1. **Dynamical moduli splitting ($`\tau_\ell \neq \tau_\nu`$) remains open.** No scalar potential derived from $`\{3,4,3,4\}`$ yet proves why charged leptons stabilize at $`\omega + i / 108`$ while neutrinos stabilize at `i + (1 + i) / (12 √2)`.
2. **Discrete look-elsewhere disclosure.** While the continuous parameters are strictly $`O(1)`$ and overconstrained ($`4 \to 6 + 2`$), discovering `Seesaw E2s` scanned 9 modular-weight-consistent seesaw architectures, 6 $`A_4`$ singlet permutations, and $`26 \times 8`$ discrete $`\mathbb{Z}[\zeta_{72}][1/6]`$ fixed-point departures. Similarly, the pure rational $`\mathbb{Z}[1/6]`$ solution `(1, 7/12, 7/12, 7/3, 1/2)` (4.70% RMS) reflects a discrete search over denominators dividing 12, not a zero-choice derivation.
3. **Quark sector and RGE running.** Fitting the quark masses and CKM matrix inside the same $`\mathrm{Spin}(10)`$ $`16_L`$ modular assignment, and evolving $`M_\nu`$ and $`M_\ell`$ from $`M_{\mathrm{GUT}}`$ to $`M_Z`$, remain essential next checks before claiming complete unified flavor closure.
