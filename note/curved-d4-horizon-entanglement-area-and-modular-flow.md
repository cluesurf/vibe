# Curved `D₄` Horizon Entanglement Area Law and Discrete Modular Flow

## Executive Summary

Three structural questions test how discrete root-lattice geometry on `D₃` and `D₄` paired with the non-amenable `{3, 4, 3, 4}` hyperbolic bath behaves across black-hole horizon thermodynamics. First, how exact Gaussian bosonic and fermionic entanglement area-law coefficients `α_EE = S_EE / Area(∂A)` on flat and curved Schwarzschild-like or Rindler-warped `D₃` and `D₄` cuts compare against the exact 1-loop Sakharov induced Newton constant `1 / (4 G_{N, ind})` computed on the same lattices, including directional isotropy and the Kabat spin-1 contact term. Second, how closely the exact microscopic modular Hamiltonian `K_A` reconstructed on `D₄`-projected half-space Rindler wedges tracks the continuum Bisognano-Wichmann boost generator `2π ∫ x₁ T₀₀(x) d^d x`, how much non-locality persists on a discrete lattice, and whether the exact quantum first law `δ S_EE = δ ⟨K_A⟩` and Klein relative entropy positivity `S(ρ_A ‖ σ_A) ≥ 0` hold across curved perturbations. Third, whether a finite discrete horizon coupled to the `{3, 4, 3, 4}` hyperbolic bath under exact local unitary evolution reproduces unitary Page turnover, Hayden-Preskill information mirroring, and explicit Petz channel recovery while avoiding the Poincare revivals of small reflective boxes.

Every numerical result in this note is computed deterministically (zero pseudorandom generators) by `code/physics/curved-d4-horizon-entanglement-area-and-modular-flow-lab.ts` and verified fail-closed by `test/experiment/curved-d4-horizon-entanglement-area-and-modular-flow-lab.ts` (`0` assertion failures, `~8.7 s` runtime).

The verified findings establish sharp boundaries without overclaiming:

1. **Bare lattice UV ratios `R_BH^(bare) = 4 G_{N, ind} S_EE / Area` do NOT equal `1`, whereas regulator-independent Pauli-Villars differences converge cleanly toward `R_BH^(PV) -> 1` while `D₄` suppresses directional scalar area-law anisotropy by `7.26×` over `ℤ⁴`.** On unit-covolume lattices (`det(Λ) = 1`), `D₄` cancels the entire `O(k⁴)` quartic dispersion harmonic to machine precision (`4.71e-16` versus `0.839` on `ℤ⁴`, `0.659` on `ℤ³`, and `0.166` on `D₃`) and satisfies exact `W(F₄)` Hadamard symmetry between `[1, 0, 0, 0]` and `[1, 1, 1, 1]` cuts (`1.75e-15` scalar, `6.25e-16` Dirac). Comparing the exact real-space bond-cut `S_EE / Area` directly against the bare Brillouin-zone propagator sum `(π / 3) I_Λ` gives `R_BH^(bare) = 0.070..0.123` for 3D scalars, `0.033..0.085` for 4D scalars, `0.434..0.737` for 3D chiral twisted-mass Dirac fermions, and `0.266..0.643` for 4D Dirac fermions. This discrepancy is genuine and expected because a sharp real-space lattice cut and a sharp Brillouin-zone propagator sum correspond to different non-universal UV cutoffs (`ε_EE ≠ ε_Sakharov`). Taking the universal second-order Pauli-Villars combination `c = [1, -2, 1]` at `m_r² = [1, 2, 3] m₀²` eliminates the bare cutoff mismatch: on `D₃ [1, 0, 0]`, `R_BH^(PV)` climbs monotonically from `0.6048` (`m₀ = 0.50`) to `0.7868` (`0.30`) to `0.8956` (`0.18`, matching the exact continuum target `(m₀² / (48π))(3 ln 3 - 4 ln 2)` to `0.9647`), and Dirac fermions rise from `0.7767` to `0.8592` to `0.9017` (`0.9115` against continuum). On 4D `D₄`, Pauli-Villars scalar directional anisotropy across `[1, 0, 0, 0]`, `[1, 1, 0, 0]`, `[1, 1, 1, 0]`, and `[1, 1, 1, 1]` drops to `1.774%` versus `12.877%` on `ℤ⁴` (`7.26×` suppression, alongside `3.54×` bare UV suppression from `36.20%` down to `10.24%`). For spin-1 Maxwell fields, Kabat (1995) accounting separates physical bulk entanglement (`+2` real-scalar units) from induced gravity (`-4` scalar units, `R_BH = -0.50`), requiring the negative horizon contact term `-6` scalar units to restore `R_BH = 1`.
2. **Microscopic modular Hamiltonians on `D₄`-projected half-space Rindler wedges match the `2π x₁` Bisognano-Wichmann ramp (`R² = 0.995` to `0.998`) while retaining `2.35%` to `4.11%` discrete lattice non-locality, and obey the exact quantum first law to `O(ε²)` (`≤ 1.55e-11` at `ε = 1e-6`).** Reconstructing the exact bosonic modular matrices `(A_modular, B_modular)` and fermionic modular matrix `h = log((I - C_A) / C_A)` on flat and curved Rindler-lapse (`N(x₁) = √(1 + (κ x₁)²)`) half-space wedges yields near-horizon ratios `0.985` to `0.999`, wedge-interior mean slope ratios `0.918` to `0.944` (`R² = 0.9951` to `0.9979`), and smooth open-boundary infrared roll-off (`0.762` to `0.887`). Beyond-nearest-neighbor couplings carry an honest, nonzero Frobenius weight of `3.98%` to `4.11%` (bosons) and `2.35%` to `2.54%` (Dirac fermions). Under local horizon perturbations `ε`, the quantum first law `|δ⟨K_A⟩ - δ S_EE|` equals `1.55e-11` (curved bosonic wedge) and `3.12e-12` (Dirac wedge) at `ε = 1e-6`, scaling cleanly as `O(ε²)` with strictly positive Klein relative entropy `S(ρ_A ‖ σ_A) = Δ⟨K_A⟩ - Δ S_EE > 0` across all finite amplitudes up to `ε = 0.35`.
3. **Exact local unitary scrambling (`‖U† U - I‖ ≤ 5.55e-15`) coupled to the non-amenable `{3, 4, 3, 4}` hyperbolic bath reproduces exact Page turnover, Hayden-Preskill mirroring with Petz recovery `F_Petz = 0.9963` to `0.9988`, and `100%` revival-free depletion over operational timescales.** On an 8-qubit black hole (`d_BH = 256`), `S(R(t))` rises along the exact Page curve to `2.2386 nats` (`S_Page = 2.2749 nats`, versus monotonic Hawking growth `2.7726 -> 5.5452 nats`) and returns to `0.0000 nats` with exact Schmidt symmetry `|S(R) - S(B)| = 0.0e+0`. A 6-qutrit cross-check (`d_BH = 729`) matches Page to `0.07%` (`2.7947` vs `2.7966 nats`). In the 14-qubit old-black-hole mirror (`6` early Bell pairs + `1` diary + `1` memory), emitting `k_late = 4` late qubits jumps `I(M : R)` from `0.0000` to `1.9892 bits` and raises exact Kraus-verified Petz fidelity (`CPTP error 2.2e-15`) to `F_Petz = 0.996255` (`minPureF = 0.997309`, reaching `0.998814` at `k_late = 5`). In unitary bath propagation (`t ∈ [2.5, 20.0]`), the `{3, 4, 3, 4}` Steinberg radial bath (`R = 48` shells, `> 10^60` vertices) holds late-time horizon revival below `0.00570` (`100.0%` steady depletion), whereas a reflective 1D ring (`L = 12`) rebounds to `0.60159` and a periodic 4D `D₄` box (`128` sites) rebounds to `0.99702`.

---

## Part 1: Gaussian Entanglement Area Law and Sakharov `1 / (4 G_{N, ind})` Matching

### 1A. Unit-Covolume Dispersions and Bare Sakharov Propagator Integrals

All four lattices (`ℤ³`, `D₃`, `ℤ⁴`, `D₄`) are scaled to unit covolume `det(Λ) = 1` with continuum-normalized discrete Laplacians `lim_{k -> 0} k̂²_Λ(k) / |k|² = 1` and chiral twisted-mass Wilson-Dirac dispersions `E_Λ(k)² = |P_Λ(k)|² + ((1/2) k̂²_Λ(k))² + m²` (`4 × 4` Clifford algebra in `3D`, `8 × 8` doubled chiral algebra divided by `2` in `4D`, removing all Brillouin-zone doublers and `O(m a)` Wilson cross-terms). In continuous Euclidean time with spatial lattice `Λ`, the bare 1-loop Sakharov propagator trace is

```text
I_Lambda(m) = integral_{BZ(Lambda)} (d^d k / (2 pi)^d) * 1 / (2 * E_Lambda(k))
1 / (4 G_{N, ind}^(scalar)) = (pi / 3) * I_Lambda^(scalar)(m)
1 / (4 G_{N, ind}^(Dirac))  = (2 pi / 3) * I_Lambda^(Dirac)(m)
```

