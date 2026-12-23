# Relativistic Bound States and Trace Anomaly Closure

Relativistic bound states, renormalization-group scaling flows, short-distance operator product expansions, anomaly matching, and chiral path-integral Jacobians connect perturbative ultraviolet degrees of freedom to nonperturbative infrared hadrons. All exact algebraic, calculus, and spectral theorems below are formalized in `code/proof/Vibe/BoundStatesOPEAndTraceAnomaly.lean`. Every numerical solver, dispersion fit, 2D $`U(1)`$ lattice overlap Dirac calculation, deterministic string-fragmentation benchmark, and live perturbed-computation mutant is reproduced deterministically by `test/verify/bound-states-ope-and-trace-anomaly.ts`.

## Relativistic Bethe-Salpeter Bound States and Chiral GMOR Identity

In 4D Euclidean momentum space, the ladder Bethe-Salpeter equation for two equal-mass scalars exchanging a massless mediator at zero total bound-state mass ($`P^2 = 0`$) reduces to the Wick-Cutkosky Sturm-Liouville eigenproblem on $`z \in [-1, 1]`$

```text
(1 − z²) g''(z) + λ g(z) = 0,    g(−1) = g(+1) = 0,    λ = g² / (16 π²)
```

Its exact discrete spectrum is $`\lambda_n = n (n + 1)`$ for $`n \ge 1`$, with strict level spacing $`\lambda_{n+1} - \lambda_n = 2 (n + 1) > 0`$ and Dirichlet polynomial eigenfunctions $`g_1(z) = 1 - z^2`$ ($`\lambda_1 = 2`$), $`g_2(z) = z (1 - z^2)`$ ($`\lambda_2 = 6`$), and $`g_3(z) = (1 - z^2)(5 z^2 - 1)`$ ($`\lambda_3 = 12`$). In the weak-binding limit $`\eta = M / (2 m) \to 1^-`$ with $`\varepsilon = \sqrt{1 - \eta^2} = \alpha / (2 n)`$, the Wick-Cutkosky bound-state squared mass $`M_n^2 = 4 m^2 (1 - \alpha^2 / (4 n^2))`$ reduces directly to the nonrelativistic equal-mass positronium Rydberg spectrum $`E_n = (M_n^2 - 4 m^2) / (4 m) = -m \alpha^2 / (4 n^2)`$.

For strongly coupled chiral fermions, axial-vector Ward-Takahashi consistency equates the homogeneous $`P^2 = 0`$ pseudoscalar Bethe-Salpeter kernel to the rainbow-ladder chiral-limit quark gap kernel. Any nontrivial dynamical mass function $`B`$ solving $`K_{\mathrm{gap}} B = B`$ yields an exact massless Goldstone pion eigenmode $`E_\pi = B / f_\pi`$ at $`P^2 = 0`$. For a small bare quark mass $`m_q > 0`$, contracting the linearized perturbed gap equation $`(I - K_{\mathrm{gap}}) B_1 - \delta K_B = 1`$ and linearized Bethe-Salpeter equation $`(I - K_{\mathrm{gap}}) E_1 - \delta K_B = (s / 4) K_{\mathrm{gap}} D^{-1} B`$ on the left with $`B^T \mathrm{diag}(w / D)`$ using kernel symmetry $`G^T = G`$ and $`K_{\mathrm{gap}} B = B`$ derives $`(s / 4) \sum_j w_j B_j^2 / D_j^2 = \sum_j w_j B_j / D_j`$. With canonical normalization $`f_\pi^2 = 2 N_c \sum_j w_j B_j^2 / D_j^2`$ and single-flavor condensate $`\langle\bar{q}q\rangle = -4 N_c \sum_j w_j B_j / D_j`$ ($`N_c = 3`$), this gives the Gell-Mann-Oakes-Renner identity $`f_\pi^2 m_\pi^2 = -2 m_q \langle\bar{q}q\rangle`$. Both the Wick-Cutkosky differential spectrum and the finite-grid rainbow-ladder GMOR derivation are proved unconditionally in `thm_bota_wick_cutkosky_bse_and_gmor_pion_identity`.

