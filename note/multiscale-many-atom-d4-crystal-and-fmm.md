# Many-Atom 3D D₄ Crystal Dynamics and Quadrupole FMM

## Overview

This module scales the 3D `D₄` horosphere atomic physics of `multiscale-3d-d4-atoms-rust` up to thousands of interacting atoms (`N = 2,048` face-centered cubic crystal, `N = 2,047` vacancy crystal coupled to an `18`-port hyperbolic bulk tree, and `N = 4,096` ionic cluster) while preserving exact microscopic reversibility, exact Newton third-law force balance, and sub-picoscale energy conservation.

Every calculation is strictly deterministic (zero PRNGs, zero external Rust or TypeScript dependencies, `BTreeMap` serialization) and completes full generation in `4.594 s` in release Rust.

## Epistemic Status and Provenance

| Tier | Claim or Mechanism | Status |
| --- | --- | --- |
| Tier A (Proven in Lean 4.35.0) | Exact all-time `0`-bit reversibility of integer lifting-Verlet for arbitrary `N`, exact total momentum conservation from antisymmetric pair forces, multipole tail monotonicity (`θ^(p+1) / (1 − θ)`), `4 L³` FCC scaling and `D₄` vs `ℤ³` fourth-order isotropy, symplectic shear `det = 1` and `O(N)` complexity separation | `5/5` constructive theorems in `Vibe.MultiscaleManyAtomD4CrystalAndFMM` (`0 sorry`, `0 axiom`) |
| Tier B (Verified Effective Bridge) | `EFFECTIVE_INTERATOMIC_BRIDGE` extracting a smooth `C²`-tapered covalent Morse plus Pauli closed-shell triplet pair potential from the 3D `D₄` horosphere `H₂` eigenstates, evolved across `N = 2,048` and `N = 4,096` atoms | Verified across Rust, TypeScript parity (`< 1e-10`), `10/10` live computational mutants, and `FNV-1a`-checked 3D browser snapshots |
| Tier C (Explicitly Open) | Direct Planck-tick `U_*` evolution of `4,096` atoms (`direct_planck_tick_simulation: false`), ab initio derivation of continuum melting from `U_*`, and QCD confinement seam | Explicitly `false` in `epistemic_ledger` due to the `3.51e76`-site Planck-to-Bohr volume ceiling |

## Rung 1 Bottom-Up Potential Extraction From 3D D₄ H₂ Eigenstates

The pair potential is fitted directly to the live `multiscale-3d-d4-atoms-rust` 3D `D₄` horosphere `H₂` singlet curve (`E(H 1s) = −1.027842586012365`, `D_e(H₂) = 0.08319399346900225`) and Pauli triplet repulsion wall via Levenberg-Marquardt followed by exact full-Hessian Newton-Raphson polishing on `∇L = 0`. In `eval_raw`, the closed-shell Pauli wall adds `w_P A_T exp(−β_T r) (r_eq / r)⁴` (`w_P = 0.14`), where the `(r_eq / r)⁴` factor stiffens the short-range core inside `r < r_eq` while leaving the equilibrium well depth governed by the singlet Morse curve. The reported directional bond anisotropy parameters `eta_d4_aniso` and `eta_z3_aniso` are diagnostic pass-throughs from `multiscale-3d-d4-atoms-rust` rather than inputs to the radial pair potential. A `C²` quintic taper terminates strictly after the `18`-neighbor `D₄` horosphere shell (`12` FCC first neighbors plus `6` axial second neighbors, with the `24`-site third shell strictly outside `r_cut`):

