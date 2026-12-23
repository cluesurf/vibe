# Two-Step Pati-Salam Matrix Yukawa RG and 5-Orthoplex Spinor Closure

This technical report addresses three structural questions left open after [basin-lock-and-120h-spin10-closure.md](./basin-lock-and-120h-spin10-closure.md), [five-d-hyperbolic-d4-unification.md](./five-d-hyperbolic-d4-unification.md), and [five-orthoplex-33343-spin10-embedding.md](./five-orthoplex-33343-spin10-embedding.md):

1. **Test 1 (Canonical 5-Orthoplex $`U(1)_X`$ and Pati-Salam G₄₂₂ Facet Grading):** Can the bulk localization integers $`(n_{10}, n_{\bar{5}}, n_1)`$ along the $`\{3, 3, 3, 4, 3\}`$ fifth dimension (Δ D = 5, w = φ⁻²) be derived from a zero-ad-hoc linear bulk flux coupled to the canonical $`\mathrm{SO}(10) \supset \mathrm{SU}(5) \times U(1)_X`$ charge on the $`16_L`$ facets of the 5-orthoplex, and how does this compare to pure Pati-Salam $`(n_L, n_R)`$ bulk splitting?
2. **Test 2 (Exact Two-Step $`\mathrm{SM} \to G_{\mathrm{PS}} \to \mathrm{Spin}(10)`$ Matrix Yukawa RG and Locked-Vacuum 17-Observable Closure):** How do the $`M_{\mathrm{GUT}}`$ flavor targets shift when the true two-step gauge-unification path ($`M_Z = 91.19\,\mathrm{GeV} \to M_{\mathrm{PS}} = 1.95 \times 10^{11}\,\mathrm{GeV} \to M_{\mathrm{GUT}} = 7.35 \times 10^{15}\,\mathrm{GeV}`$) is integrated with exact 2-loop gauge and 1-loop matrix Yukawa RG equations, and how does the dynamically locked +τ₁₆₁₀ ($`W = S(1 + 6u + 10u^2)/\eta^6`$ [CP+]) $`10_H \oplus 126_H \oplus 120_H`$ closure perform on those true two-step targets (including naturalness refinement for $`\Delta_{\mathrm{BG}}(m_u/m_c) < 50`$)?
3. **Test 3 (Exact $`2_s \oplus 1 \subset \mathbb{C}[Q_{24}]`$ Spinor-Plus-Singlet Embedding Inside the 24-Cell Edge Link):** Can the bosonic $`3_{\mathrm{color}}`$ central-element trace obstruction ($`Tr_{3_{\mathrm{color}}}(-1) = +3 \neq -1 = Tr_{2_s \oplus 1}(-1)`$) be resolved constructively inside the full 24-dimensional regular representation $`\mathbb{C}[Q_{24}]`$ of $`2T = \mathrm{SL}(2, 3)`$ on the 24-cell edge link?

All calculations live in the zero-dependency deterministic TypeScript module [code/physics/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts](../code/physics/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts](../test/experiment/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts):

```sh
node --experimental-strip-types test/experiment/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts
```

The entire laboratory passes strict TypeScript typechecking (0 errors) and every fail-closed mathematical invariant (0 failures) in 20.41 s with zero external dependencies and zero PRNGs.

---

## Executive Verdict

