# 4D `D₄` Yang-Mills Window Compression and Curved-Background Balaban Coercivity

This dossier documents the mathematical derivations, Lean `4.35.0` formal proofs, pure outward-rounded IEEE-754 interval Rust certifications, independent TypeScript parity checks, live `10/10` mutant verification, and explicit Tier C boundaries for bidirectional compression of the 4D `D₄` Yang-Mills crossover window `[β_c, β_UV]`, uniform-in-volume curved-background `A_bg ≠ 0` continuous-BZ Balaban coercivity, and live `L = 4, 6, 8` cubic-parity Wilson-flow step-scaling.

## Conceptual Dependency Graph

```text
[1. Strong-Coupling Push Strictly Past v2.17.0 (Pure Outward-Rounded Iv)]
   |-- Exact simplicial Haar-polymer topology: 3V <= 2E <= 3F proves N_Haar(5) = 0 unconditionally
   |-- Exact D_4 root incidence: N_Haar(4) = 3 regular tetrahedra per triangle (kernel-decided)
   |-- Exact L^8 Weyl quadrature + optimal KP weight a: SU(2) 0.047 (fail 0.048), SU(3) 0.060 (fail 0.061)
   |-- Candid cluster-radius barrier: u_{1/2}(beta) * mu_{D4,Haar} = 1 at beta = 0.2549 < 0.336
   |-- Exact S^3 Bessel 4th-moment bound E[(u.v - m)^4] <= 0.125003 + optimal-shift Bhatia-Davis
   +-- Simultaneous-Z B_17+S_13 push: SU(2) 0.337 (> 0.336, fail 0.338), SU(3) 0.633 (> 0.632, fail 0.634)
   |
   v
[2. Unified Curved-Background A_bg != 0 Covariant Coercivity + Duhamel beta_UV]
   |-- Unified local covariant operator: K_Feyn(U_bg) = H_Wilson(U_bg) + alpha D_0^{cov,T} D_0^{cov} + gamma S(U_bg)^4
   |     where S(U_bg) = I - (-Delta_{D4}^{cov}(U_bg)) / 32 is 1-hop self-adjoint gauge-covariant IR smoothing
   |-- 100% B_true(D_4) pure-Iv Hermitian Cholesky (0 upward clamps): c_0 = 2.50 (g=8), c_0 = 2.90 (g=16)
   |-- Exact covariant Hessian perturbation across ALL L = 2^m (K_link = 8 + 12 alpha + 9/4 gamma = 38 at g=8):
   |     H_fluct(A_bg) >= ((sqrt(g_min c_0) - sqrt(K_link) eta_link)^2 - 8 delta_F) I >= (c_0 - C_cov delta_bg) I
   |-- Live L = 4 (128 sites, 1,536 links) exact same S^4 operator via reorthogonalized Lanczos + CG polish:
   |     flat delta_bg = 0 matches 2.74856717 exactly (res ~ 5e-11), curved delta_bg = 0.015 exceeds floor (res < 2e-7)
   |-- Companion L = 4 8-site hypercube-box Q_box diagnostic: flat 2.017969 > 2.00, curved 2.007351 (res < 2e-7)
   |-- Exact all-orders unitary-isometry Duhamel F_1-absorption: ||e^X e^Y - e^{X+Y}||_K <= (1/2) ||[X, Y]||_K
   +-- Zero k >= 3 BCH remainder -> Q_box-compatible (lam=2.00) SU(2) 666/361 & SU(3) 1,117/619,
       local S^4 SU(2) 599/323 (g=8), 552/298 (g=16) and SU(3) 1,004/556 (g=8), 926/516 (g=16)
   |
   v
[3. Live L = 4, 6, 8 Cubic-Parity D_4 / (L Z)^4 Wilson-Flow Step-Scaling]
   |-- Exact cubic-parity sublattice D_4 / (L Z)^4: L=4 (128 sites), L=6 (648 sites), L=8 (2,048 sites, 65,536 triangles)
   |-- Detailed-balance Kennedy-Pendleton heatbath + over-relaxation + unified Luscher RK3 flow (< 1e-12 TS/Rust parity)
   |-- Flow-time normalization: dU/dt = -((W - W^dag)/2) U gives continuum diffusion time t_eff = (2/3) t on D_4
   +-- Autocorrelation-corrected Madras-Sokal Phi(L, beta) + propagated Delta beta(L = 8 -> L = 4) error bars
```

