# Gauss-Codazzi Husk Gravity and de Sitter Brane Embedding

This technical dossier establishes three linked geometric mechanisms on a single Lorentzian 5D `AdS₅` (`Λ₅ = −6 / L²`) ambient bulk whose static spatial cross-sections carry the rigid `{3,4,3,4}` (`ℍ⁴`) hyperbolic honeycomb geometry: dynamical nonlinear brane gravity via 4+1D Gauss-Codazzi and Shiromizu-Maeda-Sasaki embedding without modifying the fixed bulk adjacency, a positive effective cosmological constant `Λ_eff = +3 H² > 0` inside negative-curvature `AdS₅` via super-critical `Z₂` brane tension `σ > σ_RS` (contrasted explicitly against the anisotropic `w = −2/3` obstruction on ultrastatic `ℝ_t × ℍ⁴`), and discrete heat-kernel spectral dimension `d_s(σ)` exclusion of branched-polymer and crumpled phase collapse. Every numerical measurement is computed by the zero-dependency pure Rust engine in [src/main.rs](../code/compute/physics/gauss-codazzi-husk-gravity-rust/src/main.rs) (saved in [results-full.json](../code/compute/physics/gauss-codazzi-husk-gravity-rust/results-full.json), `49.3 ms` full wall time, `6/6` Rust debug and release unit tests passing with zero warnings under `#![forbid(unsafe_code)]` and `#![deny(warnings)]`), mirrored identically by the deterministic TypeScript simulator in [gauss-codazzi-husk-gravity-and-desitter-drift.ts](../code/physics/gauss-codazzi-husk-gravity-and-desitter-drift.ts), audited across `5/5` fail-closed gates with `< 10⁻⁹` TypeScript-to-Rust parity and `10/10` live perturbed-computation bulk-brane and SMS mutants killed (`0` survivors) in [gauss-codazzi-husk-gravity-and-desitter-drift.ts](../test/verify/gauss-codazzi-husk-gravity-and-desitter-drift.ts), and certified by five constructive Lean `4.35.0` public headline theorems in [GaussCodazziHuskGravityAndDeSitterDrift.lean](../code/proof/Vibe/GaussCodazziHuskGravityAndDeSitterDrift.lean).

## Scope and Epistemic Boundaries

The ambient geometry is unified across Parts 1 and 2 as Lorentzian 5D `AdS₅` (`Λ₅ = −6 / L²`, `L = 1`, `G₅ = 1`, `G₄ = G₅ / L = 1`, `κ₅² = 8 π G₅`, `Z₂`-symmetric Randall-Sundrum critical tension `σ_RS = 3 / (4 π G₅ L) = 0.238732414637843`), while static 3D spatial `ℍ⁴` cross-sections (`K⁽³⁾ = 3 / L`, purely geometric spatial Brown-York tensor `Q⁽³⁾_ij = −(K_ij − K h_ij)`) are explicitly separated from the 4+1D Lorentzian `AdS₅` brane equations (`K⁽⁴⁾ = 4 / L`, `Tr_g S = 3 K / (4 π G₅)`).

