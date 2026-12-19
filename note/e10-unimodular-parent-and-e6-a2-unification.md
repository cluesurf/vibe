# Even Unimodular E₁₀ Parent and E₆ × A₂ Unification

This technical report audits four structural questions linking the 5D hyperbolic honeycomb `{3, 3, 3, 4, 3}` and its `Spin(10)` 5-orthoplex geometry ([five-orthoplex-33343-spin10-embedding.md](./five-orthoplex-33343-spin10-embedding.md), [two-step-ps-rg-u1x-orthoplex-and-q24-spinor.md](./two-step-ps-rg-u1x-orthoplex-and-q24-spinor.md)) to the even unimodular Lorentzian lattices `E₁₀ = II_{9, 1}` and `II_{25, 1} = Λ₂₄ ⊕ U`:

1. **Test 1 (Exact Isometric Embedding of `{3, 3, 3, 4, 3}` in `E₁₀ = II_{9, 1}` and `II_{25, 1}`):** Does `{3, 3, 3, 4, 3}` (`det G_v = −4`, signature `(5, 1)`) embed primitively and isometrically inside even unimodular `E₁₀ = II_{9, 1} = E₈ ⊕ U` (`det = −1`, signature `(9, 1)`), do all six generators extend to exact integer isometries in `W(E₁₀) ⊂ O⁺(II_{9, 1}) ⊂ GL(10, ℤ)`, and what is the exact rank-4 positive-definite orthogonal complement `V_⊥ = ({3, 3, 3, 4, 3})^⊥ ∩ II_{9, 1}`?
2. **Test 2 (`E₈ ⊃ E₆ × SU(3)_F` Exact 240-Root Decomposition and `E₁₀` Higher-Level Higgs Audit):** How do all `240` roots of `E₈` decompose under `E₆ × A₂` and `Spin(10) × U(1)_ψ × SU(3)_F`, how does `E₆`'s `U(1)_ψ` relate to `Spin(10)`'s orthogonal `U(1)_X`, where do `120_H` and `126̄_H` live in `E₈` versus higher levels of `E₁₀`, and which remaining discrete parameters does `E₁₀` genuinely fix or fail to fix?
3. **Test 3 (`E₁₀` vs `II_{25, 1} = Λ₂₄ ⊕ U` Weyl Vectors, BKL Billiard Collapse, and Borcherds Modular Origin):** How do the exact Weyl vectors `ρ_{E₁₀}` (`ρ² = −1,240`) and Conway's null `ρ_{25, 1}` (`ρ² = 0`) govern the finite-covolume cosmological billiard collapse from `10` walls to `6` walls, how does `E₄(τ) = Θ_{E₈}(τ) = Θ_{D₄}(τ)² + 3 Θ_{D₄, s}(τ)²` arise from gluing two 24-cell `D₄` horospheres, and how does Borcherds' denominator identity for `II_{25, 1}` connect to `j(τ)`, `Δ(τ) = η(τ)²⁴`, and `η(τ)⁻⁶`?

All calculations live in the zero-dependency deterministic TypeScript module [code/physics/e10-unimodular-parent-and-e6-a2-unification-lab.ts](../code/physics/e10-unimodular-parent-and-e6-a2-unification-lab.ts) and run with fail-closed mathematical invariant assertions via [test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts](../test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts):

```sh
node --experimental-strip-types test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts
```

The entire laboratory passes strict TypeScript checking (`0` errors) and every fail-closed `bigint` invariant (`0` failures) in `33 ms` with zero external dependencies and zero PRNGs.

---

## Executive Verdict