Discretizing the $`P^2 = 0`$ Wick-Cutkosky Green's integral operator on $`N = 48`$ Chebyshev-Gauss nodes recovers $`\lambda_1 = 2`$, $`\lambda_2 = 6`$, and $`\lambda_3 = 12`$ with maximum error $`1.95 \times 10^{-14}`$ (`BOTA-G1`). Graded-coordinate RK4 shooting verifies $`\lambda_1 \to \alpha / \pi`$ in the strict nonrelativistic limit ($`\alpha = 10^{-4}`$). Bisecting $`\varepsilon`$ so $`\lambda_1(\varepsilon) = \alpha / \pi`$ at physical $`\alpha = 1 / 137.036`$ gives $`E_1 = 2 m_e (\sqrt{1 - \varepsilon^2} - 1) = -6.5083\,\mathrm{eV}`$ versus the nonrelativistic Rydberg value $`-6.8028\,\mathrm{eV}`$, reproducing the upward $`O(\alpha \ln(1 / \alpha))`$ relativistic ladder shift. Solving the coupled 24-node Euclidean rainbow-ladder gap and pseudoscalar Bethe-Salpeter equations produces dynamical chiral symmetry breaking ($`B(0) = 421.6\,\mathrm{MeV}`$, well below $`\Lambda_{\mathrm{UV}} = 1{,}200\,\mathrm{MeV}`$), a chiral-limit Goldstone mode ($`\lambda_{\mathrm{BSE}}(0) = 1.00000000000`$, $`|m_\pi^2(0)| = 5.8 \times 10^{-11}\,\mathrm{MeV}^2`$), linear GMOR scaling across $`m_q \in [0.5, 4.0]\,\mathrm{MeV}`$ ($`R^2 = 0.9999960`$), and quantitative slope agreement (`5,122.5 MeV` versus canonical $`-2 \langle\bar{q}q\rangle / f_\pi^2 = 5{,}176.1\,\mathrm{MeV}`$, 1.03% relative deviation).

## Callan-Symanzik Flow and Wilson-Fisher Fixed Point

A renormalized $`n`$-point Green's function $`G(\mu, g) = G_0(u(\ln(\mu / \mu_0), g)) \exp(-n J(\ln(\mu / \mu_0), g))`$ built from a characteristic coupling invariant $`u`$ ($`\partial_t u + \beta(g) \partial_g u = 0`$) and anomalous-dimension integral $`J`$ ($`\partial_t J + \beta(g) \partial_g J = \gamma(g)`$) obeys the exact Callan-Symanzik partial differential equation

```text
(μ ∂_μ + β(g) ∂_g + n γ(g)) G(μ, g) = 0
```

In $`d = 4 - \varepsilon`$ dimensions with scalar potential $`V(\varphi) = (g / 8) (\varphi^2)^2`$, the 1-loop $`O(N)`$ scalar $`\varphi^4`$ beta function $`\beta(g) = -\varepsilon g + ((N + 8) / (16 \pi^2)) g^2`$ has exactly two zeros, namely the infrared-unstable Gaussian fixed point $`g = 0`$ ($`\beta'(0) = -\varepsilon < 0`$) and the unique infrared-stable Wilson-Fisher fixed point $`g_* = 16 \pi^2 \varepsilon / (N + 8) > 0`$ ($`\beta'(g_*) = +\varepsilon > 0`$), with leading critical exponents $`\nu^{-1} = 2 - \varepsilon (N + 2) / (N + 8)`$ and $`\eta = \varepsilon^2 (N + 2) / (2 (N + 8)^2)`$. Along any gradient RG flow with positive-definite Zamolodchikov metric $`G_{ij} \succ 0`$, $`dc / dt = -\beta^T G \beta \le 0`$ (strictly negative away from fixed points), guaranteeing irreversible UV-to-IR decrease $`c(t) \le c(0)`$. In four dimensions, the Cardy Euler trace-anomaly coefficient $`a = (n_s + (11 / 2) n_W + 62 n_v) / 360`$ drops strictly across every heavy-field decoupling threshold and across $`N_c = 3`$ QCD confinement ($`\Delta a = 559 / 360`$ for $`N_f = 2`$, $`\Delta a = 587 / 360`$ for $`N_f = 3`$). All four results are formalized in `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`.

