# Heterotic $`T^6 / Z_{12}-I`$ Twisted Anomalies and $`Z/24`$ Bulk Flux Quantization

This note documents two deterministic investigations closing open structural questions in the $`\{3,3,3,4,3\}`$ warped unification and `E_8 -> E_6 x A_2` chiral orbifold program. The first investigation computes the exact modular-invariant heterotic $`E_8 x E_8'`$ twisted-sector spectrum and 4D Dine-Seiberg-Witten / Green-Schwarz anomaly cancellation for the $`T^6 / Z_{12}-I`$ orbifold shift $`V = (0^5, 1/12, 4/12, 19/12)`$. The second investigation tests whether the 15 discrete $`Z/24`$ bulk localization integers $`(n_Q, n_u, n_d, n_L, n_e)`$ compress into a low-parameter quantized bulk-flux law over $`\mathrm{Spin}(10)`$ and $`A_2`$ Cartan charges inside the exact 18-observable PDG RGE and $`2T`$ ($`tau = omega`$) flavor evaluator.

All numbers below are reproduced deterministically (zero PRNGs, exact `BigInt` / `BigRational` arithmetic for Part 1) by `code/physics/t6-z12-twisted-anomalies-and-z24-flux-quantization-lab.ts` and verified by `test/experiment/t6-z12-twisted-anomalies-and-z24-flux-quantization-lab.ts` (11/11 checks passing).

---

## 1. Exact $`T^6 / Z_{12}-I`$ Twisted-Sector Spectrum and Green-Schwarz Anomaly Cancellation

### 1.1 Exact Modular-Invariance Level Matching and Lattice Equivalence

For the crystallographic $`T^6 / Z_{12}-I`$ twist $`v = (1/12, 4/12, -5/12)`$ ($`v_1 + v_2 + v_3 = 0`$) and our canonical observable shift $`V = (0^5, 1/12, 4/12, 19/12)`$, direct exact rational evaluation yields:

```text
12 v^2 = (1 + 16 + 25) / 12 = 42 / 12 = 7 / 2
12 V^2 = (1 + 16 + 361) / 12 = 378 / 12 = 63 / 2
12 (V^2 - v^2) = 56 / 2 = 28 = 0 mod 2
```

Thus $`V`$ ALREADY satisfies the exact heterotic $`Z_{12}`$ modular-invariance level-matching condition $`12 (V^2 + V'^2 - v^2) = 0 mod 2`$ with zero hidden shift ($`V' = 0`$). The structural reason is immediate:

```text
V - V_standard = (0^5, 1/12, 4/12, 19/12) - (0^5, 1/12, 4/12, -5/12) = (0, 0, 0, 0, 0, 0, 0, 2)
```

Because $`(0^7, 2)`$ is a sum of two $`D_8`$ roots and belongs to the even self-dual $`E_8`$ root lattice, $`V`$ is strictly lattice-equivalent to the standard embedding $`V_{\mathrm{standard}} = (0^5, 1/12, 4/12, -5/12)`$. Full untwisted and twisted spectrum enumeration verifies that $`V`$ and `V_standard` produce bit-for-bit identical massless spectra across all 12 sectors.

### 1.2 Exact $`\mathrm{GL}(6, Z)`$ Coxeter Matrices and Fixed-Torus Trace Tables

There are two crystallographic 6D root lattices admitting the $`Z_{12}-I`$ twist with characteristic polynomial $`Phi_{12}(x) Phi_3(x) = (x^4 - x^2 + 1)(x^2 + x + 1) = x^6 + x^5 - x^3 + x + 1`$: the non-factorizable $`E_6`$ root lattice (Coxeter element $`s_1 s_2 s_3 s_4 s_5 s_6`$) and the factorizable $`F_4 x A_2`$ lattice. Computing the exact integer Smith Normal Form of $`I_6 - Theta^k`$ determines the fixed-component group $`pi_0(Fix(Theta^k))`$ and the exact generalized GSO fixed-component trace $`chi_{\mathrm{tilde}}(theta^k, theta^l)`$ directly from $`\mathrm{GL}(6, Z)`$ without hardcoded tables:

| Lattice | $`chi(theta^k)`$ for $`k = 0\text{–}11`$ | $`chi_{\mathrm{tilde}}(k=3, l=0\text{–}11)`$ | $`chi_{\mathrm{tilde}}(k=4, l=0\text{–}11)`$ | $`chi_{\mathrm{tilde}}(k=6, l=0\text{–}11)`$ |
|---|---|---|---|---|
| $`E_6`$ (non-factorizable) | `[1, 3, 3, 1, 27, 3, 4, 3, 27, 1, 3, 3]` | `[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]` | `[27, 3, 3, 3, 27, 3, 3, 3, 27, 3, 3, 3]` | `[4, 1, 1, 4, 1, 1, 4, 1, 1, 4, 1, 1]` |
| $`F_4 x A_2`$ (factorizable) | `[1, 3, 3, 4, 27, 3, 16, 3, 27, 4, 3, 3]` | `[4, 1, 1, 4, 1, 1, 4, 1, 1, 4, 1, 1]` | `[27, 3, 3, 3, 27, 3, 3, 3, 27, 3, 3, 3]` | `[16, 1, 1, 4, 1, 1, 16, 1, 1, 4, 1, 1]` |

For $`k = 1, 2, 5, 7, 10, 11`$, both lattices yield $`chi_{\mathrm{tilde}}(k, l) = 3`$ for all $`l = 0\text{–}11`$.

### 1.3 Standard Embedding Spectrum and Exact Twisted Anomaly Cancellation ($`V' = 0`$)

Solving exact left-moving masslessness $`(1/2)(P + k V)^2 + (1/2)(P' + k V')^2 + N_L = 1 - delta c_k`$ across all twisted sectors $`k = 1\text{–}11`$ (including all fractional left-moving oscillators $`N_L`$) and pairing with exact $`\mathrm{SO}(8)`$ right-moving chiral fermion states ($`r_0 = +1/2`$ and $`r_0 = -1/2`$) verifies exact CPT conjugacy between sector $`k`$ ($`r_0 = +1/2`$) and sector `12 - k` ($`r_0 = -1/2`$), exact integer GSO multiplicities, and exact textbook Hodge pairs:

- **$`E_6`$ root lattice ($`V' = 0`$)**: Gauge group $`E_6 x E_8' x U(1)^2`$, matter `25 x 27 + 1 x 27bar` (24 net generations) plus 143 $`E_6`$-singlet states (845 total left chiral states).
- **$`F_4 x A_2`$ root lattice ($`V' = 0`$)**: Gauge group $`E_6 x E_8' x U(1)^2`$, matter `29 x 27 + 5 x 27bar` (24 net generations) plus 183 $`E_6`$-singlet states (`1101` total left chiral states).

Sector-by-sector breakdown on the $`E_6`$ root lattice shows how the untwisted cubic $`A_2`$ flavor anomalies $`\mathrm{Tr}((2 sqrt(3) T_8)^3) = -162`$ and $`\mathrm{Tr}((2 T_3)^2 (2 sqrt(3) T_8)) = +54`$ cancel identically to zero once twisted sectors are included:

| Sector $`k`$ | $`delta c_k`$ | Fixed Components | 27 | `27bar` | $`E_6`$ Singlets | $`\mathrm{Tr}((2 sqrt(3) T_8)^3)`$ | $`\mathrm{Tr}((2 T_3)^2 (2 sqrt(3) T_8))`$ |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 (untwisted) | 0/48 | 1 | 3 | 0 | 0 | $`-162`$ | $`+54`$ |
| 1 | $`13/48`$ | 3 | 3 | 0 | 21 | `-1887/32` | `-543/32` |
| 2 | $`12/48`$ | 3 | 3 | 0 | 24 | `+435/8` | `+51/8` |
| 3 | $`9/48`$ | 1 | 1 | 0 | 3 | `-2025/32` | `-105/32` |
| 4 | $`16/48`$ | 27 | 9 | 0 | 63 | $`+126`$ | $`-42`$ |
| 6 | $`12/48`$ | 4 | 2 | 1 | 8 | `-27/8` | `-27/8` |
| 7 | $`13/48`$ | 3 | 3 | 0 | 21 | `+3081/32` | `+9/32` |
| 9 | $`9/48`$ | 1 | 1 | 0 | 3 | `+351/32` | `+159/32` |
| 5, 8, 10, 11 | `13, 16, 12, 13 / 48` | 3, 27, 3, 3 | 0 | 0 | 0 | 0 | 0 |
| **Total ($`k = 0\text{–}11`$)** | | | **25** | **1** | **143** | **0** | **0** |

