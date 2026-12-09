# Nonspherical BSSN Backreaction Asymptotic EPRL-Regge and Curved Heat-Kernel RG

This note presents a strictly deterministic computational study and constructive Lean 4 formalization advancing discrete gravitational dynamics beyond spherical 1+1D reductions across three coupled sectors: live nonspherical 3+1D quadrupole-deformed BSSN gravito-scalar backreaction on `D₄`-Symanzik versus `ℤ³` lattices with full electric `E_{ij}` and magnetic `B_{ij}` near-zone Weyl extraction, matter-coupled 4-simplex asymptotic EPRL-Regge effective stationary-phase discrete Einstein-Regge equations with exact P1 simplicial finite-element kinetic weights and exact 4D GR relative sign `S_Regge - 8 π G S_{matter,E}`, and curved-background isotropic continuum-Laplacian spectral Neuberger overlap heat-kernel `a₁(R)` and `a₂(R², C², E₄)` extraction feeding 1-loop higher-derivative induced-gravity renormalization-group flow.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/nonspherical-bssn-eprl-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/NonsphericalBSSNEPRLAndHeatKernelRG.lean`
- Fail-closed mutated verification suite: `test/verify/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts`
- Technical dossier: `note/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Exact Algebraic and Calculus Identities):** Five machine-checked constructive Lean `4.35.0` headline theorems establish 3D conformal traceless projection, scalar-stress traceless reduction, spherical `l = 0` Birkhoff annihilation of full electric plus magnetic Newman-Penrose `Ψ₄`, `45`-degree quadrupole polarization duality, and `D₄`-Symanzik `O(h²)` rotational isotropy versus `ℤ³` splitting (`thm_nbek_bssn_conformal_traceless_birkhoff_and_d4_isotropy`), `HasDerivAt` Schläfli reduction and coupled discrete Einstein-Regge equivalence with the physical 4D GR sign `S_Regge − 8 π G S_{matter,E}` (`∑_h A_h' ε_h = +8 π G S_{matter,E}'`), positive-`Λ` de Sitter curvature positivity (`ε > 0` when `A_h' > 0` and `S_{matter,E}' > 0`), and `4 π G` and anti-gravity `+8 π G S_{matter,E}` coupling-defect rejection (`thm_nbek_regge_schlafli_einstein_stationarity_and_coupling_sensitivity`), coherent-state Gaussian stationary-phase saddle dominance and `s = ±1` asymptotic EPRL-Regge orientation-sector separation (`thm_nbek_eprl_coherent_stationary_phase_and_orientation_sectors`), bijective `3 × 3` curved-manifold `a₂` inversion on `(S⁴, S² × S², S² × T²)` with exact continuum Dirac and scalar anchors and curved-mode isotropic spectral overlap bounds (`thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson`), and `HasDerivAt` 1-loop higher-derivative Weyl asymptotic freedom, exact Sakharov-Einstein Newton running `d(1/G)/dt = ((B_grav − N_eff)/(6 π)) μ²` (integrated `1/(12 π)`), and Starobinsky `R²` IR-growth monotonicity (`thm_nbek_higher_derivative_induced_gravity_rg_flow_invariants`).
2. **Tier B (Explicit Finite-Grid 3+1D BSSN, 8-Simplex Star Asymptotic EPRL-Regge Quadrature, and Spectral Heat-Kernel RG Evaluations):** All live 3+1D PDE evolutions (`L = 12 → 16` smoke, `L = 16 → 20` full), 8-simplex octahedral star `O₈` asymptotic EPRL-Regge stationary-phase integrals (`λ ∈ {100, 400, 1600, 3600}`) with exact P1 FEM kinetic weights and positive-`Λ` regular 4-simplex control, curved-manifold isotropic spectral overlap heat-kernel fits (`a ∈ {0, 0.04, 0.08, 0.12}`), and 400-step RK4 1-loop RG flows are strictly deterministic (zero PRNGs) with `< 10⁻⁹` TypeScript-to-Rust numerical parity and `10/10` live perturbed-computation mutants killed.
3. **Tier C (Open Continuum Quantum Gravity Boundaries):** Asymptotic null infinity `scri⁺` gravitational radiation extraction (Part 1 extracts near-zone tidal and dynamical `Ψ₄` inside the scalar support), live `SL(2, ℂ)` EPRL vertex group integration, `SU(2)` coherent intertwiners, Barbero-Immirzi `γ` dependence, vector-geometry sectors, curved `D₄` lattice discretizations beyond the isotropic continuum-Laplacian spectral overlap kernel, non-perturbative RG fixed points beyond 1-loop higher-derivative truncations, and full non-perturbative background-independent 4D quantum gravity from bare microscopic `{3,4,3,4}` transitions remain explicitly open.

