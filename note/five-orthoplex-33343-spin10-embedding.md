# Five-Orthoplex $`\{3, 3, 3, 4, 3\}`$ Honeycomb and $`\mathrm{Spin}(10)`$ Embedding Audit

## Executive Verdict and Structural Summary

This report audits all seven priority structural questions for the unique 5D paracompact hyperbolic honeycomb $`\{3, 3, 3, 4, 3\}`$, whose cells are finite-volume ideal 5-orthoplexes ($`\{3, 3, 3, 4\}`$, symmetry $`W(B_5)`$ of order 3,840, 32 4-simplex facets), whose edge figures are 24-cells ($`\{3, 4, 3\}`$, symmetry $`W(F_4)`$ of order 1,152), and whose ideal cusp horospheres are 4D Euclidean 16-cell honeycombs ($`\{3, 3, 4, 3\}`$, vertex lattice $`D_4`$, stabilizer $`\tilde{F}_4`$).

Every matrix, determinant, eigenvalue, reflection subgroup, Clifford commutator, Steinberg growth polynomial, reversible quantum walk, and de Sitter causal diamond below is verified by exact `BigInt` or $`10^{-14}`$ floating-point arithmetic in [code/physics/five-orthoplex-33343-spin10-embedding-lab.ts](../code/physics/five-orthoplex-33343-spin10-embedding-lab.ts) and gated fail-closed by [test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts](../test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts) via `node --experimental-strip-types test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts` (`exit 0`, zero external dependencies, zero PRNGs, zero fitted fudge factors).

| Investigation | Verdict | Exact Mathematical Result | Honest Remaining Boundary |
| :---: | :--- | :--- | :--- |
| **1. $`\mathrm{GL}(6, \mathbb{Z})`$ Representation** | **EXACT INTEGER REALIZATION** | Rescaling $`D = \mathrm{diag}(1, 1, 1, 1, \sqrt{2}, \sqrt{2})`$ puts all six reflections $`s_0\text{–}s_5`$ into $`\mathrm{GL}(6, \mathbb{Z})`$ preserving $`G_v`$ ($`\det = -4`$, signature $`(5, 1)`$). Base cell $`c_0 = (2, 4, 6, 8, 5, 2)`$ has $`\vert W(B_5)\vert = 3{,}840`$, 32 facets with $`cosh(d_{\mathrm{cell}}) = 3/2`$ ($`e^{d_{\mathrm{cell}}} = \varphi^2 = (3 + \sqrt{5})/2`$), and exact `16 + 16` horosphere split ($`h_1 / h_0 = 2`$) | Dihedral angle is $`2\pi/3`$ (3 cells per tetrahedral ridge), so facet normals satisfy $`\langle n_1, n_2\rangle \in (1/2)\mathbb{Z}`$ rather than right-angled $`\mathbb{Z}`$ |
| **2. Global $`[3,4,3,4]`$ Embedding** | **DECISIVE YES (EXACT INDEX 1)** | On the short-root edge-bisector hyperplane $`\mathbb{H}^4 = v_0^{\perp} \cap \mathbb{H}^5`$, the full reflection subgroup AND full stabilizer equal $`[3, 4, 3, 4]`$ identically ($`W_{\perp}(v_0) = Stab_\Gamma(v_0) = \langle s_2, s_3, s_4, s_5, R_{r_*}\rangle`$ with $`r_* = (1, 2, 2, 2, 1, 0) \in W(B_5) \cdot v_1`$). Edge midpoints become 24-cell centers $`c_{24} = (1, 2, 4, 6, 4, 2)`$ and 0 roots cut $`\Delta_4`$ | The long-root facet slice $`v_5^{\perp}`$ is NOT $`[3, 4, 3, 4]`$. Vinberg's algorithm terminates at rank 5 giving the branched paracompact simplex $`[3, 3, 3^{1,1}_4]`$ ($`A_4`$ facet cells plus $`\tilde{B}_3`$ cusp) |
| **3. $`\mathrm{Spin}(10)`$ & $`Cl(10)`$ on 32 Facets** | **100% EXACT ALGEBRAIC MATCH** | One 5-orthoplex cell carries $`10_v`$ vertices, 40 $`D_5`$ edge roots ($`\dim so(10) = 45`$), $`32 = 16_L \oplus 16_R`$ facets ($`W(B_5)/W(D_5) = \mathbb{Z}_2`$ chirality), and 80 bipartite $`Q_5`$ ridges. Explicit $`32 \times 32`$ $`Cl(10)`$ matrices reproduce `so(10)`, $`\mathrm{SU}(3)_C \times \mathrm{SU}(2)_L \times U(1)_Y`$, all $`16_L`$ SM charges, exact anomaly cancellation ($`\le 6.7 \times 10^{-16}`$), and $`\sin^2 \theta_W = 3/8`$ ($`1.1 \times 10^{-16}`$) | One 5-orthoplex cell realizes ONE complete chiral generation plus antifermions ($`16_L \oplus 16_R`$), not three |
| **4. $`M_{96} = 3 \times 32`$ & Triality** | **GLOBAL 3-COLORING DERIVED / CHIRAL LOCALIZATION OPEN** | Intra-cell $`\mathrm{Spin}(8)`$ triality splits $`16_L = 8_s \oplus 8_c`$ and does NOT generate $`3 \times 16_L`$ inside one cell. Globally, a canonical surjective homomorphism $`\varphi : \Gamma_{33343} \twoheadrightarrow S_3`$ ($`s_0\text{–}s_3 \mapsto id`$, $`s_4 \mapsto (1 2)`$, $`s_5 \mapsto (0 1)`$) yields a conflict-free proper 3-coloring of all cells (`8 + 8 + 8` on every 24-cell edge figure and $`D_4`$ cusp vertex) with $`16_L \to Color 1`$, $`16_R \to Color 2`$, and $`3 \times 32 = 96`$ facet states per 3-cell ridge unit | Spatial cell-color sublattices (3 tastes / 3 16-cell banks) are NOT automatically 3 degenerate-free chiral zero modes on a 4D $`D_4`$ horosphere. Chiral localization and hierarchical Yukawa masses still require a separate IR mechanism |
| **5. Canonical Unfitted Scaling** | **EXACT POINCARE & GEODESIC MATCH** | Exact Steinberg Poincaré series $`W_{[3,3,3,4,3]}(t)`$ (verified term-for-term against matrix BFS) gives $`\mu_{\mathrm{Cox}} = 1.248132`$ (vs $`[3,4,3,4]`$ 1.430705). Dual 32-regular cell shells $`C_0\text{–}C_4 = [1, 32, 592, 8552, 115072]`$ give $`\lambda_{\mathrm{shell}} \approx 13.456`$. Native geodesic $`e^{d_{\mathrm{cell}}} = \varphi^2 = 2.6180`$ hits $`\Lambda_{\mathrm{UV}} / M_{\mathrm{GUT}} = 114.4`$ at $`\Delta D = 5`$ ($`G_N`$ mismatch $`1.156\times`$, beating $`\{3,4,3,4\}`$ $`1.168\times`$) and $`M_{\mathrm{PS}}`$ at $`\Delta D = 16`$, while horosphere height doubling $`h_1/h_0 = 2`$ hits $`M_{\mathrm{GUT}}`$ at $`\Delta D = 7`$ ($`1.252\times`$) | Choosing which native scaling law governs a physical hierarchy ($`h_1/h_0 = 2`$, $`\varphi^2`$, or $`\lambda_{\mathrm{shell}}^{1/4}`$) and selecting late-time $`D_\Lambda \approx 146`$ ($`\varphi^2`$) or 203 ($`2^D`$) remain dynamically open |
| **6. 32-Port Walk $`U_{33343}`$ & $`U_0`$** | **EXACT UNITARY COVARIANT WALK / PROJECTED REDUCTION** | On the exact closed mod-2 congruence frame quotient $`(C_2 \sqcup F_2, E_2)`$ (48 cells split `16 + 16 + 16`, 768 facets, 1,536 edges), Grover and $`Q_5`$-Dirac coins achieve $`O^+(5, 1)`$ covariance $`\le 1.67 \times 10^{-16}`$, and the $`W(D_5)`$-chiral Dirac coin achieves $`\Gamma^+ = \varphi^{-1}(A_3)`$ covariance $`\le 2.42 \times 10^{-16}`$ plus exact parity conjugation $`P_{s_{4,s,5}} U(+m) P = U(-m)`$ ($`1.69 \times 10^{-16}`$). On $`v_0^{\perp}`$, the embedded 24-cell quotient recovers $`U_0`$ identically (90 cells, 2,160 edges, cov $`1.42 \times 10^{-16}`$) | Unprojected 32-port Grover on $`c_0 \in v_0^{\perp}`$ leaks 100% of a uniform 16-port in-plane state into the 16 transverse bulk facets. Recovering $`U_0`$ requires passing to the $`v_0^{\perp}`$ edge-center 24-cell dual. Modulo 3, $`\vert O(5, \mathbb{F}_3)/W(B_5)\vert = 27`$ lifts 234 center vectors to 6,318 frame cosets and breaks 3-colorability |
| **7. Lorentzian $`dS_5`$ / $`dS_4`$ Causality** | **DUAL CAUSAL SETS EXACT / HOROSPHERE EUCLIDEAN** | Polar $`W_5 = \Gamma_{33343} \cdot v_5 \subset \mathbb{Z}^6 \cap dS_5`$ is a discrete $`O^+(5, 1)`$ causal set with $`\langle n_1, n_2\rangle \in (1/2)\mathbb{Z}`$, $`\tau_{\mathrm{min}} = arccosh(3/2) = 2 \ln \varphi = 0.9624 L_{\mathrm{dS}}`$, 4,244 transitive triples (0 violations), finite $`\mathbb{R}^4`$ diamonds, and exact 2-step chain threshold $`k = 7/2`$. Inside $`v_0^{\perp}`$, $`W_4 = W_{\perp}(v_0) \cdot r_*`$ recovers the exact integer `3+1D` $`dS_4`$ causal set (0 intermediate spacelike angles, $`\tau_{\mathrm{min}} = arccosh(2)`$, $`k = 7`$, 1,683 triples) | The $`\{3, 3, 4, 3\}`$ $`D_4`$ cusp horosphere is strictly Euclidean $`\mathbb{E}^4`$ (eigenvalues `[0.2679, 2, 2, 3.7321]`), NOT Lorentzian $`\mathbb{R}^{3,1}`$. Polar $`dS_5`$ / $`dS_4`$ has Planckian curvature and infinite stabilizer valence. Reaching flat $`\mathbb{R}^{3,1}`$ from the $`D_4`$ horosphere still requires Osterwalder-Schrader reflection positivity across $`x_0 = 0`$ ($`D_3 = FCC`$, 12 neighbors) and Wick rotation |

