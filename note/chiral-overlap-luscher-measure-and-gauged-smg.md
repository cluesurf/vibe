# Four-Dimensional Overlap Index Luscher Measure Curvature and Gauged Chiral SMG

Non-perturbative four-dimensional chiral lattice gauge theory faces three coupled structural obstructions: exact lattice chirality with integer topological zero-mode counting, exact cancellation of the chiral fermion measure Berry curvature for anomaly-free representations against non-zero obstruction for anomalous representations, and simultaneous dynamical gauging of mirror-fermion Symmetric Mass Generation (SMG) without triggering a sign problem or collapsing into a Golterman-Shamir Higgs phase.

This module implements and verifies all three finite-volume pillars live in a zero-dependency Rust engine (`code/compute/physics/chiral-overlap-luscher-smg-rust/src/main.rs`, `4.52 s` full and `1.05 s` smoke), cross-checked to `< 1e-9` against an independent strict TypeScript engine (`code/physics/chiral-overlap-luscher-measure-and-gauged-smg.ts`), paired with five constructive Lean `4.35.0` theorems (`code/proof/Vibe/ChiralOverlapLuscherAndGaugedSMG.lean`) and a fail-closed five-gate verification suite (`test/verify/chiral-overlap-luscher-measure-and-gauged-smg.ts`, killing `10 / 10` live perturbed-computation negative-control mutants with zero survivors). Overlap and Luscher curvature calculations use zero random numbers, and simultaneously dynamically gauged HMC chains use an explicit fixed-seed 64-bit `SplitMix64` stream with Box-Muller momentum refreshment.

**Epistemic Classification (Tier C Finite-Volume Scope):** This module verifies live finite-volume 4D `D_4` Neuberger overlap Ginsparg-Wilson identities and integer Atiyah-Singer indices (`Q_top in {-1, 0, +1}` for `U(1)` and `{-2, 0, +2}` for gauge-rotated perturbed `SU(2)`), live Luscher Berry curvature cancellation for 2D `3-4-5-0` and the 4D 16-Weyl Standard Model hypercharge representation contrasted with anomalous Weyl obstructions, and live simultaneously dynamically gauged `SU(2)` link plus fermion plus `Spin(7)` rotor unquenched SMG HMC contrasted with Golterman-Shamir broken-phase controls. It does **not** prove the infinite-volume (`L -> infinity`) or continuum (`a -> 0+`) existence of 3+1D non-Abelian chiral lattice gauge theory, nor does it construct a local infinite-volume non-Abelian Luscher gauge measure current, which remains explicitly open.

## Live Four-Dimensional Overlap Operator and Atiyah-Singer Index

On the 4D `D_4` checkerboard sublattice of a periodic `4 x 2 x 4 x 2` torus (`32` sites, `24` nearest-neighbor roots `e in Phi(D_4)` with `||e||^2 = 2`), each diagonal `D_4` parallel transporter `U(x, x + e)` is constructed as the symmetrized polar projection of the two shortest two-step L-paths on the ambient torus, guaranteeing `U(x + e, x) = U(x, x + e)^dag` identically. With Euclidean chiral gamma matrices `gamma_0, ..., gamma_3` and `gamma_5 = gamma_0 gamma_1 gamma_2 gamma_3 = diag(+1, +1, -1, -1)`, the `D_4` Wilson-Dirac kernel `H_W(U) = gamma_5 (D_W(U) - m_0 I)` (`r = 1.0, m_0 = 1.0`, `dim = 128` for `U(1)` and `dim = 256` for `SU(2)`) is strictly Hermitian.

Exact Hermitian Jacobi eigendecomposition yields the matrix sign `S = sgn(H_W(U))`, the Neuberger overlap operator `D_ov(U) = (1 / a)(I + gamma_5 S)` (`a = 1.0`), and Luscher's modified chiral generator `gamma_hat_5 = gamma_5 (I - a D_ov) = -S` (`thm_colg_overlap_ginsparg_wilson_and_luscher_chiral_algebra`). The Atiyah-Singer index is evaluated both by the exact Luscher trace `ind(D_ov) = Tr(P_hat_+ - P_+) = (1 / 2) Tr(gamma_hat_5 - gamma_5)` (`thm_colg_atiyah_singer_index_trace_and_mode_pairing`) and by direct chiral counting `n_+ - n_-` of zero singular values of `D_ov^dag D_ov`. On constant-flux instanton backgrounds with quantized fluxes `(m_01, m_23)`, the Euclidean index obeys `ind(D_ov) = Q_top = -m_01 m_23` for `U(1)` and `-2 m_01 m_23` for fundamental `SU(2)` doublets:

| Live 4D `D_4` Background (`results-full.json`) | Group | Dim | `Q_top` | `min \|lambda(H_W)\|` | `gamma_5`-Herm Err | GW Err | `gamma_hat_5^2` Err | Mod Chiral Err | Trace Index | `(n_+, n_-)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `d4_u1_q_plus1` (`m_01=1, m_23=-1`) | `U(1)` | `128` | `+1` | `0.3506` | `0.00e+0` | `6.57e-14` | `6.31e-14` | `6.24e-14` | `+1.000000000000037` | `(1, 0)` |
| `d4_u1_q_minus1` (`m_01=1, m_23=+1`) | `U(1)` | `128` | `-1` | `0.3506` | `0.00e+0` | `6.57e-14` | `6.28e-14` | `6.35e-14` | `-1.000000000000012` | `(0, 1)` |
| `d4_u1_q_zero` (`m_01=0, m_23=0`) | `U(1)` | `128` | `0` | `1.0000` | `0.00e+0` | `1.19e-13` | `1.17e-13` | `1.17e-13` | `-3.39e-14` | `(1, 1)` |
| `d4_u1_q_plus1_perturbed` (smooth `0.12`) | `U(1)` | `128` | `+1` | `0.3756` | `0.00e+0` | `6.00e-14` | `5.93e-14` | `6.04e-14` | `+1.000000000000025` | `(1, 0)` |
| `d4_su2_q_plus2_gauged` (gauge + `0.08` pert) | `SU(2)` | `256` | `+2` | `0.3203` | `0.00e+0` | `1.15e-13` | `1.18e-13` | `1.19e-13` | `+2.000000000000216` | `(2, 0)` |
| `d4_su2_q_minus2_gauged` (gauge + `0.08` pert) | `SU(2)` | `256` | `-2` | `0.3415` | `0.00e+0` | `1.15e-13` | `1.14e-13` | `1.15e-13` | `-2.000000000000207` | `(0, 2)` |
| `d4_su2_q_zero_gauged` (gauge + `0.08` pert) | `SU(2)` | `256` | `0` | `0.9055` | `0.00e+0` | `1.19e-13` | `1.19e-13` | `1.19e-13` | `-1.28e-13` | `(0, 0)` |

Every single Ginsparg-Wilson, `gamma_5`-Hermiticity, `gamma_hat_5^2 = I`, and modified chirality residual sits at `<= 1.19e-13` (more than an order of magnitude below `1e-12`), and both smooth `U(1)` deformations and random local `SU(2)` gauge rotations plus smooth non-Abelian perturbations preserve the exact integer index without dislocation.

## Live Luscher Chiral Measure Berry Curvature and Anomaly Cancellation

From the live overlap projector `P_hat_+(U) = (1 / 2)(I + gamma_hat_5(U))` (and `P_hat_-(U) = I - P_hat_+(U)` for opposite chirality), we compute the exact Luscher measure Berry curvature `F_{st} = i Tr(P_hat_+ [d_s P_hat_+, d_t P_hat_+])` across a two-parameter gauge-orbit and physical-field plane `(s, t)` via exact Daleckii-Krein spectral perturbation of `sgn(H_W)` (`thm_colg_luscher_berry_curvature_antisymmetry_reality_and_anomaly_cancellation`), cross-checked directly against the closed-plaquette Bargmann Wilson-loop phase `-Phi_sq(delta) / delta^2` at `delta = 1e-3`.

In 2D (`6 x 6`, `dim = 72`), the flat-background gauge-orbit curvature is purely quadratic in charge (`sum chi_i q_i^2`). In 4D on the live `4 x 2 x 4 x 2` `D_4` torus (`dim = 128`) with smooth periodic background `A_3(x) = eps sin(2 pi x_2 / L_2)`, physical variation `dA_1(x) = t sin(2 pi x_0 / L_0)`, and gauge orbit `alpha(x) = cos(2 pi x_0 / L_0) cos(2 pi x_2 / L_2)`, the leading anomaly cocycle `A_4 = d F_{st} / d eps|_{eps=0}` scales strictly as `sum chi_i Y_i^3` while finite-field `eps = 0.05` exposes the expected cohomologically trivial `O(eps^5)` local lattice artifact:

| Chiral Representation (`results-full.json`) | Dim | Anomaly Sum | Finite `F_{st}` (`eps=0.05` in 4D) | Exact Cocycle `A_d` | Bargmann Plaquette Curv | Bargmann Rel Err | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `2d_3450_anomaly_free` (`L:3,4 R:5,0`) | `2` | `0` | `5.97e-13` | `5.97e-13` | `-7.72e-5` | `7.72e-5` | Cancelled |
| `2d_single_weyl_anomalous` (`L:1`) | `2` | `+1` | `-2.429024` | `-2.429024` | `-2.429024` | `1.11e-7` | Obstructed |
| `2d_3440_anomalous` (`L:3,4 R:4,0`) | `2` | `+9` | `-21.861220` | `-21.861220` | `-21.861198` | `9.93e-7` | Obstructed |
| `2d_vector_dirac_pair` (`L:1 R:1`) | `2` | `0` | `1.47e-14` | `1.47e-14` | `-4.44e-10` | `4.44e-10` | Cancelled |
| `4d_sm16_anomaly_free` (`Y:+1/6^6,-2/3^3,+1/3^3,-1/2^2,+1,0`) | `4` | `0` | `6.11e-6` | `-9.03e-14` | `6.11e-6` | `2.56e-4` | Cancelled |
| `4d_sm15_anomalous_missing_eR` (omit `e_R^+`) | `4` | `-216` (`6Y`) | `+3.051867e-2` | `+0.610471` | `+3.051867e-2` | `4.16e-8` | Obstructed |
| `4d_single_weyl_anomalous` (`Y=+1`) | `4` | `+1` | `-3.051256e-2` | `-0.610471` | `-3.051256e-2` | `9.28e-8` | Obstructed |
| `4d_vector_dirac_pair` (`L:+1 R:+1`) | `4` | `0` | `4.27e-16` | `2.75e-13` | `0.00e+0` | `4.27e-16` | Cancelled |

The 4D 16-Weyl Standard Model hypercharge anomaly cocycle cancels to `|-9.03e-14|` versus `+0.610471` for the anomalous 15-Weyl control missing `e_R^+`, a suppression factor of `6.76 x 10^12`, while at finite field `eps = 0.05` the residual local `O(eps^5)` lattice artifact (`6.11e-6`) is already `5.00 x 10^3` smaller than the anomalous obstruction (`3.05e-2`) and agrees with the closed-plaquette Bargmann phase to `4.16e-8` relative error on the anomalous set.

## Simultaneously Dynamically Gauged SU(2) and Spin(7) Unquenched Chiral SMG HMC

We simulate the simultaneously dynamically gauged `SU(2)` link plus staggered/mirror fermion plus `Spin(7)` `S^7` Yukawa rotor theory on `4 x 4` (2D) and `2 x 2 x 2` (3D) lattices at finite gauge coupling `beta_g = 2.0` across `g in {0.0, 0.5, 1.5, 2.5, 3.0}`. Every HMC trajectory simultaneously evolves `SU(2)` gauge links and `S^7` rotors under exact geodesic Velocity-Verlet leapfrog (`thm_colg_gauged_symplectic_hmc_reversibility_and_smg_bilinear_protection`) with analytic gauge and rotor forces from `-log det M(U, phi)`.

Pre-sweep integrity audits on `4 x 4` verify analytic-vs-central-FD gauge force relative error `4.54e-8`, rotor force relative error `1.01e-8`, exact forward-backward reversibility `3.89e-16` (`|Delta H| = 1.42e-14`), and exact even-odd Schur vs dense LU determinant parity `9.59e-16`. Across all `17` HMC ensembles (`N_meas = 64` each, acceptance `91.4%` to `97.7%`), exact `SU(2)` Kramers pairing (`thm_colg_gauged_su2_kramers_positivity_and_wilson_plaquette_invariance`) holds live on every measurement (`0` negative determinants, max `|sin(arg det M)| = 8.42e-13`):

| Ensemble (`beta_g = 2.0`, `results-full.json`) | `g` | `P_gauge` | `R_nn` | `sigma_min` | `m_2f_singlet` | `m_4f` (`det_4x4`) | `max \|C_28\|` | Max Z | `chi_28` | `tau_int(chi_28)` / `tau_int(B_max)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4x4` Unquenched SMG | `0.0` | `0.7467 ± 0.0106` | `0.0014` | `0.600 ± 0.008` | `0.625 ± 0.011` | `0.703 ± 0.024` | `0.0000` | `0.00` | `0.000` | `0.50 / 0.50` |
| `4x4` Unquenched SMG | `0.5` | `0.7280 ± 0.0082` | `0.1801` | `0.347 ± 0.006` | `0.616 ± 0.012` | `0.684 ± 0.026` | `0.0442` | `1.42` | `5.275 ± 0.250` | `0.58 / 4.07` |
| `4x4` Unquenched SMG | `1.5` | `0.4508 ± 0.0144` | `0.2264` | `0.694 ± 0.011` | `2.144 ± 0.010` | `4.786 ± 0.063` | `0.0808` | `3.40` | `6.794 ± 0.385` | `1.85 / 2.48` |
| `4x4` Unquenched SMG | `2.5` | `0.4501 ± 0.0118` | `0.0760` | `1.471 ± 0.009` | `3.155 ± 0.003` | `6.832 ± 0.064` | `0.0185` | `3.51` | `0.923 ± 0.077` | `1.04 / 1.63` |
| `4x4` Unquenched SMG | `3.0` | `0.4143 ± 0.0136` | `0.0520` | `1.945 ± 0.006` | `3.535 ± 0.002` | `7.642 ± 0.016` | `0.0102` | `1.51` | `0.524 ± 0.038` | `0.65 / 1.04` |
| `2x2x2` Unquenched SMG | `0.0` | `0.7350 ± 0.0064` | `-0.0146` | `1.290 ± 0.011` | `0.627 ± 0.018` | `0.654 ± 0.034` | `0.0000` | `0.00` | `0.000` | `0.50 / 0.50` |
| `2x2x2` Unquenched SMG | `2.5` | `0.4677 ± 0.0203` | `0.1582` | `1.406 ± 0.017` | `2.219 ± 0.045` | `4.861 ± 0.142` | `0.0217` | `2.01` | `1.099 ± 0.079` | `0.89 / 1.08` |
| `2x2x2` Unquenched SMG | `3.0` | `0.4947 ± 0.0169` | `0.1488` | `1.876 ± 0.022` | `2.650 ± 0.069` | `5.675 ± 0.157` | `0.0208` | `2.01` | `0.782 ± 0.048` | `0.94 / 1.28` |
| `4x4` Golterman-Shamir Higgs (`kappa=4.0`) | `2.5` | `0.4433 ± 0.0131` | `0.6366` | `1.990 ± 0.009` | `3.286 ± 0.003` | `6.023 ± 0.081` | `0.0981` | `4.94` | `4.927 ± 0.129` | `1.17 / 5.29` |
| `4x4` Explicit Break (`m_break=0.6`) | `2.5` | `0.4176 ± 0.0128` | `0.2185` | `1.938 ± 0.015` | `3.446 ± 0.007` | `7.523 ± 0.047` | `0.2092` | `86.31` | `3.176 ± 0.069` | `1.23 / 1.48` |

Dynamical fermion loops stiffen the `SU(2)` plaquette sharply at `g = 0.0` (`0.7467` unquenched vs `0.4383` quenched on `4 x 4`), create a candid intermediate crossover peak near `g = 1.5` (`chi_28 = 6.794`), and open a clean symmetric gapped window at `g = 2.5` to `3.0` where phase-coherent gauge-invariant `2f` singlet (`3.155` to `3.535`) and `det_{4x4}` `4f` quartet (`6.832` to `7.642`) masses rise `5.6x` to `10.9x` above `g = 0.0`, while `chi_28` drops to `0.524` (`9.4x` below the Golterman-Shamir Higgs broken-phase control `4.927` at `kappa = 4.0`, and with `max |C_28| = 0.0102` vs `0.0981` Higgs and `0.2092` at `86.31 sigma` explicit breaking).

## Constructive Lean Theorems and Fail-Closed Verification

`code/proof/Vibe/ChiralOverlapLuscherAndGaugedSMG.lean` compiles cleanly under Lean `v4.35.0` (`0` errors, `0` warnings, `0` placeholders, `0` custom axioms, `0` classical choice) with exactly five public headline theorems:

| Headline Theorem (`Vibe.ChiralOverlapLuscherAndGaugedSMG`) | Constructive Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_colg_overlap_ginsparg_wilson_and_luscher_chiral_algebra` | Universal `gamma_5`-Hermiticity, Ginsparg-Wilson relation, Luscher `gamma_hat_5 = -S` involution and anticommutation, and chiral projector intertwining `P_- D_ov = D_ov P_hat_+` | Finite-dimensional matrix algebra, does not bound `min \|lambda(H_W)\|` on rough infinite-volume gauge fields |
| `thm_colg_atiyah_singer_index_trace_and_mode_pairing` | Exact Luscher index trace `Tr(P_hat_+ - P_+) = (1/2) Tr(gamma_hat_5 - gamma_5) = -(1/2) Tr(S)`, zero-mode chirality alignment, `2/a`-doubler reversal, integer parity `2 \| sum s_i`, and `Q_top in {-1, 0, +1}` witness | Finite-dimensional spectral trace, does not prove continuum topological charge density convergence as `a -> 0+` |
| `thm_colg_luscher_berry_curvature_antisymmetry_reality_and_anomaly_cancellation` | Antisymmetry, strict reality for arbitrary Hermitian `(P, d1P, d2P)`, unitary gauge covariance, vector-like sign reversal `F(1 - P, -d1P, -d2P) = -F(P, d1P, d2P)`, and exact 2D `3-4-5-0` and 4D 16-Weyl SM anomaly sums vs anomalous controls | Exact finite-dimensional projector curvature and integer anomaly sums, does not construct an infinite-volume local non-Abelian measure current |
| `thm_colg_gauged_su2_kramers_positivity_and_wilson_plaquette_invariance` | Exact `SU(2)` unitarity and pseudo-reality, exact Wilson plaquette invariance under local `SU(2)` gauge transformations, general `2n x 2n` Kramers conjugate-eigenpair symmetry and non-negative paired determinant product, and `U(2)` sign-problem counterexample | Finite-dimensional gauge group and Kramers algebra, does not prove continuum Yang-Mills renormalization |
| `thm_colg_gauged_symplectic_hmc_reversibility_and_smg_bilinear_protection` | Exact `k`-step coupled symplectic leapfrog reversibility, unit Jacobian Liouville volume preservation, and exact `Z_2^3 subset Spin(7)` vanishing of all `28 = C(8, 2)` Majorana bilinears vs explicit symmetry breaking | Discrete integrator and unbroken symmetry identity, does not prove Markov ergodicity or infinite-volume phase boundaries |

Running `test/verify/chiral-overlap-luscher-measure-and-gauged-smg.ts` (full default or `--allow-smoke`) executes five fail-closed gates: `COLG-1` (4D `D_4` overlap GW, `gamma_5`-Hermiticity, `gamma_hat_5`, and live instanton index audit), `COLG-2` (2D `3-4-5-0` and 4D 16-Weyl SM Luscher Berry curvature cancellation vs anomalous obstructions and Bargmann plaquette match), `COLG-3` (simultaneously dynamically gauged `SU(2) x Spin(7)` HMC integrity, Kramers positivity, `2f`/`4f` gapping, Madras-Sokal `tau_int`, and Golterman-Shamir controls plus `< 1e-9` TS-to-Rust cross-parity across `20` live observables), `COLG-4` (zero-dependency Rust hygiene, Lean `4.35.0` static hygiene, private-leak scan, and dossier punctuation and sync audit), and `COLG-5` (`10 / 10` live perturbed-computation negative-control mutants killed with zero survivors).
