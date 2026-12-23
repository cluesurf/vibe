# Curved 5D $`\{3, 3, 3, 4, 3\}`$ Bulk-Graph Chiral Orbifold, $`W(F_4)`$/$`2T`$ Generation Splitting, and $`D_4`$ Horosphere Reflection Positivity

This technical audit resolves three concrete structural questions on the 5D paracompact hyperbolic honeycomb $`\{3, 3, 3, 4, 3\}`$ and its $`D_4`$ ($`\{3, 3, 4, 3\}`$) Euclidean horosphere using zero external dependencies, zero PRNGs, and zero fitted parameters. Test 1 lifts the $`s_0`$-wall ($`v_0^{\perp}`$) chiral orbifold Dirac operator and unitary 50-beat quantum walk from a 1D layer stack onto genuine exponentially branching 5D $`\{3, 3, 3, 4, 3\}`$ bulk graphs (1,736 cells across 4 complete transverse shells for a single brane cell and 294 cells across 3 complete shells for a 3-colored brane triad), proving the exact hyperbolic branching normalizability threshold $`\alpha > 1/2 h_{\mathrm{eff}}`$ and verifying mirror-free $`3 \times 16_L = 48`$ chiral zero modes. Test 2 derives the exact finite-group decomposition of the $`\{3, 3, 3, 4, 3\}`$ $`S_3`$ 3-coloring across $`W(F_4)`$ (order 1,152), $`2O = \mathrm{GL}(2, 3)`$ (order 48), $`S_3`$ (order 6), and $`2T = \mathrm{SL}(2, 3)`$ (order 24), separating the bosonic $`2_{S_3} \oplus 1_{S_3}`$ / $`2_{2O} \oplus 1_{2O}`$ split cleanly from its $`1 \oplus 1' \oplus 1''`$ restriction under $`2T`$ and from spinorial $`2_s \oplus 1`$ assignments. Test 3 audits Osterwalder-Schrader reflection positivity on the $`\{3, 3, 4, 3\}`$ $`D_4`$ Euclidean horosphere for both free scalar fields (exact momentum space and full $`256 \times 256`$ position-space inversion on $`L_t = 8, L_s = 4`$) and Wilson gauge triangle plaquettes (8,192 triangles on $`L_t = 8, L_s = 4`$ plus an exact 512-configuration $`\mathbb{Z}_2`$ gauge slab).

All calculations live in [code/physics/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts](../code/physics/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts) and execute with fail-closed invariant checks via [test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts](../test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts):

```sh
node --experimental-strip-types test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts
```

The complete suite runs in $`1.64 s`$ and passes all fail-closed assertions (0 failures).

---

## Executive Verdict

