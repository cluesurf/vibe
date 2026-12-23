# Dimensional Ceilings of the Reflection Ladder

*Why the hierarchy of reflective hyperbolic grids above the 4D honeycomb does not continue ad infinitum, and where every branch hits a hard mathematical roof.*

> **Scope.** This guide extends Section 6 of [space-as-closure-time-as-iteration.md](space-as-closure-time-as-iteration.md) (for a rapid one-page transformation chain joining both guides from bare experience to every ceiling and unitary time, see [transformation-chain-from-experience-to-ceilings.md](transformation-chain-from-experience-to-ceilings.md)). Each claim separates **standard proved ceiling theorems** (Lannér, Coxeter, Koszul, Chein, Vinberg, Nikulin, Conway, Khovanskii, Prokhorov, Borcherds, Li, Kac, Bugaenko, Esselmann, King, Potyagailo-Vinberg, Dufour, Kolpakov, and Ma), **Lean and TypeScript verifications inside this repository**, and **physical scope boundaries**. Bare integer lattices continue forever as algebraic arrays, whereas finite-volume hyperbolic mirror tilings cap out sharply at fixed dimensions.

---

## 1. Bare Lattices Versus Reflective Tilings

Section 6 of [space-as-closure-time-as-iteration.md](space-as-closure-time-as-iteration.md) traced three canonical parent structures sitting simultaneously above the 4D honeycomb $`\{3, 4, 3, 4\}`$: the 5D orthoplex honeycomb $`\{3, 3, 3, 4, 3\}`$, the rank-10 even unimodular lattice $`E_{10} = \mathrm{II}_{9, 1}`$, and the rank-7 signature $`(5, 2)`$ parent $`L_{5, 2}`$.

Whether that ladder climbs to 6D, 7D, 100D, and ad infinitum depends strictly on **which mathematical object** you extend.

- **Bare integer lattices continue without bound.** You can define the cubic integer lattice $`\mathbb{Z}^n`$, the pairwise root lattice $`D_n`$, or even unimodular indefinite lattices $`\mathrm{II}_{8k + 1, 1}`$ (Lorentzian) and $`\mathrm{II}_{8k + 2, 2}`$ (signature $`(m, 2)`$) for every positive integer $`k = 1, 2, 3, \dots`$ simply by stacking additional copies of $`E_8`$ or hyperbolic planes $`\mathrm{II}_{1, 1}`$. As vector arrays with an integer bilinear form, there is no upper dimension.
- **Reflective hyperbolic geometries hit hard, absolute ceilings.** Requiring mirror reflections to enclose a **finite-volume chamber** (so the walls tile hyperbolic space $`\mathcal{H}^n`$ cleanly without bleeding off to infinite volume past the boundary at infinity) terminates every branch of the ladder at a fixed dimension.

```mermaid
flowchart TD
    A["4D {3,4,3,4} · Base bulk (det −8)"]
    B["5D {3,3,3,4,3} · CEILING of all regular hyperbolic honeycombs (n = 5)"]
    C["7D E₆⁺⁺ = T₃,₃,₄ · Over-extended intermediary (unfolded parent, det −3)"]
    D["9D E₁₀ = II₉,₁ · CEILING of hyperbolic Eₙ Kac-Moody simplices (rank 10)"]
    E["17D II₁₇,₁ · CEILING of finite-wall even unimodular chambers (19 walls)"]
    F["21D Non-compact arithmetic sharp ceiling (Borcherds 1987 / Esselmann 1996)"]
    G["25D II₂₅,₁ = Λ₂₄ ⊕ II₁,₁ · Leech null-Weyl summit (infinite walls, infinite covolume)"]
    H["Rank 7 L₅,₂ -> Rank 12 II₁₀,₂ -> Rank 20 II₁₈,₂ -> Rank 28 II₂₆,₂ (2-reflective cap)"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
    A --> H
```

Every dimension count in this guide distinguishes the **ambient vector rank** from the **hyperbolic spatial dimension** $`n`$ of $`\mathcal{H}^n \subset \mathbb{R}^{n, 1}`$ (a signature $`(n, 1)`$ lattice has rank $`n + 1`$ and acts on $`n`$-dimensional hyperbolic space $`\mathcal{H}^n`$).

Bare integer arrays extend forever, while finite-volume mirror tilings of hyperbolic space are sharply bounded above.

---

## 2. Dimension 4 Ceilings

Before climbing past dimension 4, four independent ceilings already lock in the 4D honeycomb $`\{3, 4, 3, 4\}`$ as the base spatial bulk.

