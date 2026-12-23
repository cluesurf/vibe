# Even Unimodular E₁₀ Parent and E₆ × A₂ Unification

This technical report audits four structural questions linking the 5D hyperbolic honeycomb $`\{3, 3, 3, 4, 3\}`$ and its $`\mathrm{Spin}(10)`$ 5-orthoplex geometry ([five-orthoplex-33343-spin10-embedding.md](./five-orthoplex-33343-spin10-embedding.md), [two-step-ps-rg-u1x-orthoplex-and-q24-spinor.md](./two-step-ps-rg-u1x-orthoplex-and-q24-spinor.md)) to the even unimodular Lorentzian lattices $`E_{10} = \mathrm{II}_{9, 1}`$ and $`\mathrm{II}_{25, 1} = \Lambda_{24} \oplus U`$:

1. **Test 1 (Exact Isometric Embedding of $`\{3, 3, 3, 4, 3\}`$ in $`E_{10} = \mathrm{II}_{9, 1}`$ and $`\mathrm{II}_{25, 1}`$):** Does $`\{3, 3, 3, 4, 3\}`$ ($`\det G_v = -4`$, signature $`(5, 1)`$) embed primitively and isometrically inside even unimodular $`E_{10} = \mathrm{II}_{9, 1} = E_8 \oplus U`$ ($`\det = -1`$, signature $`(9, 1)`$), do all six generators extend to exact integer isometries in $`W(E_{10}) \subset O^+(\mathrm{II}_{9, 1}) \subset \mathrm{GL}(10, \mathbb{Z})`$, and what is the exact rank-4 positive-definite orthogonal complement $`V_{\perp} = (\{3, 3, 3, 4, 3\})^{\perp} \cap \mathrm{II}_{9, 1}`$?
2. **Test 2 ($`E_8 \supset E_6 \times \mathrm{SU}(3)_F`$ Exact 240-Root Decomposition and $`E_{10}`$ Higher-Level Higgs Audit):** How do all 240 roots of $`E_8`$ decompose under $`E_6 \times A_2`$ and $`\mathrm{Spin}(10) \times U(1)_\psi \times \mathrm{SU}(3)_F`$, how does $`E_6`$'s $`U(1)_\psi`$ relate to $`\mathrm{Spin}(10)`$'s orthogonal $`U(1)_X`$, where do $`120_H`$ and $`\overline{126}_H`$ live in $`E_8`$ versus higher levels of $`E_{10}`$, and which remaining discrete parameters does $`E_{10}`$ genuinely fix or fail to fix?
3. **Test 3 ($`E_{10}`$ vs $`\mathrm{II}_{25, 1} = \Lambda_{24} \oplus U`$ Weyl Vectors, BKL Billiard Collapse, and Borcherds Modular Origin):** How do the exact Weyl vectors $`\rho_{E_{10}}`$ ($`\rho^2 = -1{,}240`$) and Conway's null $`\rho_{25, 1}`$ ($`\rho^2 = 0`$) govern the finite-covolume cosmological billiard collapse from 10 walls to 6 walls, how does $`E_4(\tau) = \Theta_{E_8}(\tau) = \Theta_{D_4}(\tau)^2 + 3 \Theta_{D_4, s}(\tau)^2`$ arise from gluing two 24-cell $`D_4`$ horospheres, and how does Borcherds' denominator identity for $`\mathrm{II}_{25, 1}`$ connect to $`j(\tau)`$, $`\Delta(\tau) = \eta(\tau)^{24}`$, and $`\eta(\tau)^{-6}`$?

All calculations live in the zero-dependency deterministic TypeScript module [code/physics/e10-unimodular-parent-and-e6-a2-unification-lab.ts](../code/physics/e10-unimodular-parent-and-e6-a2-unification-lab.ts) and run with fail-closed mathematical invariant assertions via [test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts](../test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts):

```sh
node --experimental-strip-types test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts
```

The entire laboratory passes strict TypeScript checking (0 errors) and every fail-closed `bigint` invariant (0 failures) in $`33\,\mathrm{ms}`$ with zero external dependencies and zero PRNGs.

---

## Executive Verdict

