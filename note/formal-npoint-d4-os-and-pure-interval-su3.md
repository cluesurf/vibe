# Formal Finite-Volume `N`-Point `D₄` Osterwalder-Schrader Reflection Positivity and Pure-Interval `SU(3)` `B₁₇` Certification

This dossier records the machine-checked formalization and pure outward-rounded interval certification that close the two technical gaps left open in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md):

1. Formal machine-checked proof in Lean `4.35.0` of finite-volume `N`-point `D₄` Wilson-plaquette Gibbs-measure Osterwalder-Schrader (OS) reflection positivity under site-hyperplane mirror reflection `Θ(x₀, x₁, x₂, x₃) = (−x₀, x₁, x₂, x₃)` for all real couplings `β ∈ ℝ`, bridged directly to the physical OS Hilbert quotient `V / N_K`, together with a sharp geometric and dynamical countermodel showing that a straddling `Δx₀ = 2` plaquette breaks OS reflection positivity.
2. Complete upgrade of the zero-truncation coupled `B₁₇` `SU(3)` Dobrushin certifier from hybrid `f64`-anchored Schur/Cholesky verification to 100% pure outward-rounded IEEE-754 interval arithmetic across Weingarten integrals, `K = 2` Peter-Weyl Gram and Schur-complement assembly, Gelfand-Tsetlin Schur evaluation, Hermitian interval Cholesky certification, hub-coupling interpolation, Collatz-Wielandt contraction `ρ_hi`, and strictly downward-rounded lattice mass gap `m_D = −ln(ρ_hi) / 2`.

## Artifacts and Reproducibility

- Lean `4.35.0` module (5 public Grade-A headline theorems, zero `sorry`, zero `admit`, zero `axiom`, zero `native_decide`, zero `open Classical`, zero blanket `import Mathlib`): [FormalNPointD4OSAndPureIntervalSU3.lean](../code/proof/Vibe/FormalNPointD4OSAndPureIntervalSU3.lean)
- Pure Rust zero-dependency interval certifier and 6 unit tests: [pure-interval-su3-b17-rust](../code/compute/physics/pure-interval-su3-b17-rust/)
- Full deterministic JSON certificate (`zero_prng: true`, `pure_interval_arithmetic: true`, `zero_f64_anchored_steps: true`, `24.80 s` release wall clock): [results-full.json](../code/compute/physics/pure-interval-su3-b17-rust/results-full.json)
- Standalone fail-closed TypeScript verifier (6 gates, 8/8 live perturbed-computation mutants killed, `22.6 ms`, `105.9 MB` RSS): [formal-npoint-d4-os-and-pure-interval-su3.ts](../test/verify/formal-npoint-d4-os-and-pure-interval-su3.ts)

Reproduce the Rust unit suite, full pure-interval certification, and standalone TypeScript verifier from the repository root:

```bash
cargo test --release --manifest-path code/compute/physics/pure-interval-su3-b17-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/pure-interval-su3-b17-rust/Cargo.toml -- --full --out code/compute/physics/pure-interval-su3-b17-rust/results-full.json
npx tsx --no-warnings=ExperimentalWarning test/verify/formal-npoint-d4-os-and-pure-interval-su3.ts
```

## Part 1: Finite-Volume `N`-Point `D₄` Wilson-Plaquette OS Reflection Positivity

### Geometric Zero-Straddling Property on 4D `D₄`

Every site `x = (x₀, x₁, x₂, x₃) ∈ D₄` satisfies `x₀ + x₁ + x₂ + x₃ ≡ 0 (mod 2)` and every nearest-neighbor root edge `r = x − y` satisfies `‖r‖² = 2`, which forces `|x₀ − y₀| ≤ 1` identically. Because any equilateral triangular plaquette `(u, v, w)` of `D₄` has all three edges of squared length `2`, no triangle can simultaneously contain a vertex with `x₀ > 0` and a vertex with `x₀ < 0` (that would require `|Δx₀| ≥ 2`). Under the site-hyperplane mirror reflection `Θ(x₀, x₁, x₂, x₃) = (−x₀, x₁, x₂, x₃)`:

- `Θ` is an exact involution and Euclidean isometry on `D₄` preserving parity, edges, and equilateral triangles.
- Every equilateral `D₄` triangular plaquette lies either strictly in the upper half-space `x₀ ≥ 0` (with at least one vertex at `x₀ > 0`), entirely inside the mirror hyperplane `x₀ = 0`, or strictly in the lower half-space `x₀ ≤ 0` (with at least one vertex at `x₀ < 0`), with zero straddling plaquettes anywhere on `D₄`.
- Among the `96` undirected equilateral `D₄` triangles incident to the origin, exhaustive verification proves an exact split of `36` strictly upper, `24` in the mirror plane `x₀ = 0`, `36` strictly lower, and `0` straddling.
- Across the finite reflection-symmetric box `[−2, 2]⁴ ∩ D₄` (`313` sites, `5,120` equilateral triangles), independent enumeration verifies `2,432` upper, `256` mirror-plane, `2,432` lower, and `0` straddling triangles.

### Exact Boltzmann Factorization and Multi-Point Gram Positivity

Because zero triangular plaquettes cross `x₀ = 0`, the finite-volume Wilson action on any reflection-symmetric `D₄` box `Λ = Λ₊ ∪ Λ₀ ∪ Θ(Λ₊)` decomposes identically for every real coupling `β ∈ ℝ` as `S(U₊, U₀, U₋) = β (S₊(U₊, U₀) + S₊(Θ(U₋), U₀) + S₀(U₀))`. For any nonnegative invariant product reference weights `μ₊, μ₀` (with at least one strictly positive configuration each) and any complex observable `F(U₊, U₀)` supported in `x₀ ≥ 0` (including arbitrary `N`-point products `F_N = ∏_{k=1}^N O_k`):

- Partition function positivity: `Z_{Λ, β} = ∑_{u₀} μ₀(u₀) e^{−β S₀(u₀)} (∑_{u₊} μ₊(u₊) e^{−β S₊(u₊, u₀)})² > 0`.
- Exact unnormalized factorization: `Z_{Λ, β} ⟨(Θ F) · F⟩_{Λ, β} = ∑_{u₀} μ₀(u₀) e^{−β S₀(u₀)} |A_F(u₀)|² ≥ 0` with zero imaginary part, where `A_F(u₀) = ∑_{u₊} μ₊(u₊) e^{−β S₊(u₊, u₀)} F(u₊, u₀)`.
- Multi-point OS Gram matrix PSD: for any finite family `{F₁, ..., F_M}` of `N`-point observables supported in `x₀ ≥ 0`, the normalized `M × M` matrix `K_{i, j} = ⟨(Θ F_i) · F_j⟩_{Λ, β}` is Hermitian positive semidefinite, satisfies `OsrIsOSPositive K`, obeys exact complex OS Cauchy-Schwarz, and descends directly to a strictly positive-definite physical Hilbert quotient `V / N_K`.
- Independent numerical verification on real complex matrix ensembles in `SU(2)` and `SU(3)` across 5 real couplings `β ∈ {−0.5, 0.0, 0.317, 0.601, 2.5}` confirms all `10/10` `4 × 4` multi-point (1-pt through 4-pt) OS Gram matrices are PSD (`minEig = −1.53e−14`, `factorErr = 1.60e−14`, `hermErr = 6.68e−16`).

### Sharp Geometric and Dynamical Countermodel

Zero straddling is structurally essential, not cosmetic. Adding a single next-nearest-neighbor link `(2, 0, 0, 0)` of squared length `4` (`|Δx₀| = 2`) creates the triangle `(−1, 1, 0, 0), (0, 0, 0, 0), (1, 1, 0, 0)` straddling `x₀ = 0`. Dynamically, a reflection-symmetric straddling antiferromagnetic cross-coupling `S_cross(u₊, u₋) = γ σ(u₊) σ(u₋)` has strictly positive partition function `Z(γ) = 2 (e^{−γ} + e^γ) > 0` for every `γ > 0`, yet yields a strictly negative OS expectation `⟨(Θ F) · F⟩_cross = (e^{−γ} − e^γ) / (e^{−γ} + e^γ) = −tanh(γ) < 0` (`−0.761594` at `γ = 1`).

## Part 2: 100% Pure Outward-Rounded Interval `SU(3)` `B₁₇` Certification

The upgraded certifier in [pure-interval-su3-b17-rust](../code/compute/physics/pure-interval-su3-b17-rust/) eliminates every `f64`-anchored step from the `SU(3)` `B₁₇` pipeline:

- Outward-rounded primitive arithmetic (`Iv { lo, hi }`): every add, sub, mul, div, sqrt, hypot, exp, ln, sin, cos, Bessel `I_n`, and Bars-Green determinant uses rigorous IEEE-754 outward rounding verified by unit test to dominate `f64::next_up` and `f64::next_down` across zero, subnormals, binades, and signs.
- Pure-interval `K = 2` Peter-Weyl Gram and operator precomputation (`dim = 155`): the Gram-Schmidt basis polynomials are treated as exact dyadic polynomials, their Haar Gram matrix `G_iv` is assembled directly via pure-interval `SU(3)` Weingarten sums and certified strictly positive definite by pure-interval Cholesky, and Gershgorin enclosure yields `max_gram_norm_ub = 1.000000000000` and `min_inv_gram_lo = 0.9999999999996`. Replacing `M^* G⁻¹ M` by `inv_g_lo · M^* M` inside the `Q₂` Schur complement gives a sound Loewner lower bound with zero `f64` Gram-Schmidt leakage.
- Zero-cancellation Gelfand-Tsetlin Schur evaluation: `eval_z_only_pos_iv` evaluates 3-variable Schur polynomials on nonnegative singular-value squares via the exact `U(3) → U(2) × U(1)` branching recurrence (strictly nonnegative terms, eliminating Jacobi-Trudi subtraction cancellation at `2K` scale to `< 1e−11` relative width).
- Pure-interval `6 × 6` Hessian spectral-norm enclosure: `real_sym_max_eig6_iv` certifies `λ_ub I − S₆` strictly positive definite by `6 × 6` pure-interval Cholesky and bounds `λ_max(S₆)` from below via pure-interval Rayleigh quotients.
- Pure-interval Hermitian Cholesky certification: every `K = 2` Witten-Schrodinger Schur-complement block `H_eff − μ G` (and Courant-Fischer rank-1 deflated `sec0` block `H_eff − μ G + 10 v₀ v₀^*`, where `v₀` is treated strictly as an untrusted witness) is certified positive definite by `cholesky_pd_iv` requiring a strictly positive interval lower bound `d_i.lo > 0` on every diagonal pivot, with zero `f64` backward-error residual trust.

### Certified Pure-Interval `SU(3)` Bounds (`results-full.json`)

- `β = 0.589` (`B₉` baseline): `all_pure_interval_anchors_ok = true`, `spoke_boxes = 40,528`, `hub_boxes = 89`, `cholesky_calls_passed = 670,121`, `min_iv_pivot_lo = 1.0682e−3`, `ρ_B9_hi = 0.966043` (`b9_certified = true`), `ρ_B17_hi = 0.924579` (`b17_certified = true`), `m_D ≥ 0.039208`.
- `β = 0.601` (pure-interval `B₁₇` certified ceiling, `+0.012` above `B₉` baseline `0.589`): `all_pure_interval_anchors_ok = true`, `spoke_boxes = 43,662`, `hub_boxes = 140`, `cholesky_calls_passed = 721,550`, `min_iv_pivot_lo = 3.3347e−4`, `max_iv_entry_width = 6.70e−12`, `d0a_b17_upper = 0.006893476357144`, `m10_upper = 0.4046631337181`, `m11_upper = 0.5931543212795`, `w_b17_u = 0.99392`, `ρ_B9_hi = 1.006434` (`b9_certified = false`), `ρ_B17_hi = 0.9953593936419` (`b17_certified = true`), `m_D ≥ 0.002325703700151`.
- `β = 0.602` (honest first-fail one step above): `all_pure_interval_anchors_ok = true`, `spoke_boxes = 44,536`, `hub_boxes = 144`, `cholesky_calls_passed = 749,369`, `min_iv_pivot_lo = 6.8186e−4`, `ρ_B17_hi = 1.001834798228 > 1` (`b17_certified = false`).
- Aggregate pure-interval audit across the full ladder (`24.80 s` wall clock): `128,726` spoke boxes, `373` hub boxes, `2,141,040` passed pure-interval Hermitian Cholesky factorizations, global `min_iv_pivot_lo = 3.3347e−4 > 0`, global `max_iv_entry_width = 6.73e−12`.
- Conservative rational enclosure certified inside Lean `4.35.0` Theorem 5: `betaSu3 = 601 / 1000`, `d0a17 = 6893477 / 1000000000`, `m10 = 4046632 / 10000000`, `m11 = 5931544 / 10000000`, `wu = 99392 / 100000`, `rho = 995360 / 1000000 < 1`, certifying `0 < −Real.log (rho : ℝ) / 2` and geometric exponential decay on `D₄`.

