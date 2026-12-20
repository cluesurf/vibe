# Soft-Wall Dilaton Glueballs and Exact D4 Fernandez-Procacci Polymer Bridge

This study constructs a deterministic computational laboratory covering three linked Yang-Mills confinement and cluster-expansion questions:

1. **Quadratic soft-wall dilaton glueball spectrum on `{3, 3, 3, 4, 3}` versus hard-wall negative controls:** Replacing the sharp Dirichlet IR hard wall with a smooth quadratic dilaton `Φ(z) = c z²` restores exact linear radial Regge trajectories `m_n² = 4 c n + const` (`R² = 1.00000000`, `max |Δ² m²| = 3.52 × 10⁻⁴`) in contrast to quadratic hard-wall Kaluza-Klein growth (`m_n² ~ n²`, `max |Δ² m²| = 19.7271`, `R² = 0.975780`). We cross-check every eigenvalue by both uniform-`z` symmetric tridiagonal finite differences (`N_z ∈ {120, 240, 480}`, `O(h²)` Richardson ratios `3.9999` to `4.0067`) and independent nonsingular Langer log-coordinate (`u = ln z`) fourth-order Cooley Numerov shooting (`max Wronskian mismatch = 8.13 × 10⁻¹³`, error vs analytic Laguerre `5.98 × 10⁻¹⁰` to `2.57 × 10⁻⁸`), extend to non-analytic discrete `{3, 3, 3, 4, 3}` shell metric modulations `δV(z) = (ε_cell / z²) cos(2 π ln z / d_cell)`, and honestly disclose `(k_continuous, k_discrete)` across minimal KKSS (`0++`/`2++` degeneracy `1.0000`), BF-bound and dilaton-sign splits (`2++ / 0++ = √2 = 1.4142`), and one-parameter backreaction shifts.
2. **Exact `D₄` plaquette conflict graph and Fernández-Procacci versus Kotecky-Preiss cluster expansion:** Enumerating the `24` minimal `D₄` root vectors directly in integer coordinates determines exact minimal-triangle counts (`8` per edge, `96` per vertex, `32` per site, `3` regular tetrahedra per triangle, `12` per edge), proves exhaustively that Haar-closed plaquette clusters satisfy `N₁ = N₂ = N₃ = 0`, `N₄ = 3`, `N₅ = 0`, and computes the exact pinned independence polynomial `I_{N_edge[p₀]}(μ) = 1 + 22 μ + 138 μ² + 286 μ³` (dual-method verified by both general recursive backtracking and `3`-clique cover enumeration, plus exact `G_vertex(D₄)` and `G_edge(ℤ⁴)` controls). Exact Fernández-Procacci raises the hard-core single-plaquette monomer gas radius on `G_edge(D₄)` from `r_KP = 0.016722` to `r_FP = 0.021146` (`1.2646×`, beating Gruber-Kunz `0.017112` and the `3`-clique upper bound `0.020725`), which serves as a single-plaquette monomer benchmark (`0.03040` for `SU(2)` and `0.04851` for `SU(3)` in `L⁸`). For genuinely unconditional **multi-plaquette Haar-closed (`|γ| ≥ 4`) Yang-Mills cluster expansions** on `D₄`, edge-clique factorized Fernández-Procacci reaches `0.03128` for `SU(2)` (`1.0717×` above plaquette-pinning KP `0.02919` and `1.0036×` above edge-pinning KP `0.03117`) and `0.04989` for `SU(3)` (`1.0706×` above plaquette-pinning KP `0.04660` and `1.0035×` above edge-pinning KP `0.04972`).
3. **Mixed fundamental-adjoint actions and heat-kernel multi-step decimation crossover audit:** Using deterministic Weyl Gauss-Legendre integration (`SU(2)` `192` nodes cross-checked against exact analytic modified Bessel series to `6.46 × 10⁻¹⁶`, `SU(3)` `72 × 72` with `p + q ≤ 14` cross-checked against Bars-Green Toeplitz Bessel determinants to `5.66 × 10⁻¹⁵` and refined `88 × 88` grids to `6.17 × 10⁻¹⁴`), we compare pure Wilson, mild negative-adjoint mixed, and exact heat-kernel (Villain) actions at matched tree-level effective coupling `β_eff = β_F + (2 N² / (N² − 1)) β_A` against paired negative controls (adjoint-dominated `β_A > 0` driving a center-element secondary peak and `u_A > u_F`, physical ferromagnetic `β_eff > 0` negative-`u_A` crossing, and strongly over-negative `β_A`), track direct multi-step `B₂ ∘ D₄ ∘ B₂` decimation (`k = 0, 1, 2, 4` plus full trajectories from `β = 4.0` and `β = 8.0`), cross-check steady-state heat-kernel and post-transient Wilson beta drops against the exact analytical weak-coupling Migdal-Kadanoff drop `Δβ_MK = N² / 8` (`0.500000` for `SU(2)`, `1.125000` for `SU(3)`), and report the exact remaining open rigorous crossover windows `[β_rig, β_Balaban]`.