| Test and Question | Headline Result | Exact Verified Numbers | Honest Status and Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1A: Even-Unimodular Norm-4 Reflection No-Go** | No single reflection ($`\det = -1`$, codimension-1 wall) in $`O^+(\mathrm{II}_{9, 1})`$ can have a norm-4 root because $`\mathrm{II}_{9, 1}`$ is even unimodular, forcing every integral reflection root to satisfy $`r^2 = 2`$ | Explicit witness $`y = (1/2)^8 \in E_8`$, $`r_4 = 2 e_5`$ ($`r_4^2 = 4`$) gives $`\langle y, r_4\rangle = 1`$ (odd), so $`s_{r_4}(y) \notin E_8 \oplus U`$ | **EXACT NO-GO FOR SINGLE NORM-4 REFLECTIONS** (norm-4 generators of $`\{3, 3, 3, 4, 3\}`$ cannot act trivially on $`V_{\perp}`$) |
| **Test 1B: Folded-Weyl Embedding $`\Gamma_{33343} \hookrightarrow W(E_{10})`$ and Transverse $`D_4`$** | $`\{3, 3, 3, 4, 3\}`$ embeds **primitively and isometrically** in $`E_{10} = \mathrm{II}_{9, 1}`$ as the exact $`\mathbb{Z}_2`$ diagram folding of over-extended hyperbolic $`E_6^{++} = T_{3, 3, 4}`$ ($`\det = -3`$, orthogonal complement $`A_2 = \mathrm{SU}(3)_F`$), with ALL six generators lifting to exact involutions $`R_0\text{–}R_5 \in W(E_{10}) \subset \mathrm{GL}(10, \mathbb{Z})`$ and exact orthogonal complement **$`V_{\perp} = D_4`$** (the 24-cell lattice) | $`\det(G_{E_{10}}) = -1`$, $`P^T G_{E_{10}} P = G_{E_8} \oplus U`$ ($`\det P = +1`$). $`M^T G_{E_{10}} M = G_v`$ ($`\det = -4`$, primitive $`gcd = 1`$). All 15 $`[3,3,3,4,3]`$ braids exact in $`\mathrm{GL}(10, \mathbb{Z})`$, $`R_i M = M s_i`$, $`\det(R_0\text{–}R_5) = (-1, -1, -1, -1, +1, +1)`$. $`V_{\perp} = D_4`$ ($`\det = +4`$, primitive, 24 roots, glue index 4). $`\sigma = -I_{D_4} \in W(D_4) \subset W(E_{10})`$ fixes $`V`$ and negates $`D_4`$. $`R_0\text{–}R_5`$ fix $`A_2 = \mathrm{SU}(3)_F`$ pointwise and generate exact $`S_3`$ (order 6, our global 3-coloring $`\varphi`$) on $`A_2(2) \subset D_4`$ while $`W(D_5)`$ fixes all of $`D_4`$ | **EXACT CONSTRUCTIVE EMBEDDING** (all 12 parent and $`D_4`$ reflections verified constructively as explicit words in $`S_0\text{–}S_9`$ up to length 42. Complete nested chain $`\{3,4,3,4\} \subset \{3,3,3,4,3\} \subset E_6^{++} \subset E_{10} \subset \mathrm{II}_{25,1}`$ verified in exact `bigint`) |
| **Test 2: $`E_8 \supset E_6 \times \mathrm{SU}(3)_F`$ Decomposition and $`E_{10}`$ Higher-Level Higgs Audit** | $`E_8`$ cleanly unifies $`\mathrm{Spin}(10) \times U(1)_\psi \times \mathrm{SU}(3)_F`$ and $`3 \times 27`$ ($`27 = 16_{+1} \oplus 10_{-2} \oplus 1_{+4}`$), giving the exact 45-triangle Freudenthal cubic invariant directly from $`\alpha + \beta + \gamma = 0`$. Both $`120_H`$ and $`\overline{126}_H`$ are provably absent in $`E_8`$ (248) and enter $`E_{10}`$ at level $`\ell_{E_9} = 1`$ as real roots ($`\gamma^2 = +2`$) with exact $`Q_\psi = -2`$ | $`240 = 72 (E_6) + 6 (A_2) + 81 (27, 3) + 81 (\overline{27}, \bar{3})`$. $`\langle Q_\psi, Q_X\rangle = 0`$. $`270 = 240 (16\cdot16\cdot10_H) + 30 (10_H\cdot10_H\cdot1) = 6 \times 45`$ ordered cubic triples, 0 same-generation couplings ($`\varepsilon_{abc}`$). $`L(\Lambda_0)`$ character $`= [1, 248, 4124, 34752, 213126, 1057504]`$. Real $`E_{10}`$ roots at $`\ell = 1`$: $`(120_H, 3)`$ (`d=2`), $`(10_H, \bar{6})`$ (`d=2`), $`(\overline{126}_H, 3)`$ (`d=3`), $`(\overline{126}_H, \bar{6})`$ (`d=4`). DHN $`\mathrm{SL}(10)`$ levels: $`45, 120, 210, 360 + 80 = 440`$ | **PARTIAL UNIFICATION WITH SHARP HONEST BOUNDARIES** ($`E_8`$ is vector-like and requires chiral orbifolding to remove $`(\overline{27}, \bar{3})`$. $`E_6`$'s $`U(1)_\psi`$ is distinct from $`\mathrm{Spin}(10)`$'s $`U(1)_X`$. Bare $`E_8`$ Yukawa is $`\varepsilon_{abc}`$ antisymmetric ($`Y_{33} = 0`$). $`E_{10}`$ $`\ell = 1`$ brings infinitely many exotics alongside $`120_H, \overline{126}_H`$. $`W(A_2) = S_3`$ commutes with $`Q_X`$ and fixes neither `(5,2,8)/(5,3,7)` nor the 14 Yukawas) |
| **Test 3: $`E_{10}`$ vs $`\mathrm{II}_{25, 1} = \Lambda_{24} \oplus U`$, BKL Collapse, $`E_4`$ Gluing, and Borcherds Identity** | $`E_{10}`$ has timelike $`\rho^2 = -1{,}240 < 0`$ and finite covolume (9 finite vertices + 1 $`E_9`$ cusp), collapsing cleanly by modulus freezing ($`10 \to 8 \to 6 \to 5`$ walls). $`\mathrm{II}_{25, 1} = \Lambda_{24} \oplus U`$ has Conway's null $`\rho^2 = 0`$, $`N_2(\Lambda_{24}) = 0`$, $`N_4(\Lambda_{24}) = 196{,}560`$, exact $`D_4`$-triality gluing $`E_4 = \Theta_{D_4}^2 + 3 \Theta_{D_4, s}^2`$, and Borcherds' denominator identity for $`j(p) - j(q)`$ | $`\rho_{E_{10}} = [30, 61, 93, 126, 160, 195, 231, 153, 76, 115]`$, $`\rho^2 = -1{,}240`$. $`\mathcal{G}_{24}`$: 4,096 words $`(1, 759, 2576, 759, 1)`$. $`\det(G_{\Lambda_{24}}) = +1`$, $`N_4 = 1104 + 97152 + 98304 = 196{,}560`$. $`E_4 = \Theta_{D_4}^2 + 3 \Theta_{D_4, s}^2`$ exact through $`q^8`$. Borcherds product $`= j(p) - j(q)`$ exact through $`p^4 q^4`$ (0 errors) | **EXACT LATTICE AND MODULAR CLOSURE WITH HONEST SUPERPOTENTIAL GAP** ($`E_4`$ and $`j = E_4^3/\eta^{24}`$ arise directly from $`D_4 \oplus D_4 \subset E_8`$ and $`\mathrm{II}_{25, 1}`$, whereas $`\eta^{-6} = \Delta^{-1}/^4`$ is a 4D $`N = 1`$ Kähler-weight $`-3`$ factor (6 compact modes, not 24) and neither $`E_{10}`$ nor $`\mathrm{II}_{25, 1}`$ fixes the discrete flux polynomial $`1 + 6u + 10u^2`$) |

---

## Test 1 Exact Isometric Embedding of $`\{3, 3, 3, 4, 3\}`$ in $`E_{10} = \mathrm{II}_{9, 1}`$ and $`\mathrm{II}_{25, 1}`$

### 1A Unimodular Cartan Matrix $`G_{E_{10}}`$ and Explicit Isomorphism $`E_{10} \cong E_8 \oplus U`$

Indexing the $`T_{2, 3, 7}`$ Dynkin diagram of $`E_{10}`$ with spine $`\alpha_0 - \alpha_1 - \alpha_2 - \alpha_3 - \alpha_4 - \alpha_5 - \alpha_6 - \alpha_7 - \alpha_8`$ and branch node $`\alpha_9`$ attached to $`\alpha_6`$ ($`E_8`$ on $`\alpha_2\text{–}\alpha_9`$, affine $`E_9 = E_8^{(1)}`$ on $`\alpha_1\text{–}\alpha_9`$), exact Bareiss elimination and Jacobi diagonalization give:

- $`\det(G_{E_{10}}) = -1`$, all 10 diagonal entries equal to $`+2`$ (even unimodular), exact signature $`(9, 1)`$ (9 positive eigenvalues, 1 negative eigenvalue).
- Let $`\delta = (0, 1, 2, 3, 4, 5, 6, 4, 2, 3)`$ be the affine $`E_9`$ null vector ($`\langle\delta, \delta\rangle = 0`$, $`\langle\delta, \alpha_i\rangle = 0`$ for $`i = 1\text{–}9`$, $`\langle\delta, \alpha_0\rangle = -1`$) and $`f = -\alpha_0 - \delta = (-1, -1, -2, -3, -4, -5, -6, -4, -2, -3)`$ ($`\langle f, f\rangle = 0`$, $`\langle\delta, f\rangle = +1`$, $`\langle f, \alpha_i\rangle = 0`$ for $`i = 2\text{–}9`$).
- Forming the $`10 \times 10`$ unimodular matrix $`P = [e_2, e_3, e_4, e_5, e_6, e_7, e_8, e_9, \delta, f]`$ yields $`\det(P) = +1`$ and exact block diagonalization:

$$P^T G_{E_{10}} P = G_{E_8} \oplus \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} = G_{E_8} \oplus U.$$

### 1B Even-Unimodular Reflection-Norm Obstruction

For any even unimodular lattice $`L = L^*`$ (including $`E_8`$, $`\mathrm{II}_{9, 1} = E_{10}`$, and $`\mathrm{II}_{25, 1}`$), a reflection $`s_r(x) = x - (2 \langle x, r\rangle / r^2) r`$ across a primitive positive-norm vector $`r \in L`$ preserves $`L`$ if and only if $`2 \langle L, r\rangle \subseteq r^2 \mathbb{Z}`$. Unimodularity forces $`\langle L, r\rangle = \mathbb{Z}`$, hence $`r^2 | 2`$. Because $`L`$ is even, **$`r^2 = 2`$ is the sole allowed norm for any single reflection in $`O^+(\mathrm{II}_{9, 1})`$**.

Consequently, the norm-4 roots $`r_4`$ and $`r_5`$ of $`\{3, 3, 3, 4, 3\}`$ ($`G_v`$ diagonal $`[2, 2, 2, 2, 4, 4]`$) cannot lift to single codimension-1 reflections ($`\det = -1`$) inside $`O^+(\mathrm{II}_{9, 1})`$. Explicitly, for $`r_4 = (0, 0, 0, 0, 2, 0, 0, 0 | 0, 0) \in E_8 \oplus U`$ and the spinor vector $`y = (1/2, 1/2, 1/2, 1/2, 1/2, 1/2, 1/2, 1/2 | 0, 0) \in E_8 \oplus U`$, $`\langle y, r_4\rangle = 1`$ is odd, so $`s_{r_4}(y) = y - 1/2 r_4`$ has one negative entry and leaves $`E_8 \oplus U`$.

### 1C Exact Folded-Weyl Embedding $`\Gamma_{33343} \hookrightarrow W(E_{10})`$ Through $`E_6^{++} = T_{3, 3, 4}`$

Although single norm-4 reflections do not exist in $`O^+(\mathrm{II}_{9, 1})`$, $`\{3, 3, 3, 4, 3\}`$ lifts **exactly** into the Weyl group $`W(E_{10}) \subset O^+(\mathrm{II}_{9, 1}) \subset \mathrm{GL}(10, \mathbb{Z})`$ via $`\mathbb{Z}_2`$ diagram folding of the rank-8 over-extended hyperbolic root system $`E_6^{++} = T_{3, 3, 4}`$!

Inside $`E_8 \oplus U`$, take the 8 norm-2 real roots of $`E_{10}`$:

| Parent Root | Coordinates in $`E_8 \oplus U`$ | Exact Integer Vector in $`E_{10}`$ Simple-Root Basis $`\alpha_0\text{–}\alpha_9`$ |
| :--- | :--- | :--- |
| $`\gamma_0`$ | $`(1, -1, 0, 0, 0, 0, 0, 0 \Vert 0, 0)`$ | `[0, 0, 0, 0, 0, 0, 0, 0, 1, 0]` ($`= \alpha_8`$) |
| $`\gamma_1`$ | $`(0, 1, -1, 0, 0, 0, 0, 0 \Vert 0, 0)`$ | `[0, 0, 0, 0, 0, 0, 0, 1, 0, 0]` ($`= \alpha_7`$) |
| $`\gamma_2`$ | $`(0, 0, 1, -1, 0, 0, 0, 0 \Vert 0, 0)`$ | `[0, 0, 0, 0, 0, 0, 1, 0, 0, 0]` ($`= \alpha_6`$) |
| $`\gamma_3`$ | $`(0, 0, 0, 1, -1, 0, 0, 0 \Vert 0, 0)`$ | `[0, 0, 0, 0, 0, 1, 0, 0, 0, 0]` ($`= \alpha_5`$) |
| $`\alpha_4`$ | `(0, 0, 0, 0, 1, 1, 0, 0 \| 0, 0)` | `[0, 0, 1, 2, 2, 2, 3, 2, 1, 2]` |
| $`\beta_4`$ | $`(0, 0, 0, 0, 1, -1, 0, 0 \Vert 0, 0)`$ | `[0, 0, 0, 0, 1, 0, 0, 0, 0, 0]` ($`= \alpha_4`$) |
| $`\alpha_5`$ | $`(-1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2 \Vert 1, 0)`$ | `[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]` ($`= \alpha_1`$) |
| $`\beta_5`$ | $`(-1/2, -1/2, -1/2, -1/2, -1/2, +1/2, -1/2, +1/2 \Vert 0, -1)`$ | `[1, 1, 1, 1, 0, 0, 0, 0, 0, 0]` |

These 8 norm-2 roots satisfy $`\langle\alpha_4, \beta_4\rangle = \langle\alpha_5, \beta_5\rangle = 0`$ and reproduce the exact $`T_{3, 3, 4} = E_6^{++}`$ Cartan matrix ($`\det = -3`$, signature $`(7, 1)`$). Their exact orthogonal complement inside $`\mathrm{II}_{9, 1}`$ is **$`A_2 = \mathrm{SU}(3)_F`$** ($`\det = +3`$, glue index $`[\mathrm{II}_{9, 1} : E_6^{++} \oplus A_2] = 3`$), spanned by:

- $`\mu_1 = (0, 0, 0, 0, 0, 0, 1, 1 | 0, 1) = [-1, -1, -1, -3, -4, -5, -6, -4, -2, -3]`$
- $`\mu_2 = (0, 0, 0, 0, 0, 0, 1, -1 | -1, 0) = [0, -1, -2, -3, -3, -3, -3, -2, -1, -1]`$

Now fold the two symmetric legs of $`E_6^{++}`$ by setting $`r_i = \gamma_i`$ ($`i = 0\text{–}3`$), $`r_4 = \alpha_4 + \beta_4`$, and $`r_5 = \alpha_5 + \beta_5`$. This gives the explicit $`10 \times 6`$ integer embedding matrix $`M_{E_{10}} \in \mathbb{Z}^{10 \times 6}`$ (rows $`\alpha_0\text{–}\alpha_9`$, columns $`r_0\text{–}r_5`$):

$$
M_{E_{10}} = \begin{pmatrix}
0 & 0 & 0 & 0 & 0 & 1 \\
0 & 0 & 0 & 0 & 0 & 2 \\
0 & 0 & 0 & 0 & 1 & 1 \\
0 & 0 & 0 & 0 & 2 & 1 \\
0 & 0 & 0 & 0 & 3 & 0 \\
0 & 0 & 0 & 1 & 2 & 0 \\
0 & 0 & 1 & 0 & 3 & 0 \\
0 & 1 & 0 & 0 & 2 & 0 \\
1 & 0 & 0 & 0 & 1 & 0 \\
0 & 0 & 0 & 0 & 2 & 0
\end{pmatrix}.
$$

Direct exact `bigint` checks confirm:
1. **Exact isometric primitive embedding:** $`M_{E_{10}}^T G_{E_{10}} M_{E_{10}} = G_v(\{3, 3, 3, 4, 3\})`$ ($`\det = -4`$, signature $`(5, 1)`$), and the `gcd` of its $`6 \times 6`$ minors is 1 ($`im(M_{E_{10}})`$ is strictly primitive in $`\mathrm{II}_{9, 1}`$).
2. **Exact lifted $`\mathrm{GL}(10, \mathbb{Z})`$ generators inside $`W(E_{10})`$:** Defining $`R_i = s_{\gamma_i}`$ ($`i = 0\text{–}3`$, $`\det = -1`$) and the commuting orthogonal reflection products $`R_4 = s_{\alpha_4} s_{\beta_4}`$, $`R_5 = s_{\alpha_5} s_{\beta_5}`$ ($`\det = +1`$):
   - Every single root among the 8 parent roots and 4 $`D_4`$ roots below reduces constructively to a simple root $`\alpha_j`$ of $`E_{10}`$ via explicit words in the 10 simple reflections $`S_0\text{–}S_9`$ (maximum descent word length 42), proving $`R_0\text{–}R_5 \in W(E_{10})`$ without invoking external classification theorems.
   - All six satisfy $`R_i^T G_{E_{10}} R_i = G_{E_{10}}`$, $`R_i^2 = I_{10}`$, exact equivariance $`R_i M_{E_{10}} = M_{E_{10}} s_i`$, and all 15 Coxeter braid orders $`[3, 3, 3, 4, 3]`$ globally on all of $`\mathbb{Z}^{10}`$.

### 1D Exact Transverse Complement $`V_{\perp} = D_4`$ and Global $`S_3`$ 3-Coloring Mechanism

Computing $`V_{\perp} = (\{3, 3, 3, 4, 3\})^{\perp} \cap \mathrm{II}_{9, 1}`$ directly gives the exact parametrization in $`E_8 \oplus U`$:

$$w(a, b, c, d) = (0, 0, 0, 0, 0, a, c - d, b \mid d, c), \qquad a + b + c + d \in 2\mathbb{Z}, \qquad w^2 = a^2 + b^2 + c^2 + d^2.$$

This is **uniquely isometric to the 24-cell root lattice $`D_4`$** ($`\det = +4`$, signature $`(4, 0)`$, primitive in $`\mathrm{II}_{9, 1}`$, glue index $`[\mathrm{II}_{9, 1} : V \oplus D_4] = 4`$, exactly 24 norm-2 roots $`\Phi_{\perp}`$). Because $`D_4`$ is the unique even positive-definite rank-4 lattice of determinant 4, every primitive isometric embedding of $`\{3, 3, 3, 4, 3\}`$ into $`\mathrm{II}_{9, 1}`$ has transverse complement uniquely isometric to $`D_4`$. Note that $`d_3 = -\alpha_0`$ (the over-extended gravitational root of $`E_{10}`$) sits directly as a simple root of $`V_{\perp} = D_4`$.

Two structural identities lock $`V_{\perp} = D_4`$ to the physics of $`\{3, 3, 3, 4, 3\}`$:
1. **Exact folding involution $`\sigma \in W(D_4) \subset W(E_{10})`$:** Multiplying the reflections across four mutually orthogonal $`D_4`$ roots $`(1, \pm1, 0, 0)`$ and $`(0, 0, 1, \pm1)`$ yields $`\sigma = -I_{D_4} \in W(D_4) \subset W(E_{10})`$ ($`\sigma^2 = I_{10}`$, $`\det \sigma = +1`$). It commutes with all six $`R_0\text{–}R_5`$, swaps $`\alpha_4 \leftrightarrow \beta_4`$ and $`\alpha_5 \leftrightarrow \beta_5`$, acts as $`-I_4`$ on $`D_4`$, and has exact fixed sublattice $`Fix(\sigma) \cap \mathrm{II}_{9, 1} = im(M_{E_{10}}) = \{3, 3, 3, 4, 3\}`$.
2. **Transverse $`D_4 \supset A_2 \oplus A_2(2)`$ and global $`S_3`$ 3-coloring:** Inside $`V_{\perp} = D_4`$, $`A_2 = \mathrm{SU}(3)_F`$ ($`\det = 3`$) is orthogonally paired (index 3) with $`A_2(2) = span(\alpha_4 - \beta_4, \alpha_5 - \beta_5)`$ ($`\det = 12`$). All six generators $`R_0\text{–}R_5`$ act as $`+I_2`$ on $`A_2 = \mathrm{SU}(3)_F`$, while on $`A_2(2)`$ they generate an exact order-6 $`S_3`$ group ($`R_0\text{–}R_3 = id`$, $`R_4 = s_{\alpha_4 - \beta_4}`$, $`R_5 = s_{\alpha_5 - \beta_5}`$), reproducing our canonical global 3-coloring homomorphism $`\varphi : \Gamma_{33343} \twoheadrightarrow S_3`$ identically. Furthermore, the chiral $`\mathrm{Spin}(10)`$ Weyl subgroup $`W(D_5) = \langle R_0, R_1, R_2, R_3, R_4 R_3 R_4\rangle`$ acts trivially ($`+I_4`$) on all of $`D_4`$.

