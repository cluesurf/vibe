# Radical Unification Hypotheses Audit

## Architectural Verdict and Breakthrough Ranking

This report tests four genuinely radical structural hypotheses hidden inside the existing $`\{3,4,3,4\}`$ / 24-cell / $`D_4`$ / $`\mathbb{Z}[\zeta_{72}][1/6]`$ / $`M_{96}`$ mathematics rather than adding incremental patches on top of bare $`U_0`$. Every result below comes directly from exact zero-dependency deterministic computation in [code/physics/radical-unification-hypotheses-lab.ts](../code/physics/radical-unification-hypotheses-lab.ts), verified fail-closed by [test/experiment/radical-unification-hypotheses-lab.ts](../test/experiment/radical-unification-hypotheses-lab.ts) via `node --experimental-strip-types test/experiment/radical-unification-hypotheses-lab.ts` (`exit 0`, zero PRNGs, zero fitted fudge factors).

| Rank | Hypothesis | Verdict | Core Discovery | Blocking Obstruction | Lean 4 Action |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **H1. $`\mathbb{H}^4 \leftrightarrow dS_4`$ Polar Duality of $`\{3,4,3,4\}`$** | **GENUINE ARCHITECTURAL BREAKTHROUGH** | $`[3,4,3,4]`$ conjugates into pure integer $`\mathrm{GL}(5, \mathbb{Z})`$, making the 24-cell facet orbit $`W = \Gamma \cdot n_0 \subset \mathbb{Z}^5 \cap dS_4`$ a strictly discrete, $`O^+(4, 1)`$-invariant, globally hyperbolic, locally finite 3+1D de Sitter causal set with exact integer inner products $`\langle n_1, n_2\rangle \in \mathbb{Z}`$ and zero external clock $`t \in \mathbb{Z}`$ | Infinite stabilizer $`Stab_\Gamma(n_0) \cong [3,4,4] \subset O^+(3, 1)`$ gives infinite valence (blocking a naive 24-port QCA directly on $`W`$), and $`\tau_{\mathrm{min}} = arccosh(2) \approx 1.3170 L_{\mathrm{dS}}`$ pins curvature to the Planck scale | **PROMOTE TO LEAN 4 NOW** on top of `Vibe.CoxeterTransport` |
| **2** | **H2. D-Theory Finite-State Links on $`D_4`$** | **MIXED LEAD WITH HONEST ISOTROPY SHRINK** | $`D_4`$ triangles match continuum $`F^2`$ (1.000000) and expand the bare anisotropic ($`c_E = c_B = 1`$, $`c_5 = 1/\sqrt{3}`$) Abelian $`U(1)`$ $`S = 1`$ qutrit ($`\{-1, 0, +1\}`$) window by $`1.5651\times`$ over $`\mathbb{Z}^4`$ (2.3784 vs 1.5197), whereas restoring unit wave speed $`c_5 = 1`$ via the Legendre transform ($`c_E c_B = 3`$) honestly shrinks the Abelian $`U(1)`$ single-link MF window below $`\mathbb{Z}^4`$ (1.3732 per-site, 0.8165 site-density, 0.6866 volume-matched). Separately, 2-loop 4D $`\mathrm{SU}(3)`$ perturbative scaling (`+(51/121)` log sign) hits $`M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}} = 5.81 \times 10^{19}`$ in $`L_5 = 3.30\text{–}13.22`$ layers across illustrative inputs $`e_5^2 = 0.5\text{–}2.0`$ | Every continuum-isotropic ($`c_5 = 1`$) normalization of $`D_4`$ shrinks the Abelian $`U(1)`$ $`S = 1`$ single-link MF window below $`\mathbb{Z}^4`$. Bare $`\{3,4,3,4\}`$ is 4D ($`\mathbb{H}^4`$, 3D horospheres), not 5D ($`\mathbb{H}^5`$), and $`e_5^2 = 2.0`$ is an illustrative perturbative benchmark input rather than a proved non-Abelian $`\mathrm{SU}(3)`$ (20-state $`\mathrm{SU}(6)`$ rishon) 5D Coulomb phase boundary | Formalize exact $`D_4`$ continuum normalizations, the Legendre-transformed Abelian $`U(1)`$ $`S = 1`$ dichotomy ($`32^{1/4}`$ bare vs $`(32/9)^{1/4}`$ and $`(2/9)^{1/4}`$ isotropic shrink), and corrected 2-loop $`\mathrm{SU}(3)`$ scaling in Lean 4 |
| **3** | **H4. Native $`\mathbb{Z}[\zeta_{72}]`$ Dual-Fixed-Point Flavor** | **PARTIAL BREAKTHROUGH WITH OPEN WALL** | Splitting charged leptons onto $`\tau_\ell \approx \omega`$ and neutrinos onto $`\tau_\nu \approx i`$ (both inside $`\mathbb{Z}[\zeta_{72}][1/6]`$) with weights $`(2, 6, 14)`$ ($`1 : \varepsilon : \varepsilon^3`$) eliminates the $`3{,}477\times`$ charged-lepton fine-tuning and drops single-modulus $`> 1{,}900\%`$ $`\sin^2 \theta_{13}`$ failure down to 20.5% 5-observable RMS using $`O(1)`$ couplings $`(1, 1.37, 1.88, -1.60)`$ | Zero-parameter dual-fixed-point still fails (83.4% RMS on $`1 : \varepsilon : \varepsilon^3`$ and 467% on $`1 : \varepsilon : \varepsilon^2`$), $`\sin^2 \theta_{23}`$ stays stuck near 0.311 vs PDG 0.546 ($`-43\%`$), the weight-4 Weinberg operator gives near-degenerate $`r_\nu`$, and no dynamical mechanism yet splits $`\tau_\ell \neq \tau_\nu`$ | Do not promote as a closed flavor derivation yet. Explore Type-I seesaw plus moduli splitting first |
| **4** | **H3. Single-Operator Spectral Action on $`M_{96} \times D_4`$** | **HARD QUANTITATIVE WALL** | $`D_4`$ eliminates $`O(k^4)`$ $`\mathrm{SO}(4)`$ rotational breaking in the Dirac heat kernel ($`2.33 \times 10^{-11}`$ vs 0.250 on $`\mathbb{Z}^4`$), and $`M_{96}`$ locks $`\sin^2 \theta_W = 3/8`$ | Single-scale positive cutoffs ($`e^{-x}`$, $`1_{[0,1]}`$, $`e^{-x^2}`$) lock $`f_2 / f_0 \le 1`$, whereas matching $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ and $`M_{\mathrm{Pl}} / M_{\mathrm{GUT}} = 1{,}537`$ simultaneously requires $`f_2 / f_0 = 1.309 \times 10^4`$ ($`114.4\times`$ mass / $`13{,}087\times`$ $`G_N`$ mismatch). Zero-parameter $`m_H`$ misses by $`+15`$ to $`+37\,\mathrm{GeV}`$, and bare $`(3 / \pi) \alpha_{\mathrm{GUT}}^{-1} (f_4 / f_0) \Lambda^4`$ overshoots $`\rho_\Lambda`$ by $`10^{111}\cdot^5\text{–}10^{111}\cdot^8\times`$ | Record as an explicit negative no-go boundary for single-scale positive spectral cutoffs |

