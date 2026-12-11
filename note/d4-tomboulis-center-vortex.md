# Self-Dual 24-Cell Tomboulis Center-Vortex Percolation on 4D `D₄`

This note documents the exact mathematics, Lean `4.35.0` formal proofs, deterministic pure-Rust Monte Carlo and cohomology engine (`vibe-core`, `nalgebra`, `rayon`, `serde_json`), independent TypeScript mirror, live `11/11` mutant verification suite, and explicit Tier C boundaries for Tomboulis center-vortex decomposition and twisted-boundary vortex free-energy analysis on the self-dual 4D `D₄` lattice.

## Conceptual Dependency Graph

```text
[1. Exact 4D D_4 Self-Duality and L = 4 Cellular Cohomology]
   |-- Explicit orthogonal involution Q = (1 / sqrt 2) M in SO(4) (Q^T Q = I_4, Q^2 = I_4, full 4x4 det M = 4)
   |-- Exact bijection (1 / sqrt 2) Q(24 D_4 roots) = 24 minimal D_4* vectors (8 axial + 16 spinor)
   |-- Complete L = 4 D_4 16-cell honeycomb T^4(D_4, 4): V=128, E=1536, F=4096, T=3072, C_4=384, chi=0
   |-- Pure x_mu in Z reflection orbits (generator BFS): 32 orbits of size 128 on D_4 (vs 24 on Z^4)
   |-- Reflection + D_4 translation orbits (generator BFS): 4 orbits of size 1,024 on D_4 (vs 6 on Z^4)
   |-- Distinct 60-degree hexagonal 2-plane classes: 16 W(F_4)-balanced planes on D_4
   |-- Exact Z_2 coboundary nilpotency: d^1 o d^0 = 0 (0 violations) and d^2 o d^1 = 0 (0 violations)
   +-- Explicit non-coboundary Tomboulis twist cocycle eta = omega_0 cup omega_1:
         |supp(eta)| = 64 triangles, d^2 eta = 0 mod 2, <eta, Sigma_{a,b}> = 1 mod 2
   |
   v
[2. Exact SU(2) -> SO(3) x Z_2 Decomposition and D_4 vs Z^4 Chessboard Comparison]
   |-- Exact plaquette-sign flip covariance and tetrahedral Z_2 monopole invariance (0 violations)
   |-- Abstract spectral RP positivity (0 < Z_- <= Z_+, F_vortex >= 0), finite-ensemble Jensen bound for exp,
   |     and weighted Cauchy-Schwarz chessboard decoupling (Haar-measure transfer matrix construction is analytical)
   +-- Exact D_4 vs Z^4 geometry at matched tree-level g_0^2 (beta_{D4} = beta_{Z4} / 2) in embedding cube [0,1]^4:
         minimal Z_2 vortex cage action ratio 2/3, embedding-cube cage density ratio 3/2,
         unit-4-cube sharing ratio 1/2 (2 vs 4), 1-loop equipartition 33/64 vs 3/4
   |
   v
[3. Live Thermalized L = 4 D_4 SU(2) Monte Carlo and Higgs-Broken Control]
   |-- Kennedy-Pendleton heat-bath + over-relaxation across beta in {0.30, 0.50, 0.80, 1.20, 1.60, 2.00, 2.50, 3.50}
   |-- Hot-start vs cold-start thermalization parity (max 1.20 sigma) and Madras-Sokal tau_int in [0.50, 0.68]
   |-- Direct Maximal Center Gauge (MCG): 0 Bianchi violations across 1,400 configurations (4,300,800 tetrahedra)
   |-- 16 W(F_4)-balanced 60-degree planes: beta = 1.20 yields chi_22_full = 1.048, chi_22_proj = 0.814 (77.7%)
   |-- 64-stage clustered midpoint reweighting: min_stage_ess_frac >= 0.916 and |F - F_TI| <= 0.011 across all 10 runs
   +-- Higgs-broken control at beta = 1.20 (kappa_H = 1.50): F_vortex = 39.869 +/- 0.143, Z_-/Z_+ = 4.84e-18
   |
   v
[4. Candid Tier C RG Flow Boundary and Constructive Countermodel]
   +-- Single-scale Tomboulis RP positivity and percolation at scale k = 0 do not imply Delta > 0 as beta -> infinity
       without an all-scale RG flow theorem controlling the effective vortex coupling across all scales.
```