### 1E Complete 4-Tier Nested Totally Geodesic Chain

Lifting our index-1 $`\{3, 4, 3, 4\}`$ generators from $`v_0^{\perp} \subset \{3, 3, 3, 4, 3\}`$ directly into $`W(E_{10})`$ ($`T_0\text{–}T_3 = R_2\text{–}R_5`$, $`T_4 = W R_1 W^{-1}`$ with $`W = R_1 R_0 R_2 R_3 R_4 R_3 R_2`$) and embedding $`E_{10} = E_8 \oplus U`$ as a direct summand of $`\mathrm{II}_{25, 1} = E_8 \oplus U \oplus E_8 \oplus E_8`$ ($`\det = -1`$, signature $`(25, 1)`$) establishes the exact totally geodesic chain:

| Level | Lattice / Coxeter Group | Space | Rank | $`\det(G)`$ | Orthogonal Complement in $`E_{10}`$ or $`\mathrm{II}_{25, 1}`$ | Glue Index |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| 1 | $`\{3, 4, 3, 4\}`$ (4D 24-cell) | $`\mathbb{H}^4`$ | 5 | $`-8`$ | $`D_4 \oplus A_1`$ in $`E_{10}`$ ($`\det = +8`$, 26 roots) | 8 |
| 2 | $`\{3, 3, 3, 4, 3\}`$ (5D 5-orthoplex) | $`\mathbb{H}^5`$ | 6 | $`-4`$ | $`D_4`$ in $`E_{10}`$ ($`\det = +4`$, 24 roots) | 4 |
| 3 | $`E_6^{++} = T_{3, 3, 4}`$ (over-extended $`E_6`$) | $`\mathbb{H}^7`$ | 8 | $`-3`$ | $`A_2 = \mathrm{SU}(3)_F`$ in $`E_{10}`$ ($`\det = +3`$, 6 roots) | 3 |
| 4 | $`E_{10} = \mathrm{II}_{9, 1} = E_8 \oplus U`$ | $`\mathbb{H}^9`$ | 10 | $`-1`$ | $`E_8 \oplus E_8`$ in $`\mathrm{II}_{25, 1}`$ ($`\det = +1`$, 480 roots) | 1 |
| 5 | $`\mathrm{II}_{25, 1} \cong E_8^{\oplus 3} \oplus U \cong \Lambda_{24} \oplus U`$ | $`\mathbb{H}^{25}`$ | 26 | $`-1`$ | trivial (ambient even unimodular parent) | 1 |

---

## Test 2 $`E_8 \supset E_6 \times \mathrm{SU}(3)_F`$ Exact 240-Root Decomposition and $`E_{10}`$ Higher-Level Audit

### 2A Explicit 240-Root Decomposition and Separation of $`U(1)_\psi`$ from $`U(1)_X`$

Enumerating all 240 norm-2 roots of $`E_8`$ (112 integer $`D_8`$ roots $`(\pm1, \pm1, 0^6)`$ plus 128 half-integer spinor roots $`(\pm1/2)^8`$ with even minus count) and placing $`A_2 = \mathrm{SU}(3)_F`$ on $`x_6 + x_7 + x_8 = 0`$ ($`\beta_1 = e_6 - e_7`$, $`\beta_2 = e_7 - e_8`$, $`\det = 3`$) with $`E_6 = A_2^{\perp}`$ ($`x_6 = x_7 = x_8`$, $`\det = 3`$) produces the exact partition:

- **$`E_6`$ (72 roots, $`78 = 72 + 6`$ adjoint):** 40 $`D_5 = \mathrm{Spin}(10)`$ roots ($`Q_\psi = 0`$), 16 conjugate spinor roots ($`\overline{16}`$, $`Q_\psi = +3`$), and 16 spinor roots (16, $`Q_\psi = -3`$).
- **$`A_2 = \mathrm{SU}(3)_F`$ (6 roots, $`8 = 6 + 2`$ adjoint):** $`\pm(e_6 - e_7)`$, $`\pm(e_7 - e_8)`$, $`\pm(e_6 - e_8)`$.
- **$`(27, 3)`$ (81 roots) and $`(\overline{27}, \bar{3})`$ (81 roots):** Each of the three generations $`a \in \{6, 7, 8\}`$ decomposes identically under $`\mathrm{Spin}(10) \times U(1)_\psi`$ (where $`Q_\psi = -2(x_6 + x_7 + x_8)`$) as:

$$27 = 16_{+1} \oplus 10_{-2} \oplus 1_{+4}, \qquad \mathrm{Tr}_{27}(Q_\psi) = 16(1) + 10(-2) + 1(4) = 0, \qquad \mathrm{Tr}_{27}(Q_\psi^3) = 16 - 80 + 64 = 0.$$

A critical distinction emerges immediately when comparing $`E_6`$ to our 5-orthoplex $`U(1)_X`$ bulk flux:
- **$`U(1)_\psi`$** ($`Q_\psi = -2(x_6 + x_7 + x_8)`$) is the Cartan generator of $`E_6 \supset \mathrm{Spin}(10) \times U(1)_\psi`$. It is uniform ($`+1`$) across the entire $`16_L`$ spinor and separates $`16_L`$, $`10_H`$, and $`1_S`$ inside 27.
- **$`U(1)_X`$** ($`Q_X = 2(x_1 + x_2 + x_3 - x_4 - x_5)`$) is the Cartan generator of $`\mathrm{Spin}(10) \supset \mathrm{SU}(5) \times U(1)_X`$, already present inside one 5-orthoplex cell without invoking $`E_6`$. It satisfies **$`\langle Q_\psi, Q_X\rangle = 0`$**, decomposes $`16 = 10_{+1} \oplus \bar{5}_{-3} \oplus 1_{+5}`$ and $`10 = 5_{-2} \oplus \bar{5}_{+2}`$, and satisfies all gauge anomaly traces $`\mathrm{Tr}(X) = \mathrm{Tr}(X^3) = \mathrm{Tr}(T_{3L}^2 X) = \mathrm{Tr}(Y^2 X) = 0`$.

