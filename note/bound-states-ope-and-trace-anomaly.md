# Relativistic Bound States and Trace Anomaly Closure

Relativistic bound states, renormalization-group scaling flows, short-distance operator product expansions, anomaly matching, and chiral path-integral Jacobians connect perturbative ultraviolet degrees of freedom to nonperturbative infrared hadrons. All exact algebraic, calculus, and spectral theorems below are formalized in `code/proof/Vibe/BoundStatesOPEAndTraceAnomaly.lean`. Every numerical solver, dispersion fit, 2D `U(1)` lattice overlap Dirac calculation, deterministic string-fragmentation benchmark, and live perturbed-computation mutant is reproduced deterministically by `test/verify/bound-states-ope-and-trace-anomaly.ts`.

## Relativistic Bethe-Salpeter Bound States and Chiral GMOR Identity

In 4D Euclidean momentum space, the ladder Bethe-Salpeter equation for two equal-mass scalars exchanging a massless mediator at zero total bound-state mass (`P² = 0`) reduces to the Wick-Cutkosky Sturm-Liouville eigenproblem on `z ∈ [−1, 1]`

```text
(1 − z²) g''(z) + λ g(z) = 0,    g(−1) = g(+1) = 0,    λ = g² / (16 π²)
```

Its exact discrete spectrum is `λ_n = n (n + 1)` for `n ≥ 1`, with strict level spacing `λ_{n+1} − λ_n = 2 (n + 1) > 0` and Dirichlet polynomial eigenfunctions `g₁(z) = 1 − z²` (`λ₁ = 2`), `g₂(z) = z (1 − z²)` (`λ₂ = 6`), and `g₃(z) = (1 − z²)(5 z² − 1)` (`λ₃ = 12`). In the weak-binding limit `η = M / (2 m) → 1⁻` with `ε = √(1 − η²) = α / (2 n)`, the Wick-Cutkosky bound-state squared mass `M_n² = 4 m² (1 − α² / (4 n²))` reduces directly to the nonrelativistic equal-mass positronium Rydberg spectrum `E_n = (M_n² − 4 m²) / (4 m) = −m α² / (4 n²)`.

For strongly coupled chiral fermions, axial-vector Ward-Takahashi consistency equates the homogeneous `P² = 0` pseudoscalar Bethe-Salpeter kernel to the rainbow-ladder chiral-limit quark gap kernel. Any nontrivial dynamical mass function `B` solving `K_gap B = B` yields an exact massless Goldstone pion eigenmode `E_π = B / f_π` at `P² = 0`. For a small bare quark mass `m_q > 0`, contracting the linearized perturbed gap equation `(I − K_gap) B₁ − δK_B = 1` and linearized Bethe-Salpeter equation `(I − K_gap) E₁ − δK_B = (s / 4) K_gap D⁻¹ B` on the left with `Bᵀ diag(w / D)` using kernel symmetry `Gᵀ = G` and `K_gap B = B` derives `(s / 4) ∑_j w_j B_j² / D_j² = ∑_j w_j B_j / D_j`. With canonical normalization `f_π² = 2 N_c ∑_j w_j B_j² / D_j²` and single-flavor condensate `⟨q̄q⟩ = −4 N_c ∑_j w_j B_j / D_j` (`N_c = 3`), this gives the Gell-Mann-Oakes-Renner identity `f_π² m_π² = −2 m_q ⟨q̄q⟩`. Both the Wick-Cutkosky differential spectrum and the finite-grid rainbow-ladder GMOR derivation are proved unconditionally in `thm_bota_wick_cutkosky_bse_and_gmor_pion_identity`.

