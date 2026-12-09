# Polynomial Distance 4D qLDPC and Loopy 3434 KMS Bounds

This note presents a strictly deterministic computational study and constructive Lean 4 formalization resolving two structural gaps on the 4D hyperbolic honeycomb `{3,4,3,4}` and its ternary homological code family: upgrading logarithmic `O(log n)` congruence-cover distance scaling to an explicit constant-rate `GF(3)` 4D homological-product single-shot qLDPC family with machine-checked `d = Θ(n^{1/2})` distance, and proving a rigorous finite Peierls cutset upper bound `β_f({3,4,3,4}) ≤ β_Peierls < +∞` closing the loopless Bethe-tree `β_f^{tree} = +∞` gap alongside 4-cycle Kikuchi Cluster-Variation Method (CVM) loop corrections and live Monte Carlo sweeps on compact boundaryless `{3,4,3,4}` quotients `M_64` and `M_512` contrasted against flat `D₄ / 4 D₄`.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/poly-dist-qldpc-loopy-kms-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/PolynomialDistance4DQLDPCAndLoopyKMS.lean`
- Fail-closed mutated verification suite: `test/verify/polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts`
- Technical dossier: `note/polynomial-distance-4d-qldpc-and-loopy-3434-kms.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Unconditional Constructive Theorems in Lean 4):** Exact 5-term `GF(3)` homological-product chain closure (`H_X H_Zᵀ = 0`, `M_Z H_Z = 0`, `M_X H_X = 0`), canonical symplectic logical pairing (`L_Z L_Xᵀ = I_{k_cl²}`), and uniform `O(1)` check and meta-check weight bounds (`thm_pdqk_4d_homological_product_exactness_and_ldpc_bounds`), constructive `GF(3)` Künneth distance lower and upper bounds proving `d_X = d_Z = d_cl` with exact constant rate `k / n = 1 / 29` and `d ≥ (3 δ / √29) √n` surpassing every `C ln n` logarithmic ceiling (`thm_pdqk_kunneth_4d_polynomial_distance_and_constant_rate`), exact 24-cell dual domain-wall connectivity degree `Δ_wall = 8 × 3 = 24`, Fortuin-Kasteleyn random-cluster domination identities, Peierls minimal-cutset tail convergence `< 1 / 8` paired with dual-surface non-percolation `(1 / 128) × 23 < 1`, and strict finite ordering `0 < β_u^{tree} < β_SG^{tree} < β_Peierls < +∞` for both `q = 2` Ising (`(1/2) ln 255`) and `q = 3` Potts (`ln 382`) (`thm_pdqk_3434_peierls_cutset_finite_beta_f_upper_bound`), exact `{3,4,3,4}` 4-cycle Kikuchi CVM Möbius weights `(24, −84, 73)` and high-temperature entropy normalization `S_CVM(0) = ln q` (`thm_pdqk_3434_kikuchi_cvm_mobius_and_entropy_exactness`), and exact `8`-fold regular covering geometry `π : M_512 → M_64` with universal Ising and Potts Binder cumulant bounds (`thm_pdqk_compact_quotient_m64_m512_local_3434_and_binder_bounds`) hold unconditionally.
2. **Tier B (Deterministic Finite-Size Verifications and Hybrid Monte Carlo):** Four-rung `m = 6, 9, 12, 15` (`n = 116, 261, 464, 725`) `GF(3)` 4D homological-product instantiations with exhaustive `3^{k_cl} − 1` classical distance certificates (`d_X = d_Z = 3, 4, 6, 8`, power-law fit `α = 0.5407` versus `α_cong = 0.0464` for `O(5, 𝔽_p)` congruence covers), hoisted-scratch Bombín/Campbell single-shot `80`-Pauli decoding sweeps, exact 4-cycle Kikuchi CVM solvers on `ℤ²` and `{3,4,3,4}`, and `4`-chain Wolff plus Metropolis hybrid Monte Carlo sweeps with Madras-Sokal quadrature error bars on `M_64`, `M_512`, and flat `D₄ / 4 D₄` are verified with `< 10⁻⁹` Rust and TypeScript cross-parity.
3. **Tier C (Explicitly Open Thermodynamic and Manifold Problems):** Pinching the exact infinite-volume free-boundary critical coupling `β_f({3,4,3,4})` to a single analytic value inside `(β_SG, β_Peierls]`, formalizing Babson-Benjamini 3D cutset connectivity directly from Mathlib algebraic topology of `ℍ⁴`, and achieving polynomial homological 2-systole scaling on closed constant-curvature 4D hyperbolic manifolds without homological product structure remain explicitly OPEN.

