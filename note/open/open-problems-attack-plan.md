# Open Problems Research Attack Plan

This document maps all `19` open problems tracked in [physics-problems.json](../data/physics-problems.json) (`14` fundamental physics frontiers and `5` discrete-QCA bare-rule bridges) at the live `v2.10.0` baseline. Every entry cites only active audited Lean `4.35.0` modules (`201` active modules, `1,232` headline theorems), deterministic TypeScript and Rust verification suites, explicit negative controls, and the honest remaining boundary separating finite-volume or extension-layer closures from continuum theorems or physical laboratory measurements.

## Group A: Non-Perturbative Dynamics and Substrate Bridges

These eight problems target the deepest mathematical, non-perturbative, and microscopic-substrate barriers inside Vibe Theory's 4D `{3,4,3,4}` and `D₄` 24-cell architecture.

### 1. Continuum 4D Yang-Mills Mass Gap (`FP-03`)

- **Current verified baseline:** Unconditional 4D `D₄` site-mirror (`x₀ = 0`, `T₂ = K K† ≥ 0` for all real `β`) and root-mirror (`x₀ + x₁ = 0`, `β ≥ 0`) Osterwalder-Schrader reflection positivity with multi-point 4D `D₄` Schwinger positivity and a gapless 4D `U(1)` countermodel (`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`), exact 73-link 24-cell axial-gauge Hessian coercivity (`(1/264) ‖x‖²` Lean sparse homological floor, `λ_min = 0.046072`), multi-step `L = 2^k` Balaban small-field coercivity and large-field Peierls polymer bounds (`Vibe.D4BalabanCoercivityAndIntegratedArmGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`), zero-truncation multi-link `B₁₇`/`B₉` Dobrushin contractions retaining all 4-link, 6-link, and `≥ 8`-link remainder channels up to `SU(2)` `β_D = 0.328` and `SU(3)` `β_D^* = 0.598` (`ρ = 0.98650`, `m_D ≥ 6.797 × 10⁻³`, Row-1 `B₉` spoke crossing at `β = 0.599`, `Vibe.DehnFillingSystoleAndSU3Margin`), Munthe-Kaas RK4 Wilson-flow Jacobian and `S³` Polchinski-HJB stall analysis (`Vibe.WilsonFlowJacobianAndPolchinskiLSI`), LPS Ramanujan dense `S₅`/`S₁₃` subgroup freezing escape (`Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`), exact 4D `D₄` vs `ℤ⁴` pure `SU(2)` and `SU(3)` variational glueball universality (`4.51×` rotational-anisotropy drop on `D₄`), and explicit `OsterwalderSchraderContinuumMassGap` independence countermodels.
- **Active attack:** Push symmetric multi-link cluster blocks and sharper Witten-Laplacian spoke spectral bounds past the `SU(3)` Row-1 `B₉` spoke ceiling near `β ≈ 0.617` while tightening multi-step `L = 2^k` Balaban UV stability thresholds on 4D `D₄` triangles.
- **Negative controls:** Deconfined `L_t = 2` high-temperature phase (`|P| > 0`), massless `D₄` `U(1)` Coulomb phase (`σ = 0`), discrete `2T` crystallographic frozen phase past `β_freeze`, and Migdal-Kadanoff truncation (`ρ = 0.9568` at `0.599`, falsely certifying contraction past the true zero-truncation boundary).
- **Honest remaining wall:** Unconditional infinite-volume constructive proof of `lim_{a → 0⁺} Δ(a) / a ≥ m > 0` across the open Clay crossover windows `SU(2)` `[0.328, 18.563]` and `SU(3)` `[0.598, 49.500]`.

### 2. Unified Dynamical Non-Abelian Gauge Fields (`VR-01`)

