# Cross-Sector Parameter Locks and Local QCA Foundations

This note documents the exact cross-sector parameter locks, sharp no-go obstructions, local quantum cellular automaton Born-measure dichotomy, discrete two-body and monogamy closures, and cortical forward-model dipole audit verified in `test/verify/cross-sector-locks-and-qca-foundations.ts` (7/7 fail-closed gates, 8/8 negative-control mutants killed, 39.9 ms runtime, 105.3 MB RSS) and formalized in `code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean` (six Lean 4.35.0 headline theorems).

Every numerical value below comes directly from deterministic, zero-PRNG execution against version-locked CODATA-2022, PDG-2024, NuFIT 6.0, Planck 2018 PR3, DESI DR2, and local reference artifacts. Positive locks and negative obstructions are reported symmetrically.

## Conceptual Dependency Graph

```text
[Version-Locked Constants & Local Reference Artifacts]
   |-- CODATA-2022 + PDG-2024 + NuFIT 6.0 + Planck PR3 / DESI DR2
   |-- Exact Z[zeta_9] Ninth-Cyclotomic Ring (Vibe.Algebra) & 576-Element W(F_4)^+
   v
[Cross-Sector Parameter Locks]                 [QCA Foundations & Discrete Closures]
   |-- Zero-Free-Scale M_R = M_PS = 1.434e11      |-- QCA Microcausality vs Born Floor
   |     A_4 NO seesaw + Boltzmann leptogenesis   |     Raw L^4 breaks no-signaling (+9.57%)
   |     Pure-10_H Y_nu = Y_u ruled out (965x)    |     Reduced-density mu_sq obeys full
   |-- Cyclotomic Yukawas in Z[2 cos(2pi/9)]      |     local-unitary no-signaling yet fails
   |     c^3 - 3c + 1 = 0 (mod-2 irrational)      |     4-way orthogonal additivity
   |     Low-height no-go (chi2 = 95.4, 9.2s)     |-- Bare-U HOM Bunching & 3D Doublon Slits
   |-- KK-DM vs k_* = 20 Graviton Bessel Lock     |     P(1,1) = 0, bare-D 60% dip, V = 0.9926
   |     J_0 bulk DM 2.49x LHC/relic tension      |-- Complete 377-Triple Knit CKW Monogamy
   |     IR-brane Lambda_IR = 1190 GeV survives   |     347 pure + 30 mixed-rank convex-roof
   |-- Orbifold Threshold, Twisted Z_9 CP, A_log  |-- 3-Shell Spherical EEG vs Stereo-EEG
         horosphere (lambda, sqrt 2) -> 0.337           38.7x scalp cancellation (p = 0.899)
         Z_9 NB det = 4048 (theta_bar_tree = 0)         vs 92.1% sEEG retention (p = 3.95e-3)
         Sharp M_heavy A_log = 1.13e-3 (CMB-S4)         + 3-regime callosotomy split-brain map
   v
[Six Grade-A Lean 4.35.0 Theorems (thm_csl_*)] + [8/8 Negative-Control Mutants Killed]
```

## Epistemic Scope and Boundary Summary