Live RK4 Callan-Symanzik integration across $`O(1)`$, $`O(2)`$, and $`O(3)`$ $`\varphi^4`$ and 2-loop $`N_f = 5`$ QCD achieves a maximum 4th-order Richardson PDE residual of $`7.64 \times 10^{-12}`$ (`BOTA-G2`). Infrared flows from both $`0.2 g_*`$ and $`2.5 g_*`$ converge to $`g_*`$ within $`6.56 \times 10^{-13}`$. A 2-coupling Zamolodchikov flow confirms strict step-by-step decrease with $`\Delta c = 0.805755`$ matching $`\int \beta^T G \beta dt`$ to $`4.70 \times 10^{-12}`$, and 4D Cardy $`a`$ decreases monotonically across $`N_f = 6 \to 5 \to 4 \to 3 \to \pi_8 \to \pi_3`$.

## Short-Distance OPE and QCD Trace Anomaly

Under a scale dilatation $`x \to e^\sigma x`$ ($`\mu_{\mathrm{eff}} = \mu e^{-\sigma}`$), differentiating the renormalized effective Lagrangian density $`\mathcal{L}_{\mathrm{dil}}(\sigma) = -F^2 / (4 g(\mu e^{-\sigma})^2) - \sum_f e^\sigma m_f(\mu e^{-\sigma}) \bar{q}_f q_f`$ at $`\sigma = 0`$ and restoring canonical field normalization $`F^2 = g^2 F_{\mathrm{can}}^2`$ yields the exact trace anomaly operator identity

```text
T^μ_μ = (β(g) / (2 g)) F_can² + (1 + γ_m) ∑_f m_f q̄_f q_f
```

For $`\mathrm{SU}(N_c)`$ gauge theory with $`N_f`$ Dirac flavors, the 1-loop coefficient $`b_0 = (11 / 3) N_c - (2 / 3) N_f`$ stays positive if and only if $`N_f < (11 / 2) N_c`$ (16.5 for $`N_c = 3`$), guaranteeing $`\beta(g) < 0`$. Because a proton depletes the positive vacuum gluon condensate, its vacuum-subtracted (connected) condensate depletion $`\Delta F^2_{\mathrm{sub}} = -\langle p| F_M^2 |p\rangle_{\mathrm{conn}} = -\langle p| F_E^2 |p\rangle_{\mathrm{conn}} > 0`$ enters $`T^\mu_\mu = +(\beta(g) / (2 g)) F_M^2`$ with a consistent sign in both signatures, yielding strictly positive chiral-limit gluonic mass generation $`M_{\mathrm{trace}} = (\beta(g) / (2 g)) \langle p| F_M^2 |p\rangle_{\mathrm{conn}} / (2 M_p) = -(\beta(g) / (2 g)) \Delta F^2_{\mathrm{sub}} / (2 M_p) > 0`$ for $`N_f < 16.5`$ (and negative $`M_{\mathrm{trace}} < 0`$ at $`N_f = 17`$). Decomposing the symmetric $`4 \times 4`$ energy-momentum tensor as $`T^{\mu\nu} = \bar{T}^{\mu\nu} + (1 / 4) \eta^{\mu\nu} T^\alpha_\alpha`$ with $`\eta_{\mu\nu} \bar{T}^{\mu\nu} = 0`$ and rest-frame isotropy $`T^{ij} = 0`$ ($`i, j \in \{1, 2, 3\}`$) directly derives $`T^{00} = T^\alpha_\alpha = M_p`$, $`\bar{T}^{00} = (3 / 4) M_p`$, and $`(1 / 4) \eta^{00} T^\alpha_\alpha = (1 / 4) M_p`$. All three results are proved in `thm_bota_trace_anomaly_and_proton_mass_decomposition`.

