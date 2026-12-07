# Higher-Block Coupled `B₂₅` and `S₁₃` `D₄` Yang-Mills Pure-Interval Contraction and 2-Step Balaban RG Coercivity

This dossier records two advances on the 4D `D₄` Wilson lattice Yang-Mills strong-coupling mass-gap ceiling and weak-coupling Balaban renormalization-group (RG) coercivity chain, building directly on [formal-npoint-d4-os-and-pure-interval-su3.md](formal-npoint-d4-os-and-pure-interval-su3.md):

1. Extension of the 100% pure outward-rounded IEEE-754 interval Dobrushin certifier (zero `f64`-anchored steps, zero Migdal-Kadanoff truncation) on 4D `D₄` beyond the `B₁₇` ceiling (`SU(2) 0.317`, `SU(3) 0.601`) via two new exact multi-link block geometries: the cube-completed 25-link star `B₂₅(U)` and the coupled 13-link bipartite 6-cycle star `S₁₃(R)`, certifying strict contraction `ρ_hi < 1` at `SU(2) β_D = 0.323` (`B₂₅+S₁₃`) and `0.325` (`B₁₇+S₁₃`) and at `SU(3) β_D = 0.606` (`B₂₅+S₁₃`) and `0.607` (`B₁₇+S₁₃`), together with honest first-fail certification one grid step above (`+0.001`).
2. Formal machine-checked proof in Lean `4.35.0` and pure-interval Rust verification of the exact zero-background (`A_bg = 0`) free Abelian linearized Maxwell 2-step (`4⁴ → 2⁴ → 1⁴`) 4D `D₄` covariant axial-gauge Balaban blocking operator, proving zero aliasing across all 15 nonzero cosets at both scales, exact 2-step gauge intertwining and gauge-orbit invariance, strict positive-definite Schur-complement coercivity preservation under the exact harmonic-resistance law `1/c₂ = σ₁² σ₂² / c₀ + σ₂² / γ₁ + 1 / γ₂`, un-inverted pure-interval saddle-point Cholesky certification on the 24-cell (`73 → 24 → 8`), and sharp negative controls for broken gauge fixing and Abelian `4D U(1)`.

## Artifacts and Reproducibility

- Lean `4.35.0` module (5 public headline theorems, zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, zero blanket `import Mathlib`): [HigherBlockD4YangMillsAndBalabanRG.lean](../code/proof/Vibe/HigherBlockD4YangMillsAndBalabanRG.lean)
- Pure Rust zero-dependency interval certifier and 7 unit tests (including deterministic `< 10⁻¹²` verification of the `27`-operator `SU(3)` Witten potential `V_eff(U; Z_0, Z)` against the exact `su(3)` Lie-algebra Laplacian and tangent-plane convexity): [higher-block-d4-ym-rust](../code/compute/physics/higher-block-d4-ym-rust/)
- Full deterministic JSON certificate (`zero_prng: true`, `pure_interval_arithmetic: true`, `zero_f64_anchored_steps: true`, `zero_migdal_kadanoff_truncation: true`, `137.81 s` release wall clock): [results-full.json](../code/compute/physics/higher-block-d4-ym-rust/results-full.json)
- Standalone fail-closed TypeScript verifier (7 gates, 8/8 live perturbed-computation mutants killed, `144.4 ms`, `141.0 MB` RSS): [higher-block-d4-yang-mills-and-balaban-rg.ts](../test/verify/higher-block-d4-yang-mills-and-balaban-rg.ts)

Reproduce the Rust unit suite, full pure-interval certification, and standalone TypeScript verifier from the repository root:

```bash
cargo test --release --manifest-path code/compute/physics/higher-block-d4-ym-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/higher-block-d4-ym-rust/Cargo.toml -- --full --out code/compute/physics/higher-block-d4-ym-rust/results-full.json
npx tsx --no-warnings=ExperimentalWarning test/verify/higher-block-d4-yang-mills-and-balaban-rg.ts
```

## Part 1: Pure-Interval Higher-Block `B₂₅(U)` and `S₁₃(R)` Contraction Past `B₁₇`

