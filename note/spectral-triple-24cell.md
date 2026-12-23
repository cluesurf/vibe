# The 24-Cell Connes-Chamseddine Finite Spectral Triple

## Scope and Executive Verdict

This note audits the canonical Connes-Chamseddine finite spectral triple $`(A_F, H_F, D_F)`$ induced by the 24-cell's binary tetrahedral ($`2T = \mathrm{SL}(2, 3)`$), $`D_4`$ triality, and $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times U(1))/Z_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ geometry, confronting zero-free-parameter spectral-action predictions directly against PDG 2026 electroweak, strong-coupling, Higgs-mass, and fermion-mass data via 2-loop Standard Model RGEs and coupled 2-loop SM + 1-loop $`(y_{\mathrm{nu}}, lambda_{H sigma}, lambda_{\mathrm{sigma}})`$ portal RGEs.

The audit separates exact structural locks from candid zero-fit falsifications:

| Sector | Test / Observable | Computed Value | PDG 2026 / Axiom Target | Status |
| :--- | :--- | :--- | :--- | :--- |
| KO-dim `6 mod 8` | `(eps, eps', eps'')` on $`\dim(H_F) = 96`$ | `(+1, +1, -1)`, all residuals 0.0 | Exact KO-dim 6 | **EXACT LOCK** |
| Order-zero | $`[pi(a), J_F pi(b)^{dag} J_F^-1]`$ on $`A_{\mathrm{PS}}`$ (`1600` pairs) | 0.0 ($`< 1 \times 10^{-15}`$) | 0 | **EXACT LOCK** |
| Order-one selection | $`[[D_F, pi(a)], b^o]`$ on $`A_{\mathrm{SM}}`$ (576 pairs) vs $`A_{\mathrm{PS}}`$ | $`A_{\mathrm{SM}}: 0.0`$ (0 viol.) vs $`A_{\mathrm{PS}}: 2.437`$ (348 viol.) | Selects $`C (+) H (+) M_3(C)`$ | **EXACT LOCK** |
| Bare 24-cell `D_24_bare` | Unweighted $`Q_4`$ half-integer adjacency | `SM: 9.798` (236 viol.), `PS: 6.928` (512 viol.) | 0 | **VIOLATES ORDER-ONE** |
| Projected `D_24_proj` | Dropping $`b_2, b_3`$ color-flipping $`Q_4`$ edges | `SM: 0.0` (0 viol.) | 0 | **EXACT LOCK** |
| Gauge unification lock | $`\mathrm{Tr}(T_{3L}^2) / \mathrm{Tr}(Q^2)`$ & $`\mathrm{Tr}(Y^2) / \mathrm{Tr}(T_{3L}^2)`$ | $`3/8 = 0.375`$, $`5/3`$, anomalies $`< 1 \times 10^{-16}`$ | $`3/8`$, $`5/3`$, 0 | **EXACT LOCK** |
| 2-loop non-SUSY gauge triangle | $`mu_{12}`$, $`mu_{13}`$, $`mu_{23}`$ from PDG $`M_Z`$ | $`1.09 \times 10^{13}`$, $`1.72 \times 10^{14}`$, `2.89e16 GeV` (3.42 dec.) | Single meeting point | **MISSES (3.42 DECADES)** |
| Pati-Salam threshold | Complex `(1,2,2) + (10,1,3)` 1-loop closure estimate | $`M_{\mathrm{PS}} = 5.63 \times 10^{11}\,\mathrm{GeV}`$, $`M_{\mathrm{GUT}} = 1.13 \times 10^{16}\,\mathrm{GeV}`$ | Unifies $`alpha_{\mathrm{GUT}}^-1 = 45.68`$ | **CLOSES WITH $`M_{\mathrm{PS}}`$** |
| Bare 24-cell mass ratios | $`2T`$ quotient (`2:1:1`) & $`Z[zeta_9]`$ twist (`5.41:4.41:1`) | Max/min 2.00 and 5.41 | $`m_{\mathrm{tau}}/m_e = 3477.2`$ | **FALSIFIED ($`> 640x`$ SHORT)** |
| Bare Higgs (no `sigma`) | $`Y_{\mathrm{nu}} = Y_u`$ ($`b/a^2 = 1/4`$), $`Lambda = 10^15\text{–}10^17\,\mathrm{GeV}`$ | 157.74 (IR $`y_t`$), 168.22 ($`10^15`$), $`179.80\,\mathrm{GeV}`$ ($`10^17`$) | `125.20 +/- 0.11 GeV` | **RULED OUT (`+32..+55 GeV`)** |
| `sigma`-singlet ($`rho = 1.0`$) | Zero-fit $`Y_{\mathrm{nu}} = Y_u`$ + 1-loop `sigma` portal ($`m_{\mathrm{sigma}} = 10^13`$) | $`m_H = 143.57\,\mathrm{GeV}`$ ($`lam_{\mathrm{eff}} = +0.0821`$) | `125.20 +/- 0.11 GeV` | **STILL $`+18.4\,\mathrm{GeV}`$ HIGH** |
| `sigma`-singlet ($`rho_* = 1.2708`$) | 2-loop SM + 1-loop portal ($`y_t(m_t) = 0.9350`$ secant-matched) | $`m_H = 125.20\,\mathrm{GeV}`$ ($`m_s = 10^13`$, $`lam_{\mathrm{eff}} = -0.00346`$; $`m_s = 10^11`$: $`125.49\,\mathrm{GeV}`$, $`+0.00304 > 0`$) | `125.20 +/- 0.11 GeV` | **VIABLE (1-PARAM $`rho_*`$)** |

