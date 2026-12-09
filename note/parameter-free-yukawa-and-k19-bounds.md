# Parameter-Free Yukawa Bounds and Discrete Pell Shell Selection

This technical dossier documents the exact mathematical, numerical, and formally verified resolution of two open parameter-counting questions in Vibe Theory: whether Standard Model Yukawa couplings can arise with zero free parameters at `SL(2, ℤ)` orbifold fixed points, and whether the discrete `{3,4,3,4}` hyperbolic electroweak shell `k*_tot = 19` arises without continuous tuning.

The answer to both questions is split cleanly between exact no-go obstructions and discrete structural selections. Zero continuous parameters cannot reproduce three distinct nonzero fermion generations with `J_CP ≠ 0` at any `SL(2, ℤ)` fixed point (`zero_free_param_sm_yukawas = false`), and bare `{3,4,3,4}` geometry alone does not select `k = 19` without a stabilizing bulk sector (`zero_free_param_k19_from_bare_geometry = false`). At the same time, the algebraic Koide relation `Q = 2/3` holds to `3.3 × 10⁻⁶` on PDG 2024 charged leptons, a single small modular departure `|τ − ω| ≈ 0.010` to `0.023` generates the `1 : |u| : |u|²` hierarchy and exact CKM CP violation inside genuinely `A₄`-covariant modular-weight-homogeneous superpotentials with purely real couplings and `dof = 0`, the `{3,4,3,4}` Pell warp factor `λ_R = 3 + 2√2` isolates `k = 19` as the unique integer shell in the viable `[3 TeV, 15 TeV]` window, and small integer-quantized topological fluxes under a postulated `m_Φ² = m_bulk_num / 24` quantization ansatz lock `k*_tot = 19` with zero continuous tuning (`integer_flux_locks_k19_without_continuous_tuning = true`).

All numerical results below match [`results-full.json`](../code/compute/physics/parameter-free-yukawa-k19-rust/results-full.json) verbatim, are reproduced independently by the zero-dependency Rust crate [`src/main.rs`](../code/compute/physics/parameter-free-yukawa-k19-rust/src/main.rs) (`7.83 ms` full release run, `7/7` debug and `7/7` release unit tests) and the strict TypeScript reference [`parameter-free-yukawa-and-k19-bounds.ts`](../code/physics/parameter-free-yukawa-and-k19-bounds.ts), are verified fail-closed to `< 10⁻⁹` parity with `10/10` live perturbed-computation mutants killed by [`test/verify/parameter-free-yukawa-and-k19-bounds.ts`](../test/verify/parameter-free-yukawa-and-k19-bounds.ts), and are backed by five constructive Lean 4.35.0 theorems in [`ParameterFreeYukawaAndK19Bounds.lean`](../code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean).

## Executive Verdict

