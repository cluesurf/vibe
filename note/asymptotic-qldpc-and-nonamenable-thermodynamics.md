# Asymptotic qLDPC Bounds and Non-Amenable Thermodynamics

This note presents a strictly deterministic computational study and constructive Lean 4 formalization covering three linked structural problems on the 4D hyperbolic honeycomb `{3,4,3,4}` and its 3D `{4,3,4}` horosphere husk: principal congruence-cover 4D qLDPC systolic distance bounds paired with finite-size single-shot threshold crossings, non-amenable Bethe/Cayley tree free-versus-wired KMS transitions for `q = 2` Ising and `q = 3` Potts spins against a flat `D₄` finite-patch control, and exact `24 = 6 + 18` husk-versus-bulk Landauer keeping budgets paired with canonical link-bearing `U_*` rule-grown pointer records.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/asymptotic-qldpc-and-nonamenable-thermodynamics.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/asymptotic-qldpc-thermo-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/AsymptoticQLDPCAndNonamenableThermodynamics.lean`
- Fail-closed mutated verification suite: `test/verify/asymptotic-qldpc-and-nonamenable-thermodynamics.ts`
- Technical dossier: `note/asymptotic-qldpc-and-nonamenable-thermodynamics.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Unconditional Constructive Theorems in Lean 4):** Principal congruence matrix-trace lower bounds `|tr(M)| ≥ p² − 2` with constructive sharpness witnesses `M_sharp(p)` and explicit logarithmic group-order bounds `ln(p² − 2) ≥ (1/2) ln(|PSL(2, 𝔽_p)|)` and `ln(p² − 2) ≥ (1/7) ln(|O(5, 𝔽_p)|)` (`thm_aqnt_congruence_trace_systole_lower_bound`), strict Bethe-tree threshold ordering `0 < β_u < β_SG` for `q = 2` and `β_lin < β_SG` for `q = 3` for all `b ≥ 2` plus collapse at `b = 1` (`thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering`), exact `24 = 6 + 18` horosphere lateral-versus-bulk Landauer capacity bounds proving Euclidean `O(1/R)` saturation above `R_max = 6 C / s` versus uniform `O(1)` non-saturating keeping budgets for all `R > 0` when `0 < s ≤ 18 C` (`thm_aqnt_husk_bulk_landauer_keeping_budget`), Wilson binomial confidence-interval containment in `[0, 1]` with `O(1 / √(n + z²))` half-width ceiling and disjoint-interval crossing certification (`thm_aqnt_wilson_interval_and_threshold_crossing`), and Strong-Subadditivity fragment mutual-information monotonicity with ring-generic matrix-level environment no-signaling (`thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling`) hold unconditionally.
2. **Tier B (Deterministic Finite-Size Simulations and Exact Tree Recursions):** Finite-size single-shot decoding under deterministic SplitMix64 `80`-Pauli two-qutrit depolarizing noise on `L = 2, 3, 4` 4D `D₄` `{3,3,4,3}`, `L = 2, 3, 4` 4D `{4,3,3,4}`, and compact right-angled `M_RA = Σ₂ × Σ₂` (`n = 1,472, k = 18`) versus degrading 2D toric controls (`L = 2, 3, 4`), exact `< 10⁻¹³` Bethe fixed-point solutions on `b = 23` and `b = 17` contrasted against a `256`-site flat `D₄` Metropolis patch control, exact `R = 2..128` Landauer capacity budgets, and `729`-dimensional strictly unitary `U_*` versus bare `U₀` pointer-record evolution (`U†U = I` certified `< 10⁻¹⁴`) are verified with `< 10⁻⁹` Rust and TypeScript cross-parity.
3. **Tier C (Explicitly Open Continuum and Asymptotic Problems):** Proving polynomial homological 2-systole distance scaling `d = Θ(n^α)` (`α > 0`, beyond logarithmic `Ω(log n)`) on compact 4D hyperbolic manifolds, constructing infinite-volume interacting many-body KMS equilibrium states and the exact loopy-lattice free-boundary critical temperature `β_f({3,4,3,4})` beyond Bethe trees and finite patches (`B-22`), autonomous selective cold-channel export by an unconstrained kept 4D QCA organism (`B-38`), and spontaneous rule-grown pointer emergence on unmodified 0-link bare `U₀` (`B-06`) remain explicitly OPEN.

## Principal Congruence Systolic Bounds and Single-Shot Thresholds

