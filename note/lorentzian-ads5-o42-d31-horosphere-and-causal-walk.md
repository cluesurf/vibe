# Lorentzian $`AdS_5`$ Parent $`O(4, 2; \mathbb{Z})`$ on $`D_{3, 1} \oplus U`$ and Strictly Causal $`c = 1`$ Dirac Walks

This technical audit tests whether passing from the Euclidean 5D hyperbolic parent $`O(5, 1; \mathbb{Z})`$ ($`\{3, 3, 3, 4, 3\}`$) to the intrinsic Lorentzian $`AdS_5`$ conformal parent $`O(4, 2; \mathbb{Z})`$ acting on $`L_{4, 2} = D_{3, 1} \oplus U`$ resolves the Wick-rotation wall cleanly without losing mathematical rigor or concealing structural trade-offs. All four experiments run deterministically with zero external dependencies, zero PRNGs, and zero fitted parameters.

All calculations live in [code/physics/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts](../code/physics/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts) and execute with fail-closed invariant checks via [test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts](../test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts):

```sh
node --experimental-strip-types test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts
```

The complete suite runs in $`0.12 s`$ and passes all fail-closed assertions (0 failures).

---

## Executive Verdict

| Audit | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1. Lorentzian $`AdS_5`$ Lattice $`L_{4, 2} = D_{3, 1} \oplus U`$ and Null Horosphere** | $`L_{4, 2}`$ has exact signature $`(4, 2)`$ ($`\det G_{\mathrm{basis}} = +4`$, even lattice) and slices the 24 minimal $`D_4`$ vectors under Minkowski $`\eta`$ into 6 future null rays ($`c = 1`$ regular 3D octahedron), 12 spacelike $`D_3`$ links, and 6 past null rays. Evenness of $`D_{3, 1}`$ guarantees exact integer Eichler-Siegel translations $`T_v \in \mathrm{SO}^+(L_{4, 2})`$, giving the exact cusp stabilizer $`D_{3, 1} \rtimes O^+(3, 1; \mathbb{Z})`$ with zero Wick rotation | Ambient $`\det G = +1`$, sig $`(4, 2)`$. Lattice basis $`\det B = 2`$, $`\det G_{\mathrm{basis}} = +4`$, all diagonal entries even. 40 $`T_v`$ matrices tested: 0 Gram or lattice-basis errors, $`\det = +1`$, $`T_v u_\infty = u_\infty`$, 12 null rays $`(T_v - I)^2 = 0`$, 12 spacelike $`(T_v - I)^3 = 0`$, all 576 products $`T_v T_w = T_{v+w}`$ exact, 96 Poincaré semidirect pairs $`(\Lambda \oplus I_2) T_v (\Lambda^{-1} \oplus I_2) = T_{\Lambda v}`$ exact (0 errors), all 24 special conformal $`K_v = J T_v J \in \mathrm{SO}^+(L_{4, 2})`$ (0.00 Möbius error), pure-integer $`H_v = T_v K_{-v}`$ has exact minimal polynomial $`(H - I)(H^2 - 7H + I) = 0`$ with leading eigenvalue $`\varphi^4 = (7 + 3\sqrt{5})/2`$ ($`\mathrm{err} = 8.88 \times 10^{-16}`$) | **EXACT INTRINSIC LORENTZIAN HOROSPHERE CLOSURE** (Eliminates Wick rotation completely for spacetime translations, boosts, inversions, and special conformal transformations. Diagonal radial dilatations $`D_\lambda`$ over $`U`$ require extending $`\mathbb{Z}`$ to algebraic units $`\mathbb{Z}[\sqrt{2}]`$ or $`\mathbb{Z}[\varphi^2]`$, whereas pure $`\mathbb{Z}`$ contains non-diagonal hyperbolic scalings like $`T_v K_{-v}`$ with eigenvalue $`\varphi^4`$) |
| **Test 2. Infinite-Order Integer Lorentz Boosts and $`\mathrm{SU}(2, 2)`$ Twistor Lift** | Explicit diagonal integer boosts $`\Lambda_{xy}, \Lambda_{yz}, \Lambda_{zx}`$ ($`\gamma = 3`$, rapidity `arcosh(3)`) and $`\Lambda_{111}`$ ($`\gamma = 7`$) lie in $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ preserving $`D_{3, 1}`$ identically. The three $`\gamma = 3`$ boosts generate a Zariski-dense infinite subgroup of $`\mathrm{SO}^+(3, 1)`$. All 24 minimal translations, all 4 boosts, proper conformal inversion $`J_+`$, special conformal maps $`K_v`$, and dilatations $`D_\lambda`$ lift explicitly into $`\mathrm{SU}(2, 2)`$ on $`\land^2 \mathbb{C}^4`$ | All 4 boosts: $`\det = +1`$, $`\Lambda^T \eta \Lambda = \eta`$, $`D_{3, 1}`$ and $`L_{4, 2}`$ basis exact, $`\mathrm{Tr}(\Lambda^8)`$ matches $`2 + 2 cosh(8 \xi)`$ to $`1.40 \times 10^{-15}`$. Lie-algebra Gram of $`\{K_{xy}, K_{yz}, K_{zx}, [K_{xy}, K_{yz}], [K_{yz}, K_{zx}], [K_{zx}, K_{xy}]\}`$ has exact eigenvalues `[0.50, 1.00, 1.00, 2.00, 2.00, 4.00]` (full rank $`6 = \dim \mathfrak{s}\mathfrak{o}(3, 1)`$), discrete commutator $`[\Lambda_{xy}, \Lambda_{yz}] \neq I`$ ($`\mathrm{Tr} = 1`$). $`\Lambda_{111}`$ lifts to pure Gaussian-integer $`A_{111} \in \mathrm{SL}(2, \mathbb{Z}[i])`$ (0.00 err). $`\mathrm{SU}(2, 2)`$ lifts: reality err 0.00, Pfaffian err $`1.78 \times 10^{-15}`$, $`g_{J_+}^2 = -I_4`$ (0.00 err), all 24 $`T_v`$ lift err $`\le 2.22 \times 10^{-16}`$, all boosts and conformal maps lift err $`\le 5.33 \times 10^{-15}`$ | **EXACT DISCRETE LORENTZ AND TWISTOR CLOSURE** (Pure coordinate-axis integer boosts do not exist because $`\gamma^2 - (\beta\gamma)^2 = 1`$ has no nontrivial integer solution, so pure-axis $`\gamma = 3`$ boosts live in $`\mathbb{Z}[\sqrt{2}]`$, while $`[1, 1, 0]`$ and $`[1, 1, 1]`$ diagonal boosts live strictly inside $`\mathrm{GL}(4, \mathbb{Z})`$) |
| **Test 3. Strictly Causal $`c = 1`$ Unitary Dirac and Weyl Walks on $`D_{3, 1}`$** | Both the split-step Weyl/Dirac walk ($`W = S_z S_y S_x`$, massive $`U_D`$) and a true 1-step 6-ray octahedral Weyl ($`6 \times 6`$) and massive Dirac ($`12 \times 12`$) walk run directly on the 6 future null rays of $`D_{3, 1}`$ with exact unitarity, exact $`c = 1`$ causality (0.0 superluminal probability), and exact local $`U(1)`$ and non-abelian $`\mathrm{SU}(3)`$ gauge covariance with zero Wick rotation | Unitarity err $`\le 6.73 \times 10^{-16}`$. $`32^3`$ BZ scan of $`W(\vec{p})`$: 8 $`E = 0`$ and 8 $`E = \pi`$ cones in $`[-\pi, \pi)^3`$, bijecting under $`\vec{p} \to \vec{p} + (\pi, \pi, \pi)`$ to 8 distinct physical cones in $`BZ(D_3)`$ (4 right + 4 left, $`\sum \chi = 0`$). 1-step 6-ray $`U_{Weyl, 6}`$: $`\det(I_6 - U_6) = (64/9)(s_1^2c_2^2c_3^2 + c_1^2s_2^2c_3^2 + c_1^2c_2^2s_3^2)`$ verified to $`4.47 \times 10^{-15}`$, exact origin speed $`c = 1/3`$ ($`O_h`$ err $`3.10 \times 10^{-17}`$), 1 isolated origin cone plus 94 axial $`E = 0`$ nodal points from $`E = \pi`$ flat spectator lines (0 non-axial spurious zeros). Curved $`U(1)`$ and $`\mathrm{SU}(3)`$ position-space walks ($`L = 4`$, 32 sites/slice, 192 null links/step): 20-step reversibility $`\le 8.41 \times 10^{-15}`$, outside-lightcone probability $`= 0`$ at $`T = 1, 2`$, local gauge covariance $`\le 5.72 \times 10^{-16}`$ | **EXACT CAUSAL GAUGED UNITARITY WITH HONEST DOUBLING AND ISOTROPY BOUNDARIES** (1. A 2-component 1-step 6-ray octahedral unitary walk cannot exist. 2. Asymmetric $`S_z S_y S_x`$ has $`O(p)`$ parity-breaking speed anisotropy along $`[1, 1, 1]`$ with slope 1.021, repaired to $`O(p^2)`$ with slope 2.000 by symmetrizing or using $`U_{Weyl, 6}`$. 3. Because the 6 null rays form only a 3D spherical 3-design, 1-step causal walks have $`O(p^4)`$ anisotropy in $`E^2`$, not $`O(p^6)`$. 4. Periodic spatial lattices still obey Nielsen-Ninomiya doubling or axial $`E = \pi`$ spectator lines) |
| **Test 4. Dual Signature Comparison $`O(5, 1; \mathbb{Z})`$ vs $`O(4, 2; \mathbb{Z})`$** | $`O(4, 2; \mathbb{Z})`$ eliminates Wick rotation natively, but ANY $`AdS_5`$ point $`c`$ ($`Q(c) < 0`$) has indefinite orthogonal complement $`c^{\perp}`$ of signature $`(4, 1)`$ and infinite non-compact stabilizer $`Stab(c) \supset \langle\Lambda_{xy}, \Lambda_{yz}, \Lambda_{zx}\rangle`$, obstructing any finite-volume 5-orthoplex cell tiling of $`AdS_5`$. Meanwhile both signatures live on the exact same $`D_4 \oplus U`$ arithmetic lattice ($`\vert \det\vert = 4`$, $`6 + 12 + 6 = 24`$ slicing, shared `arcosh(3)` and $`\varphi^4`$ scales) | $`O(5, 1; \mathbb{Z})`$ $`\{3, 3, 3, 4, 3\}`$: $`\det G_v = -4`$, $`c_0^{\perp}`$ sig $`(5, 0)`$, compact $`\vert W(B_5)\vert = 3{,}840`$, Euclidean $`D_4`$ horosphere sig $`(4, 0)`$. $`O(4, 2; \mathbb{Z})`$ $`c_{\mathrm{AdS}} = (0, 0, 0, 0, 1, -1)`$: $`Q = -2`$, $`c_{\mathrm{AdS}}^{\perp}`$ sig $`(4, 1)`$, all 3 boosts fix $`c_{\mathrm{AdS}}`$, 10 distinct powers $`\Lambda^1\text{–}\Lambda^{10}`$ with $`\mathrm{Tr}(\Lambda^{10}) = 45{,}239{,}078`$. Compact stabilizers in $`O(4, 2; \mathbb{Z})`$ occur ONLY on maximal negative 2-planes $`P`$ ($`P^{\perp}`$ sig $`(4, 0)`$, giving the `8D` Riemannian symmetric space $`\mathrm{SO}(4, 2)/(\mathrm{SO}(4) \times \mathrm{SO}(2))`$, not `5D` $`AdS_5`$). 4th-moment isotropy: 6 null rays $`+2.0`$, 12 $`D_3`$ links $`-4.0`$, `2:1` sum 0.0 | **EXACT DUAL-SIGNATURE COMPLEMENTARITY** ($`O(5, 1; \mathbb{Z})`$ supplies compact 5-orthoplex 32-facet $`\mathrm{Spin}(10)`$ cells, $`S_3`$ 3-coloring, and $`O(p^6)`$ 4D Euclidean isotropy, while $`O(4, 2; \mathbb{Z})`$ supplies the intrinsic Lorentzian $`D_{3, 1}`$ lightcone horosphere, discrete Poincaré boosts, $`\mathrm{SU}(2, 2)`$ twistors, and strictly causal gauged Dirac evolution without Wick rotation) |

