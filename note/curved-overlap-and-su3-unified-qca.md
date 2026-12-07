# Curved-Space Overlap Pauli-Villars Audit and Proposed Extension Candidate `U_*^{3×2}` (`Δ(27) × 2T`)

> **Follow-Up Resolution:** Subsequent curved-overlap and `Δ₃` EPRL analysis in [curved-overlap-gravity-and-delta3-eprl.md](curved-overlap-gravity-and-delta3-eprl.md) (`Vibe.CurvedOverlapGravityAndDelta3EPRL`) resolves the one-loop sign question, proving minimal-Higgs `SM` (`ξ = 0`) stays negative across all `52` overlap and `64` DWF points while `Spin(10)` scalar dominance (`N₀ = 307`) or non-minimal Higgs coupling (`ξ < −2.767`) restores ghost-free `G_ind > 0`.

Two technical questions follow from discrete unitary-walk induced gravity in [walk-induced-gravity-and-horizon-entropy.md](walk-induced-gravity-and-horizon-entropy.md) and the Proposed Extension Candidate `U_*` (Proposal 008) in [canonical-unified-qca.md](canonical-unified-qca.md). First, inserting a bare Lichnerowicz curvature shift `δ(S²) = R / 4` directly inside the Neuberger overlap sign-function kernel `V_GW = −(b I + i S_μ γ_μ) / √(b² + S²)` flips the fermionic heat-kernel ratio strongly negative (`r_lichOv = −0.467023`, `N_eff = −66.417` at `m₀ = 1.0`) because the `b(k) > 0` UV doubler region overwhelms the `b(k) < 0` physical IR Weyl cone. Second, the link-bearing step candidate `U_*` had been constructed on `Q₈` and `2T ⊂ SU(2)` links without coupling a non-Abelian `SU(3)` color subgroup simultaneously with `2T` weak isospin.

This note reports the honest diagnostic outcome on both questions through seven fail-closed verification gates in `test/verify/curved-overlap-and-su3-unified-qca.ts` (wall time `874.0 ms`, RSS `230.6 MB`, eight live-perturbation negative-control mutants killed with zero survivors) and five public formal headline theorems (plus one demoted private helper) in `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean`. Crucially, the Pauli-Villars audit does **NOT** resolve curved-space overlap induced gravity at `m₀ = 1.0`, which remains **OPEN**.

## Curved-Space Overlap Pauli-Villars Diagnostic (Sign Remains OPEN)

On the 4D `D₄` lattice with scalar Laplacian `Δ₀(k) ∈ [0, 16 / 3]`, Dirac vector `S_μ(k) = (1 / 3) sin(k_μ) ∑_{ν ≠ μ} cos(k_ν)`, Wilson mass function `b(k) = Δ₀(k) / 2 − m₀`, and radius `r(k) = √(b(k)² + S²(k))`, the squared overlap operator is

```text
Δ_ov(k) = D_ov† D_ov = 2 m₀² (1 + b(k) / r(k))
```

In the physical IR Weyl cone (`b(k) < 0`), `Δ_ov(k) = k² + O(k⁴)` reproduces a massless Weyl fermion. At every fermion doubler (`S(k) = 0`, `b(k) > 0` for `0 < m₀ < 2`), `Δ_ov(k) = 4 m₀² = M_PV²`.

Differentiating `ln Δ_ov` directly with respect to `S²` gives the bare curved-kernel Lichnerowicz integrand

```text
K_lich(b, S²) = ∂ / ∂(S²) ln Δ_ov = −b / (2 (b² + S²) (r + b))
```

Theorem `thm_cosu_pauli_villars_uv_doubler_sign_cancellation` proves the algebraic origin of the sign reversal: for every `S² > 0`, `K_lich(b, S²) > 0` on `b < 0` whereas `K_lich(b, S²) < 0` throughout `b > 0`. On 4D `D₄` at `m₀ = 1.0`, `b(k) < 0` covers only `1.88%` of the Brillouin zone, so the unsubtracted curved kernel is strongly repulsive (`r_lichOv = −0.467023`, `N_eff = −66.417`).

