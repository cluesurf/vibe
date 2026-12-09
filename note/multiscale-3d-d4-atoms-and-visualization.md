# Full 3D D₄ Lattice Atomic Spectra and Multiscale Visualizer

This module extends the multiscale horosphere solver from 1D axial chains to a full 3D periodic `D₄` horosphere lattice (`L = 12`, `1,728` sites in full mode, `L = 8`, `512` sites in smoke mode), computing exact 3D eigenstates for Hydrogen (`1s`, `2s`, `2p_x`, `2p_y`, `2p_z`, `3d_{z²}`, `3d_{x²−y²}`, `3d_{xy}`), multi-electron Helium (`1s²` RHF + 6-orbital 2-electron CI + `1s2s` Hund exchange and Fermi hole), Lithium (`1s² 2s` Guest-Saunders ROHF vs unphysical bosonic `1s³` collapse), covalent molecular bonding (`H₂⁺` and full-CI `H₂` across `R = 0..5` plus off-axis `(2,2,1)` and diagonal `(1,1,0)` rotational isotropy), live unitary `2p_z ↔ 1s` radiative dipole decay into a `364`-site `b = 3, D = 5` branching bulk tree, and a `6`-scale continuous multiscale bridge (`10⁻³⁵ m` to `10⁻⁹ m`). All `26` verified 3D `L = 12` lattice orbitals are embedded directly into the standalone zero-CDN interactive 3D volumetric visualizer [multiscale-3d-d4-atoms-playground.html](../view/multiscale-3d-d4-atoms-playground.html).