Because $`V' = 0`$ leaves $`E_8'`$ unbroken with zero $`E_8'`$-charged massless matter ($`\mathrm{Tr}(Q_a T_{E_8'}^2) = 0`$), Green-Schwarz universality forces EVERY pure and mixed gauge and gravitational anomaly trace across both $`U(1)`$ factors to vanish identically on both lattices.

### 1.4 Non-Standard Hidden-Sector Completions ($`V' \neq 0`$) and Exact Green-Schwarz Universality

Keeping our canonical observable shift $`V = (0^5, 1/12, 4/12, 19/12)`$ untouched (so the untwisted observable spectrum remains exact $`E_6 x U(1)^2`$ with mirror-free $`27_1, 27_2, 27_3`$ in $`q = 1, 4, 7`$ and zero $`A_2`$ exotics), we evaluate 12 modular-invariant hidden-sector shifts `V'` ($`12 V' in E_8'`$ and $`12 V'^2 = 0 mod 2`$) spanning orders 2, 3, 4, 6, and 12 on BOTH $`E_6`$ and $`F_4 x A_2`$ (26 total models including standard embedding).

Every single model satisfies exact CPT conjugacy, exact non-negative integer GSO multiplicities, root-independent non-Abelian Dynkin indices, and exact 4D Green-Schwarz universality in `BigRational` arithmetic. Using the canonical heterotic $`U(1)`$ Kac-Moody normalization $`k_a = 2 |q_a|^2`$ (so hypercharge has $`k_Y = 5/3`$, non-Abelian simply-laced factors have $`k_G = 1`$ with $`T(fund) = 1/2`$, and equivalently $`k_a^{level} = |q_a|^2 = k_a / 2`$ gives $`6 k_A^{level} = 3 k_A`$ and $`2 k_{non}^{level} = k_{non}`$), the exact universality law is:

```text
Tr(Q_A) / 24 = Tr(Q_A^3) / (3 k_A) = Tr(Q_A T_{G_m}^2) / k_{G_m} = Tr(Q_A Q_{non, i}^2) / k_{non, i} = C_{GS}
```

with every non-anomalous trace $`\mathrm{Tr}(Q_{non, i})`$, $`\mathrm{Tr}(Q_{non, i} T_{G_m}^2)`$, $`\mathrm{Tr}(Q_A^2 Q_{non, i})`$, $`\mathrm{Tr}(Q_A Q_{non, i} Q_{non, j})`$ ($`i \neq j`$), and $`\mathrm{Tr}(Q_{non, i} Q_{non, j} Q_{non, k})`$ vanishing identically.

#### Summary on the $`E_6`$ Root Lattice ($`V = (0^5, 1/12, 4/12, 19/12)`$)