The formal and numerical scope covers:
- Exact Gauss-Codazzi flatness cancellation on both the 3D spatial `ℍ⁴` horosphere (`K⁽³⁾ = 3 / L`, `R⁽³⁾ = 0` vs totally geodesic `ℍ³` `R⁽³⁾ = −6 / L²`) and the 4D Lorentzian Minkowski brane in 5D `AdS₅` (`K⁽⁴⁾ = 4 / L`, `G⁽⁴⁾ = 0` vs totally geodesic `AdS₄` `R⁽⁴⁾ = −12 / L²`).
- Nonlinear 3D spatial bent-horosphere verification on radial Plummer (`400` points) and anisotropic 3D Gaussian (`125` points) profiles via analytic Christoffel derivatives, paired with full 4+1D Lorentzian `AdS₅` Shiromizu-Maeda-Sasaki tensor verification on strongly sheared non-diagonal 4×4 metrics with arbitrary tension `σ`, matter stress `τ_μν`, and traceless bulk Weyl tensor `E_μν`.
- Genuine discrete 5D linearized `AdS₅` bulk-plus-brane boundary-value solver for the Sturm-Liouville radial bulk Green's function `(∂_z² − (3/z) ∂_z − k²) G₅(z, k) = 0` (exact flux-conserving finite volumes with zero-subtraction backward Riccati recursion) plus momentum-space brane-bending scalar `ξ⁵(k)` and piecewise-linear Filon 3D inverse sine transform feeding live desingularized null geodesic light deflection and Shapiro delay against rigid unbent 5D brane (`γ = 1/2`) and scalar-lapse (`γ = 0`) negative controls.
- Downstream 4D induced-brane effective checks for radial `ℓ = 1` Lense-Thirring frame-dragging (`400` points, `J = 0` static control, `D₄` `O(a⁴)` vs cubic `ℤ³` `O(a²)` stencil isotropy) and reversible Velocity Verlet propagation of transverse-traceless spin-2 waves linked to the zero-mode extrinsic perturbation `δK_ij = (1 / L) h_ij^(TT)`.
- Genuine 5D `AdS₅` detuned-tension de Sitter brane embedding (`σ > σ_RS` yielding isotropic `K_μν = √(1 / L² + H²) g_μν`, `w = −1`, `Λ_eff = (κ₅⁴ / 12)(σ² − σ_RS²) = +3 H² > 0`), Minkowski (`σ = σ_RS`) and `AdS₄` (`σ < σ_RS`) controls, the explicit ultrastatic `ℝ_t × ℍ⁴` Busemann-drift negative control demonstrating `w = −2/3 ≠ −1` and bulk `AdS₅` Einstein violation `3 / L² ≠ 0`, and discrete `{3,4,3,4}` warp-shell scaling (`λ_R = 3 + 2√2`).
- Exact continuous-time heat-kernel spectral dimensions `d_s(σ)` across five geometries, including the full curved symmetric normalized Laplace-Beltrami operator with all off-diagonal inverse-metric components `h^(xy), h^(xz), h^(yz)` on the dynamically bent 3D husk via positive-semidefinite 8-octant quadratic forms and exact 4-block parity reduction.

This work does not prove a microscopic derivation of the localized brane tension `σ_RS` or a non-perturbative UV-complete 4D quantum-gravity path integral directly from unmodified bare `U_*` transitions, nor does it derive the observed dimensionless cosmological constant `Λ₀ / M_Pl² ~ 10⁻¹²²` (`H₀ / M_Pl ~ 10⁻⁶¹`) without a tension detuning input. Both boundaries remain explicitly open in Tier C.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | Exact 3D-in-`ℍ⁴` and 4D-in-`AdS₅` Gauss-Codazzi flatness cancellation vs totally geodesic `ℍ³` and `AdS₄`, all-orders 3D spatial `δK_ij` curvature identity and traceless shear negativity, exact 4+1D `Z₂` Israel junction (`Tr_g S = 3 K / (4 π G₅)`, `σ_RS = 3 / (4 π G₅ L)`, `G₄ = G₅ / L`) and full nonlinear Shiromizu-Maeda-Sasaki tensor identity, general `d`-dimensional bulk (`c_d = 1 / (d − 2)`) Garriga-Tanaka spin-2 tensor reduction restoring `γ_PPN = 1` vs `γ_rigid(d) = 1 / (d − 3)` and `γ = 0`, 4+1D `AdS₅` tension trichotomy (`dS₄` / Minkowski / `AdS₄`, `w = −1`) plus ultrastatic `ℝ_t × ℍ⁴` `w = −2/3` obstruction, and heat-kernel spectral dimension positivity, product additivity, and `K_N` collapse | Five unconditional constructive Lean `4.35.0` headline theorems in `Vibe.GaussCodazziHuskGravityAndDeSitterDrift` (`0` sorry, `0` warnings) plus `10/10` live perturbed bulk-brane and SMS mutants killed |
| Tier B | Nonlinear 3D spatial Plummer and anisotropic Gaussian Gauss-Codazzi checks (`< 1.65 × 10⁻¹⁵`), 4+1D sheared Lorentzian SMS check (`1.11 × 10⁻¹⁵`), discrete 5D `AdS₅` bulk-brane BVP (`6.26 × 10⁻¹⁶` ODE residual, live KK tail convergence `0.969 → 0.990`, live PDE null geodesics `γ_PPN = 1.000167`), 4D effective Lense-Thirring ODE and `δK_ij` TT wave checks, 4+1D `AdS₅` de Sitter tension table plus `ℝ_t × ℍ⁴` control, and 5-geometry heat-kernel spectral curves with full off-diagonal `h^(ij)` curved Laplacian | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust debug and release unit tests, and independent TypeScript live cross-checks (`< 10⁻⁹` parity on all observables) |
| Tier C | Dynamical derivation of localized brane tension `σ_RS`, non-perturbative UV-complete 4D quantum gravity from unmodified bare `U_*`, and first-principles origin of the tiny observed cosmological scale `H₀ / M_Pl ~ 10⁻⁶¹` (`Λ₀ / M_Pl² ~ 10⁻¹²²`) | Explicitly open physical frontiers recorded without overclaim |

