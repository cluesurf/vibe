# Non-Perturbative 5D `SU(3)` Lattice Monte Carlo on `D₄ × [0, 5]` vs `ℤ⁴ × [0, 5]`

This technical study directly tests the non-perturbative 5D `SU(3)` Yang-Mills phase diagram on the `D₄ × [0, 5]` orbifold slab and periodic `D₄ × S¹₅` torus against the standard hypercubic `ℤ⁴ × [0, 5]` benchmark, with zero external dependencies, zero platform PRNG variance (`SplitMix32`-seeded 53-bit `xoshiro128++`), and exact continuum `F_{MN}²` action matching. The specific question is whether `D₄ × [0, 5]` places the physical `L₅ = ΔD = 5` minimal Pati-Salam unification coupling `g₅² = 5 · 4π / 45.13 = 1.39224` (established in [cc-sequestering-and-nonabelian-d4-window.md](cc-sequestering-and-nonabelian-d4-window.md) and [wall-breakers-chiral-33343-brane-and-d4-clusters.md](wall-breakers-chiral-33343-brane-and-d4-clusters.md)) inside the 5D deconfined Coulomb phase or on the confined side of the bulk transition.

All simulation routines and verification checks live in [code/physics/five-d-su3-d4-monte-carlo-lab.ts](../code/physics/five-d-su3-d4-monte-carlo-lab.ts) and execute locally with fail-closed assertions via [test/experiment/five-d-su3-d4-monte-carlo-lab.ts](../test/experiment/five-d-su3-d4-monte-carlo-lab.ts):

```sh
node --experimental-strip-types test/experiment/five-d-su3-d4-monte-carlo-lab.ts
```

The production phase-diagram ensembles reported below span `236` independent cold-start and hot-start trajectories (`150` thermalization sweeps plus `180` to `250` measurement sweeps per trajectory, with `1` Cabibbo-Marinari 3-subgroup heatbath sweep and `2` exact microcanonical over-relaxation sweeps per compound sweep) across `L = 4` (`640` sites on `D₄`, `1,280` sites on `ℤ⁴`) and `L = 6` (`3,240` sites and `41,472` active links on `D₄`, `6,480` sites and `31,104` active links on `ℤ⁴`).

---

## Executive Verdict

| Lattice and Boundary Regime | Exact Continuum Couplings (`a₄ = 1, a₅ = 1/γ`) | Non-Perturbative Critical Coupling `g_{5,c}²` | Phase at `g₅² = 1.39224` (`L₅ = 5, α_GUT⁻¹ = 45.13`) | Honest Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **`D₄ × [0, 5]` open (`γ = 1`, `L = 4, 6`)** | `β_△ = 3 / g₅²`, `β_rect = 1 / g₅²` | **`g_{5,c,5D}² = 0.84 ± 0.01`** (`ΔP₅ = 0.1453` on `L = 6`), 4D peak at `0.88` | **DEEP CONFINED** (`⟨P₄⟩ = 0.1527`, `⟨P₅⟩ = 0.0427`, `⟨|L₄|⟩ = 0.0126` on `L = 6`) | **CONFINED** (`1.66×` past isotropic `D₄` Coulomb edge) |
| **`D₄ × S¹₅` periodic (`γ = 1`, `L = 4`)** | `β_△ = 3 / g₅²`, `β_rect = 1 / g₅²` | **`g_{5,c,5D}² = 0.85 ± 0.01`**, 4D peak at `0.88` (`χ_{P₄} = 2.22`) | **DEEP CONFINED** (`⟨P₄⟩ = 0.1530`, `⟨P₅⟩ = 0.0427`, `⟨|L₄|⟩ = 0.0239`) | **CONFINED** (open vs periodic shift `< 0.5%` on `D₄`) |
| **`ℤ⁴ × [0, 5]` open (`γ = 1`, `L = 4, 6`)** | `β_□ = 6 / g₅²`, `β_rect = 6 / g₅²` | **`g_{5,c}² = 1.34 ± 0.02`** (`β_c = 4.48 ± 0.07`, `ΔP₄ = 0.1523` on `L = 6`) | **CONFINED** (`⟨P₄⟩ = 0.3335`, `⟨|L₄|⟩ = 0.0094`, `σ a₄² = 1.08` on `L = 6`) | **CONFINED** (open boundary shifts `g_{5,c}²` down by `3%`) |
| **`ℤ⁴ × S¹₅` periodic (`γ = 1`, `L = 4`)** | `β_□ = 6 / g₅²`, `β_rect = 6 / g₅²` | **`g_{5,c}² = 1.38 ± 0.04`** (`β_c = 4.35 ± 0.12`, band `[1.34, 1.42]`) | **METASTABLE TRANSITION** (`⟨P₄⟩ = 0.5201` cold vs `0.3364` hot, `ΔP₄ = 0.1837`) | **KNIFE-EDGE** (reproduces literature `β_c ≈ 4.35–4.42`) |
| **`D₄ × [0, 5]` equal-`β` (`γ = √3`, `L = 4`)** | `β_△ = β_rect = √3 / g₅²` | **`g_{5,c}² = 0.60 ± 0.02`** (`β_c = 2.89`, `ΔP₄ = 0.2246`, `ΔP₅ = 0.2735`) | **DEEP CONFINED** (`⟨P₄⟩ < 0.09`, `⟨P₅⟩ < 0.09`) | Confirms lower `g_{5,c}²(D₄)` is intrinsic to `β_△ = 3 / (γ g₅²)` |
| **`D₄ × [0, 5]` anisotropic fixed `α_GUT⁻¹ = 45.13`** (`L₅ = 5`, `β_△ = 2.155` fixed, `L = 4, 6`) | `β_△ = 2.155`, `β_rect = γ² / 1.39224` | **`γ_c = 2.60 ± 0.05`** (`β_{rect,c} = 4.85 ± 0.20`, `ΔP₄ = 0.1800`) | **COULOMB DECONFINED FOR `γ ≥ 2.70`** (`L = 6` at `γ = 3.0`: `⟨P₄⟩ = 0.4639`, `⟨P₅⟩ = 0.6541`, `σ a₄² = 0.111`) | **OPENS COULOMB WINDOW AT `L₅ = 5`** (trade-off: `g₅² / a₄ = 1.392 / γ ≤ 0.52`, `L₅^{phys} ≤ 1.85 a₄`) |
| **`D₄ × [0, L₅]` isotropic fixed `α_GUT⁻¹ = 45.13`** (`γ = 1`, `L = 4`) | `g₅²(L₅) = 0.27845 L₅` | **`L₅ ≤ 3`** (`g₅² = 0.8353` at edge, `L₅ = 2` deep Coulomb) | `L₅ = 3`: `⟨P₄⟩ = 0.539`, `σ a₄² = 0.228`. `L₅ = 4, 5`: **CONFINED** | **OPENS ISOTROPIC COULOMB WINDOW FOR `L₅ ≤ 3`** (trade-off: departs from `L₅ = ΔD = 5`) |

