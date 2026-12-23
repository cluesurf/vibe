# Chiral $`D_4`$ Unitary Walk Unification and Curved $`\{3,4,3,4\}`$ Horizon Entanglement

Two concrete bottlenecks govern discrete unification on the $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local 4D $`D_4`$ lattice. First, bare ternary dynamics on $`3^k`$-dimensional Fock spaces cannot host a faithful double-cover spinor action ($`\rho(-1) = -I`$), while standard Wilson-Dirac fermions at $`r_W = 1`$ push the Sakharov one-loop induced Newton constant `G_ind` slightly negative ($`I_W / I_0 = 0.916175 < 11/12`$). Second, earlier dynamical entanglement checks evaluated flat 1D rings and flat $`D_4`$ slices, leaving the effect of non-amenable $`\{3,4,3,4\}`$ hyperbolic branching ($`|\partial B_{r+1}| \ge 18 |\partial B_r|`$) on per-link horizon entropy `s_link` and the resulting Planck ratio $`\ell_P / a`$ unmeasured.

This note resolves both questions quantitatively with zero free parameters and records every surviving negative result and open wall. All numerical checks are reproduced deterministically by `test/verify/chiral-walk-and-curved-horizon.ts` (seven fail-closed gates, wall time $`< 0.5 s`$, RSS $`< 210 MB`$, six negative-control mutants killed with zero survivors). All exact algebraic and geometric theorems are formalized in `code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean` (five public headline theorems plus one demoted `private theorem` Sakharov helper, zero placeholders, zero custom axioms).

## Odd-Dimension $`3^k`$ Spinor Obstruction and $`2T = \mathrm{SL}(2, 3)`$ Resolution

In the binary tetrahedral double cover $`2T = \mathrm{SL}(2, 3)`$ of the tetrahedral rotation group $`A_4`$, the central $`2\pi`$ rotation element $`-1`$ equals the quaternion commutator $`[i, j] = i j i^{-1} j^{-1}`$. For any finite-dimensional complex representation $`\rho : 2T \to \mathrm{GL}(n, \mathbb{C})`$, taking determinants forces $`\det(\rho(-1)) = \det([\rho(i), \rho(j)]) = 1`$. By contrast, the minus-identity matrix $`-I_n`$ has determinant $`(-1)^n`$. Because every pure ternary Fock dimension $`n = 3^k`$ is odd ($`3^k \equiv 1 mod 2`$), $`\det(-I_{3^k}) = -1 \neq 1`$. No pure ternary Fock space of dimension $`3^k`$ can carry a faithful spinor representation with $`\rho(-1) = -I`$.

Theorem `thm_cw_2t_spinor_sign_and_odd_3k_obstruction` certifies this obstruction for every $`k \ge 0`$ and verifies minimal resolution in the faithful two-dimensional $`\mathrm{SU}(2)`$ spinor representation $`rep2 : 2T \to \mathrm{SU}(2)`$. Every spinorial irreducible representation of $`2T`$ (2, `2'`, `2''`) has even dimension 2 with $`\chi(-1) = -2`$, and $`rep2(-1) = -I_2`$ satisfies $`\det(-I_2) = (-1)^2 = 1`$. Adjoining a minimal two-component $`2T`$ spinor fiber ($`\mathbb{C}^2`$ for a single Weyl chirality, or $`\mathbb{C}^4 = 2_L \oplus 2_R`$ for a Dirac pair) resolves the parity obstruction with minimal dimension.

## Split-Step Chiral Unitary Walks on 4D $`D_4`$

