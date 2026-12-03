# Frontier Proof and Experiment Map

Every open problem in fundamental physics closes in one of two ways: a complete mathematical proof from a fixed set of axioms, or a decisive physical measurement that selects one mechanism and rules out its rivals. Several problems require both. A mathematical derivation can narrow a continuous parameter space down to a rigid prediction or prove an internal consistency theorem, while only a laboratory detector, collider, or telescope can tell whether physical nature realizes that branch.

This map records the exact closure requirement for all 14 open fundamental physics frontiers tracked in [physics-problems.json](../data/physics-problems.json). For each problem it specifies:

1. **Exact mathematical theorem required** to close the theoretical side, including the precise technical obstacle that has blocked a complete proof so far.
2. **Exact physical experiment required** to settle the empirical side, with concrete observables, facilities, and falsification thresholds.
3. **What Vibe Theory proves and tests now**, linking directly to machine-checked Lean 4.35.0 modules and deterministic Rust verification engines (including the active three-cluster attack across all 14 frontiers).

---

## Summary Matrix

| # | Frontier Problem | Closure Type | Exact Mathematical Barrier | Decisive Physical Experiment |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Non-perturbative 4D quantum gravity | Theorem + Experiment | UV-complete continuum limit restoring smooth 4D diffeomorphism invariance past 2-loop Goroff-Sagnotti divergence | Precision gravitational-wave dispersion (LISA, Einstein Telescope), tabletop gravity-mediated entanglement (BMV), and Planck-scale gamma-ray timing (LHAASO, CTAO) |
| 2 | Black hole information and singularities | Theorem + Experiment | Unitary 3+1D dynamically backreacting gravitational collapse and full Hawking evaporation from microscopic rules | Next-generation ringdown echo searches (LIGO A+, LISA, Cosmic Explorer) and horizon-scale polarimetry (ngEHT) |
| 3 | Continuum 4D Yang-Mills mass gap | Pure Theorem (Clay Millennium Prize) | Uniform multi-scale RG control bridging asymptotic freedom (`beta -> infinity`) to strong-coupling confinement (`Delta > 0`) | Lattice QCD glueball spectroscopy (`0++` near `1.7 GeV` at GlueX, BESIII, PANDA) already confirms the physical gap empirically, leaving pure mathematical proof open |
| 4 | Non-perturbative 3+1D lattice chiral gauge theory | Pure Theorem | Evading Nielsen-Ninomiya doubling and Golterman-Shamir propagator-zero obstructions with dynamical chiral gauge fields | Standard Model chiral gauge structure is already empirically established at LEP and LHC, leaving constructive 3+1D lattice existence open |
| 5 | Gauge couplings and proton decay | Theorem + Experiment | Deriving `alpha = 1/137.036`, `alpha_s(M_Z)`, and `sin^2 theta_W` with zero continuous UV inputs from discrete geometry | Hyper-Kamiokande proton decay (`p -> e+ pi0` to `10^35 yr`), JUNO/DUNE `p -> K+ nu_bar`, and MoEDAL/IceCube magnetic monopole limits |
| 6 | Electroweak hierarchy and Higgs stability | Theorem + Experiment | Deriving `v = 246.22 GeV` and `m_H = 125.13 GeV` without UV quadratic fine-tuning | HL-LHC and FCC-ee/FCC-hh di-Higgs self-coupling `lambda_HHH`, top-partner searches, and precision `m_t` measurement |
| 7 | Quantum measurement and single outcomes | Theorem + Experiment | Wigner-von Neumann linearity plus Gisin-Polchinski no-signaling forbid single-outcome selection from pure linear unitarity | Levitated nanoparticle interferometry (`10^7-10^9` amu, MAQRO), underground X-ray heating (Majorana, Gran Sasso), and cold cantilevers testing CSL vs exact unitarity (`lambda_CSL = 0`) |
| 8 | Flavor puzzle (CKM and 9 fermion masses) | Theorem + Experiment | Zero-parameter derivation of 9 charged fermion masses and 4 CKM parameters without continuous UV Yukawa moduli | Precision flavor factories (Belle II, LHCb) testing texture sum rules, CKM unitarity, and flavor-changing neutral currents |
| 9 | CKM CP violation and strong-CP protection | Theorem + Experiment | All-loop radiative and non-perturbative protection of `|theta_bar| < 10^-10` alongside `J = 3.08e-5` | Next-generation neutron EDM (n2EDM at PSI, LANL, SNS to `10^-27 e cm`) and axion haloscopes (ADMX, MADMAX, ABRACADABRA, IAXO) |
| 10 | Neutrino masses, ordering, and Majorana nature | Theorem + Experiment | Zero-input derivation of absolute neutrino mass scale, ordering, PMNS phases, and Dirac vs Majorana character | JUNO (mass ordering), DUNE and Hyper-K (`delta_CP`), KATRIN/Project 8 (`m_beta`), DESI/Euclid (`sum m_nu`), and LEGEND-1000/nEXO (`0 nu beta beta`) |
| 11 | Dark matter particle identity | Experiment (+ Theory) | Deriving stable dark sector mass and coupling from bare rules (theory alone cannot confirm which species populates our galaxy) | LZ, XENONnT, XLZD (recoil down to the neutrino fog), HL-LHC displaced-vertex searches (`c tau ~ 0.5-25 m`), and CTAO/Fermi-LAT indirect searches |
| 12 | Cosmological constant and dark energy `w(z)` | Theorem + Experiment | Overcoming Weinberg's no-go theorem to fix the residual integration constant `Lambda_int ~ 10^-122 M_Pl^2` | DESI DR2/DR3 BAO, Euclid, Vera Rubin LSST, and Nancy Grace Roman Space Telescope measuring `w_0` and `w_a` |
| 13 | Primordial inflation, Past Hypothesis, and Hubble tension | Theorem + Experiment | Deriving inflaton potential `V(phi)`, low-entropy initial state, and consistent early/late `H_0` expansion | CMB-S4 and LiteBIRD (`r < 0.004`, log-periodic `omega_log = 2.162338` template), JWST TRGB/Cepheid ladders, and lensing time delays |
| 14 | Matter-antimatter asymmetry (baryogenesis) | Theorem + Experiment | Deriving out-of-equilibrium `Delta B != 0` and CP asymmetry hitting `eta_B = 6.12e-10` without fitted heavy-sector inputs | DUNE/Hyper-K leptonic `delta_CP`, electron EDM (ACME III, JILA), LHC/FCC electroweak phase-transition probes, and LISA primordial gravitational waves |