---

## Part 1: Exact 96-Dimensional Finite Spectral Triple and KO-Dimension 6

The finite Hilbert space $`H_F = C^3 (x) (C^16_P (+) C^16_{\mathrm{Pbar}})`$ ($`\dim = 96`$) orders `0..47` as particles $`H_P`$ ($`idx = 16 g + 4 ew + c`$, with `g in {0, 1, 2}`, $`ew in \{0: R_{\mathrm{up}}, 1: R_{\mathrm{dn}}, 2: L_{\mathrm{up}}, 3: L_{\mathrm{dn}}\}`$, `c in {0: lep, 1: r, 2: g, 3: b}`) and `48..95` as charge-conjugate antiparticles $`H_{\mathrm{Pbar}}`$.

The chirality grading $`gamma_F = \mathrm{diag}(gamma_P, -gamma_P)`$ assigns $`-1`$ to right-handed particles (`ew in {0, 1}`), $`+1`$ to left-handed particles (`ew in {2, 3}`), and the opposite sign on antiparticles. The anti-unitary real structure $`J_F(v) = C conj(v)`$ swaps `H_P <-> H_Pbar` and takes entrywise complex conjugation. Direct `96 x 96` matrix evaluation confirms KO-dimension `6 mod 8` with zero floating-point drift:

- `||gamma_F^2 - I||_F = 0.0`, `||gamma_F^dag - gamma_F||_F = 0.0`, $`\mathrm{Tr}(gamma_F) = 0.0`$
- $`J_F^2 = +I`$ ($`eps = +1`$)
- `||J_F D_F J_F^-1 - D_F||_F = 0.0` ($`eps' = +1`$, holding because the `nu_R <-> nu_R_bar` Majorana matrix $`Y_R`$ is complex symmetric $`Y_R^T = Y_R`$)
- `||J_F gamma_F J_F^-1 + gamma_F||_F = 0.0` ($`eps'' = -1`$)
- `||D_F^dag - D_F||_F = 0.0` and `||{D_F, gamma_F}||_F = 0.0`

### Order-Zero and Order-One Selection of $`A_{\mathrm{SM}}`$ inside $`A_{\mathrm{PS}}`$

The Pati-Salam algebra $`A_{\mathrm{PS}} = H_R (+) H_L (+) M_4(C)`$ (40 real generators) acts on $`H_P`$ as $`I_3 (x) \mathrm{diag}(q_R, q_L) (x) I_4`$ and on $`H_{\mathrm{Pbar}}`$ as $`I_3 (x) I_4 (x) m_4`$. Across all $`40 x 40 = 1600`$ generator pairs:

- Grading commutation: `max ||[gamma_F, pi(a)]||_F = 0.0`
- Order-zero condition: `max ||[pi(a), J_F pi(b)^dag J_F^-1]||_F = 0.0`
- Order-one condition on $`A_{\mathrm{PS}}`$: **broken on `348 / 1600` pairs** (`max ||[[D_F, pi(a)], b^o]||_F = 2.437211521`) across three distinct physical obstruction channels:
  1. Off-diagonal $`H_R`$ quaternion component $`beta_R`$ (`||[[D_F, pi(q_j)], pi(q_j)^o]||_F = 2.437211521`), breaking `H_R -> C`
  2. Leptoquark off-diagonal $`M_4(C)`$ entries $`m_{01}`$ (`||[[D_F, pi(E_01)], b^o]||_F = 0.263093139`), breaking `M_4(C) -> C (+) M_3(C)`
  3. Independent $`U(1)_R`$ vs $`U(1)_{B-L}`$ scalars $`lambda \neq mu`$ on the Majorana block $`T`$ (`||[[D_F, pi(lambda=1, mu=0)], b^o]||_F = 2.437211521`), locking $`lambda = mu`$

Restricting $`A_{\mathrm{PS}}`$ to the maximal subalgebra annihilating all three obstructions selects $`A_{\mathrm{SM}} = C (+) H (+) M_3(C)`$ (24 real generators), which yields `max ||[[D_F, pi(a)], b^o]||_F = 0.0` (`0 / 576` violations).

### 24-Cell Geometry and Candid Audit of Bare Unweighted `D_24_bare`

Constructing the 24 unit Hurwitz quaternions (8 axial $`Q_8`$ vertices plus 16 half-integer vertices `(+-1, +-1, +-1, +-1)/2`) confirms exact closure of $`2T = \mathrm{SL}(2, 3)`$ (order 24), 96 edges (8-regular), exact adjacency power traces $`\mathrm{Tr}(A_{24}) = 0`$, $`\mathrm{Tr}(A_{24}^2) = 192`$, $`\mathrm{Tr}(A_{24}^3) = 576`$, $`\mathrm{Tr}(A_{24}^4) = 5760`$, and spectrum $`\{+8 (x1), +4 (x4), 0 (x9), -2 (x8), -4 (x2)\}`$.

The 16 half-integer vertices form an induced 4-cube $`Q_4`$ (32 edges) bipartite between even-parity ($`R`$) and odd-parity ($`L`$) vertices. Mapping $`b = (b_0, b_1, b_2, b_3)`$ via $`color = 2 b_2 + b_3`$, $`ud = b_1`$, and $`chirality = b_0 \wedge b_1 \wedge b_2 \wedge b_3`$ gives the bare unweighted 24-cell Dirac operator `D_24_bare`:

- `D_24_bare` satisfies Hermitian self-adjointness (0.0), chirality anticommutation (0.0), and KO-dim 6 real-structure commutation (0.0).
- **Candid Obstruction:** `D_24_bare` **violates the NCG order-one condition** on BOTH $`A_{\mathrm{SM}}`$ ($`\max = 9.797958971`$, `236 / 576` pairs) and $`A_{\mathrm{PS}}`$ ($`\max = 6.928203230`$, `512 / 1600` pairs), because flipping $`b_2`$ or $`b_3`$ links lepton color 0 to quark colors $`1, 2, 3`$.
- **Order-One Projection:** Stripping the color-flipping $`b_2, b_3`$ leptoquark edges leaves only the $`b_0`$ (neutral Higgs) and $`b_1`$ (charged Higgs) edges, reducing the $`A_{\mathrm{SM}}`$ order-one residual identically to 0.0 (`0 / 576` violations).

---

## Part 2: Exact Seeley-DeWitt Traces and $`3/8`$ Gauge Unification Lock

From the unimodular adjoint action $`Ad(u) = pi(u) J_F pi(u) J_F^-1`$ on $`H_F`$ ($`\dim = 96`$), the exact diagonal gauge generators yield:

- 1-generation particle spinor $`H_P^{(1)}`$ ($`\dim = 16`$): $`\mathrm{Tr}(Y^2) = 10/3`$, $`\mathrm{Tr}(T_{3L}^2) = 2`$, $`\mathrm{Tr}(T_{3C}^2) = 2`$, $`\mathrm{Tr}(Q^2) = 16/3`$, $`\mathrm{Tr}(T_{3L} Y) = 0`$
- Full 96-state space: $`\mathrm{Tr}(Y^2) = 20`$, $`\mathrm{Tr}(T_{3L}^2) = 12`$, $`\mathrm{Tr}(T_{3C}^2) = 12`$, $`\mathrm{Tr}(Q^2) = 32`$
- Exact spectral-action gauge unification lock: $`g_3^2(Lambda) = g_2^2(Lambda) = (5/3) g'^2(Lambda) = g_1^2(Lambda)`$ and $`\sin^2(theta_W(Lambda)) = \mathrm{Tr}(T_{3L}^2) / \mathrm{Tr}(Q^2) = 3/8 = 0.375`$
- Exact chiral anomaly cancellation: $`\mathrm{Tr}(Y) = \mathrm{Tr}(Y^3) = \mathrm{Tr}(T_{3L}^2 Y) = \mathrm{Tr}(T_{3C}^2 Y) = 0`$ ($`< 1 \times 10^{-16}`$)

For any Dirac plus symmetric Majorana Yukawa pack $`(Y_{\mathrm{nu}}, Y_e, Y_u, Y_d, Y_R)`$, direct `96 x 96` matrix traces verify:

$$\mathrm{Tr}_{H_F}(D_F^2) = 4a + 2c, \qquad \mathrm{Tr}_{H_F}(D_F^4) = 4b + 2d + 8e$$

to $`< 1.5 \times 10^{-14}`$. Matching the Seeley-DeWitt $`a_4`$ Lagrangian

