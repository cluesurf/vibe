# Hyperbolic Systolic Distance Scaling and Cross-Geometry Substrate Selection

Evaluating a discrete spacetime geometry requires answering two concrete mathematical questions. First, on the four-dimensional paracompact hyperbolic honeycomb $`\{3,4,3,4\}`$, how fast can homological quantum code distance grow across finite arithmetic congruence quotients, and how does the presence of flat three-torus cusps constrain that growth compared with all five compact regular four-dimensional hyperbolic honeycombs? Second, across a 25-substrate catalog of competing Euclidean and hyperbolic regular tessellations, which exact geometric invariants separate $`\{3,4,3,4\}`$ from alternatives such as flat $`D_4`$, compact $`\{5,3,3,3\}`$, $`\{5,3,3,4\}`$, and $`\{5,3,3,5\}`$, and eight-dimensional $`E_8`$?

Every numerical table and matrix in this note is reproduced deterministically by `test/verify/hyperbolic-systole-and-substrates.ts` across seven fail-closed gates (`HS-1` through `HS-7`, including six per-equation negative-control mutants with zero survivors). Four public headline theorems are formalized in `code/proof/Vibe/HyperbolicSystoleAndSubstrates.lean` (`thm_hss_*`, with static lookup-table and naked-rational checks demoted to private helpers) with zero `sorry`, zero custom axioms, and zero `native_decide`.

## Principal Congruence Tower on $`\{3,4,3,4\}`$

The right-angled cell-reflection group $`W(\Gamma_{24})`$ of the ideal 24-cell honeycomb $`\{3,4,3,4\}`$ embeds directly into the integer Lorentz group $`O^+(4,1; \mathbb{Z})`$ preserving the Minkowski form $`\eta = \mathrm{diag}(-1, 1, 1, 1, 1)`$. Its twenty-four generators are the facet reflections $`R_m(x) = x - 2 (m \cdot x) m`$ across the unit-norm vectors $`m = (1, \pm1, \pm1, 0, 0)`$ (the twenty-four $`D_4`$ roots lifted to time coordinate 1, each satisfying $`m \cdot m = +1`$).

Every generator $`R_m`$ has determinant $`-1`$ and spinor norm $`+1 \in (\mathbb{F}_p^\times)^2`$ modulo any odd prime $`p \ge 3`$. Reduction modulo $`p`$ maps $`W(\Gamma_{24})`$ into the index-two spinor-norm-one subgroup $`O_1(5, \mathbb{F}_p) \subset O(5, \mathbb{F}_p)`$ of exact order

```text
|O₁(5, 𝔽_p)| = |SO(5, 𝔽_p)| = p⁴ (p² − 1) (p⁴ − 1)
```

while its orientation-preserving subgroup $`W^+(\Gamma_{24})`$ maps into the finite simple group $`\Omega(5, \mathbb{F}_p) \cong PSp(4, \mathbb{F}_p)`$ of order $`(1/2) p^4 (p^2 - 1) (p^4 - 1)`$. Exhaustive breadth-first closure of the twenty-four mod-3 reflections in `test/verify/hyperbolic-systole-and-substrates.ts` confirms exact surjectivity at $`p = 3`$ ($`|im(W(\Gamma_{24}))| = 51{,}840`$, with 25,920 elements of determinant $`+1`$).

For every odd prime $`p \ge 3`$, the principal congruence kernel $`\Gamma(p) = ker(W(\Gamma_{24}) \to O_1(5, \mathbb{F}_p))`$ satisfies two structural properties. Because every matrix in $`\Gamma(p)`$ is congruent to the identity modulo $`p \ge 3`$, its determinant cannot be $`-1`$, so $`\Gamma(p) \subset W^+(\Gamma_{24})`$ is automatically orientation-preserving. By Minkowski's theorem on integer congruence kernels for $`p \ge 3`$, $`\Gamma(p)`$ is also torsion-free. Since $`W(\Gamma_{24})`$ acts simply transitively on the ideal 24-cells of $`\{3,4,3,4\}`$, the quotient $`M_p = \mathbb{H}^4 / \Gamma(p)`$ is a smooth orientable hyperbolic 4-manifold tiled by $`N(p) = |\mathrm{SO}(5, \mathbb{F}_p)|`$ ideal 24-cells whenever reduction modulo $`p`$ surjects onto $`O_1(5, \mathbb{F}_p)`$, and $`N(p) \le |\mathrm{SO}(5, \mathbb{F}_p)| < p^{10}`$ holds unconditionally as an upper bound.

