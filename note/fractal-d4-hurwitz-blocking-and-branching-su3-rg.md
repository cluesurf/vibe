# Fractal `D₄` Hurwitz Blocking Tower and Non-Perturbative `SU(3)` Hierarchical Renormalization Group on Branching Hyperbolic `{3, 3, 3, 4, 3}`

This study builds and verifies three deterministic algebraic and non-perturbative renormalization-group audits for the self-similar Hurwitz `π = 1 + i` blocking tower on `D₄` and for `SU(3)` lattice gauge theory across flat `4D`, flat `5D`, and exponentially branching `5D` hyperbolic `{3, 3, 3, 4, 3}` gauge trees. All computations use zero external dependencies, zero randomness or pseudorandom number generators, and strict TypeScript.

Every matrix identity, `W(F₄)` conjugation check, `O(a⁴)` spherical 5-design audit, `SU(3)` Jacobi-Trudi character expansion, composite 2D Gauss-Legendre Weyl integral, multi-character hierarchical Migdal-Kadanoff / Tomboulis-Yaffe RG fixed point, and backward UV flow trajectory lives in [code/physics/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts](../code/physics/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts) and is gated fail-closed by [test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts](../test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts):

```sh
node --experimental-strip-types test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts
```

The complete suite runs in `17.12 s` with `0` failures and passes strict `tsc --noEmit --strict --noUncheckedIndexedAccess --allowImportingTsExtensions`.

---

## Executive Verdict

| Investigation | Exact Quantitative Result | Physical Meaning and Honest Boundary |
| :--- | :--- | :--- |
| **Test 1. Infinite Hurwitz `π = 1 + i` `D₄` Fractal Tower** | `M_πᵀ M_π = 2 I₄` (`λ = √2`, `45°` Clifford rotation), `det(M_π) = 4`, `M_π² = 2 R_{90°}`, `π⁻¹ D₄ = D₄* = ℋ` (exact Hurwitz integer dual), `D₄ / π D₄ ≅ ℤ₂ × ℤ₂` represented by a unit regular 3-simplex (`|c_i − c_j|² = 2`), `24 → 24` root bijection, `1,152 / 1,152` `W(F₄)` normalization (outer short-long swap), `O(a⁴)` isotropy error `0.00` across `k ∈ [−4, 4]`, Hausdorff dimension `d_H = 4`, coarse/fine triangle area ratio `2.000000000000` (`6` octahedral 2-step fine paths/edge with exact centroid `U/2`, `0` coplanar interior fine vertices in 1 step, exact `4`-triangle 4D spanning tent, `2.000000000000×` constant-`F` flux, and exact `4`-triangle planar tiling in 2 steps `π² D₄ = 2 D₄`) | **EXACT INFINITE SELF-SIMILARITY WITH HALF-STEP `λ = √2` BLOCKING.** `D₄` supports a strictly self-similar minimal index-`4` (`λ = √2`, `λ² = 2`) blocking tower extending infinitely in both directions (`k → ±∞`) while preserving full `W(F₄)` and `O(a⁴)` rotational isotropy at every scale `k ∈ ℤ`. Because `M_π` rotates by `45°`, 1-step coarse `π D₄` triangles span a 4D octahedral tent rather than a planar fine subdivision, becoming strictly coplanar `4`-to-`1` after `2` steps (`2 D₄`) |
| **Test 2A. 4D Fractal `D₄` (`b = 2, λ = √2`) vs 4D `ℤ⁴` (`b = 4, λ = 2`) `SU(3)` RG** | `66 × 66` Peter-Weyl orthonormality `9.10 × 10⁻¹⁵`, Parseval identity `3.99 × 10⁻¹⁵`, 5-point Richardson weak-coupling asymptotics across all `66` irreps `p + q ≤ 10` (`9.31 × 10⁻¹²` max relative error). In `4D`, `Δβ < 0` strictly for all `β > 0` with zero finite fixed point and zero bulk transition on both lattices. On the multi-step renormalized trajectory at `β₀ = 22`, `Δβ_HK / ln(λ)` matches the exact analytical Migdal-Kadanoff heat-kernel law `−(3/4)(λ² − 1) / ln(λ)`: `−2.119` (exact `−2.164`) on `D₄` (`λ = √2`) vs `−3.345` (exact `−3.246`) on `ℤ⁴` (`λ = 2`) | **ASYMPTOTIC FREEDOM AND SMOOTH CONFINEMENT WITH `1.50×` TIGHTER DISCRETIZATION.** Fractal `D₄`'s minimal `λ = √2` (`b = 2`) blocking eliminates `ℤ⁴`'s `λ = 2` (`b = 4`) jump and cuts finite-step beta-function overshoot by an exact factor of `3 / 2 = 1.5000`. Hierarchical Migdal-Kadanoff still overestimates the exact continuum `SU(3)` 1-loop slope (`−33 / (4π²) = −0.8359` in `β = 6/g²` units) by `2π² / 11 = 1.7945×` as `λ → 1`, `2.589×` at `λ = √2`, and `3.883×` at `λ = 2` |
| **Test 2B. 5D Flat vs Exponentially Branching 5D Hyperbolic `{3, 3, 3, 4, 3}` `SU(3)` RG** | Exact `β_c` drops monotonically across all tested branching factors `B_hyp > 2` (converged to `8.88 × 10⁻¹⁵` across `S = 14/64pt → S = 24/96pt`, functional fixed-point residual `≤ 2.1 × 10⁻¹⁰`). Flat 5D `D₄` (`B_hyp = 2√2 = 2.8284`): `β_c = 4.79760` (`g_{5,c,D4}² = 0.6253`, `y₁ = 1.5476`, `ν = 0.7936`). Hyperbolic `{3, 3, 3, 4, 3}` bulk branching (`B_hyp = 14.7`, `1,617 / 110`): **`β_c = 1.04491`** (`y₁ = 2.1395`, `ν = 0.4557`), giving direct `D₄` **`g_{5,c}² = 3 / β_c = 2.8711`** (`2.06×` above `g₅² = 1.39224`), a **`4.591×` widening** over flat 5D, and MC-anchored **`g_{5,c}² = 0.84 × 4.591 = 3.8568`** (`2.77×` above `1.39224`). As `B_hyp → ∞`, `β_c ~ 18 / B_hyp → 0` and `ν → 1/2` exact mean-field | **HYPERBOLIC BRANCHING STRONGLY WIDENS THE COULOMB PHASE.** Exponential hyperbolic branching pushes `β_c` sharply downward (opposite to flat `D₄` confinement), placing the minimal Pati-Salam unification point `g₅² = 1.39224` (`β_△ = 2.1548`) deep inside the deconfined Coulomb phase under both direct `D₄` matching (`2.06×` margin) and MC-anchored widening (`2.77×` margin) for `B_hyp ≥ 6.32` (direct) or `B_hyp ≥ 4.5` (MC-anchored). The open wall is verifying whether full non-hierarchical branching `{3, 3, 3, 4, 3}` Monte Carlo exhibits a first-order or continuous transition |
| **Test 3. Backward UV Continuum Limit (`k → −∞`, `a_k → 0`)** | Exact backward inversion (`fwdReconMaxErr ≤ 1.19 × 10⁻⁹`) proves a sharp dichotomy: in `4D` fractal `D₄`, `β(a_k)` grows unboundedly as `a_k → 0` (`6.00 → 12.95` over `18` steps, `g² → 0` asymptotic freedom), whereas in `5D` flat (`β_* = 4.6707`) and `5D` hyperbolic (`B_hyp = 14.7`, `β_* = 1.0449`), **both** the Coulomb side (`β₀ = 2.1548`) and the confining side (`β₀ = 0.80`) converge exponentially into the non-trivial UV fixed point `β_*` (`|β_k − β_*| ~ y₁^{−|k|} → 0`) | **EXACT HIERARCHICAL 5D ASYMPTOTIC SAFETY WITH NON-HIERARCHICAL CAVEATS.** Within the exact hierarchical gauge model, `5D` flat and branching hyperbolic `SU(3)` possess an exact non-trivial UV fixed point `F_*(U)` all the way back to `a_k → 0` (the hierarchical lattice counterpart of Gies 2003 / Morris 2005). However, full non-hierarchical `5D` Wilson lattice Monte Carlo on flat `D₄` and `ℤ⁴` shows a strongly first-order bulk transition rather than a second-order UV fixed point, so genuine continuum 5D asymptotic safety remains open outside the hierarchical approximation |

