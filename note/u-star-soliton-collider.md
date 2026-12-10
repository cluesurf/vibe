# Ab Initio 4D U_* Topological Soliton Collider

## Overview

This module constructs and verifies an ab initio discrete unitary particle collider inside the link-bearing `U_*` lattice gauge-matter framework with zero continuum PDEs and zero PRNGs. Every numerical observable is computed independently in zero-dependency Rust (`code/compute/physics/u-star-soliton-collider-rust/`) and strict TypeScript (`code/compute/physics/u-star-soliton-collider.ts`) to `< 1e-9` cross-language parity, gated by `10/10` live perturbed-computation negative-control mutants in `test/verify/u-star-soliton-collider.ts`, and backed by five constructive Lean `4.35.0` headline theorems (`thm_ussc_*`) in `code/proof/Vibe/UStarSolitonCollider.lean`.

## Exact Cyclotomic Checkpoint

Before floating-point evolution, both implementations verify exact integer `Z[zeta_9][1/6]` arithmetic (polynomial ring modulo `z^6 + z^3 + 1 = 0` with `omega = z^3`) for the canonical `U_*` single-line half-coin `D = (1/2) [[2 + omega, -omega], [-omega, 2 + omega]]` and full coin `C = (1/2) [[1 + omega, 1 - omega], [1 - omega, 1 + omega]]`. Both `D^H D = I_2`, `D^2 = C`, and `C^H C = I_2` hold with zero integer drift.

## Part 1: Moving Gauge-Invariant Z_3 Flux-Loop Solitons and Relativistic Dispersion

### Explicit 243-Dim Kogut-Susskind Meson Gauss Law

On a periodic `3`-site `Z_3` Kogut-Susskind ring carrying a dynamical `+1` quark, a dynamical `-1` antiquark, and three oriented `Z_3` electric-flux links `e_0, e_1, e_2`, the full Hilbert space has dimension `3 * 3 * 3^3 = 243` with a `27`-dimensional physical Gauss-invariant subspace (`div_v(e) = q_v mod 3` at every vertex `v`). All three site-dependent Gauss operators `G_0, G_1, G_2` are nontrivial (`min_v ||G_v - I_243||_F = 22.0454`), pairwise distinct (`min_{u<v} ||G_u - G_v||_F = 22.0454`), and globally neutral (`||G_0 G_1 G_2 - I_243||_F = 9.1169e-15`). Both the sparse Hamiltonian (`max_v ||[H, G_v]||_F = 0.0`) and the full `243 x 243` symmetric Strang-Trotter unitary `U` (`||U^H U - I_243||_F = 2.4786e-14`, `max_v ||[U, G_v]||_F = 0.0`, `10`-beat reversal error `1.3539e-14`) preserve Gauss's law to machine precision. Breaking lockstep flux shifting on a single quark edge preserves unitarity while destroying Gauss commutation (`max_v ||[U_broken, G_v]||_F = 3.0713`, Mutant `M1`).

### Emergent Relativistic Dispersion and Live Wavepackets

In the exact physical Gauss-invariant meson sector `|(x_q, d, w, s_q, s_a)>` on a periodic `L = 36` chain (`15,552` real-space states, `432` states per exact center-of-mass Bloch momentum `K_n = 2 pi n / L` for `n = 0..4`), a chiral quark-antiquark pair coupled by the scalar-confining `Z_3` electric flux string (`g_conf = 0.45`, `m_0 = 0.35`, `v = 0.95`, `r_W = 0.08`, `g_B = 0.12`, `dt = 0.25`) forms a moving bound `Z_3` flux-tube soliton (`93.9%` to `96.2%` internal localization within `|d| <= 2`, unitary eigenstate residuals `<= 2.71e-15`).

| Mode `n` | Momentum `K_n` | Quasienergy `omega(K_n)` | `omega(K_n)^2` | Bloch `v_g = d omega / dK` | Live Wavepacket `v_g` | Bound Prob `P(\|d\| <= 2)` |
| --- | --- | --- | --- | --- | --- | --- |
| `0` | `0.0000` | `1.344753` | `1.808360` | `0.000000` | `0.000000` | `0.9388` |
| `1` | `0.1745` | `1.348683` | `1.818946` | `0.044837` | `0.040943` | `0.9405` |
| `2` | `0.3491` | `1.360257` | `1.850300` | `0.087139` | `0.078436` | `0.9452` |
| `3` | `0.5236` | `1.378777` | `1.901027` | `0.123860` | `0.109252` | `0.9527` |
| `4` | `0.6981` | `1.402943` | `1.968250` | `0.151118` | `0.130247` | `0.9620` |