| Test and Question | Headline Result | Exact Verified Numbers | Honest Status and Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1A: Even-Unimodular Norm-4 Reflection No-Go** | No single reflection (`det = −1`, codimension-1 wall) in `O⁺(II_{9, 1})` can have a norm-4 root because `II_{9, 1}` is even unimodular, forcing every integral reflection root to satisfy `r² = 2` | Explicit witness `y = (½)⁸ ∈ E₈`, `r₄ = 2 e₅` (`r₄² = 4`) gives `⟨y, r₄⟩ = 1` (odd), so `s_{r₄}(y) ∉ E₈ ⊕ U` | **EXACT NO-GO FOR SINGLE NORM-4 REFLECTIONS** (norm-4 generators of `{3, 3, 3, 4, 3}` cannot act trivially on `V_⊥`) |
| **Test 1B: Folded-Weyl Embedding `Γ_{33343} ↪ W(E₁₀)` and Transverse `D₄`** | `{3, 3, 3, 4, 3}` embeds **primitively and isometrically** in `E₁₀ = II_{9, 1}` as the exact `ℤ₂` diagram folding of over-extended hyperbolic `E₆^{++} = T_{3, 3, 4}` (`det = −3`, orthogonal complement `A₂ = SU(3)_F`), with ALL six generators lifting to exact involutions `R₀..R₅ ∈ W(E₁₀) ⊂ GL(10, ℤ)` and exact orthogonal complement **`V_⊥ = D₄`** (the 24-cell lattice) | `det(G_{E₁₀}) = −1`, `Pᵀ G_{E₁₀} P = G_{E₈} ⊕ U` (`det P = +1`). `Mᵀ G_{E₁₀} M = G_v` (`det = −4`, primitive `gcd = 1`). All `15` `[3,3,3,4,3]` braids exact in `GL(10, ℤ)`, `R_i M = M s_i`, `det(R₀..R₅) = (−1, −1, −1, −1, +1, +1)`. `V_⊥ = D₄` (`det = +4`, primitive, `24` roots, glue index `4`). `σ = −I_{D₄} ∈ W(D₄) ⊂ W(E₁₀)` fixes `V` and negates `D₄`. `R₀..R₅` fix `A₂ = SU(3)_F` pointwise and generate exact `S₃` (order `6`, our global 3-coloring `φ`) on `A₂(2) ⊂ D₄` while `W(D₅)` fixes all of `D₄` | **EXACT CONSTRUCTIVE EMBEDDING** (all `12` parent and `D₄` reflections verified constructively as explicit words in `S₀..S₉` up to length `42`. Complete nested chain `{3,4,3,4} ⊂ {3,3,3,4,3} ⊂ E₆^{++} ⊂ E₁₀ ⊂ II_{25,1}` verified in exact `bigint`) |
| **Test 2: `E₈ ⊃ E₆ × SU(3)_F` Decomposition and `E₁₀` Higher-Level Higgs Audit** | `E₈` cleanly unifies `Spin(10) × U(1)_ψ × SU(3)_F` and `3 × 27` (`27 = 16_{+1} ⊕ 10_{-2} ⊕ 1_{+4}`), giving the exact `45`-triangle Freudenthal cubic invariant directly from `α + β + γ = 0`. Both `120_H` and `126̄_H` are provably absent in `E₈` (`248`) and enter `E₁₀` at level `ℓ_{E₉} = 1` as real roots (`γ² = +2`) with exact `Q_ψ = −2` | `240 = 72 (E₆) + 6 (A₂) + 81 (27, 3) + 81 (27̄, 3̄)`. `⟨Q_ψ, Q_X⟩ = 0`. `270 = 240 (16·16·10_H) + 30 (10_H·10_H·1) = 6 × 45` ordered cubic triples, `0` same-generation couplings (`ε_{abc}`). `L(Λ₀)` character `= [1, 248, 4124, 34752, 213126, 1057504]`. Real `E₁₀` roots at `ℓ = 1`: `(120_H, 3)` (`d=2`), `(10_H, 6̄)` (`d=2`), `(126̄_H, 3)` (`d=3`), `(126̄_H, 6̄)` (`d=4`). DHN `SL(10)` levels: `45, 120, 210, 360 + 80 = 440` | **PARTIAL UNIFICATION WITH SHARP HONEST BOUNDARIES** (`E₈` is vector-like and requires chiral orbifolding to remove `(27̄, 3̄)`. `E₆`'s `U(1)_ψ` is distinct from `Spin(10)`'s `U(1)_X`. Bare `E₈` Yukawa is `ε_{abc}` antisymmetric (`Y_{33} = 0`). `E₁₀` `ℓ = 1` brings infinitely many exotics alongside `120_H, 126̄_H`. `W(A₂) = S₃` commutes with `Q_X` and fixes neither `(5,2,8)/(5,3,7)` nor the `14` Yukawas) |
| **Test 3: `E₁₀` vs `II_{25, 1} = Λ₂₄ ⊕ U`, BKL Collapse, `E₄` Gluing, and Borcherds Identity** | `E₁₀` has timelike `ρ² = −1,240 < 0` and finite covolume (`9` finite vertices + `1` `E₉` cusp), collapsing cleanly by modulus freezing (`10 → 8 → 6 → 5` walls). `II_{25, 1} = Λ₂₄ ⊕ U` has Conway's null `ρ² = 0`, `N₂(Λ₂₄) = 0`, `N₄(Λ₂₄) = 196,560`, exact `D₄`-triality gluing `E₄ = Θ_{D₄}² + 3 Θ_{D₄, s}²`, and Borcherds' denominator identity for `j(p) − j(q)` | `ρ_{E₁₀} = [30, 61, 93, 126, 160, 195, 231, 153, 76, 115]`, `ρ² = −1,240`. `𝒢₂₄`: `4,096` words `(1, 759, 2576, 759, 1)`. `det(G_{Λ₂₄}) = +1`, `N₄ = 1104 + 97152 + 98304 = 196,560`. `E₄ = Θ_{D₄}² + 3 Θ_{D₄, s}²` exact through `q⁸`. Borcherds product `= j(p) − j(q)` exact through `p⁴ q⁴` (`0` errors) | **EXACT LATTICE AND MODULAR CLOSURE WITH HONEST SUPERPOTENTIAL GAP** (`E₄` and `j = E₄³/η²⁴` arise directly from `D₄ ⊕ D₄ ⊂ E₈` and `II_{25, 1}`, whereas `η⁻⁶ = Δ⁻¹/⁴` is a 4D `N = 1` Kähler-weight `-3` factor (`6` compact modes, not `24`) and neither `E₁₀` nor `II_{25, 1}` fixes the discrete flux polynomial `1 + 6u + 10u²`) |

---

## Test 1 Exact Isometric Embedding of `{3, 3, 3, 4, 3}` in `E₁₀ = II_{9, 1}` and `II_{25, 1}`

### 1A Unimodular Cartan Matrix `G_{E₁₀}` and Explicit Isomorphism `E₁₀ ≅ E₈ ⊕ U`

Indexing the `T_{2, 3, 7}` Dynkin diagram of `E₁₀` with spine `α₀ − α₁ − α₂ − α₃ − α₄ − α₅ − α₆ − α₇ − α₈` and branch node `α₉` attached to `α₆` (`E₈` on `α₂..α₉`, affine `E₉ = E₈^{(1)}` on `α₁..α₉`), exact Bareiss elimination and Jacobi diagonalization give:

