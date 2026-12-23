# Custodial SO(5) x U(1)_X RS1 Z_3^B SU(5) Completion and Neutral LZP Cosmology

## Scope

This note documents the compiled pure-stdlib Rust computation (`code/compute/physics/custodial-so5-rs1-neutral-lzp-rust/`), the independent fail-closed TypeScript verifier (`test/verify/custodial-so5-rs1-neutral-lzp-lab.ts`), and the custom-axiom-free Lean 4.35.0 proof module (`code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean`) resolving four phenomenological tensions in warped RS1 $`Z_3^B`$ $`\mathrm{SU}(5)`$ embeddings:

1. **Full bulk custodial $`\mathrm{SO}(5) x U(1)_X`$ + $`P_{LR}`$ electroweak precision with explicit 1-loop top-partner $`(Delta S_{\mathrm{top}}, Delta T_{\mathrm{top}})`$:** exact tree-level $`S`$, $`T_{\mathrm{tree}} = 0`$, $`delta g_{b_L}^{tree} = 0`$, exact 3x3 top-partner SVD for $`5 = (2,2)_{2/3} + (1,1)_{2/3}`$ ($`T_{5/3}, X_{2/3}, T_s`$), and dual-verified Lavoura-Silva $`(theta_+-, chi_{s,+-})`$ vs Feynman-parameter GL16/GL32 1-loop $`(Delta S_{\mathrm{top}}, Delta T_{\mathrm{top}})`$ using $`S_{\mathrm{total}} = S_{\mathrm{tree}} + Delta S_{\mathrm{top}}`$ in the PDG 2024 correlated `(S, T)` fit ($`rho = +0.92`$, 95% CL $`Delta chi^2 \le 5.99`$). Evaluates the unmodified canonical $`kappa_X = 1.0`$ benchmark across both near-degenerate ($`M_X = 1.05 M_{\mathrm{KK}}`$) and heavy `(-,+)` bidoublet ($`M_X = 2.0 M_{\mathrm{KK}}`$) spectra, plus the full $`(kappa_X, M_X / M_S)`$ sign-crossover curve.
2. **Minimal bulk flavor alignment ($`U(2)/U(3)/A_4`$) for kaon $`eps_K`$:** exact 2D nested GL16/GL32 $`R_4`$ evaluation comparing anarchic $`Y_* = 3`$, lower NDA-safe $`Y_* in \{1.5, 2.0\}`$, and minimal down-sector bulk alignment `eps_align`.
3. **Neutral LZP reordering on the exact leading-log $`\mathrm{SU}(5)`$ unification hyperplane:** dual Newton/Brent `(-,+)` Bessel root-finding, 2-loop Machacek-Vaughn $`\mathrm{SU}(5)`$ RGE + split-matter $`Delta delta_{\mathrm{UV}}`$, exact $`Z_3^B`$ Dirac rigidity (proving Majorana splitting is forbidden for $`3B = +-1 mod 9`$), $`s`$-wave freeze-out approximation $`Omega h^2`$ vs Planck (0.1200), exact GL16/GL32 5D Bessel triple overlap $`O_V(c)`$ with $`f_{Z_R}^{(1)}(z_{\mathrm{IR}}) / f_Z^{(0)}(z_{\mathrm{IR}}) = sqrt(2 L)`$ and $`1 / \cos(theta_R) = c_W / sqrt(\cos 2 theta_W)`$, and spin-independent xenon scattering $`sigma_{\mathrm{SI}}`$ vs LZ 2024 for $`5bar_d`$ ($`nu_L'`$), custodial $`\mathrm{SU}(2)_R`$-charged sterile $`1_N`$, and complete $`\mathrm{SO}(5) x U(1)_X`$ singlet $`1_N^{(0)}`$.
4. **Exact 5D gravity EFT cutoff $`N_{\mathrm{KK}}^{M_5} = M_5 / (pi k)`$ vs joint survival window:** systematic confrontation across $`L_5 in \{28, 30, 32, 34, 36\}`$ and $`N_{\mathrm{KK}}^{M_5} in \{0.845, 1, 2, 3\}`$ plus four paired negative controls.

## Does Not Prove

This study does not prove a UV-complete 5D quantum gravity theory above $`M_5`$, nor does it formalize the 1-loop Passarino-Veltman Feynman-parameter integrals, 2-loop RK4 gauge running, Bessel roots, 5D triple-overlap integrals, $`s`$-wave freeze-out relic densities, or LZ 2024 nuclear recoil rates inside Lean (those are computed and dual-verified in compiled pure-stdlib Rust and independently cross-checked in TypeScript). It uses a non-relativistic $`s`$-wave freeze-out approximation (not a full thermally averaged relativistic Gondolo-Gelmini Boltzmann integration across poles) and does not model $`s`$-channel first KK-graviton exchange (whose pole proximity $`2 m_{LZP} / m_{grav}^{(1)}`$ is reported explicitly for every scenario). In kaon $`eps_K`$, QCD running inputs are held fixed at $`3.5\,\mathrm{TeV}`$ and subleading $`O(1/L)`$ propagator terms in $`R_4`$ are omitted. It does not claim that canonical $`kappa_X = 1.0`$ with near-degenerate $`M_X = 1.05 M_{\mathrm{KK}}`$, anarchic $`Y_* = 3`$ flavor at $`3.46\,\mathrm{TeV}`$, or a thermal $`5bar_d`$ Dirac doublet survives: all three are shown quantitatively to fail and are reported candidly.

