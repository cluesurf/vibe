# Self-Dual 24-Cell Tomboulis Center-Vortex Percolation on 4D `D₄`

This note documents the exact mathematics, Lean `4.35.0` formal proofs, zero-dependency Rust Monte Carlo and cohomology engine, independent TypeScript mirror, live `10/10` mutant verification suite, and explicit Tier C boundaries for Tomboulis center-vortex decomposition and twisted-boundary vortex free-energy analysis on the self-dual 4D `D₄` lattice.

## Conceptual Dependency Graph

```text
[1. Exact 4D D_4 Self-Duality and L = 4 Cellular Cohomology]
   |-- Explicit orthogonal involution Q = (1 / sqrt 2) M in SO(4) (Q^T Q = I_4, Q^2 = I_4, det M = 4)
   |-- Exact bijection (1 / sqrt 2) Q(24 D_4 roots) = 24 minimal D_4* vectors (8 axial + 16 spinor)
   |-- Complete L = 4 D_4 16-cell honeycomb T^4(D_4, 4): V=128, E=1536, F=4096, T=3072, C_4=384, chi=0
   |-- Exact Z_2 coboundary nilpotency: d^1 o d^0 = 0 (0 violations) and d^2 o d^1 = 0 (0 violations)
   +-- Explicit non-coboundary Tomboulis twist cocycle eta = omega_0 cup omega_1:
         |supp(eta)| = 64 triangles, d^2 eta = 0 mod 2, <eta, Sigma_{a,b}> = 1 mod 2
   |
   v
[2. Exact SU(2) -> SO(3) x Z_2 Decomposition and D_4 vs Z^4 Chessboard Comparison]
   |-- Exact plaquette-sign flip covariance and tetrahedral Z_2 monopole invariance (0 violations)
   |-- Unconditional hyperplane reflection positivity on even L = 2 m: 0 < Z_- <= Z_+, F_vortex >= 0
   |-- Exact D_4 vs Z^4 geometry at matched continuum coupling g_0^2 (beta_{D4} = beta_{Z4} / 2):
         minimal Z_2 vortex cage action ratio 2/3, cage volume density ratio 3/2,
         unit-4-cube sharing ratio 1/2 (2 vs 4), 1-loop equipartition 33/64 vs 3/4
   |
   v
[3. Live Thermalized L = 4 D_4 SU(2) Monte Carlo and Higgs-Broken Control]
   |-- Kennedy-Pendleton heat-bath + over-relaxation across beta in {0.30, 0.50, 0.80, 1.20, 1.60, 2.00, 2.50, 3.50}
   |-- Hot-start vs cold-start thermalization parity (max 1.20 sigma) and Madras-Sokal tau_int in [0.50, 0.68]
   |-- Direct Maximal Center Gauge (MCG): 0 Bianchi violations across 1,400 configurations (4,300,800 tetrahedra)
   |-- Confining phase (beta <= 1.20): 100% 4-axis vortex percolation, 88.3% to 99.8% center dominance, Z_-/Z_+ ~ O(1)
   +-- Higgs-broken control at beta = 1.20 (kappa_H = 1.50): F_vortex = 40.463 +/- 0.205, Z_-/Z_+ = 2.68e-18
   |
   v
[4. Candid Tier C RG Flow Boundary and Constructive Countermodel]
   +-- Single-scale Tomboulis RP positivity and percolation at scale k = 0 do not imply Delta > 0 as beta -> infinity
       without an all-scale RG flow theorem controlling the effective vortex coupling across all scales.
```

## Epistemic Scope and Open Boundaries