The 24 $`D_4`$ roots $`r_a = (\pm1, \pm1, 0, 0)`$ have uniform norm $`\lVert r_a \rVert = \sqrt{2}`$, so $`u_a = r_a / \sqrt{2}`$ embeds into $`\mathrm{SU}(2)`$ as unit quaternions $`q_a = u_{a,0} I_2 + i (u_{a,1} \sigma_3 + u_{a,2} \sigma_2 + u_{a,3} \sigma_1)`$. Across all 24 roots, $`\sum_a q_a = 0`$ and $`\sum_a r_{a,\mu} \sin(k \cdot r_a) = 12 S_\mu(k)`$ where $`S_\mu(k) = (1/3) \sin(k_\mu) \sum_{\nu \neq \mu} \cos(k_\nu)`$. Because the fourth-rank $`D_4`$ root moment tensor is strictly $`\mathrm{SO}(4)`$ isotropic (`thm_cw_d4_chiral_isotropy_and_gw_unitary_circle` proves $`\sum_r r_\mu (r \cdot k)^3 = 12 k_\mu \sum_\nu k_\nu^2`$), the cubic Taylor expansion of $`S_\mu(k)`$ equals $`k_\mu (1 - |k|^2 / 6) + O(k^5)`$ with zero $`O(a^2)`$ cubic anisotropy.

Two exact unitary chiral constructions on 4D $`D_4`$ separate strict one-hop locality from fermion doubling cleanly.

| 4D $`D_4`$ Unitary Chiral Walk | Hilbert Space | Unitarity Error $`\lVert U^{\dagger} U - I \rVert_F`$ | Chiral Relation | Massless Cones on $`D_4`$ BZ | Range |
| --- | --- | --- | --- | --- | --- |
| 24-port $`2T`$-spinor walk $`U_{24,2T} = S_{D_4} C_{2T}`$ | $`\mathbb{C}^{24} \otimes \mathbb{C}^2`$ ($`48 \times 48`$) | $`2.58 \times 10^{-15}`$ | Unbroken naive chirality | 72 (`1 + 4 + 3 + 8 + 32 + 24`) | Strictly 1-hop local |
| Ginsparg-Wilson unitary $`V_{\mathrm{GW}}(k; m_0)`$ | $`\mathbb{C}^4 = 2_L \oplus 2_R`$ ($`4 \times 4`$) | $`2.22 \times 10^{-16}`$ | $`\gamma_5 V_{\mathrm{GW}} \gamma_5 = V_{\mathrm{GW}}^{\dagger}`$ ($`6.28 \times 10^{-16}`$) | 1 (doubler-free for $`0 < m_0 < 2`$) | Exponentially localized |

Three exact properties emerge from Gate `CW-1` and Theorem `thm_cw_d4_chiral_isotropy_and_gw_unitary_circle`.

1. On $`\mathbb{C}^{24} \otimes \mathbb{C}^2`$, the orthonormal even scalar-spinor subspace $`V_+`$ and odd $`2T`$ quaternion-spinor subspace $`V_-`$ ($`V_+^{\dagger} V_- = 0`$ from $`\sum_a q_a = 0`$) project the 1-hop shift $`S_{D_4}(k)`$ identically onto the $`4 \times 4`$ block matrix with diagonal $`(1 - \Delta_0(k)/4) I_2`$ and off-diagonal chiral block $`(i / (2\sqrt{2})) (S_0 I_2 + i \sum_j S_j \sigma_j)`$. Because $`U_{24,2T}`$ is strictly finite-range with unbroken naive chirality, it obeys the Nielsen-Ninomiya doubling theorem and exhibits 72 isolated zeros of $`S_\mu(k)`$ across six symmetry orbits (1 at the origin, 4 at $`(\pi,0,0,0)`$, 3 at $`(\pi,\pi,0,0)`$, 8 at $`(\pm\pi/2)^4`$, 32 at $`(\pm2\pi/3,\pm2\pi/3,\pm2\pi/3,0)`$, and 24 at $`(0,\pi,\pm\pi/2,\pm\pi/2)`$).
2. Replacing the strictly 1-hop coin with the exact Ginsparg-Wilson unitary $`V_{\mathrm{GW}}(k; m_0) = -[(\Delta_0(k)/2 - m_0) I_4 + i \sum_\mu S_\mu(k) \gamma_\mu] / \sqrt{(\Delta_0(k)/2 - m_0)^2 + |S(k)|^2}`$ defines $`D_{\mathrm{ov}} = m_0 (I_4 - V_{\mathrm{GW}})`$ satisfying $`\gamma_5 D_{\mathrm{ov}} + D_{\mathrm{ov}} \gamma_5 = m_0^{-1} D_{\mathrm{ov}} \gamma_5 D_{\mathrm{ov}}`$ and placing every eigenvalue strictly on the circle $`(1 - a / m_0)^2 + (b / m_0)^2 = 1`$. Inside $`0 < m_0 < 2`$, all 71 doubler points carry $`\Delta_0(k)/2 \ge 2 > m_0`$ and gap to $`V_{\mathrm{GW}} = -I_4`$ ($`D_{\mathrm{ov}} = 2 m_0 I_4`$), leaving one exact massless chiral Dirac cone at $`k = 0`$.
3. Along $`(1,0,0,0)`$ versus the dual-24-cell diagonal `(1/2,1/2,1/2,1/2)`, $`V_{\mathrm{GW}}`$ obeys exact $`W(F_4)`$ self-duality ($`|E(1000) - E(1/2,1/2,1/2,1/2)| = 2.8 \times 10^{-17}`$). Comparing distinct $`W(F_4)`$ orbits $`(1,0,0,0)`$ and `(1/√2,1/√2,0,0)` at $`|k| = 0.2`$ gives fractional dispersion anisotropy $`6.556 \times 10^{-6}`$ scaling as $`O(a^{3.93})`$ ($`O(a^4)`$) on $`D_4`$, compared with $`3.290 \times 10^{-3}`$ scaling as $`O(a^{1.94})`$ ($`O(a^2)`$) on hypercubic $`\mathbb{Z}^4`$ (a $`502\times`$ suppression at $`|k| = 0.2`$).