## Reproducibility and Parameter Disclosure

- **Zero PRNGs:** 100% deterministic quadrature (GL16/GL32), safeguarded Newton/Brent root-finding, and two-sided Kogbetliantz 3x3 SVD.
- **Continuous inputs ($`k_{\mathrm{continuous}} = 7`$, zero hidden factors):**
  1. PDG 2024 EWPT: $`v = 246.22\,\mathrm{GeV}`$, $`M_Z = 91.188\,\mathrm{GeV}`$, $`M_W = 80.3692\,\mathrm{GeV}`$, $`m_t = 172.69\,\mathrm{GeV}`$, $`\sin^2 theta_W = 0.23129`$, $`S = -0.01 +- 0.07`$, $`T = +0.04 +- 0.06`$, $`rho = +0.92`$.
  2. 2-loop RGE inputs: $`alpha_{\mathrm{em}}^-1(M_Z) = 127.930`$, $`alpha_s(M_Z) = 0.1180`$, $`m_t(MSbar) = 162.5\,\mathrm{GeV}`$, $`m_b(M_Z) = 2.855\,\mathrm{GeV}`$, $`m_{\mathrm{tau}} = 1.74617\,\mathrm{GeV}`$.
  3. UTfit kaon bound (fixed $`3.5\,\mathrm{TeV}`$ QCD running inputs, $`O(1/L)`$ $`R_4`$ terms omitted): $`|\mathrm{Im} C_4^K(M_{\mathrm{KK}})| \le 3.90625 \times 10^{-11}\,\mathrm{TeV}^-2`$, $`alpha_s(3.5\,\mathrm{TeV}) = 0.0802`$, $`m_d = 2.2\,\mathrm{MeV}`$, $`m_s = 45\,\mathrm{MeV}`$, `anarchic_cp_phase = 0.5`.
  4. Cosmology and direct detection ($`s`$-wave freeze-out approximation): Planck $`Omega h^2 = 0.1200 +- 0.0012`$, LZ 2024 $`sigma_{\mathrm{SI}}(1\,\mathrm{TeV}) = 3.9 \times 10^{-46}\,\mathrm{cm}^2`$, Xe ($`Z = 54`$, $`A = 131.293`$).
  5. Warped 5D geometry: $`M_{\mathrm{Pl}} = 1.220890 \times 10^{19}\,\mathrm{GeV}`$, golden-ratio warp $`q = phi^2`$, baseline $`k / M_{\mathrm{Pl},\mathrm{red}} = 0.231`$ ($`L_5 = 34`$ gives $`M_{\mathrm{KK}} = 3.4595\,\mathrm{TeV}`$).
  6. Custodial $`5 = (2,2) + (1,1)`$ top-partner parameters: canonical unmodified $`kappa_X = 1.00`$, $`M_S = \max(1.5\,\mathrm{TeV}, 0.65 M_{\mathrm{KK}})`$, near-degenerate $`M_X = \max(1.6\,\mathrm{TeV}, 1.05 M_{\mathrm{KK}})`$ vs heavy `(-,+)` bidoublet $`M_X = \max(1.6\,\mathrm{TeV}, 2.00 M_{\mathrm{KK}})`$ and bidoublet-led negative control $`M_X = 1.6\,\mathrm{TeV}`$, $`M_S = 8.0\,\mathrm{TeV}`$.
  7. Tuned sterile $`1_N`$ bulk-mass funnel solutions (matching $`s`$-wave $`Omega h^2 = 0.1200`$): $`c(L_5=34, 3.46\,\mathrm{TeV}) = -0.41201`$, $`c(L_5=32, N_{\mathrm{KK}}=3, 3.55\,\mathrm{TeV}) = -0.40402`$, $`c(L_5=32, N_{\mathrm{KK}}=2, 6.52\,\mathrm{TeV}) = -0.33977`$, $`c(L_5=32, N_{\mathrm{KK}}=1, 18.43\,\mathrm{TeV}) = -0.09168`$.
- **Discrete structural choices ($`k_{\mathrm{discrete}} = 4`$):**
  1. Bulk custodial $`\mathrm{SO}(5) x U(1)_X`$ with $`P_{LR}`$ symmetry protecting `Z -> b_L bbar_L` and $`T_{\mathrm{tree}} = 0`$.
  2. Top-partner multiplet $`5 = (2,2)_{2/3} + (1,1)_{2/3}`$ ($`T_{5/3}, X_{2/3}, T_s`$) with exact 3x3 SVD and Lavoura-Silva 1-loop $`(Delta S_{\mathrm{top}}, Delta T_{\mathrm{top}})`$.
  3. $`Z_3^B`$ proton-safe bulk-split $`\mathrm{SU}(5)`$ multiplets ($`10_Q, 10_u, 10_e, 5bar_d, 5bar_L`$) plus optional SM-singlet custodial $`\mathrm{SU}(2)_R`$-charged $`1_N`$ ($`3B = +1 mod 9`$) or complete singlet $`1_N^{(0)}`$.
  4. 5D gravity cutoff grid $`L_5 in \{28, 30, 32, 34, 36\}`$ crossed with $`N_{\mathrm{KK}}^{M_5} in \{0.845, 1, 2, 3\}`$.
