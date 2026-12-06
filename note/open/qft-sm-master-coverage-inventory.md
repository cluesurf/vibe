# Quantum Field Theory and Standard Model Coverage Inventory

This inventory audits the complete 20-section taxonomy of Quantum Mechanics, Quantum Field Theory, and the Standard Model directly against the verified Lean `4.35.0` proof modules (`code/proof/Vibe/`), standalone deterministic TypeScript verification suites (`test/verify/`), pure-Rust physics engines (`code/compute/physics/`), and audited ledgers (`note/master-closure-ledger.md`, `note/open/complete-closure-roadmap.md`, `note/open/open-problems-attack-plan.md`, `note/data/physics-problems.json`) on disk in `@cluesurf/vibe`.

## Epistemic Classification Standard

Every entry across all 20 sections is assigned exactly one of six mutually exclusive states. Constructing a symmetry group, algebraic representation, or lattice prototype is strictly separated from deriving its physical continuum dynamics or measured numerical parameters from the bare update rule.

1. **Derived:** Follows mathematically from the unmodified bare rule (`U = P ∘ C`, regular hyperbolic honeycomb `{3,4,3,4}`, exact cyclotomic ring `ℤ[ζ₉][1/6]`, Keys 1 to 8) without added extensions.
2. **Constructed:** Explicitly realized on the discrete substrate via audited algebraic, geometric, or dynamical extensions (such as the 4D `D₄` lattice, `Spin(10)/ℤ₆`, `GF(3)` plaquettes, `Q₈` / `2T` / `Δ(27)` gauge prototypes, `[[24, 1, 8]]₃` codes, or 4D Regge / EPRL complexes).
3. **Emergent:** Recovered through a controlled macroscopic, infrared, or continuum limit (such as `O(a⁴)` `D₄` Symanzik isotropy, 1-loop and 2-loop `W(F₄)` QED, linearized Regge gravity, or `O(h⁴)` Schwarzschild exteriors).
4. **Compatible:** Consistent with `vibe` or audited at Tier C continuum effective field theory (EFT) level, without a derivation from bare substrate dynamics.
5. **Unresolved:** Not yet accounted for rigorously, either because it is an open problem in fundamental physics or because the corresponding QFT machinery is still missing from the repository.
6. **Incompatible:** Conflicts with a base axiom, a machine-checked no-go theorem, or an experimental constraint in `vibe` (such as bare 0-link spin-1 `ℤ₂²¹⁶` obstruction, bare 0-link odd-dimension `3^k` spinor obstruction, fixed-clock `O_h × ℤ_t` `1.20 × 10¹²×` radiative Lorentz violation, minimal `SU(5)` proton-decay exclusion, `SUSY` / `SUGRA` / spin-`3/2` Rarita-Schwinger fields, `E₈ × E₈` / `Spin(32)/ℤ₂` 10D heterotic strings, or interacting higher-spin `s > 2` fields).

## Executive Summary and Coverage Tally

| Section | Domain | Derived | Constructed | Emergent | Compatible | Unresolved | Incompatible | Total |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | Symmetry Groups | 3 | 16 | 6 | 5 | 0 | 0 | 30 |
| 2 | Unification and Exceptional Groups | 0 | 4 | 0 | 4 | 0 | 3 | 11 |
| 3 | Mathematical Spaces and Structures | 5 | 13 | 1 | 4 | 4 | 0 | 27 |
| 4 | Representation Theory | 2 | 22 | 0 | 0 | 1 | 0 | 25 |
| 5 | Fundamental Equations | 2 | 8 | 7 | 0 | 4 | 1 | 22 |
| 6 | Quantum Mechanical Foundations | 13 | 15 | 0 | 6 | 1 | 0 | 35 |
| 7 | Field Types | 0 | 7 | 1 | 1 | 1 | 2 | 12 |
| 8 | QFT Machinery | 2 | 17 | 0 | 6 | 9 | 0 | 34 |
| 9 | Gauge Theory | 0 | 22 | 0 | 0 | 6 | 0 | 28 |
| 10 | Symmetry Principles and Conservation Laws | 5 | 11 | 2 | 1 | 0 | 2 | 21 |
| 11 | Renormalization and Scale | 2 | 18 | 0 | 7 | 2 | 0 | 29 |
| 12 | Topology and Nonperturbative Physics | 0 | 25 | 0 | 3 | 3 | 0 | 31 |
| 13 | Quantum Anomalies | 0 | 7 | 0 | 3 | 5 | 0 | 15 |
| 14 | Standard Model Content and Mechanisms | 0 | 26 | 0 | 3 | 1 | 0 | 30 |
| 15 | Fundamental Constants and Parameters | 1 | 2 | 0 | 5 | 13 | 0 | 21 |
| 16 | Lattice and Discrete Field Theory | 4 | 21 | 0 | 0 | 0 | 0 | 25 |
| 17 | Mathematical Consistency Requirements | 5 | 5 | 1 | 1 | 7 | 0 | 19 |
| 18 | Major Named Theories and Frameworks | 0 | 14 | 3 | 2 | 1 | 2 | 22 |
| 19 | Advanced Structures and Dualities | 0 | 14 | 0 | 4 | 11 | 0 | 29 |
| 20 | Major Unresolved Problems | 0 | 0 | 0 | 0 | 18 | 0 | 18 |
| **All** | **Grand Total** | **44** | **267** | **21** | **55** | **87** | **10** | **484** |

Key structural takeaways from the audit:

- **Strongest verified sectors:** Discrete and lattice field theory (Section 16: `25/25` Derived or Constructed), representation theory (`24/25`), gauge-lattice mechanics (`22/28`), topology and nonperturbative lattice physics (`25/31`), and Standard Model group/charge/EFT structure (`26/30`).
- **Sharpest missing QFT machinery (`Unresolved`):** Continuum relativistic scattering (`S`-matrix, LSZ reduction, optical theorem, crossing symmetry, Bloch-Nordsieck/KLN IR cancellation), covariant non-Abelian gauge quantization (Faddeev-Popov ghosts, `s² = 0` BRST cohomology, Slavnov-Taylor identities, Gribov horizon, Goldstone equivalence theorem), relativistic bound-state and RG/OPE machinery (Bethe-Salpeter equation, full Callan-Symanzik PDE, OPE, trace/conformal anomaly, `'t Hooft` anomaly matching), Algebraic QFT (Haag-Kastler local nets, Type III₁ factors, Bisognano-Wichmann, Wightman axioms, 3+1D relativistic spin-statistics, Schwinger-Keldysh nonequilibrium contours), and modern generalized symmetries (`1`-form `ℤ₃` center symmetry, `'t Hooft` loops, non-invertible defects, color-kinematics double copy).
- **Sharpest foundational boundaries:** All 18 fundamental physics and base-substrate walls in Section 20 remain explicitly `Unresolved`, including live base-substrate stresses (`B-19`, `B-41`, `B-50`, `B-54`, `B-23`, `B-45`), the Clay Yang-Mills crossover windows (`FP-03`), unquenched 3+1D chiral lattice gauge theory (`FP-04`), UV-complete 4D quantum gravity (`FP-01`), and zero-parameter derivations of Standard Model dimensionless constants (`FP-05`, `FP-06`, `FP-08`, `FP-12`).

---

## Section 1: Symmetry Groups

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 1.1 | `U(1)` | Constructed | `Vibe.StandardModelPrecision`, `Vibe.MagneticChernHallAndHuskLandau3434`, `Vibe.DynamicalQECAndGaugeClosure` | Realized via `ℤ_N → U(1)` link limits, Peierls phases, and `D₄` QED. Bare `U` carries only global `Q` conservation. |
| 1.2 | `U(2)` | Compatible | `Vibe.StandardModelCore`, `Vibe.StandardModelMathlib` | Contains electroweak `(SU(2)_L × U(1)_Y)/ℤ₂`. Not built as a separate gauge engine. |
| 1.3 | `U(N)` | Constructed | `Vibe.Rule`, `Vibe.FockBeat`, `Vibe.StandardModelMathlib` | Exact finite-dimensional unitary evolution over `ℤ[ζ₉][1/6]` is Derived on bare `U`, while general continuous `U(N)` groups are Constructed or Compatible extensions. |
| 1.4 | `SU(2)` | Constructed | `Vibe.Base.Q8`, `Vibe.Base.BinaryTetrahedral`, `Vibe.D4MassGap`, `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory` | Realized on `D₄` Wilson links, `SO(5)` spinor QLM, and finite subgroups `Q₈ < 2T`. Bare 0-link `U` is obstructed. |
| 1.5 | `SU(3)` | Constructed | `Vibe.DynamicalGauge3D4DSU3`, `Vibe.D4MassGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Realized via `su(3)` Gell-Mann algebra, `D₄` lattice YM, `SU(6)` rishon QLM, and `Δ(27)` prototypes. |
| 1.6 | `SU(N)` | Constructed | `Vibe.FoundationalKernelClosure`, `Vibe.Gauge`, `test/verify/d4-su3-glueball-rishon-qlm.ts` | Covers `su(9)` Lie closure (rank `80`), Pati-Salam `SU(4)`, and `SU(6)` rishon QLM. General arbitrary-`N` YM not built. |
| 1.7 | `SO(2)` | Constructed | `Vibe.StandardModelPrecision`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Realized in 2D planar rings, `U(1)` flux periodicity, and Kerr axial symmetry. |
| 1.8 | `SO(3)` | Constructed | `Vibe.CyclotomicBornSubgroupAndEinselection3434`, `Vibe.SixUniverseKaluzaKleinAblation` | Realized via `ℝ³` Gleason frames and `2T → A₄ < SO(3)`. Discrete spatial slices carry `O_h` rather than exact `SO(3)`. |
| 1.9 | `SO(4)` | Emergent | `Vibe.Base.D4Roots`, `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`, `Vibe.D4LatticeQuantizationAndHyperbolicRouting` | Exact 24-cell `D₄` spherical 5-design recovers `SO(4)` through `O(a⁴)` (`I₆` onset). Exact lattice symmetry is `W(F₄)`. |
| 1.10 | `SO(N)` | Constructed | `Vibe.StandardModelMathlib`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb`, `Vibe.Base.Spin10` | Explicit constructions for custodial/QLM `SO(5)` and GUT `SO(10)` (`Spin(10)`). |
| 1.11 | `O(N)` | Constructed | `Vibe.SpectralHomologyAndBoundStates`, `Vibe.HyperbolicSystoleAndSubstrates`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | Realized via finite-field `O(5, 𝔽_p)` congruence quotients and 5D `O(5)` Fröhlich-Simon-Spencer threshold. |
| 1.12 | `SO(3,1)` | Emergent | `Vibe.LorentzBoost`, `Vibe.LorentzPoincare`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Symanzik `D₄` boosts match up to `0.85c`. Fixed-clock `O_h × ℤ_t` real-time stepping breaks it by `1.20 × 10¹²×` (`B-41`). |
| 1.13 | `SO(4,1)` | Emergent | `Vibe.CoxeterTransport`, `Vibe.CuspGrowth`, `Vibe.BulkToHorosphereProjection` | Exact lattice isometry on `{3,4,3,4}` cells is the discrete arithmetic subgroup `O⁺(4,1; ℤ[√2])`, with continuous `SO(4,1)` recovered as a macroscopic hyperbolic limit (matching `1.9`). |
| 1.14 | `SO(3,2)` | Compatible | `Vibe.BulkToHorosphereProjection` | Appears only through discrete `AdS₄/CFT₃` Breitenlohner-Freedman scaling analogies. No continuous `SO(3,2)` dynamics built. |
| 1.15 | `SO(4,2)` | Compatible | `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Conformal symmetry is broken explicitly by lattice spacing `a` and mass scales. Used only as a UV calibration reference. |
| 1.16 | `Spin(3)` | Constructed | `Vibe.Base.BinaryTetrahedral`, `Vibe.FlavorAndHiggsClosure`, `Vibe.ChiralWalkAndCurvedHorizon` | Realized via Hurwitz `2T = SL(2, 3)` double cover with `ρ₂(−1) = −I₂`. Bare qutrits fail by `3^k` determinant parity. |
| 1.17 | `Spin(4)` | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Explicit unitary `Spin(4)` edge connections on curved `{3,4,3,4}` and `2T_L ∘ 2T_R < SO(4)`. |
| 1.18 | `Spin(3,1)` | Constructed | `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Realized through `SL(2, ℂ)` double cover in Lorentzian EPRL spin-foam vertices. |
| 1.19 | `SL(2, ℂ)` | Constructed | `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Exact unitary principal-series Casimirs and 4-rapidity BDFGH saddle-point vertex integrals on `Δ₃`. |
| 1.20 | `SL(N, ℂ)` | Compatible | `Vibe.ModularFlavorHiggs` | Only `N = 2` (`SL(2, ℂ)` and discrete `SL(2, ℤ)` modular flavor) is constructed. Higher `N` is not used. |
| 1.21 | `Sp(2N, ℝ)` | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.CircuitLevelQutritSingleShotAndFloquet`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Exact symplectic integrators `M† Ω M = Ω` on real HMC/QCA spaces plus finite `Sp(2k, 𝔽₃)` on ternary codes. |
| 1.22 | Poincaré group `ISO(3,1)` | Emergent | `Vibe.LorentzPoincare`, `Vibe.LorentzBoost`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Affine `iso(3,1)` algebra and moving-clock dilation/contraction hold in the `D₄` IR limit, conditional on resolving `B-41`. |
| 1.23 | Galilean group | Emergent | `Vibe.BellVacuumAtomic`, `Vibe.DiscreteToContinuousHomomorphism`, `test/verify/many-electron-bcs-hydro.ts` | Recovered in the `v / c ≪ 1` limit of discrete walks and nonrelativistic atomic/BCS benchmarks. |
| 1.24 | Heisenberg group | Constructed | `Vibe.CyclotomicQutritUniversalGatesAndSurgery`, `Vibe.CircuitLevelQutritSingleShotAndFloquet` | Exact discrete ternary Weyl-Heisenberg algebra `X₃, Z₃` over `ℤ[ζ₉]`. Continuum CCR group is an IR limit. |
| 1.25 | Conformal group | Compatible | `Vibe.BulkToHorosphereProjection`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Explicitly broken by the finite cell spacing `a` and physical masses. No 4D conformal dynamics built. |
| 1.26 | Diffeomorphism group `Diff(M)` | Emergent | `Vibe.NonlinearGravityGR`, `Vibe.NonlinearReggeEvaporation`, `Vibe.TensorJacobsonAndHyperbolicBath` | Flat Regge vertex-translation zero modes (`< 2.56 × 10⁻¹⁵`) and curved `O(N⁻⁴)` Bahr-Dittrich restoration. Full continuum `Diff(M)` open (`FP-01`). |
| 1.27 | `ℤ₂` | Derived | `Vibe.Fock.NineRoleState`, `Vibe.Chirality`, `Vibe.StandardModelCore` | Native bare `ℤ₂²¹⁶` line-parity, `C`/`P`/`T` involutions, matter parity, and 3D CKR flux attachment. |
| 1.28 | `ℤₙ` | Derived | `Vibe.Tone`, `Vibe.Algebra`, `Vibe.StandardModelMathlib`, `Vibe.ModularFlavorHiggs` | Native `ℤ₃` signed tones, `ℤ₆` SM center quotient, and `ℤ₉` / `ℤ₁₈` cyclotomic phase groups. |
| 1.29 | Symmetric group `Sₙ` | Derived | `Vibe.Chirality`, `Vibe.Quantum`, `Vibe.BornAndZeno`, `Vibe.HyperbolicInteractionNetsAndPebbling` | Native `S₃` triality in `W(F₄)`, `S₄` and `S_M` envariance, `S₅` 4-simplex permutations, and `S₆` tree embeddings. |
| 1.30 | Braid group `Bₙ` | Constructed | `Vibe.TracklessAndSpectralClosure`, `test/verify/walker-wang-anomaly-inflow.ts` | Exact `B₃` matrix braid representation and 2+1D chiral `SU(3)₁` boundary braiding `ω⁻¹`. |

---

## Section 2: Unification and Exceptional Groups

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 2.1 | `SU(5)` (minimal) | Incompatible | `Vibe.PhysicsWallsAndIdentifiability`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Minimal non-SUSY `SU(5)` predicts proton decay `7.14 × 10²³ yr`, ruled out against Super-Kamiokande `> 2.4 × 10³⁴ yr`. |
| 2.2 | `Spin(10)` / `SO(10)` | Constructed | `Vibe.Base.Spin10`, `Vibe.Gauge`, `Vibe.StandardModelCore`, `Vibe.FlavorAndHiggsClosure`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Exact 16-Weyl spinor anomaly cancellation, `3/8` normalization, 2-loop unification, and `592`-dim Higgs Hessian. Not derived from bare `U`. |
| 2.3 | Pati-Salam `SU(4) × SU(2)_L × SU(2)_R` | Constructed | `Vibe.Gauge`, `Vibe.StandardModelPrecision`, `Vibe.CrossSectorLocksAndQCAFoundations`, `Vibe.PhysicsWallsAndIdentifiability` | Locks `M_PS = 1.436 × 10¹¹ GeV` across 2-loop RGE, Type-I seesaw, and 2-flavor leptogenesis, with `3B + L` tree-level proton stability. |
| 2.4 | `G₂` | Compatible | `Vibe.HurwitzCompositionAlgebra`, `Vibe.BreakthroughAlgebra` | Automorphism group of `𝕆` and subgroup of `Spin(7)` fixing a spinor. Not built as a dynamical gauge group. |
| 2.5 | `F₄` | Compatible | `Vibe.Chirality`, `Vibe.HolographicCode`, `Vibe.FullSymmetryAndMinState` | Its discrete Weyl group `W(F₄)` (order `1,152`) is Derived on the 24-cell. Continuous Lie group `F₄` is not used dynamically. |
| 2.6 | `E₆` | Compatible | `Vibe.Base.Spin10` | Algebraically contains `Spin(10) × U(1)`. Not constructed or required in `vibe`. |
| 2.7 | `E₇` | Compatible | None | Consistent as an external algebraic extension. Not constructed in the repository. |
| 2.8 | `E₈` | Constructed | `Vibe.HyperbolicSystoleAndSubstrates`, `Vibe.D4LatticeQuantizationAndHyperbolicRouting`, `Vibe.LatticeQuantizationAndHyperbolicCrypto` | Exact `E₈` root lattice, spherical 7-design, and Conway-Sloane quantization proved in Lean. Continuous `E₈` gauge theory not built. |
| 2.9 | `E₈ × E₈` | Incompatible | `Vibe.Uniqueness4D` | 10D heterotic string gauge group conflicts with proved 4D `{3,4,3,4}` uniqueness and `vibe`'s non-SUSY architecture. |
| 2.10 | `Spin(32)/ℤ₂` | Incompatible | `Vibe.Uniqueness4D` | 10D Type-I / heterotic string gauge group conflicts with 4D `{3,4,3,4}` uniqueness and non-SUSY minimal axioms. |
| 2.11 | `G_SM = (SU(3) × SU(2) × U(1))/ℤ₆` | Constructed | `Vibe.Base.Spin10`, `Vibe.StandardModelCore`, `Vibe.StandardModelMathlib`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | Exact `ℤ₆` center quotient, 16-Weyl charges, and finite-prototype gauge links verified. Unifying continuous `G_SM` into bare `U` remains open (`VR-01`). |

---