1. **Normed division algebras cap at 4D (associative) and 8D (total).** Hurwitz's theorem proves that unital real normed division algebras ($`N(xy) = N(x) N(y)`$) exist only in dimensions 1 ($`\mathbb{R}`$), 2 ($`\mathbb{C}`$), 4 ($`\mathbb{H}`$), and 8 ($`\mathbb{O}`$). Requiring associative grouping ($`(xy)z = x(yz)`$) drops the 8D octonions and caps out at 4D quaternions. Beyond dimension 8 (such as 16D sedenions), nonzero elements multiply to zero and the normed division property breaks permanently.
2. **Pairwise single-block isotropy isolates dimension 4.** Inside the $`n`$-dimensional ternary cube $`\{-1, 0, +1\}^n`$, canceling leading $`O(a^2)`$ wave-speed distortion on a constant-weight shell of weight $`k \ge 2`$ requires $`\sum x_1^4 = 3 \sum x_1^2 x_2^2`$. By elementary hyperoctahedral combinatorics, that ratio reduces to $`(n - 1) / (k - 1) = 3`$, or $`n = 3 k - 2`$, so pairwise vectors ($`k = 2`$) satisfy the balance only at $`n = 4`$. Inside fixed $`\{-1, 0, +1\}^4`$, [TernaryHypercube24CellIsotropyAndSpectrum.lean](../code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean) certifies that the 24-vector $`D_4`$ shell is the unique nonzero shell matching 12 against 12.
3. **Ideal pairwise hyperbolic walls break at dimension 5.** Cutting a block out of the Klein unit ball $`B^n`$ by pairwise inequalities $`|x_i| + |x_j| \le 1`$ ($`n \ge 3`$) puts axis tips at squared radius 1 and half-step corners $`(\pm 1/2, \dots, \pm 1/2)`$ at squared radius $`n / 4`$. Only at $`n = 4`$ do all $`8 + 16 = 24`$ corners sit on the boundary sphere ($`4 / 4 = 1`$), yielding the ideal right-angled 24-cell (which uniquely minimizes volume and facet count among ideal right-angled hyperbolic 4-polytopes by Kolpakov 2012). Among all regular 4D integer honeycombs, [paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex) proves that $`\{3, 4, 3, 4\}`$ is the sole symbol pairing a finite regular 4-polytope cell with flat 3D cubic horospheres $`\{4, 3, 4\}`$. At every $`n \ge 5`$, $`n / 4 > 1`$ pushes those half-step corners strictly past infinity.
4. **Compact right-angled hyperbolic tilings end at dimension 4.** Dropping regularity completely and asking only for a **compact** (all vertices finite, zero cusps) right-angled hyperbolic polyhedron in $`\mathcal{H}^n`$, Vinberg (1985) proved that **none exist in any dimension $`n \ge 5`$**. Dimension 4 (such as the compact right-angled 120-cell honeycomb $`\{5, 3, 3, 4\}`$) is the absolute roof for compact right-angled hyperbolic tilings.

Dimension 4 already acts as a four-way roof where associative normed composition, single-block pairwise isotropy, ideal pairwise walls, and compact right-angled hyperbolic tilings all terminate.

---

## 3. Dimension 5 Roof for Regular Honeycombs

Stepping up one dimension from 4D to 5D lifts the 24-cell honeycomb $`\{3, 4, 3, 4\}`$ into the ideal 5-orthoplex honeycomb $`\{3, 3, 3, 4, 3\}`$. Every 4D wall mirror equals a three-mirror conjugate $`R_{n_+} R_{n_-} R_{n_+}`$ of 5D reflections, and [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean) certifies the global Coxeter embedding $`[3, 4, 3, 4] \subset [3, 3, 3, 4, 3]`$ on the short-root hyperplane $`v_0^\perp`$ via explicit Coxeter words.

The ladder of **regular hyperbolic honeycombs** stops dead right here at dimension 5.

### Exact Classification (Coxeter 1956)

A regular $`n`$-dimensional honeycomb with Schläfli symbol $`\{p_1, p_2, \dots, p_n\}`$ has finite hyperbolic volume if and only if **both** its building-block cell $`\{p_1, \dots, p_{n-1}\}`$ and its vertex figure $`\{p_2, \dots, p_n\}`$ are either **spherical** (finite regular polytopes) or **Euclidean** (flat infinite grids). If either sub-symbol is already hyperbolic, vertices or cell centers lie strictly outside the hyperbolic ball (hyperideal), slicing off open faces and forcing infinite volume.

| Hyperbolic dimension $`n`$ | Compact regular honeycombs | Paracompact regular honeycombs | Examples |
| ---: | ---: | ---: | :--- |
| 2 | $`\infty`$ | $`\infty`$ | All $`\{p, q\}`$ with $`p, q \in \{3, 4, \dots, \infty\}`$ and $`1/p + 1/q < 1/2`$ |
| 3 | 4 | 11 | Compact $`\{4, 3, 5\}`$, paracompact $`\{3, 3, 6\}`$, $`\{4, 4, 3\}`$, $`\{6, 3, 3\}`$ |
| 4 | 5 | **2** | Compact $`\{5, 3, 3, 4\}`$ and 4 others, paracompact $`\{3, 4, 3, 4\}`$ and its dual $`\{4, 3, 4, 3\}`$ |
| **5** | **0** | **5** | $`\{3, 3, 3, 4, 3\}`$, $`\{3, 4, 3, 3, 3\}`$, $`\{3, 4, 3, 3, 4\}`$, $`\{4, 3, 3, 4, 3\}`$, $`\{3, 3, 4, 3, 3\}`$ |
| $`\mathbf{n \ge 6}`$ | **0** | **0** | **None exist in mathematics** |

In dimension 4, only **two** paracompact regular honeycombs exist at all: $`\{3, 4, 3, 4\}`$ (finite 24-cell blocks with ideal flat 3D cubic cusps) and its dual $`\{4, 3, 4, 3\}`$ (infinite horospherical flat cubic cells meeting around finite 24-cell vertices). In dimension 5, all five paracompact symbols survive solely because dimension 4 possesses one exceptional regular family that vanishes in higher dimensions: the 24-cell $`\{3, 4, 3\}`$ and its flat Euclidean 4D tilings $`\{3, 3, 4, 3\}`$ and $`\{3, 4, 3, 3\}`$.

