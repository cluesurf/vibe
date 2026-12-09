# Lorentz RG Flow Self-Synchronizing Clocks and Finite-Link Spin-1 Gauge

This technical dossier closes the remaining structural walls of Lorentz-invariance restoration (`IMP-01`) and finite-dimensional gauge dynamics (`IMP-02`) extending [noncyclic-lorentz-chromatic-odometer.md](./noncyclic-lorentz-chromatic-odometer.md). It unifies three coupled investigations: (1) exact 1-loop and 2-loop gauge-Yukawa Lorentz renormalization-group (RG) flow from `M_Pl = 1.22089 × 10¹⁹ GeV` to `M_Z = 91.1876 GeV` with candid quantification of why both UV symmetry suppression and IR-attractive RG contraction are required to satisfy the `10⁻¹⁵` Crab Nebula bound, (2) locally coupled `ℤ₂₄` / Kuramoto phase-locking of `A₄` frame clocks coupled to the `{3,4,3,4}` outward bulk entropy sink that directly closes the `22.54%` asynchronous drift caveat of `H_iso24`, paired with live 3D FFT moving 2-body relativistic bound states at off-axis irrational velocities along `n̂ = (1, √2, √3) / √6` on `D₄`-Symanzik versus cubic `ℤ³`, and (3) strictly finite-dimensional Peter-Weyl truncated `SU(2)` quantum-link scaling (`dim_link(j_max) = 5, 14, 30, 55, 140, 285, 819, 1,785`) paired with live 3+1D propagating transverse spin-1 Maxwell photons on a `D₄`-projected lattice contrasted against a massive Proca control (`m_γ = 0.35`).

Every numerical audit is produced by the zero-dependency Rust crate in [src/main.rs](../code/compute/physics/lorentz-rg-finite-link-rust/src/main.rs) (full artifact in [results-full.json](../code/compute/physics/lorentz-rg-finite-link-rust/results-full.json), `488.8 ms` full wall time, `115.0 ms` smoke wall time, `6/6` Rust unit tests passing with zero warnings and `#![forbid(unsafe_code)]`), mirrored by the strict deterministic TypeScript module in [lorentz-rg-self-sync-and-finite-link-gauge.ts](../code/physics/lorentz-rg-self-sync-and-finite-link-gauge.ts), verified across `5/5` fail-closed gates with `10/10` live perturbed-computation mutants killed (`0` survivors, `227.4 ms`, `141.1 MB` RSS) in [lorentz-rg-self-sync-and-finite-link-gauge.ts](../test/verify/lorentz-rg-self-sync-and-finite-link-gauge.ts), and formalized by five constructive Lean `4.35.0` public headline theorems in [LorentzRGSelfSyncAndFiniteLinkGauge.lean](../code/proof/Vibe/LorentzRGSelfSyncAndFiniteLinkGauge.lean).

## Scope and Epistemic Boundaries

