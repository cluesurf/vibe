# Fundamental Physics Walls and Nuisance-Projected Identifiability

This note documents the mathematical derivations, deterministic verification results, Lean 4.35.0 formal theorems, and explicit open boundaries across four unsolved physical frontiers alongside two empirical identifiability protocols and an automated manuscript dependency checker.

Every numerical value reported below is reproduced deterministically by `test/verify/physics-walls-and-identifiability.ts` (7/7 fail-closed gates, 6/6 negative-control mutants killed, 19.1 ms runtime, 131.0 MB RSS) and `task/check-paper-dag.ts`, paired with three public Grade-A headline theorems (plus three demoted private algebraic helpers) in `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`.

## Conceptual Dependency Graph

```text
[Version-Locked Constants & Artifact SHA-256 Digests]
   |-- CODATA-2022 (G_N, hbar, c, e, M_Pl, ell_P)
   |-- PDG-2024 (M_Z, alpha_EM^-1(M_Z), sin^2 theta_W, alpha_s, alpha_EM^-1(0))
   |-- Live Public JSON Bundles (Planck PR3, DESI DR2, Pantheon+, SH0ES, D_4 Rust JSONs)
   v
[Tooling & Empirical Identifiability]                [Four Fundamental Physics Walls]
   |-- Paper Backward-DAG Checker                       |-- Wall 2.1: 4D D_4 YM Crossover [beta_D, beta_UV]
   |     \input linearization -> Tarjan SCC             |     1-loop Lambda_{D_4}/Lambda_{Z^4} + Dobrushin + Balaban
   |     0 undefined refs, 0 cycles, Lean map           |-- Wall 2.2: Double-Horizon Warp lambda^{-2k}
   |-- Orthogonal Nuisance Projector P_perp             |     k = 80 -> 10^-122.49 + 4D unimodular decoupling
   |     P_perp = I - J_nu (J_nu^T J_nu)^+ J_nu^T       |-- Wall 2.4: Spin(10) RGE From M_heavy ~ 1.24e16 GeV
   |     |-- N = 84 2x2 TMS-EEG (rank 2 vs collapse)    |     1-loop slope obstruction + 2-loop PS split threshold
   |     |-- 4-Probe Cosmology (252 obs, Planck null)   |-- Wall 2.5: Non-Amenable Two-Sided Dispersion
   v                                                          N_D >= 18^D + T U T = U^-1 -> boundary isolation
[3 Public Lean 4.35.0 Headlines + 3 Private Helpers] + [6/6 Negative-Control Mutants Killed]
```

## Epistemic Scope and Boundary Summary

| Arena | Proven Algebra or Live Verification (Tier A / B) | Explicit Open Boundary (Tier C) |
| --- | --- | --- |
| Manuscript DAG (`0018`, `0019`, `0020`) | 287 labels, 356 references, 25 theorem/equation derivation edges, 0 cycles, 0 undefined targets | Prose forward previews (164 total) remain narrative signposts outside proofs |
| Human TMS-EEG (`N = 84`, `2 × 2`) | Balanced `rank(P_⊥ J_θ) = 2`, `σ_min = 14.050`, `κ_F = 1.353`, 100% nuisance-orthogonal vs confounded `rank = 1` collapse | In-silico identifiability certification only, not human laboratory measurement |
| Four-Probe Cosmology (252 observables) | `rank(P_⊥ J_θ) = 3`, `A_log` retains 100.0% orthogonality yet yields Planck PR3 TT+TE+EE `p = 0.850` (`Null`) | No primordial log-oscillation signal detected in Planck PR3 |
| Wall 2.1 (`D₄` Yang-Mills) | Exact 1-loop `Λ_{D₄}/Λ_{ℤ⁴}` (`0.34371` `SU(2)`, `0.29875` `SU(3)`), Dobrushin `β_D`, Balaban `β_UV` window bounded | Analytic gap continuity across `[β_D, β_UV]` remains the open Clay Millennium problem |
| Wall 2.2 (Cosmological Constant `Λ`) | Exact `(λ⁻¹^k)² = λ⁻¹^(2k)` gives `10⁻¹²²·⁴⁹` at `k = 80` (`0.46` decades from `ρ_Λ / M_Pl⁴`) plus exact 4D unimodular shift decoupling | Deriving `k = 80` dynamically and fixing the `2.87×` `O(1)` prefactor from bare `U` remain open |
| Wall 2.4 (`Spin(10)` RGE) | `M_heavy = 1.24` to `1.30 × 10¹⁶ GeV` sits `1.56×` to `1.64×` (`~1.60×`, `+0.19` to `+0.21` decades, corresponding to `5.9×` to `7.2×` or `~6.6×` uncertainty on `τ_p ∝ M_X⁴`) above 2-loop gauge + `(y_t, y_b, y_τ)` Pati-Salam `M_GUT = 7.95 × 10¹⁵ GeV` | Pure single-scale non-SUSY SM misses unification by `Δα⁻¹ = 8.13` (`sin² θ_W = 0.20743`), and heavy threshold splittings carry a `~6.6×` proton-lifetime uncertainty |
| Wall 2.5 (Past Hypothesis) | `N_D ≥ 18^D` eliminates finite-box Poincaré recurrence, and `T U T = U⁻¹` proves exact two-sided dispersion symmetry | Initial low-entropy boundary smoothness at the waist remains an external boundary condition |