- **Current verified baseline:** Machine-checked arbitrary-`k` `ℤ₂²¹⁶` line-parity and 11D transverse `M_pair` spin-1 no-go theorems on unmodified 0-link bare `U` (`Vibe.DynamicalQECAndGaugeClosure`, `Vibe.CanonicalUnifiedQCA`), native 4D 24-cell weight-3 triangular-plaquette `GF(3)` and `Q₈ < SU(2)` dynamical gauge QCAs (`Vibe.D4YangMillsMassGapAnd24CellGauge`), exact 4-dim `SO(5)` spinor Quantum Link Model with continuous `SU(2)` local Gauss symmetry and proved `-512 < 0` sign-problem obstruction (`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb`), LPS dense `S₅`/`S₁₃` generators and dual Peter-Weyl `6j` ED (`Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`), unified 5-layer link-bearing `U_*` uniting `2T` spinors, `Q₈`/`2T` links, and 24-cell 2-form stabilizers (`Vibe.CanonicalUnifiedQCA`), and the order-`648` color-weak product `Δ(27) × 2T` unified QCA `U_*^{3×2}` over `ℤ[ζ₉]` and `ℂ` with exact simultaneous color-weak Gauss commutation and 3-quark Levi-Civita baryon `ε_{abc}` plus meson `δ_{ab}` color-singlet invariance (`Vibe.CurvedOverlapAndSU3UnifiedQCA`).
- **Active attack:** Extend finite-plaquette `U_*^{3×2}` dynamics from single 24-cell triangles (`dim = 354,294`) to multi-plaquette 3D and 4D linked complexes measuring dynamical `Δ(27) × 2T` baryon-meson scattering and string tension.
- **Negative controls:** Broken-link un-gauged step violating local Gauss commutation, mis-ordered non-Abelian holonomy, and color-charged non-singlet controls (`|0, 0, 0⟩` error `√2`, color-octet error `√3`).
- **Honest remaining wall:** Unifying dynamical continuous `SU(3) × SU(2) × U(1)` gauge links directly into unmodified 0-link bare `U` (ruled out by the `ℤ₂²¹⁶` obstruction) and proving continuum 4D `L²(SU(3))` scaling.

### 3. Non-Perturbative 3+1D Lattice Chiral Gauge Theory (`FP-04`)

- **Current verified baseline:** Exact `Spin(10)/ℤ₆` integer anomaly cancellation (`Vibe.StandardModelCore`, `Vibe.StandardModelMathlib`), Ginsparg-Wilson algebra and 4D `D₄` Neuberger overlap lifting all `71` naive doublers (`Vibe.ChiralWalkAndCurvedHorizon`, `Vibe.ChiralGaugeSMG4D`), machine-checked 14-term `Spin(7)` Cayley 4-form Hamiltonian (`28/28` zero condensates, `Vibe.DynSMGAndQCD`, `Vibe.ChiralGaugeSMGAndNonPertLorentz`), and live deterministic non-Abelian `Q₈` (`64`-cfg) and `2T = SL(2, 3)` (`576`-cfg) gauge ensembles coupled asymmetrically (`P_L ≠ P_R`) to a 5D `D₄*` Kaplan-Shamir domain-wall slab with `Spin(7)` mirror-wall SMG (`Z_phys = 0.84001`, `Δ_mirror = 2.2200`, Golterman-Shamir Luttinger zero `|G_mir(0)| = 4.2 × 10⁻¹⁷`, `0/0` spurious mid-gap poles, `Vibe.LiveNonAbelianChiralSlabSMG`).
- **Active attack:** Scale live asymmetric `P_L ≠ P_R` 5D `D₄*` chiral slab dynamics to larger spatial volumes and continuous `SU(2)_L` gauge ensembles while auditing mirror-wall gap stability and chiral Ward identities across the coupling plane.
- **Negative controls:** Anomalous `15`-Weyl multiplet violating chiral gauge invariance, un-gapped mirror wall (`g_SMG = 0`) restoring vector-like doubling, and symmetry-breaking Higgs bilinear condensate control.
- **Honest remaining wall:** Rigorous infinite-volume continuum 3+1D chiral Standard Model lattice gauge theory coupled to continuous dynamical non-Abelian chiral gauge fields.

### 4. Astrophysical UV Lorentz Bounds and Non-Perturbative Protection (`VR-02`)

