# Many-Atom 3D D₄ Crystal Dynamics and Quadrupole FMM

## Overview

This module scales the 3D $`D_4`$ horosphere atomic physics of `multiscale-3d-d4-atoms-rust` up to thousands of interacting atoms ($`N = 2{,}048`$ face-centered cubic crystal, $`N = 2{,}047`$ vacancy crystal coupled to an 18-port hyperbolic bulk tree, and $`N = 4{,}096`$ ionic cluster) while preserving exact microscopic reversibility, exact Newton third-law force balance, and sub-picoscale energy conservation.

Every calculation is strictly deterministic (zero PRNGs, zero external Rust or TypeScript dependencies, `BTreeMap` serialization) and completes full generation in $`4.594 s`$ in release Rust.

## Epistemic Status and Provenance

| Tier | Claim or Mechanism | Status |
| --- | --- | --- |
| Tier A (Proven in Lean 4.35.0) | Exact all-time 0-bit reversibility of integer lifting-Verlet for arbitrary $`N`$, exact total momentum conservation from antisymmetric pair forces, multipole tail monotonicity ($`\theta^{(p+1)} / (1 - \theta)`$), $`4 L^3`$ FCC scaling and $`D_4`$ vs $`\mathbb{Z}^3`$ fourth-order isotropy, symplectic shear $`\det = 1`$ and $`O(N)`$ complexity separation | 5/5 constructive theorems in `Vibe.MultiscaleManyAtomD4CrystalAndFMM` (`0 sorry`, `0 axiom`) |
| Tier B (Verified Effective Bridge) | $`EFFECTIVE_{\mathrm{INTERATOMIC},\mathrm{BRIDGE}}`$ extracting a smooth $`C^2`$-tapered covalent Morse plus Pauli closed-shell triplet pair potential from the 3D $`D_4`$ horosphere $`H_2`$ eigenstates, evolved across $`N = 2{,}048`$ and $`N = 4{,}096`$ atoms | Verified across Rust, TypeScript parity ($`< 1 \times 10^{-10}`$), 10/10 live computational mutants, and `FNV-1a`-checked 3D browser snapshots |
| Tier C (Explicitly Open) | Direct Planck-tick $`U_*`$ evolution of 4,096 atoms (`direct_planck_tick_simulation: false`), ab initio derivation of continuum melting from $`U_*`$, and QCD confinement seam | Explicitly `false` in `epistemic_ledger` due to the $`3.51 \times 10^{76}`$-site Planck-to-Bohr volume ceiling |

## Rung 1 Bottom-Up Potential Extraction From 3D D₄ H₂ Eigenstates

The pair potential is fitted directly to the live `multiscale-3d-d4-atoms-rust` 3D $`D_4`$ horosphere $`H_2`$ singlet curve ($`E(H 1\,\mathrm{s}) = -1.027842586012365`$, $`D_e(H_2) = 0.08319399346900225`$) and Pauli triplet repulsion wall via Levenberg-Marquardt followed by exact full-Hessian Newton-Raphson polishing on $`\nabla L = 0`$. In `eval_raw`, the closed-shell Pauli wall adds $`w_P A_T \exp(-\beta_T r) (r_{\mathrm{eq}} / r)^4`$ ($`w_P = 0.14`$), where the $`(r_{\mathrm{eq}} / r)^4`$ factor stiffens the short-range core inside $`r < r_{\mathrm{eq}}`$ while leaving the equilibrium well depth governed by the singlet Morse curve. The reported directional bond anisotropy parameters `eta_d4_aniso` and `eta_z3_aniso` are diagnostic pass-throughs from `multiscale-3d-d4-atoms-rust` rather than inputs to the radial pair potential. A $`C^2`$ quintic taper terminates strictly after the 18-neighbor $`D_4`$ horosphere shell (12 FCC first neighbors plus 6 axial second neighbors, with the 24-site third shell strictly outside $`r_{\mathrm{cut}}`$):

