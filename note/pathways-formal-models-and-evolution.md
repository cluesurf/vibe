# Formal Pathways and Selection Models Into `{3, 4, 3, 4}`

*Machine-checked Lean 4.35.0 proofs and deterministic computational laboratories modeling exact mathematical morphisms, dynamical cooling flows, variational selection landscapes, and hard no-go obstruction walls into the 4D hyperbolic honeycomb `{3, 4, 3, 4}`.*

> **Epistemic boundary.** This technical dossier supplies formal proof and deterministic computational backing for the structural atlas in [pathways-into-3434.md](pathways-into-3434.md) and extends [closure-selection-and-physical-pinch.md](closure-selection-and-physical-pinch.md) without duplicating its results. Every result below separates **exact machine-checked algebraic and geometric theorems** (14 public headline theorems across 3 Lean 4.35.0 modules using only `{propext, Classical.choice, Quot.sound}`), **exact finite-ensemble variational and replicator theorems**, **deterministic numerical Riemannian flows** (with dual-method gradient cross-checks, step-halving convergence, and paired negative controls), and **open or external questions** that none of these models prove.

---

## 1. Module and Laboratory Inventory

| Area | Lean 4.35.0 Module (Public Headline Theorems) | Deterministic Verification Lab |
| :--- | :--- | :--- |
| **Exact morphisms, switches, foldings, quotients, and horosphere crossings** | [PathwaysMorphismsInto3434.lean](../code/proof/Vibe/PathwaysMorphismsInto3434.lean) (5 theorems) | [pathways-morphisms-into-3434.ts](../test/verify/pathways-morphisms-into-3434.ts) (39 verified observables) |
| **Cooling flows, spherical 5-design Welch floor, variational phase diagram, and replicator selection** | [PathwaysEvolutionAndSelection.lean](../code/proof/Vibe/PathwaysEvolutionAndSelection.lean) (4 theorems) | [pathways-evolution-and-selection.ts](../test/verify/pathways-evolution-and-selection.ts) (970 fail-closed assertions) |
| **Five hard no-go obstruction walls and exact constructive escapes** | [PathwaysNoGoWalls.lean](../code/proof/Vibe/PathwaysNoGoWalls.lean) (5 theorems) | [pathways-no-go-walls.ts](../test/verify/pathways-no-go-walls.ts) (all 5 walls + escapes + negative controls) |

All three verification labs contain zero PRNGs, zero silent clamps, zero wall-clock timestamps, zero fitted continuous or discrete parameters ($`k_{\mathrm{continuous}} = 0`$, $`k_{\mathrm{discrete}} = 0`$), and produce bit-identical stdout across independent runs.

---

## 2. Exact Morphisms and Lattice Foldings

Machine-checked in [PathwaysMorphismsInto3434.lean](../code/proof/Vibe/PathwaysMorphismsInto3434.lean) and audited numerically in [pathways-morphisms-into-3434.ts](../test/verify/pathways-morphisms-into-3434.ts).

### 2.1 One-Parameter Negative-Curvature Switch (`{3, 4, 3, 3}` to `{3, 4, 3, 4}`)

Parameterizing the 24 outward wall normals of the 24-cell in $`\mathbb{R}^{4, 1}`$ (signature $`(+, +, +, +, -)`$) as $`n_a(\lambda) = (r_a, \lambda)`$ for $`r_a \in D_4`$ ($`r_a \cdot r_a = 2`$) and $`\lambda \in [0, \sqrt{2})`$ gives exact algebraic inner products

$$
\langle n_a(\lambda), n_a(\lambda) \rangle = 2 - \lambda^2 > 0, \qquad \langle n_a(\lambda), n_b(\lambda) \rangle = 1 - \lambda^2 \quad (r_a \cdot r_b = 1)
$$

and exact interior dihedral cosine

$$
\cos \theta(\lambda) = -\frac{\langle n_a(\lambda), n_b(\lambda) \rangle}{\langle n_a(\lambda), n_a(\lambda) \rangle} = \frac{\lambda^2 - 1}{2 - \lambda^2}.
$$

`thm_pm_negative_curvature_switch_discontinuous_jump` proves all four regimes over $`\mathbb{Q}`$:

- **Flat Euclidean 24-cell honeycomb (`λ = 0`):** $`\cos \theta(0) = -1/2`$ ($`\theta = 120^\circ`$, ridge valence $`3`$, flat $`\{3, 4, 3, 3\}`$).
- **Strict open-interval gap (`0 < λ < 1`):** $`-1/2 < \cos \theta(\lambda) < 0`$ everywhere on $`(0, 1)`$, placing $`\theta(\lambda) \in (90^\circ, 120^\circ)`$ and ridge valence $`2\pi / \theta(\lambda) \in (3, 4)`$. Because no integer lies strictly between 3 and 4, no regular Coxeter 24-cell honeycomb exists strictly between flat $`\{3, 4, 3, 3\}`$ and hyperbolic $`\{3, 4, 3, 4\}`$. Crossing from flat 4D space into $`\{3, 4, 3, 4\}`$ requires a discontinuous topological jump.
- **Simultaneous right-angled ideal lock (`λ = 1`):** $`\langle n_a(1), n_b(1) \rangle = 0`$ ($`\theta = 90^\circ`$) holds at the exact same parameter value where all 24 Klein vertices ($`\|v_k(\lambda)\|^2 = \lambda^2`$) reach the sphere at infinity $`R_v^2(1) = 1`$, with opposite walls satisfying $`\langle n_a(1), n_{-a}(1) \rangle = -3`$ (geodesic warp factor $`e^{\mathrm{arcosh}(3)} = 3 + 2\sqrt{2} \approx 5.8284`$).
- **Ultra-ideal regime (`1 < λ < √2`):** $`\langle n_a(\lambda), n_b(\lambda) \rangle < 0`$ and $`R_v^2(\lambda) > 1`$, pushing vertices beyond $`\partial \mathcal{H}^4`$ and making adjacent walls ultra-parallel past $`\lambda = \sqrt{3/2}`$ (at $`\lambda = 1.25`$, common perpendicular distance $`d_{\mathrm{ultra}} = \mathrm{arcosh}(9/7) \approx 0.73900`$).
- **Paired negative control (4D hypercube 8-cell):** Wall normals $`(\pm e_i, \lambda)`$ have adjacent pairing $`-\lambda^2`$, which is already orthogonal at $`\lambda = 0`$ and strictly negative for all $`\lambda > 0`$. At the hypercube ideal-vertex threshold $`\lambda = 1/2`$ ($`R_v^2 = 4\lambda^2 = 1`$), $`\cos \theta = 1/3`$ and $`2\pi / \theta \approx 5.1043`$, failing to tile $`\mathcal{H}^4`$.

### 2.2 Top-Down Exact Lattice Foldings (`E₁₀`, `II₂₅,₁`, and `L₅,₂`)