### Why `B₁₇ + B₉` Stalled and Exact `D₄` Higher-Block Geometry

Under 1D axial gauge fixing along the frozen root direction `F = (0, 0, 1, 1)`, the 24-cell links split into three exact equivalence classes: frozen `F` (1 direction), orthogonal `U` (3 directions, `r · F = 0`), and tilted `R` (8 directions, `r · F = ±1`). The prior `B₁₇ + B₉` certification upgraded the `U`-class block to the 17-link `B₁₇(U)` star (eliminating all direct `O(β)` hub externals) while leaving the `R`-class row on single-link `B₉` (`12` direct `O(β)` externals plus `8` hub externals), which saturated Row 1 (`m₁₀ + m₁₁ ≈ 0.998`) at `SU(2) β = 0.317` and `SU(3) β = 0.601`.

Exhaustive verification directly on `Vibe.Base.D4.root24` (proved by `decide` across all 3 `U`-directions and all 8 `R`-directions in Lean `4.35.0` and independently checked in Rust and TypeScript) establishes two exact higher-block geometries with zero Migdal-Kadanoff truncation:

- Cube-completed 25-link star `B₂₅(U)` (all 3 `U`-directions isomorphic): `1` hub `u₀`, `16` `R`-spokes, and `8` active `U`-class cube edges (`cubeU`), plus `4` frozen `F` cube edges. Hub externals are `(0 U, 0 R)`. Every spoke has internal incidences `(1 hub, 4 spokes, 2 cubeU)` and external incidences `(3 U, 4 R)`, totaling `(48 U, 64 R)` across all 16 spokes (dropping direct spoke `U`-externals from `80` in `B₁₇` to `48`). Every `cubeU` edge has internal incidences `(0 hub, 4 spokes, 0 cubeU)` (making all `8` `cubeU` edges conditionally independent given the spokes) and external incidences `(0 U, 12 R)`, totaling `(0 U, 96 R)` 3-hop externals eliminated rigorously by `W₁` data processing. Because each `cubeU` edge participates in `8` triangular plaquettes on `D₄`, its single-link sensitivity on the full `8 x` ball uses `c_U = c` (never `c_hub`), giving the exact `24 × 24` coupled spoke-and-`cubeU` Dobrushin amplification `(1 − c) / (1 − 4 c − 8 c²)`.
- Coupled 13-link star `S₁₃(R)` (all 8 `R`-directions isomorphic): `1` hub `r₀` plus `6` two-link `(armU, armR)` arms (`6` `U`-class arms and `6` `R`-class arms) forming an exact 2-regular bipartite `C₆` inter-arm cycle with `0` internal frozen triangles. Hub externals drop from `12` direct `O(β)` links to `(0 U, 2 R)` (only the `2` frozen-triangle partners of `r₀`). Every `armU` has internal `(1 hub, 0 armU, 3 armR)` and external `(0 U, 12 R)`, while every `armR` has internal `(1 hub, 3 armU, 0 armR)` and external `(3 U, 7 R)`, totaling `(18 U, 114 R)` arm externals. The exact `12 × 12` internal Dobrushin amplification is `(1 − c) / (1 − 3 c)`, strictly exceeding the invalid heuristic `1 / (1 − 2 c)` by `2 c² / ((1 − 2 c)(1 − 3 c)) > 0`.

### Certified Pure-Interval `SU(2)` Ladder (`results-full.json`)

Using the `SU(2) ≅ S³` chordal Euclidean metric `d_chord(u, v) = ‖u − v‖_{ℝ⁴}` (`metric: "chordal_R4_d_u_v_eq_norm_u_minus_v"`) and pure outward-rounded `S³` 2,560-bin spectral-gap Cholesky certification on `κ ∈ [0, 1.25]` (`s3_min_iv_pivot_lo = 6.3376e−4 > 0`, `μ ≥ 2.999`):

