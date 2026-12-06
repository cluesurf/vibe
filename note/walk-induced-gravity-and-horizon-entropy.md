# Discrete Unitary-Walk Induced Gravity and Curved-Horizon Entropy Closure

Three quantitative ambiguities remained open after establishing the Planck-to-mesh ratio on the 4D `{3,4,3,4}` hyperbolic honeycomb and its local `D₄` lattice in [planck-length-mesh-ratio.md](planck-length-mesh-ratio.md) and [chiral-walk-and-curved-horizon.md](chiral-walk-and-curved-horizon.md). First, for a chiral unitary walk `V_GW(k, m₀) = exp(−i H_GW(k))` at canonical overlap mass `m₀ = 1`, the chordal squared operator `Δ_chord = D_ov† D_ov = 2 m₀² (1 − cos E)` produces attractive one-loop induced gravity (`r = 1.084753 > 11/12`, `N_eff = +8.068`, `ℓ_P / a_vol1 = 0.3891`), while the logarithmic quasienergy operator `Δ_{E²} = m₀² E²` flips repulsive (`r = 0.634293`, `N_eff = −13.554`). Second, dynamical many-body horizon entanglement on curved branching trees had only been measured up to `9` qutrits (`dim = 1,680`), leaving the thermodynamic scaling of `s_link / ln 3` and the reconciliation of `s_link`, `m₀`, and bare Regge stiffness `κ_R` unresolved. Third, the `{3,4,3,4}` warp exponents `k_EW` and `k_Λ` needed an explicit single-convention Planck-mass audit separating algebraic power identities from actual observational matching and open stabilization scales.

This note resolves all three questions with exact derivations, deterministic numerical verification in `test/verify/walk-induced-gravity-and-horizon-entropy.ts` (seven fail-closed gates, wall time `< 0.2 s`, RSS `< 150 MB`, seven negative-control mutants killed with zero survivors), and five public headline theorems in `code/proof/Vibe/WalkInducedGravityAndHorizonEntropy.lean` (zero placeholders, zero custom axioms, zero classical escapes).

## Discrete Trace-Log Derivation of Walk Induced Gravity

On a 4D Euclidean lattice with chiral overlap Dirac operator `D_ov = m₀ (I − V_GW)` built from a unitary walk `V_GW = exp(−i H_GW)` with quasienergy spectrum `±E(k) ∈ [−π, π]`, the fermionic Grassmann path integral defines the one-loop effective action directly from `D_ov† D_ov`,

```text
Γ_1-loop^chord = −(1/2) Tr ln(m₀² (2 I − V_GW − V_GW†))
```

On each eigenmode `e^{±i E}` of the Ginsparg-Wilson circle, the squared kinetic eigenvalue is the chordal dispersion `ω_chord²(E) = 2 − 2 cos E = 4 sin²(E / 2)`. Replacing `I − V_GW` by the logarithmic Hamiltonian `H_GW = i ln V_GW` produces the truncated action `Γ_1-loop^{E²} = −(1/2) Tr ln(m₀² H_GW²)` with logarithmic dispersion `ω_{E²}²(E) = E²`.

The exact Euler infinite product for sine connects the chordal and logarithmic dispersions on the Ginsparg-Wilson circle at every momentum in the Brillouin zone,

```text
4 sin²(E / 2) = E² ∏_{n ≥ 1} (1 − E² / (2 π n)²)²
```

Taking logarithms separates `Γ_1-loop^chord` into the logarithmic branch `Γ_1-loop^{E²}` plus the Ginsparg-Wilson circle chordal-versus-logarithmic dispersion tower at `±2 π n`,

```text
Γ_1-loop^chord = Γ_1-loop^{E²} − ∑_{n ≥ 1} Tr ln(I − H_GW² / (2 π n)²)
```

The corresponding Schwinger proper-time heat-kernel propagator `∫_0^∞ ds exp(−s ω_chord²(E)) = 1 / (4 sin²(E / 2))` obeys Euler's exact Mittag-Leffler and Poisson summation identity over the Ginsparg-Wilson circle,

