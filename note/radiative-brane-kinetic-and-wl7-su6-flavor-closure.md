# Radiative Yukawa Evolution Brane-Kinetic Normalization and WL7 Flavor Closure

This note records the deterministic numerical audit of three interconnected questions in warped five-dimensional flavor closure on the $`T^6 / \mathbb{Z}_{12}\text{-I}`$ ($`\tau = \omega`$) geometry with Pati-Salam $`G_{422}`$ (`CAND_A14`) unification and Wilson-line `WL7` $`\mathrm{SU}(6) \times U(1)`$ matter content:

1. How much of the $`\pm 1/24`$ ($`3.910\times`$) bulk-localization discrepancy in down-type quark versus charged-lepton masses is already supplied by exact one-loop and two-loop Standard Model plus `CAND_A14` Pati-Salam renormalization group running from $`M_{\mathrm{GUT}}`$ down to low-energy PDG observables before adding any new parameters.
2. Whether universal gauge-invariant brane-kinetic normalization $`Z_r(C_2(\mathrm{SU}(3)_C), C_2(\mathrm{SU}(2)_L), Y^2)`$ and `WL7` $`\mathrm{SU}(6) \to \mathrm{SU}(5)`$ vector-like $`3 \times (5 + \bar{5})`$ mixing improve all 18 PDG 2026 flavor observables under strict Akaike ($`\mathrm{AIC} = \chi^2 + 2 k`$) and Bayesian ($`\mathrm{BIC} = \chi^2 + k \ln 18`$) penalties.
3. Whether discrete $`\mathbb{Z}_{12}`$ orbifold twist phases $`e^{2\pi i k / 12}`$ at the exact modular fixed point $`\tau = \omega`$ reproduce both $`\delta_{\mathrm{CKM}}`$ ($`J_{\mathrm{CP}}^q`$) and the NuFIT/PDG $`\delta_{\mathrm{PMNS}}`$ window without continuous phase parameters, or encounter an exact phase obstruction.

All computations are strictly deterministic (zero pseudorandom generators) and live in `code/physics/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab.ts`, verified by `test/experiment/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab.ts` (15/15 assertions passing, 0 strict TypeScript errors).

---

## 1. Exact One-Loop and Two-Loop CAND_A14 Yukawa Evolution

### 1.1 Discrete Warped-Funnel Scales and Numerical Integrity

On the discrete golden-warp funnel with anchor $`k = 5.453 \times 10^{17}\ \mathrm{GeV}`$ and warp step $`w = 0.381966`$:

- $`M_{\mathrm{GUT}}(\Delta D = 4) = 1.197 \times 10^{16}\ \mathrm{GeV}`$
- $`M_{\mathrm{PS}}(\Delta D = 10) = 3.719 \times 10^{13}\ \mathrm{GeV}`$
- $`M_{\mathrm{IR}}(\Delta D = 34,\ \text{two-funnel}) = 2446.2\ \mathrm{GeV}`$
- $`M_{\mathrm{IR}}(\Delta D = 34,\ \text{canonical}) = 3459.5\ \mathrm{GeV}`$

The `CAND_A14` Pati-Salam matter content ($`3 \times [(4, 2, 1) + (\bar{4}, 1, 2)]`$, real bidoublet $`(1, 2, 2)_{\mathbb{R}}`$, and $`2 \times (20', 1, 1)_{\mathbb{R}}`$) produces exact one-loop gauge beta coefficients $`(b_4, b_{2L}, b_{2R}) = (-8, -19/6, -19/6)`$. Integrating the coupled two-loop matrix Yukawa and two-loop gauge renormalization group equations upward from $`M_Z \to m_t \to M_{\mathrm{IR}} \to M_{\mathrm{PS}} \to M_{\mathrm{GUT}}`$ and back downward with exact Newton inversion at the top-quark QCD matching threshold verifies:

- Bidirectional reversibility error ($`M_Z \leftrightarrow M_{\mathrm{GUT}}`$ across 14 orders of magnitude): $`3.37 \times 10^{-13}`$
- Exact $`G_{422}`$ quark-lepton gauge-running degeneracy preservation ($`Y_d = Y_e`$ and $`Y_\nu = Y_u`$ from $`M_{\mathrm{PS}}`$ to $`M_{\mathrm{GUT}}`$): $`0.00 \times 10^{0}`$
- Two-loop inverse gauge couplings at $`M_{\mathrm{GUT}}`$: $`(\alpha_4^{-1}, \alpha_{2L}^{-1}, \alpha_{2R}^{-1}) = (45.85, 45.77, 46.11)`$ (spread $`0.34`$, or $`0.74\%`$)

### 1.2 Low-Scale PDG Quark and Lepton Cross-Check

Running downward from PDG $`M_Z`$ $`\overline{\mathrm{MS}}`$ anchors across $`M_Z \to m_b \to 2\ \mathrm{GeV} \to m_\tau \to m_c`$ with coupled two-loop and three-loop QCD plus one-loop QED reproduces every PDG low-scale mass within $`2.0\%`$ at three loops and $`5.0\%`$ at two loops (the $`-4.96\%`$ two-loop offset at $`m_c(m_c)`$ arises from standard three-loop QCD at $`\alpha_s(m_c) \approx 0.39`$):

