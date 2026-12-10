# 4D `D₄` Makeenko-Migdal and Reflection-Positivity SDP Bootstrap

## Overview

This module formulates and certifies the **Lattice Gauge Bootstrap** on the 4D `D₄` root lattice across the intermediate coupling crossover window `β ∈ [0.20, 6.00]`, combining exact `W(F₄)` Wilson-loop orbit reduction, exact `D₄` Schwinger-Dyson (Makeenko-Migdal) loop equations, Osterwalder-Seiler site-hyperplane Reflection-Positivity Hankel matrices `M_RP ⪰ 0`, exact `SU(2)` Mandelstam and single-link heat-bath conditional-expectation inequalities, a pure-Rust primal-dual interior-point SDP solver with arbitrary-precision rational `LDLᵀ` dual certificate extraction, independent `BigInt` rational verification in TypeScript, Lean `4.35.0` formal proofs, and live `L = 4` `D₄` `SU(2)` Monte Carlo cross-checks.

## Part 1: Exact `D₄` Geometry and `W(F₄)` Orbit Compression

Every `D₄` site has `24` nearest-neighbor roots `(±1, ±1, 0, 0)` of squared norm `2` (`12` undirected links per site). For every directed root `r`, exactly `8` roots `s` satisfy `r · s = 1` (so `s - r ∈ D₄`), forming `8` equilateral triangles sharing every link, `96` unoriented triangles incident to every site (`24 × 8 / 2 = 96`), and `32` unique triangular plaquettes per site (`96 / 3 = 32`).

The full `D₄` point symmetry group is the Weyl group `W(F₄)` of order `1,152 = 3 × 384`, generated over the hyperoctahedral group `B₄` (`384`) by the orthogonal Hadamard reflection `2 H₄` (`H₄ᵀ H₄ = I₄`). Enumerating all non-backtracking closed Wilson loops yields:

| Lattice | Perimeter `L` | Raw Rooted NB Loops | Oriented Orbits | Unoriented Orbits | Compression Ratio |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `D₄` | `3` | `192` | `1` | `1` | `192.0×` |
| `D₄` | `4` | `2,256` | `4` | `4` | `564.0×` |
| `D₄` | `5` | `29,760` | `9` | `7` | `4,251.4×` |
| `D₄` | `6` | `534,000` | `140` | `99` | `5,393.9×` |
| `ℤ⁴` | `4` | `48` | `1` | `1` | `48.0×` |
| `ℤ⁴` | `6` | `912` | `3` | `3` | `304.0×` |

The `4` unoriented `L = 4` orbits on `D₄` are completely classified: `w_{4,a}` (3-cube edge bent 4-loop, apex dot `1`, multiplicity `3`), `w_{4,b}` (3-cube face-diagonal bent 4-loop, apex dot `0`, multiplicity `3`), `w_{4,rhomb}` (planar `60°` rhombus, apex dot `-1`, multiplicity `1`), and `w_{4,sq}` (planar `90°` square).

## Part 2: Exact Schwinger-Dyson Equations and Reflection-Positivity Matrices

Under the standard Wilson action `S_W(U) = β ∑_p (1 - (1/N) Re Tr(U_p))` summed over unoriented triangular plaquettes (`32` per site, `8` sharing each link), left-invariant link variation produces exact `D₄` loop equations:

1. **`SU(2)` plaquette (`L = 3`):**
   `(3/4) u_P + (β/8) [ (w_{P²} + 3 w_{6,a} + 3 w_{6,b} + w_{6,rhomb}) - (1 + 3 w_{4,a} + 3 w_{4,b} + w_{4,rhomb}) ] = 0`.
2. **`SU(2)` double-wound plaquette (`L = 6`, using exact Mandelstam `2 W(A) W(B) = W(AB) + W(AB⁻¹)`):**
   `w_{P²} + 1/2 + (β/8) [ (w_{P³} + 7 s_9) - (u_P + 7 s_7) ] = 0`.
