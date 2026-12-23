# Non-Hierarchical 5D $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Lattice Monte Carlo on Flat $`D_4 \times \mathbb{Z}`$, $`\mathbb{Z}^5`$, and Curved $`\{3, 3, 3, 4, 3\}`$ Orthoplex Complexes

This study directly tests the non-hierarchical 5D non-Abelian lattice gauge phase diagram beyond the hierarchical Migdal-Kadanoff approximation in [fractal-d4-hurwitz-blocking-and-branching-su3-rg.md](fractal-d4-hurwitz-blocking-and-branching-su3-rg.md). Using deterministic `SplitMix32`-seeded 53-bit `xoshiro128++` Creutz/Kennedy-Pendleton heatbath, exact microcanonical over-relaxation, fundamental-adjoint Metropolis, and 3-subgroup Cabibbo-Marinari $`\mathrm{SU}(3)`$ sweeps with zero external dependencies, we measure hot-start versus cold-start hysteresis, plaquette susceptibilities, and 4D horosphere Wilson-loop Creutz ratios across flat periodic 5D lattices ($`\mathbb{Z}^5`$ and $`D_4 \times \mathbb{Z}`$), closed boundary-free congruence quotients of the 5D hyperbolic honeycomb $`\{3, 3, 3, 4, 3\}`$ ($`Q_2`$, $`V_4`$, and a 4-fold $`H^1`$ cover $`V_4^{(4)}`$), open $`\{3, 3, 3, 4, 3\}`$ dual balls $`B_2`$ (under both free and cold-fixed boundaries), an embedded closed 4D $`\{3, 4, 3, 4\}`$ quotient, and a non-hierarchical branching $`D_4`$ horosphere star control.

All simulation engines, exact $`\mathrm{GL}(6, \mathbb{Z})`$ Coxeter builders, $`\mathrm{GF}(2)`$ cohomology cover solvers, and fail-closed verification checks live in [code/physics/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts](../code/physics/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts) and execute locally via [test/experiment/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts](../test/experiment/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts):

```sh
node --experimental-strip-types test/experiment/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts
```

The complete suite runs in $`24.26 s`$ with 0 failures and passes strict TypeScript typechecking (`--strict --noUncheckedIndexedAccess`).

---

## Executive Verdict

