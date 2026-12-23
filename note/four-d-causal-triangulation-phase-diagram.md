# Non-Perturbative Phase Structure and Finite-Size Scaling in Four-Dimensional 24-Cell Causal Dynamical Triangulations

## Scope and Executive Summary

This note records the analytical derivations, compiled pure-Rust simulation outputs (`code/compute/physics/four-d-causal-triangulation-phase-diagram-rust/`), independent TypeScript verification (`test/verify/four-d-causal-triangulation-phase-diagram-lab.ts`), and custom-axiom-free Lean `4.35.0` formalization (`code/proof/Vibe/FourDCausalTriangulationPhaseDiagram.lean`) for four-dimensional Lorentzian Causal Dynamical Triangulations (CDT) of periodic topology $`S^3 \times S^1`$ ($`\chi_4 = 0`$) seeded by the triangulated 24-cell ($`D_4`$ polytope) and compared against the minimal 16-cell control.

### Dataset Provenance

- **Converged Full Dataset:** `code/compute/physics/four-d-causal-triangulation-phase-diagram-rust/data/results-full.json` (`mode=full`, $`master_{\mathrm{seed}}=2649045668219592742`$, SHA-256 `4d075c957785d82c1f7a44cbde0f418509cca8cf0dd0139fdb558a1b7e2f47d8`).
- **Smoke Dataset:** `code/compute/physics/four-d-causal-triangulation-phase-diagram-rust/data/results-smoke.json` (`mode=smoke`, $`master_{\mathrm{seed}}=2649045668219592742`$, SHA-256 `bcca52cd9f93547cccb5efdd66c94ab7cd008e8922246aad17d9fa853cdc0acd`).
- **Companion Preprint:** `text/0061-four-d-causal-triangulation-phase-diagram/paper.pdf` (16 pages).

### Explicit Open Scope Boundaries

This work does **not** prove global ergodicity or irreducibility of the five local Pachner move pairs on all isomorphism classes of four-dimensional causal triangulations, full infinite-sweep equilibration between 24-cell and 16-cell seeds, existence of an infinite-volume continuum ultraviolet fixed point of four-dimensional quantum gravity, asymptotic spectral-dimension renormalization-group flow $`d_s \to 2`$ in the UV or $`d_s \to 4`$ in the IR, or existence of a massless spin-2 graviton S-matrix. All numerical findings are finite-volume measurements ($`V = N_{41}^{\mathrm{target}} \le 16{,}000`$) on strictly simplicial $`S^3 \times S^1`$ manifolds under frozen-$`\kappa_4`$ detailed balance.

---

## Simplicial Closure and Local Moves

### Simplicial Closure and Volume Threshold

For any closed foliated $`S^3 \times S^1`$ causal triangulation with count vector $`c = (N_0, N_1^{\mathrm{SL}}, N_1^{\mathrm{TL}}, N_2^{\mathrm{SL}}, N_2^{\mathrm{TL}}, N_3^{\mathrm{SL}}, N_3^{\mathrm{TL}}, N_{41}, N_{32})`$, the six exact closure relations are:
- $`2 N_3^{\mathrm{SL}} = N_{41}`$
- $`2 N_3^{\mathrm{TL}} = 4 N_{41} + 5 N_{32}`$
- $`N_2^{\mathrm{SL}} = N_{41}`$
- $`N_2^{\mathrm{TL}} = 2 N_0 + N_{41} + 2 N_{32}`$
- $`2 N_1^{\mathrm{SL}} = 2 N_0 + N_{41}`$
- $`2 N_1^{\mathrm{TL}} = 4 N_0 + N_{32}`$

These force $`\chi_4 = N_0 - N_1 + N_2 - N_3 + N_4 = 0`$ identically (contrasted with $`\partial\Delta^5 \cong S^4`$, which has $`\chi_4 = 2`$) and reduce the nine-count Euclidean Regge gravitational action algebraically to the three-coupling CDT action:
$$S_{\mathrm{CDT}} = -(\kappa_0 + 6\Delta) N_0 + \kappa_4 (N_{41} + N_{32}) + \Delta N_{41}.$$
For unit spacelike squared edge length ($`1`$) and Wick-rotated timelike squared edge length $`\alpha`$, exact $`6 \times 6`$ bordered Cayley-Menger determinants evaluate to $`\det M_{41}(\alpha) = -(8\alpha - 3)`$ and $`\det M_{32}(\alpha) = -(12\alpha - 7)`$, yielding
$$V_{41}^2(\alpha) = \frac{8\alpha - 3}{9216}, \qquad V_{32}^2(\alpha) = \frac{12\alpha - 7}{9216},$$
with joint strict Euclidean positivity if and only if $`\alpha > 7/12`$. At $`\alpha = 1`$, $`V_{41}^2 = V_{32}^2 = 5/9216 > 0`$. At $`\alpha = 1/2`$, $`V_{41}^2 = 1/9216 > 0`$ while $`V_{32}^2 = -1/9216 < 0`$.

