# Open Problems Research Attack Plan

This document maps all 19 open problems tracked in [physics-problems.json](../data/physics-problems.json) (14 fundamental physics problems and 5 discrete-QCA model bridges). For every problem it records the current verified baseline in Vibe Theory, the sharpest mathematical or algorithmic attack designed to push past existing limitations, the concrete Lean 4.35.0 theorems, Rust engines, and negative controls required, and the honest remaining boundary separating finite-volume or extension-layer proofs from continuum theorems or physical laboratory measurements.

---

## Group A: Deep Non-Perturbative Dynamics and Substrate Bridges

These eight problems attack the deepest mathematical, non-perturbative, and microscopic-substrate barriers directly inside Vibe Theory's 4D `{3,4,3,4}` / `D_4` 24-cell architecture.

### 1. Continuum 4D Yang-Mills Mass Gap (`FP-03`)

- **Current verified baseline:** Unconditional 4D `D_4` site-mirror (`x_0 = 0`, `T_2 = K K^H >= 0` for all real `beta`) and root-mirror (`x_0 + x_1 = 0`, `beta >= 0`) Osterwalder-Schrader reflection positivity with exact `65,536`-state `Q_4` 16-block chessboard, outward-rounded rational-interval Bessel + `SU(2)` Osterwalder-Seiler Kotecky-Preiss (`0.00556`, entropy-corrected `sigma_KP = -log q = 0.949`) and new record block Dobrushin mass gaps (3D `D_3` 100%-disjoint 5-edge diamond `beta <= 0.679` / `2.95x` to crossover, 3D `Z^3` 100%-disjoint 4-link square `beta <= 0.521`, 4D `D_4` `Q_3`-independent 4-triangle star pushing `SU(2)` to `beta <= 0.294` / `3.111x beta_BE^{24c}` and tightening `SU(3)` at `0.5635` to `rho = 0.9686` / `4.04x` real margin gain, plus 100%-disjoint `3 x 3` `Q_3`-stars at `0.285`), exact 3-link Bakry-Emery (`2 - 24 beta`), `D_4 L = 2` flat-toron 1-loop Luscher lifting, exact non-Abelian Munthe-Kaas RK4 Wilson-flow tangent ODE (`-4 Hess - 2 ad_g`, `480` 24-cell configs `max Liouville err 7.27e-10`, `36 x 36` octahedron 3-term pushforward Hessian `decomp 8.88e-16` with `28/28` negative `H_total` rows) contrasted against `S^3` Polchinski-HJB (`s3_t_pos(2.0) = 0.185941`, 4D `D_4` `t_stall(1.25) = 1/28`), precision 4D `D_4` vs `Z^4` `SU(2)` variational `5 x 5` GEVP + multi-hit Cornell-Luscher + Sommer `r_0` + Wilson flow `t_0` universality (`m(0++)/sqrt(sigma) = 3.300` vs `3.333`, `2.20x` `D_4` anisotropy drop), native `D_4` triangular `b = 2` MK-RG vs deconfining `U(1)`, 24-cell Balaban axial-gauge coercivity, live `2T`/`2O`/`2I` freezing (`1.265 < 1.865 < 3.622`), exact 4-dim `SO(5)` QLM continuous `SU(2)` triangle/square/cube/`230`-dim octahedron ED + intrinsic `-512 < 0` sign-problem obstruction + 5D `O(5)` FSS threshold (`beta_FSS = 5 I_5 = 0.5782`) + 5D `Z^5` and `D_4 x Z_4` orthogonal `Z_2 x Z_2` BPS twist stiffness (`Delta F = 35.83` / `139.32`, `0` defects across `6,144` 3-cell rhombohedra), 3D super-renormalizable `SU(2)` Karabali-Nair / multi-step `16^3 -> 8^3 -> 4^3 -> 2^3` Balaban covariant RG & uniform stopping-scale theorem, and the formal conditional Osterwalder-Schrader Clay Millennium reduction theorem (`UniformUVStability /\ CrossoverBridge => OS-RP + V/N_K + uniform gap m > 0 + non-triviality`) with explicit `U(1)` `1/(1+t)^2` and scaling-collapse independence countermodels.
- **Clever attack:**
  1. **Precision variational GEVP + multi-hit static potential on 4D `D_4` vs `Z^4` `SU(2)`:** Combine exact Parisi-Petronzio-Rapuano multi-hit Bessel temporal link averaging (`I_2(beta k)/I_1(beta k)`), multi-level APE/stout spatial smearing, full `5 x 5` variational generalized eigenvalue problems (`0++` and `2++` glueballs across triangular, rhombus, and hexagonal operators at `t = 1 -> 2` and `2 -> 3`), full on-axis and off-axis static potentials fitted to the exact Cornell plus universal Luscher string potential `V(R) = V_0 + sigma R - pi / (12 R)`, Sommer scale `r_0` (`r_0^2 F(r_0) = 1.65`), and Luscher Wilson gradient flow `t_0` to recover universal continuum ratios `m_{0++}/sqrt(sigma) ~ 3.5-3.8`, `m_{2++}/m_{0++} ~ 1.45-1.55`, and `D_4`'s `O(a^4)` rotational-anisotropy advantage over `Z^4`.
  2. **Native 4D `D_4` triangular-plaquette `b = 2` Migdal-Kadanoff / Tomboulis RG:** Replace borrowed hypercubic square decimation with native 4-sub-triangle medial subdivision (`2 Delta -> 4 Delta`) and 4D bond-moving (`b^{d-2} = 4`), proving `SU(2)` character positivity preservation, weak-coupling `c_kin = 2` scaling, and flow into the certified `D_4` Dobrushin basin (`beta <= 0.2878`) vs native `D_4` `U(1)` critical deconfinement, paired with non-perturbative `Lambda_{D_4} / Lambda_{Z^4}` scale matching.
  3. **Vibe 24-cell binary polyhedral subgroup freezing test (`2T < 2O` and `2T < 2I` in `SU(2)`, with `2T` and `2O` crystallographic and `2I` non-crystallographic):** Run live 4D `D_4` MC with links restricted to Vibe's native Hurwitz unit quaternion group `2T` (order 24), binary octahedral `2O` (order 48), and non-crystallographic binary icosahedral `2I` (order 120) against continuous `SU(2)` with warm-vs-cold hysteresis, measuring exact freezing transitions `beta_freeze(2T) < beta_freeze(2O) < beta_freeze(2I)` relative to the `D_4` scaling window.
  4. **24-cell Balaban small-field / large-field Peierls split:** Prove exact triangular-plaquette chordal action bounds, large-field Peierls exponential suppression beating 24-cell polymer entropy `ln 24` / `ln 96`, and exact 24-cell `23`-link spanning-tree axial-gauge coercivity (`73` physical links, `lambda_min > 0`).