| Investigation | Exact Non-Hierarchical Quantitative Result | Honest Scientific Verdict |
| :--- | :--- | :--- |
| **1. Flat 5D $`\mathbb{Z}^5`$ & $`D_4 \times \mathbb{Z}`$ Benchmarks ($`\mathrm{SU}(2)`$)** | $`\mathbb{Z}^5`$ ($`L = 4`$, $`z_{\mathrm{plaq}} = 8`$ squares, $`\rho_B = 2.499`$): sharp first-order hysteresis at $`\beta = 1.64`$ (`0.5242 / 0.4397`, $`\Delta P = +0.0844`$) and 1.68 ($`\Delta P = +0.0697`$). $`D_4 \times \mathbb{Z}`$ equal-$`\beta`$ ($`L_4 = 4, L_5 = 4`$, $`\rho_B = 3.666`$): sharp first-order jump at $`\beta = 1.00`$ ($`\Delta P_4 = +0.1114`$, $`\Delta P_5 = +0.1369`$, 4D Creutz $`\chi(2,2)`$ drops $`0.5631 \to 0.0535 \to 0.000`$). Continuum-matched $`D_4 \times \mathbb{Z}`$ ($`\beta_5 = \beta_4 / 3`$): first-order layer decoupling at $`\beta_4 = 1.30`$ ($`\Delta P_5 = +0.0612`$) | **EXACT FLAT 5D BENCHMARK REPRODUCED.** Reproduces textbook 5D $`\mathbb{Z}^5`$ $`\mathrm{SU}(2)`$ bulk hysteresis ($`\beta_c \approx 1.64\text{–}1.68`$) and establishes exact flat $`D_4 \times \mathbb{Z}`$ non-hierarchical baselines ($`\beta_c \approx 1.00`$ equal-$`\beta`$, $`\beta_{4,c} \approx 1.30`$ isotropic continuum-matched) |
| **2. Anisotropic Fu-Nielsen Layer Phase ($`D_4 \times \mathbb{Z}`$, $`\mathrm{SU}(2)`$)** | Fixed $`\beta_5 = 0.00`$ (decoupled 4D $`D_4`$): smooth crossover across $`\beta_4 \in [1.20, 1.60]`$ ($`\vert \Delta P_4\vert \le 0.0036`$). Fixed $`\beta_5 = 0.20`$: genuine 4D-layered phase ($`P_4`$ rises smoothly $`0.349 \to 0.632`$ with $`\vert \Delta P_4\vert \le 0.0084`$ while $`P_5 = 0.055\text{–}0.064`$ stays confined). Fixed $`\beta_5 = 0.50`$: 5D first-order hysteresis reappears at $`\beta_4 = 1.26`$ ($`\Delta P_4 = +0.0597`$, $`\Delta P_5 = +0.1234`$) | **CONFIRMS 4D FU-NIELSEN LAYERED REGIME ON $`D_4 \times \mathbb{Z}`$.** Weakening $`\beta_5`$ below 0.20 eliminates the 5D bulk first-order jump and isolates smooth 4D $`D_4`$ layers |
| **3. Fundamental-Adjoint Plane $`(\beta_F, \beta_A)`$ ($`D_4 \times \mathbb{Z}`$, $`\mathrm{SU}(2)`$)** | Positive $`\beta_A = +0.3`$ strengthens the jump ($`\Delta P = +0.2508`$ at $`\beta_F = 0.82`$) versus pure Wilson $`\beta_A = 0.0`$ ($`\Delta P = +0.1472`$ at $`\beta_F = 1.00`$). Negative $`\beta_A`$ shifts the transition upward and cuts peak hysteresis monotonically ($`\beta_A = -0.4`$: $`+0.0791`$ at 1.22, $`\beta_A = -0.8`$: $`+0.0519`$ at 1.40, $`\beta_A = -1.2`$: $`+0.0427`$ at 1.75) | **NEGATIVE $`\beta_A`$ WEAKENS BUT DOES NOT ELIMINATE HYSTERESIS TO $`\beta_A = -1.2`$.** Peak jump drops $`3.45\times`$ from 0.147 to 0.043, while a residual gap remains at $`\beta_A = -1.2`$ (consistent with published 5D $`\mathbb{Z}^5`$ studies) |
| **4. Curved $`\{3, 3, 3, 4, 3\}`$ Dual 2-Complex ($`\mathrm{SU}(2)`$)** | Every dual link (4-simplex facet) touches only **$`z_{\mathrm{plaq}} = 5`$ ridge triangles** (80 per cell, vertex degree 32), giving exact Bianchi redundancy **$`\rho_B = (80 / 3) / 15 = 16 / 9 = 1.7778 < 2`$**. Closed manifolds $`Q_2`$ (48 cells), $`V_4`$ (96 cells, $`\dim H^1(V_4, \mathbb{Z}_2) = 16`$), and 4-fold cover $`V_4^{(4)}`$ (384 cells, 10,240 triangles) all exhibit a **persistent first-order bulk transition at $`\beta_c \approx 2.84\text{–}2.98`$** ($`\Delta P = +0.0566`$ on $`V_4`$, $`+0.0515`$ on $`V_4^{(4)}`$, $`+0.0774`$ on $`Q_2`$), with horosphere loop Creutz ratio dropping $`0.7665 \to 0.0837`$ | **NEGATIVE CONTROL AGAINST NAIVE HIERARCHICAL MK ON THE BARE DUAL COMPLEX.** Non-hierarchical $`\mathrm{SU}(2)`$ on bare dual $`\{3, 3, 3, 4, 3\}`$ shifts $`\beta_c`$ **UPWARD** (2.86 vs 1.00 on equal-$`\beta`$ $`D_4 \times \mathbb{Z}`$ and 1.64 on $`\mathbb{Z}^5`$), opposite to hierarchical MK's downward shift, and retains a first-order jump |
| **5. Matched-$`z_{\mathrm{plaq}} = 8`$ Control ($`\{3, 4, 3, 4\}`$) & Branching $`D_4`$ Star** | Closed embedded 4D $`\{3, 4, 3, 4\}`$ (90 cells, $`z_{\mathrm{plaq}} = 8`$ squares, $`\rho_B = 2.180`$) is confined at $`\mathbb{Z}^5`$'s $`\beta = 1.64`$ ($`P = 0.387`$) and jumps first-order at $`\beta \approx 2.45\text{–}2.52`$ ($`\Delta P = +0.0788`$). Conversely, a non-hierarchical branching $`D_4`$ horosphere star ($`B = 4`$ daughter $`D_4`$ slices sharing 1 IR $`D_4`$ slice, $`z_{\mathrm{IR}} = 12`$ vs 9 for $`B = 1`$) deconfines the IR slice at $`\beta = 1.05`$ ($`P_{\mathrm{IR}} = 0.5735`$ vs 0.3457 at $`B = 1`$) | **IDENTIFIES THE EXACT NON-HIERARCHICAL MECHANISM.** Hyperbolic vertex branching ($`z_V = 32`$) does not lower $`\beta_c`$ by itself for 1-form gauge fields because gauge invariance leaves `15 \|V\|` physical links constrained by only $`z_{\mathrm{plaq}} = 5`$ triangles ($`\rho_B = 1.778`$). Non-hierarchical branching lowers $`\beta_c`$ only when transverse branching genuinely increases `z_plaq` on shared coarse links |
| **6. Non-Hierarchical $`\mathrm{SU}(3)`$ Cabibbo-Marinari Spot-Check** | Flat $`D_4 \times \mathbb{Z}`$ equal-$`\beta`$ jumps first-order at $`\beta = 2.82`$ ($`\Delta P_4 = +0.0730`$), continuum-matched at $`\beta_4 = 3.60`$ ($`\Delta P_5 = +0.2100`$). Closed $`\{3, 3, 3, 4, 3\}`$ $`V_4`$ ($`z_{\mathrm{plaq}} = 5`$) is **deeply confined** at hierarchical MK's $`\beta = 1.66`$ ($`P = 0.1054`$), 2.50 (0.1665), 4.80 (0.3417), and 6.00 (0.4344), and transitions first-order only at **$`\beta_c \approx 7.20\text{–}7.60`$** ($`\Delta P = +0.0889`$ at 7.20, $`+0.0680`$ at 7.60). Open $`B_2`$ (free boundary, 70.4% boundary links) stays confined through 6.00 and smears the jump (0.567 at 7.60) | **DECISIVELY SEPARATES BARE DUAL $`\{3, 3, 3, 4, 3\}`$ FROM HIERARCHICAL MK.** Real non-hierarchical $`\mathrm{SU}(3)`$ on the bare dual $`\{3, 3, 3, 4, 3\}`$ 2-complex gives $`\beta_c \approx 7.45`$, which is $`2.6\times`$ higher than equal-$`\beta`$ flat $`D_4 \times \mathbb{Z}`$ (2.82) and $`4.5\times\text{–}7.1\times`$ higher than hierarchical MK (`1.045–1.66`) |