### 2B Exact $`E_6`$ Freudenthal Cubic Invariant $`27^3 \to 1`$ and Bare $`E_8`$ Antisymmetry

Counting all root triples $`(\alpha, \beta, \gamma) \in 27_6 \times 27_7 \times 27_8`$ satisfying $`\alpha + \beta + \gamma = 0`$ directly in $`E_8`$ gives:
- **240 ordered $`(16, 16, 10_H)`$ Yukawa root triples** (80 per Higgs-generation slot, corresponding to 40 unordered triangles in the single 27 cubic invariant $`I_3(27)`$).
- **30 ordered $`(10_H, 10_H, 1_S)`$ singlet-Higgs root triples** (10 per singlet slot, corresponding to 5 unordered triangles).
- **Total: $`270 = 6 \times 45`$ ordered triples**, matching the 45 tritangent planes of a cubic surface (27 lines, 45 triangles).
- **Exact flavor antisymmetry obstruction:** Testing all triples $`(\alpha, \beta, \gamma)`$ with $`\alpha, \beta \in 27_6`$ (same generation) and $`\gamma \in 27_c`$ ($`c \in \{6, 7, 8\}`$) yields **0 solutions**. Because the $`E_8`$ bracket $`(27, 3) \times (27, 3) \to (\overline{27}, \bar{3})`$ contracts $`\mathrm{SU}(3)_F`$ via $`\varepsilon_{abc}`$, the bare $`E_8`$ Yukawa coupling $`\varepsilon_{abc} 16_a 16_b 10_{H, c}`$ is strictly antisymmetric in generation indices and forces $`Y_{33} = 0`$ until $`\mathrm{SU}(3)_F`$ is broken by symmetric $`\bar{6}`$ Higgs/flavon states or modular forms.

### 2C $`120_H`$ and $`\overline{126}_H`$ Absence in $`E_8`$ vs Real Roots at $`E_{10}`$ Level $`\ell_{E_9} = 1`$

In $`E_8`$, every root $`\alpha`$ has $`\lVert \alpha \rVert^2 = 2`$, so its $`\mathrm{Spin}(10) = \mathbb{R}^5`$ weight projection satisfies $`\lVert \alpha|_{D_5} \rVert^2 \le 2`$. Because the highest weights of $`120_H`$ ($`(1, 1, 1, 0, 0)`$) and $`\overline{126}_H`$ ($`(1, 1, 1, 1, -1)`$) have squared norms $`3 > 2`$ and $`5 > 2`$, **neither $`120_H`$ nor $`\overline{126}_H`$ can exist inside the 248 adjoint of $`E_8`$**.

Moving from $`E_8`$ to the hyperbolic Kac-Moody algebra $`E_{10}`$ resolves this norm ceiling at level $`\ell_{E_9} = n_0 = 1`$ (the basic affine $`E_9`$ highest-weight module $`L(\Lambda_0)`$, whose verified $`q`$-character is $`\Theta_{E_8}(q)/\eta(q)^8 = 1 + 248 q + 4{,}124 q^2 + 34{,}752 q^3 + 213{,}126 q^4 + 1{,}057{,}504 q^5 + \text{–}.`$):

| $`E_{10}`$ Level and Depth | $`\mathrm{Spin}(10) \times \mathrm{SU}(3)_F`$ Multiplet | Parent $`E_8`$ Irrep | $`\lVert x \rVert^2_{E_8}`$ | `(u, v)` in $`U`$ | $`E_{10}`$ Norm $`\gamma^2 = \lVert x \rVert^2 + 2uv`$ | $`Q_\psi`$ |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| $`\ell = 1, d = 2`$ | $`(120_H, 3)`$ | 3,875 | 4 | $`(1, -1)`$ | **$`+2`$ (real root)** | **$`-2`$** |
| $`\ell = 1, d = 2`$ | $`(10_H, \bar{6})`$ (flavor-symmetric!) | 3,875 | 4 | $`(1, -1)`$ | **$`+2`$ (real root)** | **$`-2`$** |
| $`\ell = 1, d = 3`$ | $`(\overline{126}_H, 3)`$ | 30,380 | 6 | $`(2, -1)`$ | **$`+2`$ (real root)** | **$`-2`$** |
| $`\ell = 1, d = 4`$ | $`(\overline{126}_H, \bar{6})`$ (flavor-symmetric!) | 27,000 | 8 | $`(3, -1)`$ | **$`+2`$ (real root)** | **$`-2`$** |

The $`E_8`$ weight $`x = (1, 1, 1, 1, -1, -1, 1, 1)`$ of $`(\overline{126}_H, \bar{6})`$ lies in the $`W(E_8)`$ orbit of the dominant weight $`2 \theta_{E_8} = 2 \omega_8`$ ($`\lVert x \rVert^2 = 8`$), generating the 27,000 irrep in $`Sym^2(248) = 1 \oplus 3{,}875 \oplus 27{,}000`$ at $`E_9`$ depth $`d = 4`$. All four multiplets needed for realistic $`\mathrm{Spin}(10)`$ flavor closure appear as **exact real roots ($`\gamma^2 = +2`$) of $`E_{10}`$** carrying the exact $`Q_\psi = -2`$ charge required to contract with $`16_{+1} \times 16_{+1}`$. Under the complementary Damour-Henneaux-Nicolai $`\mathrm{SL}(10)`$ ($`A_9`$) grading by the branch node $`\alpha_9`$, exact root enumeration confirms $`\ell_{A_9} = 0`$: 45 positive $`A_9`$ roots ($`\mathrm{GL}(10)`$ metric), $`\ell_{A_9} = 1`$: 120 real roots ($`\Lambda^3(10)`$ 3-form), $`\ell_{A_9} = 2`$: 210 real roots ($`\Lambda^6(10)`$ 6-form), and $`\ell_{A_9} = 3`$: 360 real roots plus 10 null roots of multiplicity 8 ($`360 + 80 = 440`$, the $`(8, 1)`$ dual graviton).

### 2D Brutal Honesty Audit of What $`E_8 / E_{10}`$ Does and Does Not Fix