- `B₉` baseline: `β_D = 0.311` (`ρ(B₂₅+S₁₃) = 0.859527`, `ρ(B₁₇+S₁₃) = 0.847061`).
- `B₁₇ + B₉` prior baseline: `β_D = 0.317` (`ρ(B₁₇+B₉) = 0.998992`, whereas `ρ(B₂₅+S₁₃) = 0.922317` and `ρ(B₁₇+S₁₃) = 0.907757`).
- `B₂₅(U) + S₁₃(R)` certified ceiling: `β_D = 0.323` (`+0.006` over `B₁₇`, `+0.012` over `B₉`) with `m₀₀ = 0.399036`, `m₀₁ = 0.801251`, `m₁₀ = 0.106172`, `m₁₁ = 0.845855`, `w_U = 1.35619`, `ρ_hi = 0.989846 < 1`, `m_D ≥ 0.005103`. Honest first-fail at `β = 0.324` (`ρ_hi = 1.001590 > 1`).
- `B₁₇(U) + S₁₃(R)` certified ceiling: `β_D = 0.325` (`+0.008` over `B₁₇`, `+0.014` over `B₉`) with `m₀₀ = 0.598959`, `m₀₁ = 0.479167`, `m₁₀ = 0.108816`, `m₁₁ = 0.864088`, `w_U = 1.20819`, `ρ_hi = 0.995558 < 1`, `m_D ≥ 0.002226`. Honest first-fail at `β = 0.326` (`ρ_hi = 1.007122 > 1`).
- Structural takeaway: replacing `B₉` on Row 1 by `S₁₃(R)` unlocks both higher-block pairings past `0.317`. Comparing `B₂₅(U) + S₁₃(R)` against `B₁₇(U) + S₁₃(R)` directly exposes the exact trade-off on `D₄`: closing the `8` cube edges shifts `32` `U`-externals into `96` 3-hop `R`-externals and raises internal amplification from `1.361` to `1.477`, so `B₁₇(U) + S₁₃(R)` edges out `B₂₅(U) + S₁₃(R)` by `+0.002` in `SU(2)` and `+0.001` in `SU(3)` while both strictly clear `B₁₇ + B₉`.

### Certified Pure-Interval `SU(3)` Ladder (`results-full.json`)

Using 100% pure outward-rounded IEEE-754 interval arithmetic across `K = 2` Peter-Weyl (`dim = 155`, `max_gram_norm_ub = 1.000000000000`, `min_inv_gram_lo = 0.9999999999996`), zero-drop `q2_ops` matrix-element assembly (`!val.is_zero()`, zero entry truncation), tightened `cos(φ / 3)` convex-hull ball guards, Gelfand-Tsetlin Schur evaluation, and pure-interval Hermitian Cholesky across spoke balls, `B₁₇`/`B₂₅` hub balls, and `S₁₃(R)` hub balls (`0` `f64`-anchored steps):

- `B₉` prior baseline: `β_D = 0.589`. `B₁₇ + B₉` prior baseline: `β_D = 0.601`.
- `B₂₅(U) + S₁₃(R)` certified ceiling: `β_D = 0.606` (`+0.005` over `B₁₇`, `+0.017` over `B₉`) with `c_upper = 0.07702`, `c_hub_upper = 0.06972`, `m₀₀ = 0.394423`, `m₀₁ = 0.778395`, `m₁₀ = 0.110737`, `m₁₁ = 0.855487`, `w_U = 1.28912`, `ρ_hi = 0.998242 < 1`, `m_D ≥ 8.798e−4` (`733,611` pure-interval Cholesky calls passed, `min_iv_pivot_lo = 1.423e−4`). Honest first-fail at `β = 0.607` (`ρ_hi = 1.007639 > 1`).
- `B₁₇(U) + S₁₃(R)` certified ceiling: `β_D = 0.607` (`+0.006` over `B₁₇`, `+0.018` over `B₉`) with `c_upper = 0.07716`, `c_hub_upper = 0.06986`, `m₀₀ = 0.588259`, `m₀₁ = 0.470607`, `m₁₀ = 0.111837`, `m₁₁ = 0.862916`, `w_U = 1.16284`, `ρ_hi = 0.992964 < 1`, `m_D ≥ 0.003530` (`732,693` pure-interval Cholesky calls passed, `min_iv_pivot_lo = 1.113e−3`). Honest first-fail at `β = 0.608` (`ρ_hi = 1.001478 > 1`, `767,657` Cholesky calls passed, `min_iv_pivot_lo = 5.376e−6`).
- Aggregate pure-interval `SU(3)` ledger (`137.81 s` full release wall clock): `130,547` spoke boxes, `492` `B₁₇`/`B₂₅` hub boxes, `559` `S₁₃` hub boxes, `2,233,961` passed pure-interval Hermitian Cholesky factorizations, global `min_iv_pivot_lo = 5.376e−6 > 0`, global `max_iv_entry_width = 7.14e−12`.