| Question | Candid Result | Epistemic Status |
| --- | --- | --- |
| Can zero-parameter `SL(2, ℤ)` fixed points (`τ = i`, `ω`, `i∞`) produce three distinct nonzero fermion generations and `J_CP ≠ 0`? | **No** (`zero_free_param_sm_yukawas = false`). All **18 out of 18** audited fixed-point-specific zero-parameter `A₄` (weights `2, 4, 6`) and `S₄` (weight `2` doublet) textures (each verified rank-3 and non-degenerate at generic `τ_gen = 0.23 + 1.17 i`) suffer exact rank collapse (`det = 0`) or exact spectral degeneracy, separated from `3` universally skew-symmetric `S₄` triplet controls (`det = 0` everywhere). Generalized CP forces `det [H₁, H₂] = 0` and `J_CP = 0` at every fixed point. | Proven algebraically (Lean Theorems 1 and 2) and numerically (`< 10⁻¹⁶`) |
| Where does a parameter-free algebraic mass relation hold versus fail? | Exact `ℤ₃` circulant Koide `Q = 2/3` matches charged leptons to `9.23 × 10⁻⁶` (baseline `m_τ = 1776.86 MeV`, `Q = 0.6666605`) and `3.30 × 10⁻⁶` (PDG 2024 `m_τ = 1776.93 MeV`, `Q = 0.6666645`), but fails on up-type quarks (`Q_u = 0.84894`, `27.34%` deviation) and down-type quarks (`Q_d = 0.73143`, `9.71%` deviation). | Proven algebraically (Lean Theorem 3) and audited against PDG 2024 |
| What is the exact-count (`dof = 0`) `A₄`-covariant parameter structure for charged leptons and quark CKM plus CP violation? | Departing slightly from `τ = ω` produces exact `1 : |u| : |u|²` singular-value scaling inside genuinely `A₄`-covariant weight-homogeneous contractions (`S` and `T` covariance verified to `≤ 7.11 × 10⁻¹⁴` on `M_e`, `M_u`, `M_d`). Pure `(Re τ, Im τ)` (`n_params = 2`, `n_obs = 2`, `dof = 0`, all couplings `1`) gives `4.53%` / `9.71%` charged-lepton residuals. Fixing `Re τ = −1/2` and varying `(Im τ, α₂)` (`n_params = 2`, `n_obs = 2`, `dof = 0`, `max/min = 1.13`) fits leptons to `1.48 × 10⁻⁸`. An `8`-param (`n_obs = 8`, `dof = 0`) gCP-conserving `A₄` quark model (`M_u` weight `(2,4,6)`, `M_d` weight `(6,6,4)`, all `6` couplings real, CP purely from fundamental-domain `τ`) fits all `8` quark observables to `1.89 × 10⁻⁸` RMS (candidly requiring bare coupling ratios `2.29 × 10³` in `u`, `1.21 × 10³` in `d`, `1.49 × 10⁵` combined). Sharing the exact same `τ` with charged leptons (`n_params = 10`, `n_obs = 10`, `dof = 0`, lepton `max/min = 6.66`) fits all `10` observables to `1.83 × 10⁻⁸` RMS. | Proven scaling bounds (Lean Theorem 4), live `S`/`T` covariance audit, and exact-count fits |
| Does bare `{3,4,3,4}` geometry force `k*_tot = 19` with zero parameters? | **No** (`zero_free_param_k19_from_bare_geometry = false`). However, the Pell warp factor `λ_R = 3 + 2√2` makes `k = 19` the unique integer shell in `(3 TeV, 15 TeV)` (`Λ_IR(19) = 6,935.54 GeV`), and under the postulated quantization ansatz `m_Φ² = m_bulk_num / 24` with fixed `v_k = 1` in Planck units, small integer fluxes `(n_UV, n_IR, m_bulk_num)` lock `k*_tot = 19` with zero continuous tuning (`integer_flux_locks_k19_without_continuous_tuning = true`, `9/1,728` total hits, `5/540` coprime UV-gt-IR hits). | Proven Pell uniqueness (Lean Theorem 5) and exhaustive `1,728`-triple BVP scan |

## Part 1: Exhaustive Fixed-Point Audit and Koide Contrast

### Live Modular Form Covariance

Using convergent Dedekind `η(τ)` and Jacobi theta `q`-series, we evaluate `A₄` modular forms of weights `k = 2, 4, 6` and `S₄` modular forms of weight `k = 2` at `τ = i`, `τ = ω = −1/2 + i√3/2`, and the cusp approach `τ = 3 i` (with exact cusp textures evaluated at `τ = 20 i`, where `|q^{1/3}| = 6.4 × 10⁻¹⁹`).

