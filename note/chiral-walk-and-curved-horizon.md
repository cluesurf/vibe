# Chiral `D₄` Unitary Walk Unification and Curved `{3,4,3,4}` Horizon Entanglement

Two concrete bottlenecks govern discrete unification on the `{3,4,3,4}` hyperbolic honeycomb and its local 4D `D₄` lattice. First, bare ternary dynamics on `3^k`-dimensional Fock spaces cannot host a faithful double-cover spinor action (`ρ(−1) = −I`), while standard Wilson-Dirac fermions at `r_W = 1` push the Sakharov one-loop induced Newton constant `G_ind` slightly negative (`I_W / I₀ = 0.916175 < 11/12`). Second, earlier dynamical entanglement checks evaluated flat 1D rings and flat `D₄` slices, leaving the effect of non-amenable `{3,4,3,4}` hyperbolic branching (`|∂B_{r+1}| ≥ 18 |∂B_r|`) on per-link horizon entropy `s_link` and the resulting Planck ratio `ℓ_P / a` unmeasured.

This note resolves both questions quantitatively with zero free parameters and records every surviving negative result and open wall. All numerical checks are reproduced deterministically by `test/verify/chiral-walk-and-curved-horizon.ts` (seven fail-closed gates, wall time `< 0.5 s`, RSS `< 210 MB`, six negative-control mutants killed with zero survivors). All exact algebraic and geometric theorems are formalized in `code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean` (five public headline theorems plus one demoted `private theorem` Sakharov helper, zero placeholders, zero custom axioms).

## Odd-Dimension `3^k` Spinor Obstruction and `2T = SL(2, 3)` Resolution

In the binary tetrahedral double cover `2T = SL(2, 3)` of the tetrahedral rotation group `A₄`, the central `2π` rotation element `−1` equals the quaternion commutator `[i, j] = i j i⁻¹ j⁻¹`. For any finite-dimensional complex representation `ρ : 2T → GL(n, ℂ)`, taking determinants forces `det(ρ(−1)) = det([ρ(i), ρ(j)]) = 1`. By contrast, the minus-identity matrix `−I_n` has determinant `(−1)^n`. Because every pure ternary Fock dimension `n = 3^k` is odd (`3^k ≡ 1 mod 2`), `det(−I_{3^k}) = −1 ≠ 1`. No pure ternary Fock space of dimension `3^k` can carry a faithful spinor representation with `ρ(−1) = −I`.

Theorem `thm_cw_2t_spinor_sign_and_odd_3k_obstruction` certifies this obstruction for every `k ≥ 0` and verifies minimal resolution in the faithful two-dimensional `SU(2)` spinor representation `rep2 : 2T → SU(2)`. Every spinorial irreducible representation of `2T` (`2`, `2'`, `2''`) has even dimension `2` with `χ(−1) = −2`, and `rep2(−1) = −I_2` satisfies `det(−I_2) = (−1)² = 1`. Adjoining a minimal two-component `2T` spinor fiber (`ℂ²` for a single Weyl chirality, or `ℂ⁴ = 2_L ⊕ 2_R` for a Dirac pair) resolves the parity obstruction with minimal dimension.

## Split-Step Chiral Unitary Walks on 4D `D₄`

The 24 `D₄` roots `r_a = (±1, ±1, 0, 0)` have uniform norm `‖r_a‖ = √2`, so `u_a = r_a / √2` embeds into `SU(2)` as unit quaternions `q_a = u_{a,0} I₂ + i (u_{a,1} σ₃ + u_{a,2} σ₂ + u_{a,3} σ₁)`. Across all 24 roots, `∑_a q_a = 0` and `∑_a r_{a,μ} sin(k · r_a) = 12 S_μ(k)` where `S_μ(k) = (1/3) sin(k_μ) ∑_{ν ≠ μ} cos(k_ν)`. Because the fourth-rank `D₄` root moment tensor is strictly `SO(4)` isotropic (`thm_cw_d4_chiral_isotropy_and_gw_unitary_circle` proves `∑_r r_μ (r · k)³ = 12 k_μ ∑_ν k_ν²`), the cubic Taylor expansion of `S_μ(k)` equals `k_μ (1 − |k|² / 6) + O(k⁵)` with zero `O(a²)` cubic anisotropy.

