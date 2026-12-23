# Five-Dimensional Hyperbolic $`D_4`$ Horosphere Unification Audit

This technical audit tests whether lifting the 4D hyperbolic honeycomb $`\{3,4,3,4\}`$ to its native 5D hyperbolic $`\mathbb{H}^5`$ parent with 4D Euclidean $`D_4`$ ($`\tilde{F}_4`$) horospheres resolves four open structural walls without hacks: the 5D geometric lift, bulk and Kaluza-Klein gauge running across warped throats, the cosmological constant, and non-Abelian quantum-link D-theory.

All computations live in the zero-dependency deterministic module [code/physics/five-d-hyperbolic-d4-unification-lab.ts](../code/physics/five-d-hyperbolic-d4-unification-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/five-d-hyperbolic-d4-unification-lab.ts](../test/experiment/five-d-hyperbolic-d4-unification-lab.ts):

```sh
node --experimental-strip-types test/experiment/five-d-hyperbolic-d4-unification-lab.ts
```

The complete suite passes every fail-closed check (0 failures) in $`~6.0 s`$ with zero external packages and zero PRNGs.

---

## Executive Verdict

| Frontier | Headline Result | Exact Quantitative Verification | Honest Verdict & Remaining Wall |
| :--- | :--- | :--- | :--- |
| **1. Native 5D $`\mathbb{H}^5`$ $`D_4`$-Horosphere Honeycombs** | ALL FIVE linear paracompact $`\mathbb{H}^5`$ honeycombs ($`\{3,3,4,3,3\}`$, $`\{3,4,3,3,3\}`$, $`\{3,3,3,4,3\}`$, $`\{3,4,3,3,4\}`$, $`\{4,3,3,4,3\}`$) have signature $`(5, 1)`$, 4D $`D_4`$ ($`\tilde{F}_4`$) horospheres, and pure integer $`\mathrm{GL}(6, \mathbb{Z})`$ reflection groups. Four of the five embed 4D $`\{3,4,3,4\}`$ natively as an exact totally geodesic $`\mathbb{H}^4`$ reflection hyperplane | $`\{3,3,3,4,3\}`$ has exact $`\det(G_v) = -4`$, 32-facet 5-orthoplex cells, exact geodesic step $`e^{d_{\mathrm{cell}}} = (3 + \sqrt{5})/2 = \varphi^2 = 2.618034`$, hitting $`M_{\mathrm{GUT}}`$ at integer $`\Delta D = 5`$ ($`G_N`$ mismatch $`1.156\times`$), $`M_{\mathrm{PS}}`$ at $`\Delta D = 16`$ ($`0.777\times`$), and $`L_{\mathrm{dS},0} / \ell_{\mathrm{Pl}}`$ at $`D = 146`$ ($`1.029\times`$). Polar `4+1D` $`dS_5`$ diamond ($`k = 4`$, 21 events, chain 5) passes all 3 SJ axioms ($`\le 2.36 \times 10^{-13}`$, 0 cone leaks) | **MAJOR STRUCTURAL BREAKTHROUGH** ($`\{3,3,4,3,3\}`$ is a proper subgroup of $`\{3,4,3,3,3\}`$ and has 0 reflection-wall $`\{3,4,3,4\}`$ embeddings across 360 audited roots. Dynamical selection of $`D_\Lambda = 146`$ remains open) |
| **2. 5D Warped $`AdS_5`$ Spectral Action & Bulk/KK Running** | Exact 5D heat-kernel $`\mathrm{Tr} f(D_5^2 / \Lambda_5^2)`$ ($`f_3 / f_1 = 1/2`$, exact $`e^{-4ky} e^{+4ky} = 1`$ cancellation) gives perturbative 5D gravity ($`k / M_5 = 0.231`$, $`\Lambda_5 = 3.99 \times 10^{18}\,\mathrm{GeV}`$) and puts spin-1/spin-2 KK masses ($`6.12 \times 10^{15}`$ / $`8.43 \times 10^{15}\,\mathrm{GeV}`$) directly at $`M_{\mathrm{GUT}}`$. Universal $`\mathrm{Spin}(10)`$ bulk running across $`\Delta D = 5`$ preserves $`\sin^2 \theta_W = 3/8`$ identically and remains perturbative across every bulk matter spectrum | $`\alpha_{\mathrm{GUT}}^{-1}(\Lambda_{\mathrm{UV}}) = 67.62`$ (pure bulk gauge), 64.30 ($`+ 3\times16_L + 10_H`$), 55.35 ($`+ 126_H`$), 32.10 (heavy $`126 \oplus \overline{126} \oplus 210`$ Higgs, no Landau pole below $`M_{\mathrm{Pl}}`$), keeping $`G_N`$ mismatch $`1.22\times\text{–}1.73\times`$ at $`\Delta D = 5`$. Re-solved 2-step $`G_{\mathrm{PS}}`$ + exact Bessel orbifold threshold ($`x_{++} = 2.781, x_{+-} = 0.699`$) unifies to 0.000 spread at $`M_{\mathrm{PS}} = 1.39 \times 10^{12}`$, $`M_{\mathrm{GUT}} = 1.00 \times 10^{15}\,\mathrm{GeV}`$, $`\alpha_{\mathrm{GUT}}^{-1} = 39.39`$ | **STRONG STRUCTURAL CLOSURE WITH TWO CAVEATS** (Direct $`\mathrm{Spin}(10) \to \mathrm{SM}`$ IR orbifold breaking worsens the non-SUSY SM miss from 7.53 to 9.14, so intermediate $`G_{\mathrm{PS}}`$ remains essential. Bulk 5D $`a_0 \sim \Lambda_5^5 / k`$ still needs Randall-Sundrum bulk/brane tension matching) |
| **3. Zero-Hack Cosmological Constant Audit** | Unimodular fixed-$`N_4`$ gravity eliminates UV ($`10^{72}`$), EW ($`10^8`$), and QCD ($`10^{-3}\,\mathrm{GeV}^4`$) shifts identically (0.0 residual), and exact Einstein-normalized $`1 / (8\pi \sqrt{N}_4(0)) = 1.572 \times 10^{-123}`$ hits $`\rho_\Lambda / M_{\mathrm{Pl}}^4 = 1.130 \times 10^{-123}`$ within $`1.39\times`$. Yet naive $`1 / \sqrt{N}_4(z)`$ tracking fails Planck CMB and BAO decisively, minimal Kaloper-Padilla sequestering has the WRONG (negative) sign, and $`Str(1) = 0`$ still overshoots by 44–56 orders of magnitude | Exact $`\Lambda CDM`$ $`N_4(0) = 6.404 \times 10^{242}`$ (`EdS` analytic check error $`3.18 \times 10^{-11}`$). Naive deterministic $`1 / \sqrt{N}_4(z)`$ gives $`\Omega_\Lambda(z = 1100) = 1.4989`$ ($`166.5\times`$ above Planck $`< 0.009`$) and $`w_0 = -0.342`$ ($`22.9\sigma`$ from $`-1.03 \pm 0.03`$). Minimal single-$`\sigma`$ sequestering gives $`\rho_\Lambda = -(1/4)\langle\rho_m\rangle < 0`$. 1-loop SM $`Str(M^4)`$ gives $`1.57 \times 10^7\,\mathrm{GeV}^4`$ ($`+53.8`$ OOM) | **BRUTAL HONEST WALL** (Unimodular gravity and generalized $`\sigma + \tilde{\sigma}`$ sequestering kill radiative instability with exact $`w = -1`$, yet no zero-parameter derivation fixes the positive constant $`\rho_\Lambda = +2.51 \times 10^{-47}\,\mathrm{GeV}^4`$ without either a generalized future-turnaround boundary or an unselected integration constant) |
| **4. Non-Abelian $`\mathrm{SU}(2)`$ ($`\mathrm{SO}(5)`$) & $`\mathrm{SU}(3)`$ ($`\mathrm{SU}(6)`$) D-Theory** | Exact $`4 \times 4`$ $`\mathrm{SO}(5)`$ spinor ($`E_L^2 + E_R^2 = (3/4) I_4`$, zero electric gap), $`5 \times 5`$ $`\mathrm{SO}(5)`$ vector $`(1,1) \oplus (2,2)`$, and $`20 \times 20`$ $`\mathrm{SU}(6)`$ rishon $`(1,1) \oplus (\bar{3},3) \oplus (3,\bar{3}) \oplus (1,1)`$ algebras verified to $`\le 2.22 \times 10^{-16}`$. Proves a universal representation-independent $`c_B`$-invariant Legendre scaling theorem in single-link MF AND verifies it in $`27/81`$ ($`U(1)`$), 125/625 ($`\mathrm{SU}(2)`$), and 400-state color-entangled ($`\mathrm{SU}(3)`$) clusters | $`g_{cont,c}^2(D_d)^2 / g_c^2(\mathbb{Z}^d)^2 = [2^{4-d}/(d-1)^2] \cdot [M_R(3)/M_R(4)]`$. Under true $`B^2`$-matched normalization, $`D_4 / \mathbb{Z}^4`$ strictly shrinks for EVERY model: $`0.380\times`$ ($`U(1)`$), $`0.380\times`$ ($`\mathrm{SU}(2)`$), $`0.366\times`$ ($`\mathrm{SU}(3)`$) in single-link MF, and $`0.388\times`$, $`0.444\times`$, $`0.377\times`$ in multi-link/plaquette cluster MF (even raw unrescaled $`D_4 / \mathbb{Z}^4`$ stays $`0.45\times\text{–}0.63\times < 1`$). Bonus exact discovery: the 625-state $`\mathrm{SU}(2)`$ square cluster eliminates the spurious `3+1D` $`\mathbb{Z}^3`$ Coulomb phase ($`\max(u_{\mathrm{out}} - u) = -0.01126 < 0`$, $`g_c^2(\mathbb{Z}^3) = 0`$) while retaining the genuine `4+1D` $`\mathbb{Z}^4`$ phase ($`+0.05457 > 0`$, $`g_c^2 = 1.475`$ raw / 5.899 $`B^2`$) | **UNIVERSAL NO-GO PROVED FOR $`D_4`$ WINDOW WIDENING** (Every tested Abelian and non-Abelian quantum link shrinks on $`D_4`$ relative to $`\mathbb{Z}^4`$ under exact $`c = 1`$ Legendre matching. Non-Abelian $`\mathrm{SU}(2)`$/$`\mathrm{SU}(3)`$ $`D_3`$ apparent $`1.10\times\text{–}1.14\times`$ widening in raw link units is purely an artifact of unrescaled $`u_{\mathrm{max}} = 1/2`$ penalizing 4-link squares by an extra power of $`1/2`$ over 3-link triangles) |