| Observable | Value |
| --- | --- |
| Source atomic module | `multiscale-3d-d4-atoms-rust` (`0` drift verified live) |
| Morse covalent depth `D_e` | `7.555081470097362e-2` |
| Morse range parameter `α` | `7.871109280003737e-1` |
| Morse equilibrium spacing `r_eq` | `1.378154309814068` |
| Singlet curve fit RMS residual | `1.085736807951639e-2` |
| Pauli triplet amplitude `A_T` and decay `β_T` | `1.262331397170750` and `1.574961775513271` (`w_P = 0.14`) |
| Smooth `C²` taper onset `r_on` and cutoff `r_cut` | `1.722692887267585` and `2.177483809506228` |
| Equilibrium FCC nearest-neighbor spacing `r_nn` | `1.309403151634607` (`a_fcc = 1.851775695655735`) |
| Cohesive energy per atom `E_coh` | `−4.544446060688782e-1` |
| Directional bond isotropy gain `D₄` over `ℤ³` (`R = 3` and `[110]`) | `11.097×` and `7.293×` |

## Rung 2 Genuine O(N) 3D Cartesian Quadrupole Octree FMM

Long-range ionic interactions across `N = 64` to `4,096` atoms are evaluated with an unrolled 3D Cartesian dual-tree Fast Multipole solver carrying monopole (`M`), dipole (`D_a`), and traceless symmetric quadrupole (`Q_{ab}`) moments alongside third-order local tensors (`L_1, L_2, L_3`). Because both the dual-tree multipole acceptance criterion (`(s_A + s_B)/2 < θ |c_A − c_B|`) and the `p = 2` Cartesian `M2L` truncation are strictly symmetric under swapping cells `A` and `B`, every `M2L` pair satisfies `F_{AB} + F_{BA} = 0` algebraically (`max_m2l_pair_asymmetry ≤ 3.51e-16` with zero post-hoc recoil redistribution), guaranteeing exact Newton third-law total force conservation (`|∑_i F_i| < 2.2e-13`). Replacing this symmetric dual-tree walk with one-way particle-cell Barnes-Hut (`asymmetric_barnes_hut_breaks_third_law`, Mutant `M04`) immediately breaks `|∑_i F_i| < 1e-12`.

### Multipole Order and Opening-Angle Convergence

| `N` | Opening Angle `θ` | Exact `θ = 0` Error | Monopole (`l = 0`) Error | Quadrupole (`l ≤ 2`) Error | Quad Over Mono Gain | Max `M2L` Pair Asymmetry | Net Force `|∑ F_i|` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `256` | `0.75` | `6.18e-16` | `4.017e-1` | `2.144e-1` | `1.87×` | `2.48e-16` | `4.10e-15` |
| `256` | `0.55` | `6.18e-16` | `2.253e-1` | `4.466e-2` | `5.04×` | `5.59e-17` | `6.58e-15` |
| `256` | `0.40` | `6.18e-16` | `1.382e-1` | `1.375e-2` | `10.06×` | `1.44e-17` | `6.07e-15` |
| `1,024` | `0.75` | `1.23e-15` | `4.267e-1` | `2.316e-1` | `1.84×` | `3.51e-16` | `1.28e-14` |
| `1,024` | `0.55` | `1.23e-15` | `1.941e-1` | `3.112e-2` | `6.24×` | `8.78e-17` | `2.95e-14` |
| `1,024` | `0.40` | `1.23e-15` | `8.164e-2` | `5.703e-3` | `14.31×` | `2.19e-17` | `2.23e-14` |

### O(N) vs O(N²) Scaling Benchmark at Quadrupole Order

Evaluated at opening angle `θ = 0.55` with multipole order `l ≤ 2`:

| Atoms `N` | FMM Time (ms) | Direct `O(N²)` Time (ms) | Speedup | Relative `L₂` Error | `M2L` Pairs | `P2P` Pairs | Direct Pairs | Net Force `|∑ F_i|` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `64` | `0.011` | `0.004` | `0.34×` | `3.29e-16` | `0` | `2,016` | `2,016` | `2.93e-15` |
| `256` | `0.065` | `0.093` | `1.42×` | `4.47e-2` | `848` | `7,872` | `32,640` | `6.58e-15` |
| `512` | `0.154` | `0.440` | `2.85×` | `2.80e-2` | `2,124` | `17,344` | `130,816` | `1.17e-14` |
| `1,024` | `0.350` | `1.018` | `2.91×` | `4.43e-2` | `5,280` | `38,208` | `523,776` | `2.13e-14` |
| `2,048` | `0.852` | `4.354` | `5.11×` | `4.13e-2` | `13,160` | `84,160` | `2,096,128` | `4.24e-14` |
| `4,096` | `2.062` | `20.297` | `9.84×` | `3.90e-2` | `28,884` | `176,064` | `8,386,560` | `2.14e-13` |

