# Non-Abelian BRST Cohomology and Slavnov-Taylor Identities

Covariant quantization of non-Abelian gauge theory requires nilpotent exterior Grassmann variables, Faddeev-Popov ghost fields, an exact nilpotent BRST differential, indefinite-metric physical-state cohomology, Slavnov-Taylor Ward identities, Gribov-horizon geometry, electroweak Goldstone equivalence, and Wess-Zumino anomaly consistency. Each layer is constructed explicitly and verified end to end without conflating algebraic identities, perturbative continuum checks, and non-perturbative lattice obstructions.

All exact algebraic theorems are formalized in `code/proof/Vibe/NonAbelianBRSTAndSlavnovTaylor.lean`. All numerical benchmarks, quadrature integrals, lattice Faddeev-Popov eigensolves, and eight live perturbed-computation negative-control mutants are reproduced deterministically by `test/verify/non-abelian-brst-and-slavnov-taylor.ts`.

## Coverage of Quantization Mechanisms

| Inventory Item | Structure | Formal Proof and Deterministic Verification |
| :---: | :--- | :--- |
| 3.17 | Nilpotent exterior Grassmann algebra | `thm_brst_exterior_grassmann_algebra_and_nilpotency` and Gate `BRST-G1` |
| 7.12 | Faddeev-Popov ghosts and Nakanishi-Lautrup auxiliaries | `thm_brst_nonabelian_nilpotency_and_effective_lagrangian`, `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`, Gates `BRST-G2` and `BRST-G3` |
| 9.11 | Faddeev-Popov determinant | Gates `BRST-G1`, `BRST-G4`, and `BRST-G5` |
| 9.12 | BRST symmetry and Kugo-Ojima cohomology | `thm_brst_nonabelian_nilpotency_and_effective_lagrangian`, `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`, Gates `BRST-G2` and `BRST-G3` |
| 9.13 | Non-Abelian Slavnov-Taylor identities | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Gate `BRST-G4` |
| 9.14 | Gribov ambiguity and first Gribov region | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Gate `BRST-G5` |
| 9.22 | Electroweak Goldstone Boson Equivalence Theorem | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Gate `BRST-G6` |
| 13.13 | Wess-Zumino consistency conditions | `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency` and Gate `BRST-G6` |

## Exterior Grassmann Algebra and Berezin Calculus

Unlike canonical anticommutation relation (`CAR`) fermion operators $`\{c, c^{\dagger}\} = 1`$ that realize a Clifford algebra, Faddeev-Popov path integrals require a strictly nilpotent exterior Grassmann algebra $`\Lambda(\mathbb{R}^n)`$ in which every generator squares to zero. Constructing `Grassmann n` inductively as $`\Lambda(\mathbb{R}^{n+1}) = \Lambda(\mathbb{R}^n) \oplus \Lambda(\mathbb{R}^n) \land \theta_n`$ with parity involution $`\alpha(a + b \land \theta_n) = \alpha(a) - \alpha(b) \land \theta_n`$ yields the associative exterior product

```text
(a + b ∧ θ_n) ∧ (c + d ∧ θ_n) = a ∧ c + (a ∧ d + b ∧ α(c)) ∧ θ_n
```

In `thm_brst_exterior_grassmann_algebra_and_nilpotency`, every $`n : \mathbb{N}`$ satisfies associativity, exact anticommutativity $`\theta_i \land \theta_j + \theta_j \land \theta_i = 0`$, exact nilpotency $`\theta_i \land \theta_i = 0`$, the graded Leibniz rule $`\partial_i (x \land y) = (\partial_i x) \land y + \alpha(x) \land (\partial_i y)`$ for left Berezin derivatives, anticommutativity and nilpotency of $`\partial_i`$, unit top-form Berezin normalization $`\int d\theta_{n-1} \text{–}. d\theta_0 (\theta_0 \land \text{–}. \land \theta_{n-1}) = 1`$, and exact vanishing of total Berezin derivatives $`\int \partial_i x = 0`$.

In Gate `BRST-G1`, the bitmask exterior algebra ($`n = 4, 6`$) satisfies anticommutativity and nilpotency to 0.0 and the graded Leibniz rule to $`1.1 \times 10^{-15}`$. Evaluating the Berezin Gaussian integral $`\int d\bar{\theta} d\theta \exp(\bar{\theta} M \theta) = \det(M)`$ matches explicit LU determinants on non-singular $`4 \times 4`$ ($`\det = 2.365288`$, error $`8.88 \times 10^{-16}`$) and $`6 \times 6`$ ($`\det = 69.380078`$, error $`1.42 \times 10^{-14}`$) matrices. Flipping the exterior sign rule to commuting statistics (Mutant `BRST-M1`) destroys both $`\theta_0^2 = 0`$ and the determinant identity.

