# Dehn Filling Systole and SU(3) Margin

> **Supersession Note:** Subsequent certification in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md) (`Vibe.CertifiedB17YangMillsAndWittenSchrodinger`) upgrades the certified coupled `B₁₇` `SU(3)` Dobrushin ceiling to `β_D = 0.601` and proves the exact `L²(Haar)` Witten-Schrödinger perturbation bound.

This note documents four quantitative and formal results on the four-dimensional hyperbolic honeycomb `{3,4,3,4}` (whose ideal-vertex horospheres are three-dimensional cubic `{4,3,4}` lattices) and the flat four-dimensional `D₄` Euclidean lattice stand-in. The first result constructs true cellular four-manifold `D² × T²` Anderson Dehn filling over `𝔽₃` on the torsion-free congruence cover `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` using exact `ℤ`-bases of all `192` cusp lattices, verifying exact chain-complex nilpotency and Poincare duality (`b' = (1, 57, 752, 57, 1)` for axis-0 primitive slopes and `b' = (1, 34, 706, 34, 1)` for shortest HNF slopes), and contrasts this explicitly with the non-manifold interior-homology quotients (`dim H₂^{int} = 466` for the full `ℤ`-basis boundary quotient and `576` for the axis-aligned coordinate-slice quotient). The second result anchors the four-dimensional `D₄` `SU(3)` Dobrushin ceiling strictly to the audited `B₉` interval output at `β = 0.589` (`ρ_hi = 0.998871 < 1`), retracts the uncertified heuristic `β_D = 0.598` claim, and labels the `B₁₇` pure Holley-Stroock extrapolation (`0.593..0.594`) as an unverified heuristic estimate pending a coupled 17-link branch-and-bound certifier and an exact `L²(Haar)` Witten-Schrodinger bound including the quadratic `O(R² β Δβ)` `|∇Φ|²` term. The third result benchmarks deterministic asynchronous Hebbian associative memory capacity across `{3,4,3,4}` shells (`M₆₄₀` and `B₂`), flat `D₄` and `ℤ⁴` tori, and all-to-all `K₁₂₈` using irrational-phase sine-thresholded dense patterns and `40`-node localized BFS patches. The fourth result measures exact gapped free-scalar lattice ground-state entanglement entropy on `D₄` (`R² = 0.999974`) and `24`-regular `{3,4,3,4}` `M₆₄₀` (`R² = 0.999437`), contrasting Euclidean `R³ / R⁴ → 0` boundary-to-volume vanishing against the certified hyperbolic Cheeger bracket `12.55 < 24 − U₄ ≤ h_edge({3,4,3,4}) ≤ 18`.

Four public Lean 4 headline theorems (plus two private algebraic and scope helpers) live in [DehnFillingSystoleAndSU3Margin.lean](../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean), and every finite-field, `SU(3)` Schur-series, Hopfield, and free-scalar entanglement calculation is reproduced deterministically by [dehn-filling-systole-and-su3-margin.ts](../test/verify/dehn-filling-systole-and-su3-margin.ts).

## True 4-Manifold `D² × T²` Dehn Filling vs Non-Manifold Interior-Homology Quotients on `M₆₄₀`

Exact `𝔽₃` bit-packed Gaussian elimination on the torsion-free congruence cover `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` (`N = 640`, `f₁ = 7,680`, `f₂ = 15,360`, `f₃ = 7,680`) yields `rk(∂₁) = 639`, `rk(∂₂) = 6,935`, `rk(∂₃) = 7,472`, and pre-filling Betti numbers `b₀ = 1`, `b₁ = 106`, `b₂ = 953`, `b₃ = 208`, with Euler characteristic `χ = 640`. The `192` ideal-vertex `T³` cusps partition into four orbits of `48` cusps each with cubical torus sizes `8` (`Λ = ℤ³`), `24` (`[ℤ³ : Λ] = 3`), `72` (`[ℤ³ : Λ] = 9`), and `216` (`Λ = (3ℤ)³`). Constructing exact `ℤ`-bases `(u₀, u₁, u₂)` of every cusp lattice `Λ_c` and their cubical Eilenberg-Zilber 1-cycles and 2-tori verifies exact Poincare-Lefschetz duality on `(M₆₄₀, ∂M₆₄₀)`:

- `dim im(H₁(∂M₆₄₀, 𝔽₃) → H₁(M₆₄₀, 𝔽₃)) = 89 = b₁ − (b₃ − 191) = 106 − 17`.
- `dim im(H₂(∂M₆₄₀, 𝔽₃) → H₂(M₆₄₀, 𝔽₃)) = 487 = 576 − 89`.

A crucial geometric distinction separates a **true closed orientable 4-manifold `D² × T²` Dehn filling** from a **non-manifold interior-homology quotient**:

1. **True cellular 4-manifold `D² × T²` Dehn filling:** At each of the `192` cusps, choosing a primitive meridian `u₀ ∈ Λ_c` and completing it to a `ℤ`-basis `(u₀, u₁, u₂)` attaches `1` meridian 2-disk `D²` (`∂₂ D² = γ(u₀)`), `2` filling 3-cells `D² × S¹₁, D² × S¹₂` (`∂₃ = u₀ × u₁, u₀ × u₂`), and `1` 4-cell `D² × T²` (`∂₄ = [T³_c]`). Across all `192` cusps this produces cell counts `(640, 7680, 15552, 8064, 192)` with exact chain-complex nilpotency `∂₁ ∂₂ = 0`, `∂₂ ∂₃ = 0`, `∂₃ ∂₄ = 0` (`0` defects), `rk(∂₄) = 191`, universal rank-shift invariant `Δrk(∂₃) − Δrk(∂₂) = 295`, and exact Poincare duality `b₀' = b₄' = 1`, `b₁' = b₃'`, `b₂' = χ − 2 + 2 b₁' = 638 + 2 b₁'` (strictly even). Every bounding meridian relation among the `192` attached 2-disks creates a new 2-cycle in `H₂(M₆₄₀', 𝔽₃)`, while all `192 / 192` core `{0} × T²` 2-tori `u₁ × u₂` survive in homology.
2. **Non-manifold interior-homology quotients:** Killing all three cusp 2-tori per cusp (`576` attached 3-cells, with no 2-disks or 4-cells) cannot be realized by any compact orientable 4-manifold filling `W` of `T³`. By Poincare-Lefschetz duality and the cup-product structure of `H*(T³)`, `dim im(H¹(W) → H¹(T³)) + dim im(H²(W) → H²(T³)) = 3` and `dim im(H¹) ≥ 2` forces `dim im(H²) ≥ 1`, hence `dim ker(H₂(T³) → H₂(W)) ≤ 2`. Moreover, on the congruence tower `M_p`, the area of each cusp 2-torus scales as `O(p²)`, so attaching cusp-capping 3-cells incurs `O(p²)` check weight and violates constant-weight qLDPC scaling.

| Complex and construction | Attached cells `(f₂, f₃, f₄)` | `Δrk(∂₂)` | New 2-cycles | `Δrk(∂₃)` | Betti numbers `𝔽₃` | Surviving core / cusp `T²` |
| --- | --- | --- | --- | --- | --- | --- |
| `M₆₄_color` pre-filling (`N = 64`) | `(0, 0, 0)` | 0 | 0 | 0 | `b₂ = 137` | 136 / 168 |
| `M₆₄_color` non-manifold interior quotient | `(0, 168, 0)` | 0 | 0 | +117 | `dim H₂^{int} = 20` | 0 / 168 |
| `M₆₄₀` pre-filling (`N = 640`) | `(0, 0, 0)` | 0 | 0 | 0 | `(1, 106, 953, 208, 0)` | 576 / 576 |
| `M₆₄₀` true 4-manifold `D² × T²` (`coord0`) | `(192, 384, 192)` | +49 | 143 | +344 | `(1, 57, 752, 57, 1)` | 192 / 192 core `T²` |
| `M₆₄₀` true 4-manifold `D² × T²` (`basis0`) | `(192, 384, 192)` | +72 | 120 | +367 | `(1, 34, 706, 34, 1)` | 192 / 192 core `T²` |
| `M₆₄₀` full `ℤ`-basis interior quotient (non-manifold) | `(0, 576, 0)` | 0 | 0 | +487 | `dim H₂^{int} = 466` | 0 / 576 |
| `M₆₄₀` coordinate-slice quotient (non-manifold) | `(0, 576, 0)` | 0 | 0 | +377 | `dim = 576` | 0 / 576 |

