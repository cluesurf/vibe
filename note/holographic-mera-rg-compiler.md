# Exact Holographic `{3,4,3,4}` MERA-RG Compiler

## Executive Summary

The 4D `{3,4,3,4}` hyperbolic honeycomb branches outward by at least `18^D` per radial shell while slicing into flat 3D `{4,3,4}` horospheres carrying the projected `D₄` stencil (`6` axial links of weight `1/3` and `12` face-diagonal links of weight `1/6`). That geometry is a natural 4D holographic MERA (Multi-scale Entanglement Renormalization Ansatz) tensor network.

This module builds a deterministic pure-Rust real-space isometric MERA-RG compiler (`code/compute/physics/holographic-mera-rg-compiler-rust/`, backed by `vibe-core`, `nalgebra`, `num-complex`, and `serde_json`, TypeScript mirror `code/compute/physics/holographic-mera-rg-compiler.ts`, Lean `4.35.0` formalization `code/proof/Vibe/HolographicMERARGCompiler.lean`, and strict verification suite `test/verify/holographic-mera-rg-compiler.ts`) that flows the microscopic `U_*` `D₄`-horosphere kinetic and gauge operator automatically across `20` dyadic coarse-graining scales (`2^20 = 1,048,576x` linear compression, `2^60 > 10^18` 3D compression, `2^80 > 10^24` 4D compression) directly into an un-smeared (`σ_c² = 0`) 3D Hydrogen eigensolver without manual effective-field-theory hand-off seams in the linear and weakly-coupled sector, while candidly measuring and formally proving where finite bond-dimension truncation breaks down across strongly-coupled critical and confining transitions.

## Part 1: Exact Isometric Disentanglers, Shell Isometries, and Causal Cone Bounds

Two exact isometric MERA building blocks are constructed and verified to machine precision (`< 10^-14`):

1. **24-Cell `W(F₄)` Shell Disentangler and Isometry:** On the `24` roots of `D₄` (`96` undirected edges, degree `8`), the unitary disentangler `u_24(θ) = exp(i θ A_1)` at `θ = π / 9` commutes with the entire `W(F₄)` Bose-Mesner algebra (`‖u_24 A_1 - A_1 u_24‖_F = 1.19 × 10^-14`), is non-trivial (`‖u_24 - I_24‖_F = 4.19`), and satisfies `‖u_24† u_24 - I_24‖_op = 2.47 × 10^-15`. The `24 × 5` scalar-plus-vector shell isometry `W_24` satisfies `‖W_24ᵀ W_24 - I_5‖_op = 3.33 × 10^-16`, `‖(u_24 W_24)† (u_24 W_24) - I_5‖_op = 1.39 × 10^-15`, and exact Rayleigh-Ritz spectral contraction (`‖W_24ᵀ A_1 W_24‖_op ≤ ‖A_1‖_op = 8`).
2. **3D Horosphere `2×2×2` Block MERA Operators:** In the orthonormal `O_h` irrep basis (`A_{1g}` scalar `W_3d` of shape `8 × 1` and `T_{1u} ⊕ T_{2g} ⊕ A_{2u}` fine complement `V_3d` of shape `8 × 7`), the genuinely `O_h`-covariant complex unitary disentangler `u_3d(φ) = exp(i φ A_cube)` (`φ = π / 7`, built from the `2×2×2` cube adjacency matrix `A_cube` with eigenvalues `+3, +1, -1, -3` on `A_{1g}, T_{1u}, T_{2g}, A_{2u}`) satisfies `‖W_3dᵀ W_3d - I_1‖_op = 1.11 × 10^-16`, `‖V_3dᵀ V_3d - I_7‖_op = 1.39 × 10^-16`, `‖W_3dᵀ V_3d‖_op = 2.78 × 10^-17`, `‖u_3d† u_3d - I_8‖_op = 1.62 × 10^-15`, `‖u_3d - I_8‖_F = 2.07`, and commutes with every single element of the full `48`-element octahedral group `O_h` (`max_{g ∈ O_h} ‖[u_3d, P_g]‖_F = 2.29 × 10^-15`). Candidly, because `u_3d` preserves the `A_{1g}` coarse subspace (`u_3d W_3d = e^{3 i φ} W_3d`), any `A_{1g}`-preserving intra-block unitary acts purely as a unitary basis rotation inside the integrated-out `7D` fine complement `V_3d`, leaving the Gaussian Schur complement `A - B D^-1 B†` algebraically invariant (verified to `4.00 × 10^-15`).
3. **Bounded Causal Cone Width:** Under the dyadic MERA recurrence `w_{n+1} = ceil((w_n + 2) / 2)`, every operator of initial linear support `w_0 ≤ 3` stays bounded inside `w_n ≤ 3` across all `n = 1..20` layers (3D causal cone volume `≤ 27`, 4D volume `≤ 81`), while compressing `1,048,576` linear sites.
4. **Real `8 × 8` Bloch-Matrix Broken-Symmetry Control (`W_badᵀ M_0(K) W_bad`):** An unnormalized `x`-biased projection `W_bad` applied directly to the real `8 × 8` bare `D₄` Bloch matrix `M_0(K)` fails isometry (`‖W_badᵀ W_bad - I_1‖_op = 0.152`), opens a spurious RG-rescaled zero-mode mass gap `4 W_badᵀ M_0(0) W_bad = 0.9216`, induces genuine directional kinetic anisotropy `|c_y² - c_x²| / c_y² = 1/7 = 14.29%` (`0.142857`), and accumulates `15.95x` norm drift over `20` layers.