---

## Investigation 1 Exact $`\mathrm{GL}(6, \mathbb{Z})`$ Integral Representation of $`[3, 3, 3, 4, 3]`$

The Coxeter diagram $`[3, 3, 3, 4, 3]`$ on nodes $`\{0, 1, 2, 3, 4, 5\}`$ carries edge labels $`(3, 3, 3, 4, 3)`$. Its left five nodes $`\{0, 1, 2, 3, 4\}`$ form finite $`[3, 3, 3, 4] = B_5`$ (5-orthoplex cell stabilizer, order 3,840), and its right five nodes $`\{1, 2, 3, 4, 5\}`$ form affine $`[3, 3, 4, 3] = \tilde{F}_4`$ (4D Euclidean 16-cell honeycomb horosphere stabilizer).

The single $`-\sqrt{2}`$ entry on edge $`(3, 4)`$ separates $`\{0, 1, 2, 3\}`$ from $`\{4, 5\}`$. Rescaling the simple-root basis by $`D = \mathrm{diag}(1, 1, 1, 1, \sqrt{2}, \sqrt{2})`$ yields the exact integer Gram matrix $`G_v = D (2 B) D`$:

$$
G_v = \begin{pmatrix}
2 & -1 & 0 & 0 & 0 & 0 \\
-1 & 2 & -1 & 0 & 0 & 0 \\
0 & -1 & 2 & -1 & 0 & 0 \\
0 & 0 & -1 & 2 & -2 & 0 \\
0 & 0 & 0 & -2 & 4 & -2 \\
0 & 0 & 0 & 0 & -2 & 4
\end{pmatrix}
$$

Exact Bareiss determinant and Jacobi eigenvalue verification establish:

- $`\det(G_v) = -4`$ ($`\det(2 B) = -1`$, invertible modulo every odd prime $`p`$).
- Eigenvalues of $`G_v`$: $`[-0.035042, 0.777893, 2.000000, 3.062450, 3.674479, 6.520219]`$, confirming exact Lorentzian signature $`(5, 1)`$.
- Every simple reflection $`s_k(x) = x - (2 (v_k^T G_v x) / (v_k^T G_v v_k)) v_k`$ is an exact integer matrix in $`\mathrm{GL}(6, \mathbb{Z})`$ with $`s_k^2 = I`$, $`\det(s_k) = -1`$, $`s_k^T G_v s_k = G_v`$, and all 15 pairwise Coxeter braid orders $`(s_i s_j)^{m_{ij}} = I`$ exact with no lower-order collapse.
- Base 5-orthoplex cell center: $`c_0 = (2, 4, 6, 8, 5, 2)`$ satisfies $`c_0^T G_v c_0 = -4`$ ($`G_v c_0 = (0, 0, 0, 0, 0, -2)^T`$). Exact `BigInt` matrix BFS confirms $`|\langle s_0, s_1, s_2, s_3, s_4\rangle| = 3{,}840 = |W(B_5)|`$ with every element fixing $`c_0`$.
- Ideal cusp null vertex: $`v_{\mathrm{cusp}} = (0, 1, 2, 3, 2, 1)`$ satisfies $`v_{\mathrm{cusp}}^T G_v v_{\mathrm{cusp}} = 0`$, $`G_v v_{\mathrm{cusp}} = (-1, 0, 0, 0, 0, 0)^T`$, $`c_0^T G_v v_{\mathrm{cusp}} = -2 < 0`$ (same future cone), fixed by all five affine $`\tilde{F}_4`$ generators $`s_1\text{–}s_5`$ and moved by $`s_0`$.
- Base facet normal: $`n_0 = v_5 = (0, 0, 0, 0, 0, 1)`$ satisfies $`n_0^T G_v n_0 = +4`$ (normalized unit $`dS_5`$ vector under $`\langle x, y\rangle = x^T G_v y / 4`$). The orbit $`H \cdot n_0`$ has exact cardinality 32. Every adjacent cell center satisfies $`c_k = R_{n_k}(c_0) = c_0 + n_k`$ with $`c_k^T G_v c_k = -4`$ and identical pairing $`c_0^T G_v c_k = -6`$:

$$\cosh(d_{\text{cell}}) = -\langle c_0, c_k \rangle = \frac{6}{4} = \frac{3}{2}, \qquad d_{\text{cell}} = \operatorname{arccosh}\!\left(\frac{3}{2}\right) = 2 \ln \varphi = 0.962423650119, \qquad e^{d_{\text{cell}}} = \varphi^2 = \frac{3 + \sqrt{5}}{2} = 2.618033988750$$

Relative to `v_cusp`, the horosphere height coordinate of any cell center $`c`$ is $`h(c) = -c^T G_v v_{\mathrm{cusp}} = x_0`$. Because `v_cusp` is one of the 10 ideal vertices of $`c_0`$, the 32 facets of $`c_0`$ split cleanly into **16 horizontal facets** ($`n^T G_v v_{\mathrm{cusp}} = 0`$, adjacent cells at identical height $`x_0 = 2`$ tiling the $`\{3, 3, 4, 3\}`$ horosphere) and **16 deeper facets** ($`n^T G_v v_{\mathrm{cusp}} = -2`$, adjacent cells at $`x_0 = 4 = 2 x_0(c_0)`$), giving an exact unfitted horosphere height-doubling factor $`h_1 / h_0 = 2`$.

The 32 facet normals of $`c_0`$ have exact pairwise Gram histogram $`n_0^T G_v n_k`$: $`+4`$ (1, self), $`+2`$ (5, $`2\pi/3`$ tetrahedral-ridge neighbors), 0 (10, orthogonal $`\pi/2`$), $`-2`$ (10), $`-4`$ (5, ideal cusp parallel), $`-6`$ (1, ultraparallel opposite facet $`n_{\mathrm{opp}} = c_0 - n_0`$).

---

## Investigation 2 Decisive Test for Global $`[3, 4, 3, 4]`$ Embedding (Challenge C)

### Exact Index-1 Equality $`W_{\perp}(v_0) = Stab_\Gamma(v_0) = [3, 4, 3, 4]`$

Because $`\{0, 1, 2, 3\}`$ are linked by odd labels 3 and $`\{4, 5\}`$ are linked by odd label 3, separated by even label 4 on $`(3, 4)`$, the reflection roots of $`[3, 3, 3, 4, 3]`$ form exactly two $`\Gamma`$-orbits: short roots $`\Gamma \cdot v_0`$ ($`r^T G_v r = 2`$) and long roots $`\Gamma \cdot v_5`$ ($`r^T G_v r = 4`$).

On the short-root hyperplane $`\mathbb{H}^4 = v_0^{\perp} \cap \mathbb{H}^5`$ (the perpendicular bisector of an edge of $`\{3, 3, 3, 4, 3\}`$), the four simple roots $`\{v_2, v_3, v_4, v_5\}`$ already generate finite $`F_4 = [3, 4, 3]`$ (order 1,152). Completing $`(v_2, v_3, v_4, v_5)`$ with the exact highest short root of $`C_5 \subset W(B_5)`$,

$$r_* = (1, 2, 2, 2, 1, 0) = (s_1 s_0 s_2 s_3 s_4 s_3 s_2)(v_1) \in W(B_5) \cdot v_1, \qquad R_{r_*} = w s_1 w^{-1} \in W(B_5) \subset \Gamma_{33343}$$

yields five explicit $`\mathrm{GL}(6, \mathbb{Z})`$ reflection generators $`(t_0, t_1, t_2, t_3, t_4) = (s_2, s_3, s_4, s_5, R_{r_*})`$ satisfying every single $`[3, 4, 3, 4]`$ invariant:

- All five generators fix $`v_0`$ identically ($`v_0^T G_v u_k = 0`$ and $`t_k(v_0) = v_0`$).
- Their $`5 \times 5`$ Gram matrix $`u_i^T G_v u_j`$ matches $`G_{[3,4,3,4]}`$ entry-for-entry: $`[[2,-1,0,0,0],[-1,2,-2,0,0],[0,-2,4,-2,0],[0,0,-2,4,-2],[0,0,0,-2,2]]`$.
- All 10 pairwise $`[3, 4, 3, 4]`$ braid orders $`(3, 4, 3, 4)`$ adjacent and 2 non-adjacent hold with zero lower-order collapses.
- The base 24-cell center is $`c_{24} = (1, 2, 4, 6, 4, 2)`$ ($`c_{24}^T G_v c_{24} = -2`$, $`G_v c_{24} = (0, -1, 0, 0, 0, 0)^T`$, exact midpoint of an edge of $`\{3, 3, 3, 4, 3\}`$), stabilized by $`\langle t_0\text{–}t_3\rangle \cong W(F_4)`$ (order 1,152). Its 24 facets $`W(F_4) \cdot r_*`$ reflect $`c_{24}`$ to 24 adjacent 24-cell centers all pairing to $`c_{24}^T G_v c_{24}' = -6`$ ($`\langle c_{24}, c_{24}'\rangle = -3`$).
- The embedded ideal cusp is $`u_{\mathrm{cusp}} = (1, 2, 2, 3, 2, 1) = s_1 s_0 (v_{\mathrm{cusp}})`$ ($`u_{\mathrm{cusp}}^T G_v u_{\mathrm{cusp}} = 0`$, $`u_{\mathrm{cusp}} ^{\perp} v_0`$, fixed by affine $`[4, 3, 4] = \langle t_1, t_2, t_3, t_4\rangle`$).
- The base 5-orthoplex center $`c_0 = (2, 4, 6, 8, 5, 2)`$ lies on $`v_0^{\perp}`$ as an **octahedral 3-facet midpoint** of the embedded $`\{3, 4, 3, 4\}`$ honeycomb (stabilized by $`\langle s_2, s_3, s_4, R_{r_*}\rangle \cong B_3 \times A_1`$).