| Test and Mechanism | Headline Result | Exact Verified Numbers | Honest Status and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1A & 1B: Canonical 5-Orthoplex $`U(1)_X`$ Grading and Exact Seesaw Cancellation** | Canonical $`X = 3(B - L) - 4 T_{3R} = \sum \eta_i`$ grades the $`16_L`$ facets identically into $`10_{+1} \oplus \bar{5}_{-3} \oplus 1_{+5}`$ with all 7 anomalies zero. Linear bulk flux $`n(X) = (17 + 3X)/4 = 2 + 3 q_X`$ gives **(5, 2, 8)** with zero ad-hoc parameters, yields **identical** 17 low-energy observables to (5, 2, 2) by exact algebraic F₁ seesaw cancellation, and automatically suppresses $`\vert \det M_R\vert`$ by φ⁻⁴⁸ | 10₊₁ = 10, $`\bar{5}_{-3} = 5`$, 1₊₅ = 1. All 7 anomaly traces = 0.000000000000. $`\lVert [\mathrm{SU}(5), X] \rVert = 0.0`$, $`\lVert [G_{422}, P_{LR}] \rVert = 0.0`$. **$`\lVert M_\nu(5,2,8) - M_\nu(5,2,2) \rVert / \lVert M_\nu \rVert = 3.63 \times 10^{-16}`$**, max diff across all 17 obs $`= 6.49 \times 10^{-15}`$. **$`\vert \det M_R(528)/\det M_R(522)\vert = 9.302363 \times 10^{-11} = \varphi^{-48}`$ ($`relErr = 1.39 \times 10^{-16}`$)**. $`M_R`$ singular values drop $`[0.501, 0.858, 1.501] \to [1.31 \times 10^{-5}, 2.14 \times 10^{-3}, 2.15 \times 10^{-3}]`$, placing $`M_{R,1}`$ automatically at $`\sim 10^{11}\,\mathrm{GeV}`$ | **EXACT ALGEBRAIC CLOSURE** (quadratic Casimir X² is ruled out since n₁ = -4 < 0. Linear $`U(1)_X`$ flux breaks G₄₂₂ to $`\mathrm{SU}(5) \times U(1)_X`$ in the bulk localization profile, requiring UV-brane $`U(1)_X`$ flux separation from intermediate G₄₂₂ gauge running) |
| **Test 1C: Pure Pati-Salam $`(n_L, n_R)`$ Bulk Splitting** | Pure G₄₂₂-preserving bulk splitting ($`P_{LR} = -\varepsilon_4 \varepsilon_5`$, zero SU(5) breaking in the bulk) is decisively obstructed across all four tested $`(n_L, n_R)`$ pairs at +τ₁₆₁₀ | (0, 5): χ² = 1382.93 (48.60%). (1, 4): χ² = 1343.61 (44.69%, $`BG_{\mathrm{uc}} = 5611`$). (1, 5): χ² = 1627.19 (50.15%). (2, 4): χ² = 2464.46 (50.15%) | **FALSIFIED / OBSTRUCTED** (confirms that canonical linear $`U(1)_X`$ grading (5, 2, 8) or (5, 3, 7) is uniquely selected over pure $`P_{LR}`$ bulk splitting) |
| **Test 2A: Exact Two-Step $`\mathrm{SM} \to G_{\mathrm{PS}} \to \mathrm{Spin}(10)`$ Matrix Yukawa RG** | Under G₄₂₂, exact Machacek-Vaughn Casimir $`3(C_2(4) + C_2(\bar{4})) = 45/4`$ gives identical quark and lepton gauge anomalous dimensions, halting $`m_b/m_\tau`$ suppression above $`M_{\mathrm{PS}} = 1.95 \times 10^{11}\,\mathrm{GeV}`$ and shifting $`M_{\mathrm{GUT}}`$ cross-sector ratios by +17% to +22% | $`Y_d = Y_e`$ degeneracy preservation $`= 0.00 \times 10^0`$. **Mode A (Φ, $`Y_\nu = Y_u`$):** $`b/\tau = 0.7410 (+17.10\%)`$, $`\mu/s = 3.840 (-12.55\%)`$, $`d/e = 2.765 (+14.35\%)`$, $`\alpha_{2R,2L,4C}^{-1}(M_{\mathrm{GUT}}) = (44.88, 45.12, 45.05)`$. **Mode B ($`\Phi \oplus \Sigma_{15}`$):** $`b/\tau = 0.7750 (+22.47\%)`$, $`\mu/s = 3.534 (-19.53\%)`$, $`d/e = 2.555 (+5.66\%)`$, $`\alpha^{-1} = (34.92, 35.40, 34.52)`$ | **EXACT TWO-STEP RG BENCHMARK** (the non-SUSY two-step $`G_{\mathrm{PS}}`$ target b/τ = 0.741 sits close to the `MSSM` target 0.710 without supersymmetry, shifting 17% upward relative to naive 1-step SM 0.6328) |
| **Test 2B: Locked +τ₁₆₁₀ & τ₃₉₈ 17-Obs Closure and $`\Delta_{\mathrm{BG}} < 50`$ Naturalness** | 1-step SM control (5, 2, 8) reproduces `C6` (χ² = 12.58, 5.13% RMS). On true 2-step $`G_{\mathrm{PS}}`$, +τ₁₆₁₀ (5, 2, 8) keeps $`qRMS = 1.83\%\text{–}2.67\%`$ and $`lRMS = 3.02\%\text{–}3.15\%`$ and **breaks the $`\Delta_{\mathrm{BG}}(m_u/m_c) < 50`$ wall ($`BG_{\mathrm{uc}} = 42`$, $`BG_{\mathrm{ex}} = 30`$)** at +0.27 χ² cost, while full $`120_H`$ (p = 16) cuts zero-threshold 2-step χ² to 24.20 (9.33% RMS) | **`SM-528` (p=14, DoF₁₅=1):** χ² = 12.58, RMS17 = 5.13%, qRMS = 2.31%, lRMS = 2.06%, $`BG_{\mathrm{uc}} = 264`$. **`PS5` (2-step Mode A, $`p=14, \delta_{\mathrm{PS}}=0`$, natural):** χ² = 50.91, RMS17 = 10.61%, **qRMS = 2.18%, lRMS = 3.15%, $`BG_{\mathrm{uc}} = 42`$, $`BG_{\mathrm{ex}} = 30`$**. **`PS6` ($`p=15, \vert \delta_{\mathrm{PS}}\vert \le5\%`$, natural):** χ² = 37.53, RMS17 = 8.98%, **qRMS = 1.83%, lRMS = 3.02%, $`BG_{\mathrm{uc}} = 42`$, $`BG_{\mathrm{ex}} = 30`$**. **`PS2` (Mode A, full 120, $`p=16, \delta_{\mathrm{PS}}=0`$):** **χ² = 24.20, RMS17 = 9.33%, lRMS = 2.85%**. **`PS7` (τ₃₉₈, (5,3,7), $`p=14, \delta_{\mathrm{PS}}=0`$):** RMS17 = 9.59%, $`b/\tau = 0.719 (-3.0\%)`$, χ² = 72.89 | **NATURALNESS WALL BROKEN WITH HONEST TWO-STEP b/τ TENSION** ($`BG_{\mathrm{uc}} = 42 < 50`$ and $`qRMS = 1.83\%\text{–}2.18\%`$ are clean on 2-step $`G_{\mathrm{PS}}`$, yet 93% of `PS1`/`PS5` χ² sits in the ~23% uniform quark-lepton offset $`b/\tau = -25.4\%, \mu/s = +27.9\%, d/e = -19.8\%`$, saturating $`\vert \delta_{\mathrm{PS}}\vert \le 5\%`$. Full $`120_H`$ `PS2` reaches χ² = 24.20 at $`\delta_{\mathrm{PS}} = 0`$ but uses p = 16 (DoF₁₅ = -1) and has $`BG_{\mathrm{uc}} = 164`$) |
| **Test 3: Exact $`2_s \oplus 1 \subset \mathbb{C}[Q_{24}]`$ Spinor-Plus-Singlet Embedding** | Antipodal central involution $`Z = \rho_L(-1)`$ orthogonally splits $`\mathbb{C}[Q_{24}] = V_+ (12) \oplus V_- (12)`$, constructively embedding $`W_{2_s} \oplus W_1 \subset \mathbb{C}[Q_{24}]`$ for all three faithful doublets 2₀, 2₁, 2₂ with $`\mathrm{Tr}(Z) = -1`$ and exact match to modular $`\rho_2(S), \rho_2(T)`$ | $`\lVert [\rho_L, \rho_R] \rVert_{576} = 0.0`$, S² - Z = 0.0, T³ - I = 0.0, (ST)³ - Z = 0.0, $`V_-(S^2 + I) = 0.0`$, $`V_-((ST)^3 + I) = 0.0`$. $`V_+ = 1 \oplus 1' \oplus 1'' \oplus 3(3)`$, $`V_- = 2(2_0 \oplus 2_1 \oplus 2_2)`$. All three doublets: $`B^{\dagger} B - I_3 \le 8.9 \times 10^{-16}`$, 2T-invariance (all 24) $`\le 2.7 \times 10^{-16}`$, 576-pair homomorphism $`\le 1.2 \times 10^{-15}`$, $`match(S/T) \le 1.0 \times 10^{-15}`$, $`\mathrm{Tr}(\rho(-1)) = -1.000000`$. Live $`Y^{(1)}_2(+\tau_{1610})`$ covariance: $`S = 3.90 \times 10^{-16}`$, $`T = 2.93 \times 10^{-15}`$ | **TRACE OBSTRUCTION RESOLVED CONSTRUCTIVELY** (antipodal s₀-wall twist Z = +1 on W₁ vs Z = -1 on $`W_{2_s}`$ embeds 2ₛ ⊕ 1 identically inside $`\mathbb{C}[Q_{24}]`$. Picking 2₀ over 2₁, 2₂ and fixing the right-Q₈ copy $`\rho_R(i) = \pm i`$ still requires specifying the ℤ₃ coset twist and right-action polarization) |

---