**Bottom-line physical answer:** Isotropic (`a₄ = a₅ = 1`) 5D `SU(3)` Wilson gauge theory on `D₄ × [0, 5]` does **not** widen the continuum-matched 5D Coulomb window above `ℤ⁴ × [0, 5]`. Instead, it **narrows** the isotropic Coulomb window from `g_{5,c}²(ℤ⁴) = 1.34` (open) / `1.38` (periodic) down to **`g_{5,c,5D}²(D₄) = 0.84 ± 0.01`**, placing the isotropic `L₅ = 5` unification point `g₅² = 1.39224` firmly inside the confined phase. Keeping both `L₅ = 5` and `α_GUT⁻¹ = 45.13` inside a deconfined Coulomb phase on `D₄ × [0, 5]` with Wilson gauge action requires either fifth-dimension anisotropy **`γ = a₄ / a₅ ≥ 2.70`** (`β_rect ≥ 5.24` locking the `5` slices together), reducing the isotropic layer count to **`L₅ ≤ 3`**, or modifying the lattice action beyond the single-plaquette Wilson term.

---

## 1. Exact Continuum `F_{MN}²` Action Matching and Engine Verification

In five dimensions the gauge coupling `g₅²` carries dimension of length (`[g₅²] = L`). To compare `D₄ × [0, L₅]` and `ℤ⁴ × [0, L₅]` without fudge factors, both lattices are normalized to unit nearest-neighbor 4D bond length `ℓ = a₄ = 1` and transverse layer spacing `a₅ = 1 / γ` (`γ = a₄ / a₅`).

### Lattice Geometry and Exact Coupling Derivation

1. **`ℤ⁴ × [0, L₅]`:** Integer sites `x ∈ (ℤ / Lℤ)⁴`, `N₄ = L⁴` sites per layer, site volume `V_site(ℤ⁴) = a₄⁴ = 1`, `4` forward 4D links per site, `6` unit squares per site (`6` squares per 4D link), and `4` vertical 5D rectangles per site. For `F_{MN} = F_{MN}^a T^a` with `Tr(T^a T^b) = 1/2 δ^{ab}`, the continuum Euclidean action per 5D site is `S_site = (V_{5,site} / g₅²) ∑_{M<N} Tr(F_{MN}²)`. Since a unit plaquette expands as `Re Tr(I − U_p) = (1/2) A_p² Tr(F_{MN}²)`, matching `S_lat = (β_4D / 3) ∑ Re Tr(I − U_4D) + (β_5D / 3) ∑ Re Tr(I − U_5D)` gives:
   - `β_□(ℤ⁴) = 6 a₅ / g₅² = 6 / (γ g₅²)`
   - `β_rect(ℤ⁴) = 6 a₄² / (a₅ g₅²) = 6 γ / g₅²`
