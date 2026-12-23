# Hurwitz Prime-Norm Quotient Orbits, 25-Coloring Unification, and Scale Hierarchy on 4D $`D_4`$

This technical dossier documents the exact algebraic, geometric, and numerical results for prime-norm Hurwitz blocking quotients $`D_4 / q_p D_4`$, the exact unification of the distance-2 25-coloring with norm-5 inclined blocking, multiscale renormalization-group (RG) isotropy across `p in {5, 7, 11, 13}`, conflict-free parallel schedules, and $`2T`$-symmetric finite-quotient codes. All results separate elementary modular divisibility from genuine 4D geometric blocking utility without numerology.

## 1. Exact Unification of Distance-2 25-Coloring and Norm-5 Hurwitz Blocking

Earlier modules established two seemingly independent facts on the 4D $`D_4`$ lattice ($`x in Z^4`$ with $`x_0 + x_1 + x_2 + x_3 = 0 mod 2`$):

1. The linear homomorphism $`h(x) = (x_0 + 2 x_1, x_2 + 2 x_3) mod 5`$ defines a global distance-2 proper 25-coloring of $`D_4`$ ($`chi_2(D_4) = 25`$), matching the 25-vertex closed 1-ball clique $`\{0\} U D_{4,\mathrm{roots}}`$.
2. Left multiplication by the norm-5 Hurwitz quaternion $`q_5 = 1 + 2i`$ gives the inclined blocking matrix $`M_{q_5} = \mathrm{diag}([[1, -2], [2, 1]], [[1, -2], [2, 1]])`$ with $`M_{q_5}^T M_{q_5} = 5 I_4`$, $`\det(M_{q_5}) = 25`$, exact $`D_4`$ parity preservation, and an infinite-order irrational $`\mathrm{SO}(4)`$ rotation angle `arccos(1 / sqrt(5))`.

Theorem 1 (`thm_hpod_ker_25_coloring_eq_norm5_hurwitz_blocking`) proves that these two structures are literally two descriptions of the exact same quotient:

- For every $`x in D_4`$, $`M_{q_5} x in D_4`$ and $`h(M_{q_5} x) = (0, 0)`$.
- Conversely, for every $`x in D_4`$, $`h(x) = (0, 0)`$ holds if and only if there exists $`y in D_4`$ with $`M_{q_5} y = x`$, explicitly $`y = (a, x_1 - 2a, c, x_3 - 2c)`$ where $`x_0 + 2 x_1 = 5a`$ and $`x_2 + 2 x_3 = 5c`$. Hence $`ker(h) = M_{q_5} D_4`$.
- The 25-element closed 1-ball $`\{0\} U D_{4,\mathrm{roots}}`$ maps bijectively onto `ZMod 5 x ZMod 5` under $`h`$, establishing $`D_4 / M_{q_5} D_4 = F_5^2`$.

In the Rust verification harness (`hurwitz-prime-orbit-blocking-rust`), exact lattice-box checks across all 3,281 $`D_4`$ points in $`[-4, 4]^4`$ confirm zero discrepancies between $`h(x) = (0, 0)`$ and HNF membership in $`M_{q_5} D_4`$.

## 2. Hurwitz Unit Difference Norms and the Bezout Free-Action Theorem

The 24 Hurwitz units $`2T = \{+-1, +-i, +-j, +-k, (+-1 +- i +- j +- k)/2\}`$ act on $`H`$ and on the two-sided prime ideal $`D_4 = (1 + i) H`$ by right multiplication, which commutes with left multiplication by any `q in H`. Theorem 2 (`thm_hpod_hurwitz_unit_difference_norms_and_free_action`) establishes the exact mechanism behind free $`2T`$-orbit decompositions:

- Exhaustive enumeration of all 23 non-identity units `u in 2T \ {1}` yields the exact difference-norm census $`N(u - 1) in \{1, 2, 3, 4\}`$:
  - $`N(u - 1) = 1`$: 8 units (`(1 +- i +- j +- k)/2`)
  - $`N(u - 1) = 2`$: 6 units (`+-i, +-j, +-k`)
  - $`N(u - 1) = 3`$: 8 units (`(-1 +- i +- j +- k)/2`)
  - $`N(u - 1) = 4`$: 1 unit ($`-1`$)