## Test 1 Canonical 5-Orthoplex $`U(1)_X`$ Grading and Zero-Ad-Hoc Bulk Laws

### 1A Exact Cl(10) Facet Grading on All $`16_L`$ States

On the 32 facets $`\varepsilon = (\varepsilon_1, \varepsilon_2, \varepsilon_3, \varepsilon_4, \varepsilon_5) \in \{\pm1\}^5`$ of the $`\{3, 3, 3, 4, 3\}`$ 5-orthoplex cell in Cl(10) (where Cartan weights are $`H_k = \varepsilon_{k+1}/2`$, $`B - L = (\varepsilon_1 + \varepsilon_2 + \varepsilon_3)/3`$, $`T_{3L} = (\varepsilon_4 - \varepsilon_5)/4`$, and $`T_{3R} = (\varepsilon_4 + \varepsilon_5)/4`$), the $`16_L`$ chiral spinor consists of the 16 even-parity facets ($`\prod \varepsilon_i = +1`$).

Under the Weyl group W(D₅) even sign flip $`\eta = (\varepsilon_1, \varepsilon_2, \varepsilon_3, -\varepsilon_4, -\varepsilon_5)`$ (which preserves $`\prod \eta_i = +1`$), the canonical Georgi-Glashow $`\mathrm{SO}(10) \supset \mathrm{SU}(5) \times U(1)_X`$ generator is exact on every facet:

$$X(\varepsilon) = 3(B - L) - 4 T_{3R} = 2(H_0 + H_1 + H_2 - H_3 - H_4) = \sum_{i=1}^{5} \eta_i \in \{+5,\, +1,\, -3\}.$$

The raw unflipped sum $`\sum \varepsilon_i`$ corresponds to flipped $`\mathrm{SU}(5) \times U(1)_X'`$ ($`u^c \leftrightarrow d^c`$, $`e^c \leftrightarrow \nu^c`$), whereas the W(D₅)-aligned coordinate η gives standard Georgi-Glashow $`\mathrm{SU}(5) \times U(1)_X`$ identically. Defining the integer step $`q_X = (X + 3)/4 \in \{0, 1, 2\}`$ and the exact Pati-Salam left-right parity $`P_{LR} = -\varepsilon_4 \varepsilon_5 = -4 H_3 H_4 \in \{+1, -1\}`$ produces the complete $`16_L`$ facet table:

| Mask | ε (5-Orthoplex) | η (Canonical) | X | $`q_X`$ | $`\mathrm{SU}(5) \times U(1)_X`$ | $`P_{LR}`$ | G₄₂₂ | B - L | $`T_{3L}`$ | $`T_{3R}`$ | Y | Q | State | n₅₂₈ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | `(+,+,+,+,+)` | `(+,+,+,-,-)` | +1 | 1 | 10₊₁ | −1 | $`(\bar{4},1,2)`$ | +1.00 | 0.0 | +0.5 | +1.00 | +1.00 | $`e_R^c`$ | 5 |
| 3, 5, 6 | 2- in color, `(+,+)` | 2- in color, `(-,-)` | −3 | 0 | $`\bar{5}_{-3}`$ | −1 | $`(\bar{4},1,2)`$ | −0.33 | 0.0 | +0.5 | +0.33 | +0.33 | $`d_R^c`$ | 2 |
| 9, 10, 12 | 1- in color, (-,+) | 1- in color, `(+,-)` | +1 | 1 | 10₊₁ | +1 | (4,2,1) | +0.33 | −0.5 | 0.0 | +0.17 | −0.33 | $`d_L`$ | 5 |
| 15 | `(-,-,-,-,+)` | `(-,-,-,+,-)` | −3 | 0 | $`\bar{5}_{-3}`$ | +1 | (4,2,1) | −1.00 | −0.5 | 0.0 | −0.50 | −1.00 | $`e_L`$ | 2 |
| 17, 18, 20 | 1- in color, `(+,-)` | 1- in color, (-,+) | +1 | 1 | 10₊₁ | +1 | (4,2,1) | +0.33 | +0.5 | 0.0 | +0.17 | +0.67 | $`u_L`$ | 5 |
| 23 | `(-,-,-,+,-)` | `(-,-,-,-,+)` | −3 | 0 | $`\bar{5}_{-3}`$ | +1 | (4,2,1) | −1.00 | +0.5 | 0.0 | −0.50 | 0.00 | $`\nu_L`$ | 2 |
| 24 | `(+,+,+,-,-)` | `(+,+,+,+,+)` | +5 | 2 | 1₊₅ | −1 | $`(\bar{4},1,2)`$ | +1.00 | 0.0 | −0.5 | 0.00 | 0.00 | $`\nu_R^c`$ | 8 |
| 27, 29, 30 | 2- in color, `(-,-)` | 2- in color, `(+,+)` | +1 | 1 | 10₊₁ | −1 | $`(\bar{4},1,2)`$ | −0.33 | 0.0 | −0.5 | −0.67 | −0.67 | $`u_R^c`$ | 5 |

All seven pure and mixed gauge-anomaly traces vanish identically over the $`16_L`$ facets:
- $`\mathrm{Tr}(X) = 10(+1) + 5(-3) + 1(+5) = 0.000000000000`$
- $`\mathrm{Tr}(X^3) = 10(+1) + 5(-27) + 1(+125) = 0.000000000000`$
- $`\mathrm{Tr}(Y^2 X) = \mathrm{Tr}(Y X^2) = \mathrm{Tr}(T_{3L}^2 X) = \mathrm{Tr}(T_{3C}^2 X) = \mathrm{Tr}(T_{8C}^2 X) = 0.000000000000`$

Direct 32 × 32 Clifford commutants confirm exact Lie-algebra closure: $`\lVert [\mathrm{SU}(5), X] \rVert = 0.0`$, SU(5) closure error = 0.0, $`\lVert [G_{422}, P_{LR}] \rVert = 0.0`$, and G₄₂₂ closure error = 0.0.

### 1B Zero-Ad-Hoc Linear $`U(1)_X`$ Bulk Flux and Exact Algebraic Type-I Seesaw Cancellation

Because $`q_X = (X + 3)/4`$ takes the three consecutive integers {0, 1, 2} on $`\{\bar{5}_{-3}, 10_{+1}, 1_{+5}\}`$, any linear $`U(1)_X`$ bulk mass profile $`n(X) = n_0 + c_X X`$ fixes n₁ automatically once $`(n_{10}, n_{\bar{5}})`$ are set:

$$n(X) = \frac{17 + 3 X}{4} = 2 + 3\,q_X \;\Longrightarrow\; (n_{10},\, n_{5\bar{}},\, n_1) = (5,\, 2,\, 8),$$

$$n(X) = \frac{9 + X}{2} = 3 + 2\,q_X \;\Longrightarrow\; (n_{10},\, n_{5\bar{}},\, n_1) = (5,\, 3,\, 7).$$