Discretizing the `P² = 0` Wick-Cutkosky Green's integral operator on `N = 48` Chebyshev-Gauss nodes recovers `λ₁ = 2`, `λ₂ = 6`, and `λ₃ = 12` with maximum error `1.95 × 10⁻¹⁴` (`BOTA-G1`). Graded-coordinate RK4 shooting verifies `λ₁ → α / π` in the strict nonrelativistic limit (`α = 10⁻⁴`). Bisecting `ε` so `λ₁(ε) = α / π` at physical `α = 1 / 137.036` gives `E₁ = 2 m_e (√(1 − ε²) − 1) = −6.5083 eV` versus the nonrelativistic Rydberg value `−6.8028 eV`, reproducing the upward `O(α ln(1 / α))` relativistic ladder shift. Solving the coupled 24-node Euclidean rainbow-ladder gap and pseudoscalar Bethe-Salpeter equations produces dynamical chiral symmetry breaking (`B(0) = 421.6 MeV`, well below `Λ_UV = 1,200 MeV`), a chiral-limit Goldstone mode (`λ_BSE(0) = 1.00000000000`, `|m_π²(0)| = 5.8 × 10⁻¹¹ MeV²`), linear GMOR scaling across `m_q ∈ [0.5, 4.0] MeV` (`R² = 0.9999960`), and quantitative slope agreement (`5,122.5 MeV` versus canonical `−2 ⟨q̄q⟩ / f_π² = 5,176.1 MeV`, `1.03%` relative deviation).

## Callan-Symanzik Flow and Wilson-Fisher Fixed Point

A renormalized `n`-point Green's function `G(μ, g) = G₀(u(ln(μ / μ₀), g)) exp(−n J(ln(μ / μ₀), g))` built from a characteristic coupling invariant `u` (`∂_t u + β(g) ∂_g u = 0`) and anomalous-dimension integral `J` (`∂_t J + β(g) ∂_g J = γ(g)`) obeys the exact Callan-Symanzik partial differential equation

```text
(μ ∂_μ + β(g) ∂_g + n γ(g)) G(μ, g) = 0
```

In `d = 4 − ε` dimensions with scalar potential `V(φ) = (g / 8) (φ²)²`, the 1-loop `O(N)` scalar `φ⁴` beta function `β(g) = −ε g + ((N + 8) / (16 π²)) g²` has exactly two zeros, namely the infrared-unstable Gaussian fixed point `g = 0` (`β'(0) = −ε < 0`) and the unique infrared-stable Wilson-Fisher fixed point `g_* = 16 π² ε / (N + 8) > 0` (`β'(g_*) = +ε > 0`), with leading critical exponents `ν⁻¹ = 2 − ε (N + 2) / (N + 8)` and `η = ε² (N + 2) / (2 (N + 8)²)`. Along any gradient RG flow with positive-definite Zamolodchikov metric `G_{ij} ≻ 0`, `dc / dt = −βᵀ G β ≤ 0` (strictly negative away from fixed points), guaranteeing irreversible UV-to-IR decrease `c(t) ≤ c(0)`. In four dimensions, the Cardy Euler trace-anomaly coefficient `a = (n_s + (11 / 2) n_W + 62 n_v) / 360` drops strictly across every heavy-field decoupling threshold and across `N_c = 3` QCD confinement (`Δa = 559 / 360` for `N_f = 2`, `Δa = 587 / 360` for `N_f = 3`). All four results are formalized in `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`.

Live RK4 Callan-Symanzik integration across `O(1)`, `O(2)`, and `O(3)` `φ⁴` and 2-loop `N_f = 5` QCD achieves a maximum 4th-order Richardson PDE residual of `7.64 × 10⁻¹²` (`BOTA-G2`). Infrared flows from both `0.2 g_*` and `2.5 g_*` converge to `g_*` within `6.56 × 10⁻¹³`. A 2-coupling Zamolodchikov flow confirms strict step-by-step decrease with `Δc = 0.805755` matching `∫ βᵀ G β dt` to `4.70 × 10⁻¹²`, and 4D Cardy `a` decreases monotonically across `N_f = 6 → 5 → 4 → 3 → π₈ → π₃`.

## Short-Distance OPE and QCD Trace Anomaly