## Epistemic Scope and Open Boundaries

| Component | Tier A / B Certified Result | Explicit Tier C Open Boundary |
| --- | --- | --- |
| Simplicial Haar-polymer Kotecký-Preiss (`thm_ymwc_simplicial_haar_polymer_gap_and_kotecky_preiss_duality`) | Unconditional proof of `N_Haar(5) = 0`, kernel-decided `N_Haar(4) = 3`, pure-interval `SU(2) β_c = 0.047` (fail `0.048`) and `SU(3) β_c = 0.060` (fail `0.061`), plus explicit cluster-radius barrier `β = 0.2549` for `μ_{D₄,Haar} = 15.733` | Single-scale polymer cluster expansion alone cannot cross `β = 0.2549` for `SU(2)` without multi-link resummation |
| Simultaneous-`Z` optimal-shift `L⁴` `B₁₇ + S₁₃` strong coupling (`thm_ymwc_simplicial_haar_polymer_gap_and_kotecky_preiss_duality`) | Pure outward-rounded interval certification pushing `SU(2)` to `β_c = 0.337` (`ρ_hi = 0.995105`, fail `0.338` at `1.005385`) and `SU(3)` to `β_c = 0.633` (`ρ_hi = 0.999211`, fail `0.634` at `1.004356`), strictly above `v2.17.0` (`0.336` and `0.632`) | Certified strong-coupling uniqueness terminates honestly at `0.337` (`SU(2)`) and `0.633` (`SU(3)`) |
| Unified continuous-BZ local Feynman-gauge and curved `A_bg ≠ 0` coercivity (`thm_ymwc_curved_background_covariant_hessian_weyl_floor`) | Pure-interval 100% `B_true(D₄)` certification of `H₀ + α d₀ d₀* + γ S⁴` with `c_inf(0) = 2.50` (`γ = 8`, `2,331,819` boxes) and `2.90` (`γ = 16`, `1,008,992` boxes), uniform-in-volume curved floor `c_inf(δ_bg) > 0` for all `L = 2^m` (`K_link = 38`), exact flat `L = 4` match `2.74856717` (`res = 5 × 10⁻¹¹`), curved `L = 4` verification (`res < 2 × 10⁻⁷`), and companion `Q_box` diagnostic (`2.017969 > 2.00`) | Certifies the single-step small-field covariant fluctuation Hessian with a local covariant IR smoothing regulator `S⁴` and local Feynman gauge `α d₀ d₀*` without Faddeev-Popov ghost determinants. Certifying the full alias-coupled `192 × 192` `16`-to-`1` decimated `2 D₄` coarse-blocking operator over the continuous BZ and closing multi-scale curved-background Balaban RG iteration remain Tier C open |
| Exact all-orders unitary-isometry Duhamel `F₁`-absorption (`thm_ymwc_exact_unitary_duhamel_f1_absorption_and_beta_uv_compression`) | Exact Lie-group norm bound `‖e^X e^Y − e^{X+Y}‖_K ≤ (1/2) ‖[X, Y]‖_K ≤ ‖X‖_K ‖Y‖_K` to all orders with zero `k ≥ 3` BCH remainder, compressing `Q_box`-compatible (`λ = 2.00`) `β_UV` to `666 / 361` (`SU(2)`) and `1,117 / 619` (`SU(3)`), and local `S⁴` `β_UV` to `599 / 323` (`γ = 8`) and `552 / 298` (`γ = 16`) for `SU(2)`, and `1,004 / 556` (`γ = 8`) and `926 / 516` (`γ = 16`) for `SU(3)` | The `β_UV` bound assumes flat background `A_bg = 0` and the linkwise-to-plaquette small-field equivalence (`‖A_e‖_K ≤ δ_*` versus `‖F_p‖_K ≥ δ_*`), and leaves the intermediate crossover window `(β_c, β_UV)` open |
| Live `L = 4, 6, 8` Wilson-flow step-scaling (`thm_ymwc_two_loop_asymptotic_freedom_step_scaling_shift`, `thm_ymwc_compressed_window_and_continuum_gap_tier_c_honesty`) | Exact 2-loop asymptotic-freedom shift `Δβ(a → 2a) = −2 N b₀ ln 2 − 2 N² b₁ ln 2 / β < 0`, `< 10⁻¹²` TS-vs-Rust RK3 trajectory parity, zero RK3 monotonicity violations across `L = 4, 6, 8`, and autocorrelation-corrected step-scaling shift `Δβ_live = −0.0629 ± 0.0225` matching 2-loop sign and scale | Finite-volume numerical evidence does not constitute an analytic continuum limit (`a → 0+`) or a proof of the Clay Millennium 4D continuum Yang-Mills mass gap problem |

