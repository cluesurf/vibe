# Five-Orthoplex `{3, 3, 3, 4, 3}` Honeycomb and `Spin(10)` Embedding Audit

## Executive Verdict and Structural Summary

This report audits all seven priority structural questions for the unique 5D paracompact hyperbolic honeycomb `{3, 3, 3, 4, 3}`, whose cells are finite-volume ideal 5-orthoplexes (`{3, 3, 3, 4}`, symmetry `W(B₅)` of order `3,840`, `32` 4-simplex facets), whose edge figures are 24-cells (`{3, 4, 3}`, symmetry `W(F₄)` of order `1,152`), and whose ideal cusp horospheres are 4D Euclidean 16-cell honeycombs (`{3, 3, 4, 3}`, vertex lattice `D₄`, stabilizer `F̃₄`).

Every matrix, determinant, eigenvalue, reflection subgroup, Clifford commutator, Steinberg growth polynomial, reversible quantum walk, and de Sitter causal diamond below is verified by exact `BigInt` or `10⁻¹⁴` floating-point arithmetic in [code/physics/five-orthoplex-33343-spin10-embedding-lab.ts](../code/physics/five-orthoplex-33343-spin10-embedding-lab.ts) and gated fail-closed by [test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts](../test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts) via `node --experimental-strip-types test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts` (`exit 0`, zero external dependencies, zero PRNGs, zero fitted fudge factors).

| Investigation | Verdict | Exact Mathematical Result | Honest Remaining Boundary |
| :---: | :--- | :--- | :--- |
| **1. `GL(6, ℤ)` Representation** | **EXACT INTEGER REALIZATION** | Rescaling `D = diag(1, 1, 1, 1, √2, √2)` puts all six reflections `s₀..s₅` into `GL(6, ℤ)` preserving `G_v` (`det = −4`, signature `(5, 1)`). Base cell `c₀ = (2, 4, 6, 8, 5, 2)` has `|W(B₅)| = 3,840`, `32` facets with `cosh(d_cell) = 3/2` (`e^{d_cell} = φ² = (3 + √5)/2`), and exact `16 + 16` horosphere split (`h₁ / h₀ = 2`) | Dihedral angle is `2π/3` (`3` cells per tetrahedral ridge), so facet normals satisfy `⟨n₁, n₂⟩ ∈ (1/2)ℤ` rather than right-angled `ℤ` |
| **2. Global `[3,4,3,4]` Embedding** | **DECISIVE YES (EXACT INDEX 1)** | On the short-root edge-bisector hyperplane `ℍ⁴ = v₀^⊥ ∩ ℍ⁵`, the full reflection subgroup AND full stabilizer equal `[3, 4, 3, 4]` identically (`W_⊥(v₀) = Stab_Γ(v₀) = ⟨s₂, s₃, s₄, s₅, R_{r_*}⟩` with `r_* = (1, 2, 2, 2, 1, 0) ∈ W(B₅) · v₁`). Edge midpoints become 24-cell centers `c₂₄ = (1, 2, 4, 6, 4, 2)` and `0` roots cut `Δ₄` | The long-root facet slice `v₅^⊥` is NOT `[3, 4, 3, 4]`. Vinberg's algorithm terminates at rank `5` giving the branched paracompact simplex `[3, 3, 3^{1,1}_4]` (`A₄` facet cells plus `B̃₃` cusp) |
| **3. `Spin(10)` & `Cl(10)` on `32` Facets** | **100% EXACT ALGEBRAIC MATCH** | One 5-orthoplex cell carries `10_v` vertices, `40` `D₅` edge roots (`dim so(10) = 45`), `32 = 16_L ⊕ 16_R` facets (`W(B₅)/W(D₅) = ℤ₂` chirality), and `80` bipartite `Q₅` ridges. Explicit `32 × 32` `Cl(10)` matrices reproduce `so(10)`, `SU(3)_C × SU(2)_L × U(1)_Y`, all `16_L` SM charges, exact anomaly cancellation (`≤ 6.7 × 10⁻¹⁶`), and `sin² θ_W = 3/8` (`1.1 × 10⁻¹⁶`) | One 5-orthoplex cell realizes ONE complete chiral generation plus antifermions (`16_L ⊕ 16_R`), not three |
| **4. `M₉₆ = 3 × 32` & Triality** | **GLOBAL 3-COLORING DERIVED / CHIRAL LOCALIZATION OPEN** | Intra-cell `Spin(8)` triality splits `16_L = 8_s ⊕ 8_c` and does NOT generate `3 × 16_L` inside one cell. Globally, a canonical surjective homomorphism `φ : Γ_{33343} ↠ S₃` (`s₀..s₃ ↦ id`, `s₄ ↦ (1 2)`, `s₅ ↦ (0 1)`) yields a conflict-free proper 3-coloring of all cells (`8 + 8 + 8` on every 24-cell edge figure and `D₄` cusp vertex) with `16_L → Color 1`, `16_R → Color 2`, and `3 × 32 = 96` facet states per 3-cell ridge unit | Spatial cell-color sublattices (`3` tastes / `3` 16-cell banks) are NOT automatically `3` degenerate-free chiral zero modes on a 4D `D₄` horosphere. Chiral localization and hierarchical Yukawa masses still require a separate IR mechanism |
| **5. Canonical Unfitted Scaling** | **EXACT POINCARE & GEODESIC MATCH** | Exact Steinberg Poincaré series `W_{[3,3,3,4,3]}(t)` (verified term-for-term against matrix BFS) gives `μ_Cox = 1.248132` (vs `[3,4,3,4]` `1.430705`). Dual 32-regular cell shells `C₀..C₄ = [1, 32, 592, 8552, 115072]` give `λ_shell ≈ 13.456`. Native geodesic `e^{d_cell} = φ² = 2.6180` hits `Λ_UV / M_GUT = 114.4` at `ΔD = 5` (`G_N` mismatch `1.156×`, beating `{3,4,3,4}` `1.168×`) and `M_PS` at `ΔD = 16`, while horosphere height doubling `h₁/h₀ = 2` hits `M_GUT` at `ΔD = 7` (`1.252×`) | Choosing which native scaling law governs a physical hierarchy (`h₁/h₀ = 2`, `φ²`, or `λ_shell^{1/4}`) and selecting late-time `D_Λ ≈ 146` (`φ²`) or `203` (`2^D`) remain dynamically open |
| **6. `32`-Port Walk `U_{33343}` & `U₀`** | **EXACT UNITARY COVARIANT WALK / PROJECTED REDUCTION** | On the exact closed mod-2 congruence frame quotient `(C₂ ⊔ F₂, E₂)` (`48` cells split `16 + 16 + 16`, `768` facets, `1,536` edges), Grover and `Q₅`-Dirac coins achieve `O⁺(5, 1)` covariance `≤ 1.67 × 10⁻¹⁶`, and the `W(D₅)`-chiral Dirac coin achieves `Γ⁺ = φ⁻¹(A₃)` covariance `≤ 2.42 × 10⁻¹⁶` plus exact parity conjugation `P_{s_4,s_5} U(+m) P = U(−m)` (`1.69 × 10⁻¹⁶`). On `v₀^⊥`, the embedded 24-cell quotient recovers `U₀` identically (`90` cells, `2,160` edges, cov `1.42 × 10⁻¹⁶`) | Unprojected `32`-port Grover on `c₀ ∈ v₀^⊥` leaks `100%` of a uniform `16`-port in-plane state into the `16` transverse bulk facets. Recovering `U₀` requires passing to the `v₀^⊥` edge-center 24-cell dual. Modulo `3`, `|O(5, 𝔽₃)/W(B₅)| = 27` lifts `234` center vectors to `6,318` frame cosets and breaks 3-colorability |
| **7. Lorentzian `dS₅` / `dS₄` Causality** | **DUAL CAUSAL SETS EXACT / HOROSPHERE EUCLIDEAN** | Polar `W₅ = Γ_{33343} · v₅ ⊂ ℤ⁶ ∩ dS₅` is a discrete `O⁺(5, 1)` causal set with `⟨n₁, n₂⟩ ∈ (1/2)ℤ`, `τ_min = arccosh(3/2) = 2 ln φ = 0.9624 L_dS`, `4,244` transitive triples (`0` violations), finite `ℝ⁴` diamonds, and exact 2-step chain threshold `k = 7/2`. Inside `v₀^⊥`, `W₄ = W_⊥(v₀) · r_*` recovers the exact integer `3+1D` `dS₄` causal set (`0` intermediate spacelike angles, `τ_min = arccosh(2)`, `k = 7`, `1,683` triples) | The `{3, 3, 4, 3}` `D₄` cusp horosphere is strictly Euclidean `𝔼⁴` (eigenvalues `[0.2679, 2, 2, 3.7321]`), NOT Lorentzian `ℝ^{3,1}`. Polar `dS₅` / `dS₄` has Planckian curvature and infinite stabilizer valence. Reaching flat `ℝ^{3,1}` from the `D₄` horosphere still requires Osterwalder-Schrader reflection positivity across `x₀ = 0` (`D₃ = FCC`, `12` neighbors) and Wick rotation |