`thm_pm_topdown_e10_and_l52_lattice_foldings` constructs explicit integral lattice realizations and proves:

- **9D $`E_{10} = E_8 \oplus \mathrm{II}_{1, 1}`$ ($`\det = -1`$, signature `(9, 1)`):** An explicit integral involutive isometry $`\sigma_{10} \in \mathrm{GL}(10, \mathbb{Z})`$ ($`\sigma_{10}^2 = I_{10}`$, $`\sigma_{10}^{\mathsf{T}} G_{E_{10}} \sigma_{10} = G_{E_{10}}`$) splits $`E_{10}`$ into orthogonal primitive eigenlattices $`L_+ \cong D_4 \oplus \langle -2 \rangle`$ ($`\det = -8`$, signature `(4, 1)`, ambient lattice of $`\{3, 4, 3, 4\}`$) and $`L_- \cong D_4 \oplus A_1`$ ($`\det = +8`$, 26 norm-2 roots, index $`[E_{10} : L_+ \oplus L_-] = 8`$).
- **25D $`\mathrm{II}_{25, 1} \cong E_8^{\oplus 3} \oplus \mathrm{II}_{1, 1}`$ ($`\det = -1`$, signature `(25, 1)`):** Audited in [pathways-morphisms-into-3434.ts](../test/verify/pathways-morphisms-into-3434.ts) via $`\sigma_{26} = \sigma_{10} \oplus (-I_{16}) \in \mathrm{GL}(26, \mathbb{Z})`$, leaving primitive $`L_+ \cong D_4 \oplus \langle -2 \rangle`$ and orthogonal complement $`D_4 \oplus A_1 \oplus E_8^{\oplus 2}`$ (506 norm-2 roots).
- **Rank-7 two-time $`L_{5, 2} = D_4 \oplus \mathrm{II}_{1, 1} \oplus \langle -2 \rangle`$ ($`\det = +8`$, signature `(5, 2)`):** Both integral slicings land on exact isometric primitive copies of $`D_4 \oplus \langle -2 \rangle`$ even though their orthogonal complements are non-isometric over $`\mathbb{Z}`$ (direct slicing orthogonal to $`\mathrm{II}_{1, 1}`$ has complement $`\det = -1`$, while sequential slicing orthogonal to $`\langle e_T \rangle \oplus \langle e + f \rangle`$ has complement $`\mathrm{diag}(-2, +2)`$ of $`\det = -4 \neq -1`$).
- **Paired negative control:** Folding $`E_{10}`$ by one $`D_4`$ factor alone (omitting the $`A_1`$ slice) lands on rank-6 $`D_4 \oplus \mathrm{II}_{1, 1}`$ ($`\det = -4`$, signature `(5, 1)`, ambient lattice of 5D $`\{3, 3, 3, 4, 3\}`$), not 4D $`\{3, 4, 3, 4\}`$.

### 2.3 Quotient Maps and Horosphere Crossings

- **Bethe-tree quotient and infinite antipodal escape (`thm_pm_bethe_quotient_and_chebyshev_antipodal_escape`):** Exact integer mirrors $`R_a \in O(4, 1; \mathbb{Z})`$ ($`a \in \mathrm{Fin}\, 24`$) satisfy $`R_a^2 = I_5`$ and 192 ordered (96 unordered) orthogonal commutators $`(R_a R_b)^2 = I_5`$, reducing shell 2 from Bethe $`24 \times 23 = 552`$ to $`456`$ (24 bulk 4-cycles per block). For opposite walls $`r_a \cdot r_{-a} = -2`$, the 5th coordinate of $`(R_{-a} R_a)^k c_0`$ equals the exact Chebyshev sequence $`T_k(17) = 1, 17, 577, 19601, \dots`$ ($`T_{k+2} = 34 T_{k+1} - T_k`$, Pell invariant $`T_k^2 - 288 U_{k-1}^2 = 1`$), proved strictly increasing for all $`k \in \mathbb{N}`$ and unconditionally certifying infinite order of $`R_{-a} R_a`$ in $`W_{24}`$.
- **Universal-cover unwrapping tower (`thm_pm_congruence_quotient_tower_unwrapping`):** Modulo odd primes $`p \in \{3, 5\}`$ (and $`p = 7`$ in the TS lab), all 24 mirrors stay distinct and non-trivial and all 96 local 4-cycles survive, while antipodal order collapses from $`\infty`$ to finite order 2 ($`p = 3`$), order 3 ($`p = 5`$, inert over $`\mathbb{F}_5`$), and order 3 ($`p = 7`$, split over $`\mathbb{F}_7`$, since $`34 + 1 = 35 = 5 \times 7`$). As a negative control, reduction modulo $`p = 2`$ collapses every generator to $`I_5 \pmod{2}`$.
- **24-cell horosphere shared-wall crossing census (`thm_pm_horosphere_shared_wall_crossing_census`):** Universally across all 24 ideal cusp vertices $`c_0`$ of a 24-cell (each touching 6 husk walls, each wall touching 6 cusps), the 24 crossing 3D horospheres partition identically into 1 self (6 shared walls), 8 nearest cusps (3 shared walls, 2D planar overlap inside the cell), 6 orthogonal cusps (1 shared wall), and 9 disjoint cusps (8 obtuse + 1 antipodal, 0 shared walls), obeying the exact incidence sum $`6 + 8 \cdot 3 + 6 \cdot 1 + 9 \cdot 0 = 36 = 6 \times 6`$.

---

## 3. Dynamical Evolution and Variational Selection

Machine-checked in [PathwaysEvolutionAndSelection.lean](../code/proof/Vibe/PathwaysEvolutionAndSelection.lean) and benchmarked with deterministic solvers in [pathways-evolution-and-selection.ts](../test/verify/pathways-evolution-and-selection.ts).

### 3.1 8D Octonion Associator-Cooling Landscape (`G₂ → SO(4)`)

`thm_pes_octonion_associator_cooling_landscape` proves two universal identities over all of $`\mathbb{Q}^8`$ (exact Fano plane triples `(1,2,3), (1,4,5), (1,7,6), (2,4,6), (2,5,7), (3,4,7), (3,6,5)`):

1. **Eight-square norm multiplicativity:** $`\|xy\|^2 = \|x\|^2 \|y\|^2`$ for all $`x, y \in \mathbb{O}_{\mathbb{Q}}`$.
2. **Exact associator-calibration identity:** For all pure imaginary $`u, v, w \in \mathrm{Im}\,\mathbb{O}_{\mathbb{Q}}`$,

$$
\|(uv)w - u(vw)\|^2 = 4 \left( \det \mathrm{Gram}(u, v, w) - \langle uv, w \rangle^2 \right).
$$

Two structural consequences follow directly:

- **Exact associative minimum on $`V_3(\mathrm{Im}\,\mathbb{O})`$:** For any orthonormal triple $`(u, v, w)`$, $`E_{\mathrm{assoc}}(u, v, w) = 4 (1 - \langle uv, w \rangle^2)`$, which vanishes if and only if $`w = \pm (uv)`$, meaning $`\mathrm{span}\{1, u, v, w\}`$ is a closed associative quaternion subalgebra $`\mathbb{H} \subset \mathbb{O}`$.
- **Paired negative control (necessity of maximality):** For any pure imaginary $`u, v`$ and any scalars $`a, b`$, $`[u, v, a u + b v] = 0`$ identically. Dropping the rank-3 Stiefel orthonormality constraint allows associator cooling to collapse into 1D $`\mathbb{R}`$ or 2D $`\mathbb{C}`$ subspaces instead of 4D $`\mathbb{H}`$.

In [pathways-evolution-and-selection.ts](../test/verify/pathways-evolution-and-selection.ts), deterministic RK4 + QR retraction gradient flow on $`V_3(\mathrm{Im}\,\mathbb{O})`$ (analytic Stiefel gradient cross-checked against central finite differences to $`1.721 \times 10^{-9}`$, 4th-order step-halving convergence, exact logistic decay cross-check $`E(t) = 4 / (1 + ((4 - E_0)/E_0) e^{48 t})`$ to $`7.741 \times 10^{-11}`$) drives all 32 non-associative initial frames to $`E_{\mathrm{final}} \le 5.785 \times 10^{-31}`$ (exact closed $`\mathbb{H} \subset \mathbb{O}`$), whereas all 8 unconstrained $`(S^6)^3`$ negative-control runs collapse to rank $`< 3`$ ($`\max \det \mathrm{Gram} = 3.652 \times 10^{-16}`$) while also driving $`E_{\mathrm{assoc}} \to 0`$.

### 3.2 4D Spherical 5-Design Welch Floor (`1/8`) and What Isotropy Alone Does Not Force

`thm_pes_spherical_5design_welch_floor_and_d4_minimality` proves for every $`N \in \mathbb{N}`$ and every unit configuration $`v : \mathrm{Fin}\, N \to \mathrm{Fin}\, 4 \to \mathbb{Q}`$:

$$
\sum_{a, b} (v_a \cdot v_b)^4 - \frac{N^2}{8} = \left\lVert \sum_a v_a^{\otimes 4} - \frac{N}{8} J \right\rVert_F^2 \ge 0,
$$

where $`J_{ijkl} = (\delta_{ij}\delta_{kl} + \delta_{ik}\delta_{jl} + \delta_{il}\delta_{jk}) / 3`$ is the isotropic rank-4 tensor. Therefore every unit configuration in $`\mathbb{R}^4`$ satisfies the unconditional Welch floor $`\Phi_4(v) = N^{-2} \sum_{a,b} (v_a \cdot v_b)^4 \ge 1/8`$, with equality if and only if the 4th-moment tensor is exactly $`\mathrm{SO}(4)`$-isotropic.

- **Exact $`D_4`$ saturation:** The 24 rational Hurwitz unit quaternions (an exact isometric rotation of $`D_4 / \sqrt{2}`$) attain $`\Phi_4 = 72 / 576 = 1/8`$ identically.
- **Exact antipodal $`N < 16`$ no-go:** Any antipodal unit configuration of size $`N`$ contributes at least $`2N`$ from diagonal and antipodal pairs alone, forcing $`\Phi_4 \ge 2/N > 1/8`$ whenever $`0 < N < 16`$ (in particular $`N = 8`$ hypercube normals sit at $`\Phi_4 = 1/4 = 2 \times (1/8)`$).
- **Honest empirical discovery from Riemannian relaxation:** In [pathways-evolution-and-selection.ts](../test/verify/pathways-evolution-and-selection.ts), all 8 antipodal 12-axis ($`N = 24`$) Riemannian Barzilai-Borwein + Armijo relaxations converge cleanly to the Welch floor ($`\max(\Phi_4 - 1/8) = 6.467 \times 10^{-15}`$), while $`N = 8`$ and $`N = 12`$ negative controls stay strictly trapped above $`1/4`$ and $`1/6`$. However, **0 out of 8** unconstrained $`\Phi_4`$ relaxations crystallize onto the discrete $`D_4`$ inner-product spectrum $`\{0\ (\times 18),\ 1/2\ (\times 48)\}`$. Fourth-order spherical isotropy drives 24 directions onto the continuous manifold of 24-vector spherical 5-designs, whereas selecting the rigid $`D_4`$ root crystal additionally requires Coxeter reflection closure or lattice integrality.

### 3.3 Variational Phase Diagram and Replicator Selection

`thm_pes_variational_pareto_and_weight_ablation_phase_diagram` and `thm_pes_replicator_lyapunov_and_constrained_volume_dominance` formalize the global selection models over the 9 rival substrates (`Z3_flat`, `D4_flat`, `Bethe24`, `WD4_finite`, `W24_mod3`, `Hyp3D_344`, `Hyp3D_436`, `Hyp5D_33343`, `Hyp4D_3434`) with non-negative defect vectors $`(d_{\mathrm{bind}}, d_{\mathrm{rel}}, d_{\mathrm{iso}}, d_{\mathrm{wall}}, d_{\mathrm{pinch}})`$:

- **Positive-orthant global optimality:** For every strictly positive weight vector $`w \in \mathbb{Q}_{>0}^5`$, $`F_w(\{3, 4, 3, 4\}) = 0 < F_w(X)`$ for all 8 rivals, and $`\{3, 4, 3, 4\}`$ strictly Pareto-dominates all 8 rivals.
- **Exact weight-ablation phase diagram (negative controls):** Dropping any requirement restores specific rivals to $`F = 0`$. Setting $`w_{\mathrm{rel}} = 0`$ lets finite quotient $`W_{24} / \Gamma_3`$ tie at 0. Setting $`w_{\mathrm{bind}} = w_{\mathrm{pinch}} = 0`$ lets the loopless Bethe tree `Bethe24` tie at 0 and win raw branching volume (`23 > 18.2787`). Setting $`w_{\mathrm{wall}} = w_{\mathrm{pinch}} = 0`$ lets 5D $`\{3, 3, 3, 4, 3\}`$ tie at 0. Setting $`w_{\mathrm{iso}} = w_{\mathrm{pinch}} = 0`$ lets 3D $`\{3, 4, 4\}`$ tie at 0. Setting $`w_{\mathrm{rel}} = w_{\mathrm{iso}} = 0`$ lets flat $`\mathbb{Z}^3`$ and $`W_{24} / \Gamma_3`$ tie at 0.
- **General discrete replicator Lyapunov takeover:** For any finite ensemble with strictly positive weights $`W(i^*) > W(j) > 0`$ ($`j \neq i^*`$) and strictly positive initial probabilities $`p_0(i) > 0`$, the discrete replicator $`p_{t+1}(i) = p_t(i) W(i) / \sum_j p_t(j) W(j)`$ preserves the simplex, increases $`p_t(i^*)`$ strictly at every step while $`p_t(i^*) < 1`$, obeys exact geometric ratio decay $`p_t(j) / p_t(i^*) = (p_0(j) / p_0(i^*)) (W(j) / W(i^*))^t`$, and satisfies $`1 - p_t(i^*) \le ((1 - p_0(i^*)) / p_0(i^*)) r^t`$.
- **Constrained volume dominance vs unfiltered failure:** For every radius $`r \ge 1`$, $`18^r > (r + 1)^4`$ (exponential dominance over flat 4D polynomial growth, reaching $`6.684 \times 10^{10}`$ at $`r = 12`$ in the exact Steinberg/Cartier-Foata lab). Conversely, as a proved negative control, $`23^r > 19^r`$ for all $`r \ge 1`$ and for every $`M \in \mathbb{N}`$ there exists $`r`$ with $`23^r > M \cdot 19^r`$ (ratio `11.9780` at $`r = 12`$), proving unconditionally that raw volume dominance fails without the closed-plaquette binding constraint.