| Component | Tier A / B Certified Result | Explicit Tier C Open Boundary |
| --- | --- | --- |
| 4D `D₄` self-duality (`thm_dtcv_d4_self_duality_orthogonal_matrix`) | Unconditional Lean `4.35.0` proof that `Q = (1/√2) M ∈ SO(4)` satisfies `Q^T Q = I₄`, `Q² = I₄`, `det M = 4`, and maps all `24` `D₄` roots bijectively onto the `24` minimal `D₄*` vectors (`8` axial + `16` spinor) with exact Gram scaling `1/2` | Purely geometric and algebraic foundation independent of non-Abelian dynamics |
| `ℤ₂` cellular cohomology and Bianchi identity (`thm_dtcv_z2_center_vortex_gauge_invariance_and_bianchi`) | Exact proofs of `d¹ ∘ d⁰ = 0`, `d² ∘ d¹ = 0`, `d²(ω₀ ∪ ω₁) = 0`, non-coboundary pairing criterion, and `SU(2) → SO(3) × ℤ₂` flip covariance, verified with `0` violations across all `128` sites, `1,536` links, `4,096` triangles, and `3,072` tetrahedra of `T⁴(D₄, 4)` | Exact finite-torus topology does not by itself prove infinite-volume vortex condensation at weak bare coupling |
| Reflection-positivity vortex free energy (`thm_dtcv_tomboulis_rp_vortex_free_energy_positivity`) | Unconditional proof of `0 < Z_− ≤ Z_+`, `F_vortex = −ln(Z_− / Z_+) ≥ 0`, exact Jensen upper bound `F_vortex ≤ 2 β S_max`, and weighted Cauchy-Schwarz chessboard decoupling | Establishes exact positivity and finite-step bounds without closing multi-step RG flow |
| `D₄` vs `ℤ⁴` Tomboulis chessboard constants and live `L = 4` MC (`thm_dtcv_d4_vs_z4_vortex_chessboard_sufficiency_bound`) | Exact minimal vortex cage action ratio `2/3 < 1` at matched `g₀²`, cage density ratio `3/2 > 1`, unit-4-cube sharing ratio `1/2 < 1`, 1-loop equipartition `33/64 < 3/4`, and live `L = 4` `D₄` confining percolation (`percolation = 1.000`, `ρ_MCG = 0.2795` at `β = 1.20`) versus `80×` Higgs-broken suppression (`F_vortex = 40.463`, `Z_−/Z_+ = 2.68 × 10⁻¹⁸`) | Finite-volume `L = 4` numerical evidence undergoes a finite-size crossover above `β = 1.20` and does not constitute an analytic `a → 0+` continuum limit |
| Single-scale vs all-scale RG boundary (`thm_dtcv_tier_c_vortex_rg_flow_independence`) | Constructive Lean countermodel exhibiting confining (`Δ = 1`) and deconfined Coulomb (`Δ = 0`) RG trajectories with identical scale-0 Tomboulis observables | Proving all-scale RG flow of the effective center-vortex coupling from `β → ∞` to strong coupling and establishing the Clay 4D Yang-Mills mass gap (`Δ > 0`) remain Tier C open |

## Exact 4D `D₄` Self-Duality and `L = 4` Cellular Complex

The 4D `D₄` lattice consists of integer points `x ∈ ℤ⁴` with even coordinate sum, and its dual lattice is `D₄* = ℤ⁴ ∪ (ℤ⁴ + (1/2, 1/2, 1/2, 1/2))`. Under the explicit symmetric orthogonal involution

```text
Q = (1 / sqrt 2) M,    M = [[1, 1, 0, 0], [1, -1, 0, 0], [0, 0, 1, 1], [0, 0, 1, -1]]
```

we have `Q^T Q = I₄`, `Q² = I₄`, and `det M = 4` (`det Q = +1`, so `Q ∈ SO(4)`). The rescaled map `(1 / √2) Q = (1 / 2) M` maps the `24` roots of `D₄` (`‖r‖² = 2`) bijectively onto the `24` minimal vectors of `D₄*` (`‖v‖² = 1`): exactly `8` axial unit vectors `±e_μ` and `16` half-integer spinor vectors `(±1/2, ±1/2, ±1/2, ±1/2)`, with integer pairing `v · s ∈ ℤ` for all `D₄` roots and exact Gram-matrix scaling `v_i · v_j = (1 / 2) (r_i · r_j)`.