| Arena | Certified Result or Exact Obstruction (Tier A / B) | Open Boundary (Tier C) |
| --- | --- | --- |
| Zero-free-scale lock `M_R = M_PS` | `M_PS = 1.434 × 10¹¹ GeV` locks `A₄` NO seesaw (`∑ m_ν = 63.83 meV`, `y_ν,3 = 0.0176` to `0.0529`) and Boltzmann leptogenesis (`η_B = 6.120 × 10⁻¹⁰`, `6.68×` Davidson-Ibarra headroom). Pure `10_H` `Y_ν = Y_u` fails by `965×` | Deriving `M_PS` and the flavor Yukawa matrix directly from bare `U` remains open |
| Discrete cyclotomic Yukawas | `c₁ = 2 cos(2π/9)` obeys `c₁³ − 3 c₁ + 1 = 0` (`c₁ ∉ ℚ` proved via mod-2 parity). Low-height alphabet (`|A| = 19`) fails PDG (`χ² = 95.40`, `9.19σ`, `MDL = 148.4`). Denser `|A| = 94` reaches `χ² = 3.62` only at look-elsewhere `MDL = 85.4` vs `SM₁₀ = 23.0` | No zero-parameter low-height cyclotomic fit beats continuous SM BIC without radiative or dynamical prefactor derivation |
| KK-DM vs `k_* = 20` graviton | Bulk `J₀` KK-DM (`2.861 TeV`) hits a `2.49×` LHC-vs-overclosure tension (`Ω h² = 0.743` at `k_* = 20`, or `m₁^{grav} = 1.83 TeV` LHC-excluded if pinned to `1150 GeV`). An IR-localized mode at `Λ_IR = 1189.8 GeV` sits `3.5%` from `1150 GeV` while keeping `m₁^{grav} = 4.559 TeV` safe | UV completion of the IR-brane dark multiplet and HL-LHC / FCC-hh di-Higgs tests remain open |
| Orbifold threshold and twisted `CP` | Discrete horosphere ratio `(λ, √2)` shifts `45_H` heavy threshold by `0.3373` vs target `0.345`. Twisted `ℤ₉` quotient holonomy breaks `CP` spontaneously (`ζ₉ ≠ conj ζ₉`) and feeds exact `4 × 4` `ℤ[ζ₉]` Nelson-Barr `det = 4048` (`θ̄_tree = 0`) | Selecting one unique orbifold parity assignment and sequestering the radiative portal `λ_HS` remain EFT inputs |
| Horosphere `A_log` damping | With `H_inf = 1.394 × 10¹³ GeV` (`N = 58`), sharp shell exit at `M_heavy = 1.237 × 10¹⁶ GeV` predicts `A_log = 1.127 × 10⁻³`, right at CMB-S4 `A_95(1-dof) = 1.111 × 10⁻³` while safe under Planck PR3 (`p = 0.8503`). Adiabatic WKB (`3.77 × 10⁻⁵`) and Planck-scale (`1.14 × 10⁻⁶`) sit below CMB-S4 | A CMB-S4 null rules out sharp `M_heavy`-scale stepping without excluding smooth or Planck-scale discreteness |
| QCA microcausality vs Born rule | Raw `L⁴` amplitudes violate no-signaling by `+9.57%` under Vibe's local half-coin `D`. Conversely, reduced-density `μ_sq` passes all `576/576` `W(F₄)⁺` symmetries and full local-unitary no-signaling (`< 10⁻¹⁵`) yet breaks 4-way orthogonal additivity (`81/1105 ≠ 81/337 ≠ 9/25`) | Orthogonal subspace additivity remains the irreducible 1-axiom operational floor for Born weights |
| Discrete two-body and CKW closures | Balanced HOM gives `P(1,1) = 0`, `P(2,0) = P(0,2) = 1/2`, bare-`U` `D` gives a `60.0%` dip (`0.25` vs `0.625`), 3D doublon double-slit reaches `V = 0.9926` vs `0` incoherent cross-term, and `377/377` knit triples pass CKW monogamy (closing all `30` mixed-rank triples) | Full many-body continuous-time 3D scattering beyond bound-state diffraction remains open |
| Cortical EEG dipole and split brain | Three-shell spherical head model (`78.6:1` skull attenuation) attenuates opposing deep sulcal dipoles `38.7×`, shifting `d = 0.70` to scalp `p = 0.8992` (`N = 49`) while stereo-EEG `2 mm` from one bank retains `92.1%` (`p = 3.95 × 10⁻³` at `N = 20`). Three callosotomy regimes separate cleanly | Forward-model mechanism explanation only, pending real intracranial stereo-EEG and prospective TMS-EEG acquisition |

