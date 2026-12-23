# Isometric Hyperbolic Branching Gauge Transfer Thermodynamic D4 Spin(7) SMG and U(1) Pfaffian Phase Dispersion

This study constructs a strictly deterministic computational laboratory addressing three coupled open boundaries identified in [note/branching-orthoplex-chiral-smg.md](./branching-orthoplex-chiral-smg.md):

1. **Isometric {3, 3, 3, 4, 3} hyperbolic gauge transfer versus the input bʸ coupling ansatz:** On rooted b-ary hyperbolic radial shells (b ∈ {1, 2, 3, 4}, radial depth L₅ = 6, golden-ratio warp factor $`w = \varphi^{-2} = 0.381966011250`$, UV anchor $`\beta_{\mathrm{UV}} = 8.88`$), we replace the ad-hoc cumulative bʸ coupling boost with exact isometric warped radial couplings $`\beta_{\mathrm{rad}}(y) = \beta_{\mathrm{UV}} w^y`$ and compare three regimes via exact Peter-Weyl / Bethe-Peierls transfer equations cross-checked against independent deterministic Creutz-Kennedy-Pendleton SU(2) heat-bath Monte Carlo on explicit finite complexes (7 to 5,461 nodes, exact local SU(2) gauge invariance ≤ 3.44 × 10⁻¹⁵): pure radial tree strips with free leaves ($`\beta_{\mathrm{IR},\mathrm{hol}} = 0, \beta_{\mathrm{horiz}} = 0`$), isometric radial branching coupled to horizontal D₄ horosphere sibling plaquettes $`\beta_{\mathrm{horiz}}`$ across sibling shells (solving both zₕ = 4 for direct finite-complex MC cross-check and full 4D D₄ coordination zₕ = 24), and side-by-side comparison against the prior input ansatz $`\beta_{\mathrm{eff}}(y, b) = (\beta_{\mathrm{UV}} / \varphi)(b / \varphi^2)^y`$, the congruent unwarped hyperbolic cell reference ($`\beta_{\mathrm{cell}} = 8.88`$), and paired negative controls (b = 1 unbranched chain and $`\beta_{\mathrm{horiz}} = 0`$ free-leaf tree).
2. **Finite-size scaling (N = 8, 16, 32) of periodic 4D D₄ Spin(7) SMG plus dynamical $`\mathrm{SU}(2)_L`$ gauge links:** Retaining the exact 14-quartet self-dual Spin(7) Cayley 4-form $`W_{\mathrm{Spin}}(7)`$ (single-site spectrum $`\{-2 (7\times), 0 (8\times), +14 (1\times)\}`$ verified to 1.78 × 10⁻¹⁵) and exact 256-state (128 even plus 128 odd) two-site cluster profiles at fixed $`y_{\mathrm{Yuk}} = 1.0, \beta_T = 2.0`$ ($`N_q = 16`$ versus 24 Gauss-Legendre convergence 1.20 × 10⁻¹⁵), we construct three genuine periodic 4D D₄ sublattices ([2, 2, 2, 2] with N = 8, isotropic D₄ / (2 D₄) with N = 16, and [4, 4, 2, 2] with N = 32, each carrying exact 24 D₄ roots per site, elementary equilateral triangles, and exact global-minimum antiferromagnetic eigenvalue −8.0 on all six $`q^* = (\pi, \pi, 0, 0)`$ modes). Across 4 independent hot/cold seed blocks, we track finite-size scaling of both uniform susceptibility $`\chi_\phi(N)`$ and six-mode staggered susceptibility $`\chi_{\mathrm{stag}}(N)`$ across N = 8 → 16 → 32, and then couple dynamical $`\mathrm{SU}(2)_L`$ gauge links $`U_{x, y}`$ on the N = 16 D₄ / (2 D₄) lattice (96 links, 256 triangles) via exact Kennedy-Pendleton heat-bath proposals plus Metropolis fermion reweighting across $`\beta_{\mathrm{gauge}} \in \{0.0, 0.5, 1.5, 3.0, \infty\}`$ with exact local $`\mathrm{SU}(2)_L`$ gauge invariance (≤ 6.42 × 10⁻¹⁷) and exact $`\beta_{\mathrm{gauge}} = 0`$ analytical single-link dual-method cross-checks.
3. **Generic $`U(1)_Y`$ hypercharge Pfaffian phase dispersion and anomaly-matched cancellation audit:** On the 4D periodic [2, 2, 1, 1] lattice (V = 4 sites, 4 Euclidean directions, `2n = 16` singlets and `2n = 32` doublets, plus non-block-diagonal coupled Majorana-Weyl skew operators of dimension `2n = 16` for pure $`U(1)_Y`$ singlets and `2n = 32` for $`\mathrm{SU}(2)_L`$ doublets), we evaluate exact complex Pfaffians $`\mathrm{Pf}(J M(U_+, U_-))`$ via Parlett-Reid tridiagonalization cross-checked against complex partial-pivoting LU and Householder QR determinants (`|2 ln|Pf| − ln|det_LU|| ≤ 2.13 × 10⁻¹⁴`, phase error ≤ 7.11 × 10⁻¹⁴, P A Pᵀ = L T Lᵀ residual ≤ 6.47 × 10⁻¹⁶). Across smooth $`U(1)_Y`$ couplings $`g_1 \in \{0.03, 0.08, 0.16, 0.32, 0.64\}`$ and rough Haar U(1) backgrounds in both pure $`U(1)_Y`$ and realistic $`\mathrm{SU}(2)_L \times U(1)_Y`$ ensembles, we compare anomaly-free one-generation Standard Model $`16_L`$ ($`\sum Y = 0, \sum Y^3 = 0`$) against pure-cubic anomalous ($`\sum Y = 0, \sum Y^3 \neq 0`$), linear plus cubic anomalous ($`\sum Y \neq 0, \sum Y^3 \neq 0`$), and vector-like $`U_+ = U_-`$ Kramers-exact controls on genuine `2n = 32` $`\mathrm{SU}(2)_L \times U(1)_Y`$ doublet backgrounds ($`\mathrm{Im} \mathrm{Pf} = 0, \arg \mathrm{Pf} = 0`$ to 2.85 × 10⁻¹⁷).

