# Backreacting D₄ Horizon Evaporation with Level-3 Regge Refinement and Multi-Sheet Continuation

## Overview

This laboratory extends the discrete `D₄` horizon entanglement and inhomogeneous 4D Regge Faddeev-Popov measure foundations across three coupled fronts:

1. **Dynamical backreacting `D₄` horizon evaporation and bare `D₄` logarithmic entropy** uniting an exact 10-qubit (`dim = 1024`) unitary Page-curve circuit driven by exact `W(F₄)` Hadamard matrix `H₄`, `D₄` Householder reflections, and `ℤ[ζ₉]` phases, Hayden-Preskill scrambling recovery `I(A : R, B)`, Planck-cell remnant echo-comb frequency-time duality, the exact 4D `D₄` heat-kernel trace `K_{D₄}(t)`, spherical 3+1D entanglement entropy across `R ∈ {4, 6, 8, 10, 12}`, Sen 4D Schwarzschild 1-loop matrix-trace benchmarks, and bare 1-loop tadpole plus exact 4D 2-loop figure-eight and vacuum-sunset `Σ_x [G(x; m)]³` lattice integrals.
2. **Level-3 Bahr-Dittrich radial-dome refinement and curved off-center Faddeev-Popov Gribov horizon** solving conforming shape-regular 4D Kuhn-Freudenthal interior radial dome heights strictly on-shell (`N_z = 0, 8, 40, 128` interior DOFs across `m = 1..4`, `S = 16..4096` 4-simplices) with genuine Schur-complement elimination paired against a barycenter-only `1-5` Pachner pancake-collapse control, and sweeping curved off-center (`ξ_*^(1) ≠ 0`) 4D harmonic gauge slices on `S⁴(K = 4s)` across the exact discrete Gribov horizon `s_G` (`K_G = 4 s_G`) to resolve bifurcated Gribov copies and audit raw Gaussian-delta Faddeev-Popov gauge-orbit integrals inside versus across `s_G`.
3. **Zero-regulator multi-sheet Riemann continuation past `A_h = 0` and `V₄ = 0`** verifying the exact 10-hinge Schlafli identity and aligned 10-hinge `ℤ₂` monodromy on the 2-sheeted covering surface `R₂` of the curved 4D Lorentzian 16-cell causal diamond to compute the saddle-normalized oscillatory partition function `Z(Λ) = ∫ exp(I(z) - I(z_*)) dz` at `Λ ∈ {5, 15, 20, 30}` with zero Gaussian localization regulator (`α = 0`).

Source files in this repository:

- Laboratory implementation: [`code/physics/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts`](../code/physics/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts)
- Executable verifier: [`test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts`](../test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts)
- Lean 4 formalization: [`code/proof/Vibe/BackreactingD4HorizonAndLevel3ReggeGribov.lean`](../code/proof/Vibe/BackreactingD4HorizonAndLevel3ReggeGribov.lean)

Reproduction command from the repository root:

```sh
npx tsx --tsconfig tsconfig.json test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts
```

Verification result: `ALL 18 ASSERTIONS PASSED (0 failures, runtime=7.82 s)` with strict `tsc --noEmit` exiting cleanly (`0` errors), independent fresh-process runs matching bit for bit across all scientific outputs, and Lean 4.35.0 compilation (`-D linter.unusedVariables=true -D linter.unusedTactic=true`, `0` errors, `0` warnings, axioms strictly `⊆ {propext, Classical.choice, Quot.sound}`, `check-lean-hygiene.ts --strict-portability` `0` findings).

## Executive Summary Table

| Experiment | Headline Metric | Verified Value | Dual-Method / Convergence Check | Paired Negative Control |
| --- | --- | --- | --- | --- |
| 1A Backreacting Page Curve | `t_Page(γ=1.0)` vs `t_Page(γ=0)` | `4.454367` vs `5.000000` (`10.91%` advance) | Jacobi vs direct SVD `S_rad` err `7.55e-15`, `S₂` err `9.33e-15` | Non-unitary thermal Hawking reaches `6.931472` nats vs unitary final `0.00e+0` |
| 1B Hayden-Preskill Recovery | `I(A : R, B)` after `k_late ∈ {3, 4, 5}` | `1.968175`, `1.995809`, `2.000000` bits | Dual entropy err `≤ 1.4e-14` bits, 90% plateau at `3` layers | Unscrambled (`0` layers, `k=3`) gives `0.000000` bits |
| 1C Remnant Echo Comb | `(Δω · T_echo) / (2π)` at `L_cav ∈ {12, 18}` | `1.06401` (`L=12`), `1.01916` (`L=18`) | Frequency-domain LDOS vs time-domain wavepacket echo | Absorbing horizon drops echo peak by `19.2×` (`L=12`) and `24.1×` (`L=18`) |
| 1D Bare `D₄` Heat Kernel & 4D Sunset | `c₁^{(D₄)}`, spherical `c_log`, 4D sunset `I_sunset` | `c₁ = 0.354282`, `c_log = -0.010662`, `I_sunset^{D₄}(L=16) = 0.00622203` | `L=4` sunset vs `O(L⁸)` sum err `5.70e-15`, Green eq `1.22e-16`, `16->20` `9.48e-5` | Area slope shifts `35%` (`0.295417` vs `0.191738`) while `c_log` stays near `-1/90 = -0.011111` |
| 2A Level-3 On-Shell Dome Refinement | Kuhn-Freudenthal `m = 1..4` (`N_z = 0..128`, `S = 16..4096`) | `12.134×` on `S⁴(K)` (`m^{-1.797}`), `13.398×` Weyl (`0.02`) | On-shell `|g_z| ≤ 3.38e-13`, genuine Schur vs FD err `≤ 1.89e-8`, `0` bad tets | Barycenter `1-5` recursion collapses at Level 3 (`3.728× -> 0.842×`) |
| 2B Off-Center Gribov Horizon on `S⁴(K = 4s)` | Discrete horizon `s_G`, `K_G = 4 s_G`, raw FP orbit | `s_G = 1.2450396506` (`K_G = 4.98015860`), raw `W_signed = 1`, `W_unsigned = 3` | Bunch-Kaufman `LDLᵀ` vs Jacobi `2.59e-16` (`0` skipped), inside FP err `≤ 3.71e-13` | Omitting `|det Δ_FP|` fails inside `Ω` by `18.42%`, `10.93%`, `3.28%` and crossing `s_G` fails by `26.37%` (single) and `3.66%` (unsigned) |
| 3 Multi-Sheet Regge Continuation | Saddle-normalized `Z(Λ)` at `Λ ∈ {5, 15, 20, 30}` (`α = 0`) | All `4` lift onto Sheet `-1`, `10`-hinge Schlafli err `2.08e-9` | Deformed GL contour vs RK4 thimble dual err `4.97e-10 .. 1.48e-9`, `R₂` Cauchy `≤ 3.49e-16` | Aligned 10-hinge principal `sqrt` Cauchy fails (`2.21e-3`, `3.09e-2`) and `Z(Λ)` fails by `11.83% .. 1183.53%` |