```text
1 / (4 sin²(E / 2)) = ∑_{n ∈ ℤ} 1 / (E + 2 π n)² = 1 / E² + ∑_{n ≥ 1} (1 / (E − 2 π n)² + 1 / (E + 2 π n)²)
```

Every `n ≠ 0` circle-dispersion term is strictly positive. At small `E`, the UV softening `4 sin²(E / 2) = E² − E⁴ / 12 + O(E⁶)` shifts the propagator upward by the exact constant `ζ(2) / (2 π²) = 1 / 12`, and `thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket` proves `1 / 12 − E² / 360 < 1 / (4 sin²(E / 2)) − 1 / E²` across the entire Brillouin zone `0 < E ≤ π`.

A second distinct derivative arises when a mass-squared perturbation `δM²` is inserted inside the phase argument `E ↦ √(E² + δM²)` before taking the chordal trace-log, yielding the circle phase derivative

```text
∂ / ∂(E²) ln(4 sin²(E / 2)) = cot(E / 2) / (2 E) = 1 / E² − ∑_{n ≥ 1} 2 / ((2 π n)² − E²)
```

A third derivative arises when a local Lichnerowicz shift `δ(S²) = R / 4` is inserted directly inside the overlap sign-function kernel `V_GW = −(b I + i S_μ γ_μ) / √(b² + S²)` at fixed Wilson mass function `b(k) = Δ₀(k) / 2 − m₀`, yielding `∂ ln Δ_chord / ∂(S²) = −b / (2 r² (r + b))` with `r = √(b² + S²)`. Because `b(k) > 0` across the high-momentum doubler region (`Δ₀(k) > 2 m₀`), this direct kernel derivative changes sign in the UV half of the Brillouin zone.

Theorem `thm_wig_cotangent_derivative_ordering_and_floquet_positivity` proves the strict pointwise ordering `0 ≤ cot(E / 2) / (2 E) < 1 / E² < 1 / (4 sin²(E / 2))` on `(0, π]` with `cot(π / 2) / (2 π) = 0`. Gate `WIG-1` confirms the Euler product to `2.37 × 10⁻¹⁴`, the Ginsparg-Wilson circle Poisson sum to `9.01 × 10⁻¹⁵`, and centered finite differences of `∂Γ_1-loop / ∂M²` on 4D `D₄` to `1.24 × 10⁻¹⁰`, while Gate `WIG-5` verifies the Schwinger proper-time identity `∫_0^∞ ds K_chord(s) = I_chord` to `3.47 × 10⁻¹²`.