---

## Frontier 1 Exact 5D Hyperbolic Coxeter Honeycombs with 4D $`D_4`$ Horospheres

### Complete Classification of All Five Linear Paracompact $`\mathbb{H}^5`$ Honeycombs in $`\mathrm{GL}(6, \mathbb{Z})`$

In five-dimensional hyperbolic space $`\mathbb{H}^5`$, there exist zero compact regular honeycombs and exactly five finite-covolume (paracompact) linear regular honeycombs (three Coxeter groups up to duality). Direct $`6 \times 6`$ eigenvalue, principal-subdiagram, and exact `BigInt` Bareiss determinant audits prove that **all five** carry 4D Euclidean $`D_4`$ ($`\tilde{F}_4`$) horospheres and **all five** conjugate into pure integer $`\mathrm{GL}(6, \mathbb{Z})`$ reflection groups preserving an exact integer signature-$`(5, 1)`$ Gram matrix $`G_v`$ (with all involutions $`s_k^2 = I`$, $`s_k^T G_v s_k = G_v`$, and all 15 pairwise Coxeter braid relations $`(s_i s_j)^{m_{ij}} = I`$ exact in `BigInt`):

| Schläfli Symbol | Classification | Sig | $`\det(2 B)`$ | Integer $`\det(G_v)`$ | $`\mathrm{GL}(6, \mathbb{Z})`$ & Braids | Coxeter $`\lambda_{\mathrm{Cox}}`$ | Native $`\mathbb{H}^4`$ $`\{3,4,3,4\}`$ Hyperplane |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **$`\{3,3,4,3,3\}`$** | $`PARACOMPACT_{\mathrm{H5}}`$ | $`(5, 1)`$ | $`-2.00`$ | $`-16`$ | `true` / `true` | 1.5823 | `false` (0 found in 360 roots; proper subgroup of $`[3,4,3,3,3]`$) |
| **$`\{3,4,3,3,3\}`$** | $`PARACOMPACT_{\mathrm{H5}}`$ | $`(5, 1)`$ | $`-1.00`$ | $`-4`$ | `true` / `true` | 1.4013 | **`true` on $`e_5^{\perp}`$ via $`\{s_3, s_2, s_1, s_0, w s_5 w^{-1}\}`$ ($`\det = -8`$)** |
| **$`\{3,3,3,4,3\}`$** | $`PARACOMPACT_{\mathrm{H5}}`$ | $`(5, 1)`$ | $`-1.00`$ | $`-4`$ | `true` / `true` | 1.4013 | **`true` on $`e_0^{\perp}`$ via $`\{s_2, s_3, s_4, s_5, w s_0 w^{-1}\}`$ ($`\det = -8`$)** |
| **$`\{3,4,3,3,4\}`$** | $`PARACOMPACT_{\mathrm{H5}}`$ | $`(5, 1)`$ | $`-2.00`$ | $`-16`$ | `true` / `true` | 1.7816 | **`true` on $`e_5^{\perp}`$ via $`\{s_0, s_1, s_2, s_3, s_4 s_5 s_4\}`$ ($`\det = -16`$)** |
| **$`\{4,3,3,4,3\}`$** | $`PARACOMPACT_{\mathrm{H5}}`$ | $`(5, 1)`$ | $`-2.00`$ | $`-16`$ | `true` / `true` | 1.7816 | **`true` on $`e_0^{\perp}`$ via $`\{s_5, s_4, s_3, s_2, s_1 s_0 s_1\}`$ ($`\det = -16`$)** |
| $`\{3,4,3,4,3\}`$ | $`ULTRA_{\mathrm{IDEAL},\mathrm{H5}}`$ | $`(5, 1)`$ | $`-5.00`$ | $`n/a`$ | control | $`n/a`$ | Infinite-volume $`\{3,4,3,4\}`$ cells (non-paracompact) |
| $`\{5,5,3,5,5\}`$ | $`INDEFINITE_{4,2}`$ | $`(4, 2)`$ | $`+4.20`$ | $`n/a`$ | control | $`n/a`$ | Indefinite $`(4, 2)`$ signature control (non-hyperbolic) |

