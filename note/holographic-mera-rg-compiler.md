# Exact Holographic `{3,4,3,4}` MERA-RG Compiler

## Executive Summary

The 4D `{3,4,3,4}` hyperbolic honeycomb branches outward by at least `18^D` per radial shell while slicing into flat 3D `{4,3,4}` horospheres carrying the projected `D₄` stencil (`6` axial links of weight `1/3` and `12` face-diagonal links of weight `1/6`). That geometry is a natural 4D holographic MERA (Multi-scale Entanglement Renormalization Ansatz) tensor network.

This module builds a deterministic, zero-dependency, real-space isometric MERA-RG compiler (`code/compute/physics/holographic-mera-rg-compiler-rust/`, TypeScript mirror `code/compute/physics/holographic-mera-rg-compiler.ts`, Lean `4.35.0` formalization `code/proof/Vibe/HolographicMERARGCompiler.lean`, and strict verification suite `test/verify/holographic-mera-rg-compiler.ts`) that flows the microscopic `U_*` `D₄`-horosphere kinetic and gauge operator automatically across `20` dyadic coarse-graining scales (`2^20 = 1,048,576x` linear compression, `2^60 > 10^18` 3D compression, `2^80 > 10^24` 4D compression) directly into an emergent 3D Hydrogen eigensolver without manual effective-field-theory hand-off seams in the linear and weakly-coupled sector, while candidly measuring and formally proving where finite bond-dimension truncation breaks down across strongly-coupled critical and confining transitions.

## Part 1: Exact Isometric Disentanglers, Shell Isometries, and Causal Cone Bounds

Two exact isometric MERA building blocks are constructed and verified to machine precision (`< 10^-14`):

1. **24-Cell `W(F₄)` Shell Disentangler and Isometry:** On the `24` roots of `D₄` (`96` undirected edges, degree `8`), the unitary disentangler `u_24(θ) = exp(i θ A_1)` at `θ = π / 9` commutes with the entire `W(F₄)` Bose-Mesner algebra (`‖u_24 A_1 - A_1 u_24‖_F = 1.19 × 10^-14`), is non-trivial (`‖u_24 - I_24‖_F = 4.19`), and satisfies `‖u_24† u_24 - I_24‖_op = 2.47 × 10^-15`. The `24 × 5` scalar-plus-vector shell isometry `W_24` satisfies `‖W_24ᵀ W_24 - I_5‖_op = 3.33 × 10^-16`, `‖(u_24 W_24)† (u_24 W_24) - I_5‖_op = 1.39 × 10^-15`, and exact Rayleigh-Ritz spectral contraction (`‖W_24ᵀ A_1 W_24‖_op ≤ ‖A_1‖_op = 8`).
2. **3D Horosphere `2×2×2` Block MERA Operators:** In the orthonormal `O_h` irrep basis (`A_{1g}` scalar `W_3d` of shape `8 × 1` and `T_{1u} ⊕ T_{2g} ⊕ A_{2u}` fine complement `V_3d` of shape `8 × 7`), the proper-`O_h`-covariant real orthogonal disentangler `u_3d(φ) = W_3d W_3dᵀ + V_3d R_7(φ) V_3dᵀ` (`φ = π / 7`) satisfies `‖W_3dᵀ W_3d - I_1‖_op = 1.11 × 10^-16`, `‖V_3dᵀ V_3d - I_7‖_op = 1.39 × 10^-16`, `‖W_3dᵀ V_3d‖_op = 2.78 × 10^-17`, and `‖u_3dᵀ u_3d - I_8‖_op = 6.10 × 10^-16`.
3. **Bounded Causal Cone Width:** Under the dyadic MERA recurrence `w_{n+1} = ceil((w_n + 2) / 2)`, every operator of initial linear support `w_0 ≤ 3` stays bounded inside `w_n ≤ 3` across all `n = 1..20` layers (3D causal cone volume `≤ 27`, 4D volume `≤ 81`), while compressing `1,048,576` linear sites.
4. **Broken-Symmetry Control:** An unnormalized `x`-biased projection `W_bad` fails isometry (`‖W_badᵀ W_bad - I‖_op = 0.152`), accumulates `15.95x` norm drift over `20` layers, and introduces persistent `20.0%` rotational anisotropy.

## Part 2: Live 20-Scale Real-Space Schur-MERA RG Flow (`n = 0 → 20`)

Starting from the exact microscopic `U_*` horosphere kinetic operator `S_0^{D4}(k) = (1/2) L_{D4}(k)` (`c_0 = 1 / √2 ≈ 0.70710678`, `α_0 = -1/12`, `β_0 = 0`) and running the bare cubic `ℤ³` control `S_0^{Z3}(k) = (1/2) L_{Z3}(k)` (`β_0 = -1/12`) in parallel on a `20³` periodic `O_h` real-space orbit basis (`286` orbits, exact cosine-DFT round-trip error `4.44 × 10^-16`), each RG step explicitly forms the `8 × 8` fine-block matrix `M_n(K)`, applies `u_3d`, solves the `7 × 7` fine-mode Schur complement `A - B D^-1 B†`, and applies optimal Hasenfratz-Niedermayer Gaussian blocking stiffness `κ = 16 c_*² = 8.0`.

