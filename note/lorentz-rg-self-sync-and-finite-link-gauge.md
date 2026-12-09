# Lorentz RG Flow Self-Synchronizing Clocks and Finite-Link Spin-1 Gauge

This technical dossier extends [noncyclic-lorentz-chromatic-odometer.md](./noncyclic-lorentz-chromatic-odometer.md) across three coupled investigations: (1) exact 1-loop QED, QCD, and gauge-invariant 9-species Standard Model Lorentz renormalization-group (RG) flow paired with 2-loop gauge plus 1-loop top-Yukawa running from `M_Pl = 1.22089 × 10¹⁹ GeV` to `M_Z = 91.1876 GeV`, candidly quantifying why both UV symmetry suppression and IR-attractive RG contraction are required to clear the `10⁻¹⁵` Crab Nebula bound, (2) locally coupled `ℤ₂₄` / Kuramoto phase-locking of `A₄` frame clocks with purely local site-0 tick quantization, super-threshold phase-slip sweeps, and a periodic `w = 1` topological winding control, paired with a non-circular 3D FFT moving-source Pauli-Villars lattice Helmholtz PDE and full 2-body lattice dispersion benchmark along `n̂ = (1, φ, √2) / ‖(1, φ, √2)‖` on `D₄`-Symanzik versus cubic `ℤ³`, and (3) explicit finite-dimensional Peter-Weyl Clebsch-Gordan matrix operators and an exact 2-plaquette Kogut-Susskind quantum-link Hamiltonian spectrum (`dim_link(j_max) = 5..1,785`), an unbiased variational free-energy comparison on the 6-neighbor linear-field single-link mean-field equation across `Δ(27)`, `2T`, finite-`j` `SU(2)`, and Haar `SU(2)`, and live 3+1D propagating transverse spin-1 Maxwell photons on a `D₄`-projected lattice contrasted against a massive Proca control (`m_γ = 0.35`).

Every numerical audit is produced by the zero-dependency Rust crate in [src/main.rs](../code/compute/physics/lorentz-rg-finite-link-rust/src/main.rs) (full artifact in [results-full.json](../code/compute/physics/lorentz-rg-finite-link-rust/results-full.json), `897.3 ms` full wall time, `171.2 ms` smoke wall time, `6/6` Rust unit tests passing in both debug and release modes with `#![forbid(unsafe_code)]` and `#![deny(warnings)]`), mirrored by the strict deterministic TypeScript module in [lorentz-rg-self-sync-and-finite-link-gauge.ts](../code/physics/lorentz-rg-self-sync-and-finite-link-gauge.ts), verified across `5/5` fail-closed gates with `10/10` live perturbed-computation mutants killed (`0` survivors, `589.1 ms`, `160.8 MB` RSS) in [lorentz-rg-self-sync-and-finite-link-gauge.ts](../test/verify/lorentz-rg-self-sync-and-finite-link-gauge.ts), and formalized by five constructive Lean `4.35.0` public headline theorems in [LorentzRGSelfSyncAndFiniteLinkGauge.lean](../code/proof/Vibe/LorentzRGSelfSyncAndFiniteLinkGauge.lean).

## Scope and Epistemic Boundaries