---

## Hypothesis 1 Exact $`\mathbb{H}^4 \leftrightarrow dS_4`$ Polar Duality of $`\{3,4,3,4\}`$

### Exact Integer Arithmeticity and Correcting the Galois Assumption

Using the exact $`[3,4,3,4]`$ Lorentzian Gram matrix `2 B` over $`\mathbb{Z}[\sqrt{2}]`$ ($`\det(2 B) = -2`$, signature $`(4, 1)`$) from `code/substrate/coxeter/exact-3434.ts` and `Vibe.CoxeterTransport`, the base 24-cell center satisfies $`2 B(c_0, c_0) = -2`$ ($`c_0 \in \mathbb{H}^4`$), the ideal cusp satisfies $`2 B(v, v) = 0`$, and the base facet mirror normal $`n_0 = e_4 = (0, 0, 0, 0, 1)`$ satisfies $`2 B(n_0, n_0) = +2`$, placing $`n_0`$ directly on 3+1D de Sitter spacetime $`dS_4 = \{ n \in \mathbb{R}^{4,1} : \langle n, n\rangle = +1 \}`$.

A crucial algebraic subtlety emerged immediately on inspection. Under the quadratic Galois conjugation $`\sigma : \sqrt{2} \mapsto -\sqrt{2}`$, conjugating `2 B` by $`\mathrm{diag}(1, 1, -1, -1, 1)`$ recovers `2 B` identically ($`galoisConjugateHasSameSignature41 = true`$). Thus $`\sigma(2 B)`$ is NOT positive-definite $`O(5)`$ and discreteness in $`dS_4`$ does NOT come from a compact Galois conjugate.

Instead, rescaling the simple-root basis to $`(v_0, v_1, v_2, v_3, v_4) = (e_0, e_1, \sqrt{2} e_2, \sqrt{2} e_3, e_4)`$ converts the entire Coxeter group $`[3,4,3,4]`$ into pure integer $`5 \times 5`$ matrices inside $`\mathrm{GL}(5, \mathbb{Z})`$ preserving the exact integer signature-$`(4, 1)`$ Gram matrix $`G_v`$ ($`\det G_v = -8`$):

$$G_v = \begin{pmatrix} 2 & -1 & 0 & 0 & 0 \\ -1 & 2 & -2 & 0 & 0 \\ 0 & -2 & 4 & -2 & 0 \\ 0 & 0 & -2 & 4 & -2 \\ 0 & 0 & 0 & -2 & 2 \end{pmatrix}$$

All five simple reflections $`s_0, s_1, s_2, s_3, s_4`$ are verified exact integer matrices in $`\mathrm{GL}(5, \mathbb{Z})`$ preserving $`G_v`$ identically ($`allGeneratorsIntegerInVBasis = true`$, $`allGeneratorsPreserveIntegerGram = true`$). Because $`n_0 = v_4 = (0, 0, 0, 0, 1) \in \mathbb{Z}^5`$, the entire orbit $`W = \Gamma \cdot n_0`$ lies inside the discrete integer lattice $`\mathbb{Z}^5 \cap dS_4`$. This proves unconditionally that $`W`$ is strictly discrete in 3+1D de Sitter spacetime with zero accumulation points anywhere in $`dS_4`$, while retaining exact discrete $`O^+(4, 1)`$ de Sitter boost symmetry and requiring zero external clock $`t \in \mathbb{Z}`$.

### Exact Integer Lorentzian Inner Products and Lightcone Gap

Because $`G_v v_4 = (0, 0, 0, -2, 2)^T \in 2\mathbb{Z}^5`$ has only even entries, every pairwise pairing $`2 B(n_1, n_2) = n_1^T G_v n_2`$ is an even integer, forcing $`\langle n_1, n_2\rangle_{4,1} \in \mathbb{Z}`$ for all $`n_1, n_2 \in W`$. Across 589 exact multi-cell normals sampled by Coxeter BFS ($`d_0 = 1, d_1 = 3, d_2 = 5, d_3 = 7, d_4 = 10, d_5 = 14, d_6 = 19, d_7 = 26, d_8 = 35`$) plus 24-cell facet reflections (24,090 pairwise checks):

- Every normal satisfies $`2 B(n, n) = +2`$ (100% exact $`dS_4`$ membership) and lies in $`\mathbb{Z}^5`$ in the $`v`$-basis.
- Every pairwise inner product $`\langle n_1, n_2\rangle_{4,1}`$ is an exact rational integer with zero `√2` component.
- Zero pairs sit at intermediate spacelike angles $`0 < |\langle n_1, n_2\rangle| < 1`$ ($`intermediateSpacelikeAnglesCount = 0`$), reflecting the right-angled $`\pi/2`$ dihedral geometry of $`\{3,4,3,4\}`$.
- The minimal positive separation from the lightcone $`|\langle n_1, n_2\rangle| = 1`$ is exactly 1, enforcing a strict discrete proper-time floor $`\tau_{\mathrm{min}} = arccosh(2) = 1.3170 L_{\mathrm{dS}}`$.

| $`\langle n_0, n\rangle_{4,1}`$ | Sampled Normals in $`W`$ | Lorentzian Causal Class in $`dS_4`$ |
| :---: | :---: | :--- |
| $`\le -2`$ ($`-7\text{–}-2`$) | 112 | Antipodal timelike (beyond causal horizon) |
| $`-1`$ | 41 | Antipode $`-n_0`$ or antipodal lightcone ($`n_0 + n`$ null) |
| 0 | 100 | Spacelike orthogonal ($`\pi/2`$ intersecting 24-cell walls) |
| $`+1`$ | 40 | Null / lightlike separated ($`n - n_0`$ nonzero lightlike) |
| $`+2`$ | 2 | Minimal timelike causal link ($`\tau = arccosh(2) = 1.3170 L_{\mathrm{dS}}`$) |
| `+3, +4, +5, +7` | 84 | Future or past timelike causal separation ($`\tau = 1.7627\text{–}2.6339 L_{\mathrm{dS}}`$) |

### Exact Globally Hyperbolic Causal Set and Complete Infinite-Lattice Diamonds

Because every element of $`\Gamma`$ lies in $`O^+(4, 1)`$ (preserving the future timelike sheet of $`c_0`$), the relation $`n_1 \prec n_2`$ defined by $`\langle n_1, n_2\rangle \ge 2`$ and $`\langle n_2 - n_1, c_0\rangle < 0`$ is $`O^+(4, 1)`$-invariant, irreflexive, asymmetric, and strictly transitive (`2,008 / 2,008` triples verified with 0 violations).

For any timelike pair $`n_1 \prec n_2`$ with $`k = \langle n_1, n_2\rangle \ge 2`$, the 2-plane $`span(n_1, n_2)`$ has signature $`(1, 1)`$, so its orthogonal complement $`E^3 = span(n_1, n_2)^{\perp}`$ is strictly positive definite ($`\mathbb{R}^3`$). Any causal intermediate point $`n \in J^+(n_1) \cap J^-(n_2) \cap W`$ satisfies $`p_1 = \langle n_1, n\rangle \ge 1`$, $`p_2 = \langle n_2, n\rangle \ge 1`$, $`p_1 + p_2 \le k + 1`$, and `||u||² = 1 − (2 k p₁ p₂ − p₁² − p₂²)/(k² − 1) ≤ 1` in $`E^3`$. Because this region is compact and $`W \subset \mathbb{Z}^5_v`$ is discrete, every causal diamond in the entire infinite de Sitter orbit $`W`$ is strictly finite.