Two structural theorems emerge directly from this classification:

1. **Exact native 4D $`\{3,4,3,4\}`$ embedding inside 5D $`\mathbb{H}^5`$.** Inside $`[3,4,3,3,3]`$ ($`\det(G_v) = -4`$), the simple root hyperplane $`e_5^{\perp} \cap \mathbb{H}^5 \cong \mathbb{H}^4`$ is tiled identically by $`\{3,4,3,4\}`$ via $`\{s_3, s_2, s_1, s_0, s_v\}`$ where $`v = (0, 1, 2, 2, 2, 1)`$ and $`s_v = w s_5 w^{-1}`$ ($`w = s_4 s_3 s_2 s_1 s_2 s_3 s_4`$). Inside $`[3,4,3,3,4]`$ ($`\det(G_v) = -16`$), $`e_5^{\perp}`$ is tiled identically by $`\{3,4,3,4\}`$ via $`\{s_0, s_1, s_2, s_3, s_4 s_5 s_4\}`$ ($`v = 2 e_4 + e_5`$). Thus 4D $`\{3,4,3,4\}`$ is not an isolated 4D geometry but an exact totally geodesic reflection hyperplane of its 5D $`D_4`$-horosphere parent.
2. **Sharp distinction for self-dual $`\{3,3,4,3,3\}`$.** The generators $`\{s_5, s_4, s_3, s_2 s_1 s_2, s_0, s_1\}`$ inside $`[3,4,3,3,3]`$ satisfy every braid relation of $`[3,3,4,3,3]`$ identically, proving $`[3,3,4,3,3] < [3,4,3,3,3]`$ is a proper subgroup. Exhaustive search over 360 roots of $`[3,3,4,3,3]`$ finds 0 reflection-wall $`\{3,4,3,4\}`$ embeddings inside $`[3,3,4,3,3]`$ alone, identifying $`[3,4,3,3,3] \cong [3,3,3,4,3]`$ (and $`[3,4,3,3,4]`$) as the minimal 5D parent containing both 4D $`D_4`$ horospheres and totally geodesic $`\{3,4,3,4\}`$ slices.

### Native 5D $`\mathbb{H}^5`$ Golden-Ratio Geodesic Warp Law $`e^{d_{\mathrm{cell}}} = \varphi^2`$

In $`\{3,3,3,4,3\}`$ (dual to $`\{3,4,3,3,3\}`$), the fundamental finite cell is the 5-orthoplex $`\{3,3,3,4\}`$ (32 exact 4-simplex facets, stabilizer $`B_5`$ of order 3,840, exact BFS cell shells $`N(0\text{–}3) = [1, 32, 592, 8552]`$, ratios `[32.000, 18.500, 14.446]`). Its cell center $`v_0 = (2, 5, 8, 6, 4, 2)`$ ($`v_0^T G_v v_0 = -4`$) and adjacent cell $`v_1 = s_0(v_0) = (3, 5, 8, 6, 4, 2)`$ satisfy $`v_0^T G_v v_1 = -6`$, fixing the **exact native 5D geodesic cell step** without borrowing anything from 4D $`\{3,4,3,4\}`$:

$$\cosh(d_{\text{cell}}) = \frac{3}{2}, \qquad e^{d_{\text{cell}}} = \frac{3 + \sqrt{5}}{2} = \varphi^2 = 2.618034, \qquad e^{r_{\text{in}}} = \varphi = 1.618034$$

Remarkably, the native 5D geodesic step $`\varphi^2 = 2.618034`$ sits within 0.10% of 4D $`\{3,4,3,4\}`$'s 3D horosphere linear factor $`18^{1/3} = 2.620741`$, reproducing ALL THREE hierarchy targets cleanly at exact integer depths:

| Native 5D $`\mathbb{H}^5`$ Warp Law | Step Factor | $`\Delta D_{\mathrm{GUT}}`$ (Exact / Int) | $`G_N`$ Mismatch at Int $`\Delta D`$ | $`\Delta D_{\mathrm{PS}}`$ (Int) | $`M_{\mathrm{PS}}`$ Ratio | $`D_\Lambda`$ (Int) | $`L_{\mathrm{dS},0}`$ Ratio |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **$`\{3,3,3,4,3\}`$ geodesic cell step $`e^{d_{\mathrm{cell}}} = \varphi^2`$** | **2.6180** | **4.92 (5)** | **$`1.156\times`$** | **16** | **$`0.777\times`$** | **146** | **$`1.029\times`$** |
| $`\{3,3,3,4,3\}`$ half-cell inradius $`e^{r_{\mathrm{in}}} = \varphi`$ | 1.6180 | 9.85 (10) | $`1.156\times`$ | 33 | $`1.258\times`$ | 292 | $`1.029\times`$ |
| $`\{3,3,3,4,3\}`$ 4D-horosphere linear $`(N_3 / N_2)^{1/4}`$ | 1.9496 | 7.10 (7) | $`1.142\times`$ | 23 | $`0.744\times`$ | 210 | $`0.749\times`$ |
| $`\{3,3,3,4,3\}`$ 2D-area step $`e^{2 d_{\mathrm{cell}}} = \varphi^4`$ | 6.8541 | 2.46 (2) | $`5.930\times`$ | 8 | $`0.777\times`$ | 73 | $`1.029\times`$ |
| $`\{3,4,3,3,3\}`$ Coxeter spectral radius $`\lambda_{\mathrm{Cox}}`$ | 1.4013 | 14.05 (14) | $`1.033\times`$ | 46 | $`0.877\times`$ | 416 | $`0.873\times`$ |
| $`\{3,3,4,3,3\}`$ Coxeter spectral radius $`\lambda_{\mathrm{Cox}}`$ | 1.5823 | 10.33 (10) | $`1.351\times`$ | 34 | $`0.953\times`$ | 306 | $`0.943\times`$ |
| $`\{3,4,3,3,4\}`$ Coxeter spectral radius $`\lambda_{\mathrm{Cox}}`$ | 1.7816 | 8.21 (8) | $`1.270\times`$ | 27 | $`0.944\times`$ | 243 | $`0.866\times`$ |

### Exact Polar `4 + 1D` $`dS_5`$ Causal Set and Discrete Sorkin-Johnston Verification

Acting with the 32 facet reflections on the base wall $`n_0 = (1, 0, 0, 0, 0, 0)`$ ($`n_0^T G_v n_0 = +4`$) generates the discrete `4 + 1D` de Sitter causal set $`W_5 = \Gamma_5 \cdot n_0 \subset \mathbb{Z}^6 \cap dS_5`$ (1,502 orbit walls audited):

- Every normalized Lorentzian inner product $`\langle n_0, m\rangle = (n_0^T G_v m) / 4`$ lies strictly in $`(1/2) \mathbb{Z}`$ with an exact finite lightcone gap $`min_{\langle n,m\rangle > 1} (\langle n, m\rangle - 1) = 0.500`$.
- Exhaustive integer enumeration of the closed `4 + 1D` causal diamond $`J^+(A) \cap J^-(B) \cap (\mathbb{Z}^6 \cap dS_5)`$ at timelike separation $`k = 4.0`$ yields strictly finite cardinality (21 events, maximal causal chain length 5).
- The exact nilpotent Johnston retarded Green's function and Sorkin-Johnston Wightman vacuum $`W_{\mathrm{SJ}} = Pos(i \Delta)`$ satisfy all three QFT axioms with zero external clock: positivity $`\lambda_{\mathrm{min}}(W_{\mathrm{SJ}}) = -5.38 \times 10^{-16}`$, canonical commutator residual $`2.36 \times 10^{-13}`$, pure-state orthogonal support residual $`1.56 \times 10^{-15}`$, and 0 retarded leaks outside the intrinsic $`dS_5`$ lightcone.

---

## Frontier 2 Exact 5D Warped $`AdS_5`$ Spectral Action and Bulk/KK Gauge Running

### Exact 5D Warped Einstein-Hilbert Reduction and $`\mathrm{Tr} f(D_5^2 / \Lambda_5^2)`$

On the $`AdS_5`$ throat $`ds^2 = e^{-2ky} \eta_{\mu\nu} dx^\mu dx^\nu + dy^2`$ ($`0 \le y \le L`$, $`w = e^{-kL}`$), 5D Einstein-Hilbert reduction gives $`\bar{M}_{\mathrm{Pl}}^2 = (M_5^3 / k)(1 - w^2)`$, which is 99.9934% UV-localized at $`\Delta D = 5`$ ($`\varphi^{10} = 122.99`$, $`k L = 4.812`$). Evaluating the exact odd-dimensional 5D heat-kernel spectral action $`\mathrm{Tr} f(D_5^2 / \Lambda_5^2)`$ for $`f(x) = e^{-x}`$ ($`f_5 = (3/4)\sqrt{}\pi`$, $`f_3 = (1/2)\sqrt{}\pi`$, $`f_1 = \sqrt{}\pi`$, exact ratio $`f_3 / f_1 = 1/2`$) with $`N_5 = 48`$ 5D bulk spinors ($`3 \times 16`$, $`\sum T_5 = 6`$) gives exact warp cancellation $`e^{-4ky} e^{+4ky} = 1`$ in the $`a_4`$ Yang-Mills term ($`\int_0^L dy = L`$):

$$M_{\text{Pl}}^2 = \frac{N_5}{12 \pi^{3/2}} f_3 \Lambda_5^3 \frac{1 - w^2}{k}, \qquad \alpha_{\text{GUT}}^{-1} = \frac{\sum T_5}{3 \pi^{3/2}} f_1 \Lambda_5 L = \frac{2}{\pi} \left(\frac{\Lambda_5}{k}\right)(k L)$$

$$\frac{M_{\text{Pl}}^2}{\alpha_{\text{GUT}}^{-1}} = \frac{1 - w^2}{k L} \Lambda_5^2$$

| 5D Warped Throat | `k L` | $`1 - w^2`$ | $`\Lambda_5`$ (GeV) | $`k / M_{5,red}`$ | $`m_1^{vec}`$ (GeV) | $`m_1^{grav}`$ (GeV) | Perturbative 5D Gravity? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Native 5D $`\{3,3,3,4,3\}`$ GUT ($`\Delta D = 5`$, $`\varphi^{10}`$)** | 4.81 | 0.999934 | $`3.99 \times 10^{18}`$ | 0.231 | **$`6.12 \times 10^{15}`$** | **$`8.43 \times 10^{15}`$** | **`true`** |
| 4D-lifted horosphere GUT ($`\Delta D = 5`$, $`18^{5/3}`$) | 4.82 | 0.999935 | $`3.99 \times 10^{18}`$ | 0.231 | $`6.10 \times 10^{15}`$ | $`8.40 \times 10^{15}`$ | `true` |
| Native 5D $`\{3,3,3,4,3\}`$ Pati-Salam ($`\Delta D = 16`$, $`\varphi^{32}`$) | 15.40 | 1.000000 | $`7.13 \times 10^{18}`$ | 0.740 | $`7.98 \times 10^{11}`$ | $`1.22 \times 10^{12}`$ | `true` |