All solvers, finite-horosphere heat-bath samplers, periodic 4D D₄ dynamical gauge simulators, and 4D chiral Pfaffian builders live in [code/physics/isometric-branching-gauge-and-thermodynamic-d4-smg-lab.ts](../code/physics/isometric-branching-gauge-and-thermodynamic-d4-smg-lab.ts) and execute fail-closed through [test/verify/isometric-branching-gauge-and-thermodynamic-d4-smg-lab.ts](../test/verify/isometric-branching-gauge-and-thermodynamic-d4-smg-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/isometric-branching-gauge-and-thermodynamic-d4-smg-lab.ts
```

The complete verification suite finishes in 11.220 s (Run 2: 11.400 s, well inside the 25.0 s runtime budget) with 38 passed substantive assertions, 0 failures, 0 non-finite outputs, 0 strict TypeScript errors (`--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters`), and bit-identical numerical output across fresh processes.

---

## Executive Verdict

| Study | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **1. Isometric {3, 3, 3, 4, 3} Gauge Transfer vs Input bʸ Ansatz** | Pure isometric radial trees with free leaves ($`\beta_{\mathrm{rad}}(y) = \beta_{\mathrm{UV}} w^y`$, $`\beta_{\mathrm{horiz}} = 0`$) stay identically Haar-disordered at y = 5 (1 - u₅ = 0.981954 exact across all b ∈ {1, 2, 3, 4}, matching finite-tree MC within Z ≤ 0.97 and $`W_{\mathrm{IR}}(6) = 2.16 \times 10^{-10}`$), exposing that bare free-boundary tree branching does not suppress IR disorder even for b > φ². Coupling horizontal horosphere sibling plaquettes $`\beta_{\mathrm{horiz}}`$ produces an exact Bethe-Peierls (tree/cavity) Z₂ horosphere ordering threshold at $`(z_h - 1) [I_2(\beta_c)/I_1(\beta_c)]^2 = 1`$: $`\beta_{\mathrm{horiz},c}(z_h = 4) = 3.087603`$ and $`\beta_{\mathrm{horiz},c}(D_4, z_h = 24) = 0.859335`$ (tree-approximation lower bound neglecting D₄ 3-cycles). Above $`\beta_{\mathrm{horiz},c}`$, IR horosphere holonomy $`W_{\mathrm{IR}}(6)`$ jumps from 0 to 0.776 (zₕ = 4) and 0.975 (D₄ zₕ = 24), confirmed on explicit 1,093-node zₕ = 4 finite-horosphere MC (near-critical $`\beta_{\mathrm{horiz}} = 3.50`$: uₕ = 0.6457 BP vs 0.6446 ± 0.0014 MC and $`W_{\mathrm{BP}} = 0.4709`$ vs $`\vert m\vert _{\mathrm{MC}} = 0.4581 \pm 0.0100`$; ordered $`\beta_{\mathrm{horiz}} = 5.00`$: uₕ = 0.7647 BP vs 0.7636 ± 0.0005 MC and $`W_{\mathrm{BP}} = 0.7163`$ vs $`\vert m\vert _{\mathrm{MC}} = 0.7081 \pm 0.0038`$). However, locally warped radial plaquettes ($`\beta_{\mathrm{rad}}(5) = 0.0722`$) remain 0.965 disordered even on ordered horospheres, whereas congruent unwarped cells ($`\beta_{\mathrm{cell}} = 8.88`$) hold $`1 - u_{\mathrm{rad}}(5) = 0.0902`$ | **FREE-LEAF TREE BRANCHING ALONE FAILS TO ORDER IR RADIAL LINKS WHILE HORIZONTAL D₄ HOROSPHERE RIGIDITY SHARPENS AN EXACT IR ORDERING THRESHOLD AT $`\beta_{\mathrm{horiz},c}(D_4) = 0.8593`$.** Stabilizing IR radial plaquettes themselves requires congruent unwarped hyperbolic cell weights rather than warped-coordinate radial suppression $`\beta_{\mathrm{UV}} w^y`$ |
| **2. Finite-Size Scaling (N = 8, 16, 32) of D₄ Spin(7) SMG + Dynamical $`\mathrm{SU}(2)_L`$ Gauge Links** | Across genuine periodic 4D D₄ sublattices (N = 8, 16, 32, 24 roots/site, $`\min AF eig = -8.0`$), ordered Higgs ($`\beta = +0.5, g_{\mathrm{4f}} = 0`$) scales strongly ($`\chi_\phi: 3.671 \to 6.253 \to 9.066 \pm 0.315`$, $`\alpha_\phi = +0.65`$). Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} \in \{1, 2, 3\}`$) and moderately frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$ and $`\beta = -1.0, g_{\mathrm{4f}} = 2.0`$) remain strictly O(1) paramagnetic in both channels ($`\chi_\phi(32) \in [0.386, 1.018]`$, $`\vert \alpha_\phi\vert \le 0.03`$, $`\chi_{\mathrm{stag}}(32) \in [0.983, 1.621]`$, $`\alpha_{\mathrm{stag}} \le 0.08`$) with large bond gap proxies ($`m_{\mathrm{mir}} = 11.87\text{–}39.42`$, $`\Delta_{\mathrm{SMG}} = 16.00\text{–}47.99`$). Pushing frustration too deep exposes the antiferromagnetic boundary: $`\beta = -2.0, g_{\mathrm{4f}} = 3.0`$ drifts upward ($`\chi_{\mathrm{stag}}: 1.792 \to 2.451 \to 2.573`$, $`\alpha_{\mathrm{stag}} = 0.26`$), and $`\beta = -4.0, g_{\mathrm{4f}} = 2.0`$ enters growing Néel ordering ($`\chi_{\mathrm{stag}}: 2.140 \to 3.710 \to 5.505 \pm 0.116`$, $`\alpha_{\mathrm{stag}} = +0.68`$). Coupling dynamical $`\mathrm{SU}(2)_L`$ gauge links on N = 16 (96 links, 256 triangles, local gauge invariance ≤ 6.42 × 10⁻¹⁷, $`\beta_{\mathrm{gauge}} = 0`$ analytical cross-check Z ≤ 2.13) leaves the SMG window intact across strong ($`P_{\mathrm{tri}} = 0.13`$) to weak ($`P_{\mathrm{tri}} = 0.84`$) to quenched ($`P_{\mathrm{tri}} = 1.00`$) gauge couplings ($`\vert L_H\vert \le 0.062`$, $`m_{\mathrm{mir}} = 11.87\text{–}25.52`$, $`\Delta_{\mathrm{SMG}} = 16.00\text{–}31.98`$) while $`g_{\mathrm{4f}} = 0`$ maintains positive Smit-Swift Yukawa Higgs-link alignment ($`L_H = +0.0366\text{–}+0.0552`$, 7.4× unfrustrated SMG at $`\beta_{\mathrm{gauge}} = 0.5`$, 17×–61× at $`\beta_{\mathrm{gauge}} \in \{0.0, 1.5, 3.0, \infty\}`$, > 7× across all tested $`\beta_{\mathrm{gauge}}`$) | **PARAMAGNETIC D₄ Spin(7) SMG STAYS O(1) BOUNDED THROUGH N = 32 FOR $`\beta_{\mathrm{rotor}} \in [-1.0, 0.0], g_{\mathrm{4f}} \ge 1.0`$ AND SURVIVES DYNAMICAL $`\mathrm{SU}(2)_L`$ GAUGE FLUCTUATIONS.** Finite-size scaling also reveals a real antiferromagnetic Néel boundary at strong negative frustration ($`\beta_{\mathrm{rotor}} \le -2.0`$, clear growth by $`\beta_{\mathrm{rotor}} = -4.0`$) that was hidden at N = 8 |
| **3. Generic $`U(1)_Y`$ Pfaffian Phase Dispersion & Anomaly Cancellation Audit** | Every evaluated Pfaffian matches complex LU and QR determinants to ≤ 7.11 × 10⁻¹⁴ with local $`\mathrm{SU}(2)_L \times U(1)_Y`$ gauge invariance 8.88 × 10⁻¹⁵ and coupled `2n = 32` $`\mathrm{SU}(2)_L`$ doublet local gauge invariance 1.78 × 10⁻¹⁵. Vector-like $`U_+ = U_-`$ Kramers-exact control on genuine `2n = 32` $`\mathrm{SU}(2)_L \times U(1)_Y`$ doublet backgrounds hits exact reality ($`\max \vert \sin \arg \mathrm{Pf}\vert = 2.85 \times 10^{-17}`$, $`\langle \cos \theta\rangle = 1.000000000000`$, $`Var(\theta) = 7.90 \times 10^{-35}`$). On pure smooth $`U(1)_Y`$, small-g₁ (0.03 → 0.08) RMS phase scaling verifies the exact anomaly-cancellation hierarchy: SM $`16_L`$ scales as g₁⁴.93 ($`\mathrm{RMS} = 1.22 \times 10^{-5}`$ at g₁ = 0.03), cubic-only anomalous ($`\sum Y = 0, \sum Y^3 \neq 0`$) scales as g₁².94 (3.53 × 10⁻⁴), and linear+cubic anomalous ($`\sum Y \neq 0`$) scales as g₁¹.00 (1.59 × 10⁻¹). Turning on realistic non-Abelian $`\mathrm{SU}(2)_L`$ backgrounds lifts SM $`16_L`$ from O(g₁⁵) to O(g₁³) (g₁².95, $`\mathrm{RMS} = 1.86 \times 10^{-4}`$ at g₁ = 0.03) due to non-topological doublet-versus-singlet lattice curvature mismatch ($`\sum_{\mathrm{doub}} Y^3 = -\sum_{\mathrm{sing}} Y^3 \neq 0`$). On strong smooth (g₁ = 0.64) and rough Haar U(1) links, higher-order lattice phases ($`\sum Y^5 \neq 0`$) produce an O(1) sign obstruction even for anomaly-free $`16_L`$: $`\langle \cos \theta\rangle = 0.097`$ (g₁ = 0.64) and 0.557 (Haar) in pure $`U(1)_Y`$, and 0.666 (g₁ = 0.64) and 0.579 (Haar) in $`\mathrm{SU}(2)_L \times U(1)_Y`$ | **ANOMALY CANCELLATION SUPPRESSES SMOOTH PERTURBATIVE $`U(1)_Y`$ PHASES BY ORDERS OF MAGNITUDE (O(g₁⁵) PURE U(1), O(g₁³) IN $`\mathrm{SU}(2)_L \times U(1)_Y`$) YET DOES NOT ELIMINATE THE GENERIC FINITE-LATTICE $`U(1)_Y`$ PHASE OBSTRUCTION ON ROUGH OR STRONG BACKGROUNDS.** Non-perturbative $`\langle \cos \theta\rangle`$ drops to 0.10–0.67 on strong/Haar links, quantifying the exact open $`U(1)_Y`$ sign problem |