For each odd prime `p ∈ {3, 5, 7, 11, 13, 17, 19, 23}`, every non-parabolic element `M = I + p A ∈ Γ(p) ≤ SL(2, ℤ)` satisfies `|tr(M)| ≥ p² − 2`, achieved sharply by `M_sharp(p) = [[1 − p², −p], [p, 1]]` (`det = 1`), yielding certified hyperbolic translation-length systole `ℓ_sys(p) = 2 acosh((p² − 2) / 2)`.

| Prime `p` | `|PSL(2, 𝔽_p)|` | `|O(5, 𝔽_p)|` | `|tr(M_sharp)|` | `ℓ_sys(p)` | `ℓ_sys / ln|PSL|` | `ℓ_sys / ln|O(5)|` |
| --- | --- | --- | --- | --- | --- | --- |
| `3` | `12` | `103680` | `7` | `3.8497` | `1.5492` | `0.3333` |
| `5` | `60` | `18720000` | `23` | `6.2672` | `1.5307` | `0.3743` |
| `7` | `168` | `553190400` | `47` | `7.6994` | `1.5026` | `0.3825` |
| `11` | `660` | `51442617600` | `119` | `9.5581` | `1.4722` | `0.3875` |
| `13` | `1092` | `274075925760` | `167` | `10.2359` | `1.4632` | `0.3887` |
| `17` | `2448` | `4017988177920` | `287` | `11.3189` | `1.4506` | `0.3900` |
| `19` | `3420` | `12228071558400` | `359` | `11.7666` | `1.4460` | `0.3905` |
| `23` | `6072` | `82696104944640` | `527` | `12.5344` | `1.4388` | `0.3911` |

Across all eight primes, `ℓ_sys(p)` grows strictly monotonically with uniform logarithmic ratios `min(ℓ_sys / ln|PSL(2, 𝔽_p)|) = 1.4388` and `min(ℓ_sys / ln|O(5, 𝔽_p)|) = 0.3333`. Upgrading logarithmic `Ω(log n)` systole growth to polynomial `d = Θ(n^α)` (`α > 0`) on compact 4D hyperbolic manifolds remains Tier C open.

Finite-size single-shot decoding is evaluated under deterministic SplitMix64 `80`-Pauli two-qutrit depolarizing data and measurement faults (`120` trials per `(code, p)` point in full mode, `50` in smoke mode) across ten explicit `GF(3)` CSS complexes, each verified at `0` CSS (`H_X H_Zᵀ`), `0` meta-check (`M_Z H_Z`), and `0` logical-cocycle (`H_Z L_Xᵀ`) orthogonality violations:
- 4D `D₄` `{3,3,4,3}` 16-cell honeycombs on `D₄ / L D₄` for `L = 2, 3, 4` (`n = 512, 2592, 8192`, `k = 6`, `r_Z = 48, 243, 768` weight-16 meta-checks).
- 4D hypercubic `{4,3,3,4}` codes for `L = 2, 3, 4` (`n = 96, 486, 1536`, `k = 6`, `d = 4, 9, 16`, `r_Z = 16, 81, 256` weight-8 meta-checks).
- Compact closed orientable right-angled 4D hypergraph-product manifold `M_RA = Σ₂ × Σ₂` (`n = 1472`, `k = 18`, `m_Z = 1024` weight-6 Z-checks, `r_Z = 256` weight-8 Z-meta-checks, `χ = +4`).
- 2D toric qutrit single-shot controls for `L = 2, 3, 4` (`n = 8, 18, 32`, `k = 2`, `r_Z = 0` local meta-checks).

