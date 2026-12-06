# Hyperbolic Systolic Distance Scaling and Cross-Geometry Substrate Selection

Evaluating a discrete spacetime geometry requires answering two concrete mathematical questions. First, on the four-dimensional paracompact hyperbolic honeycomb `{3,4,3,4}`, how fast can homological quantum code distance grow across finite arithmetic congruence quotients, and how does the presence of flat three-torus cusps constrain that growth compared with all five compact regular four-dimensional hyperbolic honeycombs? Second, across a 25-substrate catalog of competing Euclidean and hyperbolic regular tessellations, which exact geometric invariants separate `{3,4,3,4}` from alternatives such as flat `D₄`, compact `{5,3,3,3}`, `{5,3,3,4}`, and `{5,3,3,5}`, and eight-dimensional `E₈`?

Every numerical table and matrix in this note is reproduced deterministically by `test/verify/hyperbolic-systole-and-substrates.ts` across seven fail-closed gates (`HS-1` through `HS-7`, including six per-equation negative-control mutants with zero survivors). Four public headline theorems are formalized in `code/proof/Vibe/HyperbolicSystoleAndSubstrates.lean` (`thm_hss_*`, with static lookup-table and naked-rational checks demoted to private helpers) with zero `sorry`, zero custom axioms, and zero `native_decide`.

## Principal Congruence Tower on `{3,4,3,4}`

The right-angled cell-reflection group `W(Γ₂₄)` of the ideal 24-cell honeycomb `{3,4,3,4}` embeds directly into the integer Lorentz group `O⁺(4,1; ℤ)` preserving the Minkowski form `η = diag(−1, 1, 1, 1, 1)`. Its twenty-four generators are the facet reflections `R_m(x) = x − 2 (m · x) m` across the unit-norm vectors `m = (1, ±1, ±1, 0, 0)` (the twenty-four `D₄` roots lifted to time coordinate `1`, each satisfying `m · m = +1`).

Every generator `R_m` has determinant `−1` and spinor norm `+1 ∈ (𝔽_p^×)²` modulo any odd prime `p ≥ 3`. Reduction modulo `p` maps `W(Γ₂₄)` into the index-two spinor-norm-one subgroup `O₁(5, 𝔽_p) ⊂ O(5, 𝔽_p)` of exact order

```text
|O₁(5, 𝔽_p)| = |SO(5, 𝔽_p)| = p⁴ (p² − 1) (p⁴ − 1)
```

while its orientation-preserving subgroup `W⁺(Γ₂₄)` maps into the finite simple group `Ω(5, 𝔽_p) ≅ PSp(4, 𝔽_p)` of order `(1/2) p⁴ (p² − 1) (p⁴ − 1)`. Exhaustive breadth-first closure of the twenty-four mod-3 reflections in `test/verify/hyperbolic-systole-and-substrates.ts` confirms exact surjectivity at `p = 3` (`|im(W(Γ₂₄))| = 51,840`, with `25,920` elements of determinant `+1`).

For every odd prime `p ≥ 3`, the principal congruence kernel `Γ(p) = ker(W(Γ₂₄) → O₁(5, 𝔽_p))` satisfies two structural properties. Because every matrix in `Γ(p)` is congruent to the identity modulo `p ≥ 3`, its determinant cannot be `−1`, so `Γ(p) ⊂ W⁺(Γ₂₄)` is automatically orientation-preserving. By Minkowski's theorem on integer congruence kernels for `p ≥ 3`, `Γ(p)` is also torsion-free. Since `W(Γ₂₄)` acts simply transitively on the ideal 24-cells of `{3,4,3,4}`, the quotient `M_p = ℍ⁴ / Γ(p)` is a smooth orientable hyperbolic 4-manifold tiled by `N(p) = |SO(5, 𝔽_p)|` ideal 24-cells whenever reduction modulo `p` surjects onto `O₁(5, 𝔽_p)`, and `N(p) ≤ |SO(5, 𝔽_p)| < p¹⁰` holds unconditionally as an upper bound.