---

## 1. Exact Infinite Hurwitz `π = 1 + i` `D₄` Fractal Blocking Tower

### Matrix Algebra and Exact Sublattice Duality

Identifying `ℝ⁴` with quaternions `q = x₀ + x₁ i + x₂ j + x₃ k`, left multiplication by the Hurwitz prime `π = 1 + i = (1, 1, 0, 0)` acts linearly via

$$M_\pi = \begin{pmatrix} 1 & -1 & 0 & 0 \\ 1 & 1 & 0 & 0 \\ 0 & 0 & 1 & -1 \\ 0 & 0 & 1 & 1 \end{pmatrix}$$

Direct exact verification confirms every invariant of the infinite bidirectional tower `⋯ ⊃ π⁻² D₄ ⊃ π⁻¹ D₄ ⊃ D₄ ⊃ π D₄ ⊃ π² D₄ ⊃ ⋯`:

1. **Exact similarity and Clifford rotation:** `M_πᵀ M_π = 2 I₄` (`max error = 0`), `det(M_π) = 4`, and `R_π = M_π / √2 ∈ SO(4)` is a simultaneous `45°` left-isoclinic Clifford rotation in the `(0, 1)` and `(2, 3)` planes with exact scaling factor `λ = √2 = 1.414213562373`.
2. **Exact two-step doubling:** `M_π² = 2 R_{90°}` (`max error = 0`) where `R_{90°} ∈ W(D₄)^+ ⊂ W(F₄)` preserves `D₄`, proving `π² D₄ = 2 D₄` (exact index `16 = 2⁴` every `2` fractal steps).
3. **Exact integral endomorphism and Hurwitz duality:** In the integral `D₄` column basis `B = [(1,1,0,0), (1,−1,0,0), (0,1,1,0), (0,0,1,1)]`, the matrix `B⁻¹ M_π B` has exact integer entries and determinant `4`. Checking all `3,281` `D₄` sites in `[−4, 4]⁴` verifies `M_π v ∈ D₄`, `M_π² v ∈ 2 D₄`, and `M_π⁻¹ v ∈ D₄* = ℋ` (the Hurwitz integer lattice `ℤ⁴ ∪ (ℤ⁴ + (½, ½, ½, ½))`), and conversely every Hurwitz integer in `[−2, 2]⁴` maps under `M_π` into `D₄`, establishing the exact identity `π⁻¹ D₄ = D₄* = ℋ`.
4. **Exact Klein four-group `ℤ₂ × ℤ₂` regular-simplex quotient:** Because `2 D₄ = π² D₄ ⊂ π D₄`, every element of `D₄ / π D₄` has order dividing `2`. The explicit parity homomorphism `χ(w) = ((w₀ + w₁) mod 2, (w₁ + w₃) mod 2) : D₄ ↠ ℤ₂ × ℤ₂` has exact kernel `π D₄`. Its `4` minimal coset representatives

$$c_0 = (0, 0, 0, 0), \qquad c_1 = (1, 1, 0, 0), \qquad c_2 = (1, 0, 1, 0), \qquad c_3 = (0, 1, 1, 0)$$

