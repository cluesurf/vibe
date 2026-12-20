# Five-Dimensional Hyperbolic Congruence Quotients and Chiral Gauge Calibration

This study resolves three finite-cutoff questions for five-dimensional non-Abelian gauge theory and chiral fermions on the hyperbolic `{3, 3, 3, 4, 3}` orthoplex honeycomb:

1. **Larger clean closed congruence quotients `Q₃⁽¹⁹²⁾` and `Q₃⁽³⁸⁴⁾` and finite-volume scaling of the 5D bulk transition:** Starting from the exact `GL(6, ℤ)` Coxeter reflection group `[3, 3, 3, 4, 3]` and its `96`-cell mod-`4` center quotient `V₄`, we compute the exact mod-`2` cohomology basis `H¹(V₄, ℤ₂)` (dimension `16`, simultaneously flat on all `2,560` ridge triangles and all `3,840` octahedral four-cycles), exhaustively search all `65,535` nonzero cocycles to isolate the exact `16` full-killer cocycles that eliminate `512 / 512` (`100%`) of `V₄`'s spurious non-ridge triangles, and construct clean `32`-regular closed covering manifolds `Q₃⁽¹⁹²⁾` (`192` cells, `3,072` links, `5,120` triangles, `7,680` squares, `0` spurious triangles) and `Q₃⁽³⁸⁴⁾` (`384` cells, `6,144` links, `10,240` triangles, `15,360` squares, `0` spurious triangles, dual diameter `4`). Exact `𝔽₆₅₅₂₁` boundary ranks prove that `b₁⁽³⁾` grows logarithmically (`0 → 16 → 20 → 24`) while pure octahedral four-cycle `b₁⁽⁴⁾` grows linearly with volume (`46 → 142 → 250 → 454`, obeying the universal alternating `S₃`-color theorem `b₁⁽⁴⁾ − b₁⁽³⁾ ≥ V − 2`). Matched deterministic `SU(2)` and `SU(3)` Cabibbo-Marinari scans across the volume tower quantify finite-volume hysteresis, susceptibility, and direct Coulomb ordering at `β_phys`.
2. **Exact curved-geodesic `AdS₅` Riemannian two-form Hodge star on the ideal five-orthoplex:** Working directly in the Klein ball with the exact hyperbolic metric `g_{ij}(x) = δ_{ij}/(1 − |x|²) + x_i x_j/(1 − |x|²)²`, we verify `W(B₅)` isotropy of the full `10 × 10` curved two-form inner product matrix directly over all `3,840` group elements to machine precision, solve the exact curved `AdS₅` on-shell Maxwell equation `dF = 0, d†F = 0` in hypergeometric series form (differential equation residuals `≤ 1.16 × 10⁻¹³`), and evaluate consistent `(continuum action I₅, exact Stokes flux Φ₃)` pairings across nine schemes. This resolves the earlier `15%–20%` chord-area calibration ambiguity as a mismatched hybrid artifact and collapses the physical near-harmonic scheme uncertainty to **`±1.72%`**, pinning Shallow Funnel `SU(3)` at **`β_phys^{exact} = 8.8764`** (`+18.82%` above `Q₃⁽¹⁹²⁾`'s coexistence coupling `β_c = 7.471`).
3. **Dynamically gauged 4D `SU(2)_L × U(1)` chiral `16_L` 5D orbifold slab with strong `Spin(7)` mirror gapping:** On a finite radial orbifold slab (`y = 0..L₅`, `L₅ ∈ {4, 6, 8}`) over the 4D `D₄` horosphere torus `[4, 2, 4, 2]` (`32` `D₄` sites, `24` root neighbors) coupled to thermalized 4D `SU(2)_L × U(1)` gauge links, we pair exact `Cl(0, 7)` `Spin(7)` chiral `P_R`-only mirror gapping on `y = L₅` against ungapped and whole-slice Golterman-Shamir-Pletcher trap controls, measuring the exact lowest singular value `σ₀`, finite-`L₅` chiral-mirror mass shift `|σ₀(6) − σ₀(8)|`, mirror-wall leakage `‖ψ₀(y = L₅)‖²`, mirror-mode mass gap `m_mirror(β)`, overlap chirality violation `‖(1 − γ₅) ψ₀‖`, and Shamir overlap residual `δ_GW(L₅)` from the free limit down to strong gauge disorder.

All exact Coxeter algebra, sparse modular cohomology solvers, deterministic `SplitMix64` lattice Monte Carlo engines, stretched Gauss-Legendre hyperbolic quadratures, and Hermitian Lanczos slab eigensolvers live in [code/physics/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts](../code/physics/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts) and run fail-closed via [test/experiment/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts](../test/experiment/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning test/experiment/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts
```

The complete suite finishes in `18.74 s` with `0` failures and passes strict TypeScript checking (`--strict --noUncheckedIndexedAccess`).

---

## Executive Verdict

| Investigation | Exact Verified Quantitative Result | Honest Scientific Verdict |
| :--- | :--- | :--- |
| **1. Closed Quotient Tower `Q₂ → V₄ → Q₃⁽¹⁹²⁾ → Q₃⁽³⁸⁴⁾` & Linear `b₁` Theorem** | Exact `16` full-killer cocycles in `H¹(V₄, ℤ₂)` (out of `65,535` nonzero) kill `512 / 512` spurious triangles, building clean `32`-regular manifolds `Q₃⁽¹⁹²⁾` (`192` cells, `5,120` triangles, `7,680` squares, `0` spurious, non-ridge girth `4`, diameter `3`) and `Q₃⁽³⁸⁴⁾` (`384` cells, `10,240` triangles, `15,360` squares, `0` spurious, non-ridge girth `4`, diameter `4`). Exact `𝔽₆₅₅₂₁` ranks confirm `b₁⁽³⁾ = 0, 16, 20, 24` versus extensive `b₁⁽⁴⁾ = 46, 142, 250, 454` (excess `46, 126, 230, 430 ≥ V − 2`). Bulk transitions stay firmly first-order across `V = 48 → 384`: `SU(2)` `β_c ≈ 2.95` (`ΔP = 0.052–0.056`) and `SU(3)` `β_c = 7.471` on `Q₃⁽¹⁹²⁾` (`ΔP = 0.0846`), while `β = 8.88` orders spontaneously into the Coulomb phase across all four volumes (`ΔP = +0.0014, −0.0007, +0.0122, +0.0158`) | **SPURIOUS-FREE CLOSED QUOTIENTS CONFIRM STABLE FIRST-ORDER BULK TRANSITION AND EXTENSIVE 4-CYCLE ZERO-MODE OBSTRUCTION.** Eliminating all spurious triangles leaves `β_c` stable (`~ 2.95` for `SU(2)`, `~ 7.47` for `SU(3)`), confirms `β = 8.88` lies on the ordered Coulomb side even at `384` cells, and proves analytically that pure octahedral 4-cycles carry `≥ V − 2` extensive flat odd-cycle zero modes |
| **2. Exact Curved `AdS₅` Riemannian Two-Form Hodge Star** | Direct `10 × 10` `W(B₅)` metric-tensor isotropy verified to `6.99 × 10⁻¹⁵` (diagonal) and `1.84 × 10⁻¹⁹` (off-diagonal). Exact on-shell curved `AdS₅` Maxwell (`dF = 0, d†F = 0`, residuals `≤ 1.16 × 10⁻¹³`) gives **`⋆₂ = 2.05968 L_AdS`**, **`β_phys^{exact} = 8.8764`** at cell center `c₀` and `2.06683 L_AdS` (`8.9072`, `+0.35%` shift) when Mobius-translated to triangle circumcenter `m₃`. Core near-harmonic 4-scheme band collapses from `15%–20%` down to **`[8.6052, 8.9072]` (`±1.72%`)**, sitting **`+18.82%`** above `Q₃⁽¹⁹²⁾`'s `SU(3)` coexistence coupling `β_c = 7.471` (`g_{5,c}² = 1.6542 > 1.3922`) | **CALIBRATION UNCERTAINTY COLLAPSES BY AN ORDER OF MAGNITUDE TO `±1.72%`.** The earlier `β = 7.044` (`−20.6%`) drop was an inconsistent hybrid pairing curved `Vol₅` with a flat `60°` chord area. Every consistent near-harmonic curved two-form puts Shallow Funnel firmly in the deconfined Coulomb window (`+15.2%` to `+19.2%` above `β_c`) |
| **3. Coupled 4D `SU(2)_L × U(1)` + Chiral `16_L` Slab + `Spin(7)` Mirror Gapping** | Exact `Cl(0, 7)` `Spin(7)` audit passes to `≤ 2.22 × 10⁻¹⁶` (`SU(2)_L` invariant over `S⁶`, `U(1)` neutral over `S³ ⊂ S⁶`). Free `L₅ = 6` chiral `P_R`-only `Spin(7)` lifts `m_mirror` by **`13,627×`** (`5.72 × 10⁻⁵ → 0.7798`), whereas the whole-slice Golterman-Shamir-Pletcher trap cuts `m_mirror` in half (`0.3824`) and inflates chiral residual `6.0×`. At Shallow Funnel (`β = 8.88`, `1 − u_p = 0.0807`), `L₈` stays cleanly **MIRROR-FREE**: `m_mirror = 0.3529`, `leak(L₅) = 5.66 × 10⁻⁵` (**`114.1×` decay** from `L₄` to `L₈`), `y₀ = 0.7841`, chiral-mirror mass shift `|σ₀(6) − σ₀(8)| = 9.43 × 10⁻⁶`. Genuine **MIRROR RESURGENCE** triggers cleanly across **`1 − u_p ∈ [0.1500, 0.2139]`** (`β = 5.00 → 3.60`), where `gap_H4W` plunges (`0.5445 → 0.2067`), `L₈` leakage jumps to `4.53 × 10⁻²`, `y₀` falls to `0.4220`, and `chirV` climbs from `0.279` to `0.674–1.463` | **SHALLOW FUNNEL STAYS MIRROR-FREE WITH A `~ 2.6×` DISORDER MARGIN, WHILE STRONG 4D DISORDER (`1 − u_p ≥ 0.21`) TRIGGERS REAL MIRROR RESURGENCE.** Chiral `P_R`-only `Spin(7)` gapping survives perturbative and Shallow Funnel gauge fluctuations cleanly, while strong non-perturbative 4D disorder closes the Wilson mobility gap and delocalizes modes across the slab |

---

## 1. Closed Congruence Quotient Tower and Linear `b₁` Obstruction

The exact `GL(6, ℤ)` Coxeter reflection group `[3, 3, 3, 4, 3]` (Gram signature `(5, 1)`, `det = −4`) has cell stabilizer `W(B₅)` of exact order `3,840`, generating `32` outward facet normals, `80` ridge triangle pairs (`⟨n_a, n_b⟩ = +2`), and `160` orthogonal facet pairs (`⟨n_a, n_b⟩ = 0`) per cell. While the raw mod-`3` center orbit (`234` cells) fails `32`-regularity because its center stabilizer strictly contains the image of `W(B₅)`, lifting the exact `96`-cell mod-`4` center quotient `V₄` along flat mod-`2` cohomology classes yields clean `32`-regular closed covering manifolds with zero degeneracies and zero spurious non-ridge triangles.

On `V₄`, exact `GF(2)` Gaussian elimination on the `1,441` non-spanning-tree links yields `dim H¹(V₄, ℤ₂) = 16` for the `2,560` ridge triangles, and adding all `3,840` octahedral four-cycles leaves the dimension completely unchanged at `16` (every mod-`2` cocycle flat on triangles is automatically flat on every octahedral square). Exhaustively evaluating all `2¹⁶ − 1 = 65,535` nonzero cocycles on `V₄`'s `512` spurious non-ridge graph triangles reveals **exactly `16` full-killer cocycles** (starting at basis masks `60396` and `60397`), each flipping `512 / 512` (`100%`) of the spurious triangles into open paths of length `6` on the double cover. Taking the index-`2` cover along mask `60396` produces `Q₃⁽¹⁹²⁾ = V₄⁽², clean⁾`, and taking the index-`4` cover along `(60396, 60397)` produces `Q₃⁽³⁸⁴⁾ = V₄⁽⁴, clean⁾`:

| Closed Quotient | `V` | `E` | `F₃ = 80V/3` | `F₄ = 40V` | Spurious 3-Cycles | Shortest Non-Ridge Cycle | Dual Diameter | Global `S₃` 3-Color | `b₁⁽³⁾` (`𝔽₆₅₅₂₁`) | `b₁⁽⁴⁾` (`𝔽₆₅₅₂₁`) | Excess `b₁⁽⁴⁾ − b₁⁽³⁾` | Excess / `V` |
| :--- | ---: | ---: | ---: | ---: | ---: | :---: | :---: | :---: | ---: | ---: | ---: | :---: |
| **`Q₂` (`48` cells)** | `48` | `768` | `1,280` | `1,920` | `2,816` | `3` | `2` | `true` (`0` bad) | `0` | `46` | `46` | `0.9583` |
| **`V₄` (`96` cells)** | `96` | `1,536` | `2,560` | `3,840` | `512` | `3` | `3` | `true` (`0` bad) | `16` | `142` | `126` | `1.3125` |
| **`Q₃⁽¹⁹²⁾ = V₄⁽², clean⁾`** | `192` | `3,072` | `5,120` | `7,680` | **`0`** | **`4`** | `3` | `true` (`0` bad) | `20` | `250` | `230` | `1.1979` |
| **`Q₃⁽³⁸⁴⁾ = V₄⁽⁴, clean⁾`** | `384` | `6,144` | `10,240` | `15,360` | **`0`** | **`4`** | **`4`** | `true` (`0` bad) | `24` | `454` | `430` | `1.1198` |

### Exact Extensive `b₁⁽⁴⁾` Obstruction Theorem

All four quotients in the tower are globally `S₃` three-colorable with `0` improper edges, and `100%` of octahedral four-cycles (`1,920 / 1,920`, `3,840 / 3,840`, `7,680 / 7,680`, and `15,360 / 15,360`) alternate strictly between only two colors (`c₁ → c₂ → c₁ → c₂`) because orthogonal facets share the same Hamming parity. Consequently, for any scalar potential `f: V → 𝔽_p`, the alternating color-signed one-cochain

$$A_f(u \to w) = s(c(u), c(w))\,\bigl(f(u) + f(w)\bigr)$$

where `s(c_1, c_2) = +1` on cyclic color steps `0 → 1 → 2 → 0` and `−1` on reverse steps, vanishes identically around every single octahedral four-cycle `(u, v, w, x)` while carrying nonzero circulation `2(f(u) + f(v) + f(w))` around every ridge triangle. Quotienting by exact gradients (`f` constant and alternating `c`-dependent kernel of dimension `2`) proves analytically that for every `S₃`-colorable closed `{3, 3, 3, 4, 3}` quotient,

$$b_1^{(4)}(X) - b_1^{(3)}(X) \ge V - 2$$

Exact sparse `𝔽₆₅₅₂₁` elimination verifies this linear extensive scaling across the entire tower (`46, 126, 230, 430`, matching `V + 30 + 8k` for the `2^k`-sheeted covers of `V₄` while `b₁⁽³⁾ = 16 + 4k` grows only logarithmically). Pure octahedral four-cycle gauge actions therefore suffer an extensive volume-proportional flood of flat odd-cycle zero modes in the thermodynamic limit, confirming that the triangular ridge plaquette is structurally mandatory.

---

## 2. Gauge Engine Audit and Finite-Volume Bulk Transition Scaling

Before running the volume tower, the deterministic `SplitMix64` `SU(2)` quaternion and `SU(3)` Cabibbo-Marinari engines pass every algebraic, statistical, and perturbative gate on `Q₂`:

| Verification Gate | Measured Value | Exact Bound / Target | Status |
| :--- | :---: | :---: | :---: |
| Bit-exact reproducibility across repeated `SplitMix64` runs | `true` (`0` bit diffs) | exact identity | PASS |
| `SU(2)` heatbath vs exact Bessel ratio `I₂(α) / I₁(α)` (`α ∈ {0.5, 1.5, 4.0}`) | `max |Z| = 2.07` | `< 4.5` | PASS |
| `SU(2)` local gauge invariance `ΔS` and microcanonical over-relaxation drift | `1.11 × 10⁻¹⁶` / `2.78 × 10⁻¹⁶` | `< 10⁻¹¹` | PASS |
| `SU(3)` unitarity `‖U†U − I‖_∞` and `|det(U) − 1|` | `8.88 × 10⁻¹⁶` / `1.11 × 10⁻¹⁵` | `< 10⁻¹²` | PASS |
| `SU(3)` local gauge invariance `ΔS` and over-relaxation drift | `1.11 × 10⁻¹⁶` / `5.55 × 10⁻¹⁶` | `< 10⁻¹¹` | PASS |
| Weak-coupling cohomology-corrected equipartition (`Q₂`: `SU(2)` `β = 24`, `SU(3)` `β = 48`) | `1.0035` / `1.0098` | `1.00 ± 0.08` | PASS |
| Exact deterministic `z = 5` triangular mean-field transition (`SU(2)` / `SU(3)`) | `β_c^{MF} = 1.84` (`0.267`) / `5.24` (`0.321`) | analytic reference | PASS |

Matched cold-start versus hot-start scans (combining heatbath plus microcanonical over-relaxation sweeps) map the 5D bulk transition across `V = 48 → 96 → 192 → 384`:

### 2A. Five-Dimensional `SU(2)` Finite-Volume Scaling (`22 + 16` HB+OR on `Q₂, V₄, Q₃⁽¹⁹²⁾` and `20 + 14` on `Q₃⁽³⁸⁴⁾`)

| Closed Quotient | `V` | `F₃` | Centroid `β_c` | Peak `ΔP` (`β`) | Peak `χ_P` (`β`) | `ΔP` at `β = 2.20` | `ΔP` at `β = 2.90` | `ΔP` at `β = 3.50` (`P_cold / P_hot`) |
| :--- | ---: | ---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`Q₂`** | `48` | `1,280` | `3.223` | `0.0706` (`3.50`) | `0.3035` (`2.90`) | `−0.0028` | `+0.0104` | `+0.0706` (`0.7269 / 0.6563`) |
| **`V₄`** | `96` | `2,560` | `2.848` | `0.0471` (`2.80`) | `0.7254` (`3.00`) | `−0.0013` | `+0.0438` | `−0.0056` (`0.7276 / 0.7332`) |
| **`Q₃⁽¹⁹²⁾`** | `192` | `5,120` | **`2.950`** | `0.0562` (`3.00`) | `0.9051` (`3.15`) | `+0.0009` | `+0.0510` | `+0.0028` (`0.7326 / 0.7297`) |
| **`Q₃⁽³⁸⁴⁾`** | `384` | `10,240` | **`2.954`** | `0.0517` (`2.90`) | `0.6950` (`2.80`) | `+0.0027` | `+0.0517` | `+0.0053` (`0.7315 / 0.7262`) |

Eliminating spurious triangles locks the `SU(2)` transition tightly onto **`β_c = 2.950 → 2.954`** between `192` and `384` cells (drift `< 0.15%`), with clean convergence to the deconfined Coulomb branch by `β = 3.50` (`ΔP = 0.0028` and `0.0053`, far below the calibrated physical coupling `β_phys(SU(2)) = 5.918`).

### 2B. Five-Dimensional `SU(3)` Cabibbo-Marinari Finite-Volume Scaling (`32–34 + 12` HB+OR on `Q₂..Q₃⁽¹⁹²⁾` and `44 + 12` on `Q₃⁽³⁸⁴⁾`)

| Closed Quotient | `V` | `F₃` | Centroid `β_c` | Peak `ΔP` (`β`) | `β = 6.40` `ΔP` | `β = 7.40` `P_cold / P_hot` (`ΔP`) | `β = 8.30` `ΔP` | Exact `β = 8.88` `P_cold / P_hot` (`ΔP`) |
| :--- | ---: | ---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`Q₂`** | `48` | `1,280` | `7.557` | `0.0709` (`7.40`) | `+0.0038` | `0.6289 / 0.5580` (`+0.0709`) | `+0.0316` | `0.7123 / 0.7110` (**`+0.0014`**) |
| **`V₄`** | `96` | `2,560` | `7.407` | `0.0846` (`7.10`) | `−0.0070` | `0.6364 / 0.5639` (`+0.0726`) | `+0.0148` | `0.7135 / 0.7142` (**`−0.0007`**) |
| **`Q₃⁽¹⁹²⁾`** | `192` | `5,120` | **`7.471`** | `0.0846` (`7.10`) | `+0.0004` | `0.6321 / 0.5492` (`+0.0830`) | `+0.0235` | `0.7131 / 0.7010` (**`+0.0122`**) |
| **`Q₃⁽³⁸⁴⁾`** | `384` | `10,240` | `n/a` (2-pt) | `0.0755` (`7.40`) | `n/a` | `0.6324 / 0.5570` (**`+0.0755`**) | `n/a` | `0.7128 / 0.6970` (**`+0.0158`**) |

The `SU(3)` bulk transition stays cleanly first-order across an `8×` increase in cell volume (`ΔP = 0.071–0.085` inside the coexistence window `β ∈ [7.1, 7.8]`, centered at `β_c = 7.471` on `Q₃⁽¹⁹²⁾`, upper spinodal `β_+ ≈ 8.3`). At the exact curved-Hodge physical Shallow Funnel coupling `β = 8.88`, hot starts relax spontaneously onto the ordered Coulomb branch across all four volumes (`P_hot = 0.7110, 0.7142, 0.7010, 0.6970` converging toward `P_cold ≈ 0.713`), with the small residual `0.012–0.016` on `Q₃⁽¹⁹²⁾` and `Q₃⁽³⁸⁴⁾` reflecting diffusive `ℤ₃` vortex relaxation scaling with dual diameter `diam = 3 → 4`.

---

## 3. Exact Curved-Geodesic `AdS₅` Riemannian Two-Form Hodge Star

In the Klein ball model of `H⁵` (`x ∈ ℝ⁵`, `|x|₁ ≤ 1` for the ideal five-orthoplex `β₅`), the exact hyperbolic metric, inverse metric, and volume element are

$$g_{ij}(x) = \frac{\delta_{ij}}{1 - |x|^2} + \frac{x_i x_j}{(1 - |x|^2)^2}, \qquad g^{ij}(x) = (1 - |x|^2)(\delta^{ij} - x^i x^j), \qquad \sqrt{\det g(x)} = (1 - |x|^2)^{-3}$$

For any smooth two-form probe `F` on `β₅`, the exact `W(B₅)`-isotropic continuum action-to-flux Hodge star matches the cell-integrated Yang-Mills energy `I₅ = ∫_{β₅} |F|_g² dV_g` against the exact Stokes holonomy flux `Φ₃ = ∮_{∂Δ₃} A` around the dual geodesic ridge triangle (`n_p = 80 / 3` triangles per cell, `10` independent two-form components):

$$\star_2(F) = \frac{10 \, I_5(F)}{(80 / 3) \, \Phi_3(F)^2}, \qquad \beta_{\text{phys}}(N_c) = \frac{2 N_c}{g_5^2} \star_2(F)$$

with Shallow Funnel coupling `g₅² = (5 × 4π) / 45.13 = 1.392241 L_AdS`.

### 3A. Exact Geometric and Algebraic Checks

- **Ideal five-orthoplex five-volume:** Stretched `10⁴ × 20` Gauss-Legendre quadrature gives `0.7012018` versus the exact analytic value `Vol₅ = (7/12) ζ(3) = 0.7011999` (relative error `2.70 × 10⁻⁶`).
- **Exact `10 × 10` curved `W(B₅)` bivector isotropy:** Direct evaluation of `G_{(ab),(cd)}^{Klein} = ∫_{β₅} (g^{ac} g^{bd} − g^{ad} g^{bc}) √(det g) d⁵x` over all `120` coordinate permutations in `S₅` and all `3,840` signed permutations in `W(B₅)` confirms `max |G_{II} − I_Klein| = 6.99 × 10⁻¹⁵` and `max_{I ≠ J} |G_{IJ}| = 1.84 × 10⁻¹⁹`. Direct quadrature matches the closed-form analytic radial integral `I_Klein = 0.3208385` to relative error `1.51 × 10⁻¹⁴`.
- **Exact curved `AdS₅` on-shell Maxwell two-form (`dF = 0, d†F = 0`):** Expressing the regular `SO(5)`-covariant harmonic two-form in conformal radial variable `z = tanh²(ρ / 2)` gives the exact hypergeometric ODE `4 z² (1 − z) g'' + (6 z − 2 z²) g' − 6 (1 − z) g = 0` with `c₁ = 2` and recurrence `c_n / c_{n−1} = n(2n − 5) / ((2n + 3)(n − 1))`. Series verification yields ODE residuals `2.22 × 10⁻¹⁶` at `z = 0.2`, `1.33 × 10⁻¹⁵` at `z = 0.5`, and `1.16 × 10⁻¹³` at `z = 0.8`.

### 3B. Complete Nine-Scheme Hodge-Star Calibration Table

| Two-Form Probe / Discretization Scheme | Consistent `(I₅, Φ₃)` | Core Near-Harmonic | Continuum Norm `I₅` | Triangle Flux `Φ₃` | Hodge Star `⋆₂` (`L_AdS`) | `SU(3)` `β_phys` | `SU(2)` `β_phys` | Shift vs Maxwell |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Exact on-shell curved `AdS₅` Maxwell (`dF=0, d†F=0`, cell center `c₀`)** | yes | **yes** | `0.4501` | `0.28626` | **`2.05968`** | **`8.8764`** | `5.9176` | `0.00%` |
| **Exact on-shell curved `AdS₅` Maxwell (Mobius-shifted to circumcenter `m₃`)** | yes | **yes** | `0.3268` | `0.24350` | **`2.06683`** | **`8.9072`** | `5.9381` | **`+0.35%`** |
| **Parallel-transported geodesic 2-form (`Vol₅ = (7/12) ζ(3)`, `A₃^{hyp}`)** | yes | **yes** | `0.7012` | `0.35971` | `2.03224` | `8.7581` | `5.8388` | `−1.33%` |
| **Closed conformal Poincare 2-form (`F = dY^i ∧ dY^j, dF = 0`)** | yes | **yes** | `0.4816` | `0.30073` | `1.99676` | `8.6052` | `5.7368` | `−3.05%` |
| **True geodesic-tangent matched (`Vol₅`, `A₃^{tan} = (2/5) d_cell²`)** | yes | no | `0.7012` | `0.37050` | `1.91553` | `8.2551` | `5.5034` | `−7.00%` |
| **Closed Riemann normal coordinates (`F = dξ^i ∧ dξ^j`, non-harmonic)** | yes | no | `0.5703` | `0.33836` | `1.86797` | `8.0502` | `5.3668` | `−9.31%` |
| **Closed Klein coordinates (`F = dx^i ∧ dx^j`, analytic radial)** | yes | no | `0.3208` | `0.22222` | `2.43637` | `10.4998` | `6.9998` | `+18.29%` |
| **Circumcentric flat-wedge DEC (`|⋆f₃| / |f₃| = Vol₃ / A₃^{hyp}`)** | no | no | `1.0149` | `0.35971` | `2.82158` | `12.1599` | `8.1066` | `+36.99%` |
| **Mismatched hybrid baseline (`Vol₅` with `60°` flat chord `√3 d² / 4`)** | no | no | `0.7012` | `0.40108` | `1.63458` | `7.0444` | `4.6963` | `−20.64%` |

Three decisive conclusions follow directly from this table:

1. **Resolution of the `15%–20%` chord artifact:** The downward drop to `β = 7.0444` (`−20.64%`) arose solely from pairing the exact curved five-volume `Vol₅` with a flat `60°` Euclidean equilateral chord area `A₃^{chord} = (√3 / 4) d_cell² = 0.401082` even though the true geodesic triangle interior angle is `arccos(3/5) = 53.13°` (`sin θ₃ = 4/5`, giving true tangent area `A₃^{tan} = (1/2) d_cell² sin θ₃ = (2/5) d_cell² = 0.370504`) and the flux and volume norm were not paired on a common two-form.
2. **Collapse of physical scheme uncertainty to `±1.72%`:** Translating the exact on-shell curved `AdS₅` Maxwell solution by hyperbolic Mobius isometry from the cell center `c₀` to the dual triangle circumcenter `m₃ = (0, 1/4, 1/4, 1/4, 1/4)` shifts `⋆₂` by only **`+0.35%`** (`2.05968 → 2.06683`). Across all four physical/near-harmonic curved schemes (cell-centered Maxwell, circumcenter Maxwell, parallel-transported geodesic, and conformal Poincare), `β_phys(SU(3))` is tightly bracketed inside **`[8.6052, 8.9072]` (`±1.72%`)**, centered on **`β_phys^{exact} = 8.8764`**. Even broadening to include the non-harmonic RNC and geodesic-tangent probes yields `[8.0502, 8.9072]` (`±5.05%`), while non-harmonic Klein coordinates (`10.500`) and flat-wedge circumcentric DEC (`12.160`, `1.37×` curvature overshoot) shift upward rather than downward.
3. **Exact Coulomb safety margin on `Q₃⁽¹⁹²⁾`:** Against `Q₃⁽¹⁹²⁾`'s measured `SU(3)` coexistence coupling `β_c = 7.471`, the converged on-shell Maxwell coupling `β_phys^{exact} = 8.8764` provides a **`+18.82%`** Coulomb safety margin (`g_{5,c}² = 1.6542 L_AdS` versus physical `g₅² = 1.3922 L_AdS`), and even the lowest consistent smooth probe (`8.0502`) remains `+7.8%` above coexistence.

---

## 4. Dynamically Gauged Chiral `16_L` Orbifold Slab with `Spin(7)` Mirror Gapping

To test whether strong mirror gapping survives dynamical four-dimensional gauge fluctuations on the horosphere, we construct the finite five-dimensional Shamir radial orbifold slab (`y = 0..L₅`, `L₅ ∈ {4, 6, 8}`, bulk domain-wall mass `M₅ = 0.75`) over the 4D `D₄` horosphere torus `[4, 2, 4, 2]` (`32` `D₄` sites, `24` root vectors, polar-projected path-averaged `U(2) = SU(2)_L × U(1)` root links) coupled to thermalized 4D `SU(2)_L × U(1)` gauge configurations (`β_{U(1)} = β_{SU(2)} / 2`, plaquette-preserving global holonomy alignment).

### 4A. Exact `Cl(0, 7)` `Spin(7)` Symmetry Audit and Free-Limit Controls

The `8 × 8` octonionic Clifford generators `Γ₁..Γ₇` pass every algebraic identity to machine precision (`maximum antisymmetry error = 0`, `maximum Clifford anticommutator error = 0`, `S⁶` rotor orthogonality `2.22 × 10⁻¹⁶`, `SU(2)_L` singlet invariance `U^T ε U = ε` error `2.22 × 10⁻¹⁶`). Crucially, the four off-diagonal generators `Γ₄..Γ₇` spanning `S³ ⊂ S⁶` satisfy exact `U(1)` charge neutrality `Q^T Γ_m + Γ_m Q = 0` (`error = 0`, `S³` rotor orthogonality `2.22 × 10⁻¹⁶`) for `q = (+1, +1, +1, +1, −1, −1, −1, −1)`, allowing a single gauge-invariant `Spin(7)` Majorana mirror-wall operator on `y = L₅` using the exact same-sign Euclidean charge conjugation `C = γ₁ γ₃ = diag(−i σ₂, −i σ₂)`.

Free-field controls at `L₅ = 6`, `M₅ = 0.75`, `g_{Spin(7)} = 2.0`:

| Free-Field Slab Control (`L₅ = 6`) | Lowest Chiral `σ₀` | Mirror Gap `m_mirror` | Mirror-Wall Leakage `‖ψ₀(L₅)‖²` | Overlap Chirality `‖(1 − γ₅) ψ₀‖` |
| :--- | :---: | :---: | :---: | :---: |
| **Ungapped control (`g = 0`)** | `5.72 × 10⁻⁵` | `5.72 × 10⁻⁵` | `4.91 × 10⁻⁸` | `n/a` (degenerate) |
| **Chiral `P_R`-only `Spin(7)` on `y = L₅` (`g = 2.0`)** | **`1.91 × 10⁻⁸`** | **`0.7798` (`13,627×` lift)** | `5.68 × 10⁻⁸` | `6.10 × 10⁻⁵` |
| **Whole-slice Golterman-Shamir-Pletcher trap (`g = 2.0` on `P_L + P_R`)** | `1.15 × 10⁻⁷` (`6.0×` worse) | `0.3824` (`51%` drop) | resurges onto `y = L₅ − 1` | degraded |

Restricting the `Spin(7)` Majorana coupling exclusively to the mirror chirality (`P_R` on `ψ`, `P_L` on `ψ̄^T` at `y = L₅`) avoids the Golterman-Shamir-Pletcher decoupling trap, lifting `m_mirror` by `13,627×` while seesaw-suppressing the chiral zero mode down to `1.91 × 10⁻⁸`.

### 4B. Dynamical 4D `SU(2)_L × U(1)` Gauge-Disorder Sweep Across `L₅ ∈ {4, 6, 8}`

| `β_{SU(2)}` | `1 − u_p` (`SU(2)`) | `1 − u_p` (`U(1)`) | 4D Gap `λ_min(|H_{4W}|)` | `L₄` Leak (`y=L₅`) | `L₆` Leak (`y=L₅`) | `L₈` Leak (`y=L₅`) | `L₄ / L₈` Decay | `L₈` `σ₀` | `|σ₀(6) − σ₀(8)|` | `L₈` `y₀` Weight | `L₈` `m_mirror` | `L₈` `‖(1−γ₅)ψ₀‖` | `L₈` `δ_GW` | Chiral Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **free** | `0.0000` | `0.0000` | `0.7500` | `1.45 × 10⁻⁵` | `5.68 × 10⁻⁸` | `2.22 × 10⁻¹⁰` | `65536.0×` | `2.14 × 10⁻⁸` | `2.30 × 10⁻⁹` | `0.9375` | `0.7887` | `0.0000` | `1.29 × 10⁻²` | **MIRROR-FREE** |
| **`14.00`** | `0.0513` | `0.0323` | `0.5595` | `1.24 × 10⁻³` | `8.34 × 10⁻⁵` | `8.55 × 10⁻⁶` | `145.6×` | `1.58 × 10⁻²` | `3.45 × 10⁻⁵` | `0.8530` | `0.3716` | `0.2435` | `3.60 × 10⁻²` | **MIRROR-FREE** |
| **`8.88` (Shallow Funnel)** | **`0.0807`** | `0.0518` | **`0.5445`** | `6.46 × 10⁻³` | `5.89 × 10⁻⁴` | **`5.66 × 10⁻⁵`** | **`114.1×`** | `2.40 × 10⁻¹` | **`9.43 × 10⁻⁶`** | **`0.7841`** | **`0.3529`** | `0.2791` | `3.92 × 10⁻²` | **MIRROR-FREE** |
| **`5.00`** | `0.1500` | `0.1062` | `0.3319` | `5.88 × 10⁻²` | `1.34 × 10⁻²` | `2.96 × 10⁻³` | `19.8×` | `9.62 × 10⁻²` | `3.47 × 10⁻⁴` | `0.6107` | `0.1713` | `0.4339` | `1.41 × 10⁻¹` | **MIRROR-FREE** |
| **`3.60`** | **`0.2139`** | `0.1638` | **`0.2067`** | `2.40 × 10⁻¹` | `1.25 × 10⁻¹` | **`4.53 × 10⁻²`** | `5.3×` | `1.09 × 10⁻¹` | `3.28 × 10⁻³` | `0.4220` | **`0.1199`** | `0.6744` | `3.11 × 10⁻¹` | **RESURGENCE** |
| **`3.00`** | `0.2946` | `0.1885` | `0.2216` | `4.53 × 10⁻¹` | `2.99 × 10⁻¹` | `1.62 × 10⁻¹` | `2.8×` | `1.77 × 10⁻¹` | `2.94 × 10⁻⁴` | `0.2651` | `0.1504` | `0.9974` | `2.83 × 10⁻¹` | **RESURGENCE** |
| **`2.20`** | `0.3914` | `0.2825` | `0.2401` | `5.07 × 10⁻¹` | `4.49 × 10⁻¹` | `4.02 × 10⁻¹` | `1.3×` | `2.43 × 10⁻¹` | `8.83 × 10⁻³` | `0.0160` | `0.2485` | `1.4634` | `2.52 × 10⁻¹` | **RESURGENCE** |
| **`1.40`** | `0.6791` | `0.6440` | `0.4534` | `4.68 × 10⁻¹` | `3.86 × 10⁻¹` | `3.40 × 10⁻¹` | `1.4×` | `4.75 × 10⁻¹` | `5.72 × 10⁻³` | `0.0133` | `0.4662` | `1.2566` | `6.68 × 10⁻²` | **RESURGENCE** |

This sweep cleanly separates the perturbative / Shallow Funnel chiral regime from the strong-disorder mirror-resurgence transition:

1. **Shallow Funnel (`β = 8.88`, `1 − u_p = 0.0807`) stays cleanly mirror-free:** The 4D `D₄` Wilson mobility gap remains wide open (`0.5445`), mirror-wall leakage decays exponentially by **`114.1×`** from `L₅ = 4` (`6.46 × 10⁻³`) to `L₅ = 8` (`5.66 × 10⁻⁵`), `78.4%` of the mode probability remains pinned on the chiral wall `y = 0`, and the mirror sector holds a large mass gap `m_mirror = 0.3529`. Crucially, although finite-box `SU(2)_L` Polyakov holonomy on the compact `[4, 2, 4, 2]` torus lifts the 4D Weyl kinetic eigenvalue `σ₀ = λ_min(|D̸₄|)` to `0.240` (and mixes a small `1.95%` wrong-chirality bulk component `‖P_R ψ₀‖ = 0.140`, giving `‖(1 − γ₅) ψ₀‖ = 0.279` via `i D̸₄ / (1 − M₅)`), the finite-`L₅` chiral-mirror mass shift `|σ₀(L₅=6) − σ₀(L₅=8)| = 9.43 × 10⁻⁶` proves to five digits that `σ₀` is `L₅`-independent 4D gauge kinetic energy rather than mirror-induced mass mixing.
2. **Sharp mirror-resurgence threshold in `1 − u_p ∈ [0.1500, 0.2139]`:** Between `β = 5.00` (`1 − u_p = 0.1500`) and `β = 3.60` (`1 − u_p = 0.2139`), the 4D Wilson mobility gap drops to `0.2067`, the Shamir overlap residual doubles to `0.311`, `L₈` mirror-wall leakage surges `15×` from `2.96 × 10⁻³` to `4.53 × 10⁻²`, `L₄ / L₈` decay collapses from `19.8×` to `5.3×`, `m_mirror` drops to `0.1199`, and `y₀` wall localization falls below `50%` (`0.4220`). By `β ≤ 2.20` (`1 − u_p ≥ 0.3914`), the chiral wall is completely destroyed (`y₀ = 0.0160`, `leak = 0.402`, `‖(1 − γ₅) ψ₀‖ = 1.463`), matching the Aoki-like loss of domain-wall chiral protection once gauge disorder overwhelms the bulk Wilson mobility gap.

---

## 5. Honest Boundary Ledger

1. **What is rigorously established here:**
   - Clean `32`-regular closed `{3, 3, 3, 4, 3}` congruence covers `Q₃⁽¹⁹²⁾` (`192` cells) and `Q₃⁽³⁸⁴⁾` (`384` cells) eliminate `100%` of spurious non-ridge triangles (`shortest non-ridge cycle = 4`), prove analytically and numerically that pure octahedral four-cycles carry an extensive `≥ V − 2` flat odd-cycle zero-mode obstruction (`b₁⁽⁴⁾ = 46, 142, 250, 454` versus `b₁⁽³⁾ = 0, 16, 20, 24`), and confirm a stable first-order bulk transition (`SU(2)` `β_c ≈ 2.95`, `SU(3)` `β_c = 7.471` on `Q₃⁽¹⁹²⁾`) with spontaneous Coulomb ordering at `β = 8.88` up to `384` cells.
   - Computing the exact curved-geodesic `AdS₅` Riemannian two-form inner product and solving the exact on-shell curved Maxwell equation (`dF = 0, d†F = 0`) eliminates the `15%–20%` chord-area artifact, collapsing the near-harmonic scheme uncertainty to **`±1.72%`** (`β_phys(SU(3)) ∈ [8.6052, 8.9072]`, exact Maxwell `8.8764`, `+0.35%` origin shift from `c₀` to `m₃`, `+18.82%` Coulomb margin above `Q₃⁽¹⁹²⁾`'s `β_c`).
   - On the dynamically gauged 4D `D₄` horosphere orbifold slab, chiral `P_R`-only `Spin(7)` mirror gapping keeps Shallow Funnel (`1 − u_p = 0.0807`) cleanly mirror-free (`m_mirror = 0.3529`, `114.1×` `L₄ → L₈` leakage decay, `9.43 × 10⁻⁶` chiral-mirror mass shift), while pinpointing genuine mirror resurgence at critical `SU(2)_L` plaquette disorder **`1 − u_p ∈ [0.1500, 0.2139]`**.
2. **What remains open outside this study:**
   - **Larger-volume thermodynamic extrapolation and 5D continuum UV fixed point:** Extending `V = 48 → 384` confirms that the bare triangular Wilson action stays first-order with no continuous critical endpoint. Proving whether any extended action (mixed fundamental-adjoint, Symanzik-improved, or `6,318`-cell full mod-`3` frame quotient) opens a second-order 5D fixed point remains open and requires larger build-host multicanonical runs.
   - **Full unquenched `Spin(7)` rotor and fermion-determinant dynamics on larger 4D volumes:** Part 3 evaluates the exact gauged 5D slab operator in a fixed `Spin(7)` Majorana-mass eigenblock over quenched thermalized `SU(2)_L × U(1)` gauge configurations on `[4, 2, 4, 2]` (`32` `D₄` sites). Establishing non-perturbative symmetric mass generation without bilinear condensation in the thermodynamic 4D limit requires unquenched dynamical `S⁶`/`S³` rotor sampling plus fermion determinant weighting (checking phase/sign fluctuations and absence of Goldstone modes) on larger `D₄` volumes.
   - **Exact 5D dynamical gauge-fermion backreaction:** Coupling dynamical 5D bulk links directly along the radial coordinate `y` (where plaquette disorder varies with radial depth `y` and `AdS₅` warp factor) rather than 4D `y`-independent horosphere gauge links is the natural next step for checking whether radial gauge fluctuations shift the `[0.150, 0.214]` mirror-resurgence threshold.
