# Planck Length to Mesh Spacing Ratio on the 4D Honeycomb

Any discrete spacetime model with microscopic lattice spacing `a` and effective gravitational constant `G_eff` defines a dimensionless ratio `ℓ_P / a = √(ℏ G_eff / c³) / a`. Dimensional analysis rules out deriving `ℓ_P` or `a` in SI meters from dimensionless combinatorics alone. Rescaling every length by a positive constant `c` maps `(a, ℓ_P)` to `(c a, c ℓ_P)` and leaves every dimensionless physical observable unchanged. One external length or mass measurement must anchor SI units. By contrast, the dimensionless ratio `ℓ_P / a` is an internal prediction of the discrete geometry and matter dynamics.

This note derives, computes, and cross-checks `ℓ_P / a` on the `{3,4,3,4}` hyperbolic honeycomb and its local 4D `D₄` lattice across three independent physical routes. All numerical results are reproduced by `test/verify/planck-length-mesh-ratio.ts` (seven deterministic fail-closed gates, verified to `10⁻¹³` against the 4D Watson constant and `5 × 10⁻¹²` against direct Schwinger proper-time integration). All exact algebraic and combinatorial theorems are formalized in `code/proof/Vibe/PlanckLengthMeshRatio.lean`. The companion analysis in [theory-consistency-resolution.md](theory-consistency-resolution.md) and `test/verify/theory-consistency-closure.ts` resolves the downstream fermion sign wall, multi-beat dynamical entanglement, Dvali coarse-graining compatibility, and `{3,4,3,4}` hyperbolic hop geometry audit.

## Lattice Spacing Conventions on 4D `D₄`

The 4D root lattice `D₄ = { x ∈ ℤ⁴ : x₀ + x₁ + x₂ + x₃ ≡ 0 (mod 2) }` has primitive 4-volume `V₄ = 2 a_coord⁴` and `24` nearest-neighbor roots `(±1, ±1, 0, 0)` of length `√2 a_coord`. Three standard spacing normalizations appear across lattice field theory and discrete geometry.

| Convention | Definition | 4-Volume `V₄` | Link Length | Scale Relative to `a_coord` |
| --- | --- | --- | --- | --- |
| Coordinate spacing `a_coord` | Integer `ℤ⁴` embedding unit | `2 a_coord⁴` | `√2 a_coord` | `1` |
| Unit-volume spacing `a_vol1` | `V₄^(1/4)` (equal site density to `ℤ⁴`) | `a_vol1⁴` | `2^(1/4) a_vol1` | `2^(1/4) ≈ 1.189207` |
| Nearest-neighbor spacing `a_NN` | Physical edge length of a `D₄` root | `(1/2) a_NN⁴` | `a_NN` | `√2 ≈ 1.414214` |

Physical quantities such as `1 / ℓ_P²` do not depend on which convention is chosen. Both the dimensionless link-crossing density `σ_cut a²` (Route 1) and the dimensionless 4D Brillouin-zone tadpole integral `I₀` (Route 2) scale as `a²`. Ratios of `ℓ_P / a` across conventions shift by exact powers of `2^(1/4)` and `√2`, while the matching condition between Route 1 and Route 2 is strictly invariant under all spacing conventions.

## Route 1 via Horizon Entropy Density

For a 2D horizon surface of area `A`, the Bekenstein-Hawking entropy in natural units (`k_B = 1`) is

```text
S_BH = A / (4 ℓ_P²)
```

Consider a discrete lattice whose unit cell has volume `V_cell` and symmetric nearest-neighbor vector set `R`. An edge `(x, x + r)` with `r · n̂ > 0` crosses a hyperplane with unit normal `n̂` whenever `x` falls inside a slab of thickness `r · n̂`. Dividing slab volume by `V_cell` gives the exact link-crossing density per unit area,

```text
σ_cut(n̂) = (1 / V_cell) ∑_{r ∈ R, r · n̂ > 0} (r · n̂) = (1 / (2 V_cell)) ∑_{r ∈ R} |r · n̂|
```