On the periodic even-parity torus `T⁴(D₄, 4)`, the Delaunay 16-cell honeycomb `{3, 3, 4, 3}` has `V = 128` sites, `E = 1,536` links (`12` per site), `F = 4,096` triangular plaquettes (`32` per site, `8` per link), `T = 3,072` regular tetrahedra (`24` per site, `3` per triangle, `4` faces per tetrahedron), and `C₄ = 384` 16-cells (`3` per site), giving exact Euler characteristic `χ(T⁴) = 128 − 1536 + 4096 − 3072 + 384 = 0`. Every primal triangle dualizes to a triangular 2-cell in the Voronoi 24-cell honeycomb `{3, 4, 3, 3}`, every primal link dualizes to an octahedral 3-cell (a minimal closed 8-triangle center-vortex cage), and every primal site dualizes to a Voronoi 24-cell.

Exhaustive basis checks on `T⁴(D₄, 4)` confirm `0` violations of `d¹ ∘ d⁰ = 0 (mod 2)` across all `128` site basis cochains and `0` violations of `d² ∘ d¹ = 0 (mod 2)` across all `1,536` link basis cochains. The explicit Alexander-Whitney cup product `η = ω₀ ∪ ω₁` of the periodic boundary-wrapping `1`-cocycles `ω₀, ω₁ ∈ Z¹(T⁴; ℤ₂)` is supported on `|supp(η)| = 64` triangles, satisfies `d² η = 0 (mod 2)` on all `3,072` tetrahedra (`0` violations), and pairs to `⟨η, Σ_{a,b}⟩ = 1 (mod 2)` on the embedded `32`-triangle closed 2-cycle `Σ_{a,b}` spanned by `a = (1, 1, 0, 0)` and `b = (1, 0, 1, 0)` (`0` boundary edge violations), proving `η ∉ im(d¹)` and `[η] ≠ 0 ∈ H²(T⁴; ℤ₂)`.

## Exact `D₄` vs `ℤ⁴` Tomboulis Chessboard Comparison

Tree-level matching of the Wilson action to the continuum Yang-Mills functional `(1 / (4 g₀²)) ∫ F²` yields `β_{ℤ⁴} = 4 / g₀²` on hypercubic `ℤ⁴` and `β_{D₄} = 2 / g₀²` on 4D `D₄` (`β_{D₄} = β_{ℤ⁴} / 2`). Every `D₄` triangle has one constant coordinate and three unit-spanning coordinates, placing it inside exactly `2` unit 4-cubes (versus `4` unit 4-cubes per `ℤ⁴` square) and partitioning the `4,096` triangles into `16` reflection-orbit classes of size `L⁴ = 256` each.

| Quantity | Hypercubic `ℤ⁴` | Self-Dual 4D `D₄` | Exact Ratio `D₄ / ℤ⁴` |
| --- | :---: | :---: | :---: |
| Links per site | `4` | `12` | `3` |
| Plaquettes per site | `6` | `32` | `16/3` |
| Edges per plaquette | `4` | `3` | `3/4` |
| Plaquettes per link (minimal dual vortex cage) | `6` (dual 3-cube) | `8` (dual octahedron) | `4/3` |
| Unit 4-cubes sharing one plaquette | `4` | `2` | `1/2` |
| Reflection-orbit classes under `x_μ ∈ ℤ` | `6` | `16` | `8/3` |
| Tree-level continuum coupling `β(g₀²)` | `4 / g₀²` | `2 / g₀²` | `1/2` |
| Minimal single-link `ℤ₂` vortex cage action `2 k_p β` at fixed `g₀²` | `48 / g₀²` | `32 / g₀²` | `2/3` |
| Minimal vortex cages per unit physical 4-volume | `4` | `6` | `3/2` |
| One-loop equipartition plaquette coefficient `c₁` | `3/4 = 0.75` | `33/64 = 0.515625` | `11/16` |