## Experiment 1 Dynamical Backreacting D₄ Horizon and Bare D₄ Logarithmic Entropy

### 1A Unitary Page Curve with Dynamic Area-Energy Backreaction

The finite-capacity horizon register starts with `N_H(0) = 10` qubits (`dim = 1024`, initial Planck-cell area `A₀ = 10.0`). At each emission step `k = 1, ..., 10`, the remaining horizon register undergoes 5 deterministic layers of alternating brickwall and antipodal bridge two-qubit gates constructed exclusively from the exact `W(F₄)` Hadamard matrix `H₄`, exact `D₄` root Householder reflections `H_v = I - v vᵀ` (`||v||² = 2`), and exact `ℤ[ζ₉]` ninth-root-of-unity phase factors (zero `Math.random()`). Every two-qubit gate across every layer, including every bridge gate, is audited for unitarity, yielding maximum error `||U† U - I|| = 4.44e-16`.

Horizon area shrinks dynamically via discrete area-energy bookkeeping `A(k) = A₀ - γ_back · E_rad(k)` with `E_rad(k) = k` and negative-specific-heat Schwarzschild emission clock `Δt_k = √(A(k-1) / A₀)`. In this single shared 10-qubit unitary circuit (`N_H(k) = N₀ - k`, `N_R(k) = k`), the backreaction coupling `γ_back` modulates the coordinate-time clock `t(k) = Σ_{j=0}^{k-1} √(1 - γ_back · j / N₀)` while preserving exact bipartite qubit conservation and the unitary state trajectory. Comparing `γ_back = 1.0`, intermediate `γ_back = 0.5`, and the static-capacity negative control `γ_back = 0`:

- `t_Page(γ = 1.0) = 4.454367`
- `t_Page(γ = 0.5) = 4.739744`
- `t_Page(static γ = 0) = 5.000000` (relative Page-time advance `10.91%`)

Both Von Neumann entanglement entropy `S_rad(k)` and Rényi-2 entropy `S₂(k)` are computed via two independent numerical methods: explicit reduced density matrix `ρ_R = Tr_H(|Ψ⟩⟨Ψ|)` diagonalized by Hermitian Jacobi, and direct rectangular complex one-sided Jacobi SVD on the bipartite state matrix `Ψ_{h,r}` without forming Gram matrices. Across all 11 steps, maximum dual-method discrepancy is `7.55e-15` nats for `S_rad`, `9.33e-15` nats for `S₂`, and `6.33e-15` for reduced-state trace normalization `|Tr(ρ_R) - 1|`.

| `k` | `N_H` | `A(k)` | `t_back` | `t_stat` | `S_rad` (nats) | Dual SVD Diff | `S₂` (nats) | `S₂` SVD Diff | Analytical Page (nats) | Thermal Hawking Control (nats) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 10 | 10.0 | 0.0000 | 0.0000 | 0.00000 | `0.0e+0` | 0.00000 | `0.0e+0` | 0.00000 | 0.00000 |
| 1 | 9 | 9.0 | 1.0000 | 1.0000 | 0.68795 | `1.1e-16` | 0.68283 | `8.9e-16` | 0.69168 | 0.69315 |
| 2 | 8 | 8.0 | 1.9487 | 2.0000 | 1.37616 | `2.2e-16` | 1.36638 | `1.1e-15` | 1.37897 | 1.38629 |
| 3 | 7 | 7.0 | 2.8431 | 3.0000 | 2.04601 | `0.0e+0` | 2.01568 | `1.3e-15` | 2.04868 | 2.07944 |
| 4 | 6 | 6.0 | 3.6798 | 4.0000 | 2.64146 | `4.0e-15` | 2.53441 | `4.4e-15` | 2.64810 | 2.77259 |
| 5 | 5 | 5.0 | 4.4544 | 5.0000 | 2.96642 | `7.5e-15` | 2.77581 | `9.3e-15` | 2.96631 | 3.46574 |
| 6 | 4 | 4.0 | 5.1615 | 6.0000 | 2.64589 | `3.6e-15` | 2.54682 | `4.4e-15` | 2.64810 | 4.15888 |
| 7 | 3 | 3.0 | 5.7939 | 7.0000 | 2.05641 | `0.0e+0` | 2.03490 | `0.0e+0` | 2.04868 | 4.85203 |
| 8 | 2 | 2.0 | 6.3417 | 8.0000 | 1.38314 | `2.2e-16` | 1.37998 | `6.7e-16` | 1.37897 | 5.54518 |
| 9 | 1 | 1.0 | 6.7889 | 9.0000 | 0.69237 | `4.4e-16` | 0.69159 | `2.2e-15` | 0.69168 | 6.23832 |
| 10 | 0 | 0.0 | 7.1051 | 10.0000 | 0.00000 | `0.0e+0` | 0.00000 | `0.0e+0` | 0.00000 | 6.93147 |