- **Negative controls:** Deconfined `L_t = 2` high-temperature phase (`|P| > 0`), massless `D_4` `U(1)` Coulomb phase (`sigma = 0`), discrete `2T` crystallographic frozen phase past `beta_freeze`, and un-smeared short-distance Creutz bias comparison.
- **Honest remaining wall:** Unconditional infinite-volume constructive proof of `lim_{a -> 0+} Delta(a)/a >= m > 0` across the intermediate coupling crossover without bond-moving approximations remains the open Clay Millennium problem.

### 2. Unified Dynamical Non-Abelian Gauge Fields (`VR-01`)

- **Current verified baseline:** Machine-checked 0-link bare-`U` `Z_2^{216}` line-parity no-go theorem, native 4D 24-cell weight-3 triangular-plaquette `GF(3)` and `Q_8 < SU(2)` dynamical gauge QCA (closed-octahedron Bianchi `0`, all-vertex Gauss `0`, strict light cone, exact `Z[zeta_9][1/6]` reversal), 2D and 3D cubic `Q_3` local weight-4 brickwork QCAs, exact 4-dim-per-link `SO(5)` spinor Quantum Link Model with continuous `SU(2)` local Gauss invariance (`64`-dim triangle, `256`-dim square, `4,096 -> 8`-dim `K_4` tetrahedron, `32`-dim 3D cube with gauge-invariant `Z_2` center twist, and `230`-dim `D_4` octahedron ED, zero finite-subgroup freezing, Weyl `det_q = I_4`, plus the proved intrinsic `-512 < 0` diagonal-similarity sign-problem obstruction vs stoquastic `U(1)` QLM), plus 1D-4D finite-complex `SU(2)` spin-network and `Delta(27) < SU(3)` dynamical quantum-link QCAs.
- **Clever attack:** Construct a **native 4D `D_4` weight-3 triangular-plaquette dynamical gauge QCA** (`GF(3)` and `Q_8 < SU(2)`) directly on the 24-cell's 96 equilateral triangular 2-faces (strictly lighter than cubic weight-4 plaquettes), proving exact closed-octahedron Bianchi identities across all 24 octahedral cells, exact all-vertex local Gauss commutation `[U, G_v] = 0`, strict 2-cell spatial light cone, exact `BigInt` `Z[zeta_9][1/6]` reversal, and an exhaustive multi-body bare-`U` defect check testing whether any topological cluster bypasses the `Z_2^{216}` obstruction.
- **Negative controls:** Broken-face / open-octahedron Bianchi violation, mis-ordered non-Abelian `Q_8` holonomy (`-I_2 != +I_2`), and Gauss-violating un-gauged link step.
- **Honest remaining wall:** Unifying dynamical continuous `SU(3) x SU(2) x U(1)` gauge links directly into unmodified 0-link bare `U` and proving continuum 4D `L^2(SU(3))` scaling.

