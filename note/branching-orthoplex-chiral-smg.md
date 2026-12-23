# Branching Hyperbolic Radial Chiral Complex Frustrated Spin(7) Symmetric Mass Generation and Kramers Pfaffian Positivity

This study constructs a strictly deterministic computational laboratory addressing three coupled open questions left by the flat-slab radial link and bare $`\beta_{\mathrm{rotor}} = 0`$ Yukawa study in [note/unquenched-spin7-radial-5d-chiral-and-mixed-q3.md](./unquenched-spin7-radial-5d-chiral-and-mixed-q3.md):

1. **Branching $`\{3, 3, 3, 4, 3\}`$ hyperbolic radial complex versus flat cylindrical $`4D \times L_5`$ slab:** On the finite rooted $`b`$-ary branching 2-complex $`T_b(L_5) \times S^1_2`$ of radial depth $`L_5 = 6`$ (1 UV root node at $`y = 0`$ branching outward by factor $`b \in \{1, 2, 3, 4\}`$ per radial step to $`b^y`$ nodes at shell $`y`$ and $`b^{L_5}`$ IR leaf nodes at $`y = L_5`$, $`\beta_{\mathrm{UV}} = 8.88`$, golden-ratio bare warp factor $`w_y = \varphi^{-(2y+1)}`$), we evaluate exact radial plaquette expectations $`u_y = \langle \mathrm{Re} \mathrm{Tr} P_y / 2\rangle`$ under the input cumulative effective-coupling scaling ansatz $`\beta_{\mathrm{eff}}(y, b) = (\beta_{\mathrm{UV}} / \varphi)(b / \varphi^2)^y`$ via two independent methods: exact Peter-Weyl / Gauss-Legendre tree transfer-matrix recursion $`Z_y(\theta) = [(T_y Z_{y+1})(\theta)]^b`$ ($`N_q = 96`$ versus 144 convergence checked) and independent Creutz-Kennedy-Pendleton $`\mathrm{SU}(2)`$ heat-bath Monte Carlo on the explicit finite tree complexes (7 to 5,461 nodes), compared transparently against single-plaquette Bessel baselines $`1 - I_2(\beta_{\mathrm{eff}}(y)) / I_1(\beta_{\mathrm{eff}}(y))`$, the flat-cylinder control ($`b = 1`$), and the non-cumulative constant-multiplicity control ($`M_{\mathrm{const}}(y) = b`$) on the identical tree. Separately, we measure domain-wall chiral boundary overlap $`chirV_{\mathrm{MC}}`$ on 1D root-to-leaf chains $`S^1_2 \times [0, L_5]`$ extracted from the sampled tree links and compare qualitatively against the single coherent-flux mean-angle proxy $`chirV_{\mathrm{TM}}`$.
2. **Frustrated $`\beta_{\mathrm{rotor}} < 0`$ plus direct $`\mathrm{Spin}(7)`$ four-fermion mirror-wall SMG phase map:** Deriving the 14-quartet self-dual Cayley 4-form $`W_{\mathrm{Spin}}(7)`$ directly from the octonionic $`Cl(0, 7)`$ generators $`\Gamma_1\text{–}\Gamma_7`$, we sweep $`(y_{\mathrm{Yukawa}}, \beta_{\mathrm{rotor}} \in [-2.0, +0.5], g_{\mathrm{4f}} \in [0.0, 3.0])`$ on the isolated mirror boundary cluster using exact 256-state (128 even plus 128 odd) complex Hermitian Householder-QL diagonalization with deterministic Gauss-Legendre $`S^3`$ integration ($`N_q = 24`$ versus 36 convergence checked), cross-checked against independent unreduced $`S^3 \times S^3`$ Metropolis Monte Carlo on the identical 2-site cluster and extended onto the non-bipartite geometrically frustrated 8-site $`[2, 2, 2, 2]`$ $`D_4`$ mirror boundary torus (24 edges, 32 triangles, coordination $`z = 6`$, pair-factorized `1 / 6` per-bond fermion weight so $`24 / 6 = 4`$ two-site clusters = 8 sites of fermion free energy, 4-block error bars, and explicit $`\beta_{\mathrm{rotor}} = 0.0`$ controls). Independently, we resolve the true finite-$`L_5 = 6`$ ordered Shamir domain-wall physical-wall residual $`\sigma_{\mathrm{min}}(K)`$ via direct LU inverse singular-value iteration without squaring $`K^{\dagger} K`$ and cross-check against the exact closed-form see-saw formula.
3. **General $`2n \times 2n`$ quaternionic and Kramers-paired skew-symmetric Pfaffian positivity:** Across $`2n \in \{2, 4, 6, 8, 12, 16, 24\}`$, we implement exact Parlett-Reid skew-symmetric tridiagonalization $`P A P^T = L T L^T`$ (zero silent clamps, explicit reconstruction residual $`\lVert P A P^T - L T L^T \rVert_\infty / \lVert A \rVert_\infty`$, fail-closed singularity detection) and cross-check $`\det(M) = \mathrm{Pf}(J M)^2 \ge 0`$ against two independent determinant algorithms (complex partial-pivoting LU and complex Householder QR) across real quaternionic skew, complex Kramers-paired, arbitrary real quaternionic, and general complex skew-symmetric matrices, paired against real and complex $`U(1)`$-like Kramers-breaking negative controls.