## Part 2: Zero-Background (`A_bg = 0`) Free Abelian Linearized 2-Step 4D `D₄` Balaban RG Coercivity

All numerical and formal audits in Part 2 treat the zero-background (`A_bg = 0`) free Abelian linearized Maxwell quadratic Hessian on `D₄` (`scope: "zero_background_A_bg_eq_0_free_abelian_linearized_maxwell_and_24cell_pure_iv_saddle_point_cholesky"`). Non-Abelian non-zero-background (`A_bg ≠ 0`) small-field/large-field Balaban RG stability remains open in Tier C.

### Exact 2-Step Harmonic-Resistance Schur-Complement Law

Given any finite-dimensional quadratic form `H₀` with coercivity floor `c₀ > 0` on `W₀`, coupled block-spin averaging operators `Q₁ : W₀ → W₁` (`‖Q₁ v‖² ≤ σ₁² ‖v‖²`) and `Q₂ : W₁ → W₂` (`‖Q₂ u‖² ≤ σ₂² ‖u‖²`), and Gaussian blocking stiffnesses `γ₁, γ₂ > 0`, the exact 2-step block-spin Schur complement satisfies:

- Step 1 coercivity floor: `H₁(u) = inf_v (H₀(v) + γ₁ ‖Q₁ v − u‖²) ≥ c₁ ‖u‖²` where `c₁ = (c₀ γ₁) / (c₀ + γ₁ σ₁²) > 0`, equivalent to the exact harmonic-resistance identity `1 / c₁ = σ₁² / c₀ + 1 / γ₁`.
- Step 2 coercivity floor: `H₂(w) = inf_u (H₁(u) + γ₂ ‖Q₂ u − w‖²) ≥ c₂ ‖w‖²` where `c₂ = (c₀ γ₁ γ₂) / (c₀ γ₁ + c₀ γ₂ σ₂² + γ₁ γ₂ σ₁² σ₂²) > 0`, equivalent to `1 / c₂ = (σ₁² σ₂²) / c₀ + σ₂² / γ₁ + 1 / γ₂`.
- Exact `D₄` instantiations verified in Lean `4.35.0`, Rust, and TypeScript (`σ₁ = σ₂ = 1`, `γ₁ = γ₂ = 8`):
  - Single-24-cell universal axial-gauge floor `c₀ = 1/264`: exact Step 1 floor `c₁ = 8 / 2113 ≈ 0.00378609` and exact Step 2 floor `c₂ = 4 / 1057 ≈ 0.00378430`.
  - Optical gap `c₀ = 12` on `D₄ / 4 D₄ → 2 D₄ / 4 D₄ → 4 D₄ / 4 D₄`: exact Step 1 floor `c₁ = 24 / 5 = 4.8` and exact Step 2 floor `c₂ = 3.0`.

### Covariant 2-Step `4⁴ → 2⁴ → 1⁴` Blocking and Real-Space 24-Cell Audit