Because the minimal closed `ℤ₂` center-vortex cage action on `D₄` (`16 β_{D₄} = 32 / g₀²`) is strictly `2/3` of the minimal cubic cage action on `ℤ⁴` (`12 β_{ℤ⁴} = 48 / g₀²`) at every matched continuum coupling `g₀²`, minimal center-vortex cages carry an exponential Boltzmann enhancement `exp(+8 β_{D₄})` on `D₄` relative to `ℤ⁴` (from `11.0×` at `β_{D₄} = 0.30` to `1.48 × 10⁴` at `β_{D₄} = 1.20` and `1.45 × 10¹²` at `β_{D₄} = 3.50`), alongside a `3/2×` higher volume density of minimal cages and a `2×` tighter unit-4-cube chessboard sharing factor.

## Live Thermalized `L = 4` `D₄` `SU(2)` Monte Carlo Results

All `10` ensembles (`8` pure Yang-Mills couplings `β ∈ [0.30, 3.50]` plus `2` unitary-gauge fundamental Higgs controls at `β = 1.20`, `κ_H ∈ {0.80, 1.50}`) were run with exact Kennedy-Pendleton heat-bath plus microcanonical over-relaxation (`100` thermalization sweeps, `140` measurements spaced by `4` updates, hot-start vs cold-start parity, Madras-Sokal `τ_int`, Direct Maximal Center Gauge fixing, and `24`-stage exact midpoint-reweighting for `F_vortex = −ln(Z_− / Z_+)`). Maximum hot-vs-cold discrepancy is `1.20 σ`, and total MCG Bianchi violations are `0` across all `1,400` measured configurations (`4,300,800` tetrahedra).

| Ensemble | `β` | `κ_H` | `⟨P⟩` | Hot-Cold `σ` | `ρ_MCG` | Largest Cluster | Percolation | `eff_decay_12` Ratio | `F_vortex` | `Z_− / Z_+` |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `ym_b030` | `0.30` | `0.00` | `0.0766 ± 0.0005` | `0.32` | `0.4659 ± 0.0005` | `1.0000` | `1.000` | `n/a` | `−0.078 ± 0.044` | `1.081 ± 0.047` |
| `ym_b050` | `0.50` | `0.00` | `0.1295 ± 0.0006` | `0.59` | `0.4416 ± 0.0008` | `0.9999` | `1.000` | `n/a` | `0.004 ± 0.071` | `0.996 ± 0.071` |
| `ym_b080` | `0.80` | `0.00` | `0.2222 ± 0.0005` | `1.20` | `0.3974 ± 0.0008` | `0.9999` | `1.000` | `0.998` | `−0.046 ± 0.126` | `1.047 ± 0.132` |
| `ym_b120` | `1.20` | `0.00` | `0.4026 ± 0.0009` | `0.08` | `0.2795 ± 0.0017` | `0.9952` | `1.000` | `0.883` | `0.497 ± 0.197` | `0.608 ± 0.120` |
| `ym_b160` | `1.60` | `0.00` | `0.6303 ± 0.0005` | `1.08` | `0.0311 ± 0.0020` | `0.3821` | `0.029` | `0.104` | `2.562 ± 0.302` | `0.077 ± 0.023` |
| `ym_b200` | `2.00` | `0.00` | `0.7172 ± 0.0004` | `0.91` | `0.0061 ± 0.0013` | `0.4681` | `0.000` | `0.032` | `3.239 ± 0.647` | `0.039 ± 0.025` |
| `ym_b250` | `2.50` | `0.00` | `0.7794 ± 0.0004` | `0.42` | `0.0035 ± 0.0011` | `0.2400` | `0.000` | `0.034` | `4.430 ± 0.729` | `0.012 ± 0.009` |
| `ym_b350` | `3.50` | `0.00` | `0.8462 ± 0.0002` | `1.17` | `0.0005 ± 0.0005` | `0.0114` | `0.000` | `0.011` | `2.859 ± 0.722` | `0.057 ± 0.041` |
| `higgs_b120_k080` | `1.20` | `0.80` | `0.5395 ± 0.0009` | `0.22` | `0.0314 ± 0.0008` | `0.1982` | `0.000` | `0.065` | `20.246 ± 0.238` | `1.61 × 10⁻⁹` |
| `higgs_b120_k150` | `1.20` | `1.50` | `0.5957 ± 0.0004` | `1.11` | `0.0074 ± 0.0004` | `0.3814` | `0.000` | `0.019` | `40.463 ± 0.205` | `2.68 × 10⁻¹⁸` |

