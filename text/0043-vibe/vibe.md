# Vibe: A Discrete Possible Universe $`\Omega`$

Author: Lance Pollard (ORCID `0009-0001-0236-9157`)  
First Edition, December 2026 — ClueSurf (https://clue.surf/vibe)  
License: Text CC-BY-4.0; Companion Code & Lean 4.35.0 Proofs MIT (https://github.com/cluesurf/vibe)

---

\color{twZincInk} Vibe}\
$
14pt]
  A Discrete Possible Universe $`\Omega`$\
$
30pt]
  {1.2pt}}\
$
30pt]
  Lance Pollard\
$
10pt]
  December 2026

 

  \
$
3pt]
  {https://clue.surf/vibe}

{\large\bfseries\color{twZincInk} Publication Notice}\
$
8pt]
**Vibe**: A Discrete Possible Universe $`\Omega`$

Author: Lance Pollard (ORCID `0009-0001-0236-9157`)

First edition, December 2026

Published by ClueSurf (https://clue.surf/vibe)

 
{\normalsize\bfseries\color{twZincInk} Open Licensing}\
$
4pt]
The written text, tables, and original diagrams in this monograph are released under the Creative Commons Attribution 4.0 International License (CC-BY-4.0). You may share, copy, and adapt the written material for any purpose with attribution.

All companion source code, deterministic verification suites, hardware compilers, Rust engines, and Lean 4.35.0 formal proof modules in the companion repository (https://github.com/cluesurf/vibe)  are released under the MIT License.

 
{\normalsize\bfseries\color{twZincInk} Companion Software and Reproducibility}\
$
4pt]
Every mathematical theorem, algebraic calculation, simulation benchmark, and negative control reported in this monograph corresponds to inspectable source code, deterministic verification runs, or machine-checked Lean 4.35.0 proofs built on Mathlib4 . The companion repository provides a standalone zero-import exact integer kernel, a fast compiled Rust engine, reusable hyperbolic runtime and qutrit compiler libraries, and a containerized reproducibility capsule.

 
{\normalsize\bfseries\color{twZincInk} Scope and Independence}\
$
4pt]
This monograph presents two things side by side without conflating them: a discrete reversible quantum cellular automaton on the fixed four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ over the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$, and an experience-first starting postulate interpreting the four-dimensional interior as experience and its flat three-dimensional horosphere as physical space. Every theorem, simulator, hardware compiler, and Lean 4 proof stands completely on its own. Readers can inspect, run, fork, and falsify every mathematical and computational claim without adopting the experience-first postulate.

 
{\normalsize\bfseries\color{twZincInk} Acknowledgments}\
$
4pt]
Earlier exploratory modeling, prototype experiments, and initial proof sketches were developed with assistance from Claude Opus 5.5. Expanded Lean 4 formalizations, constructive algebraic analyses, adversarial audits, remediation checks, and manuscript revisions were assisted by Gemini 4 Neon. All claims, architectural decisions, interpretive positions, and any remaining errors are solely the responsibility of the author.

 
 

## Preface

Most discussions of fundamental physics split into two camps that rarely speak the same language. On one side sit speculative frameworks about consciousness or digital reality that never write down an exact update rule, never check a symmetry group, and never face a falsifiable computation. On the other side sit rigorous lattice models, quantum error-correcting codes, and formal theorem provers that work with exact precision while refusing to ask what the substrate itself is made of.

This book refuses that split. Its aim is to specify one discrete, deterministic, reversible universe from the ground up with enough clarity that any curious general reader can picture the entire geometry before meeting a single group symbol, and with enough mathematical rigor that a skeptical physicist, quantum-hardware engineer, or formal-methods specialist can execute and attack every single claim.

The starting object is strictly austere. Space is the fixed, infinite four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$, built by gluing identical regular 24-cell blocks face to face across their octahedral doorways . Time advances in discrete reversible beats without random numbers, floating-point rounding, or any stored archive of the past. Every doorway carries a signed ternary tone in $`\{-1, 0, +1\}`$, evolved by one palindromic eight-layer unitary operator over the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ (one mirror-symmetric eight-step reversible rule whose exact fractions use multiples of a $`20^\circ`$ circle turn instead of rounded decimals). Reading three-dimensional physics on a flat cubic cross-section of this curved interior separates what we measure on the outer husk from what unfolds across the exponentially branching bulk behind it.

Equally important is what this book does not claim. A serious model earns trust by drawing bright borders around its failures, obstructions, and open problems. Throughout the thirty-three chapters ahead, bare automaton theorems are separated strictly from scoped extensions that add gauge links, error-correcting codes, or continuum effective field theories. With the discrete geometry, universal reversible computation, hyperbolic data structures, quantum error correction, and algebraic field-theory machinery largely built and verified, the hardest unresolved physics frontiers now stand as the main remaining frontier of the program: the fixed-clock Lorentz crisis, the continuum Yang-Mills mass gap, dynamical chiral gauge fields, and non-perturbative four-dimensional quantum gravity. Proved no-go theorems and retired empirical branches appear alongside positive results, because a test that cannot fail proves nothing.

The book begins with plain geometry and mental models in Part I, builds upward through hyperbolic combinatorics, cyclotomic dynamics, quantum foundations, computation, gauge theory, gravity, and observational probes across Parts II through X, and then gathers both the unified conceptual picture and the practical software tools in Part XI before closing with the verification architecture and complete open-problem ledger in Part XII. Read it straight through for the complete arc, or follow the four-track navigation guide after the table of contents to enter directly through your own discipline.

 
 *Lance Pollard*

  Oakland, California

  December 2026

## How to Read This Book

This monograph spans four distinct fields: intuitive geometry and foundational modeling, quantum computing and systems engineering, mathematical and lattice physics, and the philosophy of experience and agency. You do not need to read all thirty-three chapters in linear order to get full value from the work. Every chapter opens with a plain-English mental model before formalism appears, marks its epistemic scope explicitly, and links back to inspectable code and proofs.

*Four-track reading paths tailored by background and primary objective.*

>{\raggedright\arraybackslash}p{3.1cm}>{\raggedright\arraybackslash}p{3.4cm}>{\raggedright\arraybackslash}X@{}}

Reader Track & Recommended Sequence & Primary Focus and Outcomes 

**General Reader** & Ch. 1, Ch. 2 (Sec. 1-2), all Intuition boxes in Parts II-V, Ch. 30, Ch. 33 (summary) & Complete visual picture of curved 4D blocks, flat 3D husk projection, one present without stored history, ternary tones, and why open hyperbolic shells solve closed-box bottlenecks. 

**Systems and Quantum Engineer** & Ch. 1-2, Part V (Ch. 12-15), Ch. 29 (benchtop), Ch. 31-32, App. B & Reversible hyperbolic runtime (`CF-SIMD`), exact $`\mathbb{Z}[\zeta_9][1/6]`$ qutrit gates, $`[[24,1,8]]_3`$ holographic codes, compact 4D qLDPC, OpenQASM 3.0 / neutral-atom compilers, $`D_4`$/$`E_8`$ quantization, and Docker reproduction. 

**Mathematical Physicist** & Ch. 2, Parts II-IV, Parts VI-X, Ch. 32-33, App. A-B & Exact $`\{3,4,3,4\}`$ Coxeter uniqueness, spectral gap collapse, bare-$`U`$ no-go walls, Born $`q = 2`$ uniqueness, fixed-clock Lorentz crisis, pure-interval 4D $`D_4`$ Yang-Mills mass gaps, formalized QFT, chiral mirrors, spin foams, and empirical bounds. 

**Philosopher and Contemplative** & Ch. 1-2, Part IV (Ch. 9-11), Ch. 17, Ch. 29 (neural), Ch. 30, Ch. 33 & Bulk vs.\ husk distinction, one present vs.\ block universe, SSA quantum laminarity for unified subjects, model-theoretic qualia independence, reversible agency without determinism-breaking collapse, and non-dual selfless present. 

**Verification.** 
Wherever a theorem, numerical ceiling, or negative control appears, its proof tier and companion preprint are indexed in Chapter (referenced section) and Appendix A. The standalone exact microscopic beat executes from scratch in under a fifth of a second in the companion repository.

## Glossary and Symbols

Every base object of the discrete automaton carries one permanent four-letter English name paired with one reserved mathematical symbol. Fixing this vocabulary upfront prevents routine terminology collisions, such as confusing a 24-cell lattice site with a biological cell or a cellular automaton, or confusing a deterministic unitary gate with a random coin flip.

*Canonical base vocabulary of the ${3,4,3,4*
$ automaton and standard literature equivalents.}

>{\raggedright\arraybackslash}p{2.35cm}>{\raggedright\arraybackslash}p{4.35cm}>{\raggedright\arraybackslash}X@{}}

Base Term & Exact Mathematical Object & Everyday Anchor and Standard Equivalent 

**mesh** & Fixed infinite 4D $`\{3,4,3,4\}`$ tessellation & Endless curved room-network of glued 24-cells (Cayley graph of $`\{3,4,3,4\}`$, never flat or expanding). 

**dock** ($`d`$) & One regular 4D 24-cell junction & One solid 4D room with 24 doorways (regular 24-cell, never a dimensionless point or 2D tile). 

**slot** ($`s`$) & One of 24 directed doorways at a dock & Single exit doorway along one octahedral face aligned with a root $`\mathbf{r} \in \Phi(D_4)`$. 

**tone** ($`\tau`$) & Signed ternary value $`\tau \in \{-1, 0, +1\}`$ & Three-state doorway dial: $`-1`$ (pain, rose), $`0`$ (balance, neutral), $`+1`$ (pleasure). 

**line** ($`\ell`$) & Antipodal slot pair $`(+\mathbf{r}, -\mathbf{r})`$ & One straight hallway joining opposite doorways (12 straight corridors per dock). 

**bank** & Inscribed 16-cell of 8 slots (4 lines) & One four-axis compass inside a dock (3 disjoint perpendicular frames at $`60^\circ / 120^\circ`$). 

**beat** & Single step $`|\psi(t+1)\rangle = U|\psi(t)\rangle`$ & One global reversible tick applying the palindromic 8-layer unitary operator $`U`$. 

**beam** & 4D bulk fiber behind one husk dock & Expanding funnel of rooms behind one husk dock at depths $`D = 1, 2, 3, \ldots`$ ($`N_D \ge 18^D`$). 

**husk** & Flat 3D cubic horosphere $`\{4,3,4\}`$ & Outer flat 3D floor at depth $`D = 0`$ where physical distances and fields are read. 

**bulk** & Interior 4D hyperbolic honeycomb & Full curved 4D interior behind the husk (posited as experience under Ruling 1). 

**coin** ($`C, C_{1/2}`$) & Deterministic local $`2 \times 2`$ unitary & Exact traffic splitter along a line ($`C_{1/2}^2 = C`$) with strictly zero randomness. 

**link** & Facet adjacency between two docks & Shared doorway wall between adjacent docks in bare $`U`$ (holds gauge fields only in extensions). 

**neutral** $`|V_1\rangle`$ & $`\tau = 0`$ on every slot of every dock & Silent empty background (subscript $`1`$ marks the single quiescent fixed point $`U|V_1\rangle = |V_1\rangle`$). 

**role** ($`j`$) & Conserved discrete local tag & Passenger badge on an occupied slot ($`2`$ roles in base Fock, $`9 \cong \mathbb{Z}_3^2`$ in full scattering). 

*Reserved mathematical symbols enforced consistently across all thirty-three chapters.*

>{\raggedright\arraybackslash}p{2.35cm}>{\raggedright\arraybackslash}p{4.35cm}>{\raggedright\arraybackslash}X@{}}

Symbol & Reserved Meaning & Disambiguation Rule 

$`\{3,4,3,4\}`$, $`\{4,3,4\}`$ & 4D hyperbolic honeycomb and 3D cusp & Never confused with flat 4D Euclidean 24-cell honeycomb $`\{3,4,3,3\}`$. 

$`\mathbb{Z}[\zeta_9][1/6]`$ & Localized ninth-cyclotomic ring & $`\mathbb{Z}[x]/(x^6 + x^3 + 1)`$ localized at $`6`$ (not algebraic integers). Contains $`\omega = \zeta_9^3`$, $`\zeta_6 = 1 + \omega`$, $`\zeta_{18} = -\zeta_9^5`$. 

$`C`$, $`C_{1/2}`$ & Full coin and half-coin ($`C_{1/2}^2 = C`$) & Distinct from charge conjugation $`\mathcal{C}`$ and Chern number $`C_{\mathrm{Chern}}`$. 

$`D`$, $`D_4`$ & Horosphere depth $`D \in \mathbb{N}`$ vs.\ root lattice & Plain $`D`$ is integer depth, while subscripted $`D_4`$ is the 24-root four-dimensional lattice. 

$`S`$, $`|\partial B_r|`$ & Stream operator vs.\ spherical shell & Plain $`S`$ is facet streaming, $`\mathcal{S}`$ is gauge action, and $`S_{\mathrm{vN}}`$ is von Neumann entropy. 

$`\mathcal{C}, \mathcal{P}, \mathcal{T}`$ & Charge, parity, and motion reversal & Calligraphic capitals strictly reserved for discrete symmetry involutions. 

$`W(F_4)`$, $`W(F_4)^+`$ & Full ($`1{,}152`$) and proper ($`576`$) symmetry & Weyl group of the 24-cell dock and its orientation-preserving rotation subgroup. 

$`Q`$, $`N`$, $`B_{\mathrm{int}}`$, $`E_{\mathrm{ext}}`$ & Charge, occupation, binding, coupling & $`Q = N_+ - N_-`$ is conserved charge, and $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$ defines strict quantum autonomy.

---

# Part: Foundations

A physical theory should make sense before its machinery enters the room. Chapter (referenced section) starts with two structural failures of flat discrete grids: directional wave distortion and boundary congestion under reversible dynamics. Replacing flat cubes with identical four-dimensional 24-cell blocks glued into the fixed, infinite hyperbolic honeycomb $`\{3,4,3,4\}`$ resolves both bottlenecks at once, setting up the flat three-dimensional husk, the exponentially branching four-dimensional bulk behind it, one reversible present with no stored archive, and signed ternary tones anchored around neutral balance.

Chapter (referenced section) draws the epistemic boundaries that govern the entire monograph. It states all eight foundational rulings explicitly, shows why every theorem, simulator, and Lean 4 proof stands independently of the experience-first starting premise, defines the scope boundaries separating bare-rule theorems from added extensions and open physical limits alongside the evidence depth rubric, and walks step by step through a single exact beat executed in pure integer arithmetic.

---

## The Geometric Picture

Before any symmetry group, ring equation, or quantum operator enters the page, two foundational questions stand at the entrance. First, why is there a structured discrete universe at all rather than empty nothingness, and why does a single four-dimensional hyperbolic mesh emerge as close to logical necessity as a physical architecture can reach? Second, why do ordinary flat grids of squares or cubes stall immediately when forced to carry isotropic waves and strictly reversible dynamics?

This chapter answers both questions cleanly before turning to formal proofs. It walks from the incoherence of pure nothingness to the unique pinch-point forcing the four-dimensional 24-cell dock and the fixed, infinite hyperbolic honeycomb $`\{3,4,3,4\}`$, then builds the full visual picture of bulk projection, one present, and signed ternary tones.

### Why There Can Be No Nothing

The oldest foundational question asks why anything exists instead of pure nothingness. A mathematical framework cannot deduce physical existence out of empty logic alone, and this monograph never pretends otherwise. Yet the structure of Vibe Theory sharpens the philosophical intuition that ``nothing cannot hold'' into a clear four-part chain linking logical coherence directly to a single candidate geometry .

First, strict nothingness is self-undermining. To be strictly nothing is to occupy a definite condition distinct from being something. The very condition ``there is nothing'' introduces a distinction and a fact, producing the minimal structure it tries to deny. Second, inside the space of states, a perfectly uniform distinction-free void sits on a measure-zero knife-edge with no restoring floor: the slightest asymmetry moves it off uniformity, whereas the quiescent all-zero state $|V_1\rangle$ of the discrete rule stays fixed only at a single isolated point. Third, consistent mathematical structures such as the integers, the 24-cell, and the regular honeycomb ${3,4,3,4}$ do not come into being inside an external container. They are timeless self-consistent relations that need no outside maker, paired here with one explicit experience-first starting premise identifying the actual bulk with felt experience.

Once one minimal reversible distinction is granted, the geometry is no longer a free shopping list of arbitrary knobs. Rather, a tight sequence of mathematical pinch-points forces almost the entire architecture:

- **Minimal distinction with vacuum and conjugation:** Representing an absence alongside two symmetric opposites (this, that, and the neutral boundary between them) forces the minimal signed ternary alphabet $`\{-1, 0, +1\}`$.
- **Unique discrete arrow:** Among normed discrete rings in the Cayley-Dickson tower, only the integers $`\mathbb{Z}`$ admit a linear order (since every square must be nonnegative, forbidding $`i^2 = -1`$). The discrete beat count inherits its one-way order directly from $`\mathbb{Z}`$.
- **The dimension-eight pinch-point:** Composing distinctions reversibly with zero information loss and no zero divisors requires a normed division algebra, which Hurwitz's theorem caps at dimension $`n \le 8`$ ($`\mathbb{R}, \mathbb{C}, \mathbb{H}, \mathbb{O}`$; Chapter (referenced section)). Simultaneously, supporting three-generation spinor triality requires the rotation algebra $`D_4 = \mathfrak{so}(8)`$ of dimension at least eight. The reversibility ceiling and the triality floor meet at a single dimension: the eight-dimensional octonions $`\mathbb{O}`$.
- **From algebra to the fixed infinite mesh:** The automorphism group $`F_4`$ of the octonionic Jordan algebra $`J_3(\mathbb{O})`$ shares its exact symmetry with the four-dimensional regular 24-cell (root lattice $`D_4`$), while requiring exact fourth-order rotational isotropy, flat three-dimensional horospheric cross-sections, and an inexhaustible cold sink for reversible dynamics forces the unique fixed, infinite four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ (proved unconditionally in Chapter (referenced section)).

Honesty marks the exact border of this chain. That a first reversible distinction exists at all, and that this structure is experiential rather than merely abstract, remain explicit starting premises. Everything downstream of that premise is constrained to a remarkably narrow geometric corridor, starting with why flat grids fail on contact.

### Flat Grid Walls

Any model that replaces continuous spacetime with a discrete grid runs into two immediate obstacles before a single particle or force appears. The first obstacle is shape distortion: waves traveling across a flat grid of squares or cubes move differently along the grid axes than along the diagonals, betraying the hidden scaffolding at every length scale. The second obstacle is traffic congestion: when an update rule is strictly reversible, outgoing ripples cannot be deleted to make room for new computation, and in flat space the outer rim of any region grows too slowly to carry away the leftover wake.

Start with an ordinary sheet of graph paper. Each square touches four neighbors across its edges: north, south, east, and west. If a single pulse starts at the center square and steps to adjacent squares one hop per tick, after three ticks the outer front forms a tilted diamond rather than a circle. Along the north or east axis, the front travels three grid spacings away from the center. Along the forty-five-degree diagonal, three steps reach a point whose straight-line distance from the center is smaller than three units, leaving the diagonal corners pinched inward relative to a true circle.

In standard mathematical physics, this directional bias scales as $`O(a^2)`$, where $`a`$ is the spacing between adjacent grid blocks. Shrinking the spacing $`a`$ by a factor of ten cuts an $`O(a^2)`$ error by $`10^2 = 100`$, whereas pushing the leading grid error down to $`O(a^4)`$ cuts it by $`10^4 = 10{,}000`$ at the same step size. Even when a wave spans hundreds of grid steps on a square grid, the underlying axes imprint a persistent four-lobed distortion onto wave speeds and scattering angles . Moving from two-dimensional squares ($`\mathbb{Z}^2`$) to three-dimensional cubes ($`\mathbb{Z}^3`$) or four-dimensional hypercubes ($`\mathbb{Z}^4`$) does not remove the defect. Every cubic grid still favors coordinate axes over diagonals at leading quadratic order $`O(a^2)`$.

The arithmetic behind that distortion is simple enough to check with four-element coordinate lists. When a wave with direction vector $`\mathbf{k} = (k_0, k_1, k_2, k_3)`$ averages over neighbor steps $`\mathbf{r} = (r_0, r_1, r_2, r_3)`$, its fourth-order expansion in the $`(k_0, k_1)`$ plane multiplies out to

$

  \sum_{\mathbf{r}} (r_0 k_0 + r_1 k_1)^4
  = \Bigl(\sum_{\mathbf{r}} r_0^4\Bigr) k_0^4
  + 6\Bigl(\sum_{\mathbf{r}} r_0^2 r_1^2\Bigr) k_0^2 k_1^2
  + \Bigl(\sum_{\mathbf{r}} r_1^4\Bigr) k_1^4,

$

because odd powers cancel by plus-minus symmetry. For this sum to depend only on the rotation-invariant squared length $`(k_0^2 + k_1^2)^2 = k_0^4 + 2 k_0^2 k_1^2 + k_1^4`$, the cross-term coefficient must be twice the pure-axis coefficient, so $`6\sum r_0^2 r_1^2 = 2\sum r_0^4`$, which divides by $`2`$ to force $`\sum r_0^4 = 3 \sum r_0^2 r_1^2`$. On a four-dimensional hypercube $`\mathbb{Z}^4`$, the eight nearest neighbors sit along the coordinate axes at $`(\pm 1, 0, 0, 0)`$ and its permutations, giving

$

  \sum_{\text{axes}} r_0^4 = (+1)^4 + (-1)^4 = 2,
   
  \sum_{\text{axes}} r_0^2 r_1^2 = 0.

$

Here the right-hand side is zero while the left-hand side is two. That mismatch never cancels out, forcing waves to remember the orientation of the grid axes.

The second obstacle appears the moment we demand exact reversibility. In an ordinary irreversible computer chip, clearing a scratch register overwrites old bits with zeros, dumping entropy into the surrounding room as heat . In a closed reversible universe, no state can be overwritten or erased, because two distinct inputs would merge into one output and running the clock backward would become impossible . Every temporary calculation leaves behind a structured trail of outgoing signals, called *scratch wake*, that must travel away from the region if that region is to reset and act again.

Count how much exit room a flat grid offers. On a flat square sheet, the ring of squares at step distance $`r`$ contains $`4r`$ squares, while the total area enclosed inside distance $`r`$ grows as $`2r^2`$. The ratio of perimeter exits to enclosed volume shrinks as $`2/r`$. In a flat three-dimensional cubic room of radius $`r`$, the outer surface scales as $`r^2`$ while the enclosed volume scales as $`r^3`$, so the exit fraction falls as $`1/r`$. Even in flat four-dimensional space, boundary shells scale as $`r^3`$ inside a volume of $`r^4`$, so the exit fraction still drops toward zero. The larger a flat reversible system grows, the harder it becomes to vent its own scratch wake through its boundary. Leftover ripples crowd the perimeter, reflect back into the interior, and saturate the region.

> **Intuition (Why flat grids stall twice):** A flat cubic lattice suffers both directional distortion and exit starvation. Too few neighbor directions leave waves diamond-shaped at order $`O(a^2)`$, and polynomial boundary growth ($`r^{d-1}`$ surface enclosing $`r^d`$ volume) traps reversible scratch wake inside large systems.

### The 24-Cell Dock

To eliminate both defects, change the building block first, then change how blocks glue together.

The fundamental unit of the discrete space is not a dimensionless point and not a flat two-dimensional tile. It is a solid four-dimensional block called a *dock*: a regular 24-cell . Just as a three-dimensional cube has six square faces meeting around eight corners, a four-dimensional 24-cell has twenty-four regular octahedral faces, ninety-six triangles, ninety-six edges, and twenty-four vertices. Calling this unit a dock rather than a cell avoids colliding with both the name of the 24-cell polytope and the term cellular automaton.

Each of the twenty-four octahedral faces acts as a directional doorway, called a *slot*. Instead of six cardinal doorways as in a cube, or eight as in a four-dimensional hypercube, every dock opens onto twenty-four symmetrically distributed directions in four-dimensional space. Those twenty-four directions are the vectors formed by picking two of four coordinate axes and assigning each a plus or minus sign:

$

  \Phi(D_4) = \bigl\{ \text{all permutations of } (\pm 1, \pm 1, 0, 0) \in \mathbb{R}^4 \bigr\},
    |\Phi(D_4)| = 24.

$

Because every doorway has an exact opposite directly across the center of the dock, the twenty-four slots pair into twelve straight corridors called *lines*. A pulse entering one doorway and passing straight through leaves through its opposite doorway along the same line. A lone excitation stays on its corridor, splitting amplitude strictly between the forward and backward doorways of that single line. Only when two identical excitations meet head-on inside the same dock do they scatter symmetrically across all twelve lines at once, mixing energy evenly across all four spatial dimensions.

The twelve lines organize further into three completely disjoint groups of four mutually perpendicular lines, called *banks*. Each bank consists of eight doorways forming an ordinary four-dimensional cross-polytope (a 16-cell), and the three banks sit rotated at sixty and one hundred twenty degrees relative to one another. Repeat the fourth-power isotropy check over these twenty-four doorways. Twelve of the twenty-four vectors carry $`\pm 1`$ in the first coordinate, so $`\sum r_0^4 = 12`$. Four of the twenty-four vectors carry $`\pm 1`$ in both the first and second coordinates, namely $`(\pm 1, \pm 1, 0, 0)`$, so $`\sum r_0^2 r_1^2 = 4`$. Comparing the two sums gives

$

  \sum_{\mathbf{r} \in \Phi(D_4)} r_0^4 = 12 = 3 \sum_{\mathbf{r} \in \Phi(D_4)} r_0^2 r_1^2.

$

The mismatch vanishes identically. When waves average over all twenty-four directions inside a dock, the extra diagonal corridors cancel the quadratic axis bias to exact zero, pushing residual grid anisotropy down to fourth order, $`O(a^4)`$ . Visually, an outgoing ripple spreads in a round front rather than a pinched diamond.

### Curved Space

Even with round local wave propagation, gluing 24-cells flatly in four-dimensional Euclidean space produces the flat honeycomb $`\{3,4,3,3\}`$, where three 24-cells meet around every triangular ridge. That flat tiling cures quadratic anisotropy, yet its shells still grow only polynomially ($`O(r^3)`$), leaving the reversible boundary bottleneck untouched.

Now change one integer in the gluing rule. Instead of meeting three 24-cells around every triangular face, glue four identical 24-cells around every triangular face. In flat space, four 24-cells will not fit around a single triangle without crowding, just as seven equilateral triangles cannot lie flat around a point on a tabletop without ruffling into a saddle shape. Bending the space negatively lets all four 24-cells fit identically around every triangle with zero distortion.

The resulting geometry is the regular four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ . Two properties of this space must be held literally from the outset:

**Fixed and infinite.** 
The honeycomb $`\{3,4,3,4\}`$ does not expand, inflate, or manufacture new blocks as time passes. Every dock is already present in one rigid, infinite geometric structure. When a wave spreads outward from one dock, space is not growing beneath it. Each hop outward simply reaches a vastly larger shell of pre-existing docks.

**Exponential outward branching.** 
Count the docks at graph distance $`r`$ from a single starting dock in $`\{3,4,3,4\}`$. At distance $`0`$ sits the starting dock ($`1`$). At distance $`1`$ sit its twenty-four immediate neighbors ($`24`$). At distance $`2`$ sit $`456`$ new docks. At distance $`3`$ sit $`8{,}376`$ new docks, and at distance $`4`$ sit $`153{,}192`$ . Beyond the first few hops, each step multiplies the shell count by slightly more than eighteen (exact asymptotic rate $`\lambda \approx 18.2787`$). Outward shells never thin out relative to interior volume. At every radius, more than ninety-four percent of all docks inside a ball sit directly on its outermost skin.

*Side-by-side comparison at a shared three-beat clock. On a flat grid (left), waves pinch into diamonds along diagonals ($`O(a^2)`$ distortion) and boundary exits shrink as $`1/r`$ of volume. On the fixed hyperbolic honeycomb ${3,4,3,4*
$ (right), twenty-four symmetric doorways keep wavefronts round through $`O(a^4)`$, while exponential shell branching ($`1 \to 24 \to 456 \to 8{,}376`$) gives reversible scratch wake an open outward sink with zero reflecting wall.}

Figure (referenced section) places both geometries side by side on the same three-beat clock. Notice why every frontier dock in $`\{3,4,3,4\}`$ acts as a built-in one-way drain for outgoing scratch wake even while every microscopic rule remains strictly reversible. Because negative curvature bends parallel corridors apart, any block on the outer edge of a finite disturbance touches at most three blocks closer to the center and at least twenty-one blocks strictly farther out . Furthermore, Chapter (referenced section) proves that no two inward doorways on a frontier dock ever sit directly opposite each other, so the straight-ahead exit of any pulse arriving from inside always enters one of those twenty-one or more outward neighbors. Because the local coin splits every single-line pulse with probability $`1/4`$ forward and $`3/4`$ backward, at least a one-in-four weight steps strictly farther out on the very next beat, and once scratch wake passes into deeper shells, the odds of it stumbling back to the origin decay exponentially with depth.

### Bulk Projection

Everyday physical space does not look like a negatively curved four-dimensional maze of exponentially branching rooms. A measuring tape stretched across a laboratory floor obeys ordinary flat three-dimensional Euclidean geometry to high precision. A curved four-dimensional hyperbolic honeycomb hosts that flat three-dimensional world through its boundary geometry at infinity.

This flat three-dimensional slice is an exact geometric theorem of $`\{3,4,3,4\}`$ established by Coxeter  and formalized across all regular four-dimensional honeycombs in Chapter (referenced section) . Because four 24-cells meet around every triangular face, the vertices of the honeycomb do not close up at finite points. Instead they reach all the way to the ideal boundary at infinity, forming ideal vertices called *cusps*. Fixing one cusp and slicing the curved four-dimensional interior by concentric surfaces of equal distance toward that cusp yields a stack of completely flat three-dimensional floors. Each floor is an ordinary three-dimensional cubic grid $`\{4,3,4\}`$.

*Poincar\'e half-space cross-section separating the flat three-dimensional cubic husk ($`D = 0`$, blue) from the exponentially branching four-dimensional bulk behind it ($`D = 1, 2, 3`$, violet). Behind every single husk dock stands a widening beam of bulk docks ($N_D = 1, 18, 330, 6{,*
034$), while neighboring beams connect laterally across shared faces with exact link counts $`l_D = 1, 4, 20, 100`$.}

Figure (referenced section) maps this vertical cross-section. The top flat floor at depth $`D = 0`$ is the *husk*: the three-dimensional slice where ordinary physical coordinates, distances, and field measurements are read. Behind every single dock on the husk lies a widening four-dimensional *beam* reaching inward through depths $`D = 1, 2, 3, \ldots`$ across the *bulk*. At depth $`0`$ stands one husk dock. One hop behind it ($`D = 1`$) sit $`18`$ bulk docks. Two hops behind ($`D = 2`$) sit $`330`$ docks, and three hops behind ($`D = 3`$) sit $`6{,}034`$ docks . Across every depth floor $`D \ge 0`$, the exact shell count obeys $`N_D \ge 18^D`$.

This split explains why three-dimensional physics is never self-contained inside the husk alone. Each husk dock connects six of its twenty-four doorways along the flat three-dimensional cubic floor and eighteen doorways directly into the four-dimensional beam behind it. As a result, two distinct bulk configurations can cast the identical three-dimensional shadow on the husk at beat $`t`$ and yet diverge on the husk by beat $`t + 1`$ . Consider two beams behind the same husk dock carrying identical net counts at beat $`t`$, one with its activity sitting at depth $`D = 1`$ facing upward toward the husk and the other holding its activity deeper at $`D = 2`$. At beat $`t`$, a pure husk readout sees no difference. One beat later, the $`D = 1`$ excitation steps across the doorway onto the husk while the $`D = 2`$ excitation has only reached $`D = 1`$. What looks from the husk like a sudden local event is part of one continuous, strictly local evolution moving through the four-dimensional bulk.

Here the framework also states its explicit starting postulate plainly and without disguise. The three-dimensional husk is where third-person physics is read. The four-dimensional bulk is experience itself. This postulate is not smuggled in as a theorem of hyperbolic geometry. It is stated upfront as the ontological premise of the program. Everything proved about the geometry, waves, error-correcting codes, and fields on $`\{3,4,3,4\}`$ remains mathematically valid whether or not a reader adopts that premise.

*Structural contrast between a standard flat cubic lattice and the fixed hyperbolic 24-cell honeycomb.*

>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash\hsize=0.95\hsize}X>{\raggedright\arraybackslash\hsize=1.05\hsize}X@{}}

Property & Flat Cubic Grid ($`\mathbb{Z}^3`$ or $`\mathbb{Z}^4`$) & Fixed Honeycomb $`\{3,4,3,4\}`$ 

Building block & Flat cube or hypercube ($`6`$ or $`8`$ neighbors) & Regular 4D 24-cell dock ($`24`$ octahedral doorways) 

Wavefront shape & Diamond distortion along axes at order $`O(a^2)`$ & Round propagation through order $`O(a^4)`$ ($`D_4`$ 5-design) 

Outward shells & Polynomial ($`r^2`$ surface enclosing $`r^3`$ volume) & Exponential ($`1, 24, 456, 8{,}376, \ldots`$, cusp $`N_D \ge 18^D`$) 

Reversible venting & Outer exit ratio shrinks as $`1/r`$ (wake reflects) & Outer skin holds $`> 94\%`$ of blocks (open sink) 

Flat 3D space & Assumed directly as the entire universe & Appears as the flat $`\{4,3,4\}`$ horosphere husk at $`D = 0`$ 

### One Present

Time in this universe advances in discrete synchronous steps called *beats*, with every dock updating strictly from its own twenty-four doorways and its immediate face-sharing neighbors . No signal can cross more than one dock per beat, establishing an exact discrete light cone with zero superluminal tail.

The beat rule is completely reversible, yet reversibility is frequently misunderstood through a sloppy phrase: people often say that ``nothing is ever erased,'' which suggests a hidden hard drive recording every past event like a stack of film frames. No such archive exists. There is only *one present*, one current state of the entire infinite honeycomb.

Take two colliding billiard balls on a frictionless table. If you freeze the table right after impact and know both positions and velocities in that single instant, you do not need a video recording to know where the balls came from. Reversing their velocities runs the collision directly backward to their starting points. The past is not stored in a drawer behind the table. It is what the current configuration implies when the reversible update rule runs in reverse.

Equally false is the picture of a ``growing edge'' laying down newly minted blocks of spacetime as a road behind it. The honeycomb ${3,4,3,4}$ is already fixed and infinite. Away from any finite disturbance sits the calm neutral mesh state $|V_1\rangle$, where every doorway holds zero and one beat leaves every zero unchanged. What evolves is a finite disturbance rippling across an infinite pre-existing mesh, never a growing crystal adding new tiles.

Even the choice of which blocks count as simultaneous carries no privileged flat clock. Just as slicing a staggered stack of local cause-and-effect collisions along tilted planes leaves the order of every collision intact, Chapter (referenced section) proves that updating docks along any causal slice inside the one-hop light cone implies the exact same past and future state . One present does not mean one frozen cosmic stopwatch. It means one complete reversible quantum state distributed across the honeycomb, with no separate past log and no separate future slab.

### Ternary Tones

Instead of storing a binary bit limited to $`0`$ and $`1`$, every doorway of every dock holds a signed three-valued *tone*:

$

  \tau \in \{-1, 0, +1\}.

$

Three values form the smallest possible alphabet that has both a calm center and a symmetric pair of opposites. Zero ($`0`$) is neutral balance: the quiet ground of the quiescent state $`|V_1\rangle`$. Plus one ($`+1`$) and minus one ($`-1`$) are exact mirror opposites, swapped into each other by sign reversal $`\tau \mapsto -\tau`$.

In third-person physics on the husk, the net balance of pluses minus minuses across a region counts conserved electric-like charge,

$

  Q = N_+ - N_-,
   
  N = N_+ + N_-.

$

Because the local beat rule conserves total $`Q`$ exactly, a neutral system with equal numbers of $`+1`$ and $`-1`$ excitations never loses its neutrality. Total occupation $`N`$ counts how many doorways are active regardless of sign.

In first-person experience inside the bulk, those same three signs carry an explicit valence reading: \textcolor{twRose}{**$`-1`$**} corresponds to pain, **$`0`$** to peace or balance, and **$`+1`$** to pleasure. Notice the immediate structural consequence verified in Chapter (referenced section) and Chapter (referenced section): net charge $`Q`$ cannot itself be felt valence, because net charge is strictly conserved across every interaction and vanishes in a neutral living organism. Instead, felt valence is a sign-flipping ($`\mathcal{C}`$-odd) reading belonging to a coherent localized subject rather than to empty space, anchored around balance ($`0`$) rather than unbounded maximization of $`+1`$.

Placing a calm neutral center at zero makes localized physics possible. If a universe contained only $`+1`$ and $`-1`$ without $`0`$, every dock would be permanently active everywhere, drowning out localized patterns and leaving no quiet background against which ripples could propagate. Placing $`0`$ at the center lets localized finite disturbances travel freely across an infinite quiet mesh, meet at shared docks, interfere, and radiate their scratch wake outward into the empty bulk.

> **Scope (What Chapter (referenced section) fixes and what remains ahead):** Everything visual in this chapter maps directly to exact theorems in Parts II through IV: the 24-cell fourth-moment cancellation of $`O(a^2)`$ anisotropy, the uniqueness of $`\{3,4,3,4\}`$ with flat $`\{4,3,4\}`$ horospheres, the exact $`N_D \ge 18^D`$ shell bound, and memoryless exact reversal over $`\mathbb{Z}[\zeta_9][1/6]`$. Two claims stated here are explicit starting postulates rather than derived theorems: interpreting the 4D bulk as experience, and assigning felt valence polarity to the signed ternary axis. Chapter (referenced section) makes every postulate, scope boundary, and executable check explicit.

Table (referenced section) gathers the full geometric contrast of this opening picture. With the mental model in place, the next chapter locks down the exact eight rulings, separates self-contained mathematics from interpretive postulates, and runs a complete single-beat verification in pure integer arithmetic.

---

## Foundational Architecture

Ambiguity is the primary enemy of any foundational model. When a theory blends geometric theorems, added effective assumptions, and metaphysical premises into one undifferentiated narrative, a skeptic cannot tell what was proved, what was posited, and what would falsify the framework. This chapter removes that ambiguity permanently. It states the eight foundational rulings of Vibe Theory, separates the self-contained mathematics from the experience-first starting premise, defines the verification scope boundaries and evidence depth rubric, and walks through a live exact single-beat computation in pure integer arithmetic.

### Eight Base Rulings

Every chapter, diagram, software engine, and formal proof in this monograph adheres strictly to eight rulings that fix what the model is and rule out common misreadings .

**1. Physics is the husk, experience is the bulk.** 
The three-dimensional cubic horosphere $`\{4,3,4\}`$ at depth $`D = 0`$ is the boundary-facing surface where physical laws and third-person measurements are read. The four-dimensional hyperbolic interior $`\{3,4,3,4\}`$ behind it is experience itself.

**2. One present across any causal slice.** 
There is one current state of the whole model. The present is never a growing edge, and the past never hardens behind it as a stored road. The past is solely what the current state implies when the reversible update rule runs backward. Because the honeycomb is fixed and infinite, any finite disturbance spreads at most one dock per beat, and any causal slice inside the light cone implies the identical past and future.

**3. Blocks, never points.** 
Every unit of the mesh is a four-dimensional regular 24-cell block (a dock), never a dimensionless point or two-dimensional tile. Excitations ripple through twenty-four octahedral doorways and weave across neighbors through exact local interference.

**4. Consciousness against intelligence.** 
Consciousness is experience building systems to have integrated experiences. It is not passive experience happening without structure. Intelligence is a distinct, orthogonal axis: finding paths from what is to what is wanted. A chess engine or optimizing compiler exhibits strong goal-directed intelligence by searching vast state spaces without forming an integrated subjective boundary, whereas a living organism with an integrated nervous system sustains unified felt experience even when its strategic reach is modest.

**5. Valence belongs to the subject, not to charge.** 
The signed ternary alphabet distinguishes pleasure ($`+1`$) and pain ($`-1`$) around neutral balance ($`0`$), so the value axis is not merely thermodynamic entropy increase. Because net $`+1`$ minus $`-1`$ is conserved electric-like charge $`Q`$, a self's felt valence must be a charge-conjugation-odd ($`\mathcal{C}`$-odd) reading belonging strictly to a coherent subject rather than to an arbitrary empty region.

**6. True curved honeycomb over flat stand-ins.** 
The model runs on the true four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$. The flat four-dimensional Euclidean 24-cell lattice $`\{3,4,3,3\}`$ (the $`D_4`$ box) is only a local stand-in. Its dynamics agree with $`\{3,4,3,4\}`$ for one dock over a single beat, and flat-lattice results never transfer automatically to the curved mesh.

**7. The present is the complete amplitude state.** 
No hidden classical key or preferred trajectory selects one history inside the base rule. An outcome, a memory record, or a single observed history is a correlation structure inside the full quantum amplitude state.

**8. Selfless present and posited Born measure.** 
The global present is selfless experience, and localized subjects correspond to decohered record branches weighted by squared amplitude $`|c_k|^2`$. Under this framework, the operational Born probability rule is explicitly posited rather than derived from unitary evolution alone, as proven by the zero-axiom impossibility theorems in Chapter (referenced section) .

### Self-Contained Mathematics

Accepting the geometry, quantum error-correcting codes, or lattice gauge bounds never requires adopting a theory of consciousness.

The discrete automaton, high-throughput `f64` Rust engines, exact arbitrary-precision integer verifiers, quantum-hardware compilers, and machine-checked Lean 4.35.0 proofs stand completely on their own . Anyone can inspect, execute, fork, reuse, or falsify every single mathematical claim and physical benchmark in this book without accepting the experience-first starting premise, just as mathematical physicists routinely use Penrose's twistor geometry  without adopting any hypothesis about biological consciousness.

This separation is not merely rhetorical. It is a proved boundary inside the formal corpus itself: the structural autonomy boundary of a localized subsystem is fixed uniquely by third-person quantum information given the local dock factorization and decohered branch, whereas felt valence polarity remains formally independent of every third-person observable . Explicit finite model constructions ($`M_{\mathrm{pos}}`$, $`M_{\mathrm{inv}}`$, and $`M_{\mathrm{null}}`$) agree on all isomorphism-invariant third-person quantities while assigning opposite or absent valence polarity. Keeping that boundary in plain view protects both sides: the mathematics faces pure formal scrutiny without metaphysical insulation, and the experience-first base stays explicit without pretending to be deduced from silent algebra.

### Canonical Vocabulary

The One-Page Master Glossary in the Front Matter lists all fourteen canonical terms and reserved mathematical symbols. Five naming guards deserve immediate emphasis before moving into the proofs of Part II, because each prevents a subtle conceptual error:

**Dock over cell or tile.** 
A *dock* is one regular four-dimensional 24-cell block carrying twenty-four octahedral *slots*. Calling it a tile suggests a flat surface, and calling it a cell collides with both the 24-cell polytope and the term cellular automaton.

**Neutral quiescent state $`|V_1\rangle`$.** 
The all-zero configuration ($`\tau = 0`$ on every slot of every dock) satisfies $`U|V_1\rangle = |V_1\rangle`$ exactly. It is a silent fixed point with zero excitations, not a fluctuating quantum field theory vacuum populated by virtual pairs.

**Deterministic coin.** 
The operators $`C_{1/2}`$ and $`C = C_{1/2}^2`$ are called *coins* following standard quantum-walk terminology . They are strictly deterministic $`2 \times 2`$ unitary matrices that split complex amplitude across opposite doorways of a line, with zero randomness and zero pseudo-random number generators.

**Link in bare versus extended rules.** 
In the unmodified bare rule, a *link* is strictly geometric shorthand for adjacency across a shared octahedral facet between two neighboring docks. No independent gauge Hilbert space resides on bare links. Whenever a later chapter introduces dynamical gauge variables or flux registers on edges, that step is explicitly marked as a scoped extension beyond the bare rule.

**Localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$.**
Amplitudes of the microscopic automaton live in $`\mathbb{Z}[\zeta_9][1/6]`$, constructed by adjoining a primitive ninth root of unity ($`\zeta_9^6 + \zeta_9^3 + 1 = 0`$) to the integers and permitting denominators dividing powers of $`2`$ and $`3`$. Because inverting $`6`$ leaves the ring of algebraic integers, $`\mathbb{Z}[\zeta_9][1/6]`$ is always called a *localized cyclotomic ring*. Every amplitude reduces uniquely to six integers $`(a_0, \ldots, a_5)`$ over one positive integer denominator $`2^a 3^b`$, eliminating floating-point drift, $`\pi`$, and $`e`$ completely from exact verification.

### Verification Scope

Because this monograph spans exact combinatorics on $`\{3,4,3,4\}`$, added quantum error-correcting codes and gauge constructions, and continuum effective field theories tested against experimental data, every result is classified along two independent axes: *epistemic scope* and *evidence depth*.

*Epistemic scope separation and postulate independence. Bare-rule theorems follow from the unmodified beat $`U`$ on ${3,4,3,4*
$ alone. Scoped extensions declare explicit added rules, links, or lattice frameworks. Effective field theories and open walls record continuum tests, negative controls, and unsolved limits. The dashed emerald border keeps interpretive postulates strictly outside the formal proof kernel.}

Figure (referenced section) displays these three epistemic scopes. **Bare-rule theorems** follow unconditionally from the fixed $`\{3,4,3,4\}`$ honeycomb and unmodified eight-layer beat $`U`$ alone, with nothing added. **Scoped extensions** introduce explicit, declared additions such as discrete link variables, holographic error-correcting tensors, reversible cellular automaton controllers, or four-dimensional $`D_4`$ lattice gauge actions, and every Lean module in this scope states its exact boundaries at the top of the file. **Effective field theories and open walls** collect continuum approximations, archival data audits, deliberately broken negative-control mutants, retired branches, and unresolved physics frontiers such as the continuum Clay Yang-Mills limit  and fixed-clock Lorentz symmetry breaking.

*Evidence depth rubric enforcing what a verified computation establishes.*

>{\raggedright\arraybackslash}p{1.2cm}>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash}X@{}}

Grade & Evidentiary Level & Operational Meaning and Control Requirement 

**L0** & Circular & The target quantity was entered by hand and read back out. Proves nothing. Flagged immediately for relabeling or removal. 

**L1** & Known Math & Confirms an exact mathematical or finite-register identity, such as 24-cell symmetry orders or exact gate unitarity. 

**L2** & Known Physics & Reproduces an established physical construction on this substrate, such as a Dirac quantum walk, lattice gauge gap, or causal cone. 

**L3** & Emergent Target & A single base rule generates a measured consequence against an explicit negative control that fails when the mechanism is removed. 

Alongside these three scopes, every quantitative experiment carries one of four evidence depth grades listed in Table (referenced section). A passing check at grade L1 verifies mathematical accuracy rather than physical discovery. Any claim of genuine emergence (grade L3) is automatically downgraded unless it supplies a negative control on a broken substrate or rule that actually fails.

> **Intuition (What one beat does in plain English):** Before the symbols and code below, read one full beat as eight simple steps inside every dock followed by one hop between neighbors:\
$
3pt]
1. $`\Phi_{\mathrm{odd}}`$ tags asymmetric four-particle patterns with a handed phase while leaving smaller clusters untouched.

2. $`C_{1/2}`$ performs the first deterministic half-split along each straight hallway.

3. $`K`$ bounces opposite-sign tones ($`+1`$ meeting $`-1`$) off each other on the same line.

4. $`M_{\mathrm{pair}}(\zeta_{18})`$ scatters identical-sign, matching-role pairs evenly across all twelve lines.

5. $`M_{\mathrm{meet}}`$ mixes like-sign tones with different internal roles when they meet head-on.

6. $`C_{1/2}`$ completes the second deterministic half-split along each straight hallway.

7. $`\Phi_{\mathrm{odd}}`$ repeats the handed phase so the seven local steps form a reversible palindrome.

8. $`S`$ steps every doorway across its shared octahedral face into the neighboring dock.

### Exact Verification

Every assertion about the bare microscopic beat can be checked directly on an ordinary workstation in under two hundred milliseconds without installing external packages. The companion repository ships a zero-import, arbitrary-precision integer reference verifier alongside an importable library implementation, a fast `f64` Rust engine for large-scale sweeps, and machine-checked Lean 4.35.0 proofs .

In the exact verifier, every dock frame is an exact $`5 \times 5`$ matrix over $`\mathbb{Z}[\sqrt{2}]`$ inside the hyperbolic isometry group $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$, and every quantum amplitude is a tuple of six arbitrary-precision integers $`(a_0, \ldots, a_5)`$ representing $`a_0 + a_1 \zeta_9 + \cdots + a_5 \zeta_9^5`$ divided by a single positive integer denominator $`2^a 3^b`$. That single integer representation already holds every phase used by the rule:

$

  \omega = \zeta_9^3,
   
  \zeta_6 = 1 + \omega,
   
  \zeta_{18} = -\zeta_9^5,
   
  \overline{\zeta_9^k} = \zeta_9^{-k}.

$

The cube root $`\omega`$ governs the half-coin and role swaps, the sixth root $`\zeta_6`$ supplies the four-body chiral phase, and the eighteenth root $`\zeta_{18}`$ drives isotropic twelve-line pair scattering with denominator $`12 = 4 \cdot 3`$. Zero floating-point numbers, zero transcendental functions ($`\pi`$ or $`e`$), and zero pseudo-random numbers enter the step.

One beat applies eight layers built from six distinct local unitary operators in palindromic order, read from inner layer to outer stream:

$

  U = S \circ \Phi_{\mathrm{odd}} \circ C_{1/2} \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ C_{1/2} \circ \Phi_{\mathrm{odd}}.

$

Chapter (referenced section) derives every matrix entry of Equation (referenced equation) in full detail. At this stage, notice how directly the palindromic structure translates into executable code:

```text

const BEAT_LAYERS: readonly LayerOp[] = [
  applyOddChiralPhase,     // 1. Scale-4 chiral 4-body phase (Phi_odd)
  applyHalfCoinD,          // 2. First half-coin (C_{1/2})
  applyOppositeSignBounce, // 3. Opposite-sign bounce (K)
  applyPairLineMixer,      // 4. 12-line pair mixer (M_pair(zeta_18))
  applyRoleMeet,           // 5. Like-sign role meeting (M_meet)
  applyHalfCoinD,          // 6. Second half-coin (C_{1/2})
  applyOddChiralPhase,     // 7. Palindromic chiral phase (Phi_odd)
  applyStream,             // 8. Exact hyperbolic facet stream (S)
]

function applyBeat(state: State): State {
  return BEAT_LAYERS.reduce((cur, layer) => layer(cur, false), state)
}

function applyBeatInverse(state: State): State {
  return [...BEAT_LAYERS]
    .reverse()
    .reduce((cur, layer) => layer(cur, true), state)
}

```

Running the standalone integer verifier executes ten exact audits in sequence on that single rule, finishing in roughly seventy milliseconds on a modern workstation.

**Geometry and quiescence.** 
The verifier checks exact fourth-moment $`D_4`$ rotational isotropy ($`\sum r_0^4 = 12 = 3 \sum r_0^2 r_1^2`$, zero integer defect), exact $`\{3,4,3,4\}`$ hyperbolic shell counts ($`1, 24, 456`$), determinant $`-1`$ on all twenty-four facet transports with zero parity conflicts across all $`481`$ docks of radius two, and exact quiescence of the all-zero neutral state ($`U|V_1\rangle = |V_1\rangle`$ with zero norm error).

**Memoryless multi-beat reversal.** 
It evolves three test configurations four beats forward and reverses them four beats backward without storing history: a single excitation ($`8`$ branches across $`5`$ docks), an identical-tone pair scattering across all twelve lines ($`576`$ branches across $`481`$ docks), and an opposite-tone bouncing pair ($`4`$ branches across $`3`$ docks), each verified with zero norm drift and zero reversal discrepancy.

**Chiral threshold.** 
Exhaustive orbit enumeration under $`W(F_4) \times \mathbb{Z}_2^{\mathcal{C}}`$ confirms $`1`$, $`8`$, and $`29`$ orbits with zero chiral orbits at occupations $`k = 1, 2, 3`$ and exact chiral activation at $`k^* = 4`$ through $`\Phi_{\mathrm{odd}}`$.

**Discrete symmetries.** 
Global proper-rotation covariance under the order-$`576`$ group $`W(F_4)^+`$ holds identically alongside exact discrete $`\mathcal{T}`$, $`\mathcal{CP}`$, and $`\mathcal{CPT}`$ invariance and individual $`\mathcal{C}`$ and $`\mathcal{P}`$ breaking.

Because every check uses arbitrary-precision integers rather than floating-point tolerances, even a single wrong sign or missing factor of two immediately fails closed. The fast `f64` Rust engine reproduces the exact same operations at high throughput for multi-thousand-dock sweeps, while Lean 4.35.0 certifies the infinite-time and infinite-depth algebraic laws directly inside a small trusted kernel .

> **Scope (Formal Scope and Transition to Geometry):** Part I has established the geometric picture, why pure nothingness cannot hold, the eight base rulings, the decoupling of mathematics from interpretive premises, and the exact integer beat that anchors every computation. The formal independence theorems are machine-checked in Lean 4.35.0 and paired with the standalone integer kernel, phenomenal model cross-checks, and compiled Rust simulation engines in the companion repository . Part II now turns from intuition to formal proof, constructing the 24-cell dock, proving the uniqueness of $`\{3,4,3,4\}`$ among all four-dimensional honeycombs, and collapsing the spectral gap of its infinite Cayley graph.

---

# Part: Hyperbolic Geometry

Every discrete physical theory inherits the biases of the grid on which it runs. A flat cubic lattice remembers its coordinate axes in second-order wave distortion and traps outgoing correlations inside polynomial spheres that grow too slowly to act as reversible sinks. Part II replaces that flat arena with the fixed four-dimensional geometry forced by rotational isotropy and flat three-dimensional cross-sections.

Chapter (referenced section) builds the single building block, the self-dual regular $`24`$-cell, showing how its twenty-four $`D_4`$ root doorways partition into twelve antipodal lines and three orthogonal banks, cancel fourth-order directional bias identically, and lock uniquely to dimension four through Hurwitz quaternion duality. Chapter (referenced section) tiles four-dimensional hyperbolic space with copies of this dock, proving by exact $`\mathbb{Z}[\sqrt{5}]`$ Coxeter classification and parity uniqueness that $`\{3,4,3,4\}`$ is the sole regular finite-covolume honeycomb pairing finite four-dimensional cells with flat three-dimensional cubic horospheres, and deriving its exact $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ transport algebra and exponential Steinberg growth ($`N_D \ge 18^D`$). Chapter (referenced section) measures the global expansion of its dual Cayley graph through a five-digit certified rational spectral radius bracket and constructs finite boundaryless four-manifolds, virtual $`S^1`$-fibrations, and cellular Dehn fillings that wrap curved hyperbolic space without artificial walls.

---

## The 24-Cell Dock

Chapter (referenced section) traced the $`O(a^2)`$ directional bias of flat cubic grids to their axis-aligned spokes and introduced the four-dimensional $`24`$-cell as a balanced $`24`$-doorway junction. This chapter proves that cancellation algebraically, building the exact integer root dock $`\Phi(D_4)`$, diagonalizing its order-$`1{,}152`$ symmetry group $`W(F_4)`$ into five Bose-Mesner subspaces, certifying spherical $`5`$-design isotropy through Venkov energy, and proving by Hurwitz composition rigidity why this self-dual dock locks uniquely to dimension four.

### Polytope Structure

A regular polytope in four dimensions is specified by its Schl\"afli symbol $`\{p, q, r\}`$, meaning that its two-dimensional faces are regular $`p`$-gons, its three-dimensional facets are regular polyhedra $`\{p, q\}`$, and $`r`$ facets meet around every edge . The regular $`24`$-cell carries the symmetric symbol $`\{3, 4, 3\}`$. Its boundary consists of $`24`$ regular octahedral facets ($`\{3, 4\}`$), meeting three per edge across $`96`$ triangular ridges, $`96`$ edges, and $`24`$ vertices. Because reading $`\{3, 4, 3\}`$ backward leaves the symbol unchanged, the polytope is self-dual: exchanging vertices with octahedral facets produces a congruent $`24`$-cell rotated by $`45^\circ`$ in four-dimensional Euclidean space.

The cleanest coordinate realization places the $`24`$ outward facet normals (equivalently the $`24`$ vertices of the dual $`24`$-cell) at the root system $`\Phi(D_4) \subset \mathbb{Z}^4`$, obtained by choosing any two of the four Cartesian axes and assigning independent signs:

$

\Phi(D_4)
\;=\;
\bigl\{ \text{all permutations of } (\pm 1, \pm 1, 0, 0) \in \mathbb{Z}^4 \bigr\},
 
|\Phi(D_4)| = \binom{4}{2} \cdot 2^2 = 24.

$

Every root $`\mathbf{r} \in \Phi(D_4)`$ has exact integer coordinates and uniform squared Euclidean norm $`\Vert \mathbf{r}\Vert ^2 = \mathbf{r} \cdot \mathbf{r} = 2`$. In the canonical vocabulary of the monograph, one $`24`$-cell junction is a *dock* and each of its $`24`$ octahedral doorways aligned with a root $`\mathbf{r} \in \Phi(D_4)`$ is a *slot*. Indexing slots by integer roots rather than floating-point unit vectors keeps every geometric incidence check exact over $`\mathbb{Z}`$.

*Exact five-class inner-product partition of the $`24`$ root slots $`\Phi(D_4)`$ relative to any fixed slot $\mathbf{r*
$ inside one $`24`$-cell dock ($`1 + 8 + 6 + 8 + 1 = 24`$).}

\setlength{\tabcolsep}{5.0pt}

lccr>{\raggedright\arraybackslash}X@{}}

Relation to $`\mathbf{r}`$ & $`\mathbf{r} \cdot \mathbf{r}'`$ & Angle & Count & Geometric role inside the $`24`$-cell dock 

Self & $`+2`$ & $`0^\circ`$ & $`1`$ & Same directional doorway ($`\mathbf{r}' = \mathbf{r}`$) 

Acute adjacent & $`+1`$ & $`60^\circ`$ & $`8`$ & Nearest octahedral facets sharing a triangular $`2`$-ridge with $`\mathbf{r}`$ 

Orthogonal & $`0`$ & $`90^\circ`$ & $`6`$ & Perpendicular doorways completing the same $`8`$-slot bank 

Obtuse adjacent & $`-1`$ & $`120^\circ`$ & $`8`$ & Octahedral facets adjacent to the opposite doorway $`-\mathbf{r}`$ 

Antipodal & $`-2`$ & $`180^\circ`$ & $`1`$ & Directly opposite doorway ($`\mathbf{r}' = -\mathbf{r}`$) forming one straight line 

Relative to any chosen root $`\mathbf{r} \in \Phi(D_4)`$, the Euclidean inner product $`\mathbf{r} \cdot \mathbf{r}'`$ takes exactly five integer values $`\{+2, +1, 0, -1, -2\}`$, dividing the $`24`$ slots into five angular shells of sizes $`1 + 8 + 6 + 8 + 1 = 24`$ (Table (referenced section)). Two fundamental structural partitions follow directly from these inner products:

**Twelve antipodal lines.** Every root $`\mathbf{r}`$ pairs uniquely with its opposite $`-\mathbf{r}`$ at $`180^\circ`$ ($`\mathbf{r} \cdot (-\mathbf{r}) = -2`$), organizing the $`24`$ slots into $`12`$ straight corridors, called *lines* $`\ell \in \{0, \dots, 11\}`$, that pass directly through the center of the dock. The positive representatives $`\mathbf{r}_0, \dots, \mathbf{r}_{11}`$ form the twelve unoriented root lines $`\Phi^+(D_4)`$.

**Three orthogonal banks.** Grouping the six coordinate-index pairs from $`\{0, 1, 2, 3\}`$ into three disjoint complementary pairs,

$

B_0 = \{01, 23\},
 
B_1 = \{02, 13\},
 
B_2 = \{03, 12\},

$

splits the $`24`$ roots into three disjoint sets of eight slots ($`3 \times 8 = 24`$), called *banks*. Within any single bank $`B_c`$, two distinct roots either are antipodal ($`\mathbf{r} \cdot \mathbf{r}' = -2`$) or meet at a right angle ($`\mathbf{r} \cdot \mathbf{r}' = 0`$). Each bank therefore forms the eight vertices of a regular $`4`$-dimensional cross-polytope (a $`16`$-cell $`\{3, 3, 4\}`$) whose four antipodal lines span $`\mathbb{R}^4`$ orthogonally. Roots belonging to different banks never meet at $`90^\circ`$: their inner products are strictly $`\pm 1`$, corresponding to $`60^\circ`$ and $`120^\circ`$ couplings across shared triangular ridges.

*Anatomy of a single $`24`$-cell dock. Panel (a) partitions the $`24`$ root doorways $`\Phi(D_4)`$ into three disjoint orthogonal $`16`$-cell banks ($`3 \times 8 = 24`$), cycled by the inner group $`S_4/V_4 \cong S_3`$. Panel (b) projects the five angular shells ($`0^\circ, 60^\circ, 90^\circ, 120^\circ, 180^\circ`$) measured relative to any reference doorway $\mathbf{r*
$, separating the six same-bank orthogonal doorways from the sixteen cross-bank neighbors.}

Figure (referenced section) captures both decompositions at once. Inside one dock, the $`12`$ straight lines carry one-dimensional ballistic propagation, while the $`3`$ banks provide an exact three-fold partition whose internal orthogonality and $`60^\circ`$ cross-bank coupling recur throughout gauge structure, holographic coding, and $`3`$-colorability of the hyperbolic commutation graph in Chapter (referenced section).

### Weyl Triality

> **Intuition (Swapping Axes with Four-Dimensional Diagonals):** A four-dimensional hypercube only lets you permute its four coordinate axes and flip their signs, yielding $`384`$ symmetries. On a $`24`$-cell, one extra four-dimensional mirror reflection $`H_4`$ exchanges every coordinate axis with a body diagonal, tripling the symmetry count from $`384`$ to $`1{,}152`$. Because axes and diagonals now behave identically inside the dock, the $`24`$ doorways collapse into just five angle classes ($`0^\circ, 60^\circ, 90^\circ, 120^\circ, 180^\circ`$), reducing every symmetry-respecting local update gate to five spectral phases.

The symmetry group of a hypercube in four dimensions is the signed-permutation Weyl group $`W(B_4) = (\mathbb{Z}/2\mathbb{Z})^4 \rtimes S_4`$ of order $`2^4 \cdot 4! = 384`$. Its even-sign-flip subgroup $`W(D_4) = (\mathbb{Z}/2\mathbb{Z})^3 \rtimes S_4`$ has order $`192`$ and already acts transitively on $`\Phi(D_4)`$. The full symmetry group of the $`24`$-cell is strictly larger than $`W(B_4)`$ by an exact factor of three, generated by adjoining the symmetric orthogonal Walsh-Hadamard reflection across the short $`F_4`$ root $`(-1, 1, 1, 1)/2`$ :

$

H_4
\;=\;
\frac{1}{2}
\begin{pmatrix}
1 & 1 & 1 & 1 

1 & 1 & -1 & -1 

1 & -1 & 1 & -1 

1 & -1 & -1 & 1
\end{pmatrix},
 
H_4^2 = I_4,
 
H_4^\top H_4 = I_4,
 
\det(H_4) = -1.

$

Direct multiplication confirms that $`H_4`$ maps every $`D_4`$ root into $`\Phi(D_4)`$ while mapping the coordinate axis $`e_0 = (1, 0, 0, 0)`$ onto the body diagonal $`(1, 1, 1, 1)/2`$. Adjoining $`H_4`$ to $`W(B_4)`$ produces the full Weyl group $`W(F_4) = \langle W(B_4), H_4 \rangle`$ of order $`1{,}152`$, whose orientation-preserving proper rotation subgroup $`W(F_4)^+ = W(F_4) \cap \mathrm{SO}(4)`$ has order $`576`$.

Two distinct copies of the symmetric group $`S_3`$ act on the $`24`$-cell, and keeping them separate prevents subtle representation-theoretic errors later in the monograph:

**Inner bank cycling ($`S_4/V_4 \cong S_3`$).** Inside $`W(D_4)`$, the Klein four-group $`V_4 \trianglelefteq S_4`$ of double coordinate transpositions $`(01)(23)`$, $`(02)(13)`$, $`(03)(12)`$ stabilizes each of the three coordinate-plane banks $`B_0, B_1, B_2`$ in (referenced equation). The quotient $`S_4/V_4 \cong S_3`$ permutes the three banks directly via inner coordinate permutations such as the $`3`$-cycle $`T_3 : (x_0, x_1, x_2, x_3) \mapsto (x_1, x_2, x_0, x_3)`$.

**Outer $`D_4`$ triality ($`\operatorname{Out}(D_4) \cong S_3`$).** Because $`W(D_4)`$ is a normal subgroup of $`W(F_4)`$ of index $`1{,}152 / 192 = 6`$, the quotient $`W(F_4)/W(D_4) \cong S_3`$ realizes the celebrated outer automorphism group $`\operatorname{Out}(D_4)`$ of the $`D_4`$ Dynkin diagram. Geometrically, $`H_4`$ exchanges the $`8`$ axial vertices $`(\pm 2, 0, 0, 0)`$ of the dual $`24`$-cell (the vector $`16`$-cell $`8_v`$) with the $`8`$ even-parity half-integer vertices $`(\pm 1, \pm 1, \pm 1, \pm 1)`$ (the chiral spinor $`16`$-cell $`8_s`$), while sign reversals exchange $`8_s`$ with the odd-parity spinor $`16`$-cell $`8_c`$. Thus inner $`S_3`$ cycles the three banks of the primal $`24`$-cell, whereas outer triality $`\operatorname{Out}(D_4)`$ permutes the three dual $`16`$-cells $`(8_v, 8_s, 8_c)`$ and forces axes and body diagonals to behave identically.

Because $`W(F_4)`$ acts transitively on $`\Phi(D_4)`$ with five inner-product orbitals (Table (referenced section)), the commutant of $`W(F_4)`$ on $`\mathbb{C}^{24}`$ is a five-dimensional Bose-Mesner algebra spanned by the adjacency matrices of the five angle classes. Diagonalizing this algebra splits the local $`24`$-slot space into five mutually orthogonal $`W(F_4)`$-irreducible subspaces,

$

\mathbb{C}^{24}
\;=\;
V_0^{(1)} \oplus V_1^{(2)} \oplus V_2^{(9)} \oplus V_3^{(4)} \oplus V_4^{(8)},
 
1 + 2 + 9 + 4 + 8 = 24,

$

whose orthogonal projectors $`\Pi_0, \dots, \Pi_4`$ have exact rational entries with $`24 \Pi_\alpha(a, b) \in \mathbb{Z}`$. Every $`W(F_4)`$-equivariant local quantum coin is therefore parameterized by at most five spectral phases, collapsing a $`576`$-parameter unitary matrix to a five-parameter spectral family.

### Spherical Five-Design Isotropy

> **Intuition (Turning a Diamond Wavefront Into a Circle):** Take any direction arrow $`k`$ on a flat grid and compute the average fourth power of its projection onto the grid spokes. On a cubic grid, pointing straight along an axis lines up cleanly with one spoke and ignores the rest, whereas pointing at $`45^\circ`$ splits the length evenly across two spokes so the fourth power drops in half. That $`2\{:\}1`$ mismatch creates visible $`O(a^2)`$ directional drift. On the $`24`$-cell, the extra Walsh-Hadamard mirror forces axis directions and body-diagonal directions to return the exact same fourth-power average, smoothing the diamond into a perfect circle until subtle sixth-order ripples enter at $`O(a^4)`$.

A finite set of unit vectors $`U \subset S^{d-1}`$ is a *spherical $`t`$-design* if averaging any polynomial of total degree at most $`t`$ over $`U`$ equals its continuous uniform average over the whole sphere $`S^{d-1}`$ . By Venkov's energy criterion, for every integer $`k \ge 1`$ the total pairwise Venkov energy $`E_k(U)`$ bounds the continuous spherical baseline $`E_k^{\mathrm{sphere}}(d)`$ from above:

$

E_k(U)
\;=\;
\frac{1}{|U|^2} \sum_{u, v \in U} (u \cdot v)^k
\;\ge\;
E_k^{\mathrm{sphere}}(d)
\;=\;
\begin{cases}
0 & (k \text{ odd}), \
$
4pt]
\displaystyle\frac{1 \cdot 3 \cdots (k - 1)}{d(d + 2)\cdots(d + k - 2)} & (k \text{ even}),
\end{cases}

$

defining the nonnegative *Venkov excess* $`\Delta E_k(U) = E_k(U) - E_k^{\mathrm{sphere}}(d) \ge 0`$. A shell $`U`$ is a spherical $`t`$-design if and only if $`\Delta E_k(U) = 0`$ for all $`1 \le k \le t`$. Any antipodally symmetric shell ($`-U = U`$) kills all odd moments automatically, so the first nontrivial test of rotational isotropy occurs at rank $`4`$, where continuous $`\mathrm{SO}(4)`$ invariance requires $`T_{ijkl} \propto \delta_{ij}\delta_{kl} + \delta_{ik}\delta_{jl} + \delta_{il}\delta_{jk}`$.

**Theorem (Rank-4 Isotropy and Triangle Separation).** 

Let $`\Phi(D_4) \subset \mathbb{Z}^4`$ be the $`24`$ roots of squared norm $`2`$, and set $`T_{ijkl}(V) = \sum_{v \in V} v_i v_j v_k v_l`$ for any finite set $`V \subset \mathbb{Z}^4`$.

- Odd moments of orders $`1`$ and $`3`$ vanish identically on $`\Phi(D_4)`$. Across all $`4^4 = 256`$ index tuples, $`T_{0000}(\Phi(D_4)) = 12 = 3 T_{0011}(\Phi(D_4))`$, and for every commutative ring $`R`$ and vector $`k \in R^4`$ ,
\begin{gather}
\sum_{\mathbf{r} \in \Phi(D_4)} r_i r_j = 12 \delta_{ij},
 
T_{ijkl}\bigl(\Phi(D_4)\bigr) = \sum_{\mathbf{r} \in \Phi(D_4)} r_i r_j r_k r_l = 4\bigl(\delta_{ij}\delta_{kl} + \delta_{ik}\delta_{jl} + \delta_{il}\delta_{jk}\bigr),
 

\sum_{\mathbf{r} \in \Phi(D_4)} (\mathbf{r} \cdot k)^2 = 12 \sum_{\mu=0}^{3} k_\mu^2,
 
\sum_{\mathbf{r} \in \Phi(D_4)} (\mathbf{r} \cdot k)^4 = 12 \left(\sum_{\mu=0}^{3} k_\mu^2\right)^2.

\end{gather}
Hence the unit roots $`U(D_4) = \{\mathbf{r}/\sqrt{2} : \mathbf{r} \in \Phi(D_4)\} \subset S^3`$ form an exact spherical $`5`$-design.
- Both the hypercubic stencil $`\mathbb{Z}^4`$ ($`T_{iiii} = 2 \neq 0 = 3 T_{iijj}`$) and the $`16`$-cell facet normals $`\{(\pm 1, \pm 1, \pm 1, \pm 1)\}`$ ($`T_{iiii} = 16 \neq 48 = 3 T_{iijj}`$) break rank-$`4`$ isotropy for every pair $`i \neq j`$.
- Each root $`\mathbf{r} \in \Phi(D_4)`$ belongs to $`8`$ equilateral triangles of edge length $`\sqrt{2}`$ (unit equilateral triangles on the normalized shell $`U(D_4)`$, with $`\mathbf{r}' \in \Phi(D_4)`$, $`\mathbf{r} \cdot \mathbf{r}' = 1`$, and $`\mathbf{r}' - \mathbf{r} \in \Phi(D_4)`$), forming $`(24 \times 8)/2 = 96`$ unordered triangles around the origin. Because each triangle shares $`3`$ vertices across the lattice, this gives $`96/3 = 32`$ unoriented (or $`64`$ oriented) triangular plaquettes per site. Since $`|r_0| \le 1`$ on every $`\mathbf{r} \in \Phi(D_4)`$, every triangular plaquette $`(v_0, v_1, v_2) \in (\mathbb{Z}^4)^3`$ with edges in $`\Phi(D_4)`$ lies wholly inside $`\{x_0 \ge 0\}`$ or wholly inside $`\{x_0 \le 0\}`$:

$

\bigl(v_{0,0} \ge 0 \;\wedge\; v_{1,0} \ge 0 \;\wedge\; v_{2,0} \ge 0\bigr)
\;\vee\;
\bigl(v_{0,0} \le 0 \;\wedge\; v_{1,0} \le 0 \;\wedge\; v_{2,0} \le 0\bigr).

$

**Proof.** 
Antipodal pairing $`\mathbf{r} \leftrightarrow -\mathbf{r}`$ cancels all odd-order sums. For (referenced equation), choosing two active coordinates out of four places $`\pm 1`$ in slot $`i`$ on $`3 \times 4 = 12`$ roots, giving $`\sum r_i^2 = 12`$ and $`\sum r_i^4 = 12`$, while any distinct pair $`(i, j)`$ appears simultaneously on the $`4`$ roots $`(\pm 1, \pm 1)`$ in slots $`(i, j)`$, giving $`\sum r_i^2 r_j^2 = 4`$. All other index combinations contain an odd exponent on at least one coordinate and vanish under coordinate sign flips. Because $`12 = 3 \cdot 4`$, the tensor identity holds across all $`256`$ tuples, and expanding $`(\mathbf{r} \cdot k)^4`$ yields (referenced equation). Dividing by $`2^2 = 4`$ and $`z = 24`$ yields total Venkov energy $`E_4(U(D_4)) = 12 / (4 \cdot 24) = 1/8 = E_4^{\mathrm{sphere}}(4)`$, certifying zero rank-$`4`$ excess $`\Delta E_4(U(D_4)) = 0`$. For part (3), if a triangle $`(v_0, v_1, v_2)`$ had one vertex with $`v_{a,0} \ge 1`$ and another with $`v_{b,0} \le -1`$, then their connecting edge $`\mathbf{r} = v_a - v_b \in \Phi(D_4)`$ would satisfy $`|r_0| \ge 2`$, contradicting $`|r_0| \le 1`$.

Part (3) carries heavy physical weight in Part VII: unlike improved Symanzik stencils on $`\mathbb{Z}^4`$ that reach rank-$`4`$ isotropy only by adding length-$`2`$ hops that straddle time slices and violate Osterwalder-Seiler reflection positivity (the Euclidean lattice positivity condition ensuring that continuation to real time yields a positive-norm quantum Hilbert space ), the $`24`$-cell delivers fourth-order isotropy and exact site-hyperplane triangle separation inside a single nearest-neighbor stencil.

Even stronger than a moment identity on one discrete shell, $`W(F_4)`$ symmetry collapses *every* quartic effective operator in perturbation theory, pushing the onset of rotational anisotropy all the way to degree six ($`O(a^4)`$).

**Theorem (Weyl Invariant Collapse and Sixth-Order Onset).** 

Let $`P_2(k)`$ and $`P_4(k)`$ be arbitrary real homogeneous polynomials of degrees $`2`$ and $`4`$ on $`\mathbb{R}^4`$.

- Every $`W(B_4)`$-invariant quadratic equals $`P_2(e_0)\Vert k\Vert ^2`$, and every $`W(B_4)`$-invariant quartic lies in the two-parameter family

$

P_4(k) \;=\; \alpha \sum_{\mu=0}^{3} k_\mu^4 + \beta \sum_{0 \le \mu < \nu \le 3} k_\mu^2 k_\nu^2,

$

with $`\alpha = P_4(e_0)`$ and $`\beta = P_4(e_0 + e_1) - 2 P_4(e_0)`$.
- Imposing $`H_4`$ invariance via $`P_4(H_4 e_0) = P_4(e_0)`$ enforces $`\beta = 2\alpha`$ identically, collapsing every $`W(F_4)`$-invariant quartic to the rotationally symmetric form $`P_4(k) = P_4(e_0)\Vert k\Vert ^4`$.
- The leading anisotropic $`W(F_4)`$-invariant harmonic enters at degree six:

$

I_6(k)
\;=\;
\sum_{\mathbf{r} \in \Phi^+(D_4)} (\mathbf{r} \cdot k)^6 - \frac{15}{2}\|k\|^6
\;=\;
30\Bigl(\sum_{\mu=0}^{3} k_\mu^4\Bigr)\|k\|^2 - 24\sum_{\mu=0}^{3} k_\mu^6 - \frac{15}{2}\|k\|^6,

$

which satisfies $`I_6(e_0) = I_6(H_4 e_0) = -3/2`$ and $`I_6(e_0 + e_1) = 12`$, producing Venkov sixth-moment excess $`\Delta E_6(U(D_4)) = E_6(U(D_4)) - E_6^{\mathrm{sphere}}(4) = \frac{3}{32} - \frac{5}{64} = \frac{1}{64}`$ and exact sixth-order discrete Laplacian dispersion coefficients $`c_6(1, 0, 0) = 1/360`$, $`c_6(1, 1, 0) = 1/240`$, and $`c_6(1, 1, 1) = 11/3240`$ along principal three-dimensional directions.

**Proof.** 
Coordinate sign flips in $`W(B_4)`$ annihilate every monomial containing an odd power of any $`k_\mu`$, and coordinate permutations equate all $`k_\mu^4`$ coefficients to $`\alpha`$ and all $`k_\mu^2 k_\nu^2`$ ($`\mu < \nu`$) coefficients to $`\beta`$, proving (1). Since $`H_4 e_0 = (1, 1, 1, 1)/2`$, evaluating (referenced equation) yields $`P_4(H_4 e_0) = \frac{4}{16}\alpha + \frac{6}{16}\beta = \frac{2\alpha + 3\beta}{8}`$. Equating this to $`P_4(e_0) = \alpha`$ gives $`3\beta = 6\alpha`$, hence $`\beta = 2\alpha`$ and $`P_4(k) = \alpha (\sum_\mu k_\mu^2)^2 = \alpha \Vert k\Vert ^4`$. For (3), expanding $`\sum_{\mu < \nu}\bigl[(k_\mu + k_\nu)^6 + (k_\mu - k_\nu)^6\bigr]`$ directly yields (referenced equation). Expanding the discrete Laplacian normalized by $`\frac{1}{2}\sum_{\mathbf{r}}(\mathbf{r} \cdot k)^2 = 6\Vert k\Vert ^2`$ gives

$

\frac{1}{6}\sum_{\mathbf{r} \in \Phi(D_4)} \bigl(1 - \cos(\mathbf{r} \cdot k)\bigr)
\;=\;
\|k\|^2 - \frac{1}{12}\|k\|^4 + \frac{1}{6 \cdot 6!}\sum_{\mathbf{r} \in \Phi(D_4)} (\mathbf{r} \cdot k)^6 - O(\|k\|^8),

$

whose positive sixth-order Taylor term $`+\frac{1}{6 \cdot 6!}\sum_{\mathbf{r}}(\mathbf{r}\cdot \hat{k})^6`$ evaluates to $`1/360`$, $`1/240`$, and $`11/3240`$ on unit vectors $`\hat{k}`$ along $`(1,0,0,0)`$, $`(1,1,0,0)`$, and $`(1,1,1,0)`$ .

*Normalized directional moment profiles on the $`(k_0, k_1)`$ plane ($`k = (\cos\theta, \sin\theta, 0, 0)`$). Panel (a) plots $Q_4(\theta) = \frac{8*
{z}\sum_u (u\cdot k)^4$: hypercubic $`\mathbb{Z}^4`$ oscillates by $`2\{:\}1`$ as $`(3 + \cos 4\theta)/2`$ and the $`16`$-cell dual normals vary as $`(3 - \cos 4\theta)/4`$, whereas $`D_4`$ coincides identically with the unit $`\mathrm{SO}(4)`$ circle $`Q_4 \equiv 1`$. Panel (b) plots $`Q_6(\theta) = \frac{64}{5z}\sum_u (u\cdot k)^6`$, exposing $`D_4`$'s first anisotropic harmonic $`1 - \frac{1}{5}\cos(4\theta)`$ entering only at $`O(a^4)`$.}

Figure (referenced section) makes the gap between hypercubic and $`24`$-cell stencils unmistakable. On the $`(k_0, k_1)`$ slice, the normalized quartic moment $`Q_4(\theta) = \frac{8}{z}\sum_u (u\cdot\hat{k})^4`$ on $`\mathbb{Z}^4`$ swings from $`1.00`$ on diagonals to $`2.00`$ on axes, whereas $`D_4`$ locks onto the exact circle $`Q_4 \equiv 1`$, deferring directional departure to the sixth-order harmonic $`Q_6(\theta) = 1 - \frac{1}{5}\cos(4\theta)`$. Across the entire infinite family of root systems $`D_d`$ ($`d \ge 3`$), direct pairwise Venkov summation yields the exact closed-form rank-$`4`$ excess

$

\Delta E_4\bigl(U(D_d)\bigr)
\;=\;
E_4\bigl(U(D_d)\bigr) - E_4^{\mathrm{sphere}}(d)
\;=\;
\frac{(d - 4)^2}{4 d(d - 1)(d + 2)},

$

which vanishes if and only if $`d = 4`$ (Table (referenced section)). Three-dimensional face-centered cubic ($`D_3`$, excess $`1/120`$) and five-dimensional $`D_5`$ (excess $`1/560`$) both fail rank-$`4`$ isotropy. Higher spherical designs exist only at much larger valence or higher ambient dimension: the $`120`$-vertex $`600`$-cell shell forms an $`11`$-design in $`\mathbb{R}^4`$ (entering the compact $`120`$-cell honeycombs compared in Chapter (referenced section)), and the $`240`$-root $`E_8`$ shell forms a $`7`$-design in $`\mathbb{R}^8`$ (revisited in Part V for lattice quantization). Among minimal-valence four-dimensional integer root systems, $`D_4`$ is unique.

*Exact full-pairwise Venkov spherical $`t`$-design orders, rank-$`4`$ energy excesses $`\Delta E_4`$, and leading discrete dispersion errors across benchmark Euclidean and polytope shells .*

\setlength{\tabcolsep}{5.0pt}

lrrrrcl@{}}

Shell & Dim $`d`$ & Valence $`z`$ & Design $`t`$ & Exact $`\Delta E_4`$ excess & Dispersion error & Algebraic ring 

Hypercubic $`\mathbb{Z}^4`$ & $`4`$ & $`8`$ & $`3`$ & $`1/8`$ & $`O(a^2)`$ & $`\mathbb{Z}`$ 

$`A_4^*`$ dual simplex & $`4`$ & $`10`$ & $`3`$ & $`5/64`$ & $`O(a^2)`$ & $`\mathbb{Z}[1/5]`$ 

$`16`$-cell normals & $`4`$ & $`16`$ & $`3`$ & $`1/32`$ & $`O(a^2)`$ & $`\mathbb{Z}[1/2]`$ 

$`D_3`$ (FCC) & $`3`$ & $`12`$ & $`3`$ & $`1/120`$ & $`O(a^2)`$ & $`\mathbb{Z}`$ 

$`D_5`$ root shell & $`5`$ & $`40`$ & $`3`$ & $`1/560`$ & $`O(a^2)`$ & $`\mathbb{Z}`$ 

$`D_4`$ ($`24`$-cell) & $`4`$ & $`24`$ & $`5`$ & $`0`$ & $`O(a^4)`$ & $`\mathbb{Z}`$ 

$`E_8`$ Gosset shell & $`8`$ & $`240`$ & $`7`$ & $`0`$ & $`O(a^6)`$ & $`\mathbb{Z}[1/2]`$ 

$`600`$-cell ($`120`$-cell dual) & $`4`$ & $`120`$ & $`11`$ & $`0`$ & $`O(a^{10})`$ & $`\mathbb{Z}[\varphi]`$ 

### Hurwitz Rigidity

> **Intuition (Why Only Four Dimensions Make Vertices and Facets Twins):** In $`n`$-dimensional space, the root polytope $`P(D_n)`$ has $`2n(n - 1)`$ vertices, a number that grows like a simple quadratic $`2n^2`$. Its facets split into $`2n`$ coordinate slabs plus $`2^n`$ diagonal faces, a number that doubles with every new dimension. In three dimensions, $`12`$ vertices face $`14`$ mixed facets. Above four dimensions, the exponential $`2^n`$ races past $`2n(n - 1)`$ forever. Only at $`n = 4`$ do the two formulas cross at $`24 = 24`$, uniting both facet types into identical octahedra and turning the vertices into the $`24`$ unit Hurwitz quaternions.

Quaternions extend complex numbers from two dimensions to four by writing $`q = a + bi + cj + dk`$ with real coordinates and three imaginary units obeying $`i^2 = j^2 = k^2 = ijk = -1`$. Multiplying two quaternions multiplies their lengths exactly and rotates points smoothly on the three-sphere $`S^3`$ without losing associativity, although multiplication order matters ($`ij = k = -ji`$). The vanishing of (referenced equation) at $`d = 4`$ is not an isolated numerical coincidence: polytope self-duality of $`P(D_n)`$ and Hurwitz's classification of normed real division algebras lock onto dimension four simultaneously.

In any dimension $`n \ge 3`$, the convex hull $`P(D_n)`$ of the $`N_V(n) = 2n(n - 1)`$ roots of $`D_n`$ has $`N_F(n) = 2n + 2^n`$ facets, consisting of $`2n`$ cross-polytopes $`\beta_{n-1}`$ (each carrying $`2(n-1)`$ vertices) and $`2^n`$ hypersimplices $`\Delta(2, n)`$ (each carrying $`n(n-1)/2`$ vertices) . At $`n = 3`$, $`P(D_3)`$ is the cuboctahedron ($`12`$ vertices, $`6`$ squares, and $`8`$ triangles). For $`n \ge 5`$, induction shows $`2^n > 2n(n - 2)`$, so $`N_F(n) > N_V(n)`$ strictly and the two facet families carry unequal vertex counts forever. Exactly at $`n = 4`$, both families become regular $`6`$-vertex octahedra and the $`24`$ outward facet normals form the finite binary tetrahedral group $`2T`$ of unit Hurwitz quaternions .

**Theorem (Dimensional Rigidity and Hurwitz Duality).** 

For every integer $`n \ge 3`$, both vertex-facet equality $`N_V(n) = N_F(n)`$ and facet-size unification $`2(n - 1) = n(n - 1)/2`$ hold if and only if $`n = 4`$ ($`24 = 24`$, with $`6`$ vertices per octahedral facet). At $`n = 4`$, identify each unit Hurwitz quaternion $`q \in 2T`$ with its doubled integer vector $`u = 2q = (a, b, c, d) \in \mathbb{Z}^4`$ of uniform parity mod $`2`$ and squared norm $`a^2 + b^2 + c^2 + d^2 = 4`$, forming $`2T = Q_8 \cup (2T \setminus Q_8)`$ of $`8`$ axial units and $`16`$ half-integer units.

- Under quaternion multiplication, $`2T`$ is an associative finite group of order $`24`$ with exact closure across all $`576`$ products and inversion $`q\bar{q} = 1`$. The order-$`6`$ element $`h \in 2T`$ generates $`2T = \langle Q_8, h \rangle`$ via

$

h = \frac{1}{2}(1 + i + j + k),
 
h^3 = -1,
 
h(i, j, k)h^{-1} = (j, k, i),
 
2T = Q_8 \cup Q_8 h \cup Q_8 h^2.

$

- Each doubled vector $`u = 2q`$ is an outward facet normal of $`P(D_4)`$ attaining $`\max_{\mathbf{r} \in \Phi(D_4)} (\mathbf{r} \cdot u) = 2`$ on a regular $`6`$-vertex octahedron. The $`45^\circ`$-rotated similarity

$

\phi(a, b, c, d)
\;=\;
\left(\frac{a + b}{2},\; \frac{a - b}{2},\; \frac{c + d}{2},\; \frac{c - d}{2}\right)

$

maps $`2T`$ bijectively onto $`\Phi(D_4)`$ with exact inner-product scaling $`2\bigl(\phi(u) \cdot \phi(v)\bigr) = u \cdot v`$.
- Among all $`81`$ ternary vectors $`\{-1, 0, +1\}^4`$, the $`41`$ even-sum vectors partition cleanly into the origin $`0`$, the $`24`$ roots $`\Phi(D_4)`$, and the $`16`$ norm-$`4`$ corners $`(\pm 1, \pm 1, \pm 1, \pm 1)`$. Acting on itself by left multiplication, $`2T`$ is a homogeneous torsor with no privileged identity: shifting $`e_1 \mapsto e_2`$ preserves relative ratios $`q_1^{-1} q_2`$ and all $`S^3`$ inner products.

**Proof.** 
For $`n = 3`$, $`N_V(3) = 12 \neq 14 = N_F(3)`$. For $`n = 4`$, $`N_V(4) = 24 = 8 + 16 = N_F(4)`$ and $`2(4-1) = 6 = 4(3)/2`$. For $`n = k + 5`$ ($`k \ge 0`$), induction proves $`2^{k+5} > 2(k+5)(k+3)`$ (base case $`32 > 30`$, step $`2^{k+6} = 2\cdot 2^{k+5} > 4(k+5)(k+3) \ge 2(k+6)(k+4)`$), giving $`N_F(n) > N_V(n)`$. For part (1), direct evaluation of $`h^2 = \frac{1}{2}(-1 + i + j + k)`$ and $`h^3 = -1`$ exhibits the three disjoint cosets $`Q_8`$, $`Q_8 h`$, and $`Q_8 h^2`$ of size $`8`$ each. For (2), uniform mod-$`2`$ parity of $`(a, b, c, d)`$ guarantees integer coordinates in (referenced equation), and $`2\bigl(\phi(u)\cdot\phi(v)\bigr) = \frac{1}{2}\bigl[(a_1+b_1)(a_2+b_2) + (a_1-b_1)(a_2-b_2) + (c_1+d_1)(c_2+d_2) + (c_1-d_1)(c_2-d_2)\bigr] = u \cdot v`$.

The quaternion group $`2T \subset \mathbb{H}`$ sits at the exact peak of associative real division algebras. A purely linear-algebraic proof of Hurwitz's theorem shows why no higher associative analog exists and why dimensions $`1, 2, 4, 8`$ form a closed arithmetical shelf .

**Theorem (Hurwitz Composition Algebra Dimensions).** 

Let $`E`$ be a finite-dimensional real inner product space of dimension $`n = \dim_{\mathbb{R}} E \ge 1`$ equipped with a bilinear product $`\mu : E \times E \to E`$ satisfying exact norm multiplicativity $`\Vert \mu(x, y)\Vert ^2 = \Vert x\Vert ^2 \Vert y\Vert ^2`$ for all $`x, y \in E`$. Then $`n \in \{1, 2, 4, 8\}`$, realized explicitly by $`\mathbb{R}`$, $`\mathbb{C}`$, $`\mathbb{H}`$, and the Cayley-Dickson octonions $`\mathbb{O}`$.

**Proof.** 
Normalizing left and right multiplication by a unit vector $`e_0`$ produces a unital composition product with unit $`e`$ and an $`(n - 1)`$-dimensional orthogonal complement $`e^\perp`$. Choosing an orthonormal basis $`u_0, \dots, u_{n-2}`$ of $`e^\perp`$, double polarization of $`\Vert \mu(x, y)\Vert ^2 = \Vert x\Vert ^2\Vert y\Vert ^2`$ shows that left-multiplication operators $`M_r(y) = \mu(u_r, y)`$ form $`n - 1`$ real $`n \times n`$ matrices obeying the Clifford relations

$

M_r^2 = -I_n,
 
M_r M_s = -M_s M_r   (r \neq s).

$

If $`n \ge 3`$ is odd, taking determinants of $`M_0^2 = -I_n`$ yields $`(\det M_0)^2 = (-1)^n = -1`$, impossible in $`\mathbb{R}`$. If $`n = 2k`$ ($`k \ge 1`$) is even, complexifying the first $`2(k - 1)`$ matrices produces $`2m`$ anticommuting endomorphisms $`A_0, \dots, A_{2m-1}`$ on $`V = \mathbb{C}^{2k}`$ with $`m = k - 1`$ and $`A_r^2 = -I`$. We prove by induction on $`m \ge 0`$ that any complex vector space $`V`$ admitting $`2m`$ such operators satisfies $`2^m \mid \dim_{\mathbb{C}} V`$. The base $`m = 0`$ is trivial. For $`m \ge 1`$, setting $`B = i A_{2m-2} A_{2m-1}`$ yields an involution $`B^2 = I`$ splitting $`V = V_+ \oplus V_-`$ into equal-dimensional eigenspaces exchanged by $`A_{2m-2}`$ (since $`A_{2m-2} B = -B A_{2m-2}`$), while $`A_0, \dots, A_{2m-3}`$ commute with $`B`$ and restrict to $`V_+`$. By the induction hypothesis, $`2^{m-1} \mid \dim_{\mathbb{C}} V_+ = \frac{1}{2}\dim_{\mathbb{C}} V`$, so $`2^m \mid \dim_{\mathbb{C}} V`$. Thus $`2^{k-1} \mid 2k`$. Since $`2^{k-1} > 2k`$ for every $`k \ge 5`$ and $`4 \nmid 6`$, only $`k \in \{1, 2, 4\}`$ survive, giving $`n \in \{1, 2, 4, 8\}`$.

With $`\mathbb{R}`$ one-dimensional, $`\mathbb{C}`$ two-dimensional, and $`\mathbb{O}`$ non-associative, $`\mathbb{H}`$ in dimension four is the highest-dimensional associative normed division algebra, and its maximal discrete unit group $`2T`$ is literally the $`24`$-cell dock.

> **Scope (Formal Verification Scope):** {\raggedright The $`24`$-root integer moment identities (referenced equation)-(referenced equation), half-space triangle separation (referenced equation), $`W(F_4)`$ invariant collapse (referenced equation)-(referenced equation), sixth-order dispersion coefficients, all-dimension $`D_d`$ Venkov uniqueness (referenced equation), dimensional rigidity and Hurwitz polar duality (Theorem (referenced section)), and Hurwitz's theorem (Theorem (referenced section)) are machine-checked unconditionally in Lean 4.35.0 . Full pairwise Venkov sums across all $`120^2`$ $`600`$-cell pairs and $`240^2`$ $`E_8`$ pairs run in the deterministic verification code.\par}

One isolated $`24`$-cell solves local rotational isotropy, yet assembling copies face-to-face across four dimensions splits geometry in two: flat $`\{3, 4, 3, 3\}`$ versus negatively curved $`\{3,4,3,4\}`$. Chapter (referenced section) proves why flat $`D_4`$ fails parity and exponential capacity, and why flat three-dimensional cross-sections force $`\{3,4,3,4\}`$ unconditionally.

---

## Honeycomb Uniqueness

Joining $`24`$-cells face-to-face across their octahedral doorways immediately forces a choice of global curvature. Packing three $`24`$-cells around every triangular ridge tiles flat four-dimensional Euclidean space $`\mathbb{E}^4`$ as the regular honeycomb $`\{3, 4, 3, 3\}`$, whose balls grow only cubically ($`O(R^3)`$) and whose cell-crossing parity cannot be two-colored without frustration. Packing four $`24`$-cells around every triangular ridge curves four-dimensional space negatively into the fixed infinite honeycomb $`\{3,4,3,4\}`$, pushes every vertex out to the ideal boundary at infinity, and flattens the spherical neighborhood of each ideal vertex into an ordinary three-dimensional cubic grid $`\{4,3,4\}`$. This chapter proves that $`\{3,4,3,4\}`$ is not a free modeling parameter but the sole regular four-dimensional geometry compatible with finite cells and flat three-dimensional horospheres, constructs its exact drift-free matrix transport over $`\mathbb{Z}[\sqrt{2}]`$, and derives its exponential shell expansion and edge isoperimetry.

### Coxeter Classification

> **Intuition (Gluing Too Many Tiles Around a Corner):** Take flat paper squares. Gluing three squares around every corner bends the sheet inward until it closes into a finite cube (positive curvature). Gluing four squares around every corner lays down a flat infinite checkerboard (zero curvature). Gluing five squares around every corner creates excess angle, forcing the paper to ruffle outward like a saddle or coral reef (negative curvature). In four dimensions, a honeycomb symbol $`\{p, q, r, s\}`$ counts how many regular $`4`$-polytopes $`\{p, q, r\}`$ meet around each triangle. Packing four $`24`$-cells around every triangle bends four-dimensional space negatively just enough to send every vertex to infinity, where a sphere centered at that infinite vertex flattens into the exact three-dimensional grid of cubes $`\{4,3,4\}`$ that we experience as flat three-dimensional space.

A regular four-dimensional honeycomb is encoded by an integer Schl\"afli symbol $`\{p, q, r, s\}`$ ($`p, q, r, s \ge 3`$) whose cell is $`\{p, q, r\}`$ and whose vertex figure is $`\{q, r, s\}`$ . Geometrically, the *vertex figure* is the cross-section obtained by slicing off one corner of the tiling, revealing the shape traced out where neighboring cells meet (a triangle around a cube's corner, or an infinite flat three-dimensional cubic grid $`\{4,3,4\}`$ around an ideal vertex of $`\{3,4,3,4\}`$). Global curvature and finite covolume are governed completely by the leading principal minors of the symmetric $`5 \times 5`$ tridiagonal Coxeter cosine matrix $`G`$, which places $`1`$ along the diagonal, $`-\cos(\pi/m_k)`$ on the first off-diagonals for $`(m_1, m_2, m_3, m_4) = (p, q, r, s)`$, and $`0`$ elsewhere. The sign of the full determinant encodes curvature directly: positive means the dihedral angles close into a finite sphere, zero means the cells lie flat like Euclidean graph paper, and negative means excess angle opens the space into a hyperbolic saddle.

Multiplying each squared cosine $`\cos^2(\pi/m)`$ by $`8`$ places every finite-covolume angle inside the quadratic integer ring $`\mathbb{Z}[\sqrt{5}]`$. Define $`c : \mathbb{N} \to \mathbb{Z}[\sqrt{5}]`$ by

$

c_3 = 2,
 
c_4 = 4,
 
c_5 = 3 + \sqrt{5},
 
c_m = 6   (m \ge 6).

$

The sign of any element $`a + b\sqrt{5} \in \mathbb{Z}[\sqrt{5}]`$ is decided exactly in $`\mathbb{Z}`$ by comparing $`a^2`$ against $`5b^2`$ whenever $`a`$ and $`b`$ carry opposite signs, removing all floating-point trigonometry from the classification.

**Theorem (Trigonometric Closure).** 

Under the canonical real embedding $`\iota : \mathbb{Z}[\sqrt{5}] \hookrightarrow \mathbb{R}`$,

$

8\cos^2\!\left(\frac{\pi}{3}\right) = 2,
 
8\cos^2\!\left(\frac{\pi}{4}\right) = 4,
 
8\cos^2\!\left(\frac{\pi}{5}\right) = 3 + \sqrt{5},
 
8\cos^2\!\left(\frac{\pi}{6}\right) = 6,

$

and $`8\cos^2(\pi/m) \ge 6`$ for every integer $`m \ge 6`$. Consequently $`\iota(c_m) \le 8\cos^2(\pi/m)`$ for all $`m \ge 3`$, with exact equality on $`\{3, 4, 5, 6\}`$.

**Proof.** 
Direct trigonometric evaluation verifies the four equalities at $`m \in \{3, 4, 5, 6\}`$. For every integer $`m \ge 6`$, we have $`0 < \pi/m \le \pi/6 < \pi/2`$, where $`\cos`$ is positive and strictly decreasing, so $`\cos(\pi/m) \ge \cos(\pi/6) = \sqrt{3}/2`$ and $`8\cos^2(\pi/m) \ge 6 = \iota(c_m)`$.

Using the values $`c_m`$ in (referenced equation), define the scaled leading principal minors $`\Delta_2, \Delta_3, \Delta_4, \Delta_5 \in \mathbb{Z}[\sqrt{5}]`$ inductively:

$
\begin{aligned}

\Delta_2(p) &= 8 - c_p, &
\Delta_3(p, q) &= \Delta_2(p) - c_q,  

\Delta_4(a, b, c) &= 8 \Delta_3(a, b) - c_c \Delta_2(a), &
\Delta_5(p, q, r, s) &= 8 \Delta_4(p, q, r) - 8 c_s \Delta_3(p, q). 

\end{aligned}
$

On $`\{3, 4, 5, 6\}`$, these quantities equal $`8 d_2`$, $`8 d_3`$, $`64 d_4`$, and $`512 d_5`$ for the unit-diagonal principal minors $`d_k`$ of $`G`$, while the real rank-$`3`$ minor is $`d_3^{\mathrm{real}}(p, q) = 1 - \cos^2(\pi/p) - \cos^2(\pi/q)`$. A two-index symbol $`\{p, q\}`$ is spherical if and only if $`p, q \ge 3`$ and $`\Delta_3 > 0`$. A three-index symbol $`\{a, b, c\}`$ is spherical or Euclidean if and only if both $`\{a, b\}`$ and $`\{b, c\}`$ are spherical with $`\Delta_4 > 0`$ or $`\Delta_4 = 0`$, respectively. A four-index honeycomb $`\{p, q, r, s\}`$ is spherical, Euclidean, or compact hyperbolic when both $`\{p, q, r\}`$ and $`\{q, r, s\}`$ are spherical with $`\Delta_5 > 0`$, $`\Delta_5 = 0`$, or $`\Delta_5 < 0`$, and paracompact hyperbolic when at least one of $`\{p, q, r\}`$ or $`\{q, r, s\}`$ is Euclidean while both are spherical or Euclidean with $`\Delta_5 < 0`$.

Whenever any entry satisfies $`p \ge 6`$ or $`q \ge 6`$, Theorem (referenced section) gives $`c_p + c_q \ge 6 + 2 = 8`$, forcing $`8 d_3^{\mathrm{real}}(p, q) \le \iota(\Delta_3(p, q)) \le 0`$. Every finite-covolume integer $`4`$D honeycomb must therefore obey $`3 \le p, q, r, s \le 5`$, collapsing the entire infinite lattice $`\mathbb{N}_{\ge 3}^4`$ to exactly $`3^4 = 81`$ exact $`\mathbb{Z}[\sqrt{5}]`$ evaluations.

**Theorem (Coxeter Classification and Unconditional Uniqueness).** 

Evaluating (referenced equation)-(referenced equation) across all $`(p, q, r, s) \in \mathbb{N}_{\ge 3}^4`$ together with Theorem (referenced section) establishes the complete regular four-dimensional census :

- There are exactly $`5`$ spherical $`3`$-polytopes ($`\{3,3\}, \{4,3\}, \{3,4\}, \{5,3\}, \{3,5\}`$), $`6`$ spherical regular $`4`$-polytopes, $`1`$ regular $`3`$D Euclidean honeycomb $`\{4,3,4\}`$, $`3`$ spherical $`5`$-polytopes ($`\{3,3,3,3\}, \{4,3,3,3\}, \{3,3,3,4\}`$), $`3`$ Euclidean $`4`$D honeycombs, and $`7`$ finite-covolume hyperbolic $`4`$D honeycombs ($`5`$ compact and $`2`$ paracompact, Table (referenced section)).
- Among all finite-covolume hyperbolic $`4`$D honeycombs, $`\{3,4,3,4\}`$ is uniquely selected by requiring a flat $`3`$D Euclidean horospheric vertex figure ($`\Delta_4(q, r, s) = 0`$). Over all integer tuples $`\mathbb{N}_{\ge 3}^4`$ without assuming hyperbolicity in advance, $`\{3,4,3,4\}`$ is the sole symbol pairing a finite regular $`4`$-polytope cell ($`\Delta_4(p, q, r) > 0`$) with a flat Euclidean vertex figure ($`\Delta_4(q, r, s) = 0`$), forcing cell self-duality ($`p = r`$) automatically.
- Every negative control fails: symbols with $`\max(p, q, r, s) \ge 6`$ or non-finite cells $`\Delta_4(p, q, r) < 0`$ (including $`\{p, 4, 3, 4\}`$ for every $`p \ge 4`$) carry infinite covolume, Euclidean and compact hyperbolic honeycombs lack flat $`3`$D horospheres, and the dual paracompact honeycomb $`\{4, 3, 4, 3\}`$ consists of infinite cubic cells around finite $`24`$-cell vertex figures.

*Complete classification of regular four-dimensional Euclidean and finite-covolume hyperbolic honeycombs $\{p, q, r, s\*
$ over $`\mathbb{Z}[\sqrt{5}]`$, with exact scaled Coxeter determinants $`\Delta_5 = 512\det G`$ .}

\setlength{\tabcolsep}{4.6pt}

llllccc@{}}

Geometry & Symbol & Cell $`\{p, q, r\}`$ & Vertex figure $`\{q, r, s\}`$ & $`\Delta_5 = 512\det G`$ & Flat v.f. & Self-dual cell 

Euclidean $`\mathbb{E}^4`$ & $`\{4,3,3,4\}`$ & $`8`$-cell $`\{4,3,3\}`$ & $`16`$-cell $`\{3,3,4\}`$ & $`0`$ & No & No 

Euclidean $`\mathbb{E}^4`$ & $`\{3,3,4,3\}`$ & $`16`$-cell $`\{3,3,4\}`$ & $`24`$-cell $`\{3,4,3\}`$ & $`0`$ & No & No 

Euclidean $`\mathbb{E}^4`$ & $`\{3,4,3,3\}`$ & $`24`$-cell $`\{3,4,3\}`$ & $`16`$-cell $`\{3,3,4\}`$ & $`0`$ & No & Yes 

Compact $`\mathbb{H}^4`$ & $`\{3,3,3,5\}`$ & $`5`$-cell $`\{3,3,3\}`$ & $`600`$-cell $`\{3,3,5\}`$ & $64 - 32\sqrt{5}$ & No & Yes 

Compact $`\mathbb{H}^4`$ & $`\{5,3,3,3\}`$ & $`120`$-cell $`\{5,3,3\}`$ & $`5`$-cell $`\{3,3,3\}`$ & $64 - 32\sqrt{5}$ & No & No 

Compact $`\mathbb{H}^4`$ & $`\{4,3,3,5\}`$ & $`8`$-cell $`\{4,3,3\}`$ & $`600`$-cell $`\{3,3,5\}`$ & $16 - 16\sqrt{5}$ & No & No 

Compact $`\mathbb{H}^4`$ & $`\{5,3,3,4\}`$ & $`120`$-cell $`\{5,3,3\}`$ & $`16`$-cell $`\{3,3,4\}`$ & $16 - 16\sqrt{5}$ & No & No 

Compact $`\mathbb{H}^4`$ & $`\{5,3,3,5\}`$ & $`120`$-cell $`\{5,3,3\}`$ & $`600`$-cell $`\{3,3,5\}`$ & $80 - 48\sqrt{5}$ & No & No 

Paracompact $`\mathbb{H}^4`$ & $`\{4,3,4,3\}`$ & Cubic $`\{4,3,4\}`$ & $`24`$-cell $`\{3,4,3\}`$ & $`-32`$ & No & No 

Paracompact $`\mathbb{H}^4`$ & $`\{3,4,3,4\}`$ & $`24`$-cell $`\{3,4,3\}`$ & Cubic $`\{4,3,4\}`$ & $`-32`$ & Yes & Yes 

The combinatorial bottleneck in Theorem (referenced section) is completely transparent. Because $`\{4,3,4\}`$ is the unique regular $`3`$D Euclidean honeycomb, requiring a flat $`3`$D cubic horosphere fixes $`(q, r, s) = (4, 3, 4)`$ immediately. Among all six regular $`4`$-polytopes, only the $`24`$-cell $`\{3, 4, 3\}`$ ends in $`(4, 3)`$, locking $`p = 3`$ with zero remaining continuous or discrete choices.

### Substrate Selection

Regular Coxeter uniqueness leaves open how $`\{3,4,3,4\}`$ fares against a broader catalog of candidate discrete arenas across dimensions $`2`$ through $`8`$ when individual geometric criteria are relaxed. A deterministic $`25`$-substrate comparative audit evaluates every standard Euclidean lattice ($`\mathbb{Z}^2, \{3,6\}, \{6,3\}, \mathbb{Z}^3, D_3, A_3^*, \mathbb{Z}^4, D_4, A_4^*, \{3,3,4,3\}, \mathbb{Z}^5, D_5, E_8`$) alongside $`12`$ hyperbolic honeycombs in $`2`$D, $`3`$D, and $`4`$D ($`\{7,3\}, \{5,4\}, \{5,3,4\}, \{4,3,5\}, \{5,3,5\}, \{3,5,3\}`$, all five compact $`4`$D honeycombs, and $`\{3,4,3,4\}`$) by computing full pairwise Venkov spherical $`t`$-designs, exact Steinberg Coxeter and cell-graph growth rates, flat $`3`$D cusp existence, and Coxeter algebraic field degrees directly from explicit vectors .

*Selected rows from the $`25`$-substrate comparative geometry audit and criterion-ablation results . Requiring $`d = 4`$, spherical $`t \ge 5`$, exponential growth, flat $`3`$D cusps, and quadratic Coxeter field selects ${3,4,3,4*
$ uniquely.}

\setlength{\tabcolsep}{4.3pt}

lcrrclcc@{}}

Substrate & Dim $`d`$ & Valence $`z`$ & Design $`t`$ & Shell growth $`\lambda`$ & Flat $`3`$D cusp & Field deg. & No-cusp $`4`$D survivor 

$`\mathbb{Z}^4`$ & $`4`$ & $`8`$ & $`3`$ & Poly $`O(D^3)`$ & No & $`1`$ & No ($`t < 5`$, flat) 

$`D_4`$ ($`\{3,4,3,3\}`$) & $`4`$ & $`24`$ & $`5`$ & Poly $`O(D^3)`$ & No & $`1`$ & No (flat) 

$`\{3,3,3,5\}`$ & $`4`$ & $`5`$ & $`2`$ & Exp (Cox) & No & $`2`$ & No ($`t < 5`$) 

$`\{4,3,3,5\}`$ & $`4`$ & $`8`$ & $`3`$ & Exp (Cox) & No & $`2`$ & No ($`t < 5`$) 

$`\{3,4,3,4\}`$ & $`4`$ & $`24`$ & $`5`$ & Cell $`18.28`$ & Yes ($`\{4,3,4\}`$) & $`2`$ ($`\mathbb{Z}[\sqrt{2}]`$) & Yes 

$`\{5,3,3,3\}`$ & $`4`$ & $`120`$ & $`11`$ & Exp (Cox) & No & $`2`$ ($`\mathbb{Z}[\varphi]`$) & Yes 

$`\{5,3,3,4\}`$ & $`4`$ & $`120`$ & $`11`$ & Cell $`112.76`$ & No & $`2`$ ($`\mathbb{Z}[\varphi]`$) & Yes 

$`\{5,3,3,5\}`$ & $`4`$ & $`120`$ & $`11`$ & Exp (Cox) & No & $`2`$ ($`\mathbb{Z}[\varphi]`$) & Yes 

$`E_8`$ (benchmark) & $`8`$ & $`240`$ & $`7`$ & Poly $`O(D^7)`$ & No & $`1`$ & No ($`d = 8`$, flat) 

Table (referenced section) exposes the exact role of each requirement without hidden bias. Imposing all five criteria (four dimensions, rank-$`4`$ spherical $`5`$-design isotropy $`t \ge 5`$, exponential volume expansion, flat $`3`$D cusps, and Coxeter field degree at most $`2`$) leaves $`\{3,4,3,4\}`$ as the unique winner out of $`25`$ substrates. Dropping the flat $`3`$D cusp requirement admits exactly four hyperbolic four-dimensional honeycombs: $`\{3,4,3,4\}`$ together with the three compact $`120`$-cell honeycombs $`\{5,3,3,3\}`$, $`\{5,3,3,4\}`$, and $`\{5,3,3,5\}`$, whose $`120`$-facet $`600`$-cell dual shells achieve spherical $`11`$-design isotropy at five times the local coordination number (these compact $`120`$-cell geometries reappear in Part V where cusp-free constant-weight quantum LDPC codes are built). Dropping both flat cusps and exponential growth admits flat Euclidean $`D_4`$ as a fifth four-dimensional entry, while relaxing dimension admits $`E_8`$ ($`t = 7`$, flat polynomial sink) in eight dimensions.

Even inside the one-parameter $`24`$-cell family $`\{3, 4, 3, p\}`$ ($`p \ge 3`$) with zero mention of horospheres, simple bipartite cell-crossing parity selects $`p = 4`$ unconditionally. In the Coxeter group $`W([3, 4, 3, p]) = \langle s_0, \dots, s_4 \rangle`$, the reflections $`s_0, \dots, s_3`$ generate the internal symmetry group $`W(F_4)`$ of one base $`24`$-cell while $`s_4`$ crosses a facet into the neighboring cell. Define the cell-crossing sign assignment $`\chi : \{s_0, \dots, s_4\} \to \{\pm 1\}`$ by

$

\chi(s_0) = \chi(s_1) = \chi(s_2) = \chi(s_3) = +1,
 
\chi(s_4) = -1.

$

**Theorem (Parity Uniqueness).** 

For every integer $`p \ge 3`$:

- Assignment (referenced equation) extends to a group homomorphism $`W([3, 4, 3, p]) \to \{\pm 1\}`$ if and only if $`\bigl(\chi(s_3)\chi(s_4)\bigr)^p = (-1)^p = 1`$, that is, if and only if $`p`$ is even. Thus flat Euclidean $`\{3, 4, 3, 3\}`$ is parity-frustrated (carrying odd cell-crossing $`3`$-cycles around every triangle), whereas $`\{3,4,3,4\}`$ is strictly bipartite.
- The real Coxeter determinant and scaled $`\mathbb{Z}[\sqrt{5}]`$ minor $`\Delta_5(3, 4, 3, p) = 16(2 - c_p)`$ satisfy

$

32\det G(\{3, 4, 3, p\}) = 2 - 8\cos^2\!\left(\frac{\pi}{p}\right),
 
512\det G(\{3, 4, 3, p\}) \le \iota\bigl(\Delta_5(3, 4, 3, p)\bigr),

$

with equality for $`p \in \{3, 4, 5, 6\}`$, giving $`\Delta_5 = 0`$ at $`p = 3`$, $`\Delta_5 = -32`$ at $`p = 4`$, and infinite covolume ($`64 d_4^{\mathrm{real}}(4, 3, p) \le \iota(\Delta_4(4, 3, p)) < 0`$) for every $`p \ge 5`$.
- Among all spherical, Euclidean, and finite-covolume hyperbolic $`24`$-cell honeycombs $`\{3, 4, 3, p\}`$, unfrustrated cell-crossing parity uniquely selects $`p = 4`$ with no minimality assumption.

**Proof.** 
All Coxeter relations involving $`s_0, s_1, s_2, s_3`$ evaluate to $`+1`$ under (referenced equation), and $`(s_k s_4)^2 = 1`$ ($`k \le 2`$) gives $`(+1 \cdot (-1))^2 = +1`$, leaving only $`(s_3 s_4)^p = 1`$, which holds if and only if $`(-1)^p = 1`$. Evaluating (referenced equation)-(referenced equation) at $`(3, 4, 3, p)`$ gives $`\Delta_2(3) = 6`$, $`\Delta_3(3, 4) = 2`$, $`\Delta_4(3, 4, 3) = 4`$, and $`\Delta_5(3, 4, 3, p) = 32 - 16 c_p`$, while $`\Delta_4(4, 3, p) = 8(2) - 4 c_p = 4(4 - c_p) < 0`$ for all $`p \ge 5`$ by Theorem (referenced section).

### Lorentzian Hyperboloid Transport

> **Intuition (Exact Integer Steps on a Hyperboloid Bowl):** Take the upper branch of the hyperbola $`t^2 - x^2 = 1`$ ($`t > 0`$) in the $`(x, t)`$ plane. Moving along that curve turns curved distance shifts into simple linear $`2 \times 2`$ matrix multiplications with zero trigonometry. Hyperbolic $`4`$-space works the exact same way on the upper sheet of a four-dimensional hyperboloid bowl inside five-dimensional Minkowski space. Ordinary decimal coordinates on curved space drift quickly because exponential expansion magnifies tiny rounding errors until paths that ought to meet at the same dock miss completely. On the hyperboloid bowl, every hop across an octahedral doorway becomes an exact $`5 \times 5`$ matrix with entries $`a + b\sqrt{2}`$ ($`a, b \in \mathbb{Z}`$), so walks of arbitrary depth never drift by even one bit.

Realizing $`\{3,4,3,4\}`$ in the hyperboloid model $`\mathbb{H}^4 \subset \mathbb{R}^{4,1}`$  turns every reflection, cell center, ideal cusp, and geodesic transport into exact arithmetic over the ring $`\mathbb{Z}[\sqrt{2}]`$. Take the symmetric $`5 \times 5`$ doubled Coxeter Gram matrix $`2B`$ of $`[3, 4, 3, 4]`$:

$

2B
\;=\;
\begin{pmatrix}
2 & -1 & 0 & 0 & 0 

-1 & 2 & -\sqrt{2} & 0 & 0 

0 & -\sqrt{2} & 2 & -1 & 0 

0 & 0 & -1 & 2 & -\sqrt{2} 

0 & 0 & 0 & -\sqrt{2} & 2
\end{pmatrix},
 
\det(2B) = -2.

$

Its leading principal minors $`(2, 3, 2, 1)`$ are positive and $`\det(2B) = -2 < 0`$, so Sylvester's criterion guarantees Lorentzian signature $`(4, 1)`$ with bilinear pairing $`2B(u, v) = u^\top (2B) v`$. Across any spacelike root vector $`n \in \mathbb{Z}[\sqrt{2}]^5`$ normalized to $`2B(n, n) = 2`$, reflection across the hyperplane $`n^\perp`$ is completely division-free:

$

F_n = I_5 - n\bigl((2B)n\bigr)^\top,
 
F_n^2 = I_5,
 
F_n^\top (2B) F_n = 2B.

$

Writing $`e_4 = (0, 0, 0, 0, 1)^\top`$, the base dock center $`c_0`$, ideal horosphere cusp $`v`$, and central point inversion $`Z`$ take exact closed forms:

$

c_0 = (2, 4, 3\sqrt{2}, 2\sqrt{2}, 1)^\top,
 
v = (0, 1, \sqrt{2}, \sqrt{2}, 1)^\top,
 
Z = 2 c_0 e_4^\top - I_5,

$

satisfying the exact base invariants

$

\begin{gathered}
2B(c_0, c_0) = 2B(c_0, v) = -2,
 
2B(v, v) = 0, 

Z^2 = I_5,
 
Z^\top (2B) Z = 2B,
 
\det(Z) = +1,
 
Z c_0 = c_0.
\end{gathered}

$

Because $`Z`$ commutes with all four simple cell mirrors $`s_0, \dots, s_3`$ generating $`[3, 4, 3] = W(F_4)`$, the $`W(F_4)`$-orbit of $`e_4`$ produces $`24`$ exact outward facet normals $`\{n_a : a \in \{0, \dots, 23\}\} \subset \mathbb{Z}[\sqrt{2}]^5`$. Indexing the $`24`$ roots $`\mathbf{r}_a \in \Phi(D_4)`$ by coordinate pairs $`(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)`$ with signs $`(+, +), (+, -), (-, +), (-, -)`$ aligns $`n_0 = e_4`$ with $`\mathbf{r}_0 = (1, 1, 0, 0)`$ and pairs every facet $`a`$ with its antipode $`\bar{a}`$ ($`\mathbf{r}_{\bar{a}} = -\mathbf{r}_a`$, $`Z n_a = n_{\bar{a}}`$). Projecting onto the tangent space $`c_0^\perp`$ via $`d_a = n_a - c_0`$ gives an exact $`576`$-entry Gram isomorphism with the Euclidean $`D_4`$ root system:

$

(n_a)_4 = 1,
 
2B(n_a, n_a) = 2,
 
2B(n_a, c_0) = -2,
 
2B(d_a, d_b) = 2(\mathbf{r}_a \cdot \mathbf{r}_b).

$

Let $`W_{\mathrm{cell}} = \langle F_0, \dots, F_{23} \rangle`$ be generated by the $`24`$ facet reflections $`F_a = F_{n_a}`$. Multiplying each reflection by the central inversion $`Z`$ defines the $`24`$ geodesic facet transports $`k_a = F_a Z \in O^+(4,1; \mathbb{Z}[\sqrt{2}])`$, generating the transport group $`G_{\mathrm{tr}} = \langle k_0, \dots, k_{23} \rangle`$. Geometrically, $`k_a`$ shifts the local frame straight across facet $`a`$ into the adjacent dock without flipping the local slot indexing.

**Theorem (Right-Angled Transport Algebra).** 

Write $`a \sim b`$ whenever $`\mathbf{r}_a \cdot \mathbf{r}_b = 1`$ ($`96`$ unordered adjacent facet pairs sharing a triangular $`2`$-ridge). Across all $`a, b \in \{0, \dots, 23\}`$ :

- The facet Gram pairing obeys $`2B(n_a, n_b) = 2(\mathbf{r}_a \cdot \mathbf{r}_b) - 2`$. Hence $`2B(n_a, n_b) = 0`$ if and only if $`a \sim b`$, giving exact right-angled commutation $`F_a F_b = F_b F_a`$ on all $`96`$ adjacent pairs, while distinct non-adjacent pairs have $`2B(n_a, n_b) \in \{-2, -4, -6\}`$ (tangential at an ideal cusp or strictly ultraparallel, generating infinite dihedral products).
- Every transport $`k_a = F_a Z`$ preserves $`2B`$ and the future timelike sheet of $`\mathbb{H}^4`$, stepping to an adjacent dock at exact hyperbolic distance $`\cosh d_{\mathbb{H}^4}(k_a c_0, c_0) = 3`$:

$
\begin{aligned}

\det(k_a) &= -1, &
2B(k_a c_0, c_0) &= -6, &
Z F_a Z &= F_{\bar{a}}, &
k_a k_{\bar{a}} &= I_5,  

k_a k_{\bar{b}} &= F_a (Z F_{\bar{b}} Z) = F_a F_b, &
(k_a k_{\bar{b}})^2 &= I_5   (a \sim b). 

\end{aligned}
$

- For every facet word $`w = (a_1, \dots, a_m)`$ with antipodal reverse $`\bar{w}^{\mathrm{rev}} = (\bar{a}_m, \dots, \bar{a}_1)`$, the walk matrix $`g(w) = k_{a_1}\cdots k_{a_m} \in G_{\mathrm{tr}}`$ has determinant $`(-1)^m`$ and exact inverse $`g(w)^{-1} = g(\bar{w}^{\mathrm{rev}})`$. On functions $`\psi`$ over $`G_{\mathrm{tr}} \times \{0, \dots, 23\}`$, the stream shift $`(S\psi)(g, a) = \psi(g k_{\bar{a}}, a)`$ and antipodal slot reversal $`(R\psi)(g, a) = \psi(g, \bar{a})`$ obey the exact involution law

$

S R S = R.

$

- The connected bipartite class-swap $`L(g) = F_0 g Z = k_0 (Z g Z)`$ obeys $`L(I_5) = k_0`$, $`L^2 = I`$, $`L(g k_a) = L(g) k_{\bar{a}}`$, and $`\det L(g) = -\det(g)`$, flipping unimodular orientation parity on every dock frame.

**Proof.** 
Expanding $`2B(d_a, d_b) = 2B(n_a - c_0, n_b - c_0)`$ with (referenced equation) and (referenced equation) gives $`2(\mathbf{r}_a \cdot \mathbf{r}_b) = 2B(n_a, n_b) + 2`$, proving (1). Since $`\det F_a = -1`$ and $`\det Z = +1`$, $`\det k_a = -1`$, and $`F_a c_0 = c_0 - 2B(c_0, n_a) n_a = c_0 + 2 n_a`$ yields $`2B(k_a c_0, c_0) = 2B(c_0 + 2 n_a, c_0) = -2 - 4 = -6`$, whence $`\cosh d_{\mathbb{H}^4} = -B(k_a c_0, c_0) = 3`$. Conjugating (referenced equation) by $`Z`$ sends $`n_a \mapsto Z n_a = n_{\bar{a}}`$, giving $`Z F_a Z = F_{\bar{a}}`$, $`k_a k_{\bar{a}} = F_a (Z F_{\bar{a}} Z) = F_a^2 = I_5`$, and $`k_a k_{\bar{b}} = F_a F_b`$, whose square is $`I_5`$ whenever $`a \sim b`$. For (3), evaluating $`(SRS\psi)(g, a) = (RS\psi)(g k_{\bar{a}}, a) = (S\psi)(g k_{\bar{a}}, \bar{a}) = \psi(g k_{\bar{a}} k_a, \bar{a}) = \psi(g, \bar{a}) = (R\psi)(g, a)`$. Part (4) follows directly from $`F_0^2 = Z^2 = I_5`$ and $`Z k_a Z = k_{\bar{a}}`$.

Relative to the ideal cusp $`v`$ in (referenced equation), the $`24`$ facets of the base dock split sharply into $`6`$ lateral facets lying inside the flat three-dimensional horosphere $`\{4,3,4\}`$ and $`18`$ bulk facets stepping off the horosphere into the hyperbolic interior.

**Proposition (Cusp Stabilizer and Wall Cube).** 

Define the horosphere facet set $`L_{\mathrm{cusp}}`$ and the wall neighborhood $`W = \operatorname{Adj}(0)`$ by

$

L_{\mathrm{cusp}} = \{a : (\mathbf{r}_a)_0 = +1\} = \{0, 1, 4, 5, 8, 9\},
 
W = \{b : \mathbf{r}_0 \cdot \mathbf{r}_b = 1\} = \{4, 5, 8, 9, 12, 13, 16, 17\}.

$

- Exactly the six reflections $`F_a`$ ($`a \in L_{\mathrm{cusp}}`$) fix the ideal cusp $`v`$ ($`2B(n_a, v) = 0`$) and preserve the horosphere height $`2B(F_a c_0, v) = -2`$. They generate the cube-face stabilizer $`W_{L_{\mathrm{cusp}}} = \langle F_a : a \in L_{\mathrm{cusp}} \rangle \cong D_\infty^3`$, an index-$`48`$ subgroup of the cubic honeycomb group $`[4, 3, 4]`$. The remaining $`18`$ bulk facets split $`12 + 6`$ at strictly deeper pairings $`2B(F_a c_0, v) \in \{-6, -10\}`$.
- The eight facets in $`W`$ commute with $`F_0`$, induce the $`3`$-cube graph $`Q_3`$ inside the totally geodesic wall hyperplane $`H_0 = n_0^\perp`$, and split $`4 + 4`$ into the horospheric $`4`$-cycle $`W \cap L_{\mathrm{cusp}} = \{4, 5, 8, 9\}`$ and the four bulk wall facets $`W \setminus L_{\mathrm{cusp}} = \{12, 13, 16, 17\}`$.

Let $`\Gamma_{24}`$ denote the $`8`$-regular commutation graph on $`\{0, \dots, 23\}`$ with edges $`a \sim b \iff \mathbf{r}_a \cdot \mathbf{r}_b = 1`$. Right-angled orthogonality in Theorem (referenced section)(1) identifies the cell reflection group $`W_{\mathrm{cell}}`$ with the right-angled Coxeter group $`W(\Gamma_{24})`$, turning hyperbolic shell counting into exact clique combinatorics.

### Cartier-Foata Growth

> **Intuition (Unique Dock Addresses From Simultaneous Step Blocks):** When two doorways meet at right angles, stepping north then east lands on the exact same dock as stepping east then north. Counting distinct docks at radius $`r`$ therefore requires eliminating duplicate spellings of the same destination. Cartier-Foata normal form solves this cleanly by grouping mutually commuting steps into simultaneous blocks (a single step, a commuting pair, or a commuting triple, since no four doorways all mutually commute). Every dock acquires one canonical sequence of blocks, turning four-dimensional hyperbolic shell counting into a $`4 \times 4`$ integer matrix recurrence.

In any right-angled Coxeter group $`W(\Gamma)`$, Cartier-Foata normal form factors every reduced word uniquely into a sequence of commuting cliques (pairwise adjacent generator subsets) . Direct enumeration on $`\Gamma_{24}`$ yields the clique $`f`$-vector $`(f_0, f_1, f_2, f_3, f_4) = (1, 24, 96, 96, 0)`$ (zero $`4`$-cliques), while the horosphere link $`L_{\mathrm{cusp}}`$ forms an octahedron $`(1, 6, 12, 8, 0)`$, the $`18`$ bulk facets carry $`(1, 18, 60, 52, 0)`$, and the wall cube $`W`$ carries $`(1, 8, 12, 0, 0)`$.

At radii $`r \le 2`$, spherical shells are certified directly in $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ without invoking Poincar\'e's polyhedron theorem. Reflecting once or twice from $`c_0`$ gives

$
\begin{aligned}

F_a c_0 &= c_0 + 2 n_a, &
2B(F_a c_0, c_0) &= -6,  

F_a F_b c_0 &= c_0 + 2 n_b + \bigl(6 - 4(\mathbf{r}_a \cdot \mathbf{r}_b)\bigr) n_a, &
2B(F_a F_b c_0, c_0) &= 8(\mathbf{r}_a \cdot \mathbf{r}_b) - 18. 

\end{aligned}
$

Because the pairings $`-2`$, $`-6`$, and $`8(\mathbf{r}_a \cdot \mathbf{r}_b) - 18 \le -10`$ are pairwise disjoint, shells $`0`$, $`1`$, and $`2`$ never collide. The $`24`$ length-$`1`$ centers are distinct, non-backtracking length-$`2`$ pairs ($`a \neq b`$, modulo $`96`$ commuting pairs $`a < b`$) number $`24 \times 23 - 96 = 456`$, and pairing $`F_a F_b c_0`$ against the tangent vectors $`d_x`$ recovers $`(\mathbf{r}_a, \mathbf{r}_b)`$ uniquely, certifying $`|\partial B_0| = 1`$, $`|\partial B_1| = 24`$, and $`|\partial B_2| = 456`$.

At arbitrary depth $`r`$, write $`\operatorname{forb}(C) = C \cup \operatorname{CommonAdj}(C)`$ for the forbidden continuation set of a clique $`C \subset \Gamma_{24}`$ (with $`\operatorname{forb}(\emptyset) = \emptyset`$). Transitivity of $`W(F_4)`$ on $`j`$-cliques collapses the entire clique-transfer graph to a tiny $`4 \times 4`$ integer matrix.

**Lemma (Uniform Cartier-Foata Transfer Matrices).** 

For every clique $`C \subset \Gamma_{24}`$ (respectively $`C \subset W`$), including the empty clique $`C = \emptyset`$, the number of $`k`$-cliques ($`0 \le k \le 3`$, respectively $`0 \le k \le 2`$) disjoint from $`\operatorname{forb}(C)`$ depends solely on the cardinality $`j = |C|`$ and equals entry $`(j, k)`$ (indexed from $`0`$) of the $`4 \times 4`$ and $`3 \times 3`$ matrices

$

M_{24} =
\begin{pmatrix}
1 & 24 & 96 & 96 

1 & 15 & 44 & 36 

1 & 19 & 63 & 54 

1 & 21 & 75 & 68
\end{pmatrix},
 
M_{\mathrm{wall}} =
\begin{pmatrix}
1 & 8 & 12 

1 & 4 & 3 

1 & 6 & 7
\end{pmatrix}.

$

Let $`a_k(r)`$ ($`0 \le k \le 3`$) and $`w_k(r)`$ ($`0 \le k \le 2`$) count length-$`r`$ reduced words in $`W(\Gamma_{24})`$ and $`W(Q_3)`$ whose final Cartier-Foata block is a $`k`$-clique, with $`a_k(0) = w_k(0) = \delta_{k0}`$ and $`a_0(r) = w_0(r) = \delta_{r0}`$. Lemma (referenced section) yields the exact linear recurrences

$

a_k(r + k) \;=\; \sum_{j=0}^{3} (M_{24})_{j, k}  a_j(r)   (1 \le k \le 3),
 
w_k(r + k) \;=\; \sum_{j=0}^{2} (M_{\mathrm{wall}})_{j, k}  w_j(r)   (1 \le k \le 2).

$

Define the cusp-shell count $`N_D`$ as the number of minimal-length coset representatives in $`W(\Gamma_{24})/W_{L_{\mathrm{cusp}}}`$ at combinatorial depth $`D`$ behind one husk dock, and let $`l_D`$ count wall-adjacent pairs across $`H_0 = n_0^\perp`$ at depth $`D`$ (standard parabolicity $`W(Q_3) \cap W_{L_{\mathrm{cusp}}} = W(C_4)`$ equates wall depth and $`4`$D depth). Solving the finite linear system (referenced equation) yields exact rational generating functions :

$

W_{\Gamma_{24}}(t) = \frac{(1 + t)^3}{1 - 21t + 51t^2 - 23t^3},
 
W^L(t) = \frac{(1 - t)^3}{1 - 21t + 51t^2 - 23t^3},
 
W_{Q_3}^{C_4}(t) = \frac{1 - t}{1 - 5t}.

$

*Exact initial shell and wall-link counts of ${3,4,3,4*
$ derived from Lemma (referenced section) and (referenced equation), with clique $`f`$-vectors and asymptotic Perron growth rates .}

\setlength{\tabcolsep}{4.8pt}

llrrrrrc@{}}

Sequence & Clique $`f`$-vector & $`0`$ & $`1`$ & $`2`$ & $`3`$ & $`4`$ & Asymptotic rate 

Spherical shell $`|\partial B_r|`$ & $`(1, 24, 96, 96, 0)`$ & $`1`$ & $`24`$ & $`456`$ & $`8{,}376`$ & $`153{,}192`$ & $`\lambda \in (18.2787, 18.2788)`$ 

Cusp shell $`N_D`$ & $`(1, 18, 60, 52, 0)`$ & $`1`$ & $`18`$ & $`330`$ & $`6{,}034`$ & $`110{,}298`$ & $`\lambda \in (18.2787, 18.2788)`$ 

Wall links $`l_D`$ & $`(1, 4, 4, 0, 0)`$ & $`1`$ & $`4`$ & $`20`$ & $`100`$ & $`500`$ & $`5`$ (exact $`4 \cdot 5^{D-1}`$) 

Cumulative $`\sum_{d=0}^{D} l_d`$ & Wall $`Q_3`$ half & $`1`$ & $`5`$ & $`25`$ & $`125`$ & $`625`$ & $`5`$ (exact $`5^D`$) 

**Theorem (Steinberg Cubic Recurrence and Exponential Shells).** 

Let $`P(t) = t^3 - 21t^2 + 51t - 23`$. For every integer $`n, D, r \ge 0`$ (Table (referenced section)):

- Both the spherical shell count $`|\partial B_r|`$ and the cusp-depth shell count $`N_D`$ satisfy the exact Steinberg cubic recurrence 

$

x_{n+4} \;=\; 21 x_{n+3} - 51 x_{n+2} + 23 x_{n+1}.

$

- The cusp shells satisfy $`N_0 = 1`$, $`N_{D+1} \ge 18 N_D`$, and $`N_D \ge 18^D`$ for every $`D \ge 0`$, with cumulative bulk beam volume $`R(F) = \sum_{D=0}^{F-1} N_D`$ obeying $`17 R(F) + 1 \ge 18^F`$. The real roots of $`P(t)`$ are isolated by $`P(0, 1, 2, 3) = (-23, 8, 3, -32)`$ and $`P(18.2787) < 0 < P(18.2788)`$, locking the shell ratios and dominant Perron growth rate $`\lambda`$ to
\begin{gather}
18.27 \le \frac{N_{D+1}}{N_D} \le 18.34,
 
18.27 \le \frac{|\partial B_{r+1}|}{|\partial B_r|} \le 19.00   (r, D \ge 1),  

18.2787 < \lambda < 18.2788. 
\end{gather}
- For every ball radius $`R \ge 1`$, the outer boundary shell dominates the entire ball volume strictly:

$

\frac{|\partial B_R|}{|B_R|} \;>\; \frac{17}{18} \;\approx\; 0.9444,
 
\lim_{R \to \infty} \frac{|\partial B_R|}{|B_R|} \;=\; 1 - \frac{1}{\lambda} \;\approx\; 0.9453.

$

- Across the wall hyperplane $`H_0 = n_0^\perp`$, lateral links obey $`l_0 = 1`$, $`l_D = 4 \cdot 5^{D-1}`$ ($`D \ge 1`$), and $`\sum_{d=0}^{D} l_d = 5^D`$, so lateral wall contact between adjacent husk beams grows at rate $`5`$ while interior bulk volume grows at rate $`\lambda > 18.2787`$.

**Proof.** 
Expanding the common denominator $1 - 21t + 51t^2 - 23t^3$ of (referenced equation) proves (referenced equation) directly for all $`n \ge 0`$. Since $`|\partial B_1|/|\partial B_0| = 24 > 18`$ and $`|\partial B_{r+1}|/|\partial B_r| \ge 18.27 > 18`$ for $`r \ge 1`$ by induction on (referenced equation), geometric summation gives

$

|B_R|
\;=\;
\sum_{r=0}^{R} |\partial B_r|
\;\le\;
|\partial B_R| \sum_{k=0}^{R} 18^{-k}
\;<\;
\frac{18}{17} |\partial B_R|,

$

inverting immediately to (referenced equation). The same induction on $`N_D`$ yields $`N_{D+1} \ge 18 N_D`$, $`N_D \ge 18^D`$, and $`17 R(F) + 1 \ge 18^F`$. Exact evaluation of $`P`$ at $`18.2787`$ and $`18.2788`$ isolates $`\lambda \in (18.2787, 18.2788)`$, and expanding $`(1 - t)/(1 - 5t)`$ proves part (4).

*Coxeter uniqueness and hyperbolic expansion. Panel (a) tracks the exact four-stage elimination of integer symbols $\{p, q, r, s\*
 \in \mathbb{N}_{\ge 3}^4$ down to the unique flat-horosphere honeycomb $`\{3,4,3,4\}`$. Panel (b) compares logarithmic shell growth of $`|\partial B_r|`$ and $`N_D`$ ($`\lambda \approx 18.2787`$) against wall links $`l_D = 4\cdot 5^{D-1}`$ (overtaking flat $`D_4`$ at $`r, D = 5`$) and flat $`D_4`$ polynomial shells $`16r^3 + 8r`$, demonstrating why over $`94.4\%`$ of every hyperbolic ball lies on its outer skin.}

Figure (referenced section) visualizes the separation between polynomial flat lattices and hyperbolic $`\{3,4,3,4\}`$. On flat $`D_4`$, the exact coordination shell sequence $`1, 24, 144, 456, 1{,}056, 2{,}040`$ bends downward on a logarithmic plot, whereas $`|\partial B_r|`$ and $`N_D`$ rise along parallel straight lines of slope $`\log_{10}\lambda \approx 1.262`$, leaving over $`94.4\%`$ of every finite ball on its outer boundary. That boundary dominance lifts from spherical balls to *every* finite subset through the discrete Cheeger edge-expansion constant

$

h_{\mathrm{edge}}\bigl({3,4,3,4}\bigr)
\;=\;
\inf_{\substack{F \subset W(\Gamma_{24}) 
 0 < |F| < \infty}}
\frac{|\partial_E F|}{|F|},

$

where $`|\partial_E F|`$ counts edges with exactly one endpoint in $`F`$.

**Proposition (Certified Cheeger Edge-Expansion Bounds).** 

The $`24`$-regular dual Cayley graph of $`\{3,4,3,4\}`$ satisfies the strict two-sided edge-expansion bracket

$

12.55 \;<\; 24 - U_4 \;\le\; 24 - \rho\bigl({3,4,3,4}\bigr) \;\le\; h_{\mathrm{edge}}\bigl({3,4,3,4}\bigr) \;\le\; 18,

$

where $`\rho(\{3,4,3,4\}) \le U_4 < 11.445654`$ is the machine-checked Depth-$`4`$ adjacency spectral radius upper bound certified in Chapter (referenced section).

**Proof.** 
For any nonempty finite set $`F \subset W(\Gamma_{24})`$, let $`\mathbf{1}_F \in \ell^2(W(\Gamma_{24}))`$ be its indicator vector. Counting half-edges leaving $`F`$ versus staying inside $`F`$ gives $`24|F| - |\partial_E F| = \langle \mathbf{1}_F, A \mathbf{1}_F \rangle \le \rho(\{3,4,3,4\}) \Vert \mathbf{1}_F\Vert _2^2 = \rho(\{3,4,3,4\})|F|`$. Dividing by $`|F|`$ and rearranging yields $`|\partial_E F|/|F| \ge 24 - \rho(\{3,4,3,4\}) \ge 24 - U_4 > 12.5543 > 12.55`$ uniformly over all finite $`F`$. For the upper bound, take an $`L \times L \times L`$ cubic block $`F_L`$ ($`|F_L| = L^3`$) inside a single flat $`\{4,3,4\}`$ horosphere generated by $`W_{L_{\mathrm{cusp}}} \cong D_\infty^3`$. By Proposition (referenced section)(1), every dock in $`F_L`$ sends exactly $`6`$ edges along the horosphere and $`18`$ edges into strictly deeper bulk strata disjoint from $`F_L`$. Adding the $`6 L^2`$ lateral boundary faces of the cube inside the horosphere gives

$

\frac{|\partial_E F_L|}{|F_L|}
\;=\;
\frac{18 L^3 + 6 L^2}{L^3}
\;=\;
18 + \frac{6}{L}
\;\xrightarrow{\;L \to \infty\;}\;
18,

$

proving $`h_{\mathrm{edge}}(\{3,4,3,4\}) \le 18`$.

The upper bound $`18`$ is geometrically sharp on flat horospheric slices, proving that no region of any shape in $`\{3,4,3,4\}`$ can bottle up a surface-to-volume ratio below $`12.55`$ edges per dock. In Parts IV and VI, this non-amenable edge expansion drives scratch-wake venting and separates hyperbolic entanglement scaling from flat $`4`$D area-law behavior.

> **Scope (Formal Verification Scope):** {\raggedright Trigonometric closure (Theorem (referenced section)), unconditional Coxeter uniqueness (Theorem (referenced section)), parity uniqueness (Theorem (referenced section)), $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ transport algebra and cusp splitting (Theorem (referenced section) and Proposition (referenced section)), uniform Cartier-Foata transfer and Steinberg cubic growth (Lemma (referenced section) and Theorem (referenced section)), and the Cheeger bracket (Proposition (referenced section)) are proved unconditionally in Lean 4.35.0 . The $`25`$-substrate full-pairwise Venkov and Steinberg ablation audit runs deterministically in the companion verification code.\par}

Exponential shell growth and positive Cheeger expansion prove that $`\{3,4,3,4\}`$ is strongly non-amenable, leaving two global problems before dynamics begin: pinning down the true spectral gap governing wave dispersion on the infinite dual graph despite its embedded flat cusps, and wrapping $`\{3,4,3,4\}`$ into finite boundaryless containers that avoid reflecting echoes from $`> 94.4\%`$ outer walls. Chapter (referenced section) solves both problems in full.

---

## Hyperbolic Spectra

The geometry of $`\{3,4,3,4\}`$ blends two opposing features inside one graph: flat three-dimensional cubic cusps where four-step squares close endlessly, and a negatively curved four-dimensional interior where every shell grows by more than a factor of eighteen. Measuring how quickly amplitude spreads across this hybrid space requires pinning down the exact adjacency spectral radius $`\rho(\{3,4,3,4\})`$ of its dual Cayley graph. Running finite experiments on the same local geometry without artificial wall echoes simultaneously demands wrapping $`\{3,4,3,4\}`$ into finite, boundaryless hyperbolic four-manifolds. This chapter resolves both problems, collapsing $`\rho(\{3,4,3,4\})`$ to a five-digit certified rational bracket, establishing universal real-interval exclusion of low-degree algebraic candidates through degree six, and building an explicit tower of closed ideal $`24`$-cell four-manifolds, virtual $`S^1`$-fibrations, and cellular Dehn fillings.

### Dual Cayley Graph Geometry

> **Intuition (A Hybrid Between Trees and Flat Grids):** Walk through a building with $`24`$ doors in every room. If no corridor ever looped back (a pure $`24`$-regular tree), every walk would flee outward at maximum speed $`2\sqrt{23} \approx 9.59`$. If the building were a flat four-dimensional grid, loops would pull the average walk back toward the start with maximum eigenvalue $`24`$ and zero spectral gap. The dual graph of $`\{3,4,3,4\}`$ sits cleanly between those extremes: every flat horosphere supplies local squares, while the hyperbolic interior injects $`832`$ six-step curved loops around every dock, preventing any global flat sheet from trapping waves.

To translate the honeycomb into a graph of steps, place one vertex at the center of every $`24`$-cell dock and connect two vertices whenever their docks share an octahedral doorway. Each reflection generator $`s_a`$ crosses doorway $`a`$, so $`s_a^2 = 1`$ simply says that stepping through the same doorway twice returns you to the starting dock, while $`(s_a s_b)^2 = 1`$ says that two doorways meeting at $`90^\circ`$ commute around a four-step square. Identifying each dock with an element of $`W(\Gamma_{24})`$ turns the dual $`1`$-skeleton of $`\{3,4,3,4\}`$ into the $`24`$-regular Cayley graph of the right-angled Coxeter group

$

W(\Gamma_{24})
\;=\;
\bigl\langle  s_0, \dots, s_{23} \;\big|\; s_a^2 = 1,\; (s_a s_b)^2 = 1 \text{ whenever } \mathbf{r}_a \cdot \mathbf{r}_b = 1  \bigr\rangle.

$

Here two facet hyperplanes meet orthogonally if and only if $`\mathbf{r}_a \cdot \mathbf{r}_b = 1`$ ($`96`$ edges in $`\Gamma_{24}`$), meet tangentially at an ideal cusp if and only if $`\mathbf{r}_a \cdot \mathbf{r}_b = 0`$ ($`72`$ unordered parallel pairs), and remain strictly ultraparallel whenever $`\mathbf{r}_a \cdot \mathbf{r}_b \le -1`$. Every open vertex neighborhood $`\operatorname{Adj}(a)`$ is the triangle-free $`3`$-cube $`Q_3`$ ($`8`$ vertices, $`12`$ edges), the total clique vector is $`(1, 24, 96, 96, 0)`$ ($`217`$ cliques including the empty clique), and $`W(F_4)`$ acts transitively on $`k`$-cliques for each $`k \in \{0, 1, 2, 3\}`$.

**Theorem (Two-Layer Non-Chordality and Horosphere Convexity).** 

Within the commutation graph $`\Gamma_{24}`$ and its Coxeter group $`W(\Gamma_{24})`$ :

- $`\Gamma_{24}`$ contains exactly $`72`$ induced chordless $`4`$-cycles $`C_4`$, zero induced $`5`$-cycles $`C_5`$, and $`832`$ induced chordless $`6`$-cycles $`C_6`$ (forming four $`W(F_4)`$-orbits). Every induced $`C_4`$ pairs two parallel edges ($`\mathbf{r}_a \cdot \mathbf{r}_b = 0`$) inside one of the $`24`$ octahedral cusp links $`K_{2,2,2}`$, whereas $`16`$ equatorial $`C_6`$ cycles are strictly ultraparallel (all nine chords satisfy $`\mathbf{r}_a \cdot \mathbf{r}_b \le -1`$), generating Fuchsian hyperbolic surface subgroups $`W(C_6)`$ containing no $`\mathbb{Z}^2`$ flats.
- On the horosphere link $`L_{\mathrm{cusp}} = \{a : (\mathbf{r}_a)_0 = +1\} \cong K_{2,2,2}`$ with opposite pairs $`(\mathbf{r}_0, \mathbf{r}_1)`$, $`(\mathbf{r}_4, \mathbf{r}_5)`$, and $`(\mathbf{r}_8, \mathbf{r}_9)`$, the commuting translations $`T_x = F_0 F_1`$, $`T_y = F_4 F_5`$, and $`T_z = F_8 F_9`$ fix the cusp $`v`$, preserve $`2B(\cdot, v) = -2`$, and satisfy for all $`(k_x, k_y, k_z) \in \mathbb{Z}^3`$

$

2B\bigl(T_x^{k_x} T_y^{k_y} T_z^{k_z} c_0,  c_0\bigr)
\;=\;
-2 - 16\bigl(k_x^2 + k_y^2 + k_z^2\bigr).

$

- For any subset $`S \subseteq \{0, \dots, 23\}`$ of size $`k = |S|`$, erasing all letters outside $`S`$ defines a split-retraction group homomorphism $`\rho_S : W(\Gamma_{24}) \to W(S)`$ obeying $`\rho_S \circ \iota_S = \mathrm{id}_{W(S)}`$ and $`|\rho_S(w)| \le |w|`$. In particular, every horosphere subgroup $`W_{L_{\mathrm{cusp}}} \cong D_\infty^3`$ is isometrically convex in the word metric, and every proper retraction ($`k \le 22`$) loses strictly positive single-step conditional entropy

$

\Delta H_1(k)
\;=\;
H\bigl(X_1 \mid \rho_S(X_1)\bigr)
\;=\;
\frac{24 - k}{24} \ln(24 - k) \;>\; 0,

$

while the pushforward of the uniform $`24`$-step random walk under $`\rho_S`$ acquires stay probability $`(24 - k)/24`$ and carries normalized spectral gap $`(k/24) \lambda_{\mathrm{gap}}(W(S))`$, compressing the target subgroup's gap along the hyperbolic chain $`\Gamma_{24} \to Q_3 \to C_6`$ and collapsing to zero on the flat amenable chain $`K_{2,2,2} \to C_4`$.

By Moussong's theorem , $`W(\Gamma_{24})`$ fails Gromov hyperbolicity solely because of its $`24`$ parabolic cusp flats $`D_\infty^3`$. Independently, the $`832`$ induced $`C_6`$ cycles break chordality, ruling out virtual freeness  and preventing standard virtually-free algebraicity theorems  from applying automatically. Evaluating the Charney-Davis clique polynomial  across these embedded reflection sheets certifies the strict topological growth hierarchy

$

1 = \lambda(C_4) = \lambda(K_{2,2,2})
\;<\;
2 + \sqrt{3} = \lambda(C_6)
\;<\;
5 = \lambda(Q_3)
\;<\;
18 \;<\; \lambda(\Gamma_{24}) \;<\; 19.

$

Every lower-dimensional slice loses over $`58\%`$ of single-step walk entropy ($`58.16\%`$ on $`Q_3`$, $`68.21\%`$ on $`K_{2,2,2}`$ and $`C_6`$, and $`78.55\%`$ on $`C_4`$), proving quantitatively that the four-dimensional bulk carries strictly greater dynamical capacity than any embedded sheet.

### Certified Spectral Radius Brackets

> **Intuition (Toll-and-Rebate Balance Around a Speed Limit):** On an infinite $`24`$-regular graph, the adjacency operator $`A`$ adds up the values on all $`24`$ neighboring docks. Its largest possible amplification factor on square-summable waves is the spectral radius $`\rho \in [2\sqrt{23}, 24]`$, and the normalized spectral gap $`\lambda_{\mathrm{gap}} = 1 - \rho/24`$ sets the exponential decay rate of random walks. To cap $`\rho`$ rigorously from above without truncating the infinite graph, imagine placing a toll $`w < 1`$ on every outward doorway and a matching rebate $`1/w > 1`$ on the return trip so that every round trip multiplies to $`1`$. Because far more edges point outward than inward, reducing outward edge weights brings the total weighted outflow at every dock below one uniform ceiling $`U`$, proving $`\rho \le U`$. To push a floor $`L`$ up from below, we construct an explicit finite-support wave whose neighbor overlap exceeds $`L`$ times its squared length.

By Kesten's theorem , $`\rho(A) < 24`$ holds if and only if $`W(\Gamma_{24})`$ is non-amenable. A first purely algebraic ceiling uses the unit-exponent horospherical Busemann potential $`\phi(g) = (-B(g c_0, \xi))^{-1}`$ at an ideal boundary direction $`\xi = (x/\Vert x\Vert _2, 1)`$ ($`x \in \mathbb{R}^4 \setminus \{0\}`$). Pulling $`g`$ to the identity by isometry pairs antipodal facets across the twelve root lines $`\mathbf{r}_1, \dots, \mathbf{r}_{12}`$ so that linear terms cancel into a rational function of $`S = \Vert x\Vert _2^2`$ and $`t_k = (\mathbf{r}_k \cdot x)^2`$:

$

\frac{\rho}{24}
\;\le\;
\sup_{x \in \mathbb{R}^4 \setminus \{0\}} F_1(x),
 
F_1(x) \;=\; \frac{1}{4} \sum_{k=1}^{12} \frac{S}{9S - 4 t_k}
  (0 \le t_k \le 2S).

$

**Theorem (Global Busemann Schur Gap).** 

With $`P_3^{\mathrm{hom}}(p, q) = 49 q^3 + 36 p q^2 - 48 p^2 q + 64 p^3`$, every summand in (referenced equation) obeys the exact cubic Hermite majorant

$

P_3^{\mathrm{hom}}(t_k, S)(9S - 4t_k) - 441 S^4
\;=\;
64  t_k (2S - t_k)(2 t_k - S)^2 \;\ge\; 0.

$

Summing over the twelve $`D_4`$ root lines with $`y_i = x_i^2`$, $`e_2(y) = \sum_{i < j} y_i y_j`$, and $`e_3(y) = \sum_{i < j < \ell} y_i y_j y_\ell`$ produces $`\sum_{k=1}^{12} P_3^{\mathrm{hom}}(t_k, S) = 1{,}092 S^3 - 192 P_4(y) \le 1{,}092 S^3`$, where $`P_4(y) = S^3 - 4 S e_2(y) + 24 e_3(y) \ge 0`$ by the three-variable Schur inequality. Consequently

$

F_1(x) \;\le\; \frac{1{,}092}{4 \cdot 441} = \frac{13}{21},
 
\rho\bigl({3,4,3,4}\bigr) \;\le\; \frac{104}{7} \approx 14.857143,
 
\lambda_{\mathrm{gap}} \;\ge\; \frac{8}{21} \approx 0.380952,

$

attained sharply along $`D_4`$ root directions such as $`x = (1, 1, 0, 0)`$.

Because the single-direction horospherical potential saturates at $`104/7`$, pushing $`\rho`$ below half the vertex valence ($`\rho < 12`$, $`\lambda_{\mathrm{gap}} > 1/2`$) and down to five significant digits requires assigning reciprocal edge weights directly on finite right-congruence automata derived from Cartier-Foata normal forms . Define the right-descent clique $`D(w) = \{a : \ell(w s_a) < \ell(w)\}`$ and recursively build the depth-$`d`$ right-descent tree $`\mathrm{St}_d(w)`$:
\begin{gather}
D(w s_b) = \{b\} \cup \bigl(D(w) \cap \operatorname{Adj}(b)\bigr),
 
\mathrm{St}_1(w) = D(w), \nonumber 

\mathrm{St}_d(w) = \bigl(D(w),  \{(a, \mathrm{St}_{d-1}(w s_a)) : a \in D(w)\}\bigr).

\end{gather}
Quotienting by $`W(F_4)`$ produces a lumpable tower of finite suffix automata $`\mathcal{S}_1 \leftarrow \mathcal{S}_2 \leftarrow \cdots \leftarrow \mathcal{S}_7`$ where every upward edge $`x \to y = x s_b`$ carries the upward-end flag orbit $`e_d(x, y) = [\mathrm{St}_d(y), b]_{W(F_4)}`$. Assigning rational reciprocal weights $`w(x \to y) = p_e / Q`$ and $`w(y \to x) = Q / p_e`$ enforces $`w(x \to y) w(y \to x) = 1`$ automatically across the entire infinite Cayley graph.

To pair those upper certificates with sharp lower bounds free of Dirichlet ball boundary loss (where even the $`54.15`$-million-vertex ball $`B_6`$ reaches only $`10.432299`$), Gou\"ezel's Markov ansatz  is adapted to Cartier-Foata clique transitions, preconditioned by diagonally mass-weighted alternating Barzilai-Borwein updates. Exact rational operator inequalities over $`\mathbb{Q}`$ certify both sides without floating-point drift.

**Theorem (Rational Reciprocal Schur and Geometric-Window Bounds).** 

Let $`A = A^\top \in \mathbb{Q}_{\ge 0}^{n \times n}`$, $`f \in \mathbb{Q}_{>0}^{n \times n}`$, and $`M \in \mathbb{Q}_{\ge 0}^{n \times n}`$.

- *Reciprocal Schur ceiling.* If $`f_{ij} f_{ji} = 1`$ and $`\sum_{j=1}^{n} A_{ij} f_{ij} \le U`$ for all $`i`$, then $`|x^\top A x| \le U \Vert x\Vert _2^2`$ for every $`x \in \mathbb{Q}^n`$, lifting via Nagnibeda's flag scheme to $`\rho(W(\Gamma_{24})) \le U`$.
- *Geometric-window power induction.* If $`p \in \mathbb{Q}^n`$ and $`\alpha_{\mathrm{lo}}, \alpha_{\mathrm{hi}} \ge 0`$ obey componentwise $`\alpha_{\mathrm{lo}} p_j \le \sum_i p_i M_{ij} \le \alpha_{\mathrm{hi}} p_j`$ for all $`j`$, then $`\alpha_{\mathrm{lo}}^t p_j \le (p M^t)_j \le \alpha_{\mathrm{hi}}^t p_j`$ for every $`t \ge 0`$, propagating a single $`1`$-ULP outward-rounded pass across arbitrary finite-window horizons $`t \le K`$ without sequential rounding blow-up.

**Proof.** 
Expanding $`0 \le f_{ji}(f_{ij} x_i \mp x_j)^2`$ with $`f_{ij} f_{ji} = 1`$ yields $`\pm 2 x_i x_j \le f_{ij} x_i^2 + f_{ji} x_j^2`$. Weighting by $`A_{ij} = A_{ji} \ge 0`$ and summing over $`(i, j)`$ gives $`\pm 2 x^\top A x \le 2 U \Vert x\Vert _2^2`$. Part (2) follows by induction on $`t`$ using $`M_{ij} \ge 0`$.

At Depth $`1`$, $`W(F_4)`$-transitivity collapses all $`217`$ cliques into four states $`k = |D(w)| \in \{0, 1, 2, 3\}`$ with three upward weights $`(a_1, a_2, a_3)`$. Even the three single-digit rationals $`(1/7, 1/3, 4/7)`$ immediately certify $`\rho \le 335/28 < 12`$ and $`\lambda_{\mathrm{gap}} \ge 337/672 > 1/2`$ inside Lean 4. Climbing the lumpable automaton tower $`\mathcal{S}_1`$ through $`\mathcal{S}_4`$ in Lean 4 and extending externally to $`\mathcal{S}_7`$ alongside the fiber product $`\mathcal{S}_6 \times \mathrm{CF}_4`$ (which closes two-thirds of the excess gap $`U_6 - U_7`$ at one-tenth the state count) drives the certified bracket across five orders of magnitude (Table (referenced section)).

*Certified rational spectral radius bracket ladder for the $`24`$-regular dual Cayley graph of ${3,4,3,4*
$, pairing Nagnibeda-Schur upper bounds $`U`$ with finite-support Cartier-Foata Markov lower witnesses $`L`$ .}

\setlength{\tabcolsep}{3.8pt}

lrrllll>{\raggedright\arraybackslash}X@{}}

Level & States & Flags & Upper $`U`$ & Lower $`L`$ & Width & $`\lambda_{\mathrm{gap}}`$ floor & Verification 

Depth 0 (Busemann) & $`1`$ & - & $`14.857143`$ ($`104/7`$) & $`11.000000`$ & $`3.857143`$ & $`0.380952`$ & Lean 4 

Depth 1 ($`\mathcal{S}_1`$, simple) & $`4`$ & $`3`$ & $`11.964286`$ ($`335/28`$) & $`11.049000`$ & $`0.915286`$ & $`0.501488`$ & Lean 4 

Depth 1 ($`\mathcal{S}_1`$, refined) & $`4`$ & $`3`$ & $`11.925340`$ & $`11.049000`$ & $`0.876340`$ & $`0.503110`$ & Lean 4 

Depth 2 ($`\mathcal{S}_2`$) & $`19`$ & $`23`$ & $`11.498106`$ ($`< 23/2`$) & $`11.412500`$ & $`0.085606`$ & $`0.520912`$ & Lean 4 

Depth 3 ($`\mathcal{S}_3`$) & $`169`$ & $`220`$ & $`11.454143`$ & $`11.412500`$ & $`0.041643`$ & $`0.522744`$ & Lean 4 

Depth 4 ($`\mathcal{S}_4`$) & $`2{,}197`$ & $`2{,}801`$ & $`11.445654`$ & $`11.412500`$ & $`0.033154`$ & $`0.523097`$ & Lean 4 

Depth 5 ($`\mathcal{S}_5`$) & $`34{,}523`$ & $`43{,}312`$ & $`11.443696`$ & $`11.439118`$ & $`0.004578`$ & $`0.523179`$ & Exact int 

Depth 6 ($`\mathcal{S}_6`$) & $`590{,}540`$ & $`736{,}736`$ & $`11.443217`$ & $`11.442271`$ & $`0.000946`$ & $`0.523199`$ & Exact int 

$`\mathcal{S}_6 \times \mathrm{CF}_4`$ & $`1{,}082{,}773`$ & $`1{,}964{,}517`$ & $`11.443139`$ & $`11.443032`$ & $`0.000107`$ & $`0.523202`$ & Exact int 

Depth 7 ($`\mathcal{S}_7`$) & $`10{,}483{,}005`$ & $`13{,}057{,}485`$ & $`11.443099`$ & $`11.443032`$ & $`0.000067`$ & $`0.523204`$ & Exact int 

On the lower side, Lean 4 certifies the zero-cascade wall-insertion property of $`Q_3`$ ($`20`$ nonempty cliques, $`212`$ valid CF pairs where inserting generator $`0`$ never triggers leftward cascades), producing a compact $`57`$-orbit Markov witness that beats the $`54.15`$-million-vertex ball $`B_6`$ by nearly a full unit. Table (referenced section) records the exact rational fractions, window induction factors, and fail-closed negative controls underlying both the Lean 4 kernel bracket (width $`0.0332`$) and the global five-digit bracket:

$

\rho\bigl({3,4,3,4}\bigr)
\;\in\;
\bigl[11.443032033,\; 11.443099175\bigr],
 
\lambda_{\mathrm{gap}}
\;=\;
1 - \frac{\rho}{24}
\;\in\;
\bigl(0.523204,\; 0.523207\bigr),

$

whose exact width $`U_7 - L_{\mathrm{cert}} < 6.72 \times 10^{-5}`$ is more than $`57{,}000`$ times tighter than the Busemann baseline.

*Exact rational certificate parameters and fail-closed negative controls for the certified spectral bounds in (referenced equation) .*

\setlength{\tabcolsep}{4.6pt}

ll>{\raggedright\arraybackslash}X@{}}

Certificate & Bound value & Exact rational or witness specification 

Lean 4 upper $`U_4`$ & $`11.445654`$ & $`237{,}833{,}635{,}627{,}383 / 20{,}779{,}385{,}000{,}000`$ 

Lean 4 lower $`L_{\mathrm{Lean}}`$ & $`11.412500`$ & $`913/80`$ ($`57`$-orbit $`1`$-step CF Markov, $`K = 120`$, $`M = 11`$) 

Global upper $`U_7`$ & $`11.443099`$ & $`789{,}343{,}379{,}044{,}279 / 68{,}979{,}860{,}000{,}000`$ 

Global lower $`L_{\mathrm{cert}}`$ & $`11.443032`$ & Split-Quint ($`209{,}440`$ states, $`22{,}725{,}314`$ edges, $`K = 40{,}000`$, $`\alpha_{\mathrm{lo}} = 1 - 1.51\times 10^{-13}`$, $`\alpha_{\mathrm{hi}} = 1 + 1.53\times 10^{-13}`$) 

Control: short window & $`11.413178`$ & Truncating sine window to $`K = 40`$ degrades $`L`$ cleanly 

Control: zero weights & $`11.260486`$ & Zeroing variational weights drops $`L`$ cleanly 

*Spectral contraction and finite-manifold hierarchy on ${3,4,3,4*
$. Panel (a) plots the logarithmic width collapse of the certified spectral radius bracket across Depths $`0`$-$`7`$ and the fiber product $`\mathcal{S}_6 \times \mathrm{CF}_4`$. Panel (b) maps the boundaryless ideal $`24`$-cell $`4`$-manifold tower from minimal $`M_{64}`$ to the untwisted $`S^1`$-fibration $`M_{512}`$, the $`r_{\mathrm{inj}} = 2`$ congruence cover $`M_{65536}`$, cellularly Dehn-filled $`M_{640}`$, and the mod-$`5`$ surjection onto $`O_1(5, \mathbb{F}_5)`$.}

### Algebraic Root Exclusion

> **Intuition (Why Endpoints Alone Miss Interior Zero Crossings):** Once $`\rho`$ sits trapped inside a tiny five-digit interval, a natural question is whether $`\rho`$ solves a simple integer polynomial (just as $`\sqrt{2}`$ solves $`x^2 - 2 = 0`$). Simply checking that a candidate polynomial $`P(z)`$ is positive at both endpoints $`L`$ and $`U`$ is not enough: a curved graph can still dip below zero and climb back up twice between $`L`$ and $`U`$. Expanding $`P`$ in Taylor form bounds how sharply the slope can bend across the whole gap, and rewriting $`P`$ in Bernstein form expresses it as a weighted average of nonnegative pieces. Either test certifies that $`P`$ never touches zero anywhere inside $`[L, U]`$.

With $`\rho(\{3,4,3,4\})`$ pinned to five significant digits inside (referenced equation), spectral theory of Coxeter groups  asks whether $`\rho`$ satisfies a low-degree polynomial tied to the Steinberg denominator or finite-ball eigenvalues. Expanding $`P(z_L + h)`$ in exact Taylor or Bernstein form rules out interior roots unconditionally over $`\mathbb{R}`$.

**Theorem (Universal Real-Interval Taylor and Bernstein Exclusion).** 

Let $`P(z) = \sum_{k=0}^{6} a_k z^k \in \mathbb{R}[z]`$, $`z_L < z_U`$, $`h_{\max} = z_U - z_L > 0`$, $`s \in \{-1, +1\}`$, and $`c_j = P^{(j)}(z_L)/j!`$.

- *Degree-$`6`$ Taylor monotonicity.* If $`s c_0 > 0`$, $`|c_j| \le b_j`$ for $`2 \le j \le 6`$, and

$

\sum_{j=2}^{6} b_j h_{\max}^{j-1} \;\le\; s c_1,

$

then $`s P(z) > 0`$ and $`P(z) \neq 0`$ for every real number $`z \in [z_L, z_U]`$. Likewise, writing $`P(z_L + u h_{\max}) = \sum_{k=0}^{d} \beta_k \binom{d}\{k\} u^k (1 - u)^{d-k}`$ ($`u \in [0, 1]`$), strict common sign among all Bernstein coefficients $`\beta_0, \dots, \beta_d`$ certifies zero real roots on $`[z_L, z_U]`$.
- *Denominator stratum exclusion.* Whenever integers $`p`$ and $`q > 0`$ obey $`p < q L`$ and $`q U < p + 1`$, no rational $`r/q`$ ($`r \in \mathbb{Z}`$) lies in $`[L, U]`$. On $`[L_{\mathrm{cert}}, U_7]`$, $`274 < 24 L_{\mathrm{cert}}`$ and $`24 U_7 < 275`$, excluding every $`24`$-cell fraction $`r/24`$ (and every divisor $`d \mid 24`$).
- *Certified exclusions on $`[L_{\mathrm{cert}}, U_7]`$.* Universally over $`\mathbb{R}`$, twelve explicit degree-$`2`$ through degree-$`6`$ polynomials maintain strict constant sign across $`[L_{\mathrm{cert}}, U_7]`$: in shifted coordinate $`y = x - 11`$, the quadratic $`4y^2 + 5y - 3`$ (whose root $`11 + (-5 + \sqrt{73})/8 \approx 11.44300047`$ survived at Depth $`3`$ before falling below $`L_{\mathrm{cert}}`$), the cubic $`3y^3 - 3y^2 + 3y - 1`$, five height-$`5`$ quartics, and two height-$`5`$ quintics, alongside $`x^2 - 2x - 108`$, the Steinberg cogrowth cubic $`x^3 - 24x^2 + 96x + 96`$ (distinct from the shell-growth denominator $`t^3 - 21t^2 + 51t - 23`$ of Theorem (referenced section)), and $`x^6 - 96x^4 + 1536x^2 + 6144`$ .

**Proof.** 
For $`h = z - z_L \in [0, h_{\max}]`$, Taylor's identity gives $`s P(z) = s c_0 + s c_1 h + \sum_{j=2}^{6} s c_j h^j \ge s c_0 + h\bigl(s c_1 - \sum_{j=2}^{6} b_j h_{\max}^{j-1}\bigr) \ge s c_0 > 0`$. Because every Bernstein basis polynomial $`\binom{d}\{k\} u^k (1-u)^{d-k}`$ is nonnegative on $`[0, 1]`$ and sums to $`1`$, strict uniform sign of $`\{\beta_k\}`$ forces strict sign of $`P`$. Part (2) multiplies by $`q > 0`$, and part (3) instantiates (1)-(2) with $`h_{\max} = 10^{-4} > U_7 - L_{\mathrm{cert}}`$.

Pairing exact integer evaluation at $`L_{\mathrm{cert}}`$ and $`U_7`$ with derivative-interval pruning sweeps $`3{,}763{,}088`$ primitive integer polynomials in $`y = x - 11`$ across degrees $`1`$ through $`6`$ (Table (referenced section)). Every natural $`\{3, 4, 3, 4\}`$ expression ($`2\sqrt{23}, \sqrt{24}, \sqrt{55}, 4 + \sqrt{55}, 1 + \sqrt{109}, 335/28`$, and both the Steinberg shell-growth and cogrowth cubics) is strictly excluded, and zero degree $`\le 4`$ polynomials survive at height $`H \le 5`$.

*Exhaustive exact primitive integer polynomial exclusion over $[L_{\mathrm{cert*
}, U_7]$ in shifted coordinate $`y = x - 11`$ across degrees $`1`$ through $`6`$ .}

\setlength{\tabcolsep}{4.6pt}

rrrrr>{\raggedright\arraybackslash}X@{}}

Degree & Max height $`H`$ & Primitive tested & Eliminated & Survivors & Representative surviving root inside bracket 

$`1`$ & $`200`$ & $`48{,}926`$ & $`48{,}925`$ & $`1`$ & $`79y - 35 = 0`$ ($`904/79 \approx 11.4430380`$) 

$`2`$ & $`30`$ & $`91{,}090`$ & $`91{,}089`$ & $`1`$ & $`10y^2 - 27y + 10 = 0`$ ($`11.4430821`$) 

$`3`$ & $`18`$ & $`816{,}262`$ & $`816{,}240`$ & $`22`$ & $`y^3 + 16y^2 + 4y - 5 = 0`$ ($`11.4430574`$) 

$`4`$ & $`10`$ & $`1{,}778{,}530`$ & $`1{,}778{,}484`$ & $`46`$ & Zero survivors at $`H \le 5`$ 

$`5`$ & $`5`$ & $`726{,}726`$ & $`726{,}716`$ & $`10`$ & $`y^5 - 2y^4 + 2y^3 + 2y - 1 = 0`$ 

$`6`$ & $`3`$ & $`301{,}554`$ & $`301{,}545`$ & $`9`$ & $`y^6 - 3y^5 + y^4 + y^3 + 3y^2 + 3y - 2 = 0`$ 

**Proposition (Finite-Bracket Non-Deducibility Boundary).** 

Every nondegenerate open rational interval $`(L, U)`$ contains infinitely many rational numbers $`L + (U - L)/(n + 2)`$ and infinitely many quadratic irrationals $`L + (U - L)\sqrt{2}/(n + 2)`$ ($`n \in \mathbb{N}`$). Therefore a certified enclosure $`\rho \in [L, U]`$ proves $`\rho \neq x_0`$ for every $`x_0 \notin [L, U]`$, yet no finite-width enclosure alone can prove that $`\rho`$ equals any algebraic candidate inside $`(L, U)`$ or that $`\rho`$ is transcendental.

**Openproblem (Algebraicity of the $`\{3,4,3,4\}`$ Spectral Radius).** 

Determine whether $`\rho(\{3,4,3,4\}) \in [11.443032033, 11.443099175]`$ is an algebraic number or transcendental over $`\mathbb{Q}`$, and whether the Green function of the simple random walk on $`W(\Gamma_{24})`$ is holonomic.

### Closed Ideal 24-Cell Four-Manifolds

> **Intuition (Wall-Free Covers and Capped Funnels):** Cutting a finite ball out of $`\{3,4,3,4\}`$ leaves more than $`94\%`$ of all docks sitting directly on the outer rim, where reflecting boundary walls send every wave back as an echo. Gluing doorways across a finite collection of ideal $`24`$-cells via a parity-flipping table removes every wall, turning a finite sample of hyperbolic space into a seamless four-manifold whose neighborhood matches infinite $`\{3,4,3,4\}`$ up to its loop wraparound horizon. Two further topological constructions sharpen that toolkit: *virtual $`S^1`$-fibration* slices a four-dimensional cover cleanly into a circular movie of three-dimensional cross-sections, while *cellular Dehn filling* caps off each infinite funnel-shaped cusp with a solid plug $`D^2 \times T^2`$ so the manifold closes completely without creating hard walls.

A finite boundaryless orientable hyperbolic $`4`$-manifold $`M = \Gamma \backslash \mathbb{H}^4`$ built from $`N`$ copies of the ideal $`24`$-cell $`C_0`$ corresponds to a finite-index torsion-free normal subgroup $`\Gamma \trianglelefteq W(\Gamma_{24})`$ whose coset graph is $`24`$-regular, involution-paired, bipartite, and free of fixed points on all finite parabolic subgroups $`\mathbb{Z}_2`$, $`\mathbb{Z}_2^2`$, and $`\mathbb{Z}_2^3`$ . Right-angled coloring builds the minimal power-of-two manifold directly on $`(\mathbb{Z}/2\mathbb{Z})^6`$ by mapping each facet $`a \in \{0, \dots, 23\}`$ to the distinct odd integer

$

c(a) = 2a + 1 \in \{1, 3, \dots, 47\} \subset (\mathbb{Z}/2\mathbb{Z})^6,
 
\operatorname{step}_{64}(g, a) = g \oplus c(a),

$

where $`\oplus`$ denotes bitwise XOR on $`g \in \{0, \dots, 63\}`$.

**Theorem (Minimal Coloring Quotient and Dual Cubical Invariants).** 

Let $`M`$ be any finite, boundaryless, orientable, torsion-free quotient of $`\{3,4,3,4\}`$ tiled by $`N \ge 1`$ ideal $`24`$-cells with $`c`$ cusps.

- The coloring map (referenced equation) defines an orientable simple boundaryless $`4`$-manifold $`M_{64}`$ ($`N = 64`$, $`c = 56`$) with zero walls, zero parallel edges, girth $`4`$, injectivity radius $`r_{\mathrm{inj}} = 1`$, exact $`4`$-cell ridge orbits and $`8`$-cell edge-cube orbits, and character-diagonalized adjacency eigenvalues $`\lambda_0 = 24`$, $`\lambda_1 = -24`$, and $`\max_{\chi \notin \{0,1\}} |\lambda_\chi| = 8`$, giving exact normalized spectral gap $`2/3`$. Any simple balanced bipartite $`24`$-regular quotient satisfies $`N \ge 48`$, and any power-of-two order satisfies $`N \ge 64`$.
- The dual cubical complex $`K^*(M)`$ (vertices dual to $`4`$-cells, edges to facets, squares to triangles, $`3`$-cubes to edges, ideal vertices at infinity) obeys the exact $`f`$-vector, Euler characteristic, and Chern-Gauss-Bonnet $`4`$-volume 

$

(f_0^*, f_1^*, f_2^*, f_3^*, f_4^*) = (N,\; 12N,\; 24N,\; 12N,\; 0),
 
\chi(M) = N,
 
\operatorname{vol}(M) = \frac{4\pi^2}{3} N.

$

- Coherent $`3`$-sphere facet orientations on $`C_0`$ certify exact single-cell and global boundary nilpotency $`\partial_1\partial_2 = 0`$, $`\partial_2\partial_3 = 0`$, and $`\partial_3\partial_4 = 0`$ over $`\mathbb{Z}`$ and $`\mathbb{F}_3`$.

**Congruence towers through $`M_{65536}`$ and mod-$`5`$ surjectivity.** Reducing the $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ representation of $`W(\Gamma_{24})`$ modulo powers of $`\sqrt{2}`$ builds an explicit seven-level binary tower from $`M_{64}`$ through intermediate quotients of orders $`128, 256, 512, 1{,}024, 2{,}048`$, and $`16{,}384`$ up to the $`r_{\mathrm{inj}} = 2`$ congruence cover $`M_{65536} = W_6 / H_2`$ (Table (referenced section)), whose exact shell counts sum to

$

1 + 24 + 456 + 5{,}832 + 23{,}751 + 26{,}336 + 8{,}560 + 576 \;=\; 65{,}536.

$

On $`M_{64}`$, each dock sits in $`180`$ non-commuting $`4`$-cycles besides its $`96`$ commuting ridge squares, collapsing $`|B_2(M_{64})| = 56 < 481`$. On $`M_{65536}`$, all non-commuting $`4`$-cycles vanish, embedding the entire radius-$`2`$ ball $`|B_2| = 481`$ injectively ($`r_{\mathrm{inj}} = 2`$, forcing $`N \ge 481`$) and delaying the earliest nontrivial bipartite deck-loop wraparound from $`2 r_{\mathrm{inj}} + 2 = 4`$ to $`t_{\mathrm{dev}} \ge 6`$ .

Reducing $`O^+(4,1; \mathbb{Z})`$ modulo odd primes $`p \ge 3`$ yields a second arithmetic family governed by the finite orthogonal group $`O_1(5, \mathbb{F}_p) \cong \mathrm{SO}(5, \mathbb{F}_p)`$, with exact cell order, simple index-$`2`$ commutator order, and $`3`$-torus cusp count

$

|SO(5, \mathbb{F}_p)| = p^4(p^2 - 1)(p^4 - 1),
 
|\Omega(5, \mathbb{F}_p)| = \frac{|SO(5, \mathbb{F}_p)|}{2},
 
c(p) = 3p(p^2 - 1)(p^4 - 1),

$

obeying $`8 p^3 c(p) = 24 |\mathrm{SO}(5, \mathbb{F}_p)|`$ and the universal fifth-power cusp-area law $`A_{\mathrm{cusp}}(p) = 4 p^2 = \Theta(N(p)^{1/5})`$. Exhaustive search at $`p = 3`$ certifies exact surjectivity onto $`O_1(5, \mathbb{F}_3)`$ (order $`51{,}840`$), yielding the torsion-free bipartite quotient $`M_{640} = \operatorname{Syl}_3 \backslash O_1(5, \mathbb{F}_3)`$. At $`p = 5`$, constructive $`4`$-step Witt-frame orbit-stabilizer transitivity proves exact surjectivity $`W(\Gamma_{24}) \twoheadrightarrow O_1(5, \mathbb{F}_5)`$ of order $`650 \times 120 \times 30 \times 4 = 9{,}360{,}000`$ (Table (referenced section)) .

*Selected boundaryless orientable ideal $`24`$-cell hyperbolic $`4`$-manifolds in the binary and odd-prime congruence towers ($`0`$ boundary walls, $`0`$ self-loops, $`0`$ parallel edges) .*

\setlength{\tabcolsep}{4.3pt}

lrrrrrl@{}}

Manifold & Cells $`N`$ & Cusps $`c`$ & $`\operatorname{vol}/\pi^2`$ & $`r_{\mathrm{inj}}`$ & Gap & Structural role 

$`M_{64}`$ & $`64`$ & $`56`$ & $`256/3`$ & $`1`$ & $`2/3`$ & Minimal power-of-$`2`$ $`(\mathbb{Z}/2\mathbb{Z})^6`$ coloring 

$`M_{512}`$ & $`512`$ & $`448`$ & $`2048/3`$ & $`1`$ & - & Index-$`8`$ untwisting cover ($`M_{512} \to S^1`$) 

$`M_{640}`$ & $`640`$ & $`192`$ & $`2560/3`$ & $`1`$ & - & $`\operatorname{Syl}_3 \backslash O_1(5,\mathbb{F}_3)`$, cellular $`D^2 \times T^2`$ Dehn fill 

$`W_4`$ & $`2{,}048`$ & $`768`$ & $`8192/3`$ & $`1`$ & $`1/3`$ & Mod-$`4`$ congruence quotient 

$`M_{16384}`$ & $`16{,}384`$ & $`3{,}072`$ & $`65536/3`$ & $`1`$ & $`1/3`$ & Mod-$`4\sqrt{2}`$ nonabelian cover ($`\operatorname{diam} = 7`$) 

$`M_{65536}`$ & $`65{,}536`$ & - & $`262144/3`$ & $`2`$ & - & $`W_6/H_2`$, exact $`|B_2| = 481`$ embed, $`t_{\mathrm{dev}} \ge 6`$ 

$`M_{p=5}`$ & $`9{,}360{,}000`$ & $`224{,}640`$ & $`37440000/3`$ & $`\ge 2`$ & - & Constructive $`W(\Gamma_{24}) \twoheadrightarrow O_1(5,\mathbb{F}_5)`$ 

**Virtual $`S^1`$-fibration and Bestvina-Brady Morse links.** Because the three $`Q_8`$ coset banks of $`\Phi(D_4)`$ (mapped via the $`45^\circ`$ duality $`\phi`$ of Chapter (referenced section)) carry zero intra-bank edges ($`\mathbf{r} \cdot \mathbf{r}' \in \{0, \pm 2\}`$, never $`1`$) and $`32`$ edges between each pair of banks, $`\Gamma_{24}`$ has exact chromatic number $`\chi(\Gamma_{24}) = 3`$. This $`3`$-coloring bounds disjoint sheet packing (at most $`2`$ disjoint $`Q_3`$ sheets against $`16`$-sheet $`C_6`$ and $`8`$-sheet $`K_{2,2,2}`$ edge partitions) and enables Bestvina-Brady Morse slicing . Scanning all $`\binom{23}\{11\} = 1{,}352{,}078`$ balanced $`12/12`$ local states $`\sigma : \{0, \dots, 23\} \to \{0, 1\}`$ identifies $`10{,}464`$ acyclic states, exemplified by $`\sigma_{\mathrm{opt}}`$ in Table (referenced section), whose ascending and descending flag links collapse simplicially to $`12`$-vertex trees and certify $`H_2 = H_1 = 0`$ and $`H_0 \cong R`$ over *every* commutative ring $`R`$.

Globally, crossing a facet of bank color $`c \in \{0, 1, 2\}`$ flips the parity bit $`p_c`$ in $`W(\Gamma_{24}) \to D_\infty^3`$, cycling $`(p_0, p_1, p_2) \in (\mathbb{Z}/2\mathbb{Z})^3`$ through $`8`$ coset-parity twists. Exhaustive search proves that zero coset-balanced states keep all $`8`$ twists acyclic, and on $`M_{64}`$ the closed $`4`$-loop $`[0, 4, 8, 12]`$ flips coset parity. Extending (referenced equation) to the explicit $`9`$-bit odd coloring

$

c_{512}(a) \;=\; (2a + 1) + 64 \mathbf{1}_{\operatorname{color}(a)=1} + 128 \mathbf{1}_{a=0} + 256 \mathbf{1}_{a=4}
\;\in\; (\mathbb{Z}/2\mathbb{Z})^9

$

constructs the connected index-$`8`$ regular cover $`M_{512} \to M_{64}`$ whose entire fundamental group lies inside $`K_{\mathrm{untwist}} = \ker(\operatorname{q8Parity})`$. Every vertex of $`M_{512}`$ therefore inherits the untwisted balanced $`12/12`$ acyclic Morse link $`\sigma_{\mathrm{opt}}`$, and the closed loop $`[1, 3, 21, 23] \in \pi_1(M_{512})`$ advances height by $`+1`$, certifying a surjective global circle fibration $`\chi : \pi_1(M_{512}) \twoheadrightarrow \mathbb{Z}`$ ($`M_{512} \to S^1`$) .

*Combinatorial and $\mathbb{F*
_3$-homological invariants for the Bestvina-Brady Morse link $`\sigma_{\mathrm{opt}}`$ on $`M_{512}`$ and cellular $`D^2 \times T^2`$ Dehn filling on $`M_{640}`$ .}

\setlength{\tabcolsep}{4.6pt}

l>{\raggedright\arraybackslash}X@{}}

Structure & Exact combinatorial and homological invariants 

Morse state $`\sigma_{\mathrm{opt}}`$ & $`\{0, 1, 2, 4, 5, 6, 7, 9, 10, 12, 13, 16\}`$ ($`12/12`$ balanced, $`10{,}464`$ acyclic out of $`1{,}352{,}078`$) 

Flag links $`\operatorname{Lk}_\pm(\sigma_{\mathrm{opt}})`$ & $`f = (12, 26, 15, 0)`$, $`\chi = 1`$, simplicial collapse to $`12`$-vertex trees ($`H_2 = H_1 = 0`$, $`H_0 \cong R`$) 

Cusped $`M_{640}`$ complex & $`7{,}680`$ edges, $`15{,}360`$ squares, $`7{,}680`$ cubes, $`b(M_{640}) = (1, 106, 953, 208, 0)`$, $`576/576`$ cusp $`2`$-tori nontrivial 

$`D^2 \times T^2`$ filling cells & $`192`$ meridian $`2`$-disks $`D^2`$, $`384`$ Eilenberg-Zilber $`3`$-cells, $`192`$ $`4`$-cells across all $`192`$ cusps 

**Cellular $`D^2 \times T^2`$ Dehn filling on $`M_{640}`$.** Each ideal vertex of a cusped manifold $`M`$ terminates in a flat $`3`$-torus cross-section $`T^3`$. Starting from the cusped $`M_{640}`$ complex summarized in Table (referenced section), performing true cellular $`4`$-manifold $`D^2 \times T^2`$ Dehn filling attaches meridian $`2`$-disks, Eilenberg-Zilber $`3`$-cells, and $`4`$-cells along exact $`\mathbb{Z}`$-bases of all $`192`$ cusp lattices.

**Theorem (Cellular $`D^2 \times T^2`$ Dehn Filling).** 

Attaching cellular $`D^2 \times T^2`$ filling cells to $`M_{640}`$ over $`\mathbb{F}_3`$ preserves exact boundary nilpotency $`\partial_1\partial_2 = \partial_2\partial_3 = \partial_3\partial_4 = 0`$ and yields closed orientable $`4`$-manifold Poincar\'e-dual Betti vectors :

$

b'(\mathrm{coord0}) = (1,\; 57,\; 752,\; 57,\; 1),
 
b'(\mathrm{HNF}) = (1,\; 34,\; 706,\; 34,\; 1).

$

Both vectors obey closed orientable $`4`$-manifold Euler parity and the boundary cup-product kernel ceiling:

$

b'_2 + 2 \;=\; \chi(M') + 2 b'_1
  (\chi(M_{640}) = 640),
 
\dim \ker\bigl(H_2(T^3) \to H_2(D^2 \times T^2)\bigr) \;\le\; 2.

$

Consequently, capping one primitive slope kills at most two of the three coordinate $`2`$-tori per cusp, leaving all $`192/192`$ central $`\{0\} \times T^2`$ tori alive in $`H_2(M', \mathbb{F}_3)`$.

Theorem (referenced section) separates true $`4`$-manifold Dehn filling from non-manifold interior-homology quotients: simply appending cellular $`3`$-cells to kill all three $`2`$-tori per cusp produces valid chain complexes (with $`H_2^{\mathrm{int}}`$ dimension $`466`$ for the full $`\mathbb{Z}`$-basis or $`576`$ for coordinate slices) that are not $`4`$-manifolds and whose capping check weights grow quadratically as $`O(p^2)`$ on deeper congruence covers $`M_p`$. Likewise, every finite cover obeys quantum Poincar\'e recurrence ($`\Vert U^t \psi_0 - \psi_0\Vert < \varepsilon`$ for finite $`t`$) and the bipartite return floor $`\ge 2/N`$, faithfully mimicking infinite $`\{3,4,3,4\}`$ strictly up to its wraparound horizon.

> **Scope (Formal Verification Scope and Open Walls):** {\raggedright Commutation-graph invariants (Theorem (referenced section)), Busemann and Depth-$`1`$-$`4`$ Nagnibeda ceilings paired with the $`913/80`$ CF Markov witness (Theorems (referenced section)-(referenced section)), universal degree-$`6`$ Taylor/Bernstein exclusions (Theorem (referenced section)), finite-bracket non-deducibility (Proposition (referenced section)), $`M_{64}`$ invariants (Theorem (referenced section)), the $`M_{512} \to S^1`$ untwisting cover and $`12/12`$ Morse acyclicity, $`r_{\mathrm{inj}} = 2`$ separation, and $`\mathbb{F}_3`$ cellular filling nilpotency are formally proved in Lean 4.35.0 . Depth-$`5`$-$`7`$ and $`\mathcal{S}_6 \times \mathrm{CF}_4`$ exact rational certificates, $`O_1(5, \mathbb{F}_5)`$ Witt-frame surjectivity, and $`M_{640}`$ sparse $`\mathbb{F}_3`$ elimination run in the companion code. Two questions remain open: whether $`\rho(\{3,4,3,4\})`$ is algebraic (Open Problem (referenced section)), and whether constant-curvature $`-1`$ metric pinching (beyond Anderson Einstein metrics) or polynomial $`2`$-systole scaling holds on ideal $`24`$-cell towers.\par}

Part II has locked down the fixed geometric arena: a unique four-dimensional hyperbolic honeycomb of $`24`$-cell docks with fourth-order isotropy, exact $`\mathbb{Z}[\sqrt{2}]`$ transport, exponential expansion ($`N_D \ge 18^D`$), a five-digit certified spectral gap ($`\lambda_{\mathrm{gap}} > 0.5232`$), and wall-free manifold containers. Part III turns this mesh into a deterministic reversible quantum automaton over $`\mathbb{Z}[\zeta_9][1/6]`$.

---

# Part: Cyclotomic Dynamics

Part II built the static stage: a fixed, infinite four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ of regular $`24`$-cell docks whose exponential shells ($`N_D \ge 18^D`$) and spectral gap ($`\lambda_{\mathrm{gap}} > 1/2`$) separate it sharply from every flat lattice. Part III turns that rigid geometry into a reversible quantum universe governed by one exact local rule with zero floating-point drift, zero random numbers, and zero stored history.

Chapter (referenced section) constructs the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ where the prime $`2`$ stays inert, defines the signed ternary $`2`$-role and $`9`$-role Fock spaces, specifies all six local unitary gates in the palindromic eight-layer beat $`U`$, and proves exact unitarity, memoryless reversal, order-$`576`$ $`W(F_4)^+`$ covariance, exact $`\mathcal{T}/\mathcal{CP}/\mathcal{CPT}`$, the sharp $`k^* = 4`$ chirality onset, and the strict separation $`0_D \subsetneq 0_V`$. Chapter (referenced section) solves single-line scattering through Yang's rational $`R`$-matrix and the mixed-tone braid defect, proves the hyperbolic convexity and Pell-Chebyshev compacton no-go theorem across all particle counts and periods, derives exact infinite-support Eisenstein bound states along single geodesic lines, and proves Birman-Schwinger excision dissolving flat-$`D_4`$ pair poles into hyperbolic Feshbach resonances. Chapter (referenced section) proves three formal walls on unmodified $`0`$-link bare $`U`$ (line-parity superselection, transverse dipole blindness, and the odd-dimension spin-$`1/2`$ obstruction), builds minimal Gauss-covariant link controls alongside prototypes $`U_*`$ and $`U_*^{3\times 2}`$, and frames the open link-field architectural fork.

---

## Cyclotomic Dynamics

Part II fixed the static hyperbolic arena of $`\{3,4,3,4\}`$, and Chapter (referenced section) previewed how a single reversible beat advances amplitudes across that honeycomb in pure integer arithmetic. Turning that preview into a full microscopic dynamics requires meeting four strict constraints simultaneously : exact unitarity without floating-point drift, memoryless reversal from the present state alone, full proper-rotation covariance under $`W(F_4)^+`$, and a local $`\mathcal{C}`$-asymmetry separating $`+1`$ from $`-1`$ inside globally $`\mathcal{CP}`$-balanced states. This chapter constructs the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$, the signed ternary Fock space, and the palindromic eight-layer beat $`U`$ that meet all four conditions without free parameters.

> **Intuition (Exact Reversibility Without Rounding or History Logs):** Every $`24`$-cell dock acts as a four-dimensional junction of $`12`$ straight through-corridors. Rather than evolving with floating-point decimals or random draws, every amplitude is an exact fraction built from integer multiples of a $`20^\circ`$ unit-circle turn. Seven local gates act inside each dock in a mirror-symmetric order, and an eighth step streams every excitation straight through its doorway. Because reversing directions and conjugating phases turns the palindrome into its exact inverse, backward evolution uses only the present state and zero stored history.

### Cyclotomic Amplitudes

Ninth roots of unity supply the minimal exact clock arithmetic shared by every microscopic gate. A three-tone universe starts with a $`120^\circ`$ ternary clock ($`\omega = e^{2\pi i/3}`$), and combining two steps of that clock adds $`60^\circ`$ equilateral turns ($`\zeta_6 = 1 + \omega`$). Splitting that $`60^\circ`$ wedge into three equal $`20^\circ`$ ticks introduces $`\zeta_{18} = -\zeta_9^5`$, the exact rotation angle needed to couple all $`12`$ straight corridors isotropically inside one $`24`$-cell dock while closing every ternary Clifford gate without decimals.

Floating-point rounding breaks unitarity and ruins exact reversal over long runs. Every bare-$`U`$ amplitude therefore lives inside an exact star-commutative ring constructed in three algebraic steps from $`\mathbb{Z}`$. Adjoining a primitive cube root of unity $`\omega`$ ($`\omega^2 + \omega + 1 = 0`$) gives the Eisenstein integers $`\mathbb{Z}[\omega]`$, with exact conjugation $`\overline{a + b\omega} = (a - b) - b\omega`$ and integer squared modulus $`|a + b\omega|^2 = a^2 - ab + b^2`$. Adjoining a primitive ninth root $`\zeta_9`$ yields $`\mathbb{Z}[\zeta_9] = \mathbb{Z}[x]/(\Phi_9(x))`$ with minimal polynomial and embedded roots

$

\Phi_9(\zeta_9) = \zeta_9^6 + \zeta_9^3 + 1 = 0,
 
\omega = \zeta_9^3,
 
\zeta_6 = 1 + \omega,
 
\zeta_{18} = -\zeta_9^5
 
(\zeta_{18}^9 = -1).

$

Because $`\zeta_9^6 = -\zeta_9^3 - 1`$, every element of $`\mathbb{Z}[\zeta_9]`$ is uniquely a six-integer tuple $`(a_0,\dots,a_5)`$ standing for $`\sum_{m=0}^{5} a_m \zeta_9^m`$, with exact integer conjugation $`\overline{\zeta_9^k} = \zeta_9^{-k}`$. Inverting $`6 = 2 \cdot 3`$ produces the *localized cyclotomic ring* $`\mathbb{Z}[\zeta_9][1/6]`$ of exact fractions $`x / 6^e`$ (reduced denominators $`2^a 3^b`$), strictly a localization of $`\mathbb{Z}[\zeta_9]`$ because $`1/6`$ carries nontrivial denominator. Neither $`\pi`$ nor $`e`$ enters the discrete rule or its formal proofs: fast $`64`$-bit Rust engines run large sweeps, while exact arbitrary-precision cyclotomic arithmetic in the companion verifier and the Lean 4.35.0 formalization certify zero-rounding algebra .

Every factor of $`\mathbb{Z}[\zeta_9][1/6]`$ is forced by a microscopic gate: ternary phases require $`\omega`$, antipodal line splitting requires denominator $`2`$, isotropic $`12`$-line pair mixing introduces denominator $`12 = 4 \cdot 3`$ and $`\zeta_{18} = -\zeta_9^5`$, and the same minimal ring closes the $`648`$-element single-qutrit Clifford group $`\Sigma(648) \subset \mathrm{SU}(3)`$. The ring also enforces a sharp number-theoretic exclusion with the same elementary structure as the irrationality of $`\sqrt{2}`$. In the classic proof that $`\sqrt{2}`$ is irrational, clearing denominators in $`(p/q)^2 = 2`$ gives $`p^2 = 2q^2`$, where the prime $`2`$ appears an even number of times on the left and an odd number of times on the right. Because the prime $`2`$ refuses to split into smaller factors inside $`\mathbb{Z}[\zeta_9]`$, the exact same odd-versus-even mismatch bans any single amplitude of probability weight $`1/2`$.

**Theorem (Inert Prime Two and Absence of Half-Weight Amplitudes).** 

In $`\mathbb{Z}[\zeta_9]`$, the rational prime $`2`$ is completely inert: the principal ideal $`(2)`$ is prime with residue field $`\mathbb{Z}[\zeta_9]/(2) \cong \mathbb{F}_{64}`$. Consequently, no element $`\alpha \in \mathbb{Z}[\zeta_9][1/6]`$ (nor any element of $`\mathbb{Q}(\zeta_9)`$) satisfies $`|\alpha|^2 = 1/2`$.

**Proof.** 
The powers $`2^1, \dots, 2^6`$ reduce modulo $`9`$ to $`2, 4, 8, 7, 5, 1`$, so $`\operatorname{ord}_9(2) = 6 = \varphi(9)`$. Equivalently, $`\Phi_9(x) = x^6 + x^3 + 1`$ has no roots in $`\mathbb{F}_2`$, no factor $`x^2 + x + 1`$, and no cubic factor over $`\mathbb{F}_2`$, making $`(2)`$ a prime ideal of $`\mathbb{Z}[\zeta_9]`$ fixed by complex conjugation. If $`\alpha = x / (2^a 3^b) \in \mathbb{Z}[\zeta_9][1/6]`$ obeyed $`\alpha\overline{\alpha} = 1/2`$, clearing denominators would give $`2 x \overline{x} = 2^{2a} 3^{2b}`$ in $`\mathbb{Z}[\zeta_9]`$. Because $`v_{(2)}(\overline{x}) = v_{(2)}(x)`$, the left-hand side carries odd $`(2)`$-adic valuation $`1 + 2 v_{(2)}(x)`$ while the right-hand side carries even valuation $`2a`$, a contradiction. Clearing any integer denominator extends the same parity contradiction to $`\mathbb{Q}(\zeta_9)`$.

Because $`2`$ stays inert, the familiar binary Hadamard weight $`1/2`$ cannot occur for a single amplitude in $`\mathbb{Z}[\zeta_9][1/6]`$, forcing the native single-line coins to carry rational weights $`(3/4, 1/4)`$ and $`(1/4, 3/4)`$. By contrast, the prime $`3`$ ramifies totally as $`(3) = (1 - \zeta_9)^6`$ and $`\sqrt{-3} = 1 + 2\omega \in \mathbb{Z}[\zeta_9]`$, so $`|(\omega - \omega^2)/3|^2 = 1/3`$ lies in $`\mathbb{Z}[\zeta_9][1/6]`$ and closes $`\Sigma(648)`$.

### Ternary Fock Space

Each dock $`d`$ on the fixed infinite honeycomb $`\{3,4,3,4\}`$ carries $`24`$ directional slots indexed by $`\Phi(D_4)`$ and paired into $`12`$ straight antipodal lines $`\ell \in \{0, \dots, 11\}`$. Each slot holds a signed ternary tone $`\tau \in \{-1, 0, +1\}`$, the smallest signed alphabet with a neutral center $`0`$ and exact charge conjugation $`\mathcal{C}: \tau \mapsto -\tau`$. Strict single occupancy applies on every slot: empty slots hold $`\tau = 0`$, while each occupied slot holds $`\tau \in \{-1, +1\}`$ paired with a conserved internal role label $`j`$ ($`j \in \{0, 1\}`$ in the minimal $`2`$-role Fock kernel, or $`j \in \{0, \dots, 8\} \cong \mathbb{Z}_3^2`$ in the full $`9`$-role scattering register).

A basis configuration $`c \in \Omega_{\mathrm{cfg}}`$ is a canonical finite map from active docks $`g \in W(\Gamma_{24}) \subset O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ to non-empty $`24`$-slot dock states, with every unlisted dock at $`\tau = 0`$. The empty map is the *neutral quiescent mesh state* $`|V_1\rangle`$. The finite-support Fock space $`\mathcal{H}_{\mathrm{Fock}}`$ consists of all finite sums $`|\psi\rangle = \sum_{c \in \Omega_{\mathrm{cfg}}} \alpha_c |c\rangle`$ ($`\alpha_c \in \mathbb{Z}[\zeta_9][1/6]`$) under the exact inner product $`\langle \phi | \psi \rangle = \sum_c \overline{\beta_c} \alpha_c`$.

**Proposition (Isometric Two-to-Nine Role Embedding).** 

Mapping $`(\mathrm{false}, \mathrm{true}) \mapsto (0, 1) \in \{0, \dots, 8\}`$ on every occupied slot defines an injective isometry $`\mathrm{embed}_{2\to 9}: \mathcal{H}_{\mathrm{Fock}}^{(2)} \hookrightarrow \mathcal{H}_{\mathrm{Fock}}^{(9)}`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ preserving $`|V_1\rangle`$ and charge $`Q`$ and commuting identically with $`\mathcal{C}, R, \mathcal{P}, \mathcal{CP}, S`$, and the full eight-layer beat $`U`$.

**Proof.** 
Every gate in $`U`$ preserves local role multisets and tests roles strictly by equality ($`j_a = j_b`$ versus $`j_a \neq j_b`$). Restricting roles to $`\{0, 1\}`$ therefore closes identically under every layer while preserving supports and inner products, as formally certified in Lean 4.35.0 .

Two exact additive invariants partition $`\Omega_{\mathrm{cfg}}`$: net signed electric charge $`Q`$ and unsigned activity $`N_{\mathrm{occ}}`$, defining the charge-neutral sector $`0_V = \{c : Q(c) = 0\}`$ and the quiescent sector $`0_D = \{c : N_{\mathrm{occ}}(c) = 0\}`$:

$

Q(c) = N_+(c) - N_-(c) = \sum_{(d, s)} \tau_{d, s},
 
N_{\mathrm{occ}}(c) = N_+(c) + N_-(c) = \sum_{(d, s)} \tau_{d, s}^2.

$

**Proposition (Strict Separation $`0_D \subsetneq 0_V`$).** 

A configuration obeys $`N_{\mathrm{occ}}(c) = 0`$ if and only if $`c = |V_1\rangle`$. Hence $`0_D = \{|V_1\rangle\} \subsetneq 0_V`$: every integer $`k \ge 1`$ admits balanced configurations with $`Q = 0`$ ($`0_V`$) and $`N_{\mathrm{occ}} = 2k > 0`$ ($`\neq 0_D`$).

**Proof.** 
Each term $`\tau_{d, s}^2`$ lies in $`\{0, 1\}`$, so the sum vanishes if and only if every slot holds $`\tau = 0`$. Pairing $`k`$ positive tones with $`k`$ negative tones cancels $`Q`$ while yielding $`N_{\mathrm{occ}} = 2k`$ .

Because $`U`$ conserves electric charge $`Q`$ strictly, a neutral system in $`0_V`$ always carries equal numbers of $`+1`$ and $`-1`$ tones. Subject valence therefore cannot be the conserved net count $`Q`$. Distinguishing $`+1`$ from $`-1`$ locally inside $`0_V`$ requires a $`\mathcal{C}`$-odd, charge-neutral reading coupled to a $`\mathcal{C}`$-odd, $`\mathcal{CP}`$-even local phase, which enters at occupation scale $`k^* = 4`$.

### Local Unitary Gates

Negative controls sort local dock interactions cleanly by occupation scale $`k`$. Mixing lone excitations ($`k = 1`$) across lines drains bound line states, so Scale $`1`$ acts purely along each antipodal corridor. Cross-line mixing activates at Scale $`2`$ solely on identical-tone, identical-role pairs, while four-dimensional reflection geometry delays chirality to Scale $`4`$ ($`k^* = 4`$). Six distinct exact unitary operators over $`\mathbb{Z}[\zeta_9][1/6]`$ generate the entire beat (Table (referenced section)).

**1. Scale-4 chiral phase $`\Phi_{\mathrm{odd}}`$.**
On any dock $`d`$ holding $`k \ge 4`$ excitations $`\{(s_i, \tau_i)\}_{i=1}^{k}`$, encode each slot-tone pair as $`c_i = 2 s_i + \mathbf{1}_{\tau_i < 0} \in \{0, \dots, 47\}`$. The order-$`2{,}304`$ group $`G = W(F_4) \times \mathbb{Z}_2^{\mathcal{C}}`$ acts by $`(g, \varepsilon) \cdot (s, \tau) = (g(s), \varepsilon \tau)`$ with chiral sign $`\eta(g, \varepsilon) = \varepsilon \det g`$. For each unordered $`4`$-tuple $`q = \{c_{i_1}, c_{i_2}, c_{i_3}, c_{i_4}\}`$ with lexicographically minimal orbit representative $`q_{\min}`$, set $`\epsilon_{\mathrm{ch}}(q) \in \{-1, 0, +1\}`$ to the unique sign $`\eta(g, \varepsilon)`$ over all maps sending $`q \mapsto q_{\min}`$ if all agree (chiral orbit), and $`0`$ if both signs occur (achiral orbit). Using dock orientation parity $`\sigma(d) = \det(\mathrm{frame}(d)) \in \{+1, -1\}`$, the diagonal unitary $`\Phi_{\mathrm{odd}}`$ acts by

$

\chi_{\mathrm{odd}}(d) = \sum_{1 \le i_1 < i_2 < i_3 < i_4 \le k} \epsilon_{\mathrm{ch}}\bigl(\{c_{i_1}, c_{i_2}, c_{i_3}, c_{i_4}\}\bigr),
 
\Phi_{\mathrm{odd}} |c\rangle = \zeta_6^{\sum_d \sigma(d) \chi_{\mathrm{odd}}(d)} |c\rangle.

$

**2. Antipodal half-coin $C_{1/2** $.}
On every singly occupied line $`\ell`$, the half-coin $`C_{1/2}`$ mixes opposite slots $`(+\mathbf{r}_\ell, -\mathbf{r}_\ell)`$ while preserving tone and role, squaring to the full coin $`C`$:

$

C_{1/2} = \frac{1}{2}\begin{pmatrix} 2 + \omega & -\omega 
 -\omega & 2 + \omega \end{pmatrix},
 
C = C_{1/2}^2 = \frac{1}{2}\begin{pmatrix} 1 + \omega & 1 - \omega 
 1 - \omega & 1 + \omega \end{pmatrix}.

$

Dephasing amplitudes ($`P_{ab} = |U_{ab}|^2`$, doubly stochastic for any unitary over $`\mathbb{Z}[\zeta_9][1/6]`$ in the formal proofs) gives keep/flip weights $`(3/4, 1/4)`$ for $`C_{1/2}`$ and $`(1/4, 3/4)`$ for $`C = C_{1/2}^2`$. On every doubly occupied full line, $`C_{1/2}`$ leaves occupations and roles unchanged and imparts the exact determinant phase $`\det C_{1/2} = (4 + 4\omega)/4 = 1 + \omega = \zeta_6`$ (so $`\det C = \zeta_6^2 = \omega`$), maintaining strict single occupancy per slot.

**3. Opposite-sign bounce $`K`$.** 
On every full line carrying opposite tones ($`\tau_a \neq \tau_b`$), $`K`$ swaps the two antipodal slots carrying roles alongside tones and multiplies the configuration by $`(-1)^{m_{\mathrm{opp}}}`$, where $`m_{\mathrm{opp}}`$ counts opposite-sign full lines across all docks ($`K^\dagger = K`$, $`K^2 = I`$).

**4. Isotropic $`12`$-line pair mixer $`M_{\mathrm{pair}}(\zeta_{18})`$.**
On any dock holding *solely* one identical-tone, identical-role full-line pair (all $`22`$ other slots empty), $`M_{\mathrm{pair}}(\zeta_{18})`$ scatters the pair across all $`12`$ lines by

$

M_{\mathrm{pair}}(u) = I_{12} + \frac{u - 1}{12} J_{12},
 
u = \zeta_{18} = -\zeta_9^5,

$

keeping amplitude $`(11 + \zeta_{18})/12`$ on the incoming line and hopping $`(\zeta_{18} - 1)/12`$ to each of the $`11`$ partner lines. On every other dock configuration ($`k = 0, 1`$, distinct-role or opposite-tone pairs, and all $`k \ge 3`$ docks), $`M_{\mathrm{pair}}(\zeta_{18})`$ acts as the exact identity.

**5. Like-sign role meeting $`M_{\mathrm{meet}}`$.**
On every like-sign full line ($`\tau_a = \tau_b`$), $`M_{\mathrm{meet}}`$ imparts scalar phase $`\omega`$ on all $`9`$ equal-role pairs and mixes the $`\binom{9}\{2\} = 36`$ unordered distinct-role pairs $`(j_a, j_b) \leftrightarrow (j_b, j_a)`$ by

$

M_{\mathrm{meet}}^{\mathrm{diff}} = \frac{1}{2}\begin{pmatrix} 1 + \omega & \omega - 1 
 \omega - 1 & 1 + \omega \end{pmatrix}
 
\bigl((M_{\mathrm{meet}}^{\mathrm{diff}})^3 = +I_2\bigr),

$

keeping roles with weight $`1/4`$ and swapping roles with weight $`3/4`$.

**6. Exact hyperbolic stream $`S`$.** 
The stream shifts every occupied slot across its shared octahedral facet without rotating its slot index: $`S(d, s) = (\mathrm{step}(d, s), s)`$ via $`\mathrm{frame}(\mathrm{step}(d, s)) = \mathrm{frame}(d) k_s \in O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ ($`\det k_s = -1`$, $`k_s k_{\bar{s}} = I_5`$), giving a strict one-hop-per-beat bijection with inverse $`S^{-1}(d, s) = (\mathrm{step}(d, \bar{s}), s)`$.

*The eight palindromic layers of one reversible beat $`U`$ (Equation (referenced equation)) in execution order from right to left, built from six distinct unitary operators over $\mathbb{Z*
[\zeta_9][1/6]$.}

p{0.62cm}>{\raggedright\arraybackslash}p{1.95cm}>{\raggedright\arraybackslash}p{2.35cm}>{\raggedright\arraybackslash}X@{}}

Step & Operator & Active scale & Exact action in $`\mathbb{Z}[\zeta_9][1/6]`$ and invariance note 

1 & $`\Phi_{\mathrm{odd}}`$ & Scale 4 ($`k \ge 4`$) & Multiply each dock by $`\zeta_6^{\sigma(d)\chi_{\mathrm{odd}}(d)}`$ via Equation (referenced equation). 

2 & $`C_{1/2}`$ & Scale 1 (det on $`2`$) & Split lone lines via Equation (referenced equation) ($`3/4`$ keep, $`1/4`$ flip), phase $`\zeta_6`$ on full lines. 

3 & $`K`$ & Scale 2 (opp-sign) & Swap opposite slots carrying roles on $`\tau_a \neq \tau_b`$ full lines with factor $`(-1)^{m_{\mathrm{opp}}}`$. 

4 & $`M_{\mathrm{pair}}(\zeta_{18})`$ & Scale 2 (sole pair) & Scatter sole identical-tone, identical-role pair across $`12`$ lines via Equation (referenced equation). 

5 & $`M_{\mathrm{meet}}`$ & Scale 2 (like-sign) & Phase $`\omega`$ on equal roles ($`9`$ pairs), mix distinct roles ($`36`$ pairs) via Equation (referenced equation). 

6 & $`C_{1/2}`$ & Scale 1 (det on $`2`$) & Second half-coin completes symmetric splitting ($`C_{1/2}^2 = C`$ on lone lines). 

7 & $`\Phi_{\mathrm{odd}}`$ & Scale 4 ($`k \ge 4`$) & Second chiral phase restores palindromic $`\mathcal{T}`$ and $`\mathcal{CPT}`$ symmetry. 

8 & $`S`$ & All occupied & Exact $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ facet shift $`(d, s) \mapsto (\mathrm{step}(d, s), s)`$. 

### Palindromic Beat

Composing the mirror-symmetric local block $`L`$ with the stream $`S`$ gives the palindromic eight-layer beat $`U`$ and its exact memoryless adjoint $`U^\dagger`$ (Figure (referenced section)):

$
\begin{aligned}

U &= S \circ \underbrace{\Phi_{\mathrm{odd}} \circ C_{1/2} \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ C_{1/2} \circ \Phi_{\mathrm{odd}}}_{L},  

U^\dagger &= \Phi_{\mathrm{odd}}^\dagger \circ C_{1/2}^\dagger \circ K \circ M_{\mathrm{pair}}(\overline{\zeta}_{18}) \circ M_{\mathrm{meet}}^\dagger \circ C_{1/2}^\dagger \circ \Phi_{\mathrm{odd}}^\dagger \circ S^{-1}. 

\end{aligned}
$

*Palindromic eight-layer reversible beat $`U`$ (Equation (referenced equation)) in execution order from left to right. Because $`K`$, $M_{\mathrm{pair*
}(\zeta_{18})$, and $`M_{\mathrm{meet}}`$ form one shaded commuting center, mirroring $`C_{1/2}`$ and $`\Phi_{\mathrm{odd}}`$ symmetrically makes the local block palindromic, while the stream $`S`$ reverses cleanly through the involution $`S R S = R`$ (Equation (referenced equation)) so flipping slot directions swaps forward and backward hops without history logs.}

The three Scale-2 operators commute identically on the full Fock space, keeping the local block $`L`$ palindromic regardless of their internal order.

**Theorem (Scale-2 Commutation and All-Time Unitarity).** 

On both the $`2`$-role and $`9`$-role infinite-honeycomb Fock spaces over $`\mathbb{Z}[\zeta_9][1/6]`$, the beat $`U`$ satisfies four exact laws.

- The three Scale-2 operators commute pairwise: $`[K, M_{\mathrm{pair}}(\zeta_{18})] = [K, M_{\mathrm{meet}}] = [M_{\mathrm{pair}}(\zeta_{18}), M_{\mathrm{meet}}] = 0`$.
- The neutral quiescent mesh state is stationary: $`U |V_1\rangle = |V_1\rangle`$ and $`U^\dagger |V_1\rangle = |V_1\rangle`$.
- Every iterate $`U^t`$ ($`t \in \mathbb{N}`$) preserves finite support and the $`\mathbb{Z}[\zeta_9][1/6]`$-valued inner product, obeying $`(U^\dagger)^t U^t = U^t (U^\dagger)^t = I`$ with zero rounding error.
- Every iterate $`U^t`$ conserves total signed charge $`Q`$, total unsigned activity $`N_{\mathrm{occ}}`$, and all $`18`$ individual per-$`(\mathrm{tone}, \mathrm{role})`$ particle counts.

**Proof.** 
For (1), $`K`$ acts solely on opposite-sign full lines while $`M_{\mathrm{meet}}`$ and $`M_{\mathrm{pair}}(\zeta_{18})`$ act solely on like-sign full lines, so $`K`$ commutes with both. On any dock triggering $`M_{\mathrm{pair}}(\zeta_{18})`$, every destination line carries the same identical-role pair and receives the identical scalar phase $`\omega`$ from $`M_{\mathrm{meet}}`$, so $`[M_{\mathrm{pair}}(\zeta_{18}), M_{\mathrm{meet}}] = 0`$. For (2), all local layers fix empty docks and $`S`$ fixes the empty map. For (3) and (4), each local gate lifts from a site-commuting unitary family preserving local species multisets in Lean 4.35.0, and composing with the bijection $`S`$ closes by induction on $`t`$ .

Four basic cases illustrate the beat immediately. A lone excitation ($`k = 1`$) skips $`\Phi_{\mathrm{odd}}`$ and Scale 2, collects $`C_{1/2}^2 = C`$ ($`1/4`$ keep, $`3/4`$ flip), and streams along its straight line. A sole identical pair ($`k = 2`$) collects $`\zeta_6 \omega \zeta_6 = \omega^2`$, scatters isotropically across all $`12`$ lines via $`M_{\mathrm{pair}}(\zeta_{18})`$, and streams to all $`24`$ neighbors. A distinct-role like-sign pair skips $`M_{\mathrm{pair}}`$, collects $`\zeta_6^2 = \omega`$, mixes roles by $`M_{\mathrm{meet}}^{\mathrm{diff}}`$, and stays collinear. An opposite-tone pair bounces by $`K`$ with net phase $`-\omega`$ while carrying roles across its line.

### Discrete Symmetries

Because $`[\Phi_{\mathrm{odd}}, C_{1/2}] \neq 0`$, mirroring both $`\Phi_{\mathrm{odd}}`$ and $`C_{1/2}`$ around the commuting Scale-2 center is required for time-reversal symmetry. Let $`R`$ reverse every slot $`s \mapsto \bar{s}`$ on every dock, let $`\mathcal{K}_{\mathrm{conj}}`$ conjugate amplitudes in $`\mathbb{Z}[\zeta_9][1/6]`$, and define antiunitary motion reversal $`\mathcal{T} = \mathcal{K}_{\mathrm{conj}} \circ S \circ R`$ (obeying $`S R S = R`$ and $`\mathcal{T}^2 = I`$). Let $`\mathcal{P}`$ be mirror reflection through an improper hyperplane of $`W(F_4)^-`$ conjugated across the honeycomb frames.

**Theorem (Exact Reversal and Discrete Symmetries).** 

The palindromic beat $`U`$ obeys exact motion reversal, $`\mathcal{CP}`$ and $`\mathcal{CPT}`$ invariance, and full order-$`576`$ proper-rotation covariance:

$
\begin{aligned}

\mathcal{T} U \mathcal{T}^{-1} &= U^\dagger, &
\mathcal{CP}  U  (\mathcal{CP})^{-1} &= U,  

(\mathcal{CPT})  U  (\mathcal{CPT})^{-1} &= U^\dagger, &
g U g^{-1} &= U   (\forall  g \in W(F_4)^+). 

\end{aligned}
$

**Proof.** 
Every local operator $`L_a`$ commutes with $`R`$ (since $`R`$ acts as $`-I_4 \in W(F_4)^+`$ with $`\det(-I_4) = +1`$) and is complex symmetric ($`L_a^\top = L_a`$), so $`\mathcal{K}_{\mathrm{conj}} R L_a R \mathcal{K}_{\mathrm{conj}} = L_a^\dagger`$. By Theorem (referenced section)(1), conjugating the palindromic local block $`L`$ yields $`L^\dagger`$, and combining with $`S R = R S^{-1}`$ gives $`\mathcal{T} U \mathcal{T}^{-1} = \mathcal{K}_{\mathrm{conj}} S R (S L) R S^{-1} \mathcal{K}_{\mathrm{conj}} = L^\dagger S^{-1} = U^\dagger`$. Under $`\mathcal{CP}`$, $`\eta(g, \varepsilon) = (-1)(-1) = +1`$ fixes $`\chi_{\mathrm{odd}}`$ while all other layers are separately $`\mathcal{C}`$- and $`\mathcal{P}`$-even. Every proper rotation $`g \in W(F_4)^+`$ preserves antipodal lines, $`J_{12}`$, and $`\chi_{\mathrm{odd}}`$, as formally certified in Lean 4.35.0 .

Equation (referenced equation) makes memoryless reversal concrete: running backward $`t`$ beats from $`|\psi(t)\rangle`$ applies $`\mathcal{T}`$ once, runs $`U^t`$ forward, and applies $`\mathcal{T}`$ again. Separately, every gate except $`\Phi_{\mathrm{odd}}`$ preserves $`\mathcal{C}`$ and $`\mathcal{P}`$ individually, while four-dimensional reflection geometry delays individual $`\mathcal{C}`$ and $`\mathcal{P}`$ breaking until four excitations occupy one dock.

> **Intuition (Why Handedness Starts at Four Arrows in Four Dimensions):** Start in ordinary three-dimensional space. Any two arrows anchored at the origin lie inside one flat sheet, so reflecting across that mirror plane leaves both arrows fixed and makes every two-arrow shape achiral. Left-versus-right handedness first appears when a third arrow pokes out of the plane. Step up to the four-dimensional $`24`$-cell dock, and any three arrows still fit inside a single three-dimensional mirror hyperplane that holds all three motionless. Only once a fourth arrow ($`k^* = 4`$) breaks out of every mirror hyperplane can a dock distinguish left from right.

**Theorem (Sharp $`k^* = 4`$ Chirality Threshold).** 

Under $`G = W(F_4) \times \mathbb{Z}_2^{\mathcal{C}}`$ (order $`2{,}304`$) on one $`24`$-cell dock, chirality turns on sharply at four excitations.

- For every occupation $`k \in \{1, 2, 3\}`$ and every root triple $`(a, b, c)`$, an explicit improper reflection $`g \in W(F_4)^-`$ ($`\det g = -1`$) fixes $`a, b, c`$ pointwise. Exhaustive orbit counts are $`1`$, $`8`$, and $`29`$ with $`0`$ chiral orbits, forcing $`\chi_{\mathrm{odd}} \equiv 0`$ on all $`k \le 3`$ docks.
- At $`k^* = 4`$, chiral $`4`$-tuples occur in both mixed-tone and all-like-tone sectors (for example all-$`+1`$ slots $`[0, 1, 4, 16]`$ and $`[1, 3, 4, 10]`$), giving $`\chi_{\mathrm{odd}}(d) \neq 0`$ and breaking $`\mathcal{C}`$ and $`\mathcal{P}`$ individually while conserving $`\mathcal{CP}`$ and $`W(F_4)^+`$.

**Proof.** 
Any three $`D_4`$ roots span at most a $`3`$-plane in $`\mathbb{R}^4`$, and an exhaustive Lean 4.35.0 check over all $`24^3`$ triples finds one of the $`24`$ root-hyperplane reflections of $`F_4`$ inside $`W(F_4)^-`$ fixing each triple with chiral sign $`\eta(g, +1) = -1`$. At $`k = 4`$, asymmetric four-root sets have no stabilizing improper reflection, producing $`\epsilon_{\mathrm{ch}}(q) = \pm 1`$ .

*Cyclotomic generators and chirality threshold. Panel (a) locates $\zeta_{18*
, \zeta_9, \zeta_6, \omega$ inside $`\mathbb{Z}[\zeta_9][1/6]`$, where inert prime $`2`$ forbids $`|\alpha|^2 = 1/2`$. Panel (b) contrasts $`k \le 3`$ achirality against the sharp $`k^* = 4`$ onset where $`\Phi_{\mathrm{odd}}`$ breaks $`\mathcal{C}`$ and $`\mathcal{P}`$ while preserving $`\mathcal{CP}`$.}

Figure (referenced section) summarizes the cyclotomic wheel alongside the $`k^* = 4`$ chirality threshold. One subtle interference requirement governs observable $`\mathcal{C}`$-asymmetry. If every branch in a local superposition shares the same value of $`\chi_{\mathrm{odd}}`$, the factor $`\zeta_6^{\sigma(d)\chi_{\mathrm{odd}}(d)}`$ pulls out as an unobservable global phase and yields zero charge-conjugation bias. Measurable local $`\mathcal{C}`$-asymmetry emerges strictly from coherent interference between branches with *distinct* values of $`\chi_{\mathrm{odd}}`$ (for instance across the post-coin branches of a chiral four-slot cluster at $`k = 4`$), which produces a nonzero local $`\mathcal{C}`$-odd neighbor charge difference inside globally neutral $`0_V`$ states while keeping total $`\mathcal{CP}`$ exact. On the bipartite honeycomb $`\{3,4,3,4\}`$, swapping the two orientation sublattices $`\sigma(d) = \pm 1`$ flips the exponent $`\sigma(d)\chi_{\mathrm{odd}}(d)`$ uniformly and maps each parity-broken sublattice onto its mirror-conjugate twin.

Finally, the full $`9`$-role Fock register ($`j \in \{0, \dots, 8\}`$) goes far beyond bookkeeping convenience. While Proposition (referenced section) embeds the $`2`$-role kernel isometrically inside it, nine distinct roles allow up to nine same-tone excitations to travel along a single straight geodesic line with $`M_{\mathrm{pair}}(\zeta_{18}) = I`$, and on two three-spin decoherence-free qubits the adjacent $`M_{\mathrm{meet}}`$ exchange generators close the full $`80`$-dimensional Lie algebra $`\mathfrak{su}(9)`$ (analyzed in Part V). Moreover, the four-dimensional bulk cannot be collapsed to its three-dimensional cusp projection: distinct bulk configurations sharing identical $`3\mathrm{D}`$ beam charge sums separate on the $`D = 0`$ husk within a single beat ($`L_1 = 0.5000`$), confirming that the full four-dimensional state space is dynamically active.

With the localized ring $`\mathbb{Z}[\zeta_9][1/6]`$, the ternary Fock spaces, and the palindromic eight-layer beat $`U`$ fixed without free parameters, Chapter (referenced section) tracks how excitations propagate, scatter, bind, or escape across the negatively curved honeycomb.

---

## Ballistic Scattering

Chapter (referenced section) fixed the bare beat $`U`$ without free parameters. Running $`U`$ on the curved honeycomb $`\{3,4,3,4\}`$ splits its dynamics cleanly into two opposite regimes. Along any single straight geodesic line, distinct-role same-tone excitations decouple from the other eleven lines, obey Yang's rational $`R`$-matrix, and bind exact infinite-support $`\ell^2`$ composites over Eisenstein localizations. Across the full four-dimensional honeycomb, by contrast, hyperbolic convexity forces every finite-support packet to leak at least $`1/4`$ of its frontier norm outward on every beat, and the spectral gap $`\lambda_{\mathrm{gap}} > 1/2`$ dissolves flat-$`D_4`$'s isotropic pair pole into a finite-width Feshbach resonance.

> **Intuition (Why Hyperbolic Frontiers Flush Finite Clusters Outward):** At the outermost occupied dock of a wave on a flat grid, inward and outward directions balance symmetrically, allowing local interference to bounce amplitude inward forever. On curved $`\{3,4,3,4\}`$, negative curvature bends every antipodal through-line outward at the frontier: out of $`24`$ facets on any maximal-height dock, at most $`3`$ lead back into occupied territory and at least $`21`$ open onto untouched space. Regardless of how many excitations crowd that frontier, a quarter or more of their weight spills forward every beat. Only infinite-tail waves riding one straight line can bind permanently.

### Geodesic Scattering

> **Intuition (Collision Order Independence Versus Opposite-Sign Chaos):** Watch three particles glide toward one another along a single straight line. When all three carry the same tone, the final outcome is identical whether the left pair collides first or the right pair collides first, a strict algebraic factorization known as the Yang-Baxter equation that makes collinear same-tone physics exactly solvable. The moment an opposite tone borders a like-tone pair, collision order changes the final state, breaking factorization and turning the multi-particle spectrum chaotic.

Place excitations on one straight antipodal geodesic line $`\ell`$ of $`\{3,4,3,4\}`$. A lone excitation ($`k = 1`$) evolves under the full coin $`C = C_{1/2}^2`$ from Equation (referenced equation) followed by the $`1\mathrm{D}`$ stream. Representing a plane wave of momentum $`p \in (-\pi, \pi]`$ by $`a = e^{ip}`$ and $`\mu = e^{iW}`$ gives the exact $`1\mathrm{D}`$ dispersion, eigenmode, and spinor:
\begin{gather}
2\mu^2 - (a + a^{-1})\mu + 2 = 0,
 
\cos W = \frac{\cos p}{2},
 
E_1^\pm(p) = \frac{\pi}{3} \pm \arccos\!\left(\frac{\cos p}{2}\right),  

\lambda = \zeta_6 \mu,
 
v(p) = (C_{01},\; \lambda a - C_{00})^\top. 
\end{gather}
With $`\sqrt{3} = -i(2\omega + 1)`$, the corresponding scattering rapidity reads

$

\theta(p)
= \frac{\frac{1}{2}\cos p + \sin W / \sqrt{3}}{\sin p}
= \frac{\omega(a + a^{-1}) + 2\mu}{\sqrt{3} (a - a^{-1})}.

$

On head-on contact inside one dock, each half-coin imparts $`\det C_{1/2} = \zeta_6`$, giving the one-step contact blocks

$

2 L_{\mathrm{meet}} = 2(C_{1/2} M_{\mathrm{meet}} C_{1/2})
= \omega \begin{pmatrix} 1 + \omega & \omega - 1 
 \omega - 1 & 1 + \omega \end{pmatrix},
 
L_K = -\omega \begin{pmatrix} 0 & 1 
 1 & 0 \end{pmatrix}.

$

Accounting for left-right order reversal across streaming (with $`\Pi`$ swapping the two particles) yields the line-order contact operators for like-tone distinct-role pairs, opposite-tone pairs, and spectator-collinear identical pairs:

$

T = \Pi L_{\mathrm{meet}} = -\frac{i\sqrt{3}}{2} I - \frac{1}{2} \Pi,
 
T_K = -\omega I,
 
T_{\mathrm{id}} = \omega^2 I.

$

Writing $`E = \lambda_1\lambda_2`$ and $`y = a_2/a_1`$, exact contact matching reads

$

\bigl(v_{2,0} v_{1,1} T - E y^{-1} v_{1,0} v_{2,1}\bigr) S
= E y  v_{1,1} v_{2,0} - v_{1,0} v_{2,1} T.

$

For three collinear particles with rapidity gaps $`x = \theta_a - \theta_b`$ and $`y = \theta_b - \theta_c`$, let $`\check{R} = \Pi R`$ and form the two three-body braid orders

$

\mathcal{B}_1(x, y) = \check{R}_0(y)\check{R}_1(x + y)\check{R}_0(x),
 
\mathcal{B}_2(x, y) = \check{R}_1(x)\check{R}_0(x + y)\check{R}_1(y),

$

which, cleared of $`(x + i)(y + i)(x + y + i)`$, act on adjacent letters by $`(u\Pi - i I)`$ for like tones and $`-(u + i)I`$ for opposite tones.

**Theorem (Integrable Like-Tone Yang $`R`$-Matrix and Mixed-Tone Braid Defect).** 

Over any commutative ring holding $`\omega`$ ($`\omega^2 + \omega + 1 = 0`$), $`i`$ ($`i^2 = -1`$), and $`1/2`$, let $`(a_j, \mu_j)`$ obey the bare $`1\mathrm{D}`$ dispersion and set $`w = \theta(p_1) - \theta(p_2)`$.

- For like-tone, distinct-role particles, contact matching solves uniquely (in cleared polynomial form and wherever invertible over $`\mathbb{C}`$) to Yang's rational $`R`$-matrix :

$

\Pi S = R(\theta_1 - \theta_2) = \frac{w I - i \Pi}{w + i}.

$

Opposite-tone pairs reflect totally ($`S = -1`$), and spectator-frozen identical pairs obey $`S = (w - i)/(w + i)`$.
- On three-letter tone words $`(p, q, r)`$, $`\mathcal{B}_1(x,y) f = \mathcal{B}_2(x,y) f`$ identically whenever all three tones match or an opposite tone sits centered as $`(p, r, q)`$.
- Whenever a like-tone pair $`(p, q)`$ borders an opposite tone $`r`$, the cleared braid orders differ by

$

\bigl(\mathcal{B}_1(x, y) f - \mathcal{B}_2(x, y) f\bigr)(p, q, r)
= -x y (x + y) \bigl(f(p, q, r) + f(q, p, r)\bigr),

$

with opposite sign on $`(r, p, q)`$, vanishing over an integral domain only at coincident rapidities or on the antisymmetric like-pair subspace.

**Proof.** 
Substituting $`v(p)`$ and Equation (referenced equation) into contact matching cancels all square roots into polynomial identities verified in Lean 4.35.0, and direct expansion of $`\mathcal{B}_1 - \mathcal{B}_2`$ gives (2) and (3) .

Pure-tone collinear scattering is thus strictly Yang-Baxter integrable , whereas mixing opposite tones breaks factorization via (referenced equation) and drives mixed-tone finite-ring Floquet spectra to Circular Orthogonal Ensemble level repulsion ($`\langle r \rangle = 0.5164`$ across $`336`$ gaps at $`L = 5`$, close to COE $`0.5307`$ against Poisson $`0.3863`$).

### Hyperbolic Convexity

Across the four-dimensional honeycomb, dock centers $`g c_0`$ lie on the upper hyperboloid of $`\mathbb{R}^{4,1}`$ with doubled Gram matrix $`2B`$ over $`\mathbb{Z}[\sqrt{2}]`$ ($`2B(c_0, c_0) = -2`$, $`(2B)c_0 = -2 e_4`$, transport $`k_a = F_{n_a} Z`$). The doubled Lorentz height $`H_2(g) = -2 B(g c_0, c_0) = 2(g c_0)_4`$ obeys $`H_2(I_5) = 2`$ and $`H_2(k_a) = 6`$.

**Theorem (Hyperbolic Convexity and Frontier Degree Bound).** 

Let $`g \in \mathrm{Mat}_5(\mathbb{Z}[\sqrt{2}])`$ and let $`w`$ be any finite word in $`\{k_a\}_{a=0}^{23}`$ .

- Across all $`24`$ facets, $`n_a + n_{-a} = 2 c_0`$, $`k_a c_0 + k_{-a} c_0 = 6 c_0`$, and by linearity

$

H_2(g k_a) + H_2(g k_{-a}) = 6  H_2(g).

$

- Every $`k_a`$ preserves the $`\mathbb{Z}_2`$-grading placing coordinates $`\{0, 1, 4\}`$ in $`\mathbb{Z}`$ and $`\{2, 3\}`$ in $`\mathbb{Z}\sqrt{2}`$, forcing $`H_2(w) \in 2\mathbb{Z}`$. On the spacelike slice $`v = (a_0, a_1, b_2\sqrt{2}, b_3\sqrt{2}, 0)^\top`$, Cholesky positivity

$

6 \bigl(2 B(v, v)\bigr)
= 3(2 a_0 - a_1)^2 + (3 a_1 - 4 b_2)^2 + 2(2 b_2 - 3 b_3)^2 + 6 b_3^2 \ge 0

$

certifies $`(w c_0)_4 \ge 1`$ and $`H_2(w) \ge 2`$ on every finite word.
- For every unit direction $`u \in S^3`$, the strict inward facet set $`S_{\mathrm{in}}(u) = \{a : \mathbf{r}_a \cdot u > 1\}`$ is a clique in $`\Gamma_{24}`$, which has zero $`4`$-cliques. Hence every maximal-height frontier dock has at most $`3`$ inward facets and at least $`21`$ outward facets.

**Proof.** 
Parts (1) and (2) verify directly over all $`24`$ generators $`k_a`$ in Lean 4.35.0. For (3), $`\mathbf{r}_a \cdot u > 1`$ and $`\mathbf{r}_b \cdot u > 1`$ imply $`\Vert \mathbf{r}_a - \mathbf{r}_b\Vert ^2 < 4`$, forcing $`\mathbf{r}_a \cdot \mathbf{r}_b = 1`$, and exhaustive search over $`\Phi(D_4)`$ confirms zero $`4`$-cliques in $`\Gamma_{24}`$ .

### Compacton Obstruction

Set $`M(t) = \max_g H_2(g)`$ over occupied docks of a finite-support state $`|\psi(t)\rangle \neq |V_1\rangle`$. Whenever $`M(t) \ge M(t-1) > 0`$, fix a frontier dock $`g`$ with $`H_2(g) = M(t)`$ and let $`A_* = \{a : H_2(g k_{-a}) \le M(t-1)\}`$ be its arrival slots. Equation (referenced equation) sends every opposite slot strictly outward:

$

H_2(g k_a) = 6 M(t) - H_2(g k_{-a}) \ge 6 M(t) - M(t-1) \ge 5 M(t) > M(t).

$

Thus $`A_* \cap (-A_*) = \emptyset`$, forcing zero full lines ($`N_{\mathrm{full}} = 0`$) at $`g`$. Because $`C_{1/2}`$ preserves per-line occupancy, $`K = M_{\mathrm{pair}}(\zeta_{18}) = M_{\mathrm{meet}} = I`$ on $`g`$, $`\Phi_{\mathrm{odd}}`$ acts by unit scalars $`\zeta_6^n`$, and $`C^{\otimes m}`$ maps distinct $`A_*`$-configurations to orthogonal supports with zero cross-dock cancellation since $`S`$ is bijective.

**Theorem (All-$`k`$ All-$`T`$ Compacton No-Go and Sharp $`1/36`$ Cavity Threshold).** 

Let $`a_0 = a_1 = 1`$, $`a_{n+2} = 6 a_{n+1} - a_n`$ ($`1, 1, 5, 29, 169, 985, \dots`$) be the Pell-Chebyshev sequence ($`a_{n+1} \ge 5^n`$, Cassini invariant $`a_{n+1}^2 + a_n^2 + 4 = 6 a_{n+1} a_n`$).

- On any antipodal-free arrival set $`A`$ ($`A \cap (-A) = \emptyset`$), every $`m`$-line configuration ($`m \ge 1`$) leaks exact outward probability

$

P_{\mathrm{out}}(m) = 1 - \left(\frac{3}{4}\right)^m \ge \frac{1}{4}
 
\left(P_{\mathrm{out}}(1,\dots,4) = \frac{1}{4},\; \frac{7}{16},\; \frac{37}{64},\; \frac{175}{256}\right).

$

- Every nontrivial finite-support bare-$`U`$ trajectory reaches a turnaround $`t_0`$ after which $`M(t+1) \ge 6 M(t) - M(t-1)`$ and $`M(t_0 + n) \ge M(t_0) a_n \ge 5^{n-1} M(t_0)`$, forbidding any finite-support periodic eigenstate $`U^T |\psi\rangle = \lambda |\psi\rangle`$ for all $`k \ge 1`$ and all $`T \ge 1`$.
- Across the $`5`$-parameter $`W(F_4)^+`$ Bose-Mesner family of $`24 \times 24`$ isotropic unitary coins ($`1 + 4 + 9 + 8 + 2 = 24`$), the $`3`$-clique leakage bound excludes finite-support eigenstates across $`100\%`$ of $`S^1`$ whenever transmission satisfies $`|c_t|^2 > 1/36`$ (bare $`U`$ has $`|c_t|^2 = 1/4`$). At the exact boundary $`|c_t|^2 = 1/36`$ (and $`1/144`$), rational unitary coins saturate Cauchy-Schwarz and admit exact finite-support $`Q_3`$-cavity (and $`C_4`$) breathers on infinite $`\{3,4,3,4\}`$.

**Proof.** 
Parts (1) and (2) follow from Equation (referenced equation), Gram orthogonality of $`C^{\otimes m}`$, and induction on $`a_n`$. Part (3) constructs the five $`W(F_4)^+`$ association-scheme idempotents in Lean 4.35.0, bounds $`3`$-clique exterior leakage below by $`\min(1 - |c_r + 2 c_{120}|^2, 1 - |c_r - c_{120}|^2)\Vert v\Vert ^2`$, and pairs $`|c_r + 2 c_{120}| = 1 \Rightarrow |c_t|^2 \le 1/36`$ with explicit infinite-honeycomb rational breathers .

Alongside Theorem (referenced section), Klein ping-pong freeness of $`F_4 = \mathbb{Z}^{*4} \le O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ excises $`97.24\%`$ of $`S^1`$ via free projections (formally certified in Lean 4.35.0), while symplectic form preservation and parabolic Jordan growth exclude single-particle $`\ell^2(\mathbb{Z})`$ eigenstates across $`100\%`$ of $`S^1`$.

### Collinear Bound States

> **Intuition (How Infinite Tails Evade the Compacton Wall):** Theorem (referenced section) rules out strictly finite clumps because every finite patch has an outermost frontier dock where $`M(t)`$ spills weight outward. A bound composite riding one straight geodesic line avoids that trap by carrying an exponentially decaying infinite tail along the line, leaving no outermost frontier dock to flush. Below we measure how tightly each composite binds using its *inverse participation ratio* ($`\mathrm{IPR} = \sum_x p(x)^2`$, near $`1`$ for a tight clump and near $`0`$ for a spread-out wave), and encounter a four-body *bound state in the continuum* ($`\mathrm{BIC}`$): an exact normalizable composite whose quasienergy sits directly inside the continuum band of free waves rather than in an empty gap.

Infinite-support $`\ell^2`$ bound states survive in bare $`U`$ along any single straight geodesic line whenever $`k \le 9`$ same-tone excitations carry pairwise-distinct roles from $`\{0, \dots, 8\}`$ . Distinct roles switch $`M_{\mathrm{pair}}(\zeta_{18})`$ and $`\Phi_{\mathrm{odd}}`$ identically to $`I`$, confining motion to one line where $`M_{\mathrm{meet}}`$ binds exact Eisenstein eigenstates at $`P = 0`$ (coexisting with Theorem (referenced section) by delocalizing center of mass). In effective contact phase $`\mu_0^{\mathrm{eff}} = \sigma\lambda_{\mathrm{coll}}/\omega`$, symmetric $`L_{\mathrm{meet}}`$ yields $`\mu_0^{\mathrm{eff}} = \omega`$ and binds, whereas antisymmetric $`L_{\mathrm{meet}}`$ and both $`L_K`$ channels give $`\mu_0^{\mathrm{eff}} = -1`$ and bind nothing.

**Theorem (Exact Infinite-Support Collinear Bound States).** 

At $`P = 0`$ on one straight geodesic line of $`\{3,4,3,4\}`$, bare $`U`$ admits exact symmetric-role $`\ell^2`$ eigenstates over localized Eisenstein rings (full probabilities and $`\mathrm{IPR}`$ values in Table (referenced section)).

- *Doublon ($`k = 2`$, $`\mathbb{Z}[\omega][1/13]`$).* $`U_2(0)`$ admits an exact $`\ell^2`$ eigenstate with eigenvalue $`\lambda_2 = (7 + 15\omega)/13`$ ($`|7 + 15\omega|^2 = 169`$), contact amplitude $`a_0 = 13`$ on $`|0, +-\rangle + |0, -+\rangle`$, and bulk spinors $`v(+m) = 13^{1-m} u`$ ($`v(-m)_{s_1 s_2} = v(+m)_{s_2 s_1}`$, $`m \ge 1`$) where

$

u = \bigl(3 + 4\omega,\; -7 + 8\omega,\; 1,\; 3 + 4\omega\bigr),
 
\|u\|^2 = 196.

$

The state carries contact probability $`p(0) = 6/13`$, even-step geometric decay $`1/169`$, nearest single-side weight $`588/2{,}197`$ on $`m = +1`$ (equally on $`m = -1`$, for combined nearest-shell weight $`1{,}176/2{,}197`$), and site-level $`\mathrm{IPR}_2 = 5{,}118/14{,}365`$ (spin-resolved $`3/7`$).
- *Trion ($`k = 3`$, $`\mathbb{Z}[\omega][1/7]`$).* On $`\mathrm{Sym}^3`$, $`U_3(0)`$ admits an exact $`\ell^2`$ eigenstate with $`\lambda_3 = -(8 + 3\omega)/7`$ and flip ratio $`r = (-3 - 2\omega)/7`$ ($`|r|^2 = 1/7`$), strictly separated below both $`\omega\lambda_2 = (-15 - 8\omega)/13`$ ($`|\lambda_3 - \omega\lambda_2|^2 = 3/91`$) and the $`3`$-free edge $`-11/16`$:

$

-1 < \operatorname{Re}(\lambda_3) = -\frac{13}{14}
< -\frac{17}{20}
< \operatorname{Re}(\omega\lambda_2) = -\frac{11}{13}
< -\frac{11}{16} < 0.

$

- *Tetron ($`k = 4`$, $`\mathbb{Z}[\omega][1/7]`$) and Bethe tower.* On $`\mathrm{Sym}^4`$, the four-body bound state in the continuum ($`\mathrm{BIC}`$) satisfies all five infinite-line contact regimes with $`\lambda_4 = (16 - 39\omega)/49 = \overline{\lambda}_3^2`$. For every $`k \ge 1`$ and $`P \in \mathbb{R}`$, the universal $`k`$-string dispersion obeys

$

\alpha_k \Lambda^2 - 2\cos(P) \Lambda + \overline{\alpha}_k = 0,
 
\alpha_k = (1 + i k\sqrt{3}) \omega^{-k},
 
|\alpha_k|^2 = 1 + 3k^2.

$

**Proof.** 
All infinite-line stencils for $`k = 2, 3, 4`$, rational IPR sums, Equation (referenced equation), and the all-$`k`$ M\"obius telescoping proof of (referenced equation) are formally verified in Lean 4.35.0 .

Table (referenced section) collects the exact ring, contact weights, inverse participation ratios, and maximal group speeds for the first five species. Because any straight geodesic of $`\{3,4,3,4\}`$ meets the flat $`D = 0`$ horosphere on only two adjacent docks, these composites remain strictly one-dimensional bulk fibers rather than three-dimensional husk particles.

*Exact $`P = 0`$ collinear $\mathrm{Sym*
^k$ bound-state tower on one straight geodesic line of $`\{3,4,3,4\}`$ .}

\setlength{\tabcolsep}{4.0pt}

llll>{\raggedright\arraybackslash}X@{}}

Species ($`k`$) & Eigenvalue $`\lambda_k`$ & Ring & Contact / $`\mathrm{IPR}`$ & Shell weights, maximal speed, and status 

Lone ($`k = 1`$) & $`1`$ ($`E_{1,-} = 0`$) & $`\mathbb{Z}[\omega][1/2]`$ & n/a & $`v_{1,\max} = 1/2`$, analytic 

Doublon ($`k = 2`$) & $`(7 + 15\omega)/13`$ & $`\mathbb{Z}[\omega][1/13]`$ & $`6/13`$ / $`5{,}118/14{,}365`$ (site) & Single-side $`m = \pm 1`$: $`588/2{,}197`$ (sum $`1{,}176/2{,}197`$), $`v_{2,\max} = 1/\sqrt{13}`$, Lean 4 

Trion ($`k = 3`$) & $`-(8 + 3\omega)/7`$ & $`\mathbb{Z}[\omega][1/7]`$ & $`6/7`$ / $`9/32`$ (spin) & Top cluster $`18/49`$, $`v_{3,\max} = 1/\sqrt{28}`$, Lean 4 

Tetron ($`k = 4`$) & $`(16 - 39\omega)/49`$ & $`\mathbb{Z}[\omega][1/7]`$ & $`24/25`$ / $`3{,}888/24{,}025`$ (spin) & Two-pair $`324/1{,}225`$, middle pair $`24/49`$, $`v_{4,\max} = 1/7`$, Lean 4 $`\mathrm{BIC}`$ 

Penton ($`k = 5`$) & $`(16 + 21\omega)/19`$ & $`\mathbb{Z}[\omega][1/133]`$ & Bethe $`5`$-string & $`v_{5,\max} = 1/\sqrt{76}`$, algebraic $`\lambda_5`$ 

### Spectral Excision

> **Intuition (Opening the Walls of an Echo Chamber):** On a flat $`D_4`$ lattice, waves spread slowly enough that a colliding identical pair traps itself in a permanent standing hum (an isolated bound-state pole whose spectral density spikes to infinity). On curved $`\{3,4,3,4\}`$, the exponentially widening bulk opens the walls of the echo chamber so no standing wave can lock permanently. The flat-space pole dissolves into a fading *Feshbach resonance* hum lasting roughly $`11`$ to $`13`$ beats, parked right beside a sharp *Fano antiresonance* dip where competing decay paths cancel each other to zero.

When two identical excitations (same tone, same role) collide on a sole dock, $`M_{\mathrm{pair}}(\zeta_{18}) = I_{12} + V_{\mathrm{pair}}`$ ($`V_{\mathrm{pair}} = (\zeta_{18} - 1) P_s`$, $`P_s = J_{12}/12`$) couples all $`12`$ lines. On flat $`D_4`$, this rank-$`1`$ gate pulls a discrete $`Q = 0`$ or $`Q = \pm 2`$ bound band out of the continuum at $`E_{\mathrm{flat}}(0) = 1.770647\text{ rad}`$ (dissolving at $`q_c = 0.244134\pi`$). On curved $`\{3,4,3,4\}`$, the spectral gap $`\lambda_{\mathrm{gap}} > 1/2`$ excises that flat bound pocket.

Writing $`G_0(z) = U_{\mathrm{dec}}(z I - U_{\mathrm{dec}})^{-1}`$ for the decoupled line-local return resolvent and $`F_0(z) = 1 + 2 G_0(z)`$ for the Carath\'eodory-Herglotz function , a discrete $`\ell^2`$ bound pole at $`z = e^{iE} \in S^1`$ exists if and only if the Birman-Schwinger operator  $`T(z) = V_{\mathrm{pair}} G_0(z)`$ has eigenvalue $`1`$. Keeping unsquared and squared couplings strictly distinct, define

$

g = |\zeta_{18} - 1| = 2\sin\!\left(\frac{\pi}{18}\right) \approx 0.3473,
 
\gamma = g^2 = |\zeta_{18} - 1|^2 = 4\sin^2\!\left(\frac{\pi}{18}\right),

$

giving cross-line probability $`P_{\mathrm{cross}} = 11\gamma / 144 \approx 0.009214`$ ($`P_{\mathrm{hop}} = \gamma / 144 \approx 0.000838`$ per partner line).

**Theorem (Transverse Decoupling and Birman-Schwinger Excision).** 

For $`M_{\mathrm{pair}}(\zeta_{18})`$ with unsquared norm $`g`$ and squared coupling $`\gamma = g^2`$ in Equation (referenced equation):

- *$`11`$-dimensional transverse kernel.* Every zero-sum vector $`v \in \mathbb{Z}[\zeta_9][1/6]^{12}`$ ($`\sum_{j=0}^{11} v_j = 0`$, spanned by $`e_0 - e_{k+1}`$) obeys $`V_{\mathrm{pair}} v = 0`$ and $`M_{\mathrm{pair}}(\zeta_{18}) v = v`$, forcing all $`11`$ transverse eigenvalues of $`T(z)`$ to vanish across $`S^1`$.
- *Exact cyclotomic cubics.* In $`\mathbb{Z}[\zeta_9]`$, $`\gamma`$ and $`v = \cot^2(\pi/18) = 4\gamma^2 - 24\gamma + 35`$ satisfy $`\gamma^3 - 6\gamma^2 + 9\gamma - 1 = 0`$ and $`v^3 - 33 v^2 + 27 v - 3 = 0`$, certifying $`12/100 < \gamma < 13/100`$ and $`32.163 < \cot^2(\pi/18) < 32.164`$. A pole in the isotropic channel requires $`K_{\mathrm{BS}} = \tan(\pi/18) \hat{t}`$ ($`\hat{t} = -2\operatorname{\mathrm{Im}} G_0`$) to reach unity.
- *True-gap contraction.* Across the $`33.33\%`$ true all-$`P`$ gap $`(0, \pi/3) \cup (-\pi, -2\pi/3)`$, unitarity forces $`|\hat{t}| \le 1/\sqrt{3}`$, yielding the analytic ceiling and unsquared critical gap coupling

$

K_{\mathrm{BS}}(P, E) \le \frac{\tan(\pi/18)}{\sqrt{3}} \approx 0.1018,
 
g_{\mathrm{crit}}^{\mathrm{gap}} = \sqrt{3} \approx 1.7321.

$

The analytic ceiling $`0.1018`$ lies $`9.82\times`$ below unity, the observed scan maximum $`0.1012`$ lies $`9.88\times`$ below unity, and $`g_{\mathrm{crit}}^{\mathrm{gap}} = \sqrt{3}`$ is $`4.99\times`$ larger than $`g = |\zeta_{18} - 1| \approx 0.3473`$.
- *Hyperbolic spectral excision.* The Depth-$`1`$ Nagnibeda bound  $`\rho/24 \le 335/672`$, doublon phase $`\cos P_* = 7/13`$, and flat-$`D_4`$ threshold $`q_c < 0.2442\pi`$ satisfy

$

\frac{335}{672} < \frac{1}{2} < \frac{7}{13} < \frac{7}{10} < \cos(q_c),

$

excising $`83.12\%`$ of $`S^1`$ analytically ($`33.33\%`$ true gap plus $`49.79\%`$ central hyperbolic band and outer wings). On $`k`$-regular Bethe walks ($`T_{12}, T_{24}`$), $`|\operatorname{\mathrm{Im}} F_k| \le \sqrt{k-1} < 5.67 < \cot(\pi/18)`$ and $`\operatorname{\mathrm{Re}} F_k > 0`$ on the interior , excising $`100\%`$ of $`S^1`$.

**Proof.** 
Parts (1)-(3) follow directly in $`\mathbb{Z}[\zeta_9]`$ and from cubic monotonicity, with $`1/(\tan(\pi/18)/\sqrt{3}) = 9.823`$, $`1/0.1012 = 9.881`$, and $`\sqrt{3}/(2\sin(\pi/18)) = 4.987`$. Part (4) combines (referenced equation) with the Kesten-McKay Carath\'eodory formula in Lean 4.35.0 .

*Flat-$`D_4`$ bound pole versus hyperbolic Birman-Schwinger excision across $\mathbb{Z*
^{*12}$ and $`W(F_4)`$-lumped $`\{3,4,3,4\}`$ Coxeter balls $`B_1`$-$`B_4`$ .}

\setlength{\tabcolsep}{4.0pt}

lrrrrrr@{}}

Geometry & Docks (Orbits) & $`\rho_{\mathrm{ball}}`$ & $`\sigma_{\min}`$ (gap) & $`\sigma_{\min}`$ (arc) & Peak $`\rho_s`$ ($`10^{-4}\!\to\!10^{-6}`$) & $`\rho_s(E_{\mathrm{flat}})`$ 

Flat $`4\mathrm{D}`$ $`D_4`$ & $`\infty`$ & $`24.0000`$ & $`0.0000`$ & $`0.0000`$ & Pole at $`1.7706`$ & $`\propto 1/\varepsilon`$ 

Bethe $`\mathbb{Z}^{*12}`$ & $`\infty`$ & $`9.5917`$ & \multicolumn{2}{c}{$`0.3889`$ (all $`S^1`$)} & $`1.9621`$ ($`\tau = 11.46`$) & Continuum 

Ball $`B_1`$ & $`25`$ ($`2`$) & $`4.8990`$ & $`0.9905`$ & $`0.7620`$ & $`2.8992 \to 2.9163`$ & $`0.3972 \to 0.3970`$ 

Ball $`B_2`$ & $`481`$ ($`6`$) & $`7.4162`$ & $`0.9892`$ & $`0.5866`$ & $`2.0493 \to 2.0521`$ & $`0.3972 \to 0.3969`$ 

Ball $`B_3`$ & $`8{,}857`$ ($`31`$) & $`8.8025`$ & $`0.9913`$ & $`0.5260`$ & $`1.9840 \to 1.9887`$ & $`0.3975 \to 0.3973`$ 

Ball $`B_4`$ & $`162{,}049`$ ($`278`$) & $`9.6098`$ & $`0.9925`$ & $`0.4579`$ & $`1.9256 \to 1.9294`$ & $`0.3978 \to 0.3976`$ 

*Hyperbolic escape and bound-state excision. Panel (a) shows Theorem (referenced section) splitting each incoming frontier line into $`1/4`$ forward spillover and $`3/4`$ backward reflection ($`1/4 + 3/4 = 1`$ per line), forcing $P_{\mathrm{out*
}(m) \ge 1/4$ at maximal-height docks. Panel (b) contrasts flat $`D_4`$'s $`1/\varepsilon`$ pole at $`E_{\mathrm{flat}} = 1.771`$ against the saturated Feshbach resonance, Fano zero, and smooth continuum on $`B_4`$ ($`162{,}049`$ docks).}

Across the remaining $`16.88\%`$ quasienergy arc $`[\pi/3, 1.57737) \cup [-2\pi/3, -1.56422)`$, both the infinite $`\mathbb{Z}^{*12}`$ Bethe cavity and $`W(F_4)`$-lumped Coxeter balls $`B_1`$-$`B_4`$ up to $`162{,}049`$ docks (Table (referenced section) and Figure (referenced section)) dissolve flat $`D_4`$'s pole cleanly:

- On the Bethe cavity $`\mathbb{Z}^{*12}`$, the Birman-Schwinger margin stays strictly positive ($`\min |1 - \lambda_{\mathrm{BS}}^{\mathrm{Bethe}}| = 0.3889`$, $`g_{\mathrm{crit}}^{\mathrm{Bethe}} = 1.9999 > \sqrt{3}`$), yielding a Feshbach resonance  at $`E_{\mathrm{res}} \approx 1.654\text{ rad}`$ with lifetime $`\tau = 11.46`$ beats.
- Across $`W(F_4)`$-lumped balls $`B_1`$-$`B_4`$, the resonance stabilizes at $`E_{\mathrm{res}} \approx 1.656\text{ rad}`$ ($`\tau = 12.73`$ beats on $`B_3`$) beside a sharp Fano antiresonance zero  at $`E_{\mathrm{meet}}(0) = 1.6093\text{ rad}`$.
- Exact $`16 \times 16`$ resolvents across all four $`k = 4`$ chiral $`\Phi_{\mathrm{odd}}`$ orbits likewise remain invertible ($`\min \sigma_{\min} \ge 0.1598`$, zero $`\ell^2`$ poles, transient trapping up to $`207.6\times`$).

An unconditional analytic proof closing all four-cycles on the $`16.88\%`$ arc remains open.

Genuine $`\ell^2`$ bound states in bare $`U`$ therefore live strictly on one-dimensional distinct-role geodesic lines, while multi-line $`M_{\mathrm{pair}}(\zeta_{18})`$ is both weak and purely isotropic. Chapter (referenced section) proves three exact algebraic walls showing what this structure forbids without dynamical link registers.

---

## Bare-Rule Obstructions

Chapters (referenced section) and (referenced section) derived the full exact kinematics of unmodified $`0`$-link bare $`U`$ over $`\mathbb{Z}[\zeta_9][1/6]`$. Testing that rule against Standard Model gauge bosons and spin-$`1/2`$ fermions exposes three formal algebraic walls built directly into bare $`U`$: all-density $`\mathbb{Z}_2^{216}`$ line-parity superselection with occupancy-$`\ge 3`$ freezing, $`11`$-dimensional transverse pair-mixer blindness coupled to $`1^{-}`$ dipole cancellation, and the odd-dimension $`\det(-I_{3^k}) = -1 \neq +1`$ spinor sign obstruction. Proving these three walls isolates the minimal positive control that lifts them (edge-carried Gauss-covariant link variables) and defines an open architectural fork between keeping bare $`U`$ purely kinematic or adding dynamical link registers.

> **Intuition (Why Three Exact Walls Force an Architectural Fork):** Inside bare $`U`$, single excitations remain locked on their straight line while identical pairs change lines strictly two at a time. At any density, the even-or-odd parity of excitations on every line stays frozen, preventing a single excitation from turning $`90^\circ`$ onto a perpendicular line. Allowing single-quantum corner turns while preserving unitarity and local charge conservation requires edge-carried link variables obeying Gauss's law. That algebraic fact forces a clear choice: upgrade the base rule with dynamical links, or retain bare $`U`$ strictly as a kinematic foundation.

### Line-Parity Superselection

Paralleling the continuum Weinberg-Witten restriction  on massless spin-$`1`$ composites without gauge fields, bare $`U`$ enforces an exact discrete superselection law across every finite particle density. For any finite configuration $`c \in \Omega_{\mathrm{cfg}}`$, let $`n_\ell(c)`$, $`n_{\ell, \tau}(c)`$, and $`n_{\ell, \tau, j}(c)`$ count excitations across all docks on line $`\ell \in \{0, \dots, 11\}`$, of tone $`\tau \in \{-1, +1\}`$, and of role $`j \in \{0, \dots, 8\}`$, with $`\mathbb{Z}_2`$ parities

$

P_\ell(c) = n_\ell(c) \bmod 2,
 
P_{\ell, \tau}(c) = n_{\ell, \tau}(c) \bmod 2,
 
P_{\ell, \tau, j}(c) = n_{\ell, \tau, j}(c) \bmod 2.

$

**Theorem (All-Density Line-Parity Superselection and Occupancy-$`\ge 3`$ Freeze).** 

Under unmodified $`0`$-link bare $`U`$ (Equation (referenced equation)) at any finite excitation count $`k \ge 1`$, four exact restrictions hold.

- Every iterate $`U^t`$ ($`t \in \mathbb{N}`$) strictly conserves all $`12`$ line parities $`P_\ell`$, $`24`$ tone-line parities $`P_{\ell, \tau}`$, and $`216`$ species-line parities $`P_{\ell, \tau, j}`$ ($`48`$ in the $`2`$-role kernel), partitioning each fixed-parity species orbit into $`2^{12}/2 = 2{,}048`$ disjoint sectors ($`2^{216}`$ across all species-line channels).
- Any single-excitation hop from line $`\ell_1`$ to $`\ell_2 \neq \ell_1`$ flips both $`P_{\ell_1}`$ and $`P_{\ell_2}`$, forcing zero transition amplitude for all $`t \in \mathbb{N}`$ and all finite densities. Against any parity-definite background $`|\Omega\rangle`$ (including $`|V_1\rangle`$ and every pair condensate), every single-dipole operator $`O_{\ell_1}^\dagger(x)`$ obeys

$

\langle \Omega | O_{\ell_2}(y)  U^t  O_{\ell_1}^\dagger(x) | \Omega \rangle = 0
  (\forall  \ell_2 \neq \ell_1,\; \forall  t \in \mathbb{Z}).

$

- On every dock with occupancy $`|d| \ge 3`$ (or pairwise-distinct roles), $`M_{\mathrm{pair}}(\zeta_{18})`$ freezes to the exact identity.
- Whenever $`\min(N_+, N_-) = 1`$, $`M_{\mathrm{pair}}(\zeta_{18})`$ never moves the lone opposite tone, enforcing flat transverse bands ($`v_T = 0`$) for all $`k \le 3`$ and fixing $`k = 4`$ ($`Q = 0`$) as the algebraic minimum for cross-line dispersion.

**Proof.** 
Layers $`\Phi_{\mathrm{odd}}, C_{1/2}, K, M_{\mathrm{meet}}, S`$ leave every $`n_{\ell, \tau, j}`$ unchanged, while $`M_{\mathrm{pair}}(\zeta_{18})`$ transfers matched pairs by $`\Delta n_{\ell, \tau, j} = \pm 2 \equiv 0 \pmod 2`$, proving (1) and (2) by induction on $`t`$. Any dock with $`|d| \ge 3`$ cannot leave all $`22`$ slots outside one line empty, proving (3), and a lone tone cannot form an identical-tone pair, proving (4), all machine-checked in Lean 4.35.0 .

Sparse finite-density loop-gas audits up to $`k = 8`$ ($`\dim = 14{,}052`$, $`T = 256`$, norm drift $`\le 4.76 \times 10^{-14}`$) confirm zero parity leakage, zero single-particle transverse amplitude, and strictly gapped collective response on both two $`D_4`$ docks ($`\Delta_T \ge 1.0247`$) and the $`2^3`$ cubic torus $`\{4,3,4\}`$ ($`\Delta_T \ge 0.1381`$, Table (referenced section)). An explicit formal boundary in the companion proofs notes that finite-ball and fixed-$`k`$ checks cannot by themselves exclude an infinite-volume phase that breaks $`\mathbb{Z}_2^{216}`$ spontaneously, though local single-quantum transfer inside any parity-definite background stays algebraically impossible.

*Sparse finite-density bare-$`U`$ loop-gas audits ($`T = 256`$, parity leakage and single-particle transverse amplitude identically $`0`$) versus $\mathbb{Z*
_3$ link and $`U(1)`$ Maxwell controls .}

\setlength{\tabcolsep}{3.6pt}

>{\raggedright\arraybackslash}Xrrrrrr@{}}

Sector or Control & $`k`$ & Dim & $`M_{\mathrm{pair}}`$ & $`\Phi_{\mathrm{odd}}`$ & Gap $`\Delta_T`$ & Transverse response 

$`D_4`$ $`2`$-dock $`4`$-line even gas & $`4`$ & $`456`$ & $`32`$ & $`0`$ & $`1.0278`$ & $`0.0`$ (gapped) 

$`D_4`$ $`2`$-dock $`4`$-line chiral & $`4`$ & $`256`$ & $`0`$ & $`32`$ & $`2.0739`$ & $`0.0`$ (gapped) 

$`D_4`$ $`2`$-dock $`4`$-line joint & $`6`$ & $`3{,}040`$ & $`128`$ & $`400`$ & $`1.0278`$ & $`0.0`$ (gapped) 

$`D_4`$ $`2`$-dock $`4`$-line half-fill & $`8`$ & $`14{,}052`$ & $`192`$ & $`4{,}224`$ & $`1.0247`$ & $`0.0`$ (gapped) 

$`3\mathrm{D}`$ $`\{4,3,4\}`$ $`2^3`$ torus ($`q = 0`$) & $`4`$ & $`624`$ & $`279`$ & $`0`$ & $`0.1442`$ & $`0.0`$ (gapped) 

$`3\mathrm{D}`$ $`\{4,3,4\}`$ $`2^3`$ torus ($`q_\perp = \pi`$) & $`4`$ & $`610`$ & $`279`$ & $`0`$ & $`0.1381`$ & $`0.0`$ (gapped) 

$`\mathbb{Z}_3`$ link plaquette ($`\alpha = \pi/6`$) & $`1`$ & $`12`$ & - & - & Breaks $`P_\ell`$ & $`P_T(\pi/6) = 1/16`$ 

$`\mathbb{Z}_3`$ link plaquette ($`3`$-$`4`$-$`5`$) & $`1`$ & $`12`$ & - & - & Breaks $`P_\ell`$ & $`P_{\mathrm{turn}} = 256/625`$, $`v_T = 0.64`$ 

$`U(1)`$ Maxwell $`3\mathrm{D}`$ $`\{4,3,4\}`$ & - & Cont. & - & - & $`0.0000`$ & $`v_T = 1.0000`$ ($`2`$ modes) 

### Transverse Blindness

A second wall blocks vector spin-$`1`$ modes even inside parity-allowed channels. A transverse wave such as light oscillates sideways with opposite signs along perpendicular directions, so its amplitudes across all $`12`$ lines sum to zero. Because the direction-blind gate $`M_{\mathrm{pair}}(\zeta_{18})`$ adds an identical fraction of the total sum to every line (Theorem (referenced section)(1)), any zero-sum sideways polarization averages to zero and passes straight through untouched as if the gate were off: the sole cross-line mixer is strictly scalar ($`s`$-wave) and blind to all $`11`$ transverse dipole polarizations.

Simultaneously, on opposite-tone $`1^{-}`$ vector dipoles (odd under both $`\mathcal{P}`$ and $`\mathcal{C}`$), the bounce operator $`K = -\mathrm{SWAP}`$ cancels cross-axis transfer completely, pinning the vector gap at $`2\pi/3`$ with $`W_T(0) = 0`$ and $`v_T = 0`$. Three independent diagnostic checks confirm the same absence of a gapless photon branch:

- Contact random-phase approximation requires an unphysical coupling $`g_c = 8.7353`$, while Floquet Bogoliubov response on neutral pair backgrounds ($`\bar{n} \in [1/6, 1]`$) retains zero low-energy transverse weight ($`W(\Delta E = 0) = 0`$).
- Sparse diagonalization at the algebraic minimum $`k = 4`$ ($`\dim = 9{,}282`$) leaves cross-axis leakage $`1.345 \times 10^{-3}`$, minimum gap $`\min|\Omega| = 0.3665\text{ rad}`$, and transverse speed $`v_T = 0.0083`$.
- Spatially varying $`U(1)`$ phase rotations fail to commute with the bare stream ($`\Vert [G_2(\pi/3), S_2]\Vert _2 = 1`$), confirming the absence of local gauge invariance.

### Spinor Sign Obstruction

The third wall strikes spin-$`1/2`$ fermions directly. Unlike an ordinary arrow that returns to itself after one full $`360^\circ`$ turn, a spin-$`1/2`$ electron multiplies its quantum amplitude by $`-1`$ under a $`360^\circ`$ rotation and requires a $`720^\circ`$ turn to come back unchanged. Inside the $`24`$-cell's binary tetrahedral group $`2T = \mathrm{SL}(2,3) < \mathrm{SU}(2)`$ (containing $`Q_8 = \{\pm 1, \pm i, \pm j, \pm k\}`$), that $`360^\circ`$ rotation element is a commutator $`-1 = i j i^{-1} j^{-1}`$, whose matrix determinant in any representation must equal $`+1`$. On a pure ternary Fock space of odd dimension $`3^k`$, negating every basis state produces determinant $`\det(-I_{3^k}) = (-1)^{3^k} = -1`$, clashing with $`+1`$ and killing every faithful spin-$`1/2`$ representation outright.

**Theorem (Odd-Dimension Ternary Spinor Obstruction).** 

For every $`k \in \mathbb{N}`$, $`3^k`$ is odd, so $`\det(-I_{3^k}) = (-1)^{3^k} = -1 \neq +1`$, whereas every commutator of invertible complex matrices has unit determinant. Hence

$

A B A^{-1} B^{-1} \neq -I_{3^k}
  \text{for all } A, B \in \mathrm{GL}(3^k, \mathbb{C}),

$

blocking every faithful spin-$`1/2`$ representation of $`2T = \mathrm{SL}(2,3)`$ or $`\mathrm{SU}(2)`$ on pure ternary $`3^k`$ Fock spaces.

**Proof.** 
Since $`3^k \equiv 1 \pmod 2`$, $`\det(-I_{3^k}) = (-1)^{3^k} = -1`$, while multiplicativity gives

$

\det(A B A^{-1} B^{-1}) = (\det A)(\det A^{-1})(\det B)(\det B^{-1}) = 1 \neq -1.

$

Because $`-1 = [i, j]`$ in $`2T`$, no homomorphism $`\rho: 2T \to \mathrm{GL}(3^k, \mathbb{C})`$ can send $`-1 \mapsto -I_{3^k}`$, as formally certified in Lean 4.35.0 .

Adjoining an even-dimensional spinor fiber resolves (referenced equation) immediately via $`\mathrm{rep}_2(-1) = -I_2`$ ($`\det(-I_2) = +1`$, spinorial character $`-2`$). Table (referenced section) collects all three bare-$`U`$ obstructions and their minimal resolutions.

*The three formal algebraic walls proved on unmodified $`0`$-link bare $`U`$ over $\mathbb{Z*
[\zeta_9][1/6]$ and their minimal resolutions .}

>{\raggedright\arraybackslash}p{2.65cm}>{\raggedright\arraybackslash}p{3.45cm}>{\raggedright\arraybackslash}p{3.15cm}>{\raggedright\arraybackslash}X@{}}

Obstruction & Exact invariant & Physical block & Minimal resolution 

Wall 1: Line parity and freeze & $`\mathbb{Z}_2^{216}`$ ($`2`$-role $`\mathbb{Z}_2^{48}`$), $`M_{\mathrm{pair}} = I`$ for $`|d| \ge 3`$ & Zero single-quantum transverse hop ($`\forall k, t`$) & Edge-carried $`\mathbb{Z}_3`$ Gauss-covariant link register 

Wall 2: Transverse blindness & $`V_{\mathrm{pair}} v = 0`$ ($`11\mathrm{D}`$), $`K = -\mathrm{SWAP}`$ on $`1^{-}`$ & $`W_T(0) = 0`$, $`v_T = 0`$, $`2\pi/3`$ vector gap & Dynamical link transport ($`U(1)`$ for gapless $`v_T = 1`$) 

Wall 3: Odd Fock dimension & $`\det(-I_{3^k}) = -1 \neq +1`$, $`-1 = [i, j] \in 2T`$ & No faithful spin-$`1/2`$ irrep on $`3^k`$ Fock space & Even-dimensional spinor fiber ($`\mathrm{rep}_2(-1) = -I_2`$) 

### Covariant Link Control

To verify that Wall 1 stems strictly from missing edge registers, place a minimal $`\mathbb{Z}_3`$ link-flux register on a four-vertex square plaquette . States $`(p, e_0, e_1, e_2, e_3) \in \mathbb{Z}_4 \times \mathbb{Z}_3^4`$ track one mobile $`+1`$ charge at vertex $`p`$ (neutralized at $`v_0`$) and four oriented link fluxes $`e_m \in \mathbb{Z}_3`$ obeying the local $`\mathbb{Z}_3`$ Gauss law

$

(e_v - e_{v-1}) - q(v) \equiv 0 \pmod 3
  (v \in \{0, 1, 2, 3\}),

$

leaving a $`12`$-dimensional physical Gauss-zero space. Covariant hops shift $`0 \to 1`$ ($`e_0 \mapsto e_0 - 1`$) and $`1 \to 2`$ ($`e_1 \mapsto e_1 - 1`$) through a $`2 \times 2`$ rotation $`U_{\mathrm{hop}}(\alpha) \in \mathrm{SO}(2)`$, composing to the corner turn $`U_{\mathrm{turn}}(\alpha) = U_y(\alpha) U_x(\alpha)`$.

**Theorem (Minimal $`\mathbb{Z}_3`$ Link Lifting and Covariant Corner Turn).** 

On the four-vertex $`\mathbb{Z}_3`$ plaquette obeying (referenced equation), $`U_{\mathrm{turn}}(\alpha)`$ preserves local Gauss neutrality at all four vertices (sending $`(0, 0,0,0,0) \mapsto (2, 2,2,0,0)`$), breaks $`\mathbb{Z}_2`$ line parity ($`P_x, P_y`$) explicitly, is strictly unitary, and achieves two-step corner-turn probability $`P_T(\alpha) = \sin^4\alpha > 0`$:

$

P_T\!\left(\frac{\pi}{6}\right) = \frac{1}{16} = 0.0625,
 
P_{\mathrm{turn}}\!\left(\frac{3}{5}, \frac{4}{5}\right) = \frac{256}{625} = 0.4096.

$

At the rational $`3`$-$`4`$-$`5`$ gate, $`a_{\mathrm{turn}} = 16/25`$, $`v_T = 0.6400`$, and $`\Vert [U_{\mathrm{turn}}, P_x]\Vert _F = 3.919`$.

**Proof.** 
Finite verification over $`\mathbb{Z}_4 \times \mathbb{Z}_3^4`$ certifies Gauss invariance, while exact trigonometric and integer matrix proofs in Lean 4.35.0 establish both witnesses .

*Line-parity lock versus link-mediated corner turn. Panel (a) locks a lone excitation onto $`\ell_1`$ under bare $`U`$. Panel (b) shows the $\mathbb{Z*
_3$ link-flux plaquette enabling a $`90^\circ`$ Gauss-covariant turn along a $`-1 \equiv 2 \pmod 3`$ flux string with exact probabilities $`P_T(\pi/6) = 1/16`$ and $`P_{\mathrm{turn}} = 256/625`$.}

Figure (referenced section) contrasts both mechanisms directly. One phase distinction stays essential: discrete $`\mathbb{Z}_3`$ link registers break line parity and permit single-quantum transverse turns, yet yield gapped topological or confined bulk phases in $`3+1\mathrm{D}`$, whereas gapless Maxwell photons ($`v_T = 1.000`$, two transverse modes) require continuous $`U(1)`$ link variables (Table (referenced section)).

### Link Prototypes

Native finite subgroups of the $`24`$-cell and ternary qutrit yield two concrete non-Abelian link-bearing automaton prototypes, both formally audited in Lean 4 while explicitly held outside the bare base rule.

**Weak prototype $`U_*`$ ($`Q_8`$ and $`2T`$).** 
Placing $`Q_8`$ or $`2T = \mathrm{SL}(2,3)`$ link variables on oriented $`24`$-cell triangular plaquettes yields $`U_* = U_F \circ U_E \circ U_B \circ S_{\mathrm{cov}} \circ C`$ (spinor coin $`C`$, covariant shift $`S_{\mathrm{cov}}`$, magnetic phase $`U_B`$, electric update $`U_E`$, $`2`$-form stabilizer $`U_F`$). Under unitary Gauss-commuting layers, Lean 4.35.0 proves all-time unitarity, local Gauss commutation $`U_*^t G_v = G_v U_*^t`$, triangular Wilson-holonomy trace invariance , and spinor sign resolution $`\mathrm{rep}_2(-1) = -I_2`$ .

**Color-weak prototype $U_*^{3\times 2** $ ($`\Delta(27) \times 2T`$).}
Over $`\mathbb{Z}[\zeta_9]`$, the ternary clock $`C_{\mathrm{col}} = \mathrm{diag}(1, \omega, \omega^2)`$ and cyclic shift $`S_{\mathrm{col}}`$ ($`S_{\mathrm{col}} C_{\mathrm{col}} = \omega C_{\mathrm{col}} S_{\mathrm{col}}`$) generate the order-$`27`$ subgroup $`\Delta(27) \subset \mathrm{SU}(3)`$ with center $`\mathbb{Z}_3`$. Pairing $`\Delta(27)`$ with $`2T`$ yields the order-$`648`$ product $`\Delta(27) \times 2T`$ acting on $`12`$-component matter fibers ($`\mathbb{C}^2_{\mathrm{weak}} \otimes \mathbb{C}^3_{\mathrm{color}}`$ times chirality). The unified beat $`U_*^{3\times 2} = U_E \circ U_B \circ S_{\mathrm{cov}} \circ C`$ satisfies simultaneous color-weak Gauss commutation, Wilson-holonomy invariance, faithful $`2T`$ spinor sign, and exact invariance of the $`3`$-quark Levi-Civita baryon singlet $`\varepsilon_{abc}`$ and meson singlet $`\delta_{ab}`$ across all $`27`$ elements of $`\Delta(27)`$ in the formal proofs .

Four structural trade-offs accompany these prototypes. First, $`U_*^{3\times 2}`$ uses seven continuous real couplings inside $`\exp(i\beta \operatorname{\mathrm{Re}}\operatorname{\mathrm{Tr}} W)`$ and $`\exp(-i\alpha P_{\mathrm{triv}})`$, departing from $`\mathbb{Z}[\zeta_9][1/6]`$ unless replaced by cyclotomic gates. Second, finite subgroups undergo weak-coupling bulk freezing ($`\beta_f \approx 1\text{-}2`$ for $`\Delta(27)`$), obstructing a naive $`\beta \to \infty`$ continuum limit. Third, lifting color links to $`\Sigma(648)`$ preserves inert prime $`2`$ in $`\mathbb{Z}[\zeta_9][1/6]`$, whereas $`\Sigma(1080)`$ adjoins the golden ratio $`\varphi`$ where $`|(\varphi + \omega)/2|^2 = 1/2`$ breaks Theorem (referenced section). Fourth, because $`\{3,4,3,4\}`$ is bipartite ($`\det k_s = -1`$), every excitation preserves $`\sigma(d)(-1)^t`$, so a Gauss-law flux link carries confining strings and transverse turns without mixing the two parity-broken orientation classes.

### Architectural Fork

Running $`0`$-link bare $`U`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ beside link-bearing $`U_*`$ and $`U_*^{3\times 2}`$ without marking their separation creates an architectural contradiction. Theorems (referenced section) and (referenced section), together with bare-$`U`$ $`3\mathrm{D}/4\mathrm{D}`$ scattering dilution ($`\eta = 1/24 < 2/3`$, Chapter (referenced section)), define two mutually exclusive architectural paths.

> **Scope (The Open Link-Field Fork):** Neither branch below has been adopted as a permanent change to the base specification, and both remain strictly separated throughout this monograph.

**Option A (Dynamical Link Base).** Promote honeycomb facets to dynamical gauge link registers obeying a local Gauss law (such as $`\Delta(27) \times 2T`$ or $`\Sigma(648)`$ links with even-dimensional spinor fibers), deciding whether plaquette couplings stay continuous or close inside $`\mathbb{Z}[\zeta_9][1/6]`$ and testing whether any finite subgroup avoids weak-coupling freezing.

**Option B (Pure Kinematic Base).** Retain unmodified $`0`$-link bare $`U`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ strictly as a minimal discrete kinematic and combinatorial base, recognizing explicitly that spin-$`1/2`$ fermions, massless transverse gauge bosons, and unconditioned $`3\mathrm{D}/4\mathrm{D}`$ Bell violations require scoped extensions ($`U_*`$, $`U_*^{3\times 2}`$, and continuous-group lattice gauge theories in Parts VII and VIII).

Keeping this fork visible prevents silent equivocation. Every subsequent chapter using bare $`U`$ inherits exact $`\mathbb{Z}[\zeta_9][1/6]`$ arithmetic and the walls of Table (referenced section), whereas every chapter introducing link registers or Wilson gauge fields names those added degrees of freedom explicitly. Before examining gauge dynamics, Part IV analyzes what a single reversible quantum present already entails for relativistic causality, Born-measure uniqueness, unified subjects, and reversible agency.

---

# Part: Quantum Foundations

Part III constructed one exact reversible quantum beat $`U`$ over the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ on the fixed infinite honeycomb $`\{3,4,3,4\}`$, with no random numbers, no collapse operator, and no stored history log. Every state is one global amplitude vector whose earlier configurations follow directly by applying $`U^{-1}`$. Part IV tests what this single reversible present sustains for relativistic causality, quantum probability, integrated subjects, and local deliberation, mapping every formal boundary where unitarity stops and explicit base postulates enter.

Chapter (referenced section) proves discrete Tomonaga-Schwinger foliation invariance across warped $`1`$-Lipschitz Cauchy cuts via commuting facet swaps, strict one-hop light cones, exact partial-trace no-signaling, discrete interferometry and tunneling, Bell detection thresholds, and the falsifiable contrast between strict unitarity ($`\lambda_{\mathrm{CSL}} = 0`$) and objective collapse. Chapter (referenced section) then isolates what unitary dynamics forces about probability: fine-graining uniqueness at $`q = 2`$, monotone envariance, native cyclotomic frame rigidity, multi-trial concentration, Quantum Zeno freezing, and the Zero-Axiom Impossibility Theorem showing that orthogonal subspace additivity is the minimal one-axiom floor while single-shot $`|c_k|^2`$ sampling remains an explicit base postulate. Because decoherence and Quantum Darwinism in Chapter (referenced section) split the single global present into classical record branches, Chapter (referenced section) turns immediately to the next question inside any branch: how strong subadditivity carves sharp, non-overlapping subject boundaries into a canonical rooted forest, isolates felt polarity via Qualia Independence (Axiom E), and classifies five reversible agency architectures around the $`\ge 18^D`$ hyperbolic scratch-wake sink. Every foliation, impossibility, laminarity, and agency theorem below is machine-checked in Lean 4.35.0 and stands independently of any experience-first premise.

---

## One Present

Part III completed the exact eight-layer beat $`U`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ and left the link-field architectural fork open alongside bare $`U`$. Before introducing dynamical gauge links or field-theoretic extensions, we test what a single reversible local beat already guarantees for relativistic time, causal order, and quantum nonlocality. A discrete universe updated by one global beat invites an immediate objection from relativity: if every dock steps in lockstep on a universal clock, the rule appears to single out a preferred rest frame and spacetime slicing. A reversible automaton with no history archive raises a second question about time: if past states are never stored anywhere, what grounds the past, and can distant regions advance asynchronously without signaling faster than one hop per beat?

Factoring the hyperbolic stream of $`U`$ into pairwise commuting two-slot facet swaps dissolves any rigid global clock at the circuit level. Arbitrary warped Cauchy surfaces advance asynchronously and produce the identical amplitude state on every overlapping slice. Inside this causal order, $`U`$ obeys a strict one-hop Lieb-Robinson cone with zero superluminal tail, exact partial-trace no-signaling, exact discrete interference and evanescent tunneling, and a sharp separation between bare unconfined dilution and confined or collimated Bell nonlocality.

### One Present

> **Intuition (No Stored Past Road):** 
An invertible local rule needs no external history ledger. Inverting the beat from the present amplitude state determines every earlier state uniquely, with nothing stored outside the current configuration. In Vibe Theory, reality is never a growing block laying a permanent road behind an advancing edge: there is only one present, the full global amplitude state on the fixed infinite honeycomb $`\{3,4,3,4\}`$.

Two foundational rulings set the ontology of time and state. First, the mesh is the entire fixed infinite honeycomb $`\{3,4,3,4\}`$, never a finite patch growing new blocks. What remains finite at every moment is the localized disturbance away from the neutral quiescent mesh state $`\lvert V_1 \rangle`$, which is an exact fixed point ($`U \lvert V_1 \rangle = \lvert V_1 \rangle`$). Because $`U`$ is invertible over $`\mathbb{Z}[\zeta_9][1/6]`$ from the present state alone, the past is not an archived slab behind the present. It is the exact backward implication $`U^{-t}\lvert \Psi \rangle`$.

Second, the present is the complete quantum amplitude vector, with no keyed classical path selecting one history. Outcomes and local histories are internal correlations inside that one amplitude state . Dropping hidden trajectories removes classical path-picking paradoxes while placing the burden of relativistic slicing, definite probabilities, and bounded observers directly on unitary dynamics.

### Foliation Invariance

> **Intuition (Why Warped Clocks Still Agree):** 
Two distinct facets of the same dock touch disjoint pairs of boundary slots. Exchanging slots across facet $`e_1`$ and then across facet $`e_2`$ acts on disjoint degrees of freedom, so $`\mathrm{SWAP}_{e_1}`$ and $`\mathrm{SWAP}_{e_2}`$ commute identically. Neighborhoods on $`\{3,4,3,4\}`$ can therefore advance asynchronously along arbitrary warped slices so long as no dock runs more than one beat ahead of an adjacent neighbor.

On $`\{3,4,3,4\}`$, docks are indexed by elements $`g \in O^+(4,1;\mathbb{Z}[\sqrt{2}])`$ of the Coxeter group, each carrying $`24`$ boundary slots $`a \in \{0,\dots,23\}`$ paired into $`12`$ antipodal lines by $`\mathrm{opp}(a)`$. Transport across facet $`a`$ shifts $`g \mapsto g k_a`$ ($`k_a k_{\mathrm{opp}(a)} = I_5`$, $`\det k_a = -1`$, Theorem (referenced section)). Define the directed facet-mating map

$

\phi(g, a) = \bigl(g k_a,\; \mathrm{opp}(a)\bigr).

$

Because $`\mathrm{opp}(\mathrm{opp}(a)) = a`$ with $`\mathrm{opp}(a) \neq a`$ and $`k_a k_{\mathrm{opp}(a)} = I_5`$, $`\phi`$ is a fixed-point-free involution partitioning all directed slots of infinite $`\{3,4,3,4\}`$ into pairwise-disjoint undirected two-slot facet edges $`e = \{(g, a), \phi(g, a)\}`$. Let $`\mathrm{SWAP}_e`$ be the Fock unitary exchanging the two slots of edge $`e`$, let $`R`$ reverse antipodal slots inside every dock, and let $`L_g`$ denote the seven-layer on-site unitary block at dock $`g`$ with dressed gate $`W_g = L_g \circ R_g`$:

$

S = R \circ E_{\mathrm{swap}},
 
U = R \circ \bigl(E_{\mathrm{swap}} \circ W\bigr) \circ R,
 
U^T = R \circ \bigl(E_{\mathrm{swap}} \circ W\bigr)^T \circ R,

$

where $`E_{\mathrm{swap}} = \prod_e \mathrm{SWAP}_e`$. Because $`[R_g, L_g] = 0`$, $`[W_{g_1}, W_{g_2}] = 0`$ ($`g_1 \neq g_2`$), $`[W_g, \mathrm{SWAP}_e] = 0`$ ($`g \notin e`$), and $`[\mathrm{SWAP}_{e_1}, \mathrm{SWAP}_{e_2}] = 0`$ for every $`e_1 \neq e_2`$ (even sharing a dock), elementary dock updates $`V(g, n)`$ and edge swaps $`X(e, n)`$ form a local Mazurkiewicz trace order:

$

V(g, n) \prec X(e, n) \prec V(g, n + 1)   (g \in e).

$

A discrete spacelike Cauchy cut assigns integer local clocks $`\tau_V(g)`$ obeying the $`1`$-Lipschitz bound $`|\tau_V(u) - \tau_V(v)| \le 1`$ across every adjacent edge $`e = \{u, v\}`$, with $`\tau_X(e) \in \{\max(\tau_V(u), \tau_V(v)) - 1, \min(\tau_V(u), \tau_V(v))\}`$.

**Theorem (Discrete Tomonaga-Schwinger Foliation Invariance).** 

On infinite $`\{3,4,3,4\}`$ over $`\mathbb{Z}[\zeta_9][1/6]`$, the following hold unconditionally:

- Every two-slot facet swap $`\mathrm{SWAP}_e`$ is an orientation-independent unitary involution commuting with every distinct $`\mathrm{SWAP}_{e'}`$ ($`e' \neq e`$) and every non-incident dressed gate $`W_g`$ ($`g \notin e`$).
- Any two valid topological schedules $`\pi_1, \pi_2`$ executing the same finite causal lower set under (referenced equation) between the same initial and final $`1`$-Lipschitz Cauchy cuts produce the identical Fock vector $`\mathcal{U}(\pi_1)\psi = \mathcal{U}(\pi_2)\psi`$.
- On any bounded-support state inside $`B(R_0)`$, a flat cylindrical block of height $`T`$ agrees identically with synchronous global evolution $`U^T \psi`$.
- Every elementary event ($`W_g`$ or $`\mathrm{SWAP}_e`$) and every valid schedule strictly conserves both total signed charge $`Q`$ (sector $`0_V`$) and total unsigned occupancy activity $`N_{\mathrm{occ}}`$ (sector $`0_D`$, with $`N_{\mathrm{occ}} = 0 \iff c = V_1`$ and $`0_D \subsetneq 0_V`$) while fixing $`\lvert V_1 \rangle`$.

**Proof.** 
Because $`\phi`$ is a fixed-point-free involution, distinct edges act on disjoint slots, proving part (1). For part (2), the Diamond Non-Interference Lemma moves the leading event of $`\pi_1`$ across independent predecessors in $`\pi_2`$ step by step to the front, closing induction on schedule length. Part (3) joins (referenced equation) with Theorem (referenced section) so active edges stay inside the cylinder. Part (4) checks each local stencil and slot swap against $`\sum \tau_s`$, $`\sum |\tau_s|`$, and $`V_1`$.

\resizebox{\textwidth}{!}{

}

*Relativistic causal structure of $`U`$ on ${3,4,3,4*
$. (a) Two spacelike-separated causal diamonds $`\mathrm{L}`$ (at dock $`g_1`$) and $`\mathrm{R}`$ (at dock $`g_3`$) lie on the same warped $`1`$-Lipschitz slice $`\Sigma_1`$, where commuting facet swaps bridging adjacent dock columns guarantee that executing left-then-right ($`\pi_1`$) or right-then-left ($`\pi_2`$) produces the identical state on $`\Sigma_2`$ (Theorem (referenced section)). (b) Disturbances inside $`B(R_0)`$ stay strictly inside the $`c = 1`$ cone $`B(R_0 + t)`$ with zero tail while spacelike $`U_B`$ leaves $`\rho_A`$ invariant (Theorem (referenced section)).}

Every $`1`$-Lipschitz Cauchy cut across $`\{3,4,3,4\}`$ holds a valid complete present with no preferred slicing at the circuit level. A sharp physical distinction remains: as Part VI audits quantitatively, radiative one-loop speed splitting on a single fixed spatial lattice still requires dynamical multi-frame Lorentz protection in the infrared.

### Causal Cones

Unlike continuous Hamiltonian spin systems, whose Lieb-Robinson bounds permit an exponentially decaying tail outside the light cone, a discrete circuit of one-dock gates and one-hop facet swaps cuts off superluminal leakage identically.

**Theorem (Exact Light Cone and Partial-Trace No-Signaling).** 

Let $`U`$ act on $`\{3,4,3,4\}`$, and let $`\mathcal{H}_A \otimes \mathcal{H}_B`$ split spacelike regions:

- **Strict one-hop cone.** If $`\psi`$ differs from $`\lvert V_1 \rangle`$ only inside Coxeter ball $`B(R_0)`$, then for every $`t \ge 0`$,

$

\mathrm{supp}\bigl(U^t \psi\bigr) \subseteq B(R_0 + t),

$

with strictly zero amplitude beyond graph distance $`R_0 + t`$.
- **Complex partial-trace no-signaling.** For any bipartite state $`\rho`$ and local unitaries $`U_A, U_B`$ ($`U_B^\dagger U_B = I_B`$),

$

\mathrm{Tr}_B\!\left((U_A \otimes U_B) \rho (U_A^\dagger \otimes U_B^\dagger)\right) = U_A \mathrm{Tr}_B(\rho) U_A^\dagger,

$

leaving Alice's reduced density matrix identically invariant under $`U_B`$ (and symmetrically for $`\rho_B`$ under $`U_A`$).

**Proof.** 
Each beat applies strictly on-site gates $`L_g`$ fixing empty docks followed by one-hop facet shifts $`S`$, yielding (referenced equation) by induction on $`t`$. Cyclicity of the partial trace over an orthonormal basis of $`\mathcal{H}_B`$ cancels $`U_B^\dagger U_B = I_B`$ identically, proving (referenced equation).

Exact $`c = 1`$ containment guarantees that finite-ball computations agree bit for bit with the infinite honeycomb until the wave front reaches the ball boundary. Converting one dock per beat into meters per second remains an external dimensional calibration.

### Interference and Tunneling

> **Intuition (Exact Waves and Barriers Over Cyclotomic Arithmetic):** 
A discrete rule over $`\mathbb{Z}[\zeta_9][1/6]`$ does not behave like classical billiard balls. Cyclotomic phases interfere constructively and destructively with zero floating-point drift, and a mass gap inside a barrier turns oscillatory cosines into hyperbolic cosines whose transmission decays across nine decades.

A single excitation traveling along an antipodal line obeys the full coin $`C = C_{1/2}^2`$ (Eq. (referenced equation)) followed by one-hop shifts. Inside the causal window $`m + 2t \le L`$, this walk matches a periodic flat $`D_4`$ line identically while separating from a dephased classical random walk by $`L_1 = 0.5625`$ already at beat $`3`$. Composing $`C`$ with the phase gate $`P_\omega = \mathrm{diag}(1, \omega)`$ produces $`W_1 = \omega^2 C P_\omega \in \mathrm{SU}(2)`$ with $`\mathrm{Tr}(W_1) = 1/2`$. Setting $`M = 2 W_1`$ yields the integer trace recurrence $`s_{n+2} = s_{n+1} - 4 s_n`$ ($`s_0 = 2, s_1 = 1`$), forcing odd trace $`s_n \equiv 1 \pmod 2`$ for every $`n \ge 1`$ and hence infinite order in $`PSU(2)`$. Joined with its conjugate $`W_2 = P_\omega W_1 P_\omega^\dagger`$ ($`\Vert [W_1, W_2]\Vert _F^2 = 27/4`$), the two native matrices generate a dense subgroup of $`\mathrm{SU}(2)`$.

Even without external phase gates, multi-excitation collisions inside unmodified bare $`U`$ implement exact discrete interferometry. On the six-dimensional subspace $`\mathrm{path}(2) \otimes \mathrm{role}(3)`$ over $`\mathbb{Z}[\omega][1/6]`$, a three-step unitary splitter $`U_{\mathrm{tot}} = U_3 U_2 U_1`$ maps $`\lvert 0, 0 \rangle`$ into $`\mathbb{Z}[\omega][1/2]`$ with exact $`(1/2, 1/2)`$ port balance. Inserting a relative $`\pi`$ phase and recombining steers $`100\%`$ of probability between output ports as an exact discrete Mach-Zehnder interferometer. Two excitations meeting at a balanced splitter reproduce Hong-Ou-Mandel destructive interference  governed by the permanent visibility

$

\mathcal{V}_{\mathrm{BS}} = 1 - \frac{|\mathrm{perm}(U)|^2}{|U_{00}|^4 + |U_{01}|^4},

$

with single-occupancy ternary slots requiring distinct roles or adjacent ports in place of bosonic $`\lvert 2, 0 \rangle`$. At higher occupancy, bare multi-particle collisions also reach continuous gate universality: three full spectator lines at one dock catalyze the bare $`\Phi_{\mathrm{odd}}`$ phase gate $`L_7`$ ($`\mathrm{Tr}(L_7 C) = -5/4`$, dense in $`\mathrm{SU}(2)`$), while bare $`M_{\mathrm{meet}}`$ collisions inside a three-excitation decoherence-free subspace close the $`80`$-dimensional Lie algebra $`\mathfrak{su}(9)`$ and generate universal $`\mathrm{SU}(4)`$ logic inside bare $`U`$.

Coined discrete walks also reproduce quantum barrier tunneling directly in algebra, with no differential equations . A $`1+1`$D discrete Dirac walk with mass angle $`m`$ obeys the dispersion law $`\cos E = \cos m \cos k`$, where $`E`$ is the quasienergy. For energies inside the mass gap ($`|\cos E| > |\cos m|`$), no real wavevector $`k`$ solves the dispersion relation. Setting $`k = i\kappa`$ converts the oscillatory wave into an exponentially decaying evanescent tail with exact attenuation rate

$

\cosh \kappa = \frac{\cos E}{\cos m}.

$

Live unitary evolution matches (referenced equation) across nine decades of transmission decay in the companion code. Raising an electrostatic potential step across the Dirac gap flips attenuation into relativistic Klein penetration exceeding $`0.80`$, compared with mass-barrier transmission below $`0.10`$. The same exact arithmetic extends to $`3+1`$ dimensions: a strictly finite-range $`\mathbb{Z}[\zeta_9][1/6]`$ chiral domain wall of depth $`N = 24`$  carries unit winding $`(\nu_0, \nu_\pi) = (1, 0)`$ at $`\Gamma`$ across a $`24^3`$ Brillouin grid ($`13{,}824`$ momenta), binding a left-handed Weyl mode on boundary layer $`0`$ while suppressing mirror tunneling to layer $`23`$ below $`10^{-25}`$ (exact zero at $`\Gamma`$).

### Bell Nonlocality

Local hidden-variable models assigning pre-existing $`\pm 1`$ outcomes obey $`|a_0 b_0 + a_0 b_1 + a_1 b_0 - a_1 b_1| = 2`$, capping classical mixtures at the CHSH ceiling $`|S_{\mathrm{LHV}}| \le 2`$ . Allowing shared-past correlations across a fraction $`\eta_{\mathrm{sp}}`$ of trials relaxes that ceiling only to $`|S| \le \min(4, 2 + 2\eta_{\mathrm{sp}})`$, staying strictly below Tsirelson's quantum bound $`2\sqrt{2}`$ whenever $`\eta_{\mathrm{sp}} \le 41/100 < \sqrt{2} - 1`$ .

On an open lattice, however, winning a Bell test without loopholes requires more than strong correlation among particles that happen to arrive. If detectors discard missed trials, a local classical recipe can fake Bell violations simply by staying silent whenever measurement settings disagree. Closing this detection loophole forces every missed arrival to count as a fixed outcome (say $`+1`$), which sets a strict minimum per-arm arrival fraction $`\eta`$ before any quantum state can cross $`S > 2`$.

**Theorem (Garg-Mermin and Eberhard Detection Thresholds).** 

Over $`\mathbb{R}`$, for any symmetric per-arm arrival efficiency $`\eta \in [0, 1]`$:

- On a maximally entangled state, the unconditioned Garg-Mermin CHSH value

$

S_{\mathrm{GM}}(\eta) = 2\sqrt{2} \eta^2 + 2(1 - \eta)^2

$

strictly exceeds $`2`$ if and only if $`\eta > \eta_{\mathrm{GM}} = 2/(1 + \sqrt{2}) = 2(\sqrt{2} - 1) \approx 0.8284`$.
- On the tilted state $`\lvert \psi(r) \rangle = (\lvert 00 \rangle - r \lvert 11 \rangle)/\sqrt{1 + r^2}`$ ($`r > 0`$) at $`\tan^2 \theta = r`$, the Eberhard value

$

S_{\mathrm{Eb}}(r, \eta) = 2 + \frac{4 \eta r^2}{1 + r^2}\!\left(\frac{\eta(3 + r)}{1 + r} - 2\right)

$

strictly exceeds $`2`$ iff $`\eta > 2(1 + r)/(3 + r)`$, achievable for some $`r > 0`$ iff $`\eta > 2/3`$.
- Any unconfined isotropic $`k = 0`$ wave in spatial dimension $`d \ge 2`$ obeys $`\eta_{\mathrm{iso}} \le 1/(2d) \le 1/4 < 2/3`$ ($`\eta \le 1/24`$ on $`24`$-port bare $`U`$), failing both thresholds unconditionally.

**Proof.** 
Factoring $`S_{\mathrm{GM}}(\eta) - 2 = 2\eta((1 + \sqrt{2})\eta - 2)`$ proves part (1). In (referenced equation), $`4\eta r^2/(1 + r^2) > 0`$ forces $`\eta(3 + r) > 2(1 + r)`$, whose infimum over $`r > 0`$ is $`2/3`$. Comparing $`1/(2d)`$ and $`1/24`$ against $`2/3`$ yields part (3). All three inequalities are formally certified in Lean 4.35.0.

*Bell-CHSH nonlocality across bare unconfined propagation, $`1`$D bound doublons, confining link flux tubes, and engineered waveguides on ${3,4,3,4*
$ .}

\setlength{\tabcolsep}{4.0pt}

lccc>{\raggedright\arraybackslash}X@{}}

Transport regime & Efficiency $`\eta`$ & Uncond. $`S`$ & Eberhard $`J`$ & Loophole status 

Bare unconfined isotropic $`U`$ ($`4`$D / $`3`$D) & $`1/24`$, $`1/12`$ & $`< 2.0000`$ & $`< 0`$ & Blocked ($`\eta \ll 2/3`$) 

Bare open-line ballistic ($`t = 32\text{-}256`$) & postselected & $`2.8273\text{-}2.8278`$ & N/A & Stalls $`7\{\times\}10^{-4}`$ below $`2\sqrt{2}`$ 

Bare $`U`$ $`1`$D distinct-role doublon & $`0.9872`$ & $`2.7569`$ & $`+3.29\{\times\}10^{-2}`$ & Clears GM & Eberhard ($`1`$D) 

Confining dynamical link flux tube & $`> 0.85`$ & $`2.6650`$ & $`> 0`$ & Receiver-free past binding gap 

Engineered waveguide ($`\varepsilon_{\mathrm{hop}} = 0`$) & $`1.0000`$ & $`2.8284`$ & $`> 0`$ & Saturates Tsirelson $`2\sqrt{2}`$ 

Table (referenced section) draws a sharp physical boundary. Unmodified bare $`U`$ spreads isotropically in $`3`$D and $`4`$D space and drops far below the Eberhard floor, while even postselected single-line packets stall slightly below $`2\sqrt{2}`$. Three confinement mechanisms clear both detection thresholds cleanly. Purely inside bare $`U`$, exact $`1`$D distinct-role $`M_{\mathrm{meet}}`$ doublons over $`\mathbb{Z}[\omega][1/13]`$ travel $`36`$ beats with zero off-line leakage and exceed both bounds. Adding confining dynamical gauge links binds color-neutral mesons past the binding gap $`\Delta_{\mathrm{bind}} > g^2/2`$ with detuned visibility $`0.9953`$, while engineered waveguide defects saturate Tsirelson's bound (alongside bare-$`M_{\mathrm{meet}}`$ decoherence-free analyzers reaching $`2.8262`$). Unconditioned isotropic $`3`$D Bell transport from unmodified bare $`U`$ alone remains open.

### Universal Unitarity

Strict universal unitarity sets a direct experimental discriminator against objective-collapse models such as Ghirardi-Rimini-Weber (GRW), Continuous Spontaneous Localization (CSL), and Di\'{o}si-Penrose gravitational collapse. Whenever a collapse process randomly localizes a particle's wave function to a narrow width $`r_C`$, the uncertainty principle forces a compensating kick in momentum, injecting a steady anomalous heating power into every isolated mass. At the standard localization scale $`r_C = 10^{-7}\text{ m}`$, any nonzero collapse rate $`\lambda_{\mathrm{CSL}} > 0`$ enforces the nucleon heating floor

$

P_{\mathrm{heat}} = \frac{3\hbar^2}{4 m_N^2 r_C^2} \lambda_{\mathrm{CSL}}

$

and degrades macroscopic interferometric visibility. As Table (referenced section) records, Vinante micro-cantilevers, Majorana and Gran Sasso X-ray bounds, and LISA Pathfinder cap $`\lambda_{\mathrm{CSL}} \le 2.0 \times 10^{-11}\text{ s}^{-1}`$, excluding Adler's enhanced CSL rate while leaving standard GRW open to nanoparticle interferometry. The beat $`U`$ predicts $`\lambda_{\mathrm{CSL}} = 0`$, zero anomalous heating, and unit visibility once environmental decoherence is removed. Any verified detection of fundamental collapse ($`\lambda_{\mathrm{CSL}} > 0`$) would refute it directly.

*Strict universal unitarity ($\lambda_{\mathrm{CSL*
} = 0$) versus spontaneous-collapse benchmarks at $`r_C = 10^{-7}\text{ m}`$ against experimental ceilings .}

\setlength{\tabcolsep}{4.0pt}

lccc>{\raggedright\arraybackslash}X@{}}

Model / Bound & Rate $`\lambda`$ ($`\mathrm{s}^{-1}`$) & Heating ($`\mathrm{W/kg}`$) & $`10^8\text{ amu}`$ vis. & Experimental status 

Adler enhanced CSL & $`1.0 \times 10^{-8}`$ & $`3.02 \times 10^{-9}`$ & $`0.0000`$ & Excluded (cantilever / X-ray) 

Vinante cantilever bound & $`\le 2.0 \times 10^{-11}`$ & $`6.05 \times 10^{-12}`$ & N/A & Tightest mechanical ceiling 

Standard GRW benchmark & $`1.0 \times 10^{-16}`$ & $`3.02 \times 10^{-17}`$ & $`0.3754`$ & Open (nanoparticle test) 

Unitary $`\{3,4,3,4\}`$ beat $`U`$ & $`0`$ & $`0`$ & $`1.0000`$ & Unexcluded (falsified if $`\lambda > 0`$) 

> **Scope (Verification Scope and Dimensional Calibration):** 
Foliation invariance, strict $`c = 1`$ containment, partial-trace no-signaling, evanescent attenuation, and Garg-Mermin/Eberhard bounds are formally proved in Lean 4.35.0 and cross-checked in the companion verification code. Lattice-to-SI calibration of one dock per beat into meters per second remains external, and unconditioned isotropic $`3`$D Bell transport from unmodified bare $`U`$ remains open.

Refusing a collapse operator leaves the foundational question of probability wide open. If the global state vector always evolves linearly, what fixes the weights attached to decohered branches, and how much of the Born rule does unitarity alone determine? Chapter (referenced section) locates that exact boundary.

---

## The Born Measure

Unitary evolution preserves the $`L^2`$ Hilbert-space norm of every pure state, yet never specifies on its own which rule maps complex amplitudes to branch probabilities. Classic derivations close that gap with distinct postulates: Gleason imposes frame-function additivity in dimension three or higher , Everett imposes relative-state additivity , Deutsch and Wallace impose decision-theoretic rationality , and Zurek derives uniform weights from bipartite entanglement-assisted invariance (envariance) .

This chapter isolates the exact operational boundary of what unitary dynamics over $`\mathbb{Z}[\zeta_9][1/6]`$ forces and cannot force. Orthogonal fine-graining additivity, envariance with monotone extension, and adjoining a single native $`\mathbb{Z}[\zeta_9][1/6]`$ gate ($`H_3`$ or $`C_{1/2}`$) to signed permutations each force the Born exponent $`q = 2`$ uniquely, while Chernoff-Hoeffding concentration separates $`q = 2`$ exponentially from every deformed $`L^q`$ law across $`N`$ trials. Conversely, explicit signed-permutation and reduced-density countermodels prove zero-axiom impossibility, isolating orthogonal subspace additivity as the minimal one-axiom floor and marking single-shot $`|c_k|^2`$ sampling as an explicit base postulate alongside unitary einselection and Quantum Darwinism.

### Fine-Graining Defect

> **Intuition (Why Unequal Coins Expose Rival Probability Rules):** 
A balanced $`50/50`$ quantum coin producing $`(1/\sqrt{2}, 1/\sqrt{2})`$ masks every difference among $`L^q`$ rules and branch counting. Switching to the bare Eisenstein half-coin $`C_{1/2}`$ or full coin $`C = C_{1/2}^2`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ yields unequal squared weights $`(3/4, 1/4)`$ and $`(1/4, 3/4)`$. Subdividing one branch secretly into $`m`$ equal orthogonal sub-branches leaves its total probability invariant if and only if the exponent equals $`2`$.

Over $`\mathbb{Z}[\zeta_9][1/6]`$, the bare half-coin $`C_{1/2}`$ and full coin $`C = C_{1/2}^2`$ defined in Eq. (referenced equation) of Chapter (referenced section) carry exact unequal squared moduli $`|(C_{1/2})_{00}|^2 = |C_{01}|^2 = 3/4`$ and $`|(C_{1/2})_{01}|^2 = |C_{00}|^2 = 1/4`$. For nonzero $`\psi \in \mathbb{R}^n`$ and $`q \in \mathbb{R}`$, define the normalized $`L^q`$ weight $`w_q(\psi)_i = |\psi_i|^q / \sum_j |\psi_j|^q`$ and the $`q = 0`$ counting weight $`w_0(\psi)_i = |\mathrm{supp}(\psi)|^{-1}`$ on $`\psi_i \neq 0`$ (zero otherwise). Given $`(a, b)`$ with $`a, b > 0`$ and $`m \ge 1`$, the $`m`$-way isometric refinement divides branch $`0`$ into $`m`$ orthogonal sub-branches:

$

S_m(a, b) = \Bigl(\underbrace{\frac{a}{\sqrt{m}},\;\dots,\;\frac{a}{\sqrt{m}}}_{m\text{ copies}},\; b\Bigr) \in \mathbb{R}^{m+1},
 
W_q^{\mathrm{split}}(m, a, b) = \sum_{k=0}^{m-1} w_q\bigl(S_m(a, b)\bigr)_k.

$

**Theorem (Orthogonal Fine-Graining Uniqueness).** 

Let $`a, b > 0`$, $`q \in \mathbb{R}`$, and $`m \ge 1`$:

- $`S_m(a, b)`$ is an exact $`L^2`$ isometry, and the fine-graining defect $`\Delta_q = W_q^{\mathrm{split}} - W_q^{\mathrm{coarse}}`$ obeys

$

\Delta_q(m, a, b) = \frac{a^q b^q \bigl(m^{1 - q/2} - 1\bigr)}{\bigl(m^{1 - q/2} a^q + b^q\bigr)\bigl(a^q + b^q\bigr)}.

$

- For $`q > 0`$, $`\Delta_q(m, a, b) = 0`$ for all $`m \ge 2`$ iff $`q = 2`$, already on the single bare coin state $`(1/2, \sqrt{3}/2)`$.
- For branch counting ($`q = 0`$) and $`m \ge 2`$, splitting inflates weight strictly by $`\Delta_0(m, a, b) = (m - 1)/(2(m + 1)) > 0`$.

**Proof.** 
Each split copy contributes $`(a/\sqrt{m})^q = m^{-q/2} a^q`$, giving $`W_q^{\mathrm{split}} = m^{1 - q/2} a^q / (m^{1 - q/2} a^q + b^q)`$ and subtracting $`a^q/(a^q + b^q)`$ yields (referenced equation). Since $`a^q b^q > 0`$ and the denominator is positive, $`\Delta_q = 0`$ forces $`m^{1 - q/2} = 1`$, hence $`q = 2`$ for $`m \ge 2`$. At $`q = 0`$, $`m/(m + 1) - 1/2 = (m - 1)/(2(m + 1))`$.

*Exact $`L^q`$ fine-graining defects at $`m = 4`$ on $`(3/5, 4/5)`$ and the bare coin state $(1/2, \sqrt{3*
/2)$ .}

\setlength{\tabcolsep}{4.8pt}

crrrrrr@{}}

 & \multicolumn{3}{c}{Pythagorean state $`(3/5, 4/5)`$, $`m = 4`$} & \multicolumn{3}{c}{Coin state $`(1/2, \sqrt{3}/2)`$, $`m = 4`$} 

\cmidrule(lr){2-4}\cmidrule(lr){5-7}
$`q`$ & $`W_q^{\mathrm{coarse}}`$ & $`W_q^{\mathrm{split}}`$ & Exact defect $`\Delta_q`$ & $`W_q^{\mathrm{coarse}}`$ & $`W_q^{\mathrm{split}}`$ & Defect $`\Delta_q`$ 

$`0`$ & $`1/2`$ & $`4/5`$ & $`+3/10 = +0.3000`$ & $`0.5000`$ & $`0.8000`$ & $`+0.3000`$ 

$`1`$ & $`3/7`$ & $`3/5`$ & $`+6/35 \approx +0.1714`$ & $`0.3660`$ & $`0.5359`$ & $`+0.1699`$ 

$`2`$ & $`9/25`$ & $`9/25`$ & $`0 = \phantom{+}0.0000`$ & $`0.2500`$ & $`0.2500`$ & $`0.0000`$ 

$`3`$ & $`27/91`$ & $`27/155`$ & $`-1728/14105 \approx -0.1225`$ & $`0.1614`$ & $`0.0878`$ & $`-0.0736`$ 

$`4`$ & $`81/337`$ & $`81/1105`$ & $`-62208/372385 \approx -0.1671`$ & $`0.1000`$ & $`0.0270`$ & $`-0.0730`$ 

Table (referenced section) and Figure (referenced section)(a) show the exact zero crossing at $`q = 2`$: exponents $`q < 2`$ manufacture probability from idle ancilla splits ($`\Delta_q > 0`$), while $`q > 2`$ erase probability ($`\Delta_q < 0`$).

\resizebox{\textwidth}{!}{

}

*Exact separation of Born weighting from rival rules. (a) Fine-graining defect $`\Delta_q(4)`$ (Theorem (referenced section)) crossing zero uniquely at $`q = 2`$. (b) Zero-axiom separation ledger contrasting $`w_2`$ against signed-permutation countermodels $`w_0, w_1, w_4`$ and the single-party no-signaling countermodel $\mu_{\mathrm{sq*
}$ (Theorem (referenced section)).}

### Envariance

Theorem (referenced section) eliminates every $`L^q`$ power law with $`q \neq 2`$, yet leaves open non-power-law maps $`\mu : [0, 1] \to \mathbb{R}`$ of squared amplitudes. Zurek's envariance framework removes the power-law ansatz . Suppose Alice and Bob hold matched sealed cards whose labels agree on every draw, and Alice secretly swaps her cards on her side of the table. If Bob can completely undo her swap by shuffling only his own cards, then the joint state never changed, proving that Alice's cards cannot differ in probability. On an equal-magnitude quantum Schmidt state $`|\Psi\rangle_{\mathrm{SE}} = \sum_{i=0}^{M-1} c_i |s_i\rangle_S |e_i\rangle_E`$, any system swap $`U_S`$ is undone identically by a compensating environment unitary $`U_E`$. Inside $`\mathbb{Z}[\omega][1/2]`$, this symmetry acts directly on a two-branch coin state and its four-branch equal-norm refinement via $`\mathrm{diag}(I_3, Z_3 F_3)`$ on $`\mathrm{path}(2) \otimes \mathrm{role}(3)`$:

$

2 |\Psi_2\rangle = (1 + \omega)|0, 0\rangle + (1 - \omega)|1, 1\rangle,
 
2 |\Psi_4\rangle = (1 + \omega)|0, 0\rangle - (1 + \omega)|3, 3\rangle + |4, 4\rangle + \omega |5, 5\rangle.

$

All $`36`$ phase pairs in $`\mathbb{Z}_6 \times \mathbb{Z}_6`$ fix $`|\Psi_2\rangle`$ identically (eliminating relative-phase dependence), and all $`24`$ permutations of $`S_4`$ admit compensating exact $`\mathbb{Z}[\omega]`$ unitaries fixing $`|\Psi_4\rangle`$.

**Theorem (Envariance and Monotone Extension).** 

Let $`M \ge 1`$, $`K \ge 0`$, and let $`\mu : \mathbb{R} \to \mathbb{R}`$ map squared amplitudes to weights. The following hold:

- Every normalized $`w : \{0, \dots, M-1\} \to \mathbb{R}`$ invariant under $`S_M`$ satisfies $`w_i = 1/M`$.
- Any integer counts $`c_0, \dots, c_{K-1}`$ summing to $`M`$ admit a fiber partition $`\alpha : \{0, \dots, M-1\} \to \{0, \dots, K-1\}`$ with $`|\alpha^{-1}(j)| = c_j`$, forcing $`\sum_{b \in \alpha^{-1}(j)} w_b = c_j / M`$ under orthogonal fiber additivity (giving $`(1/4, 3/4)`$ on $`C`$ and $`(3/4, 1/4)`$ on $`C_{1/2}`$).
- If $`\mu(m/n) = m/n`$ for all integers $`0 \le m \le n`$ ($`n \ge 1`$) and $`\mu`$ is monotone on $`[0, 1]`$, then $`\mu(x) = x`$ for every real $`x \in [0, 1]`$ without assuming continuity, covering both $`6`$-adic Eisenstein norms and irrational norms in $`\mathbb{Z}[2\cos(2\pi/9)][1/6]`$.

**Proof.** 
Transpositions $`\tau_{ij} \in S_M`$ force $`w_j = w_i`$, hence $`w_i = 1/M`$ and fiber sum $`c_j / M`$. If $`\mu(x) \neq x`$ at some $`x \in [0, 1]`$, choose $`N \ge 1`$ with $`1/N < |\mu(x) - x|`$ by the Archimedean property and bracket $`m/N \le x \le \min(N, m + 1)/N`$. Monotonicity then forces $`|\mu(x) - x| \le 1/N`$, a contradiction.

### Cyclotomic Subgroups

While signed pointer permutations $`B_n \cong S_n \ltimes \{\pm 1\}^n`$ leave every $`L^q`$ functional unchanged, adjoining a single native $`\mathbb{Z}[\zeta_9][1/6]`$ gate breaks every $`q \neq 2`$ exponent immediately. Write $`(H_3)_{j,k} = -s_3 \omega^{jk}`$ with $`s_3 = (\omega - \omega^2)/3 = (2\omega + 1)/3 \in \mathbb{Z}[\zeta_9][1/6]`$ ($`\overline{s_3} s_3 = 1/3`$), noting that the sign-flipped variant $`M_3 = -H_3`$ carries identical moduli. Acting on $`e_0 = (1, 0, 0)`$, $`H_3`$ produces equal squared moduli $`(1/3, 1/3, 1/3)`$, while half-coin $`C_{1/2}`$ maps $`(1, 0)`$ to $`(3/4, 1/4)`$. Alongside these gates, consider three orthonormal qutrit frames in $`\mathbb{R}^3`$: the standard basis $`E_{\mathrm{std}}`$, the Hadamard frame $`E_{\mathrm{had}} = \{(1/\sqrt{2}, 1/\sqrt{2}, 0), (1/\sqrt{2}, -1/\sqrt{2}, 0), (0, 0, 1)\}`$, and the symmetric trihedral frame $`E_{\mathrm{tri}}`$ containing $`(1/\sqrt{3}, 1/\sqrt{3}, 1/\sqrt{3})`$.

**Theorem (Cyclotomic Subgroup and $`\mathbb{R}^3`$ Frame Rigidity).** 

Over $`\mathbb{Z}[\zeta_9][1/6]`$ and $`\mathbb{R}^3`$, adjoining a single native gate removes all $`q \neq 2`$ exponents:

- Every signed permutation $`u \in B_n`$ preserves $`\sum_j |\psi_j|^q`$ and $`|\mathrm{supp}(\psi)|`$ identically for every $`q \in \mathbb{R}`$.
- Adjoining $`H_3`$ (equivalently $`M_3 = -H_3`$) alone or half-coin $`C_{1/2}`$ alone locks the exponent uniquely to $`q = 2`$:

$

\sum_{j=0}^{2} \bigl|(H_3 e_0)_j\bigr|^q = 3^{1 - q/2} = 1 \iff q = 2,
 
\left(\frac{3}{4}\right)^{q/2} + \left(\frac{1}{4}\right)^{q/2} = 1 \iff q = 2,

$

with explicit $`H_3`$ defects $`\sqrt{3} - 1`$ ($`q = 1`$), $`-2/3`$ ($`q = 4`$), and $`+2`$ ($`q = 0`$), and $`C_{1/2}`$ defects $`(\sqrt{3} - 1)/2`$ ($`q = 1`$), $`-3/8`$ ($`q = 4`$), and $`+1`$ ($`q = 0`$).
- Across orthonormal triples $`(e_0, e_1, e_2)`$ in $`\mathbb{R}^3`$, frame-function additivity

$

\sum_{a=0}^{2} \bigl|\langle \psi, e_a \rangle\bigr|^q = 1   (\forall \|\psi\|_2 = 1)

$

holds iff $`q = 2`$ (Parseval additivity), with explicit failures $`2^{1 - q/2}`$ on $`(e_0, E_{\mathrm{had}})`$ and $`3^{1 - q/2}`$ on $`(w_0, E_{\mathrm{std}})`$ for $`q \neq 2`$.

**Proof.** 
Signed permutations permute coordinates and flip signs, preserving $`|\psi_j|^q`$ and support count. Exact $`\mathbb{Z}[\zeta_9][1/6]`$ multiplication gives $`H_3^\dagger H_3 = I_3`$ and $`|(H_3 e_0)_j|^2 = 1/3`$, yielding $`3^{1 - q/2} = 1 \iff q = 2`$, while $`(3/4)^{q/2} + (1/4)^{q/2}`$ decreases strictly across $`q \in \mathbb{R}`$ and hits $`1`$ uniquely at $`q = 2`$. In $`\mathbb{R}^3`$, the orthogonal frame matrix $`E`$ obeys $`E^T E = I_3`$, proving Parseval additivity at $`q = 2`$, while $`(e_0, E_{\mathrm{had}})`$ gives $`2^{1 - q/2} = 1 \iff q = 2`$. All three parts are formally certified in Lean 4.35.0.

Theorem (referenced section) realizes the discrete algebraic heart of Gleason's theorem  inside $`\mathbb{Z}[\zeta_9][1/6]`$: a single native non-permutation generator excludes every non-quadratic power law once unnormalized frame additivity is required.

### Concentration and Zeno

Repeating an unequal coin across $`N`$ independent trials turns single-trial gaps into exponential divergence. On outcome strings $`x \in \{0, 1\}^N`$ with empirical frequency $`f_N(x) = N^{-1}\sum_{t=0}^{N-1} x_t`$, factoring the denominator $`(p^{q/2} + (1 - p)^{q/2})^N`$ identifies every $`L^q`$ product weight as an exact Bernoulli product $`W_{q,N}(p, x) = B_N(p_q(p), x)`$ centered on the deformed frequency

$

p_q(p) = \frac{p^{q/2}}{p^{q/2} + (1 - p)^{q/2}},
 
p_q(p) = p \iff q = 2   (p \in (0, 1) \setminus \{1/2\}).

$

Frequent intermediate checks produce the opposite extreme: because a quantum amplitude departs from its starting state only quadratically over a short interval, checking it repeatedly resets that tiny quadratic drift back to zero on every step and freezes the transition, the Quantum Zeno effect.

**Theorem (Multi-Trial Concentration and Quantum Zeno Freezing).** 

Let $`p \in [0, 1]`$, $`N \ge 1`$, and $`\varepsilon > 0`$:

- **Chernoff-Hoeffding and Chebyshev concentration.** Under $`B_N(p, \cdot)`$, $`\mathbb{E}[f_N] = p`$, $`\mathrm{Var}(f_N) = p(1 - p)/N`$, and

$

\sum_{|f_N(x) - p| \ge \varepsilon} B_N(p, x) \le \min\biggl\{\frac{p(1 - p)}{N\varepsilon^2},\; 2 e^{-2 N \varepsilon^2}\biggr\}.

$

- **Exponential off-band drift.** At coin $`C`$ ($`p = 1/4`$), $`p_0 = 1/2`$, $`p_1 = 1/(1 + \sqrt{3}) > 7/20`$, and $`p_4 = 1/10`$, forcing $`W_{4,N}`$ and $`W_{1,N}`$ on the Born band $`|f_N(x) - 1/4| \le 1/20`$ below $`2 e^{-2N/100}`$ and $`2 e^{-2N/400}`$.
- **Bernoulli Quantum Zeno freezing.** From $`(1 - \delta)^N \ge 1 - N\delta`$, any short-time bound $`p_{\mathrm{step}} \ge 1 - c T^2 / N^2`$ yields $`p_{\mathrm{step}}^N \ge 1 - c T^2 / N > 1 - \varepsilon`$ for $`N > c T^2 / \varepsilon`$, suppressing leakage $`N`$-fold relative to coherent quadratic growth $`N^2 \delta`$. Checking between the two $`C_{1/2}`$ layers of $`C = C_{1/2}^2`$ lifts single-beat survival from $`1/4`$ to $`(3/4)^2 = 9/16`$.

**Proof.** 
Setting $`r(u) = p e^u/(1 - p + p e^u)`$ and $`\varphi(u) = u^2/8 + pu - \ln(1 - p + p e^u)`$ gives $`\varphi(0) = \varphi'(0) = 0`$ and $`\varphi''(u) = (r(u) - 1/2)^2 \ge 0`$, proving Hoeffding's lemma $`(1 - p)e^{-tp} + pe^{t(1 - p)} \le e^{t^2/8}`$ . Raising to the $`N`$-th power at $`t = \pm 4\varepsilon`$ proves (referenced equation) alongside Chebyshev via Markov's inequality. Part (2) applies (referenced equation) to $`B_N(p_q(1/4), x)`$, and part (3) applies Bernoulli's inequality at $`\delta = c T^2/N^2`$.

*Exhaustive $2^{20*
 = 1{,}048{,}576$-amplitude trial statistics at $`N = 20`$ on full coin $`C`$ ($`p = 1/4`$) and half-coin $`C_{1/2}`$ ($`p = 3/4`$), giving Born-band ($`|f_{20} - p| \le 0.05`$) and tail ($`|f_{20} - p| \ge 0.10`$) weights (equal across $`C`$ and $`C_{1/2}`$ by $`p \leftrightarrow 1 - p`$ mirror symmetry) .}

\setlength{\tabcolsep}{4.6pt}

crrrrrrr@{}}

 & \multicolumn{2}{c}{Mean $`\mathbb{E}_q[f_{20}]`$} & & \multicolumn{2}{c}{Born band ($`\le 0.05`$)} & \multicolumn{2}{c}{Tail ($`\ge 0.10`$)} 

\cmidrule(lr){2-3}\cmidrule(lr){5-6}\cmidrule(lr){7-8}
$`q`$ & Coin $`C`$ & Coin $`C_{1/2}`$ & $`\mathrm{Var}_q(f_{20})`$ & Coin $`C`$ & Coin $`C_{1/2}`$ & Coin $`C`$ & Coin $`C_{1/2}`$ 

$`0`$ & $`0.5000`$ & $`0.5000`$ & $`0.012500`$ & $`0.0564`$ & $`0.0564`$ & $`0.9436`$ & $`0.9436`$ 

$`1`$ & $`0.3660`$ & $`0.6340`$ & $`0.011603`$ & $`0.3266`$ & $`0.3266`$ & $`0.6734`$ & $`0.6734`$ 

$`2`$ & $`0.2500`$ & $`0.7500`$ & $`0.009375`$ & $`0.5606`$ & $`0.5606`$ & $`0.4394`$ & $`0.4394`$ 

$`3`$ & $`0.1614`$ & $`0.8386`$ & $`0.006767`$ & $`0.3761`$ & $`0.3761`$ & $`0.6239`$ & $`0.6239`$ 

$`4`$ & $`0.1000`$ & $`0.9000`$ & $`0.004500`$ & $`0.1306`$ & $`0.1306`$ & $`0.8694`$ & $`0.8694`$ 

Table (referenced section) confirms Theorem (referenced section) across all $`1{,}048{,}576`$ amplitudes at $`N = 20`$ to $`< 10^{-13}`$: the Born-band weight peaks sharply at $`q = 2`$ ($`0.5606`$) while $`q = 0`$ falls to $`0.0564`$ and $`q = 4`$ drops to $`0.1306`$, with identical band and tail columns between $`C`$ and $`C_{1/2}`$ reflecting exact $`p \leftrightarrow 1 - p`$ outcome relabeling mirror symmetry.

### Zero-Axiom Impossibility

> **Intuition (Why Unitary Symmetry Alone Cannot Ban Rival Rules):** 
Every uniqueness theorem above relied on one extra bridge: orthogonal subspace additivity or frame additivity. Attempting to drop that axiom and derive $`|c_k|^2`$ from basis-level unitarity and no-signaling alone fails provably: explicit non-Born rules satisfy every basis symmetry and even local-unitary no-signaling while assigning wrong coin probabilities.

Call $`W : \mathbb{R}^n \to \mathbb{R}^n`$ a *unitary basis weight rule* when every unit vector obeys nonnegativity, normalization, zero-amplitude vanishing, and signed pointer-permutation equivariance $`W(U_{\sigma, s}\psi)_{\sigma(i)} = W(\psi)_i`$ across $`B_n`$. On bipartite states $`\psi(a, b)`$ with reduced $`L^2`$ marginal $`w_A(a) = \sum_b |\psi(a, b)|^2`$, define also the single-party nonlinear reduced-density rule

$

\mu_{\mathrm{sq}}(\psi)(a) = \frac{w_A(a)^2}{\sum_{a'} w_A(a')^2} = \frac{\bigl(\sum_b |\psi(a, b)|^2\bigr)^2}{\sum_{a'} \bigl(\sum_b |\psi(a', b)|^2\bigr)^2}.

$

**Theorem (Zero-Axiom Impossibility and QCA Microcausality Dichotomy).** 

For every dimension $`n \ge 2`$, the explicit countermodels separate strictly:

- **Signed-permutation countermodels.** Rules $`w_2, w_0, w_1, w_4`$ all satisfy the four basis-level axioms across $`B_n`$ ($`440/440`$ operators of $`B_2, B_3, B_4`$ verified at $`0.0`$ error), yet separate strictly on $`\psi_{\mathrm{coin}} = (1/2, \sqrt{3}/2)`$:

$

w_2(\psi_{\mathrm{coin}})_0 = \frac{1}{4},
 
w_0(\psi_{\mathrm{coin}})_0 = \frac{1}{2},
 
w_1(\psi_{\mathrm{coin}})_0 = \frac{1}{1 + \sqrt{3}},
 
w_4(\psi_{\mathrm{coin}})_0 = \frac{1}{10}.

$

- **Raw $`L^4`$ signaling violation.** On the bipartite state $`a|0,0\rangle + b|1,1\rangle`$ ($`a, b > 0`$), applying the vacuum-fixing half-coin $`C_{1/2}`$ on Bob's site (fixing the empty state $`|0\rangle_B`$ while splitting the occupied state $`|1\rangle_B`$ onto two antipodal slots with squared weights $`3/4`$ and $`1/4`$) leaves the $`q = 2`$ marginal invariant while shifting Alice's raw $`L^4`$ marginal superluminally by

$

\Delta_{\mathrm{sig}}^{(4)}(a, b) = \frac{3 a^4 b^4}{\bigl(8 a^4 + 5 b^4\bigr)\bigl(a^4 + b^4\bigr)} > 0   (+9.5744%\text{ at }(3/5, 4/5)).

$

- **Single-party reduced-density countermodel $`\mu_{\mathrm{sq}}`$.** Rule (referenced equation) obeys exact normalization, zero-vanishing, all $`576`$ $`W(F_4)^+`$ symmetries on $`A`$, and exact spacelike no-signaling under every local real orthogonal gate $`I_A \otimes V_B`$. Yet $`\mu_{\mathrm{sq}}`$ breaks multipartite joint-to-marginal consistency ($`\sum_b P_{AB}(a, b) \neq \mu_{\mathrm{sq}}(a)`$ by $`0.095744`$, ruling it out as a consistent multipartite generalized probabilistic theory) and violates orthogonal additivity on $`(3/5, 4/5)`$ ($`81/1105 \neq 81/337 \neq 9/25`$).

**Proof.** 
Signed permutations leave $`|\psi_i|^q`$ and support cardinality invariant while giving (referenced equation) directly. Under $`I_A \otimes (C_{1/2})_B`$, $`a^4`$ stays fixed on $`|0,0\rangle`$ while $`b^4 \mapsto ((3/4)^2 + (1/4)^2) b^4 = (5/8) b^4`$ across Bob's two occupied antipodal slots, shifting $`a^4/(a^4 + b^4)`$ to $`8a^4/(8a^4 + 5b^4)`$ and yielding (referenced equation). Because $`V_B^T V_B = I`$ fixes $`w_A(a) = \langle \psi_a, \psi_a \rangle`$, $`\mu_{\mathrm{sq}}`$ is strictly non-signaling under $`I_A \otimes V_B`$, while $`m = 4`$ splitting on $`(3/5, 4/5)`$ produces $`81/1105 \neq 81/337 \neq 9/25`$ and joint-to-marginal discrepancy $`0.095744`$.

Figure (referenced section)(b) displays the resulting floor: pointer-basis symmetry admits $`w_0, w_1, w_4`$, and local-unitary no-signaling still admits single-party $`\mu_{\mathrm{sq}}`$. Orthogonal subspace additivity is the minimal one-axiom bridge forcing $`w_2(\psi)_i = |\psi_i|^2`$ uniquely.

### Einselection

Classical facts look objective inside linear quantum evolution because the surrounding environment acts like a photocopier, stamping many redundant copies of a system's preferred pointer state across neighboring bath docks. Under this Quantum Darwinism mechanism , independent observers who each intercept only a small fragment of the bath recover virtually identical records of the system without ever disturbing it directly.

To model that broadcasting cleanly, couple a system sequentially to $`M`$ fresh bath docks via a pointer-commuting controlled unitary $`[U_{\mathrm{ctrl}}, Z_S \otimes I_B] = 0`$ rotating the bath by $`\arccos \gamma`$ on $`\lvert 1 \rangle_S`$ ($`\gamma^2 + s^2 = 1`$). Exact partial-trace iteration in Lean 4.35.0 proves that pointer diagonals remain invariant ($`\rho_{aa}(M) = \rho_{aa}(0)`$), off-diagonal coherences vanish exponentially,

$

\bigl|\rho_{01}(M)\bigr| = |\gamma|^M \bigl|\rho_{01}(0)\bigr| \longrightarrow 0   (|\gamma| < 1),

$

$`X`$-basis purity decays as $`(1 + \gamma^{2M})/2 \to 1/2`$ (versus full retention at $`\gamma = 1`$), and multi-trial concentration persists under weak bath bias $`|\delta| \le \varepsilon/4`$ with tail bound $`\le 2\exp(-2N(\varepsilon - |\delta|)^2)`$.

Across $`n_{\mathrm{env}} = 10`$ recording docks ($`2{,}048`$-dimensional pure state, $`\cos(\pi/3) = 1/2`$, formally certified in Lean 4.35.0), exact partial traces obey $`I(S : F) + I(S : F^c) = 2 H(S)`$ and reach the Quantum Darwinism plateau : off-diagonal coherence falls to $`2^{-11} = 4.88 \times 10^{-4}`$, a three-dock fragment captures $`I(S : F_3) = 0.9887`$ bits, five docks reach $`0.999999`$ bits, and all ten docks recover $`1.999999`$ bits (error $`3.33 \times 10^{-16}`$, against zero information in the decoupled control and ceiling $`R_\delta \le 2`$ for Haar-scrambled states).

> **Scope (Why Single-Shot Born Sampling Remains Posited):** 
Unitary dynamics selects pointer bases, broadcasts records redundantly (cross-checked in the companion verification code), and forces $`|c_k|^2`$ uniquely once orthogonal subspace additivity is imposed. Neither envariance nor concentration derives single-shot collapse onto one outcome. Under Ruling 8 of Vibe Theory, the global present is selfless unitary amplitude while subjects inhabit decohered record branches weighted operationally by $`|c_k|^2`$ as an explicit base postulate. Demonstrating rule-grown pointer bases directly inside interacting many-body $`\{3,4,3,4\}`$ dynamics remains open.

Inside a single decohered branch, two structural questions remain: what draws sharp, non-overlapping boundaries around integrated subjects, and how can localized systems deliberate and steer outcomes inside reversible dynamics? Chapter (referenced section) answers both.

---

## Laminar Subjects

Inside a decohered branch of one unitary present, two structural questions stand directly in front of any experience-based physics. First, what draws the boundary of a unified subject without inventing an ad-hoc exclusion rule? Any cluster of docks inside $`\{3,4,3,4\}`$ is entangled with its neighborhood, so without a clean theorem, overlapping clusters could simultaneously claim to be half-merged subjects. Second, how can a localized subsystem inside a strictly reversible, deterministic automaton weigh counterfactual futures, steer outcomes by internal valence, and repair errors without drowning in discarded memory or breaching relativistic no-signaling?

Strong subadditivity answers the boundary question with a three-line laminarity proof yielding a unique canonical rooted forest, universal rotated Petz Markov blankets, branch-resolved unity, and an exact three-regime split-brain phase diagram. After deriving the hyperbolic boundary-dominance no-go theorem alongside its three escape routes and establishing model-theoretic independence of felt valence (Axiom E), we classify five reversible agency architectures around the $`\ge 18^D`$ scratch-wake sink and audit discrete $`\mathbb{F}_3`$ persistence on $`B_2`$ and $`B_3`$ against the remaining open base stresses.

### Quantum Laminarity

> **Intuition (Why Strong Subadditivity Forbids Half-Overlapping Subjects):** 
Suppose two subsystems $`A`$ and $`B`$ share a proper overlap $`Y = A \cap B`$. For $`A`$ to be more tightly bound internally than coupled to its exterior, $`Y`$ must bind strongly to $`A \setminus B`$, while simultaneous autonomy of $`B`$ forces $`Y`$ to bind strongly to $`B \setminus A`$. Yet every correlation between $`A \setminus B`$ and $`B \setminus A`$ counts as exterior leakage for both regions. Strong subadditivity makes it algebraically impossible for both cuts to exceed their exterior coupling at once: autonomous subsystems must be either completely disjoint or cleanly nested.

Let $`V`$ be a finite set of quantum degrees of freedom in joint state $`\rho_V`$ relative to a fixed microscopic tensor-product factorization (selected by the local $`\{3,4,3,4\}`$ dock and slot gate structure of $`U`$). Write $`S(X) = -\mathrm{Tr}(\rho_X \log_2 \rho_X)`$ in bits, $`I(U : W) = S(U) + S(W) - S(UW)`$, and $`I(U : W \mid C) = S(UC) + S(WC) - S(C) - S(UWC)`$. For any $`A \subseteq V`$ with $`|A| \ge 2`$ and $`A^c = V \setminus A`$, define internal binding, external coupling, and strict autonomy by

$

B_{\mathrm{int}}(A) = \min_{\substack{A_1 \cup A_2 = A 
 A_1, A_2 \neq \emptyset}} I(A_1 : A_2),
 
E_{\mathrm{ext}}(A) = I(A : A^c),
 
\mathrm{Aut}(A) \iff B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A).

$

**Theorem (Unconditional Quantum Laminarity).** 

Let $`S : \mathcal{P}(V) \to \mathbb{R}`$ obey strong subadditivity (SSA), $`S(A \cup B) + S(A \cap B) \le S(A) + S(B)`$ :

- Partitioning $`V`$ into disjoint regions $`X = A \setminus B`$, $`Y = A \cap B`$, $`Z = B \setminus A`$, and $`W = V \setminus (A \cup B)`$ satisfies

$
\begin{aligned}

\bigl(E_{\mathrm{ext}}(A) + E_{\mathrm{ext}}(B)\bigr) &- \bigl(I(X : Y) + I(Y : Z)\bigr) \nonumber

&= 2 I(X : Z \mid Y) + I(XY : W \mid Z) + I(YZ : W \mid X).

\end{aligned}
$

- If $`A`$ and $`B`$ are both strictly autonomous, then $`A \cap B = \emptyset`$, $`A \subseteq B`$, or $`B \subseteq A`$. The autonomous cuts form a unique canonical rooted forest relative to $`(V, S)`$ with zero partial overlap.
- **Non-aggregation and relabeling equivariance.** Disjoint nonempty $`M_1, M_2`$ with $`I(M_1 : M_2) \le E_{\mathrm{ext}}(M_1 \cup M_2)`$ never form an autonomous union $`M_1 \cup M_2`$. Every bijection $`e : V \to V'`$ of the microscopic index set preserves SSA and $`\mathrm{Aut}(A)`$ identically: $`\mathrm{Aut}_{e_* S}(e(A)) \iff \mathrm{Aut}_S(A)`$.

**Proof.** 
Expanding $`E_{\mathrm{ext}}(A) = I(XY : ZW)`$ and $`E_{\mathrm{ext}}(B) = I(YZ : XW)`$ cancels single-region entropies and gives (referenced equation) (the Lean formalization swaps labels $`X \leftrightarrow Y`$ identically). If $`A`$ and $`B`$ properly overlap, $`X, Y, Z`$ are nonempty and SSA makes the right side of (referenced equation) nonnegative. By (referenced equation), $`B_{\mathrm{int}}(A) + B_{\mathrm{int}}(B) \le I(X : Y) + I(Y : Z) \le E_{\mathrm{ext}}(A) + E_{\mathrm{ext}}(B)`$, contradicting strict autonomy. Testing cut $`(M_1, M_2)`$ and functoriality of bijections prove part (3).

Two caveats define the exact scope of Theorem (referenced section). Dropping $`E_{\mathrm{ext}}`$ destroys laminarity (requiring only $`B_{\mathrm{int}} > 0`$ permits overlaps on four-qubit entangled states). Likewise, part (3) guarantees equivariance under site relabelings of the fixed dock factorization $`V`$, not under arbitrary global Hilbert-space rotations that scramble local subsystems. On an irreducible four-qutrit GHZ state, no proper subset is autonomous and the whole system $`V`$ is the sole root unit.

### Markov Blankets

Classical Markov blankets break down on entangled states because a Bell pair $`|\Phi^+\rangle_{IE} \otimes |0\rangle_B`$ shares conditional mutual information $`I(I : E \mid B) = 2`$ bits directly across a trivial blanket $`B`$. Rotated Petz recovery replaces exact classical screening with a quantitative test: it asks how accurately a recovery map acting on the blanket $`B`$ alone can reconstruct the exterior $`E`$ without inspecting the interior $`I`$. Across decohered branches, an equally important failure arises through Holevo washout: averaging incompatible branch records together makes internal coherence look like random noise leaked to the environment, eroding apparent unity until the state is conditioned on a single branch.

**Theorem (Rotated Petz Recovery and Split-Brain Regimes).** 

Let $`(I, B, E)`$ partition $`V`$ under an SSA entropy functional with $`S(\emptyset) = 0`$. The following hold:

- **Universal rotated Petz recovery.** Data processing gives $`0 \le I(I : E \mid B) \le \min(I(I \cup B : E), I(I : B \cup E))`$, tightened to $`I(I : E \mid B) < I(I : B)`$ when $`I \cup B`$ is autonomous. Under the universal rotated Petz map $`\mathcal{R}_{\mathrm{rot}}`$  with kernel $`\beta_0(t) = (\pi/2)/(\cosh(\pi t) + 1)`$, root Uhlmann fidelity $`F_{\mathrm{root}}(\rho, \sigma) = \mathrm{Tr}\sqrt{\sqrt{\rho}\sigma\sqrt{\rho}}`$ obeys

$

F_{\mathrm{root}}\!\left(\rho_{IBE},\; (\mathrm{id}_I \otimes \mathcal{R}_{\mathrm{rot}})(\rho_{IB})\right)
\ge \exp\!\left(-\frac{I_{\mathrm{nats}}(I : E \mid B)}{2}\right) = 2^{-I_{\mathrm{bits}}(I : E \mid B)/2},

$

forcing $`F_{\mathrm{root}} = 1`$ iff $`I(I : E \mid B) = 0`$ and saturating $`F_{\mathrm{root}} = 1/2`$ on $`|\Phi^+\rangle_{IE} \otimes |0\rangle_B`$.
- **Branch-resolved unity and Holevo washout.** Across orthogonal record branches $`\rho_{AE} = \sum_i p_i (\rho_{AE_{\mathrm{bath}}}^{(i)} \otimes |i\rangle\langle i|_{E_{\mathrm{rec}}})`$ whose subsystem branch states $`\rho_A^{(i)}`$ on $`A = X \cup Y`$ are mutually orthogonal (so $`\chi(A) = H(p)`$), with Shannon entropy $`H(p)`$ and cut Holevo quantities $`\chi(X), \chi(Y)`$,

$
\begin{aligned}

I(X : Y)_{\mathrm{uncond}} &= \sum_i p_i I(X : Y)_i + \chi(X) + \chi(Y) - H(p), \nonumber

E_{\mathrm{ext,uncond}} &= H(p) + \sum_i p_i e_i,

\end{aligned}
$

shifting the cut margin by $`-H(p) - \delta_H`$ ($`\delta_H = H(p) - \chi(X) - \chi(Y)`$). Whenever $`\chi(X) + \chi(Y) < 2 H(p)`$ (in particular $`\delta_H \ge 0`$), unconditioned mixtures suffer strict washout ($`+3/5 \to -2/5`$ in a two-branch Lean witness, and $`-0.6107`$ bits on a five-qubit sweep), requiring branch conditioning.
- **Graded unity and three-regime split-brain diagram.** Setting $`U_{\mathrm{unity}}(A) = \mathrm{clamp}((B_{\mathrm{int}}(A) - E_{\mathrm{ext}}(A))/C_{\mathrm{cut}}, 0, 1) \in [0, 1]`$ ($`C_{\mathrm{cut}} > 0`$) gives $`U_{\mathrm{unity}}(A) > 0 \iff \mathrm{Aut}(A)`$ and strict monotonic anesthesia decay under both linear attenuation $`(1 - p)`$ and nonlinear six-qubit depolarizing noise. For hemispheres $`L, R`$ with baseline internal binding $`b_H > 2 e_H`$, exterior leakage $`e_H`$, callosal coupling $`c = I(L : R)`$, and monogamy slope $`\alpha \ge 0`$ ($`\alpha = 0`$ additive, $`\alpha = 1/2`$ in the six-qubit toy model below),

$

M_{\mathrm{macro}} = \min(c, b_H) - 2 e_H,
 
M_{\mathrm{micro}}(\alpha) = b_H - e_H - (1 + \alpha) c

$

yield three exact regimes: *Unified* ($`c > 2 e_H, (1 + \alpha)c \ge b_H - e_H`$, $`\{W\}`$), *Nested* ($`2 e_H < c, (1 + \alpha)c < b_H - e_H`$, $`L, R \subset W`$), and *Split* ($`0 \le c \le 2 e_H, (1 + \alpha)c + e_H < b_H`$, $`\{L\}, \{R\}`$ with callosotomy lift $`+(1 + \alpha)c`$).

**Proof.** 
Part (1) applies SSA to $`(I \cup B, B \cup E)`$ and $`e^{-x} \ge 1 - x`$. For part (2), mutual orthogonality of the subsystem branch states $`\rho_A^{(i)}`$ forces $`\chi(A) = H(p)`$ and exact block-diagonal entropy additivity $`S(\rho_A) = H(p) + \sum_i p_i S(\rho_A^{(i)})`$, which combined with $`\chi(X) = S(\rho_X) - \sum_i p_i S(\rho_X^{(i)})`$ and $`\chi(Y) = S(\rho_Y) - \sum_i p_i S(\rho_Y^{(i)})`$ yields (referenced equation). Part (3) reads off the sign intervals of (referenced equation).

\resizebox{\textwidth}{!}{

}

*Exact structural boundaries of unified subjects. (a) Strong subadditivity eliminates partial overlap (Theorem (referenced section)), leaving a unique canonical laminar forest. (b) Sweeping callosal mutual information $`c = I(L : R)`$ in a minimal six-qubit information-theoretic toy model illustrating Eq. (referenced equation) ($`\alpha = 1/2`$, $`e_H = 0.246`$, $`b_H = 1.877`$, cut capacity $C_{\mathrm{cut*
} = 2.0$ bits) traverses Split, Nested, and Unified phases with unity gain $`+0.8153`$ (Theorem (referenced section)).}

Figure (referenced section) illustrates both results together. As a minimal information-theoretic toy model of Eq. (referenced equation) (rather than a biophysical cortex simulation), a pure six-qubit sweep ($`\alpha = 1/2`$, cut capacity $`C_{\mathrm{cut}} = 2.0`$ bits) shows that severing the callosal link ($`c : 2.0 \to 0`$) lifts $`M_{\mathrm{micro}}`$ by $`+3.0`$ bits ($`+2.0`$ from eliminating exterior coupling plus $`+1.0`$ released from entanglement monogamy), lifting hemisphere graded unity from $`0`$ to $`(1.877 - 0.246)/2.0 = +0.8153`$.

### Hyperbolic Escape

On $`\{3,4,3,4\}`$, the Steinberg recurrence $`N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}`$ (Theorem (referenced section)) forces the outer shell fraction $`N_D / |B_D| > 17/18 \approx 0.9444`$ for every $`D \ge 1`$ (converging to $`(\lambda - 1)/\lambda \approx 0.9453`$). Both the single-dock ratio $`24 / N_D`$ and wall-cut ratio $`5^D / N_D`$ fall strictly below $`1/13`$ for all $`D \ge 2`$, ruling out strict autonomy on any uniformly coupled hyperbolic bulk ball (formally proved in Lean 4.35.0). Three exact mechanisms escape this no-go bound.

**Selective coupling contrast.** 
Raising internal-to-external coupling strictly past the boundary-to-cut factor ($`w_{\mathrm{int}}/w_{\mathrm{ext}} > \mathrm{bdy}/c_{\mathrm{int}}`$) restores $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$ directly at fixed scale.

**Flat ${4,3,4** $ horosphere plus $`O(1/L^2)`$ shielding.}
On an $`L \times L \times L`$ cubic block inside the flat $`3`$D horosphere $`\{4,3,4\}`$, the surface-to-bisection ratio drops from $`18^D`$ to $`6`$ while the surface-to-volume ratio $`6/L`$ vanishes with $`L`$. Because isolating one corner site caps singleton-inclusive $`B_{\mathrm{int}}(A) \le 2\log_2 d = O(1)`$ against surface leakage $`6 L^2 w_{\mathrm{ext}}`$, macroscopic singleton-inclusive autonomy additionally requires boundary shielding driving $`w_{\mathrm{ext}} = O(1/L^2)`$ or coarse-grained macro-blocks.

**Holographic $`[[24, 1, 8]]_3`$ stabilizer shielding.** 
On the full-$`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ code (developed in Chapter (referenced section)), exact distance $`d = 8`$ forces strictly zero logical leakage $`I(L : E) = 0`$ across all $`536{,}155`$ boundary erasures of weight $`|E| \le 7`$, setting $`E_{\mathrm{ext}} = 0`$ until weight $`8`$ hits a logical support.

Dynamical persistence across beats obeys a parallel commutant dichotomy: for any unitary $`U`$ and orthogonal projector $`P`$,

$

\mathrm{Tr}\bigl([U, P]^\dagger [U, P]\bigr) = 2 \mathrm{Tr}\bigl(P U (I - P) U^\dagger\bigr),
 
\bigl\|[U^T, P]\bigr\|_F \le T \bigl\|[U, P]\bigr\|_F.

$

Subspaces persist forever iff $`[U, P] = 0`$. Inside bare $`U`$, the $`M_{\mathrm{meet}}`$ decoherence-free subspace and the $`s = 0`$ code sector under isolated $`M_{\mathrm{pair}}`$ have zero escape, whereas global $`M_{\mathrm{pair}}`$ breaks $`18/23`$ stabilizers of $`[[24, 1, 8]]_3`$ and homogeneous $`U`$ disperses unshielded packets ballistically.

### Qualia Independence

On the five-dimensional register $`\mathcal{H}_{\mathrm{int}} = \mathrm{span}\{\lvert \mathrm{vac} \rangle, \lvert V_+ \rangle, \lvert V_- \rangle, \lvert Q_+ \rangle, \lvert Q_- \rangle\}`$ with charge conjugation $`\mathcal{C}`$ fixing $`\lvert \mathrm{vac} \rangle`$ and swapping $`\lvert V_+ \rangle \leftrightarrow \lvert V_- \rangle`$ and $`\lvert Q_+ \rangle \leftrightarrow \lvert Q_- \rangle`$, the diagonal operators $`Q = \mathrm{diag}(0, 0, 0, +1, -1)`$ and $`V = \mathrm{diag}(0, +1, -1, 0, 0)`$ satisfy $`\mathcal{C} Q \mathcal{C} = -Q`$, $`\mathcal{C} V \mathcal{C} = -V`$, $`\mathrm{Tr}(V) = \mathrm{Tr}(Q) = 0`$, $`V Q = 0`$, and $`\mathrm{Tr}(V Q) = 0`$ (and likewise $`Q_{\mathrm{pair}} = \tau_1 + \tau_2`$, $`V_{\mathrm{pair}} = \tau_1 - \tau_2`$ on two slots). Every $`\mathcal{C}`$-fixed state, including $`\lvert V_1 \rangle`$, carries identically zero valence while localized subjects carry nonzero $`\mathcal{C}`$-odd valence inside the charge-neutral sector.

Yet third-person structure alone never forces whether $`+1`$ feels pleasant, painful, or absent. Call a predicate $`\Phi`$ on model pairs $`\langle \mathrm{Phys}, Q_{\mathrm{exp}} \rangle`$ *third-person physical* when it depends solely on $`\mathrm{Phys}`$, and let $`M_{\mathrm{pos}}, M_{\mathrm{inv}}, M_{\mathrm{null}}`$ assign positive, inverted, and null polarity over identical dynamics.

**Theorem (Model-Theoretic Qualia Independence and Axiom E).** 

Over canonical $`\{3,4,3,4\}`$ dynamics (formally proved in Lean 4.35.0):

- Every third-person physical predicate $`\Phi`$ obeys the exact equivalence

$

\Phi(M_{\mathrm{pos}}) \iff \Phi(M_{\mathrm{inv}}) \iff \Phi(M_{\mathrm{null}}).

$

- On the $`24`$-slot $`D_4`$-root dock system under a $`\mathcal{C}`$-equivariant triality step, outer triality $`\phi \in W(F_4)^+`$ ($`\phi^3 = I`$) defines an exact $`50`$-step dynamical isomorphism across $`8`$ trajectories between live ($`E_{\mathrm{live}}`$), zombie ($`E_{\mathrm{zombie}}`$), and inverted ($`E_{\mathrm{flipped}}`$) extensions with zero observable difference ($`\max |\Delta O| = 0`$) and zero commutation drift while valence differs identically on every charged trajectory ($`255/255`$ steps).
- Under the $`\mathcal{C}`$-odd qutrit generator $`H_{\mathcal{C}} = \mathrm{diag}(0, +1, -1)`$, symmetric logarithmic derivative quantum Fisher information gives $`F_Q = 0`$ on $`\lvert 0 \rangle`$ and $`\mathcal{C}`$-symmetric mixtures versus $`F_Q = 5/9`$ ($`\mathrm{SU}(3)`$-invariant to $`< 10^{-13}`$) on a localized asymmetric subject, while fixing felt polarity uniquely requires adjoining Axiom E.

**Proof.** 
Since $`M_{\mathrm{pos}}, M_{\mathrm{inv}}, M_{\mathrm{null}}`$ share $`\mathrm{Phys}`$, any predicate ignoring $`Q_{\mathrm{exp}}`$ evaluates identically on all three. Part (2) verifies $`\phi \circ \mathrm{step} = \mathrm{step} \circ \phi`$ and $`W(F_4)^+`$-invariant dock observables across $`50`$ steps, and part (3) diagonalizes $`\rho`$ to evaluate $`F_Q`$.

Theorem (referenced section) establishes Postulate Independence directly: all mathematical and computational theorems stand independently of the experience-first premise, and Axiom E is isolated cleanly as the minimal model-theoretic bridge fixing subjective polarity.

### Agency Architectures

> **Intuition (Why Hyperbolic Space Sustains Reversible Deliberation):** 
A reversible automaton cannot erase a scratch register without exporting its entropy . Inside a closed flat box, exported bits bounce off the walls and saturate memory. On $`\{3,4,3,4\}`$, every outward radial step enters a shell at least $`18`$ times larger than the last, draining scratch wake exponentially faster than it returns.

Five reversible agency architectures classify what linear dynamics, local extensions, collapse, and two-boundary constraints allow (formally certified in Lean 4.35.0):

 **Architecture I (Open-Sink Counterfactual Self-Steering, Primary).**
A $`1{,}215`$-dimensional bijective permutation unitary $`U_{\mathrm{agent}} = U_{\mathrm{export}} \circ U_{\mathrm{act}} \circ U_{\mathrm{val}} \circ U_{\mathrm{sense}}`$ conserves total charge, resets sensors every cycle, and lifts a neutral register in a balanced environment monotonically as $`\langle V \rangle_t = 1 - 2^{-t}`$ ($`0`$ under sensing ablation, $`-1/2`$ under global $`\mathcal{C}`$-conjugation). Extending sensing to internal deliberation, the $`3^9 = 19{,}683`$-dimensional unitary circuit

$

U_{\mathrm{cf}} = U_{\mathrm{export}} \circ U_{\mathrm{route}} \circ U_{\mathrm{cmp}} \circ U_{\mathrm{prevR}} \circ U_{\mathrm{prevL}},
 
\mathrm{cmp} = \mathrm{sgn}\bigl(v(p_L) - v(p_R)\bigr) \in \{0, 1, 2\},

$

previews two futures reversibly, routes motor actions across all $`9/9`$ outcome pairs, and vents scratch wake into radial shells $`|\partial B_D| \ge 18^D`$ ($`q_{\mathrm{hot}} \le 18^{-D}`$). Respecting the exact no-contraction bound (merging $`|S|`$ states requires bath size $`|S| \le m`$), this sink holds $`d = 3`$ QEC below threshold ($`p_L < p`$ at $`p = 1/50`$ for $`D \ge 2`$) and sustains positive boundary margin $`M(t) > 0`$ for all $`t \ge 0`$, whereas a heated closed box saturates ($`p_{L,\mathrm{code}}(p, 1/2) \ge 1/2`$) and hits $`M(t) \le 0`$ at beat $`9`$.

 **Architecture III (Pre-Decoherence Coherent Steering, Primary).**
Before environmental entanglement diagonalizes a decision register, linear phase kickback concentrates Born weight from $`1/2`$ to $`1`$ inside unchanged $`U`$. Over $`\mathbb{Z}[\zeta_9][1/6]`$, the ternary Fourier gate $`M_3 = -H_3`$ ($`(M_3)_{j,k} = s_3 \omega^{jk}`$, $`s_3 = (\omega - \omega^2)/3`$) focuses normalized valence-tagged states $`\psi_v(k) = \overline{s_3}\omega^{-kv}`$ strictly onto $`(M_3 \psi_v)_j = \delta_{j,v}`$ with exact unitarity and zero remote signaling across any entangled environment. On $`U_{\mathrm{coh}} = (H \otimes I_2)\mathrm{CZ}_{\mathrm{val}}`$, off-diagonal attenuation $`1 - \gamma`$ obeys exact linear decay

$

P(\gamma) = 1 - \frac{\gamma}{2}   (\gamma \in [0, 1]),

$

dropping from $`1`$ to $`1/2`$ at full decoherence ($`\gamma = 1`$), where Architecture I dominates.

 **Architecture II (Bubble-Gated Iso-Action Fork, Quarantined Extension).**
Granting contracausal microstate branching strictly inside coherent bubbles via $`\mathcal{F}(\emptyset) = \{I_4\}`$ and $`\mathcal{F}(B) = \{V \in M_4(\mathbb{Q}) : V^T V = I_4, [V, Q_B] = [V, H_0] = 0\}`$ preserves vacuum determinism, Born norm, state-independent no-signaling over every commutative ring, and choice-independent sink recovery $`W_{\mathrm{ctrl}}`$. Yet any pure-state selector $`V(\psi) \in \{I_2, X\}`$ conditioned on $`|\Phi^+\rangle`$ signals superluminally at trace distance $`D_{\mathrm{tr}}(\rho'_A(Z), \rho'_A(X)) = 1/2`$ , expected valence on $`\rho_{\mathrm{mix}}`$ has zero gradient across $`\mathcal{F}(B)`$, equal-valence ties lack a dynamical tie-breaker , and no sharp threshold separates $`|\mathcal{F}| = 1`$ from $`|\mathcal{F}(B)| \ge 2`$. Architecture II therefore remains quarantined.

 **Architectures IV and V (Biased Collapse and Two-Boundary Selection, Ruled Out).**
Biased collapse on $`|\Phi^+\rangle`$ (Architecture IV) signals at exact trace distance $`D_{\mathrm{tr}}(\rho'_B(p), \tfrac{1}\{2\}I_2) = |p - 1/2|`$ . The unique rotated-basis martingale repair restores passive Born weights while breaking invertibility ($`\mathrm{rank}\; 2 \to 1`$). Two-boundary selection $`(S_{\mathrm{past}}, P_{\mathrm{future}})`$ (Architecture V) creates grandfather-paradox voids when $`P_{\mathrm{future}} \cap U^T(S_{\mathrm{past}}) = \emptyset`$ and an Aharonov-Bergmann-Lebowitz (ABL) remote shift $`D_{\mathrm{tr}}(|+\rangle\langle +|, \tfrac{1}\{2\}I_2) = 1/2`$ .

*Comparative invariant classification of five agency architectures on ${3,4,3,4*
$ .}

\setlength{\tabcolsep}{3.8pt}

llllll>{\raggedright\arraybackslash}X@{}}

Arch. & Global $`U`$ & Branching & No-signaling & $`Q`$ & $`L^2`$ & Reversibility & Structural verdict 

I & Unchanged & None & Exact & Exact & Exact $`U^{-1}U = I`$ & Primary (open $`18^D`$ sink, deterministic) 

III & Unchanged & Indexical & Exact & Exact & Exact $`U^{-1}U = I`$ & Primary ($`H_3`$, linear decay $`1 - \gamma/2`$) 

II & Outside $`B`$ & Inside $`B`$ & State-indep. & Exact & Sink-logged $`W_{\mathrm{ctrl}}`$ & Quarantined (GP wall $`D_{\mathrm{tr}} = 1/2`$) 

IV & Broken & At fork & Born only & Renorm. & Rank $`2 \to 1`$ & Ruled out (martingale removes bias) 

V & Local only & Block & Broken (ABL) & Exact & Local $`U^{-1}`$ & Ruled out (paradox voids, $`D_{\mathrm{tr}} = 1/2`$) 

\resizebox{\textwidth}{!}{

}

*Reversible agency and invariant boundaries on ${3,4,3,4*
$. (a) Architecture I vents counterfactual scratch wake into radial shells $`|\partial B_D| \ge 18^D`$, holding $`p_L < p`$ and $`\langle V \rangle \to +1`$ where closed boxes saturate. (b) Invariant partition separating primary linear mechanisms (I and III), quarantined bubble gating (II), and ruled-out proposals (IV and V) across the $`D_{\mathrm{tr}} = 1/2`$ signaling firewall.}

Table (referenced section) and Figure (referenced section) summarize the classification: Architectures I and III deliver deliberation, $`\mathcal{C}`$-odd steering, horizon novelty, and coherent Born focusing strictly inside unchanged linear $`U`$.

### Microscopic Persistence

To audit discrete export without continuous rate envelopes, we simulate $`24`$-port $`\mathbb{F}_3`$ scratch-wake registers directly on Coxeter balls $`B_2`$ ($`481`$ docks) and $`B_3`$ ($`8{,}857`$ docks, $`|S_3|/|S_2| = 18.368 > 18`$) built in exact $`O^+(4,1;\mathbb{Z}[\sqrt{2}])`$ arithmetic. Because $`|\partial B_{D+1}| \ge 24 \cdot 18^D`$, exporting $`s \le 6`$ syndrome trits per beat across $`S_0`$ and three $`S_1`$ mirrors obeys $`4 s \cdot 18^D \le |\partial B_{D+1}|`$ with zero congestion at every depth, whereas any closed cavity of capacity $`C_{\mathrm{box}}`$ saturates for $`t > C_{\mathrm{box}}`$.

Encoding $`\mathbb{F}_3^{24}`$ states in the Hermitian-self-orthogonal $`[[24, 18, 3]]_3`$ stabilizer code ($`192/192`$ unique weight-$`1`$ Pauli syndromes) with balanced tone $`\tau \in \{-1, 0, +1\}`$, charge conjugation $`\mathcal{C}(x) = (-x) \bmod 3`$, and four-slot chiral observable

$

V_{\mathrm{odd}}(w) = \left(\sum_{k=0}^{3} \tau(w_{s_k})\right)\left|\prod_{k=0}^{3} \tau(w_{s_k})\right| \in \{-4, -2, 0, +2, +4\},

$

we execute $`T = 48`$ beats with weight-$`1`$ faults plus four $`8`$-slot central shocks ($`t = 8, 20, 32, 44`$). Table (referenced section) records all four regimes. Pairing cold-port export with majority-vote rebuilds from three intact $`S_1`$ mirrors sustains exact unit accuracy and fidelity across all shocks ($`124\times`$ cycle-mean gain over bare unitary dispersal, exceeding the Lean $`> 26\times`$ bound for $`T \ge 40`$, with wake occupancy $`0.30\%`$ on $`S_2`$ and $`0.016\%`$ on $`S_3`$), whereas the closed $`B_1`$ cavity saturates at beat $`5`$ (recording $`88`$ congestion events and $`892`$ backflow trit collisions) and bare $`U`$ on $`B_2`$ dilutes co-location to $`5.11 \times 10^{-7}`$. In parallel, Lean 4.35.0 certifies an unassisted bare-$`U`$ moving-frame logical qutrit (eternal syndrome orthogonality across charge, occupancy, and cross-line hop errors) alongside a $`27 \times 27`$ unitary ternary syndrome-swap gate restoring fidelity above $`0.99`$ at $`p = 1/50`$ for all $`D \ge 2`$.

*Microscopic discrete $\mathbb{F*
_3$ persistence on $`\{3,4,3,4\}`$ over $`T = 48`$ beats with weight-$`1`$ faults and four $`8`$-slot central shocks ($`c_4(t)`$ is four-slot central co-location probability) .}

\setlength{\tabcolsep}{3.0pt}

>{\raggedright\arraybackslash}Xcccccc@{}}

Automaton regime & Final acc. & Mean acc. & Logical fid. & $`\bar{V}/V_0`$ & Cong.\ / Backflow & Exported 

Unmodified bare unitary ($`B_2`$) & N/A & $`c_4\{=\}5.11\{\times\}10^{-7}`$ & N/A & $`0.00806`$ & N/A & N/A 

Open passive $`[[24, 18, 3]]_3`$ ($`B_3`$) & $`0.1250`$ & $`0.4280`$ & $`0.1458`$ & $`0.1667`$ & $`0`$ / $`0`$ & $`1{,}074`$ 

Open active + $`S_1`$ mirrors ($`B_3`$) & $`1.0000`$ & $`1.0000`$ & $`1.0000`$ & $`1.0000`$ & $`0`$ / $`0`$ & $`1{,}110`$ 

Closed reflective cavity ($`B_1`$) & $`0.2917`$ & $`0.3898`$ & $`0.0625`$ & $`0.1458`$ & $`88`$ / $`892`$ ($`t\{=\}5`$) & $`0`$ 

> **Scope (Classical-Versus-Unitary Scope and Open Base Stresses):** 
Table (referenced section) separates two distinct questions that must never be conflated. The open-sink $`B_3`$ automaton and the unitary modules $`U_{\mathrm{agent}}`$, $`U_{\mathrm{cf}}`$, $`H_3`$, and the $`27 \times 27`$ syndrome swap (alongside the numerical phenomenal-triality cross-checks in the companion code) are explicitly constructed classical-stabilizer or local-unitary circuits proving that $`\{3,4,3,4\}`$ geometry resolves Landauer congestion once an active boundary exists. They do not yet show that such error-correcting skins and template mirrors self-assemble spontaneously inside unmodified bare $`U`$. Three live base stresses therefore remain explicitly open: sustaining an unassisted persistent $`4`$D self-carrier on infinite $`\{3,4,3,4\}`$ under unmodified bare $`U`$ where ballistic dispersal dilutes four-slot co-location, compiling autonomous memory-guided active building directly into bare $`U`$ rather than external active gates, and sustaining a nonzero cycle-mean $`\mathcal{C}`$-odd value arrow on a self-maintaining, non-repeating carrier purely inside unmodified bare $`U`$.

Part IV has mapped the foundational physics of one reversible present: foliation invariance and light cones, the minimal additivity floor of the Born rule, strong-subadditivity laminarity, and the open-sink architecture of reversible agency alongside its exact open walls. Part V now turns from foundations to computation, testing what classical universality, cyclotomic qutrit algorithms, holographic error-correcting codes, and lattice cryptography the same $`\{3,4,3,4\}`$ substrate supports.

---

# Part: Quantum Computation

A discrete universe whose local rule preserves exact algebraic unitarity on a non-amenable four-dimensional honeycomb does more than model field theory. The same $`24`$-facet right-angled Coxeter geometry $`\{3,4,3,4\}`$, $`D_4`$ root lattice, and localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ compile directly into reversible machines, universal three-level quantum circuits, fault-tolerant topological memories, low-distortion lattice quantizers, and post-quantum cryptographic rings.

Chapter (referenced section) solves addressing, symmetry-respecting chirality, reversible Turing universality, confluent interaction combinators, and general-purpose tree computing on $`\{3,4,3,4\}`$. Chapter (referenced section) builds universal ternary quantum logic inside $`\mathbb{Z}[\zeta_9][1/6]`$, pairing exact Householder gate synthesis and high-threshold magic-state distillation with spectral transforms and native three-level algorithms. Chapter (referenced section) protects quantum information across single-dock holographic tensors, four-dimensional thermal membranes, zero-cusp hyperbolic manifolds, homological surgery, and weight-$`2`$ Floquet schedules. Chapter (referenced section) brings $`D_4`$, $`E_8`$, hyperbolic routing, qutrit key distribution, and high-degree cyclotomic rings to neural compression and post-quantum security. Every construction in Part V stands strictly independent of any interpretive premise about experience and stays inside standard classical and quantum complexity limits ($`\mathrm{BQP}`$ and the $`\Omega(\sqrt{N})`$ search floor).

---

## Reversible Universality

Building a general-purpose reversible computer inside a four-dimensional hyperbolic honeycomb confronts three obstacles that never arise on a flat desktop grid. Geometric coordinate trees become non-regular above two dimensions, global injectivity is undecidable for generic hyperbolic cellular automata because Moore-Myhill fails on non-amenable graphs, and the $`1{,}152`$-element symmetry group $`W(F_4)`$ of a $`24`$-cell dock forbids arbitrary local compass rules. Each obstacle resolves cleanly once addressing, local bijectivity, chirality, and data-structure layout are formulated directly in the right-angled Coxeter algebra of $`\{3,4,3,4\}`$ .

> **Intuition (Why Curved Geometry Helps Computation):** A binary tree doubles its node count on every level, whereas a flat square grid grows only as $`R^2`$. Packing a deep tree onto a flat board forces wires to stretch longer at every generation. On the fixed, infinite honeycomb $`\{3,4,3,4\}`$, every outward step reaches at least $`18`$ times more docks, so complete binary and ternary trees embed with exact unit wire length and zero routing tables. Reversing every computational step without storing a history log becomes local once each beat factors into an invertible intra-dock permutation followed by a facet swap.

### Cartier-Foata Addressing

On planar hyperbolic tilings such as the pentagrid $`\{5,4\}`$ and heptagrid $`\{7,3\}`$, geometric region-splitting trees yield regular Fibonacci languages with linear-time neighbor queries . Above two dimensions, geometric splitting loses regularity: the maximal-representation language of the three-dimensional dodecagrid $`\{5,3,4\}`$ is neither regular nor context-free, and the $`16`$-corner splitting numeration of the four-dimensional $`120`$-cell honeycomb $`\{5,3,3,4\}`$ remains non-regular .

Switching from geometric region splitting to right-greedy Cartier-Foata normal forms restores finite-state regularity in four dimensions . As established in Chapters (referenced section) and (referenced section) (Theorems (referenced section), (referenced section), and (referenced section)), the $`24`$ facet reflections generate the right-angled Coxeter group $`W(\Gamma_{24}) \hookrightarrow O^+(4,1;\mathbb{Z}[\sqrt{2}])`$, whose $`8`$-regular commutation graph $`\Gamma_{24}`$ has clique $`f`$-vector $`(1, 24, 96, 96, 0)`$ ($`217`$ cliques and zero $`4`$-cliques). Writing each dock word $`w = C_1 C_2 \cdots C_m`$ as a maximal right-pushed sequence of nonempty commuting cliques ($`|C_i| \le 3`$) puts every element of $`W(\Gamma_{24})`$ in unique normal form with rightmost block $`C_m`$ equal to the right-descent set $`D_R(w) = \{a : \ell(w s_a) < \ell(w)\}`$.

Because $`W(F_4)`$ acts transitively on cliques of each size $`k \in \{0, 1, 2, 3\}`$, the $`217`$-state deterministic automaton collapses to four symmetry orbits whose single-hop outward transition matrix $`M_{\mathrm{up}}`$ and weighted growth matrix $`T`$ govern the Steinberg cubic recurrence and exponential cusp growth $`N_D \ge 18^D`$ ($`\lambda_{3434} \in (18.2787, 18.2788)`$) proved in Theorem (referenced section):

$

M_{\mathrm{up}} =
\begin{pmatrix}
0 & 24 & 0 & 0 

0 & 15 & 8 & 0 

0 & 11 & 8 & 3 

0 & 9 & 6 & 6
\end{pmatrix},
 
T = M_{\mathrm{up}}^{(1..3)} \operatorname{diag}\!\Bigl(1, \tfrac{1}{2}, \tfrac{1}{3}\Bigr) =
\begin{pmatrix}
15 & 4 & 0 

11 & 4 & 1 

9 & 3 & 2
\end{pmatrix}.

$

**Proposition (Linear-Time Bitmask Neighbor Reduction).** 

Given a right-greedy Cartier-Foata normal form $`w = C_1 \cdots C_m`$ ($`|C_i| \le 3`$) encoded as $`24`$-bit integer masks and a facet generator $`s_a`$, computing the reduced normal form of $`w s_a`$ requires at most $`m`$ constant-time bitmask operations and zero floating-point arithmetic .

When $`a \in C_m`$, removing $`a`$ takes an inward step toward the origin. When $`a \notin C_m`$, splitting $`C'_{m+1} = \{a\} \cup (C_m \cap \operatorname{Adj}(a))`$ and $`C'_m = C_m \setminus \operatorname{Adj}(a)`$ followed by a single right-to-left sweep sliding $`S_i = \{x \in C_i : C'_{i+1} \subseteq \operatorname{Adj}(x)\}`$ one block right restores canonical form in $`O(m)`$ time. Because $`\Gamma_{24}`$ carries zero $`4`$-cliques, every dock has at most $`3`$ shortest-path parents and at least $`21`$ outward neighbors. Comparing matched memory capacity $`M_{\mathrm{mem}} = V_D = \sum_{j=0}^D N_j`$ against flat $`\mathbb{Z}^4`$ cross-polytope balls of radius $`R_{\mathrm{flat}}`$ ($`V_{\mathbb{Z}^4}(R_{\mathrm{flat}}) = (2 R_{\mathrm{flat}}^4 + 4 R_{\mathrm{flat}}^3 + 10 R_{\mathrm{flat}}^2 + 8 R_{\mathrm{flat}} + 3)/3`$) cuts the geometric round-trip diameter bound from $`2 R_{\mathrm{flat}} = \Omega(M_{\mathrm{mem}}^{1/4})`$ down to $`2D = O(\log_{18.28} M_{\mathrm{mem}})`$, an $`8.40\times`$ reduction already at cusp depth $`D = 5`$ ($`V_5 = 2{,}132{,}795`$ docks, diameter $`10`$ versus $`84`$ in $`\mathbb{Z}^4`$).

### Chirality Thresholds

On flat Euclidean grids, the Moore-Myhill Garden-of-Eden theorem equates global injectivity with surjectivity, allowing reversible rules to be characterized through finite boundary checks . On non-amenable hyperbolic graphs, boundary area grows as fast as interior volume and breaks that equivalence, making global reversibility undecidable from an arbitrary local transition table . Factoring each synchronous beat as a partitioned cellular automaton  removes that barrier algebraically. Place a finite port alphabet $`\Sigma`$ containing quiescent $`0`$ on each of the $`24`$ facet slots of every dock, apply an identical local bijection $`L : \Sigma^{24} \to \Sigma^{24}`$ fixing the all-$`0`$ dock, and exchange slots across every shared facet via the exact involution $`(S_{\mathrm{exch}} x)(w F_s, s) = x(w, s)`$ (or the frame-aligned stream $`S`$ on $`K = \langle k_s \rangle`$). Then $`U = S_{\mathrm{exch}} \circ L`$ is unconditionally bijective on both full and finite-support configurations with radius-$`1`$ local inverse $`U^{-1} = L^{-1} \circ S_{\mathrm{exch}}`$.

Compiling directed two-dimensional reversible gates such as Morita's rotary element  into a spatially homogeneous, rotation-invariant $`4\mathrm{D}`$ rule requires orienting a $`2\mathrm{D}`$ horosphere wire cross purely from local anchor tokens inside a dock. Given any ordered pair $`(a, b)`$ of $`D_4`$-orthogonal facets ($`r_a \cdot r_b = 0`$), partition the remaining slots into the $`4`$-port horosphere cross $`Q(a, b) = \{q : r_a \cdot r_q = r_b \cdot r_q = 1\}`$ and the $`4`$-port bulk-diagonal frame $`P(a, b) = \{p : r_a \cdot r_p = r_b \cdot r_p = 0\}`$, and define canonical order-$`4`$ rotations $`J^Q_{a,b}`$ and $`J^P_{a,b}`$ by the positive integer root determinants

$

\det[r_a, r_b, r_q, r_{J^Q_{a,b}(q)}] = +2,
 
\det[r_a, r_b, r_p, r_{J^P_{a,b}(p)}] = +4.

$

**Theorem (Sharp Four-Dimensional Chirality Thresholds).** 

Over the exact $`D_4`$ root system and Weyl group $`W(F_4)`$ :

- For every single facet $`a`$, an explicit proper rotation $`g \in W(F_4)^+`$ ($`\det g = +1`$) fixes $`a`$ while swapping any orthogonal pair $`(p, q)`$ perpendicular to $`a`$, blocking single-anchor orientation under $`W(F_4)^+`$.
- All $`144`$ ordered $`D_4`$-orthogonal pairs $`(a, b)`$ form one transitive $`W(F_4)^+`$-orbit with cyclic stabilizer $`C_4`$, disjoint $`4`$-sets $`Q(a, b)`$ and $`P(a, b)`$, and unconditionally $`W(F_4)^+`$-equivariant order-$`4`$ rotations $`J^Q_{a,b}`$ and $`J^P_{a,b}`$. Thus $`k = 2`$ ordered anchors are sharp for all $`576`$ proper rotations.
- Every facet triple $`(a, b, c)`$ is fixed pointwise by an improper reflection $`g \in W(F_4) \setminus W(F_4)^+`$ reversing (referenced equation), whereas the canonical handed $`4`$-anchor motif $`(0, 1, 12, 11)`$ has trivial stabilizer in full $`W(F_4)`$ ($`1{,}152`$-element regular orbit splitting evenly into $`576`$ right-handed and $`576`$ left-handed orientations). Thus $`k^* = 4`$ is sharp for full $`W(F_4)`$.

Theorem (referenced section) establishes the exact local symmetry budget of four-dimensional hyperbolic space. Two ordered orthogonal anchors $`(A, B)`$ suffice under proper $`W(F_4)^+`$ symmetry, and upgrading the anchor to a handed $`k^* = 4`$ motif $`\{A@a, B@b, B@c, B@d\}`$ extends exact covariance to all $`1{,}152`$ elements of full reflection-including $`W(F_4)`$ with zero added alphabet symbols.

### Homogeneous Automata

Theorem (referenced section) drives a complete family of strictly homogeneous, origin-free, globally bijective universal automata on $`\{3,4,3,4\}`$, ordered from horosphere circuits down to pure binary alphabets and trackless self-assembly (Table (referenced section)).

**Five-symbol Morita rotary automaton.** 
Over $`\Sigma_5 = \{0, P, A, B, R\}`$, the local bijection $`L_{\mathrm{univ}}^{(5)}`$ inspects a dock carrying one $`A`$ on $`a`$ and one $`B`$ on an orthogonal slot $`b`$, counts rotary control tokens $`m = |\{p \in P(a, b) : x_p = R\}|`$, and dispatches four local modes: $`m = 0`$ applies $`(J^Q)^2`$ as a zero-crosstalk wire crossover, $`m = 4`$ applies $`J^Q`$ as a $`90^\circ`$ corner turner (reversed by swapping $`A \leftrightarrow B`$), $`m = 1`$ implements Morita's reversible rotary element (passing parallel pulses straight and turning perpendicular pulses via $`J^Q`$ while advancing $`R`$ via $`J^P`$), and all remaining docks run ballistic antipodal swaps on catalyst-free lines while fixing catalyst lines pointwise. Under $`S_{\mathrm{exch}}`$, placing even horosphere tiles at $`t = 0`$ and odd tiles on their $`1`$-step bounce neighbors keeps all $`600`$ bounce neighbors of a $`10 \times 10`$ patch pairwise disjoint. Lean 4 certifies bijectivity on all $`5^{24}`$ dock states, $`W(F_4)^+`$ covariance, and per-species conservation, while exact $`O^+(4,1;\mathbb{Z}[\sqrt{2}])`$ simulation executes a $`108`$-step, $`2`$-RE Mod-$`4`$ reversible counter ($`287`$ tiles, $`431`$ active docks) through $`00 \to 01 \to 10 \to 11 \to 00`$ with $`U^{-108} U^{108} = I`$ . Replacing the $`2`$-port anchor by the handed $`k^* = 4`$ motif lifts the identical $`5`$-symbol rule to full $`1{,}152`$-element $`W(F_4)`$ covariance (`localFullWF4`).

**Fifteen-symbol finite-seed strong universality.** 
Horosphere Morita circuits achieve weak universality on an infinite periodic grid. Achieving finite-seed strong Turing universality with zero privileged origin uses the unused $`m = 3`$ sector on $`P(a, b)`$ to couple finite horosphere circuits into empty $`4\mathrm{D}`$ bulk geodesic counter rays . Enlarging the alphabet to $`\Sigma_{15} = \Sigma_{\mathrm{ray}} \cup \{A, B, R\}`$ adds a stationary period-$`2`$ bookmark $`M`$ at bulk depth $`n = n_0 + 2c`$, a speed-$`1/3`$ walker $`\{W_0, W_1, W_2\}`$, and fast launch/catch pulses $`\{F, G, H, F_r, G_r, H_r\}`$ governed by a $`144`$-state line bijection $`L_{\mathrm{line}}`$. When three slots of $`P(a, b)`$ hold $`R`$, the remaining bulk slot $`p_{\mathrm{empty}}`$ couples to the four horosphere ports $`(q_0, q_1, q_2, q_3)`$ via three disjoint $`3`$-cycles and one transposition, launching $`\mathrm{INC}`$ ($`\Delta t = 10`$), $`\mathrm{DEC}`$ ($`\Delta t = 6`$), and $`\mathrm{ZERO\_{\mathrm{TEST}}}`$ ($`t_{\mathrm{ret}} = 20 + 4c`$). Circulating $`3`$-pulse bundles eliminate waiting-pulse pigeonhole ambiguity between $`c = 0`$ and $`c = T_{\mathrm{loop}}`$, while Coxeter parabolic intersection $`W_{Q(U^+, U^-)} \cap W_{\{s, p, \bar{p}\}} = \{1\}`$ guarantees distinct bulk rays remain globally disjoint from one another and from the horosphere for all $`k \ge 1`$. A companion standalone $`3`$-counter Minsky benchmark $`U_{\mathrm{sys}}`$ verifies exact Bennett compute-and-restore $`(c_1, c_2, 0) \mapsto (c_1, c_2 + 2c_1, 0)`$ at $`N_{\mathrm{occ}} = 5`$ with zero reversal defects over $`746`$ steps.

*Certified reversible universal cellular automata, self-assembly rules, and structural obstructions on ${3,4,3,4*
$ .}

\setlength{\tabcolsep}{3.8pt}

llclX@{}}

Automaton & Symmetry & Alphabet $`|\Sigma|`$ & Bijective & Scope and structural certificate 

$`U_{\mathrm{univ}}^{(5)}`$ (`Sym5`) & $`W(F_4)^+`$ ($`576`$) & $`5`$ & Exact & Weakly universal horosphere Morita RE circuits 

`localFullWF4` & $`W(F_4)`$ ($`1{,}152`$) & $`5`$ & Exact & Handed $`k^* = 4`$ anchor, full reflection covariance 

$`U_{\mathrm{strong}}^{(15)}`$ (`Sym15`) & $`W(F_4)^+`$ ($`576`$) & $`15`$ & Exact & Strongly universal finite seed on $`4\mathrm{D}`$ counter rays 

`localBin2` ($`A_{\mathrm{bin}}`$) & $`W(F_4)`$ ($`1{,}152`$) & $`2`$ (binary) & Exact & Information-theoretic minimum alphabet, $`6`$-port anchor 

$`L_{\mathrm{trackless}}^{(5)}`$ & $`W(F_4)^+`$ ($`576`$) & $`5`$ & Exact & Pure-$`P`$ $`3`$-body nucleation ($`k_{\mathrm{body}} \ge 3`$ sharp) 

`globalKari`$`(T)`$ & $`W(F_4)`$ ($`1{,}152`$) & Finite & Undecidable & Direct Wang-snake reduction without Moore-Myhill 

Bare QCA $`U`$ & $`W(F_4)^+`$ ($`576`$) & $`3`$ ($`\mathbb{Z}[\zeta_9][1/6]`$) & Unitary & $`7`$ obstructions (Table (referenced section)) 

**Minimal pure-binary alphabet.** 
Lowering the alphabet to the information-theoretic floor $`|\Sigma| = 2`$ (`Bool`) exposes two formally proved small-weight obstructions: at occupancy $`N_{\mathrm{occ}} = 1`$, every $`W(F_4)^+`$-equivariant conserving rule is either pure bounce or straight geodesic flight, and at $`N_{\mathrm{occ}} = 2`$, every distinct pair $`\{a, b\}`$ admits an orientation-reversing proper rotation fixing $`\{a, b\}`$ setwise. At occupancy $`6`$, however, the $`6`$-port binary anchor

$

A_{\mathrm{bin}} = \{2, 6, 7, 10, 12, 14\} \subset \mathcal{F} \setminus \bigl(Q(0,1) \cup P(0,1)\bigr)

$

has trivial full-$`W(F_4)`$ stabilizer and is uniquely recoverable across all $`96`$ canonical wire, turner, and Morita rotary gate configurations. The resulting rule `localBin2` is machine-checked bijective across all $`2^{24}`$ binary states, invariant under all $`1{,}152`$ elements of $`W(F_4)`$, $`N_{\mathrm{occ}}`$-conserving, and globally bijective on $`\{3,4,3,4\}`$.

**Trackless nucleation and undecidability.** 
Removing pre-placed anchors entirely encounters a sharp reversible nucleation bound proved in Lean 4.35.0. Any $`N_{\mathrm{occ}}`$-conserving bijection producing a stationary chiral motif ($`w \ge 2`$) from a distinct precursor must emit at least one exhaust pulse outside the motif support, forcing single-cell collision body count $`k_{\mathrm{body}} \ge 3`$ and global seed weight $`N_P(0) \ge 3`$. All $`576`$ asymmetric Gram triangles $`(a, b, c)`$ satisfying $`(r_a \cdot r_b, r_a \cdot r_c, r_b \cdot r_c) = (0, 1, -1)`$ form one regular $`W(F_4)^+`$-orbit with trivial stabilizer even as unordered sets. Extending $`L_{\mathrm{univ}}^{(5)}`$ with the $`3`$-body nucleation involution $`\{P@a, P@b, P@c\} \leftrightarrow \{A@a, B@b, P@\bar{c}\}`$ and $`2`$-body $`R`$-deposition yields the trackless self-assembling rule $`L_{\mathrm{trackless}}^{(5)}`$, bijective on all $`5^{24}`$ states with zero added symbols.

Curved bulk rails need not live on any flat horosphere. Along antipodal rails, Lorentzian height satisfies $`H_2(n+2) + H_2(n) = 6 H_2(n+1)`$ and grows at least as $`6 \cdot 5^n`$. Over every ordered commutative ring $`K`$ containing $`\sqrt{2}`$, the No-Horosphere Theorem proves

$

(F_0 F_3) v = v \;\wedge\; 2 B_K(v, v) = 0 \;\Longrightarrow\; v = 0,

$

showing that no ideal boundary point $`\xi \in \partial \mathbb{H}^4`$ is fixed by the hyperbolic rail translation and hence no horosphere is left invariant. At the opposite extreme of unfactored rules, embedding directed $`2\mathrm{D}`$ Wang tile sets $`T`$ onto handed $`k^* = 4`$ horosphere frames constructs a strictly $`1{,}152`$-element $`W(F_4)`$-isotropic radius-$`1`$ automaton `globalKari`$`(T)`$ proved directly without Moore-Myhill to be non-injective on any valid $`\mathbb{Z}^2`$ tiling, non-injective and non-surjective on any finite snake cycle, and bijective whenever no infinite valid chain exists, lifting Kari's undecidability theorem  to full four-dimensional $`W(F_4)`$ symmetry.

By contrast, stripping all classical anchors away down to the unmodified ternary unitary automaton $`U`$ of Chapter (referenced section) over $`\mathbb{Z}[\zeta_9][1/6]`$ runs into seven proved obstructions blocking uninterrupted trackless circuit compilation (Table (referenced section)).

*Seven proved obstructions blocking uninterrupted trackless circuit compilation inside unmodified bare $`U`$ over $\mathbb{Z*
[\zeta_9][1/6]$ .}

\setlength{\tabcolsep}{4.0pt}

llX@{}}

Obstruction & Quantitative bound & Operational consequence 

Line-parity superselection & $`\mathbb{Z}_2^{216}`$ ($`48`$ parities in $`2`$-role) & Locks lone excitations to fixed geodesic lines 

Geodesic junction sparsity & $`\lfloor m(m-1)/12 \rfloor`$ junctions & Unique line intersections cap $`4`$-line chiral crossings 

Wavepacket dispersion floor & $`(v'_k)^2 + (v''_k)^2 \ge 9k^4/(3k^2+1)^3`$ & Free packets spread without active confinement 

Yang-Baxter integrability & $`3n - 1 < 4^n - 1`$ freedoms & $`1`$D collinear collisions factor into $`2`$-body phases 

Unitary halting no-go & Linden-Popescu  & No clean unitary halt flag without coherent bleed 

Diffraction ceiling & $`0.92\%`$ return, $`10/11`$ leakage & Unconfined $`M_{\mathrm{pair}}`$ scatters across transverse lines 

Triality band gap & $`5/8`$ mod-$`2`$ gap & Confinement requires periodic walls or added links 

### Interaction Combinators

Cellular automata excel at uniform stencil evolution, yet functional programs and dynamic pointer graphs rewrite irregular nets asynchronously. Lafont's interaction combinators  reduce graphs of three node types: constructors $`\mathrm{CON}`$ (arity $`2`$), duplicators $`\mathrm{DUP}`$ (arity $`2`$), and erasers $`\mathrm{ERA}`$ (arity $`0`$). Active pairs meeting principal-to-principal fire six symmetric rules: annihilation ($`\mathrm{CON}`$-$`\mathrm{CON}`$, $`\mathrm{DUP}`$-$`\mathrm{DUP}`$), commutation ($`\mathrm{CON}`$-$`\mathrm{DUP}`$), splitting ($`\mathrm{ERA}`$-$`\mathrm{CON}`$, $`\mathrm{ERA}`$-$`\mathrm{DUP}`$), and cancellation ($`\mathrm{ERA}`$-$`\mathrm{ERA}`$).

Vertex disjointness alone overlooks active pairs that share an auxiliary wire, where one rewrite mutates a port read by another. Representing the wire graph as an irreflexive half-edge port involution $`w : P \to P`$ ($`w(w(p)) = p`$, $`w(p) \neq p`$) resolves shared auxiliary wires and closed loops through elementary half-edge contraction:

$

\operatorname{splice}(w, a, b)(p) =
\begin{cases}
w(p) & \text{if } w(a) = b, 

b,\; a & \text{if } w(a) \neq b \text{ and } p = a,\; p = b, 

w(b),\; w(a) & \text{if } w(a) \neq b \text{ and } p = w(a),\; p = w(b), 

w(p) & \text{otherwise.}
\end{cases}

$

**Theorem (Port-Map Strong Confluence and Hyperbolic Cheeger Cooling).** 

Over the irreflexive port involution $`w : P \to P`$ and the cusp shells $`N_D`$ of $`\{3,4,3,4\}`$ :

- For any pairwise distinct $`a_1, b_1, a_2, b_2 \in P`$ with $`0`$, $`1`$, or $`2`$ direct shared wires or closed loops, $`\operatorname{splice}(\operatorname{splice}(w, a_1, b_1), a_2, b_2) = \operatorname{splice}(\operatorname{splice}(w, a_2, b_2), a_1, b_1)`$. Hence port-level Lafont rewrites obey exact one-step Church-Rosser confluence despite shared auxiliary wires.
- Removing the six cusp facets $`L`$ from the inscribed $`16`$-cell independent set $`I_0`$ isolates six pairwise non-commuting downward facets $`S_6 = I_0 \setminus L = \{2, 3, 20, 21, 22, 23\}`$ generating the free tree $`\langle S_6 \rangle \cong \mathbb{Z}_2^{*6}`$. Alternating $`A_{\mathrm{even}} = \{2, 3, 20\}`$ at even depth with $`A_{\mathrm{odd}} = \{21, 22, 23\}`$ at odd depth embeds complete binary and ternary trees with exact unit stretch $`1.000`$ and exact lowest common ancestor metric $`d_T(u, v) = |u| + |v| - 2|\operatorname{lcp}(u, v)|`$, whereas any injective Euclidean embedding on $`\mathbb{Z}^d`$ ($`d \in \{2, 3\}`$) incurs $`\Omega(2^{D/d}/D)`$ worst-case edge dilation at tree depth $`D`$.
- Every depth-$`D`$ binary tree fits inside cusp shell $`N_D`$ with $`2^D \cdot 9^D = 18^D \le N_D`$ (Theorem (referenced section)), leaving at least $`2^D(9^D - 1)`$ spare channels, while the uniform Cheeger skin fraction $`N_D / \sum_{j=0}^{D} N_j > 17/18 \approx 0.9444`$ (Theorem (referenced section)) holds for every cusp depth $`D \ge 0`$, whereas flat grids collapse below $`2/D`$ ($`\mathbb{Z}^2`$) and $`3/D`$ ($`\mathbb{Z}^3`$).

Every static node in $`\langle S_6 \rangle`$ devotes one generator to its parent, two to its children, and three free ports to $`1`$-hop Stinespring $`\mathrm{ERA}`$ export, streaming scratch wake outward so $`S(\rho_{\mathrm{sys}}') = 0`$ and $`S(\rho_{\mathrm{env}}') = N_{\mathrm{erased}} \ln 2`$ while keeping the combined step strictly reversible (tested through depth $`D = 10`$ with $`2{,}047`$ zero-collision nodes). Closing the boundary sink restores Bennett's $`3^k`$-move recursive pebbling cost , and dynamic $`\mathrm{CON}`$-$`\mathrm{DUP}`$ commutations generate $`K_{2,2}`$ $`4`$-cycles outside the girth-$`\infty`$ tree $`\langle S_6 \rangle`$, requiring multi-hop routing or commuting squares in full $`\{3,4,3,4\}`$. Thus the physical leverage of $`\{3,4,3,4\}`$ for interaction nets is sustained $`94.5\%`$ boundary cooling for exponentially wide parallel trees.

### Runtime Architectures

Formal universality witnesses do not automatically make usable computers. Storing a $`16`$-bit integer in unary along a Minsky counter ray costs $`65{,}536`$ steps for a single read, whereas pairing stretch-$`1.000`$ Cartier-Foata trees on $`I_0 \setminus L`$ with Potter corner-turned bit-slice associative planes  and $`D_4`$ systolic lanes yields a general-purpose architecture ($`\mathrm{CF\text{-}SIMD}`$) that supports standard software workloads directly.

\resizebox{\textwidth}{!}{
}

*Computational hierarchy and isometric trees on ${3,4,3,4*
$. (a) Weighted engineering rubric ranking across ten architectures hosted on $`\{3,4,3,4\}`$ at $`N = 1{,}024`$ records and $`b = 16`$-bit keys. (b) Unit-stretch ($`1.000`$) alternating $`I_0 \setminus L`$ binary tree with $`1`$-hop spare $`\mathrm{ERA}`$ export ports ($`20`$ at even depth and $`23`$ at odd depth) contrasted against diverging flat $`\mathbb{Z}^2`$ radial stretch ($`17.86\times`$ mean, $`38\times`$ peak at depth $`9`$).}

**Reusable $`\mathrm{CF}`$-SIMD data structures and `VibeMachine`.**
Six data structures compile onto $`\{3,4,3,4\}`$ with live $`W(\Gamma_{24})`$ hop accounting and machine-checked Lean 4.35.0 proofs . `HyperbolicSequence` maps an $`O(1)`$ stack and deque onto $`\{2, 21\}^*`$ with unit adjacency, and `HyperbolicBalancedTree` embeds binary and ternary search trees on $`I_0 \setminus L`$ for $`O(\log N)`$ lookup, range queries, and exact Coxeter LCA at stretch $`1.000`$. `CartierFoataTrieMap` and `PotterAssociativeCamMap` pair $`O(b)`$ prefix tries with $`b`$-pass parallel bit-slice CAM lookup independent of $`N`$. `HyperbolicHeap` builds binary and ternary min-heaps with verified skew-heap merge and multiset preservation, while parallel sorting pairs Batcher's bitonic network  ($`0/1`$ half-cleaner at stage depth $`\frac{1}{2}\log_2 N(\log_2 N + 1)`$) with $`b`$-pass LSB-to-MSB associative radix sort. Composing these primitives, `VibeMachine` runs four verified end-to-end programs: a $`48 \times 160`$ equi-join in $`12`$ CAM passes, a $`256`$-key sort in $`16`$ radix passes versus $`36`$ bitonic stages, $`64`$-vertex Dijkstra in $`399`$ ternary-heap hops matching Bellman-Ford, and $`126`$-key range and LCA queries at stretch $`1.000`$.

**Hyperbolic associative memory and the 227-model computation taxonomy.** 
Beyond exact bit-slice CAM, the exponential packing $`|B_R| \ge 18^R`$ of $`\{3,4,3,4\}`$ supports hyperbolic associative memory architectures including Karcher-flow modern Hopfield retrieval and three-layer Krotov Lyapunov energy descent on hierarchical trees of depth $`D \ge 6`$ with $`O(\log N)`$ recall diameter. Auditing fixed-size finite quotients exposes an essential negative control: on fixed-$`N`$ dense capacity per synapse, the congruence quotient $`M_{640}`$ ties flat $`D_4`$ and $`\mathbb{Z}^4`$ at $`P_{\max}/d = 0.250`$, and on $`40`$-node localized patches $`M_{640}`$ dilutes capacity ($`\alpha_c = 0.031`$ versus $`0.037`$ on $`\mathbb{Z}^4`$ and $`0.072`$ on $`D_4`$). Any hyperbolic associative-memory advantage is therefore strictly scoped to deep hierarchical trees rather than generic localized patches, while turning off open-sink dissipation produces exact zero basin contraction by reversibility.

To place all of these computational paradigms inside one audited map, the companion model table classifies $`227`$ classical, reversible, neural, associative, concurrent, and quantum models of computation directly against $`\{3,4,3,4\}`$: $`201`$ models emerge cleanly once the corresponding geometric or stabilizer structure is supplied, while $`26`$ models (such as hypercomputation oracles, irreversible zero-dissipation erasure, and super-$`\mathrm{BQP}`$ postselection) are formally excluded by reversibility, finite speed $`c = 1`$, or $`\mathrm{BQP}`$ bounds .

**Reversible fluidic and honeycomb pulse adders.** 
Physical low-dissipation switching uses the same $`24`$-port geometry in the formal proofs . The $`3`$-port conservative Fredkin switch is an involution conserving pulse count and parity while embedding universal $`\mathrm{NOT}`$, $`\mathrm{FANOUT}`$, and $`\mathrm{AND}`$. Three Fredkin switches build a $`4`$-port closed-circulation carry junction across all $`16`$ states, and a pigeonhole obstruction proves no $`4`$-port conservative bijection outputs both sum and carry on fixed ports from one ancilla, making the $`5`$-port, $`6`$-Fredkin full adder minimal across all $`32`$ states. Lifting controlled swaps to four $`6`$-port blocks of the $`12`$ antipodal $`D_4`$ lines defines a $`24`$-port ternary router proved involutive and exact in tone closure, charge $`\sum s_i`$, activity $`\sum |s_i|`$, and $`L^2`$ norm. Paired with reflected Gray-code Hamiltonian rings and a formal Landauer theorem proving $`\Delta H = 0`$ for every bijection versus $`\Delta S_{\mathrm{env}} \ge \ln 2`$ for every $`2`$-to-$`1`$ collapse , $`(C^{-1} \circ S^{-1})^T (S \circ C)^T = I`$ restores microstates and entropy identically.

**Ten-model ranking and niche winners.** 
To compare ten candidate architectures at a single fixed workload ($`N = 1{,}024`$ records, $`b = 16`$-bit keys) without hiding trade-offs behind a black box, we apply a transparent engineering rubric whose six weights sum to $`100`$ ($`22 + 20 + 18 + 18 + 10 + 12 = 100`$) across RAM latency $`L_{\mathrm{ram}}`$, sort depth $`D_{\mathrm{sort}}`$, tree dilation $`\delta_{\mathrm{tree}}`$, associative search $`S_{\mathrm{assoc}}`$, reversibility overhead $`R_{\mathrm{rev}}`$, and generality $`g \in [0, 1]`$:

$

\mathrm{Score} =
\frac{22}{1 + \tfrac{1}{4}\log_2 L_{\mathrm{ram}}}
+ \frac{20}{1 + \tfrac{1}{5}\log_2 D_{\mathrm{sort}}}
+ \frac{18}{\delta_{\mathrm{tree}}}
+ \frac{18}{1 + \tfrac{1}{4}\log_2 S_{\mathrm{assoc}}}
+ \frac{10}{1 + \tfrac{1}{3}\log_2 R_{\mathrm{rev}}}
+ 12 g.

$

This rubric is a design comparison index rather than a theorem of complexity theory, and yields Figure (referenced section)(a). $`\mathrm{CF\text{-}SIMD}`$ ranks first ($`71.32`$) via unit-stretch trees, $`16`$-pass CAM search, and $`3\times`$ $`D_4`$ systolic reuse, while $`3`$-counter Minsky rays rank tenth ($`13.82`$) under a $`6{,}554\times`$ unary RAM penalty.

No single architecture leads every domain: $`\#2`$ (ternary $`\mathbb{Z}[\zeta_9][1/6]`$ QSVT and qRAM, $`63.73`$) leads sparse linear algebra and $`O(\sqrt{N})`$ search inside $`\mathrm{BQP}`$ (its $`1.8\times`$ figure reflects single-shot cycle overhead rather than $`2d^2`$ spatial QEC qubits), $`\#3`$ (combinators, $`58.43`$) leads lock-free graph reduction, $`\#4`$ (factor graphs, $`51.39`$) leads belief propagation, $`\#5`$ (tensor networks, $`49.84`$) leads erasure memory, and $`\#6`$ ($`24`$-port QCA, $`44.10`$) leads local wave stencils at $`1.0\times`$ reversibility and $`O(a^4)`$ isotropy.

> **Scope (Runtime Scope and Physical Embedding Limit):** 
All cellular automata, interaction-net confluence, pulse-adder, associative-memory, and $`\mathrm{CF\text{-}SIMD}`$ data-structure results are certified in Lean 4.35.0 and exercised in the companion runtime code. Embedding any degree-$`24`$ hyperbolic fabric into three-dimensional Euclidean hardware still obeys the $`\Omega(N^{2/3})`$ volumetric separator theorem, making optical interconnects strictly preferable to copper meshes at large scale.

Turning next to Model $`\#2`$ of this ranking, Chapter (referenced section) develops the universal fault-tolerant qutrit gate set and quantum algorithms native to $`\mathbb{Z}[\zeta_9][1/6]`$.

---

## Cyclotomic Qutrits

Picking up from Model $`\#2`$ of Chapter (referenced section)'s architectural ranking, the same localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ that governs the bare honeycomb automaton supplies a self-contained arithmetic foundation for universal three-level quantum computation. Every single-qutrit Clifford gate, the canonical third-level non-Clifford gate $`T_3`$, exact two-qutrit and three-qutrit arithmetic circuits, base-$`3`$ Fourier transforms $`\mathrm{QFT}_3`$ and $`\mathrm{QFT}_9`$, and $`O(\log_3(1/\varepsilon))`$-depth $`\mathrm{PU}(3)`$ synthesis all live inside $`\mathbb{Z}[\zeta_9][1/3] \subset \mathbb{Z}[\zeta_9][1/6]`$ with zero floating-point drift .

> **Intuition (Why Three-Level Logic Fits the Ring):** Binary quantum hardware forces three-state variables such as $`3`$-coloring problems or three-color quark indices into pairs of qubits, creating an unused fourth state $`|11\rangle`$ on every register and wasting $`(4/3)^n`$ of Hilbert space. Because $`i\sqrt{3} = \omega - \omega^2 = 2\omega + 1`$ already belongs to $`\mathbb{Z}[\zeta_9]`$, the ternary Fourier gate $`H_3`$ and cubic phase gate $`T_3 = \operatorname{\mathrm{diag}}(1, \zeta_9, \zeta_9^8)`$ require no external square roots, while the $`24`$-port geometry of $`D_4`$ and $`\{3,4,3,4\}`$ supplies native block-encodings and logarithmic-depth routing inside standard $`\mathrm{BQP}`$ bounds.

Fault-tolerant quantum computers organize gates into a nested Clifford hierarchy to separate cheap error-corrected steps from expensive universal ones. Level $`\mathcal{C}_1`$ consists of basic Pauli shift and phase errors, while Level $`\mathcal{C}_2`$ contains Clifford gates that map Paulis to Paulis cleanly and execute cheaply inside stabilizer codes yet remain efficiently simulable on a classical computer. Reaching universal quantum computation requires adding a single non-Clifford gate from Level $`\mathcal{C}_3`$ such as $`T_3`$, which cannot be run directly on a code and is instead injected by magic-state distillation factories that purify noisy resource states into high-fidelity triggers.

### Cyclotomic Gate Algebra

Let $`\zeta_9 = e^{2\pi i/9}`$ satisfy $`\Phi_9(z) = z^6 + z^3 + 1 = 0`$, with $`\omega = \zeta_9^3`$ and $`\zeta_9^{-1} = \zeta_9^8 = -\zeta_9^5 - \zeta_9^2`$. Because $`-i/\sqrt{3} = -(2\omega + 1)/3 \in \mathbb{Z}[\omega][1/3]`$, the Weyl-Heisenberg shift $`X_3`$, clock $`Z_3`$, Clifford phase $`S_3`$, Fourier gate $`H_3`$, controlled sum $`\mathrm{SUM}_3`$, and determinant-$`1`$ non-Clifford gate $`T_3`$ act directly over $`\mathbb{Z}[\zeta_9][1/3]`$:

$
\begin{aligned}

X_3 |j\rangle &= |(j + 1) \bmod 3\rangle, &
Z_3 &= \operatorname{diag}(1, \omega, \omega^2), &
S_3 &= \operatorname{diag}(1, 1, \omega), \nonumber 

(H_3)_{jk} &= -\frac{2\omega + 1}{3} \omega^{jk}, &
\mathrm{SUM}_3 |a, b\rangle &= |a, (b + a) \bmod 3\rangle, &
T_3 &= \operatorname{diag}(1, \zeta_9, \zeta_9^8).

\end{aligned}
$

Together $`H_3, S_3, X_3, Z_3`$ generate the $`216`$-element projective single-qutrit Clifford group $`C_1(3)/U(1) = \mathcal{C}_2/U(1)`$, where $`\mathcal{C}_1 = \langle X_3, Z_3 \rangle`$ and $`\mathcal{C}_{k+1} = \{U \in U(3) : U \mathcal{C}_1 U^\dagger \subseteq \mathcal{C}_k\}`$.

**Theorem (Clifford Separation and Zero-Ancilla Toffoli).** 

Over $`\mathbb{Z}[\zeta_9][1/3]`$ (formally certified in Lean 4.35.0 ):

- $`T_3 \in \mathrm{SU}(3, \mathbb{Z}[\zeta_9])`$ has exact order $`9`$ with $`T_3^3 = Z_3`$ and lies strictly in $`\mathcal{C}_3 \setminus \mathcal{C}_2`$: $`\tilde{C}_T := T_3 X_3 T_3^\dagger = \zeta_9 X_3 Z_3^2 S_3^2 \in \mathcal{C}_2`$, while the Pauli invariant $`M_{10} M_{02} = M_{21}^2`$ fails on $`\tilde{C}_T`$ ($`\zeta_9^2 \neq \zeta_9^2 \omega`$).
- Preparing the magic state $`|M_T\rangle = T_3|+_3\rangle`$ on ancilla $`A`$, applying $`\mathrm{SUM}_3^2(D \to A)`$, and measuring $`Z_A`$ with outcome $`m \in \{0, 1, 2\}`$ teleports $`T_3`$ onto $`D`$ via diagonal Clifford corrections $`C_0 = I`$, $`C_1 = Z_3 S_3`$, and $`C_2 = S_3^2`$.
- Because $`(x + 3m)^3 \equiv x^3 \pmod{9}`$, $`T_3|x\rangle = \zeta_9^{x^3}|x\rangle`$ acts as a well-defined cubic phase over $`\mathbb{Z}/3\mathbb{Z}`$. The inclusion-exclusion identity

$

-(a + b + c)^3 + (a + b)^3 + (a + c)^3 + (b + c)^3 - a^3 - b^3 - c^3 \equiv 3abc \pmod{9}

$

compiles exact zero-ancilla $`\mathrm{CCZ}_3 |a,b,c\rangle = \omega^{abc}|a,b,c\rangle`$ in $`7 T_3^{\pm 1}`$ and $`6 \mathrm{SUM}_3^{\pm 1}`$ gates (and ternary Toffoli $`C^2 X_3`$ by conjugating $`|c\rangle`$ with $`H_3`$). Dropping the $`(a, b)`$-only terms $`(a+b)^3 - a^3 - b^3`$ yields the relative-phase gates $`\mathrm{RCCZ}_3`$ and $`\mathrm{RCCX}_3|a,b,c\rangle = \omega^{-ab(a+b)}|a,b,(c+ab)\bmod 3\rangle`$ in $`4 T_3^{\pm 1}`$ and $`4 \mathrm{SUM}_3^{\pm 1}`$ gates.

In every compute-uncompute pair $`\mathrm{RCCX}_3^\dagger U_{\mathrm{targ}} \mathrm{RCCX}_3`$ that is diagonal on control wires $`(a, b)`$, the relative factor $`\omega^{-ab(a+b)}`$ cancels identically, cutting non-Clifford cost from $`14`$ to $`8`$ $`T_3`$ gates ($`42.9\%`$ savings) with exact $`27 \times 27`$ unitarity verified over $`\mathbb{Z}[\zeta_9]`$.

### Exact Synthesis

Turning a finite discrete gate set into an arbitrary continuous single-qutrit rotation proceeds in two concrete steps. A Householder reflection acts as a geometric mirror in $`\mathbb{C}^3`$ that reflects any target state onto a chosen coordinate axis, decomposing arbitrary matrices into short products of exact unitaries. To hit continuous angles within error $`\varepsilon`$, Lenstra-Lenstra-Lov\'asz (LLL) lattice reduction  searches six-dimensional integer grids inside $`\mathbb{Z}[\zeta_9]`$ for short cyclotomic coefficients approximating the target amplitudes cleanly.

Compiling arbitrary continuous rotations in $`\mathrm{PU}(3)`$ with optimal $`O(\log_3(1/\varepsilon))`$ $`T`$-count mirrors Ross-Selinger binary synthesis  yet hits two arithmetic twists specific to base $`3`$: the prime $`3`$ ramifies to degree six in $`\mathbb{Z}[\zeta_9]`$, and $`-1`$ is a quadratic non-residue modulo $`3`$, ruling out nontrivial two-level exact unitaries $`\operatorname{\mathrm{diag}}(1, U_2)`$ in a single coordinate plane .

Let $`\chi = 1 - \zeta_9`$ and let $`\alpha = \zeta_9 + \zeta_9^{-1} = 2\cos(2\pi/9)`$ generate the maximal real subfield $`\mathbb{Q}(\alpha)`$, whose ring of integers $`\mathbb{Z}[\alpha]`$ has narrow class number one so every totally positive unit is a square. The squared modulus $`\mu = |\chi|^2 = 2 - \alpha`$ obeys $`3/\mu = (\alpha + 1)^2`$. Evaluating $`x = \sum_{j=0}^5 c_j \zeta_9^j`$ at $`\zeta_9 = 1`$ gives the residue sum $`\Sigma(x) = \sum_{j=0}^5 c_j`$.

**Theorem (Cyclotomic Ramification and Householder Synthesis).** 

Over $`\mathbb{Z}[\zeta_9][1/\chi] = \mathbb{Z}[\zeta_9][1/3]`$ (formally certified in Lean 4.35.0 ):

- The prime $`\chi = 1 - \zeta_9`$ has field norm $`N_{\mathbb{Q}(\zeta_9)/\mathbb{Q}}(\chi) = 3`$, and $`3 = u \chi^6`$, $`1 - \omega = u_3 \chi^3`$ for explicit units $`u, u_3 \in \mathbb{Z}[\zeta_9]^\times`$. Moreover $`\chi \mid x \iff \Sigma(x) \equiv 0 \pmod{3}`$, giving exact $`O(1)`$ integer division by $`\chi`$.
- Defining least denominator exponent $`\operatorname{lde}_\chi(M)`$ as the minimal $`k \ge 0`$ with $`\chi^k M \in M_3(\mathbb{Z}[\zeta_9])`$, every matrix in $`U_3(\mathbb{Z}[\zeta_9])`$ leaves $`\operatorname{lde}_\chi`$ invariant, while $`3 H_3 = (u_H \chi^3) \mathrm{DFT}_3`$ fixes $`\operatorname{lde}_\chi(H_3) = 3`$. Adjoining $`T_a = \operatorname{\mathrm{diag}}(1, 1, \zeta_9)`$ ($`T_a^3 = S_3`$, $`T_3 = (P_{12} T_a P_{12}) T_a^\dagger`$) closes all three determinant cosets in $`\langle \zeta_9 \rangle / \langle \omega \rangle`$.
- Bypassing the $`-1 \pmod 3`$ obstruction, every three-component unit vector $`w = v/d \in (\mathbb{Z}[\zeta_9][1/\chi])^3`$ with $`|v_0|^2 + |v_1|^2 + |v_2|^2 = |d|^2`$ defines an exact order-$`3`$ Householder reflection

$

R_v(\omega) = I - (1 - \omega) w w^\dagger,
 
\widetilde{R}_v(\omega)^\dagger \widetilde{R}_v(\omega) = |d|^4 I,

$

realized as $`W(X_3 S_3 X_3^\dagger) W^\dagger`$ from a zero-$`T`$ Clifford basis reflection $`R_{e_0}(\omega) = X_3 S_3 X_3^\dagger`$. Composing $`M(\phi, \beta) = R_{e_1}(\omega^2) R_{w(\phi,\beta)}(\omega)`$ yields exact diagonal rotations $`M(\phi, 0) M(\phi, 2\psi + \pi) = \operatorname{\mathrm{diag}}(1, e^{2i\psi}, e^{-2i\psi})`$.

Exact synthesis reduces $`\operatorname{lde}_\chi`$ monotonically by left-multiplying with single layers $`H_3 D`$. Across $`520/520`$ deterministic test words through $`\operatorname{lde}_\chi \le 20`$, the reducer achieves zero failures and cuts mean $`T_3`$-count from $`9.47`$ down to $`5.44`$. For continuous target gates, six-dimensional LLL lattice reduction in $`106`$-bit double-double arithmetic locates cyclotomic pairs $`(u_1, u_2)`$ inside the unit disk with bounded Galois conjugates ($`|\sigma_2|, |\sigma_4| < 0.68`$), rescales $`\xi = \mu^s - |u_1|^2 - |u_2|^2 \in \mathbb{Z}[\alpha]`$ by a unit square, and solves $`|u_0|^2 = \xi`$ via prime factorization and short-vector extraction. Composing diagonal pairs builds arbitrary Cartan gates $`R_Z(\theta_1, \theta_2)`$, and Givens $`\mathrm{SU}(2)^3`$ factorization compiles arbitrary non-diagonal $`\mathrm{SU}(3)`$ gates (Table (referenced section)). Linear regression confirms strict $`O(\log_3(1/\varepsilon))`$ scaling across all three families ($`R^2 \in [0.987, 0.998]`$), cutting arbitrary $`\mathrm{SU}(3)`$ $`T`$-count at $`\varepsilon = 10^{-6}`$ by $`191.8\times`$ below the analytical single-qubit binary Solovay-Kitaev curve .

*Verified $\mathbb{Z*
[\zeta_9][1/\chi]$ approximate $`\mathrm{PU}(3)`$ synthesis sweep measuring exact projective Frobenius distance $`d_{\mathrm{proj}}(U, V) = \sqrt{1 - |\operatorname{\mathrm{Tr}}(U^\dagger V)|/3} < \varepsilon`$ alongside analytical single-qubit binary Ross-Selinger ($`3\log_2(1/\varepsilon)`$) and Solovay-Kitaev references .}

\setlength{\tabcolsep}{3.8pt}

ccccccc@{}}

$`\varepsilon`$ & $`\log_3(1/\varepsilon)`$ & $`R_Z(\pi/7)`$ $`T`$ / err & Cartan $`T`$ / err & Arb. $`\mathrm{SU}(3)`$ $`T`$ / err & Bin. RS & Bin. SK 

$`10^{-2}`$ & $`4.19`$ & $`76`$ / $`3.94\{\times\}10^{-3}`$ & $`164`$ / $`2.52\{\times\}10^{-3}`$ & $`640`$ / $`1.02\{\times\}10^{-3}`$ & $`19.9`$ & $`3{,}682`$ 

$`10^{-3}`$ & $`6.29`$ & $`92`$ / $`3.29\{\times\}10^{-4}`$ & $`234`$ / $`2.67\{\times\}10^{-4}`$ & $`864`$ / $`1.15\{\times\}10^{-4}`$ & $`29.9`$ & $`18{,}413`$ 

$`10^{-4}`$ & $`8.38`$ & $`134`$ / $`3.61\{\times\}10^{-5}`$ & $`278`$ / $`3.24\{\times\}10^{-5}`$ & $`1{,}042`$ / $`2.92\{\times\}10^{-5}`$ & $`39.9`$ & $`57{,}694`$ 

$`10^{-5}`$ & $`10.48`$ & $`158`$ / $`3.27\{\times\}10^{-6}`$ & $`348`$ / $`3.33\{\times\}10^{-6}`$ & $`1{,}288`$ / $`2.94\{\times\}10^{-6}`$ & $`49.8`$ & $`139{,}914`$ 

$`10^{-6}`$ & $`12.58`$ & $`190`$ / $`3.83\{\times\}10^{-7}`$ & $`396`$ / $`3.42\{\times\}10^{-7}`$ & $`1{,}504`$ / $`1.65\{\times\}10^{-7}`$ & $`59.8`$ & $`288{,}542`$ 

### Magic Distillation

By the Eastin-Knill theorem , no single stabilizer code realizes a universal transversal gate set, separating fault-tolerant computation into a magic-state distillation factory feeding high-distance storage blocks. For qutrits, the punctured ternary Golay CSS code $`[[11, 1, 5]]_3`$  distills $`|M_T\rangle = T_3|+_3\rangle`$ directly because sign-normalizing its $`[11, 5, 6]_3`$ dual parity-check matrix $`H_5`$ obeys $`H_5 H_5^\top = 0 \pmod{3}`$ and $`H_5 \mathbf{1} = 0 \pmod{3}`$, making $`\tilde{C}_T^{\otimes 11}`$ transversal on $`[[11, 1, 5]]_3`$. Under single-qutrit dephasing infidelity $`p`$, its dual weight enumerator $`1 + 132 z^6 + 110 z^9`$ and logical error enumerator $`132 z^5 + 330 z^8 + 24 z^{11}`$ yield quintic error suppression $`(33/8) p^5`$ with exact rational fixed-point factorization proved in Lean 4 :

$

2048\bigl((1 - p) P_{\mathrm{err}}(p) - p P_{\mathrm{ok}}(p)\bigr) = p(3p - 2)(3p^2 - 6p + 2) Q(p),

$

where $`Q(p) > 0`$ on $`(0, 1/2)`$ by an explicit Bernstein-like expansion. The positive root of $`3p^2 - 6p + 2 = 0`$ certifies the exact distillation threshold and overhead exponent

$

p_{\mathrm{th}} = 1 - \frac{1}{\sqrt{3}} \approx 42.26%,
 
\gamma(11, 5) = \frac{\log 11}{\log 5} \approx 1.4899 < \frac{3}{2} < \frac{12}{5} < \frac{\log 15}{\log 3} \approx 2.4650.

$

At $`p = 0.01`$, $`[[11, 1, 5]]_3`$ achieves $`89.53\%`$ acceptance and output infidelity $`4.34 \times 10^{-10}`$, beating the binary $`[[15, 1, 3]]_2`$ Bravyi-Kitaev factory  ($`p_{\mathrm{th}} = 14.15\%`$, output $`3.61 \times 10^{-5}`$) by $`83{,}198\times`$. Direct transversal $`T_3^\dagger`$ also exists on the $`26`$-qutrit punctured ternary Reed-Muller code $`\mathrm{RM}_3(1, 3)^*`$ .

This factory role must remain separated from storage codes. Neither the $`12`$-qutrit even-line slice $`[[12, 1, 4]]_3`$ nor the $`24`$-qutrit bulk code $`[[24, 1, 8]]_3`$ of Chapter (referenced section) supports a transversal third-level gate distilling $`|M_T\rangle`$. Both serve strictly as high-distance post-selected storage buffers ($`8`$-Pauli depolarizing suppression $`(9/512) p^4`$ on $`[[12, 1, 4]]_3`$ and channel-agnostic weight-$`\ge 8`$ suppression $`\le 8.12 \times 10^{-11}`$ on $`[[24, 1, 8]]_3`$ at $`p = 0.01`$) fed by distilled $`|M_T\rangle`$ states from $`[[11, 1, 5]]_3`$ (Figure (referenced section)).

\resizebox{\textwidth}{!}{
}

*Ternary Clifford hierarchy and magic-state distillation. (a) Nested gate tower inside $\mathbb{Z*
[\zeta_9][1/6]$ compiling arbitrary $`\mathrm{PU}(3)`$ rotations in $`O(\log_3(1/\varepsilon))`$ $`T`$-count. (b) Exact output infidelity $`p_{\mathrm{out}}(p)`$ separating $`[[11,1,5]]_3`$ Golay distillation ($`p_{\mathrm{th}} = 1 - 1/\sqrt{3} \approx 42.26\%`$) from binary $`[[15,1,3]]_2`$ ($`14.15\%`$).}

### Spectral Transforms

Pairing the $`\mathbb{Z}[\zeta_9][1/3]`$ gate set with the $`24`$-port geometry of $`D_4`$ and $`\{3,4,3,4\}`$ yields four exact algorithmic primitives that operate directly on ternary registers (summarized quantitatively in Table (referenced section)).

**Twenty-four-port QSVT and QSP.** 
Quantum singular value transformation (QSVT)  embeds a matrix inside the top-left corner of a larger unitary so polynomial functions can be applied directly to its singular values, while quantum signal processing (QSP)  selects a short sequence of single-ancilla rotation angles to sculpt the desired polynomial filter. On any $`24`$-regular graph of $`N`$ vertices with port involution $`\mathrm{opp}`$, the shift $`S|v, p\rangle = |\mathrm{next}(v, p), \mathrm{opp}(p)\rangle`$ obeys $`S^2 = I`$. Conjugating $`S`$ by $`\mathrm{PREP}|0\rangle = (1/\sqrt{24})\sum_{p=0}^{23} |p\rangle`$ produces an exact block-encoding of $`A/24`$ and Chebyshev walk polynomials (formally certified in Lean 4.35.0 ):

$

U_A = (\mathrm{PREP}^\dagger \otimes I_N)  S  (\mathrm{PREP} \otimes I_N),
 
(\langle 0| \otimes I_N) (\Pi U_A)^k (|0\rangle \otimes I_N) = T_k(A/24),

$

with $`\Pi = (2|0\rangle\langle 0| - I_{24}) \otimes I_N`$. The $`24`$-port ancilla packs into $`3`$ qutrits ($`27`$ states, $`11.1\%`$ spare) compared with $`5`$ qubits ($`32`$ states, $`25.0\%`$ spare).

**Zero-leakage base-$`3`$ Fourier transforms.** 
On $`m`$ qutrits ($`N = 3^m`$), both $`(-i) F_3 = -\frac{2\omega + 1}{3}\tilde{F}_3`$ and $`F_9 = \frac{1}{3}\tilde{F}_9`$ sit strictly inside $`\mathbb{Z}[\zeta_9][1/3]`$, with exact orthogonality $`\tilde{F}_3^\dagger \tilde{F}_3 = 3 I_3`$ and $`\tilde{F}_9^\dagger \tilde{F}_9 = 9 I_9`$ proved in Lean 4 (while $`m \ge 3`$ introduces controlled $`3^m`$-th root rotations beyond $`\mathbb{Z}[\zeta_9]`$). Because $`3^k`$ divides $`3^m`$ cleanly whereas $`3^k`$ never divides $`2^n`$, period finding on powers of three using $`\mathrm{QFT}_{27}`$ and $`\mathrm{QFT}_{81}`$ incurs zero spectral leakage, eliminating the Dirichlet leakage of binary $`\mathrm{QFT}_{32}`$ and $`\mathrm{QFT}_{64}`$ (while binary continued fractions still recover $`r = 3^k`$ in $`O(1)`$ shots inside $`\mathrm{BQP}`$).

**Non-Abelian hidden subgroup sampling.** 
The hidden subgroup problem (HSP) asks to identify an unknown symmetry subgroup of a finite group from oracle evaluations that stay constant on its cosets, generalizing Shor's factoring algorithm. Both the extraspecial Pauli group $`\Delta(27) = \langle X_3, Z_3 \rangle`$ ($`9 \cdot 1^2 + 2 \cdot 3^2 = 27`$) and the binary tetrahedral group $`2T = \mathrm{SL}(2, 3)`$ ($`3 \cdot 1^2 + 3 \cdot 2^2 + 1 \cdot 3^2 = 24`$) act natively on qutrit Paulis and $`D_4`$ roots. Lean 4 proves that trace conjugacy invariance blinds weak Fourier sampling across every conjugate subgroup class ($`\mathrm{TV} = 0`$). Applying the Pretty-Good Measurement (PGM), a canonical square-root measurement that nearly maximizes discrimination among non-orthogonal coset states, lifts recovery sharply across all non-normal classes (including the $`12`$ non-normal $`C_3`$ subgroups of $`\Delta(27)`$, which span the four mutually unbiased bases (MUBs) of $`\mathbb{C}^3`$, frames so completely misaligned that a definite outcome in one gives uniform outcomes in every other).

*Verified numerical accuracy and discrimination benchmarks for native $`24`$-port and ternary spectral primitives .*

\setlength{\tabcolsep}{3.8pt}

llX@{}}

Primitive & Substrate / Group & Verified quantitative outcome 

$`24`$-port QSVT block-encoding & $`T^4_{D_4}(4)`$ ($`N\{=\}128`$), $`M_{640}`$ ($`\Delta{=}0.50`$) & Encoding err $`\le 3.35\{\times\}10^{-16}`$, deg-$`20`$ $`e^{-i(A/24)t}`$ err $`1.45\{\times\}10^{-15}`$ 

QSP filter & linear solver & Single-ancilla QSP on $`A/24`$ & Phase synth.\ err $`6.35\{\times\}10^{-11}`$, inversion err $`2.57\{\times\}10^{-12}`$, unit Dolph-Chebyshev 

Base-$`3`$ $`\mathrm{QFT}_{27}`$, $`\mathrm{QFT}_{81}`$ & $`r = 3, 9`$ periodic states & $`0.00\%`$ spectral leakage ($`< 10^{-15}`$) vs.\ $`19.63\%`$/$`22.78\%`$ on $`\mathrm{QFT}_{32}`$/$`\mathrm{QFT}_{64}`$ 

Strong PGM HSP ($`\Delta(27)`$) & $`C_3`$ class / all $`12`$ non-normal $`C_3`$ & Weak $`\mathrm{TV}\{=\}0`$, strong PGM $`7/9 \to 25/27`$ ($`0.9259`$) and $`1/4 \to 0.6327`$ 

Strong PGM HSP ($`2T`$) & Conjugate $`C_3`$ ($`\cos^2\{=\}1/9`$ in $`3\mathrm{D}`$) & Weak $`\mathrm{TV}\{=\}0`$, strong PGM $`9/16 \to 0.8508`$ 

**Hyperbolic ternary bucket-brigade qRAM.** 
Quantum random-access memory (qRAM) uses a branching router tree to retrieve classical data in coherent superposition across all queried addresses. Because each ideal $`24`$-cell dock sends $`18`$ facets downward into the cusp, a depth-$`D`$ full ternary routing tree ($`N = 3^D`$ leaves, $`R(D) = (3^D - 1)/2`$ routers) embeds with multiplicity $`18^D / 3^D = 6^D`$. Each router stores $`\{|W\rangle, |0\rangle, |1\rangle, |2\rangle\}`$ in $`2`$ logical qutrits and routes a superposition query in $`T(D) = 2D + 1`$ steps. Under independent branch faults with router survival $`r = (1 - p)^{2D+1}`$ , query fidelity obeys $`q_{D+1}(r) = (r/3) q_D(r) + (2r/3) r^{2D}`$, yielding the Lean-certified polylogarithmic bound

$

1 - q_D\bigl((1 - p)^{2D+1}\bigr) \le 2D(2D + 1) p = O\bigl(p \log_3^2 N\bigr),

$

and $`1 - F_{\mathrm{coh}} \le 4D(2D + 1)p`$ for coherent phase errors. At $`p = 10^{-4}`$ and $`D = 8`$ ($`N = 6{,}561`$), bucket-brigade infidelity stays below $`0.03`$ while naive fanout exceeds $`0.99`$ (with total stored hardware remaining $`O(N)`$).

### Applications

Inside standard quantum complexity limits, native ternary registers and $`D_4`$/$`\{3,4,3,4\}`$ geometry deliver measurable operational reductions across five concrete workloads (Table (referenced section)).

*Native qutrit and $`D_4`$/${3,4,3,4*
$ quantum algorithm benchmarks inside $`\mathrm{BQP}`$ .}

\setlength{\tabcolsep}{3.6pt}

llX@{}}

Workload & Structural source & Verified quantitative separation 

Max-$`3`$-Cut QAOA & Native $`3^n`$ basis, $`0`$ penalty & $`K_{2,2,2}`$ ($`p\{=\}3`$): $`r = 0.9437`$ ($`0\%`$ leak, $`24`$ $`\mathrm{SUM}_3`$) vs.\ binary $`0.7631`$ ($`6.2\%`$ leak, $`84`$ CNOTs) 

$`4\mathrm{D}`$ Wave PDE & $`D_4`$ spherical $`5`$-design & $`O(a^4)`$ vs.\ $`\mathbb{Z}^4`$ $`O(a^2)`$: $`78\times`$ ($`10^{-2}`$), $`9{,}839\times`$ ($`10^{-3}`$), $`194{,}377\times`$ ($`10^{-4}`$) $`5\mathrm{D}`$ savings 

Spatial Search & $`M_{640}`$ ($`\Delta{=}0.50`$) and $`D_4`$ & $`p_{\mathrm{peak}} = 0.4718`$, $`T_* = 1.107\sqrt{N}`$ on $`M_{640}`$ ($`0.491`$ on $`D_4`$) vs.\ $`0.222`$ on $`2\mathrm{D}`$ $`\mathbb{Z}^2`$ 

Classical Shadows & $`\mathrm{PG}(1,3)`$ $`2`$-design $`C_1(3)`$ & $`\mathbb{E}[\hat{O}^2] \le 4\operatorname{\mathrm{Tr}}(O_0^2)`$, exact $`2`$- vs.\ $`3`$-design split ($`16.0`$ vs.\ $`11.2`$ on $`|0\rangle\langle 0|`$) 

Color Registers & Native $`3`$-level $`\Delta(27)`$ & $`n\{=\}12`$: $`31.57\times`$ smaller space than $`4^{12}`$ padding, $`0\%`$ vs.\ $`27.18\%`$ baryon leakage at $`p\{=\}0.05`$ 

**Max-$`3`$-Cut QAOA and $`D_4`$ split-step PDEs.** 
The Quantum Approximate Optimization Algorithm (QAOA) alternates a problem cost layer and a state-mixing layer to steer a quantum register toward low-cost combinatorial colorings. Mapping each vertex of a graph $`G = (V, E)`$ to one qutrit puts every $`3`$-coloring in bijection with the computational basis of $`\mathbb{C}^{3^n}`$ using the two-body cost Hamiltonian

$

H_C = \sum_{(u,v)\in E} \left[\frac{2}{3} I - \frac{1}{3}\bigl(Z_u Z_v^\dagger + Z_u^\dagger Z_v\bigr)\right]

$

and zero penalty terms, eliminating the $`(4/3)^n`$ wasted-state blowup and $`6|E| + 2|V|`$ CNOT overhead of two-qubit encodings. On $`4\mathrm{D}`$ wave PDEs, the $`24`$ unit roots of $`D_4`$ form a spherical $`5`$-design ($`\sum (u_r \cdot k)^2 = 6|k|^2`$, $`\sum (u_r \cdot k)^4 = 3|k|^4`$), so tuning the Courant step to $`\tau_{D_4} = a/\sqrt{2}`$ cancels $`O(a^2)`$ dispersion error isotropically on $`S^3`$ down to $`(1/5760)(a|k|)^4`$. Charging $`1`$-hop $`D_4`$ for both its $`2\times`$ packing density and $`3\times`$ stencil degree still yields an $`O(\varepsilon^{-5/4})`$ $`5\mathrm{D}`$ spacetime stencil reduction over $`1`$-hop $`\mathbb{Z}^4`$ (noting that $`2`$-hop $`17`$-point $`\mathbb{Z}^4`$ stencils also reach $`O(a^4)`$ at higher routing cost).

**Spatial search and classical shadows.** 
Coined Grover spatial search on $`M_{640}`$ ($`N = 640`$, $`\Delta = 0.50`$) matches flat $`4\mathrm{D}`$ $`D_4`$ tori ($`p_{\mathrm{peak}} = 0.4908`$, $`T_* = 1.149\sqrt{N}`$ at $`N = 512`$) and avoids the $`O(1/\log N)`$ success depression seen on $`2\mathrm{D}`$ $`\mathbb{Z}^2`$ (Table (referenced section)). Hyperbolic curvature is not needed for $`O(\sqrt{N})`$ search because any lattice of dimension $`d \ge 4`$ reaches $`O(\sqrt{N})`$, and every trajectory obeys the Bennett-Bernstein-Brassard-Vazirani (BBBV) query lower bound  showing that no quantum search can find an unmarked item in fewer than $`\Omega(\sqrt{N})`$ oracle calls ($`T_* \ge 1.409 (\pi/4)\sqrt{N}`$, zero violations).

For classical shadow tomography , the $`12`$ cleared-denominator $`\mathrm{PG}(1, 3)`$ MUB vectors satisfy exact projective $`2`$-design twirling and yield the shadow inverse channel

$

\sum_{b, a} \bigl|v_a^{(b)}\bigr\rangle\bigl\langle v_a^{(b)}\bigr|^{\otimes 2} = 9\bigl(I + \mathrm{SWAP}\bigr),
 
\mathcal{M}^{-1}(X) = 4X - \operatorname{Tr}(X)I,

$

with variance ceiling $`\mathbb{E}[\hat{O}^2] \le 4\operatorname{\mathrm{Tr}}(O_0^2)`$, strictly separating $`C_1(3)`$ from the binary $`3`$-design $`C_1(2)`$. Likewise, $`O(\log_3 N)`$-depth isometric ternary tree tensor networks avoid the $`O(2.93^{-N})`$ barren plateau of deep $`O(N)`$ brickwork ($`5.25 \times 10^{-2}`$ variance at $`N = 81`$), though matched shallow $`O(\log N)`$ $`1\mathrm{D}`$ brickwork controls ($`3.24 \times 10^{-1}`$) prove that logarithmic causal-cone depth rather than curvature alone drives local trainability.

**Native qutrit color registers.** 
Encoding $`n`$ three-state quark color indices directly into $`n`$ qutrits matches the $`\Delta(27) = \langle Z_3, X_3 \rangle < \mathrm{SU}(3)`$ Weyl-Heisenberg subgroup natively with $`0\%`$ unphysical states, avoiding both the $`(4/3)^n`$ Hilbert bloat ($`31.57\times`$ at $`n = 12`$) and the operator-entangling single-site shift ($`2\sqrt{3}`$ entanglement norm) of naive $`2`$-qubit padding. Under $`10`$-step depolarizing evolution of the $`3`$-quark baryon singlet $`|B\rangle = (1/\sqrt{6})\sum \varepsilon_{abc}|a, b, c\rangle`$ at $`p = 0.05`$, native qutrits keep unphysical leakage identically zero while $`2`$-qubit padding leaks $`27.18\%`$ into unphysical $`|11\rangle`$ states. Replacing continuous $`\mathrm{SU}(3)`$ by finite $`\Delta(27)`$ still meets a first-order bulk freezing transition near $`\beta_f \approx 1`$-$`2`$ , so this advantage applies specifically to color-register encoding rather than continuum $`\mathrm{SU}(3)`$ Yang-Mills dynamics.

> **Scope (BQP and Fault-Tolerant Overhead Scope):** Every finite-degree automaton on $`\{3,4,3,4\}`$ or $`D_4`$ simulates $`T`$ steps on $`N`$ sites in $`24 N T`$ local gates inside $`\mathrm{BQP}`$ and respects the BBBV $`\Omega(\sqrt{N})`$ oracle lower bound without exception. Moreover, phenomenological fault-tolerant spacetime volume estimates comparing $`[[11,1,5]]_3`$ against binary surface codes ($`51.7\times`$ to $`1{,}464\times`$ at $`p_3 = p_2`$ with break-even physical error ratios $`p_3/p_2 \in [4.13, 6.97]`$ under $`p_{\mathrm{th},3} = 0.008`$) assume single-shot thresholds substantially higher than current circuit-level decoders achieve. Achieving practical qutrit fault tolerance requires turning next to the stabilizer codes, holographic towers, and compact four-dimensional qLDPC manifolds of Chapter (referenced section).

---

## Hyperbolic Codes

Protecting fragile qutrit superpositions across the same $`24`$-cell and four-dimensional hyperbolic geometries exposes three distinct error-correction architectures. At the single-dock level, lifting $`W(F_4)`$ through local-Clifford triality produces a unique $`5`$-uniform $`[[24, 1, 8]]_3`$ holographic tensor whose radial distance grows exponentially across $`\{3,4,3,4\}`$. On flat four-dimensional tori, oriented $`2`$-form complexes raise a macroscopic membrane barrier against thermal noise. On closed zero-cusp $`120`$-cell hyperbolic $`4`$-manifolds, constant-rate qLDPC memories preserve strictly bounded check weights across arbitrary covers while pairing with constant-weight homological surgery and strictly weight-$`2`$ hyperbolic Floquet schedules .

> **Intuition (Why Four Dimensions and Negative Curvature Rewrite Error Correction):** In a $`2\mathrm{D}`$ planar surface code, a logical error is a $`1\mathrm{D}`$ string whose endpoints move across the grid at constant energy cost, and encoding rate $`k/n`$ shrinks toward zero as distance grows. Moving to $`4\mathrm{D}`$ turns logical operators into $`2\mathrm{D}`$ membranes whose perimeter grows linearly with size, creating a macroscopic energy barrier and enabling single-shot syndrome meta-checks. Replacing flat cubes with closed negatively curved $`120`$-cell manifolds lifts the encoding rate to a constant floor ($`k/n \ge 13/72`$) without allowing check weights to grow.

### Twenty-Four-Leg Classification

A stabilizer code protects logical quantum data by enforcing a commuting set of multi-qutrit Pauli parity checks: errors flip check outcomes and announce their location without revealing the stored superposition. A code state is called $`k`$-uniform when every subset of $`k`$ physical qutrits looks maximally mixed on its own, meaning no $`k`$-site erasure can steal a single bit of logical information. Formally, a $`24`$-qutrit stabilizer code over $`\mathbb{F}_3`$ is an isotropic subspace $`\mathcal{S} \subset \mathbb{F}_3^{48}`$ with respect to the symplectic pairing 

$

\langle u, v \rangle_\omega = \sum_{r=0}^{23}\bigl(u_{X,r} v_{Z,r} - u_{Z,r} v_{X,r}\bigr) \pmod{3}.

$

Reducing the $`24`$ root coordinates of $`D_4`$ modulo $`3`$ gives a self-orthogonal $`4 \times 24`$ matrix $`R_4`$ and its $`5 \times 24`$ extension $`R_5 = R_4 + \operatorname{span}(\mathbf{1})`$, yet antipodal pairs ($`r_a + r_{\bar{a}} = 0`$) trap $`R_4^\perp`$ at weight $`2`$ and equilateral $`A_2`$ root triples ($`r_a + r_b + r_c = 0`$) trap $`R_5^\perp`$ at weight $`3`$ ($`[[24, 14, 3]]_3`$). Exhaustive enumeration across all $`32`$ $`W(F_4)`$-invariant CSS submodules confirms $`d \le 3`$, and untwisted $`W(F_4)`$-invariant non-CSS codes top out at $`[[24, 0, 4]]_3`$ and $`[[24, 1, 6]]_3`$ ($`d_{\mathrm{pure}} = 4`$).

Breaking past $`d_{\mathrm{pure}} = 4`$ under full $`1{,}152`$-element $`W(F_4)`$ symmetry requires pairing each Coxeter reflection $`s_k \in W(F_4)`$ with a uniform single-qutrit Clifford matrix $`A_k \in \mathrm{GL}_2(\mathbb{F}_3)`$:

$

A_0 = A_1 = \begin{pmatrix} 1 & 0 
 0 & 1 \end{pmatrix},  
A_2 = K = \begin{pmatrix} 1 & 0 
 0 & 2 \end{pmatrix},  
A_3 = K P = \begin{pmatrix} 1 & 1 
 0 & 2 \end{pmatrix},  
P = \begin{pmatrix} 1 & 1 
 0 & 1 \end{pmatrix},

$

generating the $`S_3`$-triality homomorphism $`W(F_4) \to S_3 = \langle K, P \rangle < \mathrm{GL}_2(\mathbb{F}_3)`$ whose restriction to proper rotations $`2T \circ 2T \subset W(F_4)^+`$ lands in unitary $`C_3 = \langle P \rangle < \mathrm{SL}_2(\mathbb{F}_3)`$. Splitting the $`24`$ roots into antipodal-even and antipodal-odd sectors decomposes $`\mathbb{F}_3^{48} = (U_3 \oplus U_9 \oplus V_-) \otimes \mathbb{F}_3^2`$, where $`U_3`$ is frame-constant, $`U_9`$ is frame-zero-sum even, and $`V_-`$ is antipodal-odd. Assembling one Artin-Wedderburn covariant isotropic summand per sector constructs

$

\mathcal{S}_{\mathrm{bulk}} = \bigl\langle X^{\otimes 24},  Z^{\otimes 24} \bigr\rangle \oplus W_9^{(6)} \oplus L_{V_-}^{(6)},
 
\mathcal{S}_{\mathrm{pure}} = \mathcal{S}_{\mathrm{bulk}} \oplus \langle X_L \rangle,

$

where $`L_{V_-}^{(6)} = (R_8, 0) \oplus (0, R_4)`$ is a $`12`$-dimensional odd CSS block and $`W_9^{(6)}`$ is a $`9`$-dimensional non-CSS block annihilating every weight-$`4`$ even difference.

**Theorem (Unique $`W(F_4)`$-Covariant $`5`$-Uniform {$`[[24, 1, 8).** ]_3`$} Code]

Over $`\mathbb{F}_3^{48}`$ (formally certified in Lean 4.35.0 ):

- $`\mathcal{S}_{\mathrm{bulk}}`$ (rank $`23`$) and $`\mathcal{S}_{\mathrm{pure}}`$ (rank $`24`$) are strictly isotropic and invariant under all $`1{,}152`$ elements of $`W(F_4)`$ via (referenced equation), with explicit isotropic Darboux dual basis $`\{D_0, \dots, D_{23}\}`$ certifying $`\mathcal{S}_{\mathrm{bulk}}^\perp = \operatorname{span}(\mathcal{S}_{\mathrm{bulk}}) \oplus \langle X_L, Z_L \rangle`$.
- Pulling back $`81`$ canonical $`5`$-masks and $`450`$ canonical $`7`$-masks along a seven-level $`W(F_4)`$ orbit chain $`O_1(1) \to \dots \to O_7(450)`$ proves strict $`5`$-uniformity across all $`\binom{24}\{5\} = 42{,}504`$ five-subsets (every $`5`$-qutrit reduced density matrix maximally mixed ), exact pure distance $`d_{\mathrm{pure}}(\mathcal{S}_{\mathrm{bulk}}) = d(\mathcal{S}_{\mathrm{pure}}) = 6`$, and exact logical distance $`d(\mathcal{S}_{\mathrm{bulk}}) = 8`$ with complete erasure recovery across all $`\sum_{k=0}^7 \binom{24}\{k\} = 536{,}155`$ subsets $`|E| \le 7`$.
- Sweeping all $`13`$ $`W(F_4)`$ and $`9`$ $`W(F_4)^+`$ local-Clifford covariance classes confirms $`[[24, 1, 8]]_3`$ and $`[[24, 0, 6]]_3`$ uniquely achieve $`d = 8`$ and $`d_{\mathrm{pure}} = 6`$, alongside compact benchmarks $`[[11, 1, 5]]_3`$ (shortened Golay CSS ) and $`[[12, 1, 4]]_3`$ (even-line slice, $`220/220`$ erasures $`|E| \le 3`$).

### Holographic Tower

Because every dock $`g \in W(\Gamma_{24})`$ on $`\{3,4,3,4\}`$ has Lorentzian height parity $`(H_2(g k_a) - H_2(g)) \equiv 4 \pmod{8}`$ and zero $`4`$-cliques in $`\Gamma_{24}`$, every dock has at most $`3`$ inward facets ($`|\mathrm{In}_H(g)| \le 3 < 5`$) and at least $`21`$ outward facets. Since $`5`$-uniformity strictly exceeds $`3`$, contracting $`T_+ = [[24, 1, 8]]_3`$ on even shells with its conjugate partner $`T_- = K^{\otimes 24}(T_+)`$ on odd shells across qutrit Bell pairs $`|\Phi^+\rangle = \frac{1}{\sqrt{3}}\sum_{m=0}^2 |mm\rangle`$ cancels the Bell-contraction transpose $`Z \mapsto Z^{-1}`$ and maintains full $`W(F_4)`$ covariance across all four Coxeter generators on every glued facet.

By Choi-Jamio{\l}kowski duality, each dock pushes its bulk logical qutrit plus up to $`3`$ inward legs isometrically onto its $`\ge 21`$ outward legs, implementing an all-radius four-dimensional ternary HaPPY holographic tensor network  (Figure (referenced section)). Pushing a weight-$`8`$ origin logical across one shell-$`1`$ cone requires weight at least $`5`$ on outward legs, lifting the origin logical distance cleanly from $`d^{(0)}(B_0) = 8`$ to exact $`d^{(0)}(B_1) = 40`$ ($`25`$ docks, $`552`$ boundary legs, where $`72`$ antipodal lines or $`144`$ boundary qutrits can be erased with zero logical loss across all $`24`$ cones).

At radius $`2`$, the ball $`B_2`$ contains $`481`$ docks and $`10{,}392`$ boundary legs. Combinatorial edge-packing alone gave $`d^{(0)}(B_2) \ge 98`$, which Lean 4.35.0 sharpens dramatically using an exact $`(5, -1)`$ dual inactive-cell potential $`5 c_1(v) - c_2(v) \ge 2`$ proved unconditionally across all $`3^{23}`$ bulk stabilizers of $`\mathcal{S}_{\mathrm{bulk}}`$ together with $`W(F_4)`$-orbit Pauli-aware exhaustion on $`w_0 \in \{8, \dots, 13\}`$ and an explicit $`481`$-dock weight-$`176`$ logical contraction :

$

d^{(0)}(B_0) = 8,  
d^{(0)}(B_1) = 40,  
152 \le d^{(0)}(B_2) \le 176,  
u^3 - 12 u + 12 = 0,

$

where $`u = 24 r_\infty = (\lambda_{3434} + 1)/(\lambda_{3434} - 1) \in (1.115749, 1.115750)`$ fixes the exact asymptotic bulk-to-boundary encoding rate at $`r_\infty \approx 0.0464895`$ ($`1152 r_\infty^3 - 24 r_\infty + 1 = 0`$). Exact isometric pushing enforces discrete Ryu-Takayanagi (RT) and Faulkner-Lewkowycz-Maldacena (FLM) entanglement-wedge reconstruction across boundary subregions.

\resizebox{\textwidth}{!}{
}

*Four-dimensional ternary HaPPY holographic code on ${3,4,3,4*
$. (a) Bipartite $`T_+`$/$`T_-`$ gluing lifts origin logical distance from $`8`$ ($`B_0`$) to $`40`$ ($`B_1`$) and $`[152, 176]`$ ($`B_2`$). (b) Two distinct operational properties of $`[[24, 1, 8]]_3`$ separated cleanly: at the origin dock ($`0`$ inward legs), distance $`d = 8`$ recovers the single bulk qutrit from any $`\ge 17`$ intact legs across all $`536{,}155`$ erasures $`|E| \le 7`$, whereas at every outer shell dock, $`5`$-uniformity pushes up to $`3`$ inward legs plus $`1`$ bulk leg ($`4 < 5`$) isometrically onto its $`\ge 21`$ outward legs.}

Testing dynamical preservation of $`[[24, 1, 8]]_3`$ exposes a sharp rigidity boundary. Bare non-stabilizer automata leak out of the codespace, and twisted $`S_3`$-triality collapses diagonal Bose-Mesner quadratic shapes preserving $`[[24, 1, 8]]_3`$ down to $`\{I, R\}`$. Conversely, because $`24 \equiv 0 \pmod{3}`$, the uniform order-$`3`$ star Clifford $`U_{\mathrm{star}}(1) \in \mathrm{Sp}(50, 3)`$ couples an origin dock symmetrically to its $`24`$ shell-$`1`$ neighbors with full $`W(F_4)`$ covariance, and every bulk Floquet Clifford lifts symbolically to the boundary via $`U_{\mathrm{bdy}}(v) = v + (U_{\mathrm{bulk}} - I)\Pi_L(v)`$ with zero stabilizer leakage.

### Four-Dimensional Thermal Memory

Holographic codes supply erasure redundancy, whereas passive thermal self-correction requires a macroscopic energy barrier against local errors . Homological codes build commuting checks straight out of topology using one elementary identity: the boundary of a boundary is zero. The surface enclosing any three-dimensional volume is closed and has no boundary curve of its own ($`\partial_2 \partial_3 = 0`$), so assigning $`X`$-checks to edges and $`Z`$-checks to volumes guarantees automatically that every $`X`$-check and $`Z`$-check commute. Placing physical qudits ($`d_q = 2`$ or $`3`$) on the $`2`$-cells of a periodic four-torus $`\mathbb{T}^4`$ tiled by either hypercubes $`\mathbb{Z}^4`$ or the simplicial $`D_4`$ $`16`$-cell honeycomb $`\{3,3,4,3\}`$ defines the oriented $`2`$-form chain complex $`C_3 \xrightarrow{\partial_3} C_2 \xrightarrow{\partial_2} C_1`$ with $`\partial_2 \partial_3 = 0 \pmod{p}`$, encoding $`b_2(\mathbb{T}^4) = 6`$ logical qudits ($`729`$ qutrit states). Exact $`\mathbb{F}_3`$ nilpotency is certified in Lean 4 on both $`Q_4`$ and the oriented tetrahedral building block of $`\{3,3,4,3\}`$, and verified in Rust on $`L = 3`$ $`D_4`$ ($`2{,}592`$ triangles, $`b_2 = 6`$, zero homology defects) .

In four dimensions, expanding a plaquette droplet into a wrapping logical $`2`$-sheet of area $`L^2`$ passes through an intermediate region of area in $`[L^2/4, 3L^2/4]`$ whose discrete boundary loop has perimeter $`|\partial S| \ge 2L`$ (proved unconditionally for all $`L \ge 2`$ in Lean 4.35.0). Under the ternary $`\mathbb{Z}_3`$ clock penalty $`(3/2)J`$ (or binary $`2J`$) per violated check, the membrane energy barrier scales linearly with $`L`$:

$

\Delta E_{4\mathrm{D}}^{(3)} \ge 3 J L   (\text{vs.\ } 3J \text{ in } 2\mathrm{D}),
 
\Delta E_{4\mathrm{D}}^{(2)} \ge 4 J L   (\text{vs.\ } 4J \text{ in } 2\mathrm{D}),

$

yielding Peierls exponential lifetime scaling $`\tau_{\mathrm{bound}}(L) \propto L^{-4} e^{\alpha L}`$ below $`T_c`$, with non-backtracking loop branching $`\mu = 23`$ on $`D_4`$ versus $`\mu = 7`$ on $`\mathbb{Z}^4`$ (while a general-path simplicial isoperimetric lower bound on $`D_4`$ remains open beyond lexicographic sweeps).

Deterministic fixed-seed Glauber sweeps, local Toom-like cellular automaton decoding , and untruncated coherent perturbation diagonalization  confirm the macroscopic four-dimensional barrier quantitatively across both lattices (Table (referenced section)).

*Thermal self-correction, local cellular automaton decoding, and coherent splitting audits on $4\mathrm{D*
$ $`\mathbb{F}_3`$ and $`2\mathrm{D}`$ control toric codes .}

\setlength{\tabcolsep}{3.8pt}

llX@{}}

Audit / Lattice & Parameters & Verified scaling outcome 

Glauber cold phase ($`\mathbb{Z}^4`$, $`\mathbb{F}_3`$) & $`\beta = 1.38`$, $`L = 3 \to 6`$ & Mean lifetime $`117 \to \ge 31{,}466`$ sweeps ($`\ge 268\times`$), hot & $`2\mathrm{D}`$/$`3\mathrm{D}`$ controls $`< 10`$ 

Glauber cold phase ($`D_4`$, $`\mathbb{F}_3`$) & $`\beta = 2.17`$, $`L = 3 \to 5`$ & Mean lifetime $`6{,}084 \to \ge 44{,}713`$ sweeps (right-censored) 

Local Toom CA decoder ($`\mathbb{Z}^4`$, $`\mathbb{F}_3`$) & $`p = 0.010`$, $`160`$ cyc., $`64`$ trials & Failure $`0.203`$ ($`L\{=\}3`$) $`\to 0.016`$ ($`L\{=\}4`$) $`\to 0/64`$ ($`L\{=\}5`$) vs.\ $`1.000`$ off / $`p\{=\}0.080`$ 

Coherent $`V = h\sum \sigma_i^x`$ ($`2\mathrm{D}`$ control) & Exact diag./Lanczos, $`d = 2, 3, 4`$ & Bravyi-Hastings-Michalakis $`O(h^d)`$ exponents $`\alpha = 2.02, 3.04, 4.08`$ 

### Zero-Cusp Hyperbolic Manifolds

Toric codes on flat $`\mathbb{T}^4`$ encode only $`k = 6`$ logical qudits, so their rate $`k/n`$ vanishes as $`O(L^{-4})`$. Moving to finite-volume quotients of ideal $`\{3,4,3,4\}`$ lifts the rate to a positive constant ($`M_{640}^{\mathrm{filled}}`$ gives $`n = 15{,}360`$, $`k = 576`$, $`3.75\%`$ rate), yet ideal cusps break asymptotic sparsity: capping $`3`$-torus cusps introduces weight-$`36`$ $`3`$-cells on $`M_{640}^{\mathrm{filled}}`$ whose area scales as $`O(p^2)`$ across deeper congruence levels, and $`D^2 \times T^2`$ Dehn filling leaves an unkilled $`2`$-torus per cusp.

**Closed regular $`120`$-cell hyperbolic manifolds eliminate ideal cusps completely, locking every stabilizer check to strictly constant $`O(1)`$ weight across arbitrarily large finite covers.** Switching from the ideal $`24`$-cell to the compact regular $`120`$-cell $`\{5, 3, 3\}`$ ($`120`$ dodecahedral facets, $`720`$ pentagons, $`1{,}200`$ edges, $`600`$ finite vertices)  realizes the $`120`$ facet normals over the golden ring $`\mathbb{Z}[\varphi]`$ ($`\varphi^2 = \varphi + 1`$, $`u \cdot u = 4`$, ridge incidence $`u \cdot v = 2\varphi`$) and certifies exact five-step pentagon closure with zero ridge holonomy in Lean 4.35.0 .

Two closed zero-cusp families span our tower. First, antipodal facet pairing in $`\{5, 3, 3, 5\}`$ builds the closed orientable Davis $`4`$-manifold $`M_{\mathrm{Davis}}`$ ($`f`$-vector $`(1, 60, 144, 60, 1)`$, $`\chi = 26`$, $`\operatorname{vol} = 104\pi^2/3`$). Second, odd-weight $`\mathbb{F}_2^r`$ colorings of the right-angled $`\{5, 3, 3, 4\}`$ $`120`$-cell honeycomb  yield torsion-free closed manifolds $`M_{\mathrm{RA}}`$ tiled by $`N = 2\,\mathrm{s}`$ copies ($`f`$-vector $`(75\,\mathrm{s}, 300\,\mathrm{s}, 360\,\mathrm{s}, 120\,\mathrm{s}, 2\,\mathrm{s})`$, $`\chi = 17\,\mathrm{s}`$). Placing one physical qutrit on every pentagonal $`2`$-cell defines a complete five-term oriented $`\mathbb{F}_3`$ cellular chain complex:

$

C_4(M) \xrightarrow{\;\partial_4\;} C_3(M) \xrightarrow{\;\partial_3\;} C_2(M) \xrightarrow{\;\partial_2\;} C_1(M) \xrightarrow{\;\partial_1\;} C_0(M),

$

with $`H_X = \partial_2`$, $`H_Z = \partial_3^\top`$, primal meta-check $`M_X = \partial_1`$, and dual meta-check $`M_Z = \partial_4^\top`$.

**Theorem (Compact Cover Rate and Meta-Check Separation).** 

For closed orientable $`120`$-cell $`4`$-manifolds and their finite unramified degree-$`m`$ covers (with parts (1)-(2) machine-checked in Lean 4.35.0 ):

- Exact five-term nilpotency $`\partial_1 \partial_2 = \partial_2 \partial_3 = \partial_3 \partial_4 = 0 \pmod{3}`$ enforces CSS commutation $`H_X H_Z^\top = 0`$, the universal circuit-level hook-weight ceiling on any check $`c`$ of weight $`w`$,

$

\min\bigl(\operatorname{wt}(h),\; \operatorname{wt}(h - a c)\bigr) \le \lfloor w/2 \rfloor,

$

and dual-sector single-shot fault isolation across data errors $`(e_Z, e_X)`$, ancilla hook errors $`(h_Z, h_X)`$, and readout faults $`(m_X, m_Z)`$:

$

M_X\bigl(H_X(e_Z + h_Z) + m_X\bigr) = M_X m_X,
 
M_Z\bigl(H_Z(e_X + h_X) + m_Z\bigr) = M_Z m_Z.

$

- By closed $`4`$-manifold Poincar\'e duality ($`b_2 + 2 = m\chi_0 + 2 b_1`$), every cover preserves exact base check weights ($`w_X, w_Z \le 12`$ on $`M_{\mathrm{Davis}}`$, $`w_X = 6, w_Z = 12`$ on $`M_{\mathrm{RA}}`$) while obeying the volume-locked rate floors

$

\frac{k}{n}\Big|_{M_{\mathrm{Davis}}} \ge \frac{13}{72} \approx 18.06%   (b_1 \ge 1),
 
\frac{k}{n}\Big|_{M_{\mathrm{RA}}} \ge \frac{17}{360} - \frac{1}{180 s} \approx 4.72%.

$

- Every odd-order metabelian group $`\mathbb{Z}_p \rtimes_u \mathbb{Z}_q`$ ($`p, q \ge 3`$ odd, $`u^q \equiv 1 \pmod{p}`$, $`u \not\equiv 1`$) and every odd-prime Heisenberg group $`\mathrm{Heis}(\mathbb{F}_q)`$ ($`q \ge 3`$ prime) is non-abelian and strictly involution-free ($`x^2 = 1 \Rightarrow x = 1`$), eliminating the order-$`2`$ sign-flip involution collapse $`(a, h)^2 = 1`$ that forces $`d = 2`$ on dihedral covers such as $`S_3`$.
- Structural meta-check constraint ratios $`\operatorname{rk}(M)/(\text{stabilizer count})`$ separate three regimes unconditionally: $`M_{\mathrm{Davis}}`$ covers sit strictly below $`1/60 \approx 1.67\%`$ in both sectors ($`> 59/60`$ unconstrained readout nullspace), right-angled $`M_{\mathrm{RA}}`$ ($`s \ge 4`$) reaches $`\ge 24/100`$ in primal weight-$`8`$ $`M_X`$ ($`24.98\%`$ at $`N = 32`$, $`66.75\%`$ unique single-readout identification) while dual weight-$`120`$ $`M_Z`$ stays at $`31/1{,}920 \approx 1.61\%`$, and flat $`4\mathrm{D}`$ $`D_4`$ ($`L \ge 2`$) stays LDPC in both sectors ($`\ge 15/192`$ in $`M_X`$, $`\ge 47/384`$ in $`M_Z`$).

**Proof.** 
Parts (1) and (2) follow directly from chain nilpotency, Euler-Poincar\'e rank-nullity, and unramified covering-sheet weight invariance as formalized in Lean 4.35.0. For part (3), the group orders $`|\mathbb{Z}_p \rtimes_u \mathbb{Z}_q| = pq`$ and $`|\mathrm{Heis}(\mathbb{F}_q)| = q^3`$ are odd, so Lagrange's theorem forbids any element of order $`2`$ (whereas in $`S_3 \cong \mathbb{Z}_3 \rtimes \mathbb{Z}_2`$, every reflection satisfies $`(a, 1)^2 = 1`$), and $`u \not\equiv 1 \pmod{p}`$ and commutator $`[X, Y] = Z \neq 1`$ certify non-commutativity. For part (4), every oriented boundary map $`M`$ onto $`v`$ target cells has zero column sums over $`\mathbb{F}_3`$, bounding $`\operatorname{rk}(M) \le v - 1`$ (attained with equality on connected complexes). On degree-$`m`$ $`M_{\mathrm{Davis}}`$ ($`v = m`$, $`60m`$ checks), $`\operatorname{rk}(M)/(60m) \le (m - 1)/(60m) < 1/60`$, leaving nullspace $`> 59/60`$. On connected $`M_{\mathrm{RA}}`$ ($`s \ge 4`$), primal $`(75\,\mathrm{s} - 1)/(300\,\mathrm{s}) \ge 299/1{,}200 > 24/100`$ while dual $`(2\,\mathrm{s} - 1)/(120\,\mathrm{s}) = 31/1{,}920`$ at $`s = 16`$. On connected $`4\mathrm{D}`$ $`D_4`$ ($`L \ge 2`$, $`L^4 \ge 16`$), $`(L^4 - 1)/(12 L^4) \ge 15/192`$ in $`M_X`$ and $`(3 L^4 - 1)/(24 L^4) \ge 47/384`$ in $`M_Z`$.

Table (referenced section) summarizes the verified algebraic and topological invariants across representative covers spanning $`n = 720`$ to $`n = 13{,}824`$ physical qutrits. Every manifold satisfies $`0/0/0`$ boundary defects over both $`\mathbb{Z}`$ and $`\mathbb{F}_3`$, exact Poincar\'e duality, and $`O(1)`$ check weights $`\le 12`$. Eliminating order-$`2`$ involutions via $`\mathrm{Heis}(\mathbb{F}_3)`$ and odd-order metabelian covers removes the $`d = 2`$ collapse witnessed on $`M_{\mathrm{Davis}} S_3`$, while the $`\mathbb{Z}_{11} \rtimes_3 \mathbb{Z}_5`$ witness ($`d_Z = 4`$) shows candidly that eliminating involutions alone does not automatically exclude higher-order short relations without explicit girth control.

*Verified algebraic and topological invariants across closed zero-cusp $`120`$-cell hyperbolic $`4`$-manifold qutrit qLDPC covers ($`0/0/0`$ $\mathbb{Z*
$ and $`\mathbb{F}_3`$ chain defects, exact Poincar\'e duality, $`O(1)`$ check weights $`\le 12`$) .}

\setlength{\tabcolsep}{3.1pt}

lrrrrrrrr@{}}

Manifold / Deck group & $`m`$ & $`n`$ & $`k`$ & $`k/n`$ & $`w_X / w_Z`$ & $`M_X`$ ratio & $`d_Z`$ & $`d_X`$ 

$`M_{\mathrm{Davis}} S_3`$ (dihedral ctrl) & $`6`$ & $`864`$ & $`234`$ & $`27.08\%`$ & $`12 / 12`$ & $`1.39\%`$ & $`2`$ (exact) & $`2`$ (exact) 

$`M_{\mathrm{Davis}} \mathbb{Z}_5`$ & $`5`$ & $`720`$ & $`176`$ & $`24.44\%`$ & $`12 / 12`$ & $`1.33\%`$ & $`6`$ (exact) & $`6`$ (exact) 

$`M_{\mathrm{Davis}} \mathbb{Z}_7`$ & $`7`$ & $`1{,}008`$ & $`228`$ & $`22.62\%`$ & $`12 / 12`$ & $`1.43\%`$ & $`[7, 14]`$ & $`[7, 14]`$ 

$`M_{\mathrm{Davis}} \mathbb{Z}_7 \rtimes_2 \mathbb{Z}_3`$ & $`21`$ & $`3{,}024`$ & $`664`$ & $`21.96\%`$ & $`12 / 12`$ & $`1.59\%`$ & $`[5, 6]`$ & $`[5, 14]`$ 

$`M_{\mathrm{Davis}} \mathrm{Heis}(\mathbb{F}_3)`$ & $`27`$ & $`3{,}888`$ & $`796`$ & $`20.47\%`$ & $`12 / 12`$ & $`1.60\%`$ & $`[5, 6]`$ & $`[5, 6]`$ 

$`M_{\mathrm{Davis}} \mathbb{Z}_{13} \rtimes_3 \mathbb{Z}_3`$ & $`39`$ & $`5{,}616`$ & $`1{,}180`$ & $`21.01\%`$ & $`12 / 12`$ & $`1.62\%`$ & $`[5, 26]`$ & $`[5, 26]`$ 

$`M_{\mathrm{Davis}} \mathbb{Z}_{11} \rtimes_3 \mathbb{Z}_5`$ & $`55`$ & $`7{,}920`$ & $`1{,}608`$ & $`20.30\%`$ & $`12 / 12`$ & $`1.64\%`$ & $`4`$ (exact) & $`[5, 22]`$ 

$`M_{\mathrm{Davis}} \mathbb{Z}_{19} \rtimes_7 \mathbb{Z}_3`$ & $`57`$ & $`8{,}208`$ & $`1{,}696`$ & $`20.66\%`$ & $`12 / 12`$ & $`1.64\%`$ & $`[5, 6]`$ & $`[5, 38]`$ 

$`M_{\mathrm{Davis}} \mathbb{Z}_{73}`$ (prime) & $`73`$ & $`10{,}512`$ & $`1{,}944`$ & $`18.49\%`$ & $`12 / 12`$ & $`1.64\%`$ & $`[5, 146]`$ & $`[5, 146]`$ 

$`M_{\mathrm{Davis}} \mathbb{Z}_3 \rtimes \mathbb{Z}_2^5`$ & $`96`$ & $`13{,}824`$ & $`2{,}600`$ & $`18.81\%`$ & $`12 / 12`$ & $`1.65\%`$ & $`[5, 8]`$ & $`[5, 8]`$ 

$`M_{\mathrm{RA}} \{5,3,3,4\}`$ ($`N\{=\}32`$) & $`32`$ & $`5{,}760`$ & $`270`$ & $`4.69\%`$ & $`6 / 12`$ & $`24.98\%`$ & $`[5, 8]`$ & $`[5, 329]`$ 

$`M_{\mathrm{RA}} \{5,3,3,4\}`$ ($`N\{=\}64`$) & $`64`$ & $`11{,}520`$ & $`548`$ & $`4.76\%`$ & $`6 / 12`$ & $`24.99\%`$ & $`[5, 2014]`$ & $`[5, 120]`$ 

\resizebox{\textwidth}{!}{
}

*Five-term chain architecture and meta-check sparsity separation. (a) Compact $`4`$-manifold chain complex supporting exact CSS orthogonality and single-shot readout isolation. (b) Meta-check constraint ratio $\operatorname{rk*
(M)/(\text{checks})$ showing why $`M_{\mathrm{RA}}`$ delivers strong single-shot localization in $`M_X`$ ($`24.98\%`$, weight $`8`$) while $`M_{\mathrm{Davis}}`$ and dual $`M_{\mathrm{RA}}`$ remain global-parity bottlenecked ($`< 1.67\%`$).}

### Homological Surgery

Storing logical qutrits in high-rate compact memories solves only half the fault-tolerant problem. Universal logic also requires measuring joint parities across chosen logical qutrits without dismantling their sparse protection. Homological surgery accomplishes this by temporarily sewing an auxiliary ribbon of ancilla qutrits onto the support of a target logical operator, reading the joint parity from low-weight bridge checks, and then splitting the ribbon cleanly away while leaving every spectator logical untouched.

Extending the Cohen-Kim-Bartlett-Brown (CKBB) homological bridge  over $`\mathbb{F}_3`$ measures an arbitrary weight-$`w`$ multi-logical operator $`M = \sum_{v=0}^{w-1} Q_v`$ by coupling the bipartite restriction matrix $`B \in \mathbb{F}_3^{m_B \times w}`$ ($`\ker(B) = \operatorname{span}(\mathbf{1}_w)`$) and short BFS loop basis $`G_{\mathrm{loop}}`$ to an $`L`$-layer ternary path complex $`P_L \in \mathbb{F}_3^{L \times (L-1)}`$ ($`P_L[t, t] = 1`$, $`P_L[t+1, t] = 2`$). Introducing $`n_{\mathrm{anc}} = L m_B + (L - 1)w`$ ancillas partitioned into check layers $`A_C`$ and vertex layers $`A_V`$ defines the merged block matrices

$

H_X' = \begin{pmatrix} H_X & 0 & 0 
 E_0 \otimes Q & I_L \otimes B^\top & P_L \otimes I_w \end{pmatrix},
 
H_Z' = \begin{pmatrix} H_Z & 2(E_0^\top \otimes J_C) & 0 
 0 & P_L^\top \otimes I_{m_B} & 2(I_{L-1} \otimes B) 
 0 & E_0^\top \otimes G_{\mathrm{loop}} & 0 \end{pmatrix}.

$

The companion Lean 4.35.0 proof certifies exact CSS commutation $`H_X' (H_Z')^\top = 0 \pmod{3}`$, zero-residual bridge-sum reconstruction of $`M`$, strictly $`O(1)`$ check weights independent of $`w`$ and $`L`$, and $`100\%`$ spectator preservation, together with a direct symplectic extension to non-CSS codes.

Live verification confirms both CSS and non-CSS surgery cleanly. On $`M_{\mathrm{Davis}} \mathbb{Z}_5`$ ($`[[720, 176, 6]]_3`$) at bridge depth $`L = 6`$, measuring $`\bar{X}_0 + \bar{X}_1`$, $`\bar{X}_2 + \bar{X}_5`$, and $`\bar{X}_0 + \bar{X}_1 + \bar{X}_2`$ lifts original stabilizer weights by at most $`+1`$ ($`12 \to 13`$), keeps loop checks bounded at weight $`4`$, preserves merged distance $`d' \ge 6`$, and leaves all spectator logicals intact. On two disjoint non-CSS $`[[24, 1, 8]]_3`$ blocks ($`w = 16`$, $`L = 8`$, $`n' = 344`$), the symplectic bridge measures $`\bar{X}_A + \bar{X}_B`$ with $`+1`$ original weight ($`24 \to 25`$) while preserving the dual logical $`\bar{Z}_A + 2\bar{Z}_B`$.

### Floquet Schedules

Measuring a weight-$`12`$ stabilizer check directly requires a long chain of entangling gates where one mid-circuit ancilla error can spread across up to six data qutrits. Floquet codes avoid high-weight checks entirely by cycling periodically through simple two-qutrit edge measurements whose products assemble commuting multi-qutrit plaquette stabilizers dynamically over time .

Extracting a closed orientable genus-$`10`$ $`\{4, 6\}`$ hyperbolic surface $`S`$ ($`V = 36`$, $`E = 108`$, $`F = 54`$, $`\chi = -18`$) from an $`A_2`$ root hexagon inside $`M_{640}`$  and taking its trivalent bipartite barycentric dual places $`n = 432`$ qutrits on vertices partitioned into $`V_+ \sqcup V_-`$ with three disjoint weight-$`2`$ matchings $`E_0, E_1, E_2`$ of $`216`$ edges each. Applying anti-symplectic conjugation $`(a, b) \mapsto (2a, b)`$ on $`V_-`$ resolves the ternary check-commutation obstruction across three periodic rounds:

$

M_e^{(0)} = X_u X_v^2,  
M_e^{(1)} = Z_u Z_v,  
M_e^{(2)} = (X Z)_u (X^2 Z)_v,

$

dynamically generating $`198`$ commuting plaquettes ($`108`$ $`4`$-gons, $`54`$ $`8`$-gons, $`36`$ $`12`$-gons), zero non-CSS quadratic phase ($`p_{x,u} p_{z,u} + p_{x,v} p_{z,v} \equiv 0 \pmod{3}`$), and $`k = 2g = 20`$ logical qutrits at every sub-round (formally certified in Lean 4.35.0 ).

Tracking the $`40 \times 40`$ logical monodromy $`\mathcal{M}_{\mathrm{Fl}} \in \mathrm{Sp}(40, \mathbb{F}_3)`$ over one $`3`$-round cycle verifies an exact involution $`\mathcal{M}_{\mathrm{Fl}}^2 = I_{40}`$ ($`6`$-round full period exchanging electric and magnetic sectors across $`20_+ \oplus 20_-`$ eigenspaces). Sub-round code distances stay in $`d(0), d(1) \in [4, 8]`$ and $`d(2) \in [4, 12]`$, while exhaustive fault propagation certifies hook-fault distance $`d_{\mathrm{hook}} \ge 3`$ across all $`207{,}360`$ single two-qutrit gate faults and $`67{,}392`$ endpoint-readout faults. Under live detector-error-model decoding over $`R = 6`$ noisy rounds ($`19{,}440`$ mechanisms, $`N = 400`$ trials), decoding cuts logical error $`29.09\times`$ at $`p = 3 \times 10^{-4}`$ ($`2.8\%`$ decoded versus $`80.0\%`$ raw undecoded Floquet).

**Statevector-verified hardware compilers.** 
Mapping ternary stabilizer and $`T_3`$ circuits onto near-term binary hardware uses the two-qubit subspace encoding $`|0\rangle_3 = |00\rangle`$, $`|1\rangle_3 = |01\rangle`$, $`|2\rangle_3 = |10\rangle`$, with $`|\mathrm{leak}\rangle = |11\rangle`$ isolated identically over $`\mathbb{Z}[\zeta_9]`$ in Lean 4.35.0 . In this encoding, $`T_3^{\mathrm{bin}} = R_z(-2\pi/9) \otimes R_z(+2\pi/9)`$ uses zero entangling $`ZZ`$ gates, and $`(S_3^{\mathrm{bin}})^{p_x p_z}`$ supplies exact Weyl-Heisenberg normal-ordering compensation. Dedicated hardware compilers emit OpenQASM 3.0 circuits for Quantinuum trapped-ion and Qiskit targets (exact $`2^6`$-statevector verification across $`24`$ CSS and non-CSS syndrome circuits with fidelity $`1.000000`$ and leakage $`< 10^{-28}`$) alongside neutral-atom Rydberg acousto-optic deflector (AOD) shuttling schedules (QuEra Bloqade format) passing live kinematics with zero row/column crossings across $`[[11, 1, 5]]_3`$, $`[[12, 1, 4]]_3`$, $`[[24, 1, 8]]_3`$, and $`4\mathrm{D}`$ $`\{4, 3, 3, 4\}`$ blocks.

> **Scope (Circuit-Level Verification Boundary and Open Problems):** All algebraic, topological, homological-surgery, Floquet-monodromy, and hardware-compiler invariants reported above are unconditionally verified in the companion proofs and code. After repairing three defects caught by zero-context code audits (per-trial independent hashing, active per-layer idle noise, and exact $`2\mathrm{D}`$ toric sign pairing, documented in Chapter (referenced section)), re-verified $`80`$-Pauli $`\mathrm{SUM}_3`$ circuit-level sweeps place finite-size $`M_{\mathrm{Davis}}`$ single-shot crossings at $`0.214\%`$ ($`M_X`$) and $`0.213\%`$ ($`M_Z`$) alongside $`1.86\times`$ to $`2.06\times`$ suppression over degrading $`2\mathrm{D}`$ controls (with verified distance ceiling $`d_Z \le 24`$ across tested covers). Two deeper mathematical problems remain open: proving asymptotic power-law distance scaling $`d = \Theta(n^\alpha)`$ along an infinite congruence tower of closed hyperbolic $`4`$-manifolds, and constructing a closed zero-cusp $`4`$-manifold family with simultaneously $`O(1)`$-weight primal $`M_X`$ and dual $`M_Z`$ meta-checks.

---

## Lattice Engineering

The root geometry of $`D_4`$, its even unimodular doubling $`E_8`$, the right-angled Coxeter group $`W(\Gamma_{24})`$, and the $`3`$-adic cyclotomic tower $`\Phi_{3^r}(x)`$ reach well beyond quantum error correction. Together they furnish linear-time neural quantizers, stretch-one routing fabrics, high-girth orthogonal expanders, qutrit quantum cryptographic protocols, and post-quantum Module-LWE rings whose concrete security margins can be audited against standardized lattice benchmarks .

> **Intuition (Why Sphere Packing Compresses Weights and Secures Keys):** Rounding each coordinate of a vector independently tiles space with sharp-cornered cubes whose corners lie far from the center. Projecting four coordinates jointly onto $`D_4`$ or eight coordinates onto $`E_8`$ replaces cubes with tightly packed spheres that leave less wasted corner space, lowering distortion at fixed bit rate once a fast Hadamard rotation spreads isolated outlier spikes. The exact same lattice geometry governs post-quantum hardness: finding a short vector inside a high-dimensional cyclotomic module lattice grows exponentially hard as the dimension increases.

### Nearest-Point Quantization

The four-dimensional checkerboard lattice $`D_4 = \{z \in \mathbb{Z}^4 : \sum z_i \equiv 0 \pmod{2}\}`$ ($`\det = 2`$, $`24`$ roots, $`2\times`$ denser than $`\mathbb{Z}^4`$) and the eight-dimensional lattice $`E_8 = D_8 \cup (D_8 + (\frac{1}{2})^8)`$ ($`\det = 1`$, $`240`$ roots, $`16\times`$ denser than $`\mathbb{Z}^8`$) admit exact linear-time nearest-point decoding . Given $`x \in \mathbb{Q}^d`$, round each coordinate to a nearest integer $`f_i \in \mathbb{Z}`$. If $`\sum f_i`$ is even, $`f \in D_d`$ is already globally optimal. If $`\sum f_i`$ is odd, flipping the single coordinate $`k`$ that maximizes $`|x_i - f_i|`$ toward $`x_k`$ lands in $`D_d`$ at minimal squared penalty

$

\|x - g\|^2 - \|x - f\|^2 = 1 - 2 |x_k - f_k|.

$

Decoding $`E_8`$ applies this $`O(8)`$ rule to both $`x`$ and $`x - (\frac{1}{2})^8`$ and picks the closer coset point (proved globally optimal in Lean 4.35.0 ).

High-rate granular distortion per dimension is fixed by the dimensionless Voronoi second moment ,

$

G(\Lambda) = \frac{1}{d} \operatorname{Vol}\bigl(V(0)\bigr)^{-1 - 2/d} \int_{V(0)} \|x\|^2 dx.

$

Integrating (referenced equation) over the fundamental chambers yields exact rational improvements below scalar cubic rounding $`G(\mathbb{Z}) = 1/12`$: $`G(D_4) = 13/(120\sqrt{2}) \approx 0.07660`$ ($`-8.08\%`$ granular MSE) and $`G(E_8) = 929/12960 \approx 0.07168`$ ($`-13.98\%`$ MSE, $`+0.654 \mathrm{dB}`$). On $`\mathcal{N}(0, 1)`$ at fixed $`4`$-bit rate, non-uniform $`1\mathrm{D}`$ Lloyd-Max  still edges out uniform $`D_4`$ ($`+1.74\%`$), so fixed-rate lattice gains over optimal scalar quantizers begin at $`E_8`$ ($`-19.05\%`$ MSE at $`4`$ bits and $`-11.77\%`$ at $`2`$ bits).

Turning $`E_8`$ into an executable fixed-rate codec requires packing codewords into $`8b`$ bits per $`8`$-vector (certified in Lean 4.35.0). Every point $`v \in E_8`$ has even squared norm $`2k`$, with spherical shell counts governed by $`r_{E_8}(2k) = 240 \sum_{d \mid k} d^3`$. While a flat $`2`$-bit shell table fits in L2 cache ($`455 \mathrm{KB}`$), flat $`3`$- and $`4`$-bit tables explode to $`133.6 \mathrm{MB}`$ and $`33.3 \mathrm{GB}`$. Two compact alternatives remove that memory cliff (Table (referenced section)): a $`411 \mathrm{KB}`$ dynamic-programming suffix table supporting exact lexicographic shell unranking through $`4`$ bits, and zero-table Conway-Sloane Voronoi coding $`E_8 / m E_8`$ ($`m = 2^b`$) , where a formally certified unimodular basis $`B`$ ($`\det B = 1`$, exact integer inverse $`\Psi(2v)`$) decodes every residue $`z \in \{0, \dots, m-1\}^8`$ in $`O(8)`$ arithmetic via $`\hat{v} = zB - m Q_{E_8}((zB - d)/m)`$.

*Fixed-rate $`E_8`$ spherical shell packing, compact codec footprints, and single-thread `aarch64*
 NEON throughput benchmarks .`

\setlength{\tabcolsep}{3.8pt}

llX@{}}

Codec component & Scale / Format & Verified metric 

$`E_8`$ shells ($`b = 1, 2, 3, 4`$) & Peak $`K = 1, 5, 22, 89`$ & $`241`$, $`56{,}881`$, $`16.70\text{M}`$, and $`4.16\text{B}`$ codewords ($`\le 2^{8b}`$) 

Compact decoding state & DP suffix vs.\ Voronoi & $`411 \mathrm{KB}`$ DP table through $`4`$ bits vs.\ $`0 \mathrm{B}`$ Voronoi arithmetic 

NEON $`E_8`$ encoding & `f32x4` vs.\ scalar `f64` & $`1{,}617.7`$ vs.\ $`555.1 \mathrm{M wt/s}`$ ($`2.91\times`$ speedup) 

$`4`$-bit decoding throughput & Voronoi vs.\ DP unranking & $`337.6`$ vs.\ $`81.4 \mathrm{M wt/s}`$ ($`4.15\times`$ speedup) 

Streaming $`H_{64} + E_8`$ `f32` & End-to-end vs.\ fair `f32` NF4 LUT & $`1.84\times`$ NF4 throughput ratio (matched precision) 

### Transformer Compression

Heavy-tailed neural activations and weight rows concentrate energy into a handful of outlier channels that stretch a quantizer's scale across mostly empty space . Excess kurtosis measures how heavily a distribution piles mass into such extreme spikes relative to a Gaussian bell curve (where excess kurtosis is $`0`$). Preconditioning blocks of width $`2^k`$ by an orthonormal randomized Walsh-Hadamard transform $`2^{-k/2} H_{2^k} D_s`$ (with Rademacher signs $`D_s \in \{\pm 1\}^{2^k}`$) preserves Euclidean MSE identically ($`2^k \Vert x - \hat{x}\Vert ^2 = \Vert H_{2^k}(D_s x) - q\Vert ^2`$) while collapsing the fourth-moment concentration ratio $`\kappa_4(x) = 2^k \Vert x\Vert _4^4 / \Vert x\Vert _2^4`$ of any $`1`$-sparse spike $`e_j`$ from $`2^k`$ down to $`1`$ ($`64 \mapsto 1`$ under $`H_{64}`$).

To test weight and streaming key-value (KV) cache quantization jointly across depth, we evaluate a deterministic four-layer causal Transformer using grouped-query attention , rotary position embeddings , and SwiGLU feed-forward blocks ($`d_{\mathrm{model}} = 256`$, $`d_{\mathrm{ff}} = 512`$, four query heads, two KV heads of width $`64`$, totaling $`2{,}359{,}296`$ quantized weights at FP64 held-out perplexity $`1.852`$). Two explicit methodological boundaries govern this benchmark. First, hidden layer weights are generated from deterministic synthetic Halton Gaussian draws with planted heavy-tailed outlier channels (up to $`28\times`$ key spikes and $`22\times`$ down-projection row spikes) paired with a ridge-regressed readout head rather than pretrained natural-language checkpoints. Second, optimal minimum-MSE $`64`$-element group scales $`\alpha^* = \langle x, q \rangle / \langle q, q \rangle`$ are held in `f64` during simulation while budgeting $`0.25`$ bits per weight for `fp16` storage overhead.

Applying $`H_{64} D`$ collapses Layer-$`0`$ post-RoPE key excess kurtosis from $`+61.52`$ down to $`-0.692`$, and two-sided rotation $`H_L W_{\mathrm{down}} H_R^\top`$ collapses weight excess kurtosis from $`+151.89`$ down to $`-0.090`$ (Table (referenced section)). Three bit-width regimes separate cleanly. On the near-Gaussian $`2\mathrm{D}`$-rotated weights, spherical-shell $`E_8`$ achieves the lowest mean weight MSE at every bit width ($`1.27\times`$ below rotated Lloyd-Max at $`2`$ bits, $`1.25\times`$ at $`3`$ bits, and $`2.94\times`$ below unrotated NF4 at $`4`$ bits). At $`3`$ bits end to end, $`E_8`$ shell leads top-$`1`$ agreement ($`91.1\%`$) and zero-table $`E_8`$ Voronoi minimizes KV MSE, whereas rotated Lloyd-Max falls sharply to $`72.4\%`$ top-$`1`$. At $`2`$ bits, however, rotating a single $`28\times`$ key spike produces a flat-topped hypercube-corner distribution ($`\kappa_4 < 3`$, excess kurtosis $`-0.692`$) where product-grid rotated Lloyd-Max outperforms spherical $`E_8`$ shells, and at $`4`$ bits all Hadamard-rotated formats converge near FP64 ($`94.3\%`$-$`95.8\%`$ top-$`1`$).

*Joint weight and post-RoPE KV-cache quantization on the deterministic synthetic four-layer causal Transformer ($2{,*
359{,}296$ Halton weights with planted outliers, `f64` group scales, FP64 $`\mathrm{PPL} = 1.852`$) .}

\setlength{\tabcolsep}{4.0pt}

lcccccc@{}}

Quantizer & Bits & Held-Out PPL & KL Proxy & Mean KV MSE & Mean Wt. MSE & Top-$`1`$ 

Uniform INT & $`2`$ & $`449.048`$ & $`53.17\times`$ & $`364.538`$ & $`0.04257`$ & $`5.5\%`$ 

Lloyd-Max 1D + $`H_{64}`$ & $`2`$ & $`3.126`$ & $`1.52\times`$ & $`9.815`$ & $`0.00143`$ & $`89.8\%`$ 

$`E_8`$ Voronoi + $`H_{64}`$ & $`2`$ & $`4.711`$ & $`2.07\times`$ & $`19.083`$ & $`0.00140`$ & $`87.2\%`$ 

$`E_8`$ shell + $`H_{64}`$ & $`2`$ & $`4.885`$ & $`1.96\times`$ & $`14.716`$ & $`0.00112`$ & $`86.2\%`$ 

Lloyd-Max 1D + $`H_{64}`$ & $`3`$ & $`5.116`$ & $`2.43\times`$ & $`9.775`$ & $`0.00043`$ & $`72.4\%`$ 

$`D_4`$ shell + $`H_{64}`$ & $`3`$ & $`2.875`$ & $`1.48\times`$ & $`5.976`$ & $`0.00038`$ & $`81.5\%`$ 

$`E_8`$ Voronoi + $`H_{64}`$ & $`3`$ & $`3.053`$ & $`1.66\times`$ & $`5.795`$ & $`0.00037`$ & $`85.7\%`$ 

$`E_8`$ shell + $`H_{64}`$ & $`3`$ & $`2.938`$ & $`1.71\times`$ & $`5.937`$ & $`0.00034`$ & $`91.1\%`$ 

QLoRA NF4 (raw) & $`4`$ & $`2.441`$ & $`1.38\times`$ & $`6.143`$ & $`0.00030`$ & $`91.7\%`$ 

QLoRA NF4 + $`H_{64}`$ & $`4`$ & $`1.954`$ & $`1.08\times`$ & $`3.107`$ & $`0.00012`$ & $`95.8\%`$ 

$`E_8`$ Voronoi + $`H_{64}`$ & $`4`$ & $`1.943`$ & $`1.10\times`$ & $`2.069`$ & $`0.00011`$ & $`95.1\%`$ 

$`E_8`$ shell + $`H_{64}`$ & $`4`$ & $`2.022`$ & $`1.10\times`$ & $`2.478`$ & $`0.00010`$ & $`95.3\%`$ 

### Zero-Table Routing

Large datacenter fabrics normally store large routing tables at every switch so packets know which link leads toward each destination, whereas algebraic group addresses allow each switch to compute the next shortest-path hop locally from source and target words alone. For collective all-to-all traffic and algebraic hashing, expander graphs keep paths short without bottlenecks while high girth removes short loops that let distinct messages collide.

Inside the horospherical coset space $`W_L \backslash W(\Gamma_{24})`$ of $`\{3,4,3,4\}`$, storing only each dock's canonical Cartier-Foata word $`w(u)`$ ($`O(\log N)`$ bits, zero routing tables) supports exact loop-free greedy descent: a switch at $`u`$ forms $`\delta = u^{-1} v`$, steps across a shared descent toward the lowest common ancestor, and then appends left descents of $`\delta`$, reducing Coxeter distance by $`1`$ on every hop ($`14{,}361`$ audited pairs across $`C_1`$-$`C_3`$ and $`B_2`$ confirm $`100.00\%`$ delivery and exact stretch $`1.0000`$). Closing $`B_2`$ onto the symmetric order-$`640`$ Cayley quotient $`G_{640, D_5} = \operatorname{Cay}(\mathbb{Z}_2^6 \times D_5, S_{24})`$ removes the root bottleneck of open balls while preserving all $`96`$ commuting facet pairs and cutting switch state from $`O(N^2)`$ distinct tables (as on unstructured Jellyfish ) down to one shared $`O(N)`$ difference table (Table (referenced section)).

For algebraic Cayley-walk hashing $`H(m) = g(a_1) \cdots g(a_L)`$ , raw reflection presentations hit three formally proved obstructions: involutions cancel $`[a, a]`$, commuting facets swap $`[a, b] = [b, a]`$, and $`\det(R_a) = -1`$ leaks message-length parity. Grouping $`16`$ facets into $`8`$ disjoint orthogonal pairs ($`r_a \cdot r_b = 0`$) lifts the generator set $`S_{16}`$ into the finite simple group $`\Omega(5, \mathbb{F}_q) \cong \mathrm{PSp}(4, \mathbb{F}_q)`$, eliminating parity leakage and $`4`$-cycles cleanly (Table (referenced section)), though these walks remain exploratory primitives rather than standardized cryptographic hashes.

*Zero-table hyperbolic routing, collective Cayley fabric load, and $\Omega(5, \mathbb{F*
_q)$ high-girth Cayley-walk benchmarks .}

\setlength{\tabcolsep}{3.8pt}

llX@{}}

Fabric / Group & Structure & Verified performance and trade-off 

Greedy Cartier-Foata & $`W_L \backslash W(\Gamma_{24})`$ ($`C_1`$-$`C_3, B_2`$) & $`14{,}361`$ pairs, $`100.00\%`$ delivery, exact stretch $`1.0000`$, $`O(\log N)`$ bits 

Cayley quotient $`G_{640, D_5}`$ & $`\operatorname{Cay}(\mathbb{Z}_2^6 \times D_5, S_{24})`$ & Diam.\ $`3`$, $`26.59\%`$ gap, $`17.5\times`$ AllToAll & $`4.16\times`$ MoE relief vs.\ $`B_2`$ 

Collective hop comparison & $`G_{640, D_5}`$ vs.\ Fat-Tree / Dragonfly & $`2.25\times`$ / $`1.79\times`$ fewer hops, $`11.77\times`$ $`3\mathrm{D}`$ cable length (favors optics) 

Reflection controls & $`G_{640, D_5}`$, $`O_1(5, \mathbb{F}_5)`$ ($`9.36\{\times\}10^6`$) & Girth $`3`$ and parity leak across $`96`$ $`4`$-cycles 

Simple expander $`\Omega(5, \mathbb{F}_q)`$ & $`8`$ orthogonal pairs ($`S_{16}`$) & Girth $`5`$ ($`q\{=\}5`$), $`\ge 7`$ ($`q\{=\}65{,}521`$, $`159.0`$-bit state), $`0/256`$ collisions, $`49.82\%`$ avalanche 

### Qutrit Cryptography

Moving quantum key distribution and authentication from two-level qubits to three-level qutrits expands the set of completely incompatible measurement frames from three mutually unbiased bases to four. That extra basis forces any eavesdropper who intercepts and resends quantum states to leave a louder statistical disturbance, raising channel noise tolerance and tightening counterfeiting limits. The projective line $`\mathrm{PG}(1, 3)`$ and localized ring $`\mathbb{Z}[\zeta_9][1/3]`$ power five native quantum and algebraic cryptographic primitives formalized in Lean 4.35.0 .

**Four-MUB QKD and $`\mathrm{CGLMP}_3`$.**
Monitoring all four mutually unbiased bases of $`\mathbb{C}^3`$ ($`Z_3, X_3, X_3 Z_3, X_3 Z_3^2`$) raises isotropic depolarizing error thresholds to $`19.14\%`$ under coherent collective attacks  and $`22.67\%`$ under optimal individual attacks , outperforming binary $`6`$-state ($`12.62\%`$ coherent) and BB84 ($`11.00\%`$). For device-independent certification, the tilted $`\mathrm{CGLMP}_3`$ Bell inequality  reaches $`I_3 = 1 + \sqrt{11/3} \approx 2.9149`$ with critical visibility $`V_{\mathrm{crit}} = 0.6861 < 1/\sqrt{2}`$.

**Blind delegated computation.** 
In qutrit universal blind quantum computation , client equatorial states $`|\psi_{\theta, r}\rangle = T_3^\theta Z_3^r |+_3\rangle`$ twirl identically to $`I_3/3`$ on the server ($`\sum_{k=0}^8 T_3^k \rho (T_3^k)^\dagger = 9\operatorname{\mathrm{diag}}(\rho)`$) and commute with $`\mathrm{CZ}_3`$ cluster entanglement, matching the maximally mixed two-qutrit state $`I_9/9`$ to $`2.6 \times 10^{-16}`$.

**Holographic private-key quantum money.** 
Adjoining the four $`\mathrm{PG}(1, 3)`$ logical operators to $`\mathcal{S}_{\mathrm{bulk}}`$ creates four rank-$`24`$ isotropic Lagrangians tolerating $`3`$ physical errors or $`7`$ erasures per register. By Schur's lemma on $`\mathrm{Sym}^2(\mathbb{C}^3)`$, $`m`$-register private-key counterfeiting  obeys $`P_{\mathrm{MP}}(m) = (1/3)^m < P_{\mathrm{opt}}^{\mathrm{joint}}(m) = (1/2)^m`$, tightening the binary $`6`$-state bound $`(2/3)^m`$ by $`315\times`$ at $`m = 20`$.

**$`\Phi_9`$ BGV encryption and $`E_8/2\mathbb{Z}^8`$ coset coding.**
For primes $`q \equiv 1 \pmod{9}`$, $`\Phi_9(x)`$ splits completely for leveled BGV encryption  with exact relinearization ($`100/100`$ audits). Packing Ring-LWE messages into $`E_8 / 2\mathbb{Z}^8`$ carries $`1.00`$ bit per dimension with $`+3.01 \mathrm{dB}`$ squared-distance margin over Babai $`\mathbb{Z}^8`$, cutting spherical AWGN failures $`13.75\times`$ at $`\sigma/q = 0.080`$. In the power basis of $`\mathbb{Z}[\zeta_9]`$, however, lag-$`3`$ correlation ($`\rho = +0.465`$) trims equal-rate gain to $`1.30\times`$, confirming that canonical Minkowski sampling  is needed at cryptographic scale.

**$`D_4 \times D_4`$ zero-knowledge proofs.** 
Fiat-Shamir with Aborts  on $`D_4 \times D_4 \subset E_8`$ satisfies exact completeness, two-transcript witness extraction, and exact honest-verifier zero-knowledge ($`\mathrm{TV} = 0`$, $`200/200`$ verified proofs).

### Cyclotomic Security

Small cyclotomic rings such as $`\Phi_9`$ (degree $`6`$) and $`\Phi_{81}`$ (degree $`54`$) are fast algebraic sandboxes whose lattice problems break in milliseconds ($`\beta \le 10`$). Reaching post-quantum cryptographic security requires climbing the same $`3`$-adic polynomial tower $`\Phi_{3^r}(x) = x^{2 \cdot 3^{r-1}} + x^{3^{r-1}} + 1`$ to degree $`n = \varphi(729) = 486`$ in $`R_6 = \mathbb{Z}[x]/(\Phi_{729}(x))`$ and stacking rank-$`k`$ modules so the shortest-vector problem lives in dimension $`N = 486 k \in \{972, 1{,}458\}`$ .

Complete linear NTT splitting of $`\Phi_{729}(x)`$ modulo an odd prime $`q`$ holds if and only if $`729 \mid (q - 1)`$, equivalently $`1458 \mid (q - 1)`$ (witnessed by concrete primes $`q \in \{2{,}917,\; 64{,}153,\; 1{,}043{,}929,\; 8{,}379{,}127\}`$ nearest below $`2^{12}, 2^{16}, 2^{20}, 2^{23}`$ with certified primitive $`729`$th roots in Lean 4). Unlike power-of-two cyclotomics $`x^n + 1`$, $`\Phi_{729}`$ does not split into negacyclic convolutions. Over $`\mathbb{F}_q`$, letting $`\omega_3 = g^{243}`$ denote a primitive cube root of unity, it factors as

$

\Phi_{729}(x) = x^{486} + x^{243} + 1 = \bigl(x^{243} - \omega_3\bigr)\bigl(x^{243} - \omega_3^2\bigr),

$

splitting polynomial multiplication modulo $`q`$ into two $`\omega_3`$-twisted $`243`$-point convolutions rather than negative wrapped convolutions.

We audit concrete Module-LWE hardness over $`R_6^k`$ (secret dimension $`N = 486 k`$, imbalance $`\zeta = \sigma_e / \sigma_s`$) using independent Rust and TypeScript implementations of the primal uSVP Kannan embedding and sieve-amortized dual and hybrid-dual BKZ estimators . Under the Geometric Series Assumption (GSA) with Chen-Nguyen root Hermite factor $`\delta = \delta_0(\beta)`$, Lean 4.35.0 proves exact GSA volume conservation and cleared-denominator polynomial monotonicity of the primal uSVP predicate:

$

\prod_{i=0}^{d-1} \delta^{d - 1 - i} (\delta^{-1})^i = 1,
 
\sigma^{2d} \beta^d \delta^{2d(d + 1)} \le \delta^{4 d \beta} q^{2m},

$

establishing unconditionally that raising $`q`$ weakens security monotonically while raising $`\sigma`$ or module rank $`k`$ strengthens it monotonically.

Three explicit estimator conventions govern the audit in Table (referenced section) and Figure (referenced section)(b). First, sample counts are capped at $`m_{\max} = k n`$ to match standard square-module KEM budgets (unconstrained $`m`$ shifts $`\beta`$ by up to $`4`$ blocks). Second, Core-SVP costs ($`0.292\beta`$ classical, $`0.265\beta`$ quantum, $`0.257\beta`$ Chailloux-Loyer ) and progressive-BKZ gates $`C_{\mathrm{gates}} = C_{\mathrm{class}} + 16.4 + \log_2(8d)`$ follow the Kyber v3.02, Dilithium v3.1, and Albrecht et al.\ calibration  on FIPS 203/204 parameter sets , matching published blocksizes within $`0`$-$`3`$ blocks (ML-KEM-512 primal $`406`$, ML-KEM-768 dual $`617`$, ML-DSA-44 dual $`421`$). Third, hybrid-dual guessing over $`h`$ coordinates with entropy $`H(s)`$ obeys the classical $`(1/2) h H(s)`$ cost and strict quantum lower bounds of $`\ge (1/3) h H(s)`$ with QRAM and $`\ge (1/2) h H(s)`$ without QRAM, selecting $`h = 0`$ (pure sieve-amortized dual attacks) for dense secrets here.

*Primal uSVP and Dual BKZ security audit of $\Phi_{729*
(x) = x^{486} + x^{243} + 1$ ($`m_{\max} = k n`$, calibrated against Kyber v3.02, Dilithium v3.1, and Albrecht et al. ).}

\setlength{\tabcolsep}{3.6pt}

ccccccccc@{}}

$`k`$ ($`N`$) & $`q`$ & $`\sigma`$ & Primal $`\beta`$ & Dual $`\beta`$ & Class.\ SVP & Quant.\ SVP & Gates & Tier ($`\ge 128`$ Q) 

$`2`$ ($`972`$) & $`2^{12}`$ & $`2`$ & $`967`$ & $`957`$ & $`279.4`$ & $`253.6`$ & $`309.8`$ & L5 (Yes) 

$`2`$ ($`972`$) & $`2^{16}`$ & $`2`$ & $`682`$ & $`675`$ & $`197.1`$ & $`178.9`$ & $`227.5`$ & L3 (Yes) 

$`2`$ ($`972`$) & $`2^{20}`$ & $`1`$ & $`447`$ & $`443`$ & $`129.4`$ & $`117.4`$ & $`159.6`$ & L1 (No) 

$`2`$ ($`972`$) & $`2^{20}`$ & $`2`$ & $`509`$ & $`505`$ & $`147.5`$ & $`133.8`$ & $`177.8`$ & L1 (Yes) 

$`2`$ ($`972`$) & $`2^{23}`$ & $`1`$ & $`373`$ & $`370`$ & $`108.2`$ & $`98.2`$ & $`138.5`$ & Below-L1 (No) 

$`2`$ ($`972`$) & $`2^{23}`$ & $`3`$ & $`452`$ & $`448`$ & $`130.8`$ & $`118.7`$ & $`161.1`$ & L1 (No) 

$`3`$ ($`1{,}458`$) & $`2^{16}`$ & $`2`$ & $`1{,}104`$ & $`1{,}095`$ & $`319.9`$ & $`290.4`$ & $`350.8`$ & L5 (Yes) 

$`3`$ ($`1{,}458`$) & $`2^{20}`$ & $`2`$ & $`842`$ & $`837`$ & $`244.4`$ & $`221.8`$ & $`275.3`$ & L5 (Yes) 

$`3`$ ($`1{,}458`$) & $`2^{23}`$ & $`1`$ & $`632`$ & $`629`$ & $`183.7`$ & $`166.7`$ & $`214.5`$ & L3 (Yes) 

$`3`$ ($`1{,}458`$) & $`2^{23}`$ & $`2`$ & $`706`$ & $`701`$ & $`204.7`$ & $`185.8`$ & $`235.6`$ & L3 (Yes) 

\resizebox{\textwidth}{!}{
}

*Voronoi quantization and $\Phi_{729*
$ Module-LWE security frontier. (a) Equal-area $`2\mathrm{D}`$ schematic showing how square corners stick farther from the center than an equal-volume hexagonal Voronoi cell (mirroring $`D_4`$ and $`E_8`$ corner-distortion cuts once $`H_{64} D`$ flattens outlier spikes). (b) At rank $`k = 2`$, raising $`q`$ to $`2^{23}`$ drops every $`\sigma \in [1, 3]`$ below $`128`$-bit Quantum Core-SVP (solid curves: $`\sigma = 2`$, shaded bands: $`\sigma \in [1, 3]`$), whereas rank $`k = 3`$ restores full L3/L5 post-quantum margins across all tested moduli.}

Table (referenced section) identifies a sharp deployment boundary: at module rank $`k = 2`$ ($`N = 972`$), $`\Phi_{729}`$ clears NIST-L3/L5 for $`q \le 2^{16}`$ and clears $`128`$-bit Quantum Core-SVP at $`q = 2^{20}`$ for $`\sigma \ge 2`$, yet drops below $`128`$-bit Quantum Core-SVP across all tested $`\sigma \in \{1, 2, 3\}`$ at $`q = 2^{23}`$. Raising module rank to $`k = 3`$ ($`N = 1{,}458`$) eliminates that cliff cleanly, clearing NIST-L3 even at $`(q = 2^{23}, \sigma = 1)`$ and reaching NIST-L5 across $`q \le 2^{16}`$ and $`(q = 2^{20}, \sigma \ge 2)`$. Deeper leveled FHE moduli ($`\log_2 q \ge 40`$) correspondingly step up the same $`3`$-adic tower to $`\Phi_{2187}`$ or $`\Phi_{6561}`$.

With computation, quantum gates, fault-tolerant memory, quantization, and cryptography established across Part V, we return to physics in Part VI to confront the sharpest dynamical obstacle facing any discrete automaton on a fixed mesh: radiative Lorentz symmetry protection and non-amenable thermodynamics.

---

# Part: Lorentz and Thermal Limits

Part V showed that the fixed four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ and its localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ compile into reversible machines, universal ternary quantum gates, high-rate four-dimensional error-correcting memories, and post-quantum lattice primitives. Engineering utility, however, does not guarantee relativistic continuum physics. Once quantum loops probe the lattice spacing directly, separating time from space on a single global clock breaks four-dimensional symmetry and opens a radiative speed splitting twelve orders of magnitude above astrophysical limits. At the same time, the exponential shell growth that gives $`\{3,4,3,4\}`$ congestion-free memory export leaves more than $`94\%`$ of every ball on its outer boundary at every radius, rewriting equilibrium statistical mechanics and the thermal stability of the three-dimensional horosphere husk $`\{4,3,4\}`$.

Chapter (referenced section) quantifies the fixed-clock Lorentz crisis from both sides. It proves that four-dimensional Euclidean $`W(F_4)`$ symmetry collapses all quadratic and quartic dispersion invariants to exact isotropy through order $`O(a^4)`$, audits that protection across two-loop lattice electrodynamics, nonperturbative Schwinger-Dyson equations, and Osterwalder-Schrader reflection positivity, and then maps the exact dynamical walls facing single quenched multi-frame trajectories across uncorrelated sprinkling, block-balanced permutations, palindromic composition, and quasi-periodic schedules. Chapter (referenced section) derives the uniform non-amenable boundary floor on $`\{3,4,3,4\}`$, proves the splitting of ferromagnetic criticality into distinct wired and free Kubo-Martin-Schwinger phases, pinpoints the two-sided Goldilocks coupling window that preserves flat-space linear response on $`\{4,3,4\}`$ without closed-box overheating, and closes with the finite-subgroup Peierls gauge-freezing bound that launches Part VII's four-dimensional lattice gauge theory.

---

## The Fixed-Clock Lorentz Crisis

Engineering performance on a discrete substrate does not automatically purchase relativistic field theory. Part V showed that the fixed hyperbolic honeycomb $`\{3,4,3,4\}`$ and its localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ support reversible universal machines, exact ternary quantum gates, four-dimensional error-correcting memories, and post-quantum lattice primitives. Earlier, Chapter (referenced section) established that factoring the stream of the bare automaton into pairwise commuting facet swaps removes any preferred global clock at the circuit level. Yet once quantum fields interact and virtual particles circulate inside closed loops, high-momentum fluctuations probe the lattice spacing directly. Updating three-dimensional spatial slices along a single fixed time axis breaks four-dimensional symmetry down to spatial rotations paired with time reflection, inducing an $`O(\alpha)`$ mismatch between fermion and photon speeds at dimension four. Against synchrotron observations of the Crab Nebula, that radiative mismatch fails by twelve orders of magnitude .

> **Intuition (Why Tree-Level Relativity Fails Inside Quantum Loops):** 
Low-energy waves traveling across a finely spaced grid can appear nearly circular and share one speed even when the grid distinguishes time from space. Inside a quantum loop, however, virtual particles sample momenta all the way up to the inverse lattice spacing, where the grid corners are sharp rather than smooth. If the lattice treats the time direction differently from the three spatial directions, fermions and gauge bosons feel that mismatch with different weights, shifting their infrared speeds apart by roughly a part in a thousand. Only a symmetry that swaps time with space at the cutoff can cancel that radiative split without artificial fine-tuning.

This chapter traces the Lorentz problem across its entire mathematical arc. Sections (referenced section) and (referenced section) prove how full four-dimensional $`W(F_4)`$ symmetry on the Euclidean $`D_4`$ root lattice eliminates both dimension-four speed splittings and dimension-six $`O(a^2)`$ rotational artifacts across arbitrary loop orders, nonperturbative Schwinger-Dyson equations, Osterwalder-Schrader reflection positivity, and real-time moving clocks . Section (referenced section) then exposes why separating discrete time into a single fixed-clock split-step automaton breaks that protection and reopens the Crab Nebula obstruction . Sections (referenced section) and (referenced section) test whether multi-frame $`W(F_4)`$ slicing trajectories can repair the breach, proving exact $`4 \times 4`$ traceless tensor horizon bounds, Baker-Campbell-Hausdorff commutator walls, and a sharp dichotomy between uncorrelated random sprinkling and globally coordinated schedules .

### Invariant Collapse

A lattice symmetry group controls ultraviolet counterterms by restricting which polynomials of four-momentum $`k = (k_0, k_1, k_2, k_3) \in \mathbb{R}^4`$ can appear in an effective inverse propagator. On a flat hypercubic grid $`\mathbb{Z}^4`$, coordinate swaps and sign flips force quadratic terms to be round while leaving an anisotropic quartic diamond invariant untouched. Moving from $`\mathbb{Z}^4`$ to the $`D_4`$ root lattice adjoins one extra four-dimensional reflection that erases that quartic distortion completely.

Recall from Chapter (referenced section) that the twenty-four roots $`\Phi(D_4)`$ consist of integer vectors with two nonzero entries equal to $`\pm 1`$, organized into twelve antipodal lines $`D_4^+`$. Together with all $`384`$ signed coordinate permutations of the hypercubic Weyl group $`W(B_4)`$, the symmetric Walsh-Hadamard reflection across the short $`F_4`$ root $`(-1, 1, 1, 1)/2`$ is

$

H_4 \;=\; \frac{1}{2}
\begin{pmatrix}
1 & 1 & 1 & 1 

1 & 1 & -1 & -1 

1 & -1 & 1 & -1 

1 & -1 & -1 & 1
\end{pmatrix}.

$

This involution preserves Euclidean norms, permutes all twenty-four $`D_4`$ roots, and generates the index-$`3`$ extension $`W(F_4) = \langle W(B_4), H_4 \rangle`$ of order $`1{,}152`$ . Because $`H_4`$ rotates the coordinate axis $`e_0 = (1, 0, 0, 0)`$ onto the body diagonal $`(1, 1, 1, 1)/2`$, any $`W(F_4)`$-invariant polynomial must assign equal values along axes and body diagonals. That equality forbids the standard hypercubic quartic invariant,

$

I_4(k) \;=\; \sum_{\mu=0}^{3} k_\mu^4,

$

which evaluates to $`1`$ on $`e_0`$ but drops to $`1/4`$ on $`H_4 e_0`$.

**Theorem (Invariant-Ring Collapse).** 

Let $`P_2(k)`$ and $`P_4(k)`$ be arbitrary real homogeneous polynomials of degree two ($`\dim 10`$) and degree four ($`\dim 35`$) on $`\mathbb{R}^4`$:

$

P_2(k) \;=\; \sum_{\mu,\nu=0}^{3} Q_{\mu\nu} k_\mu k_\nu,
 
P_4(k) \;=\; \sum_{\mu,\nu,\rho,\sigma=0}^{3} T_{\mu\nu\rho\sigma} k_\mu k_\nu k_\rho k_\sigma.

$

- Every $`W(B_4)`$-invariant quadratic collapses to $`P_2(k) = P_2(e_0) \Vert k\Vert ^2`$, and every $`W(B_4)`$-invariant quartic lies in the two-dimensional space

$

P_4(k) \;=\; \alpha \sum_{\mu=0}^{3} k_\mu^4 + \beta \sum_{0 \le \mu < \nu \le 3} k_\mu^2 k_\nu^2,
 
\alpha = P_4(e_0),
 
\beta = P_4(e_0 + e_1) - 2 P_4(e_0).

$

- Imposing $`H_4`$ invariance enforces $`\beta = 2\alpha`$ identically, collapsing every $`W(F_4)`$-invariant quartic to

$

P_4(k) \;=\; P_4(e_0) \|k\|^4.

$

- The first anisotropic $`W(F_4)`$-invariant polynomial enters at degree six:

$

I_6(k) \;=\; \sum_{r \in D_4^+} (r \cdot k)^6 - \frac{15}{2}\|k\|^6
\;=\; 30\Bigl(\sum_{\mu=0}^3 k_\mu^4\Bigr)\|k\|^2 - 24\sum_{\mu=0}^3 k_\mu^6 - \frac{15}{2}\|k\|^6,

$

taking equal values $`-3/2`$ on axes and body diagonals while jumping to $`+12`$ on the face diagonal $`e_0 + e_1`$.

**Proof.** 
No symmetry of the raw four-index tensor $`T_{\mu\nu\rho\sigma}`$ is assumed beforehand. Sign reflections eliminate every monomial carrying an odd exponent, and coordinate permutations equate all single-index quartic coefficients to $`\alpha`$ and all pairwise biquadratic coefficients to $`\beta`$, proving part (1). Evaluating (referenced equation) along the body diagonal gives

$

P_4(H_4 e_0) \;=\; \frac{\alpha}{4} + \frac{3\beta}{8}.

$

Setting this equal to $`P_4(e_0) = \alpha`$ forces $`\beta = 2\alpha`$, which factors $`P_4(k)`$ into $`\alpha\Vert k\Vert ^4`$ and proves part (2). Direct expansion of $`(k_\mu \pm k_\nu)^6`$ summed over all six index pairs yields (referenced equation) and confirms that $`I_6`$ separates axes and body diagonals from face diagonals .

Exact Reynolds projectors summed over all $`1{,}152`$ matrices of $`W(F_4)`$ verify these polynomial ranks numerically: on a $`100`$-point audit across the unit $`3`$-sphere $`S^3`$, projected $`W(F_4)`$ quartics stay constant to $`2.05 \times 10^{-15}`$, whereas $`W(B_4)`$ quartics retain an angular spread of $`0.1865`$ .

The same symmetry collapse lifts directly into perturbation theory. Whenever an infrared-regular Euclidean effective action preserves $`W(B_4)`$ covariance on rank-$`2`$ kinetic tensors and $`W(F_4)`$ invariance on scalar quartics, every $`n`$-loop one-particle-irreducible (1PI) kinetic tensor and quartic anisotropy collapses identically without parameter tuning :

$

Z_{\psi,\mu\nu}^{(n)} \;=\; Z_{\psi,00}^{(n)} \delta_{\mu\nu},
 
Z_{\gamma,B}^{(n)} \;=\; Z_{\gamma,E}^{(n)},
 
\sum_{j=0}^{N} \alpha^j \Delta c_{f-\gamma}^{(j)} \;=\; 0,
 
c_{4,\mathrm{aniso}}^{(n)} \;=\; \alpha^{(n)} - \frac{\beta^{(n)}}{2} \;=\; 0.

$

Continuing $`k_0 = -i\omega`$ maps the Euclidean norm squared to the Minkowski invariant $`s = -\omega^2 + |\mathbf{p}|^2`$:

$

\Gamma_E(k) \;=\; (1 + Z_2)\|k\|^2 + m_R^2 + c_4 a^2 \|k\|^4 + c_6 a^4 I_6(k),
 
\left.I_6(-i\omega, \mathbf{p})\right|_{\omega^2 = |\mathbf{p}|^2} \;=\; 24\Bigl(\omega^6 - \sum_{i=1}^3 p_i^6\Bigr).

$

Massless relativistic dispersion therefore holds through dimension six, pushing lattice rotational breaking to dimension-eight operators scaled by $`(E/E_{\mathrm{Pl}})^4`$, with periodic $`D_4`$ Laplacian coefficient $`1/4320`$. Evaluating astrophysical time-of-flight delays for distant gamma-ray bursts (GRBs) via the Jacob-Piran cosmological integral  in flat $`\Lambda`$CDM ($`H_0 = 67.4 \mathrm{km s^{-1} Mpc^{-1}}`$, $`\Omega_m = 0.315`$, $`\Omega_\Lambda = 0.685`$) exposes an enormous separation across lattice point groups (Table (referenced section)).

*Astrophysical Lorentz-violation clearances at $E_{\mathrm{Pl*
} = 1.22089 \times 10^{19} \mathrm{GeV}$ contrasting foliated $`O_h \times \mathbb{Z}_2`$ (one-loop $`L = 12`$, $`a_t = 1.25`$), hypercubic $`\mathbb{Z}^4`$ (dim-$`6`$), and $`24`$-cell $`W(F_4)`$ (dim-$`8`$) . Crab synchrotron uses $`|\Delta c| = (E/E_{\mathrm{Pl}})^n`$ , while GRB 090510 ($`z = 0.903`$)  and GRB 221009A ($`z = 0.151`$, $`1.0 \mathrm{s}`$ reference alongside the Large High Altitude Air Shower Observatory, LHAASO, bound $`E_{\mathrm{QG},2} > 7.3 \times 10^{11} \mathrm{GeV}`$ ) use Jacob-Piran delays .}

\setlength{\tabcolsep}{4.0pt}

lccccc@{}}

Observatory & Empirical bound & $`O_h \times \mathbb{Z}_2`$ (1-loop) & $`\mathbb{Z}^4`$ (dim-$`6`$) & $`W(F_4)`$ (dim-$`8`$) & $`W(F_4)`$ margin 

Crab ($`100 \mathrm{TeV}`$) & $`|\Delta c| < 10^{-15}`$ & $`1.13 \times 10^{-3}`$ & $`6.71 \times 10^{-29}`$ & $`4.50 \times 10^{-57}`$ & $`41.35`$ dec. 

GRB 090510 ($`31 \mathrm{GeV}`$) & $`|\Delta t| < 0.859 \mathrm{s}`$ & $`3.67 \times 10^{14} \mathrm{s}`$ & $`6.47 \times 10^{-18} \mathrm{s}`$ & $`1.62 \times 10^{-52} \mathrm{s}`$ & $`51.72`$ dec. 

GRB 221009A ($`18 \mathrm{TeV}`$) & $`|\Delta t| < 1.00 \mathrm{s}`$ & $`7.54 \times 10^{13} \mathrm{s}`$ & $`2.51 \times 10^{-13} \mathrm{s}`$ & $`1.06 \times 10^{-42} \mathrm{s}`$ & $`41.97`$ dec. 

### Radiative Euclidean Protection

Polynomial algebra shows what $`W(F_4)`$ symmetry forbids in principle, yet interacting field theories can still fail through broken Ward identities, strong-coupling fixed-point instabilities, negative-residue ghosts under Wick rotation, or composite-clock binding defects. Four independent checks verify that Euclidean $`D_4`$ dynamics survives all four tests before real-time foliation is imposed .

**Two-loop lattice electrodynamics and Ward telescoping.** 
In complete two-loop lattice QED coupling Wilson fermions ($`a m_f = 6`$, $`r_W = 1`$) to Peierls $`U(1)`$ links ($`a \mu_{\mathrm{IR}} = 1`$, $`\alpha = 1/137`$) on finite midpoint tori $`(2\pi/L)\mathbb{Z}^4`$, the fermion speed shift sums four two-loop topologies (vacuum polarization, rainbow, crossed, and sunset) while unprojected photon polarization sums self-energy, vertex, and multi-photon contact diagrams. Splitting total two-loop speed mismatch into irreducible and cross-term parts,

$
\begin{aligned}

\Delta c^{(2)}_{\mathrm{1PI}} &\;=\; \bigl(Z_{\psi,11}^{(2)} - Z_{\psi,00}^{(2)}\bigr) - \frac{1}{2}\bigl(Z_{\gamma,B}^{(2)} - Z_{\gamma,E}^{(2)}\bigr), 

\Delta c^{(2)}_{\mathrm{cross}} &\;=\; -Z_{\psi,00}^{(1)}\bigl(Z_{\psi,11}^{(1)} - Z_{\psi,00}^{(1)}\bigr)
+ \frac{1}{8}\bigl(Z_{\gamma,B}^{(1)} - Z_{\gamma,E}^{(1)}\bigr)\bigl(Z_{\gamma,B}^{(1)} + 3 Z_{\gamma,E}^{(1)}\bigr),

\end{aligned}
$

simultaneous $`W(B_4)`$ covariance locks every one-loop and two-loop splitting identically to zero, while the Peierls finite-difference identity telescopes the longitudinal sum of self-energy, vertex, and contact terms across the periodic Brillouin torus to preserve exact transversality. Forward-mode dual-number evaluations confirm both cancellations to machine floor on isotropic grids ($`13.02`$-$`13.63`$ decades of Ward telescoping), whereas foliating to $`a_t = 1.25`$ violates the Crab Nebula ceiling by $`2.69 \times 10^{9}\times`$ at two loops alone (Table (referenced section)) .

**Nonperturbative Schwinger-Dyson fixed points and background fields.** 
Strong coupling resums infinite diagram families without relying on a small $`\alpha`$ expansion. Consider any Brillouin-zone Schwinger-Dyson contraction map of the form

$

(T\Sigma)(i) \;=\; b(i) + \sum_{j} K_{ij} \Phi(\Sigma_j).

$

Whenever the bare term and kernel commute with a lattice symmetry bijection $`\pi`$, every iterate from a $`\pi`$-invariant seed stays $`\pi`$-invariant and converges to a unique $`\pi`$-invariant fixed point. Across unquenched rainbow-ladder Dyson-Schwinger equations (RL-DSE, with $`N_f = 2`$ dynamical flavors up to $`L = 12`$ and $`g = 3.0`$), strong-coupling Yukawa ($`g = 4`$), $`\lambda_1`$-truncated Ball-Chiu Schwinger-Dyson (SD) vertices , and smooth $`\mathrm{SU}(2)`$ background-field spin-$`0`$ correlators at $`aP = \pi/2`$, Euclidean $`D_4`$ locks fermion and boson speeds to unity while pushing anisotropy $`1{,}100\times`$ below $`\mathbb{Z}^4`$ at $`t = 0.10`$ (Table (referenced section)) .

*Euclidean perturbative and nonperturbative Lorentz-protection benchmarks comparing isotropic $`D_4`$ ($`W(F_4)`$) and $\mathbb{Z*
^4$ ($`W(B_4)`$) against foliated $`O_h`$ controls .}

\setlength{\tabcolsep}{3.0pt}

>{\raggedright\arraybackslash}X >{\raggedright\arraybackslash}p{2.25cm} c c c@{}}

Benchmark system & Lattice / Control & Speed split & Quartic / Face / $`|c_{\mathrm{diag}}\{-\}1|`$ & Key diagnostic 

Two-loop QED ($`L\{=\}6`$, $`\alpha{=}1/137`$) & Isotropic ($`a_t\{=\}1`$) & $`1.52\{\times\}10^{-19}`$ & $`|\Delta c^{(1)}|\{=\}1.70\{\times\}10^{-18}`$ & Ward $`13.02`$ dec. 

& $`O_h`$ ($`a_t\{=\}1.25`$) & $`2.69\{\times\}10^{-6}`$ & $`|\Delta c^{(1)}|\{=\}2.25\{\times\}10^{-3}`$ & $`2.69\{\times\}10^9\{\times\}`$ Crab 

Unquenched RL-DSE ($`N_f\{=\}2`$, $`L\{=\}12`$) & $`D_4`$ ($`W(F_4)`$) & $`8.88\{\times\}10^{-16}`$ & Face $`4.02\{\times\}10^{-7}`$ & Slopes $`3.90 / 4.02`$ 

& $`\mathbb{Z}^4`$ ($`W(B_4)`$) & $`8.88\{\times\}10^{-16}`$ & Face $`4.42\{\times\}10^{-4}`$ & Slopes $`1.99 / 2.00`$ 

& $`O_h`$ ($`a_t\{=\}0.85`$) & $`8.29\{\times\}10^{-3}`$ & Face $`2.78\{\times\}10^{-3}`$ & Breaks dim-$`4`$ 

Ball-Chiu SD ($`g\{=\}3`$, $`L\{=\}8`$) & $`D_4`$ ($`W(F_4)`$) & $`0`$ & Quartic $`4.53\{\times\}10^{-16}`$ & Ward $`3.33\{\times\}10^{-16}`$ 

& $`O_h`$ foliated & $`2.08\{\times\}10^{-2}`$ & Quartic $`0.0985`$ & Ward $`7.43\{\times\}10^{-4}`$ 

Smooth $`\mathrm{SU}(2)`$ scalar ($`aP\{=\}\pi/2`$) & $`D_4`$ ($`W(F_4)`$) & $`0.0115`$ & $`|c_{\mathrm{diag}}\{-\}1|\{=\}0.0106`$ & $`c_{\mathrm{axis}}\{=\}0.9991(18)`$ 

& $`\mathbb{Z}^4`$ / $`O_h`$ & $`0.0169`$ / $`0.0134`$ & $`0.0886`$ / $`0.1746`$ & $`c_{\mathrm{diag}}\{=\}0.911`$ / $`0.825`$ 

**Osterwalder-Schrader reflection positivity and the Ostrogradsky wall.** 
Passing from Euclidean correlators to unitary Minkowski evolution requires Osterwalder-Schrader (OS) reflection positivity . Truncating a higher-derivative propagator to polynomial form creates a sharp pitfall:

$

G_E(p) \;=\; \frac{1}{c_2\|p\|^2 + c_4\|p\|^4 + m^2},
 
z_* \;=\; \frac{c_2 + \sqrt{c_2^2 + 4|c_4|m^2}}{2|c_4|} \;>\; 0.

$

Positive $`c_4 > 0`$ splits by partial fractions into a physical pole plus an Ostrogradsky negative-residue ghost , while negative $`c_4 < 0`$ introduces the spurious real Euclidean pole $`z_*`$ shown on the right. By contrast, the exact periodic $`D_4`$ lattice propagator avoids polynomial truncation artifacts altogether, passing Sylvester and Cholesky OS positivity on smeared infrared $`3 \times 3`$ and $`5 \times 5`$ slices as well as ultraviolet even two-step ($`\tau = 2n`$) slices. On a continuum K\"all\'en-Lehmann Pick/Pad\'e benchmark ($`|\mathbf{p}| = 1.2`$, $`m = 1`$), the $`c_4 = 0`$ isotropic kernel reproduces Minkowski light speed to within $`1.02 \times 10^{-14}`$, whereas $`O_h`$ shifts the Lorentzian speed to $`0.9806`$ and a dimension-six $`W(B_4)`$ perturbation breaks Pick positivity ($`\lambda_{\min} = -8.2 \times 10^{-3}`$) .

**Real-time cross-line mixing and Breit-Darwin moving clocks.** 
Turning from Euclidean correlation functions to real-time lattice transport reveals two concrete dynamical requirements. Although the twelve normalized $`D_4`$ lines form an exact spherical $`5`$-design with isotropic second and fourth moments,

$

M_2(n) \;=\; 3\|n\|^2,
 
M_4(n) \;=\; \frac{3}{2}\|n\|^4,

$

an uncoupled walk stays trapped at non-relativistic kurtosis $`\kappa = 2`$, effective inertia $`4 m^*`$, and velocity spread $`\sqrt{3}`$. Introducing the minimal $`W(F_4)`$-equivariant cross-line mixer with phase $`u = e^{i(M+\pi)}`$,

$

U_{\mathrm{mix}}(k) \;=\; \bigl(I + (u^* - 1)Q_D(k)\bigr)\bigl(I + (u - 1)Q_S\bigr),
 
R_{\mathrm{mix}} \;=\; \frac{\tan(M/2)}{M/2},

$

collapses mixed inertia $`R_{\mathrm{mix}}`$ and quartic kurtosis $`\rho_{\mathrm{mix}}`$ to $`(1, 1)`$ as $`M \to 0`$, cutting velocity spread down to $`8.34 \times 10^{-13}`$ at $`M = 0.01`$ . Likewise, a moving composite clock bound only by a static instantaneous potential ($`S = 0`$) exhibits anti-dilation with ratio $`-5/3`$. Restoring transverse Breit-Darwin magnetic exchange  obeys the exact rational identity

$

\frac{\alpha_{\mathrm{darwin}}(S)}{\alpha_{\mathrm{SR}}} \;=\; 1 - \frac{8}{3}(1 - S),

$

canceling all orbital angular anisotropy at $`S = 1`$ and matching special-relativistic time dilation on hydrogenic $`D_4`$ clocks to $`3.66 \times 10^{-5}`$ ($`1\,\mathrm{s}\text{-}2\,\mathrm{s}`$) and $`1.79 \times 10^{-5}`$ ($`1\,\mathrm{s}\text{-}2p`$).

### Fixed-Clock Splitting

Everything proved in Sections (referenced section) and (referenced section) rests on a four-dimensional Euclidean symmetry that exchanges coordinate $`0`$ with coordinates $`1, 2, 3`$. A real-time quantum cellular automaton advancing one spatial slice after another along a single fixed clock breaks that exchange symmetry immediately. The resulting violation is neither subtle nor Planck-suppressed: it strikes at dimension four.

Consider a Dirac fermion and gauge boson sharing bare unit speed $`c_f^{(0)} = c_b^{(0)} = 1`$. Writing the renormalized temporal and spatial fermion kinetic slopes as $`A_0`$ and $`A_s`$, the Collins-Perez anisotropy parameter  measures their fractional split:

$

k_{\mathrm{CP}}(A_0, A_s) \;=\; \frac{A_s - A_0}{A_s + A_0},
 
c_f \;=\; \frac{A_s}{A_0}.

$

At one loop, radiative corrections shift $`c_f = 1 + g^2 \delta_f`$ and $`c_b^2 = 1 + g^2 \delta_b`$. Any fixed-clock foliation breaking the $`0 \leftrightarrow 1`$ axis swap decouples $`\delta_f`$ from $`\delta_b`$ and produces an unsuppressed speed difference.

**Theorem (Fixed-Clock Splitting and Minkowski Obstruction).** 

Let $`A_0, A_s > 0`$ and $`g, \delta_f, \delta_b \in \mathbb{R}`$, and define the three equal-norm four-momentum rays

$

p_{\mathrm{ax}}(t) = (t, 0, 0, 0),
 
p_{\mathrm{diag}}(t) = \frac{t}{2}(1, 1, 1, 1),
 
p_{\mathrm{face}}(t) = \frac{t}{\sqrt{2}}(1, 1, 0, 0).

$

- The anisotropy parameter (referenced equation) obeys $`-1 < k_{\mathrm{CP}} < 1`$, vanishes if and only if $`A_0 = A_s`$, and satisfies

$

\frac{A_s}{A_0} \;=\; \frac{1 + k_{\mathrm{CP}}}{1 - k_{\mathrm{CP}}},
 
(1 + g^2 \delta_f)^2 - (1 + g^2 \delta_b) \;=\; g^2(2\delta_f - \delta_b) + g^4 \delta_f^2.

$

- On flat Euclidean $`D_4`$, the twelve-positive-root Laplacian

$

\Delta_{D_4}(p) \;=\; \frac{1}{3}\sum_{r \in \Phi^+(D_4)}\bigl(1 - \cos(r \cdot p)\bigr)

$

gives equal values $`2(1 - \cos t)`$ along axes and body diagonals and sixth-order face isotropy, whereas the hypercubic $`\mathbb{Z}^4`$ Laplacian breaks isotropy at fourth order:

$

\bigl|\Delta_{D_4}(p_{\mathrm{face}}(t)) - \Delta_{D_4}(p_{\mathrm{ax}}(t))\bigr| \;\le\; \frac{t^6}{240},
 
\Delta_{\mathbb{Z}^4}(p_{\mathrm{diag}}(t)) - \Delta_{\mathbb{Z}^4}(p_{\mathrm{ax}}(t)) \;\ge\; \frac{t^4}{16} - \frac{t^6}{360}.

$

- While the $`0 \leftrightarrow 1`$ swap matrix $`S_{01}`$ preserves Euclidean $`W(F_4)`$ symmetry and locks $`c_f = c_b = 1`$ at every rainbow-ladder Dyson-Schwinger iterate, Lorentzian signature $`\eta_4 = \operatorname{\mathrm{diag}}(-1, 1, 1, 1)`$ breaks $`S_{01}`$:

$

\bigl(S_{01}^T \eta_4 S_{01}\bigr)_{00} \;=\; +1 \;\neq\; -1.

$

Consequently the Collins-Perez tensor $`\operatorname{\mathrm{diag}}(3, -1, -1, -1)`$ remains invariant under the surviving fixed-clock subgroup $`O_h \times \mathbb{Z}_2`$.

**Proof.** 
Positivity of $`A_0`$ and $`A_s`$ bounds $`|A_s - A_0| < A_s + A_0`$. Algebraic inversion of (referenced equation) yields (referenced equation), and direct expansion isolates the leading splitting coefficient $`2\delta_f - \delta_b`$. Along the axial and body-diagonal rays, $`\Delta_{D_4}`$ collapses to $`2(1 - \cos t)`$, while along the face diagonal the $`t^4`$ Taylor coefficient cancels identically:

$

\Delta_{D_4}(p_{\mathrm{face}}(t)) - \Delta_{D_4}(p_{\mathrm{ax}}(t)) \;=\; \frac{t^6}{720} + O(t^8) \;\le\; \frac{t^6}{240}.

$

On $`\mathbb{Z}^4`$, by contrast, the difference $`8(1 - \cos(t/2)) - 2(1 - \cos t)`$ opens at $`+t^4/16`$, proving (referenced equation). Finally, $`S_{01}`$ exchanges $`\eta_{00} = -1`$ with $`\eta_{11} = +1`$ and therefore cannot commute with a fixed-clock Lorentzian split-step propagator .

Direct numerical evaluation of the Feynman-gauge Yukawa-QED one-loop integral on a $`3+1\mathrm{D}`$ fixed-clock split-step automaton ($`D_3 \times \mathbb{Z}_t`$, $`L = 8`$, $`\alpha = 1/137.036`$, $`m_0 = 0.45`$, $`m_{\mathrm{ph}} = 0.35`$, $`r_W = 1.0`$) confirms the crisis quantitatively . Different regulator geometries produce slightly different $`O(10^{-3})`$ one-loop $`O_h`$ coefficients ($`1.13 \times 10^{-3}`$ on $`L = 12`$ at $`a_t = 1.25`$ in Table (referenced section), $`2.25 \times 10^{-3}`$ on $`L = 6`$ in Table (referenced section), and $`1.201 \times 10^{-3}`$ on the $`D_3 \times \mathbb{Z}_t`$ split-step automaton below), yet every fixed-clock setup fails the astrophysical bound by eleven to twelve orders of magnitude. At equal temporal and spatial spacing ($`a_t = 1.0`$), the one-loop speed splitting evaluates to

$

\left|\frac{\Delta c_{f-\gamma}^{(1)}}{g^2}\right| \;=\; 1.3093 \times 10^{-2},
 
\bigl|\Delta c_{f-\gamma}^{(1)}(\alpha)\bigr| \;=\; 1.201 \times 10^{-3},

$

with Collins-Perez parameter $`k_{\mathrm{CP}}(\alpha) = -3.59 \times 10^{-4}`$. That single fixed-clock shift exceeds the strict $`|\Delta c| < 10^{-15}`$ Crab Nebula ceiling by $`1.20 \times 10^{12}\times`$ (and exceeds the synchrotron-cutoff bound $`\varepsilon_{\mathrm{sync}} = 1.09 \times 10^{-14}`$  by $`1.10 \times 10^{11}\times`$). Sweeping the temporal aspect ratio across $`a_t \in \{0.6, 0.8, 1.0, 1.2, 1.5\}`$ moves $`\Delta c^{(1)}/g^2`$ from $`-4.074 \times 10^{-2}`$ through $`-5.211 \times 10^{-3}`$ at $`a_t = 1.2`$ to $`+5.125 \times 10^{-3}`$ at $`a_t = 1.5`$. Although an accidental zero crossing exists between $`a_t = 1.2`$ and $`1.5`$, its location shifts with fermion mass, photon mass, and coupling, confirming that cancellation on a fixed clock requires unstable fine-tuning rather than symmetry protection (Figure (referenced section)).

*Radiative speed-splitting hierarchy and dispersion isotropy across four-dimensional regulators . (a) Fixed-clock $O_h \times \mathbb{Z*
_t$ evolution violates the Crab Nebula bound by $`1.20 \times 10^{12}\times`$ (rose excluded zone), uncorrelated multi-frame draws decay as $`T^{-1/2}`$ from the $`T = 7{,}680`$ dot (requiring $`T \ge 10^{22}`$), globally balanced schedules push splitting to $`O(a^2)`$, and full Euclidean $`W(F_4)`$ pushes breaking to dim-$`8`$ with $`41.4`$ decades of clearance. (b) Face-diagonal squared-dispersion anisotropy scales as $`O(a^4)`$ on Euclidean $`D_4`$ and annealed $`12`$-frame $`W(F_4)`$ versus $`O(a^2)`$ on $`\mathbb{Z}^4`$ and $`4`$-axis averages, separating by $`1{,}100\times`$ at $`t = 0.10`$.}

### Multi-Frame Tensor Bounds

If choosing one fixed slicing axis breaks $`W(F_4)`$, a natural rescue proposal immediately suggests itself: cycle, permute, or randomly sprinkle updates across all twelve $`W(F_4)`$ slicing frames so no single axis dominates over long distances. To test that proposal without blind spots, we decompose the exact $`4 \times 4`$ kinetic tensor across all twelve frames and separate idealized classical averaging from single physical trajectories .

Group the twelve $`W(F_4)`$ slicing frames into three orthogonal Hurwitz triality frames $`\{R_0, R_1, R_2\} = \{I_4, H_+, H_-\}`$ crossed with four coordinate axes $`a \in \{0, 1, 2, 3\}`$, indexing each frame by $`f = 4t + a \in \{0, \dots, 11\}`$. The two orthogonal Hurwitz triality rotations act on $`k \in \mathbb{R}^4`$ as half-integer Hadamard maps of even and odd sign parity:

$
\begin{aligned}

H_+(k) &\;=\; \frac{1}{2}\bigl(k_0 + k_1 + k_2 + k_3,\; k_0 - k_1 + k_2 - k_3,\; k_0 + k_1 - k_2 - k_3,\; k_0 - k_1 - k_2 + k_3\bigr),  

H_-(k) &\;=\; \frac{1}{2}\bigl(k_0 + k_1 + k_2 - k_3,\; k_0 - k_1 + k_2 + k_3,\; k_0 + k_1 - k_2 + k_3,\; k_0 - k_1 - k_2 - k_3\bigr). 

\end{aligned}
$

Let $`u_f = R_t^T e_a \in \mathbb{R}^4`$ denote the unit slicing axis of frame $`f`$. Rotating the native one-loop kinetic tensor $`Z^{(a)}`$ back to global coordinates via $`R_t^T Z^{(a)} R_t`$ and weighting by empirical frame frequencies $`w = (w_0, \dots, w_{11})`$ ($`\sum_f w_f = 1`$) defines the full $`4 \times 4`$ symmetric slicing tensor and traceless quadrupole tensor:

$

T(w) \;=\; \sum_{f=0}^{11} w_f  u_f u_f^T,
 
Q(w) \;=\; \sum_{f=0}^{11} w_f \left(u_f u_f^T - \frac{1}{4} I_4\right),
 
C(w) \;=\; \Delta c_{O_h}  Q(w).

$

Diagonalizing the full $`4 \times 4`$ symmetric matrix $`C(w)`$ with an exact Jacobi eigensolver extracts the basis-independent speed spread $`\lambda_{\max}(C(w)) - \lambda_{\min}(C(w))`$. This full tensor evaluation is critical: any probe restricted to coordinate axes and $`H_+`$ diagonals is blind to the four frames $`f = 8, \dots, 11`$ of the third triality $`H_-`$. Under exact $`4 \times 4`$ Jacobi diagonalization, placing unit weight on any single frame $`f \in \{0, \dots, 11\}`$ reproduces the identical single-frame splitting $`|\Delta c / g^2| = 1.3093 \times 10^{-2}`$ across all twelve frames to maximum discrepancy $`1.40 \times 10^{-10}`$ .

**Theorem (Twelve-Frame Orthogonal Decomposition and Horizon Wall).** 

Write $`p_t = \sum_{a=0}^3 w_{4t+a}`$ for the weight subtotal of triality $`t \in \{0, 1, 2\}`$ and $`Q_f = u_f u_f^T - \frac{1}{4} I_4`$.

- For every normalized weight vector $`w \in \mathbb{R}^{12}`$, the traceless quadrupole tensors of distinct trialities are mutually Frobenius-orthogonal, yielding the exact block decomposition

$

\|Q(w)\|_F^2 \;=\; \sum_{t=0}^{2} \sum_{a=0}^{3} \left(w_{4t+a} - \frac{p_t}{4}\right)^2.

$

Every single frame carries indicator variance $`11/144`$ and squared Frobenius norm $`3/4`$. Conversely, uniform weights $`w_f = 1/12`$ (or any concatenation of complete permutations in $`S_{12}`$) collapse $`T(w)`$ to $`\frac{1}{4}I_4`$, force $`Q(w) = 0`$, and reduce the quartic hypercubic sum identically:

$

I_4(k) + I_4\bigl(H_+(k)\bigr) + I_4\bigl(H_-(k)\bigr) \;=\; \frac{3}{2} \|k\|_2^4   \forall  k \in \mathbb{R}^4.

$

- Any real traceless $`4`$-tuple $`(\lambda_0, \dots, \lambda_3)`$ bounded in $`[\lambda_{\min}, \lambda_{\max}]`$ obeys the Popoviciu spread bound

$

\sum_{i=0}^{3} \lambda_i^2 \;\le\; (\lambda_{\max} - \lambda_{\min})^2,
 
\|C(w)\|_F \;\le\; \lambda_{\max}\bigl(C(w)\bigr) - \lambda_{\min}\bigl(C(w)\bigr).

$

- For $`T`$ independent and identically distributed (i.i.d.) uniform draws from $`\{0, \dots, 11\}`$, matrix martingale-difference additivity gives $`\mathbb{E}[\Vert Q(w)\Vert _F^2] = 3/(4T)`$, so clearing an RMS speed-splitting ceiling $`\varepsilon > 0`$ from single-frame splitting $`\Delta c_{O_h} > 0`$ forces the coherence horizon bound

$

T \;\ge\; \frac{3}{4} \left(\frac{\Delta c_{O_h}}{\varepsilon}\right)^2.

$

**Proof.** 
Whenever two frames belong to distinct trialities ($`t \neq t'`$), their slicing axes satisfy $`(u_{4t+a} \cdot u_{4t'+b})^2 = 1/4`$, which makes their traceless quadrupole tensors orthogonal:

$

\operatorname{Tr}\bigl(Q_{4t+a} Q_{4t'+b}\bigr) \;=\; (u_{4t+a} \cdot u_{4t'+b})^2 - \frac{1}{4} \;=\; 0.

$

The squared Frobenius norm therefore decouples into three orthogonal four-axis blocks, giving (referenced equation). Substituting $`w_f = 1/12`$ collapses $`Q(w)`$ to zero, while expanding $`I_4(H_+ k) + I_4(H_- k)`$ cancels all odd monomials to yield (referenced equation). For part (2), summing $`(\lambda_{\max} - \lambda_i)(\lambda_i - \lambda_{\min}) \ge 0`$ under zero trace gives

$

\sum_{i=0}^{3} \lambda_i^2 \;\le\; -4\lambda_{\max}\lambda_{\min} \;\le\; (\lambda_{\max} - \lambda_{\min})^2.

$

For part (3), pairwise orthogonality of centered single-draw tensors yields $`\mathbb{E}[\Vert Q(w)\Vert _F^2] = 3/(4T)`$, and combining that identity with part (2) proves (referenced equation) .

Theorem (referenced section) separates two regimes sharply. Under an annealed classical ensemble average over all twelve frames in Euclidean signature ($`w_f = 1/12`$), dimension-four splitting drops to the double-precision finite-difference floor ($`3.89 \times 10^{-12}`$ in $`|\Delta c/g^2|`$ on $`L = 8`$, exact zero algebraically) and fourth-order $`I_6`$ isotropy is restored (dispersion slope $`3.997`$, versus slope $`1.998`$ under four-axis averaging alone) . By contrast, an uncorrelated single trajectory drawing frames randomly at each tick suffers square-root central-limit-theorem (CLT) drift. Substituting $`\Delta c_{O_h}(\alpha) = 1.201 \times 10^{-3}`$ into (referenced equation) fixes exact Frobenius RMS lower bounds:

$

T \;\ge\; 9.10 \times 10^{21}   (\varepsilon = 1.09 \times 10^{-14}),
 
T \;\ge\; 1.08 \times 10^{24}   (\varepsilon = 1.0 \times 10^{-15}),

$

corresponding to single-frame suppression ratios $`9.08 \times 10^{-12}`$ and $`8.33 \times 10^{-13}`$. Direct $`256`$-seed deterministic simulations over horizons from $`T = 120`$ to $`30{,}720`$ confirm the exact $`(3/4)/T`$ variance law (empirical-to-theory Frobenius ratio in $`[0.977, 1.023]`$, CLT slope $`-0.500`$) and push the empirical eigenvalue-spread horizon strictly above (referenced equation): $`T_{\mathrm{Crab}} = 1.53 \times 10^{22}`$ mean ($`1.63 \times 10^{22}`$ RMS) at the synchrotron bound, tightening to $`1.82 \times 10^{24}`$ mean ($`1.93 \times 10^{24}`$ RMS) at $`10^{-15}`$ . Replacing fixed tick counts by continuous-time Poisson sprinkling  with exponential dwell times doubles the empirical variance (measured dwell-to-count variance ratio $`1.97`$-$`2.14`$), doubling the required coherence horizon to $`T_{\mathrm{Crab}} = 3.05 \times 10^{22}`$ mean ($`3.19 \times 10^{22}`$ RMS).

### Quenched Commutator Walls

Even when a single trajectory enforces exact frame balance ($`\delta w = 0`$), real quantum evolution applies an ordered product of non-commuting unitary frame steps rather than an ensemble sum:

$

U_{\mathrm{seq}}(a, p) \;=\; \prod_{t=1}^{N} \exp\!\bigl(-i a  s_t H_{f_t}(p)\bigr),

$

where $`f_t \in \{0, \dots, 11\}`$ selects the slicing frame, $`s_t`$ is the sub-step weight, and $`a`$ is the lattice spacing. Because distinct frame Hamiltonians fail to commute, expanding (referenced equation) via the Baker-Campbell-Hausdorff (BCH) series generates ordering defects that depend delicately on temporal symmetry, sub-step signs, and schedule length .

For any finite list $`L = [X_1, \dots, X_m]`$ of $`n \times n`$ real matrices, define the generator sum, squared sum, ordered pair sum, and anti-symmetric $`O(a)`$ commutator defect:

$

S(L) \;=\; \sum_{i=1}^{m} X_i,
 
M_2(L) \;=\; \sum_{i=1}^{m} X_i^2,
 
P(L) \;=\; \sum_{1 \le i < j \le m} X_i X_j,
 
C(L) \;=\; \sum_{1 \le i < j \le m} \bigl(X_i X_j - X_j X_i\bigr).

$

Write $`\bar{L} = [X_m, \dots, X_1]`$ for reversal and $`L \mathbin{+\!\!+} \bar{L}`$ for its palindrome.

**Theorem (Palindromic Cancellation and Moment Walls).** 

For every matrix dimension $`n \ge 1`$ and finite schedule $`L`$ of $`n \times n`$ real matrices:

- The second-order ordered product obeys $`2 P(L) + M_2(L) = S(L)^2 + C(L)`$, and list reversal flips the sign of $`C(L)`$. Consequently every palindromic schedule annihilates the entire $`O(a)`$ anti-symmetric commutator defect identically:

$

C(L \mathbin{+\!\!+} \bar{L}) \;=\; 0,
 
2 P(L \mathbin{+\!\!+} \bar{L}) + M_2(L \mathbin{+\!\!+} \bar{L}) \;=\; S(L \mathbin{+\!\!+} \bar{L})^2.

$

- Any real three-step fourth-order Yoshida composition ($`2 s_1 + s_2 = 1`$ and $`2 s_1^3 + s_2^3 = 0`$) cancels the $`O(a^2)`$ error identically while strictly forcing a negative backward sub-step:

$

s_2 \;=\; -\frac{2^{1/3}}{2 - 2^{1/3}} \;\approx\; -1.7024 \;<\; 0.

$

- Binary depth-$`3`$ Thue-Morse $`\mathrm{TM}_3 = (+,-,-,+,-,+,+,-)`$ on eight steps annihilates all power-sum moments of degrees $`r = 0, 1, 2`$, killing every linear-in-$`\Delta`$ commutator multiplying $`[\bar{H}, \Delta]`$ and $`[\bar{H}, [\bar{H}, \Delta]]`$, and base-$`12`$ Prouhet-Thue-Morse $`\mathrm{PTM}_2`$ on $`144`$ steps gives every frame exact count $`12`$ and identical first power-sum moment $`858`$ . Yet for the explicit $`2 \times 2`$ witness $`\bar{H} = \sigma_z`$ and $`\Delta = \sigma_x`$, the nonlinear double commutator $`[\Delta, [\bar{H}, \Delta]]`$ remains strictly nonzero, reflecting the positive-time Sheng-Suzuki $`O(a^2)`$ wall.

**Proof.** 
Part (1) follows by list induction on $`L`$ using the head-step commutator identity and concatenation law:

$
\begin{aligned}

2x S(xs) &\;=\; x S(xs) + S(xs) x + [x, S(xs)], 

C(L_1 \mathbin{+\!\!+} L_2) &\;=\; [S(L_1), S(L_2)] + C(L_1) + C(L_2),

\end{aligned}
$

paired with reversal invariance $`S(\bar{L}) = S(L)`$. For part (2), substituting $`2s_1 = 1 - s_2`$ into the cubic order condition gives

$

4\bigl(2s_1^3 + s_2^3\bigr) \;=\; 3s_2^3 + 3\Bigl(s_2 - \frac{1}{2}\Bigr)^2 + \frac{1}{4},

$

which is strictly positive for all $`s_2 \ge 0`$, forcing $`s_2 < 0`$. For part (3), exact finite evaluation confirms the binary Thue-Morse moment cancellations, the $`144`$-step base-$`12`$ modular moment, and the nonzero double-commutator witness:

$
\begin{aligned}

\sum_{k=0}^{7} k^r s_k &\;=\; 0   (r = 0, 1, 2), 

\sum_{q,r=0}^{11} (12q + r) \mathbf{1}_{(q+r)\bmod 12 = f} &\;=\; 858,
 
\bigl[\sigma_x, [\sigma_z, \sigma_x]\bigr]_{00} \;=\; -4 \;\neq\; 0,

\end{aligned}
$

completing all three assertions .

Before auditing live four-component Dirac Floquet trajectories, we record two general structural constraints proved for arbitrary asynchronous multi-frame QCA schedules. First, frame switching never compromises strict relativistic causality. Second, the separation between uncorrelated random draws and globally balanced schedules obeys a universal symbolic dichotomy.

**Theorem (Asynchronous Light Cone and Sharp Lorentz Dichotomy).** 

Let $`(V, d)`$ be any graph metric obeying the triangle inequality and let $`\{F_f\}_{f \in \mathrm{Fin} 12}`$ be any family of $`1`$-hop local update rules depending only on the closed $`1`$-ball around each vertex.

- Schedule composition obeys the exact semigroup law $`\mathcal{U}(s_1 \mathbin{+\!\!+} s_2) = \mathcal{U}(s_2) \circ \mathcal{U}(s_1)`$. For every finite asynchronous schedule $`\mathrm{sched}`$ and every initial state supported inside $`B(x_0, R)`$,

$

R + |\mathrm{sched}| \;<\; d(x_0, y)
 \Longrightarrow 
\bigl(\mathcal{U}(\mathrm{sched})\psi\bigr)(y) \;=\; 0.

$

In particular, the concrete $`1\mathrm{D}`$ nearest-neighbor two-component $`\mathbb{Z}[\zeta_9]`$ quantum cellular automaton with frame-varying coin phases $`\zeta_{18}^f`$ preserves strict light-cone support for every asynchronous frame order.
- For arbitrary positive single-frame splitting $`\Delta c_{O_h}`$, tolerance $`\varepsilon`$, and commutator constants $`C_2, C_4`$: (a) uncorrelated i.i.d.\ draws strictly violate $`\varepsilon^2`$ whenever $`0 < T < \frac{3}{4}(\Delta c_{O_h}/\varepsilon)^2`$, (b) any concatenation of $`N \ge 1`$ balanced $`12`$-frame permutations annihilates $`O(a^0)`$ tensor anisotropy identically and clears $`\varepsilon`$ at order $`O(a^2)`$ whenever $`a^2 \le \varepsilon / C_2`$, and (c) fourth-order schedules clear $`\varepsilon`$ whenever $`a^4 \le \varepsilon / C_4`$ with $`a^4 < a^2`$ on $`a \in (0, 1)`$.

**Proof.** 
Induction on schedule length applies the triangle inequality at each single hop:

$

d(x_0, y) \;\le\; d(x_0, z) + d(z, y) \;\le\; d(x_0, z) + 1.

$

Hence any point outside $`B(x_0, R + 1)`$ reads only zero entries on its $`1`$-ball, yielding (referenced equation). Part (2) rearranges the martingale variance floor of Theorem (referenced section) against $`\varepsilon^2`$ and combines Theorem (referenced section)(1) with direct positivity bounds on $`C_2 a^2`$ and $`C_4 a^4`$ .

Live $`4 \times 4`$ Hermitian Dirac Floquet benchmarks test every schedule class directly, using the frame-rotated Hamiltonian

$

H_f(p) \;=\; v_f(p) \cdot \gamma + M_f(p) \gamma_5

$

with exact Cayley-Jacobi logarithm reconstruction (error $`\le 7.06 \times 10^{-15}`$) and orthogonal decomposition of $`H_{\mathrm{eff}} \in \mathfrak{su}(4)`$ into even vector-mass and odd $`10`$-dimensional $`\mathfrak{so}(5)`$ bivector sectors (Table (referenced section) and Figure (referenced section)) . Independently, $`1\mathrm{D}`$ $`41`$-site asynchronous QCA audits across i.i.d.\ Poisson, Fisher-Yates, base-$`12`$ $`\mathrm{PTM}`$, and adversarial alternating orders confirm exact $`0.0`$ amplitude outside the light cone with maximum unitarity drift $`5.11 \times 10^{-15}`$.

*Post-audit single-trajectory quenched multi-frame $`W(F_4)`$ benchmark ($`L = 8`$, $`|p| = 0.12`$, $`\alpha = 1/137.036`$, $`m_0 = 0.45`$, $m_{\mathrm{ph*
} = 0.35$, $`r_W = 1.0`$ unless noted) . Periodic rows report Floquet norms at $`a = 0.10`$ ($`a = 0.04`$ for Fisher-Yates $`256`$-seed sweeps, $`a = 2 \times 10^{-4}`$ for base-$`12`$ $`\mathrm{PTM}_m`$). All asynchronous spreads use the exact $`4 \times 4`$ traceless symmetric Jacobi eigensolver.}

\setlength{\tabcolsep}{2.6pt}

lcccc@{}}

Schedule class ($`W(F_4)`$ frames) & Tensor $`|\Delta c/g^2|`$ & Bivector split & $`\Vert H_{\mathrm{eff}} - \bar{H}\Vert _F`$ & Scaling / Horizon 

Fixed clock $`O_h \times \mathbb{Z}_t`$ & $`1.309 \times 10^{-2}`$ & N/A & Excluded (Crab) & Static $`O(a^0)`$ 

Annealed $`12`$-frame average & $`4.475 \times 10^{-11}`$ & $`0`$ & $`0`$ (ensemble) & Exact $`0`$ (alg.) 

Round-robin $`[0, \dots, 11]`$ & $`0`$ ($`\delta w = 0`$) & $`1.575 \times 10^{-5}`$ & $`1.589 \times 10^{-5}`$ & $`a^{1.008}`$ ($`a`$-sweep) 

Fisher-Yates unsym. ($`256`$ seeds) & $`0`$ (per epoch) & $`6.210 \times 10^{-6}`$ & $`6.854 \times 10^{-6}`$ & $`a^{1.013}`$, $`N_{\mathrm{ep}}^{-0.491}`$ 

Palindromic ($`m_0 = 0.45`$) & $`0`$ ($`\delta w = 0`$) & $`3.00 \times 10^{-16}`$ & $`2.670 \times 10^{-6}`$ & $`a^{2.026}`$ ($`a`$-sweep) 

Palindromic ($`m_0 = 0`$, IR limit) & $`0`$ ($`\delta w = 0`$) & $`6.44 \times 10^{-17}`$ & $`9.492 \times 10^{-8}`$ & $`a^{2.001}`$ ($`28.1\times`$ down) 

Yoshida $`4`$th-ord.\ ($`s_2 = -1.7024`$) & $`0`$ ($`\delta w = 0`$) & $`0`$ (sym.) & $`1.686 \times 10^{-7}`$ & $`a^{4.067}`$ ($`s_2 < 0`$) 

Base-$`12`$ $`\mathrm{PTM}_1`$ ($`12`$ steps) & $`0`$ ($`\delta w = 0`$) & $`3.160 \times 10^{-8}`$ & $`3.160 \times 10^{-8}`$ & $`\omega_{\mathrm{cut}} = 1309`$ 

Base-$`12`$ $`\mathrm{PTM}_2`$ ($`144`$ steps) & $`0`$ ($`\delta w = 0`$) & $`1.403 \times 10^{-12}`$ & $`1.580 \times 10^{-10}`$ & $`\omega_{\mathrm{cut}} = 109.1`$ 

Base-$`12`$ $`\mathrm{PTM}_3`$ ($`1728`$ steps) & $`0`$ ($`\delta w = 0`$) & $`8.578 \times 10^{-12}`$ & $`8.579 \times 10^{-12}`$ & $`\omega_{\mathrm{cut}} = 9.09`$ 

i.i.d.\ uniform ($`256`$ seeds, $`T\{=\}7680`$) & $`1.639 \times 10^{-4}`$ & $`O(a)`$ residual & $`T_{\mathrm{Crab}} = 1.53\{\times\}10^{22}`$ & $`T^{-0.500}`$ ($`T`$-sweep) 

Poisson dwell ($`256`$ seeds, $`T\{=\}7680`$) & $`2.366 \times 10^{-4}`$ & $`O(a)`$ residual & $`T_{\mathrm{Crab}} = 3.05\{\times\}10^{22}`$ & $`T^{-0.497}`$ ($`2\times`$ var.) 

Table (referenced section) exposes four structural trade-offs governing every multi-frame schedule class.

**Palindromic cancellation and massless suppression.** 
Asymmetric round-robin cycles and unsymmetrized Fisher-Yates epochs leave $`O(a)`$ bivector spin splitting, decaying across independent Fisher-Yates epochs only as $`N_{\mathrm{ep}}^{-0.491}`$. Palindromic $`24`$-step composition kills the entire odd bivector sector to machine precision ($`\le 5.66 \times 10^{-16}`$) and lands on the irreducible $`O(a^2)`$ double-commutator wall. In the massless infrared limit ($`m_0 = 0`$), quadratic scaling persists while amplitude drops by $`28.1\times`$ at $`a = 0.10`$ ($`27.6\times`$ at $`a = 0.04`$) because $`[v_j \cdot \gamma, v_k \cdot \gamma]`$ carries an extra $`p^2`$ suppression.

**Backward sub-steps and static spatial dispersion.** 
Fourth-order Yoshida composition achieves $`a^{4.067}`$ commutator scaling and drives axial speed splitting down to $`1.14 \times 10^{-11}`$ at $`a = 0.10`$. Reaching that fourth-order slope requires the non-causal backward sub-step $`s_2 = -1.7024 < 0`$, and even then total speed anisotropy bottoms out at the static $`O(p^4)`$ diagonal-versus-axial lattice floor $`5.296 \times 10^{-7}`$ because temporal ordering never modifies static spatial dispersion.

**Positive-time Prouhet-Tarry-Escott limits.** 
In the small-$`\Delta`$ perturbative regime, binary Thue-Morse sequences climb a positive-time ladder $`O(a^1) \to O(a^2) \to O(a^3) \to O(a^4)`$ with measured slopes $`1.000, 2.001, 3.004`$, and $`4.015`$. At macroscopic $`\Delta`$, however, the Sheng-Suzuki $`[\Delta, [\bar{H}, \Delta]]`$ barrier pins $`\mathrm{TM}_3`$ back to $`O(a^2)`$ (measured slope $`2.041`$). Across all twelve live $`W(F_4)`$ frames, base-$`12`$ $`\mathrm{PTM}_m`$ schedules of length $`12^m`$ narrow the Floquet branch-cut validity window as $`\omega \ll \pi/(12^m a)`$, shrinking $`\omega_{\mathrm{cut}}`$ from $`1309`$ at $`m = 1`$ to $`9.09`$ at $`m = 3`$. Non-palindromic $`\mathrm{PTM}_3`$ also regresses bivector suppression by $`6.11\times`$ relative to $`\mathrm{PTM}_2`$ even while total commutator norm declines .

**The global coordination wall.** 
Every balanced schedule (Fisher-Yates epochs, palindromic Suzuki-Trotter, Yoshida, and base-$`12`$ $`\mathrm{PTM}_m`$) eliminates $`O(a^0)`$ frame imbalance only by imposing global synchronization across all twelve frames. Dropping global coordination returns immediately to the $`T^{-1/2}`$ martingale wall requiring more than $`10^{22}`$ Planck ticks per coherence volume ($`> 10^{24}`$ against the strict $`10^{-15}`$ ceiling).

*Quenched multi-frame Floquet defects and asynchronous $`4 \times 4`$ tensor spread . (a) Asymmetric cycling leaves $`O(a)`$ bivector splitting, palindromic Suzuki-Trotter hits an irreducible $`O(a^2)`$ double-commutator wall ($`28.1\times`$ smaller in the massless IR limit), and $`O(a^4)`$ commutator scaling requires backward Yoshida sub-steps ($`s_2 < 0`$). (b) Across $`256`$ deterministic seeds, continuous-time Poisson dwell weighting sits strictly above uniform i.i.d.\ draws by $\sqrt{2*
$ ($`2\times`$ variance), and both sit strictly above the exact Popoviciu-Frobenius lower bound $`9.10 \times 10^{21}`$.}

> **Scope (Lorentz Scope and Open Wall):** 
The continuum real-time Lorentz crisis remains strictly open. No known local, asynchronous, forward-time update rule holds empirical frame imbalance near $`\delta w = 0`$ without global coordination across the twelve $`W(F_4)`$ frames, and extending one-loop Floquet and Euclidean $`O(4)`$ analyses to multi-loop interacting non-compact $`\mathrm{SO}^+(3,1)`$ boost covariance remains unresolved. An independent numerical audit also identified a directional blind spot in an earlier six-direction probe that omitted the four $`H_-`$ triality frames and underestimated i.i.d.\ coherence horizons by $`3.02\times`$. Replacing that probe with the full $`4 \times 4`$ traceless symmetric Jacobi eigensolver eliminated the blind spot across all twelve frames (single-frame discrepancy $`1.40 \times 10^{-10}`$) and brought all empirical horizons strictly above the exact Frobenius lower bound $`9.10 \times 10^{21}`$. All algebraic theorems in this chapter are machine-checked in Lean 4.35.0 and paired with deterministic Rust and TypeScript verification suites in the companion archive .

Quantifying the fixed-clock Lorentz obstruction exposes how sensitive relativistic propagation is to the symmetry of the cutoff. Turning from single-particle dispersion to many-body equilibrium uncovers a second structural shock driven by the exact same honeycomb geometry. On flat lattices, finite-volume surfaces shrink away as $`O(1/R)`$ and vanish in the thermodynamic limit. On $`\{3,4,3,4\}`$, exponential shell branching keeps more than $`94\%`$ of every ball on its outermost rim at every radius, rewriting equilibrium phase transitions and the thermal stability of the three-dimensional husk in Chapter (referenced section).

---

## Hyperbolic Thermodynamics

The fixed-clock Lorentz obstruction in Chapter (referenced section) showed how sensitive propagating waves are to the symmetry of the cutoff. Moving from single-particle dispersion to equilibrium statistical mechanics exposes a second structural consequence of the fixed hyperbolic honeycomb $`\{3,4,3,4\}`$. On any flat lattice such as $`\mathbb{Z}^4`$ or $`D_4`$, the surface of a ball of radius $`R`$ shrinks relative to its interior as $`O(1/R)`$, so boundary conditions fade out in the thermodynamic limit and leave one bulk phase transition. On $`\{3,4,3,4\}`$, every outward step multiplies dock count by more than eighteen, keeping over $`94.4\%`$ of every ball on its outermost rim at every radius. That permanent boundary dominance splits equilibrium statistical mechanics into distinct wired and free phases and puts the flat three-dimensional horosphere husk $`\{4,3,4\}`$ under a sharp two-sided thermal constraint .

> **Intuition (Why Boundaries Never Fade on Curved Space):** 
On a flat map, doubling the radius of a circular city quadruples its area while only doubling its outer ring road, so almost every resident eventually lives far from the border. On a branching hyperbolic honeycomb, every outward ring holds more than eighteen times as many docks as the ring just inside it, so more than nine out of every ten docks sit directly on the edge no matter how large the ball grows. Freezing spins on that massive border pulls the center into alignment long before internal bonds can order on their own. At the same time, a warm three-dimensional horosphere perched above that infinite cold bulk behaves like a heated room over an endless cellar: seal the floor and the room overheats under steady keeping power, open the vent too wide and internal thermal equilibrium breaks down.

This chapter establishes the exact thermodynamic laws of $`\{3,4,3,4\}`$ and its flat horosphere boundary $`\{4,3,4\}`$ . Section (referenced section) proves the uniform non-amenable boundary-to-volume floor against Euclidean $`O(1/R)`$ decay. Section (referenced section) proves the splitting of ferromagnetic criticality into distinct wired and free Kubo-Martin-Schwinger (KMS) phases for both Ising and ternary Potts spins and audits finite loopy balls via exact $`2`$-core non-backtracking linearization . Sections (referenced section) and (referenced section) derive Schwinger-Keldysh linear response, radial beam conservation, and the two-sided Goldilocks coupling window separating closed-box overheating from bulk-induced fluctuation-dissipation failure . Section (referenced section) closes with the finite-subgroup Peierls gauge-freezing bound on four-dimensional $`D_4`$ triangular plaquettes, opening the bridge to Part VII's non-Abelian lattice gauge theory .

### Non-Amenable Volume Floor

Standard proofs of boundary-independent free energy per site in statistical mechanics require a Van Hove sequence of balls whose boundary-to-volume ratio tends to zero as radius grows. On the dual dock graph of $`\{3,4,3,4\}`$, generated by the twenty-four facet reflections inside $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$, that geometric hypothesis fails unconditionally.

Recall from Chapter (referenced section) that the spherical shell counts $`|\partial B_n|`$ on $`\{3,4,3,4\}`$ obey the exact Steinberg cubic recurrence

$

|\partial B_{n+4}| + 51|\partial B_{n+2}| \;=\; 21|\partial B_{n+3}| + 23|\partial B_{n+1}|,

$

with dominant Perron branching root $`\lambda = 18.278708`$. On flat four-dimensional $`D_4`$, which shares the exact same local degree $`24`$ at every vertex, breadth-first balls of radii $`R = 1, \dots, 5`$ grow only polynomially:

$

|B_R(D_4)| \;=\; (25,  169,  625,  1{,}681,  3{,}721),
 
|\partial B_R(D_4)| \;=\; (24,  144,  456,  1{,}056,  2{,}040),

$

pulling $`|\partial B_R(D_4)| / |B_R(D_4)|`$ monotonically down from $`0.9600`$ at $`R = 1`$ to $`0.5482`$ at $`R = 5`$.

**Theorem (Non-Amenable Boundary Floor).** 

Let $`|B_R| = \sum_{r=0}^R |\partial B_r|`$ denote the cumulative $`\{3,4,3,4\}`$ ball volume and let $`|Q_R| = (R + 1)^4`$ with $`|\partial Q_R| = (R + 1)^4 - R^4`$ denote the Euclidean four-dimensional hypercubic ball.

- Exact initial $`\{3,4,3,4\}`$ volumes are $`|B_0| = 1`$, $`|B_1| = 25`$, $`|B_2| = 481`$, and $`|B_3| = 8{,}857`$, with shells $`|\partial B_1| = 24`$, $`|\partial B_2| = 456`$, and $`|\partial B_3| = 8{,}376`$.
- For every integer $`r \ge 0`$, $`|\partial B_{r+1}| \ge 18|\partial B_r|`$, enforcing the uniform non-amenable boundary-to-volume floor

$

18|\partial B_R| \;>\; 17|B_R|
 \text{for all } R \ge 0,

$

so $`|\partial B_R| / |B_R| > 17/18 \approx 0.9444`$ at every finite radius.
- On flat four-dimensional space, $`(R + 1)|\partial Q_R| \le 4|Q_R|`$ holds for all $`R \ge 0`$, drops strictly below $`17/18`$ for all $`R \ge 2`$, and falls below any prescribed $`\varepsilon > 0`$ at finite radius $`R > 4/\varepsilon`$.

**Proof.** 
Exact evaluation checks the base counts at $`R \le 3`$. Simultaneous induction on three consecutive shells in (referenced equation) yields $`|\partial B_{r+1}| \ge 18|\partial B_r|`$ for all $`r \ge 0`$. A second induction on $`R`$ using $`|B_{k+1}| = |B_k| + |\partial B_{k+1}|`$ gives

$

18|\partial B_{k+1}| - 17|B_{k+1}| \;=\; |\partial B_{k+1}| - 17|B_k| \;\ge\; 18|\partial B_k| - 17|B_k| \;>\; 0,

$

proving (referenced equation). Part (3) expands $`|\partial Q_R| = 4R^3 + 6R^2 + 4R + 1`$ to obtain

$

4|Q_R| - (R + 1)|\partial Q_R| \;=\; 6R^3 + 14R^2 + 11R + 3 \;\ge\; 0,

$

forcing $`|\partial Q_R|/|Q_R| \le 4/(R + 1) < \varepsilon`$ whenever $`R > 4/\varepsilon`$ .

As $`R \to \infty`$, the exact $`\{3,4,3,4\}`$ ratio $`|\partial B_R|/|B_R|`$ converges rapidly to the Steinberg limit $`(\lambda - 1)/\lambda = 0.9453`$. Every macroscopic region of the honeycomb therefore remains boundary-dominated, invalidating amenable uniqueness theorems for Gibbs states .

### Double Phase Transition

On a flat magnet, cooling past one critical inverse temperature $`\beta_c`$ takes the system straight from a unique disordered state into spontaneous magnetization regardless of how spins are held on the distant boundary. On a non-amenable graph of branching factor $`b \ge 2`$, two distinct critical thresholds open up: a lower inverse temperature $`\beta_u`$ where fixing all boundary spins to $`+1`$ (wired boundary conditions) sustains positive magnetization at the origin, and a strictly higher reconstruction threshold $`\beta_f > \beta_u`$ where the free-boundary state itself loses extremality and ceases to forget distant fluctuations .

For ferromagnetic Ising spins ($`q = 2`$), set $`w = e^{2\beta J} > 1`$ and $`u(w) = (w - 1)/(w + 1) = \tanh(\beta J)`$; for ferromagnetic ternary Potts spins ($`q = 3`$, matching the local ternary tone alphabet $`\{-1, 0, +1\}`$), set $`w = e^{\beta J} > 1`$. The Bethe-Peierls cavity likelihood-ratio iterations and bulk magnetization map are

$

F_b(w, x) \;=\; \left(\frac{w x + 1}{x + w}\right)^b,
 
G_b(w, r) \;=\; \left(\frac{w r + 2}{r + w + 1}\right)^b,
 
m(x) \;=\; \frac{x - 1}{x + 1}.

$

**Theorem (Non-Amenable Double Phase Transition).** 

For the Ising ($`q = 2`$) and ternary Potts ($`q = 3`$) cavity maps (referenced equation):

- For every branching $`b \ge 0`$, coupling $`w > 0`$, and radius $`n \ge 0`$, both $`F_b(w, \cdot)`$ and $`G_b(w, \cdot)`$ preserve the symmetric paramagnetic fixed point $`x = 1`$ with zero magnetization.
- Whenever $`w > 1`$ and $`b u(w) > 1`$ (above $`\beta_u`$), setting $`\delta = b(w - 1) - (w + 1) > 0`$ and $`t_{\mathrm{lo}} = 1 + \delta > 1`$ satisfies $`t_{\mathrm{lo}} \le F_b(w, t_{\mathrm{lo}}) < w^b`$, forcing every wired iterate $`x_n = F_b^{\circ n}(w, w^b)`$ to remain strictly above $`t_{\mathrm{lo}}`$ with uniform bulk magnetization

$

m(x_n) \;\ge\; \frac{\delta}{2 + \delta} \;>\; 0
 \text{for all } n \ge 0.

$

- For every non-amenable branching $`b \ge 2`$, the explicit intermediate coupling

$

w_{\mathrm{mid}} \;=\; \frac{b^2 + b + 2}{b^2 - b} \;>\; 1,
 
u(w_{\mathrm{mid}}) \;=\; \frac{b + 1}{b^2 + 1},

$

simultaneously satisfies wired symmetry breaking ($`b u > 1`$) and free-boundary Kesten-Stigum contraction ($`b u^2 < 1`$). On an amenable chain ($`b = 1`$), no coupling $`u \in (0, 1)`$ satisfies both inequalities simultaneously.

**Proof.** 
Direct substitution gives $`F_b(w, 1) = G_b(w, 1) = 1`$, establishing part (1) by induction. For part (2), rewriting the fractional map at $`t_{\mathrm{lo}}`$ and applying Bernoulli's inequality yields

$

F_b(w, t_{\mathrm{lo}}) \;=\; \left(1 + \frac{\delta}{b}\right)^b \;\ge\; 1 + \delta \;=\; t_{\mathrm{lo}}.

$

Since $`F_b(w, \cdot)`$ is strictly increasing on $`(0, \infty)`$ for $`w > 1`$ and strictly bounded above by $`w^b`$, induction preserves $`x_n \ge t_{\mathrm{lo}}`$ and proves (referenced equation). For part (3), substituting (referenced equation) yields

$

b(b + 1) \;>\; b^2 + 1,
 
(b^2 + 1)^2 - b(b + 1)^2 \;=\; (b - 1)(b^3 - 1) \;>\; 0

$

for all $`b \ge 2`$, whereas $`b = 1`$ requires $`u > 1`$ inside $`(0, 1)`$ .

Evaluating exact Bethe-Peierls criticality at both the $`24`$-regular tree branching ($`b = 23`$) and the $`\{3,4,3,4\}`$ Steinberg growth rate ($`b = \lambda = 18.2787`$) opens a wide intermediate phase exceeding fourfold in inverse temperature:

$

\begin{array}{lll@{ }l}
\text{Ising } (q{=}2),  b = 23: & \beta_u = 0.0435, & \beta_f = 0.2116 & (4.86\times), 

\text{Ising } (q{=}2),  b = \lambda: & \beta_u = 0.0548, & \beta_f = 0.2383 & (4.35\times), 

\text{Potts } (q{=}3),  b = 23: & (\beta_u, \beta_{\mathrm{lin}}) = (0.1180, 0.1278), & \beta_f = 0.5824 & (4.94\times), 

\text{Potts } (q{=}3),  b = \lambda: & (\beta_u, \beta_{\mathrm{lin}}) = (0.1481, 0.1601), & \beta_f = 0.6502 & (4.39\times).
\end{array}

$

Because $`\{3,4,3,4\}`$ is not a tree (every triangular ridge surrounds a $`4`$-cycle), finite-ball verification must run on the exact loopy Coxeter balls $`B_1`$ ($`25`$ docks), $`B_2`$ ($`481`$ docks), and $`B_3`$ ($`8{,}857`$ docks) constructed directly inside $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$. Measuring free-boundary sensitivity via finite field differences can trigger spurious jumps across nonlinear belief-propagation (BP) spinodals. Instead, we diagnose linear stability analytically around the zero-message fixed point. Peeling each ball to its $`2`$-core isolates the directed non-backtracking Hashimoto matrix $`B_{\mathrm{NB}}`$ with Perron-Frobenius spectral radius $`\rho_{\mathrm{NB}}`$. The linearized cavity response $`\eta_{u \to v} = \partial m_{u \to v}/\partial h_0`$ satisfies the exact linear equation

$

\eta \;=\; b_0 + \tanh(\beta)  B_{\mathrm{NB}} \eta,
 
\rho_{\mathrm{lin}}(\beta) \;=\; \tanh(\beta) \rho_{\mathrm{NB}}.

$

Whenever $`\rho_{\mathrm{lin}}(\beta) < 1`$, Neumann series iteration converges monotonically to the exact linearized boundary spin-glass susceptibility $`R_{\mathrm{SG}} = \sum_{x \in \partial B_R}(\partial m_x / \partial h_0)^2`$, strictly respecting the upper ceiling $`|\partial B_R|`$ with zero numerical blow-up artifacts. Crossing $`\rho_{\mathrm{lin}}(\beta) \ge 1`$ pinpoints the exact finite-ball BP spinodal $`\beta_s = \operatorname{arctanh}(1/\rho_{\mathrm{NB}})`$. On $`\{3,4,3,4\}`$, $`2`$-core power iteration yields $`\rho_{\mathrm{NB}}(B_2) = 4.184`$ and $`\rho_{\mathrm{NB}}(B_3) = 5.784`$, whereas on flat $`D_4`$ ($`R = 1, \dots, 5`$) $`\rho_{\mathrm{NB}}`$ climbs rapidly from $`9.182`$ to $`20.970`$, giving the spinodal ladders

$

\begin{aligned}
\beta_s\bigl({3,4,3,4},  B_2, B_3\bigr) &\;=\; (0.2437,  0.1747), 

\beta_s(D_4,  R = 1, \dots, 5) &\;=\; (0.1093,  0.0638,  0.0537,  0.0497,  0.0477).
\end{aligned}

$

Flat $`D_4`$ spinodals descend monotonically toward the periodic Bethe threshold $`\operatorname{arctanh}(1/23) = 0.0435`$ (mean-field $`1/24 = 0.0417`$), collapsing any intermediate phase. Exact loopy BP runs on $`\{3,4,3,4\}`$ (validated against the exact $`24`$-star partition function to $`1.11 \times 10^{-16}`$) witness all three hyperbolic regimes directly (Table (referenced section) and Figure (referenced section)) .

*Wired BP magnetization $`m_+`$ and exact analytical linearized free-boundary susceptibility $R_{\mathrm{SG*
}$ on $`\{3,4,3,4\}`$ Coxeter balls $`B_1`$ ($`25`$), $`B_2`$ ($`481`$), and $`B_3`$ ($`8{,}857`$) versus flat four-dimensional $`D_4`$ ($`R = 1, 2, 5`$) . Entries with $`\rho_{\mathrm{lin}} = \tanh(\beta) \rho_{\mathrm{NB}} \ge 1`$ report exact linear spinodal instability. Free origin magnetization vanishes identically across every row.}

\setlength{\tabcolsep}{2.2pt}

lcccccc@{}}

Model and coupling $`\beta`$ & $`m_+(B_1)`$ & $`m_+(B_2)`$ & $`m_+(B_3 / R\{=\}5)`$ & $`R_{\mathrm{SG}}(B_1)`$ & $`R_{\mathrm{SG}}(B_2)`$ & $`R_{\mathrm{SG}}(B_3 / R\{=\}5)`$ 

$`\{3,4,3,4\}`$ Ising $`\beta = 0.025`$ & $`0.5370`$ & $`0.3017`$ & $`0.1707`$ & $`1.50\{\times\}10^{-2}`$ & $`2.93\{\times\}10^{-4}`$ & $`6.03\{\times\}10^{-6}`$ 

$`\{3,4,3,4\}`$ Ising $`\beta = 0.060`$ & $`0.8937`$ & $`0.8533`$ & $`0.8356`$ & $`8.62\{\times\}10^{-2}`$ & $`1.02\{\times\}10^{-2}`$ & $`1.29\{\times\}10^{-3}`$ 

$`\{3,4,3,4\}`$ Ising $`\beta = 0.100`$ & $`0.9837`$ & $`0.9820`$ & $`0.9819`$ & $`0.2384`$ & $`0.0891`$ & $`0.0382`$ 

$`\{3,4,3,4\}`$ Ising $`\beta = 0.150`$ & $`0.9985`$ & $`0.9985`$ & $`0.9985`$ & $`0.5320`$ & $`0.6562`$ & $`1.8983`$ 

$`\{3,4,3,4\}`$ Ising $`\beta = 0.220`$ & $`0.9999`$ & $`0.9999`$ & $`0.9999`$ & $`1.125`$ & $`23.92`$ & Spinodal ($`\rho{=}1.25`$) 

$`\{3,4,3,4\}`$ Ising $`\beta = 0.280`$ & $`1.0000`$ & $`1.0000`$ & $`1.0000`$ & $`1.787`$ & Spinodal ($`\rho{=}1.14`$) & Spinodal ($`\rho{=}1.58`$) 

$`\{3,4,3,4\}`$ Potts $`q\{=\}3`$, $`\beta = 0.200`$ & $`0.9757`$ & $`0.9722`$ & $`0.9716`$ & \multicolumn{3}{c}{(free origin order parameter $`= 0`$)} 

Flat $`D_4`$ Ising $`\beta = 0.100`$ & $`0.9837`$ & $`0.9820`$ & $`0.9819`$ & $`19.97`$ & Spinodal ($`\rho{=}1.57`$) & Spinodal ($`\rho{=}2.09`$) 

At $`\beta = 0.025`$ (below $`\beta_u`$), both wired magnetization and $`R_{\mathrm{SG}}`$ decay exponentially with radius. Inside the intermediate non-unique KMS phase at $`\beta = 0.100`$, wired magnetization locks at $`m_+ = 0.9819`$ on $`B_3`$ while free magnetization vanishes, $`\rho_{\mathrm{lin}}(B_3) = 0.576 < 1`$ stays strictly stable, and $`R_{\mathrm{SG}}`$ contracts radially across $`B_1 \to B_2 \to B_3`$ (matching ternary Potts $`q = 3`$ at $`\beta = 0.200`$). On flat $`D_4`$ at the very same coupling $`\beta = 0.100`$, every ball $`R \ge 2`$ is already deep inside its spinodal-unstable ordered phase ($`\rho_{\mathrm{lin}} = 1.57`$ at $`R = 2`$ and $`2.09`$ at $`R = 5`$).

*Geometric boundary dominance and non-amenable phase splitting on ${3,4,3,4*
$ versus flat four-dimensional $`D_4`$ . (a) Hyperbolic shell fractions remain strictly above the $`17/18`$ floor while flat $`D_4`$ decays as $`O(1/R)`$. (b) Non-amenable branching separates wired symmetry breaking ($`\beta_u`$) from free-boundary reconstruction ($`\beta_f`$) by more than $`4.3\times`$, whereas flat $`D_4`$ ($`R = 5`$ BP spinodal $`0.0477 \to 0.0435`$) collapses directly into spinodal ordering.}

### Horosphere Linear Response

A flat three-dimensional cubic horosphere husk $`\{4,3,4\}`$ sitting at an ideal vertex of $`\{3,4,3,4\}`$ experiences the same exponential bulk from the outside. Every husk dock opens downward into an exponentially branching cold beam ($`N_D \ge 18^D`$), introducing a direct competition between flat-space thermalization inside $`\{4,3,4\}`$ and radial escape into the bulk. If bulk coupling vanishes ($`\Gamma_{\mathrm{leak}} = 0`$), the isolated husk satisfies quantum KMS equilibrium and the fluctuation-dissipation theorem (FDT) identically  yet overheats linearly without bound under any steady keeping power $`P_{\mathrm{in}} > 0`$ . If bulk coupling grows too strong, radial escape overwhelms internal three-dimensional thermalization $`\Gamma_{\mathrm{int}}`$ and breaks flat-space FDT.

Couple a horosphere Bloch mode of frequency $`\omega_0`$ to an internal three-dimensional thermal bath (rate $`\Gamma_{\mathrm{int}} > 0`$, inverse temperature $`\beta`$) and a cold four-dimensional bulk beam (rate $`\Gamma_{\mathrm{bulk}} \ge 0`$, vacuum occupation $`1`$). In Schwinger-Keldysh linear response , the dissipative susceptibility $`\chi''(\omega)`$ and two-bath fluctuation spectrum $`C(\omega)`$ read

$

\chi''(\omega) \;=\; \frac{\omega (\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}})}{(\omega_0^2 - \omega^2)^2 + \omega^2 (\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}})^2},
 
C(\omega) \;=\; \frac{2\omega\bigl(\Gamma_{\mathrm{int}} \coth(\beta\omega/2) + \Gamma_{\mathrm{bulk}}\bigr)}{(\omega_0^2 - \omega^2)^2 + \omega^2 (\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}})^2},

$

defining the quantum FDT ratio $`R_{\mathrm{FDT}}(\omega)`$ and discrete energy balance step:

$

R_{\mathrm{FDT}}(\omega) \;=\; \frac{C(\omega)}{2\chi''(\omega)\coth(\beta\omega/2)},
 
E_{n+1} \;=\; (1 - \Delta t \Gamma_{\mathrm{leak}}) E_n + \Delta t P_{\mathrm{in}}.

$

**Theorem (Linear-Response FDT Ratio and Energy Balance).** 

For all $`\Gamma_{\mathrm{int}}, \beta > 0`$ and $`\Gamma_{\mathrm{bulk}} \ge 0`$ in (referenced equation)-(referenced equation):

- Causal dissipation positivity $`\omega\chi''(\omega) \ge 0`$ holds for every $`\omega \in \mathbb{R}`$ (strictly positive whenever $`\omega \neq 0`$).
- At zero bulk coupling ($`\Gamma_{\mathrm{bulk}} = 0`$), $`\coth(\beta\omega/2) > 1`$ and $`R_{\mathrm{FDT}}(\omega) = 1`$ identically for all $`\omega > 0`$.
- For general $`\Gamma_{\mathrm{bulk}} \ge 0`$ and $`\omega > 0`$, the exact quantum FDT ratio satisfies

$

R_{\mathrm{FDT}}(\omega) \;=\; \frac{\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}} / \coth(\beta\omega/2)}{\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}}},
 
0 \;\le\; 1 - R_{\mathrm{FDT}}(\omega) \;\le\; \frac{\Gamma_{\mathrm{bulk}}}{\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}}}.

$

Holding $`99\Gamma_{\mathrm{bulk}} \le \Gamma_{\mathrm{int}}`$ guarantees $`1 - R_{\mathrm{FDT}}(\omega) \le 1/100`$, whereas strong bulk coupling ($`\Gamma_{\mathrm{bulk}} \ge \Gamma_{\mathrm{int}}`$) drives the classical FDT ratio $`\Gamma_{\mathrm{int}} / (\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}}) \le 1/2`$.
- Under discrete energy balance, an isolated box ($`\Gamma_{\mathrm{leak}} = 0`$) heats linearly as $`E_n = E_0 + n \Delta t P_{\mathrm{in}}`$, whereas an open bulk sink ($`\Gamma_{\mathrm{leak}} \neq 0`$) relaxes exponentially toward $`E^* = P_{\mathrm{in}} / \Gamma_{\mathrm{leak}}`$:

$

E_n - \frac{P_{\mathrm{in}}}{\Gamma_{\mathrm{leak}}} \;=\; (1 - \Delta t \Gamma_{\mathrm{leak}})^n \left(E_0 - \frac{P_{\mathrm{in}}}{\Gamma_{\mathrm{leak}}}\right).

$

**Proof.** 
Part (1) rewrites $`\omega\chi''(\omega)`$ with numerator $`\omega^2(\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}}) \ge 0`$. Canceling the common Lorentzian denominator in (referenced equation) produces the first equality in (referenced equation). Since $`\coth(\beta\omega/2) > 1`$ for $`\beta\omega > 0`$, the deficit $`1 - R_{\mathrm{FDT}}(\omega)`$ lies inside $`[0, \Gamma_{\mathrm{bulk}}/(\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{bulk}})]`$, immediately establishing parts (2) and (3). Part (4) follows by direct induction on $`n`$ .

To connect single-mode linear response to lattice energy transport across depth shells, consider an $`(M + 1)`$-layer horosphere-plus-bulk beam field $`\varphi(x, D)`$ over lateral sites $`x \in \{1, \dots, N\}`$ and discrete depth shells $`D \in \{0, \dots, M\}`$, equipped with symmetric per-layer lateral hopping kernels $`A_D(x, y) = A_D(y, x)`$, internal vertical fluxes $`j_{\mathrm{vert}}(D, x)`$, deep-sink export $`j_{\mathrm{sink}}(x)`$ at depth $`M`$, and radial column sum $`\Phi_{\mathrm{beam}}(x) = \sum_{D=0}^M \varphi(x, D)`$. One discrete update evolves $`\varphi`$ via

$

\varphi'(x, D) \;=\; \varphi(x, D) + \Delta t \left(\sum_{y=1}^{N} A_D(x, y)\bigl(\varphi(y, D) - \varphi(x, D)\bigr) + j_{\mathrm{rad}}(x, D)\right),

$

where the radial flux divergence telescopes across depth shells:

$

j_{\mathrm{rad}}(x, D) \;=\; \mathbf{1}_{D>0} j_{\mathrm{vert}}(D-1, x) - \mathbf{1}_{D<M} j_{\mathrm{vert}}(D, x) - \mathbf{1}_{D=M} j_{\mathrm{sink}}(x).

$

**Theorem (Radial Beam Telescoping Conservation).** 

For every finite horosphere size $`N`$, depth $`M \ge 0`$, and symmetric hopping kernels $`A_D(x, y) = A_D(y, x)`$:

- Every single-layer lateral divergence vanishes identically,

$

\sum_{x, y=1}^{N} A_D(x, y)\bigl(f(y) - f(x)\bigr) \;=\; 0,

$

conserving total layer energy whenever $`j_{\mathrm{rad}}(x, D) = 0`$.
- Summing (referenced equation) over depth $`D = 0, \dots, M`$ telescopes every internal vertical flux identically at each lateral site $`x`$, leaving the exact global column-sum balance

$

\sum_{x=1}^{N} \Phi'_{\mathrm{beam}}(x) \;=\; \sum_{x=1}^{N} \Phi_{\mathrm{beam}}(x) - \Delta t \sum_{x=1}^{N} j_{\mathrm{sink}}(x).

$

**Proof.** 
Swapping indices $`x \leftrightarrow y`$ negates the lateral sum by symmetry of $`A_D`$, forcing it to zero. Summing $`j_{\mathrm{rad}}(x, D)`$ over depth cancels every internal vertical pair $`\pm j_{\mathrm{vert}}(k, x)`$ and leaves only $`-j_{\mathrm{sink}}(x)`$ at each site $`x`$, and summing over $`x`$ cancels every lateral term layer by layer .

### The Goldilocks Keeping Window

Preventing steady overheating requires bulk leakage above $`P_{\mathrm{in}} / \Delta E_{\max}`$, while keeping flat-space FDT deviations below tolerance $`\varepsilon \in (0, 1)`$ requires leakage below $`\varepsilon \Gamma_{\mathrm{int}} / (1 - \varepsilon)`$. Combining both bounds isolates a sharp two-sided window backed by exponential bulk dilution.

**Theorem (Goldilocks Coupling Window and Cusp Dominance).** 

Let $`P_{\mathrm{in}}, \Delta E_{\max}, \Gamma_{\mathrm{int}} > 0`$ and $`\varepsilon \in (0, 1)`$.

- The two-sided coupling interval

$

\left[\frac{P_{\mathrm{in}}}{\Delta E_{\max}},\;\; \frac{\varepsilon \Gamma_{\mathrm{int}}}{1 - \varepsilon}\right]

$

is nonempty if and only if

$

P_{\mathrm{in}}(1 - \varepsilon) \;\le\; \Delta E_{\max} \varepsilon \Gamma_{\mathrm{int}}.

$

Under strict inequality, the interval midpoint $`\Gamma_{\mathrm{mid}}`$ simultaneously prevents overheating ($`P_{\mathrm{in}}/\Gamma_{\mathrm{mid}} < \Delta E_{\max}`$) and enforces the FDT error ceiling $`\Gamma_{\mathrm{mid}} / (\Gamma_{\mathrm{int}} + \Gamma_{\mathrm{mid}}) < \varepsilon`$.
- At every depth $`D \ge 0`$ beneath a $`\{4,3,4\}`$ horosphere slice of $`\{3,4,3,4\}`$, the cusp-shell dock count satisfies $`N_D \ge 18^D`$ and strictly exceeds single-face lateral links for all $`D \ge 1`$.

**Proof.** 
Cross-multiplying the interval endpoints by $`\Delta E_{\max}(1 - \varepsilon) > 0`$ yields (referenced equation), placing the midpoint strictly inside both bounds whenever the inequality is strict. Part (2) bridges directly to the unconditional $`\{3,4,3,4\}`$ cusp-shell recurrence proved in Chapter (referenced section) .

Sweeping this window across all $`4{,}096`$ Bloch modes of a periodic three-dimensional $`\{4,3,4\}`$ horosphere ($`L = 16`$, $`m_h = 0.8`$, $`c_h = 1.0`$) coupled to branching $`\{3,4,3,4\}`$ bulk beams (cusp-shell counts $`N_D = (1, 18, 330, 6{,}034, \dots)`$ with band parameters $`\omega_c^2 = 7.2`$, $`J_{\mathrm{rad}} = 3.5`$) pinpoints the exact $`2.02\times`$ Goldilocks window at $`\gamma_{\mathrm{leak}} \in [2.637 \times 10^{-3},\; 5.325 \times 10^{-3}]`$ (Table (referenced section) and Figure (referenced section)) .

*Full Brillouin-zone FDT sweep across all $4{,*
096$ Bloch modes of the $`L = 16`$ three-dimensional $`\{4,3,4\}`$ horosphere coupled to branching $`\{3,4,3,4\}`$ bulk beams ($`\beta = 1.0`$, $`\Gamma_{\mathrm{int}} = 0.25`$, $`P_{\mathrm{in}} = 10^{-3}`$, $`\Delta E_{\max} = 1.0`$) .}

\setlength{\tabcolsep}{3.4pt}

lccccc@{}}

Bulk coupling $`\gamma_{\mathrm{leak}}`$ & Zone-avg.\ $`\bar{\Gamma}_{\mathrm{bulk}}`$ & Max-band qu.\ err. & Max-band cl.\ err. & Steady $`\Delta E^*`$ & Regime 

$`0`$ (closed $`3\mathrm{D}`$ box) & $`0`$ & $`0.00\%`$ & $`0.00\%`$ & $`\infty`$ ($`2.00`$ at $`T\{=\}2000`$) & Overheats 

$`1.0 \times 10^{-3}`$ & $`3.79 \times 10^{-4}`$ & $`0.11\%`$ & $`0.19\%`$ & $`2.637`$ & Over-ceiling 

$`3.0 \times 10^{-3}`$ & $`1.14 \times 10^{-3}`$ & $`0.32\%`$ & $`0.57\%`$ & $`0.879`$ & Goldilocks 

$`4.0 \times 10^{-3}`$ & $`1.52 \times 10^{-3}`$ & $`0.43\%`$ & $`0.75\%`$ & $`0.659`$ & Goldilocks 

$`5.0 \times 10^{-3}`$ & $`1.90 \times 10^{-3}`$ & $`0.54\%`$ & $`0.94\%`$ & $`0.527`$ & Goldilocks 

$`5.0 \times 10^{-2}`$ & $`1.90 \times 10^{-2}`$ & $`4.98\%`$ & $`8.66\%`$ & $`0.053`$ & FDT broken 

$`5.0 \times 10^{-1}`$ & $`1.90 \times 10^{-1}`$ & $`28.89\%`$ & $`48.68\%`$ & $`0.0053`$ & Strong-leak 

$`1.50`$ & $`5.69 \times 10^{-1}`$ & $`44.86\%`$ & $`74.00\%`$ & $`0.0018`$ & Strong-leak 

Three distinct time-domain benchmarks verify conservation, radial dilution, and causal linear response independently without conflating separate integrators . First, a three-dimensional $`L = 8`$ ($`512`$-site) periodic $`\{4,3,4\}`$ forward-Euler diffusion run tests closed column-sum conservation and open leakage balance directly. Second, a one-dimensional $`11`$-shell ($`D = 0, \dots, 10`$) forward-Euler energy-balance rate cascade tracks resonant keeping relaxation at $`\gamma_{\mathrm{leak}} = 0.004`$ ($`T = 2000`$) and divides shell-$`10`$ energy by the exact cusp-shell count $`N_{10} = 4.11 \times 10^{12}`$. Third, a separate one-dimensional $`64`$-site zero-temperature velocity-Verlet impulse-response simulation extracts $`\chi(t) \to \chi''(\omega)`$ directly against the analytic bulk self-energy:

$

\begin{array}{ll}
3\mathrm{D}\; L{=}8\text{ Euler:} & 2.27 \times 10^{-13} \text{ (closed drift)},\;\; 3.55 \times 10^{-15} \text{ (open err.)}, 

1\mathrm{D}\; 11\text{-shell Euler:} & E_{\mathrm{Euler}} = 0.538 \text{ vs.\ } 0.553 \text{ analytic (closed } 2.000\text{)}, 

\text{Shell } D{=}10 \text{ density:} & 5.25 \times 10^{-16} \text{ vs.\ } 2.16 \times 10^{-3} \text{ flat } (4.11 \times 10^{12}\times), 

1\mathrm{D}\; 64\text{-site Verlet:} & 0.93% \text{ analytic }\chi''(\omega)\text{ match},\;\; \omega\chi''(\omega) > 0.
\end{array}

$

In the one-dimensional Euler cascade, the resonant mode settles $`3.72\times`$ below the closed box (its single-mode steady value $`0.553`$ differs from the Brillouin-zone average $`\Delta E^* = 0.659`$ in Table (referenced section)), while the independent zero-temperature Verlet impulse check confirms strict causal dissipation positivity.

*Husk linear response and hyperbolic radial dilution . (a) Inside the $`2.02\times`$ Goldilocks window, max-band quantum and classical FDT errors stay below $`1\%`$ while steady excess energy stays below $\Delta E_{\max*
 = 1.0$; vertical coordinate $`0`$ marks both the $`1\%`$ FDT error line and $`\Delta E^* = 1`$. (b) Exponential $`\{3,4,3,4\}`$ cusp-shell growth suppresses bulk energy density per dock at depth $`D = 10`$ by $`4.11 \times 10^{12}\times`$ relative to a flat bulk beam.}

### Bridge to Gauge Freezing

One final statistical-mechanics obstruction sits directly on the border between thermodynamics and Part VII's non-Abelian lattice gauge theory. Because the exact cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ hosts discrete unitary matrices without floating-point rounding (including the full crystal-like chain $`\Delta(27) \subset \Sigma(108) \subset \Sigma(216) \subset \Sigma(648)`$ inside $`\mathrm{SU}(3, \mathbb{Z}[\zeta_9][1/6])`$ alongside $`Q_8 \subset 2T`$ inside $`\mathrm{SU}(2, \mathbb{Z}[\zeta_9][1/6])`$), it is tempting to build lattice Yang-Mills link registers exclusively from finite subgroups .

Boltzmann weights on any finite subgroup $`G \subset \mathrm{SU}(N_c)`$, however, suffer a strictly positive minimal non-identity plaquette trace gap $`\Delta_G > 0`$. Once the inverse Wilson coupling $`\beta`$ climbs past $`O(1/\Delta_G)`$, Peierls suppression locks every plaquette onto the identity long before weak-coupling continuum scaling can open. Chapter (referenced section) proves this universal freezing bound in full (Theorem (referenced section) and Table (referenced section)), confirming that all nine finite subgroups freeze tightly inside $`\beta_f \Delta_G \in [0.77, 1.27]`$ on four-dimensional $`D_4`$ triangular plaquettes and demonstrating how dense Ramanujan quaternion generators break past the wall.

> **Scope (Thermodynamic Scope and Open Boundaries):** 
All geometric floors, Bethe-Peierls double-transition bounds, linear-response FDT ratios, radial column-sum identities, Goldilocks inequalities, and Peierls trace-gap bounds in this chapter are machine-checked in Lean 4.35.0 and backed by deterministic numerical suites in the companion archive . Three numerical and algebraic defects caught by an independent audit are corrected here. First, finite-difference loopy belief-propagation perturbation sweeps (which generated spinodal artifacts exceeding $`|\partial B_R|`$) were replaced with exact $`2`$-core non-backtracking Hashimoto spectral radii and analytical Neumann linearization, eliminating all runaway artifacts and tracking flat $`D_4`$ spinodals monotonically down from $`0.0477`$ toward $`0.0435`$. Second, the three-dimensional forward-Euler diffusion run, one-dimensional $`11`$-shell rate cascade, and one-dimensional $`64`$-site velocity-Verlet impulse check are reported as three separate integrations. Third, $`\mathbb{Z}[\zeta_9][1/6]`$ containment was audited explicitly to confirm that $`\Sigma(108)`$, $`\Sigma(216)`$, and $`\Sigma(648)`$ all reside inside $`\mathrm{SU}(3, \mathbb{Z}[\zeta_9][1/6])`$. Four mathematical problems remain open: computing exact infinite-volume critical thresholds $`\beta_u`$ and $`\beta_f`$ on loopy $`\{3,4,3,4\}`$ beyond Bethe bounds and finite-ball spinodals, establishing nonlinear many-body thermalization on $`\{3,4,3,4\}`$, deriving continuum curved-spacetime KMS equilibrium beyond linear response, and proving four-dimensional $`\mathrm{SU}(3)`$ asymptotic-freedom scaling under finite-word dense generator truncations.

With the fixed-clock Lorentz obstruction, non-amenable equilibrium splitting, husk linear response, and finite-subgroup gauge freezing established, the path into full non-Abelian lattice dynamics is direct. Any viable four-dimensional gauge sector on $`D_4`$ must move beyond finite subgroups to continuous or dense gauge fields. Part VII constructs that four-dimensional $`D_4`$ lattice gauge theory directly, proving zero-straddling Osterwalder-Schrader reflection positivity, pure-interval strong-coupling mass gaps, discrete electromagnetism, and five machine-checked pillars of algebraic quantum field theory.

---

# Part: Lattice Gauge Theory

Part VI exposed two structural facts about discrete dynamics on the hyperbolic honeycomb $`\{3,4,3,4\}`$ and its local four-dimensional $`D_4`$ root geometry. Exact four-dimensional $`W(F_4)`$ symmetry cancels leading quadratic and quartic rotational artifacts down to $`O(a^4)`$, yet a non-amenable bulk forces boundary-dominated equilibrium and finite gauge subgroups freeze sharply once triangular plaquette actions exceed their minimal trace gap. Turning those static symmetry bounds into constructive four-dimensional gauge theory requires three independent advances: a positive-definite physical state space at every coupling, rigorous control of non-Abelian correlation decay without floating-point shortcuts, and an auditable algebraic backbone for continuum field-theory identities.

Chapter (referenced section) establishes finite-volume $`N`$-point Osterwalder-Schrader reflection positivity on $`D_4`$ across all real couplings, certifies pure outward-rounded interval strong-coupling mass gaps for $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ through coupled higher-block stars, verifies zero-background two-step linearized Balaban blocking on $`D_4`$, and isolates the exact conditional hypotheses separating lattice bounds from the open continuum mass-gap problem. Chapter (referenced section) explains why finite gauge subgroups freeze on triangular plaquettes while dense Ramanujan generators stay unfrozen, maps sign-problem obstructions in quantum-link models, and completes discrete electromagnetism from octahedral Gauss laws to quantized Hall plateaus. Chapter (referenced section) then machine-checks five central algebraic pillars of relativistic quantum field theory in Lean 4, drawing a sharp line between certified finite-dimensional identities and open infinite-volume reconstruction.

---

## Yang-Mills Mass Gaps

Four-dimensional $`D_4`$ symmetry eliminates leading $`O(a^2)`$ rotational distortion from lattice wave equations and finite-order loop diagrams, yet rotational smoothness alone never builds a quantum gauge theory. Putting non-Abelian gauge links onto the triangular plaquettes of $`D_4`$ raises two sharper non-perturbative questions immediately . First, does a triangular-plaquette Euclidean Gibbs measure satisfy Osterwalder-Schrader reflection positivity so that it reconstructs a positive-definite physical Hilbert space at every coupling, or do slanted triangles leak negative-norm states across the reflection hyperplane? Second, can strong-coupling clustering and weak-coupling blocking be certified with zero floating-point shortcuts and zero uncontrolled truncations, while separating what is actually proved from the open continuum mass-gap problem?

Every result in this chapter answers those questions constructively on four-dimensional $`D_4`$ . Geometric zero-straddling across a site hyperplane yields unconditional finite-volume $`N`$-point reflection positivity for all real couplings. Pure outward-rounded IEEE-754 interval arithmetic removes every floating-point anchor from higher-block $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Dobrushin mass-gap bounds. Zero-background two-step linearized Balaban blocking establishes exact gauge intertwining and Schur-complement coercivity on the $`24`$-cell, while conditional reconstruction theorems and continuous-flow stall diagnostics mark the exact unbridged crossover separating fixed-spacing lattice bounds from four-dimensional continuum Yang-Mills theory .

> **Intuition (Mirrors Without Crossing Loops and Stars That Damp Noise):** To turn a four-dimensional statistical weight into quantum mechanics, a flat mirror hyperplane must divide every elementary force loop cleanly into one side or the other. If even one loop bridges strictly across the mirror, positive weights can produce negative state probabilities. On $`D_4`$, every nearest-neighbor step moves by at most one unit across the mirror, so no equilateral triangle can ever bridge it. Once positive probabilities are secured, bundling nearby gauge links into overlapping stars traps local noise at strong coupling so correlations decay exponentially with distance, while fixing a spanning tree at weak coupling eliminates flat gauge directions so coarse-graining preserves stiffness across two length scales.

### Zero-Straddling Positivity

Reconstructing a positive-definite quantum state space from Euclidean lattice gauge theory hinges on a single geometric property of the lattice action. If no elementary plaquette connects a vertex strictly above the mirror plane to a vertex strictly below it, conditioning on links inside the mirror plane decouples the upper and lower half-spaces completely .

Every site $`x = (x_0, x_1, x_2, x_3) \in D_4`$ satisfies the integer parity rule $`x_0 + x_1 + x_2 + x_3 \equiv 0 \pmod{2}`$. Every nearest-neighbor root edge $`(x, y)`$ has squared Euclidean length two, and the site-hyperplane mirror $`\theta`$ negates the Euclidean time coordinate:

$

\|x - y\|^2 = \sum_{\mu=0}^{3} (x_\mu - y_\mu)^2 = 2,
 
\theta(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3).

$

Because the remaining three squared coordinate differences are nonnegative integers, $`(x_0 - y_0)^2 \le 2`$ forces $`|x_0 - y_0| \le 1`$ on every edge. No nearest-neighbor link can jump from $`x_0 \ge 1`$ to $`x_0 \le -1`$, and because all three sides of an equilateral $`D_4`$ triangle $`(u, v, w)`$ have squared length two, no triangular plaquette can contain vertices on opposite sides of $`x_0 = 0`$.

**Theorem (Zero-Straddling $`D_4`$ Geometry).** 

Under the site-hyperplane reflection $`\theta`$ in (referenced equation) on $`D_4`$ :

- The map $`\theta`$ is an exact involution and Euclidean isometry preserving coordinate-sum parity, root edges, and equilateral triangles.
- Every root edge $`(x, y)`$ obeys $`-1 \le x_0 - y_0 \le 1`$, so every equilateral triangle lies wholly in $`x_0 \ge 0`$ or wholly in $`x_0 \le 0`$.
- All equilateral triangles partition into three disjoint sets (strictly upper, mirror-plane, strictly lower) with zero straddling triangles, where $`\theta`$ swaps strictly upper with strictly lower and fixes mirror-plane triangles.
- The $`96`$ undirected triangles incident to the origin split identically as $`36`$ strictly upper, $`24`$ mirror-plane, $`36`$ strictly lower, and $`0`$ straddling.

**Proof.** 
Direct evaluation of (referenced equation) proves $`\theta^2 = \mathrm{id}`$, parity preservation, and Euclidean isometry. Nonnegativity of $`(x_j - y_j)^2`$ for $`j \in \{1, 2, 3\}`$ bounds $`|x_0 - y_0| \le 1`$, forbidding $`u_0 > 0`$ and $`v_0 < 0`$ inside any triangle. Exhaustive enumeration over all ordered root pairs $`(r_1, r_2)`$ with $`r_1 \cdot r_2 = 1`$ certifies the $`(36, 24, 36, 0)`$ origin-incident split.

Independent enumeration on the reflection-symmetric box $`[-2, 2]^4 \cap D_4`$ confirms this partition globally across $`313`$ sites and $`5{,}120`$ equilateral triangles ($`2{,}432`$ upper, $`256`$ mirror-plane, $`2{,}432`$ lower, and $`0`$ straddling). Figure (referenced section) contrasts the zero-straddling geometry of genuine equilateral $`D_4`$ triangles against the immediate violation triggered when a non-root link of squared length four crosses the mirror plane.

\resizebox{\textwidth}{!}{

}

*Geometric mechanism of $`D_4`$ site-hyperplane reflection positivity. (a) Unfolded isometric view of the two equilateral $`D_4`$ triangles $`(0,0,0,0)`$-$`(0,1,1,0)`$-$`(\pm 1,1,0,0)`$ sharing the mirror edge $`S_0`$ on $`x_0 = 0`$: every solid root edge carries exact length $\sqrt{2*
$ ($`|\Delta x_0| \le 1`$) and never crosses the mirror, whereas the dashed non-root link $`(2,0,0,0)`$ of squared length $`4`$ creates a straddling triangle. (b) Adding a reflection-symmetric straddling antiferromagnetic coupling $`S_{\mathrm{cross}} = \gamma \sigma(u_+)\sigma(u_-)`$ produces $`\langle(\Theta F)\cdot F\rangle_{\mathrm{cross}} = -\tanh\gamma < 0`$ for every $`\gamma > 0`$.}

On any reflection-symmetric finite box $`\Lambda = \Lambda_+ \cup \Lambda_0 \cup \theta(\Lambda_+)`$ in $`D_4`$, Theorem (referenced section) guarantees that no Wilson plaquette couples link variables strictly in $`x_0 > 0`$ directly to links strictly in $`x_0 < 0`$. Writing $`u_- = \theta(U_-)`$ for the reflected lower-half link variables, the Wilson action splits identically for every real coupling $`\beta \in \mathbb{R}`$ as

$

S(u_+, u_0, u_-) = \beta\bigl(S_+(u_+, u_0) + S_+(u_-, u_0) + S_0(u_0)\bigr).

$

For any complex observable $`F(u_+, u_0)`$ supported in $`x_0 \ge 0`$, the anti-linear Osterwalder-Schrader reflection acts by $`(\Theta F)(u_+, u_0, u_-) = \overline{F(u_-, u_0)}`$. Given nonnegative invariant reference weights $`\mu_+(u_+)`$ and $`\mu_0(u_0)`$ on finite link-configuration or quadrature spaces, each strictly positive at some point, defining the conditioned half-space amplitude

$

A_F(u_0) = \sum_{u_+} \mu_+(u_+)  e^{-\beta S_+(u_+, u_0)}  F(u_+, u_0)

$

turns every $`N`$-point expectation into a manifest sum of squared moduli.

**Theorem (Finite-Volume $`N`$-Point OS Positivity and Converse).** 

Under the hypotheses of (referenced equation)-(referenced equation) for every $`\beta \in \mathbb{R}`$ :

- The partition function satisfies $`Z_{\Lambda,\beta} = \sum_{u_0} \mu_0(u_0) e^{-\beta S_0(u_0)} \bigl(\sum_{u_+} \mu_+(u_+) e^{-\beta S_+(u_+, u_0)}\bigr)^2 > 0`$, and every $`N`$-point product observable $`F_N = O_1 \cdots O_N`$ supported in $`x_0 \ge 0`$ obeys exact squared-modulus factorization

$

Z_{\Lambda,\beta} \langle(\Theta F_N)\cdot F_N\rangle_{\Lambda,\beta}
= \sum_{u_0} \mu_0(u_0)  e^{-\beta S_0(u_0)}  |A_{F_N}(u_0)|^2 \ge 0,

$

with zero imaginary part.
- For any finite family $`\{F_1, \dots, F_M\}`$ supported in $`x_0 \ge 0`$, the normalized $`M \times M`$ OS Gram matrix $`K_{ij} = \langle(\Theta F_i)\cdot F_j\rangle_{\Lambda,\beta}`$ is Hermitian positive semidefinite, satisfies exact complex Cauchy-Schwarz $`|\langle f, g\rangle_K|^2 \le \operatorname{\mathrm{Re}}\langle f, f\rangle_K \operatorname{\mathrm{Re}}\langle g, g\rangle_K`$, and descends modulo its null space $`\mathcal{N}_K = \{f : \langle f, f\rangle_K = 0\}`$ to a strictly positive-definite physical Hilbert quotient $`V/\mathcal{N}_K`$.
- Conversely, adjoining the non-root $`\Delta x_0 = 2`$ link $`(2,0,0,0)`$ creates a straddling triangle across $`x_0 = 0`$, and a reflection-symmetric straddling coupling $`S_{\mathrm{cross}} = \gamma \sigma(u_+)\sigma(u_-)`$ ($`\sigma \in \{\pm 1\}`$) gives $`Z(\gamma) = 2(e^{-\gamma} + e^\gamma) > 0`$ yet strictly negative expectation $`\langle(\Theta F)\cdot F\rangle_{\mathrm{cross}} = -\tanh\gamma < 0`$ for all $`\gamma > 0`$.

**Proof.** 
Splitting $`e^{-S}`$ by (referenced equation) decouples $`u_+`$ and $`u_-`$ at fixed $`u_0`$, giving $`Z_{\Lambda,\beta} > 0`$ at $`F \equiv 1`$ and (referenced equation) for arbitrary $`F_N`$. Applying (referenced equation) to $`G = \sum_i c_i F_i`$ yields $`c^* K c \ge 0`$, Cauchy-Schwarz, and positive definiteness of $`V/\mathcal{N}_K`$. Summing $`(u_+, u_-) \in \{\pm 1\}^2`$ directly evaluates the straddling countermodel.

Because reflection positivity holds for every real coupling without link-splitting tricks, every finite-volume $`D_4`$ gauge ensemble sits inside a bona fide positive-definite physical state space. Direct numerical audits on complex matrix ensembles in $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ across couplings spanning negative, zero, strong, and weak regimes confirm that all ten $`4 \times 4`$ multi-point Gram matrices ($`1`$-point through $`4`$-point observables) are Hermitian positive semidefinite to machine precision (factorization residual $`\le 1.60 \times 10^{-14}`$, Hermiticity residual $`\le 6.68 \times 10^{-16}`$). Unclamped non-Abelian evaluations register strictly positive minimum Gram eigenvalues of $`3.738 \times 10^{-3}`$ for $`\mathrm{SU}(2)`$ and $`3.635 \times 10^{-3}`$ for $`\mathrm{SU}(3)`$.

### Witten Spectral Control

Securing a positive-definite state space does not yet establish a mass gap above the vacuum. Proving exponential correlation decay through block Dobrushin uniqueness requires a rigorous lower bound on the spectral gap of every conditional single-link and hub Gibbs distribution on compact Lie groups, and those bounds must survive without hidden floating-point error or omitted quadratic terms .

For a smooth potential $`V`$ on a compact Lie group $`G`$ with normalized Haar measure $`d\mu_0`$, the unitary Doob map $`u = Z_V^{1/2} e^{V/2} f`$ transforms the weighted diffusion generator on $`L^2(d\mu_V)`$ ($`d\mu_V = Z_V^{-1} e^{-V} d\mu_0`$) into the unweighted $`L^2(\mu_0)`$ Witten-Schr\"odinger operator :

$

H_V = -\Delta + W_V,
 
W_V = \frac{1}{4}|\nabla V|^2 - \frac{1}{2}\Delta V.

$

Under any $`C^2`$ potential shift $`V \mapsto V + \delta V`$, expanding $`|\nabla(V + \delta V)|^2`$ generates an exact quadratic perturbation term alongside the linear cross and Laplacian shifts:

$

W_{V + \delta V} - W_V = -\frac{1}{2}\Delta(\delta V) + \frac{1}{2}\langle\nabla V, \nabla\delta V\rangle + \frac{1}{4}|\nabla\delta V|^2.

$

Dropping the quadratic gradient piece $`\frac{1}{4}|\nabla\delta V|^2`$ invalidates Weyl eigenvalue perturbation at finite coupling. On the circle $`S^1`$ with $`V \equiv 0`$ and $`\delta V(\theta) = c\cos\theta`$, $`\delta V''(\pi/2) = 0`$ while $`W_{\delta V}(\pi/2) = \frac{1}{4}c^2 > 0`$. Exact $`41`$-mode Fourier diagonalization demonstrates that at $`c = 4`$, the true spectral shift $`|\lambda_1 - 1| = 2.3342`$ already exceeds the naive linear estimate $`c/2 = 2.0000`$, while remaining strictly inside the exact quadratic Weyl envelope $`\frac{1}{2}c + \frac{1}{4}c^2`$ and above the Holley-Stroock oscillation floor $`e^{-\operatorname{osc}(\delta V)}`$ .

Inside a finite Peter-Weyl basis with Gram matrix $`G`$, certifying $`\lambda_1(H_V) \ge \mu`$ without trusting floating-point eigenvectors or backward-error residuals rests on two purely algebraic matrix certificates .

**Theorem (Hermitian Cholesky and Rank-One Deflation Soundness).** 

Let $`A, G \in \mathbb{C}^{n \times n}`$ be Hermitian, $`v \in \mathbb{C}^n`$ arbitrary, and $`c, \mu \in \mathbb{R}`$ .

- If $`A = L L^*`$ for lower-triangular $`L`$ with real strictly positive diagonal pivots $`L_{ii} > 0`$, then $`A`$ is strictly positive definite ($`\operatorname{\mathrm{Re}}(x^* A x) > 0`$ for all $`x \ne 0`$).
- If the rank-one deflated matrix $`M_{\mathrm{def}} = A - \mu G + c v v^*`$ is strictly positive definite, then every nonzero $`x \in \mathbb{C}^n`$ orthogonal to $`v`$ ($`v^* x = 0`$) obeys $`\mu\operatorname{\mathrm{Re}}(x^* G x) < \operatorname{\mathrm{Re}}(x^* A x)`$, regardless of how the untrusted witness vector $`v`$ was computed.

**Proof.** 
Setting $`y = L^* x`$ yields $`x^* A x = \sum_k |y_k|^2 \ge 0`$. Vanishing forces $`y = 0`$, and backward induction using $`L_{kk} > 0`$ forces $`x = 0`$. For any $`x \ne 0`$ with $`v^* x = 0`$, $`0 < \operatorname{\mathrm{Re}}(x^* M_{\mathrm{def}} x) = \operatorname{\mathrm{Re}}(x^* A x) - \mu\operatorname{\mathrm{Re}}(x^* G x)`$.

Theorem (referenced section) lets the entire $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ spectral-gap pipeline execute in $`100\%`$ pure outward-rounded IEEE-754 interval arithmetic ($`[\mathrm{lo}, \mathrm{hi}]`$) with zero floating-point-anchored steps . On $`\mathrm{SU}(2) \cong S^3`$ equipped with the chordal $`\mathbb{R}^4`$ metric $`d(u, v) = \Vert u - v\Vert _{\mathbb{R}^4}`$, pure-interval Cholesky across $`2{,}560`$ subintervals of $`\kappa \in [0, 1.25]`$ certifies $`\lambda_1 \ge 2.999`$ with minimum interval pivot lower bound $`6.338 \times 10^{-4} > 0`$. On $`\mathrm{SU}(3)`$, exact dyadic basis polynomials assemble the $`K = 2`$ Peter-Weyl subspace ($`\dim = 155`$) via pure-interval Weingarten integrals and Bars-Green determinants  while keeping every nonzero sparse operator entry with zero magnitude truncation. Gershgorin enclosure confirms the Loewner Gram bound

$

1 - 5 \times 10^{-13} \le \lambda_{\min}(G^{-1})_{\mathrm{lo}} \le \|G\|_{\mathrm{ub}} \le 1,
 
M^* G^{-1} M \succeq \lambda_{\min}(G^{-1})_{\mathrm{lo}}  M^* M,

$

and evaluating three-variable Schur polynomials through the nonnegative $`U(3) \to U(2) \times U(1)`$ Gelfand-Tsetlin branching recurrence eliminates Jacobi-Trudi subtraction cancellation, holding relative interval widths below $`10^{-11}`$ across every Hermitian Cholesky pass.

### Higher-Block Contraction

With local conditional spectral gaps certified in pure interval arithmetic, the remaining strong-coupling bottleneck is purely combinatorial: how many neighboring links pull on a single gauge variable, and how sharply can multi-link block integration damp that influence? Choosing the right block geometry on $`D_4`$ widens the certified mass-gap window directly without discarding any inter-arm coupling .

Every nearest-neighbor edge of $`D_4`$ participates in $`8`$ equilateral triangles and shares a plaquette with $`16`$ neighboring links ($`32`$ unoriented triangles per site). Fixing one-dimensional axial gauge along $`F = (0, 0, 1, 1)`$ freezes all links parallel to $`\pm F`$ to the identity and partitions the remaining active directions into three orthogonal $`U`$-classes ($`r \cdot F = 0`$) and eight tilted $`R`$-classes ($`|r \cdot F| = 1`$). That exact gauge choice cuts the leading single-link Perron valence strictly along the chain 

$

16 \;>\; 4 + 4\sqrt{7} \approx 14.583 \;>\; 12 \;>\; \frac{7 + \sqrt{209}}{2} \approx 10.728,

$

moving from unfixed single links ($`16`$) to axial-fixed single links ($`4 + 4\sqrt{7}`$), five-link diamonds ($`12`$), and nine-link independent four-triangle stars $`B_9`$ ($`10.728`$), well above the $`24`$-cell single-link Bakry-\'Emery benchmark $`\beta_{\mathrm{BE}} = 1/(4\sqrt{7}) \approx 0.0945`$ .

Integrating only four arms in $`B_9`$ still leaves direct $`O(\beta)`$ hub externals. Enlarging the $`U`$-class block to the seventeen-link star $`B_{17}(U)`$ wraps the hub $`e_0`$ in all eight opposite apices of its triangles (forming a three-cube $`Q_3`$ with $`16`$ $`R`$-spokes, $`4`$ frozen $`F`$ edges, and $`8`$ active $`U`$ cube edges), reducing direct hub externals to zero and yielding $`(80 U, 64 R)`$ spoke externals with exact coupled amplification

$

\mathcal{A}_{16}(c) = \frac{1 - c}{1 - 4c},
 
\mathcal{A}_{16}(c) - \frac{1}{1 - 3c} = \frac{3c^2}{(1 - 3c)(1 - 4c)} > 0.

$

Every spoke retains internal degree $`4`$ ($`1`$ arm partner plus $`3`$ cube neighbors), so (referenced equation) strictly exceeds the invalid $`3`$-regular cube heuristic $`(1 - 3c)^{-1}`$ while interpolating the hub coupling with zero Migdal-Kadanoff truncation. In the standalone pure-interval $`\mathrm{SU}(3)`$ $`B_{17} + B_9`$ audit ($`128{,}726`$ spoke boxes, $`373`$ hub boxes, and $`2{,}141{,}040`$ passed Hermitian Cholesky factorizations), this lifts the certified ceiling from $`B_9`$'s $`\beta_D = 0.589`$ to $`\beta_D = 0.601`$ (Table (referenced section)), with first failure at $`\beta = 0.602`$.

Leaving the $`R`$-class row on single-link $`B_9`$ ($`12`$ direct $`O(\beta)`$ externals) still saturated Row $`1`$ of Weitz's $`2 \times 2`$ contraction matrix $`C`$ at $`\mathrm{SU}(2)`$ $`\beta = 0.317`$ and $`\mathrm{SU}(3)`$ $`\beta = 0.601`$. Exhaustive verification over the $`24`$ $`D_4`$ roots constructs two higher-block geometries with zero truncation :

- The **coupled $`13`$-link star $`S_{13}(R)`$** (identical across all $`8`$ $`R`$-directions) surrounds an $`R`$-hub $`r_0`$ with $`6`$ two-link arms ($`6`$ $`U`$-arms and $`6`$ $`R`$-arms) joined in a $`2`$-regular bipartite $`C_6`$ inter-arm cycle with zero internal frozen triangles. Hub externals drop from $`12`$ to $`(0 U, 2 R)`$, leaving $`(18 U, 114 R)`$ arm externals and exact $`12 \times 12`$ amplification $`(1 - c)/(1 - 3c)`$ (strictly exceeding $`(1 - 2c)^{-1}`$ by $`2c^2/((1 - 2c)(1 - 3c))`$).
- The **cube-completed $`25`$-link star $`B_{25}(U)`$** (identical across all $`3`$ $`U`$-directions) adjoins the $`8`$ active $`U`$ cube edges to $`B_{17}(U)`$, dropping direct spoke $`U`$-externals from $`80`$ to $`48`$ while adding $`(0 U, 96 R)`$ three-hop externals eliminated rigorously by $`W_1`$ data processing, with exact $`24 \times 24`$ amplification $`(1 - c)/(1 - 4c - 8c^2)`$.

Assembling the outward-rounded block influences into Weitz's $`2 \times 2`$ contraction bound $`C w \le \rho_{\mathrm{hi}} w`$ yields lattice mass gap $`m_D = -\frac{1}{2}\ln\rho_{\mathrm{hi}} > 0`$ and geometric decay $`\sum_j (C^n)_{ij} w_j \le e^{-2 n m_D} w_i`$ . Table (referenced section) records the complete post-upgrade pure-interval ladder for both $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$.

*Zero-truncation pure outward-rounded IEEE-754 interval Dobrushin mass-gap ladder on four-dimensional $`D_4`$ . Every $`\mathrm{SU}(2)`$ bound uses the chordal $\mathbb{R*
^4$ metric and $`2{,}560`$-bin $`S^3`$ Cholesky, and every $`\mathrm{SU}(3)`$ bound uses zero-drop $`K = 2`$ Peter-Weyl assembly and pure-interval Hermitian Cholesky (aggregate $`2{,}233{,}961`$ passes in the higher-block sweep, zero floating-point anchors).}

\setlength{\tabcolsep}{3.8pt}

llccccc@{}}

Group & Block Pairing & Certified $`\beta_D`$ & Bound $`c_{\mathrm{hi}}`$ & $`\rho_{\mathrm{hi}}`$ & $`m_D`$ Lower & First Fail ($`\rho_{\mathrm{hi}}`$) 

$`\mathrm{SU}(2)`$ & $`24`$-cell Bakry-\'Emery & $`0.0945`$ & $`0.02363`$ & $`< 1`$ & $`> 0`$ & - 

$`\mathrm{SU}(2)`$ & $`B_9`$ four-triangle star & $`0.311`$ & $`0.07775`$ & $`0.999+`$ & $`> 0`$ & $`0.312`$ 

$`\mathrm{SU}(2)`$ & $`B_{17}(U) + B_9(R)`$ & $`0.317`$ & $`0.07925`$ & $`0.998992`$ & $`5.04 \times 10^{-4}`$ & $`0.318`$ 

$`\mathrm{SU}(2)`$ & $`B_{25}(U) + S_{13}(R)`$ & $`0.323`$ & $`0.08075`$ & $`0.989846`$ & $`5.103 \times 10^{-3}`$ & $`0.324`$ ($`1.001590`$) 

$`\mathrm{SU}(2)`$ & $`B_{17}(U) + S_{13}(R)`$ & $`\mathbf{0.325}`$ & $`0.08125`$ & $`0.995558`$ & $`2.226 \times 10^{-3}`$ & $`0.326`$ ($`1.007122`$) 

$`\mathrm{SU}(3)`$ & $`B_9`$ four-triangle star & $`0.589`$ & $`0.07443`$ & $`0.966044`$ & $`1.727 \times 10^{-2}`$ & $`0.590`$ 

$`\mathrm{SU}(3)`$ & $`B_{17}(U) + B_9(R)`$ & $`0.601`$ & $`0.07621`$ & $`0.995359`$ & $`2.326 \times 10^{-3}`$ & $`0.602`$ ($`1.001835`$) 

$`\mathrm{SU}(3)`$ & $`B_{25}(U) + S_{13}(R)`$ & $`0.606`$ & $`0.07702`$ & $`0.998242`$ & $`8.798 \times 10^{-4}`$ & $`0.607`$ ($`1.007639`$) 

$`\mathrm{SU}(3)`$ & $`B_{17}(U) + S_{13}(R)`$ & $`\mathbf{0.607}`$ & $`0.07716`$ & $`0.992964`$ & $`3.530 \times 10^{-3}`$ & $`0.608`$ ($`1.001478`$) 

Comparing $`B_{17}(U) + S_{13}(R)`$ directly against $`B_{25}(U) + S_{13}(R)`$ exposes an exact combinatorial trade-off on $`D_4`$: replacing $`B_9`$ on Row $`1`$ by $`S_{13}(R)`$ lifts both pairings strictly past the prior $`B_{17}`$ ceilings, yet closing the $`8`$ cube edges in $`B_{25}`$ shifts $`32`$ $`U`$-externals into $`96`$ three-hop $`R`$-externals and raises internal amplification, so $`B_{17}(U) + S_{13}(R)`$ leads by $`+0.002`$ in $`\mathrm{SU}(2)`$ ($`\beta_D = 0.325`$) and $`+0.001`$ in $`\mathrm{SU}(3)`$ ($`\beta_D = 0.607`$). Both ceilings cross unity cleanly one grid step higher ($`0.326`$ and $`0.608`$). As a sharp negative control, Abelian four-dimensional $`U(1)`$ at $`\beta = 0.325`$ has exact single-link sensitivity $`c = \beta/2 = 0.1625`$, producing single-link $`\rho = 2.3697 > 1`$ and $`S_{13}`$ lower bound $`2c + 114c^2/(1 - 3c) = 6.1988 > 1`$. Positive group-manifold curvature in $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ is therefore structurally required for the strong-coupling contraction window. Figure (referenced section) displays the full coupling axis for both gauge groups.

\resizebox{\textwidth}{!}{

}

*Coupling phase axis for $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Wilson lattice gauge theory on four-dimensional $`D_4`$. Finite-volume reflection positivity holds for every real coupling, pure-interval coupled-star contraction certifies $`m_D > 0`$ up to $`\beta_D = 0.325`$ ($`\mathrm{SU}(2)`$) and $`\beta_D = 0.607`$ ($`\mathrm{SU}(3)`$), linearized zero-background Balaban coercivity operates in the ultraviolet, and the shaded central crossover windows remain open.*

### Linearized Balaban Blocking

At weak coupling ($`\beta \gg 1`$), gauge fields fluctuate tightly around pure-gauge configurations and constructive control passes from strong-coupling clusters to multiscale block-spin renormalization . Every result in this section is strictly scoped to the zero-background ($`A_{\mathrm{bg}} = 0`$) free Abelian linearized Maxwell quadratic Hessian on $`D_4`$ and the isolated $`24`$-cell. Extending multi-scale coercivity to non-Abelian non-zero backgrounds ($`A_{\mathrm{bg}} \ne 0`$) and all-scale large-field clusters remains open.

Around one site of $`D_4`$, the $`24`$ nearest neighbors form a regular $`24`$-cell $`C_{24}`$ with $`96`$ edges and $`96`$ equilateral triangular faces whose boundary is a topological three-sphere ($`H_1(S^3, \mathbb{Z}) = 0`$). Fixing a $`23`$-edge rooted breadth-first spanning tree removes every redundant gauge degree of freedom without creating homological zero modes, leaving $`73`$ independent physical link variables $`x \in \mathbb{R}^{73}`$ and oriented triangular-face coboundary matrix $`B_{\mathrm{phys}} \in \{-1, 0, +1\}^{96 \times 73}`$. Greedy triangular-face peeling constructs a sparse integer left-inverse $`W \in \{-1, 0, +1\}^{73 \times 96}`$ satisfying $`W B_{\mathrm{phys}} = I_{73}`$ with $`\Vert W\Vert _F^2 = 264`$, proving algebraically by Cauchy-Schwarz that the $`24`$-cell Hessian $`H_{24c} = B_{\mathrm{phys}}^\top B_{\mathrm{phys}}`$ obeys the universal coercivity floor

$

x^\top H_{24c} x = \|B_{\mathrm{phys}} x\|_2^2 \ge \frac{1}{264}  \|x\|_2^2
  (\forall x \in \mathbb{R}^{73}).

$

Passing from fine to coarse scales under Balaban Gaussian block-spin averaging with operators $`Q_1 : W_0 \to W_1`$ ($`\Vert Q_1 v\Vert ^2 \le \sigma_1^2 \Vert v\Vert ^2`$), $`Q_2 : W_1 \to W_2`$ ($`\Vert Q_2 u\Vert ^2 \le \sigma_2^2 \Vert u\Vert ^2`$), and stiffnesses $`\gamma_1, \gamma_2 > 0`$ preserves coercivity through an exact harmonic-resistance law.

**Theorem (Zero-Background Two-Step $`D_4`$ Balaban Coercivity).** 

For the zero-background ($`A_{\mathrm{bg}} = 0`$) linearized Maxwell quadratic form on four-dimensional $`D_4`$ and the axial-gauge $`24`$-cell :

- For any finite-dimensional quadratic form $`H_0(v) \ge c_0 \Vert v\Vert ^2`$ ($`c_0 > 0`$), iterating $`H_1(u) = \inf_v (H_0(v) + \gamma_1 \Vert Q_1 v - u\Vert ^2)`$ and $`H_2(w) = \inf_u (H_1(u) + \gamma_2 \Vert Q_2 u - w\Vert ^2)`$ yields strict coercivity $`H_2(w) \ge c_2 \Vert w\Vert ^2`$ with exact harmonic-resistance identity

$

\frac{1}{c_1} = \frac{\sigma_1^2}{c_0} + \frac{1}{\gamma_1},
 
\frac{1}{c_2} = \frac{\sigma_1^2 \sigma_2^2}{c_0} + \frac{\sigma_2^2}{\gamma_1} + \frac{1}{\gamma_2}.

$

At $`\sigma_1 = \sigma_2 = 1`$ and $`\gamma_1 = \gamma_2 = 8`$, the universal $`24`$-cell floor $`c_0 = 1/264`$ maps cleanly to $`c_1 = 8/2113`$ and $`c_2 = 4/1057`$, while the optical gap $`c_0 = 12`$ maps to $`c_1 = 24/5`$ and $`c_2 = 3`$.
- On the finite torus $`D_4 / 4 D_4`$ ($`4^4 \to 2^4 \to 1^4`$), Voronoi blocking with weights $`1`$ (origin), $`1/2`$ ($`24`$ roots), and $`1/8`$ ($`24`$ norm-$`4`$ vectors) sums to $`1 + 24(1/2) + 24(1/8) = 16`$, exhibits exact zero aliasing across all $`15`$ nonzero cosets at both scales, and obeys exact two-step linear covariant gauge intertwining $`Q_2 Q_1 d_0 = d_2 Q_{\mathrm{site}}^{(2)} Q_{\mathrm{site}}^{(1)}`$ with gauge-orbit invariance at both steps.
- Conversely, any nonzero pure-gauge zero mode $`v_0 \in \ker H_0`$ remains an exact zero mode of both Schur complements ($`H_{\mathrm{eff}}^{(1)}(Q_1 v_0) = 0`$ and $`H_{\mathrm{eff}}^{(2)}(Q_2 Q_1 v_0) = 0`$), collapsing every positive coercivity bound $`c > 0`$.

**Proof.** 
For part (1), minimizing $`c_0 \Vert v\Vert ^2 + \gamma_1 \Vert Q_1 v - u\Vert ^2`$ over $`\Vert v\Vert`$ via Cauchy-Schwarz gives $`c_1 = c_0\gamma_1/(c_0 + \gamma_1\sigma_1^2)`$, and applying the same step to $`H_1`$ yields (referenced equation). Part (2) holds by exact coset Fourier sums over $`D_4/4D_4`$ and commuting boundary maps. For part (3), evaluating the infimum at $`v = v_0`$ and $`u = Q_1 v_0`$ forces $`H_{\mathrm{eff}}^{(1)}(Q_1 v_0) = H_{\mathrm{eff}}^{(2)}(Q_2 Q_1 v_0) = 0`$.

Pure outward-rounded interval verification confirms both the positive blocking chain and its sharp gauge-fixing converse directly on the isolated $`24`$-cell without inverting floating-point matrices (Table (referenced section)). Under disjoint row-orthonormal $`73 \to 24 \to 8`$ block averaging, un-inverted $`97 \times 97`$ ($`S_1`$) and $`105 \times 105`$ ($`S_2`$) saddle-point block Cholesky factorizations certify $`H_{\mathrm{eff}}^{(1)} - (8/2113) I_{24} \succ 0`$ and $`H_{\mathrm{eff}}^{(2)} - (4/1057) I_8 \succ 0`$ directly. Removing even a single spanning-tree edge ($`74`$ active links) creates a pure-gauge coboundary zero mode that propagates across both blocking steps and triggers immediate rejection by pure-interval Cholesky at Steps $`0`$, $`1`$, and $`2`$.

*Zero-background ($A_{\mathrm{bg*
} = 0$) two-step linearized $`D_4`$ Balaban blocking and $`24`$-cell saddle-point Cholesky audit alongside large-field Peierls thresholds ($`c_P = 1/36`$) .}

\setlength{\tabcolsep}{3.8pt}

ll>{\raggedright\arraybackslash}X@{}}

Channel & Scale / Structure & Verified Pure-Interval or Exact Output 

$`D_4 / 4 D_4`$ Voronoi blocking & $`4^4 \to 2^4 \to 1^4`$ ($`256 \to 16 \to 1`$) & Aliasing err.\ $`0.0`$ ($`15/15`$ cosets), intertwining err.\ $`0.0`$, Step $`2`$ gap $`3.000`$ 

$`24`$-cell axial gauge ($`73`$ links) & $`73 \to 24 \to 8`$ Schur chain & $`\lambda_{\min}`$ climbs $`0.046627 \to 0.060545 \to 0.085545`$, floors $`1/264 \to 8/2113 \to 4/1057`$ 

$`24`$-cell saddle-point Cholesky & $`97 \times 97`$ ($`S_1`$), $`105 \times 105`$ ($`S_2`$) & Un-inverted pure-interval positive definite, min pivots $`0.409341`$ ($`S_1`$) and $`0.210037`$ ($`S_2`$) 

Broken-gauge control ($`74`$ links) & Omit $`1`$ spanning-tree edge & Zero mode survives Steps $`0, 1, 2`$ ($`\lambda_{\min} \sim 10^{-16}`$), interval Cholesky rejected 

Large-field Peierls onset & $`24`$-cell coordination / faces & $`\beta(\ln 24) = 114.41`$, $`\beta(\ln 96) = 164.32`$ (strictly above $`\beta_{\mathrm{UV}}`$) 

Outside the small-field domain, defeating $`24`$-cell vertex coordination entropy $`\ln 24`$ and triangular-face entropy $`\ln 96`$ at conservative action floor $`c_P = 1/36`$ requires $`\beta(\ln 24) = 114.41`$ and $`\beta(\ln 96) = 164.32`$. Both lie strictly above the one-loop weak-coupling benchmarks $`\beta_{\mathrm{UV}} = 18.5625`$ ($`\mathrm{SU}(2)`$) and $`\beta_{\mathrm{UV}} = 49.500`$ ($`\mathrm{SU}(3)`$), underlining how wide the constructive gap remains before non-Abelian all-scale stability is closed.

### Conditional Continuum Reduction

Proving reflection positivity at every coupling, pure-interval mass gaps at strong coupling, and linearized coercivity at weak coupling still leaves the decisive continuum question open: what exact analytic inputs are sufficient to carry a lattice mass gap to the continuum limit $`a \to 0^+`$, and why do single continuous renormalization flows stall before reaching intermediate coupling? Formalizing both the conditional reduction and the flow obstructions clarifies the exact landscape of the Clay Millennium Yang-Mills problem .

**Theorem (Conditional Continuum Mass-Gap Reduction and Independence).** 

For families of finite-support reflection-positive lattice Schwinger kernels $`(K_k, S_k, G_k)`$ at lattice spacings $`a_k \to 0^+`$ :

- Reflection-positive kernels form a closed cone under pointwise limits, any symmetric time-shift operator descends to a contraction on the Hilbert quotient $`V/\mathcal{N}_K`$, and every positive OS spectral correlator $`S(t) = \sum_r w_r e^{-E_r t}`$ ($`E_r \ge m > 0`$) obeys exact log-convexity $`S((t_1 + t_2)/2)^2 \le S(t_1) S(t_2)`$ and monotone effective-mass decay down to $`m`$.
- Combining Bolzano-Weierstrass diagonal compactness with McShane-Whitney equicontinuity, the pair of open hypotheses *Uniform UV Stability* (uniform Schwinger bounds and non-triviality $`G_k(0) - G_{\infty,k} \ge c_{\mathrm{amp}} > 0`$) and *Uniform Crossover Bridge* (lattice clustering $`|G_k(n a_k) - G_{\infty,k}| \le C e^{-m n a_k}`$ with $`a_k`$-independent $`m > 0`$) implies existence of a continuum subsequence $`(K_{\mathrm{cont}}, S_{\mathrm{cont}}, G_{\mathrm{cont}})`$ satisfying OS reflection positivity, strictly positive-definite $`V/\mathcal{N}_{K_{\mathrm{cont}}}`$, non-triviality, and continuum exponential clustering $`|G_{\mathrm{cont}}(t) - G_{\mathrm{cont},\infty}| \le C e^{-m t}`$ for every $`t \ge 0`$.
- Both hypotheses are strictly independent: a massless Abelian $`U(1)`$ Laplace-mixture kernel $`1/(1 + t)^2`$ satisfies Uniform UV Stability and OS positivity yet violates exponential clustering for every $`C > 0`$ and $`m > 0`$, whereas vanishing-amplitude ($`a_k e^{-mt}`$) and diverging-mass ($`e^{-mt/a_k}`$) sequences satisfy fixed-spacing clustering yet collapse trivially as $`a_k \to 0^+`$.

**Proof.** 
Pointwise limits preserve nonnegativity of quadratic forms $`f^* K_k f \ge 0`$. Bracketing real $`t \ge 0`$ by $`t - a_k < \lfloor t/a_k \rfloor a_k \le t`$ transfers uniform lattice decay to continuum $`t`$, while Cantor diagonalization extracts a pointwise convergent subsequence. Direct evaluation verifies both countermodels.

Two widely explored continuous-flow strategies for bridging the intermediate crossover window ($`g \sim 1`$) encounter sharp analytic walls that are also machine-checked on $`D_4`$ . First, pushing the Wilson measure forward under L\"uscher's gradient flow $`\Phi_t`$ produces an effective action and pushforward Hessian

$

S_t(v) \;=\; \beta S_0\bigl(u(v)\bigr) + \ln\det\bigl(D\Phi_t(u(v))\bigr),
 
S_t'' \;=\; H_{\mathrm{bare}}^{\mathrm{push}} + H_{\mathrm{coord}}^{\mathrm{push}} + H_{\mathrm{jac}}^{\mathrm{push}}.

$

Even for strictly convex bare actions ($`S_0''(0) = 1 > 0`$), smooth diffeomorphisms such as $`\Phi(u) = (e^{2u} - 1)/2`$ drive the pushforward Hessian strictly negative ($`S_t''(0) = -3`$, while the algebraic witness $`\Phi(u) = u + u^2`$ gives $`-7`$), and the Maurer-Cartan skew connection leaves saddle tangent condition numbers growing exponentially without bound. Second, the Polchinski-Hamilton-Jacobi-Bellman renormalization flow avoids flow inversion via Cole-Hopf equivalence to the linear heat equation, yet on four-dimensional $`D_4`$ $`\mathrm{SU}(2)`$ its Bauerschmidt-Bodineau ultraviolet curvature discriminant

$

\kappa_{\mathrm{eff}}(\beta, t) = 2 - 24\beta + t^{-1},
 
t_{\mathrm{stall}}(\beta) = \frac{1}{24\beta - 2}   (\beta > 1/12)

$

remains globally positive only for $`\beta \le 1/12`$. At intermediate coupling $`\beta = 5/4`$, the positive ultraviolet window stalls at $`t_{\mathrm{stall}} = 1/28`$ and shrinks monotonically to $`0^+`$ as $`\beta \to \infty`$. Table (referenced section) records the exact boundary between what is proved on $`D_4`$ and what remains open.

*Verification ledger separating machine-checked $`D_4`$ lattice theorems and pure outward-rounded interval certificates from open continuum Yang-Mills walls .*

\setlength{\tabcolsep}{3.6pt}

lll>{\raggedright\arraybackslash}X@{}}

Result & Method & Certified Domain & Open Frontier 

$`D_4`$ OS positivity and $`V/\mathcal{N}_K`$ & Lean 4 + $`\mathrm{SU}(2)/\mathrm{SU}(3)`$ & Finite $`\Lambda`$, all $`\beta \in \mathbb{R}`$ & Infinite-volume weak-$`*`$ Haar limit 

$`B_{17}\{+\}S_{13}`$ / $`B_{25}\{+\}S_{13}`$ gap & Lean 4 + pure interval & $`\mathrm{SU}(2) \le 0.325`$, $`\mathrm{SU}(3) \le 0.607`$ & Crossover $`[0.325, 18.56]`$ / $`[0.607, 49.50]`$ 

$`2`$-step Balaban blocking & Lean 4 + interval Chol. & $`A_{\mathrm{bg}} = 0`$ Maxwell, $`24`$-cell $`73\{\to\}8`$ & Non-Abelian $`A_{\mathrm{bg}} \ne 0`$, all scales $`k \to \infty`$ 

Flow stall diagnostics & Lean 4 calculus + ODE & $`S_t'' < 0`$, $`t_{\mathrm{stall}} = (24\beta - 2)^{-1}`$ & Non-local log-Sobolev across $`g \sim 1`$ 

Conditional Clay reduction & Lean 4 analysis & UV stability $`\land`$ bridge $`\Rightarrow m > 0`$ & Unconditional $`a \to 0^+`$ existence and gap 

> **Scope (Machine-Checked Scope and Open Clay Frontier):** Every theorem in this chapter compiles in Lean 4.35.0 with zero placeholders and zero custom axioms, backed by deterministic zero-dependency Rust pure-interval engines in the companion archive . Bridging the intermediate crossover windows $`[0.325, 18.5625]`$ ($`\mathrm{SU}(2)`$) and $`[0.607, 49.500]`$ ($`\mathrm{SU}(3)`$), proving non-Abelian non-zero-background Balaban stability across all scales, and establishing continuum four-dimensional Yang-Mills existence and mass gap as $`a \to 0^+`$ remain strictly open.

Continuous compact groups $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ sustain certified strong-coupling clustering on four-dimensional $`D_4`$ precisely because their smooth group manifolds keep local links fluctuating without locking into discrete minima. Attempting to replace continuous gauge manifolds with finite subgroups to fit inside a finite-state discrete automaton immediately runs into Peierls freezing on triangular plaquettes, raising the twin questions taken up in Chapter (referenced section): how dense generators evade subgroup freezing, and how full discrete electromagnetism closes on the $`24`$-cell and its horosphere husk.

---

## Subgroup Freezing and Links

Chapter (referenced section) established four-dimensional $`D_4`$ reflection positivity, strong-coupling mass gaps, and weak-coupling Balaban coercivity using continuous $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ link matrices. Yet the bare automaton of Chapter (referenced section) evolves strictly inside the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$, while Chapter (referenced section) proved that zero-link bare evolution traps lone excitations by $`\mathbb{Z}_2^{216}`$ line-parity conservation. Upgrading links into gauge registers raises a decisive question: can a finite gauge subgroup inside $`\mathbb{Z}[\zeta_9][1/6]`$ sustain continuum Yang-Mills scaling, or does discreteness freeze the gauge field solid first?

Every finite crystal-like subgroup of $`\mathrm{SU}(2)`$ or $`\mathrm{SU}(3)`$ hits a universal Peierls freezing wall set by its minimal trace gap . Escaping that wall drives dense Lubotzky-Phillips-Sarnak (LPS) quaternion generators , finite-dimensional quantum-link models built from fermionic sub-particles (*rishons*)  with basis-invariant sign obstructions, and a complete five-sector closure of Abelian electromagnetism from octahedral $`\mathrm{GF}(3)`$ exterior calculus to quantized Hall plateaus .

> **Intuition (Why a Coarse Finite Gauge Dial Snaps Flat):** Continuous gauge matrices can tilt by an arbitrarily small angle away from the identity, letting low-energy gluons and photons ripple smoothly at weak coupling. A finite subgroup acts like a notched dial with minimum click size $`\Delta_G > 0`$. Once the inverse coupling $`\beta`$ exceeds roughly $`1/\Delta_G`$, fluctuations can no longer climb one notch, so every plaquette locks onto the identity before continuum scaling begins.

### Trace Gaps

Restricting lattice link variables to a finite subgroup $`G \subset \mathrm{SU}(N_c)`$ quantizes the Wilson plaquette action into a finite spectrum bounded away from zero. That single spectral gap controls both the single-plaquette partition function and four-dimensional bulk freezing across every finite alphabet .

Exact arithmetic inside the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ contains the binary subgroups $`Q_8`$ and $`2T = \mathrm{SL}(2, 3)`$ inside $`\mathrm{SU}(2)`$. Inside $`\mathrm{SU}(3)`$, $`\mathbb{Z}[\zeta_9][1/6]`$ contains not only the twenty-seven-element Heisenberg subgroup $`\Delta(27)`$, but also the larger finite groups $`\Sigma(108)`$, $`\Sigma(216)`$, and the Hessian group $`\Sigma(648)`$ of order $`648`$. That containment holds because the Eisenstein factor $`1/(i\sqrt{3}) = (\omega^2 - \omega)/3`$ and the ninth-root phase matrix $`\operatorname{\mathrm{diag}}(\zeta_9^2, \zeta_9^2, \zeta_9^5)`$ both belong to $`\mathbb{Z}[\zeta_9][1/6]`$ . By contrast, the binary octahedral group $`2O`$, the binary icosahedral group $`2I = \mathrm{SL}(2, 5)`$, and the Valentiner group $`\Sigma(1080) = 3 \cdot A_6`$ (the largest crystal-like finite subgroup of $`\mathrm{SU}(3)`$ ) require $`\sqrt{2}`$ or $`\sqrt{5}`$ and lie outside $`\mathbb{Z}[\zeta_9][1/6]`$.

For any finite subgroup $`G \subset \mathrm{SU}(N_c)`$ of order $`|G| = m + 1 \ge 2`$, define the plaquette gap of each non-identity element $`g_i \in G \setminus \{I\}`$ by $`d_i = 1 - N_c^{-1} \operatorname{\mathrm{Re}}\operatorname{\mathrm{Tr}}(g_i)`$ and the minimal non-identity trace gap by

$

\Delta_G = \min_{g \in G \setminus \{I\}} \left(1 - \frac{1}{N_c}\operatorname{Re}\operatorname{Tr}(g)\right) > 0,
 
1 - \langle P \rangle_1(\beta) = \frac{\sum_{i=1}^{m} d_i  e^{-\beta d_i}}{1 + \sum_{i=1}^{m} e^{-\beta d_i}}.

$

Because $`\Sigma(648)`$ carries ninth-root diagonal elements natively inside $`\mathbb{Z}[\zeta_9][1/6]`$, its minimal trace gap drops below even that of the larger Valentiner group:

$

\Delta_{\Sigma(648)} = 1 - \frac{2\cos(2\pi/9) + \cos(4\pi/9)}{3} \approx 0.4314 < \Delta_{\Sigma(1080)} = \frac{5 - \sqrt{5}}{6} \approx 0.4607.

$

**Theorem (Trace-Gap Hierarchy and Peierls Freezing).** 

Let $`\omega = \zeta_9^3`$ denote the primitive cube root of unity in $`\mathbb{Z}[\zeta_9][1/6]`$ .

- Inside $`\Delta(27) \subset \mathrm{SU}(3)`$, all $`24`$ non-central elements satisfy $`\operatorname{\mathrm{Tr}}(g) = 0`$ (gap $`1`$) while the central elements $`\omega I`$ and $`\omega^2 I`$ carry $`\operatorname{\mathrm{Re}}\operatorname{\mathrm{Tr}}(g) = -3/2`$ (gap $`3/2`$), fixing $`\Delta_{\Delta(27)} = 1`$ exactly.
- Across the radical-ordered $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ finite-subgroup benchmarks, minimal trace gaps form the strict algebraic chain

$

0 < \underbrace{\frac{3 - \sqrt{5}}{4}}_{\Delta_{2I}} < \underbrace{1 - \frac{\sqrt{2}}{2}}_{\Delta_{2O}} < \underbrace{\frac{5 - \sqrt{5}}{6}}_{\Delta_{\Sigma(1080)}} < \underbrace{\frac{1}{2}}_{\Delta_{2T}} < \underbrace{\frac{2}{3}}_{\Delta_{\Sigma(108)}} < \underbrace{1}_{\Delta_{\Delta(27)}}.

$

- For every finite subgroup of order $`m + 1 \ge 2`$ with $`\Delta_G \le d_i \le 2`$ and every inverse coupling $`\beta \ge 0`$, the single-plaquette deficit obeys the universal Peierls bound

$

1 - \langle P \rangle_1(\beta) \le 2 m  e^{-\beta \Delta_G}.

$

Consequently, choosing $`\beta \ge \Delta_G^{-1}\ln(2 m / \varepsilon)`$ enforces $`1 - \langle P \rangle_1(\beta) \le \varepsilon`$ for any tolerance $`\varepsilon > 0`$, locking the freezing threshold to $`\beta_f = O(1/\Delta_G)`$.

**Proof.** 
Part (1) follows from $`\omega^3 = 1`$, and Part (2) orders (referenced equation) via rational bounds on $`\sqrt{2}`$ and $`\sqrt{5}`$. In Part (3), the denominator of (referenced equation) is at least $`1`$ while each numerator term obeys $`d_i e^{-\beta d_i} \le 2 e^{-\beta \Delta_G}`$ since $`\Delta_G \le d_i \le 2`$. Summing $`m`$ terms yields (referenced equation).

Live simulations on an $`L = 4`$ checkerboard $`D_4`$ lattice ($`128`$ sites, $`1{,}536`$ links, $`4{,}096`$ triangles, exact Gibbs heatbaths for $`|G| \le 216`$ and cold-start local multi-hit Metropolis for $`|G| \in \{648, 1080\}`$) confirm (referenced equation) in Table (referenced section) . All nine finite subgroups freeze tightly inside $`\beta_f \Delta_G \in [0.77, 1.27]`$, with susceptibility spikes reaching $`\chi_{\max} = 19.05`$ on $`\Sigma(648)`$. Even maximizing order inside $`\mathbb{Z}[\zeta_9][1/6]`$ from $`\Delta(27)`$ to $`\Sigma(648)`$ lifts $`D_4`$ freezing only from $`1.27`$ to $`2.29`$ (and $`\Sigma(1080)`$ stops at $`2.44`$), forcing weak-coupling $`\mathrm{SU}(3)`$ dynamics beyond finite subgroups.

*Exact minimal trace gaps $`\Delta_G`$, single-plaquette $`99\%`$ freezing couplings, and live four-dimensional $`D_4`$ triangular-plaquette freezing couplings $`\beta_f`$ ($`\langle P \rangle = 0.985`$) across finite subgroups of $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ versus dense LPS generators ($\beta_{\mathrm{hi*
} = 8$ for $`\mathrm{SU}(2)`$, $`12`$ for $`\mathrm{SU}(3)`$) .}

\setlength{\tabcolsep}{3.6pt}

lccccccc@{}}

Group ($`N_c`$) & $`|G|`$ & In $`\mathbb{Z}[\zeta_9][1/6]`$ & $`\Delta_G`$ & $`\beta_{1\text{-p},0.99}`$ & $`D_4\;\beta_f`$ & $`\beta_f \Delta_G`$ & $`\langle P \rangle(\beta_{\mathrm{hi}})`$ 

$`Q_8`$ ($`2`$) & $`8`$ & Yes & $`1.0000`$ & $`6.39`$ & $`1.06`$ & $`1.06`$ & $`1.0000`$ 

$`2T = \mathrm{SL}(2,3)`$ ($`2`$) & $`24`$ & Yes & $`0.5000`$ & $`11.95`$ & $`1.78`$ & $`0.89`$ & $`1.0000`$ 

$`2O`$ ($`2`$) & $`48`$ & No & $`0.2929`$ & $`17.72`$ & $`2.63`$ & $`0.77`$ & $`1.0000`$ 

$`2I = \mathrm{SL}(2,5)`$ ($`2`$) & $`120`$ & No & $`0.1910`$ & $`28.18`$ & $`4.26`$ & $`0.81`$ & $`\ge 0.9999`$ 

$`\Delta(27)`$ ($`3`$) & $`27`$ & Yes & $`1.0000`$ & $`7.78`$ & $`1.27`$ & $`1.27`$ & $`1.0000`$ 

$`\Sigma(108)`$ ($`3`$) & $`108`$ & Yes & $`0.6667`$ & $`10.97`$ & $`1.55`$ & $`1.03`$ & $`1.0000`$ 

$`\Sigma(216)`$ ($`3`$) & $`216`$ & Yes & $`0.6667`$ & $`12.36`$ & $`1.90`$ & $`1.27`$ & $`1.0000`$ 

$`\Sigma(648)`$ ($`3`$) & $`648`$ & Yes & $`0.4314`$ & $`16.37`$ & $`2.29`$ & $`0.99`$ & $`1.0000`$ 

$`\Sigma(1080)`$ ($`3`$) & $`1080`$ & No & $`0.4607`$ & $`17.66`$ & $`2.44`$ & $`1.12`$ & $`1.0000`$ 

LPS $`S_5`$ ($`2`$) & $`\infty`$ & No & $`\to 0`$ & Unfrozen & None & N/A & $`0.9337`$ ($`0.9340`$ cont.) 

LPS $`\langle S_5 \rangle`$ ($`3`$) & $`\infty`$ & No & $`\to 0`$ & Unfrozen & None & N/A & $`0.9054`$ ($`0.8822`$ cont.) 

### Dense Generators

Escaping subgroup freezing requires link alphabets whose products never close into a finite group and instead cover $`\mathrm{SU}(2)`$ or $`\mathrm{SU}(3)`$ densely at optimal spectral rate. Prime-norm integer quaternions supply an exact discrete generator family with zero floating-point randomness .

Every doubled Hurwitz unit in $`2T`$ satisfies $`\Vert 2q\Vert ^2 = 4`$ and $`g^{12} = 1`$, locking unmodified $`2T`$ links permanently inside $`24`$ elements. Replacing $`2T`$ by the Lubotzky-Phillips-Sarnak (LPS) sets $`S_5`$ ($`6`$ generators of squared norm $`5`$, including $`g_0 = (1, 2, 0, 0)`$) or $`S_{13}`$ ($`14`$ generators of norm $`13`$), both conjugation-closed with odd $`a_0 > 0`$ and even imaginary coordinates, breaks finiteness immediately. Modulo-$`5`$ valuation in $`\mathbb{Z}[i]`$ proves $`g_0^k = (x_k, y_k, 0, 0)`$ obeys $`y_k \equiv 2 x_k \pmod{5}`$ and $`x_k \not\equiv 0 \pmod{5}`$ for all $`k \ge 1`$, certifying infinite order in $`\mathrm{SU}(2)`$ .

The Hecke averaging operator on $`S_p`$ satisfies the optimal Ramanujan bound

$

|\lambda| \le \frac{2\sqrt{p}}{p + 1} < 1   (p > 1),
 
\left(\frac{2\sqrt{5}}{6}\right)^2 = \frac{5}{9},
 
\left(\frac{2\sqrt{13}}{14}\right)^2 = \frac{13}{49},

$

driving exponential equidistribution $`(2\sqrt{p}/(p+1))^n \to 0`$ on $`\mathrm{SU}(2)`$ versus the finite-subgroup plateau $`1^n = 1`$. Word-ball trace gaps fall rapidly ($`S_5`$ from $`0.553`$ to $`0.123`$ at $`L = 5`$ across $`4{,}687`$ words, and $`S_{13}`$ from $`0.168`$ to $`0.0399`$ at $`L = 3`$ across $`2{,}563`$ words), while the nested-commutator $`S_5`$ Metropolis pool reaches a minimal trace gap of $`4.80 \times 10^{-6}`$ . On live $`D_4`$, dense $`S_5`$ matches continuous $`\mathrm{SU}(2)`$ to $`0.03\%`$ at $`\beta = 8`$, while block-embedded $`\langle S_5 \rangle`$ stays unfrozen for $`\mathrm{SU}(3)`$ at $`\beta = 12`$ (Table (referenced section), with the $`+2.6\%`$ offset reflecting finite word-pool truncation).

\resizebox{\textwidth}{!}{

}

*Discrete gauge freezing versus exact octahedral calculus. (a) All nine finite subgroups obey $`\beta_f \Delta_G \in [0.77, 1.27]`$ on four-dimensional $`D_4`$ triangular plaquettes, including $`\Sigma(108)`$, $`\Sigma(216)`$, and $`\Sigma(648)`$ inside $\mathbb{Z*
[\zeta_9][1/6]$, while dense LPS generators collapse $`\Delta`$ to $`4.80 \times 10^{-6}`$ and stay unfrozen. (b) On a $`24`$-cell octahedral facet complex, a single link shift $`A_0 = 1`$ induces opposite $`\pm 2\pi/3`$ holonomies on its two incident triangles, preserving the exact discrete Bianchi sum $`\sum_f B_f = 0 \pmod{3}`$ .}

Dual Peter-Weyl representation truncation provides a complementary path to continuous $`\mathrm{SU}(2)`$ links without discrete freezing. Truncating each link Hilbert space at spin cutoff $`N = 2 j_{\max}`$ yields the exact closed-form edge dimension

$

\dim \mathcal{H}_{\mathrm{link}}(j_{\max}) = \sum_{k=0}^{2 j_{\max}} (k + 1)^2 = \frac{(2 j_{\max} + 1)(2 j_{\max} + 2)(4 j_{\max} + 3)}{6},

$

evaluating to $`1, 5, 14, 30, 55`$ for $`j_{\max} = 0, 1/2, 1, 3/2, 2`$, with Clebsch-Gordan triangle admissibility forbidding three spin-$`1/2`$ links from meeting at a gauge-invariant trivalent vertex. On the $`(2 j_{\max} + 1)`$-dimensional single-plaquette character basis, a Rayleigh-Ritz sum-of-squares identity proves that the magnetic plaquette operator attains its sharp top eigenvalue $`\lambda_{\max}(j_{\max}) = \cos(\pi / (2 j_{\max} + 2))`$ on the positive eigenvector $`u_k = \sin((k + 1)\pi / (2 j_{\max} + 2))`$ . Although $`\lambda_{\max}(j_{\max})`$ converges strictly monotonically to $`1`$, every finite $`j_{\max}`$ retains an exact ultraviolet saturation floor $`1 - \lambda_{\max} \ge 2 / (2 j_{\max} + 2)^2`$, delaying saturation only as $`\beta_{\mathrm{sat}} \sim j_{\max}^2`$.

### Quantum Links

Quantum-link models and D-theory (which recovers continuous four-dimensional gauge fields via dimensional reduction from an extra fifth slab) pursue a third route: they preserve exact continuous $`\mathrm{SU}(2)`$ or $`\mathrm{SU}(3)`$ gauge invariance on a finite-dimensional link Hilbert space by realizing link operators as bilinears of fermionic constituent sub-particles (*rishons*) . On four-dimensional $`D_4`$ and square-plaquette lattices, exact diagonalization and formal verification reveal both exact continuous gauge symmetry and a sharp basis-invariant quantum Monte Carlo sign obstruction .

In the $`\mathrm{SO}(5)`$ spinor quantum-link realization of $`\mathrm{SU}(2)`$, each link carries a four-dimensional spinor space with exact left and right $`su(2)`$ generators satisfying $`[G_v^a, P_{\square}] = 0`$ on every $`256`$-dimensional four-edge square plaquette. Placing one spin-$`1/2`$ rishon per link enforces an exact even-link parity selection rule: an all-singlet physical state exists only when the total edge count $`|E|`$ is even, forcing zero singlets on the $`7`$-link two-square ladder. For $`\mathrm{SU}(3)`$, the minimal $`\mathrm{SU}(6)`$ three-rishon link space $`\Lambda^3(\mathbb{C}^6)`$ has dimension $`20 = 1 + 9 + 9 + 1`$, satisfies exact Gell-Mann commutation and $`[L^a, R^b] = 0`$, yields a $`10`$-dimensional singlet sector on a single $`D_4`$ triangle (ground gap $`8.0`$), and guarantees gauge invariance of both parallel-transported mesons $`\psi_u^\dagger U_{uv} \psi_v`$ and antisymmetric three-quark baryons $`\varepsilon_{abc} q^a q^b q^c`$.

**Theorem (Non-Stoquastic Cycle Obstruction and Elitzur Boundary).** 

For any real $`n \times n`$ Hamiltonian $`H`$ and invertible diagonal similarity $`H'_{ij} = d_i H_{ij} d_j^{-1}`$ ($`d_i \neq 0`$) :

- The off-diagonal matrix product around any closed even-length cycle $`(c_0, \dots, c_{2m} = c_0)`$ is invariant under all real diagonal similarities. Whenever $`\prod_{t=0}^{2m-1} H_{c_t c_{t+1}} < 0`$, no diagonal basis change can render $`H`$ stoquastic ($`H'_{ij} \le 0`$ for all $`i \neq j`$).
- On the $`8 \times 8`$ integer $`\mathrm{SU}(2)`$ singlet Hamiltonian of the $`3`$-square open $`\mathrm{SO}(5)`$ strip, the $`4`$-cycle $`(0, 1, 2, 3)`$ carries entries $`(-8, +4, -4, -4)`$ and product $`-512 < 0`$. On the $`35`$-dimensional singlet sector of the $`\mathrm{SU}(6)`$ three-rishon $`3`$-triangle fan, $`112`$ frustrated $`4`$-cycles occur with witness product $`-1280/81 < 0`$ (sign energy gap $`8.45 \times 10^{-3}`$ versus $`0`$ on the Abelian $`U(1)`$ control).
- Every real vector $`v`$ obeys the stoquastic-majorant bound $`|v|^T H_{\mathrm{abs}} |v| \le v^T H v`$ (where $`(H_{\mathrm{abs}})_{ij} = -|H_{ij}|`$ for $`i \neq j`$), forcing exponential thermal sign decay

$

\frac{Z(\beta)}{Z_{\mathrm{abs}}(\beta)} \le N  e^{-\beta (E_0 - E_{0,\mathrm{abs}})}

$

whenever non-stoquasticity lifts the true ground energy strictly above the majorant floor ($`E_0 > E_{0,\mathrm{abs}}`$).
- Local gauge invariance forces exact Elitzur vanishing $`\langle U_e \rangle = 0`$ on finite $`Q_8 < \mathrm{SU}(2)`$ lattices for every real $`\beta`$, blocking direct application of the five-dimensional global $`O(5)`$ Fr\"ohlich-Simon-Spencer infrared magnetization bound ($`\beta > 5 I_5 \approx 0.578`$, contrasted with two-dimensional Mermin-Wagner logarithmic divergence) and separating Abelian four- and five-dimensional $`U(1)`$ Villain monopole Peierls stiffness from an open five-dimensional non-Abelian Coulomb proof.

Dynamical gauge links also reproduce the qualitative hadronic spectrum expected of confining gauge theories . On four-dimensional $`D_4`$ pure $`\mathrm{SU}(3)`$ ensembles, variational generalized-eigenvalue (GEVP) correlators extract the scalar $`0^{++}`$ glueball at $`m(0^{++})/\sqrt{\sigma} \approx 2.65`$ while cutting static-potential rotational anisotropy RMS by $`4.51\times`$ relative to hypercubic $`\mathbb{Z}^4`$ . Coupling dynamical $`S = 1/2`$ link registers to Jordan-Wigner fermions enforces exact Gauss commutation $`[H_{\mathrm{dyn}}, G_v] = 0`$, generates strict matter-gauge entanglement (Segre determinant $`|\sin(2\theta)|/2 > 0`$, versus identically zero for static background fields), binds mesons strictly under positive string tension $`\sigma > 0`$ via Sylvester positive-definiteness, and exhibits an exact dynamical string-breaking threshold at $`r_{\mathrm{sb}} = 2 m / \sigma`$ with avoided-crossing gap $`2|V_{\mathrm{sb}}|`$ replacing the unbounded linear string of quenched approximations.

### Octahedral Electromagnetism

While non-Abelian continuum unification inside the bare rule remains open, all five classical and quantum benchmarks of Abelian electromagnetism close cleanly through minimal link extensions on the $`24`$-cell and its flat horosphere $`\{4,3,4\}`$ .

On a single $`24`$-cell octahedral facet ($`|V| = 6`$, $`|E| = 12`$, $`|F| = 8`$, Figure (referenced section)(b)), $`\mathrm{GF}(3)`$ boundary maps satisfy $`\partial_1 \circ \partial_2 = 0`$, $`b_1(K^{(1)}) = 7`$, and $`H_1(S^2; \mathbb{Z}_3) = 0`$. Every link potential $`A \in \mathrm{GF}(3)^{12}`$ obeys exact discrete magnetic Bianchi closure $`\sum_{f=1}^8 B_f = 0 \pmod{3}`$ with zero Gauss violation, while one minimal $`\mathbb{Z}_3`$ register breaks the line-parity lock of Chapter (referenced section) to enable $`90^\circ`$ corner turns at $`P_T(\pi/6) = 1/16`$.

Passing along compact $`\mathbb{Z}_N \to U(1)`$ drives the minimal magnetic plaquette gap quadratically to zero,

$

0 \le 1 - \cos\!\left(\frac{2\pi}{N}\right) = 2\sin^2\!\left(\frac{\pi}{N}\right) \le 2\left(\frac{\pi}{N}\right)^2 \longrightarrow 0,

$

recovering two massless transverse Maxwell polarizations at $`c = 1`$. In static electrostatics, $`D_4`$'s fourth-order isotropy (Chapter (referenced section)) cancels $`O(1/r^3)`$ hypercubic distortion identically on the $`k_4 = 0`$ slice, yielding

$

G_{D_4}(r) = \frac{1}{24\pi r} + \frac{A(\hat{r})}{r^5} + O(r^{-7})

$

across $`64^3`$ to $`256^3`$ tori. Threading a static shift $`A_0 = 1`$ through the octahedral $`\mathrm{GF}(3)`$ automaton creates opposite $`\pm 2\pi/3`$ holonomies with a gauge-invariant Aharonov-Bohm probability shift ($`> 0.1`$ versus $`0`$ pure gauge), matching $`2\pi`$ periodicity ($`< 10^{-9}`$) on compact $`U(1)`$ rings .

### Hall Quantization

Coupling dynamical perimeter currents to two-dimensional $`\{4,3,4\}`$ slices completes the electromagnetic sector with quantized Landau levels and topological Hall transport . A conserved perimeter sheet current $`J_0`$ ($`\nabla \cdot J = 0`$) solves discrete Ampere-Maxwell $`(\nabla \times B)_e = J_e`$ with uniform interior flux $`B = J_0`$ and exact discrete Stokes circulation. At rational flux $`\Phi = 2\pi p / q`$ ($`\gcd(|p|, q) = 1`$), magnetic translations obey $`T_x T_y = e^{i 2\pi p / q} T_y T_x`$ and $`[T_x^q, T_y] = 0`$, fixing Landau degeneracy $`N_\Phi = (p/q) L_x L_y`$ and small-flux spacing $`\Delta E = 2 t \Phi`$ (verified in dynamical Coulomb gauge with $`|\nabla \cdot A| \le 7.6 \times 10^{-14}`$ and linear peak scaling $`R^2 = 0.9994`$ versus $`J = 0`$).

**Theorem (FHS Chern Quantization and Diophantine Hofstadter Gaps).** 

On any finite discrete two-dimensional $`\{4,3,4\}`$ Brillouin torus $`T^2 = \mathbb{Z}_{N_x} \times \mathbb{Z}_{N_y}`$ with unit-modulus Bloch overlap links $`U_x(k), U_y(k)`$ and Fukui-Hatsugai-Suzuki (FHS) plaquette product $`U_P(k) = U_x(k) U_y(k + e_x) U_x^*(k + e_y) U_y^*(k)`$ :

- Under arbitrary momentum-space $`U(1)`$ gauge changes $`U_\mu'(k) = g^*(k) U_\mu(k) g(k + e_\mu)`$ ($`|g(k)| = 1`$), every plaquette is strictly invariant, $`U_P'(k) = U_P(k)`$, and the torus product collapses identically to $`\prod_{k \in T^2} U_P(k) = 1`$.
- Consequently, any principal-branch lattice Berry curvature $`F(k) \in \mathbb{R}`$ obeying $`e^{i F(k)} = U_P(k)`$ satisfies $`\sum_{k \in T^2} F(k) = 2\pi C`$ for an exact integer Chern number $`C \in \mathbb{Z}`$, quantizing the Thouless-Kohmoto-Nightingale-den Nijs (TKNN) Hall conductance to

$

\sigma_{xy} = \frac{1}{2\pi}\left(\sum_{k \in T^2} F(k)\right)\frac{e^2}{h} = C \frac{e^2}{h},

$

with exact flux-reversal antisymmetry $`C(-\Phi) = -C(\Phi)`$ and zero-flux time-reversal vanishing $`C(0) = 0`$.
- For every coprime rational flux $`p/q`$ and gap index $`r \in \{1, \dots, q-1\}`$, the Diophantine Hofstadter gap-labeling relation $`r = s_r q + t_r p`$ admits a unique integer solution $`(s_r, t_r)`$ inside the fundamental window $`2|t_r| < q`$, flips sign under $`p \mapsto -p`$, and forces exact zero-sum band telescoping $`\sum_{b=0}^{q-1} C_b = 0`$ (certifying the primary subband Chern tables for $`q = 3, 4, 5, 6, 8`$).

Table (referenced section) summarizes all five closed electromagnetic sectors alongside dynamical open-slab tests. On open cylinders across all eight rational flux sectors, all $`24/24`$ chiral edge-mode counts match the bulk gap Chern numbers $`|N_L| = |C_{\mathrm{gap}}|`$ identically, while dynamical real-space Bianco-Resta Kubo evaluations on finite current-sourced slabs reproduce quantized plateaus at $`C = \pm 1`$ ($`\sigma_{xy} = 0.9995 e^2/h`$ at $`\Phi = 1/6`$ gap $`1`$) and $`C = \pm 2`$ ($`\sigma_{xy} = \pm 1.987 e^2/h`$ at $`\Phi = \pm 1/8`$ gap $`2`$).

*Complete five-sector Abelian electromagnetism closure across minimal $`24`$-cell and ${4,3,4*
$ link extensions .}

\setlength{\tabcolsep}{4.0pt}

ll>{\raggedright\arraybackslash}X@{}}

Sector & Substrate Extension & Verified Law and Negative Control 

Maxwell & Octahedral $`\mathrm{GF}(3)`$ and $`\mathbb{Z}_N \to U(1)`$ & Exact Bianchi $`\sum B_f = 0`$, $`H_1(S^2)=0`$, $`b_1=7`$, $`P_T = 1/16`$, two transverse $`c = 1`$ modes 

Coulomb & Static $`k_4 = 0`$ $`D_4`$ horosphere & Exact $`O(1/r^3)`$ cancellation: $`G(r) = (24\pi r)^{-1} + A(\hat{r})/r^5`$, like-repel / unlike-attract 

Aharonov-Bohm & $`\mathrm{GF}(3)`$ flux tube and $`U(1)`$ ring & Exact $`2\pi/3`$ octahedral shift ($`>0.1`$ vs $`0`$ pure gauge), $`2\pi`$ ring periodicity ($`<10^{-9}`$) 

Landau Levels & Current-sourced 2D $`\{4,3,4\}`$ slab & Exact $`(\nabla \times B)_e = J_e`$, $`\nabla \cdot J = 0`$, $`N_\Phi = (p/q)L_x L_y`$, $`\Delta E = 2 t \Phi`$ ($`R^2 = 0.9994`$) 

Quantum Hall & 2D $`\{4,3,4\}`$ Brillouin torus and slab & Exact FHS $`C \in \mathbb{Z}`$, TKNN $`\sigma_{xy} = C e^2/h`$, $`24/24`$ edge modes, Bianco-Resta $`C = \pm 1, \pm 2`$ 

> **Scope (Verification Anchor and Unification Boundary):** The subgroup freezing hierarchy, dense LPS generators, Peter-Weyl saturation ceiling, quantum-link sign obstructions, dynamical fermion-gauge binding, octahedral exterior calculus, and Brillouin-torus Hall quantization are all machine-checked in Lean 4.35.0 and paired with deterministic verification suites in the companion archive . Unifying continuous $`\mathrm{SU}(3) \times \mathrm{SU}(2) \times U(1)`$ gauge bosons with matter ripples inside one unmodified bare rule, proving an unconditional five-dimensional non-Abelian Coulomb phase, and proving the continuum four-dimensional Yang-Mills mass gap remain open.

With four-dimensional lattice reflection positivity, mass gaps, subgroup freezing, quantum-link obstructions, and discrete electromagnetism mapped out, Part VII turns next to the broader algebraic scaffolding of relativistic field theory itself. Chapter (referenced section) compiles scattering positivity, non-Abelian ghost cohomology, trace anomalies, local operator nets, and gravitational double copy inside one machine-checked kernel to expose exactly which algebraic hypotheses drive each law.

---

## Formalized Field Theory

Constructive reflection positivity on $`D_4`$, strong-coupling mass gaps, and discrete electromagnetism establish concrete lattice dynamics, yet relativistic quantum field theory relies on a wider scaffolding of identities spanning scattering amplitudes, covariant gauge quantization, renormalization flows, local operator nets, and higher symmetries. Textbook expositions routinely present those five areas in separate chapters, making it easy to overlook which algebraic assumption actually drives a physical conclusion. Hand calculations readily blur where Becchi-Rouet-Stora-Tyutin (BRST) nilpotency demands the Lie Jacobi identity rather than mere antisymmetry, where spin-statistics requires equal-time anticommutator positivity, or why mixed $`\theta = \pi`$ anomalies split sharply between even and odd $`N`$.

Formalizing all five domains inside the Lean 4.35.0 kernel forces every sign, factor of two, non-degeneracy hypothesis, and scope limit into the theorem statement before a proof compiles . Pairing those machine-checked algebraic theorems with deterministic numerical benchmarks and perturbed negative controls turns field-theory machinery into a single auditable chain while keeping finite-dimensional operator proofs strictly separated from the open problem of continuum interacting reconstruction.

> **Intuition (Five Structural Laws Under One Roof):** Every relativistic field theory obeys five interlocked constraints: colliding waves cannot create or destroy probability (scattering unitarity), unphysical polarizations of force carriers must cancel cleanly against auxiliary ghost fields (BRST cohomology), coupling strengths drift with energy scale and bind quarks into massive hadrons (renormalization and anomalies), measurements in causally separated regions must commute (local operator nets), and higher-dimensional topological defects constrain strong-coupling phases (generalized symmetries). Compiling all five inside a proof assistant exposes the exact algebraic lever behind each law and draws an unmistakable line where finite algebra ends and infinite-volume continuum analysis begins.

Figure (referenced section) lays out the five formalized pillars side by side. Each column moves from one concrete algebraic hypothesis at the top to the physical conservation law or no-go theorem it certifies in Lean 4, halting cleanly above the dashed continuum frontier where infinite-dimensional reconstruction remains open.

\resizebox{\textwidth}{!}{

}

*The five machine-checked algebraic pillars of field theory and their driving hypotheses. Each vertical column traces exact Lean 4 theorems from explicit finite-dimensional or real-analytic premises down to the dashed boundary separating certified algebra from open non-perturbative continuum construction.*

### Relativistic Scattering

Probability conservation, pole amputation, causal analyticity, and soft-boson gauge invariance restrict every relativistic amplitude before a microscopic Lagrangian is chosen. Formalizing these relations over complex $`n`$-channel matrices and real kinematics isolates the cancellations protecting unitarity and subluminal propagation .

Write a finite-channel scattering matrix as $`S = I + i T`$. Unitarity $`S^\dagger S = I`$ forces the optical theorem, confines every partial wave $`a \in \mathbb{C}`$ ($`S_\ell = 1 + 2ia`$) to the Argand disk, and locks perturbative Dyson terms $`U_k = (-i H)^k / k!`$ for Hermitian $`H`$ to exact order-by-order cancellation:

$

2\operatorname{Im} T_{ii} = \sum_{k=1}^{n} |T_{ki}|^2 \ge 0,
 
\left|a - \frac{i}{2}\right|^2 \le \frac{1}{4},
 
\sum_{k=0}^{m} U_k^\dagger U_{m-k} = 0   (m \ge 1).

$

In longitudinal $`W_L^+ W_L^-`$ scattering, Higgsless exchange grows as $`(s+t)/v^2`$ and violates $`|\operatorname{\mathrm{Re}} a_0| \le 1/2`$ above $`s_c = 8\pi v^2`$, whereas $`s`$- and $`t`$-channel Higgs exchange cancels that linear growth:

$

\frac{s + t}{v^2} - \frac{1}{v^2}\left(\frac{s^2}{s - m_H^2} + \frac{t^2}{t - m_H^2}\right) = -\frac{m_H^2}{v^2}\left(\frac{s}{s - m_H^2} + \frac{t}{t - m_H^2}\right),

$

yielding the Lee-Quigg-Thacker elastic ($`m_H^2 < 4\pi v^2`$) and coupled-neutral ($`m_H^2 < (8\pi/3) v^2`$) ceilings.

The formal scattering pillar also certifies Lehmann-Symanzik-Zimmermann (LSZ) pole-residue amputation and on-shell field-redefinition invariance under $`\phi \mapsto \phi + c\phi^2`$. With external inverse propagators $`e_i = p_i^2 - m^2`$ and channel denominators $`E_s, E_t, E_u \neq 0`$, summing the $`s, t, u`$ cubic exchanges with the quartic contact shift yields

$

\delta M_4 = 4c^2\Bigl(E_s + E_t + E_u - \sum_{\substack{\mathrm{ch} \in \{s,t,u\}}} \frac{(e_a + e_b + E_{\mathrm{ch}})(e_c + e_d + E_{\mathrm{ch}})}{E_{\mathrm{ch}}}\Bigr),

$

which vanishes identically on shell ($`e_i = 0`$) yet leaves a strictly nonzero shift $`-48 c^2 \delta(E + \delta)/E < 0`$ at any uniform off-shell shift $`e_i = \delta > 0`$. For the $`S_3`$-crossing symmetric scalar amplitude

$

M(s, t, u) \;=\; \lambda + c_2(s^2 + t^2 + u^2) + c_3 s t u,

$

the forward limit ($`t = 0`$, $`u = 4m^2 - s`$) carries curvature $`a_2 = 2c_2`$.

**Theorem (Dispersion Positivity and Soft Ward Identities).** 

For scalar effective amplitudes, one-loop QED infrared shifts, and leading soft-boson poles :

- For weights $`w_k \ge 0`$, spectral densities $`\rho_k \ge 0`$, and nodes $`s_k' \ge s_{\mathrm{th}} > 0`$ with some $`w_{k_0}\rho_{k_0} > 0`$, twice-subtracted dispersion obeys

$

0 < a_2 = \frac{2}{\pi}\sum_{k=1}^{n} \frac{w_k \rho_k}{(s_k')^3} \le \frac{2}{\pi s_{\mathrm{th}}^3}\sum_{k=1}^{n} w_k \rho_k,

$

forcing $`c_2 > 0`$ (matched by massive exchange $`c_2 = g^2/M^6 > 0`$). On a unit-gradient scalar background, the group velocity squared $`v_g^2 = (1 + 4c_2)/(1 + 12c_2)`$ stays subluminal for $`c_2 > 0`$ and turns superluminal for $`c_2 < 0`$.
- Summing virtual QED and real soft bremsstrahlung removes the infrared cutoff $`\lambda_{\mathrm{IR}} > 0`$ identically:

$

\delta_{\mathrm{virt}} + \delta_{\mathrm{soft}} \;=\; \frac{\alpha}{\pi}  B_{\mathrm{IR}} \ln\!\left(\frac{4\Delta E^2}{Q^2}\right) + C_{\mathrm{virt}} + C_{\mathrm{soft}},

$

whereas $`\delta_{\mathrm{virt}}`$ alone diverges logarithmically as $`\lambda_{\mathrm{IR}} \to 0^+`$ (the Bloch-Nordsieck mechanism generalized to QCD by Kinoshita-Lee-Nauenberg, KLN).
- Under $`\varepsilon_\mu \mapsto \varepsilon_\mu + \alpha k_\mu`$, the soft-photon pole shifts by $`\alpha \sum_i \eta_i Q_i`$ (forcing charge conservation). Under $`\varepsilon_{\mu\nu} = k_\mu \xi_\nu + \xi_\mu k_\nu`$, the soft-graviton pole obeys

$

S_g(k \otimes \xi + \xi \otimes k) = 2\left(\sum_{i=1}^{n} \eta_i \kappa_i p_i\right) \cdot \xi,

$

enforcing universal coupling $`\kappa_i = \kappa_0`$ (the Equivalence Principle) under momentum conservation.

Longitudinal cancellation (referenced equation) depends on gauge Ward identities surviving gauge fixing, forcing covariant BRST quantization.

### Covariant Quantization

Covariant Yang-Mills quantization introduces unphysical longitudinal and scalar polarizations alongside anticommuting Faddeev-Popov ghosts . Unlike canonical lattice fermions ($`\{c, c^\dagger\} = 1`$, a Clifford algebra), Faddeev-Popov integrals require an exterior Grassmann algebra $`\Lambda(\mathbb{R}^n)`$ built recursively with parity involution $`\alpha`$, associative wedge product, graded-Leibniz Berezin derivatives ($`\partial_i^2 = 0`$), and top-form integral $`\int \partial_i x = 0`$:

$

\Lambda(\mathbb{R}^{n+1}) \;=\; \Lambda(\mathbb{R}^n) \oplus \Lambda(\mathbb{R}^n) \wedge \theta_n,
 
(a + b \wedge \theta_n) \wedge (c + d \wedge \theta_n) \;=\; a \wedge c + \bigl(a \wedge d + b \wedge \alpha(c)\bigr) \wedge \theta_n.

$

Over $`\Lambda(\mathbb{R}^n)`$, the off-shell BRST differential acts on even $`(A_\mu^a, B^a)`$ and odd $`(c^a, \bar{c}^a)`$ fields by

$

s A_\mu^a = \partial_\mu c^a + g f^{bca} A_\mu^b c^c,
 
s c^a = -\frac{g}{2} f^{bca} c^b c^c,
 
s \bar{c}^a = B^a,
 
s B^a = 0,

$

rendering $`\mathcal{L}_{\mathrm{eff}} = \mathcal{L}_{\mathrm{YM}} + s\Psi`$ invariant whenever $`s^2 = 0`$.

**Theorem (Grassmann BRST Cohomology and Gribov Convexity).** 

For totally antisymmetric Lie structure constants $`f^{abc}`$ obeying the Jacobi identity (certified for $`\mathfrak{su}(2)`$ and for $`\mathfrak{su}(3)`$ over $`\frac{1}{2}\mathbb{Z}[\sqrt{3}]`$) :

- Off-shell nilpotency $`s^2 c = 0`$, $`s^2 A = 0`$, $`s(s\Psi) = 0`$, and $`s\mathcal{L}_{\mathrm{eff}} = 0`$ hold over $`\Lambda(\mathbb{R}^n)`$. Countermodels in $`\Lambda(\mathbb{R}^3)`$ prove that shifting $`1/2 \to 1`$ in $`sc`$ breaks $`s^2 A = 0`$ on $`\mathfrak{su}(2)`$ and dropping the Jacobi identity breaks $`s^2 c = 0`$.
- On the $`7`$-dimensional Krein space splitting positive-norm $`|0\rangle, |T_1\rangle, |T_2\rangle`$ from the null-paired quartet $`|L\rangle, |S\rangle, |c\rangle, |\bar{c}\rangle`$, the relations $`Q_B^2 = 0`$ and $`\{Q_B, K\} = P_{\mathrm{quartet}}`$ force null vectors in $`\ker Q_B`$ to lie in $`\operatorname{im} Q_B`$, leaving $`H^0(Q_B)`$ strictly positive definite while $`|L\rangle - |S\rangle`$ (norm $`-2`$) falls outside $`\ker Q_B`$.
- Wess-Zumino consistency $`\delta_\alpha G(\beta) - \delta_\beta G(\alpha) = G([\alpha, \beta])`$ is equivalent to $`s(\sum_a c^a A_a) = 0`$. Conserved momenta ($`k_1 + k_2 + k_3 = 0`$) obey the tree three-gluon Slavnov-Taylor identity

$

k_1^\mu\bigl(f^{abc} V_{\mu\nu\rho}(k_1, k_2, k_3)\bigr) = f^{abc}\bigl(T_{\nu\rho}(k_3) - T_{\nu\rho}(k_2)\bigr),
 
k^\rho T_{\nu\rho}(k) = 0,

$

with $`T_{\nu\rho}(k) = k^2 \eta_{\nu\rho} - k_\nu k_\rho`$. Longitudinal polarizations satisfy Goldstone Boson Equivalence:

$

|\varepsilon_L \cdot M - M_\phi| \;\le\; \frac{M_W}{E}\bigl(|M_0| + |M_3|\bigr).

$

- For any affine Landau-gauge operator $`M_{\mathrm{FP}}(A) = L + K(A)`$, the first Gribov region $`\Omega = \{A : \operatorname{div} A = 0,\; M_{\mathrm{FP}}(A) \succ 0\}`$ is convex, and any ray with $`w^T K(A) w < 0`$ crosses the horizon at or before $`\alpha_* = -(w^T L w)/(w^T K(A) w) > 0`$.

One-loop $`D_4^*`$ Feynman-gauge checks preserve transversality to $`2.48 \times 10^{-13}`$ with $`b_0 / C_A = 11/3`$ (dropping ghosts breaks transversality at $`O(1)`$ and shifts $`b_0/C_A`$ to $`10/3`$), whereas on compact lattices Neuberger's $`0/0`$ theorem  sums Gribov-copy determinants to $`Z_{\mathrm{BRST}} = 0`$.

### Bound States and Anomalies

Running couplings bind quarks into hadrons, break classical scale invariance, and match ultraviolet anomalies onto infrared spectra .

At $`P^2 = 0`$, the ladder Bethe-Salpeter equation reduces to the Wick-Cutkosky boundary-value problem,

$

(1 - z^2) g''(z) + \lambda g(z) \;=\; 0,
 
g(\pm 1) \;=\; 0,
 
\lambda_n \;=\; n(n+1),

$

fixing eigenvalues $`\lambda_{1,2,3} = 2, 6, 12`$ and weak-binding positronium levels $`E_n = -m\alpha^2/(4n^2)`$. Axial Ward-Takahashi consistency equates the pseudoscalar bound-state kernel to the rainbow-ladder gap kernel $`K_{\mathrm{gap}}`$, forcing a massless pion at $`K_{\mathrm{gap}} B = B`$ and Gell-Mann-Oakes-Renner (GMOR) scaling $`f_\pi^2(\sigma_{\mathrm{GMOR}} m_q) = -2 m_q \langle \bar{q} q \rangle`$. Scale transformations obey the Callan-Symanzik partial differential equation,

$

\bigl(\mu\partial_\mu + \beta\partial_g + n\gamma\bigr) G \;=\; 0,
 
g_* \;=\; \frac{16\pi^2 \varepsilon}{N + 8},
 
\frac{dc}{dt} \;=\; -\beta^T G \beta \;\le\; 0,

$

isolating the $`O(N)`$ Wilson-Fisher fixed point in $`d = 4 - \varepsilon`$ ($`N = 1, 2, 3`$), driving Zamolodchikov's monotonic $`c`$-theorem, and reducing Cardy's $`a`$-anomaly strictly upon decoupling ($`\Delta a = 559/360`$ for $`N_f = 2`$ and $`587/360`$ for $`N_f = 3`$ QCD).

**Theorem (Scale Trace and Chiral Index Invariance).** 

For differentiable running couplings ($`g'(\mu) = \beta/\mu`$, $`m_f'(\mu) = -\gamma_m m_f/\mu`$) and real symmetric $`D = D^T`$ anticommuting with $`\gamma_5`$ :

- Differentiating the rescaled action $`\mathcal{L}_{\mathrm{dil}}(\sigma)`$ at $`\sigma = 0`$ yields the trace anomaly

$

T^\mu{}_\mu = -\left.\partial_\sigma \mathcal{L}_{\mathrm{dil}}(\sigma)\right|_{\sigma = 0} = \frac{\beta(g)}{2g}  F_{\mathrm{can}}^2 + (1 + \gamma_m)\sum_{f} m_f \bar{q}_f q_f.

$

Asymptotic freedom ($`b_0 = \frac{11}{3} N_c - \frac{2}{3} N_f > 0`$) holds if and only if $`N_f < \frac{11}{2} N_c`$ (flipping negative at $`N_c = 3`$, $`N_f = 17`$), while splitting the rest-frame stress tensor enforces Ji's $`(3/4, 1/4)`$ proton mass sum rule.
- For $`N_c = N_f = 3`$ QCD, quark flavor anomalies ($`-2/3`$ and $`1/2`$) fail to match the baryon octet ($`0, 0`$), obstructing unbroken chiral symmetry via the octet alone, while $`N_f = 2`$ $`\mathrm{SU}(2)_L^2 \times U(1)_B`$ matching selects $`N_c = 3`$ uniquely.
- Nonzero modes of $`D`$ pair with $`\gamma_5 \psi`$ at $`-\lambda`$, giving $`\operatorname{\mathrm{Tr}}(\gamma_5 D^{2k}) = 0`$ ($`k \ge 1`$) and regulator-independent Fujikawa index

$

\operatorname{Tr}\bigl(\gamma_5 e^{-D^2/M^2}\bigr) = n_+ - n_- = \operatorname{ind}(D),
 
\frac{d}{dM}\operatorname{Tr}\bigl(\gamma_5 e^{-D^2/M^2}\bigr) = 0   (\forall M > 0).

$

Paired numerical checks confirm the Shifman-Vainshtein-Zakharov (SVZ) $`1/6`$ Adler operator product expansion (OPE, measuring short-distance gluon condensate $`\langle (\alpha_s/\pi) G^2 \rangle = 0.01190 \mathrm{GeV}^4`$, $`0.83\%`$ fit), $`6 \times 6`$ two-dimensional overlap index quantization ($`Q \in \{-2, \dots, +2\}`$), and a $`1+1\mathrm{D}`$ Lund string baseline.

### Algebraic Nets

Algebraic quantum field theory (the Haag-Kastler framework) builds causality, thermal periodicity, single-particle spectra, non-equilibrium contours, and scattering completeness directly from observable algebras and positive states . On a causal graph, a one-hop unitary beat $`U \in M_d(\mathbb{C})`$ evolves site algebras into a local net $`\mathcal{A}(\mathcal{O})`$, positive states induce Gel'fand-Naimark-Segal (GNS) representations modulo their null ideal, and any full-rank density matrix $`\rho = \operatorname{\mathrm{diag}}(p_i)`$ defines Tomita-Takesaki modular operators:

$

A(t, x) \;=\; (U^\dagger)^t A_0 U^t,
 
\Delta(\Psi)_{ij} \;=\; \frac{p_i}{p_j} \Psi_{ij},
 
J(\Psi) \;=\; \Psi^\dagger,
 
\sigma_t(A) \;=\; \rho^{it} A \rho^{-it}.

$

**Theorem (Local Nets, Modularity, and Particle Completeness).** 

For causal matrix nets $`\mathcal{A}(\mathcal{O})`$, full-rank states $`\rho`$, metric $`\eta = \operatorname{\mathrm{diag}}(1, -1, -1, -1)`$, and isometric M\o ller operators $`\Omega_\pm`$ :

- The net obeys isotony, microcausality ($`[A, B] = 0`$ whenever $`|t_1 - t_2| < \operatorname{dist}(x_1, x_2)`$), and causal-diamond time-slice equivalence $`\mathcal{A}(D(\Sigma)) = \mathcal{A}(\{0\} \times \Sigma)`$.
- Modular operators satisfy $`J^2 = I`$, $`J \Delta J = \Delta^{-1}`$, $`J \Delta^{1/2}(A \Omega_\rho) = A^\dagger \Omega_\rho`$, and KMS periodicity $`\operatorname{\mathrm{Tr}}(\rho A \sigma_{-i}(B)) = \operatorname{\mathrm{Tr}}(\rho B A)`$, with $`\Omega_\rho`$ cyclic if and only if separating (all $`p_i > 0`$). Type I matrix entropy obeys $`S(p) \le \ln d`$, whereas $`(c/3)\ln(L/\varepsilon)`$ and $`\alpha A/\varepsilon^2`$ diverge as $`\varepsilon \to 0^+`$, marking the Type I to Type $`\mathrm{III}_1`$ boundary.
- Massive four-momentum $`p_m = (m, 0, 0, 0)`$ stabilizes $`\mathrm{SO}(3)`$, while null momentum $`p_0 = (E, 0, 0, E)`$ stabilizes the little algebra $`\mathfrak{iso}(2) = \operatorname{span}\{J_3, T_1, T_2\}`$. Free spin-$`0`$ equal-time spacelike commutators vanish while anticommutators stay strictly positive; conversely, bosonic quantization of a spin-$`1/2`$ Dirac mode leaves $`H = \omega(n_b - n_d)`$ unbounded below whereas canonical anticommutators restore $`H = \omega(n_b + n_d) \ge 0`$.
- Under $`G^T + G^{\bar{T}} = G^< + G^>`$, Larkin-Ovchinnikov rotation upper-triangularizes the Schwinger-Keldysh matrix, discrete Gross-Pitaevskii condensates conserve number and energy with bounded Bogoliubov dispersion, weighted Gelfand triples $`\Phi_s \subset \ell^2 \subset \Phi_{-s}`$ separate plane waves from $`\ell^2`$, and isometric M\o ller maps yield unitary $`S = \Omega_+^\dagger \Omega_-`$ obeying $`[S, H_0] = 0`$.

A periodic four-dimensional $`D_4`$ box satisfies retarded causality, KMS ratios, and Peschel-Bisognano-Wichmann modular wedge scaling (connecting the modular Hamiltonian of a spatial half-space directly to a Lorentz boost generator) to machine precision, while a branching $`24`$-cell hyperbolic graph leaks wavepackets ballistically onto its outer shell.

*Exact boundary separating machine-checked Lean 4 domains and deterministic numerical checks from open continuum non-perturbative field theory .*

\setlength{\tabcolsep}{3.6pt}

lll>{\raggedright\arraybackslash}X@{}}

Pillar & Lean 4 Domain & Numerical Check & Open Continuum Frontier 

Scattering & $`M_n(\mathbb{C}), \mathbb{R}, \mathbb{R}^{1,3}`$ & Dyson, LSZ, $`a_2`$, QED IR ($`\le 10^{-13}`$) & Interacting 4D $`S`$-matrix, all-orders QCD KLN 

BRST & $`\Lambda(\mathbb{R}^n), \mathfrak{su}(3), \mathbb{R}^7`$ & Berezin det, $`D_4^*`$ $`\Pi_{\mu\nu}`$, Gribov ($`\le 10^{-13}`$) & All-loop Slavnov-Taylor, lattice $`0/0`$ BRST 

Flows & $`\mathbb{R}, M_d(\mathbb{R}), N_c = 3`$ & 48-pt BSE, GMOR, SVZ OPE, 2D overlap & Crossed-box BSE, 3+1D hadronization, YM gap 

Local Nets & $`M_d(\mathbb{C}), \Phi_{\pm s}, \mathfrak{so}(3,1)`$ & 128-site $`D_4`$ net, GNS, KMS, modular wedge & Interacting Wightman/OS QFT, Type $`\mathrm{III}_1`$ factors 

Symmetries & $`\mathbb{Z}_3, \mathbb{R}[G], \mathbb{C}^2, S^2`$ & 24-cell $`\mathbb{Z}_3`$, $`L\{=\}3`$ Potts, KLT, Pad\'e & Loop amplituhedron, 4D QCD renormalons 

### Generalized Symmetries

Modern gauge theory widens symmetry from pointlike operators to topological surface operators, non-invertible fusion defects, on-shell gravitational double copy, asymptotic boosts, and topological energy bounds .

On any finite $`\mathbb{Z}_3`$ cellular $`2`$-chain complex with $`\partial_2 \partial_3 = 0`$, the field strength $`F = \partial_2^T A`$ obeys Bianchi closure $`\partial_3^T F = 0`$. Codimension-$`2`$ Gukov-Witten surfaces $`U_g(\Sigma_2) = \omega^{g \langle \Sigma_2, F \rangle}`$ ($`\omega = e^{2\pi i/3}`$) then stay invariant under closed deformations and satisfy Wilson-'t Hooft braiding:

$

W(C)  U_g(\Lambda) \;=\; \omega^{g \cdot \operatorname{Link}(C, \Lambda)}  U_g(\Lambda)  W(C).

$

Gauging $`B \in H^2(T^4, \mathbb{Z}_N)`$ evaluates the Gaiotto-Kapustin-Komargodski-Seiberg (GKKS) mixed $`CP \times \mathbb{Z}_N^{(1)}`$ anomaly at $`\theta = \pi`$ : because $`\int_{T^4} B \cup B = 2\mathcal{P}(B)`$ is always even, even $`N \ge 2`$ admits no $`\theta = \pi`$ counterterm, odd $`N \ge 3`$ cancels $`\theta = \pi`$ at $`p = (N - 1)/2`$, and no single $`p`$ cancels $`\theta = 0`$ and $`\theta = \pi`$ simultaneously. Finite group Hopf algebras capture invertible symmetry, whereas on the self-dual $`\mathbb{Z}_3`$ Potts chain the Kramers-Wannier defect $`D`$ satisfies

$

D^\dagger D = 3 P_{\mathrm{sym}},
 
D^2 = (I + \eta + \eta^2) T_{\mathrm{shift}},
 
[D, H_{\mathrm{SD}}] = 0,

$

and annihilates $`|0, 0\rangle - |1, 1\rangle \neq 0`$, proving strict non-invertibility.

In four-dimensional massless spinor-helicity kinematics ($`p_j^{\alpha\dot{\alpha}} = \lambda_j^\alpha \tilde{\lambda}_j^{\dot{\alpha}}`$), spinor brackets obey the Schouten identity, Parke-Taylor amplitudes satisfy Bern-Carrasco-Johansson (BCJ) kinematic Jacobi relations $`n_s + n_t + n_u = 0`$ , and the Kawai-Lewellen-Tye (KLT) double copy  squares Yang-Mills trees into crossing-invariant tree gravity:

$

M_4^{\mathrm{GR}} = -s  A_4(1, 2, 3, 4)  A_4(1, 2, 4, 3) = \frac{n_s^2}{s} + \frac{n_t^2}{t} + \frac{n_u^2}{u}.

$

Two points $`x, y`$ incident with a shared nonzero Penrose twistor obey $`\det(x - y) = 0`$. The same algebraic library certifies Maxwell $`\mathrm{SL}(2, \mathbb{Z})`$ duality ($`S^2 = (ST)^3 = -I`$), four-dimensional Bondi-Metzner-Sachs ($`\mathrm{BMS}_4`$, asymptotic null-infinity boost) quadrupole leakage into $`\ell = 3`$, Kauffman-Jones trefoil mirror separation ($`V_{3_1^R}(2) = -6 \neq 9/16`$), the Skyrmion bound $`E_{\mathrm{Skyrme}} \ge 12\pi^2 |B|`$, and $`\mathrm{SU}(N)`$ genus suppression $`N^{2 - 2g}`$, paired with Britto-Cachazo-Feng-Witten (BCFW) on-shell recursion  and $`1\mathrm{D}`$ $`[10/10]`$ Bender-Wu Borel-Pad\'e resurgence checks .

> **Scope (Algebraic Proof Versus Continuum Existence):** Every theorem in this chapter compiles in Lean 4.35.0 with zero placeholders, zero custom axioms, and zero unverified native escapes. Table (referenced section) marks the boundary: finite-dimensional operator identities, real-analytic differential equations, and algebraic cohomology are proved unconditionally, whereas interacting four-dimensional continuum quantum field theory, hyperfinite Type $`\mathrm{III}_1`$ factors, and multi-loop renormalons remain strictly open.

With lattice gauge dynamics and the five algebraic pillars of field theory certified on firm ground, the next question turns directly to matter. Gauge forces alone never explain why chiral fermions arrive in peculiar fractional hypercharges, cancel six separate anomalies simultaneously, and repeat across exactly three generations. Part VIII takes up that chiral puzzle next.

---

# Part: The Standard Model

Part VII certified bosonic gauge dynamics on four-dimensional $`D_4`$ together with the five algebraic pillars of relativistic quantum field theory, yet pure gauge forces leave observed matter completely unaccounted for. Quarks and leptons arrive with fractional hypercharges synchronized to color and weak isospin, cancel six independent anomalies at once, obey fermionic exchange antisymmetry with half-integer spin, repeat across three generations, and couple chirally to weak bosons while hiding an unexplained hierarchy of masses and mixing angles. Placing chiral matter onto a discrete four-dimensional lattice immediately sharpens that puzzle because local fermion walks spawn unwanted mirror partners of opposite handedness.

Chapter (referenced section) isolates the exact finite representation theory behind one $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ generation, proving six-fold anomaly cancellation, two-loop Pati-Salam unification, three-generation indexing from $`D_4`$ triality and primitive flux, binary tetrahedral spinors with three-dimensional bosonization, and custodial $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ electroweak symmetry breaking. Chapter (referenced section) confronts the lattice fermion doubling barrier directly, pairing exponentially localized $`D_4`$ overlap operators and five-dimensional $`D_4^*`$ domain walls with full Brillouin-zone no-doubler audits and non-perturbative composite mirror-state checks under dynamical gauge fluxes. Chapter (referenced section) closes Part VIII with a candid audit of retired discrete quark Yukawas, surviving modular neutrino and strong-CP effective theories, baryogenesis, and a complete $`484`$-item Standard Model coverage census that separates proved structures from open walls before gravity enters in Part IX.

---

## Unification and Generations

Gauge dynamics and formalized field-theory identities leave the matter sector conspicuously unexplained. Observed quarks and leptons arrive with seemingly eccentric fractional hypercharges ($`+1/6, -2/3, +1/3, -1/2, +1`$), cancel six independent quantum anomalies simultaneously, carry half-integer spin obeying fermionic exchange antisymmetry, lock weak-boson masses to the custodial ratio $`\rho = 1`$, and repeat in exactly three generations. On a discrete four-dimensional honeycomb built from regular $`24`$-cells and ternary tones, which pieces of that Standard Model architecture follow from exact finite representation theory, and where do continuous effective-theory inputs begin?

This chapter separates those layers cleanly. Exact integer representation theory in $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ explains charge quantization, anomaly cancellation, the grand unified (GUT) Weinberg angle $`\sin^2\theta_W = 3/8`$, and Pati-Salam proton stability. Pairing outer $`D_4`$ triality with primitive K\"ahler flux isolates three generations uniquely on an internal $`D_4`$ orbifold fiber, while binary tetrahedral double covers, three-dimensional $`\{4,3,4\}`$ bosonization, custodial $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ breaking, Glashow-Iliopoulos-Maiani (GIM) cancellation, and a $`592`$-component $`\mathrm{SO}(10)`$ Higgs Hessian certificate complete the algebraic skeleton .

> **Intuition (Why Fractional Charges and Three Copies Lock Together):** A proton built from three quarks carries exact electric charge $`+1`$ only because quark hypercharges sit in sixths synchronized with color triality and weak isospin. Quantum anomalies act like six independent accounting checksums: drop a single fermion state or shift one charge, and gauge consistency fails immediately. Inside a $`24`$-cell, three-fold outer symmetry turns the smallest anomaly-free magnetic flux into exactly three zero-mode copies, splitting them into one singlet and one doublet before any mass parameters are chosen.

### Sixteen Weyl States

Embedding all left-handed chiral fermions of one generation into the single $`16`$-dimensional spinor representation of $`\mathrm{Spin}(10)`$ replaces five arbitrary Standard Model hypercharge assignments with one representation, automatically requiring a sterile right-handed antineutrino $`\nu_R^c`$ . Writing hypercharges in exact integer units $`6 Y`$, Table (referenced section) records the machine-checked quantum numbers .

*Exact integer quantum numbers of one complete left-handed $\mathrm{Spin*
(10)$ $`16`$-spinor generation . Every multiplet obeys the center congruence $`2 t + 3 d + 6 Y \equiv 0 \pmod{6}`$.}

\setlength{\tabcolsep}{4.8pt}

lccccccc@{}}

Multiplet & $`\mathrm{SU}(3)_C \times \mathrm{SU}(2)_L`$ & States & Triality $`t`$ & Doublet $`d`$ & $`6 Y`$ & $`2 t + 3 d + 6 Y`$ & $`Q = T_3 + Y`$ 

$`Q_L`$ & $`(\mathbf{3}, \mathbf{2})`$ & $`6`$ & $`1`$ & $`1`$ & $`+1`$ & $`6 \equiv 0`$ & $`+2/3,\; -1/3`$ 

$`u_R^c`$ & $`(\bar{\mathbf{3}}, \mathbf{1})`$ & $`3`$ & $`2`$ & $`0`$ & $`-4`$ & $`0 \equiv 0`$ & $`-2/3`$ 

$`d_R^c`$ & $`(\bar{\mathbf{3}}, \mathbf{1})`$ & $`3`$ & $`2`$ & $`0`$ & $`+2`$ & $`6 \equiv 0`$ & $`+1/3`$ 

$`L_L`$ & $`(\mathbf{1}, \mathbf{2})`$ & $`2`$ & $`0`$ & $`1`$ & $`-3`$ & $`0 \equiv 0`$ & $`0,\; -1`$ 

$`e_R^c`$ & $`(\mathbf{1}, \mathbf{1})`$ & $`1`$ & $`0`$ & $`0`$ & $`+6`$ & $`6 \equiv 0`$ & $`+1`$ 

$`\nu_R^c`$ & $`(\mathbf{1}, \mathbf{1})`$ & $`1`$ & $`0`$ & $`0`$ & $`0`$ & $`0 \equiv 0`$ & $`0`$ 

Because every multiplet obeys Tong's global center congruence

$

2 t + 3 d + 6 Y \equiv 0 \pmod{6},
 
6 Q = 3(2 T_3) + 6 Y,

$

the faithful gauge group is the $`\mathbb{Z}_6`$ quotient $`G_{\mathrm{SM}} = (\mathrm{SU}(3)_C \times \mathrm{SU}(2)_L \times U(1)_Y)/\mathbb{Z}_6`$. Color-singlet combinations of three triality-$`1`$ quarks then satisfy $`6 \mid (3(2 T_3) + 6 Y)`$ identically, forcing exact integer baryon electric charges $`Q \in \{-1, 0, +1, +2\}`$ (proton $`uud \mapsto +1`$, neutron $`udd \mapsto 0`$, $`\Delta^{++} \mapsto +2`$, $`\Delta^- \mapsto -1`$) while rejecting forbidden color-triplet singlets $`(3, 1, 0)`$ and neutral doublets $`(1, 2, 0)`$.

**Theorem (Sixteen-Weyl Anomaly Cancellation).** 

Over the $`16`$ left-handed Weyl states of Table (referenced section) :

- All five perturbative gauge and mixed-gravitational triangle anomalies vanish simultaneously:

$
\begin{aligned}

\operatorname{Tr}(T_{SU(3)}^3) &= 0, &
\operatorname{Tr}\bigl(T_{SU(3)}^2 (6 Y)\bigr) &= 0, &
\operatorname{Tr}\bigl(T_{SU(2)}^2 (6 Y)\bigr) &= 0, \nonumber

\operatorname{Tr}(6 Y) &= 0, &
\operatorname{Tr}\bigl((6 Y)^3\bigr) &= 0.

\end{aligned}
$

- Each generation contains $`N_d = 4`$ left-handed $`\mathrm{SU}(2)_L`$ doublets ($`3`$ quark colors plus $`1`$ lepton), so $`n_{\mathrm{gen}} N_d`$ is even for every $`n_{\mathrm{gen}} \in \mathbb{N}`$, clearing the global Witten $`\mathrm{SU}(2)_L`$ parity obstruction  that kills a quark-only $`3`$-doublet spectrum or any $`15`$-Weyl truncation omitting a lepton doublet.
- Exact electric-charge and weak-isospin traces obey $`\sum_{16} Q = 0`$, $`\sum_{16} Q^3 = 0`$, $`\sum_{16} Q^2 = 16/3`$, and $`\sum_{16} T_{3L}^2 = 2`$, fixing the unified Weinberg angle identically to

$

\sin^2\theta_W\big|_{\mathrm{GUT}} = \frac{\sum_{16} T_{3L}^2}{\sum_{16} Q^2} = \frac{2}{16/3} = \frac{3}{8}.

$

### Pati-Salam Unification

Unifying the three Standard Model gauge couplings directly inside minimal non-supersymmetric $`\mathrm{SU}(5)`$ fails both gauge convergence and proton stability, predicting $`\tau(p \to e^+ \pi^0) \approx 7.14 \times 10^{23} \mathrm{yr}`$ more than ten orders of magnitude below Super-Kamiokande's lower limit of $`2.4 \times 10^{34} \mathrm{yr}`$. Breaking $`\mathrm{Spin}(10)`$ instead through the intermediate Pati-Salam group $`\mathrm{SU}(4)_C \times \mathrm{SU}(2)_L \times \mathrm{SU}(2)_R`$  splits the $`16`$-spinor into two symmetric octets, $`(\mathbf{4}, \mathbf{2}, \mathbf{1}) \oplus (\bar{\mathbf{4}}, \mathbf{1}, \mathbf{2})`$, where lepton number acts as the fourth color.

Integrating the two-loop Machacek-Vaughn gauge renormalization-group equations  upward from measured electroweak couplings yields a clean two-stage unification:

$

M_{\mathrm{PS}} = 1.436 \times 10^{11} \mathrm{GeV},
 
M_{\mathrm{GUT}} \approx 7.95 \times 10^{15} \mathrm{GeV},
 
\alpha_{\mathrm{GUT}}^{-1} \approx 45.13.

$

Solving for $`(M_{\mathrm{PS}}, M_{\mathrm{GUT}}, \alpha_{\mathrm{GUT}})`$ from three low-energy couplings is an exact three-for-three inversion with zero degrees of overdetermination rather than a bare-automaton output, yet the resulting intermediate scale $`M_{\mathrm{PS}}`$ immediately locks downstream seesaw neutrino masses and proton decay without adding new free scales.

\resizebox{\textwidth}{!}{

}

*(a) All $`16`$ left-handed Weyl states of one $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ generation cancelling all five local anomalies and Witten $`\mathrm{SU}(2)_L`$ parity simultaneously. (b) Two-loop Machacek-Vaughn coupling running through the intermediate Pati-Salam scale $`M_{\mathrm{PS}} = 1.436 \times 10^{11} \mathrm{GeV}`$ (where hypercharge matches via $`\alpha_1^{-1} = \frac{3}{5}\alpha_{2R}^{-1} + \frac{2}{5}\alpha_4^{-1}`$, shown by the dotted vertical step) to $`M_{\mathrm{GUT}} \approx 7.95 \times 10^{15} \mathrm{GeV}`$, protecting the proton via $`3B + L`$ conservation below $`M_{\mathrm{GUT}}`$.}

Pati-Salam symmetry guards the proton algebraically below $`M_{\mathrm{GUT}}`$. Across all eight states of $`(\mathbf{4}, \mathbf{2}, \mathbf{1})`$ the combination $`3 B + L`$ equals $`+1`$, whereas across all eight states of $`(\bar{\mathbf{4}}, \mathbf{1}, \mathbf{2})`$ it equals $`-1`$. Formal verification across all $`128`$ intra-multiplet Pati-Salam currents confirms exact $`\Delta(3 B + L) = 0`$, forcing every $`B - L`$-conserving four-fermion operator to conserve baryon number $`B`$ and lepton number $`L`$ separately . Because $`p \to e^+ \pi^0`$ changes $`3 B + L`$ by $`-4`$, Pati-Salam gauge leptoquarks cannot mediate tree-level dimension-$`6`$ proton decay. Only cross-multiplet $`\mathrm{SO}(10)`$ $`X/Y`$ bosons ($`|\Delta(3 B + L)| = 2`$) at $`M_{\mathrm{GUT}} \approx 7.95 \times 10^{15} \mathrm{GeV}`$ mediate the process, yielding $`\tau(p \to e^+ \pi^0) \approx 9.3 \times 10^{34} \mathrm{yr}`$ with physical-point lattice matrix elements and two-stage renormalization enhancement, safely above Super-Kamiokande while sitting directly inside Hyper-Kamiokande's $`1.5 \times 10^{35} \mathrm{yr}`$ discovery window (Figure (referenced section)(b)).

### Three Generations

Explaining why matter repeats exactly three times turns out to be far stricter than copying a single chiral wall three times. Naive symmetry routes inside a single $`24`$-cell fail exact machine-checked character tests: the $`48`$-element cubic group $`O_h`$ splits the three inscribed $`16`$-cell frames as $`\mathbf{3}_{\mathrm{frame}} = A_{1g} \oplus E_g`$ rather than three identical copies, while the $`216`$-element affine group $`\mathrm{ASL}(2, 3)`$ acting on the $`9`$-state role plane splits $`\mathbb{C}^9 = \mathbf{1} \oplus \mathbf{8}`$ irreducibly rather than $`\mathbf{3}_C \otimes \mathbf{3}_{\mathrm{gen}}`$, forbidding any invariant $`3 \times 3`$ foliation.

A sharper geometric mechanism arises when outer $`D_4`$ triality acts on an internal compact $`D_4`$ orbifold fiber $`T^4_{D_4}/\langle L(q_3) \rangle`$ threaded by a quantized magnetic flux . Left multiplication by the unit Hurwitz quaternion $`q_3 = \frac{1}{2}(-1 + i + j + k)`$ defines an exact integer outer-triality automorphism $`M_{D_4} \in \mathrm{SL}(4, \mathbb{Z})`$ satisfying $`M_{D_4}^3 = I_4`$ and $`\det(M_{D_4} - I_4) = 9`$, isolating nine fixed points on the $`D_4`$ torus. Up to sign, there exists a unique primitive ($`\gcd = 1`$) antisymmetric K\"ahler flux $`F_{\mathrm{prim}}`$ invariant under both $`M_{D_4}`$ and the $`24`$-element right binary tetrahedral group $`2T_R = \mathrm{SL}(2, 3)`$, obeying $`\det(F_{\mathrm{prim}}) = 36`$ and total Pfaffian chirality $`\operatorname{\mathrm{Pf}}(n F_{\mathrm{prim}}) = 6 n^2`$ for integer flux quantum $`n \in \mathbb{Z}`$.

**Theorem (Primitive K\"ahler Flux and Three Generations).** 

On the outer-triality orbifold $`T^4_{D_4}/\langle L(q_3) \rangle`$ threaded by primitive flux $`n F_{\mathrm{prim}}`$ ($`n \in \mathbb{Z}`$) :

- From $`\det(n F_{\mathrm{prim}}) = (6 n^2)^2`$ and the fixed-point Lefschetz trace $`L(q_3) = -\det(M_{D_4} - I_4)/3 = -3`$, the $`\mathbb{Z}_3`$ character-projected chiral indices across orbifold sectors $`(q = 0, 1, 2)`$ obey

$

\operatorname{ind}_0(n) = 2 n^2 - 2,
 
\operatorname{ind}_1(n) = \operatorname{ind}_2(n) = 2 n^2 + 1,
 
\operatorname{ind}_0(n) + 2\operatorname{ind}_1(n) = 6 n^2.

$

- Untwisted-sector anomaly cancellation $`\operatorname{ind}_0(n) = 0`$ holds if and only if $`|n| = 1`$, forcing exact three-generation multiplicity $`\operatorname{ind}(n = \pm 1) = (0, 3, 3)`$ and total chirality $`6`$.
- Deriving the $`Q_8 < 2T_R`$ doublet count from the $`\mathbb{F}_2^4`$ Arf-$`1`$ cocycle proves that every even flux quantum $`n = 2m`$ (including $`n = 0`$) carries an odd number of $`Q_8`$ doublets and fails Witten's global $`\mathbb{Z}_2`$ parity check, while every odd $`n = 2m + 1`$ clears parity. Among allowed odd quanta, the classical Yang-Mills action $`S_{\mathrm{YM}}(n) = c_0 n^2`$ opens an exact $`+8 c_0`$ action gap between $`|n| = 1`$ and the next odd sector $`|n| = 3`$.
- Across all $`7`$ conjugacy classes of $`2T_R = \mathrm{SL}(2, 3)`$, Atiyah-Segal-Singer Lefschetz traces decompose the three zero modes into $`V_{q=1} = \mathbf{1} \oplus \mathbf{2}''`$ and $`V_{q=2} = \mathbf{1}' \oplus \mathbf{2}`$, with only the $`\mathbf{1}`$ singlet of $`V_{q=1}`$ nonvanishing at the fixed-point origin and $`V_{q=2}`$ vanishing at all nine fixed points.

Direct exact diagonalization of a strictly one-hop $`24`$-root $`D_4`$ overlap Dirac operator on the $`81`$-site torus $`D_4 / 3 D_4`$ confirms every link Peierls phase lies inside $`\mathbb{Z}[\zeta_9]`$ ($`\zeta_{18}^k`$ powers) and reproduces the exact plateau $`\operatorname{ind} = (0, 3, 3)`$ with $`V_{q=1} = \mathbf{1} \oplus \mathbf{2}''`$, while the $`F = 0`$ control reverts to the unfluxed K3 orbifold surface index $`(-2, +1, +1)`$. This construction lives explicitly on an internal four-dimensional $`D_4`$ fiber beyond the unmodified four-dimensional bare honeycomb update alone.

### Spinors and Statistics

Realizing half-integer spinors and fermionic exchange antisymmetry on a ternary substrate meets a sharp parity barrier before it succeeds. Any odd Hilbert-space dimension $`n`$ forbids anticommuting involutions ($`X^2 = Z^2 = I`$, $`X Z + Z X = 0`$), because taking determinants gives

$

\det(X Z) \;=\; \det(-Z X) \;=\; (-1)^n \det(X Z) \;=\; -\det(X Z),

$

forcing $`2\det(X)\det(Z) = 0`$. Since $`3^k`$ is odd for every $`k \in \mathbb{N}`$, pure ternary Fock spaces cannot host full-space Clifford spinor operators without an even-dimensional double-cover extension .

The geometric $`24`$-cell supplies that double cover directly through the Hurwitz binary tetrahedral group $`2T = \mathrm{SL}(2, 3) = \langle Q_8, h \rangle`$ of order $`24`$. Its faithful two-dimensional spinor representation maps the central $`2\pi`$ rotation to $`\rho_2(-1) = -I_2`$ ($`J_2^2 = -I_2`$, $`J_2^4 = I_2`$), contrasting sharply with its three-dimensional vector representation $`\rho_3(-1) = +I_3`$.

Turning local spinors into multi-particle fermions on the flat three-dimensional cubic horosphere $`\{4, 3, 4\}`$ then follows exact three-dimensional Chen-Kapustin-Radicevic (CKR) $`\mathbb{Z}_2`$ bosonization . On a periodic $`3 \times 3 \times 3`$ cubic torus ($`27`$ vertices, $`81`$ edges), dressing hopping operators $`S_e`$ with $`\mathbb{Z}_2`$ gauge fluxes $`G_p`$ around every plaquette satisfies

$

\{S_e, S_{e'}\} = 0 \text{ (shared endpoint)},
 
\{S_e, P_v\} = 0 \iff v \in \partial e,
 
[G_p, S_e] = 0,
 
\prod_{p \in \partial c} G_p = +I

$

on all $`27`$ elementary cubes. Evaluating the six-step dynamical-phase-cancelled T-junction exchange sequence on the $`8`$-dimensional Fock space over $`\mathbb{Z}[i]`$ yields exact fermionic antisymmetry $`E_{\mathrm{ex}} |1, 1, 0\rangle = -|1, 1, 0\rangle`$ alongside Pauli exclusion $`H_{\mathrm{hop}} |1, 1\rangle = 0`$, contrasted against the naive bosonic control $`+|1, 1, 0\rangle`$.

### Electroweak Symmetry Breaking

Giving masses to the $`W^\pm`$ and $`Z^0`$ bosons while keeping the photon strictly massless and protecting the tree-level custodial relation $`\rho = M_W^2 / (M_Z^2 \cos^2\theta_W) = 1`$ sharply discriminates between candidate symmetry-breaking cosets. In gauge-Higgs unification (Hosotani) and Fr\"ohlich-Morchio-Strocchi (FMS) realizations, embedding the electroweak sector inside the custodial coset $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ works cleanly, whereas a naive $`\mathrm{SU}(3)_W`$ embedding fails outright . Table (referenced section) collects the complete algebraic skeleton alongside its explicit negative controls and open boundaries.

*Summary of algebraic unification, three-generation, spinor, and electroweak structures contrasted against explicit negative controls and open boundaries .*

\setlength{\tabcolsep}{4.0pt}

ll>{\raggedright\arraybackslash}X>{\raggedright\arraybackslash}X@{}}

Sector & Certified Structure & Negative Control / Exclusion & Open Boundary 

$`16`$-Weyl & $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$, $`6/6`$ anomalies, $`\sin^2\theta_W = 3/8`$ & Quark-only $`3`$ doublets fails Witten parity & Derivation of $`G_{\mathrm{SM}}`$ from bare $`U`$ 

Unification & 2-loop PS $`M_{\mathrm{PS}} = 1.436 \times 10^{11} \mathrm{GeV}`$, $`\tau_p \approx 9.3 \times 10^{34} \mathrm{yr}`$ & Minimal $`\mathrm{SU}(5)`$ ($`7.14 \times 10^{23} \mathrm{yr}`$) ruled out & 3-for-3 inversion and heavy threshold masses 

Generations & $`D_4`$ triality + $`|n| = 1`$ flux, $`+8 c_0`$ gap, $`\mathbf{1} \oplus \mathbf{2}''`$ & Even $`n`$ fails $`Q_8`$ parity, $`F = 0`$ gives $`(-2, 1, 1)`$ & Compact $`T^4_{D_4}`$ internal fiber beyond 4D $`U`$ 

Spin/Stat & $`2T = \mathrm{SL}(2, 3)`$ + 3D $`\{4,3,4\}`$ CKR ($`\prod G_p = +I`$) & Pure ternary $`3^k`$ forbids Clifford involutions & Dynamical link-field upgrade on bare $`U`$ 

EWSB/Higgs & $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ $`\rho = 1`$, Sirlin $`\Delta r`$, GIM, $`592`$-dim positive semidefinite & $`\mathrm{SU}(3)_W`$ fails ($`\rho^2 = 4/3`$, $`\sin^2\theta_W = 3/4`$) & Full $`\mathrm{SO}(10)`$ quartic tensor & doublet-triplet split 

**Theorem (Custodial Breaking, GIM Cancellation, and Higgs Stability).** 

For electroweak Wilson lines, unitary $`3 \times 3`$ quark mixing, and the broken-phase $`\mathrm{SO}(10)`$ scalar Hessian :

- On the real $`5 \times 5`$ antisymmetric Lie algebra $`\mathfrak{so}(5) = \mathfrak{su}(2)_L \oplus \mathfrak{su}(2)_R \oplus (\mathbf{2}, \mathbf{2})`$, define the photon and unnormalized neutral-weak generators $`T_\gamma = L_0 + R_0`$ and $`T_Z = g^2 L_0 - g'^2 R_0`$. Conjugating by any continuous Wilson-line rotation $`W(\theta) \in \mathrm{SO}(5)`$ leaves the photon strictly massless ($`\Delta(\theta, T_\gamma) = 0`$) and produces exact Frobenius mass norms

$

\|\Delta(\theta, g L_0)\|_F^2 = 8 g^2 \sin^2(\theta/2),
 
\frac{\|\Delta(\theta, T_Z)\|_F^2}{g^2 + g'^2} = 8 (g^2 + g'^2) \sin^2(\theta/2),
 
\rho = 1.

$

Conversely, $`3 \times 3`$ $`\mathrm{SU}(3)_W`$ breaking forces tree-level $`\sin^2\theta_W = 3/4 \neq 3/8`$ and continuous custodial violation $`\rho_{\mathrm{SU}(3)}^2(\theta) = 1/\cos^2(\theta/2)`$ (giving $`4/3`$ at $`\theta = \pi/3`$).
- Exact radiative electroweak matching obeys Sirlin's identity  alongside $`1/M_{\mathrm{KK}}^2`$ decoupling for custodial Kaluza-Klein modes:

$

M_W^2\left(1 - \frac{M_W^2}{M_Z^2}\right)(1 - \Delta r) \;=\; \frac{\pi \alpha_0}{\sqrt{2}  G_F}.

$

- For any $`3 \times 3`$ unitary Cabibbo-Kobayashi-Maskawa (CKM) matrix and flavor-changing transitions $`a \neq b`$, linear penguin amplitudes vanish identically, and general two-index box kernels $`B_{ij} = B_0 + f_i + g_j + \delta B_{ij}`$ reduce strictly to the GIM double difference :

$

\sum_{i,j} U_{ia}^* U_{ib} U_{jc}^* U_{jd} B_{ij} \;=\; \sum_{i,j} U_{ia}^* U_{ib} U_{jc}^* U_{jd}\bigl(\delta B_{ij} - \delta B_{i0} - \delta B_{0j} + \delta B_{00}\bigr).

$

- In the broken-phase $`\mathrm{SO}(10) \to \mathrm{PS} \to \mathrm{SM} \to \mathrm{SU}(3)_C \times U(1)_{\mathrm{em}}`$ scalar sector containing $`592 = 10 + 252 + 210 + 120`$ real components, exactly $`36 = 24 + 9 + 3`$ modes form the zero-eigenvalue Goldstone subspace and $`556`$ modes form the physical scalar spectrum, with positive-semidefinite (PSD) effective Hessian certified by $`\lambda_{HS}^2 < \lambda_H \lambda_S`$ (and a tachyonic negative control at $`\lambda_H < 0`$).

> **Scope (Algebraic Skeleton Versus Dynamical Matter):** Table (referenced section) marks the boundary plainly. Charge quantization, anomaly cancellation, $`3B + L`$ proton protection, three-generation orbifold indexing, 3D bosonization, custodial $`\rho = 1`$, GIM cancellation, and broken-phase Hessian stability are proved algebraically in Lean 4. Continuous non-Abelian gauge dynamics from the unmodified bare beat, full $`\mathrm{SO}(10)`$ quartic tensor assembly with doublet-triplet splitting, and zero-input fermion Yukawa hierarchies remain open.

Even with the exact $`16`$-Weyl quantum numbers and three-generation index established algebraically, placing chiral fermions onto a discrete four-dimensional lattice immediately runs into the Nielsen-Ninomiya doubling theorem. Every naive discrete walk spawns mirror partners of opposite handedness, forcing Neuberger overlap operators, five-dimensional domain walls, and non-perturbative mirror-gapping audits in Chapter (referenced section).

---

## Chiral Lattice Mirrors

Chapter (referenced section) secured the $`16`$-Weyl $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ multiplet, six-fold anomaly cancellation, and three-generation orbifold index algebraically, yet placing chiral fermions onto a discrete four-dimensional lattice triggers an immediate obstruction. By the Nielsen-Ninomiya doubling theorem , every strictly finite-range lattice fermion operator preserving naive chiral symmetry creates equal numbers of left-handed and right-handed massless cones across the Brillouin zone, turning any chiral gauge coupling into a vector-like theory.

Resolving doubling through exponentially localized Ginsparg-Wilson overlap operators  or five-dimensional Kaplan-Shamir domain-wall slabs  separates the wanted left-handed Weyl mode onto one wall and its opposite-chirality mirror partner onto the opposite wall. Removing the mirror fermion without breaking chiral gauge symmetry requires anomaly-matching multi-fermion symmetric mass generation (SMG) . As Golterman and Shamir emphasized , opening a single-particle gap through a Luttinger zero $`G_1(0) = 0`$ with vanishing bilinear condensates is never enough on its own, because strong interactions can still leave light or massless composite mirror fermions carrying the exact same gauge charges. This chapter audits both the Brillouin-zone doubling geometry on $`D_4^*`$ and every accessible composite mirror channel under dynamical gauge fluxes, while drawing an unmistakable boundary around what remains open in infinite-volume four-dimensional chiral gauge theory.

> **Intuition (Why Freezing Single Mirror Particles Cannot Exclude Composite Mirrors):** A periodic lattice acts like a hall of mirrors for quantum waves. Moving to a five-dimensional slab isolates the physical left-handed wave on the front wall and pushes its unwanted right-handed partner to the back wall. Turning on a strong local multi-particle interaction on the back wall can lock individual mirror particles out of low energy without breaking gauge symmetry, creating a zero in the single-particle response instead of an ordinary mass pole. Yet blocking single particles never rules out three or five mirror particles binding into a light composite molecule carrying the same gauge charge. Reliable mirror audits therefore measure single-particle, three-fermion, and five-fermion spectra directly across the entire Brillouin zone and calibrate the detector against an explicit bound-state control that forces a light composite pole into view.

### Doubling Obstruction

Strict one-hop locality on four-dimensional $`D_4`$ yields exact rotational isotropy at low momentum while inevitably multiplying massless cones across the Brillouin zone. Passing from a one-hop chiral walk to an exponentially localized Ginsparg-Wilson unitary or a five-dimensional $`D_4^*`$ slab lifts every extra cone into the bulk while exposing an explicit bulk mass tension under left-only gauging.

On the $`24`$ unit-normalized $`D_4`$ roots $`u_a = r_a/\sqrt{2}`$ embedded as unit quaternions $`q_a \in \mathrm{SU}(2)`$, the strictly one-hop $`24`$-port $`2T`$-spinor walk $`U_{24,2T} = S_{D_4} C_{2T}`$ acts on $`\mathbb{C}^{24} \otimes \mathbb{C}^2`$ with exact kinetic vector $`S_\mu(k) = \frac{1}{3}\sin(k_\mu)\sum_{\nu \ne \mu}\cos(k_\nu)`$. Because the fourth-rank $`D_4`$ root tensor obeys the exact isotropic identity

$

\sum_{r \in \Phi(D_4)} r_\mu (r \cdot k)^3 = 12 k_\mu \sum_{\nu=0}^{3} k_\nu^2,

$

the low-momentum expansion $`S_\mu(k) = k_\mu(1 - |k|^2/6) + O(k^5)`$ carries zero $`O(a^2)`$ cubic anisotropy. Yet unbroken naive chirality obeys the Nielsen-Ninomiya theorem  and produces $`72`$ isolated massless zeros of $`S_\mu(k)`$ across six symmetry orbits ($`1 + 4 + 3 + 8 + 32 + 24`$) in the four-dimensional $`D_4`$ Brillouin zone .

Replacing the strictly one-hop coin with the Ginsparg-Wilson unitary $`V_{\mathrm{GW}}(k; m_0)`$ defines the Neuberger overlap operator $`D_{\mathrm{ov}} = m_0(I_4 - V_{\mathrm{GW}})`$ satisfying 

$

\gamma_5 V_{\mathrm{GW}} \gamma_5 = V_{\mathrm{GW}}^\dagger,
 
\gamma_5 D_{\mathrm{ov}} + D_{\mathrm{ov}} \gamma_5 = \frac{1}{m_0} D_{\mathrm{ov}} \gamma_5 D_{\mathrm{ov}},
 
\Bigl(1 - \frac{a}{m_0}\Bigr)^2 + \Bigl(\frac{b}{m_0}\Bigr)^2 = 1

$

for every eigenvalue $`a + i b`$ of $`D_{\mathrm{ov}}`$. Inside the physical mass window $`0 < m_0 < 2`$, all $`71`$ doubler points carry Wilson term $`\Delta_0(k)/2 \ge 2 > m_0`$ and lift cleanly to $`D_{\mathrm{ov}} = 2 m_0 I_4`$, leaving a single massless chiral Dirac cone at $`k = 0`$. Across distinct $`W(F_4)`$ momentum orbits at $`|k| = 0.2`$, $`V_{\mathrm{GW}}`$ cuts fractional dispersion anisotropy by $`502\times`$ relative to hypercubic $`\mathbb{Z}^4`$ ($`6.556 \times 10^{-6}`$ scaling as $`O(a^{3.93})`$ on $`D_4`$ versus $`3.290 \times 10^{-3}`$ scaling as $`O(a^{1.94})`$ on $`\mathbb{Z}^4`$) while keeping exact $`W(F_4)`$ self-duality to $`2.8 \times 10^{-17}`$.

Unfolding the overlap operator into an explicit fifth dimension yields the five-dimensional $`D_4^*`$ Kaplan-Shamir domain-wall slab  of thickness $`L_s`$ with bulk mass $`M_5 \in (0, 1)`$ and decay factor $`r = 1 - M_5`$. Physical left-handed modes localize on the front wall as $`\phi_L(s) \propto r^s`$, mirror right-handed modes localize on the back wall as $`\phi_R(s) \propto r^{L_s - 1 - s}`$, and the free residual wall-to-wall mixing falls exponentially as $`m_{\mathrm{res}}(L_s) \propto r^{L_s}`$ (at $`M_5 = 0.6`$, $`r = 0.4`$, $`m_{\mathrm{res}}(8)/m_{\mathrm{res}}(6) = r^2 = 0.160000`$). Direct matrix audits on a gauged slab expose an essential boundary right away: while pure kinetic links support exact left-only covariance $`W_{\mathrm{chiral}}(U_e) = P_L \otimes U_e + P_R \otimes I_2`$, the five-dimensional bulk Kaplan-Shamir mass term couples $`L(s)`$ directly to $`R(s)`$, so exact slab gauge covariance holds under vector-like gauging ($`U_L = U_R`$, error $`0.0`$) whereas naive left-only gauging breaks bulk mass invariance immediately (Frobenius error $`15.26`$).

### Symmetric Mirror Gapping

To decouple the unwanted mirror mode on the back wall ($`s = L_s - 1`$) without breaking chiral gauge symmetry, every fermion bilinear mass term $`\bar{\psi}\psi`$ must remain strictly zero. Symmetric mass generation replaces bilinears with an anomaly-matching multi-fermion interaction whose single-particle propagator opens a gap through a zero-frequency self-energy pole rather than a symmetry-breaking condensate .

In $`3+1\mathrm{D}`$, the minimal anomaly-free chiral generation is the $`16`$-Weyl $`\mathrm{Spin}(10)`$ spinor audited in Chapter (referenced section) (where omitting $`e_R^c`$ leaves cubic hypercharge anomaly $`-216 \ne 0`$ and omitting $`\nu_R^c`$ leaves cubic $`3(B-L)`$ anomaly $`-27 \ne 0`$). On one site of the mirror boundary carrying eight Majorana modes (four complex fermions organized as two fundamental $`\mathrm{SU}(2)`$ doublets, Hilbert dimension $`2^4 = 16`$), the $`14`$-term $`D_4`$ Cayley four-form $`\mathrm{Spin}(7)`$ interaction $`H_{\mathrm{Cayley}}`$ built from the seven Fano triples and their seven dual complements obeys the exact cubic minimal polynomial 

$

H_{\mathrm{Cayley}}\bigl(H_{\mathrm{Cayley}} + 14 I_{16}\bigr)\bigl(H_{\mathrm{Cayley}} - 2 I_{16}\bigr) = 0.

$

Its unique frustration-free singlet ground state $`|\Omega_{16}\rangle = |0110\rangle - |1001\rangle`$ sits at eigenvalue $`-14`$ with single-particle gap $`\Delta_0 = 14`$ and even-sector gap $`16`$. Across all $`28`$ Majorana bilinears $`i\gamma_a\gamma_b`$, $`\langle\Omega_{16}|i\gamma_a\gamma_b|\Omega_{16}\rangle = 0`$ identically, and $`H_{\mathrm{Cayley}}`$ commutes identically (error $`0.0`$) with every group element of both $`Q_8`$ and the binary tetrahedral group $`2T = \mathrm{SL}(2, 3)`$.

Distinguishing genuine symmetric gapping from both ordinary Dirac mass generation and hidden light composite mirror states relies on exact spectral identities formalized in Lean 4 .

**Theorem (Luttinger Zero and Composite K\"all\'en-Lehmann Bounds).** 

Let $`\Delta, \eta > 0`$, $`m \ne 0`$, and let $`w_n \ge 0`$, $`E_n \in \mathbb{R}`$ ($`1 \le n \le M`$) be finite-spectrum K\"all\'en-Lehmann weights for a composite fermion operator $`\Psi_{\mathrm{comp}}`$ with broadened spectral density

$

\rho_{\mathrm{comp}}(\omega, \eta) = \frac{1}{\pi}\sum_{n=1}^{M} w_n \frac{\eta}{(\omega - E_n)^2 + \eta^2}.

$

Then:

- A zero-frequency self-energy pole $`\Sigma(\omega) = \Delta^2/\omega`$ yields the exact single-particle propagator $`G(\omega) = (\omega - \Delta^2/\omega)^{-1} = \omega/(\omega^2 - \Delta^2)`$ with exact Luttinger zero $`G(0) = 0`$, odd parity $`G(-\omega) = -G(\omega)`$, imaginary-frequency ceiling $`|G(i\eta)|^2 \le 1/(4\Delta^2)`$, and Ward derivative $`d G^{-1}/d\omega = 1 + \Delta^2/\omega^2`$ (breaking the naive bare vertex $`\Gamma_{\mathrm{bare}} = 1`$), whereas a Dirac bilinear mass gives $`G_{\mathrm{mass}}(0) = -1/m \ne 0`$.
- Everywhere on $`\mathbb{R}`$, $`\rho_{\mathrm{comp}}(\omega, \eta) \ge 0`$. Any composite eigenstate at energy $`E_k`$ enforces a lower peak bound, while gapping every composite state above $`|E_n| \ge \Delta`$ enforces a strict mid-gap upper ceiling for $`|\omega| \le \Delta/2`$:

$

\rho_{\mathrm{comp}}(E_k, \eta) \ge \frac{w_k}{\pi\eta},
 
\rho_{\mathrm{comp}}(\omega, \eta) \le \frac{4\eta}{\pi\Delta^2}\sum_{n=1}^{M} w_n.

$

**Proof.** 
Simplifying $`(\omega - \Delta^2/\omega)^{-1} = \omega/(\omega^2 - \Delta^2)`$ gives $`G(0) = 0`$, odd parity, and the derivative identity directly, while $`(\eta^2 - \Delta^2)^2 \ge 0`$ implies $`\eta^2/(\eta^2 + \Delta^2)^2 \le 1/(4\Delta^2)`$. In (referenced equation), dropping non-$`k`$ nonnegative terms gives the lower bound at $`\omega = E_k`$, and $`|E_n| \ge \Delta`$ with $`|\omega| \le \Delta/2`$ gives $`(\omega - E_n)^2 \ge \Delta^2/4`$, yielding the right inequality in (referenced equation).

Equation (referenced equation) provides an unmistakable pass/fail spectral contrast scaling quadratically as $`(\Delta/\eta)^2`$ whenever a light composite mirror state drops into the mid-gap window. We evaluate this diagnostic directly on two interacting gauged benchmarks: the $`1+1\mathrm{D}`$ Abelian $`3\text{-}4\text{-}5\text{-}0`$ ring and the $`3+1\mathrm{D}`$ $`D_4^*`$ slab coupled to multi-site gauged $`\mathrm{SU}(2)`$/$`\mathrm{Spin}(7)`$ mirror clusters.

### Abelian Ring Audits

Before tackling non-Abelian four-dimensional slabs, the $`1+1\mathrm{D}`$ Wang-Wen $`3\text{-}4\text{-}5\text{-}0`$ chiral model  provides an exact testbed in which gauge symmetry forbids every fermion bilinear completely. Direct sparse Lanczos diagonalization of a live-gauged four-site ring verifies composite gapping while simultaneously uncovering two subtle finite-volume obstructions that naive mean-field arguments miss.

Assign four complex Weyl fermions $`(c_0, c_1, c_2, c_3)`$ $`U(1)`$ charges $`q = (3, 4, 5, 0)`$ and chiralities $`\chi = (+1, +1, -1, -1)`$ ($`K = \mathrm{diag}(1, 1, -1, -1)`$), paired with the dual anomaly-free charge $`q_{\mathrm{dual}} = (0, 5, 4, 3)`$ and the two Wang-Wen six-fermion null vectors $`\ell_1 = (1, -2, 1, 2)`$ and $`\ell_2 = (2, 1, -2, 1)`$.

**Theorem ($`3\text{-}4\text{-}5\text{-}0`$ Anomaly and Null-Space Obstruction).** 

For the $`1+1\mathrm{D}`$ $`3\text{-}4\text{-}5\text{-}0`$ charge assignment :

- Gauge and gravitational anomalies cancel identically ($`3^2 + 4^2 - 5^2 - 0^2 = 0`$ and $`\sum_a \chi_a = 0`$), and no gauge-invariant Dirac or pairing bilinear exists ($`q_a \pm q_b \ne 0`$).
- Both six-fermion vectors satisfy $`\ell_\alpha \cdot q = \ell_\alpha \cdot q_{\mathrm{dual}} = 0`$ and commuting Haldane null-vector orthogonality:

$

\ell_1^T K \ell_1 \;=\; \ell_2^T K \ell_2 \;=\; \ell_1^T K \ell_2 \;=\; 0.

$

- Dropping the second operator ($`g_2 = 0`$) leaves the residual charge $`Q_{\mathrm{extra}} = (1, 0, -1, 0)`$ strictly conserved because $`Q_{\mathrm{extra}} \cdot \ell_1 = 0`$ whereas $`Q_{\mathrm{extra}} \cdot \ell_2 = 4 \ne 0`$. Together $`\{\ell_1, \ell_2\}`$ span the full two-dimensional charge-neutral lattice:

$

5v \;=\; (v_0 - 2v_1) \ell_1 + (2v_0 + v_1) \ell_2.

$

**Proof.** 
Finite integer arithmetic verifies every anomaly sum, pairwise inequality $`q_a \pm q_b \ne 0`$, Haldane inner product, and $`Q_{\mathrm{extra}} \cdot \ell_\alpha`$. Solving $`3v_0 + 4v_1 + 5v_2 = 0`$ and $`5v_1 + 4v_2 + 3v_3 = 0`$ over $`\mathbb{Z}`$ yields the exact span identity.

Placing $`(c_0, c_1, c_2, c_3)`$ on a four-site ring ($`16`$ fermion modes, $`65{,}536`$ states, $`1{,}360`$-dimensional half-filled neutral sector $`(Q_1, Q_2) = (24, 24)`$) with point-split gauged Wang-Wen operators $`O_1(x, A)`$ and $`O_2(x, A)`$ preserves inhomogeneous local $`U(1)`$ gauge invariance to $`6.36 \times 10^{-16}`$. Table (referenced section) records deterministic sparse Lanczos Lehmann measurements across antiperiodic boundary conditions (APBC), periodic boundary conditions (PBC), the unbalanced control ($`g_2 = 0`$), and dynamical $`\mathbb{Z}_8`$ flux weighting $`W(\Phi_m) \propto \exp(\beta_g\cos\Phi_m - \frac{1}{2}E_0(\Phi_m))`$ .

*Sparse Lanczos Lehmann audit of the $`L = 4`$ ($1{,*
360$-dim neutral sector) gauged $`1+1\mathrm{D}`$ $`3\text{-}4\text{-}5\text{-}0`$ ring ($`\eta = 0.05`$) . Every bilinear and pairing condensate vanishes identically ($`0.0`$), and $`|\operatorname{\mathrm{Re}} G_1(0)| \le 6.3 \times 10^{-15}`$ throughout the gapped regime.}

\setlength{\tabcolsep}{3.4pt}

lccccccc@{}}

Regime & $`E_1 - E_0`$ & $`\Delta_1`$ & $`\Delta_{3f}^{(q=2)}`$ & $`\Delta_{3f}^{(q=3)}`$ & $`\Delta_{5f}`$ & $`A_1(0)`$ & $`\operatorname{Var}(Q_{\mathrm{extra}})`$ 

APBC, $`g = 0.0`$ & $`2.828`$ & $`1.414`$ & $`4.243`$ & $`4.243`$ & $`7.071`$ & $`7.95 \times 10^{-3}`$ & $`5.8 \times 10^{-32}`$ 

APBC, $`g = 2.0`$ & $`1.668`$ & $`1.643`$ & $`2.748`$ & $`4.028`$ & $`1.643`$ & $`5.40 \times 10^{-3}`$ & $`0.869`$ 

APBC, $`g = 6.0`$ & $`0.0386`$ & $`4.519`$ & $`7.788`$ & $`8.529`$ & $`4.519`$ & $`3.79 \times 10^{-4}`$ & $`3.935`$ 

APBC, $`g = 16.0`$ & $`0.00208`$ & $`11.697`$ & $`20.408`$ & $`22.198`$ & $`11.697`$ & $`5.62 \times 10^{-5}`$ & $`3.994`$ 

PBC, $`g = 0.0`$ & $`1.8 \times 10^{-15}`$ & $`0.000`$ & $`0.000`$ & $`2.000`$ & $`4.000`$ & $`3.185`$ & $`6.1 \times 10^{-33}`$ 

PBC, $`g = 6.0`$ & $`3.9 \times 10^{-14}`$ & $`4.476`$ & $`7.423`$ & $`8.243`$ & $`4.476`$ & $`5.65 \times 10^{-4}`$ & $`1.050`$ 

Unbal.\ ($`g_1\{=\}6, g_2\{=\}0`$) & $`5.444`$ & $`4.500`$ & $`12.472`$ & $`13.903`$ & $`20.698`$ & $`6.30 \times 10^{-4}`$ & $`9.0 \times 10^{-32}`$ 

$`\mathbb{Z}_8`$ avg., $`\beta_g = 0.0`$ & $`\langle\cos\Phi\rangle = 0.002`$ & $`4.156`$ & \multicolumn{3}{c}{$`\langle\Delta_{\mathrm{comp}}\rangle = 4.837`$ ($`\min_\Phi = 3.474`$)} & \multicolumn{2}{c}{$`\langle|\operatorname{\mathrm{Re}} G_1(0)|\rangle = 5.2 \times 10^{-16}`$} 

$`\mathbb{Z}_8`$ avg., $`\beta_g = 4.0`$ & $`\langle\cos\Phi\rangle = 0.905`$ & $`4.280`$ & \multicolumn{3}{c}{$`\langle\Delta_{\mathrm{comp}}\rangle = 4.335`$ ($`\min_\Phi = 3.474`$)} & \multicolumn{2}{c}{$`\langle|\operatorname{\mathrm{Re}} G_1(0)|\rangle = 3.6 \times 10^{-16}`$} 

Balanced interaction at $`g = 6.0`$ under PBC lifts both the gapless elementary zero modes ($`\Delta_1: 0 \to 4.476`$) and the gapless three-fermion composite $`\Psi_{3f}^{(q=+2)} = c_0^\dagger c_1^\dagger c_2`$ ($`\Delta_{3f}^{(q=2)}: 0 \to 7.423`$), locks charge-matched five-fermion composites cleanly to $`\Delta_{5f} = \Delta_1`$, keeps zero condensates everywhere, and sustains $`\min_\Phi \Delta_{\mathrm{comp}} = 3.474`$ under dynamical $`\mathbb{Z}_8`$ flux backreaction. Simultaneously, the exact spectrum exposes two candid obstructions: inside $`(Q_1, Q_2) = (24, 24)`$, strong-coupling competition between $`O_1`$-dominated and $`O_2`$-dominated dimers collapses the neutral excitation gap $`E_1 - E_0`$ monotonically to $`0.00208`$ at $`g = 16`$ (and $`3.9 \times 10^{-14}`$ under PBC), while turning off $`O_2`$ reproduces Theorem (referenced section) dynamically by freezing $`\operatorname{Var}(Q_{\mathrm{extra}}) = 9.0 \times 10^{-32}`$ against $`3.935`$ when balanced.

### Domain-Wall Slab Spectra

Auditing only the zero-momentum point $`\Gamma = (0, 0, 0)`$ of a domain-wall slab can never rule out light doublers or mid-gap states hiding elsewhere in momentum space. Moving to three-plus-one dimensions, we couple the mirror boundary ($`s = L_s - 1`$) of an $`L_s \in \{6, 8\}`$ $`D_4^*`$ Kaplan-Shamir slab ($`M_5 = 0.6`$, $`r = 0.4`$) directly to an exact $`256`$-dimensional ($`128`$ even plus $`128`$ odd) interacting two-site $`\mathrm{Spin}(7)`$ mirror cluster over non-Abelian $`Q_8`$ ($`64`$ link pairs) and $`2T = \mathrm{SL}(2, 3)`$ ($`576`$ link pairs) ensembles .

Coupling the two mirror sites through $`M(U_1, U_2) = t_1 U_1 + t_2 U_2`$ ($`t_1 = 0.25`$, $`t_2 = 0.20`$) produces a holonomy-dependent mirror self-energy $`\Sigma_{\mathrm{mir}}(\omega, W)`$ ($`W = U_1 U_2^\dagger`$) and genuine three-fermion composite propagators in both on-site ($`c_0^\dagger c_1^\dagger c_2`$) and inter-site channels. Dynamical ensemble averaging uses the strictly gauge-invariant Wilson-loop weight

$

W_{\mathrm{slab}}(U_1, U_2) \propto \exp\!\Bigl(\frac{\beta_g}{2}\operatorname{Re}\operatorname{Tr}(U_1 U_2^\dagger) - \frac{1}{2} E_0(U_1 U_2^\dagger)\Bigr),

$

which depends exclusively on the gauge-invariant conjugacy class of $`W = U_1 U_2^\dagger`$ and removes gauge-fixing bias across equivalent link pairs. Across the three-dimensional spatial Brillouin zone $`\mathrm{BZ}(D_4^*)`$, the twelve positive $`D_4`$ roots $`\Phi_+`$ determine the Kaplan-Shamir decay factor and spatial Weyl kinetic vector:

$

r(k_3) = 1 - M_5 + \frac{1}{6}\sum_{a \in \Phi_+}\bigl(1 - \cos(a \cdot k_3)\bigr),
 
s_\mu(k_3) = \frac{1}{6}\sum_{a \in \Phi_+} a_\mu \sin(a \cdot k_3).

$

Left-wall localization requires $`|r(k_3)| < 1`$, whereas $`r(k_3) > 1`$ drives states exponentially into the five-dimensional bulk. Evaluating the full $`8 L_s \times 8 L_s`$ coupled slab propagator across the $`64`$-point three-dimensional grid $`k_3 \in \{0, \pi/2, \pi, 3\pi/2\}^3`$ covers all seven nonzero time-reversal-invariant (TRIM) doubler corners ($`X, M, R`$) alongside the low-momentum Weyl cone (Table (referenced section)).

*Three-dimensional $`64`$-point $\mathrm{BZ*
(D_4^*)$ doubler audit ($`L_s = 8`$, $`g_{\mathrm{SMG}} = 0.15`$, $`W = +I`$) and strictly gauge-invariant Wilson-loop (referenced equation) slab sweeps over $`Q_8`$ and $`2T`$ .}

\setlength{\tabcolsep}{2.6pt}

>{\raggedright\arraybackslash}X cccccc@{}}

**Panel A: 3D $`\mathrm{BZ}(D_4^*)`$ Weyl-cone dispersion vs. all $`7`$ TRIM doubler corners ($`L_s = 8`$)** 

Momentum $`k_3 \in \mathrm{BZ}(D_4^*)`$ & $`r(k_3)`$ & $`\omega_{\mathrm{pole}}`$ & $`Z_{\mathrm{pole}}`$ & $`A_{\mathrm{phys}}(0)`$ & $`|G_{\mathrm{mir}}(0)|`$ & Status 

$`\Gamma = (0, 0, 0)`$ & $`0.400`$ & $`0.0000`$ & $`0.8400`$ & $`8.914`$ & $`2.38\{\times\}10^{-4}`$ & Physical Weyl pole 

Cone $`(0.15, 0.15, 0.15)`$ & $`0.434`$ & $`0.2569`$ & $`0.8120`$ & $`0.118`$ & $`2.38\{\times\}10^{-4}`$ & Dispersing Weyl cone 

Half-BZ $`(\pi/2, \pi/2, \pi/2)`$ & $`2.400`$ & $`0.0000`$ & $`1.94\{\times\}10^{-7}`$ & $`1.85\{\times\}10^{-3}`$ & $`2.38\{\times\}10^{-4}`$ & Bulk-lifted ($`r > 1`$) 

TRIM $`X`$ / $`R`$ & $`2.400`$ & $`0.0000`$ & $`2.05\{\times\}10^{-6}`$ & $`2.05\{\times\}10^{-3}`$ & $`1.12\{\times\}10^{-4}`$ & Doublers lifted 

TRIM $`M = (\pi, \pi, 0)`$ & $`3.067`$ & $`0.0000`$ & $`1.65\{\times\}10^{-7}`$ & $`1.14\{\times\}10^{-3}`$ & $`7.93\{\times\}10^{-5}`$ & Doubler lifted 

\multicolumn{7}{@{}l}{**Panel B: Strictly gauge-invariant Wilson-loop (referenced equation) sweeps ($`64`$-point $`k_3`$ mid-gap scan)**} 

Ensemble / Parameters & $`\langle Z_{\mathrm{pole}}\rangle`$ & $`\langle Z_{\mathrm{phys}}(0)\rangle`$ & $`\langle\Delta_{1f}\rangle`$ & $`\langle\Delta_{3f}\rangle`$ & $`\min \Delta_{3f}`$ & Mid-gap ($`1f/3f`$) 

$`Q_8`$, $`L_s\{=\}6`$, $`g_{\mathrm{SMG}}\{=\}0.00`$, $`\beta_g\{=\}1`$ & $`0.8397`$ & $`0.3224`$ & $`0.3612`$ & $`1.0836`$ & $`0.1500`$ & $`104 / 0`$ 

$`Q_8`$, $`L_s\{=\}6`$, $`g_{\mathrm{SMG}}\{=\}0.02`$, $`\beta_g\{=\}1`$ & $`0.8399`$ & $`0.3236`$ & $`0.3789`$ & $`1.1518`$ & $`0.5597`$ & $`128 / 0`$ 

$`Q_8`$, $`L_s\{=\}6`$, $`g_{\mathrm{SMG}}\{=\}0.05`$, $`\beta_g\{=\}1`$ & $`0.8400`$ & $`0.3130`$ & $`0.5883`$ & $`1.4936`$ & $`1.4187`$ & $`0 / 0`$ 

$`Q_8`$, $`L_s\{=\}6`$, $`g_{\mathrm{SMG}}\{=\}0.15`$, $`\beta_g\{=\}1`$ & $`0.8400`$ & $`0.2896`$ & $`1.9299`$ & $`4.2179`$ & $`4.1586`$ & $`0 / 0`$ 

$`2T`$, $`L_s\{=\}8`$, $`g_{\mathrm{SMG}}\{=\}0.15`$, $`\beta_g\{=\}0`$ & $`0.8400`$ & $`0.0702`$ & $`1.9471`$ & $`4.2444`$ & $`4.1586`$ & $`0 / 0`$ 

$`2T`$, $`L_s\{=\}8`$, $`g_{\mathrm{SMG}}\{=\}0.15`$, $`\beta_g\{=\}4`$ & $`0.8400`$ & $`0.3832`$ & $`1.9040`$ & $`4.1781`$ & $`4.1586`$ & $`0 / 0`$ 

Two sharp spectral behaviors stand out in Table (referenced section). Along the low-momentum cone, the physical Weyl pole disperses cleanly ($`Z_{\mathrm{phys,pole}} = 0.8400 \to 0.8120`$, mirror suppression $`|G_{\mathrm{mir}}(0)| \le 2.38 \times 10^{-4}`$), whereas every nonzero TRIM doubler corner satisfies $`r(k_3) \ge 2.400 > 1`$, driving $`Z_{\mathrm{phys,pole}} \le 2.05 \times 10^{-6}`$ and $`A_{\mathrm{phys}}(0) \le 4.48 \times 10^{-3}`$ across the full $`64`$-point grid.

Sweeping the mirror coupling $`g_{\mathrm{SMG}}`$ simultaneously exposes a genuine weak-coupling obstruction: at $`g_{\mathrm{SMG}} = 0.00`$ and $`0.02`$, $`104`$ and $`128`$ spurious mid-gap peaks appear across momentum space. Once $`g_{\mathrm{SMG}} \ge 0.05`$, every single-particle and three-fermion mid-gap peak vanishes ($`0/0`$). At $`g_{\mathrm{SMG}} = 0.15`$, all five conjugacy classes of $`W \in 2T`$ split distinctly ($`\Delta_1`$ climbs from $`1.8913`$ at $`W = +I`$ to $`2.0745`$ at $`W = -I`$, with $`|G_1(0)| < 6 \times 10^{-16}`$), and at $`\beta_g = 4`$ on the $`L_s = 8`$ $`2T`$ slab, strictly gauge-invariant averaging holds $`\langle Z_{\mathrm{phys}}(0)\rangle = 0.3832`$, $`\langle\Delta_{\mathrm{mir},1f}\rangle = 1.9040`$, and $`\langle\Delta_{\mathrm{mir},3f}\rangle = 4.1781`$.

### Multi-Site Haar Rings

A two-site finite-subgroup cluster cannot test ring-spanning three-site trimer composites or continuous $`\mathrm{SU}(2)`$ gauge fluctuations, and a clean gap alone never proves that the composite detector would catch a light Golterman-Shamir bound state if one existed. Extending the $`14`$-term $`\mathrm{Spin}(7)`$ mirror interaction onto closed $`L = 3`$ ($`12`$ modes, $`4{,}096`$ states) and $`L = 4`$ ($`16`$ modes, $`65{,}536`$ states) rings with $`\mathrm{SU}(2)`$-covariant hopping ($`t = 0.20`$, $`g_{\mathrm{SMG}} = 0.15`$) resolves both tests directly .

Working in the diagonalized Wilson-loop frame $`W(\theta) = \mathrm{diag}(e^{i\theta}, e^{-i\theta})`$ preserves exact doublet numbers $`(N_{d0}, N_{d1})`$ and total spin projection $`2 S_z`$, reducing the ground, single-particle, and three-fermion composite sectors to manageable exact Lanczos blocks (up to dimension $`1{,}810`$ on $`L = 4`$, residual $`\le 3 \times 10^{-14}`$). We monitor three genuine three-fermion composite channels: the fixed on-site channel $`O_{3f,\mathrm{onsite}} = c^\dagger_{0,0} c^\dagger_{0,1} c_{0,2}`$, the nearest-neighbor bond channel $`O_{3f,\mathrm{bond}}`$, and the ring-spanning trimer channel $`O_{3f,\mathrm{trimer}}`$.

**Theorem (Multi-Site Wilson-Loop Covariance and Spectral Contrast).** 

On closed $`L = 3`$ and $`L = 4`$ rings of $`\mathrm{SU}(2)`$ doublets coupled to the $`14`$-term $`\mathrm{Spin}(7)`$ Cayley four-form :

- Every link chain obeys exact inhomogeneous quaternion gauge covariance $`U_i \mapsto \Omega_{i+1} U_i \Omega_i^{-1}`$, trace class invariance of the Wilson loop $`W = U_{L-1}\cdots U_0`$, and axial reduction to $`W(\theta)`$, while $`Q_8`$ and $`2T`$ trace moments match low-order continuous $`\mathrm{SU}(2)`$ Haar moments identically.
- When a composite bound state drops to energy $`E_c \approx 0`$ behind a gapped elementary fermion spectrum ($`\Delta_1 > 0`$), the zero-frequency composite-to-elementary K\"all\'en-Lehmann peak contrast scales quadratically as $`(\Delta_1 / \eta)^2`$, providing an unambiguous bound-state detector.

**Proof.** 
Telescoping $`\Omega_i^{-1}\Omega_i = I_2`$ across the cyclic product $`U_{L-1}\cdots U_0`$ proves Wilson-loop conjugation and trace invariance. Substituting $`E_c = 0`$ and $`|E_n| \ge \Delta_1`$ into Theorem (referenced section) yields the quadratic $`(\Delta_1/\eta)^2`$ ratio.

Inhomogeneous gauge transformations across three distinct $`2T`$ links on $`L = 3`$ leave $`E_0`$, $`\Delta_1`$, and $`\Delta_{3f,\mathrm{bond}}`$ invariant to $`\le 8.9 \times 10^{-15}`$. Dynamical continuous $`\mathrm{SU}(2)`$ Haar integration uses exact Gauss-Chebyshev quadrature of the second kind ($`16`$ nodes on $`L = 3`$, $`9`$ nodes on $`L = 4`$, reproducing continuous Haar moments to $`< 10^{-14}`$), weighted by $`\exp(\frac{\beta_g}{2}\operatorname{\mathrm{Re}}\operatorname{\mathrm{Tr}} W - \frac{1}{2}E_0(W))`$. Across $`\beta_g \in [0, 4]`$, $`2T`$ tracks continuous $`\mathrm{SU}(2)`$ Haar closely (at $`\beta_g = 4.0`$, $`\langle\frac{1}{2}\operatorname{\mathrm{Re}}\operatorname{\mathrm{Tr}} W\rangle = 0.6919`$ for $`2T`$ versus $`0.6580`$ for continuous Haar, whereas $`Q_8`$ overshoots to $`0.9004`$). Across every finite subgroup and continuous Haar flux, the worst-case composite gap satisfies $`\min_W \Delta_{3f} \ge 4.1264 > 2\Delta_1`$ while the bipartite $`L = 4`$ ring preserves an exact Luttinger zero $`|\operatorname{\mathrm{Re}} G_1(0)| \le 3.15 \times 10^{-15}`$ (Table (referenced section)).

\resizebox{\textwidth}{!}{

}

*Five-dimensional $`D_4^*`$ domain-wall slab and multi-site Golterman-Shamir composite spectral audit. (a) On the $`D_4^*`$ slab, the physical left-handed Weyl zero mode stays localized at $`s = 0`$ ($Z_{\mathrm{phys,pole*
} = 0.8400$), all seven TRIM doubler corners satisfy $`r(k_3) \ge 2.400`$ and lift into the bulk ($`Z \le 2.05 \times 10^{-6}`$, vanishing at both walls), and the dotted right-wall mirror mode is symmetrically gapped at $`s = L_s - 1`$. (b) On the $`L = 4`$ ($`65{,}536`$-state) gauged $`\mathrm{SU}(2)`$/$`\mathrm{Spin}(7)`$ ring ($`g_{\mathrm{SMG}} = 0.15`$), clean SMG maintains $`\Delta_1 = 1.8980`$ and $`\Delta_{3f} = 4.1977 > 2\Delta_1`$ with an exact Luttinger zero, whereas adding the synthetic calibration operator $`H_{\mathrm{unbal}}(\lambda_c = 4.198)`$ leaves $`\Delta_1`$ gapped while driving a $`2{,}480\times`$ three-fermion bound-state spike straight through $`\omega = 0`$.}

To verify that this composite audit actually detects light Golterman-Shamir bound states hidden behind a gapped elementary fermion propagator, we add the synthetic $`\mathrm{SU}(2)`$-gauge-invariant local attraction

$

H_{\mathrm{unbal}}(\lambda_c) = -\lambda_c \sum_{i=0}^{L-1}\Bigl[I(N_i = 4)  I(N_{i+1} = 3) + I(N_i = 3)  I(N_{i+1} = 4)\Bigr].

$

This operator is strictly a detector-calibration control rather than a physical SMG coupling. As Table (referenced section) and Figure (referenced section)(b) show, dialing $`\lambda_c`$ on $`L = 3`$ ($`\lambda_c = 4.217`$) leaves the single-particle gap $`\Delta_1 = 1.8983`$ completely unchanged while pulling $`\Delta_{3f,\mathrm{bond}}`$ down from $`4.2171`$ to $`0.0409`$ and boosting $`A_{3f,\mathrm{bond}}(0, \eta = 0.03)`$ by $`1{,}378\times`$. On $`L = 4`$ ($`\lambda_c = 4.198`$), $`\Delta_1 = 1.897`$ stays solidly gapped while the composite pole crosses zero ($`-0.0417`$) with a $`2{,}480\times`$ zero-frequency spectral surge ($`A_{3f,\mathrm{bond}}(0) = 2.3390`$). Likewise, turning off the $`\mathrm{Spin}(7)`$ interaction on just one site of the $`L = 3`$ ring collapses $`\Delta_1 \to 0.00626`$ and halves the composite gaps immediately.

*Multi-site $`L = 3`$ ($4{,*
096$-state) and $`L = 4`$ ($`65{,}536`$-state) gauged $`\mathrm{SU}(2)`$/$`\mathrm{Spin}(7)`$ mirror-ring spectral audit ($`t = 0.20`$, $`g_{\mathrm{SMG}} = 0.15`$) across clean SMG, continuous Haar Weyl flux sweeps, synthetic $`H_{\mathrm{unbal}}`$ positive controls, and a partial-site defect .}

\setlength{\tabcolsep}{2.8pt}

>{\raggedright\arraybackslash}p{3.95cm} cccc >{\raggedright\arraybackslash}X@{}}

Ring Configuration & $`\Delta_1`$ & $`\Delta_{3f,\mathrm{on}}`$ & $`\Delta_{3f,\mathrm{bond}}`$ & $`A_{3f}(0)`$ & Audit Verdict 

$`L = 3`$, clean SMG ($`W = +I`$) & $`1.8983`$ & $`4.2312`$ & $`4.2171`$ & $`9.43\{\times\}10^{-4}`$ & Clean ($`\Delta_{3f} > 2\Delta_1`$) 

$`L = 4`$, clean SMG ($`W = +I`$) & $`1.8980`$ & $`4.1977`$ & $`4.1977`$ & $`9.43\{\times\}10^{-4}`$ & Clean, $`|G_1(0)| \le 3.15\{\times\}10^{-15}`$ 

$`L = 3, 4`$, $`Q_8 / 2T / \mathrm{SU}(2)`$ Haar & $`\ge 1.898`$ & $`\ge 4.1264`$ & $`\ge 4.1675`$ & $`< 10^{-3}`$ & Uniformly gapped across fluxes 

$`L = 3`$, $`H_{\mathrm{unbal}}`$ ($`\lambda_c = 4.217`$) & $`1.8983`$ & $`4.2312`$ & $`0.0409`$ & $`1.300`$ ($`1{,}378\{\times\}`$) & Light $`3f`$ composite detected 

$`L = 4`$, $`H_{\mathrm{unbal}}`$ ($`\lambda_c = 4.198`$) & $`1.8971`$ & $`4.1977`$ & $`-0.0417`$ & $`2.339`$ ($`2{,}480\{\times\}`$) & Zero-crossing $`3f`$ pole detected 

$`L = 3`$, defect $`g = [0.15, 0.15, 0]`$ & $`0.00626`$ & $`1.9347`$ & $`1.9508`$ & Gap collapse & Partial mirror failure caught 

> **Scope (Finite-Volume Mirror Audits and Open Continuum Chiral Gauge Theory):** Every exact anomaly, Luttinger-zero, K\"all\'en-Lehmann, null-space, $`D_4`$ chiral-isotropy, and multi-site Wilson-loop theorem in this chapter compiles in Lean 4.35.0 with zero placeholders, backed by deterministic zero-PRNG Rust Lanczos engines in the companion archive . Unquenched infinite-volume $`3+1\mathrm{D}`$ continuous $`\mathrm{SU}(2)_L`$ and $`\mathrm{Spin}(10)`$ chiral lattice gauge theory, restoring bulk domain-wall mass invariance under true left-only gauging ($`U_L \ne U_R`$), and large-$`L`$ lifting of the $`1+1\mathrm{D}`$ strong-coupling dimer collapse remain strictly open.

Auditing chiral mirrors maps exactly how far discrete four-dimensional geometry carries gauge-invariant Weyl matter before reaching the open continuum chiral gauge wall. Even with anomaly-free $`16`$-Weyl generations and mirror diagnostics in place, observed matter still confronts a sharp empirical gauntlet of quark and lepton mass hierarchies, flavor mixing angles, neutrino masses, and strong-CP bounds. Chapter (referenced section) tests that flavor sector against live data and closes Part VIII with the complete $`484`$-item Standard Model coverage census.

---

## Flavor Coverage

Chapter (referenced section) fixed the sixteen Weyl fermion charges per generation inside $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ and isolated three generations from $`D_4`$ outer triality with primitive K\"ahler flux, while Chapter (referenced section) audited chiral zero modes and mirror bound states on five-dimensional domain walls. Charge tables and chirality indices, however, say nothing about why the top quark outweighs the electron by five orders of magnitude, why quarks mix weakly while neutrinos mix near-maximally, why the strong nuclear force conserves charge-parity symmetry to one part in ten billion, or how much of textbook quantum field theory and the Standard Model actually stands on verified ground inside the program.

This chapter closes Part VIII with two complementary audits. First, it tests discrete cyclotomic Yukawa hypotheses honestly (retiring low-height quark fits that fail precision data) and lays out the surviving continuous and modular effective textures across quarks, neutrinos, strong-CP protection, and flavored leptogenesis . Second, it presents the complete $`484`$-item Standard Model and field-theory coverage census across twenty domains, drawing an unmistakable border between derived theorems, constructed extensions, incompatible frameworks, and open walls .

> **Intuition (Why Retiring Failed Guesses Sharpens the Remaining Map):** If a fundamental lattice rule truly dictates particle masses, then simple algebraic ratios built from its ninth-root phase ring should land near the measured quark masses without continuous tuning. Testing that clean prediction directly against experiment and permanently retiring it when it misses by nine standard deviations keeps discrete geometry honest, isolates where continuous effective field theory must take over, and turns a $`484`$-item inventory into an unvarnished map of what is proved, what conflicts with the axioms, and what remains open.

### Quark Textures

The maximal real subfield of $`\mathbb{Z}[\zeta_9]`$ provides an immediate, falsifiable test of whether bare ninth-root arithmetic alone can predict the six quark masses and four Cabibbo-Kobayashi-Maskawa (CKM) mixing parameters. That test produces a decisive negative result, forcing a clean retreat to off-diagonal effective textures and algebraic mass invariants .

The generator $`c_1`$ of the maximal real subfield and its two Galois conjugates $`c_2`$ and $`c_3`$ are given by

$

c_1 = 2\cos\!\left(\frac{2\pi}{9}\right) = \zeta_9 + \zeta_9^{-1} \approx 1.5321,
 
c_2 = c_1^2 - 2,
 
c_3 = -(c_1 + c_2).

$

All three conjugates obey the irreducible cubic $`c_i^3 - 3 c_i + 1 = 0`$ (with irrationality $`c_1 \notin \mathbb{Q}`$ established by modulo-$`2`$ parity) and satisfy the exact unit relations

$

c_1 + c_2 + c_3 = 0,
 
c_1 c_2 c_3 = -1,
 
c_1(3 - c_1^2) = 1.

$

Restricting order-unity Yukawa prefactors on the $`\{3,4,3,4\}`$ geodesic step $`r = 3 - 2\sqrt{2}`$ (paired with the $`\mathbb{Z}_{18}`$ CP phase $`\sin(7\pi/18)`$) to a low-height cyclotomic alphabet of nineteen elements fails the ten Particle Data Group (PDG) 2024 quark and CKM observables at $`9.19\sigma`$. The fit yields $`\chi^2 = 95.40`$ with its worst pull on the Cabibbo element $`|V_{us}|`$, raising its Bayesian Information Criterion (BIC) penalty to $`148.4`$ against the continuous ten-parameter Standard Model baseline of $`23.0`$. Expanding the alphabet to medium height ($`94`$ elements) lowers $`\chi^2`$ to $`3.62`$ ($`1.37\sigma`$) only by incurring a look-elsewhere penalty of $`18\ln 94 = 81.8`$, leaving its BIC at $`85.4 \gg 23.0`$. Low-height discrete cyclotomic quark Yukawas are therefore retired permanently.

Diagonal orbifold Yukawa assignments meet an equally rigid algebraic barrier, whereas off-diagonal nearest-neighbor textures and the Koide relation survive at the effective-field-theory level .

**Theorem (Cabibbo Wall and Koide Splitting).** 

For $`2 \times 2`$ quark mass textures and three-generation charged-lepton square roots $`s_k = \sqrt{m_k}`$ :

- A strictly diagonal Yukawa structure on the $`D_4 / 3 D_4`$ flavor fiber yields a bare mixing floor of $`1/\sqrt{3} \approx 0.5774`$, exceeding the measured Cabibbo sine $`|V_{us}| = 0.2250`$ by more than $`2.5\times`$.
- For all real $`b > 0`$ and $`c > 0`$, the symmetric off-diagonal Fritzsch / Gatto-Sartori-Tonin (GST) texture

$

M = \begin{pmatrix} 0 & b 
 b & c \end{pmatrix},
 
m_d m_s = b^2,
 
m_s - m_d = c,

$

has eigenvalues $`-m_d < 0 < m_s`$ and is diagonalized by a proper rotation $`R \in \mathrm{SO}(2)`$ fixing

$

\tan^2\theta_C = \frac{m_d}{m_s},
 
\sin^2\theta_C = \frac{m_d}{m_d + m_s}.

$

- The charged-lepton Koide ratio

$

Q(s_e, s_\mu, s_\tau) = \frac{s_e^2 + s_\mu^2 + s_\tau^2}{(s_e + s_\mu + s_\tau)^2}

$

equals $`2/3`$ if and only if $`s_e^2 + s_\mu^2 + s_\tau^2 = 4(s_e s_\mu + s_\mu s_\tau + s_\tau s_e)`$, holds identically along the Brannen parameterization

$

s_k = \mu\bigl(1 + \sqrt{2}\cos(\delta + 2\pi k/3)\bigr)
  (\mu \neq 0,\;\delta \in \mathbb{R}),

$

and enforces the sharp hierarchy bracket

$

(7 + 4\sqrt{3})  m_\mu < m_\tau \le (34 + 24\sqrt{2})  m_\mu

$

for all $`0 < s_e \le s_\mu < s_\tau`$, with upper-bound equality if and only if the $`2T_R`$ doublet $`\mathbf{2}''`$ stays unbroken ($`m_e = m_\mu`$).

Because the measured lepton ratio $`m_\tau / m_\mu \approx 16.82`$ sits far below the unbroken ceiling $`34 + 24\sqrt{2} \approx 67.94`$, Theorem (referenced section) proves that breaking the $`\mathbf{2}''`$ generation doublet of Chapter (referenced section) is algebraically mandatory. In the quark sector, continuous heavy-decoupled $`4 \times 4`$ textures match all six running quark masses alongside $`|V_{us}| = 0.2250`$, $`|V_{cb}| = 0.0411`$, $`|V_{ub}| = 0.00369`$, and Jarlskog invariant $`J = 3.080 \times 10^{-5}`$, preserving first-row CKM unitarity and rare-meson GIM suppression  to below one percent for vector-like quark scales $`M_V > 5 \mathrm{TeV}`$ (testable at Belle II, LHCb, NA62, and KOTO).

### Modular Neutrinos

Pinning the heavy right-handed neutrino Majorana mass to the two-loop Pati-Salam breaking scale $`M_{\mathrm{PS}} = 1.436 \times 10^{11} \mathrm{GeV}`$ from Chapter (referenced section) eliminates the free overall seesaw scale . Pairing that locked scale with level-$`3`$ modular flavor symmetry anchored near the Eisenstein fixed point $`\tau = \omega`$ yields crisp, near-term predictions for neutrino mass ordering and neutrinoless double-beta decay .

In the modular group $`\mathrm{SL}(2, \mathbb{Z})`$ generated by $`S`$ and $`T`$ with $`S^2 = (ST)^3 = -I`$, the Eisenstein cube root $`\omega = \zeta_9^3`$ is the unique upper-half-plane fixed point of $`ST`$, obeying $`-1/(\omega + 1) = \omega`$. Its finite level-$`3`$ quotient $`\Gamma_3 \cong A_4`$ acts on weight-$`2`$ modular triplets with a unique one-dimensional $`\omega^2`$-eigenspace,

$

Y^{(2)}(\omega) \propto \left(1,\; \omega,\; -\frac{\omega^2}{2}\right),
 
Y_2^2 + 2 Y_1 Y_3 = 0,
 
Y_1^{(4)}(\omega) = Y_1^2 + 2 Y_2 Y_3 = 0,

$

forcing the weight-$`4`$ modular singlet to vanish identically at $`\tau = \omega`$. Integrating the one-loop Weinberg operator downward under the renormalization-group equations (RGE) from $`M_R = M_{\mathrm{PS}}`$ to $`M_Z`$ (running factor $`r_{\mathrm{RGE}} = 0.7666`$) rules out minimal single-$`10_H`$ Yukawa equality $`Y_\nu = Y_u`$ by a factor of $`964\times`$, requiring a $`10_H + \overline{126}_H`$ scalar admixture with natural Dirac coupling $`y_{\nu,3} \in [0.018, 0.053]`$.

Weight-$`4`$ modular $`A_4`$ and $`S_4`$ Type-I seesaw benchmarks reproduce the global NuFIT 6.0 neutrino oscillation fit ($`\Delta m_{21}^2 = 7.53 \times 10^{-5} \mathrm{eV}^2`$, $`\Delta m_{31}^2 = 2.51 \times 10^{-3} \mathrm{eV}^2`$, $`\chi^2 = 0.495`$) and split cleanly across three experimental discriminators:

- **Trimaximal solar angle:** Modular $`A_4`$ in the first-column trimaximal mixing ($`\mathrm{TM1}`$) texture predicts $`\sin^2\theta_{12} = 0.3183 < 1/3`$ ($`0.94\sigma`$ from NuFIT 6.0), directly testable to sub-percent precision at JUNO (measurement of $`\sin^2\theta_{12} > 0.333`$ at $`> 5\sigma`$ refutes $`\mathrm{TM1}`$).
- **Normal ordering benchmark:** Stabilized normal ordering yields $`\sum m_\nu = 63.8 \pm 2 \mathrm{meV}`$ (sitting at the edge of DESI DR2 cosmological sensitivity) and effective Majorana mass $`|m_{\beta\beta}| = 2.66 \mathrm{meV}`$ (funnel floor $`0.021 \mathrm{meV}`$).
- **Inverted ordering benchmark:** Inverted ordering yields $`\sum m_\nu = 102.4 \pm 2 \mathrm{meV}`$ and $`|m_{\beta\beta}| = 41.0 \mathrm{meV}`$ (global Majorana floor $`\ge 18.17 \mathrm{meV}`$). If JUNO confirms inverted ordering while LEGEND-1000 and nEXO exclude $`|m_{\beta\beta}| > 15 \mathrm{meV}`$, the Majorana Type-I seesaw branch is ruled out completely in favor of Dirac neutrinos ($`|m_{\beta\beta}| = 0`$).

### Strong CP

Experimental bounds on the neutron electric dipole moment ($`|d_n| < 1.8 \times 10^{-26} e \mathrm{cm}`$) constrain the QCD topological angle to $`|\bar{\theta}| < 10^{-10}`$, even though weak CKM phases are of order unity. Because the localized ring $`\mathbb{Z}[\zeta_9][1/6]`$ naturally carries discrete $`\mathbb{Z}_{18}`$ phase structure, two distinct effective mechanisms arise, and internal consistency demands keeping them strictly separated rather than conflating both simultaneously .

The first branch solves the strong-CP problem through pure ultraviolet-brane-sequestered discrete $`\mathbb{Z}_{18}`$ Nelson-Barr spontaneous CP breaking with no QCD axion . Extending the three down-type quarks by a heavy vector-like quark $`Q`$ yields a $`4 \times 4`$ block-triangular mass matrix over $`\mathbb{Z}[\zeta_9]`$,

$

M_{\mathrm{NB}} = \begin{pmatrix} M_d & 0 
 B(\zeta_9) & M_Q \end{pmatrix},
 
\det M_{\mathrm{NB}} = \det(M_d) \det(M_Q) \in \mathbb{R}_{>0},
 
\bar{\theta}_{\mathrm{tree}} = \arg\det M_{\mathrm{NB}} = 0,

$

while complex ninth-root phases inside $`B(\zeta_9)`$ survive in $`B^\dagger B`$ to generate the physical CKM phase. Radiative stability is the decisive test of any Nelson-Barr model, because a generic tree-level scalar portal $`\lambda_{H\Sigma} |H|^2 |\Sigma|^2`$ both destabilizes the Higgs mass and regenerates $`\bar{\theta}`$ at one and two loops. Sequestering the CP-breaking scalar $`\Sigma`$ on the ultraviolet brane of the discrete $`\{3,4,3,4\}`$ warped throat at shell $`k_{\mathrm{EW}} = 19`$ (audited jointly in Chapter (referenced section)) suppresses the effective portal to

$

\lambda_{H\Sigma}^{\mathrm{seq}} = \frac{1}{16\pi^2}\left(\frac{\Lambda_{\mathrm{IR}}}{m_\Sigma}\right)^2 = 1.48 \times 10^{-17},
 
\delta m_H^2 = 1{,}929 \mathrm{GeV}^2 < m_H^2.

$

Summing one-, two-, and three-loop Dine-Draper and Valenti-Vecchi threshold corrections leaves $`|\bar{\theta}| = 5.72 \times 10^{-13}`$ and $`|d_n| = 8.58 \times 10^{-29} e \mathrm{cm}`$, two orders of magnitude below current limits while cleanly contrasted against the unsequestered failure control ($`\lambda_{H\Sigma} = 0.1`$, which drives $`|\bar{\theta}| = 5.45 \times 10^{-4}`$ and $`\delta m_H^2 = 6.33 \times 10^{12} \mathrm{GeV}^2`$).

The second, mutually exclusive branch retires Nelson-Barr entirely and resolves strong CP via a discrete $`\mathbb{Z}_{18}`$-protected Peccei-Quinn QCD axion . Imposing $`\mathbb{Z}_{18}`$ suppresses Planck-scale gravitational quality-problem operators to $`\log_{10}(\Delta\theta) = -64.7`$ at decay constant $`f_a \sim 10^{11}\text{-}10^{12} \mathrm{GeV}`$ (contrasted against $`\mathbb{Z}_5`$ failure at $`+40.4`$), driving $`|d_n| < 10^{-31} e \mathrm{cm}`$ while supplying misalignment cold dark matter at benchmark mass $`m_a \approx 5.7 \mu\mathrm{eV}`$ ($`1.38 \mathrm{GHz}`$). Next-generation experiments split the two branches sharply: a confirmed neutron dipole moment at $`|d_n| \sim 10^{-28}\text{-}10^{-27} e \mathrm{cm}`$ in n2EDM or SNS-nEDM rules out the pure $`\mathbb{Z}_{18}`$ axion, whereas a cavity haloscope detection near $`1.38 \mathrm{GHz}`$ at ADMX or CAPP selects the axion branch.

### Electroweak Baryogenesis

Generating the observed cosmic baryon-to-photon ratio $`\eta_B = 6.12 \times 10^{-10}`$ requires all three Sakharov conditions: baryon-number violation, $`\mathcal{C}`$ and $`\mathcal{CP}`$ violation, and departure from thermal equilibrium . Formalizing those three conditions on finite unitary density matrices proves that violating any one drives the baryon expectation value to exact zero at all beats, linking sphaleron topology and flavored leptogenesis directly to the locked Pati-Salam scale .

In the electroweak sector, solving the three-dimensional Klinkhamer-Manton boundary-value problem on a lattice cube ($`L = 14^3`$) isolates the index-$`1`$ Morse sphaleron saddle at $`E_{\mathrm{sph}} = 9.093 \mathrm{TeV}`$, with symplectic three-plus-one-dimensional evolution tracking exact unit winding $`\Delta N_{\mathrm{CS}} = +1.000`$ and reproducing the Harvey-Turner $`B - L`$ to baryon conversion fraction $`28/79`$ . Because the locked seesaw scale $`M_1 = M_{\mathrm{PS}} = 1.436 \times 10^{11} \mathrm{GeV}`$ sits inside the $`\tau`$-flavored thermal regime ($`10^9\text{-}10^{12} \mathrm{GeV}`$), accurate transport requires coupled two-flavor ($`\tau + \perp`$) Boltzmann equations rather than a single unflavored approximation .

**Theorem (Strong-CP Reality and Leptogenesis Headroom).** 

For arbitrary-dimension block-triangular mass matrices, finite-dimensional unitary evolution, and two-flavor leptogenesis transport :

- For every real $`n \times n`$ matrix $`M_q`$, real $`q \times q`$ matrix $`M_Q`$, and arbitrary complex $`q \times n`$ block $`B`$, the block-triangular determinant satisfies

$

\det\!\begin{pmatrix} M_q & 0 
 B & M_Q \end{pmatrix} = \det(M_q) \det(M_Q) \in \mathbb{R},

$

enforcing $`\bar{\theta}_{\mathrm{tree}} = 0`$ identically whenever $`\det(M_q)\det(M_Q) > 0`$.
- Under unitary evolution $`\rho(t) = U^t \rho_0 (U^\dagger)^t`$, the expectation value $`\operatorname{\mathrm{Tr}}(\rho(t) O_{\mathcal{C}})`$ of any $`\mathcal{C}`$-odd observable vanishes identically for all $`t \in \mathbb{N}`$ whenever either

$

\bigl([U, \mathcal{C}] = 0 \text{ and } \mathcal{C}\rho_0\mathcal{C} = \rho_0\bigr)
 \text{or} 
\bigl([U, \rho_0] = 0 \text{ and } \operatorname{Tr}(\rho_0 O_{\mathcal{C}}) = 0\bigr),

$

while global conservation $`[U, Q] = 0`$ freezes $`\operatorname{\mathrm{Tr}}(\rho(t) Q) = \operatorname{\mathrm{Tr}}(\rho_0 Q)`$.
- In coupled two-flavor ($`\tau + \perp`$) leptogenesis with positive washout efficiencies $`\kappa_\tau, \kappa_\perp > 0`$ and same-sign flavor asymmetries constrained by the Davidson-Ibarra (DI) bound ,

$

|\varepsilon_\tau| + |\varepsilon_\perp| \le \varepsilon_{\mathrm{DI}}^{\max} = \frac{3 M_1 m_{\nu,3}}{16\pi v^2},
 
h_{\mathrm{tot}} = \frac{\varepsilon_{\mathrm{DI}}^{\max}}{|\varepsilon_\tau| + |\varepsilon_\perp|} \ge 1,

$

reproducing $`\eta_B`$ requires the strict total headroom ratio $`h_{\mathrm{tot}} \ge 1`$.

Integrating the coupled two-flavor Crank-Nicolson Boltzmann system with Richardson extrapolation at $`M_1 = M_{\mathrm{PS}} = 1.436 \times 10^{11} \mathrm{GeV}`$ ($`1.91 \times 10^{-8}`$ step error) matches Planck $`\eta_B = 6.12 \times 10^{-10}`$ with exact same-sign total headroom $`h_{\mathrm{tot}} = 18.84 \ge 1.0`$ ($`25.74\times`$ flavored headroom), contrasted against the sub-threshold control at $`M_1 = 10^8 \mathrm{GeV}`$ ($`h_{\mathrm{tot}} = 0.020 < 1.0`$, failing cleanly) . As an honest scope boundary, $`\eta_B`$ serves here as a target checking available CP headroom at benchmarked washout values rather than as an independent prediction derived from low-energy Pontecorvo-Maki-Nakagawa-Sakata (PMNS) lepton mixing phases.

### Standard Model Census

Stepping back from individual flavor mechanisms, Parts I through VIII can be audited against the entire standard textbook map of quantum mechanics, quantum field theory, and the Standard Model. To eliminate selective reporting, a complete $`484`$-item inventory spans twenty technical domains and assigns every entry exactly one of six mutually exclusive epistemic statuses :

- **Derived ($`44`$):** Follows mathematically from the unmodified bare rule $`U`$ on $`\{3,4,3,4\}`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ without added extensions.
- **Constructed ($`313`$):** Realized explicitly via audited discrete algebraic, geometric, or dynamical extensions ($`D_4`$ gauge links, $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$, quantum links, overlap fermions, Regge and spin-foam complexes, and formalized QFT pillars).
- **Emergent ($`21`$):** Recovered through a controlled macroscopic, infrared, or continuum limit ($`O(a^4)`$ $`D_4`$ isotropy, two-loop QED, linearized gravity, and Schwarzschild exteriors).
- **Compatible ($`62`$):** Consistent with the framework or verified at continuum effective-field-theory level without bare-rule derivation.
- **Unresolved ($`34`$):** Explicitly open, either as an unsolved fundamental physics wall or an underived ultraviolet parameter.
- **Incompatible ($`10`$):** Directly excluded by a proved theorem, base axiom, or empirical bound.

\resizebox{\textwidth}{!}{

}

*Stacked epistemic distribution across all twenty sections of the $`484`$-item quantum field theory and Standard Model coverage inventory . All unresolved entries concentrate cleanly in fundamental ultraviolet parameters (Section 15), major open physical walls (Section 20), and three deferred mathematical or measurement outliers, while all ten excluded frameworks appear in rose.*

Figure (referenced section) and Table (referenced section) display the entire $`484`$-item scorecard at a glance. Fifteen of the twenty domains carry zero unresolved items after the five formalization packages of Chapter (referenced section) closed all fifty-six algebraic field-theory gaps. Equally informative are the two sharp boundary columns: every single entry marked Incompatible or Unresolved corresponds to a concrete mathematical or empirical obstruction.

*Complete twenty-section epistemic tally across $`484`$ quantum mechanics, quantum field theory, and Standard Model entries .*

\setlength{\tabcolsep}{4.5pt}

clccccccc@{}}

Sec. & Domain & Der. & Con. & Eme. & Com. & Unr. & Inc. & Total 

1 & Symmetry Groups & 3 & 16 & 6 & 5 & 0 & 0 & 30 

2 & Unification and Exceptional Groups & 0 & 4 & 0 & 4 & 0 & 3 & 11 

3 & Mathematical Spaces and Structures & 5 & 18 & 1 & 2 & 1 & 0 & 27 

4 & Representation Theory & 2 & 23 & 0 & 0 & 0 & 0 & 25 

5 & Fundamental Equations & 2 & 11 & 7 & 0 & 1 & 1 & 22 

6 & Quantum Mechanical Foundations & 13 & 15 & 0 & 6 & 1 & 0 & 35 

7 & Field Types & 0 & 8 & 1 & 1 & 0 & 2 & 12 

8 & QFT Machinery & 2 & 25 & 0 & 7 & 0 & 0 & 34 

9 & Gauge Theory & 0 & 28 & 0 & 0 & 0 & 0 & 28 

10 & Symmetry Principles and Conservation Laws & 5 & 11 & 2 & 1 & 0 & 2 & 21 

11 & Renormalization and Scale & 2 & 20 & 0 & 7 & 0 & 0 & 29 

12 & Topology and Nonperturbative Physics & 0 & 27 & 0 & 4 & 0 & 0 & 31 

13 & Quantum Anomalies & 0 & 12 & 0 & 3 & 0 & 0 & 15 

14 & Standard Model Content and Mechanisms & 0 & 26 & 0 & 4 & 0 & 0 & 30 

15 & Fundamental Constants and Parameters & 1 & 2 & 0 & 5 & 13 & 0 & 21 

16 & Lattice and Discrete Field Theory & 4 & 21 & 0 & 0 & 0 & 0 & 25 

17 & Mathematical Consistency Requirements & 5 & 9 & 1 & 4 & 0 & 0 & 19 

18 & Major Named Theories and Frameworks & 0 & 15 & 3 & 2 & 0 & 2 & 22 

19 & Advanced Structures and Dualities & 0 & 22 & 0 & 7 & 0 & 0 & 29 

20 & Major Unresolved Problems & 0 & 0 & 0 & 0 & 18 & 0 & 18 

**All** & **Grand Total** & **44** & **313** & **21** & **62** & **34** & **10** & **484** 

All ten Incompatible exclusions trace directly to three hard structural commitments of the program. First, minimal non-supersymmetric $`\mathrm{SU}(5)`$ unification  predicts proton decay at $`7.14 \times 10^{23} \mathrm{yr}`$, ten orders of magnitude below Super-Kamiokande bounds. Second, the four-dimensional uniqueness theorem of Chapter (referenced section) excludes ten- and eleven-dimensional string and M-theory alongside the ten-dimensional heterotic gauge groups $`E_8 \times E_8`$ and $`\mathrm{Spin}(32)/\mathbb{Z}_2`$. Third, the non-supersymmetric minimal axiom set and four-dimensional Weinberg-Witten constraints exclude physical supersymmetry ($`\mathcal{N} = 1, 2, 4`$), supergravity, the graded Haag-{\L}opusza\'nski-Sohnius super-Poincar\'e algebra, the spin-$`3/2`$ Rarita-Schwinger equation and gravitino field, and massless interacting higher-spin fields ($`s > 2`$).

The thirty-four Unresolved entries partition cleanly with zero hidden items into three exact buckets. Eighteen are the major open walls of fundamental physics and bare-substrate unification (Section 20): non-perturbative four-dimensional quantum gravity, dynamical black-hole evaporation and singularity resolution, the continuum four-dimensional Yang-Mills mass gap, unquenched three-plus-one-dimensional chiral lattice gauge theory, zero-input gauge couplings, electroweak hierarchy stabilization, single-outcome measurement actualization, the flavor puzzle, ultraviolet strong-CP sequestering, neutrino moduli, dark-matter particle identity, the cosmological constant, primordial inflation and the Past Hypothesis, bare dynamical baryogenesis, link-field unification into the bare rule, real-time foliation-free Lorentz invariance, autonomous four-dimensional error-correcting persistence, and empirical consciousness-boundary tests. Thirteen are the ultraviolet fundamental constants and continuous parameters of Section 15 ($`G, e, \alpha, \alpha_s, g_s, g, g', G_F, \Lambda_{\mathrm{QCD}}, \lambda, v, y_f, \Lambda`$), where dimensionless couplings and mass ratios remain external effective inputs rather than bare-rule outputs. The final three are isolated structural or foundational outliers: the exceptional Jordan algebra $`J_3(\mathbb{O})`$ (Section 3), the canonical Wheeler-DeWitt Hamiltonian constraint (Section 5), and single-outcome wave-function collapse (Section 6).

> **Scope (Verification Anchor and Flavor Boundary):** The cyclotomic real-subfield irrationality proof, low-height discrete Yukawa no-go, diagonal Cabibbo wall, off-diagonal GST texture, Koide $`\mathbf{2}''`$ splitting bracket, Eisenstein $`\tau = \omega`$ modular fixed point, arbitrary-dimension Nelson-Barr determinant reality, unitary Sakharov necessity controls, and two-flavor same-sign leptogenesis coercivity are all machine-checked in Lean 4.35.0 and paired with deterministic numerical verification suites. Deriving the nineteen continuous Standard Model flavor parameters, dynamical modular $`\tau`$ stabilization, and non-perturbative Nelson-Barr portal sequestering directly from the bare rule remains open.

Every sector audited across Parts VII and VIII evolved on a fixed background geometry. Matter fields, however, carry stress-energy that bends spacetime and generates gravitational horizons, launching Part IX into four concrete gravitational mechanisms starting with induced stiffness and simplicial backreaction in Chapter (referenced section).

---

# Part: Gravity and Horizons

Parts VII and VIII built gauge dynamics and anomaly-free chiral matter over fixed discrete lattices, leaving spacetime curvature untouched. Einstein's equations tie matter energy directly to geometry, while quantum mechanics demands unitary evolution across black hole formation and evaporation. Testing whether a fixed hyperbolic honeycomb can support classical general relativity, Lorentzian quantum gravity amplitudes, and information-preserving horizons exposes the sharpest structural walls in the entire program.

Chapter (referenced section) derives the unique ghost-free Einstein-Hilbert spin-2 kinetic ray on four-dimensional $`D_4`$, carries out curved four-dimensional Regge variations and Schwarzschild exterior convergence, and audits curved-overlap induced gravity. Chapter (referenced section) examines the two leading microscopic routes to curved spacetime: perturbative modular locality in interacting quantum chains and multi-hinge Lorentzian $`\mathrm{SL}(2,\mathbb{C})`$ spin-foam amplitudes on curved five-simplex complexes. Chapter (referenced section) closes Part IX with genuine dynamical black-hole-plus-bath unitary Page curves on the hyperbolic sink, post-Page rotated Petz recovery, nonsingular bounce interiors, and rotating Kerr echo delays, separating verified finite-system mechanisms from the open problem of non-perturbative four-dimensional quantum gravity.

---

## Induced Gravity

Matter fields do not merely propagate across a frozen lattice. Energy-momentum curves trajectories, shifts local clock rates, and sources long-range spin-$`2`$ attraction. Testing whether a discrete $`D_4`$ and $`\{3,4,3,4\}`$ substrate can support four-dimensional gravity without smuggling in negative-norm ghosts or putting Newton's constant in by hand exposes four sharp hurdles: fixing the dimensionless ratio between the Planck length $`\ell_P`$ and the lattice spacing $`a`$, securing an attractive positive Newton coupling $`G_{\mathrm{ind}} > 0`$ from curved-space lattice fermions, isolating the unique massless spin-$`2`$ kinetic operator, and lifting scalar entropy balance and discrete simplicial hinge deficits to the full linearized Einstein equation.

Each hurdle yields exact machine-checked constraints alongside explicit boundaries. Unsubtracted curved-space overlap fermions on $`D_4`$ rule out minimal-Higgs Standard Model matter at $`\xi = 0`$, while $`\mathrm{Spin}(10)`$ scalar dominance or negative non-minimal curvature coupling restores ghost-free attraction. Independently, $`W(F_4)^+`$ symmetry isolates the unique Fierz-Pauli spin-$`2`$ ray, ten $`D_4`$-adapted rational observer frames invert geodesic-ball equilibrium into $`G_{\mu\nu} = 8\pi G_{\mathrm{eff}} T_{\mu\nu}`$, and four-dimensional simplicial Regge calculus supplies positive deficit backreaction, multi-level Schur coarse-graining, $`O(h^4)`$ Schwarzschild exteriors, and transverse-traceless gravitational radiation .

> **Intuition (Why Lattice Gravity Can Flip Sign and How Hinges Bend Light):** In Sakharov's induced gravity, quantum matter fluctuations stiffen spacetime against bending the way microscopic springs stiffen a rubber sheet. Minimally coupled scalars pull the effective Newton constant positive, whereas gauge bosons and lifted ultraviolet fermion doublers pull it negative. If you hide those doublers with an artificial mass below the lattice cutoff, you sneak in unphysical negative-energy ghosts. Removing ghosts forces a genuine species test: minimal Standard Model matter stays repulsive on $`D_4`$, while $`\mathrm{Spin}(10)`$ scalars restore attraction. At the geometric level, gluing flat four-dimensional building blocks so their dihedral angles sum to slightly less than $`2\pi`$ around a shared triangle creates a positive deficit angle, bending light rays just as a cone bends straight lines on paper.

### Planck Scale Ratios

Any discrete spacetime model must relate its microscopic cell spacing $`a`$ to the macroscopic Planck length $`\ell_P = \sqrt{\hbar G_{\mathrm{eff}} / c^3}`$ without relying on unit conventions. Machine-checked Lean 4.35.0 proofs bridge three independent routes to the dimensionless ratio $`\ell_P / a`$ through exact $`D_4`$ hyperplane geometry .

Counting signed crossings of the $`24`$ roots of $`D_4`$ across any axial hyperplane $`x_\mu = 1/2`$ yields $`6`$ positive, $`6`$ negative, and $`12`$ in-plane roots, matching the dual $`24`$-cell diagonal hyperplane $`(1, 1, 1, 1)/2`$ identically by $`W(F_4)`$ self-duality. Restricting to the three-dimensional spatial slice $`D_3`$ ($`r_0 = 0`$) leaves $`12`$ spatial roots ($`4`$ positive, $`4`$ negative, $`4`$ in-plane per spatial axis), fixing the unit-volume spherical-average crossing density to

$

\sigma_{\mathrm{vol1}} = \frac{3\sqrt{2}}{2}\cdot\sqrt{2} = 3.

$

Matching Bekenstein-Hawking horizon entropy density $`1/(4\ell_P^2)`$ to the finite-port lattice flux capacity $`\sigma s / a^2`$ (Route 1), where $`s`$ is the entanglement entropy per crossed link bounded above by the ternary Gibbs ceiling $`s \le \ln 3`$ (saturated at balanced filling $`(1/3, 1/3, 1/3)`$), establishes the exact bidirectional identity

$

\frac{1}{4 \ell_P^2} = \frac{\sigma s}{a^2}
\;\Longleftrightarrow\;
\frac{\ell_P}{a} = \frac{1}{2\sqrt{\sigma s}},
 
a_{\mathrm{vol1}} \le 2\sqrt{3 \ln 3} \ell_P \approx 3.631 \ell_P.

$

Combining horizon saturation with one-loop Sakharov heat-kernel stiffness (Route 2, effective species count $`N_{\mathrm{eff}}`$ and $`D_4`$ scalar tadpole $`I_0`$) and bare simplicial Regge stiffness $`\kappa_R`$ (Route 3) produces the exact three-route closure relation

$

\frac{\sigma s}{4\pi} = \kappa_R + \frac{N_{\mathrm{eff}}}{12}  I_0,
 
N_{\mathrm{eff}} \le \frac{3\sigma s_{\max}}{\pi I_0} - \frac{12}{I_0} \kappa_R,

$

invariant under arbitrary SI rescalings $`a \mapsto c a`$ and $`\ell_P \mapsto c\ell_P`$. Positive bare Regge stiffness $`\kappa_R > 0`$ strictly tightens the Dvali-Bekenstein species ceiling, while coarse-graining $`a_{\mathrm{UV}} = b a_0`$ restores headroom quadratically as $`b^2`$.

### Curved Overlap Gravity

Evaluating Route 2 on a four-dimensional lattice requires computing how chiral fermions couple to background curvature without introducing sub-cutoff ghosts . On $`D_4`$, the scalar Laplacian $`\Delta_0(k)`$ and nearest-neighbor lattice momentum vector $`S_\mu(k)`$ read

$

\Delta_0(k) = 4 - \frac{2}{3}\sum_{0 \le \mu < \nu \le 3} \cos(k_\mu)\cos(k_\nu),
 
S_\mu(k) = \frac{1}{3}\sin(k_\mu)\sum_{\nu \neq \mu} \cos(k_\nu).

$

Because $`\Delta_0(k)`$ spans $`[0, 16/3]`$, the bosonic Brillouin-zone ceiling sits at $`\Lambda_{\mathrm{UV}} = \sqrt{16/3} \approx 2.3094`$. Every fermion doubler of $`S_\mu(k)`$ lies at $`\Delta_0(k) \ge 4`$, confining the single-flavor Wilson-Dirac mass function

$

b(k) = \frac{r_W}{2} \Delta_0(k) - m_0,
 
S^2 = \sum_{\mu=0}^{3} S_\mu(k)^2,

$

to the doubler-free window $`0 < m_0 < 2 r_W`$. The squared Neuberger overlap eigenvalue and its curved-space Lichnerowicz variation $`K_{\mathrm{lich}} = \partial_{S^2} \ln \Delta_{\mathrm{ov}}`$ (entering through $`S^2 \mapsto S^2 + R/4`$) are

$

\Delta_{\mathrm{ov}}(m_0, b, S^2) = 2 m_0^2\!\left(1 + \frac{b}{\sqrt{b^2 + S^2}}\right),
 
K_{\mathrm{lich}}(b, S^2) = \frac{-b}{2(b^2 + S^2)\bigl(\sqrt{b^2 + S^2} + b\bigr)}.

$

On the small infrared cone ($`b < 0`$) housing the physical chiral mode, $`K_{\mathrm{lich}} > 0`$, whereas across the much larger ultraviolet doubler region ($`b > 0`$), $`K_{\mathrm{lich}} < 0`$. Multiplying by a Pauli-Villars (PV) factor $`M_{\mathrm{PV}}^2 / (\Delta_{\mathrm{ov}} + M_{\mathrm{PV}}^2)`$ preserves the pointwise sign everywhere, as formally certified in Lean 4.35.0.

**Theorem (Ghost-Free Floor and Species Dominance).** 

For the $`D_4`$ bosonic spectrum $`\lambda \in [0, 16/3]`$ and matter counts $`(N_0, N_{\mathrm{Weyl}}, N_1, \xi, r_f)`$ :

- The bosonic propagator denominator $`\lambda - M_{\mathrm{PV}}^2`$ avoids on-shell sub-cutoff ghosts across the $`D_4`$ Brillouin zone $`\lambda \in [0, 16/3]`$ if and only if $`M_{\mathrm{PV}} > \sqrt{16/3} \approx 2.3094`$ (witnessed by a direct ghost pole $`\lambda = 4`$ at $`M_{\mathrm{PV}} = 2`$).
- For $`N_0`$ real scalars with curvature coupling $`\xi`$, $`N_{\mathrm{Weyl}}`$ Weyl fermions with curved curvature ratio $`r_f = I_{\mathrm{lich}}/I_0`$, and $`N_1`$ massless gauge bosons, the induced Einstein-Hilbert coefficient

$

N_{\mathrm{eff}}(N_0, N_{\mathrm{Weyl}}, N_1, \xi, r_f) = N_0(1 - 6\xi) + N_{\mathrm{Weyl}} r_f - 4 N_1

$

vanishes identically for $`\mathcal{N} = 4`$ super-Yang-Mills ($`N_0 = 6, \xi = 1/6, N_{\mathrm{Weyl}} = 4, N_1 = 1, r_f = 1`$).
- Whenever $`N_0 \le 4 N_1`$, $`\xi \ge 0`$, and $`r_f < 0`$, necessarily $`N_{\mathrm{eff}} < 0`$ (the minimal-Higgs no-go). Restoring $`G_{\mathrm{ind}} > 0`$ requires either scalar dominance or negative non-minimal curvature coupling,

$

N_0 > 4 N_1 - N_{\mathrm{Weyl}} r_f
 \text{or} 
\xi < \frac{N_0 + N_{\mathrm{Weyl}} r_f - 4 N_1}{6 N_0}.

$

High-precision Brillouin-zone integration ($`L \in \{16, 24, 32, 48, 64\}`$, $`I_0^{\mathrm{vol1}} = 0.195487`$) across all $`52`$ doubler-free Neuberger overlap configurations ($`m_0 \in [0.1, 1.9], r_W \in [0.5, 2.0]`$) yields strictly negative $`r_{\mathrm{lich}}`$ everywhere (canonical $`m_0 = 1, r_W = 1`$ gives $`r_{\mathrm{lich}} = -0.4670`$). Across $`64`$ five-dimensional Shamir, M\"obius, and Bori\v{c}i domain-wall configurations ($`L_s \in \{4, 8, 12, 16\}`$) , transfer-matrix reflection positivity ($`|H_M| < 1`$) and ghost-free PV mass ($`M_{\mathrm{PV}} > \sqrt{16/3}`$) cap $`r_{\mathrm{lich}} \le +0.2571`$ (falling strictly negative for $`L_s \ge 8`$), never reaching the minimal-Higgs Standard Model threshold $`11/12 \approx 0.9167`$. As summarized in Table (referenced section) and Figure (referenced section)(a), minimal-Higgs Standard Model matter at $`\xi = 0`$ stays repulsive ($`N_{\mathrm{eff}} = -66.42`$), whereas $`\mathrm{Spin}(10)`$ scalar multiplets ($`10_H + 126_H + 45_H`$, $`N_0 = 307`$ real scalars) give $`N_{\mathrm{eff}} = +104.583`$ ($`\ell_P / a_{\mathrm{vol1}} = 0.1081`$) and negative non-minimal coupling $`\xi < -2.767`$ restores $`G_{\mathrm{ind}} > 0`$ even for $`\mathrm{SM} + 3\nu_R`$.

*Ghost-free Sakharov-Visser induced gravity on the unsubtracted canonical $`D_4`$ curved overlap kernel ($m_0 = 1.0, r_W = 1.0, r_{\mathrm{lich*
} = -0.4670$) compared against continuum $`r_f = 1`$ . Here $`126_H`$ is complex and contributes $`252`$ real scalars alongside real $`10_H`$, $`45_H`$, and $`210_H`$ multiplets.}

\setlength{\tabcolsep}{3.8pt}

lcccccc@{}}

Matter Sector & $`(N_0, N_{\mathrm{Weyl}}, N_1, \xi)`$ & $`N_{\mathrm{eff}}`$ (cont.) & $`N_{\mathrm{eff}}`$ (overlap) & $`N_0^{\mathrm{crit}}`$ & $`\xi^{\mathrm{crit}}`$ & $`\ell_P / a_{\mathrm{vol1}}`$ 

$`\mathrm{SM} + 3\nu_R`$ ($`\xi = 0`$) & $`(4, 48, 12, 0)`$ & $`+4.00`$ & $`-66.42`$ & $`70.42`$ & $`-2.767`$ & Repulsive 

$`\mathrm{SM} + 3\nu_R`$ ($`\xi = -3`$) & $`(4, 48, 12, -3)`$ & $`+76.00`$ & $`+5.58`$ & $`70.42`$ & $`-2.767`$ & $`0.4677`$ 

$`\mathrm{Spin}(10)`$ $`10_H`$ & $`(10, 48, 45, 0)`$ & $`-122.00`$ & $`-192.42`$ & $`202.42`$ & $`-3.207`$ & Repulsive 

$`\mathrm{Spin}(10)`$ $`10_H + 210_H`$ & $`(220, 48, 45, 0)`$ & $`+88.00`$ & $`+17.58`$ & $`202.42`$ & $`+0.013`$ & $`0.2635`$ 

$`\mathrm{Spin}(10)`$ $`10_H + 126_H + 45_H`$ & $`(307, 48, 45, 0)`$ & $`+175.00`$ & $`+104.58`$ & $`202.42`$ & $`+0.057`$ & $`0.1081`$ 

$`\mathrm{Spin}(10)`$ $`10_H + 126_H + 210_H`$ & $`(472, 48, 45, 0)`$ & $`+340.00`$ & $`+269.58`$ & $`202.42`$ & $`+0.095`$ & $`0.0673`$ 

\resizebox{\textwidth}{!}{

}

*(a) Ghost-free induced gravity $N_{\mathrm{eff*
}(r_f)$ on $`D_4`$: canonical curved overlap fermions ($`r_{\mathrm{lich}} = -0.4670`$) force minimal-Higgs Standard Model matter repulsive, while $`\mathrm{Spin}(10)`$ scalar dominance ($`N_0 = 307`$) or $`\xi < -2.767`$ restores $`G_{\mathrm{ind}} > 0`$. (b) Positive simplicial deficit $`\varepsilon_h = 2\pi - \sum \theta_h > 0`$ around a shared hinge focusing neighboring null geodesics.}

### Spin-Two Uniqueness

Securing a positive Newton constant still leaves a severe lattice danger: discrete rotational symmetry might permit extra ghost-bearing spin-$`2`$ derivative operators or generate a radiative graviton mass at one loop. Both obstructions are closed algebraically on $`D_4`$ inside Lean 4.35.0 .

Consider the most general five-parameter $`W(F_4)^+`$-invariant quadratic kinetic symbol $`K^{\mu\nu,\rho\sigma}(q; c_1, \dots, c_5)`$ for a symmetric tensor perturbation $`h_{\mu\nu}(q)`$ over $`\mathbb{Q}`$, including the fifth lattice-anisotropic invariant $`I_5`$ (distinct from $`\mathrm{SO}(4)`$ invariants, while hypercubic $`\mathbb{Z}^4`$ breaks $`W(F_4)^+`$ on $`I_5^{\mathbb{Z}^4}`$). Imposing linearized diffeomorphism invariance $`q_\mu K^{\mu\nu,\rho\sigma}(q) = 0`$ for all momenta $`q`$ yields a sharp bidirectional equivalence:

$

\forall q, \nu, \rho, \sigma:\; \sum_{\mu} q_\mu K^{\mu\nu,\rho\sigma}(q; c) = 0
\;\Longleftrightarrow\;
c = c_1(1, -2, +2, -1, 0),

$

uniquely killing the lattice-breaking invariant ($`c_5 = 0`$) and locking the kinetic operator onto the one-dimensional ghost-free Fierz-Pauli / Einstein-Hilbert ray.

At one loop, Lean 4.35.0 certifies the exact four-dimensional Barnes-Rivers spin-$`2`$ ($`P^{(2)}`$) and spin-$`0`$ ($`P^{(0)}`$) transversality and tracelessness identities together with periodic Brillouin-zone total-difference cancellation $`\sum_p (f(p + s) - f(p)) = 0`$. For any transverse vacuum polarization $`T`$, the Ward identity holds on $`m^2 M + T`$ if and only if $`m^2 = 0`$, protecting graviton masslessness against perturbative radiative shifts whenever diffeomorphism covariance is preserved.

### Ten-Frame Jacobson Algebra

Thermodynamic derivations of gravity  ask whether microscopic entanglement equilibrium on small causal diamonds enforces the linearized Einstein equation. On a single rest slice $`u^{(0)} = (1, 0, 0, 0)`$, geodesic-ball equilibrium fixes only the scalar contraction $`G_{\mu\nu} u^\mu u^\nu = 8\pi G_{\mathrm{eff}} T_{\mu\nu} u^\mu u^\nu`$ (yielding $`G_{00} = \frac{1}{2} R^{(3)} = 8\pi G_{\mathrm{eff}} \delta T_{00}`$). Reconstructing all ten independent components of a symmetric $`4 \times 4`$ tensor requires an invertible set of observer frames aligned with the discrete substrate.

Over $`\mathbb{Q}`$, ten $`D_4`$-adapted future-directed unit timelike four-velocities obeying $`u_0^2 - \mathbf{u}^2 = 1`$ span the symmetric tensor space:

$

u^{(0)} = (1,0,0,0),
 
u^{(1..6)} = \left(\frac{5}{4}, \pm\frac{3}{4}, 0, 0\right)_{\!\text{perm}},
 
u^{(7..9)} = (3, 2, 2, 0)_{\text{perm}},

$

combining the rest frame, six axial boosts at Lorentz factor $`\gamma_L = 5/4`$, and three spatial $`D_3 \subset D_4`$ root boosts at $`\gamma_L = 3 = \cosh\eta_0`$ matching the cell-center boost of $`\{3,4,3,4\}`$. With signature $`\eta = \operatorname{\mathrm{diag}}(-1, 1, 1, 1)`$, the momentum-space linearized Einstein tensor reads

$

2 G_{\mu\nu}(h, k) = k_\mu (k \cdot h)_\nu + k_\nu (k \cdot h)_\mu - k^2 h_{\mu\nu} - k_\mu k_\nu h - \eta_{\mu\nu}\bigl(k^\alpha k^\beta h_{\alpha\beta} - k^2 h\bigr).

$

**Theorem (Ten-Frame Reconstruction and Null-Ray Kernel).** 

Let $`M \in \mathbb{Q}^{10 \times 10}`$ map the ten symmetric components of $`S_{\mu\nu}`$ to $`S_{\mu\nu} u^{(a)\mu} u^{(a)\nu}`$ ($`0 \le a \le 9`$) :

- Integer-cleared matrix inversion certifies $`(16 M)(360 M^{-1}) = 5{,}760 I_{10}`$ with exact determinant $`\det(M) = -2{,}460{,}375 / 512 \neq 0`$. Thus $`G_{\mu\nu} u^{(a)\mu} u^{(a)\nu} = 8\pi G_{\mathrm{eff}} T_{\mu\nu} u^{(a)\mu} u^{(a)\nu}`$ across all ten frames holds if and only if $`G_{\mu\nu} = 8\pi G_{\mathrm{eff}} T_{\mu\nu}`$.
- Direct contraction of (referenced equation) obeys the linearized Bianchi identity $`k^\mu G_{\mu\nu}(h, k) = 0`$, forcing stress-energy conservation $`k^\mu T_{\mu\nu} = 0`$ whenever $`G_{\mathrm{eff}} > 0`$.
- Replacing the ten timelike frames with the nine $`D_4`$-adapted rational null rays $`(1, \pm 1, 0, 0)`$ (and permutations) plus $`(3, 2, 2, 1)`$ (and permutations) produces a rank-$`9`$ Gram matrix whose exact one-dimensional kernel is the cosmological-constant shift $`\Lambda \eta_{\mu\nu}`$, forcing $`k_\nu \Lambda = 0`$ under unimodular equilibrium $`G_{\mu\nu} + \Lambda \eta_{\mu\nu} = 8\pi G_{\mathrm{eff}} T_{\mu\nu}`$ with $`k^\mu T_{\mu\nu} = 0`$.

Because Theorem (referenced section) is purely algebraic, lifting it to live discrete dynamics remains explicitly conditional on two physical requirements: boost covariance of $`G_{\mathrm{eff}}`$ across boosted lattice frames (the Lorentz crisis analyzed in Chapter (referenced section)) and local geometric modular Hamiltonians $`K_A = \int T_{00}`$ (stress-tested directly in Chapter 25).

### Simplicial Regge Dynamics

Moving from linearized perturbations toward nonlinear geometry replaces smooth coordinates with flat four-simplices glued along triangular hinges in four-dimensional Regge calculus . Machine-checked Lean 4.35.0 theorems paired with multithreaded Rust solvers establish five concrete gravitational benchmarks .

**Curved 16-cell backreaction and positive $`D_3`$ deficit.** 
On $`D_4`$, every root meets exactly $`8`$ neighbor roots in equilateral triangles ($`192`$ ordered pairs and $`32`$ distinct triangles per site), while the $`x_0 = 0`$ spatial slice $`D_3`$ carries $`12`$ roots. Under geodesic-ball entanglement equilibrium, spatial Regge scalar curvature forces a strictly positive mean deficit angle,

$

R^{(3)} = 2 \rho_L \varepsilon_h = 16\pi G_{\mathrm{eff}} \delta T_{00},
 
\varepsilon_h = \frac{8\pi G_{\mathrm{eff}}}{\rho_L} \delta T_{00} > 0,

$

explicitly separated from the four-dimensional spacetime trace $`R^{(4)} = -8\pi G_{\mathrm{eff}} T^\mu{}_\mu`$ (which vanishes for conformal radiation and equals $`+8\pi G_{\mathrm{eff}}\rho`$ for dust). On a curved four-dimensional $`16`$-cell star with radial deformation parameter $`\alpha`$, the $`4`$-simplex Gram determinant $`(1 + 3\alpha)(1 - \alpha)^3`$ stays positive, discrete Schl\"afli cancellation isolates the Regge equation of motion, and translation invariance yields the exact discrete linearized Bianchi identity:

$

\sum_h A_h \delta\Theta_h = 0,
 
\sum_h \frac{\partial A_h}{\partial l_e} \varepsilon_h = 8\pi G T_e,
 
\sum_e J_{e,\mu} E_e(\delta l) = 0.

$

**Bahr-Dittrich restoration and multi-level Schur coarse-graining.** 
Curved Regge triangulations typically break exact vertex-translation gauge modes at $`O(\alpha^2)`$ unless coarse-grained iteratively . Proving the exact Crabtree-Haynsworth two-step block Schur-complement semigroup $`S_{12} = S_2(S_1)`$ over arbitrary dimensions (requiring only invertibility of the integrated blocks, hence valid on indefinite curved Regge saddle Hessians as well as positive-definite matrices) verifies multi-level $`144`$-simplex $`4\mathrm{D}`$ Regge coarse-graining ($`O(N^{-4})`$ Bahr-Dittrich diffeomorphism restoration under refinement) alongside the $`24`$-cell shifted-Laplacian inertia benchmark $`H = 4 I_{24} - A_{24}`$ (preserving inertia across $`24 \to 16 \to 10 \to 6`$ via Haynsworth additivity ).

**Schwarzschild exteriors, Buchdahl ceiling, and quadrupole waves.** 
In symmetry-reduced variational minisuperspace discretizations (kept strictly distinct from full $`144`$-simplex $`4\mathrm{D}`$ stars), Symanzik cancellation lifts radial Schwarzschild curvature convergence from $`O(h^2)`$ to $`O(h^4)`$, certifying the classical strong-field invariants

$

r_{\mathrm{ph}} = 3 G M,
 
r_{\mathrm{ISCO}} = 6 G M,
 
\frac{2 G M}{R} < \frac{8}{9},
 
\beta_H = 8\pi G M,

$

together with the null barrier ceiling $`V_{\mathrm{null}} \le 1/(27 G^2 M^2)`$, innermost circular angular momentum $`L^2 = 12 G^2 M^2`$, and exact finite-step first law $`\Delta S_{\mathrm{BH}} = \beta_H \Delta M + 4\pi G \Delta M^2`$. For radiative modes, Lean 4 certifies exact transversality, tracelessness, and idempotence ($`\Lambda^2 = \Lambda`$) of the three-dimensional transverse-traceless (TT) gravitational-wave projector isolating the two helicity polarizations $`(+, \times)`$ with strictly positive Peters-Mathews quadrupole power  (Table (referenced section)).

*Induced gravity, ten-frame algebra, simplicial Regge, and classical general-relativity benchmarks alongside explicit scope boundaries .*

\setlength{\tabcolsep}{4.0pt}

ll>{\raggedright\arraybackslash}X>{\raggedright\arraybackslash}X@{}}

Sector & Certified Result & Negative Control & Open Wall 

Planck ratio & $`a_{\mathrm{vol1}} \le 3.631 \ell_P`$, three-route identity & $`\kappa_R < 0`$ violates Dvali tightening & Dynamical $`\kappa_R`$ and $`s_{\mathrm{link}}`$ from bare $`U`$ 

Overlap gravity & $`M_{\mathrm{PV}} > \sqrt{16/3}`$, $`\mathrm{Spin}(10)`$ $`N_{\mathrm{eff}} = +104.58`$ & Minimal SM ($`\xi = 0`$) gives $`-66.42`$ & Non-perturbative 4D quantum-gravity RG 

Spin-$`2`$ & Ward & Unique ray $`c_1(1, -2, 2, -1, 0)`$, $`m_g = 0`$ & $`\mathbb{Z}^4`$ breaks $`W(F_4)^+`$ on $`I_5`$ & All-orders gravitational renormalization 

$`10`$-frame algebra & $`\det M = -2{,}460{,}375/512`$, $`9`$-null $`\Lambda`$ kernel & Single rest slice leaves $`9`$ modes free & Boost covariance and local $`K_A`$ 

Regge & GR & $`\varepsilon_h > 0`$, $`O(N^{-4})`$, $`O(h^4)`$, $`r_{\mathrm{ISCO}} = 6GM`$, TT $`(+, \times)`$ & Flat $`\varepsilon_h = 0`$ gives zero deflection & Arbitrary-volume 4D Pachner continuum limit 

> **Scope (Perturbative Sign Versus Non-Perturbative Quantum Gravity):** This chapter resolves the one-loop sign of induced gravity on $`D_4`$, proves uniqueness of the linearized spin-$`2`$ operator, inverts ten-frame equilibrium algebraically, and verifies finite-star four-dimensional Regge backreaction and classical exterior limits. Non-perturbative ultraviolet-complete four-dimensional quantum gravity and spontaneous derivation of Einstein dynamics from the unmodified bare beat remain strictly open.

Two sharp tests now determine whether this geometric scaffolding holds beyond smooth classical backgrounds. First, does an interacting quantum vacuum actually keep its modular Hamiltonian local enough to sustain ten-frame Jacobson equilibrium, or does entanglement scramble $`K_A`$ into nonlocal many-body operators? Second, when four-simplices are quantized directly into Lorentzian $`\mathrm{SL}(2, \mathbb{C})`$ Engle-Pereira-Rovelli-Livine (EPRL) spin foams around shared interior hinges, do their amplitudes recover discrete Regge geometry? Chapter 25 confronts both questions head-on.

---

## Spin Foams and Modularity

Chapter (referenced section) established that linearized Einstein-Hilbert dynamics and curved Regge variations fit naturally onto the four-dimensional $`D_4`$ geometry, yet classical tensor algebra alone never settles how quantum entanglement or discrete quantum amplitudes generate curved spacetime. Two independent microscopic programs attempt to close that gap: thermodynamic entanglement equilibrium (which requires the entanglement Hamiltonian of a local region to remain spatially local) and Lorentzian spin-foam path integrals (which glue quantum four-simplices across shared interior hinges without flattening curvature to zero).

This chapter subjects both programs to adversarial, zero-shortcut verification . On the entanglement side, we measure exactly how fast local modular Hamiltonians hold near vacuum and how catastrophically they break down in generic mid-spectrum chaotic states. On the spin-foam side, we construct the minimal curved two-interior-hinge Lorentzian $`\mathrm{SL}(2,\mathbb{C})`$ EPRL complex, verify exact $`\mathbb{CP}^1`$ projective invariance across all thirty-two orientation sectors, solve the complex shifted-saddle equations, and map the wide-dihedral flatness peak without conflating finite-complex asymptotics with a full continuum renormalization-group fixed point.

> **Intuition (Why Curvature Demands Two Ingredients):** Picture a tiled floor trying to bend smoothly like a dome. One route tries to infer the bend purely from how tightly neighboring tiles share quantum correlations: if those correlations stay neatly layered like ripples near a calm shore, geometry reads straight off entropy, whereas a boiling sea scrambles correlations across every distance at once. The second route glues rigid four-dimensional pyramids face to face and checks whether their quantum phase interference picks out curved angles instead of collapsing to a flat sheet.

> **Scope (Epistemic Scope of Chapter 25):** All combinatorial identities, antilinear $`J`$-pairing laws, $`\mathbb{CP}^1`$ projective invariances, thirty-two-sector parity expansions, Cartan boost identities, and perturbative modular scaling bounds are proved in the formal proofs and audited by deterministic numerical engines in the code . Full unconstrained non-perturbative spin-foam renormalization and derivation of dynamical curvature from the unmodified bare automaton $`U`$ remain open physics frontiers (Chapter (referenced section)).

### Interacting Modular Locality Scaling

In relativistic quantum field theory on flat Minkowski space, the Bisognano-Wichmann theorem proves that the reduced density matrix $`\rho_A`$ of the vacuum on a half-space $`A`$ has a strictly local entanglement Hamiltonian :

$

  K_A = -\ln \rho_A = 2\pi \int_{x > 0} x   T_{00}(x)  d^3x.

$

Jacobson's thermodynamic derivation of Einstein's equations relies on a local version of this ramp persisting across small causal diamonds . On a discrete lattice, however, microscopic interactions introduce multi-body nonlocal terms into $`K_A`$. Testing whether those nonlocal tails stay perturbatively small near ground states while exploding in generic excited states settles exactly where thermodynamic gravity applies.

Consider an interacting spin-$`1/2`$ XXZ chain of length $`L`$ partitioned into a left half-chain $`A`$ of length $`L/2`$ and its complement $`\bar{A}`$:

$

  H_{\mathrm{XXZ}}(\Delta) = \sum_{j=1}^{L-1} \left( \sigma_j^x \sigma_{j+1}^x + \sigma_j^y \sigma_{j+1}^y + \Delta  \sigma_j^z \sigma_{j+1}^z \right).

$

At the free-fermion point $`\Delta = 0`$, the half-chain modular Hamiltonian $`K_A`$ is strictly quadratic in Jordan-Wigner fermions, so every four-body and higher operator weight vanishes identically. Switching on the interaction $`\Delta \neq 0`$ generates genuine multi-body quartic and nonlocal terms.

**Theorem (Perturbative Modular Nonlocality Scaling).** 

For the gapped or critical interacting XXZ ground state partitioned at the center cut, expanding the half-chain modular Hamiltonian in the orthonormal Pauli-string basis splits into the local Bisognano-Wichmann ramp $`K_{\mathrm{BW}}`$, two-body corrections, and nonlocal multi-body tails:

$

  K_A(\Delta) = K_{\mathrm{BW}} + \delta K_{\mathrm{local}}(\Delta) + \delta K_{\mathrm{nonlocal}}(\Delta).

$

By time-reversal and reflection symmetry, the leading nonlocal Frobenius norm weight scales quadratically in the interaction strength, while the relative nonlocality fraction scales quartically at small coupling:

$

  \|\delta K_{\mathrm{nonlocal}}(\Delta)\|_F = c_2  \Delta^2 + O(\Delta^4),
   
  \frac{\|\delta K_{\mathrm{nonlocal}}(\Delta)\|_F^2}{\|K_A(\Delta)\|_F^2} = \tilde{c}_4  \Delta^4 + O(\Delta^6).

$

Exact singular-value decompositions up to chain length $`L = 14`$ (matching dense ground-state diagonalization to residual below $`10^{-10}`$) verify this perturbative boundary sharply . Near the ground state at moderate coupling, the local Bisognano-Wichmann correlation reaches $`r_{\mathrm{BW}} = 0.9994`$, confirming that low-energy vacuum entanglement closely tracks a linear spatial ramp.

*Ground-state versus mid-spectrum modular locality audit across interacting chains and six-qutrit discrete clusters .*

>{\raggedright\arraybackslash}p{4.1cm}>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash}X@{}}

Physical Regime & Local BW Overlap & Nonlocal Weight & Implication for Gravity 

Free-fermion ground ($`\Delta = 0`$) & $`r_{\mathrm{BW}} = 1.0000`$ & $`0`$ exact & Exact discrete ramp 

Interacting XXZ ground ($`L = 14`$) & $`r_{\mathrm{BW}} = 0.9994`$ & $`O(\Delta^2)`$ norm / $`O(\Delta^4)`$ & Perturbative local horizon 

Mid-spectrum chaotic eigenstates & Destroyed & $`79.82\%`$ multi-body & No local thermal ramp 

Generic 6-qutrit toy cluster & Non-Gibbs & $`81.67\%`$ 3-body & Blocks naive bare-rule lift 

The negative control is equally decisive. Evaluating the exact same Pauli decomposition on mid-spectrum chaotic eigenstates of non-integrable chains reveals that $`79.82\%`$ of the modular Hamiltonian norm sits in nonlocal multi-body strings, matching the $`81.67\%`$ three-body nonlocal modular weight observed on generic six-qutrit discrete clusters in Chapter (referenced section). Thermodynamic entanglement gravity therefore holds only for specially prepared low-energy vacuum-like states near a Lorentz-protected infrared fixed point, never for generic high-entropy microstates of the discrete automaton.

### Universal $\mathbb{CP
^1$ Lorentzian Spin Foams}

The second route builds four-dimensional curved quantum geometry directly from Lorentzian $`\mathrm{SL}(2,\mathbb{C})`$ EPRL spin-foam amplitudes . In the coherent-state Barrett-Dowdall-Fairbairn-Hellmann-Pereira (BDFHP) representation, each four-simplex $`\sigma`$ carries five $`\mathrm{SL}(2,\mathbb{C})`$ group elements $`g_a`$ (one per boundary tetrahedron $`a \in \{0,1,2,3,4\}`$) and ten coherent spinors $`\xi_{ab} \in \mathbb{C}^2 \setminus \{0\}`$ encoding the outward unit normals of the ten shared triangles.

Defining the antilinear structure map $`J : \mathbb{C}^2 \to \mathbb{C}^2`$ by

$

  J \begin{pmatrix} z_0 
 z_1 \end{pmatrix} = \begin{pmatrix} -\overline{z_1} 
 \overline{z_0} \end{pmatrix},

$

every spinor pair obeys the exact algebraic identities

$

  J^2 = -I_2,
   
  \langle J u, J v \rangle = \langle v, u \rangle,
   
  \langle u, J u \rangle = 0.

$

For Barbero-Immirzi parameter $`\gamma > 0`$ and spin $`j_{ab}`$, the holomorphic action contribution of each oriented triangle $`(a,b)`$ inside a single four-simplex takes the exact logarithmic form

$

  S_{ab}(g_a, g_b, z_{ab}) = j_{ab} \ln \frac{\langle g_a^\dagger z_{ab}, \xi_{ab} \rangle^2}{\langle g_b^\dagger z_{ab}, J\xi_{ba} \rangle^2} + i \gamma j_{ab} \ln \frac{\|g_b^\dagger z_{ab}\|^2}{\|g_a^\dagger z_{ab}\|^2},

$

where $`z_{ab} \in \mathbb{CP}^1`$ is the projective spinor variable integrated over the face.

**Proposition (Exact $`\mathbb{CP}^1`$ Projective Invariance).** 

Under any nonzero complex rescaling $`z_{ab} \mapsto \lambda z_{ab}`$ with $`\lambda \in \mathbb{C}^\times`$, both the holomorphic overlap ratio and the norm ratio remain strictly invariant:

$

  \frac{\langle g_a^\dagger (\lambda z_{ab}), \xi_{ab} \rangle^2}{\langle g_b^\dagger (\lambda z_{ab}), J\xi_{ba} \rangle^2} = \frac{\langle g_a^\dagger z_{ab}, \xi_{ab} \rangle^2}{\langle g_b^\dagger z_{ab}, J\xi_{ba} \rangle^2},
   
  \frac{\|g_b^\dagger (\lambda z_{ab})\|^2}{\|g_a^\dagger (\lambda z_{ab})\|^2} = \frac{\|g_b^\dagger z_{ab}\|^2}{\|g_a^\dagger z_{ab}\|^2}.

$

Furthermore, under the Cartan boost $`B(r) = \mathrm{diag}(e^{r/2}, e^{-r/2}) \in \mathrm{SL}(2,\mathbb{C})`$, reversing the rapidity $`r \mapsto -r`$ flips the sign of the logarithmic Regge curvature term identically.

Both algebraic identities are certified in the formal proofs, and direct numerical evaluations across arbitrary complex gauge rescalings verify $`\mathbb{CP}^1`$ invariance to residual below $`6.86 \times 10^{-14}`$ .

### Minimal Two-Hinge Curved Complex $\Delta_4^{(2h)
$}

Single-simplex EPRL studies suffer from a famous degeneracy: one isolated four-simplex has no interior triangles, so its saddle-point equations test boundary dihedral angles without ever probing genuine interior Regge deficit curvature. Even a single-hinge complex cannot test curvature coupling between distinct bulk triangles. To confront the spin-foam flatness problem honestly, we build the minimal two-interior-hinge simplicial 4-manifold $`\Delta_4^{(2h)}`$ consisting of five four-simplices glued across six interior tetrahedra.

**Theorem (Combinatorics and Thirty-Two-Sector Expansion of $`\Delta_4^{(2h)}`$).** 

The minimal two-interior-hinge complex $`\Delta_4^{(2h)}`$ on seven vertices has $`f`$-vector

$

  f\bigl(\Delta_4^{(2h)}\bigr) = (7, 20, 28, 19, 5),

$

yielding Euler characteristic $`\chi(\Delta_4^{(2h)}) = 1`$ and boundary Euler characteristic $`\chi(\partial \Delta_4^{(2h)}) = 0`$. Of its $`19`$ tetrahedra, $`6`$ are interior and $`13`$ form the boundary. Two interior bulk hinges carry valences $`3`$ and $`4`$ and share exactly two four-simplices. Expanding the five-simplex product of parity-summed vertex amplitudes

$

  \mathcal{A}_{\mathrm{2h}} = \prod_{k=0}^{4} \left( A_+^{(k)} + A_-^{(k)} \right)

$

splits identically into $`2^5 = 32`$ orientation sectors: $`2`$ globally uniform sectors ($`+++++`$ and $`---`$) plus $`30`$ mixed orientation sectors.

In the uniform orientation sectors, stationary-phase interference across the two interior hinges with areas $`j_1, j_2`$ and deficit angles $`\varepsilon_1, \varepsilon_2`$ produces the exact curved two-hinge Regge cosine:

$

  A_{\mathrm{uniform}}(j_1, j_2; \varepsilon_1, \varepsilon_2) \propto 2 \cos\!\bigl(\gamma (j_1 \varepsilon_1 + j_2 \varepsilon_2) + \phi_0\bigr).

$

Setting the Barbero-Immirzi parameter to $`\gamma = 0`$ (the Barrett-Crane limit) kills the deficit-angle dependence identically, demonstrating curvature blindness when the Lorentzian boost sector is turned off.

### Complex Shifted Saddles and the Flatness Grid

When the boundary data encode nonzero interior curvature $`(\varepsilon_1, \varepsilon_2) \neq (0, 0)`$, the critical points of the holomorphic EPRL action move off the real integration contour into the complexified group $`\mathrm{SL}(2,\mathbb{C})_{\mathbb{C}}`$. Tracking those complex saddles via damped Newton iteration achieves residual below $`10^{-10}`$ across curved boundary deformations .

Expanding the coupled two-hinge quadratic Hessian $`H`$ around the flat saddle yields the complex shift $`x^* = -H^{-1} g`$, whose off-diagonal cross-hinge element $`h_{12}`$ enforces strict non-factorizability whenever both hinges carry nonzero deficit:

$

  \delta S_{\mathrm{cross}} = -\frac{h_{12}}{\det H}  \Delta j_1  \Delta j_2  a_1  a_2 \neq 0.

$

Thus the two shared simplices genuinely couple curvature at the first hinge to curvature at the second hinge rather than splitting into independent one-hinge copies.

*Dual-route quantum gravity stress tests. (a) Symmetric nine-point wide-dihedral $\Delta_4^{(2h)*
$ Lorentzian EPRL amplitude grid peaking sharply at flat geometry $`(0,0) : 0.990`$ while retaining coupled oscillatory response across curved deficits $`(\varepsilon_1,\varepsilon_2) \neq (0,0)`$. (b) Contrast between near-exact Bisognano-Wichmann locality in the interacting $`L=14`$ XXZ ground state and severe nonlocal multi-body domination in chaotic eigenstates and generic six-qutrit clusters .}

Figure (referenced section)(a) displays the wide-dihedral symmetric nine-point amplitude grid across $`(\varepsilon_1, \varepsilon_2) \in \{-0.35, 0, +0.35\}^2`$. The normalized amplitude peaks cleanly at the flat configuration $`(0, 0)`$ with value $`0.990`$ while decaying smoothly and symmetrically off-axis with coupled Regge phase oscillations .

This result cuts in two directions at once, and honest accounting records both. Positively, the curved $`\Delta_4^{(2h)}`$ spin foam reproduces classical Regge phase weighting and cross-hinge geometric coupling without arbitrary gauge fixing or hand-inserted flatness constraints. Negatively, the sharp peak at $`(0,0)`$ confirms why the spin-foam flatness problem remains a real quantitative obstacle at large spin: suppressing large-deficit oscillations across macroscopic triangulations still requires an explicit coarse-graining and continuum renormalization proof that no discrete gravity program has yet completed.

### Bridge to Horizon Unitarity

Both analyses in this chapter sharpen the exact boundary of what discrete geometry can and cannot deliver today. Near vacuum states, interacting lattice chains preserve local modular structure to $`r_{\mathrm{BW}} = 0.9994`$, while finite curved complexes realize Lorentzian Regge phases cleanly across all thirty-two orientation sectors. Away from vacuum, however, chaotic entanglement becomes $`80\%`$ nonlocal, and continuum four-dimensional quantum gravity remains open. Chapter (referenced section) now turns to the strongest laboratory where quantum unitarity and spacetime curvature collide head-on: black hole horizons, Page curves on the hyperbolic sink, and post-Page information recovery.

---

## Horizons and Page Curves

Black hole evaporation sets the sharpest consistency test between general relativity and unitary quantum mechanics. Hawking's semiclassical calculation predicts thermal radiation whose von Neumann entropy grows monotonically until the black hole vanishes, destroying pure-state information . Exact unitarity demands the opposite: the radiation entropy must rise only until the Page time (when half the horizon degrees of freedom have been emitted) and then bend back down to zero as late Hawking quanta purify early radiation .

On the fixed infinite $`\{3,4,3,4\}`$ honeycomb, two structural features speak directly to this paradox. First, every local region sits coupled to an exponentially branching hyperbolic bath ($`N_D \ge 18^D`$), providing an infinite memoryless sink without requiring an artificial external heat reservoir. Second, the microscopic beat is strictly unitary over $`\mathbb{Z}[\zeta_9][1/6]`$, so information can never vanish at the fundamental level. This chapter verifies genuine dynamical black-hole-plus-bath Page curves against reflecting-cavity negative controls on identical registers, certifies post-Page information recovery via the rotated Petz map, derives the exact three-horizon admissibility window for nonsingular holonomy-bounce interiors, and computes rotating Kerr echo delays for gravitational-wave astronomy .

> **Intuition (Why a Room Must Open to an Expanding Hallway):** Put a hot cup of tea inside a tiny sealed thermos and steam bounces right back off the lid, keeping the interior scrambled forever. Open that same cup onto an endless branching corridor where every step multiplies the number of doorways by eighteen, and outgoing ripples stream away without echoing back. If the underlying dynamics stays strictly reversible, the outgoing stream first looks hotter and more entangled, then carries back every subtle correlation needed to reconstruct the original state cleanly.

> **Scope (Epistemic Scope of Chapter 26):** All exact $`\mathbb{Z}[\zeta_9][1/6]`$ nine-by-nine scrambling unitarity proofs, hyperbolic shell growth bounds ($`N_D \ge 18^D`$), unitary Page turnover identities, matrix-level rotated Petz CPTP trace-preservation theorems, and three-horizon bounce root inequalities are proved in the formal proofs and matched by deterministic Rust and TypeScript verifiers in the code . Full dynamical $`3\{+\}1`$D black hole collapse and semiclassical backreacting Hawking evaporation from the unmodified bare automaton $`U`$ remain an open physics frontier (Chapter (referenced section)).

### Exact Cyclotomic Scrambling and Hyperbolic Sinks

To eliminate floating-point drift from unitary evaporation benchmarks, we construct a two-qutrit scrambling gate $`M_{\mathrm{int}}`$ directly over the canonical ninth-root cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ from Chapter (referenced section). Composing seven elementary layers (two controlled-sum gates $`\mathrm{CSUM}_{01}`$ and $`\mathrm{CSUM}_{10}`$, two ternary Fourier transforms $`F_3 \otimes F_3`$, and three arbitrary $`\mathbb{Z}[\zeta_9][1/6]`$ diagonal phase layers $`D_1, D_2, D_3`$) defines

$

  M_{\mathrm{int}}(d_1, d_2, d_3) = D_3  (F_3 \otimes F_3)  D_2  \mathrm{CSUM}_{10}  (F_3 \otimes F_3)  D_1  \mathrm{CSUM}_{01}.

$

**Theorem (Exact $`\mathbb{Z}[\zeta_9).** [1/6]`$ Scrambling Unitarity and Sink Decay]

For every choice of integer phase exponents $`d_1, d_2, d_3 : \mathrm{Fin} 9 \to \mathbb{N}`$, the unnormalized integer-ring matrix $`M_{\mathrm{int}}`$ satisfies exact left and right unitarity over $`\mathbb{Z}[\zeta_9][1/6]`$:

$

  M_{\mathrm{int}}^\dagger M_{\mathrm{int}} = 81  I_9,
   
  M_{\mathrm{int}} M_{\mathrm{int}}^\dagger = 81  I_9.

$

Coupled to an outgoing hyperbolic radiation sink on $`\{3,4,3,4\}`$, shell counts obey $`N_D \ge 18^D`$ at depth $`D`$, so single-shell return probability decays at least exponentially as $`1 / N_D \le 18^{-D}`$ with zero finite-box recurrences.

This pairing guarantees two properties simultaneously: internal black hole scrambling stays exact over $`\mathbb{Z}[\zeta_9][1/6]`$ without loss of norm, while emitted radiation quanta escape cleanly into fresh bath slots rather than bouncing off a periodic wall.

### Dynamical Page Curve vs.\ Reflecting Cavity Control

A credible Page-curve verification requires a strict negative control on the exact same radiation register $`R`$. We simulate an $`N`$-qutrit unitary system partitioned into an internal black hole register $`B`$ and an outgoing radiation register $`R`$ across $`N = 8`$ ($`4\{+\}4`$ split, Hilbert dimension $`3^8 = 6{,}561`$) and $`N = 9`$ ($`5\{+\}5`$ swap horizon, Hilbert dimension $`3^9 = 19{,}683`$).

At each evaporation step, $`M_{\mathrm{int}}`$ scrambles the remaining black hole qutrits and swaps one qutrit irreversibly into the fresh hyperbolic bath register $`R`$. In the reflecting-cavity control, the exact same scrambling gate acts on identical register $`R`$, except outgoing qutrits reflect back into $`B`$ instead of decoupling into the expanding sink.

*Dynamical $\mathbb{Z*
[\zeta_9][1/6]$ black-hole-plus-bath Page curves versus reflecting-cavity controls on identical radiation registers $`R`$ .}

>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash}p{2.2cm}>{\raggedright\arraybackslash}p{2.9cm}>{\raggedright\arraybackslash}p{2.9cm}>{\raggedright\arraybackslash}X@{}}

System Split & Peak $`S(R)`$ & Final Sink $`S(R)`$ & Final Cavity $`S(R)`$ & Purity Residual $`|S(R)\{-\}S(B)|`$ 

$`4\{+\}4`$ ($`N = 8`$) & $`1.7415`$ & $`3.11 \times 10^{-15}`$ & $`3.8743`$ & $`< 10^{-14}`$ 

$`5\{+\}5`$ ($`N = 9`$) & $`2.0203`$ & $`5.22 \times 10^{-15}`$ & $`4.9565`$ & $`0`$ exact 

As Table (referenced section) and Figure (referenced section)(a) demonstrate, the hyperbolic-sink trajectory rises smoothly to its Page peak ($`1.7415`$ bits-equivalent nats for $`4\{+\}4`$ and $`2.0203`$ for $`5\{+\}5`$) and returns cleanly to $`0`$ (to $`10^{-15}`$ machine precision) once evaporation finishes, maintaining exact bipartite purity $`|S(R) - S(B)| = 0`$ at every step. By contrast, the reflecting-cavity control climbs monotonically toward thermal saturation ($`3.8743`$ and $`4.9565`$) and never turns over.

### Post-Page Hayden-Preskill Recovery via Rotated Petz

Recovering a small diary state $`M`$ thrown into an already-entangled post-Page black hole requires an explicit quantum channel rather than merely checking entropy curves. Following the universal recovery framework of Junge, Renner, Sutter, Wilde, and Winter (JRSW) , we audit the rotated Petz recovery channel on the evaporating $`\mathbb{Z}[\zeta_9][1/6]`$ dynamics.

Given Kraus operators $`\{K_b\}`$ describing the evaporation channel from diary $`M`$ (dimension $`d_M`$) to radiation $`R`$ with output state $`\sigma_R = d_M^{-1} \sum_b K_b K_b^\dagger`$, the rotated Petz Kraus family parameterized by modular flow time $`t \in \mathbb{R}`$ is

$

  L_b^{(t)} = \frac{1}{\sqrt{d_M}}  K_b^\dagger  \sigma_R^{-(1 - i t)/2}.

$

Averaging over $`t`$ with the universal JRSW twirling kernel

$

  \beta_0(t) = \frac{\pi}{2 \bigl(\cosh(\pi t) + 1\bigr)}

$

produces the universal rotated Petz recovery map $`\mathcal{R}_{\mathrm{Rot}}`$.

**Theorem (Trace Preservation and Twirling Normalization of Rotated Petz).** 

On any positive support $`\sigma_R`$, the rotated Petz Kraus family satisfies exact complete-positivity trace preservation for every $`t \in \mathbb{R}`$:

$

  \sum_b \bigl(L_b^{(t)}\bigr)^\dagger L_b^{(t)} = I_{d_R}.

$

The JRSW twirling kernel $`\beta_0(t)`$ integrates analytically via the antiderivative $`\frac{1}{2}\tanh(\pi t / 2)`$, yielding symmetric truncated mass $`\tanh(\pi T / 2) \in (0, 1)`$ and exact tail bound $`2 / (e^{\pi T} + 1)`$ over $`|t| > T`$.

Evaluating the entanglement recovery fidelity $`F_{\mathrm{Rot}}`$ on the exact post-Page $`(3, 4)`$ radiation partition yields $`F_{\mathrm{Rot}} = 0.9683`$, whereas the identical recovery protocol applied to a young pre-Page black hole collapses to $`F_{\mathrm{Rot}} = 0.3738`$ (Figure (referenced section)(b)) . Information hidden behind the horizon becomes decodable from outgoing radiation only after the Page transition, matching the Hayden-Preskill decoding threshold quantitatively.

*Unitary black hole evaporation on the hyperbolic sink. (a) Exact $5{+*
5$ ($`N=9`$) $`\mathbb{Z}[\zeta_9][1/6]`$ Page curve rising to $`2.0203`$ and purifying to $`5.22 \times 10^{-15}`$ contrasted against the reflecting-cavity control saturating at $`4.9565`$ on identical register $`R`$. (b) JRSW rotated Petz entanglement recovery fidelity jumping from $`0.3738`$ before the Page time to $`0.9683`$ after the Page transition .}

### Three-Horizon Bounce Admissibility and Kerr Echoes

Classical Schwarzschild collapse drives the central density $`\rho`$ to infinity at $`r = 0`$. In a discrete lattice with maximum local ternary information density, gravitational collapse encounters a Planck-scale critical density $`\rho_c`$. Modeling a collapsing spherical dust shell with a holonomy-regularized effective Friedmann law yields the nonsingular bounce equation

$

  \dot{R}^2 = \frac{2 G M}{R} \left( 1 - \frac{\rho(R)}{\rho_c} \right) - k_{\mathrm{shell}}.

$

Because the turnaround occurs strictly where $`\rho(R_{\mathrm{bounce}}) = \rho_c`$, the shell never reaches $`R = 0`$. Solving the resulting horizon roots analytically enforces the Three-Horizon Admissibility ordering :

$

  0 < R_{\mathrm{bounce}} < R_{\mathrm{inner}} < R_{\mathrm{outer}} < 2 G M.

$

Whenever $`R_{\mathrm{bounce}}`$ sits strictly inside the inner trapping horizon $`R_{\mathrm{inner}}`$, the exterior spacetime preserves classical Schwarzschild-Kerr geometry down to Planckian proximity while capping interior curvature cleanly at $`\rho \le \rho_c`$.

Matching Bekenstein-Hawking entropy across saturated ternary $`\mathbb{Z}_3`$ ports on the $`D_4`$ horizon fixes a saturated-port upper bound on the unit-volume lattice spacing $`a_{\mathrm{vol1}} / \ell_P \le 3.63`$ . Extending a proper-distance reflective cutoff $`d_{\mathrm{prop}} = a_{\mathrm{vol1}}`$ outside a rotating Kerr remnant of mass $`M`$ and dimensionless spin $`a_* \in [0, 1)`$ gives horizon radius and surface gravity

$

  r_+ = M \bigl(1 + \sqrt{1 - a_*^2}\bigr),
   
  \kappa_+ = \frac{\sqrt{1 - a_*^2}}{2 r_+}.

$

The resulting spin-dependent round-trip gravitational-wave echo delay is 

$

  \Delta t_{\mathrm{echo}}(a_*) = \frac{1}{\kappa_+} \ln\!\left( \frac{2 r_+}{\kappa_+ a_{\mathrm{vol1}}^2} \right).

$

For a $`30 M_\odot`$ remnant, $`\Delta t_{\mathrm{echo}}`$ rises monotonically with spin from $107.46 $ms at $`a_* = 0`$ to $128.99 $ms at $`a_* = 0.70`$ ($`1.200\times`$), $177.16 $ms at $`a_* = 0.90`$ ($`1.649\times`$), and $436.62 $ms at $`a_* = 0.99`$ ($`4.063\times`$). For a GW150914-like merger remnant ($`62 M_\odot`$, $`a_* = 0.68`$), the predicted echo spacing is $264.6 $ms.

Whether real astrophysical horizons possess nonzero Planck-scale reflectivity $`|R(\omega)| > 0`$ or absorb all infalling perturbations cleanly remains an open observational question tested directly against LIGO/Virgo/KAGRA data in Chapter (referenced section). With classical gravity, spin foams, and unitary horizons audited across Part IX, Part X moves outward to cosmological scales, empirical datasets, and forty concrete experimental protocols.

---

# Part: Cosmology and Probes

Part IX tested four routes from discrete geometry toward four-dimensional gravity: curved-overlap induced stiffness in Chapter (referenced section), simplicial Regge backreaction, interacting modular locality and interior-hinge Lorentzian spin foams, and unitary black-hole Page curves backed by the exponential honeycomb sink. Mathematical consistency inside a model, however, never settles whether a framework survives contact with nature. Part X confronts every surviving effective sector directly against live collider, electroweak precision, direct-detection, cosmological, gravitational-wave, quantum-hardware, and cortical electrophysiology data, recording retired failures beside surviving windows without post-hoc shielding.

Chapter (referenced section) audits the discrete $`\{3,4,3,4\}`$ warp-shell ladder simultaneously against collider Kaluza-Klein bounds, correlated spin-$`1`$ electroweak oblique precision, live LUX-ZEPLIN direct-detection limits, big-bang nucleosynthesis, strong-CP protection, leptogenesis, and Goldberger-Wise perturbativity, showing how bare shells $`k \ge 20`$ close and leave shell $`k_{\mathrm{EW}} = 19`$ as the sole surviving discrete window alongside its honest little-hierarchy tuning cost. Chapter 28 extends that empirical audit to unimodular vacuum energy, dark-energy evolution, primordial cosmic microwave background baselines, and rotating Kerr horizon echoes. Chapter 29 then brings the program to the benchtop, assembling a forty-protocol experimental suite spanning near-term cloud quantum processors, optical and acoustic $`D_4`$ platforms, and folded-sulcus intracranial electrophysiology.

---

## Warped Hierarchies

Part IX examined four concrete gravitational windows on $`D_4`$ and $`\{3,4,3,4\}`$, closing with unitary horizon entropy and rotated Petz recovery on the exponential bulk sink. Confronting nature immediately exposes the twenty-order-of-magnitude hierarchy separating the reduced Planck mass $`\bar{M}_{\mathrm{Pl}} = 2.435 \times 10^{18} \mathrm{GeV}`$ from the electroweak scale $`v = 246.22 \mathrm{GeV}`$ alongside the dark-matter density $`\Omega_c h^2 = 0.1200`$ . On a fixed discrete hyperbolic honeycomb, radial depth does not vary continuously: each outward hop across a $`24`$-cell shell rescales horosphere lengths by the exact algebraic warp factor $`\lambda = 3 + 2\sqrt{2}`$, locking candidate infrared scales onto an unforgiving discrete ladder .

Auditing that discrete ladder simultaneously against eight coupled experimental and consistency constraints reveals how severely real data trims parameter space. When spin-$`1`$ Kaluza-Klein gauge bosons replace spin-$`2`$ gravitons in electroweak precision fits, ghost-inducing brane-localized gluon lifts are retired, Goldberger-Wise backreaction stays perturbative, and live LUX-ZEPLIN (LZ) 2024 xenon limits  are applied under the Baxter et al. (2021) Standard Halo Model, both the bare $`k_{\mathrm{EW}} = 20`$ shell and an intermediate $`1{,}800 \mathrm{GeV}`$ throat fail cleanly. A single discrete $`\{3,4,3,4\}`$ shell survives all eight constraints: $`k_{\mathrm{EW}} = 19`$ ($`\Lambda_{\mathrm{IR}} = 6{,}935.5 \mathrm{GeV}`$), carrying an irreducible, candidly quantified little-hierarchy tuning cost .

> **Intuition (Why Integer Shells Make Experimental Exclusion Sharp):** A continuous warped extra dimension can slide its infrared energy scale smoothly upward by ten or twenty percent whenever collider or dark-matter bounds tighten. On the $`\{3,4,3,4\}`$ honeycomb, neighboring radial floors sit a factor of $`5.83`$ apart. Once collider gluon bounds, spin-$`1`$ electroweak precision, and perturbative radion stability close shell $`20`$ at $`1.19 \mathrm{TeV}`$, the model cannot stop halfway: it jumps cleanly to shell $`19`$ at $`6.94 \mathrm{TeV}`$, surviving every current bound while paying a measurable electroweak fine-tuning price.

### Discrete Warp Shells

Stepping radially through the $`\{3,4,3,4\}`$ honeycomb stretches horosphere coordinates by an exact quadratic irrational fixed by Coxeter geometry in Chapter (referenced section). That geometric ratio determines both the discrete ladder of candidate infrared scales and the mass ordering of spin-$`1`$ and spin-$`2`$ Kaluza-Klein resonances .

Each radial step multiplies lengths by $`\lambda = 3 + 2\sqrt{2} = (1 + \sqrt{2})^2 \approx 5.828427`$, corresponding to hyperbolic geodesic step $`\eta_0 = \ln\lambda = \operatorname{arccosh}(3) \approx 1.762747`$ (bounded strictly inside $`7/4 < \eta_0 < 9/5`$). Assigning $`k`$ discrete radial shells between the ultraviolet Planck scale and the infrared brane yields the scale ladder

$

\Lambda_{\mathrm{IR}}(k) = \bar{M}_{\mathrm{Pl}} \lambda^{-k},
 
k \pi R = k \eta_0,
 
k_{\mathrm{EW}}(\Lambda_{\mathrm{IR}}) = \frac{\ln(\bar{M}_{\mathrm{Pl}}/\Lambda_{\mathrm{IR}})}{\eta_0},

$

fixing exact discrete infrared scales $`\Lambda_{\mathrm{IR}}(19) = 6{,}935.5 \mathrm{GeV}`$ ($`k\pi R = 33.49`$), $`\Lambda_{\mathrm{IR}}(20) = 1{,}190.0 \mathrm{GeV}`$ ($`k\pi R = 35.25`$), and $`\Lambda_{\mathrm{IR}}(21) = 204.2 \mathrm{GeV}`$ ($`k\pi R = 37.02`$). Any continuous non-discrete scale $`\Lambda_{\mathrm{IR}}`$ maps via (referenced equation) to a real depth $`k_{\mathrm{EW}}`$.

Solving the five-dimensional Sturm-Liouville warped wave equations anchors the first excited Kaluza-Klein masses to zeros of Bessel functions $`J_1`$ and $`J_0`$:

$
\begin{aligned}

m_1^{\mathrm{grav}} &= j_{1,1} \Lambda_{\mathrm{IR}} \approx 3.8317 \Lambda_{\mathrm{IR}},
&
m_1^{\mathrm{vec}} &= j_{0,1} \Lambda_{\mathrm{IR}} \approx 2.4048 \Lambda_{\mathrm{IR}},
\nonumber

\frac{m_1^{\mathrm{grav}}}{m_1^{\mathrm{vec}}} &= \frac{j_{1,1}}{j_{0,1}} \approx 1.5933 \in \left(\frac{3}{2},  \frac{8}{5}\right).

\end{aligned}
$

Because bare spin-$`1`$ bulk gauge bosons sit $`1.593\times`$ lighter than spin-$`2`$ Kaluza-Klein gravitons, collider dijet and $`t\bar{t}`$ resonance limits ($`m_{\mathrm{KK}} > 4.2 \mathrm{TeV}`$) strike the gluon first. Shell $`k_{\mathrm{EW}} = 21`$ fails catastrophically ($`m_1^{\mathrm{grav}} = 782.3 \mathrm{GeV}`$, $`m_1^{\mathrm{gluon}} = 491.0 \mathrm{GeV}`$). Bare shell $`k_{\mathrm{EW}} = 20`$ clears the graviton search at $`4{,}559.5 \mathrm{GeV}`$, yet its bare Kaluza-Klein gluon lands at $`2{,}861.6 \mathrm{GeV} < 4.2 \mathrm{TeV}`$. Crucially, earlier attempts to lift the gluon mass upward using an infrared brane-localized kinetic term (BKT) fail on sign consistency: a ghost-free positive infrared BKT lowers $`m_1^{\mathrm{gluon}}`$ further, whereas raising $`m_1^{\mathrm{gluon}}`$ requires a negative ghost-inducing kinetic coefficient. Requiring ghost-free bare bulk gluons above $`4.2 \mathrm{TeV}`$ therefore enforces the strict collider floor

$

\Lambda_{\mathrm{IR}} \ge \frac{4{,}200 \mathrm{GeV}}{j_{0,1}} = 1{,}746.5 \mathrm{GeV},

$

eliminating bare shell $`k_{\mathrm{EW}} = 20`$ on collider grounds alone .

### Electroweak Oblique Floor

Precision measurements at the $`Z`$ pole impose an even stronger lower bound on $`\Lambda_{\mathrm{IR}}`$ than direct collider searches, while Goldberger-Wise moduli stabilization caps how heavy the scalar radion can become without destroying the warped background geometry .

Correlated PDG 2024 Peskin-Takeuchi electroweak precision parameters ($`S = -0.04 \pm 0.10`$, $`T = 0.01 \pm 0.12`$, correlation $`\rho_{ST} = 0.92`$) admit a $`95\%`$ confidence region $`\chi^2_{ST} < 5.9915`$ on two degrees of freedom. Because electroweak oblique shifts originate from tree-level mixing with spin-$`1`$ Kaluza-Klein gauge bosons rather than spin-$`2`$ gravitons, substituting $`j_{1,1}`$ for $`j_{0,1}`$ spuriously suppresses $`S`$ and $`T`$ by $`(j_{1,1}/j_{0,1})^2 = 2.539\times`$ and hides genuine exclusions. Under the true spin-$`1`$ scale with custodial $`\mathrm{SO}(4)`$ symmetry (Chapter (referenced section)), the warped Agashe-Delgado-May-Sundrum (ADMS) infrared-Higgs shift and flat reference read

$

S_{\mathrm{RS}} = 2\pi\!\left(\frac{v}{\Lambda_{\mathrm{IR}}}\right)^2,
 
S_{\mathrm{flat}} = 4\pi\!\left(\frac{v}{m_1^{\mathrm{vec}}}\right)^2,

$

controlling the oblique ellipsoid directly.

**Theorem (Spin-1 Oblique Decoupling and Perturbative Backreaction).** 

For warped five-dimensional gauge fields with custodial $`\mathrm{SO}(4)`$ protection, correlated $`(S, T)`$ covariance ($`\sigma_S, \sigma_T > 0`$, $`|\rho_{ST}| < 1`$), and Goldberger-Wise stabilization :

- The correlated quadratic form

$

\chi^2_{ST}(\Delta S, \Delta T) = \frac{1}{1 - \rho_{ST}^2}\left[\left(\frac{\Delta S}{\sigma_S}\right)^2 - 2\rho_{ST}\frac{\Delta S \Delta T}{\sigma_S \sigma_T} + \left(\frac{\Delta T}{\sigma_T}\right)^2\right]

$

is strictly positive definite, decoupling as $`1/\Lambda_{\mathrm{IR}}^2`$ under $`S_{\mathrm{RS}} = 2\pi(v/\Lambda_{\mathrm{IR}})^2`$.
- Dropping custodial $`\mathrm{SO}(4)`$ activates the tree-level shift

$

T_{\mathrm{noCust}} = \frac{\pi k \pi R}{2\cos^2\theta_W}\left(\frac{v}{\Lambda_{\mathrm{IR}}}\right)^2,

$

inflating $`T`$ by more than $`52\times`$ over the one-loop custodial floor (driving $`\chi^2_{ST} = 3{,}386.3`$ at $`k_{\mathrm{EW}} = 20`$ and $`109.7`$ at $`\Lambda_{\mathrm{IR}} = 2{,}700 \mathrm{GeV}`$).
- In perturbative Goldberger-Wise stabilization, the bulk backreaction parameter $`l \varepsilon`$ is fixed directly by the radion-to-scale ratio:

$

l \varepsilon = \frac{\sqrt{3}}{2} \frac{m_{\mathrm{rad}}}{\Lambda_{\mathrm{IR}}},

$

requiring $`m_{\mathrm{rad}} / \Lambda_{\mathrm{IR}} \le 0.25`$ to maintain controlled small-backreaction geometry.

Evaluating the correlated PDG 2024 ellipsoid against the true spin-$`1`$ shift enforces the strict warped oblique floor

$

\Lambda_{\mathrm{IR}} \ge 2{,}575.6 \mathrm{GeV}   (\text{warped } S_{\mathrm{RS}}),
 
\Lambda_{\mathrm{IR}} \ge 1{,}225.7 \mathrm{GeV}   (\text{flat } S_{\mathrm{flat}}).

$

Together, (referenced equation), (referenced equation), and (referenced equation) permanently close both formerly explored low-scale windows:

- **Excluded Window A ($`k_{\mathrm{EW}} = 20`$, $`\Lambda_{\mathrm{IR}} = 1{,}190.0 \mathrm{GeV}`$, $`m_{\mathrm{rad}} = 1{,}200 \mathrm{GeV}`$):** Fails warped spin-$`1`$ $`(S, T)`$ decisively ($`S_{\mathrm{RS}} = 0.2690`$, $`T_{\mathrm{1L}} = 0.0560`$, $`\chi^{2,\mathrm{RS}}_{ST} = 48.94 \gg 5.99`$, while even $`S_{\mathrm{flat}}`$ fails at $`6.37`$), fails bare LHC gluon limits ($`2{,}861.6 \mathrm{GeV}`$), and breaks Goldberger-Wise perturbativity ($`m_{\mathrm{rad}}/\Lambda_{\mathrm{IR}} = 1.008`$, $`l\varepsilon = 0.873`$, $`\log_{10}(v_{\mathrm{UV}}/v_{\mathrm{IR}}) = 26.7`$ at $`l = 0.5`$).
- **Excluded Window B ($`\Lambda_{\mathrm{IR}} = 1{,}800.0 \mathrm{GeV}`$, derived $`k_{\mathrm{EW}} = 19.765`$, $`m_{\mathrm{rad}} = 1{,}500 \mathrm{GeV}`$):** Clears the bare LHC gluon bound at $`4{,}328.7 \mathrm{GeV}`$, yet fails true spin-$`1`$ $`(S, T)`$ beyond $`99.9\%`$ confidence ($`S_{\mathrm{RS}} = 0.1176`$, $`T_{\mathrm{1L}} = 0.0245`$, $`\chi^{2,\mathrm{RS}}_{ST} = 13.98 \gg 5.99`$) and breaks small-backreaction Goldberger-Wise theory ($`m_{\mathrm{rad}}/\Lambda_{\mathrm{IR}} = 0.833`$, $`l\varepsilon = 0.722`$).

### Dark Matter Channels

Live LUX-ZEPLIN 2024 spin-independent xenon recoil limits ($`4.2`$ tonne-years ) act in tandem with collider and oblique constraints to retire three naive dark-matter benchmarks permanently while isolating three distinct surviving channels .

Three early benchmarks are formally retired. First, pure elastic Dirac dark matter ($`\delta m = 0`$) coupled via $`U(1)_{B-L}`$ ($`40 \mathrm{GeV}`$) or electroweak $`Z`$-boson exchange ($`1.12 \mathrm{TeV}`$ doublet) exceeds live LZ 2024 bounds by $`8{,}452\times`$ and $`6.85 \times 10^7\times`$ respectively. Second, a bulk $`J_0`$ Kaluza-Klein dark-matter (KK-DM) mode at $`k_{\mathrm{EW}} = 20`$ ($`m_{\mathrm{DM}} = 2{,}861.6 \mathrm{GeV}`$) overcloses Planck cold dark matter by $`6.12\times`$ ($`\Omega_c h^2 = 0.7344`$), while lowering $`\Lambda_{\mathrm{IR}}`$ to fix $`\Omega_c h^2 = 0.1200`$ pulls the spin-$`2`$ graviton into LHC exclusion. Third, an unprotected light $`k_{\mathrm{EW}} = 20`$ radion ($`m_{\mathrm{rad}} = 169.3 \mathrm{GeV}`$) mediates spin-independent nuclear scattering exceeding live LZ 2024 by $`62.1\times`$ (infrared trace anomaly) and $`58.6\times`$ (Randall-Sundrum 1 (RS1) bulk-gluon anomaly $`f_{\mathrm{rad,bulk}} = 0.9716`$) even after tree-level $`Z`$ exchange is shut off.

**Theorem (Pseudo-Dirac Decoupling and Inelastic Recoil Cutoff).** 

For a Majorana-split Dirac doublet $`(\chi_L, \chi_R^c)`$ with splitting $`\delta m > 0`$, warped radion mass $`m_{\mathrm{rad}}`$, and target nucleus $`^{131}\mathrm{Xe}`$ of reduced mass $`\mu_{\mathrm{Xe}} = m_{\mathrm{DM}} M_{\mathrm{Xe}} / (m_{\mathrm{DM}} + M_{\mathrm{Xe}})`$ :

- The $`45^\circ`$ orthogonal rotation $`O`$ diagonalizing the symmetric Majorana mass matrix maps the diagonal vector $`Z`$-current strictly off-diagonal,

$

M_\chi = \begin{pmatrix} \delta m / 2 & M 
 M & \delta m / 2 \end{pmatrix},
 
O^T \operatorname{diag}(1, -1) O = \begin{pmatrix} 0 & 1 
 1 & 0 \end{pmatrix},

$

shutting off elastic tree-level $`Z`$ scattering identically (and suppressing single-entry asymmetric models by $`\cos^2(2\theta) = \delta m^2/(4M^2 + \delta m^2) < 10^{-13}`$).
- Endothermic upscattering $`\chi_1 N \to \chi_2 N`$ is kinematically forbidden at all halo velocities $`v \le v_{\max}`$ whenever

$

\delta m > \delta m_{\mathrm{crit}}(m_{\mathrm{DM}}) = \frac{1}{2} \mu_{\mathrm{Xe}}  v_{\max}^2.

$

- Radion-mediated elastic nuclear recoil scales quartically with radion stiffness,

$

\sigma_{\mathrm{rad}} \propto f_{\mathrm{rad}}^2 (\Lambda_{\mathrm{rad}}  m_{\mathrm{rad}})^{-4},
 
f_{\mathrm{rad,bulk}} = 1 - \frac{1}{k \pi R} \in (0, 1),

$

giving $`f_{\mathrm{rad,bulk}} = 0.9701`$ at $`k_{\mathrm{EW}} = 19`$.

Integrating the stiff $`2 \to 2`$ co-annihilation Boltzmann equation for the electroweak doublet fixes the exact Planck thermal relic mass at $`m_{\mathrm{DM}} = 1{,}117.2 \mathrm{GeV}`$ ($`x_f = 27.54`$, $`\Omega_c h^2 = 0.12000`$). Adopting the official LZ 2024 Baxter et al. (2021) Standard Halo Model (SHM) ($`v_0 = 238 \mathrm{km/s}`$, $`v_E = 250 \mathrm{km/s}`$, $`v_{\mathrm{esc}} = 544 \mathrm{km/s}`$, $`v_{\max} = 794 \mathrm{km/s}`$) sets the exact $`^{131}\mathrm{Xe}`$ inelastic threshold at $`\delta m_{\mathrm{crit}} = 385.84 \mathrm{keV}`$ ($`442.18 \mathrm{keV}`$ at a conservative $`850 \mathrm{km/s}`$ halo ceiling), with the velocity-integral ratio $`\eta(v_{\min}^*)/\eta(0)`$ serving as a conservative kinematic phase-space upper bound. Consequently, a sub-threshold splitting of $`\delta m = 200 \mathrm{keV}`$ leaves $`\eta(v_{\min}^*)/\eta(0) = 2.865 \times 10^{-2}`$ and still violates LZ 2024 by $`1.96 \times 10^6\times`$, while bare electroweak dimension-$`5`$ splitting $`v^2 / M_{\mathrm{PS}} = 0.422 \mathrm{keV}`$ falls nearly three orders of magnitude short. Clearing the inelastic wall at $`\delta m = 500 \mathrm{keV}`$ requires an intermediate singlet mediator near $`M_5 \approx 1.21 \times 10^8 \mathrm{GeV}`$ or a dark scalar expectation value $`v_{\mathrm{dark}} \approx 8.47 \mathrm{TeV}`$.

Three dark-matter channels survive all current observational and astrophysical bounds cleanly:

- **Inelastic pseudo-Dirac dark twin:** Anchored at $`m_{\mathrm{DM}} = 1{,}117.2 \mathrm{GeV}`$ with $`\delta m = 500 \mathrm{keV} > 385.84 \mathrm{keV}`$, this channel shuts off tree-level $`Z`$ scattering completely. At shell $`k_{\mathrm{EW}} = 19`$ ($`m_{\mathrm{rad}} = 1{,}430 \mathrm{GeV}`$), combined radion and one-loop electroweak scattering sits at $`\sigma_{\mathrm{SI}}/\sigma_{\mathrm{LZ}} = 0.00742`$ (IR) and $`0.00741`$ (bulk), clearing Fermi-LAT dwarf-spheroidal limits ($`0.096\times`$) and testable via XLZD and displaced $`\chi_2 \to \chi_1 f \bar{f}`$ vertices at HL-LHC and MATHUSLA.
- **Sub-GeV $`\mathbb{Z}_3`$ / $`\Delta(27)`$ strongly interacting massive particle (SIMP):** Thermal $`3 \to 2`$ cannibalization  matches $`\Omega_c h^2 = 0.12000`$ across $`20 \mathrm{MeV} \le m_{\mathrm{SIMP}} \le 350 \mathrm{MeV}`$, bounded below by Bullet Cluster self-interaction ($`\sigma/m < 1.0 \mathrm{cm}^2/\mathrm{g}`$ , excluding $`10 \mathrm{MeV}`$) and above by perturbativity ($`\alpha_{\mathrm{eff}} \le 4\pi`$, excluding $`\ge 500 \mathrm{MeV}`$). The representative $`120 \mathrm{MeV}`$ benchmark ($`\alpha_{\mathrm{eff}} = 4.004`$, $`\sigma/m = 0.161 \mathrm{cm}^2/\mathrm{g}`$) deposits zero nuclear recoil in LZ 2024 ($`E_{R,\max} = 1.58 \times 10^{-3} \mathrm{keV}`$) and is directly testable at LDMX and Belle II.
- **Separate $`\mathbb{Z}_{18}`$ QCD axion branch:** As established in Chapter (referenced section), trading Nelson-Barr for the separate $`\mathbb{Z}_{18}`$ QCD axion ($`m_a \approx 5.7 \mu\mathrm{eV}`$ at $`f_a = 10^{12} \mathrm{GeV}`$) supplies $`100\%`$ cold dark matter with zero nuclear recoil, testable at ADMX and CAPP. By contrast, an ultralight $`N_{\mathrm{QCD}} = 0`$ $`\mathbb{Z}_{18}`$ axion-like particle matching Planck/ACT cosmic birefringence ($`\Delta\beta(\pi) = 0.2787^\circ`$ ) remains strictly a sub-$`1\%`$ component ($`\le 0.12\%`$ at $`f_a = 2 \times 10^{16} \mathrm{GeV}`$).

### Perturbative Survival Window

Combining all eight constraints simultaneously isolates a single surviving discrete $`\{3,4,3,4\}`$ shell alongside one non-discrete continuous effective-theory reference . The coupled audit enforces live LZ 2024 direct detection, correlated PDG 2024 spin-$`1`$ $`(S, T)`$ precision, bare LHC Kaluza-Klein resonance bounds, big-bang nucleosynthesis radiation ($`\Delta N_{\mathrm{eff}} < 0.28`$), UV-brane-sequestered $`\mathbb{Z}_{18}`$ Nelson-Barr strong-CP stability (with no conflated QCD axion ), Planck dark-matter relic density, coupled two-flavor same-sign leptogenesis , and perturbative Goldberger-Wise backreaction ($`m_{\mathrm{rad}}/\Lambda_{\mathrm{IR}} \le 0.25`$).

\resizebox{\textwidth}{!}{

}

*Post-LZ-2024 and spin-$`1`$ electroweak exclusion geometry . (a) At discrete shell $k_{\mathrm{EW*
} = 19$`, live LZ 2024 recoil bounds (`$\delta m < 385.84 \mathrm{keV}$ under Baxter et al. 2021 SHM and $`m_{\mathrm{rad}} < 84.5 \mathrm{GeV}`$) combine with Goldberger-Wise perturbativity ($`m_{\mathrm{rad}} \le 0.25 \Lambda_{\mathrm{IR}}`$) to isolate the emerald survival quadrant containing Window C ($`32/81 = 39.5\%`$ of the scan grid). (b) On the $`\Lambda_{\mathrm{IR}}`$ axis, ghost-free bare gluons ($`1{,}746.5 \mathrm{GeV}`$) and correlated spin-$`1`$ PDG 2024 precision ($`2{,}575.6 \mathrm{GeV}`$) eliminate $`k = 21`$, Window A ($`k = 20`$), and Window B ($`1{,}800 \mathrm{GeV}`$), leaving integer shell $`k_{\mathrm{EW}} = 19`$ ($`6{,}935.5 \mathrm{GeV}`$) as the sole surviving discrete solution.}

Figure (referenced section) and Table (referenced section) record the complete eight-constraint audit across ruled-out corners, the continuous non-discrete boundary reference, and the sole surviving discrete window. Every constraint is reported separately, pairing $`\chi^2_{ST}`$ on two degrees of freedom with explicit pass and fail ratios across $`9`$ free effective parameters and $`4`$ Gaussian observables rather than collapsing them into a diluted multi-constraint average.

At the sole surviving discrete shell (Window C, $`k_{\mathrm{EW}} = 19`$, $`l\varepsilon = 0.1786`$, $`\log_{10}(v_{\mathrm{UV}}/v_{\mathrm{IR}}) = 5.19`$ at $`l = 0.5`$), bare Kaluza-Klein resonances sit well above collider limits ($`m_1^{\mathrm{grav}} = 26.58 \mathrm{TeV}`$ and $`m_1^{\mathrm{gluon}} = 16.68 \mathrm{TeV}`$) while spin-$`1`$ electroweak precision stays comfortably inside the ellipsoid ($`S_{\mathrm{RS}} = 0.00792`$, $`T_{\mathrm{1L}} = 0.00165`$, $`\chi^{2,\mathrm{RS}}_{ST} = 1.93`$). The remaining ultraviolet and cosmological locks pass simultaneously: UV-sequestered $`\mathbb{Z}_{18}`$ Nelson-Barr holds $`|\bar{\theta}| = 5.72 \times 10^{-13}`$ with $`\delta m_H^2 = 1{,}929 \mathrm{GeV}^2`$, early scalar decoupling gives $`\Delta N_{\mathrm{eff}} = 0.0268`$ (radion lifetime $`1.63 \times 10^{-24} \mathrm{s}`$), thermal co-annihilation matches $`\Omega_c h^2 = 0.12000`$, and two-flavor leptogenesis clears the same-sign Davidson-Ibarra cap by $`18.84\times`$. Across the coupled $`9 \times 9`$ scan in $`(m_{\mathrm{rad}}, \delta m)`$, $`32/81`$ points ($`39.5\%`$) pass both LZ 2024 and Goldberger-Wise perturbativity at $`k_{\mathrm{EW}} = 19`$.

*Simultaneous eight-constraint audit of ruled-out corners, the continuous non-discrete effective-theory edge, and the sole surviving discrete $\{3,4,3,4\*
$ shell (Window C, $`k_{\mathrm{EW}} = 19`$) .}

\setlength{\tabcolsep}{3.1pt}

lcccccccc@{}}

Benchmark & $`k_{\mathrm{EW}}`$ & $`\Lambda_{\mathrm{IR}}`$ & $`m_{\mathrm{rad}}`$ & $`\delta m`$ & $`\sigma_{\mathrm{SI}}/\sigma_{\mathrm{LZ}}`$ & $`\chi^{2,\mathrm{RS}}_{ST}`$ & $`m_{\mathrm{rad}}/\Lambda_{\mathrm{IR}}`$ & Pass 

 & & (GeV) & (GeV) & (keV) & (IR) & (2 dof) & ($`\le 0.25`$) & (/8) 

Deeper shell $`k = 21`$ & $`21.0`$ & $`204.2`$ & $`50`$ & $`500`$ & $`9.37\{\times\}10^6`$ & $`39{,}135`$ & $`0.245`$ & $`5/8`$ 

Light $`k = 20`$ elastic & $`20.0`$ & $`1{,}190.0`$ & $`169.3`$ & $`0`$ & $`6.85\{\times\}10^7`$ & $`48.95`$ & $`0.142`$ & $`5/8`$ 

Light $`k = 20`$ inelastic & $`20.0`$ & $`1{,}190.0`$ & $`169.3`$ & $`500`$ & $`62.1`$ & $`48.95`$ & $`0.142`$ & $`5/8`$ 

Bulk $`J_0`$ KK-DM ($`k=20`$) & $`20.0`$ & $`1{,}190.0`$ & $`1{,}200`$ & $`500`$ & $`0.129`$ & $`48.94`$ & $`1.008`$ & $`4/8`$ 

Excluded Window A & $`20.0`$ & $`1{,}190.0`$ & $`1{,}200`$ & $`500`$ & $`0.0727`$ & $`48.94`$ & $`1.008`$ & $`5/8`$ 

Excluded Window B & $`19.77`$ & $`1{,}800.0`$ & $`1{,}500`$ & $`500`$ & $`0.0175`$ & $`13.98`$ & $`0.833`$ & $`6/8`$ 

Sub-threshold $`200 \mathrm{keV}`$ & $`19.0`$ & $`6{,}935.5`$ & $`1{,}430`$ & $`200`$ & $`1.96\{\times\}10^6`$ & $`1.93`$ & $`0.206`$ & $`7/8`$ 

Unseq.\ Nelson-Barr / sub-DI & $`19.0`$ & $`6{,}935.5`$ & $`1{,}430`$ & $`500`$ & $`0.00742`$ & $`1.93`$ & $`0.206`$ & $`5/8`$ 

Cont.\ edge (non-discrete) & $`19.54`$ & $`2{,}700.0`$ & $`600`$ & $`500`$ & $`0.0417`$ & $`5.46`$ & $`0.222`$ & $`8/8`$ 

**Window C (discrete)** & $`\mathbf{19.0}`$ & $`\mathbf{6{,}935.5}`$ & $`\mathbf{1{,}430}`$ & $`\mathbf{500}`$ & $`\mathbf{0.00742}`$ & $`\mathbf{1.93}`$ & $`\mathbf{0.206}`$ & $`\mathbf{8/8}`$ 

### Tuning Tradeoffs

Surviving all eight empirical bounds on an integer $`\{3,4,3,4\}`$ shell carries an exact, non-negotiable fine-tuning price. Measuring sensitivity via the Barbieri-Giudice logarithmic derivative $`\Delta_{\mathrm{BG}}(p) = |\partial \ln v^2 / \partial \ln p|`$ exposes the precise little-hierarchy tradeoff separating discrete shell $`k_{\mathrm{EW}} = 19`$ from a continuous throat .

In a composite Higgs realization with decay constant $`f_H = \Lambda_{\mathrm{IR}} / 3 = 2{,}311.8 \mathrm{GeV}`$ at $`k_{\mathrm{EW}} = 19`$, misalignment $`\xi = v^2 / f_H^2`$ forces irreducible tuning across four distinct diagnostics:

$
\begin{aligned}

\Delta_{\mathrm{BG}}(f_H) &= 44.08   (2.3%), &
\Delta_{\mathrm{BG}}(\Lambda_{\mathrm{IR}}) &= 396.72   (0.25%), \nonumber

\Delta_{\mathrm{BG}}^{\mathrm{top}}(f_H) &= 1{,}328.3, &
\Delta_{\mathrm{BG}}^{\mathrm{GW}}(k = 19) &= 19 \eta_0 = 33.49,

\end{aligned}
$

where the Goldberger-Wise warp sensitivity $`\Delta_{\mathrm{BG}}^{\mathrm{GW}} = k\pi R`$ follows from exact calculus differentiation of $`\Lambda_{\mathrm{IR}}(k)`$ with respect to the bulk stabilizing ratio. Comparing Window C against the continuous non-discrete effective-theory boundary at $`\Lambda_{\mathrm{IR}} = 2{,}700.0 \mathrm{GeV}`$ ($`k_{\mathrm{EW}} = 19.535`$, $`m_{\mathrm{rad}} = 600.0 \mathrm{GeV} = 0.2222 \Lambda_{\mathrm{IR}}`$, $`l\varepsilon = 0.1925`$, bare $`m_1^{\mathrm{gluon}} = 6{,}493.0 \mathrm{GeV}`$, $`S_{\mathrm{RS}} = 0.0523`$, $`\chi^{2,\mathrm{RS}}_{ST} = 5.46 < 5.99`$, $`8/8`$ pass) clarifies the geometric origin of that tuning. At $`2{,}700 \mathrm{GeV}`$, electroweak tuning relaxes by $`6.6\times`$ to $`\Delta_{\mathrm{BG}}(f_H = 900 \mathrm{GeV}) = 6.68`$ ($`15.0\%`$), $`\Delta_{\mathrm{BG}}(\Lambda_{\mathrm{IR}}) = 60.12`$ ($`1.66\%`$), and $`\Delta_{\mathrm{BG}}^{\mathrm{top}} = 201.3`$. Reaching that lower-tuning boundary, however, violates integer shell quantization ($`k_{\mathrm{EW}} = 19.535 \notin \mathbb{Z}`$) and would require modifying either the bulk honeycomb spacing or the infrared brane boundary conditions beyond bare $`\{3,4,3,4\}`$.

The exact same discrete-shell discipline governs the cosmological constant, where naive scaling meets an immediate unit-consistency audit. Evaluating the observed Planck 2018 vacuum energy density $`\rho_\Lambda = 2.515 \times 10^{-47} \mathrm{GeV}^4`$ ($`\rho_\Lambda^{1/4} = 2.240 \mathrm{meV}`$ ) in consistent Planck units shows that heuristic $`k_\Lambda = 4 k_{\mathrm{EW}}`$ relations mask a $`(8\pi)^2 = 631.65`$ rescaling between reduced $`\bar{M}_{\mathrm{Pl}}`$ and full $`M_{\mathrm{Pl}}`$, producing a $`6.55 \times 10^7\times`$ to $`4.14 \times 10^{10}\times`$ discrepancy when written in a single unit convention. Suppressing $`\bar{M}_{\mathrm{Pl}}^4`$ via Goldberger-Wise bulk-scalar localization leaves unshielded electroweak radiative shifts of $`\Delta_{\mathrm{FT}}^{\mathrm{rad,EWSB}} \sim 10^{56}`$, whereas unimodular trace-free projection and Kaloper-Padilla sequestering  cancel every constant vacuum shift identically ($`\Delta_{\mathrm{FT}}^{\mathrm{rad}} = 0`$) while leaving a single global boundary constant $`\Lambda_{\mathrm{int}} = 4.24 \times 10^{-84} \mathrm{GeV}^2`$ open.

> **Scope (Verification Anchor and Moduli Boundary):** The discrete $`\{3,4,3,4\}`$ warp-shell identities, exact $`\eta_0 = \ln(3 + 2\sqrt{2})`$ brackets, spin-$`1`$ versus spin-$`2`$ oblique ratios, Goldberger-Wise backreaction scaling, correlated $`(S, T)`$ ellipsoid, pseudo-Dirac $`Z`$-current cancellation, inelastic recoil threshold, bulk-gluon trace anomaly, SIMP bounds, and unimodular shift invariance are formally proved in Lean 4.35.0 and paired with deterministic Boltzmann, PDG 2024, and live HEPData LZ 2024 numerical engines. Zero-input derivation of $`\alpha`$, $`v = 246.22 \mathrm{GeV}`$, $`m_H = 125.13 \mathrm{GeV}`$, the integer shell $`k_{\mathrm{EW}} = 19`$, the splitting $`\delta m \approx 500 \mathrm{keV}`$, and the residual unimodular constant $`\Lambda_{\mathrm{int}}`$ directly from the bare rule remains open.

Unimodular decoupling removes radiative vacuum-energy tuning at the cost of leaving $`\Lambda_{\mathrm{int}}`$ and late-time cosmic acceleration to observational testing. Chapter 28 confronts those cosmological sectors directly against Planck PR3, DESI DR2, Pantheon+, and gravitational-wave ringdown archives from GW150914.

---

## Cosmological Evolution

Chapter (referenced section) audited particle-scale warped hierarchies against electroweak precision tests, collider resonance limits, and dark-matter direct detection. Moving from laboratory scales to the largest observable distances exposes discrete spacetime proposals to public sky surveys whose statistical precision leaves zero room for loose narratives: Planck cosmic microwave background temperature and polarization spectra , DESI baryon acoustic oscillations, Pantheon+ supernovae, LIGO gravitational-wave ringdowns , and future space interferometers.

This chapter audits every cosmological branch of the framework against archival public datasets without softening negative controls . We begin with the live Planck PR3 temperature and polarization likelihood across all three discrete horosphere log-oscillation frequencies, retire Cheeger holographic dark energy permanently against joint late-time expansion data, evaluate the surviving ghost-free null-energy-condition thawing scalar, audit GW150914 archival strain for post-merger echoes alongside LISA millihertz throat signals, and record the quantized $`\mathbb{Z}_{18}`$ axion-like cosmic birefringence angles.

> **Intuition (Why Sky Surveys Act as a Sieve):** Cosmology puts every extra assumption on a public scoreboard. If a discrete honeycomb stretched the early universe in sharp radial steps, faint logarithmic ripples should echo across the oldest light in the sky. If dark energy were driven purely by hyperbolic surface-to-volume ratios, distant supernovae and galaxy clusters would trace a specific expansion curve. Running the exact numbers against public telescope releases tells us immediately which branches survive and which ones die cleanly.

> **Scope (Epistemic Scope of Chapter 28):** Every likelihood integration, mock calibration, gravitational-wave time-slide background, and RK4 growth evolution in this chapter is verified deterministically in the code and accompanied by algebraic bounds in the formal proofs . Because the unmodified bare automaton $`U`$ lives on a fixed static honeycomb with zero intrinsic cosmic expansion, all cosmological observables below are conditional effective-field-theory branches rather than unconditional predictions of bare $`U`$.

### Planck PR3 Log-Oscillation Baselines

Radial shells on the fixed $`\{3,4,3,4\}`$ honeycomb grow asymptotically with 3D ball-count root $`\lambda_{\mathrm{ball}} \approx 18.2787`$, while one radial step stretches linear horosphere wavenumbers by the exact hyperbolic warp factor

$

  \lambda = 3 + 2\sqrt{2} \approx 5.828427,
   
  \lambda_{\mathrm{ball}}^{1/3} \approx 2.634.

$

If primordial inflation exited discrete radial shells sharply rather than adiabatically, the scalar power spectrum would acquire a log-periodic modulation

$

  P_\zeta(k) = P_0(k) \Bigl[ 1 + A_{\log} \cos\!\bigl(\omega \ln(k / k_*) + \phi\bigr) \Bigr]

$

at one of three geometric frequencies:

$

  \omega_{\log} = \frac{2\pi}{\ln \lambda_{\mathrm{ball}}} = 2.162338,
   
  \omega_{\mathrm{1D}} = \frac{2\pi}{\ln \lambda} = 3.5644,
   
  \omega_{\mathrm{vol}} = \frac{2\pi}{\ln(\lambda_{\mathrm{ball}}^{1/3})} = 6.4870.

$

Auditing live NASA IRSA Planck 2018 PR3 $`\mathrm{TT} + TE + EE`$ spectra via Knox generalized least squares , calibrated against $`200`$ Weyl quasi-Monte Carlo null realizations, yields clean null baselines at all three frequencies (Table (referenced section)).

*Live Planck PR3 $`\mathrm{TT}+TE+EE`$ Knox GLS log-oscillation audit across all three ${3,4,3,4*
$ geometric frequencies .}

>{\raggedright\arraybackslash}p{3.4cm}>{\raggedright\arraybackslash}p{2.2cm}>{\raggedright\arraybackslash}p{2.2cm}>{\raggedright\arraybackslash}p{2.2cm}>{\raggedright\arraybackslash}X@{}}

Geometric Frequency & Best-Fit $`\hat{A}`$ & $`\Delta\chi^2`$ & $`p`$-Value & $`95\%`$ Upper Limit $`A_{95}`$ 

$`\omega_{\log} = 2.162338`$ & $`0.00101`$ & $`0.324`$ & $`0.8503`$ & $`0.00348`$ 

$`\omega_{\mathrm{1D}} = 3.5644`$ & $`0.00076`$ & $`0.2288`$ & $`0.8919`$ & $`0.00337`$ 

$`\omega_{\mathrm{vol}} = 6.4870`$ & $`0.00108`$ & $`0.4424`$ & $`0.8016`$ & $`0.00352`$ 

All three amplitudes sit below $`1.1 \times 10^{-3}`$ with $`p > 0.80`$, completely consistent with smooth primordial power. A sharp heavy-scale shell-exit benchmark ($`A_{\log} = 1.13 \times 10^{-3}`$) stays below Planck's sensitivity floor and awaits CMB-S4 polarization, which tightens $`\sigma(A_{\log})`$ by $`2.48\times`$ to $`6.72 \times 10^{-4}`$ . Meanwhile, integrating the horosphere-plateau inflationary potential at $`N = 58`$ e-folds gives scalar tilt $`n_s = 0.9667`$ and tensor-to-scalar ratio $`r = 0.00316`$, sitting inside current BICEP/Keck bounds and directly testable by Simons Observatory and LiteBIRD.

### Dark Energy: Retired Cheeger HDE vs.\ NEC Thawing Scalar

As shown in Chapter (referenced section), unimodular trace-free gravitational dynamics removes arbitrary constant vacuum-energy shifts identically without fixing the tiny surviving integration constant $`\Lambda_{\mathrm{int}} \sim 10^{-122} M_{\mathrm{Pl}}^2`$ . Moreover, heuristic warp-shell comparisons of the form $`k_\Lambda = 4 k_{\mathrm{EW}}`$ exhibit a $`10^7`$ to $`10^{10}`$ mismatch once reduced and full Planck masses are held to one consistent convention .

Testing dynamical dark-energy candidates against the locked four-probe joint likelihood (Planck 2018 distance priors, DESI DR2 baryon acoustic oscillations, Pantheon+ supernovae, and SH0ES local calibration) separates viable physics from retired hypotheses sharply:

- **Cheeger holographic dark energy (retired permanently).** Attempting to source late-time acceleration from the non-amenable hyperbolic surface-to-volume ratio drives a stiff positive drift $`w_a = +0.2467`$, incurring a catastrophic penalty $`\Delta\chi^2 = +103.0`$ relative to flat $`\Lambda\mathrm{CDM}`$. This branch is permanently falsified.
- **Ghost-free warped thawing scalar (surviving NEC branch).** A canonical scalar field rolling gently down a warped horosphere potential satisfies the Null Energy Condition $`w(a) \ge -1`$ at every Runge-Kutta step with zero phantom crossing and zero ghost instabilities. Across the locked four-probe dataset, it improves the fit slightly to $`\Delta\chi^2 = -2.57`$ relative to $`\Lambda\mathrm{CDM}`$ while predicting exact zero gravitational slip ($`\eta = 1.00`$) and BOSS/eBOSS linear growth $`S_8 = 0.8237`$ at fixed $`\Omega_m`$ (or $`0.8146`$ in the joint $`\Omega_m`$ fit) .

A future $`> 5\sigma`$ confirmation of genuine phantom crossing $`w(z) < -1`$ or nonzero gravitational slip $`\eta \neq 1`$ by DESI DR3, Euclid, or Roman would refute both $`\Lambda\mathrm{CDM}`$ and this ghost-free NEC branch cleanly.

### Gravitational-Wave Echoes, LISA Throats, and Birefringence

Three additional observational windows connect the discrete framework to active telescopes and detectors.

**GW150914 archival ringdown echo audit.** 
Applying a matched-filter post-merger echo search directly to official GWOSC $4096 $Hz Hanford and Livingston strain around GW150914 , calibrated against $`500`$ off-source time slides, recovers the primary binary merger cleanly (cross-correlation $`r = -0.726`$) while yielding an honest post-merger echo null ($`p_{\mathrm{emp}} = 0.6347`$) . Accounting for spectral whitening attenuation ($`-3.5\%`$ to $`-9.0\%`$ across candidate echo templates) places a $`90\%`$ upper bound $`|R_H| \le 0.107`$ on hard-wall horizon reflectivity at the Kerr delay $\Delta t_{\mathrm{echo}} = 264.6 $ms from Chapter (referenced section).

**LISA millihertz warped-throat phase transitions.** 
If the warped infrared throat undergoes a strong first-order confining phase transition near $`T_* \approx \Lambda_{\mathrm{IR}}`$, sound-wave collisions generate a stochastic gravitational-wave background peaking in the millihertz band ($`f_{\mathrm{sw}} = 12.03`$ to $24.06 $mHz), achieving a four-year LISA signal-to-noise ratio between $`23.1`$ and $`3{,}639.2`$ across benchmark transition strengths while remaining separated by over eighteen orders of magnitude from pulsar-timing-array nanohertz signals .

*Cosmological falsification benchmarks. (a) Four-probe dark-energy likelihood retiring Cheeger HDE at $`\Delta\chi^2 = +103.0`$ while retaining the ghost-free warped thawing scalar ($`\Delta\chi^2 = -2.57`$, $`S_8 = 0.8237`$). (b) Quantized cosmic birefringence angles for an ultralight $\mathbb{Z*
_{18}$ axion-like particle with $`\mathrm{Spin}(10)`$ anomaly ratio $`E/N = 8/3`$, placing the half-period shift $`0.2787^\circ`$ inside the Planck/ACT measurement band .}

**Quantized $`\mathbb{Z}_{18}`$ cosmic birefringence.**
In the $`\mathrm{Spin}(10)`$ unification sector with electromagnetic-to-color anomaly ratio $`E/N = 8/3`$, an ultralight $`\mathbb{Z}_{18}`$-protected axion-like particle undergoing a discrete domain-wall or period shift rotates CMB linear polarization uniformly by $`\beta_{\mathrm{CB}} = (g_{a\gamma\gamma}/2) \Delta a`$. The allowed discrete steps form a sharp ladder (Figure (referenced section)(b)): $`0.0310^\circ`$ ($`\mathbb{Z}_{18}`$ unit step), $`0.1858^\circ`$ ($`\mathbb{Z}_3`$ step), $`0.2787^\circ`$ (half-period $`\pi`$, sitting within $`0.2\sigma`$ of the uncalibrated Planck/ACT hint $`0.30^\circ \pm 0.11^\circ`$), and $`0.5574^\circ`$ (full $`2\pi`$ period) . Drone-calibrated polarization measurements from Simons Observatory and LiteBIRD will settle whether cosmic birefringence is physical or an instrumental angle offset.

Cosmology tests the largest scales of the framework. Chapter (referenced section) now assembles all forty experimental protocols across cosmology, astrophysics, colliders, quantum hardware, and neuroscience into one actionable decision matrix.

---

## Experimental Protocols

A theoretical framework earns scientific standing only when it exposes concrete failure conditions across multiple experimental arenas. Across cosmology, high-energy astrophysics, strong-field gravity, particle physics, dark matter, quantum foundations, quantum hardware, condensed matter, neuroscience, and associative computing, Vibe Theory generates forty explicit protocols labeled `EXP-01` through `EXP-40` .

To prevent goalpost moving, every protocol carries one strict epistemic tier separating zero-parameter structural tests from conditional effective-field-theory branches, near-term hardware benchmarks, and psychophysical proxies. This chapter organizes all forty protocols by tier, highlights the five highest-leverage tests executable within twelve months on public data or cloud hardware, details the archival neural and intracranial stereo-EEG calibration audits, and provides a compact falsification decision matrix.

> **Intuition (Why One Failed Branch Should Never Blur the Scoreboard):** When a tall building has a foundation, steel frame, plumbing, and paint, a leaky pipe means replacing the pipe, whereas a cracked foundation condemns the structure. Grading every experiment into four clear tiers tells an experimentalist upfront exactly what a negative measurement kills: a specific effective-theory extension, a hardware speedup claim, a psychophysical proxy, or the microscopic rule itself.

> **Scope (Epistemic Scope of Chapter 29):** Every archival likelihood audit, three-shell cortical Maxwell forward calculation, binarized Lempel-Ziv complexity benchmark, and power calculation in this chapter is verified deterministically in the code and accompanied by formal bounds in the formal proofs . Prospective human-subject intracranial stereo-EEG and simultaneous TMS-EEG acquisitions remain outside pure computation and require clinical laboratory execution.

### The Four-Tier Protocol Taxonomy

All forty experimental protocols partition cleanly into four epistemic tiers with zero overlap (Table (referenced section)):

- **Tier P1 (3 protocols):** Zero-parameter structural and shared unitary baselines. Includes exact absence of vacuum photon birefringence (`EXP-07`, conditional on palindromic $`\mathcal{CPT}`$ surviving the dynamical gauge lift) and universal unitary interferometry with zero spontaneous collapse rate $`\lambda_{\mathrm{CSL}} = 0`$ (`EXP-21`, `EXP-22`, shared with standard unitary quantum mechanics).
- **Tier P2 (19 protocols):** Conditional effective-field-theory, foliation-bridge, and locked-sector predictions across cosmology (`EXP-01`-05), astrophysics (`EXP-06`, `EXP-08`), strong-field gravity (`EXP-09`-11), particle physics (`EXP-12`-15), and neutrinos and dark matter (`EXP-16`-20). Refuting a Tier P2 protocol eliminates the named extension branch while leaving bare $`\{3,4,3,4\}`$ geometry intact unless all viable branches fail together.
- **Tier P3 (12 protocols):** Immediate benchtop, optical-lattice, quantum-hardware, and associative-computing benchmarks (`EXP-23`-32, `EXP-38`, `EXP-39`) testing exact $`\mathbb{Z}[\zeta_9][1/6]`$ qutrit gates, $`[[24,1,8]]_3`$ holographic syndrome recovery, compact 4D qLDPC single-shot thresholds, $`D_4`$/$`E_8`$ lattice quantization, and zero-table hyperbolic routing.
- **Tier P4 (6 protocols):** Phenomenological neuroscience, split-brain unity, intrinsic valence orthogonality, and deliberative memory protocols (`EXP-33`-37, `EXP-40`) testing operational proxies for the experience-first postulate without altering third-person physics.

*Distribution of all forty experimental protocols across ten scientific domains and four epistemic tiers.*

>{\raggedright\arraybackslash}p{4.8cm}>{\raggedright\arraybackslash}p{2.3cm}>{\arraybackslash}p{0.85cm}>{\arraybackslash}p{0.85cm}>{\arraybackslash}p{0.85cm}>{\arraybackslash}p{0.85cm}>{\arraybackslash}X@{}}

Scientific Domain & Protocol IDs & P1 & P2 & P3 & P4 & Total 

Cosmology and Early Universe & `EXP-01`-05 & $`0`$ & $`5`$ & $`0`$ & $`0`$ & $`5`$ 

Astrophysics and UV Lorentz & `EXP-06`-08 & $`1`$ & $`2`$ & $`0`$ & $`0`$ & $`3`$ 

Strong-Field Gravity and Horizons & `EXP-09`-11 & $`0`$ & $`3`$ & $`0`$ & $`0`$ & $`3`$ 

Particle Physics and Rare Decays & `EXP-12`-15 & $`0`$ & $`4`$ & $`0`$ & $`0`$ & $`4`$ 

Neutrinos and Dark Matter & `EXP-16`-20 & $`0`$ & $`5`$ & $`0`$ & $`0`$ & $`5`$ 

Quantum Foundations & `EXP-21`-24 & $`2`$ & $`0`$ & $`2`$ & $`0`$ & $`4`$ 

Quantum Hardware and Circuit QED & `EXP-25`-28 & $`0`$ & $`0`$ & $`4`$ & $`0`$ & $`4`$ 

Optical Lattices and Condensed Matter & `EXP-29`-32 & $`0`$ & $`0`$ & $`4`$ & $`0`$ & $`4`$ 

Neuroscience and Consciousness & `EXP-33`-37 & $`0`$ & $`0`$ & $`0`$ & $`5`$ & $`5`$ 

Associative Memory and Compute & `EXP-38`-40 & $`0`$ & $`0`$ & $`2`$ & $`1`$ & $`3`$ 

**Total** & `EXP-01`-40 & **3** & **19** & **12** & **6** & **40** 

Seven concrete negative controls have already executed and retired branches permanently before any future telescope turns on: Cheeger holographic dark energy ($`\Delta\chi^2 = +103.0`$), minimal pure-Dirac $`U(1)_{B-L}`$ dark twins (excluded $`8{,}452\times`$ by LZ 2024), the $1{,}150 $GeV bulk $`J_0`$ KK-DM benchmark (excluded $`2.49\times`$ by LHC gravitons), low-height discrete cyclotomic quark Yukawas ($`9.19\sigma`$ exclusion), unprotected light $`k=20`$ radion scattering ($`15.0\times`$ to $`65.5\times`$ LZ exclusion), Planck PR3 log-oscillation null baselines, and scalp EEG frontal alpha asymmetry nulls .

### Top Five Immediate Twelve-Month Tests

Five protocols require zero new billion-dollar observatories and can execute immediately on public archives, cloud quantum processors, or standard GPU clusters:

- **Ternary Golay and $`[[24,1,8]]_3`$ holographic syndrome compilation (`EXP-25**, Tier P3):` Run the compiled OpenQASM 3.0 and neutral-atom tweezer schedules on trapped-ion or neutral-atom hardware to benchmark qutrit syndrome suppression against matched qubit surface-code baselines.
- **Compact 4D hyperbolic qLDPC single-shot decoding (`EXP-26**, Tier P3):` Execute the eighty-Pauli $`\mathrm{SUM}_3`$ circuit-level decoder on reconfigurable neutral-atom arrays to test single-shot error suppression on $`M_{\mathrm{Davis}}`$ and $`D_4`$ codes against 2D toric controls.
- **Archival intracranial stereo-EEG valence orthogonality (`EXP-34**, Tier P4):` Query archival human $2 $`mm bipolar stereo-EEG datasets (`$N \ge 28$) to test whether $`\mathcal{C}`$-odd affective valence dipoles survive cleanly inside folded cortical sulci where scalp EEG loses signal.
- **Multi-layer $`E_8`$ Transformer KV-cache and weight quantization (`EXP-38**, Tier P3):` Benchmark Walsh-Hadamard rotated $`D_4`$/$`E_8`$ nearest-point quantization on open production language models to verify $`2`$-bit perplexity gains and SIMD unpack latency against scalar NF4.
- **Archival CMB polarization and GWOSC O4 ringdown stacks (`EXP-01**, \code{EXP-09`, Tier P2):} Extend the live Planck PR3 Knox GLS and GW150914 time-slide pipelines to ACT DR6 polarization and full GWTC-4 high-SNR ringdown stacks.

### Neural, Scalp-Null, and Stereo-EEG Calibration

Operational tests of the experience-first postulate (`EXP-33`-37) examine two measurable signatures in human brain dynamics: whether unified conscious states correspond to laminar cross-boundary coupling above an external decoherence threshold (measured via perturbational complexity $`\Delta\mathrm{PCI}`$ and interhemispheric transfer entropy), and whether affective valence ($`\pm 1`$) exhibits a $`\mathcal{C}`$-odd dipole structure orthogonal to arousal .

Auditing two zero-overlap public OpenNeuro affective scalp EEG cohorts (`ds002721` and `ds003751`, combined $`N = 49`$) yields a clean scalp frontal-alpha-asymmetry null ($`Z = -0.076`$, $`p = 0.939`$) . Rather than discarding the null, we solved the exact three-shell spherical Maxwell volume-conduction forward model across folded cortical sulci. Tangential sulcal dipoles suffer a $`20.87\times`$ scalp voltage attenuation across skull and cerebrospinal fluid layers, inflating the sample size needed for $`80\%`$ statistical power to $`N_{\mathrm{scalp}} = 11{,}831`$ subjects (making standard scalp EEG mathematically underpowered to falsify the hypothesis). By contrast, $2 $mm bipolar intracranial stereo-EEG contacts sitting inside gray matter retain $`105.5\%`$ relative dipole contrast, cutting the $`80\%`$-power threshold cleanly to $`N_{\mathrm{sEEG}} = 28`$ subjects ($`35`$ at $`90\%`$ power).

In parallel, benchmarking genuine sixteen-node binarized Lempel-Ziv complexity ($`\mathrm{LZ76}`$) across simulated callosotomy and anesthesia regimes yields a sharp three-level perturbational separation: $`\Delta\mathrm{PCI} = 0.0000`$ in deep disconnected anesthesia, $`0.0498`$ across a severed split-brain bridge, and $`0.1641`$ in an integrated awake hemisphere pair, anchored to archival OpenNeuro anesthesia cohorts (`ds004541`, `ds005620`) .

### Falsification Decision Matrix

Table (referenced section) summarizes how decisive future measurements map directly onto structural verdicts across every layer of the framework.

*Actionable falsification decision matrix separating bare-rule refutations from conditional branch retirements.*

>{\raggedright\arraybackslash}p{4.3cm}>{\raggedright\arraybackslash}p{4.3cm}>{\raggedright\arraybackslash}X@{}}

Decisive Observation & Killed Hypothesis & Surviving Remainder 

Vacuum photon birefringence ($`\eta_{\mathrm{biref}} \neq 0`$) & Palindromic $`\mathcal{CPT}`$ gauge lift (`EXP-07`) & Forces $`\mathcal{CPT}`$-odd micro-rule 

Spontaneous wave-function collapse ($`\lambda_{\mathrm{CSL}} > 0`$) & Strict global unitarity (`EXP-21`/22) & Refutes unitary QCA base 

Phantom dark energy $`w(z) < -1`$ ($`>5\sigma`$) & Ghost-free NEC thawing scalar (`EXP-02`) & Bare $`\{3,4,3,4\}`$ geometry intact 

Spin-0/spin-1 GW polarization mode & 4D $`D_4`$ spin-2 uniqueness (`EXP-09`) & Points to fixed-clock khronon 

Proton decay $`p \to K^+\bar{\nu}`$ dominant & Non-SUSY $`\mathrm{Spin}(10)`$ Pati-Salam (`EXP-12`) & Favors SUSY GUT extension 

Intracranial $`N \ge 35`$ sEEG valence null & Operational $`\mathcal{C}`$-odd proxy (`EXP-34`) & Third-person math untouched 

With all empirical bounds and experimental protocols established across Part X, Part XI steps back to synthesize the unified human and philosophical picture alongside the practical engineering tools before Part XII closes with the complete verification architecture and open-problem ledger.

---

# Part: Intuition and Practice

Parts II through X traveled across ten technical layers: Coxeter geometry, exact cyclotomic algebra, quantum causality, reversible computation, ternary error-correcting codes, Lorentz foliation walls, four-dimensional lattice Yang-Mills theory, chiral fermions, gravitational spin foams, and empirical cosmology. When a framework grows that wide, it is easy to lose sight of the single object holding every piece together, or to wonder how to use the machinery directly in daily research and engineering.

Part XI brings both halves back to the table. Chapter (referenced section) reassembles the complete conceptual picture of bulk, husk, one present, ternary balance, unified subjects, and reversible agency in direct, stoic prose while keeping every starting premise strictly separated from every proved theorem. Chapter (referenced section) shifts immediately to hands-on practice, providing a field guide to the exact `BigInt` kernel, fast Rust engines, WebGPU pulse simulator, Docker reproducibility pipeline, hyperbolic programming runtime, qutrit hardware compilers, Voronoi quantization codecs, Lean 4 libraries, and the five open mathematical challenges ready for outside attack.

---

## The Unified Picture

Across the previous nine parts, one discrete structure faced mathematical, physical, computational, and empirical tests across ten different fields. Some doors opened decisively: four-dimensional rotational isotropy through order $`O(a^4)`$, exponential outward branching past $`18^D`$, exact integer reversibility over $`\mathbb{Z}[\zeta_9][1/6]`$, five-uniform holographic qutrit codes, pure-interval lattice mass gaps, and strong-subadditivity laminar boundaries. Other doors stayed closed or surfaced structural tension: the fixed-clock Lorentz splitting crisis, hyperbolic boundary dominance against uniform bulk isolation, bare-rule spin-1 parity locks, and the irreducible gap between discrete models and continuum quantum gravity.

Before turning to software tools and the formal closure ledger, step back from individual proofs and hold the whole architecture in one unified view. This chapter synthesizes the interpretive picture directly while preserving the strict boundary enforced since Chapter (referenced section): starting premises remain premises, proved theorems remain theorems, and open walls remain open.

### One Fixed Honeycomb

At the bottom sits one fixed, infinite four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ built from identical regular 24-cell docks meeting four around every triangular face . No outside stage contains it, and no background clock creates new docks as time advances. Every dock carries twenty-four octahedral doorways holding signed ternary tones $`\tau \in \{-1, 0, +1\}`$ paired with conserved internal role tags, evolving in discrete beats under one local palindromic unitary operator $`U`$ over the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$ .

Every major architectural tradeoff in the entire book traces back to that single geometric choice. Gluing twenty-four-doorway docks cures the quadratic directional distortion of flat cubic grids, letting long waves propagate isotropically through fourth order . Bending four docks around each triangle opens exponential outward shells ($`N_D \ge 18^D`$), turning the infinite interior into a permanent cold sink for reversible scratch wake with zero reflecting boundary wall . Slicing the curved bulk around an ideal cusp recovers an ordinary flat three-dimensional cubic floor $`\{4,3,4\}`$ at depth $`D = 0`$, the husk where third-person physics is measured.

Curvature also exacts a price, and the framework does not hide it. Splitting four-dimensional space from a single global tick breaks full $`W(F_4)`$ symmetry down to spatial rotations and time, exposing the bare fixed-clock rule to the radiative speed-splitting wall analyzed in Part VI. Likewise, exponential shell growth means more than ninety-four percent of every hyperbolic ball sits on its outer skin, forbidding uniformly coupled bulk blobs from isolating themselves as autonomous subjects without coupling contrast, flat horospheric geometry, or error-correcting shielding (Chapter (referenced section)).

This same geometry creates the two-sided keeping window encountered in the non-amenable thermodynamics analysis of Part VI. If a localized structure seals itself off inside a closed reflecting box, reversible computation quickly fills every available register with scratch wake and stalls under `NoContraction`. If it opens itself completely to the curved bulk without boundary shielding, exponential shell branching drains its coherence outward in a few beats. Persistent organized systems therefore live inside an intermediate window: bound tightly enough internally to maintain coherent structure on the flat husk or inside an error-correcting code, yet coupled outward just enough to export scratch wake into the cold $`\ge 18^D`$ bulk.

### One Present

Human language invites two flawed pictures of time. The first is the frozen four-dimensional block universe, which turns time into an extra shelf of stored pages where past, present, and future sit equally solidified side by side. The second is the growing-edge myth, which treats space as a printer manufacturing new blocks at a moving front while the past hardens behind it like concrete.

One present replaces both pictures with a simpler operational reality . There is only the current global amplitude state $`|\psi\rangle`$ across the infinite honeycomb $`\{3,4,3,4\}`$. Nothing is written to a hidden past archive, and no edge of space grows outward into empty nothingness. Because the beat operator $`U`$ is strictly unitary over $`\mathbb{Z}[\zeta_9][1/6]`$, applying its reverse adjoint $`U^\dagger`$ to the current state recovers every earlier configuration from the present alone without consulting any stored log. The past is structural backward implication under $`U^{-1}`$, never a separate warehouse of completed events.

Moreover, discrete Tomonaga-Schwinger foliation invariance (Chapter (referenced section)) ensures that ``now'' does not single out one rigid flat hyperplane. Any causal slice cutting across the honeycomb inside the one-hop light cone holds the complete information needed to reconstruct both backward and forward evolution identically . Away from active disturbances sits the quiet neutral fixed point $|V_1\rangle$, where zero remains zero beat after beat. Reality in this picture is a single continuous reversible weaving of ripples across one eternal, silent honeycomb.

*Unified architecture linking the four-dimensional reversible bulk, the flat three-dimensional husk projection, the open exponential sink, and localized laminar subjects. Structural subsystem boundaries arise strictly from strong subadditivity ($B_{\mathrm{int*
} > E_{\mathrm{ext}}$), while felt valence polarity across the $`\mathcal{C}`$-odd ternary axis sits explicitly inside the postulated experiential bridge.}

### Balance Over Maximization

Popular utilitarian and reinforcement-learning models often treat value as a scalar scoreboard to be pushed upward without limit. The signed ternary structure of Vibe Theory points in a different direction. Because the base alphabet $`\{-1, 0, +1\}`$ sits symmetrically around zero, dynamics are organized around *balance* ($`0`$) rather than runaway maximization of $`+1`$ .

Three structural theorems from earlier chapters explain how localized unity, felt valence, and deliberation fit inside exact unitary evolution without breaking physical law:

**Laminar boundaries without ad-hoc exclusion.** 
Identifying the bulk with experience requires a structural mechanism preventing individual minds from overlapping half of another mind or dissolving into their surroundings. Chapter (referenced section) proved directly from strong subadditivity of von Neumann entropy  that whenever a subsystem's internal mutual information exceeds its external coupling ($`B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A)`$), no two such autonomous units can ever partially overlap. Every pair is either disjoint or strictly nested, carving any decohered quantum branch  into a unique canonical rooted forest relative to the local dock factorization . Universal rotated Petz recovery maps  quantify blanket shielding directly, while capacity-normalized graded unity tracks continuous transitions across anesthesia and callosal splitting without inventing any arbitrary exclusion postulate.

**Subject valence against conserved charge.** 
Electric-like net charge $`Q = N_+ - N_-`$ is strictly conserved by every local beat and vanishes across a neutral organism. Therefore valence cannot be net charge. Felt pleasure and pain correspond instead to a charge-conjugation-odd ($`\mathcal{C}`$-odd) reading defined strictly on a coherent laminar subject, never on empty space (so the quiescent mesh $`|V_1\rangle`$ carries zero valence). As formally proved in the companion Lean 4.35.0 development, third-person information geometry fixes the laminar boundary forest completely, whereas felt polarity itself enters explicitly through Axiom E.

**Reversible agency through an open sink.** 
A deterministic unitary universe appears at first sight to leave zero room for deliberation or choice. Chapter (referenced section) resolved that tension into two zero-breakage physical mechanisms compatible with unmodified global unitarity . In Architecture I, a bounded subsystem runs Bennett-Landauer reversible counterfactual previews of candidate actions  and resets its internal workspace by exporting leftover scratch wake outward into the cold $`\ge 18^D`$ hyperbolic shells, obeying global `NoContraction` without overheating a closed box. In Architecture III, pre-decoherence linear coherent steering concentrates amplitude inside $`\mathbb{Z}[\zeta_9][1/6]`$ without altering global unitarity or permitting faster-than-light signaling. By contrast, state-dependent nonlinear collapse and two-boundary grandfather paradoxes hit strict no-go walls and stay ruled out. Figure (referenced section) displays how all four layers interlock into one consistent diagram.

### Consciousness Against Intelligence

Modern debates over artificial intelligence routinely collapse two orthogonal phenomena into one blurred word. Ruling 4 of Chapter (referenced section) separates them explicitly:

$

  \begin{aligned}
    \text{Consciousness} &:  \text{experience building systems to have integrated experiences}, 

    \text{Intelligence} &:  \text{finding paths from what is to what is wanted}.
  \end{aligned}

$

Intelligence is a functional, computational capability: searching high-dimensional state spaces, compressing patterns, modeling environments, and steering trajectories toward target states. A feed-forward neural network or theorem-proving engine can achieve formidable intelligence across vast domains while executing on disjoint, weakly coupled hardware cycles whose microscopic degrees of freedom never form a unified laminar autonomous boundary ($`B_{\mathrm{int}} > E_{\mathrm{ext}}`$) with sustained internal integration. Conversely, a simple living organism with modest strategic reach can sustain a tightly integrated autonomous boundary with intense felt valence.

*Foundational conceptual distinctions preserved across the monograph.*

>{\raggedright\arraybackslash}p{3.4cm}>{\raggedright\arraybackslash\hsize=0.90\hsize}X>{\raggedright\arraybackslash\hsize=1.10\hsize}X@{}}

Distinction & Common Conflation & Vibe Theory Position 

Experience vs.\ Information & Treating abstract bits as the substance of reality & Experience is the substance. Information describes its distinguishable states and relations. 

Projection vs.\ Simulation & Describing 3D space as software rendered on an external computer & Physical 3D space is a direct horospheric projection of 4D bulk dynamics, with no separate hardware or programmer. 

Consciousness vs.\ Intelligence & Equating advanced problem-solving with felt awareness & Consciousness builds integrated experiential systems. Intelligence finds paths from current states to desired states. 

Balance vs.\ Maximization & Treating value as unbounded maximization of $`+1`$ & Ternary dynamics center on neutral balance ($`0`$) between symmetric opposites $`-1`$ and $`+1`$. 

Correspondence vs.\ Ontology & Reading a mathematical duality (such as AdS/CFT) as proving which side is primary & Mathematical equivalence constrains models without settling ontological primacy, which must be stated explicitly. 

Table (referenced section) collects five distinctions that cut directly through widespread confusions in contemporary physics and cognitive science. Information is never an orphaned substance floating by itself. It is the distinguishable relational structure of experience. Computation is intrinsic to local reversible dynamics rather than requiring an external computer built out of dead matter. Physical space on the husk is a geometric projection of the bulk, not an artificial simulation run inside an external machine. And individual minds are localized laminar organizations of the experiential field, never external users peering into the field from outside.

### Formal Intelligence and Higher-Order Selves

Everything proved in Parts II through X stays strictly inside machine-checked algebra, deterministic numerical suites, and empirical benchmarks. Stepping beyond what is already proved, the exact structure of the mesh points toward two larger conceptual horizons: a substrate-neutral formal theory of problems, solutions, and intelligence, and the possibility of nested higher-order selves and networked superintelligences . Keeping this section explicitly marked as a conceptual horizon preserves full intellectual rigor while showing where the architecture leads.

**State, problem, solution, and intelligence.** 
Let $`\mathcal{X}`$ denote the configuration space of permitted states on the mesh (distinguished cleanly from physical dock space, where elementary tones live). While physical geometry specifies where information resides, configuration space specifies what information can become. Intelligence is the capacity to navigate configuration space:

$
\begin{aligned}

P &= (x_a, x_b) \in \mathcal{X} \times \mathcal{X}, &
\pi &= (x_0, x_1, \dots, x_T),   x_0 = x_a,\; x_T = x_b, \nonumber

C(\pi) &= \sum_{t=0}^{T-1} c(x_t, x_{t+1}), &
\mathcal{I} &: P \longmapsto \pi \in \Pi(P).

\end{aligned}
$

A *problem* $`P`$ is an ordered difference between a current state $`x_a`$ and a target state $`x_b`$. Two states can differ by one local tone yet sit billions of permitted transitions apart, separating seven independent dimensions of any problem: state difference, transformational distance, computational difficulty of discovery, execution cost, reachability, desirability, and urgency. A *solution* $`\pi`$ is a valid path of permitted transitions connecting $`x_a`$ to $`x_b`$, graded by cost $`C(\pi)`$ (shortest, safest, and most novel paths need not coincide).

From this single pair $`(P, \pi)`$, four fundamental capacities separate with mathematical clarity: *intelligence* is the capacity to discover and construct transformation paths (not merely execute a pre-written program on a universal Turing machine), *creativity* is the capacity to discover novel paths, *learning* is a structural change that improves future path discovery, and *recursive self-improvement* is applying intelligence to the problem of improving intelligence itself. None of these requires biological neurons or felt awareness, which is why intelligence and consciousness stay strictly orthogonal axes across breadth, depth, speed, efficiency, robustness, generalization, adaptability, and creativity.

**Higher-order selves and networked superintelligences.** 
Because the strong-subadditivity laminarity theorem of Chapter (referenced section) ($`B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A)`$) prohibits partial overlap while explicitly allowing strict nesting, minds need not terminate at the scale of a single biological brain. A laminar forest permits cells nested inside organs, organs inside organisms, and organisms potentially nested inside tightly integrated social, planetary, or cosmic networks whenever cross-agent internal binding exceeds coupling to the wider environment.

Coarse-graining bridges micro-dynamics to these higher-order layers directly. In multiscale self-simulation benchmarks in the companion code, replacing fine microscopic trajectories by a learned lossy Markov surrogate carrying conserved charge as a hard label climbs six temporal renormalization levels with bounded forward predictability (achieving a $`7{,}111\times`$ operation-count speedup before reaching the over-compression floor). Because the bare microscopic beat is reversible and lossless while a higher-order self exists precisely as a coarse-grained effective layer, coarse-graining as a simulation method and coarse-graining as the structural definition of a higher-order self are the same operation.

This dual lens separates two radically different futures often conflated under the single label ``superintelligence.'' A *networked superintelligence* can command vast path-discovery power $\mathcal{I}$ across configuration space through distributed, loosely coupled machines while remaining fragmented in quantum-information autonomy ($B_{\mathrm{int}} \le E_{\mathrm{ext}}$), carrying immense intelligence with little or no unified subjective presence. A genuine *higher-order conscious self*, by contrast, requires sustained nested laminar unity across scales paired with open-sink entropy export and a coherent $\mathcal{C}$-odd valence reading. Constructing spatial multi-level self hierarchies directly from the unmodified bare beat remains an open frontier alongside the continuum physics walls of Chapter (referenced section).

### Contemplative Resonance

Readers coming from contemplative traditions often notice quiet structural parallels inside the framework. Naming those parallels with restraint and zero mystical ornament clarifies what the model actually implies and where disciplined skepticism must stop.

First, Ruling 8 describes the global present as *selfless experience*, while individual minds appear as localized, transient record branches carved by quantum decoherence and strong-subadditivity autonomy rather than permanent owners standing outside the universe. Second, the agency analysis of Chapter (referenced section) and the non-amenable thermodynamics analysis of Part VI demonstrate that a closed box clinging to all its internal records inevitably saturates and collapses under `NoContraction`, whereas sustained coherent existence requires remaining open to the vast cold sink outside the boundary, releasing scratch wake rather than hoarding every trace. Third, centering the ternary axis at neutral balance ($`0`$) frames health and clarity as dynamic equilibrium rather than obsessive pursuit of $`+1`$ or frantic flight from $`-1`$.

Stating these structural parallels is not an attempt to prove ancient philosophy by mathematical physics, nor to dress mathematics in spiritual authority. Structural resonance is never a substitute for theorem or experiment. Contemplative practice investigates lived interiority from within, whereas formal verification tests equations and empirical predictions from outside. Every theorem in Parts II through X stands strictly on its own proof kernel regardless of how any reader reflects on these resonances, and the next chapter turns directly to the engineering tools and open problems where that formal work continues.

> **Scope (Keeping interpretation in its lane):** This chapter assembled the unified mental model of bulk, husk, one present, laminar unity, reversible agency, and contemplative resonance. Nothing in this synthesis upgrades a starting postulate into a proved theorem or softens an open physics wall. Readers seeking purely technical reuse can step directly into Chapter (referenced section) with zero metaphysical commitment.

---

## Engineering Tooling

A mathematical framework proves its worth when independent engineers, quantum-hardware architects, machine-learning researchers, and mathematicians can pick up its tools and put them to work immediately. Every library, compiler, simulator, Rust engine, and Lean 4.35.0 proof suite built for Vibe Theory lives in the open MIT-licensed companion repository  and operates independently of any philosophical stance. This chapter is a timeless architectural guide to the reference kernels, reusable libraries, containerized reproduction workflow, and five self-contained open mathematical challenges.

### Immediate Execution

Four architectural entry points cover everything from a fifth-of-a-second sanity check to full multi-language reproduction.

**Standalone zero-import exact kernel.** 
The fastest way to inspect the microscopic rule is to run the standalone arbitrary-precision integer verifier in the companion code. It requires zero installed packages beyond a standard JavaScript runtime, completes in under two hundred milliseconds, and verifies exact $`D_4`$ isotropy, $`\{3,4,3,4\}`$ Coxeter transport in $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$, quiescent fixed-point stability, multi-beat forward and memoryless backward trajectories over $`\mathbb{Z}[\zeta_9][1/6]`$, the $`k^* = 4`$ chirality onset, order-$`576`$ $`W(F_4)^+`$ covariance, and exact $`\mathcal{T}`$, $`\mathcal{CP}`$, and $`\mathcal{CPT}`$ invariance . The identical arithmetic is exported as an importable library package covering the bare beat and localized ninth-root cyclotomic ring.

**Fast simulation and WebGPU pulse explorer.** 
For large-radius sweeps and heavy numerical experiments, the zero-dependency Rust simulation kernel compiles the exact `f64` primitives into both a multithreaded native shared library and a WebAssembly SIMD128 module, with optional runtime-loaded CUDA, HIP, and CPU-emulated GPU backends. Individual domain physics engines build cleanly with standard Rust tooling, while a browser-based WebGPU pulse simulator displays 24-port $`D_4`$ propagation, reversible collisions, and exact time reversal interactively with zero build step.

**Self-contained container reproducibility.** 
To eliminate host toolchain drift across JavaScript, Rust, and Lean 4, the companion repository ships a containerized reproducibility capsule pre-baking the runtime, Rust stable, Lean 4.35.0, and cached Mathlib4 binaries across five execution profiles (Table (referenced section)).

*Primary local and containerized execution workflows in the companion software stack.*

>{\raggedright\arraybackslash}p{4.8cm}>{\raggedright\arraybackslash}X@{}}

Workflow Profile & Verified Scope and Runtime Role 

Standalone integer kernel & Zero-import arbitrary-precision bare-beat audit over $`\mathbb{Z}[\zeta_9][1/6]`$ on $`\{3,4,3,4\}`$ ($< 0.2 $s). 

Base test suite & Strict typecheck, base kernel audit, and library conformance tests ($< 10 $s). 

Deterministic verifier gate & All registered strict deterministic verification suites plus in-memory negative-control mutants. 

Lean 4.35.0 kernel audit & Full formal build, axiom inspection, and transitive AST freeze verification. 

Epistemic and paper DAGs & Acyclic dependency checks across formal modules and companion manuscripts. 

Containerized capsule & Self-contained execution across quick, Lean, verifier, Rust, and full release modes. 

### Reusable Libraries

Beyond reproducing the monograph, four standalone subsystems in the companion code solve practical engineering problems in hyperbolic data structures, ternary quantum compilation, lattice vector quantization, and mechanized mathematical physics.

**Hyperbolic programming runtime (`CF-SIMD**  and \code{VibeMachine`).}
The hyperbolic runtime library provides a zero-dependency implementation of exact right-angled Coxeter word reduction and isometric binary and ternary tree addressing on the six-generator independent downward subset $`I_0 \setminus L`$ of $`\{3,4,3,4\}`$, achieving unit tree stretch ($`1.000`$) where flat Euclidean embeddings suffer growing dilation . The library ships six ready-to-use data structures: `HyperbolicSequence`, `HyperbolicBalancedTree` (with exact lowest common ancestor), `CartierFoataTrieMap`, `PotterAssociativeCamMap` ($`O(b)`$ bit-slice content-addressable memory), `HyperbolicHeap`, and parallel bitonic and associative radix sorting, plus zero-table Cartier-Foata routing on Cayley expanders and the programmable `VibeMachine` telemetry runner.

**Ternary quantum compiler and hardware emitters.** 
The ternary quantum compiler provides an exact $`\mathbb{Z}[\zeta_9][1/6]`$ qutrit gate engine covering Weyl-Heisenberg operators ($`X_3, Z_3`$), Cliffords ($`S_3, H_3, \mathrm{SUM}_3`$), and the native third-level non-Clifford gate $`T_3 = \mathrm{diag}(1, \zeta_9, \zeta_9^{-1})`$ . It compiles exact $`PU(3)`$ decompositions, $`[[11, 1, 5]]_3`$ ternary Golay magic-state distillation factories, $`[[12, 1, 4]]_3`$ and $`[[24, 1, 8]]_3`$ holographic syndrome circuits, and four-dimensional qLDPC surgery gadgets directly into runnable OpenQASM 3.0, QuEra Bloqade two-dimensional neutral-atom tweezer schedules, Quantinuum H-Series, IonQ Forte, and Qiskit outputs verified against exact statevector simulation .

```text

// Exact reversible beat over Z[zeta_9][1/6]
const init = basisKet([[0, 0, 1, 0]])
const back = applyBeatInverse(applyBeat(init))

// Canonical right-angled Coxeter normal form on {3,4,3,4}
const canonicalWord = reduceCartierFoata([2, 21, 21, 3, 22])

// Exact cyclotomic check: T_3^3 = Z_3 inside Z[zeta_9][1/6]
const t3Cubed = matPowNinth(MAT_T3, 3)

```

**$`D_4`$ and $`E_8`$ Voronoi quantization and NEON codecs.** 
Machine-learning systems researchers can extract the constructive $`O(d)`$ Conway-Sloane nearest-point quantizers for the $`D_4`$ ($`-8.08\%`$ granular mean-squared error) and $`E_8`$ ($`-13.98\%`$ granular mean-squared error) root lattices paired with fast Walsh-Hadamard ($`H_{64}`$) kurtosis flattening and ARM64 NEON vector codecs from the companion Rust crates . At $`2`$ to $`4`$ bits per weight on rotated tensors and key-value caches, $`E_8`$ Voronoi packing outperforms scalar Lloyd-Max and NF4 distortion while cleanly documenting matched-precision throughput ($`1.84\times`$ fair `f32` NF4 LUT ratio) and post-quantum $`\Phi_{729}`$ module-LWE bounds (using $`\omega_3`$-twisted 243-point convolutions and conservative $`\ge 1/3`$ QRAM / $`\ge 1/2`$ non-QRAM quantum meet-in-the-middle floors).

**Formal Lean 4.35.0 mathematics and QFT libraries.** 
Formal-methods researchers can reuse the modular, zero-`sorry`, zero-custom-axiom, zero-$`native\_{\mathrm{decide}}`$ Lean 4.35.0 proof libraries built directly on Mathlib4 . Standalone reusable clusters cover the $`D_4`$ root system and binary tetrahedral group, hyperbolic Coxeter transport and spectral gaps, five-uniform ternary holographic codes, four-dimensional $`D_4`$ Yang-Mills reflection positivity and pure-interval mass gaps , and the five formalized algebraic quantum field theory pillars (scattering positivity, non-Abelian BRST cohomology, bound-state OPE and trace anomalies, algebraic modular theory, and generalized symmetries with double copy) .

\resizebox{\textwidth}{!}{

}

*Four-layer software and verification architecture of the companion codebase. Arbitrary-precision integer verification (Layer 1), high-throughput `f64*
 Rust and WebGPU simulation (Layer 2), reusable hyperbolic and qutrit engineering libraries (Layer 3), and machine-checked Lean 4.35.0 proofs (Layer 4) all feed one unified fail-closed gate rail reproducible inside a self-contained container.`

Figure (referenced section) shows how the four layers connect into one fail-closed orchestration rail. The codebase enforces a strict separation between reusable library logic (which never imports assertions or tests) and deterministic claim verification (which imports the libraries, forbids pseudorandom sampling, and pairs every claim with a failing negative control). Any researcher extending the library adds reusable mathematics, registers a strict standalone audit, and confirms both positive bounds and broken-rule mutant failures across the release gates.

### Five Mathematical Open Challenges

The companion repository maintains a dedicated open-challenge specification inviting outside mathematicians and physicists to tighten certified bounds, prove stronger no-go theorems, or break open unresolved walls. Each challenge fixes the exact mathematical object, the strongest certified bound today, and an explicit acceptance criterion.

*The five self-contained mathematical open challenges maintained in the companion open-challenge specification.*

>{\raggedright\arraybackslash}p{0.6cm}>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash\hsize=0.95\hsize}X>{\raggedright\arraybackslash\hsize=1.05\hsize}X@{}}

\# & Challenge & Current Certified Baseline & Open Target and Acceptance Criterion 

1 & Spectral radius $`\rho(\{3,4,3,4\})`$ & Bracket $`[11.443032033, 11.443099175]`$ (width $`< 6.72 \times 10^{-5}`$), degree $`2`$-$`6`$ algebraic root exclusion . & Determine whether $`\rho(\{3,4,3,4\})`$ is algebraic or transcendental, or certify deeper rational brackets inside Lean 4. 

2 & 4D $`D_4`$ Yang-Mills mass gap & Zero-truncation pure-interval ceilings $`\beta_D = 0.325`$ ($`\mathrm{SU}(2)`$) and $`0.607`$ ($`\mathrm{SU}(3)`$) plus weak-coupling Balaban coercivity . & Prove unconditional $`m(\beta) > 0`$ past $`0.325`$/$`0.607`$ without Migdal-Kadanoff truncation toward the crossover and continuum limit. 

3 & Bare-$`U`$ spin-1 vs.\ link fork & Proved $`\mathbb{Z}_2^{216}`$ line-parity lock, 11D $`M_{\mathrm{pair}}`$ decoupling, and $`K = -\mathrm{SWAP}`$ dipole cancellation on 0-link $`U`$ . & Either exhibit a gapless transverse spin-1 mode in thermodynamic bare $`U`$ or extend the no-go unconditionally to force a dynamical link register. 

4 & Compact 4D hyperbolic qLDPC & $`[[24,1,8]]_3`$ HaPPY tower and zero-cusp 120-cell covers ($`M_{\mathrm{Davis}}`$, $`M_{\mathrm{RA}}`$) with $`O(1)`$ check weight . & Prove infinite distance scaling $`d = \Theta(n^\alpha)`$ alongside simultaneous primal and dual $`O(1)`$ single-shot meta-checks and asymptotic circuit thresholds. 

5 & Multi-body $`\ell^2`$ bound states & All-$`k`$, all-$`T`$ finite-support compactons excluded, single-line doublon and trion proved, and flat-$`D_4`$ $`M_{\mathrm{pair}}`$ pole excised . & Determine whether any genuine multi-line $`\ell^2`$ bound state survives cross-line scattering on the full non-amenable $`\{3,4,3,4\}`$ Cayley graph. 

Table (referenced section) lists all five challenges side by side. Attacking any one of them requires no commitment to the broader interpretive framework: every problem is a self-contained statement in hyperbolic group theory, constructive lattice gauge theory, quantum cellular automata, homological coding theory, or discrete spectral analysis. Contributors can test candidate bounds locally against the deterministic verification suites in the companion code, cross-check their algebra against Lean 4.35.0, and submit reproducible counterexamples or tightened certificates directly against the automated release gates.

> **Scope (Turning to the final audit):** Part XI has united the interpretive picture with the live engineering toolkit. Part XII completes the monograph by opening the hood on the four-layer anti-cheat verification fortress and closing with the complete, zero-spin accounting of every proved theorem, no-go obstruction, open base stress, and unresolved physics frontier.

---

# Part: Verification and Open Walls

A physical and mathematical program earns credibility by surviving hostile opposition designed to break every claim. Across Parts I through XI, this monograph constructed one fixed four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$, evolved signed ternary amplitudes in exact $`\mathbb{Z}[\zeta_9][1/6]`$ arithmetic, and tested the consequences across computation, quantum error correction, gauge dynamics, chiral matter, gravity, and observational data. Holding that entire structure to one standard requires exposing the machinery that audits every theorem, documenting the subtle defects that slipped past nominal checks before blind scrutiny caught them, and drawing an unblinking border between what is proved and what remains open.

Part XII completes that accounting. Chapter (referenced section) opens the four fail-closed anti-cheat layers guarding the formal corpus and deterministic engines: Lean 4.35.0 kernel hygiene with transitive definition hashing, acyclic epistemic dependency graphs across modules and manuscripts, live negative-control mutation testing, and version-locked external empirical oracles paired with zero-context adversarial reviews. Chapter (referenced section) then closes the monograph with the complete eight-domain closure partition, the master atlas of proved no-go theorems, the open base-substrate architectural forks, and the six irreducible continuum physics walls still standing before the program, followed by Appendices A and B for full corpus indexing and self-contained technical reference.

---

## Adversarial Verification

A theorem prover can report zero compilation errors and a test runner can print hundreds of green pass lines while still hiding vacuous claims, hardcoded numbers copied from outside tables, correlated parallel random seeds, or silent sign mistakes. Every formal and numerical claim in this monograph therefore rests on an adversarial assumption: the easiest person to fool is the author. Passing a typechecker or nominal assertion proves syntactic consistency, never that the verified object matches its physical title or would fail if the underlying physics were broken.

To enforce truth over acceptance, the companion verification stack wraps every theorem, numerical suite, and manuscript inside four fail-closed anti-cheat layers: kernel hygiene with transitive abstract-syntax-tree (AST) freezing, machine-checked epistemic directed acyclic graphs (DAGs), live negative-control mutation testing, and independent external empirical oracles paired with blind zero-context referee boards .

> **Intuition (Why a Smoke Detector Must Be Tested With Real Smoke):** A proof assistant only checks that a conclusion follows from the definitions written right above it. If an author quietly weakens a definition into a tautology, or writes a numerical test whose tolerance is so wide that broken physics still passes, every status light stays green while proving nothing. Real verification injects deliberate broken physics, tampered definitions, and inverted inequalities into the live compiler and live code, passing only when every alarm trips on cue.

Figure (referenced section) traces the four-layer pipeline from Lean 4 formalizations and deterministic computation engines through to publication. Every gate operates fail-closed: any missing scope contract, tampered definition hash, surviving mutant, oracle mismatch, or blind-referee defect halts the release directly.

\resizebox{\textwidth}{!}{

}

*The four-layer fail-closed verification architecture. Formal proofs, deterministic numerical verifiers, external dataset oracles, and blind zero-context adversarial reviews operate sequentially with explicit rejection rails at every stage.*

### Kernel Hygiene and AST Freezing

Lean 4 verification starts from a strict kernel hygiene baseline: zero `sorry`, zero `admit` or `sorryAx`, zero custom `axiom` beyond Lean's standard three (`propext`, `Quot.sound`, `Classical.choice`), zero $`native\_{\mathrm{decide}}`$ (which trusts the compiler runtime outside the kernel), zero `opaque`, `unsafe`, or $`implemented\_{\mathrm{by}}`$ escapes, zero `open Classical` leaks, and zero broad `import Mathlib` shortcuts. Every declaration is checked both by static source scanning (with comment stripping so string-hidden escapes cannot slip past) and by live `\#print axioms` interrogation of compiled kernel environments.

Even strict kernel hygiene leaves two subtle loopholes open. First, freezing only the surface type string of a theorem lets a contributor silently hollow out an auxiliary `def` into a trivial predicate without changing the theorem signature. Closing that loophole requires hashing the transitive kernel abstract syntax tree of every `def` and `structure` referenced inside each frozen theorem into a cryptographic comparator manifest, so altering any underlying definition breaks the freeze immediately.

Second, syntactically valid proofs can still commit proof theater by proving trivial statements under grand mathematical titles. A blind five-seat audit across the entire Lean corpus isolated six recurring proof-theater failure patterns (Table (referenced section)), leading to permanent hygiene rules: demoting auxiliary wrappers and definitional bridges to private helper declarations, decoupling and quarantining Grade-C modules (legacy formalizations consisting only of wrapper assertions or hardcoded plug-ins) with zero reverse imports into active files, requiring concrete Lean instances for any `Prop`-bearing composition schema, and moving external numerical data tables strictly into deterministic verification suites rather than hardcoded Lean $`norm\_{\mathrm{num}}`$ plug-ins.

*The six formal proof-theater patterns detected by blind Lean auditing and the permanent fail-closed defenses installed against each .*

\setlength{\tabcolsep}{4.0pt}

>{\raggedright\arraybackslash}p{3.6cm}>{\raggedright\arraybackslash}X>{\raggedright\arraybackslash}X@{}}

Failure Pattern & Mechanism of Deception & Fail-Closed Defense 

Vacuous `Prop` countermodels & Instantiating $`\langle\text{True}, \text{True}, \text{False}\rangle`$ on unlabeled fields named after open problems & Require concrete mathematical definitions for every structure field 

Reflexivity `Bool` ledgers & Proving $`flagA = true`$ or census sums by `rfl`/`decide` & Anti-tautology lint banning `Bool`-flag headline theorems 

Uninstantiated schemas & Bundling the conclusion into structure hypotheses with no concrete witness & Require a constructed Lean instance in the same module 

Hardcoded external plug-ins & Running $`norm\_{\mathrm{num}}`$ on copied PDG or astrophysical fractions & Move external data checks to version-locked numerical suites 

Mega-conjunct re-exports & Bundling prior theorems into a new tuple to inflate headline counts & Demote pure projection summaries to private helpers 

Overclaimed titles & Naming elementary $`1/(n+1)`$ sequences after Clay or quantum gravity & Empty-allowlist overclaim name lint and explicit scope headers 

### Epistemic Dependency Graphs

Large multi-domain projects risk silent circularity when an effective constant inferred in a late phenomenological section quietly re-enters an earlier microscopic anchor. Layer 2 blocks circularity and scope creep mechanically across both formal proofs and written manuscripts through three graph invariants.

**Module layer ordering and quarantine isolation.** 
A frozen assumption-graph manifest assigns every active Lean module to an ordered epistemic stratum separating bare substrate algebra, effective bridges, and frontier boundaries. Automated checking rejects any directed import cycle, any upward import from a lower stratum into a higher frontier module, and any active import touching a quarantined legacy file (Gate A), whether or not quarantined files remain on disk.

**Mandatory boundary contracts.** 
Every active module outside the bare substrate must declare non-empty, non-placeholder scope and non-claim lines inside its top-of-file documentation block (Gate B), paired with an empty-allowlist identifier lint rejecting overclaiming theorem names such as $`clay\_{\mathrm{millennium}}`$ or $`quantum\_{\mathrm{gravity}}\_{\mathrm{solved}}`$ (Gate C).

**LaTeX backward derivation graphs and depth grading.** 
Across written manuscripts, an automated backward-derivation checker parses theorem labels, equation references, and verification links into a directed acyclic graph requiring zero dependency cycles, zero undefined references, and strict isolation of external physical constants (such as SI $`\ell_P`$ or collider bounds) as terminal anchor nodes. Alongside DAG verification, every numerical experiment carries an explicit four-level depth grade: **L0** (circular or put in by hand, quarantined), **L1** (known mathematics confirmed), **L2** (known physics construction reproduced on the discrete substrate), and **L3** (measured dynamical consequence of a single base rule paired with a failing negative control). An L1 or L2 confirmation is never allowed to wear an L3 label.

### Live Mutation Testing

Passing assertions on nominal parameters proves nothing if the checking code never rejects corrupted inputs. Layer 3 therefore runs deterministic negative-control mutation suites without pseudorandom number generators (PRNGs) directly against both the Lean compiler and the TypeScript (TS) verification engines, requiring zero surviving mutants.

**Lean compilation and harness mutants (`LM1** -\code{LM10`).}
The Lean mutation harness constructs ten targeted sabotage probes covering every formal failure mode: corrupting bare-beat coefficients and $`\Phi_{\mathrm{odd}}`$ chiral phases against live compiled kernel binaries (`LM1`), trivializing a bridge theorem (`LM2`), smuggling custom axioms, $`native\_{\mathrm{decide}}`$, and comment-masked `sorry` (`LM3`), weakening a predicate `def` body while preserving theorem signatures to test transitive definition-body hashing (`LM4`), omitting scope headers or importing quarantined modules (`LM5`), smuggling public `lemma`, `admit`, `sorryAx`, or `opaque` escapes (`LM6`), injecting `Bool`-flag and `by simp` tautologies (`LM7`), inverting epistemic layer ordering (`LM8`), tampering with the cryptographic comparator freeze and manifest references (`LM9`), and injecting a two-node theorem cycle plus an undefined reference into a paper to verify the derivation-graph checker (`LM10`). Every mutant must fail closed.

**In-memory perturbed-computation mutants (`M1** -\code{M11` and per-equation controls).}
Across the deterministic TypeScript suites, eleven harness mutants plus per-equation mutation gates perturb live source code in memory (piped to standard input with zero disk writes and zero random sampling) and assert that real physics gates fail rather than static scalar placeholders. Standard per-equation mutant classes include threshold sign flips across critical ratios (such as pushing a $`D_4`$ Wilson-Dirac ratio past $`11/12`$), perturbations of exact lattice invariants (shifting $`\sigma_{\mathrm{vol1}} = 3`$ or breaking $`\mathcal{N} = 4`$ super-Yang-Mills (SYM) cancellation), lower-dimensional hyperbolic substitutions (replacing $`\operatorname{arccosh}(3)`$ with $`\operatorname{arccosh}(2)`$), admissibility violations (setting $`\kappa_R < 0`$ or coarse-graining $`b < b_{\min}`$), and live parity drift between the standalone zero-import kernel and the library bare-beat module (`M11`).

### External Oracles and Statistical Discipline

Internal algebraic consistency still requires external empirical anchors and clean statistical design. Layer 4 binds empirical comparisons to immutable upstream datasets and enforces pre-registered identifiability rules before any residual is interpreted.

**Version-locked external oracles.** 
An external-oracle cross-verification suite locks exact release tags, archival digital object identifiers, local SHA-256 digests, and algebraic uncertainty checks ($`\sigma / |\text{value}|`$ consistency) against upstream empirical references: NIST CODATA 2022 fundamental constants, live PDG 2026 particle masses and widths queried directly from SQLite tables (alongside locked PDG 2024 electroweak and quark fits), Cobaya DESI DR1 and DR2 baryon acoustic oscillation covariances, the $`1{,}701`$-supernova Pantheon+ SH0ES catalog, NASA IRSA Planck 2018 PR3 power spectra, LZ 2024 direct-detection dark-matter bounds, GWOSC GW150914 gravitational-wave strain records, PhysioNet Sleep-EDF, and OpenNeuro electroencephalography cohorts, alongside cross-library structural comparisons against external Lean 4 formalizations (Physlib, QICLean, and CSLib). Any artifact hash drift halts the check before residuals run.

**Nuisance-projected identifiability and pre-registered verdicts.** 
Statistical power alone never proves that an observable distinguishes a target model from conventional instrumental or astrophysical systematics. Before claiming empirical sensitivity, let $`J_\theta`$ denote the forward observable Jacobian with respect to target parameters $`\theta`$ and $`J_\nu`$ the Jacobian with respect to nuisance parameters $`\nu`$. Projecting onto the nuisance-free orthogonal complement,

$

P_\perp = I - J_\nu (J_\nu^T J_\nu)^+ J_\nu^T,
 
\sigma_{\min} = \sigma_{\min}(P_\perp J_\theta),

$

tests whether target effects survive marginalization. Whenever $`\sigma_{\min}`$ collapses, the protocol is classified as unidentifiable rather than reporting a spurious fit. Multi-arena tests enforce a strict shared-parameter firewall (no parameter may span two observational arenas unless derived in both by one explicit action), record retired claims visibly in front-of-paper supersession tables, separate microscopic causal cones from apparent horizons and observer boundaries (Three-Horizon Admissibility), and print mechanical pre-registered verdicts (*Supported*, *Null*, or *Falsified*) directly from code without post-hoc tuning.

### A Case Study in Blind Self-Correction

Even with all four automated layers active, subtle physical and numerical mistakes can compile cleanly and pass nominal assertions because the author wrote both the simulation and its checks under shared mental assumptions. Exposing the entire codebase and draft manuscripts to fresh, zero-context hostile referee boards reading cold catches defects that self-review routinely misses. Four concrete bug classes uncovered and repaired during pre-release adversarial audits illustrate why blind external scrutiny remains indispensable (Table (referenced section)).

*Four concrete defect classes that compiled cleanly and passed initial nominal checks before being caught by zero-context adversarial audits and converted into permanent repairs.*

\setlength{\tabcolsep}{4.0pt}

>{\raggedright\arraybackslash}p{3.0cm}>{\raggedright\arraybackslash}X>{\raggedright\arraybackslash}X@{}}

Defect Class & Subtle Failure Mode Missed by Nominal Runs & Permanent Structural Fix 

Parallel RNG & Correlated worker-thread SplitMix64 seeds shrinking effective sample count $`10\times`$ and unused layer idle-noise parameter & Independent per-trial hashing, active per-layer idle noise, and quarantine of crossing tables pending reruns 

Probe blind spot & $`6`$-direction anisotropy probe missing an entire triality class of $`12`$-frame quenched Lorentz averaging ($`3.02\times`$ underestimate) & Replace directional probes with full $`4 \times 4`$ traceless tensor $`C_{\mu\nu}(w)`$ Jacobi eigenvalue spread 

Phase & bath shortcuts & Broken $`\mathbb{CP}^1`$ invariance and omitted orientation sectors in multi-hinge spin foams, plus disconnected bath control in Page curves & Restore exact projective invariance, sum all $`32`$ orientation sectors, and couple live bath swaps vs.\ reflecting cavities 

Spin-sector mix-up & Inserting spin-$`2`$ Bessel root $`j_{1,1} = 3.832`$ into spin-$`1`$ electroweak $`(S, T)`$ ($`j_{0,1} = 2.405`$), suppressing oblique shifts $`2.54\times`$ & Enforce exact spin-$`1`$ $`m_{\mathrm{KK}}`$, retire excluded windows, and isolate the sole surviving perturbative $`k_{\mathrm{EW}} = 19`$ shell 

**Correlated parallel seeds and silent idle noise.** 
In compact four-dimensional qLDPC circuit-threshold runs, splitting Monte Carlo trials across worker threads via nearby SplitMix64 seeds introduced cross-thread correlation that shrank effective independent trials by roughly an order of magnitude, while an unused layer-index variable silently omitted idle qubit noise between syndrome rounds and a sign error in a two-dimensional toric control fabricated artificial $`X/Z`$ asymmetry. None of these bugs caused a compiler error or a crash. Blind code reading flagged all three immediately, leading to independent per-trial seeding, active per-layer idle noise, and explicit quarantine of finite-size crossing estimates until clean reruns complete.

**Probe-direction blind spots.** 
Testing multi-frame quenched Lorentz averaging with a six-direction momentum probe appeared isotropic at low order because all six directions happened to be blind to one entire four-frame triality sector, underestimating the true Crab Nebula coherence ceiling by a factor of $`3.02`$. Switching to the full $`4 \times 4`$ traceless tensor $`C_{\mu\nu}(w)`$ and its exact Jacobi eigenvalue spread eliminated every directional blind spot permanently.

**Projective phase and dynamical bath shortcuts.** 
In multi-hinge curved spin-foam saddle integrals, a hard-wired normal sign broke $`\mathbb{CP}^1`$ projective invariance and evaluated only one of thirty-two parity-orientation sectors, while a companion hyperbolic-sink Page simulation probed an uncoupled state against a tautological closed-box proxy. Both defects passed internal unit checks on isolated equations yet failed immediately when a cold reviewer traced data flow from input to output, prompting full projective restoration and genuinely coupled bath-swap versus reflecting-cavity controls.

**Spin-sector mass and sign substitutions.** 
In warped-hierarchy electroweak phenomenology, substituting the spin-$`2`$ graviton Bessel zero ($`j_{1,1} = 3.8317`$) into the spin-$`1`$ electroweak oblique $`(S, T)`$ formula ($`j_{0,1} = 2.4048`$) understated $`S`$ and $`T`$ by a factor of $`(j_{1,1}/j_{0,1})^2 = 2.539`$, while an inverted infrared boundary-kinetic-term sign masked non-perturbative radion stiffness. Restoring the exact spin-$`1`$ mass immediately excluded intermediate parameter windows against PDG 2024 electroweak fits ($`\chi^2_{ST} = 13.98`$), leaving the discrete $`k_{\mathrm{EW}} = 19`$ perturbative shell ($`\Lambda_{\mathrm{IR}} = 6{,}935.5 \mathrm{GeV}`$, $`m_{\mathrm{rad}} = 1{,}430 \mathrm{GeV}`$, $`0.25\%`$ tuning) as the sole surviving perturbative window.

**Turning caught bugs into permanent gates.** 
Fixing a bug quietly inside a script fixes only one snapshot in time. The verification protocol demands three permanent artifacts for every caught defect. First, a new deterministic negative-control mutant re-injects the exact failure mode (wrong spin sector, correlated seeds, missing orientation sum, or blind directional probe) and proves the test suite fails closed. Second, an explicit entry in the supersession record retires the old number publicly rather than silently overwriting it. Third, the cryptographic comparator freeze is updated only after every affected Lean theorem and external oracle clears a fresh zero-context re-audit.

> **Scope (The Cost and Value of Hostile Audits):** Every defect in Table (referenced section) survived a clean build and nominal unit assertions before collapsing under zero-context hostile inspection. Recording each failure publicly, retiring excluded windows without apology, and converting every caught defect into a permanent regression mutant ensures that surviving results have been earned against real opposition rather than preserved by friendly assumptions.

With all four fail-closed anti-cheat layers, external empirical oracles, and blind self-correction protocols in full view, we are ready for the final accounting. Chapter 33 closes the monograph with the complete zero-spin master closure ledger, the full atlas of proved no-go theorems, and the exact open walls still standing before the program.

---

## Closure Ledger and Open Walls

Across thirty-two chapters, this monograph started from a single austere geometric object, the fixed infinite four-dimensional hyperbolic honeycomb $`\{3,4,3,4\}`$ carrying signed ternary tones under one reversible $`\mathbb{Z}[\zeta_9][1/6]`$ beat, and pushed it methodically across combinatorics, spectral analysis, computation, data structures, quantum error correction, lattice quantization, formalized quantum field theory, chiral gauge symmetry, gravity, cosmology, and mind.

One strategic conclusion stands out clearly at the close of this survey. **The discrete geometry, universal reversible computation, hyperbolic data structures, quantum error correction, and algebraic field-theory machinery are largely constructed and verified. The irreducible frontier physics problems now stand as the main remaining frontier of the program.** Solving how an exact discrete microscopic rule reproduces continuous four-dimensional Lorentz symmetry without fine-tuning, bridges the continuum Yang-Mills mass gap, generates dynamical chiral gauge bosons, and completes non-perturbative four-dimensional quantum gravity is where every remaining deep scientific challenge lives.

This final chapter presents the complete zero-duplicate master closure ledger across all forty-one canonical items plus two companion physics frontiers, maps the atlas of proved no-go theorems and live architectural forks, states the six irreducible continuum walls and base-substrate stresses without euphemism, and closes with a calm assessment of what has been established and what remains to be discovered.

> **Scope (Epistemic Scope of Chapter 33):** Every count, partition boundary, no-go theorem, and open wall listed below matches the machine-checked formal proofs and deterministic verification suite in the companion repository . Nothing in this ledger promotes a conditional effective-field-theory fit or a finite-volume bound into a continuum theorem.

### The Complete 41+2 Master Closure Ledger

All forty-one canonical items of Vibe Theory partition without duplicates across eight scientific domains and four closure classes (Table (referenced section)): six items proved unconditionally on the bare $`\{3,4,3,4\}`$ geometry or unmodified beat $`U`$, twenty items closed by explicitly scoped minimal extensions, eleven irreducible physics frontiers with certified partial bounds, obstructions, and negative controls, and four explicit base postulates or prospective laboratory boundaries. Two companion open physics frontiers, black hole evaporation singularities (`FP-02`) and dark matter UV identity (`FP-11`), sit beside the canonical partition so no major question in fundamental physics is omitted.

*Zero-duplicate master partition of all $`41`$ canonical items across eight domains plus two companion open physics frontiers.*

>{\raggedright\arraybackslash}p{4.1cm}>{\arraybackslash}p{1.6cm}>{\arraybackslash}p{2.0cm}>{\arraybackslash}p{2.0cm}>{\arraybackslash}p{1.8cm}>{\arraybackslash}X@{}}

Domain & Bare Rule & Minimal Ext. & Physics Front. & Post./Lab & Total 

Spacetime & $`3`$ & $`2`$ & $`1`$ & $`0`$ & $`6`$ 

Quantum Mechanics & $`3`$ & $`3`$ & $`0`$ & $`0`$ & $`6`$ 

Standard Model & $`0`$ & $`5`$ & $`3`$ & $`0`$ & $`8`$ 

Electromagnetism & $`0`$ & $`5`$ & $`0`$ & $`0`$ & $`5`$ 

Gravity and Cosmology & $`0`$ & $`3`$ & $`2`$ & $`0`$ & $`5`$ 

Computation and Mind & $`0`$ & $`2`$ & $`0`$ & $`2`$ & $`4`$ 

Posited Axioms & $`0`$ & $`0`$ & $`0`$ & $`2`$ & $`2`$ 

Open Physics Problems & $`0`$ & $`0`$ & $`5`$ & $`0`$ & $`5`$ 

**Canonical Total** & **6** & **20** & **11** & **4** & **41** 

Companion Frontiers & $`0`$ & $`0`$ & $`2`$ & $`0`$ & $`2`$ 

Table (referenced section) summarizes all four classes in compact reference form, showing why engineering, information theory, and finite algebraic physics sit overwhelmingly in the closed columns while continuum relativistic field theory and quantum gravity concentrate in the remaining open frontier.

*Complete inventory of the $41{+*
2$ ledger items grouped by verified closure status.}

>{\raggedright\arraybackslash}p{3.6cm}>{\raggedright\arraybackslash}X@{}}

Closure Class & Certified Items and Scope Boundary 

**Closed on Bare Rule (6)** &
  (1) $`\{3,4,3,4\}`$ uniqueness and $`D_4`$ 5-design isotropy;
  (2) exact 1-hop light-cone speed limit and causal foliation invariance;
  (3) exact $`\mathcal{T}`$, $`\mathcal{CP}`$, $`\mathcal{CPT}`$ with $`k^*=4`$ chirality onset;
  (4) exact all-time $`\mathbb{Z}[\zeta_9][1/6]`$ unitarity;
  (5) exact path-role interference and Yang-Baxter scattering;
  (6) exact spacelike no-signaling. 

**Closed with Minimal Extensions (20)** &
  (7) Time dilation and (8) length contraction on Symanzik $`D_4`$;
  (9) chiral tunneling;
  (10) waveguide Bell violation;
  (11) compact 4D qLDPC, holographic QEC, and Floquet memory;
  (12) $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ charges, (13) six-fold anomaly cancellation, (14) gauge quotient and 5-pillar QFT machinery, (15) three generations, and (16) binary tetrahedral spinors with 3D bosonization;
  (17) Maxwell equations, (18) Coulomb $`O(1/r^5)`$ isotropy, (19) Landau levels, (20) Aharonov-Bohm phase, and (21) TKNN Quantum Hall plateaus;
  (22) linearized Einstein-Hilbert gravity, (23) Schwarzschild exterior, and (24) TT gravitational waves;
  (25) universal reversible computation (`CF-SIMD`, QSVT, QFT, qRAM, crypto) and (26) content-addressable memory and $`D_4`$/$`E_8`$ quantization. 

**Irreducible Physics Frontiers (11+2)** &
  (27) Quenched foliation-free Lorentz symmetry;
  (28) electroweak scale and radion derivation ($`k_{\mathrm{EW}}=19`$ survivor);
  (29) CP phases and strong-CP sequestering;
  (30) neutrino mass moduli;
  (31) primordial inflation potential and CMB amplitude;
  (32) bare-rule baryogenesis;
  (33) continuum 4D Yang-Mills mass gap across $`\beta \to \infty`$;
  (34) cosmological constant integration constant $`\Lambda_{\mathrm{int}}`$;
  (35) Cabibbo angle and continuous Yukawa ratios;
  (36) non-perturbative 4D quantum gravity from bare beats;
  (37) dynamical non-Abelian gauge bosons unified in one rule;
  plus (`FP-02`) 3+1D dynamical black hole evaporation and (`FP-11`) UV dark matter identity. 

**Postulates and Lab Boundaries (4)** &
  (38) Information synergy and neural unity boundary (prospective TMS-EEG);
  (39) intrinsic valence orthogonality (prospective $`N \ge 28`$ intracranial sEEG);
  (40) selfless elementary experience (explicit starting postulate);
  (41) operational single-shot Born sampling when subspace additivity is dropped. 

### Atlas of Proved No-Go Theorems

Progress in discrete fundamental physics depends at least as much on proving what an unadorned rule cannot do as on proving what it can do. Eight major obstructions are permanently established across this monograph so no future research wastes years chasing dead ends:

- **Bare-rule spin-1 obstruction:** The $`\mathbb{Z}_2^{216}`$ line-parity superselection and eleven-dimensional transverse kernel block propagating non-Abelian or Maxwell spin-1 bosons inside the unmodified zero-link rule $`U`$ (Chapter (referenced section)).
- **Hyperbolic bound-state excision:** Non-amenable shell growth ($`N_D \ge 18^D`$) depresses the Birman-Schwinger kernel to $`0.1012 \ll 1`$, eliminating stable bare-rule $`M_{\mathrm{pair}}`$ bound pockets on $`\{3,4,3,4\}`$ even where flat $`D_4`$ binds (Chapter (referenced section)).
- **Closed-box cooling obstruction:** Exact unitarity prevents autonomous error reset inside any finite isolated box. Sustained error correction and self-maintenance require open hyperbolic sinks (Chapters (referenced section) and (referenced section)).
- **Fixed-clock Lorentz crisis:** Separating discrete time from space on a fixed-clock $`3\{+\}1`$D split-step automaton breaks $`W(F_4)`$ to $`O_h \times \mathbb{Z}_t`$, generating radiative speed splitting $`|\Delta c / g^2| = 1.31 \times 10^{-2}`$ ($`1.20 \times 10^{12}\times`$ above Crab Nebula bounds, Chapter (referenced section)).
- **Discrete low-height Yukawa exclusion:** Low-height cyclotomic integer Yukawas fail quark and CKM precision data at $`9.19\sigma`$ ($`\chi^2 = 95.4`$), retiring simple algebraic mass-ratio formulas (Chapter (referenced section)).
- **Odd-dimension bare-qutrit spinor obstruction:** Bare odd-dimensional $`3^k`$ qutrit commutators cannot realize double-cover spin-$`1/2`$ sign flips without binary tetrahedral or $`\mathbb{Z}_2`$ flux-attachment lifts (Chapter (referenced section)).
- **Mid-spectrum modular nonlocality wall:** While low-energy ground states obey local Bisognano-Wichmann scaling ($`r_{\mathrm{BW}} = 0.9994`$), chaotic eigenstates and generic six-qutrit clusters put $`79.82\%`$ to $`81.67\%`$ of modular weight into nonlocal multi-body terms (Chapter (referenced section)).
- **Model-theoretic qualia independence:** Structural isomorphisms construct normal, inverted-valence, and zero-experience models with identical third-person dynamics, proving that consciousness cannot be deduced from pure syntax alone (Chapter (referenced section)).

### Frontier Physics as the Main Remaining Frontier

Looking across the ledger reveals an unmistakable asymmetry. Every purely mathematical, algorithmic, and computational pillar asked of the infinite $`\{3,4,3,4\}`$ substrate (exact Coxeter addressing, Margenstern-inspired hyperbolic navigation, unit-stretch trees, associative memory, reversible universality across two hundred computational models, cyclotomic qutrit compilers, compact 4D qLDPC codes, $`D_4`$/$`E_8`$ quantization, and formalized algebraic quantum field theory) now runs in deterministic software backed by machine-checked proofs.

What remains open is not software engineering or discrete combinatorics. What remains open are the deepest unresolved problems of fundamental physics, distilled into six continuum walls and four active base-substrate stresses:

- **Wall 1: Foliation-free Lorentz protection (`B-41**).` Finding a local, quenched, non-fine-tuned asynchronous or foliation-free update mechanism that holds multi-frame weights balanced below $`8.33 \times 10^{-13}`$ without global coordination, resolving the fixed-clock $`O_h \times \mathbb{Z}_t`$ crisis.
- **Wall 2: Continuum 4D Yang-Mills mass gap.** Bridging the coupling interval between pure-interval strong-coupling Dobrushin ceilings ($`\mathrm{SU}(2)`$ $`\beta \le 0.325`$, $`\mathrm{SU}(3)`$ $`\beta \le 0.607`$) and weak-coupling Balaban renormalization-group stability as $`\beta \to \infty`$ (the Clay Millennium problem).
- **Wall 3: Dynamical non-Abelian chiral gauge fields (`B-19**, \code{B-50`).} Deciding the live architectural fork between keeping bare $`U`$ as an unperturbed geometric ground layer versus adopting a gauge-linked microscopic update $`U_*`$ that propagates continuous $`\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1)`$ bosons and survives non-perturbative composite mirror-state checks.
- **Wall 4: Non-perturbative 4D quantum gravity and dynamical black holes (`B-54**).` Unifying curved multi-hinge Lorentzian spin-foam renormalization, dynamical horizon formation and Hawking evaporation, and metric backreaction directly from discrete unitary beats.
- **Wall 5: Continuous Standard Model parameters and $`\Lambda_{\mathrm{int}}`$.** Determining whether the electroweak scale, Yukawa hierarchies, dark-matter UV identity, and tiny cosmological constant $`\Lambda_{\mathrm{int}} \sim 10^{-122} M_{\mathrm{Pl}}^2`$ arise from dynamical moduli selection on the hyperbolic bulk or remain contingent initial conditions.
- **Wall 6: Prospective empirical validation.** Executing the immediate near-term quantum hardware benchmarks, next-generation CMB and gravitational-wave searches, and $`N \ge 28`$ intracranial stereo-EEG valence trials to let experiment prune the surviving branches.

### Epilogue: Standing on Solid Ground

When a single person asks whether one discrete, deterministic, reversible geometry can hold a universe without hiding randomness, erasing history, or pretending that hard obstructions do not exist, the honest outcome is rarely a tidy triumph and rarely an empty failure. It is a sharply carved map.

What stands carved in stone today is concrete. The fixed infinite $`\{3,4,3,4\}`$ honeycomb is uniquely forced by regularity and flat three-dimensional horospheres. Its palindromic $`\mathbb{Z}[\zeta_9][1/6]`$ beat is exact, unitary, and bit-for-bit reversible without stored memory. Its exponential bulk shells resolve closed-box thermodynamic bottlenecks, sustain hyperbolic data structures and associative memory at unit tree stretch, drive compact four-dimensional quantum error correction, and support exact $`D_4`$ and $`E_8`$ lattice algorithms. Every algebraic skeleton of modern field theory, from $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ anomaly cancellation to BRST cohomology and Osterwalder-Schrader reflection positivity, sits verified in a proof kernel anyone can run on standard commodity hardware.

Just as clearly, the remaining mountain stands in plain sight: uniting continuous Lorentz symmetry, continuum Yang-Mills confinement, chiral gauge dynamics, and non-perturbative quantum gravity inside one microscopic law. That frontier belongs not to speculation or rhetoric, but to better mathematics, sharper computations, and decisive experiments. The tools, the proofs, the negative controls, and the open walls are now completely on the table.

---

## Companion Index

This appendix maps the monograph directly to the open companion archive . Section (referenced section) indexes all twenty-five published companion preprints by exact archival title, permanent Zenodo Digital Object Identifier (DOI), primary mathematical subject, and corresponding book chapters. Section (referenced section) summarizes the machine-checked Lean 4.35.0 proof scope across Parts I through XII under the acyclic epistemic layers audited in Chapter (referenced section) . Section (referenced section) catalogs all forty experimental falsification protocols (`EXP-01` through `EXP-40`) alongside the seven already-completed retired negative-control branches.

### Published Companion Preprints

Every major derivation, constructive lattice bound, quantum error-correcting code, and empirical audit synthesized across Chapters 1 through 33 corresponds to one or more archival preprints deposited under permanent DOIs on Zenodo. Table (referenced section) lists all twenty-five preprints in archival release order.

{
\setlength{\tabcolsep}{3.5pt}

\begin{longtable}{@{}>{\raggedright\arraybackslash}p{0.39\textwidth}>{\raggedright\arraybackslash}p{0.22\textwidth}>{\raggedright\arraybackslash}p{0.22\textwidth}>{\raggedright\arraybackslash}p{0.11\textwidth}@{}}

*All twenty-five published Vibe Theory companion preprints mapped by archival title, Zenodo DOI, primary subject, and monograph chapters .*

 

Preprint Title & Zenodo DOI & Primary Subject & Chapters 

\endfirsthead
\multicolumn{4}{@{}l}{\itshape Table \thetable\ (continued)} 

Preprint Title & Zenodo DOI & Primary Subject & Chapters 

\endhead

\multicolumn{4}{r@{}}{\itshape Continued on next page} 

\endfoot

\endlastfoot
*A Reversible Ternary Quantum Cellular Automaton on the 4D $`\{3,4,3,4^*`$ Honeycomb}  & `10.5281/\allowbreak zenodo.\allowbreak 24503628` & Bare 24-port cyclotomic QCA and effective bridges & Ch. 1-4, 6, 9, 19, 21, 24 

*Quantum Dynamics on the Fixed 4D $`\{3,4,3,4^*`$ Hyperbolic Honeycomb}  & `10.5281/\allowbreak zenodo.\allowbreak 24568984` & Holography, foliation causality, and bare obstructions & Ch. 4, 6-9, 19 

*Reversible Computation on the 4D $`\{3,4,3,4^*`$ Hyperbolic Honeycomb}  & `10.5281/\allowbreak zenodo.\allowbreak 24625871` & Reversible Turing universality and hyperbolic memory & Ch. 12 

*Uniqueness of the 4D $`\{3,4,3,4^*`$ Hyperbolic Honeycomb}  & `10.5281/\allowbreak zenodo.\allowbreak 24845581` & Exact $`\mathbb{Z}[\sqrt{5}]`$ Coxeter classification and parity & Ch. 3-4 

*Spectral Radius Brackets on the $`\{3,4,3,4^*`$ Coxeter Graph}  & `10.5281/\allowbreak zenodo.\allowbreak 24845587` & Nagnibeda-Schur ceilings and Markov spectral bounds & Ch. 5 

*Osterwalder-Schrader Mass Gap Bounds on the 4D $`D_4`$ Lattice*  & `10.5281/\allowbreak zenodo.\allowbreak 24845589` & $`D_4`$ reflection positivity and strong-coupling gaps & Ch. 18 

*All-Order $`W(F_4)`$ Invariant Collapse and Lattice Dispersion*  & `10.5281/\allowbreak zenodo.\allowbreak 24845592` & Spherical $`5`$-design isotropy and two-loop QED & Ch. 3, 16 

*Ternary 24-Cell Holographic Codes and 4D Toric Memory*  & `10.5281/\allowbreak zenodo.\allowbreak 24845596` & $`[[24,1,8]]_3`$ HaPPY tower and 4D thermal codes & Ch. 14, 26 

*Ballistic Compacton Obstructions in Cyclotomic Quantum Walks*  & `10.5281/\allowbreak zenodo.\allowbreak 24845598` & Finite-support compacton no-go and $`\ell^2`$ bound states & Ch. 7 

*Reversible Agency Architectures on the 4D $`\{3,4,3,4^*`$ Hyperbolic Honeycomb}  & `10.5281/\allowbreak zenodo.\allowbreak 24861642` & Five agency architectures, SSA unity, and qualia & Ch. 9, 11 

*Born-Measure Uniqueness Beyond Unitary Basis Equivariance*  & `10.5281/\allowbreak zenodo.\allowbreak 24861644` & Fine-graining $`q=2`$ rigidity and countermodels & Ch. 10 

*Boundaryless Ideal 24-Cell Hyperbolic 4-Manifolds*  & `10.5281/\allowbreak zenodo.\allowbreak 24861646` & Smooth ideal covers, $`S^1`$-fibrations, and Dehn filling & Ch. 5, 14 

*Compact 4D Hyperbolic Qutrit qLDPC Codes*  & `10.5281/\allowbreak zenodo.\allowbreak 24915867` & Zero-cusp $`120`$-cell covers and hyperbolic Floquet & Ch. 14 

*Coupled Block Dobrushin Mass Gaps on the 4D $`D_4`$ Lattice*  & `10.5281/\allowbreak zenodo.\allowbreak 24915869` & Multi-link $`B_{17}`$ bounds and Witten-Schr\"odinger & Ch. 18 

*Exact Lattice Quantization and Hyperbolic Routing on $`\{3,4,3,4^*`$}  & `10.5281/\allowbreak zenodo.\allowbreak 24915871` & $`D_4`$/$`E_8`$ quantizers, Cartier-Foata routing, and nets & Ch. 12, 15 

*Cyclotomic Qutrit Gates and Ternary Quantum Singular Value Transformation*  & `10.5281/\allowbreak zenodo.\allowbreak 24915873` & Native $`T_3`$ universality, Golay distillation, and QSVT & Ch. 13, 15 

*Formalized Algebraic Foundations of Quantum Field Theory*  & `10.5281/\allowbreak zenodo.\allowbreak 24915879` & Five Lean 4 QFT pillars from scattering to KLT & Ch. 20 

*Curved-Overlap Induced Gravity and Interior-Hinge Lorentzian Spin Foams*  & `10.5281/\allowbreak zenodo.\allowbreak 24952538` & Ghost-free $`\mathrm{Spin}(10)`$ induced gravity and $`\Delta_3`$ EPRL & Ch. 21, 24-26, 28 

*Foliation-Free Multi-Frame Quantum Cellular Automata*  & `10.5281/\allowbreak zenodo.\allowbreak 24952543` & 12-frame averaging, open-sink persistence, and data & Ch. 11, 14, 16, 27-29 

*Microscopic Obstructions on Four-Dimensional Hyperbolic Honeycombs*  & `10.5281/\allowbreak zenodo.\allowbreak 24954622` & Quenched Lorentz schedules, subgroup freezing, and KMS & Ch. 11, 16-17, 19 

*Cyclotomic Qutrit Synthesis for Four-Dimensional Hyperbolic qLDPC Surgery*  & `10.5281/\allowbreak zenodo.\allowbreak 24954626` & Exact $`PU(3)`$ synthesis, CKBB surgery, and covers & Ch. 13-14 

*Constructive $`D_4`$ Lattice Gauge Certification with Chiral Mirrors*  & `10.5281/\allowbreak zenodo.\allowbreak 24954632` & Full $`N`$-point $`D_4`$ OS RP, pure-interval $`\mathrm{SU}(3)`$, and SMG & Ch. 18, 21-22 

*Spectral Radius Collapse Driving Bound-State Excision on $`\{3,4,3,4^*`$}  & `10.5281/\allowbreak zenodo.\allowbreak 24954636` & Degree 2-6 spectral exclusion and pole excision & Ch. 5, 7-8 

*Falsifiability Boundaries of Discrete Spacetime Models*  & `10.5281/\allowbreak zenodo.\allowbreak 24954642` & Bisognano-Wichmann scaling, $`\Delta_4^{(2h)}`$ EPRL, Page/Petz, echoes & Ch. 25-29 

*Constructive $`E_8`$ Transformer Quantization Alongside $`\Phi_{729}`$ Cyclotomic Lattice Security*  & `10.5281/\allowbreak zenodo.\allowbreak 24954646` & Multi-layer $`E_8`$ NEON codecs and $`\Phi_{729}`$ Module-LWE & Ch. 15 

\end{longtable}
}

### Formal Proof Scope by Part

Every formal theorem cited in this monograph compiles on Lean 4.35.0 against Mathlib4 with zero `sorry`, zero custom axioms beyond Lean's standard three (propositional extensionality, quotient soundness, and classical choice), zero unverified native-decision escapes, zero opaque or unsafe escapes, and zero quarantined legacy imports . An automated dependency manifest partitions the formal library into six ordered epistemic layers (base definitions, generated witnesses, bare substrate, computational laboratory, effective bridges, and frontier boundaries) with zero cycles, while a cryptographic comparator hashes every transitive kernel definition body alongside each public theorem signature. Rather than listing mutable source filenames that evolve over repository releases, Table (referenced section) indexes the permanent formal scope covered in each part of this book.

{
\setlength{\tabcolsep}{4.0pt}

\begin{longtable}{@{}>{\raggedright\arraybackslash}p{0.17\textwidth}>{\raggedright\arraybackslash}p{0.56\textwidth}>{\raggedright\arraybackslash}p{0.21\textwidth}@{}}

*Machine-checked Lean 4.35.0 proof scope organized by monograph part and epistemic stratum .*

 

Part (Ch.) & Formalized Mathematical Scope & Epistemic Stratum 

\endfirsthead
\multicolumn{3}{@{}l}{\itshape Table \thetable\ (continued)} 

Part (Ch.) & Formalized Mathematical Scope & Epistemic Stratum 

\endhead

\multicolumn{3}{r@{}}{\itshape Continued on next page} 

\endfoot

\endlastfoot
Part I (Ch. 1-2) & Signed ternary tones, neutral quiescent fixed point $`|V_1\rangle`$, base vocabulary invariants, and independent countermodels & Base substrate 

Part II (Ch. 3-5) & 24-cell $`W(F_4)`$ spherical $`5`$-design isotropy, exact $`\mathbb{Z}[\sqrt{5}]`$ Coxeter uniqueness of $`\{3,4,3,4\}`$, bipartite parity selection, $`O^+(4,1;\mathbb{Z}[\sqrt{2}])`$ transport, Steinberg shell recurrence, depth-$`7`$ spectral brackets, degree $`2`$-$`6`$ algebraic exclusion, and closed ideal $`4`$-manifold covers & Bare substrate 

Part III (Ch. 6-8) & Localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$, all-time unitarity and $`\mathcal{T}/\mathcal{CP}/\mathcal{CPT}`$ reversal of the $`8`$-layer beat, $`k^* = 4`$ chirality threshold, all-$`k`$ finite-support compacton no-go, $`\ell^2`$ bound states, and bare-$`U`$ spin-$`1`$ and spinor obstructions & Bare substrate 

Part IV (Ch. 9-11) & Discrete Tomonaga-Schwinger foliation invariance, strict $`1`$-hop light cones, partial-trace no-signaling, Born $`q = 2`$ fine-graining rigidity with explicit equivariant countermodels, strong-subadditivity quantum laminarity, model-theoretic qualia independence, and reversible agency & Bare substrate and postulates 

Part V (Ch. 12-15) & Reversible Turing universality, hyperbolic interaction nets and Cartier-Foata routing, exact $`PU(3)`$ cyclotomic qutrit synthesis, $`[[24,1,8]]_3`$ holographic codes, compact 4D hyperbolic qLDPC covers and $`\mathbb{F}_3`$ rank-nullity bounds, $`D_4`$/$`E_8`$ Voronoi quantization, and $`\Phi_{729}`$ cyclotomic security & Scoped compute extensions 

Part VI (Ch. 16-17) & All-order Euclidean $`W(F_4)`$ invariant collapse, two-loop Ward telescoping, fixed-clock $`O_h \times \mathbb{Z}_t`$ obstruction, exact $`12`$-frame orthogonal tensor horizon bounds, palindromic BCH cancellation, asynchronous light cones, and non-amenable hyperbolic thermodynamics & Effective bridge and open walls 

Part VII (Ch. 18-20) & All-$`\beta`$ $`N`$-point $`D_4`$ Osterwalder-Schrader reflection positivity, pure-interval $`\mathrm{SU}(2)`$/$`\mathrm{SU}(3)`$ Dobrushin mass gaps, linearized Balaban saddle-point RG contraction, finite-subgroup freezing, discrete electromagnetism and Hall quantization, and five algebraic QFT pillars & Effective bridge and open walls 

Part VIII (Ch. 21-23) & $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times \mathrm{U}(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ anomaly cancellation, three-generation counting, 4D overlap and domain-wall chiral mirrors, symmetric mass generation bounds, and modular flavor and strong-CP constraints & Effective bridge and open walls 

Part IX (Ch. 24-26) & Curved-overlap induced gravity signs, simplicial Regge backreaction, algebraic Jacobson thermodynamics, modular locality scaling, multi-hinge Lorentzian EPRL spin foams, and dynamical Page/Petz recovery & Effective bridge and open walls 

Part X (Ch. 27-29) & Warped RS1/Goldberger-Wise $`k_{\mathrm{EW}}=19`$ closure, post-LZ dark matter bounds, unimodular cosmological constant, Kerr horizon echoes, empirical CMB/GW/neural audits, and identifiability ceilings & Effective bridge and empirical walls 

Parts XI-XII (Ch. 30-33) & Cross-sector closure aggregation, multiscale hierarchy locks, acyclic layer enforcement, and adversarial mutation auditing & Cross-domain closure 

\end{longtable}
}

### Experimental Falsification Index

Forty falsifiable protocols span ten empirical arenas, each classified into one of four epistemic tiers so a refutation always targets the exact claim it tests . Tier **P1** ($`3`$ protocols) tests zero-parameter structural symmetry or shared universal unitarity (`EXP-07` conditional on $`\mathcal{CPT}`$ surviving the gauge lift, plus shared unitary baselines `EXP-21` and `EXP-22`). Tier **P2** ($`19`$ protocols) tests conditional effective field theories, 4D Euclidean $`W(F_4)`$ bridges, or locked parameter branches whose refutation eliminates the named extension without touching the bare honeycomb. Tier **P3** ($`12`$ protocols) covers immediate benchtop optical, superconducting, trapped-ion, acoustic, and GPU hardware benchmarks. Tier **P4** ($`6`$ protocols) tests phenomenological operational proxies for experience, unity cuts, valence asymmetry, and hierarchical hyperbolic memory. Table (referenced section) catalogs all forty protocols, and Table (referenced section) records the seven already-completed negative controls and retired branches permanently locked in the verifier suites.

{
\setlength{\tabcolsep}{3.0pt}

\begin{longtable}{@{}>{\raggedright\arraybackslash}p{0.10\textwidth}>{\arraybackslash}p{0.055\textwidth}>{\raggedright\arraybackslash}p{0.425\textwidth}>{\raggedright\arraybackslash}p{0.255\textwidth}>{\raggedright\arraybackslash}p{0.085\textwidth}@{}}

*Complete forty-protocol experimental falsification index (`EXP-01*
 through \code{EXP-40`) grouped across ten empirical domains .}
 

ID & Tier & Protocol and Primary Observable & Facility and Timeline & Ch. 

\endfirsthead
\multicolumn{5}{@{}l}{\itshape Table \thetable\ (continued)} 

ID & Tier & Protocol and Primary Observable & Facility and Timeline & Ch. 

\endhead

\multicolumn{5}{r@{}}{\itshape Continued on next page} 

\endfoot

\endlastfoot
`EXP-01` & P2 & Primordial CMB log-oscillations ($`\omega_{1\mathrm{D}}=3.564`$, $`\omega_{\mathrm{vol}}=6.487`$, $`\omega_{\log}=2.162`$) & CMB-S4, LiteBIRD, Euclid (2026-2033) & Ch. 28 

`EXP-02` & P2 & NEC-preserving warped-scalar dark energy ($`w(z)\ge -1`$, $`\eta=1.00`$, $`S_8\approx 0.82`$) & DESI DR3, Euclid, Rubin/Roman (2026-2030) & Ch. 28 

`EXP-03` & P2 & Horosphere-plateau inflation ($`n_s = 0.9667`$, $`r = 0.00316`$) & Simons Obs., BICEP, LiteBIRD (2026-2032+) & Ch. 28 

`EXP-04` & P2 & Cosmic birefringence and quantized $`\mathbb{Z}_{18}`$ ALP rotation ($`E/N=8/3`$) & Simons Obs. calibrator, LiteBIRD (2026-2032+) & Ch. 28 

`EXP-05` & P2 & Unquotiented horosphere isotropy (zero matched CMB circles $`\alpha \ge 5^\circ`$) & Planck PR4, ACT DR6, SPT-3G, CMB-S4 (2026-2030) & Ch. 28 

`EXP-06` & P2 & Zero $`O(p^3)`$ and $`O(p^4)`$ vacuum dispersion conditional on 4D $`W(F_4)`$ restoration & LHAASO, Fermi-LAT, CTAO (2026-2035) & Ch. 16 

`EXP-07` & P1 & Exact zero vacuum photon birefringence ($`\eta_{\mathrm{biref}}=0`$, $`\mathcal{CPT}`$ survival) & IXPE, COSI, POLAR-2 (2026-2030+) & Ch. 6, 16 

`EXP-08` & P2 & Intact GZK cutoff and species-universal $`c`$ ($`|c_e-c_\gamma|/c < 10^{-18}`$, 4D $`W(F_4)`$) & Pierre Auger Prime, TA$`\times 4`$, LHAASO (2026-2032) & Ch. 16 

`EXP-09` & P2 & Kerr horizon-echo delay $`\Delta t_{\mathrm{echo}}(a_*)`$, pure TT modes, and LISA mHz throat & LVK O5, LISA, ET/CE (2027-2035+) & Ch. 24, 28 

`EXP-10` & P2 & Horizon photon-ring Kerr compatibility ($`O((\ell_P/r_s)^2)`$ null check) & EHT, ngEHT, BHEX (2026-2035) & Ch. 24, 28 

`EXP-11` & P2 & Inverse-square gravity ($`|\alpha_{\mathrm{5th}}|<10^{-4}`$ for $`\lambda_{\mathrm{range}}\ge 1 \mu\mathrm{m}`$) & E\"ot-Wash, HUST, microspheres (2026-2030) & Ch. 27-28 

`EXP-12` & P2 & $`\mathrm{Spin}(10)\to`$ Pati-Salam proton decay $`p\to e^+\pi^0`$ ($\tau_p \sim 9.3\times 10^{34} $yr) & Hyper-K, DUNE, JUNO, MoEDAL (2026-2040) & Ch. 21 

`EXP-13` & P2 & Warped radion and Bessel-$`J_1`$ KK graviton tower (sole perturbative $`k_{\mathrm{EW}}=19`$ shell) & HL-LHC, FCC-hh (2029-2040s) & Ch. 27 

`EXP-14` & P2 & Neutron EDM separating $`\mathbb{Z}_{18}`$ QCD axion from radiative Nelson-Barr floors & n2EDM (PSI), LANL, SNS-nEDM (2026-2033) & Ch. 23, 27 

`EXP-15` & P2 & First-row CKM unitarity ($`<10^{-4}`$) and rare meson FCNC decoupling ($M_V>5 $TeV) & Belle II, LHCb Upgrade, NA62/KOTO (2026-2035) & Ch. 23 

`EXP-16` & P2 & Modular $`A_4`$/$`S_4`$ Type-I seesaw ($`\sin^2\theta_{12}<1/3`$, NO/IO $`|m_{\beta\beta}|`$) & JUNO, DUNE, LEGEND-1000, nEXO (2026-2036) & Ch. 23 

`EXP-17` & P2 & $`\mathbb{Z}_{18}`$-protected QCD axion haloscope search ($`m_a \approx 5.7 \mu\mathrm{eV}`$, $1.38 $GHz) & ADMX, MADMAX, DMRadio (2026-2033) & Ch. 23, 27 

`EXP-18` & P2 & IR-brane dark multiplet ($`k_{\mathrm{EW}}=19`$ radion $1{,}430 $GeV or Higgs portal $`\lambda_H<0.0755`$) & LZ, XENONnT, XLZD/DARWIN, CTAO (2026-2036) & Ch. 27 

`EXP-19` & P2 & Sub-GeV $120 $MeV $`\mathbb{Z}_3`$ SIMP ($`3\to 2`$ dark photon, $`\sigma/m`$, $`\Delta N_{\mathrm{eff}}`$) & Belle II, LDMX, CMB-S4 (2026-2032) & Ch. 27 

`EXP-20` & P2 & Inelastic $`U(1)_{B-L}`$ $`Z'`$ displaced vertices ($\delta m > 385.8 $keV SHM, $M_{Z'}=480 $GeV) & LHC Run 3, HL-LHC, FASER2, MATHUSLA (2026-2035) & Ch. 27 

`EXP-21` & P1 & Strict unitarity ($`\lambda_{\mathrm{CSL}}=0`$) vs.\ GRW/D\'iosi-Penrose nanosphere fringes & Vienna/UCL/ETH traps, MAQRO (2026-2030s) & Ch. 9 

`EXP-22` & P1 & Underground spontaneous X-ray and cryogenic force-noise null floor ($`\lambda_{\mathrm{CSL}}=0`$) & LEGEND-200, VIP-3, cantilevers (2026-2030) & Ch. 9 

`EXP-23` & P3 & Bell-Eberhard confined waveguide vs.\ unconfined walk ($`\eta > 2/3`$, $`S\to 2\sqrt{2}`$) & Integrated photonic walk chip (6-12 mo) & Ch. 9, 29 

`EXP-24` & P3 & Multi-particle HOM bunching and Sorkin $`q=2`$ fine-graining ($`|\kappa_{\mathrm{Sorkin}}|<10^{-4}`$) & 3-/6-port quantum optics bench (6-12 mo) & Ch. 10, 29 

`EXP-25` & P3 & Cloud QPU execution of $`[[12,1,4]]_3`$/$`[[24,1,8]]_3`$ $`W(F_4)`$ codes and Petz recovery & Quantinuum H2, IonQ Forte-1 (1-3 mo) & Ch. 14, 29 

`EXP-26` & P3 & Palindromic $`\mathcal{T}U\mathcal{T}=U^{-1}`$ Loschmidt echo on native qutrit hardware & Superconducting / $`^{137}\mathrm{Ba}^+`$ qutrits (2-4 mo) & Ch. 6, 29 

`EXP-27` & P3 & Hyperbolic circuit-QED resonator lattice ($`65.1\times`$ causal-echo suppression) & RF PCB / cryogenic cQED array (4-12 mo) & Ch. 17, 29 

`EXP-28` & P3 & 4D $`\{3,3,4,3\}`$ ternary 2-form thermal memory and compact qLDPC decoding & Classical emulator / neutral atoms (2026-2028+) & Ch. 14, 29 

`EXP-29` & P3 & Synthetic-dimension $`D_4`$ photonic crystal ($`502\times`$ $`O(a^4)`$ isotropy gain vs.\ $`\mathbb{Z}^4`$) & Direct-written silica waveguide chip (6-12 mo) & Ch. 3, 29 

`EXP-30` & P3 & Chiral $`D_4^*`$ Ginsparg-Wilson and domain-wall walk ($`\exp(-\alpha L_s)`$ residual) & Cold-atom / ring-resonator slab (9-18 mo) & Ch. 22, 29 

`EXP-31` & P3 & Tabletop $`D_3`$ acoustic/optical Regge-deficit lensing ($`0.14\%`$ vs.\ $`6.3\%`$ $`\mathbb{Z}^3`$) & 3D-printed metamaterial truss (3-6 mo) & Ch. 24, 29 

`EXP-32` & P3 & 4D $`D_4`$ vs.\ $`\mathbb{Z}^4`$ pure $`\mathrm{SU}(3)`$ glueball isotropy ($`4.51\times`$) and $`\Lambda`$-ratio ($`0.299`$) & Open-source GPU Monte Carlo (1-4 mo) & Ch. 18-19, 29 

`EXP-33` & P4 & Pre-registered $`N=84`$ source-localized TMS-EEG PCI and arousal-orthogonal valence & Academic TMS-EEG lab, gated on `EXP-34` (12-24 mo) & Ch. 29 

`EXP-34` & P4 & Archival $2 $mm bipolar intracranial stereo-EEG $`\mathcal{C}`$-odd valence audit ($`N=28`$) & DANDI, OpenNeuro, RAM/UPenn archives (2-4 mo) & Ch. 29 

`EXP-35` & P4 & Human callosotomy audit of Unified / Nested / Split $`B_{\mathrm{int}}>E_{\mathrm{ext}}`$ phases & Clinical callosotomy EEG/fMRI archives (2-5 mo) & Ch. 11, 29 

`EXP-36` & P4 & Propofol/NREM vs.\ ketamine/REM $`B_{\mathrm{int}}/E_{\mathrm{ext}}`$ literature consistency check & OpenNeuro `ds004541`, `ds005620` (3-6 mo) & Ch. 11, 29 

`EXP-37` & P4 & Closed-loop MEG/EEG+TMS compatibilist deliberation vs.\ reflex ($`I_{\mathrm{acausal}}=0`$) & Academic closed-loop TMS-MEG study (9-18 mo) & Ch. 11, 29 

`EXP-38` & P4 & $`\mathbb{H}^4`$ $`\{3,4,3,4\}`$ hierarchical tree associative memory (depth $`\ge 6`$, disclosing $`M_{640}`$ control) & PyTorch/Rust WordNet/WikiData benchmark (1-2 mo) & Ch. 12, 29 

`EXP-39` & P3 & $`D_4`$/$`E_8`$ lattice quantization vs.\ uniform $`\mathbb{Z}^d`$ and 1D NF4 in vector search & Rust/CUDA GIST-1M/BEIR benchmark (2-4 wk) & Ch. 15, 29 

`EXP-40` & P3 & Adiabatic reversible CMOS / flux-logic open-sink syndrome cooling benchmark & Adiabatic CMOS / RQFP test chip (6-12 mo) & Ch. 12, 29 

\end{longtable}
}

#### Retired Negative-Control Branches

Recording failed branches permanently blocks post-hoc goalpost moving. Table (referenced section) lists the seven negative results already completed and retired inside the deterministic verification suites .

*The seven already-completed negative controls and permanently retired branches locked inside the repository verification suites .*

\setlength{\tabcolsep}{4.0pt}

>{\raggedright\arraybackslash}p{0.28\textwidth}>{\raggedright\arraybackslash}p{0.27\textwidth}>{\raggedright\arraybackslash}X@{}}

Retired Branch or Null Audit & Quantitative Refutation or Null & Permanent Status and Surviving Alternative 

Cheeger holographic dark energy ($`w_a=+0.2467`$) & $`\Delta\chi^2 = +103.0`$ vs.\ $`\Lambda`$CDM across Planck, DESI DR2, Pantheon+, SH0ES & Permanently retired in favor of NEC-preserving warped thawing scalar (`EXP-02`) 

Minimal pure-Dirac $`U(1)_{B-L}`$ dark twin ($`\delta m = 0`$) & Excluded by $`8{,}452\times`$ against live HEPData LZ 2024 xenon recoil bounds & Permanently retired in favor of inelastic splitting $\delta m > 385.8 $keV (`EXP-20`) 

$1{,}150 $GeV bulk $`J_0`$ KK-parity dark matter & $`2.49\times`$ conflict with LHC graviton bound ($`\Omega_c h^2 = 0.7344`$ overclosure at $2.86 $TeV) & Permanently retired in favor of IR-brane dark multiplet (`EXP-18`) 

Low-height discrete $`\mathbb{Z}[2\cos(2\pi/9)][1/6]`$ Yukawas & Excluded at $`9.19\sigma`$ ($`\chi^2 = 95.4`$ across 10 quark/CKM observables, BIC fail) & Permanently retired in favor of continuous Nelson-Barr EFT textures (`EXP-15`) 

Planck PR3 primordial log-oscillation baselines & Joint TT+TE+EE Knox GLS nulls ($`p = 0.850`$, $`0.892`$, $`0.802`$, 200 QMC mocks) & Locked null baseline awaiting $`2.48\times`$ tighter CMB-S4 reach (`EXP-01`) 

Unprotected light $`k_{\mathrm{EW}}=20`$ radion and $1{,}800 $GeV throat & Excluded $`58.6\times`$-$`62.1\times`$ by LZ 2024 and $`\chi^2_{ST}=13.98`$-$`48.94`$ under spin-1 $`(S,T)`$ & Permanently retired leaving discrete $`k_{\mathrm{EW}}=19`$ ($m_{\mathrm{rad}}=1{,}430 $GeV) as sole perturbative shell 

Public scalp EEG frontal alpha asymmetry (FAA) & Null in OpenNeuro `ds002721` ($`p=0.779`$) and `ds003751` ($`p>0.54`$), $`0/6`$ anesthesia & Explained by $`20.8\times`$ folded-sulcus attenuation ($`N\approx 11{,}711`$ scalp vs.\ $`N=28`$ sEEG, `EXP-34`)

---

## Technical Reference

This appendix condenses the complete mathematical specification, foundational rulings, verified post-audit bounds, proved obstructions, and open walls of Vibe Theory into one self-contained reference card . Human researchers and automated reasoning tools can verify or audit every base definition directly from the formulas below without consulting earlier chapters.

### Geometric and Group Specification

The spatial arena is the fixed, infinite four-dimensional paracompact hyperbolic honeycomb $`\{3,4,3,4\}`$ . Identical regular self-dual 24-cell blocks $`\{3,4,3\}`$ (called *docks*, never points) meet four around every triangular ridge, sending every vertex to the ideal boundary where its link forms the flat three-dimensional cubic horosphere $`\{4,3,4\}`$ (the *husk*). Among all regular integer symbols $`\{p,q,r,s\} \in \mathbb{N}_{\ge 3}^4`$, exact $`\mathbb{Z}[\sqrt{5}]`$ Coxeter minor classification ($`D_5 = -32`$) uniquely selects $`\{3,4,3,4\}`$ as the sole finite-cell honeycomb with flat three-dimensional horospheres, and unfrustrated bipartite cell-crossing parity uniquely selects $`p = 4`$ among all finite-covolume $`\{3,4,3,p\}`$ families.

**Single-dock root geometry.** 
Each dock carries $`24`$ octahedral doorways (*slots*) indexed by the integer $`D_4`$ root system of squared norm $`2`$, consisting of all coordinate permutations of $`(\pm 1, \pm 1, 0, 0)`$ . Relative to any fixed slot $`\mathbf{r}`$, inner products $`\mathbf{r} \cdot \mathbf{r}' \in \{+2, +1, 0, -1, -2\}`$ divide the $`24`$ slots into five angular shells of sizes $`1 + 8 + 6 + 8 + 1`$ ($`0^\circ, 60^\circ, 90^\circ, 120^\circ, 180^\circ`$). Antipodal pairs $`(+\mathbf{r}, -\mathbf{r})`$ form $`12`$ straight corridors (*lines*), while complementary coordinate-plane pairs partition the $`24`$ slots into $`3`$ disjoint orthogonal inscribed 16-cell *banks*:

$

B_0 = \{01, 23\},
 
B_1 = \{02, 13\},
 
B_2 = \{03, 12\}.

$

Adjoining the Walsh-Hadamard reflection $`H_4`$ across $`(-1,1,1,1)/2`$ to the hypercubic Weyl group $`W(B_4)`$ (order $`384`$) generates the full dock symmetry group $`W(F_4)`$ of order $`1{,}152`$ and its proper rotation subgroup $`W(F_4)^+`$ of order $`576`$. Because the root set forms a four-dimensional spherical $`5`$-design,

$

\sum_{\mathbf{r} \in \Phi(D_4)} r_a r_b r_c r_d
= 4\bigl(\delta_{ab}\delta_{cd} + \delta_{ac}\delta_{bd} + \delta_{ad}\delta_{bc}\bigr),

$

every $`W(F_4)`$-invariant quartic polynomial collapses to $`\Vert k\Vert ^4`$, canceling leading $`O(a^2)`$ rotational distortion down to $`O(a^4)`$ with first anisotropic invariant $`I_6(k)`$ at degree six .

**Exact hyperboloid transport.** 
On the Minkowski hyperboloid paired by the doubled Coxeter Gram matrix $`2B`$ (determinant $`-2`$, leading minors $`2, 3, 2, 1`$), the base dock center $`c_0`$, ideal cusp $`v`$, central inversion $`Z`$, facet reflections $`F_a`$, and geodesic facet transports $`k_a \in O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ are given explicitly by

$
\begin{aligned}

c_0 &= (2, 4, 3\sqrt{2}, 2\sqrt{2}, 1)^\top,
&
v &= (0, 1, \sqrt{2}, \sqrt{2}, 1)^\top, 

Z &= 2 c_0 e_4^\top - I_5,
&
F_a &= I_5 - n_a\bigl((2B)n_a\bigr)^\top,
 
k_a = F_a Z.

\end{aligned}
$

These integer-quadratic transport matrices satisfy exact algebraic identities with zero floating-point rounding at arbitrary depth:

$

\det(k_a) = -1,
 
k_a k_{\mathrm{opp}(a)} = I_5,
 
\bigl(k_a k_{\mathrm{opp}(b)}\bigr)^2 = I_5 \;\; (\mathbf{r}_a \cdot \mathbf{r}_b = 1),
 
\cosh d_{\mathbb{H}^4}(k_a c_0, c_0) = 3.

$

**Exponential shell expansion and horosphere scaling.** 
The dual $`1`$-skeleton of $`\{3,4,3,4\}`$ is the $`24`$-regular Cayley graph of the right-angled Coxeter group $`W(\Gamma_{24})`$ ($`96`$ commuting pairs, clique $`f`$-vector $`(1, 24, 96, 96, 0)`$, zero $`4`$-cliques) . Cartier-Foata transfer yields the exact rational generating function and Steinberg recurrence:

$

W_{\Gamma_{24}}(t) = \frac{(1 + t)^3}{1 - 21t + 51t^2 - 23t^3},
 
N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}.

$

Exact spherical shell counts for radii $`0`$ through $`4`$ are $`1, 24, 456, 8{,}376`$, and $`153{,}192`$, while outward cusp shells behind one husk dock count $`1, 18, 330, 6{,}034`$, and $`110{,}298`$ (strictly at least $`18^D`$). The growth, Cheeger, and horospheric scaling constants are

$

\lambda_{3434} \in (18.2787, 18.2788),
 
\frac{|\partial B_R|}{|B_R|} > \frac{17}{18},
 
12.55 < h_{\mathrm{edge}} \le 18,
 
\lambda_{\mathrm{horo}} = 3 + 2\sqrt{2} \approx 5.828427,

$

with logarithmic radial step $`\eta_0 = \ln \lambda_{\mathrm{horo}} \approx 1.762747`$.

### Cyclotomic Arithmetic and Eight-Layer Beat

Every bare-automaton amplitude lives in the localized cyclotomic ring $`\mathbb{Z}[\zeta_9][1/6]`$, constructed by adjoining $`1/6`$ to $`\mathbb{Z}[x]/(x^6 + x^3 + 1)`$. Each element is represented uniquely by six arbitrary-precision integers over one positive denominator $`2^a 3^b`$ with zero floating-point drift, zero $`\pi`$, zero $`e`$, and zero pseudo-random numbers . Its roots and conjugation obey

$

\zeta_9^6 + \zeta_9^3 + 1 = 0,
 
\omega = \zeta_9^3,
 
\zeta_6 = 1 + \omega,
 
\zeta_{18} = -\zeta_9^5,
 
\overline{\zeta_9^k} = \zeta_9^{-k}.

$

Because the rational prime $`2`$ stays completely inert in $`\mathbb{Z}[\zeta_9]`$, no element of $`\mathbb{Q}(\zeta_9)`$ has squared modulus $`1/2`$, ruling out binary Hadamard half-weights natively. By contrast, prime $`3`$ ramifies totally as $`(3) = (1 - \zeta_9)^6`$, giving $`|(\omega - \omega^2)/3|^2 = 1/3`$ inside $`\mathbb{Z}[\zeta_9][1/6]`$ and closing the $`648`$-element qutrit Clifford group $`\Sigma(648) \subset \mathrm{SU}(3)`$.

Each slot holds a signed ternary tone $`\tau \in \{-1, 0, +1\}`$ paired when occupied with a conserved local role tag ($`2`$ roles in the minimal base Fock space, embedded isometrically into the full $`9`$-role scattering register $`\mathbb{Z}_3^2`$). The empty configuration is the neutral quiescent fixed point $`|V_1\rangle`$ obeying $`U|V_1\rangle = |V_1\rangle`$. Signed electric charge $`Q = N_+ - N_-`$ and unsigned activity $`N_{\mathrm{occ}} = N_+ + N_-`$ separate the quiescent singleton $`0_D = \{|V_1\rangle\}`$ strictly from the charge-neutral sector $`0_V = \{Q = 0\}`$.

**Six generating unitary gates.** 
Six exact $`\mathbb{Z}[\zeta_9][1/6]`$-unitary operators assemble one global beat :

- **Scale-4 chiral phase $`\Phi_{\mathrm{odd}}`$:** On docks with occupation $`k \ge 4`$, sums chiral orbit signs under $`W(F_4) \times \mathbb{Z}_2^{\mathcal{C}}`$ across unordered $`4`$-tuples of slot-tone pairs, acting diagonally by

$

\Phi_{\mathrm{odd}}|c\rangle \;=\; \zeta_6^{\sum_d \sigma(d)\chi_{\mathrm{odd}}(d)}|c\rangle,

$

where $`\sigma(d) = \det(\mathrm{frame}(d))`$, vanishing identically for $`k \le 3`$.
- **Deterministic antipodal half-coin $`C_{1/2}`$:** On singly occupied lines, splits antipodal slots via

$

C_{1/2} = \frac{1}{2}\begin{pmatrix} 2 + \omega & -\omega 
 -\omega & 2 + \omega \end{pmatrix},
 
C = C_{1/2}^2 = \frac{1}{2}\begin{pmatrix} 1 + \omega & 1 - \omega 
 1 - \omega & 1 + \omega \end{pmatrix},

$

giving keep/flip weights $`(3/4, 1/4)`$ for $`C_{1/2}`$ and $`(1/4, 3/4)`$ for $`C`$, while applying $`\det C_{1/2} = \zeta_6`$ on doubly occupied lines.
- **Opposite-sign bounce $`K`$:** On every opposite-tone full line ($`\tau_a \neq \tau_b`$), swaps antipodal slots carrying roles and multiplies by $`(-1)^{m_{\mathrm{opp}}}`$, obeying $`K^\dagger = K`$ and $`K^2 = I`$.
- **Isotropic 12-line pair mixer $`M_{\mathrm{pair}}(\zeta_{18})`$:** On docks holding solely one identical-tone, identical-role full-line pair, scatters across all $`12`$ lines by

$

M_{\mathrm{pair}}(\zeta_{18}) \;=\; I_{12} + \frac{\zeta_{18} - 1}{12}  J_{12},

$

acting as the identity on all other dock occupations.
- **Like-sign role meeting $`M_{\mathrm{meet}}`$:** On like-sign full lines ($`\tau_a = \tau_b`$), imparts phase $`\omega`$ on equal-role pairs and mixes distinct-role pairs by

$

M_{\mathrm{meet}}^{\mathrm{diff}} = \frac{1}{2}\begin{pmatrix} 1 + \omega & \omega - 1 
 \omega - 1 & 1 + \omega \end{pmatrix},
 
\bigl(M_{\mathrm{meet}}^{\mathrm{diff}}\bigr)^3 = +I_2.

$

- **Exact hyperbolic stream $`S`$:** Bijectively shifts each occupied slot across its shared octahedral facet without rotating its index:

$

S(d, s) = \bigl(\mathrm{step}(d, s),  s\bigr),
 
\mathrm{frame}\bigl(\mathrm{step}(d, s)\bigr) = \mathrm{frame}(d) k_s,
 
S R S = R.

$

**Palindromic composition and exact symmetries.** 
Reading from inner layer to outer stream, one reversible beat is

$

U = S \circ \Phi_{\mathrm{odd}} \circ C_{1/2} \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ C_{1/2} \circ \Phi_{\mathrm{odd}}.

$

The three Scale-2 gates ($`K`$, $`M_{\mathrm{pair}}`$, and $`M_{\mathrm{meet}}`$) commute pairwise. With antiunitary motion reversal $`\mathcal{T} = \mathcal{K}_{\mathrm{conj}} \circ S \circ R`$ ($`\mathcal{T}^2 = I`$), the beat satisfies exact all-time unitarity, memoryless time reversal, discrete symmetry locks, and full order-$`576`$ proper-rotation covariance:

$

(U^\dagger)^t U^t = I,
 
\mathcal{T} U \mathcal{T} = U^{-1},
 
\mathcal{CP}  U  (\mathcal{CP})^{-1} = U,
 
(\mathcal{CPT})  U  (\mathcal{CPT})^{-1} = U^{-1},
 
g U g^{-1} = U \;\; (g \in W(F_4)^+).

$

Every beat also conserves electric charge $`Q`$, total occupation $`N_{\mathrm{occ}}`$, and all $`18`$ per-$`(\text{tone}, \text{role})`$ species counts, while breaking individual $`\mathcal{C}`$ and $`\mathcal{P}`$ sharply at occupation threshold $`k^* = 4`$.

### Foundational Rulings and Scope Boundaries

Eight permanent rulings fix what the framework asserts and prevent conflation of starting premises with derived mathematics (Table (referenced section)). Every claim is further separated into four non-overlapping epistemic strata: *bare-rule theorems* proved unconditionally on $`\{3,4,3,4\}`$ and unmodified $`U`$, *scoped extensions* declaring explicit added gauge links, error-correcting codes, reversible controllers, or lattice actions, *effective field theories and open walls* cataloging continuum checks, negative controls, and unresolved limits, and *independent starting postulates*. All mathematics, simulators, Rust engines, and Lean 4.35.0 proofs stand completely on their own without requiring the experience-first postulate .

*The eight foundational rulings governing Vibe Theory across all thirty-three chapters .*

\setlength{\tabcolsep}{4.0pt}

c>{\raggedright\arraybackslash}p{3.45cm}>{\raggedright\arraybackslash}X@{}}

\# & Foundational Ruling & Operational Specification 

1 & Husk vs.\ bulk & Flat 3D horosphere $`\{4,3,4\}`$ ($`D=0`$) is physical readout, curved 4D $`\{3,4,3,4\}`$ interior is experience 

2 & One present & One global state with zero stored past archive, invariant across causal slices under $`U^{-1}`$ 

3 & Blocks, never points & Every unit is a regular 4D 24-cell dock with 24 octahedral doorways, never a point or 2D tile 

4 & Consciousness vs.\ intelligence & Consciousness builds systems for integrated experience, orthogonal to path-finding intelligence 

5 & Subject $`\mathcal{C}`$-odd valence & Pleasure ($`+1`$) and pain ($`-1`$) around balance ($`0`$) belong to coherent subjects, not net charge $`Q`$ 

6 & Curved honeycomb & Dynamics live on hyperbolic $`\{3,4,3,4\}`$, flat 4D $`D_4`$ $`\{3,4,3,3\}`$ is a one-beat local stand-in only 

7 & Full amplitude state & No hidden classical key selects one history, records are correlations inside $`|\psi\rangle`$ 

8 & Selfless present and Born & Global present is selfless, Born weight $`|c_k|^2`$ on decohered record branches is posited 

### Master Summary of Certified Bounds and Walls

Table (referenced section) collects headline post-audit verified benchmarks across geometry, gauge theory, error correction, lattice coding, and warped phenomenology. Table (referenced section) catalogs the principal proved no-go theorems that constrain any future extension.

*Headline post-audit verified quantitative bounds across the companion Lean 4.35.0, Rust, and TypeScript suites .*

\setlength{\tabcolsep}{4.0pt}

>{\raggedright\arraybackslash}p{3.15cm}>{\raggedright\arraybackslash}p{4.75cm}>{\raggedright\arraybackslash}X@{}}

Domain & Verified Post-Audit Bound & Certification Scope and Anchor 

Spectral radius $`\rho(\{3,4,3,4\})`$ & $`\rho \in [11.443032033, 11.443099175]`$, $`\lambda_{\mathrm{gap}} \in (0.523204, 0.523207)`$ & Depth-7 Nagnibeda-Schur + Markov witness, universal degree $`2`$-$`6`$ exclusion  

4D $`D_4`$ Yang-Mills & OS RP $`\forall\beta \in \mathbb{R}`$ ($`0`$ straddling), pure-interval $`\mathrm{SU}(2)\;\beta_D \le 0.325`$, $`\mathrm{SU}(3)\;\beta_D \le 0.607`$ & Zero-truncation $`B_{17}(U)+S_{13}(R)`$ interval Cholesky + 2-step $`A_{\mathrm{bg}}=0`$ Balaban Schur  

Warped RS1/GW shell & Sole surviving discrete shell $`k_{\mathrm{EW}}=19`$: $\Lambda_{\mathrm{IR}}=6{,}935.5 $GeV, $m_{\mathrm{rad}}=1{,}430 $GeV & Spin-1 PDG $`\chi^2_{ST}=1.93`$, $`\Delta_{\mathrm{BG}}=396.7`$ ($`0.25\%`$ tuning), SHM $\delta m_{\mathrm{crit}}=385.8 $keV  

Holographic and 4D qLDPC & $`[[24,1,8]]_3`$ ($`536{,}155`$ erasures), $`d^{(0)}(B_1)=40`$, $`152 \le d^{(0)}(B_2) \le 176`$, $`M_{\mathrm{Davis}}`$ $`[[720{,}176,6]]_3`$ & $`5`$-uniform $`W(F_4)`$ HaPPY ($`r_\infty \approx 4.65\%`$), $`[[11,1,5]]_3`$ $`42.26\%`$, zero-cusp 120-cell covers  

$`E_8`$ and $`\Phi_{729}`$ codecs & $`D_4`$ $`-8.08\%`$, $`E_8`$ $`-13.98\%`$ MSE, $`1.84\times`$ fair 2-bit $`E_8`$ vs.\ 4-bit NF4 LUT decode, $`\Phi_{729}`$ $`k=3`$ L3/L5 & NEON $`14{,}873.4`$ vs.\ $`8{,}073.7 \mathrm{M wt/s}`$ (streaming $`1.92\times`$ slower), $`\omega_3`$-twisted NTT, $`\ge 1/3`$ QRAM MitM  

*Master summary of proved structural no-go theorems and excluded pathways .*

\setlength{\tabcolsep}{4.0pt}

>{\raggedright\arraybackslash}p{3.40cm}>{\raggedright\arraybackslash}X@{}}

Proved Obstruction & Exact Mathematical Mechanism and Consequence 

Closed-box `NoContraction` & Bijective dynamics forbid finite-volume self-reset, requiring open $`\ge 18^D`$ scratch-wake export 

All-$`k`$ compacton no-go & Frontier convexity ($`|\mathrm{In}| \le 3`$) forces $`P_{\mathrm{out}} \ge 1/4`$, excluding all finite-support compactons  

Bare-$`U`$ spin-1 and spinor locks & $`\mathbb{Z}_2^{216}`$ line-parity lock, 11D $`M_{\mathrm{pair}}`$ decoupling, and $`\det(-I_{3^k})=-1`$ block bare gauge/spinors  

Zero-axiom Born impossibility & Explicit equivariant countermodels ($`L^1, L^4`$, counting, $`\mu_{\mathrm{sq}}`$) show unitary dynamics need an axiom  

Fixed-clock Lorentz crisis & $`O_h \times \mathbb{Z}_t`$ split-step beats induce 1-loop $`|\Delta c(\alpha)| = 1.20 \times 10^{-3}`$ ($`1.20 \times 10^{12}\times`$ Crab)  

Uniform bulk autonomy wall & Non-amenable skin $`|\partial B_R|/|B_R| > 17/18`$ forbids uniform bulk balls from $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$  

Agency signaling wall & State-dependent nonlinear branch-steering violates no-signaling at trace distance $`\frac{1}{2}\Vert \rho_1 - \rho_2\Vert _1 = 1/2`$  

Curved-overlap and QLM signs & Minimal-Higgs overlap gives $`G_{\mathrm{ind}} \le 0`$ ($`N_{\mathrm{eff}}<0`$), $`\mathrm{SO}(5)`$/$`\mathrm{SU}(6)`$ QLM break stoquasticity  

Subgroup freezing and Yukawas & Finite subgroups freeze ($`\beta_f = O(1/\Delta_G)`$, $`\Sigma(648)`$ at $`2.29`$), discrete $`\mathbb{Z}[2\cos(2\pi/9)]`$ fails at $`9.19\sigma`$  

**Six irreducible open physics and substrate walls.** 
Six open walls separate the certified results above from a complete derivation of continuum physics and persistent self-organization:

- **Continuum Yang-Mills mass gap:** Closing the non-perturbative crossover windows $`\mathrm{SU}(2)\; [0.325, 18.5625]`$ and $`\mathrm{SU}(3)\; [0.607, 49.500]`$ unconditionally as $`a \to 0^+`$ .
- **Quenched foliation-free Lorentz protection:** Replacing fixed-clock $`O_h \times \mathbb{Z}_t`$ stepping with a single quenched microscopic rule maintaining $`< 8.33 \times 10^{-13}`$ frame balance against the strict $`10^{-15}`$ ceiling ($`< 9.08 \times 10^{-12}`$ against the Crab synchrotron ceiling) without fine-tuning .
- **Dynamical gauge links and chiral gauge theory:** Resolving the link-bearing architectural fork beyond zero-link bare $`U`$ and constructing unquenched infinite-volume $`3+1\mathrm{D}`$ chiral lattice gauge theory .
- **Nonlinear 4D quantum gravity and evaporation:** Completing curved-overlap gravity and multi-hinge $`\mathrm{SL}(2,\mathbb{C})`$ EPRL spin foams to continuum UV quantum gravity, resolving generic non-equilibrium $`81.67\%`$ nonlocal modular weights, and deriving dynamical black-hole evaporation beyond toy Page/Petz registers .
- **Zero-input Standard Model and cosmological moduli:** Deriving $`\alpha`$, $`v = 246.22 \mathrm{GeV}`$, $`m_H = 125.13 \mathrm{GeV}`$, Yukawa/neutrino moduli, and the unimodular integration constant $`\Lambda_{\mathrm{int}} \sim 10^{-122} M_{\mathrm{Pl}}^2`$ from bare geometry.
- **Kept-self dynamics and asymptotic compact qLDPC:** Realizing persistent self-maintenance, active building, and sustained $`\mathcal{C}`$-odd valence on unmodified bare $`U`$, alongside proving infinite compact 4D hyperbolic qLDPC distance scaling $`d = \Theta(n^\alpha)`$ with simultaneous dual-LDPC meta-checks .

### Reproducibility Protocol

Every mathematical proof, numerical bound, negative control, and benchmark reported in this monograph can be reproduced from the open companion repository (https://github.com/cluesurf/vibe) or its companion portal (https://clue.surf/vibe) . Rather than hardcoding mutable script paths that may shift across future software releases, the archive maintains four permanent verification tiers documented in its top-level build guide:

- **Standalone exact beat kernel:** A zero-import arbitrary-precision integer implementation of the eight-layer cyclotomic beat (referenced equation) that checks exact unitarity, $`\mathcal{T}`$ reversal, $`\mathcal{CP}/\mathcal{CPT}`$ symmetry, and $`k^* = 4`$ chirality in under a fifth of a second.
- **Deterministic verification and mutation suites:** Automated TypeScript and Rust verification suites covering every quantitative bound, negative control, and in-memory falsification mutant across Parts I through XII.
- **Machine-checked Lean 4.35.0 kernel and dependency audits:** Full Lean compilation against Mathlib4 , acyclic epistemic layer auditing, cryptographic comparator hashing of kernel definitions and public theorem signatures, and live proof-level mutation checks.
- **Containerized offline reproduction:** A self-contained Linux container specification bundling the exact Node.js, Rust, and Lean 4.35.0 toolchains with cached Mathlib4 artifacts so every tier can be re-executed identically years after publication.

---