### 3. Non-Perturbative 3+1D Lattice Chiral Gauge Theory (`FP-04`)

- **Current verified baseline:** Exact `Spin(10)/Z_6` integer anomaly cancellation, Ginsparg-Wilson algebra and Luscher index, 4D `D_4` Neuberger overlap lifting all 71 doublers, machine-checked 14-term `Spin(7)` Cayley 4-form Hamiltonian, 8-site 3D cube `Q_3` SMG (`4,900`-dim) with 3D Peierls flux and Luttinger zero, coupled `K_4` dynamical vector-like `Z_2` plaquette gauge backreaction (`16,384`-dim), and free-gauge 4D `D_4` Kaplan-Shamir domain-wall fermions (`L_s = 4..16`).
- **Clever attack:** Move from vector-like `Z_2` gauging to **genuine asymmetric chiral gauging (`P_L != P_R`)** coupled to a 5D `D_4` Kaplan-Shamir domain-wall slab with `Spin(7)` SMG acting strictly on the mirror wall `s = L_s - 1`. Directly stress-test the **Golterman-Shamir propagator-zero obstruction** on anomaly-free 1+1D `3-4-5-0` chiral models and 3+1D `16`-Weyl `Spin(10)` mirror slabs against an anomalous `15`-Weyl control, checking chiral gauge Ward identity conservation `q_mu Pi^{mu nu} = 0`, survival of the massless physical Weyl zero mode (`m_phys -> 0`), mirror-wall gap stability (`Delta_mirror > 0`), and absence of spurious light mirror bound states under live dynamical chiral gauge fluctuations.
- **Negative controls:** Anomalous `15`-Weyl chiral gauge multiplet violating gauge invariance, un-gapped mirror wall (`g_SMG = 0`) producing vector-like doubling, and symmetry-breaking Higgs bilinear condensate control.
- **Honest remaining wall:** Rigorous infinite-volume continuum 3+1D chiral Standard Model lattice gauge theory coupled to dynamical non-Abelian chiral gauge fields.

### 4. Astrophysical UV Lorentz Bounds and Non-Perturbative Protection (`VR-02`)

- **Current verified baseline:** Unconditional `W(F_4)` degree-2/4 invariant collapse (`rank(R_2) = rank(R_4) = 1`), complete 4-topology 2-loop `D_4^*` QED with unprojected 9-term photon Ward cancellation (`13.5` decades, `L = 4 -> 6 -> 8`) vs Collins `O_h`, actual 4D `D_4` IR/UV smeared Osterwalder-Schrader reflection-positivity Gram matrices, curved `{3,4,3,4}` Dirac walks, `O^+(4,1; Z[sqrt(2)])` horosphere scale tower (`lambda = 3 + 2 sqrt(2)`), and `> 41`-decade dim-8 Crab / Fermi-LAT / LHAASO clearances.
- **Clever attack:** Push beyond 2-loop perturbation theory with a **non-perturbative strong-coupling interacting dispersion test** on 4D `D_4` vs `Z^4` and Collins `O_h` (exact diagonalization / non-perturbative Schwinger-Dyson and self-consistent Hartree-Fock-Yukawa/QED dispersion across `g = 0.5..4.0`), proving whether exact `W(F_4)` symmetry protects `c_f = c_b` (`|c_f / c_b - 1| = 0` to `O(a^2)`) non-perturbatively where perturbative expansions fail, while Collins `O_h` foliation breaking generates `O(1)` speed splitting.
- **Negative controls:** Anisotropic Collins `O_h` foliation breaking (`|Delta c| ~ O(1)`), `Z^4` cubic `O(a^2)` rotational splitting, and large-momentum UV zone-boundary `O(p^6)` `I_6` onset.
- **Honest remaining wall:** Non-perturbative continuum Lorentzian interacting QFT proof and dynamical selection of the cosmological scale epoch `k`.

