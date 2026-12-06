# Cross-Sector Parameter Locks and Local QCA Foundations

This note documents the exact cross-sector parameter locks, sharp no-go obstructions, local quantum cellular automaton Born-measure dichotomy, discrete two-body and synthetic monogamy closures, and heuristic cortical radial-dipole attenuation model verified in `test/verify/cross-sector-locks-and-qca-foundations.ts` (7/7 fail-closed gates, 8/8 negative-control mutants killed, 42.5 ms runtime, 119.1 MB RSS) and formalized in `code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean` (two public Lean 4.35.0 headline theorems plus four demoted private algebraic helpers).

Every numerical value below comes directly from deterministic, zero-PRNG execution against version-locked CODATA-2022, PDG-2024, NuFIT 6.0, Planck 2018 PR3, DESI DR2, and local reference artifacts. Positive locks, illustrative EFT parameterizations, and negative obstructions are reported symmetrically.

## Conceptual Dependency Graph

```text
[Version-Locked Constants & Local Reference Artifacts]
   |-- CODATA-2022 + PDG-2024 + NuFIT 6.0 + Planck PR3 / DESI DR2
   |-- Exact Z[zeta_9] Ninth-Cyclotomic Ring (Vibe.Algebra) & 576-Element W(F_4)^+
   v
[Cross-Sector Parameter Locks]                 [QCA Foundations & Discrete Closures]
   |-- Zero-Free-Scale M_R = M_PS = 1.436e11      |-- QCA Microcausality vs Born Floor
   |     2L gauge + (y_t, y_b, y_tau) RGE         |     Raw L^4 breaks no-signaling (+9.5744%)
   |     A_4 NO seesaw + DI headroom (K=12)       |     Single-party mu_sq countermodel breaks
   |     Pure-10_H Y_nu = Y_u ruled out (964x)    |     joint-to-marginal & orthogonal additivity
   |-- Cyclotomic Yukawas in Z[2 cos(2pi/9)]      |-- Bare-U HOM Bunching & Fresnel Diffraction
   |     c^3 - 3c + 1 = 0 (mod-2 irrational)      |     P(1,1) = 0, bare-D 60% dip, V = 0.9926
   |     Low-height no-go (chi2 = 95.4, 9.2s)     |     vs M=16 phase-averaged decoh V = 0.0288
   |-- KK-DM vs k_* = 20 Graviton Bessel Lock     |-- Synthetic 377-State 3-Qubit CKW Audit
   |     J_0 bulk DM 2.49x LHC/relic tension      |     347 pure + 15 shared-BC (tau_conv<=1-p(1-p))
   |     IR-brane Lambda_IR = 1190 GeV survives   |     + 15 disjoint-BC (tau_conv=1) + dynamic S
   |-- Illustrative EFT Parameterizations & A_log |-- Heuristic 3-Shell Radial EEG vs sEEG
         7-ratio scan (lambda, sqrt 2) -> 0.337         38.7x radial cancel (tangential/EXP-33 caveat)
         4x4 Z_9 NB toy det = 4048 (theta=0)            + 3-regime callosotomy margin algebra
         Sharp M_heavy A_log = 1.13e-3 (CMB-S4)
   v
[2 Public Lean 4.35.0 Headlines + 4 Private Helpers] + [8/8 Negative-Control Mutants Killed]
```

## Epistemic Scope and Boundary Summary