- **Current verified baseline:** Unconditional `W(F₄)` degree-2 and degree-4 invariant collapse (`rank(R₂) = rank(R₄) = 1`), complete 4-topology 2-loop `D₄*` QED with unprojected 9-term photon Ward cancellation (`Vibe.FullTwoLoopQEDAndLorentzianWickProtection`), curved `{3,4,3,4}` `Spin(4,1)` Dirac walks (`Vibe.CurvedHoneycombDiracWalk`), `O⁺(4,1; ℤ[√2])` horosphere scale tower (`λ = 3 + 2√2`, `Vibe.LoopLorentzProtectionAndHierarchy`), bare-substrate `D₄` 5-design kinematics (`Vibe.BareSubstrateKinematicsAndIsotropy`), and unquenched strong-coupling 4D `D₄` Yukawa-QED Dyson-Schwinger fixed points (`L = 6..12`, `g = 0.5..3.0`) preserving `|c_f / c_b − 1| ≤ 1.55 × 10⁻¹⁵` and `O(a⁴)` dispersion (`1,100×` below `ℤ⁴`) contrasted sharply against fixed-clock `O_h × ℤ_t` foliation splitting (`|Δc / g²| = 1.31 × 10⁻²`, `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`), clearing Fermi-LAT, LHAASO, and Crab Nebula limits by `> 41` decades.
- **Active attack:** Extend unquenched 4D `D₄` Dyson-Schwinger and Monte Carlo dispersion audits to full dynamical gauge-fermion couplings on larger lattices (`L = 16`) while enforcing full 4D `W(F₄)` covariance rather than fixed-clock `O_h × ℤ_t` splitting.
- **Negative controls:** Fixed-clock Collins `O_h × ℤ_t` foliation breaking (`1.20 × 10¹²×` Crab bound), hypercubic `ℤ⁴` `O(a²)` rotational splitting, and UV zone-boundary `O(p⁶)` `I₆` onset.
- **Honest remaining wall:** Non-perturbative continuum Lorentzian interacting QFT proof and dynamical selection of the cosmological scale epoch `k`.

### 5. Non-Perturbative 4D Quantum Gravity (`FP-01`)

- **Current verified baseline:** Ghost-free 4D `D₄` spin-2 Einstein-Hilbert uniqueness and 1-loop Ward masslessness (`Vibe.PlebanskiDarkFlux`, `Vibe.NonlinearGravityGR`), three-route dimensionless Planck-to-mesh ratio `ℓ_P / a` (`Vibe.PlanckLengthMeshRatio`), Floquet-Matsubara chordal-versus-quasienergy walk-induced gravity resolution (`Vibe.WalkInducedGravityAndHorizonEntropy`) upgraded with symmetric covariant Pauli-Villars curved-space overlap subtraction restoring `G_ind > 0` at canonical `m₀ = 1.0` (`r_symPV = 1.11618`, `N_eff = +9.577`, `ℓ_P / a_vol1 = 0.4851`, `Vibe.CurvedOverlapAndSU3UnifiedQCA`), finite-port geodesic 3-ball Jacobson equilibrium and positive Regge deficit curvature (`Vibe.ObserverPatchReggeEquilibrium`), full ten-frame `D₄`-adapted linearized tensor Jacobson reconstruction (`G_μν = 8 π G_eff T_μν`, `k^μ T_μν = 0`) paired with 3-generation indefinite 24-cell Regge Schur RG (`24 → 16 → 10 → 6`, inertia `(1, 4, n_+)`, `Vibe.TensorJacobsonAndHyperbolicBath`), and 4D asymmetric-boost `SL(2, ℂ)` EPRL single-simplex and glued two-simplex amplitudes across unrestricted `γ > 0` (`corr ≥ 0.993`, `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`).
- **Active attack:** Scale glued asymmetric-boost Lorentzian EPRL spin-foam triangulations beyond two 4-simplices and track the coupled Regge conformal-vs-transverse spectrum across deeper coarse-graining hierarchies.
- **Negative controls:** Degenerate Barrett-Crane `γ = 0` control, fermion-only Pauli-Villars suppression (`N_eff = −14.965`), and broken-simplicity bivector violations.
- **Honest remaining wall:** Background-independent UV-complete 4D quantum gravity with smooth continuum diffeomorphism invariance emerging directly from unmodified bare unitary beats.

### 6. Black Hole Information Paradox and Spacetime Singularities (`FP-02`)

- **Current verified baseline:** Static Schwarzschild exterior convergence (`O(h⁴)`, Kretschmann `48 G² M² / r⁶`, photon sphere `3 G M`, ISCO `6 G M`, `Vibe.NonlinearGravityGR`), all-radius `[[24, 1, 8]]₃` holographic qutrit Page tent (`Vibe.HolographicCodeExt`, `Vibe.NonlinearReggeEvaporation`), curved `{3,4,3,4}` 12-qutrit (`dim = 34,650`) horizon entanglement and hyperbolic radiation bath (`≥ 18^D` capacity, Page/QES bounds, Petz recovery floor, `Vibe.ChiralWalkAndCurvedHorizon`, `Vibe.WalkInducedGravityAndHorizonEntropy`, `Vibe.TensorJacobsonAndHyperbolicBath`), and coupled 3+1D holonomy-regularized Vaidya-LTB collapse with live Hawking mass-loss backreaction, bounded density `ρ ≤ ρ_c`, and Three-Horizon Admissibility ordering (`R_bounce < R_inner < R_outer < R_obs`, `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`).
- **Active attack:** Extend backreacting Vaidya-LTB collapse and hyperbolic-bath QES tracking to multi-shell quantum radiation entanglement spectra testing smooth post-Page interior decoding without firewalls.
- **Negative controls:** Classical singular RK4 dust collapse (`K_cl → ∞`), integrable non-scrambling XX chain failing Hayden-Preskill recovery, and finite reflective box exhibiting Poincaré recurrence.
- **Honest remaining wall:** Full 3+1D dynamically backreacting gravitational collapse, Hawking evaporation, and interior singularity resolution directly from unmodified bare microscopic beats.