- **Cryptographic artifacts:**
  - `results-smoke.json` payload SHA-256: `2b69fceb3643dd8a004c90968a1186fb7606715127f06f52c448f86953ff6c5a`
  - `results-full.json` payload SHA-256: `98919d92b12c6b952c880b93f99fff0a30b5555d4608215eb74f675da5c55e56`

### Dual-Method Precision Cross-Checks

| Observable | Cross-check pair | Max discrepancy |
| --- | --- | --- |
| Tree-level $`S`$ overlap integral | GL16 vs GL32 / Analytic vs GL32 | $`6.99 \times 10^{-15}`$ / $`2.18 \times 10^{-15}`$ (rel) |
| `Z -> b_L bbar_L` overlap | Analytic vs GL32 | $`1.29 \times 10^{-14}`$ (rel) |
| 2D nested kaon $`R_4`$ | Analytic vs GL32 / GL16 vs GL32 | $`2.06 \times 10^{-15}`$ / $`1.33 \times 10^{-15}`$ (rel) |
| Lavoura-Silva $`theta_+-`$ / $`chi_{s,+-}`$ | Closed form vs Feynman GL32 | $`1.98 \times 10^{-15}`$ / $`4.70 \times 10^{-15}`$ (rel) |
| 3x3 $`Delta T_{\mathrm{top}}`$ | Closed form vs Feynman GL32 / GL16 vs GL32 | $`4.77 \times 10^{-14}`$ / $`2.69 \times 10^{-14}`$ (abs) |
| 3x3 $`Delta S_{\mathrm{top}}`$ | Closed form vs Feynman GL32 / GL16 vs GL32 | $`0.00 \times 10^{+0}`$ / $`1.11 \times 10^{-15}`$ (abs) |
| Singlet limit (`M_X -> inf`) | 3x3 SVD vs analytic `Delta T` / `Delta S` | $`8.05 \times 10^{-16}`$ / $`3.73 \times 10^{-16}`$ (abs) |
| Live $`1/eps`$ UV-pole cancellation | Ward residual `Delta T` / `Delta S` | $`2.68 \times 10^{-11}`$ (`<1e-15` rel) / $`1.11 \times 10^{-15}`$ |
| 5D Bessel overlap $`O_V(c)`$ ($`1_N`$) | GL16 vs GL32 / TS vs Rust | $`1.05 \times 10^{-15}`$ / $`1.11 \times 10^{-16}`$ (abs) |
| `(-,+)` Bessel root $`J_{c-1/2}(x)=0`$ | Safeguarded Newton vs Brent / TS vs Rust | $`9.99 \times 10^{-16}`$ / $`9.99 \times 10^{-16}`$ (abs) |
| Rust vs TypeScript independent replay | 50+24 EWPT rows $`\vert Delta T\vert`$ / $`\vert Delta S\vert`$ | $`9.86 \times 10^{-15}`$ / $`2.28 \times 10^{-15}`$ (abs) |

## Part 1: Custodial $`\mathrm{SO}(5) x U(1)_X`$ + $`P_{LR}`$ and 1-Loop Top-Partner $`(Delta S_{\mathrm{top}}, Delta T_{\mathrm{top}})`$

Under bulk custodial $`\mathrm{SO}(5) x U(1)_X`$ with $`P_{LR}`$ symmetry ($`g_L = g_R`$, $`T_L^3(b_L) = T_R^3(b_L) = -1/2`$, $`T_L^3(H) + T_R^3(H) = 0`$), tree-level custodial breaking vanishes ($`T_{\mathrm{tree}} = 0`$, $`delta g_{b_L}^{tree} = 0`$). In the 3x3 top-partner mass matrix for $`5 = (2,2)_{2/3} + (1,1)_{2/3}`$ with explicit partial-compositeness Yukawas $`y_{qS} = Y_* f_{Q3}`$, $`y_{X0} = kappa_X Y_* f_{u3}`$, $`y_{XS} = kappa_X Y_*`$, we evaluate BOTH 1-loop $`Delta T_{\mathrm{top}}`$ AND 1-loop $`Delta S_{\mathrm{top}}`$ from the exact same 3x3 SVD and fit $`S_{\mathrm{total}} = S_{\mathrm{tree}} + Delta S_{\mathrm{top}}`$ against PDG 2024 `(S, T)`:

| EWPT regime ($`M_S = 0.65 M_{\mathrm{KK}}`$) | $`M_{\mathrm{KK}}^{\min}`$ (95% CL, TeV) | `S_tree` | $`Delta S_{\mathrm{top}}`$ | `S_total` | $`T`$ or $`Delta T_{\mathrm{top}}`$ | $`Delta chi^2`$ at $`3.46\,\mathrm{TeV}`$ | Status at $`3.46\,\mathrm{TeV}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bare non-custodial $`(S, T_{\mathrm{bare}})`$ | 5.84 (5.835) | 0.0309 | 0.0000 | 0.0309 | $`+0.3285`$ | 119.14 | FAIL ($`delta g_{b_L} = -3.69 \times 10^{-3}`$) |
| Custodial strict $`T = 0`$ | 5.62 (5.621) | 0.0309 | 0.0000 | 0.0309 | 0.0000 | 9.77 | TENSION |
| Canonical $`kappa_X = 1.0`$, $`M_X = 1.05 M_{\mathrm{KK}}`$ ($`Y_* = 2.0`$) | 10.45 (10.452) | 0.0309 | $`+0.0012`$ | 0.0320 | $`-0.0542`$ | 29.70 | **FAIL** (bidoublet drives $`Delta T < 0`$) |
| Canonical $`kappa_X = 1.0`$, $`M_X = 2.00 M_{\mathrm{KK}}`$ ($`Y_* = 2.0`$) | 2.38 (2.385) | 0.0309 | $`+0.0017`$ | 0.0325 | $`+0.0348`$ | 3.09 | **PASS** ($`m_{T_1}=2.26, m_{T_{5/3}}=6.92\,\mathrm{TeV}`$) |
| Canonical $`kappa_X = 1.0`$, $`M_X = 2.00 M_{\mathrm{KK}}`$ ($`Y_* = 3.0`$) | 1.98 (1.975) | 0.0309 | $`+0.0036`$ | 0.0345 | $`+0.0929`$ | 0.98 | **PASS** ($`m_{T_1}=2.27, m_{T_{5/3}}=6.92\,\mathrm{TeV}`$) |
| Custodial optimal $`Delta T_{\mathrm{opt}}(S_{\mathrm{tree}})`$ floor | 1.51 (1.513) | 0.0309 | 0.0000 | 0.0309 | $`+0.0722`$ | 0.34 | PASS (LHC gluon `4.0/5.5 TeV` sets `1.63/2.24 TeV`) |

### Explicit $`(kappa_X, M_X / M_S)`$ Sign-Crossover Curve ($`M_{\mathrm{KK}} = 3.46\,\mathrm{TeV}, Y_* = 2.0, M_S = 0.65 M_{\mathrm{KK}}`$)

At canonical unmodified $`kappa_X = 1.0`$, $`Delta T_{\mathrm{top}}`$ crosses zero at **$`M_X / M_{\mathrm{KK}} = 1.485`$** ($`M_X / M_S = 2.285`$). A near-degenerate bidoublet ($`M_X = 1.05 M_{\mathrm{KK}}`$, $`M_X / M_S = 1.62`$) yields negative $`Delta T_{\mathrm{top}} = -0.0542`$ at $`kappa_X = 1.0`$ and requires $`kappa_X < 0.7428`$ to turn positive. By contrast, a physical heavy `(-,+)` bidoublet ($`M_X \ge 2.0 M_{\mathrm{KK}}`$, $`M_X / M_S \ge 3.08`$, naturally realized by a UV-leaning `(-,+)` $`(2,2)`$ bulk mass $`c_X \sim 0.25`$) keeps $`Delta T_{\mathrm{top}} > 0`$ across the entire coupling interval $`kappa_X in [0, 2]`$ with zero coupling suppression ($`kappa_X = 1.0`$):

| $`M_X / M_{\mathrm{KK}}`$ | $`M_X / M_S`$ | $`Delta T_{\mathrm{top}}`$ at $`kappa_X = 1.0`$ | $`Delta S_{\mathrm{top}}`$ at $`kappa_X = 1.0`$ | $`Delta chi^2`$ at $`kappa_X = 1.0`$ | First $`Delta T = 0`$ crossing $`kappa_X^{zero}`$ | Min $`Delta T_{\mathrm{top}}`$ on $`kappa_X in [0, 2]`$ |
| --- | --- | --- | --- | --- | --- | --- |
| 1.05 | 1.62 | $`-0.0542`$ | $`+0.0012`$ | 29.70 (FAIL) | 0.7428 | $`-0.0702`$ (at $`kappa_X = 1.18`$) |
| 1.50 | 2.31 | $`+0.0013`$ | $`+0.0014`$ | 9.75 (FAIL) | 1.0103 | $`-0.0175`$ (at $`kappa_X = 1.26`$) |
| 2.00 | 3.08 | $`+0.0348`$ | $`+0.0017`$ | 3.09 (PASS) | none ($`> 0`$ on $`[0, 2]`$) | $`+0.0150`$ (at $`kappa_X = 1.34`$) |
| 2.50 | 3.85 | $`+0.0551`$ | $`+0.0019`$ | 1.00 (PASS) | none ($`> 0`$ on $`[0, 2]`$) | $`+0.0354`$ (at $`kappa_X = 1.40`$) |

## Part 2A: Minimal Bulk Flavor Alignment for Kaon $`eps_K`$

At $`L_5 = 34`$, the 5D Yukawa NDA ceiling is $`Y_*^{NDA} = 3.591`$ ($`N_{\mathrm{KK}}^{NDA} = 4.081`$). With fixed $`3.5\,\mathrm{TeV}`$ QCD inputs ($`alpha_s = 0.0802`$, $`m_d = 2.2\,\mathrm{MeV}`$, $`m_s = 45\,\mathrm{MeV}`$), `anarchic_cp_phase = 0.5`, and leading $`R_4`$ (omitting subleading $`O(1/L)`$ propagator corrections):

| $`Y_*`$ | $`Y_* / Y_*^{NDA}`$ | Anarchic ($`eps_{\mathrm{align}} = 1`$) at $`3.46\,\mathrm{TeV}`$ | Anarchic $`M_{\mathrm{KK}}^{\min}`$ (TeV) | Max `eps_align` for $`3.46\,\mathrm{TeV}`$ | Aligned benchmark (`eps_align`) at $`3.46\,\mathrm{TeV}`$ |
| --- | --- | --- | --- | --- | --- |
| 3.0 | 83.5% | `4.51x` UTfit (FAIL) | 7.27 | 0.2215 | $`eps = 0.20`$: `0.90x` PASS ($`M_{\mathrm{KK}}^{\min} = 3.29\,\mathrm{TeV}`$) |
| 2.0 | 55.7% | `10.16x` UTfit (FAIL) | 10.83 | 0.0984 | $`eps = 0.05`$: `0.51x` PASS ($`M_{\mathrm{KK}}^{\min} = 2.48\,\mathrm{TeV}`$) |
| 1.5 | 41.8% | `18.06x` UTfit (FAIL) | 14.38 | 0.0554 | $`eps = 0.05`$: `0.90x` PASS ($`M_{\mathrm{KK}}^{\min} = 3.29\,\mathrm{TeV}`$) |

## Part 2B: Neutral LZP Reordering, $`Z_3^B`$ Dirac Rigidity, Exact 5D Overlaps, and LZ 2024

On the exact leading-log 5-multiplet $`\mathrm{SU}(5)`$ gauge-unification hyperplane $`(7/8) w_Q - (5/8) w_u - (1/4) w_e - (3/8)(w_d - w_L) = 0`$, setting $`c(5bar_d) = c(5bar_L)`$ preserves $`w_d - w_L = 0`$ ($`Delta delta_{\mathrm{UV}} = 0.0382 \le 0.05`$), and any SM-singlet $`1_N`$ has $`I(1_N) = 0`$. However, exact $`Z_3^B`$ (`3B mod 9`) forces every `q in {1, 8} mod 9` LZP to be a Dirac fermion ($`2q in \{2, 7\} \neq 0 mod 9`$, strictly forbidding inelastic Majorana splitting). Moving $`c_{\mathrm{d3}} = c_{\mathrm{L3}}`$ toward the IR in reordered $`5bar_d`$ scenarios also induces unprotected tree-level `Z -> b_R bbar_R` and `Z -> tau_L tau_L` vertex shifts (since $`P_{LR}`$ protects $`b_L`$ but not $`b_R`$ or $`tau_L`$), in addition to catastrophic LZ 2024 SM $`Z`$-exchange exclusion.

For the $`\mathrm{SU}(2)_L`$ doublet $`5bar_d`$ benchmark, the corrected Cirelli-Fornengo-Strumia $`s`$-wave coannihilation cross section yields $`Omega h^2(1.1\,\mathrm{TeV}) = 0.122`$ (verified inside $`[0.11, 0.13]`$). For the SM-singlet custodial $`\mathrm{SU}(2)_R`$-charged $`1_N`$ ($`T_L^3 = Y = 0`$, $`T_R^3 = +1/2`$, $`X = -1/2`$, $`3B = +1 mod 9`$), the exact 5D profile normalization $`f_{Z_R}^{(1)}(z_{\mathrm{IR}}) / f_Z^{(0)}(z_{\mathrm{IR}}) = sqrt(2 L)`$, custodial mixing $`1 / \cos(theta_R) = c_W / sqrt(\cos 2 theta_W)`$, dual-verified GL16/GL32 5D Bessel overlap $`O_V(c) = (O_L(c) + O_R(c))/2`$, and non-double-counted IR $`Z_R^{(1)}`$ final-state channel weights ($`W_H = c_R^4 / 4 = 0.1222`$ (0.122192) for the complex Higgs doublet $`h Z_L + W_L^+ W_L^-`$, $`W_{q3L} = 6 [(-c_R^2/2 - 2 s_R^2/3) O_{f0}(7/24)]^2 = 0.1278`$ (0.127820), $`W_{tR} = 3 [(-2 s_R^2/3) O_{f0}(5/24)]^2 = 0.0142`$ (0.014162), total $`W_{\mathrm{tot}} = 0.2642`$ (0.264174), plus open $`1_N 1_{\mathrm{Nbar}}`$ width $`beta [(O_L^2 + O_R^2)(1 - r) + 6 O_L O_R r] / 4`$ when $`m_{Z_R} > 2 m_{1_N}`$) give:

| Scenario ($`s`$-wave freeze-out approx) | $`M_{\mathrm{KK}}`$ (TeV) | $`c_{\mathrm{LZP}}`$ ($`O_V`$) | $`m_{\mathrm{LZP}}`$ vs colored (TeV) | $`2 m / m_{grav1}`$ | $`Omega h^2`$ | $`sigma_{\mathrm{SI}}`$ ($`cm^2`$) | $`sigma_{\mathrm{SI}} / LZ 2024`$ | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Baseline $`10_u`$ ($`c = 5/24`$) | 3.46 | 0.208 (N/A) | 6.70 (colored) | 1.011 | N/A | N/A | N/A | EXCLUDED CHAMP ($`T_{\mathrm{RH}} \le 223\,\mathrm{GeV}`$) |
| $`5bar_d`$ $`nu_L'`$ ($`c_d = c_L = 3/24`$) | 3.46 | 0.125 (N/A) | $`6.21 < 6.70`$ | 0.937 | 3.63 | $`2.31 \times 10^{-39}`$ | `9.55e+5 x` | EXCLUDED (LZ 2024 + $`b_R, tau_L`$ shifts) |
| $`5bar_d`$ $`nu_L'`$ ($`c_d = c_L = 0`$) | 3.46 | 0.000 (N/A) | $`5.43 < 6.70`$ | 0.820 | 2.79 | $`2.31 \times 10^{-39}`$ | `1.09e+6 x` | EXCLUDED (LZ 2024 + $`b_R, tau_L`$ shifts) |
| IR $`10_e`$ + $`5bar_d`$ ($`c_d = c_L = 0`$) | 3.46 | 0.000 (N/A) | $`5.43 < 5.96`$ | 0.820 | 2.79 | $`2.31 \times 10^{-39}`$ | `1.09e+6 x` | EXCLUDED (LZ 2024 + $`b_R, tau_L`$ shifts) |
| Sterile $`1_N`$ ($`\mathrm{SU}(2)_R`$, $`c = 0`$) | 3.46 | 0.000 (0.490) | $`5.43 < 6.70`$ | 0.820 | 0.0105 | $`2.03 \times 10^{-44}`$ | `9.56 x` | EXCLUDED (subdominant + LZ 2024) |
| Sterile $`1_N`$ ($`\mathrm{SU}(2)_R`$, funnel) | 3.46 | $`-0.412`$ (0.377) | $`2.10 < 6.70`$ | 0.316 | 0.1200 | $`1.20 \times 10^{-44}`$ | `14.71 x` | EXCLUDED (matches Planck, fails LZ 2024) |
| Sterile $`1_N`$ ($`L_5=32, N_{\mathrm{KK}}=3`$) | 3.55 | $`-0.404`$ (0.380) | $`2.25 < 6.87`$ | 0.331 | 0.1200 | $`9.77 \times 10^{-45}`$ | `11.14 x` | EXCLUDED (matches Planck, fails LZ 2024) |
| Sterile $`1_N`$ ($`L_5=32, N_{\mathrm{KK}}=2`$) | 6.52 | $`-0.340`$ (0.401) | $`5.42 < 12.62`$ | 0.434 | 0.1200 | $`9.55 \times 10^{-46}`$ | `0.452 x` | **PASS** (`2.2x` below LZ 2024 + Planck) |
| Sterile $`1_N`$ ($`L_5=32, N_{\mathrm{KK}}=1`$) | 18.43 | $`-0.092`$ (0.469) | $`25.73 < 35.70`$ | 0.729 | 0.1200 | $`2.04 \times 10^{-47}`$ | `0.002 x` | **PASS** (`492x` below LZ 2024 + Planck) |
| Complete singlet $`1_N^{(0)}`$ ($`c = 0`$) | 3.46 | 0.000 (N/A) | $`5.43 < 6.70`$ | 0.820 | non-thermal | 0 (tree) | 0 | CLEARS LZ 2024 (radion or $`T_{\mathrm{RH}} \le 181\,\mathrm{GeV}`$) |

