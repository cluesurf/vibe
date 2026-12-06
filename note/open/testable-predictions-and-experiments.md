# Testable Scientific Predictions and Experimental Program

This catalog documents `40` concrete, falsifiable predictions and experimental protocols arising from Vibe Theory across `10` scientific domains: cosmology, high-energy astrophysics, strong-field gravity, particle physics, neutrinos and dark matter, quantum foundations, quantum computing hardware, optical lattices and condensed matter, neuroscience and consciousness, and associative memory and reversible computation. Every numerical prediction, frequency, mass bound, coupling, and negative control traces directly to verified Lean `4.35.0` theorems, deterministic TypeScript verifiers, or public data bundles inside this repository.

## Epistemic Classification

A scientific program stays testable only when structural consequences of the base geometry are separated from conditional effective field theories, laboratory analog tests, and psychophysical postulates. Every experiment below carries one explicit epistemic tier:

| Tier | Name | Definition | What a Null or Refutation Kills |
| :--- | :--- | :--- | :--- |
| **P1** | Zero-Parameter Structural Predictions | Forced directly by `{3,4,3,4}` geometry, `D₄` spherical 5-design isotropy, `W(F₄)` invariance, `ℤ[ζ₉][1/6]` exact unitarity, or palindromic `CPT` with zero fitted knobs. | Refutes the base discrete substrate, exact unitarity, or its continuum spacetime identification. |
| **P2** | Conditional EFT and Locked-Sector Predictions | Forced once a minimal extension sector is specified (`Spin(10) →` Pati-Salam, `k_* = 20` Goldberger-Wise warp, modular `A₄`/`S₄` seesaw, `ℤ₁₈` axion, warped-scalar dark energy, or benchmark dark matter). | Eliminates the named extension branch while leaving the base `{3,4,3,4}` / `D₄` geometry intact unless all viable branches fail together. |
| **P3** | Immediate Benchtop Optical and Quantum-Hardware Experiments | Executable today (`$0` to `$50k`) in cloud QPUs, optical waveguides, cold atoms, acoustic arrays, or GPU clusters to test discrete geometry, `W(F₄)` QEC, causal-echo decay, and reversibility directly in hardware. | Falsifies the claimed geometric or algorithmic advantage of `D₄` / `{3,4,3,4}` mechanisms over Euclidean or standard-code baselines. |
| **P4** | Neuroscience Consciousness and Computation Predictions | Empirical tests of the laminar unity boundary (`B_int > E_ext`), `C`-odd valence orthogonality (`Axiom E`), hyperbolic memory capacity, and reversible open-sink agency. | Retires the tested operational psychophysical mapping (`Axiom E`) or hierarchical memory advantage without altering third-person physics. |

## Master Summary Ledger

| Domain | Experiment IDs | `P1` | `P2` | `P3` | `P4` | Total |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Cosmology and the Early Universe | `EXP-01` to `EXP-05` | 2 | 3 | 0 | 0 | 5 |
| High-Energy Astrophysics and UV Lorentz Invariance | `EXP-06` to `EXP-08` | 3 | 0 | 0 | 0 | 3 |
| Strong-Field Gravity and Black Hole Horizons | `EXP-09` to `EXP-11` | 0 | 3 | 0 | 0 | 3 |
| Particle Physics and Rare Decays | `EXP-12` to `EXP-15` | 0 | 4 | 0 | 0 | 4 |
| Neutrinos and Dark Matter | `EXP-16` to `EXP-20` | 0 | 5 | 0 | 0 | 5 |
| Quantum Foundations and Macroscopic Interferometry | `EXP-21` to `EXP-24` | 2 | 0 | 2 | 0 | 4 |
| Quantum Computing Hardware and Hyperbolic Circuit QED | `EXP-25` to `EXP-28` | 0 | 0 | 4 | 0 | 4 |
| Optical Lattices and Condensed Matter | `EXP-29` to `EXP-32` | 0 | 0 | 4 | 0 | 4 |
| Neuroscience and Split-Brain Consciousness Studies | `EXP-33` to `EXP-37` | 0 | 0 | 0 | 5 | 5 |
| Associative Memory and Reversible Computation | `EXP-38` to `EXP-40` | 0 | 0 | 2 | 1 | 3 |
| **Total** | **`EXP-01` to `EXP-40`** | **7** | **15** | **12** | **6** | **40** |

## Already-Completed Negative Controls and Retired Branches

Recording failed branches prevents post-hoc goalpost moving. Four concrete negative results are already locked in the repository verifiers:

1. **Cheeger Holographic Dark Energy (`w_a = +0.2467`):** Falsified against joint Planck 2018 + DESI DR2 + Pantheon+ + SH0ES at `Δχ² = +103.0` relative to `ΛCDM` (`test/verify/dark-sector-joint-cosmology.ts`). Retired permanently.
2. **Minimal Pure-Dirac `U(1)_{B-L}` Dark Twin (`δm = 0`):** Excluded by a factor of `8,454×` against HEPData LZ 2024 spin-independent xenon recoil bounds (`test/verify/dark-sector-joint-cosmology.ts`). Retired permanently.
3. **Planck PR3 Primordial Log-Oscillation Baseline (`ω_log = 2.162338`):** Live joint `TT + TE + EE` analysis gives `A_hat = 0.00101`, `Δχ² = 0.3243`, and `p_local = 0.8503` (null at Planck precision, `95%` ceiling `A_95 = 0.00350` to `0.00537`, awaiting `2.48×` tighter CMB-S4 reach).
4. **Public Scalp EEG Frontal Alpha Asymmetry (`FAA`) Valence Nulls:** Zero-overlap open cohorts `ds002721` (`p = 0.779`) and `ds003751` (`p > 0.54`) show null scalp `C`-odd asymmetry, motivating intracranial stereo-EEG (`EXP-34`) and arousal-controlled TMS-EEG (`EXP-33`) rather than uncalibrated scalp resting contrasts.

---

## Cosmology and the Early Universe

### EXP-01: Primordial Log-Periodic Modulation at `ω_log = 2.162338`

Discrete horosphere scaling on the `{3,4,3,4}` honeycomb obeys the Steinberg shell recurrence `N_{D+4} = 21 N_{D+3} − 51 N_{D+2} + 23 N_{D+1}` with asymptotic growth root `λ_ball ≈ 18.2787`, locking a unique zero-parameter log-periodic frequency `ω_log = 2π / ln(λ_ball) = 2.162338` in the primordial scalar power spectrum `P_ζ(k) = P_0(k) [1 + A_log cos(ω_log ln(k / k_*) + φ)]`. Nuisance-projected Jacobian conditioning proves `A_log` retains `100.0%` orthogonality against `(H₀, Ω_m, r_d, M_B)`.

- **Tier:** `P1` (frequency `ω_log = 2.162338` is zero-parameter, whereas amplitude `A_log` depends on UV shell-exit damping)
- **Exact Quantitative Prediction:** Any discrete `{3,4,3,4}` primordial oscillation in CMB `TT + TE + EE` and large-scale-structure BAO spectra must lock precisely to `ω_log = 2.162338 ± 0.01`, with zero power at rival discrete frequencies. Planck PR3 yields `A_hat = 0.00101` (`p = 0.850`, null). CMB-S4 polarization tightens `σ(A_log)` by `2.48×` to `6.72 × 10⁻⁴` (`95%` detection threshold `A_log ≈ 1.3 × 10⁻³`).
- **Falsification Criterion:** Confirmation of a primordial log-periodic feature at an incompatible frequency (`|ω − 2.162338| > 0.05` at `> 5σ`) falsifies `{3,4,3,4}` shell-exit scaling. A null in CMB-S4, LiteBIRD, Euclid, and SPHEREx pushes `A_log < 1.3 × 10⁻³`, ruling out `O(10⁻³)` UV horosphere imprints without killing adiabatic smooth-exit inflation.
- **Competitor Theories Distinguished:** Smooth slow-roll inflation (`A_log = 0`), axion monodromy (`ω_log` typically `10` to `100`), and rival Coxeter tilings (`{5,3,3,4}` or `{4,3,3,5}` with distinct `λ_ball`).
- **Facility Cost and Timeline:** CMB-S4, LiteBIRD, Euclid, and SPHEREx public data pipelines (`$0` marginal analysis cost on public releases, `2026` to `2033`).
- **Repo Anchor:** `note/physics-walls-and-identifiability.md`, `test/verify/physics-walls-and-identifiability.ts`, `test/verify/dark-sector-joint-cosmology.ts`, `code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean`

### EXP-02: Warped-Scalar Null-Energy-Condition Dark Energy Evolution

Unimodular decoupling removes arbitrary constant vacuum energy shifts (`T_tf(T + c g) = T_tf(T)`) without fixing `Λ_int`, while the `{3,4,3,4}` double-horizon warp `λ⁻¹⁶⁰ = 3.249 × 10⁻¹²³` sits within `2.87×` of `ρ_Λ / M_Pl⁴`. Because Cheeger holographic dark energy failed at `Δχ² = +103.0`, the surviving dynamical dark energy branch in the framework is a ghost-free warped thawing scalar obeying the Null Energy Condition (`w(z) ≥ −1` for all `z ≥ 0`), which achieves `Δχ² = −2.57` relative to `ΛCDM` across the locked 4-probe Planck + DESI DR2 + Pantheon+ + SH0ES dataset.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Late-time dark energy must satisfy `w(z) ≥ −1` everywhere (`w₀ > −1`, `w_a ≤ 0` on the thawing NEC branch) or stay constant at `w = −1` (`ΛCDM`), with zero phantom crossing (`w(z) < −1`) at intermediate redshift `0.3 < z < 1.5`.
- **Falsification Criterion:** A `> 5σ` joint detection by DESI DR3, Euclid, and Roman Space Telescope of genuine phantom crossing (`w(z) < −1` at `z > 0.5` persisting after supernova calibration and BAO systematics audits) falsifies both `ΛCDM` and the ghost-free warped-scalar NEC branch.
- **Competitor Theories Distinguished:** Phantom dark energy (`w < −1`), unconstrained CPL (`Δχ² = −7.36` in DESI DR2 + Pantheon+), modified gravity (`f(R)`, Horndeski), and already-falsified Cheeger HDE (`Δχ² = +103.0`).
- **Facility Cost and Timeline:** DESI DR3 (`2027` to `2028`), Euclid (`2026` to `2030`), and Vera Rubin Observatory / Roman Space Telescope (`$0` marginal cost on public likelihoods).
- **Repo Anchor:** `note/physics-walls-and-identifiability.md`, `test/verify/dark-sector-joint-cosmology.ts`, `test/verify/cosmo-backreaction-desi.ts`, `code/proof/Vibe/LorentzYMUnimodularCC.lean`

### EXP-03: Horosphere-Plateau Primordial Tensor-to-Scalar Ratio `r = 0.00316`

Integrating the conditional Starobinsky / `{3,4,3,4}` horosphere-plateau potential via RK4 (`1.50 × 10⁻¹¹` integration residual) at `N = 58` e-folds fixes both spectral tilt and primordial gravitational-wave amplitude tightly inside the current Planck + BICEP/Keck `r < 0.036` bound.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Primordial spectral tilt `n_s = 0.9667 ± 0.0025` (spanning `N = 55` to `62`, giving `n_s = 0.9644` to `0.9675`) and primordial tensor-to-scalar ratio `r = 0.00316` (`0.0028` to `0.0038` across `N = 55` to `62`).
- **Falsification Criterion:** Detection of `r > 0.01` at `> 5σ` by Simons Observatory or BICEP Array, or a `95%` upper limit `r < 0.002` from LiteBIRD and CMB-S4, refutes the horosphere-plateau inflationary branch.
- **Competitor Theories Distinguished:** Large-field monomial inflation (`r > 0.04`, already excluded), ekpyrotic / cyclic bounce models (`r < 10⁻⁶`), and natural / axion inflation (`r ≈ 0.01` to `0.03`).
- **Facility Cost and Timeline:** Simons Observatory (`2026` to `2029`), BICEP Array (`2026` to `2028`), LiteBIRD (`2032+`), and CMB-S4 (`2030s`, `$0` marginal cost on public `B`-mode releases).
- **Repo Anchor:** `test/verify/dark-sector-joint-cosmology.ts`, `test/verify/inflation-dm-cosmo.ts`, `code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean`

### EXP-04: Cosmic Birefringence and `ℤ₁₈` Axion Polarization Rotation