| Question | Fixed by $`E_8 / E_{10}`$? | Exact Reason |
| :--- | :---: | :--- |
| Why $`\mathrm{Spin}(10)`$, $`U(1)_\psi`$, $`U(1)_X`$, and $`\mathrm{SU}(3)_F`$ coexist | **YES** | All sit inside $`E_8 \subset E_{10}`$ ($`248 = (78,1) \oplus (1,8) \oplus (27,3) \oplus (\overline{27},\bar{3})`$), and $`E_6^{++} \oplus A_2 \subset E_{10}`$ embeds $`\{3,3,3,4,3\}`$ directly |
| Why $`16_L`$ and $`10_H`$ share a multiplet and Yukawa coupling | **YES** | $`27 = 16_{+1} \oplus 10_{-2} \oplus 1_{+4}`$ with exact 45-triangle Freudenthal cubic invariant $`I_3(27)`$ |
| Why $`120_H`$, $`\overline{126}_H`$, and symmetric $`\bar{6}`$ Higgs states exist in the root lattice | **PARTIAL** | Absent in $`E_8`$, present as real roots at $`E_{10}`$ level $`\ell = 1`$ ($`d = 2, 3, 4`$), but accompanied by huge exotic irreps (`54, 210, 3875, 27000, 30380, ...`) and infinitely many imaginary roots with no mass-splitting mechanism inside $`E_{10}`$ alone |
| Chiral $`3 \times 16_L`$ without mirror $`3 \times \overline{16}_R`$ | **NO** | 248 is real ($`(27,3) \oplus (\overline{27},\bar{3})`$), so chiral projection still requires an external orbifold/boundary condition |
| $`U(1)_X`$ bulk-flux slope $`(5, 2, 8)`$ vs $`(5, 3, 7)`$ | **NO** | $`W(A_2) = S_3`$ commutes identically with $`Q_X`$ (0 discrepancy across all $`6 \times 240`$ root actions) and our $`(w^n, w^n, 1)`$ profile breaks $`S_3 \to S_2 \times 1`$ |
| The 14 dimensionless $`O(1)`$ Yukawas or locked $`+\tau_{1610}`$ | **NO** | Continuous Yukawa ratios and the quadratic flux polynomial $`1 + 6u + 10u^2`$ are not constrained by $`E_8`$ or $`E_{10}`$ root geometry |

---

## Test 3 Weyl Vectors and Borcherds Modular Forms

### 3A Timelike $`E_{10}`$ Weyl Vector and Finite-Covolume BKL Collapse

Inverting the unimodular matrix $`G_{E_{10}}`$ over exact `bigint` yields the unique Weyl vector $`\rho_{E_{10}} = -G_{E_{10}}^{-1} (1, \dots, 1)^T`$ satisfying $`\langle\rho_{E_{10}}, \alpha_i\rangle = -1`$ for all $`i = 0\text{–}9`$:

$$\rho_{E_{10}} = (30,\, 61,\, 93,\, 126,\, 160,\, 195,\, 231,\, 153,\, 76,\, 115), \qquad \rho_{E_{10}}^2 = -1240 < 0.$$

This matches the Freudenthal-de Vries strange formula identically: in $`E_8 \oplus U`$, $`\rho_{E_{10}} = (-\rho_{E_8} | 31, -30)`$, giving $`\lVert \rho_{E_8} \rVert^2 + 2(31)(-30) = (30/12)(248) - 1{,}860 = 620 - 1{,}860 = -1{,}240`$. Because $`\rho_{E_{10}}`$ is strictly timelike, it sits at an interior point of $`\mathbb{H}^9`$ equidistant from all 10 walls of the fundamental Coxeter simplex $`\Delta_{E_{10}}`$.

Checking all 10 fundamental simplex vertices $`w_k = -G_{E_{10}}^{-1} e_k`$ ($`w_k^2 = (G_{E_{10}}^{-1})_{kk} = -\det(G_{E_{10}} \ \{k\})`$) proves finite covolume ($`vol(\mathbb{H}^9 / W(E_{10})) < \infty`$) directly by Vinberg's criterion:
- **$`k = 0`$ ($`E_9 = E_8^{(1)}`$, affine):** $`w_0^2 = 0`$ (the single ideal parabolic cusp $`\delta`$).
- **$`k = 1\text{–}9`$ (all finite spherical subdiagrams):** $`w_k^2 = [-2, -6, -12, -20, -30, -42, -18, -4, -10]`$, all strictly timelike ($`< 0`$).

Freezing transverse moduli in $`V_{\perp} = D_4`$ collapses the 10-wall $`E_{10}`$ cosmological BKL billiard cleanly through a chain of finite-covolume hyperbolic sub-billiards:
1. **$`E_{10} = \mathrm{II}_{9, 1}`$** ($`\mathbb{H}^9`$, 10 walls, 9 finite vertices + 1 $`E_9`$ cusp, $`\rho^2 = -1{,}240`$).
2. Freeze 2 $`A_2 = \mathrm{SU}(3)_F`$ moduli → **$`E_6^{++} = T_{3, 3, 4}`$** ($`\mathbb{H}^7`$, 8 walls, 7 finite vertices + 1 $`E_6^{(1)}`$ cusp, finite covolume verified).
3. Freeze 2 $`A_2(2)`$ folding moduli (imposing $`\sigma = -I_{D_4}`$) → **$`\{3, 3, 3, 4, 3\}`$** ($`\mathbb{H}^5`$, 6 walls, 5 finite vertices + 1 $`\tilde{F}_4`$ cusp, finite covolume).
4. Freeze 1 $`A_1 = r_0`$ edge-bisector modulus → **$`\{3, 4, 3, 4\}`$** ($`\mathbb{H}^4`$, 5 walls, 4 finite vertices + 1 $`\tilde{C}_3`$ cusp, finite covolume).

### 3B Binary Golay Code $`\mathcal{G}_{24}`$ and Conway Null Weyl Vector in $`\mathrm{II}_{25, 1}`$

Constructing the extended binary Golay code $`\mathcal{G}_{24} = [I_{12} | A]`$ via the $`\mathbb{F}_{11}`$ Paley non-residue set $`\{0, 2, 6, 7, 8, 10\}`$ and enumerating all 4,096 codewords confirms it is doubly even, self-dual, and has exact weight enumerator $`1 + 759 y^8 + 2{,}576 y^{12} + 759 y^{16} + y^{24}`$.

