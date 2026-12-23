# Curved-Space Overlap Pauli-Villars Audit and Proposed Extension Candidate $`U_*^{3\times2}`$ ($`\Delta(27) \times 2T`$)

> **Follow-Up Resolution:** Subsequent curved-overlap and $`\Delta_3`$ EPRL analysis in [curved-overlap-gravity-and-delta3-eprl.md](curved-overlap-gravity-and-delta3-eprl.md) (`Vibe.CurvedOverlapGravityAndDelta3EPRL`) resolves the one-loop sign question, proving minimal-Higgs `SM` ($`\xi = 0`$) stays negative across all 52 overlap and 64 DWF points while $`\mathrm{Spin}(10)`$ scalar dominance ($`N_0 = 307`$) or non-minimal Higgs coupling ($`\xi < -2.767`$) restores ghost-free $`G_{\mathrm{ind}} > 0`$.

Two technical questions follow from discrete unitary-walk induced gravity in [walk-induced-gravity-and-horizon-entropy.md](walk-induced-gravity-and-horizon-entropy.md) and the Proposed Extension Candidate $`U_*`$ (Proposal 008) in [canonical-unified-qca.md](canonical-unified-qca.md). First, inserting a bare Lichnerowicz curvature shift $`\delta(S^2) = R / 4`$ directly inside the Neuberger overlap sign-function kernel $`V_{\mathrm{GW}} = -(b I + i S_\mu \gamma_\mu) / \sqrt{b^2 + S^2}`$ flips the fermionic heat-kernel ratio strongly negative ($`r_{\mathrm{lichOv}} = -0.467023`$, $`N_{\mathrm{eff}} = -66.417`$ at $`m_0 = 1.0`$) because the $`b(k) > 0`$ UV doubler region overwhelms the $`b(k) < 0`$ physical IR Weyl cone. Second, the link-bearing step candidate $`U_*`$ had been constructed on $`Q_8`$ and $`2T \subset \mathrm{SU}(2)`$ links without coupling a non-Abelian $`\mathrm{SU}(3)`$ color subgroup simultaneously with $`2T`$ weak isospin.

This note reports the honest diagnostic outcome on both questions through seven fail-closed verification gates in `test/verify/curved-overlap-and-su3-unified-qca.ts` (wall time $`874.0\,\mathrm{ms}`$, RSS `230.6 MB`, eight live-perturbation negative-control mutants killed with zero survivors) and five public formal headline theorems (plus one demoted private helper) in `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean`. Crucially, the Pauli-Villars audit does **NOT** resolve curved-space overlap induced gravity at $`m_0 = 1.0`$, which remains **OPEN**.

## Curved-Space Overlap Pauli-Villars Diagnostic (Sign Remains OPEN)

On the 4D $`D_4`$ lattice with scalar Laplacian $`\Delta_0(k) \in [0, 16 / 3]`$, Dirac vector $`S_\mu(k) = (1 / 3) \sin(k_\mu) \sum_{\nu \neq \mu} \cos(k_\nu)`$, Wilson mass function $`b(k) = \Delta_0(k) / 2 - m_0`$, and radius $`r(k) = \sqrt{b(k)^2 + S^2(k)}`$, the squared overlap operator is

```text
Δ_ov(k) = D_ov† D_ov = 2 m₀² (1 + b(k) / r(k))
```

In the physical IR Weyl cone ($`b(k) < 0`$), $`\Delta_{\mathrm{ov}}(k) = k^2 + O(k^4)`$ reproduces a massless Weyl fermion. At every fermion doubler ($`S(k) = 0`$, $`b(k) > 0`$ for $`0 < m_0 < 2`$), $`\Delta_{\mathrm{ov}}(k) = 4 m_0^2 = M_{\mathrm{PV}}^2`$.

Differentiating $`\ln \Delta_{\mathrm{ov}}`$ directly with respect to $`S^2`$ gives the bare curved-kernel Lichnerowicz integrand