---

## 1. Exact Engine Verification (Fail-Closed)

Before any phase-diagram measurement, six algebraic and statistical invariants execute fail-closed on the closed $`V_4`$ $`\{3, 3, 3, 4, 3\}`$ complex:

| Verification Check | Measured Value | Exact Target / Bound | Status |
| :--- | :---: | :---: | :---: |
| Bit-reproducibility across repeated `SplitMix32/xoshiro128++` runs | `true` (0 bit diffs) | exact bit identity | PASS |
| Hybrid Creutz + Kennedy-Pendleton $`\mathrm{SU}(2)`$ heatbath vs exact $`I_2(\alpha) / I_1(\alpha)`$ (24,000 samples, $`\alpha \in \{0.5, 1.5, 4.0\}`$) | $`\max \vert Z\vert = 1.92`$ | $`< 4.5`$ | PASS |
| Single-plaquette $`\mathrm{SU}(2)`$ fundamental-adjoint Metropolis at $`(\beta_F, \beta_A) = (1.5, -0.8)`$ vs 64-pt Gauss-Legendre | 0.27206 vs 0.27389 ($`\vert Z\vert = 0.45`$) | $`< 4.5`$ | PASS |
| Local $`\mathrm{SU}(2)`$ gauge invariance ($`\Delta S`$, $`\Delta P`$) and over-relaxation action drift on $`V_4`$ | $`\Delta S = 0.00`$, $`\Delta P = 1.11 \times 10^{-16}`$, $`OR = 5.46 \times 10^{-12}`$ | $`< 10^{-10}`$, $`< 10^{-12}`$, $`< 10^{-10}`$ | PASS |
| $`\mathrm{SU}(3)`$ unitarity $`\lVert U^{\dagger}U - I \rVert_\infty`$, $`\vert \det U - 1\vert`$, gauge invariance $`\Delta S`$, and over-relaxation drift on $`V_4`$ | $`6.66 \times 10^{-16}`$, $`6.67 \times 10^{-16}`$, $`7.28 \times 10^{-12}`$, 0.00 | $`< 10^{-13}`$, $`< 10^{-13}`$, $`< 10^{-9}`$, $`< 10^{-9}`$ | PASS |
| Weak-coupling equipartition on $`V_4`$ ($`\beta = 20`$): $`\langle1 - P\rangle / [3 / (2 \beta \rho_B)]`$ | 1.0019 | $`1.00 \pm 0.05`$ | PASS |

---

## 2. Exact $`\{3, 3, 3, 4, 3\}`$ Dual 2-Complex Geometry and Bianchi Redundancy Law

In the 5D hyperbolic honeycomb $`\{3, 3, 3, 4, 3\}`$ constructed in $`\mathrm{GL}(6, \mathbb{Z})`$ (Gram matrix $`G_v`$ of determinant $`-4`$, signature $`(5, 1)`$), each finite-volume ideal 5-orthoplex cell has stabilizer $`W(B_5)`$ of order 3,840, 32 4-simplex facets, and 80 tetrahedral 3-simplex ridges (exact pairs of facet normals with $`\langle n_a, n_b\rangle = +2`$). Because the final Schläfli entry is 3 ($`(s_4 s_5)^3 = 1`$), **exactly 3 cells meet around every 3-simplex ridge**, making the dual 2-skeleton purely triangular. Because each 4-simplex facet contains 5 tetrahedral ridges, **every dual link touches exactly $`z_{\mathrm{plaq}} = 5`$ ridge triangles**.

For any connected gauge 2-complex `(V, E, F)`, fixing a maximal spanning tree ($`|V| - 1`$ links set to `I`) leaves $`N_{\mathrm{dof}} = |E| - |V| + 1`$ physical link variables constrained by $`|F|`$ plaquettes. The resulting **Bianchi over-determination ratio** is:

$$\rho_{\text{Bianchi}} \equiv \frac{|F|}{|E| - |V| + 1}$$

For the infinite dual $`\{3, 3, 3, 4, 3\}`$ complex, $`|E| = 16 |V|`$ and $`|F| = (80 / 3) |V|`$, giving:

$$\rho_{\text{Bianchi}}(\{3, 3, 3, 4, 3\}) = \frac{80 / 3}{15} = \frac{16}{9} = 1.7778 < 2.000$$

This explains from first principles why non-hierarchical 1-form gauge theory behaves oppositely to 0-form spin models on bare dual $`\{3, 3, 3, 4, 3\}`$: raising the vertex degree to $`z_V = 32`$ creates `15 |V|` independent link variables while providing only $`z_{\mathrm{plaq}} = 5`$ triangles per link ($`\rho_B = 1.778`$), making the complex **less** over-constrained per physical link than flat 5D $`\mathbb{Z}^5`$ ($`\rho_B = 2.500`$) and flat 5D $`D_4 \times \mathbb{Z}`$ ($`\rho_B = 3.666`$).