---

## Parameter and Regulator Disclosure

Transcribed verbatim from live verification stdout:

- **Fitted empirical parameters:** $`k_{\mathrm{continuous}} = 0`$, $`k_{\mathrm{discrete}} = 0`$ (zero empirical curve fitting, all parameters are explicit model and scan controls)
- **Deterministic PRNG specification:** 64-bit SplitMix64 with pinned hexadecimal seeds (`0xa1000001..4`, `0xa2100000+`, `0xb1000001..a`, `0xb2100000+`, `0xc3000001..c3300000+`), zero ambient RNG or wall-clock calls
- **Continuous model controls:**
  - $`\beta_{\mathrm{UV}} = 8.88`$, golden ratio φ = 1.618033988750, warp factor $`w = \varphi^{-2} = 0.381966011250`$
  - Part A horosphere $`\beta_{\mathrm{horiz}}`$ sweeps: $`z_h = 4 \to \{0, 1, 2, 2.8, 3.25, 3.5, 4.5, 6\}`$, $`z_h = 24 \to \{0, 0.4, 0.75, 0.95, 1.5, 2.5, 4, 6\}`$, UV root $`\beta_{\mathrm{UV},\mathrm{hol}} = 8.88`$, free leaves $`\beta_{\mathrm{IR},\mathrm{hol}} = 0`$
  - Part B Spin(7) fixed controls: $`y_{\mathrm{Yuk}} = 1`$, $`\beta_T = 2`$, tₕₒₚ = 1, $`\beta_{\mathrm{rotor}} \in \{-4.0, -2.0, -1.0, -0.5, 0.0, +0.5\}`$, $`g_{\mathrm{4f}} \in \{0.0, 0.5, 1.0, 2.0, 3.0\}`$, $`\beta_{\mathrm{gauge}} \in \{0.0, 0.5, 1.5, 3.0, \infty\}`$
  - Part C chiral Weyl-Wilson controls: m₀ = 1.2, r = 0.5, Majorana pairing κ = 0.35, smooth $`g_1 \in \{0.03, 0.08, 0.16, 0.32, 0.64\}`$ plus rough Haar U(1), $`\mathrm{SU}(2)_L`$ width = 0.45
- **Discrete model controls:**
  - Part A: radial depth L₅ = 6, branching b ∈ {1, 2, 3, 4}, horosphere coordination zₕ ∈ {4, 24}
  - Part B: periodic 4D D₄ sublattices N = 8 ([2, 2, 2, 2]), N = 16 (D₄ / 2 D₄), N = 32 ([4, 4, 2, 2]) with 24-root-vector normalization and 14-quartet Spin(7) 256-state cluster
  - Part C: 4D periodic [2, 2, 1, 1] lattice (V = 4), one-generation SM $`16_L`$ hypercharge assignment ($`6 Y \in \{+1, -4, +2, -3, +6, 0\}`$) versus cubic-only anomalous and linear+cubic anomalous controls, 2n ∈ {16, 32}
- **Regulators and tolerances:**
  - Part A: SU(2) character truncation 2j ≤ 28 ($`N_q = 64`$) versus 2j ≤ 36 ($`N_q = 96`$) convergence check (5.55 × 10⁻¹⁶), Bethe-Peierls fixed-point tolerance 10⁻¹², 4 independent hot/cold MC blocks
  - Part B: S³ θ-quadrature $`N_q = 16`$ versus $`N_q = 24`$ convergence check (1.20 × 10⁻¹⁵), 4 independent hot/cold MC blocks per lattice size and $`\beta_{\mathrm{gauge}}`$
  - Part C: Parlett-Reid / LU / QR singularity cutoff $`10^{-14} \times \lVert A \rVert_\infty`$ (fail-closed, zero silent clamps), 24 independent gauge backgrounds per coupling slice (common deterministic smooth base fields across g₁ slices plus independent rough Haar U(1) ensemble)

---

## 1. Isometric {3, 3, 3, 4, 3} Hyperbolic Gauge Transfer Versus the Input bʸ Ansatz

### 1A. Pure Isometric Radial Tree Strips with Free Leaves ($`\beta_{\mathrm{rad}}(y) = \beta_{\mathrm{UV}} w^y`$, $`\beta_{\mathrm{horiz}} = 0`$, $`\beta_{\mathrm{IR},\mathrm{hol}} = 0`$)

On a rooted b-ary radial tree 2-complex $`T_b(L_5) \times S^1_2`$ of depth L₅ = 6 with free IR leaves ($`\beta_{\mathrm{IR},\mathrm{hol}} = 0`$) and zero horizontal sibling plaquettes ($`\beta_{\mathrm{horiz}} = 0`$), integrating the unconstrained lateral leaf links upward shell-by-shell factorizes every radial strip into independent single plaquettes. Consequently, exact radial plaquette disorder 1 - u₅ equals the single-plaquette Bessel value $`1 - I_2(\beta_{\mathrm{rad}}(5)) / I_1(\beta_{\mathrm{rad}}(5)) = 0.981954`$ identically for every b ∈ {1, 2, 3, 4}, and the UV root holonomy signal decays to $`W_{\mathrm{Ex}}(6) = 2.16 \times 10^{-10}`$ regardless of whether b lies below or above φ² = 2.618034.

Calibration checks pass to machine precision: SU(2) quadrature convergence $`N_q = 64`$ versus 96 is 5.55 × 10⁻¹⁶, reduction of the coupled Bethe-Peierls solver at $`\beta_{\mathrm{horiz}} = 0`$ to exact Bessel is 7.63 × 10⁻¹⁷, and local SU(2) gauge invariance on every explicit finite tree is ≤ 3.00 × 10⁻¹⁵.

| b | Nodes | Gauge Inv. | $`\beta_{\mathrm{rad}}(5)`$ | $`(1 - u_5)_{\mathrm{Bess}}`$ | $`(1 - u_5)_{\mathrm{Ex}}`$ | $`(1 - u_5)_{\mathrm{MC}} \pm \mathrm{SE}`$ | $`\Vert Ex - \mathrm{MC}\Vert`$ | Z | $`W_{\mathrm{Ex}}(6)`$ | $`W_{\mathrm{MC}}(6)`$ | $`(1 - u_5)_{\mathrm{priorAnsatz}}`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | 7 | 3.00 × 10⁻¹⁵ | 0.072200 | 0.981954 | 0.981954 | 0.99442 ± 0.01537 | 0.01247 | 0.81 | 2.16 × 10⁻¹⁰ | −0.00267 | 0.988845 |
| 2 | 127 | 2.65 × 10⁻¹⁶ | 0.072200 | 0.981954 | 0.981954 | 0.98221 ± 0.00293 | 0.00025 | 0.09 | 2.16 × 10⁻¹⁰ | +0.00008 | 0.663977 |
| 3 | 1,093 | 0.00 × 10⁰ | 0.072200 | 0.981954 | 0.981954 | 0.98218 ± 0.00043 | 0.00022 | 0.52 | 2.16 × 10⁻¹⁰ | −0.00136 | 0.124045 |
| 4 | 5,461 | 1.29 × 10⁻¹⁵ | 0.072200 | 0.981954 | 0.981954 | 0.98170 ± 0.00026 | 0.00025 | 0.97 | 2.16 × 10⁻¹⁰ | +0.00035 | 0.031612 |

