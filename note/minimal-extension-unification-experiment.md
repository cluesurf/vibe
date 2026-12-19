# Minimal Extension Unification Experiment

## Architectural Question

The bare `{3,4,3,4}` automaton `U₀` over `ℤ[ζ₉][1/6]` establishes six structural results unconditionally (`{3,4,3,4}` uniqueness, `c = 1` light-cone bound, palindromic `T`/`CP`/`CPT` with `k* = 4` chirality breaking, exact unitarity, path-role interference, and no-signaling). Separate research modules resolve twenty further physics targets via distinct minimal extensions, leaving six major open physics walls. This experiment asks a single disciplined question. What is the smallest backward-compatible extension `U_ext` sitting directly on top of bare `U₀` such that setting its extension registers to trivial recovers `U₀` bit for bit, preserving every bare Tier-A theorem untouched while closing or narrowing as many open physics walls as possible without numerology or invented fits?

## Definition of `U_ext`

The minimal unified extension adds two local registers to the native 24-cell `{3,4,3,4}` hardware over `ℤ[ζ₇₂][1/6]` together with one physical scale identification.

1. **Unified directed-edge connection register** `U_e = (U_e^grav, U_e^gauge) ∈ Spin(4) × Spin(10)`. Its discrete native base lives in `(2T_L × 2T_R) × (W₂ × U(1)_Y)` where `2T = SL(2, 3)` is the 24-element Hurwitz unit group of the 24-cell itself and `W₂ = ⟨X₃, Z₃, V_H, T₃⟩ ⊂ SU(3)` acts over `ℤ[ζ₉][1/6]` without finite-subgroup freezing. Covariant streaming replaces bare hop `S` with `S_cov[U_e]`, and a gauge-invariant plaquette holonomy phase `M_plaq[U_e]` vanishes identically when `U_e = (1, 1)`.
2. **Deterministic memoryless-reversible aperiodic multi-frame clock** on the native `24 = 8 + 8 + 8` orthoplex bank decomposition of the 24-cell. Every 12-beat epoch sweeps all three mutually orthogonal 4-frames (12 antipodal `D₄` root lines). At each epoch rollover, exact Lubotzky-Phillips-Sarnak `S₅` norm-5 Hurwitz generators `{1 ± 2i, 1 ± 2j, 1 ± 2k}` (angle `arctan(2)`) rotate the left and right `Spin(4)` frame factors deterministically using quadratic irrationals `√2`, `√3`, and `√5` computed directly from the integer epoch index.
3. **Fixed physical ultraviolet cutoff** `a = ℓ_Pl`. Lattice spacing is treated as the physical Planck length rather than an artificial regulator sent to `a → 0⁺`, converting ultraviolet continuum limits into finite discrete blocking depths while keeping the mathematical Clay `a → 0⁺` question explicitly separate.

When the edge connection is set to `U_e = (1, 1)` and the frame clock is held fixed, every layer of `U_ext` reduces identically to bare `U₀`. No bare Tier-A proof is altered or weakened.

## Live Experimental Verification

All numerical tables below were generated live with zero external dependencies by executing:

```sh
node --experimental-strip-types test/experiment/minimal-extension-unification-lab.ts
```

The implementation lives in [code/physics/minimal-extension-unification-lab.ts](../code/physics/minimal-extension-unification-lab.ts) and the fail-closed runner lives in [test/experiment/minimal-extension-unification-lab.ts](../test/experiment/minimal-extension-unification-lab.ts). All assertions passed in `237.1 ms` with zero floating-point PRNGs.

---

## Probe 1 Results

### Exact Reduction to Bare `U₀`

Exact BigInt arithmetic over `ℤ[ζ₉][1/6]` verifies `U_ext[U_e = (1, 1)] = U₀` across all five representative state sectors with zero amplitude difference, exact unit norm, and zero memoryless reversal drift.