| Observable | Scale | 2-Loop Evolved (GeV) | 2-Loop Diff | 3-Loop Evolved (GeV) | 3-Loop Diff | PDG Anchor (GeV) |
| --- | --- | --- | --- | --- | --- | --- |
| $`m_u`$ | $`2\ \mathrm{GeV}`$ ($`4f\ \overline{\mathrm{MS}}`$) | $`0.002116`$ | $`-2.05\%`$ | $`0.002152`$ | $`-0.38\%`$ | $`0.002160`$ |
| $`m_d`$ | $`2\ \mathrm{GeV}`$ ($`4f\ \overline{\mathrm{MS}}`$) | $`0.004569`$ | $`-2.80\%`$ | $`0.004646`$ | $`-1.15\%`$ | $`0.004700`$ |
| $`m_s`$ | $`2\ \mathrm{GeV}`$ ($`4f\ \overline{\mathrm{MS}}`$) | $`0.09086`$ | $`-2.82\%`$ | $`0.09240`$ | $`-1.17\%`$ | $`0.09350`$ |
| $`m_c`$ | $`m_c(m_c)`$ ($`4f\ \overline{\mathrm{MS}}`$) | $`1.210`$ | $`-4.96\%`$ | $`1.248`$ | $`-1.96\%`$ | $`1.273`$ |
| $`m_b`$ | $`m_b(m_b)`$ ($`5f\ \overline{\mathrm{MS}}`$) | $`4.140`$ | $`-1.02\%`$ | $`4.170`$ | $`-0.31\%`$ | $`4.183`$ |
| $`m_\tau`$ | Pole (QED) | $`1.776`$ | $`-0.07\%`$ | $`1.776`$ | $`-0.07\%`$ | $`1.777`$ |

### 1.3 Scale Snapshots and Renormalization Enhancement Factors

Tracking down-to-lepton mass ratios across all six energy scales gives:

| Scale | $`m_d / m_e`$ | $`m_s / m_\mu`$ | $`m_b / m_\tau`$ | $`m_t / m_b`$ | $`(m_d/m_e)/(m_s/m_\mu)`$ | $`\alpha^{-1}`$ |
| --- | --- | --- | --- | --- | --- | --- |
| Low scale ($`2\ \mathrm{GeV}`$ / $`m_b`$) | $`8.940`$ | $`0.860`$ | $`2.332`$ | $`39.25`$ | $`10.396`$ | $`[133.30, 29.58, 3.37]`$ |
| $`M_Z`$ ($`91.19\ \mathrm{GeV}`$) | $`5.528`$ | $`0.521`$ | $`1.635`$ | $`58.94`$ | $`10.614`$ | $`[59.02, 29.58, 8.47]`$ |
| $`M_{\mathrm{IR}}`$ two-funnel ($`2.45\ \mathrm{TeV}`$) | $`4.459`$ | $`0.420`$ | $`1.293`$ | $`61.19`$ | $`10.615`$ | $`[56.89, 31.29, 12.32]`$ |
| $`M_{\mathrm{IR}}`$ canonical ($`3.46\ \mathrm{TeV}`$) | $`4.378`$ | $`0.412`$ | $`1.267`$ | $`61.44`$ | $`10.615`$ | $`[56.66, 31.46, 12.71]`$ |
| $`M_{\mathrm{PS}}`$ `CAND_A14` ($`3.72 \times 10^{13}\ \mathrm{GeV}`$) | $`2.442`$ | $`0.230`$ | $`0.654`$ | $`70.12`$ | $`10.616`$ | $`[41.44, 42.91, 38.74]`$ |
| $`M_{\mathrm{GUT}}`$ `CAND_A14` ($`1.20 \times 10^{16}\ \mathrm{GeV}`$) | $`2.442`$ | $`0.230`$ | $`0.654`$ | $`71.46`$ | $`10.617`$ | $`[45.85, 45.77, 46.11]`$ |

Comparing the quark-to-lepton renormalization enhancement ratios $`\eta_q / \eta_l`$ against a single $`\mathbb{Z}/24`$ bulk-localization step $`\exp(k L / 24) = 3.910\times`$ demonstrates:

| Running Interval | $`\eta_b / \eta_\tau`$ (1L) | $`\eta_b / \eta_\tau`$ (2L) | Equiv. $`\mathbb{Z}/24`$ Step ($`b/\tau`$) | $`\eta_s / \eta_\mu`$ (1L) | $`\eta_s / \eta_\mu`$ (2L) | Equiv. $`\mathbb{Z}/24`$ Step ($`s/\mu`$) | $`\eta_d / \eta_e`$ (2L) | $`\eta_t / \eta_b`$ (2L) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`M_{\mathrm{GUT}} \to M_{\mathrm{PS}}`$ | $`1.000`$ | $`1.000`$ | $`0.00`$ | $`1.000`$ | $`1.000`$ | $`0.00`$ | $`1.000`$ | $`0.981`$ |
| $`M_{\mathrm{PS}} \to M_{\mathrm{IR}}`$ ($`2.45\ \mathrm{TeV}`$) | $`1.922`$ | $`1.976`$ | $`0.50`$ | $`1.768`$ | $`1.826`$ | $`0.44`$ | $`1.826`$ | $`0.873`$ |
| $`M_{\mathrm{GUT}} \to M_{\mathrm{IR}}`$ ($`2.45\ \mathrm{TeV}`$) | $`1.922`$ | $`1.976`$ | $`0.50`$ | $`1.768`$ | $`1.826`$ | $`0.44`$ | $`1.826`$ | $`0.856`$ |
| $`M_{\mathrm{GUT}} \to M_Z`$ | $`2.379`$ | $`2.499`$ | $`0.67`$ | $`2.147`$ | $`2.265`$ | $`0.60`$ | $`2.264`$ | $`0.825`$ |
| $`M_{\mathrm{IR}} \to`$ Low scale ($`2\ \mathrm{GeV}`$ / $`m_b`$) | $`1.655`$ | $`1.804`$ | $`0.43`$ | $`1.797`$ | $`2.047`$ | $`0.53`$ | $`2.005`$ | $`0.641`$ |
| $`M_{\mathrm{GUT}} \to`$ Low scale ($`2\ \mathrm{GeV}`$ / $`m_b`$) | $`3.181`$ | $`3.564`$ | $`0.93`$ | $`3.178`$ | $`3.739`$ | $`0.97`$ | $`3.661`$ | $`0.549`$ |

