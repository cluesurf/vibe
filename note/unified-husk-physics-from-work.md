# Unified Husk Physics from Frontier Work

This note documents the formal Lean 4.35.0 unification and deterministic Rust cross-verification bridging all six Wave-3 and Wave-4 pure-math frontier modules from `cluesurf/work` onto Vibe Theory's Key 1 architecture (`Physics is the husk, experience is the bulk`), using the flat 4D `D_4` lattice as a stand-in beside the curved 4D `{3,4,3,4}` honeycomb mesh (under Key 6, flat `D_4` results do not carry over automatically to the curved `{3,4,3,4}` honeycomb beyond one dock over one beat).

All formal statements live in `code/proof/Vibe/UnifiedHuskPhysicsFromWork.lean`, all deterministic numerical audits live in `code/compute/physics/unified-husk-physics-from-work-rust/`, and the fail-closed cross-verifier with 12 live computational mutants lives in `test/verify/unified-husk-physics-from-work.ts`. Every Lean theorem depends strictly on `[propext, Classical.choice, Quot.sound]` with zero `sorry`, zero `admit`, zero `axiom`, zero `native_decide`, and zero `unsafe`.

## Canonical Verification Digests

- Full mode (`results-full.json`): `5b59873fcf151cc2698e262c78f887f03142eb87544b8aa93afe795154a460b0`
- Smoke mode (`results-smoke.json`): `3a58f84dd033498962d64af1986c49bf5cbf2a02d4f661314ca765c6686f9684`

## Six Unified Bridge Theorems

| Bridge Theorem (`Vibe.UnifiedHuskPhysicsFromWork`) | Imported `Work.*` Module | Vibe Problems Addressed | Architectural Role |
| --- | --- | --- | --- |
| `thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy` | `Work.D4DynamicalQCAGaugeConfinement` | `VR-01`, `VR-04` | Upgrades bare 0-link husk docks to link-carrying flat `D_4` gauge QCA with depth-9 schedule and self-confined Bell channeling |
| `thm_uhp_induced_gravity_weyl_ghost_pivot_to_horosphere_rs2_and_page_curve` | `Work.CurvedD4InducedGravityAndModularSign`, `Work.GhostFreeDiscreteGravityAndPageCurve` | `FP-01`, `FP-02` | Formalizes the Key 1 bulk-husk pivot away from 1-loop induced husk gravity to ghost-free `D_4` IDG2, horosphere RS-II, bounce, and unitary `{3,4,3,4}` Page curve |
| `thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows` | `Work.Spin7MirrorDynamicalGapAndD4Continuum`, `Work.Spin10UnificationModularFlavorAndStrongCP` | `FP-04`, `FP-05` | Establishes quartic `e^{-4 m_dw L_5}` chiral window, `D_4` ghost decoupling, and broken-`D`-parity `Spin(10)` `G_3221` proton-decay survival |
| `thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip` | `Work.Spin10UnificationModularFlavorAndStrongCP` | `FP-06`, `FP-08`, `FP-09`, `FP-10` | Proves `1.011 x 10^{11}x` scalar sequestration (`Delta_R != Sigma`), off-cusp `A_4` gCP suppression, and `tau = i` Type-I seesaw Normal Ordering flip |
| `thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024` | `Work.Spin10UnificationModularFlavorAndStrongCP` | `FP-11` | Replaces Vibe's LZ-2024-excluded pure-Dirac dark twins with the `Z_3 x 2T` `500 keV` inelastic Majorana dark sector |
| `thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries` | `Work.HaldaneHomotopyDisentanglerGapClosure` | `FP-03`, `FP-07`, `FP-12`, `FP-13` | Imports operator-level and `M = 11` weighted open-chain Knabe and non-FF spectral-gap bounds while encoding every remaining Tier C, Key 6, and Key 8 boundary explicitly |

## Link-Upgraded `D_4` QCA and Waveguide-Free Bell Channeling

In the bare 0-link 24-port `D_4` automaton on a single dock, no nontrivial gauge field propagates (`VR-01`), and isotropic 24-port dispersal dilutes any single outgoing link amplitude to `eta = 1/24` (`0.041667`), which yields a Garg-Mermin CHSH score `S_GM = 1.8417 < 2` and falls far below the Eberhard detection threshold `2/3` (`VR-04`).

`thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy` resolves both obstructions structurally on the upgraded link-carrying flat 4D `D_4` stand-in mesh (whose results do not carry over automatically to the curved `{3,4,3,4}` honeycomb beyond one dock over one beat under Key 6). The `32` canonical equilateral triangles of `D_4` partition into `chi_P = 8` disjoint layers of `4` triangles each with uniform root incidence `8` and `0` edge collisions, giving a strictly parallelizable, depth-9 pure-gauge QCA step (`1` electric layer plus `8` plaquette layers, or depth-34 with matter). Replacing real unphased `SO(5)` link operators (which yield a skew-Hermitian triangle plaquette `P_real^dagger = -P_real`) with `i`-phased link operators yields a Hermitian triangle operator (`||P - P^dagger||_F = 0.0`) that commutes exactly with all `9` vertex `SU(2)` Gauss generators (`max ||[G_v^a, P]||_F = 0.0`, `max ||[G_v^a, H_E]||_F = 0.0`). On the flat 4D `D_4` transverse shell (`z_perp = 22`), strong-coupling electric-flux confinement concentrates pair propagation along the flux tube without external waveguides. At `g^2/J = 35`, `eta = 0.7768 > 2/3` clears the Eberhard bound. At `g^2/J = 50`, `eta = 0.8766` and `S_GM = 2.2038 > 2`. At `g^2/J = 120`, `eta = 0.9761` and `S_GM = 2.6962 > 2`, bounded above by the exact 5-state `L = 3` string-breaking ground-state crossing at `2 m_c / g^2 = 1.5` (`L < 2 m / sigma`).

## Architectural Pivot to Ghost-Free Bulk-Husk Gravity

A central result of this unification is a formal architectural pivot inside Vibe Theory's Key 1 program (`FP-01` and `FP-02`).

`Work.CurvedD4InducedGravityAndModularSign` proves that for the minimal SM spectrum (`a_0 = -62`, `w_spin(xi = 0) = 1`), any perturbative 1-loop induced-gravity action with non-negative Higgs curvature coupling `xi >= 0` produces a tachyonic spin-2 Weyl ghost below the UV cutoff whenever `ln(Lambda / mu) > 5`. Allowing negative `xi < 0` triggers the exact Higgs-scalaron seesaw identity `(m_2 / Lambda)^2 * (m_0 / Lambda)^2 <= 5 / L^2` (evaluated at `xi = -10` and `L = 5` as `0.002758 <= 0.2`), forbidding simultaneous decoupling of both ghost and scalaron modes. Naive 1-loop induced husk gravity is therefore ruled out.

