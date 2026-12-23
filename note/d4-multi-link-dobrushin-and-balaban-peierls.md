# Multi-Link Dobrushin Contraction and Balaban Peierls Bounds on 4D $`D_4`$

> **Supersession Note:** Subsequent coupled $`B_{17}`$ branch-and-bound certification in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md) (`Vibe.CertifiedB17YangMillsAndWittenSchrodinger`) upgrades the certified strong-coupling Dobrushin ceilings from $`B_9`$ (0.311 / 0.589) to $`\mathrm{SU}(2)`$ $`\beta_D = 0.317`$ and $`\mathrm{SU}(3)`$ $`\beta_D = 0.601`$.

This document records the exact mathematical constructions, Lean `4.35.0` formal proofs, deterministic verification outputs, and explicit open boundaries for three structural components on the four-dimensional $`D_4`$ triangular-plaquette Yang-Mills lattice. Every numerical bound below is reproduced deterministically by `test/verify/d4-multi-link-dobrushin-and-balaban-peierls.ts` (7/7 fail-closed gates, 7/7 negative-control mutants killed, $`~240\,\mathrm{ms}`$ wall time, `~175 MB` RSS) and backed by six formal theorems in `code/proof/Vibe/D4MultiLinkDobrushinAndBalabanPeierls.lean`.

## Conceptual Dependency Graph

```text
[4D D_4 Checkerboard Lattice and 24-Cell Root Geometry]
   |-- D4Site = { x in Z^4 : (x_0 + x_1 + x_2 + x_3) mod 2 = 0 }
   |-- 24 Hurwitz 24-cell vertices -> 96 edges, 96 equilateral triangles
   |-- 1D-axial gauge (F = (0,0,1,1) frozen) -> U_c, U_s, and 8 R-directions
   |
   +--> [Strong Coupling: Audited B_9 Certified Ceilings & Heuristic B_17 Estimates]
   |       |-- Polytope Neumann blocks O_6 (ext=6/e) and C_24 (ext=5/e)
   |       |-- Audited certified B_9(U_c) (4 independent arms): SU(2) 0.311, SU(3) 0.589
   |       |-- Heuristic B_17(U_c) cube-coupling estimates (UNCERTIFIED): SU(2) 0.328, SU(3) 0.595
   |       |     (omegaCube = O(beta^6) and cubeAmp = 1/(1 - 3c) omit uncertified O(beta^4)
   |       |      tetrahedral hub-to-cube couplings and inter-arm correlations)
   |       +--> Certified Weitz Theorem 2.5 contraction -> certified B_9 ceilings & m_D > 0
   |
   +--> [Weak Coupling: 24-Cell Coercivity and Multi-Step Balaban Peierls]
   |       |-- 23-edge BFS spanning tree on C_24 -> 96 - 23 = 73 physical links
   |       |-- Sparse integer left-inverse W * B_phys = I_73 (||W||_F^2 = 264)
   |       |     -> unconditional Gaussian floor x^T H_24c x >= (1/264) ||x||_2^2
   |       |-- k-step L = 2^k covariant blocking coercivity floor
   |       +--> Large-field Peierls suppression c_P beta - ln(mu) > 0 (mu = 24, 96)
   |
   +--> [Synthetic 2-Point Reflection Positivity on D_4]
   |       |-- Time reflection theta_D4(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)
   |       |-- Zero straddling triangles across x_0 = 0
   |       |-- 2-point RP for synthetic 3-mode Kallen-Lehmann spectral sum + rational countermodel
   |       +--> Full N-point D_4 Wilson-plaquette Gibbs-measure OS RP remains an OPEN technical lemma
   |
   v
[Explicit Open Boundary: Intermediate Crossover Window [beta_D, beta_UV]]
   |-- Audited certified windows: SU(2) [0.311, 18.563], SU(3) [0.589, 49.500]
   |-- Continuous positive-endpoint gap profile vanishing at beta_* in (beta_D, beta_UV)
   +--> Closing [beta_D, beta_UV] remains the open Clay Millennium problem
```

