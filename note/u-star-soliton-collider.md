# Ab Initio 4D U_* Topological Soliton Collider

## Overview

This module constructs and verifies a discrete unitary particle collider inside the link-bearing $`U_*`$ lattice gauge-matter framework with zero continuum PDEs and zero PRNGs. Every numerical observable is computed independently in deterministic pure-Rust (`code/compute/physics/u-star-soliton-collider-rust/`, backed by `base`, `num-complex`, and `serde_json`) and strict TypeScript (`code/compute/physics/u-star-soliton-collider.ts`) to $`< 1 \times 10^{-9}`$ cross-language parity, gated by 10/10 live perturbed-computation negative-control mutants in `test/verify/u-star-soliton-collider.ts`, and backed by five constructive Lean `4.35.0` headline theorems (`thm_ussc_*`) in `code/proof/Vibe/UStarSolitonCollider.lean`.

Three explicit structural reductions keep every sector exact and inspectable: Part 1 solves the 1D $`Z_3`$ Kogut-Susskind meson+link chain and compares 4D $`D_4`$ versus $`Z^4`$ isotropy via an analytic 4D lift of the fitted 1D $`(m_{\mathrm{eff}}, c_{\mathrm{eff}})`$ parameters, Part 2 collides reduced 1D 2-component chiral walkers coupled by prescribed 3-site channel potentials ($`impact_b`$ selects the channel slice), and Part 3 braids two identical composites on a 4-vertex T-junction carrying an explicitly prescribed configuration-space $`2T = \mathrm{SL}(2, 3)`$ gauge connection.

## Exact Cyclotomic Checkpoint

Before floating-point evolution, both implementations verify exact integer $`Z[zeta_9][1/6]`$ arithmetic (polynomial ring modulo $`z^6 + z^3 + 1 = 0`$ with $`omega = z^3`$) for the canonical $`U_*`$ single-line half-coin $`D = (1/2) [[2 + omega, -omega], [-omega, 2 + omega]]`$ and full coin $`C = (1/2) [[1 + omega, 1 - omega], [1 - omega, 1 + omega]]`$. All three identities $`D^H D = I_2`$, $`D^2 = C`$, and $`C^H C = I_2`$ hold with zero integer drift.

## Part 1: Moving Gauge-Invariant Z_3 Flux-Loop Solitons and Relativistic Dispersion

### Explicit 243-Dim Kogut-Susskind Meson Gauss Law

On a periodic 3-site $`Z_3`$ Kogut-Susskind ring carrying a dynamical $`+1`$ quark, a dynamical $`-1`$ antiquark, and three oriented $`Z_3`$ electric-flux links $`e_0, e_1, e_2`$, the full Hilbert space has dimension $`3 * 3 * 3^3 = 243`$ with a 27-dimensional physical Gauss-invariant subspace ($`div_v(e) = q_v mod 3`$ at every vertex $`v`$). All three site-dependent Gauss operators $`G_0, G_1, G_2`$ are nontrivial (`min_v ||G_v - I_243||_F = 22.0454`), pairwise distinct (`min_{u<v} ||G_u - G_v||_F = 22.0454`), and globally neutral (`||G_0 G_1 G_2 - I_243||_F = 9.1169e-15`). Both the sparse Hamiltonian (`max_v ||[H, G_v]||_F = 0.0`) and the full `243 x 243` symmetric Strang-Trotter unitary $`U`$ (`||U^H U - I_243||_F = 2.4786e-14`, `max_v ||[U, G_v]||_F = 0.0`, 10-beat reversal error $`1.3539 \times 10^{-14}`$) preserve Gauss's law to machine precision. Breaking lockstep flux shifting on a single quark edge preserves unitarity while destroying Gauss commutation (`max_v ||[U_broken, G_v]||_F = 3.0713`, Mutant `M1`).

### Emergent Relativistic Dispersion and Live Wavepackets

In the exact physical Gauss-invariant meson sector $`|(x_q, d, w, s_q, s_a)>`$ on a periodic $`L = 36`$ 1D chain (15,552 real-space states, 432 states per exact center-of-mass Bloch momentum $`K_n = 2 pi n / L`$ for $`n = 0\text{–}4`$), a chiral quark-antiquark pair coupled by the scalar-confining $`Z_3`$ electric flux string ($`g_{\mathrm{conf}} = 0.45`$, $`m_0 = 0.35`$, $`v = 0.95`$, $`r_W = 0.08`$, $`g_B = 0.12`$, evolved with 4 symmetric Strang-Trotter substeps of $`dt = 0.25`$ per unit beat $`T_{\mathrm{beat}} = 1.0`$) forms a moving bound $`Z_3`$ flux-tube soliton (93.9% to 96.2% internal localization within $`|d| \le 2`$, unitary eigenstate residuals $`\le 2.71 \times 10^{-15}`$).

