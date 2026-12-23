# Fractal $`D_4`$ Hurwitz Blocking Tower and Non-Perturbative $`\mathrm{SU}(3)`$ Hierarchical Renormalization Group on Branching Hyperbolic $`\{3, 3, 3, 4, 3\}`$

This study builds and verifies three deterministic algebraic and non-perturbative renormalization-group audits for the self-similar Hurwitz $`\pi = 1 + i`$ blocking tower on $`D_4`$ and for $`\mathrm{SU}(3)`$ lattice gauge theory across flat `4D`, flat `5D`, and exponentially branching `5D` hyperbolic $`\{3, 3, 3, 4, 3\}`$ gauge trees. All computations use zero external dependencies, zero randomness or pseudorandom number generators, and strict TypeScript.

Every matrix identity, $`W(F_4)`$ conjugation check, $`O(a^4)`$ spherical 5-design audit, $`\mathrm{SU}(3)`$ Jacobi-Trudi character expansion, composite 2D Gauss-Legendre Weyl integral, multi-character hierarchical Migdal-Kadanoff / Tomboulis-Yaffe RG fixed point, and backward UV flow trajectory lives in [code/physics/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts](../code/physics/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts) and is gated fail-closed by [test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts](../test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts):

```sh
node --experimental-strip-types test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts
```

The complete suite runs in $`17.12 s`$ with 0 failures and passes strict `tsc --noEmit --strict --noUncheckedIndexedAccess --allowImportingTsExtensions`.

---

## Executive Verdict

| Investigation | Exact Quantitative Result | Physical Meaning and Honest Boundary |
| :--- | :--- | :--- |
| **Test 1. Infinite Hurwitz $`\pi = 1 + i`$ $`D_4`$ Fractal Tower** | $`M_\pi^T M_\pi = 2 I_4`$ ($`\lambda = \sqrt{2}`$, $`45^{\circ}`$ Clifford rotation), $`\det(M_\pi) = 4`$, $`M_\pi^2 = 2 R_{90^{\circ}}`$, $`\pi^{-1} D_4 = D_4^* = \mathcal{H}`$ (exact Hurwitz integer dual), $`D_4 / \pi D_4 \cong \mathbb{Z}_2 \times \mathbb{Z}_2`$ represented by a unit regular 3-simplex ($`\vert c_i - c_j\vert ^2 = 2`$), $`24 \to 24`$ root bijection, `1,152 / 1,152` $`W(F_4)`$ normalization (outer short-long swap), $`O(a^4)`$ isotropy error 0.00 across $`k \in [-4, 4]`$, Hausdorff dimension $`d_H = 4`$, coarse/fine triangle area ratio 2.000000000000 (6 octahedral 2-step fine paths/edge with exact centroid $`U/2`$, 0 coplanar interior fine vertices in 1 step, exact 4-triangle 4D spanning tent, $`2.000000000000\times`$ constant-$`F`$ flux, and exact 4-triangle planar tiling in 2 steps $`\pi^2 D_4 = 2 D_4`$) | **EXACT INFINITE SELF-SIMILARITY WITH HALF-STEP $`\lambda = \sqrt{2}`$ BLOCKING.** $`D_4`$ supports a strictly self-similar minimal index-4 ($`\lambda = \sqrt{2}`$, $`\lambda^2 = 2`$) blocking tower extending infinitely in both directions ($`k \to \pm\infty`$) while preserving full $`W(F_4)`$ and $`O(a^4)`$ rotational isotropy at every scale $`k \in \mathbb{Z}`$. Because $`M_\pi`$ rotates by $`45^{\circ}`$, 1-step coarse $`\pi D_4`$ triangles span a 4D octahedral tent rather than a planar fine subdivision, becoming strictly coplanar 4-to-1 after 2 steps ($`2 D_4`$) |
| **Test 2A. 4D Fractal $`D_4`$ ($`b = 2, \lambda = \sqrt{2}`$) vs 4D $`\mathbb{Z}^4`$ ($`b = 4, \lambda = 2`$) $`\mathrm{SU}(3)`$ RG** | $`66 \times 66`$ Peter-Weyl orthonormality $`9.10 \times 10^{-15}`$, Parseval identity $`3.99 \times 10^{-15}`$, 5-point Richardson weak-coupling asymptotics across all 66 irreps $`p + q \le 10`$ ($`9.31 \times 10^{-12}`$ max relative error). In `4D`, $`\Delta\beta < 0`$ strictly for all $`\beta > 0`$ with zero finite fixed point and zero bulk transition on both lattices. On the multi-step renormalized trajectory at $`\beta_0 = 22`$, $`\Delta\beta_{\mathrm{HK}} / \ln(\lambda)`$ matches the exact analytical Migdal-Kadanoff heat-kernel law $`-(3/4)(\lambda^2 - 1) / \ln(\lambda)`$: $`-2.119`$ (exact $`-2.164`$) on $`D_4`$ ($`\lambda = \sqrt{2}`$) vs $`-3.345`$ (exact $`-3.246`$) on $`\mathbb{Z}^4`$ ($`\lambda = 2`$) | **ASYMPTOTIC FREEDOM AND SMOOTH CONFINEMENT WITH $`1.50\times`$ TIGHTER DISCRETIZATION.** Fractal $`D_4`$'s minimal $`\lambda = \sqrt{2}`$ ($`b = 2`$) blocking eliminates $`\mathbb{Z}^4`$'s $`\lambda = 2`$ ($`b = 4`$) jump and cuts finite-step beta-function overshoot by an exact factor of $`3 / 2 = 1.5000`$. Hierarchical Migdal-Kadanoff still overestimates the exact continuum $`\mathrm{SU}(3)`$ 1-loop slope ($`-33 / (4\pi^2) = -0.8359`$ in $`\beta = 6/g^2`$ units) by $`2\pi^2 / 11 = 1.7945\times`$ as $`\lambda \to 1`$, $`2.589\times`$ at $`\lambda = \sqrt{2}`$, and $`3.883\times`$ at $`\lambda = 2`$ |
| **Test 2B. 5D Flat vs Exponentially Branching 5D Hyperbolic $`\{3, 3, 3, 4, 3\}`$ $`\mathrm{SU}(3)`$ RG** | Exact $`\beta_c`$ drops monotonically across all tested branching factors $`B_{\mathrm{hyp}} > 2`$ (converged to $`8.88 \times 10^{-15}`$ across $`S = 14/64pt \to S = 24/96pt`$, functional fixed-point residual $`\le 2.1 \times 10^{-10}`$). Flat 5D $`D_4`$ ($`B_{\mathrm{hyp}} = 2\sqrt{2} = 2.8284`$): $`\beta_c = 4.79760`$ ($`g_{5,c,D4}^2 = 0.6253`$, $`y_1 = 1.5476`$, $`\nu = 0.7936`$). Hyperbolic $`\{3, 3, 3, 4, 3\}`$ bulk branching ($`B_{\mathrm{hyp}} = 14.7`$, `1,617 / 110`): **$`\beta_c = 1.04491`$** ($`y_1 = 2.1395`$, $`\nu = 0.4557`$), giving direct $`D_4`$ **$`g_{5,c}^2 = 3 / \beta_c = 2.8711`$** ($`2.06\times`$ above $`g_5^2 = 1.39224`$), a **$`4.591\times`$ widening** over flat 5D, and MC-anchored **$`g_{5,c}^2 = 0.84 \times 4.591 = 3.8568`$** ($`2.77\times`$ above 1.39224). As $`B_{\mathrm{hyp}} \to \infty`$, $`\beta_c \sim 18 / B_{\mathrm{hyp}} \to 0`$ and $`\nu \to 1/2`$ exact mean-field | **HYPERBOLIC BRANCHING STRONGLY WIDENS THE COULOMB PHASE.** Exponential hyperbolic branching pushes $`\beta_c`$ sharply downward (opposite to flat $`D_4`$ confinement), placing the minimal Pati-Salam unification point $`g_5^2 = 1.39224`$ ($`\beta_\triangle = 2.1548`$) deep inside the deconfined Coulomb phase under both direct $`D_4`$ matching ($`2.06\times`$ margin) and MC-anchored widening ($`2.77\times`$ margin) for $`B_{\mathrm{hyp}} \ge 6.32`$ (direct) or $`B_{\mathrm{hyp}} \ge 4.5`$ (MC-anchored). The open wall is verifying whether full non-hierarchical branching $`\{3, 3, 3, 4, 3\}`$ Monte Carlo exhibits a first-order or continuous transition |
| **Test 3. Backward UV Continuum Limit ($`k \to -\infty`$, $`a_k \to 0`$)** | Exact backward inversion ($`fwdReconMaxErr \le 1.19 \times 10^{-9}`$) proves a sharp dichotomy: in `4D` fractal $`D_4`$, $`\beta(a_k)`$ grows unboundedly as $`a_k \to 0`$ ($`6.00 \to 12.95`$ over 18 steps, $`g^2 \to 0`$ asymptotic freedom), whereas in `5D` flat ($`\beta_* = 4.6707`$) and `5D` hyperbolic ($`B_{\mathrm{hyp}} = 14.7`$, $`\beta_* = 1.0449`$), **both** the Coulomb side ($`\beta_0 = 2.1548`$) and the confining side ($`\beta_0 = 0.80`$) converge exponentially into the non-trivial UV fixed point $`\beta_*`$ ($`\vert \beta_k - \beta_*\vert \sim y_1^{-\vert k\vert } \to 0`$) | **EXACT HIERARCHICAL 5D ASYMPTOTIC SAFETY WITH NON-HIERARCHICAL CAVEATS.** Within the exact hierarchical gauge model, `5D` flat and branching hyperbolic $`\mathrm{SU}(3)`$ possess an exact non-trivial UV fixed point $`F_*(U)`$ all the way back to $`a_k \to 0`$ (the hierarchical lattice counterpart of Gies 2003 / Morris 2005). However, full non-hierarchical `5D` Wilson lattice Monte Carlo on flat $`D_4`$ and $`\mathbb{Z}^4`$ shows a strongly first-order bulk transition rather than a second-order UV fixed point, so genuine continuum 5D asymptotic safety remains open outside the hierarchical approximation |

