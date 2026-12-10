# Exact 4D `D₄` Hasenfratz-Niedermayer Perfect Action and Optimal `W(F₄)` Blocking

This note documents the exact 4D `D₄` Hasenfratz-Niedermayer fixed-point (perfect) action and the convex-optimized `W(F₄)`-covariant 3-weight blocking kernel on the 16-site coset block `B₁₆ = D₄ / 2 D₄`. Every analytical bound in Part 1 is certified in pure outward-rounded IEEE-754 interval arithmetic with zero upward clamps across `100%` of the continuous coarse Brillouin zone `B_true(2 D₄)`, independently cross-checked by a pure TypeScript interval mirror (`< 10⁻⁹` parity across `407` checks and `10/10` live perturbed-computation mutants), and backed by five Lean `4.35.0` theorems (`0 sorry`, `0` axioms, `0 native_decide`, `0 classical`).

## Executive Summary

| Quantity | Baseline / Reference | New Certified Result | Improvement |
| --- | --- | --- | --- |
| `W(F₄)` blocking kernel `(w₀, w₁, w₂)` | Uniform `(1/16, 1/16, 1/16)` | Optimal `(3/10, 7/120, 0)` | Depth-2 leaf weight `w₂ = 0`, `L_max: 6 → 4` |
| Polar remainder radius `e_coeff = E[L²] + E[L]²` | `593/16 = 37.0625` | `599/25 = 23.96` | `1.547×` smaller |
| Non-Hermitian Gribov horizon `δ_Gribov_NH` | `0.1108` | `0.1116` | Strictly wider |
| Polar Jacobian horizon `δ_Jac` (`SU(2)` / `SU(3)`) | `0.1558` / `0.1349` | `0.1938` / `0.1678` | `+24.4%` / `+24.4%` |
| 1-step non-Hermitian `β_UV^(1,NH)` (`SU(2)` / `SU(3)`) | `6,850` / `10,809` | `6,710` / `10,590` | Strictly lower |
| 2-step Balaban `β_UV^(2)` (`SU(2)` / `SU(3)`) | `26,989` / `47,422` | `19,063` / `32,995` | `1.416×` / `1.437×` lower |
| Tree-level dispersion max error (`|k| ≤ 1.4`) | `ℤ⁴: 0.1338`, bare `D₄: 0.0199` | `D₄` Perfect: `1.860 × 10⁻⁶` | `10,685×` vs `D₄`, `71,903×` vs `ℤ⁴` |
| Universal `C = 1` locality rate `γ_loc` (per `a_nn`) | `ℤ⁴: 3.045` (`κ = 3.3`) | `D₄: 3.584` (`κ = 2.2`) | `+17.7%` sharper decay |
| Non-Abelian `SU(2)` FP residual (3-loop fit vs Wilson) | `4.0701` (bare `D₄` Wilson) | `0.0262` (`c* = (0.0904, 0.0197, 0.0330)`) | `155.08×` lower |
| `L = 4` glueball spin-2 splitting `|1 - m_E / m_{T₂}|` | `ℤ⁴: 1.01 × 10⁻²`, `D₄` Wilson: `1.37 × 10⁻⁴` | `D₄` Perfect: `9.08 × 10⁻⁶` | `15×` vs `D₄`, `1,113×` vs `ℤ⁴` |

## Part 1: Optimal `W(F₄)`-Covariant 3-Weight Blocking Kernel on `B₁₆`

### Coset Geometry and Exact Algebraic Moments

Under `D₄ → 2 D₄`, the 16 spatial cosets of `B₁₆ = D₄ / 2 D₄` decompose into exactly three `W(F₄)` orbits:

1. `1` origin coset (`0`), contributing `2`-hop direct paths (`L₀ = 2`) with weight `w₀`.
2. `12` nearest-neighbor root cosets (`r ∈ Φ⁺(D₄)`), contributing `4`-hop conjugated paths (`L₁ = 4`) with weight `w₁`.
3. `3` depth-2 leaf cosets (`(2, 0, 0, 0)`, `(0, 2, 0, 0)`, `(0, 0, 2, 0)`), contributing `6`-hop paths (`L₂ = 6`) with weight `w₂`.