### Arithmetic Proof of Exact Index-1 Maximality

The embedding is not merely a finite-index subgroup. It equals the ENTIRE orthogonal reflection subgroup $`W_{\perp}(v_0)`$ and the ENTIRE stabilizer $`Stab_\Gamma(v_0)`$:

1. Any $`r \in \mathbb{Z}^6`$ orthogonal to $`v_0`$ obeys $`2 r_0 - r_1 = 0`$, forcing $`2 \mid r_1`$. Since $`G_v c_{24} = (0, -1, 0, 0, 0, 0)^T`$, every short root $`r \in \Phi_{\mathrm{short}} \cap v_0^{\perp}`$ not passing through $`c_{24}`$ satisfies $`sinh d(c_{24}, H_r) = |r_1| / 2 \ge 1`$, with minimum 1 achieved uniquely on the 24 $`F_4`$-translates of $`r_*`$.
2. Every long root $`r_L \in \Gamma \cdot v_5`$ satisfies $`G_v r_L \in 2 \mathbb{Z}^6`$ (because $`G_v v_5 \in 2 \mathbb{Z}^6`$ and $`s_k^T \in \mathrm{GL}(6, \mathbb{Z})`$ preserves $`2 \mathbb{Z}^6`$). Writing $`G_v r_L = 2 w`$ with $`r_1 = 2 r_0`$, row 3 ($`-r_2 + 2 r_3 - 2 r_4 = 2 w_3`$) forces $`2 \mid r_2`$, then row 1 ($`-r_0 + 2 r_1 - r_2 = 2 w_1`$) forces $`2 \mid r_0`$, hence **$`4 \mid r_1`$**. Therefore every long root in $`v_0^{\perp}`$ not passing through $`c_{24}`$ satisfies $`sinh d(c_{24}, H_{r_L}) = |r_1| / (2\sqrt{2}) \ge \sqrt{2} > 1`$.
3. Because $`(v_2, v_3, v_4, v_5, r_*)`$ already bound the finite-volume 4D simplex $`\Delta_4`$, Vinberg's algorithm terminates at rank 5. Since the $`[3, 4, 3, 4]`$ diagram has trivial automorphism group ($`Aut = \{1\}`$), $`Stab_\Gamma(v_0) = W_{\perp}(v_0) = [3, 4, 3, 4]`$ with exact index 1, and $`Stab_\Gamma(\{\pm v_0\}) = \langle s_0\rangle \times [3, 4, 3, 4]`$.

Direct exhaustive verification across 4,000 BFS roots (2,492 short, 1,508 long; 632 orthogonal to $`v_0`$: 308 short, 324 long) confirms $`2 \mid r_1`$ on 100% of short roots ($`\min sinh d = 1.000000`$), $`4 \mid r_1`$ on 100% of long roots ($`\min sinh d = 1.414214`$), 0 roots cutting the interior of $`\Delta_4`$, and 0 BFS stabilizer elements outside $`[3, 4, 3, 4]`$.

### Long-Root Facet Hyperplane Slice $`v_5^{\perp}`$

By contrast, running Vinberg's algorithm on the long-root 4-simplex facet hyperplane $`v_5^{\perp} \cap \mathbb{H}^5`$ (622 orthogonal pool roots: 474 short, 148 long) starting at the 4-simplex center $`c_f = (4, 8, 12, 16, 10, 5)`$ ($`A_4 = \langle s_0\text{–}s_3\rangle`$) terminates at rank 5 with simple roots $`(v_0, v_1, v_2, v_3, r_b)`$ where $`r_b = (0, 0, 0, 2, 2, 1)`$ ($`r_b^T G_v r_b = 4`$, attached to $`v_2`$ by label 4). Its Coxeter diagram is the branched 4D paracompact simplex $`[3, 3, 3^{1,1}_4]`$ ($`A_4`$ facet cells plus affine $`\tilde{B}_3 = [4, 3^{1,1}]`$ cusp on $`\{1, 2, 3, 4\}`$), NOT $`[3, 4, 3, 4]`$. Thus $`[3, 4, 3, 4]`$ embeds uniquely along the **short-root edge-bisector orbit $`\Gamma \cdot v_0`$**.

---

## Investigation 3 Exact $`\mathrm{Spin}(10)`$ Geometry and $`Cl(10)`$ Algebra on 32 Facets

Direct $`W(B_5)`$-equivariant BFS establishes a conflict-free bijection between the 32 exact $`\mathrm{GL}(6, \mathbb{Z})`$ facet normals $`H \cdot n_0`$ and the 32 sign vectors $`\varepsilon \in \{\pm1\}^5`$ ($`n_0 \leftrightarrow (+,+,+,+,+)`$), obeying the exact inner-product law $`n_a^T G_v n_b = \varepsilon_a \cdot \varepsilon_b - 1`$ across all 1,024 pairs:

- **10 ideal vertices** ($`\pm e_k`$): $`10_v`$ vector weights of $`\mathrm{Spin}(10)`$.
- **40 edges** ($`\pm e_a \pm e_b`$, $`a < b`$): all 40 nonzero roots of $`D_5 = so(10)`$ (20 positive roots, Cartan determinant 4, $`40 + 5 = 45 = \dim so(10)`$).
- **32 4-simplex facets** ($`(\pm1, \pm1, \pm1, \pm1, \pm1)/2`$): exact weights of the $`\mathrm{Spin}(10)`$ Dirac spinor $`16_L \oplus 16_R`$.
- **80 tetrahedral 3-ridges** ($`n_a^T G_v n_b = +2`$): exact 80 edges of the 5-cube facet graph $`Q_5`$ ($`deg = 5`$, strictly bipartite between $`16_L`$ and $`16_R`$).
- **Chirality:** exact `BigInt` matrix BFS verifies $`|W(B_5)| = 3{,}840`$, $`|W(D_5)| = |\langle s_0, s_1, s_2, s_3, s_4 s_3 s_4\rangle| = 1{,}920`$, $`W(D_5)`$ preserves $`16_L`$ and $`16_R`$ as disjoint size-16 orbits, and every odd element of $`W(B_5)`$ ($`s_4`$) swaps $`16_L \leftrightarrow 16_R`$ completely.