## Live Nonspherical Quadrupole BSSN Backreaction

To move past spherical 1+1D polar-areal ADM reductions without circular field calibration, we evolve the full 20-field 3+1D BSSN system `(φ, γ̃_{ij}, K, Ã_{ij}, Γ̃ⁱ, α)` coupled to a live massless scalar wavepacket `(Φ, Π)` under `1 + log` slicing on a periodic 3-torus `T³ = [−4, 4)³` with `κ = 8 π G` (`G = 1`). Initial data solve the exact nonlinear 3D York-Lichnerowicz constant-mean-curvature Hamiltonian constraint `∇² ψ = (1/12) K₀² ψ⁵ − (κ/8) ψ |∇Φ|²` via symmetric Picard plus zero-mean Conjugate Gradient (`max residual ≤ 2.42 × 10⁻¹⁴`), while spatially uniform `K₀`, `Ã_{ij} = 0`, and `Π = 0` satisfy the 3D momentum constraint identically at `t = 0`.

To eliminate periodic-seam derivative cusps on `T³`, the initial scalar profile is constructed as a smooth `C^∞` periodic image sum over nearest torus shifts `{-1, 0, +1}³` of the quadrupole wavepacket `A₀ exp(−r² / (2 σ²)) (1 + η_q Q(x, y) / σ²)` (`A₀ = 0.06`, `σ = 1.45`, `η_q = 0.35`) in `0`-degree plus (`Q = x² − y²`), `45`-degree cross (`Q = 2 x y`), and spherical `l = 0` (`η_q = 0`) Birkhoff negative-control configurations, evolved to `t_end = 0.30` with time step scaling cleanly with grid spacing (`n_steps = (L / 4) + 1`, so `L = 12 → 4`, `16 → 5`, `20 → 6` RK4 steps).

Both the electric Weyl tensor `E_{ij} = (R_{ij} + K K_{ij} − K_{ik} K^k_j)^{TF} − (κ/2) S_{ij}^{TF}` and the full magnetic Weyl tensor `B_{ij} = ε_{pq(i} D^p K^q_{j)}` (evaluated from exact physical 3D Christoffel symbols `Γ^m_{ab}` and physical covariant derivatives `D_k K_{lj}`) are projected onto the exact symmetric orthonormal tetrad `S = γ^{-1/2} = e^{-2 φ} γ̃^{-1/2}` to form the full Newman-Penrose Weyl scalar along `+z`:
- `Re(Ψ₄) = −(1/2)(E_{xx} − E_{yy} − 2 B_{xy}) = E_+ + B_+`
- `Im(Ψ₄) = +(1/2)(2 E_{xy} + B_{xx} − B_{yy}) = −(E_× + B_×)`

An independent Rust unit test verifies that this full `E_{ij} + B_{ij}` combination doubles an outgoing linearized plane wave `h_{xx} = −h_{yy} = f(t − z)` (`B_+ / E_+ ≈ +1`) and cancels an ingoing wave `f(t + z)` (`|Ψ₄^{in}| < 0.02 |Ψ₄^{out}|`). Because extraction occurs at `z_ext = 1.0` and `t_end = 0.30` inside the `σ = 1.45` scalar cloud support, `Ψ₄` here is explicitly a **near-zone tidal and dynamical Weyl extraction** rather than asymptotic null infinity `scri⁺` gravitational radiation (which remains Tier C).