| Hidden Shift `V'` | Surviving Gauge Group | 27 | `27bar` | Net Gen | Singlets | $`\mathrm{Tr}(Q_A)`$ | Exact $`C_{GS}`$ | Exact GS Pass |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 0 (standard embedding) | $`E_6 x E_8' x U(1)^2`$ | 25 | 1 | 24 | 143 | 0 | 0 (anomaly-free) | true |
| $`(1/2, 1/2, 0^6)`$ | $`E_6 x E_7' x \mathrm{SU}(2)' x U(1)^2`$ | 12 | 0 | 12 | 127 | 0 | 0 (anomaly-free) | true |
| $`(1, 0^7)`$ | $`E_6 x \mathrm{SO}(16)' x U(1)^2`$ | 17 | 1 | 16 | 223 | `1728` | **72** (all 4 ratios) | true |
| $`(1/3, 1/3, 2/3, 0^5)`$ | $`E_6 x E_6' x \mathrm{SU}(3)' x U(1)^2`$ | 7 | 1 | 6 | 293 | `3888` | **162** (all 5 ratios) | true |
| $`(1/4, 1/4, 1/4, 1/4, 1/2, 0^3)`$ | $`E_6 x \mathrm{SU}(8)' x U(1)^3`$ | 12 | 0 | 12 | 211 | 0 | 0 (anomaly-free) | true |
| $`(1/6, 1/6, 2/6, 0^5)`$ | $`E_6 x E_6' x \mathrm{SU}(2)' x U(1)^3`$ | **3** | **0** | **3** | 208 | 0 | 0 (anomaly-free) | true |
| $`(0^3, 1/6, 1/6, 1/6, 1/2, 1)`$ | $`E_6 x \mathrm{SO}(10)' x \mathrm{SU}(3)' x U(1)^3`$ | 5 | 1 | 4 | 223 | 432 | **18** (all 7 ratios) | true |
| $`(1/3, 1/3, 2/3, 1/2, 1/2, 0^3)`$ | $`E_6 x \mathrm{SU}(6)' x \mathrm{SU}(3)' x \mathrm{SU}(2)' x U(1)^2`$ | **3** | **0** | **3** | 280 | 0 | 0 (anomaly-free) | true |
| `(1, 1, 1, 1, 1, 1, 3, 3)/12` | $`E_6 x E_6' x \mathrm{SU}(2)' x U(1)^3`$ | **3** | **0** | **3** | 208 | 0 | 0 (anomaly-free) | true |
| `(1, 1, 1, 1, 4, 2, 0, 0)/12` | $`E_6 x \mathrm{SU}(6)' x \mathrm{SU}(2)' x U(1)^4`$ | **3** | **0** | **3** | 256 | 0 | 0 (anomaly-free) | true |
| `(1, 1, 1, 5, 4, 2, 0, 0)/12` | $`E_6 x \mathrm{SU}(5)' x \mathrm{SU}(3)' x U(1)^4`$ | **3** | **0** | **3** | 274 | 0 | 0 (anomaly-free) | true |
| `(1, 1, 1, 3, 4, 4, 4, 6)/12` | $`E_6 x \mathrm{SU}(6)' x \mathrm{SU}(2)' x U(1)^4`$ | **3** | **0** | **3** | 256 | 0 | 0 (anomaly-free) | true |
| `(1, 1, 1, 1, 1, 1, 3, -9)/24` | $`E_6 x \mathrm{SU}(6)' x \mathrm{SU}(2)' x U(1)^4`$ | **3** | **0** | **3** | 256 | 0 | 0 (anomaly-free) | true |

On the $`F_4 x A_2`$ lattice, all three anomalous $`U(1)_A`$ shifts give the exact same Green-Schwarz constants $`C_{GS} = 72`$, 162, and 18 (with extra vector-like `27 + 27bar` pairs from the larger $`k = 3, 6, 9`$ fixed-torus counts), and all four order-12 hidden shifts B, C, D, and E ($`V' = (1, 1, 1, 1, 4, 2, 0, 0)/12`$, `(1, 1, 1, 5, 4, 2, 0, 0)/12`, `(1, 1, 1, 3, 4, 4, 4, 6)/12`, and `(1, 1, 1, 1, 1, 1, 3, -9)/24`) lift EVERY twisted 27 and `27bar` on BOTH lattices, giving 11 exact mirror-free `3 x 27 + 0 x 27bar` completions overall.

### 1.5 Honest Boundaries in Part 1

1. Standard embedding ($`V' = 0`$) cancels all anomalies to zero but floods the observable spectrum to 24 net $`E_6`$ generations (`25 x 27 + 1 x 27bar` on $`E_6`$, `29 x 27 + 5 x 27bar` on $`F_4 x A_2`$).
2. Turning on modular-invariant order-6 or order-12 hidden shifts `V'` cleanly lifts every twisted 27 and `27bar` without discrete Wilson lines, isolating purely the 3 untwisted `1 + 1 + 1` generations $`27_1, 27_2, 27_3`$ ($`q = 1, 4, 7`$) with exact anomaly cancellation. However, keeping $`V`$ strictly inside the $`A_2`$ Cartan plane leaves $`E_6`$ unbroken and leaves 208 to 434 twisted $`E_6`$-singlet states (charged under hidden gauge factors and $`U(1)^r`$), so breaking `E_6 -> G_{SM}` and decoupling hidden exotics still requires discrete Wilson lines or flat-direction VEVs.

---

## 2. Microscopic Flux-Quantization Origin of the 15 $`Z/24`$ Bulk Localization Integers

### 2.1 Exact $`\mathrm{Spin}(10)`$ Cartan Basis and the Abelian Georgi-Jarlskog Obstruction Theorem

The 15 canonical $`Z/24`$ bulk localization integers are:

```text
n_Q = [17, 15, 11],  n_u = [17, 13, 6],  n_d = [14, 16, 14],  n_L = [13, 11, 12],  n_e = [20, 17, 14]
```

Viewing this as a `5 x 3` matrix yields raw singular values `[55.227, 6.430, 2.164]` and grand-mean-centered singular values `[9.952, 7.239, 2.134]`, so rank-1 captures only 63.5% of centered variance while rank-2 captures 97.1%. Physically, the $`\mathrm{SU}(5)`$ 10 representations ($`Q, u^c, e^c`$) have a mean first-to-third generation drop $`n(1) - n(3) = 7.67`$ (`+6, +11, +6`), whereas the `5bar` representations ($`d^c, L`$) are nearly generation-flat with mean drop 0.50 (`0, +1`).

On the 5 Standard Model chiral representations $`\{Q, u^c, d^c, L, e^c\}`$, all Abelian $`\mathrm{Spin}(10)`$ Cartan charges $`\{1, q_X, Y, T_{3R}, B - L\}`$ span only a **3-dimensional $`Z`$-lattice** with exact integer basis $`\{1, I_{10}, 2 T_{3R}\}`$, where $`I_{10} = (q_X + 3) / 4 = (1, 1, 0, 0, 1)`$ is the $`\mathrm{SU}(5)`$ 10-indicator and $`2 T_{3R} = (0, -1, +1, 0, +1)`$:

```text
3 q_X = 5 (3 (B - L)) - 2 (6 Y)
6 Y = 4 I_{10} + 5 (2 T_{3R}) - 3
3 (B - L) = 4 I_{10} + 2 (2 T_{3R}) - 3
```

This yields an exact algebraic no-go result (**Abelian Georgi-Jarlskog Obstruction Theorem**): because $`Q d^c H_d`$ and $`L e^c H_d`$ couple to the same Higgs doublet $`H_d`$, the combinations $`Q + d^c`$ and $`L + e^c`$ carry IDENTICAL charges under EVERY Abelian generator inside $`\mathrm{Spin}(10)`$ ($`I_{10} = 1`$, $`2 T_{3R} = +1`$, $`6 Y = +3`$, $`3(B - L) = 0`$). Therefore, **every purely Abelian $`\mathrm{Spin}(10)`$ flux law of ANY parameter count** (even allowing 9 arbitrary per-generation parameters $`n_0(g) + a_X(g) I_{10} + a_R(g) (2 T_{3R})`$) obeys:

```text
n(Q_g) + n(d^c_g) = n(L_g) + n(e^c_g)    for every generation g in {1, 2, 3}
```

In contrast, the PDG mass ratios at $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ are $`m_d / m_e = 4.472`$, $`m_s / m_{\mathrm{mu}} = 0.421`$, and $`m_b / m_{\mathrm{tau}} = 1.287`$, requiring a `10.6x` sign-flip between generations 1 and 2 reflected directly in the benchmark integer differences $`(n_Q + n_d) - (n_L + n_e) = [-2, +3, -1]`$. Breaking $`n(Q_g) + n(d^c_g) = n(L_g) + n(e^c_g)`$ strictly requires the non-Abelian Pati-Salam / QCD color Casimir indicator $`I_q = (3/4) C_2(\mathrm{SU}(3)_C) = (1, 1, 1, 0, 0)`$ (which gives $`I_q(Q) + I_q(d^c) = 2`$ vs $`I_q(L) + I_q(e^c) = 0`$) coupled to generation structure.

### 2.2 Exact Regression of the 15 Benchmark Integers

Using the exact $`T^6 / Z_{12}-I`$ $`A_2`$ generation charges $`q_3 = 2 T_3 = (+1, -1, 0)`$, $`q_8 = 2 sqrt(3) T_8 = (+1, +1, -2)`$, the linear orbifold residue step $`s_1 = (7 - q_{Z12}) / 3 = (2, 1, 0)`$, and the second-generation projection $`s_2 = (0, 1, 0)`$, least-squares and integer-lattice projections onto the 15 benchmark integers give:

| Regression Basis | Params $`k`$ | Continuous $`L_2`$ | Continuous `L_inf` | $`R^2`$ | Rounded Int $`L_2`$ | Rounded Int `L_inf` | Rounded $`p = 7`$ $`chi^2_{18}`$ ($`\le 3 sigma`$) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `R1`: Additive Abelian ($`1, I_{10}, 2T_{3R}, s_1, s_2`$) | 5 | 6.680 | 3.311 | 0.7140 | 7.810 | 5 | `37388.38` ($`1/18`$) |
| `R2`: General separable ($`n_{rep} + n_{gen}`$) | 7 | 6.673 | 3.400 | 0.7145 | 7.141 | 4 | `36996.24` ($`3/18`$) |
| `R3`: Coupled Abelian ($`(1, I_{10}, 2T_{3R}) x (1, s_1)`$) | 6 | 2.993 | 1.400 | 0.9426 | 3.606 | 2 | `16319.17` ($`1/18`$) |
| `R4`: Maximal Abelian (3 per gen, obeys $`Q+d = L+e`$) | 9 | 2.733 | 1.200 | 0.9521 | 3.000 | 1 | `26441.19` (0/18) |
| `R5`: Pati-Salam GJ 6 ($`I_q`$ + $`c_{GJ} I_q s_2`$) | 6 | 3.279 | 1.750 | 0.9311 | 4.899 | 2 | `20225.07` ($`1/18`$) |
| `R6`: Pati-Salam GJ 7 (`R5` + $`I_q (2T_{3R}) s_1`$) | 7 | 2.712 | 1.169 | 0.9529 | 3.317 | 1 | `16915.49` ($`2/18`$) |
| `R7`: Pati-Salam GJ 8 (`R6` + $`I_q s_1`$) | 8 | 2.055 | 1.045 | 0.9729 | 2.646 | 1 | `2974.70` ($`5/18`$) |
| `R8`: $`A_2`$ Cartan ($`q_3, q_8`$) x Pati-Salam 8 | 8 | **1.874** | **0.836** | **0.9775** | 3.000 | 1 | `17444.51` ($`6/18`$) |

Adding two unconstrained representation offsets inside a separable law (`R1 -> R2`) increases $`R^2`$ by only 0.0005 (`0.7140 -> 0.7145`), proving that separability itself is ruled out. Turning on bilinear gauge-generation coupling jumps $`R^2`$ from 0.714 to 0.943 at 6 parameters (`R3`) and to 0.9775 ($`L_{\mathrm{inf}} = 0.836 < 1.0`$) at 8 parameters (`R8`).

### 2.3 Direct Structured Flux-Law Search on the 18 PDG Observables

We verify exact reproduction of the canonical 15-integer benchmark (`Model A` at $`p = 6`$: $`chi^2_{18} = 70.61`$, $`chi^2/DoF = 5.88`$, $`16/18 \le 3 sigma`$, `Model B1` at $`p = 7`$: $`chi^2_{18} = 51.08`$, $`chi^2/DoF = 4.64`$, $`17/18 \le 3 sigma`$) and then search each structured integer flux law directly through the exact 18-observable PDG RGE + $`2T`$ ($`tau = omega`$, 1-Higgs $`N_S = 4`$) evaluator with warm-started $`p = 7`$ optimization:

| Flux Law | Flux Integers | Compression | $`p = 6`$ $`chi^2_{18}`$ ($`chi^2/DoF`$, $`\le 3\,\mathrm{s}`$) | $`p = 7`$ $`chi^2_{18}`$ ($`chi^2/DoF`$, $`\le 3\,\mathrm{s}`$) | Max Pull ($`p = 7`$) | Distance to Bench ($`L_2`$, `L_inf`) |
|---|---:|---:|---:|---:|---:|---:|
| `Flux-A` (additive Abelian) | 5 | `3.00x` | `22801.60` (`1900.1`, $`3/18`$) | `11333.43` (`1030.3`, $`6/18`$) | `86.89 sigma` | `(8.49, 4)` |
| `Flux-B` (coupled Abelian) | 6 | `2.50x` | `8255.76` (688.0, $`6/18`$) | `7913.09` (719.4, $`5/18`$) | `70.21 sigma` | `(9.43, 6)` |
| `Flux-E` (general separable) | 7 | `2.14x` | `16262.79` (`1355.2`, $`4/18`$) | `7792.99` (708.5, $`4/18`$) | `47.55 sigma` | `(10.30, 5)` |
| `Flux-M` (maximal Abelian, $`Q+d = L+e`$) | 9 | `1.67x` | `13327.32` (`1110.6`, $`3/18`$) | `1535.90` (139.6, $`10/18`$) | `28.79 sigma` | `(7.14, 4)` |
| **`Flux-GJ6` (Pati-Salam GJ)** | **6** | **`2.50x`** | **`2325.55` (193.8, $`7/18`$)** | **`1266.27` (115.1, $`7/18`$)** | **`18.77 sigma`** | `(8.66, 4)` |
| `Flux-A2PS7` ($`A_2`$ Cartan x PS) | 7 | `2.14x` | `8736.63` (728.1, $`2/18`$) | `7953.22` (723.0, $`2/18`$) | `58.54 sigma` | `(8.00, 4)` |
| `Flux-A2PS8` ($`A_2`$ Cartan x PS) | 8 | `1.88x` | `23670.24` (`1972.5`, $`6/18`$) | `3693.82` (335.8, $`3/18`$) | `32.56 sigma` | `(4.80, 3)` |
| **Benchmark-15 (unconstrained)** | **15** | **`1.00x`** | **70.61 (5.88, $`16/18`$)** | **51.08 (4.64, $`17/18`$)** | **`3.02 sigma`** | `(0.00, 0)` |

