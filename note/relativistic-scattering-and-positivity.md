# Relativistic Scattering and EFT Positivity Bounds

Relativistic scattering amplitudes on the 4D `D₄` and `{3,4,3,4}` substrate must satisfy five interlocked consistency conditions: unitary time evolution and the optical theorem, LSZ pole amputation with field-redefinition invariance, exact `2 → 2` crossing symmetry, causal analyticity with positive effective-field-theory Wilson coefficients, and infrared finiteness paired with soft-boson gauge invariance.

All exact algebraic, matrix, and real-analytic proofs below are formalized in `code/proof/Vibe/RelativisticScatteringAndPositivity.lean`. All deterministic numerical computations, 4×4 Dirac gamma-matrix traces, 4D `D₄*` Cutkosky phase-space quadratures, Gauss-Legendre dispersion integrals, electroweak partial-wave checks, and eight live perturbed-computation negative-control mutants are reproduced by `test/verify/relativistic-scattering-and-positivity.ts`.

## Dyson Evolution and the Optical Theorem

For any finite-dimensional complex transition matrix `T` with scattering operator `S = I + i T`, exact unitarity `S† S = I` forces the algebraic optical theorem

```text
2 Im T_{ii} = ∑_k |T_{ki}|² ≥ 0
```

for every channel `i`. For a complex partial-wave amplitude `a`, elastic unitarity `|1 + 2 i a|² = 1` holds if and only if `Im a = |a|²`, placing `a` on the exact Argand circle `|a − i/2|² = 1/4`. Inelastic unitarity `|1 + 2 i a|² ≤ 1` restricts `a` to the closed Argand disk `|a − i/2|² ≤ 1/4`, forcing `|Re a| ≤ 1/2` and `0 ≤ Im a ≤ 1`. Both identities are proved unconditionally in `thm_rsp_optical_theorem_and_partial_wave_unitarity`.

For any Hermitian Hamiltonian `H` (`H† = H`), the order-`k` Dyson series term `U_k = (1 / k!) (−i H)^k` satisfies exact perturbative unitarity to all orders:

```text
(U_0)† U_0 = I,    ∑_{k=0}^m (U_k)† U_{m−k} = 0    (∀ m ≥ 1)
```

proved by telescoping factorial cancellation in `thm_rsp_lsz_amputation_and_field_redefinition_invariance`.

Numerically on a coupled 6-channel complex Hermitian Hamiltonian (`RSP-G1`), the 28-term Dyson series matches the exact scaling-and-squaring matrix exponential `e^{−i H t}` to `‖U_Dyson − e^{−i H t}‖_F = 4.10 × 10⁻¹⁵`. Non-commuting time-ordered evolution `U(t) = T exp(−i ∫ H_I(τ) dτ)` preserves `‖S† S − I‖_F = 1.03 × 10⁻¹³` and satisfies `2 Im T_{ii} = ∑_k |T_{ki}|²` to `4.22 × 10⁻¹⁴` across all six channels. For the 1-loop `φ⁴` scalar bubble above the two-particle threshold (`s = 25`, `m = 1.5`, `λ = 0.8`), live Feynman-parameter quadrature matches the 2-body Cutkosky phase-space integral `(1/2) ∫ dΠ₂ |M_tree|²` to relative error `8.04 × 10⁻¹⁴` (and to `3.33 × 10⁻¹⁰` on the 4D `D₄*` lattice spatial dispersion slice). Flipping an internal propagator residue to a ghost sign yields `2 Im M_{1-loop} = −1.019 × 10⁻² < 0` and fails positivity immediately.

## LSZ Amputation and Field Redefinition Invariance

An interacting 2-point propagator `G₂(p) = Z / (p² − m²) + R(p)` with pole residue `Z` and regular remainder `R(p)` obeys `(p² − m²) G₂(p) = Z + (p² − m²) R(p)`, so amputating a connected 4-point correlation function `G₄(p₁..p₄) = (∏ᵢ G₂(pᵢ)) M₄` recovers `M₄` identically on shell. Under a nonlinear local field redefinition `φ ↦ φ + c φ²`, the kinetic term generates both a cubic equation-of-motion vertex and a quartic contact shift. Summing the `s`-, `t`-, and `u`-channel cubic exchanges with the quartic contact shift gives

