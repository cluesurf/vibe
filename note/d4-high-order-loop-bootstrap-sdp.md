# High-Order 4D `D₄` Makeenko-Migdal and Multi-Plane Reflection-Positivity SDP Bootstrap

**Scope:** Exact `W(F₄)` versus `B₄` non-backtracking closed Wilson-loop orbit enumeration on `D₄` through perimeter `L = 8` (cross-checked against independent 4D dynamic programming through `L = 10`), exact `H₂₃ = {x₂ = x₃}` diagonal link-hyperplane self-reflection proof for all crossing `D₄` equilateral triangles, high-order `L ≤ 8` Makeenko-Migdal Schwinger-Dyson and multi-plane Osterwalder-Seiler Reflection-Positivity SDP bounds across `β ∈ [0.35, 6.00]` for `SU(2)`, `SU(3)`, and `SU(∞)` on `D₄` versus continuum-matched `ℤ⁴`, exact arbitrary-precision rational `LDLᵀ` dual certificates verified in Rust, TypeScript `BigInt`, and the Lean `4.35.0` kernel (`Vibe.D4HighOrderLoopBootstrapSDP`) with constructive non-vacuity proofs for all six kernel SDP systems, finite-loop Creutz ratio and string-tension proxy bracketing, paired negative controls, and live `L = 4` (`256`-site, `8,192`-triangle) and `L = 6` (`1,296`-site, `41,472`-triangle) primitive `D₄` torus `SU(2)` and `SU(3)` Monte Carlo cross-checks.

**Does not prove:** Closure of the infinite-perimeter `L → ∞` loop hierarchy, continuum `a → 0⁺` scaling of finite-loop Creutz ratios, or a positive continuum 4D Yang-Mills mass gap (`Δ > 0`).

**Model and Calibration Disclosure:** `(k_continuous = 0, k_discrete = 0)` fitted parameters, zero unseeded randomness, and zero silent clamp sentinels. Floating-point boundary:
- **Pure SDP dual bounds (`SU(2)` lower/upper and `SU(3)` upper):** zero floating-point trust in the SDP solver itself. All SDP equality coefficients, PSD matrix entries, and dual `LDLᵀ` witnesses are exact rational numbers verified in Rust `BigRational`, TypeScript `BigInt` (`15/15` certificates: `9/9` sparse Lean-kernel + `6/6` full `62`-variable `L ≤ 8`), and the Lean `4.35.0` kernel (`9/9` sparse certificates), given conservatively outward-rounded rational heat-bath envelope constants (`c_hb` rounded down by `−2 × 10⁻⁶`, concave upper tangents rounded up by `+2 × 10⁻⁶`, and quadratic lower envelopes checked on a `4,096`-point `f64` grid with explicit safety margin).
- **Combined Gibbs-Bogoliubov lower bounds (`SU(2)` at `β ≥ 2.00`, `SU(3)` across all `β`, and `ℤ⁴`):** computed in `f64` via inductive convexity integration `(F_var(β) − F_hi(β₀)) / (β − β₀)` with an explicit `−10⁻⁶` safety margin on `F_var(β)` and certified SDP upper bounds `u_P^{hi}` on `F_hi`.

## Part A: Exact `W(F₄)` Orbit Compression Through `L = 8` and `H₂₃` Reflection Positivity

Every site of the 4D `D₄` root lattice has `24` nearest-neighbor roots `(±1, ±1, 0, 0)` of squared norm `2` (`12` undirected links per site, `8` equilateral triangles sharing each link, and `32` unique triangular plaquettes per site). The point symmetry group is the Weyl group `W(F₄)` of order `1,152 = 3 × 384`, three times larger than the hyperoctahedral group `B₄` (`384`) of `ℤ⁴`.

Using stabilizer-pruned canonical enumeration cross-checked against independent exact 4D dynamic programming in both Rust and TypeScript, all non-backtracking closed Wilson loops through perimeter `L = 8` yield:

| Lattice | Perimeter `L` | Raw Rooted NB Loops | Oriented Orbits | Unoriented Orbits | Compression Ratio |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `D₄` | `3` | `192` | `1` | `1` | `192.0×` |
| `D₄` | `4` | `2,256` | `4` | `4` | `564.0×` |
| `D₄` | `5` | `29,760` | `9` | `7` | `4,251.4×` |
| `D₄` | `6` | `534,000` | `140` | `99` | `5,393.9×` |
| `D₄` | `7` | `9,445,632` | `1,404` | `755` | `12,510.8×` |
| `D₄` | `8` | `171,068,016` | `20,777` | `10,887` | `15,713.1×` |
| `ℤ⁴` | `4` | `48` | `1` | `1` | `48.0×` |
| `ℤ⁴` | `6` | `912` | `3` | `3` | `304.0×` |
| `ℤ⁴` | `8` | `28,944` | `28` | `25` | `1,157.8×` |

At perimeter `L = 8`, `W(F₄)` achieves `15,713.1×` orbit compression on `D₄`, which is `13.57×` higher than `B₄` on `ℤ⁴` (`1,157.8×`). Exact 4D dynamic programming also counts raw non-backtracking closed walks at `L = 9` and `L = 10` on `D₄` (`3,183,951,360` and `60,435,920,160`) versus `ℤ⁴` at `L = 10` (`976,800`).

### Unconditional `H₂₃` Diagonal Link-Hyperplane Reflection Positivity

In addition to the coordinate site-hyperplane `H₀ = {x₀ = 0}` (which no `D₄` triangle crosses), reflection `Θ₂₃` across the diagonal hyperplane `H₂₃ = {x₂ = x₃}` (swapping `x₂ ↔ x₃`) is an exact lattice symmetry of `D₄`. Only two opposite roots `±(0, 0, 1, −1)` cross `H₂₃`, forming a vertex-disjoint matching across the hyperplane that admits exact forest gauge-fixing (`U_e = I` on all crossing links). Every equilateral triangle containing a crossing link (`48/48` crossing triangles audited at genuine `D₄` anchor sites in Rust, `16/16` root-pair checks in TypeScript, and universally proved in Lean `4.35.0`) places its third vertex strictly on `H₂₃` (`2 (s₂ − s₃) = r₂ − r₃`), so `Θ₂₃` maps every crossing triangle onto itself with reversed orientation.

Consequently, `H₂₃` Osterwalder-Seiler Reflection Positivity holds unconditionally for all `β ≥ 0` and every `SU(N)`. Immediate rigorous consequences include:
- `w_{4,a} ≥ u_P² ≥ 0` and `w_{4,rhomb} ≥ 0`,
- `R(2, 2) = w_{8,2×2,rhomb} ≥ 0` and `S(2, 2) = w_{8,2×2,sq} ≥ S(1, 2)² ≥ 0`,
- `T_- = 1 + 3 w_{4,a} + 3 w_{4,b} + w_{4,rhomb} ≥ 1 + 7 u_P² ≥ 1`.

### Side-by-Side SDP Constraint Summary

- **`D₄` `SU(2)` High-Order `L ≤ 8` SDP:** `62` variables, `17` Schwinger-Dyson equalities (`SD(P)`, `SD(P²)`, `3` `L = 4` SD, `7` `L = 5` SD, `5` `L = 6` auxiliary SD), and `46` PSD blocks (`H₀` and `H₂₃` multi-plane RP Hankel blocks through half-space length `4`, exact `z²` Mandelstam `L ≤ 8` quadratic heat-bath moment envelopes spanning `24` distinct `W(F₄)` orbits, `SU(2)` Chebyshev `3×3` and `2×2`, `6` 3-cube irreps, linear heat-bath tangents, and `L = 4, 5` closed-loop Gram matrices).
- **`ℤ⁴` `SU(2)` Continuum-Matched `L ≤ 6` Baseline SDP (`β_{Z4} = 2 β_{D4}`):** `14` variables, `4` Schwinger-Dyson equalities (`SD(P)`, `SD(P²)`, `SD(w_{6,bent})`, `SD(w_{6,rect})`), and `20` PSD blocks (`z4_m6`, site-hyperplane `3×3` matrix RP and `2×2` scalar RP, link-hyperplane `u_P ≥ 0`, Chebyshev `3×3` and `2×2`, `6` octahedron irreps, linear heat-bath secant and tangents, and `2` `L = 6` closed-loop Gram matrices). Because the `D₄` relaxation goes one perimeter order deeper (`L ≤ 8` with `L = 5` SD and quadratic heat-bath envelopes) than this `L ≤ 6` `ℤ⁴` baseline, both lattice geometry (`W(F₄)` compression + `H₂₃` RP) and truncation order contribute to the width gap below.
- **`D₄` `SU(3)` High-Order SDP:** `21` variables, `4` `SU(3)` Schwinger-Dyson equalities with exact Cayley-Hamilton (`SD(P)` and `3` `L = 4` SD), `10` PSD blocks (`su3_m5_gram`, `H₀` and `H₂₃` `5×5` RP, `3` `L = 4` Gram blocks, `4` Cauchy-Schwarz imaginary-trace blocks), paired with the verified `27/256` link-disjoint triangle packing Gibbs-Bogoliubov lower bound.
- **`D₄` `SU(∞)` Large-`N` Planar Shor-SDP:** `19` variables using the standard coupling convention `1/λ = β_{D₄}/4` (action `S = (N/λ) ∑_P (1 − (1/N) Re Tr U_P)`, matching `β = 2 N / g₀²` at `N = 2` via `β_{D₄} = 4 / λ`).