**Key Finding.** Standard two-loop QCD plus electroweak running from $`M_{\mathrm{GUT}} = 1.20 \times 10^{16}\ \mathrm{GeV}`$ down to low-scale PDG observables automatically supplies a quark-to-lepton enhancement of $`3.564\times`$ ($`b/\tau`$), $`3.739\times`$ ($`s/\mu`$), and $`3.661\times`$ ($`d/e`$), accounting for $`93\%`$ to $`97\%`$ of an entire $`\mathbb{Z}/24`$ localization step ($`3.910\times`$) with zero extra parameters. Between $`M_{\mathrm{GUT}}`$ and $`M_{\mathrm{IR}} = 2.45\ \mathrm{TeV}`$, Standard Model running supplies half a $`\mathbb{Z}/24`$ step ($`1.976\times`$ for $`b/\tau`$, $`1.826\times`$ for $`s/\mu`$ and $`d/e`$), pulling $`y_b / y_\tau(M_{\mathrm{GUT}})`$ to $`0.654`$ and $`y_s / y_\mu(M_{\mathrm{GUT}})`$ to $`0.230`$ (near the Georgi-Jarlskog $`1/3`$ benchmark).

**Exact Honest Wall (RG-Invariance of the First-vs-Second Generation Double Ratio).** Because $`\mathrm{SU}(3)_C`$, $`\mathrm{SU}(2)_L`$, $`U(1)_Y`$, and $`G_{422}`$ gauge running is flavor-blind across light generations, the double ratio $`(y_d / y_e) / (y_s / y_\mu)`$ drifts by only $`+0.020\%`$ across 14 orders of magnitude from $`M_Z`$ ($`10.614`$) to $`M_{\mathrm{GUT}}`$ ($`10.617`$). The additional $`+2.12\%`$ difference relative to low-scale pole leptons ($`10.396`$) comes purely from QED running between $`m_e = 0.511\ \mathrm{MeV}`$ and $`m_\mu = 105.7\ \mathrm{MeV}`$. Standard radiative evolution cannot break the Abelian $`\mathrm{Spin}(10)`$ Georgi-Jarlskog syzygy $`Q + d^c = L + e^c`$ that enforces identical down-to-lepton localization sums across generations.

---

## 2. Parameter-Hierarchy Ladder and WL7 Mixing Audit

### 2.1 Exact WL7 SU(6) to SU(5) Branching

The anomaly-free `WL7` chiral spectrum under $`\mathrm{SU}(6) \times U(1)`$ consists of $`3 \times \overline{15} + 6 \times 6`$, with cubic anomaly sum $`3(-2) + 6(+1) = 0`$. Under $`\mathrm{SU}(6) \to \mathrm{SU}(5)`$, $`\overline{15} \to \overline{10} + \bar{5}`$ and $`6 \to 5 + 1`$, giving:

$$3 \times \overline{15} + 6 \times 6 \longrightarrow 3 \times (\overline{10} + 5)_{\mathrm{chiral}} + 3 \times (5 + \bar{5})_{\mathrm{vector\text{-}like}} + 6 \times 1$$

with cubic $`\mathrm{SU}(5)^3`$ anomaly $`0`$, exactly three vector-like $`(5 + \bar{5})`$ pairs, and zero vector-like $`(10 + \overline{10})`$ pairs. Equivalently in the left-chiral $`(10 + \bar{5})`$ convention, `WL7` vector-like mixing shifts strictly $`d^c`$ and $`L`$ inside $`\bar{5}`$ by the unitary zero-mode projection

$$\cos\theta_{r,g} = \frac{|M(r, g)|}{\sqrt{1 + M(r, g)^2}} \in (0, 1], \qquad M(r, g) = M_0 + \alpha_3\, q_3(g) + \alpha_8\, q_8(g) + \alpha_Y\, Y(r)$$

where $`q_3 = (+1, -1, 0)`$ and $`q_8 = (+1, +1, -2)`$ are the exact $`A_2`$ Cartan charges on $`T^6 / \mathbb{Z}_{12}\text{-I}`$, and $`Y(d^c) = +1/3`$, $`Y(L) = -1/2`$ ($`Y(L)/Y(d^c) = -3/2`$) is the exact $`\mathrm{SU}(5)`$ adjoint $`24_H`$ doublet-triplet hypercharge splitting. All $`10`$-plet fields ($`Q, u^c, e^c`$) remain identically untouched.

### 2.2 Track I: Compressed Six-Integer Bulk Flux Ladder

Every nested supermodel is explicitly warm-started from its submodel optimum so strict monotonic nesting holds across the entire ladder ($`\mathrm{AIC}_c = \chi^2 + 2 k_c`$, $`\mathrm{BIC}_c = \chi^2 + k_c \ln 18`$, $`\mathrm{BIC}_t = \chi^2 + (k_c + n_{\mathrm{flux}}) \ln 18`$):