Constructing the 10 Hermitian $`32 \times 32`$ Jordan-Wigner Clifford matrices $`\Gamma_{2k-1} = Z^{\otimes(k-1)} \otimes X \otimes I^{\otimes(5-k)}`$, $`\Gamma_{2k} = Z^{\otimes(k-1)} \otimes Y \otimes I^{\otimes(5-k)}`$ directly on $`\mathcal{H}_{32} = \mathbb{C}^{32}`$ verifies every Lie-algebraic and Standard Model identity to machine precision:

- Hermiticity error 0.00, anticommutator $`\{\Gamma_A, \Gamma_B\} = 2 \delta_{AB} I_{32}`$ max error 0.00.
- Chirality $`\Gamma_\chi = (-i)^5 \Gamma_1\cdots\Gamma_{10}`$ is diagonal with exact $`+1`$ on all 16 even facets ($`16_L`$) and $`-1`$ on all 16 odd facets ($`16_R`$) ($`error = 0.00`$).
- All $`45 \times 45`$ `so(10)` bivector brackets $`[\Sigma_{AB}, \Sigma_{CD}] = i(\delta_{AC} \Sigma_{BD} - \delta_{BC} \Sigma_{AD} + \delta_{BD} \Sigma_{AC} - \delta_{AD} \Sigma_{BC})`$ hold to 0.00, with $`[\Sigma_{AB}, \Gamma_\chi] = 0.00`$.
- Inside `so(10)`, $`\mathrm{SU}(3)_C`$ (8 Gell-Mann generators on coordinates `1..3`), $`\mathrm{SU}(2)_L`$ (3 weak generators on `4, 5`), and $`U(1)_Y = T_{3R} + (B - L)/2`$ satisfy exact Lie brackets ($`\mathrm{SU}(3)_C = 1.11 \times 10^{-16}`$, $`\mathrm{SU}(2)_L = 0.00`$), exact mutual commutativity (0.00), and exact chirality preservation (0.00).
- Exact anomaly cancellation on $`16_L`$: $`\mathrm{Tr}(Y) = -2.22 \times 10^{-16}`$, $`\mathrm{Tr}(Y^3) = -6.66 \times 10^{-16}`$, $`\mathrm{Tr}(T_{3L}^2 Y) = 0.00`$, $`\mathrm{Tr}(T_{3C}^2 Y) = 5.55 \times 10^{-17}`$, $`\mathrm{Tr}(T_{8C}^2 Y) = 8.33 \times 10^{-17}`$.
- Exact Weinberg angle on ONE 5-orthoplex cell: $`Tr_{16_L}(T_{3L}^2) = 2`$, $`Tr_{16_L}(Q^2) = 16/3`$, **$`\sin^2 \theta_W = 3/8 = 0.375000000000`$ ($`\mathrm{err} = 1.11 \times 10^{-16}`$)**.

| Mask | Signs $`\varepsilon`$ | $`\mathrm{GL}(6, \mathbb{Z})`$ Facet Normal $`n`$ | State | $`T_{3L}`$ | $`T_{3R}`$ | $`B - L`$ | $`Y`$ | $`Q`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | `+++++` | $`(0, 0, 0, 0, 0, 1)`$ | $`e_R^c`$ | 0 | `+1/2` | $`+1`$ | $`+1`$ | $`+1`$ |
| 24 | $`+++--`$ | $`(0, 0, 0, 2, 2, 1)`$ | $`\nu_R^c`$ | 0 | $`-1/2`$ | $`+1`$ | 0 | 0 |
| $`3, 5, 6`$ | $`--+++`$ (3 perms) | $`(2,4,4,4,2,1)`$ etc. | $`d_R^c`$ ($`\bar{3}`$) | 0 | `+1/2` | $`-1/3`$ | `+1/3` | `+1/3` |
| $`27, 29, 30`$ | $`--+--`$ (3 perms) | $`(2,4,4,6,4,1)`$ etc. | $`u_R^c`$ ($`\bar{3}`$) | 0 | $`-1/2`$ | $`-1/3`$ | $`-2/3`$ | $`-2/3`$ |
| $`9, 10, 12`$ | $`-++-+`$ (3 perms) | $`(2,2,2,4,2,1)`$ etc. | $`d_L`$ (3) | $`-1/2`$ | 0 | `+1/3` | `+1/6` | $`-1/3`$ |
| $`17, 18, 20`$ | $`-+++-`$ (3 perms) | $`(2,2,2,2,2,1)`$ etc. | $`u_L`$ (3) | `+1/2` | 0 | `+1/3` | `+1/6` | `+2/3` |
| 15 | $`----+`$ | $`(2, 4, 6, 8, 4, 1)`$ | $`e_L`$ | $`-1/2`$ | 0 | $`-1`$ | $`-1/2`$ | $`-1`$ |
| 23 | $`---+-`$ | $`(2, 4, 6, 6, 4, 1)`$ | $`\nu_L`$ | `+1/2` | 0 | $`-1`$ | $`-1/2`$ | 0 |

Notice that facet 24 ($`\nu_R^c`$, $`(0, 0, 0, 2, 2, 1)`$) is literally the fifth Vinberg simple root of $`W_{\perp}(v_5)`$, and the 8 facets of $`16_L`$ with $`x_0 = 0`$ ($`\varepsilon_1 = +1`$) are precisely the horizontal facets touching `v_cusp`.

---

## Investigation 4 Honest $`M_{96} = 3 \times 32`$ Audit and Global $`S_3`$ 3-Coloring