## Part B and Part C: High-Order Crossover Bounds, Rational `LDLᵀ` Certificates, and Live `L = 4, 6` Monte Carlo

The sweep covers `10` couplings across the crossover desert `β ∈ [0.35, 6.00]` (where Dobrushin uniqueness ends near `β ≈ 0.35` to `0.64` and Balaban UV bounds do not start until `β > 18,000`). Live Monte Carlo runs on both `L = 4` (`256` sites, `3,072` links, `8,192` triangles) and `L = 6` (`1,296` sites, `15,552` links, `41,472` triangles) primitive `D₄` tori with hot and cold starts using Kennedy-Pendleton heat-bath plus overrelaxation (`SU(2)`) and Cabibbo-Marinari heat-bath plus overrelaxation (`SU(3)`).

| `β_{D₄}` | `L ≤ 4` Width | `L ≤ 6` Baseline `[lo, hi]` (Width) | `L ≤ 8` Combined `[lo, hi]` (Pure / Comb Width) | `L ≤ 8` vs `L ≤ 6` | `ℤ⁴` (`2β`) Comb Width | Live `L = 6` `SU(2)` MC | `D₄` `SU(3)` `[lo, hi]` | Live `L = 6` `SU(3)` MC | `D₄` `SU(∞)` `[lo, hi]` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.35` | `0.5988` | `[0.0413, 0.3358]` (`0.2945`) | `[0.0703, 0.2964]` (`0.2261` / `0.2261`) | `−23.2%` | `0.4911` | `0.08928 ± 0.00022` | `[0.0010, 0.2645]` | `0.02007 ± 0.00009` | `[0.0000, 0.2806]` |
| `0.50` | `0.6930` | `[0.0453, 0.5060]` (`0.4608`) | `[0.0863, 0.4582]` (`0.3719` / `0.3719`) | `−19.3%` | `0.6192` | `0.12959 ± 0.00022` | `[0.0015, 0.3891]` | `0.02907 ± 0.00009` | `[0.0000, 0.4231]` |
| `0.75` | `0.7808` | `[0.0467, 0.6567]` (`0.6100`) | `[0.1021, 0.6237]` (`0.5216` / `0.5216`) | `−14.5%` | `0.7285` | `0.20457 ± 0.00033` | `[0.0023, 0.5531]` | `0.04463 ± 0.00012` | `[0.0000, 0.5795]` |
| `1.00` | `0.8300` | `[0.0465, 0.7388]` (`0.6923`) | `[0.1110, 0.7132]` (`0.6022` / `0.6022`) | `−13.0%` | `0.7865` | `0.29721 ± 0.00033` | `[0.0031, 0.6557]` | `0.06094 ± 0.00012` | `[0.0000, 0.6721]` |
| `1.25` | `0.8612` | `[0.0454, 0.7895]` (`0.7441`) | `[0.1168, 0.7677]` (`0.6509` / `0.6509`) | `−12.5%` | `0.8221` | `0.43759 ± 0.00062` | `[0.0039, 0.7211]` | `0.07831 ± 0.00015` | `[0.0000, 0.7321]` |
| `1.50` | `0.8829` | `[0.0444, 0.8238]` (`0.7794`) | `[0.1207, 0.8050]` (`0.6843` / `0.6843`) | `−12.2%` | `0.8464` | `0.59590 ± 0.00025` | `[0.0048, 0.7671]` | `0.09657 ± 0.00019` | `[0.0000, 0.7737]` |
| `2.00` | `0.9107` | `[0.0421, 0.8672]` (`0.8252`) | `[0.2015, 0.8524]` (`0.7266` / `0.6509`) | `−11.9%` | `0.7245` | `0.71673 ± 0.00012` | `[0.0065, 0.8261]` | `0.13818 ± 0.00017` | `[0.0000, 0.8277]` |
| `3.00` | `0.9395` | `[0.0384, 0.9112]` (`0.8729`) | `[0.3940, 0.9009]` (`0.7697` / `0.5068`) | `−11.8%` | `0.5583` | `0.81848 ± 0.00017` | `[0.0101, 0.8853]` | `0.26266 ± 0.00036` | `[0.0000, 0.8835]` |
| `4.00` | `0.9543` | `[0.0353, 0.9333]` (`0.8980`) | `[0.5137, 0.9254]` (`0.7915` / `0.4117`) | `−11.9%` | `0.4580` | `0.86595 ± 0.00011` | `[0.0140, 0.9136]` | `0.58924 ± 0.00034` | `[0.0000, 0.9120]` |
| `6.00` | `0.9693` | `[0.0312, 0.9554]` (`0.9242`) | `[0.6467, 0.9502]` (`0.8134` / `0.3034`) | `−12.0%` | `0.3362` | `0.91196 ± 0.00005` | `[0.2235, 0.9415]` | `0.74915 ± 0.00010` | `[0.0000, 0.9411]` |

Key verified findings across all `10/10` couplings:
1. **Monotone `L ≤ 4 → L ≤ 6 → L ≤ 8` two-sided tightening:** Every coupling strictly improves both the lower bound and the upper bound over the `L ≤ 6` baseline (`11.8%` to `23.2%` pure-SDP width reduction). Comparing combined-to-combined widths against the `14`-variable `L ≤ 6` `ℤ⁴` baseline at `β_{Z4} = 2 β_{D4}`, `D₄` is strictly tighter across all `10/10` couplings (for transparency at `β = 2.00`, pure `D₄` `L ≤ 8` SDP width is `0.7266` versus combined `ℤ⁴` `0.7245`, while combined `D₄` is `0.6509`).
2. **Non-trivial `D₄` `SU(3)` brackets:** Adding `H₂₃` RP, `L = 4` `SU(3)` Schwinger-Dyson equations with Cauchy-Schwarz imaginary-trace bounds, and the exact `27/256` packing Gibbs-Bogoliubov lower bound lifts `SU(3)` lower bounds from `−0.50` to strictly positive values across all `10/10` couplings while tightening upper bounds (`0.3891` vs `0.5178` at `β = 0.50`, `0.6557` vs `0.7042` at `β = 1.00`).
3. **Live `L = 4` and `L = 6` MC agreement:** All `40/40` live Monte Carlo measurements (`L = 4` and `L = 6`, `SU(2)` and `SU(3)`) sit strictly inside their certified brackets, with maximum hot-vs-cold discrepancy `0.00192` and live `L = 6` Schwinger-Dyson residual `≤ 5.17 × 10⁻⁴` (`SU(2)`) and `≤ 2.49 × 10⁻⁴` (`SU(3)`).
4. **Finite-loop string tension and Creutz brackets:** One-plaquette effective tension `σ_P = −ln ⟨P⟩` is tightly bracketed at every coupling (`[0.7805, 2.4504]` at `β = 0.50`, `[0.3380, 2.1985]` at `β = 1.00`, `[0.1597, 1.6019]` at `β = 2.00`), incremental rhombus tension `χ(1, 1) = −ln(w_{4,rhomb} / u_P)` attains finite two-sided bounds for all `β ≥ 0.50`, and live `L = 6` `SU(2)` MC measures the planar `2 × 2` rhombus Creutz ratio with leave-one-out block-jackknife SE cleanly for `β ≥ 1.25`:
   - `β = 1.25`: `χ_{rhomb}(2, 2) = 1.0116 ± 0.2654`
   - `β = 1.50`: `χ_{rhomb}(2, 2) = 0.2279 ± 0.0144`
   - `β = 2.00`: `χ_{rhomb}(2, 2) = 0.1074 ± 0.0051`
   - `β = 3.00`: `χ_{rhomb}(2, 2) = 0.0518 ± 0.0023`
   - `β = 4.00`: `χ_{rhomb}(2, 2) = 0.0366 ± 0.0013`
   - `β = 6.00`: `χ_{rhomb}(2, 2) = 0.0233 ± 0.0008`
   For strong coupling (`β ≤ 1.00`), `w_{8,2×2,rhomb}` falls into the statistical noise floor (`~10⁻³`, with individual jackknife blocks crossing zero), so `χ_{rhomb}(2, 2)` is signal-to-noise limited there. At `L ≤ 8` SDP order, `w_{6,2×1,rhomb}` still allows negative primal values, so certified two-sided `χ(2, 2)` bounds remain open for higher-order `L ≤ 10` multi-plane RP blocks.

### Paired Negative Controls

At `β ∈ {0.50, 1.00, 2.00}`:
- **Dropping all Reflection-Positivity Hankel blocks** inflates the pure `L ≤ 8` bracket width by `1.21×` (`β = 0.50`), `1.18×` (`β = 1.00`), and `1.17×` (`β = 2.00`), collapsing the lower bound near zero (`0.0115`, `0.0068`, `0.0037`).
- **Flipping the Schwinger-Dyson action sign (`+β/8 → −β/8`)** causes primal infeasibility (`primal_res = 5.38`, `5.12`, `4.02`) and produces brackets (`[0.023, 0.023]`, `[0.044, 0.044]`, `[0.069, 0.069]`) that sharply violate live `L = 6` MC (`0.1296`, `0.2972`, `0.7167`).
- **Live TypeScript `BigInt` dual-certificate mutants (`8/8` killed):** Negating the first `LDLᵀ` pivot on `SU(2)` or `SU(3)`, perturbing `ν₀`, perturbing `L[1][0]`, omitting asymmetric box absorption, feeding an indefinite `2 × 2` matrix, flipping the `SD(P)` sign on live MC, and inverting Creutz loop ordering are all fail-closed rejected.

## Part C: Lean `4.35.0` Formalization (`Vibe.D4HighOrderLoopBootstrapSDP`)

Module `code/proof/Vibe/D4HighOrderLoopBootstrapSDP.lean` compiles cleanly under Lean `4.35.0` (`0` errors, `0` warnings, `0` `sorry`, `0` axioms beyond standard `propext`, `Classical.choice`, `Quot.sound`, `0` `native_decide`, `0` `open Classical`, and `0` findings under `task/check-lean-hygiene.ts --strict-portability --module D4HighOrderLoopBootstrapSDP`) with `3` public headline theorems:
1. `thm_dhbs_wf4_loop_orbit_compression_and_su3_cayley_hamilton`: Proves explicit closed non-backtracking `D₄` Wilson-loop witnesses for `L = 3, 4, 5, 6, 7, 8`, exact `H₂₃` crossing-triangle self-reflection, `|W(F₄)| = 3 |B₄|` together with the rational ratio check on the externally enumerated `L = 8` orbit counts, and the constructive `3 × 3` complex `SU(3)` Newton trace-square, Cayley-Hamilton trace-cube (`Tr(U³) − Tr(U) Tr(U²) + Tr(U†) Tr(U) − 3 = 0`), and real trace-character identities.
2. `thm_dhbs_high_order_rational_ldlt_crossover_certificates`: Proves explicit **constructive non-vacuity** (`∃ x, IsHighOrderD4Su2Feasible ...` with exact outward-rounded positive `z₀ = 40` tangents `(hoA0*M, hoA1*M)` and `∃ y, IsHighOrderD4Su3Feasible ...`) for ALL `6` kernel SDP systems (`SU(2)` and `SU(3)` at `β ∈ {1/2, 1, 2}`), and kernel-verifies `9` concrete sparse rational `LDLᵀ` dual witnesses (`6` for the `24`-variable active `L ≤ 8` `D₄` `SU(2)` system and `3` for the `21`-variable high-order `D₄` `SU(3)` system):
   - `SU(2)` `β = 1/2`: `[853445071891 / 10¹³, 4583814581567 / 10¹³]` (`[0.08534, 0.45838]`), strictly tighter on both sides than `Vibe.D4LoopBootstrapSDP` (`[0.04203, 0.50617]`),
   - `SU(2)` `β = 1`: `[1077941919891 / 10¹³, 3566299498189 / (5 × 10¹²)]` (`[0.10779, 0.71326]`), strictly tighter on both sides than `[0.04478, 0.73890]`,
   - `SU(2)` `β = 2`: `[1249965205459 / 10¹³, 34100060435211 / (4 × 10¹³)]` (`[0.12500, 0.85250]`), strictly tighter on both sides than `[0.04112, 0.86729]`,
   - `SU(3)` upper bounds: `392336423303161 / 1008000000000000` (`0.38922` at `β = 1/2`), `1544098318838147 / 2352000000000000` (`0.65650` at `β = 1`), and `6478783527700093 / 7840000000000000` (`0.82638` at `β = 2`).
3. `thm_dhbs_creutz_ratio_monotonicity_and_continuum_scope_boundary`: Proves exact two-sided monotonicity of the log-Creutz ratio `χ(2, 2)` and 1-plaquette tension `−ln u_P` from positive Wilson-loop intervals, paired with an explicit constructive countermodel showing that finite-perimeter `L ≤ L_max` loop bootstrap brackets do not by themselves imply a positive continuum mass gap `Δ > 0`.

## Verbatim Verification Output

Two consecutive runs of `test/verify/d4-high-order-loop-bootstrap-sdp-lab.ts` produce `0` bytes diff (bit-identical stdout):

```text
=== d4-high-order-loop-bootstrap-sdp-lab verifier (mode=full) ===
[PASS] G01 Lean 4.35.0 module structural and exact-certificate sync guard: 3/3 thm_dhbs_* theorems, header closes line 45, 0 banned tokens, 9/9 exact rational Lean-kernel certs synced
[PASS] G02 Part A W(F4) vs B4 L<=8 orbits, H_23 RP, TS DP, and SU(3) Cayley-Hamilton: D4 L=8 raw=171068016 -> 10887 unoriented (15713.1x vs Z4 L=8 1157.8x), H_23=48/48, packing=27/256, SU(3) CH err<1e-12
[PASS] G03 Part B L<=4 -> L<=6 -> L<=8 tightening, D4 vs Z4, SU(3), and SU(inf): 10/10 betas strict two-sided L<=8 tightening (11.8%-23.2%), D4<Z4 100%, SU(2)@[0.5,1,2]=w(0.3719,0.6022,0.6509)
[PASS] G04 Independent TS BigInt rational LDL^T verification of all dual certificates: 9/9 sparse Lean-kernel + 6/6 full 62-var L<=8 certs (15/15 total) independently verified in TS BigInt LDL^T, min pivot=1.00e-6
[PASS] G05 Creutz ratio monotonicity, parameter disclosure, and continuum scope boundary: (k_continuous=0, k_discrete=0), 9/10 finite chi(1,1) brackets, Creutz monotonicity + continuum countermodel verified
[PASS] G06 Part C live L=4 and L=6 D4 SU(2) and SU(3) Monte Carlo validation: 40/40 live L=4 & L=6 SU(2)+SU(3) MC measurements strictly inside brackets, max hot-cold=0.00192, max SD(P) res SU(2)=5.17e-4 SU(3)=2.49e-4
[PASS] G07 Paired negative controls and live BigInt dual-certificate mutant suite: 3/3 Rust drop-RP (min 1.17x inflation) + 3/3 Rust flip-SD infeasible/MC-violated + 8/8 live TS BigInt mutants killed
[PASS] G08 Public-safety path leak and hygiene scan: 5/5 owned source files clean (0 local paths, 0 internal refs, 0 em-dashes)
Summary: 8/8 gates passed (CLEAN PASS)
```