### 7. Self-Sustaining 4D Autonomous QEC and Thermal Stability (`VR-03`)

- **Current verified baseline:** Unconditional SSA quantum laminarity (`Vibe.ExperientialUnityBoundary`), `W(F₄)⁺` symplectic cycle and bare-`U` moving-frame logical qutrit plus `27 × 27` open-sink ternary recovery (`Vibe.DynamicalQECAndGaugeClosure`, `Vibe.BareUStabilizationAndSyndromeProtection3434`), measurement-free Stinespring and 3D Toom NEC shrinking (`Vibe.AutonomousLocal4DQEC`), unitary 24-port walks on `{3,4,3,4}` Coxeter balls `B₁..B₃` (`8,857` sites, `65.1×` boundary-echo suppression, `Vibe.DynamicalHorizonEntropySink`, `Vibe.Bulk3434AutonomousQECAndThermalHorizon`), local correlated-noise thresholds (`η_c = 1/96`, `Vibe.CorrelatedNoiseThreshold3434`), constructive `W(Γ₂₄) → O₁(5, 𝔽₅)` surjectivity and `M₆₄₀` cellular cusp capping (`576/576` cusp tori killed preserving `b₂^{bulk} = 576`, `Vibe.SpectralHomologyAndBoundStates`, `Vibe.DehnFillingSystoleAndSU3Margin`), and oriented 4D `GF(3)` `D₄` `{3,3,4,3}` thermally self-correcting toric memory (`b₂ = 6`, `d = 2 L²`, uncensored `L = 3, 4, 5` Arrhenius growth reaching `843×` over 2D at `L = 5`, `Vibe.Toric4DMemoryAndDynamicalLinkBell`, `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`).
- **Active attack:** Verify Anderson's metric-filling injectivity-radius condition `L_min > 2π` on deeper `{3,4,3,4}` congruence covers to establish constant-curvature `−1` compact qLDPC towers with unconditional polynomial systolic distance.
- **Negative controls:** 2D and 3D toric thermal baths (`O(1)` energy barrier), high-temperature `T > T_c` disordered 4D control, single-slope `D² × T²` core-torus survival (`96/576`), and closed-box hot-ancilla meltdown.
- **Honest remaining wall:** Self-organized active QEC emerging purely inside unmodified bare `U` without added stabilizers, Riemannian `−1` metric pinching, and the cosmic low-entropy initial bath condition.

### 8. Waveguide-Free Dynamical-Link Bell Nonlocality (`VR-04`)

- **Current verified baseline:** Receiver-free, waveguide-free composite-meson Bell transport clearing Eberhard (`η > 2/3`) and CHSH (`S > 2`) across 1D, 2D open-plane, 3D open-space, and live dynamical `Z₂`, `GF(3)`, and `Q₈` links (`Vibe.DynamicalQuantumLinkQCA`, `Vibe.DynamicalFermionGaugeBinding`, `Vibe.UnifiedLinkBeatAndBellTransport`, `Vibe.CanonicalLinkRuleAndAutonomousBell`, `Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA`, `Vibe.Open3DGaugeQCAAndCollimatedBell`, `Vibe.Toric4DMemoryAndDynamicalLinkBell`), paired with bare-`U` 1D geodesic distinct-role doublon Bell transport (`S = 2.7569`, `η = 0.9872`) and unified link-bearing `U_*` composite-meson transport (`S_ZX = 2.6536`, `Vibe.CanonicalUnifiedQCA`).
- **Active attack:** Extend unified `U_*^{3×2}` dynamical `Δ(27) × 2T` color-singlet meson Bell transport across multi-plaquette 3D and 4D open geometries with live spin-dephasing channels.
- **Negative controls:** Isotropic 0-link bare `U` scattering (`η = 1/16`, `S < 2`), unconfined `g² = 0` dissociation, frozen-link static quench (`S_vN = 0`), and DFS-breaking spin dephasing (`S_ZX < 2`).
- **Honest remaining wall:** Macroscopic multi-particle 3D+ Bell transport and unconditioned Bell violations directly from unmodified 0-link bare `U`.