## Part 1 4+1D `AdS₅` Brane Gravity and Static 3D `ℍ⁴` Spatial Geometry

In Lorentzian 5D `AdS₅` (`Λ₅ = −6 / L²`, Poincaré coordinates `ds₅² = dy² + e^(−2y/L) η_μν dx^μ dx^ν`), a 4D timelike `Z₂`-symmetric brane with induced metric `g_μν`, extrinsic curvature `K_μν`, Israel stress tensor `S_μν = −(1 / (4 π G₅))(K_μν − K g_μν)` (`T^(brane)_μν = −S_μν = −σ g_μν + τ_μν`), and bulk Weyl projection `E_μν` satisfies the exact 4+1D Shiromizu-Maeda-Sasaki Gauss-Codazzi equation:

`G⁽⁴⁾_μν = (3 / L²) g_μν + K K_μν − K_μα K^α_ν − (1/2)(K² − K_ab K^(ab)) g_μν − E_μν`
`       = −Λ_eff g_μν + (κ₅⁴ / 6) σ τ_μν + κ₅⁴ π_μν − E_μν`

where `σ_RS = 3 / (4 π G₅ L) = 6 / (κ₅² L)`, `Λ_eff = (κ₅⁴ / 12)(σ² − σ_RS²)`, `π_μν = −(1/4) τ_μα τ^α_ν + (1/12) τ τ_μν + (1/8) τ_ab τ^(ab) g_μν − (1/24) τ² g_μν`, and `(κ₅⁴ / 6) σ_RS = 8 π (G₅ / L) = 8 π G₄` (`thm_gchd_bent_husk_extrinsic_gauss_codazzi_and_israel_trace`). On the vacuum Minkowski brane (`σ = σ_RS`, `τ = 0`, `E = 0`), `K_μν = (1 / L) g_μν` (`K⁽⁴⁾ = 4 / L`) cancels the ambient `AdS₅` curvature identically (`R⁽⁴⁾_μν = 0`, `G⁽⁴⁾_μν = 0`), whereas a totally geodesic `AdS₄` slice (`K_μν = 0`) retains `R⁽⁴⁾ = −12 / L²` and `G⁽⁴⁾_μν = +(3 / L²) g_μν` (`thm_gchd_horosphere_gauss_codazzi_flatness_cancellation`).

Separately, on a static 3D spatial cross-section `z = z(x¹, x², x³)` inside the constant-time Euclidean `ℍ⁴` slice (`ds₄² = dz² + e^(−2z/L) δ_ij dx^i dx^j`, `Ω = e^(−2z/L)`, `W = √(1 + Ω⁻¹ |∇z|²)`), the induced 3D spatial metric `h_ij = Ω δ_ij + z_i z_j` and extrinsic curvature `K_ij = (z_ij + (Ω / L) δ_ij + (2 / L) z_i z_j) / W` satisfy `R⁽³⁾_ij = −(2 / L²) h_ij + K K_ij − K_ik K^k_j` with purely geometric spatial Brown-York tensor `Q⁽³⁾_ij = −(K_ij − K h_ij)` (`Tr_h Q⁽³⁾ = 2 K`, flat background `2 / L`).