## Non-Abelian BRST Nilpotency and Effective Action

For any compact Lie algebra with totally antisymmetric structure constants $`f^{abc}`$ obeying the Jacobi identity, the graded BRST differential acts on Grassmann-even gauge and Nakanishi-Lautrup fields $`(A_\mu^a, B^a)`$ and Grassmann-odd ghost fields $`(c^a, \bar{c}^a)`$ by

```text
s A_μ^a = ∂_μ c^a + g f^{bca} A_μ^b c^c
s c^a   = −(g / 2) f^{bca} c^b c^c
s c̄^a   = B^a
s B^a   = 0
```

In `thm_brst_nonabelian_nilpotency_and_effective_lagrangian`, both `su(2)` ($`\varepsilon_{abc}`$) and `su(3)` (exact Gell-Mann structure constants over $`\mathbb{Z}[\sqrt{3}]`$) are certified as compact Lie structures. For every such structure, exact Grassmann-valued nilpotency $`s^2 c = 0`$, $`s^2 A = 0`$ (consuming even parity $`\alpha(A) = A`$), full graded-Leibniz gauge-fixing nilpotency $`s(s \Psi) = 0`$ (retaining $`(s B^a)`$ terms and $`-\alpha(\bar{c}^a)(s^2 A^a)`$), and exact effective Lagrangian invariance $`s \mathcal{L}_{\mathrm{eff}} = 0`$ follow directly from antisymmetry and the Jacobi identity. Explicit formal countermodels verify that changing the ghost factor from $`1/2`$ to 1 violates $`s^2 A = 0`$ on `su(2)`, and breaking the Jacobi identity violates $`s^2 c = 0`$.

In Gate `BRST-G2`, evaluating the full Grassmann-valued BRST algebra and graded-Leibniz $`s(s \Psi)`$ numerically on seeded $`\mathrm{SU}(2)`$ ($`g = 0.65`$) and $`\mathrm{SU}(3)`$ ($`g = 1.22`$) configurations gives $`\lVert s^2 A \rVert = 2.2 \times 10^{-16}`$, $`\lVert s^2 c \rVert = 1.0 \times 10^{-16}`$, $`\lVert s \mathcal{L}_{\mathrm{eff}} \rVert = 1.4 \times 10^{-16}`$ for $`\mathrm{SU}(2)`$ and $`\lVert s^2 A \rVert = 2.0 \times 10^{-15}`$, $`\lVert s^2 c \rVert = 8.8 \times 10^{-16}`$, $`\lVert s \mathcal{L}_{\mathrm{eff}} \rVert = 2.0 \times 10^{-15}`$ for $`\mathrm{SU}(3)`$, with $`\lVert s^2 \bar{c} \rVert = 0`$ and $`\lVert s^2 B \rVert = 0`$. Corrupting the ghost coefficient from 0.5 to 1.0 (Mutant `BRST-M2`) produces an $`O(1)`$ violation of both $`s^2 A = 0`$ and $`s \mathcal{L}_{\mathrm{eff}} = 0`$.

## Kugo-Ojima Quartet Cohomology

On the 7-dimensional gauge-ghost Fock space spanning $`\{|0\rangle, |T_1\rangle, |T_2\rangle\}`$ (positive-norm physical states) together with the Kugo-Ojima quartet $`\{|L\rangle, |S\rangle, |c\rangle, |\bar{c}\rangle\}`$ carrying indefinite Krein metric $`\eta`$ ($`\eta^T = \eta`$, $`\eta^2 = I`$), the BRST charge $`Q_B`$ ($`Q_B |L\rangle = |c\rangle`$, $`Q_B |\bar{c}\rangle = |S\rangle`$) and quartet homotopy $`K`$ ($`K |c\rangle = |L\rangle`$, $`K |S\rangle = |\bar{c}\rangle`$) satisfy

```text
Q_B² = 0,    Q_Bᵀ η = η Q_B,    {Q_B, K} = P_quartet
```

