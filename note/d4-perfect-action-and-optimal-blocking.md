# Exact 4D `D₄` Hasenfratz-Niedermayer Perfect Action and Optimal `W(F₄)` Blocking

This note documents the exact 4D `D₄` Hasenfratz-Niedermayer fixed-point (perfect) action and the convex-optimized `W(F₄)`-covariant 3-weight blocking kernel on the 16-site coset block `B₁₆ = D₄ / 2 D₄`. Every analytical bound in Part 1 is certified in pure outward-rounded IEEE-754 interval arithmetic with zero upward clamps across `100%` of the continuous coarse Brillouin zone `B_true(2 D₄)`, independently cross-checked by a pure TypeScript interval mirror (`< 10⁻⁹` absolute / `< 10⁻¹²` relative parity across all checks and `10/10` live perturbed-computation mutants), and backed by five Lean `4.35.0` theorems (`0 sorry`, `0` axioms, `0 native_decide`, `0 classical`).

## Executive Summary

| Quantity | Baseline / Reference | New Certified Result | Improvement |
| --- | --- | --- | --- |
| `W(F₄)` blocking kernel `(w₀, w₁, w₂)` | Uniform `(1/16, 1/16, 1/16)` | Balanced `(2/5, 1/20, 0)` (global `10⁻⁴` winner) | Depth-2 leaf weight `w₂ = 0`, `L_max: 6 → 4` |
| Polar remainder radius `e_coeff = E[L²] + E[L]²` | `593/16 = 37.0625` | `536/25 = 21.44` (`(3/10, 7/120, 0): 23.96`) | `1.729×` smaller |
| Polar Jacobian horizon `δ_Jac` (`SU(2)` / `SU(3)`) | `0.1558` / `0.1349` | `0.2048` / `0.1774` | `+31.5%` / `+31.5%` |
| 2-step `β_UV^(2)` on `v2.21.0` `10⁻³` `δ₀`-grid (`SU(2)` / `SU(3)`) | `26,989` / `47,422` | `19,063` / `32,995` | `1.416×` / `1.437×` lower |
| 2-step `β_UV^(2)` on refined `10⁻⁴` `δ₀`-grid (`SU(2)` / `SU(3)`) | `26,888` / `46,684` | `18,759` / `32,021` | `1.433×` / `1.458×` lower |
| Tree-level dispersion max error (`|k| ≤ 1.4`) | `ℤ⁴: 0.1338`, bare `D₄: 0.0199` | `D₄` Perfect: `1.860 × 10⁻⁶` | `10,685×` vs `D₄`, `71,903×` vs `ℤ⁴` |
| Universal `C = 1` locality rate `γ_loc` (per `a_nn` / per `V_site^{1/4}`) | `ℤ⁴: 3.044` / `3.044` (`κ = 4.1`) | `D₄: 3.584` / `3.013` (`κ = 2.2`) | `+17.7%` per `a_nn`, matched (`-1.0%`) per `V_site^{1/4}` |
| Non-Abelian `SU(2)` true final-`c*` FP residual (train / held-out) | `4.2332` / `4.3129` (bare `D₄` Wilson) | `0.0521` / `0.0728` (`c* = (0.0807, 0.0158, 0.0343)`) | `81.31×` train / `59.28×` held-out |
| Wick-bubble spin-2 splitting `|1 - m_E / m_{T₂}|` at `|q| = π/(2 a_nn)` | `ℤ⁴: 1.01 × 10⁻²`, `D₄` Wilson: `1.37 × 10⁻⁴` | `D₄` 3-loop `c*`: `6.14 × 10⁻³`, exact `G_FP`: `9.08 × 10⁻⁶` | Exact `G_FP` `15×` vs `D₄`, `1,113×` vs `ℤ⁴` |

## Part 1: Optimal `W(F₄)`-Covariant 3-Weight Blocking Kernel on `B₁₆`

### Coset Geometry and Exact Algebraic Moments

Under `D₄ → 2 D₄`, the 16 spatial cosets of `B₁₆ = D₄ / 2 D₄` decompose into exactly three `W(F₄)` orbits:

1. `1` origin coset `(0, 0, 0, 0)`, contributing `2`-hop direct paths (`L₀ = 2`) with weight `w₀`.
2. `12` nearest-neighbor root cosets (`r ∈ Φ⁺(D₄)`), contributing `4`-hop conjugated paths (`L₁ = 4`) with weight `w₁`.
3. `3` depth-2 leaf cosets `(1, 1, 1, 1)`, `(1, 1, 1, -1)`, and `(2, 0, 0, 0)`, contributing `6`-hop paths (`L₂ = 6`) with weight `w₂`.

Every nonnegative normalized `W(F₄)`-covariant kernel satisfies `w₀ + 12 w₁ + 3 w₂ = 1` (`w₀, w₁, w₂ ≥ 0`). The exact path-length moments, Baker-Campbell-Hausdorff leading quadratic coefficient, polar remainder radius coefficient, Parseval norm `W₂`, linear Faddeev-Popov tree-load cross-term coefficient, and ghost-coupling constant `K_gh` are closed-form rational functions of `(w₀, w₁, w₂)`:

```text
E[L]           = 2 w₀ + 48 w₁ + 18 w₂
E[L²]          = 4 w₀ + 192 w₁ + 108 w₂
B(w)           = w₀ + 72 w₁ + 45 w₂          (exact leading 1/2 E[L(L-1)] BCH remainder)
E[L³]          = 8 w₀ + 768 w₁ + 648 w₂
e_coeff        = E[L²] + E[L]²
W₂(w)          = 16 (w₀² + 12 w₁² + 3 w₂²)
K_block²       = 192 (w₁² + w₂²)
K_gh(w)        = 12 + 3 K_block²(w)
L_cross(w)     = 16 (w₁ + 2 w₂)              (exact linear cross-term coefficient; 3 at uniform)
L_64(w)        = 64 (w₁² + 2 w₂²)            (exact quadratic tree-load coefficient; 3/4 at uniform)
C_FP^lo(w)     = 4 g_diag + L_cross(w) √(γ_gh g_diag) + L_64(w) γ_gh / c_FP(0)
```

At the uniform `v2.21.0` baseline `w_uni = (1/16, 1/16, 1/16)`, these specialize identically to `E[L] = 17/4`, `E[L²] = 19`, `B = 59/8`, `E[L³] = 89`, `L_max = 6`, `e_coeff = 593/16`, `W₂ = 1`, `K_block² = 3/2`, `K_gh = 33/2`, `L_cross = 3`, and `L_64 = 3/4`. The polymer entropy constant `μ_all = 14¹⁴ / 13¹³` and `ln μ_all` are derived directly in pure `Iv` in both Rust and TypeScript with zero hardcoded literals.

### Exact Real-Axis Unitary Polar Remainder and `10⁻³` vs `10⁻⁴` Optimization

For `SU(N)` with real-axis norm factor `r₀ = 1` (`SU(2)`) or `r₀ = 2 / √3` (`SU(3)`), the nonlinear unitary polar remainder of the weighted 16-path block map satisfies `‖log Q_w(U) - D Q_w(1) A‖_K ≤ C_nl(w, δ) δ²` inside the real-axis invertibility disk `e(w, δ) = e_coeff(w) r₀² δ² < 1`, `s(w, δ) = E[L] r₀ δ < 1`. Dropping the depth-2 leaf weight (`w₂ = 0`) eliminates every `6`-hop path (`L_max: 6 → 4`), contracting `e_coeff` and `C_nl` sharply while preserving a strictly positive continuous-BZ alias-coupled coercivity floor `c_alias_16(w) > 0`.

On the `v2.21.0`-matched `10⁻³` `δ₀`-grid, three zero-leaf kernels (`(8,1,0)/20`, `(12,1,0)/24`, and `(36,7,0)/120`) tie at `19,063` (`SU(2)`) / `32,995` (`SU(3)`) because the binding Step-1 Peierls constraint `peierls₁(β₀, δ₀) ≥ 1` depends only on `(β₀, δ₀, ln μ_all)` once `r₁ < r_adm_max` closes at `δ₀ = 0.069` (`SU(2)`) / `0.066` (`SU(3)`). Refining the sweep to `10⁻⁴` across all kernels (including `uniform_baseline`) cleanly breaks the discretization tie and selects **`balanced_8_1_0_over_20` = `(2/5, 1/20, 0)`** as the true global minimum at `18,759` (`SU(2)`) / `32,021` (`SU(3)`), while **`high_coerc_36_7_0_over_120` = `(3/10, 7/120, 0)`** remains the strongest Pareto option when simultaneously widening `δ_Gribov_NH` (`0.1116 > 0.1108`) and lowering 1-step `β_UV^(1,NH)` (`6,710 < 6,850`, `10,590 < 10,809`).