### Causal Prism Seeds and Local Move Audits

Subdividing each of the $`24`$ octahedral facets of the 24-cell boundary ($`\pm e_i \pm e_j`$, $`i < j`$) along its canonical lowest-index opposite vertex pair yields a closed simplicial $`S^3`$ complex $`(V, E, F, T_{\mathrm{sp}}) = (24, 120, 192, 96)`$ with zero diagonal collisions and connected-$`S^2`$ vertex links ($`\chi = 2`$). The minimal 16-cell control has $`(8, 24, 32, 16)`$. Lifting either across $`T`$ periodic slabs via the four-simplex staircase prism construction gives $`(N_0, N_{41}, N_{32}) = (24T, 192T, 192T)`$ for the 24-cell and $`(8T, 32T, 32T)`$ for the 16-cell.

All five foliation-preserving local CDT Pachner move pairs preserve all six closure relations and $`\chi_4 = 0`$:
- `(2,8)/(8,2)`: $`\Delta = \pm(1, 4, 2, 6, 8, 3, 12, 6, 0)`$, $`\Delta(N_{41} - 6 N_0) = 0`$, forward proposal ratio $`N_3^{\mathrm{SL}} / (N_0 + 1)`$, selection weight `0.025 / 0.025`.
- `(4,6)/(6,4)`: $`\Delta = \pm(0, 1, 0, 2, 2, 1, 4, 2, 0)`$, $`\Delta(N_{41} - 6 N_0) = \pm 2`$, forward proposal ratio $`N_3^{\mathrm{SL}} / (N_3^{\mathrm{SL}} + 1)`$, selection weight `0.380 / 0.380`.
- `(2,4)/(4,2)`: $`\Delta = \pm(0, 0, 1, 0, 4, 0, 5, 0, 2)`$, $`\Delta(N_{41} - 6 N_0) = 0`$, forward proposal ratio $`N_4 / (N_4 + 2)`$, selection weight `0.070 / 0.070`.
- $`(3,3)`$ self-inverse: $`\Delta = 0`$, ratio $`1`$, selection weight 0.030.
- $`(4,4)`$ self-inverse: $`\Delta = 0`$, ratio $`1`$, selection weight 0.020.

#### Table 1: Live Manifold Audits and Exact Small-System Boltzmann Cross-Checks (`results-full.json`)

| Audit / Channel | $`T`$ or Obs | $`N_0`$ / $`M_{\mathrm{exc}}`$ | $`N_{41}`$ / Exact | $`N_{32}`$ / MC Mean | $`\chi_4`$ / MC SE | Status / $`\vert z\vert`$ |
| :--- | :--- | ---: | ---: | ---: | ---: | :---: |
| 24-cell prism seed | $`T = 10`$ | 240 | 1,920 | 1,920 | 0 | `pass` (0 drift, $`\sum c_t^2 = 187{,}520`$) |
| 16-cell prism seed | $`T = 10`$ | 80 | 320 | 320 | 0 | `pass` (0 drift, $`\sum c_t^2 = 29{,}440`$) |
| Mixed chain (250,000 moves) | $`T = 6`$ | 160 | 1,276 | 1,494 | 0 | `pass` (0 drift, $`N_1^{\mathrm{SL}} = 798`$, $`N_1^{\mathrm{TL}} = 1{,}067`$, $`N_2^{\mathrm{TL}} = 4{,}584`$, slice $`[101, 120]`$) |
| Canonical restore (all 5 pairs) | 5 move pairs | 5/5 | exact | exact | exact | `pass` |
| Boltzmann $`m28_{\mathrm{m82},\mathrm{n0}}`$ (`400k` steps) | $`N_0`$ | 48 | 24.09719 | 24.09877 | 0.00428 | `pass` (0.37) |
| Boltzmann $`m46_{\mathrm{m64},\mathrm{n41}}`$ (`400k` steps) | $`N_{41}`$ | 48 | 97.23134 | 97.22493 | 0.01907 | `pass` (0.34) |
| Boltzmann $`m24_{\mathrm{m42},\mathrm{n32}}`$ (`400k` steps) | $`N_{32}`$ | 144 | 97.27744 | 97.25265 | 0.03680 | `pass` (0.67) |

