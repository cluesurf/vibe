# Hyperbolic Radion Stabilization and Modular Flavor Fixed Points

This technical dossier documents the exact mathematical, numerical, and formally verified audit of two open dynamical questions on the `{3,4,3,4}` hyperbolic 24-cell cusp honeycomb and its finite modular symmetry group `2T / A₄ / S₄`:

1. **Part 1 (`FP-05`, `FP-06`):** Exact discrete 1-loop Casimir effective potential and Goldberger-Wise bulk-scalar radion stabilization across cusp shells `k ∈ [1, 30]` with warp factor `λ_R = 3 + 2√2` (`η_0 = ln λ_R = 1.7627471740390861`), testing whether the electroweak hierarchy depth `k_EW = 19` (`Λ_IR(19) = 6,935.54 GeV`) emerges with zero free parameters or requires choosing an `O(1)` natural bulk-scalar parameter pair.
2. **Part 2 (`FP-08`, `FP-09`):** Exact convergent `q`-series evaluation of Dedekind `η(τ)`, `2T` weight-1 doublets, `A₄` weight-2/4/6 triplets and singlets, and `S₄` weight-2 doublets and triplets (`< 10⁻¹²` modular `S/T` covariance across 6 moduli), paired with PMNS and CKM Yukawa texture audits at `τ = i`, `τ = ω`, near-cusp `Im(τ) ∈ {1.5, 2.0, 2.5, 3.0}`, and controlled departures `|δτ| ∈ {0.01, 0.03, 0.05, 0.10}`, with explicit `(N_params, N_obs, N_dof)` counting and negative-control falsification.

All numerical results below are synced verbatim to [`results-full.json`](../code/compute/physics/hyperbolic-radion-flavor-rust/results-full.json), reproduced independently by the zero-dependency Rust crate [`src/main.rs`](../code/compute/physics/hyperbolic-radion-flavor-rust/src/main.rs) (`0.69 ms` full release run, `6/6` unit tests) and the strict TypeScript reference [`hyperbolic-radion-and-modular-flavor.ts`](../code/physics/hyperbolic-radion-and-modular-flavor.ts), verified fail-closed to `< 10⁻⁹` parity with `10/10` live perturbed-computation mutants killed by [`test/verify/hyperbolic-radion-and-modular-flavor.ts`](../test/verify/hyperbolic-radion-and-modular-flavor.ts), and backed by 5 constructive Lean 4.35.0 theorems in [`HyperbolicRadionAndModularFlavor.lean`](../code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean) (`0` warnings, pure `[propext, Classical.choice, Quot.sound]`).

## Executive Verdict

| Frontier Question | Candid Result | Epistemic Tier |
| --- | --- | --- |
| Does pure 1-loop Casimir stabilize the `{3,4,3,4}` cusp slab at an interior `k* ∈ (1, 30)`? | **No.** Minimally coupled scalar and gauge vector collapse monotonically to `k = 1`, while Dirac fermion and the combined `{1 scalar + 1 Dirac + 1 vector}` potential run away monotonically to `k → ∞` with zero interior minimum. | **Tier A** (Lean Theorem 1 + exact determinant audit) |
| Does `k_EW = 19` emerge with zero free parameters? | **No** (`zero_free_param_k19 = false`). Pure geometry does not select `k = 19` without a bulk stabilizing sector. | **Tier A / B** (Candid negative result) |
| Does `k_EW = 19` emerge naturally without fine-tuning via discrete Goldberger-Wise stabilization? | **Yes.** Exact discrete Goldberger-Wise bulk-scalar stabilization yields a strict interior minimum `k*` with positive radion curvature `V''(k*) > 0` across `26/30` un-tuned grid points and logarithmic `O(1)` sensitivities (`|∂ ln x* / ∂ ln ε_Φ| ≈ 1.02`, `|∂ ln x* / ∂ ln(v_0/v_k)| ≈ 0.45` to `0.98`) along the `k* = 19` locus. | **Tier A / B** (Lean Theorems 2, 3 + exact BVP audit) |
| Can exact unbroken `A₄` fixed points `τ = i` or `τ = ω` fit all nonzero fermion masses and mixing? | **No.** At `τ = i`, `det M_f(i) = 0` forces a massless charged fermion and neutrino spectrum `(0, m, m)` with `r_ν = 1` (and singular seesaw `det M_R(i) = 0`). At `τ = ω`, residual `ℤ₃^{ST}` symmetry forces `[H_f, H_ν] = 0`, `[H_u, H_d] = 0`, `m_1 = m_2 = m_3 / 2` (`r_ν = 0`), `sin²θ₁₃ = 0`, and `V_CKM = I₃`. | **Tier A** (Lean Theorems 4, 5 + exact SVD audit) |
| What is required for viable modular flavor textures? | Small controlled modulus departure `δτ ≠ 0` away from `τ = i, ω` (or higher-weight extensions) lifts the exact obstructions while keeping `N_dof = N_obs − N_params > 0`. However, Kähler-potential normalization ambiguity shifts `sin²θ₁₃` by `0.1393` at `c_K = 0.25` and remains open without a UV Kähler derivation. | **Tier B** (departures) / **Tier C open** (Kähler metric) |