If the strong-CP problem is resolved by the discrete `ℤ₁₈`-protected QCD axion (`f_a ~ 10¹¹` to `10¹² GeV`, `m_a ≈ 5.7 μeV`) rather than Nelson-Barr spontaneous CP breaking, any post-recombination shift `Δa` in the axion field induces an isotropic parity-odd cosmic birefringence angle `β_CB = (g_{aγγ} / 2) Δa` observable in CMB `E`-`B` cross-spectra without violating microscopic palindromic `CPT` of the bare lattice rule.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** For a pure QCD axion settled in its `θ̄ = 0` minimum well before recombination (`T_QCD ≈ 150 MeV >> T_rec ≈ 0.3 eV`), isotropic cosmic birefringence vanishes (`|β_CB| < 0.01°`). Detecting a confirmed nonzero `β_CB ≈ 0.30°` requires an ultralight axion-like partner (`m_ALP ~ 10⁻³³` to `10⁻²⁸ eV`), separating a minimal single-axion `ℤ₁₈` sector from a multi-axion string-axiverse spectrum.
- **Falsification Criterion:** A `> 5σ` absolute-angle-calibrated detection of nonzero isotropic `β_CB` (independent of instrumental polarization-angle miscalibration) rules out a minimal single-QCD-axion post-recombination vacuum and requires either an ultralight `ALP` extension or parity-odd late-universe physics.
- **Competitor Theories Distinguished:** Ultralight dark-energy axion-like particles (`β_CB ≈ 0.3°`), Chern-Simons gravity, and minimal `ℤ₁₈` QCD axion (`β_CB = 0`).
- **Facility Cost and Timeline:** Simons Observatory + drone/artificial calibrator (`2026` to `2029`), LiteBIRD (`2032+`, `$0` marginal analysis cost).
- **Repo Anchor:** `test/verify/modular-flavor-seesaw-strongcp.ts`, `test/verify/dark-sector-joint-cosmology.ts`, `code/proof/Vibe/FlavorAndHiggsClosure.lean`

### EXP-05: Non-Amenable Waist Isotropy and Absence of Compact Matched Circles

On the infinite `{3,4,3,4}` cusp graph, shell counts satisfy `N_D ≥ 18^D` and exact palindromic time-reversal `T U T = U⁻¹` guarantees symmetric two-sided outward dispersion from any `T`-symmetric minimum-support waist (`max |⟨r(+t)⟩ − ⟨r(−t)⟩| = 0.00`). Unlike small compact 3-torus or Poincaré dodecahedral universe models, the flat 3D `{4,3,4}` horosphere boundary of the infinite honeycomb is spatially non-compact with zero sub-horizon periodic wraparound.

- **Tier:** `P1`
- **Exact Quantitative Prediction:** Zero antipodal or off-axis matched-temperature circle pairs in full-sky CMB `T` and `E` maps down to angular radius `α_circle ≥ 5°`, and zero finite-box statistical periodicity across `ℓ ≤ 2500`, paired with exact global `T`-symmetric microphysics on the substrate.
- **Falsification Criterion:** Confirmed `> 5σ` discovery of matched circles on the last-scattering surface (indicating a sub-horizon compact spatial quotient `L_univ < 2 R_LSS`) rules out an infinite unquotiented `{4,3,4}` horosphere slice and forces selection of a compact hyperbolic cover (`M_65536` or Dehn-filled manifold).
- **Competitor Theories Distinguished:** Small-volume compact topology models (3-torus, Hantzsche-Wendt, Poincaré dodecahedral space) vs infinite horosphere `{4,3,4}`.
- **Facility Cost and Timeline:** Planck PR4, ACT DR6, SPT-3G, and CMB-S4 full-sky polarization circle searches (`$0` archival compute, `2026` to `2030`).
- **Repo Anchor:** `note/physics-walls-and-identifiability.md`, `test/verify/physics-walls-and-identifiability.ts`, `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`, `code/proof/Vibe/BoundarylessHyperbolic4Manifolds3434.lean`

---

## High-Energy Astrophysics and UV Lorentz Invariance

### EXP-06: Zero `O(p³)` and `O(p⁴)` Vacuum Dispersion with `W(F₄)` `I₆` `O(p⁶)` Delay Ceiling

The `W(F₄)` symmetry group of the 24-cell forms a 4D spherical 5-design: the spaces of degree-2 and degree-4 `W(F₄)`-invariant polynomials over 35-dimensional `Sym⁴` both have dimension `1` (`rank(R₂) = rank(R₄) = 1`), whereas hypercubic `W(B₄)` has `rank(R₄) = 2`. That symmetry forces every dimension-5 linear (`O(p³)`) and dimension-6 quadratic (`O(p⁴)`) Lorentz-violating operator to vanish identically to all loop orders in any `W(F₄)`-covariant expansion. The first allowed dispersion anisotropy enters at degree-6 invariant `I₆`, producing a dimension-8 quartic shift `O((E / M_Pl)⁴)` with `ξ₄ = 1/360`.

- **Tier:** `P1`
- **Exact Quantitative Prediction:** Across all gamma-ray bursts up to `18 TeV` (GRB 221009A, `z = 0.151`) and future PeV transients, vacuum photon arrival-time delays satisfy `Δt₁ = 0` (`n = 1` linear) and `Δt₂ = 0` (`n = 2` quadratic on-shell). The leading `W(F₄)` `I₆` quartic delay is `Δt₄ ≈ 5.88 × 10⁻⁴⁵ s` for GRB 221009A (clearing Fermi-LAT by `51.72` decades, LHAASO by `41.97` decades, and Crab synchrotron by `41.35` decades), with `a / ℓ_P ≤ 3.63` sitting ten orders of magnitude below LHAASO's quartic ceiling `2.43 × 10¹¹`.
- **Falsification Criterion:** Any confirmed astrophysical detection of energy-dependent vacuum photon dispersion at linear order (`n = 1`, `E_{QG,1} ≤ 10²⁰ GeV`) or quadratic order (`n = 2`, `E_{QG,2} ≤ 10¹³ GeV`), or any cubic `W(B₄)` directional splitting in high-energy photon speed, directly falsifies `W(F₄)` `D₄` spacetime isotropy.
- **Competitor Theories Distinguished:** Naive cubic lattice QCA (`ℤ⁴`, `O(a²)` splitting), Collins `O_h` fixed-foliation discreteness (`|Δc| ≈ 1.14 × 10⁻³`, excluded by `10¹²×`), and linear-LIV quantum gravity models (`E_{QG,1} ~ M_Pl`).
- **Facility Cost and Timeline:** LHAASO (`2026` to `2030`), Fermi-LAT archival + live GRBs, and Cherenkov Telescope Array Observatory (CTAO, `2027` to `2035`, `$0` marginal analysis cost on public GRB lightcurves).
- **Repo Anchor:** `note/planck-length-mesh-ratio.md`, `test/verify/all-loop-lorentz-hierarchy.ts`, `test/verify/full-twoloop-qed-lorentzian.ts`, `code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean`, `code/proof/Vibe/FullTwoLoopQEDAndLorentzianWickProtection.lean`

### EXP-07: Exact Absence of Vacuum Photon Birefringence from Palindromic `CPT`

The 8-layer palindromic beat `U = S ∘ Φ_odd ∘ D ∘ M_meet ∘ M_pair(ζ₁₈) ∘ K ∘ D ∘ Φ_odd` obeys exact `T`, `CP`, and `CPT` invariance for every state on infinite `{3,4,3,4}`. Because vacuum photon birefringence (`E² = p² ± 2 η p³ / M_Pl`) requires a `CPT`-odd dimension-5 Myers-Pospelov operator, it is strictly forbidden on the substrate.

- **Tier:** `P1`
- **Exact Quantitative Prediction:** Exact zero vacuum birefringence (`η_biref = 0`, `Δv_pol / c = 0`) across all photon energies from keV X-rays to TeV gamma rays and all cosmological distances (`z` up to `8`).
- **Falsification Criterion:** A confirmed `> 5σ` energy-dependent rotation of linear polarization angle across cosmological distance (after subtracting Faraday rotation and source-intrinsic polarization structure) falsifies exact microscopic `CPT` invariance of the palindromic rule `U`.
- **Competitor Theories Distinguished:** `CPT`-violating Loop Quantum Gravity effective parameterizations (`η ~ O(1)`), Horava-Lifshitz `CPT`-odd extensions, and chiral-spacetime birefringence models.
- **Facility Cost and Timeline:** IXPE (`2026+`), COSI (`2027+`), POLAR-2 (`2027+`), and Crab Nebula / GRB polarimetry (`$0` marginal cost).
- **Repo Anchor:** `note/prediction/hard-predictions.md`, `code/proof/Vibe/Chirality.lean`, `code/proof/Vibe/FockBeat.lean`, `test/universe.ts`

### EXP-08: Ultra-High-Energy Cosmic-Ray GZK Cutoff and Species-Universal Speed `c`

In 4D `D₄` `W(F₄)`-symmetric 2-loop QED and non-perturbative strong-coupling Yukawa Schwinger-Dyson fixed points (`g = 0.5` to `4.0`), fermion and boson limiting speeds agree identically (`|c_f / c_b − 1| = 0.0`, axis-vs-diagonal split `≤ 4.93 × 10⁻¹⁶`), whereas cubic `ℤ⁴` splits axes from diagonals by `8.45 × 10⁻²` and Collins `O_h` splits fermions from photons by `4.07 × 10⁻²`.

- **Tier:** `P1`
- **Exact Quantitative Prediction:** The Greisen-Zatsepin-Kuzmin (GZK) photopion suppression near `E_GZK ≈ 5 × 10¹⁹ eV` remains strictly intact, vacuum Cherenkov emission (`p → p + γ`) and photon decay (`γ → e⁺ e⁻`) remain strictly forbidden at all energies below `10²⁰ eV`, and `|c_e − c_γ| / c < 10⁻¹⁸` (`40+` orders below Crab synchrotron limits).
- **Falsification Criterion:** Confirmed observation of persistent super-GZK cosmic-ray flux from distant (`> 100 Mpc`) sources incompatible with photopion energy loss, or any confirmed species-dependent maximum speed `|c_f − c_γ| > 10⁻¹⁵`, falsifies `W(F₄)` non-perturbative Lorentz protection.
- **Competitor Theories Distinguished:** Fixed-frame discrete-spacetime models without `W(F₄)` symmetry (Collins `O_h`, cubic `ℤ⁴` QCA) and subluminal/superluminal modified-dispersion UHECR models.
- **Facility Cost and Timeline:** Pierre Auger Prime (`2026` to `2032`), Telescope Array `TA×4`, and LHAASO PeVatron electron-synchrotron audits (`$0` marginal cost).
- **Repo Anchor:** `test/verify/chiral-gauge-smg-lorentz.ts`, `test/verify/full-twoloop-qed-lorentzian.ts`, `code/proof/Vibe/ChiralGaugeSMGAndNonPertLorentz.lean`

---

## Strong-Field Gravity and Black Hole Horizons

### EXP-09: Discrete Horizon-Echo Spacing `Δt_echo` and TT Helicity Purity in Ringdowns

Matching Bekenstein-Hawking horizon entropy across saturated ternary `ℤ₃` ports on `D₃` / `D₄` fixes the dimensionless Planck-to-mesh ratio `ℓ_P / a_vol1 ∈ [0.2754, 0.3891]` (`a_vol1 ≈ 2.57 ℓ_P` to `3.63 ℓ_P`). If a finite-port discrete horizon partially reflects ingoing quasinormal modes at proper distance `d_prop ~ a_vol1` outside the classical Schwarzschild radius `r_s = 2 G M / c²`, post-merger gravitational-wave ringdowns acquire a discrete echo delay `Δt_echo ≈ (4 G M / c³) ln(2 G M / (c² a_vol1))` (about `180` to `200` times `2 G M / c³` for a `30 M_☉` remnant, or `~ 50` to `60 ms`) while `D₄` spin-2 uniqueness guarantees purely transverse-traceless (`+` and `×`) polarizations with zero scalar or vector breathing modes.

- **Tier:** `P2` (TT helicity purity is forced on `D₄` Regge gravity, whereas nonzero horizon reflectivity `R(ω)` requires non-classical near-horizon structure beyond smooth GR)
- **Exact Quantitative Prediction:** (a) Zero scalar breathing or vector longitudinal gravitational-wave polarizations in multi-detector networks (`|A_scalar / A_tensor| < 10⁻³`). (b) If discrete-port reflection occurs at proper distance `a_vol1 ≈ 2.57` to `3.63 ℓ_P`, post-merger echoes repeat at `Δt_echo / (4 G M / c³) = ln(r_s / ℓ_P) − ln(a_vol1 / ℓ_P)` (`± 0.35` shift relative to exact `ℓ_P` wall) with frequency-dependent Boltzmann reflectivity `|R(ω)| ≤ exp(−|ω| / (2 T_H))`.
- **Falsification Criterion:** Detection of a confirmed spin-0 breathing or spin-1 vector gravitational-wave mode kills the `D₄` unique ghost-free Einstein-Hilbert spin-2 ray `c = (c₁, −2 c₁, 2 c₁, −c₁, 0)`. Upper bounds `|R(ω)| < 10⁻³` across stacked Einstein Telescope and Cosmic Explorer high-SNR ringdowns refute strongly reflective hard-wall horizon models while remaining consistent with absorbing horizon interiors.
- **Competitor Theories Distinguished:** Classical GR (`R(ω) = 0`), Brans-Dicke / Horndeski scalar-tensor gravity (breathing modes), and macroscopically larger horizon walls (`a_wall >> ℓ_P` shifting `Δt_echo` sharply downward).
- **Facility Cost and Timeline:** LIGO/Virgo/KAGRA O5 (`2027` to `2030`), Einstein Telescope and Cosmic Explorer (`2035+`, `$0` marginal cost on GWOSC public strains).
- **Repo Anchor:** `note/planck-length-mesh-ratio.md`, `note/chiral-walk-and-curved-horizon.md`, `note/curved-overlap-and-su3-unified-qca.md`, `test/verify/nonlinear-gravity-gr.ts`, `test/verify/curved-overlap-and-su3-unified-qca.ts`, `code/proof/Vibe/NonlinearGravityGR.lean`, `code/proof/Vibe/PlanckLengthMeshRatio.lean`, `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean`