At $`\Delta D = 5`$, the 5D AdS curvature sits safely in the perturbative regime ($`k / M_{5,red} = 0.231 < 1`$, $`k / \Lambda_5 = 0.068 < 1`$) and places the first spin-1 and spin-2 KK modes ($`6.12 \times 10^{15}`$ and $`8.43 \times 10^{15}\,\mathrm{GeV}`$) directly at $`M_{\mathrm{GUT}}`$. Honest caveat: the 5D bulk $`a_0 \sim f_5 \Lambda_5^5 / (4 k)`$ term still requires matching the $`AdS_5`$ bulk cosmological constant $`-6 M_5^3 k^2`$ and Randall-Sundrum brane tensions ($`\sigma_{\mathrm{UV}} = -\sigma_{\mathrm{IR}}`$).

### Exact $`\mathrm{Spin}(10)`$ Universal Bulk Running Across $`\Delta D = 5`$ (4.82 e-Folds)

When the full $`\mathrm{Spin}(10)`$ gauge multiplet propagates in the 5D bulk above $`M_{\mathrm{GUT}}`$ across the $`\Delta D = 5`$ throat ($`\ln(\Lambda_{\mathrm{UV}} / M_{\mathrm{GUT}}) = 4.82`$ e-folds), its 1-loop Randall-Schwartz / Pomarol logarithmic running is strictly universal across all three SM gauge couplings ($`b_1 = b_2 = b_3 = b_{\mathrm{GUT}}`$), preserving $`\sin^2 \theta_W = 3/8`$ identically. Evaluating all five bulk matter spectra under both 4D zero-mode ($`-11/3 C_2 = -88/3`$) and 5D $`A_\mu + A_5`$ ($`-7/2 C_2 = -28`$) conventions proves that $`\alpha_{\mathrm{GUT}}^{-1}(\Lambda_{\mathrm{UV}})`$ stays strictly perturbative (`31.1–67.6`, zero Landau pole below $`M_{\mathrm{Pl}}`$) and keeps the self-consistent $`G_N`$ mismatch $`O(1)`$ at exact integer $`\Delta D = 5`$:

| $`\mathrm{Spin}(10)`$ Bulk Matter Spectrum Across $`\Delta D = 5`$ | Convention | $`b_{\mathrm{GUT}}`$ | $`\alpha_{\mathrm{GUT}}^{-1}(\Lambda_{\mathrm{UV}})`$ | Asymptotically Free? | Self-Consistent $`G_N`$ Mismatch at $`\Delta D = 5`$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Pure $`\mathrm{Spin}(10)`$ bulk gauge (matter on IR GUT brane) | $`11/3`$ / $`7/2`$ | $`-29.33`$ / $`-28.00`$ | 67.62 / 66.60 | `true` | $`1.732\times`$ / $`1.706\times`$ |
| $`\mathrm{Spin}(10)`$ bulk gauge $`+ 3\times 16_L`$ (chiral) $`+ 10_H`$ | $`11/3`$ / $`7/2`$ | $`-25.00`$ / $`-23.67`$ | 64.30 / 63.28 | `true` | $`1.647\times`$ / $`1.621\times`$ |
| $`\mathrm{Spin}(10)`$ bulk gauge $`+ 3\times 16`$ (5D Dirac) $`+ 10_H`$ | $`11/3`$ / $`7/2`$ | $`-21.00`$ / $`-19.67`$ | 61.23 / 60.21 | `true` | $`1.568\times`$ / $`1.542\times`$ |
| $`\mathrm{Spin}(10)`$ bulk gauge $`+ 3\times 16_L + 10_H + 126_H`$ | $`11/3`$ / $`7/2`$ | $`-13.33`$ / $`-12.00`$ | 55.35 / 54.33 | `true` | $`1.418\times`$ / $`1.392\times`$ |
| Heavy Higgs ($`3\times 16_L + 10_H + 126_H + \overline{126}_H + 210_H`$) | $`11/3`$ / $`7/2`$ | $`+17.00`$ / $`+18.33`$ | 32.10 / 31.07 | `false` (no Landau pole $`< M_{\mathrm{Pl}}`$) | $`1.216\times`$ / $`1.256\times`$ |

### Exact Bessel $`AdS_5`$ Orbifold Thresholds and 2-Loop Unification

Solving the exact warped $`AdS_5`$ spin-1 boundary conditions (Bessel $`J_0, J_1`$ zeros verified to $`\le 9.52 \times 10^{-17}`$) yields $`(x_{++}, x_{+-}) = (2.781, 0.699)`$ ($`\ln(x_{++} / x_{+-}) = 1.380`$) at $`\Delta D = 5`$ and `(2.510, 0.369)` ($`\ln = 1.918`$) at $`\Delta D = 16`$. Feeding these exact broken-coset thresholds into the 2-loop Machacek-Vaughn RGEs separates direct from two-step breaking sharply:

| 2-Loop Unification & Orbifold Scenario | $`x_{++}`$ / $`x_{+-}`$ | $`\alpha_1^{-1} / \alpha_{2R}^{-1}`$ | $`\alpha_2^{-1} / \alpha_{2L}^{-1}`$ | $`\alpha_3^{-1} / \alpha_{4C}^{-1}`$ | Spread | Implied $`\Delta \sin^2 \theta_W`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1. Pure 4D SM 2-loop to $`7.35 \times 10^{15}`$ (no PS) | `2.781 / 0.699` | 37.90 | 45.43 | 44.57 | 7.530 | $`-8.47\%`$ |
| 2. Direct $`\mathrm{Spin}(10) \to \mathrm{SM}`$ IR orbifold ($`\Delta D = 5`$) | `2.781 / 0.699` | 31.45 | 40.59 | 40.54 | **9.143** | **$`-10.62\%`$** |
| 3. Bare 2-step $`\mathrm{Spin}(10) \to G_{\mathrm{PS}} \to \mathrm{SM}`$ ($`M_{\mathrm{PS}} = 1.45 \times 10^{11}`$) | `2.781 / 0.699` | 45.12 | 45.13 | 45.13 | 0.012 | $`-0.01\%`$ |
| 4. Fixed-scale $`G_{\mathrm{PS}}`$ + $`\Delta D = 5`$ $`\mathrm{Spin}(10)/G_{\mathrm{PS}}`$ orbifold | `2.781 / 0.699` | 40.28 | 40.29 | 41.90 | 1.623 | $`-0.63\%`$ |
| **5. Re-solved 2-step $`G_{\mathrm{PS}}`$ + $`\Delta D = 5`$ orbifold ($`M_{\mathrm{PS}} = 1.39 \times 10^{12}`$, $`M_{\mathrm{GUT}} = 1.00 \times 10^{15}`$)** | **`2.781 / 0.699`** | **39.39** | **39.39** | **39.39** | **0.000** | **0.00%** |
| 6. $`G_{\mathrm{PS}}`$ bulk to $`\Delta D = 16`$ ($`kL = 15.40`$, fixed $`M_{\mathrm{GUT}}`$) | `2.510 / 0.369` | 38.41 | 38.42 | 40.65 | 2.247 | $`-0.88\%`$ |