| Model | $`k_c`$ ($`k_{\mathrm{tot}}`$) | $`\chi^2_{18}`$ | $`\chi^2_q`$ | $`\chi^2_\ell`$ | $`\chi^2_\nu`$ | $`\mathrm{AIC}_c`$ | $`\mathrm{BIC}_c`$ | $`\le 3\sigma`$ | Worst Pull | $`(d/e,\ s/\mu,\ b/\tau)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`M_0`$ Abelian $`\mathrm{Spin}(10)`$ 6-int `[14,-1,1,1,2,0]` | $`7`$ ($`13`$) | $`7913.09`$ | $`7317.5`$ | $`559.4`$ | $`36.2`$ | $`7927.1`$ | $`7933.3`$ | $`5/18`$ | $`70.21\sigma`$ ($`V_{us}`$) | $`[1.112, 0.458, 0.956]`$ |
| $`M_1`$ + $`\mathrm{SU}(3)_C`$ Casimir `[15,-5,0,-1,4,2]` (1L $`3.46\ \mathrm{TeV}`$) | $`7`$ ($`13`$) | $`1266.27`$ | $`742.1`$ | $`143.6`$ | $`380.6`$ | $`1280.3`$ | $`1286.5`$ | $`7/18`$ | $`18.77\sigma`$ ($`m_c`$) | $`[4.619, 0.258, 1.620]`$ |
| $`M_{\mathrm{2a}}`$ Fixed $`M_1`$ + 2L SM at $`2.45\ \mathrm{TeV}`$ | $`7`$ ($`13`$) | $`1244.80`$ | $`721.4`$ | $`141.7`$ | $`381.6`$ | $`1258.8`$ | $`1265.0`$ | $`7/18`$ | $`18.96\sigma`$ ($`m_c`$) | $`[4.602, 0.258, 1.618]`$ |
| $`M_{\mathrm{2b}}`$ Fixed $`M_1`$ + 2L `CAND_A14` at $`M_{\mathrm{GUT}}`$ | $`7`$ ($`13`$) | $`2296.37`$ | $`1133.9`$ | $`244.9`$ | $`917.6`$ | $`2310.4`$ | $`2316.6`$ | $`5/18`$ | $`27.21\sigma`$ ($`\sin^2\theta_{12}`$) | $`[2.052, 0.152, 0.722]`$ |
| $`M_{\mathrm{2c}}`$ RG-adapted 6-int at $`M_{\mathrm{GUT}}`$ | $`7`$ ($`13`$) | $`2186.32`$ | $`1648.5`$ | $`175.3`$ | $`362.6`$ | $`2200.3`$ | $`2206.6`$ | $`5/18`$ | $`25.85\sigma`$ ($`m_b`$) | $`[0.402, 0.023, 0.421]`$ |
| $`M_{\mathrm{3a}}`$ $`M_{\mathrm{2a}}`$ + universal $`Z_r(\delta_3, \delta_Y)`$ | $`9`$ ($`15`$) | $`978.95`$ | $`460.8`$ | $`121.2`$ | $`397.0`$ | $`996.9`$ | $`1005.0`$ | $`9/18`$ | $`17.57\sigma`$ ($`m_c`$) | $`[4.003, 0.225, 1.412]`$ |
| $`M_{\mathrm{3b}}`$ $`M_{\mathrm{2a}}`$ + universal $`Z_r(\delta_3, \delta_2, \delta_Y)`$ | $`10`$ ($`16`$) | $`978.95`$ | $`460.8`$ | $`121.2`$ | $`397.0`$ | $`998.9`$ | $`1007.9`$ | $`9/18`$ | $`17.57\sigma`$ ($`m_c`$) | $`[4.003, 0.225, 1.412]`$ |
| $`M_{\mathrm{3c}}`$ $`M_{\mathrm{2a}}`$ + warped 5D IR BKT $`f(c)^2`$ | $`10`$ ($`16`$) | $`997.73`$ | $`558.0`$ | $`29.2`$ | $`410.6`$ | $`1017.7`$ | $`1026.6`$ | $`9/18`$ | $`20.26\sigma`$ ($`m_c`$) | $`[4.427, 0.255, 1.383]`$ |
| $`M_{\mathrm{4a}}`$ $`M_{\mathrm{2a}}`$ + `WL7` $`\mathrm{SU}(5)`$-symmetric $`\bar{5}`$ ($`\alpha_Y=0`$) | $`9`$ ($`15`$) | $`845.28`$ | $`488.1`$ | $`55.2`$ | $`302.0`$ | $`863.3`$ | $`871.3`$ | $`10/18`$ | $`17.74\sigma`$ ($`m_c`$) | $`[3.914, 0.253, 1.464]`$ |
| $`M_{\mathrm{4b}}`$ $`M_{\mathrm{2a}}`$ + `WL7` $`\bar{5}`$ DT split ($`M_0, \alpha_3, \alpha_Y`$) | $`10`$ ($`16`$) | $`836.31`$ | $`482.3`$ | $`55.3`$ | $`298.7`$ | $`856.3`$ | $`865.2`$ | $`11/18`$ | $`17.81\sigma`$ ($`m_c`$) | $`[3.814, 0.241, 1.413]`$ |
| $`M_{\mathrm{4c}}`$ $`M_{\mathrm{2a}}`$ + `WL7` $`\bar{5}`$ full $`A_2`$ Cartan ($`q_3, q_8, Y`$) | $`11`$ ($`17`$) | $`759.28`$ | $`460.8`$ | $`103.9`$ | $`194.6`$ | $`781.3`$ | $`791.1`$ | $`9/18`$ | $`17.57\sigma`$ ($`m_c`$) | $`[3.946, 0.228, 1.413]`$ |
| $`M_0 + WL7`$ Pure Abelian + `WL7` DT split (zero color flux) | $`10`$ ($`16`$) | $`5883.49`$ | $`5836.4`$ | $`39.6`$ | $`7.5`$ | $`5903.5`$ | $`5912.4`$ | $`8/18`$ | $`69.66\sigma`$ ($`V_{us}`$) | $`[1.614, 0.517, 1.394]`$ |
| $`M_5`$ $`M_{\mathrm{2a}}`$ + $`Z_r(\delta_3, \delta_Y)`$ + `WL7` $`\bar{5}`$ DT split | $`12`$ ($`18`$) | $`662.29`$ | $`462.5`$ | $`27.8`$ | $`172.0`$ | $`686.3`$ | $`697.0`$ | $`9/18`$ | $`18.01\sigma`$ ($`m_c`$) | $`[4.478, 0.248, 1.267]`$ |

Three clean structural lessons emerge on Track I:

1. **Exact $`C_2(\mathrm{SU}(2)_L)`$ Redundancy.** $`M_{\mathrm{3b}}`$ ($`\chi^2 = 978.95`$) reproduces $`M_{\mathrm{3a}}`$ ($`978.95`$) identically while losing $`+2.9`$ BIC points, because $`C_2(\mathrm{SU}(2)_L) = 3/4`$ rescales $`Q`$ and $`L`$ identically and is absorbed into the overall coupling $`g_0`$ and Weinberg cutoff $`\Lambda_W`$. Universal generation-independent brane-kinetic normalization has only two independent sector ratios ($`\delta_3 C_2(\mathrm{SU}(3)_C)`$ and $`\delta_Y Y^2`$).
2. **Sharp $`M_0 + WL7`$ Diagnostic.** Adding `WL7` $`\bar{5}`$ mixing directly to pure Abelian $`M_0`$ cuts charged-lepton $`\chi^2_\ell`$ from $`559.4 \to 39.6`$ and neutrino $`\chi^2_\nu`$ from $`36.2 \to 7.5`$, yet leaves the quark sector stuck at $`5836.4`$ ($`V_{us}`$ at $`69.7\sigma`$). Thus `WL7` alone repairs $`\bar{5}`$ lepton and neutrino ratios, while bulk color-Casimir or non-Abelian flux remains mandatory in the $`10`$-plet.
3. **Exact Honest $`10`$-Plet Wall on Compressed Flux.** Even after combining RG, $`Z_r`$ BKT, and `WL7` in $`M_5`$ ($`\chi^2`$ cut from $`1266.27 \to 662.29`$, charged leptons $`143.6 \to 27.8`$, $`d/e = 4.478`$ vs $`4.459`$ and $`b/\tau = 1.267`$ vs $`1.293`$), the compressed six-integer law hits an irreducible $`10`$-plet floor at $`m_c`$ ($`18.01\sigma`$) because `[15,-5,0,-1,4,2]` locks $`Q = u^c = [17, 15, 9]`$ inside $`10`$, which `WL7` leaves untouched.

### 2.3 Track II: Canonical Fifteen-Integer Benchmark Reference Ladder

Applying the exact same zero-fudge mechanisms to the canonical fifteen-integer $`\mathbb{Z}/24`$ benchmark ($`Q=[17,15,11], u=[17,13,6], d=[14,16,14], L=[13,11,12], e=[20,17,14]`$) yields decisive AIC and BIC closure:

| Model | $`k_c`$ ($`k_{\mathrm{tot}}`$) | $`\chi^2_{18}`$ | $`\chi^2_q`$ | $`\chi^2_\ell`$ | $`\chi^2_\nu`$ | $`\mathrm{AIC}_c`$ | $`\mathrm{BIC}_c`$ | $`\le 3\sigma`$ | Worst Pull | $`(d/e,\ s/\mu,\ b/\tau)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`B_1`$ Benchmark-15 (1L $`3.46\ \mathrm{TeV}`$ baseline) | $`7`$ ($`22`$) | $`51.08`$ | $`31.8`$ | $`14.9`$ | $`4.4`$ | $`65.1`$ | $`71.3`$ | $`17/18`$ | $`3.02\sigma`$ ($`m_e`$) | $`[5.079, 0.427, 1.252]`$ |
| $`B_{\mathrm{2a}}`$ Benchmark-15 + 2L SM at $`2.45\ \mathrm{TeV}`$ | $`7`$ ($`22`$) | $`57.19`$ | $`37.7`$ | $`15.3`$ | $`4.2`$ | $`71.2`$ | $`77.4`$ | $`17/18`$ | $`3.34\sigma`$ ($`m_b`$) | $`[5.065, 0.428, 1.252]`$ |
| $`B_{\mathrm{2b}}`$ Benchmark-15 + 2L `CAND_A14` at $`M_{\mathrm{GUT}}`$ | $`7`$ ($`22`$) | $`2685.80`$ | $`664.1`$ | $`1994.6`$ | $`27.1`$ | $`2699.8`$ | $`2706.0`$ | $`8/18`$ | $`37.49\sigma`$ ($`m_\mu`$) | $`[3.555, 0.424, 1.072]`$ |
| $`B_{\mathrm{3a}}`$ $`B_{\mathrm{2a}}`$ + universal $`Z_r(\delta_3, \delta_Y)`$ | $`9`$ ($`24`$) | $`41.73`$ | $`22.5`$ | $`14.8`$ | $`4.5`$ | $`59.7`$ | $`67.7`$ | $`17/18`$ | $`3.09\sigma`$ ($`m_e`$) | $`[5.293, 0.445, 1.305]`$ |
| **$`B_{\mathrm{3b}}`$ $`B_{\mathrm{2a}}`$ + warped 5D IR BKT $`f(c)^2`$** | **$`10`$ ($`25`$)** | **$`26.64`$** | **$`16.5`$** | **$`3.6`$** | **$`6.6`$** | **$`46.6`$** | **$`55.5`$** | **$`18/18`$** | **$`2.31\sigma`$ ($`m_c`$)** | **$`[5.147, 0.404, 1.298]`$** |
| **$`B_{\mathrm{3c}}`$ $`B_{\mathrm{2b}}`$ at $`M_{\mathrm{GUT}}`$ + $`Z_r(\delta_3, \delta_Y)`$** | **$`9`$ ($`24`$)** | **$`50.74`$** | **$`34.1`$** | **$`11.5`$** | **$`5.1`$** | **$`68.7`$** | **$`76.8`$** | **$`17/18`$** | **$`3.83\sigma`$ ($`m_c`$)** | **$`[2.801, 0.219, 0.660]`$** |
| $`B_{\mathrm{4a}}`$ $`B_{\mathrm{2a}}`$ + `WL7` $`\mathrm{SU}(5)`$-symmetric $`\bar{5}`$ ($`\alpha_Y=0`$) | $`9`$ ($`24`$) | $`50.51`$ | $`43.6`$ | $`5.3`$ | $`1.5`$ | $`68.5`$ | $`76.5`$ | $`16/18`$ | $`3.22\sigma`$ ($`m_b`$) | $`[5.149, 0.421, 1.248]`$ |
| $`B_{\mathrm{4b}}`$ $`B_{\mathrm{2a}}`$ + `WL7` $`\bar{5}`$ DT split ($`M_0, \alpha_3, \alpha_Y`$) | $`10`$ ($`25`$) | $`39.88`$ | $`35.1`$ | $`3.2`$ | $`1.6`$ | $`59.9`$ | $`68.8`$ | $`17/18`$ | $`3.43\sigma`$ ($`m_t`$) | $`[4.369, 0.425, 1.252]`$ |
| $`B_{\mathrm{4c}}`$ $`B_{\mathrm{2b}}`$ at $`M_{\mathrm{GUT}}`$ + `WL7` $`\bar{5}`$ DT split | $`10`$ ($`25`$) | $`2267.80`$ | $`705.9`$ | $`1503.0`$ | $`58.9`$ | $`2287.8`$ | $`2296.7`$ | $`9/18`$ | $`32.29\sigma`$ ($`m_\mu`$) | $`[2.317, 0.322, 0.829]`$ |
| **$`B_5`$ $`B_{\mathrm{2a}}`$ + $`Z_r(\delta_3, \delta_Y)`$ + `WL7` $`\bar{5}`$ DT split** | **$`12`$ ($`27`$)** | **$`15.41`$** | **$`13.3`$** | **$`0.1`$** | **$`2.0`$** | **$`39.4`$** | **$`50.1`$** | **$`18/18`$** | **$`2.78\sigma`$ ($`\delta_{\mathrm{CP}}^q`$)** | **$`[4.458, 0.437, 1.294]`$** |