### EXP-10: Horizon-Scale Shadow Radius and Photon-Ring Geometry in EHT and ngEHT

Radial minisuperspace and `D₄` static Poisson solvers converge at `O(h⁴)` to the exact Schwarzschild exterior with photon sphere `r_ph = 3 G M`, ISCO `r_ISCO = 6 G M`, Buchdahl ceiling `8/9`, and Kretschmann invariant `48 G² M² / r⁶`, while holonomy-regularized nonsingular interiors cap central curvature at `K(0) = 96 / l₀⁴` with `l₀ ~ a_vol1 ~ 3 ℓ_P`.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** For supermassive black holes (`M87*`, `Sgr A*`), exterior photon-ring radii and `n = 1, 2` sub-ring demagnification factors match classical Kerr-Schwarzschild to better than `O((ℓ_P / r_s)²) ~ 10⁻¹⁰⁰`, with zero `O(1%)` macroscopic horizon-scale shadow deviation.
- **Falsification Criterion:** Confirmed `> 5σ` measurement by ngEHT or space-VLBI (BHEX) of a macroscopic (`> 1%`) vacuum deviation in the `n = 1` photon-ring shape from Kerr geometry (unrelated to accretion-disk plasma systematics) falsifies Planck-scale `a_vol1 ~ 3 ℓ_P` horizon confinement and favors macroscopic horizonless compact objects.
- **Competitor Theories Distinguished:** Macroscopic gravastars, boson stars, large-scale non-local fuzzballs (`l₀ ~ r_s`), and Planck-scale discrete regular interiors (`l₀ ~ 3 ℓ_P`).
- **Facility Cost and Timeline:** Event Horizon Telescope (`2026+`), ngEHT (`2028` to `2032`), and Black Hole Explorer space-VLBI (`2030s`, `$0` marginal analysis cost).
- **Repo Anchor:** `test/verify/nonlinear-gravity-gr.ts`, `test/verify/eprl-qg-unitary-collapse.ts`, `code/proof/Vibe/NonlinearGravityGR.lean`, `code/proof/Vibe/NonlinearReggeEvaporation.lean`

### EXP-11: Short-Range Inverse-Square Gravity and Warped-Throat Fifth-Force Absence

In the discrete `{3,4,3,4}` Goldberger-Wise hierarchy sector (`k_* = 20` shells, per-shell warp `λ = 3 + 2√2`), the radion mass sits at `0.169` to `1.43 TeV` (`λ_Compton ~ 10⁻¹⁸` to `10⁻¹⁹ m`) and the first KK graviton sits at `4.56 TeV`, rather than millimeter-scale ADD extra dimensions.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Newtonian gravity obeys exact `1 / r²` scaling down to micrometer and sub-micrometer separations with Yukawa strength `|α_5th| < 10⁻⁴` for all ranges `λ_range ≥ 1 μm`, because warped `{3,4,3,4}` stabilization gaps the radion and KK gravitons strictly above `100 GeV`.
- **Falsification Criterion:** Discovery of a sub-millimeter Yukawa fifth-force deviation (`λ_range ~ 1` to `100 μm`) in Eöt-Wash torsion balances or optically levitated microspheres falsifies the `k_* = 20` TeV-gapped Goldberger-Wise spectrum and favors large flat extra dimensions (ADD) or light moduli.
- **Competitor Theories Distinguished:** ADD large extra dimensions (`R ~ 10` to `50 μm`), chameleon / symmetron light-modulus models, and warped `{3,4,3,4}` Goldberger-Wise (`m_rad ≥ 169 GeV`).
- **Facility Cost and Timeline:** Eöt-Wash (University of Washington), HUST torsion balance, and levitated-microsphere Casimir/gravity labs (`$0` marginal tracking, `2026` to `2030`).
- **Repo Anchor:** `test/verify/hyperbolic-hierarchy-d4-matching.ts`, `code/compute/physics/hyperbolic-hierarchy-d4-matching-rust/results-full.json`, `code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean`

---

## Particle Physics and Rare Decays

### EXP-12: `Spin(10)` Pati-Salam Proton Decay `p → e⁺ π⁰` and Monopole Absence

Exact 2-loop Machacek-Vaughn RGE integration (`test/verify/physics-walls-and-identifiability.ts` and `test/verify/hyperbolic-hierarchy-d4-matching.ts`) proves single-scale non-SUSY Standard Model unification misses by `Δα⁻¹ = 8.13`, whereas minimal split `Spin(10) →` Pati-Salam (`M_PS = 1.434 × 10¹¹ GeV`, `M_GUT = 7.946 × 10¹⁵ GeV`) unifies to `< 10⁻¹³` and sits only `1.56×` below the independent Dvali coarse-graining threshold `M_heavy = 1.237 × 10¹⁶ GeV`. Threshold splittings map directly into two proton-decay windows while hyperbolic 3D volume dilution `D(k) = λ^{3k}` clears Parker and MACRO monopole bounds at `k_Parker = k_MACRO = 9` shells.