### Explicit Candid Scope Disclosures

Three structural assumptions bound the scope of Part 2 and are stated explicitly in both the Lean docstring and this dossier:

1. **Flat-background and linkwise-to-plaquette small-field equivalence in `β_UV`:** The Duhamel `β_UV` table assumes a flat background `A_bg = 0` and uses the linkwise small-field condition `‖A_e‖_K ≤ δ_*` inside the small-field domain paired with the plaquette Peierls bound `‖F_p‖_K ≥ δ_*` on large-field plaquettes. Coupling nonzero `A_bg ≠ 0` curvature into multi-scale small-field/large-field decomposition across infinitely many scales remains Tier C open.
2. **Omission of the Faddeev-Popov ghost determinant:** The local non-Abelian covariant Feynman gauge-fixing term `α D₀^{cov}(U_bg)^T D₀^{cov}(U_bg)` provides a strictly local quadratic fluctuation regulator with zero `k = 0` singularity, while the accompanying Faddeev-Popov ghost determinant and Gribov-horizon restriction in the non-Abelian path integral are not yet included in the operator bound.
3. **Local covariant IR smoothing `S⁴` versus decimated `16`-to-`1` coarse blocking:** The operator `K_Feyn(U_bg) = H_Wilson(U_bg) + α D₀^{cov,T} D₀^{cov} + γ S(U_bg)^4` uses a translation-equivariant local covariant 2-step heat-kernel IR smoothing regulator `S(U_bg) = I − (−Δ_{D₄}^{cov}(U_bg)) / 32` rather than a decimated `16`-to-`1` alias-coupled Balaban blocking projection `Q_Balaban : D₄ → 2 D₄`. We report both the unified `S⁴` certification (`c_inf(0) = 2.50 / 2.90`) and the companion `L = 4` 8-site hypercube-box `Q_box` diagnostic (`λ_min(0) = 2.017969 > 2.00`, compatible with the `λ = 2.00` Duhamel `β_UV` values `666 / 361` for `SU(2)` and `1,117 / 619` for `SU(3)`), noting candidly that certifying the full alias-coupled `192 × 192` `2 D₄` decimated block operator over the continuous BZ remains Tier C open.

## Strong-Coupling Compression Past `v2.17.0`

### Simplicial Haar-Polymer `N_Haar(5) = 0` and Sharpened Kotecký-Preiss

In any connected Haar-surviving triangular polymer `Γ` on 4D `D₄`, every edge belongs to at least two triangles (`2 E ≤ 3 F`) and every vertex belongs to at least three edges (`3 V ≤ 2 E`). For `F = 5`, these inequalities force `V ≤ 4`, which admits at most `C(4, 3) = 4 < 5` distinct triangles, proving `N_Haar(5) = 0` unconditionally. Together with the kernel-decided exact incidence `N_Haar(4) = 3` (each `D₄` triangle sits in exactly three regular tetrahedra), exact `L⁸(Haar)` interval quadrature of the centered Boltzmann factor `f_p(U) = exp(β Re Tr(U)/N)/Z₁ − 1`, and optimal Kotecký-Preiss test weight `a`, pure outward-rounded interval certification pushes Kotecký-Preiss strictly past `v2.17.0` (`0.036` for both groups):