```text
δM₄(e₁..e₄; E_s, E_t, E_u) = 4 c² (E_s + E_t + E_u)
  − 4 c² [ (e₁ + e₂ + E_s)(e₃ + e₄ + E_s) / E_s
         + (e₁ + e₃ + E_t)(e₂ + e₄ + E_t) / E_t
         + (e₁ + e₄ + E_u)(e₂ + e₃ + E_u) / E_u ]
```

where `e_i = p_i² − m²`. On shell (`e₁ = e₂ = e₃ = e₄ = 0`), the shift vanishes identically (`δM₄ = 0`) for every `c ∈ ℝ`, whereas off shell (`e_i = δ > 0`, `E_s = E_t = E_u = E > 0`) it reduces to `−48 c² δ (E + δ) / E < 0` (`thm_rsp_lsz_amputation_and_field_redefinition_invariance`).

In `RSP-G2`, symmetric `O(δ⁴)` Richardson extrapolation on a cancellation-free 4D `D₄` lattice 2-point propagator extracts `Z = 0.842500000000` (`|err| = 1.27 × 10⁻¹³`), pole amputation recovers `M₄` to `0.00`, and `φ ↦ φ + 0.35 φ²` yields `|δM₄| = 0.00` on shell vs `|δM₄| = 1.4438` off shell.

## Crossing Symmetry and EFT Positivity Bounds

For a symmetric `2 → 2` scalar EFT amplitude `M(s, t, u) = λ + c₂ (s² + t² + u²) + c₃ s t u`, full `S₃` crossing symmetry (`s ↔ u`, `s ↔ t`, `t ↔ u`) and forward (`t = 0`, `u = 4 m² − s`) evenness around `s = 2 m²` (`M(s, 0, −s) = λ + 2 c₂ s²`) hold identically. For any unitary causal UV completion with non-negative spectral density `ρ(s') ≥ 0` supported above `s_th > 0`, the twice-subtracted forward dispersion sum rule fixes the forward `s²` Taylor coefficient `a₂ = 2 c₂` (`rspDispersionA2`) strictly positive:

```text
a₂ = 2 c₂ = (2 / π) ∑ w_k ρ_k / (s_k')³ > 0,    a₂ ≤ (2 / (π s_th³)) ∑ w_k ρ_k
```

ruling out superluminal (`a₂ < 0`, `c₂ < 0`) and trivial (`a₂ = 0`, `c₂ = 0`) EFTs (`thm_rsp_crossing_symmetry_and_eft_positivity_bound`). A massive tree-level scalar exchange `M_tree(s, 0) = g² / (M² − s) + g² / (M² + s)` expands identically to `2 g² / M² + (2 g² / M⁶) s² + (2 g² / M⁶) s⁴ / (M⁴ − s²)`, matching `a₂ = 2 c₂ = 2 g² / M⁶ > 0` (`c₂ = g² / M⁶ > 0`).

In `RSP-G3`, explicit `4 × 4` Dirac gamma-matrix traces (`{γ^μ, γ^ν} = 2 η^{μν} I₄` verified to `< 10⁻¹⁵`) compute unpolarized spin-averaged `|M|²` directly on 3+1D kinematics for Compton scattering, pair annihilation, Møller scattering, and Bhabha scattering. Every trace and crossing relation (`Compton ↔ pair annihilation`, Møller `t ↔ u`, and `Bhabha ↔ Møller` under `s ↔ u`) matches exact analytic expressions to relative error `0.00` (`< 10⁻¹²`).