Peak unitary entropy reaches `2.966425` nats against the exact Page average `2.966305` nats before turning over cleanly to exact final unitarity `S_rad(t_end) = 0.00e+0` and `S₂(t_end) = 0.00e+0`, while the non-unitary thermal-trace Hawking control grows monotonically to `10 ln 2 = 6.931472` nats.

### 1B Hayden-Preskill Mutual Information Recovery and Scrambling Depth

An old black hole past Page time is prepared on 10 qubits with reference qubit `A` (qubit 0) maximally entangled with an infalling diary qubit `D` (qubit 9, deepest in the 5-qubit active horizon `{5, 6, 7, 8, 9}`), while early radiation `B` (`{1, 2, 3, 4}`) is maximally entangled with horizon qubits `{5, 6, 7, 8}`. Late radiation releases qubits `5, 6, 7, 8, 9` in sequence.

- **Unscrambled negative control (`0` scrambling layers, `k_late = 3`)**: `I(A : R, B) = 0.000000` bits.
- **Scrambling depth curve at `k_late = 3` (`L = 0..7`)**: `L0 = 0.0000`, `L1 = 0.0000`, `L2 = 0.5322`, `L3 = 1.8361`, `L4 = 1.9472`, `L5 = 1.9839`, `L6 = 1.9839`, `L7 = 1.9682` bits (`3` layers to reach 90% of the scrambled plateau).

| `k_late` | `N_H` | `S(A)` (bits) | `S(R, B)` (bits) | `S(A, R, B)` (bits) | `I(A : R, B)` (bits) | Dual Entropy Diff (bits) |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 5 | 1.00000 | 4.00000 | 5.00000 | 0.000000 | `6.4e-16` |
| 1 | 4 | 1.00000 | 4.45887 | 4.00000 | 1.458874 | `1.4e-14` |
| 2 | 3 | 1.00000 | 3.87253 | 3.00000 | 1.872534 | `3.8e-15` |
| 3 | 2 | 1.00000 | 2.96817 | 2.00000 | 1.968175 | `6.4e-16` |
| 4 | 1 | 1.00000 | 1.99581 | 1.00000 | 1.995809 | `3.2e-16` |
| 5 | 0 | 1.00000 | 1.00000 | 0.00000 | 2.000000 | `0.0e+0` |

### 1C Planck-Cell D₄ Horizon Remnant Discrete Echo Comb

A 1D tortoise-coordinate cavity of length `L_cav ∈ {12, 18}` terminated by a reflective Planck-cell `D₄` inner boundary and a partially reflecting angular-momentum barrier `V_b = 1.45` coupled to an exterior bath (`L_ext = 110`) produces discrete quasi-normal echo resonances whose frequency comb spacing `Δω` (extracted from exact continued-fraction local density of states at `η = 0.012`) matches the unitary time-domain wavepacket echo arrival period `T_echo` via `Δω · T_echo ≈ 2π`.

| Cavity Length `L_cav` | `Δω` | `T_echo` | `(Δω · T_echo) / (2π)` | Remnant Echo Peak | Absorbing-Horizon Control Peak | Contrast Ratio |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | `0.236616` | `28.2540` | `1.06401` | `0.65565` | `0.03410` | `19.2×` |
| 18 | `0.158112` | `40.5000` | `1.01916` | `0.60760` | `0.02521` | `24.1×` |

### 1D Bare D₄ Heat Kernel and Logarithmic Entropy

Using exact `B₄`-symmetry-reduced 4D Brillouin-zone quadrature on unit-covolume `D₄` (`s = 2^{-1/4}`) and hypercubic `ℤ⁴` (`a = 1`) grids (`M = 32` coarse vs `M = 48` fine):

- **Real-space cross-check**: Exact real-space diagonalization of a `128`-site periodic `D₄` torus matches the momentum-space heat kernel at `t = 1.0` to `2.09e-15`.
- **Asymptotic `D₄` first coefficient**: 3-point Richardson extrapolation on `t ∈ {4, 6, 8}` extracts `c₁^{(D₄)} = 0.354282` against the exact analytical value `a_{D₄}² / 4 = √2 / 4 = 0.353553` (difference `7.29e-4`).

| Proper Time `t` | `K_{D₄}(t)` (`M = 48`) | Grid Conv (`32 -> 48`) | `(4πt)² K_{D₄}(t)` | `1 + c₁/t` | `ℤ⁴` vs Analytic Bessel `[e^{-2t} I₀(2t)]⁴` Err |
| --- | --- | --- | --- | --- | --- |
| 1.0 | `1.160246e-2` | `7.6e-15` | `1.832187` | `1.353553` | `1.91e-16` |
| 2.0 | `1.965885e-3` | `1.1e-15` | `1.241760` | `1.176777` | `3.90e-15` |
| 4.0 | `4.356789e-4` | `3.6e-15` | `1.100794` | `1.088388` | `2.89e-14` |
| 6.0 | `1.871799e-4` | `3.4e-11` | `1.064098` | `1.058926` | `1.45e-14` |
| 8.0 | `1.035988e-4` | `7.8e-9` | `1.047019` | `1.044194` | `1.25e-14` |