### Cusp Structure and Exact Congruence Parameters

Each ideal 24-cell carries twenty-four ideal vertices in distinct `W(Γ₂₄)`-orbits (because the ideal 24-cell is a strict fundamental domain for `W(Γ₂₄)`). Around each ideal vertex `v`, the six incident facets form three orthogonal pairs of parallel mirrors whose reflections generate `D_∞³`. Modulo any odd prime `p ≥ 3`, each parallel pair generates a unipotent parabolic translation `T = F₀ F₁` of exact order `ord_p(T) = p` (verified across `p = 3..19` by direct `5 × 5` matrix multiplication and proved for all odd primes in `Vibe.HyperbolicQLDPCDistanceScaling3434`). The vertex stabilizer image in `O₁(5, 𝔽_p)` is `(D_{2p})³` of exact order `(2 p)³ = 8 p³` (confirmed exhaustively at `p = 3` with order `216` and at `p = 5` with order `1,000`).

Each cusp cross-section of `M_p` is a flat three-torus `T³ = (ℝ / 2 p ℤ)³` tiled by `8 p³` vertex-figure cubes. Dividing total ideal-vertex incidences `24 N(p)` by `8 p³` yields the exact cusp count `c(p) = 3 N(p) / p³ = 3 p (p² − 1) (p⁴ − 1)`. On the dual cubical 2-complex of `M_p`, physical qutrits sit on the `n(p) = 24 N(p)` triangles, Euler characteristic equals `χ(M_p) = N(p) − 12 N(p) + 24 N(p) − 12 N(p) = N(p)`, and Poincaré-Lefschetz duality on the `c(p)` boundary three-tori gives `b₃(M_p; 𝔽₃) ≥ c(p) − 1`. Substituting into the Euler-Poincaré identity `k(p) = b₂(M_p; 𝔽₃) = N(p) − 1 + b₁(M_p; 𝔽₃) + b₃(M_p; 𝔽₃)` gives the exact logical dimension floor `k(p) ≥ N(p) + c(p) − 2`, strictly above the `1 / 24` rate floor for every odd prime `p ≥ 3`.

| Prime `p` | Cells `N(p) = χ(M_p)` | Cusps `c(p)` | Qutrits `n(p) = 24 N(p)` | Floor `k(p) ≥` | Cusp Area `A_cusp = 4 p²` | `A_cusp / N^{1/5}` | `ln(A_cusp) / ln(N)` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `3` | `51,840` | `5,760` | `1,244,160` | `57,598` (`4.629%`) | `36` | `4.105533` | `0.3301` |
| `5` | `9,360,000` | `224,640` | `224,640,000` | `9,584,638` (`4.267%`) | `100` | `4.034083` | `0.2869` |
| `7` | `276,595,200` | `2,419,200` | `6,638,284,800` | `279,014,398` (`4.203%`) | `196` | `4.016864` | `0.2715` |
| `11` | `25,721,308,800` | `57,974,400` | `617,311,411,200` | `25,779,283,198` (`4.176%`) | `484` | `4.006699` | `0.2579` |
| `13` | `137,037,962,880` | `187,125,120` | `3,288,911,109,120` | `137,225,087,998` (`4.172%`) | `676` | `4.004779` | `0.2541` |
| `17` | `2,008,994,088,960` | `1,226,741,760` | `48,215,858,135,040` | `2,010,220,830,718` (`4.169%`) | `1,156` | `4.002784` | `0.2490` |
| `19` | `6,114,035,779,200` | `2,674,166,400` | `146,736,858,700,800` | `6,116,709,945,598` (`4.168%`) | `1,444` | `4.002226` | `0.2471` |

For comparison with the smallest verified congruence quotient in the tower, the mod `2 √2` base cover `W_3_ref` has `N = 32`, `n = 768`, `k = 111` (`14.453%`), `b₁ = 33`, `b₃ = 47`, `A_cusp = 8`, and exact distance `d_X = d_Z = 8` (`[[768, 111, 8]]₃`). In the prime principal congruence tower above, the explicit `[n, k_floor, d_X_upper]_3` parameters are `[1,244,160, ≥ 57,598, ≤ 36]_3` at `p = 3`, `[224,640,000, ≥ 9,584,638, ≤ 100]_3` at `p = 5`, and `[6,638,284,800, ≥ 279,014,398, ≤ 196]_3` at `p = 7`.