In `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`, every state $`v \in ker Q_B`$ has exact quartet component $`P_{\mathrm{quartet}} v = Q_B (K v) \in im Q_B`$, strictly non-negative Krein norm $`\langle v | \eta | v\rangle = v_0^2 + v_1^2 + v_2^2 \ge 0`$, exact null-state characterization $`\langle v | \eta | v\rangle = 0 \leftrightarrow v \in im Q_B`$, and cohomology-class norm invariance $`\langle v + Q_B w | \eta | v + Q_B w\rangle = \langle v | \eta | v\rangle`$. The timelike state $`|a_0\rangle = |L\rangle - |S\rangle`$ carries negative Krein norm $`-2`$ and is excluded from $`ker Q_B`$.

In Gate `BRST-G3`, the projected Krein metric on $`ker Q_B`$ has exact spectrum $`\{+1, +1, +1, 0, 0\}`$ ($`\lambda_{\mathrm{min}} = 0.0`$) and the quartet partition function cancels to $`Z_{\mathrm{quartet}}(0.5) = 0.999999999990`$. The control in Mutant `BRST-M3` tests the unprojected Krein space ($`Q_B`$ absent) together with wrong-sign bosonic ghost statistics, exposing negative-norm states ($`\lambda_{\mathrm{min}} = -1.000`$) and breaking quartet partition cancellation ($`Z = 16.00`$).

## Slavnov-Taylor Identities and Gluon Transversality

At tree level, contracting the Yang-Mills 3-gluon vertex $`V_{\mu\nu\rho}(k_1, k_2, k_3)`$ with incoming momentum $`k_1^\mu`$ ($`k_1 + k_2 + k_3 = 0`$) does not vanish identically as in Abelian QED. Instead, `thm_brst_slavnov_taylor_and_goldstone_equivalence` proves the exact non-Abelian Slavnov-Taylor identity

```text
k₁^μ (f^{abc} V_{μνρ}(k₁, k₂, k₃)) = f^{abc} ((k₃² η_{νρ} − k_{3ν} k_{3ρ}) − (k₂² η_{νρ} − k_{2ν} k_{2ρ}))
```

where the right-hand side is the difference of transverse inverse gluon propagators ($`k^\rho T_{\nu\rho}(k) = 0`$).

At one loop (Gate `BRST-G4`), evaluating the dimensionally regulated $`d = 4 - 2\varepsilon`$ gluon vacuum polarization $`\Pi_{\mu\nu}^{ab}(q)`$ by double-exponential Feynman-parameter quadrature on dual $`D_4^*`$ Brillouin momenta for both $`\mathrm{SU}(2)`$ ($`C_A = 2`$) and $`\mathrm{SU}(3)`$ ($`C_A = 3`$) yields:

| Gauge and Content | UV $`q^2 \delta_{\mu\nu}`$ | UV $`q_\mu q_\nu`$ | Finite Constant | $`\max \vert q^\mu \Pi_{\mathrm{UV}}\vert`$ | $`\max \vert q^\mu \Pi_{\mathrm{fin}}\vert`$ | $`b_0 / C_A`$ |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Feynman ($`\xi = 1`$), gluon + ghost | `+5/3` (1.666667) | $`-5/3`$ ($`-1.666667`$) | `+31/9` (3.444444) | $`3.20 \times 10^{-14}`$ | $`2.48 \times 10^{-13}`$ | $`11/3`$ (3.666667) |
| Feynman ($`\xi = 1`$), ghost omitted | `+19/12` (1.583333) | $`-11/6`$ ($`-1.833333`$) | broken | 1.500 | broken | $`10/3`$ (3.333333) |

Omitting the Faddeev-Popov ghost loop (Mutant `BRST-M4`) breaks Slavnov-Taylor transversality by $`O(1)`$ ($`19/12 - 22/12 = -1/4`$ per $`C_A q^2 q_\nu`$) and shifts the background-field asymptotic-freedom coefficient from $`11/3`$ to $`10/3`$.

## Lattice Faddeev-Popov Operator and Gribov Horizon

In Landau gauge $`\nabla \cdot A = 0`$, the continuum and linearized lattice Faddeev-Popov operator $`M_{\mathrm{FP}}(A) = -\nabla \cdot D(A) = L + K(A)`$ is affine-linear in $`A`$. From this affine linearity, `thm_brst_slavnov_taylor_and_goldstone_equivalence` proves unconditionally that the first Gribov region $`\Omega = \{A : div A = 0, w^T M_{\mathrm{FP}}(A) w > 0\}`$ is strictly convex and that every direction with $`w^T K(A) w < 0`$ crosses the Gribov horizon $`\partial\Omega`$ at a unique positive amplitude $`\alpha_* = -(w^T L w) / (w^T K(A) w)`$ beyond which $`M_{\mathrm{FP}}(\alpha A)`$ becomes indefinite.