Spherical 3+1D vacuum entanglement entropy `S(R)` across `R ∈ {4, 6, 8, 10, 12}` (with `R_eff = R + 0.5`) is computed by exact covariance-matrix symplectic diagonalization summing discrete partial waves `l ≤ 96` (`N_rad ∈ {112, 147}` for `l ≤ 24` and `N_rad ∈ {64, 84}` for `25 ≤ l ≤ 96`) plus Gauss-Legendre Euler-Maclaurin quadrature in `u = 1/l` up to `l_high ∈ {1400, 2200}` and the exact analytical `l^{-3}(a ln l + b)` asymptotic tail.

| Cut Radius `R` | `R_eff` | `S_bare(R)` | Bare Resolution Shift | `S_{D₄}(R)` | `D₄` Resolution Shift |
| --- | --- | --- | --- | --- | --- |
| 4 | 4.5 | `5.930187` | `3.1e-5` | `3.830818` | `4.7e-5` |
| 6 | 6.5 | `12.425241` | `3.1e-5` | `8.044894` | `4.7e-5` |
| 8 | 8.5 | `21.284841` | `3.1e-5` | `13.794087` | `4.8e-5` |
| 10 | 10.5 | `32.508426` | `3.1e-5` | `21.077828` | `4.8e-5` |
| 12 | 12.5 | `46.095760` | `3.2e-5` | `29.895881` | `4.9e-5` |

4-point collocation (`S(R) = α_A R² + c_log ln R + c₀ + c_{-2} R^{-2}`) across Windows `[4.5, 6.5, 8.5, 10.5]` and `[6.5, 8.5, 10.5, 12.5]`:

- **Bare radial dispersion**: `α_A = [0.295417, 0.295417]`, `c_log = [-0.010449, -0.010602]` (target `-1/90 = -0.011111`).
- **`D₄` quartic-softened dispersion**: `α_A = [0.191737, 0.191738]`, `c_log = [-0.010437, -0.010662]`.

The non-universal UV area coefficient `α_A` shifts by `35.1%` (`0.295417` vs `0.191738`) when switching dispersion, while the universal logarithmic coefficient `c_log` remains UV-invariant to `6.0e-5` and converges monotonically toward the 4D flat-sphere conformal anomaly `-1/90 = -0.011111`.

Direct 4D Ricci-flat Schwarzschild curvature-tensor matrix traces reproduce Sen's continuum 1-loop logarithmic black-hole entropy coefficients to machine precision:

| Spin Sector | Exact Rational | Continuum Value | Matrix-Trace Value | Error |
| --- | --- | --- | --- | --- |
| Real scalar | `+1/90` | `0.011111` | `0.011111` | `0.0e+0` |
| Weyl fermion | `+7/360` | `0.019444` | `0.019444` | `2.1e-17` |
| Maxwell vector | `-13/90` | `-0.144444` | `-0.144444` | `0.0e+0` |
| Einstein graviton (local) | `+106/45` | `2.355556` | `2.355556` | `8.9e-16` |

Adding the Schwarzschild microcanonical rotational zero-mode shift `-1.500` yields the microcanonical Schwarzschild graviton coefficient `77/90 = 0.855556`.

Exact bare finite-cutoff 1-loop and 2-loop 4D lattice integrals:

- **Bare 1-loop massless tadpole (`M = 32 -> 48` Richardson)**: `I_{D₄} = 0.19548746`, `I_{ℤ⁴} = 0.15493333` (relative error vs exact Watson integral `0.15493339023` is `3.92e-7`).
- **Bare 2-loop figure-eight (`I² / 8`)**: `fig8_{D₄} = 0.00477692`, `fig8_{ℤ⁴} = 0.00300054`.
- **Exact 4D 2-loop lattice vacuum sunset `I_sunset(m) = Σ_x [G(x; m)]³` (`m = 0.50`, `m² = 0.25`, true mass dimension `[M^{+2}] = a^{-2}` with 3 independent propagators and exact momentum conservation `k₁ + k₂ + k₃ = 0`)**:
  - `D₄` periodic boxes `L ∈ {12, 16, 20}`: `0.00622775`, `0.00622203`, `0.00622144` (`L = 16 -> 20` finite-volume convergence `9.48e-5`).
  - `ℤ⁴` periodic boxes `L ∈ {12, 16, 20}`: `0.00322542`, `0.00322413`, `0.00322402` (`L = 16 -> 20` finite-volume convergence `3.19e-5`).
  - Triple independent cross-checks: `L = 4` separable 4D cosine DFT vs direct `O(L⁸)` double-momentum sum `5.70e-15` (`D₄`) and `3.44e-16` (`ℤ⁴`), `D₄` odd-parity site cancellation residual `3.30e-17`, `L = 4` real-space discrete Green's function equation `((Δ + m²) G)(x) = δ_{x,0}` residual `1.22e-16`, and `G(0; m)` vs direct massive momentum tadpole error `5.00e-16`.

## Experiment 2 Level-3 Bahr-Dittrich Dome Refinement and Curved Off-Center Gribov Horizon

### 2A Conforming 4D Kuhn-Freudenthal On-Shell Radial-Dome Refinement vs Barycenter 1-5 Pancake Control

