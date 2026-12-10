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

Every lower and upper bound across all solves (`compact`, `expanded`, `rhombus`, `SU(∞)`, `SU(3)`, continuum-matched `ℤ⁴`, and bare `ℤ⁴`) is convergence-asserted (`primal_res < 1e-5`, `dual_res < 1e-5`, `gap < 1e-4`) and certified by an explicit arbitrary-precision rational dual witness `(ν_ℚ, {L_k, D_k > 0})` verified via exact rational `LDLᵀ` factorization (`Y_k = L_k D_k L_kᵀ`) with exact `|x_i| ≤ 1` box-residual absorption. At `β ≥ 1.50` (and for `ℤ⁴` at `β_{Z4} ≥ 2.0`), the combined lower bound also incorporates the non-circular inductive Gibbs-Bogoliubov convexity bound `(F_var(β) - F_hi(β_0)) / (β - β_0)` built strictly from previously certified SDP upper bounds `u_P^{hi}(t)` for `t < β`.

For an apples-to-apples lattice comparison against hypercubic `ℤ⁴`, we match tree-level continuum coupling `β_{Z4} = 2 β_{D4}` (since `β_{D4} = 2 / g₀²` with `32` triangles/site and `β_{Z4} = 4 / g₀²` with `6` squares/site give the identical continuum `∫ F_{μν}^2 d^4 x` prefactor) and equip `ℤ⁴` with the exact same next-order machinery (`14`-variable expanded SDP with `L = 6` Schwinger-Dyson equations `SD(w_{6,bent}), SD(w_{6,rect})`, two `4×4` closed-loop Gram blocks, and `ℤ⁴` Gibbs-Bogoliubov lower bound `F_{Z4}(β) ≥ β r(α)⁴ - (2/3) D_KL(ν_α || μ)`). We also report bare-`β` `ℤ⁴` (`β_{Z4} = β_{D4}`) explicitly labeled as bare.

Live `SU(2)` Monte Carlo runs on the periodic `L = 4` `D₄` torus (`128` even-sum sites, `1,536` links, `4,096` triangular plaquettes, shortest Polyakov loop length `4`) using exact Kennedy-Pendleton heat-bath updates with `150` thermalization sweeps and `300` measurement sweeps from both hot and cold starts (`600` measured sweeps total per `β`, using per-direction `12 × 8 × 8` staple pair-class lookup tables).