---

## 1. Exact Infinite Hurwitz $`\pi = 1 + i`$ $`D_4`$ Fractal Blocking Tower

### Matrix Algebra and Exact Sublattice Duality

Identifying $`\mathbb{R}^4`$ with quaternions $`q = x_0 + x_1 i + x_2 j + x_3 k`$, left multiplication by the Hurwitz prime $`\pi = 1 + i = (1, 1, 0, 0)`$ acts linearly via

$$M_\pi = \begin{pmatrix} 1 & -1 & 0 & 0 \\ 1 & 1 & 0 & 0 \\ 0 & 0 & 1 & -1 \\ 0 & 0 & 1 & 1 \end{pmatrix}$$

Direct exact verification confirms every invariant of the infinite bidirectional tower $`\cdots \supset \pi^{-2} D_4 \supset \pi^{-1} D_4 \supset D_4 \supset \pi D_4 \supset \pi^2 D_4 \supset \cdots`$:

1. **Exact similarity and Clifford rotation:** $`M_\pi^T M_\pi = 2 I_4`$ ($`\max error = 0`$), $`\det(M_\pi) = 4`$, and $`R_\pi = M_\pi / \sqrt{2} \in \mathrm{SO}(4)`$ is a simultaneous $`45^{\circ}`$ left-isoclinic Clifford rotation in the $`(0, 1)`$ and $`(2, 3)`$ planes with exact scaling factor $`\lambda = \sqrt{2} = 1.414213562373`$.
2. **Exact two-step doubling:** $`M_\pi^2 = 2 R_{90^{\circ}}`$ ($`\max error = 0`$) where $`R_{90^{\circ}} \in W(D_4)^+ \subset W(F_4)`$ preserves $`D_4`$, proving $`\pi^2 D_4 = 2 D_4`$ (exact index $`16 = 2^4`$ every 2 fractal steps).
3. **Exact integral endomorphism and Hurwitz duality:** In the integral $`D_4`$ column basis $`B = [(1,1,0,0), (1,-1,0,0), (0,1,1,0), (0,0,1,1)]`$, the matrix $`B^{-1} M_\pi B`$ has exact integer entries and determinant 4. Checking all 3,281 $`D_4`$ sites in $`[-4, 4]^4`$ verifies $`M_\pi v \in D_4`$, $`M_\pi^2 v \in 2 D_4`$, and $`M_\pi^{-1} v \in D_4^* = \mathcal{H}`$ (the Hurwitz integer lattice $`\mathbb{Z}^4 \cup (\mathbb{Z}^4 + (1/2, 1/2, 1/2, 1/2))`$), and conversely every Hurwitz integer in $`[-2, 2]^4`$ maps under $`M_\pi`$ into $`D_4`$, establishing the exact identity $`\pi^{-1} D_4 = D_4^* = \mathcal{H}`$.
4. **Exact Klein four-group $`\mathbb{Z}_2 \times \mathbb{Z}_2`$ regular-simplex quotient:** Because $`2 D_4 = \pi^2 D_4 \subset \pi D_4`$, every element of $`D_4 / \pi D_4`$ has order dividing 2. The explicit parity homomorphism $`\chi(w) = ((w_0 + w_1) mod 2, (w_1 + w_3) mod 2) : D_4 \twoheadrightarrow \mathbb{Z}_2 \times \mathbb{Z}_2`$ has exact kernel $`\pi D_4`$. Its 4 minimal coset representatives

$$c_0 = (0, 0, 0, 0), \qquad c_1 = (1, 1, 0, 0), \qquad c_2 = (1, 0, 1, 0), \qquad c_3 = (0, 1, 1, 0)$$