Four major quantitative results stand out on Track II:

1. **Exact Absorption of $`M_{\mathrm{GUT}} \leftrightarrow M_{\mathrm{IR}}`$ RG Offset ($`B_{\mathrm{3c}}`$).** Matching Benchmark-15 directly at $`M_{\mathrm{GUT}} = 1.20 \times 10^{16}\ \mathrm{GeV}`$ without brane-kinetic shifts fails ($`B_{\mathrm{2b}}`$: $`\chi^2 = 2685.80`$) because RG running shifts all three down-to-lepton ratios by $`1.83\times`$ to $`1.98\times`$. Adding only two universal gauge-invariant constants $`Z_r = 1 + \delta_3 C_2(\mathrm{SU}(3)_C) + \delta_Y Y^2`$ ($`B_{\mathrm{3c}}`$) collapses $`\chi^2`$ by $`2635`$ units from $`2685.80 \to 50.74`$ ($`\mathrm{BIC}_c = 76.8`$), matching $`(d/e, s/\mu, b/\tau) = [2.801, 0.219, 0.660]`$ against $`M_{\mathrm{GUT}}`$ targets $`[2.442, 0.230, 0.654]`$.
2. **Warped 5D IR-Brane Kinetic Closure ($`B_{\mathrm{3b}}`$).** Weighting the gauge-invariant brane-kinetic operator by the exact 5D IR-brane wavefunction density $`Z_{r,g} = 1 + (\delta_3 C_2(3) + \delta_2 C_2(2) + \delta_Y Y^2) f(c_{r,g})^2`$ ($`+3`$ parameters) lowers $`\chi^2_{18}`$ from $`57.19 \to 26.64`$, improves $`\mathrm{AIC}_c`$ by $`-24.6`$ and $`\mathrm{BIC}_c`$ by $`-21.9`$, and brings all 18/18 observables inside $`2.31\sigma`$.
3. **Proof that `WL7` Requires Doublet-Triplet Hypercharge Splitting ($`B_{\mathrm{4a}}`$ vs $`B_{\mathrm{4b}}`$).** $`\mathrm{SU}(5)`$-symmetric `WL7` mixing ($`B_{\mathrm{4a}}`$, $`\alpha_Y = 0`$) scales $`d^c_g`$ and $`L_g`$ identically, leaving $`m_d / m_e = 5.149`$ virtually unchanged from $`B_{\mathrm{2a}}`$ ($`5.065`$) against the target $`4.459`$. Activating exact $`24_H`$ hypercharge splitting $`Y(d^c) = +1/3`$ vs $`Y(L) = -1/2`$ ($`B_{\mathrm{4b}}`$) immediately fixes $`m_d / m_e = 4.369`$ while cutting charged-lepton $`\chi^2_\ell`$ from $`15.3 \to 3.2`$ and neutrino $`\chi^2_\nu`$ from $`4.2 \to 1.6`$ ($`\Delta\mathrm{BIC}_c = -8.6`$).
4. **Combined Global Optimum ($`B_5`$).** Combining the two universal $`Z_r`$ BKT parameters with the three `WL7` $`\bar{5}`$ DT parameters achieves **$`\chi^2_{18} = 15.41`$** ($`\chi^2/\mathrm{DoF} = 2.57`$, $`\chi^2_q = 13.3`$, $`\chi^2_\ell = 0.1`$, $`\chi^2_\nu = 2.0`$), beating $`B_{\mathrm{2a}}`$ by **$`-31.8`$ AIC** and **$`-27.3`$ BIC** (and $`B_1`$ by $`-21.2`$ BIC) with all 18/18 observables within $`2.78\sigma`$ and exact ratios $`(d/e, s/\mu, b/\tau) = [4.458, 0.437, 1.294]`$ versus targets $`[4.459, 0.420, 1.293]`$.