---

## 4. Five Hard No-Go Obstruction Walls and Constructive Escapes

Machine-checked in [PathwaysNoGoWalls.lean](../code/proof/Vibe/PathwaysNoGoWalls.lean) and verified over exact `BigInt`/rational arithmetic in [pathways-no-go-walls.ts](../test/verify/pathways-no-go-walls.ts).

| Wall | Proved Obstruction Theorem | Exact Constructive Escape |
| :--- | :--- | :--- |
| **1. Fixed-Point Trap** (`thm_pnw_wall1_fixed_point_trap_and_exogenous_ternary`) | Any finite composition of neutral-preserving maps ($`\forall f \in fs,\, f(z) = z`$) stays locked at $`z`$. On `Fin 2`, every involution fixing `0` is the identity | Adjoining one exogenous witness $`(a \neq z, r(a) \neq a)`$ forces $`|A| \ge 3`$ with unique minimum witness `Fin 3` ($`\{-1, 0, +1\}`$) |
| **2. Quasi-Isometry Wall** (`thm_pnw_wall2_quasi_isometry_volume_growth_obstruction`) | For all $`L \ge 1, C, K, M, d \in \mathbb{N}`$, explicit witness $`r_0 = (d + 1)(M K (L + C + 1)^d (d + 1)^d + 1)`$ satisfies $`18^{r_0} > M K (L r_0 + C + 1)^d`$, ruling out any bounded-multiplicity $`(L, C)`$-coarse map from $`\{3, 4, 3, 4\}`$ into any polynomial-growth flat lattice (discharged against `Vibe.thm_unconditional_cusp_shell_exp`) | Discontinuous curvature switch ($`\lambda: 0 \to 1`$) or emergent scale dimension. Paired positive control verifies flat $`\mathbb{Z}^4 \leftrightarrow D_4`$ is $`(L = 2, C = 0)`$ bi-Lipschitz |
| **3. Acyclic Bethe-Tree Wall** (`thm_pnw_wall3_bethe_tree_acyclicity_and_non_isomorphism`) | Every non-empty non-backtracking reduced word in $`C_2^{*24}`$ satisfies `walkFree w u ≠ u` (girth $`\infty`$, 0 cycles of any length), contrasting with 192 ordered (96 unordered) 4-cycles in $`W_{24}`$ (girth 4). No graph isomorphism or injective generator-preserving homomorphism exists | Non-injective group quotient $`C_2^{*24} \twoheadrightarrow W_{24}`$ killing the 96 adjacent commutators while keeping 360 non-commuting pairs non-trivial |
| **4. 5D Wall-Bisection Wall** (`thm_pnw_wall4_5d_wall_bisection_and_e5_perp_length3_lift`) | In 5D $`\{3, 3, 3, 4, 3\}`$, reflecting $`c_0`$ across facet $`u_0`$ lands $`c_1`$ directly on all 5 adjacent $`120^\circ`$ walls ($`\langle c_1, u_k \rangle = 0`$) with non-trivial cell stabilizer $`C_2^5`$ | Across all 24 $`D_4`$ roots, explicit 5-orthoplex facet pairs $`u_\pm(a) \in \{\pm 1\}^5 \times \{1\}`$ with $`\langle u_+, u_- \rangle = -2`$ and $`u_+ + u_- = 2(r_a, 0, 1)`$ form length-3 conjugates $`F_a = R_{u_+} R_{u_-} R_{u_+} \in \mathrm{GL}(6, \mathbb{Z})`$ fixing $`e_4`$ and reproducing every 4D $`W_{24}`$ mirror entry-for-entry on $`e_5^\perp`$ |
| **5. Unitary Erasure Wall** (`thm_pnw_wall5_unitary_erasure_impossibility_and_stinespring_dilation`) | Over any nontrivial star-ring $`R`$, no isometry $`U^\dagger U = I`$ implements $`e_x \mapsto e_{f(x)}`$ for any non-injective $`f : \mathrm{Fin}\, n \to \mathrm{Fin}\, n`$. Any bath $`B`$ rescuing injectivity of $`x \mapsto (f(x), g(x))`$ satisfies $`|f^{-1}(y)| \le |B|`$ | Explicit Stinespring permutation unitary $`V |x, b\rangle = |(f(x) + b) \bmod n, x\rangle`$ ($`V^\dagger V = V V^\dagger = I`$) implements $`V|x, 0\rangle = |f(x), x\rangle`$ with conditional bath entropy $`S(\rho_{\mathrm{bath}|y}) = \log_2 |f^{-1}(y)|`$ matching Landauer dissipation |

---

## 5. Verbatim Laboratory Provenance

### 5.1 `test/verify/pathways-morphisms-into-3434.ts`