## The `α_cusp = 1/5` Barrier Versus Compact and Dehn-Filled 4D Honeycombs

Every flat `T³` cusp cross-section of `M_p` contains incompressible two-tori `T² ⊂ T³` tiled by `A_cusp(p) = (2 p)² = 4 p²` dual squares. Whenever such a cusp two-torus is homologically nontrivial in `H₂(M_p; 𝔽₃)`, it bounds the `X`-distance from above by `d_X(p) ≤ 4 p²`.

Because `(1 − 1/p²)(1 − 1/p⁴)` increases monotonically from `640 / 729` at `p = 3` toward `1` as `p → ∞`, the cell count obeys the exact universal two-sided sandwich

```text
(640 / 729) p¹⁰ ≤ N(p) < p¹⁰
```

for all `p ≥ 3`. Taking fifth roots and multiplying by `4` pins the cusp-area ceiling to the exact exponent `α_cusp = 1/5`,

```text
4 N(p)^{1/5} < A_cusp(p) ≤ 4 (729 / 640)^{1/5} N(p)^{1/5} ≈ 4.105533 N(p)^{1/5}
```

This inequality immediately rules out any asymptotic distance scaling `d_X(p) ≥ c N(p)^α` with `α > 1/5` on the unfilled cusped `{3,4,3,4}` congruence tower (`thm_hss_cusped_ceiling_vs_compact_polynom_scaling_bridge`). For example, even at `c = 1` and `α = 1/4`, `N(19)^{1/4} ≈ 1,572.5` already exceeds `A_cusp(19) = 1,444`.

On the lower-bound side, every nontrivial hyperbolic element `γ = I + p A ∈ Γ(p)` has Frobenius norm separation `‖γ − I‖ ≥ p`, forcing the 1-systole injectivity radius to grow logarithmically as `sys₁(M_p) ≥ 2 ln p − C₀ > (1/5) ln N(p) − C₀`. Combined with local-ball acyclicity escape, every nontrivial logical 2-cycle must escape every embedded injectivity ball and carry combinatorial diameter `Ω(ln N)`.

Removing cusps eliminates the `4 p²` cusp-torus obstruction through two distinct geometric mechanisms.

1. Switching to any of the five compact regular four-dimensional hyperbolic honeycombs (`{5,3,3,3}`, `{3,3,3,5}`, `{5,3,3,4}`, `{4,3,3,5}`, or `{5,3,3,5}`) yields finite spherical vertex figures everywhere and zero flat cusps. On compact arithmetic hyperbolic 4-manifolds, Guth and Lubotzky (2014) established polynomial 2-systole growth `sys₂ = Ω(N^α)` (`α > 0`), and Londe and Leverrier (2019) built explicit constant-rate Golden codes on `{5,3,3,4}` quotients.
2. Performing Anderson-type four-dimensional Dehn filling (Anderson 2006) glues a solid `D² × T²` into each of the `c(p)` flat `T³` cusps along a primitive slope of length `L_cusp(p) = 2 p → ∞`. Topologically, each meridional `T²` containing the filled slope becomes the boundary of `D² × S¹`, removing the `4 p²` meridional cusp-torus ceiling while equipping the closed manifold with a negatively curved Einstein metric (though not a constant-curvature `−1` hyperbolic metric on the filled region, and leaving the core `{0} × T²` 2-tori unkilled by the `T³` cup-product obstruction).

