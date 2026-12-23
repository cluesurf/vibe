# Minimal Extension Unification Experiment

## Architectural Question

The bare $`\{3,4,3,4\}`$ automaton $`U_0`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ establishes six structural results unconditionally ($`\{3,4,3,4\}`$ uniqueness, $`c = 1`$ light-cone bound, palindromic $`T`$/$`CP`$/$`CPT`$ with $`k^* = 4`$ chirality breaking, exact unitarity, path-role interference, and no-signaling). Separate research modules resolve twenty further physics targets via distinct minimal extensions, leaving six major open physics walls. This experiment asks a single disciplined question. What is the smallest backward-compatible extension `U_ext` sitting directly on top of bare $`U_0`$ such that setting its extension registers to trivial recovers $`U_0`$ bit for bit, preserving every bare Tier-A theorem untouched while closing or narrowing as many open physics walls as possible without numerology or invented fits?

## Definition of `U_ext`

The minimal unified extension adds two local registers to the native 24-cell $`\{3,4,3,4\}`$ hardware over $`\mathbb{Z}[\zeta_{72}][1/6]`$ together with one physical scale identification.

1. **Unified directed-edge connection register** $`U_e = (U_e^{grav}, U_e^{gauge}) \in \mathrm{Spin}(4) \times \mathrm{Spin}(10)`$. Its discrete native base lives in $`(2T_L \times 2T_R) \times (W_2 \times U(1)_Y)`$ where $`2T = \mathrm{SL}(2, 3)`$ is the 24-element Hurwitz unit group of the 24-cell itself and $`W_2 = \langle X_3, Z_3, V_H, T_3\rangle \subset \mathrm{SU}(3)`$ acts over $`\mathbb{Z}[\zeta_9][1/6]`$ without finite-subgroup freezing. Covariant streaming replaces bare hop $`S`$ with $`S_{\mathrm{cov}}[U_e]`$, and a gauge-invariant plaquette holonomy phase $`M_{\mathrm{plaq}}[U_e]`$ vanishes identically when $`U_e = (1, 1)`$.
2. **Deterministic memoryless-reversible aperiodic multi-frame clock** on the native $`24 = 8 + 8 + 8`$ orthoplex bank decomposition of the 24-cell. Every 12-beat epoch sweeps all three mutually orthogonal 4-frames (12 antipodal $`D_4`$ root lines). At each epoch rollover, exact Lubotzky-Phillips-Sarnak $`S_5`$ norm-5 Hurwitz generators $`\{1 \pm 2i, 1 \pm 2j, 1 \pm 2k\}`$ (angle `arctan(2)`) rotate the left and right $`\mathrm{Spin}(4)`$ frame factors deterministically using quadratic irrationals `√2`, `√3`, and `√5` computed directly from the integer epoch index.
3. **Fixed physical ultraviolet cutoff** $`a = \ell_{\mathrm{Pl}}`$. Lattice spacing is treated as the physical Planck length rather than an artificial regulator sent to $`a \to 0^+`$, converting ultraviolet continuum limits into finite discrete blocking depths while keeping the mathematical Clay $`a \to 0^+`$ question explicitly separate.

When the edge connection is set to $`U_e = (1, 1)`$ and the frame clock is held fixed, every layer of `U_ext` reduces identically to bare $`U_0`$. No bare Tier-A proof is altered or weakened.

## Live Experimental Verification

All numerical tables below were generated live with zero external dependencies by executing:

```sh
node --experimental-strip-types test/experiment/minimal-extension-unification-lab.ts
```

The implementation lives in [code/physics/minimal-extension-unification-lab.ts](../code/physics/minimal-extension-unification-lab.ts) and the fail-closed runner lives in [test/experiment/minimal-extension-unification-lab.ts](../test/experiment/minimal-extension-unification-lab.ts). All assertions passed in $`237.1\,\mathrm{ms}`$ with zero floating-point PRNGs.

---

## Probe 1 Results

### Exact Reduction to Bare $`U_0`$