| Run Configuration (`t_end = 0.30`) | Grid `L` | Final `‖H‖₂` | Final `‖M‖₂` | Final `E_+` / `E_×` | Final `B_+` / `B_×` | Final `Re(Ψ₄)` | Final `−Im(Ψ₄)` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `D₄`-Symanzik `+` quadrupole | `16` | `7.5953e-5` | `8.3722e-5` | `−1.1473e-3` / `1.54e-18` | `−1.1366e-3` / `−1.36e-19` | `−2.2839e-3` | `+1.36e-18` |
| `D₄`-Symanzik `+` quadrupole | `20` | `3.5139e-5` | `3.8451e-5` | `−1.1417e-3` / `9.55e-19` | `−1.1594e-3` / `+1.43e-18` | `−2.3011e-3` | `+2.43e-18` |
| `D₄`-Symanzik `×` quadrupole | `16` | `4.4527e-5` | `4.8711e-5` | `−8.97e-17` / `−1.1394e-3` | `−3.91e-19` / `−1.1542e-3` | `−8.99e-17` | `−2.2936e-3` |
| `D₄`-Symanzik `×` quadrupole | `20` | `2.0040e-5` | `2.1767e-5` | `−2.59e-17` / `−1.1453e-3` | `−1.95e-18` / `−1.1660e-3` | `−2.78e-17` | `−2.3113e-3` |
| `ℤ³` 2nd-order `+` quadrupole | `16` | `2.2121e-4` | `2.7240e-4` | `−1.0670e-3` / `1.26e-18` | `−9.1583e-4` / `−2.84e-20` | `−1.9828e-3` | `+1.22e-18` |
| `ℤ³` 2nd-order `+` quadrupole | `20` | `1.5187e-4` | `1.8772e-4` | `−1.0936e-3` / `6.24e-20` | `−1.0033e-3` / `−1.39e-20` | `−2.0969e-3` | `+9.98e-21` |
| `ℤ³` 2nd-order `×` quadrupole | `16` | `1.8250e-4` | `2.1463e-4` | `+4.71e-17` / `−1.0525e-3` | `+1.48e-19` / `−9.9399e-4` | `+4.72e-17` | `−2.0465e-3` |
| `ℤ³` 2nd-order `×` quadrupole | `20` | `1.2324e-4` | `1.4530e-4` | `+3.84e-17` / `−1.0867e-3` | `+6.85e-19` / `−1.0557e-3` | `+3.93e-17` | `−2.1425e-3` |
| `D₄`-Symanzik spherical `l = 0` | `12` | `7.5399e-5` | `9.2469e-5` | `−3.42e-17` / `+2.99e-20` | `−6.66e-18` / `−1.53e-19` | `−4.11e-17` | `−1.25e-19` |
| `ℤ³` 2nd-order spherical `l = 0` | `12` | `2.0954e-4` | `2.6317e-4` | `−5.98e-17` / `−1.32e-19` | `+1.53e-17` / `−1.69e-20` | `−4.43e-17` | `−1.35e-19` |

Key convergence and rotational-isotropy diagnostics (`L = 16 → 20` full mode, full-torus periodic norms):
- Live Hamiltonian constraint convergence order: `3.45` on `D₄`-Symanzik (`3.58` on cross orientation) versus `1.69` on `ℤ³` (`4.32x` lower `‖H‖₂` at `L = 20`)
- Live Momentum constraint convergence order: `3.49` on `D₄`-Symanzik (`3.61` on cross orientation) versus `1.67` on `ℤ³` (`4.88x` lower `‖M‖₂` at `L = 20`)
- Live `0`-degree versus `45`-degree full `(E, B)` Weyl quadrature anisotropy `√((E_+ − E_×)² + (B_+ − B_×)²) / √(E_+² + B_+²)`: drops from `1.194%` to `0.460%` on `D₄`-Symanzik (empirical order `4.27`) versus `5.653%` to `3.562%` on `ℤ³` (empirical order `2.07`), giving `7.742x` anisotropy suppression on `D₄`-Symanzik at `L = 20`
- Exact spherical `l = 0` Birkhoff negative control: `|Ψ₄⁺| = 4.11 × 10⁻¹⁷` on `D₄`-Symanzik and `4.43 × 10⁻¹⁷` on `ℤ³` (machine zero `< 10⁻¹⁴` in both `E_{ij}` and `B_{ij}`)