| Mode $`n`$ | Momentum $`K_n`$ | Quasienergy $`omega(K_n)`$ | $`omega(K_n)^2`$ | Bloch $`v_g = d omega / dK`$ | Live Wavepacket $`v_g`$ | Bound Prob $`P(\Vert d\Vert \le 2)`$ |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0.0000 | 1.344753 | 1.808360 | 0.000000 | 0.000000 | 0.9388 |
| 1 | 0.1745 | 1.348683 | 1.818946 | 0.044837 | 0.043884 | 0.9405 |
| 2 | 0.3491 | 1.360257 | 1.850300 | 0.087139 | 0.084275 | 0.9452 |
| 3 | 0.5236 | 1.378777 | 1.901027 | 0.123860 | 0.117987 | 0.9527 |
| 4 | 0.6981 | 1.402943 | 1.968250 | 0.151118 | 0.141752 | 0.9620 |

Linear regression of $`omega(K_n)^2`$ against $`K_n^2`$ yields $`m_{\mathrm{eff}} = 1.3451`$, $`c_{\mathrm{eff}} = 0.5730 < 1`$, and **$`R^2 = 0.999652`$**. Live 10-beat real-space wavepacket evolution (centered on exact center-of-mass $`x_{\mathrm{cm}} = x_q + d/2`$ with Gaussian envelope width $`sigma_x = 3.5`$) matches exact unitary Hellmann-Feynman `d omega / dK` within **0.009366** across all five momenta with unitarity error $`5.5511 \times 10^{-14}`$ and exact backward reversal error $`3.9140 \times 10^{-14}`$. Performing an analytic 4D lift of these fitted 1D $`(m_{\mathrm{eff}}, c_{\mathrm{eff}})`$ parameters onto the 4D $`D_4`$ 24-neighbor lattice versus 4D hypercubic $`Z^4`$ along $`(1,0,0,0)`$, `(1,1,0,0)/sqrt(2)`, and `(1,1,1,1)/2` cancels $`O(k^4)`$ rotational splitting completely, reducing directional anisotropy by **`720.92x`** at $`|k| = 0.25`$ ($`3.0301 \times 10^{-8}`$ on $`D_4`$ vs $`2.1844 \times 10^{-5}`$ on $`Z^4`$), `180.88x` at $`|k| = 0.50`$, and `80.81x` at $`|k| = 0.75`$.

### Candid Link-Confinement Threshold Scan

We compute the characteristic single-soliton crossing time directly from the measured launch group velocity with zero artificial floor, $`tau_{\mathrm{coll}} = 1 / |v_g(K_4)| = 1 / 0.151118 = 6.6174`$ beats ($`5 tau_{\mathrm{coll}} = 33.0868`$ beats). Sweeping `g_conf` from 0.0 to 1.8 on an identical moving compact initial wavepacket ($`L_{\mathrm{scan}} = 16`$, $`T = 40`$ beats, survival criterion $`tau_{\mathrm{life}} \ge 5 tau_{\mathrm{coll}}`$ with $`P(|d| \le 2) \ge 0.50`$) isolates the exact minimal confining coupling **$`g_{\mathrm{conf},\mathrm{min}} = 0.30`$**:

| `g_conf` | Lifetime `tau_life` (beats) | $`tau_{\mathrm{life}} / tau_{\mathrm{coll}}`$ | Survives $`\ge 5 tau_{\mathrm{coll}}`$ | Mean $`P(\Vert d\Vert \le 2)`$ | Final $`P(\Vert d\Vert \le 2)`$ | Final RMS Width |
| --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 5 | 0.76 | `false` | 0.3849 | 0.3332 | 4.6128 |
| 0.15 | 18 | 2.72 | `false` | 0.6056 | 0.5800 | 3.3813 |
| 0.30 | 40 | 6.04 | `true` | 0.7713 | 0.7409 | 2.6350 |
| 0.50 | 40 | 6.04 | `true` | 0.8696 | 0.8574 | 2.0858 |
| 0.80 | 40 | 6.04 | `true` | 0.9316 | 0.9293 | 1.5715 |
| 1.20 | 40 | 6.04 | `true` | 0.9673 | 0.9612 | 1.1370 |
| 1.80 | 40 | 6.04 | `true` | 0.9104 | 0.8970 | 1.4947 |