- Exact zero-aliasing Voronoi blocking on `D₄ / 4 D₄` (`256` fine sites `→ 16` coarse sites `→ 1` super-coarse site) with `Q₀` weighting origin `1`, shell-1 (`24` roots) `1/2`, and shell-2 (`24` norm-4 vectors) `1/8`: `max_level1_aliasing_err = 0.0` and `max_level2_aliasing_err = 0.0` across all `15` nonzero cosets at both scales (proved by `decide` in Lean Theorem 4 and independently audited in Rust and TypeScript).
- Exact 2-step linear Abelian covariant gauge intertwining `Q₂ Q₁ d₀ = d₂ Q_site^{(2)} Q_site^{(1)}` across all `256` momenta (`max_twostep_intertwining_err = 0.0` in Rust, `2.4e−15` in independent TS verifier), yielding exact gauge-orbit invariance at both RG steps (`max_step1_gauge_orbit_err = 6.66e−15`, `max_step2_gauge_orbit_err = 8.88e−16`).
- Spectrum on `4⁴ → 2⁴ → 1⁴`: Step 1 physical minimum eigenvalue `2.891611`, Step 2 exact optical gap `3.000000` (`8` optical modes, `4` acoustic zero modes).
- Isolated 24-cell axial-gauge 2-step disjoint row-orthonormal block-averaging Schur complement (`73 → 24 → 8` active links): exact minimum eigenvalues rise monotonically `0.046627 → 0.060545 → 0.085545`, strictly above the exact theory floors `0.046356` and `0.046089` and strictly above the universal `1/264 → 8/2113 → 4/1057` floors. Both shifted Schur complements `H_eff^{(1)} − (8/2113) I₂₄ > 0` and `H_eff^{(2)} − (4/1057) I₈ > 0` are certified in 100% pure outward-rounded interval arithmetic via un-inverted `97 × 97` (`S₁`) and `105 × 105` (`S₂`) saddle-point block Cholesky factorizations (zero `f64` matrix inversion, zero `±10⁻¹¹` fudge box, `cell24_step1_iv_min_pivot_lo = 0.409341 > 0`, `cell24_step2_iv_min_pivot_lo = 0.210037 > 0`).

### Sharp Negative Controls

- Broken gauge fixing (omitting one spanning-tree edge from the 24-cell maximal tree, leaving `74` active links): creates an exact pure-gauge coboundary zero mode `v_g` on the 24-cell that survives both 24-cell Schur blocking steps `Q₁_broken : ℝ⁷⁴ → ℝ²⁴` and `Q₂ : ℝ²⁴ → ℝ⁸` directly on the 24-cell (`λ_min = 2.92e−16 → 1.29e−15 → 4.13e−15` in Rust, `2.6e−16 → 7.5e−16 → 4.4e−15` in TS) and is strictly rejected by pure-interval saddle-point Cholesky at Steps 0, 1, and 2 (`broken_gauge_iv_cholesky_rejected = true`), proving formally that tree gauge fixing is non-negotiable for coercivity.
- Abelian `4D U(1)` contraction failure at `β = 0.325` (where non-Abelian `SU(2)` `B₁₇+S₁₃` certifies `ρ_hi = 0.9956 < 1`): exact `U(1)` single-link sensitivity `c = β/2 = 0.1625` yields single-link `ρ = 2.3697 > 1` and coupled `S₁₃` lower bound `2 c + 114 c² / (1 − 3 c) = 6.1988 > 1` (with `4 c = 0.65` and `3 c = 0.4875`), showing why non-Abelian group-manifold curvature is structurally required for the strong-coupling contraction window.

## Machine-Checked Lean `4.35.0` Headline Theorems