### 5. Non-Perturbative 4D Quantum Gravity (`FP-01`)

- **Current verified baseline:** Ghost-free 4D `D_4` spin-2 Einstein-Hilbert uniqueness, 16-cell Regge backreaction and Weyl vacuum curvature, `S^4` Plebanski bivector closure, 3-generation `64 -> 32 -> 16 -> 8` PSD simplicial stiffness Schur RG semigroup, genuine curved-simplex `S^4` Bahr-Dittrich `O(N^{-4})` diffeomorphism restoration (`61,106x` drop), exact `BigInt` Euclidean Barrett-Crane `SU(2)` `6j`/`{15j}` asymptotics, and Reuter-Wetterich Litim FRG fixed point.
- **Clever attack:**
  1. **Exact EPRL `SU(2) x SU(2)` 4-simplex spin-foam vertex amplitude with Barbero-Immirzi parameter `gamma`:** Construct exact booster coefficients `B_4(j_f, l_f, i_a; gamma)` and coherent Livine-Speziale intertwiners, proving genuine `cos(gamma S_Regge)` asymptotic Regge oscillations vs Barrett-Crane's degenerate-sector dominance.
  2. **Genuine indefinite (non-PSD) 4D Regge Einstein-Hilbert Hessian on a 24-cell simplicial complex:** Keep the physical negative conformal-mode eigenvalue explicitly (not PSD-stabilized), prove exact separation of the negative conformal mode, exact vertex-translation diffeomorphism nullspace, and positive transverse-traceless sector under multi-generation Schur coarse-graining.
- **Negative controls:** Degenerate Barrett-Crane control missing `gamma`, broken-simplicity bivector violation, and wrong-sign Euclidean conformal instability check.
- **Honest remaining wall:** Background-independent UV-complete 4D quantum gravity with smooth continuum diffeomorphism invariance emerging directly from unmodified bare beats.

### 6. Black Hole Information Paradox and Spacetime Singularities (`FP-02`)

- **Current verified baseline:** Static Schwarzschild exterior geometry, all-radius `[[24,1,8]]_3` holographic qutrit Page tent, holonomy-regularized FLRW and Oppenheimer-Snyder dust bounces, finite-curvature Hayward core ceiling (`K <= 96/l_0^4`), QES island phase transition, and 12-qubit unitary Page curves with Hayden-Preskill recovery.
- **Clever attack:** Unify collapse, dynamical horizon formation, evaporation, and interior decoding inside ONE **coupled unitary 1+1D lattice JT/dilaton + conformal matter QCA** wired into a `{3,4,3,4}` hyperbolic radiation bath. Collapse a localized matter wavepacket into a dynamical trapped surface, measure the live fine-grained von Neumann Page curve returning to `0`, track the moving quantum extremal surface (QES) island shift, and execute explicit **rotated-Petz interior state recovery** from late Hawking radiation.
- **Negative controls:** Integrable non-scrambling XX chain control failing Hayden-Preskill recovery, and closed finite reflective bath showing Poincare recurrence instead of monotonic evaporation.
- **Honest remaining wall:** Full 3+1D dynamically backreacting gravitational collapse, Hawking evaporation, and interior singularity resolution directly from bare microscopic beats.

### 7. Self-Sustaining 4D Autonomous QEC and Thermal Stability (`VR-03`)