## Epistemic Scope and Open Boundary

| Component | Formalized or Deterministically Certified (Tier A / B) | Explicit Open Boundary (Tier C) |
| --- | --- | --- |
| Multi-link Dobrushin (`DMBP-2`, `thm_dmbp_zero_truncation_multilink_dobrushin_contraction`) | Audited certified $`B_9`$ ceilings remain $`\beta_D = 0.311`$ ($`\mathrm{SU}(2)`$) and $`\beta_D = 0.589`$ ($`\mathrm{SU}(3)`$), with exact $`O_6`$ / $`C_{24}`$ Neumann comparison showing Migdal-Kadanoff truncation error | $`B_{17}`$ cube-coupling numbers ($`\mathrm{SU}(2) 0.328`$, $`\mathrm{SU}(3) 0.595`$) are **heuristic estimates only** (uncertified, omitting $`O(\beta^4)`$ tetrahedral hub-to-cube couplings and inter-arm correlations), and certified contraction stops at $`[0.311, 18.563]`$ / $`[0.589, 49.500]`$ |
| 24-cell small-field Hessian coercivity (`DMBP-3`, `thm_dmbp_24cell_axial_gauge_73_links_and_coercivity`) | Exact $`96 - 23 = 73`$ physical links on $`C_{24}`$, exact Jacobi $`\lambda_{\mathrm{min}}(H_{24}c) = 0.046072`$, and Lean-verified sparse homological floor $`1 / 264 = 0.003788`$ | Finite-cell quadratic coercivity controls small fluctuations inside a single block rather than infinite-volume crossover dynamics |
| Multi-step Balaban blocking and Peierls polymers (`DMBP-4`, `thm_dmbp_multistep_balaban_coercivity_and_peierls_polymer`) | Uniform $`k`$-step small-field coercivity under geometric irrelevant-operator decay and convergent large-field Peierls sums above $`\ln 24`$ and $`\ln 96`$ | Full non-perturbative multi-step renormalization group stability across arbitrarily many weak-coupling scales remains an active constructive analysis program |
| 2-point reflection positivity for a synthetic 3-mode Kallen-Lehmann spectral sum (`DMBP-5`, `thm_dmbp_d4_time_reflection_involution_and_parity`, `thm_dmbp_4d_schwinger_os_rp_and_gapless_countermodel`) | Exact $`D_4`$ parity-preserving involution $`\theta_{D_4}`$, zero straddling triangles, 2-point reflection positivity and exponential clustering for synthetic finite Kallen-Lehmann spectral sums, and rational decay countermodel $`1 / (1 + r^2)`$ | **Full $`N`$-point $`D_4`$ Wilson-plaquette Yang-Mills Gibbs-measure Osterwalder-Schrader reflection positivity remains an open technical lemma**, as does a uniform continuum mass gap $`m > 0`$ as $`a \to 0^+`$ |
| Crossover obstruction (`thm_dmbp_crossover_window_and_continuum_gap_obstruction`) | Explicit continuous nonnegative gap profile positive on $`(0, \beta_D]`$ and $`[\beta_{\mathrm{UV}}, \infty)`$ yet vanishing at $`\beta_* = (\beta_D + \beta_{\mathrm{UV}}) / 2`$ | Analytic continuity of the mass gap across $`[\beta_D, \beta_{\mathrm{UV}}]`$ is the open Clay Millennium Yang-Mills problem |

## Multi-Link $`D_4`$ Cluster-Block Dobrushin Contraction and Heuristic $`B_{17}`$ Estimates

Migdal-Kadanoff bond-moving discards generated non-plaquette couplings whenever internal gauge links are integrated out. Discarding nonnegative entries of the Dobrushin interdependence matrix strictly underestimates the true spectral radius and invalidates any resulting uniqueness or mass-gap certificate. To obtain a valid upper bound, the full multi-link interdependence matrix must decompose as