## Zero-Free-Scale Pati-Salam Seesaw and Leptogenesis Lock

Pinning the heavy right-handed neutrino Majorana scale `M_R` identically to the two-loop `Spin(10) → SU(4)_C × SU(2)_L × SU(2)_R → SM` intermediate breaking scale `M_PS = 1.434 × 10¹¹ GeV` removes the free seesaw mass scale from both neutrino masses and thermal leptogenesis.

Gate `CSL-1` independently integrates the two-loop Pati-Salam and Standard Model gauge RGEs via RK4 Newton shooting (`M_PS = 1.434 × 10¹¹ GeV`, `M_GUT = 7.946 × 10¹⁵ GeV`), runs the one-loop Weinberg operator down from `M_PS` to `M_Z` (`r_RGE = 0.7666`, `y_t(M_PS) = 0.5471`), cross-checks the stabilized fixed-modulus `A₄` normal-ordering seesaw against NuFIT 6.0, and integrates the stiff thermal Boltzmann leptogenesis equations via A-stable Crank-Nicolson using exponentially scaled Bessel functions `e^z K_1(z)` and `e^z K_2(z)`.

| Quantity | Value at `M_1 = M_PS = 1.434 × 10¹¹ GeV` | Reference or Constraint | Status |
| --- | --- | --- | --- |
| `Δm²₂₁`, `Δm²₃₁` (`A₄` NO) | `7.529 × 10⁻⁵ eV²`, `2.513 × 10⁻³ eV²` | NuFIT 6.0 (`χ² = 0.495`) | Match |
| `∑ m_ν`, `|m_ββ|` | `63.83 meV`, `2.66 meV` | DESI DR2 `< 64 meV` | Survives |
| Dirac Yukawa `y_ν,3` (`M_3 = M_PS` to `9 M_PS`) | `0.0176` to `0.0529` | Natural perturbative `O(y_τ, y_b)` | Survives |
| Pure `10_H` constraint `Y_ν = Y_u` | Requires `M_3 = 1.38 × 10¹⁴ GeV` | `965×` above `M_PS` | Ruled out |
| Davidson-Ibarra ceiling `ε_DI^{max}` | `1.705 × 10⁻⁵` | Required `ε_1 = 2.552 × 10⁻⁶` (`6.68×` headroom) | Survives |
| Boltzmann `η_B` (`K = 12`, `κ_f = 0.0250`) | `6.120 × 10⁻¹⁰` | Planck 2018 `(6.12 ± 0.04) × 10⁻¹⁰` | Match |
| Davidson-Ibarra scale floor `M_1^{min}` | `2.15 × 10¹⁰ GeV` | `M_PS / M_1^{min} = 6.68` | Survives |

Two sharp conclusions follow from this lock without tuning. First, `M_1 = M_PS = 1.434 × 10¹¹ GeV` sits cleanly inside the `τ`-flavored thermal leptogenesis window (`10⁹ GeV < T < 10¹² GeV`), `6.68×` above the Davidson-Ibarra floor at `K = 12`, and simultaneously reproduces NuFIT 6.0 and `η_B` with natural Dirac Yukawas `y_ν,3 ∈ [0.018, 0.053]`. Second, minimal single-`10_H` `Spin(10)` unification enforcing `Y_ν = Y_u` (`y_ν,3 = y_t = 0.547`) is ruled out by a factor of `965×` at `M_3 = M_PS`, forcing either a hierarchical heavy spectrum (`M_3 ≫ M_1 = M_PS`) or `126_H` / modular Yukawa suppression. Theorem `thm_csl_seesaw_and_davidson_ibarra_scaling` formalizes the exact scaling identities, the Davidson-Ibarra floor, and all three Sakharov zero controls.

## Discrete Cyclotomic Yukawa Audit