| 2-Complex | $`\vert V\vert`$ | $`\vert E\vert`$ | $`\vert F\vert`$ | Mean $`z_V`$ | Mean `z_plaq` | $`\rho_{\mathrm{Bianchi}}`$ | $`\mathrm{SU}(2)`$ $`\beta_c`$ (Non-Hier) | $`\mathrm{SU}(3)`$ $`\beta_c`$ (Non-Hier) |
| :--- | ---: | ---: | ---: | :---: | :---: | :---: | :---: | :---: |
| **Flat 5D $`D_4 \times \mathbb{Z}`$ ($`L_4 = 4, L_5 = 4`$)** | 512 | 6,656 | 22,528 | 26.0 | 11.08 | 3.666 | 1.00 (eq-$`\beta`$) / 1.30 ($`\beta_5=\beta_4/3`$) | 2.82 (eq-$`\beta`$) / 3.60 ($`\beta_5=\beta_4/3`$) |
| **Branching $`D_4`$ Star ($`B = 4`$, $`z_{\mathrm{IR}} = 12`$)** | 640 | 8,192 | 26,624 | 25.6 | 10.50 | 3.525 | $`\approx 0.99`$ (IR slice) | not scanned |
| **Branching $`D_4`$ Star ($`B = 1`$, $`z_{\mathrm{IR}} = 9`$)** | 256 | 3,200 | 9,728 | 25.0 | 9.60 | 3.303 | $`\approx 1.12`$ (IR slice) | not scanned |
| **Flat 5D $`\mathbb{Z}^5`$ ($`L = 4`$)** | 1,024 | 5,120 | 10,240 | 10.0 | 8.00 | 2.499 | `1.64–1.68` | `4.35–4.42` (prior benchmark) |
| **Closed 4D $`\{3, 4, 3, 4\}`$ Mod-3 ($`z = 8`$ sq)** | 90 | 1,080 | 2,160 | 24.0 | 8.00 | 2.180 | `2.45–2.52` | not scanned |
| **Closed $`\{3, 3, 3, 4, 3\}`$ $`Q_2`$ (mod 2 frame)** | 48 | 768 | 1,280 | 32.0 | 5.00 | 1.775 | `2.92–3.10` | not scanned |
| **Closed $`\{3, 3, 3, 4, 3\}`$ $`V_4`$ (mod 4 vec)** | 96 | 1,536 | 2,560 | 32.0 | 5.00 | 1.777 | **`2.84–2.88`** | **`7.20–7.60`** |
| **Closed $`\{3, 3, 3, 4, 3\}`$ $`V_4^{(4)}`$ ($`H^1`$ cover)** | 384 | 6,144 | 10,240 | 32.0 | 5.00 | 1.777 | **`2.84–2.98`** | not scanned |
| **Open $`\{3, 3, 3, 4, 3\}`$ Ball $`B_2`$ (free bdry)** | 625 | 3,184 | 3,120 | 10.2 | 2.94 | 1.219 | smeared (70.4% bdry links) | smeared (70.4% bdry links) |

Exact $`\mathrm{GF}(2)`$ cohomology on $`V_4`$ (96 cells, 1,536 links, 2,560 ridge triangles) establishes $`\dim H^1(V_4, \mathbb{Z}_2) = 16`$ independent flat $`\mathbb{Z}_2`$ cocycles vanishing on all 2,560 ridge triangles. Selecting the optimal pair of flat cocycles constructs the exact boundary-free 4-fold covering manifold $`V_4^{(4)}`$ (384 cells, 6,144 links, 10,240 ridge triangles, exact $`z_{\mathrm{plaq}} = 5.00`$ everywhere), providing a $`4\times`$ volume finite-size verification of the curved $`\{3, 3, 3, 4, 3\}`$ transition.

---

## 3. Flat 5D $`\mathrm{SU}(2)`$ Phase Diagram: Bulk Hysteresis, Fu-Nielsen Layers, and Fundamental-Adjoint Plane

### 3A. Periodic $`\mathbb{Z}^5`$ ($`L = 4`$) vs Periodic $`D_4 \times \mathbb{Z}`$ ($`L_4 = 4, L_5 = 4`$)