### 2.4 Why $`Z/24`$ and the Honest Exponential-Stiffness Wall

At throat depth $`Delta D = 34`$ ($`k L = 34 \ln(phi^2) = 32.7224`$), comparing natural grid denominators $`Z/N`$ yields:

| Grid $`Z/N`$ | Single Step $`\exp(k L / N)`$ | Froggatt-Nielsen $`epsilon = \exp(-k L / N)`$ | Half-Step Floor | $`epsilon / V_{\mathrm{us}}`$ | Origin |
|---|---:|---:|---:|---:|---|
| $`Z/12`$ | `15.285x` | 0.0654 | 74.4% | 0.291 | Order of $`Z_{12}-I`$, too coarse ($`chi^2/DoF = 592.9`$) |
| $`Z/16`$ | `7.730x` | 0.1294 | 64.0% | 0.575 | $`\mathrm{Spin}(10)`$ spinor dimension |
| $`Z/18`$ | `6.159x` | 0.1624 | 59.7% | 0.722 | Intermediate divisor |
| **$`Z/24`$** | **`3.910x`** | **0.2558** | **49.4%** | **1.137** | **$`\vert Phi(D_4)\vert = \vert 2T\vert = chi(K3) = 24`$, matches Cabibbo $`V_{\mathrm{us}} = 0.225`$** |
| $`Z/36`$ | `2.482x` | 0.4029 | 36.5% | 1.791 | Finer multiple of 12 |

This table simultaneously explains BOTH what compresses and what resists compression:

1. **What compresses cleanly**: 97.75% of the structure of the 15 benchmark integers ($`cont L_{\mathrm{inf}} = 0.836`$, $`int L_{\mathrm{inf}} = 1`$) is captured by an 8-parameter $`T^6 / Z_{12}-I`$ $`A_2`$ Cartan x Pati-Salam QCD color-Casimir law, and breaking the exact Abelian Cartan $`Q + d^c = L + e^c`$ syzygy lets the 6-integer Pati-Salam Georgi-Jarlskog law (`Flux-GJ6`, $`chi^2_{18} = 1266.27`$) beat even the 9-integer maximal Abelian law (`Flux-M`, $`chi^2_{18} = 1535.90`$).
2. **Honest wall**: Because a single $`1/24`$ step changes any UV-localized ($`c > 1/2`$) fermion profile by `3.910x`, even an $`L_{\mathrm{inf}} = 1`$ integer rounding error on a handful of fermions produces $`O(100\% - 300\%)`$ mass shifts against 1% charged-lepton and quark matching tolerances, inflating $`chi^2_{18}`$ from 51.08 to `1266 - 3694`. Consequently, no strictly 5- to 9-integer linear or bilinear flux law over $`\mathrm{Spin}(10) x A_2`$ reproduces the 15-integer $`chi^2_{18} = 51.08`$ ($`17/18 \le 3 sigma`$) precision on the rigid $`Z/24`$ grid without irreducible `+- 1/24` per-multiplet bulk-mass splittings (such as 1-loop radiative bulk gauge/Yukawa self-energies or brane-localized kinetic terms).