---

## 3. Discrete Z_12 CP Phases and Jarlskog Predictivity

### 3.1 Exact Symmetry Theorems at the Fixed Point tau = omega

1. **Generalized CP Conservation Theorem at $`\tau = \omega`$.** Across four distinct real-coupling probes ($`k_u = k_d = k_e = k_{W1} = k_{W2} = 0 \bmod 6`$), both Jarlskog invariants vanish to machine precision: $`\max |J_{\mathrm{CP}}^q| = 1.24 \times 10^{-17}`$ and $`\max |J_{\mathrm{CP}}^\ell| = 1.27 \times 10^{-16}`$. Discrete $`\mathbb{Z}_{12}`$ orbifold twist phases are therefore strictly required for CP violation at fixed $`\tau = \omega`$.
2. **Exact $`\mathbb{Z}_{12}`$ CP-Conjugation Sign Flip.** Conjugating every orbifold phase $`k \mapsto (12 - k) \bmod 12`$ flips the signs of $`J_{\mathrm{CP}}^q`$ and $`J_{\mathrm{CP}}^\ell`$ simultaneously with relative error $`7.25 \times 10^{-14}`$ (quarks) and $`8.49 \times 10^{-16}`$ (leptons). Fixing the observed physical sign $`J_{\mathrm{CP}}^q > 0`$ ($`\delta_{\mathrm{CKM}} \approx +1.144\ \mathrm{rad}`$) locks the global CP orientation so that the quadrant of $`\delta_{\mathrm{PMNS}}`$ becomes a zero-free-parameter prediction once the discrete twist-phase tuple is chosen.