If each cut link carries mean entropy `s_link` bounded above by `ln d_port` for local Hilbert dimension `d_port`, then `S_horizon = (σ̃ s_link / a²) A` where `σ̃ = σ_cut a²`. Equating `S_horizon = S_BH` fixes `ℓ_P / a` uniquely as

```text
ℓ_P / a = 1 / (2 √(σ̃ s_link))
```

Because `s_link ≤ ln d_port`, this identity yields a sharp lower bound on `ℓ_P / a` and an equivalent holographic upper bound on the mesh spacing `a / ℓ_P ≤ 2 √(σ̃ ln d_port)`.

### Exact Cut Geometry on `{4,3,4}` and `D₄`

Three slices arise directly from `{3,4,3,4}` and `D₄`.

1. On a flat 3D `{4,3,4}` cubic horosphere (`V₃ = a_horo³`, six neighbors `±e_i`), an axial `(100)` plane cuts `1` link per `a_horo²` (`σ̃ = 1`), a `(111)` plane cuts `√3` links per `a_horo²`, and the `S²` isotropic average is `σ̃ = 3/2`.
2. On the 3D constant-time slice `x₀ = 0` of 4D `D₄`, the sites form the face-centered cubic lattice `D₃` (`12` spatial roots of length `√2 a_coord`, `V₃ = 2 a_coord³`). For every spatial axis `i ∈ {1, 2, 3}`, exactly `4` spatial roots have `r_i = +1`, giving `σ_cut = 4 / (2 a_coord²) = 2 / a_coord²`. Averaging `|r · n̂|` over `n̂ ∈ S²` yields `⟨σ_cut⟩ = (3 √2 / 2) / a_coord²`. Converting to unit-volume spacing `a_vol1² = √2 a_coord²` produces the exact integer `⟨σ_cut⟩ a_vol1² = 3`.
3. Across a full 4D `D₄` hyperplane (`24` roots, `V₄ = 2 a_coord⁴`), exactly `6` roots satisfy `r_μ = +1` along any axis, giving `σ_cut = 3 / a_coord³`. Along the dual-24-cell diagonal `n̂ = (1/2, 1/2, 1/2, 1/2)`, `6` roots satisfy `r · n̂ = +1` and `12` are orthogonal, reproducing the identical density `3 / a_coord³` by `W(F₄)` self-duality. Multiplying by one time-layer thickness `Δx₀ = a_coord` gives `σ̃_coord = 3` (`σ̃_vol1 = 3 √2`, `σ̃_NN = 6`).

### Saturated Port Bounds and Bare-Beat Entanglement

For a ternary `ℤ₃` port (`d_port = 3`, `ln 3 ≈ 1.098612` nats), the `[[24, 1, 8]]₃` 24-cell holographic stabilizer code is 5-uniform, so every single boundary qutrit has maximally mixed reduced density matrix `I₃ / 3` and achieves exact saturation `s_link = ln 3`.

| Horizon Geometry and State | Spacing Unit | `σ̃` | `s_link` (nats) | `ℓ_P / a` | `a / ℓ_P` |
| --- | --- | --- | --- | --- | --- |
| `{4,3,4}` axial `(100)`, saturated `ℤ₃` | `a_horo` | `1` | `ln 3 = 1.098612` | `0.477032` | `2.0963` |
| `{4,3,4}` `S²`-average, saturated `ℤ₃` | `a_horo` | `1.5` | `ln 3 = 1.098612` | `0.389495` | `2.5674` |
| `{4,3,4}` axial `(100)`, saturated qubit | `a_horo` | `1` | `ln 2 = 0.693147` | `0.600561` | `1.6651` |
| `D₃` (FCC) axial `(100)`, saturated `ℤ₃` | `a_vol1` | `2 √2` | `ln 3 = 1.098612` | `0.283645` | `3.5255` |
| `D₃` (FCC) `S²`-average, saturated `ℤ₃` | `a_vol1` | `3` | `ln 3 = 1.098612` | `0.275415` | `3.6309` |
| `D₃` (FCC) `S²`-average, saturated `ℤ₃` | `a_NN` | `3 √2` | `ln 3 = 1.098612` | `0.231595` | `4.3179` |
| `D₄` slab (`6` roots / `V₄`), saturated `ℤ₃` | `a_vol1` | `3 √2` | `ln 3 = 1.098612` | `0.231595` | `4.3179` |