| 4D Hyperbolic Honeycomb | Cell `f`-Vector `(f₀..f₄)` | Cell Symmetry Order | Cell Euler `χ(P)` | Orbifold `χ_orb` | Cusp Status |
| --- | --- | --- | --- | --- | --- |
| `{3,4,3,4}` (ideal 24-cell) | `(1, 24, 96, 96, 0)` | `1,152` (`W(F₄)`) | `1` | `1 / 1,152` | Paracompact `{4,3,4}` cusps (`d_X ≤ 4 p²`) |
| `{5,3,3,3}` (order-3 120-cell) | `(1, 120, 720, 1200, 600)` | `14,400` (`H₄`) | `1` | `1 / 14,400` | Compact (zero cusps, 600-cell facet shell `t = 11`) |
| `{3,3,3,5}` (dual 5-cell) | `(1, 5, 10, 10, 5)` | `120` (`A₄`) | `1 / 120` | `1 / 14,400` | Compact (zero cusps, dual to `{5,3,3,3}`) |
| `{5,3,3,4}` (right-angled 120-cell) | `(1, 120, 720, 1200, 600)` | `14,400` (`H₄`) | `17 / 2` | `17 / 28,800` | Compact (zero cusps) |
| `{4,3,3,5}` (dual tesseract) | `(1, 8, 24, 32, 16)` | `384` (`B₄`) | `17 / 75` | `17 / 28,800` | Compact (zero cusps, dual to `{5,3,3,4}`) |
| `{5,3,3,5}` (self-dual 120-cell) | `(1, 120, 720, 1200, 600)` | `14,400` (`H₄`) | `26` | `13 / 7,200` | Compact (zero cusps) |

Two open boundaries remain explicit. Proving an unconditional polynomial 2-systole lower bound `sys₂(M_p, 𝔽₃) ≥ c N(p)^α` (beyond logarithmic injectivity escape) on the unfilled cusped `{3,4,3,4}` congruence tower remains open. In addition, fixed-dimension four-dimensional hyperbolic manifolds do not achieve linear `d = Θ(n)` good-qLDPC scaling, which requires non-manifold high-dimensional expanders such as left-right Cayley complexes.

## Exact Cross-Geometry Invariants Across 25 Candidate Substrates

To test which geometric properties belong uniquely to `{3,4,3,4}` and which transfer to other lattices or honeycombs, `test/verify/hyperbolic-systole-and-substrates.ts` constructs explicit neighbor or cell-facet vector shells for all twenty-five candidate substrates (including all five compact regular 4D hyperbolic honeycombs) and evaluates five exact invariants directly from the vector shells and Steinberg denominators.

### Rotation-Invariant Venkov Spherical Design Energies

Checking only a single coordinate-axis rank-4 moment defect `∑ v₀⁴ − 3 ∑ v₀² v₁²` can miss rotational symmetry breaking when a shell is not invariant under coordinate permutations. For example, the ten minimal vectors of the four-dimensional lattice `A₄*` can exhibit zero defect on one orthonormal coordinate pair while still breaking `SO(4)` isotropy along simplex directions.

The coordinate-free Venkov spherical-design energy eliminates this blind spot. For any finite shell `S ⊂ S^{d−1}` of `z` unit vectors,

```text
E_k(S) = (1 / z²) ∑_{u, v ∈ S} (u · v)^k
```

For odd `k`, `E_k(S) = (1 / z²) ‖M^(k)‖_F² ≥ 0` with equality iff the rank-`k` odd moment vanishes. For even `k = 2m`, `E_{2m}(S) ≥ c_{2m}(d) = (2m − 1)!! / (d (d + 2) ··· (d + 2m − 2))`, with equality iff the rank-`2m` moment tensor `M^(2m)` is `SO(d)`-isotropic. A shell is a spherical `t`-design iff `E_k(S)` attains its isotropic minimum for every `1 ≤ k ≤ t`.

Evaluating `E₄(S) − c₄(d)` in closed form across the `D_d` checkerboard root lattices (`z = 2 d (d − 1)`, `R² = 2`) yields a sharp dimension-uniqueness identity (`thm_hss_d4_spherical_5design_vs_z4_and_dd_uniqueness`),

```text
E₄(D_d) − 3 / (d (d + 2)) = (d − 4)² / (4 d (d − 1) (d + 2))
```