Honest conclusion: $`AdS_5`$ orbifold thresholds do NOT fix single-step non-SUSY SM unification (they worsen the spread from 7.53 to 9.14), whereas two-step Pati-Salam unification absorbs the $`\mathrm{Spin}(10)/G_{\mathrm{PS}}`$ orbifold threshold cleanly by shifting $`(M_{\mathrm{PS}}, M_{\mathrm{GUT}})`$ to $`(1.39 \times 10^{12}, 1.00 \times 10^{15}\,\mathrm{GeV})`$ with exact 0.000 spread at $`\alpha_{\mathrm{GUT}}^{-1} = 39.39`$.

---

## Frontier 3 Zero-Hack Cosmological Constant Audit

### Audit 1 Unimodular Shift Immunity vs Naive Sorkin $`1 / \sqrt{N}_4(z)`$ CMB/BAO Failure

Holding discrete spacetime 4-volume fixed ($`V_4 = N_4 a^4 = \mathrm{const}`$) turns every constant vacuum-energy jump $`\rho_{\mathrm{vac}} \to \rho_{\mathrm{vac}} + C`$ (UV $`\Lambda_{\mathrm{UV}}^4 \sim 6.8 \times 10^{71}`$, EW $`-1.2 \times 10^8`$, QCD $`-1.9 \times 10^{-3}\,\mathrm{GeV}^4`$) into a pure boundary constant $`\delta(C V_4) = 0`$, and the trace-free stress tensor $`T^{vac}_{\mu\nu} - (1/4) g_{\mu\nu} T^{vac}`$ vanishes identically (0.0 residual across general Lorentzian metrics).

Integrating the exact flat $`\Lambda CDM`$ past-lightcone 4-volume $`V_4(z)`$ (verified against the exact Einstein-de Sitter analytic formula $`V_4(t) = (3\pi / 55) t^4`$ to $`3.18 \times 10^{-11}`$ relative error) gives $`N_4(0) = 6.404 \times 10^{242}`$ Planck cells today ($`age = 13.7949 Gyr`$). In exact Einstein-equation normalization ($`\Delta\Lambda \sim 1 / \sqrt{V}_4`$, $`\Delta\rho_\Lambda = \Delta\Lambda / (8\pi G)`$):

$$\frac{1}{\sqrt{N_4(0)}} = 3.952 \times 10^{-122} \quad (34.98\times \text{ obs}), \qquad \frac{1}{8\pi \sqrt{N_4(0)}} = 1.572 \times 10^{-123} \quad (1.39\times \text{ vs } 1.130 \times 10^{-123})$$

However, evaluating naive deterministic $`1 / \sqrt{N}_4(z)`$ tracking across $`z = 0\text{–}1100`$ uncovers a brutal observational wall:

| Redshift $`z`$ | Age (Gyr) | Past-Lightcone $`N_4(z)`$ | $`1 / \sqrt{N}_4(z)`$ | Naive Sorkin $`\Omega_\Lambda(z)`$ | $`\Lambda CDM`$ $`\Omega_\Lambda(z)`$ | Naive Sorkin $`w_{\mathrm{eff}}(z)`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.00 | 13.7949 | $`6.40 \times 10^{242}`$ | $`3.95 \times 10^{-122}`$ | 0.6846 | 0.6847 | **$`-0.342`$** |
| 0.50 | 8.5828 | $`1.04 \times 10^{242}`$ | $`9.82 \times 10^{-122}`$ | 0.9724 | 0.391 | $`-0.169`$ |
| 1.00 | 5.8417 | $`2.29 \times 10^{241}`$ | $`2.09 \times 10^{-121}`$ | 1.1285 | 0.213 | $`-0.087`$ |
| 10.00 | 0.4702 | $`9.90 \times 10^{236}`$ | $`3.18 \times 10^{-119}`$ | 1.3061 | $`1.62 \times 10^{-3}`$ | $`+0.001`$ |
| **`1100.00`** | 0.0004 | $`4.33 \times 10^{224}`$ | $`4.81 \times 10^{-113}`$ | **1.4989** | $`1.23 \times 10^{-9}`$ | **$`+0.110`$** |

Because $`\sqrt{V}_4(t) \propto t^2 \propto H(t)^{-2}`$, naive deterministic $`1 / \sqrt{N}_4(z)`$ tracks matter and radiation at every epoch, yielding **$`\Omega_\Lambda(z = 1100) = 1.4989`$** ($`166.5\times`$ above the Planck early dark energy ceiling 0.009) and **$`w_0 = -0.342`$** ($`22.9\sigma`$ away from Planck + BAO $`-1.03 \pm 0.03`$). Passing Planck and BAO requires a genuine constant $`\Lambda_0`$ ($`w = -1.000`$), not $`1 / \sqrt{N}_4(t)`$ tracking.

### Audit 2 Kaloper-Padilla Global Sequestering Sign Theorem and Turnaround Averages

Global vacuum energy sequestering cancels UV, EW, and QCD vacuum shifts with 0.0 algebraic residual while maintaining exact $`w(z) = -1.000`$ at all redshifts. However, exact variation of the minimal single-$`\sigma`$ action yields $`\Lambda_{\mathrm{bare}} = (1/4)\langle T^{phys}\rangle = -(1/4)\langle\rho_m\rangle - \rho_{\mathrm{vac}}`$, forcing **$`\rho_{\Lambda,eff} = \Lambda_{\mathrm{bare}} + \rho_{\mathrm{vac}} = -(1/4)\langle\rho_m\rangle < 0`$** (wrong sign for cosmic acceleration!). For a finite turnaround dust cosmology ($`\langle\rho_m\rangle = (64/35) \rho_m(t_{\mathrm{turn}})`$ verified numerically), minimal single-$`\sigma`$ sequestering gives $`\rho_\Lambda = -5.28 \times 10^{-48}`$ ($`t_{\mathrm{turn}} = t_0`$) to $`-2.11 \times 10^{-49}\,\mathrm{GeV}^4`$ ($`t_{\mathrm{turn}} = 5 t_0`$). Obtaining positive acceleration $`\rho_\Lambda = +2.51 \times 10^{-47}\,\mathrm{GeV}^4`$ requires generalized two-function ($`\sigma + \tilde{\sigma}`$) or local 4-form sequestering, which keeps $`w = -1`$ and radiative stability exact while still requiring a finite total 4-volume $`V_4(D_\Lambda)`$ (leaving the selection of $`D_\Lambda \approx 146`$ open).