1. **Intra-cell obstruction (no 3 generations inside one cell).** Under $`\mathrm{Spin}(10) \supset \mathrm{Spin}(8) \times U(1)_5`$, the 32 facets of ONE cell branch as $`16_L = 8_s(+1/2) \oplus 8_c(-1/2)`$ and $`16_R = 8_c(+1/2) \oplus 8_s(-1/2)`$, while the 10 vertices branch as $`10_v = 8_v(0) \oplus 1(+1) \oplus 1(-1)`$. $`\mathrm{Spin}(8)`$ triality $`Out(D_4) \cong S_3`$ permutes $`(8_v, 8_s, 8_c)`$ and does NOT create $`3 \times 16_L = 48`$ chiral fermions inside a single 5-orthoplex cell.
2. **Exact global canonical $`S_3`$ 3-coloring of $`\{3, 3, 3, 4, 3\}`$ (genuine geometric discovery).** Because $`m_{34} = 4`$ is even while $`m_{45} = 3`$, the assignment
   $$\varphi(s_0) = \varphi(s_1) = \varphi(s_2) = \varphi(s_3) = \mathrm{id}, \qquad \varphi(s_4) = (1\;2), \qquad \varphi(s_5) = (0\;1)$$
   satisfies all 15 Coxeter relations of $`[3, 3, 3, 4, 3]`$ and defines a canonical surjective homomorphism $`\varphi : \Gamma_{33343} \twoheadrightarrow S_3`$:
   - $`\varphi(W(B_5)) = \langle(1 2)\rangle`$ fixes Color 0 (while $`\varphi(W(D_5)) = \{id\}`$), so every 5-orthoplex cell $`g \cdot c_0`$ carries a unique global color $`\kappa(g \cdot c_0) = \varphi(g)(0) \in \{0, 1, 2\}`$ across the entire infinite 5D honeycomb (0 conflicts and 0 improper adjacent pairs across 1,600 BFS cells: $`[525, 540, 535]`$).
   - Chirality locks directly onto cyclic color flow: on $`c_0`$ (Color 0), ALL 16 $`16_L`$ facets point exclusively to Color 1 cells ($`\Delta\kappa = +1 mod 3`$), and ALL 16 $`16_R`$ facets point exclusively to Color 2 cells ($`\Delta\kappa = -1 mod 3`$).
   - Around EVERY edge of $`\{3, 3, 3, 4, 3\}`$, the 24 incident 5-orthoplex cells (forming the 24-cell edge figure $`\{3, 4, 3\}`$) partition under $`\kappa`$ into **exact $`8 + 8 + 8 = 24`$** (the 3 disjoint inscribed 16-cells of the 24-cell!). Likewise $`\varphi([3, 4, 3, 4]) = S_3`$, and on the ideal cusp horosphere $`\{3, 3, 4, 3\}`$, $`\varphi`$ restricts to $`\tilde{F}_4 \twoheadrightarrow S_3`$ partitioning all horosphere 16-cells into 3 disjoint $`D_4`$-triality sublattices ($`[104, 98, 98]`$ across a 300-cell horosphere ball).
   - Every tetrahedral ridge is shared by one Color-0, one Color-1, and one Color-2 cell, carrying $`3 \times 32 = 96`$ facet states ($`M_{96}`$).
3. **Honest boundary.** The 3 cell colors derived from $`\varphi`$ are spatial sublattices (3 tastes / 3 16-cell banks in the $`D_4`$ horosphere). Turning those 3 spatial tastes into 3 chiral $`16_L`$ Standard Model generations at low energy without mirror doubling and with realistic hierarchical Yukawa couplings is NOT automatic from $`[3, 3, 3, 4, 3]`$ geometry alone and still requires an explicit IR localization and flavor-breaking mechanism.

---

## Investigation 5 Canonical Unfitted Discrete Radial Scaling (Challenge A)

### Exact Steinberg Poincaré Growth Series

Using Bott's exponent formula for affine $`\tilde{F}_4`$ (exponents $`1, 5, 7, 11`$) and affine $`\tilde{C}_3 = [4, 3, 4]`$ (exponents $`1, 3, 5`$), verified identical as exact rational functions to Steinberg's alternating sum over all finite proper subsets (31 for $`\tilde{F}_4`$, 15 for $`\tilde{C}_3`$), exact `BigInt` polynomial arithmetic yields both closed-form Poincaré series $`W(t) = \sum |W_n| t^n`$:

- **$`[3, 3, 3, 4, 3]`$:** degree 33 palindromic numerator over degree 32 denominator $`Q_5(t) = 1 - t - t^5 + t^{12} + t^{14} + t^{16} + t^{18} - t^{19} - t^{22} - t^{23} - t^{26} + t^{32}`$.
  - Exact Taylor series ($`n = 0\text{–}9`$): `[1, 6, 20, 50, 105, 197, 342, 561, 881, 1336]`, matching exact $`\mathrm{GL}(6, \mathbb{Z})`$ matrix BFS ($`n = 0\text{–}5`$: $`[1, 6, 20, 50, 105, 197]`$) with zero discrepancy.
  - Smallest positive real pole $`t_0 = 0.801197519003`$, giving exact algebraic Coxeter word-length growth rate **$`\mu_{\mathrm{Cox}}([3, 3, 3, 4, 3]) = 1.248131673253`$**.
- **$`[3, 4, 3, 4]`$:** degree 24 palindromic numerator over degree 23 denominator $`Q_4(t)`$.
  - Exact Taylor series ($`n = 0\text{–}9`$): `[1, 5, 14, 31, 60, 107, 181, 294, 463, 712]`, matching exact $`\mathrm{GL}(5, \mathbb{Z})`$ matrix BFS ($`n = 0\text{–}5`$) identically.
  - Smallest positive real pole $`t_0 = 0.698955905300`$, giving exact Coxeter growth rate **$`\mu_{\mathrm{Cox}}([3, 4, 3, 4]) = 1.430705417061`$**.

### Exact Dual 32-Regular Cell-Shell BFS and Unfitted Hierarchy Confrontation

Exact integer BFS of the dual 32-regular 5-orthoplex cell graph around $`c_0`$ yields $`C_0\text{–}C_4 = [1, 32, 592, 8552, 115072]`$, with consecutive shell ratios `[32.0000, 18.5000, 14.4459, 13.4556]` (lower than 18 in $`\{3, 4, 3, 4\}`$ because $`2\pi/3`$ tetrahedral ridges create dense $`K_3`$ triangles). Confronting every native unfitted $`\{3, 3, 3, 4, 3\}`$ scale law against $`\Lambda_{\mathrm{UV}} / M_{\mathrm{GUT}} = 114.3968`$, $`\Lambda_{\mathrm{UV}} / M_{\mathrm{PS}} = 6.267 \times 10^6`$, and $`L_{\mathrm{dS},0} / \ell_{\mathrm{Pl}} = 1.0279 \times 10^{61}`$:

| Native Scaling Law (Zero Fitted Parameters) | Step Factor | Exact $`\Delta D_{\mathrm{GUT}}`$ | Int $`\Delta D_{\mathrm{GUT}}`$ | $`G_N`$ Mismatch vs $`13{,}087\times`$ | Exact $`\Delta D_{\mathrm{PS}}`$ | Exact $`D_{\mathrm{dS},0}`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| $`\{3,3,3,4,3\}`$ horosphere height doubling ($`h_1 / h_0 = 2`$) | 2.0000 | 6.84 | 7 | $`1.252\times`$ | 22.58 | 202.68 |
| **$`\{3,3,3,4,3\}`$ adjacent-cell geodesic $`e^{d_{\mathrm{cell}}} = \varphi^2`$** | **2.6180** | **4.92** | **5** | **$`1.156\times`$** | **16.26** | **145.97** |
| $`\{3,3,3,4,3\}`$ 4D horosphere linear $`\lambda_{\mathrm{shell}}^{1/4}`$ | 1.9153 | 7.29 | 7 | $`1.464\times`$ | 24.08 | 216.18 |
| $`\{3,3,3,4,3\}`$ horizon-area $`\lambda_{\mathrm{shell}}^{1/2}`$ | 3.6682 | 3.65 | 4 | $`2.505\times`$ | 12.04 | 108.09 |
| $`\{3,3,3,4,3\}`$ Steinberg Coxeter $`\mu_{\mathrm{Cox}}`$ | 1.2481 | 21.38 | 21 | $`1.185\times`$ | 70.61 | 633.82 |
| $`\{3,3,3,4,3\}`$ Steinberg 4D linear $`\mu_{\mathrm{Cox}}^{1/4}`$ | 1.0570 | 85.54 | 86 | $`1.053\times`$ | 282.44 | `2535.29` |
| $`\{3,4,3,4\}`$ reference 3D horosphere $`18^{1/3}`$ | 2.6207 | 4.92 | 5 | $`1.168\times`$ | 16.24 | 145.81 |
| $`\{3,4,3,4\}`$ reference horizon-area $`18^{1/2}`$ | 4.2426 | 3.28 | 3 | $`2.244\times`$ | 10.83 | 97.21 |

The native adjacent-cell geodesic step $`\varphi^2 = 2.6180`$ matches $`\{3,4,3,4\}`$'s $`18^{1/3} = 2.6207`$ to 0.1%, hitting $`M_{\mathrm{GUT}}`$ at $`\Delta D = 5`$ ($`G_N`$ mismatch $`1.156\times`$, collapsing the flat-4D $`13{,}087\times`$ wall by $`11{,}321\times`$), $`M_{\mathrm{PS}}`$ at $`\Delta D = 16`$, and $`L_{\mathrm{dS},0} / \ell_{\mathrm{Pl}}`$ at $`D = 146`$. Exact horosphere height doubling $`h_1 / h_0 = 2`$ hits $`M_{\mathrm{GUT}}`$ at $`\Delta D = 7`$ ($`1.252\times`$), $`M_{\mathrm{PS}}`$ at $`\Delta D = 23`$, and $`L_{\mathrm{dS},0}`$ at $`D = 203`$.

---

## Investigation 6 Reversible 32-Port Walk $`U_{33343}`$ and $`U_0`$ Reduction

### Mod-2 vs Mod-3 Congruence Quotient Fiber Discovery

A sharp arithmetic contrast separates 5D $`[3, 3, 3, 4, 3]`$ from 4D $`[3, 4, 3, 4]`$ modulo primes:

- Modulo $`p = 3`$, $`|O(5, \mathbb{F}_3)| = 103{,}680 = 27 \times 3{,}840 = 27 |W(B_5)|`$ (whereas in 4D, $`|O(4, \mathbb{F}_3)| = 1{,}152 = |W(F_4)|`$). Thus the raw mod-3 cell-center vector orbit $`C_3^{vec}`$ ($`234 = 3^5 - 3^2`$ vectors) collapses 27 distinct 5-orthoplex orientations onto every center vector and does NOT carry well-defined 32-facet adjacency. Tracking each cell coset $`g W(B_5) \in \Gamma_p / W(B_5)_p`$ by its 10 ideal vertices $`g \cdot V(c_0) (mod p)`$ resolves this cleanly: modulo 3, $`|\Gamma_3 / W(B_5)_3| = 6{,}318 = 27 \times 234`$ (all 32 neighbors distinct, zero self-loops, though $`p = 3`$ breaks global 3-colorability with 1,967 conflicts).
- Modulo $`p = 2`$, the congruence frame coset quotient $`(C_2 \sqcup F_2, E_2) = \Gamma_2 / W(B_5)_2`$ is compact, boundary-free, exact degree $`(32, 2)`$, and **globally 3-colored with ZERO conflicts**: $`|C_2| = 48`$ cells (`16 + 16 + 16`), $`|F_2| = 768`$ facets, $`|E_2| = 1{,}536`$ oriented edges, with 16 forward-cyclic ($`\Delta\kappa = +1`$) and 16 backward-cyclic ($`\Delta\kappa = -1`$) ports on every single cell.

### Reversible Walk Verification on $`(C_2 \sqcup F_2, E_2)`$ ($`\mathcal{H} = \mathbb{C}^{1536}`$)

| Walk Coin $`U = U_{\mathrm{facet}}(\theta) \circ U_{\mathrm{cell}}`$ | `\|\|U†U − I\|\|` | 20-Step Rev Error | Max $`s_0\text{–}s_5`$ Cov Error | Symmetry Structure |
| :--- | :---: | :---: | :---: | :--- |
| $`W(B_5)`$-Grover ($`\theta = \pi/3`$) | $`2.91 \times 10^{-16}`$ | $`1.39 \times 10^{-15}`$ | $`1.67 \times 10^{-16}`$ | Full $`\mathrm{GL}(6, \mathbb{Z})`$ $`O^+(5, 1)`$ covariant |
| $`W(B_5)`$-Grover ballistic ($`\theta = \pi/2`$) | $`2.75 \times 10^{-16}`$ | $`1.26 \times 10^{-15}`$ | $`1.58 \times 10^{-16}`$ | Full $`\mathrm{GL}(6, \mathbb{Z})`$ $`O^+(5, 1)`$ covariant |
| $`W(B_5)`$-$`Q_5`$-Dirac $`\exp(-0.37i A_{Q5})`$ | $`6.66 \times 10^{-16}`$ | $`1.19 \times 10^{-14}`$ | $`1.66 \times 10^{-16}`$ | Full $`\mathrm{GL}(6, \mathbb{Z})`$ $`O^+(5, 1)`$ covariant |
| $`W(D_5)`$-Chiral $`\exp(-0.41i \Gamma_\chi^{\Delta\kappa}) \exp(-0.37i A_{Q5})`$ | $`6.95 \times 10^{-16}`$ | $`1.24 \times 10^{-14}`$ | 0.797 (parity odd) | $`\Gamma^+ = \varphi^{-1}(A_3)`$ cov $`\le 2.42 \times 10^{-16}`$, $`P_{s_{4,s,5}} U(+m) P = U(-m)`$ ($`1.69 \times 10^{-16}`$) |