2. **`D₄ × [0, L₅]`:** Even-parity sites `{n ∈ (ℤ / Lℤ)⁴ : (n₀ + n₁ + n₂ + n₃) mod 2 = 0}` with even `L`, `N₄ = L⁴ / 2` sites per layer, physical coordinates `x = (a₄ / √2) n` giving nearest-neighbor length `||e_a|| = a₄ = 1` and Voronoi 24-cell site volume `V_site(D₄) = 2 · (a₄ / √2)⁴ = (1/2) a₄⁴`. Each site carries `12` forward 4D links (`24` nearest neighbors), `32` unique equilateral triangles of physical area `(√3 / 4) a₄²` (`8` triangles per 4D link), and `12` forward 5D rectangles (`24` rectangles per vertical 5D link).
   - **4D triangles:** Across the `32` unique triangles per site, `∑_△ (e₁ ∧ e₂)_{01}² = 4 a₄⁴`, so `∑_△ Φ_△² = (1/4) ∑_△ (e₁ ∧ e₂)_{01}² F_{01}² = 1 · a₄⁴ F_{01}²`, matching `ℤ⁴`'s per-site sum of squared plaquette areas (`1 · a₄⁴`) identically while occupying **half** the 4D volume (`V_site(D₄) = 1/2`). Therefore:
     `β_△(D₄) = 3 a₅ / g₅² = 3 / (γ g₅²) = (1/2) β_□(ℤ⁴)`
   - **5D rectangles:** Across the `12` forward links `e_a` per site, `6` carry `|e_{a,0}| = a₄ / √2`, giving `∑_a (e_{a,0} a₅)² = 3 a₄² a₅²` (`3×` larger than `ℤ⁴` per site, inside `1/2` the volume, for a `6×` higher action density per unit `β_rect`). Therefore:
     `β_rect(D₄) = a₄² / (a₅ g₅²) = γ / g₅² = (1/6) β_rect(ℤ⁴)`
   - **Exact consistency with Hamiltonian `c_B` and `c_E`:** The ratios `β_△ / β_□ = 1/2` and `β_rect(D₄) / β_rect(ℤ⁴) = 1/6` reproduce the exact Hamiltonian magnetic and electric coefficients `c_B(D₄) = 1/2` and `c_E(D₄) = 6` derived independently in [cc-sequestering-and-nonabelian-d4-window.md](cc-sequestering-and-nonabelian-d4-window.md).
   - **At `g₅² = 1.39224` and isotropic `γ = 1`:** `D₄` takes `β_△ = 2.1548` and `β_rect = 0.7183`, whereas `ℤ⁴` takes `β_□ = β_rect = 4.3096`.

### Automated Numerical Verification Results

Every algebraic, continuum, and statistical invariant passes fail-closed assertions in `test/experiment/five-d-su3-d4-monte-carlo-lab.ts`:

| Verification Audit | Measured Error or Value | Tolerance / Analytical Target | Status |
| :--- | :--- | :--- | :---: |
| Abelian linear `A_M = −½ F_{MN} x_N` (`F₀₁, F₀₂, F₀₅`, `ε = 10⁻⁴`, `γ = 1` & `γ = 2`, `D₄` & `ℤ⁴`) | max rel error `2.08 × 10⁻¹⁰` (`1.30 × 10⁻¹¹` on `D₄` `F₀₁`) | `< 10⁻⁹` (exact `O(ε²)` analytical `1/48 · ε²`) | PASS |
| Abelian linear probe at `ε = 10⁻³` (`D₄` & `ℤ⁴`) | max rel error `2.08 × 10⁻⁸` (`1.30 × 10⁻⁹` on `D₄` `F₀₁`) | `< 3 × 10⁻⁸` (exact `100×` scaling from `ε = 10⁻⁴`) | PASS |
| Periodic non-Abelian constant `A_M` (`α = 2 × 10⁻³`, `ε = 4 × 10⁻⁶`, full `Lattice5D` torus) | max rel error `6.67 × 10⁻⁷` (`2.22 × 10⁻⁷` on `D₄` `F₀₁`) | `< 10⁻⁶` (exact BCH `O(α²)` scaling) | PASS |
| `SU(3)` unitarity `||U†U − I||_∞` and `|det U − 1|` after hot start + heatbath | `8.88 × 10⁻¹⁶` and `8.88 × 10⁻¹⁶` | `< 10⁻¹³` | PASS |
| Local `SU(3)` gauge invariance (`ΔS`, `ΔP₄`, `ΔP₅`, `Δ|L₄|`, `ΔW(R,T)`) | `ΔS = 1.46 × 10⁻¹¹`, `ΔObs = 5.55 × 10⁻¹⁷` | `< 10⁻¹⁰`, `< 10⁻¹²` | PASS |
| Exact single-link staple identity `ΔS = −(1/3) Re Tr((U' − U) Σ)` (`4D` & `5D` links) | `7.89 × 10⁻¹²` | `< 10⁻¹⁰` | PASS |
| Full-lattice microcanonical over-relaxation action conservation | `1.02 × 10⁻¹⁰` | `< 10⁻⁹` | PASS |
| Hybrid Creutz + Kennedy-Pendleton `SU(2)` heatbath vs exact `I₂(α) / I₁(α)` (`24,000` samples) | max `|Z| = 2.70` across `α ∈ {0.3, 1.0, 2.0, 5.0}` | `< 4.5` | PASS |
| Weak-coupling equipartition `⟨S⟩ / [4 (N_link − N_site + 1)]` at `g₅² = 0.05` | `D₄`: `1.0057`, `ℤ⁴`: `0.9994` | `1.00 ± 0.04` | PASS |
| Strong-coupling `D₄` plaquette ratios `⟨P₄⟩ / (β_△/18)`, `⟨P₅⟩ / (β_rect/18)` at `g₅² = 15` | `1.049` and `0.931` | `1.00 ± 0.15` | PASS |

