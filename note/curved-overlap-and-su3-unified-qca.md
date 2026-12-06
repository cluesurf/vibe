# Covariant Curved-Space Overlap Pauli-Villars Subtraction and Unified `Δ(27) × 2T` Canonical QCA

Two technical boundaries remained open after establishing discrete unitary-walk induced gravity in [walk-induced-gravity-and-horizon-entropy.md](walk-induced-gravity-and-horizon-entropy.md) and the `2T = SL(2, 3)` link-bearing unified QCA in [canonical-unified-qca.md](canonical-unified-qca.md). First, inserting a bare Lichnerowicz curvature shift `δ(S²) = R / 4` directly inside the Neuberger overlap sign-function kernel `V_GW = −(b I + i S_μ γ_μ) / √(b² + S²)` flipped the fermionic heat-kernel ratio negative (`r_lichOv = −0.467023`, `N_eff = −66.417` at `m₀ = 1.0`) because the `b(k) > 0` UV doubler region overwhelmed the `b(k) < 0` physical IR Weyl cone. Second, the canonical link-bearing step operator `U_*` had been constructed and tested on `Q₈` and `2T ⊂ SU(2)` links without coupling a non-Abelian `SU(3)` color subgroup simultaneously with `2T` weak isospin on 24-cell triangular plaquettes.

This note resolves both questions through exact derivations, seven fail-closed deterministic verification gates in `test/verify/curved-overlap-and-su3-unified-qca.ts` (wall time `< 1 s`, RSS `< 190 MB`, eight per-equation negative-control mutants killed with zero survivors), and six formal theorems in `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean` (zero placeholders, zero custom axioms, zero classical escapes).

## Covariant Curved-Space Overlap Pauli-Villars Subtraction

On the 4D `D₄` lattice with scalar Laplacian `Δ₀(k) ∈ [0, 16 / 3]`, Dirac vector `S_μ(k) = (1 / 3) sin(k_μ) ∑_{ν ≠ μ} cos(k_ν)`, Wilson mass function `b(k) = Δ₀(k) / 2 − m₀`, and radius `r(k) = √(b(k)² + S²(k))`, the squared overlap operator is

```text
Δ_ov(k) = D_ov† D_ov = 2 m₀² (1 + b(k) / r(k))
```

In the physical IR Weyl cone (`b(k) < 0`), `Δ_ov(k) = k² + O(k⁴)` reproduces a massless Weyl fermion. At every fermion doubler (`S(k) = 0`, `b(k) > 0` for `0 < m₀ < 2`), `Δ_ov(k) = 4 m₀² = M_PV²` sits at the heavy doubler mass `M_PV = 2 m₀`.

Differentiating `ln Δ_ov` directly with respect to `S²` gives the bare curved-kernel Lichnerowicz integrand

```text
K_lich(b, S²) = ∂ / ∂(S²) ln Δ_ov = −b / (2 (b² + S²) (r + b))
```

Theorem `thm_cosu_pauli_villars_uv_doubler_sign_cancellation` proves the exact origin of the sign reversal. For every `S² > 0`, `K_lich(b, S²) > 0` inside the physical IR cone `b < 0`, whereas `K_lich(b, S²) < 0` throughout the entire UV doubler region `b > 0`. On 4D `D₄` at `m₀ = 1.0`, the `b(k) < 0` cone covers only `1.88%` of the Brillouin zone, so the negative `b(k) > 0` doubler tail dominates the unsubtracted integral (`r_lichOv = −0.467023`, `N_eff = −66.417`).

To test whether covariant Pauli-Villars subtraction at the doubler mass `M_PV = 2 m₀` restores attractive one-loop induced gravity `G_ind > 0` (`r > 11 / 12` for `SM + 3 ν_R`), Gate `COSU-1` evaluates four distinct covariant subtraction schemes across `m₀ ∈ (0, 2)` using `S₄`-reduced 4D `D₄` quadrature (`L = 16, 24, 32, 48` with Neville `1 / L²` extrapolation) and centered finite-difference cross-checks (`7.25 × 10⁻¹¹` error).