---

## Phase Diagram and Stability

### Phase Map ($`T = 12`$, $`N_{41}^{\mathrm{target}} = 3{,}600`$)

The full $`8 \times 7`$ grid spans $`\kappa_0 \in \{0.5, 1.0, 1.5, 2.2, 3.0, 3.8, 4.7, 5.8\}`$ and $`\Delta \in \{-0.50, -0.32, -0.18, 0.05, 0.15, 0.35, 0.65\}`$ (1,200 tune + 300 post-freeze + 400 meas sweeps at 14,000 moves/sweep). All 56/56 post-run manifold audits pass. Seven negative-$`\Delta`$ Phase $`B`$/$`C_b`$ grid points overshoot target $`N_{41} = 3{,}600`$ by `1.5x` to `2.95x` ($`mean_{\mathrm{n41}} = 5{,}366`$ to 10,627) after freezing $`\kappa_4`$. Observed phase distribution:
- **Phase $`C`$ (40 points):** $`\kappa_0 \le 4.7, \Delta \ge -0.18`$, plus $`(1.5, -0.32)`$ and $`(3.0, -0.32)`$--$`(4.7, -0.32)`$ (explicitly excluding Phase $`C_b`$ at $`(2.2, -0.32)`$), and the low-volume metastable cylinder trapped at $`(0.5, -0.50)`$ ($`mean_{\mathrm{n41}} = 1{,}041.4`$, $`O4 = 0.0815`$, `max_slice_frac = 0.139`). Exact 40-point ranges: $`f_{\mathrm{max}} = 0.097`$ to 0.215, $`O_3 = 3.5 \times 10^{-5}`$ to $`8.8 \times 10^{-3}`$, $`O_4 = 0.029`$ to 0.088, $`O_2 = 0.401`$ to 1.890 (deep interior $`\kappa_0 \le 3.8, \Delta \ge -0.18`$: $`f_{\mathrm{max}} \le 0.122`$, $`O_3 \le 8.0 \times 10^{-4}`$, $`O_4 \le 0.052`$, $`O_2 = 0.841`$ to 1.890).
- **Phase $`B`$ (9 points):** $`\Delta = -0.50`$ for all $`\kappa_0 \in [1.0, 5.8]`$ plus pre-droplet $`(0.5, -0.32)`$ and $`(1.0, -0.32)`$ (`max_slice_frac = 0.740` to 0.872, $`O4 = 0.281`$ to 0.386, $`O2 = 0.102`$ to 0.387).
- **Phase $`C_b`$ (1 point on the $`V = 3{,}600`$ grid):** $`(2.2, -0.32)`$ ($`O1 = 0.0506 \pm 0.0064`$, $`O2 = 0.665 \pm 0.237`$, $`O3 = 0.0641`$, $`O4 = 0.1776 \pm 0.0815`$, `max_slice_frac = 0.493`). The $`f_{\max}`$ and $`O_3`$ clauses in the $`C_b`$ classifier are empirical moderate-volume thick-stalk heuristics, whereas asymptotic $`C`$ versus $`C_b`$ separation rests strictly on singular-vertex condensation $`O_4`$ (verified at $`(2.2, -0.32)`$ with $`O_4 = 0.178`$).
- **Phase $`A`$ (6 points):** $`\kappa_0 = 5.8`$ for all $`\Delta \in [-0.32, 0.65]`$ ($`O1 = 0.1398`$ to 0.1499, $`O2 = 0.133`$ to 0.240).

### Hysteresis and Curvature Stability

#### Table 2: Hysteresis, Seed Comparison ($`V = 4{,}000`$), and Phase-C Stability Probe (`results-full.json`)