To extend Bahr-Dittrich refinement cleanly to Level 3 without aspect-ratio collapse, each of the 16 top simplices of the curved 4D 16-cell star (`K = 0.161745`, target deficit `ε₀ = 0.10` rad) is subdivided by conforming shape-regular 4D Kuhn-Freudenthal triangulation of order `m ∈ {1, 2, 3, 4}` (`S = 16 m⁴ = 16, 256, 1296, 4096` 4-simplices, `0` non-manifold tetrahedra, `V_fine = 0, 32, 120, 312` total fine vertices). Boundary vertices are pinned to the coarse circumsphere of squared radius `R₀²` computed strictly from initial coarse edge lengths (no external target curvature `K` baked into fine heights), while all `N_z = 0, 8, 40, 128` strictly interior fine vertices carry free radial dome displacements `ρ_v` initialized from a perturbed non-spherical guess (`ρ_v = +0.001`) and solved strictly on-shell (`∂S_Regge / ∂ρ_v = 0`, `||g_z|| ≤ 3.38e-13`) via damped Newton. The effective coarse ray Hessian is assembled via the genuine Schur complement `H_eff = H_cc - H_cz H_zz^{-1} H_zc` and cross-checked against central finite differences of the re-solved on-shell coarse gradient (`≤ 1.89e-8`).

**Conforming 4D Kuhn-Freudenthal on-shell radial dome on `S⁴(K)` (`Λ = 3K`, `weyl = 0`):**

| Level | `m` | `S` | `E_fine` | `N_z` (Interior) | `V_fine` (Total) | Bad Tets | `|g_z|` | `|g_c|` | Schur vs FD Err | `|λ_gauge|` | `|λ_g| / |λ_phys|` | Suppression vs Bare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `level-0-bare` | 1 | 16 | 0 | 0 | 0 | 0 | `0.00e+0` | `3.12e-15` | `5.25e-10` | `1.9722e-3` | `9.837e-4` | `1.000×` |
| `level-1-kuhn-m2` | 2 | 256 | 248 | 8 | 32 | 0 | `3.87e-14` | `1.18e-14` | `1.16e-8` | `5.4902e-4` | `2.329e-4` | `3.592×` |
| `level-2-kuhn-m3` | 3 | 1296 | 1128 | 40 | 120 | 0 | `2.56e-13` | `1.29e-13` | `1.18e-8` | `2.7316e-4` | `2.604e-4` | `7.220×` |
| `level-3-kuhn-m4` | 4 | 4096 | 3296 | 128 | 312 | 0 | `2.60e-13` | `1.09e-13` | `1.28e-8` | `1.6254e-4` | `2.607e-3` | `12.134×` |

The gauge-breaking quadratic mean eigenvalue decays monotonically across all 4 on-shell levels with log-log convergence slope `-1.797` (approaching asymptotic `O(m⁻²)`).

**Conforming 4D Kuhn-Freudenthal on-shell radial dome on inhomogeneous Weyl star (`Λ = 3K`, `weyl = 0.02`):**

| Level | `S` | `N_z` (Interior) | `V_fine` (Total) | `|g_z|` | `|g_c|` | Schur vs FD Err | `|λ_gauge|` | `|λ_g| / |λ_phys|` | Suppression vs Bare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `level-0-bare` | 16 | 0 | 0 | `0.00e+0` | `4.52e-15` | `2.80e-10` | `1.9405e-3` | `9.718e-4` | `1.000×` |
| `level-1-kuhn-m2` | 256 | 8 | 32 | `9.65e-14` | `1.83e-14` | `1.01e-8` | `5.2090e-4` | `2.203e-4` | `3.725×` |
| `level-2-kuhn-m3` | 1296 | 40 | 120 | `2.80e-13` | `5.04e-14` | `1.63e-8` | `2.5239e-4` | `2.408e-4` | `7.689×` |
| `level-3-kuhn-m4` | 4096 | 128 | 312 | `3.38e-13` | `2.75e-14` | `1.89e-8` | `1.4484e-4` | `3.265e-4` | `13.398×` |

Suppression remains strictly monotone across all 4 on-shell levels (`1.000× -> 3.725× -> 7.689× -> 13.398×`), directly comparable on an apples-to-apples dynamical on-shell Schur basis against the `1-5` Pachner negative control.

**Paired negative control (barycenter-only recursive `1-5` Pachner dome, `weyl = 0.08`):**

| Level | `S` | `N_z` | `|g_z|` | `|λ_gauge|` | `|λ_g| / |λ_phys|` | Suppression vs Bare |
| --- | --- | --- | --- | --- | --- | --- |
| `level-0-bare` | 16 | 0 | `0.00e+0` | `7.4721e-3` | `4.232e-3` | `1.000×` |
| `level-1-1-5-dome` | 80 | 16 | `3.45e-15` | `2.6283e-3` | `1.490e-3` | `2.843×` |
| `level-2-1-5-dome` | 400 | 96 | `1.93e-14` | `2.0041e-3` | `1.137e-3` | `3.728×` |
| `level-3-1-5-pancake` | 2000 | 496 | `1.00e-13` | `8.8709e-3` | `5.070e-3` | `0.842×` |

Barycenter-only `1-5` recursion leaves the coarse boundary faces un-subdivided, causing `1:125` pancake aspect-ratio collapse at Level 3 where gauge breaking worsens past the bare star (`0.842×`), demonstrating why shape-regular conforming subdivision is mandatory beyond Level 2.

### 2B Curved Off-Center Discrete Faddeev-Popov Operator and Gribov Horizon on `S⁴(K = 4s)`