## Section 3: Mathematical Spaces and Structures

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 3.1 | Hilbert space | Derived | `Vibe.FockBeat`, `Vibe.Fock.NineRoleState`, `Vibe.OsterwalderSchraderContinuumMassGap` | Exact finite-support Fock Hilbert space over `ℤ[ζ₉][1/6]` plus OS quotient `V / N_K`. |
| 3.2 | Projective Hilbert space | Derived | `Vibe.BornAndZeno`, `Vibe.BornMeasureUniqueness3434` | Global `ℤ₆` and unit-modulus phase invariance on rays proved in Lean. |
| 3.3 | Fock space | Derived | `Vibe.Fock.State`, `Vibe.Fock.NineRoleState`, `Vibe.FockBeat` | Native multi-vibe finite-support Fock space over infinite `{3,4,3,4}`. |
| 3.4 | Rigged Hilbert space (Gelfand triple) | Unresolved | None | No continuous-spectrum distributional triple `Φ ⊂ ℋ ⊂ Φ*` is formalized. |
| 3.5 | Minkowski spacetime `ℝ^{3,1}` | Emergent | `Vibe.LorentzPoincare`, `Vibe.LorentzBoost`, `Vibe.CausalFoliation` | Emergent IR kinematics on Symanzik `D₄` slices, conditional on resolving fixed-clock crisis `B-41`. |
| 3.6 | Euclidean spacetime `ℝ⁴` / `D₄` | Constructed | `Vibe.Base.D4Roots`, `Vibe.BulkToHorosphereProjection`, `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory` | Exact 4D `D₄` Euclidean lattice and `{4,3,4}` flat 3D horospheres. |
| 3.7 | Phase space | Constructed | `Vibe.HolographicCode`, `Vibe.CircuitLevelQutritSingleShotAndFloquet`, `Vibe.DynSMGAndQCD` | Discrete `GF(3)` symplectic phase space and continuous HMC canonical phase space. |
| 3.8 | Symplectic manifold | Constructed | `Vibe.HolographicCodeExt`, `Vibe.DynSMGAndQCD`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Exact symplectic Darboux bases and `M† Ω M = Ω` integrators. |
| 3.9 | Configuration space | Derived | `Vibe.Tone`, `Vibe.Rule`, `Vibe.D4MassGap` | Native 24-slot ternary `DockState` configurations and lattice link manifolds. |
| 3.10 | Moduli space | Compatible | `Vibe.ModularFlavorHiggs`, `Vibe.WilsonFlowJacobianAndPolchinskiLSI` | Upper half-plane `SL(2, ℤ)` modular `τ` space and 24-cell gauge-orbit space. General instanton moduli spaces not built. |
| 3.11 | Momentum space | Constructed | `Vibe.LineScattering`, `Vibe.StandardModelPrecision`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Exact 1D Bloch momentum and 4D `D₄*` dual Brillouin torus. |
| 3.12 | Tensor product space | Derived | `Vibe.FockBeat`, `Vibe.HolographicCodeExt`, `Vibe.Quantum` | Native multi-dock and multi-qutrit Kronecker product spaces. |
| 3.13 | Principal bundle | Constructed | `Vibe.ParityUniqueness`, `Vibe.CurvedHoneycombDiracWalk`, `Vibe.DynamicalGauge3D4DSU3` | Discrete `G`-torsor chart independence and lattice edge-connection bundles. |
| 3.14 | Vector bundle | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Discrete matter sections transforming under `Q₈`, `2T`, `Δ(27)`, and `Spin(10)` fibers. |
| 3.15 | Spinor bundle | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.ChiralWalkAndCurvedHorizon` | Explicit `Spin(4)` and `Spin(4,1)` double-cover spinor transport on `{3,4,3,4}`. |
| 3.16 | Fiber bundle | Constructed | `Vibe.MorseFibrationAndSubgroupDistillation3434`, `Vibe.VirtualS1FibrationAndQuantumPushforward3434` | Explicit virtual `S¹` fibration `M_512 → S¹`, Bestvina-Brady Morse links, and discrete bundles. |
| 3.17 | Grassmann algebra | Unresolved | `Vibe.StandardModelCore`, `Vibe.DynamicalFermionGaugeBinding`, `Vibe.ChiralGaugeSMG4D` | Discrete CAR `{c, c†} = 1`, Jordan-Wigner, and 3D CKR operators realize Clifford algebras rather than a nilpotent exterior Grassmann algebra (`θ² = 0`) with Berezin integration (matching `8.10`). |
| 3.18 | Clifford algebra | Constructed | `Vibe.HurwitzCompositionAlgebra`, `Vibe.CurvedHoneycombDiracWalk`, `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory` | Machine-checked `Cl(4)`, real Clifford dimension pinching, and `SO(5)` QLM Clifford algebra. |
| 3.19 | Lie algebra | Constructed | `Vibe.LorentzPoincare`, `Vibe.StandardModelCore`, `Vibe.DynamicalGauge3D4DSU3`, `Vibe.FoundationalKernelClosure` | Explicit `so(3,1)`, `iso(3,1)`, `so(5)`, `su(3)`, and `su(9)` commutators and Lie closures. |
| 3.20 | Universal enveloping algebra | Compatible | `Vibe.BreakthroughAlgebra`, `Vibe.DynamicalGauge3D4DSU3` | Used implicitly via quadratic Casimir operators. General PBW `U(𝔤)` algebra not formalized. |
| 3.21 | Weyl algebra | Constructed | `Vibe.CyclotomicQutritUniversalGatesAndSurgery`, `Vibe.CircuitLevelQutritSingleShotAndFloquet` | Exact finite ternary Weyl-Heisenberg algebra over `ℤ[ζ₉]`. Continuum CCR Weyl algebra is emergent. |
| 3.22 | `C*`-algebra | Compatible | `Vibe.Algebra`, `Vibe.HolographicCodeExt` | Finite matrix `StarCommRing` algebras proved. Infinite-volume quasi-local AF `C*`-algebras and GNS construction not formalized. |
| 3.23 | Von Neumann algebra | Compatible | `test/verify/null-cone-bf-holography-hardware.ts` | Finite Type I algebra-center sweep audited on `B₁`. Infinite Type III₁ local QFT factors remain Unresolved (Package QFT-4). |
| 3.24 | Hopf algebra | Unresolved | None | No Hopf algebra, coproduct, antipode, or quantum group `U_q(𝔤)` is formalized in the repository. |
| 3.25 | Jordan algebra | Unresolved | `Vibe.HurwitzCompositionAlgebra` | Octonions `𝕆` are constructed, while exceptional Jordan algebras `J₃(𝕆)` are not formalized. |
| 3.26 | Exterior algebra | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.BreakthroughAlgebra`, `Vibe.CompactHyperbolic4DQLDPC` | Discrete exterior calculus, 5-term `∂` chain complexes, and 14-term `Spin(7)` Cayley 4-form. |
| 3.27 | Division algebras `ℝ, ℂ, ℍ, 𝕆` | Constructed | `Vibe.HurwitzCompositionAlgebra`, `Vibe.Countermodels` | Complete Hurwitz `1, 2, 4, 8` classification and explicit norm-multiplicativity witnesses proved in Lean. |

---

## Section 4: Representation Theory

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 4.1 | Irreducible representations | Constructed | `Vibe.StandardModelCore`, `Vibe.StandardModelMathlib`, `Vibe.Chirality` | Explicit irreps for `2T_R`, `ASL(2,3)`, `O_h`, `W(F₄)`, and `Spin(10)`. |
| 4.2 | Reducible and completely reducible reps | Constructed | `Vibe.HolographicCode`, `Vibe.StandardModelCore` | Explicit decompositions `R_8 ⊕ R_4`, `1 ⊕ 8`, and `3_frame = A_{1g} ⊕ E_g`. |
| 4.3 | Unitary representations | Derived | `Vibe.FockBeat`, `Vibe.Rule`, `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB` | Exact finite unitary evolutions on bare `U` plus `SL(2, ℂ)` unitary principal-series Casimirs. |
| 4.4 | Projective representations | Constructed | `Vibe.MagneticChernHallAndHuskLandau3434`, `Vibe.CyclotomicQutritUniversalGatesAndSurgery` | Exact magnetic translations `T_x T_y = e^{i 2π p/q} T_y T_x`, Weyl-Heisenberg `X₃ Z₃ = ω Z₃ X₃`, and `2T` double cover. |
| 4.5 | Fundamental / defining representation | Constructed | `Vibe.DynamicalGauge3D4DSU3`, `Vibe.CurvedOverlapAndSU3UnifiedQCA`, `Vibe.Base.D4Roots` | Explicit `3` of `SU(3)` / `Δ(27)`, `2` of `SU(2)` / `2T`, and `4` of `SO(4)`. |
| 4.6 | Antifundamental / conjugate representation | Constructed | `Vibe.Tone`, `Vibe.DynamicalGauge3D4DSU3` | Exact tone conjugation `conjDock` and `3̄` antiquark rishon representations. |
| 4.7 | Adjoint representation | Constructed | `Vibe.WilsonFlowJacobianAndPolchinskiLSI`, `Vibe.Gauge`, `Vibe.DynamicalGauge3D4DSU3` | Exact Maurer-Cartan `ad_g`, `8` of `SU(3)`, and `45` of `Spin(10)`. |
| 4.8 | Spinor representations (Weyl, Dirac, Majorana) | Constructed | `Vibe.Base.Spin10`, `Vibe.CurvedHoneycombDiracWalk`, `Vibe.DynSMGAndQCD` | All three spinor types constructed explicitly (`16` Weyl, 4-component curved Dirac, 8-Majorana `Spin(7)`). |
| 4.9 | Tensor representations | Constructed | `Vibe.Base.D4Roots`, `Vibe.PlebanskiDarkFlux`, `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory` | Exact rank-2/rank-4 `W(F₄)` tensors, Plebanski bivectors, and linearized spin-2 metric perturbations. |
| 4.10 | Symmetric and antisymmetric powers | Constructed | `Vibe.CyclotomicBoundStatesAndCompactonThreshold`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Universal `Sym^k` multi-body states and `ε_{abc}` antisymmetric 3-quark baryon singlets. |
| 4.11 | Singlet / trivial representation | Constructed | `Vibe.DynamicalGauge3D4DSU3`, `Vibe.DynamicalFermionGaugeBinding` | Explicit gauge-invariant meson, baryon, and spin-network singlet sectors. |
| 4.12 | Doublets, triplets, and higher multiplets | Constructed | `Vibe.CurvedOverlapGravityAndDelta3EPRL`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Explicit `2T` doublets, `Δ(27)` triplets, and `Spin(10)` `10_H / 45_H / 126_H / 210_H` scalar multiplets. |
| 4.13 | Tensor product decompositions / Clebsch-Gordan | Constructed | `Vibe.D4MassGap`, `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`, `test/verify/asymmetric-lorentzian-eprl-and-backreacting-ltb.ts` | Exact BigInt `SU(2)` `3j / 6j / 9j / {15j}` Racah symbols and `A₂` Pieri branching. |
| 4.14 | Schur's lemma | Constructed | `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`, `Vibe.CanonicalUVRule` | `W(F₄)` rank-2 and rank-4 irreducible tensor collapse forcing isotropic scalar multiples. |
| 4.15 | Peter-Weyl theorem | Constructed | `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`, `Vibe.WilsonFlowJacobianAndPolchinskiLSI` | Finite-spin `L²(SU(2))` dual Peter-Weyl `6j` ED and `S³` harmonic expansion. Infinite-spin continuum `L²(SU(3))` boundary remains open. |
| 4.16 | Characters and orthogonality relations | Constructed | `Vibe.StandardModelMathlib`, `Vibe.BoundarylessHyperbolic4Manifolds3434`, `Vibe.D4MassGap` | Exact `2T_R` 7-irrep character table, `M_64` characters, and `SU(2)`/`SU(3)` character expansions. |
| 4.17 | Weights, roots, and Dynkin diagrams | Constructed | `Vibe.Base.MathlibBridges`, `Vibe.Base.D4Roots`, `Vibe.InducedCouplingAndDiscreteFlavor3434` | Mathlib `RootPairing` / `IsRootSystem` for `D₄`, `A₂` weights, and `Spin(10)` Dynkin indices. |
| 4.18 | Highest-weight representations | Constructed | `Vibe.D4MassGapExt` | Explicit `A₂` `(p, q)` Weyl dimensions and Casimir branching up to `K ≤ 2`. |
| 4.19 | Casimir operators | Constructed | `Vibe.BreakthroughAlgebra`, `Vibe.DynamicalGauge3D4DSU3`, `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB` | Exact `su(3)` `C₂ = 4/3`, `su(9)` Casimir, and `SL(2, ℂ)` principal-series Casimirs. |
| 4.20 | Induced reps and Wigner little-group classification | Unresolved | None | Continuous Poincaré little groups (`SO(3)` massive, `ISO(2)` massless) and Wigner `(m, s)` irrep classification are not formalized. |
| 4.21 | Double covers and spin lifts | Constructed | `Vibe.Base.BinaryTetrahedral`, `Vibe.ChiralWalkAndCurvedHorizon`, `Vibe.CurvedHoneycombDiracWalk` | Explicit `2T → A₄`, `Spin(4) → SO(4)`, and `SL(2, ℂ) → SO⁺(3,1)` lifts. |
| 4.22 | Real, complex, and pseudoreal representations | Constructed | `Vibe.Base.Spin10`, `Vibe.FlavorAndHiggsClosure` | Explicit separation of pseudoreal `Q₈`/`2T` spin-`1/2`, chiral complex `16`, and real `10_H`. |
| 4.23 | Anomaly coefficients and cubic Dynkin indices | Constructed | `Vibe.Base.Spin10`, `Vibe.StandardModelCore` | Exact integer anomaly trace sums across all 16 Weyl states vs 15-state obstruction. |
| 4.24 | Outer automorphisms and triality | Derived | `Vibe.Chirality`, `Vibe.StandardModelMathlib`, `Vibe.HolographicCode` | `D₄` outer triality `S₃` inside `W(F₄) = W(D₄) ⋊ S₃` follows directly from the 24-cell geometry. |
| 4.25 | Modular tensor categories and fusion rings | Constructed | `test/verify/walker-wang-anomaly-inflow.ts` | Exact `ℤ[ω]` `SU(3)₁` MTC `S/T` matrices, Verlinde fusion, Gauss sum, and Witt order 4. |

---

## Section 5: Fundamental Equations

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 5.1 | Schrödinger equation | Emergent | `Vibe.BellVacuumAtomic`, `Vibe.CertifiedB17YangMillsAndWittenSchrodinger`, `test/verify/many-electron-bcs-hydro.ts` | Nonrelativistic walk limit, atomic Kohn-Sham/HF, and `L²(Haar)` Witten-Schrödinger ground-state transform. |
| 5.2 | Heisenberg equation of motion | Derived | `Vibe.FockBeat`, `test/verify/otoc-second-law-exchange-signatures.ts` | Exact discrete unitary operator evolution `A(t) = U†^t A U^t` and OTOC commutators. |
| 5.3 | Dirac equation | Emergent | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.ChiralWalkAndCurvedHorizon`, `Vibe.ChiralGaugeSMG4D` | Coined Dirac walks, curved `Spin(4,1)` Dirac walk, and 4D `D₄` Neuberger overlap Dirac operator. |
| 5.4 | Klein-Gordon equation | Emergent | `Vibe.DiscreteToContinuousHomomorphism`, `Vibe.LorentzPoincare` | Exact `O(a⁴)` `D₄` pseudo-differential and Symanzik scalar dispersion limit. |
| 5.5 | Weyl equation | Emergent | `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG` | Chiral `P_L / P_R` domain-wall zero modes on 5D `D₄*` slabs. Unquenched non-Abelian chiral coupling remains open (`FP-04`). |
| 5.6 | Majorana equation | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.ModularFlavorHiggs` | 8-Majorana `Spin(7)` SMG Hamiltonian and heavy right-handed Majorana Type-I seesaw mass terms. |
| 5.7 | Maxwell's equations | Emergent | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.BareUMultiBodySpin1`, `test/verify/sm-qed-atomic-g2.ts` | Discrete octahedral `GF(3)`/`ℤ_N → U(1)` Bianchi + Gauss laws and 3D transverse `c = 1` curl-curl dispersion. |
| 5.8 | Yang-Mills equations | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.DynamicalGauge3D4DSU3`, `Vibe.WilsonFlowJacobianAndPolchinskiLSI` | 4D `D₄` lattice Wilson-plaquette equations, non-Abelian Bianchi, and Wilson-flow gradient ODE. |
| 5.9 | Proca equation | Constructed | `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Massive vector dispersion in linearized Stueckelberg/Anderson-Higgs QCA and string-net Proca mass. |
| 5.10 | Rarita-Schwinger equation | Incompatible | `Vibe.Uniqueness4D` | Spin-`3/2` gravitino dynamics requires local supersymmetry / supergravity, excluded by `vibe`'s non-SUSY architecture. |
| 5.11 | Pauli equation | Emergent | `Vibe.MagneticChernHallAndHuskLandau3434`, `test/verify/spin-orbit-bands-magnetism-d4.ts` | Nonrelativistic magnetic Landau levels and spin-orbit band splitting on `D₄` / `{4,3,4}` slices. |
| 5.12 | Euler-Lagrange equations | Constructed | `Vibe.NonlinearGravityGR`, `Vibe.NonlinearReggeEvaporation` | Discrete variational Regge Schläfli equations and minisuperspace Schwarzschild extremization. |
| 5.13 | Hamilton's equations | Constructed | `Vibe.DynSMGAndQCD`, `test/verify/asymmetric-lorentzian-eprl-and-backreacting-ltb.ts` | Symplectic HMC Leapfrog/Omelyan-2MN equations and 16-simplex Lorentzian tent evolution. |
| 5.14 | Lindblad master equation | Constructed | `Vibe.VirtualS1FibrationAndQuantumPushforward3434`, `test/verify/collapse-bounds-3d-sphaleron.ts` | Open-sink CPTP Kraus maps and Diósi-Penrose master equation. Microscopic Markovian derivation from bare `{3,4,3,4}` open (`B-22`). |
| 5.15 | Von Neumann equation | Derived | `Vibe.FockBeat`, `Vibe.DynamicalHorizonEntropySink` | Exact unitary density-matrix evolution `ρ(t) = U^t ρ(0) U†^t` on finite-support Fock space. |
| 5.16 | Dyson-Schwinger equations | Constructed | `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`, `Vibe.ChiralGaugeSMGAndNonPertLorentz` | Rainbow-ladder 4D Euclidean `D₄` Yukawa-QED fixed points. Vertex-corrected Lorentzian DSE tower remains open. |
| 5.17 | Bethe-Salpeter equation | Unresolved | None | No relativistic 4-momentum Bethe-Salpeter bound-state integral equation is formalized or solved. |
| 5.18 | Callan-Symanzik equation | Unresolved | `Vibe.ModularFlavorHiggs`, `Vibe.PhysicsWallsAndIdentifiability` | Numerical 2-loop β-function RGEs exist, while the full Callan-Symanzik PDE for renormalized `n`-point functions is not formalized. |
| 5.19 | Boltzmann equation | Constructed | `Vibe.FoliationFreeQCAAndRealDataFrontiers`, `Vibe.DiscreteToContinuousHomomorphism`, `test/verify/many-electron-bcs-hydro.ts` | Coupled 2-flavor (`τ + ⊥`) stiff leptogenesis Boltzmann ODEs and `D4Q25` lattice-Boltzmann hydrodynamics. |
| 5.20 | Gross-Pitaevskii equation | Unresolved | `test/verify/many-electron-bcs-hydro.ts` | Fermionic BCS Bogoliubov-de Gennes is verified, while bosonic nonlinear Gross-Pitaevskii BEC dynamics is not built. |
| 5.21 | Wheeler-DeWitt equation | Unresolved | None | Canonical `Ĥ |Ψ⟩ = 0` Hamiltonian-constraint quantization is not formalized (`vibe` uses unitary beats, Regge, and spin foams). |
| 5.22 | Einstein field equations | Emergent | `Vibe.TensorJacobsonAndHyperbolicBath`, `Vibe.NonlinearGravityGR`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Linearized `G_μν = 8π G_eff T_μν` (conditional on `B-41` and modularity) plus Schwarzschild/Kerr/FLRW solutions. Nonlinear GR from bare `U` open (`FP-01`). |

---