### Cusp Structure and Exact Congruence Parameters

Each ideal 24-cell carries twenty-four ideal vertices in distinct $`W(\Gamma_{24})`$-orbits (because the ideal 24-cell is a strict fundamental domain for $`W(\Gamma_{24})`$). Around each ideal vertex $`v`$, the six incident facets form three orthogonal pairs of parallel mirrors whose reflections generate $`D_\infty^3`$. Modulo any odd prime $`p \ge 3`$, each parallel pair generates a unipotent parabolic translation $`T = F_0 F_1`$ of exact order $`ord_p(T) = p`$ (verified across $`p = 3\text{–}19`$ by direct $`5 \times 5`$ matrix multiplication and proved for all odd primes in `Vibe.HyperbolicQLDPCDistanceScaling3434`). The vertex stabilizer image in $`O_1(5, \mathbb{F}_p)`$ is $`(D_{2p})^3`$ of exact order $`(2 p)^3 = 8 p^3`$ (confirmed exhaustively at $`p = 3`$ with order 216 and at $`p = 5`$ with order 1,000).

Each cusp cross-section of $`M_p`$ is a flat three-torus $`T^3 = (\mathbb{R} / 2 p \mathbb{Z})^3`$ tiled by $`8 p^3`$ vertex-figure cubes. Dividing total ideal-vertex incidences `24 N(p)` by $`8 p^3`$ yields the exact cusp count $`c(p) = 3 N(p) / p^3 = 3 p (p^2 - 1) (p^4 - 1)`$. On the dual cubical 2-complex of $`M_p`$, physical qutrits sit on the $`n(p) = 24 N(p)`$ triangles, Euler characteristic equals $`\chi(M_p) = N(p) - 12 N(p) + 24 N(p) - 12 N(p) = N(p)`$, and Poincaré-Lefschetz duality on the `c(p)` boundary three-tori gives $`b_3(M_p; \mathbb{F}_3) \ge c(p) - 1`$. Substituting into the Euler-Poincaré identity $`k(p) = b_2(M_p; \mathbb{F}_3) = N(p) - 1 + b_1(M_p; \mathbb{F}_3) + b_3(M_p; \mathbb{F}_3)`$ gives the exact logical dimension floor $`k(p) \ge N(p) + c(p) - 2`$, strictly above the `1 / 24` rate floor for every odd prime $`p \ge 3`$.