| Lattice | `d` | Coordination `z` | Nearest-Neighbor `a` | Quartic Anisotropy | Scalar `I_Λ(0.25)` | Scalar `1 / (4 G_ind)` | Dirac `I_Λ(0.25)` | Dirac `1 / (4 G_ind)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ℤ³` | `3` | `6` | `1.0000` | `6.59e-1` | `0.22480` | `0.23541` | `0.17813` | `0.37307` |
| `D₃` | `3` | `12` | `1.1225` | `1.66e-1` | `0.24278` | `0.25424` | `0.21122` | `0.44238` |
| `ℤ⁴` | `4` | `8` | `1.0000` | `8.39e-1` | `0.18802` | `0.19689` | `0.13203` | `0.27652` |
| `D₄` | `4` | `24` | `1.1892` | `4.71e-16` | `0.21498` | `0.22513` | `0.17628` | `0.36919` |

### 1B. Flat Horizon Cuts: Bare UV Discrepancy Versus Regulator-Independent Pauli-Villars Ratio `R_BH`

For each rational crystal normal `n̂`, exact transverse Bloch decomposition reduces the infinite `d`-dimensional lattice to 1D chains parameterized by `k_∥ ∈ BZ_{d-1}(n̂)` with interplanar spacing `d_⊥(n̂)` and planar site density `d_⊥(n̂)`. Using uniform periodic midpoint quadrature along `k_⊥` (guaranteeing exact Bochner positivity: spectral violations `≤ 1.6e-14`) and sinh-stretched Gauss-Legendre quadrature on `BZ_{d-1}(n̂)`, we compute both the bare area coefficient `α_EE(n̂)` at `m = 0.25` and the universal Pauli-Villars combination `Δ_PV f = f(m₀) - 2 f(√2 m₀) + f(√3 m₀)` whose continuum limit satisfies `R_BH = 1` identically:

```text
Delta_PV [1 / (4 G_ind^(scalar))] = (m_0^2 / (48 pi)) * (3 ln 3 - 4 ln 2)        (D = 3 + 1)
Delta_PV [1 / (4 G_ind^(scalar))] = (m_0^3 / (72 pi)) * (1 - 2^(5/2) + 3^(3/2))  (D = 4 + 1)
```