By contrast, evaluating the microscopic bare-beat rule `U = S ∘ Φ_odd ∘ D ∘ M_meet ∘ M_pair(ζ₁₈) ∘ K ∘ D ∘ Φ_odd` on simple Fock states exposes a sharp dynamical gap. The quiescent neutral mesh `|V₁⟩` is a product state with `s_link = 0`. A single excitation crossing `x₀ = 0` after one beat splits via `D² = C` with probabilities `1/4` and `3/4`, generating `S = 2 ln 2 − (3/4) ln 3 = 0.562335` nats (`51.19%` of `ln 3`). An identical two-vibe pair scattered by `M_pair(ζ₁₈)` has per-line hop probability `p_hop = (2 − 2 cos(π/9)) / 144 ≈ 8.376 × 10⁻⁴`, generating `0.065445` nats (`5.96%` of `ln 3`) across the cut in one beat. Horizon entropy saturating `ln 3` per cut link requires an entangled holographic code state rather than the unexcited product vacuum.

Unlike Loop Quantum Gravity, where matching `S_BH = A / (4 ℓ_P²)` fixes a continuous Barbero-Immirzi parameter (`γ₀ = ln 2 / (π √3) ≈ 0.12738` for minimal spin-`1/2` punctures), the `{3,4,3,4}` / `D₄` geometry and ternary alphabet carry zero continuous free parameters. Horizon matching directly pins `ℓ_P / a` to `0.23` to `0.48` at saturated `ℤ₃` ports.

## Route 2 via Sakharov Induced Gravity on 4D `D₄`

In Euclidean signature, integrating out free quantum fields at one loop generates an induced Einstein-Hilbert term `−(1 / (16 π G_ind)) ∫ d⁴x √g R` in the effective action. Writing the heat kernel per unit 4-volume on a 4D lattice as

```text
K_lat(s) = ∫_BZ (d⁴p / (2π)⁴) exp(−s Δ_lat(p))
```

the Schwinger proper-time integral for the Seeley-DeWitt `a₁` curvature coefficient cancels the `1/s` factor and reduces identically to the UV-finite and IR-finite 4D lattice tadpole integral,

```text
∫_0^∞ ds K_lat(s) = ∫_BZ (d⁴p / (2π)⁴) (1 / Δ_lat(p)) = I_lat / a²
```

Summing minimally or non-minimally coupled real scalars (`N₀`, curvature coupling `ξ`), Weyl fermions (`N_Weyl`), and massless gauge vectors with Faddeev-Popov ghosts (`N₁`) gives the exact Visser and Frolov-Fursaev induced Newton constant,

```text
1 / (16 π G_ind) = (1 / (2 a²)) [ N₀ (1/6 − ξ) I₀ + (1/6) N_Weyl I_{1/2} − (2/3) N₁ I₁ ]
```

Every sign and factor passes the `N = 4` Super Yang-Mills check (`N₀ = 6` conformal scalars at `ξ = 1/6`, `N_Weyl = 4`, `N₁ = 1`): both the cosmological count `a₀ = 6 − 8 + 2 = 0` and the Newton coefficient `c₁ = 0 + 4(1/6) − 2/3 = 0` vanish identically. Under a universal UV dispersion (`I₀ = I_{1/2} = I₁`), writing `N_eff = 6 c₁ = (1 − 6 ξ) N₀ + N_Weyl − 4 N₁` yields

