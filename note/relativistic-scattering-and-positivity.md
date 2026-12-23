# Relativistic Scattering and EFT Positivity Bounds

Relativistic scattering amplitudes on the 4D $`D_4`$ and $`\{3,4,3,4\}`$ substrate must satisfy five interlocked consistency conditions: unitary time evolution and the optical theorem, LSZ pole amputation with field-redefinition invariance, exact $`2 \to 2`$ crossing symmetry, causal analyticity with positive effective-field-theory Wilson coefficients, and infrared finiteness paired with soft-boson gauge invariance.

All exact algebraic, matrix, and real-analytic proofs below are formalized in `code/proof/Vibe/RelativisticScatteringAndPositivity.lean`. All deterministic numerical computations, 4×4 Dirac gamma-matrix traces, 4D $`D_4^*`$ Cutkosky phase-space quadratures, Gauss-Legendre dispersion integrals, electroweak partial-wave checks, and eight live perturbed-computation negative-control mutants are reproduced by `test/verify/relativistic-scattering-and-positivity.ts`.

## Dyson Evolution and the Optical Theorem

For any finite-dimensional complex transition matrix $`T`$ with scattering operator $`S = I + i T`$, exact unitarity $`S^{\dagger} S = I`$ forces the algebraic optical theorem

```text
2 Im T_{ii} = ∑_k |T_{ki}|² ≥ 0
```

for every channel $`i`$. For a complex partial-wave amplitude $`a`$, elastic unitarity $`|1 + 2 i a|^2 = 1`$ holds if and only if $`\mathrm{Im} a = |a|^2`$, placing $`a`$ on the exact Argand circle $`|a - i/2|^2 = 1/4`$. Inelastic unitarity $`|1 + 2 i a|^2 \le 1`$ restricts $`a`$ to the closed Argand disk $`|a - i/2|^2 \le 1/4`$, forcing $`|\mathrm{Re} a| \le 1/2`$ and $`0 \le \mathrm{Im} a \le 1`$. Both identities are proved unconditionally in `thm_rsp_optical_theorem_and_partial_wave_unitarity`.

For any Hermitian Hamiltonian $`H`$ ($`H^{\dagger} = H`$), the order-$`k`$ Dyson series term $`U_k = (1 / k!) (-i H)^k`$ satisfies exact perturbative unitarity to all orders:

```text
(U_0)† U_0 = I,    ∑_{k=0}^m (U_k)† U_{m−k} = 0    (∀ m ≥ 1)
```

proved by telescoping factorial cancellation in `thm_rsp_lsz_amputation_and_field_redefinition_invariance`.

Numerically on a coupled 6-channel complex Hermitian Hamiltonian (`RSP-G1`), the 28-term Dyson series matches the exact scaling-and-squaring matrix exponential $`e^{-i H t}`$ to $`\lVert U_{\mathrm{Dyson}} - e^{-i H t} \rVert_F = 4.10 \times 10^{-15}`$. Non-commuting time-ordered evolution $`U(t) = T \exp(-i \int H_I(\tau) d\tau)`$ preserves $`\lVert S^{\dagger} S - I \rVert_F = 1.03 \times 10^{-13}`$ and satisfies $`2 \mathrm{Im} T_{ii} = \sum_k |T_{ki}|^2`$ to $`4.22 \times 10^{-14}`$ across all six channels. For the 1-loop $`\varphi^4`$ scalar bubble above the two-particle threshold ($`s = 25`$, $`m = 1.5`$, $`\lambda = 0.8`$), live Feynman-parameter quadrature matches the 2-body Cutkosky phase-space integral $`(1/2) \int d\Pi_2 |M_{\mathrm{tree}}|^2`$ to relative error $`8.04 \times 10^{-14}`$ (and to $`3.33 \times 10^{-10}`$ on the 4D $`D_4^*`$ lattice spatial dispersion slice). Flipping an internal propagator residue to a ghost sign yields $`2 \mathrm{Im} M_{1-loop} = -1.019 \times 10^{-2} < 0`$ and fails positivity immediately.

## LSZ Amputation and Field Redefinition Invariance

An interacting 2-point propagator $`G_2(p) = Z / (p^2 - m^2) + R(p)`$ with pole residue $`Z`$ and regular remainder $`R(p)`$ obeys $`(p^2 - m^2) G_2(p) = Z + (p^2 - m^2) R(p)`$, so amputating a connected 4-point correlation function $`G_4(p_1\text{–}p_4) = (\prod_i G_2(p_i)) M_4`$ recovers $`M_4`$ identically on shell. Under a nonlinear local field redefinition $`\varphi \mapsto \varphi + c \varphi^2`$, the kinetic term generates both a cubic equation-of-motion vertex and a quartic contact shift. Summing the $`s`$-, $`t`$-, and $`u`$-channel cubic exchanges with the quartic contact shift gives