In `RSP-G4`, a 64-point complex Cauchy contour integral reproduces the tree-level UV coefficient `a₂ = 1.60563 × 10⁻²` to `2.16 × 10⁻¹⁶`, and 64-point Gauss-Legendre quadrature of the 1-loop heavy-scalar spectral branch cut reproduces `a₂ = g² / (960 π² M⁴) = 4.02160 × 10⁻⁵` to `6.74 × 10⁻¹⁶`. On a coherent background (`ℒ_EFT = (1/2)(∂φ)² + (c₂ / Λ⁴)((∂φ)²)²`), positive `c₂ = +0.05` gives subluminal fluctuation speed `v_g = 0.8660 < 1`, whereas negative `c₂ = −0.05` violates the dispersion bound and yields superluminal propagation `v_g = √2 = 1.4142 > 1`.

## Perturbative Partial-Wave Unitarity and Higgs Unitarization

In high-energy longitudinal gauge-boson scattering `W_L⁺ W_L⁻ → W_L⁺ W_L⁻`, the Higgsless amplitude `(s + t) / v²` grows linearly with `s`. In the `I = 0` singlet channel, the Higgsless `J = 0` partial wave `a₀^{I=0, noH}(s) = s / (16 π v²)` crosses the perturbative unitarity ceiling `|Re a₀| = 1/2` at `s_c = 8 π v²` (`√s_c = √(8 π) v = 1,234.36 GeV` for `v = 246.22 GeV`). Adding `s`- and `t`-channel Higgs exchange `−(s² / (s − m_H²) + t² / (t − m_H²)) / v²` cancels the `O(s / v²)` growth identically:

```text
(s + t) / v² − (s² / (s − m_H²) + t² / (t − m_H²)) / v² = −(m_H² / v²)(s / (s − m_H²) + t / (t − m_H²))
```

leaving the finite UV partial-wave ceilings `|a₀^{el}(∞)| = m_H² / (8 π v²)` (`< 1/2 ↔ m_H² < 4 π v²`, `m_H < 872.8 GeV`) and `|a₀^{coupled}(∞)| = 3 m_H² / (16 π v²)` (`< 1/2 ↔ m_H² < (8 π / 3) v²`, `m_H < 712.7 GeV`) for the `3 × 3` neutral `{W_L⁺ W_L⁻, Z_L Z_L / √2, h h / √2}` system (`thm_rsp_optical_theorem_and_partial_wave_unitarity`).

In `RSP-G5`, clustered Gauss-Legendre angular integration across `√s ∈ [0.3, 10] TeV` matches the exact closed-form `J = 0` partial wave to `8.67 × 10⁻¹⁸`. At `m_H = 125.13 GeV`, `max |a₀^{el}| = 0.01027` (`UV = 0.01028`, coupled `0.01541 < 0.5`), whereas removing the Higgs yields `a₀^{I=0}(2 TeV) = 1.313 > 0.5` and raising `m_H` to `900 GeV` breaches the Lee-Quigg-Thacker ceiling.

## Infrared Cancellation and Weinberg Soft Theorems

Summing the 1-loop virtual QED vertex correction `δ_virt(λ_IR) = −(α / π) B ln(Q² / λ_IR²) + C_virt` with real soft-photon bremsstrahlung `δ_soft(λ_IR, ΔE) = +(α / π) B ln(4 ΔE² / λ_IR²) + C_soft` cancels `ln(λ_IR)` identically for every `λ_IR > 0`, leaving the finite Sudakov dependence `(α / π) B ln(4 ΔE² / Q²) + C_virt + C_soft`. Omitting the soft radiation leaves `δ_virt(λ_IR)` strictly monotonic in `λ_IR`.

Replacing a soft-photon polarization `ε_μ` by `ε_μ + α k_μ` in Weinberg's soft factor `∑_n η_n Q_n (p_n · ε) / (p_n · k)` shifts the sum by `α ∑_n η_n Q_n`, so gauge invariance holds if and only if electric charge is conserved (`∑_n η_n Q_n = 0`). Replacing a soft-graviton polarization tensor `ε_{μν}` by the pure-gauge shift `k_μ ξ_ν + ξ_μ k_ν` in `∑_n η_n κ_n (p_n^μ p_n^ν ε_{μν}) / (p_n · k)` evaluates identically to `2 (∑_n η_n κ_n p_n) · ξ`, which vanishes for all `ξ` if and only if `∑_n η_n κ_n p_n^ν = 0`. Universal gravitational coupling (`κ_n = κ₀`) plus 4-momentum conservation guarantees gauge invariance, whereas any non-universal shift `κ_{i₀} = κ₀ + Δκ` (`Δκ ≠ 0`) on an active leg produces a nonzero gauge residual (`thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`).