```text
C_ind = (N_eff / 12) I₀,    ℓ_P / a = 1 / √(16 π C_ind) = 1 / (2 √((π / 3) N_eff I₀))
```

### Exact 4D `D₄` vs `ℤ⁴` Brillouin-Zone Heat-Kernel Integrals

On 4D `D₄` in coordinate units, the scalar and Feynman-gauge vector Laplacian is `Δ₀(p) = 4 − (2/3) ∑_{μ < ν} cos p_μ cos p_ν`, which is periodic under `p ↦ p + (π, π, π, π)` so the `D₄` Brillouin zone occupies half of `[−π, π]⁴`. The doubler-free `D₄` Wilson-Dirac operator at `r_W = 1` has squared kinetic operator `Δ_{1/2,W}(p) = (Δ₀(p) / 2)² + ∑_μ S_μ(p)²` with `S_μ(p) = (1/3) sin p_μ ∑_{ν ≠ μ} cos p_ν`.

Evaluating the `S₄`-symmetry-reduced Brillouin-zone sums at `L ∈ {16, 24, 32, 48, 64}` with Neville extrapolation in `1 / L²` reproduces the exact 4D `ℤ⁴` Watson integral `0.15493339023106021` to `9.85 × 10⁻¹⁴` and matches direct Gauss-Legendre proper-time integration `∫₀^∞ ds K_lat(s)` at `L = 16` to `4.91 × 10⁻¹²`.

| Lattice and Operator | `I_lat` (`coord`) | `I_lat` (`vol1`) | `I_lat` (`NN`) | Ratio `I_W / I₀` |
| --- | --- | --- | --- | --- |
| `ℤ⁴` scalar and Feynman-gauge vector `I₀` | `0.154933390231` | `0.154933390231` | `0.154933390231` | `1.000000` |
| `ℤ⁴` Wilson-Dirac (`r_W = 1`) `I_{1/2,W}` | `0.085390363602` | `0.085390363602` | `0.085390363602` | `0.551142` |
| `D₄` scalar and Feynman-gauge vector `I₀` | `0.138230474740` | `0.195487412111` | `0.276460949480` | `1.000000` |
| `D₄` Wilson-Dirac (`r_W = 1`) `I_{1/2,W}` | `0.126643265021` | `0.179100622976` | `0.253286530042` | `0.916175` |

At equal 4-volume density (`V₄ = 1`), `I₀^{D₄,vol1}` is `26.18%` larger than `I₀^{ℤ⁴}`, corresponding to a higher effective UV momentum cutoff `Λ_eff a_vol1 = 4 π √I₀ = 5.5561` on `D₄` versus `4.9463` on `ℤ⁴`. In addition, the `D₄` Wilson mass term suppresses the fermion heat kernel by only `8.38%` (`I_W / I₀ = 0.916175`), compared with a `44.89%` suppression on hypercubic `ℤ⁴` (`0.551142`).

### Species Sign Audit and the `11 / 12` Wilson Sign Wall

Evaluating `C_ind` across realistic particle spectra reveals a severe sensitivity to the gauge-boson minus sign (`−4` per vector in `N_eff`) and the lattice fermion dispersion.

| Matter Spectrum | Universal `N_eff` | Universal `ℓ_P / a_vol1` | `D₄` Wilson `N_eff` | `D₄` Wilson `ℓ_P / a_vol1` |
| --- | --- | --- | --- | --- |
| Single real scalar (`ξ = 0`) | `+1.00` | `1.10509` | `+1.00` | `1.10509` |
| Minimal SM (`4 H, 45 W, 12 V, ξ = 0`) | `+1.00` | `1.10509` | `−2.77` | Negative `G_ind` |
| Minimal SM (`ξ = 1/6`) | `−3.00` | Negative `G_ind` | `−6.77` | Negative `G_ind` |
| SM plus `3 ν_R` (`4 H, 48 W, 12 V, ξ = 0`) | `+4.00` | `0.55254` | `−0.0236` | Negative `G_ind` |
| `24` minimally coupled port modes | `+24.00` | `0.22557` | `+24.00` | `0.22557` |
| Minimal `Spin(10)` (`10 H, 48 W, 45 V`) | `−122.00` | Negative `G_ind` | `−126.02` | Negative `G_ind` |
| `Spin(10)` plus `10 + 45 + 126_C` (`307 H`) | `+175.00` | `0.08354` | `+170.98` | `0.08451` |
| UV `48 × 16` Dirac tower (`4 H, 1536 W, 45 V`) | `+1360.00` | `0.02997` | `+1231.24` | `0.03149` |

