# Custodial SO(5) x U(1)_X RS1 Z_3^B SU(5) Completion and Neutral LZP Cosmology

## Scope

This note documents the compiled pure-stdlib Rust computation (`code/compute/physics/custodial-so5-rs1-neutral-lzp-rust/`), the independent fail-closed TypeScript verifier (`test/verify/custodial-so5-rs1-neutral-lzp-lab.ts`), and the custom-axiom-free Lean 4.35.0 proof module (`code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean`) resolving four phenomenological tensions in warped RS1 `Z_3^B` `SU(5)` embeddings:

1. **Full bulk custodial `SO(5) x U(1)_X` + `P_{LR}` electroweak precision with explicit 1-loop top-partner KK `Delta T_top`:** exact tree-level `S`, `T_tree = 0`, `delta g_{b_L}^{tree} = 0`, exact 3x3 top-partner SVD for `5 = (2,2)_{2/3} + (1,1)_{2/3}` (`T_{5/3}, X_{2/3}, T_s`), and dual-verified Lavoura-Silva `theta_+-` vs Feynman-parameter GL16/GL32 1-loop `Delta T_top` scanned across `(M_KK, Y_*)` against PDG 2024 correlated `(S, T)` (`rho = +0.92`, 95% CL `Delta chi^2 <= 5.99`), LEP `delta g_{b_L}`, and LHC Run-3 VLQ/KK-gluon bounds.
2. **Minimal bulk flavor alignment (`U(2)/U(3)/A_4`) for kaon `eps_K`:** exact 2D nested GL16/GL32 `R_4` evaluation comparing anarchic `Y_* = 3`, lower NDA-safe `Y_* in {1.5, 2.0}`, and minimal down-sector bulk alignment `eps_align`.
3. **Neutral LZP reordering on the exact leading-log `SU(5)` unification hyperplane:** dual Newton/Brent `(-,+)` Bessel root-finding, 2-loop Machacek-Vaughn `SU(5)` RGE + split-matter `Delta delta_UV`, exact `Z_3^B` Dirac rigidity (proving Majorana splitting is forbidden for `3B = +-1 mod 9`), thermal freeze-out `Omega h^2` vs Planck (`0.1200`), and spin-independent xenon scattering `sigma_SI` vs LZ 2024 for `5bar_d` (`nu_L'`), custodial `SU(2)_R`-charged sterile `1_N`, and complete `SO(5) x U(1)_X` singlet `1_N^{(0)}`.
4. **Exact 5D gravity EFT cutoff `N_KK^{M_5} = M_5 / (pi k)` vs joint survival window:** systematic confrontation across `L_5 in {28, 30, 32, 34, 36}` and `N_KK^{M_5} in {0.845, 1, 2, 3}` plus four paired negative controls.

## Does Not Prove

This study does not prove a UV-complete 5D quantum gravity theory above `M_5`, nor does it formalize the 1-loop Passarino-Veltman Feynman-parameter integrals, 2-loop RK4 gauge running, Bessel roots, Boltzmann freeze-out, or LZ 2024 nuclear recoil rates inside Lean (those are computed and dual-verified in compiled pure-stdlib Rust and independently cross-checked in TypeScript). It does not claim that an anarchic `Y_* = 3` flavor structure or a thermal `5bar_d` Dirac doublet survives at `M_KK = 3.46 TeV`: both are shown quantitatively to fail and are classified candidly.

## Reproducibility and Parameter Disclosure