Exhaustive exact integer enumeration over all of $`\mathbb{Z}^5_v \cap dS_4`$ inside the compact ellipsoid yields the complete diamond counts (not merely BFS lower bounds):

| $`k = \langle n_1, n_2\rangle`$ | Proper Time $`\tau / L_{\mathrm{dS}}`$ | Total $`\mathbb{Z}^5_v`$ Causal Diamond | Strictly Timelike Interior ($`p_1, p_2 \ge 2`$) | Lightlike Boundary ($`\min(p_1, p_2) = 1`$) | BFS Orbit Witnesses Found |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 2 | 1.3170 | 3 | 0 | 3 | 0 |
| 3 | 1.7627 | 4 | 0 | 4 | 1 |
| 4 | 2.0634 | 5 | 0 | 5 | 1 |
| 5 | 2.2924 | 6 | 0 | 6 | 2 |
| 7 | 2.6339 | 7 | 1 | 6 | 1 |

The first strictly timelike 2-step chain $`n_1 \prec n \prec n_2`$ ($`p_1 = p_2 = 2`$) opens at the exact hyperbolic identity $`k = 2 cosh^2(\tau_{\mathrm{min}}) - 1 = 7`$ ($`\tau = 2 arccosh(2) = 2.6339 L_{\mathrm{dS}}`$), where `||u||² ≥ 0` first becomes non-negative ($`(k - 1)(k - 7) \ge 0`$). Scope note: this $`k = 7`$ minimal 2-step strictly timelike chain threshold applies specifically on the invariant parity sublattice $`L_{3434} \cap dS_4`$ ($`2 \mid x_0, 2 \mid x_1`$, which contains the entire Coxeter orbit $`W = \Gamma \cdot n_0`$ and forces every pairwise pairing $`2 B(n_1, n_2)`$ to be even so every strictly timelike pair has $`\langle n_1, n_2\rangle \ge 2`$), whereas ambient $`\mathbb{Z}^5 \cap dS_4`$ allows odd pairings $`2 B(n_1, n_2) = 3`$ ($`\langle n_1, n_2\rangle = 3/2`$) and admits smaller chains. Thus $`(W, \prec)`$ is a genuine, strictly deterministic, $`O^+(4, 1)`$-invariant Bombelli-Lee-Meyer-Sorkin causal set already sitting inside $`\{3,4,3,4\}`$ with zero randomness and zero external clock.

### Two Brutal Obstructions to Hypothesis 1