## Machine-Checked Lean `4.35.0` Headline Theorems

All five `public` headline theorems live in [FormalNPointD4OSAndPureIntervalSU3.lean](../code/proof/Vibe/FormalNPointD4OSAndPureIntervalSU3.lean):

1. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_d4_site_mirror_zero_straddling_triangles`: Proves `Θ` is an involution and isometry on `D₄`, every `D₄` root and edge satisfies `−1 ≤ Δx₀ ≤ 1`, every equilateral `D₄` triangle lies completely in `x₀ ≥ 0` or `x₀ ≤ 0` with mutually exclusive `(+ / 0 / −)` partition, and the `96` origin-incident triangles split as `(36, 24, 36, 0)`.
2. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_finite_volume_wilson_gibbs_npoint_os_positivity`: Proves strict positivity `Z > 0`, exact Boltzmann half-space factorization `Z ⟨(Θ F) · F⟩ = ∑_{u₀} μ₀(u₀) e^{−β S₀(u₀)} |A_F(u₀)|²`, zero imaginary part, and unconditional normalized finite-volume OS reflection positivity for every `β ∈ ℝ` and every `N`-point product observable `F_N = ∏_{k : Fin N} O_k`.
3. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_npoint_os_gram_matrix_psd_and_hilbert_bridge`: Proves the normalized `M × M` multi-point OS Gram matrix `K_{i, j} = ⟨(Θ F_i) · F_j⟩` satisfies `OsrIsOSPositive K`, exact complex OS Cauchy-Schwarz, and induces a strictly positive-definite physical Hilbert quotient `V / N_K`.
4. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_straddling_plaquette_rp_violation_countermodel`: Proves both the geometric converse (`(−1, 1, 0, 0), (0, 0, 0, 0), (1, 1, 0, 0)` with non-root squared distance `4` straddles `x₀ = 0`) and the dynamical violation (`Z(γ) > 0` yet `⟨(Θ F) · F⟩_cross < 0` for every `γ > 0`).
5. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_pure_interval_su3_b17_cholesky_and_dobrushin_certificate`: Proves algebraic soundness of Hermitian Cholesky factorization `A = L L^*` (`0 < (L i i).re` implies strict PD), Courant-Fischer rank-1 deflation soundness for arbitrary witness vectors `v`, and exact `norm_num` instantiation of the pure-interval `SU(3)` `B₁₇` Collatz-Wielandt mass-gap certificate at `β = 601 / 1000` with `ρ = 995360 / 1000000 < 1`.

## Epistemic Scope Ledger

- Tier A (Unconditional machine-checked theorems in Lean `4.35.0`): All five `thm_npos_*` theorems covering `D₄` site-mirror zero-straddling geometry, exact finite-volume `N`-point Wilson-plaquette Gibbs-measure OS reflection positivity on finite link-configuration spaces / quadrature measures, multi-point OS Gram PSD bridged to `OsrHilbertQuot`, the straddling `Δx₀ = 2` RP-violation countermodel, algebraic Hermitian Cholesky and Courant-Fischer rank-1 deflation soundness, and the rational `SU(3)` `B₁₇` Collatz-Wielandt mass-gap certificate.
- Tier B (100% pure outward-rounded interval computation and standalone verification): Pure-interval Rust certification of `SU(3)` `B₁₇` at `β_D = 0.601` (`ρ_hi = 0.995359 < 1`, `m_D ≥ 0.0023257`, `2,141,040` pure-interval Cholesky passes with `min_iv_pivot_lo = 3.335e−4 > 0`, zero `f64`-anchored steps, honest first-fail at `β = 0.602`), plus the 6-gate standalone TypeScript verifier (`8/8` live perturbed-computation mutants killed).
- Tier C (Explicitly open and NOT proved here): Infinite-volume thermodynamic-limit weak-* passage for `D₄` Wilson lattice gauge theory (`thermodynamic_limit_weak_star_proved: false`), unconditional bridging of the `SU(3)` intermediate-coupling crossover window `[0.601, 49.5]` (`intermediate_crossover_unconditionally_bridged: false`), continuum scaling `a → 0⁺`, and the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem (`continuum_4d_ym_mass_gap_proved: false`).