satisfy `|c_i − c_j|² = 2` for all `6` pairs (`[2, 2, 2, 2, 2, 2]`), forming a unit regular 3-simplex in `D₄`.
5. **Exact `W(F₄)` invariance and all-scale `O(a⁴)` rotational isotropy:** `M_π` maps the `24` minimal `D₄` roots (`|v|² = 2`, short `F₄` roots) bijectively onto the `24` second-shell `D₄` vectors (`|v|² = 4`, `8` coordinate `±2 e_i` plus `16` diagonal `(±1, ±1, ±1, ±1)`, long `F₄` roots). Generating all `1,152` elements of `W(F₄)` in exact doubled-integer arithmetic confirms `M_π g M_π⁻¹ ∈ W(F₄)` for all `1,152 / 1,152` elements, and confirms that conjugation by `M_π` swaps the `12` short reflections and `12` long reflections bijectively (realizing the outer diagram automorphism of `F₄`). Evaluating the fourth-order moment tensor `T_{ijkl}^{(k)} = ∑_{v ∈ M_π^k(Φ₂₄)} v_i v_j v_k v_l` across all `9` scales `k ∈ {−4, −3, −2, −1, 0, 1, 2, 3, 4}` yields maximum relative isotropy error `0.00e+0` at every scale.
6. **Exact Hausdorff dimension:** `d_H = ln(4) / ln(√2) = 4.00000000000000`.

### Exact Equilateral-Triangle Plaquette Subdivision Law

Checking all `96` fine `D₄` equilateral triangles incident to the origin (`32` unique triangles per site) reveals a sharp geometric distinction between `1` fractal step (`λ = √2`) and `2` fractal steps (`λ² = 2`):

- **Exact `1`-step area scaling (`D₄ → π D₄`):** Every coarse triangle `(0, M_π u, M_π w)` has Euclidean area exactly `2.000000000000 × A_△(fine)` (`max error = 0.00e+0`, exact `λ² = 2`).
- **Exact `45°` non-coplanarity and `6`-path octahedral edge blocking:** Because `M_π` rotates by `45°`, a coarse triangle `(0, U, W)` (such as `U = (0, 2, 0, 0)`, `W = (1, 1, 1, 1)`) contains **`0` fine `D₄` vertices** strictly inside or on the edges of its 2D plane `span(U, W)`. Instead, every coarse edge `0 → V` (`|V|² = 4`) decomposes into **`6` symmetric `90°`-bent 2-step fine `D₄` paths** forming an octahedron whose midpoint centroid equals `V / 2` identically (`max error = 0.00e+0` across all `24` second-shell vectors). Every coarse triangle `(0, U, W)` shares **`3` common fine `D₄` apex vertices** `(q₁, q₂, q₃)` whose `4` fine equilateral triangles `(0, q₁, q₃)`, `(U, q₂, q₁)`, `(W, q₃, q₂)`, and `(q₁, q₂, q₃)` cancel all internal edges identically to span the 6-link coarse boundary `0 → q₁ → U → q₂ → W → q₃ → 0`. Averaging the Abelian flux over all `6³ = 216` symmetrized octahedral 6-path coarse boundaries matches the exact coarse bivector `(1/2) U ∧ W` to `5.55 × 10⁻¹⁶` with exact flux ratio `2.000000000000`.
- **Exact `2`-step planar `4`-triangle subdivision (`D₄ → π² D₄ = 2 D₄`):** After `2` fractal steps, every coarse `2 D₄` triangle `(0, 2u, 2w)` is tiled strictly coplanarly by **`4` congruent fine `D₄` triangles** `(0, u, w)`, `(u, 2u, u + w)`, `(w, u + w, 2w)`, and `(u, u + w, w)` with exact area ratio `4`.
- **Exact `4D` conformal action preservation:** Because site density drops by `4` while squared triangle area rises by `λ⁴ = 4`, the `4D` Yang-Mills action weight `N_△(fine) A_△(fine)² / (N_△(coarse) A_△(coarse)²) = 4 · 1² / (1 · 2²) = 1` is preserved identically at every single `π = 1 + i` blocking step, placing `4D` fractal `D₄` at exact marginal Migdal-Kadanoff parameters `(b_area, b_bond) = (λ², λ^{d−2}) = (2, 2)`.

---

## 2. Exact `SU(3)` Character Engine and 2D Gauss-Legendre Weyl Integration

To eliminate `0 / 0` Weyl-denominator cancellation near the Weyl chamber walls `θ_i = θ_j`, we evaluate every `SU(3)` character `χ_{p,q}(θ₁, θ₂)` via the exact Jacobi-Trudi identity

$$\chi_{p,q}(z_1, z_2, z_3) = h_{p+q} h_q - h_{p+q+1} h_{q-1}, \qquad h_k = e_1 h_{k-1} - e_1^* h_{k-2} + h_{k-3}, \qquad e_1 = z_1 + z_2 + z_3$$

with `z₃ = (z₁ z₂)⁻¹`, `d_{p,q} = ½ (p + 1)(q + 1)(p + q + 2)`, `C_2(p, q) = (p² + q² + pq + 3p + 3q) / 3`, and exact Haar Vandermonde measure `|Δ(e^{iθ})|² / (6 (2π)²) = (64 / (24 π²)) sin²((θ₁ − θ₂)/2) sin²((θ₁ + 2θ₂)/2) sin²((2θ₁ + θ₂)/2)` integrated by composite 2D Gauss-Legendre quadrature over `[−π, π]²`.

### Fail-Closed Verification of the `SU(3)` Character Engine