### Audit 3 Spectral-Action Supertrace $`Str(1) = 0`$ Hard No-Go

| Spectrum | $`N_B`$ | $`N_F`$ | `Str(1)` | 1-Loop $`\vert Str(M^4)\vert / (64\pi^2)`$ (GeV⁴) | Overshoot vs $`\rho_\Lambda`$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Standard Model below $`M_{\mathrm{GUT}}`$ ($`12\times2 + 4`$ vs $`48\times2`$) | 28 | 96 | $`-68`$ | $`1.57 \times 10^7`$ | $`+53.8`$ OOM |
| $`\mathrm{Spin}(10)`$ $`M_{96} + 10_H + 126_H`$ | 362 | 96 | $`+266`$ | $`1.57 \times 10^7`$ | $`+53.8`$ OOM |
| $`\mathrm{Spin}(10)`$ gauge (90) + graviton (2) + SM Higgs (4) | 96 | 96 | 0 | $`1.57 \times 10^7`$ | $`+53.8`$ OOM |
| Exact UV SUSY broken softly at $`m_{\mathrm{SUSY}} = 1\,\mathrm{TeV}`$ | 96 | 96 | 0 | $`1.58 \times 10^9`$ | $`+55.8`$ OOM |
| Irreducible QCD chiral condensate floor ($`\Lambda_{\mathrm{QCD}}^4`$) | 96 | 96 | 0 | $`1.94 \times 10^{-3}`$ | $`+43.9`$ OOM |

Even when $`Str(1) = 0`$ cancels $`a_0`$ identically (e.g., $`90 + 2 + 4 = 96`$), observed SM electroweak masses ($`+53.8`$ OOM), $`1\,\mathrm{TeV}`$ SUSY breaking ($`+55.8`$ OOM), and QCD condensation ($`+43.9`$ OOM) rule out supertrace cancellation as a standalone CC solution.

---

## Frontier 4 Non-Abelian $`\mathrm{SU}(2)`$ ($`\mathrm{SO}(5)`$) and $`\mathrm{SU}(3)`$ ($`\mathrm{SU}(6)`$ Rishon) Quantum-Link D-Theory

### Exact Matrix Verification of Finite-Dimensional Non-Abelian Link Algebras

All three minimal finite-state non-Abelian link representations were constructed explicitly from first principles and verified to machine precision:

1. **$`\mathrm{SU}(2)`$ $`\mathrm{SO}(5)`$ 4-state spinor $`(2, 1) \oplus (1, 2)`$ ($`\dim = 4`$):** `max ||[E, E] − i ε E|| = 0.00`, `max ||[E, U] − T U|| = 0.00`, and exact Casimir spectrum $`E_L^2 + E_R^2 = [0.75, 0.75, 0.75, 0.75]`$. Because $`E_L^2 + E_R^2 = (3/4) I_4`$ is identically proportional to the identity on every link, the Kogut-Susskind electric term has **exact zero gap** across the entire many-body Hilbert space (making the 4-state $`\mathrm{SO}(5)`$ model purely magnetic, with no electric-vs-magnetic single-link transition).
2. **$`\mathrm{SU}(2)`$ $`\mathrm{SO}(5)`$ 5-state vector $`(1, 1) \oplus (2, 2)`$ ($`\dim = 5`$):** $`\max commErr = 0.00`$, $`\max linkErr = 0.00`$, `||E_L² − E_R²|| = 0.00`, with genuine non-trivial Casimir spectrum $`\{0 (\times1), 3/4 (\times4)\}`$.
3. **$`\mathrm{SU}(3)`$ $`\mathrm{SU}(6)`$ 20-state $`n_r = 1`$ rishon $`\bigwedge^3 \mathbb{C}^6`$ ($`\dim = 20`$):** Built directly from 6 fermionic rishon modes (3 left, 3 right), decomposing exactly as $`1 + 9 + 9 + 1 = 20`$ ($`(1, 1) \oplus (\bar{3}, 3) \oplus (3, \bar{3}) \oplus (1, 1)`$), with $`\max \mathrm{SU}(3) commErr = 1.11 \times 10^{-16}`$, $`\max linkErr = 0.00`$, `||E_L² − E_R²|| = 2.22 × 10⁻¹⁶`, Casimir spectrum $`\{0 (\times2), 4/3 (\times18)\}`$, and exact $`20 \times 20`$ vs analytic $`4 \times 4`$ spin-$`3/2`$ ground-state agreement $`3.33 \times 10^{-16}`$.

### Universal Representation-Independent $`c_B`$-Invariant Legendre Scaling Law

For ANY finite-dimensional quantum-link representation $`R`$ with single-link response $`u = f_R(\kappa / \varepsilon)`$ and critical functional $`M_R(L_p) = max_{x > 0} (f_R(x)^{L_p - 1} / x)`$, applying the exact $`c_B`$-invariant unit-speed Legendre transform ($`c_E c_B = eNorm / bNorm`$, verified to 0.00 max error across $`c_B \in \{0.25, 0.5, 1.0, 2.0\}`$ for $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ on $`D_4`$) yields the universal exact ratio law:

$$\frac{\bigl(g_{\text{cont},c}^2(D_d, c = 1) / a^{d - 3}\bigr)^2}{\bigl(g_c^2(\mathbb{Z}^d)\bigr)^2} = \frac{2^{4 - d}}{(d - 1)^2} \cdot \frac{M_R(3)}{M_R(4)}$$

Critically, in coherent-state $`B^2`$-matched normalization ($`H_B \propto 1 / u_{\mathrm{max}}^{L_p}`$ so triangular and square plaquettes carry identical continuum magnetic stiffness $`B^2`$), `u_max` cancels identically and $`M_R^{norm}(3) / M_R^{norm}(4)`$ drops to 1.2990 ($`U(1)`$ and $`\mathrm{SU}(2)`$) and 1.2064 ($`\mathrm{SU}(3)`$, even tighter because the diagonal $`-2 \kappa`$ rishon hopping inside $`(3, \bar{3}) \leftrightarrow (\bar{3}, 3)`$ sharpens the turn-on):