| Diagnostic | $`(\kappa_0, \Delta, \lambda_{R^2})`$ | $`\kappa_4^{\mathrm{frozen}}`$ | $`\langle N_4 \rangle`$ | $`O_1`$ | $`O_2`$ | $`O_3`$ | $`O_4`$ | $`f_{\max}`$ | Phase |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| $`C_{\mathrm{to},A}`$ cold ($`C`$) | `(4.7, +0.60, 0)` | 1.2181 | 5,454.6 | `0.0956(20)` | `0.695(19)` | $`8.65 \times 10^{-4}`$ | `0.0513(11)` | 0.123 | $`C`$ |
| $`C_{\mathrm{to},A}`$ hot ($`A`$) | `(4.7, +0.60, 0)` | 1.1878 | 4,720.0 | `0.1237(25)` | `0.402(19)` | $`3.76 \times 10^{-3}`$ | `0.0732(26)` | 0.161 | $`C`$ |
| $`Cb_{\mathrm{to},B}`$ cold ($`B`$) | `(2.2, -0.15, 0)` | 1.0050 | 7,554.1 | `0.0553(3)` | `1.311(4)` | $`2.13 \times 10^{-4}`$ | `0.0396(9)` | 0.109 | $`C`$ |
| $`Cb_{\mathrm{to},B}`$ hot ($`C`$) | `(2.2, -0.15, 0)` | 0.9967 | 8,184.3 | `0.0548(2)` | `1.324(3)` | $`8.29 \times 10^{-5}`$ | `0.0374(2)` | 0.101 | $`C`$ |
| $`C_{\mathrm{to},\mathrm{Cb}}`$ cold ($`B`$) | `(1.5, +0.08, 0)` | 0.9056 | 9,060.7 | `0.0523(3)` | `1.495(9)` | $`1.13 \times 10^{-4}`$ | `0.0409(7)` | 0.102 | $`C`$ |
| $`C_{\mathrm{to},\mathrm{Cb}}`$ hot ($`C`$) | `(1.5, +0.08, 0)` | 0.9223 | 9,039.4 | `0.0525(1)` | `1.507(9)` | $`1.65 \times 10^{-4}`$ | `0.0374(4)` | 0.105 | $`C`$ |
| Seed 24-cell (`4k`) | `(2.2, +0.60, 0)` | 0.9548 | 9,000.9 | `0.0624(8)` | `1.395(20)` | $`1.21 \times 10^{-4}`$ | `0.0381(5)` | 0.103 | $`C`$ |
| Seed 16-cell (`4k`) | `(2.2, +0.60, 0)` | 0.9197 | 9,043.5 | `0.0755(1)` | `1.244(5)` | $`2.93 \times 10^{-4}`$ | `0.0607(8)` | 0.132 | $`C`$ |
| Curv. $`\lambda_{R^2}=0.00`$ | `(2.2, +0.60, 0.00)` | 0.9659 | 8,893.4 | `0.0568(1)` | `1.473(5)` | $`6.83 \times 10^{-5}`$ | `0.0339(2)` | 0.100 | $`C`$ |
| Curv. $`\lambda_{R^2}=0.02`$ | `(2.2, +0.60, 0.02)` | 0.8359 | 8,857.5 | `0.0583(1)` | `1.392(5)` | $`7.08 \times 10^{-5}`$ | `0.0290(4)` | 0.096 | $`C`$ |
| Curv. $`\lambda_{R^2}=0.05`$ | `(2.2, +0.60, 0.05)` | 0.6828 | 8,135.7 | `0.0600(1)` | `1.278(3)` | $`9.62 \times 10^{-5}`$ | `0.0334(10)` | 0.097 | $`C`$ |