- `det(G_{E₁₀}) = −1`, all `10` diagonal entries equal to `+2` (even unimodular), exact signature `(9, 1)` (`9` positive eigenvalues, `1` negative eigenvalue).
- Let `δ = (0, 1, 2, 3, 4, 5, 6, 4, 2, 3)` be the affine `E₉` null vector (`⟨δ, δ⟩ = 0`, `⟨δ, α_i⟩ = 0` for `i = 1..9`, `⟨δ, α₀⟩ = −1`) and `f = −α₀ − δ = (−1, −1, −2, −3, −4, −5, −6, −4, −2, −3)` (`⟨f, f⟩ = 0`, `⟨δ, f⟩ = +1`, `⟨f, α_i⟩ = 0` for `i = 2..9`).
- Forming the `10 × 10` unimodular matrix `P = [e₂, e₃, e₄, e₅, e₆, e₇, e₈, e₉, δ, f]` yields `det(P) = +1` and exact block diagonalization:

$$P^T G_{E_{10}} P = G_{E_8} \oplus \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} = G_{E_8} \oplus U.$$

### 1B Even-Unimodular Reflection-Norm Obstruction

For any even unimodular lattice `L = L^*` (including `E₈`, `II_{9, 1} = E₁₀`, and `II_{25, 1}`), a reflection `s_r(x) = x − (2 ⟨x, r⟩ / r²) r` across a primitive positive-norm vector `r ∈ L` preserves `L` if and only if `2 ⟨L, r⟩ ⊆ r² ℤ`. Unimodularity forces `⟨L, r⟩ = ℤ`, hence `r² | 2`. Because `L` is even, **`r² = 2` is the sole allowed norm for any single reflection in `O⁺(II_{9, 1})`**.

Consequently, the norm-4 roots `r₄` and `r₅` of `{3, 3, 3, 4, 3}` (`G_v` diagonal `[2, 2, 2, 2, 4, 4]`) cannot lift to single codimension-1 reflections (`det = −1`) inside `O⁺(II_{9, 1})`. Explicitly, for `r₄ = (0, 0, 0, 0, 2, 0, 0, 0 | 0, 0) ∈ E₈ ⊕ U` and the spinor vector `y = (½, ½, ½, ½, ½, ½, ½, ½ | 0, 0) ∈ E₈ ⊕ U`, `⟨y, r₄⟩ = 1` is odd, so `s_{r₄}(y) = y − ½ r₄` has one negative entry and leaves `E₈ ⊕ U`.

### 1C Exact Folded-Weyl Embedding `Γ_{33343} ↪ W(E₁₀)` Through `E₆^{++} = T_{3, 3, 4}`

Although single norm-4 reflections do not exist in `O⁺(II_{9, 1})`, `{3, 3, 3, 4, 3}` lifts **exactly** into the Weyl group `W(E₁₀) ⊂ O⁺(II_{9, 1}) ⊂ GL(10, ℤ)` via `ℤ₂` diagram folding of the rank-8 over-extended hyperbolic root system `E₆^{++} = T_{3, 3, 4}`!

Inside `E₈ ⊕ U`, take the `8` norm-2 real roots of `E₁₀`:

| Parent Root | Coordinates in `E₈ ⊕ U` | Exact Integer Vector in `E₁₀` Simple-Root Basis `α₀..α₉` |
| :--- | :--- | :--- |
| `γ₀` | `(1, −1, 0, 0, 0, 0, 0, 0 \| 0, 0)` | `[0, 0, 0, 0, 0, 0, 0, 0, 1, 0]` (`= α₈`) |
| `γ₁` | `(0, 1, −1, 0, 0, 0, 0, 0 \| 0, 0)` | `[0, 0, 0, 0, 0, 0, 0, 1, 0, 0]` (`= α₇`) |
| `γ₂` | `(0, 0, 1, −1, 0, 0, 0, 0 \| 0, 0)` | `[0, 0, 0, 0, 0, 0, 1, 0, 0, 0]` (`= α₆`) |
| `γ₃` | `(0, 0, 0, 1, −1, 0, 0, 0 \| 0, 0)` | `[0, 0, 0, 0, 0, 1, 0, 0, 0, 0]` (`= α₅`) |
| `α₄` | `(0, 0, 0, 0, 1, 1, 0, 0 \| 0, 0)` | `[0, 0, 1, 2, 2, 2, 3, 2, 1, 2]` |
| `β₄` | `(0, 0, 0, 0, 1, −1, 0, 0 \| 0, 0)` | `[0, 0, 0, 0, 1, 0, 0, 0, 0, 0]` (`= α₄`) |
| `α₅` | `(−½, −½, −½, −½, −½, −½, −½, −½ \| 1, 0)` | `[0, 1, 0, 0, 0, 0, 0, 0, 0, 0]` (`= α₁`) |
| `β₅` | `(−½, −½, −½, −½, −½, +½, −½, +½ \| 0, −1)` | `[1, 1, 1, 1, 0, 0, 0, 0, 0, 0]` |

These `8` norm-2 roots satisfy `⟨α₄, β₄⟩ = ⟨α₅, β₅⟩ = 0` and reproduce the exact `T_{3, 3, 4} = E₆^{++}` Cartan matrix (`det = −3`, signature `(7, 1)`). Their exact orthogonal complement inside `II_{9, 1}` is **`A₂ = SU(3)_F`** (`det = +3`, glue index `[II_{9, 1} : E₆^{++} ⊕ A₂] = 3`), spanned by:

- `μ₁ = (0, 0, 0, 0, 0, 0, 1, 1 | 0, 1) = [−1, −1, −1, −3, −4, −5, −6, −4, −2, −3]`
- `μ₂ = (0, 0, 0, 0, 0, 0, 1, −1 | −1, 0) = [0, −1, −2, −3, −3, −3, −3, −2, −1, −1]`

Now fold the two symmetric legs of `E₆^{++}` by setting `r_i = γ_i` (`i = 0..3`), `r₄ = α₄ + β₄`, and `r₅ = α₅ + β₅`. This gives the explicit `10 × 6` integer embedding matrix `M_{E₁₀} ∈ ℤ^{10 × 6}` (rows `α₀..α₉`, columns `r₀..r₅`):

$$M_{E_{10}} = \begin{pmatrix}
0 & 0 & 0 & 0 & 0 & 1 \\
0 & 0 & 0 & 0 & 0 & 2 \\
0 & 0 & 0 & 0 & 1 & 1 \\
0 & 0 & 0 & 0 & 2 & 1 \\
0 & 0 & 0 & 0 & 3 & 0 \\
0 & 0 & 0 & 1 & 2 & 0 \\
0 & 0 & 1 & 0 & 3 & 0 \\
0 & 1 & 0 & 0 & 2 & 0 \\
1 & 0 & 0 & 0 & 1 & 0 \\
0 & 0 & 0 & 0 & 2 & 0
\end{pmatrix}.$$

Direct exact `bigint` checks confirm:
1. **Exact isometric primitive embedding:** `M_{E₁₀}ᵀ G_{E₁₀} M_{E₁₀} = G_v({3, 3, 3, 4, 3})` (`det = −4`, signature `(5, 1)`), and the `gcd` of its `6 × 6` minors is `1` (`im(M_{E₁₀})` is strictly primitive in `II_{9, 1}`).
2. **Exact lifted `GL(10, ℤ)` generators inside `W(E₁₀)`:** Defining `R_i = s_{γ_i}` (`i = 0..3`, `det = −1`) and the commuting orthogonal reflection products `R₄ = s_{α₄} s_{β₄}`, `R₅ = s_{α₅} s_{β₅}` (`det = +1`):
   - Every single root among the `8` parent roots and `4` `D₄` roots below reduces constructively to a simple root `α_j` of `E₁₀` via explicit words in the `10` simple reflections `S₀..S₉` (maximum descent word length `42`), proving `R₀..R₅ ∈ W(E₁₀)` without invoking external classification theorems.
   - All six satisfy `R_iᵀ G_{E₁₀} R_i = G_{E₁₀}`, `R_i² = I₁₀`, exact equivariance `R_i M_{E₁₀} = M_{E₁₀} s_i`, and all `15` Coxeter braid orders `[3, 3, 3, 4, 3]` globally on all of `ℤ¹⁰`.

### 1D Exact Transverse Complement `V_⊥ = D₄` and Global `S₃` 3-Coloring Mechanism

Computing `V_⊥ = ({3, 3, 3, 4, 3})^⊥ ∩ II_{9, 1}` directly gives the exact parametrization in `E₈ ⊕ U`:

$$w(a, b, c, d) = (0, 0, 0, 0, 0, a, c - d, b \mid d, c), \qquad a + b + c + d \in 2\mathbb{Z}, \qquad w^2 = a^2 + b^2 + c^2 + d^2.$$

This is **uniquely isometric to the 24-cell root lattice `D₄`** (`det = +4`, signature `(4, 0)`, primitive in `II_{9, 1}`, glue index `[II_{9, 1} : V ⊕ D₄] = 4`, exactly `24` norm-2 roots `Φ_⊥`). Because `D₄` is the unique even positive-definite rank-4 lattice of determinant `4`, every primitive isometric embedding of `{3, 3, 3, 4, 3}` into `II_{9, 1}` has transverse complement uniquely isometric to `D₄`. Note that `d₃ = −α₀` (the over-extended gravitational root of `E₁₀`) sits directly as a simple root of `V_⊥ = D₄`.

Two structural identities lock `V_⊥ = D₄` to the physics of `{3, 3, 3, 4, 3}`:
1. **Exact folding involution `σ ∈ W(D₄) ⊂ W(E₁₀)`:** Multiplying the reflections across four mutually orthogonal `D₄` roots `(1, ±1, 0, 0)` and `(0, 0, 1, ±1)` yields `σ = −I_{D₄} ∈ W(D₄) ⊂ W(E₁₀)` (`σ² = I₁₀`, `det σ = +1`). It commutes with all six `R₀..R₅`, swaps `α₄ ↔ β₄` and `α₅ ↔ β₅`, acts as `−I₄` on `D₄`, and has exact fixed sublattice `Fix(σ) ∩ II_{9, 1} = im(M_{E₁₀}) = {3, 3, 3, 4, 3}`.
2. **Transverse `D₄ ⊃ A₂ ⊕ A₂(2)` and global `S₃` 3-coloring:** Inside `V_⊥ = D₄`, `A₂ = SU(3)_F` (`det = 3`) is orthogonally paired (index `3`) with `A₂(2) = span(α₄ − β₄, α₅ − β₅)` (`det = 12`). All six generators `R₀..R₅` act as `+I₂` on `A₂ = SU(3)_F`, while on `A₂(2)` they generate an exact order-6 `S₃` group (`R₀..R₃ = id`, `R₄ = s_{α₄ − β₄}`, `R₅ = s_{α₅ − β₅}`), reproducing our canonical global 3-coloring homomorphism `φ : Γ_{33343} ↠ S₃` identically. Furthermore, the chiral `Spin(10)` Weyl subgroup `W(D₅) = ⟨R₀, R₁, R₂, R₃, R₄ R₃ R₄⟩` acts trivially (`+I₄`) on all of `D₄`.