By contrast, a quadratic Casimir law n(X) = a + b X² ($`X^2 \in \{1, 9, 25\}`$) fitted to $`n_{10} = 5, n_{\bar{5}} = 2`$ is forced to have negative slope b = -3/8, yielding **$`n_1 = (43 - 3 \times 25)/8 = 3 n_{\bar{5}} - 2 n_{10} = -4 < 0`$**, an exact no-go for quadratic Casimir localization.

Most importantly, shifting n₁ from 2 to 8 (or 3 to 7) acts on the neutrino Dirac matrix $`Y_D`$ and heavy Majorana matrix $`M_R`$ via the diagonal warp matrix $`F_1 = \mathrm{diag}(w^{\Delta n_1}, w^{\Delta n_1}, 1)`$:

$$Y_D(5,2,8) = F_1\,Y_D(5,2,2), \qquad M_R(5,2,8) = F_1\,M_R(5,2,2)\,F_1.$$

In the Type-I seesaw formula, F₁ cancels identically:

$$M_\nu(5,2,8) = -Y_D(5,2,8)^T\,M_R(5,2,8)^{-1}\,Y_D(5,2,8) = -Y_D(5,2,2)^T F_1^T F_1^{-1} M_R(5,2,2)^{-1} F_1^{-1} F_1 Y_D(5,2,2) = M_\nu(5,2,2).$$

Evaluating both (5, 2, 8) and (5, 2, 2) at the identical `SM-528` (`C6`) parameter vector confirms:
- **Exact seesaw invariance:** $`\lVert M_\nu(5, 2, 8) - M_\nu(5, 2, 2) \rVert / \lVert M_\nu \rVert = 3.63 \times 10^{-16}`$, and the maximum relative difference across all 17 low-energy observables is **$`6.49 \times 10^{-15}`$**.
- **Exact $`\det M_R`$ suppression law:** $`|\det M_R(5, 2, 8)| / |\det M_R(5, 2, 2)| = (\det F_1)^2 = w^{24} = \varphi^{-48} = 9.302363 \times 10^{-11}`$ with relative error **$`1.39 \times 10^{-16}`$**.
- **Automatic heavy-neutrino scale generation:** Because modular weight $`k_R = -2`$ forces $`M_{R,33} = 0`$, shifting n₁: 2 → 8 drops the dimensionless $`M_R`$ singular values from `[0.5007, 0.8579, 1.501]` down to **$`[1.305 \times 10^{-5}, 2.141 \times 10^{-3}, 2.146 \times 10^{-3}]`$**. Multiplying by $`M_{\mathrm{GUT}} = 7.35 \times 10^{15}\,\mathrm{GeV}`$ drops the lightest heavy Majorana state $`M_{R,1}`$ automatically to $`\sim 9.6 \times 10^{10}\,\mathrm{GeV}`$ (right next to the Pati-Salam intermediate scale $`M_{\mathrm{PS}} = 1.95 \times 10^{11}\,\mathrm{GeV}`$ and thermal leptogenesis window) and the heavier pseudo-Dirac pair $`M_{R,2,3}`$ to $`\sim 1.6 \times 10^{13}\,\mathrm{GeV}`$ with zero ad-hoc seesaw scale tuning.

### 1C Direct Audit of Pure Pati-Salam $`(n_L, n_R)`$ Bulk Splitting

To test whether SU(5) bulk breaking can be avoided entirely by localizing only via the Pati-Salam left-right parity $`P_{LR}`$ ($`n_Q = n_L = n_{\mathrm{Left}}`$, $`n_{u^c} = n_{d^c} = n_{e^c} = n_{\nu^c} = n_{\mathrm{Right}}`$), we run the locked +τ₁₆₁₀ $`120_{\mathrm{down}}(1+15)`$ closure (p = 14) across four $`(n_L, n_R)`$ assignments:

| ID | Pure G₄₂₂ Bulk $`(n_L, n_R)`$ | `p (D17/D15)` | O(1) | `RMS17%` | χ² | `qRMS%` | `lRMS%` | $`\delta_{\mathrm{CKM}}`$ | b/τ | μ/s | d/e | $`BG_{\mathrm{uc}}`$ | BGₑₓ | SL(2, ℤ) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `G422-1` | $`G_{422} (n_L = 0, n_R = 5)`$ | `14 (3/1)` | yes | 48.60 | `1382.93` | 39.58 | 37.55 | 70.0° | 1.397 | 3.51 | 0.86 | 638 | 64 | $`3.4 \times 10^{-13}`$ |
| `G422-2` | $`G_{422} (n_L = 1, n_R = 4)`$ | `14 (3/1)` | yes | 44.69 | **`1343.61`** | 30.71 | 29.86 | 71.9° | 1.407 | 6.68 | 1.02 | `5611` | 179 | $`3.1 \times 10^{-12}`$ |
| `G422-3` | $`G_{422} (n_L = 1, n_R = 5)`$ | `14 (3/1)` | yes | 50.15 | `1627.19` | 34.81 | 26.11 | 76.2° | 1.542 | 7.95 | 1.40 | `1822` | 231 | $`6.2 \times 10^{-13}`$ |
| `G422-4` | $`G_{422} (n_L = 2, n_R = 4)`$ | `14 (3/1)` | yes | 50.15 | `2464.46` | 33.66 | 60.88 | 32.2° | 1.200 | 2.92 | 1.26 | `4891` | 427 | $`2.5 \times 10^{-12}`$ |

Every pure G₄₂₂ bulk assignment fails catastrophically (χ² > 1,340, RMS17 ≥ 44.7%), because $`n_Q = n_L`$ and $`n_{d^c} = n_{e^c}`$ force identical bulk warp matrices on $`Y_d`$, $`Y_u`$, and Yₑ ($`F_R Y F_L`$), erasing the asymmetric $`m_u/m_t \ll m_d/m_b`$ warp hierarchy that linear $`U(1)_X`$ flux ($`n_{10} > n_{\bar{5}}`$) generates cleanly.

---

## Test 2 Exact Two-Step $`\mathrm{SM} \to G_{\mathrm{PS}} \to \mathrm{Spin}(10)`$ Matrix Yukawa RG and Locked-Vacuum Closure

### 2A Exact Two-Stage RK4 Gauge and Matrix Yukawa Running