- **Current verified baseline:** Unconditional SSA quantum laminarity, rotated-Petz blanket fidelity, `W(F_4)^+` symplectic cycle, bare-`U` persistence dichotomy, measurement-free Stinespring and GF(3) autonomous QEC, 3D Toom NEC shrinking, unitary 24-port walks on exact `{3,4,3,4}` Coxeter balls `B_1..B_3` (`8,857` vertices, `65.1x` causal boundary-echo drop vs flat `D_4`), and exact qubit/qutrit thermal Landauer horizon bounds.
- **Clever attack:** Exploit Vibe Theory's native 4D `D_4` geometry to build a **live 4D `D_4` vs `Z^4` Thermally Self-Correcting 4D Toric Quantum Memory (Dennis-Kitaev-Landahl-Preskill)** under local Glauber/Metropolis thermal baths. Prove the exact 2-form `Z_2` plaquette loop-stabilizer algebra and macroscopic `O(L)` energy barrier in Lean `4.35.0`, and demonstrate exponential thermal memory lifetime `tau(L) ~ exp(c L)` below `T_c` across `L = 4, 6, 8` on 4D `D_4` and `Z^4`.
- **Negative controls:** 2D and 3D toric code thermal baths (where point-like anyons yield `O(1)` energy barriers and `L`-independent rapid decay), and high-temperature `T > T_c` disordered 4D control where logical memory collapses immediately.
- **Honest remaining wall:** Self-organized active QEC emerging purely inside unmodified bare `U` without added stabilizers, plus the cosmic low-entropy initial bath condition.

### 8. Waveguide-Free Dynamical-Link Bell Nonlocality (`VR-04`)

- **Current verified baseline:** Receiver-free, waveguide-free, zero-background-charge color-neutral composite-meson transport with coupled `9 x 9` dynamical spin dephasing clearing Eberhard and CHSH in 1D, in a finite 2D GF(3) strip, on a wall-free open-plane `15 x 23` 2D lattice, and on a wall-free open-space `13 x 15 x 15` 3D lattice (`eta > 0.85`, `S > 2.15`, `J > 0.01`, paired with unrestricted `5 x 5 x 5` binding-vs-dissociation and 4 negative controls).
- **Clever attack:** Replace the effective static linear-potential proxy with **live dynamical `Z_2`/`GF(3)` gauge links co-evolving unitarily with the fermion pair** under exact all-vertex local Gauss law `[H_dyn, G_v] = 0` in 2D/3D open geometry, testing whether genuine dynamical flux-tube confinement still sustains parameter-free unconditioned Eberhard (`eta > 2/3`) and CHSH (`S > 2`) Bell violation, alongside live fermion-gauge entanglement entropy and multi-meson collision stability.
- **Negative controls:** Unconfined `g^2 = 0` dynamical-link dissociation, frozen-link static quench control (`S_vN = 0`), single-quark Gauss-trapping control, and coupled `9 x 9` spin dephasing collapse.
- **Honest remaining wall:** Macroscopic multi-particle 3D+ Bell transport and unconditioned Bell violations directly from unmodified 0-link bare `U`.

---

## Group B: Zero-Parameter Standard Model, Hierarchy, and Measurement Tests

### 9. Electroweak Hierarchy, Higgs Mass, and Vacuum Stability (`FP-06`)

- **Current verified baseline:** Custodial `SO(5)` protection (`rho = 1`, `M_gamma = 0`), MCHM4/5 global minimum and di-Higgs bounds, and exact 7-coupling 2-loop SM + scalar-portal RGE phase maps (`Lambda_I = 10^10.04 GeV`).
- **Clever attack:** Use `{3,4,3,4}`'s exact hyperbolic scale multiplier `lambda = 3 + 2 sqrt(2) = 5.828427...`, where **`k = 20` horosphere shells produces `lambda^{-20} = 4.9 x 10^{-16} ~ v_EW / M_Pl`**. Formalize **discrete Randall-Sundrum plus Goldberger-Wise radion stabilization directly on `{3,4,3,4}`**, deriving the exact shell count `k` stabilizing `v / M_Pl ~ 10^{-16}`, exact discrete KK-graviton and radion mass towers against LHC bounds, and exact sensitivity to bulk mass parameters.
- **Negative controls:** Flat `lambda = 1` unwarped control (`O(1)` quadratic tuning), unstabilized bulk scalar (`k` runaway), and collider-excluded low-`f` KK resonance benchmark.
- **Honest remaining wall:** Deriving `v = 246.22 GeV` and `m_H = 125.13 GeV` with zero continuous bulk parameters (and confirming di-Higgs `lambda_HHH` at HL-LHC / FCC).