Importing `Work.GhostFreeDiscreteGravityAndPageCurve` replaces perturbative 1-loop husk gravity with the Key 1 bulk-husk mechanism. At nonlocality scale `M_s = 1.5`, the nonlocal `D_4` IDG2 form factor has exactly `1` pole in the complex disk (`|z| < 3`) with positive residue `+1.000000` (contrasted with Stelle quadratic gravity's `2` poles and negative ghost residue `-1.000000`) and strong timelike UV damping (`2.64 x 10^{-9}` at `k^2 = -10` with `M_s = 1.5`). On the discrete `AdS_5` horosphere throat, the warped Sturm-Liouville graviton operator is positive semidefinite (`m^2 >= 0`), localizes a normalizable massless zero mode (`E_0 = 3.20 x 10^{-16}`, infinite-throat norm convergence error `3.63 x 10^{-14}`), and satisfies a strict weighted-Hardy Kaluza-Klein lower bound (`0.004066 <= 0.028206` exact first KK eigenvalue). Both the Hayward regular center (`K(0) = 24 / l^4 = 384`) and the discrete holonomy FLRW bounce (`K(0) = 3368.825`, `max_t K(t) / K(0) = 1.0`) remain strictly curvature-bounded.

In the deterministic 6-qutrit (`729`-dimensional) unitary evaporation benchmark (`FP-02`), radiation entanglement rises from `0.0` to `2.7089` at half-evaporation and returns to `0.0` at full evaporation with exact complementarity (`max |S(R) - S(B)| = 4.44 x 10^{-16}`), contrasting sharply with the monotonic Hawking control (`6.5917`). Coupled to the exponential `{3,4,3,4}` hyperbolic bulk bath (`>= 18^D` shells, `34,012,224` docks at `D = 6`), the ternary Pless `Sym(24)` and `[[23, 1, 8]]_3` CSS code (`0` orthogonality errors) and exact rotated-Petz channel recovery under a nontrivial dense `4 x 4` complex unitary frame (`1.36 x 10^{-15}` at `t = 0` and `1.38 x 10^{-15}` at `t = 0.5`) establish a finite, unitary information-recovery architecture on the Key 1 husk-bulk split.

## Chiral `Spin(7)` Window and `Spin(10)` Survival

`thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows` bridges lattice chiral fermions (`FP-04`) and gauge unification (`FP-05`) onto the flat 4D `D_4` lattice stand-in.

The exact `16 x 16` Cayley four-fermion operator has spectrum `{-14, 0 (x8), +2 (x7)}` with gap `14` to the massless sector, suppressing mirror-chiral tunneling quartically as `e^{-4 m_dw L_5}` (`2.76 x 10^{-6}` vs `1.66 x 10^{-3}` bilinear at `m_dw = 0.8` and `L_5 = 4`). The `D_4` projected ghost pole decays at `3 - 2 sqrt(2) = 0.1716`, its root-summed fourth-order dispersion anisotropy vanishes identically (`0.0` vs `4.0 x 10^{-4}` on `Z^4`), and its certified `SU(5)` `p = 4` scaling window `[0.6213, 7.0362]` is substantially wider than `Z^4`'s `[1.0914, 2.8862]`.

In exact 2-loop Machacek-Vaughn `Spin(10)` running with SM 1-loop slope ratio `115/218 = 0.5275`, minimal `SU(5)` (`tau_p = 1.77 x 10^{24} yr`), `D`-parity-preserving `G_3221D` (`tau_p = 1.14 x 10^{34} yr`), and negative-determinant chains `G_3211` (`-23/15`) and Flipped `SU(5)` (`-989/15`) are all excluded. Broken-`D`-parity `G_3221` (`cplx 10_H`) unifies cleanly at `log10(M_I) = 9.485 < 10.218`, `log10(M_U) = 16.188`, with `tau_p = 5.79 x 10^{36} yr`, clearing Super-Kamiokande (`2.4 x 10^{34} yr`) by more than two orders of magnitude.

## Higgs Stability and Strong-CP Scalar Sequestration

`thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip` unifies four cross-pillar vacuum and flavor constraints (`FP-06`, `FP-08`, `FP-09`, and `FP-10`).

Canonical two-loop SM running hits Higgs vacuum instability at `log10(mu_inst) = 10.218` (`lam_min = -0.01269`), requiring a live-bisected threshold shift `Delta lam = 0.013714` from `Delta_R` at `log10(M_I) = 9.485`. Meanwhile, the full `4 x 4` complex Nelson-Barr determinant gives tree-level `|arg det| = 1.60 x 10^{-16}` plus the Passarino-Veltman 1-loop radiative identity (`I_1(1) = 1/2`) and live Yukawa invariant `c_CP = 0.4288`, bounding the CP-breaking scalar portal at `|lam_{HS}| <= 7.366 x 10^{-8}` to satisfy the neutron EDM bound. Attempting to identify `Delta_R = Sigma` triggers a `1.011 x 10^{11}x` incompatibility gap, proving that the Higgs-stabilizing scalar and the Nelson-Barr CP-breaking scalar must be strictly sequestered.

In the modular flavor sector, the `A_4` syzygy is invariant to `2.29 x 10^{-16}`, leading gCP vanishes identically (`J_CP = 1.06 x 10^{-18}`) for generic 3D `SO(3)` quark rotations with nonzero `|V_ub| = 0.100` and `|V_cb| = 0.515`, and matching the Cabibbo scale against the live leptonic ratio `m_e / m_tau` yields a single-modulus tension ratio of `13.27 > 13.1`. At the self-dual point `tau = i`, the live Dedekind-eta Feruglio neutrino mass matrix has exact zero determinant (`1.20 x 10^{-15}`), forcing the nearby Weinberg operator ratio (`0.877 > 0.60`) into inverted-like tension while the Type-I seesaw inversion flips cleanly to Normal Ordering (`0.000555 < 0.036`).

## Inelastic Majorana Dark Sector

Prior Vibe models using pure-Dirac dark twins (`FP-11`) are strongly excluded by LZ 2024–2025: live cross-section evaluations give exclusions of `3.85x` for a pure-Dirac Higgs-portal (`y = 0.015`, `m = 1000 GeV`), `6.40x` for a pure-Dirac `c_A = 1/3` Higgs-admixed twin (`sin theta = 0.12`), `460.5x` for an axial `Z`-portal (`c_A = 1/3`), and `1.45 x 10^{7}x` for a vector `Z`-portal (`c_V = 1/2`), matching the historical `3.85x` exclusion of Vibe's prior pure-Dirac `V_{q=2}` twin.

`thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024` replaces those excluded pure-Dirac sectors with the exact `Z_3 x 2T` binary tetrahedral spinor dark sector. The central involution `z = -1 in Z(2T)` assigns `-1` to every `2T`-spinor dark state and `+1` to every SM state, forbidding dark decay to all orders in `2T`-equivariant dynamics. Splitting the neutral Dirac doublet into two Majorana eigenstates by `delta m = 500 keV` exceeds the Xenon-131 galactic escape kinematic ceiling `delta m_kin = 374.58 keV`, shutting off tree-level vector and inelastic `Z`-exchange completely.

Direct detection cleanly separates two surviving regimes. The pure 1-loop `1104.3 GeV` thermal inelastic Majorana doublet locks `Omega_c h^2 = 0.120000` with 1-loop spin-independent cross section `1.0 x 10^{-48} cm^2`, sitting `39.76x` below the LZ 2024 limit (`3.98 x 10^{-47} cm^2`) and at `0.237x` of XLZD sensitivity, which is below XLZD reach. By contrast, the inelastic singlet-doublet coannihilation window (evaluated live at `m = 500 GeV, y = 0.004`, `m = 750 GeV, y = 0.005`, and `m = 1104.3 GeV, y = 0.005`, extending up to `8.57x` XLZD across the coannihilation band) clears LZ 2024–2025 (`0.41x` to `0.60x` of the LZ limit) while sitting `3.87x` to `5.72x` (up to `8.57x`) above XLZD sensitivity, giving a concrete next-generation direct-detection target.

## Non-FF Spectral-Gap Stability Bridge

`thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries` imports both the general operator-level weighted open-chain Knabe inequality and the `M = 11` integer weight certificate (`weight_sum = 203`, `A_0 = 3791`, `A_1 = 3556`, `max_{d>=2} A_d = 3250`, `gamma_open >= 0.651577`), the elementary 2-stage Lean gap certificate (`lambda <= 2.000 x 10^{-3}`, `6,666.7x` above the Gaussian baseline, live contraction `0.7384 <= 0.74`, `alpha_tot = 0.0268 <= 0.03`, `Delta_inf >= 0.6808`), the exact Rust Volterra benchmark (`4.01756 x 10^{-3}`, `10,867.1x` above baseline), and the Mobius-Euler conformal resummation at `c = 3/5` (`w_1^2 = 0.390625`, `TB = 0.0625`, `MR L=6 = 0.4224`, `MR L=8 = 0.4883`).

## Proved Scope and Open Tier C Boundaries

Every proved result above is strictly scoped to its explicit hypotheses in `Vibe.UnifiedHuskPhysicsFromWork`. Six major physical and mathematical boundaries remain candidly open at Tier C and are recorded explicitly in both the formal module and the Rust report.

1. The Haldane homotopy remainder `(lambda_*, 1]` remains open beyond the certified `[0, 2.000 x 10^{-3}]` Lean interval (`[0, 4.01756 x 10^{-3}]` Rust interval) up to the AKLT point.
2. The continuum 4D Yang-Mills mass gap (`FP-03`) remains open in the `a -> 0` continuum limit even though strong-coupling confinement, exact Gauss law, and `D_4` quartic isotropy are proved on the discrete mesh.
3. The non-perturbative 4D graviton S-matrix (`FP-01`) remains open beyond quadratic IDG2 pole structure, horosphere RS-II localization, and regular background bounces.
4. Zero-input derivations of `alpha`, the electroweak scale `v`, and the dark-energy scale `Lambda_int` (`FP-05`, `FP-06`, `FP-12`, and `FP-13`) remain open because the unification and vacuum runs take measured low-energy boundary inputs (`M_Z`, `alpha_i(M_Z)`, `m_t`, `m_H`).
5. Under Key 6, the flat 4D `D_4` lattice is a stand-in whose results do not carry over automatically to the curved 4D `{3,4,3,4}` honeycomb beyond one dock over one beat, so the curved continuum bridge remains open.
6. Under Key 8, the Born rule is posited rather than derived, and the experiential-bulk postulate (`AxiomE`) is formally witnessed to be independent of third-person husk dynamics by the two-model `Fin 4` separation (`huskModelExperiential` vs `huskModelPureHusk`).