### 1E Complete 4-Tier Nested Totally Geodesic Chain

Lifting our index-1 `{3, 4, 3, 4}` generators from `v₀^⊥ ⊂ {3, 3, 3, 4, 3}` directly into `W(E₁₀)` (`T₀..T₃ = R₂..R₅`, `T₄ = W R₁ W⁻¹` with `W = R₁ R₀ R₂ R₃ R₄ R₃ R₂`) and embedding `E₁₀ = E₈ ⊕ U` as a direct summand of `II_{25, 1} = E₈ ⊕ U ⊕ E₈ ⊕ E₈` (`det = −1`, signature `(25, 1)`) establishes the exact totally geodesic chain:

| Level | Lattice / Coxeter Group | Space | Rank | `det(G)` | Orthogonal Complement in `E₁₀` or `II_{25, 1}` | Glue Index |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| `1` | `{3, 4, 3, 4}` (4D 24-cell) | `ℍ⁴` | `5` | `−8` | `D₄ ⊕ A₁` in `E₁₀` (`det = +8`, `26` roots) | `8` |
| `2` | `{3, 3, 3, 4, 3}` (5D 5-orthoplex) | `ℍ⁵` | `6` | `−4` | `D₄` in `E₁₀` (`det = +4`, `24` roots) | `4` |
| `3` | `E₆^{++} = T_{3, 3, 4}` (over-extended `E₆`) | `ℍ⁷` | `8` | `−3` | `A₂ = SU(3)_F` in `E₁₀` (`det = +3`, `6` roots) | `3` |
| `4` | `E₁₀ = II_{9, 1} = E₈ ⊕ U` | `ℍ⁹` | `10` | `−1` | `E₈ ⊕ E₈` in `II_{25, 1}` (`det = +1`, `480` roots) | `1` |
| `5` | `II_{25, 1} ≅ E₈^{\oplus 3} ⊕ U ≅ Λ₂₄ ⊕ U` | `ℍ²⁵` | `26` | `−1` | trivial (ambient even unimodular parent) | `1` |

---

## Test 2 `E₈ ⊃ E₆ × SU(3)_F` Exact 240-Root Decomposition and `E₁₀` Higher-Level Audit

### 2A Explicit 240-Root Decomposition and Separation of `U(1)_ψ` from `U(1)_X`

Enumerating all `240` norm-2 roots of `E₈` (`112` integer `D₈` roots `(±1, ±1, 0⁶)` plus `128` half-integer spinor roots `(±½)⁸` with even minus count) and placing `A₂ = SU(3)_F` on `x₆ + x₇ + x₈ = 0` (`β₁ = e₆ − e₇`, `β₂ = e₇ − e₈`, `det = 3`) with `E₆ = A₂^⊥` (`x₆ = x₇ = x₈`, `det = 3`) produces the exact partition:

- **`E₆` (`72` roots, `78 = 72 + 6` adjoint):** `40` `D₅ = Spin(10)` roots (`Q_ψ = 0`), `16` conjugate spinor roots (`16̄`, `Q_ψ = +3`), and `16` spinor roots (`16`, `Q_ψ = −3`).
- **`A₂ = SU(3)_F` (`6` roots, `8 = 6 + 2` adjoint):** `±(e₆ − e₇)`, `±(e₇ − e₈)`, `±(e₆ − e₈)`.
- **`(27, 3)` (`81` roots) and `(27̄, 3̄)` (`81` roots):** Each of the three generations `a ∈ {6, 7, 8}` decomposes identically under `Spin(10) × U(1)_ψ` (where `Q_ψ = −2(x₆ + x₇ + x₈)`) as:

$$27 = 16_{+1} \oplus 10_{-2} \oplus 1_{+4}, \qquad \mathrm{Tr}_{27}(Q_\psi) = 16(1) + 10(-2) + 1(4) = 0, \qquad \mathrm{Tr}_{27}(Q_\psi^3) = 16 - 80 + 64 = 0.$$

A critical distinction emerges immediately when comparing `E₆` to our 5-orthoplex `U(1)_X` bulk flux:
- **`U(1)_ψ`** (`Q_ψ = −2(x₆ + x₇ + x₈)`) is the Cartan generator of `E₆ ⊃ Spin(10) × U(1)_ψ`. It is uniform (`+1`) across the entire `16_L` spinor and separates `16_L`, `10_H`, and `1_S` inside `27`.
- **`U(1)_X`** (`Q_X = 2(x₁ + x₂ + x₃ − x₄ − x₅)`) is the Cartan generator of `Spin(10) ⊃ SU(5) × U(1)_X`, already present inside one 5-orthoplex cell without invoking `E₆`. It satisfies **`⟨Q_ψ, Q_X⟩ = 0`**, decomposes `16 = 10_{+1} ⊕ 5̄_{-3} ⊕ 1_{+5}` and `10 = 5_{-2} ⊕ 5̄_{+2}`, and satisfies all gauge anomaly traces `Tr(X) = Tr(X³) = Tr(T_{3L}² X) = Tr(Y² X) = 0`.