| Lattice | Field | Normal `n̂` | `d_⊥` | Bare `α_EE` | Bare `R_BH` | `m₀` | `Δ_PV α_EE` | `Δ_PV (1/4G)_lat` | `R_BH^(PV)` | `Δ_PV α_EE / Cont` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ℤ³` | Scalar | `[1,0,0]` | `1.0000` | `0.02255` | `0.0958` | `0.25` | `2.0125e-4` | `2.3435e-4` | `0.8588` | `0.9280` |
| `ℤ³` | Scalar | `[1,1,0]` | `0.7071` | `0.02625` | `0.1115` | `0.25` | `2.0648e-4` | `2.3435e-4` | `0.8811` | `0.9521` |
| `ℤ³` | Scalar | `[1,1,1]` | `0.5774` | `0.02889` | `0.1227` | `0.25` | `2.0918e-4` | `2.3435e-4` | `0.8926` | `0.9646` |
| `ℤ³` | Dirac | `[1,0,0]` | `1.0000` | `0.21701` | `0.5817` | `0.25` | `3.7491e-4` | `4.1472e-4` | `0.9040` | `0.8644` |
| `ℤ³` | Dirac | `[1,1,0]` | `0.7071` | `0.25280` | `0.6776` | `0.25` | `3.6321e-4` | `4.1472e-4` | `0.8758` | `0.8374` |
| `ℤ³` | Dirac | `[1,1,1]` | `0.5774` | `0.27500` | `0.7371` | `0.25` | `3.5956e-4` | `4.1472e-4` | `0.8670` | `0.8290` |
| `D₃` | Scalar | `[1,0,0]` | `0.7937` | `0.01887` | `0.0742` | `0.25` | `2.0347e-4` | `2.4422e-4` | `0.8331` | `0.9382` |
| `D₃` | Scalar | `[1,1,0]` | `0.5612` | `0.01994` | `0.0784` | `0.25` | `2.0616e-4` | `2.4422e-4` | `0.8442` | `0.9506` |
| `D₃` | Scalar | `[1,1,1]` | `0.9165` | `0.01791` | `0.0705` | `0.25` | `2.0184e-4` | `2.4422e-4` | `0.8265` | `0.9307` |
| `D₃` | Dirac | `[1,0,0]` | `0.7937` | `0.20604` | `0.4658` | `0.25` | `3.8791e-4` | `4.4125e-4` | `0.8791` | `0.8943` |
| `D₃` | Dirac | `[1,1,0]` | `0.5612` | `0.22021` | `0.4978` | `0.25` | `3.7965e-4` | `4.4125e-4` | `0.8604` | `0.8753` |
| `D₃` | Dirac | `[1,1,1]` | `0.9165` | `0.19181` | `0.4336` | `0.25` | `3.9364e-4` | `4.4125e-4` | `0.8921` | `0.9076` |
| `ℤ⁴` | Scalar | `[1,0,0,0]` | `1.0000` | `0.01158` | `0.0588` | `0.25` | `2.7774e-5` | `4.1231e-5` | `0.6736` | `0.7455` |
| `ℤ⁴` | Scalar | `[1,1,0,0]` | `0.7071` | `0.01387` | `0.0705` | `0.25` | `2.9324e-5` | `4.1231e-5` | `0.7112` | `0.7871` |
| `ℤ⁴` | Scalar | `[1,1,1,0]` | `0.5774` | `0.01558` | `0.0791` | `0.25` | `3.0457e-5` | `4.1231e-5` | `0.7387` | `0.8176` |
| `ℤ⁴` | Scalar | `[1,1,1,1]` | `0.5000` | `0.01681` | `0.0854` | `0.25` | `3.1610e-5` | `4.1231e-5` | `0.7667` | `0.8485` |
| `ℤ⁴` | Dirac | `[1,0,0,0]` | `1.0000` | `0.12592` | `0.4554` | `0.35` | `9.6983e-5` | `1.3866e-4` | `0.6994` | `0.4744` |
| `ℤ⁴` | Dirac | `[1,1,0,0]` | `0.7071` | `0.15022` | `0.5432` | `0.35` | `9.1881e-5` | `1.3866e-4` | `0.6626` | `0.4494` |
| `ℤ⁴` | Dirac | `[1,1,1,0]` | `0.5774` | `0.16569` | `0.5992` | `0.35` | `9.7494e-5` | `1.3866e-4` | `0.7031` | `0.4769` |
| `ℤ⁴` | Dirac | `[1,1,1,1]` | `0.5000` | `0.17790` | `0.6434` | `0.35` | `1.1908e-4` | `1.3866e-4` | `0.8587` | `0.5824` |
| `D₄` | Scalar | `[1,0,0,0]` | `0.8409` | `0.00734` | `0.0326` | `0.25` | `2.8989e-5` | `5.3824e-5` | `0.5386` | `0.7781` |
| `D₄` | Scalar | `[1,1,0,0]` | `0.5946` | `0.00810` | `0.0360` | `0.25` | `2.8970e-5` | `5.3824e-5` | `0.5382` | `0.7777` |
| `D₄` | Scalar | `[1,1,1,0]` | `0.4855` | `0.00813` | `0.0361` | `0.25` | `2.9487e-5` | `5.3824e-5` | `0.5478` | `0.7915` |
| `D₄` | Scalar | `[1,1,1,1]` | `0.8409` | `0.00734` | `0.0326` | `0.25` | `2.8989e-5` | `5.3824e-5` | `0.5386` | `0.7781` |
| `D₄` | Dirac | `[1,0,0,0]` | `0.8409` | `0.09802` | `0.2655` | `0.35` | `1.5455e-4` | `2.0106e-4` | `0.7686` | `0.7559` |
| `D₄` | Dirac | `[1,1,0,0]` | `0.5946` | `0.10951` | `0.2966` | `0.35` | `1.2613e-4` | `2.0106e-4` | `0.6273` | `0.6170` |
| `D₄` | Dirac | `[1,1,1,0]` | `0.4855` | `0.11074` | `0.3000` | `0.35` | `1.3139e-4` | `2.0106e-4` | `0.6535` | `0.6426` |
| `D₄` | Dirac | `[1,1,1,1]` | `0.8409` | `0.09802` | `0.2655` | `0.35` | `1.5455e-4` | `2.0106e-4` | `0.7686` | `0.7559` |

Two physical effects are visible directly in the table. First, the bare UV ratio `R_BH^(bare)` is strongly regulator-dependent (`0.033` to `0.123` for scalars, `0.266` to `0.737` for Dirac fermions) because sharp real-space bond cuts suppress short-wavelength entanglement as `1 / M⁴` per transverse mode while the Brillouin-zone propagator sum decays only as `1 / M`. Second, in `D = 4 + 1` dimensions (`d = 4`), `Δ_PV` scales as `m₀³` with `O(m₀² a²)` UV discretization corrections that remain `20%` to `45%` at `m₀ = 0.25..0.35` (`a_{D₄}² = √2`). Lowering `m₀` on 3D `D₃ [1, 0, 0]` demonstrates clean convergence toward `R_BH = 1`:

| Mass Scale `m₀` (`D₃ [1, 0, 0]`) | Scalar `R_BH^(PV)` (vs Lattice `1/4G`) | Scalar `Δ_PV α_EE / Continuum` | Dirac `R_BH^(PV)` (vs Lattice `1/4G`) | Dirac `Δ_PV α_EE / Continuum` |
| --- | --- | --- | --- | --- |
| `0.50` | `0.6048` | `0.7893` | `0.7767` | `0.8079` |
| `0.30` | `0.7868` | `0.9149` | `0.8592` | `0.8779` |
| `0.18` | `0.8956` | `0.9647` | `0.9017` | `0.9115` |

Across orientations, `D₄` suppresses directional area-law distortion relative to `ℤ⁴` in both bare and Pauli-Villars channels, while confirming exact `W(F₄)` Hadamard equivalence between `[1, 0, 0, 0]` and `[1, 1, 1, 1]`:

| Dimension & Field | Lattice Pair | Bare Anisotropy (Cubic vs Root) | Pauli-Villars Anisotropy (Cubic vs Root) | PV Suppression | `D₄` Hadamard Diff |
| --- | --- | --- | --- | --- | --- |
| `3D` Real Scalar | `D₃` vs `ℤ³` | `24.48%` vs `10.71%` | `3.857%` vs `2.121%` | `1.82×` | n/a |
| `3D` Dirac Fermion | `D₃` vs `ℤ³` | `23.36%` vs `13.79%` | `4.196%` vs `3.614%` | `1.16×` | n/a |
| `4D` Real Scalar | `D₄` vs `ℤ⁴` | `36.20%` vs `10.24%` | `12.877%` vs `1.774%` | `7.26×` | `1.75e-15` |
| `4D` Dirac Fermion | `D₄` vs `ℤ⁴` | `33.55%` vs `12.23%` | `26.833%` vs `20.057%` | `1.34×` | `6.25e-16` |

For `3 + 1D` continuum fields regulated with a common proper-time heat-kernel cutoff `s ≥ ε²`, Kabat (1995) and Solodukhin bookkeeping explains why spin-0 and spin-1/2 fields satisfy `R_BH = 1` directly while spin-1 gauge fields require a negative horizon contact term:

| Spin Sector (`3 + 1D`) | Physical Bulk `S_EE / S₀` | Kabat Contact `S_contact / S₀` | Total Conical `S_tot / S₀` | Induced `(1 / 4 G_ind) / S₀` | Continuum `R_BH` |
| --- | --- | --- | --- | --- | --- |
| Minimally coupled real scalar | `+1.0` | `0.0` | `+1.0` | `+1.0` | `+1.00` |
| 4-component Dirac fermion | `+2.0` | `0.0` | `+2.0` | `+2.0` | `+1.00` |
| Spin-1 Maxwell (physical bulk only) | `+2.0` | `0.0` | `+2.0` | `-4.0` | `-0.50` |
| Spin-1 Maxwell (with Kabat contact) | `+2.0` | `-6.0` | `-4.0` | `-4.0` | `+1.00` |

### 1C. Finite-Patch Flat Versus Curved Schwarzschild/Rindler Horizon Cuts

On finite patches of `ℤ³`, `D₃`, `ℤ⁴`, and `D₄` (`m = 0.35`), we build the exact covariant scalar Hamiltonian with regularized radial lapse `N(r) = √(1 - r_h / √(r² + r_c²))` (`r_h = 0.72`, `r_c = 0.92`) and spatial conformal factor `Ω(r) = 1 + r_h / (4 √(r² + r_c²))`, using ultra-local canonical rescaling `φ̃_i = (Ω_i^{d/2} / √N_i) φ_i` so entanglement entropy is strictly invariant. Across four increasing spherical radii and an origin-centered Voronoi polytope (cube, rhombic dodecahedron, hypercube, and 24-cell), Heisenberg uncertainty holds with `0` violation (`< 1e-11`), spherical cuts obey clean boundary scaling, and horizon lapse redshifting (`mean N ≈ 0.78..0.80`) shifts `S_EE` modestly (`-1.34%` to `+0.09%`) because fixed-coordinate lattice cuts preserve the discrete boundary edge count while redshifting modifies local correlation length:

| Lattice | Background | Spherical Area `R²` | Boundary-Edge `R²` | Fitted Area Slope | Mean `S_EE / Edge` | Shift vs Flat | Voronoi Sites / Edges | Voronoi `S_EE` (`S / Area`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ℤ³` | Flat | `0.9962` | `0.9915` | `0.04248` | `0.02370` | `0.00%` | `27 / 54` | `1.4668` (`0.05544`) |
| `ℤ³` | Curved lapse | `0.9961` | `0.9914` | `0.04246` | `0.02328` | `-1.13%` | `27 / 54` | `1.4488` (`0.05475`) |
| `D₃` | Flat | `0.9940` | `0.9919` | `0.03585` | `0.00826` | `0.00%` | `19 / 108` | `0.8608` (`0.03865`) |
| `D₃` | Curved lapse | `0.9939` | `0.9918` | `0.03578` | `0.00810` | `-1.34%` | `19 / 108` | `0.8448` (`0.03794`) |
| `ℤ⁴` | Flat | `0.9436` | `0.9339` | `0.02935` | `0.01769` | `0.00%` | `81 / 56` | `1.7604` (`0.02376`) |
| `ℤ⁴` | Curved lapse | `0.9424` | `0.9352` | `0.02936` | `0.01764` | `+0.09%` | `81 / 56` | `1.7549` (`0.02369`) |
| `D₄` | Flat | `0.9157` | `0.9899` | `0.01359` | `0.00322` | `0.00%` | `49 / 480` | `1.7110` (`0.03078`) |
| `D₄` | Curved lapse | `0.9133` | `0.9908` | `0.01340` | `0.00317` | `-1.16%` | `49 / 480` | `1.6841` (`0.03030`) |

