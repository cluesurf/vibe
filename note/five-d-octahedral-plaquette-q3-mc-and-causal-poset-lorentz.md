# Five-Dimensional `{3, 3, 3, 4, 3}` Discrete Hodge-Star Calibration, Octahedral Four-Cycle Actions, Deep Negative-Adjoint `SU(2)` Phase Structure, and Foliation-Free `O⁺(3, 1, ℤ)` One-Loop Lorentz Protection

This study resolves two interlocking finite-cutoff questions for five-dimensional non-Abelian gauge theory on the hyperbolic `{3, 3, 3, 4, 3}` honeycomb and four-dimensional radiative Lorentz invariance on discrete spacetime:

1. **Exact hyperbolic Discrete Exterior Calculus (DEC) Hodge-star calibration, octahedral four-cycle plaquette actions, and the deep negative-adjoint `(β_F, β_A)` phase diagram on closed `{3, 3, 3, 4, 3}` quotients (`Q₂` and `V₄`):** We derive the exact hyperbolic areas, ideal three-simplex ridge volume, and ideal five-orthoplex five-volume `Vol₅ = (7 / 12) ζ(3)` directly from the `GL(6, ℤ)` Coxeter geometry, compute the exact continuum-matched Hodge stars `⋆₂^vol` for both triangular three-cycles and octahedral four-cycles, compare bare three-cycle, pure octahedral four-cycle, and combined actions head-to-head in `SU(2)` Monte Carlo, and push the fundamental-adjoint plane down to `β_A = −2.4` with exact `ℤ₂` center-flip ergodic Metropolis and 320-sweep metastability probes.
2. **Foliation-free `Γ ⊂ O⁺(3, 1, ℤ)`-covariant one-loop QED self-energy versus fixed-clock `O_h × ℤ_t` and the `D₃,₁` hyperboloid non-compactness theorem:** We compute the clock-rescaling-invariant one-loop electron-photon speed splitting `|c_e − c_γ|` across a `Γ`-covariant Lorentz-invariant Pauli-Villars kernel, a fixed-clock `O_h × ℤ_t` Brillouin-zone cutoff, and a finite-degree Euclidean `D₄` `W(F₄)` lattice continued via the Bargmann-Hall-Wightman forward tube `T₊`, then quantify the exact `D₃,₁` hyperboloid lattice-point growth `N(s = 0, 1 ≤ t ≤ T) ~ C₀ T²` and quartic second-moment UV divergence `∑ t² ~ T⁴` that prohibit any finite-degree strictly `O⁺(3, 1, ℤ)`-invariant local QCA.