Two exact unitary chiral constructions on 4D `D₄` separate strict one-hop locality from fermion doubling cleanly.

| 4D `D₄` Unitary Chiral Walk | Hilbert Space | Unitarity Error `‖U† U − I‖_F` | Chiral Relation | Massless Cones on `D₄` BZ | Range |
| --- | --- | --- | --- | --- | --- |
| 24-port `2T`-spinor walk `U_{24,2T} = S_{D₄} C_{2T}` | `ℂ²⁴ ⊗ ℂ²` (`48 × 48`) | `2.58 × 10⁻¹⁵` | Unbroken naive chirality | `72` (`1 + 4 + 3 + 8 + 32 + 24`) | Strictly 1-hop local |
| Ginsparg-Wilson unitary `V_GW(k; m₀)` | `ℂ⁴ = 2_L ⊕ 2_R` (`4 × 4`) | `2.22 × 10⁻¹⁶` | `γ₅ V_GW γ₅ = V_GW†` (`6.28 × 10⁻¹⁶`) | `1` (doubler-free for `0 < m₀ < 2`) | Exponentially localized |

Three exact properties emerge from Gate `CW-1` and Theorem `thm_cw_d4_chiral_isotropy_and_gw_unitary_circle`.

1. On `ℂ²⁴ ⊗ ℂ²`, the orthonormal even scalar-spinor subspace `V_+` and odd `2T` quaternion-spinor subspace `V_-` (`V_+† V_- = 0` from `∑_a q_a = 0`) project the 1-hop shift `S_{D₄}(k)` identically onto the `4 × 4` block matrix with diagonal `(1 − Δ₀(k)/4) I₂` and off-diagonal chiral block `(i / (2√2)) (S₀ I₂ + i ∑_j S_j σ_j)`. Because `U_{24,2T}` is strictly finite-range with unbroken naive chirality, it obeys the Nielsen-Ninomiya doubling theorem and exhibits `72` isolated zeros of `S_μ(k)` across six symmetry orbits (`1` at the origin, `4` at `(π,0,0,0)`, `3` at `(π,π,0,0)`, `8` at `(±π/2)⁴`, `32` at `(±2π/3,±2π/3,±2π/3,0)`, and `24` at `(0,π,±π/2,±π/2)`).
2. Replacing the strictly 1-hop coin with the exact Ginsparg-Wilson unitary `V_GW(k; m₀) = −[(Δ₀(k)/2 − m₀) I₄ + i ∑_μ S_μ(k) γ_μ] / √((Δ₀(k)/2 − m₀)² + |S(k)|²)` defines `D_ov = m₀ (I₄ − V_GW)` satisfying `γ₅ D_ov + D_ov γ₅ = m₀⁻¹ D_ov γ₅ D_ov` and placing every eigenvalue strictly on the circle `(1 − a / m₀)² + (b / m₀)² = 1`. Inside `0 < m₀ < 2`, all `71` doubler points carry `Δ₀(k)/2 ≥ 2 > m₀` and gap to `V_GW = −I₄` (`D_ov = 2 m₀ I₄`), leaving one exact massless chiral Dirac cone at `k = 0`.
3. Along `(1,0,0,0)` versus the dual-24-cell diagonal `(1/2,1/2,1/2,1/2)`, `V_GW` obeys exact `W(F₄)` self-duality (`|E(1000) − E(1/2,1/2,1/2,1/2)| = 2.8 × 10⁻¹⁷`). Comparing distinct `W(F₄)` orbits `(1,0,0,0)` and `(1/√2,1/√2,0,0)` at `|k| = 0.2` gives fractional dispersion anisotropy `6.556 × 10⁻⁶` scaling as `O(a^{3.93})` (`O(a⁴)`) on `D₄`, compared with `3.290 × 10⁻³` scaling as `O(a^{1.94})` (`O(a²)`) on hypercubic `ℤ⁴` (a `502×` suppression at `|k| = 0.2`).