---

## Part 2: Discrete Bisognano-Wichmann Modular Flow and Exact First Law

### 2A. Microscopic Modular Hamiltonian `K_A` Versus `2π ∫ x₁ T₀₀(x) d^d x`

On true half-space `D₄`-projected and `D₃`-horosphere Rindler wedges `A = {x₁ > 0}` (kept strictly within machine-exact spectral margins without eigenvalue clamping), we reconstruct the exact bosonic modular Hamiltonian `K_A = (1/2)(pᵀ A_modular p + φᵀ B_modular φ)` and exact fermionic modular matrix `h = log((I - C_A) / C_A)`. Near the horizon (`x₁ ~ a₀ / 2`), local slopes closely match `2π x₁` (`0.985` to `0.999`), the wedge interior maintains linear growth (`R² = 0.9951` to `0.9979`), and the open outer edge exhibits expected finite-size infrared roll-off (`0.762` to `0.887`). Discrete lattice non-locality beyond nearest neighbors remains honestly nonzero (`2.35%` to `4.11%` Frobenius weight):

| Wedge | Field | Background | `S_EE` | Min Margin | Near-Horizon Ratio | Interior Mean Ratio (`R²`) | IR Edge Ratio | Non-Local Frob | Full BW Error |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `boson_d4_flat_rindler` | Scalar | Flat | `0.4839` | `4.00e-15` | `0.9993` | `0.9444` (`0.9960`) | `0.7784` | `3.98%` | `20.01%` |
| `boson_d4_curved_rindler` | Scalar | Curved lapse | `0.4816` | `2.78e-15` | `0.9987` | `0.9358` (`0.9951`) | `0.7623` | `4.11%` | `21.94%` |
| `dirac_d4_flat_rindler` | Dirac | Flat | `0.9049` | `5.72e-12` | `0.9880` | `0.9405` (`0.9962`) | `0.8865` | `2.54%` | `9.32%` |
| `dirac_d3_curved_rindler` | Dirac | Curved lapse | `0.8919` | `3.42e-12` | `0.9847` | `0.9182` (`0.9979`) | `0.8521` | `2.35%` | `12.60%` |