```text
δM₄(e₁..e₄; E_s, E_t, E_u) = 4 c² (E_s + E_t + E_u)
  − 4 c² [ (e₁ + e₂ + E_s)(e₃ + e₄ + E_s) / E_s
         + (e₁ + e₃ + E_t)(e₂ + e₄ + E_t) / E_t
         + (e₁ + e₄ + E_u)(e₂ + e₃ + E_u) / E_u ]
```

where $`e_i = p_i^2 - m^2`$. On shell ($`e_1 = e_2 = e_3 = e_4 = 0`$), the shift vanishes identically ($`\delta M_4 = 0`$) for every $`c \in \mathbb{R}`$, whereas off shell ($`e_i = \delta > 0`$, $`E_s = E_t = E_u = E > 0`$) it reduces to $`-48 c^2 \delta (E + \delta) / E < 0`$ (`thm_rsp_lsz_amputation_and_field_redefinition_invariance`).

In `RSP-G2`, symmetric $`O(\delta^4)`$ Richardson extrapolation on a cancellation-free 4D $`D_4`$ lattice 2-point propagator extracts $`Z = 0.842500000000`$ ($`|\mathrm{err}| = 1.27 \times 10^{-13}`$), pole amputation recovers $`M_4`$ to 0.00, and $`\varphi \mapsto \varphi + 0.35 \varphi^2`$ yields $`|\delta M_4| = 0.00`$ on shell vs $`|\delta M_4| = 1.4438`$ off shell.

## Crossing Symmetry and EFT Positivity Bounds

For a symmetric $`2 \to 2`$ scalar EFT amplitude $`M(s, t, u) = \lambda + c_2 (s^2 + t^2 + u^2) + c_3 s t u`$, full $`S_3`$ crossing symmetry ($`s \leftrightarrow u`$, $`s \leftrightarrow t`$, $`t \leftrightarrow u`$) and forward ($`t = 0`$, $`u = 4 m^2 - s`$) evenness around $`s = 2 m^2`$ ($`M(s, 0, -s) = \lambda + 2 c_2 s^2`$) hold identically. For any unitary causal UV completion with non-negative spectral density $`\rho(s') \ge 0`$ supported above $`s_{\mathrm{th}} > 0`$, the twice-subtracted forward dispersion sum rule fixes the forward $`s^2`$ Taylor coefficient $`a_2 = 2 c_2`$ (`rspDispersionA2`) strictly positive:

```text
a₂ = 2 c₂ = (2 / π) ∑ w_k ρ_k / (s_k')³ > 0,    a₂ ≤ (2 / (π s_th³)) ∑ w_k ρ_k
```

ruling out superluminal ($`a_2 < 0`$, $`c_2 < 0`$) and trivial ($`a_2 = 0`$, $`c_2 = 0`$) EFTs (`thm_rsp_crossing_symmetry_and_eft_positivity_bound`). A massive tree-level scalar exchange $`M_{\mathrm{tree}}(s, 0) = g^2 / (M^2 - s) + g^2 / (M^2 + s)`$ expands identically to $`2 g^2 / M^2 + (2 g^2 / M^6) s^2 + (2 g^2 / M^6) s^4 / (M^4 - s^2)`$, matching $`a_2 = 2 c_2 = 2 g^2 / M^6 > 0`$ ($`c_2 = g^2 / M^6 > 0`$).

In `RSP-G3`, explicit $`4 \times 4`$ Dirac gamma-matrix traces ($`\{\gamma^\mu, \gamma^\nu\} = 2 \eta^{\mu\nu} I_4`$ verified to $`< 10^{-15}`$) compute unpolarized spin-averaged $`|M|^2`$ directly on 3+1D kinematics for Compton scattering, pair annihilation, Møller scattering, and Bhabha scattering. Every trace and crossing relation ($`Compton \leftrightarrow pair annihilation`$, Møller $`t \leftrightarrow u`$, and $`Bhabha \leftrightarrow Møller`$ under $`s \leftrightarrow u`$) matches exact analytic expressions to relative error 0.00 ($`< 10^{-12}`$).

In `RSP-G4`, a 64-point complex Cauchy contour integral reproduces the tree-level UV coefficient $`a_2 = 1.60563 \times 10^{-2}`$ to $`2.16 \times 10^{-16}`$, and 64-point Gauss-Legendre quadrature of the 1-loop heavy-scalar spectral branch cut reproduces $`a_2 = g^2 / (960 \pi^2 M^4) = 4.02160 \times 10^{-5}`$ to $`6.74 \times 10^{-16}`$. On a coherent background ($`\mathcal{L}_{\mathrm{EFT}} = (1/2)(\partial\varphi)^2 + (c_2 / \Lambda^4)((\partial\varphi)^2)^2`$), positive $`c_2 = +0.05`$ gives subluminal fluctuation speed $`v_g = 0.8660 < 1`$, whereas negative $`c_2 = -0.05`$ violates the dispersion bound and yields superluminal propagation $`v_g = \sqrt{2} = 1.4142 > 1`$.

