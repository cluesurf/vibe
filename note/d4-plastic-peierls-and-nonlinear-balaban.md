# 4D `D₄` Plastic-Constant Peierls Induction and Nonlinear Balaban Stability

This dossier documents three rigorous extensions to the 4D `D₄` Wilson lattice Yang-Mills strong-coupling mass-gap and weak-coupling Balaban stability program, building directly on [higher-block-d4-yang-mills-and-balaban-rg.md](higher-block-d4-yang-mills-and-balaban-rg.md):

1. Generalization of the enumeration-free lexicographic undecided-link decision-encoding Peierls induction from 3D `ℤ³` square plaquettes (`H³ = H + 1`) to 4D `D₄` equilateral triangular plaquettes (`8` triangles per edge, at most `2` new undecided edges per added triangle), proving exact growth ceilings `μ_{D4, Haar} = 15.73326736` (`u⁷ = u³ + 1`, slashing crude `24` by `1.53×` and `96` by `6.10×`) for Haar-surviving polymers and `μ_{D4, all} = 14¹⁴ / 13¹³ = 36.68841243` (slashing crude `96` by `2.62×` and the degree-21 plaquette-tree bound `55.72` by `1.52×`) for unrestricted connected polymers, cross-checked against exact exhaustive `F = 1..4` enumeration on `D₄` and an enumeration-free 4D `D₄` Kotecky-Preiss strong-coupling `SU(2)` mass-gap domain (`β_{KP} = 0.042`).
2. Formalization of the exact `S³` Haar covariance (`δ_{ij} / 4` via the `2T` spherical 5-design), Jensen (`J(s) ≥ 1`), and centered-score variance Dobrushin bounds on 4D `D₄` strictly sharpening naive `tanh` baselines for both `SU(2)` and `SU(3)`, paired with pure outward-rounded IEEE-754 interval multi-link contractions using the midpoint-shifted bounded-density covariance factor `Φ(1)`, exact `S³` Hadamard third-cumulant bound `|κ₃| ≤ r / 16 + r³ / 192`, exact small-ball `SU(3)` hub sensitivity certification `c_{B17, hub}` and `c_{S13, hub}`, and the sharp `su(3)` trace-projection norm bound `‖proj_{su(3)}(A)‖_F ≤ √(8/3) ‖A‖_op`. These tightenings strictly push the certified strong-coupling records past `SU(2) 0.325` / `0.323` to `0.332` (`B₁₇+S₁₃`) and `0.330` (`B₂₅+S₁₃`) and past `SU(3) 0.607` / `0.606` to `0.611` (`B₁₇+S₁₃`) and `0.610` (`B₂₅+S₁₃`), each paired with an honest dual first-fail witness one `0.001` step above.
3. Exact one-step law of total covariance with conditional-contact remainder `Cov_{μ₀}(W_C, W_D) = Cov_{μ₁}(F_C, F_D) + E_{μ₁}[F_{CD} − F_C F_D]`, denominator-coupled centered cutoff mark `H_K(1) = Z_{K+1}(F_{K+1} − F_K)`, and eligibility-change guard verified to `< 10⁻¹⁴` on a concrete 512-configuration non-Abelian `Q₈ ⊂ SU(2)` 4D `D₄` regular tetrahedron, combined with nonlinear 2-step Balaban small-field Baker-Campbell-Hausdorff (BCH) Hessian stability margins (`λ_min − K_nl δ > 0`) and large-field Peierls contour suppression (`β δ² / 2 > ln μ_{D4}`) with explicit reporting of the remaining Tier C open intermediate crossover windows `[β_c, β_UV]`.

## Artifacts and Reproducibility

- Lean `4.35.0` formalization (5 public Grade-A headline theorems, zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, zero warnings): [D4PlasticPeierlsAndNonlinearBalaban.lean](../code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean)
- Strict zero-dependency TypeScript physics engine: [d4-plastic-peierls-and-nonlinear-balaban.ts](../code/physics/d4-plastic-peierls-and-nonlinear-balaban.ts)
- Pure Rust zero-dependency outward-rounded interval certifier (`#![forbid(unsafe_code)]`, 6 unit tests): [d4-plastic-peierls-rust](../code/compute/physics/d4-plastic-peierls-rust/)
- Deterministic JSON certificates (`zero_prng: true`, `pure_interval_arithmetic: true`, `zero_unsafe_code: true`): [results-full.json](../code/compute/physics/d4-plastic-peierls-rust/results-full.json) and [results-smoke.json](../code/compute/physics/d4-plastic-peierls-rust/results-smoke.json)
- Fail-closed standalone TypeScript verifier (8 gates, 10/10 live perturbed-computation mutants killed, full mode `3.39 s` and `129.5 MB` peak RSS, plus `--allow-smoke` mode): [d4-plastic-peierls-and-nonlinear-balaban.ts](../test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts)