This side-by-side comparison isolates the physical mechanism cleanly: pure free-boundary tree branching at b = 3, 4 produces zero IR ordering on its own, whereas the dramatic drop to 0.124045 (b = 3) and 0.031612 (b = 4) in the prior study came from the exponential bʸ growth of its input effective coupling $`\beta_{\mathrm{eff}}(y, b)`$.

### 1B. Coupled Isometric Radial Branching Plus Horizontal Horosphere Plaquette Rigidity (b = 3, L₅ = 6)

Adding locally gauge-invariant horizontal horosphere plaquette strips of coupling $`\beta_{\mathrm{horiz}}`$ and horosphere coordination zₕ across each radial shell y = 1–6 produces a coupled radial-horosphere Bethe-Peierls cavity system ($`M_{\mathrm{up}}[y], M_{\mathrm{down}}[y], H_{\mathrm{cav}}[y]`$). Linearizing the horizontal cavity recursion around the Haar-disordered fixed point yields the exact Z₂ center-ordering instability eigenvalue:

$$\lambda_1(\beta_{\mathrm{horiz}}, z_h) = (z_h - 1)\left[\frac{I_2(\beta_{\mathrm{horiz}})}{I_1(\beta_{\mathrm{horiz}})}\right]^2, \qquad \xi_{\mathrm{horiz}} = -\frac{1}{\ln \lambda_1} \quad (\lambda_1 < 1)$$

Setting λ₁ = 1 determines exact Bethe-Peierls (tree/cavity) critical horosphere thresholds:
- $`\beta_{\mathrm{horiz},c}(z_h = 4) = 3.087603`$ (the locally tree-like 4-regular horosphere cross-checked directly against explicit finite-complex MC)
- $`\beta_{\mathrm{horiz},c}(D_4, z_h = 24) = 0.859335`$ (Bethe-Peierls tree/cavity lower bound for 4D D₄ horosphere coordination, neglecting D₄ 3-cycles)

#### Horosphere Coordination zₕ = 4 (b = 3, L₅ = 6, all fixed-point residuals < 10⁻¹²)

| $`\beta_{\mathrm{horiz}}`$ | λ₁ | $`\xi_{\mathrm{horiz}}`$ | Residual | $`W_{\mathrm{IR}}(6)`$ | $`u_{\mathrm{horiz}}(6)`$ | $`u_{\mathrm{rad}}(5)`$ | $`1 - u_{\mathrm{rad}}(5)`$ | Regime |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0.00 | 0.0000 | 0.0000 | 2.3 × 10⁻¹³ | 0.00000 | 0.000000 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 1.00 | 0.1731 | 0.5701 | 5.8 × 10⁻¹³ | 0.00000 | 0.240194 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 2.00 | 0.5628 | 1.7396 | 9.1 × 10⁻¹³ | 0.00000 | 0.433127 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 2.80 | 0.8914 | 8.6983 | 9.8 × 10⁻¹³ | 0.00001 | 0.545099 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 3.25 | 1.0584 | ∞ | 9.9 × 10⁻¹³ | 0.32912 | 0.608474 | 0.020054 | 0.979946 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 3.50 | 1.1439 | ∞ | 8.7 × 10⁻¹³ | 0.47093 | 0.645703 | 0.022079 | 0.977921 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 4.50 | 1.4345 | ∞ | 8.9 × 10⁻¹³ | 0.67019 | 0.736128 | 0.026157 | 0.973843 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 6.00 | 1.7453 | ∞ | 7.8 × 10⁻¹³ | 0.77615 | 0.806072 | 0.028912 | 0.971088 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |

#### Full 4D D₄ Horosphere Coordination zₕ = 24 (b = 3, L₅ = 6, all fixed-point residuals < 10⁻¹²)

| $`\beta_{\mathrm{horiz}}`$ | λ₁ | $`\xi_{\mathrm{horiz}}`$ | Residual | $`W_{\mathrm{IR}}(6)`$ | $`u_{\mathrm{horiz}}(6)`$ | $`u_{\mathrm{rad}}(5)`$ | $`1 - u_{\mathrm{rad}}(5)`$ | Regime |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0.00 | 0.0000 | 0.0000 | 2.3 × 10⁻¹³ | 0.00000 | 0.000000 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 0.40 | 0.2270 | 0.6743 | 7.6 × 10⁻¹³ | 0.00000 | 0.099340 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 0.75 | 0.7724 | 3.8720 | 8.8 × 10⁻¹³ | 0.00000 | 0.183254 | 0.018046 | 0.981954 | $`DISORDERED_{\mathrm{HOROSPHERE}}`$ |
| 0.95 | 1.2066 | ∞ | 7.6 × 10⁻¹³ | 0.48549 | 0.273210 | 0.022317 | 0.977683 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 1.50 | 2.7240 | ∞ | 5.9 × 10⁻¹³ | 0.83138 | 0.498504 | 0.030507 | 0.969493 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 2.50 | 5.9167 | ∞ | 6.7 × 10⁻¹³ | 0.92557 | 0.684996 | 0.033487 | 0.966513 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 4.00 | 9.9596 | ∞ | 7.2 × 10⁻¹³ | 0.95982 | 0.800260 | 0.034650 | 0.965350 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |
| 6.00 | 13.3803 | ∞ | 5.1 × 10⁻¹³ | 0.97511 | 0.866012 | 0.035183 | 0.964817 | $`ORDERED_{\mathrm{HOROSPHERE}}`$ |

### 1C. Dual-Method Cross-Check on Explicit Finite Horosphere Complex (b = 3, L₅ = 6, zₕ = 4) and Controls

On the explicit 1,093-node branching complex where shell y = 1 (3 nodes) forms the 2-regular triangle K₃ and shells y = 2–6 (including the measured 729-node IR leaf shell with 1,458 IR horizontal edges) are deterministic locally tree-like 4-regular graphs (exact local SU(2) gauge invariance ≤ 3.44 × 10⁻¹⁵), independent Creutz-Kennedy-Pendleton SU(2) heat-bath Monte Carlo (with explicit Haar horizontal sampling at $`\beta_{\mathrm{horiz}} = 0`$ for cold-start ergodicity and extended 48 thermalization / 32 measurement sweeps per block at near-critical $`\beta_{\mathrm{horiz}} = 3.50`$) agrees tightly with the Bethe-Peierls transfer solution on both sides of $`\beta_{\mathrm{horiz},c} = 3.087603`$:

| $`\beta_{\mathrm{horiz}}`$ | Gauge Inv. | $`W_{\mathrm{BP}}(6)`$ | $`\Vert m\Vert _{\mathrm{MC}}(6) \pm \mathrm{SE}`$ | uₕ (BP) | uₕ (MC ± SE) | $`\Vert \Delta u_h\Vert`$ | (1 - u₅) (BP) | (1 - u₅) (MC ± SE) | $`\Vert \Delta r\Vert`$ | $`Z_r`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.00 | 9.65 × 10⁻¹⁶ | 0.00000 | 0.0142 ± 0.0021 | 0.00000 | −0.0003 ± 0.0011 | 0.00029 | 0.981954 | 0.98236 ± 0.00119 | 0.00040 | 0.34 |
| 1.50 | 3.44 × 10⁻¹⁵ | 0.00000 | 0.0181 ± 0.0013 | 0.34414 | 0.3437 ± 0.0012 | 0.00047 | 0.981954 | 0.98241 ± 0.00163 | 0.00045 | 0.28 |
| 3.50 | 6.73 × 10⁻¹⁶ | 0.47093 | 0.4581 ± 0.0100 | 0.64570 | 0.6446 ± 0.0014 | 0.00106 | 0.977921 | 0.98085 ± 0.00336 | 0.00293 | 0.87 |
| 5.00 | 6.72 × 10⁻¹⁶ | 0.71626 | 0.7081 ± 0.0038 | 0.76470 | 0.7636 ± 0.0005 | 0.00113 | 0.972695 | 0.97404 ± 0.00168 | 0.00134 | 0.80 |