## Rung 3 Macroscopic Emergent Crystal Physics

### Bit-Exact Reversible Integer Lifting-Verlet

On an `8 × 8 × 8 × 4 = 2,048`-atom periodic `D₄`-FCC crystal (`12,288` quantized `i64` phase-space coordinates at scale `10⁹`), a central acoustic shockwave is integrated forward for `T = 120` steps (`dt = 0.06`) using exact integer lifting (`v ← v + F_int(x)`, `x ← x + v`) and then inverted backward for `T = 120` steps (`x ← x − v`, `v ← v − F_int(x)`). Evaluating kinetic energy at synchronized velocity-Verlet midpoint velocities `v_sync = (v_prev + v_next) / 2` yields a symplectic shadow-Hamiltonian energy ripple of `0.59%` (`rel_energy_ripple = 5.898e-3`). Pre-wrap time-of-flight longitudinal wavefront probes inside `r < L/2 = 7.407` along `[100]`, `[110]`, and `[111]` measure dynamic sound speeds `2.410`, `1.764`, and `1.721` (`wavefront_anisotropy = 0.400`), consistent with the continuum Christoffel hierarchy of Rung 3B (`2.603 > 2.122 > 1.936`, anisotropy `0.345`):

| Diagnostic | Exact Lifting-Verlet | Damped Negative Control |
| --- | --- | --- |
| Maximum position return error (`12,288` coords) | `0` | `445,097` |
| Maximum velocity return error (`12,288` coords) | `0` | `3,141,662` |
| Maximum integer linear momentum drift | `0` | non-conservative |
| Synchronized symplectic energy ripple | `0.59%` (`5.898e-3`) | dissipative |

### Born-Huang Elasticity and Acoustic Isotropy

Computing the exact Born-Huang elastic moduli (`C_11, C_12, C_44`) and Christoffel longitudinal sound speeds along `[100]`, `[110]`, and `[111]` confirms that the `D₄`-projected FCC crystal is mechanically Born-stable (`C_11 = 4.2676`, `C_12 = C_44 = 0.4688`, tetragonal shear `(C_11 − C_12)/2 = 1.8994`, longitudinal anisotropy `0.3447`). On `D₄`-FCC, the `C²` quintic taper on `[r_on, r_cut]` adds `3.3300` to `C_11` from the `6` axial second neighbors at `r_2 = a_fcc` relative to the `0.9376` contribution of the `12` first neighbors at `r_1 = r_nn`, yielding Zener anisotropy ratio `A = 2 C_44 / (C_11 − C_12) = 0.2468`.

Evaluating the equal-density `ℤ³` simple-cubic lattice consistently at its actual spacing `a_sc = Ω₀^(1/3) = 1.1665` shows Born shear instability under both conventions:
1. Full-`r_cut` `ℤ³`-SC under the exact same pair potential and cutoff `r_cut = 2.1775` gives `C_11 = 0.2143` and `C_12 = C_44 = −1.5895 < 0` (`z3_full_rcut_born_stable = false`).
2. The `6`-NN axial graph-stencil `ℤ³` limit evaluated consistently at `a_sc` gives `C_11 = 1.6644` and `C_12 = C_44 = 0` (`z3_born_stable = false`, longitudinal anisotropy `0.7321`), yielding a `2.124×` elastic isotropy gain for `D₄`-FCC.

### Solid-to-Liquid Melting Transition