**Scope:** Exact 1-loop QED (`γ_QED = e² / (2π²)`), QCD (`γ_QCD = (2 C_F + T_F N_f) g₃² / (6π²)`), and gauge-invariant 9-species Standard Model `(c_Q, c_u, c_d, c_L, c_e, c_H, c_G, c_W, c_B)` anomalous-dimension flow integrated across `39.436` e-folds (`t ∈ [−39.4358, 0]`) with exact Ward coordinate-rescaling zero mode (`5.88 × 10⁻¹⁸`), exact `Π`-weighted detailed balance (`6.94 × 10⁻¹⁸`), strictly positive non-trivial IR-attractive eigenvalues, and a wrong-sign repulsive negative control. Exact RK4 Kuramoto phase-locking on open `D₄`-projected patches (`N = 16, 24, 32` docks) with purely local site-0 `ℤ₂₄` quantization (`0` global phase averaging) and phenomenological dissipation bookkeeping `V(t) + E_diss(t) = V(0)` (`≤ 1.17 × 10⁻⁷`), restoring the exact `22.54%` (`162.98°`) asynchronous `H_iso24` collapse to `100.00%` (`8.54 × 10⁻⁷°`, `max_neighbor_tick_diff = 0`), contrasted against a periodic `6 × 4` `w = 1` topological winding control that stays trapped (`R_sync = 7.08 × 10⁻¹⁷`, drift `19.99%`) and a frequency-disorder sweep past the `π / 24` phase-slip threshold (`σ_τ ∈ {0.0, 0.15, 0.35, 0.70, 1.10, 1.50}`, sub-threshold quadratic fit `R² = 0.9999998`, super-threshold tick slips up to `3`). Non-circular 3D `L = 24` (`L = 16` smoke) moving-source Pauli-Villars lattice Helmholtz PDE `((|K_lat|² − (v · K_lat)² + μ₁²)(|K_lat|² − (v · K_lat)² + μ₂²)) Φ(k) = μ₂² − μ₁²` (zero hardcoded `γ`) paired with exact full 2-body lattice dispersion `T_lat(q) = E_lat(p₀ + q) + E_lat(p₀ − q) − 2 E_lat(p₀)` along `n̂ = (1, φ, √2) / ‖(1, φ, √2)‖` at `v ∈ {0.0, 0.25, 0.40, 0.55}`. Explicit finite-`j` Peter-Weyl Clebsch-Gordan tridiagonal matrix operators (`dim_link = 5..1,785`), an exact 2-plaquette Kogut-Susskind quantum-link Hamiltonian matrix on the gauge-invariant basis `|j₁, j₂, j_m⟩` (`dim = 4, 11, 23, 42, 106`, interior `[P₁, P₂] ≤ 8.88 × 10⁻¹⁶`), an unbiased variational free-energy comparison on the 6-neighbor linear-field single-link mean-field equation `p = F_G(6 β p)` across `Δ(27)`, `2T`, finite-`j` `SU(2)`, and Haar `SU(2)`, and a live 3+1D `D₄`-isotropic Maxwell leapfrog QCA (`L = 16` full, `L = 12` smoke) contrasted against massive Proca (`m_γ = 0.35`).

**Does not prove:** Non-perturbative all-order interacting 4D continuum Lorentz RG convergence, full interacting 3+1D QED Bethe-Salpeter bound states with dynamical radiative photons, microscopic unitary bath dynamics from phenomenological gradient-flow dissipation bookkeeping `E_diss`, non-perturbative 4D continuum Yang-Mills confinement or mass gap from finite-`j` quantum links, or spontaneous global synchronization across topologically wound periodic tori without vortex-antivortex annihilation.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | Variable-coupling IR-attractive Lorentz RG Gronwall contraction versus wrong-sign repulsive amplification and directed-Laplacian Ward shift zero mode, continuous-time Kuramoto Lyapunov descent `dV/dt = −∑ (∂V/∂θ_i)² ≤ 0` with dissipation balance and `R_sync² = 1` restoration, exact off-axis relativistic Lorentz contraction, time dilation, spacetime area invariance, arbitrary 3+1D boost interval invariance, and explicit 18-neighbor 3D `D₄` trigonometric 4th-order Taylor isotropy versus 6-neighbor `ℤ³`, exact finite-`j` Peter-Weyl `SU(2)` link dimension `6 ∑_{m=0}^M (m+1)² = (M+1)(M+2)(2M+3)` and explicit factorial-ratio Bessel tail decay bound, and exact discrete Maxwell `div(curl F) = 0`, 1-step Bianchi and Gauss conservation, 2-DOF transverse helicity Parseval completeness, and discrete Proca leapfrog longitudinal Klein-Gordon dynamics versus static massless Gauss law | Five constructive Lean `4.35.0` public headline theorems in `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge` (`0` sorry, `0` custom axioms, `0` warnings) plus `10/10` live perturbed-computation mutants killed (`0` survivors) |
| Tier B | Exact 1-loop QED, QCD, and 9-species gauge-invariant SM RG integration across `39.436` e-folds (`RK4` step-halving `1.95 × 10⁻¹³`, `< 10⁻¹¹` TS/Rust parity), live `N = 16, 24, 32` locally quantized Kuramoto plus `H_iso24` restoration (`22.54% → 100.00%`), periodic `w = 1` winding control, super-threshold `σ_τ` phase-slip sweep (`0.0..1.50`), non-circular `L = 24` moving-source Pauli-Villars PDE and full 2-body lattice dispersion bound states (`D₄` peak relative error `0.526×` of `ℤ³`, `83.0×` tighter deflection at `v = 0.55`), explicit finite-`j` matrix operators, 2-plaquette Kogut-Susskind Hamiltonian spectrum, unbiased variational free-energy comparison on the 6-neighbor linear-field single-link mean-field equation, and live `L = 16` 3+1D `D₄`-Maxwell dipole radiation, static Coulomb `1/r²`, radiative `1/r`, and massive Proca control (`< 10⁻¹⁰` TS/Rust parity) | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust debug and release unit tests, strict TypeScript mirror, and `5/5` fail-closed verifier gates |
| Tier C | All-order non-perturbative 4D continuum Lorentz RG fixed-point stability, full interacting 3+1D QED Bethe-Salpeter bound states, microscopic unitary clock-bath coupling, non-perturbative 4D continuum Yang-Mills confinement from finite-`j` quantum links, and dynamical topological vortex annihilation on multiply connected tori | Explicitly open continuum and many-body problems documented without overclaim |