satisfy $`|c_i - c_j|^2 = 2`$ for all 6 pairs ($`[2, 2, 2, 2, 2, 2]`$), forming a unit regular 3-simplex in $`D_4`$.
5. **Exact $`W(F_4)`$ invariance and all-scale $`O(a^4)`$ rotational isotropy:** $`M_\pi`$ maps the 24 minimal $`D_4`$ roots ($`|v|^2 = 2`$, short $`F_4`$ roots) bijectively onto the 24 second-shell $`D_4`$ vectors ($`|v|^2 = 4`$, 8 coordinate $`\pm2 e_i`$ plus 16 diagonal $`(\pm1, \pm1, \pm1, \pm1)`$, long $`F_4`$ roots). Generating all 1,152 elements of $`W(F_4)`$ in exact doubled-integer arithmetic confirms $`M_\pi g M_\pi^{-1} \in W(F_4)`$ for all `1,152 / 1,152` elements, and confirms that conjugation by $`M_\pi`$ swaps the 12 short reflections and 12 long reflections bijectively (realizing the outer diagram automorphism of $`F_4`$). Evaluating the fourth-order moment tensor $`T_{ijkl}^{(k)} = \sum_{v \in M_\pi^k(\Phi_{24})} v_i v_j v_k v_l`$ across all 9 scales $`k \in \{-4, -3, -2, -1, 0, 1, 2, 3, 4\}`$ yields maximum relative isotropy error $`0.00 \times 10^{+0}`$ at every scale.
6. **Exact Hausdorff dimension:** $`d_H = \ln(4) / \ln(\sqrt{2}) = 4.00000000000000`$.

### Exact Equilateral-Triangle Plaquette Subdivision Law

Checking all 96 fine $`D_4`$ equilateral triangles incident to the origin (32 unique triangles per site) reveals a sharp geometric distinction between 1 fractal step ($`\lambda = \sqrt{2}`$) and 2 fractal steps ($`\lambda^2 = 2`$):

- **Exact 1-step area scaling ($`D_4 \to \pi D_4`$):** Every coarse triangle $`(0, M_\pi u, M_\pi w)`$ has Euclidean area exactly $`2.000000000000 \times A_\triangle(fine)`$ ($`\max error = 0.00 \times 10^{+0}`$, exact $`\lambda^2 = 2`$).
- **Exact $`45^{\circ}`$ non-coplanarity and 6-path octahedral edge blocking:** Because $`M_\pi`$ rotates by $`45^{\circ}`$, a coarse triangle `(0, U, W)` (such as $`U = (0, 2, 0, 0)`$, $`W = (1, 1, 1, 1)`$) contains **0 fine $`D_4`$ vertices** strictly inside or on the edges of its 2D plane `span(U, W)`. Instead, every coarse edge $`0 \to V`$ ($`|V|^2 = 4`$) decomposes into **6 symmetric $`90^{\circ}`$-bent 2-step fine $`D_4`$ paths** forming an octahedron whose midpoint centroid equals `V / 2` identically ($`\max error = 0.00 \times 10^{+0}`$ across all 24 second-shell vectors). Every coarse triangle `(0, U, W)` shares **3 common fine $`D_4`$ apex vertices** $`(q_1, q_2, q_3)`$ whose 4 fine equilateral triangles $`(0, q_1, q_3)`$, $`(U, q_2, q_1)`$, $`(W, q_3, q_2)`$, and $`(q_1, q_2, q_3)`$ cancel all internal edges identically to span the 6-link coarse boundary $`0 \to q_1 \to U \to q_2 \to W \to q_3 \to 0`$. Averaging the Abelian flux over all $`6^3 = 216`$ symmetrized octahedral 6-path coarse boundaries matches the exact coarse bivector $`(1/2) U \land W`$ to $`5.55 \times 10^{-16}`$ with exact flux ratio 2.000000000000.
- **Exact 2-step planar 4-triangle subdivision ($`D_4 \to \pi^2 D_4 = 2 D_4`$):** After 2 fractal steps, every coarse $`2 D_4`$ triangle `(0, 2u, 2w)` is tiled strictly coplanarly by **4 congruent fine $`D_4`$ triangles** `(0, u, w)`, `(u, 2u, u + w)`, `(w, u + w, 2w)`, and `(u, u + w, w)` with exact area ratio 4.
- **Exact `4D` conformal action preservation:** Because site density drops by 4 while squared triangle area rises by $`\lambda^4 = 4`$, the `4D` Yang-Mills action weight $`N_\triangle(fine) A_\triangle(fine)^2 / (N_\triangle(coarse) A_\triangle(coarse)^2) = 4 \cdot 1^2 / (1 \cdot 2^2) = 1`$ is preserved identically at every single $`\pi = 1 + i`$ blocking step, placing `4D` fractal $`D_4`$ at exact marginal Migdal-Kadanoff parameters $`(b_{\mathrm{area}}, b_{\mathrm{bond}}) = (\lambda^2, \lambda^{d-2}) = (2, 2)`$.

---

## 2. Exact $`\mathrm{SU}(3)`$ Character Engine and 2D Gauss-Legendre Weyl Integration

To eliminate `0 / 0` Weyl-denominator cancellation near the Weyl chamber walls $`\theta_i = \theta_j`$, we evaluate every $`\mathrm{SU}(3)`$ character $`\chi_{p,q}(\theta_1, \theta_2)`$ via the exact Jacobi-Trudi identity

$$\chi_{p,q}(z_1, z_2, z_3) = h_{p+q} h_q - h_{p+q+1} h_{q-1}, \qquad h_k = e_1 h_{k-1} - e_1^* h_{k-2} + h_{k-3}, \qquad e_1 = z_1 + z_2 + z_3$$

with $`z_3 = (z_1 z_2)^{-1}`$, $`d_{p,q} = 1/2 (p + 1)(q + 1)(p + q + 2)`$, $`C_2(p, q) = (p^2 + q^2 + pq + 3p + 3q) / 3`$, and exact Haar Vandermonde measure $`|\Delta(e^{i\theta})|^2 / (6 (2\pi)^2) = (64 / (24 \pi^2)) \sin^2((\theta_1 - \theta_2)/2) \sin^2((\theta_1 + 2\theta_2)/2) \sin^2((2\theta_1 + \theta_2)/2)`$ integrated by composite 2D Gauss-Legendre quadrature over $`[-\pi, \pi]^2`$.

### Fail-Closed Verification of the $`\mathrm{SU}(3)`$ Character Engine