**Scope:** Exact coupled 2-loop gauge plus 1-loop top-Yukawa Standard Model RG integration across `39.436` e-folds (`t ∈ [−39.4358, 0]`) for pure QED, pure QCD, and the 4-species Standard Model `(c_q, c_l, c_g, c_γ)` anomalous-dimension matrix `γ_LV` with exact Ward coordinate-rescaling zero mode (`3.04 × 10⁻¹⁸`) and wrong-sign repulsive negative control. Exact RK4 Kuramoto phase-locking on open `D₄`-projected patches (`N = 16, 24, 32` docks) with outward `{3,4,3,4}` bulk energy balance (`≤ 1.17 × 10⁻⁷`), closing the exact `22.54%` (`162.98°`) asynchronous `H_iso24` collapse back to `100.00%` (`8.54 × 10⁻⁷°`) plus deterministic finite-temperature quadratic scaling (`1 − R_sync ∝ (σ_τ / K)²`, `R² = 0.999999`). Live 3D `L = 24` (`L = 16` smoke) moving 2-body relativistic bound-state eigenstates along `n̂ = (1, √2, √3) / √6` at `v ∈ {0.25, 0.50, 0.70}` proving `D₄`-Symanzik beats cubic `ℤ³` across longitudinal contraction, transverse invariance, internal time dilation, spacetime area invariance, and group-velocity deflection. Exact finite-`j` Peter-Weyl `SU(2)` link dimensions, Gauss-Chebyshev character orthogonality (`4.44 × 10⁻¹⁶`), single-plaquette and coupled 2-plaquette exponential convergence to Haar (`< 1.07 × 10⁻⁸` at `β = 3, j_max = 4` and `< 2.44 × 10⁻¹⁵` at `β = 6, j_max = 8`) with smooth `C_v` contrasted against `j_max = 1/2` and `Δ(27)` / `2T` freezing. Live 3+1D `D₄`-isotropic Maxwell leapfrog QCA (`L = 16` full, `L = 12` smoke) establishing exact discrete Gauss (`1.73 × 10⁻¹⁷`), Bianchi (`7.51 × 10⁻¹⁸`), transversality (`2.07 × 10⁻¹³`), two orthogonal helicities (`0.0` orthogonality error, equal speed `0.9856`), `146.3×` axial-versus-diagonal isotropy gain over cubic Yee, `1/r²` static Coulomb near-field, `1/r` radiative far-field (`slope = −0.9923`) with `2.54 × 10⁻¹⁴` symplectic energy conservation, and massive Proca (`m_γ = 0.35`) longitudinal activation (`0.0610` vs `3.10 × 10⁻¹⁶`).

**Does not prove:** Non-perturbative all-order interacting 4D continuum Lorentz RG convergence, non-perturbative 4D continuum Yang-Mills confinement or mass gap from finite-`j` quantum links (`IMP-01` and `IMP-06` continuum proofs remain open Tier C), or spontaneous global synchronization across topologically wound periodic tori without vortex-antivortex annihilation.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | Variable-coupling IR-attractive Lorentz RG Gronwall contraction versus wrong-sign repulsive amplification and directed-Laplacian Ward shift zero mode, continuous-time Kuramoto Lyapunov descent `dV/dt = −∑ (∂V/∂θ_i)² ≤ 0` with bulk energy balance and `R_sync² = 1` restoration, exact off-axis relativistic Lorentz contraction, time dilation, spacetime area invariance `T(v) L_∥(v) = T₀ L₀`, arbitrary unit-vector 3+1D boost interval invariance, and 3D `D₄` quartic isotropy, exact finite-`j` Peter-Weyl `SU(2)` link dimension `6 ∑_{m=0}^M (m+1)² = (M+1)(M+2)(2M+3)` and geometric character-tail decay bound, and exact discrete Maxwell `div(curl F) = 0`, 1-step Bianchi and Gauss conservation for commuting difference operators, 2-DOF transverse helicity Parseval completeness in `ℝ³`, and Proca longitudinal separation | Five constructive Lean `4.35.0` public headline theorems in `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge` (`0` sorry, `0` custom axioms, `0` warnings) plus `10/10` live perturbed-computation mutants killed (`0` survivors) |
| Tier B | Coupled 2-loop gauge plus 1-loop top-Yukawa SM RG integration across `39.436` e-folds (`RK4` step-halving `1.54 × 10⁻¹³`, `< 10⁻¹¹` TS/Rust parity), live `N = 16, 24, 32` Kuramoto plus `H_iso24` drift restoration (`22.54% → 100.00%`) and `σ_τ` quadratic sweep (`R² = 0.999999`), live `L = 24` 3D FFT moving 2-body bound states (`D₄` error ratio `0.417×` of `ℤ³`, `53.6×` tighter deflection at `v = 0.70`), Peter-Weyl single and 2-plaquette convergence tables (`j_max = 0.5..8.0`) versus `Δ(27)` and `2T` freezing, and live `L = 16` 3+1D `D₄`-Maxwell dipole radiation, static Coulomb `1/r²`, radiative `1/r`, and massive Proca control (`< 10⁻¹⁰` TS/Rust parity) | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust unit tests, strict TypeScript mirror, and `5/5` fail-closed verifier gates |
| Tier C | All-order non-perturbative 4D continuum Lorentz RG fixed-point stability in interacting QFT, non-perturbative 4D continuum Yang-Mills confinement from finite-`j` quantum links, and dynamical topological vortex annihilation on multiply connected tori | Explicitly open continuum problems documented without overclaim |