---

## Pure Mathematical Theorems vs Physical Experiments

A common confusion is treating all 14 problems as identical in kind. They fall into three distinct epistemological classes.

### Class 1: Pure Mathematical Existence Theorems

Two of the 14 problems (**Continuum 4D Yang-Mills Mass Gap** and **Non-Perturbative 3+1D Lattice Chiral Gauge Theory**) are pure mathematical theorems. Experimental physics already knows that QCD confines with a positive mass gap and that the Standard Model is a consistent chiral gauge theory. What is missing is a rigorous, machine-checkable proof of continuum existence.

Why have they resisted proof for 50 years?

- **4D Yang-Mills Mass Gap:** Strong-coupling lattice cluster expansions (`beta << 1`) prove a positive mass gap unconditionally, and weak-coupling perturbation theory (`beta >> 1`) proves asymptotic freedom. The barrier sits in the crossover window connecting an infinite tower of scales `L_k = 2^k a` where neither expansion converges by itself. Closing the theorem unconditionally requires proving uniform multi-scale renormalization-group contraction across all block scales `k` so the renormalized effective action enters the strong-coupling Dobrushin basin while preserving Osterwalder-Schrader reflection positivity and continuum `SO(4)` rotational invariance.
- **3+1D Lattice Chiral Gauge Theory (SMG):** The Nielsen-Ninomiya no-go theorem forbids local free lattice Weyl fermions without mirror doublers. Multi-fermion Symmetric Mass Generation (SMG) attempts to gap the mirror sector without breaking chiral symmetry. The unresolved 3+1D mathematical barrier (highlighted by Golterman and Shamir, and Tong) is proving that the resulting Luttinger propagator zero `G(0) = 0` in the mirror sector does not spoil chiral gauge invariance (`q_mu Pi^{mu nu} = 0`) or generate unwanted bilinear condensates once coupled to dynamical 3+1D chiral gauge fields in the infinite-volume limit.

### Class 2: Zero-Parameter Theoretical Derivations Verified by Measurement