| Verification Check (`p + q ≤ 10`, `66` Irreps) | Measured Error | Fail-Closed Bound | Status |
| :--- | :---: | :---: | :---: |
| Haar volume `∫_{SU(3)} dU 1 − 1` (`68 × 68` 2-panel Gauss-Legendre) | `2.89 × 10⁻¹⁵` | `< 10⁻¹⁴` | PASS |
| Jacobi-Trudi vs direct `3 × 3` Weyl determinant across all `66` irreps | `1.22 × 10⁻¹⁴` | `< 10⁻¹²` | PASS |
| Full `66 × 66` Peter-Weyl orthonormality `∫ dU χ_r^* χ_{r'} = δ_{r,r'}` | `9.10 × 10⁻¹⁵` | `< 10⁻¹³` | PASS |
| Reality `max |Im c_{p,q}|` and conjugation `max |c_{p,q} − c_{q,p}|` (`β = 2`) | `5.05 × 10⁻¹⁹` / `3.47 × 10⁻¹⁸` | `< 10⁻¹⁴` | PASS |
| Parseval identity `∑ d_r² (c_r/c_0)² = c_0(2β) / c_0(β)²` at `β = 1, 3` (`S = 10`) | `7.08 × 10⁻¹⁵` / `7.47 × 10⁻¹⁵` | `< 10⁻¹⁰` | PASS |
| Parseval identity at `β = 6` (`S = 10` truncation vs `S = 20` exact) | `1.79 × 10⁻¹⁰` / `3.99 × 10⁻¹⁵` | `< 10⁻¹⁰` (`S = 20`) | PASS |
| Parseval identity at `β = 10` (`S = 20`, `231` irreps) | `3.99 × 10⁻¹⁵` | `< 10⁻¹⁰` | PASS |
| Weak-coupling asymptotics across all `66` irreps (`5`-pt Richardson `β = 1200..19200`) | `9.31 × 10⁻¹²` max rel error | `< 10⁻¹⁰` | PASS |

### Exact Convention Clarification for Weak-Coupling Asymptotics

For the Wilson Boltzmann factor `exp((β / 3) Re Tr U)` with `Tr(T^a T^b) = ½ δ^{ab}` and `C_2(p, q) = (p² + q² + pq + 3p + 3q) / 3` (where `C_2(1, 0) = 4/3` and `C_2(1, 1) = 3`), expanding `U = exp(i θ^a T^a)` gives `(β / 3) Re Tr U = β − (β / 12) ∑_{a=1}^8 (θ^a)² + O(θ⁴)`, so `⟨(θ^a)²⟩ = 6 / β` and

$$\frac{c_{p,q}(\beta)}{c_{0,0}(\beta)} = 1 - \frac{3}{\beta} C_2(p, q) + O(\beta^{-2})$$

For the fundamental `(1, 0)` irrep (`C_2 = 4/3`), this reproduces the exact single-plaquette equipartition law `1 − 4 / β + O(β⁻²)` (matching `∂_β ln(e^β β⁻⁴) = 1 − 4 / β`, since `dim SU(3) = 8`). If written instead in the `2 Re Tr U` normalization `exp((β₂ / 3)(Tr U + Tr U†)) = exp((2 β₂ / 3) Re Tr U)` with `β₂ = β / 2`, the identical relation reads `1 − (3 / (2 β₂)) C_2(p, q) + O(β₂⁻²)`. Peak-focused 2D Gauss-Legendre integration (`48` nodes/axis on `[−12.5/√β, 12.5/√β]²`) with 5-point Richardson extrapolation across `β ∈ {1200, 2400, 4800, 9600, 19200}` verifies `lim_{β→∞} β (1 − c_{p,q}/c_{0,0}) = 3 C_2(p, q)` across every single irrep `p + q ≤ 10`, from `(1, 0)` (`4.0000000000`, err `4.11 × 10⁻¹³`) and `(1, 1)` (`9.0000000000`, err `1.44 × 10⁻¹³`) up to `(5, 5)` (`104.9999999997`, err `2.53 × 10⁻¹²`) and `(10, 0)` (`129.9999999988`, err `9.31 × 10⁻¹²`).

---

## 3. Test 2A: 4D Fractal `D₄` (`λ = √2, b = 2`) vs 4D `ℤ⁴` (`λ = 2, b = 4`) `SU(3)` RG

Under exact Kadanoff / Tomboulis-Yaffe hierarchical RG with area decimation factor `b_area = λ²` and bond-moving multiplicity `b_bond`, the full multi-character Boltzmann factor `F_n(U) = ∑_r d_r a_r^{(n)} χ_r(U)` transforms as

$$F_{n+1}(U) \propto \left(\sum_r d_r \left(a_r^{(n)}\right)^{b_{\text{area}}} \chi_r(U)\right)^{b_{\text{bond}}}$$

with all `231` irreps (`p + q ≤ 20`, `121` conjugate orbits) projected back via exact 4-fold symmetric 80-node 4-panel Gauss-Legendre Weyl integration (`1,640` unique torus points).

### Exact Analytical Large-`β` Heat-Kernel Law

At large `β`, the `SU(3)` heat kernel `K_t(e^{iθ^a T^a}) ∝ J(θ)^{-1/2} exp(−|θ|² / (4 t))` carries the exact Lie-group curvature factor `J(θ)^{-1/2} = exp(+(C_2(adj) / 48) |θ|² + O(θ⁴))` with `C_2(adj) = N = 3`. Setting `t = 3 b_area / β`, raising `K_t` to the power `b_bond`, and matching the `|θ|²` coefficient yields the exact large-`β` Migdal-Kadanoff recursion for `SU(N)` (`N = 3`):

$$\beta' = \frac{b_{\text{bond}}}{b_{\text{area}}} \beta - \frac{N^2}{12}(b_{\text{bond}} - 1) + O(\beta^{-1}) = \frac{b_{\text{bond}}}{b_{\text{area}}} \beta - \frac{3}{4}(b_{\text{bond}} - 1) + O(\beta^{-1})$$