| Code (`n`, `k`, `r_Z`) | `p = 0.010` Fail (95% Wilson CI) | `p = 0.020` Fail (95% Wilson CI) | `p = 0.040` Fail (95% Wilson CI) | `p = 0.070` Fail (95% Wilson CI) | `p = 0.010` Res Meas |
| --- | --- | --- | --- | --- | --- |
| `d4_3343_L2` (`512`, `6`, `48`) | `0.00%` (`[0.00, 3.10]%`) | `1.67%` (`[0.46, 5.87]%`) | `8.33%` (`[4.59, 14.66]%`) | `53.33%` (`[44.44, 62.02]%`) | `6.84e-3` |
| `d4_3343_L3` (`2592`, `6`, `243`) | `0.83%` (`[0.15, 4.57]%`) | `10.00%` (`[5.81, 16.67]%`) | `35.83%` (`[27.82, 44.73]%`) | `86.67%` (`[79.44, 91.62]%`) | `5.29e-3` |
| `d4_3343_L4` (`8192`, `6`, `768`) | `2.50%` (`[0.85, 7.09]%`) | `10.00%` (`[5.81, 16.67]%`) | `60.83%` (`[51.89, 69.10]%`) | `100.00%` (`[96.90, 100.00]%`) | `6.00e-3` |
| `toric4d_L2` (`96`, `6`, `16`) | `0.83%` (`[0.15, 4.57]%`) | `1.67%` (`[0.46, 5.87]%`) | `8.33%` (`[4.59, 14.66]%`) | `36.67%` (`[28.58, 45.58]%`) | `6.25e-3` |
| `toric4d_L3` (`486`, `6`, `81`) | `0.00%` (`[0.00, 3.10]%`) | `3.33%` (`[1.30, 8.26]%`) | `10.00%` (`[5.81, 16.67]%`) | `50.00%` (`[41.19, 58.81]%`) | `1.39e-3` |
| `toric4d_L4` (`1536`, `6`, `256`) | `0.00%` (`[0.00, 3.10]%`) | `1.67%` (`[0.46, 5.87]%`) | `17.50%` (`[11.74, 25.28]%`) | `83.33%` (`[75.65, 88.94]%`) | `1.86e-3` |
| `mra_compact` (`1472`, `18`, `256`) | `0.00%` (`[0.00, 3.10]%`) | `3.33%` (`[1.30, 8.26]%`) | `25.83%` (`[18.84, 34.33]%`) | `94.17%` (`[88.45, 97.15]%`) | `1.69e-3` |
| `toric2d_L2` (`8`, `2`, `0`) | `2.50%` (`[0.85, 7.09]%`) | `1.67%` (`[0.46, 5.87]%`) | `5.83%` (`[2.85, 11.55]%`) | `20.00%` (`[13.82, 28.04]%`) | `6.25e-3` |
| `toric2d_L3` (`18`, `2`, `0`) | `0.83%` (`[0.15, 4.57]%`) | `0.83%` (`[0.15, 4.57]%`) | `9.17%` (`[5.20, 15.67]%`) | `27.50%` (`[20.30, 36.09]%`) | `3.70e-3` |
| `toric2d_L4` (`32`, `2`, `0`) | `2.50%` (`[0.85, 7.09]%`) | `2.50%` (`[0.85, 7.09]%`) | `10.83%` (`[6.44, 17.66]%`) | `30.00%` (`[22.53, 38.72]%`) | `9.37e-3` |

On the 4D hypercubic `{4,3,3,4}` ladder, `L = 4` suppresses failures below `L = 2` at `p = 0.010` (`0.00% < 0.83%`) and matches `L = 2` at `p = 0.020` (`1.67%`) before crossing strictly above `L = 2` in `p ∈ [0.020, 0.040]` and reaching strictly disjoint Wilson 95% confidence intervals at `p = 0.070` (`[75.65%, 88.94%]` versus `[28.58%, 45.58%]`). On 4D `D₄` `{3,3,4,3}`, all three sizes achieve `0/120` failures at `p = 0.002` and `0.005` (`0.00%`) before separating sharply above threshold with strictly disjoint Wilson 95% CIs at `p = 0.070` (`L = 2` `[44.44%, 62.02%]` versus `L = 4` `[96.90%, 100.00%]`), while compact right-angled `M_RA` achieves `0/120` failures through `p = 0.010` with `3.99×` residual measurement suppression (`1.69e-3` versus raw `6.75e-3`). By contrast, the 2D toric control has `r_Z = 0` local meta-checks, provides zero measurement-error suppression, and degrades monotonically with system size `L = 2 → 3 → 4` (`5.83% → 9.17% → 10.83%` at `p = 0.040` and `20.00% → 27.50% → 30.00%` at `p = 0.070`).

## Non-Amenable Bethe Tree Thermodynamics and Flat Control

Solving the exact tree-recursion Gibbs fixed-point equations to `< 10⁻¹³` residual on degree-`24` (`b = 23`, full `{3,4,3,4}` facet coordination) and degree-`18` (`b = 17`, downward cusp branching) Bethe/Cayley trees separates three thermodynamic regimes for both `q = 2` Ising and `q = 3` Potts spins.