### Exact 4+1D `AdS₅` SMS and 3D Spatial Bent-Horosphere Verification

| Configuration | Dimensionality | Grid Points | Peak Curvature | Max Tensor Residual | Max Trace Residual |
| --- | --- | --- | --- | --- | --- |
| Flat 3D spatial horosphere (`z ≡ 0`) | 3D in `ℍ⁴` | `1` | `0.0` (`K⁽³⁾ = 3`) | `0.0` | `0.0` |
| Totally geodesic `ℍ³` (`K_ij ≡ 0`) | 3D in `ℍ⁴` | `1` | `R⁽³⁾ = −6.000000` | `8.33 × 10⁻¹⁷` | `0.0` |
| Radial Plummer spatial husk (`M = 0.25`, `σ = 0.8`) | 3D in `ℍ⁴` | `400` | `|R⁽³⁾| = 1.673713` | `1.65 × 10⁻¹⁵` | `1.78 × 10⁻¹⁵` |
| Anisotropic 3D Gaussian spatial husk (`A = 0.18`) | 3D in `ℍ⁴` | `125` | `‖R⁽³⁾‖_F = 1.106882` | `9.44 × 10⁻¹⁶` | `8.88 × 10⁻¹⁶` |
| Flat 4D Minkowski brane (`σ = σ_RS`) | 4+1D in `AdS₅` | `1` | `0.0` (`K⁽⁴⁾ = 4`) | `8.88 × 10⁻¹⁶` | `0.0` |
| Totally geodesic `AdS₄` slice (`K_μν ≡ 0`) | 4+1D in `AdS₅` | `1` | `R⁽⁴⁾ = −12.000000` | `0.0` | `0.0` |
| Sheared Lorentzian 4×4 nonlinear SMS (`σ = 1.15 σ_RS`, `τ ≠ 0`, `E ≠ 0`) | 4+1D in `AdS₅` | `1` | Full 4×4 tensor | `1.11 × 10⁻¹⁵` | `0.0` |

On the `400`-point radial Plummer spatial profile, maximum geometric invariants remain at machine roundoff: metric inverse error `2.22 × 10⁻¹⁶`, normal unit-length error `4.44 × 10⁻¹⁶`, and normal orthogonality error `6.94 × 10⁻¹⁸`. On the sheared 4×4 Lorentzian SMS metric, the 4×4 inverse residual is `1.11 × 10⁻¹⁶`.

### Discrete 5D `AdS₅` Bulk-Plus-Brane BVP Solver and Live Geodesic Observables