In `4D` (`b_bond = b_area = λ²`), this gives:

- **Exact `λ → 1` Migdal-Kadanoff continuum limit:** `dβ / d(ln λ) = −3 / 2 = −1.500000`, corresponding to `b_0^{MK} = N / 24 = 1/8 = 0.125000` vs exact continuum `4D` `SU(3)` `b_0^{YM} = 11 N / (48 π²) = 11 / (16 π²) = 0.069658` (`2 b_0^{YM} = 11 / (8 π²) = 0.139317`, `4 b_0^{YM} = 11 / (4 π²) = 0.278633`), a well-known exact ratio of `2 π² / 11 = 1.7945×`.
- **Fractal `D₄` (`λ = √2, b = 2`):** `Δβ_HK = −3/4 = −0.7500`, slope `Δβ_HK / ln(√2) = −3 / (2 ln 2) = −2.164043` (`1.4427×` above the `λ → 1` MK limit, `2.589×` above exact continuum `ℤ⁴` `−33 / (4π²) = −0.835900`, or `5.178×` above `D₄`-matched `−33 / (8π²) = −0.417950`).
- **Hypercubic `ℤ⁴` (`λ = 2, b = 4`):** `Δβ_HK = −9/4 = −2.2500`, slope `Δβ_HK / ln(2) = −9 / (4 ln 2) = −3.246064` (`2.1640×` above the `λ → 1` MK limit, **`1.5000×` coarser finite-`λ` distortion than fractal `D₄`**).

### Verified 4D Flow Results (Zero Bulk Transition, Smooth Asymptotic Freedom)

Across the entire scan `β ∈ [0.5, 24.0]`, both fractal `D₄` (`b = 2`) and `ℤ⁴` (`b = 4`) obey `Δβ < 0` everywhere with zero finite fixed point and zero bulk phase transition:

| Bare `β` | `D₄` 1-step `β'` (`b=2`) | `D₄` `Δβ` | `D₄` `Δβ / ln(√2)` | `ℤ⁴` 1-step `β'` (`b=4`) | `ℤ⁴` `Δβ` | `ℤ⁴` `Δβ / ln(2)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.5` | `0.03010` | `−0.46990` | `−1.35586` | `0.00005` | `−0.49995` | `−0.72127` |
| `1.0` | `0.12945` | `−0.87055` | `−2.51188` | `0.00094` | `−0.99906` | `−1.44134` |
| `2.0` | `0.58127` | `−1.41873` | `−4.09359` | `0.01970` | `−1.98030` | `−2.85697` |
| `4.0` | `2.51757` | `−1.48243` | `−4.27739` | `0.43593` | `−3.56407` | `−5.14187` |
| `6.0` | `5.08464` | `−0.91536` | `−2.64118` | `2.15935` | `−3.84065` | `−5.54089` |
| `8.0` | `7.47297` | `−0.52703` | `−1.52067` | `4.91551` | `−3.08449` | `−4.44997` |
| `12.0` | `11.71414` | `−0.28586` | `−0.82481` | `9.76170` | `−2.23830` | `−3.22918` |
| `16.0` | `15.77491` | `−0.22509` | `−0.64948` | `13.94939` | `−2.05061` | `−2.95840` |
| `24.0` | `23.81706` | `−0.18294` | `−0.52785` | `22.06593` | `−1.93407` | `−2.79028` |

Notice an important multi-character effect exposed by comparing the single-step Wilson scan above against the full multi-step exact functional RG flow from `β₀ = 22.0`. On Step `0 → 1`, jumping off the bare single-plaquette Wilson axis (which carries a positive `O(θ⁴)` quartic cumulant shifting `β_W − β_HK = +1.75` at `β = 22`) creates a transient single-step shift `Δβ_W = −0.1897` on `D₄` (`−1.9523` on `ℤ⁴`). Once the full character expansion relaxes onto the renormalized trajectory (`n ≥ 2`), both `Δβ_W` and `Δβ_HK` lock straight onto the exact analytical `−(3/4)(λ² − 1)` asymptote (plus `O(1/β)` 2-loop running):

- **Fractal `D₄` (`λ = √2, b = 2`) from `β₀ = 22.0`:** `n = 1` gives `Δβ_HK = −0.1896`, `n = 2` gives `−0.6243`, `n = 3` gives **`−0.7342`** (`−2.1186 / ln(√2)` vs exact `−2.1640`), `n = 4` gives `−0.7632`, `n = 5` gives `−0.7716`, and the trajectory flows smoothly without any singularity to deep confinement `a_{1,0} = 3.33 × 10⁻⁷` at `n = 27` (`scale = 11,585 a₀`).
- **`ℤ⁴` (`λ = 2, b = 4`) from `β₀ = 22.0`:** `n = 1` gives `Δβ_HK = −1.9509`, `n = 2` gives **`−2.3186`** (`−3.3451 / ln(2)` vs exact `−3.2461`), `n = 3` gives `−2.3607`, `n = 4` gives `−2.3895`, collapsing into deep confinement (`a_{1,0} < 10⁻¹⁶`) by `n = 10` (`scale = 1,024 a₀`).

---

## 4. Test 2B: 5D Flat vs Exponentially Branching 5D Hyperbolic `{3, 3, 3, 4, 3}` `SU(3)` RG

Whenever transverse bond-moving multiplicity exceeds area decimation (`B_hyp = b_bond > b_area`), the large-`β` factor `B_hyp / b_area > 1` turns `β → ∞` into an **IR-attractive deconfined Coulomb phase**, while strong coupling `β' ~ 18 B_hyp (β / 18)^{b_area} ≪ β` keeps `β = 0` an **IR-attractive confining phase**. By continuity, every `B_hyp > b_area` possesses a unique codimension-1 critical manifold separating confinement (`β < β_c`) from the deconfined Coulomb phase (`β > β_c`), governed by an exact non-trivial functional fixed point `F_*(U) = RG(F_*(U))` with one relevant eigenvalue `y₁ > 1` and correlation length exponent `ν = ln(λ) / ln(y₁)`.