### 2B. Exact Quantum First Law and Klein Relative Entropy Positivity

Applying localized horizon perturbations `ε` inside `A` verifies both the exact quantum first law `δ S_EE = δ⟨K_A⟩ + O(ε²)` (`|δ⟨K_A⟩ - δ S_EE| ≤ 1.55e-11` at `ε = 1e-6`) and strict positivity of Klein relative entropy `S(ρ_A(ε) ‖ ρ_A(0)) = Δ⟨K_A⟩ - Δ S_EE ≥ 0` across finite amplitudes, directly certifying the discrete thermodynamic inequality underlying Jacobson's `δ Q = T δ S`:

| Wedge | Amplitude `ε` | `Δ S_EE` | `Δ⟨K_A⟩` | First-Law Residual | Klein `S(ρ_A ‖ σ_A)` | `S(ρ_A ‖ σ_A) / ε²` |
| --- | --- | --- | --- | --- | --- | --- |
| `boson_d4_curved_rindler` | `1e-6` | `-2.1479e-6` | `-2.1479e-6` | `1.55e-11` | `+1.5525e-11` | `15.5248` |
| `boson_d4_curved_rindler` | `1e-4` | `-2.1464e-4` | `-2.1448e-4` | `1.55e-7` | `+1.5490e-7` | `15.4901` |
| `boson_d4_curved_rindler` | `2e-2` | `-3.7751e-2` | `-3.2818e-2` | `4.93e-3` | `+4.9328e-3` | `12.3321` |
| `boson_d4_curved_rindler` | `1e-1` | `-1.3041e-1` | `-6.4989e-2` | `6.54e-2` | `+6.5416e-2` | `6.5416` |
| `boson_d4_curved_rindler` | `3.5e-1` | `-2.4534e-1` | `+5.0082e-2` | `2.95e-1` | `+2.9542e-1` | `2.4116` |
| `dirac_d4_flat_rindler` | `1e-6` | `-5.6312e-7` | `-5.6312e-7` | `3.12e-12` | `+3.1248e-12` | `3.1248` |
| `dirac_d4_flat_rindler` | `1e-4` | `-5.6312e-5` | `-5.6281e-5` | `3.12e-8` | `+3.1205e-8` | `3.1205` |
| `dirac_d4_flat_rindler` | `2e-2` | `-1.1256e-2` | `-1.0023e-2` | `1.23e-3` | `+1.2330e-3` | `3.0826` |
| `dirac_d4_flat_rindler` | `1e-1` | `-5.5962e-2` | `-2.6642e-2` | `2.93e-2` | `+2.9320e-2` | `2.9320` |
| `dirac_d4_flat_rindler` | `3.5e-1` | `-1.8744e-1` | `+1.1789e-1` | `3.05e-1` | `+3.0534e-1` | `2.4925` |