Rather than substituting a closed-form Schwarzschild metric ansatz, the solver computes the 5D linearized `AdS₅` bulk Green's function `(∂_z² − (3/z) ∂_z − k²) G₅(z, k) = 0` directly in logarithmic coordinate `u = ln(z / L_KK)` via its exact self-adjoint Sturm-Liouville form `∂_u(e^(−4u) ∂_u G₅) − (k L_KK)² e^(−2u) G₅ = 0` with UV Israel Neumann boundary condition `G₅'(0) = −L_KK` (`L_KK = 0.25`, `G₄ M = 10⁻³`, compact Gaussian source width `a_s = 0.15`, `du = 0.012`, `320` graded momenta `k ∈ [10⁻⁵, 60]`). Solving the flux-conserving finite-volume system via zero-subtraction backward Riccati recursion achieves maximum linear-system ODE residual `6.26 × 10⁻¹⁶` and recovers the zero-mode residue `k² G₅(L_KK, k) → 2 / L_KK` live from the PDE to relative error `4.07 × 10⁻¹¹`.

Applying piecewise-linear Filon 3D inverse sine quadrature to the solved bulk Green's function yields the 5D bulk-projected potentials `h_00^(5D)(r)` and `h_ss^(5D)(r)`, while the momentum-space brane-bending scalar `ξ⁵(k) = (4 π G₅ / 3) ρ̂(k) / k²` supplies the shift `δh_μν^(bend) = ±(2 / L_KK) ξ⁵`. In `d` bulk dimensions (`c_d = 1 / (d − 2)`), `thm_gchd_ppn_gamma_one_and_light_deflection_separation` proves that adding `±4(1/2 − c_d) Φ` cancels the extra-dimensional `vDVZ` mismatch (`γ_rigid(d) = 1 / (d − 3)`, equal to `1/2` at `d = 5`) identically for all `d > 3` and restores `γ_PPN = 1`. Directly from the live PDE-solved metric `A(r) = 1 − h_00(r)`, `B(r) = 1 + h_ss(r)`:
- Live PDE Kaluza-Klein tail ratio relative to asymptotic `(4/3)(G₄ M / r)(L_KK / r)²` on `h_00` and `(2/3)(G₄ M / r)(L_KK / r)²` on `h_ss`: `0.969067` at `r = 5.0` converging monotonically to `0.990313` at `r = 10.0` (capturing the physical next-to-leading `O((L_KK / r)² ln(r / L_KK))` RS2 Bessel correction).
- Live PDE metric ratio `h_ss / h_00` at `r = 50.0`: `0.999992` (bent `AdS₅` brane), `0.500000` (rigid unbent 5D brane `ξ⁵ = 0`, with measured Keplerian mass ratio `1.333333 = 4/3`), and `0.0` (scalar-lapse control `h_ss = 0`).

Desingularized Simpson integration of null geodesics directly on the live PDE-solved metric across `b ∈ {5, 10, 20, 50}` and Shapiro optical path delay (`X = 100`) cleanly separates all three regimes:

| Impact `b` | Bent Brane `Δθ` (PDE) | GR 1PN `4 G M / b` | Rigid 5D `Δθ` (`ξ⁵ = 0`) | Scalar Lapse `Δθ` (`h_ss = 0`) | Extracted `γ_eff` (PDE) | Shapiro `Δt` (PDE) | Shapiro `Δt` (Scalar) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `5.0` | `8.024292 × 10⁻⁴` | `8.000000 × 10⁻⁴` | `6.018214 × 10⁻⁴` | `4.015347 × 10⁻⁴` | `1.006073` | `1.476412 × 10⁻²` | `7.383177 × 10⁻³` |
| `10.0` | `4.003767 × 10⁻⁴` | `4.000000 × 10⁻⁴` | `3.002826 × 10⁻⁴` | `2.002301 × 10⁻⁴` | `1.001884` | `1.199471 × 10⁻²` | `5.997706 × 10⁻³` |
| `20.0` | `2.000507 × 10⁻⁴` | `2.000000 × 10⁻⁴` | `1.500381 × 10⁻⁴` | `1.000286 × 10⁻⁴` | `1.000507` | `9.250333 × 10⁻³` | `4.625286 × 10⁻³` |
| `50.0` | `8.000667 × 10⁻⁵` | `8.000000 × 10⁻⁵` | `6.000502 × 10⁻⁵` | `4.000361 × 10⁻⁵` | `1.000167` | `5.774675 × 10⁻³` | `2.887367 × 10⁻³` |

At the weak-field reference ray `b = 50.0`:
- Bent `AdS₅` brane (live PDE): `γ_PPN = 1.000167` from light deflection and `γ_PPN = 1.000046` from Shapiro delay.
- Rigid unbent 5D brane (`ξ⁵ = 0`, Keplerian-matched): `γ_PPN = 0.500126` (deflection ratio `1.333333×` below the bent brane).
- Scalar-lapse control (`h_ss = 0`): `γ_PPN = 0.000090` (deflection ratio `1.999986×` and Shapiro ratio `1.999979×` below the bent brane).

### 4D Induced-Brane Effective Lense-Thirring ODE and Spin-2 `δK_ij` Wave Checks

Downstream of the 4+1D linearized reduction, two 4D induced-brane effective consistency checks verify the gravitomagnetic and tensor wave sectors:
- **4D effective `ℓ = 1` Lense-Thirring vector Poisson ODE** (`N = 400`, spin `J = 0.005`, source radius `R_s = 1.0`, `r_max = 20.0`): because the brane-bending mode `ξ⁵` is a 4-scalar, the gravitomagnetic component `g_0φ = −2 G₄ J sin²θ / r` receives zero scalar contamination. Numerical solution gives maximum exterior dipole relative error `1.21 × 10⁻⁴` across `r ∈ [2.5, 14.0]`, fitted equatorial precession slope `−3.000066` (exact `1 / r³`), mean polar-to-equatorial precession ratio `−1.999918` (exact `−2`), identically `0.0` precession for the static `J = 0` control, and `D₄`-projected 19-point stencil vs cubic `ℤ³` anisotropy ratio `6.943 × 10⁻⁴` at `k a = 0.25`.
- **4D effective spin-2 transverse-traceless `δK_ij` wave check**: linking the zero-mode tensor ripple directly to the extrinsic curvature perturbation `δK_ij = (1 / L) h_ij^(TT)` confirms exact vacuum Israel vanishing `δ(K_ij − (1 / L) g_ij) = 0` (residual `0.0`, zero vacuum brane matter stress `τ_ij = 0`), transversality error `1.67 × 10⁻¹⁶`, tracelessness error `4.44 × 10⁻¹⁶`, polarization orthonormality error `4.44 × 10⁻¹⁶`, and spin-2 helicity rotation error `1.11 × 10⁻¹⁶` under `φ = π / 5`. Reversible Velocity Verlet propagation (`N = 384`, `480` steps) of the 4D effective wave equation measures `c_+ = 1.000098` and `c_× = 1.000135` with symplectic energy drift `1.05 × 10⁻⁵`.

## Part 2 Positive Cosmological Constant via 5D `AdS₅` Detuned-Tension Brane Embedding

Inside true Lorentzian 5D `AdS₅` (`ds₅² = dχ² + (L H)² sinh²(χ / L) ds_(dS₄)²`, `Λ₅ = −6 / L²`), a 4D brane placed at `sinh(χ₀ / L) = 1 / (L H)` acquires strictly isotropic extrinsic curvature `K_μν = c g_μν` with `c = √(1 / L² + H²) = (κ₅² / 6) σ` and pure vacuum equation of state `w = p / ρ = −1`. Directly evaluating the full 4+1D `AdS₅` Gauss-Codazzi equation `G⁽⁴⁾_μν + Λ_eff g_μν = 0` yields the exact tension trichotomy (`thm_gchd_busemann_drift_desitter_isometric_embedding`):
- Super-critical tension `σ > σ_RS`: spatially flat `dS₄` (`a(τ) = e^(H τ)`, `q = −1`, `R⁽⁴⁾ = +12 H² > 0`, `Λ_eff = +3 H² = (κ₅⁴ / 12)(σ² − σ_RS²) > 0`).
- Critical tension `σ = σ_RS`: flat Minkowski spacetime (`H = 0`, `Λ_eff = 0`, `R⁽⁴⁾ = 0`).
- Sub-critical tension `0 ≤ σ < σ_RS`: `AdS₄` brane (`Λ_eff = −3(1 / L² − c²) < 0`, `R⁽⁴⁾ = 4 Λ_eff < 0`).

| Tension `σ / σ_RS` | Extrinsic `c` | Hubble `H` | 4D Ricci `R⁽⁴⁾` | `Λ_eff` | EOS `w` | Horizon `r_H` | Deceleration `q` | 4+1D GC Residual | Regime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.80` | `0.800000` | `0.000000` | `−4.320000` | `−1.080000` | `−1.000000` | `none` | `0.000000` | `6.66 × 10⁻¹⁶` | Sub-critical `AdS₄` control |
| `1.00` | `1.000000` | `0.000000` | `0.000000` | `0.000000` | `−1.000000` | `∞` | `0.000000` | `8.88 × 10⁻¹⁶` | Critical Minkowski control |
| `1.01` | `1.010000` | `0.141774` | `0.241200` | `0.060300` | `−1.000000` | `7.053456` | `−1.000000` | `1.55 × 10⁻¹⁵` | Expanding flat `dS₄` |
| `1.05` | `1.050000` | `0.320156` | `1.230000` | `0.307500` | `−1.000000` | `3.123475` | `−1.000000` | `7.77 × 10⁻¹⁶` | Expanding flat `dS₄` |
| `1.25` | `1.250000` | `0.750000` | `6.750000` | `1.687500` | `−1.000000` | `1.333333` | `−1.000000` | `3.55 × 10⁻¹⁵` | Expanding flat `dS₄` |
| `1.60` | `1.600000` | `1.249000` | `18.720000` | `4.680000` | `−1.000000` | `0.800641` | `−1.000000` | `1.42 × 10⁻¹⁴` | Expanding flat `dS₄` |