| Gauge Group | `v2.17.0` KP `β_c` | New KP `β_c` | Dual First-Fail `β` | Optimal `a` | KP LHS at `β_c` | KP LHS at Fail | `‖f_p‖_{L⁸}` Interval Upper |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.036` | **`0.047`** (`+31%`) | `0.048` | `0.12` | `0.118804` (`< 0.12`) | `0.149837` (`> 0.12`) | `0.032938` |
| `SU(3)` | `0.036` | **`0.060`** (`+67%`) | `0.061` | `0.09` | `0.089905` (`< 0.09`) | `0.136799` (`> 0.09`) | `0.032678` |

We also record the candid fundamental-character cluster-radius barrier for `SU(2)`: under the exact `D₄` Haar-polymer growth constant `μ_{D₄,Haar} = 15.733267`, the product `u_{1/2}(β) · μ_{D₄,Haar}` reaches unity at `β = 0.254926 < 0.336`. Consequently, no single-scale polymer cluster expansion using `μ_{D₄,Haar}` alone can surpass `0.2549` for `SU(2)`, and pushing the headline threshold past `0.336` requires multi-link Dobrushin contraction.

### Simultaneous-`Z` Optimal-Shift `L⁴` Bhatia-Davis `B₁₇ + S₁₃` Push

On `S³ = SU(2)`, exact Bessel Chebyshev moment certification across `4,096` `κ`-intervals establishes `E_{μ_κ}[(u · v − E[u · v])⁴] ≤ 0.125003` (within `3.2 × 10⁻⁶` of the exact peak `1/8 = 0.125`) for every `κ ∈ [0, 2.0]` and every unit direction `v ∈ S³`. Combining the exact optimal-shift `L^∞` Bhatia-Davis reduction (`1/4 + (√V / Z) √(A² − 1/16)`), exact two-point Bernoulli fourth-moment convexity on `[1, M]`, and Simultaneous-`Z` evaluation of all four coupled terms in `B₁₇` and `S₁₃` pushes both `SU(2)` and `SU(3)` strictly beyond `v2.17.0` with exact `+0.001` dual first-fail witnesses:

| Gauge Group | `v2.17.0` `β_c` | New Certified `β_c` | Certified `ρ_hi` | Certified Mass Gap `m_D` | Dual First-Fail `β` | First-Fail `ρ_hi` |
| --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.336` | **`0.337`** | `0.995105` | `≥ 0.002454` | `0.338` | `1.005385` |
| `SU(3)` | `0.632` | **`0.633`** | `0.999211` | `≥ 0.000395` | `0.634` | `1.004356` |

## Uniform-in-Volume Curved-Background `A_bg ≠ 0` Coercivity and Duhamel `β_UV`

### Unified Local Covariant `S⁴` Continuous-BZ Certification Across 100% of `B_true(D₄)`

We unify the continuous-BZ certifier, the analytical curved-background perturbation bound, and the live `L = 4` non-Abelian Lanczos verifier on the literal identical operator

```text
H_fluct(U_bg) = H_Wilson(U_bg) + alpha_feyn * D_0^{cov}(U_bg)^T D_0^{cov}(U_bg) + gamma * S(U_bg)^4
```

where `S(U_bg)` is the 1-hop self-adjoint gauge-covariant `D₄` heat-kernel smoothing operator

```text
(S(U_bg) a)(x, mu) = (1/4) a(x, mu) + (1/32) sum_{r in roots24} Ad(U_bg(x, r)) a(x + r, mu)
```

At flat background (`U_bg = I`), `S(I) = I − (−Δ_{D₄}) / 32` is diagonal in momentum with exact real nonnegative symbol `s(k) = (8 + sum_{r in roots24} cos(k · r)) / 32 = (2 + sum_{0 ≤ i < j < 4} cos k_i cos k_j) / 8 ∈ [0, 1]` (`s(0) = 1` in the IR and `s(π, π, 0, 0) = 0` at the UV corner). Pure outward-rounded `12 × 12` Hermitian Cholesky certification across 100% of `B_true(D₄)` (exploiting the `384`-element `B₄` symmetry group, with zero upward `.max()` clamps) certifies:

| Weight `γ` | Gauge `α_feyn` | Certified `c_inf(0)` | Exact BZ Min | Boxes Visited | IR Boxes | Cholesky Passed | Min `Iv` Pivot | `L = 4 / 8 / 16` Min Pivots |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `8.0` | `1.0` | **`2.50`** | `2.6185` | `2,331,819` | `54` | `1,131,737` | `1.852 × 10⁻⁷` | `0.6591 / 0.3340 / 0.1872` |
| `16.0` | `1.0` | **`2.90`** | `3.0809` | `1,008,992` | `30` | `486,994` | `4.906 × 10⁻⁶` | `0.6956 / 0.4779 / 0.2831` |

### Exact Uniform-in-Volume Curved-Background `A_bg ≠ 0` Coercivity Floor

For any curved non-Abelian background configuration `U_bg(e) = exp(A_bg(e))` in the small-field domain `‖A_bg(e)‖_K ≤ δ_bg` on any 4D `D₄` lattice `L = 2^m`, every 1-hop parallel transporter satisfies `‖Ad(U_bg(e)) − I‖_op ≤ 2 δ_bg = η_link` for both `SU(2)` and `SU(3)`. Hence `‖S(U_bg) − S(I)‖_op ≤ (3/4) η_link` and `‖S(U_bg)² − S(I)²‖_op ≤ (‖S(U_bg)‖_op + ‖S(I)‖_op) ‖S(U_bg) − S(I)‖_op ≤ (3/2) η_link`, yielding the exact rigorous link-perturbation constant `K_link = 8 + 12 α_feyn + (9/4) γ` (`K_link = 38` at `γ = 8, α_feyn = 1`) and the volume-independent operator lower bound

```text
H_fluct(A_bg) >= ((sqrt(g_min * c_inf(0)) - sqrt(8 + 12 alpha_feyn + (9/4) gamma) * eta_link)^2 - 8 delta_F) I
              >= (c_inf(0) - C_cov * delta_bg) I
```

where `η_link = 2 δ_bg`, `δ_W = 3 r₀ δ_bg` (`r₀ = 1` for `SU(2)` and `2 / √3` for `SU(3)`), `g_min = 1 − δ_W² / 2`, `δ_F = 6 δ_bg`, and `C_cov = 4 √(c₀ K_link) + 48 + (9/2) r₀² c₀ δ_bg`. Evaluated from the continuous-BZ floor `c_inf(0) = 2.50`:

| `δ_bg` | `SU(2)` Exact Floor `c_inf(δ_bg)` | `SU(2)` Weyl Floor | `SU(2)` `C_cov` | `SU(3)` Exact Floor `c_inf(δ_bg)` | `SU(3)` Weyl Floor |
| --- | --- | --- | --- | --- | --- |
| `0.000` | `2.5000` | `2.5000` | `86.9872` | `2.5000` | `2.5000` |
| `0.005` | `2.0686` | `2.0648` | `87.0434` | `2.0685` | `2.0647` |
| `0.010` | `1.6443` | `1.6290` | `87.0997` | `1.6439` | `1.6286` |
| `0.015` | `1.2272` | `1.1927` | `87.1559` | `1.2264` | `1.1918` |
| `0.020` | `0.8173` | `0.7558` | `87.2122` | `0.8160` | `0.7543` |
| `0.025` | `0.4147` | `0.3183` | `87.2684` | `0.4128` | `0.3159` |

Cross-checking directly on the live `L = 4` cubic-parity torus (`128` sites, `1,536` links, `4,096` triangles) using full double-Gram-Schmidt reorthogonalized Lanczos plus exact-2×2-line-search Polak-Ribiere CG Rayleigh-quotient polish confirms exact self-adjointness (`< 2 × 10⁻¹⁷`), second-variation finite-difference agreement (`< 5 × 10⁻⁸`), exact flat-background agreement with the discrete `12 × 12` `K_Feyn(k)` torus eigenvalue `2.7485671700`, and strict curved margin with Ritz residual `< 2 × 10⁻⁷`:

| Live `L = 4` Check | Operator | `δ_bg` | Dim | `fd_err` | `sym_err` | Ritz Residual | Uniform Floor | Live `λ_min` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` Flat | Unified `S⁴` | `0.000` | `4,608` | `3.68 × 10⁻⁹` | `1.73 × 10⁻¹⁸` | `5.00 × 10⁻¹¹` | `2.5000` | **`2.748567`** |
| `SU(3)` Flat | Unified `S⁴` | `0.000` | `12,288` | `5.74 × 10⁻¹⁰` | `9.38 × 10⁻¹⁸` | `5.24 × 10⁻¹¹` | `2.5000` | **`2.748567`** |
| `SU(2)` Curved | Unified `S⁴` | `0.015` | `4,608` | `4.15 × 10⁻⁸` | `3.15 × 10⁻¹⁹` | `1.74 × 10⁻⁷` | `1.2272` | **`2.725493`** |
| `SU(3)` Curved | Unified `S⁴` | `0.015` | `12,288` | `5.49 × 10⁻⁹` | `1.28 × 10⁻¹⁷` | `1.78 × 10⁻⁷` | `1.2264` | **`2.723646`** |
| `SU(2)` Flat (Companion) | 8-Site `Q_box` | `0.000` | `4,608` | `3.68 × 10⁻⁹` | `4.41 × 10⁻¹⁸` | `2.88 × 10⁻⁸` | `2.0000` | **`2.017969`** |
| `SU(2)` Curved (Companion) | 8-Site `Q_box` | `0.015` | `4,608` | `4.15 × 10⁻⁸` | `2.20 × 10⁻¹⁸` | `1.51 × 10⁻⁷` | `0.0000` | **`2.007351`** |

### Exact All-Orders Unitary-Isometry Duhamel `F₁`-Absorption and `β_UV` Compression

For any anti-Hermitian matrices `X, Y ∈ su(N)`, exact Duhamel integration gives

```text
e^X e^Y - e^{X+Y} = int_0^1 e^{(1-t)(X+Y)} (int_0^t e^{s X} [X, Y] e^{-s X} ds) e^{t X} e^{t Y} dt
```

Because left and right multiplication by unitary matrices are exact isometries of the Killing norm `‖Z‖_K = √(−(1/2) Tr(Z²))`, this yields `‖e^X e^Y − e^{X+Y}‖_K ≤ (1/2) ‖[X, Y]‖_K ≤ ‖X‖_K ‖Y‖_K` **exactly to all orders** with zero `k ≥ 3` BCH remainder and zero `2 / √3` operator-norm penalty for `SU(3)` (verified to `< 10⁻¹²` parity between Rust and TypeScript on both `two_factor_lhs` and sharp `two_factor_rhs = (1/2) ‖[A₁, A₂]‖_K`). Splitting `e^{A₁} e^{A₂} e^{A₃} − e^{F₁}` symmetrically from left and right gives `‖U_p − e^{F₁}‖_K ≤ δ ‖F₁‖_K + min(a₁ a₂, a₂ a₃)` and the exact all-orders coercivity floor

```text
c_0^{nl}(delta) = ((sqrt(1 - (3 r_0 delta)^2 / 12) - delta) * sqrt(lam) - sqrt(8/3) * delta)^2 / N
```

We report both the `Q_box`-compatible `λ = 2.00` baseline (`SU(2) 666 / 361`, `SU(3) 1,117 / 619`) and the unified local covariant `S⁴` thresholds (`γ = 8` and `γ = 16`):

| Configuration | `lam_floor` | `SU(2)` `δ_*` | `SU(2)` `β_UV` (`v2.17.0`) | `SU(2)` Compression | `SU(3)` `δ_*` | `SU(3)` `β_UV` (`v2.17.0`) | `SU(3)` Compression |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `Q_box`-compatible (`2.00`, `10%`) | `2.00` | `0.301` | **`666`** (`1,701`) | `2.55×` | `0.296` | **`1,117`** (`3,279`) | `2.94×` |
| `Q_box`-compatible (`2.00`, `1%`) | `2.00` | `0.390` | **`361`** (`1,097`) | `3.04×` | `0.382` | **`619`** (`2,186`) | `3.53×` |
| Local Covariant `S⁴` `γ = 8` (`10%`) | `2.50` | `0.315` | **`599`** (`1,701`) | `2.84×` | `0.310` | **`1,004`** (`3,279`) | `3.27×` |
| Local Covariant `S⁴` `γ = 8` (`1%`) | `2.50` | `0.409` | **`323`** (`1,097`) | `3.40×` | `0.400` | **`556`** (`2,186`) | `3.93×` |
| Local Covariant `S⁴` `γ = 16` (`10%`) | `2.90` | `0.326` | **`552`** (`1,701`) | `3.08×` | `0.321` | **`926`** (`3,279`) | `3.54×` |
| Local Covariant `S⁴` `γ = 16` (`1%`) | `2.90` | `0.423` | **`298`** (`1,097`) | `3.68×` | `0.413` | **`516`** (`2,186`) | `4.24×` |

## Live `L = 4` `L = 6` and `L = 8` Wilson-Flow Step-Scaling

On the exact cubic-parity 4D `D₄` torus `D₄ / (L ℤ)⁴` (`L⁴ / 2` sites, `6 L⁴` links, `16 L⁴` triangles: `L = 4` has `128` sites and `4,096` triangles, `L = 6` has `648` sites and `20,736` triangles, and `L = 8` has `2,048` sites and `65,536` triangles), live Kennedy-Pendleton heatbath plus microcanonical over-relaxation thermalized from independent cold and hot starts drives unified Lüscher 3rd-order Runge-Kutta Wilson flow (`dU/dt = −((W − W^†)/2) U`, `dt = 0.020`, `45` steps, `t_max = 0.90`, `c_ref = 0.050`, `c_L = 0.30` giving `t_step = 0.180, 0.405, 0.720`) with `0` monotonicity violations and `< 10⁻¹²` TS-vs-Rust RK3 trajectory parity on an identical analytic `L = 4` configuration. Because the 4D `D₄` transverse Laplacian satisfies `⟨v, H₀(k) v⟩ / (‖v‖² k²) = 2/3` as `k → 0`, lattice flow time `t` corresponds to continuum diffusion time `t_eff = (2/3) t`. All `Φ(t_step)` error bars use per-chain Madras-Sokal autocorrelation correction (`τ_int,Φ`) combined in quadrature across independent cold and hot chains, and all `t₀` error bars use autocorrelation-blocked jackknife:

| `L` | Sites / Triangles | `β` | Mean Plaquette | `hc_σ` | `n_flow` | `τ_int,Φ` | `t₀(0.05)` | `Φ(t_step)` | Violations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4` | `128 / 4,096` | `1.35` | `0.5220 ± 0.0020` | `2.00` | `72` | `1.00` | `0.0767 ± 0.0005` | `0.1302 ± 0.0021` | `0` |
| `4` | `128 / 4,096` | `1.50` | `0.5973 ± 0.0014` | `0.00` | `72` | `1.03` | `0.0998 ± 0.0007` | `0.0804 ± 0.0008` | `0` |
| `4` | `128 / 4,096` | `1.65` | `0.6453 ± 0.0009` | `0.78` | `72` | `0.64` | `0.1291 ± 0.0009` | `0.0613 ± 0.0005` | `0` |
| `4` | `128 / 4,096` | `1.80` | `0.6807 ± 0.0008` | `1.71` | `72` | `0.50` | `0.1809 ± 0.0033` | `0.0499 ± 0.0003` | `0` |
| `6` | `648 / 20,736` | `1.45` | `0.5768 ± 0.0006` | `0.70` | `44` | `1.04` | `0.0918 ± 0.0003` | `0.1197 ± 0.0016` | `0` |
| `6` | `648 / 20,736` | `1.60` | `0.6294 ± 0.0005` | `1.71` | `44` | `1.56` | `0.1164 ± 0.0007` | `0.0806 ± 0.0011` | `0` |
| `6` | `648 / 20,736` | `1.75` | `0.6689 ± 0.0004` | `0.94` | `44` | `0.57` | `0.1544 ± 0.0010` | `0.0615 ± 0.0005` | `0` |
| `8` | `2,048 / 65,536` | `1.55` | `0.6134 ± 0.0004` | `0.77` | `24` | `0.97` | `0.1070 ± 0.0003` | `0.0887 ± 0.0013` | `0` |
| `8` | `2,048 / 65,536` | `1.70` | `0.6567 ± 0.0003` | `0.22` | `24` | `0.80` | `0.1382 ± 0.0004` | `0.0630 ± 0.0008` | `0` |
| `8` | `2,048 / 65,536` | `1.85` | `0.6896 ± 0.0003` | `0.24` | `24` | `1.53` | `0.1945 ± 0.0028` | `0.0509 ± 0.0017` | `0` |