| Lattice & Coupling Regime | $`\beta`$ (or $`\beta_4`$) | $`\beta_5`$ | $`\langle P_4\rangle`$ Cold / Hot ($`\Delta P_4`$) | $`\langle P_5\rangle`$ Cold / Hot ($`\Delta P_5`$) | Phase Regime |
| :--- | :---: | :---: | :---: | :---: | :--- |
| $`\mathbb{Z}^5`$ ($`L = 4`$) | 1.55 | 1.55 | `0.4010 / 0.3955` ($`+0.0055`$) | `0.4001 / 0.3984` ($`+0.0018`$) | Confined |
| **$`\mathbb{Z}^5`$ ($`L = 4`$)** | **1.64** | **1.64** | **`0.5242 / 0.4397` ($`+0.0844`$)** | **`0.5228 / 0.4412` ($`+0.0816`$)** | **1st-Order Hysteresis** |
| **$`\mathbb{Z}^5`$ ($`L = 4`$)** | **1.68** | **1.68** | **`0.5514 / 0.4816` ($`+0.0697`$)** | **`0.5523 / 0.4826` ($`+0.0697`$)** | **1st-Order Hysteresis** |
| $`\mathbb{Z}^5`$ ($`L = 4`$) | 1.80 | 1.80 | `0.6049 / 0.5985` ($`+0.0065`$) | `0.6061 / 0.6003` ($`+0.0059`$) | Coulomb |
| $`D_4 \times \mathbb{Z}`$ equal-$`\beta`$ | 0.92 | 0.92 | `0.2826 / 0.2840` ($`-0.0014`$) | `0.2595 / 0.2624` ($`-0.0029`$) | Confined |
| **$`D_4 \times \mathbb{Z}`$ equal-$`\beta`$** | **1.00** | **1.00** | **`0.4698 / 0.3584` ($`+0.1114`$)** | **`0.4776 / 0.3407` ($`+0.1369`$)** | **1st-Order Hysteresis** |
| $`D_4 \times \mathbb{Z}`$ equal-$`\beta`$ | 1.06 | 1.06 | `0.5246 / 0.5205` ($`+0.0041`$) | `0.5388 / 0.5365` ($`+0.0023`$) | Coulomb |
| $`D_4 \times \mathbb{Z}`$ cont ($`\beta_5 = \beta_4/3`$) | 1.15 | 0.38 | `0.3758 / 0.3746` ($`+0.0012`$) | `0.1090 / 0.1103` ($`-0.0014`$) | Confined |
| **$`D_4 \times \mathbb{Z}`$ cont ($`\beta_5 = \beta_4/3`$)** | **1.30** | **0.43** | **`0.5237 / 0.5020` ($`+0.0217`$)** | **`0.2317 / 0.1704` ($`+0.0612`$)** | **1st-Order Layer Decoupling** |
| $`D_4 \times \mathbb{Z}`$ cont ($`\beta_5 = \beta_4/3`$) | 1.40 | 0.47 | `0.5908 / 0.5887` ($`+0.0021`$) | `0.3520 / 0.3534` ($`-0.0014`$) | Coulomb |

On the 4D $`D_4`$ slice of equal-$`\beta`$ $`D_4 \times \mathbb{Z}`$, exact 60-degree rhombic Wilson loops confirm the confining-to-Coulomb drop across $`\beta = 1.00`$: at $`\beta = 0.80`$, $`W(1,1) = 0.0526`$ and $`W(2,2)`$ drops below noise, at $`\beta = 1.00`$ the Creutz ratio is $`\chi(2,2) = 0.5631`$, and by $`\beta = 1.20`$ and 1.60 it drops to 0.0535 and $`-0.0003`$ (perimeter/Coulomb scaling).

### 3B. Anisotropic Fu-Nielsen Layer Phase ($`D_4 \times \mathbb{Z}`$, $`L_4 = 4, L_5 = 3`$)

- **$`\beta_5 = 0.00`$ (decoupled 4D $`D_4`$):** $`P_4`$ crosses smoothly across $`\beta_4 = 1.20, 1.35, 1.45, 1.60`$ ($`0.403 \to 0.524 \to 0.580 \to 0.630`$) with $`|\Delta P_4| \le 0.0036`$ and $`P_5 = 0.000`$.
- **$`\beta_5 = 0.20`$ (4D-layered Fu-Nielsen regime):** $`P_4`$ crosses smoothly from 0.349 ($`\beta_4 = 1.10`$) through 0.484 (1.30) to 0.632 (1.60) with zero first-order hysteresis ($`|\Delta P_4| \le 0.0084`$), while $`P_5`$ remains pinned at strong coupling (`0.055–0.063`, close to $`\beta_5 / 4 = 0.050`$).
- **$`\beta_5 = 0.50`$ (5D bulk coupling restored):** A sharp first-order transition turns back on at $`\beta_4 = 1.26`$ with $`P_4 = 0.5259 / 0.4662`$ ($`\Delta P_4 = +0.0597`$) and $`P_5 = 0.3114 / 0.1880`$ ($`\Delta P_5 = +0.1234`$).

### 3C. Fundamental-Adjoint Plane $`(\beta_F, \beta_A)`$ on Flat $`D_4 \times \mathbb{Z}`$ ($`L_4 = 4, L_5 = 3`$)

With $`S = -\sum_p [\beta_F P_p + \beta_A (4 P_p^2 - 1) / 3]`$, negative $`\beta_A`$ suppresses the double-well attraction toward $`P = \pm1`$ ($`\mathbb{Z}_2`$ center vortices and monopoles):

| $`\beta_A`$ | Peak Transition $`\beta_F`$ | Peak $`\langle P\rangle`$ Cold / Hot | Peak Hysteresis $`\Delta P_{\mathrm{max}}`$ | Ratio vs $`\beta_A = 0`$ |
| :---: | :---: | :---: | :---: | :---: |
| $`+0.3`$ | 0.82 | `0.534 / 0.283` | $`+0.2508`$ | $`1.70\times`$ (stronger 1st-order) |
| 0.0 | 1.00 | `0.473 / 0.326` | $`+0.1472`$ | $`1.00\times`$ (pure Wilson) |
| $`-0.4`$ | 1.22 | `0.427 / 0.348` | $`+0.0791`$ | $`0.54\times`$ (weakened) |
| $`-0.8`$ | 1.40 | `0.383 / 0.331` | $`+0.0519`$ | $`0.35\times`$ (weakened) |
| $`-1.2`$ | 1.75 | `0.409 / 0.367` | $`+0.0427`$ | $`0.29\times`$ (weakened, residual gap persists) |