All exact geometric derivations, sparse modular cohomology rank solvers, Monte Carlo engines, Brillouin-zone integrals, and hyperboloid enumerations live in [code/physics/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts](../code/physics/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts) and execute fail-closed via [test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts](../test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts
```

The complete suite finishes in `10.65 s` with `0` failures and passes strict TypeScript checking (`--strict --noUncheckedIndexedAccess`).

---

## Executive Verdict

| Investigation | Exact Verified Quantitative Result | Honest Scientific Verdict |
| :--- | :--- | :--- |
| **1A. Exact `{3, 3, 3, 4, 3}` DEC Hodge-Star Calibration** | `r_in = ln φ = 0.48121183`, `d_cell = 2 ln φ = 0.96242365` (`|cosh d_cell − 3/2| = 0`), dual triangle `cos θ₃ = 3/5`, `A₃ = π − 3 arccos(3/5) = 0.35970700`, dual octahedral square `cos θ₄ = 1/5`, `A₄ = 2π − 4 arccos(1/5) = 0.80543168`, ideal ridge `Vol₃ = Cl₂(π/3) = 1.01494167`, ideal five-orthoplex `Vol₅ = (7/12) ζ(3) = 0.7011998602` (4D quadrature rel error `1.54 × 10⁻⁸`), exact `W(B₅)` plane isotropy error `1.39 × 10⁻¹⁶`. Exact volume-matched Hodge stars: **`⋆₂^vol(3-cycle) = 2.032241 L_AdS`** (`1.3884×` curvature defect vs naive flat-wedge DEC `Vol₃ / A₃ = 2.821579`) and **`⋆₂^vol(4-cycle) = 0.270224 L_AdS`** (`7.5206×` smaller) | **EXACT CONTINUUM CALIBRATION PLACES `g₅² = 1.39224` ON THE COULOMB SIDE OF BARE THREE-CYCLES.** Because each dual ridge triangle has small area `A₃ = 0.3597 L_AdS²`, `g₅² = 1.39224` maps to `SU(3)` `β_phys = 8.758` (`L_AdS = 1`) or `9.100` (`d_cell = 1`), sitting `+18.4%` to `+23.0%` above the non-hierarchical `V₄` `SU(3)` bulk transition `β_c ≈ 7.40` (`g_{5,c}² = 1.6478 > 1.39224`) |
| **1B. Octahedral Four-Cycle vs Triangular Three-Cycle `SU(2)` MC** | Zero-degeneracy enumeration yields exact `1,920` octahedral 4-cycles on `Q₂` (`48` cells, `z₄ = 10.0`, `ρ_B = 2.6630`) and `3,840` on `V₄` (`96` cells, `z₄ = 10.0`, `ρ_B = 2.6648`). Pure 4-cycles cut bare `β_c` nearly in half (`2.90 → 1.45` on `V₄`, `3.30 → 1.60` on `Q₂`), **triple** first-order hysteresis (`ΔP = +0.1667` vs `+0.0560` on `V₄`, `+0.2178` vs `+0.0701` on `Q₂`), introduce **`b₁ = 46` (`Q₂`) and `b₁ = 142` (`V₄`) spurious flat odd-cycle zero modes** (`b₁ = 0, 16` on 3-cycles), and **shrink** the physical `g_{5,c}²` Coulomb window by **`3.65×` to `3.76×`** (`0.7454` vs `2.8031` on `V₄`) | **OCTAHEDRAL FOUR-CYCLES HURT RATHER THAN HELP.** Higher coordination `z₄ = 10` lowers bare `β_c` while strengthening the first-order latent heat, opening extensive flat odd-cycle zero modes that destroy odd Wilson loops, and narrowing the calibrated physical `g₅²` Coulomb window nearly fourfold |
| **1C. Deep Negative-Adjoint `(β_F, β_A)` Plane on `Q₂` and `V₄`** | Ergodic `ℤ₂`-flip Metropolis (`|Z| ≤ 0.10` vs exact 64-pt Gauss-Legendre at `β_A = −1.6, −2.4`) pushed across `β_A ∈ {0.0, −1.2, −1.6, −2.0, −2.4}` cuts short-run peak `ΔP` on `V₄` from `+0.0690` (`β_A = 0`) to `+0.0298` (`−2.0`) and `+0.0311` (`−2.4`). Over `320` sweeps, `β_A ∈ {−1.2, −1.6, −2.0}` tunnel and close the gap (`|ΔP| ≤ 0.008` vs persistent `+0.067` at `β_A = 0`), while `χ_P ≤ 0.20` shows no diverging critical peak and `β_eff = β_F + (8/3) β_A` collapses from `2.90` through `0.17` to `−0.45` (`+0.022` slow relaxation at `s = 320`) | **STRONG BARRIER SUPPRESSION, NO VERIFIED SECOND-ORDER UV FIXED POINT.** Negative `β_A` weakens the first-order barrier substantially, yet drives `β_eff` straight to the classical stability boundary `β_eff = 0` without a clear diverging susceptibility peak, leaving a continuous 5D UV fixed point unproven on finite closed quotients |
| **2A. One-Loop `|c_e − c_γ|` Under Three Regulators** | `Γ`-covariant Pauli-Villars QED: Ward residual `2.71 × 10⁻²⁰`, `Λ_{xy}`/`Λ₁₁₁` covariance `≤ 1.73 × 10⁻¹⁸`, position-space `K_PV(s)` invariance `0.00` across `80 × 4` tests, and **`|c_e − c_γ| = 0.000`** (`< 10⁻¹⁴`). Euclidean `D₄` `W(F₄)` + `T₊` with distinct stencils and `m_e ≠ m_γ`: **`|c_e − c_γ| = 3.09 × 10⁻¹⁶`**. Fixed-clock `O_h × ℤ_t` (tree `c_e = c_γ = 1`): clock-rescaling-invariant **`|c_e − c_γ| = 4.19 × 10⁻⁵`** (identical stencils, `m_e ≠ m_γ`, **`+10.18 dex`** above Crab Nebula after SM Chadha-Nielsen IR RG) and **`6.14 × 10⁻⁵`** (distinct stencils, **`+10.34 dex`** above Crab) | **CLOCK-RESCALING-INVARIANT PROOF OF FIXED-CLOCK FAILURE AND COVARIANT PROTECTION.** Both `Γ`-covariant Lorentzian kernels and finite-degree Euclidean `W(F₄)` + `T₊` enforce `|c_e − c_γ| < 10⁻¹⁴`, whereas any fixed-clock `O_h × ℤ_t` cutoff violates astrophysical bounds by over `10` orders of magnitude |
| **2B. `D₃,₁` Hyperboloid Lattice Growth and Non-Compactness No-Go** | Exact `D₃,₁` enumeration up to `T = 64` gives `N(s = 0, 1 ≤ t ≤ 64) = 11,208` (`N₀ / T² = 2.736`, slope **`1.980`**), `N(s = 2) = 10,932` (slope **`1.983`**), `N(s = 4) = 12,289` (slope **`1.993`**), raw second moment `∑_{s=0} t² = 2.336 × 10⁷` (slope **`3.971`** quartic divergence), and `BigInt` `Λ_{xy}` orbits growing by exact `3 + 2√2 = 5.828427` per step. Damped hyperboloid sums diverge for `α ≤ 1` (`I(0.5) = 148.1`, `I(1.0) = 3.866`) and suffer `O(T⁻¹.⁸⁸)` boost breaking under any finite time-shell cutoff `t ≤ T` | **SHARP TWO-WAY ESCAPE THEOREM.** No finite-degree local Lorentzian QCA on `D₃,₁` can be strictly `O⁺(3, 1, ℤ)`-invariant because every nonzero causal orbit is infinite (`~ T²` per shell). Exact radiative Lorentz protection requires either (a) infinite-degree non-local causal-set / BHS links or (b) finite-degree Euclidean `W(F₄)` path integrals analytically continued through the forward tube `T₊` |

---

## 1. Fail-Closed Engine Audit and Cohomology-Corrected Equipartition

Every Monte Carlo observable is gated by six algebraic, cohomological, and statistical checks on `Q₂`:

| Fail-Closed Verification Check | Measured Value | Exact Target / Bound | Status |
| :--- | :---: | :---: | :---: |
| Bit-reproducibility across repeated `SplitMix32 / xoshiro128++` runs | `true` (`0` bit diffs) | exact identity | PASS |
| Hybrid Creutz + Kennedy-Pendleton `SU(2)` heatbath vs exact `I₂(α) / I₁(α)` | `max |Z| = 1.25` | `< 4.5` | PASS |
| Ergodic `ℤ₂`-flip Metropolis at `(β_F, β_A) = (4.8, −1.6)` vs 64-pt Gauss-Legendre | `0.57057` vs `0.57028` (`|Z| = 0.10`) | `< 4.5` | PASS |
| Ergodic `ℤ₂`-flip Metropolis at `(β_F, β_A) = (6.4, −2.4)` vs 64-pt Gauss-Legendre | `0.60740` vs `0.60747` (`|Z| = 0.03`) | `< 4.5` | PASS |
| Local `SU(2)` gauge invariance `ΔS` (3-cycle / 4-cycle) and over-relaxation drift | `4.55 × 10⁻¹³ / 0.00` and `9.09 × 10⁻¹³ / 4.55 × 10⁻¹³` | `< 10⁻¹⁰` | PASS |
| Weak-coupling cohomology-corrected equipartition at `β = 22` (`Q₂` 3-cycle / 4-cycle) | `1.0154` (`b₁ = 0`) / `1.0116` (`b₁ = 46`) | `1.00 ± 0.05` | PASS |

Computing the exact oriented plaquette boundary rank `rank(d₁)` over `𝔽_P` (`P = 10⁹ + 7`) explains an essential structural difference between three-cycles and four-cycles. On any two-complex, the weak-coupling quadratic equipartition law counts only the non-flat physical modes `rank(d₁) = |E| − |V| + 1 − b₁`:

$$\langle 1 - P \rangle_{\beta \to \infty} = \frac{3 \, \operatorname{rank}(d_1)}{2 \beta |F|}$$

While `Q₂`'s triangular three-cycle complex has full rank `721 / 721` (`b₁ = 0`), replacing triangles with pure octahedral four-cycles drops the rank to `675 / 721` (`b₁ = 46` unconstrained flat odd-cycle zero modes). On `V₄` (`|E| − |V| + 1 = 1,441`), three-cycles yield `rank(d₁) = 1,425` (`b₁ = 16`, matching `dim H¹(V₄, ℤ₂) = 16`), whereas pure octahedral four-cycles drop the rank to `1,299` (`b₁ = 142`, adding `126` spurious flat gauge zero modes).

---

## 2. Exact Hyperbolic `{3, 3, 3, 4, 3}` Geometry and DEC Hodge-Star Calibration

From the exact `GL(6, ℤ)` Gram matrix `G` of `{3, 3, 3, 4, 3}` (signature `(5, 1)`), the base cell center `c₀ = (2, 4, 6, 8, 5, 2)` and outward facet normal `n₀ = (0, 0, 0, 0, 0, 1)` satisfy `⟨c₀, c₀⟩ = −4`, `⟨n₀, n₀⟩ = +4`, and `⟨c₀, n₀⟩ = −2`. In `L_AdS = 1` units:

1. **Inradius and dual link length:** `sinh(r_in) = |⟨ĉ₀, n̂₀⟩| = 1/2`, giving `r_in = arsinh(1/2) = ln φ = 0.48121183` and center-to-center distance `d_cell = 2 ln φ = 0.96242365` with exact `cosh(d_cell) = 3/2` (`error = 0.00`).
2. **Facet inner-product orbit decomposition:** Across the `32` facets of the ideal five-orthoplex, the `496` pairs split by Hamming distance `h ∈ {1, 2, 3, 4, 5}` into `⟨n_a, n_b⟩ ∈ {+2, 0, −2, −4, −6}` with exact multiplicities `{80, 160, 160, 80, 16}`:
   - The `80` pairs with `⟨n_a, n_b⟩ = +2` (`h = 1`, exterior normal angle `π/3`, interior cell dihedral angle `2π/3`) share a primal three-simplex ridge, dual to an equilateral hyperbolic triangle with `cos θ₃ = 3/5`, `sin θ₃ = 4/5`, and exact Gauss-Bonnet area:
     $$A_3 = \pi - 3 \arccos\!\left(\frac{3}{5}\right) = 0.35970700\, L_{\text{AdS}}^2$$
   - The `160` orthogonal pairs with `⟨n_a, n_b⟩ = 0` (`h = 2`, commuting reflections `s_a s_b = s_b s_a`) share a primal triangular two-face surrounded by a six-cell dual octahedron. Each pair bounds an equatorial totally geodesic hyperbolic four-cycle square with diagonal `cosh(d_diag) = 2`, interior angle `cos θ₄ = 1/5`, and exact Gauss-Bonnet area:
     $$A_4 = 2\pi - 4 \arccos\!\left(\frac{1}{5}\right) = 0.80543168\, L_{\text{AdS}}^2$$
3. **Exact ideal five-orthoplex five-volume and ideal ridge three-volume:** Each primal three-simplex ridge is a regular ideal hyperbolic tetrahedron with `Vol₃ = 3 Λ(π/3) = Cl₂(π/3) = 1.01494167 L_AdS³`. Integrating the Klein-ball hyperbolic volume element `d⁵x / (1 − |x|²)³` over the ideal five-orthoplex `∑ |x_i| ≤ 1` matches the exact analytical volume:
   $$\operatorname{Vol}_5(\mathcal{O}_5^{\text{ideal}}) = \frac{7}{12} \zeta(3) = 0.7011998602\, L_{\text{AdS}}^5$$
   to relative error `1.54 × 10⁻⁸` via stretched 4D Gauss-Legendre quadrature (`0.7011998710`).
4. **Exact continuum Yang-Mills Hodge-star matching:** Because `W(B₅)` acts irreducibly on `Λ²(ℝ⁵)` (verified across all `10 × 10` bivector components with maximum deviation `1.39 × 10⁻¹⁶`), matching the small-curvature Wilson action per cell `β_lat · n_p · (A_p² / (40 N_c)) ∑_{μ<ν} (F^a_{μν})²` to `(Vol₅ / (2 g₅²)) ∑_{μ<ν} (F^a_{μν})²` yields:
   $$\beta_{\text{lat}} = \frac{2 N_c}{g_5^2} \star_2^{\text{vol}}(p), \qquad \star_2^{\text{vol}}(p) = \frac{10 \, \operatorname{Vol}_5(\mathcal{O}_5^{\text{ideal}})}{n_p \, A_p^2}$$

| Plaquette Family & Calibration | `n_p` / Cell | Area `A_p` (`L_AdS²`) | Hodge Star `⋆₂` (`L_AdS`) | `SU(3)` `β_phys` at `g₅² = 1.39224` | `SU(2)` `β_phys` at `g₅² = 1.39224` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Triangular 3-cycle (exact curved 5-vol, `L_AdS = 1`)** | `80 / 3` | `0.359707` | **`2.032241`** | **`8.7581`** (`+18.4%` above `7.40`) | `5.8388` |
| **Triangular 3-cycle (exact curved 5-vol, `d_cell = 1`)** | `80 / 3` | `0.359707` | `2.111587 d_cell` | **`9.1001`** (`+23.0%` above `7.40`) | `6.0667` |
| **Triangular 3-cycle (naive flat-wedge DEC `Vol₃ / A₃`)** | `80 / 3` | `0.359707` | `2.821579` | `12.1599` (`1.3884×` flat-wedge overshoot) | `8.1066` |
| **Triangular 3-cycle (Euclidean chord area `√3 d² / 4`)** | `80 / 3` | `0.401082` | `1.634582` | `7.0444` (`7.3195` in `d_cell = 1` units) | `4.6963` |
| **Octahedral 4-cycle (exact curved 5-vol, `L_AdS = 1`)** | `40` | `0.805432` | **`0.270224`** | **`1.1646`** (`7.5206×` below 3-cycle) | `0.7764` |

Direct single-cell small-field `SU(2)` holonomy probes confirm exact continuum `F_{μν}²` action recovery to `1.43 × 10⁻¹¹` (3-cycle) and `7.92 × 10⁻¹¹` (4-cycle). Crucially, the naive flat-space DEC ratio `Vol₃ / A₃ = 2.8216` overshoots the true curved 5-volume Hodge star `2.0322` by `1.3884×` because negative hyperbolic curvature breaks the flat orthogonal-wedge volume product `Vol₅ = (1/10) A_p Vol₃`. Even after accounting for this exact hyperbolic curvature correction, the small dual triangle area `A₃ = 0.3597 L_AdS²` lifts `β_phys(SU(3))` to `8.7581` (`L_AdS = 1`) or `9.1001` (`d_cell = 1`), placing `g₅² = 1.39224` on the deconfined Coulomb side of the non-hierarchical `V₄` `SU(3)` transition `β_c ≈ 7.40` (`g_{5,c}² = 1.6478`, `+18.4%` margin).

---

## 3. Closed-Quotient Three-Cycle Versus Octahedral Four-Cycle `SU(2)` Monte Carlo

Enumerating all minimal orthogonal-facet four-cycles on `Q₂` (`48` cells, `768` links) and `V₄` (`96` cells, `1,536` links) produces `0` degenerate four-cycles on either quotient, with exact link coordination `z_plaq^(4) = 10.0` (every dual link lies in `10` dual octahedra and in `1` equatorial four-cycle per octahedron), giving combined coordination `z_plaq^(3+4) = 5 + 10 = 15.0`.

| Closed Quotient & Action | `|F|` | `z_plaq` | `ρ_Bianchi` | `b₁` | `SU(2)` Peak `β_c` | Peak `ΔP` | Calibrated `g_{5,c}²` (`SU(2)`) |
| :--- | ---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`Q₂` (`48` cells) Triangular 3-Cycles** | `1,280` | `5.0` | `1.7753` | `0` | `2.90–3.30` | `+0.0701` | `2.4633` (`2.80` at `2.90`) |
| **`Q₂` (`48` cells) Octahedral 4-Cycles** | `1,920` | `10.0` | `2.6630` | `46` | `1.52–1.60` | **`+0.2178`** | `0.6756` (`3.65×` narrower) |
| **`Q₂` (`48` cells) Combined 3+4-Cycles (eq-`β`)** | `3,200` | `15.0` | `4.4383` | `0` | `0.90–0.98` | **`+0.2959`** | `n/a` (mixed `⋆₂`) |
| **`V₄` (`96` cells) Triangular 3-Cycles** | `2,560` | `5.0` | `1.7765` | `16` | `2.84–2.98` (`2.90`) | `+0.0560` | **`2.8031`** |
| **`V₄` (`96` cells) Octahedral 4-Cycles** | `3,840` | `10.0` | `2.6648` | `142` | `1.45–1.52` (`1.45`) | **`+0.1667`** | **`0.7454`** (`3.76×` narrower) |
| **`V₄` (`96` cells) Combined 3+4-Cycles (eq-`β`)** | `6,400` | `15.0` | `4.4414` | `16` | `0.90` | **`+0.2727`** | `n/a` (mixed `⋆₂`) |

Three unambiguous physical conclusions emerge:

1. **Higher plaquette coordination strengthens the first-order jump:** Raising `z_plaq` from `5` to `10` (4-cycles) and `15` (combined 3+4-cycles) lowers the bare critical coupling (`2.90 → 1.45 → 0.90` on `V₄`) while monotonically **increasing** the first-order hysteresis jump (`+0.0560 → +0.1667 → +0.2727`).
2. **Physical `g₅²` calibration reverses the naive bare-`β` impression:** Because `⋆₂^vol(3-cycle) / ⋆₂^vol(4-cycle) = 7.5206` while `β_c^(3) / β_c^(4) ≈ 2.00`, pure octahedral four-cycles actually **shrink** the physical `SU(2)` Coulomb window `g_{5,c}²` by `3.76×` on `V₄` (`0.7454` versus `2.8031`).
3. **Pure four-cycles destroy odd Wilson loops via flat odd-cycle zero modes:** Because pure four-cycles carry `b₁ = 142` flat zero modes on `V₄` (`126` extra beyond the `16` manifold cohomology classes), triangular Wilson loops `W₁` remain pure noise even in the 4-cycle Coulomb phase (`β = 1.85`, `⟨P₄⟩ = 0.679`). Re-introducing three-cycles restores `b₁ = 16` and clean horosphere Creutz ratios (`χ_horo` drops from `0.568` at `β = 0.90` hot to `0.007` at `β = 1.20`).

---

## 4. Deep Negative-Adjoint `(β_F, β_A)` Phase Diagram on `Q₂` and `V₄`

With `S = −∑_p [β_F P_p + β_A (4 P_p² − 1) / 3]`, the quadratic continuum action around `P = 1` carries effective coupling `β_eff = β_F + (8/3) β_A`, which hits classical instability at `β_eff = 0` (`β_F = (8/3) |β_A|`), where the single-plaquette maximum leaves `P = +1` for the interior ring `P_* = 3 β_F / (8 |β_A|) < 1`.

| `V₄` (`96` cells) `β_A` | Scan Peak `β_F` | Scan `β_eff` | Scan Peak `ΔP` | Peak `χ_P` | Cold / Hot `χ_W` at Peak | `320`-Sweep Probe `(β_F, β_eff)` | `ΔP` at `s = 40 → 160 → 320` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.0` | `3.05` | `+3.05` | `+0.0690` | `0.14` | `0.148 / 0.288` | `(2.90, +2.90)` | `+0.090 → +0.062 → +0.067` (persistent) |
| `−1.2` | `4.40` | `+1.20` | `+0.0459` | `0.20` | `0.157 / 0.361` | `(4.40, +1.20)` | `+0.045 → +0.021 → +0.008` (tunnels) |
| `−1.6` | `5.00` | `+0.73` | `+0.0363` | `0.12` | `0.165 / 0.313` | `(4.80, +0.53)` | `+0.032 → +0.029 → −0.002` (tunnels) |
| `−2.0` | `5.40` | `+0.07` | `+0.0298` | `0.12` | `0.185 / 0.279` | `(5.50, +0.17)` | `+0.039 → +0.013 → −0.003` (tunnels) |
| `−2.4` | `6.80` | `+0.40` | `+0.0311` | `0.10` | `0.110 / 0.236` | `(5.95, −0.45)` | `+0.035 → +0.012 → +0.022` (slow relax) |

On `Q₂` (`48` cells), the identical trend appears (`ΔP` drops from `+0.0658` at `β_A = 0` to `+0.0434` at `β_A = −2.0` and `+0.0447` at `−2.4`, with `χ_P ≤ 0.14` throughout). Combining the scans and `320`-sweep trajectories gives a disciplined conclusion: negative `β_A` suppresses `ℤ₂` monopoles enough to cut the short-run hysteresis amplitude by more than `2×` and reduce the metastable free-energy barrier across `β_A ∈ [−1.2, −2.0]` so that hot and cold trajectories tunnel together by `s = 240–320`. However, the susceptibility peak stays flat (`χ_P ≤ 0.20`, showing no finite-size critical divergence), and by `β_A = −2.0` to `−2.4` the transition ridge reaches the classical stability wall `β_eff = 0`. No verified second-order continuum 5D UV fixed point opens on these closed quotients before `β_eff → 0`.

---

## 5. Foliation-Free `Γ ⊂ O⁺(3, 1, ℤ)` One-Loop QED Protection Versus Fixed-Clock `O_h × ℤ_t`

Evaluating both the one-loop electron self-energy (one massive electron plus one photon) and photon vacuum polarization (two massive electrons) isolates the clock-rescaling-invariant observable `|c_e − c_γ|`, which cannot be absorbed into any rescaling of temporal versus spatial lattice spacing.

| Regulator & Symmetry | `δ c_e` | `δ c_γ` | Raw `|c_e − c_γ|` | After SM Chadha-Nielsen IR RG (`× 0.3588`) | Excess vs Crab Bound (`10⁻¹⁵`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`Γ`-covariant `s`-invariant Pauli-Villars QED** (`Γ ⊂ O⁺(3, 1, ℤ)`) | `0.000` | `0.000` | **`0.000`** | **`0.000`** | exact zero (`< 10⁻¹⁴`) |
| **Euclidean `D₄` `W(F₄)` + OS `T₊`** (distinct 24-root / 24-dual stencils, `m_e ≠ m_γ`) | `3.05 × 10⁻¹⁶` | `−3.10 × 10⁻¹⁸` | **`3.09 × 10⁻¹⁶`** | **`1.11 × 10⁻¹⁶`** | exact zero (`< 10⁻¹⁴`) |
| **Fixed-clock `O_h × ℤ_t`** (identical `D₃ × ℤ_t` stencils, `m_e ≠ m_γ`) | `−1.360 × 10⁻⁴` | `−9.404 × 10⁻⁵` | **`4.191 × 10⁻⁵`** | **`1.504 × 10⁻⁵`** | **`+10.18 dex`** |
| **Fixed-clock `O_h × ℤ_t`** (cubic electron + `D₃` photon, tree `c_e = c_γ = 1`) | `−6.142 × 10⁻⁵` | `1.635 × 10⁻¹⁷` | **`6.142 × 10⁻⁵`** | **`2.204 × 10⁻⁵`** | **`+10.34 dex`** |

Under the `Γ`-covariant Pauli-Villars kernel, independent Richardson probes approaching `p² = 0` from timelike (`p² < 0`) and spacelike (`p² > 0`) sides yield `|c_e − c_γ| = 0.000`, exact Ward identity residual `2.71 × 10⁻²⁰`, exact integer boost covariance residuals `2.17 × 10⁻¹⁹` (`Λ_{xy}` electron), `1.30 × 10⁻¹⁸` (`Λ₁₁₁` electron), and `1.73 × 10⁻¹⁸` (`Λ_{xy}` photon tensor), and exact `0.00` relative error for the position-space causal Bessel kernel `K_PV(s)` across `80` `D₃,₁` causal vectors and `4` integer boosts. By contrast, fixed-clock `O_h × ℤ_t` splits `c_e` and `c_γ` by `O(α) ~ 4 × 10⁻⁵` to `6 × 10⁻⁵` even when both species share the exact same kinetic operator and tree-level speed `c = 1`, exceeding the Crab Nebula synchrotron bound by `+10.18` to `+10.34` orders of magnitude after SM Chadha-Nielsen IR running.

---

## 6. Exact `D₃,₁` Hyperboloid Lattice-Point Growth and the Non-Compactness No-Go Theorem

Although `Γ = ⟨O_h, Λ_{xy}, Λ_{yz}, Λ_{zx}⟩ ⊂ O⁺(3, 1, ℤ)` kills every anisotropic tensor invariant of every order, the Lorentzian hyperboloids `H_s = {x ∈ D₃,₁ : t² − |x|² = s, t > 0}` are non-compact and contain infinitely many lattice points. Exact enumeration on `D₃,₁` up to `T = 64` quantifies this trade-off directly:

| Time Ceiling `T` | `N(s = 0)` | `N(s = 0) / T²` | `N(s = 2)` | `N(s = 4)` | `N(s = 8)` | `∑_{s=0} t²` | `I(α = 0.5)` | `I(α = 1.0)` | `I(α = 2.0)` | `Λ_{xy}` Boost Violation (`α = 2`) |
| :---: | ---: | :---: | ---: | ---: | ---: | :---: | :---: | :---: | :---: | :---: |
| `4` | `48` | `3.0000` | `60` | `33` | `18` | `3.960 × 10²` | `8.08` | `1.201` | `0.03675` | `6.27 × 10⁻¹` |
| `8` | `168` | `2.6250` | `204` | `165` | `210` | `5.256 × 10³` | `17.15` | `1.784` | `0.03931` | `2.43 × 10⁻¹` |
| `12` | `408` | `2.8333` | `360` | `453` | `402` | `3.028 × 10⁴` | `23.87` | `2.076` | `0.03986` | `1.54 × 10⁻¹` |
| `16` | `696` | `2.7188` | `792` | `749` | `786` | `8.933 × 10⁴` | `37.11` | `2.483` | `0.04026` | `1.01 × 10⁻¹` |
| `24` | `1,584` | `2.7500` | `1,560` | `1,661` | `1,902` | `4.628 × 10⁵` | `53.58` | `2.840` | `0.04043` | `4.04 × 10⁻²` |
| `32` | `2,712` | `2.6484` | `2,664` | `2,981` | `3,390` | `1.361 × 10⁶` | `70.93` | `3.114` | `0.04050` | `2.72 × 10⁻²` |
| `48` | `6,192` | `2.6875` | `6,120` | `7,049` | `7,422` | `7.103 × 10⁶` | `109.98` | `3.561` | `0.04056` | `1.15 × 10⁻²` |
| `64` | `11,208` | `2.7363` | `10,932` | `12,289` | `13,134` | `2.336 × 10⁷` | `148.11` | `3.866` | `0.04058` | `6.93 × 10⁻³` |

Log-log fits over `T ∈ [12, 64]` verify every theoretical exponent:

- **Quadratic hyperboloid shell growth:** `N(s = 0, 1 ≤ t ≤ T) ~ T^{1.980}`, `N(s = 2) ~ T^{1.983}`, and `N(s = 4) ~ T^{1.993}` (`N₀ / T² ≈ 2.74`).
- **Quartic UV divergence of raw position-space Taylor moments:** Summing `t²` over the null shell `s = 0` grows as `T^{3.971}`, proving that any raw constant-weight `s`-invariant hyperboloid sum has a quartically divergent second moment `Z₂^{μν}`.
- **Exact `BigInt` infinite orbits:** Under `Λ_{xy} ∈ Γ`, the minimal vectors `(1, 1, 0, 0)` (`s = 0`), `(2, 1, 1, 0)` (`s = 2`), and `(2, 0, 0, 0)` (`s = 4`) preserve `s` identically while their time coordinates explode exponentially (`t₁₀ / t₉ = 5.828427 = 3 + 2√2`), proving that every non-origin `Γ`-orbit is infinite.
- **Convergence and truncation trade-off:** Damped hyperboloid sums `I(α) = ∑_{H₂, t ≤ T} (1 + η(p, x)²)^{−α}` diverge linearly at `α = 0.5` (`8.08 → 148.11`) and logarithmically at `α = 1.0` (`1.201 → 3.866`), converge only for `α > 1` (`I(2.0) → 0.04058`), and suffer `O(T^{−1.879})` boost violation under any finite time-shell cutoff `t ≤ T`.

This closes the discrete radiative Lorentz dichotomy cleanly. A strictly finite-cardinality local QCA update on `D₃,₁` cannot be strictly `O⁺(3, 1, ℤ)`-invariant, because including even one causal neighbor forces an infinite `Γ`-orbit (`deg = ∞`). Consequently, radiative dim-4 and dim-6 Lorentz protection on a discrete substrate has exactly two honest realizations:

1. **Infinite-degree non-local causal-set / hyperboloid links** (such as Bombelli-Henson-Sorkin Poisson sprinkling with alternating-layer cancellation along non-compact hyperboloids), or
2. **Finite-degree local Euclidean `W(F₄)` path integrals on `D₄`** (`z = 24` finite neighbors on compact Euclidean spheres, exact `|c_e − c_γ| < 10⁻¹⁴` and zero dim-6 anisotropy) analytically continued to Lorentzian signature through the Bargmann-Hall-Wightman forward tube `T₊`.

---

## 7. Honest Boundary Ledger

1. **What is rigorously established here:**
   - Exact curved 5D continuum calibration on `{3, 3, 3, 4, 3}` gives `Vol₅ = (7/12) ζ(3)`, `⋆₂^vol(3-cycle) = 2.032241 L_AdS`, and `⋆₂^vol(4-cycle) = 0.270224 L_AdS`, shifting `g₅² = 1.39224` onto the Coulomb side (`β_phys = 8.758` vs `β_c ≈ 7.40`, `g_{5,c}² = 1.6478`) of the bare triangular `SU(3)` transition on closed `V₄`.
   - Pure octahedral four-cycles (`z₄ = 10`) strengthen first-order hysteresis (`+0.1667` vs `+0.0560` on `V₄`), introduce `b₁ = 46` (`Q₂`) and `b₁ = 142` (`V₄`) spurious flat odd-cycle zero modes that wash out odd Wilson loops, and shrink the calibrated physical `SU(2)` Coulomb window `g_{5,c}²` by `3.76×`.
   - Deep negative `β_A` weakens the first-order barrier substantially on closed `Q₂` and `V₄` (closing `320`-sweep hysteresis across `β_A ∈ [−1.2, −2.0]`), but drives `β_eff = β_F + (8/3) β_A` to `0` without a diverging susceptibility peak.
   - One-loop electron-photon speed splitting `|c_e − c_γ|` vanishes to `< 10⁻¹⁴` under both `Γ`-covariant Pauli-Villars QED and finite-degree Euclidean `D₄` `W(F₄)` + `T₊`, while fixed-clock `O_h × ℤ_t` violates Crab Nebula bounds by `+10.18` to `+10.34` orders of magnitude.
   - Exact `D₃,₁` hyperboloid counting (`N ~ T²`, `∑ t² ~ T⁴`) and `BigInt` `Λ_{xy}` orbits prove sharply that finite-degree local Lorentzian QCAs cannot preserve `O⁺(3, 1, ℤ)`.
2. **What remains open outside this interactive finite-volume study:**
   - **Larger closed quotients and `SU(3)` fundamental-adjoint scaling:** Confirming whether a genuine second-order 5D critical endpoint exists anywhere in the `(β_F, β_A)` plane (or for `SU(3)` with mixed fundamental-adjoint couplings) requires finite-size scaling of susceptibility and Binder cumulants across larger closed congruence manifolds (such as `V₄⁽⁴⁾` at `384` cells and `Q₃` at `6,318` cells) using multicanonical reweighting.
   - **Direct dynamical `SU(3)` confirmation at `β = 8.76`:** While `8.758 > 7.40` places `g₅² = 1.39224` on the Coulomb side of `V₄`'s `SU(3)` transition under the exact hyperbolic triangle area `A₃ = 0.3597`, using the flat Euclidean chord area `A_Euc = 0.4011` lowers `β_phys` to `7.04`–`7.32` (right on the transition edge), so finite-curvature `O(a² / L_AdS²)` lattice-to-continuum matching uncertainties are `O(15%–20%)` at `d_cell ≈ L_AdS`.
   - **Real-time Lorentzian QCA construction:** The non-compactness theorem proves that a finite-neighbor fixed-clock unitary QCA cannot avoid `O_h × ℤ_t` radiative dim-4 splitting on its own, leaving Euclidean `W(F₄)` + `T₊` reconstruction or infinite-degree causal-set dynamics as the only two mathematically consistent routes to radiative Lorentz protection.