| Arena | Certified Result or Exact Obstruction (Tier A / B) | Open Boundary (Tier C) |
| --- | --- | --- |
| Zero-free-scale lock `M_R = M_PS` | 2-loop gauge + `(y_t, y_b, y_τ)` RGE gives `M_PS = 1.436 × 10¹¹ GeV` (`M_GUT = 7.947 × 10¹⁵ GeV`), locking `A₄` NO seesaw (`∑ m_ν = 63.83 meV`, `y_ν,3 = 0.0176` to `0.0529`). At disclosed benchmark `K = 12` in the 1-flavor unflavored Boltzmann ODE, reproducing Planck `η_B` requires `ε₁^{req} = 2.552 × 10⁻⁶`, `6.69×` below `ε_DI^{max}`. Pure `10_H` `Y_ν = Y_u` fails by `964×` | `K = 12` is a hardcoded benchmark (not derived from `A₄`), `M_1` sits in the `τ`-flavored window (`10⁹` to `10¹² GeV`) where flavor effects shift `κ_f` by `O(1)`, and deriving `M_PS` from bare `U` remains open |
| Discrete cyclotomic Yukawas | `c₁ = 2 cos(2π/9)` obeys `c₁³ − 3 c₁ + 1 = 0` (`c₁ ∉ ℚ` proved via mod-2 parity). Low-height alphabet (`|A| = 19`) fails PDG (`χ² = 95.40`, `9.19σ`, `MDL = 148.4`). Denser `|A| = 94` reaches `χ² = 3.62` only at look-elsewhere `MDL = 85.4` vs `SM₁₀ = 23.0` | No zero-parameter low-height cyclotomic fit beats continuous SM BIC without radiative or dynamical prefactor derivation |
| KK-DM vs `k_* = 20` graviton | Bulk `J₀` KK-DM (`2.861 TeV`) hits a `2.49×` LHC-vs-overclosure tension (`Ω h² = 0.743` at `k_* = 20`, or `m₁^{grav} = 1.83 TeV` LHC-excluded if pinned to `1150 GeV`). An IR-localized mode at `Λ_IR = 1189.8 GeV` sits `3.5%` from `1150 GeV` while keeping `m₁^{grav} = 4.559 TeV` safe | UV completion of the IR-brane dark multiplet and HL-LHC / FCC-hh di-Higgs tests remain open |
| Illustrative EFT threshold and `CP` toys | Illustrative 7-ratio EFT scan finds `(λ, √2)` shifts `45_H` heavy threshold by `0.3373` vs target `0.345`. Illustrative `4 × 4` block-triangular `ℤ[ζ₉]` Nelson-Barr toy with twisted holonomy (`ζ₉ ≠ conj ζ₉`) gives exact `det = 4048` (`θ̄_tree = 0`) | Both are illustrative EFT parameterizations, not geometric derivations from bare `U` |
| Horosphere `A_log` damping | With `H_inf = 1.394 × 10¹³ GeV` (`N = 58`), sharp shell exit at `M_heavy = 1.237 × 10¹⁶ GeV` predicts `A_log = 1.127 × 10⁻³`, right at CMB-S4 `A_95(1-dof) = 1.111 × 10⁻³` while safe under Planck PR3 (`p = 0.8503`). Adiabatic WKB (`3.77 × 10⁻⁵`) and Planck-scale (`1.14 × 10⁻⁶`) sit below CMB-S4 | A CMB-S4 null rules out sharp `M_heavy`-scale stepping without excluding smooth or Planck-scale discreteness |
| QCA microcausality vs Born rule | Raw `L⁴` amplitudes violate no-signaling by `+9.5744%` under Vibe's local half-coin `D`. Single-party reduced-density countermodel `μ_sq` passes all `576/576` `W(F₄)⁺` symmetries and local-unitary no-signaling (`< 10⁻¹⁵`) yet breaks joint-to-marginal consistency (`∑_b P_{AB} ≠ P_A` by `0.095744`) and 4-way orthogonal additivity (`81/1105 ≠ 81/337 ≠ 9/25`) | `μ_sq` is a single-party countermodel rather than a consistent multipartite GPT, leaving orthogonal subspace additivity as the operational floor |
| Discrete two-body and synthetic CKW | Balanced HOM gives `P(1,1) = 0`, bare-`U` `D` gives a `60.0%` dip (`0.25` vs `0.625`). Continuum Fresnel-Kirchhoff diffraction with a `|z| = 1/13` form factor gives `V = 0.9926` vs `M = 16` phase-averaged decoherence `V_decoh = 0.0288` (`relErr = 2.18 × 10⁻¹⁶`). Synthetic `377`-state 3-qubit CKW ensembles pass `377/377` (`347` pure, `15` shared-`BC` rank-2 with `τ_conv ≤ 1 − p(1−p)` and dynamic `S(BC) − S(ABC) < C_{AB}² + C_{AC}²`, `15` disjoint-`BC` rank-2 with `τ_conv = 1`) | Synthetic 3-qubit ensembles (not states traced from a `{3,4,3,4}` knit) and continuum Fresnel diffraction (not a `{4,3,4}` lattice walk) |
| Heuristic EEG radial dipole and split brain | Heuristic 3-shell radial-dipole toy (`78.6:1` skull attenuation) attenuates opposing deep radial dipoles `38.7×` (`p = 0.8992` at `N = 49`) vs `92.1%` near-field retention (`p = 3.95 × 10⁻³` at `N = 20`). Three callosotomy regimes separate algebraically when `E_ext` includes `g_c` | Heuristic illustration only, NOT an anatomical sulcal proof (real opposing sulcal walls are predominantly tangential, and strong scalp cancellation conflicts with scalp-power predictions such as `EXP-33`) |

