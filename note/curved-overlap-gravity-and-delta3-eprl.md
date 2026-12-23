# Ghost-Free Curved-Space Overlap Induced Gravity and Interior-Hinge $`\Delta_3`$ Lorentzian EPRL

Two foundational gravitational questions remained open after the curved-space overlap Pauli-Villars audit in [curved-overlap-and-su3-unified-qca.md](curved-overlap-and-su3-unified-qca.md) and the two-simplex Lorentzian $`\mathrm{SL}(2, \mathbb{C})`$ Engle-Pereira-Rovelli-Livine (EPRL) checks in [asymmetric-lorentzian-eprl-and-backreacting-ltb.md](asymmetric-lorentzian-eprl-and-backreacting-ltb.md). First, inserting the bare curved Lichnerowicz shift directly into the 4D $`D_4`$ Neuberger overlap kernel at canonical $`m_0 = 1.0`$ produced a strongly repulsive fermion ratio ($`r_{\mathrm{lichOv}} = -0.467023`$, $`N_{\mathrm{eff}} = -66.417`$), and every tested Pauli-Villars subtraction either stayed repulsive, broke locality and reflection positivity, or reverted to the flat chordal tadpole with sub-cutoff bosonic ghosts ($`M_{\mathrm{PV}} = 2.0 < \sqrt{16 / 3} = 2.3094`$). Whether any unitary, reflection-positive, strictly ghost-free ($`M_{\mathrm{PV}} \ge \sqrt{16 / 3}`$) single-flavor overlap or finite-$`L_s`$ domain-wall window restores $`G_{\mathrm{ind}} > 0`$, or whether curved-space overlap forces multi-species scalar dominance, remained unsettled. Second, gluing two 4-simplices along one shared tetrahedron leaves every triangle on the boundary with zero interior bulk hinges, leaving genuine multi-simplex bulk deficit curvature untested in Lorentzian $`\mathrm{SL}(2, \mathbb{C})`$ EPRL.

This note reports the full numerical scan in `code/compute/physics/curved-overlap-delta3-eprl-rust/` (12 pure-Rust unit tests, zero external crates, zero PRNG), the independent fail-closed TypeScript verification suite `test/verify/curved-overlap-gravity-and-delta3-eprl.ts` (7 gates, `8 / 8` live perturbed-computation negative-control mutants killed with zero survivors), and four machine-checked public headline theorems in `code/proof/Vibe/CurvedOverlapGravityAndDelta3EPRL.lean` (zero placeholders, zero custom axioms, zero classical or native-decide escapes).

## Ghost-Free Curved-Space Overlap and Domain-Wall Induced Gravity Scan

On the 4D $`D_4`$ lattice, the scalar Laplacian $`\Delta_0(k) = 4 - (2 / 3) \sum_{\mu < \nu} \cos(k_\mu) \cos(k_\nu)`$ spans the exact interval `[0, 16 / 3]`, fixing the bosonic lattice UV cutoff at $`\Lambda_{\mathrm{UV}} = \sqrt{16 / 3} = 2.3094010768`$. Every fermion doubler of $`S_\mu(k) = (1 / 3) \sin(k_\mu) \sum_{\nu \neq \mu} \cos(k_\nu)`$ satisfies $`\Delta_0(k) \ge 4`$, so the single-flavor doubler-free Wilson-Dirac mass window for general Wilson parameter $`r_W > 0`$ is $`0 < m_0 < 2 r_W`$, with mass function $`b(k) = (r_W / 2) \Delta_0(k) - m_0`$.

Theorem `thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance` proves three exact structural constraints that govern the entire scan:

1. **Spectral ghost-free mass ordering:** On the bosonic spectrum $`\lambda \in [0, 16 / 3]`$, a Pauli-Villars regulator denominator $`\lambda - M_{\mathrm{PV}}^2`$ avoids on-shell sub-cutoff bosonic ghost poles everywhere in the Brillouin zone if and only if $`M_{\mathrm{PV}}^2 > 16 / 3`$ ($`M_{\mathrm{PV}} > \sqrt{16 / 3}`$). At $`M_{\mathrm{PV}} = 2.0`$, the mode $`\lambda = 4 \in [0, 16 / 3]`$ hits an exact on-shell sub-cutoff pole.
2. **Heavy-PV sign invariance of the curved Lichnerowicz kernel:** Differentiating $`\ln(\Delta_{\mathrm{ov}} / (\Delta_{\mathrm{ov}} + M_{\mathrm{PV}}^2))`$ with respect to $`S^2`$ gives $`K_{\mathrm{lich}}^{PV}(b, S^2) = (M_{\mathrm{PV}}^2 / (\Delta_{\mathrm{ov}} + M_{\mathrm{PV}}^2)) K_{\mathrm{lich}}(b, S^2)`$. For every $`M_{\mathrm{PV}}^2 > 0`$, the prefactor is strictly positive, leaving the pointwise sign of `K_lich` completely unchanged ($`> 0`$ on $`b < 0`$, $`< 0`$ on $`b > 0`$). On the physical IR cone $`b < 0`$, `K_lich` obeys the strict pointwise upper bound $`K_{\mathrm{lich}}(b, S^2) < (-b) / (\sqrt{b^2 + S^2} S^2) < 1 / S^2`$.
3. **Exact Shamir and Möbius domain-wall transfer structure:** For 5D domain-wall fermions with scale parameters $`(b_5, c_5)`$ ($`b_5 - c_5 = 1`$, $`\alpha_M = b_5 + c_5`$) and fifth-dimension extent $`L_s`$, the exact Hermitian kernel $`H_M = \gamma_5 \alpha_M D_W (2 + D_W)^{-1}`$ obeys the exact squared-radius identity $`(b (2 + b) + S^2)^2 + 4 S^2 = (b^2 + S^2) ((2 + b)^2 + S^2)`$, and the finite-$`L_s`$ polar rational sign approximation $`\varepsilon_{L_s}(x) = ((1 + x)^{L_s} - (1 - x)^{L_s}) / ((1 + x)^{L_s} + (1 - x)^{L_s})`$ satisfies $`0 < \varepsilon_{L_s}(x) < 1`$ for every $`0 < x < 1`$ and $`L_s \ge 1`$.

Using $`S_4`$-reduced 4D $`D_4`$ Brillouin-zone quadrature ($`L = 16, 24, 32, 48`$ with Neville $`1 / L^2`$ extrapolation, cross-checked against $`L = 64`$ with $`i0_{\mathrm{l64},\mathrm{diff}} = 3.43 \times 10^{-5}`$ and centered finite-difference derivatives to $`< 10^{-11}`$), we scan three regimes:

1. **Pure single-flavor Neuberger overlap across $`m_0 \in [0.1, 1.9]`$ and $`r_W \in [0.5, 2.0]`$:** Across all 52 strictly doubler-free grid points ($`m_0 < 2 r_W`$), $`r_{\mathrm{lichOv}} = I_{\mathrm{lich}} / I_0`$ is **strictly negative everywhere**, ranging from a minimum of `min_r_lich_pure_box = −2.762213` at $`(m_0 = 0.90, r_W = 0.50)`$ near the doubler edge (where even $`\mathrm{Spin}(10)`$ $`N_0 = 307`$ dips slightly negative to $`N_{\mathrm{eff}} = -5.586`$ because $`-2.762 < -127 / 48 \approx -2.646`$) up to a maximum of $`-0.070604`$ at $`(m_0 = 0.10, r_W = 2.00)`$. At canonical $`(m_0 = 1.0, r_W = 1.0)`$, $`r_{\mathrm{lichOv}} = -0.467023`$. Extending into the large-$`r_W`$ asymptotic regime ($`r_W = 4, 8, 16`$) suppresses the $`b > 0`$ UV doubler tail as $`1 / r_W^2`$ and flips a single Weyl fermion positive ($`r_{\mathrm{lichOv}} = +0.0461`$ at $`r_W = 4, \rho = 1.0`$ and $`+0.7823`$ at $`r_W = 16, \rho = 1.8`$), yet even at $`r_W = 16, m_0 = 28.8`$ it stays strictly below the $`11 / 12 = 0.91667`$ gauge-boson cancellation threshold ($`N_{\mathrm{eff}}^{\mathrm{SM} + 3 \nu_R} = -6.45`$).
2. **Finite-$`L_s`$ Shamir, Möbius, and Boriçi domain-wall fermions ($`L_s = 4, 8, 12, 16`$) with strictly ghost-free PV ($`M_{\mathrm{PV}} \ge \sqrt{16 / 3}`$):** In the strictly reflection-positive transfer-matrix window ($`max_k |H_M(k)| < 1`$), short fifth-dimension Shamir DWF at $`L_s = 4, m_0 = 1.0`$ ($`\max |H_M| = 0.9637 < 1`$) flips a single Weyl fermion modestly positive ($`r_{\mathrm{lich}} = +0.176062`$, $`r_{\mathrm{lich}}^{PV}(M_{\mathrm{PV}} = 3.0) = +0.227460`$), because finite $`L_s = 4`$ softens the $`b > 0`$ UV derivative. As soon as $`L_s \ge 8`$, every reflection-positive Shamir point reverts strictly negative ($`-0.051`$ to $`-0.47`$). Across all 64 scanned DWF configurations, **zero** reflection-positive or strictly ghost-free ($`M_{\mathrm{PV}} > \sqrt{16 / 3}`$) curved-space points reach the `11 / 12` threshold ($`\max r_{\mathrm{lich}}(\mathrm{RP}) = +0.176062`$, $`\max r_{\mathrm{lich}}(M_{\mathrm{PV}} = 3.0) = +0.864187 < 11 / 12`$, and the 0.864 point at Shamir $`L_s = 4, m_0 = 1.5`$ violates 5D transfer-matrix reflection positivity with $`\max |H_M| = 2.6928 > 1`$).