---

## Investigation 1 Exact `GL(6, ℤ)` Integral Representation of `[3, 3, 3, 4, 3]`

The Coxeter diagram `[3, 3, 3, 4, 3]` on nodes `{0, 1, 2, 3, 4, 5}` carries edge labels `(3, 3, 3, 4, 3)`. Its left five nodes `{0, 1, 2, 3, 4}` form finite `[3, 3, 3, 4] = B₅` (5-orthoplex cell stabilizer, order `3,840`), and its right five nodes `{1, 2, 3, 4, 5}` form affine `[3, 3, 4, 3] = F̃₄` (4D Euclidean 16-cell honeycomb horosphere stabilizer).

The single `−√2` entry on edge `(3, 4)` separates `{0, 1, 2, 3}` from `{4, 5}`. Rescaling the simple-root basis by `D = diag(1, 1, 1, 1, √2, √2)` yields the exact integer Gram matrix `G_v = D (2 B) D`:

$$G_v = \begin{pmatrix}
2 & -1 & 0 & 0 & 0 & 0 \\
-1 & 2 & -1 & 0 & 0 & 0 \\
0 & -1 & 2 & -1 & 0 & 0 \\
0 & 0 & -1 & 2 & -2 & 0 \\
0 & 0 & 0 & -2 & 4 & -2 \\
0 & 0 & 0 & 0 & -2 & 4
\end{pmatrix}$$

Exact Bareiss determinant and Jacobi eigenvalue verification establish:

- `det(G_v) = −4` (`det(2 B) = −1`, invertible modulo every odd prime `p`).
- Eigenvalues of `G_v`: `[−0.035042, 0.777893, 2.000000, 3.062450, 3.674479, 6.520219]`, confirming exact Lorentzian signature `(5, 1)`.
- Every simple reflection `s_k(x) = x − (2 (v_k^T G_v x) / (v_k^T G_v v_k)) v_k` is an exact integer matrix in `GL(6, ℤ)` with `s_k² = I`, `det(s_k) = −1`, `s_k^T G_v s_k = G_v`, and all `15` pairwise Coxeter braid orders `(s_i s_j)^{m_{ij}} = I` exact with no lower-order collapse.
- Base 5-orthoplex cell center: `c₀ = (2, 4, 6, 8, 5, 2)` satisfies `c₀^T G_v c₀ = −4` (`G_v c₀ = (0, 0, 0, 0, 0, −2)^T`). Exact `BigInt` matrix BFS confirms `|⟨s₀, s₁, s₂, s₃, s₄⟩| = 3,840 = |W(B₅)|` with every element fixing `c₀`.
- Ideal cusp null vertex: `v_cusp = (0, 1, 2, 3, 2, 1)` satisfies `v_cusp^T G_v v_cusp = 0`, `G_v v_cusp = (−1, 0, 0, 0, 0, 0)^T`, `c₀^T G_v v_cusp = −2 < 0` (same future cone), fixed by all five affine `F̃₄` generators `s₁..s₅` and moved by `s₀`.
- Base facet normal: `n₀ = v₅ = (0, 0, 0, 0, 0, 1)` satisfies `n₀^T G_v n₀ = +4` (normalized unit `dS₅` vector under `⟨x, y⟩ = x^T G_v y / 4`). The orbit `H · n₀` has exact cardinality `32`. Every adjacent cell center satisfies `c_k = R_{n_k}(c₀) = c₀ + n_k` with `c_k^T G_v c_k = −4` and identical pairing `c₀^T G_v c_k = −6`:

$$\cosh(d_{\text{cell}}) = -\langle c_0, c_k \rangle = \frac{6}{4} = \frac{3}{2}, \qquad d_{\text{cell}} = \operatorname{arccosh}\!\left(\frac{3}{2}\right) = 2 \ln \varphi = 0.962423650119, \qquad e^{d_{\text{cell}}} = \varphi^2 = \frac{3 + \sqrt{5}}{2} = 2.618033988750$$

Relative to `v_cusp`, the horosphere height coordinate of any cell center `c` is `h(c) = −c^T G_v v_cusp = x₀`. Because `v_cusp` is one of the `10` ideal vertices of `c₀`, the `32` facets of `c₀` split cleanly into **`16` horizontal facets** (`n^T G_v v_cusp = 0`, adjacent cells at identical height `x₀ = 2` tiling the `{3, 3, 4, 3}` horosphere) and **`16` deeper facets** (`n^T G_v v_cusp = −2`, adjacent cells at `x₀ = 4 = 2 x₀(c₀)`), giving an exact unfitted horosphere height-doubling factor `h₁ / h₀ = 2`.

The `32` facet normals of `c₀` have exact pairwise Gram histogram `n₀^T G_v n_k`: `+4` (`1`, self), `+2` (`5`, `2π/3` tetrahedral-ridge neighbors), `0` (`10`, orthogonal `π/2`), `−2` (`10`), `−4` (`5`, ideal cusp parallel), `−6` (`1`, ultraparallel opposite facet `n_opp = c₀ − n₀`).

---

## Investigation 2 Decisive Test for Global `[3, 4, 3, 4]` Embedding (Challenge C)

### Exact Index-1 Equality `W_⊥(v₀) = Stab_Γ(v₀) = [3, 4, 3, 4]`

Because `{0, 1, 2, 3}` are linked by odd labels `3` and `{4, 5}` are linked by odd label `3`, separated by even label `4` on `(3, 4)`, the reflection roots of `[3, 3, 3, 4, 3]` form exactly two `Γ`-orbits: short roots `Γ · v₀` (`r^T G_v r = 2`) and long roots `Γ · v₅` (`r^T G_v r = 4`).

On the short-root hyperplane `ℍ⁴ = v₀^⊥ ∩ ℍ⁵` (the perpendicular bisector of an edge of `{3, 3, 3, 4, 3}`), the four simple roots `{v₂, v₃, v₄, v₅}` already generate finite `F₄ = [3, 4, 3]` (order `1,152`). Completing `(v₂, v₃, v₄, v₅)` with the exact highest short root of `C₅ ⊂ W(B₅)`,

$$r_* = (1, 2, 2, 2, 1, 0) = (s_1 s_0 s_2 s_3 s_4 s_3 s_2)(v_1) \in W(B_5) \cdot v_1, \qquad R_{r_*} = w s_1 w^{-1} \in W(B_5) \subset \Gamma_{33343}$$

yields five explicit `GL(6, ℤ)` reflection generators `(t₀, t₁, t₂, t₃, t₄) = (s₂, s₃, s₄, s₅, R_{r_*})` satisfying every single `[3, 4, 3, 4]` invariant:

- All five generators fix `v₀` identically (`v₀^T G_v u_k = 0` and `t_k(v₀) = v₀`).
- Their `5 × 5` Gram matrix `u_i^T G_v u_j` matches `G_{[3,4,3,4]}` entry-for-entry: `[[2,−1,0,0,0],[−1,2,−2,0,0],[0,−2,4,−2,0],[0,0,−2,4,−2],[0,0,0,−2,2]]`.
- All `10` pairwise `[3, 4, 3, 4]` braid orders `(3, 4, 3, 4)` adjacent and `2` non-adjacent hold with zero lower-order collapses.
- The base 24-cell center is `c₂₄ = (1, 2, 4, 6, 4, 2)` (`c₂₄^T G_v c₂₄ = −2`, `G_v c₂₄ = (0, −1, 0, 0, 0, 0)^T`, exact midpoint of an edge of `{3, 3, 3, 4, 3}`), stabilized by `⟨t₀..t₃⟩ ≅ W(F₄)` (order `1,152`). Its `24` facets `W(F₄) · r_*` reflect `c₂₄` to `24` adjacent 24-cell centers all pairing to `c₂₄^T G_v c₂₄' = −6` (`⟨c₂₄, c₂₄'⟩ = −3`).
- The embedded ideal cusp is `u_cusp = (1, 2, 2, 3, 2, 1) = s₁ s₀ (v_cusp)` (`u_cusp^T G_v u_cusp = 0`, `u_cusp ⊥ v₀`, fixed by affine `[4, 3, 4] = ⟨t₁, t₂, t₃, t₄⟩`).
- The base 5-orthoplex center `c₀ = (2, 4, 6, 8, 5, 2)` lies on `v₀^⊥` as an **octahedral 3-facet midpoint** of the embedded `{3, 4, 3, 4}` honeycomb (stabilized by `⟨s₂, s₃, s₄, R_{r_*}⟩ ≅ B₃ × A₁`).