---

## Test 1 Lorentzian $`AdS_5`$ Parent Lattice $`L_{4, 2} = D_{3, 1} \oplus U`$

### Exact Signature $`(4, 2)`$ Lattice and $`6 + 12 + 6 = 24`$ Null Lightcone Slicing

Equip $`\mathbb{R}^{4, 2}`$ with coordinates $`(x_0, x_1, x_2, x_3, a, b)`$ and ambient Gram matrix $`G_{4, 2} = \mathrm{diag}(-1, 1, 1, 1) \oplus [[0, 1], [1, 0]]`$, whose eigenvalues are $`\{-1, -1, 1, 1, 1, 1\}`$ (exact signature $`(4, 2)`$, $`\det G_{4, 2} = +1`$). Inside $`\mathbb{Z}^6`$, define the even sublattice $`L_{4, 2} = D_{3, 1} \oplus U`$ by the parity constraint $`x_0 + x_1 + x_2 + x_3 \equiv 0 (mod 2)`$. In the explicit $`\mathbb{Z}`$-basis $`B_{4, 2}`$ with columns $`(1, -1, 0, 0, 0, 0)`$, $`(0, 1, -1, 0, 0, 0)`$, $`(0, 0, 1, -1, 0, 0)`$, $`(0, 0, 1, 1, 0, 0)`$, $`u_\infty = (0, 0, 0, 0, 1, 0)`$, and $`u_0 = (0, 0, 0, 0, 0, 1)`$:

- $`\det(B_{4, 2}) = 2`$, confirming index 2 inside $`\mathbb{Z}^6`$.
- The lattice Gram matrix $`G_{\mathrm{basis}} = B_{4, 2}^T G_{4, 2} B_{4, 2}`$ has exact determinant $`\det(G_{\mathrm{basis}}) = +4`$, signature $`(4, 2)`$, and all diagonal entries even $`(0, 2, 2, 2, 0, 0)`$.

Evaluating the 24 minimal Euclidean $`D_4`$ vectors $`v = (\pm1, \pm1, 0, 0)`$ (and coordinate permutations) directly under the Minkowski quadratic form $`\eta(v, v) = -v_0^2 + v_1^2 + v_2^2 + v_3^2`$ produces an exact lightcone partition:

1. **6 future null rays ($`v_0 = +1`$, $`\eta(v, v) = 0`$):** $`(+1, \pm1, 0, 0)`$, $`(+1, 0, \pm1, 0)`$, and $`(+1, 0, 0, \pm1)`$. Every ray satisfies $`|\Delta\vec{x}| / \Delta t = 1`$ ($`c = 1`$ exact), and the 6 spatial tips form a regular 3D octahedron (12 edges of squared length 2 and 3 antipodal pairs of squared length 4).
2. **12 spacelike $`D_3`$ (3D FCC) links ($`v_0 = 0`$, $`\eta(v, v) = +2`$):** $`(0, \pm1, \pm1, 0)`$ and spatial permutations.
3. **6 past null rays ($`v_0 = -1`$, $`\eta(v, v) = 0`$):** $`(-1, \pm1, 0, 0)`$, $`(-1, 0, \pm1, 0)`$, and $`(-1, 0, 0, \pm1)`$.

### Exact Eichler-Siegel Horosphere $`D_{3, 1} \rtimes O^+(3, 1; \mathbb{Z})`$ and Conformal Generators