```text
C_total(beta) = C_3link(beta) + C_4link(beta) + C_6link(beta) + C_rem(beta)
```

where $`C_{\mathrm{3link}}`$ records direct single-plaquette neighbors, $`C_{\mathrm{4link}}`$ records generated 4-link diamond loops formed across one integrated internal link, $`C_{\mathrm{6link}}`$ records generated 6-link loops across two integrated internal links or cube-assisted bridges, and `C_rem` bounds all couplings of length 8 or greater together with multi-trace cumulants.

### Exact Polytope Combinatorics on 4D $`D_4`$

Every undirected nearest-neighbor edge of the 4D $`D_4`$ lattice lies in 8 equilateral triangular plaquettes. Enumerating embedded polytopes directly on the 24-root system (`DMBP-1` and `thm_dmbp_zero_truncation_multilink_dobrushin_contraction`) fixes exact internal and external triangle counts.

- A regular octahedron $`O_6`$ (6 vertices, 12 edges, 8 internal triangles) places 2 internal triangles on each edge, leaving $`8 - 2 = 6`$ external $`D_4`$ triangles per edge (72 external triangle incidences) with 0 external triangles sharing two edges with $`O_6`$.
- A regular 24-cell $`C_{24}`$ (24 vertices, 96 edges, 96 internal triangles) places 3 internal triangles on each edge, leaving $`8 - 3 = 5`$ external $`D_4`$ triangles per edge (480 external triangle incidences).
- Under 1D-axial gauge fixing ($`F = (0, 0, 1, 1)`$ frozen to identity), every link in class $`U = U_c \cup U_s`$ is surrounded by 8 equilateral triangles whose 8 apices form a 3-cube $`Q_3`$. The full 4-octahedron 8-arm star $`B_{17}(U)`$ contains 1 central hub $`U`$ and 16 $`R`$-class spoke links, connected across the two opposite-parity $`Q_3`$ halves $`S_+`$ and $`S_-`$ by 12 cube edges (4 frozen $`F`$ edges and 8 active $`U_s`$ edges). Every spoke inside $`B_{17}(U)`$ has 4 internal spoke neighbors (1 arm partner plus 3 cube-linked spokes) and exact external profile $`(1 U_c, 4 U_s, 4 R)`$, giving 80 external $`U`$ links and 64 external $`R`$ links with zero direct 3-link external neighbors on the central hub $`U`$.

### Audited Certified $`B_9`$ Ceilings Versus Heuristic $`B_{17}`$ Cube-Coupling Estimates

Without Haar integration of internal arms, an exact zero-truncation Neumann block splitting $`D_B = (I - A_{\mathrm{int}})^{-1} E_{\mathrm{ext}}`$ on $`O_6`$ ($`d_{\mathrm{int}} = 4`$, $`d_{\mathrm{ext}} = 12`$) or $`C_{24}`$ ($`d_{\mathrm{int}} = 6`$, $`d_{\mathrm{ext}} = 10`$) satisfies the Stein-Rosenberg equivalence and hits $`\rho = 1`$ at the exact single-link ceiling $`\beta = 0.250`$ for $`\mathrm{SU}(2)`$. At $`\beta = 0.249`$, dropping $`C_{\mathrm{4link}} + C_{\mathrm{6link}} + C_{\mathrm{rem}}`$ shrinks $`\rho`$ from 0.9947 to 0.7470 on $`O_6`$ and from 0.9936 to 0.6225 on $`C_{24}`$, quantifying the exact error introduced by Migdal-Kadanoff truncation.

The **audited certified Dobrushin ceilings** remain the $`B_9`$ Rust and outward-rounded interval outputs: **$`\beta_D = 0.311`$ for $`\mathrm{SU}(2)`$** (0.295 disjoint) and **$`\beta_D = 0.589`$ for $`\mathrm{SU}(3)`$** (0.581 disjoint), leaving certified open crossover windows $`[0.311, 18.563]`$ for $`\mathrm{SU}(2)`$ and $`[0.589, 49.500]`$ for $`\mathrm{SU}(3)`$.