## Section 6: Quantum Mechanical Foundations

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 6.1 | Superposition principle | Derived | `Vibe.FockBeat`, `Vibe.Quantum` | Exact linear superposition over `ℤ[ζ₉][1/6]` holds on all bare states. |
| 6.2 | Unitary time evolution | Derived | `Vibe.Rule`, `Vibe.FockBeat`, `Vibe.Fock.NineRoleState` | Exact all-time `U†^t U^t = I` reversibility proved in Lean. |
| 6.3 | Born rule `P = |⟨ψ|φ⟩|²` | Compatible | `Vibe.BornAndZeno`, `Vibe.BornMeasureUniqueness3434`, `Vibe.CyclotomicBornSubgroupAndEinselection3434` | `q = 2` uniqueness under orthogonal additivity + envariance + Chernoff proved. Operational sampling stays an explicit axiom (`Key 8`, `FP-07`). |
| 6.4 | Observables as Hermitian operators | Derived | `Vibe.FockBeat`, `Vibe.Quantum` | Finite-dimensional Hermitian projectors and observables over `ℤ[ζ₉][1/6]`. |
| 6.5 | Eigenvalues and spectral decomposition | Constructed | `Vibe.MultiAxisCompactonClosure`, `Vibe.FoundationalKernelClosure` | Exact `W(F₄)` Bose-Mesner idempotents, Szegedy spectral bounds, and finite-dimensional eigensolvers. |
| 6.6 | Commutation relations and incompatibility | Derived | `Vibe.FockBeat`, `Vibe.CyclotomicQutritUniversalGatesAndSurgery` | Exact `[K, M_pair] = 0`, non-commuting beat layers, and `X₃ Z₃ = ω Z₃ X₃`. |
| 6.7 | Heisenberg uncertainty principle | Compatible | `Vibe.DiscreteToContinuousHomomorphism`, `note/open/field-content-and-gaps.md` | Follows from `D₄` bandlimited Fourier duality. Dynamic wavepacket saturation on bare `U` remains open. |
| 6.8 | Robertson-Schrödinger uncertainty relation | Compatible | `Vibe.OsterwalderSchraderContinuumMassGap` | Algebraic consequence of Hilbert-space Cauchy-Schwarz. Not stated as a dedicated Lean theorem. |
| 6.9 | Energy-time uncertainty and speed limits | Derived | `Vibe.FockBeat`, `Vibe.CausalFoliation` | Exact 1-hop Lieb-Robinson light cone bounds signal propagation at `c = 1` cell/beat. |
| 6.10 | Measurement and wave-function collapse | Unresolved | `Vibe.BornAndZeno`, `test/verify/collapse-bounds-3d-sphaleron.ts` | Single-outcome actualization is open (`FP-07`), with Wigner-von Neumann / Gisin-Polchinski no-gos and CSL/GRW/DP lab bounds. |
| 6.11 | Projection postulate / Lüders rule | Compatible | `Vibe.BornMeasureUniqueness3434` | Retained operationally as `Key 8` rather than derived from linear unitary beats. |
| 6.12 | POVMs | Compatible | `Vibe.AutonomousLocal4DQEC`, `Vibe.VirtualS1FibrationAndQuantumPushforward3434` | Supported via Stinespring dilations and Kraus operators. No standalone Naimark-dilation module. |
| 6.13 | Density matrices and mixed states | Derived | `Vibe.BellVacuumAtomic`, `Vibe.DynamicalHorizonEntropySink`, `Vibe.ExperientialUnityBoundary` | Partial traces, purity `Tr(ρ²)`, and finite-dimensional Gibbs states proved directly. |
| 6.14 | Quantum channels (CPTP / Kraus) | Constructed | `Vibe.AutonomousLocal4DQEC`, `Vibe.VirtualS1FibrationAndQuantumPushforward3434` | Exact Stinespring autonomous QEC channels and Kraus retraction semigroups. |
| 6.15 | Quantum entanglement | Derived | `Vibe.BellVacuumAtomic`, `Vibe.CrossSectorLocksAndQCAFoundations`, `Vibe.DynamicalFermionGaugeBinding` | Bipartite/multipartite entanglement, CKW 3-tangle monogamy, and dynamical matter-gauge entanglement. |
| 6.16 | Entanglement entropy and von Neumann entropy | Derived | `Vibe.ExperientialUnityBoundary`, `Vibe.DehnFillingSystoleAndSU3Margin` | Exact `S_vN`, SSA quantum laminarity, and flat area-law vs hyperbolic Cheeger scaling. |
| 6.17 | Decoherence and einselection | Constructed | `Vibe.CyclotomicBornSubgroupAndEinselection3434`, `Vibe.BellVacuumAtomic` | `M`-dock unitary einselection `|ρ_01(M)| = |γ|^M |ρ_01(0)|` and `1+10`-qubit Quantum Darwinism plateau. |
| 6.18 | Bell's theorem and CHSH nonlocality | Constructed | `Vibe.BornAndZeno`, `Vibe.CanonicalUnifiedQCA`, `Vibe.Open3DGaugeQCAAndCollimatedBell` | Classical `|S| ≤ 2` vs waveguide (`2.8284`), 1D doublon (`2.7569`), and link-bearing QCA violations. Bare 3D+ unconditioned Bell open (`VR-04`). |
| 6.19 | No-signaling theorem | Derived | `Vibe.BellVacuumAtomic`, `Vibe.CausalFoliation`, `Vibe.FreeWillArchitectures3434` | Exact partial-trace invariance under distant local unitaries and 1-hop spacelike commutation. |
| 6.20 | No-cloning and no-deleting theorems | Derived | `Vibe.FockBeat`, `Vibe.NoContraction` | Direct consequence of exact linear unitarity and bijectivity on finite-support Fock space. |
| 6.21 | Kochen-Specker contextuality | Compatible | `Vibe.CyclotomicBornSubgroupAndEinselection3434` | Implied by `ℝ³` Gleason frame-function uniqueness for `d ≥ 3`. No standalone 18-vector KS witness formalized. |
| 6.22 | Quantum Zeno effect | Derived | `Vibe.BornAndZeno`, `test/verify/open-line-bell-zeno-born-counting.ts` | Exact Bernoulli Zeno survival freezing proved on bare-`U` coins. |
| 6.23 | Quantum interference (Mach-Zehnder / HOM) | Derived | `Vibe.Quantum`, `Vibe.CrossSectorLocksAndQCAFoundations` | Exact `6 × 6` beamsplitter, Mach-Zehnder recombination, and Hong-Ou-Mandel destructive bunching. |
| 6.24 | Quantum tunneling and evanescent waves | Constructed | `Vibe.LineScattering`, `test/verify/finite-range-chiral-wall.ts` | Exact discrete evanescent law `cosh κ = cos ω / cos m`, Klein step penetration, and `< 10⁻²⁵` chiral domain wall. |
| 6.25 | Berry / geometric phase | Constructed | `Vibe.MagneticChernHallAndHuskLandau3434`, `Vibe.DynamicalQECAndGaugeClosure` | FHS Brillouin-torus Berry curvature, integer Chern numbers, and `GF(3)` plaquette holonomies. |
| 6.26 | Aharonov-Bohm effect | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.StandardModelPrecision` | Exact `2π/3` octahedral `GF(3)` flux-tube interference shift and `2π`-periodic `U(1)` ring walks. |
| 6.27 | Identical particles and exchange symmetry | Constructed | `Vibe.LineScattering`, `Vibe.StandardModelCore`, `Vibe.FlavorAndHiggsClosure` | 1D Yang R-matrix `S = −1`, 3D CKR `Z₂` fermionic exchange `−1`, and `Sym^k` bosonic sectors. |
| 6.28 | Pauli exclusion principle | Constructed | `Vibe.StandardModelCore`, `Vibe.DynamicalFermionGaugeBinding`, `test/verify/many-electron-bcs-hydro.ts` | 1-tone-per-slot bare exclusion, 3D CKR anticommuting fermions, and `2 n²` atomic aufbau shells. |
| 6.29 | Feynman path integral | Constructed | `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Discrete Euclidean lattice partition functions and Lorentzian spin-foam sums. Continuum measure remains open. |
| 6.30 | Canonical quantization | Constructed | `Vibe.DynamicalFermionGaugeBinding`, `Vibe.CircuitLevelQutritSingleShotAndFloquet` | Discrete lattice CAR/gauge-link and `GF(3)` symplectic quantization. |
| 6.31 | Second quantization | Derived | `Vibe.Fock.State`, `Vibe.Fock.NineRoleState`, `Vibe.FockBeat` | Native finite-support multi-particle Fock space over `ℤ[ζ₉][1/6]`. |
| 6.32 | Quantum harmonic oscillator | Constructed | `Vibe.BellVacuumAtomic`, `note/open/field-content-and-gaps.md` | Exact period-6 breather harmonic energy ladder (`E = 0, 1/2, 1, 3/2` in `E-FND-0121`) and molecular oscillators. |
| 6.33 | Angular momentum and spin algebra | Constructed | `Vibe.Base.BinaryTetrahedral`, `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl` | Exact `Q₈ < 2T < SU(2)` double cover and Racah `3j / 6j` angular momentum algebra. |
| 6.34 | Perturbation theory (RS / TDPT / Golden Rule) | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `test/verify/sm-ew-decays-fcnc-proton.ts`, `test/verify/many-electron-bcs-hydro.ts` | Rayleigh-Ritz bounds, 1-loop/2-loop `D₄` perturbation theory, and 7-state partial decay widths. |
| 6.35 | Quantum error correction and holographic codes | Constructed | `Vibe.HolographicCodeExt`, `Vibe.CompactHyperbolic4DQLDPC`, `Vibe.CircuitLevelQutritSingleShotAndFloquet` | `[[24,1,8]]₃`, `[[11,1,5]]₃`, `M_Davis`/`M_RA` compact 4D hyperbolic qLDPC, 4D single-shot, and genus-10 Floquet codes. |

---

## Section 7: Field Types

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 7.1 | Spin-`0` scalar (Higgs, radion, inflaton) | Constructed | `Vibe.ModularFlavorHiggs`, `Vibe.CurvedOverlapGravityAndDelta3EPRL`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | `SO(5)/SO(4)` composite Higgs, `Spin(10)` scalar multiplets, Goldberger-Wise radion, and warped scalar dark energy. |
| 7.2 | Spin-`0⁻` pseudoscalar (pion, axion, ALP) | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.ModularFlavorHiggs`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | GMOR pion, `ℤ₁₈`-protected QCD axion, and `ℤ₁₈` ALP cosmic birefringence. |
| 7.3 | Spin-`1/2` Weyl fermion | Constructed | `Vibe.Base.Spin10`, `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG` | `16`-Weyl `Spin(10)/ℤ₆` multiplet and 5D `D₄*` domain-wall zero modes. Unquenched chiral gauging open (`FP-04`). |
| 7.4 | Spin-`1/2` Dirac fermion | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.ChiralWalkAndCurvedHorizon`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | 4D `D₄` Neuberger overlap and curved `{3,4,3,4}` `Spin(4,1)` Dirac walks. |
| 7.5 | Spin-`1/2` Majorana fermion | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.CrossSectorLocksAndQCAFoundations` | 8-Majorana `Spin(7)` SMG cluster and Type-I seesaw heavy `ν_R`. |
| 7.6 | Spin-`1` Abelian gauge vector (`γ`, `Z'`) | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.CosmologyRealDataAndBaryogenesis` | Octahedral `GF(3)`/`ℤ_N → U(1)` QCA, 2-loop `D₄*` QED, and inelastic `U(1)_{B-L}` `Z'`. |
| 7.7 | Spin-`1` non-Abelian gauge vector (`g, W^±, Z⁰`) | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.CurvedOverlapAndSU3UnifiedQCA`, `Vibe.CanonicalUnifiedQCA` | `D₄` `SU(2)`/`SU(3)` lattice YM and `Δ(27) × 2T` `U_*^{3×2}` prototype. Bare 0-link spin-1 is proved Impossible (`ℤ₂²¹⁶`). |
| 7.8 | Spin-`1⁺` axial vector / pseudovector | Compatible | `Vibe.StandardModelPrecision`, `test/verify/sm-qed-atomic-g2.ts` | Axial current `Z_A` and `Z⁰` axial couplings checked at 1-loop/EFT level. No standalone propagating spin-`1⁺` field built. |
| 7.9 | Spin-`3/2` Rarita-Schwinger field (gravitino) | Incompatible | `Vibe.Uniqueness4D` | Requires local supersymmetry / supergravity, excluded by `vibe`'s non-SUSY minimal architecture. |
| 7.10 | Spin-`2` symmetric tensor (graviton, KK graviton) | Emergent | `Vibe.PlebanskiDarkFlux`, `Vibe.NonlinearGravityGR`, `Vibe.LoopLorentzProtectionAndHierarchy` | Unique ghost-free `D₄` spin-2 Einstein-Hilbert ray, 2 physical `+`/`×` helicities, and `4.56 TeV` KK graviton. |
| 7.11 | Higher-spin fields (`s > 2`) | Incompatible | `Vibe.PlebanskiDarkFlux`, `Vibe.Rule` | Massless interacting `s > 2` fields conflict with flat 4D Weinberg-Witten / Coleman-Mandula limits and the 24-port local substrate. |
| 7.12 | Auxiliary / Faddeev-Popov ghost fields | Unresolved | `Vibe.Toric4DMemoryAndDynamicalLinkBell` | 2-form chain complexes exist for 4D QEC, while anticommuting Faddeev-Popov ghosts and Nakanishi-Lautrup auxiliaries are missing. |

---

## Section 8: QFT Machinery

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 8.1 | Local quantum fields / distributions | Compatible | `Vibe.FockBeat`, `Vibe.DynamicalFermionGaugeBinding` | Discrete lattice field operators exist. Continuum tempered operator-valued distributions on `ℝ^{3,1}` are not built. |
| 8.2 | Microcausality | Derived | `Vibe.CausalFoliation`, `Vibe.FockBeat`, `Vibe.StandardModelCore` | Exact 1-hop spacelike commutation on `{3,4,3,4}` plus 3D CKR fermionic anticommutation. |
| 8.3 | Vacuum state and vacuum energy | Constructed | `Vibe.FockBeat`, `Vibe.LorentzYMUnimodularCC` | Bare `|V₁⟩` vacuum stationarity is Derived on `U`, while vacuum-energy shift cancellation relies on the unimodular extension in `Vibe.LorentzYMUnimodularCC` and residual `Λ_int` stays Unresolved at `15.18` (`FP-12`). |
| 8.4 | Creation and annihilation operators | Derived | `Vibe.Fock.State`, `Vibe.DynamicalFermionGaugeBinding` | Native discrete Fock insertion/removal and Jordan-Wigner CAR operators. |
| 8.5 | Normal ordering and Wick's theorem | Compatible | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection` | Applied in 1-loop and 2-loop `D₄*` QED perturbation theory. Not formalized as a general Lean Wick-contraction theorem. |
| 8.6 | Time-ordered products (`T`-products) | Compatible | `Vibe.FockBeat`, `Vibe.CausalFoliation` | Discrete step-ordered products exist. Continuum Lorentzian `T`-products with contact terms are unformalized. |
| 8.7 | Propagators and Green's functions | Constructed | `Vibe.StandardModelPrecision`, `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.WalkInducedGravityAndHorizonEntropy` | Exact 4D `D₄` Euclidean scalar, fermion, and photon propagators plus chordal-vs-logarithmic dispersion bounds. |
| 8.8 | Correlation functions (`n`-point) | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls` | Finite-support 2-point and Euclidean Schwinger functions audited. Interacting Minkowski `N`-point Wightman functions remain open. |
| 8.9 | Generating functionals `Z[J]`, `W[J]`, `Γ[φ]` | Compatible | `Vibe.ModularFlavorHiggs`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Partition functions and 1-loop effective potentials `V_eff` computed. Full Legendre-transform 1PI `Γ[φ]` calculus not formalized. |
| 8.10 | Functional / path integration | Unresolved | `Vibe.D4MassGap`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Finite-lattice Haar and spin-foam sums exist, while continuum functional integration and Berezin Grassmann measures are missing. |
| 8.11 | Interaction picture and Dyson series | Unresolved | None | No perturbative time-ordered Dyson series or Haag's-theorem interaction-picture audit is formalized. |
| 8.12 | Relativistic `S`-matrix (`3+1D`) | Unresolved | `Vibe.LineScattering`, `test/verify/two-body-smatrix-yang-baxter.ts` | Only an exact 1+1D single-line 2-body Yang R-matrix exists. No 3+1D multi-particle relativistic `S`-matrix is built. |
| 8.13 | LSZ reduction formula | Unresolved | None | Completely missing. No on-shell pole amputation bridging lattice correlators to asymptotic scattering amplitudes. |
| 8.14 | Feynman rules and Feynman diagrams | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `test/verify/sm-qed-atomic-g2.ts`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Explicit 1-loop and 4-topology 2-loop `D₄*` QED diagrams (`VP + rainbow + crossed + sunset`) and EW decay diagrams. |
| 8.15 | Tree-level vs loop amplitudes | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.StandardModelPrecision` | Explicit tree, 1-loop, and 2-loop lattice QED and electroweak Sirlin `Δr` radiative corrections. |
| 8.16 | Cross sections and decay widths | Compatible | `test/verify/sm-qed-atomic-g2.ts`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Continuum QED cross sections (Compton, pair annihilation) and 7-state widths (`Z, W, H, t, μ, τ, n`) audited at Tier C EFT level. |
| 8.17 | Optical theorem and unitarity cuts | Unresolved | None | Completely missing. No `2 Im M(i → i) = ∑_f ∫ dΠ_f |M(i → f)|²` or Cutkosky cutting-rule verification exists. |
| 8.18 | Crossing symmetry | Unresolved | None | Completely missing. No `s`/`t`/`u`-channel analytic continuation of relativistic scattering amplitudes is formalized. |
| 8.19 | Dispersion relations / Källén-Lehmann | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.OsterwalderSchraderContinuumMassGap` | Positive Källén-Lehmann spectral representation and OS log-convexity proved. Subtracted `S`-matrix dispersion bounds remain open. |
| 8.20 | Wick rotation and OS reconstruction | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory` | Finite-support OS reflection positivity, `V / N_K`, and `D₄` mirror RP proved. Full `N`-point `D₄` Wilson-plaquette OS RP remains open. |
| 8.21 | Effective Field Theory (EFT) power counting | Constructed | `Vibe.LorentzPoincare`, `Vibe.StandardModelPrecision`, `Vibe.ModularFlavorHiggs` | Dimension-4/5/6 operator suppression, `O(a⁴)` `D₄` Symanzik terms, Weinberg operator, and `d = 6` proton decay. |
| 8.22 | Operator Product Expansion (OPE) | Unresolved | None | Completely missing. No short-distance Wilson coefficients `O_i(x) O_j(0) ~ ∑ C_{ij}^k(x) O_k(0)` are built. |
| 8.23 | Schwinger-Keldysh (in-in / CTP) formalism | Unresolved | None | Completely missing. Real-time nonequilibrium contours and non-amenable `{3,4,3,4}` KMS/FDT dynamics remain open (`B-22`). |
| 8.24 | Matsubara finite-temperature QFT | Constructed | `Vibe.WalkInducedGravityAndHorizonEntropy`, `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory` | Floquet-Matsubara thermal sums, `L_t = 2` deconfinement controls, and 4D toric Glauber thermal baths. |
| 8.25 | Saddle-point / semiclassical expansion | Constructed | `Vibe.CurvedOverlapGravityAndDelta3EPRL`, `Vibe.ModularFlavorHiggs` | 4-rapidity `SL(2, ℂ)` EPRL saddle-point integrals, Hessian Maslov phases, and bounce action `S_B`. |
| 8.26 | Background-field method | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Background gauge-field QCA `U_oct(A)`, Peierls flux coupling, and curved-space Lichnerowicz heat kernels. |
| 8.27 | Heat-kernel / Seeley-DeWitt expansion | Constructed | `Vibe.PlanckLengthMeshRatio`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Exact `a₀, a₁` Seeley-DeWitt coefficients and Sakharov-Visser `N_eff` species classification. |
| 8.28 | Schwinger proper-time / worldline formalism | Compatible | `test/verify/sm-qed-atomic-g2.ts` | Implicit in heat-kernel and Feynman-parameter Schwinger `a_e` integrals. No dedicated worldline QFT engine. |
| 8.29 | Stress-energy tensor and Belinfante improvement | Constructed | `Vibe.TensorJacobsonAndHyperbolicBath` | Linearized `T_μν` and `k^μ T_μν = 0` proved in ten-frame Jacobson bridge. Microscopic Belinfante spin-current improvement on bare `U` open. |
| 8.30 | Noether currents and conserved charges | Constructed | `Vibe.Fock.NineRoleState`, `Vibe.CausalFoliation`, `test/verify/lorentz-3p1d-boost.ts` | Discrete global charges (`Q`, `D`, 18-species, and `ℤ₂²¹⁶` parities) are Derived on bare `U`, while continuous boosted Noether currents (`10⁻¹³`) are Constructed on Symanzik `D₄` (matching `10.1`). |
| 8.31 | Ward-Takahashi identities | Constructed | `Vibe.StandardModelPrecision`, `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.ChiralGaugeSMGAndNonPertLorentz` | Exact discrete `D₄` QED `q_μ Π_{μν} = 0`, 2-loop `SE + vertex + contact = 0`, graviton Ward, and Luttinger-zero Ward identities. |
| 8.32 | Renormalized perturbation theory / counterterms | Constructed | `Vibe.StandardModelPrecision`, `Vibe.PhysicsWallsAndIdentifiability`, `test/verify/sm-qed-atomic-g2.ts` | 1-loop/2-loop `D₄` lattice QED `Z_V = 1`, `Z_A` matching, and Celmaster-Dashen-Gross `Λ`-ratios. |
| 8.33 | Infrared divergences (Bloch-Nordsieck / KLN) | Unresolved | None | Completely missing. No soft-photon / collinear IR-divergence factorization or KLN inclusive cancellation is verified. |
| 8.34 | Ultraviolet regularization | Constructed | `Vibe.CurvedOverlapGravityAndDelta3EPRL`, `Vibe.FullTwoLoopQEDAndLorentzianWickProtection` | Natural lattice UV cutoff `Λ_UV = √(16/3)` on `D₄` plus audited ghost-free Pauli-Villars `M_PV > √(16/3)`. |

---