| Observable | Value |
| --- | --- |
| Source atomic module | `multiscale-3d-d4-atoms-rust` (0 drift verified live) |
| Morse covalent depth $`D_e`$ | $`7.555081470097362 \times 10^{-2}`$ |
| Morse range parameter $`\alpha`$ | $`7.871109280003737 \times 10^{-1}`$ |
| Morse equilibrium spacing $`r_{\mathrm{eq}}`$ | 1.378154309814068 |
| Singlet curve fit RMS residual | $`1.085736807951639 \times 10^{-2}`$ |
| Pauli triplet amplitude $`A_T`$ and decay $`\beta_T`$ | 1.262331397170750 and 1.574961775513271 ($`w_P = 0.14`$) |
| Smooth $`C^2`$ taper onset $`r_{\mathrm{on}}`$ and cutoff $`r_{\mathrm{cut}}`$ | 1.722692887267585 and 2.177483809506228 |
| Equilibrium FCC nearest-neighbor spacing $`r_{\mathrm{nn}}`$ | 1.309403151634607 ($`a_{\mathrm{fcc}} = 1.851775695655735`$) |
| Cohesive energy per atom `E_coh` | $`-4.544446060688782 \times 10^{-1}`$ |
| Directional bond isotropy gain $`D_4`$ over $`\mathbb{Z}^3`$ ($`R = 3`$ and `[110]`) | $`11.097\times`$ and $`7.293\times`$ |

## Rung 2 Genuine O(N) 3D Cartesian Quadrupole Octree FMM

Long-range ionic interactions across $`N = 64`$ to 4,096 atoms are evaluated with an unrolled 3D Cartesian dual-tree Fast Multipole solver carrying monopole ($`M`$), dipole ($`D_a`$), and traceless symmetric quadrupole ($`Q_{ab}`$) moments alongside third-order local tensors ($`L_1, L_2, L_3`$). Because both the dual-tree multipole acceptance criterion ($`(s_A + s_B)/2 < \theta |c_A - c_B|`$) and the $`p = 2`$ Cartesian `M2L` truncation are strictly symmetric under swapping cells $`A`$ and $`B`$, every `M2L` pair satisfies $`F_{AB} + F_{BA} = 0`$ algebraically (`max_m2l_pair_asymmetry ≤ 3.51e-16` with zero post-hoc recoil redistribution), guaranteeing exact Newton third-law total force conservation ($`|\sum_i F_i| < 2.2 \times 10^{-13}`$). Replacing this symmetric dual-tree walk with one-way particle-cell Barnes-Hut (`asymmetric_barnes_hut_breaks_third_law`, Mutant `M04`) immediately breaks $`|\sum_i F_i| < 1 \times 10^{-12}`$.

### Multipole Order and Opening-Angle Convergence