Why naive axis-aligned coordinate slices gave `Δrk(∂₃) = +300` (and why `b₁' = 101, b₂' = 840` does not arise from `coord0`): on the `48` slanted index-`9` cusps (`orbitSize = 72`), all three coordinate planes represent the same class in `H₂(T³_c, 𝔽₃)` (span dimension `1` instead of `3`), and on the `48` index-`3` cusps (`orbitSize = 24`) they span only `2` dimensions. Thus the `576` coordinate slices span only `432` of the `576` dimensions of `H₂(∂M₆₄₀, 𝔽₃)` (giving `Δrk = +377` and quotient dimension `576` instead of `487` and `466`), and restricting to `(T²₀₁, T²₀₂)` drops `44` linearly independent `D² × S¹` boundary tori (`Δrk = +300` instead of `+344`). Replacing naive coordinate slices with true `ℤ`-basis Eilenberg-Zilber 2-tori restores all `44` missing classes and yields exact Poincare duality `b' = (1, 57, 752, 57, 1)` for `coord0` (`609 + 143 = 752 = 638 + 2 × 57`) and `b' = (1, 34, 706, 34, 1)` for shortest-slope `basis0` (`586 + 120 = 706 = 638 + 2 × 34`).

The general `𝔽₃` 3-cell attachment closure law, the closed orientable 4-manifold Poincare-duality parity relation `b₂ + 2 = χ + 2 b₁`, and the `T³` cup-product obstruction `dim ker ≤ 2` are proved in `thm_dfsm_f3_dehn_filling_closure_and_cusp_killing` and `thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation`.

## Audited `SU(3)` `B₉` Ceiling (`0.589`) and Unverified Heuristic `B₁₇` Estimate

The audited zero-truncation four-dimensional `D₄` `SU(3)` strong-coupling Dobrushin certification lives in `code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json`. Its highest certified `B₉` overlap record sits at `β = 0.589` (`c_target = 0.07452`, `c_hub_target = 0.06728`, `μ_floor = 1.50`, `40,605` branch-and-bound boxes, `rouche_ok = true`, `ρ_overlap_hi = 0.998871 < 1`, physical mass gap `m_D ≥ 5.648 × 10⁻⁴`), while the next step `β = 0.590` fails contraction (`ρ_overlap_hi = 1.002015 ≥ 1`).

An earlier draft claimed a "zero-truncation certified" `B₁₇` ceiling `β_D = 0.598` by hardcoding an uncertified `0.595` anchor (`c_hub = 0.06808`, `μ₀ = 1.48`) and applying a linear Weyl perturbation `μ₀ − (4/3) R Δβ`. That certification claim is **retracted** for two independent reasons:

1. No coupled 17-link `B₁₇` branch-and-bound certifier has been executed at `β = 0.595` or `0.598`.
2. Transforming the Witten-Laplacian from `L²(μ_β)` to `L²(Haar)` introduces a quadratic `O(R² β Δβ)` `|∇Φ|²` potential term, so the linear `μ₀ − (4/3) R Δβ` formula is invalid as a standalone `L²(Haar)` spectral-gap perturbation bound.

Anchoring strictly to the audited `B₉` record at `β = 0.589` and applying only the exact Holley-Stroock perturbation `c(β) ≤ c₀ exp(2 R Δβ)` and `μ(β) ≥ μ₀ exp(−2 R Δβ)` produces the following **unverified heuristic `B₁₇` estimate** (cross-checked by `Su3HessEvaluator(8, 14)` with Rouché tail `b_total = 1.74 × 10⁻¹³`):

| Status and coupling `β` | `c_max` | `c_hub` | `μ` lower (HS) | Row 0 (`B₁₇` hub) | Row 1 (`B₉` spoke) | Zero-truncation `ρ` | MK truncation `ρ` | Mass gap `m_D` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Audited `B₉` ceiling `0.589` | 0.07452 | 0.06728 | 1.500 | certified `B₉` | certified `B₉` | `0.998871` | n/a | `≥ 5.648 × 10⁻⁴` |
| Audited `B₉` next step `0.590` | 0.07480 | 0.06753 | 1.500 | uncertified `B₉` | uncertified `B₉` | `1.002015` | n/a | uncertified (`ρ ≥ 1`) |
| Heuristic `B₁₇` `0.589` (unverified) | 0.07452 | 0.06728 | 1.500 | 0.8732 | 0.9235 | 0.90029 | 0.8650 | heuristic only |
| Heuristic `B₁₇` `0.593` (unverified) | 0.07864 | 0.07100 | 1.430 | 0.9557 | 1.0136 | 0.98665 | 0.9598 | heuristic only |
| Heuristic `B₁₇` `0.594` (unverified) | 0.07971 | 0.07197 | 1.413 | 0.9776 | 1.0378 | 1.00982 | 0.9854 | crosses `1` (`ρ ≥ 1`) |