```text
=== PATHWAYS AND EXACT MORPHISMS INTO {3, 4, 3, 4} (DETERMINISTIC LAB) ===
Conventions: R^{4,1} signature (+1,+1,+1,+1,-1); c0=(0,0,0,0,1); outward normal n_a=(r_a,lambda); cos(theta)=-u_a.u_b

--- 1. 1-PARAMETER NEGATIVE-CURVATURE SWITCH lambda in [0, sqrt(2)) ---
lambda | <n,n>   | <na,nb> | ratio    | R_v^2   | theta(deg) | 2pi/theta | d_ultra  | ||(RaRb)^2-I|| | ||(RaRb)^3-I|| | regime
-------+---------+---------+----------+---------+------------+-----------+----------+----------------+----------------+-----------------------------
  0.00 |  2.0000 |  1.0000 | -0.50000 |  0.0000 |   120.0000 |   3.00000 |    N/A   |      2.4495e+0 |      0.0000e+0 | euclidean-{3,4,3,3}
  0.25 |  1.9375 |  0.9375 | -0.48387 |  0.0625 |   118.9385 |   3.02677 |    N/A   |      2.5005e+0 |      1.6381e-1 | compact-non-tiling
  0.50 |  1.7500 |  0.7500 | -0.42857 |  0.2500 |   115.3769 |   3.12021 |    N/A   |      2.6358e+0 |      8.0353e-1 | compact-non-tiling
  0.75 |  1.4375 |  0.4375 | -0.30435 |  0.5625 |   107.7189 |   3.34203 |    N/A   |      2.5628e+0 |      2.6595e+0 | compact-non-tiling
  0.95 |  1.0975 |  0.0975 | -0.08884 |  0.9025 |    95.0968 |   3.78562 |    N/A   |      1.0214e+0 |      7.8443e+0 | compact-non-tiling
  1.00 |  1.0000 |  0.0000 |  0.00000 |  1.0000 |    90.0000 |   4.00000 |    N/A   |      0.0000e+0 |      1.0198e+1 | ideal-right-angled-{3,4,3,4}
  1.10 |  0.7900 | -0.2100 |  0.26582 |  1.2100 |    74.5842 |   4.82676 |    N/A   |      6.2335e+0 |      9.9728e+0 | hyper-ideal-intersecting
  1.25 |  0.4375 | -0.5625 |  1.28571 |  1.5625 |    N/A     |    N/A    |  0.73900 |      4.3378e+2 |      2.0589e+3 | hyper-ideal-ultra-parallel
Open-interval (0,1) grid sweep (N=200 & N=400): min ||(RaRb)^2-I||=3.143e-2, min ||(RaRb)^3-I||=3.827e-6, max trace err=2.887e-15
Dual-method derivative & quadrature convergence: max Richardson |dtheta'-dtheta|=7.874e-12, midpoint err(200)=9.8146e-6, err(400)=2.4538e-6, observed order=1.9999 (expected 2.0000)
Opposite walls at lambda=1: <n_a,n_{-a}>=-3, warp e^{arcosh(3)}=3+2sqrt(2)=5.828427124746, power-iter eig(R_{-a}R_a)=33.970562748477 (17+12sqrt(2), relErr=0.00e+0)
Negative control (4D hypercube 8-cell): <e_a,e_b>=-lambda^2 (<0 for all lambda>0, never right-angled in H^4); at ideal vertex threshold lambda=1/2 (R_v^2=1): <e_a,e_b>=-1/4, cos(theta)=0.333333, 2pi/theta=5.104299 (non-integer, fails to tile); ultra-parallel for lambda>1/sqrt(2)

--- 2. TOP-DOWN EXACT LATTICE FOLDINGS (-> D_4 (+) <-2>, det=-8, sig=(4,1)) ---
E_8: det=1, sig=(8,0), norm-2 roots=240 (exact Cholesky+BigInt); integral involution sigma_8 in O(E_8) verified
E_10 = E_8 (+) II_{1,1}: det=-1, sig=(9,1); integral sigma_10 in GL(10,Z) with sigma_10^2=I_10, +1 eigenlattice = D_4 (+) <-2> (det=-8, primitive SNF=[1,1,1,1,1]), -1 eigenlattice = D_4 (+) A_1 (det=+8, primitive SNF=[1,1,1,1,1], norm-2 roots=26), index [E_10 : L_+ (+) L_-]=8
II_{25,1} = E_8^3 (+) II_{1,1}: det=-1, sig=(25,1); integral sigma_26 = sigma_10 (+) (-I_16) in GL(26,Z), +1 eigenlattice = D_4 (+) <-2> (primitive), -1 eigenlattice = D_4 (+) A_1 (+) E_8^2 (det=+8, sig=(21,0), norm-2 roots=506)
L_{5,2} = D_4 (+) II_{1,1} (+) <-2>: det=8, sig=(5,2); slicing (a) perp II_{1,1} (comp det=-1) and slicing (b) perp <e_T> (+) <e+f> (comp det=-4) yield exact isometric primitive copies of D_4 (+) <-2> despite non-isometric complements (-1 != -4)
Negative control (slice E_10 by D_4 alone, omitting A_1): yields D_4 (+) II_{1,1} with rank=6, det=-4, sig=(5,1) (5D {3,3,3,4,3}, NOT 4D {3,4,3,4})

--- 3. BETHE-TREE QUOTIENT C_2^{*24} ->> W_{24} & CHEBYSHEV ANTIPODAL ESCAPE ---
Generators: 24 involutions in O(4,1;Z), 192 ordered (96 unordered) commuting pairs, 360 non-commuting pairs; nerve cliques (f0,f1,f2,f3)=(1,24,96,96)
Depth 0..3 shells: W_{24} BFS=[1, 24, 456, 8376] == Poincare=[1, 24, 456, 8376] vs Bethe C_2^{*24}=[1, 24, 552, 12696]
Shell-2 quotient drop: 552 - 456 = 96 -> bulk 4-cycle density = 96 / 4 = 24 plaquettes/block
Antipodal escape (R_{-a}R_a)^k c_0 (k=0..10, all 24 roots, Pell invariant T_k^2 - 288 U_{k-1}^2 = 1): T_k(17)=[1, 17, 577, 19601, 665857, 22619537, 768398401, 26102926097, 886731088897, 30122754096401, 1023286908188737]

--- 4. UNIVERSAL COVER UNWRAPPING (W_{24} -> W_{24} / Gamma_p) ---
prime | gens | 4-cyc | ord(R_{-a}R_a) | cheb_ord | spec_ord | orth_ord | obtuse_ord | eigenvalues in F_p / F_{p^2}
------+------+-------+----------------+----------+----------+----------+------------+---------------------------------------
    3 |   24 |    96 |              2 |        2 |        2 |        3 |          3 | scalar (2 * I_2 in F_3)
    5 |   24 |    96 |              3 |        3 |        3 |        5 |          3 | inert in F_5^2 (irreducible over F_5)
    7 |   24 |    96 |              3 |        3 |        3 |        7 |          4 | split in F_7 ({2, 4})
Negative control (p=2): distinct non-identity generators=0 (all 24 generators satisfy R_a = I_5 mod 2: true; trivial order-1 collapse)

--- 5. 24-CELL CUSP-HOROSPHERE SHARED-WALL CROSSING CENSUS ---
24-cell cusp split (verified invariant across all 24 basepoints c_0, 6 husk walls/cusp, 6 cusps/wall): self(dot=+1)=1x6, nearest(dot=+1/2)=8x3, orthogonal(dot=0)=6x1, obtuse(dot=-1/2)=8x0, antipodal(dot=-1)=1x0 -> disjoint=9, double-count sum=36 (= 6 x 6)
Negative control (4D hypercube): 4 facets/vertex, 8 vertices/facet, disjoint vertices=1 (vs 9 in 24-cell), incidence sum=32 (= 4 x 8)

--- PARAMETER AND REGULATOR DISCLOSURE ---
k_continuous = 0 (zero fitted continuous parameters; lambda in [0, sqrt(2)) is swept deterministically)
k_discrete   = 0 (zero fitted discrete parameters; canonical lattices D_4, E_8, II_{1,1}, E_10, II_{25,1}, L_{5,2}, W_{24}, primes p in {2,3,5,7})
Regulators & numerical guards: open-interval grids N=200 & N=400, Richardson step h=0.0001 (h/2=0.00005), BFS cutoff depth=3, Chebyshev step horizon k=0..10, float tol=1e-11, exact BigInt tol=0
Independent verified observables: 39 (8 switch benchmarks + 2 grid convergence checks + 1 opposite-wall warp + 4 lattice foldings + 4 BFS/Poincare shells + 11 Chebyshev/Pell steps + 3 mod-p prime quotients + 1 24-basepoint cusp census + 5 paired negative controls)

PASS pathways-morphisms-into-3434: ALL CHECKS PASSED
```