In `--mode full`, every kernel in the table below is certified across `100%` of `B_true(2 D₄)` in pure outward-rounded `Iv` (`0` upward clamps) AND verified via literal `192 × 192` pure-`Iv` Hermitian Cholesky across all `8` coarse `L = 4` Bloch momentum sectors of `2 D₄ / (4 ℤ)⁴`. In `--mode smoke`, skipped `192 × 192` checks honestly emit `direct_192_all8_certified: false` and `direct_192_min_piv: 0.0`.

| Kernel `(p₀, p₁, p₂) / q` | `e_coeff` | `c_alias_16` | `c_FP(0)` | `δ_Gribov_NH` | `10⁻³` `SU(2)` / `SU(3)` | `10⁻⁴` `SU(2)` / `SU(3)` | `10⁻⁴` Gain vs Uniform |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Uniform `(1, 1, 1) / 16` | `37.0625` | `1.200` | `2.800` | `0.1108` | `26,989` / `47,422` | `26,888` / `46,684` | `1.000×` / `1.000×` |
| No-leaf `(1, 1, 0) / 13` | `29.870` | `0.850` | `2.800` | `0.1128` | `22,532` / `37,884` | `21,844` / `37,884` | `1.231×` / `1.232×` |
| High-coerc `(36, 7, 0) / 120` | `23.960` | `0.850` | `2.600` | `0.1116` | `19,063` / `32,995` | `19,001` / `32,665` | `1.415×` / `1.429×` |
| Integer-moment `(12, 1, 0) / 24` | `19.000` | `0.500` | `2.060` | `0.1012` | `19,063` / `32,995` | `18,879` / `32,021` | `1.424×` / `1.458×` |
| **Balanced `(8, 1, 0) / 20`** | **`21.440`** | **`0.650`** | **`2.340`** | **`0.1069`** | **`19,063` / `32,995`** | **`18,759` / `32,021`** | **`1.433×` / `1.458×`** |

### Live `L = 4` Curved Jacobian Verification for `(8, 1, 0) / 20`

Direct curved gauge-link evaluation on the 16-path `(8, 1, 0) / 20` block map confirms every analytical bound with wide headroom:

- `SU(2)`: unitarity error `6.28 × 10⁻¹⁶`, gauge covariance error `5.40 × 10⁻¹⁶`, Jacobian finite-difference error `2.63 × 10⁻¹²`, live `C_nl(0.08) = 0.2204 ≤ 8.3480`, live `ΔS_Jac / δ² = 2.0641 ≤ 3.8562`.
- `SU(3)`: unitarity error `7.77 × 10⁻¹⁶`, gauge covariance error `5.67 × 10⁻¹⁶`, Jacobian finite-difference error `1.07 × 10⁻¹²`, live `C_nl(0.08) = 0.2174 ≤ 10.0618`, live `ΔS_Jac / δ² = 2.9268 ≤ 15.4197`.

## Part 2: Exact Classical 4D `D₄` Hasenfratz-Niedermayer Perfect Action

### Canonical 24-Cell Voronoi Blocking Kernel `u_Vor(p)`

On 4D `D₄`, the `W(F₄)`-invariant 49-site 24-cell Voronoi kernel sums over the origin (`1`), the 24 nearest-neighbor roots (`r ∈ Φ(D₄)`, weight `1/2` each), and the 24 second-shell vertices (`v ∈ S₄`, `|v|² = 4`, weight `1/8` each):

```text
u_Vor(p) = (1/16) (1 + ∑_{a=1..12} cos(p · r_a) + (1/4) ∑_{b=1..12} cos(p · v_b))
```

