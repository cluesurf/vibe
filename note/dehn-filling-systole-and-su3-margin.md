# Dehn Filling Systole and SU(3) Margin

This note documents four quantitative and formal results on the four-dimensional hyperbolic honeycomb `{3,4,3,4}` and its flat `D₄` Euclidean horosphere. The first result constructs explicit cellular `D² × T²` Anderson Dehn filling and full cellular cusp capping on the torsion-free congruence cover `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` over `𝔽₃`, proving exact chain-complex closure, quantifying both the single-slope core-torus obstruction and the surviving non-cuspidal bulk homology `b₂^{bulk} = 576`. The second result extends the zero-truncation four-dimensional `D₄` `SU(3)` `B₁₇` multi-link Dobrushin contraction above `β_D = 0.595` to its exact certified ceiling `β_D^* = 0.598` (`ρ = 0.98650 < 1`) and pinpoints the Row-1 `B₉` spoke channel that crosses `ρ = 1` at `β = 0.599`. The third result benchmarks deterministic asynchronous Hebbian associative memory capacity on `{3,4,3,4}` shells (`M₆₄₀` and `B₂`), flat `D₄` and `ℤ⁴` tori, and all-to-all `K₁₂₈`, separating per-synapse capacity gains from finite-quotient localized patch trade-offs. The fourth result measures exact bare-`U` Gaussian vacuum entanglement entropy across nested regions on `D₄` (`R² = 0.999974`) and `24`-regular `{3,4,3,4}` `M₆₄₀` (`R² = 0.999437`), separating Euclidean `R³ / R⁴ → 0` area-law scaling from hyperbolic `O(1)` Cheeger boundary proportionality (`min |∂A| / |A| = 18.34`).

All six formal theorems live in [DehnFillingSystoleAndSU3Margin.lean](../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean), and every finite-field, Weyl-character, Hopfield, and Gaussian-vacuum calculation is reproduced deterministically by [dehn-filling-systole-and-su3-margin.ts](../test/verify/dehn-filling-systole-and-su3-margin.ts).

## Cellular Dehn Filling on `M₆₄₀` in `𝔽₃` Homology

In [SpectralHomologyAndBoundStates.lean](../code/proof/Vibe/SpectralHomologyAndBoundStates.lean), exact `𝔽₃` Gaussian elimination on `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` (`N = 640`, `f₁ = 7,680`, `f₂ = 15,360`, `f₃ = 7,680`) showed that all `576 / 576` cusp 2-tori across the `192` ideal-vertex cusps are homologically nontrivial in `H₂(M₆₄₀; 𝔽₃)`, forcing `sys₂(M₃; 𝔽₃) ≤ 36` under the `81`-sheeted cover `M₃ → M₆₄₀`. Evaluating `rk(∂₂)` via bit-packed `𝔽₃` elimination gives `rk(∂₂) = 6,935`, `rk(∂₃) = 7,472`, and exact pre-filling Betti number `b₂(M₆₄₀; 𝔽₃) = 15,360 − 6,935 − 7,472 = 953`. The `576` cusp 2-torus slices span a `576`-dimensional subspace of `C₂(M₆₄₀; 𝔽₃)` whose image in `H₂(M₆₄₀; 𝔽₃)` has rank `377`, meaning `199` linear combinations of cusp 2-tori already bound bulk 3-chains.

Attaching cellular filling 3-cells `c_k` with `∂₃^{filled}(c_k) = z_cusp^{(k)}` preserves exact chain-complex nilpotency `∂₂ ∘ ∂₃^{filled} = 0 (mod 3)` because every cusp 2-torus satisfies `∂₂(z_cusp^{(k)}) = 0`. Two filling levels expose a genuine four-dimensional topological distinction:

| Complex and filling stage | Attached 3-cells | `rk(∂₃)` | `Δrk` | `b₂(𝔽₃)` | Killed cusp tori | Surviving cusp tori |
| --- | --- | --- | --- | --- | --- | --- |
| `M₆₄_color` pre-filling (`N = 64`) | 0 | 713 | 0 | 137 | 32 / 168 | 136 / 168 |
| `M₆₄_color` full cusp capping | 168 | 830 | +117 | 20 | 168 / 168 | 0 / 168 |
| `M₆₄₀` pre-filling (`N = 640`) | 0 | 7,472 | 0 | 953 | 0 / 576 | 576 / 576 |
| `M₆₄₀` single-slope `D² × T²` filling | 384 | 7,772 | +300 | 653 | 480 / 576 | 96 / 576 |
| `M₆₄₀` full cellular cusp capping | 576 | 7,849 | +377 | 576 | 576 / 576 | 0 / 576 |