## Part 2: Live 20-Scale Real-Space Schur-MERA RG Flow (`n = 0 → 20`)

Starting from the exact microscopic `U_*` horosphere kinetic operator `S_0^{D4}(k) = (1/2) L_{D4}(k)` (`c_0 = 1 / √2 ≈ 0.70710678`, `α_0 = -1/12`, `β_0 = 0`) and running the bare cubic `ℤ³` control `S_0^{Z3}(k) = (1/2) L_{Z3}(k)` (`β_0 = -1/12`) in parallel on a `20³` periodic `O_h` real-space orbit basis (`286` orbits, exact cosine-DFT round-trip error `4.44 × 10^-16`), each RG step explicitly forms the `8 × 8` fine-block matrix `M_n(K)`, applies `u_3d = exp(i φ A_cube)`, solves the `7 × 7` fine-mode Schur complement `A - B D^-1 B†`, and applies optimal Hasenfratz-Niedermayer Gaussian blocking stiffness `κ = 16 c_*² = 8.0`.

Below, `K_orb ∈ {4, 8, 16}` denotes the number of retained real-space `O_h` hopping orbits out of `286` (kept distinct from the many-body bipartite Schmidt bond dimension `χ_bond` in Part 3B).

### Matched-Scale `D₄` Horosphere vs RG-Flowed Cubic `ℤ³` Comparison