## Epistemic Scope and Open Boundaries

| Component | Tier A / B Certified Result | Explicit Tier C Open Boundary |
| --- | --- | --- |
| 4D `D₄` self-duality (`thm_dtcv_d4_self_duality_orthogonal_matrix`) | Unconditional Lean `4.35.0` proof that `Q = (1/√2) M ∈ SO(4)` satisfies `Q^T Q = I₄`, `Q² = I₄`, full `4 × 4` cofactor determinant `det M = 4`, and maps all `24` `D₄` roots bijectively onto the `24` minimal `D₄*` vectors (`8` axial + `16` spinor) with exact Gram scaling `1/2` | Purely geometric and algebraic foundation independent of non-Abelian dynamics |
| `ℤ₂` cellular cohomology and Bianchi identity (`thm_dtcv_z2_center_vortex_gauge_invariance_and_bianchi`) | Exact proofs of `d¹ ∘ d⁰ = 0`, `d² ∘ d¹ = 0`, `d²(ω₀ ∪ ω₁) = 0`, non-coboundary pairing criterion, and `SU(2) → SO(3) × ℤ₂` flip covariance, verified with `0` violations across all `128` sites, `1,536` links, `4,096` triangles, and `3,072` tetrahedra of `T⁴(D₄, 4)` | Exact finite-torus topology does not by itself prove infinite-volume vortex condensation at weak bare coupling |
| Reflection-positivity vortex free energy and Jensen bound (`thm_dtcv_tomboulis_rp_vortex_free_energy_positivity`) | Formalizes abstract finite-dimensional spectral RP positivity `0 < Z_− ≤ Z_+`, `F_vortex = −ln(Z_− / Z_+) ≥ 0`, genuine finite-ensemble Jensen bound for `Real.exp` (`F_vortex ≤ 2 β ⟨S_Σ⟩_+ ≤ 2 β S_max` via `Real.add_one_le_exp`), and weighted Cauchy-Schwarz chessboard decoupling | The continuous Haar-measure construction of self-adjoint transfer matrices `T₀, T₂` on `L²(SU(2)^E)` is analytical outside Lean, and single-step RP does not close multi-step RG flow |
| `D₄` vs `ℤ⁴` geometric constants and live `L = 4` MC (`thm_dtcv_d4_vs_z4_vortex_chessboard_sufficiency_bound`) | Exact minimal vortex cage action ratio `2/3 < 1` at matched tree-level `g₀²`, minimal cage density ratio `3/2 > 1` per unit embedding 4-cube `[0, 1]⁴` (`D₄ ⊂ ℤ⁴`), unit-4-cube sharing ratio `1/2 < 1`, 1-loop equipartition `33/64 < 3/4`, and synced live `L = 4` confining percolation (`percolation = 1.000`, `ρ_MCG = 0.2795`, `χ_22` center dominance `77.7%` at `β = 1.20`), `min_ess ≥ 0.916`, and Higgs-broken suppression (`F_vortex = 39.869`, `Z_−/Z_+ = 4.84 × 10⁻¹⁸`) | Finite-volume `L = 4` numerical evidence undergoes a finite-size crossover above `β = 1.20`, physical 4-volume ratios depend on `Λ_{D₄} / Λ_{ℤ⁴}`, and numerical runs do not constitute an analytic `a → 0+` continuum limit |
| Single-scale vs all-scale RG boundary (`thm_dtcv_tier_c_vortex_rg_flow_independence`) | Constructive Lean countermodel exhibiting confining (`Δ = 1`) and deconfined Coulomb (`Δ = 0`) RG trajectories with identical scale-0 Tomboulis observables | Proving all-scale RG flow of the effective center-vortex coupling from `β → ∞` to strong coupling and establishing the Clay 4D Yang-Mills mass gap (`Δ > 0`) remain Tier C open |