### Arithmetic Proof of Exact Index-1 Maximality

The embedding is not merely a finite-index subgroup. It equals the ENTIRE orthogonal reflection subgroup `W_⊥(v₀)` and the ENTIRE stabilizer `Stab_Γ(v₀)`:

1. Any `r ∈ ℤ⁶` orthogonal to `v₀` obeys `2 r₀ − r₁ = 0`, forcing `2 ∣ r₁`. Since `G_v c₂₄ = (0, −1, 0, 0, 0, 0)^T`, every short root `r ∈ Φ_short ∩ v₀^⊥` not passing through `c₂₄` satisfies `sinh d(c₂₄, H_r) = |r₁| / 2 ≥ 1`, with minimum `1` achieved uniquely on the `24` `F₄`-translates of `r_*`.
2. Every long root `r_L ∈ Γ · v₅` satisfies `G_v r_L ∈ 2 ℤ⁶` (because `G_v v₅ ∈ 2 ℤ⁶` and `s_k^T ∈ GL(6, ℤ)` preserves `2 ℤ⁶`). Writing `G_v r_L = 2 w` with `r₁ = 2 r₀`, row `3` (`−r₂ + 2 r₃ − 2 r₄ = 2 w₃`) forces `2 ∣ r₂`, then row `1` (`−r₀ + 2 r₁ − r₂ = 2 w₁`) forces `2 ∣ r₀`, hence **`4 ∣ r₁`**. Therefore every long root in `v₀^⊥` not passing through `c₂₄` satisfies `sinh d(c₂₄, H_{r_L}) = |r₁| / (2√2) ≥ √2 > 1`.
3. Because `(v₂, v₃, v₄, v₅, r_*)` already bound the finite-volume 4D simplex `Δ₄`, Vinberg's algorithm terminates at rank `5`. Since the `[3, 4, 3, 4]` diagram has trivial automorphism group (`Aut = {1}`), `Stab_Γ(v₀) = W_⊥(v₀) = [3, 4, 3, 4]` with exact index `1`, and `Stab_Γ({±v₀}) = ⟨s₀⟩ × [3, 4, 3, 4]`.

Direct exhaustive verification across `4,000` BFS roots (`2,492` short, `1,508` long; `632` orthogonal to `v₀`: `308` short, `324` long) confirms `2 ∣ r₁` on `100%` of short roots (`min sinh d = 1.000000`), `4 ∣ r₁` on `100%` of long roots (`min sinh d = 1.414214`), `0` roots cutting the interior of `Δ₄`, and `0` BFS stabilizer elements outside `[3, 4, 3, 4]`.

### Long-Root Facet Hyperplane Slice `v₅^⊥`

By contrast, running Vinberg's algorithm on the long-root 4-simplex facet hyperplane `v₅^⊥ ∩ ℍ⁵` (`622` orthogonal pool roots: `474` short, `148` long) starting at the 4-simplex center `c_f = (4, 8, 12, 16, 10, 5)` (`A₄ = ⟨s₀..s₃⟩`) terminates at rank `5` with simple roots `(v₀, v₁, v₂, v₃, r_b)` where `r_b = (0, 0, 0, 2, 2, 1)` (`r_b^T G_v r_b = 4`, attached to `v₂` by label `4`). Its Coxeter diagram is the branched 4D paracompact simplex `[3, 3, 3^{1,1}_4]` (`A₄` facet cells plus affine `B̃₃ = [4, 3^{1,1}]` cusp on `{1, 2, 3, 4}`), NOT `[3, 4, 3, 4]`. Thus `[3, 4, 3, 4]` embeds uniquely along the **short-root edge-bisector orbit `Γ · v₀`**.

---

## Investigation 3 Exact `Spin(10)` Geometry and `Cl(10)` Algebra on `32` Facets

Direct `W(B₅)`-equivariant BFS establishes a conflict-free bijection between the `32` exact `GL(6, ℤ)` facet normals `H · n₀` and the `32` sign vectors `ε ∈ {±1}⁵` (`n₀ ↔ (+,+,+,+,+)`), obeying the exact inner-product law `n_a^T G_v n_b = ε_a · ε_b − 1` across all `1,024` pairs:

- **`10` ideal vertices** (`±e_k`): `10_v` vector weights of `Spin(10)`.
- **`40` edges** (`±e_a ± e_b`, `a < b`): all `40` nonzero roots of `D₅ = so(10)` (`20` positive roots, Cartan determinant `4`, `40 + 5 = 45 = dim so(10)`).
- **`32` 4-simplex facets** (`(±1, ±1, ±1, ±1, ±1)/2`): exact weights of the `Spin(10)` Dirac spinor `16_L ⊕ 16_R`.
- **`80` tetrahedral 3-ridges** (`n_a^T G_v n_b = +2`): exact `80` edges of the 5-cube facet graph `Q₅` (`deg = 5`, strictly bipartite between `16_L` and `16_R`).
- **Chirality:** exact `BigInt` matrix BFS verifies `|W(B₅)| = 3,840`, `|W(D₅)| = |⟨s₀, s₁, s₂, s₃, s₄ s₃ s₄⟩| = 1,920`, `W(D₅)` preserves `16_L` and `16_R` as disjoint size-`16` orbits, and every odd element of `W(B₅)` (`s₄`) swaps `16_L ↔ 16_R` completely.