Gate `COSU-1` evaluates four Pauli-Villars subtraction schemes across `m₀ ∈ (0, 2)` using `S₄`-reduced 4D `D₄` quadrature (`L = 16, 24, 32, 48` with Neville `1 / L²` extrapolation) and centered finite-difference cross-checks (`7.25 × 10⁻¹¹` error). **None of the four schemes resolves one-loop curved-space overlap induced gravity at `m₀ = 1.0`:**

1. **Smooth heavy-overlap regulator `D_PV = D_ov(−m₀)`** (`b_PV = Δ₀ / 2 + m₀ > 0` everywhere) shifts `r_lichOv` only to `r_sub(−m₀) = −0.36671` (`N_eff = −61.60`) at `m₀ = 1.0` and remains strongly repulsive.
2. **Mirror Pauli-Villars (`b_PV(k) = |b(k)|`, `K_mirror = K_lich(b, S²) − K_lich(|b|, S²)`)** cancels `b ≥ 0` algebraically, yet fails the `11/12` threshold at `m₀ = 1.0` (`r_mir / I₀ = 0.06951` against full `I₀`, and `r_mir / I₀^{IR} = 0.56243 < 11/12` even against IR-cone bosons, crossing `11/12` only above `m₀^* = 1.72116`). Moreover, introducing `|b(k)|` is non-local in position space and breaks reflection positivity (RP).
3. **Fermion-only additive Pauli-Villars on the flat chordal operator** (`1 / Δ_ov − 1 / (Δ_ov + 4 m₀²)` against `I₀`) fails at `m₀ = 1.0` (`r = 0.60489 < 11/12`, `N_eff = −14.965`), requiring `m₀ < 0.77370` or `M_PV / m₀ > 4.2354`.
4. **Symmetric additive Pauli-Villars (`M_PV = 2 m₀`)** yields `r_symPV = 1.11618` (`N_eff = +9.577`, `ℓ_P / a_vol1 = 0.4851`), **but this does NOT resolve curved-space overlap induced gravity**. It drops the curved Lichnerowicz derivative `K_lich` completely and reverts to the flat chordal tadpole `1 / Δ_ov`, while imposing a regulator mass `M_PV = 2.0 < √(16 / 3) = 2.3094` strictly below the bosonic lattice UV cutoff `max √Δ₀(k) = √(16 / 3)`, introducing sub-cutoff non-unitary bosonic Pauli-Villars ghosts.

Consequently, the sign of one-loop curved-space overlap induced gravity at canonical `m₀ = 1.0` remains **OPEN**.