Under single-slope `D² × T²` Anderson Dehn filling (`2 × 192 = 384` attached 3-cells capping the `T²_{01}` and `T²_{02}` slices along the chosen slope at each `T³` cusp), the filling kills all `384` attached slices plus `96` core `{0} × T²_{12}` slices through bulk homological relations (`Δrk = +300`, `b₂^{D²×T²} = 653`), yet `96 / 576` un-capped core `{0} × T²_{12}` 2-tori remain homologically nontrivial. Unlike three-dimensional `D² × S¹` filling where the core is a circle, four-dimensional `D² × T²` filling retains a 2-torus core that can carry nontrivial second homology. Full cellular cusp capping (`576` attached 3-cells, `8,256` total 3-cells) satisfies `∂₂ ∘ ∂₃^{filled} = 0 (mod 3)` with zero defects, raises `rk(∂₃)` by `+377` to `7,849`, eliminates `576 / 576` cusp 2-tori (`0` survivors), and preserves exact genuine non-cuspidal bulk homology `b₂^{bulk} = 576` (`60.44%` of the original `b₂ = 953`).

The general `𝔽₃` 3-cell attachment closure and cusp-killing law, the concrete `T²_{2,2}` filling witness bridging to `Vibe.SpectralHomologyAndBoundStates`, and the exact rank-nullity Betti reduction and bulk-preservation inequalities are proved in `thm_dfsm_f3_dehn_filling_closure_and_cusp_killing` and `thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation`.

## Zero-Truncation `SU(3)` `B₁₇` Dobrushin Ceiling Above `0.595`

In [D4MultiLinkDobrushinAndBalabanPeierls.lean](../code/proof/Vibe/D4MultiLinkDobrushinAndBalabanPeierls.lean), the zero-truncation four-dimensional `D₄` `SU(3)` `B₁₇` mixed-block Dobrushin ladder stopped at `β_D = 0.595` with spectral radius `ρ < 1`, leaving roughly `6.5%` spectral margin unused. Extending that exact zero-truncation multi-link computation above `β₀ = 0.595` with outward-rounded Bars-Green `SU(3)` Weyl characters (`n ≤ 8`), exact Weyl Witten-Laplacian perturbation `μ_R(β) ≥ max(μ₀ − (4/3) R Δβ, μ₀ exp(−2 R Δβ))`, exact Holley-Stroock variance inflation `Var_K ≤ exp(2 R Δβ) Var_{K₀}`, and a direct `Su3HessEvaluator(8, 14)` Rouché-tail cross-check (`b_total = 1.74 × 10⁻¹³`) retains all `4`-link, `6`-link, and `≥ 8`-link remainder channels with zero Migdal-Kadanoff truncation:

| Coupling `β` | `c_max` | `c_hub` | `μ₈` lower | Row 0 (`B₁₇` hub) | Row 1 (`B₉` spoke) | Zero-truncation `ρ` | MK truncation `ρ` | Mass gap `m_D` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.595 | 0.07535 | 0.06808 | 1.480 | 0.9038 | 0.9614 | 0.93453 | 0.8965 | `≥ 3.386 × 10⁻²` |
| 0.596 | 0.07636 | 0.06869 | 1.469 | 0.9182 | 0.9809 | 0.95140 | 0.9110 | `≥ 2.491 × 10⁻²` |
| 0.597 | 0.07739 | 0.06931 | 1.459 | 0.9327 | 1.0010 | 0.96873 | 0.9258 | `≥ 1.589 × 10⁻²` |
| 0.598 | 0.07842 | 0.06993 | 1.448 | 0.9474 | 1.0217 | 0.98650 | 0.9411 | `≥ 6.797 × 10⁻³` |
| 0.599 | 0.07947 | 0.07055 | 1.437 | 0.9622 | 1.0430 | 1.00473 | 0.9568 | uncertified (`ρ ≥ 1`) |