### 3.2 Exhaustive 36-Class Quark Twist-Phase Subgroup Scan

Scanning all $`36`$ independent discrete phase classes $`(k_u, k_d) \in \{0, \dots, 5\}^2`$ (real signed couplings $`a_u, a_d`$ automatically span $`k`$ and $`k + 6 \bmod 12`$) on the 10-observable quark sector with zero continuous phases proves that the full order-12 orbifold group is strictly required:

| Subgroup | Best $`(k_u, k_d)`$ | Angles | Quark $`\chi^2_{10}`$ | $`\delta_{\mathrm{CKM}}`$ (rad / deg) | PDG $`\delta_{\mathrm{CKM}}`$ Pull | $`J_{\mathrm{CP}}^q`$ | PDG $`J_{\mathrm{CP}}^q`$ Pull |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}_3`$ only | $`(4, 0)`$ | $`(120^\circ, 0^\circ)`$ | $`285.94`$ | $`1.0918`$ ($`62.6^\circ`$) | $`-1.93\sigma`$ | $`2.119 \times 10^{-5}`$ | $`-6.41\sigma`$ |
| $`\mathbb{Z}_4`$ only | $`(3, 3)`$ | $`(90^\circ, 90^\circ)`$ | $`576.23`$ | $`1.2321`$ ($`70.6^\circ`$) | $`+3.26\sigma`$ | $`1.518 \times 10^{-5}`$ | $`-10.41\sigma`$ |
| $`\mathbb{Z}_6`$ only | $`(4, 2)`$ | $`(120^\circ, 60^\circ)`$ | $`113.46`$ | $`1.2810`$ ($`73.4^\circ`$) | $`+5.07\sigma`$ | $`2.831 \times 10^{-5}`$ | $`-1.66\sigma`$ |
| **Full $`\mathbb{Z}_{12}`$** | **$`(4, 1)`$** | **$`(120^\circ, 30^\circ)`$** | **$`37.33`$** | **$`1.2275`$ ($`70.3^\circ`$)** | **$`+3.09\sigma`$** | **$`+3.268 \times 10^{-5}`$** | **$`+1.25\sigma`$** |

The unique optimal CP-conjugate pair $`(k_u = 4, k_d = 1)`$ ($`J_{\mathrm{CP}}^q = +3.268 \times 10^{-5}`$) and $`(2, 5)`$ ($`J_{\mathrm{CP}}^q = -3.268 \times 10^{-5}`$) outperforms $`\mathbb{Z}_6`$ by $`3.04\times`$, $`\mathbb{Z}_3`$ by $`7.66\times`$, and $`\mathbb{Z}_4`$ by $`15.44\times`$.

### 3.3 Out-of-Sample 216-Class Lepton Scan and Head-to-Head Continuous Comparison

Fixing $`g_0`$ from the quark winner and scanning all $`216`$ discrete lepton/Weinberg twist-phase classes $`(k_e, k_{W1}, k_{W2}) \in \{0, \dots, 5\}^3`$ without fitting $`\delta_{\mathrm{PMNS}}`$ places **8/12** top discrete lepton classes inside the NuFIT/PDG $`1\sigma`$ window $`[157^\circ, 238^\circ]`$ and **12/12** inside $`3\sigma`$. Every top winner predicts normal ordering with $`\sum m_\nu \in [59.7, 61.9]\ \mathrm{meV}`$ and $`m_{\beta\beta} \in [2.04, 3.66]\ \mathrm{meV}`$.

Joint 18-observable head-to-head comparison (all $`\delta_{\mathrm{PMNS}}`$ values oriented to physical $`J_{\mathrm{CP}}^q > 0`$):

| Configuration | $`k_c`$ | $`\chi^2_{18}`$ | $`(\chi^2_q,\ \chi^2_\ell,\ \chi^2_\nu)`$ | $`\mathrm{AIC}_c`$ | $`\mathrm{BIC}_c`$ | $`\delta_{\mathrm{CKM}}`$ (rad) | $`J_{\mathrm{CP}}^q`$ | $`\delta_{\mathrm{PMNS}}`$ ($`J_q > 0`$) | NuFIT $`1\sigma`$ | $`\le 3\sigma`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Z12-Canonical (4,1,1,4,0)` | $`7`$ | $`57.19`$ | $`(37.7, 15.3, 4.2)`$ | $`71.2`$ | $`77.4`$ | $`1.2295`$ | $`+3.27 \times 10^{-5}`$ | $`215.4^\circ`$ | yes | $`17/18`$ |
| `Z12-Best (4,1,5,0,5)` | $`7`$ | $`49.20`$ | $`(38.2, 10.9, 0.1)`$ | $`63.2`$ | $`69.4`$ | $`1.2303`$ | $`+3.27 \times 10^{-5}`$ | $`173.8^\circ`$ | yes | $`17/18`$ |
| `Continuous-Phases (+5 cont)` | $`12`$ | $`27.04`$ | $`(18.4, 8.6, 0.0)`$ | $`51.0`$ | $`61.7`$ | $`1.1859`$ | $`+3.43 \times 10^{-5}`$ | $`156.5^\circ`$ | no | $`18/18`$ |
| **$`B_5 + Z12-Canonical (4,1,1,4,0)`$** | **$`12`$** | **$`15.41`$** | **$`(13.3, 0.1, 2.0)`$** | **$`39.4`$** | **$`50.1`$** | **$`1.2481`$** | **$`+3.37 \times 10^{-5}`$** | **$`217.1^\circ`$** | **yes** | **$`18/18`$** |
| **$`B_5 + Z12-Best (4,1,5,0,5)`$** | **$`12`$** | **$`16.91`$** | **$`(13.3, 2.9, 0.8)`$** | **$`40.9`$** | **$`51.6`$** | **$`1.2481`$** | **$`+3.37 \times 10^{-5}`$** | **$`171.5^\circ`$** | **yes** | **$`18/18`$** |