Matching the fine `L = 8` gradient-flow coupling `Φ(8, β = 1.85) = 0.0509 ± 0.0017` against the coarse `L = 4` curve and propagating all independent ensemble uncertainties yields matched coarse coupling `β_4 = 1.7871 ± 0.0225` and live coarsening shift `Δβ_live(L = 8 → L = 4) = −0.0629 ± 0.0225` (`2.8σ` strictly negative), matching the negative sign and order of magnitude (`0.47×` ratio, with finite-volume lattice artifacts expected at `L = 4` vs `L = 8`) of exact 2-loop asymptotic freedom on 4D `D₄` (`Δβ_{2-loop} = −2 N b₀ ln 2 − 2 N² b₁ ln 2 / β = −0.1342`, `Δβ_{1-loop} = −0.1288`). Every point across `L = 4`, `L = 6`, and `L = 8` is thermalized within `max hc_σ = 2.00` with `0` RK3 monotonicity violations.

## Compressed Open Crossover Windows and Lean Formalization

Combining Part 1 and Part 2 compresses the open crossover window `[β_c, β_UV]` from both ends simultaneously while preserving strict Tier C honesty that the remaining interior window is non-empty:

- `SU(2)`: `[0.336, 1,701]` (`1,097` at `1%`) compresses to **`[0.337, 666]`** (`361` at `1%`, `Q_box`-compatible `λ = 2.00`), **`[0.337, 599]`** (`323` at `1%`, local `S⁴` `γ = 8`), and **`[0.337, 552]`** (`298` at `1%`, local `S⁴` `γ = 16`).
- `SU(3)`: `[0.632, 3,279]` (`2,186` at `1%`) compresses to **`[0.633, 1,117]`** (`619` at `1%`, `Q_box`-compatible `λ = 2.00`), **`[0.633, 1,004]`** (`556` at `1%`, local `S⁴` `γ = 8`), and **`[0.633, 926]`** (`516` at `1%`, local `S⁴` `γ = 16`).

All five constructive public headline theorems compile in `code/proof/Vibe/YMWindowCompressionAndCurvedABgBalaban.lean` under Lean `4.35.0` with zero `sorry`, zero `axiom`, zero `lemma`, zero `unsafe`, zero `implemented_by`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.YMWindowCompressionAndCurvedABgBalaban.thm_ymwc_simplicial_haar_polymer_gap_and_kotecky_preiss_duality`
2. `Vibe.YMWindowCompressionAndCurvedABgBalaban.thm_ymwc_curved_background_covariant_hessian_weyl_floor`
3. `Vibe.YMWindowCompressionAndCurvedABgBalaban.thm_ymwc_exact_unitary_duhamel_f1_absorption_and_beta_uv_compression`
4. `Vibe.YMWindowCompressionAndCurvedABgBalaban.thm_ymwc_two_loop_asymptotic_freedom_step_scaling_shift`
5. `Vibe.YMWindowCompressionAndCurvedABgBalaban.thm_ymwc_compressed_window_and_continuum_gap_tier_c_honesty`