## Zero-Free-Scale Pati-Salam Seesaw and Leptogenesis Headroom

Pinning the heavy right-handed neutrino Majorana scale `M_R` to the two-loop `Spin(10) → SU(4)_C × SU(2)_L × SU(2)_R → SM` intermediate breaking scale `M_PS = 1.436 × 10¹¹ GeV` removes the free seesaw mass scale from neutrino mass scaling and the Davidson-Ibarra ceiling.

Gate `CSL-1` integrates the coupled two-loop Standard Model and Pati-Salam gauge RGEs including top, bottom, and tau Yukawa feedback (`y_t, y_b, y_τ` via the Machacek-Vaughn two-loop matrix) using RK4 Newton shooting (`M_PS = 1.436 × 10¹¹ GeV`, `M_GUT = 7.947 × 10¹⁵ GeV`), runs the one-loop Weinberg operator down from `M_PS` to `M_Z` (`r_RGE = 0.7666`, `y_t(M_PS) = 0.5471`), cross-checks the stabilized fixed-modulus `A₄` normal-ordering seesaw against NuFIT 6.0, and evaluates the required CP asymmetry `ε₁^{req}` and Davidson-Ibarra headroom at a disclosed benchmark washout `K = 12.0` in the 1-flavor unflavored Boltzmann ODE.

| Quantity | Value at `M_1 = M_PS = 1.436 × 10¹¹ GeV` | Reference or Constraint | Status |
| --- | --- | --- | --- |
| `Δm²₂₁`, `Δm²₃₁` (`A₄` NO) | `7.529 × 10⁻⁵ eV²`, `2.513 × 10⁻³ eV²` | NuFIT 6.0 (`χ² = 0.495`) | Match |
| `∑ m_ν`, `|m_ββ|` | `63.83 meV`, `2.66 meV` | DESI DR2 `< 64 meV` | Survives |
| Dirac Yukawa `y_ν,3` (`M_3 = M_PS` to `9 M_PS`) | `0.0176` to `0.0529` | Natural perturbative `O(y_τ, y_b)` | Survives |
| Pure `10_H` constraint `Y_ν = Y_u` | Requires `M_3 = 1.38 × 10¹⁴ GeV` | `964×` above `M_PS` | Ruled out |
| Davidson-Ibarra ceiling `ε_DI^{max}` | `1.707 × 10⁻⁵` | Required `ε₁^{req} = 2.552 × 10⁻⁶` at `K = 12` (`6.69×` headroom) | Viable headroom (not a prediction of `η_B`) |
| 1-flavor washout `κ_f` (`K = 12.0` benchmark) | `0.0250` | Unflavored ODE caveat in `τ`-flavored regime (`10⁹` to `10¹² GeV`) | Benchmark |
| Davidson-Ibarra scale floor `M_1^{min}` | `2.15 × 10¹⁰ GeV` | `M_PS / M_1^{min} = 6.69` | Survives |

Two honest qualifications govern the leptogenesis column. First, `η_B` is an input used to solve for the required CP asymmetry `ε₁^{req} = 2.552 × 10⁻⁶`, not an independent prediction, and the washout parameter `K = 12.0` is a hardcoded benchmark rather than derived dynamically from the `A₄` Yukawa matrix. Second, because `M_1 = 1.436 × 10¹¹ GeV` lies in the `τ`-flavored leptogenesis regime (`10⁹` to `10¹² GeV`), the 1-flavor unflavored Boltzmann ODE provides an `O(1)` baseline estimate of `κ_f` rather than a flavored transport calculation. Minimal single-`10_H` `Spin(10)` unification enforcing `Y_ν = Y_u` (`y_ν,3 = y_t = 0.547`) is ruled out by `964×` at `M_3 = M_PS`. Theorem `thm_csl_seesaw_and_davidson_ibarra_scaling` formalizes the exact seesaw and Davidson-Ibarra scaling relations and Sakharov zero controls.

## Discrete Cyclotomic Yukawa Audit

