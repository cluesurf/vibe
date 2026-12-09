# Dynamical Moduli Stabilization and Overconstrained Flavor

This dossier documents the live dynamical `SL(2, Z)`-invariant moduli stabilization potential `V(tau)`, the honestly counted overconstrained `A_4`-covariant charged-lepton and Type-I seesaw neutrino predictions at the dynamically stabilized modulus `tau_*`, the shared-modulus overconstrained quark audit, and the coupled two-field Goldberger-Wise and bulk Chern-Simons stabilization of the discrete `{3,4,3,4}` Pell shell `k*_tot = 19` with electroweak and collider falsifiability bounds.

All numerical results below are synced verbatim against `code/compute/physics/dynamical-moduli-flavor-rust/results-full.json` (release wall time `200.903000 ms`) and cross-checked to `< 1e-9` parity by the independent TypeScript implementation in `code/physics/dynamical-moduli-stabilization-and-overconstrained-flavor.ts`.

## Dynamical Moduli Stabilization Potential

We evaluate the `SL(2, Z)`-invariant Cvetic-Font-Ibanez-Lust-Quevedo supergravity scalar potential

```
V(tau, bar_tau) = e^{K(tau)} ( |D_tau W|^2 / K_{tau bar_tau} - 3 |W|^2 )
```

with Kahler potential `K = -3 ln(-i(tau - bar_tau))` and branch-cut-free modular superpotential `W(tau) = E_6(tau)^m E_4(tau)^n / eta(tau)^{6 + 12m + 8n}` (equivalently `H(tau) / eta(tau)^6` with `H(tau) = (j(tau) - 1728)^{m/2} j(tau)^{n/3}`, coefficient `1`, and `P(j) = 1`). No continuous tuning parameters appear in `V(tau)`. Because the canonical supergravity minimum has strictly negative vacuum energy `V(tau_*) < 0`, it is an AdS vacuum requiring a separate supersymmetry-breaking uplift sector (Tier C open) to reach a Minkowski or de Sitter cosmological constant.

At the generic off-vacuum point `tau_test = 0.27 + 1.31 i`, live `SL(2, Z)` invariance holds to `5.812521248100e-15` relative error for `V(tau)` and `1.748019193210e-15` relative error for the Klein `j(tau)` invariant.

Scanning small integer exponent pairs `(m, n)` across the fundamental domain produces three sharply distinct vacuum classes:

| `(m, n)` | `Re(tau_*)` | `Im(tau_*)` | `|tau_* - omega|` | `|grad V| / |V|` | `det(H_V)` | Vacuum class |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `(0, 0)` | `0.0` | `1.234579946698` | `0.621154128298` | `2.114505087417e-16` | `33.199682826042` | `imaginary_axis_cp_conserving` |
| `(0, 1)` | `0.0` | `1.000000000000` | `0.517638090205` | `2.007115349758e-15` | `1.698064588488e10` | `fixed_point_i_cp_conserving` |
| `(0, 2)` | `0.0` | `1.000000000000` | `0.517638090205` | `1.631890182175e-14` | `4.562012498975e15` | `fixed_point_i_cp_conserving` |
| `(1, 0)` | `0.484439591327` | `0.884238049028` | `0.023954681481` | `2.918672162298e-16` | `432226.482796669006` | `interior_near_omega_cp_violating` |
| `(1, 1)` | `0.237764268129` | `0.971322888025` | `0.282586516411` | `2.007634522280e-14` | `8.169729856368e17` | `unit_circle_arc_cp_conserving` |
| `(2, 0)` | `0.492065898703` | `0.875393813108` | `0.012276687528` | `4.233738367840e-16` | `5.202983393878e11` | `interior_near_omega_cp_violating` |
| `(2, 1)` | `0.285683065858` | `0.958324154909` | `0.233346968523` | `1.398160465815e-13` | `4.059510125052e24` | `unit_circle_arc_cp_conserving` |
| `(3, 0)` | `0.494675596087` | `0.872331435128` | `0.008253199885` | `8.904798391987e-16` | `7.963067266215e17` | `interior_near_omega_cp_violating` |
| `(3, 1)` | `0.311513631905` | `0.950241683540` | `0.206444890306` | `3.520258959004e-14` | `1.785582791475e31` | `unit_circle_arc_cp_conserving` |