## Automated Paper Backward-DAG Audit

`task/check-paper-dag.ts` audits all `12` active LaTeX manuscripts (`text/0018-*` through `text/0029-*`, with the initial three-paper `0018..0020` snapshot tabulated below) in exact `\input{...}` document order, stripping LaTeX comments while preserving escaped percent signs. It extracts every `\label`, `\ref`, `\eqref`, `\pageref`, `\autoref`, and `\cref` token, constructs the directed dependency graph across theorem, lemma, proposition, corollary, definition, and equation nodes (combining direct proof/theorem references with paragraph-local derivation references), and runs Tarjan's strongly connected components algorithm to detect circular dependencies. It also inventories Lean `thm_*` and `<Module>.lean` citations against `code/proof/comparator.json` and `code/proof/Vibe/`.

| Manuscript | Files Scanned | Labels (`thm`/`eq` Nodes) | References | DAG Edges (`direct + para`) | Cycles | Undefined Targets | Lean Modules Cited |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Paper `0018` | 12 | 82 (35) | 150 | `0 + 3` | 0 | 0 | 10 (`9` in comparator, `1` root `Vibe.lean`, `0` missing) |
| Paper `0019` | 9 | 75 (45) | 127 | `0 + 7` | 0 | 0 | 0 |
| Paper `0020` | 9 | 130 (90) | 79 | `10 + 5` | 0 | 0 | 0 |
| Total | 30 | 287 (170) | 356 | 25 (`10 + 15`) | 0 | 0 | 10 (`0` missing) |

Across all three manuscripts, zero forward references occur inside any theorem, proof, or equation environment, zero duplicate labels exist, and zero circular dependencies occur.

## Nuisance-Projected Jacobian Conditioning

Statistical power alone cannot separate a target physical effect from conventional instrumental or astrophysical nuisances. Given a whitened forward observable map with target Jacobian `J_θ` and nuisance Jacobian `J_ν`, the orthogonal projector onto the nuisance-free subspace is

```text
P_⊥ = I - J_ν (J_νᵀ J_ν)⁺ J_νᵀ
σ_min = min singular value of (P_⊥ J_θ)
κ_F = (σ_max / σ_min)²
```

Theorem `thm_pw_nuisance_projector_idempotent_and_orthogonal` proves unconditionally for arbitrary real finite-dimensional matrices that `P_⊥ᵀ = P_⊥`, `P_⊥² = P_⊥`, `P_⊥ J_ν = 0`, `P_⊥ (J_θ + J_ν A) = P_⊥ J_θ`, and `vᵀ (P_⊥ J_θ)ᵀ (P_⊥ J_θ) v ≥ 0`. The verifier `test/verify/physics-walls-and-identifiability.ts` computes `P_⊥` via exact symmetric Jacobi eigendecomposition and applies it to both empirical protocols.

### Prospective Human TMS-EEG Protocol (`PW-1`)