Reproduce the Rust unit suite, full pure-interval certification, Lean `4.35.0` proof check, and fail-closed TypeScript verifier from the repository root:

```bash
cargo test --release --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml -- --full --out code/compute/physics/d4-plastic-peierls-rust/results-full.json
lake --dir code/proof build Vibe.D4PlasticPeierlsAndNonlinearBalaban
npx tsx --no-warnings=ExperimentalWarning test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts
```

## Part 1: 4D `D₄` Triangular Plastic-Constant Peierls Induction

### Exact `D₄` Triangular Incidence and Finite-Potential Recurrence

Direct `decide` verification on `Vibe.Base.D4.root24` proves that every nearest-neighbor `D₄` edge `(0, r)` has exact `8` incident equilateral triangles (`192` ordered origin-incident pairs, `96` undirected origin-incident triangles, `32` triangles per site) and every equilateral `D₄` triangle belongs to exact `3` regular `D₄` tetrahedra (`K₄`, minimal Haar-surviving polymer size `F_min = 4`). When deciding the remaining `8 − c` incident triangles around an active undecided edge of current valence `c ∈ {1, ..., 8}`, each newly added triangle contains `3` edges (one of which is the active parent edge) and therefore introduces at most `2` new undecided edge incidences. Assigning multiplicative edge potential `h(c) = H^c` (`H ≥ 1`), adding a new triangle multiplies the remaining potential bound by `z H²` regardless of whether its other two edges are brand new (`H¹ · H¹`) or already present (`H^{c+1} = H · H^c`).

Starting from a root triangle (`3` undecided edges of valence `1`, initial potential `H³`), structural induction on the decision horizon proves `dppnbBranchSum allowEmpty z N cs ≤ H^{cs.sum}` for every finite horizon `N` and every valid edge queue `cs`:

- Haar-surviving polymers (every edge has valence `≥ 2`, so `c = 1` requires `m ∈ {1, ..., 7}`): `(1 + w)⁷ − 1 ≤ H` and `(1 + w)^{8 − c} ≤ H^c` for `c = 2, ..., 8` where `w = z H²`. Setting `u = 1 + w`, the two binding constraints are `c = 1` (`u⁷ − 1 ≤ H`) and `c = 2` (`u³ ≤ H`), whose exact global optimum is the unique root `u_* > 1` of the septic-cubic plastic-type equation `u⁷ = u³ + 1`:
  - `u_* = 1.1381818611`, `H_* = u_*³ = 1.4744667392`, `H_*³ = 3.205568`, `z_* = 0.0635595885`, `μ_{D4, Haar} = 1 / z_* = 15.73326736`, `ln μ_{D4, Haar} = 2.75577741`.
  - Slashes crude 24-cell coordination `24` (`ln 24 = 3.1781`) by `1.53×` and crude origin-triangle degree `96` (`ln 96 = 4.5643`) by `6.10×`.
- Unrestricted connected edge-sharing polymers (valence `≥ 1`, needed for arbitrary large-field Balaban contours): `(1 + w)⁷ ≤ H` yields the exact rational Fuss-Catalan optimum at `u = 14/13`, `w = 1/13`:
  - `H = (14/13)⁷ = 1.67993618`, `H³ = 4.741092`, `z = 13¹³ / 14¹⁴ = 0.02725656`, `μ_{D4, all} = 14¹⁴ / 13¹³ = 36.68841243`, `ln μ_{D4, all} = 3.60246097`.
  - Slashes crude `96` by `2.62×` (`−21.07%` in `ln μ`) and beats the degree-21 plaquette-graph tree bound `21²¹ / 20²⁰ = 55.7193` by `1.52×`.

### Exhaustive `D₄` Enumeration Cross-Check (`F = 1..4`) and Kotecky-Preiss Domain

Independent Redelmeier enumeration of all connected edge-sharing triangular polymers containing the canonical root triangle `([0,0,0,0], [1,0,1,0], [1,1,0,0])` on 4D `D₄` agrees identically in Rust and TypeScript and obeys `N_F ≤ H³ μ^{F − 1}` strictly at every size:

| Size `F` | Exact `N_all(F)` | `H_all³ μ_{D4, all}^{F − 1}` | Exact `N_Haar(F)` | `H_Haar³ μ_{D4, Haar}^{F − 1}` |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1 | 4.74 | 0 | 3.21 |
| 2 | 21 | 173.94 | 0 | 50.43 |
| 3 | 486 | 6,381.70 | 0 | 793.49 |
| 4 | 11,941 | 234,134.34 | 3 | 12,484.23 |

Combining `μ_{D4, Haar}` (`z_* = 0.063560`, `H_*³ = 3.205568`) with `L⁸` Finner hypergraph Hölder (`E_{SU(2)}[φ⁸] = C₄ / 4⁴ = 7/128`) certifies the enumeration-free 4D `D₄` strong-coupling `SU(2)` Kotecky-Preiss cluster-expansion condition `6 R_* < a` (`a = 0.25`, `δ = 0.05`) up to `β_{KP} = 0.042` (`M_up = 0.041949 < z_*`, `6 R_* = 0.231960 < 0.25`, margin `0.018040`, plaquette-graph mass gap `≥ 0.05`), with honest first-fail at `β = 0.043`.

## Part 2: Centered-Score `S³` / `SU(3)` Dobrushin and Multi-Link Threshold Push

### Single-Link TV Comparison on 4D `D₄`

The `2T` spherical 5-design (`Vibe.Base.BinaryTetrahedral.hurwitz2T`) certifies exact zero mean and isotropic Haar covariance `∫_{S³} u_i u_j dH = δ_{ij} / 4`, while the exact Hadamard product `2 I₁(κ) / κ = ∏ (1 + κ² / j_{1,n}²)` gives global linear-tilt variance `Var_{π_s}(u · v) ≤ (1/4) ‖v‖²`. On `SU(3)`, the exact Frobenius diameter `diam_F(SU(3)) = 3` gives `E_{Haar}[(Δφ)²] ≤ 1/6`. Across all 16 unfixed neighbors (or `4 + 4 √7 ≈ 14.583` under 1D axial gauge):

| Gauge Group and Bound | Certified `β_c` | Dual First-Fail `β_fail` |
| --- | ---: | ---: |
| `SU(2)` naive likelihood-ratio `16 tanh(β)` | 0.062 | 0.063 |
| `SU(2)` 4D `D₄` centered-score `8 β e^{4 β}` | 0.087 | 0.088 |
| `SU(2)` exact Hadamard global variance `8 β` (unfixed) | 0.124 | 0.125 |
| `SU(2)` exact Hadamard global variance (1D axial) | 0.137 | 0.138 |
| `SU(3)` naive likelihood-ratio `16 tanh((√3 / 2) β)` | 0.072 | 0.073 |
| `SU(3)` 4D `D₄` centered-score `(8 / √6) β e^{4 β}` (unfixed) | 0.160 | 0.161 |
| `SU(3)` 4D `D₄` centered-score (1D axial) | 0.170 | 0.171 |

### Pure-Interval Multi-Link `SU(2)` and `SU(3)` Push Past Prior Records

Two new exact algebraic tightenings sharpen `SU(2)` (`S³` 4,096-bin pure-interval spectral-gap Cholesky on `κ ∈ [0, 1.25]`, `μ ≥ 2.999`, `min_iv_pivot_lo = 7.711e−4 > 0`, `a13_bins = 2,000`):

- Midpoint-shifted bounded-density covariance factor `Φ(t) ≤ Φ(1) = 1/4 + η (1/8 + 1 / (4 √μ))` for `t = 1/Z ∈ [e^{−ω}, 1]` whenever `η / (4 √μ) ≤ (e^ω + 1) / 8`, replacing the looser `1/4 + η(1 + 2 η)/((1 + η) μ)`.
- Exact Hadamard `S³` third-cumulant bound `|D³ log Z(S)[v, w, z]| ≤ r / 16 + r³ / 192` (`≈ 0.211` at `r = 7 β` vs crude `0.5`) paired with exact `3 β r₂(β) c < 3 β c²`.

Two new exact sharpenings upgrade 100% pure outward-rounded interval `SU(3)` (`K = 2` Peter-Weyl, `dim = 155`, `2,697,897` pure-interval Hermitian Cholesky passes with `global_min_iv_pivot_lo = 1.865e−5 > 0`, zero `f64`-anchored steps):