Exact BigInt arithmetic over $`\mathbb{Z}[\zeta_9][1/6]`$ verifies $`U_{\mathrm{ext}}[U_e = (1, 1)] = U_0`$ across all five representative state sectors with zero amplitude difference, exact unit norm, and zero memoryless reversal drift.

| Test State | Difference vs $`U_0`$ | Exact Unit Norm | Reversal Difference | Branches |
| :--- | :---: | :---: | :---: | :---: |
| Quiescent vacuum $`\Vert V_1\rangle`$ | 0 | `true` | 0 | 1 |
| Single-vibe excitation | 0 | `true` | 0 | 4 |
| Identical pair ($`M_{\mathrm{pair}}`$ 12-line scatter) | 0 | `true` | 0 | 12 |
| Opposite-sign neutral pair ($`K`$ bounce) | 0 | `true` | 0 | 4 |
| Mixed-role pair ($`M_{\mathrm{meet}}`$ swap) | 0 | `true` | 0 | 2 |

Activating nontrivial $`2T_L \times 2T_R \times W_2 \times U(1)_Y`$ links preserves exact unitarity (`true`), exact memoryless reversal ($`revDiff = 0`$), and exact local gauge covariance $`G \circ U_{\mathrm{ext}}[U_e] = U_{\mathrm{ext}}[U_e^G] \circ G`$ ($`gaugeCovDiff = 0`$), while producing a genuine physical holonomy shift (16 changed basis amplitudes relative to bare $`U_0`$).

### Finite-Cutoff $`D_4`$ vs Cubic $`\mathbb{Z}^4`$ Anisotropy

Direct summation over the 24 unit-normalized $`D_4`$ roots confirms exact fourth-order $`\mathrm{SO}(4)`$ isotropy ($`defect = 8.88 \times 10^{-16}`$) and calibrates the leading tree-level directional velocity splitting to $`(1/5760)(E / M_{\mathrm{Pl}})^4`$ on $`D_4`$ versus $`(1/32)(E / M_{\mathrm{Pl}})^2`$ on cubic $`\mathbb{Z}^4`$, using CODATA 2022 $`M_{\mathrm{Pl}} = 1.22089 \times 10^{19}\,\mathrm{GeV}`$.

| Physical Scale | Energy $`E`$ (GeV) | Cubic $`\mathbb{Z}^4`$ $`O(E^2)`$ | $`D_4`$ $`O(E^4)`$ | $`D_4`$ Suppression Gain | $`D_4`$ / Crab ($`10^{-15}`$) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Electroweak VEV $`v`$ | $`2.46 \times 10^2`$ | $`1.27 \times 10^{-35}`$ | $`2.87 \times 10^{-71}`$ | $`4.43 \times 10^{35}\times`$ | $`2.87 \times 10^{-56}`$ |
| LHC collision ($`14\,\mathrm{TeV}`$) | $`1.40 \times 10^4`$ | $`4.11 \times 10^{-32}`$ | $`3.00 \times 10^{-64}`$ | $`1.37 \times 10^{32}\times`$ | $`3.00 \times 10^{-49}`$ |
| Crab Nebula ($`10^{14}\,\mathrm{eV}`$) | $`1.00 \times 10^5`$ | $`2.10 \times 10^{-30}`$ | $`7.81 \times 10^{-61}`$ | $`2.68 \times 10^{30}\times`$ | $`7.81 \times 10^{-46}`$ |
| UHECR GZK ($`10^{20}\,\mathrm{eV}`$) | $`1.00 \times 10^{11}`$ | $`2.10 \times 10^{-18}`$ | $`7.81 \times 10^{-37}`$ | $`2.68 \times 10^{18}\times`$ | $`7.81 \times 10^{-22}`$ |
| GUT scale ($`2 \times 10^{16}\,\mathrm{GeV}`$) | $`2.00 \times 10^{16}`$ | $`8.39 \times 10^{-8}`$ | $`1.25 \times 10^{-15}`$ | $`6.71 \times 10^7\times`$ | 1.25 |

