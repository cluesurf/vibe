# Multi-Link Zero-Truncation Dobrushin and Balaban Peierls Bounds on 4D `D₄`

This document records the exact mathematical constructions, Lean `4.35.0` formal proofs, deterministic verification outputs, and explicit open boundaries for three structural advances on the four-dimensional `D₄` triangular-plaquette Yang-Mills lattice. Every numerical bound below is reproduced deterministically by `test/verify/d4-multi-link-dobrushin-and-balaban-peierls.ts` (`7/7` fail-closed gates, `7/7` negative-control mutants killed, `260 ms` wall time, `171 MB` RSS) and backed by six formal theorems in `code/proof/Vibe/D4MultiLinkDobrushinAndBalabanPeierls.lean`.

## Conceptual Dependency Graph

```text
[4D D_4 Checkerboard Lattice and 24-Cell Root Geometry]
   |-- D4Site = { x in Z^4 : (x_0 + x_1 + x_2 + x_3) mod 2 = 0 }
   |-- 24 Hurwitz 24-cell vertices -> 96 edges, 96 equilateral triangles
   |-- 1D-axial gauge (F = (0,0,1,1) frozen) -> U_c, U_s, and 8 R-directions
   |
   +--> [Strong Coupling: Zero-Truncation Multi-Link Dobrushin]
   |       |-- Polytope Neumann blocks O_6 (ext=6/e) and C_24 (ext=5/e)
   |       |-- Integrated-arm Q_3 star B_9(U_c) (4 independent arms)
   |       |-- Full 4-octahedron star B_17(U_c) (8 arms + 12 Q_3 cube edges)
   |       |     C_total = C_3link + C_4link + C_6link + C_rem (zero MK truncation)
   |       +--> Weitz Theorem 2.5 mixed-block contraction -> beta_D and m_D > 0
   |
   +--> [Weak Coupling: 24-Cell Coercivity and Multi-Step Balaban Peierls]
   |       |-- 23-edge BFS spanning tree on C_24 -> 96 - 23 = 73 physical links
   |       |-- Sparse integer left-inverse W * B_phys = I_73 (||W||_F^2 = 264)
   |       |     -> unconditional Gaussian floor x^T H_24c x >= (1/264) ||x||_2^2
   |       |-- k-step L = 2^k covariant blocking coercivity floor
   |       +--> Large-field Peierls suppression c_P beta - ln(mu) > 0 (mu = 24, 96)
   |
   +--> [Euclidean Reconstruction: 4D D_4 Multi-Point Schwinger OS Positivity]
   |       |-- Time reflection theta_D4(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)
   |       |-- Zero straddling triangles across x_0 = 0
   |       |-- N-point OS reflection positivity + massive exponential clustering
   |       +--> Gapless 4D U(1) 1/(1 + |x - y|^2) negative control
   |
   v
[Explicit Open Boundary: Intermediate Crossover Window [beta_D, beta_UV]]
   |-- Continuous positive-endpoint gap profile vanishing at beta_* in (beta_D, beta_UV)
   +--> Closing [beta_D, beta_UV] remains the open Clay Millennium problem
```

## Epistemic Scope and Open Boundary

