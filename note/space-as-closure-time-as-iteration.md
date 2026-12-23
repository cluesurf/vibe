# Space as Closure and Time as Iteration

*How experience, differentiation, and an infinite 4D hyperbolic spatial mesh hold together all at once, before time enters as unitary iteration.*

> **Scope.** Each piece below is tagged as a **starting postulate**, a **modeling principle**, a **definition**, an **exact theorem** (algebraic or machine-checked in Lean), or an **open physics wall**. Anyone can reject the experience-first starting postulates and still verify every mathematical claim from the algebraic axioms downward. For a rapid one-page map of the entire transformation chain from bare experience through every higher dimensional ceiling to unitary time, see [transformation-chain-from-experience-to-ceilings.md](transformation-chain-from-experience-to-ceilings.md).

---

## 1. The Core Distinction

A natural first picture of discrete physics imagines a universe building itself one piece at a time: an empty void waits for an initial fluctuation, births a first block, and grows outward layer by layer.

That picture fails three foundational principles:

1. **Pre-temporal circularity.** Waiting for an initial fluctuation already assumes elapsed time before the first event.
2. **A privileged spatial center.** Growing outward from block 1 singles out one special origin and an outer boundary edge.
3. **Broken global reversibility.** Birthing new blocks forward in time requires deleting blocks when running backward, destroying global bijective evolution.

Vibe Theory removes all three failures by separating two distinct mathematical operations:

- **Space is algebraic closure.** Finite local reflection relations determine the entire infinite honeycomb all at once as a Coxeter reflection group $`W = \langle S \rangle`$. Every layer, including the millionth shell, is algebraically implied with zero elapsed time and no center.
- **Time is dynamical iteration.** Once the infinite graph $`\mathcal{M} = \mathrm{Cay}(W, S)`$ (Section 3) is fixed, time enters through repeated application of a local unitary operator $`U`$ acting on quantum amplitudes over $`\mathbb{Z}[\zeta_9][1/6]`$ (Section 7): $`|\Psi_t\rangle = U^t |\Psi_0\rangle`$. What expands over time is not the mesh itself, but the strict causal reach $`d_W(g, h) \le |t|`$ of a local pattern of state updates spreading across an already infinite mesh of stationary blocks.

In this architecture, the 4D hyperbolic interior (*bulk*) is the experiential substrate itself, while slicing that bulk at an ideal point on its boundary at infinity (*cusp*) yields a flat 3D Euclidean cubic sheet (*husk*) where ordinary 3D physics is read.

| Concept | Space | Time |
| :--- | :--- | :--- |
| Mathematical operation | Group closure | Unitary iteration |
| Defining expression | $`W = \langle S \rangle`$ | $`\lvert \Psi_t \rangle = U^t \lvert \Psi_0 \rangle`$ |
| Metric | Word distance $`d_W(g, h) = \ell(g^{-1} h)`$ | Beat count $`\Delta t \in \mathbb{Z}`$ |
| Origin | No center ($`g \mapsto h g`$ isometry) | Bi-infinite $`\mathbb{Z}`$-orbit allowed |
| Relation to infinity | Infinite by implication of $`W`$ | Strict causal ball $`d_W(g, h) \le \lvert \Delta t \rvert`$ |

Here $`g, h \in W`$ denote blocks of the mesh and $`\ell(w)`$ denotes the minimum number of generators from $`S`$ needed to write a group element $`w \in W`$.

---

## 2. From Experience to Three States

Everything in Sections 2 through 6 holds all at once rather than happening one piece after another in time. We unpack the parts one by one only so each logical relation stays visible on the page.

### Experience Exists

*Starting postulate.*

Begin with two starting claims:

1. **Experience exists.** You can doubt whether external matter exists, whether memories match past events, or whether space and time are fundamental. Yet doubting itself is an experience. Strip away brains, objects, locations, and durations. What remains is bare experience itself, written $`\mathcal{E}`$.
2. **Monistic totality.** Nothing exists outside $`\mathcal{E}`$. The model adopts the foundational postulate that experience is primitive rather than produced afterward by inert matter.

### Why Differentiation Exists

*Starting postulate.*

Why does bare experience $`\mathcal{E}`$ carry differentiation at all instead of remaining a single featureless blank?

To experience or distinguish *anything* is already to have a difference: *this* rather than *not-this*. A completely uniform blank with zero difference anywhere is indistinguishable from no awareness at all. Because nothing exists outside $`\mathcal{E}`$ (monism), that difference sits inside $`\mathcal{E}`$ itself rather than coming from an outside observer or an earlier event. Difference is not added onto experience later. Experience and internal difference hold together all at once.

> **Boundary.** Treating awareness as inherently involving difference is a philosophical premise, not a deductive theorem of formal logic. Some contemplative traditions assert a pure, non-dual awareness with zero internal distinction. If featureless awareness is coherent, differentiation is not forced from experiential monism alone.

### Why Three States

*Modeling principles and exact cardinality theorem.*

Global difference rules out total blankness across all of $`\mathcal{E}`$. Expressing that difference as a discrete local state alphabet introduces four **modeling principles**:

1. **Distributed local channels.** Rather than collapsing all of $`\mathcal{E}`$ into a single indivisible global value, model differentiation across many local channels so distinct patterns can coexist side by side (whose spatial adjacency Sections 3 through 5 fix).
2. **Local neutrality ($`0`$).** Once channels are distributed, ruling out *global* blankness across all of $`\mathcal{E}`$ still allows a local rest state (written 0) meaning "no distinction expressed here", so local patterns can move, appear, and vanish instead of locking every channel into $`\pm 1`$ forever.
3. **Reversible polarity ($`r^2 = 1`$).** A difference has two opposing sides, and inside bare $`\mathcal{E}`$ neither side carries an external label privileging it over the other. Swapping the two sides is a symmetric reversal $`r`$ satisfying $`r(r(x)) = x`$: neutrality stays neutral ($`r(0) = 0`$), while any non-neutral state reverses into a different state.
4. **Minimality.** Take the smallest alphabet $`A`$ satisfying neutrality and reversibility so no unmotivated extra states are added at the base.

Before assuming opposite signs $`+1`$ and $`-1`$ already exist, test every smaller alphabet size using a single temporary placeholder $`a`$ for one non-neutral state (think of 0 as *blank* and $`a`$ as *active*):

1. **One element $`\{0\}`$ fails.** Every element equals blank 0, so no non-neutral state exists at all.
2. **Two elements $`\{0, a\}`$ fail.** Because $`r(0) = 0`$ (blank stays blank) and $`r(a) \neq a`$ (reversing active must change it), the only remaining state inside a two-element set would be $`r(a) = 0`$ (flipping active straight into blank). Flipping a second time then gives $`r^2(a) = r(0) = 0 \neq a`$ (you are stuck at blank and cannot get back to active), breaking reversibility ($`r^2 = 1`$, flipping twice must return to the start).
3. **Three elements $`\{0, a, r(a)\}`$ are the minimum.** The reversed state $`r(a)`$ must differ from both blank 0 and active $`a`$, proving $`|A| \ge 3`$ (at least three distinct tones). Larger symmetric sets such as $`\{-2, -1, 0, +1, +2\}`$ also work, so **minimality** uniquely selects three elements. Relabeling $`a = +1`$ and $`r(a) = -1`$ gives the local tone alphabet:

$$
A = \{-1, 0, +1\}, \qquad r(x) = -x.
$$

| Tone | Under reversal $`r(x) = -x`$ | Orbit under $`C_2 = \{1, r\}`$ |
| ---: | ---: | :--- |
| −1 | +1 | Exchanged polarity pair $`\{-1, +1\}`$ |
| 0 | 0 | Fixed neutral point $`\{0\}`$ |
| +1 | −1 | Exchanged polarity pair $`\{-1, +1\}`$ |

> **Boundary.** A free binary involution on $`\{-1, +1\}`$ has only 2 elements if local neutrality is dropped, and larger alphabets exist if minimality is dropped. Exactly three tones follow when distributed channels, local neutrality ($`r(0) = 0`$), reversible polarity ($`r(a) \neq a`$), and minimality hold together.

### Logical Co-Definition

*Exact algebraic fact and conceptual clarifier.*

Because $`r(0) = 0`$ (reversing neutral just hands back neutral), repeating reversal any finite number of times on 0 still returns 0 ($`r^k(0) = 0`$ for every $`k \ge 1`$).

Passing from local neutrality 0 to the full ternary alphabet $`\{-1, 0, +1\}`$ is not a dynamical event in which a calm universe waited and spontaneously flipped into −1 and +1 under reflection. Neutrality and its two opposing polarities are logically co-defined all at once. Nothing has happened in sequence.

At this point bare contrast, distributed channels, local neutrality, reversibility, and minimality hold together as one timeless piece, fixing the three-state local alphabet $`\{-1, 0, +1\}`$.

---

## 3. Infinite Space From Finite Rules

### Two Reflections Force Infinity

*Modeling principle and exact theorem.*

Section 2 fixed the *internal value-flip* involution $`r`$ acting on the tone alphabet $`A = \{-1, 0, +1\}`$ of a single channel. That single reflection generates only the two-element group $`C_2 = \langle r \mid r^2 = 1 \rangle = \{1, r\}`$: repeating $`r`$ merely alternates between $`r`$ and 1.

To organize many channels into **space** without importing a preexisting background box, we extend the only operation already present in Section 2: reversible flipping (reflection). One value-flip alone stays trapped at size 2, whereas composing multiple flips builds positions, neighbors, and distance straight out of the flips themselves (a **modeling principle of spatial reflection closure** generated by a finite family of spatial reflections $`S`$). Section 4 couples $`A`$ back to the geometry through the 4D ternary cube $`\{-1, 0, +1\}^4`$, and Section 7 couples $`A`$ back to the mesh as the local port tones carried at every block.

To see how finite reflection rules generate an infinite structure instantaneously with zero elapsed time, stand between two parallel mirrors facing each other in a hallway. When two mirrors meet at a corner (like a kaleidoscope at 90° or 60°), reflections wrap around a circle and return to you after a fixed count of bounces (a finite return order). When two facing mirrors never meet, there is no return loop at all: each bounce pushes your reflection deeper down the corridor forever. Put concretely on the real line, take **two** facing mirrors:

$$
\sigma_0(x) = -x \quad (\text{reflect across } 0), \qquad \sigma_1(x) = 2 - x \quad (\text{reflect across } 1).
$$

Check both directly:

- $`\sigma_0(\sigma_0(x)) = -(-x) = x`$, so $`\sigma_0^2 = 1`$.
- $`\sigma_1(\sigma_1(x)) = 2 - (2 - x) = x`$, so $`\sigma_1^2 = 1`$.
- Compose them: $`\sigma_1(\sigma_0(x)) = 2 - (-x) = x + 2`$ (a pure shift by +2).
- Repeat $`n`$ times: $`(\sigma_1 \sigma_0)^n(x) = x + 2 n`$ for every integer $`n \in \mathbb{Z}`$.

Because $`x + 2 n`$ never returns to $`x`$ for any nonzero integer $`n`$, the group generated by just those two reflections is already infinite (the infinite dihedral group $`\mathrm{Dih}_\infty`$):