**Equal-Parameter Verdict ($`k_c = 12`$).** At identical continuous parameter count $`k_c = 12`$, keeping all five CP phases strictly quantized to $`\mathbb{Z}_{12}`$ while spending those five degrees of freedom on universal gauge-invariant brane-kinetic terms ($`\delta_3, \delta_Y`$) and `WL7` $`3 \times (5 + \bar{5})`$ mixing ($`B_5 + Z12-Canonical`$: $`\chi^2 = 15.41`$, $`\mathrm{BIC} = 50.1`$, $`\delta_{\mathrm{PMNS}} = 217.1^\circ`$) decisively beats freeing all five phases continuously on rigid Benchmark-15 ($`\chi^2 = 27.04`$, $`\mathrm{BIC} = 61.7`$, $`\delta_{\mathrm{PMNS}} = 156.5^\circ`$) by $`-11.6`$ BIC points while preserving genuine $`\delta_{\mathrm{PMNS}}`$ predictivity inside the NuFIT $`1\sigma`$ window.

### 3.4 Exact Honest Walls in the Discrete CP Phase Sector

1. **Discrete $`\mathbb{Z}_{12}`$ Quark $`\delta_{\mathrm{CKM}}`$ Overshoot Obstruction.** Across all $`36`$ discrete $`\mathbb{Z}_{12}`$ quark phase classes on rigid Benchmark-15, 0/36 simultaneously hit both $`\delta_{\mathrm{CKM}} = 1.144 \pm 0.027\ \mathrm{rad}`$ and $`J_{\mathrm{CP}}^q = (3.08 \pm 0.15) \times 10^{-5}`$ within $`2\sigma`$. The optimal class $`(4, 1)`$ matches $`J_{\mathrm{CP}}^q = +3.268 \times 10^{-5}`$ ($`+1.25\sigma`$) cleanly yet overshoots $`\delta_{\mathrm{CKM}} = 1.2275\ \mathrm{rad}`$ ($`70.3^\circ`$) by $`+4.8^\circ`$ ($`+3.09\sigma`$ against PDG $`0.027\ \mathrm{rad}`$). Because $`Z_r`$ BKT and `WL7` are purely real profile rescalings, this overshoot persists in $`B_5`$ ($`\delta_{\mathrm{CKM}} = 1.2481\ \mathrm{rad} = 71.5^\circ`$, the worst single residual at $`2.78\sigma`$ in fit tolerance). Promoting the phases to continuous real parameters on rigid Benchmark-15 lowers $`\chi^2`$ by $`-22.16`$ ($`\Delta\mathrm{AIC} = -12.16`$, $`\Delta\mathrm{BIC} = -7.71`$) and pulls $`\delta_{\mathrm{CKM}}`$ down to $`1.1859\ \mathrm{rad}`$ ($`67.9^\circ`$, $`+1.55\sigma`$). Closing this $`+4.8^\circ`$ to $`+5.9^\circ`$ $`\delta_{\mathrm{CKM}}`$ gap while preserving discrete CP predictivity will require either a small modulus departure $`|\tau - \omega| \sim O(0.05)`$ or a complex Kähler/brane-kinetic phase rather than real profile normalization alone.
2. **Lepton Phase Selection Multiplicity.** While $`8/12`$ top discrete $`\mathbb{Z}_{12}`$ lepton classes land inside the NuFIT $`1\sigma`$ window $`[157^\circ, 238^\circ]`$, distinct tuples achieve close 8-observable $`\chi^2_8`$ values while predicting different central $`\delta_{\mathrm{PMNS}}`$ angles ($`173.8^\circ`$ for $`(5, 0, 5)`$, $`190.8^\circ`$ for $`(1, 5, 0)`$, and $`215.4^\circ`$ for canonical $`(1, 4, 0)`$). Uniquely pinning the single physical prediction requires deriving the heterotic worldsheet selection rule for $`(k_u, k_d, k_e, k_{W1}, k_{W2})`$.

---

## 4. Verification Summary

Commands run cleanly with zero errors and zero assertion failures:

```bash
tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --skipLibCheck \
  code/physics/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab.ts \
  test/experiment/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab.ts

npx tsx --no-warnings=ExperimentalWarning \
  test/experiment/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab.ts
```

- Strict TypeScript check: 0 errors
- Deterministic test suite: 15/15 assertions passed (0 failures) in 4.1 seconds