On the curved 4-sphere `S⁴(K = 4s)` of radius `R = 1 / (2 √s)` (stereographic metric `dx² / (1 + s |x|²)²`, geodesic squared distance `u_k(ξ; s) = θ_k² / (4s)`) with asymmetric boundary scales `[0.78, 1.04, 1.08, 1.12]` and unequal off-center weights `[1.0, 1.0, 1.04, 0.96, 1.03, 0.97, 1.02, 0.98]`, the purely geometric harmonic-map plus antipodal-pair quartic (`κ₄ = 0.5`) gauge functional is `F(ξ; s) = (1/2) Σ_k w_k u_k(ξ; s) + (κ₄ / 4) Σ_{μ=0}^3 (u_{2μ} - u_{2μ+1})⁴`. Because `(u_{2μ} - u_{2μ+1})⁴` vanishes to third order at `ξ = 0`, the discrete Gribov horizon `s_G` is controlled by the exact `S⁴` Jacobi-field conjugate point while `κ₄ > 0` yields a clean supercritical pitchfork bifurcation.

- **Analytical vs central finite-difference `Δ_FP` error**: `1.98e-10`.
- **Dual Bunch-Kaufman `1×1 + 2×2` symmetric `LDLᵀ` vs Jacobi determinant max error**: `2.59e-16` with `100%` exact Sylvester inertia agreement and `0` skipped pivots across every sweep point.
- **Exact bisected discrete Gribov horizon**: `s_G = 1.2450396506` (sectional curvature `K_G = 4 s_G = 4.98015860`), `|λ_min(s_G)| = 2.73e-14`, mean interior deficit `1.06880` rad.

| `s` | Mean Deficit (rad) | `||ξ_*||` | `||χ||` | `λ_min` (Jacobi) | Min `LDLᵀ` Pivot | `det Δ_FP` | Dual Det Err | Pos `(Jacobi / LDLᵀ)` | Inside `Ω` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 0.0000 | 0.01430 | `4.0e-16` | `8.00000` | `8.00000` | `4148.16939` | `0.0e+0` | 4 / 4 | true |
| 0.25 | 0.4847 | 0.01696 | `2.8e-16` | `5.89593` | `5.89593` | `1437.74711` | `0.0e+0` | 4 / 4 | true |
| 0.50 | 0.7487 | 0.02099 | `1.0e-16` | `4.13413` | `4.13413` | `438.11738` | `2.6e-16` | 4 / 4 | true |
| 0.80 | 0.9288 | 0.02967 | `2.3e-16` | `2.31710` | `2.31710` | `73.32105` | `1.9e-16` | 4 / 4 | true |
| 1.00 | 1.0046 | 0.04109 | `6.5e-15` | `1.23449` | `1.23449` | `13.93632` | `0.0e+0` | 4 / 4 | true |
| 1.15 | 1.0470 | 0.05747 | `1.6e-16` | `0.47144` | `0.47144` | `2.05641` | `1.5e-16` | 4 / 4 | true |
| 1.24 | 1.0677 | 0.07464 | `4.7e-16` | `0.02499` | `0.02499` | `0.05809` | `1.3e-17` | 4 / 4 | true |
| 1.32 | 1.0831 | 0.09952 | `3.1e-16` | `-0.37708` | `-0.37708` | `-0.52292` | `0.0e+0` | 3 / 3 | false |
| 1.40 | 1.0933 | 0.14604 | `1.0e-14` | `-0.82510` | `-0.82510` | `-0.88007` | `5.9e-17` | 3 / 3 | false |

At post-horizon curvature `s = 1.3250 > s_G`, all 3 Gribov copies solve `χ(ξ) = 0` to `< 1e-15` with exact Poincaré-Hopf index sum `-1 + 1 + 1 = +1`. Independently, direct raw Gaussian-delta gauge-orbit quadrature over `t ∈ [-0.24, +0.24]` (zero root-finding inside the integral) yields signed weight `W_signed = 1.0000000000` versus unsigned weight `W_unsigned = 3.0000000000` (exact `3×` Gribov overcount):

| Copy Branch | `||ξ||` | `||χ||` | `det Δ_FP` | `sgn(det)` | `λ_min` |
| --- | --- | --- | --- | --- | --- |
| `primary_saddle_branch` | `0.10158` | `5.0e-16` | `-0.54389` | `-1` | `-0.40314` |
| `bifurcated_copy_plus` | `0.18145` | `6.5e-16` | `+0.71692` | `+1` | `+0.55536` |
| `bifurcated_copy_minus` | `0.18145` | `6.5e-16` | `+0.71692` | `+1` | `+0.55536` |

Non-tautological Faddeev-Popov gauge-orbit invariance of physical observables (`12 × 12` Gauss-Legendre curvature-shear window comparing Gauge 1 vs strictly positive-definite Gauge 2, transporting all 9 vertices of the physical curved star on `S⁴(K = 4s)` to the actual solved off-center slice vertex `ξ_*^{(a)}(s)` via exact `SO(5)` isometry and integrating the smoothed Gaussian-delta gauge orbit numerically):

- **Non-trivial slice geometry inside `s = 0.55 ± 0.35` (`s ∈ [0.20, 0.90] < s_G`)**: Gauge 1 and Gauge 2 solve to distinct off-center vertices separated by `||ξ_*^{(1)} - ξ_*^{(2)}|| ∈ [0.01342, 0.03044]`, with Faddeev-Popov determinant ratio varying by `25.7×` (`|det₁ / det₂| ∈ [0.0195, 0.5004]`) and `SO(5)` star edge-length isometry verified to `2.00e-15`.
- **Inside first Gribov region WITH `det Δ_FP` (raw Gaussian-delta orbit quadrature)**: `⟨V₄⟩` relative error `3.71e-13`, `⟨A_h⟩` relative error `2.17e-13`, `Var(q)` relative error `4.96e-14`.
- **Paired negative control inside first Gribov region WITHOUT `|det Δ_FP|`**: omitting the Faddeev-Popov determinant breaks gauge invariance across all three observables by `⟨V₄⟩ = 18.42%`, `⟨A_h⟩ = 10.93%`, and `Var(q) = 3.28%`.
- **Paired negative control across Gribov horizon (`s = 1.22 ± 0.11`, crossing `s_G`)**: naive single-branch signed integration breaks gauge invariance by `⟨V₄⟩ = 26.37%`, `⟨A_h⟩ = 14.25%`, and `Var(q) = 11.00%`, while naive unsigned multi-copy integration (`|det Δ_FP|`) breaks gauge invariance by `⟨V₄⟩ = 3.66%`, `⟨A_h⟩ = 1.98%`, and `Var(q) = 1.54%`.