### 2B Exact `E₆` Freudenthal Cubic Invariant `27³ → 1` and Bare `E₈` Antisymmetry

Counting all root triples `(α, β, γ) ∈ 27_6 × 27_7 × 27_8` satisfying `α + β + γ = 0` directly in `E₈` gives:
- **`240` ordered `(16, 16, 10_H)` Yukawa root triples** (`80` per Higgs-generation slot, corresponding to `40` unordered triangles in the single `27` cubic invariant `I₃(27)`).
- **`30` ordered `(10_H, 10_H, 1_S)` singlet-Higgs root triples** (`10` per singlet slot, corresponding to `5` unordered triangles).
- **Total: `270 = 6 × 45` ordered triples**, matching the `45` tritangent planes of a cubic surface (`27` lines, `45` triangles).
- **Exact flavor antisymmetry obstruction:** Testing all triples `(α, β, γ)` with `α, β ∈ 27_6` (same generation) and `γ ∈ 27_c` (`c ∈ {6, 7, 8}`) yields **`0` solutions**. Because the `E₈` bracket `(27, 3) × (27, 3) → (27̄, 3̄)` contracts `SU(3)_F` via `ε_{abc}`, the bare `E₈` Yukawa coupling `ε_{abc} 16_a 16_b 10_{H, c}` is strictly antisymmetric in generation indices and forces `Y_{33} = 0` until `SU(3)_F` is broken by symmetric `6̄` Higgs/flavon states or modular forms.

### 2C `120_H` and `126̄_H` Absence in `E₈` vs Real Roots at `E₁₀` Level `ℓ_{E₉} = 1`

In `E₈`, every root `α` has `‖α‖² = 2`, so its `Spin(10) = ℝ⁵` weight projection satisfies `‖α|_{D₅}‖² ≤ 2`. Because the highest weights of `120_H` (`(1, 1, 1, 0, 0)`) and `126̄_H` (`(1, 1, 1, 1, −1)`) have squared norms `3 > 2` and `5 > 2`, **neither `120_H` nor `126̄_H` can exist inside the `248` adjoint of `E₈`**.

Moving from `E₈` to the hyperbolic Kac-Moody algebra `E₁₀` resolves this norm ceiling at level `ℓ_{E₉} = n₀ = 1` (the basic affine `E₉` highest-weight module `L(Λ₀)`, whose verified `q`-character is `Θ_{E₈}(q)/η(q)⁸ = 1 + 248 q + 4,124 q² + 34,752 q³ + 213,126 q⁴ + 1,057,504 q⁵ + ...`):

| `E₁₀` Level and Depth | `Spin(10) × SU(3)_F` Multiplet | Parent `E₈` Irrep | `‖x‖²_{E₈}` | `(u, v)` in `U` | `E₁₀` Norm `γ² = ‖x‖² + 2uv` | `Q_ψ` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `ℓ = 1, d = 2` | `(120_H, 3)` | `3,875` | `4` | `(1, −1)` | **`+2` (real root)** | **`−2`** |
| `ℓ = 1, d = 2` | `(10_H, 6̄)` (flavor-symmetric!) | `3,875` | `4` | `(1, −1)` | **`+2` (real root)** | **`−2`** |
| `ℓ = 1, d = 3` | `(126̄_H, 3)` | `30,380` | `6` | `(2, −1)` | **`+2` (real root)** | **`−2`** |
| `ℓ = 1, d = 4` | `(126̄_H, 6̄)` (flavor-symmetric!) | `27,000` | `8` | `(3, −1)` | **`+2` (real root)** | **`−2`** |

The `E₈` weight `x = (1, 1, 1, 1, −1, −1, 1, 1)` of `(126̄_H, 6̄)` lies in the `W(E₈)` orbit of the dominant weight `2 θ_{E₈} = 2 ω₈` (`‖x‖² = 8`), generating the `27,000` irrep in `Sym²(248) = 1 ⊕ 3,875 ⊕ 27,000` at `E₉` depth `d = 4`. All four multiplets needed for realistic `Spin(10)` flavor closure appear as **exact real roots (`γ² = +2`) of `E₁₀`** carrying the exact `Q_ψ = −2` charge required to contract with `16_{+1} × 16_{+1}`. Under the complementary Damour-Henneaux-Nicolai `SL(10)` (`A₉`) grading by the branch node `α₉`, exact root enumeration confirms `ℓ_{A₉} = 0`: `45` positive `A₉` roots (`GL(10)` metric), `ℓ_{A₉} = 1`: `120` real roots (`Λ³(10)` 3-form), `ℓ_{A₉} = 2`: `210` real roots (`Λ⁶(10)` 6-form), and `ℓ_{A₉} = 3`: `360` real roots plus `10` null roots of multiplicity `8` (`360 + 80 = 440`, the `(8, 1)` dual graviton).

### 2D Brutal Honesty Audit of What `E₈ / E₁₀` Does and Does Not Fix