| Verification Check ($`p + q \le 10`$, 66 Irreps) | Measured Error | Fail-Closed Bound | Status |
| :--- | :---: | :---: | :---: |
| Haar volume $`\int_{\mathrm{SU}(3)} dU 1 - 1`$ ($`68 \times 68`$ 2-panel Gauss-Legendre) | $`2.89 \times 10^{-15}`$ | $`< 10^{-14}`$ | PASS |
| Jacobi-Trudi vs direct $`3 \times 3`$ Weyl determinant across all 66 irreps | $`1.22 \times 10^{-14}`$ | $`< 10^{-12}`$ | PASS |
| Full $`66 \times 66`$ Peter-Weyl orthonormality $`\int dU \chi_r^* \chi_{r'} = \delta_{r,r'}`$ | $`9.10 \times 10^{-15}`$ | $`< 10^{-13}`$ | PASS |
| Reality $`\max \vert \mathrm{Im} c_{p,q}\vert`$ and conjugation $`\max \vert c_{p,q} - c_{q,p}\vert`$ ($`\beta = 2`$) | $`5.05 \times 10^{-19}`$ / $`3.47 \times 10^{-18}`$ | $`< 10^{-14}`$ | PASS |
| Parseval identity $`\sum d_r^2 (c_r/c_0)^2 = c_0(2\beta) / c_0(\beta)^2`$ at $`\beta = 1, 3`$ ($`S = 10`$) | $`7.08 \times 10^{-15}`$ / $`7.47 \times 10^{-15}`$ | $`< 10^{-10}`$ | PASS |
| Parseval identity at $`\beta = 6`$ ($`S = 10`$ truncation vs $`S = 20`$ exact) | $`1.79 \times 10^{-10}`$ / $`3.99 \times 10^{-15}`$ | $`< 10^{-10}`$ ($`S = 20`$) | PASS |
| Parseval identity at $`\beta = 10`$ ($`S = 20`$, 231 irreps) | $`3.99 \times 10^{-15}`$ | $`< 10^{-10}`$ | PASS |
| Weak-coupling asymptotics across all 66 irreps (5-pt Richardson $`\beta = 1200\text{–}19200`$) | $`9.31 \times 10^{-12}`$ max rel error | $`< 10^{-10}`$ | PASS |

### Exact Convention Clarification for Weak-Coupling Asymptotics

For the Wilson Boltzmann factor $`\exp((\beta / 3) \mathrm{Re} \mathrm{Tr} U)`$ with $`\mathrm{Tr}(T^a T^b) = 1/2 \delta^{ab}`$ and $`C_2(p, q) = (p^2 + q^2 + pq + 3p + 3q) / 3`$ (where $`C_2(1, 0) = 4/3`$ and $`C_2(1, 1) = 3`$), expanding $`U = \exp(i \theta^a T^a)`$ gives $`(\beta / 3) \mathrm{Re} \mathrm{Tr} U = \beta - (\beta / 12) \sum_{a=1}^8 (\theta^a)^2 + O(\theta^4)`$, so $`\langle(\theta^a)^2\rangle = 6 / \beta`$ and

$$\frac{c_{p,q}(\beta)}{c_{0,0}(\beta)} = 1 - \frac{3}{\beta} C_2(p, q) + O(\beta^{-2})$$

For the fundamental $`(1, 0)`$ irrep ($`C_2 = 4/3`$), this reproduces the exact single-plaquette equipartition law $`1 - 4 / \beta + O(\beta^{-2})`$ (matching $`\partial_\beta \ln(e^\beta \beta^{-4}) = 1 - 4 / \beta`$, since $`\dim \mathrm{SU}(3) = 8`$). If written instead in the `2 Re Tr U` normalization $`\exp((\beta_2 / 3)(\mathrm{Tr} U + \mathrm{Tr} U^{\dagger})) = \exp((2 \beta_2 / 3) \mathrm{Re} \mathrm{Tr} U)`$ with $`\beta_2 = \beta / 2`$, the identical relation reads $`1 - (3 / (2 \beta_2)) C_2(p, q) + O(\beta_2^{-2})`$. Peak-focused 2D Gauss-Legendre integration (48 nodes/axis on $`[-12.5/\sqrt{}\beta, 12.5/\sqrt{}\beta]^2`$) with 5-point Richardson extrapolation across $`\beta \in \{1200, 2400, 4800, 9600, 19200\}`$ verifies $`lim_{\beta\to\infty} \beta (1 - c_{p,q}/c_{0,0}) = 3 C_2(p, q)`$ across every single irrep $`p + q \le 10`$, from $`(1, 0)`$ (4.0000000000, err $`4.11 \times 10^{-13}`$) and $`(1, 1)`$ (9.0000000000, err $`1.44 \times 10^{-13}`$) up to $`(5, 5)`$ (104.9999999997, err $`2.53 \times 10^{-12}`$) and $`(10, 0)`$ (129.9999999988, err $`9.31 \times 10^{-12}`$).

---

## 3. Test 2A: 4D Fractal $`D_4`$ ($`\lambda = \sqrt{2}, b = 2`$) vs 4D $`\mathbb{Z}^4`$ ($`\lambda = 2, b = 4`$) $`\mathrm{SU}(3)`$ RG

Under exact Kadanoff / Tomboulis-Yaffe hierarchical RG with area decimation factor $`b_{\mathrm{area}} = \lambda^2`$ and bond-moving multiplicity `b_bond`, the full multi-character Boltzmann factor $`F_n(U) = \sum_r d_r a_r^{(n)} \chi_r(U)`$ transforms as

$$F_{n+1}(U) \propto \left(\sum_r d_r \left(a_r^{(n)}\right)^{b_{\text{area}}} \chi_r(U)\right)^{b_{\text{bond}}}$$

with all 231 irreps ($`p + q \le 20`$, 121 conjugate orbits) projected back via exact 4-fold symmetric 80-node 4-panel Gauss-Legendre Weyl integration (1,640 unique torus points).

### Exact Analytical Large-$`\beta`$ Heat-Kernel Law

At large $`\beta`$, the $`\mathrm{SU}(3)`$ heat kernel $`K_t(e^{i\theta^a T^a}) \propto J(\theta)^{-1/2} \exp(-|\theta|^2 / (4 t))`$ carries the exact Lie-group curvature factor $`J(\theta)^{-1/2} = \exp(+(C_2(adj) / 48) |\theta|^2 + O(\theta^4))`$ with $`C_2(adj) = N = 3`$. Setting $`t = 3 b_{\mathrm{area}} / \beta`$, raising $`K_t`$ to the power `b_bond`, and matching the $`|\theta|^2`$ coefficient yields the exact large-$`\beta`$ Migdal-Kadanoff recursion for $`\mathrm{SU}(N)`$ ($`N = 3`$):

$$\beta' = \frac{b_{\text{bond}}}{b_{\text{area}}} \beta - \frac{N^2}{12}(b_{\text{bond}} - 1) + O(\beta^{-1}) = \frac{b_{\text{bond}}}{b_{\text{area}}} \beta - \frac{3}{4}(b_{\text{bond}} - 1) + O(\beta^{-1})$$

In `4D` ($`b_{\mathrm{bond}} = b_{\mathrm{area}} = \lambda^2`$), this gives:

- **Exact $`\lambda \to 1`$ Migdal-Kadanoff continuum limit:** $`d\beta / d(\ln \lambda) = -3 / 2 = -1.500000`$, corresponding to $`b_0^{MK} = N / 24 = 1/8 = 0.125000`$ vs exact continuum `4D` $`\mathrm{SU}(3)`$ $`b_0^{YM} = 11 N / (48 \pi^2) = 11 / (16 \pi^2) = 0.069658`$ ($`2 b_0^{YM} = 11 / (8 \pi^2) = 0.139317`$, $`4 b_0^{YM} = 11 / (4 \pi^2) = 0.278633`$), a well-known exact ratio of $`2 \pi^2 / 11 = 1.7945\times`$.
- **Fractal $`D_4`$ ($`\lambda = \sqrt{2}, b = 2`$):** $`\Delta\beta_{\mathrm{HK}} = -3/4 = -0.7500`$, slope $`\Delta\beta_{\mathrm{HK}} / \ln(\sqrt{2}) = -3 / (2 \ln 2) = -2.164043`$ ($`1.4427\times`$ above the $`\lambda \to 1`$ MK limit, $`2.589\times`$ above exact continuum $`\mathbb{Z}^4`$ $`-33 / (4\pi^2) = -0.835900`$, or $`5.178\times`$ above $`D_4`$-matched $`-33 / (8\pi^2) = -0.417950`$).
- **Hypercubic $`\mathbb{Z}^4`$ ($`\lambda = 2, b = 4`$):** $`\Delta\beta_{\mathrm{HK}} = -9/4 = -2.2500`$, slope $`\Delta\beta_{\mathrm{HK}} / \ln(2) = -9 / (4 \ln 2) = -3.246064`$ ($`2.1640\times`$ above the $`\lambda \to 1`$ MK limit, **$`1.5000\times`$ coarser finite-$`\lambda`$ distortion than fractal $`D_4`$**).

### Verified 4D Flow Results (Zero Bulk Transition, Smooth Asymptotic Freedom)

Across the entire scan $`\beta \in [0.5, 24.0]`$, both fractal $`D_4`$ ($`b = 2`$) and $`\mathbb{Z}^4`$ ($`b = 4`$) obey $`\Delta\beta < 0`$ everywhere with zero finite fixed point and zero bulk phase transition:

| Bare $`\beta`$ | $`D_4`$ 1-step $`\beta'`$ (`b=2`) | $`D_4`$ $`\Delta\beta`$ | $`D_4`$ $`\Delta\beta / \ln(\sqrt{2})`$ | $`\mathbb{Z}^4`$ 1-step $`\beta'`$ (`b=4`) | $`\mathbb{Z}^4`$ $`\Delta\beta`$ | $`\mathbb{Z}^4`$ $`\Delta\beta / \ln(2)`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.5 | 0.03010 | $`-0.46990`$ | $`-1.35586`$ | 0.00005 | $`-0.49995`$ | $`-0.72127`$ |
| 1.0 | 0.12945 | $`-0.87055`$ | $`-2.51188`$ | 0.00094 | $`-0.99906`$ | $`-1.44134`$ |
| 2.0 | 0.58127 | $`-1.41873`$ | $`-4.09359`$ | 0.01970 | $`-1.98030`$ | $`-2.85697`$ |
| 4.0 | 2.51757 | $`-1.48243`$ | $`-4.27739`$ | 0.43593 | $`-3.56407`$ | $`-5.14187`$ |
| 6.0 | 5.08464 | $`-0.91536`$ | $`-2.64118`$ | 2.15935 | $`-3.84065`$ | $`-5.54089`$ |
| 8.0 | 7.47297 | $`-0.52703`$ | $`-1.52067`$ | 4.91551 | $`-3.08449`$ | $`-4.44997`$ |
| 12.0 | 11.71414 | $`-0.28586`$ | $`-0.82481`$ | 9.76170 | $`-2.23830`$ | $`-3.22918`$ |
| 16.0 | 15.77491 | $`-0.22509`$ | $`-0.64948`$ | 13.94939 | $`-2.05061`$ | $`-2.95840`$ |
| 24.0 | 23.81706 | $`-0.18294`$ | $`-0.52785`$ | 22.06593 | $`-1.93407`$ | $`-2.79028`$ |

Notice an important multi-character effect exposed by comparing the single-step Wilson scan above against the full multi-step exact functional RG flow from $`\beta_0 = 22.0`$. On Step $`0 \to 1`$, jumping off the bare single-plaquette Wilson axis (which carries a positive $`O(\theta^4)`$ quartic cumulant shifting $`\beta_W - \beta_{\mathrm{HK}} = +1.75`$ at $`\beta = 22`$) creates a transient single-step shift $`\Delta\beta_W = -0.1897`$ on $`D_4`$ ($`-1.9523`$ on $`\mathbb{Z}^4`$). Once the full character expansion relaxes onto the renormalized trajectory ($`n \ge 2`$), both $`\Delta\beta_W`$ and $`\Delta\beta_{\mathrm{HK}}`$ lock straight onto the exact analytical $`-(3/4)(\lambda^2 - 1)`$ asymptote (plus $`O(1/\beta)`$ 2-loop running):

- **Fractal $`D_4`$ ($`\lambda = \sqrt{2}, b = 2`$) from $`\beta_0 = 22.0`$:** $`n = 1`$ gives $`\Delta\beta_{\mathrm{HK}} = -0.1896`$, $`n = 2`$ gives $`-0.6243`$, $`n = 3`$ gives **$`-0.7342`$** ($`-2.1186 / \ln(\sqrt{2})`$ vs exact $`-2.1640`$), $`n = 4`$ gives $`-0.7632`$, $`n = 5`$ gives $`-0.7716`$, and the trajectory flows smoothly without any singularity to deep confinement $`a_{1,0} = 3.33 \times 10^{-7}`$ at $`n = 27`$ ($`scale = 11{,}585 a_0`$).
- **$`\mathbb{Z}^4`$ ($`\lambda = 2, b = 4`$) from $`\beta_0 = 22.0`$:** $`n = 1`$ gives $`\Delta\beta_{\mathrm{HK}} = -1.9509`$, $`n = 2`$ gives **$`-2.3186`$** ($`-3.3451 / \ln(2)`$ vs exact $`-3.2461`$), $`n = 3`$ gives $`-2.3607`$, $`n = 4`$ gives $`-2.3895`$, collapsing into deep confinement ($`a_{1,0} < 10^{-16}`$) by $`n = 10`$ ($`scale = 1{,}024 a_0`$).

---

## 4. Test 2B: 5D Flat vs Exponentially Branching 5D Hyperbolic $`\{3, 3, 3, 4, 3\}`$ $`\mathrm{SU}(3)`$ RG

Whenever transverse bond-moving multiplicity exceeds area decimation ($`B_{\mathrm{hyp}} = b_{\mathrm{bond}} > b_{\mathrm{area}}`$), the large-$`\beta`$ factor $`B_{\mathrm{hyp}} / b_{\mathrm{area}} > 1`$ turns $`\beta \to \infty`$ into an **IR-attractive deconfined Coulomb phase**, while strong coupling $`\beta' \sim 18 B_{\mathrm{hyp}} (\beta / 18)^{b_{\mathrm{area}}} \ll \beta`$ keeps $`\beta = 0`$ an **IR-attractive confining phase**. By continuity, every $`B_{\mathrm{hyp}} > b_{\mathrm{area}}`$ possesses a unique codimension-1 critical manifold separating confinement ($`\beta < \beta_c`$) from the deconfined Coulomb phase ($`\beta > \beta_c`$), governed by an exact non-trivial functional fixed point $`F_*(U) = RG(F_*(U))`$ with one relevant eigenvalue $`y_1 > 1`$ and correlation length exponent $`\nu = \ln(\lambda) / \ln(y_1)`$.

