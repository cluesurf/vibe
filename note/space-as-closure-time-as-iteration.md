# Space as Closure and Time as Iteration

*How an infinite 4D hyperbolic spatial mesh is algebraically implicit in finite reflection relations, while time enters through unitary iteration rather than growing space out of nothing.*

> **Epistemic Scope.** This note separates **explicit philosophical postulates** (treating experience as primitive and requiring both a neutral fixed point and a nontrivial reversible polarity) from **exact mathematical theorems** (Coxeter reflection closure, ideal right-angled 24-cell uniqueness, $`D_4`$ spherical 5-design isotropy, $`E_{10}`$ folding, and unitary cyclotomic evolution) and **open physics walls** (fixed-clock Lorentz violation, bare 0-link obstructions, and single-shot Born actualization). Anyone can inspect or reject the experience-first postulate while testing every mathematical statement independently.

---

## 1. The Core Distinction

A common misreading of discrete physics treats the lattice as something assembling itself step by step in time: an empty void waits for an initial instability, births a first cell, and grows outward layer by layer. That picture smuggles in a preexisting clock, a privileged spatial origin, and a non-reversible cell-creation step.

Vibe Theory separates two distinct mathematical operations:

- **Space is algebraic closure.** Given finite local reflection relations, the entire infinite spatial honeycomb is already completely determined as the closure of a Coxeter reflection group $`W = \langle S \rangle`$. No elapsed time or outward construction is needed for the millionth layer to be defined, and left-translation symmetry $`g \mapsto h g`$ ensures there is no center.
- **Time is dynamical iteration.** Once the spatial graph $`\mathcal{M} = \operatorname{Cay}(W, S)`$ is fixed, time enters through repeated application of a local unitary operator $`U`$ acting on quantum amplitudes over $`\mathbb{Z}[\zeta_9][1/6]`$: $`|\Psi_t\rangle = U^t |\Psi_0\rangle`$. What expands with time is not the underlying spatial mesh, but the finite Lieb-Robinson causal reach $`d(g, h) \le \Delta t`$ of a local disturbance moving through an already infinite mesh.

| Concept | Space | Time |
| :--- | :--- | :--- |
| Mathematical operation | Group closure | Unitary iteration |
| Defining expression | $`W = \langle S \rangle`$ | $`\lvert \Psi_t \rangle = U^t \lvert \Psi_0 \rangle`$ |
| Metric | Word distance $`d(g, h) = \ell(g^{-1} h)`$ | Beat count $`\Delta t \in \mathbb{Z}`$ |
| Origin | No center ($`g \mapsto h g`$ invariance) | Bi-infinite $`\mathbb{Z}`$-orbit allowed |
| Relation to infinity | Infinite by implication of $`W`$ | Finite causal cone $`d(g, h) \le \Delta t`$ per beat |

---

## 2. Minimal Reflected Alphabet (Postulate and Exact Consequence)

Vibe Theory adopts an explicit starting postulate: experience is primitive, and its elementary structure admits both **neutrality** (absence of expressed differentiation, written $`0`$) and **nontrivial reversible polarity** (an involution $`r`$ with $`r^2 = 1`$).

A crucial precision prevents a common logical objection. A free binary involution on $`\{-1, +1\}`$ has only 2 elements, so "involution alone" does not force a ternary alphabet. Three elements follow **precisely** when both requirements are imposed together:

1. Neutrality is preserved under reversal: $`r(0) = 0`$.
2. Differentiation is nontrivial: there exists $`a`$ with $`r(a) \neq a`$.

Because $`r(0) = 0`$, the element $`a`$ cannot equal $`0`$, and neither can $`r(a)`$ (since $`r(a) = 0 \implies a = r^2(a) = r(0) = 0`$). Thus $`\{0, a, r(a)\}`$ has at least 3 distinct elements, and the minimal set carrying both a fixed neutral point and a nontrivial involution is the ternary tone alphabet:

$$
A = \{-1, 0, +1\}, \qquad r(x) = -x.
$$