### 10. Gauge Couplings (`alpha`), GUT Unification, and Monopoles (`FP-05`)

- **Current verified baseline:** Exact `Spin(10)/Z_6` charge quantization, `sin^2 theta_W = 3/8` GUT normalization, 4D `D_4` tadpole matching, 2-loop Machacek-Vaughn `Spin(10)` unification (`Hyper-K tau_p = 9.31e34 yr`), and the `291 sigma` discrete bare-`alpha` no-go wall.
- **Clever attack:** Compute the exact **1-loop Celmaster-Dashen-Gross `Lambda_{D_4} / Lambda_{MSbar}` scale ratio** (exact `D_4` vs `Z^4` gluon + ghost vacuum polarization on the 96-triangle lattice) and prove quantitative **`{3,4,3,4}` hyperbolic monopole-dilution bounds** showing the exact shell depth `k` required to push `Spin(10)` GUT monopoles below the astrophysical Parker bound (`< 10^{-15} cm^{-2} s^{-1} sr^{-1}`).
- **Negative controls:** Uninflated `k = 0` monopole overclosure (`> 10^{10}x` Parker bound) and minimal non-threshold `SU(5)` proton-decay exclusion (`tau_p < 2.4e34 yr`).
- **Honest remaining wall:** Zero-parameter bare-geometry derivation of `alpha = 1/137.036` and experimental observation of proton decay at Hyper-Kamiokande.

### 11. Flavor Puzzle: CKM Mixing and Charged Fermion Masses (`FP-08`)

- **Current verified baseline:** Three generations from 1-hop `D_4` outer triality, Koide/GST/Fritzsch audits, and the full-rank unit-coefficient Froggatt-Nielsen no-go wall (`chi^2 = 603`) vs shared-`q_L` `O(1)` moduli (`chi^2 = 0.047`).
- **Clever attack:** Test **zero-parameter `SL(2, Z)` / `W(F_4)` modular stabilization potentials** built strictly from Dedekind `eta(tau)` and Eisenstein `E_4(tau), E_6(tau)` to determine whether `tau` dynamically stabilizes near `omega` or `i` and either derives realistic hierarchies or proves a sharp structural no-go theorem forbidding the `10^{-5}` electron-to-top ratio from pure smooth modular forms without an additional warp exponent.
- **Negative controls:** Random `O(1)` Yukawa null ensemble and flat-potential `tau` drift control.
- **Honest remaining wall:** Zero-input derivation of all 9 charged fermion masses and 4 CKM parameters.

### 12. CP Violation and Strong-CP Protection (`FP-09`)

- **Current verified baseline:** Discrete `Z_18` phases in `Z[zeta_9]`, `4 x 4` block-triangular Nelson-Barr tree-level `theta_bar = 0` with Dine-Draper portal ceilings, and `Z_5..Z_18` Kamionkowski-March-Russell axion quality bounds.
- **Clever attack:** Run **full 2-loop RGE evolution of the Nelson-Barr + `Z_18` axion models from `M_Pl` down to `M_Z`**, verifying dynamically whether radiative `|theta_bar(mu)| < 10^{-10}` survives across all 16 decades of running alongside `J = 3.08e-5` without fine-tuned threshold cancellations, and computing sharp `n2EDM` and axion-haloscope (`ADMX`, `MADMAX`, `IAXO`) falsification bands.
- **Negative controls:** Non-triangular `4 x 4` mixing generating `O(1)` `theta_bar`, and `Z_5` Planck-suppressed axion quality failure.
- **Honest remaining wall:** Deriving UV scalar-portal sequestering and CKM CP phase directly from bare beats, plus physical neutron EDM / axion detection.

### 13. Neutrino Masses, Ordering, and Majorana Nature (`FP-10`)