We integrate the full 2-loop gauge and 1-loop 3 × 3 complex matrix Yukawa beta functions in two exact stages:
- **Stage 1 ($`M_Z = 91.1876\,\mathrm{GeV} \to M_{\mathrm{PS}} = 1.95 \times 10^{11}\,\mathrm{GeV}`$):** Exact SM 2-loop gauge + 1-loop Yukawa ($`Y_u, Y_d, Y_e`$) running (500 RK4 steps), with exact Pati-Salam tree-level gauge matching $`\alpha_{2R}^{-1} = (5/3) \alpha_1^{-1} - (2/3) \alpha_3^{-1}`$, $`\alpha_{2L}^{-1} = \alpha_2^{-1}`$, $`\alpha_{4C}^{-1} = \alpha_3^{-1}`$.
- **Stage 2 ($`M_{\mathrm{PS}} = 1.95 \times 10^{11}\,\mathrm{GeV} \to M_{\mathrm{GUT}} = 7.35018 \times 10^{15}\,\mathrm{GeV}`$):** Exact Pati-Salam $`\mathrm{SU}(4)_C \times \mathrm{SU}(2)_L \times \mathrm{SU}(2)_R`$ 2-loop gauge + 1-loop matrix Yukawa running (350 RK4 steps).

A careful first-principles Machacek-Vaughn Casimir calculation fixes the exact G₄₂₂ fermion gauge anomalous dimension: since $`F_L \sim (4, 2, 1)`$ and $`F_R^c \sim (\bar{4}, 1, 2)`$ each have $`C_2(4) = C_2(\bar{4}) = 15/8`$ and C₂(2) = 3/4, their sum gives:

$$\gamma_{\mathrm{gauge}}^{\mathrm{PS}} = -3\!\left(C_2^{4C}(4) + C_2^{4C}(\bar 4)\right) g_4^2 - 3 C_2^{2L}(2) g_{2L}^2 - 3 C_2^{2R}(2) g_{2R}^2 = -\frac{45}{4}\,g_4^2 - \frac{9}{4}\,g_{2L}^2 - \frac{9}{4}\,g_{2R}^2.$$

Because this gauge anomalous dimension is identical for quarks and leptons, Stage 2 Mode A (Φ = (1, 2, 2)) preserves $`Y_d = Y_e`$ to 0.00 × 10⁰ when matched equal at $`M_{\mathrm{PS}}`$, halting the QCD suppression of $`m_b/m_\tau`$ above $`M_{\mathrm{PS}}`$. We also run Mode B with both Φ = (1, 2, 2) and dynamical $`\Sigma = (15, 2, 2)`$ active between $`M_{\mathrm{PS}}`$ and $`M_{\mathrm{GUT}}`$, plus sensitivity checks at $`Y_\nu = 0`$, $`M_{\mathrm{PS}} = 1.45 \times 10^{11}\,\mathrm{GeV}`$, and $`M_{\mathrm{PS}} = 1.39 \times 10^{12}\,\mathrm{GeV}`$:

| RG Stage and Field Content | $`m_b/m_\tau`$ | $`m_\mu/m_s`$ | $`m_d/m_e`$ | $`m_u/m_c`$ | $`m_c/m_t`$ | $`m_d/m_s`$ | $`m_s/m_b`$ | $`\vert V_{\mathrm{cb}}\vert`$ | $`\vert V_{\mathrm{ub}}\vert`$ | $`\delta_{\mathrm{CKM}}`$ | $`\alpha_{2R,2L,4C}^{-1}(M_{\mathrm{GUT}})`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`\mathrm{SM} \text{ at } M_Z (91.19\,\mathrm{GeV})`$ | 1.6350 | 1.920 | 5.528 | 0.00200 | 0.00368 | 0.0503 | 0.0187 | 0.0418 | 0.00369 | 65.40° | n/a |
| $`\mathrm{SM} \text{ at } M_{\mathrm{PS}} (1.95 \times 10^{11}\,\mathrm{GeV})`$ | 0.7410 | 3.840 | 2.765 | 0.00200 | 0.00334 | 0.0503 | 0.0207 | 0.0462 | 0.00407 | 65.40° | n/a |
| $`1-step \mathrm{SM} \text{ at } M_{\mathrm{GUT}} (7.35 \times 10^{15}\,\mathrm{GeV})`$ | 0.6328 | 4.391 | 2.418 | 0.00200 | 0.00326 | 0.0503 | 0.0212 | 0.0473 | 0.00417 | 65.40° | n/a |
| **$`2-step PS Mode A (\Phi, Y_\nu=Y_u, M_{\mathrm{PS}}=1.95 \times 10^{11})`$** | **0.7410** | **3.840** | **2.765** | 0.00200 | 0.00327 | 0.0503 | 0.0211 | 0.0472 | 0.00416 | 65.40° | `(44.88, 45.12, 45.05)` |
| $`2-step PS Mode A (\Phi, Y_\nu=0, M_{\mathrm{PS}}=1.95 \times 10^{11})`$ | 0.7251 | 3.840 | 2.765 | 0.00200 | 0.00327 | 0.0503 | 0.0211 | 0.0472 | 0.00416 | 65.40° | `(44.87, 45.12, 45.05)` |
| **$`2-step PS Mode B (\Phi \oplus \Sigma_{15}, M_{\mathrm{PS}}=1.95 \times 10^{11})`$** | **0.7750** | **3.534** | **2.555** | 0.00201 | 0.00324 | 0.0471 | 0.0198 | 0.0406 | 0.00358 | 65.41° | `(34.92, 35.40, 34.52)` |
| $`2-step PS Mode A (\Phi, Y_\nu=Y_u, M_{\mathrm{PS}}=1.45 \times 10^{11})`$ | 0.7451 | 3.822 | 2.778 | 0.00200 | 0.00327 | 0.0503 | 0.0211 | 0.0472 | 0.00416 | 65.40° | `(45.20, 45.11, 45.06)` |
| $`2-step PS Mode A (\Phi, Y_\nu=Y_u, M_{\mathrm{PS}}=1.39 \times 10^{12})`$ | 0.7156 | 3.956 | 2.684 | 0.00200 | 0.00326 | 0.0503 | 0.0211 | 0.0472 | 0.00417 | 65.40° | `(42.75, 45.18, 44.97)` |

Relative to naive 1-step SM running to $`M_{\mathrm{GUT}}`$, true two-step $`\mathrm{SM} \to G_{\mathrm{PS}} \to \mathrm{Spin}(10)`$ shifts the cross-sector quark-lepton targets uniformly upward in $`Y_d / Y_e`$:
- **Mode A (Φ, $`Y_\nu = Y_u`$):** $`m_b/m_\tau`$ rises **+17.10%** (0.6328 → 0.7410), $`m_\mu/m_s`$ drops **−12.55%** (4.391 → 3.840), and $`m_d/m_e`$ rises **+14.35%** (2.418 → 2.765).
- **Mode B ($`\Phi \oplus \Sigma_{15}`$):** $`m_b/m_\tau`$ rises **+22.47%** (0.6328 → 0.7750), $`m_\mu/m_s`$ drops **−19.53%** (4.391 → 3.534), and $`m_d/m_e`$ rises **+5.66%** (2.418 → 2.555), while Σ₁₅ running pulls $`|V_{\mathrm{cb}}|`$ down from 0.0472 to 0.0406.