In `RSP-G6`, live cancellation-free phase-space quadrature of real soft-photon bremsstrahlung plus the virtual QED IR log (`B_cusp = 4.9865`) gives `λ_IR`-cutoff spread `3.05 × 10⁻¹⁵` (`1.11 × 10⁻¹⁶` asymptotically across `λ_IR ∈ [10⁻⁶, 10⁻²] GeV`) and reproduces the exact Sudakov slope `2.31656 × 10⁻²` to `< 10⁻¹¹`. On explicit 4-particle (`2 → 2`) and 5-particle (`2 → 3`) 3+1D kinematics, soft-photon and soft-graviton gauge residuals vanish to `0.0` and `8.9 × 10⁻¹⁶`, whereas breaking charge conservation (`Q_0 → Q_0 + 1`) or gravitational universality (`κ_0 = 1.5`) yields `O(1)` residuals (`1.00` and `3.00`).

## Verification Ledger and Open Boundaries

| Item | Topic | Tier | Lean Theorem or Gate Proof |
| :---: | :--- | :---: | :--- |
| `8.11` | Dyson time-ordered perturbation series | Tier A/B | `thm_rsp_lsz_amputation_and_field_redefinition_invariance`, `RSP-G1` (`4.10 × 10⁻¹⁵`) |
| `8.12` | 3+1D `S`-matrix unitarity | Tier A/B | `thm_rsp_optical_theorem_and_partial_wave_unitarity`, `RSP-G1` (`1.03 × 10⁻¹³`) |
| `8.13` | LSZ reduction and field-redefinition invariance | Tier A | `thm_rsp_lsz_amputation_and_field_redefinition_invariance`, `RSP-G2`, `RSP-M2` |
| `8.17` | Optical theorem and Cutkosky unitarity cuts | Tier A/B | `thm_rsp_optical_theorem_and_partial_wave_unitarity`, `RSP-G1` (`8.04 × 10⁻¹⁴`), `RSP-M1` |
| `8.18` | Crossing symmetry `s ↔ t ↔ u` | Tier A | `thm_rsp_crossing_symmetry_and_eft_positivity_bound`, `RSP-G3` (`0.00`), `RSP-M3` |
| `8.33` | Bloch-Nordsieck and KLN infrared cancellation | Tier A/B | `thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`, `RSP-G6` (`3.05 × 10⁻¹⁵`), `RSP-M6` |
| `17.15` | Analyticity and EFT positivity bounds (`c₂ > 0`) | Tier A | `thm_rsp_crossing_symmetry_and_eft_positivity_bound`, `RSP-G4` (`6.74 × 10⁻¹⁶`), `RSP-M4` |
| `17.17` | Perturbative `J = 0` unitarity and Higgs unitarization | Tier A/B | `thm_rsp_optical_theorem_and_partial_wave_unitarity`, `RSP-G5` (`8.67 × 10⁻¹⁸`), `RSP-M5` |
| `19.15` | Weinberg soft photon and graviton factorization | Tier A | `thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`, `RSP-G6`, `RSP-M7`, `RSP-M8` |
| Open | Continuum non-perturbative 3+1D `S`-matrix existence | Tier C | Constructing a non-perturbative interacting 3+1D `S`-matrix in the continuum limit remains open |
| Open | Multi-loop non-Abelian collinear and soft resummation | Tier C | All-orders QCD collinear KLN and Sudakov exponentiation beyond 1-loop Abelian QED remains open |
| Open | Bare-beat derivation of `v` and `m_H` | Tier C | Electroweak parameters `v = 246.22 GeV` and `m_H = 125.13 GeV` enter as PDG inputs rather than bare-`U` outputs |