## 1. Coupled 4D D4 Gauge-Yukawa Lorentz RG Fixed-Point Flow

Integrating the coupled 2-loop Standard Model gauge (`g₃, g₂, g₁`) and 1-loop top-Yukawa (`y_t`) beta functions upward from `M_Z = 91.1876 GeV` (`g₃ = 1.21720`, `g₂ = 0.65175`, `g₁ = 0.46143`, `y_t = 0.99500`) to `M_Pl = 1.22089 × 10¹⁹ GeV` yields perturbative UV couplings `g₃(M_Pl) = 0.48734`, `g₂(M_Pl) = 0.50564`, `g₁(M_Pl) = 0.61658`, `y_t(M_Pl) = 0.43472` across `t = ln(μ / M_Pl) ∈ [−39.4358, 0]`. Integrating downward with 2,000 RK4 steps matches 4,000-step halving to `1.54 × 10⁻¹³`.

The 4-species anomalous-dimension matrix `γ_LV(g₃, g₂, g₁, y_t)` acting on `(c_q, c_l, c_g, c_γ)` has directed-Laplacian form `(γ_LV c)_i = ∑_{j ≠ i} w_{i→j}(μ) (c_i − c_j)`, preserving the coordinate-rescaling Ward zero mode `γ_LV (1, 1, 1, 1)ᵀ = 0` to `3.04 × 10⁻¹⁸` at both `M_Z` and `M_Pl`. All three physical speed-difference eigenvalues are strictly positive across the full 17-decade range:

- At `M_Pl`: `λ = (0, 0.004947, 0.012209, 0.017391)`
- At `M_Z`: `λ = (0, 0.007541, 0.011015, 0.096738)`

| Sector | `γ(M_Pl)` | `γ(M_Z)` | Physical IR Ratio `|δc(M_Z) / δc(M_Pl)|` | Repulsive Control (`−γ`) Ratio |
| --- | --- | --- | --- | --- |
| Pure QED `(c_e − c_γ)` | `0.004071` | `0.003317` | `0.8652` | `1.1558` |
| Pure QCD `(c_q − c_g)` | `0.015151` | `0.094517` | `0.2732` | `3.6608` |
| Coupled SM `(c_q − c_g)` | coupled | coupled | `0.2294` | `4.0979` |
| Coupled SM `(c_l − c_γ)` | coupled | coupled | `0.7140` | `1.3608` |
| Coupled SM `(c_g − c_γ)` | coupled | coupled | `0.2885` | `6.4548` |
| Coupled SM `L₂` difference norm | coupled | coupled | `0.5667` | `2.8935` |

**Candid necessity of dual protection:** Pure logarithmic QED running (`e² / (3π²) ≈ 0.00332` at `M_Z`) suppresses a bare `O(1)` Lorentz violation by only `0.8652` across `39.436` e-folds, and even asymptotically free QCD only reaches `0.2732`. Logarithmic RG running alone cannot suppress an `O(1)` bare lattice splitting to the `10⁻¹⁵` Crab Nebula bound. Meeting the `10⁻¹⁵` bound requires both mechanisms working together: UV geometric and chromatic cancellation (`D₄` spherical 5-design, `A₄` / `H_iso24`, and CRT odometers) eliminates bare `O(1)` and `O(α)` splittings down to `|δc(M_Pl)| ≤ 1.156 × 10⁻¹⁵` (or `0` under exact Ward symmetry), while IR-attractive `γ_LV > 0` ensures every residual UV perturbation contracts monotonically (`< 1.0`) toward the Lorentz-invariant fixed point rather than amplifying (`2.8935×` in the wrong-sign repulsive control).

## 2. Self-Synchronizing Local A4 Clocks and Off-Axis Moving Bound States

### Closing the Asynchronous H_iso24 Caveat via Bulk-Drained Phase Locking