- **Current verified baseline:** Strict weight-4 `SL(2, Z)`-invariant modular `A_4`/`S_4` Type-I seesaw (`SL(2, Z)` err `3.44e-13`), NuFIT-compatible trimaximal mixing, exact IO mass-sum bound (`98 < sum < 99 meV`), IO `|m_bb| >= 18.17 meV` above LEGEND-1000 reach, and Dirac separation.
- **Clever attack:** Couple the **modular `tau` stabilization potential (`FP-08`)** directly to the `A_4`/`S_4` Type-I seesaw + RGE running of `theta_{12}, theta_{23}, theta_{13}, delta_CP` from `M_R` to `M_Z`, generating a zero-continuous-modulus prediction envelope for JUNO (`Delta m^2_{31}` sign), DUNE (`delta_CP`), DESI/Euclid (`sum m_nu`), and LEGEND-1000 (`|m_bb|`).
- **Negative controls:** Broken `SL(2, Z)` modular weight control and Dirac `kappa_Maj = 0` null neutrinoless double-beta control.
- **Honest remaining wall:** Deriving `M_R` from bare geometry and measuring ordering, `delta_CP`, and Majorana character experimentally.

### 14. Quantum Measurement Problem and Collapse Bounds (`FP-07`)

- **Current verified baseline:** Gleason `q = 2` uniqueness under orthogonal additivity, Wigner-von Neumann linearity and Gisin-Polchinski no-signaling trilemma, `1 + 10`-qubit Quantum Darwinism plateau, and 1D CSL MAQRO `10^8 amu` visibility (`0.0127` vs unitary `1.0`).
- **Clever attack:** Build a **unified 3-way experimental falsification triangle** comparing strictly unitary `{3,4,3,4}` QCA (`lambda = 0`), continuous spontaneous localization (CSL), and Diosi-Penrose gravitational collapse directly against published Gran Sasso underground X-ray radiation bounds (Donadi et al.), LISA Pathfinder, cold cantilevers, and MAQRO / levitated-nanosphere interferometry, paired with dynamical branch-orthogonality scaling on `{3,4,3,4}` balls.
- **Negative controls:** Unitary decoherence-free subspace (`V = 1.0`) vs thermal environmental gas-collision decoherence control.
- **Honest remaining wall:** Physical interferometric falsification of objective collapse vs unitary branching, or a postulate-free single-shot outcome derivation.

---

## Group C: Real-Data Cosmology, 3+1D Sphalerons, and Human Neuroscience

### 15. Matter-Antimatter Asymmetry and 3+1D Sphalerons (`FP-14`)

- **Current verified baseline:** Exact rational Harvey-Turner sphaleron equilibrium (`28/79`), 1+1D `L = 64` lattice Abelian-Higgs Manton sphaleron saddle and 64-trajectory Arrhenius Chern-Simons/winding diffusion (`R^2 = 0.972`), and 3-flavor leptogenesis hitting `eta_B = 6.120e-10` with 3 Sakharov zero controls.
- **Clever attack:** Upgrade from the 1+1D Abelian-Higgs proxy to a **genuine 3+1D `SU(2)`-Higgs lattice Manton-Klinkhamer sphaleron** on a 3D `D_4`/cubic grid, solving the true 3D hedgehog saddle (`N_CS = 1/2`), verifying the exact 1-negative-mode Hessian spectrum and `E_sph(lambda / g^2)` curve (`1.52..2.70 * 4 pi v / g`), and checking real-time 3D `Delta N_CS = +-1` topological winding transitions.
- **Negative controls:** Sub-barrier plasmon oscillations (`Delta N_W = 0`) and Sakharov `epsilon_CP = 0` / equilibrium-washout zero controls.
- **Honest remaining wall:** Deriving heavy right-handed neutrino scales and dynamical `Delta B != 0` directly from unmodified `{3,4,3,4}` beats.

### 16. Dark Matter Particle Identity (`FP-11`)

- **Current verified baseline:** Minimal Dirac dark twin excluded by LZ 2024, and perturbative LEP-II-safe inelastic `U(1)_{B-L}` `Z'` dark twin tested directly against public HEPData LZ 2024 (`ins2841863` v2) with Helm Xe-131 form factor and HL-LHC displaced-vertex predictions.
- **Clever attack:** Build a **unified multi-experiment dark-sector discriminator** testing `{3,4,3,4}` KK-parity dark matter, `Z_3`-symmetric SIMP/cannibal dark matter, and `Z_18` QCD axion misalignment simultaneously against live HEPData LZ 2024, Fermi-LAT dwarf-spheroidal gamma-ray limits, and Planck BBN / `Delta N_eff` bounds.
- **Negative controls:** Elastic `dm = 0` Dirac WIMP (`8,454x` LZ exclusion) and overclosed thermal relic control.
- **Honest remaining wall:** Physical laboratory or astrophysical discovery of the dark matter particle (XLZD, haloscopes, HL-LHC).