### Direct Proof That Zero Regular Hyperbolic Honeycombs Exist for $`n \ge 6`$

Check every candidate length-$`n`$ Schläfli symbol $`\{p_1, p_2, \dots, p_n\}`$ in dimension $`n \ge 6`$ directly. Both its length-($`n - 1`$) prefix $`\{p_1, \dots, p_{n-1}\}`$ (cell) and its length-($`n - 1`$) suffix $`\{p_2, \dots, p_n\}`$ (vertex figure) must be either an $`n`$-dimensional regular spherical polytope or an ($`n - 1`$)-dimensional regular Euclidean honeycomb:

1. For every $`n \ge 6`$, there are only **three** $`n`$-dimensional regular spherical polytopes (each having symbol length $`n - 1 \ge 5`$): the simplex $`\{3^{n-1}\}`$, the hypercube $`\{4, 3^{n-2}\}`$, and the orthoplex $`\{3^{n-2}, 4\}`$.
2. For every $`n - 1 \ge 5`$, there is only **one** ($`n - 1`$)-dimensional regular Euclidean honeycomb (also of symbol length $`n - 1 \ge 5`$): the flat cubic grid $`\{4, 3^{n-3}, 4\}`$. (The exceptional 4D 24-cell tilings $`\{3, 3, 4, 3\}`$ and $`\{3, 4, 3, 3\}`$ have length 4 and no analogue for $`n - 1 \ge 5`$.)
3. Every allowed length-($`n - 1`$) symbol consists exclusively of 3s and 4s, with 4s permitted **only in the first or last entry**. Any 4 placed in an interior slot $`p_2, \dots, p_{n-1}`$ of $`\{p_1, \dots, p_n\}`$ lands strictly inside the interior of either the prefix or the suffix (for instance, $`p_2 = 4`$ sits at slot 2 of the length-($`n - 1`$) prefix, violating rules 1 and 2).
4. Every interior entry $`p_2, \dots, p_{n-1}`$ must equal 3, leaving only four possible length-$`n`$ symbols:
   - $`\{3, 3, \dots, 3\}`$ (spherical simplex, positive curvature)
   - $`\{4, 3, \dots, 3\}`$ (spherical hypercube, positive curvature)
   - $`\{3, \dots, 3, 4\}`$ (spherical orthoplex, positive curvature)
   - $`\{4, 3, \dots, 3, 4\}`$ (flat Euclidean cubic grid, zero curvature)
5. **Zero hyperbolic candidates remain.** Not a single finite-volume regular hyperbolic honeycomb exists in dimension 6, 7, 100, or any $`n \ge 6`$.

### Dropping Regularity for Right-Angled Polyhedra

Even if you abandon regular cells completely and allow arbitrary irregular **finite-volume right-angled hyperbolic polyhedra** (where every pair of intersecting walls meets at 90°, permitting ideal cusps):

- Compact right-angled polyhedra vanish for $`n \ge 5`$ (Vinberg 1985).
- Finite-volume cusped right-angled polyhedra are explicitly known up to $`n = 8`$ (Potyagailo and Vinberg 2005).
- Dufour (2010) proved unconditionally that **zero** finite-volume right-angled hyperbolic polyhedra exist in any dimension $`n \ge 13`$.

Every regular hyperbolic grid in mathematics stops dead at **5D $`\{3, 3, 3, 4, 3\}`$**, and even irregular right-angled finite-volume grids vanish completely by dimension 13.

---

## 4. Rank 10 Roof for Hyperbolic Simplices and Kac-Moody Algebras

To climb higher than 5D regular honeycombs, drop both regularity and 90° walls and look at general **finite-volume hyperbolic Coxeter simplices** and **hyperbolic Kac-Moody algebras**, where walls meet at arbitrary submultiples of $`\pi`$ (such as 60° and 90°) and enclose a finite-volume simplex in $`\mathcal{H}^n`$.

Combining [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean) (`{3, 4, 3, 4} ⊂ {3, 3, 3, 4, 3}`), [E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean](../code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean) (`{3, 3, 3, 4, 3} ⊂ E_6^{++} = T_{3, 3, 4} ⊂ E_{10}`), and their composed `BigInt` laboratory [e10-unimodular-parent-and-e6-a2-unification.md](e10-unimodular-parent-and-e6-a2-unification.md) certifies the exact four-tier primitive chain:

$$
\{3, 4, 3, 4\} \subset \{3, 3, 3, 4, 3\} \subset E_6^{++} = T_{3, 3, 4} \subset E_{10} = \mathrm{II}_{9, 1} = E_8 \oplus \mathrm{II}_{1, 1}.
$$

Attaching one extra mirror node at a time to the long tail of $`E_8`$ yields four distinct geometric regimes:

| Algebra | Rank | Signature | Determinant | Geometric type | Fundamental chamber in $`\mathcal{H}^{r-1}`$ |
| :--- | ---: | :--- | ---: | :--- | :--- |
| $`E_8`$ | 8 | (8, 0) | +1 | Finite (spherical) | Spherical simplex on $`S^7`$ (240 minimal vectors) |
| $`E_9 = E_8^{(1)}`$ | 9 | (8, 0, 1) | 0 | Affine (Euclidean) | Flat simplex in $`\mathbb{R}^8`$ |
| $`\mathbf{E_{10} = \mathrm{II}_{9, 1}}`$ | **10** | **(9, 1)** | **−1** | **Hyperbolic** | **Finite-volume 10-wall simplex in $`\mathcal{H}^9`$ ($`\rho^2 = -1{,}240`$)** |
| $`E_{11}`$ | 11 | (10, 1) | −2 | Indefinite (non-hyperbolic) | Infinite volume in $`\mathcal{H}^{10}`$ (hyperideal vertices past light cone) |

Why does $`E_{10}`$ cap the hyperbolic Kac-Moody series?

A symmetrizable indecomposable Cartan matrix is **hyperbolic** if and only if it has signature $`(r - 1, 1)`$ AND deleting **any** single node leaves a diagram whose connected components are strictly finite or affine (which geometrically means every vertex of the Coxeter simplex lies inside or on the boundary of $`\mathcal{H}^{r-1}`$, keeping its hyperbolic volume finite).

- Delete node $`\alpha_0`$ from $`E_{10}`$ and you obtain affine $`E_9`$ (one ideal cusp on the boundary of $`\mathcal{H}^9`$). Delete any of the other 9 nodes and you obtain strictly finite spherical diagrams (9 finite interior vertices). Thus $`E_{10}`$ encloses a finite-volume simplex in $`\mathcal{H}^9`$ with timelike Weyl vector norm $`\rho_{E_{10}}^2 = -1{,}240 < 0`$.
- Delete the new tail node from $`E_{11}`$ and you are left with $`E_{10}`$, which is already hyperbolic rather than finite or affine. That forces the opposite vertex of the putative 11-wall simplex strictly **outside** the light cone (hyperideal), blowing its volume in $`\mathcal{H}^{10}`$ to infinity.

Both **finite-volume hyperbolic Coxeter simplices** and **crystallographic hyperbolic Kac-Moody algebras** hit the exact same dimensional ceiling (while remaining distinct classes, because non-crystallographic simplices with $`\pi / 5`$ angles such as $`[5, 3, 6]`$ in $`\mathcal{H}^3`$ and compact $`[5, 3, 3, 3]`$ in $`\mathcal{H}^4`$ are not Kac-Moody Cartan matrices):

- **Compact hyperbolic Coxeter simplices.** Exist only up to dimension $`n = 4`$ (5 in $`\mathcal{H}^4`$, zero for $`n \ge 5`$, Lannér 1950).
- **Finite-volume cusped hyperbolic Coxeter simplices and hyperbolic Kac-Moody algebras.** Both cap out at hyperbolic dimension $`n = 9`$ (rank 10), with zero in any dimension $`n \ge 10`$ (rank $`\ge 11`$, Koszul 1967 and Chein 1969 for simplices, Li 1988 and Kac 1990 for the 4 maximal rank-10 hyperbolic Cartan matrices corresponding to 3 Coxeter simplices in $`\mathcal{H}^9`$). $`E_{10}`$ sits directly on that rank-10 roof.

Even dropping regular cells for arbitrary simplex mirror chambers stops at rank 10 ($`E_{10}`$ in $`\mathcal{H}^9`$).

---

## 5. Unimodular Reflective Ladder and the Leech Summit

What happens if you drop simplices too and allow **any** hyperbolic mirror chamber generated by norm-2 reflections of an even unimodular Lorentzian lattice $`\mathrm{II}_{n, 1}`$?

Because positive-definite even unimodular lattices exist **only in dimensions divisible by 8** ($`8, 16, 24, 32, \dots`$), even unimodular Lorentzian lattices take the form:

$$
\mathrm{II}_{8k + 1, 1} \cong E_8^{\oplus k} \oplus \mathrm{II}_{1, 1} \qquad (k = 1, 2, 3, \dots).
$$

Each integer step $`k = 1, 2, 3, 4`$ behaves sharply differently.

### $`k = 1`$: $`\mathrm{II}_{9, 1} = E_{10}`$ (9D Hyperbolic, Rank 10)

- **Reflective finite chamber.** Bounded by 10 walls (the $`E_{10}`$ simplex), with finite index in $`O^+(\mathrm{II}_{9, 1})`$ and finite hyperbolic covolume.
- **Timelike Weyl vector.** $`\rho_{E_{10}}^2 = -1{,}240 < 0`$.

### $`k = 2`$: $`\mathrm{II}_{17, 1} = E_8 \oplus E_8 \oplus \mathrm{II}_{1, 1}`$ (17D Hyperbolic, Rank 18)

- **Reflective finite chamber.** Vinberg (1975) proved that $`W(\mathrm{II}_{17, 1})`$ still has finite index in $`O^+(\mathrm{II}_{17, 1})`$, enclosing a finite-volume polyhedron in $`\mathcal{H}^{17}`$ bounded by **19 mirror walls** (one wall more than a simplex).
- **Highest finite-wall even unimodular lattice.** For even unimodular $`\mathrm{II}_{n, 1}`$, finite-index reflectivity ends right here at $`n = 17`$. (For odd unimodular lattices $`\mathrm{I}_{n, 1}`$, Vinberg 1972 proved finite-wall reflectivity through $`n \le 17`$, Vinberg and Kaplinskaya 1978 extended it to $`n = 18, 19`$, and finite-index reflectivity fails permanently for all $`n \ge 20`$ by Vinberg 1975, Borcherds 1987, and Esselmann 1996.)