## Section 9: Gauge Theory

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 9.1 | Local gauge invariance | Constructed | `Vibe.DynamicalQuantumLinkQCA`, `Vibe.DynamicalGauge3D4DSU3`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Exact `[H_dyn, G_v] = 0` and `[U_cov, G_v] = 0` for `ℤ₂, GF(3), U(1), Q₈, 2T, Δ(27), SU(2), SU(3)`. Absent on 0-link bare `U`. |
| 9.2 | Gauge fields / connection 1-forms `A_μ` | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.D4MassGap` | Group-valued lattice edge transporters `U_e` and discrete `GF(3)`/`U(1)` gauge potentials. |
| 9.3 | Covariant derivative `D_μ = ∂_μ + i g A_μ` | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.ChiralWalkAndCurvedHorizon` | Exact Peierls link hopping and `Spin(4)`/`2T` covariant Dirac-walk parallel transport. |
| 9.4 | Field-strength tensor / curvature 2-form `F_μν` | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.DynamicalGauge3D4DSU3` | Exact triangular and square Wilson plaquette holonomies `U_p`. |
| 9.5 | Bianchi identity `D_{[λ} F_{μν]} = 0` | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.DynamicalGauge3D4DSU3`, `Vibe.Open3DGaugeQCAAndCollimatedBell` | Exact 24-cell octahedral `GF(3)` and 3D closed-cube non-Abelian `Q₈ < SU(2)` path-ordered Bianchi identities. |
| 9.6 | Abelian vs non-Abelian gauge theories | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.OsterwalderSchraderContinuumMassGap` | Cleanly separates deconfining 4D `U(1)` Coulomb phase (`σ = 0`, `β_c = 1.0577`) from confining `SU(2)`/`SU(3)`. |
| 9.7 | Yang-Mills action `−(1/4) Tr(F_μν F^μν)` | Constructed | `Vibe.YMSymanzikMC`, `Vibe.D4YangMillsMassGapAnd24CellGauge` | 4D `D₄` triangular Wilson plaquette action with `O(a⁴)` Symanzik continuum accuracy. |
| 9.8 | Gauss's law constraint | Constructed | `Vibe.CanonicalLinkRuleAndAutonomousBell`, `Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA` | Exact vertex Gauss operators commuting with 1D/2D/3D/4D link-bearing QCA and QLM dynamics. |
| 9.9 | Elitzur's theorem | Constructed | `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | Proved finite-lattice `Q₈ < SU(2)` Elitzur vanishing `⟨U_e⟩ = 0` in Lean. |
| 9.10 | Gauge fixing (Coulomb, axial, `R_ξ`) | Constructed | `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, `Vibe.MagneticChernHallAndHuskLandau3434`, `Vibe.PhysicsWallsAndIdentifiability` | 23-link 24-cell spanning-tree axial gauge, 2D/3D Coulomb gauge (`div A ≤ 7.6 × 10⁻¹⁴`), and `R_ξ` matching. |
| 9.11 | Faddeev-Popov determinant and ghosts | Unresolved | None | Completely missing. Lattice constructions avoid covariant gauge fixing, leaving Faddeev-Popov ghosts unformalized. |
| 9.12 | BRST symmetry (`s² = 0`) and cohomology | Unresolved | None | Completely missing. No nilpotent BRST differential `s` or physical-state cohomology `H⁰(s)` is constructed. |
| 9.13 | Slavnov-Taylor identities | Unresolved | None | Completely missing. Only Abelian Ward-Takahashi identities are proved, not non-Abelian Slavnov-Taylor identities. |
| 9.14 | Gribov ambiguity and Gribov horizon | Unresolved | `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | 3D Coulomb gauge fixing is used without Gribov-copy counting or Gribov-Zwanziger horizon analysis. |
| 9.15 | Parallel transport and holonomy | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.DynamicalGauge3D4DSU3` | Exact path-ordered edge products `U_γ` on `D₄` triangles, cubes, and curved `{3,4,3,4}` `C₄` spin loops. |
| 9.16 | Wilson loops (area vs perimeter law) | Constructed | `Vibe.YMSymanzikMC`, `Vibe.D4YangMillsMassGapAnd24CellGauge` | Multi-hit `D₄` static potential, Creutz ratios `χ(R, T)`, and linear string tension `σ` vs screening. |
| 9.17 | `'t Hooft` loops (magnetic disorder operators) | Unresolved | `Vibe.YMContinuumReduction`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | Dual vortices and `ℤ₂` center twists are tested, while formal `'t Hooft` loop operators and Wilson-`'t Hooft` algebra are missing. |
| 9.18 | Polyakov loops and center symmetry | Constructed | `test/verify/d3-d4-block-massgap-3d-balaban.ts`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | Finite-`T` `L_t = 2` `ℤ₂` Polyakov deconfinement control (`12.13×`) and live `⟨P₃⟩` tracking. |
| 9.19 | Confinement and flux tubes | Constructed | `Vibe.D4MassGap`, `Vibe.DynamicalFermionGaugeBinding`, `Vibe.DynamicalGaugeFermionScattering3D` | Strong-coupling confinement, Cornell-Lüscher potential, and string breaking `r_sb = 2m/σ`. Clay continuum proof open (`FP-03`). |
| 9.20 | Asymptotic freedom | Constructed | `Vibe.YMSymanzikMC`, `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.PhysicsWallsAndIdentifiability` | 1-loop/2-loop `b₀`, `51/121` scaling, and `D₄` Celmaster-Dashen-Gross `Λ`-parameter matching. |
| 9.21 | Spontaneous gauge breaking / Higgs mechanism | Constructed | `Vibe.FlavorAndHiggsClosure`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Custodial `SO(5)/SO(4)` Hosotani, linearized Stueckelberg/Anderson-Higgs QCA, and `592`-dim `SO(10)` Higgs Hessian. |
| 9.22 | Goldstone equivalence theorem | Unresolved | None | Completely missing. High-energy equivalence of longitudinal `W_L, Z_L` amplitudes to eaten Goldstones is not formalized. |
| 9.23 | Background gauge invariance | Constructed | `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG` | Exact pure-gauge invariance (`< 10⁻¹⁴`) verified across chiral and domain-wall operators. |
| 9.24 | `θ`-vacuum and `θ F F̃` term | Constructed | `Vibe.BreakthroughAlgebra`, `Vibe.ModularFlavorHiggs`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | `θ̄_tree = 0` Nelson-Barr protection, `ℤ₁₈` QCD axion relaxation, and `a F F̃` birefringence. |
| 9.25 | Chern-Simons terms (3D topological gauge) | Constructed | `test/verify/walker-wang-anomaly-inflow.ts`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | 2+1D `SU(3)₁` chiral boundary (`c_− = +2 mod 8`) on 3+1D Walker-Wang bulk and axion Chern-Simons term. |
| 9.26 | BF theory (and Plebanski constrained BF) | Constructed | `Vibe.PlebanskiDarkFlux`, `test/verify/null-cone-bf-holography-hardware.ts` | Exact 24-cell Plebanski BF simplicity, Gauss closure, and 192-simplex wedge pairing. |
| 9.27 | Quantum Link Models and D-theory | Constructed | `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb`, `test/verify/d4-su3-glueball-rishon-qlm.ts` | `SO(5)` spinor `SU(2)` QLM, `SU(6)` 3-rishon `SU(3)` QLM, proved sign obstructions, and 5D slab D-theory scaling. |
| 9.28 | Finite-subgroup gauge freezing (`2T`, `Δ(27)`) | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl` | Exact `2T < 2O < 2I` and `Δ(27) < Δ(54) < Σ(216) < S(1080)` freezing hierarchies plus LPS `S₅`/`S₁₃` escape. |

---

## Section 10: Symmetry Principles and Conservation Laws

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 10.1 | Noether's first theorem | Constructed | `Vibe.FockBeat`, `Vibe.LorentzPoincare`, `test/verify/lorentz-3p1d-boost.ts` | Discrete global conservation laws and boosted `10⁻¹³` Noether currents on Symanzik `D₄`. |
| 10.2 | Noether's second theorem | Constructed | `Vibe.TensorJacobsonAndHyperbolicBath`, `Vibe.DynamicalQECAndGaugeClosure` | Off-shell linearized Regge/Einstein Bianchi identity `k^μ T_μν = 0` and discrete gauge Bianchi. |
| 10.3 | Energy conservation | Constructed | `Vibe.FockBeat`, `Vibe.DynSMGAndQCD` | Exact beat-stationary quasi-energy and Hamiltonian conservation. Continuous time translation is emergent up to discrete Floquet period. |
| 10.4 | Linear momentum conservation | Constructed | `Vibe.LineScattering`, `Vibe.DiscreteToContinuousHomomorphism` | Exact crystal momentum on flat `D₄`/`{4,3,4}` slices and 1D lines. Curved `{3,4,3,4}` carries non-abelian `O⁺(4,1; ℤ[√2])` isometries. |
| 10.5 | Angular momentum conservation | Emergent | `Vibe.Base.D4Roots`, `Vibe.LorentzPoincare` | `D₄` spherical 5-design restores `SO(4)` rotational conservation up to `O(a⁴)` `I₆` corrections. |
| 10.6 | Boost invariance | Emergent | `Vibe.LorentzBoost`, `Vibe.LorentzPoincare`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Verified to `0.85c` on Symanzik `D₄`. Fixed-clock `O_h × ℤ_t` real-time stepping breaks it (`B-41`). |
| 10.7 | Electric charge `Q` conservation | Derived | `Vibe.FockBeat`, `Vibe.Fock.NineRoleState`, `Vibe.PartitionedStep` | Exact all-time `Q` conservation on unmodified bare `U`. |
| 10.8 | Baryon `B`, lepton `L`, and `B − L` | Constructed | `Vibe.StandardModelPrecision`, `Vibe.CosmologyRealDataAndBaryogenesis` | Pati-Salam `3B + L` tree-level stability, `U(1)_{B-L}` inside `Spin(10)`, and sphaleron `28/79` `B + L` violation. |
| 10.9 | Parity `P` | Derived | `Vibe.Chirality`, `Vibe.FockBeat` | Exact `P` symmetry for `k ≤ 3` and sharp `k* = 4` bare-rule parity breaking. |
| 10.10 | Charge conjugation `C` | Derived | `Vibe.Tone`, `Vibe.Chirality` | Exact tone-flip `conjDock`, broken on `k ≥ 4` bare clusters and chiral `Spin(10)`. |
| 10.11 | Time reversal `T` | Derived | `Vibe.CoxeterTransport`, `Vibe.FockBeat` | Exact palindromic 8-layer `T` invariance on infinite `{3,4,3,4}`. |
| 10.12 | `CP` symmetry and `CP` violation | Constructed | `Vibe.Chirality`, `Vibe.BreakthroughAlgebra`, `Vibe.FlavorAndHiggsClosure` | Bare `U` is exactly `CP`-invariant (`Derived`), while weak CKM and Nelson-Barr `CP` violation lives in the Constructed flavor extension. |
| 10.13 | `CPT` theorem | Derived | `Vibe.CoxeterTransport`, `Vibe.FockBeat`, `Vibe.Fock.NineRoleState` | Unconditional all-state palindromic `CPT` invariance proved on infinite `{3,4,3,4}`. |
| 10.14 | Explicit symmetry breaking | Constructed | `Vibe.CanonicalUVRule`, `Vibe.Chirality`, `Vibe.ChiralGaugeSMG4D` | Audited via `O_h × ℤ_t` foliation breaking, `15`-Weyl anomaly controls, and `k* = 4` chirality. |
| 10.15 | Spontaneous symmetry breaking (SSB) | Constructed | `Vibe.ModularFlavorHiggs`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | Hosotani `θ_H* ≠ 0`, `SO(5)/SO(4)` Higgs minimum, and 4D `D₄` Banks-Casher chiral condensate. |
| 10.16 | Goldstone's theorem | Constructed | `Vibe.FlavorAndHiggsClosure`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Exact `36` Goldstone zero modes in `592`-dim `SO(10)` Higgs Hessian and `3` eaten Goldstones in electroweak QCA. |
| 10.17 | Anderson-Higgs mechanism | Constructed | `Vibe.StandardModelMathlib`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Linearized Stueckelberg / Anderson-Higgs QCA (`6` `W^±`, `3` `Z⁰`, `2` `γ`, `1` `H` modes) and custodial `ρ = 1`. |
| 10.18 | Mermin-Wagner-Hohenberg-Coleman theorem | Constructed | `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | 2D Mermin-Wagner IR divergence proved and contrasted against 5D `O(5)` Fröhlich-Simon-Spencer LRO. |
| 10.19 | Coleman-Mandula theorem | Compatible | `Vibe.LorentzPoincare`, `Vibe.Base.Spin10` | Respected structurally by `vibe`'s direct-product `ISO(3,1) × G_SM` IR limit. Not formalized in Lean. |
| 10.20 | Haag-Łopuszański-Sohnius theorem | Incompatible | `Vibe.Uniqueness4D` | Graded super-Poincaré extensions conflict with `vibe`'s strictly non-supersymmetric minimal architecture. |
| 10.21 | Supersymmetry (`SUSY`, `N = 1, 2, 4`) | Incompatible | `Vibe.CurvedOverlapGravityAndDelta3EPRL` | `N = 4` SYM is used strictly as a textbook calibration identity (`a₀ = 0, N_eff = 0`). Physical SUSY is incompatible with `vibe`. |

---

## Section 11: Renormalization and Scale

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 11.1 | Ultraviolet (UV) divergences | Constructed | `Vibe.CurvedOverlapGravityAndDelta3EPRL`, `Vibe.NonlinearGravityGR` | Regulated natively at `Λ_UV = √(16/3)` on `D₄`. Continuum power-counting divergences audited explicitly. |
| 11.2 | Lattice cutoff regularization | Derived | `Vibe.FockBeat`, `Vibe.DiscreteToContinuousHomomorphism` | The discrete `{3,4,3,4}` / `D₄` mesh acts directly as an exact finite-spacing UV regulator. |
| 11.3 | Dimensional regularization | Compatible | `Vibe.PhysicsWallsAndIdentifiability`, `test/verify/sm-qed-atomic-g2.ts` | `MS-bar` / dim-reg values serve as continuum matching targets, not a native discrete-mesh regulator. |
| 11.4 | Pauli-Villars regularization | Constructed | `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Proves ghost-free `M_PV > √(16/3)` threshold on `D₄` and exhibits sub-cutoff bosonic ghost at `M_PV = 2`. |
| 11.5 | Renormalizability power counting | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.NonlinearGravityGR` | Separates 3D super-renormalizable YM (`[g₀²] = +1`), 4D renormalizable SM, and 4D non-renormalizable GR (`[κ²] = −2`). |
| 11.6 | Bare vs renormalized parameters | Constructed | `Vibe.StandardModelPrecision`, `Vibe.PhysicsWallsAndIdentifiability` | Explicit lattice-to-`MS-bar` matching, Celmaster-Dashen-Gross `Λ`-ratios, and `Z_V, Z_A` renormalization constants. |
| 11.7 | Counterterms and BPHZ subtraction | Compatible | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection` | 1-loop and 2-loop `D₄*` QED subtractions audited. No general all-orders BPHZ forest formula is formalized. |
| 11.8 | Renormalization schemes | Constructed | `Vibe.StandardModelPrecision`, `Vibe.PhysicsWallsAndIdentifiability` | Explicit lattice, on-shell Sirlin `Δr`, and `MS-bar` matching tables verified numerically. |
| 11.9 | Wilsonian renormalization group | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.MultiscaleHierarchies`, `Vibe.NonlinearReggeEvaporation` | `D₄` `b = 2` Migdal-Kadanoff/Tomboulis, multi-step Balaban RG, and block-Schur geometric RG semigroups. |
| 11.10 | Block-spin / Kadanoff decimation | Constructed | `Vibe.D4BalabanCoercivityAndIntegratedArmGap`, `test/verify/d4-su3-glueball-rishon-qlm.ts` | Live 3D (`16³ → 2³`) and 4D (`8⁴ → 2⁴`) covariant Balaban block-spin RG (`cov_err ≤ 2.4 × 10⁻¹⁵`). |
| 11.11 | Functional RG (Wetterich / Polchinski) | Constructed | `Vibe.WilsonFlowJacobianAndPolchinskiLSI`, `test/verify/nonlinear-regge-evaporation.ts` | Exact `HasDerivAt` Cole-Hopf Polchinski-HJB equivalence, `S³` spectral flow, and Litim FRG fixed-point witness. |
| 11.12 | Running couplings and β-functions | Constructed | `Vibe.ModularFlavorHiggs`, `Vibe.PhysicsWallsAndIdentifiability`, `Vibe.CrossSectorLocksAndQCAFoundations` | 2-loop Machacek-Vaughn `Spin(10)`/Pati-Salam, 7-coupling 2-loop SM + portal, and Weinberg-operator RGE solvers. |
| 11.13 | Anomalous dimensions (`γ_m, γ_φ, A_R`) | Compatible | `test/verify/sm-ew-decays-fcnc-proton.ts`, `Vibe.ModularFlavorHiggs` | 2-loop proton-decay `A_R` and Yukawa running applied. No general operator-mixing anomalous-dimension engine exists. |
| 11.14 | Fixed points (Gaussian, IR, UV) | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.NonlinearGravityGR` | Audited 4D YM UV Gaussian fixed point, `U(1)` IR fixed point, and Reuter-Wetterich UV fixed-point witness. |
| 11.15 | Wilson-Fisher fixed point | Unresolved | None | No `4 − ε` scalar `φ⁴` Wilson-Fisher fixed-point computation or critical-exponent audit exists. |
| 11.16 | Relevant, marginal, irrelevant operators | Constructed | `Vibe.CanonicalUVRule`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | `W(F₄)` kills all dim-4 traceless Lorentz-violating operators, pushing lattice artifacts to dim-6 `O(a⁴)` `I₆`. |
| 11.17 | Universality and universality classes | Constructed | `Vibe.YMSymanzikMC`, `Vibe.D4YangMillsMassGapAnd24CellGauge` | 4D `D₄` vs `ℤ⁴` pure `SU(2)` and `SU(3)` glueball `m(0++)/√σ` and Sommer `r₀` continuum universality. |
| 11.18 | Critical exponents and scaling laws | Compatible | `Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD`, `test/verify/nonlinear-regge-evaporation.ts` | Reuter-Wetterich exponents (`1.475 ± 3.043 i`) and `D₄` site percolation `p_c`. General Ising/`O(N)` exponents not built. |
| 11.19 | Dimensional transmutation | Constructed | `Vibe.YMSymanzikMC`, `Vibe.D4YangMillsMassGapAnd24CellGauge` | Asymptotic scaling `Λ_QCD` / `√σ` verified across `D₄` and `ℤ⁴`. Unconditional continuum proof remains open (`FP-03`). |
| 11.20 | Landau poles and quantum triviality | Constructed | `Vibe.ModularFlavorHiggs`, `test/verify/tier-c-120h-rge-and-axion-tension.ts` | Explicit `(M_S, λ_HS)` Higgs-portal Landau-pole phase map and `U(1)_Y` UV growth tracking. |
| 11.21 | Asymptotic safety | Compatible | `test/verify/nonlinear-regge-evaporation.ts`, `note/data/physics-problems.json` | Tier C Litim FRG UV fixed-point witness (`g_* = 0.7073, λ_* = 0.1932`). Non-perturbative existence remains open (`FP-01`). |
| 11.22 | Decoupling theorem (Appelquist-Carazzone) | Constructed | `Vibe.StandardModelPrecision`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Exact `1/M_KK²` decoupling of `(S, T, U, δg_{b_L})`, FCNCs, and `1/M_X⁴` proton-decay suppression. |
| 11.23 | Scale invariance and dilatation currents | Compatible | `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Classical massless YM / `N = 4` SYM calibration only. Broken explicitly by cell spacing `a` and quantum trace anomaly. |
| 11.24 | Conformal invariance and CFT | Compatible | `Vibe.BulkToHorosphereProjection`, `Vibe.HolographicMERAAndBetheSystolicD4` | Discrete `AdS₄/CFT₃` Breitenlohner-Freedman scaling and holographic MERA/`[[24,1,8]]₃` codes. No continuum CFT bootstrap built. |
| 11.25 | Zamolodchikov `c`-theorem / 4D `a`-theorem | Unresolved | None | No RG monotonicity theorem (`c`-theorem or 4D Komargodski-Schwimmer `a`-theorem) is formalized. |
| 11.26 | Symanzik improvement program | Derived | `Vibe.Base.D4Roots`, `Vibe.LorentzPoincare`, `Vibe.YMSymanzikMC` | Automatic `O(a²)` cancellation follows directly from the 24-cell `D₄` spherical 5-design (`O(a⁴)` accuracy). |
| 11.27 | Gradient flow / Wilson flow | Constructed | `Vibe.WilsonFlowJacobianAndPolchinskiLSI`, `test/verify/d4-su3-glueball-rishon-qlm.ts` | Exact Munthe-Kaas RK4 Wilson-flow ODE, tangent Jacobian, Liouville trace, and Sommer/Wilson `t₀` scale setting. |
| 11.28 | Naturalness and hierarchy problem | Constructed | `Vibe.LoopLorentzProtectionAndHierarchy`, `Vibe.ModularFlavorHiggs` | Barbieri-Giudice floor `Δ_BG ≥ 1/(2ξ)` and `{3,4,3,4}` `k_* = 20` Goldberger-Wise stabilization. Bare derivation of `v, m_H` open (`FP-06`). |
| 11.29 | Vacuum stability and metastability | Constructed | `Vibe.ModularFlavorHiggs`, `test/verify/modular-flavor-higgs.ts` | 7-coupling 2-loop SM instability scale `Λ_I = 10^{10.04} GeV`, bounce `S_B = 1887.1`, and scalar-portal phase map. |

---