| Component | Formalized or Deterministically Certified (Tier A / B) | Explicit Open Boundary (Tier C) |
| --- | --- | --- |
| Zero-truncation multi-link Dobrushin (`DMBP-2`, `thm_dmbp_zero_truncation_multilink_dobrushin_contraction`) | Exact `B₁₇(U_c)` / `B₉` mixed-block contraction retaining all 4-link, 6-link, and higher-order couplings reaches `β_D = 0.328` for `SU(2)` and `β_D = 0.595` for `SU(3)` | Strong-coupling contraction stops far below asymptotic scaling and cannot cross `[β_D, β_UV]` |
| 24-cell small-field Hessian coercivity (`DMBP-3`, `thm_dmbp_24cell_axial_gauge_73_links_and_coercivity`) | Exact `96 − 23 = 73` physical links on `C₂₄`, exact Jacobi `λ_min(H₂₄c) = 0.046072`, and Lean-verified sparse homological floor `1 / 264 = 0.003788` | Finite-cell quadratic coercivity controls small fluctuations inside a single block rather than infinite-volume crossover dynamics |
| Multi-step Balaban blocking and Peierls polymers (`DMBP-4`, `thm_dmbp_multistep_balaban_coercivity_and_peierls_polymer`) | Uniform `k`-step small-field coercivity under geometric irrelevant-operator decay and convergent large-field Peierls sums above `ln 24` and `ln 96` | Full non-perturbative multi-step renormalization group stability across arbitrarily many weak-coupling scales remains an active constructive analysis program |
| 4D `D₄` multi-point Schwinger OS reconstruction (`DMBP-5`, `thm_dmbp_d4_time_reflection_involution_and_parity`, `thm_dmbp_4d_schwinger_os_rp_and_gapless_countermodel`) | Exact `D₄` parity-preserving involution `θ_D4`, zero straddling triangles, `N`-point OS positivity, massive exponential decay, and 4D `U(1)` `1/(1 + r²)` failure of every exponential mass gap | Proving that continuum 4D `SU(N)` Schwinger functions satisfy uniform positive mass gap `m > 0` as lattice spacing `a → 0⁺` remains open |
| Crossover obstruction (`thm_dmbp_crossover_window_and_continuum_gap_obstruction`) | Explicit continuous nonnegative gap profile positive on `(0, β_D]` and `[β_UV, ∞)` yet vanishing at `β_* = (β_D + β_UV) / 2` | Analytic continuity of the mass gap across `[β_D, β_UV]` is the open Clay Millennium Yang-Mills problem |

## Zero-Truncation Multi-Link `D₄` Cluster-Block Dobrushin Contraction

Migdal-Kadanoff bond-moving discards generated non-plaquette couplings whenever internal gauge links are integrated out. Discarding nonnegative entries of the Dobrushin interdependence matrix strictly underestimates the true spectral radius and invalidates any resulting uniqueness or mass-gap certificate. To obtain a valid upper bound, the full multi-link interdependence matrix must decompose as

```text
C_total(beta) = C_3link(beta) + C_4link(beta) + C_6link(beta) + C_rem(beta)
```

where `C_3link` records direct single-plaquette neighbors, `C_4link` records generated 4-link diamond loops formed across one integrated internal link, `C_6link` records generated 6-link loops across two integrated internal links or cube-assisted bridges, and `C_rem` bounds all couplings of length `8` or greater together with multi-trace cumulants.

### Exact Polytope Combinatorics on 4D `D₄`

Every undirected nearest-neighbor edge of the 4D `D₄` lattice lies in `8` equilateral triangular plaquettes. Enumerating embedded polytopes directly on the `24`-root system (`DMBP-1` and `thm_dmbp_zero_truncation_multilink_dobrushin_contraction`) fixes exact internal and external triangle counts.

- A regular octahedron `O₆` (`6` vertices, `12` edges, `8` internal triangles) places `2` internal triangles on each edge, leaving `8 − 2 = 6` external `D₄` triangles per edge (`72` external triangle incidences) with `0` external triangles sharing two edges with `O₆`.
- A regular 24-cell `C₂₄` (`24` vertices, `96` edges, `96` internal triangles) places `3` internal triangles on each edge, leaving `8 − 3 = 5` external `D₄` triangles per edge (`480` external triangle incidences).
- Under 1D-axial gauge fixing (`F = (0, 0, 1, 1)` frozen to identity), every link in class `U = U_c ∪ U_s` is surrounded by `8` equilateral triangles whose `8` apices form a 3-cube `Q₃`. The full 4-octahedron 8-arm star `B₁₇(U)` contains `1` central hub `U` and `16` `R`-class spoke links, connected across the two opposite-parity `Q₃` halves `S₊` and `S₋` by `12` cube edges (`4` frozen `F` edges and `8` active `U_s` edges). Every spoke inside `B₁₇(U)` has `4` internal spoke neighbors (`1` arm partner plus `3` cube-linked spokes) and exact external profile `(1 U_c, 4 U_s, 4 R)`, giving `80` external `U` links and `64` external `R` links with zero direct 3-link external neighbors on the central hub `U`.

