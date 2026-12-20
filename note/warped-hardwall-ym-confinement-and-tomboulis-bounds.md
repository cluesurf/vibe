# Warped Hard-Wall Yang-Mills Confinement Bridge and Tomboulis Decimation Bounds

This study constructs two complementary deterministic laboratories investigating the four-dimensional Yang-Mills mass gap across the intermediate-coupling crossover:

1. **Warped hard-wall `{3, 3, 3, 4, 3}` two-loop flow audit and Sturm-Liouville spectral bridge:** On the discrete five-dimensional hyperbolic warp ladder `w = φ⁻² = (3 − √5) / 2 = 0.381966011250` (`cosh(d_cell) = 3 / 2`, `d_cell = arccosh(3 / 2) = 2 ln φ = 0.962423650119`), we audit pure `SU(3)` two-loop radial coupling profiles in both consistent `ℤ⁴` (`β_ℤ⁴ = 6 / g²`, `c₁^(ℤ⁴) = 612 / (176 π²)`, `β_IR^(ℤ⁴) = 1.0000`) and consistent `D₄` (`β_D₄ = β_ℤ⁴ / 2 = 3 / g²`, `c₁^(D₄) = 306 / (176 π²)`, `β_IR^(D₄) = 0.5000`) normalizations with zero mixing. We distinguish explicitly between (a) the **true unrescaled pure-`SU(3)` two-loop asymptotic-freedom flow** with fixed slope `γ_RG^true(ℤ⁴) = 4 N_c b₀ d_cell = 0.804490 / shell` (`0.402245 / shell` in `D₄`), which requires `β_UV^(ℤ⁴) = 38.3841` (`β_UV^(D₄) = 19.1920`, `α_s(M_UV) = 0.01244`) to run to `β_IR` over `y_IR = 45` shells while driving bare lattice anchors `β_UV^(ℤ⁴) ∈ {6.00, 8.88, 12.00}` to strong coupling in `5.54` to `12.70` shells, and (b) a **two-loop-shaped boundary-value interpolation with rescaled effective slope `γ_eff(β_UV, y_IR)`** across `y_IR ∈ {4, 8, 12, 20, 38, 45, 46}`. We solve the linearized discrete 1D warped Sturm-Liouville transfer-matrix eigenproblem (`maxRes ≤ 4.0 × 10⁻¹⁶` even at `y_IR = 46` where `a(y_IR)⁴ ≈ 1.24 × 10⁻⁷⁷`) for the `0++`, `0++*`, `2++`, and `1--` glueball towers and bulk spin-1 gauge modes against two mandatory negative controls: bare un-terminated warping `β₅(n) = β_UV φ⁻⁽²ⁿ⁺¹⁾` and Neumann-Neumann IR boundary conditions.
2. **Exact Tomboulis reflection-positive block-spin upper and lower decimation bounds:** Using deterministic Gauss-Legendre Peter-Weyl harmonic analysis for `U(1)` (`|n| ≤ 32`, `65` irreps), `SU(2)` (`j ≤ 24`, `49` irreps), and `SU(3)` (`p + q ≤ 10`, `66` irreps via the singularity-free Giambelli-Pieri character recurrence), we iterate exact `d = 4` reflection-positive decimation (`b = 2`, `ζ = b^{d−2} = 4`) across `β ∈ [0.1, 14.0]` for `k = 1..30` RG steps with cancellation-free `expm1(ζ log1p(δ))` projection and direct log-space `U(1)` group convolution (`M = 160` periodic nodes) for exact underflow-free Coulomb vortex free energies, verify the `SU(2)`/`SU(3)` all-`β` confinement versus `U(1)` Coulomb transition dichotomy (and `5D` `Q₃⁽¹⁹²⁾` `ζ₅D = 8` finite-`β_c` deconfinement), and quantify the exact Tomboulis `p`-interpolation upper-versus-lower free-energy bound spread across `β ∈ [2.0, 6.0]`.

All Sturm-Liouville solvers, single-plaquette quadrature evaluators, and Tomboulis character-expansion decimation engines live in [code/physics/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts](../code/physics/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts) and run fail-closed via [test/verify/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts](../test/verify/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts), paired with the Lean `4.35.0` formalization in [code/proof/Vibe/WarpedHardWallYMConfinementAndTomboulisBounds.lean](../code/proof/Vibe/WarpedHardWallYMConfinementAndTomboulisBounds.lean):

```sh
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts
```

The complete suite finishes in `0.189 s` (well inside the `15.0 s` runtime budget) with `15,313` passed assertions, `0` failures, `0` non-finite values, `0` stochastic or PRNG calls, and `0` strict TypeScript errors (`--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters`).

---

## Executive Verdict

| Investigation | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **1. Warped Hard-Wall `{3, 3, 3, 4, 3}` Two-Loop Flow Audit and Linearized Sturm-Liouville Bridge** | In consistent dual normalizations (`ℤ⁴`/`D₄` mismatch `≤ 3.11 × 10⁻¹⁵`, spectrum invariance error `≤ 3.55 × 10⁻¹⁵`), true unrescaled pure-`SU(3)` two-loop running (`γ_RG^true(ℤ⁴) = 0.804490 / shell`, `γ_RG^true(D₄) = 0.402245 / shell`) maps `β_UV^(ℤ⁴) = 38.3841` (`β_UV^(D₄) = 19.1920`, `α_s(M_UV) = 0.01244`) to `β_IR^(ℤ⁴) = 1.0000` (`β_IR^(D₄) = 0.5000`) in `y_IR = 45` shells (`Δ_{0++} / M_UV = 7.40 × 10⁻¹⁹`, `m_{0++} = 1.803 GeV` at `M_Pl,red`), while bare lattice couplings `β_UV^(ℤ⁴) ∈ {6.00, 8.88, 12.00}` hit strong coupling in `5.54`, `8.95`, and `12.70` shells. Bare un-terminated warping `β_UV φ⁻⁽²ⁿ⁺¹⁾` collapses into Haar disorder by shell `4` (`β₅^(D₄)(45) ~ 10⁻¹⁹`, disorder `1.000000`). At the IR brane, `β_IR^(D₄) = 0.5000` lies above elementary Bakry-Émery (`0.1875`) and below the cited multi-link `D₄` radius `0.6120` (`Δ_OS ≥ 0.2021`), with geometry-separated tube gaps `−4 ln u₃(1.00) = 11.2452` (`ℤ⁴`) and `−6 ln u₃(0.50) = 21.2569` (`D₄` prism, `−ln u₃(0.50) = 3.5428` per triangle), while `‖w − 1‖_{L⁸(0.50)} = 0.25155` exceeds the naive single-step Kotecky-Preiss threshold `1 / (22 e) = 0.01672`. Zero-cancellation Sturm-Liouville solves (`maxRes ≤ 4.0 × 10⁻¹⁶`) reproduce Bessel zeros to `4.2 × 10⁻⁵`–`7.8 × 10⁻⁴` and prove an exact massless Neumann-Neumann gluon (`g_Neu = 0.000`) versus strictly positive Dirichlet (`0.438 → 0.099`) and Robin (`0.046 → 0.013`) gaps | **LINEARIZED 1D HARD-WALL STURM-LIOUVILLE MASS GAP PROVED FOR EXTERNALLY SUPPLIED `β(y)` AND `κ > 0`.** Part 1 rigorously establishes the spectral mass gap of the linearized discrete 1D warped hard-wall Sturm-Liouville operator given an externally supplied radial coupling profile `β(y)` and IR Robin/Dirichlet stiffness `κ > 0`, contrasted against the exact Neumann zero mode, and quantifies exact `φ⁻²ʸ` hierarchy generation hitting `1.803 GeV` at `y_IR = 45` under true unrescaled pure-`SU(3)` running from `α_s(M_UV) = 0.01244`. Constructing the coupled interacting 5D-to-4D lattice Yang-Mills measure on `{3, 3, 3, 4, 3}`, deriving the IR Robin wall dynamically from that measure, and proving the single-link linear Osterwalder-Seiler decay rate at `β_IR^(D₄) = 0.50` internally remain outside this module |
| **2. Tomboulis Reflection-Positive Block-Spin Upper/Lower Decimation Bounds** | Deterministic Gauss-Legendre Peter-Weyl orthogonality holds to `1.31 × 10⁻¹⁵` (`U(1)`, `65` irreps), `1.67 × 10⁻¹⁵` (`SU(2)`, `49` irreps, Bessel ratio error `3.33 × 10⁻¹⁶`), and `8.67 × 10⁻¹⁴` (`SU(3)`, `66` irreps). Under exact `d = 4` (`ζ = 4`) decimation across `β ∈ [0.1, 14.0]`, `U(1)` hits a sharp Coulomb transition (`β_c^(Kadanoff) = 0.67722 < β_c^(MC) ≈ 1.011 < β_c^(Sym) = 1.34521 < β_c^(Migdal) = 2.68119`) with `σ_U(1) ≤ 2.46 × 10⁻¹⁹` and exact direct log-group vortex free energy `F_vortex = 7.33 → 66.7` (`M = 128` vs `160` relErr `5.11 × 10⁻¹⁵`), while `SU(2)` and `SU(3)` confine strictly for every tested `β ∈ (0, 14]` (`Z_twist / Z_untwist = 1.000000`, `σ_SU(2) = 2.54 → 3.29 × 10⁻¹⁶` spanning `12.98` decades on `β = 3 → 14`, `σ_SU(3) = 4.02 → 1.12 × 10⁻⁶` spanning `4.13` decades on `β = 6 → 14`, `min u_r ≥ −1.3 × 10⁻¹⁶`). In contrast, `5D` `Q₃⁽¹⁹²⁾` (`ζ₅D = 8`) deconfines `SU(2)` above `β_c^(5D) ≈ 1.028`. Across `β ∈ [2.0, 6.0]`, the exact Tomboulis free-energy bound spread grows (`SU(2)`: `0.8512 → 3.4665`, `SU(3)`: `0.3709 → 2.6132`), causing `spread / σ_dec` to explode to `3.41 × 10⁶` (`SU(2)`) and `1.75 × 10²` (`SU(3)`) at `β = 6.0` | **EXACT `SU(N)` VS `U(1)` CONFINEMENT DICHOTOMY VERIFIED, WITH THE EXACT CLAY CONTINUUM OBSTRUCTION QUANTIFIED.** Exact reflection-positive decimation separates non-Abelian all-`β` confinement sharply from both `4D` `U(1)` and `5D` `SU(2)` deconfinement at every finite cutoff `a₀`. However, the `O(β)` bond-moving remainder spread overwhelms the exponentially decaying string tension `σ(β)` as `β → ∞`, explicitly isolating the remaining Clay Millennium flat-`ℝ⁴` continuum obstruction |