In Gate `BRST-G5`:
- On a 3D $`L = 3`$ periodic $`\mathrm{SU}(2)`$ lattice with exact divergence-free non-Abelian transverse fields ($`\lVert \nabla \cdot A \rVert = 0`$), the minimum non-constant eigenvalue starts at $`\lambda_{\mathrm{min}}(0) = 3.00000`$ ($`4 \sin^2(\pi/3)`$) and crosses zero at $`\alpha_* = 2.21524`$. Convex combinations $`(1 - t) A_1 + t A_2`$ of interior fields stay strictly above $`(1 - t) \lambda_1 + t \lambda_2 > 0`$ across all sampled $`t \in (0, 1)`$. The Zwanziger horizon function $`H(\alpha A) = \mathrm{Tr}(D M_{\mathrm{FP}}^{-1} D)`$ grows monotonically from 14.67 at $`0.3 \alpha_*`$ through 91.61 at $`0.7 \alpha_*`$ to 699.8 at $`0.995 \alpha_*`$.
- On a 4D periodic $`D_4`$ 8-site (24-link) lattice with an exact divergence-free background built from oriented triangle curls ($`\lVert \nabla \cdot A \rVert = 5.8 \times 10^{-16}`$), $`M_{\mathrm{FP}}(\alpha A)`$ crosses the Gribov horizon at $`\alpha_* = 2.95339`$ with convex midpoint minimum eigenvalue $`\lambda_{\mathrm{mid}} = 3.7151 > 0`$.
- For a curved non-Abelian $`\mathrm{SU}(2)`$ link configuration ($`\min \mathrm{Tr}(P) < 1.75`$) in exact Landau gauge ($`\lVert \nabla \cdot A \rVert < 10^{-13}`$), applying the periodic gauge transformation $`g(x, y, z) = \exp(i (2\pi x / L) \sigma_1)`$ constructs an explicit second Landau-gauge Gribov copy on the identical gauge orbit ($`\max \Delta \mathrm{Tr}(P) = 6.7 \times 10^{-16}`$) with Landau functional separation $`\Delta F = 24.33`$, moving from inside the first Gribov region ($`\lambda_{\mathrm{min}} = +1.498 > 0`$) to outside the horizon ($`\lambda_{\mathrm{min}} = -1.802 < 0`$). Pushing $`\alpha`$ past $`\alpha_*`$ (Mutant `BRST-M5`) violates positive definiteness directly.

## Goldstone Boson Equivalence and Wess-Zumino Consistency

For an on-shell massive $`W`$ boson with 4-momentum $`k = (E, 0, 0, p)`$ ($`p = \sqrt{E^2 - M_W^2}`$) and longitudinal polarization $`\varepsilon_L = (p / M_W, 0, 0, E / M_W)`$, `thm_brst_slavnov_taylor_and_goldstone_equivalence` proves the exact decomposition $`\varepsilon_L = k / M_W + v_{\mathrm{rem}}`$ with $`v_{\mathrm{rem}} = (-M_W / (E + p), 0, 0, M_W / (E + p))`$ bounded strictly by $`M_W / E`$. Under the $`R_\xi`$ BRST Ward identity $`k \cdot M = M_W M_\varphi`$, the longitudinal amplitude satisfies $`|\varepsilon_L \cdot M - M_\varphi| \le (M_W / E)(|M_0| + |M_3|)`$, and the $`O(s^2 / M_W^4)`$ and $`O(s / M_W^2)`$ growth in $`W_L^+ W_L^- \to W_L^+ W_L^-`$ cancels identically between gauge contact, $`\gamma/Z`$ exchange, and Higgs exchange, leaving an $`O(M_W^2 / s)`$ residual.