## Experiment 3 Multi-Sheet Riemann Continuation Past A_h = 0 and V₄ = 0

For the complexified 1-modulus Lorentzian 16-cell causal diamond (`L₀ = 1.08`, `L_b = 1.0`, `T_b = 0.45`, orbit multiplicity `16`) in complex timelike squared edge length `z = s₀₁ ∈ ℂ`, the exact algebraic lightcone singularities on the real axis are:

- Slant triangle area branch point (`A_slant² = 0`): `z_{A1} = 0.0349583213`
- Tetrahedron volume / dihedral branch point (`V₃² = 0`, `b₂₂ = 0`): `z_{tet1} = 0.0733855419`
- 4-simplex volume branch point (`V₄² = 0`): `z_{V1} = 0.1191694521`

The closed-form 10-hinge Regge action summing all four `S₃` hinge orbits (`3` slant interior, `3` spatial interior, `3` slant boundary, and `1` equatorial boundary minus `Λ V₄`) matches the holomorphic Schlafli derivative `dI/dz` via central finite differences to relative error `2.08e-9`. Both the multi-sheet `R₂` continuation and the principal-branch `Math.sqrt` negative control evaluate this exact same 10-hinge Regge action functional around circles of radius `r = 0.02` enclosing `z_{A1}` and `z_{V1}` individually:

| Branch Point | Location | `2π` Winding | `4π` Winding | `2π` Sign-Flip Err | `4π` Return Err | `4π` Action Err | `R₂` Cauchy (`4π`) | Principal `sqrt` Max Jump | Principal `sqrt` Cauchy Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `area_zero_A_h` | `0.034958` | `2.000000π` | `4.000000π` | `1.22e-16` | `2.45e-16` | `2.70e-13` | `3.49e-16` | `173.9735` | `2.21e-3` |
| `volume_zero_V_4` | `0.119169` | `2.000000π` | `4.000000π` | `1.22e-16` | `2.45e-16` | `1.26e-14` | `5.27e-17` | `145.2647` | `3.09e-2` |

With **zero Gaussian localization regulator (`α = 0`)**, the **saddle-normalized** oscillatory Lorentzian Regge partition function `Z(Λ) = ∫ exp(I(z) - I(z_*)) dz` is evaluated across `Λ ∈ {5, 15, 20, 30}` by two independent methods in the exact same `R₂` homotopy class (passing under `z_{A1}` onto Sheet `-1` of `A_h` and crossing upward strictly between `z_{A1}` and `z_{tet1}`):

1. **Method 1**: Branch-avoiding deformed multi-sheet complex Gauss-Legendre contour quadrature (`N = 8` vs `N = 16` per subsegment, 6-point Gauss-Legendre substeps).
2. **Method 2**: Holomorphically phase-projected steepest-descent Picard-Lefschetz thimble ODE flow (`dz/ds = -conj(dI/dz) / |dI/dz|`, `h ∈ {0.006, 0.003}`) with exact `O(h⁵)` cubic-Hermite tangent-Simpson quadrature descending to `Re(I - I_*) ≤ -34`.

| `Λ` | Real Saddle `z_*` | `|dI(z_*)|` | `z_{A1} - z_*` | Right Sheet `A` | Max `|Im(I)|` Drift | `Z_thimble` (Saddle-Normalized) | `Z_contour` (Saddle-Normalized) | Dual Err | RK4 Conv | GL Conv | Naive Principal `sqrt` Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | `-0.2142854` | `2.6e-13` | `0.24924` | `-1` | `8.9e-11` | `0.080857 - 0.611672i` | `0.080857 - 0.611672i` | `1.15e-9` | `2.06e-9` | `4.50e-10` | `11.83%` |
| 15 | `-0.0440199` | `1.3e-13` | `0.07898` | `-1` | `9.9e-15` | `0.105056 - 0.163671i` | `0.105056 - 0.163671i` | `7.45e-10` | `3.92e-9` | `2.02e-9` | `437.32%` |
| 20 | `-0.0247857` | `1.3e-13` | `0.05974` | `-1` | `1.0e-14` | `0.082259 - 0.118472i` | `0.082259 - 0.118472i` | `4.97e-10` | `7.81e-9` | `2.73e-9` | `691.19%` |
| 30 | `-0.0047599` | `1.5e-14` | `0.03972` | `-1` | `1.0e-14` | `0.057316 - 0.076253i` | `0.057316 - 0.076253i` | `1.48e-9` | `2.15e-8` | `4.23e-9` | `1183.53%` |

Every cosmological constant up to `Λ = 30` (double the earlier localization wall) converges monotonically along its Lefschetz thimble with dual-method agreement between `4.97e-10` and `1.48e-9`, while the principal-branch `Math.sqrt` negative control fails catastrophically once the contour lifts onto the second sheet (`437.32%` to `1183.53%` error).

## Parameter and Regulator Disclosure