- Every prime divisor of $`N(u - 1)`$ lies in $`\{2, 3\}`$. Therefore, for any Hurwitz integer $`q`$ with $`gcd(N(q), 6) = 1`$, if $`x u - x = x (u - 1) in q D_4`$ for some `u in 2T \ {1}`, then multiplying on the right by `conj(u - 1)` gives $`N(u - 1) * x in q D_4`$, while $`N(q) * x = q (conj(q) x) in q D_4`$. By Bezout's identity for $`gcd(N(q), N(u - 1)) = 1`$, $`x in q D_4`$.
- Consequently, right multiplication by $`2T`$ acts strictly freely on `(H / q H) \ {0}` and on $`(D_4 / q D_4) \ \{0\}`$ whenever $`gcd(N(q), 6) = 1`$.

## 3. Orbit Decomposition Across Primes, Composites, and Non-Free Controls

Theorem 3 (`thm_hpod_prime_square_orbit_decomposition_and_p5_uniqueness`) and Study 1 verify exact coset/orbit decompositions using column Hermite Normal Form in the $`D_4`$ lattice basis:

| Label | Type | Quaternion $`q`$ | Norm $`m`$ | `gcd(m, 6)` | $`\vert D_4 / q D_4\vert`$ | Free $`2T`$ Orbits | Orbit Sizes | Max Stabilizer |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- | ---: |
| $`p = 2`$ | Negative control | $`(1, 1, 0, 0)`$ | 2 | 2 | 4 | non-free | $`\{3: 1\}`$ | 8 |
| $`p = 3`$ | Negative control | $`(1, 1, 1, 0)`$ | 3 | 3 | 9 | non-free | $`\{8: 1\}`$ | 3 |
| $`p = 5`$ | Prime (unique single-orbit) | $`(1, 2, 0, 0)`$ | 5 | 1 | 25 | 1 | $`\{24: 1\}`$ | 1 |
| $`p = 7`$ | Prime | $`(1, 1, 1, 2)`$ | 7 | 1 | 49 | 2 | $`\{24: 2\}`$ | 1 |
| $`p = 11`$ | Prime | $`(1, 1, 3, 0)`$ | 11 | 1 | 121 | 5 | $`\{24: 5\}`$ | 1 |
| $`p = 13`$ | Prime | $`(2, 3, 0, 0)`$ | 13 | 1 | 169 | 7 | $`\{24: 7\}`$ | 1 |
| $`p = 17`$ | Prime | $`(1, 4, 0, 0)`$ | 17 | 1 | 289 | 12 | $`\{24: 12\}`$ | 1 |
| $`p = 19`$ | Prime | $`(1, 1, 1, 4)`$ | 19 | 1 | 361 | 15 | $`\{24: 15\}`$ | 1 |
| $`p = 23`$ | Prime | $`(1, 2, 3, 3)`$ | 23 | 1 | 529 | 22 | $`\{24: 22\}`$ | 1 |
| $`m = 25`$ | Composite ($`gcd = 1`$) | `(-3, 4, 0, 0)` | 25 | 1 | 625 | 26 | $`\{24: 26\}`$ | 1 |
| $`m = 35`$ | Composite ($`gcd = 1`$) | $`(1, 3, 3, 4)`$ | 35 | 1 | 1225 | 51 | $`\{24: 51\}`$ | 1 |

Key structural takeaways:

- $`p = 5`$ is the unique prime ($`p^2 = 1 + 24 * 1`$) whose nonzero quotient forms a single transitive free $`2T`$ orbit.
- At $`p = 2`$ and $`p = 3`$, freeness genuinely fails with explicit Lean-proved nonzero fixed-point witnesses: $`1 + j in D_4 \ q_2 D_4`$ fixed by $`u = i`$ (norm-2 difference, stabilizer order 8) and $`2 in D_4 \ q_3 D_4`$ fixed by $`u_3 = (-1 - i + j - k)/2`$ (norm-3 difference, stabilizer order 3).
- Composite controls $`m = 25`$ (26 free orbits) and $`m = 35`$ (51 free orbits) have the exact same strictly free $`2T`$ action. Thus $`24 | (m^2 - 1)`$ and free $`2T`$ orbits are governed by $`gcd(m, 6) = 1`$, not by primality.

## 4. Prime-Scale Blocking Hierarchy and Multiscale RG Isotropy (`p in {5, 7, 11, 13, 17}`)

Theorem 4 (`thm_hpod_prime_scale_hierarchy_irrational_rotations`) constructs explicit blocking matrices $`L_{q_p}`$ for `p in {5, 7, 11, 13, 17}` and proves via an exact mod-$`p`$ power recurrence ($`c_n = a d_n mod p`$, $`d_{n+1} = 4 a^2 d_n mod p`$) that every normalized $`\mathrm{SO}(4)`$ rotation $`R_p = (1 / sqrt(p)) L_{q_p}`$ has strictly infinite order ($`R_p^k \neq I_4`$ for all $`k \ge 1`$), with $`\cos(2 theta_p) in \{-3/5, -5/7, -9/11, -5/13, -15/17\}`$ outside the Niven rational-angle set $`\{-1, -1/2, 0, 1/2, 1\}`$.