Hysteresis separations: $`C_{\mathrm{to},A}`$ ($`\Delta O_1 = 8.70\sigma`$, $`\Delta O_3 = 7.34\sigma`$, $`\Delta O_4 = 7.77\sigma`$, $`\tau_{\mathrm{int}}(O_1) = 60.0`$ to 65.4), $`Cb_{\mathrm{to},B}`$ ($`\Delta O_1 = 1.65\sigma`$, $`\Delta O_3 = 8.34\sigma`$, $`\Delta O_4 = 2.39\sigma`$), $`C_{\mathrm{to},\mathrm{Cb}}`$ ($`\Delta O_1 = 0.84\sigma`$, $`\Delta O_3 = 2.40\sigma`$, $`\Delta O_4 = 4.29\sigma`$). Cold and hot hysteresis branches ran at independently tuned $`\kappa_4^{\mathrm{frozen}}`$ (1.2181 vs 1.1878 at `(4.7, 0.60)`, `<N_4> = 5,455` vs 4,720), contributing directly to the $`8.70\sigma`$ offset alongside slow relaxation. The 24-cell versus 16-cell vertex-density gap (0.0624 versus 0.0755, $`\tau_{\mathrm{int}} = 67.3`$ versus 15.9) reflects the exact initial topological excess separation $`(N_{41} - 6 N_0)_{\text{24-cell}} = +48 T = +576`$ versus $`(N_{41} - 6 N_0)_{\text{16-cell}} = -16 T = -192`$ at $`T = 12`$, which relaxes solely through the low-acceptance (`~0.49%`) `(4,6)/(6,4)` channel. Under the unweighted equilateral-reference hinge-variance stability probe $`\lambda_{R^2} \sum_t (c_t - c_0)^2`$ (distinct from dual-volume-weighted Regge $`\sum_t (c_t - c_0)^2 / c_t`$) for $`\lambda_{R^2} \in \{0, 0.02, 0.05\}`$, Phase $`C`$ remains intact while $`\kappa_4^{\mathrm{frozen}}`$ drops monotonically ($`0.9659 \to 0.8359 \to 0.6828`$).

---

## Dynamical Spectral Flow and Volume Profile

### Dual-Graph Heat Diffusion ($`\sigma_{\max} = 280`$)

#### Table 3: Spectral Dimension Summary Across All Four Dynamical Phases vs Flat $`D_4`$ Control (`results-full.json`)

| Ensemble | $`(\kappa_0, \Delta)`$ | $`T`$ | $`V`$ | $`K`$ | $`d_s(\mathrm{UV})`$ | $`d_s(\mathrm{IR})`$ | $`d_s^{\mathrm{peak}}`$ | $`\sigma_{\mathrm{peak}}`$ | Fit $`a`$ | Fit $`b`$ | Fit $`c`$ | RMS |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Phase $`C`$ | `(2.2, +0.60)` | 16 | 8,000 | 32 | `2.200(9)` | `3.158(24)` | 3.258 | 170 | 3.726 | $`+109.38`$ | 77.48 | 0.0235 |
| Phase $`C_b`$ | `(1.5, -0.30)` | 16 | 4,800 | 24 | `2.253(14)` | `2.858(23)` | 3.225 | 62 | 3.462 | $`+15.45`$ | 8.89 | 0.0103 |
| Phase $`B`$ | `(3.0, -0.55)` | 14 | 4,200 | 24 | `2.334(10)` | `2.338(156)` | 2.856 | 54 | 2.995 | $`+10.17`$ | 15.60 | 0.0357 |
| Phase $`A`$ | `(5.8, +0.60)` | 14 | 4,200 | 24 | `2.094(13)` | `1.447(27)` | 2.233 | 6 | 1.384 | $`-6.76`$ | 0.99 | 0.0196 |
| Flat $`D_4`$ $`T^4`$ | static $`L = 16`$ | --- | 32,768 | 1 | 4.348 | 4.078 | 4.838 | 7 | 3.872 | $`-6.82`$ | 0.47 | 0.0472 |

In the static control, flat $`D_4`$ recovers from its single-step lazy-walk startup (2.29 at $`\sigma = 2`$, 3.33 at $`\sigma = 3`$) already by $`\sigma = 4`$ (4.06, overshooting to 4.84 at $`\sigma = 7`$ and holding 4.08 over $`[22, 48]`$), whereas Phase $`C`$ remains below 3.0 across $`\sigma \in [2, 75]`$.

### Centered Phase C Volume Profile Fit