## 1. Exact 1-Loop QED QCD and 9-Species Standard Model Lorentz RG Flow

Integrating the coupled 2-loop Standard Model gauge (`g₃, g₂, g₁`) and 1-loop top-Yukawa (`y_t`) beta functions upward from `M_Z = 91.1876 GeV` (`g₃ = 1.21720`, `g₂ = 0.65175`, `g₁ = 0.46143`, `y_t = 0.99500`) to `M_Pl = 1.22089 × 10¹⁹ GeV` yields perturbative UV couplings `g₃(M_Pl) = 0.48734`, `g₂(M_Pl) = 0.50564`, `g₁(M_Pl) = 0.61658`, `y_t(M_Pl) = 0.43472` across `t = ln(μ / M_Pl) ∈ [−39.4358, 0]`. Integrating downward with 2,000 RK4 steps matches 4,000-step halving to `1.95 × 10⁻¹³`.

At exact 1-loop order (Chadha and Nielsen 1983, Kostelecky et al., Anber and Donoghue 2011), pure QED with `N_f = 1` Dirac fermion of charge `e` obeys `μ dc_f / dμ = +(e² / (3π²)) (c_f − c_γ)` and `μ dc_γ / dμ = −(N_f e² / (6π²)) (c_f − c_γ)`, yielding total difference rate `γ_QED = e² / (2π²)`. Pure QCD with `N_f = 6` Dirac quarks (`C_F = 4/3`, `T_F = 1/2`) obeys `μ dc_q / dμ = +(C_F g₃² / (3π²)) (c_q − c_g)` and `μ dc_g / dμ = −(T_F N_f g₃² / (6π²)) (c_q − c_g)`, yielding total difference rate `γ_QCD = (2 C_F + T_F N_f) g₃² / (6π²)`.

For the full gauge-invariant Standard Model we evolve the 9-species velocity vector `c = (c_Q, c_u, c_d, c_L, c_e, c_H, c_G, c_W, c_B)` under exact `SU(3)_c × SU(2)_L × U(1)_Y` representations (`N_g = 3`, `N_c = 3`, `C_F(SU(3)) = 4/3`, `C_F(SU(2)) = 3/4`, `Y_Q = 1/6`, `Y_u = 2/3`, `Y_d = −1/3`, `Y_L = −1/2`, `Y_e = −1`, `Y_H = 1/2`), with exact `N_c = 3` color multiplicity in every quark-to-gauge vacuum polarization and top Yukawa `y_t` projected with `1 / N_g = 1 / 3` flavor-universal averaging across the three quark generations strictly onto `(c_Q, c_u) ↔ c_H` with zero unphysical direct quark-lepton or quark-photon Yukawa entries. The resulting `9 × 9` directed-Laplacian matrix `γ_LV` satisfies the coordinate-rescaling Ward identity `γ_LV (1, ..., 1)ᵀ = 0` to `5.88 × 10⁻¹⁸` and exact `Π`-weighted detailed balance `Π_i w_{i→j} = Π_j w_{j→i}` to `6.94 × 10⁻¹⁸` for stationary multiplicity weights `Π = (9/2, 9/4, 9/4, 3/2, 3/4, 1/3, 8, 3, 1)`. All eight physical speed-difference eigenvalues are strictly positive across the full 17-decade range:

- At `M_Pl`: `λ = (0, 0.004551, 0.005315, 0.010857, 0.012359, 0.013971, 0.018788, 0.024599, 0.028667)`
- At `M_Z`: `λ = (0, 0.002795, 0.008760, 0.012795, 0.026016, 0.045987, 0.070221, 0.078083, 0.146219)`

| Sector | `γ(M_Pl)` | `γ(M_Z)` | Physical IR Ratio `|δc(M_Z) / δc(M_Pl)|` | Repulsive Control (`−γ`) Ratio |
| --- | --- | --- | --- | --- |
| Pure QED `(c_f − c_γ)` | `0.006107` | `0.004975` | `0.8048` | `1.2425` |
| Pure QCD `(c_q − c_g)` | `0.022727` | `0.141775` | `0.1428` | `7.0042` |
| 9-Species SM `(c_Q − c_G)` | coupled | coupled | `0.1314` | `8.0306` |
| 9-Species SM `(c_H − c_Q)` | coupled | coupled | `0.0608` | `9.3439` |
| 9-Species SM `Π`-weighted norm | coupled | coupled | `0.5072` | `6.4189` |
| 9-Species SM `L₂` difference norm | coupled | coupled | `0.6589` | `4.4883` |

**Candid necessity of dual protection:** Pure logarithmic QED running (`e² / (2π²) ≈ 0.00498` at `M_Z`) suppresses a bare `O(1)` Lorentz violation by only `0.8048` across `39.436` e-folds, and even asymptotically free QCD only reaches `0.1428`. In the 9-species SM flow, while the `Π`-weighted norm contracts strictly monotonically to `0.5072` (and strong-sector splittings contract to `0.1314` and `0.0608`), individual slow `U(1)_Y` differences such as `|c_e − c_B|` (`1.0823`) and `|c_G − c_B|` (`1.8195`) can experience transient separation as fast QCD pulls colored states before slow hypercharge relaxes. Logarithmic RG running alone cannot suppress an `O(1)` bare lattice splitting to the `10⁻¹⁵` Crab Nebula bound. Clearing the `10⁻¹⁵` bound requires both mechanisms: UV geometric and chromatic cancellation (`D₄` spherical 5-design, `A₄` / `H_iso24`, and CRT odometers) eliminates bare `O(1)` and `O(α)` splittings down to the pure-QED and norm-level bound `|δc(M_Pl)| ≤ 1.243 × 10⁻¹⁵` (or `≤ 5.50 × 10⁻¹⁶` componentwise if accounting for the `1.82×` transient `c_G − c_B` growth in the 9-species run, and `0` under exact Ward symmetry), while IR-attractive `γ_LV > 0` ensures every residual UV perturbation contracts monotonically (`0.5072` in the `Π`-norm) toward the Lorentz-invariant fixed point rather than amplifying (`6.4189×` in the wrong-sign repulsive control).

## 2. Self-Synchronizing Local A4 Clocks and Non-Circular Moving Bound States

### Locally Quantized Phase Locking Periodic Winding Control and Phase-Slip Sweep

In [noncyclic-lorentz-chromatic-odometer.md](./noncyclic-lorentz-chromatic-odometer.md), the zero-deflection `H_iso24` word saturates the `W(F₄)` `5/12` speed ceiling under synchronized dock clocks (`40 √2` over `96` beats) but collapses to `22.54%` drift (`162.98°` deflection) under spatially asynchronous dock phases `φ₀(x) = (x₀ + 2 x₁) mod 24`. Coupling nearest-neighbor clocks on open `D₄`-projected patches (`N = 16, 24, 32` docks) with local Kuramoto gradient flow `dθ_u / dt = K ∑_{v ~ u} sin(θ_v − θ_u)` (`K = 1.5`, `dt = 0.01`) relaxes the mismatch potential `V(θ) = (K / 2) ∑_{(u,v)} (1 − cos(θ_u − θ_v))` with phenomenological gradient-flow dissipation bookkeeping `V(t) + E_diss(t) = V(0)` (`≤ 1.17 × 10⁻⁷`, where `E_diss` is an ODE bookkeeping counter rather than a microscopic unitary bath). Quantizing ticks purely locally relative to reference dock `0` (with zero global phase averaging) and measuring local nearest-neighbor tick discrepancy `max_{(u,v)} |(tick_u − tick_v) mod 24|` restores exact ballistic transport on every open patch, while a `6 × 4` periodic torus initialized with unit topological winding `w = 1` remains topologically trapped (`winding 1 → 1`, `R_sync = 7.08 × 10⁻¹⁷`, `V: 36.606 → 36.000`, `max_neighbor_tick_diff = 4`, drift `19.99%`):