| Modulus | `τ` | `|q|` | `η` `S` Err | `A₄ Y^{(2)}` `S` Err | `A₄ Y^{(2)}` `T` Err | `A₄ Y^{(4)}` `S` Err | `A₄ Y^{(6)}` `S` Err | `S₄` Max Err | `|Y^{(4)}_1|` | `|Y^{(6)}_1|` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tau_i` | `i` | `1.867 × 10⁻³` | `0.0` | `4.68 × 10⁻¹⁶` | `1.78 × 10⁻¹⁶` | `7.17 × 10⁻¹⁶` | `4.94 × 10⁻¹⁶` | `3.33 × 10⁻¹⁶` | `1.455763` | `1.15 × 10⁻¹⁵` |
| `tau_omega` | `−1/2 + i√3/2` | `4.333 × 10⁻³` | `1.39 × 10⁻¹⁷` | `5.98 × 10⁻¹⁶` | `4.58 × 10⁻¹⁶` | `8.95 × 10⁻¹⁶` | `1.57 × 10⁻¹⁵` | `2.63 × 10⁻¹⁶` | `4.44 × 10⁻¹⁶` | `2.881541` |
| `tau_near_cusp_3i` | `3 i` | `6.512 × 10⁻⁹` | `1.11 × 10⁻¹⁶` | `9.20 × 10⁻¹⁶` | `6.86 × 10⁻¹⁸` | `7.45 × 10⁻¹⁵` | `6.05 × 10⁻¹⁴` | `1.78 × 10⁻¹⁵` | `1.000002` | `0.999997` |

### Zero-Parameter Fixed-Point Yukawa Obstruction Matrix

To prove that every counted obstruction is genuinely fixed-point-specific rather than an algebraic identity across moduli space, we first evaluate all seven textures at the generic interior control point `τ_gen = 0.23 + 1.17 i`. Exactly **6 out of 7** textures are full-rank and non-degenerate at `τ_gen` (`|det M| ≥ 1.0185`, `min_gap_ratio ≥ 0.0419`), while the seventh (`S4_W2_triplet_bilinear`, the `3' × 3' → 3'` antisymmetric bilinear) satisfies `det M = 0` identically for every `τ ∈ ℍ` (`|det M(τ_gen)| = 6.94 × 10⁻¹⁸`) and is therefore separated out as a universally skew-symmetric control.

Across all three `SL(2, ℤ)` fixed points (`τ = i`, `τ = ω`, `τ = i∞`) and all six generically unobstructed textures (`A₄` weight-2 circulant, weight-2 Weinberg, weight-4 circulant, weight-6 first and second triplet circulants, and `S₄` weight-2 doublet bilinear), **18 out of 18** fixed-point-specific textures are obstructed, with maximum commutator determinant `|det [H₁, H₂]| ≤ 8.24 × 10⁻⁴⁴` and maximum physical Jarlskog invariant `|J_CP| ≤ 1.80 × 10⁻¹⁷`:

| Fixed Point | Texture | Group | Weight | Normalized Singular Values | `|det M|` | `|det [H₁, H₂]|` | Obstruction |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `tau_i` | `A4_W2_circulant` | `A₄` | `2` | `(2.37 × 10⁻¹⁶, 1, 1)` | `9.58 × 10⁻¹⁶` | `2.81 × 10⁻⁴⁵` | Rank collapse and degeneracy |
| `tau_i` | `A4_W2_weinberg` | `A₄` | `2` | `(1.78 × 10⁻¹⁶, 1, 1)` | `1.83 × 10⁻¹⁵` | `2.81 × 10⁻⁴⁵` | Rank collapse and degeneracy |
| `tau_i` | `A4_W4_circulant` | `A₄` | `4` | `(2.18 × 10⁻¹⁶, 3.00 × 10⁻¹⁶, 1)` | `9.33 × 10⁻¹⁷` | `6.01 × 10⁻⁴⁵` | Rank collapse and degeneracy |
| `tau_i` | `A4_W6_triplet1_circulant` | `A₄` | `6` | `(3.48 × 10⁻¹⁶, 1, 1)` | `4.15 × 10⁻¹⁵` | `3.69 × 10⁻⁴⁴` | Rank collapse and degeneracy |
| `tau_i` | `A4_W6_triplet2_circulant` | `A₄` | `6` | `(3.29 × 10⁻¹⁶, 1, 1)` | `3.95 × 10⁻¹⁵` | `8.24 × 10⁻⁴⁴` | Rank collapse and degeneracy |
| `tau_i` | `S4_W2_doublet_bilinear` | `S₄` | `2` | `(2.25 × 10⁻¹⁶, 1, 1)` | `1.86 × 10⁻¹⁵` | `0.0` | Rank collapse and degeneracy |
| `tau_omega` | `A4_W2_circulant` | `A₄` | `2` | `(1, 1, 1)` | `2.881541` | `7.63 × 10⁻⁴⁸` | Triply degenerate spectrum |
| `tau_omega` | `A4_W2_weinberg` | `A₄` | `2` | `(0.5, 0.5, 1)` | `5.763082` | `7.63 × 10⁻⁴⁸` | Doubly degenerate spectrum |
| `tau_omega` | `A4_W4_circulant` | `A₄` | `4` | `(1, 1, 1)` | `8.303279` | `2.85 × 10⁻⁴⁵` | Triply degenerate spectrum |
| `tau_omega` | `A4_W6_triplet1_circulant` | `A₄` | `6` | `(0, 0, 0)` | `2.53 × 10⁻⁴⁶` | `1.59 × 10⁻¹³⁸` | Identically zero (rank 0) |
| `tau_omega` | `A4_W6_triplet2_circulant` | `A₄` | `6` | `(1, 1, 1)` | `23.926240` | `1.24 × 10⁻⁶⁰` | Triply degenerate spectrum |
| `tau_omega` | `S4_W2_doublet_bilinear` | `S₄` | `2` | `(1, 1, 1)` | `5.763082` | `5.05 × 10⁻⁴⁸` | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W2_circulant` | `A₄` | `2` | `(1, 1, 1)` | `1.0` | `0.0` | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W2_weinberg` | `A₄` | `2` | `(0.5, 0.5, 1)` | `2.0` | `0.0` | Doubly degenerate spectrum |
| `tau_i_infty` | `A4_W4_circulant` | `A₄` | `4` | `(1, 1, 1)` | `1.0` | `0.0` | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W6_triplet1_circulant` | `A₄` | `6` | `(1, 1, 1)` | `1.0` | `0.0` | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W6_triplet2_circulant` | `A₄` | `6` | `(0, 0, 0)` | `0.0` | `0.0` | Identically zero (rank 0) |
| `tau_i_infty` | `S4_W2_doublet_bilinear` | `S₄` | `2` | `(0.5, 0.5, 1)` | `2.0` | `0.0` | Doubly degenerate spectrum |