Tree-level $`D_4`$ cutoff anisotropy sits 45 orders of magnitude below the Crab Nebula bound. The real danger is not tree-level dispersion but dimension-4 quantum loops on a fixed time foliation, which Probe 2 tests directly.

### Discrete Scale Depths and Cusp Horizon

With $`a = \ell_{\mathrm{Pl}}`$ held fixed, infrared scales sit at strictly finite $`b = 2`$ dyadic blocking depths $`k = log_2(M_{\mathrm{Pl}} / \mu)`$ rather than an infinite $`k \to \infty`$ continuum limit.

| Physical Scale | $`\mu`$ (GeV) | $`k`$ from $`M_{\mathrm{Pl}}`$ | $`k`$ from $`M_{\mathrm{Pl},\mathrm{red}}`$ |
| :--- | :---: | :---: | :---: |
| $`\Lambda_{\mathrm{QCD}}`$ ($`N_f = 5`$ MS-bar) | 0.210 | 65.66 | 63.33 |
| $`\Lambda_{\mathrm{QCD}}`$ ($`N_f = 3`$ MS-bar) | 0.332 | 65.00 | 62.67 |
| Proton mass $`m_p`$ | 0.9383 | 63.50 | 61.17 |
| Higgs mass $`M_H`$ | 125.13 | 56.44 | 54.11 |
| Electroweak VEV $`v`$ | 246.22 | 55.46 | 53.14 |
| GUT unification $`M_{\mathrm{GUT}}`$ | $`2.00 \times 10^{16}`$ | 9.25 | 6.93 |

From Planck 2018 ($`H_0 = 67.36 km s^{-1} Mpc^{-1}`$, $`\Omega_\Lambda = 0.6847`$), $`\Lambda_0 = 4.2409 \times 10^{-84}\,\mathrm{GeV}^2`$. This yields $`M_{\mathrm{Pl}}^2 / \Lambda_0 = 3.5148 \times 10^{121}`$ ($`log_{18} = 96.828`$) and $`M_{\mathrm{Pl}}^4 / \rho_\Lambda = 8.8336 \times 10^{122}`$ ($`log_{18} = 97.944`$), bracketed cleanly by $`18^{97} = 5.7734 \times 10^{121} < 10^{122} < 18^{98} = 1.0392 \times 10^{123}`$.

---

## Probe 2 Results

The 24-cell root system partitions cleanly into 3 mutually orthogonal 4-frames ($`3 \times 4 = 12`$ antipodal lines, maximum pairwise orthogonality error $`2.22 \times 10^{-16}`$). Every forward run up to $`N = 10{,}002`$ reverses memorylessly in exact BigInt $`\mathbb{Z}^4`$ Hurwitz arithmetic with exact divisibility by 5 at every epoch step ($`exactBigIntRevDiff = 0`$, $`unitNormDrift = 0`$).

### Residual Lorentz-Violation Tensor Norms

| Beats $`N`$ | Fixed $`O_h \times \mathbb{Z}_t`$ $`Sym^2_0`$ | Fixed $`O_h \times \mathbb{Z}_t`$ $`Sym^4_0`$ | Single Bank $`\mathbb{Z}^4`$ $`Sym^4_0`$ | Periodic $`W(F_4)`$ $`Sym^2_0`$ | Periodic $`W(F_4)`$ $`U_6`$ | Aperiodic Hurwitz $`Sym^2_0`$ | Aperiodic Hurwitz $`Sym^4_0`$ | Aperiodic Hurwitz $`U_6`$ | Exact Rev |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 10 | 0.8660 | 0.5590 | 0.3571 | $`1.00 \times 10^{-1}`$ | 1.0000 | $`1.00 \times 10^{-1}`$ | $`8.66 \times 10^{-2}`$ | 1.00 | 0 |
| 100 | 0.8660 | 0.5590 | 0.3536 | $`1.11 \times 10^{-16}`$ | 1.0000 | $`7.36 \times 10^{-17}`$ | $`1.41 \times 10^{-2}`$ | $`2.86 \times 10^{-1}`$ | 0 |
| `1000` | 0.8660 | 0.5590 | 0.3536 | $`1.11 \times 10^{-16}`$ | 1.0000 | $`6.03 \times 10^{-17}`$ | $`1.41 \times 10^{-3}`$ | $`2.67 \times 10^{-2}`$ | 0 |
| `10000` | 0.8660 | 0.5590 | 0.3536 | $`1.11 \times 10^{-16}`$ | 1.0000 | $`7.31 \times 10^{-17}`$ | $`1.41 \times 10^{-4}`$ | $`1.32 \times 10^{-2}`$ | 0 |