## Constants and `{3,4,3,4}` Cusp Geometry

The `{3,4,3,4}` 4D hyperbolic honeycomb tiled by 24-cells has exact cusp horosphere warp factor and shell counts matching [`CuspGrowth.lean`](../code/proof/Vibe/CuspGrowth.lean) and [`WarpHierarchyModuliAndEFTClosure.lean`](../code/proof/Vibe/WarpHierarchyModuliAndEFTClosure.lean):

- Warp factor per cusp shell: `λ_R = 3 + 2√2 = 5.8284271247461898`
- Proper radial shell spacing: `η_0 = ln λ_R = 1.7627471740390861`
- Reduced Planck scale: `M_Pl = 2.4353232 × 10¹⁸ GeV`
- Canonical electroweak shell depth `k_EW = 19`: `Λ_IR(19) = M_Pl · λ_R⁻¹⁹ = 6,935.5445 GeV`
- Exact cusp-shell vertex counts (`N_{d+4} = 21 N_{d+3} − 51 N_{d+2} + 23 N_{d+1}`): `N_1 = 18`, `N_4 = 110,298`, `N_19 = 9.370272 × 10²³`

## Part 1: Discrete Casimir and Goldberger-Wise Bulk-Radion Stabilization

### Exact Discrete 1-Loop Casimir Effective Potential

On a finite `{3,4,3,4}` cusp slab of depth `k ∈ [1, 30]`, the radial Dirichlet bulk operator `−Δ_k + ν²` is the `k × k` symmetric positive-definite Toeplitz tridiagonal matrix with diagonal `d = 2 b + ν²` and off-diagonal `−b = −1 / η_0²`. Writing `cosh θ = 1 + (1/2) η_0² ν²` (`u = e^θ > 1`), its determinant obeys the exact Chebyshev identity

```text
det(−Δ_k + ν²) = b^k (u^{k+1} − u^{-(k+1)}) / (u − u⁻¹)
```

yielding the exact Casimir decomposition

```text
(1/2) ln det(−Δ_k + ν²) = (k/2) ln(b u) − (1/2) ln(1 − u⁻²) + (1/2) ln(1 − u⁻²⁽ᵏ⁺¹⁾)
```

where the first two terms are bulk cosmological and brane tension counterterms and `V_ren(k) = (1/2) (−1)^F n_s ln(1 − u⁻²⁽ᵏ⁺¹⁾)` is the renormalized finite-slab Casimir energy. Multiplying by the warped 4D IR volume factor `a(k)⁴ = λ_R⁻⁴ᵏ` and loop normalization `1 / (16 π²)` gives the Goldberger-Rothstein warped 4D Casimir potential `V_Cas^{4D}(k)`.

| Species | Spin | `ν_eff` | `dof` | Sign | Max Det Parity Err | `V_raw(1)` | `V_raw(19)` | `V_raw(30)` | `V_ren(1)` | `V_ren(19)` | `V_4D(1)` | `V_4D(19)` | Interior Min | Runaway Direction |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Minimally coupled scalar | `0` | `2.0` | `1` | `+1` | `2.13 × 10⁻¹⁴` | `0.76775` | `14.5437` | `22.9624` | `−1.176 × 10⁻⁵` | `−2.591 × 10⁻⁴⁷` | `−2.744 × 10⁻⁷` | `−2.083 × 10⁻⁶²` | `false` | `attractive_collapse_to_k_1` |
| Dirac fermion | `1/2` | `0.5` | `4` | `−1` | `4.44 × 10⁻¹⁵` | `0.22488` | `10.1903` | `16.3208` | `+6.650 × 10⁻²` | `+2.797 × 10⁻¹⁵` | `+4.755 × 10⁻⁶` | `+3.332 × 10⁻⁶¹` | `false` | `repulsive_runaway_to_k_infty` |
| Gauge vector | `1` | `1.0` | `3` | `+1` | `1.78 × 10⁻¹⁵` | `0.74538` | `13.0645` | `20.5913` | `−2.597 × 10⁻³` | `−3.601 × 10⁻²⁸` | `−2.072 × 10⁻⁶` | `−1.562 × 10⁻⁶¹` | `false` | `attractive_collapse_to_k_1` |
| Combined (`0 + 1/2 + 1`) | all | all | `8` | net `0` | `≤ 2.13 × 10⁻¹⁴` | n/a | n/a | n/a | n/a | n/a | `+2.408 × 10⁻⁶` | `+1.562 × 10⁻⁶¹` | `false` | `repulsive_runaway_to_k_infty` |

Combined warped 4D Casimir values are `+2.408395 × 10⁻⁶` at `k = 1`, `+1.562095 × 10⁻⁶¹` at `k = 19`, and `+3.231819 × 10⁻⁹⁵` at `k = 30`. Per-shell Casimir densities `V_raw(k) / k` are likewise strictly monotone across `k ∈ [1, 30]` for all three species (`0.76775 → 0.76541` for scalar, `0.22488 → 0.54403` for Dirac fermion, `0.74538 → 0.68638` for gauge vector).