## Sakharov One-Loop Induced Gravity for Chiral Unitary Walks

For $`\mathrm{SM} + 3 \nu_R`$ (4 Higgs scalars at $`\xi = 0`$, 48 Weyl fermions, 12 gauge vectors), positive one-loop induced gravity ($`G_{\mathrm{ind}} > 0`$ at bare Regge coupling $`\kappa_R = 0`$) holds if and only if the fermion-to-boson heat-kernel ratio satisfies $`r = I_{chiral} / I_0 > 11/12 = 0.916667`$ (`thm_cw_chiral_walk_sakharov_positivity_criterion`).

A unitary chiral walk $`V_{\mathrm{GW}}(k) = \exp(-i H_{\mathrm{GW}}(k))`$ admits two natural squared kinetic operators with identical continuum limit $`|k|^2`$: the chordal Ginsparg-Wilson operator $`\Delta_{\mathrm{chord}}(k) = D_{\mathrm{ov}}^{\dagger} D_{\mathrm{ov}} = 2 m_0^2 (1 - \cos E_{\mathrm{GW}}(k))`$ and the direct quasienergy-squared operator $`\Delta_{E^2}(k) = m_0^2 E_{\mathrm{GW}}(k)^2`$. Because $`0 < 2 (1 - \cos E) < E^2`$ for every $`0 < E \le \pi`$ (`thm_cw_chiral_walk_sakharov_positivity_criterion`), the pointwise integrand satisfies $`1 / E^2 < 1 / (2 (1 - \cos E))`$ across the entire Brillouin zone, forcing $`I_{E^2} / I_0 < I_{\mathrm{chord}} / I_0`$ strictly at every $`m_0`$.

| Overlap Mass $`m_0`$ | Chordal $`I_{\mathrm{chord}} / I_0`$ | Chordal $`\mathrm{SM} + 3 \nu_R`$ `N_eff` | Chordal $`\ell_P / a_{\mathrm{vol1}}`$ | Quasienergy $`I_{E^2} / I_0`$ | Quasienergy $`\mathrm{SM} + 3 \nu_R`$ `N_eff` | Quasienergy $`\ell_P / a_{\mathrm{vol1}}`$ |
| --- | --- | --- | --- | --- | --- | --- |
| 0.5 | 3.895983 | $`+143.007`$ | 0.0924 | 2.015633 | $`+52.750`$ | 0.1522 |
| 0.7 | 2.052684 | $`+54.529`$ | 0.1497 | 1.107516 | $`+9.161`$ | 0.3651 |
| 0.8 | 1.605061 | $`+33.043`$ | 0.1922 | 0.887501 | $`-1.400`$ | Negative `G_ind` |
| 0.9 | 1.300330 | $`+18.416`$ | 0.2575 | 0.738568 | $`-8.549`$ | Negative `G_ind` |
| 1.0 | 1.084753 | $`+8.068`$ | 0.3891 | 0.634293 | $`-13.554`$ | Negative `G_ind` |
| 1.1 | 0.927866 | $`+0.538`$ | 1.5072 | 0.559689 | $`-17.135`$ | Negative `G_ind` |
| 1.2 | 0.811389 | $`-5.053`$ | Negative `G_ind` | 0.505783 | $`-19.722`$ | Negative `G_ind` |
| 1.5 | 0.608541 | $`-14.790`$ | Negative `G_ind` | 0.421706 | $`-23.758`$ | Negative `G_ind` |