- **Full Run ($`T = 16`$, $`V = 8{,}000`$, 768 consecutive sweeps in 32 segments of 24 sweeps):** Peak $`\langle N_3(8) \rangle = 320.97 \pm 0.85`$, trough $`\langle N_3(12) \rangle = 174.60 \pm 0.99`$ (unblocked per-sweep spread across 768 consecutive post-thermalization sweeps, representing a lower bound on autocorrelation-inflated slice uncertainties), fitted $`v_{\mathrm{stalk}} = 224.38`$, $`amplitude = 105.02`$, $`t_0 = 7.94`$, $`s_0 = 2.92`$, $`R^2 = 0.652`$, $`\mathrm{RMS} = 26.59`$. Projected fluctuation covariance top eigenvalues: `[3613.8, 1414.4, 900.0, 747.5, 444.3, 347.5]`, inverse-variance kinetic stiffness $`Gamma_{\mathrm{eff}} = 1/(2 c_1) = 0.428`$ extracted from the pure kinetic-numerator Hessian $`K_{t,t+1} = -2/(\bar{v}_t + \bar{v}_{t+1})`$ (omitting background potential derivatives), leading mode overlap 0.132, top-3 subspace overlap 0.258.
- **Smoke Comparison ($`T = 10`$, $`V = 2{,}600`$, 192 sweeps):** $`v_{\mathrm{stalk}} = 121.50`$, $`amplitude = 10.32`$, $`s_0 = 2.00`$, $`R^2 = 0.840`$, $`\mathrm{RMS} = 1.60`$, top-3 subspace overlap 0.654, $`gamma = 0.284`$. The $`T = 16, V = 8{,}000`$ Phase $`C`$ run already included an 883-sweep (833 tuning plus 50 post-freeze) Phase-$`B`$ pre-droplet warmup at `(1.0, -0.50)` before switching to `(2.2, 0.60)` (unlike the $`T = 10`$ smoke run without pre-droplet), yet still retained the 224.4 stalk and 276.5 secondary shoulder at $`t = 15`$ under local `(8,2)/(6,4)` moves.

---

## Finite-Size Scaling and Binder Cumulants

#### Table 4: Five-Volume Scaling Summary ($`T = 10`$, 24-Cell Seed, `2.0 * V` Moves/Sweep, `results-full.json`)

| $`V`$ | $`C`$--$`A`$ $`\kappa_0(\chi) / \kappa_0(B_4)`$ | $`\chi_{\max}(O_1)`$ | $`B_4^{\min}(O_1)`$ | $`C`$--$`A`$ Phases | $`C`$--$`C_b`$--$`B`$ $`\Delta(\chi) / \Delta(B_4)`$ | $`\chi_{\max}(O_4)`$ | $`B_4^{\min}(O_4)`$ | $`C`$--$`C_b`$--$`B`$ Phases |
| ---: | :---: | ---: | ---: | :---: | :---: | ---: | ---: | :---: |
| 2,400 | `4.80 / 4.80` | `0.01412(756)` | `0.66511(84)` | $`C`$ | `+0.25* / +0.25*` | `0.01756(223)` | `0.66112(98)` | $`C`$ |
| 4,000 | `4.80 / 4.80` | `0.01961(687)` | `0.66576(31)` | $`C`$ | `-0.60* / -0.60*` | `1.53846(137099)` | `0.50898(12367)` | $`C, C_b`$ |
| 6,400 | `6.30 / 6.30` | `0.02213(1181)` | `0.66635(17)` | $`C`$ | `-0.60* / 0.00` | `0.86469(5052)` | `0.66204(182)` | $`B, C_b, C`$ |
| 10,000 | `6.80* / 6.80*` | `0.02682(1762)` | `0.66648(12)` | `C, A` | `-0.60* / 0.00` | `1.15081(21400)` | `0.64786(1000)` | $`B, C_b, C`$ |
| 16,000 | `6.80* / 3.80*` | `0.01698(84)` | `0.66656(5)` | `C, A` | `-0.45 / +0.10` | `0.91699(8308)` | `0.66329(19)` | $`C_b, B, C`$ |