| $`N`$ | Opening Angle $`\theta`$ | Exact $`\theta = 0`$ Error | Monopole ($`l = 0`$) Error | Quadrupole ($`l \le 2`$) Error | Quad Over Mono Gain | Max `M2L` Pair Asymmetry | Net Force $`\vert \sum F_i\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 256 | 0.75 | $`6.18 \times 10^{-16}`$ | $`4.017 \times 10^{-1}`$ | $`2.144 \times 10^{-1}`$ | $`1.87\times`$ | $`2.48 \times 10^{-16}`$ | $`4.10 \times 10^{-15}`$ |
| 256 | 0.55 | $`6.18 \times 10^{-16}`$ | $`2.253 \times 10^{-1}`$ | $`4.466 \times 10^{-2}`$ | $`5.04\times`$ | $`5.59 \times 10^{-17}`$ | $`6.58 \times 10^{-15}`$ |
| 256 | 0.40 | $`6.18 \times 10^{-16}`$ | $`1.382 \times 10^{-1}`$ | $`1.375 \times 10^{-2}`$ | $`10.06\times`$ | $`1.44 \times 10^{-17}`$ | $`6.07 \times 10^{-15}`$ |
| 1,024 | 0.75 | $`1.23 \times 10^{-15}`$ | $`4.267 \times 10^{-1}`$ | $`2.316 \times 10^{-1}`$ | $`1.84\times`$ | $`3.51 \times 10^{-16}`$ | $`1.28 \times 10^{-14}`$ |
| 1,024 | 0.55 | $`1.23 \times 10^{-15}`$ | $`1.941 \times 10^{-1}`$ | $`3.112 \times 10^{-2}`$ | $`6.24\times`$ | $`8.78 \times 10^{-17}`$ | $`2.95 \times 10^{-14}`$ |
| 1,024 | 0.40 | $`1.23 \times 10^{-15}`$ | $`8.164 \times 10^{-2}`$ | $`5.703 \times 10^{-3}`$ | $`14.31\times`$ | $`2.19 \times 10^{-17}`$ | $`2.23 \times 10^{-14}`$ |

### O(N) vs O(N²) Scaling Benchmark at Quadrupole Order

Evaluated at opening angle $`\theta = 0.55`$ with multipole order $`l \le 2`$:

| Atoms $`N`$ | FMM Time (ms) | Direct $`O(N^2)`$ Time (ms) | Speedup | Relative $`L_2`$ Error | `M2L` Pairs | `P2P` Pairs | Direct Pairs | Net Force $`\vert \sum F_i\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 64 | 0.011 | 0.004 | $`0.34\times`$ | $`3.29 \times 10^{-16}`$ | 0 | 2,016 | 2,016 | $`2.93 \times 10^{-15}`$ |
| 256 | 0.065 | 0.093 | $`1.42\times`$ | $`4.47 \times 10^{-2}`$ | 848 | 7,872 | 32,640 | $`6.58 \times 10^{-15}`$ |
| 512 | 0.154 | 0.440 | $`2.85\times`$ | $`2.80 \times 10^{-2}`$ | 2,124 | 17,344 | 130,816 | $`1.17 \times 10^{-14}`$ |
| 1,024 | 0.350 | 1.018 | $`2.91\times`$ | $`4.43 \times 10^{-2}`$ | 5,280 | 38,208 | 523,776 | $`2.13 \times 10^{-14}`$ |
| 2,048 | 0.852 | 4.354 | $`5.11\times`$ | $`4.13 \times 10^{-2}`$ | 13,160 | 84,160 | 2,096,128 | $`4.24 \times 10^{-14}`$ |
| 4,096 | 2.062 | 20.297 | $`9.84\times`$ | $`3.90 \times 10^{-2}`$ | 28,884 | 176,064 | 8,386,560 | $`2.14 \times 10^{-13}`$ |

## Rung 3 Macroscopic Emergent Crystal Physics

### Bit-Exact Reversible Integer Lifting-Verlet

On an $`8 \times 8 \times 8 \times 4 = 2{,}048`$-atom periodic $`D_4`$-FCC crystal (12,288 quantized `i64` phase-space coordinates at scale $`10^9`$), a central acoustic shockwave is integrated forward for $`T = 120`$ steps ($`dt = 0.06`$) using exact integer lifting ($`v \leftarrow v + F_{\mathrm{int}}(x)`$, $`x \leftarrow x + v`$) and then inverted backward for $`T = 120`$ steps ($`x \leftarrow x - v`$, $`v \leftarrow v - F_{\mathrm{int}}(x)`$). Evaluating kinetic energy at synchronized velocity-Verlet midpoint velocities $`v_{\mathrm{sync}} = (v_{\mathrm{prev}} + v_{\mathrm{next}}) / 2`$ yields a symplectic shadow-Hamiltonian energy ripple of 0.59% (`rel_energy_ripple = 5.898e-3`). Pre-wrap time-of-flight longitudinal wavefront probes inside $`r < L/2 = 7.407`$ along `[100]`, `[110]`, and `[111]` measure dynamic sound speeds 2.410, 1.764, and 1.721 ($`wavefront_{\mathrm{anisotropy}} = 0.400`$), consistent with the continuum Christoffel hierarchy of Rung 3B ($`2.603 > 2.122 > 1.936`$, anisotropy 0.345):

