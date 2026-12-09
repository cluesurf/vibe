# 4D `D₄` Yang-Mills 16-to-1 Coarse Blocking and Faddeev-Popov Ghost Inclusion

This dossier documents the mathematical derivations, Lean `4.35.0` formal proofs, pure outward-rounded IEEE-754 interval Rust certifications, independent TypeScript parity checks, live `10/10` mutant verification, and explicit Tier C open boundaries closing the single-scale structural gaps carried forward from `v2.19.0`: exact `16`-to-`1` alias-coupled `2 D₄` Balaban coarse blocking over the continuous Brillouin zone `B_true(2 D₄)`, explicit 4D `D₄` lattice Faddeev-Popov ghost operator and determinant inclusion inside the Gribov horizon, exponential large-field Peierls suppression, and strict bidirectional tightening of the open crossover window `[β_c, β_UV]` for both `SU(2)` and `SU(3)`.

## Conceptual Dependency Graph

```text
[1. Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking (Pure Outward-Rounded Iv)]
   |-- Kernel-decided 16 spatial cosets D_4 / (2 D_4) with hop^2 sum = 24 (K_link_16 = 32)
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
[2. Exact 4D D_4 Lattice Faddeev-Popov Ghost Operator M_FP^{block}(U_bg) and Determinant]
   |-- Pure-Iv 100% B_true(2 D_4) Gribov-free spectral floor: c_FP(0) = 2.80 (gamma_gh = 3.0, 625 boxes)
   |-- Uniform Gribov horizon delta_Gribov = sqrt(c_FP) / (2 sqrt(K_gh)) = 0.2060 (K_gh = 16.5)
   |-- Exact uniform-in-volume Sherman-Morrison diagonal Green bound g_diag <= 0.10472 -> C_FP^lo = 2.9039
   |-- Live L = 4 flat Slavnov-Taylor BRST spectrum parity 4.26e-14 and log-det cancellation < 1e-12
   |-- Exact 1-loop universal b_0 gauge + ghost split: 10/3 + 1/3 = 12/3 - 1/3 = 11/3
   +-- Live L = 4 curved M_FP^{block}(U_bg) (dim 384 SU(2), 1,024 SU(3)):
         lam_min = 3.0020 / 3.0010 >= 2.4832, two-sided trace-log and quadratic action bounds verified
   |
   v
[3. Large-Field Peierls Barrier, FP-Included beta_UV, and Bidirectional Strong-Coupling Push]
   |-- Exact Frobenius/Killing large-field Peierls barrier kappa_LF > 0 for SU(2) and SU(3)
   |-- Symmetric Strang-Duhamel 5/6 delta^2 coercivity + FP ghost shift C_FP^lo N / beta folded into beta_UV:
   |     SU(2) 493 / 332 (beats v2.19 Q_box 666 / 361 and v2.19 S^4 552 at 10%), strictly inside delta_Gribov
   |     SU(3) 857 / 597 (beats v2.19 Q_box 1,117 / 619 and v2.19 S^4 926 at 10%), strictly inside delta_Gribov
   |-- Kernel-decided 4D D_4 lexicographic edge-peeling 4-degeneracy (L^4 Holder peeling |W| <= ||f_p||_4^|Gamma|):
   |     KP pushes to SU(2) 0.054 (> 0.047, fail 0.055) and SU(3) 0.075 (> 0.060, fail 0.076)
   +-- Exact zero-singularity S^3 Bessel derivative identity + general-c_hub optimal-shift Bhatia-Davis:
         SU(2) B_17 + S_13 pushes to 0.346 (> 0.337, fail 0.347) and SU(3) pushes to 0.634 (> 0.633, fail 0.635)
```

## Epistemic Scope and Open Boundaries