| Test State | Difference vs `U₀` | Exact Unit Norm | Reversal Difference | Branches |
| :--- | :---: | :---: | :---: | :---: |
| Quiescent vacuum `\|V₁⟩` | `0` | `true` | `0` | `1` |
| Single-vibe excitation | `0` | `true` | `0` | `4` |
| Identical pair (`M_pair` 12-line scatter) | `0` | `true` | `0` | `12` |
| Opposite-sign neutral pair (`K` bounce) | `0` | `true` | `0` | `4` |
| Mixed-role pair (`M_meet` swap) | `0` | `true` | `0` | `2` |

Activating nontrivial `2T_L × 2T_R × W₂ × U(1)_Y` links preserves exact unitarity (`true`), exact memoryless reversal (`revDiff = 0`), and exact local gauge covariance `G ∘ U_ext[U_e] = U_ext[U_e^G] ∘ G` (`gaugeCovDiff = 0`), while producing a genuine physical holonomy shift (`16` changed basis amplitudes relative to bare `U₀`).

### Finite-Cutoff `D₄` vs Cubic `ℤ⁴` Anisotropy

Direct summation over the 24 unit-normalized `D₄` roots confirms exact fourth-order `SO(4)` isotropy (`defect = 8.88 × 10⁻¹⁶`) and calibrates the leading tree-level directional velocity splitting to `(1/5760)(E / M_Pl)⁴` on `D₄` versus `(1/32)(E / M_Pl)²` on cubic `ℤ⁴`, using CODATA 2022 `M_Pl = 1.22089 × 10¹⁹ GeV`.