---

## 2. Isotropic 5D Phase Diagram: `D₄ × [0, 5]` vs `ℤ⁴ × [0, 5]` (`γ = 1`)

### Full Coupling Scan on Open `[0, 5]` Slabs (`L = 6` on `D₄`, `L = 4` on `ℤ⁴`, `150` Therm + `200` Meas Sweeps)

Physical string tension is extracted from planar Wilson loops via the Creutz ratio `χ(2, 2) = −ln[W(2,2) W(1,1) / W(1,2)²]`, divided by the unit loop physical area (`1` for `ℤ⁴` squares, `√3 / 2` for `D₄` `60°` rhombi), and reported only when `W(2,2)` exceeds `3 σ` above statistical noise (`noise` denotes area-law suppression below the `10⁻⁴` measurement noise floor).

#### `D₄ × [0, 5]` Open Slab at `L = 6` (`N₄ = 648`, `3,240` Sites, `41,472` Active Links)

| `g₅²` | `β_△` | `β_rect` | `⟨P₄⟩` Cold / Hot | `⟨P₄⟩` Bulk / Bnd | `⟨P₅⟩` Cold / Hot | `χ_{P₄}` (c/h) | `⟨|L₄|⟩` (c/h) | `W(1,1) / W(1,2) / W(2,2)` (cold) | `σ a₄²` (c/h) | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `0.4000` | `7.500` | `2.500` | `0.8169 / 0.8169` | `0.8199 / 0.8125` | `0.7238 / 0.7237` | `0.023 / 0.023` | `0.434 / 0.217` | `0.724 / 0.588 / 0.460` | `0.042 / 0.043` | Coulomb |
| `0.7000` | `4.286` | `1.429` | `0.6499 / 0.6497` | `0.6552 / 0.6419` | `0.4615 / 0.4616` | `0.095 / 0.087` | `0.152 / 0.159` | `0.493 / 0.307 / 0.173` | `0.112 / 0.114` | Coulomb |
| `0.7800` | `3.846` | `1.282` | `0.5932 / 0.5935` | `0.5992 / 0.5842` | `0.3650 / 0.3654` | `0.140 / 0.125` | `0.073 / 0.056` | `0.420 / 0.232 / 0.111` | `0.165 / 0.159` | Coulomb |
| `0.8000` | `3.750` | `1.250` | `0.5773 / 0.5775` | `0.5836 / 0.5680` | `0.3365 / 0.3366` | `0.192 / 0.172` | `0.060 / 0.040` | `0.400 / 0.212 / 0.097` | `0.169 / 0.170` | Coulomb |
| `0.8200` | `3.659` | `1.220` | `0.5596 / 0.5595` | `0.5659 / 0.5503` | `0.3022 / 0.3014` | `0.207 / 0.175` | `0.056 / 0.071` | `0.377 / 0.191 / 0.082` | `0.196 / 0.201` | Coulomb |
| **`0.8400`** | **`3.571`** | **`1.190`** | **`0.5390 / 0.5148`** | `0.5449 / 0.5300` | **`0.2547 / 0.1094`** | `0.221 / 0.271` | **`0.050 / 0.016`** | `0.351 / 0.167 / 0.065` | **`0.231 / 0.366`** | **1st-Order Layer Decoupling (`ΔP₅ = 0.1453`)** |
| `0.8600` | `3.488` | `1.163` | `0.4848 / 0.4844` | `0.4864 / 0.4825` | `0.0931 / 0.0931` | `0.311 / 0.487` | `0.014 / 0.014` | `0.280 / 0.104 / 0.025` | `0.505 / 0.502` | Layered Decoupled |
| **`0.8800`** | **`3.409`** | **`1.136`** | `0.4135 / 0.4153` | `0.4144 / 0.4120` | `0.0805 / 0.0804` | **`1.112 / 0.919`** | `0.013 / 0.013` | `0.195 / 0.047 / 0.004` | `1.239 / 1.226` | Confined (4D `D₄` `χ_{P₄}` Peak) |
| `0.9000` | `3.333` | `1.111` | `0.3600 / 0.3590` | `0.3607 / 0.3589` | `0.0744 / 0.0745` | `0.404 / 0.514` | `0.013 / 0.013` | `0.142 / 0.023 / 0.001` | `1.572 / noise` | Confined |
| `1.0000` | `3.000` | `1.000` | `0.2627 / 0.2628` | `0.2626 / 0.2628` | `0.0629 / 0.0628` | `0.167 / 0.184` | `0.013 / 0.013` | `0.071 / 0.005 / 0.000` | `noise / noise` | Confined |
| **`1.3922`** | **`2.155`** | **`0.718`** | **`0.1526 / 0.1528`** | `0.1527 / 0.1525` | **`0.0427 / 0.0428`** | `0.099 / 0.103` | **`0.013 / 0.013`** | **`0.024 / 0.001 / 0.000`** | **`noise / noise`** | **Deep Confined** |
| `2.0000` | `1.500` | `0.500` | `0.0967 / 0.0967` | `0.0968 / 0.0966` | `0.0289 / 0.0290` | `0.069 / 0.081` | `0.013 / 0.013` | `0.010 / 0.000 / 0.000` | `noise / noise` | Deep Confined |
| `3.5000` | `0.857` | `0.286` | `0.0514 / 0.0514` | `0.0514 / 0.0514` | `0.0163 / 0.0163` | `0.067 / 0.077` | `0.014 / 0.013` | `0.003 / 0.000 / 0.000` | `noise / noise` | Deep Confined |