Thermalizing the `2,048`-atom crystal at low kinetic energy (`v_solid = √(0.04 D_e)`) versus high kinetic energy (`v_liquid = √(3.40 D_e)`) drives a sharp solid-to-liquid melting transition while the MS1 Pauli repulsive core maintains exact `g(r) = 0` exclusion for `r < 0.65`. In the melted liquid state, `δ_L` measures the late-half diffusive RMS displacement over the run rather than a static equilibrium oscillation amplitude:

| Phase Observable (`N = 2,048`) | Crystalline Solid | Melted Liquid | Contrast Ratio |
| --- | --- | --- | --- |
| Lindemann RMS displacement `δ_L` | `0.01979` | `1.17525` | `59.39×` |
| First-shell `g(r)` peak height | `12.1707` | `1.3711` | `8.88×` drop |

### Vacancy Crystal Coupled to an 18-Port Hyperbolic Bulk Heat Sink

Removing the central atom produces an `N = 2,047` vacancy crystal whose `12` nearest neighbors relax inward by `0.01685` lattice units. Coupling only the genuine outer monolayer surface shell (`shell_band = 0.25 a_fcc` across the `6` outer crystal faces, `676 / 2,047 = 33.02%` of atoms) via orthogonal Givens rotations (`θ = 0.45`) to `18`-branching Crank-Nicolson radial bulk trees while integrating the nonlinear crystal with an exact Gonzalez discrete-gradient integrator (`dt = 0.08`, `steps = 60`) compares three exact energy-conserving controls side by side:

| Control (`N = 2,047`, `steps = 60`, `dt = 0.08`) | Surface Coupling | Depth `D` | Revival Time `t_revival` | Max `|ΔE|` | Late Husk KE | Absorbed Fraction |
| --- | --- | --- | --- | --- | --- | --- |
| Deep `18`-port hyperbolic bulk | `676` atoms (`33.02%`), `θ = 0.45` | `80` | `99.87` steps (`> 60`) | `6.217e-14` | `3.0218` | `76.14%` |
| Equal-coupling short reflecting cavity | `676` atoms (`33.02%`), `θ = 0.45` | `8` | `9.99` steps (`<< 60`) | `8.171e-14` | `7.8736` | `38.61%` |
| Disconnected reflecting box | `0` atoms, `θ = 0` | `0` | closed | `6.750e-14` | `12.0883` | `0.00%` |

Past the short cavity's revival horizon (`t_revival_cavity = 9.99` steps vs `steps = 60`), the deep hyperbolic bulk suppresses late-time husk kinetic energy by `2.606×` relative to the equal-coupling short reflecting-bulk control and by `4.000×` relative to the disconnected reflecting box, with all three trajectories conserving total energy to `< 1e-13`.

## Rung 4 Zero-CDN Interactive 3D Browser Visualizer

The standalone browser instrument `view/multiscale-many-atom-d4-playground.html` (`225.5 KB`, zero external CDN links or scripts, HiDPI `devicePixelRatio` backing-store scaling) embeds all four `FNV-1a`-verified quantized Rust trajectories (`crystal_frames = 6aa6ca97103abe3a`, `sink_frames = 8415802abec28752`, `liquid_frame = f7b235bc16182026`, `cluster = 3a8983971e025a2b`), the exact `676`-atom coupled surface boundary mask, `25` hierarchical FMM octree boxes, `g(r)` curves, three-control bulk-sink energy traces with revival marker, and `O(N)` scaling metrics with live `4/4` browser-side `FNV-1a` verification, drag-orbit 3D rendering, forward-plus-rewind scrubbing, and an interactive octree wireframe toggle.

## Reproduction Commands

```sh
elan run leanprover/lean4:v4.35.0 lake --dir code/proof build Vibe.MultiscaleManyAtomD4CrystalAndFMM
cargo test --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml
cargo test --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml --release
cargo run --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml --release -- --mode full
./node_modules/.bin/tsc --noEmit -p tsconfig.check.json
./node_modules/.bin/tsx --no-warnings=ExperimentalWarning test/verify/multiscale-many-atom-d4-crystal-and-fmm.ts
```