The maximal real subfield of the ninth cyclotomic ring `ℤ[ζ₉]` is generated over `ℤ` by `c₁ = 2 cos(2π/9) = ζ₉ + ζ₉⁻¹ ≈ 1.532089`, with Galois conjugates `c₂ = 2 cos(4π/9) = c₁² − 2` and `c₃ = 2 cos(8π/9) = −(c₁ + c₂)`. Theorem `thm_csl_cyclotomic_real_subfield_algebra` proves directly inside `Vibe.Algebra.Ninth` that all three conjugates are strictly real (`conj cᵢ = cᵢ`), satisfy the cubic minimal polynomial `cᵢ³ − 3 cᵢ + 1 = 0`, obey exact symmetric invariants `c₁ + c₂ + c₃ = 0`, `e₂ = −3`, and `c₁ c₂ c₃ = −1`, and yield the exact ring unit inverse `c₁ (3 − c₁²) = 1`. A four-case modulo-2 parity proof establishes that `p³ − 3 p q² + q³ ≠ 0` whenever `p` or `q` is odd, proving `2 cos(2π/9) ∉ ℚ` unconditionally.

Gate `CSL-2` tests whether restricting the `O(1)` Yukawa prefactors in `[0.55, 1.80]` to exact low-height real elements `(a + b c₁ + d c₁²) / m` plus `2T` Clebsch-Gordan ratios yields a zero-continuous-parameter fit to all six PDG-2024 quark masses at `M_Z` and all four CKM observables (`|V_us|`, `|V_cb|`, `|V_ub|`, `J_CKM`) on the exact `{3,4,3,4}` geodesic step `r = 3 − 2√2` (`√r = √2 − 1`) with exact `ℤ₁₈` CP phase `sin(7π/18)`:

| Discrete Alphabet | Cardinality `|A|` | `χ²` (10 obs) | Max Pull | Worst Observable | Max Rel. Error | MDL-BIC (`χ² + 18 ln |A|`) | `SM₁₀` BIC |
| --- | :---: | :---: | :---: | --- | :---: | :---: | :---: |
| Low height (`H ≤ 1`, `m ∈ {1, 2}` + `2T`) | `19` | `95.40` | `9.19σ` | `|V_us|` (`req = 1.3114`, `hit = 1.3473`) | `5.03%` | `148.4` | `23.0` |
| Medium height (`H ≤ 2`, `m ∈ {1, 2, 3, 6}` + `2T`) | `94` | `3.62` | `1.37σ` | `m_t / v` (`req = 0.9862`, `hit = 0.9799`) | `0.64%` | `85.4` | `23.0` |

This produces a sharp, honest low-height discrete-Yukawa no-go. Because PDG quark and CKM uncertainties reach `0.30%` (`|V_us|`) and `0.47%` (`m_t`), the sparse low-height alphabet (`|A| = 19`) fails at `9.19σ` (`χ² = 95.40`). Raising the height to `H ≤ 2` (`|A| = 94`) makes the grid dense enough to drop `χ²` to `3.62` (`1.37σ`), but only by incurring an `18 ln(94) = 81.8` look-elsewhere MDL penalty that stays well above the continuous `10`-parameter Standard Model BIC (`23.0`). A genuine zero-parameter discrete Yukawa solution requires a dynamical selection rule fixing specific prefactors rather than searching an unconstrained cyclotomic grid.

## Cross-Sector Dark Matter, Illustrative EFT Parameterizations, and Horosphere Damping

Gate `CSL-3` cross-locks four distinct sectors against each other using the live hierarchy and dark-sector artifacts:

1. **KK dark matter versus the `k_* = 20` graviton tower.** At `k_* = 20` (`λ⁻²⁰ = 4.886 × 10⁻¹⁶`), the warped reduced Planck scale is `Λ_IR = M̄_Pl λ⁻²⁰ = 1189.8 GeV` and the first spin-2 KK graviton sits at `m₁^{grav} = j_{1,1} Λ_IR = 4.559 TeV` (`j_{1,1} = 3.8317`), clearing LHC Run 2/3 bounds (`> 4.5 TeV`). A bulk spin-1 KK-parity dark matter mode governed by `j_{0,1} = 2.4048` sits at `m₁^{vec} = 2.861 TeV`, which is `2.49×` heavier than the `1150 GeV` thermal WIMP benchmark (`Ω h² = 0.1200`), driving quadratic thermal overclosure to `Ω h² = 0.743` (`6.2×` too large). Conversely, lowering `Λ_IR` to force `m₁^{vec} = 1150 GeV` pulls the spin-2 graviton down to `m₁^{grav} = 1.832 TeV`, which is ruled out by the LHC. Shifting to `k = 21` with `k_AdS = M_Pl^{full}` still yields `m₁^{grav} = 3.922 TeV < 4.5 TeV`. The surviving cross-sector window places dark matter on an IR-localized / boundary mode with `m_DM ≈ Λ_IR = 1189.8 GeV` (within `3.5%` of `1150 GeV`) while keeping `m₁^{grav} = 4.559 TeV` safe and yielding a composite Higgs trilinear shift `κ_λ = 0.852` at `f_H = 800 GeV` (accessible to FCC-hh at `5%` precision).
2. **Illustrative EFT threshold scan (7 ratios).** Pinning `M_GUT = M_heavy = 1.237 × 10¹⁶ GeV` leaves a `Δα_GUT⁻¹ = 0.345` two-loop unification residual. Evaluating the one-loop adjoint `45_H` threshold formula `Δ(α_4⁻¹ − α_{2L}⁻¹) = (1 / (6π)) (4 ln r₁₅ − 2 ln r₃)` across seven test ratios shows that `(r₁₅, r₃) = (λ, √2)` supplies `Δα⁻¹ = 0.3373` (within `0.0077` of `0.345`). This scan is an illustrative EFT parameterization rather than a geometric derivation from bare `U`.
3. **Illustrative EFT Nelson-Barr toy in `ℤ[ζ₉]`.** While the untwisted quotient (`k = 0`) preserves `CP` (`conj(1) = 1`), a non-contractible cycle carrying `ℤ₉` holonomy `ζ₉` breaks `CP` (`conj(ζ₉) ≠ ζ₉`). Placing those phases in the off-diagonal block of an illustrative `4 × 4` block-triangular matrix `[[m_d, 0], [B(ζ₉), M_Q]]` yields exact BigInt `ℤ[ζ₉]` determinant `det = 4048` with zero imaginary part (`θ̄_tree = 0`). Like the threshold scan, this is an illustrative EFT parameterization rather than a dynamical derivation of the sequestered block structure.
4. **Horosphere `A_log` UV-to-IR damping window.** At the `N = 58` Starobinsky/horosphere plateau benchmark (`r = 0.00316`, `A_s = 2.10 × 10⁻⁹`), the inflationary Hubble rate is `H_inf = 1.394 × 10¹³ GeV`. Comparing against the exact `{3,4,3,4}` Steinberg log-frequency `ω_log = 2.162338` (Planck PR3 TT+TE+EE `A_hat = 0.00101`, `A_95(2-dof) = 0.00400`, `p = 0.8503`, CMB-S4 `2.482×` tighter at `σ_A = 6.76 × 10⁻⁴`, `A_95(1-dof) = 1.111 × 10⁻³`):
   - Sharp discrete shell exit at the Dvali coarse-graining scale `M_heavy = 1.237 × 10¹⁶ GeV` predicts `A_log = H_inf / M_heavy = 1.127 × 10⁻³`, sitting safely below Planck PR3 and right on the CMB-S4 `95%` 1-dof falsification line.
   - Adiabatic WKB crossing damped by `exp(−π ω_log / 2) = 0.0335` drops to `A_log = 3.773 × 10⁻⁵`, and sharp Planck-scale exit (`H_inf / M_Pl^{full}`) drops to `1.142 × 10⁻⁶`, both below CMB-S4 sensitivity.

## QCA Microcausality Versus Orthogonal Subspace Additivity

Gate `CSL-4` and Theorem `thm_csl_qca_microcausality_born_dichotomy` test whether `{3,4,3,4}` local microcausality and `W(F₄)⁺` covariance eliminate the last operational axiom of the Born rule. The answer splits cleanly into two halves:

1. **Raw `L^q` amplitude rules (`q ≠ 2`) violate operational QCA no-signaling.** On a bipartite 2-site 24-port state `|Ψ⟩ = (3/5)|0_A, 0_B⟩ + (4/5)|1_A, 1_B⟩`, applying Vibe's own local vacuum-fixing half-coin `D` (`|D_keep|² = 3/4`, `|D_cross|² = 1/4`) solely on Bob's site preserves the Born (`q = 2`) marginal on Alice to `5.55 × 10⁻¹⁷`, while shifting the raw `L⁴` marginal by an exact superluminal signal of `+9.5744%` (`3 a⁴ b⁴ / ((8 a⁴ + 5 b⁴)(a⁴ + b⁴))`).
2. **Single-party reduced-density countermodel `μ_sq` obeys local-unitary no-signaling and `W(F₄)⁺` covariance yet breaks both joint-to-marginal consistency and orthogonal subspace additivity.** Define the single-party rule `μ_sq(ψ)(a) = w_A(a)² / ∑_{a'} w_A(a')²`, where `w_A(a) = ∑_b |ψ(a, b)|²` is the `L²` partial trace on Alice. Because `w_A(a)` is strictly invariant under every local unitary `I_A ⊗ V_B` (`V_Bᵀ V_B = I`), `μ_sq` satisfies:
   - Exact nonnegativity, unit normalization, zero-amplitude vanishing, and 1-hop lightcone support confinement.
   - Exhaustive `576/576` `W(F₄)⁺` proper signed-permutation covariance on Alice's 24 ports (`max err = 0.00`).
   - Exact single-party spacelike no-signaling under both Vibe's local coin `D` and dense `24 × 24` local Householder unitaries on Bob (`max err = 1.11 × 10⁻¹⁶`).
   - Explicit violation of multipartite joint-to-marginal consistency (`∑_b P_{AB}(a, b) ≠ μ_sq(a)` by `0.095744`), confirming that `μ_sq` is a single-party reduced-density countermodel rather than a consistent multipartite generalized probabilistic theory (GPT).
   - Strict violation of 4-way orthogonal subspace additivity on Alice: coarse port `0` gets `81/337 = 0.240356`, whereas splitting port `0` isometrically across four orthogonal ports yields summed weight `81/1105 = 0.073303` (both distinct from Born `9/25 = 0.360000`).

## Discrete Closures, Synthetic CKW Ensembles, and Heuristic EEG Illustration

Gate `CSL-5` verifies four discrete physics and neurophysiology checks:

1. **Bare-`U` Hong-Ou-Mandel Bose bunching.** On a balanced symmetric unitary beamsplitter (`r = 1/√2`, `t = i/√2`), two indistinguishable bosons satisfy `P(1,1) = |r² + t²|² = 0` and `P(2,0) = P(0,2) = 1/2`, contrasting with distinguishable particles at `P_dist(1,1) = 1/2`. Even a single step of Vibe's asymmetric bare-`U` half-coin `D` (`|r|² = 3/4`, `|t|² = 1/4`) suppresses two-boson coincidence from `5/8` down to `1/4`, an exact `60.0%` destructive HOM dip.
2. **Continuum Fresnel-Kirchhoff double-slit diffraction with a bound-state form factor.** Evaluating the continuum 3D Fresnel-Kirchhoff double-slit integral modulated by the `|z| = 1/13` internal form factor (`k_comp = 2 k₀`, not a discrete `{4,3,4}` lattice walk) yields coherent fringe visibility `V = 0.9926` with constructive cross-term `+1.000 × (|a₁|² + |a₂|²)` at `x = 0` and destructive cross-term `−0.992 × (|a₁|² + |a₂|²)` at the dark fringe. Explicitly phase-averaging `|a₁ + e^{i φ_m} a₂|²` over `M = 16` uniform phases cancels the interference cross-term to `2.18 × 10⁻¹⁶` relative error against `|a₁|² + |a₂|²` and drops visibility to `V_decoh = 0.0288`.
3. **Synthetic 377-state three-qubit CKW monogamy audit.** Auditing `377` synthetic 3-qubit test states (not states traced from a `{3,4,3,4}` knit) yields `377/377` passes with `0` CKW violations:
   - `347` synthetic pure 3-qubit states via exact Wootters concurrence `C_{AB}² + C_{AC}² ≤ 4 det(ρ_A)`.
   - `15` rank-2 shared-`BC`-support mixed states `ρ_ABC(p) = p |Φ⁺⟩⟨Φ⁺|_{AB} ⊗ |0⟩⟨0|_C + (1 − p) |Φ⁺⟩⟨Φ⁺|_{AC} ⊗ |1⟩⟨1|_B` (`p ∈ [0.1, 0.9] \ {0.5}`). Because the two branches share `|10⟩_{BC}`, the naive linear average `p · 1 + (1 − p) · 1 = 1` overestimates the convex-roof tangle. Constructing the explicit pure-state decomposition `|ψ_±⟩ = √p |φ₁⟩ ± √(1 − p) |φ₂⟩` reconstructs `ρ_ABC` to `< 10⁻¹⁴` and proves the strictly tighter upper bound `τ_conv ≤ 1 − p(1 − p) < 1`, which still bounds `C_{AB}² + C_{AC}² = p² + (1 − p)² = 1 − 2 p(1 − p)`. Dynamically computing `S(ρ_BC) − S(ρ_ABC)` from the actual Jacobi eigenvalues exposes `I_c(A⟩BC) < C_{AB}² + C_{AC}²` on all `15/15` states.
   - `15` rank-2 strictly disjoint-`BC`-support mixed states `σ_ABC(p) = p |Φ⁺⟩⟨Φ⁺|_{AB} ⊗ |0⟩⟨0|_C + (1 − p) |Ψ⁺⟩⟨Ψ⁺|_{AB} ⊗ |1⟩⟨1|_C`, whose `BC` supports `{|00⟩, |10⟩}` and `{|01⟩, |11⟩}` are strictly orthogonal so every pure state in the range has `τ_{A|BC} = 1` (verified across 8 phases), establishing `τ_conv = 1` exactly alongside `C_{AB}² + C_{AC}² = (2p − 1)² ≤ 1` and dynamic `S(BC) − S(ABC) = 1.0`.