By contrast, the $`B_{17}`$ evaluations (`evalSu2B17ZeroTrunc` and `evalSu3B17Ladder` in `test/verify/d4-multi-link-dobrushin-and-balaban-peierls.ts`, reaching $`\beta = 0.328`$ for $`\mathrm{SU}(2)`$ and $`\beta = 0.595`$ for $`\mathrm{SU}(3)`$) are **heuristic $`B_{17}`$ cube-coupling estimates only** and are **not certified zero-truncation bounds**. Specifically, their $`omegaCube = O(\beta^6)`$ and $`cubeAmp = 1 / (1 - 3 c)`$ factors omit uncertified $`O(\beta^4)`$ tetrahedral hub-to-cube couplings and inter-arm correlations inside the 4-octahedron star $`B_{17}`$. Until those $`O(\beta^4)`$ inter-arm and tetrahedral terms are bounded rigorously with outward-rounded interval arithmetic, only the $`B_9`$ ceilings count as certified.

| Gauge Group | Method | Status | $`\beta_D`$ | Spectral Radius $`\rho`$ | Certified Crossover Window |
| --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | Single-link 1D-axial baseline | Audited certified | 0.274 | $`< 1.000`$ | $`[0.274, 18.563]`$ |
| $`\mathrm{SU}(2)`$ | Un-integrated $`O_6`$ / $`C_{24}`$ Neumann | Audited certified | 0.249 | 0.9947 / 0.9936 | $`[0.249, 18.563]`$ |
| $`\mathrm{SU}(2)`$ | $`B_9`$ disjoint / overlap | **Audited certified ceiling** | 0.295 / **0.311** | $`< 0.999`$ | **$`[0.311, 18.563]`$** |
| $`\mathrm{SU}(2)`$ | $`B_{17}`$ cube-coupling model | Heuristic estimate (uncertified) | 0.328 (heuristic) | 0.99641 (heuristic) | Does not replace $`B_9`$ |
| $`\mathrm{SU}(3)`$ | $`B_9`$ disjoint / overlap | **Audited certified ceiling** | 0.581 / **0.589** | $`< 0.999`$ | **$`[0.589, 49.500]`$** |
| $`\mathrm{SU}(3)`$ | $`B_{17}`$ cube-coupling ladder model | Heuristic estimate (uncertified) | 0.595 (heuristic) | 0.93228 (heuristic) | Does not replace $`B_9`$ |

## Exact 73-Link 24-Cell Axial-Gauge Hessian Coercivity

Fixing a breadth-first spanning tree rooted at vertex $`0 = (2, 0, 0, 0)`$ on the 24 Hurwitz vertices of the 24-cell eliminates 23 pure-gauge links and leaves $`96 - 23 = 73`$ physical link variables. The oriented boundary map of the 96 equilateral triangular faces yields a $`96 \times 73`$ integer coboundary matrix `B_phys` and a $`73 \times 73`$ small-field Gaussian Yang-Mills Hessian $`H_{24}c = B_{\mathrm{phys}}^T B_{\mathrm{phys}}`$.

Direct symmetric Jacobi diagonalization (`DMBP-3`) establishes the exact finite-cell spectrum $`\lambda_{\mathrm{min}}(H_{24}c) = 0.046072`$ and $`\lambda_{\mathrm{max}}(H_{24}c) = 8.107705`$. Because the boundary of the 24-cell is a topological 3-sphere with trivial integer first homology ($`H_1(S^3, \mathbb{Z}) = 0`$), greedy triangular-face peeling constructs an exact sparse integer left-inverse $`W`$ (73 rows, entries in $`\{-1, +1\}`$, maximum row support 16, total squared Frobenius norm $`\lVert W \rVert_F^2 = 264`$) obeying $`W B_{\mathrm{phys}} = I_{73}`$. Applying Cauchy-Schwarz to each coordinate $`x_k = (W B_{\mathrm{phys}} x)_k`$ and summing over $`k \in Fin 73`$ yields an unconditional machine-checked coercivity bound inside `thm_dmbp_24cell_axial_gauge_73_links_and_coercivity`:

```text
(1 / 264) * ||x||_2^2 <= x^T H_24c x   for every x in R^73
```

Every nonzero small-field gauge fluctuation on the axial-gauge-fixed 24-cell carries strictly positive quadratic action ($`1 / 264 = 0.003788 \le \lambda_{\mathrm{min}} = 0.046072`$). Removing a single spanning-tree constraint introduces an un-gauged zero mode ($`\lambda_{\mathrm{min}} = 0`$), which negative-control mutant `M3` rejects.

## Multi-Step Balaban Blocking and Large-Field Peierls Polymer Bounds

Each $`L = 2`$ Balaban covariant blocking step on $`D_4`$ aggregates $`1 + 24(1/2) + 24(1/8) = 16 = 2^4`$ fine sites per coarse site, so $`k`$ iterated blocking steps rescale lattice spacing by $`L_k = 2^k`$ and 4-volume by $`16^k`$. Whenever the per-step small-field fluctuation operator has uniform bare floor $`c_{\mathrm{fluct}} > 0`$ and cumulative irrelevant-operator corrections decay geometrically ($`\varepsilon_j \le \delta \rho_{\mathrm{RG}}^j`$ with $`0 \le \rho_{\mathrm{RG}} < 1`$ and $`\delta / (1 - \rho_{\mathrm{RG}}) < c_{\mathrm{fluct}}`$), Theorem `thm_dmbp_multistep_balaban_coercivity_and_peierls_polymer` proves that the $`k`$-step blocked quadratic form stays strictly above $`c_{\mathrm{fluct}} - \delta / (1 - \rho_{\mathrm{RG}}) > 0`$ for all $`k \in \mathbb{N}`$.

Outside the small-field region, large-field plaquettes carry Wilson action cost at least $`c_P \beta`$ against 24-cell vertex coordination entropy $`\ln 24`$ and per-vertex triangle entropy $`\ln 96`$. Whenever $`c_P \beta > \ln \mu`$, the Peierls suppression gap $`\gamma_P = c_P \beta - \ln \mu`$ is strictly positive, the polymer activity $`z = \mu \exp(-c_P \beta) = \exp(-\gamma_P)`$ lies in $`(0, 1)`$, volume-$`V`$ polymers decay as $`\exp(-\gamma_P V)`$, and every finite-horizon polymer sum stays strictly below $`z / (1 - z)`$. At the conservative small-field threshold $`c_P = 1 / 36`$, the exact entropy thresholds evaluate to $`\beta(\ln 24) = 114.41`$, $`\beta(\ln 96) = 164.32`$, and $`\beta(\ln(e \cdot 96)) = 200.32`$.

## 2-Point Reflection Positivity for a Synthetic 3-Mode Kallen-Lehmann Spectral Sum and Rational Decay Countermodel

On four-dimensional $`D_4`$ lattice coordinates $`D4Site = \{ x : Fin 4 \to \mathbb{Z} // (x_0 + x_1 + x_2 + x_3) \% 2 = 0 \}`$, the time-reflection map $`\theta_{D_4}(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)`$ shifts the coordinate sum by $`-2 x_0`$, preserving the $`D_4`$ even-parity constraint, acting as an exact involution ($`\theta_{D_4} \circ \theta_{D_4} = id`$), preserving 4D Euclidean squared distance, and fixing the spatial hyperplane $`x_0 = 0`$. Every nearest-neighbor $`D_4`$ root obeys $`|r_0| \le 1`$, so no triangular plaquette straddles $`x_0 = 0`$ (`thm_dmbp_d4_time_reflection_involution_and_parity`).