This kernel satisfies `u_Vor(0) = 1`, exact double zeros (`u_Vor(s_α) = 0` and `∇ u_Vor(s_α) = 0`) at all `15` nonzero coarse alias momenta `s_α ∈ (π D₄*) / (2π D₄*)` (proved directly in Lean `4.35.0` and verified numerically to `< 10⁻¹⁵`), and exact partition of unity `∑_{α=0..15} u_Vor(k + s_α) = 1`. Defining `ω(q) = ∏_{j=1}^∞ u_Vor(q / 2^j)` obeys `ω(2 q) = u_Vor(q) ω(q)`, which guarantees exact quadratic RG fixed-point invariance at `κ = ∞`:

```text
G_0(2 k) = (1/4) ∑_{α=0..15} |u_Vor(k + s_α)|² G_0(k + s_α)
```

verified numerically to relative residual `1.815 × 10⁻⁷`. For Parseval-sum-1 non-overlapping blocking, adding a constant `1 / κ` produces the exact geometric fixed point `C_FP = 4 / (3 κ)`. For overlapping `u_Vor`, `G_FP(k) = G_0(k) + 1 / κ` adds a strictly local contact term `1 / κ` at `r = 0` that optimizes real-space locality while leaving all `t ≥ 1` Euclidean time-slice propagators and the continuum dispersion pole `E(k) = |k|` identically unchanged.

### Exact Continuum Dispersion Across All Directions

Extracting the pole energy `E(k)` from the unfolded Euclidean time-slice propagator `G_FP(t, k)` across `[1,0,0]`, `[1,1,0]`, and `[1,1,1]` up to `|k| = 1.4` confirms zero tree-level cutoff artifacts:

| Direction and `|k|` | Continuum `E` | `ℤ⁴` Bare Rel. Err | `D₄` Bare Rel. Err | `D₄` Perfect Rel. Err |
| --- | --- | --- | --- | --- |
| `[1,0,0]`, `0.35` | `0.35` | `1.006 × 10⁻²` | `3.040 × 10⁻⁷` | `3.362 × 10⁻⁹` |
| `[1,0,0]`, `1.40` | `1.40` | `1.338 × 10⁻¹` | `1.265 × 10⁻³` | `1.860 × 10⁻⁶` |
| `[1,1,0]`, `1.40` | `1.40` | `1.009 × 10⁻¹` | `1.589 × 10⁻²` | `3.940 × 10⁻⁷` |
| `[1,1,1]`, `1.40` | `1.40` | `8.984 × 10⁻²` | `1.988 × 10⁻²` | `1.626 × 10⁻⁶` |
| **Max across BZ** | `all` | **`1.338 × 10⁻¹`** | **`1.988 × 10⁻²`** | **`1.860 × 10⁻⁶`** |

### All-Orbit Exponential Locality on `D₄` vs `ℤ⁴`

Evaluating `rho_abs_max` across every distinct symmetry orbit in every shell (including multi-orbit shells `D₄` `r² = 4, 10, 12` and `ℤ⁴` `r² = 4`) and tuning `κ` to maximize the universal `C = 1` minimax exponential decay rate gives:

- **Per nearest-neighbor hop (`a_nn`: `√2` on `D₄`, `1` on `ℤ⁴`):** `γ_loc(D₄) = 3.584` (`κ_opt = 2.2`) vs `γ_loc(ℤ⁴) = 3.044` (`κ_opt = 4.1`), `+17.7%` sharper decay per hop on `D₄`.
- **Per matched 4-volume site-density scale (`V_site^{1/4} = 2^{1/4}` on `D₄`, `1` on `ℤ⁴`):** `γ_vsite(D₄) = 3.584 × 2^{-1/4} = 3.013` vs `γ_vsite(ℤ⁴) = 3.044`, matched within `1.0%` at equal physical site density while enjoying exact `W(F₄)` isotropy.

| `D₄` Shell `r²` | `|r| / a_nn` | Multiplicity | `|ρ_FP(r) / ρ_FP(0)|` (all-orbit max) | `exp(-3.5837 |r| / a_nn)` |
| --- | --- | --- | --- | --- |
| `0` | `0.000` | `1` | `1.000000` | `1.000000` |
| `2` | `1.000` | `24` | `2.3226 × 10⁻²` | `2.7774 × 10⁻²` |
| `4` | `1.414` | `24` | `6.2946 × 10⁻³` | `6.2946 × 10⁻³` |
| `6` | `1.732` | `96` | `2.0076 × 10⁻³` | `2.0151 × 10⁻³` |
| `8` | `2.000` | `24` | `7.2450 × 10⁻⁴` | `7.7139 × 10⁻⁴` |
| `10` | `2.236` | `144` | `3.1481 × 10⁻⁴` | `3.3099 × 10⁻⁴` |
| `12` | `2.449` | `96` | `1.4202 × 10⁻⁴` | `1.5407 × 10⁻⁴` |
| `14` | `2.646` | `192` | `6.5759 × 10⁻⁵` | `7.6249 × 10⁻⁵` |