| `β_{D4}` | `D₄` `SU(2)` Combined `[lo, hi]` (Width) | `ℤ⁴` Cont. (`2β`) Width | `ℤ⁴` Bare (`β`) Width | Live `L = 4` MC `⟨P⟩ ± err` | `w_{4,a}/w_{4,b}` | Live `SD(P)` Res | `D₄` `SU(3)` `[lo, hi]` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.20` | `[+0.03140, +0.13614]` (`0.1047`) | `0.2432` | `0.0675` | `+0.05039 ± 0.00032` | `1.94` | `+9.54e-5` | `[-0.1030, +0.2250]` |
| `0.35` | `[+0.04121, +0.33575]` (`0.2945`) | `0.4909` | `0.1948` | `+0.08910 ± 0.00039` | `1.87` | `-8.87e-6` | `[-0.1813, +0.3822]` |
| `0.50` | `[+0.04485, +0.50604]` (`0.4612`) | `0.6193` | `0.3377` | `+0.12999 ± 0.00037` | `1.88` | `+4.07e-5` | `[-0.2607, +0.5178]` |
| `0.75` | `[+0.04681, +0.65671]` (`0.6099`) | `0.7286` | `0.5190` | `+0.20473 ± 0.00050` | `1.75` | `-3.92e-5` | `[-0.3952, +0.6320]` |
| `1.00` | `[+0.04642, +0.73881]` (`0.6924`) | `0.7862` | `0.6193` | `+0.29812 ± 0.00028` | `1.54` | `+2.66e-5` | `[-0.5000, +0.7042]` |
| `1.50` | `[+0.06027, +0.82384]` (`0.7636`) | `0.8464` | `0.7286` | `+0.59715 ± 0.00060` | `1.13` | `+4.84e-4` | `[-0.5000, +0.7885]` |
| `2.00` | `[+0.20878, +0.86722]` (`0.6584`) | `0.7245` | `0.7862` | `+0.71681 ± 0.00028` | `1.08` | `-3.63e-4` | `[-0.5000, +0.8358]` |
| `3.00` | `[+0.40392, +0.91108]` (`0.5072`) | `0.5510` | `0.8464` | `+0.81864 ± 0.00022` | `1.04` | `-6.57e-4` | `[-0.5000, +0.8867]` |
| `4.00` | `[+0.51916, +0.93322]` (`0.4141`) | `0.4466` | `0.7197` | `+0.86617 ± 0.00009` | `1.03` | `-4.02e-4` | `[-0.5000, +0.9136]` |
| `6.00` | `[+0.64911, +0.95540]` (`0.3063`) | `0.3273` | `0.5435` | `+0.91204 ± 0.00010` | `1.02` | `+2.82e-5` | `[-0.5000, +0.9414]` |

Key empirical and certified findings:
1. Every live `L = 4` `D₄` `SU(2)` Monte Carlo measurement (`10/10` couplings, hot-vs-cold start parity `< 0.0012`) sits strictly inside all three certified brackets (`compact`, `expanded`, and `combined`), satisfies `SD(P)` with residual `≤ 6.6 × 10⁻⁴`, and reproduces the exact strong-coupling `K₄` double-tiling orbit ratio `w_{4,a} / w_{4,b} = 1.94` at `β = 0.20` (approaching `2:1`).
2. At tree-level continuum-matched coupling (`β_{Z4} = 2 β_{D4}`) with full `L = 6` SD and Gibbs-Bogoliubov parity on both lattices, `D₄` strictly beats `ℤ⁴` across all `10/10` couplings (`2.32×` tighter at `β = 0.20`, `1.34×` tighter at `β = 0.50`, `1.14×` tighter at `β = 1.00`, `1.10×` tighter at `β = 2.00`, and `1.07×` tighter at `β = 6.00`). At bare equal `β`, `ℤ⁴` is narrower only in the strong-coupling regime (`β ≤ 1.50`) where `β_{Z4} = β` sits at twice the bare coupling `g₀²`, while `D₄` becomes strictly tighter for `β ≥ 2.00`.
3. **Formal vs Exact-BigInt Certificate Scope:** Inside the Lean `4.35.0` kernel (`Vibe.D4LoopBootstrapSDP`, Theorem 4), Theorem 3 (`thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`) is instantiated directly on `6` concrete sparse active-block rational `LDLᵀ` dual witnesses (`3` active PSD blocks for lower bounds, `5` active PSD blocks for upper bounds), kernel-proving unconditional two-sided crossover brackets `[+0.04203, +0.50617]` (`β = 1/2`), `[+0.04478, +0.73890]` (`β = 1`), and `[+0.04112, +0.86729]` (`β = 2`) for every feasible `19`-variable `D₄` `SU(2)` expectation vector. All `6/6` full `21`-block certificates (`[+0.04485, +0.50604]`, `[+0.04642, +0.73881]`, `[+0.04197, +0.86722]`) and all `6/6` sparse Lean-kernel certificates are independently re-verified bit-for-bit in Rust and TypeScript exact `BigInt` rational arithmetic.

## Honest Crossover Bottleneck and Tier C Boundary

At the `L ≤ 6` (with `L = 4` Schwinger-Dyson) relaxation order, the certified bracket width peaks at `0.692` (`β = 1.00`) to `0.764` (`β = 1.50`) right at the `D₄` `SU(2)` crossover jump (`⟨P⟩_MC = 0.298 → 0.597`), which is still wider than the `10%` target around the crossover peak. Narrowing the crossover peak below `10%` requires extending the explicit SDP loop hierarchy to `L = 5, 6` Schwinger-Dyson equations coupled to `L ≤ 10` Reflection-Positivity Hankel blocks.

What remains **Tier C open** (and is formalized as a constructive countermodel in Theorem 5 of `Vibe.D4LoopBootstrapSDP`):
- Closing the infinite-perimeter loop hierarchy `L → ∞`,
- Controlling continuum `a → 0+` scaling of loop ratios across all scales,
- Proving a positive continuum Yang-Mills mass gap `Δ > 0`.