## Perturbative Partial-Wave Unitarity and Higgs Unitarization

In high-energy longitudinal gauge-boson scattering $`W_L^+ W_L^- \to W_L^+ W_L^-`$, the Higgsless amplitude $`(s + t) / v^2`$ grows linearly with $`s`$. In the $`I = 0`$ singlet channel, the Higgsless $`J = 0`$ partial wave $`a_0^{I=0, noH}(s) = s / (16 \pi v^2)`$ crosses the perturbative unitarity ceiling $`|\mathrm{Re} a_0| = 1/2`$ at $`s_c = 8 \pi v^2`$ ($`\sqrt{s}_c = \sqrt{8 \pi} v = 1{,}234.36\,\mathrm{GeV}`$ for $`v = 246.22\,\mathrm{GeV}`$). Adding $`s`$- and $`t`$-channel Higgs exchange $`-(s^2 / (s - m_H^2) + t^2 / (t - m_H^2)) / v^2`$ cancels the $`O(s / v^2)`$ growth identically:

```text
(s + t) / v² − (s² / (s − m_H²) + t² / (t − m_H²)) / v² = −(m_H² / v²)(s / (s − m_H²) + t / (t − m_H²))
```

leaving the finite UV partial-wave ceilings $`|a_0^{el}(\infty)| = m_H^2 / (8 \pi v^2)`$ ($`< 1/2 \leftrightarrow m_H^2 < 4 \pi v^2`$, $`m_H < 872.8\,\mathrm{GeV}`$) and $`|a_0^{coupled}(\infty)| = 3 m_H^2 / (16 \pi v^2)`$ ($`< 1/2 \leftrightarrow m_H^2 < (8 \pi / 3) v^2`$, $`m_H < 712.7\,\mathrm{GeV}`$) for the $`3 \times 3`$ neutral $`\{W_L^+ W_L^-, Z_L Z_L / \sqrt{2}, h h / \sqrt{2}\}`$ system (`thm_rsp_optical_theorem_and_partial_wave_unitarity`).

In `RSP-G5`, clustered Gauss-Legendre angular integration across $`\sqrt{s} \in [0.3, 10]\,\mathrm{TeV}`$ matches the exact closed-form $`J = 0`$ partial wave to $`8.67 \times 10^{-18}`$. At $`m_H = 125.13\,\mathrm{GeV}`$, $`\max |a_0^{el}| = 0.01027`$ ($`\mathrm{UV} = 0.01028`$, coupled $`0.01541 < 0.5`$), whereas removing the Higgs yields $`a_0^{I=0}(2\,\mathrm{TeV}) = 1.313 > 0.5`$ and raising $`m_H`$ to $`900\,\mathrm{GeV}`$ breaches the Lee-Quigg-Thacker ceiling.

## Infrared Cancellation and Weinberg Soft Theorems

Summing the 1-loop virtual QED vertex correction $`\delta_{\mathrm{virt}}(\lambda_{\mathrm{IR}}) = -(\alpha / \pi) B \ln(Q^2 / \lambda_{\mathrm{IR}}^2) + C_{\mathrm{virt}}`$ with real soft-photon bremsstrahlung $`\delta_{\mathrm{soft}}(\lambda_{\mathrm{IR}}, \Delta E) = +(\alpha / \pi) B \ln(4 \Delta E^2 / \lambda_{\mathrm{IR}}^2) + C_{\mathrm{soft}}`$ cancels $`\ln(\lambda_{\mathrm{IR}})`$ identically for every $`\lambda_{\mathrm{IR}} > 0`$, leaving the finite Sudakov dependence $`(\alpha / \pi) B \ln(4 \Delta E^2 / Q^2) + C_{\mathrm{virt}} + C_{\mathrm{soft}}`$. Omitting the soft radiation leaves $`\delta_{\mathrm{virt}}(\lambda_{\mathrm{IR}})`$ strictly monotonic in $`\lambda_{\mathrm{IR}}`$.