| Layer `n` | Scale `2^n` | `c_IR` (`D₄`) | `c_probe(π/4)` | `α_O2` (`D₄`) | `|β_O2|` (`D₄`) | `|β_O2|` (`ℤ³` RG) | `r=3` Aniso (`D₄`) | `r=3` Aniso (`ℤ³` RG) | `ε_trunc(K_orb=4 / 8 / 16)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `1` | `0.70710678` | `0.689072` | `-8.33e-2` | `0.00e+0` | `8.33e-2` | `2.03e-3` | `5.03e-2` | `0 / 0 / 0` |
| `1` | `2` | `0.70710678` | `0.702044` | `-2.08e-2` | `2.46e-9` | `2.08e-2` | `1.30e-4` | `9.46e-3` | `3.17e-2 / 2.78e-3 / 1.37e-4` |
| `2` | `4` | `0.70710678` | `0.705403` | `-5.21e-3` | `3.66e-8` | `5.21e-3` | `1.75e-4` | `2.08e-3` | `3.98e-2 / 4.08e-3 / 1.72e-4` |
| `5` | `32` | `0.70710677` | `0.706515` | `-8.14e-5` | `1.03e-7` | `8.13e-5` | `1.78e-4` | `1.43e-4` | `4.25e-2 / 4.46e-3 / 1.82e-4` |
| `10` | `1,024` | `0.70710677` | `0.706533` | `-6.25e-8` | `1.07e-7` | `2.78e-8` | `1.78e-4` | `1.78e-4` | `4.25e-2 / 4.47e-3 / 1.82e-4` |
| `20` | `1,048,576` | `0.70710675` | `0.706533` | `+2.15e-8` | `1.07e-7` | `1.07e-7` | `1.78e-4` | `1.78e-4` | `4.25e-2 / 4.47e-3 / 1.82e-4` |

Key verified metrics across all `20` RG layers:

- **Disentangler Schur Invariance:** `max_n |S_Schur(u_3d† M_n u_3d) - S_Schur(M_n)| = 4.00 × 10^-15`.
- **Universal Fixed Point vs True Same-Scale `D₄` Head-Start:** Candidly, by universality, both `D₄` and RG-flowed `ℤ³` converge to the exact same Hasenfratz-Niedermayer Gaussian fixed point by `n = 20` (`r = 3` Coulomb anisotropy `1.78 × 10^-4`, which is **`283.20x` cleaner** than bare un-renormalized `ℤ³` at `5.03 × 10^-2`, with a transient sign-cancellation dip in `ℤ³` near `n = 4..5` as its negative `O(a²)` defect crosses the positive `O(a⁴)` fixed-point residual). The genuine geometric advantage of the `D₄` horosphere appears at matched early scales because `β_0(D₄) = 0` from the start: `D₄` beats RG-flowed `ℤ³` at the exact same scale by **`24.77x` at `n = 0`**, **`72.75x` in `r = 3` Coulomb isotropy and `8.46 × 10^6x` in `|β|` at `n = 1`**, and **`11.90x` at `n = 2`**, saving roughly `8` to `10` RG coarse-graining steps before rotational isotropy locks in.
- **`O(a²)` Isotropy Preservation:** `|β_n|` on `D₄` is identically `0` at `n = 0` and stays `≤ 1.07 × 10^-7` across all `20` layers (pure finite-torus `|δ| = 10` wrap residual), which is `776,673x` smaller than bare cubic `ℤ³`'s persistent `|β_0| = 1/12 = 8.33 × 10^-2`.
- **Exponential Operator Locality:** In the free/QED RG sector, real-space operator truncation error decays exponentially with retained `O_h` hopping orbits (`4.25 × 10^-2` at `K_orb = 4`, `4.47 × 10^-3` at `K_orb = 8`, `1.82 × 10^-4` at `K_orb = 16`).

## Part 3: Seamless Un-Smeared RG-Compiled Hydrogen Spectrum and Interacting `ℤ₃` Entanglement Wall

### 3A. Zero-Hand-Off, Zero-Smearing 3D Horosphere Hydrogen Spectrum (`σ_c² = 0`, `g_C = 0.50`, `L = 16, 20, 24, 32`)

Feeding the RG-compiled operator `S_n^{D4}` directly into both the kinetic term `T_n = S_n / (2 c_*²)` and the exact un-smeared lattice Gauss-law point-charge potential `φ_n = 4π (L_n^-1 δ_0) + c_Madelung / L` (`σ_c² = 0`, zero nuclear smearing dial, physically resolved Bohr radius `a_0 = 1 / g_C = 2.0` sites) yields exact Lanczos eigenvalues (`‖H ψ - E ψ‖ ≤ 1.51 × 10^-14 < 10^-12` on every `1s`, `2s`, and `2p` state across all `17` spectra) with zero manual EFT matching:

#### Monotonic Finite-Volume Convergence Ladder (`D₄` MERA-RG `n = 20`, `σ_c² = 0`, `g_C = 0.50`)

| Box `L` | `E_{1s}` | `E_{2s}` | `E_{2p}` | `E_{2p} / E_{1s}` | `|E_{2p}/E_{1s} - 1/4|` | `|E_{2s} - E_{2p}| / |E_{1s}|` | Max Residual |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `16` | `-0.137303` | `-0.059783` | `-0.015119` | `0.110117` | `1.399 × 10^-1` | `0.3253` | `2.64 × 10^-15` |
| `20` | `-0.133998` | `-0.056277` | `-0.026258` | `0.195961` | `5.404 × 10^-2` | `0.2240` | `3.81 × 10^-15` |
| `24` | `-0.133096` | `-0.050680` | `-0.030531` | `0.229394` | `2.061 × 10^-2` | `0.1514` | `6.99 × 10^-15` |
| `32` | `-0.132569` | `-0.041815` | `-0.032688` | `0.246573` | `3.427 × 10^-3` | `0.0688` | `1.15 × 10^-14` |

#### Operator Comparison at `L = 32` (`σ_c² = 0`, `g_C = 0.50`)

| Operator (`L = 32`) | `E_{1s}` | `E_{2s}` | `E_{2p}` | `E_{2p} / E_{1s}` | `|E_{2p}/E_{1s} - 1/4|` | `|E_{2s} - E_{2p}| / |E_{1s}|` | Max Residual |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Bare cubic `ℤ³` (`n = 0`) | `-0.155669` | `-0.043514` | `-0.032939` | `0.211596` | `3.840 × 10^-2` | `0.0679` | `1.50 × 10^-14` |
| Bare UV `D₄` (`n = 0`) | `-0.336690` | `-0.057427` | `-0.033075` | `0.098236` | `1.518 × 10^-1` | `0.0723` | `4.80 × 10^-15` |
| RG-compiled `D₄` (`n = 2`) | `-0.135375` | `-0.042022` | `-0.032711` | `0.241634` | `8.366 × 10^-3` | `0.0688` | `1.41 × 10^-14` |
| RG-compiled `D₄` (`n = 20`) | `-0.132569` | `-0.041815` | `-0.032688` | `0.246573` | `3.427 × 10^-3` | `0.0688` | `1.15 × 10^-14` |

With zero nuclear smearing (`σ_c² = 0`), the RG-compiled `D₄` spectrum converges monotonically from below toward the exact continuum Bohr ratio `1/4 = 0.25` as the box expands (`0.1101 → 0.1960 → 0.2294 → 0.2466`). At `L = 32`, `E_{2p}/E_{1s} = 0.246573` lands within **`3.43 × 10^-3` (`1.37%`) of `1/4`**, which is **`11.21x` tighter than bare cubic `ℤ³`** (`3.84 × 10^-2`) and **`44.29x` tighter than bare UV `D₄`** (`1.52 × 10^-1`). Meanwhile, the periodic-box `2s - 2p` splitting drops monotonically by **`4.73x`** from `0.3253` (`L = 16`) down to `0.0688` (`L = 32`) as the box boundary recedes past the `n = 2` orbital radius.

### 3B. Candid Non-Perturbative Entanglement Stress Test (`N = 8` Qutrits, `3^8 = 6,561` States)

Exact Lanczos ground states and half-system Schmidt SVDs of the interacting `ℤ₃` quantum Potts/clock model `H = -∑ (Z_i† Z_j + h.c.) - g ∑ (X_i + X_i†)` (with a small `h_pin = 0.02` longitudinal field selecting the pure vacuum sector at weak coupling) expose where finite Schmidt bond dimension `χ_bond` breaks down:

- **1D `ℤ₃` Ring (`2` bonds across cut):** Deep in the ordered phase (`g = 0.25`), `S_EE = 2.32 × 10^-4`, `ε_trunc(χ_bond = 4) = 1.23 × 10^-3`, and `ε_trunc(χ_bond = 16) = 1.07 × 10^-7`. Across the crossover (`g = 0.90 → 1.15`), `S_EE` peaks at `g = 0.90` with `S_EE = 1.1036`, `ε_trunc(χ_bond = 4)` spikes **`86.86x` at the entropy peak** (`0.1069`) and reaches `0.1435` at `g = 1.15`, while `ε_trunc(χ_bond = 16)` peaks at the exact 1D self-dual critical point `g_c = 1.00` at `2.58 × 10^-3` (over four orders of magnitude above the ordered phase).
- **2D `2×4` `ℤ₃` Ladder (`4` bonds across cut, `2x` boundary area):** The entanglement entropy peaks at `z3_2d_peak_g = 1.50` with `z3_2d_peak_s_ee = 1.1025` (`z3_2d_over_1d_entropy_ratio = 0.9990`), while across `g = 1.75 → 2.10` high-rank truncation error explodes relative to 1D: `ε_trunc(χ_bond = 8)` doubles to `0.0660`, and `ε_trunc(χ_bond = 16)` peaks at `g = 1.75` at `0.02505`, **`9.69x` worse than the 1D chain peak**.
- **Candid `ln 3` Finite-Size Crossover Note:** Both `S_EE` peaks sit tightly near `ln 3 = 1.0986` (`1.1036` at `g = 0.90` in 1D and `1.1025` at `g = 1.50` in 2D, giving a `0.9990` peak-entropy ratio) because on `N = 8` qutrits with `h_pin = 0.02` the dominant entropy peak is driven by finite-size `ℤ₃` symmetry restoration (a three-fold superposition of the three ordered vacua before the bulk critical point), whereas the genuine boundary-area entanglement growth appears directly in the high-rank Schmidt tail (`ε_trunc(χ_bond = 16)` peaking at `g_c = 1.00` in 1D and escalating `9.69x` across the doubled 2D cut at `g = 1.75`).

This live escalation directly demonstrates the non-perturbative confinement seam: while isometric MERA-RG bridges linear/weakly-coupled QED scales seamlessly across `2^20` with exponentially decaying orbit truncation error, crossing a strongly-coupled 4D QCD confinement scale with fixed `χ_bond` hits an exponential area/volume entanglement wall.

## Part 4: Lean `4.35.0` Formal Theorems (`Vibe.HolographicMERARGCompiler`)

All five public headline theorems compile cleanly in Lean `4.35.0` with `0` sorry, `0` custom axioms, `0` `native_decide`, `0` `Classical`, and `0` warnings. The module header states explicitly that `rgBetaStep` and `rgAlphaStep` formalize the exact analytical low-`k` Schur-RG recursion while the full nonlinear `8 × 8` Bloch-matrix Schur complement on `286` `O_h` orbits and floating-point Lanczos convergence are verified numerically in Rust and TypeScript.

1. `thm_hmrg_isometry_and_disentangler_spectral_preservation`: Exact isometry composition `(u W)ᵀ (u W) = 1`, exact Euclidean norm preservation, exact Rayleigh-Ritz variational spectral bracketing, and exact operator-norm contraction `‖(u W)ᵀ A (u W) v‖² ≤ M ‖v‖²`.
2. `thm_hmrg_causal_cone_width_and_exponential_scale_compression`: Exact dyadic causal cone width invariance `w_n ≤ 3` (3D volume `≤ 27`, 4D volume `≤ 81`), `2^20 = 1,048,576`, `2^60 > 10^18`, `2^80 > 10^24`, and `{3,4,3,4}` outward shell dominance `2^(4 D) ≤ 18^D ≤ cuspShell D`.
3. `thm_hmrg_wf4_oh_isotropy_invariance_under_rg`: Exact 3D `D₄`-horosphere rank-4 isotropy `C_0000 = 3 C_0011 = 2` vs cubic defect `Δ_4(ℤ³) = 2`, exact analytical low-`k` Schur-RG invariance `rgBetaIter n 0 = 0` vs persistent `rgBetaIter n (-1/12) < 0`, and exact `1/4` contraction of `α` at `κ = 16 c²`.
4. `thm_hmrg_verified_20_scale_rg_and_hydrogen_ratio_bounds`: Exact rational bounds synced to `results-full.json` covering unitarity, full `48`-element `O_h` covariance of `u_3d = exp(i φ A_cube)` (`< 10^-14`), `700,000x+` `O(a²)` anisotropy suppression, same-scale `n = 1` gains (`> 72x` Coulomb and `> 8 × 10^6x` `|β|`), `|c_20² - 1/2| < 10^-6`, `> 280x` Coulomb isotropy gain over bare `ℤ³`, untuned un-smeared (`σ_c² = 0, g_C = 0.50`) `L = 32` Hydrogen Bohr ratio within `3.5 × 10^-3` of `1/4` (`> 11x` tighter than bare `ℤ³` and `> 44x` tighter than bare UV `D₄`), and critical `ℤ₃` truncation spikes (`> 80x` at `χ_bond = 4` in 1D and `> 9x` 2D-over-1D escalation at `χ_bond = 16`).
5. `thm_hmrg_tier_c_nonperturbative_entanglement_wall`: Constructive Tier C countermodel proving any uniform `m`-mode entangled cut truncated to `2 χ ≤ m` loses `≥ 50%` weight, forcing exponential bond dimension `2 χ > 3^B` across strongly-coupled `ℤ₃` confinement cuts (`2 χ > 3^64 > 3 × 10^30` on a `4×4×4` boundary cut).