- **Tier:** `P2` (exact magnetic-monopole absence on the bare lattice `div B = 0` is `P1`, while the `Spin(10)` proton lifetime window is `P2`)
- **Exact Quantitative Prediction:** (a) Zero free magnetic monopoles in MoEDAL, IceCube, or underground flux searches. (b) Minimal `SU(5)` (`τ_p ~ 10³⁰ yr`) is already ruled out. The threshold-matched `Spin(10) →` Pati-Salam branch predicts `τ_p(p → e⁺ π⁰) ≈ 9.31 × 10³⁴ yr` (testable inside Hyper-Kamiokande's 10-year `7.8 × 10³⁴ yr` to 20-year `1.3 × 10³⁵ yr` discovery reach), while the heavy color-octet `(8,1,0)_W` threshold branch predicts `M_X = 3.83 × 10¹⁶ GeV` and `τ_p = 8.23 × 10³⁷ yr` (above Hyper-K reach).
- **Falsification Criterion:** Detection of a single free magnetic monopole falsifies exact lattice `div B = 0`. Detection of `p → K⁺ ν̄` dominating over `p → e⁺ π⁰` favors supersymmetric `SU(5)` / `SO(10)` over non-SUSY `Spin(10) →` Pati-Salam. A `90%` Hyper-K exclusion past `τ_p > 1.3 × 10³⁵ yr` eliminates the low-threshold `9.31 × 10³⁴ yr` branch and forces heavy threshold splittings (`M_X > 1.5 × 10¹⁶ GeV`).
- **Competitor Theories Distinguished:** Minimal `SU(5)` (excluded), SUSY `SO(10)` (`p → K⁺ ν̄` dominant), and non-GUT Standard Model (`τ_p = ∞`).
- **Facility Cost and Timeline:** Hyper-Kamiokande (`2027` to `2040`), DUNE (`2029+`), JUNO (`2026+`), and MoEDAL-MAPP (`2026+`, `$0` marginal cost).
- **Repo Anchor:** `note/physics-walls-and-identifiability.md`, `test/verify/physics-walls-and-identifiability.ts`, `test/verify/hyperbolic-hierarchy-d4-matching.ts`, `code/proof/Vibe/Gauge.lean`, `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`

### EXP-13: Warped Radion and KK Graviton Spectrum at HL-LHC and FCC-hh

Solving the exact discrete `{3,4,3,4}` Goldberger-Wise BVP via Thomas tridiagonal elimination (`residual 1.74 × 10⁻¹⁶`) stabilizes the warped throat at `k_* = 20` shells (`λ⁻²⁰ = 4.89 × 10⁻¹⁶`). Sturm-Liouville Richardson refinement fixes the Bessel `J₁` zeros (`3.8317`, `7.0156`, `10.1735`), predicting the exact KK-graviton mass spectrum and radion window alongside `SO(5)/SO(4)` MCHM4/MCHM5 di-Higgs `λ_HHH` and vector-coupling `κ_V` deviations and `2 TeV` scalar-portal vacuum stabilization (`Δλ = 0.01082` preventing electroweak instability at `Λ_I = 8.69 × 10⁹` to `1.10 × 10¹⁰ GeV`).

- **Tier:** `P2`
- **Exact Quantitative Prediction:** For `k_* = 20` with `k_AdS / M̄_Pl = 1.0`, the first three spin-2 KK gravitons sit at `m₁^{KK} = 4.56 TeV`, `m₂^{KK} = 8.35 TeV`, and `m₃^{KK} = 12.10 TeV` (fixed mass ratios `1 : 1.831 : 2.655`). The scalar radion spans `m_rad = 0.169 TeV` (`ε = 0.05`) to `0.245 TeV` (`ε = 0.08`) at `k = 20`, rising to `1.43 TeV` at `k = 19`. Composite `SO(5)/SO(4)` misalignment `ξ = v² / f²` shifts `κ_V = √(1 − ξ)` and `λ_HHH / λ_SM` proportionally to `ξ` with Barbieri-Giudice floor `Δ_BG ≥ 1 / (2 ξ)`.
- **Falsification Criterion:** Discovery of a spin-2 resonance whose second radial excitation violates the `1 : 1.831` Bessel `J₁` mass ratio falsifies `{3,4,3,4}` warped Sturm-Liouville geometry. Exclusion of scalar radion mixing below `0.169` to `0.5 TeV` (`gg → φ → WW / ZZ / hh`) rules out the canonical `k = 20`, `ε = 0.05` benchmark (`passes_rad_1_tev = false`), forcing `k = 19` (`1.43 TeV`) or larger backreaction.
- **Competitor Theories Distinguished:** Elementary pure Standard Model (`κ_V = 1`, `λ_HHH = λ_SM`, metastable vacuum at `10¹⁰ GeV`), supersymmetric two-Higgs-doublet models (charged `H±` and superpartners), and flat UED towers (`m_n = n / R` integer spacing rather than Bessel `J₁` zeros).
- **Facility Cost and Timeline:** HL-LHC (`3 ab⁻¹`, `2029` to `2041`) and FCC-hh (`100 TeV`, `2040s+`, `$0` marginal cost on ATLAS/CMS public limits).
- **Repo Anchor:** `test/verify/hyperbolic-hierarchy-d4-matching.ts`, `code/compute/physics/hyperbolic-hierarchy-d4-matching-rust/results-full.json`, `test/verify/chiral-smg-higgs-strong-cp.ts`, `code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean`

### EXP-14: Neutron Electric Dipole Moment Separating `ℤ₁₈` Axion from Nelson-Barr Radiative Floors

Two distinct strong-CP branches exist in the repository: (a) the discrete `ℤ₁₈`-protected QCD axion (arising from `ℤ[ζ₉]` ninth-root phases), which suppresses Planck-scale quality-problem shifts to `log₁₀(Δθ) = −64.73` (`|d_n| < 10⁻⁸⁰ e·cm` far below SM CKM background `~ 10⁻³² e·cm`), and (b) `4 × 4` block-triangular Nelson-Barr spontaneous CP breaking (`θ̄_tree = 0` exact), where 16-decade 1-loop, 2-loop, and 3-loop Dine-Draper / Valenti-Vecchi RGE evolution leaves `29/49` parameter points surviving current `|d_n| < 1.8 × 10⁻²⁶ e·cm` (`|θ̄| < 10⁻¹⁰`) down to the Ellis-Gaillard `10⁻¹⁹` floor (`g_NB_max = 3.00 × 10⁻²`, `λ_portal < 7.61 × 10⁻⁹`).

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Under the `ℤ₁₈` axion branch, `|d_n| < 10⁻³¹ e·cm` (null at every foreseeable nEDM experiment). Under the Nelson-Barr branch near the upper portal boundary `λ_portal ~ 10⁻⁹` to `10⁻⁸`, `n2EDM` and `SNS-nEDM` probing `|d_n| ~ 10⁻²⁷` to `10⁻²⁸ e·cm` (`|θ̄| ~ 10⁻¹¹` to `10⁻¹²`) either detect a nonzero radiative `d_n` or rule out the unsequestered Nelson-Barr window.
- **Falsification Criterion:** A confirmed detection of `|d_n| > 10⁻²⁸ e·cm` rules out the pure `ℤ₁₈` QCD axion (`|Δθ| < 10⁻⁶⁴`) and requires either radiative Nelson-Barr leakage or new BSM CP-violating dipole operators. Conversely, a null down to `10⁻²⁸ e·cm` cuts deeply into Nelson-Barr parameter space without touching `ℤ₁₈` axion protection.
- **Competitor Theories Distinguished:** `ℤ₁₈` QCD axion (`d_n ≈ 0`), `ℤ₅`-protected axion (already falsified at `log₁₀(Δθ) = +40.4`), radiative Nelson-Barr (`10⁻²⁸` to `10⁻²⁶ e·cm`), and generic SUSY CP phases (`10⁻²⁶` to `10⁻²⁷ e·cm`).
- **Facility Cost and Timeline:** `n2EDM` at PSI (`10⁻²⁷ e·cm`, `2026` to `2029`), LANL-nEDM, and `SNS-nEDM` at Oak Ridge (`~ 3 × 10⁻²⁸ e·cm`, `2028` to `2033`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/modular-flavor-seesaw-strongcp.ts`, `test/verify/chiral-smg-higgs-strong-cp.ts`, `code/proof/Vibe/FlavorAndHiggsClosure.lean`, `code/proof/Vibe/ModularFlavorHiggs.lean`

### EXP-15: Precision CKM Unitarity Triangle and Rare Meson FCNC Bounds

The `4 × 4` Nelson-Barr quark sector reproduces all 6 running quark masses and all 4 CKM observables (`|V_us| = 0.2250`, `|V_cb| = 0.0411`, `|V_ub| = 0.00369`, `J = 3.080 × 10⁻⁵`) with heavy vector-like quark decoupling `O(1 / M_V²)`, while Gatto-Sartori-Tonin (GST) orthogonal diagonalization yields `|V_us| = 0.2242` (`1.19σ` from PDG) and geodesic step `3 − 2√2 = 0.17157`.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** First-row CKM unitarity (`|V_ud|² + |V_us|² + |V_ub|² = 1`) holds to `< 10⁻⁴` for heavy vector-like quark scale `M_V > 5 TeV`, and tree-level flavor-changing neutral currents (`B_s → μ⁺ μ⁻`, `K⁺ → π⁺ ν ν̄`, `ΔM_K`) match Standard Model predictions within `O(v² / M_V²) < 1%`.
- **Falsification Criterion:** A confirmed `> 5σ` persistent violation of first-row CKM unitarity (`Δ_CKM > 2 × 10⁻³`) paired with zero vector-like quark signals below `2 TeV` at HL-LHC falsifies the heavy-decoupled `4 × 4` Nelson-Barr texture.
- **Competitor Theories Distinguished:** Minimal Standard Model (`Δ_CKM = 0`), light TeV-scale vector-like quarks (`M_V ~ 1.5 TeV`), and low-scale leptoquark flavor models.
- **Facility Cost and Timeline:** Belle II (`50 ab⁻¹`, `2026` to `2032`), LHCb Upgrade I/II (`2026` to `2035`), and NA62 / KOTO (`$0` marginal cost).
- **Repo Anchor:** `test/verify/modular-flavor-seesaw-strongcp.ts`, `test/verify/yukawa-hierarchy.ts`, `code/proof/Vibe/InducedCouplingAndDiscreteFlavor3434.lean`, `code/proof/Vibe/FlavorAndHiggsClosure.lean`

---

## Neutrinos and Dark Matter

### EXP-16: Modular `A₄`/`S₄` Type-I Seesaw Ordering and Double-Beta Decay

Weight-4 `SL(2, ℤ)`-invariant modular `Γ₃ = A₄` and `S₄` Type-I seesaw benchmarks anchored at stabilized CFIQL scalar-potential minima and integrated via coupled Weinberg-operator RK4 RGE from `M_R` to `M_Z` (`3.32 × 10⁻¹⁵` TS/Rust cross-check) produce sharp, mutually exclusive predictions across mass ordering, mixing angle `θ₁₂`, and neutrinoless double-beta decay `|m_ββ|`.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Trimaximal `TM1` modular `A₄` predicts `sin² θ₁₂ = 0.31832 < 1/3` (`0.94σ` from NuFIT 6.0). Under Inverted Ordering (IO), the global `0νββ` floor is `|m_ββ| ≥ 18.17 meV` (stabilized CFIQL benchmark `|m_ββ| = 41.00 meV`, `∑ m_ν = 102.4 meV`, Lean exact bound `98 < ∑ m_ν < 99 meV` at zero lightest mass). Under Normal Ordering (NO), the stabilized benchmark gives `∑ m_ν = 63.8 meV` and `|m_ββ| = 2.66 meV` (funnel floor `0.021 meV`). A Dirac neutrino alternative forces `|m_ββ| = 0` identically.
- **Falsification Criterion:** (a) If JUNO confirms Inverted Ordering (`> 3σ`) AND LEGEND-1000 / nEXO exclude `|m_ββ| > 15 meV` at `90% CL`, the entire Majorana `A₄`/`S₄` Type-I seesaw sector is decisively falsified (forcing Dirac neutrinos). (b) Measurement of `sin² θ₁₂ > 0.333` at `> 5σ` by JUNO kills the `TM1` modular `A₄` branch. (c) Cosmological bounds pushing `∑ m_ν < 58 meV` (`95% CL`, DESI + CMB-S4) rule out both IO (`102.4 meV`) and the stabilized NO (`63.8 meV`) benchmark.
- **Competitor Theories Distinguished:** Dirac neutrinos (`|m_ββ| = 0`), anarchy / unstructured seesaw models (no `TM1` `sin² θ₁₂ < 1/3` correlation), and `A₄` IO vs NO branches.
- **Facility Cost and Timeline:** JUNO (`2026` to `2031`, sub-percent `sin² θ₁₂` and mass ordering), DUNE (`2029+`, `δ_CP`), LEGEND-1000 and nEXO (`2030` to `2036`, `|m_ββ|` down to `9` to `15 meV`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/modular-flavor-seesaw-strongcp.ts`, `test/verify/baryogenesis-neutrino-smg.ts`, `code/proof/Vibe/ModularFlavorHiggs.lean`

### EXP-17: `ℤ₁₈`-Protected QCD Axion Haloscope Search at `5.7 μeV`

The `ℤ₁₈` discrete symmetry protecting the QCD axion from Planck-suppressed quality-problem operators (`log₁₀(Δθ) = −64.73` at `f_a = 10¹¹ GeV`) pairs with misalignment relic density matching `Ω_c h² = 0.1200` at the benchmark mass `m_a ≈ 5.7 μeV` (`ν = m_a c² / h ≈ 1.38 GHz`).

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Cold dark matter axion resonance at `m_a ≈ 5.7 μeV` (`1.38 GHz`, KSVZ/DFSZ photon coupling band `|g_{aγγ}| ≈ 0.8` to `2.2 × 10⁻¹⁵ GeV⁻¹`) accounting for `Ω_c h² = 0.1200` with zero nuclear-recoil WIMP signal.
- **Falsification Criterion:** Complete DFSZ-sensitivity cavity exclusion across `m_a ∈ [3, 15] μeV` by ADMX Run 2 / G2 and CAPP rules out the `5.7 μeV` misalignment benchmark (pushing the `ℤ₁₈` axion either to post-inflationary higher masses `40` to `150 μeV` tested by MADMAX or sub-`μeV` masses tested by DMRadio).
- **Competitor Theories Distinguished:** Unprotected `ℤ₅` axions (excluded by nEDM), fuzzy ultralight dark matter (`10⁻²² eV`), and heavy WIMP-only dark sectors.
- **Facility Cost and Timeline:** ADMX (`2026` to `2029`, already scanning `1` to `2 GHz`), MADMAX (`2028` to `2033`), and DMRadio (`2027` to `2032`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/dark-sector-joint-cosmology.ts`, `test/verify/modular-flavor-seesaw-strongcp.ts`, `code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean`

### EXP-18: `1150 GeV` Kaluza-Klein WIMP Direct and Indirect Detection at XLZD and CTAO

Across the three-benchmark dark-sector suite audited verbatim against HEPData LZ 2024 (`ins2841863 v2`) and Fermi-LAT dwarf spheroidals, the `1150 GeV` KK-parity WIMP reproduces `Ω_c h² = 0.1200` while sitting just below current thresholds at `0.246×` of the LZ 2024 spin-independent xenon limit and `0.085×` of the Fermi-LAT annihilation bound.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Spin-independent WIMP-nucleon scattering cross section at `m_χ = 1150 GeV` equal to `24.6%` of the LZ 2024 upper bound (directly inside XLZD / DARWIN's `~ 10×` sensitivity gain above the neutrino fog), paired with gamma-ray annihilation flux at `8.5%` of current Fermi-LAT dwarf limits testable by CTAO.
- **Falsification Criterion:** A null result from XLZD / DARWIN pushing the `1150 GeV` spin-independent limit below `0.15×` of LZ 2024 completely excludes this KK WIMP benchmark.
- **Competitor Theories Distinguished:** Pure-Dirac dark twin (already excluded `8,454×` by LZ 2024), `ℤ₁₈` axion (`σ_SI = 0`), and light sub-GeV SIMP/inelastic dark matter.
- **Facility Cost and Timeline:** LZ full exposure (`2026` to `2028`), XENONnT (`2026` to `2028`), XLZD / DARWIN (`2030` to `2036`), and CTAO (`2027` to `2035`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/dark-sector-joint-cosmology.ts`, `test/verify/inflation-dm-cosmo.ts`, `code/proof/Vibe/PlebanskiDarkFlux.lean`, `code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean`

### EXP-19: `120 MeV` `ℤ₃` SIMP Dark Matter at LDMX and Belle II

A `ℤ₃`-stabilized Strongly Interacting Massive Particle (`3 → 2` cannibalization) at `m_SIMP = 120 MeV` obeys exact Hochberg `m^{1.5}` relic scaling to match `Ω_c h² = 0.1200` while clearing Bullet Cluster self-interaction bounds and injecting a calculable neutrinophilic radiation shift `ΔN_eff = 3 (exp((4/3) ln(1 + g / 5.25)) − 1)`.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Sub-GeV missing-momentum dark-photon / mediator signal near `m_DM ≈ 120 MeV` (`m_{A'} ~ 300` to `500 MeV`) at LDMX and Belle II, plus observable `σ_self / m ≈ 0.1` to `0.5 cm²/g` dwarf-galaxy density cored profiles and a small positive `ΔN_eff` accessible to CMB-S4 (`σ(N_eff) ≈ 0.03`).
- **Falsification Criterion:** Exclusion of kinetically mixed dark-photon thermal targets across `m_SIMP ∈ [50, 300] MeV` by LDMX Phase 2 and Belle II, combined with CMB-S4 bounding `ΔN_eff < 0.06` and strong-lensing constraints forcing `σ_self / m < 0.05 cm²/g`, falsifies the `120 MeV` `ℤ₃` SIMP benchmark.
- **Competitor Theories Distinguished:** Collisionless CDM / WIMPs (`σ_self / m ≈ 0`), QCD axions (`ΔN_eff = 0`), and `ℤ₂` WIMP freeze-out (`2 → 2`).
- **Facility Cost and Timeline:** Belle II (`2026` to `2032`), LDMX at SLAC (`2027` to `2032`), and CMB-S4 (`2030s`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/dark-sector-joint-cosmology.ts`, `code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean`

### EXP-20: Inelastic `U(1)_{B-L}` `Z'` Displaced Vertices at HL-LHC and MATHUSLA

Splitting the pure-Dirac dark twin by `δm = 250 keV` eliminates the `8,454×` LZ 2024 nuclear-recoil exclusion identically (zero kinematic Maxwell-Boltzmann Xe-131 recoil at `Ω_c h² = 0.1200`), while preserving a LEP-II-safe mediator (`M_{Z'} = 480 GeV`, `g_f = 0.020`, `M / g ≥ 8.45 TeV`, `Γ / M < 0.031`) that produces macroscopic long-lived displaced vertices (`χ₂ → χ₁ f f̄`) at colliders.

- **Tier:** `P2`
- **Exact Quantitative Prediction:** Exact zero elastic nuclear recoil in LZ / XENONnT / XLZD at `δm = 250 keV`, paired with `Z'`-mediated displaced decays of `χ₂` with exact 3-body decay length `c τ_tot = 22.3 m` at `δm = 1 GeV` and `c τ_tot = 0.58 m` at `δm = 2 GeV` (verified to `6.59 × 10⁻⁶` relative error including hadronic channels).
- **Falsification Criterion:** HL-LHC di-lepton resonance plus displaced-vertex exclusions (ATLAS/CMS + FASER2 / MATHUSLA) ruling out `M_{Z'} = 480 GeV`, `g_f = 0.020` across `c τ ∈ [0.1, 50] m` eliminate the inelastic `U(1)_{B-L}` dark-twin benchmark.
- **Competitor Theories Distinguished:** Elastic Dirac WIMPs (already excluded `8,454×`), prompt-decay collider dark matter (`c τ < 1 mm`), and non-gauge axion dark matter.
- **Facility Cost and Timeline:** LHC Run 3 and HL-LHC (`2026` to `2035`), FASER2 and MATHUSLA / CODEX-b (`2029+`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/dark-sector-joint-cosmology.ts`, `code/proof/Vibe/PlebanskiDarkFlux.lean`

---

## Quantum Foundations and Macroscopic Interferometry

### EXP-21: Strict Unitarity (`λ_CSL = 0`) vs GRW/CSL/Diósi-Penrose Collapse in Nanoparticle Interferometry

Vibe Theory evolves globally by an exact unitary bijection over `ℤ[ζ₉][1/6]` (`U† U = I` with `λ_CSL = 0` identically), predicting zero spontaneous wavefunction localization at every mass scale. Exact 1D spatial-decoherence quadrature in `test/verify/collapse-bounds-3d-sphaleron.ts` computes the sharp interferometric visibility split between strict unitarity and GRW/CSL/Diósi-Penrose collapse for `10⁸` to `10¹⁰ amu` levitated silica nanospheres.

- **Tier:** `P1`
- **Exact Quantitative Prediction:** In a space-based (`MAQRO`) or cryogenic free-fall `10⁸ amu` nanosphere Talbot-Lau interferometer after subtracting residual-gas collisions and blackbody photon scattering, interference fringe visibility stays at the strictly unitary value `V_unitary = 1.000` (normalized against environmental decoherence), contrasted against GRW (`λ_GRW = 10⁻¹⁶ s⁻¹`, `r_C = 10⁻⁷ m`) which collapses visibility to `V_GRW = 0.01270` (`78.7×` suppression) and Diósi-Penrose (`Γ_DP = E_G / ℏ`) which destroys fringes completely for `R₀ ≤ 10⁻⁷ m`.
- **Falsification Criterion:** Confirmed reproducible loss of interferometric fringe visibility scaling with squared nucleon number `N²` (or gravitational self-energy `E_G / ℏ`) after full pressure-sweep residual-gas and thermal-photon subtraction directly falsifies exact universal unitarity (`λ_CSL = 0`).
- **Competitor Theories Distinguished:** GRW (`λ = 10⁻¹⁶ s⁻¹`), Adler CSL (`λ ~ 10⁻⁸ s⁻¹`, already excluded by X-ray/cantilever bounds), Diósi-Penrose gravitational collapse, and exact unitary QCA (`λ = 0`).
- **Facility Cost and Timeline:** Ground levitated-nanosphere interferometers (Vienna, UCL, ETH, `$1M` to `$5M`, `2026` to `2031`) and MAQRO / space interferometry (`2030s`, `$0` marginal theory cost).
- **Repo Anchor:** `test/verify/collapse-bounds-3d-sphaleron.ts`, `test/verify/measurement-collapse-sphaleron.ts`, `code/proof/Vibe/Rule.lean`, `code/proof/Vibe/BornMeasureUniqueness3434.lean`

### EXP-22: Underground X-Ray Spontaneous Radiation and Macroscopic Force-Noise Floors

Objective collapse models inject tiny stochastic momentum kicks that heat mechanical oscillators and cause bound atomic electrons to emit spontaneous X-rays. Exact Donadi / Majorana Germanium normalization (`R₀ = 2.54 Å` erratum calibration) places GRW 1986 at `0.0202×` of the Majorana Demonstrator bound, while Vinante 2020 multilayer cantilevers constrain `λ_max(10⁻⁷ m) = 1.93 × 10⁻¹¹ s⁻¹` and LISA Pathfinder dominates all correlation lengths `r_C ≥ 10⁻⁵ m`. Exact unitary evolution predicts zero spontaneous heating or X-ray excess at every `r_C`.

- **Tier:** `P1`
- **Exact Quantitative Prediction:** Zero non-environmental spontaneous X-ray photon excess in next-generation underground Germanium arrays (LEGEND-200 / LEGEND-1000) and zero unexplained anomalous force-noise heating in cryogenic cantilevers and Einstein Telescope / LISA test masses (`λ_CSL = 0`, `Γ_DP = 0`).
- **Falsification Criterion:** Confirmed `> 5σ` discovery of an irreducible, shielding-independent spontaneous X-ray radiation rate scaling with nuclear charge or a non-thermal Brownian force-noise floor proportional to mass density falsifies strict unitary evolution (`U† U = I`).
- **Competitor Theories Distinguished:** CSL / GRW (`λ > 0`), Diósi-Penrose small-`R₀` collapse (`R₀ < 10⁻¹⁰ m` already excluded by Gran Sasso / Majorana), and exact unitary QCA (`λ = 0`).
- **Facility Cost and Timeline:** LEGEND-200 (`2026` to `2028`), VIP-3 at Gran Sasso (`2026` to `2029`), cryogenic cantilever upgrades (`2026` to `2030`, `$0` marginal cost).
- **Repo Anchor:** `test/verify/collapse-bounds-3d-sphaleron.ts`, `code/proof/Vibe/BornAndZeno.lean`, `code/proof/Vibe/Rule.lean`

### EXP-23: Bell-Eberhard Dynamical-Link Confinement vs Free-Dispersion Threshold Test

Bare unconfined `U` scatters excitations across 24 ports (`η = 1/16`, `S < 2`), failing Bell violation, whereas dynamical-link or waveguide confinement raises collection efficiency past the Eberhard (`η > 2/3`) and Garg-Mermin (`2(√2 − 1)`) thresholds to recover unconditioned CHSH violation `S = 2.8284` across 12 hops with exact no-signaling (`0.0` partial-trace drift).

- **Tier:** `P3`
- **Exact Quantitative Prediction:** In a controllable integrated photonic waveguide array or neutral-atom optical lattice executing a discrete-time entangled quantum walk, tuning lateral inter-mode coupling continuously from unconfined 2D/3D dispersion (`η < 0.25`, `S < 2.0`) into waveguide-confined or gauge-string-confined transport (`η > 0.83`) crosses `S = 2.0` precisely at the Eberhard efficiency threshold `η = 2/3` (for optimal non-maximally entangled states) and reaches `S ≥ 2.75` while maintaining zero spacelike signaling across every setting rotation.
- **Falsification Criterion:** Violation of the Eberhard detection-efficiency boundary or detection of signaling between spacelike-separated walk branches kills the local microcausal QCA transport model.
- **Competitor Theories Distinguished:** Unconfined discrete walks (`η = 1/16`, `S < 2`), postselected-only Bell demonstrations (detection loophole open), and dynamically confined microcausal QCA (`S → 2√2`).
- **Facility Cost and Timeline:** Integrated silicon-nitride or femtosecond-laser photonic quantum-walk chips (`$10k` to `$40k` university optics collaboration, `6` to `12` months).
- **Repo Anchor:** `test/verify/born-waveguide-hardware.ts`, `test/verify/toric4d-memory-dynbell.ts`, `code/proof/Vibe/BellVacuumAtomic.lean`, `code/proof/Vibe/Toric4DMemoryAndDynamicalLinkBell.lean`

### EXP-24: Multi-Particle Bosonic Bunching and Gleason `q = 2` Fine-Graining Test

`Vibe.BornMeasureUniqueness3434` proves that adjoining the cyclotomic gate `M₃` or `D` over `ℤ[ζ₉][1/6]` to signed permutations uniquely fixes the Born exponent `q = 2` under orthogonal subspace additivity (with exact `1/6` fine-graining defect at `q = 4`), while `Vibe.Quantum` fixes the exact `6 × 6` path-role beamsplitter and `2048`-dimensional Quantum Darwinism mutual-information plateau.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Three-path and six-path integrated-photonic interferometers implementing the exact `ℤ[ζ₉][1/6]` `3 × 3` and `6 × 6` beamsplitter matrices measure (a) exact Sorkin third-order interference parameter `|κ_Sorkin| < 10⁻⁴` (confirming `q = 2` and rejecting `q = 4` by `> 100σ`), (b) Hong-Ou-Mandel multi-photon bunching visibility matching the permanent of the `6 × 6` matrix to `< 1%`, and (c) redundant branch copying into `N_env ≥ 6` environmental modes reproducing the classical Quantum Darwinism plateau.
- **Falsification Criterion:** Any confirmed nonzero third-order Sorkin interference term `|κ_Sorkin| > 10⁻³` after accounting for detector nonlinearity and multiphoton noise falsifies the `q = 2` Born measure and linear unitary interference of `BareBeat`.
- **Competitor Theories Distinguished:** Higher-order interference models (`q ≠ 2`, generalized probabilistic theories), classical wave optics (no HOM bunching), and exact unitary `q = 2` QCA.
- **Facility Cost and Timeline:** Tabletop quantum-optics 3-port/6-port multiport interferometer (`$15k` to `$45k`, `6` to `12` months).
- **Repo Anchor:** `test/verify/born-measure-uniqueness-3434.ts`, `test/verify/cyclotomic-born-and-einselection.ts`, `code/proof/Vibe/BornMeasureUniqueness3434.lean`, `code/proof/Vibe/Quantum.lean`

---

## Quantum Computing Hardware and Hyperbolic Circuit QED

### EXP-25: Cloud QPU Execution of the `[[12, 1, 4]]₃` and `[[24, 1, 8]]₃` `W(F₄)` Erasure Codes

The repository already compiles the `[[12, 1, 4]]₃` qutrit holographic slice into an exact `23`-gate Clifford encoder and official OpenQASM 3.0 circuits (`code/hardware/qutrit-slice-12-1-4.ts`) using 2-qubit binary-encoded qutrits (`24` qubits total, with `|11⟩` serving as a hardware leakage flag) targeted at IonQ Forte-1, Quantinuum H2, and native `¹³⁷Ba⁺` qutrit traps. On the full `[[24, 1, 8]]₃` 24-cell code, `536,155` erasure subsets of weight `|E| ≤ 7` recover with exact zero logical leakage.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Executing the pre-compiled `[[12, 1, 4]]₃` OpenQASM 3.0 circuits at `p_2q ≤ 10⁻³` with `4,000` to `16,000` shots and `|11⟩` leakage postselection reproduces the exact Faulkner-Lewkowycz-Maldacena cross-cut entropy shift (`D^1.0 = +0.014823` nats, cross-cut `ZZ(0.50) < 10⁻¹⁴`, cross-cut `ZX(0.40)` Clifford `+0.761` dropping to `< 10⁻¹³` under Petz recovery) and achieves lower logical erasure failure per physical qudit than matched-distance qubit surface/Steane codes under erasure-biased noise.
- **Falsification Criterion:** Logical erasure decoding failure exceeding the theoretical `p_2q` Bayes-postselected envelope by `> 3σ` after standard readout/leakage calibration, or failure of the Petz recovery circuit to reverse `ZX(0.40)` cross-cut entropy below the unrecovered Clifford baseline, refutes the hardware viability of the `W(F₄)` erasure code on current traps.
- **Competitor Theories Distinguished:** Standard `[[7, 1, 3]]₂` Steane code, distance-3 rotated surface code (`[[17, 1, 3]]₂`), and `W(F₄)` ternary holographic codes (`[[12, 1, 4]]₃` / `[[24, 1, 8]]₃`).
- **Facility Cost and Timeline:** Cloud access to Quantinuum H2 or IonQ Forte-1 (`$2k` to `$15k` QPU credits, `1` to `3` months, circuits already generated).
- **Repo Anchor:** `code/hardware/qutrit-slice-12-1-4.ts`, `test/verify/hardware-qasm-noise-sweep.ts`, `code/proof/Vibe/HolographicCodeExt.lean`

### EXP-26: Exact `BareBeat` `T U T = U⁻¹` Loschmidt Echo on Native Qutrit Hardware

The microscopic 8-layer beat `U` is built strictly from exact `ℤ[ζ₉][1/6]` gates (`D`, `M_meet`, `M_pair(ζ₁₈)`) obeying palindromic time reversal `T U T = U⁻¹`. Executing `k` forward beats followed by `T`, `k` beats, and `T` on a 3-qutrit to 6-qutrit superconducting transmon or `¹³⁷Ba⁺` trapped-ion processor directly benchmarks reversible QCA echo fidelity against native hardware decoherence.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Ideal Loschmidt echo return probability is exactly `1.000000` for all `k` with zero coherent compilation drift (`< 10⁻¹⁴` in exact `ℤ[ζ₉][1/6]`), so measured return decay `F(k) = exp(−2 k γ_hw)` directly isolates physical gate infidelity `γ_hw` and exhibits exact `2π/9` phase interference fringes when inserting a small controlled detuning `δφ` on `M_pair(ζ₁₈)` before reversal.
- **Falsification Criterion:** Any non-monotonic coherent error floor remaining after dynamical decoupling and single-qutrit `SU(3)` calibration exposes compilation leakage outside the `ℤ[ζ₉][1/6]` gate set.
- **Competitor Theories Distinguished:** Non-palindromic Trotterized QCA steps (which accumulate `O(k² Δt³)` coherent reversal drift even at zero noise) vs exact palindromic `BareBeat` (`0` coherent drift).
- **Facility Cost and Timeline:** Cloud superconducting qutrit access (IBM / Rigetti pulse level) or university trapped-ion qutrit group (`$2k` to `$10k`, `2` to `4` months).
- **Repo Anchor:** `code/proof/Vibe/FockBeat.lean`, `code/proof/Vibe/Rule.lean`, `test/verify/dynamical-horizon-entropy-sink.ts`

### EXP-27: Hyperbolic Circuit-QED Resonator Lattice Measuring `65.1×` Causal-Echo Suppression

Exact unitary 24-port walks on `{3,4,3,4}` Coxeter balls `B₁` (`25` sites), `B₂` (`481`), and `B₃` (`8,857`) show causal boundary echo returning at `t ≥ 2 R + 1` decaying sharply as `0.0968 → 0.00756 → 0.001365`, suppressing late-time echo amplitude by `65.1×` relative to a matched flat `D₄` torus and lifting recycled-ancilla QEC dock fidelity by `26.09×` (`F_100 = 0.9630`). Hyperbolic coplanar waveguide resonator arrays (following Kollár-Fitzpatrick-Houck planar hyperbolic circuit QED) can test this non-amenable entropy-sink mechanism directly in microwave hardware.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Comparing a depth-3 hyperbolic resonator tree (`b ≥ 3` branching with randomized/Gauss boundary phase termination to suppress specular refocusing) against an equal-site flat Euclidean resonator grid, pulsed microwave excitation injected at the center vertex exhibits `> 20×` lower causal boundary return power at `t = 2 R + 1` (approaching `65.1×` at higher branching degree) and prevents Rabi-like Poincaré revival of a coupled central transmon qubit.
- **Falsification Criterion:** Observation of coherent specular boundary revivals matching flat-grid amplitude despite disordered outer-shell phase shifts falsifies the hyperbolic non-amenable entropy-sink mechanism in physical microwave networks.
- **Competitor Theories Distinguished:** Flat Euclidean `ℤ²` / `D₄` finite-box resonator baths (strong Poincaré revivals at `t = 2 R + 1`), specular uniform-phase trees (`P_center = 1.000` coherent refocusing), and boundary-dispersed hyperbolic baths.
- **Facility Cost and Timeline:** Superconducting coplanar-waveguide PCB or microwave coaxial-cable network analog (`$5k` to `$35k` for room-temperature RF coaxial/PCB prototype, `$50k+` for cryogenic cQED chip, `4` to `12` months).
- **Repo Anchor:** `test/verify/bulk3434-qec-thermal-horizon.ts`, `test/verify/dynamical-horizon-entropy-sink.ts`, `code/proof/Vibe/Bulk3434AutonomousQECAndThermalHorizon.lean`, `code/proof/Vibe/DynamicalHorizonEntropySink.lean`

### EXP-28: 4D `{3,3,4,3}` Ternary 2-Form Thermal Memory and `[[768, 111, 8]]₃` qLDPC Decoding

On the 4D `D₄` 16-cell honeycomb `{3,3,4,3}`, the 2-form topological code carries an extensive energy barrier `ΔE_4D ≥ 4 J L` (compared to constant `ΔE_2D = 4 J`), producing `31.39×` to `102.53×` lifetime growth from `L = 3` to `L = 5`/`8` (`25,426×` to `78,396×` above 2D and 3D toric controls), while the `{3,4,3,4}` congruence quotient yields the `[[768, 111, 8]]₃` high-rate ternary qLDPC code (`14.45%` encoding rate) with linear-time radial symplectic peeling.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** On reconfigurable neutral-atom arrays (capable of non-local 4D connectivity via optical-tweezer shuttling), executing small-`L` (`L = 2, 3`) 4D `D₄` 2-form check cycles paired with local autonomous cellular-automaton syndrome cooling (without global classical MWPM decoding) reduces logical error rate strictly with `L` below the thermal threshold (`β > β_c`) and outperforms equal-qubit 2D surface codes once physical error rate drops below `p ≈ 5 × 10⁻³`.
- **Falsification Criterion:** Failure of local autonomous CA settling to suppress logical error rate as `L` increases from `2` to `3` under thermal bath noise below `T_c` falsifies the claimed finite-size 4D self-correction advantage.
- **Competitor Theories Distinguished:** 2D surface/toric codes (constant barrier `4 J`, requires global decoding), 3D toric codes (string-like logical operator with constant barrier), and 4D `{3,3,4,3}` membrane-membrane 2-form codes.
- **Facility Cost and Timeline:** Neutral-atom reconfigurable QPU (QuEra Aquila / Harvard-MIT / Atom Computing, `$15k` to `$50k` experimental run or `$0` classical tensor-network emulation first, `6` to `18` months).
- **Repo Anchor:** `test/verify/toric4d-memory-dynbell.ts`, `test/verify/hyperbolic-ternary-qldpc-and-d4-isoperimetry.ts`, `test/verify/dehn-filling-systole-and-su3-margin.ts`, `code/proof/Vibe/Toric4DMemoryAndDynamicalLinkBell.lean`, `code/proof/Vibe/HyperbolicTernaryQLDPCAndD4Isoperimetry.lean`, `code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean`

---

## Optical Lattices and Condensed Matter

### EXP-29: Synthetic-Dimension `D₄` Photonic Crystal Measuring `502×` Rotational Isotropy Gain

Because the `24` roots of 4D `D₄` form a spherical 5-design, the dispersion relation `Δ₀(k) = |k|² (1 − |k|² / 12) + O(|k|⁶)` cancels all `O(a²)` rotational anisotropy identically. At `|k| = 0.2`, fractional directional dispersion anisotropy is `6.556 × 10⁻⁶` scaling as `O(a⁴)` on `D₄`, compared with `3.290 × 10⁻³` scaling as `O(a²)` on hypercubic `ℤ⁴` (a `502×` suppression). Static Green-function isotropy improves by `30.3×` at `R = 3` and `107.2×` at `R = 5`.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Implementing a 3D `D₃` (FCC) and 4D synthetic-dimension `D₄` (3D spatial + 1D frequency/orbital-angular-momentum synthetic dimension) coupled photonic-waveguide lattice, interferometric group-velocity and diffraction-cone measurements across axial `(1,0,0,0)` and face-diagonal `(1/√2, 1/√2, 0, 0)` wavevectors at `|k| a = 0.2` measure fractional speed anisotropy `< 2 × 10⁻⁵` (`O(k⁴)` slope `3.9 ± 0.2`) on `D₄` versus `~ 3.3 × 10⁻³` (`O(k²)` slope `2.0 ± 0.1`) on a matched cubic `ℤ⁴` waveguide control chip.
- **Falsification Criterion:** Measured dispersion anisotropy on the `D₄` waveguide array scaling as `O(k²)` or failing to beat the matched `ℤ⁴` control by at least `100×` at `|k| a = 0.2` (after accounting for fabrication coupling tolerances `< 0.5%`) refutes the experimental realizability of `D₄` spherical-5-design optical isotropy.
- **Competitor Theories Distinguished:** Standard cubic `ℤ³` / `ℤ⁴` optical lattices (`O(a²)` distortion) vs `D₃` / `D₄` 5-design lattices (`O(a⁴)` distortion).
- **Facility Cost and Timeline:** Femtosecond-laser direct-written fused-silica photonic waveguide chip + tunable laser interferometry (`$15k` to `$50k`, `6` to `12` months).
- **Repo Anchor:** `note/chiral-walk-and-curved-horizon.md`, `test/verify/chiral-walk-and-curved-horizon.ts`, `test/verify/hyperbolic-hierarchy-d4-matching.ts`, `code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean`

### EXP-30: Chiral `D₄` Ginsparg-Wilson and Domain-Wall Quantum Walk in Cold Atoms

`ChiralWalkAndCurvedHorizon.lean` contrasts the strictly 1-hop `2T`-spinor walk `U_{24,2T}` (which hosts `72` Brillouin-zone cones by Nielsen-Ninomiya) against the exponentially localized Ginsparg-Wilson unitary `V_GW(k; m₀)` (which gaps all `71` doublers to `V_GW = −I₄` for `0 < m₀ < 2`, leaving `1` massless Dirac cone) and the `5D` `D₄*` Kaplan-Shamir domain-wall slab (`m_res(16) = 3.608 × 10⁻⁷`, physical-to-mirror ratio `3.36 × 10⁶`).

- **Tier:** `P3`
- **Exact Quantitative Prediction:** In a cold-atom Floquet optical lattice or photonic synthetic-dimension slab implementing a domain-wall mass profile `m(s)` across `L_s = 6` to `16` synthetic sites, wavepackets launched on the physical wall exhibit a single chiral dispersion branch with backscattering residual mass decaying exponentially as `exp(−α L_s)` down to `< 10⁻⁵`, whereas removing the domain-wall Wilson mass restores multi-cone doubler scattering across the Brillouin zone.
- **Falsification Criterion:** Persistence of spurious low-energy doubler modes or power-law (rather than exponential) decay of residual chiral mixing with `L_s` refutes the lattice domain-wall separation mechanism in engineered cold-atom or photonic simulators.
- **Competitor Theories Distinguished:** Naive 1-hop staggered/chiral walks (`72` doublers), flat Wilson walks without domain-wall separation, and `D₄*` domain-wall chiral walks (`1` light cone).
- **Facility Cost and Timeline:** Ultracold-atom Raman synthetic-dimension lab or coupled ring-resonator photonic chip (`$25k` to `$50k` add-on to existing lab apparatus, `9` to `18` months).
- **Repo Anchor:** `note/chiral-walk-and-curved-horizon.md`, `test/verify/chiral-gauge-smg-4d.ts`, `code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean`, `code/proof/Vibe/ChiralGaugeSMG4D.lean`

### EXP-31: Tabletop `D₃` and `D₄` 16-Cell Acoustic and Optical Regge-Deficit Lensing Analog

In `ObserverPatchReggeEquilibrium.lean`, positive local energy density `δT_00 > 0` forces strictly positive discrete Regge deficit angles `ε_h = 2π − ∑ θ_h > 0` on 16-cell / `D₃` hinges (`ε_h / (a_vol1⁴ δT_00) ≥ 0.097286 rad` on 4D `D₄` and `0.317733 rad` on 3D `D₃`), while the `D₄` spherical 5-design suppresses arrival-time wavefront distortion to `0.137%` versus `6.322%` on `ℤ⁴` at equal site density (`k a_vol1 = 1.4`).

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Constructing a 3D-printed acoustic metamaterial truss (or graded-index optical lattice) tiled by `D₃` FCC cells with an engineered local hinge deficit angle `ε_h > 0` (removing a small wedge around central hinges) produces achromatic positive convergent ray deflection `Δθ ∝ ε_h` and measures `< 0.5%` arrival-time anisotropy across propagation angles versus `> 5%` in a matched simple-cubic `ℤ³` metamaterial truss at `k a_vol1 = 1.4`.
- **Falsification Criterion:** Observing divergent lensing at positive deficit `ε_h > 0` or failure of the `D₃` truss to beat the cubic `ℤ³` truss by `> 10×` in arrival-time wavefront isotropy refutes the discrete Regge-lensing analog.
- **Competitor Theories Distinguished:** Simple-cubic `ℤ³` acoustic/optical metamaterials (`6.3%` distortion) vs `D₃`/`D₄` simplicial Regge metamaterials (`0.14%` distortion).
- **Facility Cost and Timeline:** 3D-printed acoustic metamaterial lattice + ultrasonic transducer/microphone array (`$3k` to `$15k`, `3` to `6` months).
- **Repo Anchor:** `note/observer-patch-regge-equilibrium.md`, `test/verify/observer-patch-regge-equilibrium.ts`, `code/proof/Vibe/ObserverPatchReggeEquilibrium.lean`

### EXP-32: 4D `D₄` vs `ℤ⁴` Pure `SU(3)` Lattice QCD Glueball Isotropy and `Λ`-Ratio Benchmark

Across 6 ensembles of 4D `D₄` vs `ℤ⁴` pure `SU(3)` lattice Yang-Mills (`test/verify/d4-su3-glueball-rishon-qlm.ts`), triangular-plaquette `D₄` reproduces continuum `0⁺⁺` glueball universality while cutting rotational anisotropy by `4.51×` at fixed lattice spacing, reducing weak-coupling plaquette fluctuations by exact `11/16`, and shifting the 1-loop Celmaster-Dashen-Gross scale ratio to `Λ_{D₄}^{vol1} / Λ_{ℤ⁴} = 0.29875` (`0.34371` for `SU(2)`).

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Independent large-volume (`L = 16⁴` to `24⁴`) pure `SU(3)` GPU lattice Monte Carlo comparing `D₄` triangular-plaquette Wilson action against standard `ℤ⁴` hypercubic Wilson action at matched Sommer scale `r₀ / a_vol1` measures (a) identical continuum-extrapolated `m(0⁺⁺) r₀` and `√(8 t₀) √σ` within `< 2%`, (b) `≥ 4×` reduction in off-axis vs on-axis static-potential and glueball dispersion rotational anisotropy on `D₄`, and (c) 1-loop scale ratio `Λ_{D₄}^{vol1} / Λ_{ℤ⁴} = 0.299 ± 0.005`.
- **Falsification Criterion:** Failure of `D₄` pure `SU(3)` glueball ratios to converge to the same continuum limit as `ℤ⁴`, or rotational anisotropy failing to drop below `ℤ⁴` at fixed `a_vol1`, refutes the computational and universality claims of `D₄` lattice gauge theory.
- **Competitor Theories Distinguished:** Standard hypercubic `ℤ⁴` Wilson lattice QCD (`O(a²)` rotational breaking) vs 4D `D₄` triangular-plaquette lattice QCD (`O(a⁴)` tree-level rotational isotropy).
- **Facility Cost and Timeline:** Open-source CUDA/WebGPU lattice code on commodity GPU clusters (`$0` to `$5k` cloud GPU hours, `1` to `4` months).
- **Repo Anchor:** `note/physics-walls-and-identifiability.md`, `note/curved-overlap-and-su3-unified-qca.md`, `note/dehn-filling-systole-and-su3-margin.md`, `test/verify/d4-su3-glueball-rishon-qlm.ts`, `test/verify/d4-perturbation-coupling.ts`, `test/verify/curved-overlap-and-su3-unified-qca.ts`, `test/verify/dehn-filling-systole-and-su3-margin.ts`, `code/proof/Vibe/D4YangMillsMassGapAnd24CellGauge.lean`, `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`, `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean`, `code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean`

---

## Neuroscience and Split-Brain Consciousness Studies

### EXP-33: Prospective `N = 84` Simultaneous TMS-EEG `PCI` and Arousal-Orthogonal Valence Trial

The Stage-1 registered report (`note/registered-report-valence-pci.md`) specifies a pre-registered `N = 84` within-subject `2 × 2` affective induction crossing signed valence (`+V` vs `−V`) with autonomic arousal (`HA` vs `LA`, matched to `< 0.20 SD` on composite `SCR + HRV + pupil`) during neuronavigated 64-channel TMS-EEG. Nuisance-projected Jacobian conditioning proves full rank `2/2`, `σ_min = 14.05`, `κ_F = 1.3532`, and `100.0%` orthogonality against `C`-even arousal, baseline alpha, EMG, and drift (`95%` power at `d = 0.50`, strict two-sided `α = 0.005`).

- **Tier:** `P4`
- **Exact Quantitative Prediction:** (a) **H1:** Mean `PCI > 0.31` in all four cells (`0.44` to `0.67`). (b) **H2:** Balanced valence reversal shifts `PCI` by less than `|ΔPCI| < 0.03` (`|r(PCI, V)| < 0.15`, TOST `α = 0.005`). (c) **H3:** Paired `C`-odd signed valence contrast `Δ_V` differs from zero (`p < 0.005`, `|d| ≥ 0.50`) and stays invariant across `HA` vs `LA` (`|Δ_V(HA) − Δ_V(LA)| < 0.25 SD`) after regressing out `SCR`, `HRV`, and pupil diameter. (d) **H4:** Out-of-fold `|det J_autonomic| > 0`, `det(J_{3×2}^T J_{3×2}) > 0`, and `PCI`-residualized `Δ_V_⊥_PCI ≠ 0` (`p < 0.005`).
- **Falsification Criterion:** Any one of four locked triggers retires the operational `Axiom E` neural mapping verbatim: null `Δ_V` (`p ≥ 0.005`) despite subjective SAM separation `> 3.0` points, collapse of `Δ_V` after autonomic arousal regression, rank-1 collapse of `J_autonomic` or `J_{3×2}` (`H4` failure), or systematic `|ΔPCI| ≥ 0.03` coupling to balanced valence (`H2` failure).
- **Competitor Theories Distinguished:** One-dimensional arousal models (Russell circumplex collapse), pure-integration consciousness models (`PCI`-only / IIT without an orthogonal valence axis), and Vibe Theory's 3-axis `(E, V, I)` separation.
- **Facility Cost and Timeline:** Academic TMS-EEG lab (IRB + `84` healthy adults, `$40k` to `$120k`, `12` to `24` months).
- **Repo Anchor:** `note/registered-report-valence-pci.md`, `note/physics-walls-and-identifiability.md`, `test/verify/empirical-valence-protocol.ts`, `test/verify/physics-walls-and-identifiability.ts`, `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`

### EXP-34: Intracranial Stereo-EEG and Source-Localized `C`-Odd Valence Audit

Public scalp EEG audits (`ds002721` `p = 0.779`, `ds003751` `p > 0.54`) showed null frontal alpha asymmetry (`FAA`) for signed valence. Because opposing cortical dipoles cancel across skull volume conduction in scalp EEG, evaluating `C`-odd signed valence contrast directly in open-access intracranial stereo-EEG (sEEG) and source-localized (`sLORETA` / LCMV beamformer) orbitofrontal, anterior insular, and amygdala recordings tests whether the null is a scalp-measurement artifact or an absence of neural `C`-odd valence coding.

- **Tier:** `P4`
- **Exact Quantitative Prediction:** In arousal-matched positive vs negative affective trials recorded via bilateral orbitofrontal / insular / amygdala sEEG (or MRI-guided cortical source localization), a pre-specified `C`-odd antisymmetric phase/power contrast recovers signed valence at `p < 0.005` (`|d| ≥ 0.50`) while remaining invariant to `C`-even autonomic arousal (`SCR` / heart rate) and outperforming scalp-projected `F4 − F3` alpha asymmetry by `> 3×` in SNR.
- **Falsification Criterion:** Null `C`-odd valence separability (`p ≥ 0.05` across `N ≥ 25` epilepsy-monitoring sEEG patients with verified bilateral OFC/insula coverage and verified affective ratings) after controlling for arousal falsifies cortical/limbic `C`-odd dipole asymmetry as the physical readout of `Axiom E`.
- **Competitor Theories Distinguished:** Scalp-dipole cancellation hypothesis vs non-antisymmetric population-code valence models (where valence is encoded in unsigned firing-rate manifolds rather than a `C`-odd involution).
- **Facility Cost and Timeline:** Open-access clinical sEEG archives (DANDI, OpenNeuro, RAM/UPenn, `$0` to `$2k` compute, `2` to `4` months).
- **Repo Anchor:** `test/verify/crosslab-human-eeg-replication.ts`, `test/verify/empirical-valence-protocol.ts`, `note/open/complete-closure-roadmap.md`

### EXP-35: Human Callosotomy and Split-Brain Test of the Three-Regime Unity Phase Diagram

`ExperientialUnityBoundary.lean` proves unconditionally from strong subadditivity of von Neumann entropy that strict autonomy `B_int(A) > E_ext(A)` produces a unique laminar forest with zero partial overlap, and predicts three exact regimes as interhemispheric mutual information `c = I(L : R)` drops across corpus-callosum sectioning: **Unified** (`c > 2 e_H` and `(1 + α) c ≥ b_H − e_H`), **Nested** (`2 e_H < c < (b_H − e_H)/(1 + α)`), and **Split** (`c ≤ 2 e_H`, `U_unity(W) = 0`, while each hemisphere's autonomy margin jumps strictly upward by `+(1 + α) c`, `fission_unity_gain > 0`).

- **Tier:** `P4`
- **Exact Quantitative Prediction:** Computing branch-conditioned cortical mutual-information cuts (`B_int`, `E_ext`, and `c = I(L : R)`) on pre-operative, partial-callosotomy, and complete-callosotomy human EEG/fMRI datasets reproduces: (a) `U_unity(W) > 0` with suppressed single-hemisphere margins in intact waking controls (`c > 2 e_H`), (b) coexistence of whole-brain and hemisphere autonomy (`U_unity(W) > 0` and `U_unity(L), U_unity(R) > 0`) in partial callosotomy or congenital callosal agenesis (`Nested`), and (c) collapse of `U_unity(W) → 0` paired with a statistically significant increase in individual hemisphere autonomy margin `M_micro(L), M_micro(R)` after complete callosotomy (`Split`).
- **Falsification Criterion:** Finding that complete callosotomy decreases (rather than increases) individual hemisphere autonomy margins `B_int(H) − E_ext(H)`, or finding persistent overlapping non-laminar conscious subunits across partial callosotomy, falsifies the `B_int > E_ext` unity boundary definition.
- **Competitor Theories Distinguished:** Classical Markov-blanket models (which ignore cross-cut entanglement leakage), single-global-workspace models with no nested regime, and IIT exclusion-postulate maximization (which forbids nested `L, R ⊂ W` units).
- **Facility Cost and Timeline:** Open-access human callosotomy / corpus-callosum agenesis EEG/fMRI archives and epilepsy surgery cohorts (`$0` to `$2k` compute for archival audit, `2` to `5` months).
- **Repo Anchor:** `note/experiential-unity-boundary.md`, `test/verify/experiential-unity-boundary.ts`, `code/proof/Vibe/ExperientialUnityBoundary.lean`

### EXP-36: Propofol vs Ketamine vs REM/NREM Sleep `B_int / E_ext` Dissociation Matrix

Under linear attenuation or quantum depolarizing noise, capacity-normalized graded unity `U_unity = clamp((B_int − E_ext) / C_cut, 0, 1)` decays monotonically to `0` once `B_int ≤ E_ext`. Published TMS-EEG cohorts already separate unresponsive propofol (`PCI = 0.13` to `0.30`) and NREM sleep (`0.18` to `0.28`) from dream-like ketamine anesthesia (`0.35` to `0.55`, mean `0.44`) and REM sleep (`0.41` to `0.48`).

- **Tier:** `P4`
- **Exact Quantitative Prediction:** Evaluating exact graph-cut `B_int(A)` and external sensory/subcortical coupling `E_ext(A)` on simultaneous high-density EEG across Wake, REM, NREM, Propofol, and Ketamine predicts a sharp 2D dissociation: (a) Propofol and deep NREM collapse `B_int` below `E_ext` (`U_unity → 0`, `PCI < 0.31`), whereas (b) Ketamine and REM reduce external sensory coupling `E_ext` while preserving high internal cortical binding `B_int` (`U_unity > 0`, `PCI > 0.35`), explaining why vivid internal experience persists despite behavioral unresponsiveness.
- **Falsification Criterion:** Measuring `B_int ≤ E_ext` (`U_unity = 0`) systematically during confirmed dream-report ketamine or REM epochs, or measuring `U_unity` indistinguishable between propofol LOC and ketamine dreaming, falsifies the `B_int / E_ext` unity-boundary mapping across altered states.
- **Competitor Theories Distinguished:** Behavioral-responsiveness consciousness criteria (misclassifies ketamine/REM as unconscious), spectral-power-only anesthesia depth monitors (BIS), and `B_int > E_ext` laminar unity.
- **Facility Cost and Timeline:** Multi-cohort reanalysis of OpenNeuro (`ds004541`, `ds005620`, ketamine TMS-EEG datasets) plus prospective ketamine/propofol cohort (`$0` to `$5k` archival, `3` to `6` months).
- **Repo Anchor:** `note/experiential-unity-boundary.md`, `note/registered-report-valence-pci.md`, `test/verify/human-sleep-unity-valence.ts`, `test/verify/crosslab-human-eeg-replication.ts`

### EXP-37: Closed-Loop Perturbation Test of Reversible Open-Sink Agency vs Reflex Control

`FreeWillArchitectures3434.lean` proves that the adopted agency mechanism on unchanged unitary dynamics `U = P ∘ C` combines Architecture I (open-sink counterfactual internal preview, exporting entropy into the `{3,4,3,4}` bath without violating bijection) and Architecture III (pre-decoherence unitary steering), while quarantining Architecture II (iso-action branch selection). Operationally, genuine deliberative agency differs from stimulus-response reflex by pre-action internal counterfactual branching depth and entropy-export metabolic cost without violating physical causal locality.

- **Tier:** `P4`
- **Exact Quantitative Prediction:** In closed-loop human MEG/EEG + TMS perturbation tasks comparing self-paced deliberative choices against arousal-matched external-cue reflexes, (a) pre-movement cortical state trajectories exhibit strictly higher multi-attractor branching dimensionality and longer integrative binding windows (`specious present`) during deliberation than reflex (`p < 0.005`), (b) targeted sub-threshold TMS perturbation during the counterfactual preview window (`−600` to `−200 ms`) shifts choice probabilities smoothly along the internal decision manifold without inducing subjective loss of authorship unless integration `B_int` is disrupted, and (c) zero retrocausal or acausal pre-stimulus information leakage occurs (`I_acausal = 0`).
- **Falsification Criterion:** Any confirmed acausal/retrocausal pre-stimulus shift falsifies microcausal unitary dynamics `U = P ∘ C`, while complete equivalence of pre-action cortical counterfactual branching dimensionality between deliberative choice and matched reflex falsifies Architecture I open-sink counterfactual preview as a distinct neural regime.
- **Competitor Theories Distinguished:** Libertarian acausal mind-matter intervention (`U` violated), pure feed-forward stimulus-response reflex models (zero counterfactual preview), and unitary open-sink counterfactual agency (Architectures I and III).
- **Facility Cost and Timeline:** Academic closed-loop EEG/MEG + TMS decision-making study (`$25k` to `$60k`, `9` to `18` months).
- **Repo Anchor:** `test/verify/free-will-architectures-3434.ts`, `test/verify/specious-present-qualia-and-agency-gate.ts`, `code/proof/Vibe/FreeWillArchitectures3434.lean`

---

## Associative Memory and Reversible Computation

### EXP-38: `H⁴` `{3,4,3,4}` Hyperbolic Hopfield and Transformer Capacity `α_c` Benchmark

The `{3,4,3,4}` honeycomb packs `|B_R| ≥ 18^R` distinct cells within radius `R` (`|B_3| = 8,857`), supporting `O(log N)` hierarchical recall diameter, Karcher-Flow / HAMN hyperbolic associative memory, 3-layer Krotov HAM with exact `W_down = W_up^T` monotonic Lyapunov descent, and ternary `W(F₄)` hyperdimensional vector-symbolic binding. Gate `HAM-6` proves explicitly that auto-associative attractor recall requires an open entropy sink (`ΔE ≤ 0`) and cannot occur on a closed conservative bijection.

- **Tier:** `P4`
- **Exact Quantitative Prediction:** On hierarchical tree-structured knowledge graphs (`depth ≥ 6`, `N = 10⁴` to `10⁶` nodes), `{3,4,3,4}` `H⁴` Karcher-Flow associative memory and hyperbolic attention achieve (a) strictly higher memory capacity per parameter `α_c` and `> 2×` lower hierarchical distortion than matched-dimension Euclidean Hopfield and `S³` Ramsauer modern Hopfield baselines, (b) preserved top-1 recall under `1`-bit synaptic clipping and `30%` random edge deletion, and (c) exact zero basin contraction when dissipation is turned off (`closed bijection control`).
- **Falsification Criterion:** Failure of `{3,4,3,4}` `H⁴` hyperbolic associative memory to beat matched-parameter Euclidean and `S³` baselines on deep hierarchical WordNet / taxonomic retrieval benchmarks (at equal FLOPs and bit budget) refutes the practical computational advantage of `{3,4,3,4}` hyperbolic packing.
- **Competitor Theories Distinguished:** Classical Euclidean Hopfield networks (`α_c ≈ 0.138`), `S³` spherical Modern Hopfield networks (Ramsauer 2020), and `{3,4,3,4}` `H⁴` hyperbolic associative memory.
- **Facility Cost and Timeline:** Open-source PyTorch / Rust benchmark on public WordNet and WikiData hierarchies (`$0` to `$1k` GPU compute, `1` to `2` months).
- **Repo Anchor:** `note/dehn-filling-systole-and-su3-margin.md`, `test/verify/hyperbolic-associative-memory-3434.ts`, `test/verify/associative-computing-potter-3434.ts`, `test/verify/dehn-filling-systole-and-su3-margin.ts`, `code/proof/Vibe/Compute/Associative3434.lean`, `code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean`

### EXP-39: `D₄` 24-Cell and `E₈` Lattice Quantization vs Cubic `ℤ⁴` in Neural Vector Search

In 4D, the `D₄` root lattice achieves the densest possible sphere packing (`π² / 16` vs `π² / 32` for `ℤ⁴`, a `2×` packing-density gain and `0.366 dB` mean-squared-error quantizer gain with exact Voronoi cells given by regular 24-cells) and cancels `O(a²)` angular quantization distortion via its spherical 5-design property. In 8D, the companion `E₈` lattice forms a spherical 7-design (`0.65 dB` gain over `ℤ⁸`).

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Replacing per-coordinate scalar `ℤ⁴` / `ℤ⁸` product quantization in standard LLM KV-caches and billion-scale ANN vector indexes (`GIST-1M`, `Deep1B`, `BEIR` embeddings) with fast Conway-Sloane `D₄` (24-cell) and `E₈` nearest-lattice quantization reduces cosine-similarity distortion and improves Recall@10 at `2` to `4` bits per dimension with `< 5%` encode/decode latency overhead via integer parity snapping.
- **Falsification Criterion:** Measured Recall@10 and cosine-angle distortion of `D₄` 24-cell quantization failing to beat uniform scalar `ℤ⁴` quantization at matched bits-per-dimension on standard isotropically rotated embedding benchmarks refutes the geometric quantization advantage.
- **Competitor Theories Distinguished:** Standard scalar `ℤ^d` uniform quantization, unstructured k-means PQ (high codebook lookup cost), and zero-table algebraic `D₄` / `E₈` lattice quantization.
- **Facility Cost and Timeline:** Open-source Rust/CUDA vector-quantization benchmark on public embedding datasets (`$0` to `$500`, `2` to `4` weeks).
- **Repo Anchor:** `code/proof/Vibe/Uniqueness4D.lean`, `test/verify/hyperbolic-systole-and-substrates.ts`, `test/verify/observer-patch-regge-equilibrium.ts`

### EXP-40: Adiabatic Reversible CMOS and Superconducting Flux-Logic Landauer Export Scaling

The bare `{3,4,3,4}` rule and its universal `5`-symbol `Sym5` partitioned cellular automaton are strictly bit-for-bit reversible (`Vibe.Compute.CounterUniversality3434`), while `Bulk3434AutonomousQECAndThermalHorizon.lean` proves the exact Landauer entropy-export balance `ΔS_B = −ΔS_S + I(S' : B') ≥ −ΔS_S` and the finite-bath Poincaré collapse when syndrome ancillas are recycled instead of exported to an open cold sink.

- **Tier:** `P3`
- **Exact Quantitative Prediction:** Implementing a `Sym5` / reversible Toffoli-knit ALU benchmark in adiabatic charge-recovery CMOS (or reversible Quantum Flux Parametron superconducting logic) measures switching dissipation dropping strictly below `k_B T ln 2` per logical step in proportion to `1 / τ_ramp` during reversible forward-backward cycles, while any forced bit-erasure / syndrome-reset step incurs a strict minimum heat export `Q_export ≥ k_B T ΔS_S` matching the exact Stinespring Landauer inequality (`≤ 10⁻¹⁴` theoretical balance) and degrading logical fidelity once thermal bath excitation exceeds `q_crit(p)`.
- **Falsification Criterion:** Persistent irreducible energy dissipation `≥ k_B T ln 2` per strictly reversible adiabatic gate step (unrelated to parasitic leakage/clock-generator overhead) or logical cooling achieved below `Q_export = k_B T ΔS_S` in a closed finite bath would falsify the reversible-computation thermodynamic balance.
- **Competitor Theories Distinguished:** Irreversible CMOS logic (`E_diss >> k_B T ln 2` per gate), closed-box error correction claims (proved impossible by `NoContraction.lean`), and open-sink reversible logic.
- **Facility Cost and Timeline:** Adiabatic CMOS FPGA/ASIC test chip or superconducting RQFP collaboration (`$15k` to `$50k`, `6` to `12` months).
- **Repo Anchor:** `test/verify/bulk3434-qec-thermal-horizon.ts`, `test/verify/trackless-emergent-universality-3434.ts`, `code/proof/Vibe/NoContraction.lean`, `code/proof/Vibe/Compute/CounterUniversality3434.lean`

---

## Top 5 Highest-Leverage Experiments Executable Within 12 Months

Ranking all `40` experiments by **falsification power per dollar and month** isolates five immediate tests that require zero multi-billion-dollar colliders or decades-long satellites and directly probe the quantum-information, gauge-theory, consciousness, and geometric predictions of Vibe Theory.

| Rank | ID | Experiment | Tier | Cost | Timeline | Decisive Falsification Leverage |
| :---: | :---: | :--- | :---: | :---: | :---: | :--- |
| **1** | `EXP-25` | Live Cloud QPU Execution of `[[12, 1, 4]]₃` `W(F₄)` Erasure Code | `P3` | `$2k` to `$15k` | `1` to `3` mo | OpenQASM 3.0 circuits and `23`-gate Clifford encoder are already compiled (`code/hardware/qutrit-slice-12-1-4.ts`). Directly proves or refutes physical `W(F₄)` ternary holographic erasure recovery and Petz cross-cut entropy cancellation on Quantinuum H2 / IonQ Forte-1. |
| **2** | `EXP-32` | 4D `D₄` vs `ℤ⁴` Pure `SU(3)` Lattice QCD Glueball Isotropy Benchmark | `P3` | `$0` to `$5k` | `1` to `4` mo | Runs immediately on commodity GPUs. Independently verifies whether `D₄` triangular-plaquette `SU(3)` Yang-Mills delivers the claimed `4.51×` glueball rotational-anisotropy drop and `Λ_{D₄}^{vol1} / Λ_{ℤ⁴} = 0.29875` continuum scaling at fixed `a_vol1`. |
| **3** | `EXP-34` | Archival Intracranial Stereo-EEG `C`-Odd Valence Asymmetry Audit | `P4` | `$0` to `$2k` | `2` to `4` mo | Uses existing open-access clinical sEEG archives to resolve the public scalp FAA nulls (`p = 0.779`, `p > 0.54`) right now, deciding whether `Axiom E` `C`-odd valence coding exists in deep OFC/insula before committing `$40k+` to prospective `N = 84` TMS-EEG (`EXP-33`). |
| **4** | `EXP-35` | Open-Access Human Callosotomy Unity-Boundary Phase-Diagram Audit | `P4` | `$0` to `$2k` | `2` to `5` mo | Directly tests the sharp, non-trivial prediction of `ExperientialUnityBoundary.lean` (that severing interhemispheric `c = I(L : R)` lifts single-hemisphere autonomy margin `B_int(H) − E_ext(H)` strictly upward through Unified → Nested → Split) on real human callosotomy EEG/fMRI data. |
| **5** | `EXP-29` | Tabletop `D₄` vs `ℤ⁴` Synthetic-Dimension Photonic Isotropy Test | `P3` | `$15k` to `$50k` | `6` to `12` mo | First direct physical laboratory measurement of `D₄` spherical 5-design `O(a⁴)` rotational-isotropy suppression (`502×` at `|k| = 0.2` over cubic `ℤ⁴`) in an engineered photonic waveguide array. |

Alongside these five, `EXP-38` (hyperbolic `{3,4,3,4}` associative memory) and `EXP-39` (`D₄` 24-cell neural vector quantization) can be executed in `2` to `6` weeks at `< $1k` GPU cost as zero-hardware-wait computational benchmarks.

## Falsification Decision Matrix

| Empirical Outcome | Affected Tier | Exact Scientific Consequence |
| :--- | :---: | :--- |
| Confirmed `n = 1` or `n = 2` vacuum photon dispersion, vacuum birefringence, or free magnetic monopole (`EXP-06`, `EXP-07`, `EXP-12`) | `P1` | Base `{3,4,3,4}` / `D₄` `W(F₄)` palindromic lattice substrate is refuted outright. |
| Confirmed spontaneous `N²` CSL or gravitational Diósi-Penrose collapse in nanosphere interferometry or underground X-rays (`EXP-21`, `EXP-22`) | `P1` | Strict global unitarity (`U† U = I`, `λ_CSL = 0`) is refuted, forcing non-unitary collapse to replace exact unitary evolution. |
| Confirmed phantom dark energy (`w < −1`), IO neutrino ordering with `|m_ββ| < 15 meV`, or full exclusion of `5.7 μeV` axion + `1150 GeV` KK WIMP + `120 MeV` SIMP + `Z'` benchmarks (`EXP-02`, `EXP-16` to `EXP-20`) | `P2` | Named EFT extension branches are retired (matching the existing retirement of Cheeger HDE and pure-Dirac dark twins), narrowing or forcing redesign of the EFT bridge without invalidating the bare `{3,4,3,4}` math. |
| Failure of `[[12, 1, 4]]₃` QPU erasure recovery, `D₄` `SU(3)` `4.51×` isotropy gain, or `D₄` photonic `O(a⁴)` suppression (`EXP-25`, `EXP-29`, `EXP-32`) | `P3` | Engineering and analog-advantage claims are refuted or corrected in place, while underlying algebraic identities stay unchanged only if failure is traced to hardware noise floors. |
| Null `C`-odd valence in both intracranial sEEG (`EXP-34`) and arousal-orthogonal `N = 84` TMS-EEG (`EXP-33`), or failure of split-brain autonomy lift (`EXP-35`) | `P4` | The operational psychophysical readout for `Axiom E` (or the `B_int > E_ext` unity boundary) is retired verbatim while third-person physics remains untouched. |