With the exact `sqrt(2 L)` IR normalization and $`c`$-dependent 5D Bessel overlap $`O_V(c)`$, $`1_N`$ is decisively excluded by LZ 2024 at $`M_{\mathrm{KK}} \sim 3.5\,\mathrm{TeV}`$ (`9.6x` to `14.7x` above the bound), yet **still survives cleanly at $`L_5 = 32, N_{\mathrm{KK}}^{M_5} = 2`$ ($`M_{\mathrm{KK}} = 6.52\,\mathrm{TeV}`$, $`sigma_{\mathrm{SI}} = 0.452x`$ LZ 2024, $`2 m_{LZP} / m_{grav1} = 0.434`$ well below the unmodeled first KK-graviton pole) and deeply at $`L_5 = 32, N_{\mathrm{KK}}^{M_5} = 1`$ ($`M_{\mathrm{KK}} = 18.43\,\mathrm{TeV}`$, $`sigma_{\mathrm{SI}} = 0.002x`$ LZ 2024)**.

## Part 3: 5D Gravity EFT Cutoff $`N_{\mathrm{KK}}^{M_5}`$ vs Joint Survival Window and Negative Controls

Under $`(k / M_{\mathrm{Pl},\mathrm{red}})^2 (M_5 / k)^3 = 1`$, $`N_{\mathrm{KK}}^{M_5} = M_5 / (pi k) \ge 1`$ requires $`k / M_{\mathrm{Pl},\mathrm{red}} \le pi^{-3/2} = 0.1796`$ (below the 0.231 baseline where $`N_{\mathrm{KK}}^{M_5} = 0.845 < 1`$). Evaluating 1-loop custodial EWPT at **canonical unmodified $`kappa_X = 1.0`$, $`M_X = \max(1.6, 2.0 M_{\mathrm{KK}})`$, $`M_S = \max(1.5, 0.65 M_{\mathrm{KK}})`$, $`Y_* = 2.0`$** with full $`S_{\mathrm{total}} = S_{\mathrm{tree}} + Delta S_{\mathrm{top}}`$:

| $`L_5`$ | $`N_{\mathrm{KK}}^{M_5}`$ | $`M_5 / k`$ | $`k / M_{\mathrm{Pl},\mathrm{red}}`$ | $`M_{\mathrm{KK}}`$ (TeV) | $`m_{g^{(1)}}`$ (TeV) | `S_total` ($`Delta S_{\mathrm{top}}`$) | $`Delta T_{\mathrm{top}}`$ | $`Delta chi^2`$ ($`Y_*=2`$) | $`Delta delta_{\mathrm{UV}}`$ (`%` NDA) | Anarchic $`Y_*=3`$ $`eps_K`$ | Joint (aligned) | Joint (anarchic) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 28 | `1..3` | `3.14..9.42` | `0.180..0.035` | `866..167` | `2125..409` | $`< 2 \times 10^{-5}`$ | $`< 8 \times 10^{-5}`$ | `4.17..4.16` | `0.647..0.531` (`163..133%`) | $`< 0.002x`$ | FAIL ($`\mathrm{SU}(5)`$ NDA) | FAIL |
| 30 | 1 | 3.14 | 0.180 | 126.3 | 310.1 | $`2.8 \times 10^{-5}`$ | `+1.2e-4` | 4.15 | 0.409 (103%) | `0.003x` | FAIL ($`\mathrm{SU}(5)`$ NDA) | FAIL |
| 30 | 2 | 6.28 | 0.0635 | 44.67 | 109.6 | $`2.2 \times 10^{-4}`$ | `+7.2e-4` | 4.07 | 0.338 (84.9%) | `0.024x` | **PASS** | **PASS** |
| 30 | 3 | 9.42 | 0.0346 | 24.32 | 59.67 | $`7.1 \times 10^{-4}`$ | `+2.0e-3` | 3.92 | 0.296 (74.4%) | `0.081x` | **PASS** | **PASS** |
| 32 | 1 | 3.14 | 0.180 | 18.43 | 45.24 | 0.0012 (`+1.5e-4`) | $`+0.0032`$ | 3.80 | 0.174 (43.8%) | `0.150x` | **PASS** (+ $`1_N`$ DM) | **PASS** |
| 32 | 2 | 6.28 | 0.0635 | 6.52 | 15.99 | 0.0094 (`+7.4e-4`) | $`+0.0155`$ | 2.94 | 0.107 (26.8%) | `1.20x` | **PASS** (+ $`1_N`$ DM) | borderline (`1.2x`) |
| 32 | 3 | 9.42 | 0.0346 | 3.55 | 8.71 | 0.0309 (`+1.6e-3`) | $`+0.0338`$ | 3.02 | 0.067 (16.9%) | `4.04x` | **PASS** | FAIL |
| 34 | 0.845 | 2.66 | 0.231 | 3.46 | 8.49 | 0.0325 (`+1.7e-3`) | $`+0.0348`$ | 3.09 | 0.038 (9.6%) | `4.51x` | FAIL ($`N_{\mathrm{KK}} < 1`$) | FAIL |
| 34 | 1 | 3.14 | 0.180 | 2.69 | 6.60 | 0.0533 (`+2.2e-3`) | $`+0.0449`$ | 4.48 | 0.054 (13.5%) | `7.47x` | **PASS** | FAIL |
| 34 | 2 | 6.28 | 0.0635 | 0.95 | 2.33 | 0.4126 (`+4.2e-3`) | $`-0.1904`$ | 611.0 | 0.117 (29.4%) | `59.8x` | FAIL (LHC + EWPT) | FAIL |
| 36 | `0.845..3` | `2.66..9.42` | `0.231..0.035` | `0.50..0.08` | `1.24..0.19` | `1.46..64.9` | $`-0.2534`$ | $`> 4247`$ | `0.258..0.290` (peak $`N_{\mathrm{KK}}=2`$) | $`> 224x`$ | FAIL (all) | FAIL |