Two exact sign walls appear directly from this algebra.

1. In minimal SM without right-handed neutrinos, `N_eff = 4 + 45 − 48 − 24 ξ = 1 − 24 ξ`, which flips negative for any non-minimal Higgs coupling `ξ > 1/24`. Adding three right-handed neutrinos (`3 × 16 = 48` Weyl) cancels the `12` gauge bosons identically under universal cutoff (`48 − 48 = 0`), leaving `N_eff = 4(1 − 6 ξ)`.
2. With lattice Wilson-Dirac fermions (`r_W = 1`), `4 + 48 r − 48 < 0` whenever `r = I_{1/2,W} / I₀ < 11/12 = 0.916667`. Because 4D `D₄` gives `r = 0.916175`, it falls below `11/12` by `4.9 × 10⁻⁴`, tipping both minimal SM (`−2.772`) and SM plus `3 ν_R` (`−0.0236`) to negative `G_ind`. Minimal `Spin(10)` (`45` gauge bosons) requires `N₀ > 132` minimally coupled scalars (or extra heavy fermions, or a positive bare Regge coupling `κ_R`) to restore attractive gravity.

## Cross-Checking Route 1 Against Route 2

Equating Route 1 (`1 / (4 ℓ_P²) = σ̃ s_link / a²`) and Route 2 (`1 / (16 π ℓ_P²) = (N_eff / 12) I₀ / a²`, at `κ_R = 0`) produces a spacing-convention-invariant match condition,

```text
N_eff_match = (3 / π) (σ̃ s_link / I₀)
```

Because `σ̃` and `I₀` both rescale by `c²` under `a ↦ c a`, `N_eff_match` is identical in `a_coord`, `a_vol1`, and `a_NN` units. For saturated ternary ports (`s_link = ln 3`), exact agreement requires:

| Cut Geometry | Lattice Heat Kernel | `N_eff_match` (`s_link = ln 3`) | Route 2 (`SM + 3 ν_R`, `N=4`) / Route 1 | Required `s_link / ln 3` for `N=4` |
| --- | --- | --- | --- | --- |
| `D₃` (FCC) axial `(100)` | `D₄` scalar `I₀` | `15.1790` | `1.9480×` | `26.35%` |
| `D₃` (FCC) `S²`-average | `D₄` scalar `I₀` | `16.0997` | `2.0062×` | `24.85%` |
| `D₄` slab (`6` roots / `V₄`) | `D₄` scalar `I₀` | `22.7684` | `2.3858×` | `17.57%` |
| `{4,3,4}` axial `(100)` | `ℤ⁴` scalar `I₀` | `6.7713` | `1.3011×` | `59.07%` |

The comparison yields three sharp quantitative outcomes.