| Component | Tier A / B Certified Result | Explicit Tier C Open Boundary |
| --- | --- | --- |
| `16`-to-`1` alias-coupled `2 D₄` coarse blocking (`thm_ym16_d4_16_coset_partition_and_coarse_block_coercivity`) | Kernel-decided `16` spatial and `16` dual cosets (`16 × 16` DFT error `6.12 × 10⁻¹⁷`), exact projection idempotency and contraction, pure-interval `100%` `B_true(2 D₄)` floor `c_alias_16(0) = 1.200` (`262,085` BZ boxes, literal `192 × 192` `L = 4` min pivot `2.9933`), uniform curved Weyl floor (`K_link_16 = 32`), and live `L = 4 → 2` curved Lanczos (`res < 8.3 × 10⁻¹¹`) | Certifies single-step small-field fluctuation coercivity at fixed background norm `‖A_bg‖_K ≤ δ_bg`. Multi-scale iteration of the full non-Abelian curved-background Balaban RG map across infinitely many decimation steps remains Tier C open |
| 4D `D₄` lattice Faddeev-Popov ghost operator and determinant (`thm_ym16_faddeev_popov_gribov_gap_and_brst_beta0_decomposition`, `thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`) | Pure-interval `100%` `B_true(2 D₄)` Gribov-free floor `c_FP(0) = 2.80` (`δ_Gribov = 0.2060`), exact uniform-in-volume Sherman-Morrison bound `g_diag ≤ 0.10472` (`C_FP^lo = 2.9039`), live `L = 4` Slavnov-Taylor BRST parity `4.26 × 10⁻¹⁴`, exact `12/3 − 1/3 = 11/3` 1-loop `b₀` split, and live `L = 4` curved `M_FP^{block}(U_bg)` two-sided trace-log verification | Gribov-copy elimination is certified strictly inside the small-field Balaban tube `δ_bg < δ_Gribov = 0.2060`. Non-perturbative Gribov copies in the large-field complement are exponentially suppressed by the Wilson Peierls action rather than eliminated algebraically |
| FP-included `16`-to-`1` `β_UV` and Peierls barrier (`thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`, `thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`) | Explicit Frobenius/Killing Peierls barrier `κ_LF > 0` (`LF` rate `> 23.1`), Strang-Duhamel `5/6 δ²` coercivity with Faddeev-Popov ghost shift `C_FP^lo N / β` folded directly into `β_UV`: `SU(2) 493 / 332` and `SU(3) 857 / 597` (strictly below `v2.19.0` `Q_box` at all four points and below `v2.19.0` `S⁴` at both `10%` headline points), strictly inside `δ_Gribov` | Single-step small-field/large-field decomposition uses the linkwise-to-plaquette small-field pairing at a single scale and leaves the intermediate crossover window `(β_c, β_UV)` open |
| Strong-coupling Kotecký-Preiss and `B₁₇ + S₁₃` pushes (`thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`, `thm_ym16_bidirectional_window_and_continuum_gap_tier_c_honesty`) | Kernel-decided 4D `D₄` lexicographic edge-peeling 4-degeneracy pushing KP to `SU(2) 0.054` (fail `0.055`) and `SU(3) 0.075` (fail `0.076`), plus pure-interval `B₁₇ + S₁₃` pushes to `SU(2) 0.346` (`+0.009` over `0.337`, fail `0.347`) and `SU(3) 0.634` (`+0.001` over `0.633`, fail `0.635`) | Certified strong-coupling uniqueness terminates at `0.346` (`SU(2)`) and `0.634` (`SU(3)`). Bridging `[0.346, 493]` / `[0.634, 857]`, taking the continuum limit `a → 0+`, and proving the Clay Millennium 4D Yang-Mills mass gap remain Tier C open |

## Exact 16-to-1 Alias-Coupled `2 D₄` Coarse Blocking

### Coset Partition and Projection Geometry

Scaling `D₄ → 2 D₄` partitions `D₄` into `16` disjoint spatial cosets `B₁₆ = {0} ∪ R₁₂⁺ ∪ {(1,1,1,1), (1,1,1,−1), (2,0,0,0)}` (origin at hop depth `0`, `12` positive `D₄` roots at hop depth `1`, and `3` depth-2 leaves) with squared hop sum `∑_{y ∈ B₁₆} hop(y)² = 24` and maximum spanning-tree link load `9.0`. In momentum space, the dual Brillouin zone `B_true(D₄)` folds into `16` disjoint alias cosets `k_α = k + shift_α` (`α = 0..15`) of `(2 D₄)^* / D₄^*` over the coarse Brillouin zone `B_true(2 D₄) = {|k_μ| ≤ π/2, ∑ |k_μ| ≤ π}`. The `16 × 16` coset DFT matrix `W_{α,y} = (1/4) exp(i shift_α · y)` is verified unitary to `6.12 × 10⁻¹⁷`, and the alias-coupling form factor `u_α(k) = (1/16) ∑_{y ∈ B₁₆} exp(−i k_α · y)` satisfies the Parseval identity `∑_{α=0}^{15} |u_α(k)|² = 1` to `1.11 × 10⁻¹⁶`.