1. Smooth heavy-overlap regulator `D_PV = D_ov(−m₀)` (`b_PV = Δ₀ / 2 + m₀ > 0` everywhere, mass `M_PV = 2 m₀` at `k = 0`) shifts `r_lichOv` upward by `+0.1003` at `m₀ = 1.0` to `r_sub(−m₀) = −0.36671` (`N_eff = −61.60`). It remains negative because `b_PV > b > 0` in the UV region produces a smaller-magnitude negative derivative than `b`, leaving a residual negative UV tail.
2. Exact UV-doubler-matched mirror Pauli-Villars (`b_PV(k) = |b(k)|`, `K_mirror = K_lich(b, S²) − K_lich(|b|, S²)`) cancels the entire `b ≥ 0` UV region point-by-point to exact zero and collapses on `b < 0` to `|b| / (r S²) > 0`, proved in `thm_cosu_pauli_villars_uv_doubler_sign_cancellation`. This restores a strictly positive fermionic integral at every `m₀ ∈ (0, 2)` (`r_mir / I₀ = +0.06951` at `m₀ = 1.0`). Because the `b < 0` cone occupies only `1.88%` of the 4D Brillouin zone at `m₀ = 1.0`, mirror-PV Lichnerowicz stays below `11 / 12` against the full bosonic tadpole `I₀` across `m₀ ≤ 1.95` and crosses `11 / 12` against the IR-cone-matched bosonic tadpole `I₀^{IR}` only above `m₀^* = 1.72116`.
3. Fermion-only covariant additive Pauli-Villars on the chordal overlap operator (`1 / Δ_ov − 1 / (Δ_ov + 4 m₀²)` against unregulated bosons `I₀`) reduces `r` from `1.084753` to `0.60489` at `m₀ = 1.0` (`N_eff = −14.965`, repulsive). Gate `COSU-2` finds that fermion-only additive PV requires either lowering the overlap mass below `m₀^* = 0.77370` at `M_PV = 2 m₀` or raising the regulator mass ratio above `M_PV / m₀ = 4.2354` at `m₀ = 1.0`.
4. Symmetric covariant additive Pauli-Villars applied at the same regulator mass `M_PV = 2 m₀` to both fermions (`1 / Δ_ov − 1 / (Δ_ov + 4 m₀²)`) and bosons (`1 / Δ₀ − 1 / (Δ₀ + 4 m₀²)`) restores and strengthens attractive induced gravity at canonical `m₀ = 1.0`, giving `r_symPV = 1.11618 > 11 / 12`, `N_eff = +9.577`, and induced Planck ratio `ℓ_P / a_vol1 = 0.4851` (threshold `m₀^* = 1.09070`). Because `Δ_ov(k) ≤ 4 m₀²` while `Δ₀(k) ≤ 16 / 3`, symmetric regulation trims bosonic UV modes above `4 m₀²` slightly harder than overlap fermion modes, keeping `r_symPV > 11 / 12` for every `M_PV / m₀ ≥ 1.0` at `m₀ = 1.0` and converging smoothly to the unregulated chordal value `1.084753` as `M_PV / m₀ → ∞`.

| Overlap Mass `m₀` | `vol(b < 0)` | `r_lichOv` | `r_sub(−m₀)` | `r_mir / I₀` | `r_mir / I₀^{IR}` | `r_fPV / I₀` | `r_symPV` | `N_eff` (Sym PV) | `ℓ_P / a_vol1` (Sym PV) |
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

Across the regulator-ratio sweep `M_PV / m₀ ∈ [1.0, 10.0]` at canonical `m₀ = 1.0`, symmetric Pauli-Villars stays strictly attractive across every value tested, with `ℓ_P / a_vol1` tightening monotonically toward the unregulated chordal value `0.3891` as `I_b^{PV}` grows toward `I₀`.

| Regulator Ratio `M_PV / m₀` (`m₀ = 1.0`) | `r_fermOnly` | `N_eff` (Fermion Only) | `r_symPV` | `N_eff` (Sym PV) | `ℓ_P / a_vol1` (Sym PV) |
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

## Unified Canonical Link-Bearing QCA `U_*^{3×2}` on 24-Cell Triangular Plaquettes

On an oriented 24-cell triangular plaquette with vertices `(v₀, v₁, v₂)` and dynamical `Δ(27) × 2T` edge links `(e₀, e₁, e₂)` coupled to the matter fiber `ℂ²_spin ⊗ ℂ²_weak ⊗ ℂ³_color`, the unified canonical step operator is

```text
U_*^{3×2} = U_E^{(3×2)} · U_B^{(3×2)} · S_cov^{(3×2)} · (C_{2T} ⊗ I₂ ⊗ I₃)
```

The spinor coin `C_{2T}` acts on `ℂ²_spin` independently of color and weak indices. The covariant shift `S_cov^{(3×2)}` hops forward (`s = 0`) or backward (`s = 1`) around the triangle while transporting matter by `rep2(w_e^{±1}) ⊗ rep3(c_e^{±1})`. The magnetic plaquette layer `U_B^{(3×2)}` applies a gauge-invariant phase built from `Re Tr W_Δ^{(3)}` and `Re Tr W_Δ^{(2)}` (including a non-factorized cross-coupling `β_{32} Re Tr W_Δ^{(3)} Re Tr W_Δ^{(2)}`). The electric kinetic layer `U_E^{(3×2)}` applies the bi-invariant Peter-Weyl unitary `exp(−i α_3 P_triv^{(3)}) ⊗ exp(−i α_2 P_triv^{(2)})` on every dynamical link.

Theorem `thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation` proves exact unitarity and all-time local Gauss commutation `((U_*^{3×2})^t) G = G ((U_*^{3×2})^t)`, together with simultaneous `Δ(27)` color and `2T` weak Wilson-holonomy covariance and trace invariance on the oriented triangle. Gate `COSU-4` verifies `U_*^{3×2}` numerically across three full-Hilbert-space implementations.