| Question | Fixed by `E₈ / E₁₀`? | Exact Reason |
| :--- | :---: | :--- |
| Why `Spin(10)`, `U(1)_ψ`, `U(1)_X`, and `SU(3)_F` coexist | **YES** | All sit inside `E₈ ⊂ E₁₀` (`248 = (78,1) ⊕ (1,8) ⊕ (27,3) ⊕ (27̄,3̄)`), and `E₆^{++} ⊕ A₂ ⊂ E₁₀` embeds `{3,3,3,4,3}` directly |
| Why `16_L` and `10_H` share a multiplet and Yukawa coupling | **YES** | `27 = 16_{+1} ⊕ 10_{-2} ⊕ 1_{+4}` with exact `45`-triangle Freudenthal cubic invariant `I₃(27)` |
| Why `120_H`, `126̄_H`, and symmetric `6̄` Higgs states exist in the root lattice | **PARTIAL** | Absent in `E₈`, present as real roots at `E₁₀` level `ℓ = 1` (`d = 2, 3, 4`), but accompanied by huge exotic irreps (`54, 210, 3875, 27000, 30380, ...`) and infinitely many imaginary roots with no mass-splitting mechanism inside `E₁₀` alone |
| Chiral `3 × 16_L` without mirror `3 × 16̄_R` | **NO** | `248` is real (`(27,3) ⊕ (27̄,3̄)`), so chiral projection still requires an external orbifold/boundary condition |
| `U(1)_X` bulk-flux slope `(5, 2, 8)` vs `(5, 3, 7)` | **NO** | `W(A₂) = S₃` commutes identically with `Q_X` (`0` discrepancy across all `6 × 240` root actions) and our `(w^n, w^n, 1)` profile breaks `S₃ → S₂ × 1` |
| The `14` dimensionless `O(1)` Yukawas or locked `+τ_{1610}` | **NO** | Continuous Yukawa ratios and the quadratic flux polynomial `1 + 6u + 10u²` are not constrained by `E₈` or `E₁₀` root geometry |

---

## Test 3 Weyl Vectors and Borcherds Modular Forms

### 3A Timelike `E₁₀` Weyl Vector and Finite-Covolume BKL Collapse

Inverting the unimodular matrix `G_{E₁₀}` over exact `bigint` yields the unique Weyl vector `ρ_{E₁₀} = −G_{E₁₀}⁻¹ (1, …, 1)ᵀ` satisfying `⟨ρ_{E₁₀}, α_i⟩ = −1` for all `i = 0..9`:

$$\rho_{E_{10}} = (30,\, 61,\, 93,\, 126,\, 160,\, 195,\, 231,\, 153,\, 76,\, 115), \qquad \rho_{E_{10}}^2 = -1240 < 0.$$

This matches the Freudenthal-de Vries strange formula identically: in `E₈ ⊕ U`, `ρ_{E₁₀} = (−ρ_{E₈} | 31, −30)`, giving `‖ρ_{E₈}‖² + 2(31)(−30) = (30/12)(248) − 1,860 = 620 − 1,860 = −1,240`. Because `ρ_{E₁₀}` is strictly timelike, it sits at an interior point of `ℍ⁹` equidistant from all `10` walls of the fundamental Coxeter simplex `Δ_{E₁₀}`.

Checking all `10` fundamental simplex vertices `w_k = −G_{E₁₀}⁻¹ e_k` (`w_k² = (G_{E₁₀}⁻¹)_{kk} = −det(G_{E₁₀} \ {k})`) proves finite covolume (`vol(ℍ⁹ / W(E₁₀)) < ∞`) directly by Vinberg's criterion:
- **`k = 0` (`E₉ = E₈^{(1)}`, affine):** `w₀² = 0` (the single ideal parabolic cusp `δ`).
- **`k = 1..9` (all finite spherical subdiagrams):** `w_k² = [−2, −6, −12, −20, −30, −42, −18, −4, −10]`, all strictly timelike (`< 0`).

Freezing transverse moduli in `V_⊥ = D₄` collapses the `10`-wall `E₁₀` cosmological BKL billiard cleanly through a chain of finite-covolume hyperbolic sub-billiards:
1. **`E₁₀ = II_{9, 1}`** (`ℍ⁹`, `10` walls, `9` finite vertices + `1` `E₉` cusp, `ρ² = −1,240`).
2. Freeze `2` `A₂ = SU(3)_F` moduli → **`E₆^{++} = T_{3, 3, 4}`** (`ℍ⁷`, `8` walls, `7` finite vertices + `1` `E₆^{(1)}` cusp, finite covolume verified).
3. Freeze `2` `A₂(2)` folding moduli (imposing `σ = −I_{D₄}`) → **`{3, 3, 3, 4, 3}`** (`ℍ⁵`, `6` walls, `5` finite vertices + `1` `F̃₄` cusp, finite covolume).
4. Freeze `1` `A₁ = r₀` edge-bisector modulus → **`{3, 4, 3, 4}`** (`ℍ⁴`, `5` walls, `4` finite vertices + `1` `C̃₃` cusp, finite covolume).

### 3B Binary Golay Code `𝒢₂₄` and Conway Null Weyl Vector in `II_{25, 1}`

Constructing the extended binary Golay code `𝒢₂₄ = [I₁₂ | A]` via the `𝔽₁₁` Paley non-residue set `{0, 2, 6, 7, 8, 10}` and enumerating all `4,096` codewords confirms it is doubly even, self-dual, and has exact weight enumerator `1 + 759 y⁸ + 2,576 y¹² + 759 y¹⁶ + y²⁴`.