| Curved-Space Fermion Regime ($`4D D_4`$) | Parameter Point | Reflection Positive ($`\vert H_M\vert < 1`$) | Ghost-Free ($`M_{\mathrm{PV}} \ge \sqrt{16/3}`$) | $`r_{\mathrm{lich}} = I_{\mathrm{lich}} / I_{\mathrm{bos}}`$ | `N_eff` ($`\mathrm{SM} + 3 \nu_R`$, $`\xi = 0`$) |
| --- | --- | --- | --- | --- | --- |
| Pure Neuberger overlap (canonical) | $`m_0 = 1.0, r_W = 1.0`$ | Yes | Yes (no PV) | $`-0.467023`$ | $`-66.417`$ |
| Pure Neuberger overlap (box maximum) | $`m_0 = 0.1, r_W = 2.0`$ | Yes | Yes (no PV) | $`-0.070604`$ | $`-47.389`$ |
| Pure Neuberger overlap (large-$`r_W`$) | $`m_0 = 28.8, r_W = 16.0`$ | Yes | Yes (no PV) | $`+0.782272`$ | $`-6.451`$ |
| Shamir DWF ($`L_s = 4`$, RP max) | $`m_0 = 1.0, b_5 = 1, c_5 = 0`$ | Yes (0.964) | Yes (no PV) | $`+0.176062`$ | $`-35.549`$ |
| Shamir DWF ($`L_s = 4`$, RP + heavy PV) | $`m_0 = 1.0, M_{\mathrm{PV}} = 3.0`$ | Yes (0.964) | Yes ($`3.0 > 2.309`$) | $`+0.227460`$ | $`-33.082`$ |
| Shamir DWF ($`L_s = 8`$, chiral RP) | $`m_0 = 0.5, b_5 = 1, c_5 = 0`$ | Yes (0.520) | Yes (no PV) | $`-0.051442`$ | $`-46.469`$ |
| Shamir DWF ($`L_s = 4`$, non-RP) | $`m_0 = 1.5, M_{\mathrm{PV}} = 3.0`$ | No (2.693) | Yes ($`3.0 > 2.309`$) | $`+0.864187`$ | $`-2.519`$ |

## Multi-Species Sakharov-Visser Classification and Scalar Dominance

The exact one-loop Seeley-DeWitt induced-gravity coefficient in minimally coupled real-scalar units ($`N_{\mathrm{eff}} = 6 c_1`$) for $`N_0`$ real scalars with non-minimal curvature coupling $`\xi`$, $`N_{\mathrm{Weyl}}`$ Weyl fermions with lattice dispersion ratio $`r_f`$, and $`N_1`$ massless gauge bosons is

```text
a₀ = N₀ − 2 N_Weyl + 2 N₁
N_eff(N₀, N_Weyl, N₁, ξ, r_f) = N₀ (1 − 6 ξ) + N_Weyl r_f − 4 N₁
```