## Sakharov One-Loop Induced Gravity for Chiral Unitary Walks

For `SM + 3 ν_R` (`4` Higgs scalars at `ξ = 0`, `48` Weyl fermions, `12` gauge vectors), positive one-loop induced gravity (`G_ind > 0` at bare Regge coupling `κ_R = 0`) holds if and only if the fermion-to-boson heat-kernel ratio satisfies `r = I_{chiral} / I₀ > 11/12 = 0.916667` (`thm_cw_chiral_walk_sakharov_positivity_criterion`).

A unitary chiral walk `V_GW(k) = exp(−i H_GW(k))` admits two natural squared kinetic operators with identical continuum limit `|k|²`: the chordal Ginsparg-Wilson operator `Δ_chord(k) = D_ov† D_ov = 2 m₀² (1 − cos E_GW(k))` and the direct quasienergy-squared operator `Δ_{E²}(k) = m₀² E_GW(k)²`. Because `0 < 2 (1 − cos E) < E²` for every `0 < E ≤ π` (`thm_cw_chiral_walk_sakharov_positivity_criterion`), the pointwise integrand satisfies `1 / E² < 1 / (2 (1 − cos E))` across the entire Brillouin zone, forcing `I_{E²} / I₀ < I_chord / I₀` strictly at every `m₀`.

| Overlap Mass `m₀` | Chordal `I_chord / I₀` | Chordal `SM + 3 ν_R` `N_eff` | Chordal `ℓ_P / a_vol1` | Quasienergy `I_{E²} / I₀` | Quasienergy `SM + 3 ν_R` `N_eff` | Quasienergy `ℓ_P / a_vol1` |
| --- | --- | --- | --- | --- | --- | --- |
| `0.5` | `3.895983` | `+143.007` | `0.0924` | `2.015633` | `+52.750` | `0.1522` |
| `0.7` | `2.052684` | `+54.529` | `0.1497` | `1.107516` | `+9.161` | `0.3651` |
| `0.8` | `1.605061` | `+33.043` | `0.1922` | `0.887501` | `−1.400` | Negative `G_ind` |
| `0.9` | `1.300330` | `+18.416` | `0.2575` | `0.738568` | `−8.549` | Negative `G_ind` |
| `1.0` | `1.084753` | `+8.068` | `0.3891` | `0.634293` | `−13.554` | Negative `G_ind` |
| `1.1` | `0.927866` | `+0.538` | `1.5072` | `0.559689` | `−17.135` | Negative `G_ind` |
| `1.2` | `0.811389` | `−5.053` | Negative `G_ind` | `0.505783` | `−19.722` | Negative `G_ind` |
| `1.5` | `0.608541` | `−14.790` | Negative `G_ind` | `0.421706` | `−23.758` | Negative `G_ind` |

Exact bisection pins the `11/12` sign threshold at `m₀^* = 1.108442` for the chordal operator (`m₀ = 1.0` gives `r = 1.084753`, `ℓ_P / a_vol1 = 0.3891`) and compresses it sharply down to `m₀^* = 0.784176` for the quasienergy-squared operator (`m₀ = 1.0` flips negative at `r = 0.634293`, while `m₀ = 0.7` recovers positive `G_ind` at `r = 1.107516`, `ℓ_P / a_vol1 = 0.3651`). The same chordal-versus-quasienergy split holds for the 24-port isotropic walk (`r_chord = 1.000000` positive versus `r_{E²} = 0.828226 < 11/12` negative).

## Coupled Dynamical Gauge Links on the Same Unitary Chiral Step

Gate `CW-3` couples dynamical gauge link registers directly into the same unitary chiral split-step update as

```text
U_tot = U_E · U_B · S_gauge · (C_{2T} ⊗ I_color)
```