For the canonical integer pair `(m, n) = (2, 0)`, the `Z_3` fixed point `tau = omega` has Hessian trace `-66319711.583745986223` and determinant `1.099576036138e15`, proving two strictly negative eigenvalues so `omega` is a local maximum. The potential spontaneously destabilizes into the strictly interior CP-violating global minimum `tau_*^+ = 0.492065898703 + 0.875393813108 i` (and its CP partner `tau_*^- = -conj(tau_*^+)`), with `|tau_*| = 1.004212714864`, displacement `|tau_* - e^{i pi / 3}| = 0.012276687528`, AdS minimum energy `V(tau_*) = -24871128.032655056566 < V(omega) = -24869892.010330680758`, relative gradient `4.233738367840e-16`, Hessian trace `64911035.267386108637 > 0`, Hessian determinant `5.202983393878e11 > 0`, and live `SL(2, Z)` invariance errors `S = 1.138356339573e-14`, `T = 2.246755933368e-15`, and `ST = 1.722512882249e-14`.

By contrast, the trivial `(0, 0)` control stabilizes on the CP-conserving imaginary axis at `1.234579946698 i`, and the `(0, 1)` control stabilizes directly on the obstructed CP-conserving fixed point `tau = i` (`dist_to_i = 0.0`).

## Overconstrained Lepton and Type-I Seesaw Predictions

Freezing `tau = tau_*^+ = 0.492065898703 + 0.875393813108 i` dynamically from Part 1 contributes `0` free modulus parameters to the flavor sector. Under `A_4` triplet assignments `L ~ 3` (weight `2`), `e^c ~ 3` (weight `4`), and `N^c ~ 3` (weight `2`), we build three modular-weight-homogeneous mass matrices with real generalized-CP couplings and zero hidden coupling ratios:

- Charged leptons (weight `6`): `M_e = Y_1^{(6)} P_1 + a_1 M_S(Y_{3,2}^{(6)}) + a_2 M_A(Y_{3,2}^{(6)})`
- Dirac neutrinos (weight `4`): `M_D = M_S(Y_3^{(4)}) + c_A M_A(Y_3^{(4)}) + g_D Y_1^{(4)} P_1`
- Right-handed Majorana neutrinos (weight `4`): `M_R = M_S(Y_3^{(4)}) + g_R Y_{1'}^{(4)} P_{1''}`
- Type-I seesaw light neutrinos (weight `4`): `M_nu = -M_D^T M_R^{-1} M_D`

Live `S` and `T` matrix covariance holds to machine precision for every matrix: `M_e` (`S = 1.763629393400e-15`, `T = 2.352954926242e-15`), `M_D` (`S = 2.506329766140e-14`, `T = 2.819520734612e-14`), `M_R` (`S = 1.402798437205e-15`, `T = 1.579635472829e-15`), and `M_nu` (`S = 3.770097170517e-14`, `T = 4.195261874827e-14`). Physical PMNS observables are `SL(2, Z)` invariant to `S = 8.856616375225e-14` and `T = 5.081180920876e-14`.

All `n_params = 6` real parameters (`a_1 = -0.500475714321`, `a_2 = 1.683503610882`, `c_A = 0.514554474123`, `g_D = -47.272796315380`, `g_R = -1.125254120410`, `s_nu = 0.002722681455`, with `n_hidden_params = 0`) are counted explicitly and fitted against `n_obs_fitted = 7` measured PDG/NuFIT 6.0 observables (`dof_fitted = 7 - 6 = +1`). Setting `c_A = 0` degrades the 5-observable neutrino fit to `chi^2_5 = 985.264886727276`, confirming that `c_A` is an active data-carrying parameter that must be counted explicitly. Leaving the measured NuFIT 6.0 Dirac phase `delta_CP` strictly out of sample yields `n_obs_measured = 8` measured observables (`dof_measured = 8 - 6 = +2`). The two unmeasured upper-bounded observables (`Sigma m_nu` and `|m_{beta beta}|`) are tracked separately as future falsifiable predictions and are never added into `dof`:

| Observable | Model value | PDG or NuFIT 6.0 target | Status |
| --- | ---: | ---: | --- |
| `m_e / m_tau` | `0.000280150000` | `0.00028015` | Fitted |
| `m_mu / m_tau` | `0.058823999978` | `0.058824` | Fitted |
| `Delta m^2_{21}` (`eV^2`) | `0.000076357728` | `7.49e-5 +/- 0.19e-5` | Fitted (`+0.77 sigma`) |
| `Delta m^2_{31}` (`eV^2`) | `0.002526372102` | `2.534e-3 +/- 0.025e-3` | Fitted (`-0.31 sigma`) |
| `sin^2 theta_{12}` | `0.314164295692` | `0.307 +/- 0.012` | Fitted (`+0.60 sigma`) |
| `sin^2 theta_{13}` | `0.021457934270` | `0.02195 +/- 0.00058` | Fitted (`-0.85 sigma`) |
| `sin^2 theta_{23}` | `0.566379610441` | `0.561 +/- 0.015` | Fitted (`+0.36 sigma`) |
| `delta_CP` (`deg`) | `233.938029450342` | `212 +/- 26` | Out-of-sample measured (`+0.84 sigma`) |
| `Sigma m_nu` (`eV`) | `0.062631630231` | `< 0.072` (DESI) | Unmeasured prediction (clears DESI) |
| `|m_{beta beta}|` (`meV`) | `4.382775811439` | `< 28` (KamLAND-Zen) | Unmeasured prediction (LEGEND-1000 target) |