### 17. Cosmological Constant and Dark Energy `w(z)` (`FP-12`)

- **Current verified baseline:** Unimodular and Kaloper-Padilla constant-vacuum-shift cancellation, Weinberg `500/729` anthropic ceiling, and real Planck 2018 + Cobaya DESI DR2 2025 6-model likelihood comparison falsifying Cheeger HDE (`Delta chi^2 = +100.2`) and `n = 3` axion EDE runaway.
- **Clever attack:** Build a **joint multi-probe real-data likelihood** (Planck PR3/PR4 + DESI DR2 + Pantheon+ SNe + SH0ES) testing whether `{3,4,3,4}` warped scalar dark energy or interacting dark radiation can simultaneously improve DESI `w_0, w_a` and late-universe `H_0` without violating CMB lensing / `S_8` or null energy condition stability (either isolating a viable parameter pocket or proving a tight quantitative tension no-go wall).
- **Negative controls:** Falsified Cheeger HDE (`w_a = +0.2467`) and phantom ghost-instability (`w < -1` kinetic sign flip) control.
- **Honest remaining wall:** Fixing the tiny residual unimodular integration constant `Lambda_int ~ 10^{-122} M_Pl^2` and resolving `w(z)` observationally with DESI DR3, Euclid, and Roman.

### 18. Primordial Inflation, Past Hypothesis, and Hubble Tension (`FP-13`)

- **Current verified baseline:** Zero-parameter `{3,4,3,4}` log-frequency `omega_log = 2.162338` tested directly against real NASA IRSA Planck 2018 PR3 TT data (`A_hat = 0.00057`, `p = 0.9484`, `A_95 = 0.00378`, CMB-S4 `sigma = 0.000672`), Past Hypothesis `{3,4,3,4}` cusp entropy arrow (`Delta S >= ln 18`), and Planck + DESI + SH0ES EDE audit.
- **Clever attack:** Extend the Planck PR3 TT analysis to **joint TT + TE + EE polarization spectra** (ACT / Planck PR4 public bandpowers) for the `{3,4,3,4}` log-periodic template `omega_log = 2.162338`, paired with a microscopic `{3,4,3,4}` hyperbolic inflation trajectory testing whether discrete horosphere-shell exit naturally generates both the low-entropy initial state and observable `r ~ 0.0036` tensor modes.
- **Negative controls:** Random frequency scramble null distribution and white-noise phase-randomized CMB mocks verifying exact Type-I calibration.
- **Honest remaining wall:** Deriving `V(phi)` and `A_s` from bare beats and observing primordial `B`-modes (`CMB-S4`, `LiteBIRD`) and resolving `H_0`.

### 19. Empirical Consciousness, Unity Boundaries, and Intrinsic Valence (`VR-05`)

- **Current verified baseline:** `AxiomE` model-theoretic independence, `1 + 8` `ASL(2,3)` valence split, observer-independent SSA quantum laminarity, and 4 independent OpenNeuro human EEG labs (`ds005620` TMS-EEG `PCI_st` `N = 12` & resting `N = 19` with condition-blind bi-exponential stress tests, `ds004541` clinical propofol `N = 7`, `ds002721` music `N = 31`, `ds003751` DENS affective `N = 40/49`, including honest null `C`-odd scalp asymmetries and early-recovery disclosures).
- **Clever attack:** Extend cross-lab open-access human validation to a **within-subject human sleep-stage (Wake / NREM N3 / REM) or ketamine/anesthesia EEG/iEEG cohort**, testing whether SSA unity boundaries, LZC, and effective dimension cleanly separate conscious dreaming (REM) from unconscious slow-wave sleep (NREM N3) within identical subjects while controlling for EMG/EOG artifacts and verifying exact permutation Type-I calibration.
- **Negative controls:** Channel-shuffled and phase-randomized surrogate EEG controls plus peripheral EOG/EMG confound isolation.
- **Honest remaining wall:** Executing the preregistered prospective `N = 84` simultaneous human TMS-EEG PCI and valence clinical acquisition, plus the psychophysical postulate `AxiomE`.