Three physical signatures stand out cleanly from the live data:

1. **Confining vortex percolation (`β ≤ 1.20`):** Center vortices percolate through all four torus directions on `100%` of measured configurations (`largest_cluster_fraction ≥ 0.995`), `F_vortex` remains near zero (`Z_− / Z_+` near unity, within `0.1–1.8 σ` of `F = 0` for `β ≤ 0.80` and `0.497 ± 0.197` at `β = 1.20`), and center-projected Wilson loops account for `99.8%` (`β = 0.80`) and `88.3%` (`β = 1.20`) of the full `SU(2)` `1 × 2` loop decay.
2. **Finite-volume `L = 4` crossover and flat 't Hooft twist (`β ≥ 1.60`):** Above `β = 1.20`, the physical correlation length exceeds `L = 4`, so `ρ_MCG` drops `9×` (`0.2795 → 0.0311`), torus percolation collapses (`1.000 → 0.029 → 0.000`), and `F_vortex` rises to `2.56–4.43`. At deep weak coupling (`β = 3.50`), `F_vortex` remains `O(1)` (`2.859 ± 0.722`) rather than scaling as `O(β)` because pure `SU(2)` admits a zero-action flat `SO(3)` 't Hooft twisted vacuum (`[i σ₁, i σ₂] = −I`).
3. **Higgs-broken control (`β = 1.20, κ_H = 0.80, 1.50`):** Explicitly breaking the `ℤ₂` center symmetry at the exact same confining gauge coupling `β = 1.20` lifts the flat twisted vacuum, destroys vortex percolation (`1.000 → 0.000`), drives the center-projected Creutz ratio `χ_proj(2, 2)` to zero (`−0.00004 ± 0.00013`), and pushes `F_vortex` from `0.497 ± 0.197` up to `40.463 ± 0.205` (`Z_− / Z_+ = 2.68 × 10⁻¹⁸`), an `81×` jump in vortex free energy.

## Candid Tier C Boundary

Exact reflection positivity on `D₄` proves `0 < Z_−(β) ≤ Z_+(β)` and `F_vortex(β) ≥ 0` unconditionally for every `β ≥ 0` and even `L`, and self-duality gives `D₄` a strictly smaller minimal `ℤ₂` vortex cage action (`2/3×`), higher cage volume density (`3/2×`), and tighter chessboard sharing (`1/2×`) than `ℤ⁴`. However, `thm_dtcv_tier_c_vortex_rg_flow_independence` proves constructively that finite-step single-scale vortex positivity and percolation at bare scale `k = 0` are logically compatible with both a confining trajectory (`F_vortex(k) → 0`, `Δ = 1`) and a deconfined Coulomb trajectory (`F_vortex(k) → ∞`, `Δ = 0`). Closing `Δ > 0` in the `β → ∞` continuum limit requires an all-scale non-Abelian renormalization-group flow theorem showing that the effective vortex coupling remains inside the percolating basin across infinitely many blocking steps.