## Section 12: Topology and Nonperturbative Physics

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 12.1 | Homotopy groups `π_n(G)` and `π_n(G/H)` | Compatible | `Vibe.VirtualS1FibrationAndQuantumPushforward3434`, `Vibe.CosmologyRealDataAndBaryogenesis` | Uses `π₁(M_512) → ℤ`, `π₃(SU(2))` sphalerons, and `π₂` GUT monopoles. General homotopy algebra not formalized in Lean. |
| 12.2 | Homology, cohomology, Poincaré duality | Constructed | `Vibe.DehnFillingSystoleAndSU3Margin`, `Vibe.CompactHyperbolic4DQLDPC` | Exact `ℤ` and `𝔽₃` 5-term cellular chain complexes, `M_640` Dehn filling, and closed 4-manifold Poincaré duality on `M_Davis` / `M_RA`. |
| 12.3 | Characteristic classes (`c₁`, Euler `χ`) | Constructed | `Vibe.MagneticChernHallAndHuskLandau3434`, `Vibe.CompactHyperbolic4DQLDPC`, `Vibe.BoundarylessHyperbolic4Manifolds3434` | Exact FHS integer first Chern number `C` and 4D Gauss-Bonnet-Chern `χ = 3 V / (4π²)`. |
| 12.4 | Pontryagin and Stiefel-Whitney classes | Unresolved | None | No explicit `p₁` Pontryagin or `w₁, w₂` Stiefel-Whitney characteristic-class obstructions are formalized in Lean. |
| 12.5 | Atiyah-Singer / GW-Lüscher index theorem | Constructed | `Vibe.ChiralGaugeSMG4D`, `Vibe.DynamicalQECAndGaugeClosure` | Arbitrary-`n` Ginsparg-Wilson Lüscher lattice chiral index plus `n = ±1` Kähler flux index `ind = (0, 3, 3)`. |
| 12.6 | Instantons (BPST, half-instantons) | Constructed | `Vibe.SO5QuantumLinkSignAnd5DCoulomb`, `Vibe.ModularFlavorHiggs` | Orthogonal `ℤ₂ × ℤ₂` BPS half-instanton twist stiffness `ΔF` on 5D `D₄ × ℤ₄` and electroweak bounce `S_B`. Continuum BPST moduli measure not built. |
| 12.7 | Sphalerons | Constructed | `Vibe.CosmologyRealDataAndBaryogenesis`, `test/verify/collapse-bounds-3d-sphaleron.ts` | 3D Klinkhamer-Manton BVP (`9.093 TeV`, `L = 14³` index-1 Morse saddle), 3+1D symplectic winding `ΔN_CS = +1`, and `28/79` conversion. |
| 12.8 | Magnetic monopoles | Constructed | `Vibe.PhysicsWallsAndIdentifiability`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | Hyperbolic GUT monopole Parker/MACRO dilution (`k = 9, 10`) and 4D/5D `U(1)` Villain monopole Peierls stiffness. |
| 12.9 | Solitons, kinks, and breathers | Constructed | `Vibe.CyclotomicBoundStatesAndCompactonThreshold`, `Vibe.MultiAxisCompactonClosure`, `note/open/field-content-and-gaps.md` | Period-6 massive breather harmonic ladder and 100% `S¹` finite-support compacton exclusion. |
| 12.10 | Skyrmions | Unresolved | None | No nonlinear sigma-model Skyrme soliton or baryon-as-Skyrmion construction exists in the repository. |
| 12.11 | Vortices (center / ANO vortices) | Constructed | `Vibe.YMContinuumReduction`, `test/verify/many-electron-bcs-hydro.ts` | Dual magnetic thick-vortex condensation contrast in YM and 3D BCS pairing. Full Abrikosov-Nielsen-Olesen radial profiles not built. |
| 12.12 | Domain walls | Constructed | `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG`, `note/open/field-content-and-gaps.md` | 5D `D₄*` Kaplan-Shamir chiral domain walls and `turningWeave` hypersheet walls. |
| 12.13 | Cosmic strings | Compatible | `note/macro-gr-kerr-and-cosmology-frontiers.md` | High-scale (`10¹⁴` to `10¹⁵ GeV`) vs `10¹² GeV` QCD axion string PTA constraints audited at Tier C. Not dynamically simulated. |
| 12.14 | Topological defects and Kibble-Zurek | Compatible | `Vibe.PhysicsWallsAndIdentifiability`, `note/open/field-content-and-gaps.md` | Discrete quench hypersheet formation and monopole dilution audited. No Kibble-Zurek critical scaling exponent calculation. |
| 12.15 | Tunneling and false-vacuum decay | Constructed | `Vibe.ModularFlavorHiggs`, `Vibe.LineScattering` | Coleman-Callan electroweak metastability bounce `S_B = 1887.1` and discrete evanescent tunneling. |
| 12.16 | Winding number and Chern-Simons number | Constructed | `test/verify/collapse-bounds-3d-sphaleron.ts`, `Vibe.CompactHyperbolic4DQLDPC` | 3+1D symplectic topological winding `ΔN_CS = +1.0000` and exact cellular `H₁`/`H₂` homology classes. |
| 12.17 | Topological order and GSD | Constructed | `test/verify/walker-wang-anomaly-inflow.ts`, `Vibe.Toric4DMemoryAndDynamicalLinkBell` | 3D `ℤ₃` toric (`GSD = 27`), modular 3+1D `ℤ₃` Walker-Wang (`GSD = 1` bulk, `9` open slab), and 4D toric (`b₂ = 6`). |
| 12.18 | Anyons and fractional statistics (2+1D) | Constructed | `test/verify/walker-wang-anomaly-inflow.ts`, `Vibe.StandardModelCore` | Chiral `SU(3)₁` boundary anyons (`W_x W_y = ω⁻¹ W_y W_x`, Levin-Wen T-junction spin `θ_a = ω, ω²`). |
| 12.19 | Symmetry-Protected Topological (SPT) phases | Constructed | `test/verify/walker-wang-anomaly-inflow.ts` | Invertible 3+1D `ℤ₃` Walker-Wang bulk disentangled by explicit Clifford QCA `U_QCA ∈ Sp₆(𝔽₃[x^{±1}, y^{±1}, z^{±1}])`. |
| 12.20 | Symmetric Mass Generation (SMG) | Constructed | `Vibe.BreakthroughAlgebra`, `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG` | Exact 1+1D `3-4-5-0` and 14-term `Spin(7)` Cayley 4-form SMG with Luttinger zeros. Unquenched 3+1D chiral gauge SMG open (`FP-04`). |
| 12.21 | Topological QFT (Walker-Wang, BF, MTC) | Constructed | `Vibe.PlebanskiDarkFlux`, `test/verify/walker-wang-anomaly-inflow.ts` | Exact 3+1D `ℤ₃` Walker-Wang, 2+1D `SU(3)₁` MTC, and 24-cell Plebanski BF. |
| 12.22 | Knot and link invariants | Unresolved | None | No Jones, Kauffman, or Witten-Chern-Simons Wilson-knot polynomial engine exists. |
| 12.23 | String-net condensation (Levin-Wen) | Constructed | `Vibe.StandardModelCore`, `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl` | Exact Levin-Wen T-junction exchange and `ℤ₂`/`ℤ₃` string-net topological ground-state splitting. |
| 12.24 | Duality transformations | Constructed | `Vibe.StandardModelMathlib`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | `D₄` honeycomb self-duality and Villain self-dual pair proved. Full 4D non-Abelian electric-magnetic S-duality remains open. |
| 12.25 | Chiral symmetry breaking and Banks-Casher | Constructed | `Vibe.DynSMGAndQCD`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | 4D `D₄` chiral-block Banks-Casher SBCS, GMOR pion relation, `f_π`, `m_ρ`, and 3-quark nucleon spectrum. |
| 12.26 | Bound states (glueballs, mesons, baryons) | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.DynamicalGaugeFermionScattering3D`, `Vibe.CyclotomicBoundStatesAndCompactonThreshold` | `D₄` `0++` glueball GEVP, 3D/4D meson Sylvester gaps, resonant `G → 2M`, and `Sym^k` cyclotomic bound states. |
| 12.27 | Strong-coupling cluster / polymer expansions | Constructed | `Vibe.D4MassGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, `Vibe.CertifiedB17YangMillsAndWittenSchrodinger` | Audited `B₉` and coupled `B₁₇` Dobrushin bounds, Kotecký-Preiss polymers, and `L²(Haar)` Witten-Schrödinger bounds. |
| 12.28 | Peierls argument and phase transitions | Constructed | `Vibe.Toric4DMemoryAndDynamicalLinkBell`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | 4D loop-soup Peierls thermal memory barrier (`≥ 2L`), Balaban large-field Peierls, and `U(1)` Villain Peierls. |
| 12.29 | Lattice FHS Chern-Hofstadter invariants | Constructed | `Vibe.MagneticChernHallAndHuskLandau3434` | Exact FHS Brillouin-torus integer Chern quantization, TKNN Hall conductance, and Bézout Hofstadter gaps. |
| 12.30 | Quantum spin foams (Barrett-Crane, EPRL) | Constructed | `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Euclidean and 3-simplex `Δ₃` interior-hinge Lorentzian `SL(2, ℂ)` EPRL with dynamical bulk-spin sum and flatness peak. |
| 12.31 | Morse theory and Bestvina-Brady fibrations | Constructed | `Vibe.MorseFibrationAndSubgroupDistillation3434`, `Vibe.VirtualS1FibrationAndQuantumPushforward3434` | `12/12` acyclic Morse link bijection on `Γ₂₄` and Chern-Gauss-Bonnet Morse obstruction on `M_512`. |

---

## Section 13: Quantum Anomalies

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 13.1 | Chiral / axial (`ABJ`) anomaly | Constructed | `Vibe.ChiralGaugeSMG4D`, `Vibe.Gauge`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Antiperiodic `D₄*` Karsten-Smit Wilson-term triangle (`98.9%` of `+1/(4π²)`) and `Spin(10)` axion `E/N = 8/3`. |
| 13.2 | Perturbative gauge triangle anomalies | Constructed | `Vibe.Base.Spin10`, `Vibe.StandardModelCore` | Exact integer cancellation of all five SM gauge anomalies across 16 Weyl states vs 15-state obstruction. |
| 13.3 | Mixed gauge-gravitational anomaly (`Tr Y = 0`) | Constructed | `Vibe.Base.Spin10`, `Vibe.StandardModelCore` | Exact integer `Tr(Y) = 0` across all 16 Weyl states proved in Lean. |
| 13.4 | Pure gravitational anomalies (`4k + 2`) | Compatible | `test/verify/walker-wang-anomaly-inflow.ts` | Vanishes identically in 3+1D. 2+1D thermal Hall `c_− = +2 (mod 8)` audited on Walker-Wang slab boundary. |
| 13.5 | Global Witten `SU(2)` anomaly | Constructed | `Vibe.StandardModelCore`, `Vibe.PlebanskiDarkFlux` | Exact even doublet count (`4` per generation) and `Q₈ < 2T_R` odd-flux parity selection. |
| 13.6 | Dai-Freed / cobordism global anomalies | Compatible | `Vibe.ChiralGaugeSMG4D` | 16-Weyl `Spin(10)` satisfies `Ω₅^{Spin} = 0` externally. Cobordism groups are not formalized in Lean. |
| 13.7 | Scale / trace / conformal anomaly | Unresolved | None | Completely missing. No `T^μ_μ = (β(g)/(2g)) F²` operator identity or `c`/`a` Weyl-Euler anomaly coefficients are built. |
| 13.8 | Parity anomaly (2+1D odd Dirac) | Compatible | `test/verify/walker-wang-anomaly-inflow.ts` | Related to chiral boundary order on 3+1D Walker-Wang slabs. No standalone 2+1D single-Dirac parity-anomaly module. |
| 13.9 | Discrete gauge anomalies (Ibañez-Ross `ℤ_N`) | Constructed | `Vibe.StandardModelCore`, `Vibe.Limits`, `Vibe.ModularFlavorHiggs` | `ℤ₆` SM center quotient, `ℤ₁₈` Peccei-Quinn quality (`10⁻⁶⁴`), and Tong `ℤ₆`/`ℤ₁₈` separation. |
| 13.10 | `'t Hooft` anomaly matching | Unresolved | `Vibe.ChiralGaugeSMG4D` | Only generalized Luttinger pole-minus-zero `Spin(10)` matching is checked. No general UV-to-IR confining phase matching theorem exists. |
| 13.11 | Anomaly inflow (Callan-Harvey / bulk-boundary) | Constructed | `test/verify/walker-wang-anomaly-inflow.ts`, `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG` | Exact 3+1D `ℤ₃` Walker-Wang to 2+1D `SU(3)₁` inflow and 5D `D₄*` Kaplan-Shamir domain-wall slab inflow. |
| 13.12 | Fujikawa path-integral Jacobian | Unresolved | None | No Grassmann functional-measure Jacobian derivation of the chiral anomaly is formalized. |
| 13.13 | Wess-Zumino consistency conditions | Unresolved | None | Completely missing. No BRST descent equations or gauge-anomaly cocycles are formalized. |
| 13.14 | Nielsen-Ninomiya fermion doubling | Constructed | `Vibe.ChiralGaugeSMG4D`, `Vibe.ChiralWalkAndCurvedHorizon` | All `71` naive 4D `D₄` doublers lifted by Neuberger overlap and 5D slabs. Unquenched 3+1D chiral gauge theory open (`FP-04`). |
| 13.15 | Mixed `'t Hooft` anomalies (higher-form) | Unresolved | None | No mixed `0`-form/`1`-form `'t Hooft` anomalies (such as `θ = π` `CP × ℤ_N` center symmetry) are formalized. |

---

## Section 14: Standard Model Content and Mechanisms

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 14.1 | Up-type quarks (`u, c, t`) | Constructed | `Vibe.Base.Spin10`, `Vibe.Gauge`, `code/data/physical-constants.ts` | Exact `(3, 2, +1/6)_L`, `(3, 1, +2/3)_R`, `Q = +2/3` quantum numbers. Masses `m_u, m_c, m_t` remain open (`FP-08`). |
| 14.2 | Down-type quarks (`d, s, b`) | Constructed | `Vibe.Base.Spin10`, `Vibe.Gauge`, `code/data/physical-constants.ts` | Exact `(3, 2, +1/6)_L`, `(3, 1, −1/3)_R`, `Q = −1/3` quantum numbers. Masses remain open (`FP-08`). |
| 14.3 | Charged leptons (`e, μ, τ`) | Constructed | `Vibe.Base.Spin10`, `Vibe.Gauge`, `code/data/physical-constants.ts` | Exact `(1, 2, −1/2)_L`, `(1, 1, −1)_R`, `Q = −1` quantum numbers and Koide `Q = 2/3` invariant. |
| 14.4 | Left-handed neutrinos (`ν_e, ν_μ, ν_τ`) | Constructed | `Vibe.Base.Spin10`, `Vibe.ModularFlavorHiggs` | Exact `(1, 2, −1/2)_L`, `Q = 0` quantum numbers and `NuFIT 6.0` modular seesaw match. |
| 14.5 | Right-handed neutrinos (`ν_R`, 16th state) | Constructed | `Vibe.Base.Spin10`, `Vibe.CrossSectorLocksAndQCAFoundations` | Mandatory 16th `Spin(10)` spinor state powering Type-I seesaw at `M_R = M_PS = 1.436 × 10¹¹ GeV`. |
| 14.6 | Gluons (`g^a`, `a = 1..8`) | Constructed | `Vibe.DynamicalGauge3D4DSU3`, `Vibe.D4YangMillsMassGapAnd24CellGauge` | Exact `su(3)` octet and 4D `D₄` `SU(3)` lattice YM. Unification into bare `U` remains open (`VR-01`). |
| 14.7 | Weak bosons (`W^±, Z⁰`) | Constructed | `Vibe.StandardModelPrecision`, `test/verify/sm-ew-decays-fcnc-proton.ts`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Custodial `ρ = 1`, Sirlin `M_W`, decay widths, and linearized electroweak QCA polarizations. |
| 14.8 | Photon (`γ`) | Constructed | `Vibe.StandardModelMathlib`, `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.DynamicalQECAndGaugeClosure` | Exact `M_γ = 0`, 2-loop `D₄*` Ward identity, and `U(1)` lattice Maxwell propagation. |
| 14.9 | Higgs boson (`H`) | Constructed | `Vibe.ModularFlavorHiggs`, `Vibe.CrossSectorLocksAndQCAFoundations` | Custodial `SO(5)/SO(4)` composite Higgs, 2-loop stability, and `κ_λ = 0.852`. Deriving `v, m_H` remains open (`FP-06`). |
| 14.10 | Three generations (`N_gen = 3`) | Constructed | `Vibe.StandardModelMathlib`, `Vibe.DynamicalQECAndGaugeClosure` | Selected uniquely by `D₄` outer triality plus minimum-action `n = ±1` Kähler flux (`+8 c_0` gap). |
| 14.11 | Color-singlet hadrons (mesons, baryons, glueballs) | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.CurvedOverlapAndSU3UnifiedQCA`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | `D₄` `0++` glueballs, `ε_{abc}` baryons, `δ_{ab}` mesons, GMOR pions, `m_ρ, m_p`, and `³S₁−³D₁` deuteron. |
| 14.12 | Electric charge quantization (`Q = T₃ + Y`) | Constructed | `Vibe.Base.Spin10`, `Vibe.StandardModelMathlib`, `test/verify/external-oracle-cross-check.ts` | Exact `2t + 3d + 6Y ≡ 0 (mod 6)` across all 16 Weyl states and 17/17 PDG match. |
| 14.13 | Electroweak symmetry breaking | Constructed | `Vibe.StandardModelMathlib`, `Vibe.ModularFlavorHiggs`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Custodial `SO(5)/SO(4)` Hosotani and Stueckelberg QCA. Deriving `v = 246.22 GeV` from bare geometry remains open (`FP-06`). |
| 14.14 | Custodial `SU(2)_C` / `SO(5)` protection | Constructed | `Vibe.StandardModelCore`, `Vibe.StandardModelMathlib` | Exact `ρ = 1` and `M_γ = 0` proved over `ℝ`, contrasted against `SU(3)_W` `ρ² = 4/3` no-go. |
| 14.15 | Yukawa fermion mass generation | Compatible | `Vibe.ModularFlavorHiggs`, `Vibe.CrossSectorLocksAndQCAFoundations` | Proves discrete `ℤ[2 cos(2π/9)]` Yukawa no-go (`9.19σ`) and builds holomorphic `ℤ₃^{ST}` modular SVD. Zero-input masses open (`FP-08`). |
| 14.16 | CKM quark mixing and Jarlskog `CP` | Compatible | `Vibe.FlavorAndHiggsClosure`, `Vibe.BreakthroughAlgebra` | Jarlskog invariant, NNI/GST textures, and `ℤ[ζ₉]` Nelson-Barr phases. Deriving `|V_us|` remains open (`FP-08`). |
| 14.17 | GIM mechanism and FCNC suppression | Constructed | `Vibe.StandardModelPrecision`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Exact `3 × 3` unitary CKM GIM cancellation and `ΔM_K, ε_K, ΔM_{Bd}, ΔM_{Bs}, μ → e γ` bounds. |
| 14.18 | Color confinement and flux tubes | Constructed | `Vibe.D4MassGap`, `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.DynamicalFermionGaugeBinding` | Strong-coupling Dobrushin confinement, Cornell-Lüscher potential, and string breaking. Clay proof remains open (`FP-03`). |
| 14.19 | QCD asymptotic freedom | Constructed | `Vibe.YMSymanzikMC`, `Vibe.PhysicsWallsAndIdentifiability` | 1-loop/2-loop `SU(3)` scaling and `D₄` Celmaster-Dashen-Gross `Λ`-matching. |
| 14.20 | Gluon self-interactions (3- and 4-gluon) | Constructed | `Vibe.DynamicalGauge3D4DSU3`, `Vibe.WilsonFlowJacobianAndPolchinskiLSI` | Non-Abelian Wilson plaquette commutator dynamics on `D₄`. Continuum Slavnov-Taylor vertex checks remain open (Package QFT-2). |
| 14.21 | Chiral symmetry breaking and condensates | Constructed | `Vibe.DynSMGAndQCD`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | 4D `D₄` chiral-block Banks-Casher SBCS and GMOR relation. Analytic continuum `⟨q̄q⟩` from `Λ_QCD` remains open. |
| 14.22 | Hadronization and jet fragmentation | Unresolved | None | Non-perturbative real-time parton showering, Lund string fragmentation, and multi-hadron jets are not modeled. |
| 14.23 | Neutrino mass generation (Type-I seesaw) | Constructed | `Vibe.ModularFlavorHiggs`, `Vibe.CrossSectorLocksAndQCAFoundations` | Zero-free-scale Pati-Salam `M_R = M_PS = 1.436 × 10¹¹ GeV` lock + modular `A₄`/`S₄` seesaw (`NO` `63.83 meV`). |
| 14.24 | PMNS neutrino mixing and oscillations | Compatible | `Vibe.CrossSectorLocksAndQCAFoundations` | `A₄`/`S₄` modular PMNS fit (`χ² = 0.495`) testable at JUNO, DUNE, and LEGEND-1000 (`FP-10`). |
| 14.25 | Precision QED (`g − 2`, Lamb shift, VP) | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `test/verify/sm-qed-atomic-g2.ts` | 1-loop `D₄` Schwinger `a_e`, Uehling `-27.06 MHz`, and 2-loop `D₄*` Ward cancellation. |
| 14.26 | Precision EW oblique (`S, T, U`, Sirlin `Δr`) | Constructed | `Vibe.StandardModelPrecision`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Self-consistent Sirlin `M_W` fixed-point solver and `D_* = 13` Hosotani KK `(S, T, U)` bounds. |
| 14.27 | Strong-CP protection (Nelson-Barr / axion) | Constructed | `Vibe.BreakthroughAlgebra`, `Vibe.ModularFlavorHiggs` | `4 × 4` `ℤ[ζ₉]` Nelson-Barr `θ̄_tree = 0` with 3-loop RGE survival and `ℤ₁₈` axion quality (`10⁻⁶⁴`). |
| 14.28 | Electroweak sphalerons and leptogenesis | Constructed | `Vibe.CosmologyRealDataAndBaryogenesis`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | `9.093 TeV` 3D sphaleron, `ΔN_CS = +1`, `28/79` conversion, and 2-flavor (`τ + ⊥`) Boltzmann solver. |
| 14.29 | Proton stability and `Spin(10)` `d = 6` decay | Constructed | `Vibe.StandardModelPrecision`, `Vibe.PhysicsWallsAndIdentifiability` | Pati-Salam `3B + L` obstruction + `Spin(10)` 2-loop `τ_p = 9.31 × 10³⁴ yr` within Hyper-Kamiokande reach. |
| 14.30 | Higgs vacuum metastability and portal | Constructed | `Vibe.ModularFlavorHiggs`, `test/verify/modular-flavor-higgs.ts` | 7-coupling 2-loop RGE (`Λ_I = 10^{10.04} GeV`) and scalar-portal stabilization map. |

---

## Section 15: Fundamental Constants and Parameters

SI unit-conversion constants (`ℏ, c, k_B, ℓ_P, t_P, m_P`) anchor human measurement units externally, whereas dimensionless couplings and mass ratios (`α, α_s, g_s, g, g', G_F, λ, v, y_f, Λ_QCD, Λ`) represent genuine UV parameter walls (`FP-05`, `FP-06`, `FP-08`, `FP-12`). All empirical reference values are cross-checked against SI 2019, NIST CODATA 2022, and PDG 2026 in `code/data/physical-constants.ts` and `test/verify/external-oracle-cross-check.ts`.