All solvers, lattice graph enumerators, and quadrature routines live in [code/physics/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab.ts](../code/physics/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab.ts) and execute fail-closed through [test/verify/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab.ts](../test/verify/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab.ts
```

Two independent fresh-process runs produce the exact same deterministic payload SHA-256 digest `31a4b53c0f0ddfe59dd1a8188aa7a735017110d3ab4f8c54546ff41d4f24224c` with `926` passed assertions, `0` failures, `0` non-finite values, `0` stochastic or PRNG calls, `0` strict TypeScript errors, and wall runtime `2.090 s` to `2.119 s` (well inside the `12.0 s` budget).

---

## Executive Verdict

| Experiment | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **1. Quadratic Soft-Wall Dilaton Glueballs on `{3, 3, 3, 4, 3}`** | Uniform-`z` FD (`N_z ∈ {120, 240, 480}`, `maxRes = 1.29 × 10⁻¹²`) achieves exact `O(h²)` Richardson ratios `3.9999` to `4.0067` and agrees with nonsingular Langer `u = ln z` fourth-order Cooley Numerov shooting (`max Wronskian = 8.13 × 10⁻¹³`, error vs Laguerre `5.98 × 10⁻¹⁰` to `2.57 × 10⁻⁸`). Soft-wall `0++` gives exact linear Regge slope `3.99907` (`R² = 1.00000000`, `max |Δ² m²| = 3.52 × 10⁻⁴`) versus the `c = 0` hard-wall control (`max |Δ² m²| = 19.7271`, `R² = 0.975780`, Bessel errors `≤ 7.86 × 10⁻⁶`) and RG hard-wall control (`2++/0++ = 1.1481`, `1--/0++ = 1.6306`). Minimal KKSS (`k_c = 0, k_d = 0`) has exact `0++`/`2++` degeneracy (`1.0000`, `0++*/0++ = 1.2247`). Discrete BF-bound (`k_d = 1`) and dilaton-sign (`k_d = 2`) splits yield `2++/0++ = 1.4142` (inside lattice `[1.39, 1.48]`), `0++*/0++ = 1.4142`, `1+-/0++ = 1.7321` (vs `1.70`), and `1--/0++ = 1.7321` (`Δ = 6`) or `2.0000` (`Δ = 8`). Non-analytic `{3, 3, 3, 4, 3}` modulations (`ε_cell ∈ {0.05, 0.15, 0.30}`) match FD vs Numerov to `8.38 × 10⁻⁶` to `6.47 × 10⁻⁵` while preserving `R² ≥ 0.999988` | **LINEAR REGGE TRAJECTORIES RESTORED WITH HONEST PARAMETER LEDGER.** Quadratic soft-wall confinement fixes hard-wall `m_n² ~ n²` growth cleanly and survives discrete `{3, 3, 3, 4, 3}` metric modulation. Minimal KKSS alone leaves `0++` and `2++` degenerate, while discrete BF-bound or dilaton-sign splits bring `2++/0++` inside lattice QCD and `1+-/0++` within `1.9%`, whereas `Δ = 6` `1--/0++` remains below `2.26` |
| **2. Exact `D₄` Plaquette Conflict Graph and Fernández-Procacci Bounds** | Integer enumeration proves `24` minimal `D₄` vectors, `8` triangles per edge, `96` per vertex, `32` per site, `3` inter-clique tetrahedral `K₃` bridges, `12` tetrahedra per edge, and exhaustive Haar-closed counts `N₁ = N₂ = N₃ = 0, N₄ = 3, N₅ = 0`. Exact `I_{N_edge[p₀]}(μ) = 1 + 22 μ + 138 μ² + 286 μ³` (recursive and clique-cover methods identical, Newton vs golden diff `1.64 × 10⁻¹⁶`) yields `r_KP = 0.016722 < r_GK = 0.017112 (1.0233×) < r_clique = 0.020725 (1.2394×) < r_FP = 0.021146 (1.2646×)`. On `G_vertex(D₄)` (`Δ = 264`), `r_FP / r_KP = 1.2619×`. On `G_edge(ℤ⁴)` (`Δ = 20`), `r_FP / r_KP = 1.2275×`. Unconditional **multi-plaquette Haar-closed (`|γ| ≥ 4`) Yang-Mills thresholds** reach `0.03128` (`SU(2)`, `1.0717×` over plaquette-pinning KP `0.02919` and `1.0036×` over edge-pinning KP `0.03117`) and `0.04989` (`SU(3)`, `1.0706×` over plaquette-pinning KP `0.04660` and `1.0035×` over edge-pinning KP `0.04972`). Hard-core single-plaquette monomer gas benchmarks on `G_edge(D₄)` give `L⁸` `0.02404 → 0.03040` (`1.2644×`, `SU(2)`) and `0.03848 → 0.04851` (`1.2607×`, `SU(3)`), and boundary-exact `L^∞` (`U = I` included) `0.01662 → 0.02098` (`SU(2)`) vs `0.01659 → 0.02094` (`SU(3)`) | **EXACT `1.2646×` MONOMER-GAS RADIUS GAIN AND UNCONDITIONAL MULTI-PLAQUETTE `D₄` YM THRESHOLDS CERTIFIED.** Exact `D₄` edge-clique and tetrahedral bridge geometry strictly improves both hard-core single-plaquette monomer benchmarks and unconditional multi-plaquette Haar-closed Yang-Mills convergence bounds with zero fitted parameters |
| **3. Mixed Fundamental-Adjoint Actions and Decimation Crossover Bridge** | Dual-method quadrature errors sit at `6.46 × 10⁻¹⁶` (`SU(2)` vs analytic Bessel), `5.66 × 10⁻¹⁵` (`SU(3)` vs Bars-Green), and `6.17 × 10⁻¹⁴` (`SU(3)` `72 × 72` vs `88 × 88`). Negative Control A (`β_A > 0`) inflates `W(z) / W(I)` to `0.741` (vs Wilson `2.48 × 10⁻³`) and flips `u_A > u_F`. Physical ferromagnetic Control B1 (`β_F = 0.6, β_A = −0.2, β_eff > 0`) already drives `u_A = −0.00776` (`SU(2)`) and `−0.00178` (`SU(3)`), while over-negative Control B2 (`β_A = −0.6`) drives `u_A = −0.03921` (`SU(2)`) and `−0.00663` (`SU(3)`). Mild `β_A < 0` suppresses `W(z) / W(I)` while keeping `u_F, u_A > 0`, yet every tested point violates all-irrep positivity (`min u_r = −1.50 × 10⁻⁵` and `−1.30 × 10⁻⁶` for `SU(2)`, `−1.61 × 10⁻¹¹` and grid-verified `−6.161 × 10⁻¹⁵` for `SU(3)`). Heat-kernel preserves strict all-irrep positivity and lifts `k = 0` bare coupling to `0.30923` (`SU(2)`) and `0.68088` (`SU(3)`) at the same physical plaquette disorder (`u_F = 0.00782` and `0.00281`). Exact weak-coupling steady-state MK drops `Δβ_MK = N² / 8` (`0.500000` `SU(2)`, `1.125000` `SU(3)`, verified against direct heat-kernel and post-transient Wilson steps at `β = 8.0`) matched to direct `B₂ ∘ D₄ ∘ B₂` trajectories from `β = 8.0` (`15` steps `SU(2)`, `6` steps `SU(3)`) yield `595` (`SU(2)`) and `458` (`SU(3)`) Balaban-floor steps (`SU(3) < SU(2)`), while unconditional rigorous open windows remain `[0.03128, 298.0]` (`SU(2)`, `[0.337, 298.0]` with B17) and `[0.04989, 516.0]` (`SU(3)`, `[0.633, 516.0]` with B17) | **EXACT ACTION DICHOTOMY, STEADY-STATE MK FLOW, AND UNCONDITIONAL CROSSOVER WINDOW QUANTIFIED.** Heat-kernel maximizes all-irrep positive `k = 0` bare-coupling reach at matched tree-level `g₀⁻²`, while the flat-4D `a → 0` continuum crossover gap remains rigorously open |

---

## 1. Experiment 1: Quadratic Soft-Wall Dilaton Glueball Spectrum

### 1A. Schrodinger Formulation and Step Convergence Cross-Check

Transforming the 5D warped dilaton Sturm-Liouville equation with `Φ(z) = c z²` into Schrodinger form (`c = 1` sets dimensionless units `m² / c`) yields:

$$-\psi''(z) + \left( \frac{\nu_J^2 - 1/4}{z^2} + c^2 z^2 + 2 c p_J + \frac{\epsilon_{\mathrm{cell}}}{z^2} \cos\!\left(\frac{2\pi \ln z}{d_{\mathrm{cell}}}\right) \right) \psi(z) = m^2 \psi(z)$$

where `d_cell = arccosh(3 / 2) = 2 ln φ = 0.962423650119` (`φ = 1.618033988750`, `w = φ⁻² = 0.381966011250`, `cosh(d_cell) = 1.500000000000`). At `ε_cell = 0`, the exact analytic Laguerre spectrum is:

$$m_{J,n}^2 = 4 c \left( n + \frac{\nu_J + 1 + p_J}{2} \right), \qquad n = 0, 1, 2, \dots$$

To eliminate `1 / z²` boundary singularities (especially at the Breitenlohner-Freedman bound `ν₀ = 0`), we cross-check uniform-`z` symmetric tridiagonal finite differences (`z ∈ [0, 9.0]`, `N_z ∈ {120, 240, 480}`) against an independent nonsingular Langer log-coordinate transform `u = ln z`, `ψ(z) = e^{u/2} χ(u)`:

$$-\chi''(u) + \left( \nu_J^2 + c^2 e^{4u} + 2 c p_J e^{2u} + \epsilon_{\mathrm{cell}} \cos\!\left(\frac{2\pi u}{d_{\mathrm{cell}}}\right) \right) \chi(u) = m^2 e^{2u} \chi(u)$$

solved by bidirectional fourth-order Cooley Numerov shooting matched at the outermost classical turning point (`q(u_m) = 0`) with exact UV Frobenius regularity `χ(u) ~ e^{ν u}` (`χ'(u_min) = 0` at `ν = 0`). Maximum FD eigenvector residual across all solves is `1.29 × 10⁻¹²` and maximum Numerov Wronskian mismatch is `8.13 × 10⁻¹³`:

| Channel | `n` | Analytic `m² / c` | `FD(120)` | `FD(240)` | `FD(480)` | Richardson Ratio | `FD(480)` Rel Err | Numerov `m² / c` | Numerov Rel Err |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0++` minimal KKSS (`ν = 2, p = +1`) | `0` | `8.0000` | `7.99811` | `7.99953` | `7.99988` | `3.9999` | `1.48 × 10⁻⁵` | `8.00000` | `5.98 × 10⁻¹⁰` |
| `0++` minimal KKSS (`ν = 2, p = +1`) | `1` | `12.0000` | `11.99169` | `11.99792` | `11.99948` | `4.0026` | `4.33 × 10⁻⁵` | `12.00000` | `4.01 × 10⁻⁹` |
| `0++` minimal KKSS (`ν = 2, p = +1`) | `2` | `16.0000` | `15.97963` | `15.99491` | `15.99873` | `4.0052` | `7.95 × 10⁻⁵` | `16.00000` | `1.49 × 10⁻⁸` |
| `0++` neg-dilaton (`ν = 2, p = −1`) | `0` | `4.0000` | `3.99811` | `3.99953` | `3.99988` | `3.9999` | `2.95 × 10⁻⁵` | `4.00000` | `1.20 × 10⁻⁹` |
| `0++` neg-dilaton (`ν = 2, p = −1`) | `1` | `8.0000` | `7.99169` | `7.99792` | `7.99948` | `4.0026` | `6.49 × 10⁻⁵` | `8.00000` | `6.01 × 10⁻⁹` |
| `0++` neg-dilaton (`ν = 2, p = −1`) | `2` | `12.0000` | `11.97963` | `11.99491` | `11.99873` | `4.0052` | `1.06 × 10⁻⁴` | `12.00000` | `1.99 × 10⁻⁸` |
| `1--` odderon (`ν = 4, p = +1`) | `0` | `12.0000` | `11.99840` | `11.99960` | `11.99990` | `4.0022` | `8.35 × 10⁻⁶` | `12.00000` | `1.10 × 10⁻⁹` |
| `1--` odderon (`ν = 4, p = +1`) | `1` | `16.0000` | `15.99240` | `15.99810` | `15.99953` | `4.0043` | `2.96 × 10⁻⁵` | `16.00000` | `7.22 × 10⁻⁹` |
| `1--` odderon (`ν = 4, p = +1`) | `2` | `20.0000` | `19.98077` | `19.99520` | `19.99880` | `4.0067` | `6.00 × 10⁻⁵` | `20.00000` | `2.57 × 10⁻⁸` |

### 1B. Linear Regge Trajectory Versus Hard-Wall `c = 0` Negative Control

Across radial excitations `n = 0..4` (`N_z = 480`), the soft-wall scalar tower produces `m_n² / c = [7.9999, 11.9995, 15.9987, 19.9976, 23.9962]` with constant first differences `Δ(m²) = [3.9996, 3.9992, 3.9989, 3.9985]`, linear Regge slope `3.99907`, `max |Δ² m²| = 3.52 × 10⁻⁴`, and `R² = 1.00000000`.

Setting `c = 0` in the exact same FD solver with hard-wall Dirichlet cutoff `z_IR = 1.0` reproduces exact Bessel zeros (`j_{2,1} = 5.13561` vs `5.13562`, err `2.16 × 10⁻⁶`, `j_{2,2} = 8.41718` vs `8.41724`, err `7.86 × 10⁻⁶`, `j_{4,1} = 7.58832` vs `7.58834`, err `2.39 × 10⁻⁶`) and switches immediately to quadratic KK growth `m_n² = [26.37, 70.85, 135.02, 218.91, 322.53]` with linearly growing gaps `Δ(m²) = [44.47, 64.17, 83.89, 103.62]`, `max |Δ² m²| = 19.7271`, and `R² = 0.975780`. Cross-checking the unrescaled pure-`SU(3)` RG-weighted hard-wall solver from [code/physics/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts](../code/physics/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts) at `y_IR = 45` reproduces `m(2++) / m(0++) = 1.1481`, `m(0++*) / m(0++) = 1.6897`, and `m(1--) / m(0++) = 1.6306`.

### 1C. Soft-Wall Glueball Ratios With Parameter Disclosure

Comparing dimensionless mass ratios against quenched 4D `SU(3)` lattice QCD benchmarks (`Morningstar-Peardon 1999`: `2++ / 0++ ∈ [1.39, 1.48]`, `0++* / 0++ ∈ [1.54, 1.66]`, `1+- / 0++ = 1.70`, `1-- / 0++ = 2.26`). In every row below, the higher-spin channels use `(ν = 2, p = +1)` for `2++`, `(ν = 4, p = +1)` for both `1+-` and `1-- (Δ = 6)` (which therefore share the same Laguerre input under a single uniform quadratic dilaton `p = +1`), and `(ν = 6, p = +1)` for `1-- (Δ = 8)`:

| Soft-Wall Model | `(k_c, k_d)` | `2++ / 0++` | `0++* / 0++` | `1+- / 0++` | `1-- (Δ = 6) / 0++` | `1-- (Δ = 8) / 0++` | Dual-Method Err | `0++`/`2++` Degenerate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Minimal KKSS (`e^{−c z²}`, `Δ = 4` massless scalar and graviton) | `(0, 0)` | `1.0000` | `1.2247` | `1.2247` | `1.2247` | `1.4142` | `4.01 × 10⁻⁹` | **YES** |
| BF-bound scalar split (`ν₀ = 0`, `ν₂ = 2`, uniform `e^{−c z²}`) | `(0, 1)` | `1.4142` | `1.4142` | `1.7321` | `1.7321` | `2.0000` | `1.62 × 10⁻⁹` | no |
| Dilaton-sign split (`p₀ = −1` scalar, `p₂ = +1` KKSS graviton) | `(0, 2)` | `1.4142` | `1.4142` | `1.7321` | `1.7321` | `2.0000` | `6.01 × 10⁻⁹` | no |
| Backreacted curvature shift (`p₀ = −1.070988` fitted to `1.44`) | `(1, 0)` | `1.4400` | `1.4272` | `1.7636` | `1.7636` | `2.0365` | `6.12 × 10⁻⁹` | no |
| Quenched `SU(3)` Lattice QCD (`Morningstar-Peardon 1999`) | reference | `1.39` to `1.48` | `1.54` to `1.66` | `1.70` | `2.26` | `2.26` | `n/a` | no |

This table exposes two clear structural facts:

1. In zero-parameter minimal KKSS (`e^{−c z²}` with `Δ = 4` massless bulk scalar and graviton), `0++` and `2++` share `ν = 2, p = +1` and are strictly degenerate (`2++ / 0++ = 1.0000`), while `0++* / 0++ = √(3 / 2) = 1.2247` undershoots lattice QCD.
2. Splitting the `0++` ground state via either the BF-bound anomalous dimension `ν₀ = 0` (`k_d = 1`, uniform `e^{−c z²}` with zero sign flip) or a negative-dilaton `0++` sign (`k_d = 2`, `p₀ = −1`) places `2++ / 0++ = √2 = 1.4142` inside `[1.39, 1.48]` and `1+- / 0++ = √3 = 1.7321` within `1.9%` of `1.70`. Even with one fitted continuous parameter `p₀ = −1.070988` (`k_c = 1`), however, a single uniform quadratic dilaton `c` leaves `0++* / 0++ = 1.4272` slightly below `[1.54, 1.66]` and leaves a `Δ = 6` `1--` odderon at `1.7636` (reaching `2.0365` only for a higher-dimension `Δ = 8` operator, still below `2.26`).

### 1D. Non-Analytic Discrete Hyperbolic Warped Metric Modulation

Turning on the scale-covariant `{3, 3, 3, 4, 3}` shell modulation `δV(z) = (ε_cell / z²) cos(2 π ln z / d_cell)` around the dilaton-sign baseline (`ν₀ = 2, p₀ = −1` for `0++` and `0++*`, and `ν = 4, p = +1` for `1-- (Δ = 6)`) breaks closed-form Laguerre integrability. Both uniform-`z` FD (`N_z ∈ {120, 240, 480}`) and Langer `u = ln z` fourth-order Numerov shooting agree to `8.38 × 10⁻⁶` to `6.47 × 10⁻⁵` while showing gentle upward drift in `0++* / 0++` (`1.4142 → 1.4198`) and preserving linear Regge trajectories (`R² ≥ 0.999988`):

| `ε_cell` | `0++ FD(120)` | `0++ FD(240)` | `0++ FD(480)` | Rich Ratio | `0++` Numerov | `0++` Rel Err | `0++* FD(480)` | `0++*` Numerov | `0++*` Rel Err | `1-- FD(480)` | `1--` Numerov | `1--` Rel Err | `0++* / 0++` | `1-- / 0++` | Regge `R²` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.05` | `3.99609` | `3.99751` | `3.99786` | `3.9938` | `3.99798` | `2.96 × 10⁻⁵` | `8.00579` | `8.00631` | `6.47 × 10⁻⁵` | `11.99914` | `11.99924` | `8.38 × 10⁻⁶` | `1.4151` | `1.7324` | `1.000000` |
| `0.15` | `3.99196` | `3.99338` | `3.99373` | `3.9823` | `3.99385` | `2.97 × 10⁻⁵` | `8.01834` | `8.01886` | `6.45 × 10⁻⁵` | `11.99756` | `11.99766` | `8.43 × 10⁻⁶` | `1.4170` | `1.7332` | `0.999997` |
| `0.30` | `3.98550` | `3.98692` | `3.98728` | `3.9668` | `3.98740` | `2.99 × 10⁻⁵` | `8.03697` | `8.03749` | `6.41 × 10⁻⁵` | `11.99504` | `11.99514` | `8.51 × 10⁻⁶` | `1.4198` | `1.7344` | `0.999988` |

---

## 2. Experiment 2: Exact `D₄` Plaquette Conflict Graph and Fernández-Procacci Bounds

### 2A. Exact Integer `D₄` Plaquette Combinatorics and Haar-Closed Clusters

Direct integer enumeration of the `24` minimal `D₄` vectors (`|v|² = 2`, permutations of `(±1, ±1, 0, 0)`) and equilateral minimal triangles `{0, u, v}` (`u · v = 1`) proves:

- `8` minimal triangles share any fixed edge, `96` minimal triangles meet at any fixed vertex, and `32` minimal triangles exist per lattice site (`96 / 3`).
- In the link-sharing gauge-theory conflict graph `G_edge(D₄)`, the open neighborhood `N_edge(p₀)` has exact size `Δ_edge = 3 × 7 = 21` (`|N_edge[p₀]| = 22`), partitioned into `3` disjoint `K₇` edge-cliques linked by exactly `3` vertex-disjoint `K₃` bridges corresponding to the `3` regular tetrahedra sharing `p₀` (`12` regular tetrahedra per edge).
- Exhaustive connected search over `D₄` triangles proves that Haar-invariant closed plaquette clusters (every edge covered `≥ 2` times) containing `p₀` satisfy `N₁ = 0`, `N₂ = 0`, `N₃ = 0`, `N₄ = 3` (the `3` regular tetrahedra), and `N₅ = 0`.

### 2B. Fernández-Procacci Versus Gruber-Kunz and Kotecky-Preiss Convergence Radii

Computing the exact closed-neighborhood independence polynomial `I_{N[p₀]}(μ) = μ + I_{N(p₀)}(μ)` by both general recursive backtracking and clique-cover enumeration (`Method 1 == Method 2: true` on every graph), and maximizing `r_FP = sup_{μ > 0} μ / I_{N[p₀]}(μ)` by both safeguarded Newton root-finding (`I(μ) − μ I'(μ) = 0`) and golden-section search (`diff ≤ 1.64 × 10⁻¹⁶`):

| Conflict Graph | `Δ` | `|N[p₀]|` | Exact Closed Polynomial `I_{N[p₀]}(μ)` | Clique-Cover Upper Bound | `r_KP = 1 / (e(Δ + 1))` | `r_GK` (`r_GK / r_KP`) | `r_clique` (`r_cl / r_KP`) | `r_FP` (`r_FP / r_KP`) | Optimal `μ*` |
| :--- | :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **`G_edge(D₄)` (gauge primary)** | `21` | `22` | `1 + 22 μ + 138 μ² + 286 μ³` | `1 + 22 μ + 147 μ² + 343 μ³` | `0.016722` | `0.017112` (`1.0233×`) | `0.020725` (`1.2394×`) | **`0.021146` (`1.2646×`)** | `0.074418` |
| **`G_vertex(D₄)` (vertex sharing)** | `264` | `265` | `1 + 265 μ + 20445 μ² + 462768 μ³` | `1 + 265 μ + 23183 μ² + 677160 μ³` | `0.001388` | `0.001391` (`1.0019×`) | `0.001682` (`1.2115×`) | **`0.001752` (`1.2619×`)** | `0.006182` |
| **`G_edge(ℤ⁴)` (square control)** | `20` | `21` | `1 + 21 μ + 134 μ² + 356 μ³ + 325 μ⁴` | `1 + 21 μ + 150 μ² + 500 μ³ + 625 μ⁴` | `0.017518` | `0.017947` (`1.0245×`) | `0.020658` (`1.1792×`) | **`0.021504` (`1.2275×`)** | `0.072419` |

Paired negative control: replacing `I_{N_edge[p₀]}(μ)` with the conflict-free Gruber-Kunz binomial product `(1 + μ)²²` (dropping all conflicts across all `22` vertices of `N_edge[p₀]`, which bounds the edgeless open-neighborhood star `μ + (1 + μ)²¹` from above) yields `r_edgeless = 0.01711221`, matching exact Gruber-Kunz `21²¹ / 22²² = 0.01711221` with relative error `0.00 × 10⁰`. This isolates the exact `+23.6%` additional radius jump (`0.017112 → 0.021146`) as a direct consequence of the `D₄` clique and tetrahedral bridge geometry.

### 2C. Unconditional Multi-Plaquette Yang-Mills Thresholds Versus Single-Plaquette Monomer Benchmarks

We keep two distinct quantities strictly separated on `4D D₄`:

1. **Unconditional multi-plaquette Haar-closed (`|γ| ≥ 4`) Yang-Mills cluster-expansion thresholds (`YM Multi` columns):** These are the genuinely rigorous `k = 0` Wilson lattice Yang-Mills convergence thresholds on `D₄`, combining exact tetrahedral weight `w_tet = ∑_{r ≠ 0} d_r² u_r⁴` (`N₄ = 3` per plaquette, `12` per edge, `N₅ = 0`) with the exact Lagrange-inversion `14`-ary / `21`-root tree tail `R(z) − ∑_{m=1}^5 r_m z^m` across plaquette-pinning KP, edge-pinning KP (`Ξ_e(a) ≤ (2 / 3) a`), and edge-clique factorized Fernández-Procacci (`Ξ_e(b) ≤ e^{2b/3} − 1`). Edge-clique FP reaches `0.03128` for `SU(2)` (`1.0717×` above plaquette-pinning KP `0.02919`, `1.0036×` above edge-pinning KP `0.03117`) and `0.04989` for `SU(3)` (`1.0706×` above plaquette-pinning KP `0.04660`, `1.0035×` above edge-pinning KP `0.04972`).
2. **Hard-core single-plaquette monomer gas benchmarks on `G_edge(D₄)` (`Monomer` columns):** Translating the single-plaquette combinatorial radius `r_max` directly via `‖W_β − 1‖_{L⁸} ≤ r_max` or boundary-exact `‖W_β − 1‖_{L^∞} ≤ r_max` (explicitly evaluating exact Cartan-torus boundary points `U = I` at `φ₁ = φ₂ = 0` and center `U = z` alongside interior Gauss-Legendre nodes) illustrates the `+26.4%` monomer-gas radius gain on `G_edge(D₄)` rather than a standalone multi-plaquette Yang-Mills threshold. Including `U = I` restores the exact analytical `L^∞` ordering `SU(3) < SU(2)` (`0.01659 < 0.01662` for KP and `0.02094 < 0.02098` for FP, since `W(I)/c₀ − 1 = β + (17/36) β² + O(β³)` for `SU(3)` grows faster than `β + (3/8) β² + O(β³)` for `SU(2)`).

| Group | YM Multi Plq KP | YM Multi Edge KP | **YM Multi Edge FP** | YM FP / Plq KP | YM FP / Edge KP | Monomer `L⁸` KP | Monomer `L⁸` GK | Monomer `L⁸` Clique | Monomer `L⁸` FP | Monomer `L⁸` FP/KP | Monomer `L^∞` KP | Monomer `L^∞` FP |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`SU(2)` on `D₄`** | `0.02919` | `0.03117` | **`0.03128`** | `1.0717×` | `1.0036×` | `0.02404` | `0.02460` | `0.02980` | `0.03040` | `1.2644×` | `0.01662` | `0.02098` |
| **`SU(3)` on `D₄`** | `0.04660` | `0.04972` | **`0.04989`** | `1.0706×` | `1.0035×` | `0.03848` | `0.03937` | `0.04756` | `0.04851` | `1.2607×` | `0.01659` | `0.02094` |

---

## 3. Experiment 3: Mixed Fundamental-Adjoint Actions and Multi-Step Decimation Bridge

### 3A. Dual-Method Weyl Quadrature Verification

Deterministic Gauss-Legendre Weyl integration (`192` nodes for `SU(2)` with `j ≤ 24`, `72 × 72` Weyl-Cartan nodes for `SU(3)` with `p + q ≤ 14`, `120` irreps) is cross-checked against independent analytic and refined methods:

- `SU(2)` mixed `(β_F, β_A)` quadrature versus exact analytic modified Bessel double-sum series: max error `6.46 × 10⁻¹⁶`.
- `SU(3)` Wilson quadrature versus exact Bars-Green `3 × 3` Toeplitz Bessel determinant series: max error `5.66 × 10⁻¹⁵`.
- `SU(3)` mixed `(β_F, β_A)` grid convergence `72 × 72` versus `88 × 88`: max error `6.17 × 10⁻¹⁴`.
- `SU(3)` mild negative-adjoint `β_eff = 4.0` minimum character ratio grid check: `−6.1613 × 10⁻¹⁵` (`72 × 72`) versus `−6.1610 × 10⁻¹⁵` (`88 × 88`, relative difference `3.96 × 10⁻⁵`), proving strict grid-invariant negativity well outside the IEEE-754 float64 zero-rounding floor (`5 × 10⁻¹⁶`, vs worst positive-action rounding `−3.32 × 10⁻¹⁷`).
- Weak-coupling tree-level normalization check `u_F^{HK} / u_F^{Wilson}`: `1.001315` at `β = 24` (`SU(2)`) and `1.008304` at `β = 30` (`SU(3)`).

### 3B. Action Comparison at Matched `β_eff` and Paired Negative Controls

Tree-level continuum matching gives `β_eff = β_F + (8 / 3) β_A` for `SU(2)` and `β_eff = β_F + (9 / 4) β_A` for `SU(3)`. Here `Var(S) = Var((1/N) Re Tr U)` is the single-plaquette fundamental trace variance evaluated under each action's Boltzmann measure, and `All-Irrep Pos` tests `min u_r ≥ −5 × 10⁻¹⁶`:

| Group | Action Family | `β_eff` | `β_F` | `β_A` | `u_F` | `u_A` | `min u_r` | All-Irrep Pos | `‖W − 1‖_{L⁸}` | `w_tet` | `W(z) / W(I)` | `Var(S)` |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SU(2)` | Wilson | `1.500` | `1.500` | `0.000` | `0.34414` | `0.08228` | `−2.97 × 10⁻¹⁷` | YES | `1.37022` | `5.65 × 10⁻²` | `4.98 × 10⁻²` | `0.1933` |
| `SU(2)` | Mild negative-adjoint mixed | `1.500` | `1.907` | `−0.153` | `0.40165` | `0.10273` | `−1.50 × 10⁻⁵` | NO | `1.61792` | `1.05 × 10⁻¹` | `2.21 × 10⁻²` | `0.1657` |
| `SU(2)` | Heat-kernel (Villain) | `1.500` | `1.500` | `0.000` | `0.36788` | `0.06948` | `0.00 × 10⁰` | YES | `1.29825` | `7.35 × 10⁻²` | `1.68 × 10⁻²` | `0.1668` |
| `SU(2)` | Neg Control A (`β_A > 0` adjoint-dom) | `1.500` | `0.075` | `0.534` | `0.02238` | `0.06488` | `−2.37 × 10⁻¹⁷` | YES | `0.42114` | `1.60 × 10⁻⁴` | `8.61 × 10⁻¹` | `0.2982` |
| `SU(2)` | Wilson | `3.000` | `3.000` | `0.000` | `0.56792` | `0.24277` | `−2.62 × 10⁻¹⁷` | YES | `3.43423` | `4.48 × 10⁻¹` | `2.48 × 10⁻³` | `0.1095` |
| `SU(2)` | Mild negative-adjoint mixed | `3.000` | `3.814` | `−0.305` | `0.61459` | `0.28197` | `−1.30 × 10⁻⁶` | NO | `3.88228` | `6.29 × 10⁻¹` | `4.87 × 10⁻⁴` | `0.0838` |
| `SU(2)` | Heat-kernel (Villain) | `3.000` | `3.000` | `0.000` | `0.60653` | `0.26360` | `1.92 × 10⁻¹⁷⁴` | YES | `3.53972` | `5.86 × 10⁻¹` | `2.13 × 10⁻⁵` | `0.0798` |
| `SU(2)` | Neg Control A (`β_A > 0` adjoint-dom) | `3.000` | `0.150` | `1.069` | `0.05303` | `0.14011` | `−2.48 × 10⁻¹⁷` | YES | `1.06363` | `3.50 × 10⁻³` | `7.41 × 10⁻¹` | `0.3523` |
| `SU(2)` | Neg Control B1 (ferromagnetic `β_eff > 0`, `u_A < 0`) | `0.067` | `0.600` | `−0.200` | `0.13853` | `−0.00776` | `−7.76 × 10⁻³` | NO | `0.37872` | `1.47 × 10⁻³` | `3.01 × 10⁻¹` | `0.2250` |
| `SU(2)` | Neg Control B2 (over-negative `β_A`) | `−0.800` | `0.800` | `−0.600` | `0.16115` | `−0.03921` | `−3.92 × 10⁻²` | NO | `0.50803` | `2.72 × 10⁻³` | `2.02 × 10⁻¹` | `0.1946` |
| `SU(3)` | Wilson | `2.000` | `2.000` | `0.000` | `0.12863` | `0.01677` | `−8.02 × 10⁻¹⁹` | YES | `1.72311` | `4.93 × 10⁻³` | `4.98 × 10⁻²` | `0.0720` |
| `SU(3)` | Mild negative-adjoint mixed | `2.000` | `2.254` | `−0.113` | `0.14477` | `0.01933` | `−1.61 × 10⁻¹¹` | NO | `1.96417` | `7.92 × 10⁻³` | `3.40 × 10⁻²` | `0.0723` |
| `SU(3)` | Heat-kernel (Villain) | `2.000` | `2.000` | `0.000` | `0.13534` | `0.01111` | `2.08 × 10⁻⁵²` | YES | `1.38988` | `6.04 × 10⁻³` | `4.19 × 10⁻²` | `0.0670` |
| `SU(3)` | Neg Control A (`β_A > 0` adjoint-dom) | `2.000` | `0.100` | `0.844` | `0.00627` | `0.01476` | `4.34 × 10⁻¹⁷` | YES | `0.42368` | `3.07 × 10⁻⁶` | `8.61 × 10⁻¹` | `0.0632` |
| `SU(3)` | Wilson | `4.000` | `4.000` | `0.000` | `0.27962` | `0.07358` | `4.70 × 10⁻¹⁵` | YES | `7.51699` | `1.13 × 10⁻¹` | `2.48 × 10⁻³` | `0.0761` |
| `SU(3)` | Mild negative-adjoint mixed | `4.000` | `4.507` | `−0.225` | `0.30858` | `0.08584` | `−6.16 × 10⁻¹⁵` | NO | `8.76329` | `1.68 × 10⁻¹` | `1.16 × 10⁻³` | `0.0729` |
| `SU(3)` | Heat-kernel (Villain) | `4.000` | `4.000` | `0.000` | `0.36788` | `0.10540` | `1.44 × 10⁻²⁶` | YES | `9.30384` | `3.41 × 10⁻¹` | `2.95 × 10⁻⁵` | `0.0557` |
| `SU(3)` | Neg Control A (`β_A > 0` adjoint-dom) | `4.000` | `0.200` | `1.689` | `0.01434` | `0.03329` | `6.35 × 10⁻¹⁴` | YES | `1.25255` | `7.94 × 10⁻⁵` | `7.41 × 10⁻¹` | `0.0731` |
| `SU(3)` | Neg Control B1 (ferromagnetic `β_eff > 0`, `u_A < 0`) | `0.150` | `0.600` | `−0.200` | `0.03410` | `−0.00178` | `−1.78 × 10⁻³` | NO | `0.23927` | `2.43 × 10⁻⁵` | `4.07 × 10⁻¹` | `0.0594` |
| `SU(3)` | Neg Control B2 (over-negative `β_A`) | `−0.550` | `0.800` | `−0.600` | `0.04389` | `−0.00663` | `−6.63 × 10⁻³` | NO | `0.29364` | `6.69 × 10⁻⁵` | `3.01 × 10⁻¹` | `0.0580` |

Key structural finding: pure Wilson (`β_A = 0`) and exact heat-kernel (`u_r = e^{−(N / β) C₂(r)}`) are strictly positive across every irreducible representation. Adjoint-dominated positive `β_A > 0` (Negative Control A) amplifies the center-element secondary peak `W(z) / W(I)` by two orders of magnitude (`0.741` vs `2.48 × 10⁻³`) and flips `u_A > u_F`, approaching the bulk critical endpoint. Mild negative `β_A < 0` suppresses `W(z) / W(I)` cleanly below Wilson while keeping `u_F > 0, u_A > 0`, yet alternating Bessel signs at large spin inevitably generate negative high-irrep tails (`All-Irrep Pos: NO` across all four mild points, including grid-verified `−6.161 × 10⁻¹⁵` for `SU(3)` at `β_eff = 4.0`). Physical ferromagnetic Negative Control B1 (`β_F = 0.6, β_A = −0.2, β_eff > 0`) shows that even `u_A < 0` already occurs inside the ferromagnetic `β_eff > 0` region (`u_A = −0.00776` for `SU(2)` and `−0.00178` for `SU(3)`), and overly negative Control B2 drives `u_A` deeply negative.

### 3C. Multi-Step Positive-Character Decimation and Remaining Open Crossover Window

Tracking `k ∈ {0, 1, 2, 4}` steps of symmetrized `d = 4` (`b = 2, ζ = 4`) decimation `B₂ ∘ D₄ ∘ B₂` (with exact group-space first `B₂` avoiding any truncation Gibbs ringing and `10⁻⁷` bisection tolerance matching Table 2C) into both the hard-core single-plaquette monomer benchmarks (`Monomer L⁸ KP/FP`) and the unconditional multi-plaquette Haar-closed Yang-Mills convergence balls (`YM Multi Edge KP/FP`):

| Group | Action Family | `k` | Monomer `L⁸` KP | Monomer `L⁸` FP | YM Multi Edge KP | YM Multi Edge FP | `min u_r` at FP Edge |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `SU(2)` | Wilson | `0` | `0.02404` | `0.03040` | `0.03117` | `0.03128` | `−2.34 × 10⁻¹⁷` |
| `SU(2)` | Wilson | `1` | `0.48640` | `0.51834` | `0.52188` | `0.52239` | `−2.56 × 10⁻¹⁷` |
| `SU(2)` | Wilson | `2` | `1.21572` | `1.24562` | `1.24890` | `1.24936` | `−2.78 × 10⁻¹⁷` |
| `SU(2)` | Wilson | `4` | `2.38991` | `2.41360` | `2.41620` | `2.41658` | `−3.32 × 10⁻¹⁷` |
| `SU(2)` | Mixed negative-adjoint | `0` | `0.02395` | `0.03026` | `0.03102` | `0.03113` | `−2.81 × 10⁻¹³` |
| `SU(2)` | Mixed negative-adjoint | `1` | `0.45252` | `0.48012` | `0.48317` | `0.48360` | `−3.76 × 10⁻⁷` |
| `SU(2)` | Mixed negative-adjoint | `2` | `1.07438` | `1.10223` | `1.10529` | `1.10572` | `−2.52 × 10⁻⁶` |
| `SU(2)` | Mixed negative-adjoint | `4` | `2.21273` | `2.23628` | `2.23887` | `2.23924` | `−3.06 × 10⁻⁷` |
| `SU(2)` | Heat-kernel (Villain) | `0` | `0.29331` | `0.30742` | `0.30900` | `0.30923` | `0.00 × 10⁰` |
| `SU(2)` | Heat-kernel (Villain) | `1` | `0.71517` | `0.73784` | `0.74035` | `0.74071` | `−4.91 × 10⁻¹⁹` |
| `SU(2)` | Heat-kernel (Villain) | `2` | `1.27056` | `1.29588` | `1.29867` | `1.29907` | `−7.62 × 10⁻¹⁸` |
| `SU(2)` | Heat-kernel (Villain) | `4` | `2.38303` | `2.40674` | `2.40935` | `2.40973` | `−3.10 × 10⁻¹⁷` |
| `SU(3)` | Wilson | `0` | `0.03848` | `0.04851` | `0.04972` | `0.04989` | `−5.79 × 10⁻¹⁸` |
| `SU(3)` | Wilson | `1` | `1.35415` | `1.42574` | `1.43357` | `1.43469` | `−8.25 × 10⁻¹⁹` |
| `SU(3)` | Wilson | `2` | `3.21372` | `3.26703` | `3.27281` | `3.27364` | `−2.65 × 10⁻¹⁸` |
| `SU(3)` | Wilson | `4` | `5.77329` | `5.81433` | `5.81882` | `5.81946` | `−2.82 × 10⁻¹⁸` |
| `SU(3)` | Mixed negative-adjoint | `0` | `0.03838` | `0.04835` | `0.04955` | `0.04973` | `−1.13 × 10⁻¹⁷` |
| `SU(3)` | Mixed negative-adjoint | `1` | `1.24935` | `1.31639` | `1.32373` | `1.32478` | `−1.30 × 10⁻¹¹` |
| `SU(3)` | Mixed negative-adjoint | `2` | `3.02313` | `3.07508` | `3.08072` | `3.08153` | `−2.60 × 10⁻¹⁶` |
| `SU(3)` | Mixed negative-adjoint | `4` | `5.56827` | `5.60941` | `5.61391` | `5.61455` | `−3.04 × 10⁻¹⁸` |
| `SU(3)` | Heat-kernel (Villain) | `0` | `0.65173` | `0.67760` | `0.68047` | `0.68088` | `1.56 × 10⁻¹⁵²` |
| `SU(3)` | Heat-kernel (Villain) | `1` | `1.64111` | `1.68311` | `1.68773` | `1.68839` | `−1.32 × 10⁻¹⁹` |
| `SU(3)` | Heat-kernel (Villain) | `2` | `2.94725` | `2.99302` | `2.99802` | `2.99873` | `−2.63 × 10⁻¹⁸` |
| `SU(3)` | Heat-kernel (Villain) | `4` | `5.45574` | `5.49755` | `5.50212` | `5.50277` | `−2.59 × 10⁻¹⁸` |

Notice the transparent normalization comparison at `k = 0`: the heat-kernel multi-plaquette edge-clique FP threshold reaches `β_HK = 0.30923` (`SU(2)`, `9.89×` above Wilson `0.03128`) and `β_HK = 0.68088` (`SU(3)`, `13.65×` above Wilson `0.04989`, exceeding even the certified multi-link Wilson B17 benchmark `0.633`) at matched tree-level weak-coupling `g₀⁻²`, while sitting at virtually the identical physical fundamental character ratio `u_F` (`0.00782` vs `0.00782` for `SU(2)` and `0.00281` vs `0.00278` for `SU(3)`) because `u_F^{HK}(β) = e^{−N C₂(F) / β}` suppresses strong-coupling disorder exponentially in `1 / β`.

To count multi-step `B₂ ∘ D₄ ∘ B₂` trajectories from the Balaban UV floor (`β = 298.0` for `SU(2)`, `β = 516.0` for `SU(3)`) cleanly without conflating the step-1 Wilson-to-heat-kernel quartic transient with the asymptotic flow rate, we separate direct numerical iteration (`β ≤ 8.0`) from the exact analytical weak-coupling steady-state Migdal-Kadanoff drop `Δβ_MK = N² / 8` (`0.500000` for `SU(2)`, `1.125000` for `SU(3)`):

- **Direct numerical steady-state MK drop cross-check at `β = 8.0`:** Running three direct steps of `B₂ ∘ D₄ ∘ B₂` on the heat-kernel fixed trajectory gives mean `Δβ_HK = 0.51377` for `SU(2)` (vs exact asymptotic `0.500000`) and `1.22493` for `SU(3)` (vs exact asymptotic `1.125000`), approaching `N² / 8` from above at finite `β`. Running four direct steps from Wilson `β = 8.0` and averaging post-transient steps `2..4` gives `0.50169` (`SU(2)`) and `1.21510` (`SU(3)`), confirming that the Wilson trajectory locks onto the heat-kernel steady-state slope immediately after step 1.
- **Direct multi-step `B₂ ∘ D₄ ∘ B₂` trajectories (`β ≤ 8.0`, zero asymptotic formula):** From Wilson `β = 4.0`, direct iteration enters the multi-plaquette FP/KP ball in `8` steps (`SU(2)`) and `3` steps (`SU(3)`). From `β = 8.0`, direct iteration enters in `15` steps (`SU(2)`, identical for Wilson and heat-kernel) and `6` steps (`SU(3)` Wilson) or `7` steps (`SU(3)` heat-kernel).
- **Matched Balaban-floor step counts (`β_Balaban → β = 8.0` via exact `Δβ_MK = N² / 8`, then direct `B₂ ∘ D₄ ∘ B₂` from `β = 8.0`):** `SU(2)` at `β = 298.0` takes `580 + 15 = 595` steps (identical for Wilson and heat-kernel handovers), while `SU(3)` at `β = 516.0` takes `452 + 6 = 458` steps with Wilson handover (`452 + 7 = 459` with heat-kernel handover), preserving the true asymptotic-freedom ordering `SU(3) < SU(2)`.

| Gauge Group on `4D` `D₄` | `k = 0` Wilson YM Multi-FP | `k = 0` Heat-Kernel YM Multi-FP | Certified Multi-Link Wilson B17 | Balaban UV Floor (`1%` / `10%`) | Remaining Open Window (Wilson Multi-FP) | Remaining Open Window (With Certified B17) | Direct Steps (`β = 4.0` / `β = 8.0` Wilson) | Matched Balaban Steps (`Δβ_MK = N² / 8` + direct) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`SU(2)`** | `0.03128` (`u_F = 0.00782`) | `0.30923` (`u_F = 0.00782`) | `0.337` | `298.0` / `552.0` | **`[0.03128, 298.0]`** | **`[0.337, 298.0]`** | `8` / `15` (`FP = KP`) | `595` (`FP = KP`, HK handover `595`) |
| **`SU(3)`** | `0.04989` (`u_F = 0.00278`) | `0.68088` (`u_F = 0.00281`) | `0.633` | `516.0` / `926.0` | **`[0.04989, 516.0]`** | **`[0.633, 516.0]`** | `3` / `6` (`FP = KP`) | `458` (`FP = KP`, HK handover `459`) |

---

## 4. Regulator and Parameter-Count Disclosure

| Component | `k_continuous` | `k_discrete` | Independent Observables | Regulators and Tolerances |
| :--- | :---: | :---: | :---: | :--- |
| Experiment 1: Minimal KKSS soft-wall dimensionless ratios | `0` | `0` | `4` | Uniform-`z` FD `z_max = 9.0`, `N_z ∈ {120, 240, 480}`, Sturm tol `10⁻¹⁴`, Langer Cooley Numerov `u ∈ [−7.0, 2.2]`, `N_u = 960`, tol `10⁻¹³` |
| Experiment 1: BF-bound scalar split (`ν₀ = 0, ν₂ = 2`) | `0` | `1` | `4` | Same, with `u ∈ [−12.0, 2.2]`, `N_u = 1400`, exact UV Neumann `χ'(u_min) = 0` |
| Experiment 1: Dilaton-sign split (`p₀ = −1, p₂ = +1`) | `0` | `2` | `4` | Same as minimal KKSS |
| Experiment 1: Backreacted curvature shift (`p₀ = −1.070988`) | `1` | `0` | `4` | Same as minimal KKSS, `p₀` calibrated to `2++ / 0++ = 1.44` |
| Experiment 1: Discrete `{3, 3, 3, 4, 3}` modulation (`ε_cell`) | `1` | `2` | `4` | `ε_cell ∈ {0.05, 0.15, 0.30}`, FD `N_z ∈ {120, 240, 480}` vs Langer Numerov `N_u = 960` |
| Experiment 2: Exact `D₄` and `ℤ⁴` conflict graphs and radii | `0` | `0` | exact combinatorial | Integer `24` minimal `D₄` vectors, exact Lagrange tree tail `R(z) − ∑_{m ≤ 5} r_m z^m`, Newton + golden tol `10⁻¹⁵`, `10⁻⁷` beta bisection, exact `U = I` / `U = z` boundary evaluation |
| Experiment 3: Mixed actions, heat-kernel, and decimation bridge | `1` | `2` | action + window ledger | `SU(2)` `192`-node GL (`j ≤ 24`), `SU(3)` `72 × 72` GL (`p + q ≤ 14`, `120` irreps) cross-checked vs `88 × 88` and exact Bessel / Bars-Green, positivity noise floor `5 × 10⁻¹⁶`, `10⁻⁷` beta bisection |

---

## 5. Does Not Prove

1. **Continuum `a → 0` four-dimensional Yang-Mills mass gap remains open:** Even after combining exact `D₄` Fernández-Procacci cluster bounds, heat-kernel actions, and certified multi-link strong-coupling bounds against 16-to-1 Balaban weak-coupling floors, a wide unconditional intermediate-coupling crossover window remains rigorously open on `4D` `D₄`: `[0.03128, 298.0]` (`[0.337, 298.0]` with certified multi-link B17) for `SU(2)` Wilson and `[0.04989, 516.0]` (`[0.633, 516.0]` with B17) for `SU(3)` Wilson.
2. **Decimation steps `k ≥ 1` do not unconditionally transfer to the un-decimated flat-4D measure:** The `k = 1, 2, 4` positive-character decimation reach numbers (`2.41658` for `SU(2)` and `5.81946` for `SU(3)` at `k = 4`), the direct `β = 8.0` trajectories (`15` steps for `SU(2)` and `6` steps for `SU(3)`), and the matched Balaban-floor step counts (`595` for `SU(2)` and `458` for `SU(3)` via exact `Δβ_MK = N² / 8` to `β = 8.0` plus direct iteration) characterize the symmetrized Tomboulis / Migdal-Kadanoff decimated action. Transferring a mass gap back to the exact un-decimated `4D` lattice measure requires controlling the `O(β)` bond-moving remainder spread uniformly as `β → ∞`, which remains unproved.
3. **Soft-wall dilaton profile is an effective 5D holographic background, not derived dynamically from 4D Yang-Mills:** Experiment 1 solves the linearized 5D Sturm-Liouville operator for externally supplied quadratic dilaton potentials and discrete `{3, 3, 3, 4, 3}` modulations. It does not derive `Φ(z) = c z²`, the `0++`/`2++` splitting parameter, or the `1--` odderon mass dynamically from the interacting lattice Yang-Mills measure.
4. **Negative-adjoint mixed actions break all-irrep character positivity at high spin:** Although mild `β_A < 0` suppresses the center-element peak `W(z) / W(I)` and keeps `u_F, u_A > 0`, every tested mild negative-adjoint point produces negative high-irrep character ratios (`min u_r < 0`, `All-Irrep Pos: NO` across all four rows), and ferromagnetic `β_eff > 0` mixtures already cross `u_A < 0`. Positive-character reflection-positive decimation arguments therefore apply strictly to Wilson (`β_A = 0`) and heat-kernel (`u_r = e^{−(N / β) C₂(r)}`) actions rather than negative-adjoint mixtures.