### Exact Discrete Goldberger-Wise Bulk-Scalar BVP and Action

Introducing a bulk scalar `Φ(z)` of mass squared `m_Φ² = ε_Φ (4 + ε_Φ)` (`ν = 2 + ε_Φ`) with UV and IR brane boundary values `Φ(0) = v_0` and `Φ(k) = v_k`, we decompose the solution around the exact UV-decaying homogeneous mode

```text
Φ(z) = v_0 e^{−ε_Φ η_0 z} + δΦ(z),   δΦ(0) = 0,   δΦ(k) = Δ_k := v_k − v_0 e^{−ε_Φ η_0 k}
```

Rescaling `ψ_hat(z) = e^{2 η_0 (k − z)} δΦ(z)` converts the discrete transfer-matched slab action into a well-conditioned symmetric positive-definite tridiagonal linear system `M_tilde ψ_hat = rhs_hat` with zero catastrophic cancellation even at `k = 30` (`λ_R⁻¹²⁰ ≈ 10⁻⁹²`). Across the full 30-point scan (`k ∈ [1, 30]`), the Thomas solver achieves:

- Maximum linear BVP residual: `2.2204 × 10⁻¹⁶`
- Maximum relative error against the exact closed-form discrete Goldberger-Wise action: `5.4539 × 10⁻¹⁵`

The exact `k`-dependent stabilization potential (subtracting the `k`-independent UV brane constant `(1/2) ε_Φ v_0²`) is

```text
ΔV_GW(k) = (1/2) e^{−4 η_0 k} [ ((4 + 2 ε_Φ) / (1 − e^{−2 ν η_0 k})) (v_k − v_0 e^{−ε_Φ η_0 k})² − ε_Φ v_k² ]
```

#### Sub-Shell Finite-Volume Discretization Convergence at `k = 19`

A naive `M = 1` shell-step finite-volume discretization suffers severe `O(η_0²)` exponential stiffness because `e^{−4 η_0} = λ_R⁻⁴ ≈ 8.67 × 10⁻⁴` changes by three orders of magnitude across a single shell. Refining each shell into `M` trapezoidal finite-volume sub-steps converges quadratically at `O(1 / M²)` to the exact transfer-matched IR bracket at `(k = 19, ε_Φ = 0.05, v_0 / v_k = 5.85)`:

| Discretization | IR Bracket `V_IR(19)` | Absolute Error vs Exact |
| --- | --- | --- |
| Naive coarse finite-volume (`M = 1`) | `+95.767420` | `95.773456` |
| Sub-shell finite-volume (`M = 4`) | `+0.237538` | `0.243574` |
| Sub-shell finite-volume (`M = 16`) | `+1.620157 × 10⁻⁴` | `6.198112 × 10⁻³` |
| Sub-shell finite-volume (`M = 64`) | `−5.679518 × 10⁻³` | `3.565786 × 10⁻⁴` |
| Exact transfer-matched discrete GW | `−6.036097 × 10⁻³` | `0` |

### Un-Tuned 30-Point Natural-Parameter Grid Scan

Scanning `ε_Φ ∈ {0.02, 0.05, 0.08, 0.10, 0.15, 0.20}` crossed with `v_0 / v_k ∈ {2, 3, 4, 5, 10}` across `k ∈ [1, 30]` produces strict interior minima (`k* ∈ [2, 29]` with `V''(k*) = V(k*+1) − 2 V(k*) + V(k*−1) > 0`) at **26/30** grid points for both `V_GW` and `V_tot = V_GW + V_Cas^{4D}`. The remaining 4 points (`ε_Φ = 0.02`, `v_0 / v_k ∈ {3, 4, 5, 10}`) have continuous minima `x* ∈ [29.37, 63.52]` beyond the `k = 30` window. Representative un-tuned grid rows:

| `ε_Φ` | `m_Φ` | `v_0 / v_k` | `x*_cont` | `k*_GW` | `k*_tot` | `V''_tot(k*)` | `|∂ ln x*/∂ ln ε_Φ|` | `|∂ ln x*/∂ ln(v_0/v_k)|` | `Λ_IR(k*_GW)` (GeV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.02` | `0.2835` | `2` | `17.87` | `18` | `18` | `1.044 × 10⁻⁵⁴` | `1.044` | `1.587` | `4.042 × 10⁴` |
| `0.05` | `0.4500` | `2` | `6.81` | `7` | `7` | `1.811 × 10⁻²⁰` | `1.062` | `1.667` | `1.066 × 10¹³` |
| `0.05` | `0.4500` | `3` | `11.41` | `12` | `12` | `3.380 × 10⁻³⁶` | `1.037` | `0.995` | `1.585 × 10⁹` |
| `0.05` | `0.4500` | `4` | `14.67` | `15` | `15` | `4.434 × 10⁻⁴⁵` | `1.029` | `0.773` | `8.004 × 10⁶` |
| `0.05` | `0.4500` | `5` | `17.20` | `18` | `18` | `5.010 × 10⁻⁵⁵` | `1.025` | `0.659` | `4.042 × 10⁴` |
| `0.05` | `0.4500` | `10` | `25.07` | `25` | `25` | `2.068 × 10⁻⁷⁵` | `1.017` | `0.453` | `1.769 × 10⁻¹` |
| `0.08` | `0.5713` | `5` | `10.62` | `11` | `11` | `1.517 × 10⁻³²` | `1.028` | `0.668` | `9.236 × 10⁹` |
| `0.08` | `0.5713` | `10` | `15.54` | `16` | `16` | `5.912 × 10⁻⁴⁸` | `1.019` | `0.456` | `1.373 × 10⁶` |
| `0.10` | `0.6403` | `5` | `8.44` | `9` | `9` | `1.734 × 10⁻²⁶` | `1.029` | `0.672` | `3.138 × 10¹¹` |
| `0.10` | `0.6403` | `10` | `12.38` | `13` | `13` | `7.449 × 10⁻³⁹` | `1.020` | `0.458` | `2.719 × 10⁸` |
| `0.15` | `0.7890` | `10` | `8.18` | `9` | `9` | `5.944 × 10⁻²⁷` | `1.020` | `0.462` | `3.138 × 10¹¹` |
| `0.20` | `0.9165` | `10` | `6.10` | `6` | `6` | `5.030 × 10⁻¹⁶` | `1.020` | `0.465` | `6.212 × 10¹³` |

### Exact Natural Goldberger-Wise Locus Landing on `k_EW = 19`

No single parameter-free mechanism fixes `k* = 19`. Instead, `k* = 19` spans an explicit `O(1)` natural band on the logarithmic locus `x* = (1 / (ε_Φ η_0)) ln((v_0 / v_k) / u_min(ε_Φ))`, where `u_min(ε_Φ) = (4 + ε_Φ + √(ε_Φ (4 + ε_Φ))) / (4 + 2 ε_Φ)`:

| Locus Slice | Fixed Parameter | Exact `k* = 19` Bracket | Midpoint | `k*_GW` | `k*_tot` | `V''_GW(19)` | `V''_tot(19)` | `|∂ ln x*/∂ ln ε_Φ|` | `|∂ ln x*/∂ ln(v_0/v_k)|` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fixed_eps_0.05` | `ε_Φ = 0.05` | `v_0/v_k ∈ [5.4259, 5.9258]` | `5.6758` | `19` | `19` | `2.165 × 10⁻⁵⁷` | `2.345 × 10⁻⁵⁷` | `1.023` | `0.609` |
| `fixed_ratio_3` | `v_0/v_k = 3` | `ε_Φ ∈ [0.03033, 0.03195]` | `0.03114` | `19` | `19` | `9.289 × 10⁻⁵⁸` | `1.109 × 10⁻⁵⁷` | `1.032` | `0.978` |
| `fixed_ratio_5` | `v_0/v_k = 5` | `ε_Φ ∈ [0.04507, 0.04750]` | `0.04629` | `19` | `19` | `1.793 × 10⁻⁵⁷` | `1.973 × 10⁻⁵⁷` | `1.024` | `0.658` |
| `fixed_ratio_10` | `v_0/v_k = 10` | `ε_Φ ∈ [0.06522, 0.06875]` | `0.06698` | `19` | `19` | `3.361 × 10⁻⁵⁷` | `3.541 × 10⁻⁵⁷` | `1.018` | `0.455` |

All four slices exhibit `O(1)` naturalness sensitivities (no parametric fine-tuning) and strict positive discrete radion curvature at `k* = 19` both with and without the 1-loop Casimir term.

### Part 1 Negative Controls

1. **Massless bulk scalar (`m_Φ = 0`, `ε_Φ = 0`, `v_0 / v_k = 5`):** `ΔV_GW(k)` is strictly positive and strictly decreasing from `2.7754 × 10⁻²` at `k = 1` through `2.1050 × 10⁻⁵⁷` at `k = 19` to `4.3550 × 10⁻⁹¹` at `k = 30`, yielding runaway to `k → ∞` with no interior minimum.
2. **Equal boundary values (`v_k = v_0 = 1`):** For `m_Φ = 0`, `Φ(z) ≡ v_0` identically and `max_k |ΔV_GW(k)| = 0.0`. For massive `ε_Φ = 0.05`, `ΔV_GW(1) = −9.0110 × 10⁻⁶` and `ΔV_GW(19) = +8.7403 × 10⁻⁵⁹`, collapsing to the UV boundary `k* = 1` with zero interior stabilization.
3. **Pure un-tuned 1-loop Casimir:** All three individual bulk species and the combined `{1 scalar + 1 Dirac + 1 vector}` potential are strictly monotone with zero interior minimum.

## Part 2: Finite-Group `2T / A₄ / S₄` Modular Flavor Fixed-Point Audit

### Exact Modular Forms and `S / T` Covariance Audit

Using convergent `q`-series (`q = e^{2π i τ}`, truncated well beyond machine precision so truncation error is `< 10⁻¹⁵`), we evaluate Dedekind `η(τ)`, the `2T` double-cover weight-1 doublet `Y^{(1)}_2(τ) = (u_1(τ), u_2(τ))`, the `Γ_3 ≅ A₄` weight-2 triplet `Y^{(2)}_3(τ) = (Y_1, Y_2, Y_3)`, weight-4 singlets and triplet `Y^{(4)}_1, Y^{(4)}_3`, weight-6 singlet and triplets `Y^{(6)}_1, Y^{(6)}_{3,1}, Y^{(6)}_{3,2}`, and `S₄` level-4 weight-2 doublet `Y^{(2)}_2` and triplet `Y^{(2)}_{3'}`.

Under the Altarelli-Feruglio `A₄` triplet representation `ρ_S = (1/3)[[-1, 2, 2], [2, -1, 2], [2, 2, -1]]` and `ρ_T = diag(1, ω, ω²)`, the weight-2 automorphy factor is `(c τ + d)² = τ² = −(−i τ)²`, so `Y(S τ) = τ² ρ_S Y(τ) = (−i τ)² (−ρ_S) Y(τ)` and `Y(T τ) = ρ_T Y(τ)`. The `2T` weight-1 doublet squares into the `A₄` weight-2 triplet via the exact Veronese map `(Y_1, Y_2, Y_3) = (u_1², −√2 u_1 u_2, −u_2²)`, automatically enforcing the level-3 constraint `Y_2² + 2 Y_1 Y_3 = 0`.

| Modulus Point | `τ` | `η` Max Err | `A₄ Y^{(2)}_3` `S` Err | `A₄ Y^{(2)}_3` `T` Err | `Y_2² + 2 Y_1 Y_3` Err | `2T` Veronese Err | `Y^{(4)}_3` Max Err | `Y^{(6)}_3` Max Err | `S₄` Max Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fixed_tau_i` | `i` | `0.0` | `4.68 × 10⁻¹⁶` | `1.78 × 10⁻¹⁶` | `2.77 × 10⁻¹⁶` | `1.78 × 10⁻¹⁶` | `7.17 × 10⁻¹⁶` | `5.95 × 10⁻¹⁶` | `3.33 × 10⁻¹⁶` |
| `fixed_tau_omega` | `−1/2 + i√3/2` | `1.39 × 10⁻¹⁷` | `5.98 × 10⁻¹⁶` | `4.58 × 10⁻¹⁶` | `2.48 × 10⁻¹⁶` | `1.11 × 10⁻¹⁵` | `9.99 × 10⁻¹⁶` | `1.57 × 10⁻¹⁵` | `2.63 × 10⁻¹⁶` |
| `generic_tau_a` | `0.17 + 1.23 i` | `1.14 × 10⁻¹⁶` | `5.00 × 10⁻¹⁶` | `5.55 × 10⁻¹⁷` | `1.00 × 10⁻¹⁶` | `1.85 × 10⁻¹⁶` | `1.49 × 10⁻¹⁵` | `2.91 × 10⁻¹⁵` | `8.90 × 10⁻¹⁶` |
| `generic_tau_b` | `−0.31 + 1.07 i` | `1.12 × 10⁻¹⁶` | `5.55 × 10⁻¹⁶` | `3.55 × 10⁻¹⁶` | `3.78 × 10⁻¹⁶` | `6.67 × 10⁻¹⁶` | `1.18 × 10⁻¹⁵` | `2.22 × 10⁻¹⁵` | `1.62 × 10⁻¹⁶` |
| `generic_tau_c` | `0.41 + 1.85 i` | `1.13 × 10⁻¹⁶` | `1.11 × 10⁻¹⁵` | `2.83 × 10⁻¹⁷` | `8.20 × 10⁻¹⁷` | `8.88 × 10⁻¹⁶` | `7.64 × 10⁻¹⁵` | `2.58 × 10⁻¹⁴` | `9.16 × 10⁻¹⁶` |
| `near_cusp_im2` | `2 i` | `2.78 × 10⁻¹⁷` | `2.24 × 10⁻¹⁵` | `2.86 × 10⁻¹⁷` | `4.11 × 10⁻¹⁷` | `1.55 × 10⁻¹⁵` | `1.95 × 10⁻¹⁴` | `1.14 × 10⁻¹³` | `1.33 × 10⁻¹⁵` |

Exact fixed-point values and symmetry zeros verified to machine precision:

- At `τ = i`: `Y(i) = (1.02253494, −0.74854753, −0.27398741) = Y_1(i) · (1, 1 − √3, −2 + √3)`, with `|Y^{(4)}_1(i)| = 1.455763` and `|Y^{(6)}_1(i)| = 1.1454 × 10⁻¹⁵` (`= 0` identically).
- At `τ = ω`: `Y(ω) = (0.94867403, −0.47433702 + 0.82157581 i, 0.23716851 + 0.41078791 i) = Y_1(ω) · (1, ω, −ω²/2)`, with `|Y^{(4)}_1(ω)| = 4.4418 × 10⁻¹⁶` (`= 0` identically) and `|Y^{(6)}_1(ω)| = 2.881541`.

### PMNS and CKM Texture Audits with Explicit Parameter Counting

Every audited texture carries explicit `(N_params, N_obs, N_dof = N_obs − N_params)` counts. Fixed-modulus textures count Yukawa couplings only (`4` for `L1` Weinberg, `6` for `L2` seesaw, `6` for minimal weight-2 `Q1` quarks). Departed or near-cusp textures add `2` real degrees of freedom for `(Re τ, Im τ)`. Observables are `N_obs = 9` in the lepton sector (3 charged lepton masses, 2 neutrino mass-squared differences, 3 PMNS angles, 1 Dirac CP phase) and `N_obs = 10` in the quark sector (6 quark masses, 3 CKM angles, 1 CKM CP phase).

#### Exact Fixed Points (`τ = i` and `τ = ω`)

| Texture | Regime | `(N_p, N_o, N_dof)` | `|det M_f|` | `m_ν / m_3` | `r_ν = Δm²_21 / Δm²_31` | `‖[H_f, H_ν/d]‖_F` | `sin²θ₁₃` / `|V_us|` | Structural Obstruction |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `L1` Weinberg | `τ = i` | `(4, 9, +5)` | `1.69 × 10⁻²⁰` | `(0, 1, 1)` | `1.0000` | `1.87 × 10⁻²` | `s₁₃² = 0.759` | Exact `m_e = 0` and `(0, m, m)` degeneracy |
| `L1` Weinberg | `τ = ω` | `(4, 9, +5)` | `5.19 × 10⁻⁵` | `(0.5, 0.5, 1)` | `1.46 × 10⁻¹⁶` | `1.85 × 10⁻¹⁵` | `s₁₃² = 5.55 × 10⁻³²` | Exact `ℤ₃^{ST}` commutation, `Δm²_21 = 0`, `θ₁₃ = 0` |
| `L2` Seesaw | `τ = i` | `(6, 9, +3)` | `1.69 × 10⁻²⁰` | singular | `0` | `0` | singular `M_R` | Exact `det M_R(i) = 0` singular seesaw |
| `L2` Seesaw | `τ = ω` | `(6, 9, +3)` | `5.19 × 10⁻⁵` | `(0.486, 0.486, 1)` | `1.80 × 10⁻¹⁶` | `4.04 × 10⁻¹⁵` | `s₁₃² = 6.26 × 10⁻³²` | Exact `ℤ₃^{ST}` commutation, `Δm²_21 = 0`, `θ₁₃ = 0` |
| `Q1` Minimal W2 | `τ = i` | `(6, 10, +4)` | `8.53 × 10⁻²³` | `m_u/m_t = 6.0 × 10⁻²¹` | n/a | `7.41 × 10⁻⁴` | `|V_us| = 9.71 × 10⁻¹⁷` | Exact `m_u = m_d = 0` (`det M_u = det M_d = 0`) |
| `Q1` Minimal W2 | `τ = ω` | `(6, 10, +4)` | `2.77 × 10⁻⁷` | `m_u/m_t = 1.3 × 10⁻⁵` | n/a | `3.66 × 10⁻¹⁶` | `|V_us| = 6.94 × 10⁻¹⁷` | Exact `ℤ₃^{ST}` commutation forcing `V_CKM = I₃` (`|V_cb| = 1.24 × 10⁻¹⁶`, `|V_ub| = 1.69 × 10⁻¹⁶`) |

#### Near-Cusp Regime (`τ = i · Im(τ)`) and Controlled Departures (`τ = ω + δτ`, `τ = i + δτ`)

As `Im(τ)` increases along the cusp (`1.5, 2.0, 2.5, 3.0`), `|q| = e^{−2π Im(τ)}` drops exponentially from `8.07 × 10⁻⁵` to `6.51 × 10⁻⁹`. In `Q1`, residual `T` symmetry suppresses CKM off-diagonals like Froggatt-Nielsen powers of `|q|^{1/3}` (`|V_us|` falls from `8.45 × 10⁻⁴` at `Im(τ) = 1.5` to `2.85 × 10⁻⁵` at `Im(τ) = 3.0`), driving `V_CKM → I₃` far below the observed Cabibbo angle `|V_us| ≈ 0.2250`.

Controlled modulus departures `|δτ| ∈ {0.01, 0.03, 0.05, 0.10}` cleanly lift every fixed-point degeneracy while preserving positive degrees of freedom (`N_dof = +3` for `L1`, `+1` for `L2`, `+2` for `Q1`):

| Texture | Regime | `(N_p, N_o, N_dof)` | `|det M_f|` | `r_ν` | `‖[H_f, H_ν/d]‖_F` | `sin²θ₁₃` / `|V_us|` | `J_CP` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `L1` Weinberg | `ω + 0.01 e^{iπ/3}` | `(6, 9, +3)` | `5.03 × 10⁻⁵` | `0.01957` | `0.2326` | `s₁₃² = 2.49 × 10⁻⁵` | `−2.43 × 10⁻⁵` |
| `L1` Weinberg | `ω + 0.05 e^{iπ/3}` | `(6, 9, +3)` | `4.47 × 10⁻⁵` | `0.09223` | `0.9676` | `s₁₃² = 8.71 × 10⁻⁴` | `−5.70 × 10⁻⁴` |
| `L1` Weinberg | `ω + 0.10 e^{iπ/3}` | `(6, 9, +3)` | `3.87 × 10⁻⁵` | `0.17136` | `1.5293` | `s₁₃² = 6.30 × 10⁻³` | `−2.04 × 10⁻³` |
| `L2` Seesaw | `ω + 0.05 e^{iπ/3}` | `(8, 9, +1)` | `4.47 × 10⁻⁵` | `0.08573` | `1.0285` | `s₁₃² = 1.71 × 10⁻³` | `−4.17 × 10⁻⁴` |
| `L2` Seesaw | `ω + 0.10 e^{iπ/3}` | `(8, 9, +1)` | `3.87 × 10⁻⁵` | `0.15857` | `1.6655` | `s₁₃² = 1.28 × 10⁻²` | `−1.51 × 10⁻³` |
| `L1` Weinberg | `i + 0.05 (0.6 + 0.8i)` | `(6, 9, +3)` | `5.22 × 10⁻⁶` | `0.89084` | `0.5867` | `s₁₃² = 0.5147` | `+1.40 × 10⁻⁴` |
| `Q1` Minimal W2 | `ω + 0.10 e^{iπ/3}` | `(8, 10, +2)` | `2.07 × 10⁻⁷` | n/a | `2.38 × 10⁻⁴` | `|V_us| = 3.56 × 10⁻⁴` | `−3.26 × 10⁻¹⁵` |
| `Q1` Minimal W2 | `i + 0.10 (0.6 + 0.8i)` | `(8, 10, +2)` | `4.88 × 10⁻⁸` | n/a | `5.44 × 10⁻⁴` | `|V_us| = 8.65 × 10⁻⁴` | `+1.29 × 10⁻¹⁵` |

Notice the crisp physical takeaway from `Q1`: even at `|δτ| = 0.10`, a purely minimal weight-2 `A₄` circulant quark texture with `N_dof = +2` produces `|V_us| < 10⁻³` because `M_u` and `M_d` share the exact same `Y^{(2)}_3(τ)` matrix structure. Generating realistic `|V_us| ≈ 0.225` requires distinct modular weights or representations for up and down quarks, which must be policed strictly against over-parameterization.

### Part 2 Negative Controls and Tier C Kähler Ambiguity

1. **Scrambled wrong-representation triplet (`(Y_1, −Y_3, Y_2)`):** Breaks both modular generators loudly at generic `τ = 0.17 + 1.23 i`, with `S`-covariance error `1.2238` and `T`-covariance error `0.7917` (`covariance_broken = true`).
2. **Over-parameterized quark texture `Q2` (`Y^{(2)}_3 + Y^{(4)}_3`):** Has `N_params = 12` against `N_obs = 10`, yielding `N_dof = −2` and `predictive = false`. Even though it produces large mixing (`|V_us| = 0.6096`, `|V_cb| = 0.3383`, `J_CP = 0.0267`), the verifier flags it explicitly as non-predictive (`negative_control_overparameterized_non_predictive_dof_le_0`).
3. **Chen-Ramos-Ratz Kähler-potential normalization ambiguity (Tier C open):** Adding a single modular-invariant non-minimal Kähler correction `Z_i = 1 + c_K |Y_i(τ)|²` with `c_K = 0.25` at `τ = i + 0.05 (0.6 + 0.8 i)` shifts PMNS mixing angles by `Δsin²θ₁₂ = 0.01230`, `Δsin²θ₂₃ = 0.005426`, and `Δsin²θ₁₃ = 0.13932` (larger than the entire measured value `sin²θ₁₃ ≈ 0.02215`). Without a UV derivation of the Kähler metric from the `{3,4,3,4}` lattice dynamics, numerical modular-flavor fits remain **Tier C open**.

## Formally Verified Lean 4.35.0 Theorems

[`code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean`](../code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean) compiles cleanly under Lean 4.35.0 with `0` warnings, `0` `sorry`/`admit`/`axiom`/`opaque`/`native_decide`, and depends strictly on `[propext, Classical.choice, Quot.sound]`:

1. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway`: Proves the exact closed-form Chebyshev determinant for the finite-slab SPD tridiagonal operator `−Δ_k + ν²`, exact logarithmic separation into linear bulk + brane + renormalized Casimir energy, strict monotonicity of the renormalized Casimir energy across all `k ∈ ℕ`, and absence of any interior minimum for any nonzero species sign `s ≠ 0`.
2. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_gw_action_and_negative_controls`: Proves exact boundary matching (`Φ(0) = v_0`, `Φ(k) = v_k`) and interior discrete Euler-Lagrange satisfaction (`Φ(z+2) − (ρ_+ + ρ_−) Φ(z+1) + r⁻¹ Φ(z) = 0`) for the discrete warped Goldberger-Wise profile `hrmfGwPhi`, exact negative controls on `hrmfGwDeltaPot` for massless `m_Φ = 0` (`ΔV_GW(k) > 0` and strictly decreasing whenever `v_k ≠ v_0`) and equal boundaries `v_k = v_0` (`Φ(z) = v_0` identically and `ΔV_GW(k) = 0` identically for `m_Φ = 0`), and the exact stabilization sign flip `ΔV_GW(k) = −(ε_Φ / 2) r^k v_k² < 0` at `v_0 ρ_−^k = v_k`. (Equivalence between the Thomas-solved discrete slab action and `hrmfGwDeltaPot` is verified numerically to `≤ 5.4539 × 10⁻¹⁵` in the companion Rust and TypeScript suites.)
3. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_gw_stabilization_optimum_and_naturalness`: Proves the exact `{3,4,3,4}` warp identities `λ_R (3 − 2√2) = 1`, `λ_R + (3 − 2√2) = 6`, and `7/4 < η_0 = ln(3 + 2√2) < 9/5`, strict negative IR well depth at `u_min(ε_Φ) > 1`, global `HasDerivAt` first and second derivatives of `V_GW(x)`, stationarity (`V'_GW(x*) = 0`) and strict positive radion curvature (`V''_GW(x*) > 0`) at `x* = (1 / (ε_Φ η_0)) ln((v_0 / v_k) / u_min(ε_Φ)) > 0`, and the exact `HasDerivAt` ratio sensitivity `R (dx*/dR) / x* = 1 / ln(R / u_min(ε_Φ))` with `R = v_0 / v_k`. (The companion `ε_Φ` sensitivity `|∂ ln x* / ∂ ln ε_Φ|` is verified numerically to `< 10⁻⁹` parity in Rust and TypeScript.)
4. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_i_obstructions`: Proves the exact `A₄` presentation (`ρ_S² = 1`, `ρ_T³ = 1`, `(ρ_S ρ_T)³ = 1`), exact `τ = i` triplet identities (`ρ_S Y(i) = −Y(i)`, `Y_1 + Y_2 + Y_3 = 0`, `Y_2² + 2 Y_1 Y_3 = 0`, `Y^{(6)}_1(i) = 0`), exact zero-mass obstruction `M_f(a, c Y(i)) (1,1,1)ᵀ = 0` and `det M_f = 0` for all `a : Fin 3 → ℝ`, and exact neutrino anticommutation `ρ_S M_ν = −M_ν ρ_S`, `det M_ν = 0`, `tr M_ν = 0`, and `M_ν³ = 18(2 − √3) c² M_ν` forcing `(0, m, m)`.
5. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability`: Proves exact `ℤ₃^{ST}` invariance `ρ_{ST}ᴴ H_f ρ_{ST} = H_f`, `ρ_{ST}ᵀ M_ν ρ_{ST} = ω M_ν`, `ρ_{ST}ᴴ H_ν ρ_{ST} = H_ν`, exact simultaneous commutation `[H_f(a, ω), H_ν(ω)] = 0` and `[H_f(a, ω), H_f(b, ω)] = 0` for all `a, b : Fin 3 → ℝ`, exact `(9/4, 9/4, 9)` minimal polynomial `(H_0 − (9/4) I)(H_0 − 9 I) = 0` (`tr H_0 = 27/2`, `det H_0 = 729/16`), reactor-angle orthogonality for `1` and `ω` eigenvectors of `ρ_{ST}`, exact `ℤ₃^{ST}` symmetry breaking by any non-universal diagonal Kähler metric (`ρ_{ST}ᴴ diag(z_1, z_2, z_3) ρ_{ST} = diag(z_1, z_2, z_3) → z_1 = z_2 = z_3`), unconstrained Kähler mass-ratio unidentifiability (`∀ m_1, m_2, r > 0, ∃ z_1, z_2 > 0` achieving `(m_1² / z_1) / (m_2² / z_2) = r`), and strict alteration of physical mass-squared ratios whenever `z_1 ≠ z_2 > 0`.

## Verification Summary

- **Rust release suite:** `cargo test --release` passes `6/6` tests in `0.00 s` (`0` warnings, empty `[dependencies]`, `#![forbid(unsafe_code)]`), generating [`results-full.json`](../code/compute/physics/hyperbolic-radion-flavor-rust/results-full.json) (`0.69 ms`) and [`results-smoke.json`](../code/compute/physics/hyperbolic-radion-flavor-rust/results-smoke.json) (`0.51 ms`).
- **Strict TypeScript:** `tsc --noEmit --strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters` passes with `0` errors and strictly deterministic execution (zero pseudorandom number generation).
- **Fail-closed verifier:** [`test/verify/hyperbolic-radion-and-modular-flavor.ts`](../test/verify/hyperbolic-radion-and-modular-flavor.ts) passes `5/5` gates (`HRMF-1` through `HRMF-5`) in both full (`< 10 ms`, `~101 MB` RSS) and `--allow-smoke` (`< 10 ms`, `~77 MB` RSS) modes, achieving `< 10⁻⁹` TS-Rust parity and killing `10/10` live perturbed-computation mutants (`0` survivors).
- **Constructive Lean 4.35.0:** `lake build Vibe.HyperbolicRadionAndModularFlavor` succeeds with `0` errors, `0` warnings, `5` public theorems, and pure `[propext, Classical.choice, Quot.sound]` axioms.