## Part 3: Non-Abelian `SU(2)` Saddle-Point Blocking and Wick-Bubble Isotropy

### Exact `W(F₄)` 3-Loop Action Census and Saddle-Point Minimization

Enumerating minimal `W(F₄)`-invariant gauge loops per `D₄` site gives `32` triangles (`1×` continuum `F²`), `48` planar 60/120-degree rhombi (`6×` continuum `F²`), and `48` twisted `6`-link chairs (`12` orthogonal positive-root triples times `4` orientations, `24×` continuum `F²`), yielding the exact tree-level continuum normalization `c₁ + 6 c₂ + 24 c₃ = 1`.

Solving the nonlinear `SU(2)` fixed-point saddle-point problem `S_FP(V) = min_U [S_FP(U) + κ T_D4(V, U)]` (`κ = 2.0`) via **Riemannian Barzilai-Borwein gradient descent with Armijo backtracking** and analytic `SU(2)` link gradients achieves:

- Analytic gradient finite-difference error: `2.84 × 10⁻¹⁰`.
- Exact gauge invariance `|S_FP(V^g) - S_FP(V)| / S_FP(V)`: `6.43 × 10⁻¹⁴` (`< 10⁻¹³`).
- Maximum stationary gradient `‖∇ S‖_∞`: `9.80 × 10⁻⁸`.
- Fitted 3-loop `W(F₄)` Perfect Action: `c₁ = 0.080746`, `c₂ = 0.015824`, `c₃ = 0.034346` (`c₁ + 6 c₂ + 24 c₃ = 1.000000000000`).
- **True final-`c*` self-consistency residual** (re-minimizing `min_U [S(U; c*) + κ T(V, U)]` at final `c*`):
  - Training ensemble: `0.0521` vs bare `D₄` Wilson `4.2332` (**`81.31×` reduction**).
  - Unseen held-out ensemble: `0.0728` vs bare `D₄` Wilson `4.3129` (**`59.28×` reduction**).

### Free Massive Constituent-Gluon Wick-Bubble Rotational-Isotropy Diagnostic

To measure tree-level lattice rotational-symmetry breaking cleanly without Monte Carlo noise, we evaluate a deterministic zero-PRNG **free massive constituent-gluon Wick-bubble rotational-isotropy diagnostic** on the 26-point degree-5 `O_h` Lebedev sphere shell at `|q| = π / (2 a_nn)` across all four actions (explicitly NOT a non-perturbative `L = 4` Monte Carlo or transfer-matrix glueball spectrum):

| Lattice Action | `m(0++)` | `m(2++ E)` | `m(2++ T₂)` | Spin-2 Splitting `|1 - m_E/m_{T₂}|` | Dispersion Anisotropy `|v_{110}/v_{100} - 1|` |
| --- | --- | --- | --- | --- | --- |
| Cubic `ℤ⁴` Wilson | `1.2781` | `2.9187` | `2.9485` | `1.011 × 10⁻²` | `3.846 × 10⁻²` |
| Bare `D₄` Wilson (`c = (1, 0, 0)`) | `1.2937` | `3.7054` | `3.7059` | `1.367 × 10⁻⁴` | `5.947 × 10⁻⁴` |
| Fitted 3-loop `D₄` (`c* = (0.0807, 0.0158, 0.0343)`) | `1.2801` | `3.5761` | `3.5543` | `6.144 × 10⁻³` | `2.860 × 10⁻²` |
| Exact infinite-range `D₄` `G_FP` | `1.2999` | `3.3997` | `3.3998` | `9.084 × 10⁻⁶` | `3.121 × 10⁻⁵` |