Finite-size agreement between `L = 4` (`640` sites) and `L = 6` (`3,240` sites) on `D₄ × [0, 5]` is tighter than `0.001` everywhere away from `g₅² = 0.84` (for instance at `g₅² = 1.3922`, `⟨P₄⟩ = 0.1530 / 0.1529` on `L = 4` vs `0.1526 / 0.1528` on `L = 6`, while the confined Polyakov noise floor scales down cleanly as `1 / √N_loops`: `0.0224 × (4/6)^{3/2} = 0.0122` vs measured `0.0126`). At `g₅² = 0.840`, increasing volume from `L = 4` to `L = 6` sharpens the 5D layer-decoupling transition into an unmistakable first-order hysteresis loop (`ΔP₅ = 0.1453`, `ΔP₄ = 0.0242`, `⟨|L₄|⟩` dropping from `0.0504` to `0.0157`).

#### `ℤ⁴ × [0, 5]` Open Slab vs Periodic `ℤ⁴ × S¹₅` (`L = 4`, plus `L = 6` Open Check)

| `g₅²` | `β_□ = β_rect` | Open `L = 4` `⟨P₄⟩` (c/h) | Open `L = 4` `⟨|L₄|⟩` (c/h) | Open `L = 4` `σ a₄²` (c/h) | Periodic `L = 4` `⟨P₄⟩` (c/h) | Open `L = 6` `⟨P₄⟩` (c/h) | Open `L = 6` `σ a₄²` (c/h) | Open Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `0.7000` | `8.571` | `0.7896 / 0.7892` | `0.615 / 0.596` | `0.050 / 0.053` | `0.7986 / 0.7985` | `n/a` | `n/a` | Coulomb |
| `1.0000` | `6.000` | `0.6819 / 0.6823` | `0.455 / 0.413` | `0.094 / 0.095` | `0.6975 / 0.6980` | `n/a` | `n/a` | Coulomb |
| `1.2000` | `5.000` | `0.5967 / 0.5962` | `0.326 / 0.321` | `0.148 / 0.152` | `0.6195 / 0.6189` | `n/a` | `n/a` | Coulomb |
| `1.2800` | `4.688` | `0.5538 / 0.5550` | `0.221 / 0.268` | `0.191 / 0.186` | `0.5818 / 0.5823` | `0.5416 / 0.5418` (`g₅²=1.30`) | `0.210 / 0.214` | Coulomb |
| **`1.3200`** | **`4.545`** | **`0.5291 / 0.3779`** | **`0.235 / 0.018`** | **`0.214 / 0.895`** | `0.5617 / 0.5613` | `n/a` | `n/a` | **1st-Order Hysteresis (`ΔP₄ = 0.151`)** |
| **`1.3400`** | **`4.478`** | **`0.5140 / 0.3603`** | **`0.195 / 0.018`** | **`0.239 / 0.982`** | **`0.5504 / 0.3677`** | **`0.5122 / 0.3599`** | **`0.253 / 0.998`** | **1st-Order Hysteresis (`ΔP₄ = 0.152`)** |
| **`1.3600`** | **`4.412`** | **`0.4893 / 0.3490`** | **`0.182 / 0.018`** | **`0.274 / 1.018`** | **`0.5397 / 0.3537`** | `n/a` | `n/a` | **1st-Order Hysteresis (`ΔP₄ = 0.140`)** |
| `1.3800` | `4.348` | `0.3392 / 0.3384` | `0.018 / 0.019` | `1.077 / 1.082` | **`0.5264 / 0.3428`** | `n/a` | `n/a` | Confined (Periodic Hysteresis) |
| **`1.3922`** | **`4.310`** | **`0.3332 / 0.3338`** | **`0.018 / 0.016`** | **`1.116 / 1.049`** | **`0.5201 / 0.3364`** | **`0.3333 / 0.3337`** | **`1.053 / 1.100`** | **Confined Open / Hysteresis Periodic** |
| `1.4200` | `4.225` | `0.3225 / 0.3227` | `0.018 / 0.017` | `1.094 / 1.123` | **`0.4948 / 0.3250`** | `n/a` | `n/a` | Confined (Periodic Hysteresis) |
| `1.4500` | `4.138` | `0.3116 / 0.3116` | `0.016 / 0.017` | `1.152 / 1.032` | `0.3146 / 0.3135` | `n/a` | `n/a` | Confined |