### Exact Critical Couplings and Multi-Character Fixed Points on Fractal `D₄` (`b_area = 2, λ = √2`)

Because hierarchical MK-RG depends only on `(b_area, b_bond)` and the single-plaquette Boltzmann factor (not directly on `D₄` vs `ℤ⁴` plaquette coordination), we report four transparent mappings side by side against the minimal Pati-Salam unification coupling **`g₅² = 5 · 4π / 45.13 = 1.39224`** (`β_△(D₄) = 3 / g₅² = 2.15480`, `β_□(ℤ⁴) = 6 / g₅² = 4.30960`): raw `β_c^W`, direct `D₄` `3 / β_c`, direct `ℤ⁴` `6 / β_c`, and the dimensionless widening factor `W_5D = β_c(flat 5D) / β_c(B_hyp)` applied to the non-perturbative flat `5D` `D₄` Monte Carlo anchor `g_{5,c,MC}²(flat D₄) = 0.84 ± 0.01` (from [five-d-su3-d4-monte-carlo.md](five-d-su3-d4-monte-carlo.md)).

| Regime (`b_area = 2, λ = √2`) | `B_hyp` | `d_eff` | Exact `β_c^W` | FP `β_*^{fund}` | `a_{1,0}^*` | `y₁` | `ν` | Direct `D₄` `3 / β_c` | Direct `ℤ⁴` `6 / β_c` | Widening `W_5D` | MC-Anchored `0.84 × W_5D` | FP Residual `‖Δa‖_∞` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 4D flat fractal `D₄` (marginal) | `2.0000` | `4.000` | `∞` | `∞` | `1.0000` | `-` | `-` | `0.0000` | `0.0000` | `-` | `0.0000` | `-` |
| **5D flat `D₄ × ℝ` baseline** | `2.8284` | `5.000` | `4.79760` | `4.97045` | `0.3518` | `1.5476` | `0.7936` | `0.6253` | `1.2506` | `1.000×` | `0.8400` | `6.8 × 10⁻¹²` |
| Horosphere doubling (`h₁/h₀ = 2`) | `4.0000` | `6.000` | `3.23958` | `3.26117` | `0.2230` | `1.9916` | `0.5031` | `0.9260` | `1.8521` | `1.481×` | `1.2440` | `9.4 × 10⁻¹³` |
| `{3,3,3,4,3}` geodesic (`2 φ²`) | `5.2361` | `6.777` | `2.53622` | `2.54122` | `0.1684` | `2.1223` | `0.4606` | `1.1829` | `2.3657` | `1.892×` | **`1.5890`** | `9.6 × 10⁻¹³` |
| Hyperbolic branching (`B_hyp = 6`) | `6.0000` | `7.170` | `2.25405` | `2.25647` | `0.1473` | `2.1522` | `0.4522` | `1.3309` | `2.6619` | `2.128×` | **`1.7879`** | `2.1 × 10⁻¹⁰` |
| Hyperbolic branching (`B_hyp = 8`) | `8.0000` | `8.000` | `1.76406` | `1.76458` | `0.1118` | `2.1727` | `0.4466` | **`1.7006`** | `3.4012` | `2.720×` | **`2.2845`** | `2.4 × 10⁻¹²` |
| `{3,3,3,4,3}` cell shell (`λ_shell`) | `13.4556` | `9.500` | `1.12895` | `1.12898` | `0.0685` | `2.1466` | `0.4537` | **`2.6573`** | `5.3147` | `4.250×` | **`3.5697`** | `1.4 × 10⁻¹⁰` |
| **`{3,3,3,4,3}` bulk graph (`b = 14.7`)** | **`14.7000`** | **`9.755`** | **`1.04491`** | **`1.04493`** | `0.0630` | `2.1395` | `0.4557` | **`2.8711`** | **`5.7421`** | **`4.591×`** | **`3.8568`** | `8.7 × 10⁻¹³` |
| `{3,3,3,4,3}` multiplicative (`2 × 14.7`) | `29.4000` | `11.755` | `0.55996` | `0.55996` | `0.0326` | `2.0847` | `0.4718` | **`5.3575`** | `10.7150` | `8.568×` | **`7.1969`** | `3.0 × 10⁻¹³` |

### `ℤ⁴` / `2 D₄` Control (`b_area = 4, λ = 2`) and Convergence Verification

| Control Regime (`b_area = 4, λ = 2`) | `B_hyp` | `d_eff` | Exact `β_c^W` | FP `β_*^{fund}` | `a_{1,0}^*` | `y₁` | `ν` | `6 / β_c` | Widening `W_5D` | MC-Anchored `0.84 × W_5D` | FP Residual |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 4D flat `ℤ⁴` (marginal) | `4.0000` | `4.000` | `∞` | `∞` | `1.0000` | `-` | `-` | `0.0000` | `-` | `0.0000` | `-` |
| 5D flat `ℤ⁴ × ℝ` baseline | `8.0000` | `5.000` | `7.31524` | `7.39614` | `0.5051` | `2.2556` | `0.8521` | `0.8202` | `1.000×` | `0.8400` | `2.8 × 10⁻¹⁰` |
| 5D branching (`B_hyp = 14.7`) | `14.7000` | `5.878` | `5.45043` | `5.46002` | `0.3864` | `3.4507` | `0.5596` | `1.1008` | `1.342×` | `1.1274` | `3.5 × 10⁻¹¹` |
| 5D branching (`B_hyp = 16`) | `16.0000` | `6.000` | `5.27846` | `5.28574` | `0.3743` | `3.5650` | `0.5453` | `1.1367` | `1.386×` | `1.1641` | `3.6 × 10⁻¹¹` |
| 5D branching (`B_hyp = 29.4`) | `29.4000` | `6.878` | `4.29497` | `4.29606` | `0.3020` | `4.1188` | `0.4897` | **`1.3970`** | `1.703×` | **`1.4307`** | `5.8 × 10⁻¹⁰` |