All five `public` headline theorems live in [HigherBlockD4YangMillsAndBalabanRG.lean](../code/proof/Vibe/HigherBlockD4YangMillsAndBalabanRG.lean) and compile cleanly with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_b25_and_s13_d4_combinatorics_and_amplification`: Proves by `decide` on `Vibe.Base.D4.root24` exact `B₂₅(U)` combinatorics across all 3 `U`-directions and exact `S₁₃(R)` combinatorics (including `0` internal frozen triangles and bipartite `C₆` cycle) across all 8 `R`-directions, plus exact zero-truncation amplifications `(1 − c) / (1 − 3 c)` and `(1 − c) / (1 − 4 c − 8 c c_U)` and strict gap over the invalid `1 / (1 − 2 c)` heuristic.
2. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_pure_interval_higher_block_su2_su3_certificates`: Proves Weitz matrix-power geometric decay `v_k ≤ ρ^k v_0` and exact rational Collatz-Wielandt certificates dominating the pure-interval Rust bounds for `SU(2)` `B₂₅+S₁₃` (`β = 0.323`), `SU(2)` `B₁₇+S₁₃` (`β = 0.325`), `SU(3)` `B₂₅+S₁₃` (`β = 0.606`), and `SU(3)` `B₁₇+S₁₃` (`β = 0.607`), with strictly positive mass gaps `m_D = −ln(ρ) / 2 > 0` and strict improvement over `B₉` and `B₁₇`.
3. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_twostep_balaban_schur_coercivity_preservation`: Proves the exact 2-step finite-dimensional block-spin Schur-complement coercivity theorem, the exact harmonic-resistance identity `1/c₂ = σ₁² σ₂² / c₀ + σ₂² / γ₁ + 1 / γ₂`, and the exact `D₄` numerical floors `1/264 → 8/2113 → 4/1057` and `12 → 24/5 → 3`.
4. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_twostep_d4_covariant_gauge_intertwining_and_orbit_invariance`: Proves by `decide` exact zero aliasing of the 4D `D₄` Voronoi blocking kernel across all 15 nonzero cosets at both `4⁴ → 2⁴` and `2⁴ → 1⁴`, exact 2-step covariant gauge intertwining `Q₂ Q₁ d₀ = d₂ Q_site^{(2)} Q_site^{(1)}`, and exact gauge-orbit invariance of the 2-step effective quadratic action for every gauge shift `φ`.
5. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_broken_gauge_zero_mode_and_u1_negative_controls`: Proves that any nonzero pure-gauge zero mode `v₀ ∈ ker(H₀)` remains an exact zero mode of both Step 1 and Step 2 Schur complements (`H_eff^{(1)}(Q₁ v₀) = 0`, `H_eff^{(2)}(Q₂ Q₁ v₀) = 0`), collapsing every positive coercivity bound `c > 0`, and proves Abelian `4D U(1)` contraction failure `2 c + 114 c² / (1 − 3 c) > 6 > 1` at `β = 0.325`.

## Epistemic Scope Ledger

- Tier A (Unconditional machine-checked theorems in Lean `4.35.0`): All five `thm_hbdym_*` theorems covering exact `B₂₅(U)` and `S₁₃(R)` `D₄` combinatorics, exact zero-truncation coupled amplifications, rational Collatz-Wielandt mass-gap certificates for `SU(2)` and `SU(3)` strictly past `B₁₇`, universal 2-step Balaban Schur-complement coercivity preservation with exact harmonic-resistance law, exact 2-step `D₄` zero-aliasing gauge intertwining and orbit invariance, and the broken-gauge zero-mode and Abelian `4D U(1)` negative controls.
- Tier B (100% pure outward-rounded interval computation and standalone verification): Zero-dependency Rust certification of `SU(2)` under the chordal `ℝ⁴` metric (`B₂₅+S₁₃ 0.323`, `B₁₇+S₁₃ 0.325`, honest fails `0.324`, `0.326`), `SU(3)` with zero `q2_ops` entry truncation (`B₂₅+S₁₃ 0.606`, `B₁₇+S₁₃ 0.607`, honest fails `0.607`, `0.608`, `2,233,961` passed pure-interval Cholesky factorizations, `0` `f64`-anchored steps, `137.81 s` release wall clock), exact zero-background (`A_bg = 0`) free Abelian linearized 2-step `4⁴ → 2⁴ → 1⁴` and 24-cell `73 → 24 → 8` un-inverted pure-interval saddle-point Cholesky checks, `7/7` Rust unit tests (including `< 10⁻¹²` `V_eff` Witten-potential and convexity verification), and the 7-gate standalone TypeScript verifier (`8/8` live perturbed-computation mutants killed).
- Tier C (Explicitly open and NOT proved here): Non-Abelian non-zero-background (`A_bg ≠ 0`) Balaban large-field/small-field RG stability across scales `k → ∞`, bridging the remaining intermediate-coupling crossover windows (`[0.325, 18.5625]` for `SU(2)` and `[0.607, 49.5]` for `SU(3)`, `intermediate_crossover_unconditionally_bridged: false`), infinite-volume weak-* thermodynamic limit passage, continuum scaling `a → 0⁺`, and the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem (`continuum_4d_ym_mass_gap_proved: false`).