The `3` universally skew-symmetric control rows (`S4_W2_triplet_bilinear` at `tau_i`, `tau_omega`, and `tau_i_infty`) all have `|det M| ≤ 3.10 × 10⁻¹⁷` and `|J_CP| = 0`, matching their generic-point `det M(τ_gen) = 0` identity and excluded from the `18 out of 18` fixed-point-specific count.

The vanishing of CP violation at every fixed point follows from a universal algebraic identity proven in Lean Theorem 2 (`thm_pfyk_cp_fixed_point_jarlskog_vanishing`). Whenever a unitary generalized-CP matrix `X` satisfies `Xᴴ H₁ᵀ X = H₁` and `Xᴴ H₂ᵀ X = H₂`, the commutator `C = [H₁, H₂]` obeys `Xᴴ Cᵀ X = −C`, forcing `det C = (−1)³ det C = −det C` and hence `det [H₁, H₂] = 0`. At `τ = i` and `τ = i∞`, `X = I₃`. At `τ = ω`, `X = ρ_T = diag(1, ω, ω²)` is the universal unitary matrix satisfying `ρ_Tᴴ Hᵀ ρ_T = H` simultaneously for every charged-fermion and Weinberg neutrino Hermitian squared mass matrix.

### Exact Koide Identity Versus PDG 2024 Fermion Triplets

For any mass scale `M > 0` and phase `θ₀ ∈ ℝ` with nonnegative roots `s_k(θ₀) = 1 + √2 cos(θ₀ + 2π k / 3)` (`k = 0, 1, 2`), Lean Theorem 3 (`thm_pfyk_koide_two_thirds_identity`) proves `(m₀ + m₁ + m₂) / (√m₀ + √m₁ + √m₂)² = 2/3` identically, realized by the `3 × 3` `ℤ₃`-circulant matrix `K(M, θ₀)` obeying `tr(Kᴴ K) / (tr K)² = 2/3` (numerical check max error `5.55 × 10⁻¹⁶` across 12 phases).

| Fermion Triplet | Masses Used (MeV) | Koide `Q` | Relative Deviation from `2/3` | Verdict |
| --- | --- | --- | --- | --- |
| Charged leptons (baseline `m_τ`) | `0.51099895, 105.6583755, 1776.86` | `0.66666051` | `9.23 × 10⁻⁶` | Matches `2/3` to `9.2 ppm` (predicts `m_τ = 1776.9690 MeV`, `θ₀ = 0.222230 rad`) |
| Charged leptons (PDG 2024 `m_τ`) | `0.51099895, 105.6583755, 1776.93` | `0.66666446` | `3.30 × 10⁻⁶` | Matches `2/3` to `3.3 ppm` |
| Up-type quarks `(u, c, t)` | `2.16, 1270, 172570` | `0.84893671` | `27.34%` | Fails `Q = 2/3` |
| Down-type quarks `(d, s, b)` | `4.67, 93.4, 4180` | `0.73142765` | `9.71%` | Fails `Q = 2/3` |
| Heavy quarks `(c, b, t)` | `1270, 4180, 172570` | `0.66936867` | `0.41%` | Near `2/3` empirically (not a single-charge triplet) |