| Physical Scale | Energy `E` (GeV) | Cubic `ℤ⁴` `O(E²)` | `D₄` `O(E⁴)` | `D₄` Suppression Gain | `D₄` / Crab (`10⁻¹⁵`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Electroweak VEV `v` | `2.46 × 10²` | `1.27 × 10⁻³⁵` | `2.87 × 10⁻⁷¹` | `4.43 × 10³⁵×` | `2.87 × 10⁻⁵⁶` |
| LHC collision (`14 TeV`) | `1.40 × 10⁴` | `4.11 × 10⁻³²` | `3.00 × 10⁻⁶⁴` | `1.37 × 10³²×` | `3.00 × 10⁻⁴⁹` |
| Crab Nebula (`10¹⁴ eV`) | `1.00 × 10⁵` | `2.10 × 10⁻³⁰` | `7.81 × 10⁻⁶¹` | `2.68 × 10³⁰×` | `7.81 × 10⁻⁴⁶` |
| UHECR GZK (`10²⁰ eV`) | `1.00 × 10¹¹` | `2.10 × 10⁻¹⁸` | `7.81 × 10⁻³⁷` | `2.68 × 10¹⁸×` | `7.81 × 10⁻²²` |
| GUT scale (`2 × 10¹⁶ GeV`) | `2.00 × 10¹⁶` | `8.39 × 10⁻⁸` | `1.25 × 10⁻¹⁵` | `6.71 × 10⁷×` | `1.25` |

Tree-level `D₄` cutoff anisotropy sits 45 orders of magnitude below the Crab Nebula bound. The real danger is not tree-level dispersion but dimension-4 quantum loops on a fixed time foliation, which Probe 2 tests directly.

### Discrete Scale Depths and Cusp Horizon

With `a = ℓ_Pl` held fixed, infrared scales sit at strictly finite `b = 2` dyadic blocking depths `k = log₂(M_Pl / μ)` rather than an infinite `k → ∞` continuum limit.

| Physical Scale | `μ` (GeV) | `k` from `M_Pl` | `k` from `M_Pl,red` |
| :--- | :---: | :---: | :---: |
| `Λ_QCD` (`N_f = 5` MS-bar) | `0.210` | `65.66` | `63.33` |
| `Λ_QCD` (`N_f = 3` MS-bar) | `0.332` | `65.00` | `62.67` |
| Proton mass `m_p` | `0.9383` | `63.50` | `61.17` |
| Higgs mass `M_H` | `125.13` | `56.44` | `54.11` |
| Electroweak VEV `v` | `246.22` | `55.46` | `53.14` |
| GUT unification `M_GUT` | `2.00 × 10¹⁶` | `9.25` | `6.93` |

From Planck 2018 (`H₀ = 67.36 km s⁻¹ Mpc⁻¹`, `Ω_Λ = 0.6847`), `Λ₀ = 4.2409 × 10⁻⁸⁴ GeV²`. This yields `M_Pl² / Λ₀ = 3.5148 × 10¹²¹` (`log₁₈ = 96.828`) and `M_Pl⁴ / ρ_Λ = 8.8336 × 10¹²²` (`log₁₈ = 97.944`), bracketed cleanly by `18⁹⁷ = 5.7734 × 10¹²¹ < 10¹²² < 18⁹⁸ = 1.0392 × 10¹²³`.

---

## Probe 2 Results

The 24-cell root system partitions cleanly into 3 mutually orthogonal 4-frames (`3 × 4 = 12` antipodal lines, maximum pairwise orthogonality error `2.22 × 10⁻¹⁶`). Every forward run up to `N = 10,002` reverses memorylessly in exact BigInt `ℤ⁴` Hurwitz arithmetic with exact divisibility by `5` at every epoch step (`exactBigIntRevDiff = 0`, `unitNormDrift = 0`).

### Residual Lorentz-Violation Tensor Norms

| Beats `N` | Fixed `O_h × ℤ_t` `Sym²₀` | Fixed `O_h × ℤ_t` `Sym⁴₀` | Single Bank `ℤ⁴` `Sym⁴₀` | Periodic `W(F₄)` `Sym²₀` | Periodic `W(F₄)` `U₆` | Aperiodic Hurwitz `Sym²₀` | Aperiodic Hurwitz `Sym⁴₀` | Aperiodic Hurwitz `U₆` | Exact Rev |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `10` | `0.8660` | `0.5590` | `0.3571` | `1.00 × 10⁻¹` | `1.0000` | `1.00 × 10⁻¹` | `8.66 × 10⁻²` | `1.00` | `0` |
| `100` | `0.8660` | `0.5590` | `0.3536` | `1.11 × 10⁻¹⁶` | `1.0000` | `7.36 × 10⁻¹⁷` | `1.41 × 10⁻²` | `2.86 × 10⁻¹` | `0` |
| `1000` | `0.8660` | `0.5590` | `0.3536` | `1.11 × 10⁻¹⁶` | `1.0000` | `6.03 × 10⁻¹⁷` | `1.41 × 10⁻³` | `2.67 × 10⁻²` | `0` |
| `10000` | `0.8660` | `0.5590` | `0.3536` | `1.11 × 10⁻¹⁶` | `1.0000` | `7.31 × 10⁻¹⁷` | `1.41 × 10⁻⁴` | `1.32 × 10⁻²` | `0` |

Three geometric facts stand out immediately.

1. Any single orthoplex bank (`4` beats, `ℤ⁴` symmetry) annihilates `Sym²₀` whenever `4 | N` (hence `N = 100, 1000, 10000` hit float roundoff `~10⁻¹⁶`), yet leaves a permanent hypercubic `Sym⁴₀ = 1/√8 = 0.3536` floor.
2. Sweeping all 3 native orthoplex banks (`12` beats, `W(F₄)`) annihilates both `Sym²₀` and `Sym⁴₀` to `< 10⁻¹⁶` at every epoch multiple (`N = 12, 120, 1200, 9996`), with exact worst-case non-multiple-of-4 boundary envelopes `C_rem(Sym²₀) = 1.000000 / N` (measured at `N = 10, 102, 1002, 10002`, giving `1.00 × 10⁻⁴` at `N = 10002`) and `C_rem(Sym⁴₀) = √2 / N = 1.414214 / N`. However, a periodic `W(F₄)` cycle stays pinned at the spherical 5-design ceiling `U₆ = 1.0000`.
3. Composing the 12-beat cycle with the memoryless-reversible LPS `S₅` Hurwitz `arctan(2)` rotation preserves exact 12-beat `Sym²₀` and `Sym⁴₀` annihilation while eroding the rank-6 `S³` harmonic `U₆` by `76×` from `1.0000` down to `0.0132` by `N = 10,000`.

### Empirical Bound Comparison and Honest Caveats

Using the true worst-case boundary coefficient `C_rem(Sym²₀) = 1.0` (never float roundoff from multiples of 4) and 1-loop coupling `α / (4π) = 5.807 × 10⁻⁴`, the two leading empirical Lorentz bounds separate cleanly.

For the Crab Nebula synchrotron bound (`|c_e − c_γ| < 10⁻¹⁵`), fixed-clock `O_h × ℤ_t` yields `5.03 × 10⁻⁴`, exceeding the bound by `5.03 × 10¹¹×` (excluded). Over the Crab Compton coherence window `N_Crab = M_Pl / (100 TeV) = 1.22 × 10¹⁴` beats, the aperiodic time-averaged estimate drops to `4.76 × 10⁻¹⁸` (`210×` below the bound).

For cosmological vacuum birefringence (`|k_F| < 10⁻³²`), fixed-clock `O_h × ℤ_t` violates the bound by `5.03 × 10²⁸×`. Across `1 Gpc` propagation (`N = 1.91 × 10⁶⁰` beats), time-averaged `1/N` suppression yields `3.04 × 10⁻⁶⁴` (`3.29 × 10³¹×` below the bound).

Two strict caveats remain. First, single-tick (`N = 1`) ultraviolet loop momenta near `M_Pl` still see instantaneous `||Q⁽²⁾||_F = √3 / 2` unless protected by an internal 12-state `A₄` quantum frame superposition (`H_frame = ℂ¹²` with exact `A₄` Ward identity). Second, exact `SO(4; ℤ[1/5])` Hurwitz coordinates grow in bit-width as `O(epoch · log₂ 5)`, so a strictly finite-state microscopic realization requires either a large congruence quotient `SO(4; ℤ/pℤ)` or carrying the frame in continuous `Spin(4)` edge links.

---

## Probe 3 Results

### Modular-Flavor Scan Near Native `ℤ[ζ₇₂]` Fixed Points

Exact Dedekind-eta `Γ₃ ≅ A₄ / 2T` weight-2 triplet modular forms `Y⁽²⁾₃(τ)` satisfy live `S` and `T` modular covariance to `1.05 × 10⁻¹⁵` and `8.68 × 10⁻¹⁶`. Scanning all six natural `{3,4,3,4}` geometric departures `ε ∈ {1/18, 1/24, 1/36, 1/72, 1/√18, 1/√24}` vertically from `τ = ω = 1/2 + i√3/2` and `τ = i` with zero fitted couplings gives a mixed, candid picture.

| Observable | PDG 2026 | Best Unfitted Candidate | Predicted | Relative Error | Verdict |
| :--- | :---: | :--- | :---: | :---: | :--- |
| `m_μ / m_τ` | `0.05946` | `ε = 1/18` | `0.05556` | `-6.57%` | Near hit |
| `m_e / m_μ` | `0.00484` | `ε² = (1/18)²` | `0.00309` | `-36.18%` | Clear failure |
| `sin θ_C = \|V_us\|` | `0.22501` | `ε = 1/√18` | `0.23570` | `+4.75%` | Near hit |
| `sin² θ₁₃` (scalar spurion) | `0.02200` | `\|u_ω(1/24)\|` | `0.02349` | `+6.78%` | Near hit |
| `sin² θ₁₃` (bare `A₄` `M_ν`) | `0.02200` | `M_ν(ω + i/72)` | `0.45696` | `+1977.07%` | Clear failure |
| `sin² θ₁₂` (bare `A₄` `M_ν`) | `0.30700` | `M_ν(i + i/36)` | `0.31107` | `+1.33%` | Near hit (isolated) |
| `sin² θ₂₃` (bare `A₄` `M_ν`) | `0.54600` | `M_ν(ω + i/√18)` | `0.61180` | `+12.05%` | Clear failure |

No single geometric departure fits even half of the flavor table simultaneously. At `τ = i + i/36` where bare `M_ν` gives `sin² θ₁₂ = 0.311`, it simultaneously gives `sin² θ₁₃ = 0.9354`. Likewise `m_e / m_μ` misses by `-36.2%` even at its closest candidate, and scanning roughly 24 rational and square-root values across `[0.0002, 0.24]` makes isolated 5% to 7% scalar coincidences statistically expected by look-elsewhere density alone. Zero-parameter flavor prediction remains genuinely unsolved.

### Exact Two-Loop `Spin(10) → G_PS → G_SM` Unification

Group-theory-derived Machacek-Vaughn 1-loop and 2-loop gauge beta functions reproduce the textbook Standard Model 2-loop matrix to `6.22 × 10⁻¹⁵`. Integrating from PDG 2026 `M_Z` couplings (`α_em⁻¹ = 127.951`, `sin² θ_W = 0.23122`, `α₃ = 0.1180`) yields five exact benchmarks.

| Model | `log₁₀(M_PS / GeV)` | `log₁₀(M_GUT / GeV)` | `α_GUT⁻¹` | Coupling Miss | Inside `(40, 46)` | `M_GUT ≥ 10¹⁵·⁵` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Minimal complex `Φ(1,2,2) + Δ_R(10,1,3)` | `11.16` | `15.90` | `45.13` | `2.1 × 10⁻¹⁴` | `true` | `true` |
| Minimal real `Φ(1,2,2) + Δ_R(10,1,3)` | `10.96` | `16.08` | `45.63` | `1.4 × 10⁻¹⁴` | `true` | `true` |
| `D`-parity `Φ + Δ_L + Δ_R` | `13.64` | `14.93` | `40.62` | `2.8 × 10⁻¹⁴` | `true` | `false` |
| Spinor Higgs `Φ + χ_R(4,1,2)` | `13.57` | `15.08` | `44.41` | `2.8 × 10⁻¹⁴` | `true` | `false` |
| Direct SM `→ SU(5)` control | `n/a` | `13.04` | `42.18` | `4.9` | `true` | `false` |

Minimal non-SUSY `Spin(10) → G_PS → G_SM` with `Δ_R(10,1,3)` unifies cleanly at `M_PS = 1.45 × 10¹¹ GeV`, `M_GUT = 7.94 × 10¹⁵ GeV` (proton-decay safe), and `α_GUT⁻¹ = 45.13`. Comparing candidate discrete invariants against `45.13` separates genuine dynamics from coincidences cleanly.

| Candidate Invariant | Value | Error vs `45.13` | Classification |
| :--- | :---: | :---: | :--- |
| Villain self-dual point `α_sd⁻¹ = 2` | `2.0` | `-95.57%` | Dynamical fixed point (far too strong) |
| `D₄` coordination and `\|2T\|` | `24.0` | `-46.82%` | Excluded outside window |
| `\|Φ(E₈)\| / 6` | `40.0` | `-11.36%` | Unproved integer coincidence |
| `\|Φ(D₄)\| + 18` cusp branching | `42.0` | `-6.93%` | Unproved integer coincidence |
| `dim(Spin(10))` | `45.0` | `-0.28%` | Unproved integer coincidence |
| `2 × \|Φ(D₄)\|` | `48.0` | `+6.37%` | Excluded outside window |

Even though `dim(Spin(10)) = 45` sits `0.28%` from `45.13`, no dynamical fixed-point proof links discrete 24-cell lattice bare couplings to MS-bar `α_GUT⁻¹`. Treating `42` or `45` as derived predictions would be unjustified numerology.

---

## Probe 4 Verdict

Scoring all six open physics walls under the single unified extension `U_ext` separates real structural progress from genuinely open frontiers.

| Wall | Status Under Bare `U₀` | Status Under Unified `U_ext` | Candid Summary |
| :--- | :--- | :--- | :--- |
| 1. Lorentz symmetry and Crab / birefringence bounds | Obstructed | **Narrowed** | Tree-level `D₄` anisotropy sits at `7.81 × 10⁻⁶¹` at Crab. Aperiodic `W(F₄)` + LPS `S₅` clocking clears Crab (`210×` margin) and 1 Gpc birefringence (`3.3 × 10³¹×` margin) over coherent windows and erodes `U₆` `76×`, while single-tick UV loops still require `A₄` frame superposition and finite-bit compression remains open. |
| 2. Non-Abelian gauge fields and chiral fermions | Obstructed | **Closed at cutoff** | Unified `Spin(4) × Spin(10)` links close exact `2T` spinors, non-freezing `W₂ ⊂ SU(3)` covariance (`covDiff = 0`), exact unitarity, and anomaly-free 16-Weyl matter at `a = ℓ_Pl` while reducing to `U₀` with `0` diff. Infinite-volume rough-orbit chiral measure `j_η` and analytic hadronization remain open. |
| 3. Yang-Mills mass gap | Obstructed | **Narrowed** | Physical cutoff `a = ℓ_Pl` shifts confinement from an infinite `k → ∞` continuum limit to a finite `63.3–65.7` dyadic blocking steps. This does not solve the Clay `a → 0⁺` problem, and an analytic proof across the `SU(3)` crossover window `β ∈ [0.635, 857]` remains open. |
| 4. Nonlinear gravity and dynamical geometry | Open | **Narrowed** | `Spin(4)` edge links supply discrete gravitational spin-connection variables on 24-cell faces with built-in `a = ℓ_Pl` UV finiteness and `O((E/M_Pl)⁴)` isotropy, yet full nonlinear Einstein-Hilbert backreaction and dynamical black hole evaporation are not yet derived directly from `U_ext`. |
| 5. Flavor masses, mixing, Higgs VEV, and `α_GUT⁻¹` | Open | **Still open** | Two-loop `Spin(10) → G_PS → G_SM` unifies cleanly at `α_GUT⁻¹ = 45.13` and `Γ₃` organizes three generations, but zero-parameter geometric departures fail to fit all six PDG targets simultaneously, `α_GUT⁻¹` lacks a dynamical attractor, and `v = 246.22 GeV` remains unselected. |
| 6. Cosmological constant and low-entropy initial state | Open | **Still open** | Hyperbolic `{3,4,3,4}` cusp growth `18^D` accommodates `10¹²²` in fewer than `98` hops (`18⁹⁷ < 10¹²² < 18⁹⁸`), yet `U_ext` provides no dynamical mechanism selecting `D_Λ ≈ 97–98` or the primordial initial condition. |

### Bottom Line

One unified, backward-compatible local extension (`Spin(4) × Spin(10)` edge register + aperiodic `W(F₄)` / LPS `S₅` frame clock + fixed `a = ℓ_Pl` cutoff) replaces a patchwork of separate extensions without touching a single bare `U₀` Tier-A theorem. It closes finite-cutoff non-Abelian gauge and spinor structure cleanly and narrows Lorentz protection, Yang-Mills scale depth, and gravitational kinematics to explicit finite-step problems.

Parameter-free flavor hierarchies and mixing angles, dynamical selection of `α_GUT⁻¹ ≈ 45.1` and `v = 246.22 GeV`, dynamical selection of the cosmological cusp depth `D_Λ ≈ 97–98`, nonlinear gravitational dynamics from pure microscopic beats, and the Clay `a → 0⁺` Yang-Mills continuum mass gap all remain open and require a deeper principle beyond `U_ext`.