In [noncyclic-lorentz-chromatic-odometer.md](./noncyclic-lorentz-chromatic-odometer.md), the zero-deflection `H_iso24` word saturates the `W(F₄)` `5/12` speed ceiling under synchronized dock clocks (`40 √2` over `96` beats) but collapses to `22.54%` drift (`162.98°` deflection) under spatially asynchronous dock phases `φ₀(x) = (x₀ + 2 x₁) mod 24`. Coupling nearest-neighbor clocks on open `D₄`-projected patches (`N = 16, 24, 32` docks) with local Kuramoto dynamics `dθ_u / dt = K ∑_{v ~ u} sin(θ_v − θ_u)` (`K = 1.5`, `dt = 0.01`) drains phase-mismatch potential `V(θ) = (K / 2) ∑_{(u,v)} (1 − cos(θ_u − θ_v))` irreversibly into the `{3,4,3,4}` outward bulk entropy sink while conserving total energy `V(t) + E_bulk(t) = V(0)` to `≤ 1.17 × 10⁻⁷`:

| Patch (`L_x × L_y`) | `N` Docks | `R_sync(0)` | `R_sync` Coupled | `V(0) → V(T)` | Energy Balance Err | `K = 0` `H_iso24` Drift (Deflect) | `K = 1.5` `H_iso24` Drift (Deflect) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `4 × 4` open `D₄` | `16` | `7.08 × 10⁻¹⁷` | `1.000000` | `28.619 → 0.0` | `7.19 × 10⁻⁸` | `25.62%` (`136.35°`) | `100.00%` (`8.54 × 10⁻⁷°`) |
| `6 × 4` bijective Task-2 | `24` | `8.03 × 10⁻¹⁷` | `1.000000` | `44.699 → 4.13 × 10⁻¹³` | `9.39 × 10⁻⁸` | `22.54%` (`162.98°`) | `100.00%` (`8.54 × 10⁻⁷°`) |
| `8 × 4` open `D₄` | `32` | `7.71 × 10⁻¹⁷` | `1.000000` | `60.778 → 1.43 × 10⁻¹⁰` | `1.17 × 10⁻⁷` | `18.94%` (`146.68°`) | `100.00%` (`8.54 × 10⁻⁷°`) |

Adding deterministic zero-mean frequency disorder `ω_u = σ_τ cos(2π (5 u + 3) / 24)` across `σ_τ ∈ {0.0, 0.05, 0.10, 0.15, 0.25, 0.35}` at `K = 1.5` leaves a small bounded phase spread obeying `1 − R_sync ∝ (σ_τ / K)²` with linear fit `R² = 0.9999994` (`1 − R_sync = 5.39 × 10⁻⁵` at `σ_τ = 0.05` up to `2.65 × 10⁻³` at `σ_τ = 0.35`, all maintaining `100.00%` `H_iso24` drift while local phase offsets remain below the half-tick `π / 24` slip threshold).

### Off-Axis Irrational-Velocity Moving Bound States on D4 Versus Z3

On a `24³` (`16³` smoke) 3D periodic lattice (`m = 0.75`, `k_bind = 0.030`), we solve for the ground and first longitudinal excited eigenstates of a boosted 2-body relativistic bound state propagating along the irrational off-axis unit vector `n̂ = (1, √2, √3) / √6` under both the 3D `D₄`-projected Symanzik-isotropic dispersion `k̂²_{D4,Sym}(k) = k̂²_{D4} + (1/12) (k̂²_{D4})²` (`k̂²_{D4} = (1/3) S₁ + (1/6) S₂`, zero `I₄(k)` anisotropy) and the cubic `ℤ³` dispersion `k̂²_{Z3}(k) = S₁(k)`:

| `v` | Exact `1/γ` | `D₄` `L_∥` Err | `ℤ³` `L_∥` Err | `D₄` `L_⊥` Err | `ℤ³` `L_⊥` Err | `D₄` `T_int` Err | `ℤ³` `T_int` Err | `D₄` Deflect | `ℤ³` Deflect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.25` | `0.96825` | `0.020%` | `0.201%` | `0.015%` | `0.158%` | `0.012%` | `0.374%` | `0.000056°` | `0.0445°` |
| `0.50` | `0.86603` | `0.246%` | `1.118%` | `0.111%` | `0.798%` | `0.317%` | `2.091%` | `0.001415°` | `0.2237°` |
| `0.70` | `0.71414` | `2.042%` | `4.180%` | `0.530%` | `2.401%` | `3.388%` | `8.122%` | `0.012165°` | `0.6516°` |

Across all tested off-axis velocities, `D₄`-Symanzik reduces peak relative bound-state distortion to `0.417×` of cubic `ℤ³`, cuts spacetime area error `|T_int L_∥ / (T₀ L₀) − 1|` at `v = 0.70` from `3.60%` to `1.28%`, and cuts group-velocity deflection off `n̂` by `53.6×` (`0.0122°` versus `0.6516°`).

## 3. Finite-j Peter-Weyl Quantum Links and Live 3+1D Transverse Spin-1 Photons

### Strictly Finite-Dimensional Peter-Weyl SU(2) Link Scaling

Truncating `L²(SU(2)) = ⨁_j V_j ⊗ V_j^*` at `j ≤ j_max` (`M = 2 j_max`) yields a strictly finite local link Hilbert space of dimension `dim_link(j_max) = ∑_{m=0}^M (m + 1)² = (M + 1)(M + 2)(2M + 3) / 6`, verified exact from `j_max = 1/2` (`dim = 5`) through `j_max = 8` (`dim = 1,785`) with Gauss-Chebyshev character orthogonality residual `4.44 × 10⁻¹⁶`. Both the single-plaquette tridiagonal spectral partition function `Z₁(β; j_max)` and the coupled 2-plaquette closed `S²` character sum `Z₂(β; j_max) = ∑_{m=0}^{2 j_max} ((m+1) I_{m+1}(2β) / β)²` converge super-exponentially to the exact Haar benchmarks `I₁(2β) / β` and `I₁(4β) / (2β)`:

| `j_max` | `dim_link` | `|⟨P₁⟩ − P_Haar|` (`β = 3`) | `|⟨P₂⟩ − P_Haar|` (`β = 3`) | `|⟨P₁⟩ − P_Haar|` (`β = 6`) | `|⟨P₂⟩ − P_Haar|` (`β = 6`) | `C_{v,1}` (`β = 6`) |
| --- | --- | --- | --- | --- | --- | --- |
| `0.5` | `5` | `2.65 × 10⁻¹` | `8.13 × 10⁻²` | `3.78 × 10⁻¹` | `5.18 × 10⁻²` | `0.00088` |
| `1.0` | `14` | `7.57 × 10⁻²` | `4.63 × 10⁻²` | `1.71 × 10⁻¹` | `4.06 × 10⁻²` | `0.02972` |
| `1.5` | `30` | `1.44 × 10⁻²` | `2.03 × 10⁻²` | `7.21 × 10⁻²` | `2.87 × 10⁻²` | `0.23131` |
| `2.0` | `55` | `1.74 × 10⁻³` | `6.63 × 10⁻³` | `2.50 × 10⁻²` | `1.78 × 10⁻²` | `0.67810` |
| `3.0` | `140` | `7.84 × 10⁻⁶` | `2.91 × 10⁻⁴` | `1.32 × 10⁻³` | `4.36 × 10⁻³` | `1.33970` |
| `4.0` | `285` | `1.07 × 10⁻⁸` | `4.59 × 10⁻⁶` | `2.41 × 10⁻⁵` | `5.44 × 10⁻⁴` | `1.42565` |
| `6.0` | `819` | `1.11 × 10⁻¹⁵` | `1.10 × 10⁻¹⁰` | `7.00 × 10⁻¹⁰` | `1.32 × 10⁻⁶` | `1.42828` |
| `8.0` | `1,785` | `2.22 × 10⁻¹⁶` | `8.88 × 10⁻¹⁶` | `2.44 × 10⁻¹⁵` | `4.12 × 10⁻¹⁰` | `1.42828` |

Specific heat `C_v(β; j_max = 6)` varies smoothly across `β ∈ [0.5, 6.0]` (`max |Δ² C_v| = 0.0398`, zero first-order discontinuity), contrasting sharply against the `j_max = 1/2` truncation ceiling (`0.3779` error at `β = 6`), the `2T` finite-subgroup freezing residual (`0.1124` at `β = 6`), and the `Δ(27)` discontinuous freezing jump (`Δ⟨P⟩ = 0.9983` across `[1.45, 1.60]` around `β_f = 1.525` versus `0.0322` for smooth `SU(2)`).

### Live 3+1D Propagating Transverse Spin-1 Photons on D4

On a periodic `16³` (`12³` smoke) 3D lattice (`dt = 0.50`, `26` steps), the `D₄`-isotropic transverse face-averaged Maxwell leapfrog operators (`α = 1/24` across the 12 FCC links, commuting pairwise) driven by a localized zero-net-charge bipolar Gaussian dipole current satisfy every discrete gauge and radiative invariant:

- **Exact discrete Gauss and Bianchi conservation:** `max |∇_D · E − ρ| = 1.73 × 10⁻¹⁷` and `max |∇_D · B| = 7.51 × 10⁻¹⁸` across all ticks.
- **Exact transversality and two helicities:** After the bipolar dipole pulse closes (`ρ = 0`), active-mode transversality holds to `2.07 × 10⁻¹³` (global RMS longitudinal fraction `3.10 × 10⁻¹⁶`). Two orthogonal transverse polarization eigenmodes `(e₁, e₂ ⊥ κ^{D4})` have `0.0` orthogonality error and identical live propagation speed `c₁ = c₂ = 0.98559`.
- **Isotropic propagation speed (`146.3×` over cubic Yee):** At matched `|k| = π / 6`, `D₄`-Maxwell yields `c_{(1,0,0)} = 0.99140` and `c_{(1,1,1)} = 0.99145` (split `5.23 × 10⁻⁵`), whereas cubic Yee (`α = 0`) splits `0.99140` versus `0.99904` (split `7.65 × 10⁻³`).
- **Static `1/r²` Coulomb near-field and `1/r` radiative far-field:** Exact Fourier-inverted static point charge (`max |∇_D · E − ρ| = 3.86 × 10⁻¹⁷`) gives near-field slope `−2.121` (`r² |E|` = `0.0812, 0.0783, 0.0756, 0.0704` at `r = 1.5..4.5`, tracking `1 / (4π) = 0.0796`). Outgoing dipole radiation yields far-field amplitude slope **`−0.9923`** (`r · A_rad` = `0.0243, 0.0262, 0.0265, 0.0240` and integrated shell Poynting flux `0.00584, 0.00662, 0.00697, 0.00582` across `r = 2, 3, 4, 5`) with `2.54 × 10⁻¹⁴` free-field symplectic energy conservation.
- **Massive Proca negative control (`m_γ = 0.35`):** Driving the exact discrete Proca equations with the identical bipolar dipole activates a propagating longitudinal mode `|κ̂ · Ê| / |Ê| = 0.06099` (`1.97 × 10¹⁴×` above massless Maxwell's `3.10 × 10⁻¹⁶`) and slows the fundamental group velocity from `0.9855` to `0.7364` (`Δv_g = 0.2490`).

## 4. Formal Lean 4.35.0 Proofs and Fail-Closed Verification

All five constructive public headline theorems in [LorentzRGSelfSyncAndFiniteLinkGauge.lean](../code/proof/Vibe/LorentzRGSelfSyncAndFiniteLinkGauge.lean) compile cleanly with zero warnings, zero `sorry`, zero custom axioms, and zero banned tactics:

1. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_ir_attractive_lorentz_rg_contraction_and_repulsive_control`
2. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_kuramoto_phase_locking_lyapunov_descent_and_sync_restoration`
3. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance`
4. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound`
5. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank`

The fail-closed verifier [lorentz-rg-self-sync-and-finite-link-gauge.ts](../test/verify/lorentz-rg-self-sync-and-finite-link-gauge.ts) passes `5/5` gates in both full (`227.4 ms`, `141.1 MB` RSS) and `--allow-smoke` (`228.3 ms`, `123.3 MB` RSS) modes, certifying `< 10⁻¹⁰` TypeScript-to-Rust parity across all three parts and killing `10/10` live perturbed-computation negative-control mutants (`LRFL-M1..LRFL-M10`, `0` survivors).
