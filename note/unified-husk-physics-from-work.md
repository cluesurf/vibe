# Unified Husk Physics from Frontier Work

This note documents the formal Lean 4.35.0 unification and deterministic Rust cross-verification bridging all six Wave-3 and Wave-4 pure-math frontier modules from `cluesurf/work` onto Vibe Theory's Key 1 architecture (`Physics is the husk, experience is the bulk`) on the 3D `D_4` horosphere and 4D `{3,4,3,4}` honeycomb mesh.

All formal statements live in `code/proof/Vibe/UnifiedHuskPhysicsFromWork.lean`, all deterministic numerical audits live in `code/compute/physics/unified-husk-physics-from-work-rust/`, and the fail-closed cross-verifier with 12 live computational mutants lives in `test/verify/unified-husk-physics-from-work.ts`. Every Lean theorem depends strictly on `[propext, Classical.choice, Quot.sound]` with zero `sorry`, zero `admit`, zero `axiom`, zero `native_decide`, and zero `unsafe`.

## Canonical Verification Digests

- Full mode (`results-full.json`): `payload_sha256 = 56f57c752e5fb671efaf80bbba5d71699162a19f681ab9ce401cf45e4ea41fa3`
- Smoke mode (`results-smoke.json`): `payload_sha256 = edd06e155e64a6a59988cbec1c3f3abc41cb9459c47efb137dd8894c9cf8238f`

## Six Unified Bridge Theorems and Problem Map

| Bridge Theorem (`Vibe.UnifiedHuskPhysicsFromWork`) | Imported `Work.*` Module | Vibe Problems Addressed | Key 1 / Key 6 / Key 8 Role |
| --- | --- | --- | --- |
| `thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy` | `Work.D4DynamicalQCAGaugeConfinement` | `VR-01`, `VR-04` | Upgrades bare 0-link husk docks to link-carrying `D_4` gauge QCA with self-confined Bell channeling |
| `thm_uhp_induced_gravity_weyl_ghost_pivot_to_horosphere_rs2_and_page_curve` | `Work.CurvedD4InducedGravityAndModularSign`, `Work.GhostFreeDiscreteGravityAndPageCurve` | `FP-01`, `FP-02` | Formalizes the Key 1 bulk-husk pivot away from 1-loop induced husk gravity to ghost-free `D_4` IDG2, horosphere RS-II, bounce, and unitary `{3,4,3,4}` Page curve |
| `thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows` | `Work.Spin7MirrorDynamicalGapAndD4Continuum`, `Work.Spin10UnificationModularFlavorAndStrongCP` | `FP-04`, `FP-05` | Establishes quartic `e^{-4 m_dw L_5}` chiral window, `D_4` ghost decoupling, and broken-`D`-parity `Spin(10)` `G_3221` proton-decay survival |
| `thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip` | `Work.Spin10UnificationModularFlavorAndStrongCP` | `FP-06`, `FP-08`, `FP-09`, `FP-10` | Proves `1.011 x 10^{11}x` scalar sequestration (`Delta_R != Sigma`), off-cusp `A_4` gCP suppression, and `tau = i` Type-I seesaw Normal Ordering flip |
| `thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024` | `Work.Spin10UnificationModularFlavorAndStrongCP` | `FP-11` | Replaces Vibe's LZ-2024-excluded pure-Dirac `V_{q=2}` dark twin with the `Z_3 x 2T` `500 keV` inelastic Majorana dark sector |
| `thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries` | `Work.HaldaneHomotopyDisentanglerGapClosure` | `FP-03`, `FP-07`, `FP-12`, `FP-13` | Imports weighted open-chain Knabe and non-FF spectral-gap bounds while encoding every remaining Tier C and Key 8 boundary explicitly |

## Pillar 1: Bare-Dock Freeze vs Link-Upgraded `D_4` QCA and Waveguide-Free Bell Channeling (`VR-01`, `VR-04`)

In the bare 0-link 24-port `D_4` automaton on a single dock, no nontrivial gauge field propagates (`VR-01`), and isotropic 24-port dispersal dilutes any single outgoing link amplitude to `eta = 1/24` (`0.041667`), which yields a Garg-Mermin CHSH score `S_GM = 1.8417 < 2` and falls far below the Eberhard detection threshold `2/3` (`VR-04`).

`thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy` resolves both obstructions structurally on the upgraded link-carrying `D_4` horosphere mesh:

1. **Optimal `8 x 4` `D_4` Plaquette Schedule:** The `32` canonical equilateral triangles of `D_4` partition into `chi_P = 8` disjoint layers of `4` triangles each with uniform root incidence `8` and `0` edge collisions, giving a strictly parallelizable, depth-8 causal QCA step.
2. **Exact `SU(2)` Gauss Law on `125`-Dimensional Triangle Links:** Replacing real unphased `SO(5)` link operators (which yield a skew-Hermitian triangle plaquette `P_real^dagger = -P_real`) with `i`-phased link operators yields a Hermitian triangle operator (`||P - P^dagger||_F = 0.0`) that commutes exactly with all `9` vertex `SU(2)` Gauss generators (`max ||[G_v^a, P]||_F = 0.0`, `max ||[G_v^a, H_E]||_F = 0.0`).
3. **Waveguide-Free Flux-Tube Bell Violation:** On the `D_4` transverse shell (`z_perp = 22`), strong-coupling electric-flux confinement concentrates pair propagation along the flux tube without external waveguides. At `g^2/J = 35`, `eta = 0.7768 > 2/3` clears the Eberhard bound. At `g^2/J = 50`, `eta = 0.8766` and `S_GM = 2.2038 > 2`. At `g^2/J = 120`, `eta = 0.9761` and `S_GM = 2.6962 > 2`, bounded above by string breaking at `L < 2 m / sigma`.

## Pillar 2: The Key 1 Architectural Pivot from Induced Husk Gravity to Ghost-Free Bulk-Husk Gravity and Unitary Page Curve (`FP-01`, `FP-02`, `Key 1`)

A central result of this unification is a formal architectural pivot inside Vibe Theory's Key 1 program:

1. **Why Naive 1-Loop Induced Husk Gravity Fails:** `Work.CurvedD4InducedGravityAndModularSign` proves that for the minimal SM spectrum (`a_0 = -62`, `w_spin(xi = 0) = 1`), any perturbative 1-loop induced-gravity action with non-negative Higgs curvature coupling `xi >= 0` produces a tachyonic spin-2 Weyl ghost below the UV cutoff whenever `ln(Lambda / mu) > 5`. Allowing negative `xi < 0` triggers the exact Higgs-scalaron seesaw identity `(m_2 / Lambda)^2 * (m_0 / Lambda)^2 <= 5 / L^2` (evaluated at `xi = -10, L = 5` as `0.002758 <= 0.2`), forbidding simultaneous decoupling of both ghost and scalaron modes.
2. **Ghost-Free Nonlocal `D_4` IDG2 and Discrete `AdS_5` Horosphere RS-II Escape:** Importing `Work.GhostFreeDiscreteGravityAndPageCurve` replaces perturbative 1-loop husk gravity with the Key 1 bulk-husk mechanism:
   - The nonlocal `D_4` IDG2 form factor has exactly `1` pole in the complex disk (`|z| < 3`) with positive residue `+1.000000` (contrasted with Stelle quadratic gravity's `2` poles and negative ghost residue `-1.000000`) and strong timelike UV damping (`2.64 x 10^{-9}`).
   - On the discrete `AdS_5` horosphere throat, the warped Sturm-Liouville graviton operator is positive semidefinite (`m^2 >= 0`), localizes a normalizable massless zero mode (`E_0 = 3.20 x 10^{-16}`, infinite-throat norm convergence error `3.63 x 10^{-14}`), and satisfies a strict weighted-Hardy Kaluza-Klein lower bound (`0.004066 <= 0.028206` exact first KK eigenvalue).
   - Both the Hayward regular center (`K(0) = 24 / l^4 = 384`) and the discrete holonomy FLRW bounce (`K(0) = 3368.825`, `max_t K(t) / K(0) = 1.0`) remain strictly curvature-bounded.
3. **Unitary Page Curve on the `{3,4,3,4}` Bulk Bath (`FP-02`):** In the deterministic 6-qutrit (`729`-dimensional) unitary evaporation benchmark, radiation entanglement rises from `0` to `2.7089` at half-evaporation and returns to `0` at full evaporation with exact complementarity (`max |S(R) - S(B)| = 4.44 x 10^{-16}`), contrasting sharply with the monotonic Hawking control (`6.5917`). Coupled to the exponential `{3,4,3,4}` hyperbolic bulk bath (`>= 18^D` shells, `34,012,224` docks at `D = 6`), the ternary Pless `Sym(24)` / `[[23, 1, 8]]_3` CSS code (`0` orthogonality errors) and exact rotated-Petz channel recovery (`2.33 x 10^{-16}`) establish a finite, unitary information-recovery architecture on the Key 1 husk-bulk split.

## Pillar 3: Chiral `Spin(7)` Window, `D_4` Continuum Decoupling, and `Spin(10)` Survival (`FP-04`, `FP-05`)

`thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows` bridges lattice chiral fermions and gauge unification onto the `D_4` horosphere:

1. **`Spin(7)` Mirror Gapping (`FP-04`):** The exact `16 x 16` Cayley four-fermion operator has spectrum `{-14, 0 (x8), +2 (x7)}` with gap `14` to the massless sector, suppressing mirror-chiral tunneling quartically as `e^{-4 m_dw L_5}` (`2.76 x 10^{-6}` vs `1.66 x 10^{-3}` bilinear at `m_dw = 0.8, L_5 = 4`).
2. **`D_4` Continuum Advantage:** The `D_4` projected ghost pole decays at `3 - 2 sqrt(2) = 0.1716`, its fourth-order dispersion anisotropy vanishes identically (`0.0` vs `4.0 x 10^{-4}` on `Z^4`), and its certified `SU(5)` `p = 4` scaling window `[0.6213, 7.0362]` is substantially wider than `Z^4`'s `[1.0914, 2.8862]`.
3. **Exact 2-Loop Machacek-Vaughn `Spin(10)` Unification (`FP-05`):** With SM 1-loop slope ratio `115/218 = 0.5275`, minimal `SU(5)` (`tau_p = 1.77 x 10^{24} yr`), `D`-parity-preserving `G_3221D` (`tau_p = 1.14 x 10^{34} yr`), and negative-determinant chains `G_3211` (`-23/15`) and Flipped `SU(5)` (`-989/15`) are all excluded. Broken-`D`-parity `G_3221` (`cplx 10_H`) unifies cleanly at `log10(M_I) = 9.485 < 10.210`, `log10(M_U) = 16.188`, with `tau_p = 5.79 x 10^{36} yr`, clearing Super-Kamiokande (`2.4 x 10^{34} yr`) by more than two orders of magnitude.

## Pillar 4: Higgs Stability vs Strong-CP Scalar Sequestration and `tau = i` Seesaw Flip (`FP-06`, `FP-08`, `FP-09`, `FP-10`)

`thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip` unifies four cross-pillar flavor and vacuum constraints:

1. **Scalar Sequestration No-Go (`Delta_R != Sigma`, `FP-06`, `FP-08`):** Two-loop SM running hits Higgs vacuum instability at `log10(mu_inst) = 10.210` (`lam_min = -0.01272`), requiring a threshold shift `Delta lam >= 0.01371` from `Delta_R`. Meanwhile, exact Nelson-Barr tree-level `Im det = 0` plus the Passarino-Veltman 1-loop radiative identity (`I_1(1) = 1/2`) bounds the CP-breaking scalar portal at `|lam_{HS}| <= 7.365 x 10^{-8}` to satisfy the neutron EDM bound. Attempting to identify `Delta_R = Sigma` triggers a `1.011 x 10^{11}x` incompatibility gap, proving that the Higgs-stabilizing scalar and the Nelson-Barr CP-breaking scalar must be strictly sequestered.
2. **Modular `A_4` gCP and Single-Modulus Tension (`FP-09`):** The `A_4` syzygy is invariant to `2.29 x 10^{-16}`, leading gCP vanishes identically (`J_CP = 0.0`), and matching the Cabibbo scale against the leptonic off-cusp parameter yields a single-modulus tension ratio of `13.26 > 13.1`.
3. **Self-Dual `tau = i` Seesaw Normal Ordering Flip (`FP-10`):** At the self-dual point `tau = i`, the Feruglio neutrino mass matrix has exact zero determinant (`1.11 x 10^{-16}`), forcing the Weinberg operator ratio (`0.9991 > 0.60`) into inverted-like tension while the Type-I seesaw inversion flips cleanly to Normal Ordering (`0.0000262 < 0.036`).

## Pillar 5: `Z_3 x 2T` Inelastic Majorana Dark Sector Replacing the LZ-Excluded Pure-Dirac Twin (`FP-11`)

Prior Vibe models using a pure-Dirac `V_{q=2}` dark twin were excluded `3.85x` above the LZ 2024 spin-dependent bound (and pure-Dirac axial or vector `Z`-portals are excluded by `461.7x` and `1.45 x 10^{7}x` respectively).

`thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024` replaces that excluded sector with the exact `Z_3 x 2T` binary tetrahedral spinor doublet:

1. **Exact All-Orders Stability:** The central involution `z = -1 in Z(2T)` assigns `-1` to every `2T`-spinor dark state and `+1` to every SM state, forbidding dark decay to all orders in `2T`-equivariant dynamics.
2. **Inelastic Majorana Suppression:** Splitting the neutral Dirac doublet into two Majorana eigenstates by `delta m = 500 keV` exceeds the Xenon-131 galactic escape kinematic ceiling `delta m_kin = 374.58 keV`, shutting off tree-level vector and inelastic `Z`-exchange completely.
3. **Thermal Relic and Direct Detection:** The deterministic coannihilation freeze-out solver locks `Omega_c h^2 = 0.120000` at `m_chi = 1104.32 GeV`. The surviving 1-loop spin-independent cross section `1.0 x 10^{-48} cm^2` sits `39.76x` below the LZ 2024 bound (`3.98 x 10^{-47} cm^2`) and at `0.238` of the projected XLZD sensitivity, making it directly testable at next-generation liquid xenon detectors.

## Pillar 6: Non-FF Spectral-Gap Stability Bridge and Honest Tier C Boundaries (`FP-03`, `FP-07`, `FP-12`, `FP-13`, `Key 8`)

`thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries` imports the weighted open-chain Knabe bound (`M = 11`, `weight_sum = 203`, `A_0 = 3791`, `A_1 = 3556`, `max_{d>=2} A_d = 3250`, `gamma_open >= 0.651577`), the elementary 2-stage Lean gap certificate (`lambda <= 2.000 x 10^{-3}`, `6,666.7x` above the Gaussian baseline), the exact Rust Volterra benchmark (`4.01756 x 10^{-3}`, `10,867.1x` above baseline), and the Mobius-Euler conformal resummation at `c = 3/5` (`w_1^2 = 0.390625`, `TB = 0.0625`, `MR L=6 = 0.4224`, `MR L=8 = 0.4883`).

## What Is Proved vs What Remains Candidly Open at Tier C

Every proved result above is strictly scoped to its explicit hypotheses in `Vibe.UnifiedHuskPhysicsFromWork`. Five major physical and mathematical boundaries remain honestly open at Tier C and are encoded directly as constructive open-boundary witnesses in `thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries`:

1. **Haldane Homotopy Remainder `(lambda_*, 1]`:** The certified spectral-gap continuation closes `[0, 2.000 x 10^{-3}]` in Lean (`[0, 4.01756 x 10^{-3}]` in Rust) and does not yet bridge the non-perturbative interval `(lambda_*, 1]` to the AKLT point.
2. **Continuum 4D Yang-Mills Mass Gap (`FP-03`):** Strong-coupling confinement, exact Gauss law, and `D_4` isotropy are proved on the discrete mesh, while the non-perturbative continuum limit `a -> 0` of 4D `SU(2)`/`SU(3)` Yang-Mills remains an open Millennium problem.
3. **Non-Perturbative 4D Graviton S-Matrix (`FP-01`):** Ghost-free IDG2 pole structure, horosphere RS-II localization, and regular bounces are proved at the quadratic and background levels, while full nonlinear 4D graviton scattering and UV-complete loop unitarity remain open.
4. **Zero-Input `alpha`, `v`, and Cosmological Constant `Lambda_int` (`FP-05`, `FP-06`, `FP-12`, `FP-13`):** Gauge unification, Higgs-vacuum matching, and neutrino ordering still take measured low-energy boundary inputs (`M_Z`, `alpha_i(M_Z)`, `m_t`, `m_H`), and no zero-input derivation of the fine-structure constant, electroweak scale, or dark-energy scale `Lambda_int` is claimed.
5. **Postulate Independence of Experiential Bulk (`Key 8` / `AxiomE`):** The two-model `Fin 4` witness (`huskModelExperiential` vs `huskModelPureHusk`) proves that the entire husk dynamics is identical with or without the experiential-bulk postulate, so physical husk measurements alone cannot logically force `AxiomE`.