### 2B Locked-Vacuum Spin(10) 17-Observable Closure and Naturalness Audit

Every benchmark below sits at an exact dynamically locked global Minkowski vacuum with ZERO free modulus parameters, ZERO free continuous phase parameters (all phases fixed in $`\mathbb{Z}[\zeta_{72}]`$), and strict O(1) dimensionless Yukawas in [0.25, 4.0]:
- **+τ₁₆₁₀ ($`W = S(1 + 6u + 10u^2)/\eta^6`$ [CP+]):** $`\tau = +0.47177216 + 1.11785162i`$, $`u = -0.300000 - 0.100000i`$, $`V = 3.66 \times 10^{-30}`$, $`\mathrm{SL}(2, \mathbb{Z}) = 1.86 \times 10^{-14}`$.
- **τ₃₉₈ ($`W = S(3 + 9u + 8u^2)/\eta^6`$):** $`\tau = -0.45696516 + 1.18097419i`$, $`u = -0.562500 + 0.242061i`$, $`V = 6.07 \times 10^{-31}`$, $`\mathrm{SL}(2, \mathbb{Z}) = 1.88 \times 10^{-14}`$.

| ID | Model and RG Target | `p (D17/D15)` | $`\delta_{\mathrm{PS}}\%`$ | `RMS17%` | χ² | χ²/D17 | `qRMS%` | `lRMS%` | $`\delta_{\mathrm{CKM}}`$ | $`\delta_{\mathrm{PMNS}}`$ | b/τ | μ/s | d/e | $`BG_{\mathrm{uc}}`$ | BGₑₓ | SL(2, ℤ) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`SM-528`** | 1-step SM control, +τ₁₆₁₀, (5,2,8), $`120_{\mathrm{down}}`$ | `14 (3/1)` | 0.00 | **5.13** | **12.58** | **4.19** | **2.31** | **2.06** | 66.3° | 194.0° | 0.553 | 4.98 | 2.26 | 264 | 26 | $`8.9 \times 10^{-13}`$ |
| `SM-NAT` | 1-step SM, +τ₁₆₁₀, (5,2,8), $`BG_{\mathrm{uc}} < 50`$ polish | `14 (3/1)` | 0.00 | 10.29 | 28.87 | 9.62 | 9.09 | 2.19 | 67.4° | 211.1° | 0.537 | 4.85 | 1.75 | **42** | 33 | $`8.8 \times 10^{-13}`$ |
| `PS1` | 2-step PS(Φ), +τ₁₆₁₀, (5,2,8), $`120_{\mathrm{down}}`$ | `14 (3/1)` | 0.00 | 10.55 | 50.64 | 16.88 | **2.67** | **3.02** | 67.3° | 194.1° | 0.551 | 4.92 | 2.26 | 154 | 28 | $`1.5 \times 10^{-12}`$ |
| **`PS2`** | 2-step PS(Φ), +τ₁₆₁₀, (5,2,8), full `120(1+15)` | 16 (1/-1) | 0.00 | **9.33** | **24.20** | 24.20 | 6.88 | **2.85** | 63.2° | 50.5° | 0.833 | **3.53** | 3.56 | 164 | 51 | $`8.7 \times 10^{-13}`$ |
| `PS3` | 2-step PS(Φ), +τ₁₆₁₀, (5,2,8), $`120_{\mathrm{down}}`$ + $`\vert \delta_{\mathrm{PS}}\vert \le5\%`$ | `15 (2/0)` | +5.00 | **8.90** | 37.27 | 18.63 | **2.44** | **2.91** | 67.0° | 193.9° | 0.579 | 4.74 | 2.36 | 172 | 28 | $`5.6 \times 10^{-13}`$ |
| `PS4` | 2-step PS(Φ+15), +τ₁₆₁₀, (5,2,8), $`120_{\mathrm{down}}`$ | `14 (3/1)` | 0.00 | 10.81 | 52.12 | 17.37 | 5.30 | **1.94** | 67.1° | 190.0° | 0.548 | 4.34 | 2.07 | 257 | 27 | $`8.2 \times 10^{-13}`$ |
| **`PS5`** | 2-step PS(Φ), +τ₁₆₁₀, (5,2,8), $`BG_{\mathrm{uc}} < 50`$, $`\delta_{\mathrm{PS}}=0`$ | `14 (3/1)` | 0.00 | 10.61 | 50.91 | 16.97 | **2.18** | **3.15** | 67.5° | 193.9° | 0.553 | 4.91 | 2.22 | **42** | **30** | $`3.9 \times 10^{-13}`$ |
| **`PS6`** | 2-step PS(Φ), +τ₁₆₁₀, (5,2,8), $`BG_{\mathrm{uc}} < 50`$ + $`\vert \delta_{\mathrm{PS}}\vert \le5\%`$ | `15 (2/0)` | +5.00 | **8.98** | **37.53** | 18.76 | **1.83** | **3.02** | 67.2° | 193.4° | 0.579 | 4.73 | 2.31 | **42** | **30** | $`1.6 \times 10^{-12}`$ |
| `PS7` | 2-step PS(Φ), τ₃₉₈, (5,3,7), `120(15,2,2)` | `14 (3/1)` | 0.00 | 9.59 | 72.89 | 24.30 | 9.84 | 9.81 | 58.4° | 17.7° | **0.719** | 3.39 | **2.54** | 381 | 43 | $`2.5 \times 10^{-13}`$ |
| `PS8` | 2-step PS(Φ+15), τ₃₉₈, (5,3,7), `120(15,2,2)` | `14 (3/1)` | 0.00 | 11.78 | 70.96 | 23.65 | 13.10 | 5.41 | 62.3° | 344.3° | **0.759** | **3.28** | 1.85 | 392 | 33 | $`1.5 \times 10^{-12}`$ |

Every single row satisfies strict O(1) Yukawas ([0.25, 4.0]), physical $`J_{\mathrm{CKM}} > 0`$, Takagi residual $`\le 5.2 \times 10^{-16}`$, $`M_R`$ inversion residual $`\le 1.7 \times 10^{-14}`$, and uncached SL(2, ℤ) invariance $`\le 1.6 \times 10^{-12}`$.

#### Individual Residual Breakdown of the Four Key Benchmarks