Candid Tier C result: at $`g_{\mathrm{conf}} = 0.0`$ (unmodified bare 0-link $`U_0`$), quark and antiquark separate ballistically within 5 beats ($`0.76 tau_{\mathrm{coll}}`$), and at sub-threshold $`g_{\mathrm{conf}} = 0.15`$ localization fails at 18 beats ($`2.72 tau_{\mathrm{coll}}`$). Sustained moving solitons require link confinement at or above $`g_{\mathrm{conf},\mathrm{min}} = 0.30`$.

## Part 2: Reduced 1D 2-Soliton Unitary Scattering Collider

In a reduced 1D 2-component chiral walker sector ($`theta_m = 0.55`$, two-particle threshold $`2 theta_m = 1.10`$), we collide two moving solitons under the exact discrete unitary $`U_{\mathrm{2body}} = D_{\mathrm{int}}(r) (U_1 (x) U_1)`$ where `D_int` applies a prescribed 3-site channel potential $`C(delta_{\mathrm{th}}) (x) C(delta_{\mathrm{th}})`$ on `m in {-1, 0, +1}` selected by $`impact_b`$ and flux orientation. Opposite-orientation flux overlap models shared-link cancellation (`[-0.08, -0.50, -0.08]` at $`b = 0`$), whereas same-orientation flux overlap models repulsive crowding (`[+0.20, +0.34, +0.20]` at $`b = 0`$).

Using the exact `2 x 2` Redheffer-Schur transfer-matrix reduction across 8 relative momenta `p in [0.20, 1.18]` and channel slices `b in {0, 1, 2}`:

- Exact 2-body S-matrix unitarity: `max ||S^H S - I_2||_F = 6.6594e-15` (injecting a physical non-Hermitian absorptive optical potential $`gamma_{\mathrm{loss}} = 0.15`$ inside the core Schur block breaks unitarity and the optical theorem cleanly, Mutant `M4`).
- Exact probability conservation: `max ||S_11|^2 + |S_21|^2 - 1| = 3.1086e-15`.
- Exact multi-channel optical theorem: $`\max |2 \mathrm{Im}(f_{\mathrm{fwd}}) - (|t - 1|^2 + |r|^2)| = 2.6645 \times 10^{-15}`$.
- Separated channel control ($`b = 2`$ at $`p_{\mathrm{ref}} = 0.62`$): $`|t|^2 = 0.9999999999999996`$, $`delta_{\mathrm{even}} = -4.2811 \times 10^{-17}`$.
- Grazing channel ($`b = 1`$ at $`p_{\mathrm{ref}} = 0.62`$): $`|t|^2 = 0.9247`$.
- Exact `64 x 64` relative-sector bound-molecule spectrum: opposite-orientation supports a genuine normalizable 2-loop bound molecule strictly inside the mass gap at **$`E_{\mathrm{mol}} = 0.8933 < 1.10`$** ($`E_{\mathrm{bind}} = 0.2067`$, residual $`2.0347 \times 10^{-16}`$, 93.21% localized within $`|m| \le 2`$), whereas same-orientation has **zero** bound states in the mass gap.
- Live $`L_s = 64`$ (16,384-dim, $`T = 23`$ beats) real-space unitary collisions (`unitarity_max_err <= 2.4536e-14`, $`reversal_{\mathrm{err}} \le 6.0409 \times 10^{-15}`$) initialized from pure positive-energy momentum-space wavepackets ($`p_{\mathrm{ref}} = 0.62`$, $`sigma_q = 0.42`$, $`r_0 = -16`$, zero negative-energy $`u_-`$ contamination): the free $`b = 2`$ negative control transmits **0.9905** ($`> 0.95`$) with only **0.00493** ($`< 0.02`$) spurious reflection. Under interaction, opposite-orientation transmits **0.9569** (tracking exact S-matrix $`|t(0.62)|^2 = 0.9817`$ across the packet band) versus 0.2857 for repulsive same-orientation (**`3.350x`** transmission contrast, while same-orientation reflects **0.7120**). In the live bound-molecule trapping test initialized at coalescence ($`r = 0`$), late-time molecule retention $`P(|r| \le 2)`$ stays at **0.6643** for opposite-orientation versus **0.1288** for repulsive same-orientation (**`5.159x`** trapping contrast) and 0.2576 for the free control.

## Part 3: Live Adiabatic Topological Spin-Statistics Exchange Braiding