This excess vanishes if and only if `d = 4` (`1/120` in 3D `D₃`, `0` in 4D `D₄`, `1/560` in 5D `D₅`). By contrast, the hypercubic family `ℤ^d` has excess `(d − 1) / (d (d + 2)) > 0` in every dimension `d ≥ 2`. On `E₈` (`240` roots in `ℝ⁸`), Lean certifies exact `k = 2, 4, 6` moments (`E₂ = 1/8`, `E₄ = 3/80`, `E₆ = 1/64`) and rank-8 breaking against the two representative integer and half-integer reference roots, while TypeScript certifies the full pairwise Venkov sums across all `240²` root pairs (`t = 7`, `O(a⁶)` dispersion isotropy). On the 120-vertex `600-cell` (facet normals of the 120-cell in `{5,3,3,3}`, `{5,3,3,4}`, and `{5,3,3,5}`), Lean certifies exact fixed-axis `x₀` moments over `ℤ[√5]` through `k = 10` with breaking first at `k = 12` (excess `1 / 4096`), while TypeScript certifies the full pairwise Venkov sums across all `120²` vertex pairs (`t = 11`, `O(a¹⁰)` isotropy). On the 5-vertex 4-simplex facet shell of `{3,3,3,5}`, direct pairwise evaluation gives `t = 2`, `E₃ = 3/16`, and `E₄` excess `5 / 64` (`O(a²)`).

### Exact Steinberg Growth Rates and Algebraic Ring Degrees

For every hyperbolic Coxeter group `[p, q, ...]`, Steinberg's identity `1 / W(t) = ∑_{J finite} (−1)^{|J|} t^{deg W_J} / W_J(t)` gives both the exact orbifold Euler characteristic `χ_orb = 1 / W(1)` and the exact Coxeter chamber growth base `λ_Cox = 1 / t₀`. Solving Steinberg's denominator directly across all twelve hyperbolic honeycombs reproduces Lehmer's Salem number `λ_Cox = 1.176281` and `χ_orb = −1/84` on `{7,3}`, `χ_orb = 0` on all four 3D hyperbolic honeycombs, `λ_Cox = 1.199883` and `χ_orb = 1 / 14,400` on the dual compact pair `{5,3,3,3}` and `{3,3,3,5}`, and the exact right-angled cell-graph Perron roots `φ² ≈ 2.618034` (`{5,4}` and `{7,3}`), `4 + √15 ≈ 7.872983` (`{5,3,4}`), `18.278708` (`{3,4,3,4}`), and `112.763388` (`{5,3,3,4}`).

### Full 25-Substrate Comparative Matrix