| Sector and Geometry | Hilbert Dimension | Unitarity Error | Local Gauss Commutation | Non-Abelian `‖[U_E, U_B]‖_F` | Broken-Link Control |
| --- | --- | --- | --- | --- | --- |
| 24-cell triangle, `Δ(27)` color (`3` links) | `354,294` | `2.22 × 10⁻¹⁶` | `1.38 × 10⁻¹⁶` | `0.3098` | `1.5000` |
| 24-cell triangle, `2T` weak (`3` links) | `165,888` | `2.22 × 10⁻¹⁶` | `1.46 × 10⁻¹⁶` | `0.3918` | `1.7321` |
| Cross-coupled `Δ(27) × 2T` (`β_{32} = 0.37`, all `648` elements) | `7,776` | `2.40 × 10⁻¹⁴` | `2.09 × 10⁻¹⁶` | Nonzero in both sectors | Fails without links |

## Three-Quark Baryon and Quark-Antiquark Meson Color-Singlet Survival

Because every `M ∈ Δ(27)` satisfies `det(M) = 1` and `M M† = I₃`, two physical hadronic color singlets survive exact `Δ(27)` local gauge transformations with zero color leakage.

```text
|B⟩ = (1 / √6) ∑_{a,b,c} ε_{abc} |a, b, c⟩      (M ⊗ M ⊗ M)|B⟩ = det(M) |B⟩ = |B⟩
|M⟩ = (1 / √3) ∑_a |a⟩_q ⊗ |a⟩_{q̄}             (M ⊗ M^*)|M⟩ = (M M†) |M⟩ = |M⟩
```

Theorem `thm_cosu_three_quark_baryon_and_meson_singlet_invariance` proves the general 3-quark Levi-Civita determinant identity `(M ⊗ M ⊗ M) ε = det(M) ε`, exact baryon and meson singlet invariance across all `27` elements of `Δ(27)`, and explicit failure of the non-singlet state `|0, 0, 0⟩` under the shift generator `S`. Gate `COSU-5` verifies both on-site and link-dressed spatially separated states on the 24-cell triangular plaquette.

1. Local 3-quark baryon singlet `|B⟩` obeys all `27` `Δ(27)` Gauss laws to `2.94 × 10⁻¹⁶`, and the spatially separated 3-vertex link-dressed baryon `∑_{a,b,c} ε_{abc} |a⟩_{v₀} (rep3(u₀) |b⟩)_{v₁} (rep3(u₂⁻¹) |c⟩)_{v₂}` obeys simultaneous `(g₀, g₁, g₂)` triangular Gauss laws to `2.13 × 10⁻¹⁶`.
2. Local `q q̄` meson singlet `|M⟩` obeys all `27` `Δ(27)` Gauss laws to `1.92 × 10⁻¹⁶`, and the 2-step dynamically evolved 2-link link-dressed meson (`dim = 6,561`) preserves exact local Gauss invariance at both endpoints to `2.09 × 10⁻¹⁶`.
3. Color-charged non-singlet controls strictly violate Gauss invariance, with error `1.4142` (`√2`) for the symmetric 3-quark state `|0, 0, 0⟩` and `1.7321` (`√3`) for the color-octet state `|0⟩_q ⊗ |1⟩_{q̄}`.

## Formal Verification Summary and Open Boundaries

All six theorems in `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean` carry explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes.

| Theorem (`Vibe.CurvedOverlapAndSU3UnifiedQCA`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_cosu_delta27_nonabelian_presentation_and_su3_embedding` | Exact `Δ(27) ⊂ SU(3)` over `ℤ[ζ₉]`: order `27`, `C³ = S³ = I`, `S C S⁻¹ = ω C`, `[C, S] ≠ 0`, `Z = ℤ₃`, `det = 1` | Continuum `SU(3)` `β → ∞` asymptotic-freedom scaling |
| `thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign` | Order-648 `Δ(27) × 2T` faithful `6 × 6` unitary rep, `rep2(−1) = −I₂`, order-6 central `(−ω) I₆` | Electroweak Higgs symmetry breaking and hypercharge `U(1)_Y` mixing |
| `thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation` | Exact `U_*^{3×2}` unitarity, all-time Gauss commutation, simultaneous color-weak triangular Wilson-trace invariance | Large-volume 4D lattice Monte Carlo string tension and glueball spectrum |
| `thm_cosu_three_quark_baryon_and_meson_singlet_invariance` | `(M ⊗ M ⊗ M) ε = det(M) ε`, exact `Δ(27)` baryon and meson singlet invariance, non-singlet failure | Dynamical hadron mass ratios and multi-hadron scattering amplitudes |
| `thm_cosu_pauli_villars_uv_doubler_sign_cancellation` | `K_lich` sign flip (`b < 0` vs `b > 0`), exact mirror-PV UV cancellation to `|b| / (r S²)`, additive PV monotonicity | Non-perturbative curved-space overlap graviton vacuum polarization beyond one loop |
| `thm_cosu_curved_overlap_neff_positivity_and_planck_ratio_criterion` | Exact `11 / 12` and `44 / 45` PV thresholds, fermion-only suppression obstruction, symmetric-PV `ℓ_P / a` monotonicity | Dynamical determination of `m₀` and `M_PV / m₀` from microscopic bare dynamics |