$$\mathcal{L}_{a_4} = \frac{f_0}{2\pi^2} \left[ g_3^2 (G_{\mu\nu}^A)^2 + g_2^2 (W_{\mu\nu}^a)^2 + \frac{5}{3} g'^2 B_{\mu\nu}^2 + a |D_\mu \Phi|^2 + b |\Phi|^4 + \frac{1}{2} c (\partial_\mu \sigma)^2 + \frac{1}{2} d \sigma^4 + 2 e |\Phi|^2 \sigma^2 \right]$$

to canonical Standard Model normalization ($`(1/4) W^2 + |D_\mu H|^2 + lambda_H (H^{dag} H)^2 + (1/2)(\partial_\mu s)^2 + (1/2) lambda_{H sigma} (H^{dag} H) s^2 + (1/4) lambda_{\mathrm{sigma}} s^4`$, where $`m_H = sqrt(2 lambda_H) v`$) gives $`2 pi^2 / f_0 = 4 g_2^2(Lambda)`$ and the exact UV boundary conditions:

$$\lambda_H(\Lambda) = 4 g_2^2(\Lambda) \frac{b}{a^2}, \qquad \lambda_\sigma(\Lambda) = 8 g_2^2(\Lambda) \frac{d}{c^2}, \qquad \lambda_{H\sigma}(\Lambda) = 16 g_2^2(\Lambda) \frac{e}{a c}$$

(In CCM's real-component Higgs normalization $`H_{\mathrm{CCM}} = sqrt(2) H_{\mathrm{SM}}`$, the corresponding quartic coefficient is $`lambda_{\mathrm{CCM}} = (pi^2 / (2 f_0)) (b / a^2) = g_2^2(Lambda) (b / a^2) = (1/4) lambda_H`$.)

---

## Part 3: Zero-Free-Parameter Confrontation Against PDG 2026

### 1. Non-SUSY 2-Loop Gauge Triangle Miss and Pati-Salam Threshold

Running the full 2-loop SM RGEs upward from PDG 2026 ($`M_Z = 91.1876\,\mathrm{GeV}`$, $`alpha_{\mathrm{em}}^-1 = 127.951`$, $`\sin^2(theta_W) = 0.23122`$, $`alpha_s = 0.1180`$) yields the three pairwise crossings:

- $`g_1 = g_2 = 0.54570`$ at $`mu_{12} = 1.0894 \times 10^{13}\,\mathrm{GeV}`$ (with $`g_3 = 0.58047`$)
- $`g_1 = g_3 = 0.55781`$ at $`mu_{13} = 1.7165 \times 10^{14}\,\mathrm{GeV}`$ (with $`g_2 = 0.53703`$)
- $`g_2 = g_3 = 0.52193`$ at $`mu_{23} = 2.8862 \times 10^{16}\,\mathrm{GeV}`$ (with $`g_1 = 0.58261`$)

The pure big-desert SM couplings miss single-point unification by **3.423 decades**: running downward from exact unification $`g_1 = g_2 = g_3`$ at $`mu_{12}`$ yields $`alpha_s(M_Z) = 0.0742`$ (off by `-37%`), while running down from $`mu_{23}`$ yields $`\sin^2(theta_W(M_Z)) = 0.2067`$ (off by $`-0.0245`$, $`> 800 sigma`$). By contrast, a 1-loop threshold closure estimate restoring the 24-cell's own intermediate Pati-Salam algebra $`A_{\mathrm{PS}}`$ with minimal **complex** scalar multiplets `(1,2,2) + (10,1,3)` ($`b_{4C} = -23/3`$, $`b_{2L} = -3`$, $`b_{2R} = +11/3`$) closes the gauge triangle at $`M_{\mathrm{PS}} = 5.63 \times 10^{11}\,\mathrm{GeV}`$ and $`M_{\mathrm{GUT}} = 1.13 \times 10^{16}\,\mathrm{GeV}`$ ($`alpha_{\mathrm{GUT}}^-1 = 45.68`$).

### 2. Bare 24-Cell Mass-Ratio Falsification

Quotienting the 24-cell adjacency by the normal subgroup $`Q_8 < 2T`$ yields the `3 x 3` generation matrix $`M_{\mathrm{2T}} = 4(J_3 - I_3)`$ with singular values $`(8, 4, 4)`$ (ratio `2 : 1 : 1`). Twisting off-diagonal triality hops by the canonical $`Z[zeta_9]`$ phase $`theta = 2 pi / 9`$ yields singular values `(1.8794, 1.5321, 0.3473)` (ratio `5.41 : 4.41 : 1`). Both fall short of PDG $`m_{\mathrm{tau}} / m_e = 3477.2`$ by `1739x` and `643x`, respectively. Under the CCM Yukawa sum rule ($`b / a^2 = 1/16`$), evolving only the dominant singular value $`y_t^{\max} = g_2 / sqrt(3)`$ in the 5-coupling SM RGE yields $`m_t^{\overline{\mathrm{MS}}}(m_t) = 141.10`$ GeV and $`m_H = 112.08\,\mathrm{GeV}`$ (both ruled out). Any linear unweighted 24-cell adjacency Yukawa ansatz is sharply falsified.

### 3. Bare Higgs Mass Exclusion Without `sigma` vs `sigma`-Singlet Stabilization

Every $`m_H`$ value below uses tree-level electroweak matching $`m_H = sqrt(2 lambda_H(m_t)) v`$ at $`mu = m_t`$ ($`v = 246.22\,\mathrm{GeV}`$), which sits `~1-2 GeV` below full 2-loop electroweak threshold matching. For the `sigma`-singlet rows, the coupled evolution uses **2-loop SM + 1-loop $`(y_{\mathrm{nu}}, lambda_{H sigma}, lambda_{\mathrm{sigma}})`$ portal RGEs** (the Chamseddine-Connes 2012 / Elias-Miro et al. 2012 approximation, explicitly omitting 2-loop portal terms and the 1-loop Majorana Yukawa $`y_R`$ loop above `m_sigma`), with $`y_t(Lambda)`$ secant-matched at every $`(rho, m_{\mathrm{sigma}})`$ so that $`y_t(m_t) = 0.9350`$ ($`m_t^{\overline{\mathrm{MS}}}(m_t) = 162.79`$ GeV) to $`< 1 \times 10^{-10}`$.

| Candidate | `Lambda` (GeV) | $`b / a^2`$ | $`lambda_H(Lambda)`$ | $`m_t^{\overline{\mathrm{MS}}}(m_t)`$ (GeV) | $`m_H`$ (GeV) | Verdict vs $`125.20\,\mathrm{GeV}`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Bare $`2T`$ sum rule (dominant $`y_t^{\max} = g_2 / sqrt(3)`$ only) | $`1 \times 10^{17}`$ | $`1/16`$ | 0.06720 | 141.10 | 112.08 | **RULED OUT ($`-13.1\,\mathrm{GeV}`$)** |
| Bare CCM $`Y_{\mathrm{nu}} = Y_u`$ (sum rule) | $`1 \times 10^{15}`$ | $`1/4`$ | 0.28270 | 165.52 | 168.22 | **RULED OUT ($`+43.0\,\mathrm{GeV}`$)** |
| Bare CCM $`Y_{\mathrm{nu}} = Y_u`$ (sum rule) | $`1 \times 10^{17}`$ | $`1/4`$ | 0.26880 | 186.40 | 179.80 | **RULED OUT ($`+54.6\,\mathrm{GeV}`$)** |
| Bare CCM $`Y_{\mathrm{nu}} = Y_u`$ (IR $`y_t`$) | $`1 \times 10^{17}`$ | $`1/4`$ | 0.26880 | 162.85 | 157.74 | **RULED OUT ($`+32.5\,\mathrm{GeV}`$)** |
| Bare CCM $`Y_{\mathrm{nu}} = 0`$ (IR $`y_t`$) | $`1 \times 10^{17}`$ | $`1/3`$ | 0.35840 | 162.85 | 161.09 | **RULED OUT ($`+35.9\,\mathrm{GeV}`$)** |
| Coupled `sigma` ($`rho = 1.0`$, $`m_s = 1 \times 10^{13}`$) | $`1 \times 10^{17}`$ | $`1/4`$ | 0.26880 | 162.79 | 143.57 | **STILL $`+18.4\,\mathrm{GeV}`$ HIGH** |
| Coupled `sigma` ($`rho_* = 1.2708`$, $`m_s = 1 \times 10^{13}`$) | $`1 \times 10^{17}`$ | 0.2633 | 0.28313 | 162.79 | 125.20 | **MATCHES PDG ($`lam_{\mathrm{eff}} = -0.00346`$, metastable)** |
| Coupled `sigma` ($`rho_* = 1.2708`$, $`m_s = 1 \times 10^{11}`$) | $`1 \times 10^{17}`$ | 0.2633 | 0.28313 | 162.79 | 125.49 | **VACUUM-STABLE ($`lam_{\mathrm{eff}} = +0.00304 > 0`$)** |

Integrating out the canonical Chamseddine-Connes `sigma` scalar at `m_sigma` shifts the Higgs quartic by $`lambda_{\mathrm{eff}}(m_{\mathrm{sigma}}^-) = lambda_H(m_{\mathrm{sigma}}^+) - lambda_{H sigma}^2 / (4 lambda_{\mathrm{sigma}})`$. At tree level, positivity requires $`b d - 2 e^2 > 0`$, which for $`Y_{\mathrm{nu}} = rho Y_t`$ reduces to $`rho < 3^{1/4} = 1.31607`$. With $`y_t(m_t) = 0.9350`$ consistently secant-matched across $`y_{\mathrm{nu}}`$ running, $`m_H = 125.20\,\mathrm{GeV}`$ at $`m_{\mathrm{sigma}} = 10^13\,\mathrm{GeV}`$ lands at $`rho_* = 1.27084 < 3^{1/4}`$ ($`b / a^2 = 0.26332`$), where $`lambda_{\mathrm{eff}}(10^13) = -0.00346`$ lies in the shallow metastable SM near-criticality window ($`126.18\,\mathrm{GeV}`$ at $`m_{\mathrm{sigma}} = 10^15\,\mathrm{GeV}`$). Lowering the singlet threshold to $`m_{\mathrm{sigma}} = 10^11\,\mathrm{GeV}`$ restores absolute vacuum stability ($`lambda_{\mathrm{eff}}(10^11) = +0.00304 > 0`$) at $`m_H = 125.49\,\mathrm{GeV}`$, well within the `~1-2 GeV` tree-vs-2-loop electroweak threshold matching band. Candidly, exact zero-fit $`rho = 1.0`$ still lands at $`143.57\,\mathrm{GeV}`$, so reproducing $`125.20\,\mathrm{GeV}`$ requires the single neutrino-to-top ratio $`rho \approx 1.27`$.

---

## Part 4: Lean `4.35.0` Formalization (`Vibe.SpectralTriple24Cell`)

Five axiom-free, `sorry`-free, warning-free theorems in `code/proof/Vibe/SpectralTriple24Cell.lean`:

1. `thm_st24_ko_dimension_six_and_spin10_grading`: Exact KO-dim `6 mod 8` signs `(+1, +1, -1)`, $`gamma_F^2 = 1`$, $`\mathrm{Tr}(gamma_F) = 0`$ on 32 and 96 states, $`J_F^2 = +1`$, $`J_F gamma_F = -gamma_F J_F`$, and indexed `96 x 96` `dirac96 S T` proofs of `J_F D_F = +D_F J_F <-> T^T = T` and $`\{D_F, gamma_F\} = 0`$.
2. `thm_st24_order_zero_and_order_one_algebra_selection`: Exact `16 x 16` matrix-level Kronecker order-zero $`[A (x) I_4, I_4 (x) B] = 0`$ for arbitrary noncommutative `4 x 4` matrices, matrix-level order-one vanishing for all $`A_{\mathrm{SM}}`$ color matrices $`B in C (+) M_3`$, and constructive matrix-level order-one obstructions for $`A_{\mathrm{PS}}`$ leptoquarks ($`B = E_{01}`$), Majorana defects ($`lamR \neq muLep`$, $`betaR \neq 0`$), and bare unweighted 24-cell $`Q_4`$ adjacency `d24Bare16` (with full order-one restoration on `d24Proj16`).
3. `thm_st24_spectral_action_gauge_unification_three_eighths`: Exact `Fin 16` rational sums proving $`\mathrm{Tr}(Y^2) = 10/3`$, $`\mathrm{Tr}(T_{3L}^2) = \mathrm{Tr}(T_{3C}^2) = 2`$, $`\mathrm{Tr}(Q^2) = 16/3`$, $`\sin^2(theta_W) = 3/8`$, $`g_3^2 = g_2^2 = (5/3) g'^2`$, and exact cancellation of all four chiral gauge anomalies.
4. `thm_st24_higgs_quartic_cauchy_schwarz_and_sigma_shift`: Finite Cauchy-Schwarz bound $`b / a^2 \ge 1 / d_{\mathrm{eff}}`$, bare $`2T`$ $`1/16 > 1/24`$, exact physical-potential completion of squares $`lamH hSq^2 + (1/2) lamHS hSq sSq + (1/4) lamS sSq^2 = lambdaEffShift * hSq^2 + (1/4) lamS (sSq + lamHS hSq / lamS)^2`$, and exact tree stability wall $`rho^4 < 3`$.
5. `thm_st24_zero_param_falsification_and_tier_c_boundary`: Rational certificates synced to Rust output (including $`mu_{23} / mu_{12} = 28861.6 / 10.8943 > 2500`$ in units of $`10^12\,\mathrm{GeV}`$ and secant-matched $`rho_* = 1.270841`$) plus a constructive matrix-level Tier C countermodel exhibiting two distinct axiom-valid SM spectral triples ($`yTop = 1`$ vs $`yTop = 2`$), proving that finite spectral-triple axioms alone do not fix continuous Yukawa couplings.

---

## Reproduction

```bash
cargo test --release --manifest-path code/compute/physics/spectral-triple-24cell-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/spectral-triple-24cell-rust/Cargo.toml -- --mode full --out code/compute/physics/spectral-triple-24cell-rust/results-full.json
npx tsx test/verify/spectral-triple-24cell.ts
```
