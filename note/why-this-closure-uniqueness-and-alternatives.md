# Why This Closure Survives

*A technical survey of all algebraic closure mechanisms, the elimination sieve isolating the 4D honeycomb $`\{3, 4, 3, 4\}`$, and the exact alternatives that survive if any single requirement is dropped.*

> **Scope.** This technical guide complements [space-as-closure-time-as-iteration.md](space-as-closure-time-as-iteration.md), [dimensional-ceilings-of-the-reflection-ladder.md](dimensional-ceilings-of-the-reflection-ladder.md), and [transformation-chain-from-experience-to-ceilings.md](transformation-chain-from-experience-to-ceilings.md). It answers the selection question directly: out of every conceivable group, reflection system, symmetry, and non-group closure in mathematics, why does the model land on the right-angled 24-cell Coxeter group $`W_{24}`$ tiling $`\{3, 4, 3, 4\}`$, what is proved uniquely versus chosen by modeling principles, and what concrete alternatives survive when any principle is relaxed?

---

## 1. The Direct Answer

Nothing in pure logic forces the 4D honeycomb $`\{3, 4, 3, 4\}`$ from bare experience alone with zero structural principles. Mathematics contains infinitely many algebraic closures across magmas, semigroups, loops, groupoids, abelian grids, free trees, right-angled Artin groups, finite simple groups, irregular polyhedra, and finite-block wraparound quotients.

What actually holds is sharper and strictly verifiable:

1. **Seven minimal structural principles eliminate every other regular closure in mathematics.** Requiring global reversibility, free uniform composition with finite local degree, associativity, two-sided mirror generators with pairwise-only local rules, non-amenable exponential bulk growth with closed 2-faces, finite regular building blocks whose walls act freely on cells, flat 3D Euclidean boundary sheets, and universal openness collapses all regular closures in mathematics to **one unique object**: $`\{3, 4, 3, 4\}`$.
2. **Even dropping regularity inside entirely ideal right-angled 4D polyhedra preserves uniqueness.** Among **all** *entirely ideal* (all vertices on the boundary at infinity, zero finite vertices) right-angled hyperbolic 4-polytopes, regular or arbitrarily irregular, the ideal 24-cell uniquely minimizes both hyperbolic volume and wall count ([Kolpakov, arXiv:1211.2944](https://arxiv.org/abs/1211.2944)). Allowing mixed finite and ideal vertices admits smaller right-angled cells such as the 10-facet orthant $`P^4`$ (Section 5).
3. **Four independent branches of mathematics converge on the exact same structure.** Regular honeycomb classification, entirely ideal right-angled extremality, local division-algebra plus isotropy constraints, and the exceptional $`D_4 \to E_8 \to E_{10}`$ unification ladder all single out the 24-cell honeycomb from separate starting points.

```mermaid
flowchart TD
    A["All possible relational closures (magmas, graphs, categories, loops, groups)"]
    B["Global reversibility, unrestricted uniform moves, associativity, finite degree → Finitely generated groups"]
    C["Two-sided binary reversals and pairwise-only local rules → Coxeter groups"]
    D["Non-amenable open bulk and closed 2-faces → Hyperbolic Coxeter groups (no spheres, flat grids, or trees)"]
    E["Regular paracompact S/E honeycombs (6 total in n ≥ 3)"]
    F["Coxeter cell walls and flat 3D boundary → Unique {3,4,3,4}"]
    G["Drop regularity (keep entirely ideal right-angled 4D) → Ideal 24-cell uniquely minimizes volume and walls"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    D --> G
```

---

## 2. Every Possible Way to Build a Closure

Before asking why one Coxeter reflection group is selected, scan all major classes of algebraic and combinatorial closures in mathematics. Each class below generates relational structure from elementary operations, and each fails a concrete structural requirement.

### Beyond Groups

1. **Non-cancellative and one-way monoids.** Magmas, semigroups, and monoids without global inverses fail reversibility in two distinct ways. Non-cancellative monoids (such as transformation monoids $`T_n`$) allow distinct histories to merge ($`a c = b c`$ with $`a \neq b`$), erasing distinctions outright. Cancellative non-invertible monoids (such as the free monoid $`S^*`$ of words or additive $`\mathbb{N}`$) never merge histories, yet allow only one-way non-surjective steps with no global inverse $`c^{-1}`$.
2. **Categories, groupoids, and non-free homogeneous spaces.** In a general groupoid, arrows are invertible yet composition is only *partial* (different sites can have different available moves). Note that having identical local degree or isomorphic neighborhoods at every site is not enough by itself to force a group: connected multi-object groupoids, vertex-transitive non-Cayley graphs (such as the Petersen graph), and homogeneous spaces $`G / H`$ with nontrivial point stabilizer $`H`$ all look identical at every vertex. Isolating a single-object groupoid (a **group**) specifically requires **unrestricted total composition of globally labeled moves** (equivalently, a free, simply transitive action on spatial blocks with trivial point stabilizer).
3. **Quasigroups and loops (non-associative reversible closures).** Inverse-property loops such as discrete Moufang loops (for example, the 16 signed basis octonions $`\{\pm 1, \pm e_1, \dots, \pm e_7\}`$ or the 240 integral Cayley octonion units) preserve two-sided inverses at every site while dropping associativity ($`(a b) c \neq a (b c)`$). Sequential right stepping $`((e s_1) s_2) s_3`$ still lands on a definite element via the right-multiplication group, yet non-associativity destroys parenthesization-independent internal composition and breaks left-translation symmetry ($`h (x s) \neq (h x) s`$) of the right-Cayley graph and word distance.

Requiring **global two-sided reversibility**, **unrestricted total uniform composition with finite local degree**, and **associativity** eliminates every non-group closure and isolates **finitely generated groups**.

### Inside All Finitely Generated Groups

Partition every finitely generated group $`G = \langle S \rangle`$ by the orders of its elementary generators:

1. **Infinite-order directed generators ($`t_i \neq t_i^{-1}`$).** This broad family includes:
   - **Abelian translation lattices ($`\mathbb{Z}^n`$):** pairwise commuting directed steps ($`t_i t_j = t_j t_i`$). They require an external directed orientation ($`+x`$ versus $`-x`$), grow only polynomially ($`O(R^{n-1})`$, meaning they are **amenable** with zero exponential bulk sink), and carry no distinct lower-dimensional flat horosphere boundary.
   - **Nilpotent, solvable, and semidirect-product groups** (such as the discrete Heisenberg group $`H_3(\mathbb{Z})`$ or crystallographic space groups $`\mathbb{Z}^n \rtimes H`$): either amenable (polynomial or solvable growth without hyperbolic bulk geometry) or asymmetric directed compositions rather than unoriented two-sided mirrors.
   - **Free groups ($`F_k`$):** exponential growth with **zero closed loops**, making their Cayley graphs topologically 1D trees with zero 2-faces (plaquettes), zero gauge curvature or Wilson loops, and zero 3D boundary sheets.
   - **Right-angled Artin groups (RAAGs):** directed analogues of right-angled Coxeter groups with commuting relations $`t_i t_j = t_j t_i`$ and infinite-order generators ($`t_i \neq t_i^{-1}`$). RAAGs achieve both closed square 2-faces and exponential growth, yet replace unoriented mirror reversals with directed arrows and (outside $`\mathbb{Z}^n`$) act on CAT(0) cube complexes rather than hyperbolic honeycombs with flat 3D horospheres.
   - **Torsion-free hyperbolic manifold and rotation groups** (such as surface groups $`\pi_1(\Sigma_g)`$, orientation-preserving rotation subgroups $`W^+`$, or non-reflection hyperbolic 4-manifold lattices): generated by directed hyperbolic translations or rotations rather than unoriented mirror reflections.
2. **Higher-order torsion ($`s_i^p = 1`$, $`p \ge 3`$) and mixed-order generators.** This covers complex reflection groups and mixed free products such as $`\mathrm{PSL}(2, \mathbb{Z}) \cong C_2 * C_3`$. Any generator of order $`p \ge 3`$ creates a directed cycle with $`p - 1 \ge 2`$ non-identity powers ($`s_i \neq s_i^{-1}`$), departing from two-sided binary contrast ($`p = 2`$).
3. **Order-2 involution-generated groups ($`s_i^2 = 1`$ for every $`s_i \in S`$).** Every generator is a two-sided reversal. This class splits into three sub-families:
   - **Non-Coxeter involution groups:** finite simple groups like $`A_n`$ ($`n \ge 5`$), finite quotients of hyperbolic reflection groups, or infinite non-amenable groups formed by imposing extra 3-generator or higher-word relations (such as $`(s_1 s_2 s_3)^2 = 1`$ or $`A_5 * C_2`$). All require extra arbitrary relations beyond pairwise bounce orders $`m_{ij}`$.
   - **Degenerate universal free products ($`C_2^{*k}`$):** the boundary Coxeter case where **zero** finite pairwise relations hold ($`m_{ij} = \infty`$ for all $`i \neq j`$). Like $`F_k`$, this builds a loopless 1D tree with zero 2-faces or curvature.
   - **Nontrivial Coxeter groups:** universal involution closures governed strictly by pairwise bounce orders $`(s_i s_j)^{m_{ij}} = 1`$ with at least one finite pair ($`m_{ij} < \infty`$) generating closed local loops.

### Why Coxeter Groups Specifically

Among all involution-generated groups ($`s_i^2 = 1`$), a **Coxeter group**

$$
W = \langle s_1, \dots, s_k \mid s_i^2 = 1,\quad (s_i s_j)^{m_{ij}} = 1 \text{ for } i \neq j \rangle
$$

is uniquely characterized as the **universal (freest) closure determined purely by pairwise local relations** $`m_{ij} \in \{2, 3, \dots, \infty\}`$, imposing **zero** arbitrary 3-generator, 4-generator, or global wraparound relations. By Tits's theorem, every Coxeter group automatically carries a faithful linear representation as a discrete reflection group on $`\mathbb{R}^{|S|}`$.

### Non-Algebraic and Stochastic Substrates

Not every discrete model of space uses algebraic closure. **Poisson causal sets** sprinkle points randomly into continuous Minkowski spacetime, **dynamical triangulations** sum over ensembles of glued simplices, and **loop quantum gravity spin foams** sum over abstract labeled 2-complexes. Poisson causal sets carry one major genuine advantage over any fixed-clock lattice: random sprinkling preserves continuous Lorentz boost invariance statistically (no preferred rest frame). Their trade-off is equally sharp: they require an external continuous manifold plus a stochastic sprinkling process rather than deterministic algebraic closure from finite rules, and every event has **infinite** nearest-neighbor degree in Minkowski space.

| Closure Class | Example | Reversibility & Uniformity | Closed 2-Faces | Exponential Bulk Sink | Deterministic From Finite Rules | What Eliminates It |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Non-cancellative / one-way monoids | $`T_n`$, free monoid $`S^*`$ | No (merges or lacks inverses) | Varies | Varies | Yes | Fails global bijective invertibility |
| Groupoids and non-free spaces | Heterogeneous graph, $`G/H`$ | Partial or nontrivial stabilizer | Varies | Varies | Yes | Fails unrestricted total uniform composition |
| Non-associative IP loops | 16 signed octonions | Yes (non-associative) | Yes | No (finite) or varies | Yes | Breaks parenthesization invariance and left-translation symmetry |
| Directed infinite-order groups | $`\mathbb{Z}^n`$, $`H_3(\mathbb{Z})`$, RAAGs, $`W^+`$ | Yes (directed arrows) | Yes | Only non-amenable | Yes | Oriented steps ($`t_i \neq t_i^{-1}`$), no unoriented mirror base |
| Free groups and trees | $`F_k`$, $`C_2^{*k}`$ | Yes | **No (0 loops)** | Yes | Yes | Topologically 1D (no plaquettes, curvature, or 3D sheets) |
| Higher or mixed torsion | Complex reflections, $`\mathrm{PSL}(2,\mathbb{Z})`$ | Yes (cyclic bias) | Yes | Varies | Yes | Not two-sided binary reversal ($`p \ge 3`$) |
| Non-Coxeter involutions | $`A_5`$, $`A_5 * C_2`$, quotients | Yes | Yes | Varies (finite or open) | Yes | Imposes extra arbitrary higher-order or global relations |
| Stochastic causal sets | Minkowski sprinkling | Directed poset (statistically Lorentz-invariant) | None (partial order, no plaquettes) | No | **No (random)** | Requires external continuum, randomness, and infinite degree |
| **Nontrivial Coxeter groups** | **Hyperbolic $`W`$** | **Yes** | **Yes** | **Yes (hyperbolic)** | **Yes** | **Unique universal pairwise involution closures with 2-faces** |

---

## 3. Inside All Coxeter Groups

Irreducible Coxeter groups split into three algebraic regimes by their symmetric Coxeter cosine matrix $`M_{ij} = -\cos(\pi / m_{ij})`$ (setting $`M_{ij} = -1`$ when $`m_{ij} = \infty`$):

1. **Finite (spherical) Coxeter groups** ($`M`$ positive definite: $`A_n, B_n, D_n, E_6, E_7, E_8, F_4, H_3, H_4, I_2(m)`$). Finite size tiling a positively curved sphere $`S^{n-1}`$. Reversible waves on a finite sphere undergo Poincaré recurrence with zero unbounded sink.
2. **Affine (Euclidean) Coxeter groups** ($`M`$ positive semidefinite of nullity 1: $`\tilde{A}_n \dots \tilde{G}_2`$, including flat 3D $`\{4, 3, 4\}`$ and flat 4D $`D_4`$ tilings $`\{3, 3, 4, 3\}`$ and $`\{3, 4, 3, 3\}`$). Infinite, yet **amenable**: shell counts grow polynomially ($`O(R^{n-1})`$), leaving zero exponential bulk wake drain and no distinct lower-dimensional flat horosphere boundary.
3. **Indefinite Coxeter groups** ($`M`$ has at least one negative eigenvalue). Inside the indefinite regime, geometric realization in hyperbolic space $`\mathcal{H}^n`$ is governed not by $`M`$ alone (which sets every $`m_{ij} = \infty`$ entry to $`-1`$ rather than $`-\cosh d_{ij} < -1`$), but by the **geometric wall-normal Gram matrix $`G_{ij} = \langle r_i, r_j \rangle`$ in $`\mathbb{R}^{n, 1}`$**, which has rank $`n + 1`$ and Lorentzian signature $`(n, 1)`$ (plus $`N - n - 1`$ zero eigenvalues for an $`N`$-wall polyhedron). Only for simplicial rank-($`n + 1`$) groups such as the 5-mirror simplex $`[3, 4, 3, 4]`$ does $`G`$ coincide with $`M`$, and even there finite hyperbolic volume additionally requires every proper principal submatrix to be positive definite or semidefinite (hyperideal simplices like $`\{7, 3, 3\}`$ also have signature $`(3, 1)`$ yet infinite volume). For the 24-wall right-angled subgroup $`W_{24}`$ (index 1,152 inside $`[3, 4, 3, 4] = W_{24} \rtimes W(F_4)`$), $`M`$ has signature $`(13, 3, 8)`$, while its geometric wall-normal matrix $`G`$ has exact Lorentzian eigenvalues $`\{-24,\; 0^{(\times 19)},\; 12^{(\times 4)}\}`$ of signature $`(4, 1, 19)`$.

Indefinite Coxeter groups divide into two sharply distinct classes:

- **Wild or hyperideal indefinite groups.** Chambers tear open past the boundary at infinity into infinite hyperbolic volume, or act on CAT(0) complexes with connected fractal limit sets with holes (or higher-rank flat CAT(0) boundaries) rather than tiling hyperbolic space with smooth flat 3D Euclidean slices.
- **Finite-volume hyperbolic Coxeter groups.** These are **non-amenable** (strict exponential shell growth $`c_n \sim \lambda^n`$, $`\lambda > 1`$) and tile $`\mathcal{H}^n`$ with finite covolume:
  - **Compact hyperbolic tilings** have all vertices strictly inside $`\mathcal{H}^n`$, so every vertex figure is a **curved finite sphere** and zero flat Euclidean horospheres exist.
  - **Paracompact (cusped) hyperbolic tilings** have ideal vertices on $`\partial \mathcal{H}^n`$, where every tangent horosphere carries an **exact flat $`(n - 1)`$-dimensional Euclidean metric**.

To obtain both an exponential hyperbolic bulk sink and flat Euclidean boundary sheets natively from one closure, the Coxeter group must be **paracompact finite-volume hyperbolic**.

---

## 4. Complete 27-Honeycomb Census and the Unique Survivor

Now test **every regular finite-volume hyperbolic honeycomb in all of mathematics** across every dimension $`n \ge 3`$. By Coxeter's classification (1956), verified by exact Gram-matrix eigenvalues across all candidate Schläfli symbols $`\{p_1, \dots, p_n\}`$ (and proved over $`\mathbb{Z}[\sqrt{5}]`$ in 4D in [paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex)), there are **exactly 27** finite-volume regular hyperbolic honeycombs across all dimensions $`n \ge 3`$ combined (9 compact and 18 paracompact, with **zero** in every dimension $`n \ge 6`$):

| Dim $`n`$ | Compact (0 flat horospheres) | Paracompact `S/E` (finite block + flat $`(n-1)`$D cusp) | Paracompact `E/S` or `E/E` (infinite blocks) |
| ---: | :--- | :--- | :--- |
| **3** | 4: $`\{3,5,3\}`$, $`\{4,3,5\}`$, $`\{5,3,4\}`$, $`\{5,3,5\}`$ | 4: $`\{3,3,6\}`$, **`{3,4,4}`**, $`\{4,3,6\}`$, $`\{5,3,6\}`$ (flat **2D** cusps) | 7: $`\{3,6,3\}`$, $`\{4,4,3\}`$, $`\{4,4,4\}`$, $`\{6,3,3\}`$, $`\{6,3,4\}`$, $`\{6,3,5\}`$, $`\{6,3,6\}`$ |
| **4** | 5: $`\{3,3,3,5\}`$, $`\{4,3,3,5\}`$, $`\{5,3,3,3\}`$, $`\{5,3,3,4\}`$, $`\{5,3,3,5\}`$ | **1: `{3,4,3,4}`** (finite 24-cell + flat **3D** cubic cusps $`\{4,3,4\}`$) | 1: $`\{4,3,4,3\}`$ (infinite flat 3D cubic blocks) |
| **5** | **0** | 1: $`\{3,3,3,4,3\}`$ (finite 5-orthoplex + flat **4D** cusps $`\{3,3,4,3\}`$) | 4: $`\{3,3,4,3,3\}`$, $`\{3,4,3,3,3\}`$, $`\{3,4,3,3,4\}`$, $`\{4,3,3,4,3\}`$ |
| **$n \ge 6$** | **0** | **0** | **0** |

Three sharp filters collapse all 27 regular hyperbolic honeycombs down to **one**:

### Finite Building Blocks Eliminate 12 Paracompact Honeycombs

Every `E/S` and `E/E` symbol (such as the 4D dual $`\{4, 3, 4, 3\}`$) uses an **infinite** Euclidean grid as each individual cell. One block touches **infinitely many** neighboring blocks, making finite-degree local updates impossible. Requiring finite blocks (`S/E`) leaves **only 6 regular honeycombs across all dimensions $`n \ge 3`$**: four in 3D, one in 4D ($`\{3, 4, 3, 4\}`$), and one in 5D ($`\{3, 3, 3, 4, 3\}`$).

### Cell-Wall Fundamental-Domain Condition Eliminates 5D $`\{3, 3, 3, 4, 3\}`$

In a regular honeycomb $`\{p_1, \dots, p_n\}`$, the interior dihedral angle between two adjacent walls of a cell around a codimension-2 ridge equals $`2 \pi / p_n`$. For a cell's **own outer walls** to form a hyperbolic Coxeter polyhedron whose reflection group acts freely on the cells (so the cell itself is a strict fundamental domain with trivial stabilizer and every mirror wall stays on cell boundaries without piercing cell interiors), that angle must divide $`\pi`$ ($`2 \pi / p_n = \pi / m`$, forcing the last Schläfli entry $`p_n = 2 m`$ to be **even**).

- In **4D $`\{3, 4, 3, 4\}`$**, $`p_4 = 4`$ is even: adjacent walls meet at $`2 \pi / 4 = \pi / 2`$ (commuting reflections $`R_v R_w = R_w R_v`$, four 24-cells around every triangular ridge). The 24-cell is a strict Coxeter fundamental domain for its 24-wall group $`W_{24}`$, giving an exact bijection between group elements $`g \in W_{24}`$ and 24-cell blocks.
- In **5D $`\{3, 3, 3, 4, 3\}`$**, $`p_5 = 3`$ is **odd**: adjacent wall normals $`n_0 = \frac{1}{2}(1, 1, 1, 1, 1, 1)`$ and $`n_1 = \frac{1}{2}(-1, 1, 1, 1, 1, 1)`$ satisfy $`\langle n_0, n_1 \rangle = +1/2 = -\cos(2 \pi / 3)`$, so three 5-orthoplexes meet at $`120^\circ`$ around each ridge (just like 2D hexagons $`\{6, 3\}`$). Reflecting cell $`C_0`$ across wall $`n_0`$ maps $`C_0`$ onto the neighboring 5-orthoplex $`C_1`$ centered at $`c_1 = R_{n_0}(c_0) = (\frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{3}{2})`$, yet $`\langle c_1, n_1 \rangle = 0`$ shows that extending the adjacent wall mirror $`n_1^\perp`$ past the $`120^\circ`$ ridge slices **straight through the interior and center $`c_1`$ of $`C_1`$** as an internal symmetry plane. Conjugating back produces $`R_{n_0} R_{n_1} R_{n_0} : (x_1, x_2, \dots) \mapsto (-x_1, x_2, \dots)`$, an internal coordinate reflection cutting $`C_0`$ itself in half and generating nontrivial cell stabilizers ($`\supset C_2^5`$). Thus the 5-orthoplex is **not** a Coxeter fundamental domain. Its Coxeter symmetry group $`[3, 3, 3, 4, 3]`$ exists only after subdividing each cell into its 6-mirror fundamental simplex, which is why 5D $`\{3, 3, 3, 4, 3\}`$ serves as an algebraic parent lattice rather than a direct cell-bijective wall-reflection group.

### Commuting Walls and Flat 3D Horospheres Isolate $`\{3, 4, 3, 4\}`$

Across **all dimensions $`n \ge 2`$**, requiring a regular hyperbolic honeycomb with **finite blocks**, **flat Euclidean horospheres**, and **commuting (right-angled, $`p_n = 4`$) Coxeter cell walls** leaves literally two objects in mathematics:

- **2D ($`\mathcal{H}^2`$).** Zero (ideal hyperbolic polygons have cusp angle 0, never $`\pi / 2`$, while right-angled regular $`\{p, 4\}`$ polygons for $`p \ge 5`$ are compact with zero cusps).
- **3D ($`\mathcal{H}^3`$).** One, $`\{3, 4, 4\}`$ (ideal 8-wall octahedron, whose boundary horospheres are flat **2D** square planes $`\{4, 4\}`$).
- **4D ($`\mathcal{H}^4`$).** One, **`{3, 4, 3, 4}`** (ideal 24-wall 24-cell, whose boundary horospheres are flat **3D** Euclidean cubic space $`\{4, 3, 4\}`$).
- **5D and above ($`n \ge 5`$).** Zero.

Moreover, in [paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex) (Theorem 2, Section 2.2), exact evaluation of all 81 bounded 4D symbols over $`\mathbb{Z}[\sqrt{5}]`$ proves an even stronger result: across all integer 4D symbols $`\{p, q, r, s\}`$ ($`p, q, r, s \ge 3`$) **without assuming hyperbolicity, right angles, or cell self-duality beforehand**, requiring simply a **finite regular 4-polytope cell** and a **flat 3D Euclidean vertex figure** ($`\{4, 3, 4\}`$) uniquely locks $`(q, r, s) = (4, 3, 4)`$, and the sole finite regular 4-polytope ending in $`(4, 3)`$ is the 24-cell $`\{3, 4, 3\}`$, forcing $`p = 3`$. Hyperbolic curvature, commuting walls, and **cell self-duality** (the 24-cell itself is self-dual, while the honeycomb $`\{3, 4, 3, 4\}`$ has dual $`\{4, 3, 4, 3\}`$) all drop out automatically.

---

## 5. Dropping Regularity and Other Relaxations

A complete technical account must show **every alternative that survives** when any assumption above is relaxed.

### Dropping Regularity Inside Right-Angled Hyperbolic 4-Polytopes

Two distinct classes exist when regularity is dropped:

- **Entirely ideal right-angled 4-polytopes (all vertices on $`\partial \mathcal{H}^4`$, zero finite vertices).** Infinitely many irregular examples exist: gluing two ideal 24-cells along one shared octahedral facet merges the 8 adjacent right-angled walls pairwise at angle $`\pi / 2 + \pi / 2 = \pi`$, yielding a 38-facet ideal right-angled 4-polytope ($`24 + 24 - 2 - 8 = 38`$, face vector $`(42, 168, 164, 38)`$), gluing a third along an unmerged facet yields 52 facets, and repeating gives $`24, 38, 52, 66, \dots`$ facets. Yet **Kolpakov (2012, [arXiv:1211.2944](https://arxiv.org/abs/1211.2944)) proved that among ALL entirely ideal right-angled hyperbolic 4-polytopes (regular or arbitrarily irregular), the ideal 24-cell uniquely achieves both minimum hyperbolic volume and minimum facet count (24 walls).** Furthermore, entirely ideal right-angled hyperbolic polytopes exist only in dimensions $`n \le 4`$ (Kolpakov 2012).
- **Mixed finite-and-ideal (semi-ideal) right-angled 4-polytopes.** If finite interior vertices are permitted alongside ideal cusps, the ideal 24-cell is **no longer minimal**. Taking the positive orthant of the ideal 24-cell itself gives the right-angled semi-ideal 4-polytope $`P^4 = \{x_i \ge 0,\; x_i + x_j \le 1\}`$ with only **10 facets**, hyperbolic volume $`\pi^2 / 12 = \frac{1}{16}\mathrm{Vol}(\text{24-cell})`$, 5 ideal flat-3D cusps, and 5 finite interior vertices. Mixed finite-and-ideal right-angled hyperbolic polytopes are explicitly known up to 8D (Potyagailo and Vinberg 2005) and proved impossible for $`n \ge 13`$ (Dufour 2010). Eliminating semi-ideal cells like $`P^4`$ requires the explicit uniformity condition that **every** vertex sits on the ideal flat-3D boundary (no mixed finite curved corners).

### Dropping Right Angles or Single-Cell Regularity

If you drop commuting walls ($`m_{ij} = 2`$) or allow multiple cell types, two further families survive in 4D:

- **Non-right-angled hyperbolic Coxeter simplices ($`m_{ij} \ge 3`$).** Nine paracompact (cusped) hyperbolic Coxeter 4-simplices exist in $`\mathcal{H}^4`$, including the 5-mirror simplex $`[3, 4, 3, 4]`$ that subdivides the ideal 24-cell into 1,152 asymmetric chambers.
- **Wythoffian uniform (vertex-transitive) paracompact 4D honeycombs.** Applying Wythoff mirror constructions to those 9 cusped 4-simplices produces uniform non-regular 4D honeycombs with finite cells and flat 3D cusps, using multiple cell shapes and mixed dihedral angles ($`\pi / 3, \pi / 4, \pi / 5, \pi / 6`$).

Commuting walls ($`m_{ij} = 2`$) on one uniform cell are singled out structurally for two reasons: (1) $`s_i s_j = s_j s_i`$ expresses **independent local distinctions** whose order across a ridge does not matter (rather than non-commuting braid constraints $`s_i s_j s_i = s_j s_i s_j`$), and (2) only the unsubdivided 24-wall 24-cell puts every block's exit walls in one-to-one correspondence with the 24 isotropic $`D_4`$ vectors of $`\{-1, 0, +1\}^4`$.

### Imposing Finite-Block Wraparound Quotients

Because all 24 vertices of the ideal 24-cell sit on $`\partial \mathcal{H}^4`$, $`W_{24}`$ is a **non-uniform (cusped)** lattice containing parabolic $`\mathbb{Z}^3`$ cusp stabilizers. Every finite-index torsion-free subgroup $`\Gamma \le W_{24}`$ produces a **non-compact finite-volume cusped hyperbolic 4-manifold** $`\mathcal{H}^4 / \Gamma`$ (retaining flat 3-manifold cusp ends such as $`T^3 \times [0, \infty)`$, never a closed compact manifold), whose dual block graph wraps around finitely while satisfying all 24 local wall rules. Taking the **universal unquotiented closure** $`W_{24}`$ is an explicit modeling principle (minimality of relations: add zero unmotivated global wraparound identifications, keeping the $`N_b \ge 18^b`$ bulk drain open).

### Comparing Rival Discrete Spacetime Frameworks

| Candidate Substrate | Strengths | What It Gives Up Relative to $`\{3, 4, 3, 4\}`$ |
| :--- | :--- | :--- |
| **Flat 3D cubic $`\mathbb{Z}^3`$** | Simplest flat coordinates | Fails single-cell $`O(\Delta x^2)`$ rotational isotropy (3-to-1 axis bias), amenable (no bulk sink), no $`D_4 / \mathrm{Spin}(10)`$ structure |
| **Flat 4D $`D_4`$ lattice ($`\{3, 3, 4, 3\}`$)** | Keeps 24-neighbor $`D_4`$ isotropy ($`12 = 12`$) | Amenable (polynomial growth, no exponential $`18^b`$ bulk sink), no flat 3D horosphere boundary distinct from 4D bulk, no warped 5D funnel |
| **3D $`\{3, 4, 4\}`$ ideal octahedron** | Right-angled, finite cell, exponential bulk sink | Boundary horospheres are **2D** flat planes $`\{4, 4\}`$ rather than 3D space, and 8 walls lack $`D_4`$ isotropy, $`D_4`$ triality, and the $`E_8`$ lift |
| **5D $`\{3, 3, 3, 4, 3\}`$ orthoplex** | Holds $`16_L \oplus 16_R`$ chiral facets and warped hierarchy | Boundary horospheres are **4D** ($`\{3, 3, 4, 3\}`$), and odd $`p_5 = 3`$ ($`120^\circ`$) sends adjacent wall mirrors through neighboring cell centers, breaking the free Coxeter cell-bijection property |
| **Semi-ideal 10-facet orthant $`P^4`$** | Right-angled, smaller volume ($`\pi^2 / 12`$) and 10 walls | Mixes 5 finite interior vertices with 5 ideal cusps, breaking all-ideal vertex uniformity and 24-port $`D_4`$ isotropy |
| **Irregular entirely ideal 4-polytopes** | Right-angled with all-ideal flat 3D cusps | Strictly larger volume and wall count ($`38, 52, \dots > 24`$, Kolpakov 2012), breaking minimal symmetry and $`D_4`$ isotropy |
| **Poisson causal sets** | Preserves continuous 3+1D Lorentz boost invariance statistically | Requires external continuous spacetime and stochastic sprinkling (not deterministic closure), plus infinite local neighbor degree |
| **4D $`\{3, 4, 3, 4\}`$ universal closure** | Unique finite regular 4D cell with flat 3D cusps, unique minimum volume/walls among all entirely ideal right-angled 4-polytopes, $`D_4`$ 5-design, $`N_b \ge 18^b`$ sink, $`E_{10}`$ & $`L_{5, 2}`$ parent | Fixed-clock 3D cubic husk still leaves a radiative $`O_h`$ Lorentz speed-splitting open wall (see [readme.md](../readme.md)) |

---

## 6. Four Independent Mathematical Convergence Locks

Four separate branches of mathematics land independently on the exact same 24-cell honeycomb without borrowing one another's axioms:

1. **Global regular honeycomb classification.** Across all integer 4D symbols $`\{p, q, r, s\}`$, pairing any finite regular 4-polytope cell with flat 3D Euclidean horospheres uniquely selects $`\{3, 4, 3, 4\}`$ ([paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex), Theorem 2). Across all dimensions $`n \ge 2`$, pairing finite regular cells, flat horospheres, and commuting Coxeter cell-wall mirrors leaves only 3D $`\{3, 4, 4\}`$ (2D surface) and 4D $`\{3, 4, 3, 4\}`$ (3D surface).
2. **Global irregular extremality.** Dropping regularity completely inside 4D hyperbolic space, the ideal 24-cell uniquely minimizes both hyperbolic volume and facet count among all entirely ideal right-angled hyperbolic 4-polytopes (Kolpakov 2012).
3. **Local division-algebra, isotropy, and ideal-wall convergence.** Hurwitz's theorem caps associative normed division algebras at 4D quaternions $`\mathbb{H}`$. Inside four ternary axes $`\{-1, 0, +1\}^4`$, pairwise $`k = 2`$ spherical 5-design isotropy ($`n = 3 k - 2 \implies n = 4`$, $`\sum x_1^4 = 12 = 3 \sum x_1^2 x_2^2`$) isolates the exact 24-vector $`D_4`$ shell ([TernaryHypercube24CellIsotropyAndSpectrum.lean](../code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean)). Cutting the Klein unit ball by pairwise inequalities $`|x_i| + |x_j| \le 1`$ places all $`2 n + 2^n`$ corners on the ideal boundary sphere $`n / 4 = 1`$ uniquely at $`n = 4`$, recovering the exact same 24 walls and 24 ideal vertices.
4. **Exceptional unification lattice slice.** Because $`D_4`$ is the unique irreducible root lattice with order-3 outer **triality** symmetry ($`D_4^* / D_4 \cong C_2 \times C_2`$), gluing two copies of $`D_4`$ along the diagonal subgroup of $`(D_4^* / D_4)^2`$ builds $`E_8`$, embedding $`\{3, 4, 3, 4\}`$ straight up through the 5D regular-honeycomb roof $`\{3, 3, 3, 4, 3\}`$ ($`16_L \oplus 16_R`$ chiral facets, [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean)) into the rank-10 hyperbolic simplex roof $`E_{10} = \mathrm{II}_{9, 1}`$ ([E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean](../code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean)) and alongside the rank-7 causal parent $`L_{5, 2}`$ splitting its 24 vectors into $`6 + 12 + 6`$ light cones ([UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean](../code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean), [LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean](../code/proof/Vibe/LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean)).

In Vibe Theory, the 4D honeycomb is selected not because every rival closure is mathematically inconsistent, but because it sits at the exact four-way intersection of minimal local algebra, minimal entirely ideal 4D hyperbolic geometry, unique regular flat-3D-horosphere tiling, and the self-terminating exceptional reflection ladder. When a model is hand-picked to fit one phenomenon, asking a different mathematical question usually points to a different structure. Here, four independent questions with separate starting axioms all lock onto the same 24-cell honeycomb with zero free geometric parameters left over, making the substrate rigid enough to test and falsify rather than patch to fit arbitrary data.

---

## 7. The Seven-Filter Elimination Sieve and Open Boundaries

Every filter separating $`\{3, 4, 3, 4\}`$ from the wider mathematical universe is graded below alongside the exact alternative universe that survives if you drop that filter.

| Filter | Principle Imposed | Eliminated Class | Epistemic Status | What Survives If Dropped |
| ---: | :--- | :--- | :--- | :--- |
| 1 | Global reversibility, unrestricted uniform moves, associativity, finite degree | Monoids, groupoids, non-free spaces, non-associative IP loops | **Modeling principles** | Irreversible automata, inhomogeneous graphs, or discrete octonion Moufang loops |
| 2 | Unoriented binary reversals ($`s_i^2 = 1`$) and pairwise-only local rules | Directed $`\mathbb{Z}^n`$, RAAGs, $`W^+`$, higher torsion ($`p \ge 3`$), non-Coxeter groups | **Modeling principles + Tits theorem** | Oriented grids, RAAGs, rotation groups, cyclic generators, or extra higher-word constraints |
| 3 | Non-amenable open bulk with closed 2-faces | Spherical finite groups, affine Euclidean grids, 1D free trees ($`C_2^{*k}`$) | **Modeling principles + Coxeter classification** | Finite recurring spheres, amenable flat lattices ($`\mathbb{Z}^n`$, flat $`D_4`$), or loopless Bethe trees |
| 4 | Finite building blocks with all-ideal flat Euclidean horospheres (`S/E`) | Compact hyperbolic tilings, semi-ideal cells ($`P^4`$), and `E/S`, `E/E` infinite blocks | **Modeling principle + Exact 27-honeycomb census** | Compact hyperbolic tilings, smaller mixed-vertex cells like 10-facet $`P^4`$, or infinite blocks like $`\{4, 3, 4, 3\}`$ |
| 5 | Free Coxeter cell-wall domain ($`p_n`$ even) and commuting walls ($`p_n = 4`$) | 5D $`\{3, 3, 3, 4, 3\}`$ ($`120^\circ`$ interior bisectors) and 3D $`60^\circ`$ tilings | **Modeling principle + Exact arithmetic** | Subdivided simplex groups ($`[3, 3, 3, 4, 3]`$), uniform Wythoff tilings, or braided walls ($`m_{ij} \ge 3`$) |
| 6 | Flat **3D** Euclidean boundary sheets (or 4D $`D_4`$ / $`\mathbb{H}`$ lock) | 3D $`\{3, 4, 4\}`$ (flat 2D surface $`\{4, 4\}`$) | **Physical boundary + Hurwitz / $`D_4`$ / $`n/4=1`$ locks** | A 3D hyperbolic bulk with flat 2D square boundary planes |
| 7 | Minimal volume/walls (irregulars) and universal unquotiented $`W_{24}`$ | Glued irregular ideal 4-polytopes ($`38, 52, \dots`$) and finite-block cusped quotients | **Minimality principle + Kolpakov (2012) theorem** | Heavier irregular entirely ideal 4-polytopes or non-compact finite-volume cusped quotients |

### What Remains Genuinely Open

The seven-filter sieve explains **how** mathematics narrows all possible closures to $`\{3, 4, 3, 4\}`$ with zero remaining free parameters inside those hypotheses, and why four independent branches of mathematics converge on the same point. It does **not** prove from pure logic why physical reality must obey those seven principles instead of a stochastic Lorentz-invariant causal set, a semi-ideal 10-facet cell, a finite-block cusped quotient, or a flat Euclidean grid. Identifying the exact minimal principle set and testing whether its concrete predictions (including the open 3D husk Lorentz-splitting wall) hold up against experiment is the boundary where mathematical uniqueness hands off to physics.