| # | Symbol | Quantity | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :---: | :--- | :---: | :--- | :--- |
| 15.1 | `ℏ` | Reduced Planck constant | Compatible | `code/data/physical-constants.ts`, `note/open/field-content-and-gaps.md` | Natural kick-law action quantum exists in lattice units (`E-FND-0121`). SI Joule-second value is an external unit anchor. |
| 15.2 | `c` | Speed of light | Derived | `Vibe.FockBeat`, `Vibe.CausalFoliation`, `code/data/physical-constants.ts` | Exact `c = 1` cell/beat causal limit is Derived on `{3,4,3,4}`. Mapping to `299,792,458 m/s` is external. |
| 15.3 | `G` | Newton gravitational constant | Unresolved | `Vibe.PlanckLengthMeshRatio`, `Vibe.CurvedOverlapGravityAndDelta3EPRL`, `Vibe.TensorJacobsonAndHyperbolicBath` | Three-route `ℓ_P / a` and `G_eff` analyzed, yet curved-overlap sign requires `N₀ ≥ 203`, `ξ < −2.767`, or bare `κ_R > 0` (`FP-01`). |
| 15.4 | `k_B` | Boltzmann constant | Compatible | `code/data/physical-constants.ts`, `Vibe.WalkInducedGravityAndHorizonEntropy` | Dimensionless entropy `S` uses nats (`ln 3`, `ln 18`). SI Kelvin conversion is an external unit anchor. |
| 15.5 | `e` | Elementary electric charge | Unresolved | `Vibe.Base.Spin10`, `Vibe.PhysicsWallsAndIdentifiability` | Integer/third-integer charge ratios are Constructed, while `e = √(4π α)` magnitude is open (`FP-05`). |
| 15.6 | `α` | Fine-structure constant (`1/137.036`) | Unresolved | `Vibe.PhysicsWallsAndIdentifiability`, `Vibe.InducedCouplingAndDiscreteFlavor3434` | Discrete bare-`α` no-go wall proved (`291σ`). Zero-parameter bare derivation remains open (`FP-05`). |
| 15.7 | `α_s` | Strong coupling constant (`α_s(M_Z)`) | Unresolved | `Vibe.PhysicsWallsAndIdentifiability`, `Vibe.CrossSectorLocksAndQCAFoundations` | 2-loop Pati-Salam / `Spin(10)` running verified, while UV bare coupling remains an external EFT input (`FP-05`). |
| 15.8 | `g_s` | Strong gauge coupling (`√(4π α_s)`) | Unresolved | `Vibe.PhysicsWallsAndIdentifiability` | Same UV coupling boundary as `α_s` (`FP-05`). |
| 15.9 | `g` | Weak `SU(2)_L` gauge coupling | Unresolved | `Vibe.StandardModelPrecision`, `Vibe.PhysicsWallsAndIdentifiability` | Related by `Spin(10)` unification running, not derived from bare `{3,4,3,4}` geometry (`FP-05`). |
| 15.10 | `g'` | Hypercharge `U(1)_Y` gauge coupling | Unresolved | `Vibe.Gauge`, `Vibe.PhysicsWallsAndIdentifiability` | GUT normalization `√(3/5)` is Constructed. Low-energy `g'(M_Z)` requires UV threshold inputs (`FP-05`). |
| 15.11 | `G_F` | Fermi constant | Unresolved | `Vibe.StandardModelPrecision`, `test/verify/sm-ew-decays-fcnc-proton.ts` | Fixed by `1/(√2 v²)`. Remains open because `v = 246.22 GeV` is not derived from bare geometry (`FP-06`). |
| 15.12 | `θ_W` | Weak mixing angle (`sin² θ_W`) | Constructed | `Vibe.Gauge`, `Vibe.StandardModelMathlib`, `Vibe.PhysicsWallsAndIdentifiability` | Exact GUT-scale `sin² θ_W = 3/8` proved in `Spin(10)/ℤ₆`. Running to `0.2312` at `M_Z` uses 2-loop RGE thresholds. |
| 15.13 | `θ_QCD` | Strong-CP vacuum angle (`|θ̄| < 10⁻¹⁰`) | Constructed | `Vibe.BreakthroughAlgebra`, `Vibe.ModularFlavorHiggs` | Tree-level `θ̄ = 0` proved via `4 × 4` `ℤ[ζ₉]` Nelson-Barr and `ℤ₁₈` axion quality (`10⁻⁶⁴`). UV portal sequestering open (`FP-09`). |
| 15.14 | `Λ_QCD` | QCD confinement scale | Unresolved | `Vibe.YMSymanzikMC`, `Vibe.PhysicsWallsAndIdentifiability` | `D₄` vs `ℤ⁴` Celmaster-Dashen-Gross `Λ`-ratio is Constructed, while absolute `Λ_QCD` requires UV `α_s` and Clay proof (`FP-03`). |
| 15.15 | `λ` | Higgs quartic self-coupling | Unresolved | `Vibe.ModularFlavorHiggs`, `Vibe.CrossSectorLocksAndQCAFoundations` | 2-loop RGE stability and `κ_λ = 0.852` audited, while bare-geometry origin of `λ(v)` remains open (`FP-06`). |
| 15.16 | `v` | Electroweak vacuum expectation value (`246.22 GeV`) | Unresolved | `Vibe.LoopLorentzProtectionAndHierarchy`, `Vibe.ModularFlavorHiggs` | `k_* = 20` Goldberger-Wise warp generates `10⁻¹⁶` hierarchy with EFT bulk inputs, not from bare `U` (`FP-06`). |
| 15.17 | `y_f` | Fermion Yukawa couplings (9 masses + 4 CKM) | Unresolved | `Vibe.FlavorAndHiggsClosure`, `Vibe.CrossSectorLocksAndQCAFoundations` | `ℤ[2 cos(2π/9)]` low-height discrete Yukawa no-go proved (`9.19σ`). Continuous moduli remain open (`FP-08`). |
| 15.18 | `Λ` | Cosmological constant (`Λ_int ~ 10⁻¹²² M_Pl²`) | Unresolved | `Vibe.LorentzYMUnimodularCC`, `Vibe.WalkInducedGravityAndHorizonEntropy` | Unimodular shift cancellation proved, while residual `Λ_int` and `k_Λ = 4 k_EW` `10⁷` to `10¹⁰` mismatch remain open (`FP-12`). |
| 15.19 | `ℓ_P` | Planck length | Compatible | `Vibe.PlanckLengthMeshRatio`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Dimensionless ratio `ℓ_P / a` (`a_vol1 = 3.630884 ℓ_P`) is audited. Absolute meters require external SI anchor. |
| 15.20 | `t_P` | Planck time (`ℓ_P / c`) | Compatible | `Vibe.PlanckLengthMeshRatio`, `code/data/physical-constants.ts` | Fixed by `ℓ_P / c`. External SI seconds anchor. |
| 15.21 | `m_P` | Planck mass (`√(ℏ c / G)`) | Compatible | `Vibe.PlanckLengthMeshRatio`, `code/data/physical-constants.ts` | Fixed by `√(ℏ c / G)`. External SI kilogram / GeV anchor. |

---

## Section 16: Lattice and Discrete Field Theory

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 16.1 | Spacetime lattice discretization (`{3,4,3,4}` / `D₄`) | Derived | `Vibe.Uniqueness4D`, `Vibe.Base.D4Roots`, `Vibe.HyperbolicSystoleAndSubstrates` | Uniquely selected among all regular 4D honeycombs over `ℤ[√5]` with flat 3D `{4,3,4}` cusps. |
| 16.2 | Lattice gauge links `U_μ(x) ∈ G` | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.DynamicalGauge3D4DSU3`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Audited across `ℤ₂, GF(3), U(1), Q₈, 2T, Δ(27), SU(2), SU(3)`. |
| 16.3 | Wilson plaquette action | Constructed | `Vibe.YMSymanzikMC`, `Vibe.D4MassGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls` | Native 4D `D₄` triangular plaquettes and square `ℤ⁴` benchmark controls. |
| 16.4 | Wilson fermions | Constructed | `Vibe.StandardModelPrecision`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Exact 4D `D₄` Wilson-Dirac kernel `D_W` with `0 < m₀ < 2 r_W` doubler-free window. |
| 16.5 | Staggered (Kogut-Susskind) fermions | Constructed | `Vibe.DynSMGAndQCD` | Staggered Dirac operator positivity and conjugate-gradient uniqueness proved in Lean. |
| 16.6 | Domain-wall fermions | Constructed | `Vibe.ChiralGaugeSMG4D`, `Vibe.LiveNonAbelianChiralSlabSMG`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | 5D `D₄*` Kaplan-Shamir, Shamir, Möbius, and Boriçi domain-wall slabs (`m_res(16) = 3.61 × 10⁻⁷`). |
| 16.7 | Overlap fermions and Ginsparg-Wilson relation | Constructed | `Vibe.ChiralWalkAndCurvedHorizon`, `Vibe.ChiralGaugeSMG4D`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Exact 4D `D₄` Neuberger overlap lifting all `71` naive doublers with `O(k⁴)` isotropy (`208,000×` over `ℤ⁴`). |
| 16.8 | Kogut-Susskind Hamiltonian LGT | Constructed | `Vibe.DynamicalFermionGaugeBinding`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb`, `Vibe.DynamicalGaugeFermionScattering3D` | Local Gauss-commuting 1D/2D/3D/4D gauge-matter Hamiltonians and QLM spin-network models. |
| 16.9 | Quantum Cellular Automata (QCA) | Derived | `Vibe.FockBeat`, `Vibe.Fock.NineRoleState`, `Vibe.CanonicalUnifiedQCA` | Bare 8-layer palindromic `U` on `{3,4,3,4}` is Derived. Link-bearing `U_*` and `U_*^{3×2}` are Constructed extensions. |
| 16.10 | GNVW index and QCA classification | Constructed | `test/verify/walker-wang-anomaly-inflow.ts` | Verified numerically (`Ind(U_bare) = 1` Depth-2 FDQC across all `12` `D₄` lines vs nontrivial 3+1D Walker-Wang Clifford QCA), without yet a formal Lean proof on bare `U`. |
| 16.11 | Quantum walks (Dirac, Szegedy, `W(F₄)`) | Derived | `Vibe.MultiAxisCompactonClosure`, `Vibe.CurvedHoneycombDiracWalk`, `Vibe.FoundationalKernelClosure` | Exact 24-port `W(F₄)` Bose-Mesner walks, Szegedy trees, and curved `Spin(4,1)` Dirac walks. |
| 16.12 | Transfer matrix and lattice OS RP | Constructed | `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, `Vibe.OsterwalderSchraderContinuumMassGap` | Unconditional 4D `D₄` site-mirror (`∀ β ∈ ℝ`) and root-mirror (`β ≥ 0`) reflection positivity. |
| 16.13 | Strong-coupling expansions | Constructed | `Vibe.D4MassGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, `Vibe.CertifiedB17YangMillsAndWittenSchrodinger` | Audited `B₉` (`SU(2) 0.311`, `SU(3) 0.589`), coupled `B₁₇` interval bounds, and Kotecký-Preiss polymers. |
| 16.14 | Weak-coupling lattice perturbation theory | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.PhysicsWallsAndIdentifiability`, `test/verify/sm-qed-atomic-g2.ts` | 1-loop and 2-loop `D₄*` tadpoles, Ward cancellation, and Celmaster-Dashen-Gross `Λ`-ratios. |
| 16.15 | Symanzik `O(a⁴)` `D₄` improvement | Derived | `Vibe.Base.D4Roots`, `Vibe.LorentzPoincare`, `Vibe.YMSymanzikMC` | Automatic `O(a²)` cancellation follows directly from the 24-cell `D₄` spherical 5-design. |
| 16.16 | HMC and Cabibbo-Marinari Monte Carlo | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.YMSymanzikMC` | Symplectic Leapfrog/Omelyan-2MN HMC and `SU(2)`/`SU(3)` Cabibbo-Marinari over-relaxation. |
| 16.17 | Sign problem and non-stoquasticity | Constructed | `Vibe.SO5QuantumLinkSignAnd5DCoulomb`, `test/verify/d4-su3-glueball-rishon-qlm.ts` | Proved basis-invariant `-512 < 0` (`SO(5)` QLM) and `-1280/81 < 0` (`SU(6)` 3-rishon) sign obstructions. |
| 16.18 | Continuum limit and scaling window | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.D4YangMillsMassGapAnd24CellGauge` | Variational GEVP, Sommer `r₀`, Wilson-flow `t₀`, and conditional OS continuum reduction. Clay bridge open (`FP-03`). |
| 16.19 | Finite-size scaling and Lüscher relations | Constructed | `Vibe.DynSMGAndQCD`, `Vibe.CircuitLevelQutritSingleShotAndFloquet` | 4D Lüscher `π/12` string scaling, `L = 2` toron lifting, and `L = 2..5` 4D toric/qLDPC sweeps. |
| 16.20 | Regge calculus (simplicial gravity) | Constructed | `Vibe.NonlinearGravityGR`, `Vibe.NonlinearReggeEvaporation`, `Vibe.ObserverPatchReggeEquilibrium` | 4D curved 16-cell Regge backreaction, Bahr-Dittrich `O(N⁻⁴)` diffeomorphism restoration, and 24-cell Schur RG. |
| 16.21 | Discrete exterior calculus (DEC) | Constructed | `Vibe.DynamicalQECAndGaugeClosure`, `Vibe.DiscreteToContinuousHomomorphism`, `Vibe.CompactHyperbolic4DQLDPC` | 5-term oriented `ℤ`/`𝔽₃` cellular chain complexes, octahedral `GF(3)` calculus, and Voronoi cochain tower. |
| 16.22 | Lattice Boltzmann hydrodynamics (`D4Q25`) | Constructed | `Vibe.DiscreteToContinuousHomomorphism`, `test/verify/many-electron-bcs-hydro.ts` | Exact 4D `D₄` Chapman-Enskog isotropic Navier-Stokes hydrodynamic limit vs `ℤ⁴` anisotropy. |
| 16.23 | Kempf-Shannon bandlimited isomorphism | Constructed | `Vibe.DiscreteToContinuousHomomorphism` | Exact `2×` `D₄` bandlimited discrete-to-continuous sampling isomorphism and Nyquist no-go. |
| 16.24 | Balaban multiscale block-spin RG | Constructed | `Vibe.D4BalabanCoercivityAndIntegratedArmGap`, `Vibe.D4MultiLinkDobrushinAndBalabanPeierls` | 73-link 24-cell axial-gauge coercivity (`1/264`), multi-step `L = 2^k` small/large-field bounds, and 3D/4D covariant RG. |
| 16.25 | Discrete gauge subgroups and dense LPS | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | `2T/2O/2I` and `Δ(27)..S(1080)` freezing hierarchies plus LPS Ramanujan `S₅`/`S₁₃` escape. |

---

## Section 17: Mathematical Consistency Requirements

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 17.1 | Unitarity (`U† U = I`) | Derived | `Vibe.Rule`, `Vibe.FockBeat`, `Vibe.Fock.NineRoleState` | Exact all-time unitarity over `ℤ[ζ₉][1/6]` proved unconditionally. |
| 17.2 | Causality / microcausality | Derived | `Vibe.FockBeat`, `Vibe.CausalFoliation` | Exact 1-hop Lieb-Robinson light cone and spacelike commutation on infinite `{3,4,3,4}`. |
| 17.3 | Locality (finite-range couplings) | Derived | `Vibe.Rule`, `Vibe.CanonicalLinkRuleAndAutonomousBell` | Strictly nearest-neighbor 24-cell interactions on `{3,4,3,4}`. |
| 17.4 | Lorentz / Poincaré invariance | Emergent | `Vibe.LorentzPoincare`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | 4D Euclidean `W(F₄)` and 12-frame triality restore `O(a⁴)` isotropy, while fixed-clock `O_h × ℤ_t` fails Crab by `1.20 × 10¹²×` (`B-41`). |
| 17.5 | Vacuum stability / spectrum condition | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.ModularFlavorHiggs` | Positive transfer-matrix spectrum via OS RP and 2-loop Higgs metastability boundary (`Λ_I = 10^{10.04} GeV`). |
| 17.6 | Absence of ghosts | Constructed | `Vibe.PlebanskiDarkFlux`, `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Ghost-free `D₄` spin-2 ray, OS positivity vs Pais-Uhlenbeck ghost, and `M_PV > √(16/3)` ghost-free threshold. |
| 17.7 | Absence of tachyons (`|v_g| ≤ c`) | Derived | `Vibe.FockBeat`, `Vibe.NonlinearGravityGR` | Exact `|v_g| ≤ 1` subluminal bound on bare `U` and zero tachyonic graviton poles across the BZ. |
| 17.8 | Gauge invariance and anomaly freedom | Constructed | `Vibe.StandardModelCore`, `Vibe.CurvedOverlapAndSU3UnifiedQCA` | Exact local Gauss commutation and 16-Weyl `Spin(10)/ℤ₆` perturbative + global Witten anomaly cancellation. |
| 17.9 | `CPT` invariance | Derived | `Vibe.CoxeterTransport`, `Vibe.FockBeat` | Unconditional all-state palindromic `CPT` invariance proved on infinite `{3,4,3,4}`. |
| 17.10 | Spin-statistics theorem (`3+1D`) | Unresolved | `Vibe.FlavorAndHiggsClosure`, `Vibe.StandardModelCore` | Finite 3D CKR `Z₂` exchange `−1` × `2T` `ρ₂(−1) = −I₂` is Constructed, while a general relativistic 3+1D proof from Lorentz + microcausality is missing. |
| 17.11 | Cluster decomposition | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.LorentzCurvedQFTUV` | Exponential clustering `m > 0` proved in the Dobrushin basin and curved `φ⁴`. Continuum 4D YM clustering remains open (`FP-03`). |
| 17.12 | Osterwalder-Schrader axioms | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory` | Finite-support OS RP, `V / N_K`, and conditional continuum reduction proved. Full `N`-point `D₄` Wilson-plaquette OS RP remains open. |
| 17.13 | Wightman axioms (Minkowski QFT) | Unresolved | None | No continuum Minkowski tempered-distribution Wightman axioms are formalized. |
| 17.14 | Haag-Kastler axioms (Algebraic QFT) | Unresolved | None | No local net `𝒪 ↦ 𝒜(𝒪)` of Type III₁ von Neumann algebras with isotony and covariance is formalized. |
| 17.15 | Analyticity and EFT positivity bounds | Unresolved | None | No Mandelstam analyticity, Froissart-Martin bound, or dispersion positivity bounds are built. |
| 17.16 | Asymptotic completeness (Haag-Ruelle) | Unresolved | None | Completely missing. No 3+1D asymptotic in/out Fock-space scattering completeness exists. |
| 17.17 | Perturbative unitarity bounds | Compatible | `Vibe.StandardModelMathlib`, `Vibe.ModularFlavorHiggs` | Custodial `SO(5)` Higgs unitarization of `WW` scattering assumed at Tier C EFT level, not computed as `J = 0` partial-wave amplitudes. |
| 17.18 | Reeh-Schlieder theorem | Unresolved | `Vibe.BellVacuumAtomic`, `Vibe.DehnFillingSystoleAndSU3Margin` | Finite-lattice vacuum entanglement and area laws are verified, while infinite-volume cyclicity/separating properties are not formalized. |
| 17.19 | Bisognano-Wichmann / modular localization | Unresolved | `Vibe.TensorJacobsonAndHyperbolicBath` | Ten-frame Jacobson assumes local Gibbs modularity, whereas dynamical 6-qutrit toy clusters show `81.67%` 3-body nonlocal modular weight. |

---

## Section 18: Major Named Theories and Frameworks

| # | Framework | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 18.1 | Quantum Mechanics (`QM`) | Emergent | `Vibe.FockBeat`, `Vibe.BellVacuumAtomic`, `test/verify/many-electron-bcs-hydro.ts` | Unitary Fock evolution, interference, tunneling, atomic structure, and measurement boundaries (`FP-07`). |
| 18.2 | Quantum Field Theory (`QFT`) | Emergent | `Vibe.FockBeat`, `Vibe.DiscreteToContinuousHomomorphism`, `Vibe.OsterwalderSchraderContinuumMassGap` | Discrete lattice/QCA field substrate with continuum limits. Scattering, BRST, OPE, and AQFT gaps tracked in Section 21. |
| 18.3 | Quantum Electrodynamics (`QED`) | Constructed | `Vibe.FullTwoLoopQEDAndLorentzianWickProtection`, `test/verify/sm-qed-atomic-g2.ts` | 1-loop/2-loop `D₄*` lattice QED, Ward cancellation, Schwinger `a_e`, and Lamb shift. |
| 18.4 | Quantum Chromodynamics (`QCD`) | Constructed | `Vibe.D4YangMillsMassGapAnd24CellGauge`, `Vibe.DynSMGAndQCD`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | `D₄` `SU(3)` YM, glueballs, Banks-Casher SBCS, GMOR pions, and QLM prototypes. Clay gap open (`FP-03`). |
| 18.5 | Electroweak Theory (`GWS`) | Constructed | `Vibe.StandardModelPrecision`, `test/verify/sm-ew-decays-fcnc-proton.ts`, `test/verify/ewsb-higgs-hosotani-fms-qca.ts` | Custodial `SO(5)`, Sirlin `Δr`, 7-state decays, GIM/FCNCs, and linearized electroweak QCA. |
| 18.6 | Standard Model (`SM`) | Constructed | `Vibe.StandardModelCore`, `Vibe.StandardModelMathlib`, `Vibe.CrossSectorLocksAndQCAFoundations` | Exact 16-Weyl `Spin(10)/ℤ₆` algebra + precision EFT locks. UV moduli and 3+1D chiral gauge dynamics remain open (`FP-04..FP-10`). |
| 18.7 | Grand Unified Theory (`Spin(10)` / Pati-Salam) | Constructed | `Vibe.PhysicsWallsAndIdentifiability`, `Vibe.CrossSectorLocksAndQCAFoundations` | 2-loop `Spin(10) →` Pati-Salam unification (`M_PS = 1.436 × 10¹¹ GeV`, `τ_p = 9.31 × 10³⁴ yr`). Minimal `SU(5)` is Incompatible. |
| 18.8 | Effective Field Theory (`EFT`) | Constructed | `Vibe.ModularFlavorHiggs`, `Vibe.StandardModelPrecision`, `Vibe.LorentzPoincare` | Dimension-4/5/6 operator counting, `D₄` Symanzik, Hosotani composite Higgs, and modular seesaw. |
| 18.9 | Lattice Gauge Theory (`LGT`) | Constructed | `Vibe.D4MassGap`, `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, `Vibe.ChiralGaugeSMG4D` | Full 4D `D₄` Wilson/overlap/domain-wall/QLM/Balaban/Dobrushin/HMC verification stack. |
| 18.10 | General Relativity (`GR`) | Emergent | `Vibe.NonlinearGravityGR`, `Vibe.TensorJacobsonAndHyperbolicBath`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Linearized Einstein equations, Schwarzschild `O(h⁴)`, Kerr horizons/echoes, GWs, and curved Regge. Nonlinear GR from bare `U` open (`FP-01`). |
| 18.11 | QFT in Curved Spacetime (`QFTCS`) | Constructed | `Vibe.CurvedHoneycombDiracWalk`, `Vibe.LorentzCurvedQFTUV`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Curved `{3,4,3,4}` `Spin(4,1)` Dirac walks, curved `φ⁴`, curved overlap Lichnerowicz kernel, and Hawking `β_H`. |
| 18.12 | Loop Quantum Gravity / Spin Foams (`EPRL`) | Constructed | `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Euclidean and 3-simplex `Δ₃` interior-hinge Lorentzian `SL(2, ℂ)` EPRL amplitudes and holonomy bounces. |
| 18.13 | Simplicial / Regge Quantum Gravity | Constructed | `Vibe.NonlinearReggeEvaporation`, `Vibe.ObserverPatchReggeEquilibrium` | 4D Regge Hessian Schur RG, Bahr-Dittrich curved diffeomorphism restoration, and 16-simplex Lorentzian tent evolution. |
| 18.14 | String Theory / M-Theory | Incompatible | `Vibe.Uniqueness4D` | Requires `10D`/`11D` spacetimes, continuous strings, and supersymmetry, conflicting directly with 4D `{3,4,3,4}` uniqueness. |
| 18.15 | Supersymmetric QFT / Supergravity (`SUSY`/`SUGRA`) | Incompatible | `Vibe.Uniqueness4D`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Conflicts with `vibe`'s non-SUSY minimal architecture and absence of super-Poincaré / spin-`3/2` fields. |
| 18.16 | Conformal Field Theory (`CFT`) | Compatible | `Vibe.BulkToHorosphereProjection`, `Vibe.HolographicMERAAndBetheSystolicD4` | Discrete `AdS₄/CFT₃` Breitenlohner-Freedman scaling and holographic MERA/`[[24,1,8]]₃` codes. No continuum CFT bootstrap built. |
| 18.17 | Topological QFT (`TQFT`) | Constructed | `Vibe.PlebanskiDarkFlux`, `test/verify/walker-wang-anomaly-inflow.ts` | 3+1D `ℤ₃` Walker-Wang, 2+1D `SU(3)₁` MTC, and 24-cell Plebanski BF. |
| 18.18 | Algebraic QFT (`AQFT`) | Unresolved | None | No Haag-Kastler local net of Type III₁ von Neumann algebras or modular localization exists yet. |
| 18.19 | Constructive QFT (`CQFT`) | Constructed | `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.CertifiedB17YangMillsAndWittenSchrodinger` | Strong-coupling Dobrushin/Kotecký-Preiss/Balaban coercivity and conditional OS continuum reduction. Clay bridge open (`FP-03`). |
| 18.20 | Chiral Perturbation Theory (`ChPT`) | Compatible | `Vibe.DynSMGAndQCD`, `test/verify/sm-chiral-lattice-qcd-leptogenesis.ts` | Leading GMOR pion scaling and `f_π` verified on `D₄`. Higher-order `O(p⁴)` Gasser-Leutwyler LECs not built. |
| 18.21 | Nonrelativistic / Condensed-Matter EFT (`BCS`/`QH`) | Constructed | `Vibe.MagneticChernHallAndHuskLandau3434`, `test/verify/many-electron-bcs-hydro.ts` | Integer Quantum Hall / TKNN, Hofstadter butterfly, 3D `{4,3,4}` attractive-Hubbard BCS, and atomic Kohn-Sham/HF. |
| 18.22 | BF Theory (`BF`) | Constructed | `Vibe.PlebanskiDarkFlux`, `test/verify/null-cone-bf-holography-hardware.ts` | Exact 24-cell Plebanski constrained BF simplicity, Gauss closure, and 192-simplex wedge pairing. |

---

## Section 19: Advanced Structures and Dualities

| # | Item | State | Verified Proof / Suite Evidence | Scope Boundary |
| :---: | :--- | :---: | :--- | :--- |
| 19.1 | `AdS/CFT` correspondence | Compatible | `Vibe.BulkToHorosphereProjection`, `Vibe.HolographicCodeExt` | Discrete `{3,4,3,4}` bulk-to-horosphere projection, BF scaling, and HaPPY codes. Continuous string `AdS₅ × S⁵` is out of scope. |
| 19.2 | Ryu-Takayanagi / `QES` islands | Constructed | `Vibe.HolographicCodeExt`, `Vibe.TensorJacobsonAndHyperbolicBath`, `test/verify/quantum-gravity-black-hole-evap.ts` | `[[24,1,8]]₃` Page tent, 1+1D JT/RST finite-`x_R⁺` QES island crossover, and `{3,4,3,4}` bath Page bounds. |
| 19.3 | `ER = EPR` and entanglement wedges | Constructed | `Vibe.DynamicalHolography`, `test/verify/null-cone-bf-holography-hardware.ts` | McNamara-Wang algebraic `ER = EPR` on `B₁` and Petz / JRSWW twirled-Petz interior decoding. |
| 19.4 | Tensor networks (`MERA, TTN, MPS, HaPPY`) | Constructed | `Vibe.HolographicMERAAndBetheSystolicD4`, `Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD`, `Vibe.CurvedHoneycombBridge` | Isometric `O(log N)` MERA/TTN trainability, tree-MPS SVD truncation, and `[[24,1,8]]₃` HaPPY codes. |
| 19.5 | Entanglement equilibrium / Jacobson gravity | Constructed | `Vibe.ObserverPatchReggeEquilibrium`, `Vibe.TensorJacobsonAndHyperbolicBath` | Algebraic ten-frame `D₄` linearized `G_μν = 8π G_eff T_μν`, explicitly conditional on `B-41` and local modularity (`81.67%` nonlocal cluster weight). |
| 19.6 | Higher-form symmetries (`1`-form `ℤ₃` / `ℤ₂`) | Unresolved | `Vibe.Toric4DMemoryAndDynamicalLinkBell`, `test/verify/d3-d4-block-massgap-3d-balaban.ts` | 2-form stabilizers and Polyakov deconfinement exist, while formal `1`-form `ℤ₃` topological surface operators and center-breaking theorems are missing. |
| 19.7 | Non-invertible symmetries (`Rep(D₄)` / KW) | Unresolved | None | Completely missing. No non-invertible duality defects or fusion-category symmetry operators are constructed. |
| 19.8 | Electric-magnetic duality / S-duality | Unresolved | `Vibe.StandardModelMathlib` | `D₄` Villain self-duality exists, while continuous `SL(2, ℤ)` EM duality and non-Abelian Montonen-Olive S-duality are missing. |
| 19.9 | Kramers-Wannier duality | Compatible | `Vibe.StandardModelMathlib`, `Vibe.SO5QuantumLinkSignAnd5DCoulomb` | Abelian `D₄` self-duality and Villain dual pair proved. Not generalized to non-invertible `ℤ₃` Potts duality defects. |
| 19.10 | Bosonization / fermionization (JW, 3D CKR) | Constructed | `Vibe.StandardModelCore`, `Vibe.DynamicalFermionGaugeBinding`, `Vibe.FlavorAndHiggsClosure` | Exact 1D Jordan-Wigner and 3D periodic `{4,3,4}` Chen-Kapustin-Radicevic `ℤ₂` bosonization with cube Bianchi `+I`. |
| 19.11 | Color-kinematics (`BCJ`) and double copy | Unresolved | None | Completely missing. No kinematic Jacobi numerator duality or `gravity = (YM)²` double-copy amplitudes exist. |
| 19.12 | Spinor-helicity and `BCFW` recursion | Unresolved | None | Completely missing. No 4D massless spinor-helicity `⟨ij⟩, [ij]` or on-shell `BCFW` recursion exists. |
| 19.13 | Amplituhedron and positive geometries | Unresolved | None | Missing and tied largely to planar `N = 4` SYM outside `vibe`'s non-SUSY scope. |
| 19.14 | Celestial holography and `BMS` symmetries | Unresolved | None | Completely missing. No null-infinity `BMS` supertranslations or celestial Mellin amplitudes are formalized. |
| 19.15 | Soft theorems (Weinberg soft `γ` / graviton) | Unresolved | None | Completely missing. No universal soft-emission factorization theorem is formalized. |
| 19.16 | Causal Set Theory | Constructed | `Vibe.LorentzPoincare`, `Vibe.CausalFoliation`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | 4D Minkowski Poisson causal sprinkling `SO⁺(3,1)` invariance and 4-axis causal-diamond averaging. |
| 19.17 | Spin networks and spin foams | Constructed | `Vibe.DynamicalGauge3D4DSU3`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | 4-valent `K₅` `SU(2)` spin-network intertwiners (`dim = 140`) and `Δ₃` interior-hinge Lorentzian `SL(2, ℂ)` EPRL. |
| 19.18 | Twistor theory | Unresolved | None | Not formalized or constructed in the repository. |
| 19.19 | Noncommutative geometry / spectral triples | Compatible | `Vibe.Base.Spin10`, `Vibe.ChiralWalkAndCurvedHorizon` | Finite discrete Dirac operators and `Spin(10)` internal algebra share structural parallels. Not formalized as a Connes spectral triple. |
| 19.20 | Quantum scrambling (`OTOC`, Hayden-Preskill, Petz) | Constructed | `test/verify/otoc-second-law-exchange-signatures.ts`, `test/verify/quantum-gravity-black-hole-evap.ts`, `Vibe.TensorJacobsonAndHyperbolicBath` | Bare OTOC scrambling, exact Weingarten/Hayden-Preskill `L¹` decoupling, and Petz / JRSWW twirled-Petz decoding. |
| 19.21 | Quantum complexity (`BQP`, `QSVT`, Minsky, Lafont) | Constructed | `Vibe.Compute.CounterUniversality3434`, `Vibe.HyperbolicInteractionNetsAndPebbling`, `Vibe.TernaryQSVTAndHyperbolicQuantumAlgos`, `Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD` | 3-counter Minsky universality, Lafont interaction nets, ternary QSVT, `O(√N)` spatial search, and BBBV `Ω(√N)` bounds. |
| 19.22 | Hyperbolic / holographic QEC codes | Constructed | `Vibe.HolographicCodeExt`, `Vibe.CompactHyperbolic4DQLDPC`, `Vibe.CircuitLevelQutritSingleShotAndFloquet` | `[[24,1,8]]₃`, `M_Davis`/`M_RA` compact 4D hyperbolic qLDPC, 4D single-shot, and genus-10 `{4,6}` Floquet codes. |
| 19.23 | Fractons and subsystem symmetries | Compatible | `Vibe.UniversalityObstructions`, `Vibe.BareSubstrateKinematicsAndIsotropy` | 1D line-parity `ℤ₂²¹⁶` bare-`U` lineon immobility proved as a no-go obstruction rather than desired target physics. |
| 19.24 | Integrability and Yang-Baxter equation | Constructed | `Vibe.LineScattering`, `test/verify/two-body-smatrix-yang-baxter.ts` | Exact 1+1D single-tone Yang R-matrix satisfying Yang-Baxter vs exact mixed-tone defect `-x y (x + y)(I + P)`. |
| 19.25 | Large-`N` / `'t Hooft` planar expansion | Unresolved | None | No `1/N_c` planar-diagram expansion or large-`N` factorization is formalized. |
| 19.26 | Resurgence and trans-series | Unresolved | None | No Borel resummation or instanton-perturbation resurgence trans-series is formalized. |
| 19.27 | Warped extra dimensions / KK towers | Constructed | `Vibe.LoopLorentzProtectionAndHierarchy`, `Vibe.SixUniverseKaluzaKleinAblation`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | `{3,4,3,4}` horosphere `k_* = 20` Goldberger-Wise warp, `4.56 TeV` Bessel `J₁` KK graviton, and `2T/Q₈ ≅ ℤ₃` folding. |
| 19.28 | Unimodular gravity and sequestering | Constructed | `Vibe.LorentzYMUnimodularCC`, `Vibe.TensorJacobsonAndHyperbolicBath` | Exact unimodular trace-free shift decoupling and Kaloper-Padilla constant-vacuum-energy cancellation. |
| 19.29 | Quantum Darwinism and Causal Emergence | Constructed | `Vibe.BellVacuumAtomic`, `Vibe.MultiscaleHierarchies`, `Vibe.ExperientialUnityBoundary` | `1+10`-qubit Quantum Darwinism plateau, `M`-dock einselection, and reversible Causal Emergence 2.0. |