At `β = 0.593`, the heuristic `B₁₇` hub-row decomposition is `3`-link `= 0`, `4`-link `= 0.7499`, `6`-link `= 0.1799`, and `≥ 8`-link remainder `= 0.0568` (while dropping multi-link channels via Migdal-Kadanoff gives `0.9598`). Until a coupled 17-link branch-and-bound certifier is run and an exact `L²(Haar)` Witten-Schrodinger bound with the quadratic `|∇Φ|²` term is proved, the **audited certified `SU(3)` strong-coupling ceiling remains `β_D = 0.589`** and the audited crossover window remains `[0.589, 49.500]`. Exact Weitz contraction monotonicity and Holley-Stroock perturbation monotonicity are proved in `thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap`, while the incomplete linear Weyl formula is demoted to a private reference helper.

## Hyperbolic Associative Memory Capacity on `{3,4,3,4}` (`EXP-38`)

Deterministic zero-PRNG asynchronous Glauber Hebbian retrieval (`≥ 95%` bit recovery under `10%` flip noise, using irrational-phase sine-thresholded sequences in `{−1, +1}^N` rather than Walsh-Hadamard codes) was benchmarked across five graph families for both global dense patterns and `40`-node localized BFS patches:

| Graph family | `N` | Avg degree `d` | Triangles | Dense `P_max` | Per-synapse `P_max / d` | Dense `SNR@3` | Localized `P_max` (`40`-node) | Localized `α_c = P_max / N` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `{3,4,3,4}` `M₆₄₀` (24-regular) | 640 | 24.0 | 0 | 6 | 0.250 | 3.23 | 20 | 0.031 |
| `{3,4,3,4}` `B₂` (open shell) | 481 | 2.4 | 0 | 2 | 0.835 | 0.76 | 2 | 0.004 |
| `D₄` torus | 512 | 24.0 | 16,384 | 6 | 0.250 | 4.61 | 37 | 0.072 |
| `ℤ⁴` torus | 625 | 8.0 | 0 | 2 | 0.250 | 2.38 | 23 | 0.037 |
| All-to-all `K₁₂₈` | 128 | 127.0 | 341,376 | 17 | 0.134 | 19.42 | 7 | 0.055 |

The benchmark separates degree scaling from geometry. On dense global retrieval, per-synapse capacity `P_max / d = 0.250` is **identical** across `24`-regular `M₆₄₀`, `24`-regular `D₄`, and `8`-regular `ℤ⁴` (each exceeding all-to-all `K₁₂₈` at `0.134`, with `M₆₄₀` and `D₄` storing `P_max = 6` vs `2` on `ℤ⁴` purely from their `3×` higher degree `24` vs `8`). On `40`-node localized BFS patches at fixed finite size `N ≈ 512..640`, `M₆₄₀` **loses** to both Euclidean lattices (`α_c = 0.031 < ℤ⁴ 0.037 < D₄ 0.072`) because hyperbolic boundary expansion and logarithmic diameter (`diam = 3` on `M₆₄₀` vs `8` on `D₄`) leave fewer internal edges inside a `40`-node patch. Any hyperbolic packing advantage appears only at fixed geodesic radius `R`, where disjoint ball packing grows as `18^R` vs Euclidean `O(R⁴)` (`R⁴ < 18^R` for all `R ≥ 1` and `R ≤ log N / log 18 + 1`, proved alongside `SNR² = (1 − 2f)² d / (P − 1)` in `thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs`).

## Gapped Free-Scalar Lattice Ground-State Entanglement on `D₄` and `M₆₄₀`