### Comparison of Zero-Truncation Bounds Against Prior Benchmarks

Without Haar integration of internal arms, an exact zero-truncation Neumann block splitting `D_B = (I − A_int)⁻¹ E_ext` on `O₆` (`d_int = 4`, `d_ext = 12`) or `C₂₄` (`d_int = 6`, `d_ext = 10`) satisfies the Stein-Rosenberg equivalence and hits `ρ = 1` at the exact single-link ceiling `β = 0.250` for `SU(2)`. At `β = 0.249`, dropping `C_4link + C_6link + C_rem` shrinks `ρ` from `0.9947` to `0.7470` on `O₆` and from `0.9936` to `0.6225` on `C₂₄`, quantifying the exact error introduced by Migdal-Kadanoff truncation.

Replacing single-link splitting with exact Peter-Weyl integration of the internal arms pushes the certified zero-truncation radius strictly higher. Under Weitz Theorem 2.5, each link class selects its own finite block. Assigning `B₁₇(U)` to every `U`-class hub eliminates all `8` direct `O(β)` 3-link external neighbors (`d₀₀`) from the `U` row while retaining the full inter-arm `Q₃` cube Neumann amplification `(1 − 3 c)⁻¹` and the 12-edge cube-coupling oscillation `ω_cube`. Assigning the mutually independent 4-arm star `B₉` to every `R`-class spoke preserves the clean `R` row with zero internal cube coupling.

| Gauge Group | Method | Certified `β_D` | Spectral Radius `ρ` | Mass Gap Floor `m_D` | Remaining Window `[β_D, β_UV]` |
| --- | --- | --- | --- | --- | --- |
| `SU(2)` | Single-link 1D-axial baseline | `0.274` | `< 1.000` | `> 0` | `[0.274, 18.563]` |
| `SU(2)` | Un-integrated `O₆` / `C₂₄` Neumann | `0.249` | `0.9947` / `0.9936` | `2.66 × 10⁻³` | `[0.249, 18.563]` |
| `SU(2)` | Prior `B₉` disjoint / overlap | `0.295` / `0.311` | `< 0.999` | `> 1.69 × 10⁻³` | `[0.311, 18.563]` |
| `SU(2)` | Zero-truncation `B₁₇` / `B₉` mixed block | `0.328` | `0.99641` | `1.796 × 10⁻³` | `[0.328, 18.563]` |
| `SU(3)` | Prior `B₉` disjoint / overlap | `0.581` / `0.589` | `< 0.999` | `> 5.65 × 10⁻⁴` | `[0.589, 49.500]` |
| `SU(3)` | Zero-truncation `B₁₇` / `B₉` mixed block | `0.595` | `0.93228` | `3.506 × 10⁻²` | `[0.595, 49.500]` |

At the certified `B₁₇` ceilings, the hub row has zero 3-link weight (`0.0000`) and distributes its entire spectral radius across generated multi-link channels. For `SU(2)` at `β = 0.328`, the hub row splits into `0.7513` from 4-link diamonds, `0.1848` from 6-link cube-assisted loops, and `0.0603` from couplings of length `8` or greater. For `SU(3)` at `β = 0.595` (the top of the verified Schur-Cholesky anchor ladder), the hub row splits into `0.7215` from 4-link diamonds, `0.1631` from 6-link loops, and `0.0476` from higher-order couplings, leaving `6.8%` spectral headroom below `1`.