### 5.2 `test/verify/pathways-evolution-and-selection.ts`

```text
==========================================================================================
DETERMINISTIC VERIFICATION LAB: pathways-evolution-and-selection
==========================================================================================

[PARAMETER & REGULATOR DISCLOSURE]
  k_continuous (fitted continuous parameters) : 0
  k_discrete   (fitted discrete parameters)   : 0
  Discrete structural test ensemble           : 9 rival substrates, 5 defect axes, 32 positive weight vectors
  Regulators / solver parameters              : FD h = 1.0e-6; Octonion RK4 dt in {0.04, 0.02, 0.01} (T = 2.0, ref dt = 0.0005, 32 seeds + 8 neg controls);
                                                Welch RK4 dt in {0.2, 0.1, 0.05} (T = 6.0, ref dt = 0.0125), Riemannian BB+Armijo relax (max 4000 steps, 8 trials + N=8,12 neg controls);
                                                Replicator beta in {0.5, 1.0, 2.0, 5.0}, ODE RK4 dt in {0.05, 0.025, 0.0125, 0.00625} (beta = 0.5, T = 10.0); shell radii r = 1..12
  Randomness / silent clamps / timestamps     : ZERO PRNGs, ZERO silent clamps, ZERO wall-clock outputs
  Independent fail-closed assertions passed   : 970

[MODULE 1] 8D Octonion Associator-Cooling Riemannian Flow on V_3(Im O) (G_2 -> SO(4))
  Norm multiplicativity max rel err (16 pairs): 4.731e-16 (< 1e-13 PASS)
  Basis triple associativity census           : 7 associative / 28 anti-associative (7/28 PASS)
  Exact identity E_assoc=4(1-<uv,w>^2) err    : 2.665e-15 (< 1e-13 PASS)
  Dual-method Stiefel grad vs central FD err  : 1.721e-9 (< 1e-8 PASS)
  RK4 step halving (dt=0.04,0.02,0.01, T=2.0) : errs = [1.118e-3, 5.650e-5, 3.160e-6], ratios = [19.79x, 17.88x]
  Exact logistic E(t) analytical cross-check  : max diff = 7.741e-11 (< 1e-10 PASS)
  32 Stiefel trajectories (T=2.0, dt=0.01)    : E_init in [1.2872, 3.7358] -> max E_final = 5.785e-31, min |<uv,w>| = 1.000000000000000
  Quaternion H subset O closure (32 trials)   : max closure res = 5.423e-16, max 64-triple assoc = 8.774e-16
  [NEG CONTROL] Unconstrained (S^6)^3 (8 runs): min init det(Gram) = 0.1501 -> max final E = 1.073e-30, max final det(Gram) = 3.652e-16 (< 1e-10 rank<3 collapse CONFIRMED)

[MODULE 2] 4D S^3 Spherical 5-Design Welch Floor (1/8), D_4 Saturation & Riemannian Relaxation
  D_4 24-root exact Welch check               : Phi_4 = 0.125000000000000 (72/576 = 0.125), Frobenius res = 9.112e-17
  Frobenius identity Phi_4-1/8 = ||T-NJ/8||^2 : max discrepancy = 4.302e-16 (< 1e-13 PASS)
  Dual-method S^3 grad vs central FD err      : 7.708e-11 (< 1e-8 PASS)
  RK4 step halving (dt=0.2,0.1,0.05, T=6.0)   : errs = [5.576e-10, 3.464e-11, 2.150e-12], ratios = [16.10x, 16.11x]
  8 antipodal 12-axis (N=24) relaxations      : init excess in [2.332e-2, 1.147e-1] -> max final excess = 6.467e-15 (< 1e-12 PASS), max tensor Frob = 8.003e-8, exact D_4 spectrum count = 0/8
  [NEG CONTROL] N=8  (4 antipodal axes)       : final Phi_4 = 0.250000000000 >= floor 0.250000 (strictly 2.00x above 1/8 CONFIRMED)
  [NEG CONTROL] N=12 (6 antipodal axes)       : final Phi_4 = 0.176288492657 >= floor 0.166667 (strictly > 1/8 CONFIRMED)

[MODULE 3] 9-Substrate Variational Free-Energy Landscape, Pareto Frontier & Weight Ablation
  Substrate    | d_bind | d_rel | d_iso | d_wall | d_pinch | F(w=1) | 4-cyc | deg_angle | d_flat
  -------------+--------+-------+-------+--------+---------+--------+-------+-----------+-------
  Z3_flat      |      0 |     1 |   1.0 |      0 |       0 |    2.0 |    12 |        90 |      3
  D4_flat      |      0 |     1 |   0.0 |      1 |       1 |    3.0 |  1128 |       120 |      4
  Bethe24      |      1 |     0 |   0.0 |      0 |       1 |    2.0 |     0 |        90 |      0
  WD4_finite   |      0 |     1 |   0.0 |      1 |       1 |    3.0 |    60 |       120 |      0
  W24_mod3     |      0 |     1 |   0.0 |      0 |       0 |    1.0 |    96 |        90 |      3
  Hyp3D_344    |      0 |     0 |   2.0 |      0 |       1 |    3.0 |    12 |        90 |      2
  Hyp3D_436    |      0 |     0 |   1.0 |      1 |       1 |    3.0 |    12 |        60 |      2
  Hyp5D_33343  |      0 |     0 |   0.0 |      1 |       1 |    2.0 |   160 |       120 |      4
  Hyp4D_3434   |      0 |     0 |   0.0 |      0 |       0 |    0.0 |    96 |        90 |      3
  32-vector positive weight sweep             : Hyp4D_3434 UNIQUE strict global min (F=0, rival min gap in [0.150, 5.000])
  Pareto frontier                             : [Hyp4D_3434] strictly dominates 8/8 rivals
  [NEG CONTROLS] Weight-Ablation Phase Diagram:
    w_rel = 0                -> F=0 ties: [W24_mod3, Hyp4D_3434] | branching-volume winner: Hyp4D_3434
    w_bind = 0, w_pinch = 0  -> F=0 ties: [Bethe24, Hyp4D_3434] | branching-volume winner: Bethe24
    w_wall = 0, w_pinch = 0  -> F=0 ties: [Hyp5D_33343, Hyp4D_3434] | branching-volume winner: Hyp5D_33343
    w_iso = 0, w_pinch = 0   -> F=0 ties: [Hyp3D_344, Hyp4D_3434] | branching-volume winner: Hyp4D_3434
    w_rel = 0, w_iso = 0     -> F=0 ties: [Z3_flat, W24_mod3, Hyp4D_3434] | branching-volume winner: Hyp4D_3434

[MODULE 4] Replicator Dynamics, Constrained Volume Dominance & Wheeler Survival Filter
  Discrete Boltzmann Replicator (9 substrates, F(w=1)):
    beta | init        | steps | p_0(3434) | p_T(3434)          | max |sum p - 1| | monotone steps
    -----+-------------+-------+-----------+--------------------+-----------------+---------------
     0.5 | uniform     |    84 |  0.111111 |  1.000000000000000 |       2.220e-16 |             65
     0.5 | adversarial |    84 |  0.000100 |  0.999999999999999 |       2.220e-16 |             79
     1.0 | uniform     |    42 |  0.111111 |  1.000000000000000 |       1.110e-16 |             33
     1.0 | adversarial |    42 |  0.000100 |  0.999999999999999 |       2.220e-16 |             40
     2.0 | uniform     |    21 |  0.111111 |  1.000000000000000 |       1.110e-16 |             17
     2.0 | adversarial |    21 |  0.000100 |  0.999999999999999 |       2.220e-16 |             20
     5.0 | uniform     |     9 |  0.111111 |  1.000000000000000 |       1.110e-16 |              7
     5.0 | adversarial |     9 |  0.000100 |  0.999999999999999 |       2.220e-16 |              8
  Continuous Replicator ODE RK4 vs closed-form: dt=[0.05,0.025,0.0125,0.00625] errs=[1.677e-8, 1.070e-9, 6.756e-11, 4.240e-12], ratios=[15.67x, 15.84x, 15.93x], Rich=8.946e-13, fine=1.293e-12
  Steinberg vs Cartier-Foata exact BigInt     : 13/13 identical (r=0..12), lambda_3434 = 18.27870777436598, |S12/S11 - lambda| = 3.680e-10
  Constrained Volume Dominance vs Unfiltered Bethe Negative Control (r = 1..12):
    r  | |dB_r({3,4,3,4})|   | (r+1)^4 | D_4 exact | Bethe 24*23^(r-1)    | 3434/(r+1)^4 | Bethe/3434
    ---+---------------------+---------+-----------+----------------------+--------------+-----------
     1 |                  24 |      16 |        24 |                   24 |     1.500e+0 |     1.0000
     2 |                 456 |      81 |       144 |                  552 |     5.630e+0 |     1.2105
     3 |                8376 |     256 |       456 |                12696 |     3.272e+1 |     1.5158
     4 |              153192 |     625 |      1056 |               292008 |     2.451e+2 |     1.9062
     5 |             2800344 |    1296 |      2040 |              6716184 |     2.161e+3 |     2.3983
     6 |            51187080 |    2401 |      3504 |            154472232 |     2.132e+4 |     3.0178
     7 |           935634552 |    4096 |      5544 |           3552861336 |     2.284e+5 |     3.7973
     8 |         17102192424 |    6561 |      8256 |          81715810728 |     2.607e+6 |     4.7781
     9 |        312605981592 |   10000 |     11736 |        1879463646744 |     3.126e+7 |     6.0122
    10 |       5714033394504 |   14641 |     16080 |       43227663875112 |     3.903e+8 |     7.5652
    11 |     104445146649144 |   20736 |     21384 |      994236269127576 |     5.037e+9 |     9.5192
    12 |    1909122314088936 |   28561 |     27744 |    22867434189934248 |     6.684e+10 |    11.9780
  Wheeler 5-Prerequisite Survival Filter Audit:
    Z3_flat      -> ELIMINATED: P2_open_exponential_sink
    D4_flat      -> ELIMINATED: P2_open_exponential_sink, P3_right_angled_walls, P5_ehrenfest_and_3d_6overL_sheet_d_le_3
    Bethe24      -> ELIMINATED: P1_closed_plaquettes, P4_graviton_and_wiring_d_ge_3, P5_ehrenfest_and_3d_6overL_sheet_d_le_3
    WD4_finite   -> ELIMINATED: P2_open_exponential_sink, P3_right_angled_walls, P4_graviton_and_wiring_d_ge_3, P5_ehrenfest_and_3d_6overL_sheet_d_le_3
    W24_mod3     -> ELIMINATED: P2_open_exponential_sink
    Hyp3D_344    -> ELIMINATED: P4_graviton_and_wiring_d_ge_3
    Hyp3D_436    -> ELIMINATED: P3_right_angled_walls, P4_graviton_and_wiring_d_ge_3
    Hyp5D_33343  -> ELIMINATED: P3_right_angled_walls, P5_ehrenfest_and_3d_6overL_sheet_d_le_3
    Hyp4D_3434   -> SURVIVES (5/5)
  Wheeler unique survivor                     : 1/9 -> [Hyp4D_3434]

PASS pathways-evolution-and-selection: ALL MODULES, DUAL-METHOD CHECKS, AND NEGATIVE CONTROLS PASSED
```