In group-theoretic terms, $`C_2 = \{1, r\}`$ decomposes $`A`$ into two orbits: one fixed point $`\{0\}`$ and one exchanged pair $`\{-1, +1\}`$. Crucially, $`r(0) = 0`$ forbids interpreting $`0 \to \{-1, 0, +1\}`$ as a temporal transition from emptiness into polarity. Reflecting neutrality any number of times still yields neutrality ($`r^k(0) = 0`$). The three elements are logically co-defined.

---

## 3. Why Closure Produces Infinite Space Without Elapsed Time

A single involution $`\langle r \mid r^2 = 1 \rangle = C_2`$ has only 2 elements. Infinite geometry arises only when multiple reflections stand in specified commutation and non-commutation relations — the domain of **Coxeter groups**.

Even two real-line reflections $`a(x) = -x`$ and $`b(x) = 2 - x`$ satisfy $`a^2 = b^2 = 1`$ yet generate the infinite dihedral group $`D_\infty = \langle a, b \mid a^2 = b^2 = 1 \rangle`$ because $`(b a)^n(x) = x + 2 n`$ produces a distinct transformation for every $`n \in \mathbb{Z}`$. Specifying two generators and their relations determines the entire infinite group simultaneously. A computer requires time to enumerate group elements, whereas mathematical closure requires none.

In a Coxeter group $`W`$ with generating set $`S = \{s_i\}`$ satisfying $`s_i^2 = 1`$ and $`(s_i s_j)^{m_{ij}} = 1`$, spatial geometry is recovered purely from relations via the Cayley graph $`\mathcal{M} = \operatorname{Cay}(W, S)`$:

- **Location.** A group element $`g \in W`$ (representing a single fundamental cell).
- **Direction.** An elementary generator $`s_i \in S`$.
- **Adjacency.** $`g \sim g s_i`$.
- **Distance.** The word metric $`d(g, h) = \ell(g^{-1} h)`$.
- **Local loop closure.** A defining group relation $`(s_i s_j)^{m_{ij}} = 1`$.

Locations are defined by relations rather than supplied in advance inside a background container.

---

## 4. Three Independent Selection Theorems for Four Dimensions and the 24-Cell

Why does Vibe Theory single out four spatial dimensions and 24 directional ports? Three independent mathematical results converge on the same local object, the $`D_4`$ root system and its self-dual 24-cell:

### 4.1 Associative Normed Composition (Hurwitz)

By Hurwitz's theorem, the only finite-dimensional real normed division algebras satisfying $`N(a b) = N(a) N(b)`$ are $`\mathbb{R}`$ (1D), $`\mathbb{C}`$ (2D), $`\mathbb{H}`$ (4D), and $`\mathbb{O}`$ (8D) ([Baez, *The Octonions*](https://math.ucr.edu/home/baez/rch.pdf#page=6)). The maximal **associative** normed division algebra is the quaternions $`\mathbb{H}`$ of dimension 4. Treating associative lossless composition as a structural principle selects 4 real components (while remaining an explicit modeling principle rather than a theorem of logic alone).

### 4.2 Unique Spherical 5-Design Inside the Ternary 4-Cube

With 4 ternary components, the complete elementary configuration cube $`\{-1, 0, +1\}^4`$ has $`3^4 = 81`$ vectors partitioned by squared norm $`N(x) = \sum_{i=1}^4 x_i^2`$ according to $`(1 + 2 z)^4 = 1 + 8 z + 24 z^2 + 32 z^3 + 16 z^4`$:

| Squared norm $`N(x)`$ | Shell size | Representative | Cancels $`O(a^2)`$ wave anisotropy? |
| ---: | ---: | :--- | :--- |
| 0 | 1 | $`(0, 0, 0, 0)`$ | Zero vector |
| 1 | 8 | $`(1, 0, 0, 0)`$ | No (hypercubic axis bias) |
| 2 | 24 | $`(1, 1, 0, 0)`$ | **Yes (unique spherical 5-design)** |
| 3 | 32 | $`(1, 1, 1, 0)`$ | No |
| 4 | 16 | $`(1, 1, 1, 1)`$ | No (diagonal bias) |