| Diagnostic | Exact Lifting-Verlet | Damped Negative Control |
| --- | --- | --- |
| Maximum position return error (12,288 coords) | 0 | 445,097 |
| Maximum velocity return error (12,288 coords) | 0 | 3,141,662 |
| Maximum integer linear momentum drift | 0 | non-conservative |
| Synchronized symplectic energy ripple | 0.59% ($`5.898 \times 10^{-3}`$) | dissipative |

### Born-Huang Elasticity and Acoustic Isotropy

Computing the exact Born-Huang elastic moduli ($`C_{11}, C_{12}, C_{44}`$) and Christoffel longitudinal sound speeds along `[100]`, `[110]`, and `[111]` confirms that the $`D_4`$-projected FCC crystal is mechanically Born-stable ($`C_{11} = 4.2676`$, $`C_{12} = C_{44} = 0.4688`$, tetragonal shear $`(C_{11} - C_{12})/2 = 1.8994`$, longitudinal anisotropy 0.3447). On $`D_4`$-FCC, the $`C^2`$ quintic taper on $`[r_{\mathrm{on}}, r_{\mathrm{cut}}]`$ adds 3.3300 to $`C_{11}`$ from the 6 axial second neighbors at $`r_2 = a_{\mathrm{fcc}}`$ relative to the 0.9376 contribution of the 12 first neighbors at $`r_1 = r_{\mathrm{nn}}`$, yielding Zener anisotropy ratio $`A = 2 C_{44} / (C_{11} - C_{12}) = 0.2468`$.

Evaluating the equal-density $`\mathbb{Z}^3`$ simple-cubic lattice consistently at its actual spacing $`a_{\mathrm{sc}} = \Omega_0^{(1/3)} = 1.1665`$ shows Born shear instability under both conventions:
1. Full-$`r_{\mathrm{cut}}`$ $`\mathbb{Z}^3`$-SC under the exact same pair potential and cutoff $`r_{\mathrm{cut}} = 2.1775`$ gives $`C_{11} = 0.2143`$ and $`C_{12} = C_{44} = -1.5895 < 0`$ (`z3_full_rcut_born_stable = false`).
2. The 6-NN axial graph-stencil $`\mathbb{Z}^3`$ limit evaluated consistently at $`a_{\mathrm{sc}}`$ gives $`C_{11} = 1.6644`$ and $`C_{12} = C_{44} = 0`$ (`z3_born_stable = false`, longitudinal anisotropy 0.7321), yielding a $`2.124\times`$ elastic isotropy gain for $`D_4`$-FCC.

### Solid-to-Liquid Melting Transition

Thermalizing the 2,048-atom crystal at low kinetic energy ($`v_{\mathrm{solid}} = \sqrt{0.04 D_e}`$) versus high kinetic energy ($`v_{\mathrm{liquid}} = \sqrt{3.40 D_e}`$) drives a sharp solid-to-liquid melting transition while the MS1 Pauli repulsive core maintains exact $`g(r) = 0`$ exclusion for $`r < 0.65`$. In the melted liquid state, $`\delta_L`$ measures the late-half diffusive RMS displacement over the run rather than a static equilibrium oscillation amplitude:

| Phase Observable ($`N = 2{,}048`$) | Crystalline Solid | Melted Liquid | Contrast Ratio |
| --- | --- | --- | --- |
| Lindemann RMS displacement $`\delta_L`$ | 0.01979 | 1.17525 | $`59.39\times`$ |
| First-shell `g(r)` peak height | 12.1707 | 1.3711 | $`8.88\times`$ drop |