```text
K_lich(b, S²) = ∂ / ∂(S²) ln Δ_ov = −b / (2 (b² + S²) (r + b))
```

Theorem `thm_cosu_pauli_villars_uv_doubler_sign_cancellation` proves the algebraic origin of the sign reversal: for every $`S^2 > 0`$, $`K_{\mathrm{lich}}(b, S^2) > 0`$ on $`b < 0`$ whereas $`K_{\mathrm{lich}}(b, S^2) < 0`$ throughout $`b > 0`$. On 4D $`D_4`$ at $`m_0 = 1.0`$, $`b(k) < 0`$ covers only 1.88% of the Brillouin zone, so the unsubtracted curved kernel is strongly repulsive ($`r_{\mathrm{lichOv}} = -0.467023`$, $`N_{\mathrm{eff}} = -66.417`$).

Gate `COSU-1` evaluates four Pauli-Villars subtraction schemes across $`m_0 \in (0, 2)`$ using $`S_4`$-reduced 4D $`D_4`$ quadrature ($`L = 16, 24, 32, 48`$ with Neville $`1 / L^2`$ extrapolation) and centered finite-difference cross-checks ($`7.25 \times 10^{-11}`$ error). **None of the four schemes resolves one-loop curved-space overlap induced gravity at $`m_0 = 1.0`$:**

1. **Smooth heavy-overlap regulator $`D_{\mathrm{PV}} = D_{\mathrm{ov}}(-m_0)`$** ($`b_{\mathrm{PV}} = \Delta_0 / 2 + m_0 > 0`$ everywhere) shifts `r_lichOv` only to $`r_{\mathrm{sub}}(-m_0) = -0.36671`$ ($`N_{\mathrm{eff}} = -61.60`$) at $`m_0 = 1.0`$ and remains strongly repulsive.
2. **Mirror Pauli-Villars ($`b_{\mathrm{PV}}(k) = |b(k)|`$, $`K_{\mathrm{mirror}} = K_{\mathrm{lich}}(b, S^2) - K_{\mathrm{lich}}(|b|, S^2)`$)** cancels $`b \ge 0`$ algebraically, yet fails the $`11/12`$ threshold at $`m_0 = 1.0`$ ($`r_{\mathrm{mir}} / I_0 = 0.06951`$ against full $`I_0`$, and $`r_{\mathrm{mir}} / I_0^{\mathrm{IR}} = 0.56243 < 11/12`$ even against IR-cone bosons, crossing $`11/12`$ only above $`m_0^* = 1.72116`$). Moreover, introducing $`|b(k)|`$ is non-local in position space and breaks reflection positivity (RP).
3. **Fermion-only additive Pauli-Villars on the flat chordal operator** ($`1 / \Delta_{\mathrm{ov}} - 1 / (\Delta_{\mathrm{ov}} + 4 m_0^2)`$ against $`I_0`$) fails at $`m_0 = 1.0`$ ($`r = 0.60489 < 11/12`$, $`N_{\mathrm{eff}} = -14.965`$), requiring $`m_0 < 0.77370`$ or $`M_{\mathrm{PV}} / m_0 > 4.2354`$.
4. **Symmetric additive Pauli-Villars ($`M_{\mathrm{PV}} = 2 m_0`$)** yields $`r_{\mathrm{symPV}} = 1.11618`$ ($`N_{\mathrm{eff}} = +9.577`$, $`\ell_P / a_{\mathrm{vol1}} = 0.4851`$), **but this does NOT resolve curved-space overlap induced gravity**. It drops the curved Lichnerowicz derivative `K_lich` completely and reverts to the flat chordal tadpole $`1 / \Delta_{\mathrm{ov}}`$, while imposing a regulator mass $`M_{\mathrm{PV}} = 2.0 < \sqrt{16 / 3} = 2.3094`$ strictly below the bosonic lattice UV cutoff $`\max \sqrt{}\Delta_0(k) = \sqrt{16 / 3}`$, introducing sub-cutoff non-unitary bosonic Pauli-Villars ghosts.