- **Zero PRNGs:** 100% deterministic quadrature (GL16/GL32), safeguarded Newton/Brent root-finding, and two-sided Kogbetliantz 3x3 SVD.
- **Continuous inputs (`k_continuous = 6`):**
  1. PDG 2024 EWPT: `v = 246.22 GeV`, `M_Z = 91.188 GeV`, `M_W = 80.3692 GeV`, `m_t = 172.69 GeV`, `sin^2 theta_W = 0.23129`, `S = -0.01 +- 0.07`, `T = +0.04 +- 0.06`, `rho = +0.92`.
  2. 2-loop RGE inputs: `alpha_em^-1(M_Z) = 127.930`, `alpha_s(M_Z) = 0.1180`, `m_t(MSbar) = 162.5 GeV`, `m_b(M_Z) = 2.855 GeV`, `m_tau = 1.74617 GeV`.
  3. UTfit kaon bound: `|Im C_4^K(M_KK)| <= 3.90625e-11 TeV^-2`, `alpha_s(3.5 TeV) = 0.0802`, `m_d = 2.2 MeV`, `m_s = 45 MeV`.
  4. Cosmology and direct detection: Planck `Omega h^2 = 0.1200 +- 0.0012`, LZ 2024 `sigma_SI(1 TeV) = 3.9e-46 cm^2`, Xe (`Z = 54`, `A = 131.293`).
  5. Warped 5D geometry: `M_Pl = 1.220890e19 GeV`, golden-ratio warp `q = phi^2`, baseline `k / M_Pl_red = 0.231` (`L_5 = 34` gives `M_KK = 3.4595 TeV`).
  6. Custodial top-partner benchmark ratios: singlet-led `M_S = max(1.5 TeV, 0.65 M_KK)`, `M_X = max(1.6 TeV, 1.05 M_KK)` and bidoublet-led negative control `M_X = 1.6 TeV`, `M_S = 8.0 TeV`.
- **Discrete structural choices (`k_discrete = 4`):**
  1. Bulk custodial `SO(5) x U(1)_X` with `P_{LR}` symmetry protecting `Z -> b_L bbar_L` and `T_tree = 0`.
  2. Top-partner multiplet `5 = (2,2)_{2/3} + (1,1)_{2/3}` (`T_{5/3}, X_{2/3}, T_s`) with exact 3x3 SVD and Lavoura-Silva 1-loop `Delta T_top`.
  3. `Z_3^B` proton-safe bulk-split `SU(5)` multiplets (`10_Q, 10_u, 10_e, 5bar_d, 5bar_L`) plus optional SM-singlet custodial `SU(2)_R`-charged `1_N` (`3B = +1 mod 9`).
  4. 5D gravity cutoff grid `L_5 in {28, 30, 32, 34, 36}` crossed with `N_KK^{M_5} in {0.845, 1, 2, 3}`.
- **Cryptographic artifacts:**
  - `results-smoke.json` payload SHA-256: `ab5832aca82d7888fb4e5b8dffb653c7edef8104838de5c2263323bc471d39d4`
  - `results-full.json` payload SHA-256: `2cdc7f9621110a0a26b863a5b7132429866e86aba8ab1996777ec6f20404e5aa`

### Dual-Method Precision Cross-Checks

| Observable | Cross-check pair | Max discrepancy |
| --- | --- | --- |
| Tree-level `S` overlap integral | GL16 vs GL32 | `6.99e-15` (rel) |
| Tree-level `S` overlap integral | Analytic vs GL32 | `2.18e-15` (rel) |
| `Z -> b_L bbar_L` overlap | Analytic vs GL32 | `1.29e-14` (rel) |
| 2D nested kaon `R_4` | Analytic vs GL32 / GL16 vs GL32 | `2.06e-15` / `1.33e-15` (rel) |
| Lavoura-Silva `theta_+-` | Closed form vs Feynman GL32 | `1.98e-15` (rel) |
| 3x3 `Delta T_top` | GL16 vs GL32 / singlet-limit analytic | `6.88e-15` / `8.05e-16` (abs) |
| Live `1/eps` UV-pole cancellation | Exact Ward identity residual | `7.97e-12` (abs, `< 1e-15` rel) |
| `(-,+)` Bessel root `J_{c-1/2}(x)=0` | Safeguarded Newton vs Brent | `2.22e-16` (abs) |
| Rust vs TypeScript independent replay | 50/50 EWPT scan rows `|Delta T|` | `1.31e-14` (abs) |