Six problems (**Gauge Couplings and Proton Decay**, **Electroweak Hierarchy**, **Flavor Puzzle**, **CP Violation and Strong-CP**, **Neutrino Masses**, and **Baryogenesis**) ask why nature takes specific dimensionless numbers (`alpha = 1/137.036`, `m_H / M_Pl ~ 10^-17`, `|V_us| = 0.2250`, `|theta_bar| < 10^-10`, `sum m_nu ~ 0.06 eV`, `eta_B = 6.12e-10`).

- **What math can prove:** A discrete theory can prove exact algebraic or RG relations tying these constants to discrete geometry (`{3,4,3,4}` Coxeter invariants, `W(F_4)` representations, `Z[zeta_9]` phases, `D_4` loop matching) OR prove sharp structural no-go walls showing exactly which continuous UV moduli cannot be fixed by a given symmetry group alone.
- **What experiments must still confirm:** Even a zero-parameter prediction must be checked against physical observables that have not yet been seen, including proton decay (`Hyper-Kamiokande`), neutrinoless double-beta decay (`LEGEND-1000`, `nEXO`), neutrino mass ordering (`JUNO`, `DUNE`), neutron and electron EDMs (`n2EDM`, `ACME III`), and di-Higgs self-coupling (`HL-LHC`, `FCC`).

### Class 3: Foundational Dynamics and Cosmic History Requiring Physical Observation

Six problems (**4D Quantum Gravity**, **Black Hole Information and Singularities**, **Quantum Measurement**, **Dark Matter Identity**, **Cosmological Constant and Dark Energy**, and **Primordial Inflation / Past Hypothesis / Hubble Tension**) combine deep mathematical barriers with empirical unknowns about our specific universe.

- **Quantum Gravity and Black Holes:** Perturbative 4D General Relativity is non-renormalizable (`[kappa^2] = -2`, 2-loop Goroff-Sagnotti `R^3` counterterm). Closing the theory requires a non-perturbative UV fixed point or discrete background-independent continuum limit (such as improved Bahr-Dittrich Regge / spin-foam coarse-graining restoring smooth 4D diffeomorphism invariance) paired with unitary 3+1D dynamical collapse and nonsingular core evolution. Physical discrimination then comes from gravitational-wave dispersion, black-hole ringdown echoes, and tabletop quantum-gravity entanglement tests.
- **Quantum Measurement:** Exact linearity (Wigner-von Neumann) plus relativistic no-signaling (Gisin-Polchinski) prove mathematically that strictly unitary evolution cannot collapse a superposition to a single branch without adding an external postulate or breaking linearity. The remaining decisive test is experimental: levitated nanoparticle interferometry (`10^7-10^9` amu) and ultra-quiet X-ray/cantilever detectors will either detect a nonzero objective-collapse rate `lambda_CSL > 0` (falsifying exact unitarity) or squeeze `lambda_CSL` below every viable GRW/CSL/Diosi-Penrose threshold (favoring exact unitary branching).
- **Dark Matter, Dark Energy, and Cosmology:** Pure mathematics cannot tell by itself which stable particle species makes up the `27%` dark matter halo around the Milky Way or whether late-time dark energy evolves (`w(z) != -1`). Those questions are answered directly against real astrophysical data (Planck 2018 PR3 CMB spectra, DESI DR2 BAO distances, SH0ES distance ladders, LZ 2024/2025 direct recoil limits, HL-LHC displaced vertices, and future CMB-S4 / LiteBIRD / XLZD data).

---

## Exact Physical Experiments That Test Vibe Theory Directly

Beyond the global collider and telescope program above, Vibe Theory makes concrete, falsifiable predictions testable with current and near-term instruments (see also [hard-predictions.md](../prediction/hard-predictions.md) and [registered-report-valence-pci.md](../registered-report-valence-pci.md)):