### Physical Origin of the `D₄` vs `ℤ⁴` Shift and Open Boundary Effects

1. **Why isotropic `D₄ × [0, 5]` confines earlier (`g_{5,c}² = 0.84` vs `1.34` on `ℤ⁴`):** Two exact geometric mechanisms combine. First, because `[g₅²] = L`, holding nearest-neighbor bond length `a₄ = 1` gives `D₄` twice the site density (`V_site = 1/2` vs `1`) and `10.67×` the 4D plaquette density per unit volume, forcing `β_△(D₄) = 3 / g₅²` (`1/2` of `ℤ⁴`) and `β_rect(D₄) = 1 / g₅²` (`1/6` of `ℤ⁴`). Thus the total weak-coupling staple weight per 4D link is `(8 · 3 + 2 · 1) / g₅² = 26 / g₅²` on `D₄` versus `8 · 6 / g₅² = 48 / g₅²` on `ℤ⁴` (`0.542×`), and each 5D link carries `24 · 1 / g₅² = 24 / g₅²` (`0.500×`). Second, the exact continuum ratio `β_rect / β_△ = 1 / 3` places isotropic `D₄ × [0, 5]` in the Fu-Nielsen layered-transition region of the 5D `(β_4D, β_5D)` phase diagram: the `5` layers decouple first at `g₅² = 0.84` (`⟨P₅⟩` drops from `0.255` to `0.093`), after which each decoupled 4D `D₄` layer crosses its own 4D strong-coupling crossover peak at `g₅² = 0.88` (`β_△ = 3.41`, `χ_{P₄} = 2.00` to `2.22`).
2. **Volume-matched spacing and equal-`β` control (`γ = √3`):** Rescaling `D₄` to its Voronoi volume-equivalent spacing `a_vol = V_site(D₄)^{1/4} = 2^{-1/4} = 0.8409` raises `g_{5,c}²(D₄) / a_vol = 0.84 / 0.8409 = 1.00`, which still sits `25%` below `ℤ⁴`'s `1.34` and `28%` below `1.3922`. Furthermore, setting `γ = √3 = 1.732` so that `β_△ = β_rect = √3 / g₅²` eliminates layer decoupling completely and collapses `D₄ × [0, 5]` to a single giant first-order bulk transition at `g_{5,c}²(γ = √3) = 0.60 ± 0.02` (`β_c = 2.89`, `⟨P₄⟩ = 0.4896 / 0.2649`, `ΔP₄ = 0.2246`, `⟨P₅⟩ = 0.5159 / 0.2423`, `ΔP₅ = 0.2735`), confirming that the narrower bond-unit Coulomb window is an intrinsic property of `D₄`'s continuum-matched single-plaquette Wilson action.
3. **Open vs periodic `[0, 5]` boundary shift:** On `ℤ⁴`, removing the `y = 4 → 0` vertical link strips `1/8 = 12.5%` of each boundary 4D link's staple weight, depressing `⟨P₄⟩` on the boundary layers by `−0.047` at `g₅² = 1.20` (`0.568` vs `0.616` bulk) and shifting `g_{5,c}²` down by `3%` from `1.38` (periodic) to `1.34` (open). On `D₄`, losing one vertical rectangle removes only `1/26 = 3.8%` of a boundary 4D link's staple weight (`−0.013` boundary weakening at `g₅² = 0.70`), leaving open and periodic critical couplings identical within `< 0.5%`.

---

## 3. Exact Shifts That Place `D₄ × [0, L₅]` at `α_GUT⁻¹ = 45.13` in the Coulomb Phase

Because isotropic `D₄ × [0, 5]` confines at `g₅² = 1.39224`, we explicitly measured all three parametric directions capable of restoring the non-perturbative Coulomb phase while tracking their exact physical trade-offs.

### 3A. Anisotropic Fifth-Dimension Spacing `γ = a₄ / a₅` at Fixed `L₅ = 5` and Fixed `α_GUT⁻¹ = 45.13`

Holding the discrete layer count at `L₅ = 5` and fixing the 4D unified coupling `α₄⁻¹ = 4π L₅ a₅ / g₅² = 45.13` fixes `g̃₅² ≡ g₅² / a₅ = 1.3922416`. Under exact continuum matching, `β_△ = 3 a₅ / g₅² = 3 / g̃₅² = 2.1548` stays **strictly constant**, while the 5D inter-layer coupling grows quadratically with anisotropy: `β_rect = a₄² / (a₅ g₅²) = γ² / g̃₅²` (with UV bond-unit coupling `g₅² / a₄ = g̃₅² / γ`).