## Matter-Coupled Four-Simplex Asymptotic EPRL-Regge Equations

Part 2 evaluates the **asymptotic EPRL-Regge effective stationary-phase integral** on the 8-simplex octahedral 4-ball star `O₈` around one strictly interior dynamical edge `e₀ = {0, 1}` surrounded by 6 octahedral boundary vertices `{2..7}`, yielding 6 strictly interior hinges `h_v = {0, 1, v}` (each shared by 4 four-simplices) and 24 fixed boundary edges (`l_spoke = √1.5`, `l_oct = √2`). Live `SL(2, ℂ)` EPRL vertex group integration, `SU(2)` coherent intertwiners, Barbero-Immirzi `γ` dependence, and vector-geometry sectors are NOT computed here and remain explicitly open in Tier C.

Every 4-simplex volume `V₄(l)`, barycentric gradient inner-product matrix `Q_{ij} = ∇λ_i · ∇λ_j`, and all 10 interior dihedral angles `θ_{ij}(l)` are computed directly from the exact `4 × 4` Gram matrix inverse. At `l_flat = √2`, every interior hinge has exact dihedral angle `π / 2` and zero deficit (`|ε_h| = 1.78 × 10⁻¹⁵`), while the Regge action with Hartle-Sorkin boundary term satisfies the 4D Schläfli identity to `max residual = 4.86 × 10⁻¹²`.

The live simplicial scalar field `Φ_v = [1.4, −1.4, 0.2, −0.2, 0.1, −0.1, 0, 0]` (`m = 0.35`) is coupled via the **exact P1 simplicial finite-element kinetic energy** `(1/2) ∑_{σ} ∑_{i < j} (−V₄(σ) Q_{ij}(σ)) (Φ_i − Φ_j)²` summed over all 10 edge pairs per 4-simplex (including obtuse pairs where `−Q_{ij} < 0`, while the full quadratic form equals `(1/2) V₄(σ) |∇Φ|² ≥ 0` identically) plus mass action `(1/2) ∑_σ V₄(σ) m² Φ̄_σ²`. Testing the P1 FEM operator on a constant-gradient linear field `Φ(x) = a · x` across both an asymmetric 4-simplex and the flat `O₈` 4-simplex reproduces `(1/2) V₄ |a|²` to `max error = 4.16 × 10⁻¹⁷`.

The coupled action enforces the exact 4D GR relative gravitational coupling sign `S_tot(l) = S_Regge(l) − 8 π G S_{matter,E}(l, Φ)` (from `S_L = +(1/(8 π G)) S_Regge − S_{matter,E}` and `S_E = −(1/(8 π G)) S_Regge + S_{matter,E}`), yielding the discrete Einstein-Regge stationarity equation `∑_h (dA_h / dl) ε_h(l) = +8 π G (dS_{matter,E} / dl)`.

To lock the physical coupling sign unambiguously against sign-masking, we evaluate an explicit **positive-`Λ` uniform regular 4-simplex control** (`l = 1.0`, uniform `Φ = 1.0`, `m = 0.80`, `G = 0.05`, so `Λ = 4 π G m² = 0.402124` and `S_{matter,E} = +(1/2) m² V₄` with both `dA_h/dl = +0.866025 > 0` and `dV₄/dl = +0.093169 > 0`):
- Physical sign `S_Regge − 8 π G S_{matter,E}` yields positive de Sitter deficit curvature `ε_h = +4.326164 × 10⁻³ > 0` and exact 4D Regge scalar curvature `R_Regge = (20 A_h ε_h) / V₄ = 1.608495438637932 = 4 Λ` (`|R_Regge − 4 Λ| = 4.29 × 10⁻¹⁴`).
- Anti-gravity sign `S_Regge + 8 π G S_{matter,E}` flips the deficit negative to `ε_h = −4.326164 × 10⁻³ < 0` (wrong anti-de Sitter curvature for `Λ > 0`).

On the fixed-boundary `O₈` star, stretching the interior edge `e₀` decreases both `|∇Φ|²` and `V₄(l)` (`dS_{matter,E}/dl ≈ −1.61 < 0`), so the physical sign `6 A_h' ε_h = +8 π G S_{matter,E}' < 0` drives `l_* > √2` with negative interior deficit `ε_h < 0`, while the anti-gravity sign flip `+8 π G S_{matter,E}` drives `l_* < √2` with opposite-sign `ε_h > 0` and leaves an `O(0.50)` residual in the true equation:

| Coupling Case on `O₈` | `8 π G` Factor | Saddle `l_*` | Deficit `ε_h(l_*)` | Exact Eq Residual | Schläfli Residual | Residual in True `8 π G` Eq |
| --- | --- | --- | --- | --- | --- | --- |
| Vacuum `G = 0.0000` | `0.0000` | `1.414214` | `−1.78e-15` | `2.66e-15` | `5.55e-13` | vacuum control |
| Weak `G = 0.0015` | `0.0377` | `1.428782` | `−0.042294` | `2.24e-14` | `2.09e-12` | solved |
| Half `G = 0.0030` (`4 π G₀`) | `0.0754` | `1.443611` | `−0.087705` | `5.78e-14` | `9.52e-13` | `1.2179e-1` (rejected) |
| Canonical `G = 0.0060` (`8 π G₀`) | `0.1508` | `1.474680` | `−0.191472` | `1.09e-13` | `4.86e-12` | `1.09e-13` (exact) |
| Strong `G = 0.0090` | `0.2262` | `1.509546` | `−0.324221` | `3.88e-13` | `4.19e-12` | solved |
| Anti-gravity `+8 π G₀ S_{matter,E}` | `−0.1508` | `1.356590` | `+0.147894` | `7.82e-14` | `2.35e-12` | `5.0455e-1` (rejected) |

Across the weak-field coupling scan `G ∈ [0, 0.009]`, deficit curvature scales linearly with matter stress-energy (`R² = 0.9924`, exact flat `ε_h = 0` at `G = 0`). Evaluating the oscillatory asymptotic EPRL-Regge effective stationary-phase integral `A_{eff}(λ) = ∫ dl W(l) exp(i λ (S_Regge(l) − 8 π G S_{matter,E}(l, Φ)))` via composite Simpson quadrature across `λ ∈ {100, 400, 1600, 3600}` (`results-full.json`) confirms stationary-phase concentration onto the coupled Einstein-Regge saddle `l_* = 1.474680`:

| Semiclassical Scale `λ` | Global `|A|` | Fresnel Ratio | Coherent `|A(l_*)|` | Flat Ratio `|A(l_flat)|/|A(l_*)|` | `4 π G` Ratio | Anti-Gravity Ratio | Peak Error `|l_peak − l_*|` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `100` | `1.5504e-1` | `1.195432` | `0.861512` | `6.7099e-1` | `8.8858e-1` | `2.3207e-1` | `5.64e-3` |
| `400` | `6.4689e-2` | `0.997530` | `0.856420` | `2.3277e-1` | `6.7597e-1` | `3.5989e-3` | `1.22e-3` |
| `1600` | `3.2424e-2` | `0.999982` | `0.855286` | `3.3318e-3` | `2.2469e-1` | `1.9806e-10` | `2.97e-4` |
| `3600` | `2.1616e-2` | `0.999997` | `0.855081` | `2.8088e-6` | `3.5817e-2` | `3.6037e-11` | `1.31e-4` |

Candidly, summing both `s = ±1` orientation sectors (`cos(λ S_Regge) exp(−i λ 8 π G S_{matter,E})`) retains both the physical saddle `l_*` (`|A_cos(l_*)| = 0.4275` at `λ = 3600`) and the opposite-orientation mirror saddle `l_-` (`|A_cos(l_-)| = 0.4117`), confirming that selecting the single physical Plebanski orientation sector (`s = +1`) is essential to isolate the physical Einstein-Regge branch uniquely.

## Curved Spectral Overlap Heat-Kernel Coefficients and Induced-Gravity RG Flow