Fixing the null boundary cusp $`u_\infty = (0, 0, 0, 0, 1, 0)`$ ($`u_\infty^2 = 0`$), every $`v \in D_{3, 1}`$ satisfies $`\eta(v, v) \equiv v_0 + v_1 + v_2 + v_3 \equiv 0 (mod 2)`$, so $`(1/2) \eta(v, v) \in \mathbb{Z}`$ identically. By contrast, an odd-parity vector such as $`(1, 0, 0, 0) \notin D_{3, 1}`$ has $`\eta = -1`$ and fails half-integer integrality. Consequently, the Eichler-Siegel horospherical translation

$$T_v(x, a, b) = \left(x + b v,\; a - \eta(v, x) - \frac{b}{2}\eta(v, v),\; b\right)$$

is an exact integer matrix in $`\mathrm{SO}^+(L_{4, 2}) \subset \mathrm{GL}(6, \mathbb{Z})`$ both in ambient coordinates and after conjugation by $`B_{4, 2}`$. Direct integer matrix checks across 40 vectors (all 24 minimal vectors plus 16 timelike and composite vectors in $`D_{3, 1}`$) verify with literally 0 integer error:

- $`\det(T_v) = +1`$, $`T_v^T G_{4, 2} T_v = G_{4, 2}`$, $`B_{4, 2}^{-1} T_v B_{4, 2} \in \mathrm{GL}(6, \mathbb{Z})`$, and $`T_v u_\infty = u_\infty`$.
- Exact unipotency: $`(T_v - I_6)^2 = 0`$ for all 12 null rays ($`\eta(v, v) = 0`$), and $`(T_v - I_6)^2 \neq 0`$ with $`(T_v - I_6)^3 = 0`$ for all 12 spacelike $`D_3`$ links ($`\eta(v, v) = +2`$).
- Exact abelian translation law $`T_v T_w = T_{v + w}`$ across all $`24 \times 24 = 576`$ minimal pairs and exact projective lightcone action $`T_v X(x) = X(x + v)`$ on $`X(x) = (x, -(1/2) \eta(x, x), 1)`$.
- Exact discrete Lorentzian Poincaré semidirect product $`(\Lambda \oplus I_2) T_v (\Lambda^{-1} \oplus I_2) = T_{\Lambda v}`$ across all $`4 \times 24 = 96`$ pairs of integer boosts and minimal translations (0 errors).
- Conformal inversions $`J = I_4 \oplus [[0, 1], [1, 0]] \in O(L_{4, 2})`$ ($`\det = -1`$, swaps $`u_\infty \leftrightarrow u_0`$) and proper $`J_+ = \mathrm{diag}(-1, 1, 1, 1) \oplus [[0, 1], [1, 0]] \in \mathrm{SO}^+(L_{4, 2})`$ ($`\det = +1`$, preserves negative 2-plane orientation), yielding exact special conformal integer matrices $`K_v = J T_v J \in \mathrm{SO}^+(L_{4, 2})`$ matching the exact 4D Möbius map $`x \mapsto (x - (1/2) x^2 v) / (1 - \eta(v, x) + (1/4) x^2 v^2)`$ to 0.00 error.
- Exact diagonal radial dilatations $`D_\lambda = I_4 \oplus \mathrm{diag}(\lambda, \lambda^{-1})`$ over algebraic units $`\lambda \in \{1 + \sqrt{2}, 3 + 2\sqrt{2}, \varphi^2 = (3 + \sqrt{5})/2\}`$ satisfy $`D_\lambda^T G D_\lambda = G`$ and $`D_\lambda T_v D_\lambda^{-1} = T_{\lambda v}`$ to 0.00 error. Inside pure $`\mathbb{Z}`$, the composite hyperbolic element $`H_v = T_v K_{-v} \in \mathrm{SO}^+(L_{4, 2})`$ for $`v = (0, 1, 1, 0)`$ has $`\det = +1`$, $`\mathrm{Tr} = 11`$, exact integer minimal polynomial $`(H_v - I_6)(H_v^2 - 7 H_v + I_6) = 0`$, and leading scaling eigenvalue $`(7 + 3\sqrt{5})/2 = \varphi^4 = (e^{d_{\mathrm{cell}}})^2`$ ($`\mathrm{err} = 8.88 \times 10^{-16}`$).

---

## Test 2 Integer Lorentz Boosts and Penrose Twistor $`\mathrm{SU}(2, 2)`$ Lift

### Infinite-Order Pure-Integer Boosts and Zariski Density in $`\mathrm{SO}^+(3, 1)`$

Pure coordinate-axis integer Lorentz boosts do not exist because $`\gamma^2 - (\beta\gamma)^2 = 1`$ has no nontrivial integer solution ($`\gamma = 3`$ requires $`\beta\gamma = 2\sqrt{2} \approx 2.828427 \notin \mathbb{Z}`$). Boosting along spatial diagonals splits $`8 = 2^2 + 2^2`$ and $`48 = 4^2 + 4^2 + 4^2`$ over $`\mathbb{Z}`$, producing four explicit pure-integer orthochronous boosts in $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ preserving both $`\eta`$ and $`D_{3, 1}`$ identically:

| Boost Matrix | Spatial Direction | $`\gamma`$ | Rapidity $`\xi`$ | $`\mathrm{Tr}(\Lambda^8)`$ Exact | $`\mathrm{SL}(2, \mathbb{C})`$ Lift Max Error |
| :--- | :---: | :---: | :---: | :---: | :---: |
| $`\Lambda_{xy}`$ | `[1, 1, 0] / √2` | 3 | $`arcosh(3) = 1.762747`$ | 1,331,716 ($`\mathrm{err} 1.40 \times 10^{-15}`$) | $`8.88 \times 10^{-16}`$ ($`\mathrm{SL}(2, \mathbb{Z}[i, 1/\sqrt{2}])`$) |
| $`\Lambda_{yz}`$ | `[0, 1, 1] / √2` | 3 | $`arcosh(3) = 1.762747`$ | 1,331,716 ($`\mathrm{err} 1.40 \times 10^{-15}`$) | $`4.44 \times 10^{-16}`$ ($`\mathrm{SL}(2, \mathbb{Z}[i, 1/\sqrt{2}])`$) |
| $`\Lambda_{zx}`$ | `[1, 0, 1] / √2` | 3 | $`arcosh(3) = 1.762747`$ | 1,331,716 ($`\mathrm{err} 1.40 \times 10^{-15}`$) | $`4.44 \times 10^{-16}`$ ($`\mathrm{SL}(2, \mathbb{Z}[i, 1/\sqrt{2}])`$) |
| $`\Lambda_{111}`$ | `[1, 1, 1] / √3` | 7 | $`arcosh(7) = 2.633916`$ | 1,416,317,956 ($`\mathrm{err} 1.35 \times 10^{-15}`$) | 0.00 ($`[[3, 1 - i], [1 + i, 1]] \in \mathrm{SL}(2, \mathbb{Z}[i])`$) |

**Zariski density proof:** Because $`\Lambda_{xy}`$, $`\Lambda_{yz}`$, and $`\Lambda_{zx}`$ are infinite-order hyperbolic boosts (eigenvalues $`\{1, 1, 3 + 2\sqrt{2}, 3 - 2\sqrt{2}\}`$), the Zariski closure of $`\langle\Lambda_{xy}, \Lambda_{yz}, \Lambda_{zx}\rangle`$ inside $`\mathrm{SO}(3, 1)`$ contains the full 1-parameter boost subgroups generated by $`K_{xy}, K_{yz}, K_{zx} \in \mathfrak{s}\mathfrak{o}(3, 1)`$. Forming the 6-element Lie set $`\{K_{xy}, K_{yz}, K_{zx}, [K_{xy}, K_{yz}], [K_{yz}, K_{zx}], [K_{zx}, K_{xy}]\}`$ yields a $`6 \times 6`$ Gram matrix with exact strictly positive eigenvalues `[0.50, 1.00, 1.00, 2.00, 2.00, 4.00]`, proving full rank $`6 = \dim \mathfrak{s}\mathfrak{o}(3, 1)`$. The discrete commutator $`[\Lambda_{xy}, \Lambda_{yz}]`$ is nontrivial in $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ ($`\mathrm{Tr} = 1`$, exact Thomas-Wigner precession).

### Exact Penrose Twistor 2-to-1 Lift $`\mathrm{SU}(2, 2) \twoheadrightarrow \mathrm{SO}^+(4, 2)`$

With Hermitian twistor form $`\Phi = [[0, I_2], [I_2, 0]]`$, embedding $`\mathbb{R}^{4, 2}`$ into $`\land^2 \mathbb{C}^4`$ via $`W(x, a, b) = [[\sqrt{2} a \varepsilon, i X(x) \varepsilon], [-i (X(x) \varepsilon)^T, -\sqrt{2} b \varepsilon]]`$ satisfies the exact reality involution $`\Phi W\bar{*} \Phi = W`$ (0.00 error) and exact Pfaffian quadratic form $`-\mathrm{Pf}(W) = \eta(x, x) + 2 a b`$ ($`\mathrm{err} = 1.78 \times 10^{-15}`$). Under the exterior-square action $`W \mapsto g W g^T`$:

- All 24 minimal $`D_{3, 1}`$ translations $`T_v`$ lift to $`g_{T_v} = [[I_2, -(i/\sqrt{2}) X(v)], [0, I_2]] \in \mathrm{SU}(2, 2)`$ ($`\max \mathrm{SU}(2, 2) \mathrm{err} = 0.00`$, $`\max lift \mathrm{err} = 2.22 \times 10^{-16}`$).
- All 4 integer Lorentz boosts (and the non-abelian product $`\Lambda_{xy} \Lambda_{yz}`$) lift via $`g_\Lambda = \mathrm{diag}(A_\Lambda, (A_\Lambda^{\dagger})^{-1}) \in \mathrm{SU}(2, 2)`$ ($`\max lift \mathrm{err} = 5.33 \times 10^{-15}`$).
- Proper conformal inversion $`J_+`$ lifts to $`g_{J_+} = [[0, -i I_2], [-i I_2, 0]] \in \mathrm{SU}(2, 2)`$ ($`lift \mathrm{err} = 2.22 \times 10^{-16}`$), satisfying $`g_{J_+}^2 = -I_4`$ (0.00 error) while $`J_+^2 = +I_6`$, exhibiting the exact 2-to-1 spinor double cover directly.
- Special conformal maps $`K_v`$ lift via $`g_{K_v} = [[I_2, 0], [-(i/\sqrt{2}) X(P_T v), I_2]]`$ ($`lift \mathrm{err} = 2.22 \times 10^{-16}`$) and radial dilatations $`D_\lambda`$ lift via $`g_{D_\lambda} = \mathrm{diag}(\sqrt{}\lambda I_2, (1/\sqrt{}\lambda) I_2)`$ ($`lift \mathrm{err} = 4.44 \times 10^{-16}`$).