## Group B: Standard Model, Hierarchy, and Measurement Tests

### 9. Electroweak Hierarchy, Higgs Mass, and Vacuum Stability (`FP-06`)

- **Current verified baseline:** Custodial `SO(5)` protection (`ρ = 1`, `M_γ = 0`, `Vibe.StandardModelMathlib`), 7-coupling 2-loop SM and scalar-portal RGE phase maps (`Λ_I = 10^{10.04} GeV`), discrete `{3,4,3,4}` Goldberger-Wise stabilization at `k_* = 20` shells (`λ⁻²⁰ = 4.886 × 10⁻¹⁶`, Bessel `J₁` KK graviton `m₁^{KK} = 4.56 TeV`, radion window `0.169` to `1.43 TeV`, `Vibe.LoopLorentzProtectionAndHierarchy`, `Vibe.ModularFlavorHiggs`), exact warp-hierarchy lock `k_Λ = 4 k_EW` (`Vibe.WalkInducedGravityAndHorizonEntropy`), and IR-brane composite-Higgs cross-lock (`Λ_IR = 1,189.8 GeV`, `κ_λ = 0.852`, `Vibe.CrossSectorLocksAndQCAFoundations`).
- **Active attack:** Tighten HL-LHC and FCC-hh di-Higgs `λ_HHH` and radion-Higgs mixing exclusion bands against `k_* = 20` and `k_* = 19` benchmarks (`EXP-13`).
- **Negative controls:** Flat `λ = 1` unwarped quadratic tuning, unstabilized bulk scalar runaway, and collider-excluded `0.46 TeV` KK resonance.
- **Honest remaining wall:** Deriving `v = 246.22 GeV` and `m_H = 125.13 GeV` with zero continuous bulk parameters.

### 10. Gauge Couplings, GUT Unification, and Monopoles (`FP-05`)

- **Current verified baseline:** Exact `Spin(10)/ℤ₆` charge quantization and `sin² θ_W = 3/8` normalization (`Vibe.Gauge`, `Vibe.StandardModelMathlib`), 2-loop Machacek-Vaughn `Spin(10) →` Pati-Salam unification (`M_PS = 1.434 × 10¹¹ GeV`, `M_GUT = 7.946 × 10¹⁵ GeV`, `τ_p = 9.31 × 10³⁴ yr` within Hyper-Kamiokande reach, `Vibe.PhysicsWallsAndIdentifiability`, `Vibe.CrossSectorLocksAndQCAFoundations`), discrete bare-`α` no-go wall (`291σ`), 1-loop `D₄` vs `ℤ⁴` Celmaster-Dashen-Gross matching (`Λ_{D₄}^{vol1} / Λ_{ℤ⁴} = 0.29875` for `SU(3)`), and `{3,4,3,4}` hyperbolic monopole dilution (`k_Parker = k_MACRO = 9` shells).
- **Active attack:** Test whether orbifold boundary conditions on compact `{3,4,3,4}` quotients fix the `Spin(10)` heavy threshold splitting without continuous free parameters (`EXP-12`).
- **Negative controls:** Uninflated `k = 0` monopole overclosure (`2.69 × 10¹⁹×` Parker bound) and minimal `SU(5)` proton-decay exclusion (`7.14 × 10²³ yr < 2.4 × 10³⁴ yr`).
- **Honest remaining wall:** Zero-parameter bare-geometry derivation of `α = 1/137.036` and experimental observation of proton decay at Hyper-Kamiokande.

### 11. Flavor Puzzle: CKM Mixing and Charged Fermion Masses (`FP-08`)

