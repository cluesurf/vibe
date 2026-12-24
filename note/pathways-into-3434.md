# Pathways Into `{3, 4, 3, 4}`

*A complete mental map of the mathematical transformations, phase transitions, and global selection mechanisms that can push another system or geometry into the 4D honeycomb `{3, 4, 3, 4}`, together with the hard no-go walls showing which transitions are forbidden.*

> **Epistemic boundary.** This structural atlas builds directly on [why-this-closure-uniqueness-and-alternatives.md](why-this-closure-uniqueness-and-alternatives.md), [closure-selection-and-physical-pinch.md](closure-selection-and-physical-pinch.md), [pathways-formal-models-and-evolution.md](pathways-formal-models-and-evolution.md), and [why-this-closure-and-what-lies-beyond.md](why-this-closure-and-what-lies-beyond.md). Every pathway below separates **exact algebraic/geometric morphisms** (rigorous maps between mathematical structures, with curvature-switch, $`E_{10}`$/$`L_{5,2}`$ folding, Bethe-quotient, congruence-tower, octonion-calibration, Welch-floor, and five-wall proofs in [PathwaysMorphismsInto3434.lean](../code/proof/Vibe/PathwaysMorphismsInto3434.lean), [PathwaysEvolutionAndSelection.lean](../code/proof/Vibe/PathwaysEvolutionAndSelection.lean), and [PathwaysNoGoWalls.lean](../code/proof/Vibe/PathwaysNoGoWalls.lean), companion $`P^4`$ and 5D $`v_0^\perp`$ proofs in [ClosureSelectionAndPhysicalPinch.lean](../code/proof/Vibe/ClosureSelectionAndPhysicalPinch.lean) and [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean), and deterministic numerical/BigInt checks including $`\mathrm{II}_{25,1}`$ in [pathways-morphisms-into-3434.ts](../test/verify/pathways-morphisms-into-3434.ts), [pathways-evolution-and-selection.ts](../test/verify/pathways-evolution-and-selection.ts), and [pathways-no-go-walls.ts](../test/verify/pathways-no-go-walls.ts)), **heuristic physical/dynamical pictures** (variational cost, renormalization, or phase crystallization), **meta-cosmological hypotheses** (if a "before" or wider landscape existed), and **proved mathematical obstructions** (invariants that strictly forbid smooth deformation).

---

## 1. Five Doors Into `{3, 4, 3, 4}`

If $`\{3, 4, 3, 4\}`$ were not simply brute timeless bedrock, how could some *other* system, prior geometry, or pre-geometric medium ever be pushed into $`\{3, 4, 3, 4\}`$?

Across algebra, hyperbolic geometry, quantum information, and statistical physics, **the principal mathematically viable routes surveyed here into $`\{3, 4, 3, 4\}`$ fall into five distinct families**:

1. **Top-down crystallization and slicing** (starting from a larger or looser parent structure and freezing or projecting out extra degrees of freedom).
2. **Quotienting and loop-binding** (starting from a freer, loopless, or disordered graph and locking in 96 local 4-cycle commutation relations per vertex).
3. **Bottom-up lifting, curving, and unwrapping** (starting from a flatter, smaller, or periodic world and reaching the 4D bulk via scale renormalization, negative curvature, mirror doubling, or universal-cover unwrapping).
4. **Exogenous polarity bifurcation** (crossing from a 1-state unpolarized ground $`\{0\}`$ by adjoining one symmetry-breaking contrast).
5. **Global selection across a landscape** (brute-force combinatorial collapse, variational geometric-cost minimization, or Wheeler participatory fixed-point filtering).

Just as revealing are the **five hard no-go walls** (Section 7): mathematical invariants proving which systems can *never* deform smoothly into $`\{3, 4, 3, 4\}`$ without a discontinuous phase jump, a quotient, or a dimensional lift.

```mermaid
flowchart TD
    S0["Non-Dual Unity {0}
    (exogenous polarity adjunction)"]
    S1["8D Octonion Fluid 𝕆
    (heuristic associator cooling → maximal H in G₂/SO(4) → Hurwitz + curvature)"]
    S2["Higher Reflective Parents
    (5D {3,3,3,4,3}, 9D E₁₀, L₅,₂, 25D Leech)"]
    S3["24-Regular Bethe Tree C₂*²⁴
    (quotient by 96 plaquette commutators)"]
    S4["Embedded 4D Complex / Triangulation
    (heuristic Ricci + isotropy annealing)"]
    S5["Flat 3D Cubic Grid {4,3,4}
    (heuristic Swingle-MERA RG lift into H⁴)"]
    S6["Flat 4D 24-Cell Honeycomb {3,4,3,3}
    (negative curvature switch 120° → 90°)"]
    S7["10-Facet Semi-Ideal Orthant P⁴
    (16-fold Coxeter mirror doubling)"]
    S8["Cusped Quotient H⁴/Γ
    (universal cover unwrapping)"]

    T["4D Hyperbolic Honeycomb {3, 4, 3, 4}
    Unique among regular n >= 3 hyperbolic honeycombs"]

    S0 -->|"add a ≠ 0, r(a) ≠ a"| T
    S1 -->|"break G₂ → SO(4) + K < 0"| T
    S2 -->|"hyperplane slice / D₄ ⊕ A₁ fold"| T
    S3 -->|"lock (s_a s_b)² = 1"| T
    S4 -->|"minimize curvature & shear"| T
    S5 -->|"continuous RG lift (heuristic)"| T
    S6 -->|"dial K < 0 to ideal cusps"| T
    S7 -->|"2⁴ reflections at finite corner"| T
    S8 -->|"forget wraparound Γ"| T
```

---

## 2. Master Atlas of Allowed Transformations Into `{3, 4, 3, 4}`