Linear regression of `omega(K_n)^2` against `K_n^2` yields `m_eff = 1.3451`, `c_eff = 0.5730 < 1`, and **`R^2 = 0.999652`**. Live `10`-beat real-space wavepacket evolution matches `d omega / dK` within `0.0209` across all five momenta with unitarity error `5.7732e-14` and exact backward reversal error `3.9702e-14`. Lifting the composite dispersion onto the 4D `D_4` 24-neighbor lattice versus 4D hypercubic `Z^4` along `(1,0,0,0)`, `(1,1,0,0)/sqrt(2)`, and `(1,1,1,1)/2` cancels `O(k^4)` rotational splitting completely, reducing directional anisotropy by **`720.92x`** at `|k| = 0.25` (`3.0301e-8` on `D_4` vs `2.1844e-5` on `Z^4`), `180.88x` at `|k| = 0.50`, and `80.81x` at `|k| = 0.75`.

### Candid Link-Confinement Threshold Scan

Sweeping `g_conf` from `0.0` to `1.8` on an identical moving compact initial wavepacket (`L_scan = 16`, `T = 26` beats, characteristic collision time `tau_coll = 4.0` beats, survival criterion `tau_life >= 5 tau_coll = 20` beats with `P(|d| <= 2) >= 0.50`) isolates the exact minimal confining coupling **`g_conf_min = 0.30`**:

| `g_conf` | Lifetime `tau_life` (beats) | `tau_life / tau_coll` | Survives `>= 5 tau_coll` | Mean `P(\|d\| <= 2)` | Final `P(\|d\| <= 2)` | Final RMS Width |
| --- | --- | --- | --- | --- | --- | --- |
| `0.00` | `5` | `1.25` | `false` | `0.4075` | `0.3619` | `4.6344` |
| `0.15` | `18` | `4.50` | `false` | `0.6119` | `0.6340` | `3.2278` |
| `0.30` | `26` | `6.50` | `true` | `0.7741` | `0.7770` | `2.6557` |
| `0.50` | `26` | `6.50` | `true` | `0.8769` | `0.8715` | `2.0955` |
| `0.80` | `26` | `6.50` | `true` | `0.9349` | `0.9160` | `1.5706` |
| `1.20` | `26` | `6.50` | `true` | `0.9701` | `0.9602` | `1.1774` |
| `1.80` | `26` | `6.50` | `true` | `0.9212` | `0.8978` | `1.4671` |

Candid Tier C result: at `g_conf = 0.0` (unmodified bare 0-link `U_0`), quark and antiquark separate ballistically within `5` beats (`1.25 tau_coll`) and fail to form a long-lived moving soliton. Sustained moving solitons require link confinement at or above `g_conf_min = 0.30`.

## Part 2: Live 2-Soliton Unitary Scattering Collider

We collide two moving chiral `U_*` flux-loop solitons (`theta_m = 0.55`, threshold `2 theta_m = 1.10`) under the exact discrete unitary `U_2body = D_int(r) (U_1 (x) U_1)` where `D_int` applies the local `Z_3` flux-overlap mass shift `C(delta_th) (x) C(delta_th)` on overlapping loops (`m in {-1, 0, +1}`). Opposite-orientation flux loops cancel shared electric links (`1 + 2 = 0 mod 3`, local mass defect `[-0.08, -0.50, -0.08]`), whereas same-orientation flux loops crowd shared links (`1 + 1 = 2 mod 3`, repulsive mass barrier `[+0.20, +0.34, +0.20]`).

Using the exact `2 x 2` Redheffer-Schur transfer-matrix reduction across `8` relative momenta `p in [0.20, 1.18]` and impact parameters `b in {0, 1, 2}`:

- Exact 2-body S-matrix unitarity: `max ||S^H S - I_2||_F = 6.6594e-15`.
- Exact probability conservation: `max ||S_11|^2 + |S_21|^2 - 1| = 3.1086e-15`.
- Exact multi-channel optical theorem: `max |2 Im(f_fwd) - (|t - 1|^2 + |r|^2)| = 2.6645e-15`.
- Separated impact-parameter control (`b = 2` at `p_ref = 0.34`): `|t|^2 = 1.000000000000001`, `delta_even = 4.8154e-17`.
- Grazing impact parameter (`b = 1` at `p_ref = 0.34`): `|t|^2 = 0.7511`.
- Exact `64 x 64` relative-sector bound-molecule spectrum: opposite-orientation supports a genuine normalizable 2-loop bound molecule strictly inside the mass gap at **`E_mol = 0.8933 < 1.10`** (`E_bind = 0.2067`, residual `2.0347e-16`, `93.21%` localized within `|m| <= 2`), whereas same-orientation has **zero** bound states in the mass gap.
- Live `L_s = 32` (`4,096`-dim, `T = 25` beats) real-space unitary collisions (`unitarity_max_err <= 1.3767e-14`, `reversal_err <= 6.2353e-15`): at `p_ref = 0.34`, opposite-orientation transmits `0.5199` vs `0.2362` for repulsive same-orientation (**`2.201x`** transmission contrast, while same-orientation reflects `0.7506`). In the live bound-molecule trapping test initialized at coalescence (`r = 0`), late-time molecule retention `P(|r| <= 2)` stays at **`0.7158`** for opposite-orientation versus **`0.2808`** for repulsive same-orientation (**`2.549x`** trapping contrast) and `0.3338` for the free control.

## Part 3: Live Adiabatic Topological Spin-Statistics Exchange Braiding

We construct all `24` unit Hurwitz quaternions of `2T = SL(2, 3)` and verify both the `2`-dimensional spinor representation `rho_2 : 2T -> SU(2)` (`576/576` homomorphism error `0.0`, `rho_2(-1) = -I_2` error `0.0`) and the `3`-dimensional integer-spin adjoint representation `rho_3 : 2T -> SO(3)` (`576/576` homomorphism error `0.0`, `rho_3(-1) = +I_3` error `0.0`). On the `4`-vertex T-junction braiding graph (`12` hard-core ordered pairs, `48`-dim spinor space and `108`-dim boson space), two identical composites are adiabatically exchanged via `6` local bond ramps (`240` smooth `C^4` discrete local unitary steps per hop, `1,440` unitary ticks total per braid) carrying the particle-label-symmetric `2T` flux connection whose closed exchange holonomy is the exact commutator `j^-1 i^-1 j i = -1 in Z(2T)`. Dividing by the matched `6`-hop (`1,440`-step) no-exchange reference control cancels single-particle dynamical phases to machine precision:

| Braid Sector (`1,440` local unitary steps) | Adiabatic Fidelity | Unitarity Error | Reversal Error | Exchange Ratio `z_exch / z_ref` | Exchange Phase (rad) | Error vs Target | Double Exchange `Re` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `2T` Spinor Composite (`rho_2`) | `0.999999999999937` | `6.9278e-14` | `6.8788e-14` | `-1.000000000000009 + 1.35e-14 i` | `3.141592653589780` (`pi`) | `1.3323e-14` | `+1.000000000000075` |
| Integer-Spin `Z_3` Boson (`rho_3`) | `0.999999999999941` | `6.7724e-14` | `6.0675e-14` | `+1.000000000000014 + 2.15e-14 i` | `2.1538e-14` (`0`) | `2.1538e-14` | `+1.000000000000090` |
| Broken-Flux Spinor Control (`g = 1`) | `0.999999999999937` | `6.9278e-14` | `6.8788e-14` | `+1.000000000000014 + 2.15e-14 i` | `2.1538e-14` (`0`) | `3.14159265358977` | `+1.000000000000090` |

## Part 4: Formal Lean 4.35.0 Theorems and Scope Boundaries

`code/proof/Vibe/UStarSolitonCollider.lean` compiles cleanly under Lean `4.35.0` with `0` sorry, `0` custom axioms, `0` `native_decide`, `0` `classical`, and `0` warnings across five public headline theorems:

1. `thm_ussc_gauss_law_commutation_and_soliton_charge_conservation`
2. `thm_ussc_two_body_unitary_smatrix_optical_theorem`
3. `thm_ussc_relativistic_dispersion_group_velocity_bound`
4. `thm_ussc_2t_spinor_vs_boson_exchange_phase_dichotomy`
5. `thm_ussc_tier_c_bare_u0_dispersion_and_4d_continuum_boundary`

Scope boundary: this module proves discrete lattice soliton kinematics, exact 2-body unitary scattering conservation, and live adiabatic `2T` spin-statistics exchange on finite lattices (`L <= 36`, `L_s = 32`, `4`-vertex T-junction). It does not claim to derive infinite-volume 3+1D continuum QCD hadron cross-sections or bare 0-link confinement without `g_conf >= 0.30`.