---

## 1. Warped Hard-Wall `{3, 3, 3, 4, 3}` Two-Loop Flow Audit and Sturm-Liouville Bridge

### 1A. Hyperbolic Geometry and Geometry-Separated IR Brane Audit

The discrete radial warp ladder of the five-dimensional `{3, 3, 3, 4, 3}` hyperbolic honeycomb has exact cell step `d_cell = arccosh(3 / 2) = ln(φ²) = 2 ln φ = 0.962423650119` (`φ = (1 + √5) / 2 = 1.618033988750`, with `cosh(2 ln φ) = 3 / 2` machine-checked in Lean) and per-shell contraction `w = φ⁻² = (3 − √5) / 2 = 0.381966011250`:

$$ds^2 = dy^2 + a(y)^2 \delta_{\mu\nu} dx^\mu dx^\nu, \qquad y_n = n \, d_{\mathrm{cell}}, \qquad a(y_n) = w^n = \varphi^{-2n}, \qquad n \in \{0, 1, \dots, y_{\mathrm{IR}}\}$$

We evaluate the IR confinement brane separately in both lattice geometries with zero mixing: `β_IR^(D₄) = 0.5000` on the equilateral-triangle `D₄` checkerboard lattice (`8` triangles per link, `6` lateral triangles per minimal closed triangular-prism tube) and tree-level matched `β_IR^(ℤ⁴) = 2 β_IR^(D₄) = 1.0000` on the hypercubic `ℤ⁴` lattice (`6` squares per link, `4` lateral squares per minimal closed square-prism tube). In `D₄` units, `β_IR^(D₄) = 0.5000` lies **above** the elementary Ricci-plus-Hessian Bakry-Émery radius `N_c² / 48 = 9 / 48 = 0.1875` and strictly **below** the cited multi-link `D₄` strong-coupling radius `β_OS^(D₄) = 0.6120` (`c_OS = 1 / 0.6120 = 1.6340`):

| Geometry-Separated IR Brane Quantity (`SU(3)`) | Exact Measured Value | Verification Context | Status |
| :--- | :---: | :---: | :---: |
| `D₄` coupling `β_IR^(D₄)` / normalization `c₀(0.50)` / `u₃(0.50)` | `0.5000` / `1.007163` / `0.028932` | exact `56 × 56` Weyl-Cartan | PASS |
| `D₄` per-triangle log gap `−ln u₃(0.50)` / `6`-triangle prism tube `−6 ln u₃(0.50)` | `3.5428` / `21.2569` | Lean certifies `> 7 / 2` and `> 21` | PASS |
| Tree-matched `ℤ⁴` coupling `β_IR^(ℤ⁴) = 2 β_IR^(D₄)` / `c₀(1.00)` / `u₃(1.00)` | `1.0000` / `1.029743` / `0.060127` | exact `56 × 56` Weyl-Cartan | PASS |
| `ℤ⁴` minimal `4`-plaquette closed-tube gap `−4 ln u₃(1.00)` | `11.2452` | Lean certifies `> 11` | PASS |
| Cited multi-link `D₄` gap formula `Δ_OS ≥ −ln(c_OS β_IR^(D₄))` (`β_OS = 0.6120`) | `0.2021` | external radius input (`β_IR < 0.6120`) | PASS |
| Elementary Bakry-Émery `D₄` radius `N_c² / 48` | `0.1875` | `β_IR^(D₄) = 0.50` lies above `0.1875` | PASS |
| Exact Hölder-Fubini polymer activity `‖w − 1‖_{L⁸(β_D₄ = 0.50)}` / `‖w − 1‖_{L⁶(β_ℤ⁴ = 1.00)}` | `0.25155` / `0.50012` | exceeds naive 1-step `D₄` KP `1 / (22 e) = 0.01672` | PASS |

The exact single-plaquette Hölder-Fubini bound certifies `|z(γ)| ≤ (‖w − 1‖_{L^q(SU(3))})^{|γ|}` (`q = 8` on `D₄`, `q = 6` on `ℤ⁴`). However, because `‖w − 1‖_{L⁸(0.50)} = 0.25155` exceeds the naive single-step Kotecky-Preiss threshold `1 / (22 e) ≈ 0.01672` on `D₄` triangles, proving the single-link linear Osterwalder-Seiler exponential decay rate at `β_IR^(D₄) = 0.5000` internally requires multi-link Dobrushin decimation beyond single-plaquette Hölder-Fubini and is therefore treated as an external cited radius (`0.6120`) rather than derived inside this module.

### 1B. True Unrescaled Pure-`SU(3)` Two-Loop Flow Versus Rescaled Boundary-Value Interpolation

Along the warped radial shells `n = 0, 1, ..., y_IR`, the physical momentum scale contracts as `μ(n) = M_UV φ⁻²ⁿ` (`d ln μ / dn = −d_cell = −2 ln φ`). For pure `SU(3)` Yang-Mills (`N_c = 3`, `b₀ = 11 / (16 π²)`, `b₁ = 102 / (16 π²)²`), the **true unrescaled** two-loop radial ODE takes an exact scale-covariant form in both normalizations with zero mixing:

$$\frac{d\beta}{dn} = -\gamma_{\mathrm{RG}}^{\mathrm{true}} \left(1 + \frac{c_1}{\beta}\right), \qquad F(\beta(n)) = F(\beta_{\mathrm{UV}}) - \gamma_{\mathrm{RG}}^{\mathrm{true}} \, n, \qquad F(\beta) = \beta - c_1 \ln(\beta + c_1)$$