| ID | Substrate | `d` | `z` | Design `t` | Even Disp. Error | `E₄` Excess | Shell Growth | Flat 3D Cusp | Field Deg | Coxeter Ring |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | `ℤ²` | `2` | `4` | `3` | `O(a²)` | `1 / 8` | Poly `O(D)` | No | `1` | `ℤ` |
| `1` | `{3,6}` | `2` | `6` | `5` | `O(a⁴)` | `0` | Poly `O(D)` | No | `1` | `ℤ` (`A₂`) |
| `2` | `{6,3}` | `2` | `3` | `2` | `O(a⁴)` (odd `E₃ = 1/4`) | `0` | Poly `O(D)` | No | `1` | `ℤ` (`A₂`) |
| `3` | `{7,3}` | `2` | `7` | `6` | `O(a¹⁰)` (odd `t = 6`) | `0` | Exp `λ_cell = 2.62` | No | `3` | `ℤ[2 cos(2π/7)]` |
| `4` | `{5,4}` | `2` | `5` | `4` | `O(a⁸)` (odd `E₅ = 1/16`) | `0` | Exp `λ_cell = 2.62` | No | `2` | `ℤ[φ]` |
| `5` | `ℤ³` | `3` | `6` | `3` | `O(a²)` | `2 / 15` | Poly `O(D²)` | No | `1` | `ℤ` |
| `6` | `D₃` (FCC) | `3` | `12` | `3` | `O(a²)` | `1 / 120` | Poly `O(D²)` | No | `1` | `ℤ` |
| `7` | `A₃*` (BCC) | `3` | `8` | `3` | `O(a²)` | `8 / 135` | Poly `O(D²)` | No | `1` | `ℤ[1/2]` |
| `8` | `{5,3,4}` | `3` | `12` | `5` | `O(a⁴)` | `0` | Exp `λ_cell = 7.87` | No | `2` | `ℤ[φ]` |
| `9` | `{4,3,5}` | `3` | `6` | `3` | `O(a²)` | `2 / 15` | Exp `λ_Cox = 1.36` | No | `2` | `ℤ[φ]` |
| `10` | `{5,3,5}` | `3` | `12` | `5` | `O(a⁴)` | `0` | Exp `λ_Cox = 1.50` | No | `2` | `ℤ[φ]` |
| `11` | `{3,5,3}` | `3` | `20` | `5` | `O(a⁴)` | `0` | Exp `λ_Cox = 1.35` | No | `2` | `ℤ[φ]` |
| `12` | `ℤ⁴` | `4` | `8` | `3` | `O(a²)` | `1 / 8` | Poly `O(D³)` | No | `1` | `ℤ` |
| `13` | `D₄` | `4` | `24` | `5` | `O(a⁴)` | `0` | Poly `O(D³)` | No | `1` | `ℤ[1/2]` |
| `14` | `A₄*` | `4` | `10` | `3` | `O(a²)` | `5 / 64` | Poly `O(D³)` | No | `1` | `ℤ[1/5]` |
| `15` | `{3,4,3,4}` | `4` | `24` | `5` | `O(a⁴)` | `0` | Exp `λ_cell = 18.28` | Yes (`{4,3,4}`) | `2` | `O⁺(4,1; ℤ)` / `ℤ[√2]` |
| `16` | `{3,3,4,3}` | `4` | `16` | `3` | `O(a²)` | `1 / 32` | Poly `O(D³)` | No | `1` | `ℤ[1/2]` |
| `17` | `{4,3,3,5}` | `4` | `8` | `3` | `O(a²)` | `1 / 8` | Exp `λ_Cox = 1.39` | No | `2` | `ℤ[φ]` |
| `18` | `{5,3,3,4}` | `4` | `120` | `11` | `O(a¹⁰)` | `0` | Exp `λ_cell = 112.76` | No | `2` | `ℤ[φ]` |
| `19` | `{5,3,3,5}` | `4` | `120` | `11` | `O(a¹⁰)` | `0` | Exp `λ_Cox = 1.52` | No | `2` | `ℤ[φ]` |
| `20` | `{5,3,3,3}` | `4` | `120` | `11` | `O(a¹⁰)` | `0` | Exp `λ_Cox = 1.20` | No | `2` | `ℤ[φ]` |
| `21` | `{3,3,3,5}` | `4` | `5` | `2` | `O(a²)` (odd `E₃ = 3/16`) | `5 / 64` | Exp `λ_Cox = 1.20` | No | `2` | `ℤ[φ]` |
| `22` | `ℤ⁵` | `5` | `10` | `3` | `O(a²)` | `4 / 35` | Poly `O(D⁴)` | No | `1` | `ℤ` |
| `23` | `D₅` | `5` | `40` | `3` | `O(a²)` | `1 / 560` | Poly `O(D⁴)` | No | `1` | `ℤ` |
| `24` | `E₈` | `8` | `240` | `7` | `O(a⁶)` | `0` | Poly `O(D⁷)` | No | `1` | `ℤ[1/2]` |

## Four-Dimensional Selection and Competitor Trade-Offs

Filtering the twenty-five substrates by their computed numeric invariants (`d = 4`, `E₃ = E₄ = E₅ = 0`, `λ > 1`, flat 3D horospherical cusps, and algebraic Coxeter ring degree `≤ 2`) selects `{3,4,3,4}` uniquely in `test/verify/hyperbolic-systole-and-substrates.ts`.