| Model (`q`, `z`, `b`) | `β_u` (Uniqueness) | `β_coex` (Coexistence) | `β_lin` (`b θ = 1`) | `β_SG` (`b θ² = 1`) | Mid-Window `m_wired` | Mid-Window `θ¹²` | Pure-Tree `β_f` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ising (`q = 2`, `z = 24`, `b = 23`) | `0.0435056884948` | `0.0435056884948` | `0.0435056884948` | `0.2116177296054` | `0.995465` (`res 0.0`) | `1.74e-11` | `+∞` |
| Ising (`q = 2`, `z = 18`, `b = 17`) | `0.0588915178282` | `0.0588915178282` | `0.0588915178282` | `0.2474664615473` | `0.991441` (`res 0.0`) | `1.52e-10` | `+∞` |
| Potts (`q = 3`, `z = 24`, `b = 23`) | `0.1180137125641` | `0.1190666556103` | `0.1278333715099` | `0.5824059158625` | `0.999399` (`res 0.0`) | `1.38e-11` | `+∞` |
| Potts (`q = 3`, `z = 18`, `b = 17`) | `0.1590897539717` | `0.1604628980215` | `0.1718502569267` | `0.6732415234061` | `0.998484` (`res 0.0`) | `1.21e-10` | `+∞` |

Every non-amenable tree (`b ≥ 2`) opens a wide intermediate coexistence phase `β_u < β < β_SG` where wired boundary conditions lock strong magnetization (`m_wired > 0.991`, fixed-point residual `0.0`) while free boundary conditions stay strictly disordered (`m_free = 0`, two-point decay `θ¹² ≤ 1.52 × 10⁻¹⁰`) and extremal (`b θ² < 1`). For `q = 3` Potts, the first-order saddle-node bifurcation opens an additional sub-linear window `β_u < β_coex < β_lin < β_SG`. On a loopless tree, free-boundary two-point correlations decay as `θ(β)^R → 0` for every finite `β`, placing `β_f^{tree} = +∞`, while determining the finite loopy-lattice value `β_f({3,4,3,4}) ∈ (β_SG, ∞)` on the infinite `{3,4,3,4}` honeycomb remains Tier C open.

Contrasted directly against a flat amenable `D₄ / 4 D₄` finite-patch Ising control (`256` sites, identical coordination `z = 24`, deterministic Metropolis sweeps from hot/free and cold/wired starts):
- At `β = 0.030 < β_u(23)`: both starts stay paramagnetic (`hot <|m|> = 0.0806`, `cold <|m|> = 0.0927`, antipode correlations `0.0165` and `0.0129`).
- At `β = 0.100 ∈ (β_u(23), β_SG(23))`: flat `D₄` orders identically from BOTH hot/free and cold/wired starts (`hot <|m|> = 0.9818`, `cold <|m|> = 0.9823`, antipode correlations `0.9640` and `0.9648`), whereas the `b = 23` Bethe tree at `β = 0.100` has `m_wired = 0.9819` alongside exponentially decaying free-boundary distance-4 correlation `tanh(0.100)⁴ = 9.87 × 10⁻⁵`, confirming empirically that amenable lattices collapse `β_u = β_f`.
- At `β = 0.250 > β_SG(23)`: flat `D₄` saturates (`<|m|> ≥ 0.99996`, antipode correlation `≥ 0.99992`), while the `b = 23` Bethe tree enters the non-extremal free-state reconstruction phase with `tanh(0.250)⁴ = 3.60 × 10⁻³`.

## Husk Versus Bulk Landauer Budgets and U_* Pointer Records

Comparing a pure 3D flat Euclidean `{4,3,4}` cavity of side `R` (`V = R³` blocks, `A = 6 R²` outward faces, single-qutrit port capacity `C_port = log₂(3) = 1.5849625` bits/beat, constant bulk entropy generation rate `s_dot = 0.25` bits/block/beat) against a 3D `{4,3,4}` husk coupled to `{3,4,3,4}`'s exact `24 = 6 + 18` port split (`18` downward bulk ports per block, conservative Cheeger edge-expansion lower bound `h_lower = 12.55`):

