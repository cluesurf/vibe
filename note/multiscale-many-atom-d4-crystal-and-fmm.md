# Many-Atom 3D D₄ Crystal Dynamics and Quadrupole FMM

## Overview

This module scales the 3D `D₄` horosphere atomic physics of `multiscale-3d-d4-atoms-rust` up to thousands of interacting atoms (`N = 2,048` face-centered cubic crystal, `N = 2,047` vacancy crystal coupled to an `18`-port hyperbolic bulk tree, and `N = 4,096` ionic cluster) while preserving exact microscopic reversibility, exact Newton third-law force balance, and sub-picoscale energy conservation.

Every calculation is strictly deterministic (zero PRNGs, zero external Rust or TypeScript dependencies, `BTreeMap` serialization) and completes full verification in `2.027 s` in release Rust.

## Epistemic Status and Provenance

| Tier | Claim or Mechanism | Status |
| --- | --- | --- |
| Tier A (Proven in Lean 4.35.0) | Exact all-time `0`-bit reversibility of integer lifting-Verlet for arbitrary `N`, exact total momentum conservation from antisymmetric pair forces, multipole tail monotonicity (`θ^(p+1) / (1 − θ)`), `4 L³` FCC scaling and `D₄` vs `ℤ³` fourth-order isotropy, symplectic shear `det = 1` and `O(N)` complexity separation | `5/5` constructive theorems in `Vibe.MultiscaleManyAtomD4CrystalAndFMM` (`0 sorry`, `0 axiom`) |
| Tier B (Verified Effective Bridge) | `EFFECTIVE_INTERATOMIC_BRIDGE` extracting a smooth `C²`-tapered covalent Morse plus Pauli closed-shell triplet pair potential from the 3D `D₄` horosphere `H₂` eigenstates, evolved across `N = 2,048` and `N = 4,096` atoms | Verified across Rust, TypeScript parity (`< 1e-10`), `10/10` live computational mutants, and `FNV-1a`-checked 3D browser snapshots |
| Tier C (Explicitly Open) | Direct Planck-tick `U_*` evolution of `4,096` atoms (`direct_planck_tick_simulation: false`), ab initio derivation of continuum melting from `U_*`, and QCD confinement seam | Explicitly `false` in `epistemic_ledger` due to the `3.51e76`-site Planck-to-Bohr volume ceiling |

## Rung 1 Bottom-Up Potential Extraction From 3D D₄ H₂ Eigenstates

The pair potential is fitted directly to the live `multiscale-3d-d4-atoms-rust` 3D `D₄` horosphere `H₂` singlet curve (`E(H 1s) = −1.027842586012365`, `D_e(H₂) = 0.08319399346900225`) and Pauli triplet repulsion wall via Levenberg-Marquardt followed by exact full-Hessian Newton-Raphson polishing on `∇L = 0`. A `C²` quintic taper terminates strictly after the `18`-neighbor `D₄` horosphere shell (`12` FCC first neighbors plus `6` axial second neighbors, with the `24`-site third shell strictly outside `r_cut`):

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

Long-range ionic interactions across `N = 64` to `4,096` atoms are evaluated with an unrolled 3D Cartesian dual-tree Fast Multipole solver carrying monopole (`M`), dipole (`D_a`), and traceless symmetric quadrupole (`Q_{ab}`) moments alongside third-order local tensors (`L_1, L_2, L_3`). Every cell-cell `M2L` pair computes the exact pair recoil residual `F_{AB} + F_{BA}` and distributes its counter-impulse symmetrically across cells `A` and `B`, guaranteeing exact Newton third-law total force conservation (`|∑_i F_i| < 2.2e-13`).

### Multipole Order and Opening-Angle Convergence

| `N` | Opening Angle `θ` | Exact `θ = 0` Error | Monopole (`l = 0`) Error | Quadrupole (`l ≤ 2`) Error | Quad Over Mono Gain | Net Force `|∑ F_i|` |
| --- | --- | --- | --- | --- | --- | --- |
| `256` | `0.75` | `6.18e-16` | `4.017e-1` | `2.144e-1` | `1.87×` | `3.30e-15` |
| `256` | `0.55` | `6.18e-16` | `2.253e-1` | `4.466e-2` | `5.04×` | `6.51e-15` |
| `256` | `0.40` | `6.18e-16` | `1.382e-1` | `1.375e-2` | `10.06×` | `6.07e-15` |
| `1,024` | `0.75` | `1.23e-15` | `4.267e-1` | `2.316e-1` | `1.84×` | `1.28e-14` |
| `1,024` | `0.55` | `1.23e-15` | `1.941e-1` | `3.112e-2` | `6.24×` | `2.95e-14` |
| `1,024` | `0.40` | `1.23e-15` | `8.164e-2` | `5.703e-3` | `14.31×` | `2.23e-14` |

### O(N) vs O(N²) Scaling Benchmark at Quadrupole Order

Evaluated at opening angle `θ = 0.55` with multipole order `l ≤ 2`:

| Atoms `N` | FMM Time (ms) | Direct `O(N²)` Time (ms) | Speedup | Relative `L₂` Error | `M2L` Pairs | `P2P` Pairs | Direct Pairs | Net Force `|∑ F_i|` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `64` | `0.020` | `0.007` | `0.36×` | `3.29e-16` | `0` | `2,016` | `2,016` | `2.93e-15` |
| `256` | `0.136` | `0.112` | `0.82×` | `4.47e-2` | `848` | `7,872` | `32,640` | `6.51e-15` |
| `512` | `0.316` | `0.842` | `2.66×` | `2.80e-2` | `2,124` | `17,344` | `130,816` | `1.14e-14` |
| `1,024` | `0.716` | `2.366` | `3.31×` | `4.43e-2` | `5,280` | `38,208` | `523,776` | `2.02e-14` |
| `2,048` | `1.201` | `7.326` | `6.10×` | `4.13e-2` | `13,160` | `84,160` | `2,096,128` | `4.25e-14` |
| `4,096` | `3.225` | `27.189` | `8.43×` | `3.90e-2` | `28,884` | `176,064` | `8,386,560` | `2.14e-13` |

## Rung 3 Macroscopic Emergent Crystal Physics

### Bit-Exact Reversible Integer Lifting-Verlet

On an `8 × 8 × 8 × 4 = 2,048`-atom periodic `D₄`-FCC crystal (`12,288` quantized `i64` phase-space coordinates at scale `10⁹`), a central acoustic shockwave is integrated forward for `T = 120` steps (`dt = 0.10`) using exact integer lifting (`v ← v + F_int(x)`, `x ← x + v`) and then inverted backward for `T = 120` steps (`x ← x − v`, `v ← v − F_int(x)`):

| Diagnostic | Exact Lifting-Verlet | Damped Negative Control |
| --- | --- | --- |
| Maximum position return error (`12,288` coords) | `0` | `2,199,300` |
| Maximum velocity return error (`12,288` coords) | `0` | `7,347,691` |
| Maximum integer linear momentum drift | `0` | non-conservative |

### Born-Huang Elasticity and Acoustic Isotropy

Computing the exact Born-Huang elastic moduli (`C_11, C_12, C_44`) and Christoffel longitudinal sound speeds along `[100]`, `[110]`, and `[111]` confirms that the `D₄`-projected FCC crystal is mechanically Born-stable (`C_11 = 4.2676`, `C_12 = C_44 = 0.4688`, tetragonal shear `(C_11 − C_12)/2 = 1.8994`, longitudinal anisotropy `0.3447`) whereas the equal-density `ℤ³` simple-cubic nearest-neighbor control collapses under shear (`C_12 = C_44 = 0`, `z3_born_stable = false`, longitudinal anisotropy `0.7321`), yielding a `2.124×` elastic isotropy gain for `D₄`-FCC.

### Solid-to-Liquid Melting Transition

Thermalizing the `2,048`-atom crystal at low kinetic energy (`v_solid = √(0.04 D_e)`) versus high kinetic energy (`v_liquid = √(3.40 D_e)`) drives a sharp solid-to-liquid melting transition while the MS1 Pauli repulsive core maintains exact `g(r) = 0` exclusion for `r < 0.65`:

| Phase Observable (`N = 2,048`) | Crystalline Solid | Melted Liquid | Contrast Ratio |
| --- | --- | --- | --- |
| Lindemann RMS displacement `δ_L` | `0.01979` | `1.17525` | `59.39×` |
| First-shell `g(r)` peak height | `12.1707` | `1.3711` | `8.88×` drop |

### Vacancy Crystal Coupled to an 18-Port Hyperbolic Bulk Heat Sink

Removing the central atom produces an `N = 2,047` vacancy crystal whose `12` nearest neighbors relax inward by `0.01685` lattice units. Integrating the nonlinear crystal with an exact periodic Gonzalez discrete-gradient integrator (`2`-point Gauss-Legendre midpoint fallback plus Kahan summation) while coupling the outer boundary shell via orthogonal Givens rotations (`θ = 0.45`) to `18`-branching Crank-Nicolson radial bulk trees (`depth = 68`) conserves total husk-plus-bulk energy to `9.059e-14` (vs `6.928e-14` for the closed reflecting box). Over `48` steps, the open hyperbolic bulk drains `85.16%` of the injected shockwave kinetic energy and suppresses late-time husk kinetic energy by `7.068×` (`0.9875` vs `6.9797` in the reflecting box).

## Rung 4 Zero-CDN Interactive 3D Browser Visualizer

The standalone browser instrument `view/multiscale-many-atom-d4-playground.html` (`178.1 KB`, zero external CDN links or scripts) embeds the `FNV-1a`-verified quantized Rust trajectories (`crystal_frames = 317d6e7236bb2eb5`, `liquid_frame = f7b235bc16182026`, `cluster = 3a8983971e025a2b`), `25` hierarchical FMM octree boxes, `g(r)` curves, bulk-sink energy traces, and `O(N)` scaling metrics with live browser-side `FNV-1a` verification, drag-orbit 3D rendering, forward-plus-rewind scrubbing, and an interactive octree wireframe toggle.

## Reproduction Commands

```sh
elan run leanprover/lean4:v4.35.0 lake --dir code/proof build Vibe.MultiscaleManyAtomD4CrystalAndFMM
cargo test --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml
cargo test --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml --release
cargo run --manifest-path code/compute/physics/multiscale-many-atom-d4-rust/Cargo.toml --release -- --mode full
./node_modules/.bin/tsc --noEmit -p tsconfig.check.json
./node_modules/.bin/tsx --no-warnings=ExperimentalWarning test/verify/multiscale-many-atom-d4-crystal-and-fmm.ts
```