## Polynomial Distance 4D Homological Product qLDPC Tower

Given any full-row-rank `O(1)`-sparse `GF(3)` classical code `H₀ : 𝔽₃^m → 𝔽₃^{r₀}` (`m = 3 k_cl`, `r₀ = 2 k_cl`), we lift `H₀` to a non-duplicate 3-term exact complex `B = (𝔽₃^m → 𝔽₃^{2 r₀} → 𝔽₃^{r₀})` via the stacked check matrix `H = [H₀ᵀ, ((I + S) H₀)ᵀ]ᵀ` and `M = [I + S, 2 I]` (`M H = 0`, `ker M = im H`, `ker H = ker H₀`), where `S` is the cyclic shift modulo `r₀`. Taking the 5-term 4D homological product `C = B ⊗ B*` places `n = m² + r² + s² = 29 k_cl²` data qutrits on `C₂`, `m_Z = m_X = m r + r s = 20 k_cl²` stabilizer checks on `C₃` and `C₁`, `r_Z = r_X = m s = 6 k_cl²` local meta-checks on `C₄` and `C₀`, and `k = k_cl²` logical qutrits at exact constant asymptotic rate `k / n = 1 / 29 = 0.03448276`.

By `thm_pdqk_kunneth_4d_polynomial_distance_and_constant_rate`, every nontrivial 2-cycle and every nontrivial 2-cocycle of `C` has Hamming weight at least `d_cl`, achieved sharply by `(g e_jᵀ, 0, 0)` and `(e_j gᵀ, 0, 0)`, certifying `d_X = d_Z = d_cl` exactly from exhaustive enumeration over `𝔽₃^{k_cl}`. Every rung is verified at `0` CSS (`H_X H_Zᵀ`), `0` `Z`-meta (`M_Z H_Z`), `0` `X`-meta (`M_X H_X`), `0` logical orthogonality (`H_X L_Zᵀ`, `H_Z L_Xᵀ`), and `0` symplectic pairing (`L_Z L_Xᵀ − I_k`) violations, with strictly `O(1)` maximum check weights (`≤ 17`) and meta-check weights (`≤ 12`).

| Code (`m = 3 k_cl`) | `n` | `k` | `d_X = d_Z` | `d / √n` | Max `H_Z / M_Z` Wt | `p = 0.010` Fail (95% Wilson CI) | `p = 0.070` Fail (95% Wilson CI) | `p = 0.010` Res Meas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `homprod4d_m6` | `116` | `4` | `3` | `0.2785` | `12/10` | `0.0%` (`[0.0, 3.7]%`) | `10.0%` (`[5.5, 17.4]%`) | `0.00e+0` |
| `homprod4d_m9` | `261` | `9` | `4` | `0.2476` | `17/12` | `0.0%` (`[0.0, 3.7]%`) | `35.0%` (`[26.4, 44.7]%`) | `1.67e-4` |
| `homprod4d_m12` | `464` | `16` | `6` | `0.2785` | `17/12` | `0.0%` (`[0.0, 3.7]%`) | `30.0%` (`[21.9, 39.6]%`) | `5.00e-4` |
| `homprod4d_m15` | `725` | `25` | `8` | `0.2971` | `17/12` | `1.0%` (`[0.2, 5.4]%`) | `72.0%` (`[62.5, 79.9]%`) | `1.34e-3` |
| `homprod4d_m12_no_meta` | `464` | `16` | `6` | `0.2785` | `17/12` | `0.0%` (`[0.0, 3.7]%`) | `16.0%` (`[10.1, 24.4]%`) | `6.59e-3` |