For the prospective `N = 84` `2 × 2` arousal-canceling factorial protocol over integration `I` and `C`-odd valence `V`, each of the four factorial cells `(±I, ±V)` feeds three whitened channels (`PCI`, frontal alpha asymmetry `FAA`, and late positive potential `LPP`), yielding a `12 × 2` target Jacobian `J_θ` projected against a `12 × 4` nuisance subspace spanning `C`-even arousal, baseline alpha offset, scalp EMG artifact, and uniform baseline drift.

| Design Configuration | `rank(P_⊥ J_θ)` | `σ_min(P_⊥ J_θ)` | `σ_max(P_⊥ J_θ)` | `κ_F` | Retention `‖P_⊥ j_k‖ / ‖j_k‖` | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Balanced `2 × 2` arousal-canceling | `2 / 2` | `14.0499` | `16.3438` | `1.3532` | `100.0%`, `100.0%` | Well-conditioned |
| Non-orthogonal arousal-confounded (`V = a`) | `1 / 2` | `1.62 × 10⁻¹³` | `14.0499` | `∞` | Collapse | Unidentifiable |
| Rank-1 collapse control (`V = f(I)`) | `1 / 2` | `0.00` | `19.8696` | `∞` | Collapse | Rejected |

Theorem `thm_pw_balanced_2x2_valence_arousal_orthogonality` formalizes the exact `4 × 4` algebraic mechanism behind this separation. In the balanced factorial basis `c_I = (+1, +1, -1, -1)` and `c_V = (+1, -1, +1, -1)`, both target columns sit strictly orthogonal to `C`-even arousal `(1, 1, 1, 1)` with projected Gram determinant `16 > 0`, whereas any confounded valence vector in `span(arousal, c_I)` collapses to exact determinant `0` after nuisance projection.

### Four-Probe Cosmology Likelihood (`PW-2`)

The four-probe cosmological verifier loads the locked public data bundles directly from disk and forms a `252`-observable Cholesky-whitened forward map combining Planck 2018 PR3 binned TT (`83` bins), TE (`66` bins), and EE (`66` bins) spectra, Planck compressed CMB distance priors `(R, l_A, ω_b)` (`3` correlated observables), DESI DR2 2025 BAO (`13` correlated observables), Pantheon+ 20-bin Hubble-flow Type Ia supernovae (`20` correlated observables), and SH0ES 2022 `H₀` (`1` observable).

Projecting out the four conventional background and calibration nuisance parameters `ν = (H₀, Ω_m, r_d, M_B)` against `θ = (A_log, w_0, w_a)` at the exact `{3,4,3,4}` Steinberg log-oscillation frequency `ω_log = 2π / ln(λ_ball) = 2.162338` yields:

- Full rank `rank(P_⊥ J_θ) = 3 / 3` with singular values `[678.40, 42.15, 4.48]` and Fisher condition number `κ_F = 2.294 × 10⁴`.
- Extending to both oscillation phases `θ = (A_cos, A_sin, w_0, w_a)` preserves full rank `4 / 4` (`σ_min = 4.479`, `κ_F = 2.513 × 10⁴`).
- Per-parameter nuisance retention separates high-frequency CMB oscillations from smooth dark-energy evolution: `A_log` retains `100.00%` of its norm after projecting out `(H₀, Ω_m, r_d, M_B)`, whereas `w_0` retains `12.23%` and `w_a` retains `13.17%`.
- Evaluating the live Planck PR3 data directly at `ω_log = 2.162338` confirms that `A_log` is both well-conditioned and empirically absent: TT-only (`83` bins) gives `Δχ² = 0.1059` (`p = 0.9484`), and joint TT+TE+EE (`215` bins) gives `A_hat = 0.00101`, `Δχ² = 0.3243`, and `p_local = 0.8503` (mechanical verdict `Null`).

## Wall 2.1: Four-Dimensional `D₄` Yang-Mills Crossover Window

The strong-coupling mass-gap regime and the weak-coupling ultraviolet regime on the flat `D₄` triangular-plaquette lattice are both rigorously controlled, leaving an explicit finite intermediate crossover window `[β_D, β_UV]` where analytic gap continuity remains open.

