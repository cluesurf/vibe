# 4D `D₄` Plastic-Constant Peierls Induction and Nonlinear Balaban Stability

This dossier documents three rigorous extensions to the 4D `D₄` Wilson lattice Yang-Mills strong-coupling mass-gap and weak-coupling Balaban stability program, building directly on [higher-block-d4-yang-mills-and-balaban-rg.md](higher-block-d4-yang-mills-and-balaban-rg.md):

1. Generalization of the enumeration-free lexicographic undecided-link decision-encoding Peierls induction from 3D `ℤ³` square plaquettes (`H³ = H + 1`) to 4D `D₄` equilateral triangular plaquettes (`8` triangles per edge, at most `2` new undecided edges per added triangle), proving exact growth ceilings `μ_{D4, Haar} = 15.73326736` (`u⁷ = u³ + 1`, slashing crude `24` by `1.53×` and `96` by `6.10×`) for Haar-surviving strong-coupling polymers and `μ_{D4, all} = 14¹⁴ / 13¹³ = 36.68841243` (slashing crude `96` by `2.62×` and the degree-21 plaquette-tree bound `55.72` by `1.52×`) for unrestricted connected polymers. Lean Theorem 1 formalizes the exact `D₄` root incidence and the abstract finite-horizon decision-tree recurrence inequality, while the `D₄` polymer-to-tree injection is verified informally and cross-checked against exact exhaustive `F = 1..4` Redelmeier enumeration on `D₄` alongside an enumeration-free 4D `D₄` Kotecky-Preiss strong-coupling `SU(2)` mass-gap domain (`β_{KP} = 0.042`).
2. Formalization of the exact `S³` Haar covariance (`δ_{ij} / 4` via the `2T` spherical 5-design), Jensen (`J(s) ≥ 1`), and centered-score variance Dobrushin bounds on 4D `D₄` strictly sharpening naive `tanh` baselines for both `SU(2)` and `SU(3)`, paired with pure outward-rounded IEEE-754 interval multi-link contractions using the midpoint-shifted bounded-density covariance factor `Φ(1)`, a rigorous pure outward-rounded interval-subdivision proof of the `S³` third-cumulant operator bound `‖D³ log Z(S)‖_op ≤ r / 16 + r³ / 192` across all `r ∈ [0, 3.0]` (`2,000` subintervals plus exact `r²`-factored near-origin power series on `[0, 0.25]`), exact small-ball `SU(3)` hub sensitivity certification `c_{B17, hub}` and `c_{S13, hub}`, and the sharp `su(3)` trace-projection norm bound `‖proj_{su(3)}(A)‖_F ≤ √(8/3) ‖A‖_op`. These tightenings strictly push the certified strong-coupling records past `SU(2) 0.325` / `0.323` to `0.332` (`B₁₇+S₁₃`) and `0.330` (`B₂₅+S₁₃`) and past `SU(3) 0.607` / `0.606` to `0.611` (`B₁₇+S₁₃`) and `0.610` (`B₂₅+S₁₃`), each paired with an honest dual first-fail witness one `0.001` step above.
3. Exact one-step law of total covariance with conditional-contact remainder `Cov_{μ₀}(W_C, W_D) = Cov_{μ₁}(F_C, F_D) + E_{μ₁}[F_{CD} − F_C F_D]`, denominator-coupled centered cutoff mark `H_K(1) = Z_{K+1}(F_{K+1} − F_K)`, and eligibility-change guard verified to `8.67e−19` / `3.55e−15` on a concrete 512-configuration non-Abelian `Q₈ ⊂ SU(2)` 4D `D₄` regular tetrahedron, combined with explicit `4⁴ → 2⁴ → 1⁴` `D₄` and 24-cell `73 → 24 → 8` 2-step Balaban Schur computations, fine-field `SU(2)` and `SU(3)` Baker-Campbell-Hausdorff (BCH) coercivity floors `c₀^{nl} = λ₀ / N − K_nl δ > 0` propagated rigorously through the variational 2-step nonlinear Schur complement (`c₂^{nl} > 0`), and large-field Peierls contour suppression using unrestricted `μ_{D4, all}` (`β δ² / N > ln μ_{D4, all}`) with explicit reporting of the remaining Tier C open intermediate crossover windows `[β_c, β_UV]`.