| Overlap Mass `m₀` | `r_chord` | `r_{E²}` | `r_excess` (`n ≠ 0`) | `r_cot` | `r_lichOv` | `N_eff` (Chordal) | `N_eff` (`E²`) | `ℓ_P / a_vol1` (Chordal) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.500` | `3.895983` | `2.015633` | `1.880350` | `0.616732` | `−0.299651` | `+143.007` | `+52.750` | `0.0924` |
| `0.700` | `2.052684` | `1.107516` | `0.945167` | `0.397526` | `−0.351987` | `+54.529` | `+9.161` | `0.1497` |
| `0.800` | `1.605061` | `0.887501` | `0.717560` | `0.345524` | `−0.384382` | `+33.043` | `−1.400` | `0.1922` |
| `0.900` | `1.300330` | `0.738568` | `0.561762` | `0.311719` | `−0.422268` | `+18.416` | `−8.549` | `0.2575` |
| `1.000` | `1.084753` | `0.634293` | `0.450460` | `0.289761` | `−0.467023` | `+8.068` | `−13.554` | `0.3891` |
| `1.100` | `0.927866` | `0.559689` | `0.368177` | `0.276049` | `−0.520464` | `+0.538` | `−17.135` | `1.5072` |
| `1.200` | `0.811389` | `0.505783` | `0.305607` | `0.268456` | `−0.585023` | `−5.053` | `−19.722` | Negative `G_ind` |
| `1.500` | `0.608541` | `0.421706` | `0.186835` | `0.272186` | `−0.885153` | `−14.790` | `−23.758` | Negative `G_ind` |

Two exact conclusions follow from Gate `WIG-1`.

1. The `D_ov = m₀ (I − V_GW)` lattice action sits on the Ginsparg-Wilson circle and selects the chordal operator `Δ_chord = D_ov† D_ov` for its Seeley-DeWitt heat kernel. At `m₀ = 1.0`, the Ginsparg-Wilson circle chordal-versus-logarithmic dispersion excess contributes `r_excess = 0.450460`, adding `+48 × 0.450460 = +21.622` to `N_eff` and flipping `SM + 3 ν_R` induced gravity from repulsive `−13.554` (logarithmic `E²`) to attractive `+8.068` (`r_chord = 1.084753 > 11/12`, threshold `m₀^* = 1.108442` versus `0.784176` for `E²`).
2. Inserting a curvature shift directly inside the phase argument (`r_cot = 0.289761`, `N_eff = −30.091`) or inside the overlap sign-function kernel (`r_lichOv = −0.467023`, `N_eff = −66.417` due to `b(k) > 0` UV sign reversal) suppresses the fermionic contribution below `11/12` at `m₀ = 1`. Computing the full non-perturbative curved-space overlap graviton vacuum polarization beyond the Seeley-DeWitt heat kernel of `D_ov† D_ov` remains an open Tier-C problem.

## Curved-Horizon Link Entropy Scaling Beyond Nine Qutrits

Gate `WIG-2` pushes exact `(N_+, N_-, N_0)` charge-sector evolution of a `BareBeat`-inspired toy qutrit circuit (two-site pair coins plus four-site `π/9` pair-transfer gates, not unmodified `ℤ[ζ₉][1/6]` `BareBeat`) on curved branching trees from `N = 6` (`dim = 90`) through `N = 8, 9, 10` up to `N = 12` (`dim = 34,650`), benchmarking every finite-size run against the exact Bianchi-Dona-Page fixed-charge Haar average `S_BDP = −∑_k p_k ln p_k + ∑_k p_k S_Page(d_A(k), d_B(N − k))` and the exact hyperbolic `{3,4,3,4}` thermodynamic limit (`|B| / |A| = 18^D → ∞`).

For a fixed-density sector `(ρ_+, ρ_-, ρ_0)` as `|B| / |A| → ∞`, the hypergeometric block weights converge to the multinomial distribution `ρ_+^{k_+} ρ_-^{k_-} ρ_0^{k_0}` while every block reduced density matrix approaches the maximally mixed identity `I_{d_A} / d_A`. The subsystem reduced state converges exponentially to `diag(ρ_+, ρ_-, ρ_0)^{⊗ N_A}`, locking the exact thermodynamic per-link entropy to the ternary Shannon entropy

```text
lim_{N_B / N_A → ∞} s_link(ρ_+, ρ_-, ρ_0) = H(ρ_+, ρ_-, ρ_0) = −ρ_+ ln ρ_+ − ρ_- ln ρ_- − ρ_0 ln ρ_0 ≤ ln 3
```

Theorem `thm_wig_ternary_filling_entropy_ceiling_and_page_saturation` proves `0 ≤ H(ρ_+, ρ_-, ρ_0) ≤ ln 3` via Gibbs' inequality, verifies exact saturation `H(1/3, 1/3, 1/3) = ln 3` and vacuum vanishing `H(0, 0, 1) = 0`, and bridges the resulting Bekenstein ratio bound to hyperbolic `{3,4,3,4}` Page-deficit suppression (`3¹⁷ = 129,140,163` per qutrit).

| Balanced Sector and Cut (`|A| : |B|`) | Sector `dim` | Dynamical `s_link / ln 3` | Exact `s_BDP / ln 3` | `s_link / H_th` | Route 1 `ℓ_P / a_vol1` |
| --- | --- | --- | --- | --- | --- |
| `N = 6` `(2,2,2)`, `2 : 4` (`1 : 2`) | `90` | `90.98%` | `95.75%` | `90.98%` | `0.2887` |
| `N = 8` `(3,3,2)`, `2 : 6` (`1 : 3`) | `560` | `96.80%` | `97.14%` | `98.27%` | `0.2799` |
| `N = 9` `(3,3,3)`, `3 : 6` (`1 : 2`) | `1,680` | `97.44%` | `97.59%` | `97.44%` | `0.2790` |
| `N = 10` `(3,3,4)`, `2 : 8` (`1 : 4`) | `4,200` | `98.33%` | `98.48%` | `99.20%` | `0.2777` |
| `N = 12` `(4,4,4)`, `3 : 9` (`1 : 3`) | `34,650` | `99.11%` | `99.13%` | `99.11%` | `0.2766` |
| `N = 12` `(4,4,4)`, `2 : 10` (`1 : 5`) | `34,650` | `99.56%` | `99.60%` | `99.56%` | `0.2760` |
| Hyperbolic BDP `D = 2` (`N = 972`, `|A| = 3`) | Exact | `n/a` | `99.9999%` | `100.00%` | `0.2754` |
| Hyperbolic BDP `D = 3` (`N = 17,496`, `|A| = 3`) | Exact | `n/a` | `100.0000%` | `100.00%` | `0.2754` |

Across fixed neutral sub-maximal fillings `(ρ / 2, ρ / 2, 1 − ρ)` on `N = 12` (`|A| = 2`, `|B| = 10`), dynamical curved-tree evolution of the `BareBeat`-inspired toy qutrit circuit tracks the exact Bianchi-Dona-Page curve tightly and converges monotonically onto `H(ρ / 2, ρ / 2, 1 − ρ)`.

| Neutral Filling Sector (`N = 12`, `2 : 10`) | Excitation `ρ` | `H_th / ln 3` | Dynamical `s_link / ln 3` | Exact `s_BDP / ln 3` | Route 1 `ℓ_P / a_vol1` |
| --- | --- | --- | --- | --- | --- |
| `(1, 1, 10)` (`dim = 132`) | `16.67%` | `51.53%` | `47.00%` | `49.33%` | `0.4017` |
| `(2, 2, 8)` (`dim = 2,970`) | `33.33%` | `78.97%` | `77.93%` | `78.47%` | `0.3120` |
| `(3, 3, 6)` (`dim = 18,480`) | `50.00%` | `94.64%` | `94.38%` | `94.23%` | `0.2835` |
| `(4, 4, 4)` (`dim = 34,650`) | `66.67%` | `100.00%` | `99.56%` | `99.60%` | `0.2760` |
| Hyperbolic BDP `(0.08, 0.08, 0.84)` (`N = 10,000`) | `16.00%` | `50.12%` | `n/a` | `50.12%` | `0.3890` |

## Three-Handle Reconciliation of the Planck Ratio

Joint closure of Route 1 (horizon entropy at `D₃` `S²`-average `σ̃_vol1 = 3`), Route 2 (chordal one-loop induced gravity at `I₀^{vol1} = 0.1954874121`), and Route 3 (bare Regge stiffness `κ_R`) reduces to the single spacing-invariant identity

```text
(σ̃ s_link) / (4 π) = κ_R + (N_eff(m₀) / 12) I₀
```

Theorem `thm_wig_three_handle_planck_ratio_reconciliation` formalizes all three single-handle solutions and the exact trade-off law shifting `κ_R` by `Δκ` while lowering required `N_eff` by `(12 / I₀) Δκ`. Gate `WIG-3` solves each branch numerically and maps the joint closure locus.

| Closure Handle | Fixed Anchors | Exact Solution | Resulting `ℓ_P / a_vol1` | Local Sensitivity |
| --- | --- | --- | --- | --- |
| Handle (i) Sub-maximal neutral filling | `m₀ = 1.0`, `κ_R = 0` | `ρ^* = 16.00%` (`s_link = 50.11% ln 3`) | `0.3891` | `∂(ℓ_P / a) / ∂ρ = −0.831` |
| Handle (ii) Overlap mass shift | Balanced `s_link = ln 3`, `κ_R = 0` | `m₀^sat = 0.91967` (`E²`: `0.65185`) | `0.2754` | `∂(ℓ_P / a) / ∂m₀ = +0.974` |
| Handle (iii) Bare Regge stiffness | Balanced `s_link = ln 3`, `m₀ = 1.0` | `κ_R = 0.130839` (`49.9%` bare, `50.1%` 1-loop) | `0.2754` | `∂(ℓ_P / a) / ∂κ_R = −0.525` |

Along the continuous `m₀ = 1.0` closure curve, varying the neutral horizon excitation density `ρ` from `16.0%` (`s_link = 50.11% ln 3`, `κ_R = 0`, `100%` induced) through `25.0%` (`κ_R = 0.044182`, `74.8%` induced) and `35.0%` (`κ_R = 0.081048`, `61.9%` induced) to balanced saturation `66.7%` (`κ_R = 0.130839`, `50.1%` induced) smoothly interpolates `ℓ_P / a_vol1` from `0.3891` down to `0.2754`. Because `N_eff(m₀ = 1) = 8.068 < N_match = 16.0997`, theorem `thm_wig_three_handle_planck_ratio_reconciliation` proves that saturating `s_link = ln 3` at `m₀ = 1.0` strictly requires positive bare Regge stiffness `κ_R > 0`.

## Discrete Warp Selection and Single-Convention Planck-Mass Audit

On `{3,4,3,4}`, the exact cell-center hop warp factor is `λ = 3 + 2 √2 = (1 + √2)² = 5.828427` (`η₀ = arccosh(3) = ln λ = 1.762747`), yielding `λ⁻²⁰ = 4.8862 × 10⁻¹⁶` and `λ⁻¹⁶⁰ = 3.2492 × 10⁻¹²³`. Against version-locked PDG 2024, CODATA 2022, and Planck 2018 values, `Λ ℓ_P² = 2.845 × 10⁻¹²²` (`k_Λ = 79.38`) and Gibbons-Hawking de Sitter entropy `S_dS = 3 π / (Λ ℓ_P²) = 3.313 × 10¹²²`.

Testing the `k_Λ = 4 k_EW` scaling relation (`(v_EW / M_Pl)⁸` versus `ρ_Λ / M_Pl⁴`) in a single consistent Planck-mass convention exposes a large numerical mismatch that was previously masked by mixing reduced `M_Pl,red` for `v_EW` with full `M_Pl` for `ρ_Λ`:

| Consistent Planck-Mass Convention | `(v_EW / M_Pl)⁸` (`4 k_EW`) | `ρ_Λ / M_Pl⁴` (`k_Λ`) | Exact Ratio Mismatch | Shell Mismatch `4 k_EW − k_Λ` |
| --- | --- | --- | --- | --- |
| Reduced Planck mass `M_Pl,red = M_Pl / √(8 π)` | `1.092 × 10⁻¹²⁸` (`83.57`) | `7.151 × 10⁻¹²¹` (`78.47`) | `6.55 × 10⁷` | `5.10` shells |
| Full Planck mass `M_Pl = √(ℏ c / G_N)` | `2.736 × 10⁻¹³⁴` (`87.23`) | `1.132 × 10⁻¹²³` (`80.30`) | `4.14 × 10¹⁰` | `6.93` shells |

Gate `WIG-4` and theorem `thm_wig_3434_warp_hierarchy_and_foata_slope_separation` separate what `{3,4,3,4}` proves algebraically from what fails or remains open.

1. The identity `(λ⁻¹^k)⁸ = (λ⁻¹^(4 k))²` is purely an algebraic power law (`8 k = 2 (4 k)`). In any consistent Planck-mass convention, `(v_EW / M_Pl)⁸` underpredicts `ρ_Λ / M_Pl⁴` by `6.55 × 10⁷` (`5.10` shells in `M_Pl,red`) to `4.14 × 10¹⁰` (`6.93` shells in full `M_Pl`). The earlier `m_ν ~ v_EW² / M_Pl` seesaw rationalization is explicitly withdrawn because it contradicts the heavy right-handed neutrino seesaw scale `M_R = 1.436 × 10¹¹ GeV` and does not close the cosmological constant problem.
2. The exact `{3,4,3,4}` Cartier-Foata cubic `foataCubic(x) = x³ − 21 x² + 51 x − 23` satisfies `foataCubic(18) = −77 < 0 < foataCubic(18.28)` (proved directly in Lean) with dominant shell-growth root `γ_{3434} = 18.27870777 < 18.28 < 33 < λ² = 17 + 12 √2 = 33.970563`. The combinatorial horizon depth `k_hor` needed to match `S_dS ~ λ^{2 k_Λ}` exceeds `k_Λ` strictly by the irrational slope ratio `ln(λ²) / ln(γ_{3434}) = 1.213288` (`1.219737` against the `18^k` lower bound), placing `k_Λ = 80` at `k_hor = 97.69` shells (`96.95` for observed `S_dS`).
3. Single-equation de Sitter horizon matching `c₀ γ_{3434}^{k_hor} ln 3 = 3 π λ^{2 k_Λ}` is one linear relation in two depths `(k_Λ, k_hor)`. Theorem `thm_wig_3434_warp_hierarchy_and_foata_slope_separation` proves that a unique real `k_hor(k_Λ)` exists for every real `k_Λ`, so horizon-entropy counting locks the slope `2 ln λ / ln γ_{3434}` without selecting `k_Λ = 80` uniquely.
4. Intrinsic `{3,4,3,4}` adjacency and Laplacian spectral ratios (`ρ / 24 = 0.4768`, normalized gap `1 − ρ / 24 = 0.5232`, `γ_{3434} = 18.2787`) are all `O(1)` and do not generate `k_EW = 20` on their own. The only small dimensionless bare-beat invariant is the `M_pair(ζ₁₈)` cyclotomic gap `|1 − ζ₁₈|² = 2 − 2 cos(π / 9) = 0.120615`, whose Goldberger-Wise scaling `ε = √(4 + |1 − ζ₁₈|²) − 2 = 0.029930` gives `1 / (ε η₀) = 18.95` (`20.82` when multiplied by `ln 3`). Because no derivation currently maps `|1 − ζ₁₈|²` to a 5D bulk radion mass squared or fixes the `O(1)` brane VEV ratio, the absolute integers `k_EW` and `k_Λ` remain open stabilization problems.

## Formal Verification Summary and Open Boundaries

All five public headline theorems in `code/proof/Vibe/WalkInducedGravityAndHorizonEntropy.lean` include explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes.

| Theorem (`Vibe.WalkInducedGravityAndHorizonEntropy`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket` | `4 sin²(E/2) = 2 − 2 cos E`, 4th-order Taylor bracket, `1/12 − E²/360 < 1/ω_chord² − 1/E²` on `(0, π]` | Non-perturbative curved-space overlap graviton vacuum polarization |
| `thm_wig_cotangent_derivative_ordering_and_floquet_positivity` | `0 ≤ cot(E/2)/(2 E) < 1/E² < 1/(4 sin²(E/2))` on `(0, π]` and exact `E = π` vanishing | Full curved-metric insertion inside the overlap sign-function kernel |
| `thm_wig_ternary_filling_entropy_ceiling_and_page_saturation` | Gibbs ceiling `0 ≤ H(ρ_+, ρ_-, ρ_0) ≤ ln 3`, balanced/vacuum values, Bekenstein & Page bounds | Infinite-volume non-perturbative curved black-hole horizon equilibrium |
| `thm_wig_three_handle_planck_ratio_reconciliation` | Exact closed-form solutions for `(s_link, m₀, κ_R)`, `κ_R > 0 ↔ N_eff < N_match`, `12/I₀` trade-off | Dynamical selection among Handle (i), Handle (ii), and Handle (iii) |
| `thm_wig_3434_warp_hierarchy_and_foata_slope_separation` | `(λ⁻¹^k)⁸ = (λ⁻¹^(4 k))²`, `foataCubic 18 < 0 < foataCubic (1828/100)`, `ln(λ²)/ln(18.28) > 1`, horizon underdetermination | First-principles stabilization pinning `k_EW` and closing the `5.10` to `6.93` shell `Λ` mismatch |