Two reference controls sharpen the physical takeaway:
- **Unbranched b = 1 negative control ($`\beta_{\mathrm{horiz}}`$ attempted = 6.0):** Because a b = 1 chain has 1 node per shell (effective zₕ = 0), no horizontal sibling plaquettes can form, leaving $`1 - u_{\mathrm{rad}}(5) = 0.981954`$ and $`W_{\mathrm{IR}}(6) = 2.16 \times 10^{-10}`$.
- **Congruent unwarped isometric hyperbolic cell reference ($`\beta_{\mathrm{cell}} = 8.88`$, D₄ zₕ = 24):** When both radial and horizontal 2-faces of {3, 3, 3, 4, 3} carry congruent isometric proper-area coupling $`\beta_{\mathrm{cell}} = 8.88`$ (rather than coordinate-warped $`\beta_{\mathrm{UV}} w^y`$), the IR shell achieves simultaneous ordering in every channel: $`W_{\mathrm{IR}}(6) = 0.98460`$, $`u_{\mathrm{horiz}}(6) = 0.90944`$, and $`1 - u_{\mathrm{rad}}(5) = 0.09017`$. In contrast, when radial plaquettes carry warped-coordinate suppression $`\beta_{\mathrm{rad}}(5) = 0.0722`$, horizontal rigidity fully orders $`W_{\mathrm{IR}}(6) \to 0.97511`$ and doubles $`u_{\mathrm{rad}}(5)`$ from 0.018046 to 0.035183 (approaching the frozen-holonomy ceiling $`I_2(2 \beta_{\mathrm{rad}}) / I_1(2 \beta_{\mathrm{rad}})`$), yet $`1 - u_{\mathrm{rad}}(5) = 0.9648`$ remains large.

---

## 2. Finite-Size Scaling (N = 8, 16, 32) of Periodic 4D D₄ Spin(7) SMG and Dynamical $`\mathrm{SU}(2)_L`$ Gauge Links

### 2A. Periodic 4D D₄ Sublattice Geometry and Exact Spin(7) Calibration

The 14-quartet Spin(7) Cayley 4-form $`W_{\mathrm{Spin}}(7)`$ reproduces its exact single-site spectrum $`\{-2 (7\times), 0 (8\times), +14 (1\times)\}`$ to 1.78 × 10⁻¹⁵, and S³ Gauss-Legendre quadrature converges between $`N_q = 16`$ and $`N_q = 24`$ to 1.20 × 10⁻¹⁵. All three periodic 4D D₄ sublattices are constructed directly from the 24 D₄ root vectors (±1, ±1, 0, 0) and permutations, giving identical 24-root-vector per-site normalization ($`(m_e / 4) \beta_{\mathrm{rotor}} (\phi_x \cdot \phi_y) + (m_e / 24) \ln Z_{2-site}`$ per simple edge, matching [2, 2, 2, 2] from the prior lab 1:1) and exact bulk global-minimum antiferromagnetic eigenvalue −8.0 on all six staggered D₄ channels $`(-1)^{(x_\mu + x_\nu)}`$:

| Periodic 4D D₄ Sublattice | Sites N | Simple Edges | `z_simple` | Equilateral Triangles | D₄ Roots / Site | Min AF Eigenvalue (`q*`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| [2, 2, 2, 2] D₄ torus | 8 | 24 | 6 | 32 | 24 | −8.0 |
| D₄ / (2 D₄) isotropic quotient | 16 | 96 | 12 | 256 | 24 | −8.0 |
| [4, 4, 2, 2] D₄ torus | 32 | 208 | 13 | 384 | 24 | −8.0 |

### 2B. Finite-Size Scaling of $`\chi_\phi(N)`$ and $`\chi_{\mathrm{stag}}(N)`$ Across N = 8 → 16 → 32 ($`y_{\mathrm{Yuk}} = 1.0, \beta_T = 2.0`$)

Scaling exponents $`\alpha_\phi = \ln(\chi_\phi(32) / \chi_\phi(8)) / \ln 4`$ and $`\alpha_{\mathrm{stag}} = \ln(\chi_{\mathrm{stag}}(32) / \chi_{\mathrm{stag}}(8)) / \ln 4`$ sharply separate true thermodynamic ordering (α ~ O(1)) from O(1) paramagnetic symmetric mass generation (α ≈ 0):

| Regime ($`y_{\mathrm{Yuk}} = 1.0, \beta_T = 2.0`$) | $`\chi_\phi`$ (N = 8 / 16 / 32 ± SE) | $`\alpha_\phi`$ | $`\chi_{\mathrm{stag}}`$ (N = 8 / 16 / 32 ± SE) | $`\alpha_{\mathrm{stag}}`$ | $`m_{\mathrm{mir}}(32)`$ | $`\Delta_{\mathrm{SMG}}(32)`$ | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Ordered Higgs control ($`\beta = +0.5, g_{\mathrm{4f}} = 0.0`$) | 3.671 / 6.253 / 9.066 ± 0.315 | +0.65 | 0.520 / 0.522 / 0.551 ± 0.011 | +0.04 | 1.84 | 3.67 | $`FERROMAGNETIC_{\mathrm{ORDERED},\mathrm{HIGGS}}`$ |
| Smit-Swift Yukawa control ($`\beta = 0.0, g_{\mathrm{4f}} = 0.0`$) | 1.723 / 1.823 / 1.756 ± 0.081 | +0.01 | 0.840 / 0.821 / 0.836 ± 0.024 | −0.00 | 1.57 | 3.13 | `CROSSOVER` |
| Unfrustrated crossover ($`\beta = 0.0, g_{\mathrm{4f}} = 0.5`$) | 1.167 / 1.171 / 1.177 ± 0.044 | +0.01 | 0.943 / 0.935 / 0.928 ± 0.026 | −0.01 | 5.57 | 8.27 | `CROSSOVER` |
| **Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 1.0`$)** | **1.039 / 1.032 / 1.018 ± 0.008** | **−0.02** | **$`0.981 / 0.997 / 1.020 \pm 0.023`$** | **+0.03** | **11.89** | **16.01** | **$`PARAMAGNETIC_{\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$** |
| **Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 2.0`$)** | **$`0.996 / 0.958 / 1.010 \pm 0.021`$** | **+0.01** | **$`0.987 / 1.013 / 0.983 \pm 0.012`$** | **−0.00** | **25.54** | **31.98** | **$`PARAMAGNETIC_{\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$** |
| **Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 3.0`$)** | **$`1.006 / 1.045 / 1.009 \pm 0.038`$** | **+0.00** | **$`1.013 / 0.998 / 0.986 \pm 0.017`$** | **−0.02** | **39.42** | **47.99** | **$`PARAMAGNETIC_{\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$** |
| **Frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$)** | **$`0.549 / 0.549 / 0.543 \pm 0.022`$** | **−0.01** | **$`1.233 / 1.278 / 1.329 \pm 0.035`$** | **+0.05** | **11.87** | **16.00** | **$`PARAMAGNETIC_{\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$** |
| **Frustrated SMG ($`\beta = -1.0, g_{\mathrm{4f}} = 2.0`$)** | **$`0.404 / 0.386 / 0.386 \pm 0.017`$** | **−0.03** | **$`1.454 / 1.600 / 1.621 \pm 0.033`$** | **+0.08** | **25.51** | **31.98** | **$`PARAMAGNETIC_{\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$** |
| Deep frustrated SMG ($`\beta = -2.0, g_{\mathrm{4f}} = 3.0`$) | $`0.210 / 0.228 / 0.225 \pm 0.007`$ | +0.05 | $`1.792 / 2.451 / 2.573 \pm 0.139`$ | +0.26 | 39.38 | 47.99 | `CROSSOVER` |
| Extreme frustration AF probe ($`\beta = -4.0, g_{\mathrm{4f}} = 2.0`$) | $`0.113 / 0.128 / 0.124 \pm 0.004`$ | +0.07 | $`2.140 / 3.710 / 5.505 \pm 0.116`$ | +0.68 | 25.46 | 31.98 | $`ANTIFERROMAGNETIC_{\mathrm{NEEL},\mathrm{GROWING}}`$ |

Extending from N = 8 to N = 32 produces two decisive results:
1. Across the central SMG window $`\beta_{\mathrm{rotor}} \in [-1.0, 0.0]`$ with $`g_{\mathrm{4f}} \ge 1.0`$, both $`\chi_\phi(N)`$ and $`\chi_{\mathrm{stag}}(N)`$ stay completely flat and O(1) ($`|\alpha_\phi| \le 0.03`$, $`\alpha_{\mathrm{stag}} \le 0.08`$) with zero sign of either ferromagnetic Higgs condensation or Néel divergence.
2. Pushing frustration past $`\beta_{\mathrm{rotor}} \le -2.0`$ reveals a genuine antiferromagnetic boundary that was masked at N = 8: at $`\beta_{\mathrm{rotor}} = -2.0, g_{\mathrm{4f}} = 3.0`$, $`\chi_{\mathrm{stag}}`$ rises from 1.792 (N = 8) to 2.573 ± 0.139 (N = 32, $`\alpha_{\mathrm{stag}} = +0.26`$), and by $`\beta_{\mathrm{rotor}} = -4.0, g_{\mathrm{4f}} = 2.0`$, $`\chi_{\mathrm{stag}}`$ surges $`2.140 \to 3.710 \to 5.505 \pm 0.116`$ ($`\alpha_{\mathrm{stag}} = +0.68`$), confirming that strong negative rotor coupling drives the non-bipartite D₄ lattice into $`q^* = (\pi, \pi, 0, 0)`$ antiferromagnetic ordering.

### 2C. Dynamical $`\mathrm{SU}(2)_L`$ Gauge Links Coupled to the D₄ Spin(7) Mirror Sector (N = 16, 96 Links, 256 Triangles)

On the isotropic N = 16 D₄ / (2 D₄) lattice, placing dynamical $`\mathrm{SU}(2)_L`$ links $`U_{x, y}`$ on all 96 edges with Wilson plaquette action over all 256 elementary D₄ triangles and gauge-covariant rotor overlap $`\cos \theta_{x, y} = \phi_x \cdot (U_{x, y} \phi_y)`$ satisfies exact local $`\mathrm{SU}(2)_L`$ gauge invariance under arbitrary site-dependent gauge transforms gₓ ∈ SU(2):
- Action invariance error: 0.00 × 10⁰
- Link-Higgs overlap $`L_H`$ invariance error: 6.42 × 10⁻¹⁷
- Wilson triangle plaquette `P_tri` invariance error: 3.12 × 10⁻¹⁷

Every $`\beta_{\mathrm{gauge}} = 0.0`$ dynamical run matches the exact analytical single-link Gauss-Legendre integral within Z ≤ 2.13. Across strong ($`\beta_{\mathrm{gauge}} = 0.5, P_{\mathrm{tri}} = 0.13`$), intermediate ($`\beta_{\mathrm{gauge}} = 1.5, P_{\mathrm{tri}} = 0.65`$), weak ($`\beta_{\mathrm{gauge}} = 3.0, P_{\mathrm{tri}} = 0.84`$), and quenched ($`\beta_{\mathrm{gauge}} = \infty, P_{\mathrm{tri}} = 1.00`$) gauge couplings, the paramagnetic SMG window survives intact:

| Regime (N = 16 D₄ / 2 D₄) | $`\beta_{\mathrm{gauge}}`$ | $`P_{\mathrm{tri}} \pm \mathrm{SE}`$ | $`L_H \pm \mathrm{SE}`$ | $`\chi_L \pm \mathrm{SE}`$ | `m_mir` | $`\Delta_{\mathrm{SMG}}`$ | $`acc_U`$ | $`acc_\phi`$ | Exact $`\beta_g = 0`$ (Z) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Smit-Swift Yukawa control ($`\beta = 0.0, g_{\mathrm{4f}} = 0.0`$) | 0.0 | +0.0011 ± 0.0015 | +0.0366 ± 0.0017 | 0.2496 ± 0.0144 | 1.55 | 3.11 | 0.95 | 0.88 | `+0.0390 (1.39)` |
| Smit-Swift Yukawa control ($`\beta = 0.0, g_{\mathrm{4f}} = 0.0`$) | 0.5 | +0.1340 ± 0.0023 | +0.0377 ± 0.0021 | 0.2429 ± 0.0083 | 1.55 | 3.11 | 0.96 | 0.88 | n/a |
| Smit-Swift Yukawa control ($`\beta = 0.0, g_{\mathrm{4f}} = 0.0`$) | 1.5 | +0.6489 ± 0.0024 | +0.0546 ± 0.0036 | 0.4340 ± 0.0333 | 1.57 | 3.14 | 0.98 | 0.87 | n/a |
| Smit-Swift Yukawa control ($`\beta = 0.0, g_{\mathrm{4f}} = 0.0`$) | 3.0 | +0.8361 ± 0.0009 | +0.0513 ± 0.0054 | 0.4777 ± 0.0388 | 1.57 | 3.14 | 0.98 | 0.86 | n/a |
| Smit-Swift Yukawa control ($`\beta = 0.0, g_{\mathrm{4f}} = 0.0`$) | ∞ | +1.0000 ± 0.0000 | +0.0552 ± 0.0018 | 0.5155 ± 0.0501 | 1.57 | 3.15 | 1.00 | 0.85 | n/a |
| Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 1.0`$) | 0.0 | −0.0001 ± 0.0013 | −0.0006 ± 0.0017 | 0.2587 ± 0.0069 | 11.89 | 16.01 | 1.00 | 0.99 | `+0.0031 (2.13)` |
| Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 1.0`$) | 0.5 | +0.1335 ± 0.0012 | +0.0051 ± 0.0016 | 0.2437 ± 0.0204 | 11.90 | 16.02 | 1.00 | 0.99 | n/a |
| Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 1.0`$) | 1.5 | +0.6467 ± 0.0015 | −0.0012 ± 0.0024 | 0.2340 ± 0.0226 | 11.89 | 16.01 | 1.00 | 0.99 | n/a |
| Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 1.0`$) | 3.0 | +0.8372 ± 0.0011 | −0.0030 ± 0.0032 | 0.2471 ± 0.0218 | 11.89 | 16.01 | 1.00 | 0.99 | n/a |
| Unfrustrated SMG ($`\beta = 0.0, g_{\mathrm{4f}} = 1.0`$) | ∞ | +1.0000 ± 0.0000 | +0.0032 ± 0.0028 | 0.2311 ± 0.0211 | 11.90 | 16.02 | 1.00 | 0.99 | n/a |
| Frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$) | 0.0 | −0.0018 ± 0.0013 | −0.0590 ± 0.0027 | 0.2554 ± 0.0223 | 11.87 | 16.00 | 1.00 | 0.81 | −0.0593 (0.10) |
| Frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$) | 0.5 | +0.1306 ± 0.0018 | −0.0565 ± 0.0019 | 0.2166 ± 0.0100 | 11.87 | 16.00 | 1.00 | 0.83 | n/a |
| Frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$) | 1.5 | +0.6506 ± 0.0013 | −0.0529 ± 0.0021 | 0.1719 ± 0.0103 | 11.87 | 16.00 | 1.00 | 0.84 | n/a |
| Frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$) | 3.0 | +0.8356 ± 0.0007 | −0.0413 ± 0.0029 | 0.1529 ± 0.0187 | 11.88 | 16.01 | 1.00 | 0.85 | n/a |
| Frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 1.0`$) | ∞ | +1.0000 ± 0.0000 | −0.0437 ± 0.0019 | 0.1342 ± 0.0098 | 11.88 | 16.01 | 1.00 | 0.85 | n/a |
| Strong frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 2.0`$) | 0.5 | +0.1325 ± 0.0024 | −0.0616 ± 0.0024 | 0.1970 ± 0.0071 | 25.51 | 31.98 | 1.00 | 0.82 | n/a |
| Strong frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 2.0`$) | 1.5 | +0.6497 ± 0.0019 | −0.0479 ± 0.0011 | 0.1779 ± 0.0139 | 25.52 | 31.98 | 1.00 | 0.84 | n/a |
| Strong frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 2.0`$) | 3.0 | +0.8362 ± 0.0004 | −0.0447 ± 0.0017 | 0.1461 ± 0.0177 | 25.52 | 31.98 | 1.00 | 0.84 | n/a |
| Strong frustrated SMG ($`\beta = -0.5, g_{\mathrm{4f}} = 2.0`$) | ∞ | +1.0000 ± 0.0000 | −0.0448 ± 0.0020 | 0.1241 ± 0.0112 | 25.52 | 31.98 | 1.00 | 0.84 | n/a |