| Overlap Mass `m₀` | `vol(b < 0)` | `r_lichOv` | `r_sub(−m₀)` | `r_mir / I₀` | `r_mir / I₀^{IR}` | `r_fPV / I₀` | `r_symPV` (Flat Chordal, Sub-Cutoff Ghost) | `N_eff` (Flat Sym PV) | `ℓ_P / a_vol1` (Flat Sym PV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.50` | `0.38%` | `−0.29965` | `−0.15663` | `0.02164` | `0.41131` | `2.03153` | `8.28804` | `+353.826` | `0.1187` |
| `0.70` | `0.89%` | `−0.35199` | `−0.22868` | `0.03692` | `0.44605` | `1.09245` | `2.89920` | `+95.162` | `0.1845` |
| `0.80` | `1.18%` | `−0.38438` | `−0.26951` | `0.04612` | `0.48036` | `0.86567` | `1.98096` | `+51.086` | `0.2339` |
| `0.90` | `1.50%` | `−0.42227` | `−0.31503` | `0.05705` | `0.52263` | `0.71229` | `1.44743` | `+25.477` | `0.3121` |
| `1.00` | `1.88%` | `−0.46702` | `−0.36671` | `0.06951` | `0.56243` | `0.60489` | `1.11618` | `+9.577` | `0.4851` |
| `1.10` | `2.32%` | `−0.52046` | `−0.42644` | `0.08417` | `0.60553` | `0.52791` | `0.90002` | `−0.799` | Negative `G_ind` |
| `1.20` | `3.18%` | `−0.58502` | `−0.49673` | `0.10137` | `0.61062` | `0.47205` | `0.75371` | `−7.822` | Negative `G_ind` |
| `1.50` | `5.61%` | `−0.88515` | `−0.81126` | `0.17788` | `0.77029` | `0.38283` | `0.53132` | `−18.496` | Negative `G_ind` |
| `1.80` | `10.93%` | `−1.50036` | `−1.43763` | `0.33950` | `0.97833` | `0.36750` | `0.46745` | `−21.562` | Negative `G_ind` |
| `1.95` | `15.42%` | `−1.92089` | `−1.86283` | `0.52278` | `1.20661` | `0.38456` | `0.47398` | `−21.249` | Negative `G_ind` |

For completeness, Gate `COSU-2` records the flat-chordal regulator-ratio sweep `M_PV / m₀ ∈ [1.0, 10.0]` at `m₀ = 1.0` (noting that all entries with `M_PV / m₀ < √(16 / 3) = 2.3094` lie below the bosonic lattice UV cutoff):

| Regulator Ratio `M_PV / m₀` (`m₀ = 1.0`) | `r_fermOnly` | `N_eff` (Fermion Only) | `r_symPV` (Flat Chordal) | `N_eff` (Flat Sym PV) | `ℓ_P / a_vol1` (Flat Sym PV) |
| --- | --- | --- | --- | --- | --- |
| `1.0` | `0.275074` | `−30.796` | `1.122220` | `+9.867` | `0.7106` |
| `1.5` | `0.456866` | `−22.070` | `1.121141` | `+9.815` | `0.5526` |
| `2.0` | `0.604890` | `−14.965` | `1.116183` | `+9.577` | `0.4851` |
| `3.0` | `0.796905` | `−5.749` | `1.106020` | `+9.089` | `0.4318` |
| `4.0` | `0.900008` | `−0.800` | `1.099155` | `+8.759` | `0.4126` |
| `6.0` | `0.993387` | `+3.683` | `1.092196` | `+8.425` | `0.3992` |
| `10.0` | `1.049837` | `+6.392` | `1.087669` | `+8.208` | `0.3926` |

## Unified `Δ(27) × 2T` Color-Weak Gauge Group

To embed non-Abelian `SU(3)` color dynamics directly alongside the `2T = SL(2, 3) ⊂ SU(2)` weak-isospin sector without leaving the exact cyclotomic arithmetic of `ℤ[ζ₉]`, we construct the order-27 Heisenberg-Weyl subgroup `Δ(27) = (ℤ₃ × ℤ₃) ⋊ ℤ₃ ⊂ SU(3)` using `ω = ζ₉³ ∈ ℤ[ζ₉]` (`Vibe.Ninth.omega`). Every element has the normal form `g(a, b, c) = ω^c C^a S^b` for `a, b, c ∈ {0, 1, 2}`, with clock generator `C = diag(1, ω, ω²)`, cyclic shift generator `S` (`S_{0,1} = S_{1,2} = S_{2,0} = 1`), and multiplication law

```text
(a₁, b₁, c₁) · (a₂, b₂, c₂) = ((a₁ + a₂) mod 3, (b₁ + b₂) mod 3, (c₁ + c₂ + b₁ a₂) mod 3)
```

Theorem `thm_cosu_delta27_nonabelian_presentation_and_su3_embedding` proves directly inside `ℤ[ζ₉]` that `C³ = S³ = I₃`, `S C S⁻¹ = ω C`, `[C, S] ≠ 0` (Frobenius norm `‖[C, S]‖_F = 3.0`), center `Z(Δ(27)) = {I₃, ω I₃, ω² I₃} ≅ ℤ₃`, faithfulness (`27` distinct matrices), exact unitarity `M† M = I₃`, and exact unit determinant `det(M) = 1`.

Taking the direct product with `2T = SL(2, 3)` (`|2T| = 24`, faithful `SU(2)` spinor representation with `rep2(−1) = −I₂` and `det = 1`) yields the order-648 non-Abelian color-weak group `Δ(27) × 2T` acting faithfully on `ℂ²_weak ⊗ ℂ³_color ≅ ℂ⁶` via `rep2(w) ⊗ rep3(c)`. Theorem `thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign` proves `|Δ(27) × 2T| = 648`, exact homomorphism and unitarity on `ℂ⁶`, the faithful `2T` spinor sign, and the order-6 central element `(−ω) I₆`. Gate `COSU-3` confirms all group, determinant, unitarity, and product-homomorphism identities to `1.92 × 10⁻¹⁶`.

## Proposed Extension Candidate `U_*^{3×2}` (Proposal 008)

`U_*^{3×2}` is a **Proposed Extension Candidate (Proposal 008)** rather than adopted bare-`U` base dynamics. On an oriented 24-cell triangular plaquette with vertices `(v₀, v₁, v₂)` and dynamical `Δ(27) × 2T` edge links `(e₀, e₁, e₂)` coupled to the matter fiber `ℂ²_spin ⊗ ℂ²_weak ⊗ ℂ³_color`, the candidate step operator is

```text
U_*^{3×2} = U_E^{(3×2)} · U_B^{(3×2)} · S_cov^{(3×2)} · (C_{2T} ⊗ I₂ ⊗ I₃)
```

Theorem `thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation` proves **abstract layer-composition invariance** (taking per-layer unitarity and Gauss commutation as hypotheses, while `test/verify/curved-overlap-and-su3-unified-qca.ts` checks finite-dimensional realizations), together with simultaneous `Δ(27)` color and `2T` weak Wilson-holonomy covariance and trace invariance on the oriented triangle. Gate `COSU-4` verifies `U_*^{3×2}` numerically through partial triangle probes and a 1-vertex self-loop adjoint check:

| Sector and Test Scope | Hilbert Dimension | Unitarity Error (4 Probes) | Local Gauss Commutation | Non-Abelian `‖[U_E, U_B]‖_F` | Broken-Link Control |
| --- | --- | --- | --- | --- | --- |
| Partial triangle probes, `Δ(27)` (`3` links, `v₀` all-27 + `v₁, v₂` 7-elem) | `354,294` | `2.22 × 10⁻¹⁶` | `1.38 × 10⁻¹⁶` | `0.3098` | `1.5000` |
| Partial triangle probes, `2T` (`3` links, `v₀` all-24 + `v₁, v₂` 7-elem) | `165,888` | `2.22 × 10⁻¹⁶` | `1.46 × 10⁻¹⁶` | `0.3918` | `1.7321` |
| 1-vertex self-loop adjoint check, `Δ(27) × 2T` (`β_{32} = 0.37`, all `648` elements) | `7,776` | `2.40 × 10⁻¹⁴` | `2.09 × 10⁻¹⁶` | Nonzero in both sectors | Single-vertex adjoint (multi-vertex link break tested in `COSU-4` & `M6`) |

## Three-Quark Baryon and Quark-Antiquark Meson Color-Singlet Invariance

Because every `M ∈ Δ(27)` satisfies `det(M) = 1` and `M M† = I₃`, two physical hadronic color singlets survive exact `Δ(27)` local gauge transformations with zero color leakage.

```text
|B⟩ = (1 / √6) ∑_{a,b,c} ε_{abc} |a, b, c⟩      (M ⊗ M ⊗ M)|B⟩ = det(M) |B⟩ = |B⟩
|M⟩ = (1 / √3) ∑_a |a⟩_q ⊗ |a⟩_{q̄}             (M ⊗ M^*)|M⟩ = (M M†) |M⟩ = |M⟩
```

Theorem `thm_cosu_three_quark_baryon_and_meson_singlet_invariance` proves the general 3-quark Levi-Civita determinant identity `(M ⊗ M ⊗ M) ε = det(M) ε`, exact baryon and meson singlet invariance across all `27` elements of `Δ(27)`, and explicit failure of the non-singlet state `|0, 0, 0⟩` under the shift generator `S`. Gate `COSU-5` verifies:

1. Local 3-quark baryon singlet `|B⟩` obeys all `27` `Δ(27)` Gauss laws to `2.94 × 10⁻¹⁶`, and the spatially separated 3-vertex link-dressed baryon `∑_{a,b,c} ε_{abc} |a⟩_{v₀} (rep3(u₀) |b⟩)_{v₁} (rep3(u₂⁻¹) |c⟩)_{v₂}` obeys simultaneous `(g₀, g₁, g₂)` triangular Gauss laws to `2.13 × 10⁻¹⁶`.
2. Local `q q̄` meson singlet `|M⟩` obeys all `27` `Δ(27)` Gauss laws to `1.92 × 10⁻¹⁶`, and a 2-step **static-quark `U_E · U_B`** evolution (without dynamical quark hopping `S_cov`) on a 2-link meson loop (`dim = 6,561`) preserves exact local Gauss invariance at both endpoints to `2.09 × 10⁻¹⁶`.
3. Color-charged non-singlet controls strictly violate Gauss invariance, with error `1.4142` (`√2`) for `|0, 0, 0⟩` and `1.7321` (`√3`) for `|0⟩_q ⊗ |1⟩_{q̄}`.

## Formal Verification Summary and Open Boundaries

Five public headline theorems in `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean` (plus one demoted `private theorem` helper `thm_cosu_curved_overlap_neff_positivity_and_planck_ratio_criterion`) carry explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes. Gate `COSU-7` executes eight live-perturbation negative-control mutants (flipping `b` sign in `K_lich`, flipping additive PV sign, corrupting `Δ(27)` `ω → ω²`, perturbing `Δ(27)` unitarity/det, replacing `2T` `rep2(−1) → +I₂`, stripping links on the live 3-vertex `2T` triangle, flipping `ε_{021}` sign, and adding an octet admixture to the meson singlet) and confirms `8/8` killed with `0` survivors.

| Theorem (`Vibe.CurvedOverlapAndSU3UnifiedQCA`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_cosu_delta27_nonabelian_presentation_and_su3_embedding` | Exact `Δ(27) ⊂ SU(3)` over `ℤ[ζ₉]`: order `27`, `C³ = S³ = I`, `S C S⁻¹ = ω C`, `[C, S] ≠ 0`, `Z = ℤ₃`, `det = 1` | Continuum `SU(3)` `β → ∞` asymptotic-freedom scaling |
| `thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign` | Order-648 `Δ(27) × 2T` faithful `6 × 6` unitary rep, `rep2(−1) = −I₂`, order-6 central `(−ω) I₆` | Electroweak Higgs symmetry breaking and hypercharge `U(1)_Y` mixing |
| `thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation` | Abstract layer-composition invariance for Proposed Extension Candidate `U_*^{3×2}` (Proposal 008), plus triangular color-weak Wilson-trace invariance | Adoption beyond Proposal 008 and large-volume 4D lattice Monte Carlo dynamics |
| `thm_cosu_three_quark_baryon_and_meson_singlet_invariance` | `(M ⊗ M ⊗ M) ε = det(M) ε`, exact `Δ(27)` baryon and meson singlet invariance, non-singlet failure | Dynamical hadron mass ratios and multi-hadron scattering amplitudes |
| `thm_cosu_pauli_villars_uv_doubler_sign_cancellation` | Algebraic sign flip of `K_lich` (`b < 0` vs `b > 0`), mirror-PV pointwise identity, additive PV monotonicity | **OPEN:** sign of one-loop curved-space overlap induced gravity at `m₀ = 1.0` (`K_lich` repulsive, mirror PV fails and breaks locality/RP, flat symmetric PV introduces sub-cutoff bosonic ghosts `M_PV = 2.0 < √(16/3) = 2.3094`) |
