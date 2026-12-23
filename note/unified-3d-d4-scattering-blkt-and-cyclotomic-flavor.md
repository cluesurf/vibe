# Unified Conductor-360 3+1D Scattering Warped Brane Kinetic Terms and Cyclotomic Flavor Phases

This note records a strictly deterministic computational audit of three coupled mechanisms in the discrete hyperbolic D₄ and warped {3, 3, 3, 4, 3} orthoplex framework:

1. One explicit local reversible 3+1D quantum cellular automaton micro-rule $`U_*`$ on a 3D D₄ face-centered cubic (FCC) spatial lattice over exact arbitrary-precision conductor-360 cyclotomic arithmetic $`\mathbb{Z}[\zeta_{360}][1/30]`$, uniting exact LPS(S₅) link generators, 3D Weyl-FCC coins, the 12-frame A₄ internal sector, and local two-body collision phases with nontrivial 3+1D elastic scattering (S ≠ I) cross-checked between exact Lippmann-Schwinger resolvent T-matrices and exact real-space 3D two-wavepacket collisions.
2. Exact two-loop Machacek-Vaughn gauge renormalization using exact PDG $`\overline{\mathrm{MS}}`$ 5-flavor neutral-current top decoupling between $`M_Z = 91.188\ \mathrm{GeV}`$ and $`m_t(m_t) = 162.5\ \mathrm{GeV}`$ ($`\Delta b_1^{\mathrm{top}} = \Delta b_2^{\mathrm{top}} = \Delta b_3^{\mathrm{top}} = 2/3`$, $`b_{\mathrm{em}}^{(5f)} = 17/9`$, yₜ frozen below mₜ) for the L₅ = 34 ($`M_{\mathrm{KK}} = 3459.47\ \mathrm{GeV}`$, kπ R = 32.722404) split-adjoint plus electroweak-doublet benchmark ($`\Delta_{\mathrm{unif}} = 0.1247`$, $`\tau_p = 4.54 \times 10^{35}\ \mathrm{yr}`$, $`\sin^2\hat{\theta}_W = 0.23052`$ at −3.36σ propagated and −19.3σ bare, alongside a labeled legacy diagnostic comparison to the earlier weak-singlet $`b_{L,\mathrm{5f}}`$ value 0.1624), testing complete $`\mathrm{Spin}(7)/\mathrm{SU}(5)`$ bulk Kaluza-Klein shells, seven discrete geometric {3, 3, 3, 4, 3} brane-localized kinetic term (BLKT) ratios across tree-level UV BLKT, standard one-loop radiative UV BLKT $`\frac{1}{4\pi}(r/L_5)`$, and sign-corrected warped IR-BLKT electroweak KK mass splitting (cross-checked by independent direct two-stage ODE integration), plus continuous minimal-shift BLKT closures against PDG 2024 anchors and Super-Kamiokande bounds.
3. Native ℤ[ζ₉] cyclotomic triality phases ($`\omega_9^k = e^{2\pi i k/9}`$, $`k \in \{0, \dots, 8\}`$) on the regular 5-orthoplex boundary ∂β₅ Dirac-Kahler flavor overlaps with zero continuous parameters ($`k_{\mathrm{continuous}} = 0`$) and zero non-ℤ₉ phase i across all native tiers, auditing $`\delta_{\mathrm{CKM}}`$, signed and unsigned $`J_{\mathrm{CP}}`$, $`|V_{ub}|`$, and all 18 PDG 2024 and NuFIT 6.0 flavor observables via dual complex SVD and Hermitian Y Y† diagonalization.

All computations contain zero pseudorandom generators, zero timestamps in outputs, and zero silent numerical clamps. The implementation lives in `code/physics/unified-3d-d4-scattering-blkt-and-cyclotomic-flavor-lab.ts` and is verified by `test/verify/unified-3d-d4-scattering-blkt-and-cyclotomic-flavor-lab.ts` (22/22 assertions passing, 0 strict TypeScript errors, 2.41 s to 2.47 s runtime, byte-identical 24,502-byte stdout across repeated runs).

---

## Regulator Convergence and Parameter-Count Disclosure

| Experiment | Numerical Regulator and Convergence Control | Continuous Parameters $`k_{\mathrm{continuous}}`$ | Discrete Parameters $`k_{\mathrm{discrete}}`$ | Silent-Clamp Policy |
| --- | --- | --- | --- | --- |
| Experiment 1 (Conductor-360 QCA and 3+1D Scattering) | Exact `BigInt` $`\mathbb{Z}[\zeta_{360}][1/30]`$ (zero regulator). 3D FCC Lippmann-Schwinger crease-free $`C^\infty`$ partition-of-unity quadrature (inner sphere $`12 \times 24 \times 28`$ plus periodic 3-torus 18³, converged against 10/20/24/16 and 14/28/32/20). Real-space periodic FCC boxes L = 12 (T = 12, Δ = 2.6) and L = 16 (T = 20, Δ = 3.6) with exact 3-point longitudinal Gauss-Hermite nodes $`k_0 \pm \sqrt{3}\,\sigma_k`$ ($`\mathbf{k}_\perp = \mathbf{0}`$ fixed), exact $`V_{\mathrm{cell}} = 2`$ Jacobian, and analytical radial group velocity. | 0 (all coin angles and collision phases are exact algebraic elements of $`\mathbb{Z}[\zeta_{360}][1/30]`$) | 4 discrete ring-element choices plus lattice box size L | Zero clamps. Gauss-Hermite fails closed on $`k_{\mathrm{low}} \le 0`$. Matrix inversion throws on pivot < 10⁻¹⁵. |
| Experiment 2 (Two-Loop Spin(7) KK and BLKT RGE) | PDG 2024 $`\overline{\mathrm{MS}}`$ inputs at $`M_Z = 91.188\ \mathrm{GeV}`$, exact PDG 5-flavor neutral-current top decoupling ($`\Delta b_{1,2,3}^{\mathrm{top}} = 2/3`$, $`b_{\mathrm{em}}^{(5f)} = 17/9`$, yₜ frozen below mₜ and initialized at $`m_t(m_t) = 162.5\ \mathrm{GeV}`$), two-loop CKS top threshold at $`m_t = 162.5\ \mathrm{GeV}`$, RK4 convergence check at 64 vs 128 steps per decade (< 10⁻¹⁰), cross-checked against closed-form analytic one-loop plus two-loop log-perturbation and independent direct two-stage threshold ODE integration. | 0 (discrete BLKT audit), 1 (single-channel $`\mathrm{SU}(2)_L`$ or $`\mathrm{SU}(3)_C`$ scan), 2 (traceless minimal-L₂ scan) | 3 for discrete BLKT audit (depth L₅ = 34, prescription choice among 3, ratio choice among 7 {3,3,3,4,3} fractions) against 3 PDG couplings plus Super-K | Zero clamps. Integrator throws on αᵢ⁻¹ ≤ 0 or non-finite values. |
| Experiment 3 (Native ℤ[ζ₉] Triality Flavor Audit) | Exact ∂β₅ Dirac-Kahler ladder μₖ / 4 at $`L_{\mathrm{EW}} = 38`$ (kL = 36.572099), dual one-sided complex Jacobi SVD and Hermitian Y Y† eigendecomposition tolerances 10⁻¹⁶, Tier 3 ultraviolet condition-number ceiling ≤ 3.0, zero non-ℤ₉ phase i in Tiers 1 to 4 verified via $`\max \vert \sin(9 \arg z)\vert < 10^{-12}`$. | 0 across all tiers against 18 PDG 2024 and NuFIT 6.0 observables | Baseline 19 (18+1), Real Control 19 (18+1), Tier 1 21 (+2 shared quark/ν ℤ₉), Tier 2 25 (+2 basis, +2 quark ℤ₉, +2 lepton ℤ₉), Tier 3 25 (+4 quark ℤ₉ triality, +2 lepton ℤ₉), Tier 4 25 (joint levels, +2 basis, +2 quark ℤ₉, +2 lepton ℤ₉) | Zero clamps. Inverse trig fails closed beyond 10⁻¹¹ floating-point noise via `checkedUnitInterval`. |