For each coarse site `X ∈ 2 D₄` and direction `μ ∈ {0..11}`, the covariant Balaban `16`-to-`1` averaging operator `Q_block(U_bg)` parallel-transports every fine link fluctuation `a(X + y, μ)` along the canonical spanning-tree path `P_y` in `B₁₆` back to `X` and averages over the `16` sites. Its normal projection `P_block = 16 Q_block^* Q_block` is strictly idempotent (`P_block² = P_block`, live error `≤ 1.04 × 10⁻¹⁶`), contractive (`‖P_block‖_op ≤ 1`), and gauge-covariant (`≤ 2.26 × 10⁻¹⁶`).

### Pure-Interval `100%` `B_true(2 D₄)` Coercivity and Live `L = 4 → L' = 2` Curved Lanczos

At flat background `U_bg = I`, the `16`-to-`1` alias-coupled fluctuation operator on `B_true(2 D₄)` acts on `192 = 16 × 12` degrees of freedom per coarse momentum `k`:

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

## 4D `D₄` Lattice Faddeev-Popov Ghost Operator and Determinant Inclusion

### Gribov-Free Continuous-BZ Floor and Uniform Sherman-Morrison Action Bound

The covariant 4D `D₄` lattice Faddeev-Popov ghost operator with `16`-to-`1` block-averaged zero-mode stabilization is

```text
M_FP^{block}(U_bg) = D_0^{cov}(U_bg)^T D_0^{cov}(U_bg) + gamma_gh * Q_gh(U_bg)^T Q_gh(U_bg)
```

acting on `su(N)`-valued scalar ghost fields (`384` components on `L = 4` for `SU(2)` and `1,024` for `SU(3)`). At `γ_gh = 3.0`, pure outward-rounded interval branch-and-bound across `100%` of `B_true(2 D₄)` (`625` boxes, minimum margin `6.796 × 10⁻⁴`) certifies the uniform-in-volume flat spectral floor **`c_FP(0) = 2.80`**. With `K_gh = 12 + (3/2) γ_gh = 16.5`, every curved background inside the explicit Gribov horizon

```text
delta_bg < delta_Gribov = sqrt(c_FP(0)) / (2 sqrt(K_gh)) = 0.205971
```

is strictly Gribov-free with spectral floor `(√c_FP(0) − 2 √K_gh δ_bg)² > 0`.

To fold the Faddeev-Popov ghost determinant `det(M_FP^{block}(U_bg))` rigorously into the small-field effective action uniformly in lattice volume `V`, we bound the exact diagonal Green function `G_0(x, x) = (M_FP^{block}(I)⁻¹)_{x,x}` across all `16` block sites via the exact Sherman-Morrison identity on `B_true(2 D₄)` with zero `k = 0` singularity: `sup_x G_0(x, x) ≤ 0.104720`. Together with the two-sided operator trace-log inequality (`Theorem 3`), `-Tr(E) ≤ -log det(I + E) ≤ -Tr(E) + ∑ e_i² / (1 + e_i)` for all `e_i > −1`, this yields the exact uniform-in-volume quadratic ghost action shift coefficient

```text
C_FP^lo = 4 g_diag + 3 sqrt(gamma_gh * g_diag) + (3/4) gamma_gh / c_FP(0) <= 2.903945
```

such that `ΔS_FP(U_bg) = −log det(M_FP^{block}(U_bg)) + log det(M_FP^{block}(I)) ≥ −C_FP^lo · (N / β) · ∑_e ‖A_e‖_K²` in canonical `1/√β` fluctuation normalization.

### Live `L = 4` Slavnov-Taylor BRST Parity and Curved Ghost Determinant Verification

On the flat `L = 4` `D₄` torus (`381` nonzero ghost modes for `SU(2)` and `1,016` for `SU(3)`), the discrete lattice exterior cochain satisfies `‖d₁ d₀‖_F = 1.45 × 10⁻¹⁴`, longitudinal Feynman-gauge gluon eigenvalues match the scalar Faddeev-Popov ghost spectrum eigenvalue-by-eigenvalue to `4.26 × 10⁻¹⁴`, and `|log det'(H_Feyn^{long}) − log det'(M_FP)| = 2.27 × 10⁻¹³` (`SU(2)`) and `4.55 × 10⁻¹³` (`SU(3)`), giving exact cancellation of the two unphysical gluon polarizations against the complex Grassmann ghost determinant (`2 log det'`). In the 1-loop universal beta function, the gluon loop `(10/3) N / (16 π²)` plus ghost loop `(1/3) N / (16 π²)` equals `(11/3) N / (16 π²)` (equivalently paramagnetic `12/3` minus net diamagnetic `1/3`, `b₀ = 0.046439` for `SU(2)` and `0.069658` for `SU(3)`).