Constructing the `10` Hermitian `32 × 32` Jordan-Wigner Clifford matrices `Γ_{2k−1} = Z^{⊗(k−1)} ⊗ X ⊗ I^{⊗(5−k)}`, `Γ_{2k} = Z^{⊗(k−1)} ⊗ Y ⊗ I^{⊗(5−k)}` directly on `ℋ₃₂ = ℂ^{32}` verifies every Lie-algebraic and Standard Model identity to machine precision:

- Hermiticity error `0.00`, anticommutator `{Γ_A, Γ_B} = 2 δ_{AB} I₃₂` max error `0.00`.
- Chirality `Γ_χ = (−i)⁵ Γ₁⋯Γ₁₀` is diagonal with exact `+1` on all `16` even facets (`16_L`) and `−1` on all `16` odd facets (`16_R`) (`error = 0.00`).
- All `45 × 45` `so(10)` bivector brackets `[Σ_{AB}, Σ_{CD}] = i(δ_{AC} Σ_{BD} − δ_{BC} Σ_{AD} + δ_{BD} Σ_{AC} − δ_{AD} Σ_{BC})` hold to `0.00`, with `[Σ_{AB}, Γ_χ] = 0.00`.
- Inside `so(10)`, `SU(3)_C` (8 Gell-Mann generators on coordinates `1..3`), `SU(2)_L` (3 weak generators on `4, 5`), and `U(1)_Y = T_{3R} + (B − L)/2` satisfy exact Lie brackets (`SU(3)_C = 1.11 × 10⁻¹⁶`, `SU(2)_L = 0.00`), exact mutual commutativity (`0.00`), and exact chirality preservation (`0.00`).
- Exact anomaly cancellation on `16_L`: `Tr(Y) = −2.22 × 10⁻¹⁶`, `Tr(Y³) = −6.66 × 10⁻¹⁶`, `Tr(T_{3L}² Y) = 0.00`, `Tr(T_{3C}² Y) = 5.55 × 10⁻¹⁷`, `Tr(T_{8C}² Y) = 8.33 × 10⁻¹⁷`.
- Exact Weinberg angle on ONE 5-orthoplex cell: `Tr_{16_L}(T_{3L}²) = 2`, `Tr_{16_L}(Q²) = 16/3`, **`sin² θ_W = 3/8 = 0.375000000000` (`err = 1.11 × 10⁻¹⁶`)**.

| Mask | Signs `ε` | `GL(6, ℤ)` Facet Normal `n` | State | `T_{3L}` | `T_{3R}` | `B − L` | `Y` | `Q` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `+++++` | `(0, 0, 0, 0, 0, 1)` | `e_R^c` | `0` | `+1/2` | `+1` | `+1` | `+1` |
| `24` | `+++−−` | `(0, 0, 0, 2, 2, 1)` | `ν_R^c` | `0` | `−1/2` | `+1` | `0` | `0` |
| `3, 5, 6` | `−−+++` (3 perms) | `(2,4,4,4,2,1)` etc. | `d_R^c` (`3̄`) | `0` | `+1/2` | `−1/3` | `+1/3` | `+1/3` |
| `27, 29, 30` | `−−+−−` (3 perms) | `(2,4,4,6,4,1)` etc. | `u_R^c` (`3̄`) | `0` | `−1/2` | `−1/3` | `−2/3` | `−2/3` |
| `9, 10, 12` | `−++−+` (3 perms) | `(2,2,2,4,2,1)` etc. | `d_L` (`3`) | `−1/2` | `0` | `+1/3` | `+1/6` | `−1/3` |
| `17, 18, 20` | `−+++−` (3 perms) | `(2,2,2,2,2,1)` etc. | `u_L` (`3`) | `+1/2` | `0` | `+1/3` | `+1/6` | `+2/3` |
| `15` | `−−−−+` | `(2, 4, 6, 8, 4, 1)` | `e_L` | `−1/2` | `0` | `−1` | `−1/2` | `−1` |
| `23` | `−−−+−` | `(2, 4, 6, 6, 4, 1)` | `ν_L` | `+1/2` | `0` | `−1` | `−1/2` | `0` |

Notice that facet `24` (`ν_R^c`, `(0, 0, 0, 2, 2, 1)`) is literally the fifth Vinberg simple root of `W_⊥(v₅)`, and the `8` facets of `16_L` with `x₀ = 0` (`ε₁ = +1`) are precisely the horizontal facets touching `v_cusp`.

---

## Investigation 4 Honest `M₉₆ = 3 × 32` Audit and Global `S₃` 3-Coloring