Under a scale dilatation `x → e^σ x` (`μ_eff = μ e^{−σ}`), differentiating the renormalized effective Lagrangian density `ℒ_dil(σ) = −F² / (4 g(μ e^{−σ})²) − ∑_f e^σ m_f(μ e^{−σ}) q̄_f q_f` at `σ = 0` and restoring canonical field normalization `F² = g² F_can²` yields the exact trace anomaly operator identity

```text
T^μ_μ = (β(g) / (2 g)) F_can² + (1 + γ_m) ∑_f m_f q̄_f q_f
```

For `SU(N_c)` gauge theory with `N_f` Dirac flavors, the 1-loop coefficient `b₀ = (11 / 3) N_c − (2 / 3) N_f` stays positive if and only if `N_f < (11 / 2) N_c` (`16.5` for `N_c = 3`), guaranteeing `β(g) < 0`. Because a proton depletes the positive vacuum gluon condensate, its vacuum-subtracted (connected) condensate depletion `ΔF²_sub = −⟨p| F_M² |p⟩_conn = −⟨p| F_E² |p⟩_conn > 0` enters `T^μ_μ = +(β(g) / (2 g)) F_M²` with a consistent sign in both signatures, yielding strictly positive chiral-limit gluonic mass generation `M_trace = (β(g) / (2 g)) ⟨p| F_M² |p⟩_conn / (2 M_p) = −(β(g) / (2 g)) ΔF²_sub / (2 M_p) > 0` for `N_f < 16.5` (and negative `M_trace < 0` at `N_f = 17`). Decomposing the symmetric `4 × 4` energy-momentum tensor as `T^{μν} = \bar{T}^{μν} + (1 / 4) η^{μν} T^α_α` with `η_{μν} \bar{T}^{μν} = 0` and rest-frame isotropy `T^{ij} = 0` (`i, j ∈ {1, 2, 3}`) directly derives `T^{00} = T^α_α = M_p`, `\bar{T}^{00} = (3 / 4) M_p`, and `(1 / 4) η^{00} T^α_α = (1 / 4) M_p`. All three results are proved in `thm_bota_trace_anomaly_and_proton_mass_decomposition`.

Fitting the short-distance Shifman-Vainshtein-Zakharov vector-current Adler OPE `D(Q²) − c₀ = (1 / 6) ⟨(α_s / π) G²⟩ / Q⁴ + C₆ / Q⁶` against a Gauss-Legendre dispersion integral over synthetic `D₄` lattice spectral data (`ρ(775)` resonance plus duality continuum above `s₀`) recovers `⟨(α_s / π) G²⟩ = 0.01190 GeV⁴` (`0.83%` error against the canonical `0.01200 GeV⁴` target, RMS residual `3.68 × 10⁻¹⁰`, negative four-quark `C₆` term) (`BOTA-G3`). With fixed physical condensate depletion `ΔF²_sub = 14.047323 GeV⁴` calibrated at `N_f = 3` and `α_s(1 GeV) = 1 / π`, evaluating `M_trace = −(β / (2 g)) ΔF²_sub / (2 M_p)` directly from live `β / (2 g)` yields `M_trace = 853.27 MeV` (`90.9%`) alongside light and strange sigma terms `M_q = 85.0 MeV` (`9.1%`), summing to `M_p = 938.27 MeV` with Ji `4 × 4` rest-frame split `\bar{T}^{00} = 703.70 MeV` (`3 / 4`) and `(1 / 4) η^{00} T^α_α = 234.57 MeV` (`1 / 4`).

## Anomaly Matching and Fujikawa Chiral Jacobian

In `N_c = 3` QCD, ultraviolet quark anomalies constrain the infrared spectrum independently of strong-coupling dynamics (`thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian`):