Even on charged leptons, the `ℤ₃` circulant constraint supplies only one relation among three masses, leaving the overall scale `M` and phase `θ₀` unpredicted by `A₄` symmetry alone.

## Part 2: Minimal Modular Departure and Minimum Parameter Count

### Exact `1 : |u| : |u|²` Scaling Around `τ = ω`

In the unitary `ST`-eigenbasis `U_ST` diagonalizing `ρ_{ST} = ρ_S ρ_T` to `diag(1, ω, ω²)` and the Cayley departure coordinate `u = (τ − ω) / (τ − ω²)`, the rescaled weight-2 modular triplet `Ŷ(u) = (1 − u)⁻² U_STᴴ Y^{(2)}(τ)` obeys `Ŷ(ω² u) = diag(ω, ω², 1) Ŷ(u)`. By Lean Theorem 4 (`thm_pfyk_modular_departure_hierarchy_scaling`), this `ℤ₃^{ST}` harmonic charge rule forces `(Ŷ₀, Ŷ₁, Ŷ₂) = (O(u²), O(u), O(1))`, and any `ℤ₃`-graded Yukawa matrix `M(u) = diag(u², u, 1) G` obeys universal two-sided singular-value bounds `s₃ = Θ(1)`, `s₂ = Θ(|u|)`, `s₁ = Θ(|u|²)`.

Live Dedekind `η` evaluation along `τ = ω + ε e^{1.1 i}` confirms exact constant scaling coefficients across `ε ∈ [0.005, 0.10]` (`|Ŷ₁| / |u| = 3.67287` and `|Ŷ₀| / |u|² = 4.73995`), with all six rows satisfying every two-sided bound of Lean Theorem 4:

| `ε = |τ − ω|` | `|u|` | `|Ŷ₀|` | `|Ŷ₁|` | `|Ŷ₂|` | `|Ŷ₁| / |u|` | `|Ŷ₀| / |u|²` | `s₁ / s₃` | `s₂ / s₃` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.005` | `0.002879` | `3.930 × 10⁻⁵` | `0.010575` | `1.423011` | `3.672872` | `4.739945` | `2.410 × 10⁻⁵` | `0.006285` |
| `0.010` | `0.005744` | `1.564 × 10⁻⁴` | `0.021097` | `1.423011` | `3.672872` | `4.739945` | `9.590 × 10⁻⁵` | `0.012538` |
| `0.020` | `0.011429` | `6.192 × 10⁻⁴` | `0.041978` | `1.423013` | `3.672875` | `4.739945` | `3.796 × 10⁻⁴` | `0.024943` |
| `0.030` | `0.017057` | `1.379 × 10⁻³` | `0.062647` | `1.423018` | `3.672881` | `4.739945` | `8.453 × 10⁻⁴` | `0.037215` |
| `0.050` | `0.028141` | `3.754 × 10⁻³` | `0.103360` | `1.423047` | `3.672918` | `4.739945` | `2.299 × 10⁻³` | `0.061347` |
| `0.100` | `0.054893` | `1.428 × 10⁻²` | `0.201636` | `1.423323` | `3.673274` | `4.739945` | `8.719 × 10⁻³` | `0.119211` |

### Exact `A₄`-Covariant Superpotential Contractions and Exact-Count Fits

Every Yukawa matrix in the nonlinear fits below is built from genuine `A₄`-covariant, modular-weight-homogeneous superpotential contractions with left-handed doublets in the `A₄` triplet (`L, Q_L ∼ 3`) and right-handed singlets in `1 ⊕ 1' ⊕ 1''`:

- **Charged leptons `M_e(τ)` and up quarks `M_u(τ)` (`e^c, u^c ∼ (1, 1', 1'')`, row weights `(2, 4, 6)`):** Row 0 contracts `Y^{(2)}_3` to `1`, row 1 contracts `Y^{(4)}_3` to `1''`, and row 2 contracts `Y^{(6)}_{3,1}` to `1'`. Because all three rows share the same `ℤ₃^{ST}` harmonic charge `(k_i / 2 − q_i) ≡ 1 (mod 3)`, singular values scale automatically as `1 : |u| : |u|²` near `τ = ω`.
- **Down quarks `M_d(τ)` (`d^c ∼ (1, 1'', 1')`, row weights `(6, 6, 4)`):** Row 0 contracts `d_{0a} Y^{(6)}_{3,1} + d_{0b} Y^{(6)}_{3,2}` to `1`, row 1 contracts `d_{1a} Y^{(6)}_{3,1} + d_{1b} Y^{(6)}_{3,2}` to `1'`, and row 2 contracts `Y^{(4)}_3` to `1''`.
- **Canonical Kähler normalization:** Physical mass matrices `M_phys(τ) = diag((2 Im τ)^{k_i/2}) M_hol(τ)` cancel `|(-τ)^{k_i}|` under `S: τ ↦ −1/τ`, rendering all physical singular values and CKM observables strictly `SL(2, ℤ)`-invariant.

Live `S`- and `T`-covariance matrix checks at the shared fundamental-domain modulus `τ = −0.488400 + 0.886352 i` (`|τ| = 1.012005 > 1`) confirm exact modular covariance `M_hol(−1/τ) = diag((−τ)^{k_i}) M_hol(τ) ρ₃(S)ᵀ` and `M_hol(τ + 1) = ρ_R(T)* M_hol(τ) ρ₃(T)ᴴ`:

| Matrix | Row Weights | Holomorphic `S` Err | Holomorphic `T` Err | Physical SV `S` Inv Err | Physical SV `T` Inv Err |
| --- | --- | --- | --- | --- | --- |
| `M_e(τ)` | `(2, 4, 6)` | `5.35 × 10⁻¹⁵` | `4.53 × 10⁻¹⁵` | `2.13 × 10⁻¹⁴` | `2.84 × 10⁻¹⁴` |
| `M_u(τ)` | `(2, 4, 6)` | `5.98 × 10⁻¹⁶` | `2.99 × 10⁻¹⁶` | `1.21 × 10⁻¹⁶` | `4.16 × 10⁻¹⁷` |
| `M_d(τ)` | `(6, 6, 4)` | `7.11 × 10⁻¹⁴` | `5.73 × 10⁻¹⁴` | `1.42 × 10⁻¹³` | `1.42 × 10⁻¹³` |

Physical CKM `SL(2, ℤ)` invariance holds to `1.14 × 10⁻¹⁵` under `S` and `7.91 × 10⁻¹⁵` under `T`, and snapping `Re τ = −1/2` collapses `|J_CP|` to `1.39 × 10⁻¹⁸` (exact gCP vanishing).

Deterministic Nelder-Mead optimization against PDG 2024 charged-lepton mass ratios (`m_e / m_τ = 2.87585 × 10⁻⁴`, `m_μ / m_τ = 5.94635 × 10⁻²`) and quark CKM plus mass ratios (`|V_us| = 0.22501`, `|V_cb| = 0.04183`, `|V_ub| = 0.00373`, `J_CP = 3.12 × 10⁻⁵`, `m_u / m_t`, `m_c / m_t`, `m_d / m_b`, `m_s / m_b`) yields four exact-count (`dof = 0`, `n_params ≤ n_obs`) fits strictly inside the `SL(2, ℤ)` fundamental domain:

| Fit | `n_obs` | `n_params` | `dof` | Best Modulus `τ` | `|τ − ω|` | Residual / RMS | Bare Coupling `max / min` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Charged leptons pure-modulus (`α₁ = α₂ = 1`) | `2` | `2` | `0` | `−0.499993 + 0.875552 i` | `0.009527` | `4.53%` (`m_e/m_τ`), `9.71%` (`m_μ/m_τ`) | `1.00` (fixed) |
| Charged leptons CP-boundary (`Re τ = −1/2`, `α₁ = 1`) | `2` | `2` | `0` | `−0.500000 + 0.875792 i` | `0.009766` | `1.48 × 10⁻⁸` (`m_e/m_τ`), `9.63 × 10⁻⁹` (`m_μ/m_τ`) | `1.13` (`α₂ = 0.886555`, `O(1)`) |
| Quarks gCP `A₄` (`M_u` w`(2,4,6)`, `M_d` w`(6,6,4)`) | `8` | `8` | `0` | `−0.488400 + 0.886352 i` | `0.023404` | `1.89 × 10⁻⁸` all-8 RMS (`1.83 × 10⁻⁸` CKM) | `u`: `2.29 × 10³`, `d`: `1.21 × 10³`, combined: `1.49 × 10⁵` |
| Joint leptons and quarks at shared `τ` | `10` | `10` | `0` | `−0.488400 + 0.886352 i` | `0.023404` | `1.83 × 10⁻⁸` all-10 RMS (`4.66 × 10⁻¹¹` / `2.26 × 10⁻⁸` leptons) | leptons: `6.66` (`[6.657, 2.330]`, `O(1)`), quarks as above |

Candidly, `zero_free_param_sm_yukawas = false` remains mathematically unavoidable. Fixed points fail by Lean Theorems 1 and 2, breaking CP requires departing the gCP boundary via `(Re τ, Im τ)`, and while charged leptons achieve exact `dof = 0` agreement with genuinely `O(1)` couplings (`max/min = 1.13` on `Re τ = −1/2`, or `6.66` at the shared quark modulus), the exact-count `dof = 0` quark fit still requires non-`O(1)` bare coupling hierarchies (`2.29 × 10³` in the up sector, `1.21 × 10³` in the down sector, and `1.49 × 10⁵` across both sectors combined).

## Part 3: Pell Shell Selection and Integer-Flux Goldberger-Wise Scan

### Exact Hyperbolic Pell Recurrence and Unique Shell Window

The `{3,4,3,4}` single-shell horosphere warp factor `λ_R = 3 + 2√2 = 5.828427124746190` (`η_0 = ln λ_R = 1.762747174039086`) satisfies the exact Pell expansion `λ_R^n = a_n + b_n √2` with `a_n² − 2 b_n² = 1` (`0` norm error verified across `n = 0..25` in Rust and proven for all `n : ℕ` in Lean Theorem 5):

- `k = 18`: `a₁₈ = 30,122,754,096,401`, `b₁₈ = 21,300,003,689,580`, `λ_R¹⁸ = 6.024551 × 10¹³`
- `k = 19`: `a₁₉ = 175,568,277,047,523`, `b₁₉ = 124,145,519,261,542`, `λ_R¹⁹ = 3.511366 × 10¹⁴`
- `k = 20`: `a₂₀ = 1,023,286,908,188,737`, `b₂₀ = 723,573,111,879,672`, `λ_R²⁰ = 2.046574 × 10¹⁵`

For reduced Planck scale `M_Pl = 2.4353232 × 10¹⁸ GeV`, every physical electroweak IR threshold lies strictly inside the Pell bracket `λ_R¹⁹ < M_Pl / Λ_cut < λ_R²⁰`:

- `ln(M_Pl / 4,000 GeV) / η_0 = 19.3122` (LHC Run-2 KK-gluon floor)
- `ln(M_Pl / 3,742 GeV) / η_0 = 19.3500` (reference electroweak IR threshold)
- `ln(M_Pl / (4 π v_EW)) / η_0 = 19.4579` (NDA electroweak cutoff `3,094.09 GeV`)
- `ln(M_Pl / 3,000 GeV) / η_0 = 19.4754` (PDG oblique `S, T` lower bound)

| Shell `k` | `Λ_IR(k)` (GeV) | First KK Gluon `2.45 Λ_IR` (GeV) | Clears EWPT `≥ 3 TeV` | Clears LHC KK `≥ 4 TeV` | In Viable `(3, 15) TeV` Window | Tuning Proxy `(Λ_IR / v_EW)²` |
| --- | --- | --- | --- | --- | --- | --- |
| `17` | `235,604.35` | `577,230.66` | `true` | `true` | `false` | `915,629.9` |
| `18` | `40,423.32` | `99,037.12` | `true` | `true` | `false` | `26,953.6` |
| `19` | `6,935.54` | `16,992.08` | `true` | `true` | `true` | `793.4` |
| `20` | `1,189.95` | `2,915.38` | `false` | `false` | `false` | `23.4` |
| `21` | `204.16` | `500.20` | `false` | `false` | `false` | `0.69` |

