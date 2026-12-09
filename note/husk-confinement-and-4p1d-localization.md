# Husk Confinement and 4+1D Localization on the `{3,4,3,4}` Horosphere

This note documents a deterministic unitary analysis and constructive Lean 4 formalization of three coupled problems on the 4D hyperbolic honeycomb `{3,4,3,4}` and its flat 3D `{4,3,4}` horosphere husk: frequency-selective `24 = 6 + 18` matter confinement versus UV bulk drainage with live 3D+1D real-space continuity and post-wall-reflection branching-tree revival suppression, 4+1D domain-wall chiral fermion localization and genuine `AdS_5` Randall-Sundrum warped graviton gravity (`1/r³` to `1/r²` crossover with `c_RS2 = 1/2`), and the explicit `5 × 5` matrix algebraic and dynamical separation between spatial `O⁺(4,1)` and physical 3+1D spacetime `SO⁺(3,1)`.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/husk-confinement-and-4p1d-localization.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/husk-confinement-4p1d-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/HuskConfinementAnd4p1DLocalization.lean`
- Fail-closed mutated verification suite: `test/verify/husk-confinement-and-4p1d-localization.ts`
- Technical dossier: `note/husk-confinement-and-4p1d-localization.md`

## Epistemic Scope Boundaries

Three epistemic tiers are separated explicitly.

1. **Tier A (Exact Algebraic and Discrete Spectral Identities):** The discrete evanescent bulk reflection bound below the radial propagation gap (`thm_hcl_evanescent_bulk_reflection_and_band_trichotomy`), the `24 = 6 + 18` horosphere port split with unconditional `N_D ≥ 18^D` exterior shell growth, exact 3D periodic telescoping lateral flux cancellation on `Z_L³`, exact `L²` norm conservation of a concrete `2 × 2` unitary husk-bulk beam-splitter step, and the selective band-gap confinement criterion (`thm_hcl_horosphere_port_split_and_selective_confinement`), exact `{3,4,3,4}` warp normalizability `∑_{z ≥ 0} λ_R^{−2z} = λ_R² / (λ_R² − 1)` contrasted against divergent flat extra dimensions plus exact discrete Jackiw-Rebbi chiral zero-mode annihilation (`thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability`), the static Yukawa KK-tower `1/r` and `1/r²` IR convergence brackets (`thm_hcl_yukawa_kk_tower_ir_newton_convergence`), and the explicit `5 × 5` matrix signature, determinant (`det R_5 = −1`, `det Λ_5 = +1`), and radial stabilizer (`Λ_5 e_5 = e_5`) separation between spatial `O⁺(4,1)` and spacetime `SO⁺(3,1)` (`thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation`) hold unconditionally.
2. **Tier B (Explicit Unitary 4+1D Hamiltonian and Genuine `AdS_5` Graviton Simulations):** Exact unitary propagators (`‖U†U − I‖_F < 10⁻¹⁴`, zero PRNGs) demonstrate simultaneous bound-matter trapping and UV continuum drainage on one `24 = 6 + 18` Hamiltonian, catastrophic un-gapped IR matter leakage when `m_bulk = 0`, live `4 × 4 × 4 × (D_max + 1)` real-space evolution verifying local 3D+1D continuity at every site, post-wall-reflection unitary phased branching trees (`b = 3, D = 5` and `b = 18, D = 2`) suppressing late revivals relative to equal-depth flat 1D chains, exponential finite-barrier tunneling, Rubakov-Shaposhnikov kink (`γ_5 = +1`) versus anti-kink chirality inversion (`γ_5 = −1`) versus constant-mass controls, genuine `AdS_5` Randall-Sundrum RS1 Bessel `J_1` redshift and RS2 `1/r³` to `1/r²` gravity crossover with `1/(k r)²` coefficient `c_RS2 → 1/2`, honest `50 μm` torsion-balance clearance from solved RS2 and RS1 spectra, and `D_4`-projected `O(k⁴)` versus `{4,3,4}` `O(k²)` husk dispersion isotropy.
3. **Tier C (Open Dynamical Derivation):** Deriving the radial bulk propagation gap `m_bulk > 0`, the domain-wall kink potential, the UV `AdS_5` curvature scale `k_UV`, or the effective `1:2` axial-to-FCC `D_4` lateral hopping weight dynamically from the unmodified 0-link bare evolution operator `U_0` remains open.

## Frequency-Selective `24 = 6 + 18` Impedance Mismatch, 3D Real-Space Continuity, and Branching Trees

On a `{3,4,3,4}` horosphere, every cell connects `6` flat lateral `{4,3,4}` husk ports and `18` outward `{3,4,3,4}` bulk ports whose exterior cusp shells grow as `N_D = [1, 18, 330, 6034, 110298, ...]` (`N_{D+1} ≥ 18 N_D` for all `D`). On the coupled 3D-husk plus radial-bulk Hamiltonian with lateral hopping `J_lat = 0.55`, radial hopping `J_eff = 0.50`, base husk energy `m_0 = 0.80`, `18`-port junction amplitude `g_coup = 0.20`, cusp-weighted radial bulk hopping `J_D = J_eff √(b_D / λ_{3434})`, and bulk propagation gap `m_bulk = 6.0` (bulk continuum band `[6.0, 8.0]`), the unitary propagator `U = exp(−i H Δt)` (`Δt = 0.5`, `T = 100` ticks, `D_max = 72`) produces opposite fate for sub-gap bound matter and in-band UV radiation on the exact same Hamiltonian, while removing the gap (`m_bulk = 0.0`) collapses the identical IR matter state (`E_husk = 0.80`, genuinely distinct from the UV Hamiltonian at `E_husk = 7.40`):

| Regime (`D_max = 72`, `T = 100`) | `m_bulk` | `E_husk` | `‖U†U − I‖_F` | `max |‖ψ‖² − 1|` | `P_husk(T)` | `min P_husk` | Tail `κ_fit` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Low-energy bound matter (`k = (0,0,0)`) | `6.0` | `0.8` | `8.83e-15` | `8.37e-14` | `0.99789` | `0.99584` | `2.5121` (exact `2.5111`) |
| UV continuum radiation (`k = (π,π,π)`) | `6.0` | `7.4` | `8.97e-15` | `6.04e-14` | `0.00048` | `0.00048` | continuum (pre-reflection drainage) |
| Un-gapped IR control (`k = (0,0,0)`) | `0.0` | `0.8` | `8.63e-15` | `5.48e-14` | `0.00025` | `0.00025` | leaks into `[0, 2]` band |

The bound eigenstate's bulk tail decays strictly monotonically across shells `D = 0..8` from `0.99894` down to `5.61 × 10⁻¹⁹`, matching `|ψ(D)|² ∝ e^{−2 κ D}` with exact discrete evanescent exponent `κ = arccosh(6.2) = 2.51113`. Because `t = 50 < 2 D_max / v_g = 144` on the 1D normalized radial chain, the UV row above measures pre-reflection drainage rather than late-time reflection physics.

To test genuine 3D+1D real-space dynamics directly without a 1D Bloch proxy, we evolve an explicit `4 × 4 × 4 × 11` (`704`-site) complex real-space lattice state vector with periodic 6-port `{4,3,4}` lateral hopping on `D = 0` and cusp-weighted radial bulk hopping on `D = 0..10` using an exact order-20 Taylor unitary propagator (`g_coup = 0.28`, `Δt = 0.2`, `60` steps, `T = 12.0`). An asymmetric localized sub-gap 3D wavepacket retains `P_husk = 0.99534` (`max |‖ψ‖² − 1| = 3.77 × 10⁻¹⁵`) with active 3D lateral link currents (`max |J_lat| = 0.01226`), while a staggered UV wavepacket drains to `P_husk = 0.02610` (`max |‖ψ‖² − 1| = 7.11 × 10⁻¹⁵`). Checking the local discrete 3D+1D continuity equation `∂_t ρ(x,D) + ∇_3 · J_husk(x,D) + Δ_D J_radial(x,D) = 0` at every single one of the `704` sites yields instantaneous continuity error `5.36 × 10⁻¹⁷` and 4-point Gauss-Legendre finite-step integrated continuity error `5.62 × 10⁻¹³`.

To test post-wall-reflection Poincaré revival suppression honestly beyond `2 D_max / v_g`, we evolve genuine unitary phased branching trees up to `T = 60.0` (far past wall reflection) and compare each tree against an equal-depth flat 1D chain (`b = 1`) carrying the exact same deterministic bounded quasicrystalline detuning (`0.35 cos(2 π frac(i φ_g))`) and identical bulk hopping normalization (`−J_eff / √b`). Symmetry-breaking branch phases are physically required because a permutation-symmetric unphased tree collapses onto a 1D symmetric Krylov chain, whereas non-uniform branch phases unlock all `O(b^D)` orthogonal bulk states so reflected amplitudes dephase rather than recombining at `D = 0`:

| Geometry (`T = 60.0`, `Δt = 0.2`) | Sites | `t_refl = 2 D / v_g` | `max |‖ψ‖² − 1|` | Peak Post-Refl `P_0` | Mean Post-Refl `P_0` | Suppression (Peak / Mean) |
| --- | --- | --- | --- | --- | --- | --- |
| Phased branching tree (`b = 3, D = 5`) | `364` | `10.0` | `2.78e-15` | `0.05506` | `0.01504` | `13.45×` / `23.71×` |
| Equal-depth flat 1D chain (`b = 1, D = 5`) | `6` | `10.0` | `4.00e-15` | `0.74075` | `0.35670` | baseline |
| Phased `{3,4,3,4}` tree (`b = 18, D = 2`) | `343` | `4.0` | `2.44e-15` | `0.24035` | `0.01588` | `4.15×` / `32.66×` |
| Equal-depth flat 1D chain (`b = 1, D = 2`) | `3` | `4.0` | `6.00e-15` | `0.99767` | `0.51874` | baseline |

Exact `2 × 2` transfer-matrix tunneling across finite `{3,4,3,4}` radial barriers of depth `D_b ∈ {2, 4, 6, 8, 12}` confirms clean exponential WKB suppression (`κ_fit = 2.51111` versus exact `2.51113`, relative error `7.02 × 10⁻⁶`, scattering flux error `|R + T − 1| ≤ 4.44 × 10⁻¹⁶`):

| Barrier Depth `D_b` | Transmission `T_tun(D_b)` | `ln T_tun(D_b)` | Step `|∏ det T_d − 1|` | Flux `|R + T − 1|` |
| --- | --- | --- | --- | --- |
| `2` | `1.739e-4` | `−8.6569` | `0.00e+0` | `0.00e+0` |
| `4` | `7.556e-9` | `−18.7009` | `2.22e-16` | `2.22e-16` |
| `6` | `3.281e-13` | `−28.7454` | `2.22e-16` | `4.44e-16` |
| `8` | `1.425e-17` | `−38.7900` | `4.44e-16` | `2.22e-16` |
| `12` | `2.686e-26` | `−58.8790` | `4.44e-16` | `2.22e-16` |

Clearing the experimental proton-lifetime bound `τ_p > 2.4 × 10³⁴ yr` (`7.57 × 10⁴¹ s`) against a nuclear attempt rate (`10²³ s⁻¹`) requires `κ D_b ≥ 74.70` (`D_b ≥ 30` shells at `κ = 2.511`), and against a Planck attempt rate (`1.85 × 10⁴³ s⁻¹`) requires `κ D_b ≥ 98.03` (`D_b ≥ 40` shells, or `D_b = ∞` on an infinite cusp).

## Domain-Wall Chirality Inversion and Genuine `AdS_5` Randall-Sundrum Graviton Localization

On the discrete two-sided radial grid `z ∈ {−24, ..., +24}` (`97 × 97` zero-diagonal interleaved chiral Dirac operator `H_Dirac = [[0, Q^T], [Q, 0]]`, exact anticommutation `{H_Dirac, γ_5} = 0`, zero fermion doublers), inspecting both chiral sectors directly verifies exact Jackiw-Rebbi chirality inversion between a kink (`+2 tanh z`) and a genuine anti-kink (`−2 tanh z`), while both constant negative mass (`−2.0`) and constant positive mass (`+2.0`) bind zero husk-localized modes:

| Fermion Radial Profile (`D_max = 24`) | `|E_0|` | `⟨γ_5⟩` | `γ_5 = +1` Husk Norm | `γ_5 = −1` Husk Norm | First KK Mass | Husk Bound Mode |
| --- | --- | --- | --- | --- | --- | --- |
| Rubakov-Shaposhnikov kink (`+2 tanh z`) | `2.95e-15` | `+1.000000` | `0.999998` | `0.000000` | `1.5518` | Bound (`γ_5 = +1`) |
| Genuine anti-kink (`−2 tanh z`) | `4.02e-11` | `−1.000000` | `6.37e-25` | `1.000000` | `2.0204` | Bound (`γ_5 = −1` inverted) |
| Constant negative mass control (`−2.0`) | `2.23e-15` (wall) | `+1.000000` | `2.02e-32` | `0.000000` | `2.3513` | None on husk |
| Constant positive mass control (`+2.0`, open) | wall mode | `+1.000000` | `2.86e-34` | `0.000000` | `2.3513` | None on husk |
| Constant positive mass control (`+2.0`, periodic) | `2.3504` (exact `2 sinh 1`) | gapped | `0.000000` | `0.000000` | `2.3504` | No zero mode |

For 4+1D warped gravity, we solve the genuine `AdS_5` Randall-Sundrum generalized graviton eigenproblem on `[0, y_c]` with Neumann UV (`y = 0`) and IR (`y = y_c`) boundary conditions:

`−d/dy (e^{−4 k y} du_n/dy) = m_n² e^{−2 k y} u_n` (equivalently `−e^{4 k y} d/dy (e^{−4 k y} du_n/dy) = m_n² e^{2 k y} u_n`)

with warp curvature `k = ln λ_R = ln(3 + 2√2) = 1.76275`. Discretizing by symmetric finite volumes (`H_kin u = m² M_warp u`, exact cell-integrated mass weights `M_j = ∫ e^{−2 k y} dy`, midpoint flux conductances `G_j = e^{−4 k y_{j+1/2}} / dy`) and transforming via `v = M_warp^{1/2} u` yields the exact symmetric standard eigenproblem `B^T B v = m² v`, solved directly via Jordan-Wielandt bidiagonal diagonalization.

In the **RS1 finite-throat regime** (`k y_c ∈ {2, 3, 4, 5}`, `N = 160`), the computed eigenvalues satisfy exact `m_0 = 0`, constant `u_0(y)` (`err < 5 × 10⁻¹³`), brane completeness `|∑_n (v_0^{(n)})² − 1| < 3 × 10⁻¹⁵`, and exponential redshift `m_n / (k e^{−k y_c}) → j_{1,n}` converging directly to the exact Bessel `J_1` zeros (`j_{1,1} = 3.83171`, `j_{1,2} = 7.01559`):

| RS1 Throat (`N = 160`) | `m_0²` | `u_0` Uniformity Err | `m_1` | `m_1 / (k e^{−k y_c})` (`J_1`: `3.83171`) | `m_2 / (k e^{−k y_c})` (`J_1`: `7.01559`) | Completeness Err |
| --- | --- | --- | --- | --- | --- | --- |
| `k y_c = 2.0` | `1.12e-27` | `1.41e-13` | `0.96032` | `4.02544` | `7.54848` | `4.44e-16` |
| `k y_c = 3.0` | `1.16e-27` | `1.26e-13` | `0.33874` | `3.85980` | `7.10205` | `8.88e-16` |
| `k y_c = 4.0` | `6.14e-28` | `4.47e-13` | `0.12382` | `3.83515` | `7.02536` | `2.22e-16` |
| `k y_c = 5.0` | `2.44e-28` | `3.79e-13` | `0.04551` | `3.83148` | `7.01265` | `2.44e-15` |

In the **RS2 large-throat limit** (`k y_c = 6.0`, `N = 200`, `m_1 = 0.01674`), the KK gap closes exponentially and summing the exact Green's function `V(r) = −G_4 [1/r + ∑_{n ≥ 1} (|u_n(0)|² / |u_0(0)|²) e^{−m_n r} / r]` across `k r ∈ [0.05, 30.0]` reproduces both short-distance 5D bulk `1/r³` gravity (`d ln |F| / d ln r = −3.0052` at `k r = 0.10`) and long-distance 4D Newton `1/r²` gravity with the exact continuum RS2 power-law correction `δV(r) = V_KK(r) / V_0(r) ≈ c_RS2 / (k r)²` (`c_RS2 → 1/2 = 0.500` for the transverse-traceless scalar wave equation), contrasting sharply with the un-warped `k = 0` 5D flat control:

| `k · r` | Potential Slope `d ln |V| / d ln r` | Force Slope `d ln |F| / d ln r` | RS2 `δV(r)` | `c_RS2 = δV · (k r)²` (exact `0.500`) | Un-warped `k = 0` `δV(r)` |
| --- | --- | --- | --- | --- | --- |
| `0.05` | `−1.9511` | `−2.9016` | `6.7064` | `0.0168` | `82.155` |
| `0.10` | `−1.8524` | `−3.0052` | `3.0603` | `0.0306` | `38.305` |
| `0.20` | `−1.6597` | `−2.8243` | `1.4060` | `0.0562` | `18.230` |
| `1.00` | `−1.2229` | `−2.4019` | `0.1955` | `0.1955` | `2.9075` |
| `5.00` | `−1.0276` | `−2.0703` | `0.01602` | `0.4005` | `0.1574` |
| `10.0` | `−1.0085` | `−2.0236` | `0.00455` | `0.4550` | `0.01070` |
| `20.0` | `−1.0024` | `−2.0068` | `0.00120` | `0.4809` | `5.66e-5` |
| `30.0` | `−1.0011` | `−2.0032` | `5.40e-4` | `0.4859` | `3.01e-7` |

At the torsion-balance test scale `r_exp = 50 μm` (`ħ c = 197.327 meV · μm`):
- **RS2 curvature bound:** Clearing `50 μm` directly requires `k⁻¹ < 50 μm` (`k > 3.947 meV`). Evaluating the solved RS2 Green's function directly at `k⁻¹ = 5 μm` (`k = 39.465 meV`, `k r_exp = 10.0`) yields `δV(50 μm) = 0.00455`, well inside sub-millimeter torsion-balance limits.
- **RS1 `N = 19` discrete throat:** Combining the PDE-solved dimensionless Bessel zero `x_1(k y_c = 5) = 3.83148` with the explicitly specified UV curvature scale input `k_UV = M_{Pl,red} = 2.43536 × 10¹⁸ GeV` and warp factor `λ_R^{−19}` (`k_UV λ_R^{−19} = 6.9356 TeV`) gives `m_{KK,1} = x_1 k_UV λ_R^{−19} = 26.5738 TeV` (`≫ 3.95 meV`), yielding `x_1 r_exp = 6.733 × 10¹⁵`, `log10(δ_Yuk) = −2.924 × 10¹⁵`, and `δ_Yuk(50 μm) = 0.0` (strictly `< 10⁻³⁰⁰`).
- **Un-warped `k = 0` flat `1 mm` control:** Evaluating the solved `k = 0` operator at `y_c = 1 mm` gives `δV(50 μm) = 11.79`, violating torsion-balance bounds by orders of magnitude.

## Spatial `O⁺(4,1)` Versus Spacetime `SO⁺(3,1)` Separation and Husk Lattice Reconciliation

The spatial isometry group of the 4D hyperbolic honeycomb and the physical spacetime Lorentz group of trapped 3D husk matter act on different spaces with distinct metric signatures:
- Spatial `O⁺(4,1)` preserves `η_{4,1} = diag(+1, +1, +1, +1, −1)` (`tr = 3`, signature `(4, 1)`). The exact `{3,4,3,4}` radial warp boost (`cosh ξ = 3`, `sinh ξ = 2√2`) satisfies `‖B^T η_{4,1} B − η_{4,1}‖_F = 2.51 × 10⁻¹⁵` with positive sheet `3`, spatial rotations preserve `η_{4,1}` to `0`, and explicit `5 × 5` reflection `R_5 = diag(−1, +1, +1, +1, +1)` preserves `η_{4,1}` with `det R_5 = −1`. Fixing radial `x_4` and sheet `x_5` restricts `O⁺(4,1)` strictly to Euclidean `O(3)` on `(x_1, x_2, x_3)`.
- Physical 3+1D husk Lorentz `SO⁺(3,1)` preserves `η_{1,3} = diag(−1, +1, +1, +1)` (`tr = 2`, signature `(1, 3)`) on `(t, x_1, x_2, x_3)`. Embedding `Λ_{3,1}(φ)` directly as the explicit `5 × 5` block matrix `Λ_5(φ) = diag(Λ_{3,1}(φ), 1)` acting on `(t, x_1, x_2, x_3, y)` with `η_5 = diag(−1, +1, +1, +1, +1)` yields live `‖Λ_5^T η_5 Λ_5 − η_5‖_F = 3.14 × 10⁻¹⁶`, `det Λ_5 = +1`, orthochronous `Λ_{00} = 1.2188 ≥ 1`, light-cone preservation error `3.33 × 10⁻¹⁶`, massive KK mass-shell invariance error `3.33 × 10⁻¹⁶`, and live radial stabilizer error `‖Λ_5 e_5 − e_5‖_2 = 0`. Conflating a spatial `(x_4, x_5)` boost with a 3+1D Minkowski transformation fails `η_{1,3}` isometry with Frobenius error `32.98`.

**Reconciliation of Part 1 `{4,3,4}` vs Part 3 `D_4`-Projected Husk Dispersion:** Part 1 models the bare 1-hop horosphere layer inside `{3,4,3,4}`, whose intra-layer nearest-neighbor graph is the 6-valent simple cubic honeycomb `{4,3,4}` (`O(k²)` dispersion anisotropy) with `18` outward ports entering the bulk. Part 3 contrasts that bare 6-port `{4,3,4}` cubic symbol directly against the effective 18-neighbor `D_4`-projected tangent symbol (`12` face-diagonal FCC neighbors of weight `1/6` plus `6` axial neighbors of weight `1/3` arising from projecting the `24` `D_4` roots `(±1, ±1, 0, 0)` onto `ℝ³`, where `12` oblique roots `(±1, 0, 0, ±1)` represent effective 2-step bulk-mediated virtual excursions). Combining those `6` axial and `12` FCC neighbors cancels quartic anisotropy identically (`K_{D4}(k) = |k|² − |k|⁴ / 12 + O(k⁶)`), suppressing directional speed-of-light anisotropy to `O(k⁴)` (measured exponent `4.001`) versus `O(k²)` (`2.001`) on the bare 6-port `{4,3,4}` lattice, while the first massive RS1 KK branch (`m_1 = 0.9603` at `k y_c = 2`) obeys the exact relativistic 3+1D mass shell (`err = 1.11 × 10⁻¹⁶`) with strictly subluminal group velocity. Deriving the exact `1:2` axial-to-FCC weight dynamically from `U_0` remains Tier C.

| `|k|` | `ω_0([1,0,0])` | `D_4` Rel Anisotropy | Cubic `{4,3,4}` Rel Anisotropy | Suppression Ratio | `ω_1([1,0,0])` | `v_g([1,0,0])` |
| --- | --- | --- | --- | --- | --- | --- |
| `0.05` | `0.049995` | `1.93e-9` | `6.94e-5` | `35999×` | `0.9616` | `0.05197` |
| `0.10` | `0.099958` | `3.09e-8` | `2.78e-4` | `8999×` | `0.9655` | `0.10340` |
| `0.20` | `0.199667` | `4.95e-7` | `1.11e-3` | `2249×` | `0.9809` | `0.20255` |
| `0.40` | `0.397339` | `7.95e-6` | `4.46e-3` | `562×` | `1.0393` | `0.37470` |

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile cleanly in `code/proof/Vibe/HuskConfinementAnd4p1DLocalization.lean` (`module` line 1, `0` warnings, `0` forbidden tokens, kernel axioms strictly `[propext, Classical.choice, Quot.sound]`):

1. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_evanescent_bulk_reflection_and_band_trichotomy`
2. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_horosphere_port_split_and_selective_confinement`
3. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability`
4. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_yukawa_kk_tower_ir_newton_convergence`
5. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation`

Running `test/verify/husk-confinement-and-4p1d-localization.ts` in both full mode and `--allow-smoke` executes all `7` fail-closed gates (`482` checks in full mode, `476` in smoke mode): `24 = 6 + 18` selective confinement with genuine `4 × 4 × 4 × 11` real-space continuity and post-wall-reflection branching-tree revival suppression, domain-wall kink/anti-kink chirality inversion and genuine `AdS_5` RS1/RS2 gravitons, `1/r³` to `1/r²` static gravity crossover (`c_RS2 → 1/2`) and honest `50 μm` torsion-balance audit, live `5 × 5` `O⁺(4,1)` vs `SO⁺(3,1)` separation and `D_4` vs `{4,3,4}` dispersion, zero-dependency Rust (`1421.75 ms` full, `552.39 ms` smoke, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, `3/3` unit tests in both debug and release) `< 10⁻⁹` cross-parity, Lean `4.35.0` static hygiene and open-source leak scan, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite`.