| Symmetry Channel | UV Quarks (`N_c = 3`) | IR Realization | Outcome |
| --- | --- | --- | --- |
| `SU(3)_L³` (`N_f = 3`) | `A_UV = 3` (`3 ∑ Y_q³ = −2 / 3`) | WZW pseudoscalar octet `N_WZW = 3` | Exact UV-to-IR match |
| `SU(3)_L³` baryon octet test | `3 ∑ Y_q³ = −2 / 3`, `3 ∑ Y_q I₃² = 1 / 2` | Baryon octet `∑ Y_b³ = 0`, `∑ Y_b I₃² = 0` | Mismatch forces spontaneous chiral breaking |
| `SU(2)_L² × U(1)_B` (`N_f = 2`) | `N_c · (1 / 3) · (1 / 2) = 1 / 2` | Proton-neutron doublet `1 · 1 · (1 / 2) = 1 / 2` | Uniquely selects `N_c = 3` for `B_q = 1 / 3` |
| `U(1)_B × grav²` (`N_f = 2`) | `3 · 2 · (1 / 3) = 2` | Proton-neutron doublet `2 · 1 = 2` | Exact UV-to-IR match |

For any finite symmetric Dirac matrix `D` anticommuting with `γ₅` (`D γ₅ + γ₅ D = 0`), every eigenmode `D ψ = λ ψ` pairs with `γ₅ ψ` at eigenvalue `−λ`, every nonzero mode `λ ≠ 0` carries zero chirality expectation `⟨ψ, γ₅ ψ⟩ = 0`, and every positive even power obeys `Tr(γ₅ D^{2k}) = 0`. Summing over `k` term by term, every truncated matrix heat-kernel series `Tr(γ₅ ∑_{k=0}^N c_k D^{2k})` with `c₀ = 1` equals `Tr(γ₅)` identically. On each explicit `2 × 2` symmetric chiral Dirac block `D_k = [[0, λ_k], [λ_k, 0]]` with `γ₅ = diag(+1, −1)`, `D_k γ₅ + γ₅ D_k = 0` and `D_k² = λ_k² I₂` yield `Tr(γ₅ e^{−D_k² / M²}) = 0`, so the full spectral Fujikawa Jacobian obeys `Tr(γ₅ e^{−D² / M²}) = n_+ − n_- = ind(D)` with exact vanishing derivative `∂_M Tr(γ₅ e^{−D² / M²}) = 0` for every `M > 0`.

On explicit 2D `U(1)` constant-flux instanton backgrounds with topological charge `Q ∈ {−2, −1, 0, +1, +2}`, both the anticommuting chiral Landau-level Dirac operator (`‖{D, γ₅}‖ = 0`) across `M ∈ {0.5, 1, 2, 5, 10}` (`max |Tr − Q| = 0.00 × 10⁰`) and a live `6 × 6` lattice Neuberger overlap operator (`72 × 72` complex Hermitian `H_W`, `ind(D_ov) = (1 / 2) Tr(sign(H_W)) = Q`) reproduce every topological sector exactly (`BOTA-G4`).

## Deterministic String Fragmentation Baseline

As a controlled hadronization baseline for `e⁺ e⁻ → q q̄ →` mesons, `BOTA-G5` implements an iterative 1+1D Lund symmetric string-fragmentation cascade governed by `f(z) = (1 / z) (1 − z)^a exp(−b m_T² / z)` (`a = 0.68`, `b = 0.98 GeV⁻²`) with Schwinger Gaussian transverse momentum (`σ_T = 0.36 GeV`), deterministic Halton quantile inversion (zero PRNG), and exact two-body final cluster decay across `128` trajectories at `√s = 10`, `30`, and `91.2 GeV`.

| Center-of-Mass `√s` | Mean `⟨n_ch⟩` | Max 4-Momentum Error | Mean `⟨p_T⟩` | `P(p_T > 1.5 GeV)` | Central Plateau Deviation |
| --- | --- | --- | --- | --- | --- |
| `10.0 GeV` | `4.9` | `3.6 × 10⁻¹⁵ GeV` | `0.43 GeV` | `0.00%` (`< 1%`) | `17.3%` (`< 25%`) |
| `30.0 GeV` | `7.0` | `1.1 × 10⁻¹⁴ GeV` | `0.48 GeV` | `0.00%` (`< 1%`) | `12.1%` (`< 25%`) |
| `91.2 GeV` | `8.9` | `4.3 × 10⁻¹⁴ GeV` | `0.51 GeV` | `0.00%` (`< 1%`) | `24.5%` (`< 25%`) |