## Part 1: Custodial `SO(5) x U(1)_X` + `P_{LR}` and 1-Loop Top-Partner `Delta T_top`

Under bulk custodial `SO(5) x U(1)_X` with `P_{LR}` symmetry (`g_L = g_R`, `T_L^3(b_L) = T_R^3(b_L) = -1/2`, `T_L^3(H) + T_R^3(H) = 0`), the tree-level custodial-breaking oblique shift and left-handed bottom vertex correction vanish identically (`T_tree = 0`, `delta g_{b_L}^{tree} = 0`). Because PDG 2024 `(S, T)` has strong positive correlation (`rho = +0.92`), a pure `T = 0` custodial completion still faces `Delta chi^2 = 9.77` at `M_KK = 3.46 TeV` (`M_KK^{min} = 5.62 TeV`).

Including the explicit 1-loop custodial-breaking top-partner contribution `Delta T_top > 0` from the singlet-led `5 = (2,2)_{2/3} + (1,1)_{2/3}` tower pulls `(S, T)` directly along the positive-`rho` major axis into the interior of the PDG 2024 ellipse:

| EWPT regime | `M_KK^{min}` (95% CL, TeV) | At `M_KK = 3.46 TeV`: `(S, T)` | `Delta chi^2` at `3.46 TeV` | Status at `3.46 TeV` |
| --- | --- | --- | --- | --- |
| Bare non-custodial `(S, T_bare)` | `5.84` (`5.835`) | `(0.0309, +0.3285)` | `119.14` | FAIL (`delta g_{b_L} = -3.69e-3`) |
| Custodial strict `T = 0` | `5.62` (`5.621`) | `(0.0309, 0.0000)` | `9.77` | TENSION |
| Custodial + 1-loop `Delta T_top` (`Y_* = 2.0`) | `2.45` (`2.449`) | `(0.0309, +0.0883)` | `0.81` | PASS (`m_{T_1}=2.26, m_{T_{5/3}}=3.63 TeV`) |
| Custodial + 1-loop `Delta T_top` (`Y_* = 3.0`) | `5.23` (`5.228`) | `(0.0309, +0.2239)` | `41.95` | FAIL (overshoots upper ellipse edge) |
| Custodial optimal `Delta T_opt(S)` floor | `1.51` (`1.513`) | `(0.0309, +0.0722)` | `0.34` | PASS (LHC gluon `4.0/5.5 TeV` sets `1.63/2.24 TeV`) |

Moderate NDA-safe coupling `Y_* = 2.0` (`55.7%` of the 5D NDA ceiling `Y_*^{NDA} = 3.591` at `L_5 = 34`) places `M_KK = 3.46 TeV` almost at the center of the PDG 2024 ellipse (`Delta chi^2 = 0.81 <= 5.99`) while clearing LHC Run-3 VLQ (`m_{T_1} = 2.26 TeV >= 1.5 TeV`) and KK-gluon (`m_{g^{(1)}} = 8.49 TeV >= 5.5 TeV`) limits. By contrast, keeping `Y_* = 3.0` with a `0.65 M_KK` singlet overshoots the upper edge of the ellipse (`Delta T_top = +0.2239`, `Delta chi^2 = 41.95`), showing that `Delta T_top` is not a free rescue knob at arbitrary Yukawa strength.

## Part 2A: Minimal Bulk Flavor Alignment for Kaon `eps_K`

At `L_5 = 34`, the 5D Yukawa NDA ceiling is `Y_*^{NDA} = 3.591` (`N_KK^{NDA} = 4.081`). Because `|Im C_4^K| proportional to eps_align / (Y_*^2 M_KK^2)`, lowering `Y_*` tightens the anarchic kaon bound while improving NDA perturbativity:

| `Y_*` | `Y_* / Y_*^{NDA}` | Anarchic (`eps_align = 1`) at `3.46 TeV` | Anarchic `M_KK^{min}` (TeV) | Max `eps_align` for `3.46 TeV` | Aligned benchmark (`eps_align`) at `3.46 TeV` |
| --- | --- | --- | --- | --- | --- |
| `3.0` | `83.5%` | `4.51x` UTfit (FAIL) | `7.27` | `0.2215` | `eps = 0.20`: `0.90x` PASS (`M_KK^{min} = 3.29 TeV`) |
| `2.0` | `55.7%` | `10.16x` UTfit (FAIL) | `10.83` | `0.0984` | `eps = 0.05`: `0.51x` PASS (`M_KK^{min} = 2.48 TeV`) |
| `1.5` | `41.8%` | `18.06x` UTfit (FAIL) | `14.38` | `0.0554` | `eps = 0.05`: `0.90x` PASS (`M_KK^{min} = 3.29 TeV`) |

Anarchic flavor at `M_KK = 3.46 TeV` fails `eps_K` at every NDA-safe `Y_*`. A mild down-sector bulk `U(2)/U(3)/A_4` alignment (`eps_align = 0.05` at `Y_* = 2.0`, or `eps_align = 0.20` at `Y_* = 3.0`) resolves `eps_K` cleanly below `3.46 TeV`.

## Part 2B: Neutral LZP Reordering, `Z_3^B` Dirac Rigidity, and LZ 2024

On the exact leading-log 5-multiplet `SU(5)` gauge-unification hyperplane `(7/8) w_Q - (5/8) w_u - (1/4) w_e - (3/8)(w_d - w_L) = 0`, shifting `c(5bar_d) = c(5bar_L)` identically preserves `w_d - w_L = 0` and therefore keeps `Delta delta_UV = 0.0382 <= 0.05` (zero leading-log shift, verified to `1e-17` residual). Likewise, any SM-singlet `1_N` has `I(1_N) = 0` and preserves unification identically for arbitrary `c(1_N)`.

However, exact `Z_3^B` (`3B mod 9`) imposes a sharp algebraic obstruction (formalized in Lean Headline Theorem 2): for every `Z_3^B`-stabilized fermion with charge `q in {1, 8} mod 9` (`5bar_d` carries `8 mod 9`, `1_N` carries `1 mod 9`), the Majorana mass operator `psi psi` carries `2q in {2, 7} != 0 (mod 9)`. Inelastic Majorana splitting is strictly forbidden. Every `Z_3^B`-stabilized LZP is therefore forced to be a Dirac fermion, with decisive experimental consequences:

| Scenario | `M_KK` (TeV) | `m_LZP` vs colored (TeV) | `Delta delta_UV` | Thermal `Omega h^2` | `sigma_SI` (`cm^2`) | `sigma_SI / LZ 2024` | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Baseline `10_u` (`c = 5/24`) | `3.46` | `6.70` (colored) | `0.0382` | N/A (CHAMP) | N/A | N/A | EXCLUDED CHAMP if thermal (`T_RH <= 223 GeV`) |
| `5bar_d` `nu_L'` (`c_d = c_L = 3/24`) | `3.46` | `6.21 < 6.70` | `0.0382` | `13.67` | `2.31e-39` | `9.55e+5 x` | EXCLUDED by LZ 2024 (Dirac SM `Z`-exchange) |
| `5bar_d` `nu_L'` (`c_d = c_L = 0`) | `3.46` | `5.43 < 6.70` | `0.0382` | `10.53` | `2.31e-39` | `1.09e+6 x` | EXCLUDED by LZ 2024 (Dirac SM `Z`-exchange) |
| IR `10_e` + `5bar_d` (`c_d = c_L = 0`) | `3.46` | `5.43 < 5.96` | `0.0385` | `10.53` | `2.31e-39` | `1.09e+6 x` | EXCLUDED by LZ 2024 (Dirac SM `Z`-exchange) |
| Sterile `1_N` (`SU(2)_R`, `c = 0`) | `3.46` | `5.43 < 6.70` | `0.0382` | `0.0125` | `5.28e-45` | `2.49 x` | EXCLUDED by LZ 2024 (`Z - Z_R^{(1)}` mixing) |
| Sterile `1_N` (`SU(2)_R`, `c = -0.430`) | `3.46` | `1.86 < 6.70` | `0.0382` | `0.1200` | `5.28e-45` | `7.28 x` | EXCLUDED by LZ 2024 (`Z - Z_R^{(1)}` mixing) |
| Sterile `1_N` (`SU(2)_R`, `c = +0.151`) | `6.52` (`L_5=32`) | `11.98 < 12.62` | `0.1067` | `0.1200` | `3.71e-46` | `0.079 x` | **PASS** (`12.6x` below LZ 2024 + exact Planck) |
| Complete singlet `1_N^{(0)}` (`c = 0`) | `3.46` | `5.43 < 6.70` | `0.0382` | non-thermal | `0` (tree) | `0` | CLEARS LZ 2024 (needs radion portal or `T_RH <= 181 GeV`) |