### 5.3 `test/verify/pathways-no-go-walls.ts`

```text
=== DETERMINISTIC LAB DISCLOSURE (pathways-no-go-walls.ts) ===
PRNGs: NONE (0 random calls) | Timestamps: NONE | Silent Clamps: NONE (fail-closed assertions)
Parameter Count Disclosure: k_continuous = 0, k_discrete = 0 (zero fitted parameters; exhaustive/grid verification)
Metric Signatures: R^{4,1} = diag(1,1,1,1,-1) | R^{5,1} = diag(1,1,1,1,1,-1)
Secondary Float Cross-Check Tolerance: 1e-12 (all algebraic/group/BigInt checks exact)

=== WALL 1: FIXED-POINT TRAP & EXOGENOUS TERNARY BIFURCATION ({0} -/-> {-1, 0, +1}) ===
Neutral-preserving orbit lock (steps 0..12): k=1: 1 maps -> |Orbit|=1 | k=2: 2 maps -> |Orbit|=1 | k=3: 9 maps -> |Orbit|=1 | k=4: 64 maps -> |Orbit|=1
k | k^k maps | inv(r(0)=0) | contrast(a!=0,r(a)!=a) | fix-only-0
--+----------+-------------+------------------------+-----------
1 |        1 |           1 |                      0 |          1
2 |        4 |           1 |                      0 |          0
3 |       27 |           2 |                      1 |          1
4 |      256 |           4 |                      3 |          0
Constructive Escape: exogenous witness (a!=0, r(a)!=a) forces |A| >= 3, unique min cardinality 3 on {-1, 0, +1}
Paired Negative Controls (k=2): drop r(0)=0 -> 1 swap involution | drop r^2=id -> 1 irreversible collapse

=== WALL 2: GENERAL (L, C) QUASI-ISOMETRY VOLUME-GROWTH OBSTRUCTION (FLAT Z^d / D4 -/-> {3,4,3,4}) ===
Exact {3,4,3,4} 5x5 BFS shells (r=0..3): [1, 24, 456, 8376] (matches Steinberg G(t) = (1+t)^3/(1-21t+51t^2-23t^3))
Exact Steinberg |dB_3434(20)| = 23790176916063557216843112 | |B_3434(20)| = 25167026228334335527137025
Lower Bound Verified: |dB_3434(r)| >= 18^r and |B_3434(r)| >= 18^r for all r=0..20 | lambda_3434 = 18.278707774366
No-Go Grid Sweep: 864 tuples (d in 1..6, L in {1,2,5,10}, C in {0,1,5,20}, K in {1,10,100}, M in {1,4,16}) -> ALL BLOCKED (max exact minimal crossover r_min = 13)
Exact BigInt Lean Witness Formula: 48/48 small tuples verified directly (max direct BigInt exponent r_witness = 65540)
Paired Negative Control (Flat Z^4 <-> Flat D4, (L=2,C=0) bi-Lipschitz): 2401 points verified | |B_D4(r)|/|B_Z4(r)|: r=1 -> 2.7778, r=5 -> 5.4640, r=10 -> 5.8415, r=15 -> 5.9261 (asymptotic 6.0000)

=== WALL 3: ACYCLIC BETHE-TREE NON-ISOMORPHISM (C_2^{*24} -/-> W_24) ===
Non-backtracking walks checked: len-2 = 552, len-3 = 12696, len-4 = 292008
Closed cycles (len 2, 3, 4): C_2^{*24} = [0, 0, 0] (girth = inf) | W_24 = [0, 0, 192] (96 unordered 4-cycles, girth = 4)
Constructive Quotient Escape pi: C_2^{*24} ->> W_24: kills 192 ordered (96 unordered) adjacent commutators, preserves 360 ordered non-commuting pairs as non-identity

=== WALL 4: 5D WALL-BISECTION OBSTRUCTION & CONSTRUCTIVE e_5^perp LENGTH-3 LIFT ===
5D {3,3,3,4,3} Obstruction: 32 facets (norm +4) | R_{u0}(c0) = (1,1,1,1,1,3) | 5/5 adjacent 120 deg walls bisected (<c1, u_k> = 0) | cell stabilizer C_2^5 order = 32
Paired Negative Control (4D {3,4,3,4}): 0/8 adjacent walls bisected (<c1, n_b> = -1)
Constructive e_5^perp Lift: 24/24 walls F_a = R_{u_+} R_{u_-} R_{u_+} in GL(6, Z) | 600/600 slice matrix entries match W_24 exactly | commutators = 192 ordered (96 unordered), non-commuting = 360 ordered
Paired Negative Control (Single 5D Wall): 24/24 single reflections R_{u_+(a)} fail to preserve e_5^perp

=== WALL 5: UNITARY ERASURE IMPOSSIBILITY & STINESPRING / LANDAUER BATH RESCUE ===
Lossy Map                        | n | rnk | s_min | min||M-U||_F^2 | S(bath) | avg S(b|y) | dS_sys
---------------------------------+---+-----+-------+----------------+---------+------------+--------
n=2 total reset f(x)=0           | 2 |   1 | 0.000 |       1.171573 |  1.0000 |     1.0000 | 1.0000
n=3 total reset f(x)=0           | 3 |   1 | 0.000 |       2.535898 |  1.5850 |     1.5850 | 1.5850
n=3 partial collision [0,0,2]    | 3 |   2 | 0.000 |       1.171573 |  1.5850 |     0.6667 | 0.6667
n=4 total reset f(x)=0           | 4 |   1 | 0.000 |       4.000000 |  2.0000 |     2.0000 | 2.0000
n=4 2-to-1 parity f(x)=x mod 2   | 4 |   2 | 0.000 |       2.343146 |  2.0000 |     1.0000 | 1.0000
n=4 partial collision [0,0,1,2]  | 4 |   3 | 0.000 |       1.171573 |  2.0000 |     0.5000 | 0.5000
n=6 total reset f(x)=0           | 6 |   1 | 0.000 |       7.101021 |  2.5850 |     2.5850 | 2.5850
n=6 3-to-1 parity f(x)=x mod 2   | 6 |   2 | 0.000 |       5.071797 |  2.5850 |     1.5850 | 1.5850
n=6 2-to-1 mod-3 f(x)=x mod 3    | 6 |   3 | 0.000 |       3.514719 |  2.5850 |     1.0000 | 1.0000
Bijective Baseline (n=4 cyclic shift): min||M-U||_F^2 = 0.000000000000 (already unitary)
Paired Negative Controls (Bath Dimension Threshold m vs max_y |f^{-1}(y)|):
  n=4 reset f(x)=0, m=2 < 4 (FAIL)         | m=2, max_fiber=4 | valid injective g: 0/16
  n=4 reset f(x)=0, m=3 < 4 (FAIL)         | m=3, max_fiber=4 | valid injective g: 0/81
  n=4 parity f(x)=x%2, m=1 < 2 (FAIL)      | m=1, max_fiber=2 | valid injective g: 0/1
  n=4 parity f(x)=x%2, m=2 = 2 (PASS)      | m=2, max_fiber=2 | valid injective g: 4/16

PASS pathways-no-go-walls: ALL 5 NO-GO WALLS, CONSTRUCTIVE ESCAPES, DUAL-METHOD CHECKS & NEGATIVE CONTROLS PASSED
```