---

## Test 3 Strictly Causal $`c = 1`$ Unitary Dirac Walks on $`D_{3, 1}`$

### Split-Step Weyl and Massive Dirac Walk on $`D_{3, 1}`$

Each factor $`S_j(p_j) = \exp(-i p_j \sigma_j)`$ hops strictly along two opposite future null rays $`(+1, \pm\hat{e}_j)`$ of $`D_{3, 1}`$, flipping $`D_3`$ parity $`even \leftrightarrow odd`$ at every substep. Composing $`W(\vec{p}) = S_z(p_3) S_y(p_2) S_x(p_1)`$ and $`U_D(\vec{p}, m) = \exp(-i m \gamma^0)(W(\vec{p}) \oplus W^{\dagger}(\vec{p}))`$ gives exact unitarity ($`\mathrm{err} = 2.22 \times 10^{-16}`$) and exact closed-form dispersion

$$\cos E(\vec{p}) = \cos(m)\,\bigl(\cos p_1 \cos p_2 \cos p_3 + \sin p_1 \sin p_2 \sin p_3\bigr)$$

verified against direct $`4 \times 4`$ unitary diagonalization to $`4.44 \times 10^{-16}`$ ($`rest energy \mathrm{err} = 0.00`$, massive $`m = 0.25`$ small-$`p`$ slope 2.0000 for $`E^2 - m^2`$). Scanning all $`32^3 = 32{,}768`$ Brillouin-zone points at $`m = 0`$ finds:

- **Exact doubler count:** 8 zeros at $`E = 0`$ and 8 zeros at $`E = \pi`$ in $`[-\pi, \pi)^3`$. Because $`D_{3, 1}`$ shifts spatial parity by $`(1, 0, 0)`$ every step, the FCC reciprocal vector $`(\pi, \pi, \pi)`$ maps $`E = 0`$ bijectively onto $`E = \pi`$, leaving **8 distinct physical Weyl cones in $`BZ(D_3)`$**: 4 right-handed ($`\chi = +1`$, $`\det J = +1`$) at $`(0, 0, 0)`$, $`(-\pi, -\pi, 0)`$, $`(-\pi, 0, -\pi)`$, $`(0, -\pi, -\pi)`$ and 4 left-handed ($`\chi = -1`$, $`\det J = -1`$) at $`(\pi/2, \pi/2, \pi/2)`$ and its three even-minus sign flips, with exact Nielsen-Ninomiya cancellation $`\sum \chi = 4 - 4 = 0`$.
- **Honest parity-breaking artifact of asymmetric $`S_z S_y S_x`$:** The $`\sin p_1 \sin p_2 \sin p_3`$ term breaks $`\vec{p} \mapsto -\vec{p}`$ at $`O(p^3)`$ in $`E^2`$, producing $`O(p)`$ speed-of-light anisotropy along $`[1, 1, 1]`$ ($`|c - 1| = 4.86 \times 10^{-3}`$ at $`p = 0.025`$, log slope 1.021). Symmetrizing to the 6-substep integer-hop walk $`W_{\mathrm{sym}} = S_x S_y S_z^2 S_y S_x`$ eliminates $`\sin p_1 \sin p_2 \sin p_3`$ identically ($`parity \mathrm{err} = 0.00`$), restoring $`O(p^2)`$ speed isotropy ($`3.47 \times 10^{-5}`$ at $`p = 0.025`$, log slope 2.000).

### True 1-Step 6-Ray Octahedral Weyl ($`6 \times 6`$) and Massive Dirac ($`12 \times 12`$) Walks

No 2-component 1-step unitary walk can hop simultaneously along all 6 octahedral null rays because opposite-pair orthogonality $`A_{+j}^{\dagger} A_{-j} = 0`$ and $`A_{-j} A_{+j}^{\dagger} = 0`$ forces orthogonal 1D column and row spans ($`u_{+j} ^{\perp} u_{-j}`$ and $`v_{+j} ^{\perp} v_{-j}`$) for each opposite pair, and cross-axis orthogonality forces each axis pair `(i, j)` into either $`(u_{+i} \parallel u_{+j}, v_{+i} ^{\perp} v_{+j})`$ or $`(u_{+i} ^{\perp} u_{+j}, v_{+i} \parallel v_{+j})`$, which cannot close around the $`K_3`$ 3-cycle of axes since $`^{\perp} \circ ^{\perp} = \parallel`$ in $`\mathbb{C}^2`$.

Passing natively to the 6-ray helicity space $`\mathbb{C}^6`$ (one complex amplitude per future null ray of $`D_{3, 1}`$) with positive-helicity isometry $`V_+`$ ($`V_+^{\dagger} V_+ = (1/3) \sum P_\mu^+ = I_2`$) and Hermitian unitary reflection coin $`C_{Weyl, R} = 2 V_+ V_+^{\dagger} - I_6`$ yields the true 1-step strictly causal 6-ray Weyl walk $`U_{Weyl, 6}(\vec{p}) = C_{Weyl, R} S_6(\vec{p})`$ ($`unitarity \mathrm{err} = 4.44 \times 10^{-16}`$) and its massive $`12 \times 12`$ Dirac partner $`U_{Dirac, 12}(\vec{p}, m)`$ ($`unitarity \mathrm{err} = 6.66 \times 10^{-16}`$):