This normalization satisfies the exact $`N = 4`$ super-Yang-Mills conformal and supersymmetric cancellation ($`N_0 = 6`$, $`\xi = 1 / 6`$, $`N_{\mathrm{Weyl}} = 4`$, $`N_1 = 1`$, $`r_f = 1`$ gives $`a_0 = 0`$ and $`N_{\mathrm{eff}} = 0`$). Theorem `thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance` proves the sharp minimal-Higgs no-go: whenever $`r_f < 0`$, $`\xi \ge 0`$, and $`N_0 \le 4 N_1`$, `N_eff` is strictly negative. Together with the $`D_4`$ scan, this establishes a quantitative no-go against single-flavor curved-space overlap or reflection-positive ghost-free domain-wall gravity for minimal-Higgs `SM` ($`N_0 = 4, N_1 = 12`$) and $`\mathrm{SM} + 3 \nu_R`$ at $`\xi = 0`$.

Restoring ghost-free $`G_{\mathrm{ind}} > 0`$ directly on the unsubtracted curved-space overlap kernel ($`r_{\mathrm{lichOv}} = -0.467023`$, zero ghosts, zero non-local Pauli-Villars terms) succeeds cleanly through multi-species scalar dominance ($`N_0 > 4 N_1 - N_{\mathrm{Weyl}} r_f`$ at $`\xi = 0`$) or negative non-minimal Higgs curvature coupling ($`\xi < (N_0 + N_{\mathrm{Weyl}} r_f - 4 N_1) / (6 N_0)`$):

| Matter Sector | $`(N_0, N_{\mathrm{Weyl}}, N_1, \xi)`$ | `N_eff` (Continuum $`r_f = 1`$) | `N_eff` (Curved Overlap $`m_0 = 1`$) | $`N_0^{crit}`$ ($`\xi = 0`$) | $`\xi^{crit}`$ | $`\ell_P / a_{\mathrm{vol1}}`$ (Curved Overlap) |
| --- | --- | --- | --- | --- | --- | --- |
| Minimal SM ($`\xi = 0`$) | $`(4, 45, 12, 0)`$ | $`+1.000`$ | $`-65.016`$ | 69.02 | $`-2.7090`$ | Repulsive ($`G_{\mathrm{ind}} < 0`$) |
| Minimal SM ($`\xi = -3`$) | $`(4, 45, 12, -3)`$ | $`+73.000`$ | $`+6.984`$ | 69.02 | $`-2.7090`$ | 0.4182 |
| $`\mathrm{SM} + 3 \nu_R`$ ($`\xi = 0`$) | $`(4, 48, 12, 0)`$ | $`+4.000`$ | $`-66.417`$ | 70.42 | $`-2.7674`$ | Repulsive ($`G_{\mathrm{ind}} < 0`$) |
| $`\mathrm{SM} + 3 \nu_R`$ ($`\xi = -3`$) | $`(4, 48, 12, -3)`$ | $`+76.000`$ | $`+5.583`$ | 70.42 | $`-2.7674`$ | 0.4677 |
| $`\mathrm{Spin}(10)`$ minimal $`10_H`$ | $`(10, 48, 45, 0)`$ | $`-122.000`$ | $`-192.417`$ | 202.42 | $`-3.2070`$ | Repulsive ($`G_{\mathrm{ind}} < 0`$) |
| $`\mathrm{Spin}(10)`$ $`10_H + 210_H`$ | $`(220, 48, 45, 0)`$ | $`+88.000`$ | $`+17.583`$ | 202.42 | $`+0.0133`$ | 0.2635 |
| $`\mathrm{Spin}(10)`$ $`10_H + 126_H + 45_H`$ | $`(307, 48, 45, 0)`$ | $`+175.000`$ | $`+104.583`$ | 202.42 | $`+0.0568`$ | 0.1081 |
| $`\mathrm{Spin}(10)`$ $`10_H + 126_H + 210_H`$ | $`(472, 48, 45, 0)`$ | $`+340.000`$ | $`+269.583`$ | 202.42 | $`+0.0952`$ | 0.0673 |

Theorem `thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance` proves that the $`\mathrm{Spin}(10)`$ $`10_H + 126_H + 45_H`$ scalar sector ($`N_0 = 307, \xi = 0`$) stays strictly attractive for every fermionic ratio $`r_f > -127 / 48 \approx -2.6458`$, absorbing the entire repulsive curved-space overlap contribution at $`m_0 = 1.0`$ without introducing any ghosts.

