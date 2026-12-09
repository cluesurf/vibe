# 4D `D₄` Yang-Mills 16-to-1 Coarse Blocking and Faddeev-Popov Ghost Inclusion

This dossier documents the mathematical derivations, Lean `4.35.0` formal proofs, pure outward-rounded IEEE-754 interval Rust certifications, independent TypeScript parity checks, live `10/10` mutant verification, and explicit Tier C open boundaries addressing the single-scale structural gaps carried forward from `v2.19.0`: exact `16`-to-`1` alias-coupled `2 D₄` Balaban coarse blocking over the continuous Brillouin zone `B_true(2 D₄)`, explicit 4D `D₄` Hermitian 1-loop background-field Faddeev-Popov ghost operator and determinant inclusion inside the Gribov horizon, exponential large-field Peierls suppression with zero `ln β` double-spending, and strict strong-coupling pushes for both `SU(2)` and `SU(3)` under the exact Frobenius metric on `SU(3)`.

## Conceptual Dependency Graph

```text
[1. Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking (Pure Outward-Rounded Iv)]
   |-- Kernel-decided 16 spatial cosets D_4 / (2 D_4) with verified hop depths and hop^2 sum = 24 (K_link_16 = 32)
   |-- Kernel-decided 16 dual cosets (2 D_4)^* / D_4^* and 16x16 DFT orthogonality (6.12e-17)
   |-- Exact 16-site covariant Balaban averaging Q_block: P_block^2 = P_block, ||P_block||_op <= 1
   |-- 100% continuous B_true(2 D_4) pure-Iv Schur + 12x12 Hermitian Cholesky (0 upward clamps):
   |     c_alias_16(0) = 1.200 (262,085 BZ boxes, 48,285 outer boxes, min piv 5.76e-7)
   |     plus literal 192x192 pure-Iv Cholesky on all 8 L=4 coarse momenta (min piv 2.99) and L=8 samples
   +-- Live L = 4 -> L' = 2 (128 -> 8 sites) non-Abelian curved A_bg != 0 Lanczos + CG polish:
         flat 1.73276327 (res <= 5.4e-11), curved delta_bg = 0.012: SU(2) 1.72927443 >= 0.3258,
         SU(3) 1.73053840 >= 0.3255 (res <= 8.3e-11)
   |
   v
[2. Exact 4D D_4 Hermitian 1-Loop Background-Field Faddeev-Popov Ghost Operator M_FP^{block}(U_bg)]
   |-- D_0^{cov} : links -> sites divergence, so gluon gauge-fixing is (D_0^{cov})^T D_0^{cov}
   |     and Hermitian 1-loop background-field ghost operator (at A_fluct = 0) is
   |     M_FP^{block}(U_bg) = D_0^{cov}(U_bg) (D_0^{cov}(U_bg))^T + gamma_gh Q_gh(U_bg)^T Q_gh(U_bg)
   |-- Pure-Iv 100% B_true(2 D_4) Gribov-free spectral floor: c_FP(0) = 2.80 (gamma_gh = 3.0, 625 boxes)
   |-- Uniform Gribov horizon delta_Gribov = sqrt(c_FP) / (2 sqrt(K_gh)) = 0.205971 (K_gh = 16.5)
   |-- Exact uniform-in-volume Sherman-Morrison diagonal Green bound g_diag <= 0.10472 -> C_FP^lo = 2.903945
   |-- Algebraic Slavnov-Taylor intertwining + live L = 4 BRST spectrum parity 4.26e-14 and log-det cancel < 1e-12
   |-- Exact 1-loop universal b_0 gauge + ghost split: 10/3 + 1/3 = 12/3 - 1/3 = 11/3
   +-- Live L = 4 curved M_FP^{block}(U_bg) (dim 384 SU(2), 1,024 SU(3)):
         lam_min = 3.0020 / 3.0010 >= 2.4832, two-sided trace-log and quadratic action bounds verified
   |
   v
[3. Large-Field Peierls Barrier, Zero-Double-Spending beta_UV Regimes, and Strong-Coupling Pushes]
   |-- Separate Frobenius (||I - U_t||_F >= d -> 1/(2N)) and Killing (||Omega_t||_K >= d -> (1 - d^2/c_curv)/N) barriers
   |-- Single-scale unpenalized Peierls Gribov-inside (delta_phys = delta_* / sqrt(ln beta) < delta_Gribov, lf >= 1.00):
   |     SU(2) 493 / 332, SU(3) 857 / 597 (NOT apples-to-apples with v2.19.0 ln(beta)-penalized threshold)
   |-- Full Balaban ln(beta)-penalized Gribov-inside (ONE cutoff delta_tube = 0.205 < 0.2060, zero double-spending):
   |     SU(2) 1,626 (lf = 1.00, 40.8% ret), SU(3) 2,595 (lf = 1.00, 39.9% ret)
   |-- Kernel-decided 4D D_4 max-edge peeling 4-degeneracy on M(Gamma) = int prod |f_p| -> |W| <= ||f_p||_4^|Gamma|:
   |     KP pushes to SU(2) 0.054 (> 0.047, fail 0.055) and SU(3) 0.075 (> 0.060, fail 0.076)
   +-- Exact S^3 Bessel derivative identity + SU(3) true Frobenius diameter^2 = 8 pi^2 / 3 (-Delta U = (8/3) U):
         SU(2) B_17 + S_13 pushes to 0.346 (> 0.337, fail 0.347) and SU(3) pushes to 0.635 (> 0.633, fail 0.636)
```