| Patch (`L_x × L_y`) | `N` Docks | `R_sync` Coupled | `V(0) → V(T)` | Max Neighbor Tick Diff | `K = 0` `H_iso24` Drift (Deflect) | `K = 1.5` `H_iso24` Drift (Deflect) |
| --- | --- | --- | --- | --- | --- | --- |
| `4 × 4` open `D₄` | `16` | `1.000000` | `28.619 → 0.0` | `0` | `25.62%` (`136.35°`) | `100.00%` (`8.54 × 10⁻⁷°`) |
| `6 × 4` open bijective `D₄` | `24` | `1.000000` | `44.699 → 4.13 × 10⁻¹³` | `0` | `22.54%` (`162.98°`) | `100.00%` (`8.54 × 10⁻⁷°`) |
| `8 × 4` open `D₄` | `32` | `1.000000` | `60.778 → 1.43 × 10⁻¹⁰` | `0` | `18.94%` (`146.68°`) | `100.00%` (`8.54 × 10⁻⁷°`) |
| `6 × 4` periodic `w = 1` control | `24` | `7.08 × 10⁻¹⁷` | `36.606 → 36.000` | `4` | N/A | `19.99%` (`127.99°`, trapped) |

Sweeping deterministic zero-mean frequency disorder `ω_u = σ_τ cos(2π (5 u + 3) / 24)` at `K = 1.5` across `σ_τ ∈ {0.0, 0.15, 0.35, 0.70, 1.10, 1.50}` directly crosses the `π / 24` local tick-slip threshold. In the perturbative sub-threshold regime (`σ_τ ≤ 0.35`), `1 − R_sync ∝ (σ_τ / K)²` fits with `R² = 0.9999998`, while above `σ_τ = 0.15` local neighbor tick slips nucleate and degrade ballistic `H_iso24` drift honestly:

| `σ_τ` | `R_sync` Steady | `1 − R_sync` | Max Neighbor Tick Diff | `H_iso24` Drift Ratio | `H_iso24` Max Deflection |
| --- | --- | --- | --- | --- | --- |
| `0.00` | `1.000000` | `5.55 × 10⁻¹²` | `0` | `100.00%` | `8.54 × 10⁻⁷°` |
| `0.15` | `0.999515` | `4.85 × 10⁻⁴` | `0` | `100.00%` | `8.54 × 10⁻⁷°` |
| `0.35` | `0.997352` | `2.65 × 10⁻³` | `1` | `67.41%` | `129.48°` |
| `0.70` | `0.989312` | `1.07 × 10⁻²` | `1` | `20.21%` | `151.81°` |
| `1.10` | `0.973106` | `2.69 × 10⁻²` | `2` | `23.50%` | `155.53°` |
| `1.50` | `0.948487` | `5.15 × 10⁻²` | `3` | `20.70%` | `163.22°` |

### Non-Circular Moving-Source Lattice PDE and Full 2-Body Dispersion Bound States