3. **`SU(2)` `L = 4` loops (`w_{4,a}, w_{4,b}, w_{4,rhomb}`):**
   Exact symbolic generation yields triangle multiplicities `2, 1, 1` (and `0` for `w_{4,sq}`) on the staple-cancellation side.
4. **`SU(∞)` planar large-`N` (`λ = 4 / β`):**
   `(1/2) u_P + (1/(4λ)) (T_+ - T_-) = 0` and `(1/2) w_{P²} + (1/2) u_P² + (1/(4λ)) [ (w_{P³} + 7 s_9) - (u_P + 7 s_7) ] = 0` (Shor-relaxed via `[[1, u_P], [u_P, q_{PP}]] ⪰ 0`).
5. **`SU(3)` exact Cayley-Hamilton (`Re(W(P)²) = (1/3) Re W(P²) + (2/3) Re W(P)`):**
   Retains the exact non-vanishing imaginary-trace correlation term `-⟨Re(W(P)(W(P_j) - W(P_j)†))⟩`, bounded strictly via the Hermitian moment matrix `[[1, u_P], [u_P, ⟨|W(P)|²⟩]] ⪰ 0` and Cauchy-Schwarz.

Because every `D₄` root satisfies `|r_0| ≤ 1`, no `D₄` triangle crosses the coordinate site-hyperplane `H_0 = {x_0 = 0}`, giving unconditional Osterwalder-Seiler site-hyperplane Reflection Positivity across all `β ∈ ℝ`:
- Matrix-valued RP `M_RP^{(0, (0,1,1,0))} ⪰ 0` (`5×5` block coupling `1, u_P, w_{4,a}, w_{4,b}, w_{4,rhomb}`),
- Matrix-valued RP `M_RP^{(0, (0,2,0,0))} ⪰ 0` (`2×2` block proving `w_{4,sq} ≥ 0` and coupling `w_{4,sq}, w_{4,b}`),
- Scalar Mandelstam RP `M_RP^{scalar} ⪰ 0` (`3×3` block coupling `1, u_P, w_{4,b}, w_{6,b}, w_{4,rhomb}, w_{6,rhomb}`),
- Closed-loop Gram matrices `M_6 ⪰ 0` (`6×6`) and `L = 4` SD Gram blocks (`4×4`), `SU(2)` Chebyshev trigonometric moment and localizing blocks (`3×3` and `2×2`), 3-cube irrep non-negativities, and exact single-link `SU(2)` heat-bath conditional-expectation bounds `u_P ≥ c_HB(β) T_-` and concave tangent upper bounds from `8 u_P = 𝔼[√(k_ℓ²) I_2(β √(k_ℓ²)) / I_1(β √(k_ℓ²))]`.

## Part 3 and Part 4: Certified Crossover Brackets vs Live `L = 4` `D₄` Monte Carlo

Every lower and upper bound in the expanded `D₄` `SU(2)` column is certified by an explicit arbitrary-precision rational dual witness `(ν_ℚ, {L_k, D_k > 0})` verified via exact rational `LDLᵀ` factorization (`Y_k = L_k D_k L_kᵀ`) with exact `|x_i| ≤ 1` box-residual absorption. At `β ≥ 1.50`, the combined lower bound also incorporates the non-circular inductive Gibbs-Bogoliubov convexity bound `(F_var(β) - F_hi(β_0)) / (β - β_0)` built strictly from previously certified SDP upper bounds `u_P^{hi}(t)` for `t < β`.