1. Route 1 and Route 2 agree to `O(1)` for modest effective species counts (`N_eff ~ 4` to `24`). Universal-cutoff SM plus `3 ν_R` (`N_eff = 4`) gives `ℓ_P / a_vol1 = 0.5525`, a factor of `2.006×` larger than saturated `D₃` `S²`-average Route 1 (`0.2754`), and matches Route 1 identically if the dynamical horizon carries `24.85%` of the ternary ceiling (`s_link = 0.2730` nats). Twenty-four minimally coupled port modes (`N_eff = 24`) give `ℓ_P / a_vol1 = 0.2256`, within `2.6%` of the saturated `D₄` slab (`0.2316`) and `18.1%` of the `D₃` `S²`-average (`0.2754`).
2. Large UV spectra hit the Dvali species ceiling. For `Spin(10)` plus `10 + 45 + 126_C` (`N_eff = 175`), Route 2 gives `a_vol1 / ℓ_P = 11.97`, exceeding the single-qutrit Bekenstein ceiling (`3.63`) by `3.30×`. For the heavy UV `48 × 16` Dirac tower (`N_eff = 1360`), Route 2 gives `a_vol1 / ℓ_P = 33.37`, exceeding the single-qutrit ceiling by `9.19×`. A single `ℤ₃` port per cut link cannot hold the entropy of hundreds of light species. Consistency with `κ_R ≥ 0` forces `N_eff ≤ 16.10` for `d_port = 3` (`ℤ₃` qutrit) and `N_eff ≤ 43.15` for `d_port = 19` (9-role `BareBeat` port).
3. Under actual `D₄` Wilson-Dirac fermions (`r_W = 1`), Route 2 alone fails to produce positive `G_ind` for SM or SM plus `3 ν_R`, forcing either a positive bare Regge coupling `κ_R > 0`, a non-Wilson chiral lattice fermion action with `I_{1/2} / I₀ > 11/12`, or additional UV scalar degrees of freedom.

## Route 3 via Bare Regge Coupling and Observational Bounds

In 4D simplicial Regge calculus on `D₄`, the bare gravitational action `S_Regge = (1 / (16 π G_bare)) ∑_t A_t ε_t = κ_R ∑_t Ã_t ε_t` introduces a dimensionless bare coupling `κ_R = a² / (16 π G_bare)`. Combining bare Regge gravity with one-loop induced gravity gives

```text
1 / (16 π G_eff) = (κ_R + C_ind) / a²,    ℓ_P / a = 1 / √(16 π (κ_R + C_ind))
```

Joint consistency of all three routes reduces to one exact algebraic identity,

```text
(σ̃ s_link) / (4 π) = κ_R + (N_eff / 12) I₀
```

Matching the saturated `D₃` `S²`-average ternary horizon (`σ̃_vol1 = 3`, `s_link = ln 3`) with `C_ind = 0` corresponds to `κ_R = 3 ln 3 / (4 π) = 0.262274` (and `κ_R = 0.262659` when compensating the tiny negative `D₄` Wilson-Dirac `SM + 3 ν_R` shift `C_ind = −0.000385`). A naive unit bare coupling `κ_R = 1` gives `ℓ_P / a = 1 / √(16 π) = 0.141047` (`a / ℓ_P = 7.0898`), which exceeds the single-qutrit `D₃` ceiling `3.63` unless `d_port ≥ 11`.

### Hyperbolic `{3,4,3,4}` Warp and Electroweak Hierarchy

Along the radial direction of `{3,4,3,4}`, the exact cell-center-to-cell-center hop rapidity satisfies `cosh η₀ = 3`, giving `η₀ = arccosh(3) = ln(3 + 2 √2) = 1.762747` and per-shell warp factor `λ = 3 + 2 √2 = (1 + √2)²` (whose square root matches the 24-cell inradius `r_in = arccosh(√2)`). Comparing against a hypothetical `cosh η = 2` warp (`μ = 2 + √3`, `arccosh(2) = 1.316958`), the actual `{3,4,3,4}` warp decays strictly faster (`λ⁻¹^k < μ⁻¹^k` for every `k ≥ 1`), placing `v_EW / M_Pl,red = 1.011 × 10⁻¹⁶` at `k = 20.89` shells (`21.81` shells for full `M_Pl`), rather than `27.97` shells for `arccosh(2)`. This warp relates the electroweak scale to the Planck scale through an integer shell count, leaving the ratio `ℓ_P / a` and SI meters unchanged.