$$
\mathrm{Dih}_\infty = \langle \sigma_0, \sigma_1 \mid \sigma_0^2 = \sigma_1^2 = 1 \rangle.
$$

How many seconds did it take for the millionth element $`(\sigma_1 \sigma_0)^{1{,}000{,}000}`$ to come into existence? None. Specifying two involutions whose product has no finite return relation already determines every integer power simultaneously. A computer takes time to enumerate the list, whereas the mathematical closure contains all of $`\mathrm{Dih}_\infty`$ at once.

In general, a **Coxeter group** is specified by a finite generating set $`S = \{s_1, \dots, s_k\}`$ obeying $`s_i^2 = 1`$ for every $`i`$ and pairwise relations $`(s_i s_j)^{m_{ij}} = 1`$ for distinct $`i \neq j`$, where $`m_{ij} \in \{2, 3, \dots, \infty\}`$ is the **minimal positive return order** of $`s_i s_j`$ (with $`m_{ij} = \infty`$ meaning no finite positive power equals 1). The **closure** $`W = \langle S \rangle`$ is the set of all finite compositions of generators modulo those defining relations.

| Minimal return order of $`\sigma_0 \sigma_1`$ | Resulting group closure | Size |
| :--- | :--- | ---: |
| $`\sigma_0 = \sigma_1`$ (same generator) | Single reflection $`C_2`$ | 2 |
| $`m = 2`$ (commuting mirrors) | Perpendicular pair $`C_2 \times C_2`$ | 4 |
| $`m = 3`$ | Triangle dihedral group $`\mathrm{Dih}_3`$ | 6 |
| $`m = 4`$ | Square dihedral group $`\mathrm{Dih}_4`$ | 8 |
| $`m = \infty`$ (no finite return) | Infinite dihedral group $`\mathrm{Dih}_\infty`$ | $`\infty`$ |

### Space From Relations

*Definition.*

Ordinarily we picture a mirror sitting inside a preexisting room. Coxeter group theory reverses that order: start strictly with the symbols $`S`$ and their composition rules, and **define** spatial geometry as the Cayley graph $`\mathcal{M} = \mathrm{Cay}(W, S)`$:

- **Location (block).** A group element $`g \in W`$ (an equivalence class of reflection words, representing one fundamental block of the mesh).
- **Direction (wall).** An elementary generator $`s_i \in S`$ (one exit wall of the block).
- **Adjacency.** Two blocks $`g`$ and $`g s_i`$ share the wall labeled $`s_i`$.
- **Distance.** The word metric $`d_W(g, h) = \ell(g^{-1} h)`$, the minimum number of elementary reflections connecting block $`g`$ to block $`h`$.
- **Local loop closure.** A commuting relation $`(s_i s_j)^2 = 1`$ means stepping across wall $`s_i`$ then $`s_j`$ lands on the same block as $`s_j`$ then $`s_i`$, closing a 4-block ring around a shared *ridge* (a codimension-2 face where two walls meet, which is a 2D triangle in the 4D 24-cell below).

Locations are defined by relationships all at once rather than placed inside an independent background box. We now have the three-state tone $`\{-1, 0, +1\}`$ paired with space as timeless reflection closure, where two disjoint mirrors already imply infinitely many positions simultaneously. The remaining geometric question is which finite mirror set $`S`$ and commutation rules select the model's 4D structure.

---

## 4. Four Dimensions and 24 Directions

Three distinct mathematical constraints converge simultaneously on the same local object: the 24-vector $`D_4`$ root system and its *self-dual* 24-cell polytope (meaning its vertices and facets have equal count, 24 each, and swap cleanly under geometric duality). Each constraint carries explicit hypotheses stated up front.

### Quaternions

*Modeling principle and Hurwitz theorem.*

Suppose elementary differentiations compose bilinearly with an identity element and a multiplicative positive-definite quadratic magnitude ($`N(0) = 0`$, $`N(x) > 0`$ for $`x \neq 0`$, and $`N(x y) = N(x) N(y)`$) so combining nonzero states can never collapse to zero and erase information (no zero divisors). Hurwitz's theorem proves there are exactly four finite-dimensional unital real normed division algebras: $`\mathbb{R}`$ (1D), $`\mathbb{C}`$ (2D), $`\mathbb{H}`$ (4D), and $`\mathbb{O}`$ (8D) ([Baez, *The Octonions*, arXiv:math/0105155](https://arxiv.org/abs/math/0105155)). Spatial steps and rotations must compose unambiguously regardless of grouping ($`(x y) z = x (y z)`$), otherwise a sequence of moves has no well-defined destination and cannot form a geometric group. That requirement of associativity eliminates the non-associative octonions $`\mathbb{O}`$ (leaving 1D, 2D, and 4D). Taking the **maximal associative** algebra (equivalently, the only associative one with non-commutative 3D/4D rotational structure, $`x y \neq y x`$) selects the quaternions $`\mathbb{H}`$, fixing 4 independent real components.

### The 24-Direction Isotropy Shell

*Machine-checked theorem.*

Conditional on $`n = 4`$, place the ternary alphabet $`\{-1, 0, +1\}`$ on four independent coordinates $`(x_1, x_2, x_3, x_4)`$. The full local state cube $`\{-1, 0, +1\}^4`$ has $`3^4 = 81`$ vectors partitioned by squared norm $`N(x) = x_1^2 + x_2^2 + x_3^2 + x_4^2`$ (equivalently, the shell *weight* $`k`$, the number of nonzero entries in $`x`$) via $`(1 + 2 z)^4 = 1 + 8 z + 24 z^2 + 32 z^3 + 16 z^4`$.

When discrete waves propagate across a flat 4D lattice with spacing $`a`$, leading directional speed distortion enters at order $`O(a^2)`$ through the fourth-order moment tensor $`\sum x_i x_j x_k x_l`$ summed over the stencil directions. Every constant-norm shell of $`\{-1, 0, +1\}^4`$ is invariant under signed coordinate permutations (*hyperoctahedral* symmetry), which automatically forces all odd moments and cross terms such as $`\sum x_1^3 x_2`$ to vanish. Canceling leading $`O(a^2)`$ directional anisotropy on a single-dock 4D stencil reduces to one exact spherical 5-design identity: $`\sum x_1^4 = 3 \sum x_1^2 x_2^2`$.

| Squared norm $`N(x)`$ | Vectors | Representative | $`\sum x_1^4`$ | $`3 \sum x_1^2 x_2^2`$ | Cancels 4D $`O(a^2)`$ anisotropy? |
| ---: | ---: | :--- | ---: | ---: | :--- |
| 0 | 1 | (0, 0, 0, 0) | 0 | 0 | Zero vector |
| 1 | 8 | (1, 0, 0, 0) | 2 | 0 | No (axis bias) |
| 2 | 24 | (1, 1, 0, 0) | **12** | **12** | **Yes (unique nonzero 5-design)** |
| 3 | 32 | (1, 1, 1, 0) | 24 | 48 | No |
| 4 | 16 | (1, 1, 1, 1) | 16 | 48 | No (diagonal bias) |

In [TernaryHypercube24CellIsotropyAndSpectrum.lean](../code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean), the code certifies that the 24-vector $`D_4`$ root shell $`\Phi = \{\pm e_i \pm e_j : 1 \le i < j \le 4\}`$ is the **unique nonzero** shell of $`\{-1, 0, +1\}^4`$ satisfying $`12 = 12`$. (As an elementary check across arbitrary dimension $`n`$ and shell weight $`k \ge 2`$, the hyperoctahedral ratio $`(n - 1) / (k - 1) = 3`$ holds only along $`n = 3 k - 2`$, so pairwise weight $`k = 2`$ independently isolates $`n = 4`$.)

Reflecting any 4D vector $`x`$ across the mirror plane perpendicular to a root $`\alpha \in \Phi`$ (where $`\alpha \cdot \alpha = 2`$ cancels the usual factor of 2 in the standard reflection formula) gives the fraction-free integer map $`w_\alpha(x) = x - (x \cdot \alpha)\alpha`$, called an internal Weyl reflection. Intuitively, each $`w_\alpha`$ just reshuffles the axes inside one block without changing distances: for $`\alpha = (1, -1, 0, 0)`$ it swaps the first two coordinates, and for $`\alpha = (1, 1, 0, 0)`$ it swaps and flips their signs. Every $`w_\alpha`$ leaves the 81-vector cube $`\{-1, 0, +1\}^4`$ intact, preserves squared length $`N(x)`$, and permutes the 24 directions of $`\Phi`$ cleanly onto themselves.

> **Scope boundary.** This 5-design cancellation is strictly a **single-dock 4D directional stencil** property (matching the flat $`D_4`$ tangent geometry over one dock and one beat). Flat $`D_4`$ box results do not carry over automatically to multi-beat curved $`\{3, 4, 3, 4\}`$ evolution, nor does 4D $`D_4`$ isotropy remove cubic ($`O_h`$) directional splitting on the 6-neighbor flat 3D horosphere husk $`\{4, 3, 4\}`$ (see Section 9).

### The Ideal 24-Cell

*Modeling principle and exact theorems.*

Even without invoking division algebras, test the pairwise root family $`D_n = \{\pm e_i \pm e_j : 1 \le i < j \le n\}`$ across free dimension $`n \ge 3`$. Inside the Klein unit ball model $`B^n = \{x \in \mathbb{R}^n : \Vert x \Vert^2 < 1\}`$ of $`n`$-dimensional hyperbolic space $`\mathcal{H}^n`$, cut out the dual polytope of $`D_n`$ by the $`2 n (n - 1)`$ half-spaces $`v \cdot x \le 1`$ ($`v \in D_n`$), equivalently:

$$
\lvert x_i \rvert + \lvert x_j \rvert \le 1 \qquad (1 \le i < j \le n).
$$

Inspect the two vertex families of this polytope directly:

1. **Signed coordinate axes:** $`(\pm 1, 0, \dots, 0)`$ ($`2 n`$ vertices). Squared Euclidean radius is always $`1^2 = 1`$, sitting directly on the ideal boundary sphere at infinity.
2. **Half-integer corners:** $`(\pm 1/2, \pm 1/2, \dots, \pm 1/2)`$ ($`2^n`$ vertices). Squared Euclidean radius is $`n \cdot (1/2)^2 = n / 4`$.

Require **every** vertex to be ideal (lying on the boundary sphere $`\Vert x \Vert^2 = 1`$), because only ideal vertices carry flat Euclidean horospheres where flat 3D physics can sit (finite vertices inside the ball close into curved spheres, while hyperideal corners past infinity chop off open missing faces):

$$
\frac{n}{4} = 1 \implies n = 4.
$$

| Dimension $`n`$ | Corner squared radius $`n / 4`$ | Corner location relative to $`\Vert x \Vert^2 = 1`$ |
| ---: | ---: | :--- |
| 3 | $`3/4`$ | Strictly inside the ball (finite vertices) |
| **4** | **1** | **Exactly on the boundary (all 24 vertices ideal)** |
| 5 | $`5/4`$ | Outside the ball (hyperideal: extends past infinity) |
| 6 | $`3/2`$ | Outside the ball (hyperideal: extends past infinity) |