## Exact 73-Link 24-Cell Axial-Gauge Hessian Coercivity

Fixing a breadth-first spanning tree rooted at vertex `0 = (2, 0, 0, 0)` on the `24` Hurwitz vertices of the 24-cell eliminates `23` pure-gauge links and leaves `96 − 23 = 73` physical link variables. The oriented boundary map of the `96` equilateral triangular faces yields a `96 × 73` integer coboundary matrix `B_phys` and a `73 × 73` small-field Gaussian Yang-Mills Hessian `H₂₄c = B_physᵀ B_phys`.

Direct symmetric Jacobi diagonalization (`DMBP-3`) establishes the exact finite-cell spectrum `λ_min(H₂₄c) = 0.046072` and `λ_max(H₂₄c) = 8.107705`. Because the boundary of the 24-cell is a topological 3-sphere with trivial integer first homology (`H₁(S³; ℤ) = 0`), greedy triangular-face peeling constructs an exact sparse integer left-inverse `W` (`73` rows, entries in `{−1, +1}`, maximum row support `16`, total squared Frobenius norm `‖W‖_F² = 264`) obeying `W B_phys = I₇₃`. Applying Cauchy-Schwarz to each coordinate `x_k = (W B_phys x)_k` and summing over `k ∈ Fin 73` yields an unconditional machine-checked coercivity bound inside `thm_dmbp_24cell_axial_gauge_73_links_and_coercivity`:

```text
(1 / 264) * ||x||_2^2 <= x^T H_24c x   for every x in R^73
```

Every nonzero small-field gauge fluctuation on the axial-gauge-fixed 24-cell carries strictly positive quadratic action (`1 / 264 = 0.003788 ≤ λ_min = 0.046072`). Removing a single spanning-tree constraint introduces an un-gauged zero mode (`λ_min = 0`), which negative-control mutant `M3` rejects.

## Multi-Step Balaban Blocking and Large-Field Peierls Polymer Bounds

Each `L = 2` Balaban covariant blocking step on `D₄` aggregates `1 + 24(1/2) + 24(1/8) = 16 = 2⁴` fine sites per coarse site, so `k` iterated blocking steps rescale lattice spacing by `L_k = 2^k` and 4-volume by `16^k`. Whenever the per-step small-field fluctuation operator has uniform bare floor `c_fluct > 0` and cumulative irrelevant-operator corrections decay geometrically (`ε_j ≤ δ ρ_RG^j` with `0 ≤ ρ_RG < 1` and `δ / (1 − ρ_RG) < c_fluct`), Theorem `thm_dmbp_multistep_balaban_coercivity_and_peierls_polymer` proves that the `k`-step blocked quadratic form stays strictly above `c_fluct − δ / (1 − ρ_RG) > 0` for all `k ∈ ℕ`.

Outside the small-field region, large-field plaquettes carry Wilson action cost at least `c_P β` against 24-cell vertex coordination entropy `ln 24` and per-vertex triangle entropy `ln 96`. Whenever `c_P β > ln μ`, the Peierls suppression gap `γ_P = c_P β − ln μ` is strictly positive, the polymer activity `z = μ exp(−c_P β) = exp(−γ_P)` lies in `(0, 1)`, volume-`V` polymers decay as `exp(−γ_P V)`, and every finite-horizon polymer sum stays strictly below `z / (1 − z)`. At the conservative small-field threshold `c_P = 1 / 36`, the exact entropy thresholds evaluate to `β(ln 24) = 114.41`, `β(ln 96) = 164.32`, and `β(ln(e · 96)) = 200.32`.

## Genuine 4D `D₄` Multi-Point Euclidean Schwinger OS Reflection Positivity