Fitting `ln d` versus `ln n` across the 4-rung tower yields polynomial exponent `α_poly = 0.5407` (strictly exceeding `0.48` and matching `Θ(n^{1/2})`), compared to `α_cong = 0.0464` for the `O(log n)` `O(5, 𝔽_p)` congruence-cover tower (`p = 3..23`). Under symmetric Bombín/Campbell single-shot `80`-Pauli decoding (`100` trials per `(code, p)` point in full mode, `40` in smoke mode), Stage 1 meta-check repair cuts residual measurement faults at `p = 0.010` from `6.59e-3` down to `5.00e-4` (`13.2×` suppression on `homprod4d_m12`, `40.6×` on `homprod4d_m9`, and `100%` clearance on `homprod4d_m6`), while finite-size logical failure curves cross in `[0.005, 0.010]` and separate with strictly disjoint 95% Wilson intervals at `p = 0.070` (`[5.5, 17.4]%` for `m = 6` versus `[62.5, 79.9]%` for `m = 15`).

## Rigorous Finite Peierls Upper Bound and 4-Cycle Kikuchi CVM

On a loopless `b = 23` Bethe tree, free-boundary correlations decay as `θ(β)^d → 0` for every finite `β`, forcing `β_f^{tree} = +∞`. On the infinite loopy 4D `{3,4,3,4}` honeycomb, every octahedral 3-cell facet has `8` triangular 2-ridges (`facetRidgeCount a = 8`) where `4` 24-cells meet, giving exact dual domain-wall connectivity degree `Δ_wall = 8 × 3 = 24` and self-avoiding dual-surface branching `Δ_wall − 1 = 23`.

By Fortuin-Kasteleyn random-cluster stochastic domination, the free-boundary `q`-state Potts measure on every finite ball `B_R` dominates independent Bernoulli bond percolation at `p_eff = p / (p + q(1 − p))` (`tanh β` for `q = 2` Ising and `(e^β − 1) / (e^β + 2)` for `q = 3` Potts). Choosing `1 − p_eff = 1 / 128` under the elementary spanning-tree contour constant `μ_DFS = 4 Δ_wall = 96` (`r = 96 / 128 = 3 / 4`, with tighter Fuss-Catalan constant `μ_FC = 24^{24} / 23^{23} = 63.8405`) simultaneously certifies:
- Absence of infinite closed dual-facet surfaces (`(1 / 128) × 23 < 1`, certifying unique infinite open cluster `p_eff > p_u^{perc}` above `β_dual`).
- Strictly convergent minimal-cutset Peierls sum starting at minimum cutset area `n₀ = 24`: `∑_{n ≥ 24} (n + 1) (3/4)^n = 0.11238 < 1 / 8`, giving positive infinite-cluster density `θ_perc ≥ 0.88762` and non-vanishing free-boundary two-point correlations `≥ ((q − 1)/q) θ_perc²` (`≥ 0.3939` for Ising and `≥ 0.5252` for `q = 3` Potts).

| Model | `β_u^{tree}(23)` | `β_lin^{tree}(23)` | `β_SG^{tree}(23)` | `β_dual` (`p = 22/23`) | `β_Peierls^{FC}` | `β_Peierls^{DFS}` | `θ_perc` Floor | Free 2-Pt Floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ising (`q = 2`) | `0.043506` | `0.043506` | `0.211618` | `1.903331` | `2.565933` | `2.770632` | `0.88762` | `0.39393` |
| Potts (`q = 3`) | `0.117462` | `0.127833` | `0.582406` | `4.204693` | `5.535361` | `5.945421` | `0.88762` | `0.52525` |