From its generator rows `g₁..g₁₁`, the upper-triangular `24 × 24` scaled basis (`row 0 = (1^{23}, −3)`, `rows 1..11 = 2 g_k`, `rows 12..22 = 4(e_j + e₂₃)`, `row 23 = 8 e₂₃`) has determinant `2^{36} = 8^{12}`, giving exact integer Leech Gram matrix `G_{Λ₂₄} = (1/8) B Bᵀ`:
- **`det(G_{Λ₂₄}) = +1`**, all `24` diagonal entries even, strictly positive definite (`24` positive eigenvalues, `λ_min = 0.001656`).
- **Zero norm-2 roots (`N₂(Λ₂₄) = 0`) proven directly:** minimum nonzero Golay weight `8` forces every nonzero even-class vector to have `∑ v_i² ≥ 32`, and every codeword weight `w ∈ {0, 8, 12, 16, 24}` gives `2w − 24 ≡ 0 (mod 8) ≠ 4 (mod 8)`, ruling out `(±1)^{24}` in the odd class and forcing `∑ v_i² ≥ 9 + 23 = 32` (`norm² ≥ 4`).
- **Exact minimal norm-4 shell:** `1,104` (`(±4)² 0^{22}`) `+ 97,152` (`759 × 128` octads) `+ 98,304` (`24 × 4,096` odd vectors) `= 196,560`, with all `759` octad vectors and representative shape-1 and shape-3 vectors verified to lie in the integer span of `B`.

Forming `II_{25, 1} = Λ₂₄ ⊕ U` (`det = −1`, signature `(25, 1)`), Conway's Weyl vector `ρ_{25, 1} = (0 | 0, −1)` is **strictly null (`ρ_{25, 1}² = 0`)** in sharp contrast to `E₁₀`'s timelike `ρ_{E₁₀}² = −1,240`. Every Leech root `r_λ = (λ | 1, 1 − λ²/2)` (`λ ∈ Λ₂₄`) satisfies `r_λ² = 2`, `⟨ρ_{25, 1}, r_λ⟩ = −1`, and:

$$\langle r_\lambda, r_\mu \rangle = 2 - \frac{1}{2}\|\lambda - \mu\|^2 \le 0,$$

explicitly verified across minimal (`‖λ − μ‖² = 4 → 0`), dodecad (`6 → −1`), and norm-8 (`8 → −2`) Leech pairs, confirming that `Λ₂₄` is literally the cusp horosphere of `II_{25, 1}`.

### 3C Exact `D₄` Triality Gluing `E₄ = Θ_{D₄}² + 3 Θ_{D₄, s}²` and Borcherds Denominator Identity

Direct lattice shell enumeration establishes:
1. **`E₈` shells match `E₄(τ)`:** Enumerating `E₈` shells `n = 0..3` yields `[1, 240, 2160, 6720]`, matching `E₄(τ) = 1 + 240 ∑ σ₃(n) qⁿ` identically.
2. **Two 24-cell `D₄` horospheres glue via `Spin(8)` triality to `E₈`:** Enumerating `D₄` (`Θ_{D₄}(q) = 1 + 24 q + 24 q² + 96 q³ + 24 q⁴ + 144 q⁵ + 96 q⁶ + 192 q⁷ + 24 q⁸ + ...`) and all three cosets `D₄ + v`, `D₄ + s`, `D₄ + c` (all identically equal by `Spin(8)` triality to `Θ_{D₄, s}(q) = 8 q^{1/2} + 32 q^{3/2} + 48 q^{5/2} + 64 q^{7/2} + 104 q^{9/2} + 96 q^{11/2} + 112 q^{13/2} + 192 q^{15/2} + ...`) verifies term-by-term through `q⁸`:

$$E_4(\tau) = \Theta_{E_8}(\tau) = \Theta_{D_4}(\tau)^2 + 3\,\Theta_{D_4, s}(\tau)^2.$$

3. **Exact `bigint` modular identities and Borcherds denominator identity:**
   - `Δ(τ) = η(τ)²⁴ = q ∏ (1 − qⁿ)²⁴ = q − 24 q² + 252 q³ − 1,472 q⁴ + 4,830 q⁵ − 6,048 q⁶ − 16,744 q⁷ + ...`
   - `Θ_{Λ₂₄}(τ) = E₄(τ)³ − 720 Δ(τ) = 1 + 0 q + 196,560 q² + 16,773,120 q³ + 398,034,000 q⁴ + 4,629,381,120 q⁵ + ...`
   - `j(τ) − 744 = E₄(τ)³/Δ(τ) − 744 = q⁻¹ + 0 + 196,884 q + 21,493,760 q² + 864,299,970 q³ + 20,245,856,256 q⁴ + ...`
   - **Borcherds product identity verified with `0` errors through `p⁴ q⁴`:**

$$p^{-1} \prod_{\substack{m > 0 \\ n \ge -1}} \bigl(1 - p^m q^n\bigr)^{c(mn)} = j(p) - j(q).$$

4. **Honest relation to our superpotential `W = S P(u) / η(τ)⁶`:** While `E₄(τ)` arises directly from gluing two `D₄` 24-cell horospheres into `E₈` and `j(τ) = E₄(τ)³/Δ(τ)` governs the `II_{25, 1} = Λ₂₄ ⊕ U` Borcherds denominator identity, the Dedekind factor `η(τ)⁻⁶ = Δ(τ)⁻¹/⁴` in `W = S (1 + 6u + 10u²) / η(τ)⁶` carries modular weight `−3` (matching `6 = 24/4` real compact coordinates and 4D `N = 1` Kähler invariance `K = −3 ln(2 Im τ)`), NOT the `24`-oscillator weight `−12` factor `η(τ)⁻²⁴` of bosonic `II_{25, 1}` directly. Moreover, neither `E₁₀` nor `II_{25, 1}` uniquely forces the specific quadratic polynomial `P(u) = 1 + 6u + 10u²` that locks `+τ_{1610}`.