---

## Section 20: Major Unresolved Problems

Every item in this section is strictly `Unresolved` and cross-referenced directly to `note/data/physics-problems.json` (`FP-01` to `FP-14`, `VR-01` to `VR-05`), `note/open/complete-closure-roadmap.md`, and live base-substrate stresses (`B-*`).

| # | Open Problem | State | Cross-Reference | Exact Remaining Target |
| :---: | :--- | :---: | :--- | :--- |
| 20.1 | Non-perturbative 4D quantum gravity | Unresolved | `FP-01`, `B-15`, `B-52`, `Vibe.CurvedOverlapGravityAndDelta3EPRL` | Unconstrained `SL(2, ℂ)` multi-hinge spin foams, UV-complete 4D continuum diffeomorphism invariance, and dynamical curved geometry from bare beats. |
| 20.2 | Black hole information paradox and singularities | Unresolved | `FP-02`, `Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB` | Full 3+1D dynamically backreacting gravitational collapse, Hawking evaporation, and interior singularity resolution from bare unitary beats. |
| 20.3 | Continuum 4D Yang-Mills existence and mass gap | Unresolved | `FP-03`, `Vibe.OsterwalderSchraderContinuumMassGap`, `Vibe.CertifiedB17YangMillsAndWittenSchrodinger` | Unconditional proof of `lim_{a → 0⁺} Δ(a)/a ≥ m > 0` across the `Vibe.CertifiedB17YangMillsAndWittenSchrodinger` crossover windows (`SU(2)` `[0.317, 18.563]` and `SU(3)` `[0.601, 49.500]`) plus full `N`-point `D₄` OS RP. |
| 20.4 | Non-perturbative 3+1D chiral lattice gauge theory | Unresolved | `FP-04`, `Vibe.LiveNonAbelianChiralSlabSMG`, `Vibe.ChiralGaugeSMG4D` | Unquenched infinite-volume 3+1D continuous `SU(3) × SU(2)_L × U(1)_Y` chiral lattice gauge theory evading Golterman-Shamir obstructions. |
| 20.5 | Gauge couplings (`α = 1/137.036`) and proton decay | Unresolved | `FP-05`, `Vibe.PhysicsWallsAndIdentifiability` | Zero-parameter bare-geometry derivation of `α, α_s, sin² θ_W(M_Z)` and experimental proton-decay test at Hyper-Kamiokande (`EXP-12`). |
| 20.6 | Electroweak hierarchy, Higgs mass, vacuum stability | Unresolved | `FP-06`, `Vibe.LoopLorentzProtectionAndHierarchy`, `Vibe.ModularFlavorHiggs` | Deriving `v = 246.22 GeV`, `m_H = 125.13 GeV`, and `k_* = 20` stabilization with zero continuous UV bulk inputs (`EXP-13`). |
| 20.7 | Quantum measurement and single-outcome actualization | Unresolved | `FP-07`, `Key 8`, `Vibe.BornMeasureUniqueness3434` | Postulate-free derivation of single-shot `|c_k|²` sampling from unitary beats or empirical discrimination against GRW/CSL/DP (`EXP-21`, `EXP-22`). |
| 20.8 | Flavor puzzle: fermion masses and CKM mixing | Unresolved | `FP-08`, `Vibe.FlavorAndHiggsClosure`, `Vibe.CrossSectorLocksAndQCAFoundations` | Zero-input derivation of all 9 charged fermion masses and 4 CKM parameters (`|V_us| = 0.2250`, `EXP-15`). |
| 20.9 | Strong-CP problem and origin of `CP` violation | Unresolved | `FP-09`, `Vibe.BreakthroughAlgebra`, `Vibe.ModularFlavorHiggs` | Deriving UV Nelson-Barr scalar-portal sequestering and CKM `δ` from bare beats, plus nEDM / axion lab tests (`EXP-14`, `EXP-17`). |
| 20.10 | Neutrino masses, ordering, and Majorana nature | Unresolved | `FP-10`, `Vibe.CrossSectorLocksAndQCAFoundations` | Deriving modular `τ` and `M_R` from bare geometry, plus experimental tests at JUNO, DUNE, and LEGEND-1000 (`EXP-16`). |
| 20.11 | Dark matter particle identity and `σ_SI` | Unresolved | `FP-11`, `B-66`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Experimental discovery and UV origin of viable `Λ_IR = 1,189.8 GeV` IR-brane dark multiplet (`c_rad < 0.124` IR-brane or `< 0.272` bulk-SM, heavy `k = 19` radion, or Higgs portal), axion, or SIMP (`EXP-17..20`). |
| 20.12 | Cosmological constant and dark energy `w(z)` | Unresolved | `FP-12`, `Vibe.LorentzYMUnimodularCC`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Fixing residual unimodular `Λ_int ~ 10⁻¹²² M_Pl²` from bare geometry, resolving `k_Λ = 4 k_EW` convention mismatch, and testing `w(z)` (`EXP-02`). |
| 20.13 | Primordial inflation, Past Hypothesis, `H₀` / `S₈` | Unresolved | `FP-13`, `B-18`, `B-42`, `Vibe.FoliationFreeQCAAndRealDataFrontiers`, `Vibe.MacroGRKerrAndCosmologyFrontiers` | Deriving cosmic expansion, `V(φ)`, `A_s`, and low-entropy cusp initial state from bare beats, plus CMB-S4 / LiteBIRD tests (`EXP-01`, `EXP-03`). |
| 20.14 | Baryon asymmetry (baryogenesis / leptogenesis) | Unresolved | `FP-14`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Deriving dynamical `ΔB ≠ 0` and heavy right-handed neutrino scales directly from bare `{3,4,3,4}` beats beyond EFT Boltzmann checks. |
| 20.15 | Dynamical non-Abelian gauge fields and Bell from bare `U` | Unresolved | `VR-01`, `VR-04`, `B-08`, `B-23`, `B-45`, Proposal `008`/`015` | Resolving the author decision on link-bearing `U_*^{3×2}` vs 0-link bare `U` (obstructed by `ℤ₂²¹⁶` and `3^k`) and finite-subgroup freezing. |
| 20.16 | Real-time Lorentz invariance vs fixed-clock `O_h × ℤ_t` | Unresolved | `VR-02`, `B-41`, Proposal `014`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Implementing an explicit asynchronous 12-frame `W(F₄)` triality QCA or Euclidean OS reconstruction eliminating the `1.20 × 10¹²×` Crab violation. |
| 20.17 | Autonomous 4D QEC, kept-self persistence, `C`-odd arrow | Unresolved | `VR-03`, `B-06`, `B-19`, `B-22`, `B-50`, `B-54`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Self-organizing a `[[24,1,8]]₃`-class skin, active rebuilding, sustained `C`-odd cycle mean, and KMS/FDT thermodynamics on unmodified bare `U`. |
| 20.18 | Consciousness unity boundaries, valence, `AxiomE` | Unresolved | `VR-05`, `EXP-33`, `EXP-34`, `EXP-35`, `Vibe.FoliationFreeQCAAndRealDataFrontiers` | Executing archival intracranial sEEG (`EXP-34`), callosotomy (`EXP-35`), and source-localized `N = 84` TMS-EEG (`EXP-33`) alongside independent `AxiomE`. |

---

## Section 21: Complete Gap-Closure Blueprint

Across all `87` `Unresolved` items (plus `3` thin `Compatible` items `3.22`, `3.23`, `17.17` lacking formal Lean proofs), `18` are irreducible open physics or base-substrate walls (Section 20) and `13` are open UV parameter derivations (Section 15). The remaining `56` `Unresolved` items split cleanly into `53` missing formal and computational QFT/math machinery items across Packages QFT-1 through QFT-5 (constructible in Lean `4.35.0` and deterministic TypeScript/Rust on the existing 4D `D₄` and `{3,4,3,4}` substrate) and `3` foundational or deferred algebraic boundary items (`3.25`, `5.21`, `6.10`) tracked explicitly in Package QFT-6 alongside Sections 15 and 20, giving a `1-to-1` partition of all `87` `Unresolved` items with zero dropped entries.

### Package QFT-1: Relativistic Scattering and EFT Positivity Bounds

- **Gaps closed:** `8.11` (Dyson series), `8.12` (3+1D `S`-matrix), `8.13` (LSZ reduction), `8.17` (optical theorem and unitarity cuts), `8.18` (crossing symmetry), `8.33` (Bloch-Nordsieck / KLN IR cancellation), `17.15` (analyticity and EFT positivity bounds), `17.17` (perturbative `J = 0` partial-wave unitarity), and `19.15` (Weinberg soft photon / graviton factorization).
- **Exact Lean `4.35.0` formalization recipe (`Vibe.RelativisticScatteringAndPositivity`):**
  1. Prove the algebraic optical theorem `2 Im T_{ii} = ∑_k |T_{ki}|²` directly from finite-dimensional `S† S = I` with `S = I + i T`, plus strict forward-amplitude positivity `Im M(s, 0) ≥ 0` and partial-wave unitarity circle `|a_J(s) − i/2| ≤ 1/2`.
  2. Prove the exact discrete-to-continuum LSZ amputation identity on a finite `D₄` lattice Green's function (`G_4(p₁..p₄) = (∏ G_2(p_i)) M_4(p₁..p₄)`), isolating the on-shell `1/(p² − m² + i ε)` residue `Z` and verifying invariance under field redefinitions (`φ → φ + c φ²`).
  3. Prove crossing symmetry `M(s, t, u) = M(u, t, s)` for scalar `φ⁴` and `2 → 2` gauge-boson amplitudes, together with the twice-subtracted forward dispersion relation proving strict EFT positivity `c₂ > 0` for the leading dimension-8 `(∂φ)⁴` Wilson coefficient (Adams-Arkani-Hamed-Dubovsky-Nicolis-Rattazzi bound) with a superluminal `c₂ < 0` negative control.
  4. Prove exact Bloch-Nordsieck infrared cancellation (`dσ_virtual(λ_IR) + dσ_soft(λ_IR, ΔE) = finite` as `λ_IR → 0⁺`) for 1-loop QED electron scattering and Weinberg's soft-photon factor `∑_n η_n Q_n (p_n · ε) / (p_n · k)` gauge invariance `∑_n η_n Q_n = 0`.
- **Exact TS / Rust numerical verification recipe (`test/verify/relativistic-scattering-and-positivity.ts`):**
  1. Compute exact 3+1D `2 → 2` Compton (`e γ → e γ`), Bhabha (`e⁺ e⁻ → e⁺ e⁻`), Møller (`e⁻ e⁻ → e⁻ e⁻`), and `φ⁴` 1-loop amplitudes on the 4D `D₄*` Brillouin torus, verifying `s ↔ u` / `s ↔ t` crossing to `< 10⁻¹²`.
  2. Verify the 1-loop optical theorem (`2 Im M_1-loop(s, t = 0) = ∫ dΠ₂ |M_tree|²`) by live 4D `D₄*` Cutkosky phase-space quadrature (`err < 10⁻¹⁰`), paired with a non-unitary ghost-propagator negative control breaking positivity.
  3. Compute the `J = 0` partial-wave `W_L W_L → W_L W_L` amplitude with and without Higgs exchange, confirming exact cancellation of the `s / v²` unitarity-violating growth at `m_H = 125.13 GeV` vs the Higgsless `√s_c = √(8π) v ≈ 1.23 TeV` ceiling.