Lean Theorem 5 (`thm_pfyk_pell_lambda_r_k19_unique_bracket`) proves the exact bi-implication `(3000 < M_Pl / λ_R^k ∧ M_Pl / λ_R^k < 15000) ↔ k = 19`.

### Exhaustive Integer-Flux Goldberger-Wise Scan

Under a **postulated discrete quantization ansatz** `m_Φ² = m_bulk_num / 24` (`m_bulk_num ∈ {1..12}`, `ε_Φ = √(4 + m_Φ²) − 2`, not a derived 24-cell scalar eigenvalue spectrum) and fixed IR boundary VEV `v_k = 1` in dimensionless Planck units (with `v_0 = (n_UV / n_IR) v_k` setting the classical-to-Casimir scale), we scan small integer-quantized topological fluxes `n_UV ∈ {1..12}`, `n_IR ∈ {1..12}`, and `m_bulk_num ∈ {1..12}` across all `1,728` triples (`792` with `n_UV > n_IR`, `540` coprime with `n_UV > n_IR`) in the exact discrete Goldberger-Wise plus 1-loop Casimir potential `V_tot(k)` over `k ∈ [1, 30]`:

- Total triples audited: `1,728` (`792` with `n_UV > n_IR`, `540` coprime with `n_UV > n_IR`)
- Exact `k*_tot = 19` interior-minimum hits with `V''_tot(19) > 0`: **`9 / 1,728`** (`0.5208%` of all triples, `1.1364%` of `n_UV > n_IR` triples), comprising **`5 / 540`** (`0.9259%`) distinct coprime flux branches:

| `(n_UV, n_IR, m_bulk_num)` | `v_0 / v_k` | `m_Φ²` | `ε_Φ` | `x*_cont` | `k*_GW` | `k*_tot` | `V''_tot(19)` | `|∂ ln x*/∂ ln ε_Φ|` | `|∂ ln x*/∂ ln R|` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `(3, 1, 3)` | `3` | `3 / 24 = 1/8` | `0.031010` | `18.700` | `19` | `19` | `1.281 × 10⁻⁵⁷` | `1.032` | `0.978` |
| `(6, 1, 5)` | `6` | `5 / 24` | `0.051422` | `18.728` | `19` | `19` | `2.929 × 10⁻⁵⁷` | `1.022` | `0.589` |
| `(8, 1, 6)` | `8` | `6 / 24 = 1/4` | `0.061553` | `18.234` | `19` | `19` | `6.888 × 10⁻⁵⁸` | `1.020` | `0.505` |
| `(11, 1, 7)` | `11` | `7 / 24` | `0.071634` | `18.142` | `19` | `19` | `2.535 × 10⁻⁵⁸` | `1.018` | `0.437` |
| `(12, 1, 7)` | `12` | `7 / 24` | `0.071634` | `18.831` | `19` | `19` | `6.234 × 10⁻⁵⁷` | `1.017` | `0.421` |

Candid verdict: `zero_free_param_k19_from_bare_geometry = false` because discrete flux integers `(n_UV, n_IR, m_bulk_num)` still select one branch among `1,728` quantized possibilities (hit fraction `0.52%` overall, `0.93%` coprime), while `integer_flux_locks_k19_without_continuous_tuning = true` because small integer fluxes such as `(3, 1, 3)` and `(6, 1, 5)` lock `k*_tot = 19` with positive radion curvature and `O(1)` logarithmic naturalness without any continuous parameter adjustment.

## Formal Lean 4.35.0 Verification Summary

All five constructive headline theorems in [`ParameterFreeYukawaAndK19Bounds.lean`](../code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean) compile with zero warnings, zero `sorry`, zero `axiom`, zero `native_decide`, zero bare `import Mathlib`, and zero `open Classical`:

1. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy`
2. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_cp_fixed_point_jarlskog_vanishing`
3. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_koide_two_thirds_identity`
4. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_modular_departure_hierarchy_scaling`
5. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_pell_lambda_r_k19_unique_bracket`