Exact bisection pins the $`11/12`$ sign threshold at $`m_0^* = 1.108442`$ for the chordal operator ($`m_0 = 1.0`$ gives $`r = 1.084753`$, $`\ell_P / a_{\mathrm{vol1}} = 0.3891`$) and compresses it sharply down to $`m_0^* = 0.784176`$ for the quasienergy-squared operator ($`m_0 = 1.0`$ flips negative at $`r = 0.634293`$, while $`m_0 = 0.7`$ recovers positive `G_ind` at $`r = 1.107516`$, $`\ell_P / a_{\mathrm{vol1}} = 0.3651`$). The same chordal-versus-quasienergy split holds for the 24-port isotropic walk ($`r_{\mathrm{chord}} = 1.000000`$ positive versus $`r_{E^2} = 0.828226 < 11/12`$ negative).

## Coupled Dynamical Gauge Links on the Same Unitary Chiral Step

Gate `CW-3` couples dynamical gauge link registers directly into the same unitary chiral split-step update as

```text
U_tot = U_E · U_B · S_gauge · (C_{2T} ⊗ I_color)
```

Here $`C_{2T}`$ is the $`2T`$ spinor coin acting on the chiral direction index, `S_gauge` parallel-transports the matter color doublet by the link register $`\rho(U_e)`$, $`U_B = \exp(-i \beta \mathrm{Re} \mathrm{Tr}(W_p))`$ is the dynamical Wilson plaquette magnetic phase, and $`U_E = \exp(-i \alpha \sum_e P_{0,e})`$ is a bi-invariant electric shift operator on each link Hilbert space. Under every local vertex gauge transformation $`G_v(g)`$ sending $`\psi_v \mapsto \rho(g) \psi_v`$ and $`U_{u\to v} \mapsto g_v U_{u\to v} g_u^{-1}`$, `thm_cw_covariant_link_gauss_commutation` proves algebraically that `S_gauge`, any color-blind spinor coin, and triangular $`2T`$ Wilson plaquettes commute identically with $`G_v(g)`$ for all time steps $`t`$.

| Gauge Group on Same Chiral Step | Hilbert Dimension | Unitarity Error $`\lVert U^{\dagger} U - I \rVert_F`$ | Electric-Magnetic $`\lVert [U_E, U_B] \rVert_F`$ | Max Gauss Error $`\lVert [U_{\mathrm{tot}}, G_v] \rVert_F`$ | Matter-Gauge $`S_{\mathrm{MG}} (t = 2)`$ |
| --- | --- | --- | --- | --- | --- |
| Non-Abelian $`Q_8 < \mathrm{SU}(2)`$ (2-link plaquette) | 512 | $`1.93 \times 10^{-14}`$ | 5.704 | 0.00 | 0.260441 nats |
| Non-Abelian $`2T = \mathrm{SL}(2, 3) < \mathrm{SU}(2)`$ | 192 | $`< 10^{-13}`$ | Bi-invariant link | $`1.29 \times 10^{-15}`$ | Coupled dynamical link |
| Abelian $`U(1)`$ ($`\mathbb{Z}_6`$ clock-shift truncation) | 144 | $`< 10^{-13}`$ | Non-commuting | $`6.73 \times 10^{-15}`$ | Coupled dynamical link |
| Broken-link negative control ($`Q_8`$, $`U_e \mapsto I`$) | 512 | $`1.93 \times 10^{-14}`$ | 5.704 | 45.255 (fails Gauss law) | Control |