## Artifacts and Reproducibility

- Lean `4.35.0` formalization (5 public Grade-A headline theorems, zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, zero warnings): [D4PlasticPeierlsAndNonlinearBalaban.lean](../code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean)
- Strict zero-dependency TypeScript physics engine: [d4-plastic-peierls-and-nonlinear-balaban.ts](../code/physics/d4-plastic-peierls-and-nonlinear-balaban.ts)
- Pure Rust zero-dependency outward-rounded interval certifier (`#![forbid(unsafe_code)]`, `#![deny(warnings)]`, deterministic `BTreeMap` summation, 6 unit tests passing in both debug and release builds): [d4-plastic-peierls-rust](../code/compute/physics/d4-plastic-peierls-rust/)
- Deterministic JSON certificates (`zero_prng: true`, `pure_interval_arithmetic: true`, `zero_unsafe_code: true`): [results-full.json](../code/compute/physics/d4-plastic-peierls-rust/results-full.json) and [results-smoke.json](../code/compute/physics/d4-plastic-peierls-rust/results-smoke.json)
- Fail-closed standalone TypeScript verifier (8 gates, 10/10 live perturbed-computation mutants killed, full mode `2.06 s` and `133.8 MB` peak RSS, plus `--allow-smoke` mode): [d4-plastic-peierls-and-nonlinear-balaban.ts](../test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts)

Reproduce the Rust debug and release unit suites, full pure-interval certification, Lean `4.35.0` proof check, and fail-closed TypeScript verifier from the repository root:

```bash
cargo test --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml
cargo test --release --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml -- --full --out code/compute/physics/d4-plastic-peierls-rust/results-full.json
lake --dir code/proof build Vibe.D4PlasticPeierlsAndNonlinearBalaban
npx tsx --no-warnings=ExperimentalWarning test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts
```

## Part 1: 4D `D₄` Triangular Plastic-Constant Peierls Induction

### Exact `D₄` Triangular Incidence and Finite-Potential Recurrence

Direct `decide` verification on `Vibe.Base.D4.root24` proves that every nearest-neighbor `D₄` edge `(0, r)` has exact `8` incident equilateral triangles (`192` ordered origin-incident pairs, `96` undirected origin-incident triangles, `32` triangles per site) and every equilateral `D₄` triangle belongs to exact `3` regular `D₄` tetrahedra (`K₄`, minimal Haar-surviving polymer size `F_min = 4`). When deciding the remaining `8 − c` incident triangles around an active undecided edge of current valence `c ∈ {1, ..., 8}`, each newly added triangle contains `3` edges (one of which is the active parent edge) and therefore introduces at most `2` new undecided edge incidences. Assigning multiplicative edge potential `h(c) = H^c` (`H ≥ 1`), adding a new triangle multiplies the remaining potential bound by `z H²` regardless of whether its other two edges are brand new (`H¹ · H¹`) or already present (`H^{c+1} = H · H^c`).