To eliminate circular hand-boosted potentials and quadratic Taylor Hessian proxies, we solve the un-boosted 3D moving-source Pauli-Villars lattice Helmholtz PDE `((|K_lat(k)|² − (v · K_lat(k))² + μ₁²)(|K_lat(k)|² − (v · K_lat(k))² + μ₂²)) Φ(k) = μ₂² − μ₁²` via 3D FFT on a `24³` (`16³` smoke) periodic grid (`m = 1.15`, `μ₁ = 0.40`, `μ₂ = 0.95`, `g_eff = 32.0`) along the irrational off-axis direction `n̂ = (1, φ, √2) / ‖(1, φ, √2)‖` where `φ = (1 + √5) / 2`. Zero `γ` factors enter the PDE, the interaction potential `V_eff(r) = −g_eff (1 − v²) Φ_solved(r)`, or the un-boosted spherical Gaussian initial seeds. We pair `V_eff(r)` with the exact full 2-body lattice dispersion `T_lat(q) = E_lat(p₀ + q) + E_lat(p₀ − q) − 2 E_lat(p₀)` (`min_{q ≠ 0} T_lat > 0` across the Brillouin zone) under both `D₄`-Symanzik (defined explicitly via the momentum-space Symanzik rescaling `K_{D4-Sym}(k) = √(1 + |K_{D4}(k)|² / 12) K_{D4}(k)` applied on top of the local 18-neighbor `D₄` operator `K_{D4,μ}(k) = 2 sin(k_μ / 2)(5/6 + (cos k_ν + cos k_ρ)/12)`) and cubic `ℤ³`:

| `v` | Exact `1/γ` | `D₄` PDE Field Err | `ℤ³` PDE Field Err | `D₄` `L_∥` Err | `ℤ³` `L_∥` Err | `D₄` `L_⊥` Err | `ℤ³` `L_⊥` Err | `D₄` `T_int` Err | `ℤ³` `T_int` Err | `D₄` Deflect | `ℤ³` Deflect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.25` | `0.96825` | `0.019%` | `0.015%` | `0.87%` | `0.20%` | `0.51%` | `0.27%` | `0.51%` | `0.09%` | `0.00016°` | `0.0881°` |
| `0.40` | `0.91652` | `0.025%` | `0.068%` | `1.76%` | `0.08%` | `1.03%` | `1.04%` | `1.11%` | `0.56%` | `0.00133°` | `0.2530°` |
| `0.55` | `0.83516` | `0.023%` | `0.224%` | `1.08%` | `1.52%` | `0.82%` | `3.34%` | `1.21%` | `2.34%` | `0.00701°` | `0.5816°` |

The longitudinal Lorentz contraction `L_∥ / L_⊥ = 1 / γ` emerges dynamically from the un-boosted moving-source lattice wave operator `|K_lat|² − (v · K_lat)²`, reaching `0.023%` field-profile error on `D₄` at `v = 0.55` (`9.6×` tighter than `ℤ³`'s `0.224%`). At low `v = 0.25` and `0.40`, `ℤ³` shows accidental partial cancellation between negative cubic anisotropy and finite-volume weak-binding shifts, whereas at `v = 0.55` cubic anisotropy dominates and `D₄`-Symanzik outperforms `ℤ³` on every metric simultaneously (`0.526×` peak relative error ratio across the velocity sweep, `4.1×` tighter `L_⊥`, `1.93×` tighter `T_int`, and `83.0×` tighter group-velocity deflection at `0.0070°` versus `0.5816°`). Full interacting 3+1D QED Bethe-Salpeter bound states with dynamical radiative photons remain a Tier C frontier.

## 3. Finite-j Peter-Weyl Quantum Links Mean Field and 3+1D Photons

### Explicit Finite-j Matrix Operators and 2-Plaquette Kogut-Susskind Spectrum

Truncating `L²(SU(2)) = ⨁_j V_j ⊗ V_j^*` at `j ≤ j_max` (`M = 2 j_max`) yields a strictly finite local link Hilbert space of dimension `dim_link(j_max) = ∑_{m=0}^M (m + 1)² = (M + 1)(M + 2)(2M + 3) / 6`, verified exact from `j_max = 1/2` (`dim = 5`) through `j_max = 8` (`dim = 1,785`) with Gauss-Chebyshev character orthogonality residual `4.44 × 10⁻¹⁶`. Rather than truncating a continuum Bessel expansion, both the single-plaquette (`n = 1`) and glued-boundary 2-plaquette transfer matrix (`n = 2`, `T_M(β)²`, distinct from the 1-shared-link 7-link Kogut-Susskind matrix below) truncated operators are constructed directly as explicit `(M + 1) × (M + 1)` Clebsch-Gordan tridiagonal matrices `X_M` (`(X_M)_{m, m±1} = 1`) and diagonalized inside the finite truncated Hilbert space via deterministic Jacobi eigendecomposition (`Z_n^{op}(β, M) = ⟨0 | exp(n β X_M) | 0⟩`), converging super-exponentially to the exact Haar benchmarks:

| `j_max` | `dim_link` | `|⟨P₁⟩ − P_Haar|` (`β = 3`) | `|⟨P₂⟩ − P_Haar|` (`β = 3`) | `|⟨P₁⟩ − P_Haar|` (`β = 6`) | `|⟨P₂⟩ − P_Haar|` (`β = 6`) | `C_{v,1}` (`β = 6`) |
| --- | --- | --- | --- | --- | --- | --- |
| `0.5` | `5` | `2.65 × 10⁻¹` | `3.78 × 10⁻¹` | `3.78 × 10⁻¹` | `4.38 × 10⁻¹` | `0.00088` |
| `1.0` | `14` | `7.57 × 10⁻²` | `1.71 × 10⁻¹` | `1.71 × 10⁻¹` | `2.31 × 10⁻¹` | `0.02972` |
| `1.5` | `30` | `1.44 × 10⁻²` | `7.21 × 10⁻²` | `7.21 × 10⁻²` | `1.29 × 10⁻¹` | `0.23131` |
| `2.0` | `55` | `1.74 × 10⁻³` | `2.50 × 10⁻²` | `2.50 × 10⁻²` | `7.23 × 10⁻²` | `0.67810` |
| `3.0` | `140` | `7.84 × 10⁻⁶` | `1.32 × 10⁻³` | `1.32 × 10⁻³` | `1.83 × 10⁻²` | `1.33970` |
| `4.0` | `285` | `1.07 × 10⁻⁸` | `2.41 × 10⁻⁵` | `2.41 × 10⁻⁵` | `2.65 × 10⁻³` | `1.42565` |
| `6.0` | `819` | `1.22 × 10⁻¹⁵` | `7.00 × 10⁻¹⁰` | `7.00 × 10⁻¹⁰` | `8.16 × 10⁻⁶` | `1.42828` |
| `8.0` | `1,785` | `1.11 × 10⁻¹⁶` | `2.22 × 10⁻¹⁵` | `2.22 × 10⁻¹⁵` | `2.98 × 10⁻⁹` | `1.42828` |

On two coupled `SU(2)` plaquettes sharing an internal link (7 links total), we further construct and diagonalize the actual finite-`j` Kogut-Susskind quantum-link Hamiltonian `H_KS = (g² / 2) ∑_l j_l (j_l + 1) − (1 / g²)(P₁ + P₂)` at `g² = 1.0` on the gauge-invariant spin-network basis `|j₁, j₂, j_m⟩` via exact Racah Wigner `6j` recoupling symbols:

| `j_max` | Basis `dim` | Interior `‖[P₁, P₂]‖_max` | Ground Energy `E₀` | First Gap `E₁ − E₀` | Mean Plaquette `⟨P⟩` |
| --- | --- | --- | --- | --- | --- |
| `0.5` | `4` | `0.0` | `−0.894611` | `2.394611` | `0.337313` |
| `1.0` | `11` | `0.0` | `−1.081819` | `2.187917` | `0.452550` |
| `1.5` | `23` | `5.00 × 10⁻¹⁶` | `−1.100698` | `2.111740` | `0.471032` |
| `2.0` | `42` | `8.88 × 10⁻¹⁶` | `−1.101537` | `2.104954` | `0.472220` |
| `3.0` | `106` | `8.88 × 10⁻¹⁶` | `−1.101556` | `2.104714` | `0.472255` |

### Unbiased Linear-Field Single-Link Mean-Field Comparison

Comparing `Δ(27)`, binary tetrahedral `2T`, finite-`j` Peter-Weyl `SU(2)` (`j_max = 1, 2, 3, 4`), and exact Haar `SU(2)` under the identical **6-neighbor linear-field single-link mean-field equation** `p = F_G(6 β p)` with exact variational free energy `f_G(p, β) = 3 β p² − ln Z_G(6 β p)` (`Z_G(0) = 1`, distinct from the 4D Drouffe-Zuber cubic equation `6 β u³` and full 4D lattice Monte Carlo where `Δ(27)` freezes near `β_f ≈ 1.525`) evaluates every group with the exact same unbiased global free-energy minimizer. At every `β`, fixed-point iteration runs from both `p₀ = 0.01` and `p₀ = 0.99` (plus checking `p = 0` explicitly) and selects the unique global minimum of `f_G(p, β)`. Live bisection on `f_{Δ(27)}(p_high(β), β) = 0` locates the exact equilibrium first-order crossing at **`β_c^{MF} = 1.085177`** (free-energy residual `8.88 × 10⁻¹⁶`, coexistence jump `p_high(β_c^{MF}) = 0.95374`), where the high-`p` branch crosses from metastable (`f_high(1.00) = +0.22236 > 0`, global minimum `p*(1.00) = 0.0`) to globally stable (`f_high(1.20) = −0.32326 < 0`, global minimum `p*(1.20) = 0.97959`), confirming both the unbiased first-order discontinuity of `Δ(27)` across `[1.00, 1.20]` and the weak-coupling freezing floor of `2T` versus smooth monotonic convergence of finite-`j` `SU(2)`:

| Gauge Truncation | `p*(β = 1.00)` | `p*(β = 1.20)` | `|Δp*|` on `[1.00, 1.20]` | `p*(β = 3.0)` | `p*(β = 6.0)` | `|p*(6.0) − p_Haar*(6.0)|` |
| --- | --- | --- | --- | --- | --- | --- |
| `Δ(27)` (finite `SU(3)` subgroup) | `0.00000` | `0.97959` | `0.97959` (1st-order jump) | `1.00000` | `1.00000` | frozen above `β_c^{MF} = 1.085177` |
| `2T` (finite `SU(2)` subgroup) | `0.72468` | `0.85776` | `0.13309` (smooth) | `0.99950` | `1.00000` | `0.04322` (frozen floor) |
| Finite-`j` `SU(2)` (`j_max = 1`) | `0.60709` | `0.65953` | `0.05244` (smooth) | `0.70693` | `0.70711` | `0.24967` |
| Finite-`j` `SU(2)` (`j_max = 2`) | `0.65079` | `0.73147` | `0.08069` (smooth) | `0.86231` | `0.86601` | `0.09076` |
| Finite-`j` `SU(2)` (`j_max = 3`) | `0.65103` | `0.73275` | `0.08172` (smooth) | `0.90368` | `0.92333` | `0.03345` |
| Finite-`j` `SU(2)` (`j_max = 4`) | `0.65103` | `0.73275` | `0.08172` (smooth) | `0.90958` | `0.94711` | `0.00967` |
| Exact Haar `SU(2)` | `0.65103` | `0.73275` | `0.08172` (smooth) | `0.90991` | `0.95678` | `0.0` (exact) |

Specific heat `C_v(β, j_max = 6)` also varies smoothly across `β ∈ [0.5, 6.0]` (`max |Δ² C_v| = 0.0398`, zero first-order discontinuity), while finite-`j` `SU(2)` at `j_max = 4` already beats `2T`'s weak-coupling mean-field error at `β = 6` by `4.47×` (`0.00967` versus `0.04322`) and improves systematically with `j_max`.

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
3. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance` (proves 4th-order `HasDerivAt` Maclaurin isotropy directly on the explicit 18-neighbor 3D `D₄` trigonometric symbol contrasted against 6-neighbor `ℤ³`)
4. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound` (proves the explicit factorial-ratio Bessel tail decay bound `β^(M+1+k) / (M+1+k)! ≤ (β / (M+1))^k · β^(M+1) / (M+1)!` and its geometric tail envelope directly from factorials)
5. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank` (proves the exact source-free discrete Proca leapfrog longitudinal Klein-Gordon identity `D_{n+1} − 2 D_n + D_{n−1} = dt² (Δ D_n − m² D_n)` versus static massless Gauss conservation `= 0`)

The fail-closed verifier [lorentz-rg-self-sync-and-finite-link-gauge.ts](../test/verify/lorentz-rg-self-sync-and-finite-link-gauge.ts) passes `5/5` gates in both full (`589.1 ms`, `160.8 MB` RSS) and `--allow-smoke` (`593.3 ms`, `152.9 MB` RSS) modes, certifying `< 10⁻¹⁰` TypeScript-to-Rust parity across all three parts and killing `10/10` live perturbed-computation negative-control mutants (`LRFL-M1..LRFL-M10`, `0` survivors).