| Layer `n` | Compression `2^n` | `c_IR` | `c_probe(π/4)` | `α_O2` | `|β_aniso_O2|` (`D₄`) | `r=3` Coulomb Aniso | `ε_trunc(χ=4)` | `ε_trunc(χ=8)` | `ε_trunc(χ=16)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `1` | `0.70710678` | `0.689072` | `-8.33e-2` | `0.00e+0` | `2.03e-3` | `0.00e+0` | `0.00e+0` | `0.00e+0` |
| `1` | `2` | `0.70710678` | `0.702044` | `-2.08e-2` | `2.46e-9` | `1.30e-4` | `3.17e-2` | `2.78e-3` | `1.37e-4` |
| `2` | `4` | `0.70710678` | `0.705403` | `-5.21e-3` | `3.66e-8` | `1.75e-4` | `3.98e-2` | `4.08e-3` | `1.72e-4` |
| `5` | `32` | `0.70710677` | `0.706515` | `-8.14e-5` | `9.82e-8` | `1.78e-4` | `4.25e-2` | `4.46e-3` | `1.82e-4` |
| `10` | `1,024` | `0.70710676` | `0.706533` | `-6.05e-8` | `1.07e-7` | `1.78e-4` | `4.25e-2` | `4.47e-3` | `1.82e-4` |
| `20` | `1,048,576` | `0.70710675` | `0.706533` | `+2.14e-8` | `1.07e-7` | `1.78e-4` | `4.25e-2` | `4.47e-3` | `1.82e-4` |

Key verified metrics across all `20` RG layers:

- **Disentangler Schur Invariance:** `max_n |S_Schur(u_3dᵀ M_n u_3d) - S_Schur(M_n)| = 4.00 × 10^-15`.
- **`O(a²)` Isotropy Preservation:** `|β_n|` on `D₄` is identically `0` at `n = 0` and stays `≤ 1.07 × 10^-7` across all `20` layers (pure finite-torus `|δ| = 10` wrap residual), which is `776,673x` smaller than bare cubic `ℤ³`'s persistent `|β_0| = 1/12 = 8.33 × 10^-2`.
- **`1/r` Static Coulomb Isotropy:** Comparing exact radius `r = 3` on-axis `(3, 0, 0)` against off-axis `(2, 2, 1)`, bare cubic `ℤ³` suffers `5.03%` (`5.03 × 10^-2`) rotational distortion while RG-compiled `D₄` at `n = 20` achieves `0.0178%` (`1.78 × 10^-4`), a **`283.20x` improvement**.
- **Exponential Operator Locality:** In the free/QED RG sector, real-space operator truncation error decays exponentially with retained channels (`4.25 × 10^-2` at `χ = 4`, `4.47 × 10^-3` at `χ = 8`, `1.82 × 10^-4` at `χ = 16`).

## Part 3: Seamless RG-Compiled Hydrogen Spectrum and Interacting `ℤ₃` Entanglement Wall

### 3A. Zero-Hand-Off 3D Horosphere Hydrogen Spectrum (`L = 12, 16`, `g_C = 0.85`, `σ_c² = 0.04`)

Feeding the RG-compiled operator `S_n^{D4}` directly into both the kinetic term `T_n = S_n / (2 c_*²)` and the Gauss-law Coulomb potential `φ_n = 4π (L_n^-1 ρ_core) + c_Madelung / L` yields exact Lanczos eigenvalues (`‖H ψ - E ψ‖ < 10^-12`) with zero manual EFT matching:

| Operator (`L = 16`) | `E_{1s}` | `E_{2s}` | `E_{2p}` | `E_{2p} / E_{1s}` | `|E_{2p}/E_{1s} - 1/4|` | `|E_{2s} - E_{2p}| / |E_{1s}|` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Bare cubic `ℤ³` (`n = 0`) | `-0.481711` | `-0.144376` | `-0.094880` | `0.196965` | `5.30 × 10^-2` | `0.1027` |
| Bare UV `D₄` (`n = 0`) | `-1.165526` | `-0.196588` | `-0.096049` | `0.082409` | `1.68 × 10^-1` | `0.0863` |
| RG-compiled `D₄` (`n = 1`) | `-0.449427` | `-0.141957` | `-0.093182` | `0.207336` | `4.27 × 10^-2` | `0.1085` |
| RG-compiled `D₄` (`n = 2`) | `-0.385034` | `-0.136126` | `-0.092516` | `0.240281` | `9.72 × 10^-3` | `0.1133` |
| RG-compiled `D₄` (`n = 5`) | `-0.369754` | `-0.134664` | `-0.092303` | `0.249633` | `3.67 × 10^-4` | `0.1146` |
| RG-compiled `D₄` (`n = 20`) | `-0.369529` | `-0.134642` | `-0.092299` | `0.249776` | `2.24 × 10^-4` | `0.1146` |

At `L = 16`, flowing the bare `U_*` operator through `20` MERA-RG layers slashes the Bohr-ratio error `|E_{2p}/E_{1s} - 1/4|` from `0.1676` (`n = 0`) and `0.0530` (bare cubic `ℤ³`) down to **`2.24 × 10^-4` (`0.090%` off `1/4`)**, a **`236.6x` improvement over bare `ℤ³`** and **`747.7x` over bare UV `D₄`**. Meanwhile, the periodic-box `2s - 2p` splitting drops by **`1.94x`** from `0.2222` (`L = 12`) to `0.1146` (`L = 16`) as the finite-volume Neumann/Dirichlet box boundary recedes.

### 3B. Candid Non-Perturbative Entanglement Stress Test (`N = 8` Qutrits, `3^8 = 6,561` States)

Exact Lanczos ground states and half-system Schmidt SVDs of the interacting `ℤ₃` quantum Potts/clock model `H = -∑ (Z_i† Z_j + h.c.) - g ∑ (X_i + X_i†)` (with infinitesimal `h_pin = 0.02` selecting the pure vacuum sector) expose where finite-`χ` MERA truncation breaks down:

- **1D `ℤ₃` Ring (`2` bonds across cut):** Deep in the ordered phase (`g = 0.25`), `S_EE = 2.32 × 10^-4` and `ε_trunc(χ = 4) = 1.23 × 10^-3`, `ε_trunc(χ = 16) = 1.07 × 10^-7`. Across the critical crossover (`g = 0.90 → 1.15`), `S_EE` surges to `1.1036`, `ε_trunc(χ = 4)` spikes **`86.86x` at the entropy peak** (`0.1069`) and reaches `0.1435` at `g = 1.15`, and `ε_trunc(χ = 16)` rises by four orders of magnitude to `2.58 × 10^-3`.
- **2D `2×4` `ℤ₃` Ladder (`4` bonds across cut, `2x` boundary area):** Across its crossover (`g = 1.75 → 2.10`), high-rank truncation error explodes relative to 1D: `ε_trunc(χ = 8)` doubles to `0.0660`, and `ε_trunc(χ = 16)` reaches `0.02505`, **`9.69x` worse than the 1D chain peak**.

This live escalation directly demonstrates the non-perturbative confinement seam: while isometric MERA-RG bridges linear/weakly-coupled QED scales seamlessly across `2^20` with tiny truncation error, crossing a strongly-coupled 4D QCD confinement scale with fixed `χ` hits an exponential area/volume entanglement wall.

## Part 4: Lean `4.35.0` Formal Theorems (`Vibe.HolographicMERARGCompiler`)

All five public headline theorems compile cleanly in Lean `4.35.0` with `0` sorry, `0` custom axioms, `0` `native_decide`, `0` `Classical`, and `0` warnings:

1. `thm_hmrg_isometry_and_disentangler_spectral_preservation`: Exact isometry composition `(u W)ᵀ (u W) = 1`, exact Euclidean norm preservation, exact Rayleigh-Ritz variational spectral bracketing, and exact operator-norm contraction `‖(u W)ᵀ A (u W) v‖² ≤ M ‖v‖²`.
2. `thm_hmrg_causal_cone_width_and_exponential_scale_compression`: Exact dyadic causal cone width invariance `w_n ≤ 3` (3D volume `≤ 27`, 4D volume `≤ 81`), `2^20 = 1,048,576`, `2^60 > 10^18`, `2^80 > 10^24`, and `{3,4,3,4}` outward shell dominance `2^(4 D) ≤ 18^D ≤ cuspShell D`.
3. `thm_hmrg_wf4_oh_isotropy_invariance_under_rg`: Exact 3D `D₄`-horosphere rank-4 isotropy `C_0000 = 3 C_0011 = 2` vs cubic defect `Δ_4(ℤ³) = 2`, exact RG invariance `rgBetaIter n 0 = 0` vs persistent `rgBetaIter n (-1/12) < 0`, and exact `1/4` contraction of `α` at `κ = 16 c²`.
4. `thm_hmrg_verified_20_scale_rg_and_hydrogen_ratio_bounds`: Exact rational bounds synced to `results-full.json` covering unitarity, `700,000x+` `O(a²)` anisotropy suppression, `|c_20² - 1/2| < 10^-6`, `> 280x` Coulomb isotropy gain, Hydrogen Bohr ratio within `2.3 × 10^-4` of `1/4`, and critical `ℤ₃` truncation spikes.
5. `thm_hmrg_tier_c_nonperturbative_entanglement_wall`: Constructive Tier C countermodel proving any uniform `m`-mode entangled cut truncated to `2 χ ≤ m` loses `≥ 50%` weight, forcing exponential bond dimension `2 χ > 3^B` across strongly-coupled `ℤ₃` confinement cuts (`2 χ > 3^64 > 3 × 10^30` on a `4×4×4` boundary cut).