Here `C_{2T}` is the `2T` spinor coin acting on the chiral direction index, `S_gauge` parallel-transports the matter color doublet by the link register `ρ(U_e)`, `U_B = exp(−i β Re Tr(W_p))` is the dynamical Wilson plaquette magnetic phase, and `U_E = exp(−i α ∑_e P_{0,e})` is a bi-invariant electric shift operator on each link Hilbert space. Under every local vertex gauge transformation `G_v(g)` sending `ψ_v ↦ ρ(g) ψ_v` and `U_{u→v} ↦ g_v U_{u→v} g_u⁻¹`, `thm_cw_covariant_link_gauss_commutation` proves algebraically that `S_gauge`, any color-blind spinor coin, and triangular `2T` Wilson plaquettes commute identically with `G_v(g)` for all time steps `t`.

| Gauge Group on Same Chiral Step | Hilbert Dimension | Unitarity Error `‖U† U − I‖_F` | Electric-Magnetic `‖[U_E, U_B]‖_F` | Max Gauss Error `‖[U_tot, G_v]‖_F` | Matter-Gauge `S_MG (t = 2)` |
| --- | --- | --- | --- | --- | --- |
| Non-Abelian `Q₈ < SU(2)` (2-link plaquette) | `512` | `1.93 × 10⁻¹⁴` | `5.704` | `0.00` | `0.260441` nats |
| Non-Abelian `2T = SL(2, 3) < SU(2)` | `192` | `< 10⁻¹³` | Bi-invariant link | `1.29 × 10⁻¹⁵` | Coupled dynamical link |
| Abelian `U(1)` (`ℤ₆` clock-shift truncation) | `144` | `< 10⁻¹³` | Non-commuting | `6.73 × 10⁻¹⁵` | Coupled dynamical link |
| Broken-link negative control (`Q₈`, `U_e ↦ I`) | `512` | `1.93 × 10⁻¹⁴` | `5.704` | `45.255` (fails Gauss law) | Control |

On the full `512`-dimensional `Q₈` coupled system, `‖[U_E, U_B]‖_F = 5.704` confirms genuine non-commuting electric and magnetic gauge dynamics (not a static background), an initially product matter-gauge state develops `0.260441` nats of matter-gauge entanglement after two beats, and `‖[U_tot, G_v(g)]‖_F = 0` to machine precision across every vertex and group element while disabling link transport breaks Gauss commutation immediately (`45.255`). This proves exact non-Abelian local gauge invariance on a single unitary chiral step, while leaving the Tier-C gap to continuous `SU(3) × SU(2) × U(1)` Yang-Mills dynamics, continuum `β → ∞` scaling, and lattice chiral gauge anomaly cancellation explicitly open.

## Curved `{3,4,3,4}` Coxeter Ball Geometry and the Site-versus-Port Bottleneck

Building the exact radius-2 Coxeter ball `B_2` directly from the live `O⁺(4,1; ℤ[√2])` adjacency rule (`withGeometry('3434')`) and the flat `D₄` control (`withGeometry('3433')`) reveals a sharp structural bottleneck on curved hyperbolic cuts.

| Metric on Radius-2 Ball `B_2` | Curved `{3,4,3,4}` | Flat `D₄` | Geometric Origin |
| --- | --- | --- | --- |
| Shell sizes `[|∂B_0|, |∂B_1|, |∂B_2|]` | `[1, 24, 456]` (`|B_2| = 481`) | `[1, 24, 144]` (`|B_2| = 169`) | Non-amenable branching `|∂B_{r+1}| ≥ 18 |∂B_r|` |
| Intra-`∂B_1` edges (`C_3` triangles) | `0` (strictly bipartite) | `96` (`192` ordered `C_3`) | `det(W) = (−1)^{|W|}` forbids all odd cycles on `{3,4,3,4}` |
| Cut links `|E(B_1, ∂B_2)|` | `552` (`24 × 23`, `96` `C_4` double parents) | `360` | Every `∂B_1` dock sends `23` edges outward on `{3,4,3,4}` |
| Volume-to-cut ratio `|B_1| / |E_1|` | `25 / 552 = 4.53%` (`≤ 1/17` for all `r`) | `25 / 360 = 6.94%` (`O(r) → ∞`) | Hyperbolic boundary dominance `17 |B_r| < 18 |∂B_r|` |
| `24`-port capacity `24 |B_1| / |E_1|` | `600 / 552 = 1.0870 > 1` | `600 / 360 = 1.6667 > 1` | `24` ports per dock exceed `|E_r|` for every `r` |