In `code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean`, Lean 4.35.0 certifies that among all four nonzero shells of $`\{-1, 0, +1\}^4`$, the 24-vector $`D_4`$ root shell $`\Phi = \{\pm e_i \pm e_j : 1 \le i < j \le 4\}`$ is the **unique** shell satisfying the fourth-order isotropy identity $`\sum_{r \in \Phi} r_0^4 = 12 = 3 \sum_{r \in \Phi} r_0^2 r_1^2`$, canceling leading $`O(a^2)`$ directional lattice distortion down to $`O(a^4)`$. Reflections $`s_\alpha(x) = x - (x \cdot \alpha)\alpha`$ across $`\alpha \in \Phi`$ preserve $`\{-1, 0, +1\}^4`$, preserve $`N(x)`$, and close on $`\Phi`$.

### 4.3 Unique Ideal Right-Angled Hyperbolic Cell ($`n / 4 = 1 \implies n = 4`$)

Leaving the spatial dimension $`n \ge 3`$ free, consider the dual of the pairwise root polytope $`D_n = \{\pm e_i \pm e_j : 1 \le i < j \le n\}`$ inside the Klein ball model of $`\mathbb{H}^n`$, cut out by the $`2 n (n - 1)`$ half-spaces $`\lvert x_i \rvert + \lvert x_j \rvert \le 1`$. Its vertices fall into two families:

- **Coordinate axes:** $`(\pm 1, 0, \ldots, 0)`$ with squared Euclidean radius $`1`$.
- **Half-integer corners:** $`(\pm 1/2, \ldots, \pm 1/2)`$ with squared Euclidean radius $`n / 4`$.

Requiring **every** vertex to be ideal (lying exactly on the boundary sphere $`\|x\|^2 = 1`$ at hyperbolic infinity) forces:

$$
\frac{n}{4} = 1 \implies n = 4.
$$