The 7-observable fit yields `chi^2_7 = 1.886556207968` (`chi^2_7 / dof_fitted = 1.886556207968`). Including the out-of-sample NuFIT 6.0 Dirac phase measurement yields `chi^2_8 = 2.598504634246` (`chi^2_8 / dof_measured = 1.299252317123`). At the CP-conjugate vacuum `tau_*^- = -conj(tau_*^+)`, all masses and mixing angles are invariant while `delta_CP` maps cleanly to `126.061970549657 deg`. Charged-lepton bare coupling spread is `me_bare_max_min = 3.363806799630` while the full lepton plus Dirac neutrino spread is `all_bare_max_min = 94.455724748898` because `|Y_1^{(4)}(tau_*)|` is suppressed near `omega`.

## Shared-Modulus Overconstrained Quark Audit

Locking the quark sector (`Q ~ 3`, `u^c ~ (1, 1', 1'')` weights `(2, 4, 6)`, `d^c ~ (1, 1'', 1')` weights `(6, 6, 4)` with canonical Kahler normalization `(2 Im tau)^{k_i / 2}`) onto the same frozen dynamical modulus `tau_*^+` with `n_params = 6` real couplings against `n_obs = 8` PDG observables (`dof = 2`) passes live `S` and `T` covariance (`M_u`: `S = 2.112208212867e-15`, `T = 2.762938178063e-15`, `M_d`: `S = 1.402037455193e-14`, `T = 1.599095224101e-14`) and CKM `SL(2, Z)` invariance (`S = 1.813425710796e-10`, `T = 2.176626030714e-10`).

Candid audit of residual tension: the minimal 6-parameter shared-`tau_*` quark model reproduces all four mass-ratio hierarchies and all three CKM moduli (`m_u / m_t = 0.000013297126`, `m_c / m_t = 0.007326315756`, `m_d / m_b = 0.001480812608`, `m_s / m_b = 0.019544081143`, `|V_us| = 0.224856798494`, `|V_cb| = 0.041552500613`, `|V_ub| = 0.003792918694`) while revealing a genuine quark Jarlskog CP bottleneck (`J_CP = 4.209041070090e-7` vs PDG `3.12e-5`, driving `chi^2 = 1182.945183306290`, `chi^2 / dof = 591.472591653145`, `rel_rms = 0.371088933330`, `bare_max_min = 3629.167764760596`). Across the combined quark and lepton sectors at one frozen dynamical modulus (`n_params = 12`, `n_obs_fitted = 15`, `n_obs_measured = 16`, `dof_fitted = 3`, `dof_measured = 4`, with `2` unmeasured neutrino predictions tracked separately), discrete `O(1)` to `O(10^3)` superpotential couplings remain necessary, so `zero_free_param_sm_yukawas = false`.

## Coupled Radion and Bulk-Flux Stabilization at Shell 19

On the discrete `{3,4,3,4}` Pell warp lattice (`lambda_R = 3 + 2 sqrt(2)`, `eta_0 = ln(lambda_R)`), we solve the coupled two-field Goldberger-Wise and bulk Chern-Simons integer-flux effective potential `V_eff(r, chi)` with bulk mass `m_Phi^2 = m_bulk / 24`, boundary flux ratio `v_0 = n_UV / n_IR`, brane coupling `gamma_CS = 4.0`, and the exact 5D AdS5 warped conformal Casimir potential `V_Cas(r) = -(3 zeta(5) / (64 pi^2)) e^{-4 eta_0 r} / (1 - e^{-eta_0 r})^4` (Ponton-Poppitz 2001, removing any spurious `(eta_0 r)^{-4}` factor).

Scanning `1728` raw integer flux triples (`n_UV in 1..18`, `n_IR in 1..8`, `m_bulk in 1..12`, corresponding to `1128` distinct coprime `(n_UV, n_IR)` ratio triples) finds `16` raw triples and `13` distinct coprime flux triples that lock `k*_tot = 19` with a strictly positive-definite 2D Hessian. Deduplicating non-coprime multiples ensures equivalent boundary ratios such as `(18, 8, 2)` and `(9, 4, 2)` are never double-counted as independent locks.

For the canonical coprime triple `(n_UV, n_IR, m_bulk) = (9, 4, 2)`:

- Continuous 2D minimum: `r_* = 19.015430860190`, `chi_* = 1.064677075212`, scaled gradient norm `1.332277793907e-15`
- Self-consistent continuous-minimum scale (`r_* = 19.015430860190`): `Lambda_IR(r_*) = 6749.435432168494 GeV`, `Lambda_phi(r_*) = 16532.672860674073 GeV`, radion mass `m_rad(r_*) = 384.527228813863 GeV`, heavy coupled flux scalar `m_chi(r_*) = 20879.905827328523 GeV`
- Discrete warp shell scale (`k*_tot = 19`): `Lambda_IR(19) = 6935.544509959524 GeV`, `Lambda_phi(19) = 16988.545137762037 GeV`, `m_rad(k=19) = 395.130190892589 GeV`, `m_chi(k=19) = 21455.648799750616 GeV`, with scale ratio `Lambda_IR(r_*) / Lambda_IR(19) = 0.973165902472` (`2.68%` agreement, zero scale conflation)
- Positive-definite 2D Hessian: `H_rr = 0.075632960203`, `H_rc = 0.165848179169`, `H_cc = 8.020725942164`, trace `8.096358902366 > 0`, determinant `0.579125627446 > 0`
- First Kaluza-Klein excitations at `k = 19`: KK gluon `m_{g,KK,1} = 16992.084049400837 GeV`, KK graviton `m_{G,KK,1} = 26574.967305451846 GeV`
- Electroweak oblique parameters at `k = 19`: `S_tree = 0.023756729382` (`+0.64 sigma` from PDG `-0.04 +/- 0.10`), non-custodial `T_tree = 0.086247587526`, custodial `T_cust = 0.000090349576`
- Collider falsifiability evaluated self-consistently at `m_rad(r_*) = 384.53 GeV` (`alpha_s(m_rad) = 0.098565553756`, LHC HXSWG YR4 SM heavy Higgs `gg -> H` benchmarks `9969.240822285718 fb` at `14 TeV` and `230242.818482624774 fb` at `100 TeV`):
  - Bulk-gluon benchmark following Csáki, Hubisz, and Lee (2007), `Phys. Rev. D 76, 125015`: elementary bulk gluons and five UV-localized light quarks cancel `b_3^{elem} = 11 - (2/3) * 5 = 23/3` from the IR trace anomaly, leaving the tree-level bulk kinetic coupling `2 pi / (alpha_s(m_rad) k y_IR) = 1.901772244459` plus the IR-localized composite Dirac top contribution `b_3^{IR,top} - (1/2) F_{1/2}(tau_t) = -2/3 - (1/2) F_{1/2}(tau_t)`, which cancels identically in the heavy-top decoupling limit `tau_t -> infinity` (`-2/3 + 2/3 = 0`). At `m_rad(r_*) = 384.53 GeV` this gives coupling ratio `0.000919891495` (`11.5x` suppression below the IR-brane benchmark), yielding `sigma_bulk_gluon(gg -> phi) = 9.170619841090 fb` at HL-LHC (`14 TeV`, `3 ab^-1`) and `211.798410439147 fb` at FCC-hh (`100 TeV`, `30 ab^-1`)
  - IR-brane-localized gluon benchmark without bulk kinetic subtraction (ratio `0.010605114097`): `sigma_ir_brane_gluon(gg -> phi) = 105.724936385287 fb` at HL-LHC (`14 TeV`) and `2441.751360126498 fb` at FCC-hh (`100 TeV`)
  - Meanwhile `m_{g,KK,1} = 16.99 TeV` lies beyond HL-LHC kinematic reach and squarely inside FCC-hh `5 sigma` discovery reach (`20` to `24 TeV`) and `m_{G,KK,1} = 26.57 TeV` sits inside FCC-hh `95% CL` reach (`22` to `28 TeV`)

Because integer bulk flux numbers `(n_UV, n_IR, m_bulk)` and brane coupling `gamma_CS` are required in addition to bare `{3,4,3,4}` lattice combinatorics, `zero_free_param_k19_from_bare_geometry = false`.

## Formal Lean Verification

All five structural algebraic theorems are formalized constructively with zero warnings and zero forbidden axioms in `code/proof/Vibe/DynamicalModuliAndOverconstrainedFlavor.lean` under Lean `4.35.0`:

1. `thm_dmof_sugra_scalar_potential_sl2z_invariance`
2. `thm_dmof_a4_bilinear_st_covariance_and_seesaw`
3. `thm_dmof_overconstrained_dof_and_cp_conj_symmetry`
4. `thm_dmof_coupled_radion_flux_elimination_and_stability`
5. `thm_dmof_k19_collider_and_ewpt_bounds`