Theorem `thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound` proves that on curved `{3,4,3,4}`, any model carrying only one qutrit per dock (`p = 1`) has total interior capacity `|B_1| ln 3 = 25 ln 3` distributed across `552` cut links, capping per-link entanglement strictly at `s_link ≤ (25 / 552) ln 3 = 4.53%` of `ln 3` (`ℓ_P / a_vol1 ≥ 1.2942`, incompatible with both Route 2 overlap `0.3891` and Bekenstein `0.2754`). By contrast, the 24-port `BareBeat` architecture (`p = 24` qutrits per dock, `24 |B_1| = 600 > 552`) lifts this geometric ceiling completely so that every cut link can access its full `ln 3` capacity.

## Dynamical Curved `{3,4,3,4}` Horizon Entanglement and Planck Ratio Shift

Gate `CW-5` measures multi-beat entanglement across flat and curved cuts using three independent exact engines.

1. In live exact `ℤ[ζ₉][1/6]` `BareBeat` evolution starting two opposite-role excitations on `∂B_1` docks separated by a `D₄` root difference `r_b − r_a`, the flat `D₄` `C_3` triangle edge retains both excitations inside `B_1` with probability `1/16 = 0.0625` at `t = 1` (`S(B_1) = 1.1247` nats across the cut), whereas bipartite curved `{3,4,3,4}` has zero intra-`∂B_1` edges and expels both excitations into `∂B_2` with probability `1` (`P_in = 0.0000`, `S(B_1) = 0.0000` at `t = 1`).
2. In exact free-fermion Peschel correlation-matrix evolution (`t = 4..12`) on the full `481`-site `{3,4,3,4}` ball `B_2` versus the `169`-site flat `D₄` ball `B_2`, curved `{3,4,3,4}` bipartiteness suppresses intra-shell mixing (`65.18%` of `ln 2` per site versus `82.04%` on triangle-rich flat `D₄`), and the site-only bottleneck caps per-link entropy at `2.95%` of `ln 2` (`≤ 4.53%`) versus `5.70%` on flat `D₄`. Free non-interacting site models on curved `{3,4,3,4}` cannot reach Bekenstein or Route 2 horizon densities.
3. In interacting many-body `BareBeat` evolution inside the balanced `(N_+, N_-, N_0) = (3, 3, 3)` charge sector (`dim = 1680`, `|A| = 3` boundary ports versus `|B| = 6` exterior ports, `t = 7..20` beats), breaking 1D integrability with curved outward branching and `M_pair(ζ₁₈)` inter-line scattering pushes boundary-port entanglement monotonically upward toward Bekenstein saturation.

| Horizon System and Regime | Measured `s_link` (nats) | Fraction of `ln 3` | Route 1 `ℓ_P / a_vol1` (`D₃ S²`) | Relation to Route 2 (`0.3891`) and Bekenstein (`0.2754`) |
| --- | --- | --- | --- | --- |
| Curved `B_1` 1-qutrit/site ceiling (`25 / 552`) | `≤ 0.049756` | `≤ 4.53%` | `≥ 1.2942` | Geometrically excluded without port degrees of freedom |
| Route 2 canonical overlap (`m₀ = 1.0`, `SM + 3 ν_R`) | `0.550469` (matched) | `50.11%` | `0.3891` | Canonical induced-gravity anchor (`κ_R = 0`) |
| Flat 1D integrable `BareBeat` ring (`8`-qutrit, per edge) | `0.615014` | `55.98%` | `0.3681` | Within `5.7%` of Route 2 overlap `m₀ = 1.0` |
| Flat 1D chain (`9`-qutrit balanced `3\|6`, 1 cut edge) | `0.999460` | `90.97%` | `0.2888` | Approaches Bekenstein once `|B| = 2|A|` |
| Flat 1D ring (`9`-qutrit balanced `3\|6`, 2 cut edges) | `1.044247` | `95.05%` | `0.2825` | Above integrable ring due to asymmetric complement |
| Curved branching tree (`9`-qutrit `3\|6`, 3 cut links) | `1.062064` | `96.67%` | `0.2801` | Non-amenable branching lifts saturation |
| Curved branching tree plus `M_pair(ζ₁₈)` (`3\|6`) | `1.065571` | `96.99%` | `0.2797` | Within `1.5%` of exact Bekenstein saturation |
| Flat `12\|12` 24-cell equator Page curve (`d = 3`) | `1.056946` | `96.21%` | `0.2808` | Finite-complement deficit `1 / (24 ln 3) = 3.79%` |
| Curved `{3,4,3,4}` 24-port Page limit (`|B| / |A| ≥ 18`) | `1.098612` | `100.00%` | `0.2754` | Exact Bekenstein saturation (`ΔS_Page < 10⁻²⁶⁰`) |