Three geometric facts stand out immediately.

1. Any single orthoplex bank (4 beats, $`\mathbb{Z}^4`$ symmetry) annihilates $`Sym^2_0`$ whenever `4 | N` (hence $`N = 100, 1000, 10000`$ hit float roundoff $`~10^{-16}`$), yet leaves a permanent hypercubic $`Sym^4_0 = 1/\sqrt{8} = 0.3536`$ floor.
2. Sweeping all 3 native orthoplex banks (12 beats, $`W(F_4)`$) annihilates both $`Sym^2_0`$ and $`Sym^4_0`$ to $`< 10^{-16}`$ at every epoch multiple ($`N = 12, 120, 1200, 9996`$), with exact worst-case non-multiple-of-4 boundary envelopes $`C_{\mathrm{rem}}(Sym^2_0) = 1.000000 / N`$ (measured at $`N = 10, 102, 1002, 10002`$, giving $`1.00 \times 10^{-4}`$ at $`N = 10002`$) and $`C_{\mathrm{rem}}(Sym^4_0) = \sqrt{2} / N = 1.414214 / N`$. However, a periodic $`W(F_4)`$ cycle stays pinned at the spherical 5-design ceiling $`U_6 = 1.0000`$.
3. Composing the 12-beat cycle with the memoryless-reversible LPS $`S_5`$ Hurwitz `arctan(2)` rotation preserves exact 12-beat $`Sym^2_0`$ and $`Sym^4_0`$ annihilation while eroding the rank-6 $`S^3`$ harmonic $`U_6`$ by $`76\times`$ from 1.0000 down to 0.0132 by $`N = 10{,}000`$.

### Empirical Bound Comparison and Honest Caveats

Using the true worst-case boundary coefficient $`C_{\mathrm{rem}}(Sym^2_0) = 1.0`$ (never float roundoff from multiples of 4) and 1-loop coupling $`\alpha / (4\pi) = 5.807 \times 10^{-4}`$, the two leading empirical Lorentz bounds separate cleanly.

For the Crab Nebula synchrotron bound ($`|c_e - c_\gamma| < 10^{-15}`$), fixed-clock $`O_h \times \mathbb{Z}_t`$ yields $`5.03 \times 10^{-4}`$, exceeding the bound by $`5.03 \times 10^{11}\times`$ (excluded). Over the Crab Compton coherence window $`N_{\mathrm{Crab}} = M_{\mathrm{Pl}} / (100\,\mathrm{TeV}) = 1.22 \times 10^{14}`$ beats, the aperiodic time-averaged estimate drops to $`4.76 \times 10^{-18}`$ ($`210\times`$ below the bound).

For cosmological vacuum birefringence ($`|k_F| < 10^{-32}`$), fixed-clock $`O_h \times \mathbb{Z}_t`$ violates the bound by $`5.03 \times 10^{28}\times`$. Across `1 Gpc` propagation ($`N = 1.91 \times 10^{60}`$ beats), time-averaged $`1/N`$ suppression yields $`3.04 \times 10^{-64}`$ ($`3.29 \times 10^{31}\times`$ below the bound).