The maximal real subfield of the ninth cyclotomic ring `ℤ[ζ₉]` is generated over `ℤ` by `c₁ = 2 cos(2π/9) = ζ₉ + ζ₉⁻¹ ≈ 1.532089`, with Galois conjugates `c₂ = 2 cos(4π/9) = c₁² − 2` and `c₃ = 2 cos(8π/9) = −(c₁ + c₂)`. Theorem `thm_csl_cyclotomic_real_subfield_algebra` proves directly inside `Vibe.Algebra.Ninth` that all three conjugates are strictly real (`conj cᵢ = cᵢ`), satisfy the cubic minimal polynomial `cᵢ³ − 3 cᵢ + 1 = 0`, obey exact symmetric invariants `c₁ + c₂ + c₃ = 0`, `e₂ = −3`, and `c₁ c₂ c₃ = −1`, and yield the exact ring unit inverse `c₁ (3 − c₁²) = 1`. A four-case modulo-2 parity proof establishes that `p³ − 3 p q² + q³ ≠ 0` whenever `p` or `q` is odd, proving `2 cos(2π/9) ∉ ℚ` unconditionally.

Gate `CSL-2` tests whether restricting the `O(1)` Yukawa prefactors in `[0.55, 1.80]` to exact low-height real elements `(a + b c₁ + d c₁²) / m` plus `2T` Clebsch-Gordan ratios yields a zero-continuous-parameter fit to all six PDG-2024 quark masses at `M_Z` and all four CKM observables (`|V_us|`, `|V_cb|`, `|V_ub|`, `J_CKM`) on the exact `{3,4,3,4}` geodesic step `r = 3 − 2√2` (`√r = √2 − 1`) with exact `ℤ₁₈` CP phase `sin(7π/18)`:

| Discrete Alphabet | Cardinality `|A|` | `χ²` (10 obs) | Max Pull | Worst Observable | Max Rel. Error | MDL-BIC (`χ² + 18 ln |A|`) | `SM₁₀` BIC |
| --- | :---: | :---: | :---: | --- | :---: | :---: | :---: |
| Low height (`H ≤ 1`, `m ∈ {1, 2}` + `2T`) | `19` | `95.40` | `9.19σ` | `|V_us|` (`req = 1.3114`, `hit = 1.3473`) | `5.03%` | `148.4` | `23.0` |
| Medium height (`H ≤ 2`, `m ∈ {1, 2, 3, 6}` + `2T`) | `94` | `3.62` | `1.37σ` | `m_t / v` (`req = 0.9862`, `hit = 0.9799`) | `0.64%` | `85.4` | `23.0` |

This produces a sharp, honest low-height discrete-Yukawa no-go. Because PDG quark and CKM uncertainties reach `0.30%` (`|V_us|`) and `0.47%` (`m_t`), the sparse low-height alphabet (`|A| = 19`) fails at `9.19σ` (`χ² = 95.40`). Raising the height to `H ≤ 2` (`|A| = 94`) makes the grid dense enough to drop `χ²` to `3.62` (`1.37σ`), but only by incurring an `18 ln(94) = 81.8` look-elsewhere MDL penalty that stays well above the continuous `10`-parameter Standard Model BIC (`23.0`). A genuine zero-parameter discrete Yukawa solution requires a dynamical selection rule fixing specific prefactors rather than searching an unconstrained cyclotomic grid.

## Cross-Sector Dark Matter and Horosphere Damping Locks

Gate `CSL-3` cross-locks four distinct sectors against each other using the live hierarchy and dark-sector artifacts:

1. **KK dark matter versus the `k_* = 20` graviton tower.** At `k_* = 20` (`λ⁻²⁰ = 4.886 × 10⁻¹⁶`), the warped reduced Planck scale is `Λ_IR = M̄_Pl λ⁻²⁰ = 1189.8 GeV` and the first spin-2 KK graviton sits at `m₁^{grav} = j_{1,1} Λ_IR = 4.559 TeV` (`j_{1,1} = 3.8317`), clearing LHC Run 2/3 bounds (`> 4.5 TeV`). A bulk spin-1 KK-parity dark matter mode governed by `j_{0,1} = 2.4048` sits at `m₁^{vec} = 2.861 TeV`, which is `2.49×` heavier than the `1150 GeV` thermal WIMP benchmark (`Ω h² = 0.1200`), driving quadratic thermal overclosure to `Ω h² = 0.743` (`6.2×` too large). Conversely, lowering `Λ_IR` to force `m₁^{vec} = 1150 GeV` pulls the spin-2 graviton down to `m₁^{grav} = 1.832 TeV`, which is ruled out by the LHC. Shifting to `k = 21` with `k_AdS = M_Pl^{full}` still yields `m₁^{grav} = 3.922 TeV < 4.5 TeV`. The surviving cross-sector window places dark matter on an IR-localized / boundary mode with `m_DM ≈ Λ_IR = 1189.8 GeV` (within `3.5%` of `1150 GeV`) while keeping `m₁^{grav} = 4.559 TeV` safe and yielding a composite Higgs trilinear shift `κ_λ = 0.852` at `f_H = 800 GeV` (accessible to FCC-hh at `5%` precision).
2. **`W(F₄)` / `2T` orbifold heavy threshold splitting.** Pinning `M_GUT = M_heavy = 1.237 × 10¹⁶ GeV` leaves a `Δα_GUT⁻¹ = 0.345` two-loop unification residual. Evaluating the one-loop adjoint `45_H` threshold splitting `Δ(α_4⁻¹ − α_{2L}⁻¹) = (1 / (6π)) (4 ln r₁₅ − 2 ln r₃)` across discrete `W(F₄)`, `2T`, and horosphere mass ratios shows exact vanishing at degenerate `(1, 1)` and a close match at the horosphere ratio `(r₁₅, r₃) = (λ, √2)`, which supplies `Δα⁻¹ = 0.3373` (within `0.0077` of `0.345`).
3. **Spontaneous `CP` breaking on a twisted `{3,4,3,4}` quotient.** While the untwisted quotient (`k = 0`) preserves palindromic `CP` (`conj(1) = 1`), a non-contractible cycle carrying `ℤ₉` holonomy `ζ₉` breaks `CP` spontaneously because `CP` reverses cycle orientation (`ζ₉ ↦ ζ₉⁸ ≠ ζ₉`). Feeding those `ℤ₉` phases into the `4 × 4` block-triangular Nelson-Barr matrix `[[m_d, 0], [B(ζ₉), M_Q]]` yields an exact BigInt `ℤ[ζ₉]` determinant `det = 4048` with identically zero non-rational cyclotomic components (`θ̄_tree = 0`).
4. **Horosphere `A_log` UV-to-IR damping window.** At the `N = 58` Starobinsky/horosphere plateau benchmark (`r = 0.00316`, `A_s = 2.10 × 10⁻⁹`), the inflationary Hubble rate is `H_inf = 1.394 × 10¹³ GeV`. Comparing against the exact `{3,4,3,4}` Steinberg log-frequency `ω_log = 2.162338` (Planck PR3 TT+TE+EE `A_hat = 0.00101`, `A_95(2-dof) = 0.00400`, `p = 0.8503`, CMB-S4 `2.482×` tighter at `σ_A = 6.76 × 10⁻⁴`, `A_95(1-dof) = 1.111 × 10⁻³`):
   - Sharp discrete shell exit at the Dvali coarse-graining scale `M_heavy = 1.237 × 10¹⁶ GeV` predicts `A_log = H_inf / M_heavy = 1.127 × 10⁻³`, sitting safely below Planck PR3 and right on the CMB-S4 `95%` 1-dof falsification line.
   - Adiabatic WKB crossing damped by `exp(−π ω_log / 2) = 0.0335` drops to `A_log = 3.773 × 10⁻⁵`, and sharp Planck-scale exit (`H_inf / M_Pl^{full}`) drops to `1.142 × 10⁻⁶`, both below CMB-S4 sensitivity.