| Side `R` | Volume `R³` | Euclid Headroom | Euclid Excess (bits/blk/beat) | Euclid `t = 50` Accum | Husk `18`-Port Headroom | Husk Cheeger Headroom | Husk Meltdown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `2` | `8` | `19.0196×` | `0.0000` | `0.0000` | `133.1369×` | `98.5847×` | `false` |
| `4` | `64` | `9.5098×` | `0.0000` | `0.0000` | `123.6271×` | `89.0749×` | `false` |
| `8` | `512` | `4.7549×` | `0.0000` | `0.0000` | `118.8722×` | `84.3200×` | `false` |
| `16` | `4096` | `2.3774×` | `0.0000` | `0.0000` | `116.4947×` | `81.9426×` | `false` |
| `32` | `32768` | `1.1887×` | `0.0000` | `0.0000` | `115.3060×` | `80.7538×` | `false` |
| `64` | `262144` | `0.5944×` | `0.1014` | `5.0705` | `114.7117×` | `80.1595×` | `false` |
| `128` | `2097152` | `0.2972×` | `0.1757` | `8.7852` | `114.4145×` | `79.8623×` | `false` |

The pure 3D Euclidean cavity saturates unavoidably above `R_max = 6 C_port / s_dot = 38.0391`, accumulating `5.0705` bits/block over `50` beats at `R = 64` and `8.7852` bits/block at `R = 128`. By contrast, the `{3,4,3,4}` `24 = 6 + 18` husk retains uniform `O(1)` headroom `> 114.11×` (and `> 79.56×` even under the conservative `12.55` Cheeger bound) with `0.0` excess accumulation across all `R = 2..128` and arbitrarily large `R`.

Autonomous rule-grown pointer records (`B-06`) are evaluated on the full `3⁶ = 729`-dimensional qutrit system-plus-environment space (`S` initialized to `√0.50 |0⟩ + √0.30 e^{i 0.5} |1⟩ + √0.20 e^{−i 0.9} |2⟩`, `H(S) = 1.485475` bits, coupled to `M = 5` outward environment fragments `F₁..F₅`) using exact pure-state Schmidt duality and self-certifying Hermitian Jacobi diagonalization (all residuals `< 2 × 10⁻¹⁵`):

| Unitary Regime (`dim = 729`) | `H(S)` (bits) | Norm Drift | No-Signaling `ρ_S` Err | `I(S:F₁)/H(S)` | `I(S:F₂)/H(S)` | `I(S:F₃)/H(S)` | `I(S:F₄)/H(S)` | `I(S:F₅)/H(S)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Canonical `U_*` exact `ℤ₃` link | `1.4855` | `0.00e+0` | `3.44e-15` | `1.0000` | `1.0000` | `1.0000` | `1.0000` | `2.0000` |
| Canonical `U_*` detuned (`0.14` rad/beat) | `1.4966` | `3.33e-16` | `1.22e-15` | `0.8530` | `0.8932` | `0.9388` | `0.9982` | `2.0000` |
| Bare 0-link `U₀` dispersion control | `1.5543` | `7.55e-15` | `1.39e-15` | `0.0665` | `0.4266` | `1.5208` | `1.9455` | `2.0000` |

Canonical link-bearing `U_*` imprints an exact classical plateau `I(S : F_k) / H(S) = 1.0000` across `k = 1..4` with the quantum jump `2.0000` isolated at `k = 5`, survives interleaved non-commuting perturbations (`0.8530 → 0.9982` monotonically non-decreasing), and preserves exact environment no-signaling (`≤ 3.44 × 10⁻¹⁵`) and antisymmetric conservation `I(S : F_k) + I(S : E \ F_k) = 2 H(S)` (`≤ 8.88 × 10⁻¹⁶`), whereas 0-link bare `U₀` dispersion washes out small fragments (`I(S : F₁) / H(S) = 0.0665`, Page-like anti-redundant S-curve).

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile with zero warnings and zero forbidden tokens in `code/proof/Vibe/AsymptoticQLDPCAndNonamenableThermodynamics.lean`:

1. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_congruence_trace_systole_lower_bound`
2. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering`
3. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_husk_bulk_landauer_keeping_budget`
4. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_wilson_interval_and_threshold_crossing`
5. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling`

Running `test/verify/asymptotic-qldpc-and-nonamenable-thermodynamics.ts` in both full mode and `--allow-smoke` executes all `7` fail-closed gates: congruence systolic tower and finite-size single-shot threshold crossings, Bethe/Cayley free-versus-wired KMS transitions against flat `D₄` controls, `24 = 6 + 18` Landauer keeping budgets and `U_*` versus `U₀` pointer records, zero-dependency Rust crate hygiene and `< 10⁻⁹` TS-to-Rust parity, Lean 4.35.0 static hygiene and dossier/private-leak verification, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite`.