Negative $`\beta_A`$ monotonically reduces the hysteresis amplitude by $`3.45\times`$ between $`\beta_A = 0`$ and $`-1.2`$, while a finite residual gap (`~0.04`, part physical metastability and part slower Metropolis autocorrelation near the weakened transition) remains at $`\beta_A = -1.2`$. Establishing whether a true second-order critical endpoint occurs at still more negative $`\beta_A`$ requires larger volumes and multicanonical reweighting.

---

## 4. Curved $`\{3, 3, 3, 4, 3\}`$ Dual 2-Complexes, Open-Ball Boundary Bias, and Positive Controls ($`\mathrm{SU}(2)`$)

### 4A. Closed Congruence Manifolds ($`Q_2`$, $`V_4`$, $`V_4^{(4)}`$) vs Open Hyperbolic Ball $`B_2`$

| $`\beta`$ | Closed $`Q_2`$ (48 cells) | Closed $`V_4`$ (96 cells) | Closed $`V_4^{(4)}`$ (384 cells) | Open $`B_2`$ Free (`P_bulk` / `P_bdry`) | Open $`B_2`$ Cold-Fixed (`P_bulk` / `P_bdry`) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 1.00 | `0.2398 / 0.2402` | `0.2384 / 0.2448` | n/a | `0.2616 / 0.2286` (0.240) | `0.2319 / 0.2774` (0.521) |
| 2.00 | `0.4395 / 0.4368` | 0.442 ($`1.6\to2.2`$: $`0.368\to0.478`$) | n/a | `0.4347 / 0.4542` (0.436) | **`0.4919 / 0.5257` (0.767)** |
| 2.70 | `0.5525 / 0.5569` | `0.5591 / 0.5632` | `0.5641 / 0.5663` | `0.5522 / 0.5597` (0.543) | n/a (2.40: 0.592, 0.809) |
| **2.84** | n/a | **`0.6352 / 0.5948` ($`+0.0404`$)** | **`0.6385 / 0.5911` ($`+0.0475`$)** | n/a | n/a |
| **2.88** | `0.5974 / 0.5820` (2.86) | **`0.6521 / 0.5955` ($`+0.0566`$)** | **`0.6464 / 0.5974` ($`+0.0490`$)** | `0.5966 / 0.6074` (0.567) | **`0.7017 / 0.6927` (0.843)** |
| **`2.96–2.98`** | `0.6560 / 0.5836` (2.92) | `0.6705 / 0.6567` ($`+0.0138`$) | **`0.6690 / 0.6175` ($`+0.0515`$)** | n/a | n/a |
| `3.60–4.00` | `0.7530 / 0.7534` (3.80) | `0.7691 / 0.7704` (4.00) | n/a | `0.6941 / 0.6985` (0.647) | `0.7572 / 0.7500` (0.877) |

Three findings stand out immediately:

1. **Persistent first-order transition at $`\beta_c \approx 2.84\text{–}2.98`$ across a $`8\times`$ closed-volume span ($`48 \to 96 \to 384`$ cells):** Increasing volume from $`V_4`$ (96 cells, 2,560 triangles) to its exact 4-fold $`H^1`$ cover $`V_4^{(4)}`$ (384 cells, 10,240 triangles) preserves and widens the first-order hysteresis band ($`\Delta P = +0.0475`$ at 2.84, $`+0.0490`$ at 2.88, $`+0.0515`$ at 2.98), proving the jump is not a small-quotient finite-size accident.
2. **Severe boundary contamination in open hyperbolic balls $`B_2`$:** In $`B_2`$ ($`1 + 32 + 592 = 625`$ cells), 2,240 of 3,184 links (70.4%) lie on the outer shell 2–2 with truncated coordination $`z_{\mathrm{plaq}} \in \{1, 2, 3\}`$. Under **free boundary conditions**, the soft outer shell suppresses interior bulk ordering (0.602 vs 0.652 on closed $`V_4`$ at $`\beta = 2.88`$) and smears out the first-order jump. Under **cold-fixed boundary conditions** ($`U_{\mathrm{bdry}} = I`$), the frozen shell ($`P_{\mathrm{bdry}} = 0.765\text{–}0.877`$) artificially pre-orders the 80 interior triangles by $`+0.06`$ to $`+0.11`$ already at $`\beta = 2.00\text{–}2.40`$. Closed boundary-free congruence quotients are therefore essential to measure bulk hyperbolic gauge transitions honestly.
3. **Horosphere Wilson loops confirm area-to-perimeter crossover across $`\beta_c \approx 2.88`$:** Using exact 1-triangle ($`P = 3, A = 1`$), 2-triangle diamond ($`P = 4, A = 2`$), and 4-triangle patch ($`P = 6, A = 4`$) loops, the perimeter-canceling Creutz ratio $`\chi_{\mathrm{horo}} = -(1/2) \ln(W_4 / W_1^2)`$ drops cleanly by $`9.2\times`$ on closed $`V_4`$ (0.7665 at $`\beta = 1.60`$ → 0.4848 at 2.40 → 0.1808 at 2.88 → 0.1049 at 3.30 → 0.0837 at 4.00) and by $`5.6\times`$ on the 121-cell $`H_0`$ horosphere inside free $`B_2`$ (0.9938 at 1.60 → 0.4579 at 2.40 → 0.3697 at 2.88 → 0.1778 at 4.00).