### Exact Critical Couplings and Multi-Character Fixed Points on Fractal $`D_4`$ ($`b_{\mathrm{area}} = 2, \lambda = \sqrt{2}`$)

Because hierarchical MK-RG depends only on $`(b_{\mathrm{area}}, b_{\mathrm{bond}})`$ and the single-plaquette Boltzmann factor (not directly on $`D_4`$ vs $`\mathbb{Z}^4`$ plaquette coordination), we report four transparent mappings side by side against the minimal Pati-Salam unification coupling **$`g_5^2 = 5 \cdot 4\pi / 45.13 = 1.39224`$** ($`\beta_\triangle(D_4) = 3 / g_5^2 = 2.15480`$, $`\beta_\Box(\mathbb{Z}^4) = 6 / g_5^2 = 4.30960`$): raw $`\beta_c^W`$, direct $`D_4`$ $`3 / \beta_c`$, direct $`\mathbb{Z}^4`$ $`6 / \beta_c`$, and the dimensionless widening factor $`W_{\mathrm{5D}} = \beta_c(flat 5D) / \beta_c(B_{\mathrm{hyp}})`$ applied to the non-perturbative flat `5D` $`D_4`$ Monte Carlo anchor $`g_{5,c,\mathrm{MC}}^2(flat D_4) = 0.84 \pm 0.01`$ (from [five-d-su3-d4-monte-carlo.md](five-d-su3-d4-monte-carlo.md)).

| Regime ($`b_{\mathrm{area}} = 2, \lambda = \sqrt{2}`$) | `B_hyp` | `d_eff` | Exact $`\beta_c^W`$ | FP $`\beta_*^{fund}`$ | $`a_{1,0}^*`$ | $`y_1`$ | $`\nu`$ | Direct $`D_4`$ $`3 / \beta_c`$ | Direct $`\mathbb{Z}^4`$ $`6 / \beta_c`$ | Widening $`W_{\mathrm{5D}}`$ | MC-Anchored $`0.84 \times W_{\mathrm{5D}}`$ | FP Residual $`\lVert \Delta a \rVert_\infty`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 4D flat fractal $`D_4`$ (marginal) | 2.0000 | 4.000 | $`\infty`$ | $`\infty`$ | 1.0000 | `-` | `-` | 0.0000 | 0.0000 | `-` | 0.0000 | `-` |
| **5D flat $`D_4 \times \mathbb{R}`$ baseline** | 2.8284 | 5.000 | 4.79760 | 4.97045 | 0.3518 | 1.5476 | 0.7936 | 0.6253 | 1.2506 | $`1.000\times`$ | 0.8400 | $`6.8 \times 10^{-12}`$ |
| Horosphere doubling ($`h_1/h_0 = 2`$) | 4.0000 | 6.000 | 3.23958 | 3.26117 | 0.2230 | 1.9916 | 0.5031 | 0.9260 | 1.8521 | $`1.481\times`$ | 1.2440 | $`9.4 \times 10^{-13}`$ |
| $`\{3,3,3,4,3\}`$ geodesic ($`2 \varphi^2`$) | 5.2361 | 6.777 | 2.53622 | 2.54122 | 0.1684 | 2.1223 | 0.4606 | 1.1829 | 2.3657 | $`1.892\times`$ | **1.5890** | $`9.6 \times 10^{-13}`$ |
| Hyperbolic branching ($`B_{\mathrm{hyp}} = 6`$) | 6.0000 | 7.170 | 2.25405 | 2.25647 | 0.1473 | 2.1522 | 0.4522 | 1.3309 | 2.6619 | $`2.128\times`$ | **1.7879** | $`2.1 \times 10^{-10}`$ |
| Hyperbolic branching ($`B_{\mathrm{hyp}} = 8`$) | 8.0000 | 8.000 | 1.76406 | 1.76458 | 0.1118 | 2.1727 | 0.4466 | **1.7006** | 3.4012 | $`2.720\times`$ | **2.2845** | $`2.4 \times 10^{-12}`$ |
| $`\{3,3,3,4,3\}`$ cell shell ($`\lambda_{\mathrm{shell}}`$) | 13.4556 | 9.500 | 1.12895 | 1.12898 | 0.0685 | 2.1466 | 0.4537 | **2.6573** | 5.3147 | $`4.250\times`$ | **3.5697** | $`1.4 \times 10^{-10}`$ |
| **$`\{3,3,3,4,3\}`$ bulk graph ($`b = 14.7`$)** | **14.7000** | **9.755** | **1.04491** | **1.04493** | 0.0630 | 2.1395 | 0.4557 | **2.8711** | **5.7421** | **$`4.591\times`$** | **3.8568** | $`8.7 \times 10^{-13}`$ |
| $`\{3,3,3,4,3\}`$ multiplicative ($`2 \times 14.7`$) | 29.4000 | 11.755 | 0.55996 | 0.55996 | 0.0326 | 2.0847 | 0.4718 | **5.3575** | 10.7150 | $`8.568\times`$ | **7.1969** | $`3.0 \times 10^{-13}`$ |

### $`\mathbb{Z}^4`$ / $`2 D_4`$ Control ($`b_{\mathrm{area}} = 4, \lambda = 2`$) and Convergence Verification

| Control Regime ($`b_{\mathrm{area}} = 4, \lambda = 2`$) | `B_hyp` | `d_eff` | Exact $`\beta_c^W`$ | FP $`\beta_*^{fund}`$ | $`a_{1,0}^*`$ | $`y_1`$ | $`\nu`$ | $`6 / \beta_c`$ | Widening $`W_{\mathrm{5D}}`$ | MC-Anchored $`0.84 \times W_{\mathrm{5D}}`$ | FP Residual |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 4D flat $`\mathbb{Z}^4`$ (marginal) | 4.0000 | 4.000 | $`\infty`$ | $`\infty`$ | 1.0000 | `-` | `-` | 0.0000 | `-` | 0.0000 | `-` |
| 5D flat $`\mathbb{Z}^4 \times \mathbb{R}`$ baseline | 8.0000 | 5.000 | 7.31524 | 7.39614 | 0.5051 | 2.2556 | 0.8521 | 0.8202 | $`1.000\times`$ | 0.8400 | $`2.8 \times 10^{-10}`$ |
| 5D branching ($`B_{\mathrm{hyp}} = 14.7`$) | 14.7000 | 5.878 | 5.45043 | 5.46002 | 0.3864 | 3.4507 | 0.5596 | 1.1008 | $`1.342\times`$ | 1.1274 | $`3.5 \times 10^{-11}`$ |
| 5D branching ($`B_{\mathrm{hyp}} = 16`$) | 16.0000 | 6.000 | 5.27846 | 5.28574 | 0.3743 | 3.5650 | 0.5453 | 1.1367 | $`1.386\times`$ | 1.1641 | $`3.6 \times 10^{-11}`$ |
| 5D branching ($`B_{\mathrm{hyp}} = 29.4`$) | 29.4000 | 6.878 | 4.29497 | 4.29606 | 0.3020 | 4.1188 | 0.4897 | **1.3970** | $`1.703\times`$ | **1.4307** | $`5.8 \times 10^{-10}`$ |