Replacing a soft-photon polarization $`\varepsilon_\mu`$ by $`\varepsilon_\mu + \alpha k_\mu`$ in Weinberg's soft factor $`\sum_n \eta_n Q_n (p_n \cdot \varepsilon) / (p_n \cdot k)`$ shifts the sum by $`\alpha \sum_n \eta_n Q_n`$, so gauge invariance holds if and only if electric charge is conserved ($`\sum_n \eta_n Q_n = 0`$). Replacing a soft-graviton polarization tensor $`\varepsilon_{\mu\nu}`$ by the pure-gauge shift $`k_\mu \xi_\nu + \xi_\mu k_\nu`$ in $`\sum_n \eta_n \kappa_n (p_n^\mu p_n^\nu \varepsilon_{\mu\nu}) / (p_n \cdot k)`$ evaluates identically to $`2 (\sum_n \eta_n \kappa_n p_n) \cdot \xi`$, which vanishes for all $`\xi`$ if and only if $`\sum_n \eta_n \kappa_n p_n^\nu = 0`$. Universal gravitational coupling ($`\kappa_n = \kappa_0`$) plus 4-momentum conservation guarantees gauge invariance, whereas any non-universal shift $`\kappa_{i_0} = \kappa_0 + \Delta\kappa`$ ($`\Delta\kappa \neq 0`$) on an active leg produces a nonzero gauge residual (`thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`).

In `RSP-G6`, live cancellation-free phase-space quadrature of real soft-photon bremsstrahlung plus the virtual QED IR log ($`B_{\mathrm{cusp}} = 4.9865`$) gives $`\lambda_{\mathrm{IR}}`$-cutoff spread $`3.05 \times 10^{-15}`$ ($`1.11 \times 10^{-16}`$ asymptotically across $`\lambda_{\mathrm{IR}} \in [10^{-6}, 10^{-2}]\,\mathrm{GeV}`$) and reproduces the exact Sudakov slope $`2.31656 \times 10^{-2}`$ to $`< 10^{-11}`$. On explicit 4-particle ($`2 \to 2`$) and 5-particle ($`2 \to 3`$) 3+1D kinematics, soft-photon and soft-graviton gauge residuals vanish to 0.0 and $`8.9 \times 10^{-16}`$, whereas breaking charge conservation ($`Q_0 \to Q_0 + 1`$) or gravitational universality ($`\kappa_0 = 1.5`$) yields $`O(1)`$ residuals (1.00 and 3.00).

## Verification Ledger and Open Boundaries

| Item | Topic | Tier | Lean Theorem or Gate Proof |
| :---: | :--- | :---: | :--- |
| 8.11 | Dyson time-ordered perturbation series | Tier A/B | `thm_rsp_lsz_amputation_and_field_redefinition_invariance`, `RSP-G1` ($`4.10 \times 10^{-15}`$) |
| 8.12 | 3+1D $`S`$-matrix unitarity | Tier A/B | `thm_rsp_optical_theorem_and_partial_wave_unitarity`, `RSP-G1` ($`1.03 \times 10^{-13}`$) |
| 8.13 | LSZ reduction and field-redefinition invariance | Tier A | `thm_rsp_lsz_amputation_and_field_redefinition_invariance`, `RSP-G2`, `RSP-M2` |
| 8.17 | Optical theorem and Cutkosky unitarity cuts | Tier A/B | `thm_rsp_optical_theorem_and_partial_wave_unitarity`, `RSP-G1` ($`8.04 \times 10^{-14}`$), `RSP-M1` |
| 8.18 | Crossing symmetry $`s \leftrightarrow t \leftrightarrow u`$ | Tier A | `thm_rsp_crossing_symmetry_and_eft_positivity_bound`, `RSP-G3` (0.00), `RSP-M3` |
| 8.33 | Bloch-Nordsieck and KLN infrared cancellation | Tier A/B | `thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`, `RSP-G6` ($`3.05 \times 10^{-15}`$), `RSP-M6` |
| 17.15 | Analyticity and EFT positivity bounds ($`c_2 > 0`$) | Tier A | `thm_rsp_crossing_symmetry_and_eft_positivity_bound`, `RSP-G4` ($`6.74 \times 10^{-16}`$), `RSP-M4` |
| 17.17 | Perturbative $`J = 0`$ unitarity and Higgs unitarization | Tier A/B | `thm_rsp_optical_theorem_and_partial_wave_unitarity`, `RSP-G5` ($`8.67 \times 10^{-18}`$), `RSP-M5` |
| 19.15 | Weinberg soft photon and graviton factorization | Tier A | `thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`, `RSP-G6`, `RSP-M7`, `RSP-M8` |
| Open | Continuum non-perturbative 3+1D $`S`$-matrix existence | Tier C | Constructing a non-perturbative interacting 3+1D $`S`$-matrix in the continuum limit remains open |
| Open | Multi-loop non-Abelian collinear and soft resummation | Tier C | All-orders QCD collinear KLN and Sudakov exponentiation beyond 1-loop Abelian QED remains open |
| Open | Bare-beat derivation of $`v`$ and $`m_H`$ | Tier C | Electroweak parameters $`v = 246.22\,\mathrm{GeV}`$ and $`m_H = 125.13\,\mathrm{GeV}`$ enter as PDG inputs rather than bare-$`U`$ outputs |