Candid summary: reordering `5bar_d` below `10_u` on the exact `SU(5)` hyperplane succeeds kinematically (`6.21 < 6.70 TeV`, `Delta delta_UV = 0.0382`), yet fails LZ 2024 by six orders of magnitude because `Z_3^B` forbids Majorana splitting. Moving to the SM-singlet custodial `SU(2)_R`-charged `1_N` (`T_L^3 = Y = 0`, `T_R^3 = +1/2`, `X = -1/2`, `3B = +1 mod 9`) eliminates tree-level SM `Z` coupling, still faces `2.5x` to `7.3x` LZ 2024 exclusion at `M_KK = 3.46 TeV` from IR-enhanced `Z - Z_R^{(1)}` mixing, and **cleanly passes both LZ 2024 (`0.079x` bound) and exact Planck thermal relic density (`Omega h^2 = 0.1200`) at the `L_5 = 32, N_KK^{M_5} = 2` (`M_KK = 6.52 TeV`) gravity-EFT window**.

## Part 3: 5D Gravity EFT Cutoff `N_KK^{M_5}` vs Joint Survival Window and Negative Controls

Under the 5D Einstein-Hilbert identity `(k / M_Pl_red)^2 (M_5 / k)^3 = 1`, requiring `N_KK^{M_5} = M_5 / (pi k) >= 1` forces `k / M_Pl_red <= pi^{-3/2} = 0.1796`, strictly below the `0.231` baseline (`N_KK^{M_5} = 0.845 < 1`). Confronting `L_5 in {28, 30, 32, 34, 36}` against gravity EFT (`N_KK^{M_5} >= 1`), LHC (`m_{g^{(1)}} >= 5.5 TeV`), 1-loop custodial EWPT (`Delta chi^2 <= 5.99`), `SU(5)` NDA (`Delta delta_UV <= 0.398`), and `eps_K`:

| `L_5` | `N_KK^{M_5}` | `M_5 / k` | `k / M_Pl_red` | `M_KK` (TeV) | `m_{g^{(1)}}` (TeV) | `Delta chi^2` (`Y_*=2`) | `Delta delta_UV` (`%` NDA) | Anarchic `Y_*=3` `eps_K` | Joint (aligned) | Joint (anarchic) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `28` | `1..3` | `3.14..9.42` | `0.180..0.035` | `866..167` | `2125..409` | `4.17..4.15` | `0.647..0.531` (`163..133%`) | `< 0.002x` | FAIL (`SU(5)` NDA) | FAIL |
| `30` | `1` | `3.14` | `0.180` | `126.3` | `310.1` | `4.14` | `0.409` (`103%`) | `0.003x` | FAIL (`SU(5)` NDA) | FAIL |
| `30` | `2` | `6.28` | `0.0635` | `44.67` | `109.6` | `3.99` | `0.338` (`84.9%`) | `0.024x` | **PASS** | **PASS** |
| `30` | `3` | `9.42` | `0.0346` | `24.32` | `59.67` | `3.68` | `0.296` (`74.4%`) | `0.081x` | **PASS** | **PASS** |
| `32` | `1` | `3.14` | `0.180` | `18.43` | `45.24` | `3.40` | `0.174` (`43.8%`) | `0.150x` | **PASS** | **PASS** |
| `32` | `2` | `6.28` | `0.0635` | `6.52` | `15.99` | `0.99` | `0.107` (`26.8%`) | `1.20x` | **PASS** (+ `1_N` DM!) | borderline (`1.2x`) |
| `32` | `3` | `9.42` | `0.0346` | `3.55` | `8.71` | `0.67` | `0.067` (`16.9%`) | `4.04x` | **PASS** | FAIL |
| `34` | `0.845` | `2.66` | `0.231` | `3.46` | `8.49` | `0.81` | `0.038` (`9.6%`) | `4.51x` | FAIL (`N_KK < 1`) | FAIL |
| `34` | `1` | `3.14` | `0.180` | `2.69` | `6.60` | `3.84` | `0.054` (`13.5%`) | `7.47x` | **PASS** | FAIL |
| `34` | `2` | `6.28` | `0.0635` | `0.95` | `2.33` | `143.5` | `0.117` (`29.4%`) | `59.8x` | FAIL (LHC + EWPT) | FAIL |
| `36` | `0.845..3` | `2.66..9.42` | `0.231..0.035` | `0.50..0.08` | `1.24..0.19` | `> 2495` | `0.258..0.260` | `> 224x` | FAIL (all) | FAIL |

The global sweet spot is **`L_5 = 32`**, which simultaneously satisfies weakly coupled 5D gravity (`N_KK^{M_5} = 1, 2, 3`), LHC, 1-loop custodial EWPT, `SU(5)` NDA unification (`17%` to `44%` of NDA), and at `N_KK^{M_5} = 2` (`M_KK = 6.52 TeV`) also admits thermal `1_N` dark matter clearing LZ 2024 by `12.6x` while needing only `1.20x` alignment at `Y_* = 3`.

### Paired Negative Controls

1. **Control 1 (Bare non-custodial at `3.46 TeV`):** `T_bare = +0.3285`, `Delta chi^2 = 119.14` (rejected).
2. **Control 2 (Custodial zero-loop `T = 0` at `3.46 TeV`):** `Delta chi^2 = 9.77 > 5.99` (rejected).
3. **Control 3 (Colored `10_u` CHAMP & Dirac `5bar_d` LZP):** colored `10_u` (`6.70 TeV`) requires `T_RH <= 223.4 GeV`, and Dirac `5bar_d` exceeds LZ 2024 by `1.09e6 x` (both rejected).
4. **Control 4 (Wrong-sign `Delta T_top < 0`):** bidoublet-led spectrum (`M_X = 1.6 TeV`, `M_S = 8.0 TeV`) gives `Delta T_top = -0.4157`, `Delta chi^2 = 430.83` (and fixed `Delta T_top = -0.05` gives `Delta chi^2 = 27.35`), strictly worsening the fit relative to `T = 0` (`9.77`).

## Lean 4.35.0 Formalization Summary

Module: `code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean` (zero `sorry`, zero custom axioms, zero `native_decide`, zero `open Classical`, `0` hygiene findings under `check-lean-hygiene --strict-portability`, `3/3` probes killed with `0` survived and `0` malformed under `check-lean-refuto`):