Two strict caveats remain. First, single-tick ($`N = 1`$) ultraviolet loop momenta near $`M_{\mathrm{Pl}}`$ still see instantaneous `||Q⁽²⁾||_F = √3 / 2` unless protected by an internal 12-state $`A_4`$ quantum frame superposition ($`H_{\mathrm{frame}} = \mathbb{C}^{12}`$ with exact $`A_4`$ Ward identity). Second, exact $`\mathrm{SO}(4; \mathbb{Z}[1/5])`$ Hurwitz coordinates grow in bit-width as $`O(epoch \cdot log_2 5)`$, so a strictly finite-state microscopic realization requires either a large congruence quotient $`\mathrm{SO}(4; \mathbb{Z}/p\mathbb{Z})`$ or carrying the frame in continuous $`\mathrm{Spin}(4)`$ edge links.

---

## Probe 3 Results

### Modular-Flavor Scan Near Native $`\mathbb{Z}[\zeta_{72}]`$ Fixed Points

Exact Dedekind-eta $`\Gamma_3 \cong A_4 / 2T`$ weight-2 triplet modular forms $`Y^{(2)}_3(\tau)`$ satisfy live $`S`$ and $`T`$ modular covariance to $`1.05 \times 10^{-15}`$ and $`8.68 \times 10^{-16}`$. Scanning all six natural $`\{3,4,3,4\}`$ geometric departures $`\varepsilon \in \{1/18, 1/24, 1/36, 1/72, 1/\sqrt{18}, 1/\sqrt{24}\}`$ vertically from $`\tau = \omega = 1/2 + i\sqrt{3}/2`$ and $`\tau = i`$ with zero fitted couplings gives a mixed, candid picture.

| Observable | PDG 2026 | Best Unfitted Candidate | Predicted | Relative Error | Verdict |
| :--- | :---: | :--- | :---: | :---: | :--- |
| $`m_\mu / m_\tau`$ | 0.05946 | $`\varepsilon = 1/18`$ | 0.05556 | `-6.57%` | Near hit |
| $`m_e / m_\mu`$ | 0.00484 | $`\varepsilon^2 = (1/18)^2`$ | 0.00309 | `-36.18%` | Clear failure |
| $`\sin \theta_C = \Vert V_{\mathrm{us}}\Vert`$ | 0.22501 | $`\varepsilon = 1/\sqrt{18}`$ | 0.23570 | `+4.75%` | Near hit |
| $`\sin^2 \theta_{13}`$ (scalar spurion) | 0.02200 | $`\Vert u_\omega(1/24)\Vert`$ | 0.02349 | `+6.78%` | Near hit |
| $`\sin^2 \theta_{13}`$ (bare $`A_4`$ $`M_\nu`$) | 0.02200 | $`M_\nu(\omega + i/72)`$ | 0.45696 | `+1977.07%` | Clear failure |
| $`\sin^2 \theta_{12}`$ (bare $`A_4`$ $`M_\nu`$) | 0.30700 | $`M_\nu(i + i/36)`$ | 0.31107 | `+1.33%` | Near hit (isolated) |
| $`\sin^2 \theta_{23}`$ (bare $`A_4`$ $`M_\nu`$) | 0.54600 | $`M_\nu(\omega + i/\sqrt{18})`$ | 0.61180 | `+12.05%` | Clear failure |

No single geometric departure fits even half of the flavor table simultaneously. At $`\tau = i + i/36`$ where bare $`M_\nu`$ gives $`\sin^2 \theta_{12} = 0.311`$, it simultaneously gives $`\sin^2 \theta_{13} = 0.9354`$. Likewise $`m_e / m_\mu`$ misses by `-36.2%` even at its closest candidate, and scanning roughly 24 rational and square-root values across $`[0.0002, 0.24]`$ makes isolated 5% to 7% scalar coincidences statistically expected by look-elsewhere density alone. Zero-parameter flavor prediction remains genuinely unsolved.

### Exact Two-Loop $`\mathrm{Spin}(10) \to G_{\mathrm{PS}} \to G_{\mathrm{SM}}`$ Unification

Group-theory-derived Machacek-Vaughn 1-loop and 2-loop gauge beta functions reproduce the textbook Standard Model 2-loop matrix to $`6.22 \times 10^{-15}`$. Integrating from PDG 2026 $`M_Z`$ couplings ($`\alpha_{\mathrm{em}}^{-1} = 127.951`$, $`\sin^2 \theta_W = 0.23122`$, $`\alpha_3 = 0.1180`$) yields five exact benchmarks.