All numerical solvers, branching-complex heat-bath samplers, exact 256-state $`\mathrm{Spin}(7)`$ diagonalization engines, and Parlett-Reid / LU / QR linear algebra routines live in [code/physics/branching-orthoplex-chiral-smg-lab.ts](../code/physics/branching-orthoplex-chiral-smg-lab.ts) and run fail-closed via [test/verify/branching-orthoplex-chiral-smg-lab.ts](../test/verify/branching-orthoplex-chiral-smg-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/branching-orthoplex-chiral-smg-lab.ts
```

The complete verification suite finishes in $`6.516 s`$ (inside the $`12.0 s`$ runtime budget) with 1,731 passed assertions, 0 failures, 0 non-finite values, 0 strict TypeScript errors (`--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters`), and bit-identical output across independent fresh processes.

---

## Executive Verdict

| Experiment | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **1. Branching $`\{3, 3, 3, 4, 3\}`$ Hyperbolic Radial Complex vs Flat Slab** | Under the input cumulative effective-coupling ansatz $`\beta_{\mathrm{eff}}(y, b) = (\beta_{\mathrm{UV}} / \varphi)(b / \varphi^2)^y`$, the geometric threshold sits at $`b_c = \varphi^2 = 2.618033988750`$. Exact Peter-Weyl transfer matrix ($`N_q = 96`$ vs 144 diff $`\le 2.33 \times 10^{-15}`$, adjoint normalization $`\le 1.93 \times 10^{-15}`$) matches independent finite-tree $`\mathrm{SU}(2)`$ heat-bath MC ($`localGaugeInv \le 4.00 \times 10^{-15}`$) within $`\max \Vert Ex - \mathrm{MC}\Vert \le 0.01224`$ ($`\max Z \le 3.02`$) across all $`b \in \{1, 2, 3, 4\}`$. Deep IR disorder $`1 - u_5`$ tracks and modestly tightens the single-plaquette Bessel baseline $`1 - I_2(\beta_{\mathrm{eff}}(5)) / I_1(\beta_{\mathrm{eff}}(5))`$ ($`0.988845 \to 0.669948 \to 0.134810 \to 0.032644`$), dropping from 0.988845 (Ex) / 0.976604 (MC) at $`b = 1`$ down to **0.124045 / 0.123885** at $`b = 3`$ and **0.031612 / 0.031737** at $`b = 4`$. Extracted 1D chain chiral violation $`chirV_{\mathrm{MC}}`$ drops $`7.4\times`$ ($`1.1810 \pm 0.0400 \to 0.7302 \to 0.2018 \to 0.1599 \pm 0.0154`$), mirror leakage drops five orders of magnitude ($`1.68 \times 10^{-1} \to 7.69 \times 10^{-7}`$), and the mean-angle proxy $`chirV_{\mathrm{TM}}`$ drops $`4.7\times`$ ($`0.3731 \to 0.0797`$). Non-cumulative $`M_{\mathrm{const}}(y) = b`$ on the exact same $`b = 4`$ tree stays Haar-disordered ($`1 - u_5 = 0.955384`$) | **SUPER-CRITICAL CUMULATIVE COUPLING ($`b > \varphi^2`$) SUPPRESSES IR HAAR DISORDER AND 1D CHAIN CHIRAL VIOLATION ON FINITE $`L_5 = 6`$ TREES.** Comparison against single-plaquette Bessel baselines and the non-cumulative $`M_{\mathrm{const}} = b`$ control isolates the exponentially growing $`\beta_{\mathrm{eff}}(y, b)`$ ansatz (not bare tree topology alone) as the driver of IR ordering. Deriving $`\beta_{\mathrm{eff}}(y, b)`$ from an isometric $`\{3, 3, 3, 4, 3\}`$ lattice action and constructing infinite-volume `3+1D` continuum chiral gauge theory remain open boundaries |
| **2. Frustrated $`\beta_{\mathrm{rotor}} < 0`$ + Direct $`\mathrm{Spin}(7)`$ 4-Fermion Mirror SMG Phase Map** | The 14-quartet Cayley 4-form $`W_{\mathrm{Spin}}(7)`$ verifies the exact single-site spectrum $`\{-2.00 (7\times), 0.00 (8\times), +14.00 (1\times)\}`$ to $`1.78 \times 10^{-15}`$, free BdG cross-check to $`2.80 \times 10^{-14}`$, exact $`\mathrm{Spin}(7)`$ $`S^3 \times S^3`$ spectral covariance to $`6.75 \times 10^{-14}`$, and $`N_q = 24`$ vs 36 convergence to $`5.33 \times 10^{-15}`$, with crossover $`g_c = 1.00`$. Direct LU inverse iteration on the ordered $`L_5 = 6`$ Shamir slab ($`M_5 = 0.75, g_{\mathrm{mirror}} = 2`$) resolves the true nonzero finite-$`L_5`$ see-saw residual $`\sigma_{\mathrm{min}}(K) = 1.7462 \times 10^{-9}`$ matching the closed-form formula to $`9.31 \times 10^{-10}`$ (vs $`5.7220 \times 10^{-5}`$ at $`g_{\mathrm{mirror}} = 0`$). Unreduced $`S^3 \times S^3`$ MC matches exact 256-state quadrature across all five regimes ($`Z_\chi \le 1.51`$). At $`g_{\mathrm{4f}} \ge 1.0`$, $`dE_{\mathrm{FM}}`$ drops $`22\times`$ to $`487\times`$ ($`3.3137 \to 0.1476 \to 0.0068`$), driving both 2-site clusters and the `1 / 6`-normalized 8-site $`D_4`$ torus out of Smit-Swift FM ($`\chi_\phi = 1.3871`$ on 2 sites, $`1.7382 \pm 0.0243`$ on $`D_4`$) into $`PARAMAGNETIC_{\mathrm{SMG}}`$ even at $`\beta_{\mathrm{rotor}} = 0.0`$ ($`\chi_\phi = 1.0017`$ on 2 sites, $`0.9966 \pm 0.0114`$ on $`D_4`$ at $`g_{\mathrm{4f}} = 3.0`$), while frustrated $`\beta_{\mathrm{rotor}} < 0`$ suppresses $`\chi_\phi`$ further ($`0.5908 \pm 0.0112`$ at $`\beta_{\mathrm{rotor}} = -0.5, g_{\mathrm{4f}} = 1.0`$ on $`D_4`$) with bounded $`\chi_{\mathrm{stag}}`$ and large 2-site gap proxies ($`m_{\mathrm{mir}}(proxy) = 11.8627`$, $`\Delta_{\mathrm{SMG}}(proxy) = 15.9977`$) | **ZERO-GOLDSTONE PARAMAGNETIC SMG WINDOW MAPPED ON ISOLATED 2-SITE $`\mathrm{Spin}(7)`$ CLUSTERS AND `1 / 6`-NORMALIZED FRUSTRATED $`D_4`$ TORUS.** Direct $`\mathrm{Spin}(7)`$ 4-fermion pairing ($`g_{\mathrm{4f}} \ge g_c = 1.00`$) alone kills Smit-Swift FM alignment down to free-rotor $`\chi_\phi \approx 1`$, and negative $`\beta_{\mathrm{rotor}} < 0`$ on non-bipartite $`D_4`$ suppresses $`\chi_\phi`$ further without Neel divergence. Finite-$`L_5`$ physical-wall coupling leaves a tiny nonzero see-saw residual ($`1.75 \times 10^{-9}`$ at $`L_5 = 6`$), and full $`2^{32}`$-state 8-site and thermodynamic-limit ($`V_4 \to \infty`$) many-body confirmation remain open |
| **3. General $`2n \times 2n`$ Quaternionic / Kramers Pfaffian Positivity** | Across every $`2n \in \{2, 4, 6, 8, 12, 16, 24\}`$, exact Parlett-Reid $`P A P^T = L T L^T`$ reconstruction holds to $`\le 1.15 \times 10^{-15}`$, and $`\mathrm{Pf}(J M)^2 = \det(M) \ge 0`$ matches independent complex LU and Householder QR determinants to **$`\le 5.68 \times 10^{-14}`$** (real quaternionic skew, complex Kramers-paired $`\Vert \sin arg \mathrm{Pf}\Vert \le 1.9 \times 10^{-15}`$, arbitrary real quaternionic $`\det(M) = \Vert \det(A + i B)\Vert ^2`$, and arbitrary complex skew stress matrices). Paired negative controls break Kramers symmetry and produce strictly negative real determinants ($`arg \det = \pm\pi`$, $`2n \in \{4, 8, 16\}`$) and genuine complex phases ($`arg \det \in \{2.79461, 1.85191, -2.36849\}`$ while preserving $`\mathrm{Pf}^2 = \det`$ to $`\le 2.04 \times 10^{-15}`$). Singular $`6 \times 6`$ skew matrices fail closed cleanly ($`isSingular = true, logMag = -Infinity`$) | **EXACT ALGEBRAIC $`2n \times 2n`$ KRAMERS PFAFFIAN POSITIVITY VERIFIED TO $`5.68 \times 10^{-14}`$ WITH SHARP SIGN-PROBLEM CONTROLS.** Exact $`O(n^3)`$ Parlett-Reid, LU, and QR factorizations verify $`\det(M) = \mathrm{Pf}(J M)^2 \ge 0`$ whenever Kramers symmetry holds and isolate exact real-negative and complex-phase sign problems whenever Kramers symmetry is broken (mirroring the $`U(1)`$ hypercharge phase) |

---

## Parameter and Regulator Disclosure

Printed verbatim from live verification stdout:

- **Fitted empirical parameters:** $`k_{\mathrm{continuous}} = 0`$, $`k_{\mathrm{discrete}} = 0`$ (zero empirical curve fitting, all parameters are explicit model and scan controls)
- **Deterministic PRNG specification:** 64-bit SplitMix64 with pinned hexadecimal seeds (`0x5011a001`, `0x13a10001..4`, `0x22c0a001`, `0x22b00001..5`, `0x22d40001..a`, `0x33f00001`), zero ambient random generator calls, zero wall-clock seeds
- **Continuous model controls:**
  - $`\beta_{\mathrm{UV}} = 8.88`$ (Shallow Funnel anchor), $`\beta_{\mathrm{UV},\mathrm{hol}} = 8.88`$, $`\beta_{\mathrm{IR},\mathrm{hol}} = 2`$
  - $`M_5 = 0.75`$, $`g_{\mathrm{mirror}} = 2`$
  - $`t_{\mathrm{hop}} = 1`$, $`\beta_T = 2`$
  - Experiment 2 scan grid: $`y_{\mathrm{Yukawa}} \in \{0.5, 1.0, 1.5\}`$, $`\beta_{\mathrm{rotor}} \in \{-2.0, -1.0, -0.5, -0.25, 0.0, +0.5\}`$, $`g_{\mathrm{4f}} \in \{0.0, 0.1, 0.25, 0.5, 1.0, 2.0, 3.0\}`$
  - Experiment 3 Kramers-breaking complex chemical potential $`\mu = 0.65`$
- **Discrete model controls:**
  - Experiment 1 radial depth $`L_5 = 6`$, lateral cycle $`L_x = 2`$, branching $`b \in \{1, 2, 3, 4\}`$
  - Experiment 2 2-site 16-Majorana $`\mathrm{Spin}(7)`$ cluster (256 states = 128 even + 128 odd) and 8-site $`[2, 2, 2, 2]`$ $`D_4`$ torus (24 edges, 32 triangles, $`z = 6`$, pair-factorized `1 / 6` per-bond fermion free-energy weight)
  - Experiment 3 matrix dimensions $`2n \in \{2, 4, 6, 8, 12, 16, 24\}`$
- **Regulators and tolerances:**
  - Experiment 1 $`\mathrm{SU}(2)`$ character truncation $`2j \le 36`$ ($`N_q = 96`$) versus $`2j \le 48`$ ($`N_q = 144`$) Gauss-Legendre convergence check
  - Experiment 1 MC: 4 independent hot/cold deterministic seed blocks per $`b`$, sweep convergence short versus long
  - Experiment 2 $`S^3`$ $`\theta`$-quadrature $`N_q = 24`$ versus $`N_q = 36`$ Gauss-Legendre convergence check, and $`D_4`$ MC: 4 independent hot/cold seed blocks (160 thermalization plus 640 measurement sweeps per block)
  - Experiment 3 singularity cutoff $`10^{-14} \times \lVert A \rVert_\infty`$ (fail-closed `isSingular` flag, zero silent clamping)

---

## 1. Branching $`\{3, 3, 3, 4, 3\}`$ Hyperbolic Radial Complex Versus Flat Cylindrical Slab

### 1A. Model Definition, Tree Orientation, and Exact Calibration

We work on the finite rooted $`b`$-ary radial tree 2-complex $`T_b(L_5) \times S^1_2`$ of depth $`L_5 = 6`$: a single UV root node at $`y = 0`$ branches outward by factor $`b`$ at each radial step $`y = 0\text{–}5`$, producing $`b^y`$ nodes at shell $`y`$, $`b^{L_5}`$ IR leaf nodes at $`y = L_5`$, $`\sum_{y=0}^{L_5} b^y`$ total nodes (7 to 5,461), and $`\sum_{y=1}^{L_5} b^y`$ radial tree edges (6 to 5,460). Each node carries a 2-link lateral cycle $`S^1_2`$ with closed holonomy $`W_v = V_{v,0} V_{v,1} \in \mathrm{SU}(2)`$, and each tree edge carries 2 radial links forming two radial plaquettes $`P_{e,0}, P_{e,1}`$ with bare golden-ratio warp factor $`w_y = \varphi^{-(2y+1)}`$ ($`\varphi = 1.618033988750`$).

To test when cumulative exponential branching overcomes bare golden-ratio warping, we evaluate the input effective-coupling scaling ansatz:

$$\beta_{\mathrm{eff}}(y, b) = \beta_{\mathrm{UV}} \, \varphi^{-(2y + 1)} \, b^y = \frac{\beta_{\mathrm{UV}}}{\varphi} \left(\frac{b}{\varphi^2}\right)^y$$

This input law has an exact geometric critical threshold at $`b_c = \varphi^2 = (3 + \sqrt{5}) / 2 = 2.618033988750`$. Importantly, $`\beta_{\mathrm{eff}}(y, b)`$ is tested here as an explicit input effective-coupling scaling ansatz rather than derived from an isometric $`\{3, 3, 3, 4, 3\}`$ lattice gauge action (where local per-cell plaquette couplings remain $`O(\beta_{\mathrm{UV}})`$ rather than growing exponentially with depth $`y`$). Integrating the $`L_x = 2`$ radial links along each tree edge projects onto exact $`\mathrm{SU}(2)`$ class-function transfer kernels $`T_y(W_v, W_c) = \sum_j c_j(\beta_{\mathrm{eff}}(y))^2 \chi_j(W_v) \chi_j(W_c)`$, giving the exact non-linear tree recursion $`Z_y(\theta) = [(T_y Z_{y+1})(\theta)]^b`$ with UV root coupling $`\beta_{\mathrm{UV},\mathrm{hol}} = 8.88`$ and IR leaf coupling $`\beta_{\mathrm{IR},\mathrm{hol}} = 2.0`$.

Two chiral overlap diagnostics are reported and explicitly distinguished:
- **$`chirV_{\mathrm{MC}}`$:** Evaluated by extracting 1D root-to-leaf chains $`S^1_2 \times [0, L_5]`$ from the sampled tree link configurations and solving the exact $`112 \times 112`$ locally $`\mathrm{SU}(2)_L`$ gauge-invariant Shamir domain-wall operator on those fluctuating chains.
- **$`chirV_{\mathrm{TM}}`$ (mean-angle proxy):** Evaluated on a single deterministic coherent-flux chain constructed from the exact transfer-matrix shell averages $`(u_y, w_y)`$. It is a qualitative mean-angle proxy, NOT an independent dual-method estimator of the fluctuating ensemble average $`chirV_{\mathrm{MC}}`$, which explains why $`chirV_{\mathrm{MC}}`$ exceeds $`chirV_{\mathrm{TM}}`$ by $`1.7\times`$ to $`3.2\times`$ as non-Abelian link fluctuations around the mean angle add extra chiral mixing. The true dual-method cross-check in Experiment 1 is the exact Peter-Weyl tree transfer matrix versus independent finite-tree heat-bath MC for $`u_y`$, which agrees to $`\le 0.01224`$ across all shells and all $`b`$.

Calibration gates pass to machine precision:
- $`\mathrm{SU}(2)`$ Peter-Weyl orthogonality error: $`3.50 \times 10^{-15}`$ ($`N_q = 96`$, $`2j \le 36`$) and $`3.87 \times 10^{-15}`$ ($`N_q = 144`$, $`2j \le 48`$)
- Miller modified Bessel analytic cross-check $`2 I_{2j+1}(8.88) / 8.88`$: $`6.02 \times 10^{-16}`$
- Single-plaquette Creutz-Kennedy-Pendleton heat-bath check ($`\beta = 2.4`$, 12,000 draws): exact $`I_2 / I_1 = 0.49351`$ versus sampled 0.48539 ($`Z = 2.35`$)

### 1B. Branching Factor Summary ($`b \in \{1, 2, 3, 4\}`$, $`\beta_{\mathrm{UV}} = 8.88`$, $`L_5 = 6`$)

| $`b`$ | $`b / \varphi^2`$ | Nodes | Edges | Gauge Inv. | Adj. Norm | Quad 96 v 144 | $`\max \Vert Ex - \mathrm{MC}\Vert`$ | $`\max Z`$ | $`(1 - u_5)_{\mathrm{Bess}}`$ | $`(1 - u_5)_{\mathrm{Ex}}`$ | $`(1 - u_5)_{\mathrm{MC}}`$ | $`chirV_{\mathrm{TM}}`$ (proxy) | $`chirV_{\mathrm{MC}} \pm \mathrm{SE}`$ | $`y_{0,\mathrm{MC}}`$ | $`leak_{\mathrm{MC}}`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | 0.3820 | 7 | 6 | $`4.80 \times 10^{-16}`$ | $`7.77 \times 10^{-16}`$ | $`1.05 \times 10^{-15}`$ | 0.01224 | 2.31 | 0.988845 | **0.988845** | **0.976604** | 0.3731 | **$`1.1810 \pm 0.0400`$** | 0.2682 | $`1.68 \times 10^{-1}`$ |
| **2** | 0.7639 | 127 | 126 | $`3.05 \times 10^{-15}`$ | $`1.33 \times 10^{-15}`$ | $`9.99 \times 10^{-16}`$ | 0.00678 | 1.76 | 0.669948 | **0.663977** | **0.667661** | 0.2873 | **$`0.7302 \pm 0.0746`$** | 0.5892 | $`1.13 \times 10^{-1}`$ |
| **3** | 1.1459 | 1,093 | 1,092 | $`6.28 \times 10^{-16}`$ | $`1.93 \times 10^{-15}`$ | $`2.33 \times 10^{-15}`$ | 0.01030 | 1.85 | 0.134810 | **0.124045** | **0.123885** | 0.1201 | **$`0.2018 \pm 0.0280`$** | 0.8994 | $`1.51 \times 10^{-6}`$ |
| **4** | 1.5279 | 5,461 | 5,460 | $`4.00 \times 10^{-15}`$ | $`7.77 \times 10^{-16}`$ | $`9.99 \times 10^{-16}`$ | 0.00333 | 3.02 | 0.032644 | **0.031612** | **0.031737** | 0.0797 | **$`0.1599 \pm 0.0154`$** | 0.9036 | $`7.69 \times 10^{-7}`$ |

Comparing $`(1 - u_5)_{\mathrm{Bess}} = 1 - I_2(\beta_{\mathrm{eff}}(5)) / I_1(\beta_{\mathrm{eff}}(5))`$ directly against $`(1 - u_5)_{\mathrm{Ex}}`$ and $`(1 - u_5)_{\mathrm{MC}}`$ makes the driving mechanism transparent: the exponential growth of the input scaling law $`\beta_{\mathrm{eff}}(y, b)`$ when $`b > \varphi^2`$ carries $`1 - I_2 / I_1`$ from 0.988845 down to 0.134810 ($`b = 3`$) and 0.032644 ($`b = 4`$), while tree holonomy correlations tighten exact $`1 - u_5`$ modestly further (0.124045 and 0.031612).

### 1C. Shell-by-Shell Dual-Method Table ($`y = 0\text{–}5`$)

#### $`b = 1`$ Flat Cylinder Negative Control ($`short = 0.96799`$, $`long = 0.97660`$)

| $`y`$ | $`w_y`$ | $`\beta_{\mathrm{eff}}(y)`$ | $`1 - I_2 / I_1`$ | $`u_y`$ (Exact) | $`1 - u_y`$ (Ex) | $`u_y`$ (MC $`\pm \mathrm{SE}`$) | $`\Vert Ex - \mathrm{MC}\Vert`$ | $`Z`$ | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | $`6.18 \times 10^{-1}`$ | 5.4881 | 0.257731 | 0.742269 | 0.257731 | $`0.742900 \pm 0.00411`$ | 0.00063 | 0.15 | $`6.7 \times 10^{-16}`$ |
| 1 | $`2.36 \times 10^{-1}`$ | 2.0963 | 0.551484 | 0.448516 | 0.551484 | $`0.440806 \pm 0.00652`$ | 0.00771 | 1.18 | $`1.1 \times 10^{-15}`$ |
| 2 | $`9.02 \times 10^{-2}`$ | 0.8007 | 0.804965 | 0.195035 | 0.804965 | $`0.199282 \pm 0.00825`$ | 0.00425 | 0.51 | $`4.7 \times 10^{-16}`$ |
| 3 | $`3.44 \times 10^{-2}`$ | 0.3058 | 0.923835 | 0.076165 | 0.923835 | $`0.072975 \pm 0.00722`$ | 0.00319 | 0.44 | $`2.1 \times 10^{-16}`$ |
| 4 | $`1.32 \times 10^{-2}`$ | 0.1168 | 0.970811 | 0.029189 | 0.970811 | $`0.041291 \pm 0.01294`$ | 0.01210 | 0.94 | $`3.1 \times 10^{-17}`$ |
| 5 | $`5.02 \times 10^{-3}`$ | 0.0446 | 0.988845 | 0.011155 | 0.988845 | $`0.023396 \pm 0.00531`$ | 0.01224 | 2.31 | $`1.2 \times 10^{-17}`$ |

#### $`b = 2`$ Sub-Critical Branching ($`short = 0.66914`$, $`long = 0.66766`$)

| $`y`$ | $`w_y`$ | $`\beta_{\mathrm{eff}}(y)`$ | $`1 - I_2 / I_1`$ | $`u_y`$ (Exact) | $`1 - u_y`$ (Ex) | $`u_y`$ (MC $`\pm \mathrm{SE}`$) | $`\Vert Ex - \mathrm{MC}\Vert`$ | $`Z`$ | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | $`6.18 \times 10^{-1}`$ | 5.4881 | 0.257731 | 0.743326 | 0.256674 | $`0.744600 \pm 0.00379`$ | 0.00127 | 0.34 | $`1.0 \times 10^{-15}`$ |
| 1 | $`2.36 \times 10^{-1}`$ | 4.1926 | 0.328321 | 0.672608 | 0.327392 | $`0.665832 \pm 0.00385`$ | 0.00678 | 1.76 | $`2.2 \times 10^{-16}`$ |
| 2 | $`9.02 \times 10^{-2}`$ | 3.2028 | 0.410751 | 0.590052 | 0.409948 | $`0.589193 \pm 0.00292`$ | 0.00086 | 0.29 | $`6.7 \times 10^{-16}`$ |
| 3 | $`3.44 \times 10^{-2}`$ | 2.4467 | 0.500023 | 0.500688 | 0.499312 | $`0.500485 \pm 0.00377`$ | 0.00020 | 0.05 | $`4.4 \times 10^{-16}`$ |
| 4 | $`1.32 \times 10^{-2}`$ | 1.8692 | 0.588681 | 0.412273 | 0.587727 | $`0.412903 \pm 0.00150`$ | 0.00063 | 0.42 | $`1.1 \times 10^{-16}`$ |
| 5 | $`5.02 \times 10^{-3}`$ | 1.4279 | 0.669948 | 0.336023 | 0.663977 | $`0.332339 \pm 0.00258`$ | 0.00368 | 1.43 | $`1.1 \times 10^{-16}`$ |

#### $`b = 3`$ Super-Critical Coxeter Branching ($`short = 0.12416`$, $`long = 0.12389`$)

| $`y`$ | $`w_y`$ | $`\beta_{\mathrm{eff}}(y)`$ | $`1 - I_2 / I_1`$ | $`u_y`$ (Exact) | $`1 - u_y`$ (Ex) | $`u_y`$ (MC $`\pm \mathrm{SE}`$) | $`\Vert Ex - \mathrm{MC}\Vert`$ | $`Z`$ | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | $`6.18 \times 10^{-1}`$ | 5.4881 | 0.257731 | 0.807775 | 0.192225 | $`0.818079 \pm 0.00757`$ | 0.01030 | 1.36 | $`1.2 \times 10^{-15}`$ |
| 1 | $`2.36 \times 10^{-1}`$ | 6.2889 | 0.227066 | 0.820220 | 0.179780 | $`0.820843 \pm 0.00257`$ | 0.00062 | 0.24 | $`1.3 \times 10^{-15}`$ |
| 2 | $`9.02 \times 10^{-2}`$ | 7.2064 | 0.199676 | 0.840235 | 0.159765 | $`0.838758 \pm 0.00080`$ | 0.00148 | 1.85 | $`1.7 \times 10^{-15}`$ |
| 3 | $`3.44 \times 10^{-2}`$ | 8.2578 | 0.175344 | 0.856390 | 0.143610 | $`0.856376 \pm 0.00060`$ | 0.00001 | 0.02 | $`2.1 \times 10^{-15}`$ |
| 4 | $`1.32 \times 10^{-2}`$ | 9.4626 | 0.153812 | 0.867385 | 0.132615 | $`0.867092 \pm 0.00053`$ | 0.00029 | 0.56 | $`1.7 \times 10^{-15}`$ |
| 5 | $`5.02 \times 10^{-3}`$ | 10.8431 | 0.134810 | 0.875955 | 0.124045 | $`0.876115 \pm 0.00020`$ | 0.00016 | 0.80 | $`2.3 \times 10^{-15}`$ |

#### $`b = 4`$ Strong Hyperbolic Branching ($`short = 0.03179`$, $`long = 0.03174`$)

| $`y`$ | $`w_y`$ | $`\beta_{\mathrm{eff}}(y)`$ | $`1 - I_2 / I_1`$ | $`u_y`$ (Exact) | $`1 - u_y`$ (Ex) | $`u_y`$ (MC $`\pm \mathrm{SE}`$) | $`\Vert Ex - \mathrm{MC}\Vert`$ | $`Z`$ | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | $`6.18 \times 10^{-1}`$ | 5.4881 | 0.257731 | 0.826998 | 0.173002 | $`0.826248 \pm 0.00290`$ | 0.00075 | 0.26 | $`6.7 \times 10^{-16}`$ |
| 1 | $`2.36 \times 10^{-1}`$ | 8.3851 | 0.172790 | 0.878669 | 0.121331 | $`0.875913 \pm 0.00204`$ | 0.00276 | 1.35 | $`2.2 \times 10^{-16}`$ |
| 2 | $`9.02 \times 10^{-2}`$ | 12.8113 | 0.114599 | 0.919095 | 0.080905 | $`0.915765 \pm 0.00269`$ | 0.00333 | 1.24 | $`1.1 \times 10^{-16}`$ |
| 3 | $`3.44 \times 10^{-2}`$ | 19.5740 | 0.075600 | 0.942902 | 0.057098 | $`0.940066 \pm 0.00173`$ | 0.00284 | 1.64 | $`3.3 \times 10^{-16}`$ |
| 4 | $`1.32 \times 10^{-2}`$ | 29.9064 | 0.049723 | 0.956301 | 0.043699 | $`0.955718 \pm 0.00035`$ | 0.00058 | 1.68 | $`1.1 \times 10^{-16}`$ |
| 5 | $`5.02 \times 10^{-3}`$ | 45.6929 | 0.032644 | 0.968388 | 0.031612 | $`0.968263 \pm 0.00004`$ | 0.00012 | 3.02 | $`1.0 \times 10^{-15}`$ |

### 1D. Paired Negative Control: Non-Cumulative Constant Multiplicity ($`M_{\mathrm{const}}(y) = b`$)

Keeping the exact same $`b`$-ary branching tree topology while replacing cumulative $`b^y`$ coupling growth with a fixed constant factor $`M_{\mathrm{const}}(y) = b`$ fails to counter $`\varphi^{-(2y+1)}`$ warping at $`y = 5`$:

| $`b`$ | $`\beta_{\mathrm{eff}}(y = 5)`$ | $`1 - I_2 / I_1 (y = 5)`$ | $`1 - u_5`$ (Exact) | $`chirV_{\mathrm{TM}}`$ (proxy) |
| :---: | :---: | :---: | :---: | :---: |
| 1 | 0.04462 | 0.988845 | 0.988845 | 0.3731 |
| 2 | 0.08924 | 0.977696 | 0.977694 | 0.2389 |
| 3 | 0.13387 | 0.966558 | 0.966544 | 0.1805 |
| 4 | 0.17849 | 0.955437 | 0.955384 | 0.1466 |

Even on the 5,461-node $`b = 4`$ tree, fixed non-cumulative coupling leaves $`1 - u_5 = 0.955384`$ (nearly full Haar disorder).

---

## 2. Frustrated $`\beta_{\mathrm{rotor}} < 0`$ Plus Direct $`\mathrm{Spin}(7)`$ Four-Fermion Mirror-Wall SMG Phase Map

### 2A. Exact $`\mathrm{Spin}(7)`$ Cayley 4-Form Algebra, Finite-$`L_5`$ Shamir See-Saw Residual, and Calibration

On the isolated mirror boundary wall, we construct the 14-quartet self-dual $`\mathrm{Spin}(7)`$ Cayley 4-form $`\Omega_{abcd}`$ directly from the $`Cl(0, 7)`$ octonionic matrices $`\Gamma_1\text{–}\Gamma_7`$ and assemble the exact 256-state (128 even plus 128 odd parity) 2-site 16-Majorana cluster Hamiltonian:

$$H_{\mathrm{cluster}}(\phi_0, \phi_1) = t_{\mathrm{hop}} \sum_{a=1}^{8} i \gamma_{0, a} \gamma_{1, a} + y_{\mathrm{Yuk}} \left[ \frac{i}{2} \gamma_0^T \Gamma(\phi_0) \gamma_0 - \frac{i}{2} \gamma_1^T \Gamma(\phi_1) \gamma_1 \right] - g_{4f} \left[ W_{\mathrm{Spin}(7)}(0) + W_{\mathrm{Spin}(7)}(1) \right]$$

Every algebraic and numerical calibration gate passes to machine precision:
- Exact Cayley 4-form quartet count: 14
- Exact single-site $`W_{\mathrm{Spin}}(7)`$ spectrum on 16 Fock states: $`\{-2.00 (7\times), 0.00 (8\times), +14.00 (1\times)\}`$ (with unique singlet $`|0111\rangle - |1000\rangle`$ and $`7_v`$ both in the odd-popcount sector $`popcount4 i \% 2 = 1`$, and $`8_s`$ in the even-popcount sector), maximum error $`1.78 \times 10^{-15}`$
- Exact free BdG analytical cross-check at $`g_{\mathrm{4f}} = 0`$: $`2.80 \times 10^{-14}`$
- Exact $`\mathrm{Spin}(7)`$ / $`\mathrm{SO}(4)`$ $`S^3 \times S^3`$ spectral covariance across arbitrary pairs with identical $`\phi_0 \cdot \phi_1`$: $`6.75 \times 10^{-14}`$
- Maximum Hermiticity error: $`0.00 \times 10^0`$
- $`S^3`$ $`\theta`$-quadrature convergence ($`N_q = 24`$ versus $`N_q = 36`$): $`5.33 \times 10^{-15}`$
- Four-fermion crossover at $`y_{\mathrm{Yukawa}} = 1.0, \beta_{\mathrm{rotor}} = 0.0`$: $`crossover g_c = 1.00`$
- Ordered $`L_5 = 6`$ Shamir domain-wall physical-wall residual ($`M_5 = 0.75`$, $`q = 1 - M_5 = 0.25`$): direct partial-pivoting LU inverse singular-value iteration on the $`112 \times 112`$ paired matrix $`K`$ (without squaring $`K^{\dagger} K`$) resolves the true strictly positive finite-$`L_5`$ residual $`\sigma_{\mathrm{min}}(K) = 1.7462 \times 10^{-9}`$ at $`g_{\mathrm{mirror}} = 2.0`$, matching the closed-form see-saw formula $`(1 - q^2) q^{(2 L_5 + 2)} / (g_{\mathrm{mirror}} (1 - q^{(2 L_5 + 2)})) = 1.7462 \times 10^{-9}`$ to relative difference $`9.31 \times 10^{-10}`$ (compared to uncoupled $`g_{\mathrm{mirror}} = 0`$, where $`\sigma_{\mathrm{min}}(D_5) = 5.7220 \times 10^{-5}`$). Experiments 2B and 2D below simulate the isolated mirror boundary wall only and therefore omit any artificial $`m_{\mathrm{phys}} = 0`$ column.

### 2B. Exact 2-Site $`\mathrm{Spin}(7)`$ Isolated Mirror Cluster Phase Map ($`y_{\mathrm{Yukawa}} = 1.0`$)

$`PARAMAGNETIC_{\mathrm{SMG}}`$ requires genuine four-fermion interaction dominance ($`g_{\mathrm{4f}} \ge 0.5`$, suppressed FM splitting $`dE_{\mathrm{FM}} < 0.5`$ or $`< 20\%`$ of free $`dE_{\mathrm{FM}}(0) = 3.3137`$, $`\Delta_{\mathrm{SMG}}`$ exceeding the free Yukawa gap at the same $`\beta_{\mathrm{rotor}}`$, and bounded $`\chi_\phi < 1.15`$, $`\chi_{\mathrm{stag}} \le 1.45`$), eliminating both weak-$`g_{\mathrm{4f}}`$ false positives ($`g_{\mathrm{4f}} = 0.10`$) and unfrustrated strong-$`g_{\mathrm{4f}}`$ false negatives ($`\beta_{\mathrm{rotor}} = 0.0, g_{\mathrm{4f}} \in \{1.0, 2.0, 3.0\}`$).

| $`y_{\mathrm{Yuk}}`$ | $`\beta_{\mathrm{rotor}}`$ | $`g_{\mathrm{4f}}`$ | $`\langle\Vert \phi\Vert \rangle`$ | $`\chi_\phi`$ | $`\chi_{\mathrm{stag}}`$ | $`\langle\phi_0 \cdot \phi_1\rangle`$ | `m_mirror` | $`\Delta_{\mathrm{SMG}}`$ | $`dE_{\mathrm{FM}}`$ | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1.00 | $`+0.50`$ | 0.00 | 0.8466 | 1.4637 | 0.5363 | $`+0.4637`$ | 1.9935 | 3.9870 | 3.3137 | $`ORDERED_{\mathrm{HIGGS}}`$ |
| **1.00** | **0.00** | **0.00** | **0.8213** | **1.3871** | 0.6129 | **$`+0.3871`$** | 1.9142 | 3.8283 | **3.3137** | **$`SMIT_{\mathrm{SWIFT},\mathrm{FM}}`$ (Neg. Control)** |
| 1.00 | $`-0.50`$ | 0.00 | 0.7909 | 1.2979 | 0.7021 | $`+0.2979`$ | 1.8225 | 3.6450 | 3.3137 | $`SMIT_{\mathrm{SWIFT},\mathrm{FM}}`$ |
| 1.00 | $`-2.00`$ | 0.00 | 0.6718 | 0.9735 | 1.0265 | $`-0.0265`$ | 1.4901 | 2.9801 | 3.3137 | $`CROSSOVER_{\mathrm{WEAK},\mathrm{GAP}}`$ |
| 1.00 | $`-2.00`$ | 0.10 | 0.6821 | 0.9974 | 1.0026 | $`-0.0026`$ | 1.9276 | 3.5758 | 2.5867 | $`CROSSOVER_{\mathrm{WEAK},\mathrm{GAP}}`$ |
| 1.00 | 0.00 | 0.10 | 0.8245 | 1.3957 | 0.6043 | $`+0.3957`$ | 2.3163 | 4.3494 | 2.5867 | $`SMIT_{\mathrm{SWIFT},\mathrm{FM}}`$ |
| 1.00 | $`-2.00`$ | 0.25 | 0.6400 | 0.8943 | 1.1057 | $`-0.1057`$ | 2.9023 | 4.7957 | 1.6203 | $`CROSSOVER_{\mathrm{WEAK},\mathrm{GAP}}`$ |
| 1.00 | 0.00 | 0.25 | 0.8024 | 1.3321 | 0.6679 | $`+0.3321`$ | 3.2452 | 5.4544 | 1.6203 | $`CROSSOVER_{\mathrm{WEAK},\mathrm{GAP}}`$ |
| 1.00 | $`-1.00`$ | 0.50 | 0.6472 | 0.9181 | 1.0819 | $`-0.0819`$ | 5.5215 | 8.1974 | 0.6698 | $`CROSSOVER_{\mathrm{WEAK},\mathrm{GAP}}`$ |
| 1.00 | 0.00 | 0.50 | 0.7407 | 1.1623 | 0.8377 | $`+0.1623`$ | 5.6516 | 8.3888 | 0.6698 | $`CROSSOVER_{\mathrm{WEAK},\mathrm{GAP}}`$ |
| **1.00** | **0.00** | **1.00** | **0.6933** | **1.0368** | 0.9632 | $`+0.0368`$ | **11.9084** | **16.0226** | **0.1476** | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-0.25`$ | 1.00 | 0.6691 | 0.9744 | 1.0256 | $`-0.0256`$ | 11.8835 | 16.0090 | 0.1476 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| **1.00** | **$`-0.50`$** | **1.00** | **0.6446** | **0.9124** | 1.0876 | $`-0.0876`$ | **11.8593** | **15.9956** | **0.1476** | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-1.00`$ | 1.00 | 0.5958 | 0.7931 | 1.2069 | $`-0.2069`$ | 11.8144 | 15.9699 | 0.1476 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-2.00`$ | 1.00 | 0.5078 | 0.5916 | 1.4084 | $`-0.4084`$ | 11.7430 | 15.9266 | 0.1476 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| **1.00** | **0.00** | **2.00** | 0.6812 | **1.0055** | 0.9945 | $`+0.0055`$ | 25.5368 | 31.9849 | 0.0222 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-0.50`$ | 2.00 | 0.6322 | 0.8817 | 1.1183 | $`-0.1183`$ | 25.4944 | 31.9805 | 0.0222 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-1.00`$ | 2.00 | 0.5839 | 0.7647 | 1.2353 | $`-0.2353`$ | 25.4562 | 31.9763 | 0.0222 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| **1.00** | **0.00** | **3.00** | 0.6797 | **1.0017** | 0.9983 | $`+0.0017`$ | 39.4228 | 47.9867 | **0.0068** | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-0.50`$ | 3.00 | 0.6307 | 0.8779 | 1.1221 | $`-0.1221`$ | 39.3827 | 47.9853 | 0.0068 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| 1.00 | $`-2.00`$ | 3.00 | 0.4968 | 0.5680 | 1.4320 | $`-0.4320`$ | 39.2902 | 47.9818 | 0.0068 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |

Secondary Yukawa slices confirm the same scaling across $`y_{\mathrm{Yukawa}} \in \{0.5, 1.5\}`$: at $`y_{\mathrm{Yukawa}} = 0.5, \beta_{\mathrm{rotor}} = -0.5, g_{\mathrm{4f}} = 0.5`$ ($`\chi_\phi = 0.9498`$, $`m_{\mathrm{mirror}} = 5.5178`$, $`\Delta_{\mathrm{SMG}} = 7.1256`$, $`dE_{\mathrm{FM}} = 0.2986`$, $`PARAMAGNETIC_{\mathrm{SMG}}`$) and at $`y_{\mathrm{Yukawa}} = 1.5, \beta_{\mathrm{rotor}} = -0.5, g_{\mathrm{4f}} = 1.5`$ ($`\chi_\phi = 0.9001`$, $`m_{\mathrm{mirror}} = 18.3220`$, $`\Delta_{\mathrm{SMG}} = 24.7309`$, $`dE_{\mathrm{FM}} = 0.0977`$, $`PARAMAGNETIC_{\mathrm{SMG}}`$), whereas $`y_{\mathrm{Yukawa}} = 1.5, \beta_{\mathrm{rotor}} = 0.0, g_{\mathrm{4f}} = 0.0`$ sits deeper in $`SMIT_{\mathrm{SWIFT},\mathrm{FM}}`$ ($`\chi_\phi = 1.4197`$, $`dE_{\mathrm{FM}} = 2.4222`$).

### 2C. Dual-Method Cross-Check: Exact 256-State Quadrature Versus Unreduced $`S^3 \times S^3`$ Metropolis MC

| Regime ($`y_{\mathrm{Yukawa}} = 1.0`$) | $`\langle\Vert \phi\Vert \rangle`$ (Ex / MC) | $`\chi_\phi`$ (Exact) | $`\chi_\phi`$ (MC $`\pm \mathrm{SE}`$) | $`Z_\chi`$ | `m_mirror` (Ex / MC) | $`\Delta_{\mathrm{SMG}}`$ (Ex / MC) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Negative control: Smit-Swift FM ($`\beta_{\mathrm{rotor}} = 0.0, g_{\mathrm{4f}} = 0.0`$) | 0.8213 / 0.8221 | 1.3871 | $`1.3891 \pm 0.0068`$ | 0.29 | 1.914 / 1.916 | 3.828 / 3.832 |
| Ordered Higgs control ($`\beta_{\mathrm{rotor}} = +0.5, g_{\mathrm{4f}} = 0.0`$) | 0.8466 / 0.8465 | 1.4637 | $`1.4633 \pm 0.0022`$ | 0.18 | 1.994 / 1.993 | 3.987 / 3.986 |
| Frustrated Yukawa crossover ($`\beta_{\mathrm{rotor}} = -0.5, g_{\mathrm{4f}} = 0.25`$) | 0.7679 / 0.7689 | 1.2335 | $`1.2369 \pm 0.0023`$ | 1.51 | 3.165 / 3.168 | 5.304 / 5.309 |
| Zero-Goldstone Paramagnetic SMG ($`\beta_{\mathrm{rotor}} = -0.5, g_{\mathrm{4f}} = 1.0`$) | 0.6446 / 0.6470 | 0.9124 | $`0.9183 \pm 0.0043`$ | 1.39 | 11.859 / 11.861 | 15.996 / 15.997 |
| Deep Frustrated SMG ($`\beta_{\mathrm{rotor}} = -1.0, g_{\mathrm{4f}} = 2.0`$) | 0.5839 / 0.5845 | 0.7647 | $`0.7658 \pm 0.0042`$ | 0.25 | 25.456 / 25.457 | 31.976 / 31.976 |

### 2D. Non-Bipartite Geometrically Frustrated 8-Site $`[2, 2, 2, 2]`$ $`D_4`$ Mirror Rotor Lattice (`1 / 6` Per-Bond Weight, 4-Block SE)

On the 8-site $`[2, 2, 2, 2]`$ $`D_4`$ torus (24 undirected edges, 32 equilateral triangles, coordination $`z = 6`$), each site belongs to 6 bonds. Weighting each bond's exact 2-site cluster log-trace by `1 / 6` sums across all 24 edges to $`24 / 6 = 4`$ full 2-site clusters (8 sites of fermion free energy), matching the per-site scale 1:1 with Experiment 2B. Every entry below averages 4 independent hot/cold deterministic seed blocks (160 thermalization plus 640 measurement sweeps per block). The gap columns $`m_{\mathrm{mir}}(2-site proxy)`$ and $`\Delta_{\mathrm{SMG}}(2-site proxy)`$ report **bond-averaged 2-site cluster gap proxies** under this pair-factorized effective action, NOT full $`2^{32}`$-state 8-site spectral gaps.

| $`D_4`$ Mirror Lattice Regime ($`y_{\mathrm{Yukawa}} = 1.0`$) | $`\langle\Vert \phi\Vert \rangle \pm \mathrm{SE}`$ | $`\chi_\phi \pm \mathrm{SE}`$ | $`\chi_{\mathrm{stag}} \pm \mathrm{SE}`$ | $`\langle\phi_x \cdot \phi_y\rangle \pm \mathrm{SE}`$ | $`m_{\mathrm{mir}}(2-site proxy)`$ | $`\Delta_{\mathrm{SMG}}(2-site proxy)`$ | Acc | Phase |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| $`D_4`$ Ordered Higgs control ($`\beta = +0.50, g_{\mathrm{4f}} = 0.0`$) | $`0.6906 \pm 0.0061`$ | $`3.9233 \pm 0.0598`$ | $`0.4990 \pm 0.0094`$ | $`+0.4280 \pm 0.0091`$ | $`1.9567 \pm 0.0095`$ | $`3.9134 \pm 0.0190`$ | 0.53 | $`ORDERED_{\mathrm{HIGGS}}`$ |
| $`D_4`$ Smit-Swift FM control ($`\beta = 0.00, g_{\mathrm{4f}} = 0.0`$) | $`0.4454 \pm 0.0034`$ | **$`1.7382 \pm 0.0243`$** | $`0.8331 \pm 0.0152`$ | $`+0.1132 \pm 0.0034`$ | $`1.6329 \pm 0.0035`$ | $`3.2658 \pm 0.0070`$ | 0.80 | **$`SMIT_{\mathrm{SWIFT},\mathrm{FM}}`$** |
| $`D_4`$ Bare frustrated Yukawa ($`\beta = -0.50, g_{\mathrm{4f}} = 0.0`$) | $`0.2961 \pm 0.0014`$ | $`0.7860 \pm 0.0065`$ | $`1.1029 \pm 0.0149`$ | $`-0.0363 \pm 0.0011`$ | $`1.4777 \pm 0.0012`$ | $`2.9555 \pm 0.0023`$ | 0.91 | `CROSSOVER` |
| $`D_4`$ Unfrustrated 4-fermion control ($`\beta = 0.00, g_{\mathrm{4f}} = 1.0`$) | $`0.3394 \pm 0.0027`$ | **$`1.0351 \pm 0.0158`$** | $`0.9780 \pm 0.0146`$ | $`+0.0072 \pm 0.0019`$ | $`11.8965 \pm 0.0007`$ | $`16.0161 \pm 0.0004`$ | 0.99 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| $`D_4`$ Unfrustrated 4-fermion control ($`\beta = 0.00, g_{\mathrm{4f}} = 2.0`$) | $`0.3397 \pm 0.0024`$ | **$`1.0346 \pm 0.0147`$** | $`0.9910 \pm 0.0024`$ | $`+0.0060 \pm 0.0019`$ | $`25.5371 \pm 0.0007`$ | $`31.9850 \pm 0.0001`$ | 1.00 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| $`D_4`$ Unfrustrated 4-fermion control ($`\beta = 0.00, g_{\mathrm{4f}} = 3.0`$) | $`0.3330 \pm 0.0020`$ | **$`0.9966 \pm 0.0114`$** | $`0.9968 \pm 0.0138`$ | $`-0.0005 \pm 0.0017`$ | $`39.4221 \pm 0.0007`$ | $`47.9867 \pm 0.0000`$ | 1.00 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| $`D_4`$ Frustrated crossover ($`\beta = -0.25, g_{\mathrm{4f}} = 0.5`$) | $`0.3053 \pm 0.0027`$ | $`0.8348 \pm 0.0138`$ | $`1.0591 \pm 0.0170`$ | $`-0.0294 \pm 0.0022`$ | $`5.5492 \pm 0.0013`$ | $`8.2385 \pm 0.0018`$ | 0.93 | `CROSSOVER` |
| $`D_4`$ Zero-Goldstone SMG ($`\beta = -0.50, g_{\mathrm{4f}} = 1.0`$) | $`0.2558 \pm 0.0023`$ | **$`0.5908 \pm 0.0112`$** | $`1.2107 \pm 0.0169`$ | $`-0.0782 \pm 0.0012`$ | **$`11.8627 \pm 0.0005`$** | **$`15.9977 \pm 0.0003`$** | 0.80 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| $`D_4`$ Strong frustrated SMG ($`\beta = -1.00, g_{\mathrm{4f}} = 2.0`$) | $`0.2013 \pm 0.0020`$ | **$`0.3663 \pm 0.0070`$** | $`1.4740 \pm 0.0321`$ | $`-0.1352 \pm 0.0022`$ | **$`25.4887 \pm 0.0008`$** | **$`31.9799 \pm 0.0001`$** | 0.62 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |
| $`D_4`$ Deep frustrated SMG ($`\beta = -2.00, g_{\mathrm{4f}} = 3.0`$) | $`0.1541 \pm 0.0005`$ | **$`0.2141 \pm 0.0011`$** | $`1.6746 \pm 0.0581`$ | $`-0.1956 \pm 0.0016`$ | **$`39.3597 \pm 0.0006`$** | **$`47.9845 \pm 0.0000`$** | 0.41 | **$`PARAMAGNETIC_{\mathrm{SMG}}`$** |

The three unfrustrated $`\beta_{\mathrm{rotor}} = 0.0`$ controls cleanly separate the two physical effects: turning on $`g_{\mathrm{4f}} = 1.0 \to 3.0`$ alone drives $`\chi_\phi`$ from the Smit-Swift FM value $`1.7382 \pm 0.0243`$ straight down to the free-rotor paramagnetic baseline $`0.9966 \pm 0.0114`$, and adding frustrated $`\beta_{\mathrm{rotor}} < 0`$ on the 32-triangle $`D_4`$ torus suppresses $`\chi_\phi`$ further ($`0.5908 \to 0.3663 \to 0.2141`$) while keeping $`\chi_{\mathrm{stag}}`$ bounded ($`1.21 \to 1.47 \to 1.67`$).

---

## 3. General $`2n \times 2n`$ Quaternionic and Kramers-Paired Skew-Symmetric Pfaffian Positivity

### 3A. Positive Dual-Method Verification Across $`2n \in \{2, 4, 6, 8, 12, 16, 24\}`$

For any complex $`2n \times 2n`$ Kramers-paired Dirac operator $`M = [[A, -B^*], [B, A^*]]`$ with $`A = A^{\dagger}`$ and $`B = -B^T`$ (including real quaternionic skew $`M = [[A, -B], [B, A]]`$ with $`A = A^T, B = -B^T`$), the product `J M` ($`J = [[0, -I_n], [I_n, 0]]`$) is skew-symmetric and obeys $`J (J M) J^T = (J M)*`$. Because $`\det(J) = +1`$, this forces $`\mathrm{Pf}(J M)* = \mathrm{Pf}(J (J M) J^T) = \mathrm{Pf}(J M) \in \mathbb{R}`$, yielding the exact identity $`\det(M) = \det(J M) = \mathrm{Pf}(J M)^2 \ge 0`$.

Across all 28 positive test matrices (7 dimensions × 4 families), the maximum relative error across Parlett-Reid $`\mathrm{Pf}^2`$, complex partial-pivoting LU `det`, and complex Householder QR `det` is **$`5.68 \times 10^{-14}`$** (strictly below $`10^{-11}`$):

#### Real Quaternionic Skew-Paired $`M = [[A, -B], [B, A]]`$ ($`A = A^T`$, $`B = -B^T`$)

| `2n` | $`\log \Vert \mathrm{Pf}(J M)\Vert`$ | $`\log \Vert det_{\mathrm{LU}}\Vert`$ | $`\Vert 2 \ln \mathrm{Pf} - \ln LU\Vert`$ | $`phErr(\mathrm{Pf}^2, LU)`$ | $`\Vert \ln LU - \ln QR\Vert`$ | $`\lVert P A P^T - L T L^T \rVert`$ | $`\det \ge 0`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 2 | 0.88070 | 1.76140 | $`0.00 \times 10^0`$ | $`2.45 \times 10^{-16}`$ | $`0.00 \times 10^0`$ | $`0.00 \times 10^0`$ | YES |
| 4 | $`-0.42383`$ | $`-0.84767`$ | $`2.22 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`4.44 \times 10^{-16}`$ | $`9.74 \times 10^{-17}`$ | YES |
| 6 | 0.14750 | 0.29499 | $`2.22 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`8.33 \times 10^{-16}`$ | $`7.18 \times 10^{-17}`$ | YES |
| 8 | $`-1.38461`$ | $`-2.76923`$ | $`1.60 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`3.21 \times 10^{-16}`$ | $`1.54 \times 10^{-16}`$ | YES |
| 12 | 1.77952 | 3.55905 | $`1.25 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`1.25 \times 10^{-16}`$ | $`2.64 \times 10^{-16}`$ | YES |
| 16 | $`-1.41899`$ | $`-2.83799`$ | $`1.25 \times 10^{-15}`$ | $`1.45 \times 10^{-14}`$ | $`0.00 \times 10^0`$ | $`2.77 \times 10^{-16}`$ | YES |
| 24 | 2.34218 | 4.68437 | $`3.79 \times 10^{-16}`$ | $`5.68 \times 10^{-14}`$ | $`7.58 \times 10^{-16}`$ | $`4.38 \times 10^{-16}`$ | YES |

#### Complex Kramers-Paired $`M = [[A, -B^*], [B, A^*]]`$ ($`A = A^{\dagger}`$, $`B = -B^T`$)

| `2n` | $`\log \Vert \mathrm{Pf}(J M)\Vert`$ | `\|sin arg(Pf)\|` | $`\log \Vert det_{\mathrm{LU}}\Vert`$ | $`\Vert 2 \ln \mathrm{Pf} - \ln LU\Vert`$ | $`phErr(\mathrm{Pf}^2, LU)`$ | $`\Vert \ln LU - \ln QR\Vert`$ | $`\lVert P A P^T - L T L^T \rVert`$ | $`\det \ge 0`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 2 | 0.00975 | $`1.2 \times 10^{-16}`$ | 0.01950 | $`3.82 \times 10^{-17}`$ | $`2.45 \times 10^{-16}`$ | $`3.82 \times 10^{-17}`$ | $`0.00 \times 10^0`$ | YES |
| 4 | $`-0.42219`$ | $`1.4 \times 10^{-17}`$ | $`-0.84437`$ | $`0.00 \times 10^0`$ | $`2.78 \times 10^{-17}`$ | $`5.55 \times 10^{-16}`$ | $`1.23 \times 10^{-16}`$ | YES |
| 6 | $`-0.66246`$ | $`5.7 \times 10^{-16}`$ | $`-1.32492`$ | $`0.00 \times 10^0`$ | $`1.13 \times 10^{-15}`$ | $`3.35 \times 10^{-16}`$ | $`8.16 \times 10^{-17}`$ | YES |
| 8 | 1.49849 | $`1.2 \times 10^{-16}`$ | 2.99698 | $`1.48 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`1.48 \times 10^{-16}`$ | $`1.83 \times 10^{-16}`$ | YES |
| 12 | $`-1.09211`$ | $`0.0 \times 10^0`$ | $`-2.18423`$ | $`1.42 \times 10^{-15}`$ | $`0.00 \times 10^0`$ | $`2.03 \times 10^{-15}`$ | $`3.35 \times 10^{-16}`$ | YES |
| 16 | 4.36620 | $`1.5 \times 10^{-15}`$ | 8.73240 | $`0.00 \times 10^0`$ | $`6.46 \times 10^{-15}`$ | $`0.00 \times 10^0`$ | $`5.46 \times 10^{-16}`$ | YES |
| 24 | 6.28596 | $`1.9 \times 10^{-15}`$ | 12.57193 | $`1.41 \times 10^{-16}`$ | $`1.80 \times 10^{-14}`$ | $`1.41 \times 10^{-16}`$ | $`9.88 \times 10^{-16}`$ | YES |

Both additional stress suites pass to machine precision across all $`2n \in \{2, 4, 6, 8, 12, 16, 24\}`$:
- Arbitrary real quaternionic $`M = [[A, -B], [B, A]]`$ (non-symmetric `A, B`): $`\det(M) = |\det(A + i B)|^2 > 0`$ matches LU and QR to $`\le 1.11 \times 10^{-15}`$
- General complex skew-symmetric $`A = -A^T`$: $`\mathrm{Pf}(A)^2 = \det(A)`$ matches LU and QR to $`\le 1.75 \times 10^{-14}`$ with $`\lVert P A P^T - L T L^T \rVert_\infty / \lVert A \rVert_\infty \le 1.15 \times 10^{-15}`$

### 3B. Paired Negative Controls: Kramers Breaking and Singular Fail-Closed Diagnostic

| Negative Control | `2n` | $`\log \Vert \det\Vert`$ | `arg(LU)` | `arg(QR)` | `phErr(LU, QR)` | $`\mathrm{Pf}^2 - LU`$ Err | Sign Problem? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Real Kramers-breaking ($`M_{11} \neq M_{22}`$, $`\det < 0`$) | 4 | 1.1077 | $`+3.14159`$ | $`+3.14159`$ | $`0.00 \times 10^0`$ | $`n/a`$ | **YES** |
| Real Kramers-breaking ($`M_{11} \neq M_{22}`$, $`\det < 0`$) | 8 | 3.4699 | $`+3.14159`$ | $`+3.14159`$ | $`0.00 \times 10^0`$ | $`n/a`$ | **YES** |
| Real Kramers-breaking ($`M_{11} \neq M_{22}`$, $`\det < 0`$) | 16 | 10.8092 | $`+3.14159`$ | $`-3.14159`$ | $`1.09 \times 10^{-14}`$ | $`n/a`$ | **YES** |
| Complex $`U(1)`$-like Kramers-breaking ($`M_{11}^* \neq M_{22}`$) | 4 | 0.7877 | $`+2.79461`$ | $`+2.79461`$ | $`4.48 \times 10^{-16}`$ | $`2.78 \times 10^{-16}`$ | **YES** |
| Complex $`U(1)`$-like Kramers-breaking ($`M_{11}^* \neq M_{22}`$) | 8 | 0.9016 | $`+1.85191`$ | $`+1.85191`$ | $`3.53 \times 10^{-15}`$ | $`4.44 \times 10^{-16}`$ | **YES** |
| Complex $`U(1)`$-like Kramers-breaking ($`M_{11}^* \neq M_{22}`$) | 16 | 8.4050 | $`-2.36849`$ | $`-2.36849`$ | $`3.53 \times 10^{-15}`$ | $`2.04 \times 10^{-15}`$ | **YES** |

Rank-deficient singular $`6 \times 6`$ skew-symmetric matrix control passes fail-closed ($`isSingular = true`$, $`logMagnitude = -Infinity`$ in Parlett-Reid, LU, and QR with zero silent pivot clamping).

---

## 4. Does Not Prove and Open Boundaries

1. **Input effective-coupling ansatz and finite-tree suppression versus isometric $`\{3, 3, 3, 4, 3\}`$ action and `3+1D` continuum chiral gauge existence:** Experiment 1 evaluates the input cumulative effective-coupling scaling ansatz $`\beta_{\mathrm{eff}}(y, b) = (\beta_{\mathrm{UV}} / \varphi)(b / \varphi^2)^y`$ on finite depth $`L_5 = 6`$ rooted branching 2-complexes $`T_b(L_5) \times S^1_2`$ and verifies that $`b > \varphi^2`$ suppresses IR disorder ($`1 - u_5: 0.9888 \to 0.1240 \to 0.0316`$) and 1D extracted-chain chiral violation ($`chirV_{\mathrm{MC}}: 1.1810 \to 0.2018 \to 0.1599`$), while fixed non-cumulative $`M_{\mathrm{const}} = b`$ stays Haar-disordered (0.9554 at $`b = 4`$). It does not derive $`\beta_{\mathrm{eff}}(y, b)`$ from an isometric $`\{3, 3, 3, 4, 3\}`$ lattice gauge action (where local per-cell couplings remain $`O(\beta_{\mathrm{UV}})`$), does not equate the mean-angle proxy $`chirV_{\mathrm{TM}}`$ with the fluctuating ensemble $`chirV_{\mathrm{MC}}`$, and does not construct the infinite-volume continuum `3+1D` chiral gauge theory ($`V_4 \to \infty, a \to 0`$).
2. **Isolated finite-cluster and pair-factorized $`D_4`$ SMG proxies versus full many-body thermodynamic-limit SMG and finite-$`L_5`$ residual mass:** Experiment 2 solves the exact 256-state isolated 2-site $`\mathrm{Spin}(7)`$ mirror cluster and maps the `1 / 6`-normalized pair-factorized 8-site $`[2, 2, 2, 2]`$ $`D_4`$ mirror rotor torus (reporting bond-averaged 2-site cluster gap proxies rather than full $`2^{32}`$-state 8-site spectral gaps). Independently, the ordered $`L_5 = 6`$ Shamir slab exhibits a strictly positive finite-$`L_5`$ see-saw residual $`\sigma_{\mathrm{min}}(K) = 1.7462 \times 10^{-9}`$ (vanishing exponentially as $`L_5 \to \infty`$, not identically zero at finite $`L_5`$). This study does not prove absence of a first-order phase transition or full many-body thermodynamic-limit ($`V_4 \to \infty`$) symmetric mass generation coupled dynamically to 4D chiral gauge fields.
3. **Algebraic Kramers positivity versus $`U(1)`$ hypercharge phase and Lean scope boundary:** Experiment 3 verifies $`\det(M) = \mathrm{Pf}(J M)^2 \ge 0`$ to $`5.68 \times 10^{-14}`$ for finite $`2n \times 2n`$ real and complex Kramers-paired operators and reproduces real-negative and complex-phase sign problems when Kramers symmetry is broken. The companion Lean module [code/proof/Vibe/BranchingOrthoplexChiralSMGAndKramersPfaffian.lean](../code/proof/Vibe/BranchingOrthoplexChiralSMGAndKramersPfaffian.lean) formalizes the all-$`n`$ real quaternionic block identity $`\det([[A, -B], [B, A]]) = |\det(A + i B)|^2 \ge 0`$, the geometric threshold of the assumed $`\beta_{\mathrm{eff}}(y, b)`$ ansatz, the single-site $`16 \times 16`$ $`W_{\mathrm{Spin}}(7)`$ operator with Weyl perturbative gap stability ($`\lVert V \rVert < 7 g_{\mathrm{4f}}`$), and finite-$`L_5`$ Shamir exponential wall decay and see-saw scaling. Neither the numerical lab nor the Lean proof removes the nonzero complex $`U(1)`$ hypercharge Pfaffian phase whenever $`U_+ \neq U_-`$ breaks Kramers pairing on infinite four-dimensional volumes.