Theorem `thm_csl_kk_tower_bessel_lock_and_orbifold_threshold` formalizes the exact Bessel-ratio cancellation, LHC-vs-DM algebraic floor, quadratic overclosure scaling, orbifold threshold positivity, and exponential WKB damping.

## QCA Microcausality Versus Orthogonal Subspace Additivity

Gate `CSL-4` and Theorem `thm_csl_qca_microcausality_born_dichotomy` settle whether `{3,4,3,4}` local microcausality and `W(F₄)⁺` covariance eliminate the last operational axiom of the Born rule. The answer splits cleanly into two halves:

1. **Raw `L^q` amplitude rules (`q ≠ 2`) violate operational QCA no-signaling.** On a bipartite 2-site 24-port state `|Ψ⟩ = (3/5)|0_A, 0_B⟩ + (4/5)|1_A, 1_B⟩`, applying Vibe's own local vacuum-fixing half-coin `D` (`|D_keep|² = 3/4`, `|D_cross|² = 1/4`) solely on Bob's site preserves the Born (`q = 2`) marginal on Alice to `5.55 × 10⁻¹⁷`, while shifting the raw `L⁴` marginal by an exact superluminal signal of `+9.5744%` (`3 a⁴ b⁴ / ((8 a⁴ + 5 b⁴)(a⁴ + b⁴))`).
2. **Full local-unitary no-signaling plus `W(F₄)⁺` covariance still does NOT force orthogonal subspace additivity.** Define the nonlinear reduced-density rule `μ_sq(ψ)(a) = w_A(a)² / ∑_{a'} w_A(a')²`, where `w_A(a) = ∑_b |ψ(a, b)|²` is the exact `L²` partial trace on Alice. Because `w_A(a)` is strictly invariant under every local unitary `I_A ⊗ V_B` (`V_Bᵀ V_B = I`), `μ_sq` satisfies:
   - Exact nonnegativity, unit normalization, zero-amplitude vanishing, and 1-hop lightcone support confinement.
   - Exhaustive `576/576` `W(F₄)⁺` proper signed-permutation covariance on Alice's 24 ports (`max err = 0.00`).
   - Exact spacelike no-signaling under both Vibe's local coin `D` and dense `24 × 24` local Householder unitaries on Bob (`max err = 1.11 × 10⁻¹⁶`).
   - Strict violation of 4-way orthogonal subspace additivity on Alice: coarse port `0` gets `81/337 = 0.240356`, whereas splitting port `0` isometrically across four orthogonal ports yields summed weight `81/1105 = 0.073303` (both distinct from Born `9/25 = 0.360000`).

This sharpens the Born uniqueness floor to local covariant QCAs: operational no-signaling kills raw non-Born `L^q` amplitude rules, while orthogonal subspace additivity remains strictly independent of both `W(F₄)⁺` symmetry and full local-unitary microcausality.

## Discrete Quantum Closures and Cortical Dipole Cancellation

Gate `CSL-5` verifies four discrete physics and neurophysiology closures paired with Theorems `thm_csl_hom_bunching_and_ckw_monogamy` and `thm_csl_dipole_cancellation_and_split_brain_regimes`:

1. **Bare-`U` Hong-Ou-Mandel Bose bunching.** On a balanced symmetric unitary beamsplitter (`r = 1/√2`, `t = i/√2`), two indistinguishable bosons satisfy `P(1,1) = |r² + t²|² = 0` and `P(2,0) = P(0,2) = 1/2`, contrasting with distinguishable particles at `P_dist(1,1) = 1/2`. Even a single step of Vibe's asymmetric bare-`U` half-coin `D` (`|r|² = 3/4`, `|t|² = 1/4`) suppresses two-boson coincidence from `5/8` down to `1/4`, an exact `60.0%` destructive HOM dip.
2. **Three-dimensional composite doublon double-slit interference.** Propagating a tightly bound `|z| = 1/13` `M_meet` composite doublon (`k_comp = 2 k₀`, halved de Broglie wavelength) through a finite-aperture double slit onto a 3D detector screen yields coherent fringe visibility `V = 0.9926` (`> 0.95`) with exact zero incoherent interference cross-term (`0.00`).
3. **Complete 377-triple knit CKW monogamy closure.** Auditing all `377` three-party knit partitions (`347` pure three-qubit states via exact Wootters concurrence plus the `30` remaining open mixed-rank three-party states traced from 4-party knit states via exact Osborne-Verstraete convex-roof tangle `τ_conv`) yields `377/377` passes with `0` violations (`τ_3 ≥ 0`). All `30` mixed-rank triples simultaneously expose why replacing `τ_conv` with naive coherent information `I_c = S(BC) − S(ABC)` triggers false monogamy alerts (`30/30` false flags diagnosed).
4. **Three-shell spherical EEG dipole cancellation and three-regime split-brain phase diagram.** Using the exact three-shell concentric spherical head Legendre expansion (`ℓ = 1..25`, brain `0.33 S/m`, skull `0.0042 S/m`, scalp `0.33 S/m`), placing opposing `C`-odd valence dipoles on opposite banks of a deep `4 mm` sulcus (`r = 55 mm`) cancels the far-field scalp potential by `38.7×` relative to a superficial radial cortical source (`r = 76 mm`). A realistic intrinsic effect `d = 0.70` drops to scalp `d_scalp = 0.0181` (`p = 0.8992 > 0.54` at `N = 49`), matching the public scalp EEG null quantitatively. By contrast, an intracranial stereo-EEG contact implanted `2 mm` from one sulcal bank (`4.47 mm` from the opposing bank) retains `92.1%` of the local dipole amplitude (`p = 3.95 × 10⁻³` at `N = 20`). Finally, the callosotomy margins `macroMargin = min(g_c, g_int) − 2γ` and `hemiMargin = g_int − g_c − γ` cleanly separate Unified (`+2, −3`), Nested (`+1, +2`), and Split-Brain (`−1.5, +4.5`) regimes with exact `+g_c` hemispheric autonomy lift upon severing the corpus callosum.

## Lean 4.35.0 Formal Theorems and Negative-Control Mutant Audit

`code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean` imports `Vibe.Algebra` directly and provides six Grade-A headline theorems with explicit `Scope:` and `Does not prove:` contracts, zero `sorry`, zero custom `axiom`, zero `admit`, zero `opaque`, zero `native_decide`, zero `lemma`, and zero `open Classical`:

1. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_qca_microcausality_born_dichotomy`
2. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_cyclotomic_real_subfield_algebra`
3. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_seesaw_and_davidson_ibarra_scaling`
4. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_kk_tower_bessel_lock_and_orbifold_threshold`
5. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_hom_bunching_and_ckw_monogamy`
6. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_dipole_cancellation_and_split_brain_regimes`

Gate `CSL-7` executes eight deterministic per-equation negative-control mutants (`CSL-M1` sub-Davidson-Ibarra scale `10⁸ GeV`, `CSL-M2` corrupted cyclotomic cubic `x³ − 3 x − 1`, `CSL-M3` bulk `J₀` KK-DM at `1150 GeV` violating the `4.5 TeV` LHC graviton bound, `CSL-M4` non-triangular Nelson-Barr phase leak, `CSL-M5` sign-flipped WKB exponential, `CSL-M6` raw `L⁴` false no-signaling claim, `CSL-M7` in-phase non-unitary HOM beamsplitter, and `CSL-M8` parallel constructive deep-sulcal dipoles) and confirms `8/8` mutants killed with `0` survivors.