- **Current verified baseline:** Three generations from `D₄` outer triality and `n = ±1` Kähler flux (`Vibe.StandardModelMathlib`, `Vibe.DynamicalQECAndGaugeClosure`), Koide/GST parameter-free invariants (`Vibe.FlavorAndHiggsClosure`, `Vibe.InducedCouplingAndDiscreteFlavor3434`), holomorphic `ℤ₃^{ST}`-protected Yukawa SVD at stabilized CFIQL near-`ω` minima (`Vibe.ModularFlavorHiggs`), and the proved `ℤ[2 cos(2π/9)]` low-height discrete Yukawa no-go wall (`χ² = 95.4`, `9.19σ`, `Vibe.CrossSectorLocksAndQCAFoundations`).
- **Active attack:** Constrain heavy vector-like quark decoupling and first-row CKM unitarity (`EXP-15`) while separating symmetry-protected near-fixed-point hierarchies from smooth-pocket walls.
- **Negative controls:** Random `O(1)` Yukawa null ensemble (`0/1,000` hits), diagonal-Yukawa Cabibbo wall, and flat-potential `τ` drift control (`Im(τ) = 12.0`).
- **Honest remaining wall:** Zero-input derivation of all `9` charged fermion masses and `4` CKM parameters.

### 12. CP Violation and Strong-CP Protection (`FP-09`)

- **Current verified baseline:** Discrete `ℤ₁₈` phases in `ℤ[ζ₉]`, `4 × 4` block-triangular Nelson-Barr tree-level `θ̄ = 0` (`Vibe.BreakthroughAlgebra`, `Vibe.FlavorAndHiggsClosure`, `Vibe.ModularFlavorHiggs`) with full 6-quark/4-CKM 16-decade 1-loop, 2-loop, and 3-loop RGE survival (`29/49` points clearing `|θ̄| < 10⁻¹⁰`, `g_NB_max = 3.00 × 10⁻²`), and `ℤ₁₈`-protected QCD axion quality (`log₁₀(Δθ) = −64.73`) mapped onto `n2EDM`, `ADMX`, `MADMAX`, and `IAXO` (`EXP-14`, `EXP-17`).
- **Active attack:** Test spontaneous `CP` breaking on compact `{3,4,3,4}` quotients for Nelson-Barr portal sequestering under Pati-Salam running.
- **Negative controls:** Non-triangular `4 × 4` mixing generating `|θ̄| = 1.014` and `ℤ₅` Planck-suppressed axion quality failure (`+41.10`).
- **Honest remaining wall:** Deriving UV scalar-portal sequestering and the CKM phase directly from bare beats, plus physical neutron EDM or axion detection.

### 13. Neutrino Masses, Ordering, and Majorana Nature (`FP-10`)

- **Current verified baseline:** Weight-4 `SL(2, ℤ)`-invariant modular `A₄`/`S₄` Type-I seesaw anchored at stabilized CFIQL minima with Weinberg-operator RK4 RGE running (`Vibe.ModularFlavorHiggs`) and zero-free-scale Pati-Salam lock `M_1 = M_PS = 1.434 × 10¹¹ GeV` reproducing `NuFIT 6.0` normal ordering (`χ² = 0.495`, `∑ m_ν = 63.83 meV`, `|m_ββ| = 2.66 meV`, `IO` `∑ m_ν = 102.4 meV` and `|m_ββ| = 41.00 meV`, ruling out pure `10_H` `Y_ν = Y_u` by `965×`, `Vibe.CrossSectorLocksAndQCAFoundations`).
- **Active attack:** Track decisive JUNO mass-ordering and `sin² θ₁₂` precision, DUNE `δ_CP`, and LEGEND-1000 `|m_ββ|` tests (`EXP-16`).
- **Negative controls:** Broken `SL(2, ℤ)` modular weight control (`0.567`) and Dirac `κ_Maj = 0` null neutrinoless double-beta control (`0.0`).
- **Honest remaining wall:** Deriving `M_R` from bare geometry and measuring ordering, `δ_CP`, and Majorana character experimentally.

### 14. Quantum Measurement Problem and Collapse Bounds (`FP-07`)