- Exact $`O_h`$ symmetry ($`axis \mathrm{err} = 3.10 \times 10^{-17}`$), exact $`O(p^2)`$ spectator cancellation giving origin Weyl speed $`c = 1/3`$ ($`\mathrm{err} = 6.17 \times 10^{-9}`$ at $`p = 10^{-3}`$), and exact $`O(p^2)`$ speed isotropy along $`[1, 0, 0]`$, $`[1, 1, 0]`$, and $`[1, 1, 1]`$ (log slopes 2.000, zero $`O(p)`$ parity breaking).
- Massive $`U_{Dirac, 12}`$ gives exact rest energy $`E(0) = \pm m`$ ($`\mathrm{err} = 1.11 \times 10^{-16}`$) and effective continuum velocity $`c_{\mathrm{eff}}(m = 0.01) = 0.333311 \to 1/3`$ (with finite-lattice `m a` renormalization $`c_{\mathrm{eff}}(0.25) = 0.319071`$).
- Exact closed-form determinant identity verified across $`32^3`$ points to $`4.47 \times 10^{-15}`$:

$$\det\bigl(I_6 - U_{\text{Weyl}, 6}(\vec{p})\bigr) = \frac{64}{9}\Bigl(s_1^2 c_2^2 c_3^2 + c_1^2 s_2^2 c_3^2 + c_1^2 c_2^2 s_3^2\Bigr), \quad s_j = \sin\frac{p_j}{2},\; c_j = \cos\frac{p_j}{2}$$

This formula proves simultaneously that $`\vec{p} = (0, 0, 0)`$ is the unique isolated $`E = 0`$ Weyl cone (0 non-axial spurious zeros) and honestly exposes 3 axial $`E = 0`$ nodal lines $`(\pi, \pi, p_3)`$, $`(\pi, p_2, \pi)`$, $`(p_1, \pi, \pi)`$ (94 grid points on $`32^3`$), which are the $`(\pi, \pi, \pi)`$-folded images of $`E = \pi`$ flat spectator bands along the coordinate axes.

### Position-Space $`D_{3, 1}`$ Causal Walks Coupled to Curved $`U(1)`$ and $`\mathrm{SU}(3)`$ Gauge Fields

On a periodic $`L = 4`$ $`D_{3, 1}`$ checkerboard (32 sites per time slice, 192 directed future null links per step), placing deterministic curved $`U(1)`$ and non-abelian $`\mathrm{SU}(3)`$ parallel transporters directly on the 6 future null rays yields exact Lorentzian gauged evolution with zero Wick rotation:

| Position-Space Gauged Causal Walk ($`L = 4`$) | Dim/Slice | Plaquette Curvature | $`\lVert U^{\dagger}U - I \rVert`$ | 20-Step Reversibility | Outside Lightcone $`T = 1, 2`$ | Active Sites $`T = 1`$ | Local Gauge Covariance |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1-step 6-ray octahedral Weyl ($`U(1)`$) | 192 | 0.3216 | $`6.73 \times 10^{-16}`$ | $`8.08 \times 10^{-15}`$ | `0, 0` | 6 | $`2.32 \times 10^{-16}`$ |
| 1-step 6-ray octahedral Weyl ($`\mathrm{SU}(3)`$) | 576 | 0.1744 | $`6.35 \times 10^{-16}`$ | $`8.41 \times 10^{-15}`$ | `0, 0` | 6 | $`3.42 \times 10^{-16}`$ |
| 4-comp massive split-step Dirac ($`U(1)`$) | 128 | 0.3216 | $`2.97 \times 10^{-16}`$ | $`2.49 \times 10^{-15}`$ | `0, 0` | 4 | $`3.26 \times 10^{-16}`$ |
| 4-comp massive split-step Dirac ($`\mathrm{SU}(3)`$) | 384 | 0.1744 | $`5.07 \times 10^{-16}`$ | $`3.05 \times 10^{-15}`$ | `0, 0` | 4 | $`5.72 \times 10^{-16}`$ |

---

## Test 4 Structural Comparison of Euclidean $`O(5, 1; \mathbb{Z})`$ and Lorentzian $`O(4, 2; \mathbb{Z})`$

### The Non-Compact Point Stabilizer Wall in $`O(4, 2; \mathbb{Z})`$

In Euclidean $`O(5, 1; \mathbb{Z})`$ ($`\{3, 3, 3, 4, 3\}`$), the base cell center $`c_0`$ ($`\langle c_0, c_0\rangle = -4`$) has positive-definite orthogonal complement $`c_0^{\perp}`$ of signature $`(5, 0)`$, yielding a compact finite stabilizer $`W(B_5)`$ of order 3,840 and a finite-volume 5-orthoplex cell with $`32 = 16_L + 16_R`$ $`\mathrm{Spin}(10)`$ facets and exact $`S_3`$ 3-coloring.