Independent 4D Brillouin-zone Neville quadrature reproduces both exact unit-volume scalar tadpoles (`I₀^{ℤ⁴} = 0.154933`, `I₀^{D₄, vol1} = 0.195487`, matching Celmaster's shift `ΔF₀^{vol1} = 1.91834`) and reconciles the 1-loop background-field matching `Λ_{D₄}^{vol1} / Λ_{ℤ⁴} = exp(-(c_{D₄} - c_{ℤ⁴}) / (2 b₀))` against `code/compute/physics/d4-perturbation-rust/results-full.json` and the certified integrated-arm `B₉(U)` Dobrushin records in `code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json`.

| Gauge Group | `Λ_{MS} / Λ_{D₄}^{vol1}` | `Λ_{D₄}^{vol1} / Λ_{ℤ⁴}` | Certified `β_D` (Disjoint / Overlap) | Mapped MC Scaling Onset `β_MC` | Conservative Balaban `β_UV` | Open Window in Bare `g₀² = N_c / β` |
| --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `57.6930` | `0.343706` | `0.296` / `0.311` | `1.448` | `18.563` | `[0.108, 6.431]` |
| `SU(3)` | `96.4648` | `0.298746` | `0.581` / `0.589` | `3.405` | `49.500` | `[0.061, 5.093]` |

Subsequent coupled `B₁₇` certification in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md) (`Vibe.CertifiedB17YangMillsAndWittenSchrodinger`) upgrades the audited strong-coupling Dobrushin ceilings from the `B₉` values above (`0.311` / `0.589`) to `SU(2)` `β_D = 0.317` and `SU(3)` `β_D = 0.601`.

Here `β_UV` corresponds to requiring the exact weak-coupling `D₄` triangular-plaquette fluctuation `1 - ⟨P⟩_{D₄} = (11/64)(N_c² - 1) / β` (which is `11/16` times the `ℤ⁴` square-plaquette slope) to sit below the conservative small-field threshold `1/36`. Theorem `thm_pw_d4_ym_crossover_window_and_lambda_matching` proves the exact `Λ`-ratio contraction `0 < Λ_{D₄} / Λ_{ℤ⁴} < 1`, the `11/16 < 1` plaquette slope reduction, and the coupling-inversion ordering `0 < g_UV² < g_D²`. Bridging `[β_D, β_UV]` unconditionally without Monte Carlo remains the open Clay Millennium Yang-Mills problem.

## Wall 2.2: Double-Horizon Exponential Scaling and Unimodular Decoupling

On the `{3,4,3,4}` hyperbolic honeycomb, each cell-center step across a shared octahedral facet has exact hyperbolic distance `η₀ = arccosh(3)` and exact horosphere warp factor `λ = 3 + 2√2 ≈ 5.828427` (`λ⁻¹ = 3 - 2√2`).

Comparing integer shell depth `k = 80` against Planck 2018 cosmology (`H₀ = 67.36 km/s/Mpc`, `Ω_Λ = 0.6847`) and CODATA-2022 `ℓ_P` yields two tightly coupled geometric ratios:

- Single-horizon ratio: `λ⁻⁸⁰` gives `log₁₀(λ⁻⁸⁰) = -61.2441`, within `0.31` decades of the observed Planck-to-Hubble ratio `log₁₀(ℓ_P / R_H) = -60.9293`.
- Double-horizon density ratio: squaring via `(λ⁻¹^k)² = λ⁻¹^(2k)` gives `λ⁻¹⁶⁰ = 3.249 × 10⁻¹²³` (`log₁₀ = -122.4882`), within `0.46` decades (a linear factor of `2.87×`) of the observed vacuum energy density in full Planck units `ρ_Λ / M_Pl⁴ = 3 Ω_Λ (ℓ_P / R_H)² / (8π) = 1.132 × 10⁻¹²³` (`log₁₀ = -122.9461`). In reduced Planck units `M̄_Pl = M_Pl / √(8π)`, `log₁₀(ρ_Λ / M̄_Pl⁴) = -120.1457`.