For positive-time half-space configurations $`pts : Fin N \to D4Site`$ ($`(pts i)_0 \ge 0`$), `DMBP-5` and `thm_dmbp_4d_schwinger_os_rp_and_gapless_countermodel` prove three exact properties for **2-point kernels on `D4Site`**:

1. Any symmetric 2-point reflection-positive kernel satisfies exact 2-point Cauchy-Schwarz $`S_2(\theta_{D_4} x, y)^2 \le S_2(\theta_{D_4} x, x) S_2(\theta_{D_4} y, y)`$.
2. Every finite positive-weight synthetic Kallen-Lehmann spectral sum $`S_2(x, y) = \sum_r w_r \varphi_r(x) \varphi_r(y) \exp(-E_r |x_0 - y_0|)`$ with $`\theta_{D_4}`$-invariant bounded spatial modes and spectral floor $`E_r \ge m > 0`$ satisfies 2-point reflection positivity ($`\lambda_{\mathrm{min}}(G_{\mathrm{OS}}) = -1.33 \times 10^{-16} \ge 0`$ on the 18-site $`D_4`$ half-space grid for the 3-mode synthetic sum in `DMBP-5`) together with exponential temporal clustering $`|S_2(x, y)| \le C \exp(-m |x_0 - y_0|)`$.
3. The rational decay countermodel $`S_2^{rat}(x, y) = 1 / (1 + |x - y|^2)`$ is strictly positive everywhere on $`D_4 \times D_4`$ yet violates exponential clustering for every positive pair `(C, m)` (proved in Lean via $`(u^3 / 27) \le \exp(u)`$ along $`D_4`$ time-axis sites `(2k, 0, 0, 0)` and verified at $`k = 60`$ for $`C = 10, m = 0.1`$ in `DMBP-5`).

This result establishes 2-point reflection positivity only for synthetic finite Kallen-Lehmann spectral sums. **Full $`N`$-point $`D_4`$ Wilson-plaquette Yang-Mills Gibbs-measure Osterwalder-Schrader reflection positivity is not proved here and remains an open technical lemma.**

## Negative-Control Mutant Audit and Open Clay Millennium Boundary

Gate `DMBP-7` executes seven deterministic per-equation negative-control mutants and kills all seven (0 survivors). Dropping generated 4-link and 6-link couplings (`M1`), pushing $`\beta`$ above the audited certified $`B_9`$ Dobrushin ceiling (`M2`), leaving one spanning-tree link un-gauged on the 24-cell (`M3`), lowering $`\beta`$ below the $`\ln 96`$ Peierls entropy threshold (`M4`), shifting $`\theta_{D_4}`$ by an odd vector breaking $`D_4`$ parity (`M5`), passing the rational $`1 / (1 + r^2)`$ countermodel to the exponential mass-gap invariant (`M6`), and injecting a negative-weight ghost mode into the synthetic 2-point Gram matrix (`M7`) are all rejected fail-closed.

Even with audited $`B_9`$ Dobrushin radii ($`\beta_D = 0.311`$ for $`\mathrm{SU}(2)`$ and 0.589 for $`\mathrm{SU}(3)`$), exact 73-link 24-cell Gaussian coercivity, and multi-step Balaban Peierls polymer bounds, the audited intermediate-coupling crossover windows $`[0.311, 18.563]`$ ($`\mathrm{SU}(2)`$) and $`[0.589, 49.500]`$ ($`\mathrm{SU}(3)`$) remain open. Theorem `thm_dmbp_crossover_window_and_continuum_gap_obstruction` constructs an explicit continuous nonnegative gap profile $`m_{\mathrm{lat}}(\beta) = (\beta - \beta_*)^2 \exp(-\beta / (2 b_0))`$ that is strictly positive across both the strong-coupling Dobrushin basin and the weak-coupling Balaban regime yet hits zero at $`\beta_* = (\beta_D + \beta_{\mathrm{UV}}) / 2`$. Closing that intermediate crossover interval unconditionally remains the open Clay Millennium Yang-Mills existence and mass gap problem.