---

## 6. Explicit Scope Boundaries and Open Problems

None of the theorems or laboratories above prove:

1. **Empirical cosmological selection:** Why physical reality actually obeys the five structural defect axes (closed plaquettes, exponential open sink, rank-4 isotropy, right-angled wall bijection, and the $`d = 3`$ physical pinch) rather than being a non-regular, stochastic, or non-geometric substrate.
2. **Continuous curvature-flow convergence on arbitrary 4D complexes:** The 1-parameter switch proves that flat $`\{3, 4, 3, 3\}`$ cannot continuously deform into $`\{3, 4, 3, 4\}`$ through regular Coxeter honeycombs, and the Welch-floor lab shows that 4th-order isotropy alone reaches the continuous spherical 5-design manifold without forcing discrete $`D_4`$ crystallization. Global convergence of discrete Ricci-plus-isotropy annealing on general 4D triangulations remains conjectural.
3. **Full continuum 4D quantum gravity or observer dynamics from bare `U`:** The Wheeler survival filter evaluates structural prerequisites on the 9-substrate ensemble rather than constructing self-maintaining observer trajectories inside bare $`U`$.
4. **Derivation of felt experience:** Neither algebraic morphisms nor variational selection derive qualitative experience without the independent philosophical postulate `AxiomE`.