Starting from a root triangle (`3` undecided edges of valence `1`, initial potential `H³`), structural induction on the decision horizon proves the abstract decision-tree inequality `dppnbBranchSum allowEmpty z N cs ≤ H^{cs.sum}` for every finite horizon `N` and every valid edge queue `cs` (Lean Theorem 1 formalizes the `D₄` root incidence and this abstract decision-tree recurrence; the injective encoding of 4D `D₄` polymers into this decision tree is verified informally and cross-checked against exact exhaustive Redelmeier enumeration for `F = 1..4`):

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
- Pure outward-rounded interval-subdivision proof of the `S³` third-cumulant operator bound `‖D³ log Z(S)‖_op ≤ r / 16 + r³ / 192` (`≈ 0.211` at `r = 7 β` vs crude `0.5`) paired with exact `3 β r₂(β) c < 3 β c²`. By Banach's theorem on symmetric trilinear forms on `ℝ⁴` and the radial trilinear envelope `|g'''(r) a³ + 3 h₂(r) a (1 − a²)| ≤ max(|g'''(r)|, |3 h₂(r)|)` proved in Lean Theorem 2 (`h₂(r) = (g''(r) − g'(r)/r)/r`), the Rust and TypeScript interval engines prove continuously over ALL of `r ∈ [0, 3.0]` that both `|g'''(r)| ≤ r / 16 + r³ / 192` and `|3 h₂(r)| ≤ r / 16 + r³ / 192`: on `[0, 0.25]` via exact `r²`-factored Bessel power series with zero `0/0` cancellation (`near_psi_r2_lo = 2.544e−3 > 0`, `near_phi_r2_lo = 1.220e−2 > 0`), and on `[0.25, 3.0]` across `2,000` outward-rounded subintervals (`k3_interval_proof_certified = true`, minimum subinterval margin `7.787e−4 > 0`).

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

- Exact law of total covariance with conditional contact `H_{CD} = F_{CD} − F_C F_D`: `Cov_{μ₀}(W_C, W_D) = 0.002639407432`, `Cov_{μ₁}(F_C, F_D) = −0.001192543246`, `E_{μ₁}[H_{CD}] = +0.003831950678` (strictly nonzero and opposite in sign to the coarse covariance), identity residual `8.6736e−19` (synced verbatim with `results-full.json`).
- Exact denominator-coupled centered cutoff mark across shifted small-field masks (`301` eligible configurations at scale `K` vs `37` at scale `K + 1`, symmetric difference `264`, `κ_K = 1.0`, `κ_{K+1} = 1.05`, `c_K = 0.8`): `H_K(1) = (N_{K+1} − c_K N_K) − F_K (Z_{K+1} − c_K Z_K) = 27.663586118280`, matching `Z_{K+1}(F_{K+1} − F_K) = 27.663586118280` (`F_K = 0.453934`, `F_{K+1} = 0.779111`) with residual `3.5527e−15 < 10⁻¹²`.
- Eligibility-change guard negative control: shifting the cutoff mask without denominator centering yields `H_K^{naive} = −77.629889269470`, injecting an exact denominator bias `|F_K (Z_{K+1} − c_K Z_K)| = 105.293475387752` that the eligibility guard detects and rejects.

### Nonlinear 2-Step Balaban Small-Field Stability and Large-Field Peierls Suppression

Exact complex matrix-exponential evaluation of the triangular Wilson plaquette `1 − (1/N) Re Tr(e^{A₁} e^{A₂} e^{A₃})` across `δ ∈ {0.002, 0.01, 0.03, 0.08, 0.15}` confirms the all-orders BCH remainder envelope `|S_p(A) − (1/(2N)) ‖(d₁ A)_p‖_F²| ≤ (9/2) δ³ / (1 − 3 δ / 4)` and cubic commutator coefficient `−(1/(2N)) Re Tr([A₁, A₂] F₁)` for both `SU(2)` and `SU(3)` (at `δ = 0.01`, `SU(2)` remainder is `8.14e−7 ≤ 4.53e−6` with cubic residual `1.37e−8`, and `SU(3)` remainder is `8.12e−8 ≤ 4.53e−6` with cubic residual `1.08e−9`). Working in the unified Lie-algebra Killing norm `‖X‖_K² = (1/2) ‖X‖_F²` where `S_p^{(2)}(A) = (1/N) ‖(d₁ A)_p‖_K²` (`‖X‖_op = ‖X‖_K` for `SU(2)` and `‖X‖_op ≤ (2/√3) ‖X‖_K` for `SU(3)`, proved in Lean Theorem 4) and summing over the exact `8` triangles incident to every `D₄` edge gives `K_nl^{SU(2)}(δ) = 36 / (1 − 3 δ / 4)` and `K_nl^{SU(3)}(δ) = 16 √3 / (1 − (√3 / 2) δ)`. Rather than subtracting fine-field BCH remainders from coarse linearized Schur eigenvalues, nonlinear small-field coercivity `c₀^{nl} = λ₀ / N − K_nl(δ_*) δ_* > 0` is certified directly at the fine-field eigenvalue `λ₀` and propagated rigorously through the variational 2-step nonlinear Balaban Schur complement via the exact harmonic-resistance law `1 / c₂^{nl} = 1 / c₀^{nl} + 2 / γ_{act}` (`γ_{act} = 8 / N`, `σ₁ = σ₂ = 1`):

- Explicit `4⁴ → 2⁴ → 1⁴` `D₄` torus 2-step Schur spectrum computed directly across all `256` fine momenta and `16` coarse momenta (zero hardcoded eigenvalues): Step 0 minimum physical transverse eigenvalue `λ₀^{phys} = 1.527864` (`k = 0` optical `λ₀^{opt} = 12.0`), Step 1 (`γ₁ = 8`) `λ₁^{phys} = 2.891611` (`λ₁^{opt} = 4.8`, `max_aliasing_err = 0.0`), Step 2 (`γ₂ = 8`) `λ₂^{opt} = 3.0` (`8` optical modes, `4` acoustic zero modes, pure-interval enclosed `[3.0, 3.0]`). Global fine-field nonlinear coercivity at `λ₀^{phys} = 1.527864` (covering all `256` momenta simultaneously):
  - `SU(2)`: quadratic floor `0.763932`, `δ_* = 0.010`, `K_nl = 36.272040`, fine-field nonlinear floor `c₀^{nl} = 0.401212` (`52.52%` coercivity preserved), variational 2-step nonlinear Schur floor `c₂^{nl} = 0.334174 > 0`.
  - `SU(3)`: quadratic floor `0.509288`, `δ_* = 0.009`, `K_nl = 27.930510`, fine-field nonlinear floor `c₀^{nl} = 0.257913` (`50.64%` coercivity preserved), variational 2-step nonlinear Schur floor `c₂^{nl} = 0.216110 > 0`.
- Isolated 24-cell `73 → 24 → 8` 2-step Schur complement using a contiguous partition of lexicographically sorted non-tree edges into `24` blocks: linearized eigenvalues rise monotonically `λ₀ = 0.046072 → λ₁ = 0.054285 → λ₂ = 0.058423 > 4/1057 = 0.003784`, with exact linearized 2-step saddle-point amplification norm `‖A_*(B₂)‖₂ / ‖B₂‖₂ = 1.730193` (explicitly demonstrating why fine-field coercivity is certified at `λ₀` rather than `λ₂`). Fine-field nonlinear coercivity at `λ₀ = 0.046072`:
  - `SU(2)`: quadratic floor `0.023036`, `δ_* = 0.0003`, `K_nl = 36.008102`, `c₀^{nl} = 0.012234` (`53.11%` preserved), variational 2-step floor `c₂^{nl} = 0.012159 > 0`.
  - `SU(3)`: quadratic floor `0.015357`, `δ_* = 0.00025`, `K_nl = 27.718814`, `c₀^{nl} = 0.008428` (`54.88%` preserved), variational 2-step floor `c₂^{nl} = 0.008375 > 0`.
  - Omitting one spanning-tree edge breaks coercivity via an exact zero mode (`λ_min < 10⁻¹²`).
- Large-field Balaban Peierls contour suppression `β δ² / N > ln μ_{D4, all}` solving `β / ln β ≥ N (ln μ_{D4, all} + 1) / δ_*²` in pure outward-rounded interval arithmetic using ONLY the unrestricted connected polymer constant `μ_{D4, all} = 36.6884` (`ln μ_{D4, all} = 3.6025`, `−21.07%` in `ln μ` vs crude `ln 96 = 4.5643`; `μ_{D4, Haar} = 15.7333` is restricted strictly to Part 1's strong-coupling Haar-cluster section):
  - `SU(2)` (`N = 2`, `δ_* = 0.010`): certified `β_UV = 1,295,542` (exact Peierls rate `61.1746` per large-field plaquette, `−18.47%` in `β_UV` vs crude `ln 96` threshold `1,589,026`).
  - `SU(3)` (`N = 3`, `δ_* = 0.009`): certified `β_UV = 2,512,024` (exact Peierls rate `64.2222` per large-field plaquette, `−18.41%` in `β_UV` vs crude `ln 96` threshold `3,078,961`).
- Explicit remaining Tier C open intermediate crossover windows: `[0.332, 1295542]` for `SU(2)` and `[0.611, 2512024]` for `SU(3)`.

## Machine-Checked Lean `4.35.0` Headline Theorems

All five `public` headline theorems live in [D4PlasticPeierlsAndNonlinearBalaban.lean](../code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean) and compile cleanly under Lean `v4.35.0` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_d4_triangular_plastic_peierls_induction`
2. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_s3_centered_score_haar_variance_and_multilink_dobrushin`
3. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_total_covariance_conditional_contact_and_cutoff_mark`
4. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_nonlinear_small_field_balaban_hessian_stability`
5. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_d4_large_field_peierls_suppression_and_crossover_honesty`

## Epistemic Scope Ledger

- Tier A (Unconditional machine-checked theorems in Lean `4.35.0`): All five `thm_dppnb_*` theorems covering exact `D₄` triangular incidence, constructive finite-horizon abstract decision-tree Peierls recurrence induction for both Haar-surviving and unrestricted branching rules, rational `μ_{D4}` and KP `SU(2)` bounds, `2T` `S³` Haar covariance `δ_{ij}/4`, Jensen and centered-score TV sharpening, `Φ(t) ≤ Φ(1)`, Hadamard termwise and radial trilinear envelopes for the `S³` third cumulant, `‖proj_{su(3)}(A)‖_F² ≤ 8/3`, Weitz decay and rational CW pass/fail certificates, arbitrary finite-probability-space law of total covariance with conditional contact and centered cutoff mark, fine-field `SU(2)` and `SU(3)` nonlinear BCH coercivity margins propagated through the variational 2-step harmonic-resistance law, `su(3)` Killing-to-operator eigenvalue bound `3 a² ≤ 2 (a² + b² + c²)`, strict monotonicity of `β / log β` on `[e, ∞)`, all-`β ≥ β_UV` parameterized `SU(2)`/`SU(3)` large-field Peierls propagation, and kernel-certified `SU(2)` (`0.332 < 1,295,542`) and `SU(3)` (`0.611 < 2,512,024`) UV threshold inequalities.
- Tier B (100% deterministic zero-PRNG pure outward-rounded interval Rust and standalone TS verification): Exact `F = 1..4` `D₄` Redelmeier enumeration cross-checking the informal graph-to-tree injection, pure-interval `S³` third-cumulant proof across `[0, 3.0]` (`2,000` subintervals plus `[0, 0.25]` power series), pure-interval `SU(2)` (`0.332` / `0.330`) and `SU(3)` (`0.611` / `0.610`) multi-link push with dual first-fails, exact `512`-config `Q₈` tetrahedron bookkeeping and eligibility guard, exact `SU(2)` and `SU(3)` BCH matrix-exponential, explicit `4⁴ → 2⁴ → 1⁴` torus and 24-cell `73 → 24 → 8` Schur audits (with linearized saddle-point amplification `1.7302`), `6/6` Rust debug and release unit tests (`#![deny(warnings)]`), and the 8-gate standalone TypeScript verifier killing `10/10` live perturbed-computation mutants.
- Tier C (Explicitly open and NOT proved here): Formalizing the 4D `D₄` 2-skeleton graph-to-decision-tree injection in Lean, all-scale `k → ∞` non-Abelian non-zero-background (`A_bg ≠ 0`) Balaban RG iteration, unconditional bridging of the remaining intermediate crossover windows (`[0.332, 1295542]` for `SU(2)` and `[0.611, 2512024]` for `SU(3)`, `intermediate_crossover_unconditionally_bridged: false`), infinite-volume weak-* thermodynamic limit passage, continuum scaling `a → 0⁺`, and the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem (`continuum_4d_ym_mass_gap_proved: false`).