While the bare Yukawa control ($`g_{\mathrm{4f}} = 0`$) develops positive gauge-invariant link-Higgs alignment ($`L_H = +0.0366\text{–}+0.0552`$) and doubled link-Higgs susceptibility ($`\chi_L = 0.24\text{–}0.52`$), turning on $`g_{\mathrm{4f}} \ge 1.0`$ collapses $`L_H`$ to zero (−0.003–+0.005 at $`\beta_{\mathrm{rotor}} = 0.0`$) or small negative frustrated values (−0.062–-0.041 at $`\beta_{\mathrm{rotor}} = -0.5`$), keeps $`\chi_L \le 0.26`$ completely smooth across the entire gauge coupling range, and preserves $`m_{\mathrm{mir}} = 11.87\text{–}25.52`$ and $`\Delta_{\mathrm{SMG}} = 16.00\text{–}31.98`$ with 1.00 gauge-link heat-bath acceptance.

---

## 3. Generic $`U(1)_Y`$ Hypercharge Pfaffian Phase Dispersion and Anomaly-Matched Cancellation Audit

### 3A. Exact Linear Algebra, Operator Scope, Gauge Invariance, and Vector-Like Kramers Control

Here `build4DWeylWilsonMatrix` constructs a massive (m₀ = 1.2, r = 0.5) two-component Wilson-Weyl test operator on the 4D periodic [2, 2, 1, 1] lattice (V = 4 sites) rather than massless Ginsparg-Wilson overlap fermions: its small-g₁ O(g₁) cancellation removes flat-space Polyakov-loop and holonomy phases via exact charge-conjugation oddness θ(-Y) = -θ(+Y), while $`\sum Y^3 = 0`$ cancels the O(g₁³) odd-power Taylor coefficient on pure $`U(1)_Y`$ backgrounds. Across all evaluated `2n = 16` singlet, `2n = 32` $`\mathrm{SU}(2)_L`$ doublet, `2n = 16` coupled singlet, and `2n = 32` coupled $`\mathrm{SU}(2)_L`$ doublet Majorana-Weyl skew operators (24 backgrounds per slice):
- Maximum `|2 ln|Pf(J M)| − ln|det_LU||`: 2.13 × 10⁻¹⁴
- Maximum phase discrepancy between Pf(J M)² and complex LU `det`: 7.11 × 10⁻¹⁴
- Maximum Parlett-Reid reconstruction residual $`\lVert P A P^T - L T L^T \rVert_\infty / \lVert A \rVert_\infty`$: 6.47 × 10⁻¹⁶
- Independent complex Householder QR determinant spot-check error: 4.26 × 10⁻¹⁴
- Local $`\mathrm{SU}(2)_L \times U(1)_Y`$ gauge invariance of $`\mathrm{Pf}(K_{\mathrm{Weyl}}(U))`$: 8.88 × 10⁻¹⁵
- Exact SU(2) identity factorization $`\theta_{\mathrm{doublet}}(I_2, Y) - 2 \theta_{\mathrm{singlet}}(Y)`$: 7.07 × 10⁻¹⁵
- Exact charge-conjugation oddness θ(-Y) + θ(+Y): 3.58 × 10⁻¹⁵
- Coupled `2n = 32` $`\mathrm{SU}(2)_L`$ doublet Majorana-Weyl operator (isSu2Doublet = true, coupling $`U_\mu \in \mathrm{SU}(2)_L`$ via $`(i \tau_2) U_\mu`$ with exact Kramers conjugation $`(i \tau_2) U_\mu^* (-i \tau_2) = U_\mu`$): local $`\mathrm{SU}(2)_L`$ gauge invariance 1.78 × 10⁻¹⁵, charge-conjugation oddness 0.00 × 10⁰, non-Abelian $`\mathrm{SU}(2)_L`$ link sensitivity 9.79 × 10⁻¹
- **Vector-like $`U_+ = U_-`$ Kramers-exact control** (non-block-diagonal `2n = 32` $`\mathrm{SU}(2)_L`$ doublet coupled Majorana-Weyl operator across smooth and Haar $`\mathrm{SU}(2)_L \times U(1)_Y`$ links): $`\max |\sin \arg \mathrm{Pf}| = 2.85 \times 10^{-17}`$, $`\langle \cos \theta\rangle = 1.000000000000`$, $`Var(\theta) = 7.90 \times 10^{-35}`$

### 3B. Pure $`U(1)_Y`$ Ensemble ($`U_{\mathrm{SU}}(2) = I_2`$)

The anomaly-free one-generation Standard Model $`16_L`$ multiplet ($`3 Q_L (+1/6)`$, $`3 u_R^c (-2/3)`$, $`3 d_R^c (+1/3)`$, $`1 L_L (-1/2)`$, $`1 e_R^c (+1)`$, $`1 \nu_R^c (0)`$) satisfies $`\sum Y = 0`$ and $`\sum Y^3 = 0`$, while $`\sum (6Y)^5 = +4{,}320 \neq 0`$. We compare $`16_L`$ against a pure-cubic anomalous control ($`\sum (6Y) = 0`$, $`\sum (6Y)^3 = -132`$), a linear+cubic anomalous control ($`\sum (6Y) = -12`$, $`\sum (6Y)^3 = -432`$), and a single non-block-diagonal `2n = 16` singlet coupled Majorana-Weyl $`U_+ \neq U_-`$ operator (isSu2Doublet = false, 6Y = 6):

| Coupling ($`U_{\mathrm{SU}}(2) = I_2`$) | $`16_L`$ $`\langle \cos \theta\rangle`$ | $`16_L`$ Var(θ) | $`16_L`$ RMS | CubicAnom $`\langle \cos \theta\rangle`$ | CubicAnom RMS | LinAnom $`\langle \cos \theta\rangle`$ | LinAnom RMS | Coupled (`2n=16`) $`\langle \cos \theta\rangle`$ | Coupled (`2n=16`) RMS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Smooth g₁ = 0.03 | 1.000000 | 1.48 × 10⁻¹⁰ | 1.22 × 10⁻⁵ | 1.000000 | 3.53 × 10⁻⁴ | 0.987349 | 1.59 × 10⁻¹ | 0.993074 | 1.18 × 10⁻¹ |
| Smooth g₁ = 0.08 | 0.999999 | 2.34 × 10⁻⁶ | 1.53 × 10⁻³ | 0.999980 | 6.33 × 10⁻³ | 0.911418 | 4.26 × 10⁻¹ | 0.965105 | 2.65 × 10⁻¹ |
| Smooth g₁ = 0.16 | 0.999437 | 1.12 × 10⁻³ | 3.36 × 10⁻² | 0.999001 | 4.47 × 10⁻² | 0.699905 | 8.05 × 10⁻¹ | 0.941727 | 3.44 × 10⁻¹ |
| Smooth g₁ = 0.32 | 0.981679 | 3.43 × 10⁻² | 1.92 × 10⁻¹ | 0.929302 | 3.83 × 10⁻¹ | 0.663503 | 8.66 × 10⁻¹ | 0.975763 | 2.21 × 10⁻¹ |
| Smooth g₁ = 0.64 | **0.097089** | **3.16 × 10⁰** | **1.78 × 10⁰** | −0.080813 | 1.95 × 10⁰ | 0.071950 | 1.85 × 10⁰ | 0.994597 | 1.04 × 10⁻¹ |
| Rough Haar U(1) | **0.557195** | **1.19 × 10⁰** | **1.10 × 10⁰** | 0.588039 | 1.03 × 10⁰ | 0.550871 | 1.10 × 10⁰ | 0.998021 | 6.29 × 10⁻² |

Measured small-g₁ (0.03 → 0.08) RMS phase log-log scaling exponents match perturbation theory cleanly:
- Anomaly-free SM $`16_L`$ (pure $`U(1)_Y`$): **4.93** (theoretical 5, both O(g₁) and O(g₁³) cancel)
- Pure-cubic anomalous control ($`\sum Y = 0, \sum Y^3 \neq 0`$): **2.94** (theoretical 3, only O(g₁) cancels)
- Linear+cubic anomalous control ($`\sum Y \neq 0`$): **1.00** (theoretical 1, neither cancels)