## Three-Simplex $`\Delta_3`$ Interior-Hinge Lorentzian $`\mathrm{SL}(2, \mathbb{C})`$ EPRL Amplitude

Gluing two 4-simplices along one shared tetrahedron leaves every triangle on the boundary. Forming a genuine interior bulk triangle hinge in 4D requires at least three 4-simplices glued around a shared triangle: the $`\Delta_3`$ complex on six vertices $`\{v_0, v_1, v_2, w_0, w_1, w_2\}`$ with 4-simplices $`\sigma_0 = \{v_0, v_1, v_2, w_0, w_1\}`$, $`\sigma_1 = \{v_0, v_1, v_2, w_1, w_2\}`$, and $`\sigma_2 = \{v_0, v_1, v_2, w_2, w_0\}`$.

Theorem `thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit` verifies kernel-decidably over 6-vertex bitmasks that $`\Delta_3`$ has exact $`f`$-vector $`(6, 15, 19, 12, 3)`$, 3 shared interior tetrahedra ($`\tau_{01}, \tau_{12}, \tau_{20}`$), 9 boundary tetrahedra, Euler characteristics $`\chi(\Delta_3) = 1`$ (4-ball) and $`\chi(\partial\Delta_3) = 0`$ ($`S^3`$ boundary), and **exactly one interior bulk triangle $`t_{\mathrm{bulk}} = \{v_0, v_1, v_2\}`$** incident to all 3 4-simplices and 0 boundary tetrahedra (contrasted with 0 interior triangles in two-simplex gluing).

### Exact Isometric Lorentzian Geometry and Signature Distinction

Around an interior triangle `t_bulk`, the orthogonal 2-plane determines the deficit-angle signature:

1. **Spacelike bulk triangle `t_bulk` (2D Minkowski normal plane $`\mathbb{R}^{1,1}`$):** All 12 tetrahedra and all 19 triangles of $`\Delta_3`$ are strictly spacelike, so the standard spacelike-tetrahedron $`\mathrm{SL}(2, \mathbb{C})`$ EPRL vertex amplitude applies directly. Assigning orthogonal interior tetrahedron heights $`(h_1, h_2, h_3) = (0.45, 1.35, 0.90)`$ around the equilateral spacelike triangle `t_bulk` (side `√3`, area $`A_{\mathrm{bulk}} = 3 \sqrt{3} / 4 = 1.299038`$) with $`\sigma_0`$ a thin wedge ($`\Theta_0 = +0.50 > 0`$, opposite outward time orientations) and $`\sigma_1, \sigma_2`$ thick wedges ($`\Theta_1 = \Theta_2 = -0.18 < 0`$, matching outward time orientations) glues all three interior tetrahedra isometrically with edge-length mismatch $`8.88 \times 10^{-16}`$, 3D bivector closure residual $`4.88 \times 10^{-16}`$ across all 15 tetrahedron incidences, Lorentzian Schläfli residual $`1.11 \times 10^{-9}`$, and exact additive bulk boost deficit $`\varepsilon_{\mathrm{bulk}}^{Lor} = \Theta_0 + \Theta_1 + \Theta_2 = +0.14`$ (flat iff $`\Theta_0 = -(\Theta_1 + \Theta_2)`$).
2. **Compact or timelike-hinge counterpart (2D Euclidean normal plane $`\mathbb{R}^2`$):** Around a timelike bulk hinge, the three dihedral angles $`\theta_1, \theta_2, \theta_3 \in (0, \pi)`$ sum to the exact compact deficit $`\varepsilon_{\mathrm{bulk}}^{Euc} = 2 \pi - (\theta_1 + \theta_2 + \theta_3)`$ (tested explicitly at $`\theta = (1.85, 1.92, 2.05)`$, giving $`\varepsilon_{\mathrm{bulk}}^{Euc} = +0.463185 rad`$).

### Coupled Dynamical Bulk-Spin Sum, Non-Factorizability, and Flatness Peak