| Model | $`log_{10}(M_{\mathrm{PS}} /\,\mathrm{GeV})`$ | $`log_{10}(M_{\mathrm{GUT}} /\,\mathrm{GeV})`$ | $`\alpha_{\mathrm{GUT}}^{-1}`$ | Coupling Miss | Inside $`(40, 46)`$ | $`M_{\mathrm{GUT}} \ge 10^{15}\cdot^5`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Minimal complex $`\Phi(1,2,2) + \Delta_R(10,1,3)`$ | 11.16 | 15.90 | 45.13 | $`2.1 \times 10^{-14}`$ | `true` | `true` |
| Minimal real $`\Phi(1,2,2) + \Delta_R(10,1,3)`$ | 10.96 | 16.08 | 45.63 | $`1.4 \times 10^{-14}`$ | `true` | `true` |
| $`D`$-parity $`\Phi + \Delta_L + \Delta_R`$ | 13.64 | 14.93 | 40.62 | $`2.8 \times 10^{-14}`$ | `true` | `false` |
| Spinor Higgs $`\Phi + \chi_R(4,1,2)`$ | 13.57 | 15.08 | 44.41 | $`2.8 \times 10^{-14}`$ | `true` | `false` |
| Direct SM $`\to \mathrm{SU}(5)`$ control | $`n/a`$ | 13.04 | 42.18 | 4.9 | `true` | `false` |

Minimal non-SUSY $`\mathrm{Spin}(10) \to G_{\mathrm{PS}} \to G_{\mathrm{SM}}`$ with $`\Delta_R(10,1,3)`$ unifies cleanly at $`M_{\mathrm{PS}} = 1.45 \times 10^{11}\,\mathrm{GeV}`$, $`M_{\mathrm{GUT}} = 7.94 \times 10^{15}\,\mathrm{GeV}`$ (proton-decay safe), and $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$. Comparing candidate discrete invariants against 45.13 separates genuine dynamics from coincidences cleanly.

| Candidate Invariant | Value | Error vs 45.13 | Classification |
| :--- | :---: | :---: | :--- |
| Villain self-dual point $`\alpha_{\mathrm{sd}}^{-1} = 2`$ | 2.0 | `-95.57%` | Dynamical fixed point (far too strong) |
| $`D_4`$ coordination and `\|2T\|` | 24.0 | `-46.82%` | Excluded outside window |
| $`\Vert \Phi(E_8)\Vert / 6`$ | 40.0 | `-11.36%` | Unproved integer coincidence |
| $`\Vert \Phi(D_4)\Vert + 18`$ cusp branching | 42.0 | `-6.93%` | Unproved integer coincidence |
| `dim(Spin(10))` | 45.0 | `-0.28%` | Unproved integer coincidence |
| $`2 \times \Vert \Phi(D_4)\Vert`$ | 48.0 | `+6.37%` | Excluded outside window |

Even though $`\dim(\mathrm{Spin}(10)) = 45`$ sits 0.28% from 45.13, no dynamical fixed-point proof links discrete 24-cell lattice bare couplings to MS-bar $`\alpha_{\mathrm{GUT}}^{-1}`$. Treating 42 or 45 as derived predictions would be unjustified numerology.

---

## Probe 4 Verdict

Scoring all six open physics walls under the single unified extension `U_ext` separates real structural progress from genuinely open frontiers.