### Ultrastatic `ℝ_t × ℍ⁴` Busemann-Drift Negative Control

Evaluating a drifting horosphere `z(t_bulk) = −v_d t_bulk` inside the unwarped ultrastatic product `ℝ_t × ℍ⁴` (`ds₅² = −dt_bulk² + dz² + e^(−2z/L) dx²`) demonstrates why `ℝ_t × ℍ⁴` cannot substitute for `AdS₅`: the bulk itself violates 5D `AdS₅` vacuum Einstein equations (`|G⁽⁵⁾_zz + Λ₅ g_zz| = 3 / L² = 3.000000 ≠ 0`), and the drifting horosphere extrinsic curvature `K_ττ = 0`, `K_ij = (γ_d / L) h_ij` induces an anisotropic Israel brane stress tensor across every drift speed (`v_d ∈ {0.0, 0.25, 0.50}`) with `ρ = 3 γ_d / (4 π G₅ L)`, `p = −2 γ_d / (4 π G₅ L)`, and exact equation of state `w = p / ρ = −2/3 ≠ −1` (`|w − (−1)| = 1/3`, proved formally in `thm_gchd_busemann_drift_desitter_isometric_embedding`).

On the discrete `{3,4,3,4}` cusp warp ladder (`λ_R = 3 + 2√2 = 5.828427124746190`, `ln λ_R = 1.762747174039086`), the discrete scale factor `a(n) = λ_R^(v_eff n)` yields exact constant discrete Hubble rate `H_disc = v_eff ln λ_R`, exact log-difference deceleration `q_log = −1.000000000000`, and centered-difference deceleration converging monotonically to `−1` (`q_dt1 = −0.999922`, `q_dt01 = −0.999999`, horizon `56.73` shells at `v_eff = 0.01`, and `q_dt1 = −0.998060`, `q_dt01 = −0.999981`, horizon `11.35` shells at `v_eff = 0.05`). Explaining why the observed universe sits at `H₀ / M_Pl ~ 10⁻⁶¹` (`Λ₀ / M_Pl² ~ 10⁻¹²²`) from unmodified bare `U_*` dynamics remains an open Tier C frontier.