| Prime $`p`$ | Cells $`N(p) = \chi(M_p)`$ | Cusps `c(p)` | Qutrits $`n(p) = 24 N(p)`$ | Floor $`k(p) \ge`$ | Cusp Area $`A_{\mathrm{cusp}} = 4 p^2`$ | $`A_{\mathrm{cusp}} / N^{1/5}`$ | $`\ln(A_{\mathrm{cusp}}) / \ln(N)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 51,840 | 5,760 | 1,244,160 | 57,598 (4.629%) | 36 | 4.105533 | 0.3301 |
| 5 | 9,360,000 | 224,640 | 224,640,000 | 9,584,638 (4.267%) | 100 | 4.034083 | 0.2869 |
| 7 | 276,595,200 | 2,419,200 | 6,638,284,800 | 279,014,398 (4.203%) | 196 | 4.016864 | 0.2715 |
| 11 | 25,721,308,800 | 57,974,400 | 617,311,411,200 | 25,779,283,198 (4.176%) | 484 | 4.006699 | 0.2579 |
| 13 | 137,037,962,880 | 187,125,120 | 3,288,911,109,120 | 137,225,087,998 (4.172%) | 676 | 4.004779 | 0.2541 |
| 17 | 2,008,994,088,960 | 1,226,741,760 | 48,215,858,135,040 | 2,010,220,830,718 (4.169%) | 1,156 | 4.002784 | 0.2490 |
| 19 | 6,114,035,779,200 | 2,674,166,400 | 146,736,858,700,800 | 6,116,709,945,598 (4.168%) | 1,444 | 4.002226 | 0.2471 |

For comparison with the smallest verified congruence quotient in the tower, the mod `2 √2` base cover $`W_{3,\mathrm{ref}}`$ has $`N = 32`$, $`n = 768`$, $`k = 111`$ (14.453%), $`b_1 = 33`$, $`b_3 = 47`$, $`A_{\mathrm{cusp}} = 8`$, and exact distance $`d_X = d_Z = 8`$ ($`[[768, 111, 8]]_3`$). In the prime principal congruence tower above, the explicit $`[n, k_{\mathrm{floor}}, d_{X,\mathrm{upper}}]_3`$ parameters are $`[1{,}244{,}160, \ge 57{,}598, \le 36]_3`$ at $`p = 3`$, $`[224{,}640{,}000, \ge 9{,}584{,}638, \le 100]_3`$ at $`p = 5`$, and $`[6{,}638{,}284{,}800, \ge 279{,}014{,}398, \le 196]_3`$ at $`p = 7`$.

## The $`\alpha_{\mathrm{cusp}} = 1/5`$ Barrier Versus Compact and Dehn-Filled 4D Honeycombs

Every flat $`T^3`$ cusp cross-section of $`M_p`$ contains incompressible two-tori $`T^2 \subset T^3`$ tiled by $`A_{\mathrm{cusp}}(p) = (2 p)^2 = 4 p^2`$ dual squares. Whenever such a cusp two-torus is homologically nontrivial in $`H_2(M_p; \mathbb{F}_3)`$, it bounds the $`X`$-distance from above by $`d_X(p) \le 4 p^2`$.

Because $`(1 - 1/p^2)(1 - 1/p^4)`$ increases monotonically from `640 / 729` at $`p = 3`$ toward 1 as $`p \to \infty`$, the cell count obeys the exact universal two-sided sandwich

```text
(640 / 729) p¹⁰ ≤ N(p) < p¹⁰
```

for all $`p \ge 3`$. Taking fifth roots and multiplying by 4 pins the cusp-area ceiling to the exact exponent $`\alpha_{\mathrm{cusp}} = 1/5`$,

```text
4 N(p)^{1/5} < A_cusp(p) ≤ 4 (729 / 640)^{1/5} N(p)^{1/5} ≈ 4.105533 N(p)^{1/5}
```

This inequality immediately rules out any asymptotic distance scaling $`d_X(p) \ge c N(p)^\alpha`$ with $`\alpha > 1/5`$ on the unfilled cusped $`\{3,4,3,4\}`$ congruence tower (`thm_hss_cusped_ceiling_vs_compact_polynom_scaling_bridge`). For example, even at $`c = 1`$ and $`\alpha = 1/4`$, $`N(19)^{1/4} \approx 1{,}572.5`$ already exceeds $`A_{\mathrm{cusp}}(19) = 1{,}444`$.

On the lower-bound side, every nontrivial hyperbolic element $`\gamma = I + p A \in \Gamma(p)`$ has Frobenius norm separation $`\lVert \gamma - I \rVert \ge p`$, forcing the 1-systole injectivity radius to grow logarithmically as $`sys_1(M_p) \ge 2 \ln p - C_0 > (1/5) \ln N(p) - C_0`$. Combined with local-ball acyclicity escape, every nontrivial logical 2-cycle must escape every embedded injectivity ball and carry combinatorial diameter $`\Omega(\ln N)`$.

Removing cusps eliminates the $`4 p^2`$ cusp-torus obstruction through two distinct geometric mechanisms.

1. Switching to any of the five compact regular four-dimensional hyperbolic honeycombs ($`\{5,3,3,3\}`$, $`\{3,3,3,5\}`$, $`\{5,3,3,4\}`$, $`\{4,3,3,5\}`$, or $`\{5,3,3,5\}`$) yields finite spherical vertex figures everywhere and zero flat cusps. On compact arithmetic hyperbolic 4-manifolds, Guth and Lubotzky (2014) established polynomial 2-systole growth $`sys_2 = \Omega(N^\alpha)`$ ($`\alpha > 0`$), and Londe and Leverrier (2019) built explicit constant-rate Golden codes on $`\{5,3,3,4\}`$ quotients.
2. Performing Anderson-type four-dimensional Dehn filling (Anderson 2006) glues a solid $`D^2 \times T^2`$ into each of the `c(p)` flat $`T^3`$ cusps along a primitive slope of length $`L_{\mathrm{cusp}}(p) = 2 p \to \infty`$. Topologically, each meridional $`T^2`$ containing the filled slope becomes the boundary of $`D^2 \times S^1`$, removing the $`4 p^2`$ meridional cusp-torus ceiling while equipping the closed manifold with a negatively curved Einstein metric (though not a constant-curvature $`-1`$ hyperbolic metric on the filled region, and leaving the core $`\{0\} \times T^2`$ 2-tori unkilled by the $`T^3`$ cup-product obstruction).

| 4D Hyperbolic Honeycomb | Cell $`f`$-Vector $`(f_0\text{–}f_4)`$ | Cell Symmetry Order | Cell Euler $`\chi(P)`$ | Orbifold $`\chi_{\mathrm{orb}}`$ | Cusp Status |
| --- | --- | --- | --- | --- | --- |
| $`\{3,4,3,4\}`$ (ideal 24-cell) | $`(1, 24, 96, 96, 0)`$ | 1,152 ($`W(F_4)`$) | 1 | `1 / 1,152` | Paracompact $`\{4,3,4\}`$ cusps ($`d_X \le 4 p^2`$) |
| $`\{5,3,3,3\}`$ (order-3 120-cell) | $`(1, 120, 720, 1200, 600)`$ | 14,400 ($`H_4`$) | 1 | `1 / 14,400` | Compact (zero cusps, 600-cell facet shell $`t = 11`$) |
| $`\{3,3,3,5\}`$ (dual 5-cell) | $`(1, 5, 10, 10, 5)`$ | 120 ($`A_4`$) | `1 / 120` | `1 / 14,400` | Compact (zero cusps, dual to $`\{5,3,3,3\}`$) |
| $`\{5,3,3,4\}`$ (right-angled 120-cell) | $`(1, 120, 720, 1200, 600)`$ | 14,400 ($`H_4`$) | `17 / 2` | `17 / 28,800` | Compact (zero cusps) |
| $`\{4,3,3,5\}`$ (dual tesseract) | $`(1, 8, 24, 32, 16)`$ | 384 ($`B_4`$) | `17 / 75` | `17 / 28,800` | Compact (zero cusps, dual to $`\{5,3,3,4\}`$) |
| $`\{5,3,3,5\}`$ (self-dual 120-cell) | $`(1, 120, 720, 1200, 600)`$ | 14,400 ($`H_4`$) | 26 | `13 / 7,200` | Compact (zero cusps) |

Two open boundaries remain explicit. Proving an unconditional polynomial 2-systole lower bound $`sys_2(M_p, \mathbb{F}_3) \ge c N(p)^\alpha`$ (beyond logarithmic injectivity escape) on the unfilled cusped $`\{3,4,3,4\}`$ congruence tower remains open. In addition, fixed-dimension four-dimensional hyperbolic manifolds do not achieve linear $`d = \Theta(n)`$ good-qLDPC scaling, which requires non-manifold high-dimensional expanders such as left-right Cayley complexes.

## Exact Cross-Geometry Invariants Across 25 Candidate Substrates

To test which geometric properties belong uniquely to $`\{3,4,3,4\}`$ and which transfer to other lattices or honeycombs, `test/verify/hyperbolic-systole-and-substrates.ts` constructs explicit neighbor or cell-facet vector shells for all twenty-five candidate substrates (including all five compact regular 4D hyperbolic honeycombs) and evaluates five exact invariants directly from the vector shells and Steinberg denominators.

### Rotation-Invariant Venkov Spherical Design Energies

Checking only a single coordinate-axis rank-4 moment defect $`\sum v_0^4 - 3 \sum v_0^2 v_1^2`$ can miss rotational symmetry breaking when a shell is not invariant under coordinate permutations. For example, the ten minimal vectors of the four-dimensional lattice $`A_4^*`$ can exhibit zero defect on one orthonormal coordinate pair while still breaking $`\mathrm{SO}(4)`$ isotropy along simplex directions.

The coordinate-free Venkov spherical-design energy eliminates this blind spot. For any finite shell $`S \subset S^{d-1}`$ of $`z`$ unit vectors,

```text
E_k(S) = (1 / z²) ∑_{u, v ∈ S} (u · v)^k
```

For odd $`k`$, $`E_k(S) = (1 / z^2) \lVert M^{(k)} \rVert_F^2 \ge 0`$ with equality iff the rank-$`k`$ odd moment vanishes. For even $`k = 2m`$, $`E_{2m}(S) \ge c_{2m}(d) = (2m - 1)!! / (d (d + 2) \cdot\cdot\cdot (d + 2m - 2))`$, with equality iff the rank-$`2m`$ moment tensor $`M^{(2m)}`$ is $`\mathrm{SO}(d)`$-isotropic. A shell is a spherical $`t`$-design iff $`E_k(S)`$ attains its isotropic minimum for every $`1 \le k \le t`$.

Evaluating $`E_4(S) - c_4(d)`$ in closed form across the $`D_d`$ checkerboard root lattices ($`z = 2 d (d - 1)`$, $`R^2 = 2`$) yields a sharp dimension-uniqueness identity (`thm_hss_d4_spherical_5design_vs_z4_and_dd_uniqueness`),

```text
E₄(D_d) − 3 / (d (d + 2)) = (d − 4)² / (4 d (d − 1) (d + 2))
```

This excess vanishes if and only if $`d = 4`$ (1/120 in 3D $`D_3`$, 0 in 4D $`D_4`$, 1/560 in 5D $`D_5`$). By contrast, the hypercubic family $`\mathbb{Z}^d`$ has excess $`(d - 1) / (d (d + 2)) > 0`$ in every dimension $`d \ge 2`$. On $`E_8`$ (240 roots in $`\mathbb{R}^8`$), Lean certifies exact $`k = 2, 4, 6`$ moments ($`E_2 = 1/8`$, $`E_4 = 3/80`$, $`E_6 = 1/64`$) and rank-8 breaking against the two representative integer and half-integer reference roots, while TypeScript certifies the full pairwise Venkov sums across all $`240^2`$ root pairs ($`t = 7`$, $`O(a^6)`$ dispersion isotropy). On the 120-vertex `600-cell` (facet normals of the 120-cell in $`\{5,3,3,3\}`$, $`\{5,3,3,4\}`$, and $`\{5,3,3,5\}`$), Lean certifies exact fixed-axis $`x_0`$ moments over $`\mathbb{Z}[\sqrt{5}]`$ through $`k = 10`$ with breaking first at $`k = 12`$ (excess `1 / 4096`), while TypeScript certifies the full pairwise Venkov sums across all $`120^2`$ vertex pairs ($`t = 11`$, $`O(a^{10})`$ isotropy). On the 5-vertex 4-simplex facet shell of $`\{3,3,3,5\}`$, direct pairwise evaluation gives $`t = 2`$, $`E_3 = 3/16`$, and $`E_4`$ excess `5 / 64` ($`O(a^2)`$).

### Exact Steinberg Growth Rates and Algebraic Ring Degrees

For every hyperbolic Coxeter group `[p, q, ...]`, Steinberg's identity $`1 / W(t) = \sum_{J finite} (-1)^{|J|} t^{deg W_J} / W_J(t)`$ gives both the exact orbifold Euler characteristic $`\chi_{\mathrm{orb}} = 1 / W(1)`$ and the exact Coxeter chamber growth base $`\lambda_{\mathrm{Cox}} = 1 / t_0`$. Solving Steinberg's denominator directly across all twelve hyperbolic honeycombs reproduces Lehmer's Salem number $`\lambda_{\mathrm{Cox}} = 1.176281`$ and $`\chi_{\mathrm{orb}} = -1/84`$ on $`\{7,3\}`$, $`\chi_{\mathrm{orb}} = 0`$ on all four 3D hyperbolic honeycombs, $`\lambda_{\mathrm{Cox}} = 1.199883`$ and $`\chi_{\mathrm{orb}} = 1 / 14{,}400`$ on the dual compact pair $`\{5,3,3,3\}`$ and $`\{3,3,3,5\}`$, and the exact right-angled cell-graph Perron roots $`\varphi^2 \approx 2.618034`$ ($`\{5,4\}`$ and $`\{7,3\}`$), $`4 + \sqrt{15} \approx 7.872983`$ ($`\{5,3,4\}`$), 18.278708 ($`\{3,4,3,4\}`$), and 112.763388 ($`\{5,3,3,4\}`$).

### Full 25-Substrate Comparative Matrix

| ID | Substrate | $`d`$ | $`z`$ | Design $`t`$ | Even Disp. Error | $`E_4`$ Excess | Shell Growth | Flat 3D Cusp | Field Deg | Coxeter Ring |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | $`\mathbb{Z}^2`$ | 2 | 4 | 3 | $`O(a^2)`$ | `1 / 8` | Poly $`O(D)`$ | No | 1 | $`\mathbb{Z}`$ |
| 1 | $`\{3,6\}`$ | 2 | 6 | 5 | $`O(a^4)`$ | 0 | Poly $`O(D)`$ | No | 1 | $`\mathbb{Z}`$ ($`A_2`$) |
| 2 | $`\{6,3\}`$ | 2 | 3 | 2 | $`O(a^4)`$ (odd $`E_3 = 1/4`$) | 0 | Poly $`O(D)`$ | No | 1 | $`\mathbb{Z}`$ ($`A_2`$) |
| 3 | $`\{7,3\}`$ | 2 | 7 | 6 | $`O(a^{10})`$ (odd $`t = 6`$) | 0 | Exp $`\lambda_{\mathrm{cell}} = 2.62`$ | No | 3 | $`\mathbb{Z}[2 \cos(2\pi/7)]`$ |
| 4 | $`\{5,4\}`$ | 2 | 5 | 4 | $`O(a^8)`$ (odd $`E_5 = 1/16`$) | 0 | Exp $`\lambda_{\mathrm{cell}} = 2.62`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 5 | $`\mathbb{Z}^3`$ | 3 | 6 | 3 | $`O(a^2)`$ | `2 / 15` | Poly $`O(D^2)`$ | No | 1 | $`\mathbb{Z}`$ |
| 6 | $`D_3`$ (FCC) | 3 | 12 | 3 | $`O(a^2)`$ | `1 / 120` | Poly $`O(D^2)`$ | No | 1 | $`\mathbb{Z}`$ |
| 7 | $`A_3^*`$ (BCC) | 3 | 8 | 3 | $`O(a^2)`$ | `8 / 135` | Poly $`O(D^2)`$ | No | 1 | $`\mathbb{Z}[1/2]`$ |
| 8 | $`\{5,3,4\}`$ | 3 | 12 | 5 | $`O(a^4)`$ | 0 | Exp $`\lambda_{\mathrm{cell}} = 7.87`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 9 | $`\{4,3,5\}`$ | 3 | 6 | 3 | $`O(a^2)`$ | `2 / 15` | Exp $`\lambda_{\mathrm{Cox}} = 1.36`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 10 | $`\{5,3,5\}`$ | 3 | 12 | 5 | $`O(a^4)`$ | 0 | Exp $`\lambda_{\mathrm{Cox}} = 1.50`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 11 | $`\{3,5,3\}`$ | 3 | 20 | 5 | $`O(a^4)`$ | 0 | Exp $`\lambda_{\mathrm{Cox}} = 1.35`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 12 | $`\mathbb{Z}^4`$ | 4 | 8 | 3 | $`O(a^2)`$ | `1 / 8` | Poly $`O(D^3)`$ | No | 1 | $`\mathbb{Z}`$ |
| 13 | $`D_4`$ | 4 | 24 | 5 | $`O(a^4)`$ | 0 | Poly $`O(D^3)`$ | No | 1 | $`\mathbb{Z}[1/2]`$ |
| 14 | $`A_4^*`$ | 4 | 10 | 3 | $`O(a^2)`$ | `5 / 64` | Poly $`O(D^3)`$ | No | 1 | $`\mathbb{Z}[1/5]`$ |
| 15 | $`\{3,4,3,4\}`$ | 4 | 24 | 5 | $`O(a^4)`$ | 0 | Exp $`\lambda_{\mathrm{cell}} = 18.28`$ | Yes ($`\{4,3,4\}`$) | 2 | $`O^+(4,1; \mathbb{Z})`$ / $`\mathbb{Z}[\sqrt{2}]`$ |
| 16 | $`\{3,3,4,3\}`$ | 4 | 16 | 3 | $`O(a^2)`$ | `1 / 32` | Poly $`O(D^3)`$ | No | 1 | $`\mathbb{Z}[1/2]`$ |
| 17 | $`\{4,3,3,5\}`$ | 4 | 8 | 3 | $`O(a^2)`$ | `1 / 8` | Exp $`\lambda_{\mathrm{Cox}} = 1.39`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 18 | $`\{5,3,3,4\}`$ | 4 | 120 | 11 | $`O(a^{10})`$ | 0 | Exp $`\lambda_{\mathrm{cell}} = 112.76`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 19 | $`\{5,3,3,5\}`$ | 4 | 120 | 11 | $`O(a^{10})`$ | 0 | Exp $`\lambda_{\mathrm{Cox}} = 1.52`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 20 | $`\{5,3,3,3\}`$ | 4 | 120 | 11 | $`O(a^{10})`$ | 0 | Exp $`\lambda_{\mathrm{Cox}} = 1.20`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 21 | $`\{3,3,3,5\}`$ | 4 | 5 | 2 | $`O(a^2)`$ (odd $`E_3 = 3/16`$) | `5 / 64` | Exp $`\lambda_{\mathrm{Cox}} = 1.20`$ | No | 2 | $`\mathbb{Z}[\varphi]`$ |
| 22 | $`\mathbb{Z}^5`$ | 5 | 10 | 3 | $`O(a^2)`$ | `4 / 35` | Poly $`O(D^4)`$ | No | 1 | $`\mathbb{Z}`$ |
| 23 | $`D_5`$ | 5 | 40 | 3 | $`O(a^2)`$ | `1 / 560` | Poly $`O(D^4)`$ | No | 1 | $`\mathbb{Z}`$ |
| 24 | $`E_8`$ | 8 | 240 | 7 | $`O(a^6)`$ | 0 | Poly $`O(D^7)`$ | No | 1 | $`\mathbb{Z}[1/2]`$ |

## Four-Dimensional Selection and Competitor Trade-Offs

Filtering the twenty-five substrates by their computed numeric invariants ($`d = 4`$, $`E_3 = E_4 = E_5 = 0`$, $`\lambda > 1`$, flat 3D horospherical cusps, and algebraic Coxeter ring degree $`\le 2`$) selects $`\{3,4,3,4\}`$ uniquely in `test/verify/hyperbolic-systole-and-substrates.ts`.

Ablating individual criteria shows that every constraint is active and exposes where competing substrates outperform $`\{3,4,3,4\}`$ when one requirement is dropped.

1. Dropping the flat 3D horosphere requirement admits **four** four-dimensional hyperbolic honeycombs: $`\{3,4,3,4\}`$ alongside the three compact 120-cell honeycombs $`\{5,3,3,3\}`$, $`\{5,3,3,4\}`$, and $`\{5,3,3,5\}`$. All three compact 120-cell honeycombs surpass $`\{3,4,3,4\}`$ in single-shell isotropy ($`t = 11`$, $`O(a^{10})`$ vs $`t = 5`$, $`O(a^4)`$) and eliminate the $`4 p^2`$ cusp ceiling on qLDPC distance ($`\{5,3,3,4\}`$ also reaches bulk shell growth $`\lambda = 112.76`$), at the cost of 120 ports per cell and zero flat three-dimensional Euclidean horospheres.
2. Dropping both exponential shell growth and flat 3D cusps in 4D admits **five** substrates ($`D_4`$ alongside the four hyperbolic honeycombs above). Flat $`D_4`$ matches $`\{3,4,3,4\}`$ on local $`O(a^4)`$ isotropy and 24-port symmetry while providing exact global Fourier momentum bands, yet its amenable $`O(D^3)`$ boundary traps entropy inside any closed finite patch.
3. Dropping dimension $`d = 4`$ and exponential growth highlights eight-dimensional $`E_8`$. Its 240-root Gosset shell achieves spherical 7-design $`O(a^6)`$ isotropy over $`\mathbb{Z}[1/2]`$, outperforming $`D_4`$ in flat-space isotropy while remaining amenable and eight-dimensional.

## Formal Proofs and Negative-Control Verification

Four public headline theorems are proved in `code/proof/Vibe/HyperbolicSystoleAndSubstrates.lean` (while the static lookup-table selection check and naked-rational Euler/Steinberg check are demoted to private helpers):

1. `thm_hss_so5_order_cusp_count_and_alpha_one_fifth` proves exact $`|\mathrm{SO}(5, \mathbb{F}_p)|`$, $`|\Omega(5, \mathbb{F}_p)|`$, cusp identity $`8 p^3 c(p) = 24 N(p)`$, the universal sandwich $`640 p^{10} \le 729 N(p) < 729 p^{10}`$, fifth-power $`\alpha_{\mathrm{cusp}} = 1/5`$ bounds, strict $`k_{\mathrm{floor}} / n > 1 / 24`$, and exact values for $`p = 3\text{–}19`$.
2. `thm_hss_cusped_ceiling_vs_compact_polynom_scaling_bridge` proves the real-analytic $`1/5`$ cusp bracket, rules out any cusped polynomial exponent $`\alpha > 1/5`$, proves logarithmic injectivity escape $`(1/5) \ln N - C_0 < 2 \ln p - C_0`$, and proves that cusp-free $`\alpha > 1/5`$ families beat the $`N^{7/5}`$ cusped $`k d^2`$ ceiling.
3. `thm_hss_d4_spherical_5design_vs_z4_and_dd_uniqueness` proves exact $`D_4`$ Venkov rank-4 equality (`1152`), $`D_4`$ rank-6 breaking ($`3456 > 2880`$, excess $`1/64`$), $`\mathbb{Z}^4`$ rank-4 breaking ($`16 > 8`$, defect 2), and universal $`D_d`$ uniqueness at $`d = 4`$.
4. `thm_hss_e8_spherical_7design_and_600cell_isotropy_benchmarks` certifies exact $`2 E_8`$ moments against the two representative integer and half-integer reference roots, fixed-axis $`x_0`$ moments of all 120 vertices of the `600-cell` over $`\mathbb{Z}[\sqrt{5}]`$ through $`k = 10`$ (rank-12 excess `1 / 4096`), and full pairwise Venkov rank-4 excesses for $`A_4^*`$ (`5 / 64`) and $`A_3^*`$ (`8 / 135`). Full pairwise Venkov sums across all $`240^2`$ $`E_8`$ pairs and all $`120^2`$ `600-cell` pairs are certified by `test/verify/hyperbolic-systole-and-substrates.ts`.

Running `test/verify/hyperbolic-systole-and-substrates.ts` passes all seven gates (`HS-1` to `HS-7`) across all twenty-five substrates in under 0.3 seconds and 130 MB RSS, killing all six per-equation negative-control mutants (`HS-M1` through `HS-M6`) with zero survivors.