| Benchmark | Individual Observable Residuals (17 Observables) |
| :--- | :--- |
| **`SM-528` ($`p=14, \chi^2=12.58, BG_{\mathrm{uc}}=264`$)** | u/c=-0.4%, c/t=+0.0%, d/s=+6.1%, s/b=+0.1%, $`V_{\mathrm{us}}=-0.1\%`$, $`V_{\mathrm{cb}}=-0.3\%`$, $`V_{\mathrm{ub}}=+1.7\%`$, $`\delta_{\mathrm{CKM}}=+1.3\%`$, e/μ=-0.1%, μ/τ=-0.7%, $`r_\nu=-0.5\%`$, s12=-3.0%, s13=+1.4%, s23=+3.7%, b/τ=-12.6%, μ/s=+13.5%, d/e=-6.4% ($`\Sigma m_\nu=59.3 meV`$, $`m_\beta\beta=1.54 meV`$) |
| **`PS5` ($`p=14, \delta_{\mathrm{PS}}=0, \chi^2=50.91, BG_{\mathrm{uc}}=42`$)** | u/c=+1.6%, c/t=-0.9%, d/s=+2.5%, s/b=+3.1%, $`V_{\mathrm{us}}=-0.1\%`$, $`V_{\mathrm{cb}}=+0.5\%`$, $`V_{\mathrm{ub}}=+3.0\%`$, $`\delta_{\mathrm{CKM}}=+3.2\%`$, e/μ=-0.1%, μ/τ=-1.7%, $`r_\nu=-0.5\%`$, s12=-3.1%, s13=+1.8%, s23=+6.6%, b/τ=-25.4%, μ/s=+27.9%, d/e=-19.8% ($`\Sigma m_\nu=59.3 meV`$, $`m_\beta\beta=1.49 meV`$) |
| **`PS6` ($`p=15, \delta_{\mathrm{PS}}=+5\%, \chi^2=37.53, BG_{\mathrm{uc}}=42`$)** | u/c=-0.0%, c/t=-1.0%, d/s=+2.6%, s/b=+2.3%, $`V_{\mathrm{us}}=-0.0\%`$, $`V_{\mathrm{cb}}=+0.5\%`$, $`V_{\mathrm{ub}}=+2.4\%`$, $`\delta_{\mathrm{CKM}}=+2.7\%`$, e/μ=-0.1%, μ/τ=-1.5%, $`r_\nu=-0.6\%`$, s12=-3.4%, s13=+1.8%, s23=+6.1%, b/τ=-21.8%, μ/s=+23.2%, d/e=-16.6% ($`\Sigma m_\nu=59.3 meV`$, $`m_\beta\beta=1.48 meV`$) |
| **`PS2` ($`p=16, \delta_{\mathrm{PS}}=0, \chi^2=24.20, BG_{\mathrm{uc}}=164`$)** | u/c=+0.9%, c/t=+1.4%, d/s=+18.8%, s/b=-2.9%, $`V_{\mathrm{us}}=-0.3\%`$, $`V_{\mathrm{cb}}=+0.6\%`$, $`V_{\mathrm{ub}}=-1.8\%`$, $`\delta_{\mathrm{CKM}}=-3.4\%`$, e/μ=+0.4%, μ/τ=+0.2%, $`r_\nu=-0.8\%`$, s12=-3.7%, s13=-0.0%, s23=-5.9%, b/τ=+12.4%, μ/s=-8.2%, d/e=+28.8% ($`\Sigma m_\nu=59.1 meV`$, $`m_\beta\beta=3.38 meV`$) |

Three crisp physical takeaways emerge from Test 2B:
1. **Naturalness Wall Broken on Two-Step $`G_{\mathrm{PS}}`$:** Adding a deterministic Barbieri-Giudice naturalness weight pushes $`\Delta_{\mathrm{BG}}(m_u/m_c)`$ down from 154 → 42 (`PS5`, $`\delta_{\mathrm{PS}} = 0`$, p = 14) and 172 → 42 (`PS6`, $`\delta_{\mathrm{PS}} = +5\%`$, p = 15) with $`BG_{\mathrm{all}} = 42 < 50`$, at a negligible χ² shift of +0.26–0.27, while actually tightening the 8-observable quark RMS to **1.83%–2.18%** (u/c = -0.0% in `PS6`).
2. **Exact Source of the Two-Step χ² Shift:** In both `PS1` and `PS5`, 93% of the total χ² (`~47` out of 50.91) comes strictly from the three uniform quark-lepton ratios (b/τ = -25.4%, μ/s = +27.9%, d/e = -19.8%) because $`G_{\mathrm{PS}}`$ running shifts the $`Y_d/Y_e`$ target +17.1% above the 1-step SM value that +τ₁₆₁₀ (5, 2, 8) prefers ($`b/\tau \approx 0.553`$). All 14 within-sector quark and lepton observables contribute less than 4 to χ² (qRMS = 2.18%, lRMS = 3.15%).
3. **Two Ways Out and Honest Cost:** Activating up-type $`120_H`$ VEVs (`PS2`, p = 16, $`\delta_{\mathrm{PS}} = 0`$) unlocks the small-$`s_d`$ branch ($`s_d = 0.099`$, b/τ = 0.833) and halves zero-threshold two-step χ² (50.64 → 24.20), at the cost of DoF₁₅ = -1 and $`BG_{\mathrm{uc}} = 164`$. Conversely, τ₃₉₈ with linear $`U(1)_X (5, 3, 7)`$ (`PS7`, `PS8`, p = 14, $`\delta_{\mathrm{PS}} = 0`$) lands directly on $`b/\tau = 0.719 (-3.0\%)`$ and 0.759 (-2.0%), showing that (5, 3, 7) matches the two-step $`G_{\mathrm{PS}}`$ quark-lepton scale natively, though with rougher quark/lepton RMS (9.8% / 5.4%–9.8%) and $`BG_{\mathrm{uc}} = 381\text{–}392`$.

---

## Test 3 Exact $`2_s \oplus 1 \subset \mathbb{C}[Q_{24}]`$ Spinor-Plus-Singlet Embedding Inside the 24-Cell Edge Link

The 24 vertices of the $`\{3, 3, 3, 4, 3\}`$ edge-link 24-cell form the binary tetrahedral group $`Q_{24} = 2T = \mathrm{SL}(2, 3)`$ partitioned into three Q₈ color cosets $`C_0 \cup C_1 \cup C_2`$ (`8 + 8 + 8`). The bosonic 3-dimensional coset permutation representation $`3_{\mathrm{color}}`$ factors through $`A_4 = 2T / \{\pm1\}`$ and therefore obeys $`Tr_{3_{\mathrm{color}}}(-1) = +3`$, obstructing any linear isomorphism to the faithful modular flavor representation 2ₛ ⊕ 1 ($`Tr_{2_s \oplus 1}(-1) = -2 + 1 = -1`$).

Constructing the full 24-dimensional left-regular Hilbert space $`\mathbb{C}[Q_{24}]`$ resolves this trace obstruction directly without leaving the 24-cell:

1. **Exact Left-Right Regular Algebra and SL(2, 3) Presentation:** With $`\rho_L(g)|q\rangle = |gq\rangle`$, $`\rho_R(h)|q\rangle = |qh^{-1}\rangle`$, $`g_S = -i`$, and $`g_T = (-1 + i + j + k)/2`$:
   - $`\lVert [\rho_L(g), \rho_R(h)] \rVert = 0.0`$ across all 576 pairs, and $`|\langle g_S, g_T\rangle| = 24`$.
   - Denoting the antipodal central involution by $`Z = \rho_L(-1)`$, we verify S² - Z = 0.0, $`T^3 - I_{24} = 0.0`$, and (ST)³ - Z = 0.0.
2. **Exact Antipodal Central Split $`\mathbb{C}[Q_{24}] = V_+ \oplus V_-`$ (`12 + 12`):** Since Z² = I₂₄ ($`\mathrm{err} = 0.0`$) and $`[Z, \rho_L(g)] = 0`$ for all 24 elements ($`\mathrm{err} = 0.0`$), the orthogonal projectors $`\Pi_\pm = (I_{24} \pm Z)/2`$ ($`\Pi_+ \Pi_- = 0.0`$) split $`\mathbb{C}[Q_{24}]`$ into two exact 12-dimensional 2T-invariant halves:
   - **$`V_+`$ ($`\psi(-q) = +\psi(q)`$, bosonic A₄ half, $`\dim = 12`$):** $`1 \oplus 1' \oplus 1'' \oplus 3(3)`$ ($`1 + 1 + 1 + 9 = 12`$), where Z = +I₁₂.
   - **$`V_-`$ ($`\psi(-q) = -\psi(q)`$, spinorial 2T half, $`\dim = 12`$):** $`2(2_0 \oplus 2_1 \oplus 2_2)`$ (4 + 4 + 4 = 12), where Z = -I₁₂, $`\Pi_- S^2 \Pi_- = -\Pi_-`$ (0.0), and $`\Pi_- (ST)^3 \Pi_- = -\Pi_-`$ (0.0).
3. **Explicit 24 × 3 Orthonormal Basis B for $`W_{2_s} \oplus W_1 \subset \mathbb{C}[Q_{24}]`$:** Taking the uniform bosonic singlet $`|e_3\rangle = (1/\sqrt{24}) \sum_{q \in Q_{24}} |q\rangle \in V_+`$ and acting with the exact isotypic projector $`P_{2_s} = (2/24) \sum_{g \in 2T} \chi_{2_s}(g)^* \rho_L(g)`$ on the C₀ = Q₈ orthoplex spinor seed vectors $`|u_1\rangle = (|1\rangle - |-1\rangle + i|i\rangle - i|-i\rangle)/2`$, $`|u_2\rangle = (|j\rangle - |-j\rangle - i|k\rangle + i|-k\rangle)/2`$ (fixed by right-action polarization $`\rho_R(i) = +i`$), followed by the exact 2 × 2 unitary alignment U ∈ U(2), reproduces the exact modular matrices $`(\rho_2(S), \rho_2(T))`$ for all three faithful doublets:

| Embedded Doublet `repD` | P² - P | `rank(P)` | $`P \in V_-`$ | $`B^{\dagger} B - I_3`$ | 2T-Inv (all 24) | Hom (576) | $`U^{\dagger} U - I_2`$ | Match `S / T` | $`\mathrm{Tr}(\rho(-1))`$ | Z-Support (`0,1 / 2`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **repD = 0 (2₀, $`T = \mathrm{diag}(\omega, 1)`$)** | $`5.6 \times 10^{-17}`$ | 4 | 0.0 | $`7.8 \times 10^{-16}`$ | $`2.4 \times 10^{-16}`$ | $`8.9 \times 10^{-16}`$ | $`2.2 \times 10^{-16}`$ | $`7.8 \times 10^{-16} / 3.6 \times 10^{-16}`$ | −1.000000 | `0.0 / 0.0` |
| repD = 1 (2₁, SU(2) $`\det = 1`$) | $`5.6 \times 10^{-17}`$ | 4 | 0.0 | $`6.7 \times 10^{-16}`$ | $`2.2 \times 10^{-16}`$ | $`1.2 \times 10^{-15}`$ | $`2.2 \times 10^{-16}`$ | $`1.0 \times 10^{-15} / 5.9 \times 10^{-16}`$ | −1.000000 | `0.0 / 0.0` |
| repD = 2 (2₂, $`T = \mathrm{diag}(1, \omega^2)`$) | $`5.6 \times 10^{-17}`$ | 4 | 0.0 | $`8.9 \times 10^{-16}`$ | $`2.7 \times 10^{-16}`$ | $`9.0 \times 10^{-16}`$ | $`4.4 \times 10^{-16}`$ | $`8.9 \times 10^{-16} / 6.3 \times 10^{-16}`$ | −1.000000 | `0.0 / 0.0` |

4. **Live Modular-Form Cross-Check at Locked +τ₁₆₁₀:** Using the 2 × 2 matrices $`(\rho_{2_0}(S), \rho_{2_0}(T))`$ extracted directly from $`B^{\dagger} \rho_L(g) B`$ inside $`\mathbb{C}[Q_{24}]`$, the weight-1 modular doublet Y⁽¹⁾₂(τ) satisfies $`Y^{(1)}_2(-1/\tau) = \tau \rho_{2_0}(S) Y^{(1)}_2(\tau)`$ to **$`3.90 \times 10^{-16}`$** and $`Y^{(1)}_2(\tau + 1) = \rho_{2_0}(T) Y^{(1)}_2(\tau)`$ to **$`2.93 \times 10^{-15}`$**.

**Physical Mechanism (s₀ Antipodal-Twist Boundary Condition):** On the 24-cell edge-link space $`\mathbb{C}[Q_{24}]`$, assigning the s₀-wall orbifold boundary condition to be antipodally periodic (Z = +1) for the third-generation singlet $`W_1 \subset V_+`$ and antipodally antiperiodic (Z = -1) for the first-two-generation spinor doublet $`W_{2_s} \subset V_-`$ isolates an exact 2T-invariant 3-generation Hilbert subspace $`W_{2_s \oplus 1} \subset \mathbb{C}[Q_{24}]`$ with $`\mathrm{Tr}(Z) = -1`$, cleanly resolving the bosonic $`3_{\mathrm{color}}`$ obstruction (+3 ≠ -1). Choosing 2₀ among $`\{2_0, 2_1, 2_2\}`$ and fixing one of the two right-action copies ($`\rho_R(i) = \pm i`$) remains a discrete ℤ₃-coset and right-Q₈ boundary-condition selection on the s₀ wall.