For $`n = 3`$ the corners sit strictly inside the ball ($`3/4 < 1`$), and for $`n \ge 5`$ they spill outside ($`n/4 > 1`$). Four is the unique dimension where both vertex families meet the boundary simultaneously, yielding $`2n + 2^n = 24`$ ideal vertices and $`2n(n-1) = 24`$ octahedral facets — the self-dual ideal right-angled 24-cell, which additionally minimizes both volume and facet count among all ideal right-angled hyperbolic 4-polytopes ([Kolpakov, arXiv:1211.2944](https://arxiv.org/abs/1211.2944); [Kolpakov and Martelli, *Proc. LMS*](https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/plms.12421)). Across all dimensions, `{3,4,3,4}` is also formalized as the unique regular paracompact hyperbolic honeycomb combining 24-cell facets with flat cubic horospheres (`text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/`).

---

## 5. Right-Angled Reflection Closure and Exact Shell Growth

Extending each $`D_4`$ root $`v \in \Phi`$ to $`r_v = (v, 1) \in \mathbb{R}^{4,1}`$ under the Lorentzian form $`\langle x, y \rangle = \sum_{i=1}^4 x_i y_i - x_5 y_5`$ gives 24 unit spacelike wall normals ($`\langle r_v, r_v \rangle = 2 - 1 = 1`$) defining involutive hyperbolic reflections $`R_v(x) = x - 2 \langle x, r_v \rangle r_v`$:

1. **96 commuting ridge pairs.** Whenever $`v \cdot w = 1`$, $`\langle r_v, r_w \rangle = 1 - 1 = 0`$, so the mirrors are orthogonal and commute: $`(R_v R_w)^2 = I`$. Each of the 24 facets meets 8 orthogonal neighbors, giving $`(24 \times 8) / 2 = 96`$ triangular ridges where 4 cells meet around a $`C_2 \times C_2`$ subgroup.
2. **Immediate infinity from opposite mirrors.** For opposite roots $`w = -v`$, $`\langle r_v, r_{-v} \rangle = -2 - 1 = -3`$, so the mirrors are ultraparallel at perpendicular distance $`d = \operatorname{arcosh}(3)`$. Their product translates by $`2 d`$, so $`(R_v R_{-v})^n`$ translates by $`2 n \operatorname{arcosh}(3) \neq 0`$ for every $`n \ge 1`$, embedding $`D_\infty`$ inside $`W`$ and proving $`|W| = \infty`$ directly from the local relations.

The complete cell-adjacency honeycomb $`\{3, 4, 3, 4\}`$ is therefore the Cayley graph $`\mathcal{M} = \operatorname{Cay}(W, S)`$ of the right-angled Coxeter group ([Qing, *Action of Right-Angled Coxeter Groups*](https://www.math.toronto.edu/yqing/ActionofRACG.pdf#page=5)):

$$
W = \left\langle s_v,\; v \in \Phi \;\middle|\; s_v^2 = 1,\; [s_v, s_w] = 1 \text{ when } v \cdot w = 1 \right\rangle.
$$

Its mutually commuting generator cliques have exact counts $`(1, 24, 96, 96)`$ (maximal clique size 3: 64 shared-axis triples plus 32 cyclic triples, with zero 4-cliques because no $`D_4`$ vector has dot product 1 with three mutually dot-1 roots). By the standard growth formula for right-angled Coxeter groups:

$$
\frac{1}{G(z)} = 1 - 24\frac{z}{1+z} + 96\left(\frac{z}{1+z}\right)^2 - 96\left(\frac{z}{1+z}\right)^3
\implies
G(z) = \frac{(1+z)^3}{1 - 21 z + 51 z^2 - 23 z^3} = 1 + 24 z + 456 z^2 + 8{,}376 z^3 + \cdots
$$

Every shell beyond $`n = 3`$ satisfies $`a_n = 21 a_{n-1} - 51 a_{n-2} + 23 a_{n-3}`$ with asymptotic growth rate $`\lambda \approx 18.2787`$, matching the exact integer Coxeter BFS verified in `test/universe.ts`. Because left multiplication $`g \mapsto h g`$ is a graph automorphism of $`\operatorname{Cay}(W, S)`$, every 24-cell sees the identical infinite shell hierarchy and the mesh has no distinguished center.

---

## 6. Five-Dimensional Parent, $`E_{10}`$ Folding, and Even $`L_{5,2}`$

The higher-dimensional architecture of `deck/vibe` (Tier B scoped extensions) likewise holds by timeless algebraic inclusion rather than temporal assembly:

- **5D orthoplex honeycomb $`\{3, 3, 3, 4, 3\}`$ and index-1 slice.** Extending to 5 axes gives the 40-root $`D_5`$ / $`\mathrm{Spin}(10)`$ system and the ideal 5-orthoplex with $`2^5 = 32`$ facets ($`16_L \oplus 16_R`$) and unit normals $`a_s = \frac{1}{2}(s_1, s_2, s_3, s_4, s_5, 1)`$ in signature $`(5, 1)`$. Taking $`a = \frac{1}{2}(1, 1, 1, 1, 1, 1)`$ and $`b = \frac{1}{2}(1, 1, -1, -1, -1, 1)`$ yields $`\langle a, b \rangle = -1/2`$ and $`R_a(b) = b + a = (1, 1, 0, 0, 0, 1)`$, so every 4D wall reflection arises as a conjugate $`R_{a+b} = R_a R_b R_a`$ of 5D reflections. In `code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean`, Lean certifies the stronger exact **index-1** short-root hyperplane slice $`v_0^\perp`$ cutting $`\{3, 4, 3, 4\}`$ out of the integer Gram lattice of $`\{3, 3, 3, 4, 3\}`$.
- **Unimodular $`E_{10}`$ folding.** Gluing two copies of $`D_4^*`$ along matching discriminant classes in $`D_4^* / D_4 \cong C_2 \times C_2`$ produces the even unimodular lattice $`E_8`$ ($`240 = 24 + 24 + 3 \times 64`$ roots), and adjoining the hyperbolic plane $`U`$ gives $`E_{10} = \mathrm{II}_{9,1} = E_8 \oplus U`$. Inside $`E_{10}`$, the specific primitive $`10 \times 6`$ $`\mathbb{Z}_2`$ diagram folding of $`E_6^{++}`$ (proved in `code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean`) embeds the rescaled $`\{3, 3, 3, 4, 3\}`$ Gram lattice with determinant $`-4`$ and unique transverse complement $`D_4`$.
- **Even rank-7 parent lattice $`L_{5,2}`$ (not odd $`\mathbb{Z}^{5,2}`$).** Rather than an odd diagonal real space $`\mathbb{R}^{5,2}`$, Vibe Theory's actual parent lattice is the **even** integer lattice $`L_{5,2} = D_4 \oplus U \oplus \langle -2 \rangle \subset \mathrm{II}_{10,2}`$ (`code/proof/Vibe/L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean`). Its signature-$(5, 1)$ slice recovers the hyperbolic orthoplex geometry, while its signature-$(4, 2)$ slice $`L_{4,2} = D_{3,1} \oplus U`$ preserves the exact even-parity 24-vector split into 6 future null rays, 12 spacelike links, and 6 past null rays.

```mermaid
flowchart TD
    A["Even parent lattice L₅,₂ = D₄ ⊕ U ⊕ ⟨−2⟩"]
    B["Signature (5,1): {3,3,3,4,3} hyperbolic parent"]
    C["Signature (4,2): L₄,₂ = D₃,₁ ⊕ U causal dual"]
    D["Shared (4,1) slice: {3,4,3,4} 24-cell bulk"]
    E["Flat 3D cusp horospheres {4,3,4} (husk)"]

    A --> B
    A --> C
    B --> D
    C --> D
    D --> E
```

---

## 7. Time as Unitary Quantum Iteration (Not Classical Bijection)

In Vibe Theory, the evolving state on the fixed infinite mesh $`\mathcal{M}`$ is **not** merely a classical assignment $`X \in A^{W \times S}`$ updated by a deterministic permutation $`B: \Omega \to \Omega`$. A classical permutation cannot exhibit quantum interference, unitary coin splitting, or Bell violation even with added gauge links.

Instead, the bare microscopic evolution (`code/rule/bare-beat.ts`, `code/proof/Vibe/FockBeat.lean`) is a **strictly local unitary quantum cellular automaton** $`U`$ acting on finite-support superpositions $`|\Psi\rangle`$ over the exact localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$:

$$
|\Psi_t\rangle = U^t |\Psi_0\rangle, \qquad U^{-1} U = I.
$$

Each beat applies 8 local layers (6 distinct unitary gates in palindromic order, ending with exact hyperbolic streaming $`S`$ across docks). Applying the exact adjoints in reverse order recovers $`|\Psi_{t-1}\rangle`$ from $`|\Psi_t\rangle`$ alone, with zero stored history log.

This unitary formulation preserves every insight of the Closure-versus-Iteration split while staying faithful to quantum physics:

1. **Finite causal reach inside an already infinite mesh.** Because $`U`$ couples each 24-cell strictly to its 24 adjacent neighbors per beat, any local excitation at $`g \in W`$ remains strictly supported inside the causal ball $`\mathcal{C}_t(g) = \{h \in W : d(g, h) \le t\}`$ (shell counts `1, 24, 456, 8,376`; cumulative volumes `1, 25, 481, 8,857`). The wake is the expanding causal reach of a unitary amplitude disturbance through an already complete spatial closure, with zero cell creation or destruction.
2. **Flat 3D husk and exponential bulk sink.** Fixing an ideal cusp of $`\{3, 4, 3, 4\}`$ slices the 4D hyperbolic interior into flat 3D cubic horospheres $`\{4, 3, 4\}`$ (the *husk* where ordinary 3D Euclidean geometry is read). Behind every husk cell lies a widening 4D *bulk* beam with at least $`18^D`$ cells at depth $`D`$, providing a built-in reversible drain for outgoing scratch wake without deleting information or injecting randomness.
3. **No first instability.** Exact global symmetry pins the quiescent vacuum as a stationary eigenstate: $`U |V_1\rangle = |V_1\rangle`$ (analogous to $`B(0_\Omega) = 0_\Omega`$ for a sign-symmetric classical map). Neutrality $`0 \in A`$ is an element of the local tone alphabet, not a claim that the global quantum state ever sat at the trivial vacuum $`|V_1\rangle`$ waiting to fluctuate. A bi-infinite unitary orbit $`t \in \mathbb{Z}`$ requires no first temporal event.

```mermaid
flowchart TD
    A["Experience (postulate)"]
    B["Neutrality 0 + involution r² = 1"]
    C["Ternary alphabet {-1, 0, +1}"]
    D["Closure: right-angled Coxeter W"]
    E["Iteration: unitary cyclotomic beat Uᵗ"]
    F["4D {3,4,3,4} bulk + 3D {4,3,4} husk"]
    G["Causal cones d(g,h) ≤ Δt in Z[ζ₉][1/6]"]
    H["Space"]
    I["Time"]

    A --> B
    B --> C
    C --> D
    C --> E
    D --> F
    E --> G
    F --> H
    G --> I
```

---

## 8. Explicit Boundaries and Open Foundational Questions

Keeping this framework honest requires separating proved algebraic implications from explicit postulates and open physics walls:

### Proved Obstructions on the Bare 0-Link Rule

Unmodified 0-link $`U_0`$ is formally proved unable to produce dynamical spin-1 gauge bosons ($`\mathbb{Z}_2^{216}`$ line-parity conservation), spin-1/2 spinors (odd $`3^k`$ determinant parity), or Bell violations ($`\mathrm{CHSH} \le 1.8417 < 2`$). Dynamical gauge fields, fermions, and Bell nonlocality require link-bearing rules ($`U_*`$) and guided channels.

### Open Physics Walls

- **Lorentz symmetry on the 3D husk.** Bulk graph-distance causal cones $`d(g, h) \le \Delta t`$ guarantee strict Lieb-Robinson locality, NOT 3+1D Minkowski boost invariance. Fixed-clock finite-degree stencils still leave a radiative $`O_h`$ speed-splitting floor above astrophysical bounds (see `readme.md`, *Known Obstructions and Open Walls*).
- **Arrow of time and Born actualization.** Unitary powers $`U^t`$ ($`t \in \mathbb{Z}`$) establish discrete ordering but do not select a preferred temporal orientation or derive single-shot Born sampling from finite-ring typicality alone. Both the Born probability rule and the thermodynamic/record asymmetry of experienced arrows remain separate layers.

### Open Foundational Premises

Six foundational questions separate "experience obtains" from full logical necessity:

1. Why experience carries both a fixed neutral state $`r(0) = 0`$ and a nontrivial reversible polarity $`r(a) \neq a`$.
2. Why elementary composition obeys a normed associative algebra or ideal right-angled pairwise geometry.
3. Why the global spatial closure realizes the unrestricted Coxeter group $`W`$ rather than a compact congruence quotient.
4. Why a single local unitary generator $`U`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ governs temporal iteration.
5. What selects the actual nontrivial quantum history $`|\Psi_t\rangle \neq |V_1\rangle`$.
6. How single-shot record actualization and 3+1D continuum relativistic dynamics emerge on the horosphere husk.

Everything **between** those six premises — from $`n/4 = 1 \implies n = 4`$ and unique $`D_4`$ spherical 5-design isotropy through $`|W| = \infty`$, exact shell growth $`G(z)`$, index-1 $`\{3, 4, 3, 4\} \hookrightarrow \{3, 3, 3, 4, 3\}`$, $`E_{10}`$ folding, and exact memoryless cyclotomic reversal — holds by exact theorem.