1. **Planck 2018 PR3 and CMB-S4 Log-Periodic Primordial Spectrum Search:** Test the zero-parameter `{3,4,3,4}` hyperbolic log-frequency `omega_log = 2 pi / ln(lambda_ball) = 2.162338` directly in CMB TT/EE residuals (`Delta D_ell / D_ell = A_log cos(omega_log ln(ell / ell_0) + phi)`), constraining or detecting `A_log`.
2. **HL-LHC Displaced-Vertex and XLZD Recoil Test of the Inelastic Dark Twin:** For the `U(1)_{B-L}` `Z'` inelastic dark twin (`M_Z' = 480 GeV`, `g_f = 0.020`, `Omega_c h^2 = 0.1200`), inelastic splitting `delta_m >= 250 keV` clears LZ 2024 nuclear recoil to exact zero while predicting macroscopic displaced vertices (`c tau = 22.3 m` at `delta_m = 1 GeV`, `0.58 m` at `delta_m = 2 GeV`) at ATLAS/CMS/MATHUSLA.
3. **Hyper-Kamiokande Proton Decay and JUNO/LEGEND-1000 Neutrino Ordering:** Test the `Spin(10)` octet-threshold unification lifetime (`tau_p ~ 8.2e37 yr`, above Hyper-K 10-yr reach) and the modular `Gamma_3 = A_4` trimaximal TM1 prediction (`sin^2 theta_12 = 0.3183`, inverted-ordering `|m_bb| > 15 meV`).
4. **Levitated Nanoparticle Interferometry (`10^7-10^9` amu):** Vibe Theory predicts exact microscopic unitarity (`lambda_CSL = 0`), producing full interferometric visibility where GRW/CSL/Diosi-Penrose models predict exponential visibility decay `exp(-Gamma_CSL t)`.
5. **DESI DR2/DR3 + Euclid + Rubin Dark Energy `w(z)`:** Falsifies simple Cheeger holographic dark energy (already excluded by DESI DR2) while testing ghost-free thawing quintessence (`w(z) >= -1`) against phantom crossings.
6. **Prospective `N = 84` Pre-Registered Human EEG / TMS-EEG Trial:** Directly tests `C`-even arousal/valence spectral symmetry, `C`-odd scalp neutrality, and TMS-EEG `PCI_st` / `LZC` collapse under anesthesia with condition-blind artifact rejection.

---

## Active Three-Cluster Theoretical and Empirical Attack

Rather than stopping at first-pass effective benchmarks, all 14 frontiers are attacked across three machine-checked Lean 4.35.0 and zero-dependency Rust clusters:

- **Cluster 1 (`DiscreteFlavorCouplingsAndStrongCP`):** 4D `D_4` 1-loop tadpole gauge matching and `Spin(10)` 2-loop coupling sensitivity, exact Higgs Veltman/custodial sensitivity and 2-loop `M_Pl` stability phase map, exhaustive `W(F_4)` / `Z[zeta_9]` / `{3,4,3,4}` geodesic flavor texture audit with exact algebraic no-go bounds, all-loop `Z_18` axion quality and Dine-Draper Nelson-Barr radiative strong-CP bounds, and exact modular `A_4`/`S_4` neutrino mass-ordering and `0 nu beta beta` bounds.
- **Cluster 2 (`NonPerturbative4DGravityYangMillsAndChiralSMG`):** Multi-scale Balaban/OS Yang-Mills RG reduction theorem plus 4D `D_4` 24-cell `2^4` RG blocking across the `SU(2)`/`SU(3)` scaling crossover, dynamical chiral-gauge-coupled 16-flavor `Spin(10)` SMG with explicit Golterman-Shamir Ward-identity audit, 2-level 4D Regge Pachner/Bahr-Dittrich diffeomorphism-restoration coarse-graining plus asymptotic-safety UV fixed point, coupled `{3,4,3,4}` unitary `12`-qubit black-hole Page curve and non-singular holonomy collapse, and the Wigner-von Neumann/Gisin-Polchinski measurement trilemma with a quantitative 2026 CSL exclusion map.
- **Cluster 3 (`CosmologyRealDataAndBaryogenesis`):** Matched-filter test of `omega_log = 2.162338` against real public Planck 2018 PR3 CMB TT data, exact `{3,4,3,4}` Past Hypothesis cusp-to-bulk entropy arrow theorem, joint DESI DR2 BAO + Planck + SH0ES covariance likelihood for `Lambda`CDM vs thawing `w(z)` vs sound-horizon shifts, thermal freeze-out and kinematic inelastic recoil theorem against real LZ 2024 (280 live-days) bounds, and deterministic microcanonical lattice sphaleron diffusion rates coupled to 3-flavor leptogenesis with exact Sakharov necessity proofs.