Fitting the short-distance Shifman-Vainshtein-Zakharov vector-current Adler OPE $`D(Q^2) - c_0 = (1 / 6) \langle(\alpha_s / \pi) G^2\rangle / Q^4 + C_6 / Q^6`$ against a Gauss-Legendre dispersion integral over synthetic $`D_4`$ lattice spectral data ($`\rho(775)`$ resonance plus duality continuum above $`s_0`$) recovers $`\langle(\alpha_s / \pi) G^2\rangle = 0.01190\,\mathrm{GeV}^4`$ (0.83% error against the canonical $`0.01200\,\mathrm{GeV}^4`$ target, RMS residual $`3.68 \times 10^{-10}`$, negative four-quark $`C_6`$ term) (`BOTA-G3`). With fixed physical condensate depletion $`\Delta F^2_{\mathrm{sub}} = 14.047323\,\mathrm{GeV}^4`$ calibrated at $`N_f = 3`$ and $`\alpha_s(1\,\mathrm{GeV}) = 1 / \pi`$, evaluating $`M_{\mathrm{trace}} = -(\beta / (2 g)) \Delta F^2_{\mathrm{sub}} / (2 M_p)`$ directly from live $`\beta / (2 g)`$ yields $`M_{\mathrm{trace}} = 853.27\,\mathrm{MeV}`$ (90.9%) alongside light and strange sigma terms $`M_q = 85.0\,\mathrm{MeV}`$ (9.1%), summing to $`M_p = 938.27\,\mathrm{MeV}`$ with Ji $`4 \times 4`$ rest-frame split $`\bar{T}^{00} = 703.70\,\mathrm{MeV}`$ (`3 / 4`) and $`(1 / 4) \eta^{00} T^\alpha_\alpha = 234.57\,\mathrm{MeV}`$ (`1 / 4`).

## Anomaly Matching and Fujikawa Chiral Jacobian

In $`N_c = 3`$ QCD, ultraviolet quark anomalies constrain the infrared spectrum independently of strong-coupling dynamics (`thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian`):

| Symmetry Channel | UV Quarks ($`N_c = 3`$) | IR Realization | Outcome |
| --- | --- | --- | --- |
| $`\mathrm{SU}(3)_L^3`$ ($`N_f = 3`$) | $`A_{\mathrm{UV}} = 3`$ ($`3 \sum Y_q^3 = -2 / 3`$) | WZW pseudoscalar octet $`N_{\mathrm{WZW}} = 3`$ | Exact UV-to-IR match |
| $`\mathrm{SU}(3)_L^3`$ baryon octet test | $`3 \sum Y_q^3 = -2 / 3`$, $`3 \sum Y_q I_3^2 = 1 / 2`$ | Baryon octet $`\sum Y_b^3 = 0`$, $`\sum Y_b I_3^2 = 0`$ | Mismatch forces spontaneous chiral breaking |
| $`\mathrm{SU}(2)_L^2 \times U(1)_B`$ ($`N_f = 2`$) | $`N_c \cdot (1 / 3) \cdot (1 / 2) = 1 / 2`$ | Proton-neutron doublet $`1 \cdot 1 \cdot (1 / 2) = 1 / 2`$ | Uniquely selects $`N_c = 3`$ for $`B_q = 1 / 3`$ |
| $`U(1)_B \times grav^2`$ ($`N_f = 2`$) | $`3 \cdot 2 \cdot (1 / 3) = 2`$ | Proton-neutron doublet $`2 \cdot 1 = 2`$ | Exact UV-to-IR match |