## Part 3 Discrete Heat-Kernel Spectral Dimension and Phase-Collapse Exclusion

For any finite graph Laplacian spectrum `{λ_i}`, the continuous-time heat-kernel return probability `P(σ) = (1 / N) ∑_i e^(−σ λ_i)` defines the exact spectral dimension `d_s(σ) = −2 d ln P / d ln σ = 2 σ (∑ λ_i e^(−σ λ_i)) / (∑ e^(−σ λ_i))`. Theorem `thm_gchd_heat_kernel_spectral_dimension_positivity_and_product_additivity` proves `P(σ) > 0`, `d_s(σ) ≥ 0`, exact product factorization `P_(G×H) = P_G P_H`, exact additivity `d_s(G × H) = d_s(G) + d_s(H)`, and exponential `K_N` collapse.

For the dynamically bent 3D Gauss-Codazzi spatial husk (`L = 10`, `N = 1,000`, amplitude `A = 0.12`), the full curved symmetric normalized Laplace-Beltrami operator including all off-diagonal inverse-metric components `h^(xy), h^(xz), h^(yz)` (`max |h^(ij)|_(i≠j) = 6.63 × 10⁻⁴`) is discretized via the positive-semidefinite 8-octant quadratic form `E[f] = (1/8) ∑_u μ_u ∑_(s ∈ {±1}³) v^((s)T) h⁻¹_u v^((s))`. Exact `P_x, P_y, P_z` parity and `S₃` permutation block decomposition diagonalizes all `1,000` modes across four blocks `(+++, ++−, +−−, −−−)` of maximum dimension `216`, matching full unreduced `216 × 216` diagonalization at `L = 6` to `2.13 × 10⁻¹⁴` with eigensolver invariant residual `3.20 × 10⁻¹⁵`. Evaluated across `σ ∈ [0.05, 50.0]` on all five geometries:

| Geometry | Size | Representative `d_s(σ)` Window | Asymptotic / Tail Diagnostic | Phase Classification |
| --- | --- | --- | --- | --- |
| Flat 3D `{4,3,4}` horosphere (`T³`) | `L = 10` (`N = 1,000`), `L = 20` | `d_s(3.5) = 3.0402` (`L = 10`) | `d_s(10) = 3.0320`, `d_s(12) = 3.0045` (`L = 20`), additivity err `4.71 × 10⁻¹⁴` | Smooth extended 3D manifold |
| Dynamically bent Gauss-Codazzi 3D husk (full `h^(ij)`) | `L = 10` (`N = 1,000`, `A = 0.12`) | `d_s(3.5) = 3.0180` | `|Δd_s| = 0.0223` vs flat `T³`, `max |h^(ij)| = 6.63 × 10⁻⁴`, parity err `2.13 × 10⁻¹⁴` | Smooth extended 3D manifold preserved |
| 4D `D₄` honeycomb local patch | `L = 6` (`N = 1,296`), `L = 16` (`65,536`) | `d_s(3.0) = 3.9291` (`L = 6`) | `d_s(12) = 4.0755`, `d_s(16) = 3.9358` (`L = 16`) | Smooth extended 4D local patch |
| Negative Control A1 Vicsek branched polymer | Gen `3` (`N = 125`) | `max d_s = 1.4291` (`σ = 2.0`) | IR mean `1.1571` vs exact `2 ln 5 / ln 15 = 1.188632` (`< 1.6` everywhere) | Branched-polymer collapse excluded |
| Negative Control A2 Hyperbolic `z = 18` Bethe tree | Kesten-McKay exact | `d_s(10) = 35.370` | `d_s(50) = 165.530`, linear slope `3.2537 ≈ 2 λ₀` (`λ₀ = 1.6256`) | Non-amenable bulk gap divergence |
| Negative Control B Crumpled complete graph `K₁₂₈` | `N = 128` | Sharp peak `5.6215` (`σ = 3.78`) | Collapses to `0.0172` (`σ = 12`), `9.02 × 10⁻⁶` (`σ = 20`), `8.36 × 10⁻⁵²` unnorm (`σ = 1`) | Crumpled phase excluded |

This separates the extended 3D horosphere husk (`d_s → 3.00`, preserved under full off-diagonal-metric dynamical Gauss-Codazzi curvature) and local 4D `D₄` patch (`d_s → 4.00`) from Euclidean Dynamical Triangulations pathology phases (branched polymers at `d_s < 1.6` and crumpled graphs with zero extended plateau) and from the gapped non-amenable hyperbolic bulk (`d_s(σ) ~ 2 λ₀ σ`).

## Formal Lean Certificates and Mutant Audit

All five constructive public Lean `4.35.0` headline theorems in [GaussCodazziHuskGravityAndDeSitterDrift.lean](../code/proof/Vibe/GaussCodazziHuskGravityAndDeSitterDrift.lean) typecheck cleanly with zero errors and zero warnings and pass static hygiene audit gate `GCHD-4`:

1. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_horosphere_gauss_codazzi_flatness_cancellation`
2. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_bent_husk_extrinsic_gauss_codazzi_and_israel_trace`
3. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_ppn_gamma_one_and_light_deflection_separation`
4. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_busemann_drift_desitter_isometric_embedding`
5. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_heat_kernel_spectral_dimension_positivity_and_product_additivity`

Fail-closed verifier [gauss-codazzi-husk-gravity-and-desitter-drift.ts](../test/verify/gauss-codazzi-husk-gravity-and-desitter-drift.ts) passes `5/5` gates in both full (`197.3 ms`, `132.2 MB` RSS) and `--allow-smoke` (`102.8 ms`, `90.7 MB` RSS) modes and kills `10/10` live perturbed-computation bulk-brane and SMS mutants (`GCHD-M1` through `GCHD-M10`, zero survivors, zero JSON-tamper mutants).