- **Current verified baseline:** Gleason `q = 2` uniqueness, `S_M`-envariance, cyclotomic `M₃`/`D` subgroup rigidity over `ℤ[ζ₉][1/6]`, `ℝ³` orthonormal frame uniqueness, and `M`-dock einselection with Chernoff concentration (`Vibe.BornAndZeno`, `Vibe.BornMeasureUniqueness3434`, `Vibe.CyclotomicBornSubgroupAndEinselection3434`), QCA microcausality Born dichotomy proving raw `L⁴` breaks no-signaling by `+9.57%` while reduced-density `μ_sq` passes all `W(F₄)⁺` and local-unitary no-signaling yet fails 4-way orthogonal additivity (`Vibe.CrossSectorLocksAndQCAFoundations`), and the 4-channel CSL/GRW/Diósi-Penrose vs unitary QCA (`λ = 0`) falsification triangle (`test/verify/collapse-bounds-3d-sphaleron.ts`, `EXP-21`, `EXP-22`).
- **Active attack:** Track nanoparticle interferometry (`MAQRO`, levitated silica nanospheres) and underground Germanium spontaneous X-ray arrays discriminating exact unitarity (`λ = 0`) from GRW/CSL/Diósi-Penrose collapse.
- **Negative controls:** Unitary decoherence-free subspace (`V = 1.0`) vs thermal environmental gas-collision decoherence, plus non-Born signed-permutation countermodels.
- **Honest remaining wall:** Physical interferometric falsification of objective collapse versus unitary branching, or a postulate-free single-shot outcome derivation.

## Group C: Real-Data Cosmology, 3+1D Sphalerons, and Human Neuroscience

### 15. Matter-Antimatter Asymmetry and 3+1D Sphalerons (`FP-14`)

- **Current verified baseline:** Exact rational Harvey-Turner sphaleron equilibrium (`28/79`), 3D Klinkhamer-Manton BVP (`E_sph = 9.093 TeV`, `L = 14³` index-1 Morse saddle, 3+1D symplectic topological winding `ΔN_CS = +1.0000`, `test/verify/collapse-bounds-3d-sphaleron.ts`), unitary Sakharov negative controls (`Vibe.CosmologyRealDataAndBaryogenesis`), and zero-free-scale Pati-Salam thermal Boltzmann leptogenesis at `M_1 = M_PS = 1.434 × 10¹¹ GeV` matching `η_B = 6.120 × 10⁻¹⁰` with `6.68×` Davidson-Ibarra headroom (`Vibe.CrossSectorLocksAndQCAFoundations`).
- **Active attack:** Connect `M_1 = M_PS` leptogenesis CP asymmetries directly to measurable low-energy PMNS `δ_CP` at DUNE and Hyper-Kamiokande.
- **Negative controls:** Sub-barrier plasmon oscillations (`ΔN_W = 0`) and Sakharov `ε_CP = 0` / CP-mirror zero controls.
- **Honest remaining wall:** Deriving heavy right-handed neutrino scales and dynamical `ΔB ≠ 0` directly from unmodified `{3,4,3,4}` beats.

### 16. Dark Matter Particle Identity (`FP-11`)

- **Current verified baseline:** `ℤ₃ × 2T_R` dark-multiplet stability (`Vibe.PlebanskiDarkFlux`), exact inelastic kinematic recoil cutoff (`Vibe.CosmologyRealDataAndBaryogenesis`), unified multi-experiment discriminator (`test/verify/dark-sector-joint-cosmology.ts`) auditing the `1,150 GeV` KK WIMP (`LZ 2024 0.246×`, `Fermi-LAT 0.085×`), `120 MeV` `ℤ₃` SIMP, `5.7 μeV` `ℤ₁₈` QCD axion, and LEP-II-safe inelastic `U(1)_{B-L}` `Z'` against live HEPData LZ 2024 (`ins2841863 v2`), plus the `k_* = 20` KK-DM Bessel lock resolving the bulk `2.49×` tension via an IR-brane dark mode (`Λ_IR = 1,189.8 GeV`, `Vibe.CrossSectorLocksAndQCAFoundations`).
- **Active attack:** Track XLZD/DARWIN (`EXP-18`), ADMX/MADMAX (`EXP-17`), LDMX/Belle II (`EXP-19`), and HL-LHC/MATHUSLA (`EXP-20`) exclusions across all four viable branches.
- **Negative controls:** Retired pure-Dirac `δm = 0` dark twin (`8,454×` LZ 2024 exclusion) and `8.80×` overclosed thermal relic control.
- **Honest remaining wall:** Physical laboratory or astrophysical discovery of the dark matter particle.

### 17. Cosmological Constant and Dark Energy `w(z)` (`FP-12`)

