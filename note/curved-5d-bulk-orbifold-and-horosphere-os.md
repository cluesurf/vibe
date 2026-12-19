# Curved 5D `{3, 3, 3, 4, 3}` Bulk-Graph Chiral Orbifold, `W(F₄)`/`2T` Generation Splitting, and `D₄` Horosphere Reflection Positivity

This technical audit resolves three concrete structural questions on the 5D paracompact hyperbolic honeycomb `{3, 3, 3, 4, 3}` and its `D₄` (`{3, 3, 4, 3}`) Euclidean horosphere using zero external dependencies, zero PRNGs, and zero fitted parameters. Test 1 lifts the `s₀`-wall (`v₀^⊥`) chiral orbifold Dirac operator and unitary 50-beat quantum walk from a 1D layer stack onto genuine exponentially branching 5D `{3, 3, 3, 4, 3}` bulk graphs (`1,736` cells across `4` complete transverse shells for a single brane cell and `294` cells across `3` complete shells for a `3`-colored brane triad), proving the exact hyperbolic branching normalizability threshold `α > ½ h_eff` and verifying mirror-free `3 × 16_L = 48` chiral zero modes. Test 2 derives the exact finite-group decomposition of the `{3, 3, 3, 4, 3}` `S₃` 3-coloring across `W(F₄)` (order `1,152`), `2O = GL(2, 3)` (order `48`), `S₃` (order `6`), and `2T = SL(2, 3)` (order `24`), separating the bosonic `2_{S₃} ⊕ 1_{S₃}` / `2_{2O} ⊕ 1_{2O}` split cleanly from its `1 ⊕ 1' ⊕ 1''` restriction under `2T` and from spinorial `2_s ⊕ 1` assignments. Test 3 audits Osterwalder-Schrader reflection positivity on the `{3, 3, 4, 3}` `D₄` Euclidean horosphere for both free scalar fields (exact momentum space and full `256 × 256` position-space inversion on `L_t = 8, L_s = 4`) and Wilson gauge triangle plaquettes (`8,192` triangles on `L_t = 8, L_s = 4` plus an exact `512`-configuration `ℤ₂` gauge slab).

All calculations live in [code/physics/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts](../code/physics/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts) and execute with fail-closed invariant checks via [test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts](../test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts):

```sh
node --experimental-strip-types test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts
```

The complete suite runs in `1.64 s` and passes all fail-closed assertions (`0` failures).

---

## Executive Verdict