Within the pairwise $`D_n`$ half-space family, dimension 4 is the unique dimension where both vertex families meet the hyperbolic boundary together, yielding $`8 + 16 = 24`$ ideal vertices and $`2 \cdot 4 \cdot 3 = 24`$ octahedral facets: the self-dual ideal right-angled 24-cell polytope. (Other half-space families exist in other dimensions, such as $`|x_1| + |x_2| + |x_3| \le 1`$ defining the ideal right-angled octahedron in $`\mathcal{H}^3`$, so restricting to pairwise $`D_n`$ walls in hyperbolic space is an explicit modeling choice.)

Two further geometric definitions make the resulting 4D honeycomb concrete:

- A **Schläfli symbol** $`\{p, q, r, s\}`$ compactly encodes a regular 4D honeycomb by pairing its building block (the 4-polytope $`\{p, q, r\}`$, here the 24-cell $`\{3, 4, 3\}`$) with its **vertex figure** ($`\{q, r, s\}`$, the 3D cross-section formed by all blocks meeting around one vertex, here the flat 3D cubic grid $`\{4, 3, 4\}`$).
- A **horosphere** in hyperbolic space $`\mathcal{H}^4`$ is a sphere of infinite radius tangent to a single ideal vertex (*cusp*) on the boundary at infinity. Even though the surrounding 4D space is negatively curved, the intrinsic geometry of a horosphere is exactly flat 3D Euclidean space. Slicing the 4D honeycomb $`\{3, 4, 3, 4\}`$ by a horosphere around an ideal cusp cuts the meeting 24-cells into an ordinary flat 3D cubic grid $`\{4, 3, 4\}`$.

Two exact theorems tighten the selection in dimension 4:

- Among all ideal right-angled hyperbolic 4-polytopes, the ideal 24-cell uniquely minimizes both volume and facet count ([Kolpakov, arXiv:1211.2944](https://arxiv.org/abs/1211.2944)).
- Among all regular 4D integer honeycombs $`\{p, q, r, s\}`$ ($`p, q, r, s \ge 3`$) without assuming hyperbolicity beforehand, exact evaluation of Coxeter minors over $`\mathbb{Z}[\sqrt{5}]`$ proves that $`\{3, 4, 3, 4\}`$ is the **sole** symbol pairing a finite regular 4-polytope block with a flat 3D Euclidean cubic horospheric vertex figure $`\{4, 3, 4\}`$, making both negative curvature and 24-cell self-duality automatic ([paper.tex](../text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/paper.tex)).

Across the chain so far, the three-state tone sits on four associative components ($`\mathbb{H}`$), where the unique nonzero 4D isotropic shell ($`D_4`$) and the unique ideal right-angled pairwise polytope ($`n / 4 = 1`$) lock in the self-dual 24-cell and its 24 walls, whose flat 3D horospheres uniquely select $`\{3, 4, 3, 4\}`$.

---

## 5. Why the Infinite Mesh Exists Automatically

*Modeling principle and exact theorems.*

One ideal 24-cell block implies the entire infinite spatial mesh simultaneously by pure algebra, with no sequential construction.

First keep two reflection groups strictly separate:

- The finite Weyl group $`W(D_4) = \langle w_\alpha : \alpha \in \Phi \rangle`$ (order 192, or $`W(F_4)`$ of order 1,152) reflects the 24 directions *into one another* inside a single block. That group is finite.
- To generate **space**, reflect across the **24 outer walls** of the hyperbolic 24-cell block.

Where do the 5D Lorentzian wall normals come from? Identify Section 4's Klein unit ball $`B^4 = \{x \in \mathbb{R}^4 : \Vert x \Vert^2 < 1\}`$ with the upper sheet of the unit hyperboloid $`\mathcal{H}^4 \subset \mathbb{R}^{4,1}`$:

$$
\mathcal{H}^4 = \{y = (y_1, y_2, y_3, y_4, y_5) \in \mathbb{R}^{4,1} : \langle y, y \rangle = -1,\quad y_5 > 0\},
$$

equipped with the Lorentzian inner product:

$$
\langle y, y' \rangle = y_1 y'_1 + y_2 y'_2 + y_3 y'_3 + y_4 y'_4 - y_5 y'_5.
$$

Radial projection maps any hyperboloid point $`y \in \mathcal{H}^4`$ onto the Klein ball via $`x = (y_1, y_2, y_3, y_4) / y_5`$ (with inverse $`y = (x, 1) / \sqrt{1 - \Vert x \Vert^2}`$). Multiplying Section 4's Klein wall inequality $`v \cdot x \le 1`$ ($`v \in \Phi`$) by $`y_5 > 0`$ gives:

$$
v \cdot (y_1, y_2, y_3, y_4) - y_5 \le 0 \iff \langle y, r_v \rangle \le 0, \qquad r_v = (v, 1).
$$

That single projection fixes the fifth coordinate 1, the Lorentzian minus sign on $`y_5`$, and the outward-pointing wall normal convention ($`\langle y, r_v \rangle \le 0`$ inside the block, $`\langle y, r_v \rangle = 0`$ on the wall). Four geometric facts follow directly by arithmetic.

### Wall Mirrors and Why Each Block Has Strictly 24 Neighbors

Why does every block connect to **exactly 24** neighbors (not 8, 16, or 25)? Cutting out one block by the 24 half-spaces $`v \cdot x \le 1`$ ($`v \in \Phi`$) leaves a 24-cell bounded by **exactly 24 flat 3D octahedral walls**, one perpendicular to each direction in $`\Phi`$. Under **wall-to-wall tiling** (a modeling principle: two blocks are directly adjacent if and only if they share a full 3D boundary wall, rather than hopping diagonally across vertices or non-locally across space), reflecting across a wall glues exactly one neighbor block onto its far side.

Compute $`\langle r_v, r_v \rangle = v \cdot v - 1 = 2 - 1 = +1`$. Each $`r_v`$ is a unit spacelike normal defining the hyperbolic wall reflection $`R_v(y) = y - 2 \langle y, r_v \rangle r_v`$: geometrically, $`R_v`$ mirrors every point of $`\mathcal{H}^4`$ straight across the wall $`\langle y, r_v \rangle = 0`$, flipping the current block onto its neighbor across that doorway (and mirroring twice lands right back where you started, $`R_v^2 = I`$). Because there are 24 walls and one reflection per wall, every block has strictly 24 direct neighbors.

### Why Each Wall Commutes With Strictly 8 Others (Four Wall-Pair Cases)

In the discrete reflection algebra itself, there are no continuous real-number angles. What matters algebraically is whether two wall reflections **commute** ($`R_v R_w = R_w R_v`$, meaning order does not matter and four blocks close a discrete loop). Pick one fixed wall, say $`v = (1, 1, 0, 0)`$, and compute its integer pairing $`\langle r_v, r_w \rangle = v \cdot w - 1`$ against all 23 other roots $`w \in \Phi \setminus \{v\}`$. Only four integer values occur ($`1, 0, -1, -2`$ for $`v \cdot w`$), partitioning all 23 other walls strictly into four algebraic classes (whose last column notes how each discrete relation embeds inside continuous real hyperbolic space $`\mathcal{H}^4`$):

| $`v \cdot w`$ | $`\langle r_v, r_w \rangle`$ | Count per wall | Discrete algebra of $`R_v R_w`$ | Continuous real $`\mathcal{H}^4`$ embedding |
| ---: | ---: | ---: | :--- | :--- |
| 1 | 0 | **8** | **Commuting** ($`R_v R_w = R_w R_v`$, $`(R_v R_w)^2 = I`$, 96 pairs total) | Intersecting perpendicular (90°) walls on a triangular ridge |
| 0 | −1 | **6** | Infinite order (parabolic) | Asymptotically parallel, touching only at an ideal cusp on $`\partial \mathcal{H}^4`$ |
| −1 | −2 | **8** | Infinite order (hyperbolic) | Disjoint ultraparallel walls at distance $`\mathrm{arcosh}(2)`$ |
| −2 | −3 | **1** | Infinite order (hyperbolic, opposite wall $`w = -v`$) | Disjoint opposite wall at distance $`d_{\mathcal{H}} = \mathrm{arcosh}(3)`$ |

Check the count directly on $`v = (1, 1, 0, 0)`$: the **8** walls with $`v \cdot w = 1`$ (zero integer pairing $`\langle r_v, r_w \rangle = 0`$) are the 8 vectors sharing one matching nonzero coordinate with $`v`$ ($`(1, 0, \pm 1, 0)`$, $`(1, 0, 0, \pm 1)`$, $`(0, 1, \pm 1, 0)`$, $`(0, 1, 0, \pm 1)`$). Strictly those 8 reflections commute with $`R_v`$, giving $`(24 \times 8) / 2 = 96`$ commuting pairs where 4 blocks close a $`C_2 \times C_2`$ loop around a shared ridge (in the continuous real $`\mathcal{H}^4`$ realization, those commuting pairs are the exact walls intersecting at 90°, while the remaining $`6 + 8 + 1 = 15`$ walls never intersect wall $`v`$ inside $`\mathcal{H}^4`$). Once wall-to-wall tiling and the 24-cell are fixed, the connectivity counts (24 neighbors per block, 8 commuting walls per wall, 96 commuting pairs) are forced by discrete integer arithmetic rather than chosen by hand.

### Arithmetic Proof of Infinity

Take the center of the reference 24-cell block $`e_t = (0, 0, 0, 0, 1) \in \mathcal{H}^4`$ and opposite walls $`v = (1, 1, 0, 0)`$ and $`-v = (-1, -1, 0, 0)`$ ($`\langle r_v, r_{-v} \rangle = -3`$). Apply the two reflections directly to $`e_t`$:

1. Since $`\langle e_t, r_{-v} \rangle = -1`$, reflecting across wall $`-v`$ gives:

$$
R_{-v}(e_t) = e_t - 2(-1)(-v, 1) = (-2 v, 3).
$$

2. Since $`\langle (-2 v, 3), r_v \rangle = -2(v \cdot v) - 3 = -4 - 3 = -7`$, reflecting next across wall $`v`$ gives:

$$
R_v(R_{-v}(e_t)) = (-2 v, 3) - 2(-7)(v, 1) = (12 v, 17).
$$

Notice that $`17 = 2(3^2) - 1 = \cosh(2\,\mathrm{arcosh}(3))`$. Just as bouncing between two parallel mirrors in a hallway pushes your reflection farther away without ever looping back, the composite $`T = R_v R_{-v}`$ acts on the invariant 2-plane spanned by $`(v / \sqrt{2}, 0)`$ and $`e_t`$ as a pure hyperbolic translation by $`2 d_{\mathcal{H}} = 2\,\mathrm{arcosh}(3)`$. Iterating $`n`$ times gives:

$$
(R_v R_{-v})^n(e_t) = \left(\sinh(2 n d_{\mathcal{H}})\,\frac{v}{\sqrt{2}},\quad \cosh(2 n d_{\mathcal{H}})\right),
$$

whose fifth coordinate $`y_5 = \cosh(2 n d_{\mathcal{H}})`$ takes the strictly increasing integer sequence $`1, 17, 577, 19{,}601, \dots`$ without bound. Every positive power maps $`e_t`$ to a distinct point of $`\mathcal{H}^4`$, embedding $`\mathrm{Dih}_\infty \hookrightarrow \langle R_v : v \in \Phi \rangle`$ and proving by pure arithmetic:

$$
\lvert \langle R_v : v \in \Phi \rangle \rvert = \infty.
$$

### The Full Honeycomb

Could long words of the 24 wall reflections accidentally close back up and collapse distant shells? **Poincaré's Polyhedron Theorem** rules that out: because all intersecting walls meet at exact submultiples of $`\pi`$ (specifically $`\pi/2`$) and the vertex links around every ideal cusp form complete flat Euclidean $`\{4, 3, 4\}`$ horospheres, the concrete reflection group $`\langle R_v : v \in \Phi \rangle \subset O^+(4, 1)`$ (the orthochronous hyperbolic isometry group preserving the upper sheet $`\mathcal{H}^4`$, including orientation-reversing reflections) tiles $`\mathcal{H}^4`$ without overlap and is **isomorphic** to the abstract right-angled Coxeter group (Ratcliffe, *Foundations of Hyperbolic Manifolds* and Davis, *The Geometry and Topology of Coxeter Groups*):

$$
W = \langle s_v,\, v \in \Phi \mid s_v^2 = 1,\, (s_v s_w)^2 = 1 \text{ when } v \cdot w = 1 \rangle.
$$

The complete block-adjacency honeycomb $`\{3, 4, 3, 4\}`$ is the Cayley graph $`\mathcal{M} = \mathrm{Cay}(W, S)`$ with $`S = \{s_v : v \in \Phi\}`$. Let $`c_n`$ denote the number of blocks at word distance $`n`$ from the reference block $`e`$, so the growth series is $`G(z) = \sum_{n=0}^{\infty} c_n z^n`$. Check the first shells directly:

- **Shell 0 ($`c_0 = 1`$):** the reference block $`e`$.
- **Shell 1 ($`c_1 = 24`$):** the 24 neighbor blocks $`s_v`$.
- **Shell 2 ($`c_2 = 456`$):** $`24 \times 24 = 576`$ two-letter words, minus 24 immediate cancellations ($`s_v^2 = 1`$) leaving 552, minus 96 duplicate commuting pairs ($`s_v s_w = s_w s_v`$) leaving **456** distinct blocks.
- **All shells at once:** In a right-angled Coxeter group, counting every distinct block at each distance reduces by inclusion-exclusion to the counts of mutually perpendicular wall clusters: (1 empty set, 24 walls, 96 orthogonal pairs, 96 orthogonal triples, and zero 4-tuples because no $`D_4`$ root has dot product 1 with three mutually dot-1 roots). Plugging (1, 24, 96, 96) directly into the Steinberg identity gives the exact growth series:

$$
\frac{1}{G(z)} = 1 - 24\frac{z}{1+z} + 96\left(\frac{z}{1+z}\right)^2 - 96\left(\frac{z}{1+z}\right)^3
\implies
G(z) = \frac{(1+z)^3}{1 - 21 z + 51 z^2 - 23 z^3} = 1 + 24 z + 456 z^2 + 8{,}376 z^3 + \cdots
$$

Every shell beyond $`n = 3`$ satisfies $`c_n = 21 c_{n-1} - 51 c_{n-2} + 23 c_{n-3}`$ with asymptotic growth factor $`\lambda \approx 18.2787`$. In [CuspGrowth.lean](../code/proof/Vibe/CuspGrowth.lean) and [RACGCartierFoataBijectionAndCensus.lean](../code/proof/Vibe/RACGCartierFoataBijectionAndCensus.lean), the code certifies the Cartier-Foata canonical-clique bijection, the exact cubic recurrence, and the growth rate, while [universe.ts](../test/universe.ts) independently checks the concrete $`O^+(4, 1; \mathbb{Z}[\sqrt{2}])`$ Coxeter BFS through radius 2 (`[1, 24, 456]`).

Why is there no spatial center? For any block $`h \in W`$, left multiplication $`L_h(g) = h g`$ (shifting every block label uniformly by $`h`$) moves the reference label $`e`$ onto $`h`$ ($`L_h(e) = h`$), keeps every wall neighbor matched ($`g \sim g s_v \iff h g \sim h g s_v`$), and leaves every distance unchanged ($`d_W(h g_1, h g_2) = \ell((h g_1)^{-1}(h g_2)) = \ell(g_1^{-1} g_2) = d_W(g_1, g_2)`$). Choosing $`e`$ is strictly choosing a coordinate label. Every single block sits at the center of the identical infinite hierarchy.

> **Boundary (universal closure vs finite-block quotients).** Finiteness is mathematically incompatible with the **universal (unquotiented) Coxeter closure** $`W`$ that faithfully tiles simply connected $`\mathcal{H}^4`$. Finite-index quotients of $`W`$ (producing non-compact finite-volume cusped 24-cell 4-manifolds whose dual block graph wraps around finitely while retaining flat 3-manifold cusp ends) still satisfy the 24 local wall relations. Taking the full universal closure $`W`$ with zero extra global identifications is a modeling principle: adding no extra wraparound rules keeps space open so reversible wake can drain outward instead of trapping inside a finite block graph.

The entire spatial substrate now stands all at once without a clock: bare contrast yields $`\{-1, 0, +1\}`$, four associative dimensions and ideal pairwise geometry fix the 24-cell, and lifting its 24 walls to the hyperboloid forces 96 right-angled ridges, opposite-wall boosts growing as $`1, 17, 577, 19{,}601, \dots`$, and the centerless infinite honeycomb $`\{3, 4, 3, 4\}`$ simultaneously.

---

## 6. Higher Timeless Embeddings

*Machine-checked theorems (canonical parent lattices).*

The 4D honeycomb $`\{3, 4, 3, 4\}`$ is not isolated, nor are its higher-dimensional parents bolted on arbitrarily. They are canonical parent lattices that already contain $`D_4`$ and $`\{3, 4, 3, 4\}`$ by exact algebraic inclusion, holding simultaneously alongside Section 5 rather than being built over elapsed time:

- **5D orthoplex parent $`\{3, 3, 3, 4, 3\}`$ and short-root slice.** Adding a fifth spatial axis extends $`D_4`$ to the 40-root $`D_5`$ system (associated with the spin group $`\mathrm{Spin}(10)`$) and the ideal 5-orthoplex (the 5D cross-polytope generalizing the 3D octahedron, with 10 vertices and $`2^5 = 32`$ facets whose five sign choices split by parity into $`16 + 16`$ chiral spinor weights). Its 32 unit wall normals in signature (5, 1) take the form $`n_s = \frac{1}{2}(s_1, s_2, s_3, s_4, s_5, 1)`$ ($`s_i = \pm 1`$). Picking $`n_+ = \frac{1}{2}(1, 1, 1, 1, 1, 1)`$ and $`n_- = \frac{1}{2}(1, 1, -1, -1, -1, 1)`$ gives $`\langle n_+, n_- \rangle = -1/2`$ and $`R_{n_+}(n_-) = n_- - 2(-1/2) n_+ = n_- + n_+ = (1, 1, 0, 0, 0, 1)`$, so every 4D wall reflection is already the conjugate $`R_{n_+ + n_-} = R_{n_+} R_{n_-} R_{n_+}`$ of 5D reflections (each 4D mirror flip equals three 5D mirror flips: reflect across $`n_+`$, then $`n_-`$, then $`n_+`$ again). In [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean), the code certifies orthogonality to a norm-2 short root $`v_0`$, exact Gram-matrix isometry onto the $`\{3, 4, 3, 4\}`$ Gram lattice (whose determinant −8 is proved in [PolarDeSitter3434CausalSetAndDTheoryQutrit.lean](../code/proof/Vibe/PolarDeSitter3434CausalSetAndDTheoryQutrit.lean)), and the divisibility relation $`2 r_0 = r_1`$ (from which lattice-index-1 span inside the determinant −4 orthoplex lattice follows directly, while explicitly disclaiming infinite-group Vinberg maximality, meaning no larger reflection group inside the stabilizer of $`v_0`$).
- **Even unimodular $`E_{10}`$ embedding.** The dual lattice $`D_4^*`$ consists of $`D_4`$ together with three half-integer offset classes ($`D_4^* / D_4 \cong C_2 \times C_2`$). Gluing two copies of $`D_4^*`$ along matching offset classes produces the self-dual, even-norm (even unimodular) $`E_8`$ lattice ($`240 = 24 + 24 + 3 \times 64`$ roots). Adjoining the rank-2 hyperbolic plane lattice $`\mathrm{II}_{1,1}`$ (bilinear form $`\bigl(\begin{smallmatrix} 0 & 1 \\ 1 & 0 \end{smallmatrix}\bigr)`$) yields $`E_{10} = \mathrm{II}_{9,1} = E_8 \oplus \mathrm{II}_{1,1}`$. In [E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean](../code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean), the code certifies nondegeneracy, orthogonality, and integer left-inverse primitivity for a $`\mathbb{Z}_2`$ folding inside $`E_{10}`$ embedding the rescaled 5D orthoplex Gram lattice alongside its orthogonal transverse complement $`D_4`$.
- **Even rank-7 parent lattice $`L_{5,2}`$.** The model's rank-7 integer parent lattice is the even lattice $`L_{5,2} = D_4 \oplus \mathrm{II}_{1,1} \oplus \langle -2 \rangle`$ (determinant 8, embedded in the rank-12 even unimodular lattice $`\mathrm{II}_{10,2}`$). In [UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean](../code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean), the code certifies two orthogonal hyperplane slices of $`L_{5,2}`$: the signature-(5, 1) slice $`L_{5,1}`$ (determinant −4, the 5D hyperbolic orthoplex honeycomb $`\{3, 3, 3, 4, 3\}`$) and the signature-(4, 2) Lorentzian slice $`L_{4,2} = D_{3,1} \oplus \mathrm{II}_{1,1}`$ (determinant +4), whose exact shared (4, 1) intersection inside $`L_{5,2}`$ is $`D_3 \oplus \mathrm{II}_{1,1}`$ (determinant −4, distinct from the separate $`v_0^\perp`$ slice $`\{3, 4, 3, 4\}`$ of $`L_{5,1}`$, which has determinant −8). Under the Minkowski norm $`x_1^2 + x_2^2 + x_3^2 - x_4^2`$ on $`D_{3,1}`$, the 24 minimal $`D_4`$ vectors split directly into 6 future null rays ($`x_4 = +1`$, norm 0), 12 spacelike links ($`x_4 = 0`$, norm +2), and 6 past null rays ($`x_4 = -1`$, norm 0), verified in [LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean](../code/proof/Vibe/LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean).

```mermaid
flowchart TD
    A["Even parent lattice L₅,₂ = D₄ ⊕ II₁,₁ ⊕ ⟨−2⟩ (det 8)"]
    B["Signature (5,1) slice L₅,₁: {3,3,3,4,3} parent (det −4)"]
    C["Signature (4,2) slice L₄,₂ = D₃,₁ ⊕ II₁,₁ (det +4)"]
    D["Short-root slice v₀⊥: {3,4,3,4} 24-cell bulk (det −8)"]
    E["Shared (4,1) intersection L₅,₁ ∩ L₄,₂ = D₃ ⊕ II₁,₁ (det −4)"]
    F["Flat 3D cusp horospheres {4,3,4} (husk)"]

    A --> B
    A --> C
    B --> D
    B --> E
    C --> E
    D --> F
```

### The Infinite Mesh Before Time

Four timeless facts hold together simultaneously before any clock runs:

1. **Distinction lives at the base, not after an earlier event.** Bare experience and internal difference hold together at once. Together with distributed channels, local neutrality 0, reversible reversal ($`r^2 = 1`$), and minimality, that fixes the local alphabet $`\{-1, 0, +1\}`$ with zero pre-temporal waiting.
2. **Dimension 4 and 24 directions lock together.** Maximal associative normed composition ($`\mathbb{H}`$), unique 4D spherical 5-design isotropy ($`D_4`$), and the ideal right-angled $`D_n`$ cell condition ($`n / 4 = 1`$) all converge on the self-dual 24-cell and its 24 walls.
3. **Simple arithmetic rules out finiteness.** Projecting those 24 walls onto the unit hyperboloid gives 96 perpendicular ridges and opposite walls separated by $`\mathrm{arcosh}(3)`$. Composing two opposite reflections already drives the block center from fifth coordinate 1 to 17, 577, 19,601, and onward without bound.
4. **Closure determines every layer and embedding simultaneously with no center.** Poincaré's Polyhedron Theorem identifies those 24 hyperbolic mirrors with the full Coxeter group $`W`$, fixing every shell count (1, 24, 456, 8,376, and every shell beyond) alongside its higher timeless embeddings ($`\{3, 3, 3, 4, 3\}`$, $`E_{10}`$, and $`L_{5,2}`$), while left multiplication $`g \mapsto h g`$ puts every block on identical footing.

None of those four items happens before another. For why this higher reflection ladder stops at fixed dimensional ceilings (5D regular honeycombs, rank-10 hyperbolic $`E_{10}`$, and the 25D Leech summit $`\mathrm{II}_{25, 1}`$) rather than climbing ad infinitum, see [dimensional-ceilings-of-the-reflection-ladder.md](dimensional-ceilings-of-the-reflection-ladder.md). Sequence enters for the first time below, when unitary iteration runs across this already complete honeycomb.

---

## 7. Time as Unitary Iteration

*Modeling principles and exact mechanism.*

Everything through Section 6 is timeless and simultaneous. Sequence enters here for the first time.

### Why the Beat Exists

Why does the honeycomb not sit frozen, and where do *before* and *after* come from? Each stationary block is linked across shared walls to its 24 immediate neighbors. Registering the states of those linked neighbors produces a new local state (the imprint of what was just read), which in turn changes what neighboring blocks register next. A configuration and the resulting imprinted configuration are distinct: that self-feeding map $`|\Psi_t\rangle \mapsto U |\Psi_t\rangle = |\Psi_{t+1}\rangle`$ directly creates an ordered discrete sequence ($`t \in \mathbb{Z}`$) of *before* and *after*.

Both locality and reversibility follow directly from what is already in place. Because there is no background box or hidden wire jumping across distant blocks, each block can only read what it actually touches: its own ports and the 24 neighbors sharing its walls. And because nothing exists outside $`\mathcal{E}`$, there is no external trash bin into which a distinction can vanish: two distinct states cannot merge and erase their difference, so the map preserves every distinction without loss ($`U^\dagger U = I`$). Because $`U`$ is strictly reversible, the beat rule by itself supplies the **ordering** ($`\dots, t - 1, t, t + 1, \dots`$) rather than a one-way wall. The experienced **forward arrow** comes from the geometry of that ordering: under initial conditions free of fine-tuned waves converging inward from deep in the 4D bulk, local interactions continually shed outgoing ripples into exponentially more bulk blocks ($`N_b \ge 18^b`$) while large-scale correlated patterns across many blocks (the only thing a physical record ever is, since no individual block stores any past history) build up strictly along the direction of spread.

> **Boundary.** Formalizing local reading and imprinting as a single synchronous unitary operator $`U`$ is a modeling principle, and the forward thermodynamic arrow still relies on asymmetric initial conditions rather than the reversible rule $`U`$ alone.

### How the Beat Runs

How does Section 2's ternary alphabet $`A = \{-1, 0, +1\}`$ connect to quantum evolution on the infinite mesh $`\mathcal{M}`$? Two concrete **dynamical modeling principles** specify the rule:

1. **Sparse excitations with a conserved role tag on 24-port docks.** Treat each 24-cell block of $`\mathcal{M}`$ as a 24-port computational site (called a **dock**), one port per wall generator $`s_v \in S`$. A basis configuration specifies finitely many nonzero excitations on specific `(dock, port)` slots against the infinite calm background where every unlisted port sits at neutral tone 0. This single-vacuum zero-excitation basis state is written $`|V_1\rangle`$. Each active $`\pm 1`$ tone also carries a globally conserved **role tag** so distinct wave species can recognize one another during local collisions without erasing identity (2 roles in the base Fock kernel of [bare-beat.ts](../code/rule/bare-beat.ts) and [FockBeat.lean](../code/proof/Vibe/FockBeat.lean), expanding to 9 roles in the multi-role scattering kernel of [CanonicalLinkBase.lean](../code/proof/Vibe/CanonicalLinkBase.lean)).
2. **Exact cyclotomic quantum amplitudes and unitary iteration.** Rather than evolving by a **local** classical permutation $`B : \Omega \to \Omega`$ on classical configurations $`\Omega = A^{W \times S}`$ (which cannot produce quantum phase interference, unitary amplitude splitting, or Bell violation) or by irreversible block birth, a quantum state $`|\Psi\rangle`$ is a finite-support linear combination of basis configurations with exact amplitudes in the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$. Denominators of 6 (powers of 2 and 3) close the exact half-coin and 12-line mixer arithmetic, while ninth roots of unity $`\zeta_9 = e^{2 \pi i / 9}`$ (with complex conjugation $`\zeta_9^\dagger = \zeta_9^{-1}`$ and $`\zeta_{18} = e^{i \pi / 9} = -\zeta_9^5 \in \mathbb{Z}[\zeta_9]`$) close the chiral and pair phase gates.

Time enters through repeated application of one strictly local **unitary quantum cellular automaton** $`U`$, proved unitary in [FockBeat.lean](../code/proof/Vibe/FockBeat.lean) and executed with exact zero-drift `BigInt` cyclotomic arithmetic in [bare-beat.ts](../code/rule/bare-beat.ts):

$$
|\Psi_t\rangle = U^t |\Psi_0\rangle, \qquad U^\dagger U = U U^\dagger = I.
$$

Each beat applies 8 local unitary layers built from 6 distinct gates (read right to left: apply chiral phase and half-coin, run the three commuting local interactions inside each stationary dock, undo half-coin and phase symmetrically, then swap port states across each shared wall with immediate neighbor docks):

$$
U = T_{\mathrm{stream}} \circ \Phi_{\mathrm{odd}} \circ D \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ D \circ \Phi_{\mathrm{odd}}.
$$

Here $`\Phi_{\mathrm{odd}}`$ is the odd-chiral 4-body phase, $`D`$ is the Strang-split antipodal-line half-coin (squaring to the full 2-port antipodal coin on lone lines, mixing each port with its single opposite port on each of the 12 antipodal lines), $`K`$ is the opposite-sign bounce, $`M_{\mathrm{pair}}(\zeta_{18})`$ is the 12-line / 24-port $`W(F_4)`$-isotropic pair mixer coupling identical pairs across all 12 antipodal lines, $`M_{\mathrm{meet}}`$ is the like-sign role meet, and $`T_{\mathrm{stream}}`$ is the one-wall neighbor coupling swapping facing port states across each shared wall between adjacent docks. Inside the symmetric outer bracket $`(\Phi_{\mathrm{odd}}, D)`$, the three interaction gates $`K`$, $`M_{\mathrm{pair}}(\zeta_{18})`$, and $`M_{\mathrm{meet}}`$ pairwise commute ([Gates.lean](../code/proof/Vibe/Fock/Gates.lean)). Applying the exact adjoints in reverse recovers $`|\Psi_{t-1}\rangle`$ from $`|\Psi_t\rangle`$ alone: there is only **one present** (the complete unitary amplitude state $`|\Psi_t\rangle`$) with zero stored history log and no hidden selector picking out a single path.

**Nothing physically moves across the mesh.** Every dock and shared wall sits completely still. On each beat, each stationary dock simply reads the states of its own 24 ports and the immediate neighbors linked across its 24 shared walls, updating into a new local tone and amplitude. What appears from the outside as a traveling wave or moving particle is a coordinated pattern of local state updates rippling across fixed blocks, like a wave crossing a screen whose pixels never leave their seats.

Three concrete consequences follow directly:

1. **Strict discrete causal light cone replaces mesh growth.** Because $`T_{\mathrm{stream}}`$ couples each stationary dock only to its immediate wall neighbors on each beat, any local change at dock $`g \in W`$ can influence only docks inside the exact causal ball $`\mathcal{C}_t(g) = \{h \in W : d_W(g, h) \le |t|\}`$ (shell sizes 1, 24, 456, 8,376 and cumulative volumes 1, 25, 481, 8,857) with zero amplitude outside $`|t|`$ hops. Forward support for all $`t \in \mathbb{N}`$ is certified in [Beat.lean](../code/proof/Vibe/Fock/Beat.lean), and exact one-wall adjoint coupling extends the bound symmetrically to $`t \in \mathbb{Z}`$. The expanding wake is causal spread across an already complete spatial closure, with zero block creation or destruction.
2. **Why the calm global vacuum stays stationary ($`U |V_1\rangle = |V_1\rangle`$).** On classical configurations $`\Omega = A^{W \times S}`$, let $`J : \Omega \to \Omega`$ be the global sign flip $`(J X)(g, s_v) = -X(g, s_v)`$ and let $`0_\Omega \in \Omega`$ be the everywhere-zero configuration. Global sign-flip symmetry $`B J = J B`$ immediately forces $`B(0_\Omega) = 0_\Omega`$ because $`0_\Omega`$ is the unique sign-fixed configuration. In quantum Hilbert space, sign-flip symmetry alone is not enough (symmetric superpositions like $`(|x\rangle + |-x\rangle)/\sqrt{2}`$ are also sign-invariant). Instead, $`U |V_1\rangle = |V_1\rangle`$ holds directly because every explicit local layer of $`U`$ acts as the identity on the zero-excitation sector ([Beat.lean](../code/proof/Vibe/Fock/Beat.lean)). Either way, confusing the local neutral tone $`0 \in A`$ with an earlier everywhere-neutral global state $`|V_1\rangle`$ is a category error. A bi-infinite unitary orbit $`t \in \mathbb{Z}`$ requires no first temporal event.
3. **The 4D experiential bulk and the flat 3D physical husk.** The 4D $`\{3, 4, 3, 4\}`$ bulk is the experiential substrate, while fixing an ideal cusp slices it along a horosphere into flat 3D Euclidean cubic sheets $`\{4, 3, 4\}`$ (the *husk*) where ordinary 3D physics is read. Choosing an ideal cusp picks one flat 3D reading frame, not a privileged center or boundary of the homogeneous 4D bulk. Behind every husk dock, the number $`N_b`$ of bulk blocks at horospheric depth $`b`$ grows exponentially. Of a cusp block's 24 octahedral walls, 6 touch the ideal cusp (spanning the 6 cubic directions of $`\{4, 3, 4\}`$) and 18 face into the bulk ($`N_1 = 18`$). At depth 2, those 18 downward walls split into 12 walls commuting with 2 cusp walls ($`24 - 1 - 2 = 21`$ exits) and 6 walls commuting with 0 cusp walls ($`24 - 1 = 23`$ exits), giving $`12 \times 21 + 6 \times 23 = 390`$ directed paths minus 60 commuting pairs strictly among the 18 downward walls, leaving $`N_2 = 330`$. Dividing $`G(z)`$ by the flat cubic horosphere stabilizer series $`W_p(z) = ((1+z)/(1-z))^3`$ gives the exact parabolic-coset growth series:

$$
W^p(z) = \frac{G(z)}{W_p(z)} = \frac{(1 - z)^3}{1 - 21 z + 51 z^2 - 23 z^3} = 1 + 18 z + 330 z^2 + 6{,}034 z^3 + \cdots
$$

For every depth $`b \ge 4`$ (with base cases 1, 18, 330, and 6,034 verified directly), its recurrence satisfies $`N_b - 18 N_{b-1} = 3(N_{b-1} - 18 N_{b-2}) + 3 N_{b-2} + 23 N_{b-3} \ge 0`$, proving $`N_b \ge 18^b`$ unconditionally for every bulk depth $`b \ge 0`$ ([CuspGrowth.lean](../code/proof/Vibe/CuspGrowth.lean)). Under initial conditions free of fine-tuned incoming bulk waves (the standard Loschmidt time-reversal boundary), this exponential bulk geometry gives reversible processes a built-in outgoing sink for scratch wake without deleting information or injecting randomness.

```mermaid
flowchart TD
    A["Experiential monism (postulate)"]
    B["Contrastive self-distinction (postulate)"]
    C["Channels, neutral 0, reversible r² = 1, minimality → {−1, 0, +1}"]
    D["Closure of 24 ideal D₄ mirrors → infinite W (modeling principle)"]
    E["Unitary cyclotomic beat Uᵗ over ℤ[ζ₉][1/6] (modeling principle)"]
    F["4D {3,4,3,4} bulk (experience) + 3D {4,3,4} husk (physics)"]
    G["Strict causal cones distance ≤ |Δt| (no block birth)"]
    H["Space (simultaneous closure)"]
    I["Time (sequential iteration)"]

    A --> B
    B --> C
    C --> D
    C --> E
    D --> E
    D --> F
    E --> G
    F --> H
    G --> I
```

Both registers are now in place: the centerless infinite honeycomb $`\{3, 4, 3, 4\}`$ holds all at once by algebraic closure, and time runs sequentially as exact unitary beats $`U^t`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ with strict causal cones, a stationary calm vacuum, and an $`N_b \ge 18^b`$ bulk sink behind every flat 3D husk dock.

---

## 8. What Physics the Model Supports

The honeycomb natively consists of blocks (24-port docks) joined across shared 3D walls (inter-dock edges). Results are tracked across three clear layers: the stripped-down **0-link restriction** ($`U_0`$, where only dock ports carry state and shared walls stay stateless), the **full link-bearing beat** ($`U_*`$, where those existing shared walls carry local phase-comparison gauge-link states between adjacent stationary docks), and **dynamical field, matter, and gravity models built on the canonical 4D $`D_4`$ and 5D $`\{3, 3, 3, 4, 3\}`$ parent geometry**. The parent geometry is already implied by algebraic inclusion (Section 6), while giving the existing shared walls dynamical link states in $`U_*`$ is the modeling layer that supports gauge bosons, spinors, and Bell nonlocality (which the stateless-wall restriction $`U_0`$ is proved unable to generate alone). Linked Lean files certify exact algebraic and structural theorems, while paired Rust and TypeScript suites run the dynamical and observational checks.

### Waves and Relativity

On a single 4D dock (or a flat 4D $`D_4`$ stand-in lattice), 24-direction $`D_4`$ propagation cancels ordinary $`O(a^2)`$ grid-axis speed distortion down to $`O(a^4)`$ at long wavelengths, and TypeScript lab simulations on the flat 4D $`D_4`$ stand-in verify interacting two-body bound states obeying relativistic energy-momentum dispersion and Lorentz length contraction (a flat-$`D_4`$ stand-in result that does not automatically transfer to multi-beat curved $`\{3, 4, 3, 4\}`$, see [IntegerBoostRigidityAndInteracting4DCausalNet.lean](../code/proof/Vibe/IntegerBoostRigidityAndInteracting4DCausalNet.lean)). On the Lorentzian slice $`L_{4,2} = D_{3,1} \oplus \mathrm{II}_{1,1}`$, the 24 $`D_4`$ vectors split into 6 future $`c = 1`$ light rays, 12 spacelike links, and 6 past light rays, supporting strictly causal unitary Dirac and Weyl walks with zero outside-cone leakage ([LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean](../code/proof/Vibe/LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean)). On the curved $`\{3, 4, 3, 4\}`$ bare beat $`U_0`$ itself, exact discrete time-reversal ($`T`$), charge-parity ($`CP`$), and combined $`CPT`$ symmetries hold alongside individual charge ($`C`$) and parity ($`P`$) breaking turning on at four interacting ripples ([bare-beat.ts](../code/rule/bare-beat.ts)). In everyday physics, this means waves propagate with a hard universal speed limit and relativistic motion rather than betraying square grid axes at long wavelengths, while left-right and matter-antimatter asymmetry turn on once four ripples collide.

### Light and Electromagnetism

Electromagnetic fields and light arise directly from the Abelian $`U(1)`$ shared-wall phase links of $`U_*`$ together with the $`D_4`$ wave geometry. Gauge-Higgs breaking keeps the photon strictly massless ($`M_\gamma = 0`$) under exact local Gauss-law conservation, paired with calibrated curved Maxwell Hodge-star structure on the 5D parent and $`c = 1`$ null light rays on $`L_{4,2}`$ ([StandardModelCore.lean](../code/proof/Vibe/StandardModelCore.lean), [CanonicalLinkRuleAndAutonomousBell.lean](../code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean), [FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.lean](../code/proof/Vibe/FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.lean)). In three dimensions, projecting the 24 $`D_4`$ directions gives an 18-neighbor reversible wave/FDTD stencil achieving exact 1-to-1 fourth-order rotational isotropy (versus 3-to-1 axis-vs-diagonal distortion on an ordinary cubic grid) with exact symplectic energy conservation and zero-snapshot rewind ([D4ReversibleFDTDAndRTM.lean](../code/proof/Vibe/D4ReversibleFDTDAndRTM.lean)), while atomic couplings support strictly unitary spontaneous photon emission and radiative absorption ([MultiscaleParticlesToAtoms.lean](../code/proof/Vibe/MultiscaleParticlesToAtoms.lean)). In everyday physics, light spreads evenly in every direction at one universal speed as massless electromagnetic waves emitted and absorbed by atoms, carrying electric and magnetic forces cleanly across space without an ether or irreversible energy loss.

### Spinors and Fermions

Every known elementary matter particle (quarks, electrons, muons, taus, and neutrinos) is a spin-1/2 fermion: it must pick up a minus sign under a full 360° ($`2 \pi`$) rotation and obey Pauli exclusion (two identical fermions cannot occupy the same state). The full link-bearing beat ($`U_*`$), where shared walls carry local phase-comparison (gauge-link) states between adjacent stationary docks, supports this uniformly across **every** Standard Model matter fermion: it lifts dock rotations to the binary tetrahedral double cover $`2T \subset \mathrm{SU}(2)`$ (giving exact $`-1`$ monodromy under a $`2 \pi`$ rotation), pairs with 3D Levin-Wen / Chen-Kapustin-Radicevic bosonization for antisymmetric particle exchange, and enforces zero double occupancy $`\psi(x, x) = 0`$ ([StandardModelCore.lean](../code/proof/Vibe/StandardModelCore.lean), [L42UnifiedCausalDynamicsAndLorentzBoundary.lean](../code/proof/Vibe/L42UnifiedCausalDynamicsAndLorentzBoundary.lean), [MultiscaleParticlesToAtoms.lean](../code/proof/Vibe/MultiscaleParticlesToAtoms.lean)). By contrast, the stripped-down stateless-wall restriction $`U_0`$ supports none of them because its odd-dimensional $`3^k`$ matrices forbid that sign twist. In plain terms, this gives solid matter its rigidity: every quark and lepton requires two full turns to return to itself and cannot stack into the same state, which is why ordinary matter takes up space instead of collapsing.

### Three Generations

The model accounts algebraically for **every known Standard Model matter particle and antiparticle**: all 6 quarks (up, down, charm, strange, top, and bottom in 3 colors), all 3 charged leptons (electron, muon, and tau), and all 3 neutrinos together with right-handed neutrino partners (48 Weyl fermions across three generations). One 5-orthoplex block in the parent honeycomb $`\{3, 3, 3, 4, 3\}`$ has $`2^5 = 32`$ facets whose five independent signs split by parity into $`16_L \oplus 16_R`$: one complete generation of 16 left-handed Weyl fermions together with their 16 antiparticle partners. All six perturbative and global gauge anomalies cancel simultaneously, obeying the exact $`\mathbb{Z}_6`$ quotient of $`(\mathrm{SU}(3)_C \times \mathrm{SU}(2)_L \times U(1)_Y) / \mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ ([StandardModelCore.lean](../code/proof/Vibe/StandardModelCore.lean)). Canonical $`S_3`$ block coloring and crystallographic $`T^6 / \mathbb{Z}_{12}`$ orbifold shifts organize all three mirror-free generations, while warped localization along the 5D hyperbolic depth generates hierarchical quark and lepton masses and CKM mixing ([T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.lean](../code/proof/Vibe/T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.lean), [FiveDBraneLoopUnificationAndPredictiveZ24Flavor.lean](../code/proof/Vibe/FiveDBraneLoopUnificationAndPredictiveZ24Flavor.lean)). Practically, the complete roster of known elementary matter particles drops out of the 32 faces of one 5D block instead of being invented piece by piece, and the three heavier copies (such as electron, muon, and tau) differ by where they sit along the warped 5D depth (while exact zero-parameter mass fits and a single coupled non-perturbative simulation of all 48 chiral fermions remain open).

### Forces and the Higgs

The link-bearing gauge sector covers **every known Standard Model force carrier and the Higgs**: the massless photon ($`U(1)`$), the three weak bosons $`W^+`$, $`W^-`$, and $`Z^0`$ ($`\mathrm{SU}(2)_L`$), all eight strong-force gluons ($`\mathrm{SU}(3)_C`$), and the composite Higgs boson. Because the shared walls connecting neighboring stationary docks carry local phase-comparison (gauge-link) states in $`U_*`$, the model natively supports exact local Gauss-law gauge invariance for these gauge groups ([CanonicalLinkRuleAndAutonomousBell.lean](../code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean)). Inside the 5D warped funnel, $`\mathrm{SO}(5) / \mathrm{SO}(4)`$ gauge-Higgs breaking keeps the photon strictly massless, gives massive $`W`$ and $`Z`$ bosons obeying the exact custodial mass ratio ($`\rho = 1`$), and realizes the Higgs doublet from the four center-odd $`\mathfrak{so}(5)`$ generators while clearing precision electroweak bounds ([StandardModelCore.lean](../code/proof/Vibe/StandardModelCore.lean), [CustodialSO5RS1AndNeutralLZPCompletion.lean](../code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean)). In everyday physics, forces act as local phase bookkeeping on the shared walls between neighboring blocks: light stays massless and reaches across the universe, gluons bind quarks tightly, and the weak nuclear force stays short-range because the Higgs gives the $`W`$ and $`Z`$ bosons mass.

### Confinement and Hadrons

On the 4D $`D_4`$ lattice, $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ gauge fields exhibit proved strong-coupling confinement and positive mass gaps, tightened across intermediate inverse couplings by $`W(F_4)`$ loop-orbit semidefinite bounds ([D4HighOrderLoopBootstrapSDP.lean](../code/proof/Vibe/D4HighOrderLoopBootstrapSDP.lean)). Composite hadrons appear as color-neutral bound mesons ([CanonicalLinkRuleAndAutonomousBell.lean](../code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean)), 3-quark baryon Y-junction flux tubes minimizing total string length via exact Fermat-Torricelli Steiner geometry ([MultiscaleParticlesToAtoms.lean](../code/proof/Vibe/MultiscaleParticlesToAtoms.lean)), and linear holographic glueball Regge spectra generated by coupled 5D Einstein-dilaton gravity ([NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.lean](../code/proof/Vibe/NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.lean)). Concretely, this captures why isolated quarks never appear in nature: pulling quarks apart stretches an unbreakable flux string between them, binding quarks into protons, neutrons, and mesons whose binding energy accounts for most of the mass of ordinary matter.

### Atoms and Chemistry

Stepping across $`\{3, 4, 3, 4\}`$ horosphere scale factors ($`\lambda_R = 3 + 2\sqrt{2}`$, reaching proton scale at 26 steps and atomic scale at 33 steps) connects microscopic beats to conservative 3D finite-volume fields with zero coarse-fine seam leakage, Pauli-enforced multi-electron orbitals (including two-electron helium $`1s\,2s`$ ortho-triplet and para-singlet exchange splitting), strictly unitary spontaneous photon emission and radiative capture conserving total system-plus-bath energy, and exact memoryless reversible multi-atom molecular motion ([MultiscaleParticlesToAtoms.lean](../code/proof/Vibe/MultiscaleParticlesToAtoms.lean)). Put simply, microscopic beats scale up to discrete electron shells, light emission and absorption between energy levels, and stable multi-atom bonding without breaking exact microscopic reversibility.

### Superposition and Schrödinger's Cat

Because states evolve unitarily with complex amplitudes in $`\mathbb{Z}[\zeta_9][1/6]`$, distinct paths add as complex amplitudes (double-slit interference), frequent probing produces exact Quantum Zeno survival freezing ([BornAndZeno.lean](../code/proof/Vibe/BornAndZeno.lean)), and the 24-cell $`D_4`$ directions themselves embed Cabello's 18-ray Kochen-Specker contextuality obstruction (9 primal $`D_4`$ roots and 9 dual 24-cell vertices), Peres-Mermin magic-square contextuality, and exact unitary no-cloning and no-deleting theorems ([QuantumContextualityNoCloningAndBornGPT.lean](../code/proof/Vibe/QuantumContextualityNoCloningAndBornGPT.lean)). What happens to **Schrödinger's cat** when a microscopic superposition couples to a macroscopic apparatus? There is no non-unitary collapse deleting one branch. As the interaction sheds outgoing ripples into the exponentially widening $`N_b \ge 18^b`$ bulk, off-diagonal interference drops strictly to zero on every local environment fragment while redundant classical copies of the outcome spread across the environment (Quantum Darwinism, [QuantumDarwinismAndNonamenableKMS.lean](../code/proof/Vibe/QuantumDarwinismAndNonamenableKMS.lean)). Inside the single unitary present $`|\Psi_t\rangle`$, both decohered macroscopic branches persist without interfering, so an observer inside a branch registers one definite outcome (an alive cat or a dead cat, never a smeared hybrid), weighted by squared amplitude (where bipartite marginal consistency and no-signaling force the unique $`q = 2`$ exponent, while single-shot branch weighting remains an explicit postulate, [QuantumContextualityNoCloningAndBornGPT.lean](../code/proof/Vibe/QuantumContextualityNoCloningAndBornGPT.lean)). In everyday terms, isolated quantum ripples interfere like waves, cannot be copied or assigned preexisting hidden values before measurement, and split cleanly into stable non-interfering macroscopic realities once coupled to a large environment.

### Entanglement and Error Correction

Under link-bearing $`U_*`$, entangled color-neutral meson patterns propagating across separate stationary docks violate Bell's CHSH inequality ($`\mathrm{CHSH} > 2`$) with zero superluminal signaling ([CanonicalLinkRuleAndAutonomousBell.lean](../code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean)). At the architectural level, the 4D $`D_4`$ and hyperbolic geometry natively supports single-shot ternary quantum error-correcting codes (qLDPC) protecting quantum memory against local noise ([D4LiftedQLDPCBB12Shootout.lean](../code/proof/Vibe/D4LiftedQLDPCBB12Shootout.lean)). In practice, distant particles stay genuinely entangled beyond any classical hidden-variable limit without sending faster-than-light signals, and the same 4D geometry naturally protects quantum information against local errors.

### Gravity and Black Holes

Projecting the 24 $`D_4`$ roots to three dimensions produces isotropic D3Q19 fluid dynamics that closes the 5D Bredberg-Keeler-Lysov-Strominger cutoff vacuum Einstein equations with zero fitted parameters ([FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.lean](../code/proof/Vibe/FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.lean)). On periodic 4D $`D_4`$ Regge and Cartan-Palatini complexes, curved-space diffeomorphism breaking is suppressed under radial refinement alongside discrete Faddeev-Popov Gribov-horizon restoration ([GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.lean](../code/proof/Vibe/GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.lean)), curved horizon entanglement obeys modular first laws with unitary Page-Petz recovery ([CurvedD4HorizonEntanglementAreaAndModularFlow.lean](../code/proof/Vibe/CurvedD4HorizonEntanglementAreaAndModularFlow.lean)), and calibrated dispersion and echo bounds are tested directly against 26 LIGO/Virgo/KAGRA (GWOSC O1 through O4b) mergers ([GWOSCO4StackAndTweezerQLDPCShootout.lean](../code/proof/Vibe/GWOSCO4StackAndTweezerQLDPCShootout.lean)). Companion Rust and Lean gravity modules also verify linearized massless spin-2 polarizations, Picard-Lefschetz conformal thimbles, 4D 24-cell causal dynamical triangulations ($`S^3 \times S^1`$), and spherical horizon collapse (detailed in [readme.md](../readme.md)). At the everyday level, large-scale flows and curved discrete geometry reproduce Einstein's gravitational equations, massless gravitational waves, and black hole horizons that scramble quantum information reversibly instead of destroying it.

### Cosmology and Thermodynamics

Warped 5D funnels generate an exponential geometric hierarchy between Planck and electroweak scales, support discrete Kaloper-Padilla global vacuum sequestering canceling radiative vacuum-energy shifts across 120 orders of magnitude, and pair with Rust/TS phenomenological audits opening a sterile-neutrino dark-matter corridor clearing LZ 2024 direct-detection bounds alongside Fibonacci two-axion dark-energy models tested against DESI DR2 (while non-phantom dark-energy walls remain open, see [BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.lean](../code/proof/Vibe/BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.lean), [DiscreteOrthoplexUnificationYukawaAndSequestering.lean](../code/proof/Vibe/DiscreteOrthoplexUnificationYukawaAndSequestering.lean), [CustodialSO5RS1AndNeutralLZPCompletion.lean](../code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean), and [readme.md](../readme.md)). Thermodynamically, the $`N_b \ge 18^b`$ bulk geometry provides a reversible hyperbolic sink for outgoing scratch wake, supporting reversible universal computation (interaction combinators) by exporting scratch wake outward without deleting information ([HyperbolicInteractionNetsAndPebbling.lean](../code/proof/Vibe/HyperbolicInteractionNetsAndPebbling.lean)). Taken together, the warped 5D depth explains why gravity is vastly weaker than the electroweak force and shields vacuum energy from runaway quantum shifts, while the exponentially widening 4D bulk lets heat and entropy disperse outward without erasing microscopic information.

| Physical sector | Intuitive realization in the model | Layer required | Remaining open wall |
| :--- | :--- | :--- | :--- |
| Waves and relativity | Single-dock/flat $`D_4`$ $`O(a^4)`$ isotropy and TS bound states, $`L_{4,2}`$ 6-ray walks, $`U_0`$ $`T / CP / CPT`$ | $`U_0`$ + flat $`D_4`$ / $`L_{4,2}`$ | Fixed-clock 3D husk $`O_h`$ radiative speed splitting |
| Light and electromagnetism | Massless $`U(1)`$ photon ($`M_\gamma = 0`$), 5D Maxwell Hodge star, isotropic 3D $`D_4`$ FDTD waves, unitary photon emission | $`U_*`$ + $`D_4`$ / 5D geometry | Full continuum 4D interacting QED limit |
| Spinors and fermions | $`2T \subset \mathrm{SU}(2)`$ $`-1`$ rotation twist, 3D bosonization exchange, Pauli exclusion | Link-bearing $`U_*`$ | Infinite-volume local non-Abelian chiral gauge measure |
| Quarks, leptons, 3 generations | 32 facets of 5-orthoplex ($`16_L \oplus 16_R`$), anomaly cancellation, $`S_3`$ / $`T^6/\mathbb{Z}_{12}`$ shifts | 5D orthoplex parent + orbifold | Zero-parameter precision fit of all 18 SM flavor parameters |
| Photons, $`W / Z`$, gluons, Higgs | Edge gauge links (local Gauss law), $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ breaking (massless photon, $`\rho = 1`$) | $`U_*`$ + 5D funnel | Full continuum 4D interacting QED and electroweak limit |
| Confinement, mesons, baryons | Strong-coupling $`D_4`$ mass gap, bound mesons, 3-quark Y-junctions, holographic glueballs | $`U_*`$ + $`D_4`$ gauge | Clay continuum $`a \to 0`$ 4D Yang-Mills mass gap proof |
| Atoms and chemistry | Horosphere scaling ($`\lambda_R = 3 + 2\sqrt{2}`$), helium exchange splitting, unitary emission | Multiscale $`D_4`$ coupling | Full unreduced 4D many-body atomic dynamics on $`\{3, 4, 3, 4\}`$ |
| Superposition and cat | Interference, Quantum Zeno, no-cloning, 18-ray $`D_4`$ contextuality, Quantum Darwinism decoherence | $`U_0`$ + $`N_b \ge 18^b`$ bulk | Single-shot Born branch weighting remains posited |
| Entanglement and QEC | Receiver-free meson Bell violation ($`\mathrm{CHSH} > 2`$), 4D ternary qLDPC codes | $`U_*`$ + 4D geometry | Born branch weighting remains posited |
| Gravity and black holes | 5D BKLS fluid-gravity, $`D_4`$ Regge and CDT, Page-Petz recovery, GWOSC bounds | 4D/5D gravity models | Full nonlinear 3+1D quantum gravity and exact $`1/4`$ BH entropy from beats |
| Cosmology and entropy | Warped hierarchy, sterile dark matter, axion alignment, sequestering, $`18^b`$ bulk sink | 5D funnel + bulk | Forward thermodynamic arrow requires low-entropy initial conditions |

Every major physical sector (waves, light and electromagnetism, spinors, three generations, force carriers, confinement, atoms, superposition and decoherence, Bell entanglement, discrete gravity, and cosmology) now maps cleanly onto either the 0-link restriction $`U_0`$, link-bearing $`U_*`$, or dynamical models on the canonical 4D/5D parent geometry, making the remaining boundaries below exact rather than vague.

---

## 9. Boundaries and Open Walls

### Why Both Dock Ports and Shared Walls Carry State

The honeycomb natively consists of blocks (24-port docks) joined across shared 3D walls (inter-dock edges). The full link-bearing model ($`U_*`$, Section 8) gives state to both: tones on the 24 dock ports and local phase-comparison (gauge-link) states on the shared walls connecting adjacent stationary docks, which directly supports dynamical spin-1 gauge bosons, spin-1/2 spinors, and Bell nonlocality ($`\mathrm{CHSH} > 2`$).

Section 7 presented the stripped-down **0-link restriction** ($`U_0`$), where tones live strictly on each dock's 24 ports while the shared walls stay stateless. Formal Lean no-go theorems on that stateless-wall restriction prove that $`U_0`$ alone cannot produce dynamical spin-1 gauge bosons ($`\mathbb{Z}_2^{216}`$ line-parity conservation formalized across 12 lines, 2 signs, and 9 roles in [CanonicalLinkBase.lean](../code/proof/Vibe/CanonicalLinkBase.lean), with 48 parities on the 2-role base kernel by the same argument), spin-1/2 spinors (odd $`3^k`$ determinant parity), or Bell violations (at 24-port isotropic dilution, $`\mathrm{CHSH} = (2\sqrt{2} + 1{,}058)/576 \approx 1.8417 < 2`$, certified strictly below 2 in [CanonicalUnifiedQCA.lean](../code/proof/Vibe/CanonicalUnifiedQCA.lean)). That proved boundary confirms mathematically that the shared-wall link state in $`U_*`$ is an essential part of the full physics rather than an arbitrary add-on.

### Open Physics Walls

*Open frontiers and explicit postulate.*

Four foundational walls remain genuinely open even with link-bearing $`U_*`$ and the dynamical models built on the canonical 4D/5D parent geometry.

#### Continuous 3+1D Lorentz Symmetry

- **What holds.** Strict discrete causal cones ($`d_W(g, h) \le |t|`$) enforce a hard maximum signal speed, single-dock 4D $`D_4`$ propagation cancels leading $`O(a^2)`$ distortion to $`O(a^4)`$, and foliation-free Poisson causal sets preserve boost invariance cleanly at one loop.
- **What stays open.** A finite maximum speed is not yet continuous 3+1D Minkowski boost invariance. Fixed-clock finite-degree stencils on the 6-neighbor cubic husk still leave a radiative cubic ($`O_h`$, octahedral point-group) directional speed-splitting floor above astrophysical bounds (see [readme.md](../readme.md), *Known Obstructions and Open Walls*).

#### Continuum QFT and Quantum Gravity

- **What holds.** Strong-coupling $`D_4`$ confinement and mass gaps, $`W(F_4)`$ loop-orbit bounds across intermediate couplings, anomaly-free 3-generation matter multiplets, linearized massless spin-2 graviton modes on $`D_4`$ Regge complexes, and curved horizon Page-Petz recovery are all verified on discrete lattices.
- **What stays open.** Bridging discrete confinement to the Clay continuum $`a \to 0`$ Yang-Mills mass gap, constructing an infinite-volume local sign-problem-free non-Abelian chiral gauge measure, deriving full 3+1D dynamical quantum gravity and the exact $`1/4`$ Bekenstein-Hawking entropy coefficient directly from microscopic unitary beats, and deriving all Standard Model parameters with zero fitted inputs remain open frontiers.

#### Arrow of Time and Born Weighting

- **What holds.** Unitary powers $`U^t`$ ($`t \in \mathbb{Z}`$) supply exact discrete ordering, and the $`N_b \ge 18^b`$ bulk gives reversible processes an unbounded hyperbolic sink for outgoing wake.
- **What stays open.** Reversible $`U^t`$ alone does not select a forward thermodynamic arrow (which still requires asymmetric initial conditions free of fine-tuned incoming bulk waves). Inside the single unitary amplitude state, outcomes and subjects correspond to correlated record branches weighted by squared amplitude, and finite-ring typicality alone cannot derive that weighting from branch counting. **In the model, the Born probability rule is posited, not derived.**

#### Selection of the Global State

- **What holds.** The infinite spatial closure $`W`$ exists automatically without elapsed time, and $`U |V_1\rangle = |V_1\rangle`$ rules out spontaneous vacuum decay from an everywhere-calm state.
- **What stays open.** Proving that the arena is infinite and that the calm vacuum stays stationary does not yet explain what selects the actual nontrivial global quantum state $`|\Psi_t\rangle \neq |V_1\rangle`$ realized in our universe.

---

## 10. Epistemic Audit Table

Each piece of the model from Section 2 through Section 9 is graded below (Sections 2 through 6 hold simultaneously, and sequence begins at Section 7):

| Section | Claim | Epistemic status | If rejected or left open |
| :--- | :--- | :--- | :--- |
| Section 2 (Monism) | Experiential monism ($`\mathcal{E}`$ is primitive and total) | **Starting postulate** | Rejecting it leaves all algebra and code intact as pure discrete physics |
| Section 2 (Contrast) | Awareness involves internal difference (uniform blankness has no contrast) | **Starting postulate** | Non-dual featureless unity remains logically consistent if denied |
| Section 2 (Three states) | Distributed channels, local neutrality $`r(0) = 0`$, reversible polarity $`r(u) \neq u`$, and minimality fix $`\{-1, 0, +1\}`$ | **Modeling principles + Exact theorem** | Dropping $`r(0) = 0`$ allows binary $`\{-1, +1\}`$, and dropping minimality allows larger symmetric alphabets |
| Section 2 (Co-definition) | $`r^k(0) = 0`$ makes local neutrality and polarity logical co-definition, not temporal instability | **Exact algebraic fact + Conceptual clarifier** | Rules out assuming a pre-temporal clock |
| Section 3 (Reflections) | Spatial reflection closure with two disjoint mirrors forces $`\mathrm{Dih}_\infty`$ simultaneously | **Modeling principle + Exact theorem** | Standard Coxeter group closure |
| Section 3 (Cayley graph) | Cayley graph $`\mathcal{M} = \mathrm{Cay}(W, S)`$ and word metric $`d_W(g, h) = \ell(g^{-1} h)`$ define space from relations | **Definition** | Recovers locations and distance without an external container |
| Section 4 (Quaternions) | Maximal (non-commutative) associative real normed division algebra selects $`\mathbb{H}`$ (4D) | **Modeling principle + Hurwitz theorem** | Why experience obeys maximal associative normed composition remains open |
| Section 4 (5-design) | Conditional on $`n = 4`$, the 24-vector $`D_4`$ shell is the unique nonzero shell satisfying $`\sum x_1^4 = 3 \sum x_1^2 x_2^2`$ inside $`\{-1, 0, +1\}^4`$ | **Lean theorem** | Single-dock 4D stencil property only (does not automatically remove multi-beat or 3D husk $`O_h`$ anisotropy) |
| Section 4 (Ideal 24-cell) | Ideal $`D_n`$ dual forces $`n / 4 = 1 \implies n = 4`$, and $`\{3, 4, 3, 4\}`$ is the unique regular 4D honeycomb with flat $`\{4, 3, 4\}`$ vertex figures | **Modeling principle + Exact theorems** | Why the spatial block uses ideal pairwise $`D_n`$ walls in hyperbolic space remains a modeling choice |
| Section 5 (Infinite mesh) | Hyperboloid normals $`r_v = (v, 1)`$ give 96 right-angled ridges, $`R_v R_{-v}(e_t) = (12 v, 17)`$, Poincaré isomorphism $`W`$, exact $`G(z)`$, and $`L_h`$ homogeneity | **Modeling principle + Exact theorems + Lean verification** | Selecting universal unquotiented $`W`$ over finite-block cusped quotients remains a modeling principle |
| Section 6 (Embeddings) | Short-root lattice-index-1 slice $`\{3, 4, 3, 4\} \hookrightarrow \{3, 3, 3, 4, 3\}`$, $`E_{10}`$ folding, even $`L_{5,2}`$ with $`L_{5,1} \cap L_{4,2} = D_3 \oplus \mathrm{II}_{1,1}`$ | **Lean theorems** (canonical parent lattices) | Dynamical realization of full Standard Model matter on these lattices remains open |
| Section 7 (Time) | Conserved role tags, unitary cyclotomic beat $`\lvert \Psi_t \rangle = U^t \lvert \Psi_0 \rangle`$ ($`U^\dagger U = I`$), 8-layer factorization, strict $`d_W \le \lvert t \rvert`$ cone, $`U \lvert V_1 \rangle = \lvert V_1 \rangle`$, $`N_b \ge 18^b`$ bulk drain | **Modeling principles + Lean & BigInt verification** | Why this specific local rule $`U`$ and role structure hold, plus the Loschmidt initial-condition boundary, remain open |
| Section 8 (Physics) | Link-bearing $`U_*`$ and dynamical models on the canonical 4D/5D parent geometry supporting spinors, 3 generations, gauge bosons, composite Higgs, confinement, atoms, Bell violation, qLDPC, discrete gravity, and cosmology | **Lean + Rust/TS verification** (dynamical layers beyond bare $`U_0`$) | Bare 0-link $`U_0`$ cannot generate gauge/spinor/Bell physics alone (resolved by $`U_*`$), while continuum limits stay open |
| Section 9 (Open walls) | Husk radiative $`O_h`$ Lorentz splitting, continuum Yang-Mills/chiral/gravity limits, posited Born branch weighting, actual global state selection | **Open physics walls + explicit postulate** | The Born rule is posited (not derived), and continuum Lorentz, QFT, quantum gravity, and global state selection remain open |