### 4B. Two Decisive Controls: Matched-$`z_{\mathrm{plaq}} = 8`$ $`\{3, 4, 3, 4\}`$ and Branching $`D_4`$ Horosphere Star

- **Matched-$`z_{\mathrm{plaq}} = 8`$ Hyperbolic vs Flat Control ($`\{3, 4, 3, 4\}`$ vs $`\mathbb{Z}^5`$):** Both complexes have identical square plaquettes and identical $`z_{\mathrm{plaq}} = 8.00`$ squares per link, differing only in hyperbolic curvature ($`z_V = 24`$, $`\rho_B = 2.180`$ on $`\{3, 4, 3, 4\}`$ versus $`z_V = 10`$, $`\rho_B = 2.499`$ on $`\mathbb{Z}^5`$). At $`\mathbb{Z}^5`$'s critical coupling $`\beta = 1.64`$, $`\{3, 4, 3, 4\}`$ is deeply confined ($`P = 0.3860 / 0.3881`$), and it undergoes its own sharp first-order bulk jump only at $`\beta = 2.45\text{–}2.52`$ (`0.6664 / 0.5876`, $`\Delta P = +0.0788`$ at 2.45, $`+0.0709`$ at 2.52). Hyperbolic curvature alone lowers $`\rho_B`$ and shifts $`\beta_c`$ **upward** even at fixed $`z_{\mathrm{plaq}} = 8`$.
- **Positive Branching Control ($`D_4`$ Horosphere Star $`B = 1`$ vs $`B = 4`$):** Coupling $`B`$ daughter $`D_4`$ slices to one shared IR $`D_4`$ slice directly increases the IR link coordination from $`z_{\mathrm{IR}} = 9`$ ($`B = 1`$) to $`z_{\mathrm{IR}} = 12`$ ($`B = 4`$). At $`\beta = 1.05`$, the $`B = 1`$ IR slice is confined ($`P_{\mathrm{IR}} = 0.3469 / 0.3444`$) whereas the $`B = 4`$ IR slice is already deconfined ($`P_{\mathrm{IR}} = 0.5752 / 0.5718`$, a $`+0.228`$ upward shift at fixed $`\beta`$), confirming that non-hierarchical branching **does** lower $`\beta_c`$ whenever transverse branching genuinely raises `z_plaq` on the shared coarse IR links (the exact mechanism active in coarse-grained warped $`AdS_5`$ slabs in [warped-ads5-su3-d4-monte-carlo.md](warped-ads5-su3-d4-monte-carlo.md), and absent on the uniform $`z_{\mathrm{plaq}} = 5`$ microscopic dual $`\{3, 3, 3, 4, 3\}`$ complex).

---

## 5. Non-Hierarchical $`\mathrm{SU}(3)`$ Cabibbo-Marinari Spot-Check vs Hierarchical MK

Directly testing the hierarchical Migdal-Kadanoff $`\mathrm{SU}(3)`$ predictions ($`\beta_c = 4.7976`$ flat 5D, $`\beta_c = 1.66`$ at moderate branching, $`\beta_c = 1.0449`$ at $`B_{\mathrm{hyp}} = 14.7`$) with real 3-subgroup Cabibbo-Marinari $`\mathrm{SU}(3)`$ sweeps yields a sharp, unambiguous separation:

| Bare $`\beta`$ (or $`\beta_4`$) | Flat $`D_4 \times \mathbb{Z}`$ Equal-$`\beta`$ ($`L_5 = 2`$) | Flat $`D_4 \times \mathbb{Z}`$ Cont ($`\beta_5 = \beta_4/3`$) | Closed $`\{3, 3, 3, 4, 3\}`$ $`V_4`$ ($`z_{\mathrm{plaq}} = 5`$) | Open $`\{3, 3, 3, 4, 3\}`$ $`B_2`$ Free (`P_bulk` / `P_bdry`) |
| :---: | :---: | :---: | :---: | :---: |
| 1.00 | `0.0621 / 0.0614` (conf) | n/a | `0.0648 / 0.0600` (deep conf) | `0.0593 / 0.0635` (0.061) |
| **1.66** | `0.1093 / 0.1094` (conf) | `0.1090 / 0.1099` (conf) | **`0.1056 / 0.1052` (deep conf)** | **`0.0997 / 0.0994` (0.103)** |
| 2.50 | `0.1985 / 0.1939` (conf) | `0.1880 / 0.1885` (conf) | `0.1668 / 0.1661` (deep conf) | `0.1747 / 0.1738` (0.166) |
| **2.82** | **`0.4952 / 0.4222` ($`+0.0730`$, 1st-ord)** | n/a | n/a | n/a |
| **3.60** | n/a | **`0.5571 / 0.5135` ($`\Delta P_5 = +0.2100`$)** | n/a | n/a |
| **4.80** | `0.7411 / 0.7403` (Coulomb) | `0.7015 / 0.7002` (Coulomb) | **`0.3435 / 0.3399` (STILL CONFINED)** | **`0.3451 / 0.3374` (0.341)** |
| 6.00 | `0.7973 / 0.7972` (Coulomb) | `0.7694 / 0.7693` (Coulomb) | `0.4357 / 0.4330` (STILL CONFINED) | `0.4341 / 0.4326` (0.429) |
| **7.20** | n/a | n/a | **`0.6207 / 0.5318` ($`+0.0889`$, 1st-ord)** | n/a |
| **7.60** | n/a | n/a | **`0.6491 / 0.5810` ($`+0.0680`$, 1st-ord)** | `0.5634 / 0.5705` (0.530, smeared) |
| 8.40 | n/a | n/a | `0.6955 / 0.6770` (Coulomb) | `0.6265 / 0.6051` (0.572) |