For any finite symmetric Dirac matrix $`D`$ anticommuting with $`\gamma_5`$ ($`D \gamma_5 + \gamma_5 D = 0`$), every eigenmode $`D \psi = \lambda \psi`$ pairs with $`\gamma_5 \psi`$ at eigenvalue $`-\lambda`$, every nonzero mode $`\lambda \neq 0`$ carries zero chirality expectation $`\langle\psi, \gamma_5 \psi\rangle = 0`$, and every positive even power obeys $`\mathrm{Tr}(\gamma_5 D^{2k}) = 0`$. Summing over $`k`$ term by term, every truncated matrix heat-kernel series $`\mathrm{Tr}(\gamma_5 \sum_{k=0}^N c_k D^{2k})`$ with $`c_0 = 1`$ equals $`\mathrm{Tr}(\gamma_5)`$ identically. On each explicit $`2 \times 2`$ symmetric chiral Dirac block $`D_k = [[0, \lambda_k], [\lambda_k, 0]]`$ with $`\gamma_5 = \mathrm{diag}(+1, -1)`$, $`D_k \gamma_5 + \gamma_5 D_k = 0`$ and $`D_k^2 = \lambda_k^2 I_2`$ yield $`\mathrm{Tr}(\gamma_5 e^{-D_k^2 / M^2}) = 0`$, so the full spectral Fujikawa Jacobian obeys $`\mathrm{Tr}(\gamma_5 e^{-D^2 / M^2}) = n_+ - n_- = ind(D)`$ with exact vanishing derivative $`\partial_M \mathrm{Tr}(\gamma_5 e^{-D^2 / M^2}) = 0`$ for every $`M > 0`$.

On explicit 2D $`U(1)`$ constant-flux instanton backgrounds with topological charge $`Q \in \{-2, -1, 0, +1, +2\}`$, both the anticommuting chiral Landau-level Dirac operator ($`\lVert \{D, \gamma_5\} \rVert = 0`$) across $`M \in \{0.5, 1, 2, 5, 10\}`$ ($`\max |\mathrm{Tr} - Q| = 0.00 \times 10^0`$) and a live $`6 \times 6`$ lattice Neuberger overlap operator ($`72 \times 72`$ complex Hermitian $`H_W`$, $`ind(D_{\mathrm{ov}}) = (1 / 2) \mathrm{Tr}(sign(H_W)) = Q`$) reproduce every topological sector exactly (`BOTA-G4`).

## Deterministic String Fragmentation Baseline

As a controlled hadronization baseline for $`e^+ e^- \to q \bar{q} \to`$ mesons, `BOTA-G5` implements an iterative 1+1D Lund symmetric string-fragmentation cascade governed by $`f(z) = (1 / z) (1 - z)^a \exp(-b m_T^2 / z)`$ ($`a = 0.68`$, $`b = 0.98\,\mathrm{GeV}^{-2}`$) with Schwinger Gaussian transverse momentum ($`\sigma_T = 0.36\,\mathrm{GeV}`$), deterministic Halton quantile inversion (zero PRNG), and exact two-body final cluster decay across 128 trajectories at $`\sqrt{s} = 10`$, 30, and $`91.2\,\mathrm{GeV}`$.

| Center-of-Mass `√s` | Mean $`\langle n_{\mathrm{ch}}\rangle`$ | Max 4-Momentum Error | Mean $`\langle p_T\rangle`$ | $`P(p_T > 1.5\,\mathrm{GeV})`$ | Central Plateau Deviation |
| --- | --- | --- | --- | --- | --- |
| $`10.0\,\mathrm{GeV}`$ | 4.9 | $`3.6 \times 10^{-15}\,\mathrm{GeV}`$ | $`0.43\,\mathrm{GeV}`$ | 0.00% ($`< 1\%`$) | 17.3% ($`< 25\%`$) |
| $`30.0\,\mathrm{GeV}`$ | 7.0 | $`1.1 \times 10^{-14}\,\mathrm{GeV}`$ | $`0.48\,\mathrm{GeV}`$ | 0.00% ($`< 1\%`$) | 12.1% ($`< 25\%`$) |
| $`91.2\,\mathrm{GeV}`$ | 8.9 | $`4.3 \times 10^{-14}\,\mathrm{GeV}`$ | $`0.51\,\mathrm{GeV}`$ | 0.00% ($`< 1\%`$) | 24.5% ($`< 25\%`$) |