- Direct pure-interval small-ball hub sensitivity certification `c_{B17, hub}` and `c_{S13, hub}` simultaneously with Witten-Schrodinger spectral gaps `μ_{B17, hub}` and `μ_{S13, hub}` on the actual Frobenius hub balls `‖H_*‖_F ≤ h_{frob, B17}` and `≤ h_{frob, S13}`.
- Exact sharp trace-projection norm bound `‖proj_{su(3)}(A)‖_F ≤ √(8/3) ‖A‖_op` (`1.632993 < √3 = 1.732051`), proved by convexity of `3(s₁² + s₂² + s₃²) − (s₁ + s₂ + s₃)² ≤ 8` on `[−1, 1]³` (with equality at `diag(i, i, −i)`).

Exact certified multi-link ceilings and dual first-fail witnesses (synced verbatim to `results-full.json`):

| Gauge Group and Block | Prior Record | New Certified `β_c` | `ρ_hi(β_c)` | Mass Gap `m_D ≥` | Dual First-Fail `β_fail` | `ρ_hi(β_fail)` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `SU(2)` `B₂₅(U) + S₁₃(R)` | 0.323 | **0.330** (`+0.007`) | 0.993643 | 0.003189 | 0.331 | 1.004915 |
| `SU(2)` `B₁₇(U) + S₁₃(R)` | 0.325 | **0.332** (`+0.007`) | 0.998269 | 0.000866 | 0.333 | 1.009352 |
| `SU(3)` `B₂₅(U) + S₁₃(R)` | 0.606 | **0.610** (`+0.004`) | 0.999192 | 0.000404 | 0.611 | 1.009297 |
| `SU(3)` `B₁₇(U) + S₁₃(R)` | 0.607 | **0.611** (`+0.004`) | 0.992082 | 0.003975 | 0.612 | 1.003255 |

## Part 3: Conditional-Contact Bookkeeping and Nonlinear Balaban Stability

### Exact `Q₈ ⊂ SU(2)` Tetrahedron Bookkeeping and Eligibility Guard

On the 4D `D₄` regular tetrahedron (`4` vertices, `6` edges, `3` spanning-tree edges fixed to identity, `3` physical links in the non-Abelian quaternion group `Q₈ ⊂ SU(2)`, `512` exact configurations at `β = 0.4`, blocking map `M(U₁, U₂, U₃) = U₁ U₂` into `8` coarse buckets of `64` fine configurations each):

- Exact law of total covariance with conditional contact `H_{CD} = F_{CD} − F_C F_D`: `Cov_{μ₀}(W_C, W_D) = 0.002639407432`, `Cov_{μ₁}(F_C, F_D) = −0.001192543246`, `E_{μ₁}[H_{CD}] = +0.003831950678` (strictly nonzero and opposite in sign to the coarse covariance), identity residual `8.67e−19 < 10⁻¹³`.
- Exact denominator-coupled centered cutoff mark across shifted small-field masks (`301` eligible configurations at scale `K` vs `37` at scale `K + 1`, symmetric difference `264`, `κ_K = 1.0`, `κ_{K+1} = 1.05`, `c_K = 0.8`): `H_K(1) = (N_{K+1} − c_K N_K) − F_K (Z_{K+1} − c_K Z_K) = 27.663586118280`, matching `Z_{K+1}(F_{K+1} − F_K) = 27.663586118280` (`F_K = 0.453934`, `F_{K+1} = 0.779111`) with residual `3.55e−15 < 10⁻¹²`.
- Eligibility-change guard negative control: shifting the cutoff mask without denominator centering yields `H_K^{naive} = −77.629889269470`, injecting an exact denominator bias `|F_K (Z_{K+1} − c_K Z_K)| = 105.293475387752` that the eligibility guard detects and rejects.

### Nonlinear 2-Step Balaban Small-Field Stability and Large-Field Peierls Suppression

Exact complex matrix-exponential evaluation of the triangular Wilson plaquette `1 − (1/N) Re Tr(e^{A₁} e^{A₂} e^{A₃})` across `δ ∈ {0.002, 0.01, 0.03, 0.08, 0.15}` confirms the all-orders BCH remainder envelope `|S_p(A) − (1/(2N)) ‖(d₁ A)_p‖_F²| ≤ (9/2) δ³ / (1 − 3 δ / 4)` and cubic commutator coefficient `−(1/(2N)) Re Tr(([A₁,A₂]+[A₁,A₃]+[A₂,A₃]) F₁)` for both `SU(2)` and `SU(3)` (for instance at `δ = 0.01`, `SU(2)` remainder is `8.14e−7 ≤ 4.53e−6` with cubic residual `1.37e−8`, and `SU(3)` remainder is `8.12e−8 ≤ 4.53e−6` with cubic residual `1.08e−9`). Summing over the exact `8` triangles incident to every `D₄` edge gives `K_nl(δ) = 36 / (1 − 3 δ / 4)`:

- Optical 2-step `4⁴ → 2⁴ → 1⁴` `D₄` block (`λ_eff^{(2)} = 3.0`, quadratic action eigenvalue `1.5`, `δ_* = 0.020`): `K_nl(δ_*) = 36.548223`, verified strictly positive nonlinear Hessian margin `1.5 − K_nl δ_* = 0.769036 > 0` (`51.27%` coercivity preserved).
- Isolated 24-cell `73 → 24 → 8` Hurwitz-ordered 2-step Schur complement (`λ_min: 0.046072 → 0.054285 → 0.058423 > 4/1057 = 0.003784`, quadratic action `0.029211`, `δ_* = 0.0004`): `K_nl(δ_*) = 36.010803`, verified strictly positive nonlinear margin `0.014807 > 0` (`50.69%` coercivity preserved). Omitting one spanning-tree edge breaks coercivity via an exact zero mode (`λ_min < 10⁻¹²`).
- Large-field Peierls contour suppression `β δ² / 2 > ln μ_{D4}` with `δ(β) = c₀ √(ln β / β)` and `c₀² = 2 (ln μ + 1)` on the `δ_* = 0.020` small-field ball:
  - Unrestricted connected `μ_{D4, all} = 36.6884` (`ln μ = 3.6025`): `β_UV = 289,393` for `SU(2)` (rate `54.28` per large-field plaquette, `−18.62%` vs crude `ln 96` threshold `355,606`) and `β_UV = 434,090` for `SU(3)` (rate `56.14`).
  - Haar-surviving `μ_{D4, Haar} = 15.7333` (`ln μ = 2.7558`): `β_UV = 232,004` (`−34.76%` vs crude `ln 96`).
- Explicit remaining Tier C open intermediate crossover windows: `[0.332, 289393]` for `SU(2)` and `[0.611, 434090]` for `SU(3)`.

## Machine-Checked Lean `4.35.0` Headline Theorems

All five `public` headline theorems live in [D4PlasticPeierlsAndNonlinearBalaban.lean](../code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean) and compile cleanly under Lean `v4.35.0` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_d4_triangular_plastic_peierls_induction`
2. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_s3_centered_score_haar_variance_and_multilink_dobrushin`
3. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_total_covariance_conditional_contact_and_cutoff_mark`
4. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_nonlinear_small_field_balaban_hessian_stability`
5. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_d4_large_field_peierls_suppression_and_crossover_honesty`

## Epistemic Scope Ledger

- Tier A (Unconditional machine-checked theorems in Lean `4.35.0`): All five `thm_dppnb_*` theorems covering exact `D₄` triangular incidence, constructive finite-horizon decision-encoding Peierls induction for both Haar-surviving and unrestricted polymers, rational `μ_{D4}` and KP `SU(2)` bounds, `2T` `S³` Haar covariance `δ_{ij}/4`, Jensen and centered-score TV sharpening, `Φ(t) ≤ Φ(1)`, `‖proj_{su(3)}(A)‖_F² ≤ 8/3`, Weitz decay and rational CW pass/fail certificates, arbitrary finite-probability-space law of total covariance with conditional contact and centered cutoff mark, nonlinear small-field BCH Hessian stability margins and 2-step harmonic-resistance law, large-field Peierls contour suppression, and the crossover-window honesty obstruction.
- Tier B (100% deterministic zero-PRNG pure outward-rounded interval Rust and standalone TS verification): Exact `F = 1..4` `D₄` Redelmeier enumeration, pure-interval `SU(2)` (`0.332` / `0.330`) and `SU(3)` (`0.611` / `0.610`) multi-link push with dual first-fails, exact `512`-config `Q₈` tetrahedron bookkeeping and eligibility guard, exact `SU(2)` and `SU(3)` BCH matrix-exponential and 24-cell Schur audits, `6/6` Rust unit tests, and the 8-gate standalone TypeScript verifier killing `10/10` live perturbed-computation mutants.
- Tier C (Explicitly open and NOT proved here): All-scale `k → ∞` non-Abelian non-zero-background (`A_bg ≠ 0`) Balaban RG iteration, unconditional bridging of the remaining intermediate crossover windows (`[0.332, 289393]` for `SU(2)` and `[0.611, 434090]` for `SU(3)`, `intermediate_crossover_unconditionally_bridged: false`), infinite-volume weak-* thermodynamic limit passage, continuum scaling `a → 0⁺`, and the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem (`continuum_4d_ym_mass_gap_proved: false`).