For a gapped free-scalar lattice Hamiltonian (`K = (m² + 24) I − A`, `m² = 1`, distinct from the bare-`U` cellular automaton's product fixed point `V1`, which has `S = 0`), the exact symplectic ground-state correlators `X = (1/2) K⁻¹/²` and `P = (1/2) K¹/²` determine the bipartite von Neumann entropy `S(A) = Σ_i [(ν_i + 1/2) ln(ν_i + 1/2) − (ν_i − 1/2) ln(ν_i − 1/2)]` from the symplectic eigenvalues `ν_i = √λ_i(X_A P_A)`. On the periodic four-dimensional `D₄` torus (`L = 8`, `N = 2,048`, exact 4D Fourier transform) and on the closed `24`-regular `{3,4,3,4}` hyperbolic quotient `M₆₄₀` (`N = 640`, degree-`64` Chebyshev `K^{±1/2}` with pure-state error `< 10⁻¹⁰`), nested regions exhibit two distinct geometric regimes:

| Geometry | Nested region sizes `|A|` | Boundary cuts `|∂A|` | `|∂A| / |A|` behavior | Linear area fit `S(A)` | `R²` |
| --- | --- | --- | --- | --- | --- |
| `D₄` torus (`N = 2,048`) | `1, 7, 15, 25, 41, 61, 85, 113` | `24, 132, 252, 360, 552, 768, 984, 1208` | drops `24.00 → 10.69` | `0.001250 |∂A| − 0.00204` | `0.999974` |
| `{3,4,3,4}` `M₆₄₀` (`N = 640`) | `1, 5, 13, 25, 45, 75, 105` | `24, 108, 282, 532, 852, 1380, 1926` | small-subset min `18.34` (`|A| ≤ 105`) | `0.001105 |∂A| + 0.01878` | `0.999437` |

Both lattices obey exact local boundary-proportional entanglement (`R² > 0.999` with `S(A) / |∂A| ≈ 0.0011..0.0013`). On Euclidean `D₄`, `|∂A| / |A| ∝ 1 / R` vanishes as regions grow, so area-law entropy is strictly sub-volume. On infinite hyperbolic `{3,4,3,4}`, the global edge Cheeger constant obeys the certified spectral bracket `12.55 < 24 − U₄ ≈ 12.5543 ≤ h_edge({3,4,3,4}) ≤ 18` (the upper bound `18` is realized asymptotically by an `L × L × L` cube inside a three-dimensional `{4,3,4}` horosphere, which achieves `|∂Q_L| / |Q_L| = 18 + 6 / L → 18`). The observed ratio `min |∂A| / |A| = 18.34` is scoped strictly to small `|A| ≤ 105` BFS subsets of `M₆₄₀`. Because `h_edge({3,4,3,4}) > 12.55 > 0`, the local boundary law simultaneously implies linear-in-volume entanglement `S(A) ≥ (c_lo · h_edge) |A|` on `{3,4,3,4}` (`thm_dfsm_area_vs_volume_entanglement_scaling_separation`).

## Scope and Open Boundaries

All four public Lean 4 headline theorems (plus two private algebraic and scope helpers `thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation` and `thm_dfsm_epistemic_scope_boundary_filling_and_crossover`) in [DehnFillingSystoleAndSU3Margin.lean](../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean) satisfy strict Grade-A hygiene (zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`), and [dehn-filling-systole-and-su3-margin.ts](../test/verify/dehn-filling-systole-and-su3-margin.ts) passes `7/7` verification gates and kills `7/7` live-computation negative-control mutants through positive gate predicates.

Three open mathematical boundaries remain explicit (`thm_dfsm_epistemic_scope_boundary_filling_and_crossover`). First, true `D² × T²` 4-manifold Dehn filling preserves Poincare duality (`b' = (1, 57, 752, 57, 1)` for `coord0` and `(1, 34, 706, 34, 1)` for `basis0`) while leaving all `192` core `{0} × T²` tori unkilled (`dim ker ≤ 2`), whereas non-manifold interior-homology quotients (`dim H₂^{int} = 466` full, `576` coordinate-slice) incur `O(p²)` check weight on `M_p`, and neither algebraic construction imposes Riemannian sectional-curvature pinching (`K ∈ [−1 − δ, −1 + δ]`), which requires Anderson's injectivity-radius condition `L_min > 2π`. Second, the audited zero-truncation `SU(3)` strong-coupling ceiling remains the `B₉` value `β_D = 0.589`, leaving the open Clay Millennium intermediate-coupling window `[0.589, 49.500]` untouched. Third, certifying any `B₁₇` `SU(3)` gain above `0.589` requires executing a full coupled 17-link branch-and-bound certifier and proving an exact `L²(Haar)` Witten-Schrodinger spectral-gap perturbation bound that incorporates the quadratic `O(R² β Δβ)` `|∇Φ|²` term.