---

## Part 3: Unitary Page Turnover and Petz Recovery on the `{3, 4, 3, 4}` Bath

### 3A. Exact Unitary Page Evaporation on 8-Qubit and 6-Qutrit Horizons

Deterministic local `SU(4)` Cartan brick-wall circuits (`‖U† U - I‖ ≤ 5.55e-15`, zero PRNG) and local `SU(9)` two-qutrit circuits evolve finite pure black-hole horizons step by step as quanta escape irreversibly into the bath:

| Step `t` | 8-Qubit `S(R)` (nats) | 8-Qubit `S_Page` (nats) | 8-Qubit Hawking (nats) | 6-Qutrit `S(R)` (nats) | 6-Qutrit `S_Page` (nats) | 6-Qutrit Hawking (nats) |
| --- | --- | --- | --- | --- | --- | --- |
| `0` | `0.0000` | `0.0000` | `0.0000` | `0.0000` | `0.0000` | `0.0000` |
| `1` | `0.6751` | `0.6873` | `0.6931` | `1.0927` | `1.0931` | `1.0986` |
| `2` | `1.3552` | `1.3570` | `1.3863` | `2.1423` | `2.1424` | `2.1972` |
| `3` | `1.9340` | `1.9565` | `2.0794` | `2.7947` | `2.7966` | `3.2958` |
| `4` | `2.2386` | `2.2749` | `2.7726` | `2.1412` | `2.1424` | `4.3944` |
| `5` | `1.9701` | `1.9565` | `3.4657` | `1.0926` | `1.0931` | `5.4931` |
| `6` | `1.3609` | `1.3570` | `4.1589` | `0.0000` | `0.0000` | `6.5917` |
| `7` | `0.6875` | `0.6873` | `4.8520` | n/a | n/a | n/a |
| `8` | `0.0000` | `0.0000` | `5.5452` | n/a | n/a | n/a |

Pure-state Schmidt symmetry `|S(R(t)) - S(B(t))| = 0.0e+0` holds at every step.

### 3B. Hayden-Preskill Mirroring and Explicit Kraus-Verified Petz Recovery

In the 14-qubit old-black-hole mirror (`6` early Bell pairs + `1` diary + `1` external memory `M`), a deterministic `128 × 128` local scrambler mixes the 7-qubit black hole before emitting `k_late` qubits into `R = E ∪ L_k`. Constructing the exact Petz composite Kraus operators `E_{β, α} = √(d_D) W_β Σ W_α†` directly from the reduced `(M, B_rem)` Gram matrix confirms CPTP completeness to `≤ 4.1e-14` and fidelity surging past `0.99` after just `4` late qubits:

| `k_late` | `|R|` / `|B|` | `S(R)` (bits) | `S(M R)` (bits) | `I(M : R)` (bits) | Petz `F_e` | Min Pure Probe `F` | CPTP Error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | `6 / 7` | `6.0000` | `7.0000` | `0.0000` | `0.250000` | `0.500000` | `0.0e+0` |
| `1` | `7 / 6` | `6.3810` | `6.0000` | `1.3810` | `0.756547` | `0.835435` | `4.1e-14` |
| `2` | `8 / 5` | `5.8475` | `5.0000` | `1.8475` | `0.946210` | `0.962795` | `1.5e-14` |
| `3` | `9 / 4` | `4.9574` | `4.0000` | `1.9574` | `0.985183` | `0.989761` | `4.4e-15` |
| `4` | `10 / 3` | `3.9892` | `3.0000` | `1.9892` | `0.996255` | `0.997309` | `2.2e-15` |
| `5` | `11 / 2` | `2.9966` | `2.0000` | `1.9966` | `0.998814` | `0.999115` | `3.1e-15` |