In Gate `BRST-G6`, evaluating all tree-level Standard Model Feynman diagrams for $`W_L^+ W_L^- \to W_L^+ W_L^-`$ against full Feynman-$`t`$ Hooft ($`\xi = 1`$) Goldstone scattering $`\varphi^+ \varphi^- \to \varphi^+ \varphi^-`$ at $`\theta = \pi/2`$ ($`M_W = 80.377\,\mathrm{GeV}`$, $`M_Z = 91.1876\,\mathrm{GeV}`$, $`m_H = 125.13\,\mathrm{GeV}`$, $`v = 246.22\,\mathrm{GeV}`$) gives relative deviations $`5.42 \times 10^{-1}`$ at $`0.5\,\mathrm{TeV}`$, $`2.12 \times 10^{-2}`$ at $`2\,\mathrm{TeV}`$, and $`8.27 \times 10^{-4}`$ at $`10\,\mathrm{TeV}`$, with asymptotic log-log slope $`-2.0060`$ across `[4, 10] TeV`. Dropping $`s`$-channel Higgs exchange (Mutant `BRST-M6`) destroys $`O(M_W^2 / s)`$ equivalence immediately.

For non-Abelian gauge anomalies, `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency` proves the three-way algebraic equivalence linking bilinear Lie-bracket consistency $`\delta_\alpha G(\beta) - \delta_\beta G(\alpha) = G([\alpha, \beta])`$ (for $`G(\alpha) = \sum_a \alpha^a A_a`$ and $`\delta_\alpha G(\beta) = \sum_{a,b} \alpha^a \beta^b \delta_a A_b`$), the component Wess-Zumino consistency condition $`\delta_a A_b - \delta_b A_a = \sum_e f_{ab}^e A_e`$, and Chevalley-Eilenberg BRST closure $`s (\sum_a c^a A_a) = 0`$. In Gate `BRST-G6`, integrating the 4D $`\mathrm{SU}(3)`$ Bardeen consistent anomaly functional $`G(\alpha, A) = \int_{T^4} \mathrm{Tr}((d \alpha) (A dA + (1/2) A^3))`$ on a periodic 4-torus with exact analytic derivatives verifies $`G([\alpha, \beta], A) = 8.261731`$ and $`|\delta_\alpha G(\beta) - \delta_\beta G(\alpha) - G([\alpha, \beta])| = 8.88 \times 10^{-15}`$. Dropping the cubic $`(1/2) A^3`$ term or corrupting the `su(3)` structure constants (Mutant `BRST-M7`) breaks consistency by $`O(1)`$.

## Epistemic Scope and Open Boundaries

| Component | Tier | Verified Status or Open Boundary |
| --- | :---: | --- |
| Exterior Grassmann algebra, Berezin calculus and Gaussian determinant | Tier A | `thm_brst_exterior_grassmann_algebra_and_nilpotency` and Gate `BRST-G1` ($`\mathrm{err} \le 1.42 \times 10^{-14}`$) |
| $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ BRST nilpotency $`s^2 = 0`$ and $`s \mathcal{L}_{\mathrm{eff}} = 0`$ | Tier A | `thm_brst_nonabelian_nilpotency_and_effective_lagrangian` and Gate `BRST-G2` ($`\mathrm{err} \le 2.0 \times 10^{-15}`$) |
| Kugo-Ojima quartet cohomology and Wess-Zumino Chevalley-Eilenberg equivalence | Tier A | `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency` and Gate `BRST-G3` ($`Z_{\mathrm{quartet}} = 1`$) |
| Tree Slavnov-Taylor identity, Goldstone Ward reduction and Gribov convexity | Tier A | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Mutant `BRST-M8` |
| One-loop $`D_4^*`$ gluon transversality, $`\mathrm{SU}(2)`$ Gribov copies, $`W_L W_L`$ benchmark and 4D $`\mathrm{SU}(3)`$ Bardeen WZ | Tier B | Gates `BRST-G4`, `BRST-G5`, `BRST-G6` and 8/8 killed live mutants (`BRST-G7`) |
| Non-perturbative lattice BRST quantization (Neuberger 0/0 theorem) | Tier C | Open boundary. Summing signed Faddeev-Popov determinants over all Gribov copies on a compact lattice gauge group yields $`Z_{\mathrm{BRST}} = 0`$ identically (0/0 indeterminate expectation values), preventing a naive non-perturbative lattice BRST path integral without horizon restriction or gauge-invariant link formulations. |
| All-loop continuum Yang-Mills renormalization and infrared Gribov-Zwanziger confinement | Tier C | Open boundary. Controlling Slavnov-Taylor renormalization to all loop orders and deriving infrared gluon/ghost scaling non-perturbatively in the infinite-volume continuum limit remains open alongside the 4D Yang-Mills mass gap. |