| Single-Link Quantum Link Model | $`\mathbb{Z}^3`$ | $`D_3`$ Bare | $`D_3`$ Per-Site | $`D_3`$ Cont | $`\mathbb{Z}^4`$ | $`D_4`$ Bare | $`D_4`$ Per-Site | $`D_4`$ Cont | $`D_4 / \mathbb{Z}^4`$ (Raw) | $`D_4 / \mathbb{Z}^4`$ ($`B^2`$-Matched) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`U(1)`$ $`S = 1`$ Qutrit ($`\dim = 3`$, $`u_{\mathrm{max}} = 1/\sqrt{2}`$) | 1.241 | 1.682 | 1.682 | 1.189 | 1.520 | 2.378 | 1.373 | 0.687 | **$`0.4518\times`$** | **$`0.3799\times`$** |
| $`\mathrm{SU}(2)`$ $`\mathrm{SO}(5)`$ Vector ($`\dim = 5`$, $`u_{\mathrm{max}} = 1/2`$) | 1.433 | 2.309 | 2.309 | 1.633 | 1.755 | 3.266 | 1.886 | 0.943 | **$`0.5373\times`$** | **$`0.3799\times`$** |
| $`\mathrm{SU}(3)`$ $`\mathrm{SU}(6)`$ Rishon ($`\dim = 20`$, $`u_{\mathrm{max}} = 1/2`$) | 1.087 | 1.688 | 1.688 | 1.194 | 1.331 | 2.387 | 1.378 | 0.689 | **$`0.5178\times`$** | **$`0.3661\times`$** |

Notice the subtle normalization trap exposed by this table: in raw unrescaled link units, $`\mathrm{SU}(2)`$ ($`1.140\times`$) and $`\mathrm{SU}(3)`$ ($`1.098\times`$) appear slightly wider on $`D_3`$ than $`\mathbb{Z}^3`$ ONLY because $`u_{\mathrm{max}} = 1/2`$ suppresses 4-link squares by an extra power of $`1/2`$ relative to 3-link triangles. Once continuum $`B^2`$ stiffness is matched ($`1 / u_{\mathrm{max}}^{L_p}`$), $`D_3 / \mathbb{Z}^3`$ shrinks strictly below 1 for every model ($`0.806\times`$ for $`U(1)`$ and $`\mathrm{SU}(2)`$, $`0.777\times`$ for $`\mathrm{SU}(3)`$). And on **$`D_4`$ (`4 + 1D`)**, the geometric factor $`1/9`$ is so dominant that **$`D_4`$ shrinks to $`0.37\times\text{–}0.54\times`$ of $`\mathbb{Z}^4`$ in BOTH raw and $`B^2`$-matched conventions**.

### Beyond Single-Link MF: Exact Plaquette and 2-Link Color-Entangled Clusters

Solving exact multi-link quantum clusters via sparse Lanczos confirms that activating genuine non-Abelian color entanglement (18 colored $`\mathrm{SU}(3)`$ states in the 400-state 2-link cluster, 39 transverse $`\mathrm{SU}(2)`$ singlet channels in the 625-state square cluster) **never overturns the $`D_4`$ continuum shrink**:

| Exact Cluster MF Model (Sparse Lanczos) | Mode | $`\mathbb{Z}^3`$ | $`D_3`$ Cont | $`D_3 / \mathbb{Z}^3`$ | $`\mathbb{Z}^4`$ | $`D_4`$ Cont | $`D_4 / \mathbb{Z}^4`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`U(1)`$ $`S = 1`$ Full-Plaquette (27 tri vs 81 sq) | `raw` | 1.156 | 1.143 | $`0.989\times`$ | 1.477 | 0.681 | **$`0.461\times`$** |
| $`U(1)`$ $`S = 1`$ Full-Plaquette (27 tri vs 81 sq) | $`B^2`$ | 2.312 | 1.923 | $`0.832\times`$ | 2.953 | 1.146 | **$`0.388\times`$** |
| $`\mathrm{SU}(2)`$ $`\mathrm{SO}(5)`$ Full-Plaquette (125 tri vs 625 sq) | `raw` | 0 (conf) | 1.487 | `conf` | 1.475 | 0.925 | **$`0.627\times`$** |
| $`\mathrm{SU}(2)`$ $`\mathrm{SO}(5)`$ Full-Plaquette (125 tri vs 625 sq) | $`B^2`$ | 0 (conf) | 4.206 | `conf` | 5.899 | 2.616 | **$`0.444\times`$** |
| $`\mathrm{SU}(3)`$ $`\mathrm{SU}(6)`$ 20-State 2-Link Color Cluster (400) | `raw` | 0.906 | 1.033 | $`1.141\times`$ | 1.276 | 0.680 | **$`0.533\times`$** |
| $`\mathrm{SU}(3)`$ $`\mathrm{SU}(6)`$ 20-State 2-Link Color Cluster (400) | $`B^2`$ | 3.622 | 2.922 | $`0.807\times`$ | 5.104 | 1.924 | **$`0.377\times`$** |

**Notable non-Abelian cluster discovery:** On the exact 625-state $`\mathrm{SU}(2)`$ square plaquette cluster, the 39 non-Abelian transverse singlet resonance channels reduce the $`\varepsilon = 0`$ ($`g^2 \to 0`$) fixed-point curve strictly below the diagonal on $`\mathbb{Z}^3`$ ($`max_{u \in (0, 0.5]} (u_{\mathrm{out}} - u) = -0.01126 < 0`$), **eliminating the spurious `3 + 1D` $`\mathrm{SU}(2)`$ Coulomb phase ($`g_c^2(\mathbb{Z}^3) = 0`$)** while preserving the genuine `4 + 1D` $`\mathbb{Z}^4`$ Coulomb phase ($`\max(u_{\mathrm{out}} - u) = +0.05457 > 0`$, $`g_c^2(\mathbb{Z}^4) = 1.475`$ raw / 5.899 $`B^2`$). On $`D_3`$ (125-state single triangle, only 9 transverse singlet channels), the single-triangle cluster still retains a finite-cluster MF fixed point that requires larger multi-triangle clusters or 5D lattice Monte Carlo to resolve. Across every single-link and multi-link cluster tested, however, the `4 + 1D` continuum shrink $`g_{cont,c}^2(D_4) < g_c^2(\mathbb{Z}^4)`$ holds unconditionally.