4. **Heuristic three-shell radial EEG attenuation illustration and callosotomy margin algebra.** In a heuristic three-shell concentric spherical head model (`ℓ = 1..25`, `78.6:1` skull attenuation), placing opposing radial dipoles separated by `4 mm` at `r = 55 mm` attenuates the far-field scalp potential by `38.7×` relative to a superficial radial source (`r = 76 mm`), mapping an illustrative `d = 0.70` to scalp `p = 0.8992` (`N = 49`) while a near-field probe `2 mm` from one dipole retains `92.1%` (`p = 3.95 × 10⁻³` at `N = 20`). This calculation is a heuristic radial-dipole illustration only and NOT an anatomical proof of sulcal cancellation: real opposing cortical sulcal walls carry predominantly tangential rather than radial pyramidal dipoles, and any strong scalp-field cancellation must be reconciled with scalp-power predictions such as `EXP-33`. In the callosotomy margin diagram (`macroMargin = min(g_c, g_int) − 2γ`, `hemiMargin = g_int − g_c − γ`), the `+g_c` hemispheric autonomy lift upon severing the corpus callosum (`g_c ↦ 0`) is a direct algebraic consequence of defining `E_ext` to include interhemispheric coupling `g_c`.

## Lean 4.35.0 Formal Theorems and Negative-Control Mutant Audit

`code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean` imports `Vibe.Algebra` directly and provides two public Grade-A headline theorems (with the four elementary ratio/subtraction/linearity helpers demoted to `private theorem`), explicit `Scope:` and `Does not prove:` contracts, zero `sorry`, zero custom `axiom`, zero `admit`, zero `opaque`, zero `native_decide`, zero `lemma`, and zero `open Classical`:

1. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_qca_microcausality_born_dichotomy`
2. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_cyclotomic_real_subfield_algebra`

Demoted `private theorem` algebraic helpers retained inside the module: `thm_csl_seesaw_and_davidson_ibarra_scaling`, `thm_csl_kk_tower_bessel_lock_and_orbifold_threshold`, `thm_csl_hom_bunching_and_ckw_monogamy`, and `thm_csl_dipole_cancellation_and_split_brain_regimes`.

Gate `CSL-7` executes eight deterministic per-equation negative-control mutants (`CSL-M1` sub-Davidson-Ibarra scale `10⁸ GeV`, `CSL-M2` corrupted cyclotomic cubic `x³ − 3 x − 1`, `CSL-M3` bulk `J₀` KK-DM at `1150 GeV` violating the `4.5 TeV` LHC graviton bound, `CSL-M4` non-triangular Nelson-Barr phase leak, `CSL-M5` sign-flipped WKB exponential, `CSL-M6` raw `L⁴` false no-signaling claim at `+9.5744%`, `CSL-M7` in-phase non-unitary HOM beamsplitter, and `CSL-M8` parallel constructive radial dipoles) and confirms `8/8` mutants killed with `0` survivors.