## Exact 4D `D₄` Self-Duality and `L = 4` Cellular Complex

The 4D `D₄` lattice consists of integer points `x ∈ ℤ⁴` with even coordinate sum, and its dual lattice is `D₄* = ℤ⁴ ∪ (ℤ⁴ + (1/2, 1/2, 1/2, 1/2))`. Under the explicit symmetric orthogonal involution

```text
Q = (1 / sqrt 2) M,    M = [[1, 1, 0, 0], [1, -1, 0, 0], [0, 0, 1, 1], [0, 0, 1, -1]]
```

we have `Q^T Q = I₄`, `Q² = I₄`, and full `4 × 4` cofactor determinant `det M = 4` (`det Q = +1`, so `Q ∈ SO(4)`). The rescaled map `(1 / √2) Q = (1 / 2) M` maps the `24` roots of `D₄` (`‖r‖² = 2`) bijectively onto the `24` minimal vectors of `D₄*` (`‖v‖² = 1`): exactly `8` axial unit vectors `±e_μ` and `16` half-integer spinor vectors `(±1/2, ±1/2, ±1/2, ±1/2)`, with integer pairing `v · s ∈ ℤ` for all `D₄` roots and exact Gram-matrix scaling `v_i · v_j = (1 / 2) (r_i · r_j)`.

On the periodic even-parity torus `T⁴(D₄, 4)`, the Delaunay 16-cell honeycomb `{3, 3, 4, 3}` has `V = 128` sites, `E = 1,536` links (`12` per site), `F = 4,096` triangular plaquettes (`32` per site, `8` per link), `T = 3,072` regular tetrahedra (`24` per site, `3` per triangle, `4` faces per tetrahedron), and `C₄ = 384` 16-cells (`3` per site), giving exact Euler characteristic `χ(T⁴) = 128 − 1536 + 4096 − 3072 + 384 = 0`. Every primal triangle dualizes to a triangular 2-cell in the Voronoi 24-cell honeycomb `{3, 4, 3, 3}`, every primal link dualizes to an octahedral 3-cell (a minimal closed 8-triangle center-vortex cage), and every primal site dualizes to a Voronoi 24-cell.

Exhaustive basis checks on `T⁴(D₄, 4)` confirm `0` violations of `d¹ ∘ d⁰ = 0 (mod 2)` across all `128` site basis cochains and `0` violations of `d² ∘ d¹ = 0 (mod 2)` across all `1,536` link basis cochains. The explicit Alexander-Whitney cup product `η = ω₀ ∪ ω₁` of the periodic boundary-wrapping `1`-cocycles `ω₀, ω₁ ∈ Z¹(T⁴, ℤ₂)` is supported on `|supp(η)| = 64` triangles, satisfies `d² η = 0 (mod 2)` on all `3,072` tetrahedra (`0` violations), and pairs to `⟨η, Σ_{a,b}⟩ = 1 (mod 2)` on the embedded `32`-triangle closed 2-cycle `Σ_{a,b}` spanned by `a = (1, 1, 0, 0)` and `b = (1, 0, 1, 0)` (`0` boundary edge violations), proving `η ∉ im(d¹)` and `[η] ≠ 0 ∈ H²(T⁴, ℤ₂)`.

## Exact `D₄` vs `ℤ⁴` Tomboulis Chessboard Comparison

Tree-level matching of the Wilson action to the continuum Yang-Mills functional `(1 / (4 g₀²)) ∫ F²` yields `β_{ℤ⁴} = 4 / g₀²` on hypercubic `ℤ⁴` and `β_{D₄} = 2 / g₀²` on 4D `D₄` (`β_{D₄} = β_{ℤ⁴} / 2`). Every `D₄` triangle has one constant coordinate and three unit-spanning coordinates, placing it inside exactly `2` unit 4-cubes (versus `4` unit 4-cubes per `ℤ⁴` square).