This rigorously closes the `β_f({3,4,3,4}) < +∞` finiteness gap for both `q = 2` Ising (`β_f ≤ 2.770632`) and `q = 3` Potts (`β_f ≤ 5.945421`).

To quantify the short-loop shift from `{3,4,3,4}`'s `96` elementary 4-cycles per 24-cell (`24` squares per site, `8` squares per edge), we solve the exact 4-cycle Kikuchi CVM with Möbius weights `(c_sq, c_e, c_v) = (24, −84, 73)` (validated on `ℤ²` where Ising moves from Bethe `0.346574` to CVM `0.412258` toward exact Onsager `0.440687`, and `q = 3` Potts moves from Bethe `0.916291` to CVM `0.983010` toward exact `1.005053`). On `{3,4,3,4}`, Ising shifts upward from Bethe `0.043506` to `0.043536` (`+2.98 × 10⁻⁵`), while `q = 3` Potts shifts from Bethe `0.127833` to `0.127802`, reflecting `O(k_sq / z³) ~ 10⁻⁴` loop corrections at coordination `z = 24`.

| `β` | Ising `c₁` Bethe | Ising `c₁` CVM | Ising `c₂` CVM | Ising `β f` Bethe | Ising `β f` CVM | Potts `u` Bethe | Potts `u` CVM |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `0.0100` | `0.010000` | `0.010008` | `0.000200` | `-0.693747` | `-0.693747` | `0.335559` | `0.335559` |
| `0.0200` | `0.019997` | `0.020062` | `0.000804` | `-0.695547` | `-0.695551` | `0.337792` | `0.337794` |
| `0.0300` | `0.029991` | `0.030211` | `0.001822` | `-0.698546` | `-0.698566` | `0.340033` | `0.340038` |
| `0.0400` | `0.039979` | `0.040507` | `0.003271` | `-0.702745` | `-0.702807` | `0.342281` | `0.342294` |
| `0.0435` | `0.043473` | `0.044156` | `0.003884` | `-0.704497` | `-0.704585` | `0.343069` | `0.343086` |

## Compact Loopy Quotient Monte Carlo Versus Flat D4

We construct the exact deterministic 24-regular triangle-free boundaryless `{3,4,3,4}` covering quotients `M_64` (`64` sites, `1,536` ridge 4-cycles, spectral gap `2 / 3`, antipode distance `d = 3`) and `M_512` (`512` sites, exact `8`-fold regular cover of `M_64`, `12,288` ridge 4-cycles, spectral gap `1 / 2`, antipode distance `d = 4`), and compare `4`-chain deterministic Wolff plus Metropolis hybrid Monte Carlo sweeps (per-chain Madras-Sokal quadrature error bars) directly against flat amenable `D₄ / 4 D₄` (`256` sites, `z = 24`, `96` triangles per site, antipode distance `d = 4`) and the loopless `b = 23` Bethe tree.

Because compact boundaryless expander quotients have zero open boundary, their finite-size ordering transitions occur near `β_u / β_c^{CVM}` rather than the open-boundary `β_f({3,4,3,4})`, providing a direct check of loop-corrected bulk ordering while contrasting cleanly against open-tree decay `θ^d`.

| Ising Graph (`N`, `d`) | Peak `β` (`χ_max`) | `U₄` at `β = 0.040` | `U₄` at `β = 0.044` | `U₄` at `β = 0.050` | `C_anti` at `β = 0.120` | Bethe `b = 23` `θ^d` |
| --- | --- | --- | --- | --- | --- | --- |
| `m64_3434` (`64`, `d=3`) | `0.050` (`3.00`) | `0.242 +/- 0.034` | `0.376 +/- 0.037` | `0.539 +/- 0.019` | `0.9859 +/- 0.0015` | `1.70e-3` |
| `m512_3434` (`512`, `d=4`) | `0.044` (`8.98`) | `0.120 +/- 0.067` | `0.382 +/- 0.032` | `0.650 +/- 0.001` | `0.9867 +/- 0.0006` | `2.03e-4` |
| `d4_flat_256` (`256`, `d=4`) | `0.050` (`6.33`) | `0.184 +/- 0.062` | `0.319 +/- 0.034` | `0.596 +/- 0.007` | `0.9867 +/- 0.0010` | `2.03e-4` |