### 3C. Realistic $`\mathrm{SU}(2)_L \times U(1)_Y`$ Ensemble (Fluctuating Non-Abelian $`\mathrm{SU}(2)_L`$ Plus $`U(1)_Y`$)

When realistic non-Abelian $`\mathrm{SU}(2)_L`$ fluctuations (width = 0.45) dress $`Q_L`$ and $`L_L`$ while leaving singlets $`u_R^c, d_R^c, e_R^c`$ neutral under $`\mathrm{SU}(2)_L`$, both $`\sum_{\mathrm{doublets}} Y = 0`$ ($`\mathrm{SU}(2)_L^2 U(1)_Y`$ mixed anomaly) and $`\sum_{\mathrm{singlets}} Y = 0`$ continue to cancel the entire O(g₁) linear phase. However, because $`\sum_{\mathrm{doublets}} (6Y)^3 = -48`$ and $`\sum_{\mathrm{singlets}} (6Y)^3 = +48`$ cancel only in their sum, non-topological finite-lattice $`\mathrm{SU}(2)_L`$ curvature differences between doublets and singlets prevent exact lattice cancellation at O(g₁³). Here the `Coupled` column evaluates the genuine `2n = 32` $`\mathrm{SU}(2)_L`$ doublet Majorana-Weyl operator (isSu2Doublet = true, 6Y = 6) coupled directly to `background.su2Links`:

| Coupling ($`\mathrm{SU}(2)_L \times U(1)_Y`$) | $`16_L`$ $`\langle \cos \theta\rangle`$ | $`16_L`$ Var(θ) | $`16_L`$ RMS | CubicAnom $`\langle \cos \theta\rangle`$ | CubicAnom RMS | LinAnom $`\langle \cos \theta\rangle`$ | LinAnom RMS | Coupled (`2n=32`) $`\langle \cos \theta\rangle`$ | Coupled (`2n=32`) RMS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Smooth g₁ = 0.03 | 1.000000 | 3.33 × 10⁻⁸ | 1.86 × 10⁻⁴ | 1.000000 | 2.64 × 10⁻⁴ | 0.990932 | 1.35 × 10⁻¹ | 0.979924 | 2.01 × 10⁻¹ |
| Smooth g₁ = 0.08 | 0.999994 | 1.07 × 10⁻⁵ | 3.36 × 10⁻³ | 0.999988 | 4.90 × 10⁻³ | 0.937462 | 3.57 × 10⁻¹ | 0.922158 | 4.01 × 10⁻¹ |
| Smooth g₁ = 0.16 | 0.999681 | 5.30 × 10⁻⁴ | 2.52 × 10⁻² | 0.999341 | 3.63 × 10⁻² | 0.781398 | 6.82 × 10⁻¹ | 0.891818 | 4.73 × 10⁻¹ |
| Smooth g₁ = 0.32 | 0.984914 | 2.06 × 10⁻² | 1.74 × 10⁻¹ | 0.971316 | 2.42 × 10⁻¹ | 0.598802 | 9.43 × 10⁻¹ | 0.951002 | 3.15 × 10⁻¹ |
| Smooth g₁ = 0.64 | **0.665970** | **7.65 × 10⁻¹** | **8.94 × 10⁻¹** | 0.507108 | 1.10 × 10⁰ | 0.490556 | 1.13 × 10⁰ | 0.989396 | 1.46 × 10⁻¹ |
| Rough Haar U(1) | **0.578771** | **1.05 × 10⁰** | **1.03 × 10⁰** | 0.703727 | 8.18 × 10⁻¹ | 0.627353 | 9.67 × 10⁻¹ | 0.993823 | 1.11 × 10⁻¹ |

The measured small-g₁ (0.03 → 0.08) RMS phase scaling exponent of anomaly-free $`16_L`$ in realistic $`\mathrm{SU}(2)_L \times U(1)_Y`$ backgrounds is **2.95** (matching O(g₁³) theory, with $`\mathrm{RMS} = 1.86 \times 10^{-4}`$ at g₁ = 0.03, 15× larger than pure $`U(1)_Y`$ 1.22 × 10⁻⁵ yet 725× smaller than linear-anomalous 1.35 × 10⁻¹). On strong smooth (g₁ = 0.64) and rough Haar U(1) links, however, non-universal lattice phase dispersion collapses $`\langle \cos \theta\rangle`$ to 0.666 and 0.579 (Var(θ) = 0.765 and 1.05).

---

## 4. Does Not Prove and Open Boundaries

1. **Warped radial plaquettes versus congruent 5D {3, 3, 3, 4, 3} hyperbolic lattice dynamics:** Part 1 proves both analytically and via explicit 1,093-node heat-bath MC that pure free-leaf isometric radial trees with $`\beta_{\mathrm{rad}}(y) = \beta_{\mathrm{UV}} w^y`$ stay Haar-disordered independent of b, and that horizontal horosphere rigidity $`\beta_{\mathrm{horiz}} > \beta_{\mathrm{horiz},c}`$ orders the IR horosphere holonomy $`W_{\mathrm{IR}}(6)`$ (0 → 0.975) while leaving exponentially warped radial plaquettes ($`\beta_{\mathrm{rad}}(5) = 0.0722`$) locally disordered ($`1 - u_{\mathrm{rad}}(5) = 0.965`$). Fully ordering bulk radial plaquettes requires congruent unwarped hyperbolic 2-cells ($`1 - u_{\mathrm{rad}}(5) = 0.090`$ at $`\beta_{\mathrm{cell}} = 8.88`$). Extending this finite-depth $`T_b(L_5) \times S^1_2`$ horosphere model to a full 5D {3, 3, 3, 4, 3} lattice gauge simulation with dynamical 4D boundary chiral fermions and continuum scaling (a → 0) remains an open boundary.
2. **Pair-factorized Spin(7) fermion free energy versus full 2⁽⁴ᴺ⁾ many-body fermion diagonalization and V₄ → ∞ limit:** Part 2 extends the frustrated D₄ Spin(7) SMG phase map from N = 8 to genuine periodic 4D D₄ sublattices up to N = 32, exposes the antiferromagnetic Néel boundary at $`\beta_{\mathrm{rotor}} \le -2.0`$, and proves that the paramagnetic SMG window survives dynamical $`\mathrm{SU}(2)_L`$ gauge fluctuations on N = 16 (96 links, 256 triangles). Nevertheless, the fermion weight remains pair-factorized over exact 256-state two-site Spin(7) clusters (reporting bond-averaged gap proxies rather than full 2⁽⁴ᴺ⁾-state many-body spectra), and confirming absence of a weak first-order transition or hidden broken symmetry at N ≫ 32 with dynamical $`\mathrm{SU}(2)_L`$ and unquenched many-body fermions remains an open boundary.
3. **Persistent generic $`U(1)_Y`$ hypercharge Pfaffian phase obstruction:** Part 3 verifies exact Kramers reality (Im Pf = 0 to 2.85 × 10⁻¹⁷) for vector-like $`U_+ = U_-`$ `2n = 32` $`\mathrm{SU}(2)_L`$ doublet operators and demonstrates dramatic perturbative suppression (O(g₁⁵) in pure $`U(1)_Y`$, O(g₁³) in $`\mathrm{SU}(2)_L \times U(1)_Y`$) for anomaly-free $`16_L`$. It candidly confirms that anomaly cancellation alone does not remove the complex Pfaffian phase on generic finite-lattice $`U(1)_Y`$ gauge backgrounds: rough Haar U(1) links reduce $`\langle \cos \theta\rangle`$ to 0.557 (pure U(1)) and 0.579 ($`\mathrm{SU}(2)_L \times U(1)_Y`$), and smooth g₁ = 0.64 reduces $`\langle \cos \theta\rangle`$ to 0.097 and 0.666. Constructing a local, sign-problem-free, non-perturbative 4D lattice formulation of chiral $`U(1)_Y`$ gauge theory (such as a Lüscher admissibility-bounded measure with verified trivial measure-term phase cohomology in infinite volume) remains an open mathematical physics problem.