In the 10-qubit fresh black hole evaporation with an early-infalling diary (`|B₀| = 9`, `|M| = 1`), `I(M : R)` stays small before the Page time (`0.0000 -> 0.1812 bits` for `t = 0..3`), crosses over sharply at `t = 4..5` (`0.5517 -> 1.4569 bits`), and hits `I(M : R) = 1.9926 bits` with `F_Petz = 0.997413` at `t = 8` (`2.0000 bits`, `F_Petz = 1.000000` at `t = 9`).

### 3C. Hyperbolic `{3, 4, 3, 4}` Bath Versus Reflective Finite Boxes

Exact Steinberg shells on `{3, 4, 3, 4}` grow as `s₀..s₆ = 1, 24, 456, 8376, 153192, 2800344, 51187080` with bipartite shell-to-shell edge counts `e₀..e₅ = 24, 552, 10392, 190632, 3485976, 63722280`. Exact Chebyshev unitary propagation (`t ∈ [0.25, 20.0]`, late window `t ≥ 2.5`) contrasts the non-amenable hyperbolic bath against finite reflective Euclidean boxes:

| Radiation Bath | Vertices | Unitarity Error | Late Max Revival `P₀(t)` | Late Mean `P₀(t)` | Steady Depletion (`P₀ < 0.02`) |
| --- | --- | --- | --- | --- | --- |
| `{3, 4, 3, 4}` hyperbolic radial bath (`R = 48`) | `> 10^60` | `1.0e-14` | `0.00570` | `0.00029` | `100.0%` |
| `{3, 4, 3, 4}` explicit shell-2 ball (tangential phases) | `481` | `3.9e-15` | `0.23119` | `0.05501` | `76.4%` suppression vs symmetric |
| Reflective flat 1D ring (`L = 12`) | `12` | `3.3e-15` | `0.60159` | `0.11648` | `21.1%` |
| Periodic 4D `D₄` Euclidean box (`N = 2`) | `128` | `8.9e-16` | `0.99702` | `0.26327` | `16.9%` |

On the explicit 481-vertex `{3, 4, 3, 4}` shell-2 ball (`1 + 24 + 456` vertices with `96` degree-2 square-face vertices and `360` degree-1 outer vertices), exact Chebyshev evolution agrees with the exact 4-orbit equitable partition `(1, 24, 96, 360)` to `1.76e-16`, exposing the exact 4-cycle loop enhancement `√31 / (552 / √(24 × 456)) = 1.05519` over a uniform-shell tree approximation, while deterministic shell-2 boundary phases already suppress coherent horizon revivals by `76.4%` at depth `R = 2`.

---

## Scope and Open Boundaries

| Component | Deterministically Verified Here | Explicit Open Boundary |
| --- | --- | --- |
| Entanglement area law and Sakharov `1 / (4 G_{N, ind})` | Exact bare lattice vs Pauli-Villars ratios `R_BH` on `ℤ³`, `D₃`, `ℤ⁴`, and `D₄` (`R_BH^(PV) -> 0.90` on `D₃` at `m₀ = 0.18`, `0.965` vs continuum), `7.26×` 4D scalar PV anisotropy suppression on `D₄`, exact `W(F₄)` Hadamard symmetry, curved-lapse spherical/Voronoi area scaling, and Kabat spin-1 contact accounting | Deriving the exact continuum `1 / (4 G_N)` Einstein-Hilbert coefficient purely from microscopic bare `U₀` beats without external matter-field content remains an open wall, and finite-`m₀` `O(m₀² a²)` discretization corrections persist in `D = 4 + 1` |
| Discrete Bisognano-Wichmann modular flow and first law | Exact half-space bosonic and Dirac modular reconstructions (`R² = 0.995` to `0.998`, `2.35%` to `4.11%` discrete non-locality), exact quantum first law `|δ⟨K_A⟩ - δ S_EE| ≤ 1.55e-11` at `ε = 1e-6`, and strict Klein relative entropy positivity across finite perturbations | Extending exact non-perturbative modular Hamiltonian locality from free Gaussian fields on curved wedges to strongly interacting 4D gauge fields on dynamical curved `D₄` geometries remains open |
| Unitary Page turnover, Petz recovery, and `{3, 4, 3, 4}` bath | Exact local unitary Page curves on 8-qubit and 6-qutrit horizons (`‖U† U - I‖ ≤ 5.55e-15`), 14-qubit old-mirror and 10-qubit fresh-evaporation Petz fidelities `> 0.996`, and revival-free `{3, 4, 3, 4}` bath depletion (`0.00570` vs `0.99702` on periodic `D₄`) | Full many-body dynamical gravitational backreaction shrinking the horizon area self-consistently inside the infinite `{3, 4, 3, 4}` automaton goes beyond the fixed-schedule unitary evaporation circuits verified here |