### Astrophysical Dispersion Window on `a / ℓ_P`

Gamma-ray burst arrival-time observations bound energy-dependent dispersion `E² = p² (1 ± ξ_n (p a)^n)` with `E_{QG,n} = ξ_n^(−1/n) a⁻¹`, translating into upper bounds on `a / ℓ_P = ξ_n^(−1/n) M_Pl / E_{QG,n}`.

| Constraint Source | Dispersion Order | Upper Bound on `a / ℓ_P` |
| --- | --- | --- |
| Fermi-LAT GRB 090510 (`E_QG,2 > 1.3 × 10¹¹ GeV`) | `n = 2`, `ξ₂ = 1/12` (fixed foliation or `ℤ⁴`) | `a / ℓ_P < 3.25 × 10⁸` |
| LHAASO GRB 221009A (`E_QG,2 > 6.0 × 10¹⁰ GeV`) | `n = 2`, `ξ₂ = 1/12` (fixed foliation or `ℤ⁴`) | `a / ℓ_P < 7.05 × 10⁸` |
| LHAASO GRB 221009A (`18 TeV`, `z = 0.151`, `Δt < 10 s`) | `n = 4`, `ξ₄ = 1/360` (`D₄` on-shell protected) | `a / ℓ_P < 2.43 × 10¹¹` |
| Bekenstein `D₃` `S²`-average (`ℤ₃` saturated) | Holographic horizon bound | `a_vol1 / ℓ_P ≤ 3.63` |

On 4D `D₄` with Wick-rotated `SO(4)` symmetry, the isotropic `O(k⁴ a²)` term `(k_μ k^μ)²` vanishes on shell for massless photons (`k² = 0`), pushing the first on-shell dispersion shift to quartic order `O((E a)⁴)`. Even without that protection, gamma-ray burst bounds allow `a / ℓ_P` up to `3 × 10⁸`, nearly eight orders of magnitude looser than the Bekenstein single-port ceiling `a_vol1 / ℓ_P ≤ 3.63`.

## Proved Results and Open Walls

The table below separates what is derived with zero free parameters from what requires external input or remains open.

| Item | Status | Exact Result or Open Wall |
| --- | --- | --- |
| `D₄`, `D₃`, and `{4,3,4}` link-crossing densities | Proved (zero free parameters) | `σ_D4(1000) = σ_D4(1/2,1/2,1/2,1/2) = 3 / a_coord³`, `⟨σ_D3⟩ a_vol1² = 3` |
| Horizon ratio law and Bekenstein bound | Proved (zero free parameters) | `ℓ_P / a = 1 / (2 √(σ̃ s_link))`, `a_vol1 / ℓ_P ≤ 3.6309` for saturated `ℤ₃` |
| 4D `D₄` vs `ℤ⁴` Brillouin-zone heat kernels | Computed to `10⁻¹²` | `I₀^{D₄,vol1} = 0.1954874121`, `I_{1/2,W}^{D₄} / I₀^{D₄} = 0.916175 < 11/12` |
| Sakharov sign walls and Route 1/2 unification | Proved (zero free parameters) | `(σ̃ s_link) / (4 π) = κ_R + (N_eff / 12) I₀`, `N_eff ≤ 16.10` (`ℤ₃`, `κ_R ≥ 0`) |
| SI meter or second scale anchor | External input required | Dimensionless rules are invariant under `(a, ℓ_P) ↦ (c a, c ℓ_P)` |
| Bare Regge coupling `κ_R` | Open | Bare `U` does not fix whether `κ_R = 0` (pure induced) or `κ_R > 0` |
| Dynamical horizon entropy fraction `s_link / ln 3` | Open | Product vacuum `|V₁⟩` has `s_link = 0`, and curved `{3,4,3,4}` horizon equilibrium is uncomputed |
| Non-perturbative 4D quantum gravity running of `G_eff` | Open | All-orders gravitational renormalization beyond one-loop heat kernel and bare Regge remains open |