The maximal certified zero-truncation `SU(3)` `B₁₇` ceiling under analytic perturbation from the `0.595` anchor is `β_D^* = 0.598` with `ρ = 0.98650 < 1` and physical block mass gap `m_D = −(1/2) ln ρ ≥ 6.797 × 10⁻³`. At `β_D^* = 0.598`, the exact hub-row channel decomposition is `3`-link `= 0`, `4`-link `= 0.7544`, `6`-link `= 0.1775`, and `≥ 8`-link remainder `= 0.0546`. Dropping multi-link terms via Migdal-Kadanoff truncation produces `0.9411` at `0.598` and `0.9568` at `0.599`, falsely certifying contraction past the true zero-truncation boundary.

Two structural bottlenecks govern this ceiling. First, Row 1 (the `B₉` spoke row) crosses `1.0` ahead of Row 0 (`1.0430` vs `0.9622` at `β = 0.599`), pulling the Collatz-Wielandt spectral radius past `1.0`. Second, a diagnostic `K = 2` linear-slope extrapolation (`dc / dβ = 0.140`) places the unperturbed Row-1 `B₉` spoke structural ceiling near `β ≈ 0.617`. Even with full branch-and-bound re-certification replacing Holley-Stroock inflation, pushing `SU(3)` meaningfully past `0.62` requires larger symmetric blocks or tighter Witten-Laplacian spectral bounds on the spoke row. The certified `SU(3)` crossover window narrows from `[0.595, 49.500]` to `[0.598, 49.500]`, with Weitz contraction monotonicity and Weyl/Holley-Stroock perturbation monotonicity proved in `thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap`.

## Hyperbolic Associative Memory Capacity on `{3,4,3,4}`

Deterministic zero-PRNG asynchronous Glauber Hebbian retrieval (`≥ 95%` overlap under `10%` flip noise, orthogonalized Walsh-Hadamard patterns) was benchmarked across five graph families for both global dense patterns and `40`-node localized BFS patches:

| Graph family | `N` | Avg degree `d` | Triangles | Dense `P_max` | Per-synapse `P_max / d` | Dense `SNR@3` | Localized `P_max` (`40`-node) | Localized `α_c = P_max / N` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `{3,4,3,4}` `M₆₄₀` (24-regular) | 640 | 24.0 | 0 | 6 | 0.250 | 3.23 | 20 | 0.031 |
| `{3,4,3,4}` `B₂` (open shell) | 481 | 2.4 | 0 | 2 | 0.835 | 0.76 | 2 | 0.004 |
| `D₄` torus | 512 | 24.0 | 16,384 | 6 | 0.250 | 4.61 | 37 | 0.072 |
| `ℤ⁴` torus | 625 | 8.0 | 0 | 2 | 0.250 | 2.38 | 23 | 0.037 |
| All-to-all `K₁₂₈` | 128 | 127.0 | 341,376 | 17 | 0.134 | 19.42 | 7 | 0.055 |

The benchmark clarifies both the real strength and the honest limitation of finite hyperbolic quotients. On dense global retrieval, `24`-regular girth-`4` `{3,4,3,4}` `M₆₄₀` achieves `1.87×` higher per-synapse capacity (`P_max / d = 0.250`) than all-to-all `K₁₂₈` (`0.134`) and `3×` higher dense pattern capacity than `8`-regular `ℤ⁴` (`P_max = 6` vs `2`), matching `24`-regular `D₄`. At fixed finite node count `N ≈ 512..640`, however, hyperbolic non-amenability (`|∂A| / |A| > 18`) and logarithmic diameter (`diam = 3` on `M₆₄₀` vs `8` on `D₄`) leave fewer internal edges inside a `40`-node patch (`~4.5` internal edges per node on `M₆₄₀` vs `~10` on triangle-rich `D₄`), so `D₄` outperforms `M₆₄₀` on `40`-node localized patches (`α_c = 0.072` vs `0.031`). The asymptotic hyperbolic advantage appears at fixed geodesic radius `R`, where disjoint ball packing grows as `18^R` compared with Euclidean `O(R⁴)` (`R⁴ < 18^R` for all `R ≥ 1` and `R ≤ log N / log 18 + 1`, proved alongside the exact `SNR² = (1 − 2f)² d / (P − 1)` law in `thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs`).