- **Consistent `ℤ⁴` units (`β_ℤ⁴ = 6 / g²`):** `c₁^(ℤ⁴) = 2 N_c b₁ / b₀ = 612 / (176 π²) = 0.352321`, `γ_RG^true(ℤ⁴) = 4 N_c b₀ d_cell = (33 / (4 π²)) · 2 ln φ = 0.804490 / shell`, `β_IR^(ℤ⁴) = 1.0000`.
- **Consistent `D₄` units (`β_D₄ = β_ℤ⁴ / 2 = 3 / g²`):** `c₁^(D₄) = N_c b₁ / b₀ = 306 / (176 π²) = 0.176161`, `γ_RG^true(D₄) = 2 N_c b₀ d_cell = (33 / (8 π²)) · 2 ln φ = 0.402245 / shell`, `β_IR^(D₄) = 0.5000`.

Because `F_ℤ⁴(2 β_D₄) − F_ℤ⁴(2 β_IR^(D₄)) = 2 [F_D₄(β_D₄) − F_D₄(β_IR^(D₄))]`, both normalizations generate the exact same trajectory `β_ℤ⁴(n) = 2 β_D₄(n)` and the exact same Sturm-Liouville eigenvalues (verified to `≤ 3.55 × 10⁻¹⁵`).

#### 1B-i. True Unrescaled Pure-`SU(3)` Two-Loop Asymptotic-Freedom Flow

Running with the exact fixed pure-`SU(3)` slope `γ_RG^true` determines the unique physical UV coupling `β_UV` that lands on `β_IR` at `y_IR = 45` or `46` (`α_s(M_UV) = 6 / (4 π β_UV^(ℤ⁴)) ≈ 0.0124`):

| `y_IR` | Required `β_UV^(ℤ⁴)` | Required `β_UV^(D₄)` | `α_s(M_UV)` | `0++ z_IR` | `2++ z_IR` | `2++ / 0++` | `0++* / 0++` | `1-- / 0++` | `Δ_{0++} / M_UV` | `m_{0++}` (`GeV` at `M_Pl`) | `ℤ⁴`/`D₄` Spec Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `45` | `38.3841` | `19.1920` | `0.01244` | `4.7668` | `5.4727` | `1.1481` | `1.6897` | `1.6306` | `7.40 × 10⁻¹⁹` | **`1.803`** | `1.78 × 10⁻¹⁵` |
| `46` | `39.1959` | `19.5979` | `0.01218` | `4.7668` | `5.4727` | `1.1481` | `1.6897` | `1.6306` | `2.83 × 10⁻¹⁹` | **`0.689`** | `3.55 × 10⁻¹⁵` |

Conversely, starting from moderate bare lattice couplings `β_UV^(ℤ⁴) ∈ {6.00, 8.88, 12.00}` (`β_UV^(D₄) ∈ {3.00, 4.44, 6.00}`) under **true unrescaled** pure-`SU(3)` two-loop running reaches `β_IR^(ℤ⁴) = 1.0000` (`β_IR^(D₄) = 0.5000`) at short radial depth `y_SC^true ≈ 5.5`–`12.7` shells (not `45` shells):

| Bare `β_UV^(ℤ⁴)` | Bare `β_UV^(D₄)` | `α_s(M_UV)` | Unrescaled Depth `y_SC^true` (`ℤ⁴`) | Unrescaled Depth `y_SC^true` (`D₄`) | `ℤ⁴`/`D₄` Depth Diff | Warp Scale `w^{y_SC^true}` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `6.00` | `3.00` | `0.07958` | `5.5376` | `5.5376` | `1.78 × 10⁻¹⁵` | `4.85 × 10⁻³` |
| `8.88` | `4.44` | `0.05377` | `8.9538` | `8.9538` | `0.00 × 10⁰` | `1.81 × 10⁻⁴` |
| `12.00` | `6.00` | `0.03979` | `12.7045` | `12.7045` | `1.78 × 10⁻¹⁵` | `4.90 × 10⁻⁶` |

#### 1B-ii. Two-Loop-Shaped Boundary-Value Interpolation (Rescaled Effective Slope) Versus Bare Warping Control

To test the Sturm-Liouville operator across arbitrary fixed depths `y_IR ∈ {4, 12, 45, 46}` at fixed moderate UV couplings `β_UV^(ℤ⁴) ∈ {6.00, 8.88, 12.00}`, we also construct a **two-loop-shaped boundary-value interpolation** with rescaled effective slope `γ_eff(β_UV, y_IR) = (F(β_UV) − F(β_IR)) / y_IR` (explicitly NOT an unrescaled pure-`SU(3)` flow, as recorded by `γ_eff / γ_RG^true` below). In contrast, **Negative Control (i)** (bare un-terminated geometric warping `β₅^(D₄)(n) = β_UV^(D₄) φ⁻⁽²ⁿ⁺¹⁾`) plunges below `0.10` already at shell `4` and collapses to `~10⁻¹⁹` Haar noise by `y_IR = 45`–`46`:

| `β_UV^(ℤ⁴)` | `β_UV^(D₄)` | `y_IR` | `γ_eff^(ℤ⁴)` | `γ_eff^(D₄)` | `γ_eff / γ_RG^true` | Max Inv Err | `\|β_ℤ⁴ − 2 β_D₄\|` | Bare `β₅^(D₄)(y_IR)` | Bare Haar Shell (`< 0.1`) | Bare IR Disorder (`D₄`) | IR Brane Disorder (`D₄`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `6.00` | `3.00` | `4` | `1.1137` | `0.5569` | `1.3844` | `0.00 × 10⁰` | `1.11 × 10⁻¹⁵` | `3.95 × 10⁻²` | `4` | `0.997800` | `0.971068` |
| `6.00` | `3.00` | `12` | `0.3712` | `0.1856` | `0.4615` | `8.88 × 10⁻¹⁶` | `1.11 × 10⁻¹⁵` | `1.79 × 10⁻⁵` | `4` | `0.999999` | `0.971068` |
| `6.00` | `3.00` | `45` | `0.0990` | `0.0495` | `0.1231` | `4.44 × 10⁻¹⁶` | `1.33 × 10⁻¹⁵` | `2.88 × 10⁻¹⁹` | `4` | `1.000000` | `0.971068` |
| `6.00` | `3.00` | `46` | `0.0968` | `0.0484` | `0.1204` | `8.88 × 10⁻¹⁶` | `1.78 × 10⁻¹⁵` | `1.10 × 10⁻¹⁹` | `4` | `1.000000` | `0.971068` |
| `8.88` | `4.44` | `4` | `1.8008` | `0.9004` | `2.2384` | `0.00 × 10⁰` | `8.88 × 10⁻¹⁶` | `5.84 × 10⁻²` | `4` | `0.996739` | `0.971068` |
| `8.88` | `4.44` | `12` | `0.6003` | `0.3001` | `0.7461` | `8.88 × 10⁻¹⁶` | `1.78 × 10⁻¹⁵` | `2.65 × 10⁻⁵` | `4` | `0.999999` | `0.971068` |
| `8.88` | `4.44` | `45` | `0.1601` | `0.0800` | `0.1990` | `8.88 × 10⁻¹⁶` | `1.78 × 10⁻¹⁵` | `4.26 × 10⁻¹⁹` | `4` | `1.000000` | `0.971068` |
| `8.88` | `4.44` | `46` | `0.1566` | `0.0783` | `0.1946` | `8.88 × 10⁻¹⁶` | `1.78 × 10⁻¹⁵` | `1.63 × 10⁻¹⁹` | `4` | `1.000000` | `0.971068` |
| `12.00` | `6.00` | `4` | `2.5552` | `1.2776` | `3.1761` | `0.00 × 10⁰` | `1.22 × 10⁻¹⁵` | `7.89 × 10⁻²` | `4` | `0.995586` | `0.971068` |
| `12.00` | `6.00` | `12` | `0.8517` | `0.4259` | `1.0587` | `2.22 × 10⁻¹⁶` | `1.78 × 10⁻¹⁵` | `3.58 × 10⁻⁵` | `4` | `0.999998` | `0.971068` |
| `12.00` | `6.00` | `45` | `0.2271` | `0.1136` | `0.2823` | `1.78 × 10⁻¹⁵` | `1.78 × 10⁻¹⁵` | `5.76 × 10⁻¹⁹` | `4` | `1.000000` | `0.971068` |
| `12.00` | `6.00` | `46` | `0.2222` | `0.1111` | `0.2762` | `1.78 × 10⁻¹⁵` | `3.11 × 10⁻¹⁵` | `2.20 × 10⁻¹⁹` | `4` | `1.000000` | `0.971068` |

### 1C. Exact Zero-Cancellation Sturm-Liouville Solver and Bessel Validation

In proper radial coordinates `y ∈ [0, y_IR d_cell]`, a bulk mode of warp exponent `α` (`α = 4` for `0++`, `2++`, and `1--` odderon glueballs with `m₅² ∈ {0, 0, 12}` and `α = 2` for the bulk spin-1 gauge field `A_μ`) satisfies:

$$-\frac{d}{dy}\!\left(a(y)^\alpha W(y) \frac{d\psi}{dy}\right) + m_5^2 \, a(y)^\alpha W(y) \psi(y) = m^2 a(y)^{\alpha - 2} W(y) \psi(y)$$

where `W_{2++}(y) = β(y)` (Einstein-frame transverse-traceless tensor), `W_{0++}(y) = β(y) X(y)²` with `X(y) = |β'(y) / β(y)|` (gauge-invariant Mukhanov-Sasaki dilaton scalar fluctuation), and `W_{1--}(y) = W_A(y) = β(y)`. At `y_IR = 46`, `a(y_IR)⁴ ≈ 1.24 × 10⁻⁷⁷`, so naive tridiagonal factorization loses all digits on low-lying modes. Applying exact congruence rescaling `ψ_i = a_i^{−α/2} χ_i` with reduced IR eigenvalue `μ² = m² z_IR² = m² φ^{4 y_IR}` and algebraically cancelling `p_{i−1/2} − p_{i−1/2}² / (p_{i−1/2} + s_{i−1}) = p_{i−1/2} s_{i−1} / d_{i−1}` before floating-point arithmetic preserves exact Sylvester inertia and exact zero-mode detection across `77` orders of magnitude (`maxRes ≤ 4.0 × 10⁻¹⁶`).

Calibrating the refined solver (`y_IR = 12`, `24` subdivisions per shell) against exact continuum pure-`AdS₅` Bessel zeros confirms sub-mille accuracy:

| Exact Continuum Bessel Zero | Computed `m z_IR` | Exact Bessel Zero | Relative Error | Status |
| :--- | :---: | :---: | :---: | :---: |
| `0++` Dirichlet first zero `j_{2,1}` | `5.13673` | `5.13562` | `2.15 × 10⁻⁴` | PASS |
| `0++*` Dirichlet second zero `j_{2,2}` | `8.41068` | `8.41724` | `7.80 × 10⁻⁴` | PASS |
| `0++` Neumann-IR first zero `j_{1,1}` | `3.83404` | `3.83171` | `6.10 × 10⁻⁴` | PASS |
| `1--` Odderon (`Δ = 6`, `m₅² = 12`) first zero `j_{4,1}` | `7.58803` | `7.58834` | `4.18 × 10⁻⁵` | PASS |

### 1D. Discrete `{3, 3, 3, 4, 3}` Shell Ladder Versus Refined Continuum Spectrum and Neumann Negative Control

Solving both the coarse single-node-per-shell `{3, 3, 3, 4, 3}` transfer-matrix ladder (`1` node per shell, exact cell-averaged warp integrals) and the refined continuum-matched ladder (`12` subdivisions per shell) on the consistent two-loop boundary-value interpolation `β_UV^(ℤ⁴) = 8.88 → β_IR^(ℤ⁴) = 1.00` (identically `β_UV^(D₄) = 4.44 → β_IR^(D₄) = 0.50`), alongside the pure-`AdS₅` Dirichlet spin-1 control `g_Dir(AdS)` and analytic Csaki-Grojean curve `CG_an = √(2 / (y_IR d_cell))`:

#### Discrete `{3, 3, 3, 4, 3}` Shell Ladder (`1` node per shell, BVP `β_UV^(ℤ⁴) = 8.88 → 1.00`)

| `y_IR` | `w^{y_IR}` | `0++ z_IR` | `0++* z_IR` | `2++ z_IR` | `1-- z_IR` | `2++ / 0++` | `0++* / 0++` | `1-- / 0++` | `BFB` | `g_Neu` | `g_Dir(AdS)` | `CG_an` | `g_Dir(RG)` | `g_Rob` | `Δ_{0++} / M_UV` | `m_{0++}` (`GeV` at `M_Pl`) | `maxRes` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `4` | `2.13 × 10⁻²` | `7.4598` | `20.7923` | `9.9712` | `14.9602` | `1.3366` | `2.7872` | `2.0054` | `1.876` | **`0.000`** | `0.932` | `0.721` | `0.578` | `0.046` | `1.59 × 10⁻¹` | `3.87 × 10¹⁷` | `3.0 × 10⁻¹⁶` |
| `8` | `4.53 × 10⁻⁴` | `7.6172` | `20.9592` | `9.7052` | `14.7846` | `1.2741` | `2.7515` | `1.9409` | `1.876` | **`0.000`** | `0.624` | `0.510` | `0.345` | `0.032` | `3.45 × 10⁻³` | `8.41 × 10¹⁵` | `1.3 × 10⁻¹⁶` |
| `12` | `9.64 × 10⁻⁶` | `7.7416` | `21.1069` | `9.5389` | `14.6763` | `1.2322` | `2.7264` | `1.8958` | `1.876` | **`0.000`** | `0.501` | `0.416` | `0.263` | `0.026` | `7.47 × 10⁻⁵` | `1.82 × 10¹⁴` | `1.6 × 10⁻¹⁶` |
| `20` | `4.37 × 10⁻⁹` | `7.9234` | `21.3436` | `9.3353` | `14.5454` | `1.1782` | `2.6937` | `1.8358` | `1.876` | **`0.000`** | `0.382` | `0.322` | `0.190` | `0.020` | `3.46 × 10⁻⁸` | `8.43 × 10¹⁰` | `4.0 × 10⁻¹⁶` |
| `38` | `1.31 × 10⁻¹⁶` | `8.1587` | `21.6984` | `9.1151` | `14.4060` | `1.1172` | `2.6596` | `1.7657` | `1.876` | **`0.000`** | `0.275` | `0.234` | `0.130` | `0.015` | `1.07 × 10⁻¹⁵` | `2.60 × 10³` | `3.4 × 10⁻¹⁶` |
| `45` | `1.55 × 10⁻¹⁹` | `8.2162` | `21.7953` | `9.0664` | `14.3755` | `1.1035` | `2.6527` | `1.7497` | `1.876` | **`0.000`** | `0.252` | `0.215` | `0.119` | `0.014` | `1.28 × 10⁻¹⁸` | `3.11` | `3.9 × 10⁻¹⁶` |
| `46` | `5.93 × 10⁻²⁰` | `8.2235` | `21.8078` | `9.0604` | `14.3718` | `1.1018` | `2.6519` | `1.7477` | `1.876` | **`0.000`** | `0.249` | `0.213` | `0.117` | `0.013` | `4.88 × 10⁻¹⁹` | `1.19` | `3.9 × 10⁻¹⁶` |

#### Refined Continuum-Matched Warped Ladder (`12` subdivisions per shell, BVP `β_UV^(ℤ⁴) = 8.88 → 1.00`)

| `y_IR` | `w^{y_IR}` | `0++ z_IR` | `0++* z_IR` | `2++ z_IR` | `1-- z_IR` | `2++ / 0++` | `0++* / 0++` | `1-- / 0++` | `BFB` | `g_Neu` | `g_Dir(AdS)` | `CG_an` | `g_Dir(RG)` | `g_Rob` | `Δ_{0++} / M_UV` | `m_{0++}` (`GeV` at `M_Pl`) | `maxRes` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `4` | `2.13 × 10⁻²` | `4.7463` | `8.0320` | `5.6048` | `7.8596` | `1.1809` | `1.6923` | `1.6559` | `1.338` | **`0.000`** | `0.798` | `0.721` | `0.438` | `0.046` | `1.01 × 10⁻¹` | `2.46 × 10¹⁷` | `1.7 × 10⁻¹⁶` |
| `8` | `4.53 × 10⁻⁴` | `4.7580` | `8.0468` | `5.4914` | `7.7849` | `1.1541` | `1.6912` | `1.6362` | `1.338` | **`0.000`** | `0.536` | `0.510` | `0.276` | `0.032` | `2.16 × 10⁻³` | `5.25 × 10¹⁵` | `1.3 × 10⁻¹⁶` |
| `12` | `9.64 × 10⁻⁶` | `4.7970` | `8.0796` | `5.4247` | `7.7430` | `1.1309` | `1.6843` | `1.6141` | `1.338` | **`0.000`** | `0.431` | `0.416` | `0.214` | `0.026` | `4.63 × 10⁻⁵` | `1.13 × 10¹⁴` | `2.2 × 10⁻¹⁶` |
| `20` | `4.37 × 10⁻⁹` | `4.8655` | `8.1358` | `5.3479` | `7.6970` | `1.0991` | `1.6721` | `1.5820` | `1.338` | **`0.000`** | `0.329` | `0.322` | `0.158` | `0.020` | `2.13 × 10⁻⁸` | `5.18 × 10¹⁰` | `1.6 × 10⁻¹⁶` |
| `38` | `1.31 × 10⁻¹⁶` | `4.9555` | `8.2123` | `5.2705` | `7.6534` | `1.0636` | `1.6572` | `1.5444` | `1.338` | **`0.000`** | `0.237` | `0.234` | `0.110` | `0.015` | `6.49 × 10⁻¹⁶` | `1.58 × 10³` | `1.9 × 10⁻¹⁶` |
| `45` | `1.55 × 10⁻¹⁹` | `4.9767` | `8.2312` | `5.2541` | `7.6446` | `1.0557` | `1.6539` | `1.5361` | `1.338` | **`0.000`** | `0.217` | `0.215` | `0.101` | `0.014` | `7.73 × 10⁻¹⁹` | `1.88` | `1.8 × 10⁻¹⁶` |
| `46` | `5.93 × 10⁻²⁰` | `4.9793` | `8.2336` | `5.2521` | `7.6435` | `1.0548` | `1.6535` | `1.5350` | `1.338` | **`0.000`** | `0.215` | `0.213` | `0.099` | `0.013` | `2.95 × 10⁻¹⁹` | `0.719` | `1.8 × 10⁻¹⁶` |

Profile sensitivity at `y_IR = 45` comparing the three rescaled boundary-value interpolations against the exact unrescaled pure-`SU(3)` two-loop trajectory (`exponentialScalingLogSlopeError = 9.24 × 10⁻⁴` relative to `−2 ln φ`):

| Profile Regime (`y_IR = 45`, refined) | `β_UV^(ℤ⁴)` | `β_UV^(D₄)` | `γ_eff / γ_RG^true` | `0++ z_IR` | `2++ z_IR` | `2++ / 0++` | `0++* / 0++` | `1-- / 0++` | `Δ_{0++} / M_UV` | `m_{0++}` (`GeV`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Rescaled BVP interpolation | `6.00` | `3.00` | `0.1231` | `5.0281` | `5.2163` | `1.0374` | `1.6464` | `1.5164` | `7.808 × 10⁻¹⁹` | `1.901` |
| Rescaled BVP interpolation | `8.88` | `4.44` | `0.1990` | `4.9767` | `5.2541` | `1.0557` | `1.6539` | `1.5361` | `7.728 × 10⁻¹⁹` | `1.882` |
| Rescaled BVP interpolation | `12.00` | `6.00` | `0.2823` | `4.9313` | `5.2898` | `1.0727` | `1.6611` | `1.5542` | `7.657 × 10⁻¹⁹` | `1.865` |
| **Exact unrescaled pure `SU(3)`** | **`38.38`** | **`19.19`** | **`1.0000`** | **`4.7668`** | **`5.4727`** | **`1.1481`** | **`1.6897`** | **`1.6306`** | **`7.402 × 10⁻¹⁹`** | **`1.803`** |

Four concrete conclusions emerge directly from Part 1:

1. **Exact Neumann negative control versus Dirichlet and Robin gaps:** At every integer depth `y_IR ∈ {4, 8, 12, 20, 38, 45, 46}`, the Neumann-Neumann spin-1 gluon supports an exact massless zero mode (`g_Neu = 0.000`, residual `≤ 4.0 × 10⁻¹⁶`). Under pure-`AdS₅` weight `W(y) = 1`, the Dirichlet IR wall (`g_Dir(AdS) = 0.798 → 0.215`) reproduces the analytic Csaki-Grojean formula `√(2 / (y_IR d_cell))` directly (`0.217` vs `0.215` at `y_IR = 45`, `0.215` vs `0.213` at `y_IR = 46`). Under the decreasing RG profile weight `W(y) = β(y)`, `g_Dir(RG)` (`0.438 → 0.099`) exhibits qualitative `1 / √(y_IR d_cell)` scaling suppressed by the profile weight ratio `β(y)` relative to the pure-`AdS₅` Csaki-Grojean formula, while an IR Robin wall with `κ_IR = Δ_OS(0.50)² = 0.0408` (`g_Rob = 0.046 → 0.013`) likewise lifts the zero mode into a strictly positive spectral gap.
2. **Exponential hierarchy under true unrescaled pure-`SU(3)` running at `y_IR = 45`–`46`:** Because `w⁴⁵ = φ⁻⁹⁰ = 1.55 × 10⁻¹⁹` and `w⁴⁶ = φ⁻⁹² = 5.93 × 10⁻²⁰`, exact unrescaled pure-`SU(3)` two-loop running from `β_UV^(ℤ⁴) = 38.3841` (`β_UV^(D₄) = 19.1920`, `α_s(M_UV) = 0.01244`) down to `β_IR^(ℤ⁴) = 1.0000` (`β_IR^(D₄) = 0.5000`) reaches `Δ_{0++} / M_UV = 7.402 × 10⁻¹⁹` (`1.803 GeV` at `M_Pl,red = 2.435 × 10¹⁸ GeV`, within `4.2%` of quenched lattice QCD `m_{0++} = 1.73 GeV`) at `y_IR = 45` and `2.83 × 10⁻¹⁹` (`0.689 GeV`) at `y_IR = 46`. Fixing `y_IR = 45` while varying the UV anchor across the rescaled BVP interpolations (`β_UV^(ℤ⁴) ∈ [6.0, 12.0]`) changes `0++ z_IR` by `< 5.5%` because the overall hierarchy is fixed geometrically by `w^{y_IR}` once `y_IR` is imposed, whereas unrescaled pure-`SU(3)` running from `β_UV^(ℤ⁴) ∈ {6.00, 8.88, 12.00}` terminates much earlier at `y_SC^true ∈ {5.54, 8.95, 12.70}`.
3. **Glueball-ratio comparison against quenched lattice QCD (`Morningstar-Peardon 1999`):** Pure `AdS₅` Dirichlet gives `m_{0++*} / m_{0++} = j_{2,2} / j_{2,1} = 1.6390` (inside `[1.54, 1.66]`), the `β_UV^(ℤ⁴) = 8.88` BVP interpolation gives `1.6539` (inside `[1.54, 1.66]`), and the exact unrescaled pure-`SU(3)` trajectory gives `1.6897` (within `1.8%` of the upper benchmark edge) while splitting `m_{2++} > m_{0++}` dynamically (`1.1481` unrescaled, `1.0557` at `β_UV^(ℤ⁴) = 8.88`, or `1.338` in the Boschi-Filho-Braga Neumann-`0++` / Dirichlet-`2++` assignment, versus lattice QCD `1.39`–`1.48`). The `1--` odderon ratio lands at `1.6306` (unrescaled refined) and `1.7497` (discrete shell), undershooting lattice QCD (`2.26`), reflecting the steepness of a sharp hard-wall cutoff compared to a soft linear-confinement dilaton wall.
4. **Coarse-shell discretization shift:** At `1` node per hyperbolic shell (`d_cell = 0.9624`), the discrete shell spectrum stiffens (`0++ z_IR = 8.22` vs refined `4.98`, `0++* / 0++ = 2.65` vs `1.65`), showing that reproducing quantitative excited glueball ratios on `{3, 3, 3, 4, 3}` requires either continuum-refined radial interpolation or a softened IR wall potential.

---

## 2. Exact Tomboulis Reflection-Positive Block-Spin Upper and Lower Decimation Bounds

### 2A. Deterministic Peter-Weyl Harmonic Analysis and Exact Orthogonality Verification

For `U(1)`, `SU(2)`, and `SU(3)` we expand the Wilson plaquette Boltzmann weight `F(U) = c₀ [1 + ∑_{r ≠ 0} d_r u_r χ_r(U)]` using deterministic Gauss-Legendre quadrature over the group class angles (`128` nodes on `[0, π]` for `U(1)`, `192` nodes on `[0, π]` for `SU(2)` with Chebyshev `U_{2j}(cos θ)`, and `56 × 56` Weyl-Cartan nodes on `[−π, π]²` for `SU(3)` using the exact zero-division Giambelli-Pieri character recurrence `χ_{p,q} = h_p h̄_q − h_{p−1} h̄_{q−1}`):

| Compact Lie Group | Irrep Truncation | Full Irrep Count | Quadrature Rule | Max Peter-Weyl Orthogonality Error | Analytic Cross-Check |
| :--- | :--- | :---: | :--- | :---: | :---: |
| **`U(1)` (Abelian control)** | `\|n\| ≤ 32` | `65` | `128`-node Gauss-Legendre on `[0, π]` | `1.31 × 10⁻¹⁵` | exact `δ_{nm}` |
| **`SU(2)`** | `j ≤ 24` (`2j ≤ 48`) | `49` | `192`-node Gauss-Legendre on `[0, π]` | `1.67 × 10⁻¹⁵` | `I_{2j+1}(4.5) / I₁(4.5)` err `3.33 × 10⁻¹⁶` |
| **`SU(3)`** | `p + q ≤ 10` | `66` (`36` folded) | `56 × 56` Gauss-Legendre on `[−π, π]²` | `8.67 × 10⁻¹⁴` | exact `66 × 66` Weyl orthogonality |

### 2B. Exact `d = 4` Decimation Flows and the `SU(2)`/`SU(3)` Versus `U(1)` Dichotomy

In `d = 4` with scale factor `b = 2`, a coarse plaquette combines `b² = 4` fine planar plaquettes and absorbs `ζ = b^{d−2} = 4` transverse plaquettes (matching both `ℤ⁴` square subdivision and `D₄` equilateral triangle subdivision into `4` sub-triangles with marginal ratio `ζ / b² = 4 / 4 = 1`). Every bond-moving power `F ↦ F^α` uses cancellation-free `expm1(α log1p(δ))` projection whenever `max|δ| < 0.5`, maintaining 14 to 15 digits of precision down to `u_fund = 10⁻⁴⁰` before switching to exact log-space strong-coupling continuation (`O(u²) < 10⁻⁸⁰`).

Tracking the center-vortex twisted-boundary partition ratio `Z_twist^(k) / Z_untwist^(k) = F^(k)(z) / F^(k)(I)` (`z = −1` for `U(1)` and `SU(2)`, `z = e^{2π i / 3} I` for `SU(3)`), vortex free energy `F_vortex^(k) = −ln(Z_twist^(k) / Z_untwist^(k))`, and area-law decimation string tension `σ_dec(β, k) = −ln(u_fund^(k)) / 4^k` across `k = 30` RG steps in the symmetrized reflection-positive Tomboulis order `B₂ ∘ D₄ ∘ B₂` yields a sharp phase dichotomy:

- **`U(1)` critical Coulomb couplings across all three reflection-positive orders:** `β_c^(Kadanoff) = 0.67722 < β_c^(4D MC) ≈ 1.011 < β_c^(Symmetrized) = 1.34521 < β_c^(Migdal) = 2.68119`. Above `β_c`, `U(1)` flows directly to the massless Coulomb phase (`σ_dec ≤ 2.46 × 10⁻¹⁹`, heavy vortex domain wall `F_vortex = 7.33 → 66.7` scaling linearly with `β` at the Villain Coulomb slope `π² / 2 ≈ 4.935`). For `β ≥ 8.88`, the alternating Fourier character series `1 + 2 ∑ (−1)^n u_n` saturates IEEE-754 double precision (`F_vortex > 36`), so we evaluate `F_vortex = L(0) − L(π)` directly via exact log-space periodic group convolution (`M = 160` angles), which agrees with the non-saturated character series on `β ∈ [2.0, 6.0]` to `≤ 4.23 × 10⁻⁶` and converges between `M = 128` and `M = 160` at `β = 14.0` to `5.11 × 10⁻¹⁵` with zero clamping.
- **`5D` `Q₃⁽¹⁹²⁾` bond-moving control (`ζ₅D = b³ = 8 > b² = 4`):** Raising the dimension from `4` to `5` makes `ζ / b² = 2 > 1` strictly UV-relevant and produces a finite `SU(2)` bulk deconfining transition at `β_c^(5D) ∈ [1.0272, 1.0292]`, directly mirroring the bulk transition seen in five-dimensional Monte Carlo on `Q₃⁽¹⁹²⁾`.
- **`4D` `SU(2)` and `SU(3)` all-`β` confinement:** At marginality `ζ / b² = 1`, non-Abelian group curvature drives `SU(2)` and `SU(3)` strictly to the confining strong-coupling fixed point (`Z_twist / Z_untwist = 1.000000`, `F_vortex → 0` exponentially in area `4^k`, `σ_dec > 0`, reflection-positive character ratios `min u_r ≥ −1.3 × 10⁻¹⁶`) for **every** tested coupling `β ∈ [0.1, 14.0]` (and verified in Kadanoff order at `β = 6.0`: `u₀ = 0.76273 → u₃₂ = 0.00 × 10⁰`).

#### `U(1)` Negative Control (`|n| ≤ 32` character flow + exact `M = 160` log-group Coulomb `F_vortex`, `k = 30` steps, `B₂ ∘ D₄ ∘ B₂`)

| `β` | `u₀` | `u₃₀` | `Z_twist / Z_untwist` | `F_vortex` (exact) | `log₁₀(F_vortex)` | Char Alt-Sum Sat. | `σ_dec` | `f_free` | `k_SC` | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.10` | `0.04994` | `0.00 × 10⁰` | `1.000000` | `0.00 × 10⁰` | `−9.24 × 10¹⁷` | `no` | `1.85 × 10⁰` | `−0.0050` | `0` | **CONFINING** |
| `0.50` | `0.24250` | `0.00 × 10⁰` | `1.000000` | `0.00 × 10⁰` | `−1.74 × 10¹⁷` | `no` | `3.48 × 10⁻¹` | `−0.1185` | `2` | **CONFINING** |
| `0.80` | `0.37108` | `0.00 × 10⁰` | `1.000000` | `0.00 × 10⁰` | `−2.98 × 10¹⁶` | `no` | `5.95 × 10⁻²` | `−0.2873` | `3` | **CONFINING** |
| `1.00` | `0.44639` | `0.00 × 10⁰` | `1.000000` | `0.00 × 10⁰` | `−2.69 × 10¹⁵` | `no` | `5.37 × 10⁻³` | `−0.4295` | `5` | **CONFINING** |
| `1.20` | `0.51278` | `0.00 × 10⁰` | `1.000000` | `0.00 × 10⁰` | `−4.16 × 10¹²` | `no` | `8.31 × 10⁻⁶` | `−0.5861` | `9` | **CONFINING** |
| `2.00` | `0.69777` | `7.53 × 10⁻¹` | `0.000653` | `7.33 × 10⁰` | `0.9` | `no` | `2.46 × 10⁻¹⁹` | `−1.2739` | `none` | **COULOMB** |
| `3.00` | `0.80999` | `8.36 × 10⁻¹` | `4.33 × 10⁻⁶` | `1.23 × 10¹` | `1.1` | `no` | `1.56 × 10⁻¹⁹` | `−2.1888` | `none` | **COULOMB** |
| `4.00` | `0.86352` | `8.76 × 10⁻¹` | `3.04 × 10⁻⁸` | `1.73 × 10¹` | `1.2` | `no` | `1.14 × 10⁻¹⁹` | `−3.1294` | `none` | **COULOMB** |
| `6.00` | `0.91236` | `9.17 × 10⁻¹` | `1.54 × 10⁻¹²` | `2.72 × 10¹` | `1.4` | `no` | `7.49 × 10⁻²⁰` | `−5.0465` | `none` | **COULOMB** |
| `8.88` | `0.94189` | `9.44 × 10⁻¹` | `1.02 × 10⁻¹⁸` | `4.14 × 10¹` | `1.6` | `YES (>36)` | `5.00 × 10⁻²⁰` | `−7.8469` | `none` | **COULOMB** |
| `12.00` | `0.95738` | `9.59 × 10⁻¹` | `2.09 × 10⁻²⁵` | `5.68 × 10¹` | `1.8` | `YES (>36)` | `3.68 × 10⁻²⁰` | `−10.9061` | `none` | **COULOMB** |
| `14.00` | `0.96360` | `9.64 × 10⁻¹` | `1.08 × 10⁻²⁹` | `6.67 × 10¹` | `1.8` | `YES (>36)` | `3.14 × 10⁻²⁰` | `−12.8750` | `none` | **COULOMB** |

#### `SU(2)` and `SU(3)` Four-Dimensional Decimation Flows (`k = 30` steps, `B₂ ∘ D₄ ∘ B₂`)

| `β` | `SU(2) u₀` | `SU(2) Z_tw/Z_un` | `SU(2) log₁₀(F_v)` | `SU(2) σ_dec` | `SU(2) k_SC` | `SU(3) u₀` | `SU(3) Z_tw/Z_un` | `SU(3) log₁₀(F_v)` | `SU(3) σ_dec` | `SU(3) k_SC` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.10` | `0.02499` | `1.000000` | `−1.27 × 10¹⁸` | `2.54 × 10⁰` | `0` | `0.00560` | `1.000000` | `−2.01 × 10¹⁸` | `4.02 × 10⁰` | `0` |
| `0.50` | `0.12372` | `1.000000` | `−4.83 × 10¹⁷` | `9.64 × 10⁻¹` | `1` | `0.02893` | `1.000000` | `−1.18 × 10¹⁸` | `2.35 × 10⁰` | `0` |
| `0.80` | `0.19487` | `1.000000` | `−2.76 × 10¹⁷` | `5.52 × 10⁻¹` | `1` | `0.04738` | `1.000000` | `−9.20 × 10¹⁷` | `1.84 × 10⁰` | `0` |
| `1.00` | `0.24019` | `1.000000` | `−1.90 × 10¹⁷` | `3.79 × 10⁻¹` | `2` | `0.06013` | `1.000000` | `−7.95 × 10¹⁷` | `1.59 × 10⁰` | `1` |
| `1.20` | `0.28348` | `1.000000` | `−1.28 × 10¹⁷` | `2.55 × 10⁻¹` | `2` | `0.07321` | `1.000000` | `−6.93 × 10¹⁷` | `1.38 × 10⁰` | `1` |
| `2.00` | `0.43313` | `1.000000` | `−2.08 × 10¹⁶` | `4.16 × 10⁻²` | `3` | `0.12863` | `1.000000` | `−4.03 × 10¹⁷` | `8.06 × 10⁻¹` | `1` |
| `3.00` | `0.56792` | `1.000000` | `−1.58 × 10¹⁵` | `3.15 × 10⁻³` | `5` | `0.20308` | `1.000000` | `−1.88 × 10¹⁷` | `3.76 × 10⁻¹` | `2` |
| `4.00` | `0.65805` | `1.000000` | `−1.11 × 10¹⁴` | `2.21 × 10⁻⁴` | `7` | `0.27962` | `1.000000` | `−7.26 × 10¹⁶` | `1.45 × 10⁻¹` | `2` |
| `6.00` | `0.76273` | `1.000000` | `−5.09 × 10¹¹` | `1.02 × 10⁻⁶` | `11` | `0.42253` | `1.000000` | `−7.47 × 10¹⁵` | `1.49 × 10⁻²` | `4` |
| `8.88` | `0.83647` | `1.000000` | `−2.02 × 10⁸` | `4.03 × 10⁻¹⁰` | `17` | `0.57540` | `1.000000` | `−2.49 × 10¹⁴` | `4.98 × 10⁻⁴` | `6` |
| `12.00` | `0.87785` | `1.000000` | `−3.97 × 10⁴` | `7.92 × 10⁻¹⁴` | `23` | `0.67767` | `1.000000` | `−6.01 × 10¹²` | `1.20 × 10⁻⁵` | `9` |
| `14.00` | `0.89492` | `1.000000` | `−163.9` | `3.29 × 10⁻¹⁶` | `27` | `0.72171` | `1.000000` | `−5.59 × 10¹¹` | `1.12 × 10⁻⁶` | `11` |

Across weak coupling, the decimation string tension exhibits exponential Migdal-Kadanoff scaling with zero deconfining transition anywhere on `(0, 14]`: `σ_dec^(SU(2))(β) ∝ exp(−2.717 β)` spanning `12.98` decades on `β = 3.0 → 14.0` (`14.10` decades on `β = 2.0 → 14.0`) and `σ_dec^(SU(3))(β) ∝ exp(−1.188 β)` spanning `4.13` decades on `β = 6.0 → 14.0`. Relative to the true four-dimensional pure Yang-Mills one-loop asymptotic-freedom decay slopes `24 π² / (11 N_c²)` (`6 π² / 11 = 5.383` for `SU(2)` and `8 π² / 33 = 2.393` for `SU(3)`), these exponents exhibit the classic `~0.5×` Migdal-Kadanoff one-loop beta-function distortion (`0.505×` for `SU(2)` and `0.496×` for `SU(3)`).

### 2C. Exact Tomboulis `p`-Interpolation Upper-Versus-Lower Bound Spread Across the Crossover

By reflection positivity (the chessboard estimate), moving all `ζ = 4` plaquettes onto the block boundary gives a strict upper bound on `Z` (hence lower bound on free energy per plaquette `f_free^lower(MK) ≤ f_free^exact`), and partitioning the six `4D` orientations into three disjoint two-plane pairs gives an even tighter single-scale lower bound `f_free^lower(3P) = −(1 / 3) ln c₀(3 β) ≤ f_free^exact` paired with the exact Jensen upper bound `f_free^upper(3P) = −(1 / 3) ln c₀(β) ≥ f_free^exact` (tighter than zero bond-moving `p → ∞`, `−(1 / 4) ln c₀(β)`):

| Group | `β` | `f_low (MK)` | `f_low (3P)` | `f_low*` | `f_up (3P)` | `f_up (p → ∞)` | `f_up*` | Exact Spread `Δf` | Relative Spread | `σ_dec` | `Δf / σ_dec` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`SU(2)`** | `2.0` | `−1.1952` | `−1.0060` | `−1.0060` | `−0.1547` | `−0.1160` | `−0.1547` | `0.8512` | `0.8462` | `4.16 × 10⁻²` | `2.05 × 10¹` |
| **`SU(2)`** | `2.5` | `−1.6276` | `−1.3993` | `−1.3993` | `−0.2333` | `−0.1750` | `−0.2333` | `1.1661` | `0.8333` | `1.16 × 10⁻²` | `1.00 × 10²` |
| **`SU(2)`** | `3.0` | `−2.0725` | `−1.8114` | `−1.8114` | `−0.3230` | `−0.2423` | `−0.3230` | `1.4883` | `0.8217` | `3.15 × 10⁻³` | `4.73 × 10²` |
| **`SU(2)`** | `4.0` | `−2.9858` | `−2.6714` | `−2.6714` | `−0.5284` | `−0.3963` | `−0.5284` | `2.1430` | `0.8022` | `2.21 × 10⁻⁴` | `9.68 × 10³` |
| **`SU(2)`** | `5.0` | `−3.9185` | `−3.5621` | `−3.5621` | `−0.7586` | `−0.5689` | `−0.7586` | `2.8035` | `0.7870` | `1.51 × 10⁻⁵` | `1.85 × 10⁵` |
| **`SU(2)`** | `6.0` | `−4.8637` | `−4.4724` | `−4.4724` | `−1.0060` | `−0.7545` | `−1.0060` | `3.4665` | `0.7751` | `1.02 × 10⁻⁶` | **`3.41 × 10⁶`** |
| **`SU(3)`** | `2.0` | `−0.5609` | `−0.4120` | `−0.4120` | `−0.0410` | `−0.0308` | `−0.0410` | `0.3709` | `0.9004` | `8.06 × 10⁻¹` | `4.60 × 10⁻¹` |
| **`SU(3)`** | `2.5` | `−0.8683` | `−0.6460` | `−0.6460` | `−0.0655` | `−0.0491` | `−0.0655` | `0.5805` | `0.8986` | `5.62 × 10⁻¹` | `1.03 × 10⁰` |
| **`SU(3)`** | `3.0` | `−1.2141` | `−0.9195` | `−0.9195` | `−0.0962` | `−0.0721` | `−0.0962` | `0.8233` | `0.8954` | `3.76 × 10⁻¹` | `2.19 × 10⁰` |
| **`SU(3)`** | `4.0` | `−1.9748` | `−1.5524` | `−1.5524` | `−0.1766` | `−0.1325` | `−0.1766` | `1.3757` | `0.8862` | `1.45 × 10⁻¹` | `9.48 × 10⁰` |
| **`SU(3)`** | `5.0` | `−2.7913` | `−2.2632` | `−2.2632` | `−0.2824` | `−0.2118` | `−0.2824` | `1.9808` | `0.8752` | `4.78 × 10⁻²` | `4.14 × 10¹` |
| **`SU(3)`** | `6.0` | `−3.6423` | `−3.0251` | `−3.0251` | `−0.4120` | `−0.3090` | `−0.4120` | `2.6132` | `0.8638` | `1.49 × 10⁻²` | **`1.75 × 10²`** |

Inspecting the explicit `p`-interpolation sweep at crossover `β = 4.0` (`ζ(p) = 1 + 3 / p`, effective dimension `d_eff(p) = 2 + log₂(ζ(p)) < 4`):

| Group (`β = 4.0`) | `p` | `ζ(p)` | `d_eff(p)` | `f_dec(p)` | `f_Jensen,up(p)` | `σ_dec(p)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`SU(2)`** | `1.05` | `3.8571` | `3.9475` | `−2.9578` | `−0.1841` | `1.87 × 10⁻⁶` |
| **`SU(2)`** | `1.25` | `3.4000` | `3.7655` | `−2.8559` | `−0.2171` | `1.73 × 10⁻⁴` |
| **`SU(2)`** | `1.50` | `3.0000` | `3.5850` | `−2.7469` | `−0.2478` | `2.12 × 10⁻³` |
| **`SU(2)`** | `2.00` | `2.5000` | `3.3219` | `−2.5746` | `−0.2889` | `1.48 × 10⁻²` |
| **`SU(2)`** | `4.00` | `1.7500` | `2.8074` | `−2.2006` | `−0.3533` | `9.94 × 10⁻²` |
| **`SU(3)`** | `1.05` | `3.8571` | `3.9475` | `−1.9284` | `+0.3561` | `3.46 × 10⁻³` |
| **`SU(3)`** | `1.25` | `3.4000` | `3.7655` | `−1.7648` | `+0.2704` | `2.30 × 10⁻²` |
| **`SU(3)`** | `1.50` | `3.0000` | `3.5850` | `−1.6011` | `+0.1911` | `6.67 × 10⁻²` |
| **`SU(3)`** | `2.00` | `2.5000` | `3.3219` | `−1.3682` | `+0.0877` | `1.78 × 10⁻¹` |
| **`SU(3)`** | `4.00` | `1.7500` | `2.8074` | `−0.9682` | `−0.0599` | `5.31 × 10⁻¹` |

For `SU(3)` as `p → 1⁺`, the single-step variational trial bound `f_Jensen,up(p) = −(1 / 4) ln c₀(ζ_eff β) + ((ζ_eff − 1) / 4) β ⟨action⟩_{ζ_eff β}` turns positive (`+0.0877` to `+0.3561`), becoming looser than the trivial Haar upper bound `0` because the linear `((ζ_eff − 1) / 4) β ⟨action⟩` penalty overstates the un-moved plaquette contribution in a single-step trial measure, which is why the sharpest rigorous upper bound `f_up*` is attained by `f_up(3P) = −(1 / 3) ln c₀(β)`.

---

## 3. Analytical Boundary Ledger

1. **What is proved in this module (TypeScript + Lean `4.35.0`):**
   - **Linearized 1D warped hard-wall Sturm-Liouville spectral gap:** Given any externally supplied positive radial coupling profile `β(y)` and IR Robin (`κ > 0`) or Dirichlet boundary stiffness, both the exact congruence-rescaled solver and Lean Headline Theorem 1 (`cosh(2 ln φ) = 3 / 2`, `w = (3 − √5) / 2`, Hardy-Poincare trace lower bounds) establish a strictly positive spectral mass gap contrasted against the exact massless Neumann-Neumann constant zero mode (`g_Neu = 0.000`), and under true unrescaled pure-`SU(3)` two-loop running from `β_UV^(ℤ⁴) = 38.3841` (`α_s(M_UV) = 0.01244`) generate `Δ_{0++} / M_UV = 7.402 × 10⁻¹⁹` (`1.803 GeV`) at `y_IR = 45`.
   - **Geometry-separated strong-coupling inequalities and `d = 4` decimation dichotomy:** Single-plaquette Weyl-Cartan quadrature and Lean Headline Theorem 2 certify the `ℤ⁴` 4-plaquette tube gap (`11.2452 > 11` at `β_IR^(ℤ⁴) = 1.0000`) and `D₄` 6-triangle prism tube gap (`21.2569 > 21` and per-triangle `3.5428 > 7 / 2` at `β_IR^(D₄) = 0.5000`), taking `c_OS`, `β_OS`, `β_BE`, and `u` as explicit inputs. Under deterministic `d = 4` reflection-positive decimation, `SU(2)` and `SU(3)` flow into strong-coupling confinement (`Z_twist / Z_untwist = 1.000000`, `σ_dec > 0`, exponential MK scaling with `~0.5×` 1-loop distortion) across every tested `β ∈ [0.1, 14.0]`, sharply separated from `4D` `U(1)` Coulomb deconfinement (`β_c^(Kadanoff) = 0.677 < 1.011 < β_c^(Sym) = 1.345 < β_c^(Migdal) = 2.681`, exact log-group `F_vortex = 7.33 → 66.7`) and `5D` `Q₃⁽¹⁹²⁾` `SU(2)` deconfinement (`β_c^(5D) ≈ 1.028`). Lean Headline Theorem 3 formalizes the pure planar decimation sub-step `D_q` (`u ↦ u^q`, without transverse bond-moving `B_ζ`), the stylized affine weak-coupling 4D-vs-5D map `mkWeakCouplingStep` with exogenous `Δ > 0`, the `p`-interpolation exponent dichotomy, and the super-linear divergence of `spread(β) / (A exp(−c β))` for every `spread(β) ≥ δ β`.
2. **What remains outside this module:**
   - **Interacting 5D-to-4D warped lattice measure and internal Osterwalder-Seiler derivation:** Constructing the coupled interacting 5D-to-4D lattice Yang-Mills measure on `{3, 3, 3, 4, 3}`, deriving the IR Robin/Dirichlet boundary stiffness `κ > 0` dynamically from that interacting measure, and deriving the multi-link `D₄` Osterwalder-Seiler exponential decay rate at `β_IR^(D₄) = 0.5000` internally (where `‖w − 1‖_{L⁸(0.50)} = 0.25155 > 1 / (22 e) = 0.01672` rules out a naive single-step Kotecky-Preiss proof) remain outside this module.
   - **Flat-`ℝ⁴` Clay Millennium continuum obstruction (`a → 0`, `β → ∞`):** For every `p > 1`, Tomboulis's interpolating decimation reduces the effective dimension strictly below four (`d_eff(p) = 2 + log₂(1 + 3 / p) < 4`), making confinement automatic because the gauge coupling becomes super-renormalizable. Taking `p → 1⁺` restores `4D` marginality (`d_eff → 4`), where the rigorous upper-minus-lower free-energy bound spread `Δf(β)` grows as `O(β)` (`0.85` to `3.47` for `SU(2)` and `0.37` to `2.61` for `SU(3)` across `β ∈ [2.0, 6.0]`), while the string tension `σ_dec(β)` decays exponentially (`Δf / σ_dec` reaches `3.41 × 10⁶` for `SU(2)` and `1.75 × 10²` for `SU(3)` already at `β = 6.0`). Closing the flat-`ℝ⁴` continuum mass-gap problem via reflection-positive decimation therefore requires uniform non-perturbative control of the bond-moving remainder as `p → 1⁺` simultaneously with `β → ∞` across `k ~ O(β)` blocking steps so cumulative remainder fluctuations never overwhelm the exponentially small center-vortex signal. That simultaneous continuum large-field control remains open.