Ablating individual criteria shows that every constraint is active and exposes where competing substrates outperform `{3,4,3,4}` when one requirement is dropped.

1. Dropping the flat 3D horosphere requirement admits **four** four-dimensional hyperbolic honeycombs: `{3,4,3,4}` alongside the three compact 120-cell honeycombs `{5,3,3,3}`, `{5,3,3,4}`, and `{5,3,3,5}`. All three compact 120-cell honeycombs surpass `{3,4,3,4}` in single-shell isotropy (`t = 11`, `O(a¹⁰)` vs `t = 5`, `O(a⁴)`) and eliminate the `4 p²` cusp ceiling on qLDPC distance (`{5,3,3,4}` also reaches bulk shell growth `λ = 112.76`), at the cost of `120` ports per cell and zero flat three-dimensional Euclidean horospheres.
2. Dropping both exponential shell growth and flat 3D cusps in 4D admits **five** substrates (`D₄` alongside the four hyperbolic honeycombs above). Flat `D₄` matches `{3,4,3,4}` on local `O(a⁴)` isotropy and `24`-port symmetry while providing exact global Fourier momentum bands, yet its amenable `O(D³)` boundary traps entropy inside any closed finite patch.
3. Dropping dimension `d = 4` and exponential growth highlights eight-dimensional `E₈`. Its `240`-root Gosset shell achieves spherical 7-design `O(a⁶)` isotropy over `ℤ[1/2]`, outperforming `D₄` in flat-space isotropy while remaining amenable and eight-dimensional.

## Formal Proofs and Negative-Control Verification

Four public headline theorems are proved in `code/proof/Vibe/HyperbolicSystoleAndSubstrates.lean` (while the static lookup-table selection check and naked-rational Euler/Steinberg check are demoted to private helpers):

1. `thm_hss_so5_order_cusp_count_and_alpha_one_fifth` proves exact `|SO(5, 𝔽_p)|`, `|Ω(5, 𝔽_p)|`, cusp identity `8 p³ c(p) = 24 N(p)`, the universal sandwich `640 p¹⁰ ≤ 729 N(p) < 729 p¹⁰`, fifth-power `α_cusp = 1/5` bounds, strict `k_floor / n > 1 / 24`, and exact values for `p = 3..19`.
2. `thm_hss_cusped_ceiling_vs_compact_polynom_scaling_bridge` proves the real-analytic `1/5` cusp bracket, rules out any cusped polynomial exponent `α > 1/5`, proves logarithmic injectivity escape `(1/5) ln N − C₀ < 2 ln p − C₀`, and proves that cusp-free `α > 1/5` families beat the `N^{7/5}` cusped `k d²` ceiling.
3. `thm_hss_d4_spherical_5design_vs_z4_and_dd_uniqueness` proves exact `D₄` Venkov rank-4 equality (`1152`), `D₄` rank-6 breaking (`3456 > 2880`, excess `1/64`), `ℤ⁴` rank-4 breaking (`16 > 8`, defect `2`), and universal `D_d` uniqueness at `d = 4`.
4. `thm_hss_e8_spherical_7design_and_600cell_isotropy_benchmarks` certifies exact `2 E₈` moments against the two representative integer and half-integer reference roots, fixed-axis `x₀` moments of all `120` vertices of the `600-cell` over `ℤ[√5]` through `k = 10` (rank-12 excess `1 / 4096`), and full pairwise Venkov rank-4 excesses for `A₄*` (`5 / 64`) and `A₃*` (`8 / 135`). Full pairwise Venkov sums across all `240²` `E₈` pairs and all `120²` `600-cell` pairs are certified by `test/verify/hyperbolic-systole-and-substrates.ts`.

Running `test/verify/hyperbolic-systole-and-substrates.ts` passes all seven gates (`HS-1` to `HS-7`) across all twenty-five substrates in under `0.3` seconds and `130` MB RSS, killing all six per-equation negative-control mutants (`HS-M1` through `HS-M6`) with zero survivors.