Every nonnegative normalized `W(F₄)`-covariant kernel satisfies `w₀ + 12 w₁ + 3 w₂ = 1` (`w₀, w₁, w₂ ≥ 0`). The exact path-length moments, Baker-Campbell-Hausdorff leading quadratic coefficient, polar remainder radius coefficient, Parseval norm `W₂`, and ghost-coupling constant `K_gh` are closed-form rational functions of `(w₀, w₁, w₂)`:

```text
E[L]      = 2 w₀ + 48 w₁ + 18 w₂
E[L²]     = 4 w₀ + 192 w₁ + 108 w₂
B(w)      = w₀ + 72 w₁ + 45 w₂          (exact leading 1/2 E[L(L-1)] BCH remainder)
E[L³]     = 8 w₀ + 768 w₁ + 648 w₂
e_coeff   = E[L²] + E[L]²
W₂(w)     = 16 (w₀² + 12 w₁² + 3 w₂²)
K_block²  = 192 (w₁² + w₂²)
K_gh(w)   = 12 + 3 K_block²(w)
```

At the uniform `v2.21.0` baseline `w_uni = (1/16, 1/16, 1/16)`, these specialize exactly to `E[L] = 17/4`, `E[L²] = 19`, `B = 59/8`, `E[L³] = 89`, `L_max = 6`, `e_coeff = 593/16`, `W₂ = 1`, `K_block² = 3/2`, and `K_gh = 33/2`.

### Exact Real-Axis Unitary Polar Remainder and Simplex Optimization

For any Lie group `SU(N)` with real-axis norm factor `r₀ = 1` (`SU(2)`) or `r₀ = 2 / √3` (`SU(3)`), the nonlinear unitary polar remainder of the weighted 16-path block map satisfies `‖log Q_w(U) - D Q_w(1) A‖_K ≤ C_nl(w, δ) δ²` inside the real-axis invertibility disk `e(w, δ) = e_coeff(w) r₀² δ² < 1`, `s(w, δ) = E[L] r₀ δ < 1`. Dropping the depth-2 leaf weight (`w₂ = 0`) eliminates every `6`-hop path (`L_max: 6 → 4`), cutting `e_coeff` and `C_nl` sharply while keeping the continuous-BZ alias-coupled coercivity floor `c_alias_16(w)` strictly positive.

Scanning the normalized simplex `(w₀, w₁, w₂)` and certifying the Pareto frontier in pure outward-rounded `Iv` across `100%` of `B_true(2 D₄)` (`0` upward clamps, verified across all `8` gauge sectors of the `192 × 192` alias-coupled Hessian) yields the exact certified frontier below:

| Kernel `(p₀, p₁, p₂) / q` | `E[L]` | `e_coeff` | `c_alias_16` (Iv) | `c_FP(0)` (Iv) | `δ_Gribov_NH` | `SU(2) β_UV^(1,NH)` | `SU(2) β_UV^(2)` | `SU(3) β_UV^(2)` | Gain (`SU(2)` / `SU(3)`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Uniform `(1, 1, 1) / 16` | `4.25` | `37.0625` | `1.200` | `2.800` | `0.1108` | `6,850` | `26,989` | `47,422` | `1.000×` / `1.000×` |
| No-leaf `(1, 1, 0) / 13` | `3.846` | `29.870` | `0.850` | `2.800` | `0.1128` | `6,575` | `22,532` | `37,884` | `1.198×` / `1.252×` |
| **Optimal `(36, 7, 0) / 120`** | **`3.40`** | **`23.960`** | **`0.850`** | **`2.600`** | **`0.1116`** | **`6,710`** | **`19,063`** | **`32,995`** | **`1.416×` / `1.437×`** |
| Balanced `(8, 1, 0) / 20` | `3.20` | `21.440` | `0.650` | `2.340` | `0.1069` | `7,452` | `19,063` | `32,995` | `1.416×` / `1.437×` |
| Integer-moment `(12, 1, 0) / 24` | `3.00` | `19.000` | `0.500` | `2.060` | `0.1012` | `8,316` | `19,063` | `32,995` | `1.416×` / `1.437×` |

The winner `w_* = (3/10, 7/120, 0)` achieves the global minimum 2-step Balaban threshold `β_UV^(2) = 19,063` (`SU(2)`) and `32,995` (`SU(3)`) while simultaneously strictly beating the uniform baseline on 1-step non-Hermitian `β_UV^(1,NH)` (`6,710 < 6,850`, `10,590 < 10,809`), on the non-Hermitian Gribov horizon (`0.1116 > 0.1108`), and on the polar Jacobian horizon (`0.1938 > 0.1558`, `0.1678 > 0.1349`). At `β_UV^(2) - 1` (`19,062` / `32,994`), the 2-step contract cleanly fails in both Rust and TypeScript.

### Live `L = 4` Curved Jacobian Verification for `w_*`

Direct curved gauge-link evaluation on the 16-path `w_*` block map confirms every analytical bound with wide headroom:

- `SU(2)`: unitarity error `7.85 × 10⁻¹⁶`, gauge covariance error `6.29 × 10⁻¹⁶`, Jacobian finite-difference error `2.46 × 10⁻¹²`, live `C_nl(0.08) = 0.1668 ≤ 9.6945`, live `ΔS_Jac / δ² = 2.1204 ≤ 4.4706`.
- `SU(3)`: unitarity error `5.44 × 10⁻¹⁶`, gauge covariance error `8.48 × 10⁻¹⁶`, Jacobian finite-difference error `6.57 × 10⁻¹³`, live `C_nl(0.08) = 0.2192 ≤ 11.7791`, live `ΔS_Jac / δ² = 2.9190 ≤ 18.0786`.

## Part 2: Exact Classical 4D `D₄` Hasenfratz-Niedermayer Perfect Action

### Canonical 24-Cell Voronoi Blocking Kernel `u_Vor(p)`

On 4D `D₄`, the `W(F₄)`-invariant 49-site 24-cell Voronoi kernel sums over the origin (`1`), the 24 nearest-neighbor roots (`r ∈ Φ(D₄)`, weight `1/2` each), and the 24 second-shell vertices (`v ∈ S₄`, `|v|² = 4`, weight `1/8` each):

```text
u_Vor(p) = (1/16) (1 + ∑_{a=1..12} cos(p · r_a) + (1/4) ∑_{b=1..12} cos(p · v_b))
```

This kernel satisfies three exact properties (`< 10⁻¹⁵` verified in both Rust and TypeScript): `u_Vor(0) = 1`, exact double zeros (`u_Vor(s_α) = 0`, `∇ u_Vor(s_α) = 0`) at all `15` nonzero coarse alias momenta `s_α ∈ (π D₄*) / (2π D₄*)`, and exact partition of unity `∑_{α=0..15} u_Vor(k + s_α) = 1`. Defining the infinite-iteration blocking amplitude `ω(q) = ∏_{j=1}^∞ u_Vor(q / 2^j)` satisfies `ω(2 q) = u_Vor(q) ω(q)`, which guarantees that the fixed-point propagator

```text
G_FP(k) = ∑_{l ∈ 2π D₄*} |ω(k + l)|² / |k + l|² + 1 / κ
```

obeys the exact quadratic RG fixed-point identity `G_0(2 k) = (1/4) ∑_{α=0..15} |u_Vor(k + s_α)|² G_0(k + s_α)` (verified numerically to relative residual `1.815 × 10⁻⁷`).

### Exact Continuum Dispersion Across All Directions

Extracting the pole energy `E(k)` from the time-slice propagator `G_FP(t, k)` across `[1,0,0]`, `[1,1,0]`, and `[1,1,1]` up to `|k| = 1.4` confirms zero cutoff artifacts for the `D₄` Perfect Action:

| Direction & `|k|` | Continuum `E` | `ℤ⁴` Bare Rel. Err | `D₄` Bare Rel. Err | `D₄` Perfect Rel. Err |
| --- | --- | --- | --- | --- |
| `[1,0,0]`, `0.35` | `0.35` | `1.006 × 10⁻²` | `3.040 × 10⁻⁷` | `3.362 × 10⁻⁹` |
| `[1,0,0]`, `1.40` | `1.40` | `1.338 × 10⁻¹` | `1.265 × 10⁻³` | `1.860 × 10⁻⁶` |
| `[1,1,0]`, `1.40` | `1.40` | `1.009 × 10⁻¹` | `1.589 × 10⁻²` | `3.940 × 10⁻⁷` |
| `[1,1,1]`, `1.40` | `1.40` | `8.984 × 10⁻²` | `1.988 × 10⁻²` | `1.626 × 10⁻⁶` |
| **Max across BZ** | — | **`1.338 × 10⁻¹`** | **`1.988 × 10⁻²`** | **`1.860 × 10⁻⁶`** |

### Exponential Locality on `D₄` vs `ℤ⁴`

Inverting `G_FP(k)` on `D₄` vs `ℤ⁴` and tuning `κ` to maximize the universal `C = 1` minimax exponential decay rate `γ_loc = min_{r > 0} (-ln(|ρ_FP(r) / ρ_FP(0)|) / (|r| / a_nn))` yields `γ_loc(D₄) = 3.584` (`κ_opt = 2.2`) versus `γ_loc(ℤ⁴) = 3.045` (`κ_opt = 3.3`), a `+17.7%` sharper locality decay per nearest-neighbor spacing on `D₄`.

| `D₄` Shell `r²` | `|r| / a_nn` | Multiplicity | `|ρ_FP(r) / ρ_FP(0)|` | `exp(-3.5837 |r| / a_nn)` |
| --- | --- | --- | --- | --- |
| `0` | `0.000` | `1` | `1.000000` | `1.000000` |
| `2` | `1.000` | `24` | `2.3226 × 10⁻²` | `2.7774 × 10⁻²` |
| `4` | `1.414` | `24` | `6.2946 × 10⁻³` | `6.2946 × 10⁻³` |
| `6` | `1.732` | `96` | `2.0076 × 10⁻³` | `2.0151 × 10⁻³` |
| `8` | `2.000` | `24` | `7.2450 × 10⁻⁴` | `7.7139 × 10⁻⁴` |
| `10` | `2.236` | `144` | `3.1481 × 10⁻⁴` | `3.3099 × 10⁻⁴` |
| `12` | `2.449` | `96` | `1.4202 × 10⁻⁴` | `1.5407 × 10⁻⁴` |
| `14` | `2.646` | `192` | `6.5759 × 10⁻⁵` | `7.6249 × 10⁻⁵` |

## Part 3: Non-Abelian `SU(2)` Saddle-Point Blocking and `L = 4` Glueball Spectrum

### Exact `W(F₄)` 3-Loop Action Census and Saddle-Point Minimization

Enumerating minimal `W(F₄)`-invariant gauge loops per `D₄` site gives exactly `32` triangles (`1×` continuum `F²`), `48` planar 60/120-degree rhombi (`6×` continuum `F²`), and `48` twisted `6`-link chairs (`12` orthogonal positive-root triples times `4` orientations, `24×` continuum `F²`), yielding the exact tree-level continuum normalization `c₁ + 6 c₂ + 24 c₃ = 1`.

Solving the nonlinear `SU(2)` fixed-point saddle-point problem `S_FP(V) = min_U [S_FP(U) + κ T_D4(V, U)]` (`κ = 2.0`) via Riemannian L-BFGS with analytic `SU(2)` link gradients achieves:

- Analytic gradient finite-difference error: `2.80 × 10⁻¹⁰`.
- Exact gauge invariance `|S_FP(V^g) - S_FP(V)|`: `4.08 × 10⁻¹⁴` (`< 10⁻¹³`).
- Maximum stationary gradient `‖∇ S‖_∞`: `5.59 × 10⁻⁸`.
- Fitted 3-loop `W(F₄)` Perfect Action: `c₁ = 0.090435`, `c₂ = 0.019655`, `c₃ = 0.032985` (`c₁ + 6 c₂ + 24 c₃ = 1.000000000000`), slashing the fixed-point self-consistency residual from `4.0701` (bare `D₄` Wilson) down to `0.0262` (`155.08×` reduction).

### Live `L = 4` Constituent-Gluon Glueball Correlators and Rotational Isotropy

Evaluating deterministic zero-PRNG `L = 4` transverse-gluon Wick correlators (`0++`, `2++(E)`, `2++(T₂)`) on the exact 26-point degree-5 `O_h` Lebedev sphere shell compares rotational symmetry across all three actions:

| Lattice Action | `m(0++)` | `m(2++ E)` | `m(2++ T₂)` | Spin-2 Splitting `|1 - m_E/m_{T₂}|` | Dispersion Anisotropy `|v_{110}/v_{100} - 1|` |
| --- | --- | --- | --- | --- | --- |
| Cubic `ℤ⁴` Wilson | `1.2781` | `2.9187` | `2.9485` | `1.011 × 10⁻²` | `3.846 × 10⁻²` |
| Bare `D₄` Wilson | `1.2937` | `3.7054` | `3.7059` | `1.367 × 10⁻⁴` | `5.947 × 10⁻⁴` |
| `D₄` Perfect Action | `1.2999` | `3.3997` | `3.3998` | `9.084 × 10⁻⁶` | `3.121 × 10⁻⁵` |

`D₄` Perfect Action cuts spin-2 rotational splitting by `15×` below bare `D₄` Wilson and `1,113×` below cubic `ℤ⁴` Wilson, and cuts `[1,1,0]/[1,0,0]` dispersion anisotropy by `19×` below bare `D₄` Wilson and `1,232×` below cubic `ℤ⁴` Wilson.

## Part 4: Lean `4.35.0` Formalization and Epistemic Boundaries

The Lean module `code/proof/Vibe/D4PerfectActionAndOptimalBlocking.lean` compiles cleanly under Lean `4.35.0` (`0 sorry`, `0` axioms, `0 native_decide`, `0 open Classical`, `0` warnings) with five headline theorems:

1. `thm_dpab_weighted_b16_moments_and_polar_remainder`: exact algebraic moments and polar remainder `e_coeff(w)` for any normalized `W(F₄)` kernel, specializing to `593/16` at uniform `w_uni` and `599/25` at optimal `w_*`.
2. `thm_dpab_optimal_kernel_strict_beta_uv_reduction`: exact rational proof that `w_* = (3/10, 7/120, 0)` strictly reduces both `SU(2)` and `SU(3)` 1-step and 2-step Balaban thresholds below `26,989` and `47,422` while enlarging `δ_Gribov_NH` and `δ_Jac`.
3. `thm_dpab_fixed_point_rg_eigenvalue_and_continuum_dispersion`: exact algebraic quadratic RG fixed-point invariance, geometric fixed point `C_FP = 4 / (3 κ)`, zero-artifact continuum dispersion pole `E = |k|`, and kernel-decided 3-loop `W(F₄)` census (`32` triangles, `48` rhombi, `48` twisted `6`-link chairs, `1 : 6 : 24` normalization).
4. `thm_dpab_d4_exponential_locality_envelope`: monotonicity and stability of universal `C = 1` exponential locality envelopes and exact rational verification of the `D₄` vs `ℤ⁴` decay and dispersion hierarchy.
5. `thm_dpab_tier_c_quantum_perfect_action_boundary`: constructive Tier C countermodel demonstrating that classical tree-level Hasenfratz-Niedermayer perfection (`classicalDispDefect = 0`, `classicalFpResidual = 0`) does not by itself imply a non-perturbative continuum Yang-Mills mass gap `Δ_YM > 0`.

### Epistemic Boundaries (Tier C)

This work proves exact finite-step `a → 2a → 4a` UV RG threshold reductions, exact classical tree-level fixed-point perfection, and non-Abelian `SU(2)` saddle-point blocking fits. It does **not** construct an all-orders non-perturbative quantum perfect action and does **not** prove the continuum 4D Yang-Mills mass gap.

## Reproducibility

```sh
cargo test --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml
cargo test --release --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml -- --mode full --out code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/results-full.json
npx tsx test/verify/d4-perfect-action-and-optimal-blocking.ts
```