| Starting System | Family | Exact Mathematical Transformation | What Must Be Supplied or Broken | Smooth or Discontinuous |
| :--- | :--- | :--- | :--- | :--- |
| **8D Octonion fluid $`\mathbb{O}`$ (Moufang loop)** | Top-down crystallization | Pick one maximal associative 4D quaternion subalgebra $`\mathbb{H} \subset \mathbb{O}`$ from the 8D moduli space $`G_2 / \mathrm{SO}(4)`$ (7 Fano lines once an orthonormal basis is fixed, out of 35 triples), take the Hurwitz maximal order containing $`\mathbb{Z}[1, i, j, k]`$ (24 units), then switch on negative curvature | Heuristic associator cooling ($`\lVert (xy)z - x(yz) \rVert^2 \to 0`$) plus a maximality constraint (avoiding trivial 1D $`\mathbb{R}`$ or 2D $`\mathbb{C}`$) breaks $`G_2 \to \mathrm{SO}(4)`$, followed by the separate Euclidean-to-hyperbolic step | Continuous $`G_2 \to \mathrm{SO}(4)`$ breaking, then discontinuous discretization + curvature jump |
| **5D Orthoplex $`\{3, 3, 3, 4, 3\}`$** | Top-down slicing | Two distinct embeddings: (a) on $`v_0^\perp`$ (short-root orbit), exact index-1 $`[3, 4, 3, 4] = \langle s_2, s_3, s_4, s_5, R_{r_*}\rangle`$, and (b) on $`e_5^\perp`$ (facet orbit), $`W_{24}`$ sits inside $`[3, 3, 3_4^{1,1}]`$ via length-3 words $`F_a = R_{n_+} R_{n_-} R_{n_+}`$ | Impose a codimension-1 hyperplane slice ($`\mathcal{H}^4 \subset \mathcal{H}^5`$), dropping the 5th spatial reflection axis | Exact algebraic subgroup embedding |
| **9D $`E_{10}`$ / 17D $`\mathrm{II}_{17, 1}`$ / 25D Leech $`\mathrm{II}_{25, 1}`$** | Top-down folding | Negating one $`D_4`$ factor drops $`E_{10}`$ to 5D $`D_4 \oplus \mathrm{II}_{1, 1}`$, and killing the orthogonal rank-5 complement $`D_4 \oplus A_1`$ ($`\det = +8`$) leaves rank-5 signature-`(4, 1)` $`D_4 \oplus \langle -2 \rangle`$ ($`\det = -8`$) | Project onto the fixed subspace of a `Z₂` involution killing $`D_4 \oplus A_1`$ (inside $`E_{10}`$) or $`E_8^{\oplus 2} \oplus D_4 \oplus A_1`$ (inside the isomorphic $`E_8^{\oplus 3} \oplus \mathrm{II}_{1, 1}`$ realization of $`\mathrm{II}_{25, 1}`$, since $`N_2(\Lambda_{24}) = 0`$ and $`\Lambda_{24}`$ itself carries only rescaled norm-4 $`D_4(2)^{\oplus 6}`$) | Exact primitive sublattice projection |
| **Rank-7 Two-Time $`L_{5, 2}`$ (`(5, 2)`)** | Top-down slicing | Two distinct integral slicings yielding isomorphic $`D_4 \oplus \langle -2 \rangle`$ slices: (a) direct projection orthogonal to the unimodular summand $`\mathrm{II}_{1, 1}`$ ($`\det = -1`$), or (b) sequential slicing by $`e_T`$ generating $`\langle -2 \rangle`$ plus spacelike $`v_0 \in \mathrm{II}_{1, 1}`$ (complement $`\langle -2 \rangle \oplus \langle +2 \rangle`$, $`\det = -4`$) | Break `(5, 2)` two-time symmetry by fixing both one timelike and one spacelike direction | Exact signature projection (`(5, 2) → (4, 1)`) |
| **24-Regular Bethe Tree $`C_2^{*24}`$** | Quotienting | Surjective group homomorphism $`C_2^{*24} \twoheadrightarrow W_{24}`$ modding out by the normal closure of **96 pairwise commutators** $`(s_a s_b)^2 = 1`$ ($`r_a \cdot r_b = 1`$) | Exact algebraic quotient (heuristically pictured as a combinatorial 4-cycle chemical potential $`-\mu N_\square`$ over Cayley presentations favoring closed 4-cycles without collapsing expansion) | Non-injective quotient (kills infinite free-group kernel) |
| **Embedded 4D Complex / Simplicial Triangulation** | Heuristic annealing | Discrete curvature flow + Pachner/edge-rewiring moves penalizing curvature variance, $`O(a^2)`$ anisotropy, and ideal volume per cusp | Ambient geometric embedding + free-energy functional (heuristic variational picture, convergence conjectural) | Dissipative / thermal relaxation into ground crystal |
| **Flat 3D Cubic Grid $`\{4, 3, 4\}`$** | Bottom-up holographic lift | Heuristic continuous Swingle-MERA scale renormalization builds continuous $`\mathcal{H}^4`$ from boundary entanglement (does not uniquely force discrete $`\{3, 4, 3, 4\}`$, see Section 5 on the distinct already-on-$`\{3, 4, 3, 4\}`$ radial-ball code) | A scale-covariant 3D quantum state (heuristic continuous RG lift) | Emergent dimensional lift (`3D → 4D`, heuristic) |
| **Flat 4D 24-Cell Honeycomb $`\{3, 4, 3, 3\}`$** | Bottom-up curvature switch | Keep all 24 $`D_4`$ wall directions of the 24-cell and dial negative spatial curvature $`K < 0`$ until all 24 vertices reach the Klein ball boundary $`r^2 = 1`$ (lifting to the null cone of $`\mathbb{R}^{4, 1}`$) | Switch metric signature `(4, 0) → (4, 1)` and shift the final Schläfli entry `3 → 4` (ridge valence 3 at $`120^\circ`$ to 4 commuting cells at $`90^\circ`$) | Discontinuous topological and quasi-isometry jump |
| **10-Facet Semi-Ideal Orthant $`P^4`$** | Bottom-up mirror doubling | Reflect $`P^4`$ across the 4 mutually orthogonal walls meeting at any finite vertex ($`2^4 = 16`$ copies, $`W(P^4) = W_{24} \rtimes C_2^4`$) | Complete the finite corner by $`C_2^4`$ reflection symmetry ($`16 \times \pi^2/12 = 4\pi^2/3`$), sending the chosen vertex to the cell center and the other 4 finite vertices into midpoints of boundary edges | Exact finite-index (`16×`) geometric completion |
| **Cusped Quotient $`\mathcal{H}^4 / \Gamma`$** | Bottom-up unwrapping | Lift along the universal covering projection $`\pi : \mathcal{H}^4 \to \mathcal{H}^4 / \Gamma`$ (where finite-index normal $`\Gamma \triangleleft W_{24}`$ has a finite dual block graph inside a non-compact cusped 4-manifold) | Drop global wraparound identifications $`\Gamma \triangleleft W_{24}`$, unwrapping the finite dual block graph to infinity | Exact topological unwrapping (infinite-sheeted cover) |
| **1-State Non-Dual Unity $`\{0\}`$** | Exogenous bifurcation | Adjoin one non-fixed witness $`a \neq 0`$ with $`r(a) \neq a`$ (which forces the third state $`r(a)`$ to preserve $`r^2 = 1`$) | **External to $`\{0\}`$**: no internal map generated by $`r(0) = 0`$ can leave $`\{0\}`$, so it requires an exogenous symmetry-breaking distinction | Non-derivable postulate or bifurcation |