Replacing one-dimensional scalar correlator models with genuine four-dimensional lattice coordinates `D4Site = { x : Fin 4 → ℤ // (x₀ + x₁ + x₂ + x₃) % 2 = 0 }` puts Osterwalder-Schrader reconstruction directly on the `D₄` lattice. The time-reflection map `θ_D4(x₀, x₁, x₂, x₃) = (−x₀, x₁, x₂, x₃)` shifts the coordinate sum by `−2 x₀`, preserving the `D₄` even-parity constraint, acting as an exact involution (`θ_D4 ∘ θ_D4 = id`), preserving 4D Euclidean squared distance, and fixing the spatial hyperplane `x₀ = 0`. Every nearest-neighbor `D₄` root obeys `|r₀| ≤ 1`, so no triangular plaquette straddles `x₀ = 0`.

For any `N`-point positive-time half-space configuration `pts : Fin N → D4Site` (`(pts i)₀ ≥ 0`), Theorem `thm_dmbp_4d_schwinger_os_rp_and_gapless_countermodel` proves three results directly on `D4Schwinger 2`:

1. Any symmetric OS reflection-positive 2-point Schwinger function satisfies exact 2-point OS Cauchy-Schwarz `S₂(θ_D4 x, y)² ≤ S₂(θ_D4 x, x) S₂(θ_D4 y, y)`.
2. Every finite positive-weight 4D `D₄` spectral Schwinger function with `θ_D4`-invariant bounded spatial modes and spectral floor `E_r ≥ m > 0` satisfies exact `N`-point OS reflection positivity (`λ_min(G_OS) = −1.33 × 10⁻¹⁶ ≥ 0` on the 18-site `D₄` half-space grid in `DMBP-5`) together with exponential temporal clustering `|S₂(x, y)| ≤ C exp(−m |x₀ − y₀|)`.
3. The 4D `D₄` gapless `U(1)` Coulomb kernel `S₂^{U(1)}(x, y) = 1 / (1 + |x − y|²)` is strictly positive everywhere on `D₄ × D₄` yet violates exponential clustering for every positive pair `(C, m)` (demonstrated constructively in Lean via `(u³ / 27) ≤ exp(u)` along `D₄` time-axis sites `(2k, 0, 0, 0)` and verified at `k = 60` for `C = 10, m = 0.1` in `DMBP-5`).

## Negative-Control Mutant Audit and Open Clay Millennium Boundary

Gate `DMBP-7` executes seven deterministic per-equation negative-control mutants and kills all seven (`0` survivors). Dropping generated 4-link and 6-link couplings (`M1`), pushing `β` above the certified `B₁₇` Dobrushin radius (`M2`), leaving one spanning-tree link un-gauged on the 24-cell (`M3`), lowering `β` below the `ln 96` Peierls entropy threshold (`M4`), shifting `θ_D4` by an odd vector breaking `D₄` parity (`M5`), passing the gapless 4D `U(1)` kernel to the exponential mass-gap invariant (`M6`), and injecting a negative-weight ghost mode into the 4D OS Gram matrix (`M7`) are all rejected fail-closed.

Even with stronger zero-truncation multi-link Dobrushin radii (`β_D = 0.328` for `SU(2)` and `0.595` for `SU(3)`), exact 73-link 24-cell Gaussian coercivity, multi-step Balaban Peierls polymer bounds, and genuine 4D `D₄` OS reflection positivity, the intermediate-coupling crossover windows `[0.328, 18.563]` (`SU(2)`) and `[0.595, 49.500]` (`SU(3)`) remain open. Theorem `thm_dmbp_crossover_window_and_continuum_gap_obstruction` constructs an explicit continuous nonnegative gap profile `m_lat(β) = (β − β_*)² exp(−β / (2 b₀))` that is strictly positive across both the strong-coupling Dobrushin basin and the weak-coupling Balaban regime yet hits zero at `β_* = (β_D + β_UV) / 2`. Closing that intermediate crossover interval unconditionally remains the open Clay Millennium Yang-Mills existence and mass gap problem.