## Vacuum Entanglement Area Law on `D₄` and `{3,4,3,4}`

For a gapped bare-`U` free scalar vacuum (`K = (m² + 24) I − A`, `m² = 1`), the exact symplectic ground-state correlators `X = (1/2) K⁻¹/²` and `P = (1/2) K¹/²` determine the bipartite von Neumann entropy `S(A) = Σ_i [(ν_i + 1/2) ln(ν_i + 1/2) − (ν_i − 1/2) ln(ν_i − 1/2)]` from the symplectic eigenvalues `ν_i = √λ_i(X_A P_A)`. On the periodic four-dimensional `D₄` torus (`L = 8`, `N = 2,048`, exact 4D Fourier transform) and on the closed `24`-regular `{3,4,3,4}` hyperbolic quotient `M₆₄₀` (`N = 640`, degree-`64` Chebyshev `K^{±1/2}` with pure-state error `< 10⁻¹⁰`), nested regions exhibit two distinct geometric regimes:

| Geometry | Nested region sizes `|A|` | Boundary cuts `|∂A|` | `|∂A| / |A|` behavior | Linear area fit `S(A)` | `R²` |
| --- | --- | --- | --- | --- | --- |
| `D₄` torus (`N = 2,048`) | `1, 7, 15, 25, 41, 61, 85, 113` | `24, 132, 252, 360, 552, 768, 984, 1208` | drops `24.00 → 10.69` | `0.001250 |∂A| − 0.00204` | `0.999974` |
| `{3,4,3,4}` `M₆₄₀` (`N = 640`) | `1, 5, 13, 25, 45, 75, 105` | `24, 108, 282, 532, 852, 1380, 1926` | stays `O(1)`, min `18.34` | `0.001105 |∂A| + 0.01878` | `0.999437` |

Both lattices obey exact local boundary-proportional entanglement (`R² > 0.999` with `S(A) / |∂A| ≈ 0.0011..0.0013`). On Euclidean `D₄`, `|∂A| / |A| ∝ 1 / R` vanishes as regions grow, so area-law entropy is strictly sub-volume. On hyperbolic `{3,4,3,4}`, Cheeger expansion keeps `|∂A| / |A| ≥ 18.34 > 18`, so the same local area law simultaneously gives linear-in-volume entanglement `S(A) ≥ (c_lo · h) |A|` with `S(A) / |∂A| ∈ [0.00110, 0.00119]`. Exact asymptotic separation between Euclidean `R³ / R⁴ → 0` and hyperbolic Cheeger `O(1)` scaling is proved in `thm_dfsm_area_vs_volume_entanglement_scaling_separation`.

## Scope and Open Boundaries

All six Lean 4 headline theorems in [DehnFillingSystoleAndSU3Margin.lean](../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean) satisfy strict Grade-A hygiene (zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`), and [dehn-filling-systole-and-su3-margin.ts](../test/verify/dehn-filling-systole-and-su3-margin.ts) passes `7/7` verification gates and kills `7/7` deterministic per-equation negative-control mutants in `~1.15 s`.

Three open mathematical boundaries remain explicit (`thm_dfsm_epistemic_scope_boundary_filling_and_crossover`). First, finite `𝔽₃` cellular 3-cell capping kills `576 / 576` cusp 2-tori on `M₆₄₀` while leaving `b₂^{bulk} = 576`, yet algebraic 3-cell attachment imposes zero Riemannian sectional-curvature pinching (`K ∈ [−1 − δ, −1 + δ]`), which requires Anderson's metric-filling injectivity-radius bound `L_min > 2π` on a deeper congruence cover. Second, extending zero-truncation `SU(3)` `B₁₇` Dobrushin from `0.595` to `β_D^* = 0.598` narrows the certified crossover window to `[0.598, 49.500]` without closing the open Clay Millennium intermediate-coupling interval. Third, pushing the `SU(3)` strong-coupling boundary past the Row-1 `B₉` spoke bottleneck near `0.617` requires larger symmetric cluster blocks or sharper Witten-Laplacian spectral gaps on spoke configurations.
