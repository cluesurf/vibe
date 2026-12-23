# Why This Closure Survives

*A technical survey of all algebraic closure mechanisms, the elimination sieve isolating the 4D honeycomb $`\{3, 4, 3, 4\}`$, and the exact alternatives that survive if any single requirement is dropped.*

> **Scope.** This technical guide complements [space-as-closure-time-as-iteration.md](space-as-closure-time-as-iteration.md), [dimensional-ceilings-of-the-reflection-ladder.md](dimensional-ceilings-of-the-reflection-ladder.md), and [transformation-chain-from-experience-to-ceilings.md](transformation-chain-from-experience-to-ceilings.md). It answers the selection question directly: out of every conceivable group, reflection system, symmetry, and non-group closure in mathematics, why does the model land on the right-angled 24-cell Coxeter group $`W(\{3, 4, 3, 4\})`$, what is proved uniquely versus chosen by modeling principles, and what concrete alternatives survive when any principle is relaxed?

---

## 1. The Direct Answer

Nothing in pure logic forces the 4D honeycomb $`\{3, 4, 3, 4\}`$ from bare experience alone with zero structural principles. Mathematics contains infinitely many algebraic closures across magmas, semigroups, loops, groupoids, abelian grids, free trees, finite simple groups, irregular polyhedra, and finite wraparound manifolds.

What actually holds is sharper and strictly verifiable:

1. **Seven minimal structural principles eliminate every other regular closure in mathematics.** Requiring reversibility, associative path composition, uniform two-sided mirror generators with pairwise-only local rules, non-amenable exponential bulk growth with closed 2-faces, finite regular building blocks, flat 3D Euclidean boundary sheets, and universal openness collapses the entire infinite zoo of algebraic closures to **one unique object**: $`\{3, 4, 3, 4\}`$.
2. **Even dropping regularity does not drown the selection.** Among **all** ideal right-angled hyperbolic 4-polytopes (regular or arbitrarily irregular), the ideal 24-cell uniquely minimizes both hyperbolic volume and wall count ([Kolpakov, arXiv:1211.2944](https://arxiv.org/abs/1211.2944)).
3. **Four independent branches of mathematics converge on the exact same structure.** Regular honeycomb classification, irregular right-angled extremality, local division-algebra plus isotropy constraints, and the exceptional $`D_4 \to E_8 \to E_{10}`$ unification ladder all single out the 24-cell honeycomb from separate starting points.

```mermaid
flowchart TD
    A["All possible relational closures (magmas, graphs, categories, loops, groups)"]
    B["Global reversibility + uniformity + associativity → Groups"]
    C["Two-sided binary reversals + pairwise-only local rules → Coxeter groups"]
    D["Non-amenable open bulk + closed 2-faces → Hyperbolic Coxeter groups (no spheres, flat grids, or trees)"]
    E["Flat Euclidean boundary sheets + finite blocks → Paracompact S/E honeycombs (6 total in n ≥ 3)"]
    F["Non-overlapping cell-wall mirrors + flat 3D boundary → Unique {3,4,3,4}"]
    G["Drop regularity (keep ideal right-angled 4D) → Ideal 24-cell uniquely minimizes volume and walls"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
```

---

## 2. Every Possible Way to Build a Closure

Before asking why one Coxeter reflection group is selected, scan the **entire landscape of algebraic and combinatorial closures** in mathematics. Each class below is a genuinely distinct way to generate relational structure from elementary operations, and each fails a concrete physical or structural requirement.

### Beyond Groups

1. **Magmas, semigroups, and monoids.** A closure under a binary operation without inverses allows two distinct histories to merge into the same destination ($`a c = b c`$ with $`a \neq b`$). That breaks global reversibility: distinctions can vanish without trace, preventing bijective time-reversible dynamics on the resulting state graph.
2. **Categories and groupoids.** In a groupoid, every arrow has an inverse, yet composition is only *partial* (not every move is available at every site). That builds spatially inhomogeneous graphs where different blocks have different numbers of neighbors or different local wall rules. Requiring every spatial site to carry the same local structure forces a single-object groupoid, which is a **group**.
3. **Quasigroups and loops (non-associative reversible closures).** Loops (such as Moufang loops built from unit octonions $`\mathbb{O}`$) preserve exact inverses at every site while dropping associativity ($`(a b) c \neq a (b c)`$). Without associativity, chaining three elementary moves depends on parenthesization: the resulting graph has no well-defined group-element destinations, no unique word metric $`d(g, h) = \ell(g^{-1} h)`$, and no homogeneous left-translation symmetry $`g \mapsto h g`$.

Requiring **global reversibility**, **spatial uniformity**, and **unambiguous path composition** eliminates every non-group closure and isolates **finitely generated groups**.

### Inside All Finitely Generated Groups

Once the closure is a finitely generated group $`G = \langle S \rangle`$, four distinct generator families remain:

1. **Directed abelian translation groups ($`\mathbb{Z}^n`$, flat Euclidean lattices).** Here generators have infinite order ($`t_i \neq t_i^{-1}`$) and pairwise commute ($`t_i t_j = t_j t_i`$). Every generator requires an external directed orientation (distinguishing $+x$ from $-x$ asymmetrically rather than mirroring), shell volume grows only polynomially ($`O(R^{n-1})`$, meaning the group is **amenable** with zero exponential bulk sink for outgoing wake), and a flat $`n`$-dimensional grid has no distinct lower-dimensional flat horosphere boundary.
2. **Free groups ($`F_k`$) and universal tree products ($`C_2 * C_2 * \dots * C_2`$ with zero commuting pairs).** Here every non-canceling move leads to a brand-new branch with **zero closed loops** ($`m_{ij} = \infty`$ for all $`i \neq j`$). Free products achieve exponential growth, yet they are topologically one-dimensional trees: with zero closed 2-faces (plaquettes), there is zero local gauge curvature or magnetic flux (Wilson loops require closed cycles), zero spatial dimensionality above 1, and zero flat 3D boundary sheets.
3. **Higher-order torsion generators ($`s_i^p = 1`$ with $`p \ge 3`$, including complex reflection groups).** A generator of order $`p \ge 3`$ generates a directed cycle of $`p - 1 \ge 2`$ non-identity steps ($`s_i \neq s_i^{-1}`$). That departs from bare two-sided contrast (where reversing an orientation once flips to its opposite and reversing twice returns to the start, forcing order $`p = 2`$).
4. **Non-Coxeter involution-generated groups.** Many groups generated by order-2 involutions ($`s_i^2 = 1`$) are **not** Coxeter groups: for instance, finite simple groups like the alternating groups $`A_n`$ ($`n \ge 5`$) or finite quotients of hyperbolic reflection groups impose extra **higher-order or global relations** (such as 3-generator relations or long-word wraparound identifications $`w = 1`$) beyond pairwise bounce orders $`(s_i s_j)^{m_{ij}} = 1`$.

### Why Coxeter Groups Specifically

Among all involution-generated groups ($`s_i^2 = 1`$), a **Coxeter group**

$$
W = \langle s_1, \dots, s_k \mid s_i^2 = 1,\quad (s_i s_j)^{m_{ij}} = 1 \text{ for } i \neq j \rangle
$$

is uniquely characterized as the **universal (freest) closure determined purely by pairwise local relations** $`m_{ij} \in \{2, 3, \dots, \infty\}`$, imposing **zero** arbitrary 3-generator, 4-generator, or global wraparound relations. By Tits's theorem, every Coxeter group automatically carries a faithful linear geometric representation as a discrete reflection group generated by mirror hyperplanes.

### Non-Algebraic and Stochastic Substrates

Not every discrete model of space uses algebraic closure at all. **Poisson causal sets** sprinkle points randomly into continuous Minkowski spacetime, **dynamical triangulations** sum over ensembles of glued simplices, and **loop quantum gravity spin foams** sum over abstract labeled 2-complexes. Poisson causal sets carry one major genuine advantage over any fixed-clock lattice: random sprinkling preserves continuous Lorentz boost invariance automatically (no preferred frame). Their trade-off is equally sharp: they require an external continuous manifold plus a random process rather than deterministic algebraic closure from finite rules, and every event has **infinite** local nearest-neighbor degree in Minkowski space.

| Closure Class | Example | Reversibility & Uniformity | Closed 2-Faces | Exponential Bulk Sink | Deterministic From Finite Rules | What Eliminates It |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Magmas and monoids | Free monoid $`S^*`$ | No (non-invertible) | Varies | Yes | Yes | Erases distinctions (not bijective) |
| Groupoids and categories | Heterogeneous graph | Partial only | Varies | Varies | Yes | Breaks uniform local sites |
| Non-associative loops | Unit octonion loop | Yes (non-associative) | Yes | Varies | Yes | Path destinations depend on grouping |
| Abelian translations | Flat $`\mathbb{Z}^3`$, $`\mathbb{Z}^4`$ | Yes (oriented) | Yes | No (polynomial) | Yes | Amenable (no bulk sink) and no 3D horosphere boundary |
| Free groups and trees | Bethe lattice $`C_2^{*k}`$ | Yes | **No (0 loops)** | Yes | Yes | Topologically 1D (no plaquettes, curvature, or 3D sheets) |
| Higher torsion ($`p \ge 3`$) | Complex reflections | Yes (cyclic bias) | Yes | Varies | Yes | Not two-sided binary reversal ($`s_i \neq s_i^{-1}`$) |
| Non-Coxeter involutions | $`A_5`$, finite quotients | Yes | Yes | No (finite) or trapped | Yes | Adds extra arbitrary higher-order or global relations |
| Stochastic causal sets | Minkowski sprinkling | Lorentz-invariant | Causal diamonds | No | **No (random)** | Requires external continuum, randomness, and infinite degree |
| **Coxeter groups** | **Hyperbolic $`W`$** | **Yes** | **Yes** | **Yes (hyperbolic)** | **Yes** | **Unique universal pairwise involution closures** |

---

## 3. Inside All Coxeter Groups

Coxeter groups themselves still form an infinite zoo. The signature of their symmetric Coxeter cosine matrix $`M_{ij} = -\cos(\pi / m_{ij})`$ splits every irreducible Coxeter group into four geometric regimes:

1. **Finite (spherical) Coxeter groups** ($`A_n, B_n, D_n, E_6, E_7, E_8, F_4, H_3, H_4, I_2(m)`$, positive-definite cosine matrix). Every group here has finite size and tiles a positively curved sphere $`S^{n-1}`$. Reversible waves on a finite sphere undergo Poincaré recurrence and have no unbounded bulk sink.
2. **Affine (Euclidean) Coxeter groups** ($`\tilde{A}_n, \tilde{B}_n, \tilde{C}_n, \tilde{D}_n, \tilde{E}_6, \tilde{E}_7, \tilde{E}_8, \tilde{F}_4, \tilde{G}_2`$, positive semidefinite with one zero eigenvalue). These tile flat Euclidean space $`\mathbb{E}^n`$ (including the 3D cubic grid $`\{4, 3, 4\}`$ and the flat 4D $`D_4`$ tilings $`\{3, 3, 4, 3\}`$ and $`\{3, 4, 3, 3\}`$). They are infinite, yet **amenable**: shell counts grow polynomially ($`O(R^{n-1})`$), leaving zero exponential bulk wake drain and no lower-dimensional flat horosphere boundary.
3. **Wild or hyperideal indefinite Coxeter groups** (generic large commutation graphs, or chambers with vertices lying past infinity). Either their fundamental chambers tear open past the boundary at infinity into infinite hyperbolic volume, or their boundary at infinity is a fractal Cantor set with no smooth flat 3D Euclidean slices where ordinary 3D physics can be read.
4. **Finite-volume hyperbolic Coxeter groups** (Lorentzian signature $`(n, 1)`$, tiling $`\mathcal{H}^n`$ with finite covolume). These are **non-amenable** (strict exponential shell growth $`c_n \sim \lambda^n`$, $`\lambda > 1`$) and split into two sharply different sub-classes:
   - **Compact hyperbolic tilings.** Every vertex sits strictly inside $`\mathcal{H}^n`$ at finite distance, so every vertex figure is a **curved finite sphere**. Zero flat Euclidean horosphere sheets exist anywhere.
   - **Paracompact (cusped) hyperbolic tilings.** Vertices sit on the ideal boundary sphere at infinity ($`\partial \mathcal{H}^n`$). In negatively curved hyperbolic space $`\mathcal{H}^n`$, a horosphere tangent to an ideal cusp carries an **exact flat $`(n - 1)`$-dimensional Euclidean metric**.

To get **both** an exponential hyperbolic bulk sink **and** flat Euclidean physics sheets natively out of the same closure, the Coxeter group must be **paracompact (cusped) finite-volume hyperbolic**.

---

## 4. Complete 27-Honeycomb Census and the Unique Survivor

Now test **every regular finite-volume hyperbolic honeycomb in all of mathematics** across every dimension $`n \ge 3`$. By Coxeter's classification (1956), verified directly by exact Gram-matrix eigenvalues across all candidate Schläfli symbols $`\{p_1, \dots, p_n\}`$ (and proved over $`\mathbb{Z}[\sqrt{5}]`$ in 4D in [paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex)), there are **exactly 27** finite-volume regular hyperbolic honeycombs across all dimensions $`n \ge 3`$ combined (9 compact and 18 paracompact, with **zero** in every dimension $`n \ge 6`$):

| Dim $`n`$ | Compact (0 flat horospheres) | Paracompact `S/E` (finite block + flat $`(n-1)`$D cusp) | Paracompact `E/S` or `E/E` (infinite blocks) |
| ---: | :--- | :--- | :--- |
| **3** | 4: $`\{3,5,3\}`$, $`\{4,3,5\}`$, $`\{5,3,4\}`$, $`\{5,3,5\}`$ | 4: $`\{3,3,6\}`$, **`{3,4,4}`**, $`\{4,3,6\}`$, $`\{5,3,6\}`$ (flat **2D** cusps) | 7: $`\{3,6,3\}`$, $`\{4,4,3\}`$, $`\{4,4,4\}`$, $`\{6,3,3\}`$, $`\{6,3,4\}`$, $`\{6,3,5\}`$, $`\{6,3,6\}`$ |
| **4** | 5: $`\{3,3,3,5\}`$, $`\{4,3,3,5\}`$, $`\{5,3,3,3\}`$, $`\{5,3,3,4\}`$, $`\{5,3,3,5\}`$ | **1: `{3,4,3,4}`** (finite 24-cell + flat **3D** cubic cusps $`\{4,3,4\}`$) | 1: $`\{4,3,4,3\}`$ (infinite flat 3D cubic blocks) |
| **5** | **0** | 1: $`\{3,3,3,4,3\}`$ (finite 5-orthoplex + flat **4D** cusps $`\{3,3,4,3\}`$) | 4: $`\{3,3,4,3,3\}`$, $`\{3,4,3,3,3\}`$, $`\{3,4,3,3,4\}`$, $`\{4,3,3,4,3\}`$ |
| **$n \ge 6$** | **0** | **0** | **0** |

Watch three sharp filters collapse all 27 regular hyperbolic honeycombs down to **one**:

### Finite Building Blocks Eliminate 12 Paracompact Honeycombs

Every `E/S` and `E/E` symbol (such as the 4D dual $`\{4, 3, 4, 3\}`$) uses an **infinite** Euclidean grid as each individual cell. One block therefore touches **infinitely many** neighboring blocks, making finite-degree local updates impossible. Requiring finite blocks (`S/E`) leaves **only 6 regular honeycombs across all dimensions $`n \ge 3`$**: four in 3D, one in 4D ($`\{3, 4, 3, 4\}`$), and one in 5D ($`\{3, 3, 3, 4, 3\}`$).

### Non-Overlapping Cell-Wall Mirrors Eliminate 5D $`\{3, 3, 3, 4, 3\}`$

In a regular honeycomb $`\{p_1, \dots, p_n\}`$, the interior dihedral angle between two adjacent walls of a cell around a codimension-2 ridge equals $`2 \pi / p_n`$. For a cell's **own outer walls** to act as mirrors that reflect the cell onto whole neighboring cells without overlap (making the cell itself a hyperbolic Coxeter polyhedron), that angle must divide $`\pi`$ ($`2 \pi / p_n = \pi / m`$, forcing the last Schläfli entry $`p_n = 2 m`$ to be **even**).

- In **4D $`\{3, 4, 3, 4\}`$**, $`p_4 = 4`$ is even: adjacent walls meet at $`2 \pi / 4 = \pi / 2`$ (commuting reflections $`R_v R_w = R_w R_v`$, four 24-cells around every triangular ridge). Reflecting a 24-cell across any of its 24 walls maps the **entire** block bijectively onto the **entire** neighbor across that wall.
- In **5D $`\{3, 3, 3, 4, 3\}`$**, $`p_5 = 3`$ is **odd**: adjacent wall normals $`n_0 = \frac{1}{2}(1, 1, 1, 1, 1, 1)`$ and $`n_1 = \frac{1}{2}(-1, 1, 1, 1, 1, 1)`$ satisfy $`\langle n_0, n_1 \rangle = +1/2 = -\cos(2 \pi / 3)`$, so three 5-orthoplexes meet at $`120^\circ`$ around each ridge. Reflecting the cell center $`c_0 = (0, 0, 0, 0, 0, 1)`$ across wall $`n_0`$ yields $`R_{n_0}(c_0) = (\frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{3}{2})`$, which satisfies $`\langle R_{n_0}(c_0), n_1 \rangle = 0`$: the reflected cell center lands **directly on the dividing wall $`n_1`$** between two neighbors, slicing adjacent cells in half. The 5-orthoplex is **not** a Coxeter polyhedron. Its symmetry group $`[3, 3, 3, 4, 3]`$ exists only after subdividing each cell into its 6-mirror fundamental simplex, which is why 5D $`\{3, 3, 3, 4, 3\}`$ acts as an algebraic parent lattice rather than a direct cell-wall reflection tiling.

### Commuting Walls and Flat 3D Horospheres Isolate $`\{3, 4, 3, 4\}`$

Look at what remains across **all dimensions $`n \ge 2`$** when you ask for a regular hyperbolic honeycomb with **finite blocks**, **flat Euclidean horospheres**, and **commuting (right-angled, $`p_n = 4`$) cell-wall mirrors**:

- **2D ($`\mathcal{H}^2`$):** Zero (ideal hyperbolic polygons have cusp angle 0, never $`\pi / 2`$, while right-angled regular $`\{p, 4\}`$ polygons for $`p \ge 5`$ are strictly compact with no cusps).
- **3D ($`\mathcal{H}^3`$):** One, $`\{3, 4, 4\}`$ (ideal 8-wall octahedron, whose boundary horospheres are flat **2D** square planes $`\{4, 4\}`$).
- **4D ($`\mathcal{H}^4`$):** One, **`{3, 4, 3, 4}`** (ideal 24-wall 24-cell, whose boundary horospheres are flat **3D** Euclidean cubic space $`\{4, 3, 4\}`$).
- **5D and above ($`n \ge 5`$):** Zero.

Moreover, in [paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex) (Theorem 2.2), exact evaluation of all 81 bounded 4D symbols over $`\mathbb{Z}[\sqrt{5}]`$ proves an even stronger result: across all integer 4D symbols $`\{p, q, r, s\}`$ ($`p, q, r, s \ge 3`$) **without assuming hyperbolicity, right angles, or self-duality beforehand**, requiring simply a **finite regular 4-polytope cell** and a **flat 3D Euclidean vertex figure** ($`\{4, 3, 4\}`$) uniquely locks $`(q, r, s) = (4, 3, 4)`$, and the sole finite regular 4-polytope ending in $`(4, 3)`$ is the 24-cell $`\{3, 4, 3\}`$, forcing $`p = 3`$. Hyperbolic curvature, commuting walls, and self-duality all drop out automatically.

---

## 5. Dropping Regularity and Other Relaxations

A complete answer must show **what alternatives survive** when any assumption above is relaxed, instead of pretending regular honeycombs are the only objects in mathematics.

### Dropping Regularity While Keeping Ideal Right-Angled 4D Polytopes

If you allow **irregular** ideal right-angled hyperbolic 4-polytopes, infinitely many exist (for example, gluing two or more ideal 24-cells together along shared octahedral facets yields larger ideal right-angled 4-polytopes with 46, 68, and arbitrarily many facets, while in higher dimensions cusped right-angled polyhedra are explicitly known up to 8D and banned for $`n \ge 13`$ by Dufour 2010).

Here an unconditional extremal theorem rescues uniqueness without assuming regularity: **Kolpakov (2012, [arXiv:1211.2944](https://arxiv.org/abs/1211.2944)) proved that among ALL ideal right-angled hyperbolic 4-polytopes (regular or arbitrarily irregular), the ideal 24-cell uniquely achieves both the minimum hyperbolic volume and the minimum facet count (24 walls).** Every irregular right-angled competitor is strictly larger, heavier, and breaks single-cell symmetry.

### Dropping Right Angles (Allowing $`m_{ij} \ge 3`$)

If you drop commuting walls ($`m_{ij} = 2`$) and allow adjacent walls to meet at $`\pi / 3`$, $`\pi / 4`$, $`\pi / 5`$, or $`\pi / 6`$, additional finite-volume cusped hyperbolic Coxeter simplices and non-right-angled polyhedra survive in 4D (indeed, subdividing the ideal 24-cell into its 1,152 symmetry chambers produces the 5-mirror cusped Coxeter simplex $`[3, 4, 3, 4]`$).

Why are commuting walls ($`m_{ij} = 2`$) singled out structurally?

1. **Independent local distinctions.** $`(s_i s_j)^2 = 1 \iff s_i s_j = s_j s_i`$ means two intersecting wall flips act independently regardless of order. Higher $`m_{ij} \ge 3`$ replaces independent commutation with non-commuting braid constraints ($`s_i s_j s_i = s_j s_i s_j`$ for $`m = 3`$), coupling adjacent walls into tangled 6-block or 8-block cycles.
2. **Direct alignment with the 24-direction $`D_4`$ stencil.** Only the unsubdivided 24-wall ideal 24-cell puts every block's 24 exit walls in exact one-to-one correspondence with the 24 isotropic $`D_4`$ vectors of $`\{-1, 0, +1\}^4`$. Subdividing into 5-mirror simplices breaks that 24-port symmetry and drops to 5 asymmetric walls per simplex.

### Imposing Finite Wraparound Quotients

The 24 local wall relations of $`\{3, 4, 3, 4\}`$ also hold inside infinitely many **compact finite-block quotients** (closed hyperbolic 4-manifolds formed by taking a finite-index torsion-free subgroup of $`W`$ and identifying distant walls). Nothing in local geometry alone bans extra global wraparound identifications. Taking the **universal unquotiented closure** $`W`$ is an explicit modeling principle (minimality of relations: add zero unmotivated global identifications, keeping the $`N_b \ge 18^b`$ bulk sink open instead of sealing space into a finite recurring box).

### Comparing Rival Discrete Spacetime Frameworks

| Candidate Substrate | Strengths | What It Gives Up Relative to $`\{3, 4, 3, 4\}`$ |
| :--- | :--- | :--- |
| **Flat 3D cubic $`\mathbb{Z}^3`$** | Simplest flat coordinates | Fails single-cell $`O(\Delta x^2)`$ rotational isotropy (3-to-1 axis bias), amenable (no bulk sink), no $`D_4 / \mathrm{Spin}(10)`$ structure |
| **Flat 4D $`D_4`$ lattice ($`\{3, 3, 4, 3\}`$)** | Keeps 24-neighbor $`D_4`$ isotropy ($`12 = 12`$) | Amenable (polynomial growth, no exponential $`18^b`$ bulk sink), no flat 3D horosphere boundary distinct from 4D bulk, no warped 5D funnel |
| **3D $`\{3, 4, 4\}`$ ideal octahedron** | Right-angled, finite cell, exponential bulk sink | Boundary horospheres are **2D** flat planes $`\{4, 4\}`$ rather than 3D space, and 8 walls lack $`D_4`$ isotropy and $`E_8`$ triality |
| **5D $`\{3, 3, 3, 4, 3\}`$ orthoplex** | Holds $`16_L \oplus 16_R`$ chiral facets and warped hierarchy | Boundary horospheres are **4D** ($`\{3, 3, 4, 3\}`$), and odd $`p_5 = 3`$ ($`120^\circ`$) prevents its 32 cell walls from tiling as a Coxeter mirror group |
| **Irregular ideal right-angled 4-polytopes** | Right-angled with flat 3D cusps | Strictly larger volume and wall count than 24 (Kolpakov 2012), breaking uniform minimal symmetry and $`D_4`$ 5-design isotropy |
| **Poisson causal sets** | Preserves continuous 3+1D Lorentz boost invariance natively | Requires external continuous spacetime + stochastic sprinkling (not deterministic closure), plus infinite local neighbor degree |
| **4D $`\{3, 4, 3, 4\}`$ universal closure** | Unique finite regular 4D cell with flat 3D cusps, minimal volume/walls among all ideal right-angled 4-polytopes, $`D_4`$ 5-design, $`N_b \ge 18^b`$ sink, $`E_{10}`$ & $`L_{5, 2}`$ parent | Fixed-clock 3D cubic husk still leaves a radiative $`O_h`$ Lorentz speed-splitting open wall (see [readme.md](../readme.md)) |

---

## 6. Four Independent Mathematical Convergence Locks

Even more striking than the elimination sieve is that **four separate areas of mathematics** land independently on the exact same 24-cell honeycomb without borrowing one another's axioms:

1. **Global regular honeycomb classification.** Across all integer 4D symbols $`\{p, q, r, s\}`$, pairing any finite regular 4-polytope cell with flat 3D Euclidean horospheres uniquely selects $`\{3, 4, 3, 4\}`$ ([paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex)). Across all dimensions $`n \ge 2`$, pairing finite regular cells, flat horospheres, and commuting cell-wall mirrors leaves only 3D $`\{3, 4, 4\}`$ (2D surface) and 4D $`\{3, 4, 3, 4\}`$ (3D surface).
2. **Global irregular extremality.** Dropping regularity completely inside 4D hyperbolic space, the ideal 24-cell uniquely minimizes both hyperbolic volume and facet count among all ideal right-angled hyperbolic 4-polytopes (Kolpakov 2012).
3. **Local division-algebra, isotropy, and ideal-wall convergence.** Hurwitz's theorem caps associative normed division algebras at 4D quaternions $`\mathbb{H}`$. Inside four ternary axes $`\{-1, 0, +1\}^4`$, pairwise $`k = 2`$ spherical 5-design isotropy ($`n = 3 k - 2 \implies n = 4`$, $`\sum x_1^4 = 12 = 3 \sum x_1^2 x_2^2`$) isolates the exact 24-vector $`D_4`$ shell ([TernaryHypercube24CellIsotropyAndSpectrum.lean](../code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean)). And cutting the Klein unit ball by pairwise inequalities $`|x_i| + |x_j| \le 1`$ places all $`2 n + 2^n`$ corners on the ideal boundary sphere $`n / 4 = 1`$ uniquely at $`n = 4`$, recovering the exact same 24 walls and 24 ideal vertices.
4. **Exceptional unification lattice slice.** Because $`D_4`$ is the unique root lattice with order-3 outer **triality** symmetry ($`D_4^* / D_4 \cong C_2 \times C_2`$), gluing two copies of $`D_4^*`$ builds $`E_8`$, embedding $`\{3, 4, 3, 4\}`$ straight up through the 5D regular-honeycomb roof $`\{3, 3, 3, 4, 3\}`$ ($`16_L \oplus 16_R`$ chiral facets, [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean)) into the rank-10 hyperbolic simplex roof $`E_{10} = \mathrm{II}_{9, 1}`$ ([E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean](../code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean)) and alongside the rank-7 causal parent $`L_{5, 2}`$ splitting its 24 vectors into $`6 + 12 + 6`$ light cones ([UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean](../code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean), [LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean](../code/proof/Vibe/LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean)).

In Vibe Theory, the 4D honeycomb is selected not because every rival closure is mathematically inconsistent, but because it sits at the exact four-way intersection of minimal local algebra, minimal irregular 4D hyperbolic geometry, unique regular flat-3D-horosphere tiling, and the self-terminating exceptional reflection ladder.

---

## 7. The Seven-Filter Elimination Sieve and Open Boundaries

Every filter separating $`\{3, 4, 3, 4\}`$ from the wider mathematical universe is graded below alongside the exact alternative universe that survives if you drop that filter.

| Filter | Principle Imposed | Eliminated Class | Epistemic Status | What Survives If Dropped |
| ---: | :--- | :--- | :--- | :--- |
| 1 | Global reversibility, uniformity, and associativity | Magmas, semigroups, groupoids, non-associative loops | **Modeling principles** | Irreversible automata, inhomogeneous graphs, or octonion Moufang loops |
| 2 | Unoriented binary reversals ($`s_i^2 = 1`$) and pairwise-only local rules | Directed $`\mathbb{Z}^n`$, higher torsion ($`p \ge 3`$), non-Coxeter groups | **Modeling principles + Tits theorem** | Oriented flat grids, cyclic generators, or groups with extra higher-word constraints |
| 3 | Non-amenable open bulk with closed 2-faces | Spherical finite groups, affine Euclidean grids, 1D free trees | **Modeling principles + Coxeter classification** | Finite recurring spheres, amenable flat lattices ($`\mathbb{Z}^n`$, flat $`D_4`$), or loopless Bethe trees |
| 4 | Finite building blocks with flat Euclidean horospheres (`S/E`) | Compact hyperbolic tilings (0 flat cusps) and `E/S`, `E/E` infinite blocks | **Modeling principle + Exact 27-honeycomb census** | Compact hyperbolic manifolds (curved vertex spheres) or infinite-degree blocks like $`\{4, 3, 4, 3\}`$ |
| 5 | Non-overlapping commuting cell-wall mirrors ($`p_n = 4`$) | 5D $`\{3, 3, 3, 4, 3\}`$ ($`120^\circ`$ wall cut) and 3D $`60^\circ`$ tilings | **Modeling principle + Exact arithmetic** | Subdivided simplex groups or non-commuting braided walls ($`m_{ij} \ge 3`$) |
| 6 | Flat **3D** Euclidean boundary sheets (or 4D $`D_4`$ / $`\mathbb{H}`$ lock) | 3D $`\{3, 4, 4\}`$ (flat 2D surface $`\{4, 4\}`$) | **Physical boundary + Hurwitz / $`D_4`$ / $`n/4=1`$ locks** | A 3D hyperbolic bulk with flat 2D square boundary planes |
| 7 | Minimal volume/walls (irregulars) and universal unquotiented $`W`$ | Larger glued irregular ideal 4-polytopes and finite compact quotients | **Minimality principle + Kolpakov (2012) theorem** | Heavier irregular right-angled 4-polytopes or closed finite-volume 24-cell 4-manifolds |

### What Remains Genuinely Open

The seven-filter sieve explains **how** mathematics narrows all possible closures to $`\{3, 4, 3, 4\}`$ with zero remaining free parameters inside those hypotheses, and why four independent branches of mathematics converge on the same point. It does **not** prove from pure logic why physical reality must obey those seven principles instead of, say, a stochastic Lorentz-invariant causal set, a compact quotient, or a flat Euclidean grid. Identifying the exact minimal principle set (and testing whether its concrete predictions, including the open 3D husk Lorentz-splitting wall, hold up against experiment) is the boundary where mathematical uniqueness hands off to physics.