### Paired Negative Controls

1. **Control 1 (Bare non-custodial at $`3.46\,\mathrm{TeV}`$):** $`T_{\mathrm{bare}} = +0.3285`$, $`Delta chi^2 = 119.14`$ (rejected).
2. **Control 2 (Custodial zero-loop $`T = 0`$ at $`3.46\,\mathrm{TeV}`$):** $`Delta chi^2 = 9.77 > 5.99`$ (rejected).
3. **Control 3 (Colored $`10_u`$ CHAMP & Dirac $`5bar_d`$ LZP):** colored $`10_u`$ ($`6.70\,\mathrm{TeV}`$) requires $`T_{\mathrm{RH}} \le 223.4\,\mathrm{GeV}`$, and Dirac $`5bar_d`$ exceeds LZ 2024 by `1.09e6 x` (both rejected).
4. **Control 4 (Wrong-sign $`Delta T_{\mathrm{top}} < 0`$):** bidoublet-led spectrum ($`M_X = 1.6\,\mathrm{TeV}`$, $`M_S = 8.0\,\mathrm{TeV}`$) gives $`Delta S_{\mathrm{top}} = -0.0111`$, $`Delta T_{\mathrm{top}} = -0.4157`$, $`Delta chi^2 = 415.36`$ (and fixed $`Delta T_{\mathrm{top}} = -0.05`$ gives $`Delta chi^2 = 27.35`$), strictly worsening the fit relative to $`T = 0`$ (9.77).