Charged multiplicity grows logarithmically with $`s`$ ($`R^2 = 0.9996`$ against $`\ln s`$), 4-momentum is conserved to $`4.3 \times 10^{-14}\,\mathrm{GeV}`$ on every event, and transverse momentum exhibits exponential Schwinger suppression across all three energies.

## Negative-Control Mutants and Scope Ledger

All eight live perturbed-computation mutants (`BOTA-M1` through `BOTA-M8`) are killed (`8 / 8` rejected, 0 survived) by `BOTA-G6`: corrupting the Wick-Cutkosky kernel normalization ($`0.85\times`$), breaking rainbow-ladder axial WTI consistency ($`0.92\times`$), flipping the Callan-Symanzik $`\beta`$ sign, setting $`N_f = 17 > 16.5`$ so live $`b_0`$ and $`\beta / (2 g)`$ flip sign and drive $`M_{\mathrm{trace}} < 0`$ organically, omitting the $`C_4`$ gluon condensate from the SVZ OPE fit, adding a chirality-breaking $`m = 0.4`$ perturbation to destroy Fujikawa $`M`$-independence, setting $`N_c = 2`$ to fail physical `'t Hooft` anomaly matching, and perturbing string recoil ($`1.05\times`$) to break exact 2-momentum conservation.

| Item | Subject | Tier | Lean Theorem or Verifier Gate | Scope Boundary |
| :---: | --- | :---: | --- | --- |
| 5.17 | Bethe-Salpeter equation and GMOR pion | Tier A/B | `thm_bota_wick_cutkosky_bse_and_gmor_pion_identity`, `BOTA-G1` | Ladder and rainbow-ladder truncations verified. Beyond-rainbow crossed-box kernels remain open |
| 5.18 | Callan-Symanzik RG PDE | Tier A/B | `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`, `BOTA-G2` | Exact general and 1-loop PDE proved. Multi-loop operator-mixing matrices not built |
| 8.22 | Operator Product Expansion and SVZ sum rules | Tier B | `BOTA-G3`, `BOTA-M5` | Vector-channel Adler OPE and gluon condensate verified to 0.83% on synthetic $`D_4`$ spectral data |
| 11.15 | Wilson-Fisher $`4 - \varepsilon`$ fixed point | Tier A/B | `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`, `BOTA-G2` | Exact 1-loop $`O(N)`$ fixed point, stability, and $`O(\varepsilon)`$ / $`O(\varepsilon^2)`$ exponents proved |
| 11.25 | Zamolodchikov $`c`$-theorem and 4D $`a`$-theorem | Tier A/B | `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`, `BOTA-G2` | Gradient-flow $`dc / dt \le 0`$ and 4D Cardy decoupling $`\Delta a > 0`$ proved |
| 13.7 | Scale and trace anomaly | Tier A/B | `thm_bota_trace_anomaly_and_proton_mass_decomposition`, `BOTA-G3` | Dilatation derivation of $`T^\mu_\mu`$ and Ji proton mass sum rule proved |
| 13.10 | `'t Hooft` UV-to-IR anomaly matching | Tier A/B | `thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian`, `BOTA-G4` | Exact $`N_c = 3`$ $`N_f = 2, 3`$ matching and baryon-octet SBCS obstruction proved |
| 13.12 | Fujikawa chiral Jacobian | Tier A/B | `thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian`, `BOTA-G4` | Finite-mode pairing, matrix heat-kernel invariance, and 2D $`U(1)`$ overlap index verified |
| 14.22 | Hadronization string-fragmentation baseline | Tier C | `BOTA-G5`, `BOTA-M8` | Controlled 1+1D Lund baseline only. Full 3+1D nonperturbative QCD jet hadronization remains open |

Two fundamental nonperturbative boundaries remain explicitly open outside this package: first-principles 3+1D QCD jet hadronization (parton showers, multi-gluon string topologies, color reconnection, and baryon production beyond the 1+1D Lund baseline) and an unconditional continuum 4D Yang-Mills mass gap proof as the lattice spacing $`a \to 0^+`$.