### Vacancy Crystal Coupled to an 18-Port Hyperbolic Bulk Heat Sink

Removing the central atom produces an $`N = 2{,}047`$ vacancy crystal whose 12 nearest neighbors relax inward by 0.01685 lattice units. Coupling only the genuine outer monolayer surface shell ($`shell_{\mathrm{band}} = 0.25 a_{\mathrm{fcc}}`$ across the 6 outer crystal faces, $`676 / 2{,}047 = 33.02\%`$ of atoms) via orthogonal Givens rotations ($`\theta = 0.45`$) to 18-branching Crank-Nicolson radial bulk trees while integrating the nonlinear crystal with an exact Gonzalez discrete-gradient integrator ($`dt = 0.08`$, $`steps = 60`$) compares three exact energy-conserving controls side by side:

| Control ($`N = 2{,}047`$, $`steps = 60`$, $`dt = 0.08`$) | Surface Coupling | Depth $`D`$ | Revival Time `t_revival` | Max $`\vert \Delta E\vert`$ | Late Husk KE | Absorbed Fraction |
| --- | --- | --- | --- | --- | --- | --- |
| Deep 18-port hyperbolic bulk | 676 atoms (33.02%), $`\theta = 0.45`$ | 80 | 99.87 steps ($`> 60`$) | $`6.217 \times 10^{-14}`$ | 3.0218 | 76.14% |
| Equal-coupling short reflecting cavity | 676 atoms (33.02%), $`\theta = 0.45`$ | 8 | 9.99 steps ($`<< 60`$) | $`8.171 \times 10^{-14}`$ | 7.8736 | 38.61% |
| Disconnected reflecting box | 0 atoms, $`\theta = 0`$ | 0 | closed | $`6.750 \times 10^{-14}`$ | 12.0883 | 0.00% |

Past the short cavity's revival horizon ($`t_{\mathrm{revival},\mathrm{cavity}} = 9.99`$ steps vs $`steps = 60`$), the deep hyperbolic bulk suppresses late-time husk kinetic energy by $`2.606\times`$ relative to the equal-coupling short reflecting-bulk control and by $`4.000\times`$ relative to the disconnected reflecting box, with all three trajectories conserving total energy to $`< 1 \times 10^{-13}`$.

## Rung 4 Zero-CDN Interactive 3D Browser Visualizer

The standalone browser instrument `view/multiscale-many-atom-d4-playground.html` (`225.5 KB`, zero external CDN links or scripts, HiDPI `devicePixelRatio` backing-store scaling) embeds all four `FNV-1a`-verified quantized Rust trajectories ($`crystal_{\mathrm{frames}} = 6aa6ca97103abe3a`$, $`sink_{\mathrm{frames}} = 8415802abec28752`$, $`liquid_{\mathrm{frame}} = f7b235bc16182026`$, $`cluster = 3a8983971e025a2b`$), the exact 676-atom coupled surface boundary mask, 25 hierarchical FMM octree boxes, `g(r)` curves, three-control bulk-sink energy traces with revival marker, and $`O(N)`$ scaling metrics with live 4/4 browser-side `FNV-1a` verification, drag-orbit 3D rendering, forward-plus-rewind scrubbing, and an interactive octree wireframe toggle.

## Reproduction Commands

```sh
elan run leanprover/lean4:v4.35.0 lake --dir code/proof build Vibe.MultiscaleManyAtomD4CrystalAndFMM
cargo test --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml
cargo test --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml --release
cargo run --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml --release -- --mode full
./node_modules/.bin/tsc --noEmit -p tsconfig.check.json
./node_modules/.bin/tsx --no-warnings=ExperimentalWarning test/verify/multiscale-many-atom-d4-crystal-and-fmm.ts
```