### Exact $`U_0`$ Reduction vs Bulk Leakage on $`v_0^{\perp}`$

- Restricting the embedded $`[3, 4, 3, 4]`$ generators $`t_0\text{–}t_4`$ to the edge-midpoint 24-cell centers $`c_{24} (mod 3)`$ recovers the exact standalone $`(C_3 \sqcup F_3, E_3)`$ 24-cell quotient (90 cells, 1,080 facets, 2,160 oriented edges, degree $`(24, 2)`$) and exact bare $`U_0`$ (`||U₀† U₀ − I|| = 2.61 × 10⁻¹⁶`, 20-step reversibility $`1.72 \times 10^{-15}`$, max $`[3, 4, 3, 4]`$ covariance $`1.42 \times 10^{-16}`$).
- **Honest reduction boundary.** On a 5-orthoplex cell $`c_0 \in v_0^{\perp}`$, the 32 facets split into 16 in-plane facets ($`n ^{\perp} v_0`$, $`\varepsilon_1 = \varepsilon_2`$) and 16 transverse 5D bulk facets ($`\varepsilon_1 = -\varepsilon_2`$). Under the unprojected $`32 \times 32`$ Grover coin $`C = (1/16) J_{32} - I_{32}`$, a uniform 16-port in-plane state reflects **100.00%** into the 16 transverse bulk facets in a single beat ($`(1/16)(16/4) - 1/4 = 0`$ in-plane, `+1/4` transverse). Thus $`U_{33343}`$ does NOT trivially freeze onto $`v_0^{\perp}`$. Recovering $`U_0`$ requires either passing to the $`v_0^{\perp}`$ edge-center 24-cell dual or imposing an explicit transverse-port projection.

---

## Investigation 7 Lorentzian Signature and Polar $`dS_5`$ / $`dS_4`$ Causality (Challenge B)

### 5D Polar $`dS_5`$ Causal Set $`W_5 = \Gamma_{33343} \cdot v_5`$

Across 1,601 exact $`\mathrm{GL}(6, \mathbb{Z})`$ normals in $`W_5`$:

- 100% satisfy $`n^T G_v n = +4`$ ($`\langle n, n\rangle_{5,1} = +1`$ on $`dS_5`$) and $`G_v n \in 2 \mathbb{Z}^6`$, forcing every pairwise inner product into exact half-integers $`\langle n_1, n_2\rangle_{5,1} = (n_1^T G_v n_2) / 4 \in (1/2)\mathbb{Z}`$.
- Unlike right-angled $`\{3, 4, 3, 4\}`$, $`2\pi/3`$ dihedrals populate intermediate spacelike angles $`\langle n_0, n\rangle = \pm1/2`$ (344 at `+1/2`, 345 at $`-1/2`$, 173 at 0).
- Lightcone separation gap is $`1/2`$, so strictly timelike pairs begin at $`k_{\mathrm{min}} = 3/2`$ ($`n_1^T G_v n_2 = 6`$), giving exact proper-time floor $`\tau_{\mathrm{min}}(dS_5) = arccosh(3/2) = 2 \ln \varphi = 0.962424 L_{\mathrm{dS}}`$.
- The $`O^+(5, 1)`$-invariant causal order $`n_1 \prec n_2`$ ($`n_1^T G_v n_2 \ge 6`$, $`(n_2 - n_1)^T G_v c_0 < 0`$) passes `4,244 / 4,244` transitivity checks (0 violations).
- Every causal diamond has positive-definite orthogonal complement $`span(n_1, n_2)^{\perp} \cong \mathbb{R}^4`$ ($`\det([[4, 4k], [4k, 4]]) = 16(1 - k^2) < 0`$), proving every diamond in the infinite lattice $`W_5`$ is strictly finite.
- The first strictly timelike 2-step chain opens at $`k = 2(3/2)^2 - 1 = 7/2`$ ($`\tau = 4 \ln \varphi = 1.9248 L_{\mathrm{dS}}`$), explicitly witnessed by $`n_C = 3 n_M - n_A \prec n_M = n_0 - c_0 \prec n_A = n_0`$ ($`n_C^T G_v n_M = n_M^T G_v n_A = 6`$, $`n_C^T G_v n_A = 14`$, $`t(n_C) = -20 < t(n_M) = -6 < t(n_A) = +2`$).

### Induced `3+1D` $`dS_4`$ Causal Slice $`W_4 = W_{\perp}(v_0) \cdot r_*`$

Inside the embedded $`v_0^{\perp}`$ hyperplane, the short-root orbit $`W_4 = W_{\perp}(v_0) \cdot r_*`$ (550 sampled normals) reproduces the standalone `3+1D` $`dS_4`$ causal set of $`\{3, 4, 3, 4\}`$ isometrically: 100% orthogonal to $`v_0`$, $`r^T G_v r = +2`$, exact integer inner products $`\langle r_1, r_2\rangle_{4,1} \in \mathbb{Z}`$, **zero** intermediate spacelike angles, exact proper-time floor $`\tau_{\mathrm{min}} = arccosh(2) = 1.316958 L_{\mathrm{dS}}`$, `1,683 / 1,683` transitive triples (0 violations), and exact $`k = 7`$ first 2-step timelike chain threshold.

### Honest Euclidean $`\mathbb{E}^4`$ Horosphere vs Lorentzian $`\mathbb{R}^{3,1}`$ Boundary

Direct diagonalization of the $`D_4`$ Gram matrix yields eigenvalues `[0.2679, 2.0000, 2.0000, 3.7321]`, confirming that the $`\{3, 3, 4, 3\}`$ cusp horosphere is strictly **Euclidean $`\mathbb{E}^4`$**, NOT Lorentzian $`\mathbb{R}^{3,1}`$. Polar duality provides exact discrete Lorentzian signature and boost symmetry on $`W_5 \subset dS_5`$ and $`W_4 \subset dS_4`$, yet both carry Planckian curvature ($`\tau_{\mathrm{min}} \sim L_{\mathrm{dS}}`$) and infinite stabilizer valence. Obtaining flat `3+1D` Lorentzian physics from the $`D_4`$ horosphere still requires Osterwalder-Schrader reflection positivity across the $`x_0 = 0`$ hyperplane (whose spatial slice is the 12-neighbor $`D_3 = FCC`$ lattice) followed by Wick rotation, or a hyperbolic-to-de Sitter continuation pairing bulk $`\mathbb{H}^5`$ with polar $`dS_5`$ / $`dS_4`$.