| `γ = a₄ / a₅` | `g₅² / a₄` | `β_△` | `β_rect` | `L = 4` `⟨P₄⟩` (c/h) | `L = 4` `⟨P₅⟩` (c/h) | `L = 4` `σ a₄²` (c/h) | `L = 6` `⟨P₄⟩` (c/h) | `L = 6` `⟨P₅⟩` (c/h) | `L = 6` `σ a₄²` (c/h) | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `1.000` | `1.3922` | `2.155` | `0.718` | `0.1531 / 0.1529` | `0.0428 / 0.0427` | `noise / noise` | `0.1526 / 0.1528` | `0.0427 / 0.0428` | `noise / noise` | Confined |
| `1.414` | `0.9845` | `2.155` | `1.437` | `0.1530 / 0.1532` | `0.0911 / 0.0914` | `noise / noise` | `n/a` | `n/a` | `n/a` | Confined |
| `2.000` | `0.6961` | `2.155` | `2.873` | `0.1569 / 0.1567` | `0.2050 / 0.2050` | `noise / noise` | `n/a` | `n/a` | `n/a` | Confined |
| `2.500` | `0.5569` | `2.155` | `4.489` | `0.1768 / 0.1761` | `0.3564 / 0.3545` | `noise / noise` | `0.1768 / 0.1765` | `0.3556 / 0.3549` | `noise / noise` | Confined |
| **`2.600`** | **`0.5355`** | **`2.155`** | **`4.855`** | **`0.3684 / 0.1883`** | **`0.5439 / 0.3943`** | **`0.163 / noise`** | `n/a` | `n/a` | `n/a` | **1st-Order Transition (`ΔP₄ = 0.1800`)** |
| `2.700` | `0.5156` | `2.155` | `5.236` | `0.4027 / 0.4023` | `0.5821 / 0.5820` | `0.131 / 0.136` | `n/a` | `n/a` | `n/a` | Coulomb Deconfined |
| `2.800` | `0.4972` | `2.155` | `5.631` | `0.4279 / 0.4275` | `0.6107 / 0.6107` | `0.117 / 0.118` | `0.4264 / 0.4268` | `0.6099 / 0.6100` | `0.136 / 0.108` | Coulomb Deconfined |
| `3.000` | `0.4641` | `2.155` | `6.464` | `0.4639 / 0.4641` | `0.6540 / 0.6541` | `0.116 / 0.105` | `0.4639 / 0.4638` | `0.6541 / 0.6541` | `0.111 / 0.110` | Coulomb Deconfined |
| `3.500` | `0.3978` | `2.155` | `8.799` | `0.5281 / 0.5282` | `0.7294 / 0.7293` | `0.076 / 0.074` | `0.5285 / 0.5282` | `0.7296 / 0.7295` | `0.090 / 0.087` | Coulomb Deconfined |
| `4.000` | `0.3481` | `2.155` | `11.492` | `0.5741 / 0.5736` | `0.7801 / 0.7799` | `0.067 / 0.064` | `n/a` | `n/a` | `n/a` | Coulomb Deconfined |

Raising `γ` past the sharp first-order threshold **`γ_c = 2.60 ± 0.05`** (`β_{rect,c} = 4.85 ± 0.20`) locks the `5` slices together into the unified 4D zero mode (`5 β_△ = 10.774`), dropping the string tension cleanly into the weak-coupling Coulomb regime (`σ a₄² = 0.089` at `γ = 3.50` on `L = 6`) with `< 0.001` finite-size drift between `L = 4` and `L = 6`. The honest physical cost is that fixing `g₅² / a₅ = 1.3922` at `γ ≥ 2.70` simultaneously sets `g₅² / a₄ ≤ 0.516` and narrows the physical slab width to `L₅^{phys} = 5 a₅ ≤ 1.85 a₄`.

### 3B. Negative Control: Varying `γ` at Fixed UV Bond-Unit Coupling `g₅² / a₄ = 1.39224`

Holding `g₅² / a₄ = 1.39224` fixed (`β_△ = 3 / (1.39224 γ)`, `β_rect = γ / 1.39224`) moves directly toward the continuous fifth-dimension Hamiltonian limit at fixed `g₅² / a₄ = 1.39224`. Across `γ ∈ {1.0, √2, 2.0, 3.0}` on `D₄ × [0, 5]` (`L = 4`), the lattice stays deeply confined and `⟨P₄⟩` drops monotonically:
- `γ = 1.000` (`β_△ = 2.155, β_rect = 0.718`): `⟨P₄⟩ = 0.1529`, `⟨P₅⟩ = 0.0427`, `⟨|L₄|⟩ = 0.0245` (Confined)
- `γ = 1.414` (`β_△ = 1.524, β_rect = 1.016`): `⟨P₄⟩ = 0.0986`, `⟨P₅⟩ = 0.0613`, `⟨|L₄|⟩ = 0.0248` (Confined)
- `γ = 2.000` (`β_△ = 1.077, β_rect = 1.437`): `⟨P₄⟩ = 0.0662`, `⟨P₅⟩ = 0.0894`, `⟨|L₄|⟩ = 0.0238` (Confined)
- `γ = 3.000` (`β_△ = 0.718, β_rect = 2.155`): `⟨P₄⟩ = 0.0428`, `⟨P₅⟩ = 0.1404`, `⟨|L₄|⟩ = 0.0245` (Confined)