From its generator rows $`g_1\text{–}g_{11}`$, the upper-triangular $`24 \times 24`$ scaled basis ($`row 0 = (1^{23}, -3)`$, $`rows 1\text{–}11 = 2 g_k`$, $`rows 12\text{–}22 = 4(e_j + e_{23})`$, $`row 23 = 8 e_{23}`$) has determinant $`2^{36} = 8^{12}`$, giving exact integer Leech Gram matrix $`G_{\Lambda_{24}} = (1/8) B B^T`$:
- **$`\det(G_{\Lambda_{24}}) = +1`$**, all 24 diagonal entries even, strictly positive definite (24 positive eigenvalues, $`\lambda_{\mathrm{min}} = 0.001656`$).
- **Zero norm-2 roots ($`N_2(\Lambda_{24}) = 0`$) proven directly:** minimum nonzero Golay weight 8 forces every nonzero even-class vector to have $`\sum v_i^2 \ge 32`$, and every codeword weight $`w \in \{0, 8, 12, 16, 24\}`$ gives $`2w - 24 \equiv 0 (mod 8) \neq 4 (mod 8)`$, ruling out $`(\pm1)^{24}`$ in the odd class and forcing $`\sum v_i^2 \ge 9 + 23 = 32`$ ($`norm^2 \ge 4`$).
- **Exact minimal norm-4 shell:** 1,104 ($`(\pm4)^2 0^{22}`$) `+ 97,152` ($`759 \times 128`$ octads) `+ 98,304` ($`24 \times 4{,}096`$ odd vectors) $`= 196{,}560`$, with all 759 octad vectors and representative shape-1 and shape-3 vectors verified to lie in the integer span of $`B`$.

Forming $`\mathrm{II}_{25, 1} = \Lambda_{24} \oplus U`$ ($`\det = -1`$, signature $`(25, 1)`$), Conway's Weyl vector $`\rho_{25, 1} = (0 | 0, -1)`$ is **strictly null ($`\rho_{25, 1}^2 = 0`$)** in sharp contrast to $`E_{10}`$'s timelike $`\rho_{E_{10}}^2 = -1{,}240`$. Every Leech root $`r_\lambda = (\lambda | 1, 1 - \lambda^2/2)`$ ($`\lambda \in \Lambda_{24}`$) satisfies $`r_\lambda^2 = 2`$, $`\langle\rho_{25, 1}, r_\lambda\rangle = -1`$, and:

$$\langle r_\lambda, r_\mu \rangle = 2 - \frac{1}{2}\|\lambda - \mu\|^2 \le 0,$$

explicitly verified across minimal ($`\lVert \lambda - \mu \rVert^2 = 4 \to 0`$), dodecad ($`6 \to -1`$), and norm-8 ($`8 \to -2`$) Leech pairs, confirming that $`\Lambda_{24}`$ is literally the cusp horosphere of $`\mathrm{II}_{25, 1}`$.

### 3C Exact $`D_4`$ Triality Gluing $`E_4 = \Theta_{D_4}^2 + 3 \Theta_{D_4, s}^2`$ and Borcherds Denominator Identity

Direct lattice shell enumeration establishes:
1. **$`E_8`$ shells match $`E_4(\tau)`$:** Enumerating $`E_8`$ shells $`n = 0\text{–}3`$ yields $`[1, 240, 2160, 6720]`$, matching $`E_4(\tau) = 1 + 240 \sum \sigma_3(n) q^n`$ identically.
2. **Two 24-cell $`D_4`$ horospheres glue via $`\mathrm{Spin}(8)`$ triality to $`E_8`$:** Enumerating $`D_4`$ ($`\Theta_{D_4}(q) = 1 + 24 q + 24 q^2 + 96 q^3 + 24 q^4 + 144 q^5 + 96 q^6 + 192 q^7 + 24 q^8 + \text{–}.`$) and all three cosets $`D_4 + v`$, $`D_4 + s`$, $`D_4 + c`$ (all identically equal by $`\mathrm{Spin}(8)`$ triality to $`\Theta_{D_4, s}(q) = 8 q^{1/2} + 32 q^{3/2} + 48 q^{5/2} + 64 q^{7/2} + 104 q^{9/2} + 96 q^{11/2} + 112 q^{13/2} + 192 q^{15/2} + \text{–}.`$) verifies term-by-term through $`q^8`$:

$$E_4(\tau) = \Theta_{E_8}(\tau) = \Theta_{D_4}(\tau)^2 + 3\,\Theta_{D_4, s}(\tau)^2.$$

3. **Exact `bigint` modular identities and Borcherds denominator identity:**
   - $`\Delta(\tau) = \eta(\tau)^{24} = q \prod (1 - q^n)^{24} = q - 24 q^2 + 252 q^3 - 1{,}472 q^4 + 4{,}830 q^5 - 6{,}048 q^6 - 16{,}744 q^7 + \text{–}.`$
   - $`\Theta_{\Lambda_{24}}(\tau) = E_4(\tau)^3 - 720 \Delta(\tau) = 1 + 0 q + 196{,}560 q^2 + 16{,}773{,}120 q^3 + 398{,}034{,}000 q^4 + 4{,}629{,}381{,}120 q^5 + \text{–}.`$
   - $`j(\tau) - 744 = E_4(\tau)^3/\Delta(\tau) - 744 = q^{-1} + 0 + 196{,}884 q + 21{,}493{,}760 q^2 + 864{,}299{,}970 q^3 + 20{,}245{,}856{,}256 q^4 + \text{–}.`$
   - **Borcherds product identity verified with 0 errors through $`p^4 q^4`$:**

$$p^{-1} \prod_{\substack{m > 0 \\ n \ge -1}} \bigl(1 - p^m q^n\bigr)^{c(mn)} = j(p) - j(q).$$

4. **Honest relation to our superpotential $`W = S P(u) / \eta(\tau)^6`$:** While $`E_4(\tau)`$ arises directly from gluing two $`D_4`$ 24-cell horospheres into $`E_8`$ and $`j(\tau) = E_4(\tau)^3/\Delta(\tau)`$ governs the $`\mathrm{II}_{25, 1} = \Lambda_{24} \oplus U`$ Borcherds denominator identity, the Dedekind factor $`\eta(\tau)^{-6} = \Delta(\tau)^{-1}/^4`$ in $`W = S (1 + 6u + 10u^2) / \eta(\tau)^6`$ carries modular weight $`-3`$ (matching $`6 = 24/4`$ real compact coordinates and 4D $`N = 1`$ Kähler invariance $`K = -3 \ln(2 \mathrm{Im} \tau)`$), NOT the 24-oscillator weight $`-12`$ factor $`\eta(\tau)^{-24}`$ of bosonic $`\mathrm{II}_{25, 1}`$ directly. Moreover, neither $`E_{10}`$ nor $`\mathrm{II}_{25, 1}`$ uniquely forces the specific quadratic polynomial $`P(u) = 1 + 6u + 10u^2`$ that locks $`+\tau_{1610}`$.
