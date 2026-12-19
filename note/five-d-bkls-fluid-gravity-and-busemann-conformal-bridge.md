# Five-Dimensional BKLS Fluid Gravity and Busemann Conformal Bridge

This technical audit builds and verifies three deterministic discrete-to-continuous 5D bridges connecting the `{3, 3, 3, 4, 3}` hyperbolic honeycomb, its `D₄` Euclidean horosphere, and continuous 5D Einstein geometry using zero external dependencies, zero PRNGs, and zero fitted parameters. Test 1 verifies the exact continuous 5D Poincaré `AdS₅` Busemann conformal completion (`Ξ ≡ 1`, `θ_horo = 4/L`, `θ̄ = 0`, flat completion `ḡ₅ = η_{μν} dx^μ dx^ν + dz²`, and 5D current 4-form conformal invariance `√|ḡ₅| K̄^A = √|g₅| K^A`) alongside exact discrete 5D unitary cochain conservation (`Δρ_5D + div_5D J = 0` and `ΔP_brane + 𝒮_radial = 0` to `< 10⁻¹⁵`) on genuine `GL(6, ℤ)` `{3, 3, 3, 4, 3}` half-space graphs. Test 2 projects the `24` minimal roots of `D₄` (`D4Q25`) onto `D3Q19`, runs a live deterministic 3D lattice Boltzmann gas across `L ∈ {12, 16, 24}`, and plugs the live discrete `(v_i, P)` trajectory directly into the continuous 5D Bredberg-Keeler-Lysov-Strominger (BKLS) cutoff vacuum Einstein metric at `r = r_c = ν_CE`, measuring direct 5D Ricci and Gauss-Codazzi Einstein residuals head-to-head against two negative controls (cubic `D3Q7` missing `D₄`'s `12` diagonal links and linearly damped `−Θ v` friction). Test 3 verifies exact `π = 1 + i` `D₄` 4-to-1 orthogonal wavelet energy balance (`‖ψ‖² = ‖R_π ψ‖² + ‖D_π ψ‖²`), multi-scale discrete cochain intertwining (`Q_{1,π} d_0 = (1/√2) d_0^{(π)} Q_{0,π}`) across `D₄ → π D₄ → 2 D₄`, the scale-neutral `V^{−1/2} ↔ α_c = ½ ln b` correspondence, and exact harmonic boundary trace recoverability `R_∂ = σ_min,+(M) / σ_max(M)` on curved 5D `{3, 3, 3, 4, 3}` balls versus flat Euclidean `D₄` balls.

All calculations live in [code/physics/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts](../code/physics/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts) and execute with fail-closed assertions via [test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts](../test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts):

```sh
node --experimental-strip-types test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts
```

The complete suite runs in `2.58 s` and passes all fail-closed assertions (`0` failures).

---

## Executive Verdict

| Bridge Audit | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1A. Continuous 5D Poincaré `AdS₅` Busemann Conformal Completion (`Ξ ≡ 1`)** | The boundary-directed radial Busemann unit normal `N = −∂_y = −(z/L) ∂_z` has exact constant horosphere expansion `θ_horo = 4/L`. The expansion-killing conformal factor `Ω_θ(y) = e^{y/L} = z/L` yields `θ̄ ≡ 0`, flat completion `ḡ₅ = η_{μν} dx^μ dx^ν + dz²` with `Ω_θ(0) = 0`, `L ‖dΩ_θ‖_{ḡ} = 1`, `Ξ ≡ 1`, and strict conformal invariance of the 5D current 4-form `𝕁 = ι_K ε_{g₅}` under `K̄^A = Ω^{−5} K^A` | Across `14` samples (`L ∈ {1.0, 2.5}`, `z ∈ [0.1, 5.0]`): 8th-order FD Christoffel err `1.74 × 10⁻¹³`, `AdS₅` Ricci err `7.90 × 10⁻¹²`, `max |θ − 4/L| = 2.18 × 10⁻¹³`, `max |θ̄| = 8.70 × 10⁻¹³`, flat completion err `3.59 × 10⁻¹³`, `max |Ξ − 1| = 2.22 × 10⁻¹⁶`, 4-form density err `7.77 × 10⁻¹⁶`, conserved div err `4.08 × 10⁻¹²`, non-conserved div scaling err `9.29 × 10⁻¹⁴` | **EXACT CONTINUUM IDENTITY** (Verifies exact 5D conformal completion on pure Poincaré `AdS₅`. Note the exact sign relation `z = L e^{y/L}` implies `∂_y = +(z/L) ∂_z`, so `N = −∂_y = −(z/L) ∂_z` points toward the `z = 0` boundary with `θ = +4/L` while `N_+ = +∂_y = +(z/L) ∂_z` points inward with `θ = −4/L`) |
| **Test 1B. Discrete `{3, 3, 3, 4, 3}` 5D Cochain Conservation (`d_4 𝕁 = 0 ⟹ d_3 𝒥_brane = −𝒮_radial`, equivalently `d_3 𝒥_brane + 𝒮_radial = 0`)** | Every unitary trajectory on genuine `GL(6, ℤ)` `{3, 3, 3, 4, 3}` half-space graphs obeys exact local 5D cell continuity and exact brane-bulk reservoir balance over `20` beats. Super-critical chiral orbifold trapping suppresses `𝒮_radial ≈ 0` (`98.78%` persistent brane charge) whereas bare Grover dumps `80%` to `100%` into the bulk on beat 1 while keeping global 5D norm at `1` | Bound triad orbifold (`294` cells): `MaxCont5D = 1.26 × 10⁻¹⁸`, `MaxBalBrn = 3.79 × 10⁻¹⁸`, `P = 0.9878` constant, `𝒮_rad = 0.0000`. Raw delta triad orbifold: `max |J_edge| = 7.57 × 10⁻⁴`, `MaxCont5D = 2.63 × 10⁻¹⁶`, `P(20) = 0.9881`. Bare Grover triad (`294` cells): `𝒮_rad(0) = 0.8000`, internal brane cancellation err `0.00`, `MaxCont5D = 1.94 × 10⁻¹⁶`. Bare Grover single-cell (`119` cells): `𝒮_rad(0) = 1.0000`, `P(1) = 0.0000`, `MaxCont5D = 3.33 × 10⁻¹⁶` | **EXACT DISCRETE COCHAIN CLOSURE** (Proves exact microscopic conservation and radial-reservoir splitting on curved branching graphs. Dynamical backreaction of brane matter currents onto bulk graph geometry remains a separate layer) |
| **Test 2. Live Discrete `D₄ (D4Q25 → D3Q19)` Gas to Continuous 5D BKLS Vacuum Einstein Gravity** | Plugging the live deterministic `D₄`-projected `D3Q19` lattice gas directly into the continuous 5D BKLS metric at `r = r_c = ν_CE` (`0` fitted parameters) drives both Navier-Stokes residuals and direct 5D Gauss-Codazzi Einstein residuals toward `0` cleanly under diffusive scaling (`0.20%` at `L = 24`). Both negative controls fail sharply: cubic `D3Q7` locks at `~101%–107%` (`O(1)` failure) and `−Θ v` damping locks at `E_i = −Θ v_i` with relative 5D Einstein violation growing as `O(L²)` | Analytic 3D Beltrami BKLS check: all `15` Ricci components scale as `O(ε⁴)` (`p = 4.032, 4.008`), forced constraint `2 r_c^{3/2} G_{Ai} n^A = +Θ v_i` rel err `4.17 × 10⁻⁴`. Live `D3Q19` diffusive scaling (`L = 12, 16, 24`, `Ma = 0.04, 0.03, 0.02`): `NS/visc = 1.81% → 0.97% → 0.38%`, direct `5D G_n/visc = 1.20% → 0.61% → 0.20%`, `max |R_AB| = 1.31 × 10⁻² → 4.76 × 10⁻³ → 8.92 × 10⁻⁴`. Cubic `D3Q7`: `5D G_n/visc = 1.01 → 1.02 → 1.07`. Damped `Θ = 0.01`: `5D G_n/visc = 0.333 → 0.619 → 1.43`, `NS / |Θ v| = 1.0319 → 1.0081 → 1.0020` | **STRONG LIVE DISCRETE-TO-CONTINUOUS BRIDGE** (Directly links discrete `D₄` rank-4 isotropy and `Θ = 0` reversibility to continuous 5D vacuum Einstein closure in the hydrodynamic `O(ε³)` BKLS near-horizon regime. Full nonlinear 5D bulk Einstein dynamics outside the hydrodynamic scaling window and radiative 4D graviton modes remain separate) |
| **Test 3. Fractal `π = 1 + i` `D₄` Wavelet Balance, Cochain Intertwining, and Boundary Trace Conditioning `R_∂`** | On the `128`-site periodic `L = 4` `D₄` torus, `π = 1 + i` defines an exact 4-to-1 orthogonal wavelet decimation (`D₄ ⊃ π D₄ ⊃ 2 D₄`) with exact Parseval defect balance and exact multi-scale cochain intertwining. On harmonic boundary-to-bulk Poisson maps `M = L_{II}^{−1} (−L_{I,∂})`, curved 5D `{3, 3, 3, 4, 3}` balls sustain `93%–95%` boundary dominance, an `O(1)` Dirichlet spectral gap, and `4.4×–8.4×` stronger recoverability than flat `D₄` balls | Wavelet Parseval err `≤ 4.26 × 10⁻¹⁴` (`0` on exact rational states), idempotence err `0`, `R_π D_π` err `1.11 × 10⁻¹⁶`. Cochain intertwining (`6` two-step paths per coarse edge): `D₄ → π D₄` err `1.11 × 10⁻¹⁵`, `π D₄ → 2 D₄` err `4.44 × 10⁻¹⁶`, two-step `1/2` err `5.55 × 10⁻¹⁶`. Matched `625`-cell balls (5D full ball `D = 2` vs flat `D₄` `R = 3`): `|∂B|/|B| = 94.72%` vs `72.96%`, `λ_min(L_{II}) = 23.32` vs `7.15` (`3.26×`), `R_∂(+) = 0.370` vs `0.0710` (`5.21×`), deep shell-1 `R_∂ = 0.376` vs `0.0496` (`7.58×`) | **EXACT ALGEBRAIC AND SPECTRAL SEPARATION** (Proves exact rank `rank(M) = |S_{D−1}|` with `|B_{D−2}|` exact zero singular values `< 10⁻¹⁶` from the discrete harmonic maximum principle, and quantifies the hyperbolic conditioning advantage on finite balls up to `1,736` cells) |

---

## Test 1 Continuous 5D Poincaré `AdS₅` Busemann Completion and Discrete `{3, 3, 3, 4, 3}` Cochain Conservation

### Continuous 5D `AdS₅` Conformal Completion (`Ξ ≡ 1`)

On 5D Poincaré `AdS₅` with metric

$$ds_5^2 = dy^2 + e^{-2y/L}\,\eta_{\mu\nu}\,dx^\mu dx^\nu = \left(\frac{L}{z}\right)^2\!\left(\eta_{\mu\nu}\,dx^\mu dx^\nu + dz^2\right)$$

the proper radial coordinate `y` and Poincaré coordinate `z` satisfy `z = L e^{y/L}`, so `dy = (L/z) dz` and `∂_y = +(z/L) ∂_z`. Consequently, the boundary-directed (`z → 0`, increasing horosphere area `∝ e^{−4y/L} = (L/z)⁴`) unit spacelike Busemann normal is

$$N = -\partial_y = -\frac{z}{L}\,\partial_z$$

with `g_5(N, N) = 1`. Using independent 8th-order centered finite differences across `14` test points (`L ∈ {1.0, 2.5}`, `z ∈ {0.1, 0.25, 0.5, 1.0, 2.0, 3.5, 5.0}`), the Christoffel symbols `Γ^μ_{ν 4} = Γ^4_{44} = −1/z` and `Γ^4_{μν} = η_{μν}/z` match analytic values to `1.74 × 10⁻¹³`, the 5D Ricci tensor satisfies `R_{AB} = −(4/L²) g_{AB}` to `7.90 × 10⁻¹²`, and the covariant expansion is constant at `θ_horo = ∇_A N^A = 4/L` to `2.18 × 10⁻¹³`.

Under the Weyl rescaling `ḡ₅ = Ω² g₅` in `d = 5` dimensions, the unit normal transforms as `N̄^A = Ω^{−1} N^A` and its divergence obeys

$$\bar{\theta} = \Omega^{-1}\big[\theta + 4\,N(\ln \Omega)\big]$$

Setting `Ω_θ(y) = e^{y/L} = z/L` yields `N(\ln Ω_θ) = −1/L`, which cancels `θ = +4/L` identically (`max |θ̄| = 8.70 × 10⁻¹³`), flattens the metric to `ḡ₅ = η_{μν} dx^μ dx^ν + dz²` (`max err = 3.59 × 10⁻¹³`), satisfies `Ω_θ(0) = 0` with non-degenerate boundary 1-form `dΩ_θ|_{z=0} = dz/L`, and fixes both the defining-function ratio `Ξ = Ω_θ / (z/L)` and boundary gradient norm `L ‖dΩ_θ‖_{ḡ}` to `1` (`max |Ξ − 1| = 2.22 × 10⁻¹⁶`). Because `√|ḡ₅| = Ω⁵ √|g₅|`, rescaling any 5D current vector by `K̄^A = Ω^{−5} K^A` leaves the 5D current 4-form `𝕁 = ι_K ε_{g₅}` strictly invariant (`max |√|ḡ₅| K̄^A − √|g₅| K^A| = 7.77 × 10⁻¹⁶`), keeps divergence-free 5D currents identically conserved in both metrics (`4.08 × 10⁻¹²`), and scales general non-conserved divergences exactly as `∇̄_A K̄^A = Ω^{−5} ∇_A K^A` (`relative err = 9.29 × 10⁻¹⁴`).

### Discrete `{3, 3, 3, 4, 3}` 5D Cochain Flux Balance (`d_4 𝕁 = 0 ⟹ d_3 𝒥_brane = −𝒮_radial`, equivalently `d_3 𝒥_brane + 𝒮_radial = 0`)

Constructing exact `GL(6, ℤ)` half-space graphs transverse to the `s₀`-wall `v₀^⊥` (`294`-cell 3-colored brane triad with shell counts `[3, 21, 270]` and `1,164` edges, plus `119`-cell single-brane-cell 2-shell graph with shell counts `[1, 8, 110]`), we define exact antisymmetric edge currents `J_{u → v}(t) = −J_{v → u}(t)` on every undirected graph edge `(u, v) ∈ E` for both the warped chiral orbifold walk (`U_orb = exp(−i Δt H_orb)`, integrating `j_{u → w}(s) = −2 Im(ψ_L*(u, s) Q_{w, u} ψ_R(w, s))` by 12-point Gauss-Legendre quadrature) and the directed-arc Szegedy Grover walk (`J_{u → v}(t) = |φ(u → v, t)|² − |φ(v → u, t)|²` after the local unitary coin `C_u`). Across `20` beats:

| Trajectory on `{3, 3, 3, 4, 3}` | Cells | Max Norm Drift | `max |Δρ_v + div_5D J|` | `max |ΔP_brane + 𝒮_rad|` | `P_brane(0)` | `P_brane(1)` | `P_brane(20)` | `𝒮_rad(0)` | `∑ 𝒮_rad` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Super-critical chiral bound mode (`α = 4.87`) | `294` | `1.35 × 10⁻¹⁴` | `1.26 × 10⁻¹⁸` | `3.79 × 10⁻¹⁸` | `0.9878` | `0.9878` | `0.9878` | `0.0000` | `0.0000` |
| Super-critical chiral raw brane delta (`α = 4.87`) | `294` | `7.99 × 10⁻¹⁵` | `2.63 × 10⁻¹⁶` | `8.41 × 10⁻¹⁶` | `1.0000` | `0.9939` | `0.9881` | `0.0061` | `0.0119` |
| Bare isotropic Grover (3-color triad) | `294` | `1.03 × 10⁻¹⁴` | `1.94 × 10⁻¹⁶` | `3.89 × 10⁻¹⁶` | `1.0000` | `0.2000` | `0.2295` | `0.8000` | `0.7705` |
| Bare isotropic Grover (single brane cell) | `119` | `3.33 × 10⁻¹⁵` | `3.33 × 10⁻¹⁶` | `3.33 × 10⁻¹⁶` | `1.0000` | `0.0000` | `0.1258` | `1.0000` | `0.8742` |

On the 3-color triad, internal brane-to-brane fluxes cancel to exact `0.00` by antisymmetry, isolating the radial boundary flux `𝒮_radial(t)` as the sole source of brane probability change while global 5D unitarity holds to `< 1.4 × 10⁻¹⁴`. The raw brane-localized orbifold excitation exercises genuine nonzero edge currents (`max |J_edge| = 7.57 × 10⁻⁴`) that still satisfy exact 5D continuity to `2.63 × 10⁻¹⁶` while trapping `98.81%` of probability on the brane at beat `20`. By contrast, the bare isotropic Grover walk loses `100.00%` of brane probability on beat 1 on the single-cell graph (`𝒮_rad(0) = +1.0000`) and `80.00%` on beat 1 on the triad (`24` bulk arcs out of `30` outgoing brane arcs).

---

## Test 2 Live Discrete `D₄` Lattice Gas to Continuous 5D BKLS Vacuum Einstein Gravity

### Exact `D4Q25 → D3Q19` Projection and Rank-4 Isotropy

Projecting the `24` minimal `D₄` roots `(±1, ±1, 0, 0)` (each with weight `1/36`) plus the rest vector `(0, 0, 0, 0)` (weight `1/3`) orthogonally onto 3D space `(x₁, x₂, x₃)` collapses pairs of `x₀ = ±1` roots onto the `6` axial vectors with exact weight `2/36 = 1/18` and preserves the `12` `x₀ = 0` diagonal roots with weight `1/36`, reproducing `D3Q19` (`c_s² = 1/3`) identically:

- **`D3Q19` (`D4Q25` projection):** weight sum err `2.22 × 10⁻¹⁶`, rank-2 isotropy err `1.11 × 10⁻¹⁶`, rank-4 `SO(3)` isotropy max err `1.11 × 10⁻¹⁶`, full off-diagonal shear flux support (`true`).
- **Cubic `D3Q7` control (`w_0 = 1/4, w_1 = 1/8, c_s² = 1/4`, missing `D₄`'s `12` diagonal links):** rank-4 isotropy fails at `O(1)` (`max err = 6.25 × 10⁻²`, Frobenius err `0.28641`), and every velocity vector satisfies `c_{ai} c_{aj} = 0` for `i ≠ j`, forcing the off-diagonal momentum flux tensor `Π_{ij}` to vanish identically.

### Exact Continuous 5D BKLS Metric and Analytic Scaling Verification

On `(t, x¹, x², x³, r)` with cutoff hypersurface `r = r_c`, we evaluate the 5D BKLS metric (`arXiv:1101.2451`, Eqs. 2.13–2.23) directly:

$$ds_5^2 = -r\,dt^2 + 2\,dt\,dr + dx_i^2 - 2\left(1 - \frac{r}{r_c}\right)\left(1 + \frac{v^2 + 2P}{r_c}\right)v_i\,dx^i dt - \frac{(r - r_c)^2}{r_c}(\nabla^2 v_i)\,dx^i dt$$

$$-\,\frac{2 v_i}{r_c}\left(1 + \frac{v^2 + 2P}{2 r_c}\right)dx^i dr + \left(1 - \frac{r}{r_c}\right)\left[(v^2 + 2P)\,dt^2 + \frac{v_i v_j}{r_c}\,dx^i dx^j\right] + \frac{v^2 + 2P}{r_c}\,dt\,dr$$

At `r = r_c`, the induced metric is strictly flat (`γ_{μν} = diag(−r_c, 1, 1, 1)`, error `0.00`), the `−((r − r_c)² / r_c) ∇² v_i dx^i dt` term vanishes along with its first `r`-derivative so it preserves both `γ_{μν}` and the Brown-York stress tensor `T_{μν}^{BY}` while cancelling `R_{ri}^{(3)}` cleanly, and the 5D Gauss-Codazzi constraints obey

$$2\sqrt{r_c}\,G_{A t} n^A = \nabla \cdot v + O(\varepsilon^4), \qquad 2 r_c^{3/2}\,G_{A i} n^A = -\big(\partial_t v_i + (v \cdot \nabla) v_i + \partial_i P - r_c \nabla^2 v_i\big) + O(\varepsilon^5)$$

Direct 5D numerical Christoffel, Ricci `R_{AB}`, Einstein `G_{AB}`, and Brown-York `T_{μν}^{BY}` evaluation on the exact analytic 3D ABC-Beltrami Navier-Stokes solution (`v = U₀ e^{−ν k² t} (sin kz + cos ky, sin kx + cos kz, sin ky + cos kx)`, `P = −½ (|v|² − ⟨|v|²⟩)`) with `r_c = ν = 0.25` confirms exact vacuum Einstein closure through `O(ε³)`:

| `ε` | Flat Induced Err | `max |R_{AB}|` (all `15`) | `|G_{Ai} n^A|` | `|G_{At} n^A|` | `|R_{rt}|` | `|R_{ri}|` | `|R_{ti}|` | Codazzi / BY |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.04` | `0.00` | `3.31 × 10⁻⁴` | `2.48 × 10⁻⁶` | `1.65 × 10⁻⁶` | `2.96 × 10⁻⁴` | `6.11 × 10⁻⁵` | `1.77 × 10⁻⁵` | `4.97 × 10⁻⁶` |
| `0.02` | `0.00` | `2.03 × 10⁻⁵` | `7.57 × 10⁻⁸` | `7.49 × 10⁻⁸` | `1.82 × 10⁻⁵` | `1.87 × 10⁻⁶` | `5.38 × 10⁻⁷` | `1.51 × 10⁻⁷` |
| `0.01` | `0.00` | `1.26 × 10⁻⁶` | `2.35 × 10⁻⁹` | `4.25 × 10⁻⁹` | `1.13 × 10⁻⁶` | `5.82 × 10⁻⁸` | `1.67 × 10⁻⁸` | `4.71 × 10⁻⁹` |

All `15` components of `R_{AB}` scale cleanly as `O(ε⁴)` (`p = 4.032` from `0.04 → 0.02` and `p = 4.008` from `0.02 → 0.01`), `|G_{Ai} n^A|` scales cleanly as `O(ε⁵)` (`32×` per halving), and injecting a known nonzero Navier-Stokes violation `E_i = −Θ v_i` reproduces `2 r_c^{3/2} G_{Ai} n^A = +Θ v_i` to relative error `4.17 × 10⁻⁴`.

### Live Discrete Lattice Gas Plugged Into the Continuous 5D BKLS Metric

Initializing pure equilibrium populations `f_q(x, 0) = f_q^{eq}(ρ₀ + P₀/c_s², v₀)` (zero hand-injected viscous stress) on periodic 3D boxes `L ∈ {12, 16, 24}` with matched Chapman-Enskog viscosity `ν_CE = r_c = 0.10` (`τ = 0.8` for `D3Q19`, `τ = 0.9` for `D3Q7`), running live collision-streaming beats to constant physical viscous time `ν k² t ≈ 0.18`, and evaluating both full-box Navier-Stokes / Brown-York residuals and direct 5D numerical Christoffel-Ricci-Einstein tensors on `27` generic interior lattice points yields:

| Model | `L` | `Ma` | `Θ` | Beat | `‖∇·v‖ / ‖∇v‖` | `‖E_i‖ / ‖ν ∇²v‖` | `‖D^ν T_{iν}^{BY}‖ / visc` | Direct `5D G_n / visc` | Direct `5D max |R_{AB}|` | `‖E_i‖ / ‖Θ v‖` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`D₄/D3Q19` diffusive (`Re` fixed)** | `12` | `0.04` | `0.000` | `8` | `4.01 × 10⁻³` | `1.81 × 10⁻²` | `2.52 × 10⁻²` | `1.20 × 10⁻²` | `1.31 × 10⁻²` | `-` |
| **`D₄/D3Q19` diffusive (`Re` fixed)** | `16` | `0.03` | `0.000` | `12` | `2.07 × 10⁻³` | `9.68 × 10⁻³` | `1.27 × 10⁻²` | `6.09 × 10⁻³` | `4.76 × 10⁻³` | `-` |
| **`D₄/D3Q19` diffusive (`Re` fixed)** | `24` | `0.02` | `0.000` | `26` | `1.46 × 10⁻⁴` | `3.83 × 10⁻³` | `4.16 × 10⁻³` | **`2.01 × 10⁻³`** | **`8.92 × 10⁻⁴`** | `-` |
| `D₄/D3Q19` fixed `Ma = 0.04` | `12` | `0.04` | `0.000` | `8` | `4.01 × 10⁻³` | `1.81 × 10⁻²` | `2.52 × 10⁻²` | `1.20 × 10⁻²` | `1.31 × 10⁻²` | `-` |
| `D₄/D3Q19` fixed `Ma = 0.04` | `16` | `0.04` | `0.000` | `12` | `2.77 × 10⁻³` | `1.05 × 10⁻²` | `1.45 × 10⁻²` | `1.24 × 10⁻²` | `8.53 × 10⁻³` | `-` |
| `D₄/D3Q19` fixed `Ma = 0.04` | `24` | `0.04` | `0.000` | `26` | `4.17 × 10⁻⁴` | `4.45 × 10⁻³` | `4.95 × 10⁻³` | `1.67 × 10⁻²` | `3.61 × 10⁻³` | `-` |
| `D₄/D3Q19` fixed `Ma = 0.02` | `12` | `0.02` | `0.000` | `8` | `1.99 × 10⁻³` | `1.64 × 10⁻²` | `2.13 × 10⁻²` | `7.31 × 10⁻³` | `3.22 × 10⁻³` | `-` |
| `D₄/D3Q19` fixed `Ma = 0.02` | `16` | `0.02` | `0.000` | `12` | `1.37 × 10⁻³` | `9.08 × 10⁻³` | `1.12 × 10⁻²` | `4.07 × 10⁻³` | `2.10 × 10⁻³` | `-` |
| `D₄/D3Q19` fixed `Ma = 0.02` | `24` | `0.02` | `0.000` | `26` | `1.46 × 10⁻⁴` | `3.83 × 10⁻³` | `4.16 × 10⁻³` | `2.01 × 10⁻³` | `8.92 × 10⁻⁴` | `-` |
| **Neg Control 1: Cubic `D3Q7`** | `12` | `0.02` | `0.000` | `8` | `2.72 × 10⁻³` | `1.02` | `1.01` | **`1.01`** | `3.87 × 10⁻³` | `-` |
| **Neg Control 1: Cubic `D3Q7`** | `16` | `0.02` | `0.000` | `12` | `3.27 × 10⁻³` | `1.03` | `1.03` | **`1.02`** | `2.31 × 10⁻³` | `-` |
| **Neg Control 1: Cubic `D3Q7`** | `24` | `0.02` | `0.000` | `26` | `1.66 × 10⁻²` | `1.07` | `1.09` | **`1.07`** | `9.24 × 10⁻⁴` | `-` |
| **Neg Control 2: Damped `−Θ v`** | `12` | `0.02` | `0.005` | `8` | `2.30 × 10⁻³` | `0.196` | `0.200` | `0.165` | `2.98 × 10⁻³` | `1.0739` |
| **Neg Control 2: Damped `−Θ v`** | `12` | `0.02` | `0.010` | `8` | `2.60 × 10⁻³` | `0.377` | `0.381` | `0.333` | `2.75 × 10⁻³` | `1.0319` |
| **Neg Control 2: Damped `−Θ v`** | `16` | `0.02` | `0.010` | `12` | `2.08 × 10⁻³` | `0.654` | `0.656` | `0.619` | `1.65 × 10⁻³` | `1.0081` |
| **Neg Control 2: Damped `−Θ v`** | `24` | `0.02` | `0.010` | `26` | `2.72 × 10⁻⁴` | `1.46` | `1.46` | **`1.43`** | `5.29 × 10⁻⁴` | `1.0020` |
| **Neg Control 2: Damped `−Θ v`** | `16` | `0.02` | `0.020` | `12` | `2.70 × 10⁻³` | `1.30` | `1.30` | `1.23` | `1.30 × 10⁻³` | `1.0046` |

Three decisive physical conclusions emerge directly from the live simulation data:

1. **Exact diffusive BKLS convergence on `D₄` (`D3Q19`):** Under exact BKLS hydrodynamic scaling (`Ma ∝ L^{−1}`, fixed Reynolds number), the Navier-Stokes residual drops `4.73×` (`1.81% → 0.38%`), the direct 5D Gauss-Codazzi Einstein constraint drops `5.97×` (`1.20% → 0.20%`), and the maximum of all `15` 5D Ricci components drops `14.7×` (`1.31 × 10⁻² → 8.92 × 10⁻⁴`, tracking `O(L^{−4})`). Holding `Ma = 0.04` fixed while increasing `L` honestly exposes the `O(ε⁵)` finite-boost relativistic cutoff term `∝ v² / (r_c² k) ∝ Ma² L` (`5D G_n / visc ≈ 1.67%` at `L = 24, Ma = 0.04`), which immediately drops `8.3×` to `0.20%` when `Ma` halves to `0.02`.
2. **Failure of cubic `D3Q7`:** Removing `D₄`'s `12` diagonal roots destroys rank-4 isotropy and eliminates off-diagonal shear stress, freezing the 5D Einstein momentum constraint violation at `101%–107%` of the viscous scale across all `L`.
3. **Obstruction of `−Θ v` linear friction:** Injecting wavelength-independent damping `−Θ v` forces a non-vanishing 5D bulk Einstein violation `2 r_c^{3/2} G_{Ai} n^A = +Θ v_i` (`‖E_i‖ / ‖Θ v‖ = 1.0020` at `L = 24`). Because viscous forces decay as `O(L^{−2})` while `−Θ v` remains `O(1)`, the normalized 5D Einstein violation grows monotonically as `O(L²)` (`0.333 → 0.619 → 1.43` from `L = 12 → 16 → 24`), proving that vacuum 5D Einstein closure forces `Θ = 0`.

---

## Test 3 Fractal `π = 1 + i` `D₄` Wavelet Balance and Harmonic Boundary Trace Conditioning

### Exact `π = 1 + i` `D₄` 4-to-1 Wavelet Decimation and Multi-Scale Cochain Intertwining

Representing `D₄` via left multiplication by the Hurwitz prime `π = 1 + i` defines the integer similitude `M_π = diag([[1, −1], [1, 1]], [[1, −1], [1, 1]])` satisfying `M_π^T M_π = 2 I₄` (`error = 0`), `det(M_π) = 4`, `π D₄ = {y ∈ D₄ : y₀ ≡ y₁ ≡ y₂ ≡ y₃ (mod 2)}`, and `π² D₄ = 2 D₄`. On the periodic `L = 4` torus `D₄ / 4 ℤ⁴`, this yields an exact self-similar tower of `128 → 32 → 8` sites partitioned into `4`-point cosets `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`.

Defining the isometric restriction `(Q_{0,π} ψ)(Y) = ½ ∑_{c=0}^3 ψ(Y + r_c)`, orthogonal projection `R_π = Q_{0,π}^T Q_{0,π}`, and detail operator `D_π = I − R_π` gives exact idempotence (`0.00`), exact orthogonality (`max |R_π D_π ψ| = 1.11 × 10⁻¹⁶`), and exact Parseval energy conservation `‖ψ‖² = ‖R_π ψ‖² + ‖D_π ψ‖²` (and 4-channel Walsh-Hadamard Parseval sum) to `≤ 4.26 × 10⁻¹⁴` across smooth, checkerboard UV, localized delta, and mixed test states.

Every minimal coarse vector `π e` (`24` vectors of length `2`) decomposes into exactly `6` symmetric 2-step fine `D₄` root paths `a_m + b_m = π e`. Defining the edge-cochain restriction `Q_{1,π}` by averaging those `6` two-step path integrals over all `4` cosets with geometric scale factor `1 / (2√2)` satisfies exact telescoping cochain intertwining across both scales:

- Scale 1 (`D₄ → π D₄`, `3,072 → 768` directed edges): `max |Q_{1,π} d_0 f − (1/√2) d_0^{(π)} Q_{0,π} f| = 1.11 × 10⁻¹⁵`
- Scale 2 (`π D₄ → 2 D₄`, `768 → 192` directed edges): `max |Q_{1,π}^{(2)} d_0^{(π)} F − (1/√2) d_0^{(2)} Q_{0,π}^{(2)} F| = 4.44 × 10⁻¹⁶`
- Two-step composition (`D₄ → 2 D₄`): `max |Q_{1,π}^{(2)} Q_{1,π} d_0 f − (1/2) d_0^{(2)} Q_{0,π}^{(2)} Q_{0,π} f| = 5.55 × 10⁻¹⁶`

### Scale-Neutral `V^{−1/2} ↔ α_c = ½ ln b` and Harmonic Boundary Trace Conditioning `R_∂`

The `L²`-unitary wavelet amplitude factor `V^{−1/2} = 4^{−1/2} = 0.5000 = e^{−α_c}` (`α_c = ½ ln 4 = 0.6931`) is the exact Euclidean fractal counterpart of the curved 5D `{3, 3, 3, 4, 3}` hyperbolic branching neutrality threshold `b^{−1/2} = 14.70^{−1/2} = 0.2608` (`½ ln b = 1.3439` per shell, or `½ h_eff = 2.2129` per proper hyperbolic unit length `y`).

Computing the exact discrete harmonic Poisson map `M = L_{II}^{−1} (−L_{I,∂}) : ℝ^{|∂B|} → ℝ^{|I|}` via Cholesky factorization and exact Jacobi diagonalization of `M M^T` exposes an exact algebraic rank identity: because `-L_{I,∂}` couples only the penultimate shell `S_{D−1}` to `∂B`, every ball has exact harmonic-subspace rank `rank(M) = |S_{D−1}|` while the remaining `|I| − |S_{D−1}| = |B_{D−2}|` eigenvalues of `M M^T` are exact zeros (`≤ 7.0 × 10⁻¹⁷`, reflecting the discrete harmonic maximum principle on deep interior cells). Comparing the positive harmonic-subspace ratio `R_∂(+) = σ_min,+(M) / σ_max(M)` and the full-row-rank deep shell-1 recoverability `S1_R_d = σ_min(M_{S₁ ← ∂B}) / σ_max(M_{S₁ ← ∂B})` across all `8` balls yields:

| Ball Family | `D / R` | `|B|` | `|I|` | `|∂B|` | `|∂B| / |B|` | `λ_min(L_{II})` | `rank(M)` | `max Zero Ev` | `σ_max` | `σ_min,+` | `R_∂(+)` | `S1_R_d` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 5D `{3,3,3,4,3}` half-space | `1` | `9` | `1` | `8` | `0.8889` | `8.0000` | `1` | `0.0` | `0.3536` | `3.54 × 10⁻¹` | `1.000` | `1.000` |
| 5D `{3,3,3,4,3}` half-space | `2` | `119` | `9` | `110` | `0.9244` | `7.1849` | `8` | `1.4 × 10⁻¹⁷` | `0.3315` | `1.57 × 10⁻¹` | `0.473` | `0.502` |
| 5D `{3,3,3,4,3}` half-space | `3` | `1,736` | `119` | `1,617` | `0.9315` | `7.0457` | `110` | `7.0 × 10⁻¹⁷` | `0.3286` | `1.02 × 10⁻¹` | **`0.312`** | **`0.416`** |
| 5D `{3,3,3,4,3}` full ball | `1` | `33` | `1` | `32` | `0.9697` | `32.0000` | `1` | `0.0` | `0.1768` | `1.77 × 10⁻¹` | `1.000` | `1.000` |
| **5D `{3,3,3,4,3}` full ball** | **`2`** | **`625`** | **`33`** | **`592`** | **`0.9472`** | **`23.3153`** | **`32`** | `4.0 × 10⁻¹⁷` | `0.2923` | `1.08 × 10⁻¹` | **`0.370`** | **`0.376`** |
| Flat Euclidean `D₄` ball | `1` | `25` | `1` | `24` | `0.9600` | `24.0000` | `1` | `0.0` | `0.2041` | `2.04 × 10⁻¹` | `1.000` | `1.000` |
| Flat Euclidean `D₄` ball | `2` | `169` | `25` | `144` | `0.8521` | `13.6754` | `24` | `3.3 × 10⁻¹⁷` | `0.4953` | `7.99 × 10⁻²` | `0.161` | `0.165` |
| **Flat Euclidean `D₄` ball** | **`3`** | **`625`** | **`169`** | **`456`** | **`0.7296`** | **`7.1487`** | **`144`** | `3.4 × 10⁻¹⁷` | `0.7057` | `5.01 × 10⁻²` | **`0.0710`** | **`0.0496`** |

At exact equal cell count (`625` cells: full 5D hyperbolic `D = 2` versus flat `D₄` `R = 3`), hyperbolic exponential boundary dominance (`94.72%` vs `72.96%`) sustains a `3.26×` higher Dirichlet Laplacian spectral gap (`23.32` vs `7.15`), a `5.21×` better harmonic-subspace boundary trace condition ratio `R_∂(+)` (`0.370` vs `0.0710`), and a `7.58×` better deep shell-1 recoverability (`0.376` vs `0.0496`). Even at `2.78×` larger total volume (`1,736` cells in the 3-shell half-space ball), the curved 5D geometry retains an `O(1)` spectral gap (`7.05`) and `4.39×` to `8.39×` stronger recoverability than the `625`-cell flat Euclidean `D₄` ball whose gap and recoverability decay monotonically with radius.