| `β` | `D₄` `SU(2)` Expanded Rational `[lo, hi]` | `D₄` Combined Certified `[lo, hi]` (Width) | Live `L = 4` MC `⟨P⟩ ± err` | Live `SD(P)` Residual | Matched `ℤ⁴` Width | `D₄` `SU(3)` `[lo, hi]` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.20` | `[+0.03140, +0.13614]` | `[+0.03140, +0.13614]` (`0.1047`) | `+0.05039 ± 0.00032` | `+9.54e-5` | `0.28350` | `[-0.1029, +0.2250]` |
| `0.35` | `[+0.04121, +0.33575]` | `[+0.04121, +0.33575]` (`0.2945`) | `+0.08910 ± 0.00039` | `-8.87e-6` | `0.44912` | `[-0.1813, +0.3822]` |
| `0.50` | `[+0.04485, +0.50604]` | `[+0.04485, +0.50604]` (`0.4612`) | `+0.12999 ± 0.00037` | `+4.07e-5` | `0.56794` | `[-0.2606, +0.5177]` |
| `0.75` | `[+0.04681, +0.65671]` | `[+0.04681, +0.65671]` (`0.6099`) | `+0.20473 ± 0.00050` | `-3.92e-5` | `0.69151` | `[-0.3952, +0.6320]` |
| `1.00` | `[+0.04642, +0.73881]` | `[+0.04642, +0.73881]` (`0.6924`) | `+0.29812 ± 0.00028` | `+2.66e-5` | `0.76274` | `[-0.5000, +0.7042]` |
| `1.50` | `[+0.04439, +0.82384]` | `[+0.06027, +0.82384]` (`0.7636`) | `+0.59715 ± 0.00060` | `+4.84e-4` | `0.83859` | `[-0.5000, +0.7885]` |
| `2.00` | `[+0.04197, +0.86722]` | `[+0.20878, +0.86722]` (`0.6584`) | `+0.71681 ± 0.00028` | `-3.63e-4` | `0.87787` | `[-0.5000, +0.8358]` |
| `3.00` | `[+0.03830, +0.91108]` | `[+0.40392, +0.91108]` (`0.5072`) | `+0.81864 ± 0.00022` | `-6.57e-4` | `0.91791` | `[-0.5000, +0.8867]` |
| `4.00` | `[+0.03534, +0.93322]` | `[+0.51916, +0.93322]` (`0.4141`) | `+0.86617 ± 0.00009` | `-4.02e-4` | `0.93820` | `[-0.5000, +0.9136]` |
| `6.00` | `[+0.03122, +0.95540]` | `[+0.64911, +0.95540]` (`0.3063`) | `+0.91204 ± 0.00010` | `+2.82e-5` | `0.95865` | `[-0.5000, +0.9414]` |

Key empirical and certified findings:
1. Every live `L = 4` `D₄` `SU(2)` Monte Carlo measurement (`10/10` couplings, hot-vs-cold start parity `< 0.0012`) sits strictly inside all three certified brackets (`compact`, `expanded`, and `combined`), and satisfies the exact `D₄` Schwinger-Dyson equation `SD(P)` with residual `≤ 6.6 × 10⁻⁴`.
2. `D₄` strictly outperforms matched-basis hypercubic `ℤ⁴` at every single coupling in `[0.20, 6.00]`, achieving `2.71×` tighter width at `β = 0.20` and `3.13×` tighter width at `β = 6.00`.
3. All `6/6` rational dual `LDLᵀ` certificates at `β ∈ {0.50, 1.00, 2.00}` are independently re-verified bit-for-bit in exact `BigInt` rational arithmetic in TypeScript and synchronized with Lean `4.35.0` (`Vibe.D4LoopBootstrapSDP`).

## Honest Crossover Bottleneck and Tier C Boundary

At the `L ≤ 6` (with `L = 4` Schwinger-Dyson) relaxation order, the certified bracket width peaks at `0.692` (`β = 1.00`) to `0.764` (`β = 1.50`) right at the `D₄` `SU(2)` crossover jump (`⟨P⟩_MC = 0.298 → 0.597`), which is still wider than the `10%` target around the crossover peak. Narrowing the crossover peak below `10%` requires extending the explicit SDP loop hierarchy to `L = 5, 6` Schwinger-Dyson equations coupled to `L ≤ 10` Reflection-Positivity Hankel blocks.

What remains **Tier C open** (and is formalized as a constructive countermodel in Theorem 5 of `Vibe.D4LoopBootstrapSDP`):
- Closing the infinite-perimeter loop hierarchy `L → ∞`,
- Controlling continuum `a → 0+` scaling of loop ratios across all scales,
- Proving a positive continuum Yang-Mills mass gap `Δ > 0`.