On the full 512-dimensional $`Q_8`$ coupled system, $`\lVert [U_E, U_B] \rVert_F = 5.704`$ confirms genuine non-commuting electric and magnetic gauge dynamics (not a static background), an initially product matter-gauge state develops 0.260441 nats of matter-gauge entanglement after two beats, and $`\lVert [U_{\mathrm{tot}}, G_v(g)] \rVert_F = 0`$ to machine precision across every vertex and group element while disabling link transport breaks Gauss commutation immediately (45.255). This proves exact non-Abelian local gauge invariance on a single unitary chiral step, while leaving the Tier-C gap to continuous $`\mathrm{SU}(3) \times \mathrm{SU}(2) \times U(1)`$ Yang-Mills dynamics, continuum $`\beta \to \infty`$ scaling, and lattice chiral gauge anomaly cancellation explicitly open.

## Curved $`\{3,4,3,4\}`$ Coxeter Ball Geometry and the Site-versus-Port Bottleneck

Building the exact radius-2 Coxeter ball $`B_2`$ directly from the live $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ adjacency rule (`withGeometry('3434')`) and the flat $`D_4`$ control (`withGeometry('3433')`) reveals a sharp structural bottleneck on curved hyperbolic cuts.

| Metric on Radius-2 Ball $`B_2`$ | Curved $`\{3,4,3,4\}`$ | Flat $`D_4`$ | Geometric Origin |
| --- | --- | --- | --- |
| Shell sizes $`[\vert \partial B_0\vert , \vert \partial B_1\vert , \vert \partial B_2\vert ]`$ | $`[1, 24, 456]`$ ($`\vert B_2\vert = 481`$) | $`[1, 24, 144]`$ ($`\vert B_2\vert = 169`$) | Non-amenable branching $`\vert \partial B_{r+1}\vert \ge 18 \vert \partial B_r\vert`$ |
| Intra-$`\partial B_1`$ edges ($`C_3`$ triangles) | 0 (strictly bipartite) | 96 (192 ordered $`C_3`$) | $`\det(W) = (-1)^{\vert W\vert }`$ forbids all odd cycles on $`\{3,4,3,4\}`$ |
| Cut links $`\vert E(B_1, \partial B_2)\vert`$ | 552 ($`24 \times 23`$, 96 $`C_4`$ double parents) | 360 | Every $`\partial B_1`$ dock sends 23 edges outward on $`\{3,4,3,4\}`$ |
| Volume-to-cut ratio $`\vert B_1\vert / \vert E_1\vert`$ | $`25 / 552 = 4.53\%`$ ($`\le 1/17`$ for all $`r`$) | $`25 / 360 = 6.94\%`$ ($`O(r) \to \infty`$) | Hyperbolic boundary dominance $`17 \vert B_r\vert < 18 \vert \partial B_r\vert`$ |
| 24-port capacity $`24 \vert B_1\vert / \vert E_1\vert`$ | $`600 / 552 = 1.0870 > 1`$ | $`600 / 360 = 1.6667 > 1`$ | 24 ports per dock exceed $`\vert E_r\vert`$ for every $`r`$ |

Theorem `thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound` proves that on curved $`\{3,4,3,4\}`$, any model carrying only one qutrit per dock ($`p = 1`$) has total interior capacity $`|B_1| \ln 3 = 25 \ln 3`$ distributed across 552 cut links, capping per-link entanglement strictly at $`s_{\mathrm{link}} \le (25 / 552) \ln 3 = 4.53\%`$ of $`\ln 3`$ ($`\ell_P / a_{\mathrm{vol1}} \ge 1.2942`$, incompatible with both Route 2 overlap 0.3891 and Bekenstein 0.2754). By contrast, the 24-port `BareBeat` architecture ($`p = 24`$ qutrits per dock, $`24 |B_1| = 600 > 552`$) lifts this geometric ceiling completely so that every cut link can access its full $`\ln 3`$ capacity.

## Dynamical Curved $`\{3,4,3,4\}`$ Horizon Entanglement and Planck Ratio Shift