In Lorentzian $`O(4, 2; \mathbb{Z})`$ ($`L_{4, 2} = D_{3, 1} \oplus U`$), ANY negative-norm vector representing a point in $`AdS_5`$ (for instance $`c_{\mathrm{AdS}} = (0, 0, 0, 0, 1, -1)`$ with $`Q(c_{\mathrm{AdS}}) = -2`$) has indefinite orthogonal complement $`c_{\mathrm{AdS}}^{\perp}`$ of signature **$`(4, 1)`$** (4 positive eigenvalues, 1 negative eigenvalue). Direct matrix checks confirm that all three infinite-order boosts $`\Lambda_{xy} \oplus I_2`$, $`\Lambda_{yz} \oplus I_2`$, and $`\Lambda_{zx} \oplus I_2`$ fix $`c_{\mathrm{AdS}}`$ identically, with 10 distinct verified powers $`\Lambda_{xy}^1\text{–}\Lambda_{xy}^{10}`$ ($`\mathrm{Tr}(\Lambda^{10}) = 45{,}239{,}078`$), proving $`|Stab_{O^+(L_{4, 2})}(c_{\mathrm{AdS}})| = \infty`$. Consequently:

- $`O(4, 2; \mathbb{Z})`$ cannot tile `5D` $`AdS_5`$ with finite-volume 5-orthoplex cells having compact point stabilizers.
- Compact stabilizers in $`O(4, 2; \mathbb{Z})`$ occur only for maximal negative-definite 2-planes $`P`$ ($`P^{\perp}`$ signature $`(4, 0)`$), which parametrize the `8D` Riemannian symmetric space $`\mathrm{SO}(4, 2) / (\mathrm{SO}(4) \times \mathrm{SO}(2))`$, not `5D` $`AdS_5`$.

### Exact Spherical 5-Design Isotropy Trade-Off and Shared Arithmetic Bridge

Computing the 4th-moment cubic anisotropy $`((\sum x_i^4) - 3 \sum_{i < j} x_i^2 x_j^2) / 3`$ across the $`D_4`$ slicing yields $`+2.0000`$ for the 6 future null rays alone and $`-4.0000`$ for the 12 spacelike $`D_3`$ links alone, with exact cancellation $`2(+2.0) + (-4.0) = 0.0000`$ in the `2:1` Euclidean $`D_4`$ 24-shell. Because a strictly causal 1-step walk excludes spacelike $`\Delta t = 0`$ hops, its nearest-neighbor step shell is a 3D spherical 3-design ($`O(p^4)`$ in $`E^2`$) rather than a 4D spherical 5-design ($`O(p^6)`$ in Euclidean $`D_4`$).

| Property | Euclidean $`O(5, 1; \mathbb{Z})`$ ($`\{3, 3, 3, 4, 3\}`$) | Lorentzian $`O(4, 2; \mathbb{Z})`$ ($`D_{3, 1} \oplus U`$) |
| :--- | :--- | :--- |
| Ambient lattice invariant | Rank 6, even, $`\det = -4`$, sig $`(5, 1)`$ | Rank 6, even, $`\det = +4`$, sig $`(4, 2)`$ |
| Horosphere geometry | Euclidean $`D_4`$ (`+ + + +`), needs Wick/OS | Native Minkowski $`D_{3, 1}`$ ($`- + + +`$), zero Wick rotation |
| Cusp stabilizer | $`D_4 \rtimes W(F_4)`$ (finite point group 1,152) | $`D_{3, 1} \rtimes O^+(3, 1; \mathbb{Z})`$ (infinite Zariski-dense boosts) |
| Conformal / spinor group | Euclidean $`\mathrm{SO}^+(5, 1) \cong PSL(2, \mathbb{H})`$ | Lorentzian $`\mathrm{SO}^+(4, 2) \cong \mathrm{SU}(2, 2) / \mathbb{Z}_2`$ (Penrose twistors) |
| Bulk point stabilizer | Compact $`W(B_5)`$ (order 3,840), 32-facet $`\mathrm{Spin}(10)`$ cell | Non-compact $`\mathrm{SO}^+(4, 1)`$ ($`\vert Stab\vert = \infty`$), no finite 5-orthoplex cell |
| 24-shell slicing and isotropy | $`6 + 12 + 6 = 24`$, 5-design $`O(p^6)`$ Euclidean | 6 null ($`c = 1`$) `+ 12` $`D_3`$ `+ 6` past null, 1-step walk $`O(p^4)`$ |
| Shared algebraic scales | `arcosh(3)` in $`[3, 4, 3, 4]`$, $`\varphi^2 = e^{d_{\mathrm{cell}}}`$ in $`\{3, 3, 3, 4, 3\}`$ | `arcosh(3)` exact integer boosts, $`\varphi^4`$ exact integer $`T_v K_{-v}`$ |

Both signatures operate on the exact same underlying arithmetic lattice $`D_4 \oplus U`$ ($`|\det| = 4`$, identical 24-vector `6 + 12 + 6` slicing, shared `arcosh(3)` and $`\varphi^2`$/$`\varphi^4`$ algebraic scales). Rather than replacing $`O(5, 1; \mathbb{Z})`$, $`O(4, 2; \mathbb{Z})`$ serves as its exact Lorentzian conformal-twistor dual: $`O(5, 1; \mathbb{Z})`$ supplies the compact 5-orthoplex 32-facet $`\mathrm{Spin}(10)`$ internal geometry, $`S_3`$ generation coloring, and OS-positive Euclidean path integral, while $`O(4, 2; \mathbb{Z})`$ supplies the native Lorentzian $`D_{3, 1}`$ null horosphere, exact discrete Poincaré boosts, $`\mathrm{SU}(2, 2)`$ twistors, and strictly causal $`c = 1`$ gauged unitary Dirac evolution with zero Wick rotation.