To extract `a₁(R)` and all three curvature-squared `a₂(R², C², E₄)` invariants `(c_R, c_W, c_E)` simultaneously in one consistent normalization, we evaluate the normalized heat kernel `K_M(t, R) = ((4 π t)² / Vol(M)) Tr(exp(−t Δ))` at `t = 0.25` across four small curvature nodes `t R ∈ {0.015, 0.030, 0.045, 0.060}` on three closed curved 4-manifolds: `S⁴` (`(R², C², E₄) = (1, 0, 1/6) R²`), `S² × S²` (`(1, 1/3, 1/2) R²`), and `S² × T²` (`(1, 1/3, 0) R²`). Exact `3 × 3` inversion yields `c_E = 2 (b₂(S² × S²) − b₂(S² × T²))`, `c_R = b₂(S⁴) − (1/6) c_E`, and `c_W = 3 (b₂(S² × T²) − c_R)` (`thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson`).

For the dimensionful curved-background Neuberger overlap operator `D_ov = (m₀ / a) (I + γ₅ sign(H_W(R, m₀, a)))` (`m₀ = 1.0`, exact `2 × 2` curved Ginsparg-Wilson residual `≤ 1.26 × 10⁻¹⁵`), the Wilson term `w_d4 = (a / 2) (λ² − R / 4)` is explicitly the **isotropic continuum-Laplacian spectral overlap kernel** (using Lichnerowicz's identity `−∇² = D_slash² − R / 4` to model the isotropic `O(a²)` `D₄` limit on curved manifolds without constructing a curved `D₄` lattice discretization, which remains Tier C). Scanning `a ∈ {0, 0.04, 0.08, 0.12}` alongside minimal (`ξ = 0`) and conformal (`ξ = 1/6`) scalar benchmarks produces (`results-full.json`):

| Operator on `(S⁴, S² × S², S² × T²)` | `a` | Max GW Err | `b₀` | `b₁` Mean | `c_R` (`R²`) | `c_W` (`C²`) | `c_E` (`E₄`) | Sakharov Weight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Minimal real scalar (`ξ = 0`) | `0.00` | `0.0` | `1.000000` | `+0.166667` | `+0.013888` | `+0.008330` | `−0.002776` | `+1.000000` |
| Conformal real scalar (`ξ = 1/6`) | `0.00` | `0.0` | `1.000000` | `+4.51e-9` | `−1.59e-7` | `+0.008332` | `−0.002777` | `+2.70e-8` |
| Overlap Dirac continuum (`a = 0`) | `0.00` | `0.0` | `4.000000` | `−0.333333` | `+8.77e-7` | `−0.049994` | `+0.030550` | `+1.000000` |
| Isotropic spectral overlap (`a = 0.04`) | `0.04` | `5.50e-16` | `3.962677` | `−0.319725` | `−0.000513` | `−0.049994` | `+0.030550` | `+0.959176` |
| Isotropic spectral overlap (`a = 0.08`) | `0.08` | `6.28e-16` | `3.862346` | `−0.281685` | `−0.001841` | `−0.049995` | `+0.030551` | `+0.845055` |
| Isotropic spectral overlap (`a = 0.12`) | `0.12` | `1.26e-15` | `3.726775` | `−0.225712` | `−0.003493` | `−0.049995` | `+0.030551` | `+0.677135` |

Applying the uniform Grassmann fermion-loop minus sign to both curvature-squared couplings (`c_W^{Weyl} = −0.5 c_W^{Dirac}` and `c_R^{Weyl} = −0.5 c_R^{Dirac}`, giving `c_R^{Weyl} = +9.2025 × 10⁻⁴` at `a = 0.08`) and integrating the exact 1-loop higher-derivative Starobinsky induced-gravity RG flow with the exact Sakharov-Einstein Newton beta function `d(1/G)/dt = ((B_grav − N_eff) / (6 π)) μ² − γ_HD (1/G)` (which integrates to `1/G(μ) = 1/G(Λ) + ((Λ² − μ²) / (12 π)) (N_eff − B_grav)` in the Sakharov limit) via 400-step RK4 from Planck UV (`μ = M_Pl`, `t = 0`, `1/G = 1.0`, `α_W = 2.0`, `α_R = 0.50`) down to IR (`μ = 10⁻⁴ M_Pl`, `t = −9.21034`) yields:

| Matter Sector and Overlap Cutoff | `N_eff` | `β_W` | `1/G_IR` | `G_IR` | `α_W(IR)` | `λ_W(UV → IR)` | `α_R(IR)` | Scalaron `M_S²(IR)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SM continuum overlap (`a = 0`) | `+1.0000` | `9.0082` | `+0.6482` | `+1.5428` | `1.4746` | `0.2500 → 0.3391` | `0.5708` | `+3.7653e-3` |
| SM finite-`a` spectral overlap (`a = 0.08`) | `−5.9725` | `9.0082` | `+0.4554` | `+2.1957` | `1.4746` | `0.2500 → 0.3391` | `0.5734` | `+2.6336e-3` |
| `Spin(10)` `220_H` continuum (`a = 0`) | `+88.0000` | `14.1825` | `+3.0562` | `+0.3272` | `1.1728` | `0.2500 → 0.4263` | `0.7733` | `+1.3105e-2` |
| `Spin(10)` `220_H` spectral overlap (`a = 0.08`) | `+80.5626` | `14.1825` | `+2.8504` | `+0.3508` | `1.1728` | `0.2500 → 0.4263` | `0.7761` | `+1.2177e-2` |

Candid UV-discretization assessment:
1. At `a = 0`, the curved-manifold overlap extractor recovers the exact continuum Dirac invariants `b₁ = −1/3`, `c_R = 0`, `c_W = −1/20`, and `c_E = +11/360` to `10⁻⁶..10⁻⁵`, while the 1-loop Weyl coupling exhibits strict UV asymptotic freedom (`λ_W(UV) = 0.25 < λ_W(IR) = 0.339..0.426`) and the Starobinsky scalaron coupling grows smoothly toward the IR (`α_R = 0.50 → 0.571..0.773`).
2. With the exact `1/(6 π)` / `1/(12 π)` Sakharov Newton running and exact Grassmann `c_R^{Weyl} = −0.5 c_R^{Dirac}`, every trajectory maintains strictly positive `1/G_IR > 0` and attractive `G_IR > 0` across the four-decade flow (zero spurious sign poles). At finite cutoff `a = 0.08`, `Spin(10)` `220_H` experiences a `7.22%` shift in `G_IR` (`0.3272 → 0.3508`, `1/G_IR: 3.0562 → 2.8504`) and a `+0.37%` shift in `α_R(IR)` (`0.7733 → 0.7761`). On the marginal Standard Model (`N_eff = +1` in continuum), the finite-`a` `a₁` suppression pushes `N_eff` negative (`−5.9725`), reducing `1/G_IR` from `0.6482` to `0.4554` and shifting `G_IR` upward by `42.3%` (`1.5428 → 2.1957`), demonstrating non-trivial UV discretization sensitivity whenever `N_eff` sits near zero. Full non-perturbative background-independent 4D quantum gravity remains Tier C open.

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile cleanly in `code/proof/Vibe/NonsphericalBSSNEPRLAndHeatKernelRG.lean` (`module` line 1, `0` warnings, `0` forbidden tokens):

1. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_bssn_conformal_traceless_birkhoff_and_d4_isotropy`
2. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_regge_schlafli_einstein_stationarity_and_coupling_sensitivity`
3. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_eprl_coherent_stationary_phase_and_orientation_sectors`
4. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson`
5. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_higher_derivative_induced_gravity_rg_flow_invariants`

Running `test/verify/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts` executes all `5` fail-closed gates across both standard full mode and `--allow-smoke`: live 3+1D quadrupole BSSN backreaction with full electric `E_{ij}` plus magnetic `B_{ij}` near-zone `Ψ₄` extraction and Birkhoff control, matter-coupled 8-simplex asymptotic EPRL-Regge stationary-phase equations with exact P1 FEM kinetic weights and positive-`Λ` regular 4-simplex de Sitter sign control, curved-manifold isotropic spectral overlap `a₁ + a₂` extraction and exact 1-loop RG flow, zero-dependency Rust (`1,235.8 ms` full, `507.2 ms` smoke, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, `4/4` debug and release unit tests) `< 10⁻⁹` TypeScript-to-Rust numerical parity, Lean `4.35.0` static hygiene and dossier sync audit, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite` (including the live `8 π G → 4 π G` coupling mutant `NBEK-M05` and anti-gravity sign mutant `NBEK-M06`).