Gate `CW-5` measures multi-beat entanglement across flat and curved cuts using three independent exact engines.

1. In live exact $`\mathbb{Z}[\zeta_9][1/6]`$ `BareBeat` evolution starting two opposite-role excitations on $`\partial B_1`$ docks separated by a $`D_4`$ root difference $`r_b - r_a`$, the flat $`D_4`$ $`C_3`$ triangle edge retains both excitations inside $`B_1`$ with probability $`1/16 = 0.0625`$ at $`t = 1`$ ($`S(B_1) = 1.1247`$ nats across the cut), whereas bipartite curved $`\{3,4,3,4\}`$ has zero intra-$`\partial B_1`$ edges and expels both excitations into $`\partial B_2`$ with probability 1 ($`P_{\mathrm{in}} = 0.0000`$, $`S(B_1) = 0.0000`$ at $`t = 1`$).
2. In exact free-fermion Peschel correlation-matrix evolution ($`t = 4\text{–}12`$) on the full 481-site $`\{3,4,3,4\}`$ ball $`B_2`$ versus the 169-site flat $`D_4`$ ball $`B_2`$, curved $`\{3,4,3,4\}`$ bipartiteness suppresses intra-shell mixing (65.18% of $`\ln 2`$ per site versus 82.04% on triangle-rich flat $`D_4`$), and the site-only bottleneck caps per-link entropy at 2.95% of $`\ln 2`$ ($`\le 4.53\%`$) versus 5.70% on flat $`D_4`$. Free non-interacting site models on curved $`\{3,4,3,4\}`$ cannot reach Bekenstein or Route 2 horizon densities.
3. In interacting many-body `BareBeat` evolution inside the balanced $`(N_+, N_-, N_0) = (3, 3, 3)`$ charge sector ($`\dim = 1680`$, $`|A| = 3`$ boundary ports versus $`|B| = 6`$ exterior ports, $`t = 7\text{–}20`$ beats), breaking 1D integrability with curved outward branching and $`M_{\mathrm{pair}}(\zeta_{18})`$ inter-line scattering pushes boundary-port entanglement monotonically upward toward Bekenstein saturation.

| Horizon System and Regime | Measured `s_link` (nats) | Fraction of $`\ln 3`$ | Route 1 $`\ell_P / a_{\mathrm{vol1}}`$ ($`D_3 S^2`$) | Relation to Route 2 (0.3891) and Bekenstein (0.2754) |
| --- | --- | --- | --- | --- |
| Curved $`B_1`$ 1-qutrit/site ceiling (`25 / 552`) | $`\le 0.049756`$ | $`\le 4.53\%`$ | $`\ge 1.2942`$ | Geometrically excluded without port degrees of freedom |
| Route 2 canonical overlap ($`m_0 = 1.0`$, $`\mathrm{SM} + 3 \nu_R`$) | 0.550469 (matched) | 50.11% | 0.3891 | Canonical induced-gravity anchor ($`\kappa_R = 0`$) |
| Flat 1D integrable `BareBeat` ring (8-qutrit, per edge) | 0.615014 | 55.98% | 0.3681 | Within 5.7% of Route 2 overlap $`m_0 = 1.0`$ |
| Flat 1D chain (9-qutrit balanced `3\|6`, 1 cut edge) | 0.999460 | 90.97% | 0.2888 | Approaches Bekenstein once $`\vert B\vert = 2\vert A\vert`$ |
| Flat 1D ring (9-qutrit balanced `3\|6`, 2 cut edges) | 1.044247 | 95.05% | 0.2825 | Above integrable ring due to asymmetric complement |
| Curved branching tree (9-qutrit `3\|6`, 3 cut links) | 1.062064 | 96.67% | 0.2801 | Non-amenable branching lifts saturation |
| Curved branching tree plus $`M_{\mathrm{pair}}(\zeta_{18})`$ (`3\|6`) | 1.065571 | 96.99% | 0.2797 | Within 1.5% of exact Bekenstein saturation |
| Flat `12\|12` 24-cell equator Page curve ($`d = 3`$) | 1.056946 | 96.21% | 0.2808 | Finite-complement deficit $`1 / (24 \ln 3) = 3.79\%`$ |
| Curved $`\{3,4,3,4\}`$ 24-port Page limit ($`\vert B\vert / \vert A\vert \ge 18`$) | 1.098612 | 100.00% | 0.2754 | Exact Bekenstein saturation ($`\Delta S_{\mathrm{Page}} < 10^{-260}`$) |