In each 4-simplex $`\sigma_\alpha`$ ($`\alpha = 0, 1, 2`$), gauge-fixing $`\tau_0`$ to its rest frame ($`g_0 = I`$) yields an exact 4-rapidity BDFGH action $`S^{Lor}_{\sigma_\alpha}(r_1, r_2, r_3, r_4; j_{\mathrm{bulk}}, \lambda_\partial, \gamma)`$ satisfying $`|\mathrm{Re} S(r^*)| < 10^{-12}`$, $`|\mathrm{Im} S(r^*) - \gamma S_{\mathrm{Regge}}| < 10^{-11}`$, 4D gradient stationarity $`\lVert \nabla_r S(r^*) \rVert_\infty = 9.44 \times 10^{-11}`$, and strictly negative-definite 4D real Hessian $`H_{\mathrm{Re}}`$. Integrating each 4-simplex by live 4D eigenbasis Gauss-Legendre quadrature ($`n = 10`$, cross-checked against $`n = 12`$ to $`4.12 \times 10^{-4}`$) and summing dynamically over the shared interior bulk spin `j_bulk` defines the coupled three-simplex amplitude:

```text
A_{Δ₃}(j_∂; γ) = ∑_{j_bulk} (2 j_bulk + 1) · A_{σ₀}(j_bulk, j_{∂,0}; γ) · A_{σ₁}(j_bulk, j_{∂,1}; γ) · A_{σ₂}(j_bulk, j_{∂,2}; γ)
```

Theorem `thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak` proves the exact general $`N`$-spin squared-norm identity:

```text
(∑_k w_k)² − ‖∑_k w_k exp(i γ j_k ε_bulk)‖² = ∑_a ∑_b w_a w_b (1 − cos(γ (j_a − j_b) ε_bulk))
```

This identity proves that the coupled bulk-spin sum hits its global maximum at flat bulk curvature $`\varepsilon_{\mathrm{bulk}} = 0`$, undergoes strict curvature suppression whenever any two positive-weight spins satisfy $`\cos(\gamma (j_a - j_b) \varepsilon_{\mathrm{bulk}}) < 1`$, collapses to $`\varepsilon_{\mathrm{bulk}}`$-independent constancy for Barrett-Crane $`\gamma = 0`$, and strictly fails to factorize into either single-spin or independently-summed simplex products. All non-factorizability ratios below are measure-normalized (13 vs 1 vs $`13^3`$ spin-count multiplicity divided out so all three expectations coincide identically if simplex amplitudes are independent of `j_bulk`):

| Barbero-Immirzi $`\gamma`$ | Measure-Norm NF (vs Frozen) | Measure-Norm NF (vs Indep Sum) | Bulk-`j_bulk` 4D Quadrature Corr (Wrong / Flat) | Coupled $`A_{\Delta_3}(\lambda)`$ 4D Regge Corr (Wrong / Flat) | Flatness Ratio $`\vert A(\pm0.18)\vert / \vert A(0)\vert`$ |
| --- | --- | --- | --- | --- | --- |
| 0.2375 | 0.1034 | 0.9888 | 0.9873 ($`-0.265`$ / $`+0.150`$) | 0.9995 ($`+0.014`$ / $`-0.287`$) | `0.679 / 0.577` |
| 0.5000 | 0.4193 | 0.9954 | 0.9486 ($`+0.054`$ / $`-0.143`$) | 0.9988 ($`+0.074`$ / $`-0.055`$) | `0.100 / 0.080` |
| 1.0000 | 1.2332 | 1.0090 | 0.9888 ($`+0.020`$ / $`+0.239`$) | 0.9982 ($`-0.028`$ / $`-0.259`$) | `0.092 / 0.108` |
| 0.0000 (Barrett-Crane) | Coupled sum real | Real positive | Flat ($`std = 0.0`$) | Flat ($`std = 0.0`$) | Flat (`1.000 / 1.000`) |

Separately from the 4D Lorentzian spin-foam quadrature above, the engine records an auxiliary 1D Gaussian-weighted analytic phase-sum sanity check for the compact timelike-hinge deficit $`\varepsilon_{\mathrm{bulk}}^{Euc} = 2 \pi - (\theta_1 + \theta_2 + \theta_3) = +0.463185 rad`$ ($`r = 0.9997, 0.9991, 0.9952`$ at $`\gamma = 0.2375, 0.5, 1.0`$). This auxiliary check is strictly a 1D analytic phase-sum test and is not a 4D spin-foam quadrature. All four live gravitational mutants (`COGD-MUT-4..7`) perturb the live 4D BDFGH Lorentzian quadrature directly ($`\gamma = 0`$, frozen/factorized `j_bulk`, flipped deficit $`\varepsilon_{\mathrm{bulk}} = -0.14`$, and misaligned bulk-face coherent spinors breaking saddle stationarity).