- **$`C_{\mathrm{to},A}`$ ($`\Delta = 0.6`$, primary $`O_1`$):** log-log susceptibility slope $`\alpha = 0.148 \pm 0.319`$ ($`R^2 = 0.202`$), $`1/V`$ Binder intercept $`B_4(\infty) = 0.66690`$ (slope $`-4.29 \pm 0.32`$, $`R^2 = 0.984`$), largest-volume $`B_4^{\mathrm{min}} = 0.66656 \pm 0.00005`$. **Verdict: finite-volume inconclusive (transition window entered only at $`V \ge 10{,}000`$).** Volumes $`V = 2{,}400`$, 4,000, and 6,400 stay entirely inside Phase $`C`$ across $`\kappa_0 \in [3.8, 6.8]`$ due to $`1/V`$ dilution of the `+48 T` 24-cell excess. Both volumes that enter Phase $`A`$ ($`V = 10{,}000`$ and 16,000) hit right-boundary peaks at $`\kappa_0 = 6.80`$ (deep inside Phase $`A`$, $`\tau_{\mathrm{int}} = 64.6`$ at $`V = 16{,}000`$), while at $`V = 16{,}000`$, $`B_4^{\min}(O_1) = 0.66656`$ sits at the opposite endpoint $`\kappa_0 = 3.80`$ (deep inside Phase $`C`$). Asymptotic transition order remains unbracketed on $`V \le 16{,}000`$ (canonical large-$`V`$ weak first-order behavior remains open, superseding the raw JSON label `consistent_with_second_order_or_continuous`).
- **$`C_{\mathrm{to},\mathrm{Cb},\mathrm{and},B}`$ ($`\kappa_0 = 2.2`$, primary $`O_4`$):** log-log susceptibility slope $`\alpha = 1.658 \pm 1.971`$ ($`R^2 = 0.441`$), $`1/V`$ Binder intercept $`B_4(\infty) = 0.64609`$ ($`R^2 = 0.035`$), largest-volume $`B_4^{\mathrm{min}} = 0.66329 \pm 0.00019`$. **Verdict: finite-volume inconclusive on both susceptibility and Binder scaling.** Volume $`V = 2{,}400`$ stays entirely in Phase $`C`$, $`4/5`$ volumes hit scan-grid boundaries for $`\chi_{\max}(O_4)`$, and across $`V = 4{,}000`$ to 16,000, $`\chi_{\max}(O_4)`$ stays flat (`1.538, 0.865, 1.151, 0.917`), so the 5-point slope $`\alpha = 1.658 \pm 1.971`$ ($`< 0.85\sigma`$ from zero) is driven solely by the $`2{,}400 \to 4{,}000`$ onset jump. The single outlier point $`(V = 4{,}000, \Delta = -0.60)`$ giving $`\chi_{\mathrm{max}} = 1.538 \pm 1.371`$ and $`B_4^{\mathrm{min}} = 0.509 \pm 0.124`$ suffered a 54% post-freeze volume drop (`<N_41> = 1,836.7` vs target 4,000, weighted by target $`V = 4{,}000`$). At $`V = 6{,}400`$ to 16,000, $`\chi_{\max}(O_4)`$ occurs deep inside Phase $`B`$ ($`\Delta = -0.60, -0.45`$, $`\tau_{\mathrm{int}} = 67.2`$ at $`V = 16{,}000`$, adjacent to a trapped $`C_b`$ point at $`\Delta = -0.60`$), separated by 0.55 to 0.60 in $`\Delta`$ from the `11x` $`B/C_b \to C`$ coordination jump ($`O_4: 0.272 \to 0.024`$ at $`\Delta = 0.00, +0.10`$) where $`B_4^{\min}(O_4)`$ occurs (raw JSON label `first_order_susceptibility_scaling_finite_volume_binder_inconclusive`).

---

## Lean 4 Formalization and Verification Stack

- **Lean `4.35.0` Module:** `code/proof/Vibe/FourDCausalTriangulationPhaseDiagram.lean` (4 custom-axiom-free public headline theorems: `thm_cdt4d_simplicial_closure_action_reduction_and_volume_threshold`, `thm_cdt4d_ergodic_moves_and_detailed_balance_stationarity`, `thm_cdt4d_s4_minisuperspace_profile_and_24cell_seed`, `thm_cdt4d_fourth_order_cumulant_scaling_dichotomy_and_scope_boundary`), audited with `check:lean-refuto` (60/60 live probes killed, 0 survivors, 0 static errors, 0 warnings) and `check:hygiene` (0 portability findings).
- **Compiled Rust Suite:** `cargo test --manifest-path code/compute/physics/four-d-causal-triangulation-phase-diagram-rust/Cargo.toml --release` (18/18 unit tests, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`).
- **Independent TypeScript Verifier:** `test/verify/four-d-causal-triangulation-phase-diagram-lab.ts` (4,354 deterministic assertions: `indep=374`, `smoke=1265`, `full=2700`, `cross=9`, `lean=6` + 20/20 strictly target-gate-guarded payload mutants killed).