| Live `L = 4` Curved FP Audit | Dim | `δ_bg` | Gribov Floor | Live `λ_min` | `ΔS_FP` | Gauge Inv Err | Trace-Log Bounds `[lo, hi]` | Quad Floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` Curved (`γ_gh = 3.0`) | `384` | `0.012` | `2.4832` | **`3.0020`** | `−0.001823` | `0.00 × 10⁰` | `[−0.004393, +0.369508]` | `−0.9198` |
| `SU(3)` Curved (`γ_gh = 3.0`) | `1,024` | `0.012` | `2.4832` | **`3.0010`** | `−0.002700` | `3.64 × 10⁻¹²` | `[−0.006529, +0.552307]` | `−1.3796` |

## Large-Field Peierls Barrier and Bidirectional Window Tightening

### Symmetric Strang-Duhamel `5/6 δ²` Coercivity and FP-Included `β_UV`

Every triangle plaquette `U_t` exiting the small-field tube `‖I − U_t‖_F ≥ δ_*` incurs exact Wilson Peierls action `S_W(U_t) ≥ κ_LF · β · δ_*²` with exact Frobenius coefficient `κ_LF^{Frob} = 1 / (2 N)` (`1/4` for `SU(2)` and `1/6` for `SU(3)`) and Killing coefficient `κ_LF^{Killing} = (1 − δ_*² / c_curv) / N` (`c_curv = 12` for `SU(2)` and `9` for `SU(3)`). On the small-field side, symmetric 3-link Strang-Duhamel splitting cuts the nonlinear `F₁`-absorption error from `δ²` to `(5/6) δ²` while preserving exact all-orders unitary isometry (`‖e^X e^Y − e^{X+Y}‖_K ≤ (1/2) ‖[X, Y]‖_K`). Folding the uniform Faddeev-Popov ghost determinant shift `−C_FP^lo N / β` directly into the `16`-to-`1` alias-coupled coercivity floor `c_alias_16(0) = 1.200` and enforcing `δ_phys = δ_* √(ln β / β) < δ_Gribov = 0.2060` yields:

| Group and Retention | `c_alias_16(0)` | `δ_*` | `δ_phys` (`< δ_Gribov`) | Boson `c₀^{nl}` | FP Shift | Net FP `c₀^{nl}` | New `β_UV` | `v2.19.0` `Q_box` | `v2.19.0` `S⁴` | LF Rate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` `10%` | `1.200` | `0.342` | `0.1373` (`< 0.2060`) | `0.072595` | `0.011781` | `0.060814` | **`493`** | `666` (`1.35×`) | `552` (`1.12×`) | `24.95` |
| `SU(2)` `1%` | `1.200` | `0.404` | `0.1677` (`< 0.2060`) | `0.023650` | `0.017494` | `0.006156` | **`332`** | `361` (`1.09×`) | `298` | `23.12` |
| `SU(3)` `10%` | `1.200` | `0.332` | `0.1278` (`< 0.2060`) | `0.050840` | `0.010166` | `0.040674` | **`857`** | `1,117` (`1.30×`) | `926` (`1.08×`) | `27.50` |
| `SU(3)` `1%` | `1.200` | `0.388` | `0.1535` (`< 0.2060`) | `0.018976` | `0.014593` | `0.004384` | **`597`** | `619` (`1.04×`) | `516` | `25.85` |

All four FP-included `16`-to-`1` thresholds sit strictly below `v2.19.0`'s `Q_box`-compatible thresholds (`666 / 361` and `1,117 / 619`), and both `10%` headline thresholds sit strictly below `v2.19.0`'s ghost-free local `S⁴` thresholds (`552` and `926`) while incorporating BOTH genuine `16`-to-`1` alias-coupled blocking AND the Faddeev-Popov ghost determinant inside the Gribov horizon.

### Strong-Coupling Kotecký-Preiss and `B₁₇ + S₁₃` Pushes Past `v2.19.0`