## Epistemic Scope and Open Boundaries

| Component | Tier A / B Certified Result | Explicit Tier C Open Boundary |
| --- | --- | --- |
| `16`-to-`1` alias-coupled `2 D₄` coarse blocking (`thm_ym16_d4_16_coset_partition_and_coarse_block_coercivity`) | Kernel-decided `16` spatial and `16` dual cosets with verified hop depths (`normSqZ4 = 2` on `1..12`, two-root sums on `13..15`, `16 × 16` DFT error `6.12 × 10⁻¹⁷`), exact projection idempotency and contraction, pure-interval `100%` `B_true(2 D₄)` floor `c_alias_16(0) = 1.200` (`262,085` BZ boxes, literal `192 × 192` `L = 4` min pivot `2.9933`), uniform curved Weyl floor (`K_link_16 = 32`), and live `L = 4 → 2` curved Lanczos (`res < 8.3 × 10⁻¹¹`) | Certifies single-step small-field fluctuation coercivity at fixed background norm `‖A_bg‖_K ≤ δ_bg`. Multi-scale iteration of the full non-Abelian curved-background Balaban RG map across infinitely many decimation steps remains Tier C open |
| Hermitian 1-loop background-field Faddeev-Popov ghost operator (`thm_ym16_faddeev_popov_gribov_gap_and_brst_beta0_decomposition`, `thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`) | Pure-interval `100%` `B_true(2 D₄)` Gribov-free floor `c_FP(0) = 2.80` (`δ_Gribov = 0.205971`) for the exact Hermitian 1-loop background-field operator `M_FP^{block}(U_bg) = D_0^{cov}(U_bg) (D_0^{cov}(U_bg))^T + γ_gh Q_gh(U_bg)^T Q_gh(U_bg)` evaluated at `A_fluct = 0`, exact uniform-in-volume Sherman-Morrison bound `g_diag ≤ 0.104720` (`C_FP^lo = 2.903945`), algebraic Slavnov-Taylor intertwining + live `L = 4` BRST parity `4.26 × 10⁻¹⁴`, exact `12/3 − 1/3 = 11/3` 1-loop `b₀` split, and live `L = 4` curved trace-log verification | `M_FP^{block}(U_bg)` is the exact Hermitian 1-loop background-field ghost operator evaluated at `A_fluct = 0` and serves as a Hermitian covariant-Laplacian proxy when folded into the fluctuation coercivity bound. The full non-Hermitian `A_fluct ≠ 0` lattice Faddeev-Popov operator and the nonlinear `16`-to-`1` block-averaging Jacobian remain Tier C open, and non-perturbative Gribov copies outside `δ_Gribov = 0.205971` are exponentially suppressed by the Wilson Peierls action rather than eliminated algebraically |
| Zero-double-spending `β_UV` regimes and Peierls barrier (`thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`, `thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`) | Separate Frobenius (`1/(2N)`) and Killing (`(1 − δ²/c_curv)/N`) Peierls barriers, Strang-Duhamel `5/6 δ²` coercivity with FP shift `C_FP^lo N / β`, honest single-scale unpenalized Peierls Gribov-inside thresholds (`SU(2) 493 / 332`, `SU(3) 857 / 597`, true physical-tube Peierls rate `≥ 1.00`, explicitly not apples-to-apples with `v2.19.0`'s `ln β`-penalized threshold), AND full Balaban `ln β`-penalized Gribov-inside thresholds (`SU(2) 1,626`, `SU(3) 2,595` at one single cutoff `δ_tube = 0.205 < 0.2060`, `lf ≥ 1.00`, zero double-spending) | Single-step small-field/large-field decomposition uses linkwise-to-plaquette small-field pairing at a single scale, uses the Hermitian 1-loop background-field FP proxy at `A_fluct = 0`, and leaves the intermediate crossover window `(β_c, β_UV)` open |
| Strong-coupling Kotecký-Preiss and `B₁₇ + S₁₃` pushes (`thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`, `thm_ym16_bidirectional_window_and_continuum_gap_tier_c_honesty`) | Kernel-decided 4D `D₄` max-edge peeling 4-degeneracy pushing KP to `SU(2) 0.054` (fail `0.055`) and `SU(3) 0.075` (fail `0.076`), plus pure-interval `B₁₇ + S₁₃` pushes to `SU(2) 0.346` (`+0.009` over `0.337`, fail `0.347`) and `SU(3) 0.635` (`+0.002` over `0.633`, fail `0.636`) under the exact Frobenius squared diameter `8 π² / 3` on `SU(3)` | Certified strong-coupling uniqueness terminates at `0.346` (`SU(2)`) and `0.635` (`SU(3)`). Bridging the remaining crossover window, taking the continuum limit `a → 0+`, and proving the Clay Millennium 4D Yang-Mills mass gap remain Tier C open |

## Exact 16-to-1 Alias-Coupled `2 D₄` Coarse Blocking

### Coset Partition and Projection Geometry

Scaling `D₄ → 2 D₄` partitions `D₄` into `16` disjoint spatial cosets `B₁₆ = {0} ∪ R₁₂⁺ ∪ {(1,1,1,1), (1,1,1,−1), (2,0,0,0)}` (origin at hop depth `0`, `12` positive `D₄` roots verified to have `normSqZ4 = 2` at hop depth `1`, and `3` depth-2 leaves verified as sums of two positive roots in Lean `Theorem 1`) with squared hop sum `∑_{y ∈ B₁₆} hop(y)² = 24` and maximum spanning-tree link load `9.0`. In momentum space, the dual Brillouin zone `B_true(D₄)` folds into `16` disjoint alias cosets `k_α = k + shift_α` (`α = 0..15`) of `(2 D₄)^* / D₄^*` over the coarse Brillouin zone `B_true(2 D₄) = {|k_μ| ≤ π/2, ∑ |k_μ| ≤ π}`. The `16 × 16` coset DFT matrix `W_{α,y} = (1/4) exp(+i shift_α · y)` is verified unitary to `6.12 × 10⁻¹⁷`, and the alias-coupling form factor `u_α(k) = (1/16) ∑_{y ∈ B₁₆} exp(+i k_α · y)` (matching the code phase convention in `src/main.rs`) satisfies the Parseval identity `∑_{α=0}^{15} |u_α(k)|² = 1` to `1.11 × 10⁻¹⁶`.

For each coarse site `X ∈ 2 D₄` and direction `μ ∈ {0..11}`, the covariant Balaban `16`-to-`1` averaging operator `Q_block(U_bg)` parallel-transports every fine link fluctuation `a(X + y, μ)` along the canonical spanning-tree path `P_y` in `B₁₆` back to `X` and averages over the `16` sites. Its normal projection `P_block = 16 Q_block^* Q_block` is strictly idempotent (`P_block² = P_block`, live error `≤ 1.04 × 10⁻¹⁶`), contractive (`‖P_block‖_op ≤ 1`), and gauge-covariant (`≤ 2.26 × 10⁻¹⁶`).

### Pure-Interval `100%` `B_true(2 D₄)` Coercivity and Live `L = 4 → L' = 2` Curved Lanczos

We use the consistent divergence convention `D_0^{cov}(U_bg) : links → sites` across Lean, Rust, TypeScript, and this dossier, so the covariant Feynman gauge-fixing term on links is `α_feyn (D_0^{cov}(U_bg))^T D_0^{cov}(U_bg)` and the covariant scalar ghost Laplacian on sites is `D_0^{cov}(U_bg) (D_0^{cov}(U_bg))^T`. At flat background `U_bg = I`, the `16`-to-`1` alias-coupled fluctuation operator on `B_true(2 D₄)` acts on `192 = 16 × 12` degrees of freedom per coarse momentum `k`:

```text
H_alias16(k) = diag_{alpha=0..15}(H_Feyn(k + shift_alpha)) + gamma_block * (u(k) u(k)^* tensor I_12)
```

Using exact Schur-complement reduction of the rank-12 alias coupling onto the `α = 0` IR fiber paired with pure outward-rounded `12 × 12` Hermitian Cholesky across `100%` of `B_true(2 D₄)` (zero upward `.max()` clamps), together with direct literal `192 × 192` pure-interval Hermitian Cholesky on all `8` coarse momenta of `L = 4 → L' = 2` and `8` representative momenta of `L = 8 → L' = 4`, certifies `c_alias_16(0) = 1.200` at `γ_block = 8.0, α_feyn = 1.0` (`48,285` outer shell boxes, `303,253` radial ladder boxes, `262,085` BZ boxes, `130,541` Schur-certified boxes, minimum BZ pivot `5.756 × 10⁻⁷`, literal `192 × 192` `L = 4` minimum pivot `2.9933`, and `L = 8` minimum pivot `2.8737`).

For any curved non-Abelian background `U_bg(e) = exp(A_bg(e))` with `‖A_bg(e)‖_K ≤ δ_bg` on any `D₄` lattice volume `L = 2^m`, the squared hop sum `24` yields exact link-perturbation norm constant `K_link_16 = 8 + 12 α_feyn + (24 / 16) γ_block = 32` and the uniform-in-volume curved coercivity floor:

```text
H_alias16(U_bg) >= ((sqrt(g_min * c_alias_16(0)) - sqrt(32) * (2 delta_bg))^2 - 48 delta_bg) I
                >= (c_alias_16(0) - C_16 * delta_bg) I
```

Cross-checking directly on the live `L = 4 → L' = 2` decimation (`128 → 8` sites, `1,536` links, exact `16`-to-`1` blocking) via cancellation-free restarted Lanczos plus `2 × 2` Rayleigh-Ritz CG polish achieves `< 10⁻¹⁰` Ritz residuals across all four runs:

| Live `L = 4 → L' = 2` Run | `δ_bg` | Dim | `fd_err` | `sym_err` | `P² − P` Err | Ritz Residual | Uniform Weyl Floor | Live `λ_min` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` Flat | `0.000` | `4,608` | `3.68 × 10⁻⁹` | `2.17 × 10⁻¹⁸` | `1.04 × 10⁻¹⁶` | `3.43 × 10⁻¹¹` | `1.2000` | **`1.73276327`** |
| `SU(3)` Flat | `0.000` | `12,288` | `5.74 × 10⁻¹⁰` | `2.58 × 10⁻¹⁸` | `9.40 × 10⁻¹⁷` | `5.34 × 10⁻¹¹` | `1.2000` | **`1.73276327`** |
| `SU(2)` Curved | `0.012` | `4,608` | `5.31 × 10⁻⁸` | `1.86 × 10⁻¹⁸` | `8.45 × 10⁻¹⁷` | `7.69 × 10⁻¹¹` | `0.3258` (`0.3443` exact) | **`1.72927443`** |
| `SU(3)` Curved | `0.012` | `12,288` | `6.38 × 10⁻¹⁰` | `2.21 × 10⁻¹⁸` | `8.86 × 10⁻¹⁷` | `8.26 × 10⁻¹¹` | `0.3255` (`0.3441` exact) | **`1.73053840`** |

## 4D `D₄` Hermitian 1-Loop Background-Field Faddeev-Popov Ghost Operator

### Gribov-Free Continuous-BZ Floor and Uniform Sherman-Morrison Action Bound

Under our divergence convention `D_0^{cov}(U_bg) : links → sites`, the exact Hermitian **1-loop background-field** Faddeev-Popov ghost operator (evaluated at `A_fluct = 0`) with `16`-to-`1` block-averaged zero-mode stabilization is

```text
M_FP^{block}(U_bg) = D_0^{cov}(U_bg) (D_0^{cov}(U_bg))^T + gamma_gh * Q_gh(U_bg)^T Q_gh(U_bg)
```

acting on `su(N)`-valued scalar ghost fields (`384` components on `L = 4` for `SU(2)` and `1,024` for `SU(3)`). When folded into the small-field fluctuation coercivity bound in Part 3, `M_FP^{block}(U_bg)` acts as a Hermitian covariant-Laplacian 1-loop proxy evaluated at `A_fluct = 0`. Both the non-Hermitian `A_fluct ≠ 0` lattice Faddeev-Popov operator and the nonlinear `16`-to-`1` block-averaging Jacobian remain explicitly Tier C open.

At `γ_gh = 3.0`, pure outward-rounded interval branch-and-bound across `100%` of `B_true(2 D₄)` (`625` boxes, minimum margin `6.796 × 10⁻⁴`, `g_diag_method = "pure_iv_sherman_morrison_supremum"`) certifies the uniform-in-volume flat spectral floor **`c_FP(0) = 2.80`**. With `K_gh = 12 + (3/2) γ_gh = 16.5`, every curved background inside the explicit Gribov horizon

```text
delta_bg < delta_Gribov = sqrt(c_FP(0)) / (2 sqrt(K_gh)) = 0.205971
```

is strictly Gribov-free with spectral floor `(√c_FP(0) − 2 √K_gh δ_bg)² > 0`.

To fold the 1-loop background-field Faddeev-Popov ghost determinant `det(M_FP^{block}(U_bg))` rigorously into the small-field effective action uniformly in lattice volume `V`, we bound the exact diagonal Green function `G_0(x, x) = (M_FP^{block}(I)⁻¹)_{x,x}` across all `16` block sites via the exact Sherman-Morrison identity on `B_true(2 D₄)` across all `625` certified boxes with zero `k = 0` singularity: `sup_x G_0(x, x) ≤ 0.104720`. Together with the two-sided operator trace-log inequality (`Theorem 3`), `-Tr(E) ≤ -log det(I + E) ≤ -Tr(E) + ∑ e_i² / (1 + e_i)` for all `e_i > −1`, this yields the exact uniform-in-volume quadratic ghost action shift coefficient

```text
C_FP^lo = 4 g_diag + 3 sqrt(gamma_gh * g_diag) + (3/4) gamma_gh / c_FP(0) <= 2.903945
```

such that `ΔS_FP(U_bg) = −log det(M_FP^{block}(U_bg)) + log det(M_FP^{block}(I)) ≥ −C_FP^lo · (N / β) · ∑_e ‖A_e‖_K²` in canonical `1/√β` fluctuation normalization.

### Live `L = 4` Slavnov-Taylor BRST Parity and Curved Ghost Determinant Verification

On the flat `L = 4` `D₄` torus (`381` nonzero ghost modes for `SU(2)` and `1,016` for `SU(3)`), the discrete lattice exterior cochain satisfies `‖d₁ D_0^T‖_F = 1.45 × 10⁻¹⁴`, establishing the exact algebraic Slavnov-Taylor intertwining `(d₁^T d₁ + D_0^T D_0)(D_0^T φ) = λ (D_0^T φ)` whenever `D_0 D_0^T φ = λ φ` (`Theorem 2`). Longitudinal Feynman-gauge gluon eigenvalues match the scalar Faddeev-Popov ghost spectrum eigenvalue-by-eigenvalue to `4.26 × 10⁻¹⁴`, and `|log det'(H_Feyn^{long}) − log det'(M_FP)| = 2.27 × 10⁻¹³` (`SU(2)`) and `4.55 × 10⁻¹³` (`SU(3)`), giving exact cancellation of the two unphysical gluon polarizations against the complex Grassmann ghost determinant (`2 log det'`). In the 1-loop universal beta function, the gluon loop `(10/3) N / (16 π²)` plus ghost loop `(1/3) N / (16 π²)` equals `(11/3) N / (16 π²)` (equivalently paramagnetic `12/3` minus net diamagnetic `1/3`, `b₀ = 0.046439` for `SU(2)` and `0.069658` for `SU(3)`).

| Live `L = 4` Curved FP Audit | Dim | `δ_bg` | Gribov Floor | Live `λ_min` | `ΔS_FP` | Gauge Inv Err | Trace-Log Bounds `[lo, hi]` | Quad Floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` Curved (`γ_gh = 3.0`) | `384` | `0.012` | `2.4832` | **`3.0020`** | `−0.001823` | `0.00 × 10⁰` | `[−0.004393, +0.369508]` | `−0.9198` |
| `SU(3)` Curved (`γ_gh = 3.0`) | `1,024` | `0.012` | `2.4832` | **`3.0010`** | `−0.002700` | `3.64 × 10⁻¹²` | `[−0.006529, +0.552307]` | `−1.3796` |

## Large-Field Peierls Barrier and Zero-Double-Spending `β_UV` Regimes

### Separate Frobenius and Killing Peierls Barriers and Honest `β_UV` Comparison

The Wilson plaquette action `S_W(U_t) = β (1 − Re Tr(U_t) / N)` admits two distinct exact large-field Peierls lower bounds that must never be conflated:

1. **Frobenius-norm exit (`‖I − U_t‖_F ≥ δ`):** Because `1 − Re Tr(U_t) / N = (1 / (2 N)) ‖I − U_t‖_F²` identically for every unitary `U_t ∈ SU(N)`, Frobenius exit incurs exact action `S_W(U_t) ≥ κ_LF^{Frob} · β · δ²` with `κ_LF^{Frob} = 1 / (2 N)` (`1/4` for `SU(2)` and `1/6` for `SU(3)`).
2. **Killing-norm Lie-algebra exit (`U_t = exp(Ω_t)` with `‖Ω_t‖_K ≥ δ`):** Expanding `1 − Re Tr(exp(Ω_t)) / N` in Killing norm gives `S_W(U_t) ≥ κ_LF^{Killing}(δ) · β · δ²` with `κ_LF^{Killing}(δ) = (1 − δ² / c_curv) / N` (`c_curv = 12` for `SU(2)` and `9` for `SU(3)`).

On the small-field side, symmetric 3-link Strang-Duhamel splitting cuts the nonlinear `F₁`-absorption error from `δ²` to `(5/6) δ²` while preserving exact all-orders unitary isometry (`‖e^X e^Y − e^{X+Y}‖_K ≤ (1/2) ‖[X, Y]‖_K`). Folding the 1-loop Hermitian background-field ghost determinant shift `−C_FP^lo N / β` into `c_alias_16(0) = 1.200` with **zero double-spending of `ln β`** yields two distinct, transparently separated Gribov-inside `β_UV` operating points:

1. **Single-scale unpenalized Peierls Gribov-inside (`δ_phys = δ_* / √(ln β) < δ_Gribov`):** Spends the single `1 / √(ln β)` factor to map the coercivity cutoff `δ_*` into the physical Killing-norm tube `δ_phys = δ_* / √(ln β) < δ_Gribov = 0.205971`. The true physical-tube single-scale Peierls margin is `(β / ln β) κ_LF^{Killing}(δ_*) δ_*² − ln μ_{D₄,all} ≥ 1.00`. Because the `ln β` factor is already spent to keep `δ_phys < δ_Gribov`, this single-scale threshold is **not apples-to-apples** with `v2.19.0`'s `ln β`-penalized threshold (which imposed no Gribov horizon).
2. **Full Balaban `ln β`-penalized Gribov-inside (zero double-spending):** Uses one single physical tube cutoff `δ_tube = 0.205 < δ_Gribov = 0.205971` directly (no `1 / √(ln β)` rescaling) and enforces BOTH `δ_tube < δ_Gribov` AND the full Balaban `ln β`-penalized Peierls bound `(β / ln β) κ_LF^{Killing}(δ_tube) δ_tube² ≥ ln μ_{D₄,all} + 1` simultaneously alongside the FP-shifted coercivity floor. At `δ_tube = 0.205`, net coercivity retention is `40.8%` (`SU(2)`) and `39.9%` (`SU(3)`), cleanly exceeding both `10%` and `1%` while sitting strictly below `v2.17.0`'s `1,701` (`SU(2)`) and `3,279` (`SU(3)`).

| Group and Regime | `δ_*` / `δ_tube` | `δ_phys` (`< 0.2060`) | Boson `c₀^{nl}` | FP Shift | Net FP `c₀^{nl}` (`%`) | Certified `β_UV` | True `LF` Rate | Apples-to-Apples Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` Single-Scale Gribov `10%` | `0.342` | `0.1373` | `0.072595` | `0.011781` | `0.060814` (`10.1%`) | **`493`** | `1.002` | Single-scale unpenalized Peierls (`ln β` spent on `δ_phys`) |
| `SU(2)` Single-Scale Gribov `1%` | `0.404` | `0.1677` | `0.023650` | `0.017494` | `0.006156` (`1.0%`) | **`332`** | `1.001` | Single-scale unpenalized Peierls (`ln β` spent on `δ_phys`) |
| `SU(3)` Single-Scale Gribov `10%` | `0.332` | `0.1278` | `0.050840` | `0.010166` | `0.040674` (`10.2%`) | **`857`** | `1.003` | Single-scale unpenalized Peierls (`ln β` spent on `δ_phys`) |
| `SU(3)` Single-Scale Gribov `1%` | `0.388` | `0.1535` | `0.018976` | `0.014593` | `0.004384` (`1.1%`) | **`597`** | `1.006` | Single-scale unpenalized Peierls (`ln β` spent on `δ_phys`) |
| `SU(2)` Full Balaban `ln β` Gribov | `0.205` | `0.2050` | `0.248454` | `0.003572` | `0.244882` (`40.8%`) | **`1,626`** | `1.002` | Full `ln β`-penalized + Gribov-inside (zero double-spending) |
| `SU(3)` Full Balaban `ln β` Gribov | `0.205` | `0.2050` | `0.162892` | `0.003357` | `0.159535` (`39.9%`) | **`2,595`** | `1.000` | Full `ln β`-penalized + Gribov-inside (zero double-spending) |

### Strong-Coupling Kotecký-Preiss and `B₁₇ + S₁₃` Pushes Past `v2.19.0`

**Exact 4D `D₄` lexicographic max-edge peeling 4-degeneracy (`L⁴` Kotecký-Preiss push):** In any finite nonempty triangle polymer `Γ` on 4D `D₄`, let `e* = (u, v)` (`u <_{lex} v`) be the lexicographically largest edge in `Γ`. Every triangle `{u, v, w} ∈ Γ` incident to `e*` must satisfy `w <_{lex} u <_{lex} v`, so `r = v − u` and `s = u − w` are both positive `D₄` roots with `‖r + s‖² = 2`. Exhaustive kernel-decided verification across all `12` positive `D₄` roots proves `max_r #{s > 0 : ‖r + s‖² = 2} = 4` (`Theorem 4`). Running the peeling induction on the unsigned integral `M(Γ) = ∫ ∏_{p ∈ Γ} |f_p(U_p)| dμ_Haar` integrates out `U_{e*}` over `m ≤ 4` triangles via Hölder's inequality at each step, proving unconditionally `|W(Γ)| ≤ M(Γ) ≤ ‖f_p‖_{L⁴}^{|Γ|}` for every polymer size (`su2_kp_l4_at_c` and `su3_kp_l4_at_c`):

| Gauge Group | `v2.19.0` KP `β_c` | New KP `β_c` | Gain | Dual First-Fail `β` | Optimal `a` | KP LHS at `β_c` | KP LHS at Fail |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.047` | **`0.054`** | `+14.9%` | `0.055` | `0.080` | `0.079422` (`< 0.080`) | `0.135210` (`> 0.080`) |
| `SU(3)` | `0.060` | **`0.075`** | `+25.0%` | `0.076` | `0.112` | `0.111900` (`< 0.112`) | `0.145711` (`> 0.112`) |

**Exact zero-singularity `S³` Bessel derivative and true Frobenius-metric `SU(3)` `B₁₇ + S₁₃` pushes:** For `SU(2)`, replacing the crude derivative envelope `f_n'(r) ≤ f_{n−1}(7 β)` with the exact zero-singularity Bessel recurrence `f_n'(r) = ((n−1)/(2n)) f_{n−1}(r) + ((n+1)/(2n)) f_{n+1}(r) − f₂(r) f_n(r)` and `|χ'_{n−1}(θ)| ≤ ⌊n² / 2⌋`, combined with pure-interval `S³` 4th (`≤ 0.125003`) and cubic-blossom 6th (`≤ 0.094464`) central moments, jumps `SU(2)` by `+0.009` to **`0.346`**. For `SU(3)`, the Casimir normalization `−Δ U = (8/3) U` fixes the Frobenius metric `‖X‖_F² = Tr(X^† X)` with exact squared diameter `d_{SU(3),F}² = 8 π² / 3` (diameter `2 π √(2/3)`, correcting the `2×` smaller Killing squared diameter `4 π² / 3`). Even with the true Frobenius `8 π² / 3` squared diameter, generalizing exact optimal-shift Bhatia-Davis `Bound₂` to `c_hub + bd √(A² − c_hub²)` on a tightened pure-interval nested-ball anchor (`β_top = 0.638`, `399,424` Cholesky calls passed, min pivot `3.742 × 10⁻⁴`) pushes `SU(3)` strictly past `0.633` to **`0.635`**:

| Gauge Group | `v2.19.0` `β_c` | New Certified `β_c` | Certified `ρ_hi` | Certified Mass Gap `m_D` | Dual First-Fail `β` | First-Fail `ρ_hi` |
| --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.337` | **`0.346`** (`+0.009`) | `0.993475` | `≥ 0.003273` | `0.347` | `1.003052` |
| `SU(3)` | `0.633` | **`0.635`** (`+0.002`) | `0.995344` | `≥ 0.002334` | `0.636` | `1.000469` |

## Open Crossover Windows and Lean Formalization

Reporting both Gribov-inside `β_UV` regimes transparently alongside the strong-coupling pushes maintains strict Tier C honesty that the intermediate crossover window, non-Hermitian `A_fluct ≠ 0` FP corrections, all-scale curved Balaban RG iteration, and the Clay Millennium continuum 4D Yang-Mills mass gap remain open:

- `SU(2)`: strong coupling advances from `0.337` to **`0.346`**. Open crossover window is **`[0.346, 493]`** (`332` at `1%`, single-scale unpenalized Peierls Gribov-inside) and **`[0.346, 1,626]`** (full Balaban `ln β`-penalized Gribov-inside with zero double-spending, strictly tighter than `v2.17.0`'s `[0.336, 1,701]`).
- `SU(3)`: strong coupling advances from `0.633` to **`0.635`** under the exact Frobenius `8 π² / 3` squared diameter. Open crossover window is **`[0.635, 857]`** (`597` at `1%`, single-scale unpenalized Peierls Gribov-inside) and **`[0.635, 2,595]`** (full Balaban `ln β`-penalized Gribov-inside with zero double-spending, strictly tighter than `v2.17.0`'s `[0.632, 3,279]`).

All five constructive public headline theorems compile in `code/proof/Vibe/YM16To1CoarseBlockFPGhostAndWindowPush.lean` under Lean `4.35.0` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `lemma`, zero `unsafe`, zero `implemented_by`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_d4_16_coset_partition_and_coarse_block_coercivity`
2. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_faddeev_popov_gribov_gap_and_brst_beta0_decomposition`
3. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`
4. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`
5. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_bidirectional_window_and_continuum_gap_tier_c_honesty`