- **Fitted continuous parameters**: `k_continuous = 0`
- **Fitted discrete choices**: `k_discrete = 3` (10-qubit evaporation circuit depth/architecture, Kuhn-Freudenthal subdivision order `m ≤ 4` with `κ₄ = 0.5` supercritical quartic gauge term, and 1-modulus causal diamond geometry)
- **Independent quantitative observables verified**: `30`
- **Unit system**: Natural lattice units (`ℏ = c = k_B = a₀ = 1`) with entropies explicitly tagged in nats or bits
- **Metric signature**: Mostly-plus Lorentzian `η = diag(-1, +1, +1, +1)` for Experiment 3 and Euclidean `(+, +, +, +)` for the Regge star and 4D heat kernel
- **Regulators and tolerances**:
  - Experiment 1A/1B: Exact 10-qubit statevector (`dim = 1024`), exact `W(F₄)` Hadamard `H₄` + `D₄` Householder reflections + `ℤ[ζ₉]` scrambling gates (every gate including bridge gates audited `||U†U - I|| < 1e-14`), `γ_back ∈ {0, 0.5, 1.0}` modulating coordinate-time clock `t(k)` on the shared circuit, dual Hermitian Jacobi + complex one-sided SVD tolerance `< 1e-12`.
  - Experiment 1C: Radial remnant cavity `L_cav ∈ {12, 18}`, exterior bath `L_ext = 110`, barrier `V_b = 1.45`, LDOS broadening `η = 0.012`.
  - Experiment 1D: 4D `B₄`-reduced Brillouin-zone grids `M ∈ {32, 48}`, `t ∈ {1, 2, 4, 6, 8}`, exact 4D 2-loop lattice vacuum sunset `Σ_x [G(x; m)]³` at `m = 0.50` (`m² = 0.25`) on periodic boxes `L ∈ {4, 12, 16, 20}` (triple-checked at `L = 4` against direct `O(L⁸)` double-momentum convolution and real-space Green's function equation), spherical partial waves `l ≤ 24` (`N_rad ∈ {112, 147}`), `25 ≤ l ≤ 96` (`N_rad ∈ {64, 84}`), Gauss-Legendre Euler-Maclaurin high-`l` band to `l_high ∈ {1400, 2200}` plus exact `l^{-3}(a ln l + b)` tail.
  - Experiment 2A: Conforming shape-regular 4D Kuhn-Freudenthal radial-dome orders `m ∈ {1, 2, 3, 4}` (`16 -> 4096` simplices, `0 -> 8 -> 40 -> 128` strictly interior radial dome DOFs solved on-shell `||∂S/∂ρ|| < 1e-11`, `0 -> 32 -> 120 -> 312` total fine vertices) with genuine Schur complement `H_eff = H_cc - H_cz H_zz^{-1} H_zc` at `K = 0.16174525` (`Λ = 3K` constant curvature and `Λ = 3K`, `weyl = 0.02` inhomogeneous star) paired with barycenter-only `1-5` Pachner control (`16 -> 2000` simplices, `weyl = 0.08`).
  - Experiment 2B: Curved `S⁴(K = 4s)` (radius `R = 1 / (2 √s)`) harmonic-map + antipodal-pair quartic (`κ₄ = 0.5`) gauge functional with unequal off-center weights, Gribov horizon bisection tolerance `1e-13` (`K_G = 4 s_G`), Bunch-Kaufman `1×1 + 2×2` symmetric `LDLᵀ` (`0` skipped pivots), `SO(5)`-shifted star + raw Gaussian-delta Faddeev-Popov gauge-orbit quadrature over `t ∈ [-0.24, +0.24]` (with/without `|det Δ_FP|` controls and post-horizon 3-copy signed vs unsigned audit).
  - Experiment 3: Zero Gaussian localization regulator (`α = 0`), exact 10-hinge Regge action Schlafli cross-check + aligned 10-hinge monodromy audit around `z_{A1} = 0.03495832` and `z_{V1} = 0.11916945` (avoiding `z_{tet1} = 0.07338554`), saddle-normalized `Z(Λ) = ∫ exp(I(z) - I(z_*)) dz` via adaptive RK4 steps `h ∈ {0.006, 0.003}` to `Re(I - I_*) ≤ -34` and 6-point Gauss-Legendre substeps on deformed contour `N ∈ {8, 16}`.

## Does Not Prove

- Does not prove a full non-perturbative continuum (`a -> 0`) 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.
- Does not derive full continuum dynamical Einstein-equation metric backreaction of an evaporating 4D Schwarzschild black hole from microscopic automaton rules (Experiment 1A uses an explicit finite-register area-energy bookkeeping law).
- Does not eliminate the finite-Weyl single-coupling residual floor at infinite refinement depth without adding higher-curvature or multi-edge perfect-action couplings (Experiment 2A demonstrates on-shell `12.134×` constant-curvature suppression and `13.398×` `weyl = 0.02` inhomogeneous suppression through `m = 4` while diagnosing `1-5` pancake collapse).
- Does not compute the full non-perturbative 2-loop quantum-gravity logarithmic entropy coefficient of a continuum black hole (Experiment 1D reports exact bare 4D lattice 1-loop tadpole and 2-loop figure-eight/vacuum-sunset `Σ_x [G(x; m)]³` finite-cutoff integrals alongside Sen 1-loop continuum coefficients).
- Does not solve the global multi-simplex Gribov copy problem across arbitrary many-vertex 4D simplicial complexes (Experiment 2B locates the exact discrete Gribov horizon and bifurcated copies for a single curved interior vertex star).
- Does not remove multi-dimensional Stokes-phenomenon crossings across arbitrary multi-modulus complexified Regge complexes (Experiment 3 demonstrates exact zero-regulator 2-sheeted continuation for the 1-modulus 16-cell Lorentzian causal diamond).