---

## 1. Conductor-360 Exact Arithmetic and 3+1D Interacting FCC Scattering

### 1.1 Exact Cyclotomic Ring $`\mathbb{Z}[\zeta_{360}][1/30]`$ and Modular Obstruction

Because $`\mathrm{lcm}(72, 5) = 360`$ and $`5 \nmid 72`$, the minimal cyclotomic ring unifying Vibe Theory's conductor-72 qutrit/triality algebra $`\mathbb{Z}[\zeta_{72}][1/6]`$ with the $`\sqrt{5}`$ amplitudes required by LPS(S₅) link generators and golden-ratio warping is $`\mathbb{Z}[\zeta_{360}][1/30]`$ of rank φ(360) = 96 with cyclotomic polynomial

$$\Phi_{360}(x) = x^{96} + x^{84} - x^{60} - x^{48} - x^{36} + x^{12} + 1.$$

Exact `BigInt` ring arithmetic verifies all algebraic identities with zero floating-point approximation inside the ring:

- Conductor and primitivity: conductor = 360, lcm(72, 5) = 360, phi(360) = 96, $`5 | 72 = false`$, $`primitiveOrder360 = true`$.
- Exact sub-embeddings: Φ₅(ζ₅) = 0 (`true`), $`(\sqrt{5})^2 = 5`$ and real (`true`, numerical embedding error $`4.44 \times 10^{-16}`$ where $`\sqrt{5} = \zeta_5 + \zeta_5^4 - \zeta_5^2 - \zeta_5^3`$), $`(\sqrt{2})^2 = 2`$ and real (`true`, error $`1.11 \times 10^{-16}`$ where $`\sqrt{2} = \zeta_8 + \zeta_8^7`$), $`(\sqrt{3})^2 = 3`$ (`true`), i² = -1 (`true`), and Φ₉(ζ₉) = 0 (`true`).
- Exact operator unitarity inside $`\mathbb{Z}[\zeta_{360}][1/30]`$: all 6 LPS(S₅) SU(2) generators satisfy g† g = I and $`\det g = 1`$ identically (`true`), the 3D Weyl hopping coin at θ = 4° (WeylHopCoin = true), the LPS(S₅) mass coin $`C_{\mathrm{LPS},x} = (3I - 4i\sigma_x)/5`$ (LPSMassCoin = true), the 12-frame A₄ unitary $`(P_{3\text{-cycle}} H_4) \otimes (\mathrm{diag}(1, \zeta_9, \zeta_9^2) M_3)`$ ($`A4_{\mathrm{12frame}} = true`$), and both local two-body collision phases $`e^{i g_s} = (3 + 4i)/5`$ and $`e^{i g_p} = \zeta_9`$ ($`TwoBodyPhases = true`$).
- Modular obstruction proof that $`\sqrt{5} \notin \mathbb{Q}(\zeta_{72})`$: at prime $`p = 73 \equiv 1 \pmod{72}`$, Φ₇₂(x) splits completely mod 73 with explicit root x = 5 ($`\Phi_{72}(5) \equiv 0 \pmod{73}`$) while 5 is a quadratic non-residue mod 73 (`true`), proving algebraically that no square root of 5 exists in $`\mathbb{Q}(\zeta_{72})`$. By contrast, at $`p = 1801 \equiv 1 \pmod{360}`$, the explicit witness $`853^2 \equiv 5 \pmod{1801}`$ confirms splitting of $`\sqrt{5}`$ in $`\mathbb{Q}(\zeta_{360})`$.
- Corrupted-polynomial negative control: perturbing Φ₃₆₀(x) immediately breaks both $`(\sqrt{5})^2 = 5`$ (failsSqrt5 = true) and LPS(S₅) generator unitarity ($`failsLpsUnitarity = true`$).

### 1.2 Local Reversible 3+1D FCC Micro-Rule $`U_*`$ and Causality

The single-particle split-step 3D FCC quantum walk $`W_{\mathrm{FCC}}`$ composes local axis-paired shifts along the 12 D₄/FCC nearest-neighbor vectors with the conductor-360 coins θ = 4° and $`C_{\mathrm{LPS},x} = (3I - 4i\sigma_x)/5`$, followed by the strictly local two-body reversible phase step Uᵢₙₜ carrying on-site phase $`g_s = \arctan(4/3)`$ ($`e^{i g_s} = (3+4i)/5`$) and nearest-neighbor FCC shell phase gₚ = 2π/9 ($`e^{i g_p} = \zeta_9`$) conserving total momentum $`\mathbf{P} = \mathbf{k}_1 + \mathbf{k}_2`$:

- Positive-energy single-particle band $`\omega_1(\mathbf{k}) \in [0.927295, 1.489067]\ \mathrm{rad}`$, strictly separated from 0 and π/2 ($`bandSeparated = true`$), so two-particle quasi-energies $`2\omega_1(\mathbf{k}) \in [1.8546, 2.9781]\ \mathrm{rad} \subset (0, \pi)`$ avoid quasi-energy wrap-around aliasing.
- Momentum-space Bloch unitarity error: $`2.11 \times 10^{-15}`$. Inversion symmetry $`\omega(\mathbf{k}) = \omega(-\mathbf{k})`$ error: 0.00 × 10⁰.
- Exact L = 4 (256-dimensional relative-coordinate Hilbert space) full-step unitarity error $`\Vert U_*^\dagger U_* - I\Vert`$: $`2.11 \times 10^{-15}`$.
- Strict 3+1D discrete light-cone causality on the L = 16 FCC lattice: after step 1, maximum amplitude outside the causal cone is 0.00 × 10⁰ (while maximum amplitude inside is 0.9855). After step 2, maximum amplitude outside the causal cone remains 0.00 × 10⁰.

### 1.3 Exact 3+1D Lippmann-Schwinger T-Matrix Scan and Paired Controls

Using crease-free $`C^\infty`$ partition-of-unity Brillouin-zone integration (converging between `10/20/24/16` and `14/28/32/20` grids at k = 0.65 to $`|\Delta\delta_0| = 7.34 \times 10^{-4}\ \mathrm{rad}`$ and relative cross-section difference 9.48 × 10⁻⁶), exact 3+1D Lippmann-Schwinger resolvent evaluation across five momenta and directions yields:

| Direction and k | $`\Omega = 2\omega_1(\mathbf{k})`$ | δ₀ (rad) | δ₁ (rad) | f(0) | $`\vert f(\pi)\vert`$ | $`\vert f(\pi/2)\vert`$ | $`\sigma_{\mathrm{tot}}`$ | Optical Thm Res | Lattice Unit Res | $`\Vert S_0 - 1\Vert`$ | g = 0 Ctrl | gₚ = 0 δ₁ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| (0,0,1), k = 0.35 | 1.8900 | 0.32107 | −0.12841 | (-0.22131, 0.42527) | 1.96205 | 0.92900 | 15.269033 | $`1.10 \times 10^{-14}`$ | $`9.83 \times 10^{-15}`$ | 0.63094 | 0.0 × 10⁰ | 0.00 × 10⁰ |
| (0,0,1), k = 0.55 | 1.9403 | 1.41296 | −0.31200 | (-1.19434, 2.26317) | 2.34888 | 1.75994 | 51.708764 | $`9.77 \times 10^{-15}`$ | $`1.02 \times 10^{-14}`$ | 1.95806 | 0.0 × 10⁰ | 0.00 × 10⁰ |
| (0,0,1), k = 0.75 | 2.0096 | 1.44541 | −0.51724 | (-0.78191, 2.35037) | 2.70301 | 1.25009 | 39.380841 | $`8.88 \times 10^{-16}`$ | $`6.66 \times 10^{-16}`$ | 1.95831 | 0.0 × 10⁰ | 0.00 × 10⁰ |
| (0,0,1), k = 0.95 | 2.0947 | 1.25230 | −0.72715 | (-3.95368, 5.94653) | 3.23518 | 1.86999 | 78.659199 | $`4.44 \times 10^{-14}`$ | $`3.82 \times 10^{-14}`$ | 1.87803 | 0.0 × 10⁰ | 0.00 × 10⁰ |
| $`(1,1,1)/\sqrt{3}`$, k = 0.65 | 1.9811 | 1.48328 | −0.40341 | (-3.00739, 2.62205) | 1.22566 | 1.66826 | 50.691827 | $`4.44 \times 10^{-15}`$ | $`7.55 \times 10^{-15}`$ | 1.99583 | 0.0 × 10⁰ | 0.00 × 10⁰ |

Both elastic optical theorem residuals $`|\mathrm{Im}\,f(0) - \frac{k}{4\pi}\sigma_{\mathrm{tot}}|`$ and exact lattice unitarity residuals $`|\mathrm{Im}\,T(\mathbf{k},\mathbf{k}) - 2\pi \int d\Omega\,\rho_3(\hat{\mathbf{u}}')\,|T(\mathbf{q}',\mathbf{k})|^2|`$ hold to between $`6.66 \times 10^{-16}`$ and $`4.44 \times 10^{-14}`$ across all five points. Both paired negative controls pass identically: setting gₛ = gₚ = 0 gives $`\Vert S - I\Vert = 0.0 \times 10^{0}`$ and $`\sigma_{\mathrm{tot}} = 0`$, while setting gₚ = 0 kills the odd-parity p-wave channel identically ($`\delta_1 = 0.00 \times 10^{0}`$).

### 1.4 Dual-Method Cross-Check Real-Space 3D Two-Wavepacket Collision

To cross-check the infinite-lattice resolvent independently, two counter-propagating 3D Gaussian wavepackets are evolved step by step in exact $`\mathbf{P} = \mathbf{0}`$ relative-coordinate real space at k₀ = 0.75 along (0,0,1) and compared against the 3-point longitudinal Gauss-Hermite average of the Lippmann-Schwinger cross-section over $`k_z \sim \mathcal{N}(k_0, \sigma_k^2)`$ with exact nodes $`k_0 \pm \sqrt{3}\,\sigma_k`$ and k₀ (weights 1/6, 2/3, 1/6, transverse momentum $`\mathbf{k}_\perp = \mathbf{0}`$ held fixed on the beam axis). Here $`\Vert (S_T - I)\Phi_0\Vert ^2 = 2(1 - \mathrm{Re}\langle\Phi_0|S_T|\Phi_0\rangle) \in [0, 4]`$ is the squared norm of the scattered wave (not a bounded probability in [0, 1]), whose ratio to the discrete beam column density $`F_{\mathrm{beam}}`$ equals the wavepacket total cross-section $`\sigma_{\mathrm{WP}} = \Vert (S_T - I)\Phi_0\Vert ^2 / F_{\mathrm{beam}}`$ by the wavepacket optical theorem:

| Real-Space Configuration (k₀ = 0.75) | Unitarity Error | WP Optical Thm Res | $`\Vert (S_T - I)\Phi_0\Vert ^2`$ | g = 0 Ctrl | $`\sigma_{\mathrm{WP}}`$ | $`\sigma_{\mathrm{LS}}`$ (GH avg / center) | Rel Diff vs GH Avg | $`\mathrm{Im}\,f_{\mathrm{WP}}(0)`$ vs $`\mathrm{Im}\,f_{\mathrm{LS}}(0)`$ | Fwd / Bwd Split |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Full s+p, L = 12 (1728 sites, T = 12, Δ = 2.6) | $`1.11 \times 10^{-13}`$ | $`1.08 \times 10^{-13}`$ | 1.419977 | $`5.52 \times 10^{-14}`$ | 30.225362 | 32.076052 / 39.380841 | 5.77% | 1.803943 vs 2.350371 | 68.73% / 31.27% |
| Full s+p, L = 16 (4096 sites, T = 20, Δ = 3.6) | $`1.84 \times 10^{-13}`$ | $`1.86 \times 10^{-13}`$ | 1.038006 | $`9.20 \times 10^{-14}`$ | 42.344510 | 39.494097 / 39.380841 | 7.22% | 2.527252 vs 2.350371 | 64.72% / 35.28% |
| On-site s (gₚ = 0), L = 16 (4096 sites, T = 20, Δ = 3.6) | $`1.80 \times 10^{-13}`$ | $`1.93 \times 10^{-13}`$ | 0.174067 | $`9.20 \times 10^{-14}`$ | 7.100901 | 7.599977 / 7.357894 | 6.57% | 0.423804 vs 0.439142 | 50.00% / 50.00% |

Widening the box and wavepacket from $`L = 12, \Delta = 2.6`$ to $`L = 16, \Delta = 3.6`$ narrows the momentum spread monotonically so that $`\sigma_{\mathrm{WP}}`$ converges toward the monochromatic center cross-section $`\sigma_{\mathrm{LS}}(0.75) = 39.380841`$ (reducing the monochromatic offset from 23.25% to 7.53%), while both full s+p boxes match the exact 3-point longitudinal Gauss-Hermite average to within 5.77% and 7.22% and preserve forward-backward s-p interference asymmetry (64.72% / 35.28%). Removing the finite-radius shell (gₚ = 0) restores exact 50.00% / 50.00% isotropic s-wave symmetry and agrees with the Gauss-Hermite Lippmann-Schwinger cross-section to 6.57%.

---

## 2. Two-Loop Spin(7) Bulk KK and Brane-Localized Kinetic Terms for $`\sin^2\hat{\theta}_W`$

### 2.1 Exact PDG 5-Flavor Decoupling, Dual-Method Integrator Verification, and Controls

Between $`M_Z = 91.188\ \mathrm{GeV}`$ and $`m_t(m_t) = 162.5\ \mathrm{GeV}`$, the neutral-current Dirac top quark ($`N_c = 3`$, Qₜ = 2/3, $`T_{3,t_L} = 1/2`$) is decoupled from the 6-flavor Standard Model betas using exact PDG $`\overline{\mathrm{MS}}`$ subtraction $`\Delta b_1^{\mathrm{top}} = \Delta b_2^{\mathrm{top}} = \Delta b_3^{\mathrm{top}} = 2/3`$ with yₜ frozen below mₜ and initialized at $`\mu = m_t(m_t) = 162.5\ \mathrm{GeV}`$:

- Exact 5-flavor one-loop gauge betas: $`b^{(5f)} = (103/30, -23/6, -23/3) = (3.433333, -3.833333, -7.666667)`$, giving exact QED running $`b_{\mathrm{em}}^{(5f)} = \frac{5}{3} b_1^{(5f)} + b_2^{(5f)} = 17/9 = 11/3 - 16/9 = 1.888889`$ (residual $`1.33 \times 10^{-15}`$).
- Exact 5-flavor two-loop QCD and QED-QCD identities: $`B_{33}^{(5f)} = -116/3 = -38.666667`$ and $`\frac{5}{3} B_{13}^{(5f)} + B_{23}^{(5f)} = 176/9 = 19.555556`$.
- Exact one-loop KK differential jumps above $`M_{\mathrm{KK}} = 3459.47\ \mathrm{GeV}`$ (L₅ = 34, kπ R = 32.722404): $`\Delta b_{\mathrm{KK}} = (1/2, 13/6, 2) = (0.500000, 2.166667, 2.000000)`$.
- RK4 step-doubling convergence (64 vs 128 steps per decade from $`M_Z`$ to $`1.205 \times 10^{16}\ \mathrm{GeV}`$): $`2.91 \times 10^{-13}`$.
- Dual-method analytic one-loop plus two-loop log-perturbation cross-check against RK4: bare analytic maximum error $`5.287 \times 10^{-3}`$, Picard-refined analytic maximum error $`6.222 \times 10^{-4}`$.
- Warped IR-BLKT dual-method sign and threshold cross-check at r/L₅ = 1/32: exact one-loop direct two-stage RK4 integration (turning on electroweak KK multiplets at $`M_{\mathrm{KK,\mathrm{EW}}}`$ and the color octet at $`M_{\mathrm{IR}}`$) agrees with degenerate-threshold one-loop RK4 shifted by positive (+d₁, +d₂, 0) to $`2.63 \times 10^{-13}`$. Across all seven discrete ratios at two-loop order, the maximum $`|\Delta(\Delta_{\mathrm{unif}})|`$ between the one-loop positive threshold shift and full direct two-stage two-loop RK4 is $`2.390 \times 10^{-2}`$ (reflecting two-loop $`\mathrm{SU}(2)_L`$ triplet running over $`[M_{\mathrm{KK,\mathrm{EW}}}, M_{\mathrm{IR}}]`$).

Paired negative controls with BLKT = 0, together with a labeled legacy diagnostic row explaining the continuity difference from the earlier unphysical weak-singlet $`b_{L,\mathrm{5f}} = (3, 1, 1/6)`$ approximation (which gave $`b_{\mathrm{em}}^{(5f)} = 31/18 = 1.7222 \neq 17/9`$ and shifted $`\Delta_{\mathrm{unif}}`$ upward by +0.0377):

| Control Configuration (BLKT = 0) | $`\Delta_{\mathrm{unif}}`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`\alpha_{\mathrm{GUT}}^{-1}`$ | $`\sin^2\hat{\theta}_W`$ (prop / bare pull) | τₚ (yr) | Super-K Pass |
| --- | --- | --- | --- | --- | --- | --- |
| Baseline (PDG 5f, 2-loop ON, split-adjoint + EW doublet) | 0.1247 | $`1.212 \times 10^{16}`$ | 35.333 | 0.23052 (−3.36σ / −19.3σ) | 4.54 × 10³⁵ | Yes |
| Legacy diagnostic (unphysical singlet $`b_{L,\mathrm{5f}}`$, $`b_{\mathrm{em}} = 1.7222 \neq 17/9`$) | 0.1624 | $`1.205 \times 10^{16}`$ | 35.341 | 0.23029 (−4.37σ / −25.1σ) | 4.43 × 10³⁵ | Yes |
| 1-loop ONLY control (PDG 5f) | 0.5183 | $`1.192 \times 10^{16}`$ | 35.732 | 0.22805 (−13.65σ / −81.0σ) | 4.33 × 10³⁵ | Yes |
| Minimal Standard Model control (PDG 5f) | 3.1919 | $`1.695 \times 10^{14}`$ | 41.509 | 0.21068 (−78.91σ / −515.2σ) | 2.39 × 10²⁸ | No |

### 2.2 Complete $`\mathrm{Spin}(7)/\mathrm{SU}(5)`$ Bulk KK Shells (BLKT = 0)

Adding complete SU(5) vector-like $`5 \oplus \bar{5}`$ bulk Kaluza-Klein shells at $`M_{\mathrm{KK}}`$ leaves one-loop differential running invariant while increasing two-loop gauge couplings, which pushes $`\sin^2\hat{\theta}_W`$ further below PDG rather than closing the gap:

| Complete Bulk Shells $`N_{\mathrm{KK}}`$ | $`\Delta_{\mathrm{unif}}`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`\alpha_{\mathrm{GUT}}^{-1}`$ | $`\sin^2\hat{\theta}_W`$ (prop / bare pull) | τₚ (yr) | Super-K Pass |
| --- | --- | --- | --- | --- | --- | --- |
| $`N_{\mathrm{KK}} = 1`$ | 0.1573 | $`1.387 \times 10^{16}`$ | 32.121 | 0.23032 (−4.19σ / −24.2σ) | 6.42 × 10³⁵ | Yes |
| $`N_{\mathrm{KK}} = 2`$ | 0.1961 | $`1.618 \times 10^{16}`$ | 28.858 | 0.23009 (−5.14σ / −30.1σ) | 9.59 × 10³⁵ | Yes |
| $`N_{\mathrm{KK}} = 3`$ | 0.2433 | $`1.936 \times 10^{16}`$ | 25.529 | 0.22981 (−6.27σ / −37.1σ) | 1.54 × 10³⁶ | Yes |

### 2.3 Discrete Geometric {3, 3, 3, 4, 3} BLKT Audit ($`k_{\mathrm{continuous}} = 0`$)

Testing all seven {3, 3, 3, 4, 3} orthoplex cell and face fractions $`r/L_5 \in \{1/32, 1/24, 1/16, 1/12, 1/8, 1/6, 1/4\}`$ across tree-level UV BLKT, standard one-loop radiative UV BLKT suppression $`\frac{1}{4\pi}(r/L_5)`$, and sign-corrected warped IR-BLKT electroweak KK mass splitting (evaluated both by the positive one-loop threshold shift `[C1]` and by independent direct two-stage two-loop RK4 ODE integration `[C2]`) gives:

| Prescription and Ratio r/L₅ | BLKT Shift or $`M_{\mathrm{KK,\mathrm{EW}}}`$ | $`\Delta_{\mathrm{unif}}`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`\sin^2\hat{\theta}_W`$ (prop / bare pull) | $`\alpha_s(M_Z)`$ (pull) | τₚ (yr) | All 3 Inside 1σ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **[A] Tree-level RS1 UV BLKT** ($`\Delta_2 = \alpha_{\mathrm{bulk}}^{-1} r/L_5`$) | | | | | | | |
| r/L₅ = 1/32 | 1.1042 | 0.9795 | 1.21 × 10¹⁶ | 0.23734 (+26.36σ / +151.4σ) | 0.12272 (+5.2σ) | 4.44 × 10³⁵ | No |
| r/L₅ = 1/24 | 1.4722 | 1.3476 | 1.21 × 10¹⁶ | 0.23962 (+36.25σ / +208.3σ) | 0.12459 (+7.3σ) | 4.41 × 10³⁵ | No |
| r/L₅ = 1/16 | 2.2083 | 2.0837 | 1.21 × 10¹⁶ | 0.24417 (+56.04σ / +322.1σ) | 0.12852 (+11.7σ) | 4.35 × 10³⁵ | No |
| r/L₅ = 1/12 | 2.9445 | 2.8198 | 1.21 × 10¹⁶ | 0.24873 (+75.80σ / +435.9σ) | 0.13270 (+16.3σ) | 4.29 × 10³⁵ | No |
| r/L₅ = 1/8 | 4.4167 | 4.2920 | 1.21 × 10¹⁶ | 0.25784 (+115.30σ / +663.8σ) | 0.14193 (+26.6σ) | 4.17 × 10³⁵ | No |
| r/L₅ = 1/6 | 5.8889 | 5.7642 | 1.21 × 10¹⁶ | 0.26696 (+154.76σ / +891.8σ) | 0.15255 (+38.4σ) | 4.05 × 10³⁵ | No |
| r/L₅ = 1/4 | 8.8334 | 8.7087 | 1.21 × 10¹⁶ | 0.28522 (+233.55σ / +1348.2σ) | 0.17946 (+68.3σ) | 3.81 × 10³⁵ | No |
| **[B] Standard 1-loop radiative UV BLKT** ($`\Delta_2 = \frac{1}{4\pi} \frac{r}{L_5}`$) | | | | | | | |
| r/L₅ = 1/32 | 0.00249 | 0.1222 | 1.21 × 10¹⁶ | 0.23054 (−3.29σ / −18.9σ) | 0.11744 (−0.6σ) | 4.54 × 10³⁵ | No |
| r/L₅ = 1/24 | 0.00332 | 0.1213 | 1.21 × 10¹⁶ | 0.23054 (−3.27σ / −18.7σ) | 0.11744 (−0.6σ) | 4.54 × 10³⁵ | No |
| r/L₅ = 1/16 | 0.00497 | 0.1197 | 1.21 × 10¹⁶ | 0.23055 (−3.22σ / −18.5σ) | 0.11745 (−0.6σ) | $`4.54 \times 10^{35}`$ | No |
| r/L₅ = 1/12 | 0.00663 | 0.1180 | $`1.21 \times 10^{16}`$ | 0.23056 (−3.18σ / −18.2σ) | 0.11746 (−0.6σ) | $`4.54 \times 10^{35}`$ | No |
| r/L₅ = 1/8 | 0.00995 | 0.1147 | $`1.21 \times 10^{16}`$ | 0.23058 (−3.09σ / −17.7σ) | 0.11747 (−0.6σ) | $`4.54 \times 10^{35}`$ | No |
| r/L₅ = 1/6 | 0.01326 | 0.1114 | $`1.21 \times 10^{16}`$ | 0.23060 (−3.00σ / −17.2σ) | 0.11749 (−0.6σ) | $`4.53 \times 10^{35}`$ | No |
| r/L₅ = 1/4 | 0.01989 | 0.1048 | $`1.21 \times 10^{16}`$ | 0.23064 (−2.82σ / −16.2σ) | 0.11752 (−0.5σ) | $`4.53 \times 10^{35}`$ | No |
| **[C1] Warped IR-BLKT EW KK split (1-loop positive shift)** | | | | | | | |
| r/L₅ = 1/32 | (+0.0443,+0.1920,0) | **0.0486** | $`1.18 \times 10^{16}`$ | **0.23159 (+1.31σ / +7.5σ)** | 0.11823 (+0.3σ) | $`4.02 \times 10^{35}`$ | No |
| r/L₅ = 1/24 | (+0.0523,+0.2268,0) | 0.0800 | $`1.17 \times 10^{16}`$ | 0.23178 (+2.15σ / +12.4σ) | 0.11837 (+0.4σ) | $`3.93 \times 10^{35}`$ | No |
| r/L₅ = 1/16 | (+0.0647,+0.2806,0) | 0.1285 | $`1.16 \times 10^{16}`$ | 0.23208 (+3.46σ / +19.9σ) | 0.11860 (+0.7σ) | $`3.80 \times 10^{35}`$ | No |
| r/L₅ = 1/12 | (+0.0742,+0.3215,0) | 0.1654 | $`1.15 \times 10^{16}`$ | 0.23231 (+4.45σ / +25.6σ) | 0.11877 (+0.9σ) | $`3.71 \times 10^{35}`$ | No |
| r/L₅ = 1/8 | (+0.0882,+0.3823,0) | 0.2203 | $`1.14 \times 10^{16}`$ | 0.23265 (+5.93σ / +34.0σ) | 0.11903 (+1.1σ) | $`3.57 \times 10^{35}`$ | No |
| r/L₅ = 1/6 | (+0.0986,+0.4271,0) | 0.2607 | $`1.14 \times 10^{16}`$ | 0.23290 (+7.02σ / +40.3σ) | 0.11922 (+1.4σ) | $`3.47 \times 10^{35}`$ | No |
| r/L₅ = 1/4 | (+0.1136,+0.4921,0) | 0.3194 | $`1.13 \times 10^{16}`$ | 0.23326 (+8.60σ / +49.3σ) | 0.11950 (+1.7σ) | $`3.33 \times 10^{35}`$ | No |
| **[C2] Warped IR-BLKT EW KK split (direct 2-stage 2-loop RK4)** | | | | | | | |
| r/L₅ = 1/32 | $`M_{\mathrm{KK,\mathrm{EW}}} = 1982.5\ \mathrm{GeV}`$ | **0.0578** | $`1.18 \times 10^{16}`$ | **0.23165 (+1.56σ / +8.9σ)** | 0.11827 (+0.3σ) | $`4.01 \times 10^{35}`$ | No |
| r/L₅ = 1/24 | $`M_{\mathrm{KK,\mathrm{EW}}} = 1792.0\ \mathrm{GeV}`$ | 0.0909 | $`1.17 \times 10^{16}`$ | 0.23185 (+2.45σ / +14.0σ) | 0.11842 (+0.5σ) | $`3.93 \times 10^{35}`$ | No |
| r/L₅ = 1/16 | $`M_{\mathrm{KK,\mathrm{EW}}} = 1533.3\ \mathrm{GeV}`$ | 0.1420 | $`1.16 \times 10^{16}`$ | 0.23217 (+3.82σ / +21.9σ) | 0.11866 (+0.7σ) | $`3.79 \times 10^{35}`$ | No |
| r/L₅ = 1/12 | $`M_{\mathrm{KK,\mathrm{EW}}} = 1361.8\ \mathrm{GeV}`$ | 0.1810 | $`1.15 \times 10^{16}`$ | 0.23241 (+4.87σ / +27.9σ) | 0.11884 (+0.9σ) | $`3.70 \times 10^{35}`$ | No |
| r/L₅ = 1/8 | $`M_{\mathrm{KK,\mathrm{EW}}} = 1141.8\ \mathrm{GeV}`$ | 0.2388 | $`1.14 \times 10^{16}`$ | 0.23276 (+6.43σ / +36.9σ) | 0.11912 (+1.2σ) | $`3.56 \times 10^{35}`$ | No |
| r/L₅ = 1/6 | $`M_{\mathrm{KK,\mathrm{EW}}} = 1002.5\ \mathrm{GeV}`$ | 0.2814 | $`1.14 \times 10^{16}`$ | 0.23303 (+7.58σ / +43.5σ) | 0.11932 (+1.5σ) | $`3.46 \times 10^{35}`$ | No |
| r/L₅ = 1/4 | $`M_{\mathrm{KK,\mathrm{EW}}} = 830.3\ \mathrm{GeV}`$ | 0.3433 | $`1.12 \times 10^{16}`$ | 0.23341 (+9.24σ / +53.0σ) | 0.11961 (+1.8σ) | $`3.32 \times 10^{35}`$ | No |

Candid physical interpretation:

- **Tree-level differential UV BLKT [A] fails everywhere in the discrete set:** even the smallest facet fraction r/L₅ = 1/32 produces Δ₂ = 1.1042, overshooting the required 0.12466 shift by 8.9× and pushing $`\sin^2\hat{\theta}_W`$ to +26.36σ (+151.4σ bare).
- **Standard one-loop radiative UV BLKT suppression [B] undershoots everywhere in the discrete set:** $`\Delta_2 = \frac{1}{4\pi}(r/L_5)`$ gives only 0.00249 at 1/32 and 0.01989 at 1/4, leaving $`\sin^2\hat{\theta}_W`$ at −3.29σ to −2.82σ propagated. A general brane-localized loop counterterm $`(c_2 / 2\pi)\ln(\Lambda_{\mathrm{UV}} / M_{\mathrm{GUT}})`$ with O(1) coefficient c₂ ≈ 0.20 sits at the required scale, though deriving c₂ from the five-dimensional bulk action remains open.
- **Sign-corrected warped IR-BLKT electroweak KK mass splitting [C] moves in the right physical direction at the right order of magnitude (O(0.1) to O(0.2)):** lowering $`M_{\mathrm{KK,\mathrm{EW}}} < M_{\mathrm{IR}}`$ turns on $`\Delta b_{\mathrm{EW}} = (1/2, 13/6, 0)`$ earlier and reduces $`\alpha_i^{-1}(M_{\mathrm{GUT}})`$, verified to $`2.63 \times 10^{-13}`$ against direct two-stage one-loop ODE integration. At the smallest discrete {3, 3, 3, 4, 3} ratio r/L₅ = 1/32 ($`M_{\mathrm{KK,\mathrm{EW}}} = 1982.5\ \mathrm{GeV}`$), it cuts $`\Delta_{\mathrm{unif}}`$ by more than half from 0.1247 to 0.0486 (one-loop shift) and 0.0578 (direct two-stage two-loop RK4), bringing $`\sin^2\hat{\theta}_W`$ from −3.36σ propagated across PDG central to +1.31σ (`[C1]`) and +1.56σ (`[C2]`) propagated (+7.5σ and +8.9σ bare) with $`\alpha_s(M_Z) = 0.11827`$ (+0.3σ) and $`\tau_p = 4.01 \times 10^{35}\ \mathrm{yr}`$ (16.7× Super-K). None of the seven discrete {3, 3, 3, 4, 3} ratios simultaneously puts all three couplings inside 1σ bare without continuous adjustment, because 1/32 already slightly overshoots the exact 0.12466 closure point.

### 2.4 Continuous BLKT Scan ($`k_{\mathrm{continuous}} \in \{1, 2\}`$)