### Package QFT-2: Non-Abelian BRST Cohomology and Slavnov-Taylor Identities

- **Gaps closed:** `3.17` (nilpotent exterior Grassmann algebra `θ² = 0`), `7.12` (Faddeev-Popov ghosts and Nakanishi-Lautrup auxiliaries), `9.11` (Faddeev-Popov determinant), `9.12` (BRST symmetry and cohomology), `9.13` (Slavnov-Taylor identities), `9.14` (Gribov ambiguity and horizon), `9.22` (Goldstone equivalence theorem), and `13.13` (Wess-Zumino consistency conditions).
- **Exact Lean `4.35.0` formalization recipe (`Vibe.NonAbelianBRSTAndSlavnovTaylor`):**
  1. Formalize a finite-dimensional nilpotent exterior Grassmann algebra (`θ_i θ_j + θ_j θ_i = 0`, `θ_i² = 0`, closing `3.17` cleanly apart from Clifford CAR operators) and build the graded Grassmann-Lie differential `s` on `(A_μ^a, c^a, c̄^a, B^a)` for `SU(2)` and `SU(3)` using the exact `su(3)` structure constants `f^{abc}` from `Vibe.DynamicalGauge3D4DSU3`, proving exact nilpotency `s² A = 0`, `s² c = 0`, `s² c̄ = 0`, `s² B = 0` via the Jacobi identity, and proving `s ℒ_eff = 0` for `ℒ_eff = ℒ_YM + s(c̄^a (∂ · A^a + (ξ/2) B^a))`.
  2. Prove the Kugo-Ojima quartet mechanism and physical-state BRST cohomology `H⁰(s) = ker(Q_B) / im(Q_B)` on a finite `2`-mode gauge-ghost Fock space, proving exact cancellation of unphysical longitudinal and timelike photon/gluon polarizations against ghost-antighost pairs (with a wrong-sign bosonic-ghost negative control breaking norm positivity).
  3. Prove the tree-level and 1-loop non-Abelian Slavnov-Taylor identity `k₁^μ Γ^{abc}_{μνρ}(k₁, k₂, k₃) = ...` linking the 3-gluon vertex to the ghost-gluon vertex and vacuum polarization, plus the Wess-Zumino consistency condition `s ω₄¹ = −d ω₃²` for the non-Abelian anomaly descent chain.
  4. Prove the tree-level Electroweak Goldstone Equivalence identity `M(W_L⁺ W_L⁻ → W_L⁺ W_L⁻) = M(φ⁺ φ⁻ → φ⁺ φ⁻) + O(M_W² / s)` from the `R_ξ` BRST Ward identity `k^μ W_μ^a − i M_W φ^a = 0`.
- **Exact TS / Rust numerical verification recipe (`test/verify/non-abelian-brst-and-slavnov-taylor.ts`):**
  1. Evaluate the 1-loop `D₄*` `SU(2)` and `SU(3)` gluon self-energy `Π_{μν}^{ab}(q)` including the Faddeev-Popov ghost loop, verifying exact transversality `q^μ Π_{μν}^{ab}(q) = 0` (`< 10⁻¹³`) and proving that omitting the ghost loop breaks transversality by `O(1)` (`11/3` vs `10/3` wrong β-function coefficient).
  2. Solve the discrete Faddeev-Popov operator `M_FP(A) = −∇ · D(A)` on 3D `D₃` and 4D `D₄` `SU(2)` lattice configurations in Landau/Coulomb gauge, locating explicit Gribov copies (`det M_FP = 0` horizon crossings), verifying that the first Gribov region `Ω = {A : ∂ · A = 0, M_FP(A) > 0}` is convex and bounded, and measuring the Zwanziger horizon function `H(A)`.
  3. Benchmark `W_L W_L` scattering vs Goldstone `φ φ` scattering across `√s ∈ [0.5, 10] TeV`, verifying `O(M_W² / s)` convergence (`slope = −2.00`).

### Package QFT-3: Relativistic Bound States and Trace Anomaly

- **Gaps closed:** `5.17` (Bethe-Salpeter equation), `5.18` (Callan-Symanzik PDE), `8.22` (Operator Product Expansion), `11.15` (Wilson-Fisher fixed point), `11.25` (Zamolodchikov `c`-theorem / 4D `a`-theorem), `13.7` (scale / trace / conformal anomaly), `13.10` (`'t Hooft` anomaly matching), `13.12` (Fujikawa Jacobian), and `14.22` (hadronization string-fragmentation baseline).
- **Exact Lean `4.35.0` formalization recipe (`Vibe.BoundStatesOPEAndTraceAnomaly`):**
  1. Prove the ladder Bethe-Salpeter eigenvalue contraction and Wick-Cutkosky bound-state spectrum `g² / (16 π²) = n(n + 1)` in Euclidean 4-momentum space, plus the exact Goldstone pion masslessness identity (`P² = 0` solution of the axial-vector Ward-Takahashi-consistent rainbow-ladder BSE when `m_q = 0`, reproducing GMOR `f_π² m_π² = −2 m_q ⟨q̄q⟩`).
  2. Formalize the Callan-Symanzik differential operator `(μ ∂_μ + β(g) ∂_g + n γ_φ(g)) G^{(n)} = 0`, proving exact solution scaling via the running coupling `ḡ(t)` and anomalous-dimension integral `exp(n ∫ γ_φ dt)`, plus the 1-loop `4 − ε` Wilson-Fisher fixed point `g_* = 16 π² ε / (N + 8)` and Zamolodchikov `c`-function monotonicity `dc/dt ≤ 0`.
  3. Prove the exact QCD and QED trace anomaly identity `T^μ_μ = (β(g) / (2g)) F_{μν}^a F^{a μν} + (1 + γ_m) ∑_f m_f q̄_f q_f` from scale-variation differentiation of the renormalized effective action, plus the Fujikawa regulated-trace identity `lim_{M → ∞} Tr(γ₅ e^{−D²/M²}) = (g² / (16 π²)) ∫ F F̃` and UV-to-IR `'t Hooft` anomaly matching `A_{UV}^{SU(N_f)³} = A_{IR}^{baryon/WZW}` for `N_c = 3` QCD (`N_f = 2, 3`).
- **Exact TS / Rust numerical verification recipe (`test/verify/bound-states-ope-and-trace-anomaly.ts`):**
  1. Solve the homogeneous 4D Euclidean ladder Bethe-Salpeter equation numerically by Chebyshev-Gauss quadrature for positronium (`α` Rydberg limit) and chiral-limit mesons on `D₄`, checking exact `m_π² ∝ m_q` GMOR scaling and the axial Ward-Takahashi identity.
  2. Compute the short-distance SVZ Operator Product Expansion of the vector current correlator `Π(Q²) = C_I(Q²) + C_4 ⟨(α_s/π) G²⟩ / Q⁴ + C_6 ⟨q̄q⟩² / Q⁶` against `D₄` lattice correlators, extracting the gluon condensate and verifying the trace-anomaly proton mass decomposition `M_p = M_q + M_trace`.
  3. Build a deterministic 1+1D Schwinger / Lund-string fragmentation benchmark (`e⁺ e⁻ → q q̄ →` mesons) as a controlled hadronization baseline while explicitly disclosing 3+1D non-perturbative jet hadronization as Tier C.

### Package QFT-4: Algebraic QFT and Modular Localization

- **Gaps closed:** `3.4` (rigged Hilbert space / Gelfand triple), `3.22` (AF `C*`-algebras / GNS), `3.23` (Type III₁ von Neumann factors), `4.20` (Wigner Poincaré little groups), `5.20` (Gross-Pitaevskii BEC), `8.10` (functional / Berezin integration), `8.23` (Schwinger-Keldysh closed-time-path formalism), `17.10` (relativistic 3+1D spin-statistics), `17.13` (Wightman axioms), `17.14` (Haag-Kastler axioms), `17.16` (asymptotic completeness), `17.18` (Reeh-Schlieder theorem), `17.19` (Bisognano-Wichmann modular localization), and `18.18` (`AQFT`).
- **Exact Lean `4.35.0` formalization recipe (`Vibe.AlgebraicQFTModularAndWigner`):**
  1. Formalize the discrete Haag-Kastler net `𝒪 ↦ 𝒜(𝒪)` on finite causal diamonds of `{3,4,3,4}` and `D₄`, proving exact isotony (`𝒪₁ ⊆ 𝒪₂ ⇒ 𝒜(𝒪₁) ⊆ 𝒜(𝒪₂)`), Einstein causality (`𝒪₁ ⊥ 𝒪₂ ⇒ [𝒜(𝒪₁), 𝒜(𝒪₂)] = 0`), causal-shadow time-slice axiom `𝒜(D(Σ)) = 𝒜(Σ)` bridged to `Vibe.CausalFoliation`, and the finite-dimensional GNS representation theorem from a positive state `ω`.
  2. Prove the exact Tomita-Takesaki modular involution `J`, modular operator `Δ = S† S`, and KMS periodicity condition `ω(A σ_{i β}(B)) = ω(B A)` on finite-dimensional full-rank density matrices, isolating the exact continuum scaling boundary where finite Type I factors transition to Type III₁ (no pure-state trace, diverging entanglement entropy) and proving the Bisognano-Wichmann Rindler-wedge modular Hamiltonian `K_W = 2π ∫_{x₁ > 0} x₁ T_{00} d³x` for free relativistic fields (explicitly contrasted against the `81.67%` 3-body nonlocal modular weight on 6-qutrit interacting clusters in `Vibe.TensorJacobsonAndHyperbolicBath`).
  3. Formalize Wigner's induced-representation little groups in Lean: prove that the stabilizer of `p = (m, 0, 0, 0)` in `SO⁺(3,1)` is `SO(3)` (double cover `SU(2)`, yielding discrete spin `j ∈ (1/2) ℕ`) and the stabilizer of `p = (E, 0, 0, E)` is `ISO(2)` (yielding helicity `h ∈ (1/2) ℤ` once continuous translations act trivially), and prove the free-field 3+1D spin-statistics theorem (commutators for half-integer spin break microcausality or energy positivity, anticommutators for integer spin break microcausality).
  4. Formalize the Schwinger-Keldysh `2 × 2` contour-ordered Green's function matrix `(G^T, G^<, G^>, G^{T̄})` identity `G^T + G^{T̄} = G^< + G^>` and exact thermal fluctuation-dissipation theorem `G^<(ω) = −i n_B(ω) A(ω)` / `G^>(ω) = −i (1 + n_B(ω)) A(ω)`.
- **Exact TS / Rust numerical verification recipe (`test/verify/algebraic-qft-modular-and-wigner.ts`):**
  1. Compute exact modular Hamiltonians `K_A = −ln ρ_A` of 1+1D and 3+1D `D₄` free lattice scalars and Dirac fermions on half-space Rindler wedges (`L = 16..64`), verifying convergence of `K_A` to the local Bisognano-Wichmann ramp `2π x₁ T_{00}` (`R² > 0.999`) and measuring the explicit Reeh-Schlieder cyclic-vector rank on local subalgebras.
  2. Run live Schwinger-Keldysh Keldysh-contour nonequilibrium quenches on both flat `D₄` and `{3,4,3,4}` Coxeter balls, verifying the exact Keldysh causality identity `G^R(t, t') = 0` for `t < t'` and quantifying KMS/FDT thermalization vs non-amenable boundary escape (`B-22`).

### Package QFT-5: Generalized Symmetries and Double Copy

- **Gaps closed:** `3.24` (Hopf algebra), `9.17` (`'t Hooft` magnetic disorder loops), `12.4` (Pontryagin and Stiefel-Whitney classes), `12.10` (Skyrmions), `12.22` (knot and link invariants), `13.15` (mixed `0`-form/`1`-form `'t Hooft` anomalies), `19.6` (generalized `1`-form `ℤ₃` / `ℤ₂` center symmetries), `19.7` (non-invertible Kramers-Wannier / `Rep(D₄)` symmetries), `19.8` (electric-magnetic `SL(2, ℤ)` duality), `19.11` (color-kinematics `BCJ` duality and gravitational double copy), `19.12` (spinor-helicity and `BCFW` recursion), `19.13` (amplituhedron and positive geometries), `19.14` (asymptotic `BMS` symmetry), `19.18` (twistor theory), `19.25` (large-`N` planar scaling), and `19.26` (Borel resurgence toy model).
- **Exact Lean `4.35.0` formalization recipe (`Vibe.GeneralizedSymmetriesAndDoubleCopy`):**
  1. Formalize `1`-form `ℤ₃` center symmetry directly on the 4D `D₄` `{3,3,4,3}` cellular 2-chain complex: define the codimension-2 topological Gukov-Witten / center surface operator `U_g(Σ₂)` (`g ∈ ℤ₃`), prove exact topological invariance under 3-cell deformations (`∂₃` coboundary), formalize discrete Stiefel-Whitney (`w₁, w₂ ∈ H^*(M; ℤ₂)`) and Pontryagin (`p₁`) characteristic classes (`12.4`), and prove the exact 4D Wilson-`'t Hooft` braiding algebra `W(C) T(C') = ω^{Link(C, C')} T(C') W(C)` (linking number in `S³`) together with the mixed `θ = π` `CP × ℤ_N^{(1)}` `'t Hooft` anomaly witness on `T⁴` with nontrivial `w₂` background flux.
  2. Construct finite Hopf algebras `(H, m, η, Δ, ε, S)` verifying coassociativity and the antipode axiom (`3.24`) alongside exact finite non-invertible fusion-category symmetry operators `D` on a 1D/2D `ℤ₃` Potts / Ising spin chain obeying `D × D = 1 + η + η²` (invertible `η³ = 1`, non-invertible `D† D = 3 P_{sym}`), proving `D` commutes with the self-dual Hamiltonian while having a nontrivial kernel (non-invertibility).
  3. Prove the exact 4-point tree-level `BCJ` color-kinematics Jacobi identity `n_s + n_t + n_u = 0` (`s + t + u = 0`) and Kawai-Lewellen-Tye (`KLT`) / double-copy factorization `M_4^{GR} = −s A_4^{YM}(1,2,3,4) A_4^{YM}(1,2,4,3)` using exact 4D massless spinor-helicity brackets `⟨ij⟩ [ji] = 2 p_i · p_j`, Schouten's identity, and the Penrose twistor incidence relation `μ^{α̇} = −i x^{α α̇} λ_α` (`19.18`), scoping non-SUSY positive-geometry / Grassmannian tree kinematics (`19.13`) explicitly apart from planar `N = 4` SYM.
  4. Prove `4D` Maxwell `SL(2, ℤ)` electric-magnetic duality invariance of the energy-momentum tensor under `(E, B) ↦ (B, −E)` and `τ → −1/τ` on self-dual `D₄` cochains, plus exact Kauffman-bracket Reidemeister invariance (`12.22`) bridged to the 2+1D `SU(3)₁` MTC and topological `B = 1` hedgehog winding (`π₃(SU(2)) = ℤ`) for chiral Skyrmions (`12.10`).
- **Exact TS / Rust numerical verification recipe (`test/verify/generalized-symmetries-and-double-copy.ts`):**
  1. Simulate 4D `D₄` `ℤ₃` and `SU(3)` lattice gauge theory with explicit `'t Hooft` magnetic flux twists (`Z_twist / Z_0`), verifying dual perimeter-vs-area behavior (`⟨W⟩ ~ e^{-σ A}` paired with `⟨T⟩ ~ e^{-μ P}` in the confined phase, swapping in the deconfined `L_t = 2` control), and evaluate Kauffman/Jones invariants (`12.22`) on trefoil and Hopf-link braids plus the radial `B = 1` Skyrme-model baryon profile (`12.10`).
  2. Numerically verify 4-point and 5-point `BCFW` Parke-Taylor MHV gluon amplitudes `A_n^{MHV}`, their `KLT` gravitational double copy `M_4^{GR}, M_5^{GR}`, and momentum-twistor / positive-Grassmannian tree ratios (`19.13`, `19.18`) against Feynman-rule amplitudes (`err < 10⁻¹³`).
  3. Audit `SU(N)` large-`N` planar scaling (`N = 2, 3, 4` `D₄` strong-coupling plaquette expansion) and 1D quartic anharmonic Borel-Padé resurgence trans-series as clean quantitative baselines.

### Package QFT-6: Explicit Incompatible Exclusions and Irreducible Physics / Base-Substrate Walls

Do **not** waste engineering cycles trying to force the `10` `Incompatible` structures into `vibe`. Every one of them conflicts with a proved no-go theorem, experimental bound, or foundational axiom:

1. **Minimal non-SUSY `SU(5)` (`2.1`):** Excluded experimentally by Super-Kamiokande proton-decay limits (`7.14 × 10²³ yr < 2.4 × 10³⁴ yr`). Keep `Spin(10)/ℤ₆ →` Pati-Salam.
2. **10D/11D String Theory, M-Theory, `E₈ × E₈`, and `Spin(32)/ℤ₂` (`2.9`, `2.10`, `18.14`):** Excluded by `Vibe.Uniqueness4D` selecting 4D `{3,4,3,4}` uniquely and by the absence of continuous extended strings or extra flat compactified dimensions.
3. **Supersymmetry (`SUSY`), Supergravity (`SUGRA`), Haag-Łopuszański-Sohnius graded extensions, and spin-`3/2` Rarita-Schwinger fields (`5.10`, `7.9`, `10.20`, `10.21`, `18.15`):** Excluded by `vibe`'s non-SUSY minimal architecture (only `N = 4` SYM's `a₀ = 0, N_eff = 0` identity is kept as a textbook calibration point).
4. **Massless interacting higher-spin fields `s > 2` (`7.11`):** Excluded in flat 4D spacetime by Weinberg-Witten and Coleman-Mandula limits and incompatible with the 24-port local substrate.
5. **Unmodified 0-link bare-`U` spinors, spin-1 gauge bosons, and fixed-clock `O_h × ℤ_t` real-time Lorentz invariance:** Formally obstructed by `3^k` determinant parity (`Vibe.ChiralWalkAndCurvedHorizon`), `ℤ₂²¹⁶` line-parity (`Vibe.CanonicalUnifiedQCA`), and `1.20 × 10¹²×` Crab Nebula splitting (`Vibe.FoliationFreeQCAAndRealDataFrontiers`).

Finally, keep the **six irreducible physics and base-substrate walls** plus the **one deferred exceptional-algebraic outlier** (`34` `Unresolved` items total: all `18` Section 20 walls, all `13` Section 15 open UV parameters, and `3.25`, `5.21`, `6.10`) sharply separated from Packages QFT-1 through QFT-5:

1. **Live base-substrate decisions (`20.15`, `20.16`, `20.17` / `B-19`, `B-50`, `B-54`, `B-41`, `B-23`, `B-45`):** Requires an explicit author ruling on Proposal `014` (foliation-free 12-frame `W(F₄)` QCA vs Euclidean OS reconstruction) and Proposal `008`/`015` (adopting link-bearing `U_*^{3×2}` vs keeping bare `U` strictly kinematic), plus solving autonomous self-maintaining skin formation on `{3,4,3,4}`.
2. **Clay 4D Continuum Yang-Mills Mass Gap (`20.3`, `15.14` / `FP-03`):** Bridging the `Vibe.CertifiedB17YangMillsAndWittenSchrodinger` crossover windows (`SU(2)` `[0.317, 18.563]` and `SU(3)` `[0.601, 49.500]`) unconditionally as `a → 0⁺` plus full `N`-point `D₄` Wilson-plaquette OS RP.
3. **Non-Perturbative 3+1D Chiral Lattice Gauge Theory (`20.4` / `FP-04`):** Unquenched continuous non-Abelian chiral gauge simulation evading Golterman-Shamir composite mirror obstructions.
4. **Background-Independent 4D Quantum Gravity and Evaporation (`20.1`, `20.2`, `15.3`, `5.21` / `FP-01`, `FP-02`):** Unconstrained multi-hinge `SL(2, ℂ)` spin foams, resolving microscopic local modularity past the `81.67%` cluster obstruction, dynamical curved geometry from bare beats, and the open status of canonical Wheeler-DeWitt `Ĥ |Ψ⟩ = 0` quantization (`5.21`) relative to unitary beats, Regge, and spin foams.
5. **Zero-Parameter Standard Model and Cosmological Moduli (`20.5`, `20.6`, `20.8`, `20.9`, `20.10`, `20.12`, `15.5`, `15.6`, `15.7`, `15.8`, `15.9`, `15.10`, `15.11`, `15.15`, `15.16`, `15.17`, `15.18` / `FP-05`, `FP-06`, `FP-08`, `FP-09`, `FP-10`, `FP-12`):** Deriving `e, α, α_s, g_s, g, g', G_F, λ, v, m_H, y_f, |V_us|, M_R, Λ_int` from discrete geometry without continuous UV inputs.
6. **Irreducible Postulates and Empirical Laboratory / Astrophysical Protocols (`20.7`, `20.11`, `20.13`, `20.14`, `20.18`, `6.10` / `FP-07`, `FP-11`, `FP-13`, `FP-14`, `VR-05`):** External SI unit anchors, operational Born sampling (`Key 8`) and single-outcome measurement actualization (`6.10`), psychophysical postulate `AxiomE`, Past Hypothesis, and live experimental discriminators (`EXP-01` through `EXP-40`).
7. **Deferred Exceptional-Algebraic Outlier (`3.25`):** Exceptional Jordan algebra `J₃(𝕆)` remains unformalized outside the active `Spin(10)/ℤ₆` and `{3,4,3,4}` closure path (while octonions `𝕆` themselves are verified in `Vibe.HurwitzCompositionAlgebra`).