Charged multiplicity grows logarithmically with `s` (`R² = 0.9996` against `ln s`), 4-momentum is conserved to `4.3 × 10⁻¹⁴ GeV` on every event, and transverse momentum exhibits exponential Schwinger suppression across all three energies.

## Negative-Control Mutants and Scope Ledger

All eight live perturbed-computation mutants (`BOTA-M1` through `BOTA-M8`) are killed (`8 / 8` rejected, `0` survived) by `BOTA-G6`: corrupting the Wick-Cutkosky kernel normalization (`0.85×`), breaking rainbow-ladder axial WTI consistency (`0.92×`), flipping the Callan-Symanzik `β` sign, setting `N_f = 17 > 16.5` so live `b₀` and `β / (2 g)` flip sign and drive `M_trace < 0` organically, omitting the `C₄` gluon condensate from the SVZ OPE fit, adding a chirality-breaking `m = 0.4` perturbation to destroy Fujikawa `M`-independence, setting `N_c = 2` to fail physical `'t Hooft` anomaly matching, and perturbing string recoil (`1.05×`) to break exact 2-momentum conservation.

| Item | Subject | Tier | Lean Theorem or Verifier Gate | Scope Boundary |
| :---: | --- | :---: | --- | --- |
| `5.17` | Bethe-Salpeter equation and GMOR pion | Tier A/B | `thm_bota_wick_cutkosky_bse_and_gmor_pion_identity`, `BOTA-G1` | Ladder and rainbow-ladder truncations verified. Beyond-rainbow crossed-box kernels remain open |
| `5.18` | Callan-Symanzik RG PDE | Tier A/B | `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`, `BOTA-G2` | Exact general and 1-loop PDE proved. Multi-loop operator-mixing matrices not built |
| `8.22` | Operator Product Expansion and SVZ sum rules | Tier B | `BOTA-G3`, `BOTA-M5` | Vector-channel Adler OPE and gluon condensate verified to `0.83%` on synthetic `D₄` spectral data |
| `11.15` | Wilson-Fisher `4 − ε` fixed point | Tier A/B | `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`, `BOTA-G2` | Exact 1-loop `O(N)` fixed point, stability, and `O(ε)` / `O(ε²)` exponents proved |
| `11.25` | Zamolodchikov `c`-theorem and 4D `a`-theorem | Tier A/B | `thm_bota_callan_symanzik_wilson_fisher_and_c_theorem`, `BOTA-G2` | Gradient-flow `dc / dt ≤ 0` and 4D Cardy decoupling `Δa > 0` proved |
| `13.7` | Scale and trace anomaly | Tier A/B | `thm_bota_trace_anomaly_and_proton_mass_decomposition`, `BOTA-G3` | Dilatation derivation of `T^μ_μ` and Ji proton mass sum rule proved |
| `13.10` | `'t Hooft` UV-to-IR anomaly matching | Tier A/B | `thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian`, `BOTA-G4` | Exact `N_c = 3` `N_f = 2, 3` matching and baryon-octet SBCS obstruction proved |
| `13.12` | Fujikawa chiral Jacobian | Tier A/B | `thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian`, `BOTA-G4` | Finite-mode pairing, matrix heat-kernel invariance, and 2D `U(1)` overlap index verified |
| `14.22` | Hadronization string-fragmentation baseline | Tier C | `BOTA-G5`, `BOTA-M8` | Controlled 1+1D Lund baseline only. Full 3+1D nonperturbative QCD jet hadronization remains open |

Two fundamental nonperturbative boundaries remain explicitly open outside this package: first-principles 3+1D QCD jet hadronization (parton showers, multi-gluon string topologies, color reconnection, and baryon production beyond the 1+1D Lund baseline) and an unconditional continuum 4D Yang-Mills mass gap proof as the lattice spacing `a → 0⁺`.