## Lean 4.35.0 Formalization Summary

Module: `code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean` (zero `sorry`, zero custom axioms, zero `native_decide`, zero `open Classical`, 0 hygiene findings under `check-lean-hygiene --strict-portability`, 3/3 probes killed with 0 survived and 0 malformed under `check-lean-refuto`):

1. `thm_csrn_custodial_plr_and_positive_1loop_delta_t_ellipse_lowering`: proves exact tree-level custodial cancellation $`T_{\mathrm{tree}} = 0`$, $`P_{LR}`$ cancellation $`delta g_{b_L}^{tree} = 0`$, bare non-custodial negative controls, exact orthogonal decomposition of PDG $`Delta chi^2(S, T)`$ along $`T_{\mathrm{opt}}(S)`$, strict reduction of $`Delta chi^2`$ for $`0 < Delta T \le T_{\mathrm{opt}}(S)`$ (and strict worsening for $`Delta T < 0`$), existence of strictly lower $`M_{\mathrm{KK}} < M_{\mathrm{KK}}^{\min}(T=0)`$ inside the 95% CL ellipse, and concrete PDG 2024 rational anchor witnesses.
2. `thm_csrn_neutral_lzp_ordering_z3b_dirac_rigidity_and_su5_hyperplane`: proves exact $`Z_3^B`$ proton stability ($`Delta B = 1, 2`$ forbidden; SM Yukawas and `L L H H` allowed), $`\mathrm{SU}(3)_c`$ color-triality reduction, exact $`Z_3^B`$ Dirac rigidity (`q in {1, 8} mod 9 -> q + q != 0`), exact 5-multiplet (+ $`1_N`$) leading-log $`\mathrm{SU}(5)`$ unification hyperplane equivalence with $`I(1_N) = 0`$, explicit $`Z/24`$ witnesses for $`5bar_d`$ and $`1_N`$, and general strict Bessel mass ordering.
3. `thm_csrn_5d_eft_cutoff_and_flavor_alignment_scope_boundary`: proves `N_KK^{M_5} >= 1 <-> M_5 / k >= pi`, conservative sub-unity enclosure witness $`2.657 / 3.14 < 1`$ (enclosing $`2.6562 / pi < 1`$), strict Einstein-Hilbert trade-off ($`M_5 / k`$ up implies $`k / M_{\mathrm{Pl},\mathrm{red}}`$ and $`M_{\mathrm{KK}}`$ strictly down at fixed warp), exact flavor-alignment threshold law `|Im C_4^K| <= cMax <-> epsAlign <= cMax M_KK^2 / aBase`, and fixed-$`(M_{\mathrm{KK}}, S_{\mathrm{RS1}})`$ UV-completion scope boundary separating aligned vs anarchic completions.

## Verbatim Verifier Stdout

```text
=== custodial-so5-rs1-neutral-lzp-lab verifier ===
[PASS] G01 Cryptographic SHA-256, finiteness, disclosure & dual-method quadrature checks :: smoke SHA=2b69fceb3643 | full SHA=98919d92b12c | dT_Feyn=4.77e-14 | dS_Feyn=0.00e+0 | O_1N=1.05e-15
[PASS] G02 Independent TS custodial SO(5) x U(1)_X + P_LR & 1-loop (Delta S_top, Delta T_top) :: 50+24 rows matched (|dT|=9.86e-15, |dS|=2.28e-15) | kx=1: M_X=1.05 dT=-0.0542 (FAIL) vs M_X=2.0 dT=+0.0348 dS=+0.0017 dChi2=3.09 (PASS, min=2.38TeV)
[PASS] G03 Independent TS kaon eps_K & minimal U(2)/U(3)/A_4 bulk flavor alignment contours :: 18/18 contours matched (maxRel=2.04e-16) | Y*=3 anarchic=4.51x (min 7.27 TeV) | Y*=2 eps=0.05=0.51x (PASS, Y*/NDA=0.56)
[PASS] G04 Independent TS neutral LZP reordering, SU(5) hyperplane, Dirac rigidity & LZ 2024 :: 10/10 on SU(5) hyperplane (root=9.99e-16, O_V=1.11e-16) | 1.1TeV doublet Omega=0.122 | 1_N@6.52TeV: O_V=0.401, LZ=0.452x (PASS)
[PASS] G05 Independent TS 5D gravity cutoff N_KK^{M_5} grid & 4 paired negative controls :: 20/20 EH cutoff rows exact | L5=34 baseline N_KK=0.845 (<1), N_KK=2 M_KK=0.95TeV (FAIL) | L5=32 N_KK=2/3 M_KK=6.52/3.55TeV (JOINT PASS) | 4/4 controls caught
[PASS] G06 Lean 4.35.0 module structural, hygiene & theorem sync guard :: 3/3 thm_csrn_* theorems, header closes line 47 (<=60), 0 banned tokens
[PASS] G07 Live perturbed-computation mutant suite (14 mutants) :: 14/14 live mutants killed (0 survived)
[PASS] G08 Public-safety path leak & timeless naming scan :: 4/4 owned files clean (0 private paths, 0 phase/track tokens, 0 em-dashes)
ALL GATES PASSED (8/8)
```