## Explicit Degree-of-Freedom Disclosure and Open Boundaries

Two physical boundaries are stated plainly:

1. **Curved-space overlap induced gravity:** Single-flavor unitary reflection-positive ghost-free curved-space overlap and finite-$`L_s`$ domain-wall fermions do not produce $`G_{\mathrm{ind}} > 0`$ for minimal-Higgs SM ($`N_0 = 4, \xi = 0`$). Achieving ghost-free $`G_{\mathrm{ind}} > 0`$ on the curved overlap kernel requires multi-species scalar dominance (such as $`\mathrm{Spin}(10)`$ $`N_0 \ge 203`$ at $`\xi = 0`$, staying positive across the physical interior while noting the doubler-edge dip to $`-5.586`$ at $`m_0 = 0.90, r_W = 0.50`$), negative non-minimal Higgs curvature coupling ($`\xi < -2.767`$), or a positive bare Regge gravitational coupling $`\kappa_R > 0`$.
2. **Degrees of freedom in $`\Delta_3`$ Lorentzian EPRL:** Each 4-simplex carries 44 real spin-foam integration degrees of freedom (24 in $`\mathrm{SL}(2, \mathbb{C})^4`$ plus 20 in ten face spinors $`z_{ab} \in CP^1`$). The $`\Delta_3`$ amplitude sums dynamically over the interior bulk spin `j_bulk` with $`(2 j_{\mathrm{bulk}} + 1)`$ measure and integrates the 4 boost rapidities per 4-simplex (12 total, i.e., `4 / 44` real DOF per 4-simplex) via live 4D Gauss-Legendre quadrature, while holding the face spinors $`z_{ab} \in CP^1`$ (20 real DOF), boost directions $`\hat{m}_a \in S^2`$ (8 real DOF), and $`\mathrm{SU}(2)`$ rotations (12 real DOF) fixed to the pure-boost geometric Regge slice, and keeping boundary spins fixed per evaluation. Full unconstrained 4D spin-foam integration over all 44 real DOF per 4-simplex remains open.

## Formal Verification Summary

Four public headline theorems in `code/proof/Vibe/CurvedOverlapGravityAndDelta3EPRL.lean` build cleanly in Lean `4.35.0` with zero errors and zero warnings, paired with `12 / 12` Rust unit tests and `7 / 7` fail-closed TypeScript verification gates (`8 / 8` live perturbed-computation negative-control mutants killed with zero survivors).

| Theorem (`Vibe.CurvedOverlapGravityAndDelta3EPRL`) | Exact Mathematical Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance` | Exact $`N = 4`$ SYM cancellation, bidirectional `N_eff` positivity, repulsive-fermion minimal-Higgs no-go, and $`\mathrm{Spin}(10)`$ / non-minimal $`\xi`$ restoration thresholds | Dynamical selection of scalar sector multiplicity $`N_0`$ or bare Regge coupling $`\kappa_R`$ |
| `thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance` | Ghost-free $`M_{\mathrm{PV}}^2 > 16 / 3`$ ordering on $`D_4`$, sub-cutoff ghost witness at $`M_{\mathrm{PV}} = 2`$, heavy-PV sign invariance of `K_lich`, strict IR upper bound $`< 1 / S^2`$, Möbius squared-radius identity, and polar tanh bounds | Non-perturbative graviton self-energy beyond one-loop heat-kernel expansion |
| `thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit` | Kernel-decidable $`\Delta_3`$ $`f`$-vector $`(6, 15, 19, 12, 3)`$, $`\chi = 1`$, unique interior bulk triangle $`\{0, 1, 2\}`$ vs 0 in 2-simplex gluing, additive compact and Lorentzian deficits, and $`\gamma > 0`$ vs $`\gamma = 0`$ parity | Multi-hinge 4D triangulations and continuum spin-foam renormalization |
| `thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak` | Exact $`N`$-spin squared-norm flatness-peak identity, strict curvature suppression, $`\gamma = 0`$ Barrett-Crane constancy, and strict coupled three-simplex non-factorizability | Full unconstrained 24D $`\mathrm{SL}(2, \mathbb{C})^4`$ and free boundary-spinor integration per 4-simplex |