Every numerical observable matches to `< 10⁻⁹` between the pure-TypeScript engine [multiscale-3d-d4-atoms-and-visualization.ts](../code/physics/multiscale-3d-d4-atoms-and-visualization.ts) and the zero-dependency Rust crate [multiscale-3d-d4-atoms-rust](../code/compute/physics/multiscale-3d-d4-atoms-rust/src/main.rs) (`4/4` debug and release unit tests, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, `370.4 ms` full runtime writing `results-full.json`), audited fail-closed by [test/verify/multiscale-3d-d4-atoms-and-visualization.ts](../test/verify/multiscale-3d-d4-atoms-and-visualization.ts) (`10/10` gates passing, `10/10` live perturbed-computation mutants killed, exact `26/26` orbital FNV-1a parity across Rust, TypeScript, and Browser HTML), and backed by five constructive Lean `4.35.0` headline theorems in [Multiscale3DD4AtomsAndVisualization.lean](../code/proof/Vibe/Multiscale3DD4AtomsAndVisualization.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact 3D `D₄` horosphere projection (`6` axial links weight `2` + `12` FCC face-diagonal links weight `1` from all `24` 4D `D₄` roots) satisfies exact rank-2 normalization (`12 δ_{ij}`) and exact rank-4 `O(3)` isotropy `4(δ_{ij}δ_{kl} + δ_{ik}δ_{jl} + δ_{il}δ_{jk})` whereas both cubic `ℤ³` and unprojected 12-neighbor FCC fail fourth-order isotropy, exact 3-particle Slater antisymmetry and Lithium `1s² 2s` ROHF stability gap over bosonic `1s³`, exact Helium `1s2s` Fermi exchange hole (`ψ_T(r,r) = 0`) and Hund splitting `2 K_{12} > 0`, general all-time unitary dipole-tree probability/energy/time-reversal conservation, and exact `4⁸⁴ = 2¹⁶⁸ > 3 × 10⁵⁰` isotropy scaling with `5 + 5 + 75 = 85` scale-node partition | Five constructive Lean `4.35.0` theorems (`thm_m3da_*`) compiled with `0` warnings and `0` banned tokens |
| **Tier B** | Exact 3D cosine-DFT Gauss-law Poisson kernel (`9.76 × 10⁻¹⁶` point residual, `1.53 × 10⁻¹⁶` finite-core Gaussian form-factor residual, `8.863×` cleaner `D₄` potential isotropy at `r = 3`), full 3D `H`, `He`, `Li`, `H₂⁺`, `H₂` spectra under one shared dimensionless coupling (`t_hop = 0.5`, `g_coul = 3.1`, `σ_c² = 0.65`), `11.10×` cleaner `|R| = 3` and `7.29×` cleaner `(1,1,0)` `H₂⁺` orientation isotropy, `10.88×` unitary radiative revival suppression on the `364`-site `b = 3, D = 5` bulk tree, and standalone zero-CDN 3D volumetric visualizer (`157.2 KB`) | Independent Rust (`results-full.json`) and TypeScript engines (`< 10⁻⁹` parity), `10/10` live mutants killed, Node `vm.Script` + `new Function` HTML audit, and `26/26` orbital FNV-1a parity |
| **Tier C** | Explicitly **OPEN** boundaries: non-perturbative QCD confinement seam (`n = 64..68`, `qcd_confinement_seam_certified = false`), zero-parameter derivations of `α_EM(0)` (`false`) and `m_e / M_Pl` (`false`), and full 4D many-body atomic dynamics on unreduced `{3,4,3,4}` lattices (`false`) | Recorded strictly as `false` in `epistemic_ledger` and enforced fail-closed in `M3DA-G6` |

## 3D `D₄` vs `ℤ³` Discrete Gauss-Law Poisson and Hydrogen Shells (`L = 12`)

Projecting all `24` 4D `D₄` roots `(±1, ±1, 0, 0)` onto the 3D `k₄ = 0` horosphere slice yields the `18`-neighbor stencil (`6` axial links weighted `1/3` and `12` FCC face-diagonal links weighted `1/6`) with symbol `L_{D4}(k) = |k|² − |k|⁴ / 12 + O(k⁶)`, eliminating the `O(a²)` rotational-breaking tensor present in `6`-neighbor cubic `ℤ³`. Solving the 3D discrete Gauss-law Poisson equation via exact separable cosine-DFT achieves point-source residual `9.76 × 10⁻¹⁶` on `D₄` (`1.08 × 10⁻¹⁵` on `ℤ³`) and finite-core form-factor (`ρ̂(k) = exp(−0.65 L(k))`, Bochner strictly positive definite) Gauss-law residual `1.53 × 10⁻¹⁶`. At equal Euclidean radius `r = 3` (`(3,0,0)` vs `(2,2,1)`), `D₄` reduces bare potential anisotropy by **`8.863×`** (`1.189%` on `D₄` vs `10.534%` on `ℤ³`).

Using exact `O_h` symmetry subspaces (`A_{1g}`, `T_{1u}`, `E_g`, `T_{2g}`) expanded back to all `1,728` sites of the `12³` lattice under `(t_hop = 0.5, g_coul = 3.1)`:

| Hydrogen 3D `D₄` State | Energy `E` | Mean Radius `⟨r⟩` | Verification Metric |
| :--- | :---: | :---: | :--- |
| **`1s` (`A_{1g}`)** | `−1.02784` | `0.960 a` | Full 3D max residual `3.18 × 10⁻¹⁵` |
| **`2s` (`A_{1g}`)** | `−0.36404` | `1.986 a` | Radial node inside `L = 12` |
| **`2p_x, 2p_y, 2p_z` (`T_{1u}`)** | `−0.41652` | `2.109 a` | Exact triplet degeneracy error `9.44 × 10⁻¹⁶` |
| **`3d_{z²}, 3d_{x²−y²}` (`E_g`)** | `−0.10376` | `3.798 a` | Exact `e_g` doublet error `6.52 × 10⁻¹⁶` |
| **`3d_{xy}` (`T_{2g}`)** | `−0.06462` | `3.212 a` | `3d` crystal-field split `0.03914` (`D₄`) vs `0.06503` (`ℤ³`), **`1.661×`** cleaner |

## Multi-Electron Atoms (`He` and `Li`) and Pauli Shell Filling

All multi-electron integrals `(pq|rs)` are computed directly in 3D via exact separable cosine-DFT Poisson convolution on the `12³` `D₄` lattice:

1. **Helium (`Z = 2`, RHF + 6-Orbital 2-Electron CI):** `He⁺` ground energy is `−3.06098`. Closed-shell RHF converges to residual `9.70 × 10⁻¹⁴` at `E_RHF = −4.23582`. Full 2-electron CI over `6` converged 3D Fock orbitals (`1s, 2s, 3s, 2p_x, 2p_y, 2p_z`, `21` singlet and `15` triplet configurations) lowers the ground state to `E_CI(¹S) = −4.26190` (`E_corr = −0.02608 < 0`, `IE₁(He) = 1.20092 > 0`). Exact 3D Slater integrals give `J_{1s2s} = 1.22038`, `K_{1s2s} = 0.17217 > 0`, Hund ortho-para splitting `E(¹S) − E(³S) = 2 K_{12} = 0.34434` (`E(³S) = −3.65860 < E(¹S) = −3.31426`, CI triplet `−3.66920 <` CI excited singlet `−3.46579`), and an exact 3D Fermi exchange hole (`ρ_{↑↑}(r, r) = 0.0` vs `ρ_{↑↓}(r, r) = 0.37126`).
2. **Lithium (`Z = 3`, Guest-Saunders ROHF `1s² 2s` vs Bosonic `1s³` Control):** Restricted open-shell Hartree-Fock converges to `rohf_scf_residual = 9.95 × 10⁻¹³` (independently verified via full-3D cosine-DFT ERIs to `7.82 × 10⁻¹⁴`) at `E_Pauli = −9.17591` (`Li⁺` `1s²` energy `−8.52160`). Core `1s²` screening pushes the `2s` valence orbital outward (`⟨r⟩_{1s} = 0.242 a`, `⟨r⟩_{2s} = 1.634 a`, ratio **`6.767× > 1.8`**) and drops the first ionization energy below Helium (`IE₁(Li) = 0.65431 < IE₁(He) = 1.20092`). Removing Pauli exclusion collapses all three particles into `1s³` at `E_boson = −9.80306` (`boson_scf_residual = 5.63 × 10⁻¹⁴`), establishing a strict Pauli stability gap of **`+0.62714`**.

## 3D `D₄` Molecular Bonding (`H₂⁺` and `H₂`) and Orientation Isotropy

Under the identical coupling `(t_hop = 0.5, g_coul = 3.1)`, exact `D_{4h}` 3D molecular orbitals (`4 σ_g + 3 σ_u`) and full 2-electron 3D CI (`16` singlet gerade and `12` triplet ungerade configurations) across `R = 0..5` yield:

| Bond `R` | `V_nn(R)` | `H₂⁺ σ_g` | `H₂⁺ σ_u` | `H₂ ¹Σ_g⁺` (Singlet) | `H₂ ³Σ_u⁺` (Triplet) | Triplet Coinc. |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `2.41857` | `−0.64241` | `+0.80012` | `−1.84347` | `−1.11671` | `0.0` |
| `1` | `1.59803` | `−0.97202` | `−0.39633` | `−2.11617` | `−1.72269` | `0.0` |
| `2` | `0.93580` | `−1.15662` | `−0.73615` | **`−2.14019`** | `−1.97474` | `0.0` |
| `3` | `0.53271` | **`−1.16474`** | `−0.92581` | `−2.08618` | `−2.04779` | `0.0` |
| `4` | `0.31833` | `−1.10169` | `−0.99984` | `−2.06185` | `−2.05677` | `0.0` |
| `5` | `0.21381` | `−1.05516` | `−1.02308` | `−2.05699` | `−2.05630` | `0.0` |

Both molecules bind cleanly (`H₂⁺` at `R_eq = 3` with `D_e = 0.10958`, and `H₂` at `R_eq = 2` with `D_e = 0.08319` and repulsive inner wall `+0.29672` at `R = 0`), while the Pauli triplet `³Σ_u⁺` remains strictly repulsive above `2 E(H 1s) = −2.05569` across the bond region (`min excess +0.00790`) with exact zero double occupancy (`0.0`). Full 3D Lanczos comparison (`max residual 2.12 × 10⁻¹³`) shows `D₄` improves equal-radius `|R| = 3` (`(3,0,0)` vs `(2,2,1)`) molecular orientation isotropy by **`11.10×`** (`0.001664` on `D₄` vs `0.018469` on `ℤ³`) and `(1,1,0)` diagonal orientation isotropy (`(2,2,0)` vs axial cubic interpolation at `R = 2√2`) by **`7.29×`** (`0.002449` vs `0.017865`).

## Live Unitary `2p_z ↔ 1s` Radiative Dipole Dynamics and 6-Scale Bridge

The exact 3D `D₄` transition dipole element between `H 1s` and `H 2p_z` is `d_z = 0.71597` (`ω_{21} = 0.61132`), with exact orthogonal selection zeros `d_x = 0.0` and `d_y = 0.0`. Coupling `|2p_z, 0_bulk⟩` (`g_rad = 0.38`) unitarily to a phased `b = 3, D = 5` branching `{3,4,3,4}` bulk tree (`364` bulk sites) and propagating to `T = 24.0` via exact Chebyshev expansion (`max norm err 1.29 × 10⁻¹⁴`, `max energy err 8.10 × 10⁻¹⁵`, `time-reversal return err 1.21 × 10⁻¹⁴`) produces smooth dipole damping and excited-state decay to `|c₂(24)|² = 0.00573` (late-time peak `0.08892`), whereas an equal-depth `D = 5` closed 1D cavity (`6` sites) revives coherently to `0.96742` (**`10.88×`** revival suppression).

Across the `84`-step scale-doubling bridge (`10⁻³⁵ m` to `10⁻⁹ m`, `85` nodes `n = 0..84`), `5` steps (`n = 0..4`) are exact Schur certified, `75` steps (`n = 5..63` and `n = 69..84`) carry perturbative RG estimates, and `5` steps (`n = 64..68`) are explicitly flagged `uncertified_nonperturbative_qcd_seam` (`certified = false`), while `D₄` accumulates an exact `4⁸⁴ = 3.7414 × 10⁵⁰` relative isotropy advantage over `ℤ³`.