Theorem `thm_pw_double_horizon_warp_and_unimodular_decoupling` proves both the exact algebraic identity `(λ⁻¹^k)² = λ⁻¹^(2k)` with strict monotone decay in `k` and exact four-dimensional trace-free unimodular decoupling: for any non-degenerate `4 × 4` metric satisfying `Tr(g⁻¹ g) = 4`, the trace-free stress-energy projection `T_tf(T) = T - (1/4) Tr(g⁻¹ T) g` satisfies `T_tf(T + c g) = T_tf(T)` for every constant vacuum energy shift `c` (verified numerically to `2.19 × 10⁻¹⁴` at `c = 100`).

Two explicit open problems remain untouched by this match: unimodular decoupling removes radiative vacuum shifts from the local field equations without fixing the integration constant `Λ_int`, and bare unitary dynamics `U = P ∘ C` does not yet derive `k = 80` or the `2.87×` prefactor dynamically.

## Wall 2.4: `Spin(10)` Gauge Running From the Coarse-Graining Scale

Reconciling Bekenstein-Hawking horizon entropy with Sakharov induced gravity and an induced `Spin(10)` ultraviolet tower (`48 × 16` Dirac fermions) fixes a coarse-graining ratio `b_min = √(N_eff / N_crit)` of `9.191` (universal dispersion) or `8.746` (`D₄` Wilson `r_W = 1`), placing the heavy unification threshold `M_heavy` at `1.237 × 10¹⁶ GeV` (universal) to `1.300 × 10¹⁶ GeV` (Wilson).

Gate `PW-5` runs coupled 1-loop and 2-loop RK4 Standard Model and Pati-Salam (`SU(4)_C × SU(2)_L × SU(2)_R`) renormalization-group equations including top, bottom, and tau Yukawa feedback (`y_t, y_b, y_τ` via the Machacek-Vaughn two-loop matrix) together with non-circular perturbative `MS-bar` to on-shell QED running (`α_EM⁻¹(M_Z) → α_EM⁻¹(0)`) to test both single-scale and split-threshold `Spin(10)` unification against PDG-2024 measurements (`α_EM⁻¹(M_Z) = 127.951`, `sin² θ_W = 0.23122`, `α_s(M_Z) = 0.1180`, `α_EM⁻¹(0) = 137.0360`).

| Unification Branch | Scales | Unification Miss `Δα⁻¹` | Predicted `α_EM⁻¹(M_Z)` | Predicted `sin² θ_W(M_Z)` | Predicted `α_s(M_Z)` | Predicted `α_EM⁻¹(0)` |
| --- | --- | --- | --- | --- | --- | --- |
| Single-scale non-SUSY SM at `M_heavy` | `M_GUT = 1.237 × 10¹⁶ GeV` | `8.20` (1L) / `8.13` (2L + Yuk) | `140.09` | `0.20743` | `0.1180` (anchor) | `149.94` |
| Exact split `Spin(10) → PS → SM` | `M_PS = 1.436 × 10¹¹ GeV`, `M_GUT = 7.947 × 10¹⁵ GeV` | `< 10⁻¹³` (exact) | `127.951` | `0.23122` | `0.11800` | `137.0375` |
| Split PS pinned at `M_GUT = M_heavy` | `M_PS = 8.846 × 10¹⁰ GeV`, `M_GUT = 1.237 × 10¹⁶ GeV` | `0.344` | `127.747` | `0.23163` | `0.12308` (`Δα_s = +0.00508`) | `136.820` |

Two complementary facts stand out cleanly without parameter fudging:

1. Pure single-scale non-SUSY Standard Model running fails exact unification at every scale. The 1-loop single-scale unification condition requires `(α₁⁻¹ - α₂⁻¹) / (α₂⁻¹ - α₃⁻¹) = 218 / 115 = 1.8957`, whereas PDG-2024 gives `1.3943`, producing the `Δα⁻¹ = 8.13` 2-loop (+Yukawa) miss and a `0.0238` shift in `sin² θ_W`.
2. Introducing the minimal Pati-Salam intermediate breaking scale yields a non-singular `2 × 2` linear threshold system (`det = -386 / 9 ≠ 0`) whose zero-threshold 2-loop (+Yukawa) unification scale `7.947 × 10¹⁵ GeV` lies `1.56×` below `M_heavy^{univ} = 1.237 × 10¹⁶ GeV` and `1.64×` below `M_heavy^{Wilson} = 1.300 × 10¹⁶ GeV` (an average `~1.60×` scale uncertainty between `M_heavy` and `M_GUT`). Because proton decay scales as `τ_p ∝ M_X⁴`, this `1.56×` to `1.64×` (`~1.60×`) scale gap translates into a `5.9×` to `7.2×` (`~6.6×`) uncertainty on the predicted proton lifetime `τ_p`. Pinning `M_GUT = M_heavy` with zero GUT threshold splitting leaves a residual mismatch `Δα_GUT⁻¹ = 0.344` (`Δα_s = +0.00508`), within standard `O(1)` heavy-multiplet threshold splittings (`45_H`, `120_H`, `126_H`).