Consequently, the sign of one-loop curved-space overlap induced gravity at canonical $`m_0 = 1.0`$ remains **OPEN**.

| Overlap Mass $`m_0`$ | $`vol(b < 0)`$ | `r_lichOv` | $`r_{\mathrm{sub}}(-m_0)`$ | $`r_{\mathrm{mir}} / I_0`$ | $`r_{\mathrm{mir}} / I_0^{\mathrm{IR}}`$ | $`r_{\mathrm{fPV}} / I_0`$ | `r_symPV` (Flat Chordal, Sub-Cutoff Ghost) | `N_eff` (Flat Sym PV) | $`\ell_P / a_{\mathrm{vol1}}`$ (Flat Sym PV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.50 | 0.38% | $`-0.29965`$ | $`-0.15663`$ | 0.02164 | 0.41131 | 2.03153 | 8.28804 | $`+353.826`$ | 0.1187 |
| 0.70 | 0.89% | $`-0.35199`$ | $`-0.22868`$ | 0.03692 | 0.44605 | 1.09245 | 2.89920 | $`+95.162`$ | 0.1845 |
| 0.80 | 1.18% | $`-0.38438`$ | $`-0.26951`$ | 0.04612 | 0.48036 | 0.86567 | 1.98096 | $`+51.086`$ | 0.2339 |
| 0.90 | 1.50% | $`-0.42227`$ | $`-0.31503`$ | 0.05705 | 0.52263 | 0.71229 | 1.44743 | $`+25.477`$ | 0.3121 |
| 1.00 | 1.88% | $`-0.46702`$ | $`-0.36671`$ | 0.06951 | 0.56243 | 0.60489 | 1.11618 | $`+9.577`$ | 0.4851 |
| 1.10 | 2.32% | $`-0.52046`$ | $`-0.42644`$ | 0.08417 | 0.60553 | 0.52791 | 0.90002 | $`-0.799`$ | Negative `G_ind` |
| 1.20 | 3.18% | $`-0.58502`$ | $`-0.49673`$ | 0.10137 | 0.61062 | 0.47205 | 0.75371 | $`-7.822`$ | Negative `G_ind` |
| 1.50 | 5.61% | $`-0.88515`$ | $`-0.81126`$ | 0.17788 | 0.77029 | 0.38283 | 0.53132 | $`-18.496`$ | Negative `G_ind` |
| 1.80 | 10.93% | $`-1.50036`$ | $`-1.43763`$ | 0.33950 | 0.97833 | 0.36750 | 0.46745 | $`-21.562`$ | Negative `G_ind` |
| 1.95 | 15.42% | $`-1.92089`$ | $`-1.86283`$ | 0.52278 | 1.20661 | 0.38456 | 0.47398 | $`-21.249`$ | Negative `G_ind` |

For completeness, Gate `COSU-2` records the flat-chordal regulator-ratio sweep $`M_{\mathrm{PV}} / m_0 \in [1.0, 10.0]`$ at $`m_0 = 1.0`$ (noting that all entries with $`M_{\mathrm{PV}} / m_0 < \sqrt{16 / 3} = 2.3094`$ lie below the bosonic lattice UV cutoff):

| Regulator Ratio $`M_{\mathrm{PV}} / m_0`$ ($`m_0 = 1.0`$) | `r_fermOnly` | `N_eff` (Fermion Only) | `r_symPV` (Flat Chordal) | `N_eff` (Flat Sym PV) | $`\ell_P / a_{\mathrm{vol1}}`$ (Flat Sym PV) |
| --- | --- | --- | --- | --- | --- |
| 1.0 | 0.275074 | $`-30.796`$ | 1.122220 | $`+9.867`$ | 0.7106 |
| 1.5 | 0.456866 | $`-22.070`$ | 1.121141 | $`+9.815`$ | 0.5526 |
| 2.0 | 0.604890 | $`-14.965`$ | 1.116183 | $`+9.577`$ | 0.4851 |
| 3.0 | 0.796905 | $`-5.749`$ | 1.106020 | $`+9.089`$ | 0.4318 |
| 4.0 | 0.900008 | $`-0.800`$ | 1.099155 | $`+8.759`$ | 0.4126 |
| 6.0 | 0.993387 | $`+3.683`$ | 1.092196 | $`+8.425`$ | 0.3992 |
| 10.0 | 1.049837 | $`+6.392`$ | 1.087669 | $`+8.208`$ | 0.3926 |

## Unified $`\Delta(27) \times 2T`$ Color-Weak Gauge Group

To embed non-Abelian $`\mathrm{SU}(3)`$ color dynamics directly alongside the $`2T = \mathrm{SL}(2, 3) \subset \mathrm{SU}(2)`$ weak-isospin sector without leaving the exact cyclotomic arithmetic of $`\mathbb{Z}[\zeta_9]`$, we construct the order-27 Heisenberg-Weyl subgroup $`\Delta(27) = (\mathbb{Z}_3 \times \mathbb{Z}_3) \rtimes \mathbb{Z}_3 \subset \mathrm{SU}(3)`$ using $`\omega = \zeta_9^3 \in \mathbb{Z}[\zeta_9]`$ (`Vibe.Ninth.omega`). Every element has the normal form $`g(a, b, c) = \omega^c C^a S^b`$ for $`a, b, c \in \{0, 1, 2\}`$, with clock generator $`C = \mathrm{diag}(1, \omega, \omega^2)`$, cyclic shift generator $`S`$ ($`S_{0,1} = S_{1,2} = S_{2,0} = 1`$), and multiplication law

```text
(a₁, b₁, c₁) · (a₂, b₂, c₂) = ((a₁ + a₂) mod 3, (b₁ + b₂) mod 3, (c₁ + c₂ + b₁ a₂) mod 3)
```

Theorem `thm_cosu_delta27_nonabelian_presentation_and_su3_embedding` proves directly inside $`\mathbb{Z}[\zeta_9]`$ that $`C^3 = S^3 = I_3`$, $`S C S^{-1} = \omega C`$, $`[C, S] \neq 0`$ (Frobenius norm $`\lVert [C, S] \rVert_F = 3.0`$), center $`Z(\Delta(27)) = \{I_3, \omega I_3, \omega^2 I_3\} \cong \mathbb{Z}_3`$, faithfulness (27 distinct matrices), exact unitarity $`M^{\dagger} M = I_3`$, and exact unit determinant $`\det(M) = 1`$.

Taking the direct product with $`2T = \mathrm{SL}(2, 3)`$ ($`|2T| = 24`$, faithful $`\mathrm{SU}(2)`$ spinor representation with $`rep2(-1) = -I_2`$ and $`\det = 1`$) yields the order-648 non-Abelian color-weak group $`\Delta(27) \times 2T`$ acting faithfully on $`\mathbb{C}^2_{\mathrm{weak}} \otimes \mathbb{C}^3_{\mathrm{color}} \cong \mathbb{C}^6`$ via $`rep2(w) \otimes rep3(c)`$. Theorem `thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign` proves $`|\Delta(27) \times 2T| = 648`$, exact homomorphism and unitarity on $`\mathbb{C}^6`$, the faithful $`2T`$ spinor sign, and the order-6 central element $`(-\omega) I_6`$. Gate `COSU-3` confirms all group, determinant, unitarity, and product-homomorphism identities to $`1.92 \times 10^{-16}`$.

## Proposed Extension Candidate $`U_*^{3\times2}`$ (Proposal 008)

$`U_*^{3\times2}`$ is a **Proposed Extension Candidate (Proposal 008)** rather than adopted bare-$`U`$ base dynamics. On an oriented 24-cell triangular plaquette with vertices $`(v_0, v_1, v_2)`$ and dynamical $`\Delta(27) \times 2T`$ edge links $`(e_0, e_1, e_2)`$ coupled to the matter fiber $`\mathbb{C}^2_{\mathrm{spin}} \otimes \mathbb{C}^2_{\mathrm{weak}} \otimes \mathbb{C}^3_{\mathrm{color}}`$, the candidate step operator is

```text
U_*^{3×2} = U_E^{(3×2)} · U_B^{(3×2)} · S_cov^{(3×2)} · (C_{2T} ⊗ I₂ ⊗ I₃)
```

Theorem `thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation` proves **abstract layer-composition invariance** (taking per-layer unitarity and Gauss commutation as hypotheses, while `test/verify/curved-overlap-and-su3-unified-qca.ts` checks finite-dimensional realizations), together with simultaneous $`\Delta(27)`$ color and $`2T`$ weak Wilson-holonomy covariance and trace invariance on the oriented triangle. Gate `COSU-4` verifies $`U_*^{3\times2}`$ numerically through partial triangle probes and a 1-vertex self-loop adjoint check:

| Sector and Test Scope | Hilbert Dimension | Unitarity Error (4 Probes) | Local Gauss Commutation | Non-Abelian $`\lVert [U_E, U_B] \rVert_F`$ | Broken-Link Control |
| --- | --- | --- | --- | --- | --- |
| Partial triangle probes, $`\Delta(27)`$ (3 links, $`v_0`$ all-27 + $`v_1, v_2`$ 7-elem) | 354,294 | $`2.22 \times 10^{-16}`$ | $`1.38 \times 10^{-16}`$ | 0.3098 | 1.5000 |
| Partial triangle probes, $`2T`$ (3 links, $`v_0`$ all-24 + $`v_1, v_2`$ 7-elem) | 165,888 | $`2.22 \times 10^{-16}`$ | $`1.46 \times 10^{-16}`$ | 0.3918 | 1.7321 |
| 1-vertex self-loop adjoint check, $`\Delta(27) \times 2T`$ ($`\beta_{32} = 0.37`$, all 648 elements) | 7,776 | $`2.40 \times 10^{-14}`$ | $`2.09 \times 10^{-16}`$ | Nonzero in both sectors | Single-vertex adjoint (multi-vertex link break tested in `COSU-4` & `M6`) |

## Three-Quark Baryon and Quark-Antiquark Meson Color-Singlet Invariance

Because every $`M \in \Delta(27)`$ satisfies $`\det(M) = 1`$ and $`M M^{\dagger} = I_3`$, two physical hadronic color singlets survive exact $`\Delta(27)`$ local gauge transformations with zero color leakage.

```text
|B⟩ = (1 / √6) ∑_{a,b,c} ε_{abc} |a, b, c⟩      (M ⊗ M ⊗ M)|B⟩ = det(M) |B⟩ = |B⟩
|M⟩ = (1 / √3) ∑_a |a⟩_q ⊗ |a⟩_{q̄}             (M ⊗ M^*)|M⟩ = (M M†) |M⟩ = |M⟩
```

Theorem `thm_cosu_three_quark_baryon_and_meson_singlet_invariance` proves the general 3-quark Levi-Civita determinant identity $`(M \otimes M \otimes M) \varepsilon = \det(M) \varepsilon`$, exact baryon and meson singlet invariance across all 27 elements of $`\Delta(27)`$, and explicit failure of the non-singlet state $`|0, 0, 0\rangle`$ under the shift generator $`S`$. Gate `COSU-5` verifies:

1. Local 3-quark baryon singlet $`|B\rangle`$ obeys all 27 $`\Delta(27)`$ Gauss laws to $`2.94 \times 10^{-16}`$, and the spatially separated 3-vertex link-dressed baryon $`\sum_{a,b,c} \varepsilon_{abc} |a\rangle_{v_0} (rep3(u_0) |b\rangle)_{v_1} (rep3(u_2^{-1}) |c\rangle)_{v_2}`$ obeys simultaneous $`(g_0, g_1, g_2)`$ triangular Gauss laws to $`2.13 \times 10^{-16}`$.
2. Local $`q \bar{q}`$ meson singlet $`|M\rangle`$ obeys all 27 $`\Delta(27)`$ Gauss laws to $`1.92 \times 10^{-16}`$, and a 2-step **static-quark $`U_E \cdot U_B`$** evolution (without dynamical quark hopping `S_cov`) on a 2-link meson loop ($`\dim = 6{,}561`$) preserves exact local Gauss invariance at both endpoints to $`2.09 \times 10^{-16}`$.
3. Color-charged non-singlet controls strictly violate Gauss invariance, with error 1.4142 (`√2`) for $`|0, 0, 0\rangle`$ and 1.7321 (`√3`) for $`|0\rangle_q \otimes |1\rangle_{\bar{q}}`$.

## Formal Verification Summary and Open Boundaries

Five public headline theorems in `code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean` (plus one demoted `private theorem` helper `thm_cosu_curved_overlap_neff_positivity_and_planck_ratio_criterion`) carry explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes. Gate `COSU-7` executes eight live-perturbation negative-control mutants (flipping $`b`$ sign in `K_lich`, flipping additive PV sign, corrupting $`\Delta(27)`$ $`\omega \to \omega^2`$, perturbing $`\Delta(27)`$ unitarity/det, replacing $`2T`$ $`rep2(-1) \to +I_2`$, stripping links on the live 3-vertex $`2T`$ triangle, flipping $`\varepsilon_{021}`$ sign, and adding an octet admixture to the meson singlet) and confirms 8/8 killed with 0 survivors.

| Theorem (`Vibe.CurvedOverlapAndSU3UnifiedQCA`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_cosu_delta27_nonabelian_presentation_and_su3_embedding` | Exact $`\Delta(27) \subset \mathrm{SU}(3)`$ over $`\mathbb{Z}[\zeta_9]`$: order 27, $`C^3 = S^3 = I`$, $`S C S^{-1} = \omega C`$, $`[C, S] \neq 0`$, $`Z = \mathbb{Z}_3`$, $`\det = 1`$ | Continuum $`\mathrm{SU}(3)`$ $`\beta \to \infty`$ asymptotic-freedom scaling |
| `thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign` | Order-648 $`\Delta(27) \times 2T`$ faithful $`6 \times 6`$ unitary rep, $`rep2(-1) = -I_2`$, order-6 central $`(-\omega) I_6`$ | Electroweak Higgs symmetry breaking and hypercharge $`U(1)_Y`$ mixing |
| `thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation` | Abstract layer-composition invariance for Proposed Extension Candidate $`U_*^{3\times2}`$ (Proposal 008), plus triangular color-weak Wilson-trace invariance | Adoption beyond Proposal 008 and large-volume 4D lattice Monte Carlo dynamics |
| `thm_cosu_three_quark_baryon_and_meson_singlet_invariance` | $`(M \otimes M \otimes M) \varepsilon = \det(M) \varepsilon`$, exact $`\Delta(27)`$ baryon and meson singlet invariance, non-singlet failure | Dynamical hadron mass ratios and multi-hadron scattering amplitudes |
| `thm_cosu_pauli_villars_uv_doubler_sign_cancellation` | Algebraic sign flip of `K_lich` ($`b < 0`$ vs $`b > 0`$), mirror-PV pointwise identity, additive PV monotonicity | **OPEN:** sign of one-loop curved-space overlap induced gravity at $`m_0 = 1.0`$ (`K_lich` repulsive, mirror PV fails and breaks locality/RP, flat symmetric PV introduces sub-cutoff bosonic ghosts $`M_{\mathrm{PV}} = 2.0 < \sqrt{16/3} = 2.3094`$) |