Theorem `thm_cw_hyperbolic_page_deficit_exponential_suppression` formalizes the asymptotic Page mechanism: whenever the non-amenable hyperbolic exterior satisfies `N_B ≥ 18 N_A`, the Page deficit drops from `1/2` to at most `1 / (2 d^{17 N_A})`, suppressing it by at least `3¹⁷ = 129,140,163` per qutrit. On a 24-port `{3,4,3,4}` horizon, curvature shifts scrambled balanced states upward from flat-ring values (`56%` to `96%` of `ln 3`, `ℓ_P / a_vol1 = 0.281` to `0.368`) onto exact Bekenstein saturation (`100%` of `ln 3`, `ℓ_P / a_vol1 = 0.2754`). Reconciling a saturated `100%` curved `{3,4,3,4}` horizon (`0.2754`) with pure one-loop Route 2 (`κ_R = 0`) picks either a slightly lower overlap mass `m₀ ≈ 0.91` (`N_eff ≈ 16.10` matching `0.2754` identically), a sub-maximal `(ρ_+, ρ_-, ρ₀)` horizon filling carrying `50.1%` of `ln 3`, or a positive bare Regge stiffness `κ_R > 0`.

## Formal Verification Summary and Open Boundaries

Five public headline theorems in `code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean` (plus one demoted `private theorem` helper `thm_cw_chiral_walk_sakharov_positivity_criterion` bridging the recycled `11/12` threshold) carry explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero `native_decide` or `open Classical` escapes.

| Theorem (`Vibe.ChiralWalkAndCurvedHorizon`) | Exact Result Proved | Remaining Tier-C Open Wall |
| --- | --- | --- |
| `thm_cw_2t_spinor_sign_and_odd_3k_obstruction` | `3^k` odd implies `det(−I_{3^k}) = −1 ≠ det([A,B])`, resolved by `2T` `rep2(−1) = −I_2` | Dynamical emergence of the `2T` spinor fiber from unmodified bare `U` |
| `thm_cw_d4_chiral_isotropy_and_gw_unitary_circle` | `D₄` cubic chiral `SO(4)` isotropy, matrix Ginsparg-Wilson `Vᴴ V = I`, eigenvalue circle | Exponential tail of `V_GW` versus strict 1-hop `72`-cone doubling |
| `thm_cw_covariant_link_gauss_commutation` | `[S_cov ∘ C, G_v] = 0` for `Q₈` and `2T`, all-time `(U^t) G = G (U^t)`, `2T` plaquette invariance | Continuous `SU(3) × SU(2) × U(1)` Yang-Mills `β → ∞` limit and chiral gauge anomalies |
| `thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound` | `18 |∂B_r| ≤ |∂B_{r+1}|`, `17 |B_r| < 18 |∂B_r|`, `25 / 552` site cap vs `600 > 552` 24-port | Non-perturbative infinite-volume curved `{3,4,3,4}` black-hole equilibrium |
| `thm_cw_hyperbolic_page_deficit_exponential_suppression` | `d^{N_A} / (2 d^{N_B}) ≤ 1 / (2 d^{17 N_A}) < 1/2` for `N_B ≥ 18 N_A` (`3¹⁷ = 129,140,163`) | Selection between `50.1%` filling, `m₀ ≈ 0.91`, and `κ_R > 0` in full quantum gravity |