1. **Intra-cell obstruction (no 3 generations inside one cell).** Under `Spin(10) ⊃ Spin(8) × U(1)₅`, the `32` facets of ONE cell branch as `16_L = 8_s(+1/2) ⊕ 8_c(−1/2)` and `16_R = 8_c(+1/2) ⊕ 8_s(−1/2)`, while the `10` vertices branch as `10_v = 8_v(0) ⊕ 1(+1) ⊕ 1(−1)`. `Spin(8)` triality `Out(D₄) ≅ S₃` permutes `(8_v, 8_s, 8_c)` and does NOT create `3 × 16_L = 48` chiral fermions inside a single 5-orthoplex cell.
2. **Exact global canonical `S₃` 3-coloring of `{3, 3, 3, 4, 3}` (genuine geometric discovery).** Because `m₃₄ = 4` is even while `m₄₅ = 3`, the assignment
   $$\varphi(s_0) = \varphi(s_1) = \varphi(s_2) = \varphi(s_3) = \mathrm{id}, \qquad \varphi(s_4) = (1\;2), \qquad \varphi(s_5) = (0\;1)$$
   satisfies all `15` Coxeter relations of `[3, 3, 3, 4, 3]` and defines a canonical surjective homomorphism `φ : Γ_{33343} ↠ S₃`:
   - `φ(W(B₅)) = ⟨(1 2)⟩` fixes Color `0` (while `φ(W(D₅)) = {id}`), so every 5-orthoplex cell `g · c₀` carries a unique global color `κ(g · c₀) = φ(g)(0) ∈ {0, 1, 2}` across the entire infinite 5D honeycomb (`0` conflicts and `0` improper adjacent pairs across `1,600` BFS cells: `[525, 540, 535]`).
   - Chirality locks directly onto cyclic color flow: on `c₀` (Color `0`), ALL `16` `16_L` facets point exclusively to Color `1` cells (`Δκ = +1 mod 3`), and ALL `16` `16_R` facets point exclusively to Color `2` cells (`Δκ = −1 mod 3`).
   - Around EVERY edge of `{3, 3, 3, 4, 3}`, the `24` incident 5-orthoplex cells (forming the 24-cell edge figure `{3, 4, 3}`) partition under `κ` into **exact `8 + 8 + 8 = 24`** (the `3` disjoint inscribed 16-cells of the 24-cell!). Likewise `φ([3, 4, 3, 4]) = S₃`, and on the ideal cusp horosphere `{3, 3, 4, 3}`, `φ` restricts to `F̃₄ ↠ S₃` partitioning all horosphere 16-cells into `3` disjoint `D₄`-triality sublattices (`[104, 98, 98]` across a `300`-cell horosphere ball).
   - Every tetrahedral ridge is shared by one Color-`0`, one Color-`1`, and one Color-`2` cell, carrying `3 × 32 = 96` facet states (`M₉₆`).
3. **Honest boundary.** The `3` cell colors derived from `φ` are spatial sublattices (`3` tastes / `3` 16-cell banks in the `D₄` horosphere). Turning those `3` spatial tastes into `3` chiral `16_L` Standard Model generations at low energy without mirror doubling and with realistic hierarchical Yukawa couplings is NOT automatic from `[3, 3, 3, 4, 3]` geometry alone and still requires an explicit IR localization and flavor-breaking mechanism.

---

## Investigation 5 Canonical Unfitted Discrete Radial Scaling (Challenge A)

### Exact Steinberg Poincaré Growth Series

Using Bott's exponent formula for affine `F̃₄` (exponents `1, 5, 7, 11`) and affine `C̃₃ = [4, 3, 4]` (exponents `1, 3, 5`), verified identical as exact rational functions to Steinberg's alternating sum over all finite proper subsets (`31` for `F̃₄`, `15` for `C̃₃`), exact `BigInt` polynomial arithmetic yields both closed-form Poincaré series `W(t) = ∑ |W_n| t^n`:

- **`[3, 3, 3, 4, 3]`:** degree `33` palindromic numerator over degree `32` denominator `Q₅(t) = 1 − t − t⁵ + t¹² + t¹⁴ + t¹⁶ + t¹⁸ − t¹⁹ − t²² − t²³ − t²⁶ + t³²`.
  - Exact Taylor series (`n = 0..9`): `[1, 6, 20, 50, 105, 197, 342, 561, 881, 1336]`, matching exact `GL(6, ℤ)` matrix BFS (`n = 0..5`: `[1, 6, 20, 50, 105, 197]`) with zero discrepancy.
  - Smallest positive real pole `t₀ = 0.801197519003`, giving exact algebraic Coxeter word-length growth rate **`μ_Cox([3, 3, 3, 4, 3]) = 1.248131673253`**.
- **`[3, 4, 3, 4]`:** degree `24` palindromic numerator over degree `23` denominator `Q₄(t)`.
  - Exact Taylor series (`n = 0..9`): `[1, 5, 14, 31, 60, 107, 181, 294, 463, 712]`, matching exact `GL(5, ℤ)` matrix BFS (`n = 0..5`) identically.
  - Smallest positive real pole `t₀ = 0.698955905300`, giving exact Coxeter growth rate **`μ_Cox([3, 4, 3, 4]) = 1.430705417061`**.

### Exact Dual `32`-Regular Cell-Shell BFS and Unfitted Hierarchy Confrontation

Exact integer BFS of the dual 32-regular 5-orthoplex cell graph around `c₀` yields `C₀..C₄ = [1, 32, 592, 8552, 115072]`, with consecutive shell ratios `[32.0000, 18.5000, 14.4459, 13.4556]` (lower than `18` in `{3, 4, 3, 4}` because `2π/3` tetrahedral ridges create dense `K₃` triangles). Confronting every native unfitted `{3, 3, 3, 4, 3}` scale law against `Λ_UV / M_GUT = 114.3968`, `Λ_UV / M_PS = 6.267 × 10⁶`, and `L_{dS,0} / ℓ_Pl = 1.0279 × 10⁶¹`:

| Native Scaling Law (Zero Fitted Parameters) | Step Factor | Exact `ΔD_GUT` | Int `ΔD_GUT` | `G_N` Mismatch vs `13,087×` | Exact `ΔD_PS` | Exact `D_{dS,0}` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `{3,3,3,4,3}` horosphere height doubling (`h₁ / h₀ = 2`) | `2.0000` | `6.84` | `7` | `1.252×` | `22.58` | `202.68` |
| **`{3,3,3,4,3}` adjacent-cell geodesic `e^{d_cell} = φ²`** | **`2.6180`** | **`4.92`** | **`5`** | **`1.156×`** | **`16.26`** | **`145.97`** |
| `{3,3,3,4,3}` 4D horosphere linear `λ_shell^{1/4}` | `1.9153` | `7.29` | `7` | `1.464×` | `24.08` | `216.18` |
| `{3,3,3,4,3}` horizon-area `λ_shell^{1/2}` | `3.6682` | `3.65` | `4` | `2.505×` | `12.04` | `108.09` |
| `{3,3,3,4,3}` Steinberg Coxeter `μ_Cox` | `1.2481` | `21.38` | `21` | `1.185×` | `70.61` | `633.82` |
| `{3,3,3,4,3}` Steinberg 4D linear `μ_Cox^{1/4}` | `1.0570` | `85.54` | `86` | `1.053×` | `282.44` | `2535.29` |
| `{3,4,3,4}` reference 3D horosphere `18^{1/3}` | `2.6207` | `4.92` | `5` | `1.168×` | `16.24` | `145.81` |
| `{3,4,3,4}` reference horizon-area `18^{1/2}` | `4.2426` | `3.28` | `3` | `2.244×` | `10.83` | `97.21` |

The native adjacent-cell geodesic step `φ² = 2.6180` matches `{3,4,3,4}`'s `18^{1/3} = 2.6207` to `0.1%`, hitting `M_GUT` at `ΔD = 5` (`G_N` mismatch `1.156×`, collapsing the flat-4D `13,087×` wall by `11,321×`), `M_PS` at `ΔD = 16`, and `L_{dS,0} / ℓ_Pl` at `D = 146`. Exact horosphere height doubling `h₁ / h₀ = 2` hits `M_GUT` at `ΔD = 7` (`1.252×`), `M_PS` at `ΔD = 23`, and `L_{dS,0}` at `D = 203`.

---

## Investigation 6 Reversible `32`-Port Walk `U_{33343}` and `U₀` Reduction

### Mod-2 vs Mod-3 Congruence Quotient Fiber Discovery

A sharp arithmetic contrast separates 5D `[3, 3, 3, 4, 3]` from 4D `[3, 4, 3, 4]` modulo primes:

- Modulo `p = 3`, `|O(5, 𝔽₃)| = 103,680 = 27 × 3,840 = 27 |W(B₅)|` (whereas in 4D, `|O(4, 𝔽₃)| = 1,152 = |W(F₄)|`). Thus the raw mod-3 cell-center vector orbit `C₃^{vec}` (`234 = 3⁵ − 3²` vectors) collapses `27` distinct 5-orthoplex orientations onto every center vector and does NOT carry well-defined `32`-facet adjacency. Tracking each cell coset `g W(B₅) ∈ Γ_p / W(B₅)_p` by its `10` ideal vertices `g · V(c₀) (mod p)` resolves this cleanly: modulo `3`, `|Γ₃ / W(B₅)₃| = 6,318 = 27 × 234` (all `32` neighbors distinct, zero self-loops, though `p = 3` breaks global 3-colorability with `1,967` conflicts).
- Modulo `p = 2`, the congruence frame coset quotient `(C₂ ⊔ F₂, E₂) = Γ₂ / W(B₅)₂` is compact, boundary-free, exact degree `(32, 2)`, and **globally 3-colored with ZERO conflicts**: `|C₂| = 48` cells (`16 + 16 + 16`), `|F₂| = 768` facets, `|E₂| = 1,536` oriented edges, with `16` forward-cyclic (`Δκ = +1`) and `16` backward-cyclic (`Δκ = −1`) ports on every single cell.

### Reversible Walk Verification on `(C₂ ⊔ F₂, E₂)` (`ℋ = ℂ^{1536}`)

| Walk Coin `U = U_facet(θ) ∘ U_cell` | `||U†U − I||` | `20`-Step Rev Error | Max `s₀..s₅` Cov Error | Symmetry Structure |
| :--- | :---: | :---: | :---: | :--- |
| `W(B₅)`-Grover (`θ = π/3`) | `2.91 × 10⁻¹⁶` | `1.39 × 10⁻¹⁵` | `1.67 × 10⁻¹⁶` | Full `GL(6, ℤ)` `O⁺(5, 1)` covariant |
| `W(B₅)`-Grover ballistic (`θ = π/2`) | `2.75 × 10⁻¹⁶` | `1.26 × 10⁻¹⁵` | `1.58 × 10⁻¹⁶` | Full `GL(6, ℤ)` `O⁺(5, 1)` covariant |
| `W(B₅)`-`Q₅`-Dirac `exp(−0.37i A_{Q5})` | `6.66 × 10⁻¹⁶` | `1.19 × 10⁻¹⁴` | `1.66 × 10⁻¹⁶` | Full `GL(6, ℤ)` `O⁺(5, 1)` covariant |
| `W(D₅)`-Chiral `exp(−0.41i Γ_χ^{Δκ}) exp(−0.37i A_{Q5})` | `6.95 × 10⁻¹⁶` | `1.24 × 10⁻¹⁴` | `0.797` (parity odd) | `Γ⁺ = φ⁻¹(A₃)` cov `≤ 2.42 × 10⁻¹⁶`, `P_{s_4,s_5} U(+m) P = U(−m)` (`1.69 × 10⁻¹⁶`) |