| Audit | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1. Curved 5D Branching $`\{3, 3, 3, 4, 3\}`$ Bulk-Graph Chiral Orbifold ($`v_0^{\perp}`$)** | Genuine exponential bulk branching ($`N(r) = [1, 8, 110, 1{,}617]`$, $`b = 14.70`$, $`h_{\mathrm{eff}} = 4.4257`$) imposes a sharp normalizability threshold $`\alpha_{\mathrm{crit}} = 1/2 h_{\mathrm{eff}} = 2.2129`$ invisible on 1D chains. Below $`\alpha_{\mathrm{crit}}`$, shell-summed $`\ell^2`$ weight explodes to the outer shell (93.15% at $`\alpha = 0`$, 77.88% at $`\alpha = 1.00`$). Above $`\alpha_{\mathrm{crit}}`$, the exact warped Kaplan orbifold operator `D_orb` traps $`16 \times N_{\mathrm{brane}}`$ chiral $`16_L`$ zero modes ($`3 \times 16_L = 48`$ on the 3-color brane triad) with literally 0 mirror $`16_R`$ modes and 98.58% to 98.78% unitary 50-beat retention | Single-cell graph (1,736 cells, 8,340 edges, 0 color conflicts): $`\alpha = 4.87`$ gives $`P(r) = [0.98579, 0.01293, 0.00110, 0.00017]`$, `\|\|Q ψ\|\| = 2.20 × 10⁻¹⁸`, $`\sigma_{\mathrm{min}}(Q^{\dagger}) = 0.74153`$ (Lanczos res $`2.38 \times 10^{-15}`$), 50-beat bound retention 98.58% (drift $`1.70 \times 10^{-14}`$), raw delta $`16_L`$ avg 97.18% vs bare Grover avg 6.43% (0.00% at beat 1). Triad graph (294 cells, $`[3, 21, 270]`$, `98 + 98 + 98` colors): exact 48 $`16_L`$ zero modes (`\|\|Q ψ\|\| ≤ 4.90 × 10⁻¹⁸`), 0 mirrors ($`\sigma_{\mathrm{min}} = 0.86144`$), 50-beat retention 98.78% | **STRONG CURVED-BULK CLOSURE** (The chiral trapping mechanism survives true 5D hyperbolic branching once the warped radial mass exceeds $`1/2 h_{\mathrm{eff}} \approx 2.21`$. Dynamical 4D chiral gauge coupling and full infinite-volume coupling to brane-parallel kinetic modes remain separate dynamical layers) |
| **Test 2. Exact $`W(F_4)`$ / `2O` / $`2T`$ Generation Splitting on the $`S_3`$ 3-Coloring** | On the `24-cell` edge link $`F_4 \cdot c_0`$, all 1,152 elements of $`W(F_4)`$ (and all 576 rotations of $`W(F_4)^+`$) preserve the `8 + 8 + 8` `16-cell` 3-coloring with image $`S_3`$ (order 6) and kernel $`W(D_4)`$ (order 192), decomposing $`3_{\mathrm{color}}`$ strictly as **$`2_{S_3} \oplus 1_{S_3}`$**. Passing to $`2O = \mathrm{GL}(2, 3)`$ ($`2O / Q_8 \cong S_4 / V_4 \cong S_3`$) keeps **$`2_{2O} \oplus 1_{2O}`$**, whereas restricting to chiral $`2T = \mathrm{SL}(2, 3)`$ (order 24) drops the $`C_1 \leftrightarrow C_2`$ swap and splits $`2_{2O}`$ strictly into **$`1' \oplus 1''`$**, giving **$`3_{\mathrm{color}}\vert _{2T} = 1 \oplus 1' \oplus 1''`$** | $`W(F_4)`$ order 1,152, $`ker = 192`$, $`\pi = \varphi`$ on all 1,152, $`U_{S_3}`$ block-diag err $`2.22 \times 10^{-16}`$. $`2T`$ (7 classes, $`\sum d^2 = 24`$, hom err $`7.85 \times 10^{-16}`$, ortho err $`1.62 \times 10^{-16}`$): $`3_{\mathrm{color}}\vert _{2T} = 1 \oplus 1' \oplus 1''`$ (DFT err $`5.98 \times 10^{-16}`$), $`(3_{\mathrm{color}} \otimes 2)\vert _{2T} = 2 \oplus 2' \oplus 2''`$ ($`6 \times 6`$ err $`4.58 \times 10^{-16}`$). `2O` (8 classes, $`\sum d^2 = 48`$, hom err $`4.44 \times 10^{-16}`$): $`3_{\mathrm{color}}\vert _{2O} = 2 \oplus 1`$, $`2_{2O}\vert _{2T} = 1' \oplus 1''`$ | **EXACT GROUP-THEORETIC SEPARATION** (Pure color-coset permutation has $`\rho(-1) = +I_3`$ because $`Q_8`$ acts trivially, so it produces bosonic $`2 \oplus 1`$ under $`W(F_4)`$ / `2O` / $`S_3`$ and $`1 \oplus 1' \oplus 1''`$ under $`2T`$. A spinorial $`2_s \oplus 1`$ of $`2T`$ has $`\mathrm{Tr} \rho(-1) = -1 \neq +3`$ and algebraically requires combining the $`2T`$-faithful spinor fiber in $`\mathbb{C}[Q_{24}]`$ with the 3-coloring) |
| **Test 3. Exact Osterwalder-Schrader Reflection Positivity on $`\{3, 3, 4, 3\}`$ $`D_4`$ Horosphere** | **Site reflection $`\Theta_{\mathrm{site}} : (x_0, \vec{x}) \mapsto (-x_0, \vec{x})`$ preserves $`D_4`$ identically and satisfies EXACT Osterwalder-Schrader reflection positivity for BOTH free scalar fields at all momenta AND non-perturbative Wilson gauge triangle plaquettes at all couplings.** Pure link reflection $`x_0 \mapsto 1 - x_0`$ does not preserve $`D_4`$ (pure time translation is $`\Delta x_0 = 2`$), and the off-slice hopping kernel $`B(\vec{p})`$ changes sign inside $`BZ(D_3)`$ ($`T(\vec{p}) < 0`$ at high UV momenta), breaking naive 1-step link positivity while preserving exact $`\Theta_{\mathrm{site}}`$ positivity ($`T^2 \ge 0`$ everywhere) | Roots slice $`6 (+1) + 12 (0) + 6 (-1) = 24`$ identically under $`t = x_0`$ and body-diagonal $`\tau = \sum x_\mu / 2`$ (exact Hadamard $`H_4 \in W(F_4)`$ isometry). Momentum scan (512 $`\vec{p}`$, $`m = 0.1, 0.5, 1.0`$): $`minEig(SiteOS) \ge -6.03 \times 10^{-15}`$, $`\min(T^2) = 0`$, while $`B(0.74\pi, 0.74\pi, 0) = -0.2461`$ ($`T = -0.0254`$, $`minEig(Link1) = -1.4875`$). Full $`256 \times 256`$ position-space ($`L_t = 8, L_s = 4, m = 0.5`$): $`closed160 minEig = -4.97 \times 10^{-17}`$, $`open96 minEig = -2.94 \times 10^{-17}`$. Dispersion anisotropy slopes: massless $`D_4 = 6.0001`$ vs $`\mathbb{Z}^4 = 3.9986`$ ($`8{,}998\times`$ gain at $`p = 0.025`$), continuum $`m = p`$ $`D_4 = 5.9993`$ vs $`\mathbb{Z}^4 = 3.9975`$ ($`4{,}644\times`$). Gauge triangles (8,192 total, 96/vertex): **0 crossing triangles**, exact $`3{,}840 \leftrightarrow 3{,}840`$ mirror match, exact 512-cfg $`\mathbb{Z}_2`$ OS Gram $`minEig \ge -3.30 \times 10^{-15}`$ across $`\beta \in \{0.2, 0.6, 1.2, 2.0\}`$ | **EXACT OS CLOSURE WITH SHARP TWO-STEP TRANSFER STRUCTURE** ($`\Theta_{\mathrm{site}}`$ yields exact OS reflection positivity for scalars and all compact-group Wilson triangle actions with zero crossing plaquettes, and yields a strictly positive 2-step transfer operator $`T_2 = T^2 = e^{-2aH} \ge 0`$ matching the lattice's native $`\Delta x_0 = 2`$ pure time translation, while UV sign-flips of $`B(\vec{p})`$ make 1-step $`T(\vec{p})`$ negative at zone-corner momenta) |

---

## Test 1 Curved 5D Branching $`\{3, 3, 3, 4, 3\}`$ Bulk-Graph Chiral Orbifold

### Genuine Half-Space BFS Geometry Transverse to the $`s_0`$-Wall $`v_0^{\perp}`$

Using the exact $`\mathrm{GL}(6, \mathbb{Z})`$ Coxeter generators $`s_0\text{–}s_5`$ and Lorentzian Gram matrix $`G_v`$ ($`\det G_v = -4`$, signature $`(5, 1)`$) of $`[3, 3, 3, 4, 3]`$, every cell center $`c = g \cdot c_0`$ ($`\langle c, c\rangle = -4`$) lying in the half-space $`H_+ = \{c : \langle c, v_0\rangle \ge 0\}`$ has exact hyperbolic distance to the totally geodesic $`H^4`$ brane $`v_0^{\perp}`$:

$$y(c) = d(c, v_0^\perp) = \operatorname{arsinh}\!\left(\frac{|\langle c, v_0 \rangle|}{\sqrt{|\langle c, c \rangle| \langle v_0, v_0 \rangle}}\right) = \operatorname{arsinh}\!\left(\frac{\langle c, v_0 \rangle}{2\sqrt{2}}\right)$$

Every brane cell $`c \in V_0`$ ($`\langle c, v_0\rangle = 0`$) splits its 32 facets strictly into 16 in-plane facets ($`\langle v_0, n\rangle = 0`$), 8 forward bulk facets ($`\langle v_0, n\rangle = +2`$, $`y = arsinh(1/\sqrt{2}) = 0.6585`$), and 8 $`s_0`$-mirror facets ($`\langle v_0, n\rangle = -2`$). Expanding outward in $`H_+`$ shell by shell ($`\langle c', v_0\rangle > \langle c, v_0\rangle`$) while keeping the full induced $`\{3, 3, 3, 4, 3\}`$ adjacency graph ($`\langle c_a, c_b\rangle = -6`$) and exact global $`S_3`$ 3-coloring $`\varphi(g)`$ yields two complete finite test graphs with 0 coloring conflicts and 0 improper adjacent edges:

1. **Single-brane-cell 4-shell bulk graph ($`V_0 = \{c_0\}`$):** 1,736 cells (1 brane cell, 1,735 bulk cells), 8,340 undirected induced edges, shell counts $`N(r = 0\text{–}3) = [1, 8, 110, 1{,}617]`$, mean shell hyperbolic distances $`y(r = 0\text{–}3) = [0.0000, 0.6585, 1.2481, 1.8555]`$, $`\langle c, v_0\rangle`$ pairing histogram `{"0": 1, "2": 8, "4": 78, "6": 368, "8": 505, "10": 488, "12": 160, "14": 96, "16": 32}`, and $`S_3`$ color histogram $`[528, 604, 604]`$. The outer shell growth ratio is $`b = 1{,}617 / 110 = 14.7000`$, corresponding to an effective hyperbolic volume growth exponent $`h_{\mathrm{eff}} = \ln(14.7000) / (1.8555 - 1.2481) = 4.4257`$ (tracking the continuum $`H^5`$ equidistant normal-tube volume growth $`cosh^4(y) \sim e^{4y}`$ closely) and exact critical radial decay threshold $`\alpha_{\mathrm{crit}} = 1/2 h_{\mathrm{eff}} = 2.2129`$.
2. **Three-colored brane unit triad 3-shell bulk graph ($`V_0 = \{c_0, s_5(c_0), s_4 s_5(c_0)\}`$):** All 3 brane seeds lie strictly in $`v_0^{\perp}`$, are mutually adjacent ($`\langle c_a, c_b\rangle = -6`$ for all 3 pairs), and carry exact colors $`(0, 1, 2)`$. Expanding 2 outward shells produces 294 cells (3 brane, 291 bulk), 1,164 induced edges, shell counts $`[3, 21, 270]`$, and an exactly balanced global color histogram $`[98, 98, 98]`$.

### Exact Branching No-Go Threshold and Graph Orbifold Dirac Operator `D_orb`

Enforcing the $`s_0`$ $`\mathbb{Z}_2`$-orbifold boundary condition places $`16_L`$ on all half-space vertices $`V = V_0 \sqcup V_+`$ (Neumann) and $`16_R`$ strictly on interior bulk vertices $`V_+`$ (Dirichlet vanishing on $`v_0^{\perp}`$). For each $`v \in V_+`$ with inward neighbors $`P_{\mathrm{in}}(v) = \{u \in V : (u, v) \in E, y(u) < y(v)\}`$, the warped Kaplan coboundary $`Q : \mathbb{C}^V \to \mathbb{C}^{V_+}`$ is

$$(Q \psi_L)(v) = \psi_L(v) - \frac{1}{|P_{\text{in}}(v)|} \sum_{u \in P_{\text{in}}(v)} e^{-\alpha (y(v) - y(u))}\, \psi_L(u)$$

with Hermitian chiral Hamiltonian $`H_{\mathrm{orb}} = [[0, Q^{\dagger}], [Q, 0]]`$ satisfying `||H_orb − H_orb†|| = 0` and $`\{H_{\mathrm{orb}}, \Gamma_\chi\} = 0`$ identically. Ordering $`V`$ by increasing $`\langle v, v_0\rangle`$ makes the bulk block $`Q_+`$ strictly unit lower triangular ($`\det(Q_+) = 1`$), guaranteeing algebraically that $`rank(Q) = |V_+|`$, **$`ker(Q^{\dagger}) = \{0\}`$ (literally 0 mirror $`16_R`$ zero modes)**, and **$`\dim ker(Q) = |V_0| = N_{\mathrm{brane}}`$ per spinor flavor ($`16 \times N_{\mathrm{brane}}`$ chiral $`16_L`$ zero modes)**. Moreover, uniform brane boundary data propagates exactly as $`\psi_L(v) = e^{-\alpha y(v)}`$ on every cell regardless of hyperbolic cycles or variable in-degrees, so shell-summed $`\ell^2`$ probability scales as $`P(r) \sim N(r) e^{-2 \alpha y(r)} \sim e^{(h_{\mathrm{eff}} - 2 \alpha) y(r)}`$:

| Regime | $`\alpha`$ | $`P(r = 0)`$ | $`P(r = 1)`$ | $`P(r = 2)`$ | $`P(r = 3)`$ | $`\sigma_{\mathrm{min}}(Q^{\dagger})`$ | Lanczos Res | `\|\|Q ψ\|\|` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Bare unweighted | 0.00 | 0.00058 | 0.00461 | 0.06336 | 0.93145 | 0.06880 | $`1.62 \times 10^{-12}`$ | $`6.64 \times 10^{-17}`$ |
| Sub-critical ($`< \alpha_{\mathrm{crit}}`$) | 1.00 | 0.01752 | 0.03755 | 0.16611 | 0.77883 | 0.17721 | $`2.31 \times 10^{-14}`$ | $`9.77 \times 10^{-17}`$ |
| Near-critical ($`\approx 1/2 h_{\mathrm{eff}}`$) | 2.21 | 0.36707 | 0.15990 | 0.19629 | 0.27675 | 0.38092 | $`4.27 \times 10^{-15}`$ | $`7.55 \times 10^{-17}`$ |
| **Super-critical ($`> \alpha_{\mathrm{crit}}`$)** | **4.87** | **0.98579** | **0.01293** | **0.00110** | **0.00017** | **0.74153** | **$`2.38 \times 10^{-15}`$** | **$`2.20 \times 10^{-18}`$** |

This sweep exhibits the exact curved-space branching no-go: at $`\alpha = 1.00`$, individual cell amplitudes decay exponentially ($`e^{-2y(3)} = 0.0245`$), yet summing over the 1,617 cells of shell $`r = 3`$ pushes 77.88% of total $`\ell^2`$ probability onto the outer boundary. Crossing $`\alpha_{\mathrm{crit}} = 2.2129`$ reverses the exponent: at $`\alpha = 4.87`$, shell-summed probability decays monotonically by $`5{,}654\times`$ from $`r = 0`$ (98.58%) to $`r = 3`$ (0.017%) with a clean mirror spectral gap $`\sigma_{\mathrm{min}}(Q^{\dagger}) = 0.74153`$.

### Exact 50-Beat Unitary Evolution on the Actual Branching 5D Graph

Using exact Chebyshev-Bessel expansion of $`U_{\mathrm{bulk}} = \exp(-i \Delta t H_{\mathrm{orb}})`$ ($`\Delta t = 0.75`$) against an exact directed-edge Szegedy Grover walk (16,680 directed arcs) on the same 1,736-cell graph:

| Walk on Branching $`\{3, 3, 3, 4, 3\}`$ Graph | `\|\|U†U − I\|\|` | `\|\|Γ_χ U Γ_χ − U†\|\|` | Bound $`16_L`$ `P_brane` ($`t = 0 \to 50`$) | 50-Step Drift | Raw $`\delta`$ $`16_L`$ Avg (`min`) | Raw $`\delta`$ $`16_R`$ Shell-1 Avg |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Bare Grover (16,680 arcs) | $`2.05 \times 10^{-16}`$ | $`n/a`$ | $`100.00\% \to 0.19\%`$ (0.00% at $`t = 1`$) | $`n/a`$ | 6.43% (0.00%) | $`n/a`$ |
| Bare Dirac $`\alpha = 0.00`$ | $`3.47 \times 10^{-16}`$ | 0.00 | $`0.06\% \to 0.06\%`$ | $`6.61 \times 10^{-18}`$ | 11.69% (0.00%) | 24.25% |
| Sub-critical chiral $`\alpha = 1.00`$ | $`3.18 \times 10^{-16}`$ | 0.00 | $`1.75\% \to 1.75\%`$ | $`6.59 \times 10^{-17}`$ | 9.03% (0.00%) | 19.13% |
| **Super-critical chiral $`\alpha = 4.87`$** | **$`6.00 \times 10^{-16}`$** | **0.00** | **$`98.58\% \to 98.58\%`$** | **$`1.70 \times 10^{-14}`$** | **97.18% (94.78%)** | **26.78%** |
| **3-Color Triad (48 $`16_L`$, $`\alpha = 4.87`$)** | **$`< 10^{-15}`$** | **0.00** | **$`98.78\% \to 98.78\%`$** | **0.00** | **$`> 97\%`$** | radiates |

On the 3-colored brane triad (294 cells, full spinor dimension 9,360), `D_orb` yields **exact $`3 \times 16_L = 48`$ orthonormal chiral Weyl zero modes** (`max ||Q ψ|| = 4.90 × 10⁻¹⁸`, orthonormality error $`4.55 \times 10^{-15}`$), **0 mirror $`16_R`$ modes** ($`\sigma_{\mathrm{min}}(Q^{\dagger}) = 0.86144`$, Lanczos residual $`1.19 \times 10^{-15}`$), shell probabilities `[0.98779, 0.01133, 0.00088]`, and 98.7785% 50-beat unitary brane retention (0.00 drift).

---

## Test 2 Exact Finite-Group Derivation of $`3 \to 2 \oplus 1`$ from $`W(F_4)`$ / `2O` / $`2T`$

### Exact $`\mathrm{GL}(6, \mathbb{Z})`$ $`W(F_4)`$ Imprimitivity on the `24-Cell` Edge Figure

Generating the full edge-figure Coxeter group $`W(F_4) = \langle s_2, s_3, s_4, s_5\rangle \subset \mathrm{GL}(6, \mathbb{Z})`$ produces exactly 1,152 matrices (576 proper rotations in $`W(F_4)^+`$) whose orbit $`F_4 \cdot c_0`$ consists of 24 cells partitioned into 3 color blocks $`\{C_0, C_1, C_2\}`$ of sizes `8 + 8 + 8`. Direct $`G_v`$ pairing audits confirm that every block $`C_k`$ is an exact `16-cell` (0 adjacent pairs $`-6`$, 6 orthogonal pairs, and 1 antipodal pair per vertex). Checking all 1,152 group elements directly proves:

- Every $`g \in W(F_4)`$ maps each `16-cell` $`C_k`$ as a whole block onto $`C_{\pi(g)(k)}`$ (exact imprimitivity).
- The induced homomorphism $`\pi : W(F_4) \to S_3`$ agrees identically with the global 3-coloring homomorphism $`\varphi`$ on all 1,152 elements.
- $`|im(\pi)| = 6`$ ($`S_3`$ surjective) with $`|ker(\pi)| = 192`$ ($`W(D_4)`$), and the rotation subgroup $`W(F_4)^+`$ ALSO surjects onto all of $`S_3`$ with kernel $`W(D_4)^+`$ of order 96.
- The real orthogonal intertwiner $`U_{S_3}`$ with columns $`(1, 1, 1)^T/\sqrt{3}`$, $`(1, -1, 0)^T/\sqrt{2}`$, and $`(1, 1, -2)^T/\sqrt{6}`$ block-diagonalizes $`P(\pi(g))`$ into **$`1_{S_3} \oplus 2_{S_3}`$** across all 1,152 matrices of $`W(F_4)`$ with maximum error $`2.22 \times 10^{-16}`$.

### Exact Character Decompositions Across $`S_3`$, $`2O = \mathrm{GL}(2, 3)`$, and $`2T = \mathrm{SL}(2, 3)`$

Realizing the `24-cell` vertices directly as the 24 unit Hurwitz quaternions $`Q_{24} = C_0 \sqcup C_1 \sqcup C_2`$ ($`C_0 = Q_8`$, $`C_1 = \omega^2 Q_8`$, $`C_2 = \omega Q_8`$ with $`\omega = (-1 + i + j + k)/2`$) and constructing explicit unitary matrix representations for every irreducible representation of $`S_3`$ (3 irreps, $`\sum d^2 = 6`$), $`2T = \mathrm{SL}(2, 3)`$ (7 irreps, $`\sum d^2 = 24`$, homomorphism max error $`7.85 \times 10^{-16}`$, character orthogonality error $`1.62 \times 10^{-16}`$), and $`2O = \mathrm{GL}(2, 3)`$ (8 irreps, $`\sum d^2 = 48`$, homomorphism max error $`4.44 \times 10^{-16}`$, orthogonality error $`2.22 \times 10^{-16}`$) yields exact Frobenius inner products:

| Group & Action | Order | Quotient / Kernel on $`\{C_0, C_1, C_2\}`$ | Exact Irrep Decomposition | Intertwiner Error |
| :--- | :---: | :--- | :--- | :---: |
| $`W(F_4)`$ and $`W(F_4)^+`$ on $`F_4 \cdot c_0`$ | 1,152 / 576 | $`W(F_4)/W(D_4) \cong S_3`$ ($`ker = 192`$ / 96) | **$`3_{\mathrm{color}} = 2_{S_3} \oplus 1_{S_3}`$** | $`2.22 \times 10^{-16}`$ |
| $`2O = \mathrm{GL}(2, 3)`$ via $`2O / Q_8 \cong S_4 / V_4 \cong S_3`$ | 48 | $`Q_8 \triangleleft 2O`$ normal, $`\vert 2O/Q_8\vert = 6`$, $`Ad_{(1+i)/\sqrt{2}}`$ swaps $`C_1 \leftrightarrow C_2`$ | **$`3_{\mathrm{color}}\vert _{2O} = 2_{2O} \oplus 1_{2O}`$** | $`2.22 \times 10^{-16}`$ |
| $`2T = \mathrm{SL}(2, 3)`$ left (or right) multiplication | 24 | $`ker = Q_8`$ (order 8), $`im = \mathbb{Z}_3`$ (order 3) | **$`3_{\mathrm{color}}\vert _{2T} = 1 \oplus 1' \oplus 1''`$** | $`5.98 \times 10^{-16}`$ ($`F_3`$ DFT) |
| $`2T = \mathrm{SL}(2, 3)`$ conjugation $`Ad_q`$ | 24 | $`Q_8 \triangleleft 2T`$ and $`2T/Q_8`$ abelian | **$`3_{\mathrm{color}}\vert _{Ad(2T)} = 1 \oplus 1 \oplus 1`$** (trivial) | exact |
| Branching $`2O \downarrow 2T`$ | $`48 \to 24`$ | drops $`C_1 \leftrightarrow C_2`$ outer swap | **$`2_{2O}\vert _{2T} = 1' \oplus 1''`$**, **$`1_{2O}\vert _{2T} = 1`$** | exact |
| Spinorial tensor $`(3_{\mathrm{color}} \otimes 2)\vert _{2T}`$ | 24 | $`Q_8`$ acts faithfully via 2 | **$`3_{\mathrm{color}} \otimes 2 = 2 \oplus 2' \oplus 2''`$** | $`4.58 \times 10^{-16}`$ ($`F_3 \otimes I_2`$) |
| Full `24-cell` regular rep $`\mathbb{C}[Q_{24}]\vert _{2T}`$ | 24 | faithful regular action | **$`1 \oplus 1' \oplus 1'' \oplus 2(2 \oplus 2' \oplus 2'') \oplus 3(3)`$** | exact |

**Honest Algebraic Distinction ($`2_{S_3} \oplus 1_{S_3}`$ vs Spinorial $`2_s \oplus 1`$ of $`2T`$):** Because $`Q_8`$ stabilizes each `16-cell` $`C_k`$ setwise, the central element $`-1 \in Q_8 \subset 2T`$ acts with trace $`+3`$ on $`3_{\mathrm{color}}`$. Every 2-dimensional irrep of $`2T = \mathrm{SL}(2, 3)`$ (`2, 2', 2''`) is strictly spinorial ($`\rho(-1) = -I_2`$), so $`2_s \oplus 1`$ has $`\mathrm{Tr} \rho(-1) = -2 + 1 = -1 \neq +3`$. Thus:
1. The $`S_3`$ 3-coloring alone gives the **bosonic $`2 \oplus 1`$ split** under $`W(F_4)`$ / `2O` / $`S_3 \cong \Gamma_2`$, which branches into **$`1 \oplus 1' \oplus 1''`$** (the three distinct 1D characters of $`2T \cong \Gamma_3'`$) when restricted to chiral $`2T`$.
2. Any **spinorial $`2_s \oplus 1`$** generation assignment of $`2T`$ cannot come from the $`Q_8`$-trivial color cosets alone and must combine the 3-coloring with a $`2T`$-faithful spinor fiber (present with multiplicity 2 for each of `2, 2', 2''` inside the `24-cell` regular representation $`\mathbb{C}[Q_{24}]`$).

---

## Test 3 Exact Osterwalder-Schrader Reflection Positivity on the $`\{3, 3, 4, 3\}`$ $`D_4`$ Horosphere

### Exact $`D_4`$ Root Slicings and Reflection Lattice Preservation

On $`D_4 = \{x \in \mathbb{Z}^4 : x_0 + x_1 + x_2 + x_3 \equiv 0 (mod 2)\}`$, the 24 minimal vectors $`(\pm1, \pm1, 0, 0)`$ slice cleanly as follows:

- **Coordinate slicing $`t = x_0`$:** 6 forward ($`\Delta x_0 = +1`$), 12 same-slice ($`\Delta x_0 = 0`$, 3D FCC $`D_3`$), and 6 backward ($`\Delta x_0 = -1`$), with $`6 + 12 + 6 = 24`$. Even $`t`$ slices sit on $`D_3`$ while odd $`t`$ slices sit on the shifted coset $`D_3 + (1, 0, 0)`$. Consequently $`(1, 0, 0, 0) \notin D_4`$ while $`(2, 0, 0, 0) \in D_4`$ is the minimal pure time translation.
- **Body-diagonal slicing $`\tau = (x_0 + x_1 + x_2 + x_3)/2`$:** $`6 (+1) + 12 (0) + 6 (-1) = 24`$. Direct verification confirms that the orthogonal Hadamard matrix $`H_4 = 1/2 [[1,1,1,1],[1,-1,1,-1],[1,1,-1,-1],[1,-1,-1,1]] \in W(F_4)`$ maps the 24 minimal vectors bijectively onto themselves and maps coordinate slicing $`x_0`$ isometrically onto body-diagonal slicing $`\tau`$.
- **Short-root slicing $`s = x_0 + x_1`$:** $`1 (+2) + 8 (+1) + 6 (0) + 8 (-1) + 1 (-2) = 24`$, introducing next-nearest-slice couplings ($`\Delta s = \pm2`$). Strictly nearest-slice locality therefore selects the long-root slicings ($`x_0`$ or equivalently $`\tau`$).
- **Lattice preservation under reflections:**
  - Site reflections $`\Theta_{\mathrm{site}}(x_0, \vec{x}) = (-x_0, \vec{x})`$ and $`\Theta_{\mathrm{diag},\mathrm{site}}(x) = x - \tau(x)(1, 1, 1, 1)`$ **preserve $`D_4`$ identically**.
  - Pure link-midplane reflections $`x_0 \mapsto 1 - x_0`$ and $`\tau \mapsto 1/2 - \tau`$ **do not preserve $`D_4`$**.
  - The glide map $`(x_0, x_1, x_2, x_3) \mapsto (1 - x_0, x_1 + 1, x_2, x_3)`$ preserves $`D_4`$ but is **not an involution** (its square shifts $`x_1 \mapsto x_1 + 2`$).

### Free Scalar Transfer Matrix, Sign-Flip Witness, and Full Position-Space OS Positivity

For the continuum-normalized $`D_4`$ Euclidean scalar operator $`K_{D_4}(k_0, \vec{p}) + m^2 = A(\vec{p}) - B(\vec{p}) \cos k_0`$, where $`A(\vec{p}) = 4 + m^2 - (2/3)(\cos p_1 \cos p_2 + \cos p_2 \cos p_3 + \cos p_3 \cos p_1)`$ and $`B(\vec{p}) = (2/3)(\cos p_1 + \cos p_2 + \cos p_3)`$:

1. **Exact positivity margin and UV sign flip:** $`A(\vec{p}) - |B(\vec{p})| \ge m^2 > 0`$ everywhere. However, $`B(\vec{p})`$ changes sign even strictly inside the fundamental 3D FCC truncated-octahedron Brillouin zone $`BZ(D_3)`$ ($`|p_1| + |p_2| + |p_3| \le 3\pi/2`$): at $`\vec{p} = (0.74\pi, 0.74\pi, 0)`$ ($`\sum |p_i| = 4.6496 < 3\pi/2 = 4.7124`$), $`B(\vec{p}) = -0.24606 < 0`$, yielding a negative single-step transfer eigenvalue $`T(\vec{p}) = -0.02538`$ at $`m = 0.5`$.
2. **Exact $`\Theta_{\mathrm{site}}`$ OS reflection positivity vs 1-step link failure:** Across 512 spatial momenta ($`8^3`$ grid) at $`m \in \{0.1, 0.5, 1.0\}`$ on $`L_t = 8`$:
   - $`\Theta_{\mathrm{site}}`$ Gram matrix $`M_{t, t'}(\vec{p}) = C(t + t', \vec{p})`$ ($`t, t' \in \{0\text{–}4\}`$) is **positive semidefinite at EVERY momentum (including all 222 $`B(\vec{p}) < 0`$ modes)**, with worst eigenvalue $`-6.03 \times 10^{-15}`$ ($`m = 0.1`$), $`-4.73 \times 10^{-16}`$ ($`m = 0.5`$), and $`-2.45 \times 10^{-16}`$ ($`m = 1.0`$), because even when $`\lambda = T(\vec{p}) < 0`$, $`\lambda^{t + t'} = (\lambda^t)(\lambda^{t'})`$ and $`\lambda^{L_t - t - t'} = (\lambda^{L_t/2 - t})(\lambda^{L_t/2 - t'})`$ remain rank-1 positive semidefinite for even $`L_t`$.
   - The 2-step pure-time-translation transfer eigenvalue $`T^2(\vec{p}) \ge 0`$ is **non-negative everywhere**, whereas 1-step link-shifted $`C(t + t' + 1, \vec{p})`$ goes strongly negative at $`B(\vec{p}) < 0`$ ($`-49.26`$ at $`m = 0.1`$, $`-1.488`$ at $`m = 0.5`$, $`-0.238`$ at $`m = 1.0`$).
3. **Full $`256 \times 256`$ position-space inversion ($`L_t = 8, L_s = 4`$, 256 sites, 3,072 links, $`m = 0.5`$):** Directly Cholesky-inverting $`-\Delta_{D_4} + m^2`$ (`||K C − I||_max = 3.55 × 10⁻¹⁵`, $`\Theta_{\mathrm{site}}`$ covariance symmetry error $`< 10^{-15}`$) and diagonalizing $`M_{x, y} = C(\Theta_{\mathrm{site}}(x), y)`$ confirms exact position-space OS positivity on both the closed half-torus $`t \in \{0\text{–}4\}`$ ($`160 \times 160`$, symmetry error $`1.25 \times 10^{-16}`$, $`\lambda_{\mathrm{min}} = -4.97 \times 10^{-17}`$) and open half-torus $`t \in \{1\text{–}3\}`$ ($`96 \times 96`$, $`\lambda_{\mathrm{min}} = -2.94 \times 10^{-17}`$).

### Physical Dispersion Isotropy ($`D_4`$ vs $`\mathbb{Z}^4`$)

Comparing directional dispersion anisotropy $`|\omega^2(p e_1) - \omega^2(p (1, 1, 1)/\sqrt{3})|`$ across $`p \in \{0.2, 0.1, 0.05, 0.025\}`$:

| Scaling Regime | $`D_4`$ Log-Log Slope | $`\mathbb{Z}^4`$ Log-Log Slope | Anisotropy Gain $`\mathbb{Z}^4 / D_4`$ at $`p = 0.025`$ | Mechanism |
| :--- | :---: | :---: | :---: | :--- |
| Massless ($`m = 0`$, $`p \to 0`$) | **6.0001** | 3.9986 | **$`8{,}997.6\times`$** | Exact spherical 5-design cancels all $`O(k^4)`$ anisotropy ($`O(p^6)`$ residual) |
| Continuum massive ($`m = p`$, $`a \to 0`$) | **5.9993** | 3.9975 | **$`4{,}643.7\times`$** | Uniform 4-momentum continuum limit scales strictly as $`O(a^6)`$ vs $`O(a^4)`$ |
| Fixed lattice mass ($`m a = 0.25`$, $`p \to 0`$) | 4.1067 | 3.9986 | $`95.0\times`$ | Honest 6th-order $`k_0^2 \sum p_j^4 = -(m^2 + p^2) \sum p_j^4`$ cross-term scales as $`O(m^2 p^4)`$ |

### Exact $`D_4`$ Wilson Gauge Triangle-Plaquette OS Reflection Positivity

Enumerating every elementary equilateral triangle on the periodic $`L_t = 8, L_s = 4`$ $`D_4`$ lattice (256 sites) produces exactly 8,192 triangles (96 per vertex):

- 3,840 triangles lie strictly in the $`H_+`$ half-torus ($`t \in [0, 4]`$ with at least one vertex in $`\{1, 2, 3\}`$),
- 3,840 triangles lie strictly in the $`H_-`$ half-torus (verified 1-to-1 exact $`\Theta_{\mathrm{site}}`$ mirror match with $`H_+`$),
- 256 purely spatial triangles lie on $`t = 0`$ and 256 lie on $`t = 4`$,
- **0 triangles cross the reflection planes $`t = 0`$ or $`t = 4`$** ($`S_{\mathrm{cross}} = 0`$ identically, since every $`D_4`$ link has $`|\Delta x_0| \le 1`$).

Because $`S_{\mathrm{cross}} = 0`$, $`S_{\mathrm{gauge}}[U] = S_+[U_+, U_0] + S_0[U_0] + S_+[\Theta_{\mathrm{site}} U_-, U_0]`$ factorizes identically for every compact gauge group ($`U(1)`$, $`\mathrm{SU}(2)`$, $`\mathrm{SU}(3)`$, $`\mathbb{Z}_N`$) and every coupling $`\beta \in \mathbb{R}`$, proving $`\langle(\Theta_{\mathrm{site}} F) \cdot F\rangle = Z^{-1} \int dU_0 e^{-S_0} |\int dU_+ F e^{-S_+}|^2 \ge 0`$ non-perturbatively. Direct exact summation over all $`2^9 = 512`$ gauge configurations of a $`\Theta_{\mathrm{site}}`$-symmetric 3-slice $`D_4`$ triangle cluster (7 triangles, 0 crossing) across 8 observables (Wilson loops, triangles, and open link arcs on $`H_+`$) confirms exact positivity at every coupling:

| Coupling $`\beta`$ | Exact $`\langle P_\triangle\rangle`$ | OS Gram Hermiticity Error | OS Gram $`\lambda_{\mathrm{min}}`$ | OS Gram $`\lambda_{\mathrm{max}}`$ |
| :---: | :---: | :---: | :---: | :---: |
| 0.2 | 0.20604 | $`6.94 \times 10^{-17}`$ | $`-1.18 \times 10^{-18}`$ | 1.3480 |
| 0.6 | 0.66576 | $`3.54 \times 10^{-17}`$ | $`-3.40 \times 10^{-16}`$ | 3.4886 |
| 1.2 | 0.96714 | $`8.47 \times 10^{-17}`$ | $`-2.77 \times 10^{-16}`$ | 5.7108 |
| 2.0 | 0.99880 | $`1.45 \times 10^{-16}`$ | $`-3.30 \times 10^{-15}`$ | 5.9890 |