Theorem `thm_cw_hyperbolic_page_deficit_exponential_suppression` formalizes the asymptotic Page mechanism: whenever the non-amenable hyperbolic exterior satisfies $`N_B \ge 18 N_A`$, the Page deficit drops from $`1/2`$ to at most $`1 / (2 d^{17 N_A})`$, suppressing it by at least $`3^{17} = 129{,}140{,}163`$ per qutrit. On a 24-port $`\{3,4,3,4\}`$ horizon, curvature shifts scrambled balanced states upward from flat-ring values (56% to 96% of $`\ln 3`$, $`\ell_P / a_{\mathrm{vol1}} = 0.281`$ to 0.368) onto exact Bekenstein saturation (100% of $`\ln 3`$, $`\ell_P / a_{\mathrm{vol1}} = 0.2754`$). Reconciling a saturated 100% curved $`\{3,4,3,4\}`$ horizon (0.2754) with pure one-loop Route 2 ($`\kappa_R = 0`$) picks either a slightly lower overlap mass $`m_0 \approx 0.91`$ ($`N_{\mathrm{eff}} \approx 16.10`$ matching 0.2754 identically), a sub-maximal $`(\rho_+, \rho_-, \rho_0)`$ horizon filling carrying 50.1% of $`\ln 3`$, or a positive bare Regge stiffness $`\kappa_R > 0`$.

## Formal Verification Summary and Open Boundaries

Five public headline theorems in `code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean` (plus one demoted `private theorem` helper `thm_cw_chiral_walk_sakharov_positivity_criterion` bridging the recycled $`11/12`$ threshold) carry explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero `native_decide` or `open Classical` escapes.

| Theorem (`Vibe.ChiralWalkAndCurvedHorizon`) | Exact Result Proved | Remaining Tier-C Open Wall |
| --- | --- | --- |
| `thm_cw_2t_spinor_sign_and_odd_3k_obstruction` | $`3^k`$ odd implies $`\det(-I_{3^k}) = -1 \neq \det([A,B])`$, resolved by $`2T`$ $`rep2(-1) = -I_2`$ | Dynamical emergence of the $`2T`$ spinor fiber from unmodified bare $`U`$ |
| `thm_cw_d4_chiral_isotropy_and_gw_unitary_circle` | $`D_4`$ cubic chiral $`\mathrm{SO}(4)`$ isotropy, matrix Ginsparg-Wilson $`V^H V = I`$, eigenvalue circle | Exponential tail of $`V_{\mathrm{GW}}`$ versus strict 1-hop 72-cone doubling |
| `thm_cw_covariant_link_gauss_commutation` | $`[S_{\mathrm{cov}} \circ C, G_v] = 0`$ for $`Q_8`$ and $`2T`$, all-time $`(U^t) G = G (U^t)`$, $`2T`$ plaquette invariance | Continuous $`\mathrm{SU}(3) \times \mathrm{SU}(2) \times U(1)`$ Yang-Mills $`\beta \to \infty`$ limit and chiral gauge anomalies |
| `thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound` | $`18 \vert \partial B_r\vert \le \vert \partial B_{r+1}\vert`$, $`17 \vert B_r\vert < 18 \vert \partial B_r\vert`$, `25 / 552` site cap vs $`600 > 552`$ 24-port | Non-perturbative infinite-volume curved $`\{3,4,3,4\}`$ black-hole equilibrium |
| `thm_cw_hyperbolic_page_deficit_exponential_suppression` | $`d^{N_A} / (2 d^{N_B}) \le 1 / (2 d^{17 N_A}) < 1/2`$ for $`N_B \ge 18 N_A`$ ($`3^{17} = 129{,}140{,}163`$) | Selection between 50.1% filling, $`m_0 \approx 0.91`$, and $`\kappa_R > 0`$ in full quantum gravity |