**Exact 4D `D₄` lexicographic edge-peeling 4-degeneracy (`L⁴` Kotecký-Preiss push):** In any finite nonempty triangle polymer `Γ` on 4D `D₄`, let `e* = (u, v)` (`u <_{lex} v`) be the lexicographically largest edge in `Γ`. Every triangle `{u, v, w} ∈ Γ` incident to `e*` must satisfy `w <_{lex} u <_{lex} v`, so `r = v − u` and `s = u − w` are both positive `D₄` roots with `‖r + s‖² = 2`. Exhaustive kernel-decided verification across all `12` positive `D₄` roots proves `max_r #{s > 0 : ‖r + s‖² = 2} = 4` (`Theorem 4`). Integrating out `U_{e*}` by Hölder's inequality (`m ≤ 4`) and peeling recursively proves `|W(Γ)| ≤ ‖f_p‖_{L⁴}^{|Γ|}` unconditionally for every polymer size, upgrading the `v2.19.0` `L⁸` bound and pushing pure-interval Kotecký-Preiss cleanly past `v2.19.0`:

| Gauge Group | `v2.19.0` KP `β_c` | New KP `β_c` | Gain | Dual First-Fail `β` | Optimal `a` | KP LHS at `β_c` | KP LHS at Fail |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.047` | **`0.054`** | `+14.9%` | `0.055` | `0.080` | `0.079422` (`< 0.080`) | `0.135210` (`> 0.080`) |
| `SU(3)` | `0.060` | **`0.075`** | `+25.0%` | `0.076` | `0.112` | `0.111900` (`< 0.112`) | `0.145711` (`> 0.112`) |

**Exact zero-singularity `S³` Bessel derivative and general-`c_hub` optimal-shift `B₁₇ + S₁₃` pushes:** For `SU(2)`, replacing the crude derivative envelope `f_n'(r) ≤ f_{n−1}(7 β)` with the exact zero-singularity Bessel recurrence `f_n'(r) = ((n−1)/(2n)) f_{n−1}(r) + ((n+1)/(2n)) f_{n+1}(r) − f₂(r) f_n(r)` and `|χ'_{n−1}(θ)| ≤ ⌊n² / 2⌋`, combined with pure-interval `S³` 4th (`≤ 0.125003`) and cubic-blossom 6th (`≤ 0.094464`) central moments, jumps `SU(2)` by `+0.009` to **`0.346`**. For `SU(3)`, generalizing exact optimal-shift Bhatia-Davis `Bound₂` from `1/4` to the certified hub bound `c_hub + bd √(A² − c_hub²)` on a tightened pure-interval nested-ball anchor (`β_top = 0.637`, `358,709` Cholesky calls passed, min pivot `2.740 × 10⁻⁴`) pushes `SU(3)` strictly past `0.633` to **`0.634`**:

| Gauge Group | `v2.19.0` `β_c` | New Certified `β_c` | Certified `ρ_hi` | Certified Mass Gap `m_D` | Dual First-Fail `β` | First-Fail `ρ_hi` |
| --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.337` | **`0.346`** (`+0.009`) | `0.993475` | `≥ 0.003273` | `0.347` | `1.003052` |
| `SU(3)` | `0.633` | **`0.634`** (`+0.001`) | `0.999232` | `≥ 0.000384` | `0.635` | `1.004381` |

## Tightened Open Crossover Windows and Lean Formalization

Combining all three parts tightens the open crossover window `[β_c, β_UV]` strictly from both sides over `v2.19.0` while maintaining full Tier C honesty that the remaining interior window and the Clay Millennium continuum 4D Yang-Mills mass gap remain open:

- `SU(2)`: `[0.337, 666]` (`Q_box` `10%`, `361` at `1%`) and `[0.337, 552]` (`S⁴` `10%`) tighten to **`[0.346, 493]`** (`332` at `1%`, `16`-to-`1` alias-coupled + Faddeev-Popov ghost included).
- `SU(3)`: `[0.633, 1,117]` (`Q_box` `10%`, `619` at `1%`) and `[0.633, 926]` (`S⁴` `10%`) tighten to **`[0.634, 857]`** (`597` at `1%`, `16`-to-`1` alias-coupled + Faddeev-Popov ghost included).

All five constructive public headline theorems compile in `code/proof/Vibe/YM16To1CoarseBlockFPGhostAndWindowPush.lean` under Lean `4.35.0` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `lemma`, zero `unsafe`, zero `implemented_by`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_d4_16_coset_partition_and_coarse_block_coercivity`
2. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_faddeev_popov_gribov_gap_and_brst_beta0_decomposition`
3. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`
4. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`
5. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_bidirectional_window_and_continuum_gap_tier_c_honesty`