| Wall | Status Under Bare $`U_0`$ | Status Under Unified `U_ext` | Candid Summary |
| :--- | :--- | :--- | :--- |
| 1. Lorentz symmetry and Crab / birefringence bounds | Obstructed | **Narrowed** | Tree-level $`D_4`$ anisotropy sits at $`7.81 \times 10^{-61}`$ at Crab. Aperiodic $`W(F_4)`$ + LPS $`S_5`$ clocking clears Crab ($`210\times`$ margin) and 1 Gpc birefringence ($`3.3 \times 10^{31}\times`$ margin) over coherent windows and erodes $`U_6`$ $`76\times`$, while single-tick UV loops still require $`A_4`$ frame superposition and finite-bit compression remains open. |
| 2. Non-Abelian gauge fields and chiral fermions | Obstructed | **Closed at cutoff** | Unified $`\mathrm{Spin}(4) \times \mathrm{Spin}(10)`$ links close exact $`2T`$ spinors, non-freezing $`W_2 \subset \mathrm{SU}(3)`$ covariance ($`covDiff = 0`$), exact unitarity, and anomaly-free 16-Weyl matter at $`a = \ell_{\mathrm{Pl}}`$ while reducing to $`U_0`$ with 0 diff. Infinite-volume rough-orbit chiral measure $`j_\eta`$ and analytic hadronization remain open. |
| 3. Yang-Mills mass gap | Obstructed | **Narrowed** | Physical cutoff $`a = \ell_{\mathrm{Pl}}`$ shifts confinement from an infinite $`k \to \infty`$ continuum limit to a finite `63.3–65.7` dyadic blocking steps. This does not solve the Clay $`a \to 0^+`$ problem, and an analytic proof across the $`\mathrm{SU}(3)`$ crossover window $`\beta \in [0.635, 857]`$ remains open. |
| 4. Nonlinear gravity and dynamical geometry | Open | **Narrowed** | $`\mathrm{Spin}(4)`$ edge links supply discrete gravitational spin-connection variables on 24-cell faces with built-in $`a = \ell_{\mathrm{Pl}}`$ UV finiteness and $`O((E/M_{\mathrm{Pl}})^4)`$ isotropy, yet full nonlinear Einstein-Hilbert backreaction and dynamical black hole evaporation are not yet derived directly from `U_ext`. |
| 5. Flavor masses, mixing, Higgs VEV, and $`\alpha_{\mathrm{GUT}}^{-1}`$ | Open | **Still open** | Two-loop $`\mathrm{Spin}(10) \to G_{\mathrm{PS}} \to G_{\mathrm{SM}}`$ unifies cleanly at $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ and $`\Gamma_3`$ organizes three generations, but zero-parameter geometric departures fail to fit all six PDG targets simultaneously, $`\alpha_{\mathrm{GUT}}^{-1}`$ lacks a dynamical attractor, and $`v = 246.22\,\mathrm{GeV}`$ remains unselected. |
| 6. Cosmological constant and low-entropy initial state | Open | **Still open** | Hyperbolic $`\{3,4,3,4\}`$ cusp growth $`18^D`$ accommodates $`10^{122}`$ in fewer than 98 hops ($`18^{97} < 10^{122} < 18^{98}`$), yet `U_ext` provides no dynamical mechanism selecting $`D_\Lambda \approx 97\text{–}98`$ or the primordial initial condition. |

### Bottom Line

One unified, backward-compatible local extension ($`\mathrm{Spin}(4) \times \mathrm{Spin}(10)`$ edge register + aperiodic $`W(F_4)`$ / LPS $`S_5`$ frame clock + fixed $`a = \ell_{\mathrm{Pl}}`$ cutoff) replaces a patchwork of separate extensions without touching a single bare $`U_0`$ Tier-A theorem. It closes finite-cutoff non-Abelian gauge and spinor structure cleanly and narrows Lorentz protection, Yang-Mills scale depth, and gravitational kinematics to explicit finite-step problems.

Parameter-free flavor hierarchies and mixing angles, dynamical selection of $`\alpha_{\mathrm{GUT}}^{-1} \approx 45.1`$ and $`v = 246.22\,\mathrm{GeV}`$, dynamical selection of the cosmological cusp depth $`D_\Lambda \approx 97\text{–}98`$, nonlinear gravitational dynamics from pure microscopic beats, and the Clay $`a \to 0^+`$ Yang-Mills continuum mass gap all remain open and require a deeper principle beyond `U_ext`.