- **Current verified baseline:** Unimodular and Kaloper-Padilla constant-vacuum-shift cancellation (`Vibe.LorentzYMUnimodularCC`), `9`-null-ray cosmological-constant kernel (`k_ν Λ = 0`, `Vibe.TensorJacobsonAndHyperbolicBath`), `{3,4,3,4}` double-horizon warp lock `k_Λ = 4 k_EW` (`Vibe.WalkInducedGravityAndHorizonEntropy`, `Vibe.PhysicsWallsAndIdentifiability`), and joint 4-probe Planck PR3 + DESI DR2 + Pantheon+ + SH0ES likelihood (`test/verify/dark-sector-joint-cosmology.ts`: `ΛCDM` `χ² = 51.41`, warped-scalar NEC `Δχ² = −2.57`, falsified Cheeger HDE `Δχ² = +103.0`).
- **Active attack:** Test ghost-free warped-scalar NEC (`w(z) ≥ −1`) against DESI DR3, Euclid, and Roman Space Telescope (`EXP-02`).
- **Negative controls:** Retired Cheeger HDE (`Δχ² = +103.0`) and phantom ghost-instability control (`1 + w = −0.25`).
- **Honest remaining wall:** Fixing the tiny residual unimodular integration constant `Λ_int ~ 10⁻¹²² M_Pl²` from bare geometry and resolving `w(z)` observationally.

### 18. Primordial Inflation, Past Hypothesis, and Hubble Tension (`FP-13`)

- **Current verified baseline:** Zero-parameter `{3,4,3,4}` log-frequency `ω_log = 2.162338`, Past Hypothesis cusp entropy arrow (`ΔS ≥ ln 18`, `Vibe.CosmologyRealDataAndBaryogenesis`), live NASA IRSA Planck 2018 PR3 joint `TT + TE + EE` `3 × 3` Knox GLS matched filter (`A_hat = 0.00101`, `p = 0.850` null baseline, `2.48×` CMB-S4 tightening, `test/verify/dark-sector-joint-cosmology.ts`), conditional Starobinsky/horosphere plateau slow-roll (`N = 58: n_s = 0.9667, r = 0.00316`), and horosphere `M_heavy` sharp-exit amplitude window `A_log = 1.127 × 10⁻³` sitting right at CMB-S4 reach (`Vibe.CrossSectorLocksAndQCAFoundations`).
- **Active attack:** Test `ω_log = 2.162338` and `r = 0.00316` against Simons Observatory, CMB-S4, and LiteBIRD (`EXP-01`, `EXP-03`).
- **Negative controls:** Independent 430-prime Weyl QMC null mocks (`mean Δχ² = 2.04`, `frac(p < 0.05) = 0.048`) and adiabatic WKB damping (`3.77 × 10⁻⁵`).
- **Honest remaining wall:** Deriving `V(φ)` and `A_s` from bare beats, observing primordial `B`-modes, and resolving `H₀`.

### 19. Empirical Consciousness, Unity Boundaries, and Intrinsic Valence (`VR-05`)

- **Current verified baseline:** Observer-independent SSA quantum laminarity and overlapping observer-patch compatibility (`Vibe.ExperientialUnityBoundary`, `Vibe.ObserverPatchReggeEquilibrium`), `2 × 2` balanced valence-arousal nuisance-projected Fisher orthogonality (`Vibe.PhysicsWallsAndIdentifiability`), five-architecture reversible agency classification (`Vibe.FreeWillArchitectures3434`), 3-shell spherical cortical forward model showing opposing-sulcal dipole cancellation (`38.7×` scalp attenuation vs `92.1%` near-field stereo-EEG retention) plus 3-regime callosotomy phase map (`Vibe.CrossSectorLocksAndQCAFoundations`), and five public human EEG cohort audits (`PhysioNet Sleep-EDF N = 12` REM vs N3 `12/12`, `Holm = 0.00488`, plus OpenNeuro `ds005620`, `ds004541`, `ds002721`, `ds003751` with honest scalp `C`-odd FAA nulls and `0/6` cross-cohort anesthesia universal-Holm disclosure, `test/verify/human-sleep-unity-valence.ts`, `test/verify/crosslab-human-eeg-replication.ts`).
- **Active attack:** Execute archival intracranial stereo-EEG (`EXP-34`) and human callosotomy EEG/fMRI (`EXP-35`) audits ahead of the preregistered prospective `N = 84` simultaneous TMS-EEG `PCI` + valence trial (`EXP-33`, [registered-report-valence-pci.md](../registered-report-valence-pci.md)).
- **Negative controls:** Exact length-6000 Bluestein phase-randomized surrogates, peripheral EMG/EOG confound isolation, and exact `2^{12}` Type-I calibration witnesses.
- **Honest remaining wall:** Prospective human clinical acquisition (`N = 84`) and the model-theoretically independent psychophysical postulate `AxiomE`.