---

## 3. Top-Down Crystallization and Slicing

If something *larger* or *looser* came "before" $`\{3, 4, 3, 4\}`$ (logically or physically), how does $`\{3, 4, 3, 4\}`$ condense out of it?

### Cooling an 8D Non-Associative Octonion Fluid Into a 4D Quaternion Crystal

This is the clearest mathematical realization of the **liquid water → hexagonal ice** picture.

In 8D, the octonions $`\mathbb{O}`$ still form a lossless normed division algebra ($`\lVert xy \rVert = \lVert x \rVert \lVert y \rVert`$, zero divisors impossible), so distinctions can combine and reverse without erasing information. Yet octonions fail **associativity**. Inside continuous $`\mathbb{O}`$, there is an **8-dimensional moduli space $`G_2 / \mathrm{SO}(4)`$** of associative 4D quaternion subalgebras $`\mathbb{H} \subset \mathbb{O}`$ (where $`\mathrm{SO}(4) \cong (\mathrm{SU}(2) \times \mathrm{SU}(2)) / \mathbb{Z}_2`$ is the 6D setwise stabilizer of $`\mathbb{H}`$ inside 14D $`G_2`$, while the pointwise stabilizer of a fixed imaginary basis triple is 3D $`\mathrm{SU}(2)`$). Once you fix a discrete orthonormal octonion basis $`\{e_1, \dots, e_7\}`$, associativity fails on **28 out of 35** unordered basis triples ($`\binom{7}{3} = 35`$) and holds on strictly **7 triples** (the 7 Fano lines, with finite symmetry $`\mathrm{PSL}(2, 7)`$ of order 168 on unsigned lines, machine-checked in [ClosureSelectionAndPhysicalPinch.lean](../code/proof/Vibe/ClosureSelectionAndPhysicalPinch.lean)).

Pushing an 8D non-associative fluid into 4D $`\{3, 4, 3, 4\}`$ happens in three distinct steps:

- **Heuristic associator cooling ($`G_2 \to \mathrm{SO}(4)`$):** Heuristically penalize path-ordering ambiguity via an **associator cost** $`E_{\mathrm{assoc}}(x, y, z) = \lVert (xy)z - x(yz) \rVert^2`$. Because $`E_{\mathrm{assoc}}`$ also vanishes identically on trivial 1D $`\mathbb{R}`$ and 2D $`\mathbb{C}`$ subalgebras, landing on 4D $`\mathbb{H} \subset \mathbb{O}`$ additionally requires a maximality (dimension-4) constraint breaking $`G_2`$ down to the setwise stabilizer $`\mathrm{SO}(4)`$ of one maximal associative quaternion subalgebra.
- **Discretization to the Hurwitz maximal order:** Inside Euclidean $`\mathbb{H}`$, the **Hurwitz integers** $`\mathcal{O}_H`$ are the unique maximal $`\mathbb{Z}`$-order containing the fixed Lipschitz basis $`\mathbb{Z}[1, i, j, k]`$ (equivalently, up to $`\mathrm{SO}(3)`$ conjugation, the unique maximal $`\mathbb{Z}`$-order of minimal discriminant $`d = 2`$ and maximum unit-group size 24), whose 24 unit quaternions (`2T`) form the 24-cell ($`D_4^*`$ minimal shell, isometric to $`D_4 / \sqrt{2}`$).
- **Separate curvature switch to hyperbolic $`\{3, 4, 3, 4\}`$:** Associator cooling lands in *Euclidean* 4D space. Reaching hyperbolic $`\{3, 4, 3, 4\}`$ still requires the separate discontinuous negative-curvature jump of Section 5 (taking the 24 walls from $`120^\circ`$ in flat $`\{3, 4, 3, 3\}`$ to right-angled $`90^\circ`$ ideal cusps in $`\{3, 4, 3, 4\}`$).

### Slicing and Folding Down From 5D `{3, 3, 3, 4, 3}`, 9D `E₁₀`, and `L₅,₂`

You can also start *above* $`\{3, 4, 3, 4\}`$ on the finite reflection ladder (documented in [above-3434-the-higher-ladder-and-four-worlds.md](above-3434-the-higher-ladder-and-four-worlds.md)) and move downward by **symmetry breaking and codimension slicing**:

- **From 5D $`\{3, 3, 3, 4, 3\}`$:** Impose a codimension-1 hyperplane slice ($`\mathcal{H}^4 \subset \mathcal{H}^5`$). Because the 4-bond in $`[3, 3, 3, 4, 3]`$ separates reflections into two disjoint conjugacy orbits, two exact embeddings exist: on the short-root edge-bisector hyperplane $`v_0^\perp`$, the full 4D Coxeter group $`[3, 4, 3, 4]`$ embeds via $`(s_2, s_3, s_4, s_5, R_{r_*})`$ ($`r_* = (s_1 s_0 s_2 s_3 s_4 s_3 s_2)(v_1)`$, with orthogonality, Gram isometry, and divisibility bounds machine-checked in [FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean](../code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean) and index-1 maximality established by Vinberg's algorithm and the companion arithmetic proof), whereas on the facet-normal hyperplane $`e_5^\perp`$, each 4D wall mirror $`F_a`$ of $`W_{24}`$ equals a length-3 conjugate $`R_{n_+} R_{n_-} R_{n_+}`$ inside $`[3, 3, 3_4^{1,1}]`$.
- **From 9D $`E_{10} = E_8 \oplus \mathrm{II}_{1, 1}`$ (or 17D / 25D):** Applying a $`\mathbb{Z}_2`$ involution negating one $`D_4`$ factor inside $`E_8 = D_4 \oplus D_4 + 192`$ lands first on the rank-6 signature-`(5, 1)` lattice $`D_4 \oplus \mathrm{II}_{1, 1}`$ ($`\det = -4`$, the ambient lattice of **5D $`\{3, 3, 3, 4, 3\}`$**). To reach the rank-5 signature-`(4, 1)` lattice of **4D $`\{3, 4, 3, 4\}`$** ($`D_4 \oplus \langle -2 \rangle`$, $`\det = -8`$), you must additionally slice out one $`A_1 = \langle +2 \rangle`$ root inside $`\mathrm{II}_{1, 1}`$, equivalently folding away the full rank-5 orthogonal complement $`D_4 \oplus A_1`$ ($`\det = +8`$, 26 roots) inside $`E_{10}`$ (or $`E_8^{\oplus 2} \oplus D_4 \oplus A_1`$ inside the isomorphic $`E_8^{\oplus 3} \oplus \mathrm{II}_{1, 1}`$ realization of $`\mathrm{II}_{25, 1}`$).
- **From Two-Time $`L_{5, 2} = D_4 \oplus \mathrm{II}_{1, 1} \oplus \langle -2 \rangle`$:** Two distinct integral slicings land on isomorphic copies of 4D `(4, 1)` $`D_4 \oplus \langle -2 \rangle`$: either direct projection orthogonal to the unimodular hyperbolic summand $`\mathrm{II}_{1, 1}`$ ($`\det = -1`$), or sequential slicing first by the timelike generator $`e_T`$ of the $`\langle -2 \rangle`$ summand (reaching rank-6 $`L_{5, 1} = D_4 \oplus \mathrm{II}_{1, 1}`$, $`\det = -4`$, 5D $`\{3, 3, 3, 4, 3\}`$) and then by a spacelike norm-$`+2`$ root $`v_0 \in \mathrm{II}_{1, 1}`$ (leaving rank-2 complement $`\langle -2 \rangle \oplus \langle +2 \rangle`$ of $`\det = -4`$, non-isometric to $`\mathrm{II}_{1, 1}`$ over $`\mathbb{Z}`$ yet leaving an isomorphic $`D_4 \oplus \langle -2 \rangle`$ orthogonal slice).

Pushing a higher reflective parent into $`\{3, 4, 3, 4\}`$ works by adding a symmetry-breaking slice or fixed-point projection, where the discarded orthogonal complement carries internal gauge and flavor structure on top of the 4D bulk.

---

## 4. Sculpting Free or Chaotic Systems Into `{3, 4, 3, 4}`

What if the "before" was *less* structured than $`\{3, 4, 3, 4\}`$, such as a wild branching tree with zero loops or a disordered embedded complex?

### Binding the 24-Regular Bethe Tree (`C₂*²⁴ ↠ W₂₄`)

Start with 24 reversible mirrors $`s_0, \dots, s_{23}`$ obeying $`s_a^2 = 1`$ with **zero relations between different mirrors**. That produces the **24-regular Bethe tree** $`C_2^{*24}`$: every block has 24 neighbors, every outward shell grows exponentially as $`24 \times 23^{r-1}`$, and there is **not a single closed loop anywhere**.

A pure Bethe tree cannot host gauge fields, magnetic flux, or Wilson loops because those require **closed 2-faces (plaquettes)** where going `A then B` meets `B then A` around a closed cycle so relative quantum phases can interfere.

Keep the exact algebraic morphism and the heuristic ensemble picture strictly separate:

- **Exact algebraic quotient:** Locking in the **exact 96 pairwise commutation relations** $`(s_a s_b)^2 = 1`$ (where $`r_a \cdot r_b = 1`$ on the 24-cell graph) takes the exact surjective group quotient $`C_2^{*24} / \langle\langle (s_a s_b)^2 \rangle\rangle = W_{24}`$.
- **Heuristic ensemble picture:** Because a loopless tree has zero pre-existing plaquettes, a fixed-lattice Wilson gauge action cannot dynamically quotient $`C_2^{*24}`$. Instead, any dynamical picture requires an ensemble over Cayley presentations or 2-complexes with a combinatorial 4-cycle chemical potential ($`-\mu N_\square`$) favoring closed 4-cycles while preserving the 24-direction $`D_4`$ rotational balance.
- **Exact growth-vs-loop trade-off:** Shell 2 drops from $`24 \times 23 = 552`$ (tree) to $`552 - 96 = 456`$ ($`\{3, 4, 3, 4\}`$), and the per-step branching factor $`\lambda`$ shifts from `23` to `18.2787` (a ~20.5% drop in $`\lambda`$, or only 7.3% in log-growth entropy $`\ln \lambda`$), purchasing **96 incident 4-cycle plaquettes per block** (24 plaquettes per block in bulk density, since each 4-cycle touches 4 blocks) together with flat 3D Euclidean horosphere sheets.

In this view, $`\{3, 4, 3, 4\}`$ is what happens when a loopless branching tree cross-braces itself into the minimal isotropic web of closed 4-cycles while retaining an exponential escape sink.

### Heuristic Curvature Flow and Isotropy Annealing on Embedded 4D Complexes

Start with a disordered 4D embedded geometric complex or simplicial triangulation (distinct from an abstract unembedded graph or a directed causal-set poset). Under a **heuristic variational annealing picture** (conjectural rather than proved to converge globally), local Pachner or link-rewiring moves can minimize a four-term geometric cost:

1. **Discrete Ricci-curvature variance** (driving curvature to be uniform negative everywhere, eliminating flat clumps and positive-curvature bottlenecks).
2. **Leading $`O(a^2)`$ rotational anisotropy** (pushing local neighborhood vectors inside the ambient 4D tangent frame toward the continuous manifold of 4D spherical 5-designs at the exact Welch floor $`\Phi_4 = 1/8`$, while crystallizing onto the rigid 24-vector $`D_4`$ shell additionally requires Coxeter reflection closure or lattice integrality, as verified in [pathways-evolution-and-selection.ts](../test/verify/pathways-evolution-and-selection.ts)).
3. **Plaquette-vs-expansion frustration** (favoring closed 4-cycle plaquettes while keeping the isoperimetric Cheeger constant strictly positive so the complex never collapses into amenable flat space).
4. **Ideal cell volume per cusp** (by Kolpakov 2012, the ideal 24-cell sits at the unique global minimum of volume $`4\pi^2/3`$ and facet count 24 among all entirely ideal right-angled hyperbolic 4-polytopes).

---

## 5. Lifting, Curving, and Unwrapping Tighter Systems Into `{3, 4, 3, 4}`

Four bottom-up transformations also reach $`\{3, 4, 3, 4\}`$ from flatter, smaller, or finite-block worlds.

### Holographic Renormalization Lift From Flat 3D Space (`{4, 3, 4}` → `H⁴`)

Keep the heuristic continuous RG lift and the already-on-$`\{3, 4, 3, 4\}`$ discrete tensor code strictly distinct:

1. **Continuous RG intuition (heuristic Swingle-MERA lift):** Starting on a flat 3D cubic lattice $`\{4, 3, 4\}`$ carrying a scale-covariant quantum state, iterating coarse-graining renormalization along an emergent scale axis $`z`$ heuristically induces a negatively curved 4D hyperbolic metric $`ds^2 = (dz^2 + dx^2 + dy^2 + dw^2) / z^2`$. Generic integer-ratio MERA blocking ($`b \ge 2`$) induces continuous $`\mathcal{H}^4`$ without uniquely singling out the discrete $`\{3, 4, 3, 4\}`$ tiling by itself, and discrete cubes cannot be blocked by the irrational geodesic warp factor $`e^{\mathrm{arcosh}(3)} = 3 + 2\sqrt{2} \approx 5.828`$ (whereas across the 18 bulk walls exiting a cusp-incident 24-cell, discrete Busemann height ratios take integer values `3` on 12 walls and `5` on 6 walls).
2. **Distinct already-on-$`\{3, 4, 3, 4\}`$ radial-ball code:** In [holographic-mera-and-bethe-systolic-d4.md](holographic-mera-and-bethe-systolic-d4.md), the exact `W(F₄)`-covariant $`[[24, 1, 8]]_3`$ stabilizer code is stacked across concentric **radial Coxeter balls $`B_r \to B_{r+1}`$** of an already-prescribed $`\{3, 4, 3, 4\}`$ geometry (each cell taking $`m \in \{1, 2, 3\}`$ inward facets plus 1 bulk logical leg into $`24 - m`$ outward facets, certified isometric by 5-uniformity since $`m + 1 \le 4 \le 5`$). Its boundary legs sit on spherical radial-ball boundaries $`\partial B_r`$ approximating the visual sphere $`S^3`$, not on a flat 3D cubic horosphere $`\{4, 3, 4\}`$, so it is a discrete holographic realization inside $`\{3, 4, 3, 4\}`$ rather than a derivation of $`\{3, 4, 3, 4\}`$ from $`\{4, 3, 4\}`$.

### Negative-Curvature Switch From Flat 4D `{3, 4, 3, 3}` to Hyperbolic `{3, 4, 3, 4}`

Start with the **flat 4D Euclidean 24-cell honeycomb $`\{3, 4, 3, 3\}`$** (the Voronoi tiling of the $`D_4`$ lattice, which is the densest *lattice* sphere packing in 4D by Korkine-Zolotarev 1872, while general non-lattice 4D optimality remains open, and its dual $`\{3, 3, 4, 3\}`$ is the 16-cell honeycomb whose vertices form $`D_4`$ and whose vertex figure is the 24-cell). In flat $`\{3, 4, 3, 3\}`$, cells are 24-cells with the exact same 24 $`D_4`$ wall directions, neighboring walls meet at $`120^\circ`$ (3 cells around every triangular ridge, tesseract vertex figure $`\{4, 3, 3\}`$), vertices sit at finite distance, and ball counts grow only polynomially ($`O(r^4)`$).

Injecting uniform negative spatial curvature switches the ambient signature from Euclidean `(4, 0)` to Lorentzian `(4, 1)` and expands the 24-cell inside the Klein unit ball until its dihedral angle drops from $`120^\circ`$ to $`90^\circ`$ and all 24 vertices touch the Klein boundary sphere $`r^2 = 1`$ (lifting to the null light cone in $`\mathbb{R}^{4, 1}`$). At that exact threshold, the final Schläfli entry jumps `3 → 4` ($`\{3, 4, 3, 3\} \to \{3, 4, 3, 4\}`$), 4 commuting cells meet around every ridge instead of 3, tesseract vertices open into flat 3D cubic horospheres $`\{4, 3, 4\}`$, and polynomial volume jumps into the hyperbolic bulk whose depth-$`b`$ block shell count grows as $`N(b) \ge 18^b`$.

### 16-Fold Coxeter Mirror Doubling From the 10-Facet Semi-Ideal Orthant `P⁴`

If you allow mixed finite and ideal vertices, there is a smaller right-angled hyperbolic 4-polytope than the 24-cell: the **10-facet semi-ideal orthant $`P^4 = \text{24-cell} \cap \{x_i \ge 0\}`$** (4 coordinate mirror walls $`x_i = 0`$ + 6 positive $`D_4`$ walls $`x_i + x_j = 1`$, **5 finite vertices** + **5 ideal cusps**, Lorentzian Gram matrix $`I_{10} - A_{\mathrm{Petersen}}`$ whose non-orthogonality graph is the Petersen graph with $`\mathrm{Aut}(P^4) \cong S_5`$, volume $`\pi^2 / 12`$, one-sixteenth of the 24-cell).

Pick any finite vertex of $`P^4`$ (such as the origin, where all 4 mutually orthogonal coordinate mirrors meet) and **reflect $`P^4`$ across all 4 walls ($`2^4 = 16`$ copies, giving the exact group relation $`W(P^4) = W_{24} \rtimes C_2^4`$)**. Those 16 orthants fuse around the chosen finite vertex into **one exact 24-wall ideal 24-cell** ($`\mathrm{Vol} = 16 \times \pi^2/12 = 4\pi^2/3`$, 24 ideal corners, zero finite vertices, machine-checked in [ClosureSelectionAndPhysicalPinch.lean](../code/proof/Vibe/ClosureSelectionAndPhysicalPinch.lean)): the chosen finite vertex (`(0, 0, 0, 0)`) becomes the 4D interior cell center, while the other 4 finite vertices (`(1/2, 1/2, 1/2, 0)` and its permutations) become **midpoints of boundary edges** on the 24-cell's 1-skeleton (smooth relative-interior points where reflecting across $`x_k = 0`$ fuses two half-edges at $`180^\circ`$). Thus $`\{3, 4, 3, 4\}`$ is the exact 16-fold symmetrized ideal completion of $`P^4`$.

### Universal Cover Unwrapping From a Cusped Quotient (`H⁴ / Γ` → `{3, 4, 3, 4}`)

Suppose a universe lives on a finite-index torsion-free quotient $`\mathcal{H}^4 / \Gamma`$ (normal $`\Gamma \triangleleft W_{24}`$ for a vertex-transitive dual block graph). Even though continuous $`\mathcal{H}^4 / \Gamma`$ is a **non-compact** finite-volume cusped 4-manifold with compact flat 3-manifold cusp ends such as $`T^3 \times [0, \infty)`$ (never a compact closed box), its **dual 24-cell block graph** is strictly finite (`[W₂₄ : Γ]` blocks), imposing finite-state recurrence on discrete dynamics. Lifting along the universal covering projection $`\pi : \mathcal{H}^4 \to \mathcal{H}^4 / \Gamma`$ drops the global wraparound identifications $`\Gamma`$, keeping every local block and wall rule identical while unwrapping the dual block graph into infinite centerless $`\{3, 4, 3, 4\}`$.

---

## 6. Global Selection Mechanisms

If there were a "before" or a space of candidate systems running or competing, four distinct mechanisms could select $`\{3, 4, 3, 4\}`$.

### Mechanism 1: Brute-Force Combinatorial Collapse (`27 → 6 → 2 → 1`)

For regular geometric closures across **every dimension $`n \ge 3`$ in mathematics**, the entire candidate space is strictly bounded to 27 candidates (certified in [ClosureSelectionAndPhysicalPinch.lean](../code/proof/Vibe/ClosureSelectionAndPhysicalPinch.lean)):

1. **All finite-volume regular hyperbolic honeycombs across all $`n \ge 3`$:** strictly **27** (15 in 3D, 7 in 4D, 5 in 5D, **0** for all $`n \ge 6`$).
2. **Require finite regular building blocks + flat Euclidean horosphere boundary sheets (`S/E` type):** drops `27 → 6` ($`\{3,3,6\}, \{3,4,4\}, \{4,3,6\}, \{5,3,6\}`$ in 3D, $`\{3,4,3,4\}`$ in 4D, and $`\{3,3,3,4,3\}`$ in 5D).
3. **Require right-angled commuting cell walls ($`p_n = 4`$, free cell-wall mirror bijection without internal bisection):** drops `6 → 2` (even $`p_n`$ drops 5D $`\{3,3,3,4,3\}`$ to leave 5, and right-angled $`p_n = 4`$ eliminates all $`p_n = 6`$ symbols in 3D, leaving strictly 3D $`\{3, 4, 4\}`$ with a 2D flat cusp and 4D $`\{3, 4, 3, 4\}`$ with a 3D flat cusp).
4. **Apply the physical pinch on the flat boundary dimension $`d = n - 1`$:**
   - **Upper bound ($`d \le 3`$, independent backup eliminating 5D's $`d = 4`$ flat cusp):** Under Gauss's law central force $`F(r) = -k / r^{d-1}`$ in $`d \ge 2`$ flat spatial dimensions, circular-orbit balance yields $`V_{\mathrm{eff}}''(r_0) = (4 - d) k / r_0^d > 0 \iff d \le 3`$ (Ehrenfest 1917, with $`d = 2`$ also allowing stable orbits under $`F = -k/r`$, $`d = 4`$ hitting zero stiffness, and $`d \ge 5`$ turning negative).
   - **Lower bound ($`d \ge 3`$, eliminating 3D $`\{3, 4, 4\}`$'s $`d = 2`$ flat cusp):** In $`D = d + 1`$ spacetime dimensions (for $`d \ge 2`$), propagating vacuum graviton polarization degrees of freedom $`(d + 1)(d - 2) / 2 > 0`$ (and independent Weyl tensor components $`(d + 1)(d + 2)(d + 3)(d - 2) / 12 > 0`$) hold if and only if $`d \ge 3`$, backed independently by Kuratowski's $`K_5`$ planar wiring obstruction ($`E = 10 > 3V - 6 = 9`$ in 2D) and by 3D $`\{3, 4, 4\}`$'s non-zero rank-4 anisotropy on its 8 octahedral wall normals $`(\pm 1, \pm 1, \pm 1)`$ (coordinate-axis defect $`|3 \sum v_1^2 v_2^2 - \sum v_1^4| / \sum v_1^4 = 200\%`$, and exact $`\mathrm{SO}(3)`$-invariant normalized Welch excess $`8/27 \approx 0.296`$, versus $`0`$ on $`D_4`$).
   - **Intersection:** $`d \le 3 \land d \ge 3 \implies d = 3 \implies n = 4 \implies \mathbf{\{3, 4, 3, 4\}}`$ (**1 out of 27**).

### Mechanism 2: Variational Free-Energy and Binding-vs-Release Optimization

Suppose a meta-dynamics assigns every candidate substrate $`X`$ a joint viability score balancing the two opposing requirements of sustained complex structure (benchmarked quantitatively in [closure-selection-and-physical-pinch.ts](../test/verify/closure-selection-and-physical-pinch.ts)):

- **Local binding score:** closed 4-cycle plaquettes per vertex (needed for gauge fields, interference, bound atoms) plus zero leading $`O(a^2)`$ rotational shear.
- **Open release score:** exponential bulk expansion $`N(b) \ge c^b`$ ($`c > 1`$, where $`N(b)`$ is the block count at depth $`b`$) so reversible unitary dynamics (`U† U = U U† = I`) export scratch wake without bouncing back (Kesten's exponentially suppressed return-probability envelope $`p_0(2t) \le \rho^{2t}`$, $`\rho < 1`$, versus slow polynomial return-probability decay on transient flat lattices and Poincaré recurrence on finite graphs).
- **Geometric economy:** minimal wall count and minimal ideal volume (Kolpakov 2012) plus minimal reversible neutral alphabet ($`\lvert A \rvert = 3`$).

Comparing rival substrates head-to-head:
- **Flat $`\mathbb{Z}^3`$ and flat 4D $`D_4`$:** High binding, **zero** exponential release (transient by Pólya's theorem for $`d \ge 3`$ with slow polynomial return-probability decay $`p_0(2t) \sim t^{-d/2}`$, where degree-matched flat $`D_4`$ is already 9.41× more trapped than $`\{3, 4, 3, 4\}`$ by random-walk step 6).
- **24-Regular Bethe tree $`C_2^{*24}`$:** Maximum exponential release, **zero** closed 2-face binding (no gauge flux or atoms).
- **Finite Coxeter group $`W(D_4)`$ or finite-block cusped quotient $`\mathcal{H}^4 / \Gamma`$:** Local binding, **total finite-state Poincaré recurrence failure**.
- **3D $`\{3, 4, 4\}`$:** Binding plus release, fails $`d \ge 3`$ graviton/wiring pinch and carries non-zero fourth-moment anisotropy ($`\mathrm{SO}(3)`$-invariant normalized Welch excess $`8/27`$, coordinate-axis defect $`200\%`$) on its 8 octahedral wall normals.
- **5D $`\{3, 3, 3, 4, 3\}`$:** Fails right-angled cell-wall bijection ($`120^\circ`$ bisection) and fails $`d \le 3`$ Ehrenfest atomic stability.
- **4D $`\{3, 4, 3, 4\}`$:** Simultaneously clears every single axis.

### Mechanism 3: Wheeler Participatory Fixed-Point Selection

Frame John Archibald Wheeler's *Law Without Law* as a **heuristic Tier 4 survival-filter picture** $`\mathcal{F}`$ acting on the space of candidate substrates (not a rigorously constructed dynamical operator):

- Input a candidate substrate $`X`$.
- $`\mathcal{F}(X)`$ tests whether $`X`$ satisfies the structural prerequisites for self-maintaining, autonomous, reversible observer cuts ($`B_{\mathrm{int}} > E_{\mathrm{ext}}`$) capable of forming persistent classical records, bound chemistry, and low-leakage confined bodies (surface-to-volume ratio $`6 / L \to 0`$ for an $`L \times L \times L`$ 3D region) while exporting deliberation wake reversibly ($`N(b) \ge c^b`$, $`c > 1`$).
- Any substrate failing those checks collapses to an empty observer sector ($`\mathcal{F}(X) = \emptyset`$, leaving no self-consistent observers inside $`X`$ to register it).
- Among regular hyperbolic `S/E` closures (conditional on resolving the open bare-`U` self-maintaining observer dynamics), $`\{3, 4, 3, 4\}`$ is the unique candidate satisfying all five structural prerequisites at once.

### Mechanism 4: Constrained Volume Dominance Inside a Mixed Pre-Geometric Medium

Raw exponential volume growth alone does **not** select $`\{3, 4, 3, 4\}`$, because loopless trees ($`23^r`$ or $`(k-1)^r`$) and heavier glued irregular ideal 4-polytopes (such as 38-facet glued pairs) grow strictly faster than $`18.28^r`$, and comparing infinite volumes introduces measure ambiguities. Volume dominance acts only as a **secondary tie-breaker after local binding and minimal ideal-cell stability filter out loopless trees and heavier irregular tiles**: among bound, minimal-cell phases, pockets cooling into unquotiented $`\{3, 4, 3, 4\}`$ outpace flat polynomial patches ($`r^3, r^4`$) and finite spherical patches exponentially while remaining compatible with $`[[24, 1, 8]]_3`$ error-correcting shielding and flat 3D $`6/L`$ boundary sheets.

---

## 7. Five Hard No-Go Walls

Knowing how to push System A into $`\{3, 4, 3, 4\}`$ is only half of a real mental map. The other half is knowing **which smooth roads do NOT exist**, because a mathematical invariant stands in the way:

1. **The Fixed-Point Trap ($`\{0\} \nrightarrow \{-1, 0, +1\}`$):** Because $`r(0) = 0`$, iterating $`r`$ any number of times inside $`\{0\}`$ yields $`r^k(0) = 0`$. **No internal operation inside pure featureless unity can ever push it into polarity.** Crossing from $`\{0\}`$ into $`\{-1, 0, +1\}`$ strictly requires an exogenous distinction ($`\exists a \neq 0`$ with $`r(a) \neq a`$), or else polarity and neutrality co-exist timelessly with no prior $`\{0\}`$ epoch.
2. **The Quasi-Isometry Wall (Flat $`\mathbb{Z}^n`$ / Flat $`D_4`$ $`\nrightarrow \{3, 4, 3, 4\}`$):** Volume growth rate (polynomial $`O(r^n)`$ vs exponential $`\Omega(18^r)`$) is a strict **quasi-isometry invariant** (Gromov / Švarc-Milnor). No bounded-distortion stretching, shearing, or local finite rewiring of flat Euclidean space can ever transform it into $`\{3, 4, 3, 4\}`$. Escaping flat space requires either adding an emergent RG scale dimension (Section 5, holographic lift) or switching global curvature discontinuously.
3. **The Boundary-Topology Wall (Bethe Tree $`C_2^{*24}`$ $`\nrightarrow \{3, 4, 3, 4\}`$):** A regular tree has infinitely many disconnected ends, a 0-dimensional Cantor Gromov boundary, and zero closed cycles of any length (reduced-word acyclicity and graph/homomorphism non-isomorphism are machine-checked in [PathwaysNoGoWalls.lean](../code/proof/Vibe/PathwaysNoGoWalls.lean)). By contrast, $`W_{24}`$ is one-ended and **relatively hyperbolic** (not Gromov hyperbolic, due to its flat $`\mathbb{Z}^3`$ cusp subgroups) with **Bowditch boundary $`S^3 = \partial\mathcal{H}^4`$** and 96 incident 4-cycles per block. No graph isomorphism or injective generator-preserving homomorphism maps $`C_2^{*24}`$ into $`W_{24}`$, and by standard geometric group theory (Stallings' ends theorem, external literature) no quasi-isometry maps a tree into a one-ended group, so crossing requires a **non-injective group quotient** killing the 96 local commutators per block (Section 4).
4. **The 5D Wall-Bisection Wall ($`\{3, 4, 3, 4\}`$ $`\nrightarrow`$ single-wall 5D $`\{3, 3, 3, 4, 3\}`$):** Because 5D $`\{3, 3, 3, 4, 3\}`$ has $`120^\circ`$ dihedral angles, reflecting a cell across one wall lands its center directly on an adjacent wall ($`\langle R_{n_0}(c_0), n_1 \rangle = 0`$), bisecting the neighbor internally and creating a nontrivial cell stabilizer ($`\supset C_2^5`$). Thus $`\{3, 4, 3, 4\}`$ never lifts to 5D by simply adding 8 more single-step cell-wall mirrors. On $`e_5^\perp`$ its walls sit as length-3 composite conjugates, and on $`v_0^\perp`$ the full group $`[3, 4, 3, 4]`$ sits in the distinct short-root conjugacy orbit.
5. **The Unitarity / Erasure Wall (Lossy Automaton $`\nrightarrow`$ Unitary $`\{3, 4, 3, 4\}`$):** A many-to-one irreversible rule collapses distinct histories into the same output. You can never push a lossy classical cellular automaton into a strictly bijective unitary beat ($`U^\dagger U = U U^\dagger = I`$) without **dilating it with fresh hidden bath degrees of freedom** (Stinespring dilation) to absorb the discarded distinction bits.

---

## 8. The Mental Compass

Hold the whole atlas in one operational compass:

- **Starting from pure unity $`\{0\}`$:** Cannot self-push internally. Requires adjoining one exogenous reversible contrast ($`a \neq 0`$, $`r(a) \neq a`$), which forces $`\{-1, 0, +1\}`$.
- **Starting from a non-associative 8D octonion fluid $`\mathbb{O}`$:** Heuristically cool the associator $`\lVert (xy)z - x(yz) \rVert^2 \to 0`$ with a maximality constraint onto one 4D quaternion subalgebra in $`G_2 / \mathrm{SO}(4)`$ (one of 7 Fano lines in a fixed basis), discretize to the 24 Hurwitz units containing $`\mathbb{Z}[1, i, j, k]`$, and cross the separate curvature jump into hyperbolic space.
- **Starting from a higher reflection parent (`5D`, `E₁₀`, `L₅,₂`, `25D Leech`):** Impose a codimension-1 hyperplane slice ($`v_0^\perp`$ or $`e_5^\perp`$ in 5D), fold out $`D_4 \oplus A_1`$ in $`E_{10}`$, or slice out $`\mathrm{II}_{1, 1}`$ (or $`\langle -2 \rangle \oplus \langle +2 \rangle`$) in $`L_{5, 2}`$ to land on rank-5 `(4, 1)` $`D_4 \oplus \langle -2 \rangle`$.
- **Starting from a loopless 24-tree $`C_2^{*24}`$ or embedded 4D complex:** Quotient by the 96 local plaquette commutators $`(s_a s_b)^2 = 1`$ (heuristically pictured via a 4-cycle chemical potential over presentations) or run heuristic curvature and $`O(a^2)`$ isotropy annealing (noting that 4th-order isotropy alone reaches the continuous spherical 5-design manifold and requires reflection/lattice closure to crystallize onto $`D_4`$).
- **Starting from flat 3D space $`\{4, 3, 4\}`$:** Run heuristic continuous Swingle-MERA holographic renormalization into $`\mathcal{H}^4`$ (distinct from the already-on-$`\{3, 4, 3, 4\}`$ spherical radial-ball $`[[24, 1, 8]]_3`$ code).
- **Starting from flat 4D 24-cell honeycomb $`\{3, 4, 3, 3\}`$:** Dial uniform negative curvature $`K < 0`$ across the $`120^\circ \to 90^\circ`$ jump (`3 → 4` final Schläfli entry) until all 24 corners hit the Klein boundary $`r^2 = 1`$.
- **Starting from the 10-facet orthant $`P^4`$ or a finite-block cusped quotient $`\mathcal{H}^4 / \Gamma`$:** Complete any finite corner by 16-fold mirror doubling ($`W(P^4) = W_{24} \rtimes C_2^4`$, turning the other 4 finite vertices into boundary edge midpoints) or unwrap the universal cover ($`\mathcal{H}^4 / \Gamma \to \mathcal{H}^4`$).
- **Starting from a competing landscape of regular closures:** Dropping 2D $`\{p, q\}`$ tilings and non-regular closures leaves strictly 27 regular hyperbolic honeycombs for $`n \ge 3`$, and turning on the survival filters (reversibility, closed gauge loops, open exponential sink, right-angled walls, $`d = 3`$ Ehrenfest + graviton pinch) collapses the regular landscape `∞ → 27 → 6 → 2 → 1` onto $`\{3, 4, 3, 4\}`$.

---

## 9. Scope Boundaries

This atlas and its companion formal dossier [pathways-formal-models-and-evolution.md](pathways-formal-models-and-evolution.md) do not prove:

- Why physical reality must obey the seven regular-closure filters or the five comparative defect criteria rather than being an irregular, stochastic, or non-geometric substrate.
- Elimination of non-regular right-angled cusped (semi-ideal or ideal) hyperbolic 4-polytopes (such as the semi-ideal orthant $`P^4`$ or 38-facet glued pairs of ideal 24-cells) by the five Wheeler structural prerequisites alone without additionally enforcing regularity, rank-4 isotropy, or minimal ideal volume.
- Global convergence of heuristic discrete curvature-and-isotropy annealing on arbitrary embedded 4D complexes, or spontaneous crystallization onto discrete $`D_4`$ from 4th-order spherical isotropy alone.
- Dynamical derivation of self-maintaining observers inside bare $`U`$, continuum 4D quantum gravity, or felt experience without an independent experiential postulate.