Independent quadrature and irrep-truncation convergence checks across `(S = 14, 64 nodes/axis)`, `(S = 20, 80 nodes/axis)`, and `(S = 24, 96 nodes/axis)` confirm machine-precision stability:

- Flat 5D `D₄` `(2, 2√2)`: `low = 4.797599145`, `mid = 4.797599145`, `high = 4.797599145`, `|mid − high| = 7.28 × 10⁻¹⁴`.
- Hyperbolic `{3, 3, 3, 4, 3}` `(2, 14.7)`: `low = 1.044912730`, `mid = 1.044912730`, `high = 1.044912730`, `|mid − high| = 8.88 × 10⁻¹⁵`.

### Key Physical Findings from Test 2B

1. **Exponential hyperbolic branching widens the Coulomb phase decisively:** Increasing `B_hyp` monotonically pushes `β_c` downward and `g_{5,c}²` upward (the exact opposite of flat isotropic `D₄` confinement). At the exact `{3, 3, 3, 4, 3}` bulk-graph branching ratio `B_hyp = 14.7`, `β_c` drops by **`4.591×`** from `4.79760` down to **`1.04491`**, placing the physical minimal Pati-Salam coupling `g₅² = 1.39224` (`β_△ = 2.15480`) deep inside the deconfined Coulomb phase under both direct uncalibrated `D₄` matching (`g_{5,c}² = 2.8711`, **`2.06×` margin**) and MC-anchored widening (`g_{5,c}² = 3.8568`, **`2.77×` margin**). Even the conservative `b_area = 4` (`λ = 2`) control reaches `g_{5,c}² = 1.397–1.431 > 1.39224` at `B_hyp = 2 × 14.7 = 29.4`.
2. **Flat-5D calibration honesty:** Note that flat 5D `D₄` MK `(2, 2√2)` gives `β_c = 4.7976`, which is *more conservative* than actual flat 5D `D₄` Monte Carlo (`β_{△,c}^{MC} = 3.57`, `g_{5,c}² = 0.84`) by `1.34×`, while in `ℤ⁴` units `6 / 4.7976 = 1.251` lands within `7%` of actual flat 5D `ℤ⁴` Monte Carlo (`1.34–1.38`). By contrast, `λ = 2` (`b_area = 4, b_bond = 8`) overshoots `β_c` to `7.3152` (`6 / β_c = 0.820`), demonstrating once again the quantitative superiority of `D₄`'s half-step `λ = √2` blocking.
3. **Exact large-branching mean-field limit `β_c ~ 18 / B_hyp`, `y₁ → b_area`, `ν → 1/2`:** At large `B_hyp`, strong-coupling scaling `β' ≈ (B_hyp / 18) β^{b_area}` fixes `β_c ~ 18 B_hyp^{−1/(b_area − 1)} → 0` and `y₁ = dβ'/dβ|_{β_*} → b_area = λ²`, yielding the exact universal mean-field critical exponent `ν = ln(λ) / ln(λ²) = 1/2` independent of `λ` (verified directly as `ν → 0.4557 → 0.4718 → 0.5000` on `b_area = 2` and `ν → 0.5596 → 0.4897 → 0.5000` on `b_area = 4`).
4. **Qualitative alignment with warped `AdS₅` Monte Carlo:** In [warped-ads5-su3-d4-monte-carlo.md](warped-ads5-su3-d4-monte-carlo.md), fixing comoving `N₄` on warped `AdS₅` widened the bulk Coulomb phase by `3.15×` (`L₅ = 5`) to `3.99×` (`L₅ = 6`), leaving open whether an un-coarse-grained branching hyperbolic mesh with `N₄(y) ∝ b^y` would also deconfine or instead confine like the UV-normalized flat control. Hierarchical `SU(3)` RG on a branching hyperbolic tree gives a clean affirmative signal in the hierarchical limit (`4.59×` widening at `B_hyp = 14.7`), because exponential transverse branching acts directly as a high-coordination bond-moving amplifier on surviving coarse plaquettes.

---

## 5. Test 3: "Fractal All The Way Back" Backward UV Flow (`k → −∞`, `a_k → 0`)

Inverting the Wilson-projected RG map step by step toward the UV (`k = 0, −1, −2, …`, proper spacing `a_k = 2^{k/2} a₀ → 0`) and verifying exact forward propagation `RG^{|k|}(β_k) = β₀` (maximum reconstruction error `3.32 × 10⁻¹²` to `1.19 × 10⁻⁹`) demonstrates two fundamentally distinct UV continuum behaviors:

| Backward UV Trajectory (`b_area = 2, λ = √2`) | `k = 0` (`a₀`) | `k = −2` (`0.5 a₀`) | `k = −4` (`0.25 a₀`) | `k = −8` (`0.0625 a₀`) | Final `k` | Forward Recon Err | UV Continuum Fate (`k → −∞`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **4D Fractal `D₄` (`b = 2`), IR `β₀ = 6.0`** | `6.0000` | `7.3587` | `8.3814` | `9.9708` | `k = −18`: **`12.9491`** (`g² = 0.232`) | `3.32 × 10⁻¹²` | **Asymptotic freedom** (`β → +∞`, `g² → 0`) |
| **5D Flat (`b = 2√2`), Coulomb `β₀ = 10.0`** | `10.0000` | `6.6536` | `5.3478` | `4.7465` | `k = −16`: **`4.6717`** (`Δ = 9.45 × 10⁻⁴`) | `1.42 × 10⁻¹¹` | **UV fixed point** (`β → β_* = 4.6707`) |
| **5D Flat (`b = 2√2`), Confining `β₀ = 2.1548`** | `2.1548` | `3.7628` | `4.3646` | `4.6365` | `k = −16`: **`4.6703`** (`Δ = 4.27 × 10⁻⁴`) | `4.88 × 10⁻¹¹` | **UV fixed point** (`β → β_* = 4.6707`) |
| **5D Hyperbolic (`b = 14.7`), Physical `β₀ = 2.1548`** | `2.1548` | `1.2220` | `1.0812` | `1.0466` | `k = −10`: **`1.0453`** (`Δ = 3.71 × 10⁻⁴`) | `1.19 × 10⁻⁹` | **UV fixed point** (`β → β_* = 1.0449`) |
| **5D Hyperbolic (`b = 14.7`), Confining `β₀ = 0.80`** | `0.8000` | `0.9855` | `1.0316` | `1.0443` | `k = −10`: **`1.0448`** (`Δ = 1.40 × 10⁻⁴`) | `5.05 × 10⁻¹⁰` | **UV fixed point** (`β → β_* = 1.0449`) |

Because `y₁ > 1` makes the non-trivial fixed point `β_*` **IR-repulsive**, reversing the flow to the UV (`k → −∞`) turns `β_*` into a **globally attracting UV fixed point** (`|β_k − β_*| ~ y₁^{−|k|} → 0`) from **both** the deconfined Coulomb phase (`β₀ > β_*`) and the confining phase (`β₀ < β_*`). In particular, running the physical minimal Pati-Salam unification coupling `β₀ = 2.1548` (`g₅² = 1.39224`) backward on the `{3, 3, 3, 4, 3}` branching hierarchy (`B_hyp = 14.7`) pulls it smoothly into the finite interacting UV fixed point `β_* = 1.0449` (`g_{5,*}² = 2.8711`) rather than hitting a Landau pole.

---

## 6. Brutally Honest Boundary Audit: What Hierarchical RG Proves vs What Remains Open

1. **What is mathematically proved here without approximation:**
   - The Hurwitz `π = 1 + i` blocking tower on `D₄` is an exact, infinite, `W(F₄)`-preserving, `O(a⁴)`-isotropic, index-`4` (`λ = √2`) self-similar hierarchy with `π⁻¹ D₄ = D₄* = ℋ`, `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`, exact `6`-path octahedral edge blocking, and exact `4`-to-`1` planar triangle subdivision every `2` steps.
   - Within the exact Dyson-style hierarchical `SU(3)` gauge network (where decimation followed by bond-moving is the exact partition function), `4D` `SU(3)` at `(2, 2)` is strictly asymptotically free with zero bulk transition and a confining IR limit at every `β > 0`, while every `5D` and exponentially branching hyperbolic hierarchy (`B_hyp > b_area`) possesses an exact non-trivial second-order UV fixed point `F_*(U)` (hierarchical 5D asymptotic safety) whose critical `β_c(B_hyp)` drops monotonically as `18 / B_hyp` at large branching, placing `g₅² = 1.39224` well inside the deconfined Coulomb phase at `B_hyp = 14.7`.
2. **Honest Wall #1 (4D Clay Millennium Mass Gap):** Migdal-Kadanoff bond-moving yields an exact free-energy upper bound (Tomboulis 1983, Tomboulis-Yaffe 1985) and exact confinement on the hierarchical lattice, NOT a proof of the continuum mass gap on the non-hierarchical 4D `D₄` lattice. Bond-moving drops non-Abelian plaquette-plaquette frustration and inflates the 1-loop asymptotic freedom coefficient by `2π² / 11 = 1.7945×` as `λ → 1` (`2.589×` at `λ = √2`). Controlling the full non-hierarchical 4D `D₄` continuum limit requires multiscale Balaban/Dimock small-field and large-field cluster expansions.
3. **Honest Wall #2 (First-Order vs Second-Order 5D Bulk Transition):** In full non-hierarchical `5D` `SU(3)` Wilson lattice Monte Carlo on both flat `ℤ⁴ × S¹` (Ejiri-Kubo-Murata 2000, Knechtli-Rinaldi 2012, Florio-Knechtli-Rinaldi 2021) and flat `D₄ × [0, 5]` ([five-d-su3-d4-monte-carlo.md](five-d-su3-d4-monte-carlo.md)), the pure-Wilson 5D bulk transition is **strongly first-order** (`ΔP₄ = 0.15–0.18` hysteresis) with a finite correlation length at `β_c`, which does **not** define a continuum 5D UV fixed point. In contrast, single-plaquette positive-kernel Migdal-Kadanoff RG always produces a continuous second-order fixed point `F_*(U)` (it cannot produce a first-order jump without an explicit adjoint coupling `β_A`). Whether adding an adjoint term `(β_F, β_A)` or simulating `SU(3)` directly on a genuine non-hierarchical branching `{3, 3, 3, 4, 3}` hyperbolic 2-complex turns the 5D transition second-order (realizing Gies 2003 / Morris 2005 5D asymptotic safety) or keeps it first-order remains an open non-perturbative computation.
4. **Honest Wall #3 (Mapping `{3, 3, 3, 4, 3}` Branching onto a Full 2-Complex):** Modeling exponential hyperbolic branching through a scalar bond-moving multiplicity `B_hyp` captures the leading coordination/volume-growth enhancement of transverse staples, whereas an un-coarse-grained uniform-cell `{3, 3, 3, 4, 3}` hyperbolic lattice couples `4D` horosphere `D₄` triangles and radial hyperbolic rectangles on a non-amenable 2-complex whose direct Monte Carlo phase boundary remains an open calculation.