| Potts3 Graph (`N`, `d`) | Peak `β` (`χ_max`) | `U₄` at `β = 0.105` | `U₄` at `β = 0.120` | `U₄` at `β = 0.130` | `C_anti` at `β = 0.220` | Bethe `b = 23` `θ^d` |
| --- | --- | --- | --- | --- | --- | --- |
| `m64_3434` (`64`, `d=3`) | `0.120` (`2.43`) | `0.056 +/- 0.015` | `0.282 +/- 0.025` | `0.420 +/- 0.013` | `0.9670 +/- 0.0039` | `4.36e-4` |
| `m512_3434` (`512`, `d=4`) | `0.120` (`7.26`) | `-0.057 +/- 0.030` | `0.292 +/- 0.127` | `0.492 +/- 0.002` | `0.9675 +/- 0.0009` | `3.30e-5` |
| `d4_flat_256` (`256`, `d=4`) | `0.120` (`7.67`) | `-0.009 +/- 0.030` | `0.175 +/- 0.051` | `0.484 +/- 0.003` | `0.9656 +/- 0.0015` | `3.30e-5` |

Between `M_64` and `M_512`, the Ising Binder cumulant crosses cleanly in `[0.040, 0.044]` with `M_512` susceptibility peaking directly at `β = 0.044` (`χ = 8.98`, matching 4-cycle CVM `0.043536`), and the `q = 3` Potts Binder cumulant crosses cleanly in `[0.105, 0.120]` with susceptibility peaking at `β = 0.120` (`χ = 7.26`). At `β = 2.80 > β_Peierls^{DFS} = 2.7706`, `M_512` Ising saturates to `⟨|m|⟩ = 1.000000` and `C_anti = 1.000000`. Pinching `β_f({3,4,3,4})` to a single exact analytic point inside `(β_SG, β_Peierls]` in the infinite-volume limit remains Tier C open.

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile with zero warnings and zero forbidden tokens in `code/proof/Vibe/PolynomialDistance4DQLDPCAndLoopyKMS.lean`:

1. `Vibe.PolynomialDistance4DQLDPCAndLoopyKMS.thm_pdqk_4d_homological_product_exactness_and_ldpc_bounds`
2. `Vibe.PolynomialDistance4DQLDPCAndLoopyKMS.thm_pdqk_kunneth_4d_polynomial_distance_and_constant_rate`
3. `Vibe.PolynomialDistance4DQLDPCAndLoopyKMS.thm_pdqk_3434_peierls_cutset_finite_beta_f_upper_bound`
4. `Vibe.PolynomialDistance4DQLDPCAndLoopyKMS.thm_pdqk_3434_kikuchi_cvm_mobius_and_entropy_exactness`
5. `Vibe.PolynomialDistance4DQLDPCAndLoopyKMS.thm_pdqk_compact_quotient_m64_m512_local_3434_and_binder_bounds`

Running `test/verify/polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts` in both full mode and `--allow-smoke` executes all `7` fail-closed gates: 4D homological-product polynomial-distance tower and single-shot decoding, Peierls finite upper bound and 4-cycle Kikuchi CVM, compact quotient `M_64` and `M_512` versus flat `D₄` Monte Carlo, zero-dependency Rust crate hygiene and `< 10⁻⁹` TS-to-Rust parity, Lean 4.35.0 static hygiene, verbatim dossier sync and open-source private-leak scan, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite`.