Evaluating the actual fitted 3-loop action `c*` reveals an authentic physical tradeoff: the compact 3-loop fit places `24 c₃ = 82.4%` of its `F²` normalization into the `6`-link twisted chair to achieve a `59.3×` held-out non-Abelian fixed-point residual drop on coarse `L' = 2` fields, which remains `1.65×` more isotropic than cubic `ℤ⁴` Wilson on spin-2 splitting (`6.14 × 10⁻³` vs `1.01 × 10⁻²`) while trading away part of the bare `D₄` triangle's `W(F₄)` 5-design `O(k⁴)` isotropy (`1.37 × 10⁻⁴`). The exact infinite-range `D₄` `G_FP` eliminates both `O(k⁴)` and `O(k⁶)` cutoff artifacts (`9.08 × 10⁻⁶`, `15×` below bare `D₄` and `1,113×` below `ℤ⁴`).

## Part 4: Lean `4.35.0` Formalization and Epistemic Boundaries

The Lean module `code/proof/Vibe/D4PerfectActionAndOptimalBlocking.lean` compiles cleanly under Lean `4.35.0` (`0 sorry`, `0` axioms, `0 native_decide`, `0 open Classical`, `0` warnings) with five headline theorems:

1. `thm_dpab_weighted_b16_moments_and_polar_remainder`: exact algebraic moments, `L_cross = 16 (w₁ + 2 w₂)`, `K_gh`, and `e_coeff` for any normalized `W(F₄)` kernel, specializing to `593/16` (uniform), `536/25` (`(2/5, 1/20, 0)`), `599/25` (`(3/10, 7/120, 0)`), and `19` (`(1/2, 1/24, 0)`).
2. `thm_dpab_optimal_kernel_strict_beta_uv_reduction`: direct Lean `Real.sqrt` Fan-Hoffman separation from `kGh` (uniform fails at `1109/10000`, `(3/10, 7/120, 0)` passes at `1116/10000`, `(2/5, 1/20, 0)` passes at `1069/10000`), direct `polarECoeff` disk separation (`≤ 9/10` at optimal horizons vs `> 9/10` past uniform horizons), scoped rational ratio verification of the `Iv`-certified `10⁻³` and `10⁻⁴` thresholds, and inverse-square Peierls scaling monotonicity.
3. `thm_dpab_fixed_point_rg_eigenvalue_and_continuum_dispersion`: direct Lean proof of `u_Vor(0) = 1` and exact double zeros `u_Vor(s_α) = 0`, `∇ u_Vor(s_α) = 0` at all `15` nonzero `D₄` aliases, exact finite-shell quadratic RG invariance at `κ = ∞`, geometric fixed point `C_FP = 4 / (3 κ)` for non-overlapping Parseval-sum-1 blocking, zero-artifact continuum dispersion pole `E = |k|`, and kernel-decided 3-loop `W(F₄)` census (`32` triangles, `48` rhombi, `48` twisted `6`-link chairs, `1 : 6 : 24` normalization).
4. `thm_dpab_d4_exponential_locality_envelope`: universal `C = 1` exponential locality envelope monotonicity and stability plus exact rational verification of the all-orbit `D₄` vs `ℤ⁴` locality and dispersion hierarchy.
5. `thm_dpab_tier_c_quantum_perfect_action_boundary`: concrete mathematical Euclidean correlator boundary proving that `G_free(t) = 1 / (t + 1)²` and `G_gapped(1, t) = exp(-t)` are both strictly positive on `[0, ∞)` and compatible with exact tree-level dispersion `E = |k|`, yet `G_free` violates every exponential decay bound `C exp(-m t)` (`∀ m > 0, C > 0, ∃ t : ℕ`).

### Epistemic Boundaries (Tier C)

This work proves exact finite-step `a → 2a → 4a` UV RG threshold reductions, exact classical tree-level fixed-point perfection, non-Abelian `SU(2)` saddle-point blocking fits on training and held-out ensembles, and free constituent-gluon Wick-bubble rotational-isotropy diagnostics. It does **not** run a non-perturbative Monte Carlo glueball spectrum, does **not** construct an all-orders non-perturbative quantum perfect action, and does **not** prove the continuum 4D Yang-Mills mass gap.

## Reproducibility

```sh
cargo test --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml
cargo test --release --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml -- --mode full --out code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/results-full.json
npx tsx test/verify/d4-perfect-action-and-optimal-blocking.ts
```