| Continuous BLKT Closure Mode | $`k_{\mathrm{cont}}`$ | $`\Delta_{\mathrm{BLKT}} = (\Delta_1, \Delta_2, \Delta_3)`$ | $`\Vert \Delta\Vert _2`$ (equiv tree r/L₅) | $`\Delta_{\mathrm{unif}}`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`\sin^2\hat{\theta}_W`$ (bare pull) | $`\alpha_s(M_Z)`$ (pull) | $`\hat{\alpha}^{-1}(M_Z)`$ (pull) | τₚ (yr) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)_L`$ exact central closure | 1 | (0.00000, 0.12466, 0.00000) | 0.12466 (0.353%) | 0.00000 | $`1.212 \times 10^{16}`$ | 0.23129 (−0.00σ) | 0.11800 (−0.00σ) | 127.930 (0.00σ) | $`4.53 \times 10^{35}`$ |
| $`\mathrm{SU}(2)_L`$ minimal 1σ simultaneous threshold | 1 | (0.00000, 0.11818, 0.00000) | 0.11818 (0.335%) | 0.00647 | $`1.212 \times 10^{16}`$ | 0.23125 (−1.00σ) | 0.11797 (−0.03σ) | 127.929 (−0.09σ) | $`4.53 \times 10^{35}`$ |
| $`\mathrm{SU}(3)_C`$ exact central closure | 1 | (0.00000, 0.00000, -0.21610) | 0.21610 (0.611%) | 0.00000 | $`1.052 \times 10^{16}`$ | 0.23129 (0.00σ) | 0.11800 (−0.00σ) | 127.930 (0.00σ) | $`2.58 \times 10^{35}`$ |
| Minimal-L₂ traceless exact closure | 2 | (-0.04155, 0.08310, -0.04155) | 0.10178 (0.288%) | 0.00000 | $`1.212 \times 10^{16}`$ | 0.23129 (−0.00σ) | 0.11800 (−0.00σ) | 127.930 (−0.00σ) | $`4.54 \times 10^{35}`$ |

All four continuous closures put $`\sin^2\hat{\theta}_W`$, $`\alpha_s(M_Z)`$, and $`\hat{\alpha}^{-1}(M_Z)`$ simultaneously inside 1σ of PDG 2024 while clearing Super-Kamiokande ($`2.4 \times 10^{34}\ \mathrm{yr}`$) by 10.8× to 18.9×. The required differential threshold shift is sub-percent in bulk-volume units (0.288% to 0.611% equivalent tree r/L₅).

---

## 3. Native ℤ[ζ₉] Cyclotomic Triality Phases on ∂β₅ Flavor Overlaps

### 3.1 Tiered Discrete ℤ₉ Search ($`k_{\mathrm{continuous}} = 0`$) and Negative Control

Starting from the exact ∂β₅ Dirac-Kahler localization ladder μₖ / 4 at $`L_{\mathrm{EW}} = 38`$ (kL = 36.572099) with zero continuous parameters, replacing the non-ℤ₉ baseline phase i across BOTH quark and lepton sectors by native ℤ[ζ₉] powers $`\zeta_9^k = e^{2\pi i k/9}`$ ($`k \in \{0, \dots, 8\}`$) gives the progression below. Every tier is cross-checked by independent one-sided complex Jacobi SVD on Y† and Hermitian Jacobi eigendecomposition of Y Y†, every discrete parameter count is computed directly as the exact sum of its five integer components ($`levels + L_R + quarkBases + quarkZ9 + leptonZ9`$), and every entry of all five texture matrices ($`Y_u, Y_d, Y_e, Y_\nu, M_R^{-1}`$) in Real Control and Tiers 1 to 4 is verified to have zero non-ℤ₉ phase i ($`\max |\sin(9 \arg z)| \le 4.53 \times 10^{-15}`$, versus 1.00 on $`REFERENCE_{\mathrm{BASELINE}}`$). Signed $`J_{\mathrm{CP}}`$ is reported alongside $`|J_{\mathrm{CP}}|`$ and $`\delta_{\mathrm{CKM}} \in [0^\circ, 180^\circ]`$ (where complex conjugation $`k \mapsto 9 - k \pmod{9}`$ flips the sign of $`J_{\mathrm{CP}}`$ while leaving all $`|V_{ij}|`$, $`\delta_{\mathrm{CKM}}`$, and masses invariant):

| Tier ($`k_{\mathrm{cont}} = 0`$) | $`k_{\mathrm{disc}}`$ (breakdown) | UV Cond | $`\vert V_{us}\vert`$ (PDG 0.22500) | $`\vert V_{cb}\vert`$ (PDG 0.04182) | $`\vert V_{ub}\vert`$ (PDG 0.00369, pull) | $`\delta_{\mathrm{CKM}}`$ (PDG 65.55°, pull) | $`J_{\mathrm{CP}}`$ signed / $`\vert J_{\mathrm{CP}}\vert`$ (PDG $`3.08 \times 10^{-5}`$) | Charged / All-18 RMS (dex) | $`\chi^2 / \mathrm{dof}`$ ($`\chi^2_{\mathrm{CKM}}`$) | Within 2× / ≤ 3σ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`REFERENCE_{\mathrm{BASELINE}}`$ | 19 (`18+1+0+0+0`) | 1.000 | 0.25870 | 0.02388 | 0.012576 (+80.27σ) | 28.440° (−23.94σ) | $`-3.5736 \times 10^{-5}`$ / $`3.5736 \times 10^{-5}`$ | 0.4520 / 0.3627 | 2813.1 (7700.3) | 9/18 / 1/18 |
| $`NEGATIVE_{\mathrm{CONTROL},\mathrm{REAL},\mathrm{K0}}`$ | 19 (`18+1+0+0+0`) | 1.000 | 0.31601 | 0.00602 | 0.015223 (+104.18σ) | 0.000° (−42.29σ) | 0.0000 / 0.0000 | 0.4914 / 0.6632 | 9915.4 (16110.9) | 3/18 / 0/18 |
| $`TIER1_{\mathrm{FIXED},\mathrm{LEVELS},\mathrm{UNITARY},\mathrm{Z9},\mathrm{DIAG},\mathrm{F3}}`$ | 21 (`18+1+0+2+0`) | 1.000 | 0.17371 | 0.01723 | 0.008943 (+47.45σ) | 71.239° (+3.67σ) | $`-2.4950 \times 10^{-5}`$ / $`2.4950 \times 10^{-5}`$ | 0.4520 / 0.3610 | 2741.5 (3649.4) | 8/18 / 1/18 |
| $`TIER2_{\mathrm{FIXED},\mathrm{LEVELS},\mathrm{UNITARY},\mathrm{Z9},\mathrm{ORTHO},\mathrm{BASIS}}`$ | 25 (`18+1+2+2+2`) | 1.000 | 0.17363 | 0.02814 | 0.005652 (+17.72σ) | 59.411° (−3.96σ) | $`+2.3400 \times 10^{-5}`$ / $`2.3400 \times 10^{-5}`$ | 0.4517 / 0.3425 | 2562.9 (1118.5) | 10/18 / 1/18 |
| $`TIER3_{\mathrm{FIXED},\mathrm{LEVELS},\mathrm{ENTRYWISE},\mathrm{Z9},\mathrm{TRIALITY}}`$ | 25 (`18+1+0+4+2`) | 2.112 | 0.22780 | 0.05585 | 0.006682 (+27.03σ) | 66.333° (+0.50σ) | $`-7.5691 \times 10^{-5}`$ / $`7.5691 \times 10^{-5}`$ | 0.4017 / 0.3101 | 1537.8 (1013.5) | 11/18 / 4/18 |
| $`TIER4_{\mathrm{JOINT},\mathrm{LEVELS},\mathrm{UNITARY},\mathrm{Z9},\mathrm{ALL18}}`$ | 25 (`18+1+2+2+2`) | 1.000 | 0.15293 | 0.03743 | 0.003681 (−0.08σ) | 67.723° (+1.40σ) | $`-1.9255 \times 10^{-5}`$ / $`1.9255 \times 10^{-5}`$ | 0.3839 / 0.2778 | 1468.1 (1055.4) | 13/18 / 4/18 |

Dual-method SVD vs Hermitian Y Y† cross-check across all six tiers:

- Maximum CKM unitarity residual $`\Vert V^\dagger V - I\Vert`$: $`1.50 \times 10^{-15}`$ (SVD) and $`1.50 \times 10^{-15}`$ (Hermitian).
- Maximum magnitude discrepancy $`\max_{i,j} ||V_{ij}|_{\mathrm{SVD}} - |V_{ij}|_{\mathrm{Herm}}|`$: $`2.22 \times 10^{-16}`$ (Baseline), $`5.55 \times 10^{-17}`$ (Control), $`1.39 \times 10^{-16}`$ (Tier 1), $`3.47 \times 10^{-18}`$ (Tier 2), $`3.68 \times 10^{-10}`$ (Tier 3), and $`1.94 \times 10^{-16}`$ (Tier 4).
- Maximum $`|\Delta J_{\mathrm{CP}}|`$: $`1.08 \times 10^{-13}`$ (Tier 3) and $`\le 2.13 \times 10^{-17}`$ across all strictly unitary tiers.
- Negative control verification: setting all ℤ₉ exponents to k = 0 on purely real orthogonal H₃ and P₃ M₃ eliminates CP violation identically ($`J_{\mathrm{CP}} = 0.0000 \times 10^{0}`$, $`\delta_{\mathrm{CKM}} = 0.000^\circ`$).

Discrete assignments for the native ℤ[ζ₉] tiers (zero non-ℤ₉ phase i in any sector):

- **Tier 1 ($`k_{\mathrm{disc}} = 21 = 18+1+0+2+0`$, $`UV_{\mathrm{cond}} = 1.000`$, $`nonZ9Res = 2.82 \times 10^{-15}`$):** baseline levels $`Q=[3,3,1], u=[4,1,0], d=[3,3,2], L=[2,1,1], e=[5,4,3], nu_R=[5,1,0], L_R=9`$ with shared down and neutrino texture $`D_{\mathrm{down}} = D_\nu = \mathrm{diag}(1, \zeta_9^2, \zeta_9^4) F_3^\dagger`$. Cuts $`\delta_{\mathrm{CKM}}`$ pull from −23.94σ to +3.67σ and $`\chi^2_{\mathrm{CKM}}`$ from 7700.3 to 3649.4 with zero change to charged-fermion masses.
- **Tier 2 ($`k_{\mathrm{disc}} = 25 = 18+1+2+2+2`$, $`UV_{\mathrm{cond}} = 1.000`$, $`nonZ9Res = 4.53 \times 10^{-15}`$):** baseline levels with strictly unitary $`U_u = P_3 M_3`$, $`U_d = \mathrm{diag}(1, \zeta_9^7, \zeta_9^1) F_3`$, and native lepton twist $`U_\nu = \mathrm{diag}(1, \zeta_9^2, \zeta_9^4) F_3^\dagger`$. Cuts $`|V_{ub}|`$ pull from +80.27σ to +17.72σ and $`\chi^2_{\mathrm{CKM}}`$ from 7700.3 to 1118.5 while removing the legacy non-ℤ₉ phase i from the neutrino sector completely.
- **Tier 3 ($`k_{\mathrm{disc}} = 25 = 18+1+0+4+2`$, $`UV_{\mathrm{cond}} = 2.112`$, $`nonZ9Res = 3.06 \times 10^{-15}`$):** baseline levels with real Hartley H₃ (up), entrywise ℤ₉ triality-phased H₃ (down, $`p_1 = 0, p_2 = 8, s_{\mathrm{diag}} = 4, s_{\mathrm{off}} = 8 \pmod{9}`$), and native lepton twist $`U_\nu = \mathrm{diag}(1, \zeta_9^2, \zeta_9^4) F_3^\dagger`$. Hits $`|V_{us}| = 0.22780`$ and $`\delta_{\mathrm{CKM}} = 66.333^\circ`$ (+0.50σ), while leaving $`|V_{ub}|`$ at +27.03σ and signed $`J_{\mathrm{CP}} = -7.5691 \times 10^{-5}`$.
- **Tier 4 ($`k_{\mathrm{disc}} = 25 = 18+1+2+2+2`$, $`UV_{\mathrm{cond}} = 1.000`$, $`nonZ9Res = 2.82 \times 10^{-15}`$):** strictly unitary $`U_u = F_3`$, $`U_d = \mathrm{diag}(1, \zeta_9^0, \zeta_9^8) H_3`$, and lepton twist $`U_\nu = \mathrm{diag}(1, \zeta_9^2, \zeta_9^3) F_3^\dagger`$ at levels $`Q=[3,3,0], u=[4,1,0], d=[3,3,2], L=[2,1,1], e=[5,4,3], nu_R=[5,1,0], L_R=9`$. Hits $`|V_{ub}| = 0.003681`$ (−0.08σ) and $`\delta_{\mathrm{CKM}} = 67.723^\circ`$ (+1.40σ), improving all-18 RMS from $`0.3627\ \mathrm{dex}`$ to $`0.2778\ \mathrm{dex}`$ (13/18 within 2×).

### 3.2 Full 18-Observable Breakdown for $`TIER4_{\mathrm{JOINT},\mathrm{LEVELS},\mathrm{UNITARY},\mathrm{Z9},\mathrm{ALL18}}`$

| Observable | Predicted | PDG 2024 / NuFIT 6.0 Target | Ratio | $`\log_{10}(\mathrm{pred}/\mathrm{target})`$ | Pull (σ) |
| --- | --- | --- | --- | --- | --- |
| $`m_u(M_Z)`$ [GeV] | $`5.4835 \times 10^{-4}`$ | $`1.2400 \times 10^{-3}`$ | 0.442× | −0.354 | −3.10σ |
| $`m_c(M_Z)`$ [GeV] | $`9.1197 \times 10^{-1}`$ | $`6.2000 \times 10^{-1}`$ | 1.471× | +0.168 | +13.45σ |
| $`m_t(M_Z)`$ [GeV] | $`1.1430 \times 10^{2}`$ | $`1.6826 \times 10^{2}`$ | 0.679× | −0.168 | −32.07σ |
| $`m_d(M_Z)`$ [GeV] | $`1.0543 \times 10^{-2}`$ | $`2.6900 \times 10^{-3}`$ | 3.919× | +0.593 | +29.19σ |
| $`m_s(M_Z)`$ [GeV] | $`4.8722 \times 10^{-2}`$ | $`5.3500 \times 10^{-2}`$ | 0.911× | −0.041 | −1.05σ |
| $`m_b(M_Z)`$ [GeV] | $`6.2300 \times 10^{0}`$ | $`2.8550 \times 10^{0}`$ | 2.182× | +0.339 | +78.81σ |
| $`m_e(M_Z)`$ [GeV] | $`8.4573 \times 10^{-4}`$ | $`4.8658 \times 10^{-4}`$ | 1.738× | +0.240 | +73.81σ |
| $`m_\mu(M_Z)`$ [GeV] | $`2.3462 \times 10^{-2}`$ | $`1.0272 \times 10^{-1}`$ | 0.228× | −0.641 | −77.16σ |
| $`m_\tau(M_Z)`$ [GeV] | $`6.1261 \times 10^{-1}`$ | $`1.7462 \times 10^{0}`$ | 0.351× | −0.455 | −64.92σ |
| $`\vert V_{us}\vert`$ | $`1.5293 \times 10^{-1}`$ | $`2.2500 \times 10^{-1}`$ | 0.680× | −0.168 | −32.03σ |
| $`\vert V_{cb}\vert`$ | $`3.7429 \times 10^{-2}`$ | $`4.1820 \times 10^{-2}`$ | 0.895× | −0.048 | −5.25σ |
| $`\vert V_{ub}\vert`$ | $`3.6809 \times 10^{-3}`$ | $`3.6900 \times 10^{-3}`$ | 0.998× | −0.001 | −0.08σ |
| $`\delta_{\mathrm{CKM}}`$ [deg] | $`6.7723 \times 10^{1}`$ | $`6.5550 \times 10^{1}`$ | 1.033× | +0.014 | +1.40σ |
| $`\sin^2(\theta_{12})`$ | $`2.9283 \times 10^{-1}`$ | $`3.0800 \times 10^{-1}`$ | 0.951× | −0.022 | −1.26σ |
| $`\sin^2(\theta_{23})`$ | $`3.9779 \times 10^{-1}`$ | $`4.7000 \times 10^{-1}`$ | 0.846× | −0.072 | −4.25σ |
| $`\sin^2(\theta_{13})`$ | $`2.5019 \times 10^{-2}`$ | $`2.2150 \times 10^{-2}`$ | 1.130× | +0.053 | +4.95σ |
| Δ m²₂₁ [eV²] | $`9.4458 \times 10^{-5}`$ | $`7.4900 \times 10^{-5}`$ | 1.261× | +0.101 | +10.29σ |
| Δ m²₃₁ [eV²] | $`3.2762 \times 10^{-3}`$ | $`2.5130 \times 10^{-3}`$ | 1.304× | +0.115 | +36.34σ |

Candid residual tensions: native ℤ[ζ₉] phases cleanly fix the CKM CP phase ($`\delta_{\mathrm{CKM}}`$ within 1.40σ) and can simultaneously place $`|V_{ub}|`$ within −0.08σ, cutting total $`\chi^2/\mathrm{dof}`$ nearly in half (2813.1 → 1468.1) and raising 2× hits from 9/18 to 13/18. However, strict ∂β₅ level quantization leaves large precision pulls on $`|V_{us}|`$ (−32.03σ, pulling $`|J_{\mathrm{CP}}|`$ down to $`1.9255 \times 10^{-5}`$ vs $`3.08 \times 10^{-5}`$), $`m_b`$ (+78.81σ), $`m_\mu`$ (−77.16σ), mₑ (+73.81σ), and $`m_\tau`$ (−64.92σ), and Tiers 2, 3, and 4 each employ 25 discrete integer selections against 18 observables. Achieving sub-percent precision across all 18 observables cannot come from discrete ℤ₉ phase twists alone while the bulk mass ladder remains quantized at μₖ / 4.

---

## 4. What This Laboratory Does Not Prove

1. **No continuum interacting 4D Haag-Kastler Type III₁ algebraic QFT:** Experiment 1 constructs an explicit local reversible lattice quantum cellular automaton $`U_*`$ over $`\mathbb{Z}[\zeta_{360}][1/30]`$ and verifies exact nontrivial elastic two-body scattering (S ≠ I, optical theorem, and real-space wavepacket collision) in the center-of-mass two-particle sector. It does not construct a continuum scaling limit, a relativistic multiparticle Fock scattering theory, a non-Abelian confining 4D gauge interaction, or an interacting 4D Haag-Kastler Type III₁ von Neumann net.
2. **No first-principles dynamical derivation of brane kinetic counterterms or exact zero-parameter discrete gauge closure:** Experiment 2 demonstrates that under exact PDG 5-flavor top decoupling ($`\Delta_{\mathrm{unif}} = 0.1247`$, $`\sin^2\hat{\theta}_W = 0.23052`$ at −3.36σ propagated / −19.3σ bare), complete $`\mathrm{Spin}(7)/\mathrm{SU}(5)`$ bulk KK shells widen the miss, bare tree-level {3, 3, 3, 4, 3} UV BLKT ratios overshoot even at r/L₅ = 1/32 (+26.36σ propagated), and pure one-loop radiative UV suppression $`\frac{1}{4\pi}(r/L_5)`$ undershoots everywhere (−3.29σ to −2.82σ propagated). Sign-corrected warped IR-BLKT electroweak KK mass splitting moves $`\sin^2\hat{\theta}_W`$ in the right physical direction and cuts $`\Delta_{\mathrm{unif}}`$ by more than half at r/L₅ = 1/32 (0.0578 direct two-stage, +1.56σ propagated / +8.9σ bare), yet none of the seven discrete {3, 3, 3, 4, 3} ratios simultaneously brings all three couplings inside 1σ bare. Deriving exact brane kinetic normalizations from the microscopic five-dimensional bulk action remains open, and exact simultaneous 1σ closure requires fitting $`k_{\mathrm{continuous}} = 1`$ or 2 continuous parameters.
3. **No zero-free-parameter precision derivation of the Standard Model flavor sector:** Experiment 3 holds $`k_{\mathrm{continuous}} = 0`$ and replaces ad-hoc phases with native ℤ[ζ₉] triality twists across both quark and lepton sectors, demonstrating that discrete ℤ₉ phases naturally produce $`\delta_{\mathrm{CKM}} \approx 66^\circ\text{–}68^\circ`$ and order-of-magnitude flavor textures ($`0.2778\ \mathrm{dex}`$ all-18 RMS). It does not derive the discrete integer assignments (19 to 25 integers against 18 observables) from a unique topological principle, nor does it eliminate the $`32\sigma\text{–}79\sigma`$ precision pulls on $`|V_{us}|`$, $`m_b`$, mₜ, and the charged leptons ($`\chi^2/\mathrm{dof} = 1468.1`$).