| Audit | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1. Curved 5D Branching `{3, 3, 3, 4, 3}` Bulk-Graph Chiral Orbifold (`v₀^⊥`)** | Genuine exponential bulk branching (`N(r) = [1, 8, 110, 1,617]`, `b = 14.70`, `h_eff = 4.4257`) imposes a sharp normalizability threshold `α_crit = ½ h_eff = 2.2129` invisible on 1D chains. Below `α_crit`, shell-summed `ℓ²` weight explodes to the outer shell (`93.15%` at `α = 0`, `77.88%` at `α = 1.00`). Above `α_crit`, the exact warped Kaplan orbifold operator `D_orb` traps `16 × N_brane` chiral `16_L` zero modes (`3 × 16_L = 48` on the `3`-color brane triad) with literally `0` mirror `16_R` modes and `98.58%` to `98.78%` unitary 50-beat retention | Single-cell graph (`1,736` cells, `8,340` edges, `0` color conflicts): `α = 4.87` gives `P(r) = [0.98579, 0.01293, 0.00110, 0.00017]`, `||Q ψ|| = 2.20 × 10⁻¹⁸`, `σ_min(Q†) = 0.74153` (Lanczos res `2.38 × 10⁻¹⁵`), `50`-beat bound retention `98.58%` (drift `1.70 × 10⁻¹⁴`), raw delta `16_L` avg `97.18%` vs bare Grover avg `6.43%` (`0.00%` at beat 1). Triad graph (`294` cells, `[3, 21, 270]`, `98 + 98 + 98` colors): exact `48` `16_L` zero modes (`||Q ψ|| ≤ 4.90 × 10⁻¹⁸`), `0` mirrors (`σ_min = 0.86144`), `50`-beat retention `98.78%` | **STRONG CURVED-BULK CLOSURE** (The chiral trapping mechanism survives true 5D hyperbolic branching once the warped radial mass exceeds `½ h_eff ≈ 2.21`. Dynamical 4D chiral gauge coupling and full infinite-volume coupling to brane-parallel kinetic modes remain separate dynamical layers) |
| **Test 2. Exact `W(F₄)` / `2O` / `2T` Generation Splitting on the `S₃` 3-Coloring** | On the `24-cell` edge link `F₄ · c₀`, all `1,152` elements of `W(F₄)` (and all `576` rotations of `W(F₄)^+`) preserve the `8 + 8 + 8` `16-cell` 3-coloring with image `S₃` (order `6`) and kernel `W(D₄)` (order `192`), decomposing `3_color` strictly as **`2_{S₃} ⊕ 1_{S₃}`**. Passing to `2O = GL(2, 3)` (`2O / Q₈ ≅ S₄ / V₄ ≅ S₃`) keeps **`2_{2O} ⊕ 1_{2O}`**, whereas restricting to chiral `2T = SL(2, 3)` (order `24`) drops the `C₁ ↔ C₂` swap and splits `2_{2O}` strictly into **`1' ⊕ 1''`**, giving **`3_color|_{2T} = 1 ⊕ 1' ⊕ 1''`** | `W(F₄)` order `1,152`, `ker = 192`, `π = φ` on all `1,152`, `U_{S₃}` block-diag err `2.22 × 10⁻¹⁶`. `2T` (`7` classes, `∑ d² = 24`, hom err `7.85 × 10⁻¹⁶`, ortho err `1.62 × 10⁻¹⁶`): `3_color|_{2T} = 1 ⊕ 1' ⊕ 1''` (DFT err `5.98 × 10⁻¹⁶`), `(3_color ⊗ 2)|_{2T} = 2 ⊕ 2' ⊕ 2''` (`6 × 6` err `4.58 × 10⁻¹⁶`). `2O` (`8` classes, `∑ d² = 48`, hom err `4.44 × 10⁻¹⁶`): `3_color|_{2O} = 2 ⊕ 1`, `2_{2O}|_{2T} = 1' ⊕ 1''` | **EXACT GROUP-THEORETIC SEPARATION** (Pure color-coset permutation has `ρ(-1) = +I₃` because `Q₈` acts trivially, so it produces bosonic `2 ⊕ 1` under `W(F₄)` / `2O` / `S₃` and `1 ⊕ 1' ⊕ 1''` under `2T`. A spinorial `2_s ⊕ 1` of `2T` has `Tr ρ(-1) = −1 ≠ +3` and algebraically requires combining the `2T`-faithful spinor fiber in `ℂ[Q₂₄]` with the 3-coloring) |
| **Test 3. Exact Osterwalder-Schrader Reflection Positivity on `{3, 3, 4, 3}` `D₄` Horosphere** | **Site reflection `Θ_site : (x₀, x⃗) ↦ (−x₀, x⃗)` preserves `D₄` identically and satisfies EXACT Osterwalder-Schrader reflection positivity for BOTH free scalar fields at all momenta AND non-perturbative Wilson gauge triangle plaquettes at all couplings.** Pure link reflection `x₀ ↦ 1 − x₀` does not preserve `D₄` (pure time translation is `Δx₀ = 2`), and the off-slice hopping kernel `B(p⃗)` changes sign inside `BZ(D₃)` (`T(p⃗) < 0` at high UV momenta), breaking naive 1-step link positivity while preserving exact `Θ_site` positivity (`T² ≥ 0` everywhere) | Roots slice `6 (+1) + 12 (0) + 6 (−1) = 24` identically under `t = x₀` and body-diagonal `τ = ∑ x_μ / 2` (exact Hadamard `H₄ ∈ W(F₄)` isometry). Momentum scan (`512` `p⃗`, `m = 0.1, 0.5, 1.0`): `minEig(SiteOS) ≥ −6.03 × 10⁻¹⁵`, `min(T²) = 0`, while `B(0.74π, 0.74π, 0) = −0.2461` (`T = −0.0254`, `minEig(Link1) = −1.4875`). Full `256 × 256` position-space (`L_t = 8, L_s = 4, m = 0.5`): `closed160 minEig = −4.97 × 10⁻¹⁷`, `open96 minEig = −2.94 × 10⁻¹⁷`. Dispersion anisotropy slopes: massless `D₄ = 6.0001` vs `ℤ⁴ = 3.9986` (`8,998×` gain at `p = 0.025`), continuum `m = p` `D₄ = 5.9993` vs `ℤ⁴ = 3.9975` (`4,644×`). Gauge triangles (`8,192` total, `96`/vertex): **`0` crossing triangles**, exact `3,840 ↔ 3,840` mirror match, exact `512`-cfg `ℤ₂` OS Gram `minEig ≥ −3.30 × 10⁻¹⁵` across `β ∈ {0.2, 0.6, 1.2, 2.0}` | **EXACT OS CLOSURE WITH SHARP TWO-STEP TRANSFER STRUCTURE** (`Θ_site` yields exact OS reflection positivity for scalars and all compact-group Wilson triangle actions with zero crossing plaquettes, and yields a strictly positive 2-step transfer operator `T₂ = T² = e^{−2aH} ≥ 0` matching the lattice's native `Δx₀ = 2` pure time translation, while UV sign-flips of `B(p⃗)` make 1-step `T(p⃗)` negative at zone-corner momenta) |

---

## Test 1 Curved 5D Branching `{3, 3, 3, 4, 3}` Bulk-Graph Chiral Orbifold

### Genuine Half-Space BFS Geometry Transverse to the `s₀`-Wall `v₀^⊥`

Using the exact `GL(6, ℤ)` Coxeter generators `s₀..s₅` and Lorentzian Gram matrix `G_v` (`det G_v = −4`, signature `(5, 1)`) of `[3, 3, 3, 4, 3]`, every cell center `c = g · c₀` (`⟨c, c⟩ = −4`) lying in the half-space `H_+ = {c : ⟨c, v₀⟩ ≥ 0}` has exact hyperbolic distance to the totally geodesic `H⁴` brane `v₀^⊥`:

$$y(c) = d(c, v_0^\perp) = \operatorname{arsinh}\!\left(\frac{|\langle c, v_0 \rangle|}{\sqrt{|\langle c, c \rangle| \langle v_0, v_0 \rangle}}\right) = \operatorname{arsinh}\!\left(\frac{\langle c, v_0 \rangle}{2\sqrt{2}}\right)$$

Every brane cell `c ∈ V₀` (`⟨c, v₀⟩ = 0`) splits its `32` facets strictly into `16` in-plane facets (`⟨v₀, n⟩ = 0`), `8` forward bulk facets (`⟨v₀, n⟩ = +2`, `y = arsinh(1/√2) = 0.6585`), and `8` `s₀`-mirror facets (`⟨v₀, n⟩ = −2`). Expanding outward in `H_+` shell by shell (`⟨c', v₀⟩ > ⟨c, v₀⟩`) while keeping the full induced `{3, 3, 3, 4, 3}` adjacency graph (`⟨c_a, c_b⟩ = −6`) and exact global `S₃` 3-coloring `φ(g)` yields two complete finite test graphs with `0` coloring conflicts and `0` improper adjacent edges:

1. **Single-brane-cell 4-shell bulk graph (`V₀ = {c₀}`):** `1,736` cells (`1` brane cell, `1,735` bulk cells), `8,340` undirected induced edges, shell counts `N(r = 0..3) = [1, 8, 110, 1,617]`, mean shell hyperbolic distances `y(r = 0..3) = [0.0000, 0.6585, 1.2481, 1.8555]`, `⟨c, v₀⟩` pairing histogram `{"0": 1, "2": 8, "4": 78, "6": 368, "8": 505, "10": 488, "12": 160, "14": 96, "16": 32}`, and `S₃` color histogram `[528, 604, 604]`. The outer shell growth ratio is `b = 1,617 / 110 = 14.7000`, corresponding to an effective hyperbolic volume growth exponent `h_eff = ln(14.7000) / (1.8555 − 1.2481) = 4.4257` (tracking the continuum `H⁵` equidistant normal-tube volume growth `cosh⁴(y) ~ e^{4y}` closely) and exact critical radial decay threshold `α_crit = ½ h_eff = 2.2129`.
2. **Three-colored brane unit triad 3-shell bulk graph (`V₀ = {c₀, s₅(c₀), s₄ s₅(c₀)}`):** All `3` brane seeds lie strictly in `v₀^⊥`, are mutually adjacent (`⟨c_a, c_b⟩ = −6` for all `3` pairs), and carry exact colors `(0, 1, 2)`. Expanding `2` outward shells produces `294` cells (`3` brane, `291` bulk), `1,164` induced edges, shell counts `[3, 21, 270]`, and an exactly balanced global color histogram `[98, 98, 98]`.

### Exact Branching No-Go Threshold and Graph Orbifold Dirac Operator `D_orb`

Enforcing the `s₀` `ℤ₂`-orbifold boundary condition places `16_L` on all half-space vertices `V = V₀ ⊔ V_+` (Neumann) and `16_R` strictly on interior bulk vertices `V_+` (Dirichlet vanishing on `v₀^⊥`). For each `v ∈ V_+` with inward neighbors `P_in(v) = {u ∈ V : (u, v) ∈ E, y(u) < y(v)}`, the warped Kaplan coboundary `Q : ℂ^V → ℂ^{V_+}` is

$$(Q \psi_L)(v) = \psi_L(v) - \frac{1}{|P_{\text{in}}(v)|} \sum_{u \in P_{\text{in}}(v)} e^{-\alpha (y(v) - y(u))}\, \psi_L(u)$$

with Hermitian chiral Hamiltonian `H_orb = [[0, Q†], [Q, 0]]` satisfying `||H_orb − H_orb†|| = 0` and `{H_orb, Γ_χ} = 0` identically. Ordering `V` by increasing `⟨v, v₀⟩` makes the bulk block `Q_+` strictly unit lower triangular (`det(Q_+) = 1`), guaranteeing algebraically that `rank(Q) = |V_+|`, **`ker(Q†) = {0}` (literally `0` mirror `16_R` zero modes)**, and **`dim ker(Q) = |V₀| = N_brane` per spinor flavor (`16 × N_brane` chiral `16_L` zero modes)**. Moreover, uniform brane boundary data propagates exactly as `ψ_L(v) = e^{−α y(v)}` on every cell regardless of hyperbolic cycles or variable in-degrees, so shell-summed `ℓ²` probability scales as `P(r) ~ N(r) e^{−2 α y(r)} ~ e^{(h_eff − 2 α) y(r)}`:

| Regime | `α` | `P(r = 0)` | `P(r = 1)` | `P(r = 2)` | `P(r = 3)` | `σ_min(Q†)` | Lanczos Res | `||Q ψ||` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Bare unweighted | `0.00` | `0.00058` | `0.00461` | `0.06336` | `0.93145` | `0.06880` | `1.62 × 10⁻¹²` | `6.64 × 10⁻¹⁷` |
| Sub-critical (`< α_crit`) | `1.00` | `0.01752` | `0.03755` | `0.16611` | `0.77883` | `0.17721` | `2.31 × 10⁻¹⁴` | `9.77 × 10⁻¹⁷` |
| Near-critical (`≈ ½ h_eff`) | `2.21` | `0.36707` | `0.15990` | `0.19629` | `0.27675` | `0.38092` | `4.27 × 10⁻¹⁵` | `7.55 × 10⁻¹⁷` |
| **Super-critical (`> α_crit`)** | **`4.87`** | **`0.98579`** | **`0.01293`** | **`0.00110`** | **`0.00017`** | **`0.74153`** | **`2.38 × 10⁻¹⁵`** | **`2.20 × 10⁻¹⁸`** |

This sweep exhibits the exact curved-space branching no-go: at `α = 1.00`, individual cell amplitudes decay exponentially (`e^{−2y(3)} = 0.0245`), yet summing over the `1,617` cells of shell `r = 3` pushes `77.88%` of total `ℓ²` probability onto the outer boundary. Crossing `α_crit = 2.2129` reverses the exponent: at `α = 4.87`, shell-summed probability decays monotonically by `5,654×` from `r = 0` (`98.58%`) to `r = 3` (`0.017%`) with a clean mirror spectral gap `σ_min(Q†) = 0.74153`.

### Exact 50-Beat Unitary Evolution on the Actual Branching 5D Graph

Using exact Chebyshev-Bessel expansion of `U_bulk = exp(−i Δt H_orb)` (`Δt = 0.75`) against an exact directed-edge Szegedy Grover walk (`16,680` directed arcs) on the same `1,736`-cell graph:

| Walk on Branching `{3, 3, 3, 4, 3}` Graph | `||U†U − I||` | `||Γ_χ U Γ_χ − U†||` | Bound `16_L` `P_brane` (`t = 0 → 50`) | `50`-Step Drift | Raw `δ` `16_L` Avg (`min`) | Raw `δ` `16_R` Shell-1 Avg |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Bare Grover (`16,680` arcs) | `2.05 × 10⁻¹⁶` | `n/a` | `100.00% → 0.19%` (`0.00%` at `t = 1`) | `n/a` | `6.43%` (`0.00%`) | `n/a` |
| Bare Dirac `α = 0.00` | `3.47 × 10⁻¹⁶` | `0.00` | `0.06% → 0.06%` | `6.61 × 10⁻¹⁸` | `11.69%` (`0.00%`) | `24.25%` |
| Sub-critical chiral `α = 1.00` | `3.18 × 10⁻¹⁶` | `0.00` | `1.75% → 1.75%` | `6.59 × 10⁻¹⁷` | `9.03%` (`0.00%`) | `19.13%` |
| **Super-critical chiral `α = 4.87`** | **`6.00 × 10⁻¹⁶`** | **`0.00`** | **`98.58% → 98.58%`** | **`1.70 × 10⁻¹⁴`** | **`97.18%` (`94.78%`)** | **`26.78%`** |
| **3-Color Triad (`48` `16_L`, `α = 4.87`)** | **`< 10⁻¹⁵`** | **`0.00`** | **`98.78% → 98.78%`** | **`0.00`** | **`> 97%`** | radiates |

On the `3`-colored brane triad (`294` cells, full spinor dimension `9,360`), `D_orb` yields **exact `3 × 16_L = 48` orthonormal chiral Weyl zero modes** (`max ||Q ψ|| = 4.90 × 10⁻¹⁸`, orthonormality error `4.55 × 10⁻¹⁵`), **`0` mirror `16_R` modes** (`σ_min(Q†) = 0.86144`, Lanczos residual `1.19 × 10⁻¹⁵`), shell probabilities `[0.98779, 0.01133, 0.00088]`, and `98.7785%` 50-beat unitary brane retention (`0.00` drift).

---

## Test 2 Exact Finite-Group Derivation of `3 → 2 ⊕ 1` from `W(F₄)` / `2O` / `2T`

### Exact `GL(6, ℤ)` `W(F₄)` Imprimitivity on the `24-Cell` Edge Figure

Generating the full edge-figure Coxeter group `W(F₄) = ⟨s₂, s₃, s₄, s₅⟩ ⊂ GL(6, ℤ)` produces exactly `1,152` matrices (`576` proper rotations in `W(F₄)^+`) whose orbit `F₄ · c₀` consists of `24` cells partitioned into `3` color blocks `{C₀, C₁, C₂}` of sizes `8 + 8 + 8`. Direct `G_v` pairing audits confirm that every block `C_k` is an exact `16-cell` (`0` adjacent pairs `−6`, `6` orthogonal pairs, and `1` antipodal pair per vertex). Checking all `1,152` group elements directly proves:

- Every `g ∈ W(F₄)` maps each `16-cell` `C_k` as a whole block onto `C_{π(g)(k)}` (exact imprimitivity).
- The induced homomorphism `π : W(F₄) → S₃` agrees identically with the global `3`-coloring homomorphism `φ` on all `1,152` elements.
- `|im(π)| = 6` (`S₃` surjective) with `|ker(π)| = 192` (`W(D₄)`), and the rotation subgroup `W(F₄)^+` ALSO surjects onto all of `S₃` with kernel `W(D₄)^+` of order `96`.
- The real orthogonal intertwiner `U_{S₃}` with columns `(1, 1, 1)^T/√3`, `(1, −1, 0)^T/√2`, and `(1, 1, −2)^T/√6` block-diagonalizes `P(π(g))` into **`1_{S₃} ⊕ 2_{S₃}`** across all `1,152` matrices of `W(F₄)` with maximum error `2.22 × 10⁻¹⁶`.

### Exact Character Decompositions Across `S₃`, `2O = GL(2, 3)`, and `2T = SL(2, 3)`

Realizing the `24-cell` vertices directly as the `24` unit Hurwitz quaternions `Q₂₄ = C₀ ⊔ C₁ ⊔ C₂` (`C₀ = Q₈`, `C₁ = ω² Q₈`, `C₂ = ω Q₈` with `ω = (−1 + i + j + k)/2`) and constructing explicit unitary matrix representations for every irreducible representation of `S₃` (`3` irreps, `∑ d² = 6`), `2T = SL(2, 3)` (`7` irreps, `∑ d² = 24`, homomorphism max error `7.85 × 10⁻¹⁶`, character orthogonality error `1.62 × 10⁻¹⁶`), and `2O = GL(2, 3)` (`8` irreps, `∑ d² = 48`, homomorphism max error `4.44 × 10⁻¹⁶`, orthogonality error `2.22 × 10⁻¹⁶`) yields exact Frobenius inner products:

| Group & Action | Order | Quotient / Kernel on `{C₀, C₁, C₂}` | Exact Irrep Decomposition | Intertwiner Error |
| :--- | :---: | :--- | :--- | :---: |
| `W(F₄)` and `W(F₄)^+` on `F₄ · c₀` | `1,152` / `576` | `W(F₄)/W(D₄) ≅ S₃` (`ker = 192` / `96`) | **`3_color = 2_{S₃} ⊕ 1_{S₃}`** | `2.22 × 10⁻¹⁶` |
| `2O = GL(2, 3)` via `2O / Q₈ ≅ S₄ / V₄ ≅ S₃` | `48` | `Q₈ ◁ 2O` normal, `|2O/Q₈| = 6`, `Ad_{(1+i)/√2}` swaps `C₁ ↔ C₂` | **`3_color|_{2O} = 2_{2O} ⊕ 1_{2O}`** | `2.22 × 10⁻¹⁶` |
| `2T = SL(2, 3)` left (or right) multiplication | `24` | `ker = Q₈` (order `8`), `im = ℤ₃` (order `3`) | **`3_color|_{2T} = 1 ⊕ 1' ⊕ 1''`** | `5.98 × 10⁻¹⁶` (`F₃` DFT) |
| `2T = SL(2, 3)` conjugation `Ad_q` | `24` | `Q₈ ◁ 2T` and `2T/Q₈` abelian | **`3_color|_{Ad(2T)} = 1 ⊕ 1 ⊕ 1`** (trivial) | exact |
| Branching `2O ↓ 2T` | `48 → 24` | drops `C₁ ↔ C₂` outer swap | **`2_{2O}|_{2T} = 1' ⊕ 1''`**, **`1_{2O}|_{2T} = 1`** | exact |
| Spinorial tensor `(3_color ⊗ 2)|_{2T}` | `24` | `Q₈` acts faithfully via `2` | **`3_color ⊗ 2 = 2 ⊕ 2' ⊕ 2''`** | `4.58 × 10⁻¹⁶` (`F₃ ⊗ I₂`) |
| Full `24-cell` regular rep `ℂ[Q₂₄]|_{2T}` | `24` | faithful regular action | **`1 ⊕ 1' ⊕ 1'' ⊕ 2(2 ⊕ 2' ⊕ 2'') ⊕ 3(3)`** | exact |

**Honest Algebraic Distinction (`2_{S₃} ⊕ 1_{S₃}` vs Spinorial `2_s ⊕ 1` of `2T`):** Because `Q₈` stabilizes each `16-cell` `C_k` setwise, the central element `−1 ∈ Q₈ ⊂ 2T` acts with trace `+3` on `3_color`. Every `2`-dimensional irrep of `2T = SL(2, 3)` (`2, 2', 2''`) is strictly spinorial (`ρ(−1) = −I₂`), so `2_s ⊕ 1` has `Tr ρ(−1) = −2 + 1 = −1 ≠ +3`. Thus:
1. The `S₃` 3-coloring alone gives the **bosonic `2 ⊕ 1` split** under `W(F₄)` / `2O` / `S₃ ≅ Γ₂`, which branches into **`1 ⊕ 1' ⊕ 1''`** (the three distinct 1D characters of `2T ≅ Γ₃'`) when restricted to chiral `2T`.
2. Any **spinorial `2_s ⊕ 1`** generation assignment of `2T` cannot come from the `Q₈`-trivial color cosets alone and must combine the `3`-coloring with a `2T`-faithful spinor fiber (present with multiplicity `2` for each of `2, 2', 2''` inside the `24-cell` regular representation `ℂ[Q₂₄]`).

---

## Test 3 Exact Osterwalder-Schrader Reflection Positivity on the `{3, 3, 4, 3}` `D₄` Horosphere

### Exact `D₄` Root Slicings and Reflection Lattice Preservation

On `D₄ = {x ∈ ℤ⁴ : x₀ + x₁ + x₂ + x₃ ≡ 0 (mod 2)}`, the `24` minimal vectors `(±1, ±1, 0, 0)` slice cleanly as follows:

- **Coordinate slicing `t = x₀`:** `6` forward (`Δx₀ = +1`), `12` same-slice (`Δx₀ = 0`, 3D FCC `D₃`), and `6` backward (`Δx₀ = −1`), with `6 + 12 + 6 = 24`. Even `t` slices sit on `D₃` while odd `t` slices sit on the shifted coset `D₃ + (1, 0, 0)`. Consequently `(1, 0, 0, 0) ∉ D₄` while `(2, 0, 0, 0) ∈ D₄` is the minimal pure time translation.
- **Body-diagonal slicing `τ = (x₀ + x₁ + x₂ + x₃)/2`:** `6 (+1) + 12 (0) + 6 (−1) = 24`. Direct verification confirms that the orthogonal Hadamard matrix `H₄ = ½ [[1,1,1,1],[1,−1,1,−1],[1,1,−1,−1],[1,−1,−1,1]] ∈ W(F₄)` maps the `24` minimal vectors bijectively onto themselves and maps coordinate slicing `x₀` isometrically onto body-diagonal slicing `τ`.
- **Short-root slicing `s = x₀ + x₁`:** `1 (+2) + 8 (+1) + 6 (0) + 8 (−1) + 1 (−2) = 24`, introducing next-nearest-slice couplings (`Δs = ±2`). Strictly nearest-slice locality therefore selects the long-root slicings (`x₀` or equivalently `τ`).
- **Lattice preservation under reflections:**
  - Site reflections `Θ_site(x₀, x⃗) = (−x₀, x⃗)` and `Θ_diag,site(x) = x − τ(x)(1, 1, 1, 1)` **preserve `D₄` identically**.
  - Pure link-midplane reflections `x₀ ↦ 1 − x₀` and `τ ↦ ½ − τ` **do not preserve `D₄`**.
  - The glide map `(x₀, x₁, x₂, x₃) ↦ (1 − x₀, x₁ + 1, x₂, x₃)` preserves `D₄` but is **not an involution** (its square shifts `x₁ ↦ x₁ + 2`).

### Free Scalar Transfer Matrix, Sign-Flip Witness, and Full Position-Space OS Positivity

For the continuum-normalized `D₄` Euclidean scalar operator `K_{D₄}(k₀, p⃗) + m² = A(p⃗) − B(p⃗) cos k₀`, where `A(p⃗) = 4 + m² − (2/3)(cos p₁ cos p₂ + cos p₂ cos p₃ + cos p₃ cos p₁)` and `B(p⃗) = (2/3)(cos p₁ + cos p₂ + cos p₃)`:

1. **Exact positivity margin and UV sign flip:** `A(p⃗) − |B(p⃗)| ≥ m² > 0` everywhere. However, `B(p⃗)` changes sign even strictly inside the fundamental 3D FCC truncated-octahedron Brillouin zone `BZ(D₃)` (`|p₁| + |p₂| + |p₃| ≤ 3π/2`): at `p⃗ = (0.74π, 0.74π, 0)` (`∑ |p_i| = 4.6496 < 3π/2 = 4.7124`), `B(p⃗) = −0.24606 < 0`, yielding a negative single-step transfer eigenvalue `T(p⃗) = −0.02538` at `m = 0.5`.
2. **Exact `Θ_site` OS reflection positivity vs 1-step link failure:** Across `512` spatial momenta (`8³` grid) at `m ∈ {0.1, 0.5, 1.0}` on `L_t = 8`:
   - `Θ_site` Gram matrix `M_{t, t'}(p⃗) = C(t + t', p⃗)` (`t, t' ∈ {0..4}`) is **positive semidefinite at EVERY momentum (including all `222` `B(p⃗) < 0` modes)**, with worst eigenvalue `−6.03 × 10⁻¹⁵` (`m = 0.1`), `−4.73 × 10⁻¹⁶` (`m = 0.5`), and `−2.45 × 10⁻¹⁶` (`m = 1.0`), because even when `λ = T(p⃗) < 0`, `λ^{t + t'} = (λ^t)(λ^{t'})` and `λ^{L_t − t − t'} = (λ^{L_t/2 − t})(λ^{L_t/2 − t'})` remain rank-1 positive semidefinite for even `L_t`.
   - The 2-step pure-time-translation transfer eigenvalue `T²(p⃗) ≥ 0` is **non-negative everywhere**, whereas 1-step link-shifted `C(t + t' + 1, p⃗)` goes strongly negative at `B(p⃗) < 0` (`−49.26` at `m = 0.1`, `−1.488` at `m = 0.5`, `−0.238` at `m = 1.0`).
3. **Full `256 × 256` position-space inversion (`L_t = 8, L_s = 4`, `256` sites, `3,072` links, `m = 0.5`):** Directly Cholesky-inverting `−Δ_{D₄} + m²` (`||K C − I||_max = 3.55 × 10⁻¹⁵`, `Θ_site` covariance symmetry error `< 10⁻¹⁵`) and diagonalizing `M_{x, y} = C(Θ_site(x), y)` confirms exact position-space OS positivity on both the closed half-torus `t ∈ {0..4}` (`160 × 160`, symmetry error `1.25 × 10⁻¹⁶`, `λ_min = −4.97 × 10⁻¹⁷`) and open half-torus `t ∈ {1..3}` (`96 × 96`, `λ_min = −2.94 × 10⁻¹⁷`).

### Physical Dispersion Isotropy (`D₄` vs `ℤ⁴`)

Comparing directional dispersion anisotropy `|ω²(p e₁) − ω²(p (1, 1, 1)/√3)|` across `p ∈ {0.2, 0.1, 0.05, 0.025}`:

| Scaling Regime | `D₄` Log-Log Slope | `ℤ⁴` Log-Log Slope | Anisotropy Gain `ℤ⁴ / D₄` at `p = 0.025` | Mechanism |
| :--- | :---: | :---: | :---: | :--- |
| Massless (`m = 0`, `p → 0`) | **`6.0001`** | `3.9986` | **`8,997.6×`** | Exact spherical 5-design cancels all `O(k⁴)` anisotropy (`O(p⁶)` residual) |
| Continuum massive (`m = p`, `a → 0`) | **`5.9993`** | `3.9975` | **`4,643.7×`** | Uniform 4-momentum continuum limit scales strictly as `O(a⁶)` vs `O(a⁴)` |
| Fixed lattice mass (`m a = 0.25`, `p → 0`) | `4.1067` | `3.9986` | `95.0×` | Honest 6th-order `k₀² ∑ p_j⁴ = −(m² + p²) ∑ p_j⁴` cross-term scales as `O(m² p⁴)` |

### Exact `D₄` Wilson Gauge Triangle-Plaquette OS Reflection Positivity

Enumerating every elementary equilateral triangle on the periodic `L_t = 8, L_s = 4` `D₄` lattice (`256` sites) produces exactly `8,192` triangles (`96` per vertex):

- `3,840` triangles lie strictly in the `H_+` half-torus (`t ∈ [0, 4]` with at least one vertex in `{1, 2, 3}`),
- `3,840` triangles lie strictly in the `H_-` half-torus (verified 1-to-1 exact `Θ_site` mirror match with `H_+`),
- `256` purely spatial triangles lie on `t = 0` and `256` lie on `t = 4`,
- **`0` triangles cross the reflection planes `t = 0` or `t = 4`** (`S_cross = 0` identically, since every `D₄` link has `|Δx₀| ≤ 1`).

Because `S_cross = 0`, `S_gauge[U] = S_+[U_+, U₀] + S₀[U₀] + S_+[Θ_site U_−, U₀]` factorizes identically for every compact gauge group (`U(1)`, `SU(2)`, `SU(3)`, `ℤ_N`) and every coupling `β ∈ ℝ`, proving `⟨(Θ_site F) · F⟩ = Z⁻¹ ∫ dU₀ e^{−S₀} |∫ dU_+ F e^{−S_+}|² ≥ 0` non-perturbatively. Direct exact summation over all `2⁹ = 512` gauge configurations of a `Θ_site`-symmetric `3`-slice `D₄` triangle cluster (`7` triangles, `0` crossing) across `8` observables (Wilson loops, triangles, and open link arcs on `H_+`) confirms exact positivity at every coupling:

| Coupling `β` | Exact `⟨P_△⟩` | OS Gram Hermiticity Error | OS Gram `λ_min` | OS Gram `λ_max` |
| :---: | :---: | :---: | :---: | :---: |
| `0.2` | `0.20604` | `6.94 × 10⁻¹⁷` | `−1.18 × 10⁻¹⁸` | `1.3480` |
| `0.6` | `0.66576` | `3.54 × 10⁻¹⁷` | `−3.40 × 10⁻¹⁶` | `3.4886` |
| `1.2` | `0.96714` | `8.47 × 10⁻¹⁷` | `−2.77 × 10⁻¹⁶` | `5.7108` |
| `2.0` | `0.99880` | `1.45 × 10⁻¹⁶` | `−3.30 × 10⁻¹⁵` | `5.9890` |