This independently confirms that the continuous-`y` Kogut-Susskind `SU(3)` rotor limit on `D₄` also confines at `g₅² / a₄ = 1.39224` (where single-link mean-field theory overestimated `g_{cont,c}²`), consistent with the exact `8,000`-state closed-triangle non-perturbative wall discovered in [wall-breakers-chiral-33343-brane-and-d4-clusters.md](wall-breakers-chiral-33343-brane-and-d4-clusters.md).

### 3C. Isotropic (`γ = 1`) Layer-Count Scan at Fixed `α_GUT⁻¹ = 45.13`

Holding `α_GUT⁻¹ = 4π L₅ / g₅² = 45.13` fixed on an isotropic `γ = 1` slab sets `g₅²(L₅) = 0.27845 L₅`:

| `L₅` | `g₅² = 4π L₅ / 45.13` | `β_△` | `β_rect` | `⟨P₄⟩` (c/h) | `⟨P₅⟩` (c/h) | `⟨|L₄|⟩` (c/h) | `σ a₄²` (c/h) | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`2`** | `0.5569` | `5.387` | `1.796` | `0.7287 / 0.7285` | `0.5875 / 0.5881` | `0.250 / 0.244` | `0.075 / 0.078` | **Coulomb Deconfined** |
| **`3`** | `0.8353` | `3.591` | `1.197` | `0.5384 / 0.5396` | `0.2488 / 0.2568` | `0.085 / 0.075` | `0.245 / 0.212` | **Coulomb Edge (`g₅² ≈ g_{5,c}²`)** |
| `4` | `1.1138` | `2.693` | `0.898` | `0.2144 / 0.2147` | `0.0549 / 0.0550` | `0.027 / 0.025` | `noise / noise` | Confined |
| `5` | `1.3922` | `2.155` | `0.718` | `0.1527 / 0.1530` | `0.0429 / 0.0428` | `0.024 / 0.023` | `noise / noise` | Confined |

---

## 4. Brutally Honest Scientific Conclusion

1. **No free lunch from `D₄` geometry alone under single-plaquette Wilson action:** Replacing `ℤ⁴` with `D₄` at isotropic spacing `a₄ = a₅ = 1` does **not** rescue `g₅² = 1.39224` into the 5D Coulomb phase. On the contrary, exact continuum action matching (`β_△ = 3 / g₅²`, `β_rect = 1 / g₅²`) drops the 5D Coulomb boundary from `g_{5,c}² = 1.34 ± 0.02` (`ℤ⁴` open) down to **`g_{5,c,5D}² = 0.84 ± 0.01`** (`D₄` open, verified on `L = 6`), with a narrow Fu-Nielsen decoupled-layer window between `0.84` and `0.88`.
2. **Even on `ℤ⁴ × [0, 5]`, open orbifold boundaries tip `g₅² = 1.39224` into confinement:** Periodic `ℤ⁴ × S¹₅` straddles `g₅² = 1.39224` right inside its first-order hysteresis loop (`g_{5,c}² = 1.38 ± 0.04`), whereas open `ℤ⁴ × [0, 5]` shifts `g_{5,c}²` down to `1.34 ± 0.02`, confining `g₅² = 1.39224` cleanly on both `L = 4` and `L = 6`.
3. **Three concrete, quantitative paths open a genuine non-perturbative `SU(3)` Coulomb phase on `D₄ × [0, L₅]` at `α_GUT⁻¹ = 45.13`:**
   - **Anisotropic fifth-dimension spacing `γ = a₄ / a₅ ≥ 2.70` at fixed `L₅ = 5`** (first-order deconfinement at `γ_c = 2.60 ± 0.05`, verified on `L = 6` at `γ = 2.80, 3.00, 3.50`, corresponding to `a₅ ≤ 0.37 a₄` and `g₅² / a₄ ≤ 0.516`).
   - **Thinner isotropic (`γ = 1`) gauge slab `L₅ = 2` or `L₅ = 3`** (`g₅² = 0.557` or `0.835`, departing from the `L₅ = ΔD = 5` gravitational warp layer count).
   - **Beyond single-plaquette Wilson action on isotropic `D₄ × [0, 5]`** (a `1.70×` shift in effective `β`, e.g. from Symanzik / fundamental-adjoint improvement, or direct cluster Monte Carlo of finite-dimensional quantum links with `n_r ≥ 2`, since single-plaquette `SU(3)` Wilson action confines at isotropic `g₅² = 1.39224`).