### $`k = 3`$: The Leech Summit ($`\mathrm{II}_{25, 1} \cong \Lambda_{24} \oplus \mathrm{II}_{1, 1}`$)

At $`k = 3`$ (25D hyperbolic space $`\mathcal{H}^{25}`$, rank 26), a singular boundary phenomenon occurs. Among the 24 positive-definite even unimodular lattices in dimension 24 (the Niemeier lattices), **exactly one** has **zero norm-2 vectors**: the **Leech lattice** $`\Lambda_{24}`$. In [E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean](../code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean#L4495-L4557), the code certifies $`\det = +1`$, positive-definiteness, unconditional $`N_2(\Lambda_{24}) = 0`$, Conway's null Weyl vector, and the $`q^2`$ coefficient $`196{,}560`$ of $`E_4^3 - 720 \Delta`$, while the companion TypeScript lab [e10-unimodular-parent-and-e6-a2-unification.md](e10-unimodular-parent-and-e6-a2-unification.md) enumerates the direct first nonzero shell $`N_4(\Lambda_{24}) = 196{,}560`$ and checks Borcherds' denominator identity through $`p^4 q^4`$.

Because $`\mathrm{II}_{25, 1}`$ is isomorphic both to $`E_8^{\oplus 3} \oplus \mathrm{II}_{1, 1}`$ and to $`\Lambda_{24} \oplus \mathrm{II}_{1, 1}`$, **Conway (1983)** proved that its norm-2 reflection group $`W(\mathrm{II}_{25, 1})`$ sits right on the light-cone boundary of reflectivity:

- **Not finite-index reflective.** By Vinberg (1975), $`\mathrm{II}_{25, 1}`$ is **already not reflective in the finite-index sense**: Conway showed $`O^+(\mathrm{II}_{25, 1}) = W(\mathrm{II}_{25, 1}) \rtimes \mathrm{Co}_\infty`$, where the chamber symmetry group $`\mathrm{Co}_\infty = \Lambda_{24} \rtimes \mathrm{Co}_0`$ contains the infinite translation lattice $`\Lambda_{24} \cong \mathbb{Z}^{24}`$. Hence $`W(\mathrm{II}_{25, 1})`$ has **infinite index** in $`O^+(\mathrm{II}_{25, 1})`$ and **infinite hyperbolic covolume** (which is why $`n = 25`$ does not contradict Esselmann's sharp $`n \le 21`$ ceiling for finite-volume non-compact arithmetic reflection groups below).
- **Single null Weyl vector organizes all infinitely many walls.** Its Weyl vector $`\rho_{25, 1} = (0 \mid 0, -1) \in \Lambda_{24} \oplus \mathrm{II}_{1, 1}`$ (equivalently $`(0, 1, 2, \dots, 24 \mid 70)`$ in the standard $`\mathbb{R}^{25, 1}`$ coordinate realization of $`\mathrm{II}_{25, 1}`$, via the unique nontrivial integer square-pyramid identity $`\sum_{m=0}^{24} m^2 = 4{,}900 = 70^2`$) is **strictly lightlike (null)**: $`\rho_{25, 1}^2 = 0`$. The infinitely many walls of its fundamental chamber stand in exact one-to-one bijection with every lattice point of $`\Lambda_{24}`$, and Borcherds (1992) proved that $`\mathrm{II}_{25, 1}`$ is the root lattice of the **Fake Monster Lie algebra**, governed by the weight-12 cusp form $`\Delta(\tau) = \eta(\tau)^{24}`$ and $`j(p) - j(q)`$.

### $`k \ge 4`$: Collapse Beyond the Leech Summit ($`\mathrm{II}_{33, 1}`$ and Above)

Above $`k = 3`$, even Conway's null-Weyl / Borcherds control disappears completely.

- **Modular weight cliff.** The Dedekind eta power $`\Delta(\tau) = \eta(\tau)^{24} = q \prod_{m=1}^{\infty} (1 - q^m)^{24}`$ has leading exponent $`24 / 24 = 1`$, matching the 24 transverse dimensions of $`\Lambda_{24}`$ so one null Weyl vector controls every norm-2 wall. At $`k = 4`$ ($`\mathrm{II}_{33, 1}`$, 32 transverse dimensions), $`32 / 24 = 4/3 > 1`$, breaking the weight-12 cusp match.
- **Combinatorial explosion of lattices.** Dimension 8 has 1 even unimodular lattice ($`E_8`$), dimension 16 has 2, and dimension 24 has 24 (the Niemeier lattices), whereas King (2003) proved that dimension 32 already contains **more than $`1.16 \times 10^9`$** distinct even unimodular lattices (and over $`10^7`$ with no norm-2 vectors). In $`\mathrm{II}_{33, 1}`$ and every higher $`\mathrm{II}_{8k + 1, 1}`$, no single Weyl vector or Borcherds denominator identity controls the wall chamber.

### Absolute Ceilings Across All Hyperbolic Reflection Groups

Dropping unimodularity completely and scanning **every conceivable finite-volume hyperbolic reflection group** in mathematics gives a complete staircase of hard ceilings:

| Class of hyperbolic reflection group in $`\mathcal{H}^n`$ | Exact ceiling $`n_{\max}`$ | Key theorem |
| :--- | :--- | :--- |
| Compact regular honeycombs | **4** | Coxeter (1956) |
| Compact right-angled polyhedra | **4** | Vinberg (1985) |
| Compact Coxeter simplices | **4** | Lannér (1950) |
| Finite-volume regular honeycombs (incl. paracompact) | **5** ($`\{3, 3, 3, 4, 3\}`$) | Coxeter (1956) |
| Finite-volume Coxeter simplices and hyperbolic Kac-Moody algebras | **9** ($`E_{10}`$, rank 10) | Koszul (1967), Chein (1969), Li (1988), Kac (1990) |
| Finite-volume right-angled polyhedra (incl. cusped) | $`\le 12`$ (highest known: **8**) | Potyagailo-Vinberg (2005), Dufour (2010) |
| Finite-wall even unimodular $`\mathrm{II}_{n, 1}`$ | **17** (19 walls) | Vinberg (1975) |
| Finite-wall odd unimodular $`\mathrm{I}_{n, 1}`$ | **19** | Vinberg (1972), Vinberg-Kaplinskaya (1978), Esselmann (1996) |
| **Non-compact arithmetic** finite-volume hyperbolic reflection groups | **21** (sharp, $`n \neq 20`$) | Borcherds (1987), Esselmann (1996) |
| Almost-reflective unimodular with null Weyl vector (infinite walls, infinite covolume) | **25** ($`\mathrm{II}_{25, 1}`$, Leech) | Conway (1983), Borcherds (1992) |
| **Compact** hyperbolic reflection groups (incl. non-arithmetic) and all arithmetic groups | $`\le 29`$ (highest known compact: **8**) | Vinberg (1984), Bugaenko (1992) |
| **Any** finite-volume hyperbolic reflection group (incl. non-arithmetic cusped) | $`\le 995`$ | Prokhorov (1986), Khovanskii (1986) |

Finite-wall even unimodular chambers end at **17D**, all non-compact arithmetic hyperbolic reflection groups end sharply at **21D**, Conway's infinite-wall null-Weyl summit ends at **25D**, all compact hyperbolic reflection groups vanish by **30D**, and every finite-volume hyperbolic reflection group in mathematics vanishes by **996D**.

---

## 6. The Parallel Signature-(m, 2) Parent Branch

In Section 6 of [space-as-closure-time-as-iteration.md](space-as-closure-time-as-iteration.md), the third column is the even rank-7 parent lattice $`L_{5, 2} = D_4 \oplus \mathrm{II}_{1, 1} \oplus \langle -2 \rangle`$ (determinant $+8$), which unifies the spatial $`(5, 1)`$ orthoplex slice $`L_{5, 1}`$ and the Lorentzian $`(4, 2)`$ causal slice $`L_{4, 2} = D_{3, 1} \oplus \mathrm{II}_{1, 1}`$ inside one integer quadratic form (certified in [UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean](../code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean)).

Adjoining one hyperbolic plane $`\mathrm{II}_{1, 1}`$ steps that causal branch up along the exact even unimodular mirror of the $`(n, 1)`$ ladder:

- **Rank 7 ($`L_{5, 2}`$, signature $`(5, 2)`$, det $+8$).** Minimal even parent uniting 5D spatial $`\{3, 3, 3, 4, 3\}`$ and 4D Lorentzian $`D_{3, 1} \oplus \mathrm{II}_{1, 1}`$ (whose 24 $`D_4`$ vectors split into 6 future light rays, 12 spacelike links, and 6 past light rays).
- **Rank 12 ($`\mathrm{II}_{10, 2} = E_8 \oplus 2\,\mathrm{II}_{1, 1} = E_{10} \oplus \mathrm{II}_{1, 1}`$, signature $`(10, 2)`$, det $+1$).** Minimal even unimodular signature $`(m, 2)`$ parent containing $`L_{5, 2}`$ (certified with $`\det = +1`$ in [UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean](../code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean#L3413-L3426), the lattice associated with 12D F-theory and $`O(10, 2; \mathbb{Z})`$ automorphic forms).
- **Rank 20 ($`\mathrm{II}_{18, 2} = E_8 \oplus E_8 \oplus 2\,\mathrm{II}_{1, 1}`$, signature $`(18, 2)`$, det $+1$).** Mirrors the $`k = 2`$ rung (the moduli lattice of elliptically fibered K3 surfaces with section and heterotic strings on $`T^2`$).
- **Rank 28 ($`\mathrm{II}_{26, 2} = \Lambda_{24} \oplus 2\,\mathrm{II}_{1, 1}`$, signature $`(26, 2)`$, det $+1$).** Mirrors the $`k = 3`$ Leech summit (governed by Borcherds' singular theta lift of $`1 / \Delta(\tau)`$, whose zero divisor on the 26-dimensional Hermitian symmetric domain for $`O(26, 2)`$ consists purely of reflection hyperplanes).

A **reflective modular form** on a signature $`(m, 2)`$ lattice is an automorphic form whose zero divisor is supported strictly on reflection hyperplanes (identified with Borcherds products when the lattice splits off two hyperbolic planes by Bruinier's converse theorem). **Shouhei Ma (2017)** proved that only finitely many even lattices of signature $`(m, 2)`$ ($`m \ge 7`$) are 2-reflective and that **no 2-reflective even lattice exists for $`m \ge 26`$ except $`\mathrm{II}_{26, 2}`$** (which caps even unimodular $`\mathrm{II}_{m, 2}`$ sharply at $`m = 26`$, rank 28, since every primitive reflection vector in an even unimodular lattice has norm 2). **Ma (2018)** further proved finiteness up to scaling for $`m \ge 4`$ for reflective modular forms of bounded vanishing order (or bounded slope). Beyond rank 28, $`\mathrm{II}_{8k + 2, 2}`$ persists only as an algebraic integer array with no reflective Borcherds lift.

The parallel signature $`(m, 2)`$ causal and automorphic branch mirrors the hyperbolic ladder rung for rung and terminates sharply at 26D (rank 28, $`\mathrm{II}_{26, 2}`$).

---

## 7. Why Every Branch Caps Out

Five seemingly separate areas of mathematics (Hurwitz division algebras, regular Coxeter honeycombs, hyperbolic Kac-Moody simplices, reflective hyperbolic lattices, and Borcherds reflective modular forms) all snap shut in low dimensions because **one underlying high-dimensional geometric bottleneck** acts across all of them:

1. **Corner explosion ($`\sqrt{n}`$ diagonal growth).** In $`n`$ dimensions, the distance from the center of a cube or orthoplex to its vertices grows as $`\sqrt{n}`$ relative to its face centers. That single square-root growth pushed the pairwise half-step corners from $`3/4 < 1`$ (inside the ball in 3D) to $`4/4 = 1`$ (ideal boundary in 4D) to $`5/4 > 1`$ (past infinity in 5D). Above dimension 5, regular cells cannot keep their vertices inside or on the boundary at infinity without flattening to zero curvature.
2. **Sphere equator concentration and dihedral pinching.** As dimension $`n`$ grows, almost all surface area of the unit sphere $`S^{n-1}`$ crowds into an exponentially thin band around any equator. Generic hyperplanes in high dimensions intersect at angles crowding toward 90°, starving polyhedra of the acute dihedral angles ($`\pi / 3`$, $`\pi / 4`$, $`\pi / 5`$) needed to close compact or finite-volume hyperbolic chambers.
3. **Nikulin's face-complexity bottleneck (the engine behind Vinberg 1984, Prokhorov 1986, Khovanskii 1986, and Dufour 2010).** For any simple (or edge-simple finite-volume) $`n`$-dimensional polyhedron, the Euler-Poincaré and Dehn-Sommerville face-counting equations prove **Nikulin's inequality (1981)**: the **average number of $`i`$-dimensional faces contained inside a $`k`$-dimensional face** ($`i < k \le \lfloor n / 2 \rfloor`$, such as the average number of edges around a 2-face) is strictly bounded above by a decreasing function of dimension $`n`$. Meanwhile, hyperbolic geometry forces a **lower bound** on low-dimensional face complexity (for instance, every right-angled hyperbolic 2-face must have at least 5 edges, whereas Nikulin's upper bound forces the average below 5 as soon as $`n \ge 5`$, immediately ruling out compact right-angled polyhedra in 5D and above). Past each ceiling dimension, the combinatorial upper bound drops strictly below the geometric lower bound, making finite-volume mirror chambers mathematically impossible.

In plain physical terms, high-dimensional space has too much diagonal reach in the corners and too little angle budget on the walls for mirrors to close a finite-volume tile.

---

## 8. Physical Scope Boundary for the Model

A strict boundary separates **mathematical existence of higher parent lattices** from the **physical dimension of the universe**.

- **Where physical dynamics live.** In the model, the dynamical experiential substrate is the **4D hyperbolic bulk $`\{3, 4, 3, 4\}`$** (with flat 3D cubic horosphere sheets $`\{4, 3, 4\}`$ forming the physical husk where ordinary 3D physics is read), paired directly with its **5D orthoplex parent $`\{3, 3, 3, 4, 3\}`$** (32 facets encoding the $`16_L \oplus 16_R`$ chiral generation weights and warped 5D hierarchy) and **rank-7 parent $`L_{5, 2}`$** (uniting spatial $`(5, 1)`$ and Lorentzian $`(4, 2)`$ causal slices).
- **What the higher reflective rungs mean.** $`E_{10}`$, $`\mathrm{II}_{10, 2}`$, $`\mathrm{II}_{17, 1}`$, $`\mathrm{II}_{25, 1}`$, and $`\mathrm{II}_{26, 2}`$ are **exact timeless algebraic containers**, not claims that physical space contains 10, 18, or 26 literal spatial dimensions. Their structural takeaway is that the reflection ladder above $`\{3, 4, 3, 4\}`$ does **not** drift upward into an arbitrary, featureless infinite hierarchy of higher regular grids. Every reflective class ends at a proved dimensional roof (4D compact right-angled, 5D regular hyperbolic, 9D hyperbolic $`E_n`$ simplex, 17D finite-wall even unimodular, 21D non-compact arithmetic, 25D null-Weyl Leech, 26D rank-28 unimodular reflective Borcherds), placing the model's 4D and 5D honeycombs near the base of a finite, self-terminating mathematical hierarchy.
- **What stays open.** Knowing that reflective parent lattices cap out at 5D (regular), 9D ($`E_{10}`$), 21D (non-compact arithmetic), and 25D ($`\mathrm{II}_{25, 1}`$) does not by itself force dynamics to run exclusively on the 4D $`\{3, 4, 3, 4\}`$ slice rather than on 5D $`\{3, 3, 3, 4, 3\}`$ or 9D $`E_{10}`$ (beyond Section 2's 4D constraints: associative $`\mathbb{H}`$, pairwise $`D_4`$ isotropy, and flat 3D $`\{4, 3, 4\}`$ horospheres). As documented in [e10-unimodular-parent-and-e6-a2-unification.md](e10-unimodular-parent-and-e6-a2-unification.md), neither $`E_{10}`$ nor $`\mathrm{II}_{25, 1}`$ alone fixes chiral orbifold projections or continuous Standard Model Yukawa couplings.

---

## 9. Epistemic Audit Table

| Rung or Claim | Exact Dimension | Epistemic Status | What Breaks One Step Higher |
| :--- | :--- | :--- | :--- |
| Associative normed division algebras ($`\mathbb{R}, \mathbb{C}, \mathbb{H}`$) | 4D (8D total) | **Classic theorem (Hurwitz)** | 8D $`\mathbb{O}`$ breaks associativity, and 16D+ breaks zero-divisor-free norm |
| Single-block pairwise $`D_4`$ isotropy ($`12 = 12`$) | 4D | **Combinatorics + Lean $`n = 4`$ theorem** ([TernaryHypercube24CellIsotropyAndSpectrum.lean](../code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean)) | $`n = 3k - 2`$ fails for $`k = 2`$ at every $`n \neq 4`$ |
| Ideal pairwise walls ($`n / 4 = 1`$) and unique flat 3D husk | 4D | **Exact theorems (Kolpakov 2012,** [paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex)**)** | At $`n \ge 5`$, half-step corners sit past infinity ($`n / 4 > 1`$) |
| Compact right-angled hyperbolic polyhedra | 4D | **Classic theorem (Vinberg 1985)** | Zero compact right-angled polyhedra exist for $`n \ge 5`$ |
| Finite-volume regular hyperbolic honeycombs ($`\{3, 3, 3, 4, 3\}`$) | 5D | **Classic theorem (Coxeter 1956)** + **Lean embedding** ([FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean)) | No 4D 24-cell analogue exists in 5D or higher, leaving zero regular hyperbolic tilings for $`n \ge 6`$ |
| Hyperbolic Coxeter simplices and hyperbolic Kac-Moody algebras ($`E_{10}`$) | 9D (rank 10) | **Classic theorems (Koszul, Chein, Li, Kac)** + **Lean verification** ([E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean](../code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean)) | $`E_{11}`$ deletes to hyperbolic $`E_{10}`$, giving hyperideal vertices and infinite volume |
| Finite-volume cusped right-angled polyhedra | $`\le 12`$D (known: 8D) | **Classic theorems (Potyagailo-Vinberg 2005, Dufour 2010)** | Nikulin face-count contradiction eliminates all $`n \ge 13`$ |
| Finite-wall unimodular chambers ($`\mathrm{II}_{17, 1}`$, $`\mathrm{I}_{19, 1}`$) | 17D even / 19D odd | **Classic theorems (Vinberg 1972, 1975, Vinberg-Kaplinskaya 1978)** | Finite-wall unimodular chambers end at 17D even and 19D odd |
| Non-compact arithmetic finite-volume hyperbolic reflection groups | 21D (sharp, $`n \neq 20`$) | **Classic theorems (Borcherds 1987, Esselmann 1996)** | Zero non-compact arithmetic finite-volume reflection groups exist for $`n \ge 22`$ |
| Almost-reflective null-Weyl summit ($`\mathrm{II}_{25, 1}`$, Leech) | 25D (rank 26, infinite covolume) | **Classic theorems (Conway 1983, Borcherds 1992)** + **Lean $`\Lambda_{24}`$ ($`N_2 = 0`$) and TS $`N_4 = 196{,}560`$ checks** | Already infinite-index at 25D, and at $`\mathrm{II}_{33, 1}`$ ($`32/24 > 1`$) single null-Weyl control disappears |
| 2-reflective signature $`(m, 2)`$ even lattices ($`\mathrm{II}_{26, 2}`$) | 26D (rank 28) | **Classic theorems (Borcherds 1998, Ma 2017, 2018)** + **Lean $`L_{5, 2} \subset \mathrm{II}_{10, 2}`$ ($`\det = +1`$) verification** | No 2-reflective even lattice exists for $`m \ge 26`$ except $`\mathrm{II}_{26, 2}`$ |
| Compact hyperbolic reflection groups and general finite-volume groups | $`\le 29`$D / $`\le 995`$D | **Classic theorems (Vinberg 1984, Prokhorov and Khovanskii 1986)** | Zero compact or arithmetic reflection groups for $`n \ge 30`$, and zero finite-volume hyperbolic reflection groups at all for $`n \ge 996`$ |
| Bare algebraic lattices ($`\mathbb{Z}^n`$, $`D_n`$, $`\mathrm{II}_{8k+1, 1}`$) | $`\infty`$ (no cap) | **Algebraic fact** | Continues forever purely as vector lattices, without finite-volume mirror tilings |