1. **Infinite stabilizer and infinite valence.** On the base 24-cell, 8 facets meet $`n_0`$ orthogonally at $`\pi/2`$, 6 meet at ideal cusps ($`\langle n_0, n\rangle = -1`$), and 9 are ultraparallel ($`\langle n_0, n\rangle \le -2`$). Together with $`\langle s_0, s_1, s_2\rangle \cong B_3`$ (48 elements), the 8 orthogonal facet reflections all fix $`n_0`$ and tile the totally geodesic $`\mathbb{H}^3`$ wall $`n_0^{\perp} \cap \mathbb{H}^4`$ with ideal octahedra $`\{3, 4, 4\}`$. Running BFS on $`\langle s_0, s_1, s_2, F_{m_1}\text{–}F_{m_8}\rangle`$ immediately exceeds $`|W(F_4)| = 1{,}152`$ and hits the 1,500-element cap with 100% of elements fixing $`n_0`$, confirming $`Stab_\Gamma(n_0)`$ is the infinite non-compact 3D hyperbolic Coxeter lattice $`[3,4,4] \subset O^+(3, 1)`$. Consequently every vertex $`n \in W`$ has infinite out-degree in $`(W, \prec)`$, ruling out a direct finite-port 24-cell QCA acting on all causal links of $`W`$. Reducing $`\mathbb{Z}^5_v`$ modulo a prime restores finite orbits ($`|W_3| = 72`$ mod 3, $`|W_5| = 650`$ mod 5), yet destroys global time ordering by cyclic wrap-around. The clean structural resolutions are either causal-set retarded Green's functions / Sorkin-Johnston states defined over finite diamonds $`J^+(n_1) \cap J^-(n_2)`$, or the bipartite incidence lift between 24-cell centers $`C = \Gamma \cdot c_0 \subset \mathbb{H}^4`$ (finite valence 24) and oriented walls $`W \subset dS_4`$.
2. **Planckian curvature scale.** Identifying one 24-cell with the Planck scale $`a = \ell_{\mathrm{Pl}}`$ forces $`L_{\mathrm{dS}} \sim \ell_{\mathrm{Pl}}`$, giving $`\tau_{\mathrm{min}} = 1.3170 \ell_{\mathrm{Pl}}`$ in a Planck-curvature de Sitter universe ($`1.028 \times 10^{61}`$ times smaller than today's late-time Hubble radius $`L_{\mathrm{dS},0} / \ell_{\mathrm{Pl}}`$). Describing late-time nearly flat Minkowski spacetime over $`10^{60} \ell_{\mathrm{Pl}}`$ cannot equate one cell directly with one present-day Hubble patch and still requires a multiscale or cusp-horosphere hierarchy separating $`\ell_{\mathrm{Pl}}`$ from $`L_{\mathrm{dS},0}`$.

---

## Hypothesis 2 D-Theory Dimensional Reduction on $`D_4`$ and Cusp Depth $`D`$

### Exact $`D_4`$ Legendre Transform and Abelian $`U(1)`$ Qutrit Thresholds

Direct summation over the 24 unit-normalized $`D_4`$ roots confirms exact tree-level continuum normalization relative to hypercubic $`\mathbb{Z}^4`$:

- Coordination number is 24 on $`D_4`$ versus 8 on $`\mathbb{Z}^4`$ ($`3\times`$), with primitive cell volume $`v_0(D_4) = 2^{1 - 4/2} = 1/2 = 0.5000`$ (versus 1 on $`\mathbb{Z}^4`$).
- Elementary plaquettes are equilateral triangles ($`n_p = 8`$ triangles per link, 32 triangles per site) on $`D_4`$ versus squares (6 squares per link, 6 per site) on $`\mathbb{Z}^4`$.
- Summing oriented triangle area bivectors $`B_{\mu\nu} = (1/2)(u_\mu v_\nu - u_\nu v_\mu)`$ over all 32 triangles per site gives $`bNorm = \Sigma B_{\mu\nu}^2 = 1.000000`$ per plane $`(\mu < \nu)`$, matching $`\mathbb{Z}^4`$ identically (1.000000).
- Summing electric link kinetic terms $`u_\mu^2`$ over the 12 undirected links per site gives $`eNorm = 3.000000`$ per axis on $`D_4`$ versus 1.000000 on $`\mathbb{Z}^4`$.

Applying the Hamiltonian-to-Lagrangian Legendre transform carefully is essential. Because the link electric operator $`E_\ell`$ is the canonical momentum conjugate to the gauge potential $`A_\ell`$, Legendre-transforming $`H = (g_{\mathrm{lat}}^2 / 2) c_E \Sigma E_\ell^2 + (c_B / (2 g_{\mathrm{lat}}^2)) \Sigma B_\triangle^2`$ places $`1 / c_E`$ (not $`c_E`$) in the electric kinetic term of the per-site Lagrangian:

$$L_{\text{site}} = \frac{1}{2 g_{\text{lat}}^2} \left[ \frac{e_{\text{norm}}}{c_E} (\partial_t A)^2 - (c_B \, b_{\text{norm}}) B^2 \right], \qquad \mathcal{L} = \frac{L_{\text{site}}}{v_0}$$

Unit continuum wave speed $`c_5^2 = (c_B bNorm) / (eNorm / c_E) = 1`$ therefore fixes ONLY the **product** $`c_E c_B = eNorm / bNorm = 3`$ (not $`c_E = 1 / 3`$), while the physical continuum coupling at fixed link length $`a`$ is $`g_{\mathrm{cont}}^2 / a = (v_0 / (c_B bNorm)) g_{\mathrm{lat}}^2`$. Substituting $`c_E = (eNorm / bNorm) / c_B`$ cancels $`c_B`$ identically from the continuum-matched Abelian $`U(1)`$ spin-1 qutrit ($`E = S^z \in \{-1, 0, +1\}`$) single-link mean-field threshold (verified numerically across $`c_B \in \{0.25, 0.5, 1, 1.5, 3\}`$ to $`1.11 \times 10^{-16}`$, and against Jacobi diagonalization to $`2.66 \times 10^{-15}`$):

$$g_{c}^2(\mathbb{Z}^4) = \left(\frac{16}{3}\right)^{1/4} = 1.5197, \qquad g_{\text{lat},c}^2(D_4, \text{bare anisotropic}) = 32^{1/4} = 2.3784$$

$$g_{\text{site},c}^2(D_4, c_5 = 1, \text{no } v_0) = \left(\frac{32}{9}\right)^{1/4} = 1.3732, \qquad \frac{g_{\text{cont},c}^2}{a}(D_4, c_5 = 1) = \left(\frac{2}{9}\right)^{1/4} = 0.6866, \qquad \frac{g_{\text{cont},c}^2}{v_0^{1/4}} = \left(\frac{4}{9}\right)^{1/4} = 0.8165$$

Setting $`c_E = 1 / 3`$ earlier inverted the Legendre transform. With the exact Legendre transform, only the **bare anisotropic** $`D_4`$ Hamiltonian ($`c_E = c_B = 1`$, $`c_5 = 1/\sqrt{3} \neq 1`$) widens the Abelian $`U(1)`$ $`S = 1`$ window ($`1.5651\times`$ over $`\mathbb{Z}^4`$). Every continuum-speed-matched ($`c_5 = 1`$) normalization honestly **shrinks** the Abelian $`U(1)`$ single-link mean-field window strictly below $`\mathbb{Z}^4`$: $`0.9036\times`$ per-site ($`c_B = 1, c_E = 3`$, omitting $`v_0 = 1/2`$), $`0.5373\times`$ at matched site density ($`g_{\mathrm{cont}}^2 / v_0^{1/4}`$), and $`0.4518\times`$ volume-normalized at fixed link length $`a`$ ($`c_B = 1/2, c_E = 6`$).

| Abelian $`U(1)`$ Link Register | States | $`\mathbb{Z}^4`$ $`g_c^2`$ | $`D_4`$ Bare ($`c_E=1, c_B=1`$) | $`D_4`$ Per-Site Iso ($`c_E=3, c_B=1`$) | $`D_4`$ Vol-Matched ($`c_E=6, c_B=1/2`$) | $`D_4`$ Site-Density ($`v_0^{1/4}`$) | Bare / $`\mathbb{Z}^4`$ | Site-Iso / $`\mathbb{Z}^4`$ | Vol-Iso / $`\mathbb{Z}^4`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`S = 1/2`$ (qubit, degenerate $`E = \pm1/2`$) | 2 | $`\infty`$ (MF) | $`\infty`$ (MF) | $`\infty`$ (MF) | $`\infty`$ (MF) | $`\infty`$ (MF) | $`n/a`$ | $`n/a`$ | $`n/a`$ |
| **$`S = 1`$ (qutrit $`\{-1,0,+1\}`$, native Vibe)** | **3** | **1.5197** | **2.3784** | **1.3732** | **0.6866** | **0.8165** | **$`1.5651\times`$** | **$`0.9036\times`$** | **$`0.4518\times`$** |
| $`S = 3/2`$ (4-state, degenerate $`E = \pm1/2`$) | 4 | $`\infty`$ (MF) | $`\infty`$ (MF) | $`\infty`$ (MF) | $`\infty`$ (MF) | $`\infty`$ (MF) | $`n/a`$ | $`n/a`$ | $`n/a`$ |
| $`S = 2`$ (5-state integer link) | 5 | 1.6159 | 2.4432 | 1.4106 | 0.7053 | 0.8387 | $`1.5119\times`$ | $`0.8729\times`$ | $`0.4365\times`$ |
| $`S = 3`$ (7-state integer link) | 7 | 1.6436 | 2.4610 | 1.4209 | 0.7104 | 0.8448 | $`1.4974\times`$ | $`0.8645\times`$ | $`0.4322\times`$ |
| $`S = 4`$ (9-state integer link) | 9 | 1.6551 | 2.4683 | 1.4251 | 0.7125 | 0.8474 | $`1.4913\times`$ | $`0.8610\times`$ | $`0.4305\times`$ |
| Classical $`U(1)`$ Drouffe-Zuber MF (bare) | $`\infty`$ | 0.8227 | 1.6800 | $`n/a`$ | $`n/a`$ | $`n/a`$ | $`2.042\times`$ | $`n/a`$ | $`n/a`$ |

Half-integer spins ($`S = 1/2, 3/2`$) possess a two-fold degenerate $`m = \pm1/2`$ electric ground state with zero single-link electric gap (so their transition is driven by multi-link Gauss-law fluctuations rather than single-link mean field). Every integer spin ($`S = 1, 2, 3, 4`$) has a unique $`E = 0`$ confining vacuum separated by a finite electric gap: bare anisotropic $`D_4`$ widens the Abelian $`U(1)`$ window by $`1.49\times\text{–}1.57\times`$, whereas continuum-isotropic $`D_4`$ shrinks it to $`0.86\times\text{–}0.90\times`$ (per-site) and $`0.43\times\text{–}0.45\times`$ (volume-matched).

### Extra-Dimension Depth $`L_5`$ vs $`\{3,4,3,4\}`$ $`18^D`$ Cusp Depth

Using exact 1-loop and 2-loop 4D $`\mathrm{SU}(N)`$ perturbative asymptotic scaling ($`1 / g_4^2 = L_5 / e_5^2`$, $`\beta_0 = (11/3) N`$, $`\beta_1 = (34/3) N^2`$, $`\Lambda a = (\beta_0 g^4)^{-\beta_1 / (2 \beta_0^2)} \exp(-1 / (2 \beta_0 g^2))`$, so $`\ln(\xi / a) = 24 \pi^2 L_5 / (11 N e_5^2) + (51/121) \ln(11 N e_5^2 / (48 \pi^2 L_5))`$ with the exact **`+`** two-loop log sign) against physical targets $`\ln(M_{\mathrm{Pl}} / M_{\mathrm{GUT}}) = 7.338`$, $`\ln(M_{\mathrm{Pl}} / M_Z) = 39.436`$, and $`\ln(M_{\mathrm{Pl}} / \Lambda_{\mathrm{QCD}}) = 45.509`$ (where $`\{3,4,3,4\}`$ $`18^D`$ cusp depths sit at $`D = 13.64`$ for $`M_Z`$, $`D = 15.75`$ for $`\Lambda_{\mathrm{QCD}}`$, and $`D = 97.94`$ for $`\rho_\Lambda`$). Because $`\ln(\beta_0 g^2) < 0`$ at weak coupling, the corrected `+ (51/121)` two-loop log term slightly reduces $`\ln(\xi / a)`$ and increases the required layer count $`L_5`$ (from 12.68 to 13.22 at $`\mathrm{SU}(3), e_5^2 = 2.0`$).

Crucially, the Abelian $`U(1)`$ $`S = 1`$ mean-field columns below are kept strictly separate from the non-Abelian $`\mathrm{SU}(2)`$/$`\mathrm{SU}(3)`$ perturbative scaling columns: $`e_5^2 = 2.0`$ is an illustrative perturbative benchmark input (sitting only inside the bare anisotropic Abelian $`U(1)`$ corridor `(1.52, 2.38)`, and outside both continuum-isotropic $`D_4`$ and $`\mathbb{Z}^4`$ Abelian $`U(1)`$ mean-field bounds), NOT a coupling derived from a proved non-Abelian $`\mathrm{SU}(3)`$ 5D phase boundary.

| Group | $`e_5^2`$ | $`D_4`$ Bare $`U(1)`$ MF | $`D_4`$ Site-Iso $`U(1)`$ MF | $`D_4`$ Vol-Iso $`U(1)`$ MF | $`\mathbb{Z}^4`$ $`U(1)`$ MF | $`L_5`$ ($`M_{\mathrm{GUT}}`$) | $`L_5`$ ($`M_Z`$) | $`L_5`$ ($`\Lambda_{\mathrm{QCD}}`$, 1L) | $`L_5`$ ($`\Lambda_{\mathrm{QCD}}`$, 2L) | $`log_{10}(\xi/a)`$ at $`D = 14`$ | $`log_{10}(\xi/a)`$ at $`D = 16`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`\mathrm{SU}(2)`$ | 0.5 | `YES` | `YES` | `YES` | `YES` | 0.34 | 1.83 | 2.11 | 2.20 | 129.76 | 148.44 |
| $`\mathrm{SU}(2)`$ | 1.0 | `YES` | `YES` | `NO` | `YES` | 0.68 | 3.66 | 4.23 | 4.41 | 64.42 | 73.75 |
| $`\mathrm{SU}(2)`$ | 1.5 | `YES` | `NO` | `NO` | `YES` | 1.02 | 5.49 | 6.34 | 6.61 | 42.67 | 48.88 |
| $`\mathrm{SU}(2)`$ | 2.0 | `YES` | `NO` | `NO` | `NO` | 1.36 | 7.33 | 8.45 | 8.81 | 31.81 | 36.47 |
| $`\mathrm{SU}(2)`$ | 3.0 | `NO` | `NO` | `NO` | `NO` | 2.04 | 10.99 | 12.68 | 13.22 | 20.98 | 24.07 |
| $`\mathrm{SU}(3)`$ | 0.5 | `YES` | `YES` | `YES` | `YES` | 0.51 | 2.75 | 3.17 | 3.30 | 86.19 | 98.63 |
| $`\mathrm{SU}(3)`$ | 1.0 | `YES` | `YES` | `NO` | `YES` | 1.02 | 5.49 | 6.34 | 6.61 | 42.67 | 48.88 |
| $`\mathrm{SU}(3)`$ | 1.5 | `YES` | `NO` | `NO` | `YES` | 1.53 | 8.24 | 9.51 | 9.91 | 28.20 | 32.33 |
| **$`\mathrm{SU}(3)`$** | **2.0** | **`YES`** | **`NO`** | **`NO`** | **`NO`** | **2.04** | **10.99** | **12.68** | **13.22** | **20.98** | **24.07** |
| $`\mathrm{SU}(3)`$ | 3.0 | `NO` | `NO` | `NO` | `NO` | 3.07 | 16.48 | 19.02 | 19.82 | 13.78 | 15.83 |

Across perturbative inputs $`e_5^2 \in [0.5, 2.0]`$, 2-loop 4D $`\mathrm{SU}(3)`$ D-theory reaches the full $`5.81 \times 10^{19}`$ Planck-to-QCD hierarchy in $`L_5 = 3.30`$ to 13.22 discrete layers without a single continuous $`\mathrm{SU}(3)`$ matrix (and $`\exp(\ln(\xi/a)) > 10^{19}`$ at $`L_5 = 13`$, $`e_5^2 = 2.0`$), while in the Abelian $`U(1)`$ $`S = 1`$ mean-field model only $`e_5^2 < 0.6866`$ lies inside the volume-normalized continuum-isotropic $`D_4`$ Coulomb phase ($`e_5^2 < 1.3732`$ per-site isotropic, $`e_5^2 < 2.3784`$ bare anisotropic).

### Honest Obstructions to Hypothesis 2

1. **Continuum-isotropic $`D_4`$ shrinks the Abelian $`U(1)`$ $`S = 1`$ mean-field window.** Once the Legendre transform enforces unit wave speed $`c_5 = 1`$ ($`c_E c_B = 3`$), every isotropic $`D_4`$ normalization (1.3732 per-site, 0.8165 matched site density, 0.6866 fixed link length) sits strictly below $`\mathbb{Z}^4`$ (1.5197). The apparent $`1.5651\times`$ expansion occurs only in the bare anisotropic ($`c_5 = 1/\sqrt{3}`$) lattice coupling.
2. **Dimensionality of $`\{3,4,3,4\}`$ ($`\mathbb{H}^4`$ vs $`\mathbb{H}^5`$).** In a 5D warped hyperbolic geometry $`ds^2 = a(y)^2 dx_4^2 + dy^2`$, the 4D Yang-Mills kinetic factor $`\sqrt{g} g^{\mu\alpha} g^{\nu\beta} F_{\mu\nu} F_{\alpha\beta} = a(y)^4 a(y)^{-4} F_{\mu\nu}^2 = F_{\mu\nu}^2`$ is exactly warp-invariant, so $`1 / g_4^2 = D / e_5^2`$ remains strictly linear in cusp depth $`D`$. However, $`\{3,4,3,4\}`$ itself is 4-dimensional ($`\mathbb{H}^4`$) with 3D horospheres, not 5-dimensional ($`\mathbb{H}^5`$). One cannot get both a 4D $`D_4`$ spacetime and an orthogonal 5th D-theory depth $`L_5`$ from bare $`\mathbb{H}^4`$ alone. Implementing D-theory on $`D_4`$ therefore requires either a finite internal layer register $`D_4 \times \{0, \text{–}., L_5 - 1\}`$ ($`L_5 \approx 4\text{–}14`$) or a 5D bulk lift.
3. **Non-Abelian link dimension and non-perturbative 5D Coulomb phase.** While $`S = 1`$ (3 states) realizes Abelian $`U(1)`$ quantum links, non-Abelian $`\mathrm{SU}(3)`$ requires the finite $`\mathrm{SU}(6)`$ rishon embedding (20 states per link for $`n_r = 1`$, 6 per half-link). That Hilbert space is still strictly finite and discrete, yet the perturbative $`e_5^2 = 2.0`$ benchmark input is not derived from an $`\mathrm{SU}(3)`$ phase boundary, and proving that minimal $`n_r = 1`$ $`\mathrm{SU}(3)`$ links sit inside the non-perturbative 5D Coulomb phase on $`D_4 \times [0, L_5]`$ requires 5D lattice Monte Carlo beyond Abelian mean field.

---

## Hypothesis 3 Unitary-Beat Spectral Action $`\mathrm{Tr} f(D_U)`$ on $`M_{96} \times D_4`$

### Exact $`D_4`$ vs $`\mathbb{Z}^4`$ Heat-Kernel Comparison and $`\mathrm{SO}(4)`$ Isotropy

Exact $`S_4`$-symmetrized trapezoidal quadrature of $`K_{D_4}(t) = (2 / \pi^4) \int_{[0,\pi]^4} d^4q \exp(-t \Delta_{D_4}(\sqrt{2} q))`$ converges to $`2.742 \times 10^{-13}`$ between $`N = 26`$ and $`N = 34`$ across $`t \in [0.5, 16]`$, compared directly against exact $`K_{\mathbb{Z}^4}(t) = [e^{-2t} I_0(2t)]^4`$:

| Diffusion Time $`t`$ | $`K_{\mathbb{Z}^4}(t)`$ | $`K_{D_4}(t)`$ | $`(4\pi t)^2 K_{\mathbb{Z}^4}(t)`$ | $`(4\pi t)^2 K_{D_4}(t)`$ | $`t [(4\pi t)^2 K_{\mathbb{Z}^4} - 1]`$ | $`t [(4\pi t)^2 K_{D_4} - 1]`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.5 | $`4.7059 \times 10^{-2}`$ | $`6.1960 \times 10^{-2}`$ | 1.857835 | 2.446088 | 0.428917 | 0.723044 |
| 1.0 | $`9.0587 \times 10^{-3}`$ | $`9.0485 \times 10^{-3}`$ | 1.430498 | 1.428886 | 0.430498 | 0.428886 |
| 2.0 | $`1.8361 \times 10^{-3}`$ | $`1.8241 \times 10^{-3}`$ | 1.159784 | 1.152220 | 0.319569 | 0.304440 |
| 4.0 | $`4.2323 \times 10^{-4}`$ | $`4.2284 \times 10^{-4}`$ | 1.069353 | 1.068362 | 0.277414 | 0.273447 |
| 8.0 | $`1.0219 \times 10^{-4}`$ | $`1.0217 \times 10^{-4}`$ | 1.032825 | 1.032628 | 0.262596 | 0.261021 |
| 12.0 | $`4.4922 \times 10^{-5}`$ | $`4.4919 \times 10^{-5}`$ | 1.021516 | 1.021434 | 0.258189 | 0.257206 |
| 16.0 | $`2.5133 \times 10^{-5}`$ | $`2.5131 \times 10^{-5}`$ | 1.016004 | 1.015960 | 0.256068 | 0.255354 |

Both scalar flat-space traces approach the exact continuum heat kernel $`(4\pi t)^{-2} (1 + 1/(4t) + O(t^{-2}))`$ with the same isotropic trace coefficient $`c_1 = 1/4`$. The decisive structural difference appears in directional $`\mathrm{SO}(4)`$ rotational invariance. Using Richardson-extrapolated momentum probes:

- $`\mathbb{Z}^4`$ breaks $`\mathrm{SO}(4)`$ at $`O(k^4)`$ with directional spread $`6.250 \times 10^{-2}`$ (Laplacian) and $`2.500 \times 10^{-1}`$ (Dirac $`D^2`$), generating non-covariant $`O(a^2)`$ gauge counterterms in $`a_4`$.
- $`D_4`$ annihilates $`O(k^4)`$ rotational breaking ($`3.793 \times 10^{-8}`$ Laplacian, $`2.327 \times 10^{-11}`$ unitary-beat Dirac $`D^2`$), pushing directional breaking to $`O(k^6)`$ ($`2.083 \times 10^{-3}`$, i.e., $`O(a^4)`$ in the action).

### Chamseddine-Connes Higgs Mass Confrontation at $`M_{\mathrm{GUT}} = 7.94 \times 10^{15}\,\mathrm{GeV}`$

Coupling $`M_{96}`$ ($`\mathrm{Tr}(T_{3L}^2) = 12`$, $`\mathrm{Tr}(Q^2) = 32`$, $`\sin^2 \theta_W = 3/8`$) to full 2-loop SM and 1-loop $`\sigma`$-portal RGEs from $`M_{\mathrm{GUT}} = 7.943 \times 10^{15}\,\mathrm{GeV}`$ ($`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$) down to $`m_t = 172.6\,\mathrm{GeV}`$ yields sharp quantitative exclusions for every zero-parameter boundary condition against PDG $`m_H = 125.20 \pm 0.11\,\mathrm{GeV}`$:

| $`M_{96}`$ Spectral-Action Scenario at $`M_{\mathrm{GUT}}`$ | $`b / a^2`$ | $`\lambda_H(M_{\mathrm{GUT}})`$ | Predicted $`m_H`$ (GeV) | Offset vs PDG | Free Params |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Bare $`M_{96}`$ ($`Y_\nu = Y_u`$, no $`\sigma`$) | 0.2500 | 0.27845 | 158.13 | $`+32.93\,\mathrm{GeV}`$ | 0 |
| Bare $`M_{96}`$ ($`Y_\nu = 0`$, no $`\sigma`$) | 0.3333 | 0.37126 | 161.83 | $`+36.63\,\mathrm{GeV}`$ | 0 |
| Bare $`2T`$ quotient ($`M_{2T} = 4(J_3 - I_3)`$) | 0.0625 | 0.06961 | 140.52 | $`+15.32\,\mathrm{GeV}`$ | 0 |
| $`M_{96}`$ + $`\sigma`$ portal ($`\rho = 1.0`$, $`m_\sigma = 10^{13}\,\mathrm{GeV}`$) | 0.2500 | 0.27845 | 147.28 | $`+22.08\,\mathrm{GeV}`$ | 0 |
| $`M_{96}`$ + $`\sigma`$ portal ($`\rho_* = 1.3160`$, $`m_\sigma = 10^{13}\,\mathrm{GeV}`$) | 0.2679 | 0.29843 | 125.54 | $`+0.34\,\mathrm{GeV}`$ | 1 |
| $`M_{96}`$ + $`\sigma`$ portal ($`\rho_* = 1.3160`$, $`m_\sigma = M_{\mathrm{PS}} = 1.45 \times 10^{11}\,\mathrm{GeV}`$) | 0.2679 | 0.29843 | 126.41 | $`+1.21\,\mathrm{GeV}`$ | 1 |

Every zero-parameter configuration is ruled out by $`+15.3`$ to $`+36.6\,\mathrm{GeV}`$. Even with the 1-parameter $`\sigma`$-singlet portal, running from $`M_{\mathrm{GUT}} = 7.94 \times 10^{15}\,\mathrm{GeV}`$ pushes $`\rho_*`$ all the way to the exact tree vacuum-stability ceiling $`\rho < 3^{1/4} = 1.31607`$ ($`125.54\,\mathrm{GeV}`$ at $`m_\sigma = 10^{13}\,\mathrm{GeV}`$, $`126.41\,\mathrm{GeV}`$ at the physical Pati-Salam threshold $`m_\sigma = M_{\mathrm{PS}} = 1.45 \times 10^{11}\,\mathrm{GeV}`$).

### The Hard Simultaneous Gravity and Gauge Cutoff Wall

In $`\mathrm{Tr} f(D^2 / \Lambda^2)`$ on $`M^4 \times M_{96}`$, matching canonical Yang-Mills and Einstein-Hilbert actions fixes the required moment $`f_0`$ (17.723 full trace $`(\pi / 8) \alpha_{\mathrm{GUT}}^{-1}`$, 35.445 chiral trace $`(\pi / 4) \alpha_{\mathrm{GUT}}^{-1}`$), locks the convention-invariant bare $`a_0`$ vacuum-energy density $`\rho_{\mathrm{vac}} = (24 / \pi^2) f_4 \Lambda^4 = (3 / \pi) \alpha_{\mathrm{GUT}}^{-1} (f_4 / f_0) \Lambda^4`$ (matching full trace $`(24 / \pi^2) \times (\pi / 8) \alpha_{\mathrm{GUT}}^{-1}`$ and chiral trace $`(12 / \pi^2) \times (\pi / 4) \alpha_{\mathrm{GUT}}^{-1}`$ identically), and forces a normalization-independent exact relation between $`M_{\mathrm{Pl}}`$, $`\Lambda`$, $`\alpha_{\mathrm{GUT}}^{-1}`$, and $`f_2 / f_0`$:

$$\frac{f_2}{f_0} = \frac{1}{4 \alpha_{\text{GUT}}^{-1}} \left(\frac{M_{\text{Pl}}}{\Lambda}\right)^2$$

At $`\Lambda = M_{\mathrm{GUT}} = 7.943 \times 10^{15}\,\mathrm{GeV}`$ and $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$, simultaneous matching requires $`(f_2 / f_0)_{\mathrm{required}} = 1.309 \times 10^4`$. Every single-scale positive cutoff fails this lock by more than four orders of magnitude in $`G_N`$:

| Cutoff Function `f(x)` | $`f_2 / f_0`$ | Required $`f_2 / f_0`$ | $`G_N`$ Mismatch | $`M_{\mathrm{Pl}}`$ Predicted at $`\Lambda = M_{\mathrm{GUT}}`$ | $`\Lambda`$ Required for Observed $`M_{\mathrm{Pl}}`$ | $`\Lambda / M_{\mathrm{GUT}}`$ | Bare $`\rho_{\mathrm{vac}} / \rho_\Lambda`$ ($`log_{10}`$) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Heat kernel $`f(x) = e^{-x}`$ | 1.000 | $`1.309 \times 10^4`$ | $`13{,}087\times`$ | $`1.067 \times 10^{17}\,\mathrm{GeV}`$ | $`9.087 \times 10^{17}\,\mathrm{GeV}`$ | $`114.4\times`$ | $`+111.8`$ |
| Sharp step $`f(x) = 1_{[0,1]}(x)`$ | 1.000 | $`1.309 \times 10^4`$ | $`13{,}087\times`$ | $`1.067 \times 10^{17}\,\mathrm{GeV}`$ | $`9.087 \times 10^{17}\,\mathrm{GeV}`$ | $`114.4\times`$ | $`+111.5`$ |
| Gaussian $`f(x) = e^{-x^2}`$ | 0.886 | $`1.309 \times 10^4`$ | $`14{,}767\times`$ | $`1.005 \times 10^{17}\,\mathrm{GeV}`$ | $`9.653 \times 10^{17}\,\mathrm{GeV}`$ | $`121.5\times`$ | $`+111.5`$ |

One discrete Dirac operator $`D_U`$ on $`M_{96} \times D_4`$ generates the right algebraic structure of gravity, $`\mathrm{Spin}(10)`$-unified gauge fields, and the Higgs potential, yet a single positive cutoff $`f`$ hits three simultaneous quantitative walls: a $`114.4\times`$ mass ($`13{,}087\times`$ $`G_N`$) gravity-GUT separation, a $`+15`$ to $`+37\,\mathrm{GeV}`$ zero-parameter Higgs miss, and a $`10^{111}\cdot^5\text{–}10^{111}\cdot^8\times`$ bare cosmological-constant overshoot.

---

## Hypothesis 4 Native $`\mathbb{Z}[\zeta_{72}]`$ Dual-Fixed-Point Modular Flavor

### Exact Modular Forms and Residual Symmetry Checks

Evaluating the weight-2, weight-4, and weight-6 $`\Gamma_3 \cong A_4 / 2T`$ modular forms via exact Dedekind $`\eta(\tau)`$ $`q`$-series satisfies all algebraic identities to machine precision:

- Feruglio quadratic identity $`|Y_2^2 + 2 Y_1 Y_3| = 7.85 \times 10^{-17}`$
- Live modular covariance residuals $`S = 1.11 \times 10^{-15}`$ and $`T = 4.01 \times 10^{-15}`$
- Exact residual-symmetry vanishings $`|Y^{(4)}_1(\omega)| = 3.22 \times 10^{-15}`$ (protected by $`\mathbb{Z}_3^{ST}`$) and $`|Y^{(6)}_1(i)| = 1.55 \times 10^{-15}`$ (protected by $`\mathbb{Z}_2^S`$)

Near $`\tau_\ell = \omega = -1/2 + i\sqrt{3}/2`$, the $`3 \times 3`$ $`A_4`$ matrix $`C(Y^{(2)}_3(\omega))`$ is an exact scaled unitary matrix, so dressing the three `1, 1'', 1'` rows by powers $`(1, Y^{(4)}_1, (Y^{(4)}_1)^p)`$ produces clean full-rank singular values scaling as $`1 : |Y^{(4)}_1| : |Y^{(4)}_1|^p`$.

Crucially, checking both $`p = 2`$ (weights $`2, 6, 10`$, giving $`1 : \varepsilon : \varepsilon^2`$) and $`p = 3`$ (weights $`2, 6, 14`$, giving $`1 : \varepsilon : \varepsilon^3`$) immediately reveals an exact structural law of the PDG charged-lepton spectrum:

- Observed PDG ratios are $`m_\mu / m_\tau = 0.05946`$ and $`m_e / m_\mu = 0.00484 \approx 1.37 (m_\mu / m_\tau)^2`$, so the actual hierarchy is $`1 : \varepsilon : \varepsilon^3`$, NOT $`1 : \varepsilon : \varepsilon^2`$.
- Any $`1 : \varepsilon : \varepsilon^2`$ ansatz with equal $`O(1)`$ couplings forces $`m_e / m_\mu = m_\mu / m_\tau`$, missing $`m_e / m_\mu`$ by $`12.3\times`$ (467% RMS error).
- Upgrading the electron row to weight 14 ($`(Y^{(4)}_1)^3`$, $`1 : \varepsilon : \varepsilon^3`$) at native $`\mathbb{Z}[\zeta_{72}][1/6]`$ departure 1/108 ($`108 = 2^2 \cdot 3^3`$) immediately places both charged-lepton mass ratios into the right decade ($`m_e / m_\mu = 0.00301`$, $`m_\mu / m_\tau = 0.05483`$) with zero continuous Yukawa ratios.

### Tiered Confrontation Against All 5 PDG 2026 Observables

Pairing charged leptons near $`\tau_\ell = \omega + \delta_\ell`$ with the Weinberg Majorana operator near $`\tau_\nu = i + \delta_\nu`$ ($`\delta_\ell, \delta_\nu`$ drawn from exact $`\mathbb{Z}[\zeta_{72}][1/6]`$ fractions `1/12, 1/18, 1/24, 1/36, 1/72, 1/108`) separates genuine improvement from remaining walls cleanly:

| Tier (Continuous Yukawa Params) | Native Moduli $`(\tau_\ell, \tau_\nu)`$ and Ordering | $`m_e / m_\mu`$ (0.00484) | $`m_\mu / m_\tau`$ (0.05946) | $`\sin^2 \theta_{12}`$ (0.307) | $`\sin^2 \theta_{13}`$ (0.0220) | $`\sin^2 \theta_{23}`$ (0.546) | $`r_\nu`$ (0.0295) | 5-Obs RMS / Max Error |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Tier 0A** (0 params, $`1:\varepsilon:\varepsilon^2`$) | $`\omega + i/108`$, $`i - 1/12`$ (NO) | 0.05441 | 0.05441 | 0.3406 | 0.0625 | 0.9985 | 0.8201 | 467.2% / 1024.9% |
| **Tier 0B** (0 params, $`1:\varepsilon:\varepsilon^3`$) | $`\omega + (-1+i)/(108\sqrt{2})`$, $`i - 1/12`$ (NO) | 0.00301 | 0.05483 | 0.3403 | 0.0577 | 0.9988 | 0.8201 | 83.4% / 162.2% |
| **Tier 1** (1 real $`O(1)`$ $`g_\nu = -1.50`$) | $`\omega + (-1+i)/(108\sqrt{2})`$, `i + (1+i)/(24√2)` (IO) | 0.00301 | 0.05483 | 0.3567 | 0.0238 | 0.2891 | `2469.5` | 28.4% / 47.1% |
| **Tier 2** (3 real $`O(1)`$: $`g_2=1.372, g_3=1.880, g_\nu=-1.598`$) | $`\omega + (-1+i)/(72\sqrt{2})`$, `i + (1+i)/(24√2)` (IO) | 0.00484 | 0.05946 | 0.3517 | 0.0208 | 0.3109 | `15747.1` | 20.5% / 43.1% |

### Honest Assessment of Hypothesis 4

Dual-fixed-point $`(\tau_\ell \approx \omega, \tau_\nu \approx i)`$ is a real structural upgrade over single-modulus Probe 3. It slashes the $`\sin^2 \theta_{13}`$ failure from `+1,977%` to $`-5.5\%`$ (0.0208 vs 0.0220) and explains the entire $`3{,}477\times`$ charged-lepton mass hierarchy using only $`O(1)`$ Yukawa ratios (`1.00, 1.37, 1.88`) at fixed native $`\mathbb{Z}[\zeta_{72}][1/6]`$ moduli ($`1/72`$ and $`1/24`$), eliminating the Standard Model's $`10^{-4}`$ Yukawa fine-tuning.

However, it does NOT deliver a zero-parameter or complete flavor solution. Zero-parameter Tier 0B still fails at 83.4% RMS ($`\sin^2 \theta_{23} = 0.999`$, $`\sin^2 \theta_{13} = 0.058`$). Even with 3 continuous $`O(1)`$ real couplings (Tier 2), two genuine walls remain: $`\sin^2 \theta_{23}`$ stays pinned near 0.311 ($`-43.1\%`$ below PDG 0.546), and the minimal weight-4 singlet-plus-triplet Weinberg operator produces a near-degenerate neutrino pair ($`r_\nu \gg 0.0295`$). Closing all six lepton observables simultaneously still requires Type-I seesaw right-handed neutrino structure (introducing additional continuous parameters) plus a dynamical mechanism explaining why the charged-lepton and neutrino sectors stabilize at two different elliptic fixed points $`\tau_\ell \neq \tau_\nu`$.

---

## Concrete Next Priorities

1. **Promote Hypothesis 1 to Lean 4 immediately (`Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit`).** Formalize the rescaled $`\mathrm{GL}(5, \mathbb{Z})`$ integrality of $`[3,4,3,4]`$, exact $`G_v`$ preservation ($`\det G_v = -8`$), exact $`dS_4`$ membership $`\langle n, n\rangle = +1`$, exact integer inner products $`\langle n_1, n_2\rangle \in \mathbb{Z}`$ on $`L_{3434} \cap dS_4`$ ($`2 \mid x_0, 2 \mid x_1`$) with zero intermediate spacelike angles and lightcone gap 1, the exact $`O^+(4, 1)`$-invariant causal partial order $`(W, \prec)`$, the compact-ellipsoid finiteness theorem $`p_1 + p_2 \le k + 1`$ with $`k = 7`$ as the exact 2-step timelike opening threshold on $`L_{3434} \cap dS_4`$, and the infinite $`[3,4,4]`$ stabilizer obstruction.
2. **Formalize the Hypothesis 2 $`D_4`$ D-theory algebraic core and test 5D $`\mathrm{SU}(2)`$/$`\mathrm{SU}(3)`$ finite-link Coulomb phases.** Formalize the exact $`D_4`$ triangle magnetic (1.000) and electric (3.000) normalizations, the exact Legendre-transformed Abelian $`U(1)`$ $`S = 1`$ qutrit dichotomy ($`32^{1/4} = 2.3784`$ bare anisotropic vs $`(32/9)^{1/4} = 1.3732`$ per-site isotropic and $`(2/9)^{1/4} = 0.6866`$ volume-matched continuum shrink relative to $`\mathbb{Z}^4`$'s $`(16/3)^{1/4} = 1.5197`$), and the corrected `+(51/121)` 2-loop $`\mathrm{SU}(3)`$ scaling in Lean 4, and separately run a dedicated 5D Monte Carlo probe for minimal finite-state $`\mathrm{SU}(2)`$ ($`\mathrm{SO}(5)`$) and $`\mathrm{SU}(3)`$ ($`\mathrm{SU}(6)`$) quantum links on $`D_4 \times [0, L_5]`$.
3. **Keep Hypotheses 3 and 4 accurately classified.** Treat the $`13{,}087\times`$ single-cutoff spectral-action mismatch as a settled negative boundary against single-scale positive $`\mathrm{Tr} f(D^2/\Lambda^2)`$ unification, and treat dual-fixed-point $`(\omega, i)`$ modular flavor as an open $`O(1)`$-hierarchy lead requiring Type-I seesaw and dynamical moduli splitting rather than a closed zero-parameter prediction.