We construct all 24 unit Hurwitz quaternions of $`2T = \mathrm{SL}(2, 3)`$ and verify both the 2-dimensional spinor representation `rho_2 : 2T -> SU(2)` (576/576 homomorphism error 0.0, $`rho_2(-1) = -I_2`$ error 0.0) and the 3-dimensional integer-spin adjoint representation `rho_3 : 2T -> SO(3)` factoring through $`A_4 = 2T/\{+-1\}`$ (576/576 homomorphism error 0.0, $`rho_3(-1) = +I_3`$ error 0.0). On the 4-vertex T-junction braiding graph (12 hard-core ordered pairs, 48-dim spinor space and 108-dim adjoint boson space), two identical composites are adiabatically exchanged via 6 local bond ramps (240 smooth $`C^4`$ discrete local unitary steps per hop, 1,440 unitary ticks total per braid) under an explicitly prescribed particle-label-symmetric $`2T`$ configuration-space gauge connection whose closed exchange holonomy is the exact commutator $`j^-1 i^-1 j i = -1 in Z(2T)`$. Dividing by the matched 6-hop (1,440-step) no-exchange reference control cancels single-particle dynamical phases to machine precision:

| Braid Sector (1,440 local unitary steps) | Adiabatic Fidelity | Unitarity Error | Reversal Error | Exchange Ratio $`z_{\mathrm{exch}} / z_{\mathrm{ref}}`$ | Exchange Phase (rad) | Error vs Target | Double Exchange `Re` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`2T`$ Spinor Composite ($`rho_2`$) | 0.999999999999937 | $`6.9278 \times 10^{-14}`$ | $`6.8788 \times 10^{-14}`$ | `-1.000000000000009 + 1.35e-14 i` | 3.141592653589780 (`pi`) | $`1.3323 \times 10^{-14}`$ | $`+1.000000000000075`$ |
| Integer-Spin Adjoint Boson ($`rho_3`$, $`A_4 = 2T/\{+-1\}`$) | 0.999999999999941 | $`6.7724 \times 10^{-14}`$ | $`6.0675 \times 10^{-14}`$ | `+1.000000000000014 + 2.15e-14 i` | $`2.1538 \times 10^{-14}`$ (0) | $`2.1538 \times 10^{-14}`$ | $`+1.000000000000090`$ |
| Broken-Flux Spinor Control ($`g = 1`$) | 0.999999999999941 | $`6.7724 \times 10^{-14}`$ | $`6.0675 \times 10^{-14}`$ | `+1.000000000000014 + 2.15e-14 i` | $`2.1538 \times 10^{-14}`$ (0) | $`2.1538 \times 10^{-14}`$ | $`+1.000000000000090`$ |

Row 3 is populated verbatim from the serialized `broken_flux_spinor_braid` control struct ($`target = 0`$, separating by `pi` from the fermionic target `pi`), and an active structural edge-sign flip on T-junction bond $`(0, 2, 1)`$ likewise cancels the $`-1`$ holonomy to $`+1`$ (Mutant `M9`).

## Part 4: Formal Lean 4.35.0 Theorems and Scope Boundaries

`code/proof/Vibe/UStarSolitonCollider.lean` compiles cleanly under Lean `4.35.0` with 0 sorry, 0 custom axioms, 0 `native_decide`, 0 `classical`, and 0 warnings across five public headline theorems:

1. `thm_ussc_gauss_law_commutation_and_soliton_charge_conservation`
2. `thm_ussc_two_body_unitary_smatrix_optical_theorem`
3. `thm_ussc_relativistic_dispersion_group_velocity_bound`
4. `thm_ussc_2t_spinor_vs_boson_exchange_phase_dichotomy`
5. `thm_ussc_tier_c_bare_u0_dispersion_and_4d_continuum_boundary`

Scope boundary: this module proves discrete lattice soliton kinematics on a 1D $`Z_3`$ Kogut-Susskind chain ($`L = 36`$) paired with an analytic 4D $`D_4`$ vs $`Z^4`$ isotropy lift, exact 2-body unitary scattering conservation and live positive-energy wavepacket collisions in a reduced 1D 2-component chiral walker with prescribed 3-site channel potentials ($`L_s = 64`$), and live adiabatic $`2T`$ spinor versus $`A_4 = 2T/\{+-1\}`$ adjoint boson exchange under an explicitly prescribed 4-vertex T-junction gauge connection. It does not claim full dynamical 4D two-soliton scattering, dynamical emergence of the T-junction connection from 4D plaquettes, infinite-volume 3+1D continuum QCD hadron cross-sections, or bare 0-link confinement without $`g_{\mathrm{conf}} \ge 0.30`$.