Under pure integer hyperplane reflections `x_μ ↦ 2n − x_μ` (`n ∈ ℤ`), every coordinate parity `x_μ (mod 2)` is preserved identically: direct generator-action BFS on `T⁴(D₄, 4)` confirms that the `4,096` triangles partition into **`32` pure `x_μ ∈ ℤ` reflection orbits** of uniform size `L⁴ / 2 = 128` each (indexed by constant axis `4`, constant-coordinate parity `2`, and tetrahedral face `4`), while on `ℤ⁴` the `6 L⁴` squares partition into **`24` pure `x_μ ∈ ℤ` reflection orbits** of size `L⁴ / 4 = 64` each (`6` planes times `2 × 2` transverse parities). Including all `12` positive `D₄` root translations (whose mod-2 image is the full even-parity subgroup `E₄ ⊂ ℤ₂⁴` of order `8`, acting transitively on all `8` pure orbits sharing a fixed constant axis), generator-action BFS confirms that the `4,096` triangles merge into **`4` exact reflection+`D₄`-translation orbits** of uniform size `4 L⁴ = 1,024` each (one per constant coordinate axis `σ ∈ {0, 1, 2, 3}`, ratio `4 / 6 = 2 / 3` compared to `ℤ⁴`'s `6` orbits of size `L⁴ = 256` under reflections plus `ℤ⁴` translations or half-integer reflections). Separately, the `24` roots of `D₄` span exactly **`16` distinct `60°` hexagonal 2-plane classes**, used to average planar rhombus Wilson loops isotropically under `W(F₄)`.

| Quantity | Hypercubic `ℤ⁴` | Self-Dual 4D `D₄` | Exact Ratio `D₄ / ℤ⁴` |
| --- | :---: | :---: | :---: |
| Links per site | `4` | `12` | `3` |
| Plaquettes per site | `6` | `32` | `16/3` |
| Edges per plaquette | `4` | `3` | `3/4` |
| Plaquettes per link (minimal dual vortex cage) | `6` (dual 3-cube) | `8` (dual octahedron) | `4/3` |
| Unit 4-cubes sharing one plaquette | `4` | `2` | `1/2` |
| Pure `x_μ ∈ ℤ` reflection orbits (generator BFS) | `24` (size `L⁴ / 4 = 64`) | `32` (size `L⁴ / 2 = 128`) | `4/3` |
| Reflection + lattice translation orbits (generator BFS) | `6` (size `L⁴ = 256`) | `4` (size `4 L⁴ = 1,024`) | `2/3` |
| Distinct `60°` hexagonal 2-plane classes (`W(F₄)` Wilson loops) | `n/a` (`6` square planes) | `16` | `8/3` |
| Tree-level continuum coupling `β(g₀²)` | `4 / g₀²` | `2 / g₀²` | `1/2` |
| Minimal single-link `ℤ₂` vortex cage action `2 k_p β` at fixed `g₀²` | `48 / g₀²` | `32 / g₀²` | `2/3` |
| Minimal vortex cages per unit embedding 4-cube `[0, 1]⁴` (`D₄ ⊂ ℤ⁴`) | `4` | `6` | `3/2` |
| One-loop equipartition plaquette coefficient `c₁` | `3/4 = 0.75` | `33/64 = 0.515625` | `11/16` |

Because the minimal closed `ℤ₂` center-vortex cage action on `D₄` (`16 β_{D₄} = 32 / g₀²`) is strictly `2/3` of the minimal cubic cage action on `ℤ⁴` (`12 β_{ℤ⁴} = 48 / g₀²`) at every matched tree-level continuum coupling `g₀²`, minimal center-vortex cages carry an exponential Boltzmann enhancement `exp(+8 β_{D₄})` on `D₄` relative to `ℤ⁴` (from `11.0×` at `β_{D₄} = 0.30` to `1.48 × 10⁴` at `β_{D₄} = 1.20` and `1.45 × 10¹²` at `β_{D₄} = 3.50`), alongside `3/2×` more minimal cages per unit embedding 4-cube `[0, 1]⁴` (noting that true physical 4-volume densities additionally depend on the non-perturbative scale ratio `Λ_{D₄} / Λ_{ℤ⁴}`) and a `2×` tighter unit-4-cube chessboard sharing factor.

## Live Thermalized `L = 4` `D₄` `SU(2)` Monte Carlo Results

All `10` ensembles (`8` pure Yang-Mills couplings `β ∈ [0.30, 3.50]` plus `2` unitary-gauge fundamental Higgs controls at `β = 1.20`, `κ_H ∈ {0.80, 1.50}`) were run with exact Kennedy-Pendleton heat-bath plus microcanonical over-relaxation (`100` thermalization sweeps, `140` measurements spaced by `4` updates, hot-start vs cold-start parity, Madras-Sokal `τ_int`, Direct Maximal Center Gauge fixing, planar Wilson loops averaged over all `16` distinct `W(F₄)`-balanced `60°` hexagonal planes, and `64`-stage clustered exact midpoint-reweighting `λ_k = 0.5 + 0.5 (0.20 u_k + 0.80 u_k³)` for `F_vortex = −ln(Z_− / Z_+)`). Maximum hot-vs-cold discrepancy is `1.20 σ`, total MCG Bianchi violations are `0` across all `1,400` measured configurations (`4,300,800` tetrahedra), minimum stage effective sample size fraction satisfies `min_stage_ess_frac ≥ 0.916` across all `10` ensembles, and midpoint reweighting matches thermodynamic integration within `|F_vortex − F_TI| ≤ 0.011` at every single point.

| Ensemble | `β` | `κ_H` | `⟨P⟩` | Hot-Cold `σ` | `ρ_MCG` | Largest Cluster | Percolation | `F_vortex` | `F_TI` | `min ESS` | `Z_− / Z_+` |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `ym_b030` | `0.30` | `0.00` | `0.0766 ± 0.0005` | `0.32` | `0.4659 ± 0.0005` | `1.0000` | `1.000` | `0.007 ± 0.030` | `0.007` | `0.997` | `0.993 ± 0.029` |
| `ym_b050` | `0.50` | `0.00` | `0.1295 ± 0.0006` | `0.59` | `0.4416 ± 0.0008` | `0.9999` | `1.000` | `−0.011 ± 0.051` | `−0.011` | `0.993` | `1.011 ± 0.051` |
| `ym_b080` | `0.80` | `0.00` | `0.2222 ± 0.0005` | `1.20` | `0.3974 ± 0.0008` | `0.9999` | `1.000` | `0.047 ± 0.082` | `0.048` | `0.981` | `0.954 ± 0.078` |
| `ym_b120` | `1.20` | `0.00` | `0.4026 ± 0.0009` | `0.08` | `0.2795 ± 0.0017` | `0.9952` | `1.000` | `−0.023 ± 0.145` | `−0.026` | `0.959` | `1.024 ± 0.149` |
| `ym_b160` | `1.60` | `0.00` | `0.6303 ± 0.0005` | `1.08` | `0.0311 ± 0.0020` | `0.3821` | `0.029` | `2.392 ± 0.177` | `2.391` | `0.964` | `0.091 ± 0.016` |
| `ym_b200` | `2.00` | `0.00` | `0.7172 ± 0.0004` | `0.91` | `0.0061 ± 0.0013` | `0.4681` | `0.000` | `3.677 ± 0.209` | `3.673` | `0.955` | `0.025 ± 0.005` |
| `ym_b250` | `2.50` | `0.00` | `0.7794 ± 0.0004` | `0.42` | `0.0035 ± 0.0011` | `0.2400` | `0.000` | `4.092 ± 0.264` | `4.084` | `0.959` | `0.017 ± 0.004` |
| `ym_b350` | `3.50` | `0.00` | `0.8462 ± 0.0002` | `1.17` | `0.0005 ± 0.0005` | `0.0114` | `0.000` | `5.643 ± 0.304` | `5.632` | `0.916` | `0.0035 ± 0.0011` |
| `higgs_b120_k080` | `1.20` | `0.80` | `0.5395 ± 0.0009` | `0.22` | `0.0314 ± 0.0008` | `0.1982` | `0.000` | `20.453 ± 0.157` | `20.451` | `0.943` | `1.31 × 10⁻⁹` |
| `higgs_b120_k150` | `1.20` | `1.50` | `0.5957 ± 0.0004` | `1.11` | `0.0074 ± 0.0004` | `0.3814` | `0.000` | `39.869 ± 0.143` | `39.871` | `0.925` | `4.84 × 10⁻¹⁸` |

Three physical signatures stand out cleanly from the live data:

1. **Confining vortex percolation and center dominance (`β ≤ 1.20`):** Center vortices percolate through all four torus directions on `100%` of measured configurations (`largest_cluster_fraction ≥ 0.995`), and `F_vortex` is indistinguishable from zero (`Z_− / Z_+ ≈ 1.00`, with small negative point estimates at `β = 0.50` and `1.20` reflecting expected unbiased Monte Carlo statistical fluctuations within `0.2 σ` of the exact `F_vortex ≥ 0` floor deep in the confining phase). At `β = 1.20`, the `16`-plane perimeter-cancelled `2 × 2` Creutz ratio resolves directly on both full and projected links (`χ_22_full = 1.048 ± 0.347` vs `χ_22_proj = 0.814 ± 0.282`, giving **`77.7%` center-vortex dominance**), while the `1 × 2` rhombus loop-ratio decay `−ln(W(1, 2) / W(1, 1))` (which includes perimeter self-energy alongside area-law decay) shows `97.7%` (`β = 0.80`) and `83.3%` (`β = 1.20`) projected-to-full ratios.
2. **Finite-volume `L = 4` crossover (`β ≥ 1.60`):** Above `β = 1.20`, the physical correlation length exceeds `L = 4`, so `ρ_MCG` drops `9×` (`0.2795 → 0.0311`), torus percolation collapses (`1.000 → 0.029 → 0.000`), and `F_vortex` rises monotonically (`2.392 → 3.677 → 4.092 → 5.643`) with clean `min_stage_ess_frac ≥ 0.916` and `|F_vortex − F_TI| ≤ 0.011` throughout.
3. **Higgs-broken control (`β = 1.20, κ_H = 0.80, 1.50`):** Explicitly breaking the `ℤ₂` center symmetry at the exact same confining gauge coupling `β = 1.20` destroys vortex percolation (`1.000 → 0.000`), drives the center-projected Creutz ratio `χ_proj(2, 2)` to zero (`−0.00005 ± 0.00010`), and lifts `F_vortex` from `−0.023 ± 0.145` (`Z_−/Z_+ ≈ 1`) to `39.869 ± 0.143` (`Z_− / Z_+ = 4.84 × 10⁻¹⁸`, `TI = 39.871`, `min_ess = 0.925`).

## Candid Tier C Boundary

Abstract spectral reflection positivity and finite-ensemble Jensen bounds (`thm_dtcv_tomboulis_rp_vortex_free_energy_positivity`) establish `0 < Z_−(β) ≤ Z_+(β)` and `0 ≤ F_vortex(β) ≤ 2 β ⟨S_Σ⟩_+ ≤ 2 β S_max` (with the continuous Haar-measure construction of self-adjoint transfer matrices `T₀, T₂` on `L²(SU(2)^E)` treated analytically), and self-duality gives `D₄` a strictly smaller minimal `ℤ₂` vortex cage action (`2/3×` at matched tree-level `g₀²`), higher cage density per unit embedding 4-cube `[0, 1]⁴` (`3/2×`), and tighter chessboard sharing (`1/2×`) than `ℤ⁴`. However, `thm_dtcv_tier_c_vortex_rg_flow_independence` proves constructively that finite-step single-scale vortex positivity and percolation at bare scale `k = 0` are logically compatible with both a confining trajectory (`F_vortex(k) → 0`, `Δ = 1`) and a deconfined Coulomb trajectory (`F_vortex(k) → ∞`, `Δ = 0`). Closing `Δ > 0` in the `β → ∞` continuum limit requires an all-scale non-Abelian renormalization-group flow theorem showing that the effective vortex coupling remains inside the percolating basin across infinitely many blocking steps.