1. `thm_csrn_custodial_plr_and_positive_1loop_delta_t_ellipse_lowering`: proves exact tree-level custodial cancellation `T_tree = 0`, `P_{LR}` cancellation `delta g_{b_L}^{tree} = 0`, bare non-custodial negative controls, exact orthogonal decomposition of PDG `Delta chi^2(S, T)` along `T_opt(S)`, strict reduction of `Delta chi^2` for `0 < Delta T <= T_opt(S)` (and strict worsening for `Delta T < 0`), existence of strictly lower `M_KK < M_KK^{min}(T=0)` inside the 95% CL ellipse, and concrete PDG 2024 rational anchor witnesses.
2. `thm_csrn_neutral_lzp_ordering_z3b_dirac_rigidity_and_su5_hyperplane`: proves exact `Z_3^B` proton stability (`Delta B = 1, 2` forbidden; SM Yukawas and `L L H H` allowed), `SU(3)_c` color-triality reduction, exact `Z_3^B` Dirac rigidity (`q in {1, 8} mod 9 -> q + q != 0`), exact 5-multiplet (+ `1_N`) leading-log `SU(5)` unification hyperplane equivalence with `I(1_N) = 0`, explicit `Z/24` witnesses for `5bar_d` and `1_N`, and general strict Bessel mass ordering.
3. `thm_csrn_5d_eft_cutoff_and_flavor_alignment_scope_boundary`: proves `N_KK^{M_5} >= 1 <-> M_5 / k >= pi`, explicit sub-unity witness `2.656 / 3.14 < 1`, strict Einstein-Hilbert trade-off (`M_5 / k` up implies `k / M_Pl_red` and `M_KK` strictly down at fixed warp), exact flavor-alignment threshold law `|Im C_4^K| <= cMax <-> epsAlign <= cMax M_KK^2 / aBase`, and fixed-`(M_KK, S_RS1)` UV-completion scope boundary separating aligned vs anarchic completions.

## Verbatim Verifier Stdout

```text
=== custodial-so5-rs1-neutral-lzp-lab verifier ===
[PASS] G01 Cryptographic SHA-256, finiteness, disclosure & dual-method quadrature checks :: smoke SHA=ab5832aca82d | full SHA=2cdc7f962111 | R4 GL16/32=1.33e-15 | theta=1.98e-15 | Bessel=2.22e-16
[PASS] G02 Independent TS custodial SO(5) x U(1)_X + P_LR & 1-loop top-partner Delta T_top :: 50/50 scan rows matched (max |dT|=1.31e-14) | M_KK_min: bare=5.84 -> T=0=5.62 -> 1-loop(Y*=2)=2.45 TeV | @3.46TeV dT=+0.0883 dChi2=0.81 (PASS)
[PASS] G03 Independent TS kaon eps_K & minimal U(2)/U(3)/A_4 bulk flavor alignment contours :: 18/18 contours matched (maxRel=2.04e-16) | Y*=3 anarchic=4.51x (min 7.27 TeV) | Y*=2 eps=0.05=0.51x (PASS, Y*/NDA=0.56)
[PASS] G04 Independent TS neutral LZP reordering, SU(5) hyperplane, Dirac rigidity & LZ 2024 :: 8/8 on SU(5) hyperplane (maxRootErr=4.44e-16) | 5bar_d: m=6.21<6.70 TeV, dUV=0.0382, LZ=9.55e+5x (EXCL) | 1_N@6.52TeV: Omega=0.1200, LZ=0.079x (PASS)
[PASS] G05 Independent TS 5D gravity cutoff N_KK^{M_5} grid & 4 paired negative controls :: 20/20 EH cutoff rows exact | L5=34 baseline N_KK=0.845 (<1), N_KK=2 M_KK=0.95TeV (FAIL) | L5=32 N_KK=2/3 M_KK=6.52/3.55TeV (JOINT PASS) | 4/4 controls caught
[PASS] G06 Lean 4.35.0 module structural, hygiene & theorem sync guard :: 3/3 thm_csrn_* theorems, header closes line 47 (<=60), 0 banned tokens
[PASS] G07 Live perturbed-computation mutant suite (12 mutants) :: 12/12 live mutants killed (0 survived)
[PASS] G08 Public-safety path leak & timeless naming scan :: 4/4 owned files clean (0 private paths, 0 phase/track tokens, 0 em-dashes)
ALL GATES PASSED (8/8)
```