The $`\mathrm{SU}(3) / \mathrm{SU}(2)`$ critical-coupling ratio on closed $`\{3, 3, 3, 4, 3\}`$ $`V_4`$ is $`7.4 / 2.86 = 2.59`$, matching the universal non-Abelian Wilson ratio on flat $`\mathbb{Z}^5`$ ($`4.38 / 1.65 = 2.65`$) and flat equal-$`\beta`$ $`D_4 \times \mathbb{Z}`$ ($`2.82 / 1.00 = 2.82`$). Every test confirms that on the unmodified microscopic dual $`\{3, 3, 3, 4, 3\}`$ 2-complex ($`z_{\mathrm{plaq}} = 5`$), real non-hierarchical $`\mathrm{SU}(3)`$ gauge theory stays deeply confined at $`\beta = 1.66`$, 2.50, 4.80, and 6.00, crossing into the Coulomb phase via a strong first-order transition only at $`\beta_c \approx 7.20\text{–}7.60`$.

---

## 6. Honest Boundary Ledger

1. **What non-hierarchical finite-volume Monte Carlo establishes here:**
   - On the unmodified microscopic dual 2-complex of $`\{3, 3, 3, 4, 3\}`$ ($`z_V = 32`$, $`z_{\mathrm{plaq}} = 5`$, $`\rho_B = 16/9 = 1.778`$), non-hierarchical $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Wilson gauge theories do **not** confirm the downward $`\beta_c`$ shift predicted by scalar bond-moving hierarchical Migdal-Kadanoff RG. Instead, $`\beta_c`$ shifts **upward** to $`\beta_c(\mathrm{SU}(2)) \approx 2.84\text{–}2.98`$ and $`\beta_c(\mathrm{SU}(3)) \approx 7.20\text{–}7.60`$ ($`2.6\times\text{–}2.9\times`$ higher than equal-$`\beta`$ flat $`D_4 \times \mathbb{Z}`$) with a **persistent first-order bulk jump** verified across closed congruence volumes from 48 to 384 cells.
   - Even at matched $`z_{\mathrm{plaq}} = 8`$ squares per link ($`\{3, 4, 3, 4\}`$ vs $`\mathbb{Z}^5`$), hyperbolic curvature lowers $`\rho_{\mathrm{Bianchi}}`$ (2.180 vs 2.499) and shifts $`\beta_c(\mathrm{SU}(2))`$ upward from 1.64 to `2.45–2.52`.
   - Hyperbolic branching lowers $`\beta_c`$ non-hierarchically only when coarse IR links genuinely acquire extra transverse plaquettes ($`z_{\mathrm{IR}} = 8 + B`$, demonstrated directly on the $`B = 4`$ vs $`B = 1`$ branching $`D_4`$ horosphere star and matching the IR-isotropic warped $`AdS_5`$ comoving mechanism in [warped-ads5-su3-d4-monte-carlo.md](warped-ads5-su3-d4-monte-carlo.md)).
   - On flat 5D $`D_4 \times \mathbb{Z}`$, weak $`\beta_5 \le 0.20`$ opens a smooth 4D Fu-Nielsen layered regime without bulk hysteresis, while negative adjoint coupling $`\beta_A < 0`$ cuts the 5D bulk hysteresis jump by $`3.45\times`$ up to $`\beta_A = -1.2`$.
2. **Remaining open boundaries not settled by this finite-volume study:**
   - **Injectivity radius and larger closed quotients:** While $`V_4^{(4)}`$ (384 cells) eliminates over two thirds of non-action graph 3-cycles and keeps exact $`z_{\mathrm{plaq}} = 5`$, an exact injectivity-radius $`\ge 2`$ closed quotient killing all 512 non-ridge 3-cycles requires higher $`H^1`$ cover rank ($`k \ge 8\text{–}16`$) or larger congruence moduli (such as $`Q_3`$, 6,318 cells), which exceeds a 30-second interactive budget.
   - **Exact continuum $`g_5^2`$ matching on curved $`\{3, 3, 3, 4, 3\}`$:** The bare Wilson parameter $`\beta`$ on uniform dual $`\{3, 3, 3, 4, 3\}`$ ridge triangles does not yet incorporate the exact discrete Hodge-star metric factor ($`V_{\mathrm{dual}} / A_{\mathrm{tri}}^2`$) converting raw $`\beta`$ into physical $`g_5^2 / L_{\mathrm{AdS}}`$, which requires a separate Regge/DEC Hodge-star calibration on the ideal 5-orthoplex cell.
   - **Second-order 5D UV fixed point at deeply negative $`\beta_A`$ or extended actions:** Whether $`\beta_A < -1.2`$ or adding the 10 octahedral 4-cycle loops per dual link ($`z_{\mathrm{plaq}} = 5 + 10 = 15`$) on $`\{3, 3, 3, 4, 3\}`$ drives the bulk transition continuous (realizing non-hierarchical 5D asymptotic safety) remains an open large-volume multicanonical computation.