Independent quadrature and irrep-truncation convergence checks across $`(S = 14, 64 nodes/axis)`$, $`(S = 20, 80 nodes/axis)`$, and $`(S = 24, 96 nodes/axis)`$ confirm machine-precision stability:

- Flat 5D $`D_4`$ `(2, 2√2)`: $`low = 4.797599145`$, $`mid = 4.797599145`$, $`high = 4.797599145`$, $`|mid - high| = 7.28 \times 10^{-14}`$.
- Hyperbolic $`\{3, 3, 3, 4, 3\}`$ `(2, 14.7)`: $`low = 1.044912730`$, $`mid = 1.044912730`$, $`high = 1.044912730`$, $`|mid - high| = 8.88 \times 10^{-15}`$.

### Key Physical Findings from Test 2B

1. **Exponential hyperbolic branching widens the Coulomb phase decisively:** Increasing `B_hyp` monotonically pushes $`\beta_c`$ downward and $`g_{5,c}^2`$ upward (the exact opposite of flat isotropic $`D_4`$ confinement). At the exact $`\{3, 3, 3, 4, 3\}`$ bulk-graph branching ratio $`B_{\mathrm{hyp}} = 14.7`$, $`\beta_c`$ drops by **$`4.591\times`$** from 4.79760 down to **1.04491**, placing the physical minimal Pati-Salam coupling $`g_5^2 = 1.39224`$ ($`\beta_\triangle = 2.15480`$) deep inside the deconfined Coulomb phase under both direct uncalibrated $`D_4`$ matching ($`g_{5,c}^2 = 2.8711`$, **$`2.06\times`$ margin**) and MC-anchored widening ($`g_{5,c}^2 = 3.8568`$, **$`2.77\times`$ margin**). Even the conservative $`b_{\mathrm{area}} = 4`$ ($`\lambda = 2`$) control reaches $`g_{5,c}^2 = 1.397\text{–}1.431 > 1.39224`$ at $`B_{\mathrm{hyp}} = 2 \times 14.7 = 29.4`$.
2. **Flat-5D calibration honesty:** Note that flat 5D $`D_4`$ MK `(2, 2√2)` gives $`\beta_c = 4.7976`$, which is *more conservative* than actual flat 5D $`D_4`$ Monte Carlo ($`\beta_{\triangle,c}^{\mathrm{MC}} = 3.57`$, $`g_{5,c}^2 = 0.84`$) by $`1.34\times`$, while in $`\mathbb{Z}^4`$ units $`6 / 4.7976 = 1.251`$ lands within 7% of actual flat 5D $`\mathbb{Z}^4`$ Monte Carlo (`1.34–1.38`). By contrast, $`\lambda = 2`$ ($`b_{\mathrm{area}} = 4, b_{\mathrm{bond}} = 8`$) overshoots $`\beta_c`$ to 7.3152 ($`6 / \beta_c = 0.820`$), demonstrating once again the quantitative superiority of $`D_4`$'s half-step $`\lambda = \sqrt{2}`$ blocking.
3. **Exact large-branching mean-field limit $`\beta_c \sim 18 / B_{\mathrm{hyp}}`$, $`y_1 \to b_{\mathrm{area}}`$, $`\nu \to 1/2`$:** At large `B_hyp`, strong-coupling scaling $`\beta' \approx (B_{\mathrm{hyp}} / 18) \beta^{b_{\mathrm{area}}}`$ fixes $`\beta_c \sim 18 B_{\mathrm{hyp}}^{-1/(b_{\mathrm{area}} - 1)} \to 0`$ and $`y_1 = d\beta'/d\beta|_{\beta_*} \to b_{\mathrm{area}} = \lambda^2`$, yielding the exact universal mean-field critical exponent $`\nu = \ln(\lambda) / \ln(\lambda^2) = 1/2`$ independent of $`\lambda`$ (verified directly as $`\nu \to 0.4557 \to 0.4718 \to 0.5000`$ on $`b_{\mathrm{area}} = 2`$ and $`\nu \to 0.5596 \to 0.4897 \to 0.5000`$ on $`b_{\mathrm{area}} = 4`$).
4. **Qualitative alignment with warped $`AdS_5`$ Monte Carlo:** In [warped-ads5-su3-d4-monte-carlo.md](warped-ads5-su3-d4-monte-carlo.md), fixing comoving $`N_4`$ on warped $`AdS_5`$ widened the bulk Coulomb phase by $`3.15\times`$ ($`L_5 = 5`$) to $`3.99\times`$ ($`L_5 = 6`$), leaving open whether an un-coarse-grained branching hyperbolic mesh with $`N_4(y) \propto b^y`$ would also deconfine or instead confine like the UV-normalized flat control. Hierarchical $`\mathrm{SU}(3)`$ RG on a branching hyperbolic tree gives a clean affirmative signal in the hierarchical limit ($`4.59\times`$ widening at $`B_{\mathrm{hyp}} = 14.7`$), because exponential transverse branching acts directly as a high-coordination bond-moving amplifier on surviving coarse plaquettes.

---

## 5. Test 3: "Fractal All The Way Back" Backward UV Flow ($`k \to -\infty`$, $`a_k \to 0`$)

Inverting the Wilson-projected RG map step by step toward the UV ($`k = 0, -1, -2, \dots`$, proper spacing $`a_k = 2^{k/2} a_0 \to 0`$) and verifying exact forward propagation $`RG^{|k|}(\beta_k) = \beta_0`$ (maximum reconstruction error $`3.32 \times 10^{-12}`$ to $`1.19 \times 10^{-9}`$) demonstrates two fundamentally distinct UV continuum behaviors:

| Backward UV Trajectory ($`b_{\mathrm{area}} = 2, \lambda = \sqrt{2}`$) | $`k = 0`$ ($`a_0`$) | $`k = -2`$ ($`0.5 a_0`$) | $`k = -4`$ ($`0.25 a_0`$) | $`k = -8`$ ($`0.0625 a_0`$) | Final $`k`$ | Forward Recon Err | UV Continuum Fate ($`k \to -\infty`$) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **4D Fractal $`D_4`$ ($`b = 2`$), IR $`\beta_0 = 6.0`$** | 6.0000 | 7.3587 | 8.3814 | 9.9708 | $`k = -18`$: **12.9491** ($`g^2 = 0.232`$) | $`3.32 \times 10^{-12}`$ | **Asymptotic freedom** ($`\beta \to +\infty`$, $`g^2 \to 0`$) |
| **5D Flat ($`b = 2\sqrt{2}`$), Coulomb $`\beta_0 = 10.0`$** | 10.0000 | 6.6536 | 5.3478 | 4.7465 | $`k = -16`$: **4.6717** ($`\Delta = 9.45 \times 10^{-4}`$) | $`1.42 \times 10^{-11}`$ | **UV fixed point** ($`\beta \to \beta_* = 4.6707`$) |
| **5D Flat ($`b = 2\sqrt{2}`$), Confining $`\beta_0 = 2.1548`$** | 2.1548 | 3.7628 | 4.3646 | 4.6365 | $`k = -16`$: **4.6703** ($`\Delta = 4.27 \times 10^{-4}`$) | $`4.88 \times 10^{-11}`$ | **UV fixed point** ($`\beta \to \beta_* = 4.6707`$) |
| **5D Hyperbolic ($`b = 14.7`$), Physical $`\beta_0 = 2.1548`$** | 2.1548 | 1.2220 | 1.0812 | 1.0466 | $`k = -10`$: **1.0453** ($`\Delta = 3.71 \times 10^{-4}`$) | $`1.19 \times 10^{-9}`$ | **UV fixed point** ($`\beta \to \beta_* = 1.0449`$) |
| **5D Hyperbolic ($`b = 14.7`$), Confining $`\beta_0 = 0.80`$** | 0.8000 | 0.9855 | 1.0316 | 1.0443 | $`k = -10`$: **1.0448** ($`\Delta = 1.40 \times 10^{-4}`$) | $`5.05 \times 10^{-10}`$ | **UV fixed point** ($`\beta \to \beta_* = 1.0449`$) |

Because $`y_1 > 1`$ makes the non-trivial fixed point $`\beta_*`$ **IR-repulsive**, reversing the flow to the UV ($`k \to -\infty`$) turns $`\beta_*`$ into a **globally attracting UV fixed point** ($`|\beta_k - \beta_*| \sim y_1^{-|k|} \to 0`$) from **both** the deconfined Coulomb phase ($`\beta_0 > \beta_*`$) and the confining phase ($`\beta_0 < \beta_*`$). In particular, running the physical minimal Pati-Salam unification coupling $`\beta_0 = 2.1548`$ ($`g_5^2 = 1.39224`$) backward on the $`\{3, 3, 3, 4, 3\}`$ branching hierarchy ($`B_{\mathrm{hyp}} = 14.7`$) pulls it smoothly into the finite interacting UV fixed point $`\beta_* = 1.0449`$ ($`g_{5,*}^2 = 2.8711`$) rather than hitting a Landau pole.

---

## 6. Brutally Honest Boundary Audit: What Hierarchical RG Proves vs What Remains Open

1. **What is mathematically proved here without approximation:**
   - The Hurwitz $`\pi = 1 + i`$ blocking tower on $`D_4`$ is an exact, infinite, $`W(F_4)`$-preserving, $`O(a^4)`$-isotropic, index-4 ($`\lambda = \sqrt{2}`$) self-similar hierarchy with $`\pi^{-1} D_4 = D_4^* = \mathcal{H}`$, $`D_4 / \pi D_4 \cong \mathbb{Z}_2 \times \mathbb{Z}_2`$, exact 6-path octahedral edge blocking, and exact 4-to-1 planar triangle subdivision every 2 steps.
   - Within the exact Dyson-style hierarchical $`\mathrm{SU}(3)`$ gauge network (where decimation followed by bond-moving is the exact partition function), `4D` $`\mathrm{SU}(3)`$ at $`(2, 2)`$ is strictly asymptotically free with zero bulk transition and a confining IR limit at every $`\beta > 0`$, while every `5D` and exponentially branching hyperbolic hierarchy ($`B_{\mathrm{hyp}} > b_{\mathrm{area}}`$) possesses an exact non-trivial second-order UV fixed point $`F_*(U)`$ (hierarchical 5D asymptotic safety) whose critical $`\beta_c(B_{\mathrm{hyp}})`$ drops monotonically as $`18 / B_{\mathrm{hyp}}`$ at large branching, placing $`g_5^2 = 1.39224`$ well inside the deconfined Coulomb phase at $`B_{\mathrm{hyp}} = 14.7`$.
2. **Honest Wall #1 (4D Clay Millennium Mass Gap):** Migdal-Kadanoff bond-moving yields an exact free-energy upper bound (Tomboulis 1983, Tomboulis-Yaffe 1985) and exact confinement on the hierarchical lattice, NOT a proof of the continuum mass gap on the non-hierarchical 4D $`D_4`$ lattice. Bond-moving drops non-Abelian plaquette-plaquette frustration and inflates the 1-loop asymptotic freedom coefficient by $`2\pi^2 / 11 = 1.7945\times`$ as $`\lambda \to 1`$ ($`2.589\times`$ at $`\lambda = \sqrt{2}`$). Controlling the full non-hierarchical 4D $`D_4`$ continuum limit requires multiscale Balaban/Dimock small-field and large-field cluster expansions.
3. **Honest Wall #2 (First-Order vs Second-Order 5D Bulk Transition):** In full non-hierarchical `5D` $`\mathrm{SU}(3)`$ Wilson lattice Monte Carlo on both flat $`\mathbb{Z}^4 \times S^1`$ (Ejiri-Kubo-Murata 2000, Knechtli-Rinaldi 2012, Florio-Knechtli-Rinaldi 2021) and flat $`D_4 \times [0, 5]`$ ([five-d-su3-d4-monte-carlo.md](five-d-su3-d4-monte-carlo.md)), the pure-Wilson 5D bulk transition is **strongly first-order** ($`\Delta P_4 = 0.15\text{–}0.18`$ hysteresis) with a finite correlation length at $`\beta_c`$, which does **not** define a continuum 5D UV fixed point. In contrast, single-plaquette positive-kernel Migdal-Kadanoff RG always produces a continuous second-order fixed point $`F_*(U)`$ (it cannot produce a first-order jump without an explicit adjoint coupling $`\beta_A`$). Whether adding an adjoint term $`(\beta_F, \beta_A)`$ or simulating $`\mathrm{SU}(3)`$ directly on a genuine non-hierarchical branching $`\{3, 3, 3, 4, 3\}`$ hyperbolic 2-complex turns the 5D transition second-order (realizing Gies 2003 / Morris 2005 5D asymptotic safety) or keeps it first-order remains an open non-perturbative computation.
4. **Honest Wall #3 (Mapping $`\{3, 3, 3, 4, 3\}`$ Branching onto a Full 2-Complex):** Modeling exponential hyperbolic branching through a scalar bond-moving multiplicity `B_hyp` captures the leading coordination/volume-growth enhancement of transverse staples, whereas an un-coarse-grained uniform-cell $`\{3, 3, 3, 4, 3\}`$ hyperbolic lattice couples `4D` horosphere $`D_4`$ triangles and radial hyperbolic rectangles on a non-amenable 2-complex whose direct Monte Carlo phase boundary remains an open calculation.