### Exact `U₀` Reduction vs Bulk Leakage on `v₀^⊥`

- Restricting the embedded `[3, 4, 3, 4]` generators `t₀..t₄` to the edge-midpoint 24-cell centers `c₂₄ (mod 3)` recovers the exact standalone `(C₃ ⊔ F₃, E₃)` 24-cell quotient (`90` cells, `1,080` facets, `2,160` oriented edges, degree `(24, 2)`) and exact bare `U₀` (`||U₀† U₀ − I|| = 2.61 × 10⁻¹⁶`, `20`-step reversibility `1.72 × 10⁻¹⁵`, max `[3, 4, 3, 4]` covariance `1.42 × 10⁻¹⁶`).
- **Honest reduction boundary.** On a 5-orthoplex cell `c₀ ∈ v₀^⊥`, the `32` facets split into `16` in-plane facets (`n ⊥ v₀`, `ε₁ = ε₂`) and `16` transverse 5D bulk facets (`ε₁ = −ε₂`). Under the unprojected `32 × 32` Grover coin `C = (1/16) J₃₂ − I₃₂`, a uniform `16`-port in-plane state reflects **`100.00%`** into the `16` transverse bulk facets in a single beat (`(1/16)(16/4) − 1/4 = 0` in-plane, `+1/4` transverse). Thus `U_{33343}` does NOT trivially freeze onto `v₀^⊥`. Recovering `U₀` requires either passing to the `v₀^⊥` edge-center 24-cell dual or imposing an explicit transverse-port projection.

---

## Investigation 7 Lorentzian Signature and Polar `dS₅` / `dS₄` Causality (Challenge B)

### 5D Polar `dS₅` Causal Set `W₅ = Γ_{33343} · v₅`

Across `1,601` exact `GL(6, ℤ)` normals in `W₅`:

- `100%` satisfy `n^T G_v n = +4` (`⟨n, n⟩_{5,1} = +1` on `dS₅`) and `G_v n ∈ 2 ℤ⁶`, forcing every pairwise inner product into exact half-integers `⟨n₁, n₂⟩_{5,1} = (n₁^T G_v n₂) / 4 ∈ (1/2)ℤ`.
- Unlike right-angled `{3, 4, 3, 4}`, `2π/3` dihedrals populate intermediate spacelike angles `⟨n₀, n⟩ = ±1/2` (`344` at `+1/2`, `345` at `−1/2`, `173` at `0`).
- Lightcone separation gap is `1/2`, so strictly timelike pairs begin at `k_min = 3/2` (`n₁^T G_v n₂ = 6`), giving exact proper-time floor `τ_min(dS₅) = arccosh(3/2) = 2 ln φ = 0.962424 L_dS`.
- The `O⁺(5, 1)`-invariant causal order `n₁ ≺ n₂` (`n₁^T G_v n₂ ≥ 6`, `(n₂ − n₁)^T G_v c₀ < 0`) passes `4,244 / 4,244` transitivity checks (`0` violations).
- Every causal diamond has positive-definite orthogonal complement `span(n₁, n₂)^⊥ ≅ ℝ⁴` (`det([[4, 4k], [4k, 4]]) = 16(1 − k²) < 0`), proving every diamond in the infinite lattice `W₅` is strictly finite.
- The first strictly timelike 2-step chain opens at `k = 2(3/2)² − 1 = 7/2` (`τ = 4 ln φ = 1.9248 L_dS`), explicitly witnessed by `n_C = 3 n_M − n_A ≺ n_M = n₀ − c₀ ≺ n_A = n₀` (`n_C^T G_v n_M = n_M^T G_v n_A = 6`, `n_C^T G_v n_A = 14`, `t(n_C) = −20 < t(n_M) = −6 < t(n_A) = +2`).

### Induced `3+1D` `dS₄` Causal Slice `W₄ = W_⊥(v₀) · r_*`

Inside the embedded `v₀^⊥` hyperplane, the short-root orbit `W₄ = W_⊥(v₀) · r_*` (`550` sampled normals) reproduces the standalone `3+1D` `dS₄` causal set of `{3, 4, 3, 4}` isometrically: `100%` orthogonal to `v₀`, `r^T G_v r = +2`, exact integer inner products `⟨r₁, r₂⟩_{4,1} ∈ ℤ`, **zero** intermediate spacelike angles, exact proper-time floor `τ_min = arccosh(2) = 1.316958 L_dS`, `1,683 / 1,683` transitive triples (`0` violations), and exact `k = 7` first 2-step timelike chain threshold.

### Honest Euclidean `𝔼⁴` Horosphere vs Lorentzian `ℝ^{3,1}` Boundary

Direct diagonalization of the `D₄` Gram matrix yields eigenvalues `[0.2679, 2.0000, 2.0000, 3.7321]`, confirming that the `{3, 3, 4, 3}` cusp horosphere is strictly **Euclidean `𝔼⁴`**, NOT Lorentzian `ℝ^{3,1}`. Polar duality provides exact discrete Lorentzian signature and boost symmetry on `W₅ ⊂ dS₅` and `W₄ ⊂ dS₄`, yet both carry Planckian curvature (`τ_min ~ L_dS`) and infinite stabilizer valence. Obtaining flat `3+1D` Lorentzian physics from the `D₄` horosphere still requires Osterwalder-Schrader reflection positivity across the `x₀ = 0` hyperplane (whose spatial slice is the `12`-neighbor `D₃ = FCC` lattice) followed by Wick rotation, or a hyperbolic-to-de Sitter continuation pairing bulk `ℍ⁵` with polar `dS₅` / `dS₄`.