Study 2 constructs exact Voronoi minimum-norm fundamental-domain blocks $`B_p`$ on $`D_4 / q_p D_4`$ for `p in {5, 7, 11, 13}` and compares coarse-Laplacian isotropy and Brillouin-zone (BZ) aliasing against hypercubic $`Z^4`$ blocking ($`L = 2, 3, 4`$). Because $`L_{q_p} = sqrt(p) R_p`$ rotates $`D_4`$ by $`R_p in \mathrm{SO}(4)`$, every $`D_4`$ probe direction is rotated by $`R_p`$ so both $`D_4`$ and $`Z^4`$ are evaluated symmetrically on their exact lattice symmetry extrema across all 10 unit probe directions:

| Lattice / Scale | Block Size | Voronoi Shell Histogram ($`\vert x\vert ^2: count`$) | Tie Cosets | BZ Alias Max ($`\vert k_c\vert =0.25`$) | Coarse Anisotropy ($`\vert k_c\vert =0.50`$) |
| --- | ---: | --- | ---: | ---: | ---: |
| $`D_4`$, $`p = 5`$ (`sqrt(5)`) | 25 | $`\{0: 1, 2: 24\}`$ | 0 | $`3.263 \times 10^{-2}`$ | $`8.726 \times 10^{-5}`$ |
| $`D_4`$, $`p = 7`$ (`sqrt(7)`) | 49 | $`\{0: 1, 2: 24, 4: 24\}`$ | 0 | $`2.860 \times 10^{-2}`$ | $`8.726 \times 10^{-5}`$ |
| $`D_4`$, $`p = 11`$ (`sqrt(11)`) | 121 | $`\{0: 1, 2: 24, 4: 24, 6: 72\}`$ | 24 | $`2.540 \times 10^{-2}`$ | $`8.726 \times 10^{-5}`$ |
| $`D_4`$, $`p = 13`$ (`sqrt(13)`) | 169 | $`\{0: 1, 2: 24, 4: 24, 6: 96, 8: 24\}`$ | 0 | $`2.847 \times 10^{-2}`$ | $`8.726 \times 10^{-5}`$ |
| $`Z^4`$, $`L = 2`$ | 16 | hypercube $`2^4`$ | - | $`6.246 \times 10^{-2}`$ | $`1.564 \times 10^{-2}`$ |
| $`Z^4`$, $`L = 3`$ | 81 | hypercube $`3^4`$ | - | $`4.921 \times 10^{-2}`$ | $`1.564 \times 10^{-2}`$ |
| $`Z^4`$, $`L = 4`$ | 256 | hypercube $`4^4`$ | - | $`4.552 \times 10^{-2}`$ | $`1.564 \times 10^{-2}`$ |

Findings from Study 2:

- Every Voronoi minimum-norm shell across `p in {5, 7, 11, 13}` is strictly $`2T`$-invariant. At $`p = 5, 7, 13`$, all Voronoi representatives are strictly unique (0 tie cosets). At $`p = 11`$, 24 boundary cosets at $`|x|^2 = 6`$ exhibit exact multi-vector ties, handled by symmetric equal-weight Voronoi quadrature.
- Under $`R_p`$-aligned symmetry probes, coarse $`D_4`$ anisotropy is strictly isometric across all primes ($`5.432 \times 10^{-6}`$ at $`|k_c| = 0.25`$, $`8.726 \times 10^{-5}`$ at $`|k_c| = 0.50`$, $`1.418 \times 10^{-3}`$ at $`|k_c| = 1.00`$), suppressing rotational anisotropy relative to $`Z^4`$ by `719.3x` at $`|k_c| = 0.25`$, `179.3x` at $`|k_c| = 0.50`$, and `44.3x` at $`|k_c| = 1.00`$ because $`D_4`$ eliminates $`O(a^2)`$ anisotropy and leaves only $`O(a^4)`$.
- At fixed fine momentum, coarse UV dispersion error scales monotonically with $`p`$, making $`p = 5`$ ($`sqrt(5) = 2.236`$) the tightest-resolution prime blocking step.

## 5. Conflict-Free Parallel Schedules and $`2T`$-Symmetric Quotient Codes

Study 3 verifies parallel update schedules and $`2T`$-equivariant classical/quantum codes on $`D_4 / q_p D_4`$:

- **Distance-2 Conflict-Free Schedules**: Since every nonzero vector in $`q_p D_4`$ has squared norm $`\ge 2p`$ while any sum of two $`D_4`$ roots $`r_1 + r_2 \neq 0`$ has squared norm $`\le 8`$, every $`p \ge 5`$ yields a zero-collision distance-2 schedule ($`p = 5, 7, 11, 13`$ all show 0 distance-1 and 0 distance-2 collisions). Both $`p = 2`$ (168 distance-2 collisions) and $`p = 3`$ (48 distance-2 collisions) fail. Thus $`p = 5`$ achieves the sharp minimum of 25 colors (1 center plus 24 neighbors).
- **$`2T`$-Symmetric Quotient Codes**: For all `p in {5, 7, 11, 13}`, both the 24-regular Cayley adjacency operator $`A_p`$ on $`D_4 / q_p D_4`$ and the $`m_p x (p^2 - 1)`$ $`2T`$-orbit indicator matrix `H_orb` commute with all 24 right-$`2T`$ permutations to exact 0.0 residual ($`< 1 \times 10^{-15}`$). Because every free orbit has size 24 (divisible by both 2 and 3), $`H_{\mathrm{orb}} H_{\mathrm{orb}}^T = 0`$ over both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$, producing self-orthogonal CSS codes $`[[24, 22, 2]]`$ ($`p = 5`$), $`[[48, 44, 2]]`$ ($`p = 7`$), $`[[120, 110, 2]]`$ ($`p = 11`$), and $`[[168, 154, 2]]`$ ($`p = 13`$) of rate $`11/12`$.
- **Candid Code-Scaling Assessment**: These flat-quotient $`2T`$-orbit CSS codes have algorithmically verified exact constant distance $`d = 2`$ (every column has weight 1 so $`d \ge 2`$, while any two sites inside one size-24 orbit form a verified weight-2 codeword in $`ker(H_{\mathrm{orb}}) \ row(H_{\mathrm{orb}})`$ over both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$) and do **not** provide asymptotically growing qLDPC distance $`d = Omega(n^{alpha})`$. Similarly, the Cayley matrices $`A_p`$ have $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$ ranks of 24 and 24 out of 25 ($`p = 5`$), 24 and 24 out of 49 ($`p = 7`$), 120 and 120 out of 121 ($`p = 11`$), and 72 over $`\mathrm{GF}(2)`$ vs 168 over $`\mathrm{GF}(3)`$ out of 169 ($`p = 13`$), and are not self-orthogonal over $`\mathrm{GF}(2)`$ or $`\mathrm{GF}(3)`$. Their genuine engineering value lies in finite conflict-free schedules and $`2T`$-equivariant flat-lattice testbeds, whereas growing-distance qLDPC codes require curved hyperbolic $`\{3,4,3,4\}`$ congruence quotients.

## 6. Anti-Numerology Scope and Candid Open Boundaries

Theorem 5 (`thm_hpod_anti_numerology_scope_and_hyperbolic_boundary`) formalizes two strict epistemic guardrails:

1. **Zero Numerology**: The congruence $`24 | (m^2 - 1)`$ is elementary arithmetic for every integer coprime to 6 ($`m = 25, 35, 49, 55, 65, 77`$ all satisfy it with quotients $`26, 51, 100, 126, 176, 247`$), and composites $`m = 25, 35`$ admit the exact same strictly free $`2T`$ action. Divisibility by 24 alone does not force a 24-cell universe. The concrete geometric payoff of $`D_4`$ Hurwitz blocking is specific and measurable: unification of the optimal 25-coloring with norm-5 inclined blocking, infinite-order irrational $`\mathrm{SO}(4)`$ frame rotation, and `179.3x` coarse-Laplacian $`O(a^4)`$ isotropy suppression over $`Z^4`$ at $`|k_c| = 0.50`$ (`719.3x` at $`|k_c| = 0.25`$).
2. **Open Hyperbolic Boundary (Tier C)**: All prime-norm Hurwitz blocking theorems proved here live on flat Euclidean $`D_4`$, where block volume scales polynomially as $`p^2`$ ($`25, 49, 121, 169`$). On the curved 4D $`\{3,4,3,4\}`$ hyperbolic honeycomb, outward shells grow exponentially ($`\ge 18^D`$, already exceeding $`p^2`$ at $`D = 2`$ for $`p \le 17`$). Lifting flat $`D_4`$ Hurwitz prime-norm blocking to curved $`\{3,4,3,4\}`$ remains candidly open.