## Wall 2.5: Non-Amenable Two-Sided Dispersion and Boundary Isolation

On a finite periodic lattice, Poincaré recurrence returns any finite-dimensional unitary system arbitrarily close to its initial state. On the infinite `{3,4,3,4}` cusp graph, shell counts obey the exact Steinberg recurrence `N_0 = 1, N_1 = 18, N_2 = 330, N_3 = 6034, N_4 = 110298, ...` with `N_D ≥ 18^D` for every `D ∈ ℕ` (`N_12 = 1.374 × 10¹⁵`).

Theorem `thm_pw_nonamenable_twosided_dispersion_and_no_recurrence` proves two exact structural statements side by side:

1. **No finite-box recurrence:** Because `18^D ≤ S(D)`, both the accessible shell count `S(D)` and the ternary state volume `3^{S(D)}` strictly exceed every finite integer bound `M`, ruling out finite-box Poincaré recurrence on the infinite graph.
2. **Exact two-sided temporal dispersion symmetry:** For any dynamics `U` with inverse `U⁻¹` and time-reversal involution `T` obeying `T ∘ U = U⁻¹ ∘ T`, every `n`-step forward evolution conjugates exactly to `n`-step backward evolution (`T(U^[n] x) = U⁻¹^[n](T x)`). For every `T`-invariant radial observable `R` (`R(T x) = R(x)`) and every `T`-symmetric minimum-support waist state `x₀` (`T x₀ = x₀`), dispersion expands identically in both temporal directions: `R(U⁻¹^[n] x₀) = R(U^[n] x₀)`.

Gate `PW-6` verifies this behavior live on an exact orthogonal `b = 18` radial Grover quantum walk (`‖T U T - U⁻¹‖_F = 0.00`), measuring `max |⟨r(+t)⟩ - ⟨r(-t)⟩| = 0.00` across `t = 1..12` while `⟨r(±t)⟩` expands strictly outward from `0` to `8.0846`. Hyperbolic non-amenability removes finite-box recurrence while leaving the choice of a low-entropy smooth waist (the Past Hypothesis) cleanly isolated as an initial boundary condition.

## Lean 4.35.0 Theorems and Negative-Control Mutant Audit

`code/proof/Vibe/PhysicsWallsAndIdentifiability.lean` contains three public Grade-A headline theorems (plus three demoted `private theorem` algebraic helpers: `thm_pw_d4_ym_crossover_window_and_lambda_matching`, `thm_pw_double_horizon_warp_and_unimodular_decoupling`, and `thm_pw_spin10_rge_unification_miss_and_threshold_shift`) with explicit `Scope:` and `Does not prove:` declarations within the first 60 lines, zero `sorry`, zero custom `axiom`, zero `native_decide`, and zero `open Classical`:

1. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_nuisance_projector_idempotent_and_orthogonal`
2. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_balanced_2x2_valence_arousal_orthogonality`
3. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_nonamenable_twosided_dispersion_and_no_recurrence`

Gate `PW-7` executes six deterministic per-equation negative-control mutants (`PW-M1` corrupted `P_⊥` projector, `PW-M2` confounded TMS-EEG design, `PW-M3` `5%` injected Planck log-oscillation signal, `PW-M4` inverted `Λ_{ℤ⁴}/Λ_{D₄}` ratio, `PW-M5` perturbed `k = 70` cosmological shell depth, and `PW-M6` unitary non-palindromic time-reversal break) and confirms `6/6` mutants killed with `0` survivors.
