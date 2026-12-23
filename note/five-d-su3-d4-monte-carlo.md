# Non-Perturbative 5D $`\mathrm{SU}(3)`$ Lattice Monte Carlo on $`D_4 \times [0, 5]`$ vs $`\mathbb{Z}^4 \times [0, 5]`$

This technical study directly tests the non-perturbative 5D $`\mathrm{SU}(3)`$ Yang-Mills phase diagram on the $`D_4 \times [0, 5]`$ orbifold slab and periodic $`D_4 \times S^1_5`$ torus against the standard hypercubic $`\mathbb{Z}^4 \times [0, 5]`$ benchmark, with zero external dependencies, zero platform PRNG variance (`SplitMix32`-seeded 53-bit `xoshiro128++`), and exact continuum $`F_{MN}^2`$ action matching. The specific question is whether $`D_4 \times [0, 5]`$ places the physical $`L_5 = \Delta D = 5`$ minimal Pati-Salam unification coupling $`g_5^2 = 5 \cdot 4\pi / 45.13 = 1.39224`$ (established in [cc-sequestering-and-nonabelian-d4-window.md](cc-sequestering-and-nonabelian-d4-window.md) and [wall-breakers-chiral-33343-brane-and-d4-clusters.md](wall-breakers-chiral-33343-brane-and-d4-clusters.md)) inside the 5D deconfined Coulomb phase or on the confined side of the bulk transition.

All simulation routines and verification checks live in [code/physics/five-d-su3-d4-monte-carlo-lab.ts](../code/physics/five-d-su3-d4-monte-carlo-lab.ts) and execute locally with fail-closed assertions via [test/experiment/five-d-su3-d4-monte-carlo-lab.ts](../test/experiment/five-d-su3-d4-monte-carlo-lab.ts):

```sh
node --experimental-strip-types test/experiment/five-d-su3-d4-monte-carlo-lab.ts
```

The production phase-diagram ensembles reported below span 236 independent cold-start and hot-start trajectories (150 thermalization sweeps plus 180 to 250 measurement sweeps per trajectory, with 1 Cabibbo-Marinari 3-subgroup heatbath sweep and 2 exact microcanonical over-relaxation sweeps per compound sweep) across $`L = 4`$ (640 sites on $`D_4`$, 1,280 sites on $`\mathbb{Z}^4`$) and $`L = 6`$ (3,240 sites and 41,472 active links on $`D_4`$, 6,480 sites and 31,104 active links on $`\mathbb{Z}^4`$).

---

## Executive Verdict

| Lattice and Boundary Regime | Exact Continuum Couplings ($`a_4 = 1, a_5 = 1/\gamma`$) | Non-Perturbative Critical Coupling $`g_{5,c}^2`$ | Phase at $`g_5^2 = 1.39224`$ ($`L_5 = 5, \alpha_{\mathrm{GUT}}^{-1} = 45.13`$) | Honest Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **$`D_4 \times [0, 5]`$ open ($`\gamma = 1`$, $`L = 4, 6`$)** | $`\beta_\triangle = 3 / g_5^2`$, $`\beta_{\mathrm{rect}} = 1 / g_5^2`$ | **$`g_{5,c,5D}^2 = 0.84 \pm 0.01`$** ($`\Delta P_5 = 0.1453`$ on $`L = 6`$), 4D peak at 0.88 | **DEEP CONFINED** ($`\langle P_4\rangle = 0.1527`$, $`\langle P_5\rangle = 0.0427`$, $`\langle\vert L_4\vert \rangle = 0.0126`$ on $`L = 6`$) | **CONFINED** ($`1.66\times`$ past isotropic $`D_4`$ Coulomb edge) |
| **$`D_4 \times S^1_5`$ periodic ($`\gamma = 1`$, $`L = 4`$)** | $`\beta_\triangle = 3 / g_5^2`$, $`\beta_{\mathrm{rect}} = 1 / g_5^2`$ | **$`g_{5,c,5D}^2 = 0.85 \pm 0.01`$**, 4D peak at 0.88 ($`\chi_{P_4} = 2.22`$) | **DEEP CONFINED** ($`\langle P_4\rangle = 0.1530`$, $`\langle P_5\rangle = 0.0427`$, $`\langle\vert L_4\vert \rangle = 0.0239`$) | **CONFINED** (open vs periodic shift $`< 0.5\%`$ on $`D_4`$) |
| **$`\mathbb{Z}^4 \times [0, 5]`$ open ($`\gamma = 1`$, $`L = 4, 6`$)** | $`\beta_\Box = 6 / g_5^2`$, $`\beta_{\mathrm{rect}} = 6 / g_5^2`$ | **$`g_{5,c}^2 = 1.34 \pm 0.02`$** ($`\beta_c = 4.48 \pm 0.07`$, $`\Delta P_4 = 0.1523`$ on $`L = 6`$) | **CONFINED** ($`\langle P_4\rangle = 0.3335`$, $`\langle\vert L_4\vert \rangle = 0.0094`$, $`\sigma a_4^2 = 1.08`$ on $`L = 6`$) | **CONFINED** (open boundary shifts $`g_{5,c}^2`$ down by 3%) |
| **$`\mathbb{Z}^4 \times S^1_5`$ periodic ($`\gamma = 1`$, $`L = 4`$)** | $`\beta_\Box = 6 / g_5^2`$, $`\beta_{\mathrm{rect}} = 6 / g_5^2`$ | **$`g_{5,c}^2 = 1.38 \pm 0.04`$** ($`\beta_c = 4.35 \pm 0.12`$, band $`[1.34, 1.42]`$) | **METASTABLE TRANSITION** ($`\langle P_4\rangle = 0.5201`$ cold vs 0.3364 hot, $`\Delta P_4 = 0.1837`$) | **KNIFE-EDGE** (reproduces literature $`\beta_c \approx 4.35\text{–}4.42`$) |
| **$`D_4 \times [0, 5]`$ equal-$`\beta`$ ($`\gamma = \sqrt{3}`$, $`L = 4`$)** | $`\beta_\triangle = \beta_{\mathrm{rect}} = \sqrt{3} / g_5^2`$ | **$`g_{5,c}^2 = 0.60 \pm 0.02`$** ($`\beta_c = 2.89`$, $`\Delta P_4 = 0.2246`$, $`\Delta P_5 = 0.2735`$) | **DEEP CONFINED** ($`\langle P_4\rangle < 0.09`$, $`\langle P_5\rangle < 0.09`$) | Confirms lower $`g_{5,c}^2(D_4)`$ is intrinsic to $`\beta_\triangle = 3 / (\gamma g_5^2)`$ |
| **$`D_4 \times [0, 5]`$ anisotropic fixed $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$** ($`L_5 = 5`$, $`\beta_\triangle = 2.155`$ fixed, $`L = 4, 6`$) | $`\beta_\triangle = 2.155`$, $`\beta_{\mathrm{rect}} = \gamma^2 / 1.39224`$ | **$`\gamma_c = 2.60 \pm 0.05`$** ($`\beta_{rect,c} = 4.85 \pm 0.20`$, $`\Delta P_4 = 0.1800`$) | **COULOMB DECONFINED FOR $`\gamma \ge 2.70`$** ($`L = 6`$ at $`\gamma = 3.0`$: $`\langle P_4\rangle = 0.4639`$, $`\langle P_5\rangle = 0.6541`$, $`\sigma a_4^2 = 0.111`$) | **OPENS COULOMB WINDOW AT $`L_5 = 5`$** (trade-off: $`g_5^2 / a_4 = 1.392 / \gamma \le 0.52`$, $`L_5^{phys} \le 1.85 a_4`$) |
| **$`D_4 \times [0, L_5]`$ isotropic fixed $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$** ($`\gamma = 1`$, $`L = 4`$) | $`g_5^2(L_5) = 0.27845 L_5`$ | **$`L_5 \le 3`$** ($`g_5^2 = 0.8353`$ at edge, $`L_5 = 2`$ deep Coulomb) | $`L_5 = 3`$: $`\langle P_4\rangle = 0.539`$, $`\sigma a_4^2 = 0.228`$. $`L_5 = 4, 5`$: **CONFINED** | **OPENS ISOTROPIC COULOMB WINDOW FOR $`L_5 \le 3`$** (trade-off: departs from $`L_5 = \Delta D = 5`$) |

**Bottom-line physical answer:** Isotropic ($`a_4 = a_5 = 1`$) 5D $`\mathrm{SU}(3)`$ Wilson gauge theory on $`D_4 \times [0, 5]`$ does **not** widen the continuum-matched 5D Coulomb window above $`\mathbb{Z}^4 \times [0, 5]`$. Instead, it **narrows** the isotropic Coulomb window from $`g_{5,c}^2(\mathbb{Z}^4) = 1.34`$ (open) / 1.38 (periodic) down to **$`g_{5,c,5D}^2(D_4) = 0.84 \pm 0.01`$**, placing the isotropic $`L_5 = 5`$ unification point $`g_5^2 = 1.39224`$ firmly inside the confined phase. Keeping both $`L_5 = 5`$ and $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ inside a deconfined Coulomb phase on $`D_4 \times [0, 5]`$ with Wilson gauge action requires either fifth-dimension anisotropy **$`\gamma = a_4 / a_5 \ge 2.70`$** ($`\beta_{\mathrm{rect}} \ge 5.24`$ locking the 5 slices together), reducing the isotropic layer count to **$`L_5 \le 3`$**, or modifying the lattice action beyond the single-plaquette Wilson term.

---

## 1. Exact Continuum $`F_{MN}^2`$ Action Matching and Engine Verification

In five dimensions the gauge coupling $`g_5^2`$ carries dimension of length ($`[g_5^2] = L`$). To compare $`D_4 \times [0, L_5]`$ and $`\mathbb{Z}^4 \times [0, L_5]`$ without fudge factors, both lattices are normalized to unit nearest-neighbor 4D bond length $`\ell = a_4 = 1`$ and transverse layer spacing $`a_5 = 1 / \gamma`$ ($`\gamma = a_4 / a_5`$).

### Lattice Geometry and Exact Coupling Derivation

1. **$`\mathbb{Z}^4 \times [0, L_5]`$:** Integer sites $`x \in (\mathbb{Z} / L\mathbb{Z})^4`$, $`N_4 = L^4`$ sites per layer, site volume $`V_{\mathrm{site}}(\mathbb{Z}^4) = a_4^4 = 1`$, 4 forward 4D links per site, 6 unit squares per site (6 squares per 4D link), and 4 vertical 5D rectangles per site. For $`F_{MN} = F_{MN}^a T^a`$ with $`\mathrm{Tr}(T^a T^b) = 1/2 \delta^{ab}`$, the continuum Euclidean action per 5D site is $`S_{\mathrm{site}} = (V_{5,site} / g_5^2) \sum_{M<N} \mathrm{Tr}(F_{MN}^2)`$. Since a unit plaquette expands as $`\mathrm{Re} \mathrm{Tr}(I - U_p) = (1/2) A_p^2 \mathrm{Tr}(F_{MN}^2)`$, matching $`S_{\mathrm{lat}} = (\beta_{\mathrm{4D}} / 3) \sum \mathrm{Re} \mathrm{Tr}(I - U_{\mathrm{4D}}) + (\beta_{\mathrm{5D}} / 3) \sum \mathrm{Re} \mathrm{Tr}(I - U_{\mathrm{5D}})`$ gives:
   - $`\beta_\Box(\mathbb{Z}^4) = 6 a_5 / g_5^2 = 6 / (\gamma g_5^2)`$
   - $`\beta_{\mathrm{rect}}(\mathbb{Z}^4) = 6 a_4^2 / (a_5 g_5^2) = 6 \gamma / g_5^2`$
2. **$`D_4 \times [0, L_5]`$:** Even-parity sites $`\{n \in (\mathbb{Z} / L\mathbb{Z})^4 : (n_0 + n_1 + n_2 + n_3) mod 2 = 0\}`$ with even $`L`$, $`N_4 = L^4 / 2`$ sites per layer, physical coordinates $`x = (a_4 / \sqrt{2}) n`$ giving nearest-neighbor length `||e_a|| = a₄ = 1` and Voronoi 24-cell site volume $`V_{\mathrm{site}}(D_4) = 2 \cdot (a_4 / \sqrt{2})^4 = (1/2) a_4^4`$. Each site carries 12 forward 4D links (24 nearest neighbors), 32 unique equilateral triangles of physical area $`(\sqrt{3} / 4) a_4^2`$ (8 triangles per 4D link), and 12 forward 5D rectangles (24 rectangles per vertical 5D link).
   - **4D triangles:** Across the 32 unique triangles per site, $`\sum_\triangle (e_1 \land e_2)_{01}^2 = 4 a_4^4`$, so $`\sum_\triangle \Phi_\triangle^2 = (1/4) \sum_\triangle (e_1 \land e_2)_{01}^2 F_{01}^2 = 1 \cdot a_4^4 F_{01}^2`$, matching $`\mathbb{Z}^4`$'s per-site sum of squared plaquette areas ($`1 \cdot a_4^4`$) identically while occupying **half** the 4D volume ($`V_{\mathrm{site}}(D_4) = 1/2`$). Therefore:
     $`\beta_\triangle(D_4) = 3 a_5 / g_5^2 = 3 / (\gamma g_5^2) = (1/2) \beta_\Box(\mathbb{Z}^4)`$
   - **5D rectangles:** Across the 12 forward links $`e_a`$ per site, 6 carry $`|e_{a,0}| = a_4 / \sqrt{2}`$, giving $`\sum_a (e_{a,0} a_5)^2 = 3 a_4^2 a_5^2`$ ($`3\times`$ larger than $`\mathbb{Z}^4`$ per site, inside $`1/2`$ the volume, for a $`6\times`$ higher action density per unit $`\beta_{\mathrm{rect}}`$). Therefore:
     $`\beta_{\mathrm{rect}}(D_4) = a_4^2 / (a_5 g_5^2) = \gamma / g_5^2 = (1/6) \beta_{\mathrm{rect}}(\mathbb{Z}^4)`$
   - **Exact consistency with Hamiltonian $`c_B`$ and $`c_E`$:** The ratios $`\beta_\triangle / \beta_\Box = 1/2`$ and $`\beta_{\mathrm{rect}}(D_4) / \beta_{\mathrm{rect}}(\mathbb{Z}^4) = 1/6`$ reproduce the exact Hamiltonian magnetic and electric coefficients $`c_B(D_4) = 1/2`$ and $`c_E(D_4) = 6`$ derived independently in [cc-sequestering-and-nonabelian-d4-window.md](cc-sequestering-and-nonabelian-d4-window.md).
   - **At $`g_5^2 = 1.39224`$ and isotropic $`\gamma = 1`$:** $`D_4`$ takes $`\beta_\triangle = 2.1548`$ and $`\beta_{\mathrm{rect}} = 0.7183`$, whereas $`\mathbb{Z}^4`$ takes $`\beta_\Box = \beta_{\mathrm{rect}} = 4.3096`$.

### Automated Numerical Verification Results

Every algebraic, continuum, and statistical invariant passes fail-closed assertions in `test/experiment/five-d-su3-d4-monte-carlo-lab.ts`:

| Verification Audit | Measured Error or Value | Tolerance / Analytical Target | Status |
| :--- | :--- | :--- | :---: |
| Abelian linear $`A_M = -1/2 F_{MN} x_N`$ ($`F_{01}, F_{02}, F_{05}`$, $`\varepsilon = 10^{-4}`$, $`\gamma = 1`$ & $`\gamma = 2`$, $`D_4`$ & $`\mathbb{Z}^4`$) | max rel error $`2.08 \times 10^{-10}`$ ($`1.30 \times 10^{-11}`$ on $`D_4`$ $`F_{01}`$) | $`< 10^{-9}`$ (exact $`O(\varepsilon^2)`$ analytical $`1/48 \cdot \varepsilon^2`$) | PASS |
| Abelian linear probe at $`\varepsilon = 10^{-3}`$ ($`D_4`$ & $`\mathbb{Z}^4`$) | max rel error $`2.08 \times 10^{-8}`$ ($`1.30 \times 10^{-9}`$ on $`D_4`$ $`F_{01}`$) | $`< 3 \times 10^{-8}`$ (exact $`100\times`$ scaling from $`\varepsilon = 10^{-4}`$) | PASS |
| Periodic non-Abelian constant $`A_M`$ ($`\alpha = 2 \times 10^{-3}`$, $`\varepsilon = 4 \times 10^{-6}`$, full `Lattice5D` torus) | max rel error $`6.67 \times 10^{-7}`$ ($`2.22 \times 10^{-7}`$ on $`D_4`$ $`F_{01}`$) | $`< 10^{-6}`$ (exact BCH $`O(\alpha^2)`$ scaling) | PASS |
| $`\mathrm{SU}(3)`$ unitarity `\|\|U†U − I\|\|_∞` and $`\vert \det U - 1\vert`$ after hot start + heatbath | $`8.88 \times 10^{-16}`$ and $`8.88 \times 10^{-16}`$ | $`< 10^{-13}`$ | PASS |
| Local $`\mathrm{SU}(3)`$ gauge invariance ($`\Delta S`$, $`\Delta P_4`$, $`\Delta P_5`$, $`\Delta\vert L_4\vert`$, $`\Delta W(R,T)`$) | $`\Delta S = 1.46 \times 10^{-11}`$, $`\Delta Obs = 5.55 \times 10^{-17}`$ | $`< 10^{-10}`$, $`< 10^{-12}`$ | PASS |
| Exact single-link staple identity $`\Delta S = -(1/3) \mathrm{Re} \mathrm{Tr}((U' - U) \Sigma)`$ (`4D` & `5D` links) | $`7.89 \times 10^{-12}`$ | $`< 10^{-10}`$ | PASS |
| Full-lattice microcanonical over-relaxation action conservation | $`1.02 \times 10^{-10}`$ | $`< 10^{-9}`$ | PASS |
| Hybrid Creutz + Kennedy-Pendleton $`\mathrm{SU}(2)`$ heatbath vs exact $`I_2(\alpha) / I_1(\alpha)`$ (24,000 samples) | max $`\vert Z\vert = 2.70`$ across $`\alpha \in \{0.3, 1.0, 2.0, 5.0\}`$ | $`< 4.5`$ | PASS |
| Weak-coupling equipartition $`\langle S\rangle / [4 (N_{\mathrm{link}} - N_{\mathrm{site}} + 1)]`$ at $`g_5^2 = 0.05`$ | $`D_4`$: 1.0057, $`\mathbb{Z}^4`$: 0.9994 | $`1.00 \pm 0.04`$ | PASS |
| Strong-coupling $`D_4`$ plaquette ratios $`\langle P_4\rangle / (\beta_\triangle/18)`$, $`\langle P_5\rangle / (\beta_{\mathrm{rect}}/18)`$ at $`g_5^2 = 15`$ | 1.049 and 0.931 | $`1.00 \pm 0.15`$ | PASS |

---

## 2. Isotropic 5D Phase Diagram: $`D_4 \times [0, 5]`$ vs $`\mathbb{Z}^4 \times [0, 5]`$ ($`\gamma = 1`$)

### Full Coupling Scan on Open $`[0, 5]`$ Slabs ($`L = 6`$ on $`D_4`$, $`L = 4`$ on $`\mathbb{Z}^4`$, 150 Therm + 200 Meas Sweeps)

Physical string tension is extracted from planar Wilson loops via the Creutz ratio $`\chi(2, 2) = -\ln[W(2,2) W(1,1) / W(1,2)^2]`$, divided by the unit loop physical area (1 for $`\mathbb{Z}^4`$ squares, `√3 / 2` for $`D_4`$ $`60^{\circ}`$ rhombi), and reported only when $`W(2,2)`$ exceeds $`3 \sigma`$ above statistical noise (`noise` denotes area-law suppression below the $`10^{-4}`$ measurement noise floor).

#### $`D_4 \times [0, 5]`$ Open Slab at $`L = 6`$ ($`N_4 = 648`$, 3,240 Sites, 41,472 Active Links)

| $`g_5^2`$ | $`\beta_\triangle`$ | $`\beta_{\mathrm{rect}}`$ | $`\langle P_4\rangle`$ Cold / Hot | $`\langle P_4\rangle`$ Bulk / Bnd | $`\langle P_5\rangle`$ Cold / Hot | $`\chi_{P_4}`$ (c/h) | $`\langle\vert L_4\vert \rangle`$ (c/h) | $`W(1,1) / W(1,2) / W(2,2)`$ (cold) | $`\sigma a_4^2`$ (c/h) | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0.4000 | 7.500 | 2.500 | `0.8169 / 0.8169` | `0.8199 / 0.8125` | `0.7238 / 0.7237` | `0.023 / 0.023` | `0.434 / 0.217` | `0.724 / 0.588 / 0.460` | `0.042 / 0.043` | Coulomb |
| 0.7000 | 4.286 | 1.429 | `0.6499 / 0.6497` | `0.6552 / 0.6419` | `0.4615 / 0.4616` | `0.095 / 0.087` | `0.152 / 0.159` | `0.493 / 0.307 / 0.173` | `0.112 / 0.114` | Coulomb |
| 0.7800 | 3.846 | 1.282 | `0.5932 / 0.5935` | `0.5992 / 0.5842` | `0.3650 / 0.3654` | `0.140 / 0.125` | `0.073 / 0.056` | `0.420 / 0.232 / 0.111` | `0.165 / 0.159` | Coulomb |
| 0.8000 | 3.750 | 1.250 | `0.5773 / 0.5775` | `0.5836 / 0.5680` | `0.3365 / 0.3366` | `0.192 / 0.172` | `0.060 / 0.040` | `0.400 / 0.212 / 0.097` | `0.169 / 0.170` | Coulomb |
| 0.8200 | 3.659 | 1.220 | `0.5596 / 0.5595` | `0.5659 / 0.5503` | `0.3022 / 0.3014` | `0.207 / 0.175` | `0.056 / 0.071` | `0.377 / 0.191 / 0.082` | `0.196 / 0.201` | Coulomb |
| **0.8400** | **3.571** | **1.190** | **`0.5390 / 0.5148`** | `0.5449 / 0.5300` | **`0.2547 / 0.1094`** | `0.221 / 0.271` | **`0.050 / 0.016`** | `0.351 / 0.167 / 0.065` | **`0.231 / 0.366`** | **1st-Order Layer Decoupling ($`\Delta P_5 = 0.1453`$)** |
| 0.8600 | 3.488 | 1.163 | `0.4848 / 0.4844` | `0.4864 / 0.4825` | `0.0931 / 0.0931` | `0.311 / 0.487` | `0.014 / 0.014` | `0.280 / 0.104 / 0.025` | `0.505 / 0.502` | Layered Decoupled |
| **0.8800** | **3.409** | **1.136** | `0.4135 / 0.4153` | `0.4144 / 0.4120` | `0.0805 / 0.0804` | **`1.112 / 0.919`** | `0.013 / 0.013` | `0.195 / 0.047 / 0.004` | `1.239 / 1.226` | Confined (4D $`D_4`$ $`\chi_{P_4}`$ Peak) |
| 0.9000 | 3.333 | 1.111 | `0.3600 / 0.3590` | `0.3607 / 0.3589` | `0.0744 / 0.0745` | `0.404 / 0.514` | `0.013 / 0.013` | `0.142 / 0.023 / 0.001` | `1.572 / noise` | Confined |
| 1.0000 | 3.000 | 1.000 | `0.2627 / 0.2628` | `0.2626 / 0.2628` | `0.0629 / 0.0628` | `0.167 / 0.184` | `0.013 / 0.013` | `0.071 / 0.005 / 0.000` | `noise / noise` | Confined |
| **1.3922** | **2.155** | **0.718** | **`0.1526 / 0.1528`** | `0.1527 / 0.1525` | **`0.0427 / 0.0428`** | `0.099 / 0.103` | **`0.013 / 0.013`** | **`0.024 / 0.001 / 0.000`** | **`noise / noise`** | **Deep Confined** |
| 2.0000 | 1.500 | 0.500 | `0.0967 / 0.0967` | `0.0968 / 0.0966` | `0.0289 / 0.0290` | `0.069 / 0.081` | `0.013 / 0.013` | `0.010 / 0.000 / 0.000` | `noise / noise` | Deep Confined |
| 3.5000 | 0.857 | 0.286 | `0.0514 / 0.0514` | `0.0514 / 0.0514` | `0.0163 / 0.0163` | `0.067 / 0.077` | `0.014 / 0.013` | `0.003 / 0.000 / 0.000` | `noise / noise` | Deep Confined |

Finite-size agreement between $`L = 4`$ (640 sites) and $`L = 6`$ (3,240 sites) on $`D_4 \times [0, 5]`$ is tighter than 0.001 everywhere away from $`g_5^2 = 0.84`$ (for instance at $`g_5^2 = 1.3922`$, $`\langle P_4\rangle = 0.1530 / 0.1529`$ on $`L = 4`$ vs `0.1526 / 0.1528` on $`L = 6`$, while the confined Polyakov noise floor scales down cleanly as $`1 / \sqrt{N}_{\mathrm{loops}}`$: $`0.0224 \times (4/6)^{3/2} = 0.0122`$ vs measured 0.0126). At $`g_5^2 = 0.840`$, increasing volume from $`L = 4`$ to $`L = 6`$ sharpens the 5D layer-decoupling transition into an unmistakable first-order hysteresis loop ($`\Delta P_5 = 0.1453`$, $`\Delta P_4 = 0.0242`$, $`\langle|L_4|\rangle`$ dropping from 0.0504 to 0.0157).

#### $`\mathbb{Z}^4 \times [0, 5]`$ Open Slab vs Periodic $`\mathbb{Z}^4 \times S^1_5`$ ($`L = 4`$, plus $`L = 6`$ Open Check)

| $`g_5^2`$ | $`\beta_\Box = \beta_{\mathrm{rect}}`$ | Open $`L = 4`$ $`\langle P_4\rangle`$ (c/h) | Open $`L = 4`$ $`\langle\vert L_4\vert \rangle`$ (c/h) | Open $`L = 4`$ $`\sigma a_4^2`$ (c/h) | Periodic $`L = 4`$ $`\langle P_4\rangle`$ (c/h) | Open $`L = 6`$ $`\langle P_4\rangle`$ (c/h) | Open $`L = 6`$ $`\sigma a_4^2`$ (c/h) | Open Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0.7000 | 8.571 | `0.7896 / 0.7892` | `0.615 / 0.596` | `0.050 / 0.053` | `0.7986 / 0.7985` | $`n/a`$ | $`n/a`$ | Coulomb |
| 1.0000 | 6.000 | `0.6819 / 0.6823` | `0.455 / 0.413` | `0.094 / 0.095` | `0.6975 / 0.6980` | $`n/a`$ | $`n/a`$ | Coulomb |
| 1.2000 | 5.000 | `0.5967 / 0.5962` | `0.326 / 0.321` | `0.148 / 0.152` | `0.6195 / 0.6189` | $`n/a`$ | $`n/a`$ | Coulomb |
| 1.2800 | 4.688 | `0.5538 / 0.5550` | `0.221 / 0.268` | `0.191 / 0.186` | `0.5818 / 0.5823` | `0.5416 / 0.5418` ($`g_5^2=1.30`$) | `0.210 / 0.214` | Coulomb |
| **1.3200** | **4.545** | **`0.5291 / 0.3779`** | **`0.235 / 0.018`** | **`0.214 / 0.895`** | `0.5617 / 0.5613` | $`n/a`$ | $`n/a`$ | **1st-Order Hysteresis ($`\Delta P_4 = 0.151`$)** |
| **1.3400** | **4.478** | **`0.5140 / 0.3603`** | **`0.195 / 0.018`** | **`0.239 / 0.982`** | **`0.5504 / 0.3677`** | **`0.5122 / 0.3599`** | **`0.253 / 0.998`** | **1st-Order Hysteresis ($`\Delta P_4 = 0.152`$)** |
| **1.3600** | **4.412** | **`0.4893 / 0.3490`** | **`0.182 / 0.018`** | **`0.274 / 1.018`** | **`0.5397 / 0.3537`** | $`n/a`$ | $`n/a`$ | **1st-Order Hysteresis ($`\Delta P_4 = 0.140`$)** |
| 1.3800 | 4.348 | `0.3392 / 0.3384` | `0.018 / 0.019` | `1.077 / 1.082` | **`0.5264 / 0.3428`** | $`n/a`$ | $`n/a`$ | Confined (Periodic Hysteresis) |
| **1.3922** | **4.310** | **`0.3332 / 0.3338`** | **`0.018 / 0.016`** | **`1.116 / 1.049`** | **`0.5201 / 0.3364`** | **`0.3333 / 0.3337`** | **`1.053 / 1.100`** | **Confined Open / Hysteresis Periodic** |
| 1.4200 | 4.225 | `0.3225 / 0.3227` | `0.018 / 0.017` | `1.094 / 1.123` | **`0.4948 / 0.3250`** | $`n/a`$ | $`n/a`$ | Confined (Periodic Hysteresis) |
| 1.4500 | 4.138 | `0.3116 / 0.3116` | `0.016 / 0.017` | `1.152 / 1.032` | `0.3146 / 0.3135` | $`n/a`$ | $`n/a`$ | Confined |

### Physical Origin of the $`D_4`$ vs $`\mathbb{Z}^4`$ Shift and Open Boundary Effects

1. **Why isotropic $`D_4 \times [0, 5]`$ confines earlier ($`g_{5,c}^2 = 0.84`$ vs 1.34 on $`\mathbb{Z}^4`$):** Two exact geometric mechanisms combine. First, because $`[g_5^2] = L`$, holding nearest-neighbor bond length $`a_4 = 1`$ gives $`D_4`$ twice the site density ($`V_{\mathrm{site}} = 1/2`$ vs 1) and $`10.67\times`$ the 4D plaquette density per unit volume, forcing $`\beta_\triangle(D_4) = 3 / g_5^2`$ ($`1/2`$ of $`\mathbb{Z}^4`$) and $`\beta_{\mathrm{rect}}(D_4) = 1 / g_5^2`$ ($`1/6`$ of $`\mathbb{Z}^4`$). Thus the total weak-coupling staple weight per 4D link is $`(8 \cdot 3 + 2 \cdot 1) / g_5^2 = 26 / g_5^2`$ on $`D_4`$ versus $`8 \cdot 6 / g_5^2 = 48 / g_5^2`$ on $`\mathbb{Z}^4`$ ($`0.542\times`$), and each 5D link carries $`24 \cdot 1 / g_5^2 = 24 / g_5^2`$ ($`0.500\times`$). Second, the exact continuum ratio $`\beta_{\mathrm{rect}} / \beta_\triangle = 1 / 3`$ places isotropic $`D_4 \times [0, 5]`$ in the Fu-Nielsen layered-transition region of the 5D $`(\beta_{\mathrm{4D}}, \beta_{\mathrm{5D}})`$ phase diagram: the 5 layers decouple first at $`g_5^2 = 0.84`$ ($`\langle P_5\rangle`$ drops from 0.255 to 0.093), after which each decoupled 4D $`D_4`$ layer crosses its own 4D strong-coupling crossover peak at $`g_5^2 = 0.88`$ ($`\beta_\triangle = 3.41`$, $`\chi_{P_4} = 2.00`$ to 2.22).
2. **Volume-matched spacing and equal-$`\beta`$ control ($`\gamma = \sqrt{3}`$):** Rescaling $`D_4`$ to its Voronoi volume-equivalent spacing $`a_{\mathrm{vol}} = V_{\mathrm{site}}(D_4)^{1/4} = 2^{-1/4} = 0.8409`$ raises $`g_{5,c}^2(D_4) / a_{\mathrm{vol}} = 0.84 / 0.8409 = 1.00`$, which still sits 25% below $`\mathbb{Z}^4`$'s 1.34 and 28% below 1.3922. Furthermore, setting $`\gamma = \sqrt{3} = 1.732`$ so that $`\beta_\triangle = \beta_{\mathrm{rect}} = \sqrt{3} / g_5^2`$ eliminates layer decoupling completely and collapses $`D_4 \times [0, 5]`$ to a single giant first-order bulk transition at $`g_{5,c}^2(\gamma = \sqrt{3}) = 0.60 \pm 0.02`$ ($`\beta_c = 2.89`$, $`\langle P_4\rangle = 0.4896 / 0.2649`$, $`\Delta P_4 = 0.2246`$, $`\langle P_5\rangle = 0.5159 / 0.2423`$, $`\Delta P_5 = 0.2735`$), confirming that the narrower bond-unit Coulomb window is an intrinsic property of $`D_4`$'s continuum-matched single-plaquette Wilson action.
3. **Open vs periodic $`[0, 5]`$ boundary shift:** On $`\mathbb{Z}^4`$, removing the $`y = 4 \to 0`$ vertical link strips $`1/8 = 12.5\%`$ of each boundary 4D link's staple weight, depressing $`\langle P_4\rangle`$ on the boundary layers by $`-0.047`$ at $`g_5^2 = 1.20`$ (0.568 vs 0.616 bulk) and shifting $`g_{5,c}^2`$ down by 3% from 1.38 (periodic) to 1.34 (open). On $`D_4`$, losing one vertical rectangle removes only $`1/26 = 3.8\%`$ of a boundary 4D link's staple weight ($`-0.013`$ boundary weakening at $`g_5^2 = 0.70`$), leaving open and periodic critical couplings identical within $`< 0.5\%`$.

---

## 3. Exact Shifts That Place $`D_4 \times [0, L_5]`$ at $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ in the Coulomb Phase

Because isotropic $`D_4 \times [0, 5]`$ confines at $`g_5^2 = 1.39224`$, we explicitly measured all three parametric directions capable of restoring the non-perturbative Coulomb phase while tracking their exact physical trade-offs.

### 3A. Anisotropic Fifth-Dimension Spacing $`\gamma = a_4 / a_5`$ at Fixed $`L_5 = 5`$ and Fixed $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$

Holding the discrete layer count at $`L_5 = 5`$ and fixing the 4D unified coupling $`\alpha_4^{-1} = 4\pi L_5 a_5 / g_5^2 = 45.13`$ fixes $`\tilde{g}_5^2 \equiv g_5^2 / a_5 = 1.3922416`$. Under exact continuum matching, $`\beta_\triangle = 3 a_5 / g_5^2 = 3 / \tilde{g}_5^2 = 2.1548`$ stays **strictly constant**, while the 5D inter-layer coupling grows quadratically with anisotropy: $`\beta_{\mathrm{rect}} = a_4^2 / (a_5 g_5^2) = \gamma^2 / \tilde{g}_5^2`$ (with UV bond-unit coupling $`g_5^2 / a_4 = \tilde{g}_5^2 / \gamma`$).

| $`\gamma = a_4 / a_5`$ | $`g_5^2 / a_4`$ | $`\beta_\triangle`$ | $`\beta_{\mathrm{rect}}`$ | $`L = 4`$ $`\langle P_4\rangle`$ (c/h) | $`L = 4`$ $`\langle P_5\rangle`$ (c/h) | $`L = 4`$ $`\sigma a_4^2`$ (c/h) | $`L = 6`$ $`\langle P_4\rangle`$ (c/h) | $`L = 6`$ $`\langle P_5\rangle`$ (c/h) | $`L = 6`$ $`\sigma a_4^2`$ (c/h) | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1.000 | 1.3922 | 2.155 | 0.718 | `0.1531 / 0.1529` | `0.0428 / 0.0427` | `noise / noise` | `0.1526 / 0.1528` | `0.0427 / 0.0428` | `noise / noise` | Confined |
| 1.414 | 0.9845 | 2.155 | 1.437 | `0.1530 / 0.1532` | `0.0911 / 0.0914` | `noise / noise` | $`n/a`$ | $`n/a`$ | $`n/a`$ | Confined |
| 2.000 | 0.6961 | 2.155 | 2.873 | `0.1569 / 0.1567` | `0.2050 / 0.2050` | `noise / noise` | $`n/a`$ | $`n/a`$ | $`n/a`$ | Confined |
| 2.500 | 0.5569 | 2.155 | 4.489 | `0.1768 / 0.1761` | `0.3564 / 0.3545` | `noise / noise` | `0.1768 / 0.1765` | `0.3556 / 0.3549` | `noise / noise` | Confined |
| **2.600** | **0.5355** | **2.155** | **4.855** | **`0.3684 / 0.1883`** | **`0.5439 / 0.3943`** | **`0.163 / noise`** | $`n/a`$ | $`n/a`$ | $`n/a`$ | **1st-Order Transition ($`\Delta P_4 = 0.1800`$)** |
| 2.700 | 0.5156 | 2.155 | 5.236 | `0.4027 / 0.4023` | `0.5821 / 0.5820` | `0.131 / 0.136` | $`n/a`$ | $`n/a`$ | $`n/a`$ | Coulomb Deconfined |
| 2.800 | 0.4972 | 2.155 | 5.631 | `0.4279 / 0.4275` | `0.6107 / 0.6107` | `0.117 / 0.118` | `0.4264 / 0.4268` | `0.6099 / 0.6100` | `0.136 / 0.108` | Coulomb Deconfined |
| 3.000 | 0.4641 | 2.155 | 6.464 | `0.4639 / 0.4641` | `0.6540 / 0.6541` | `0.116 / 0.105` | `0.4639 / 0.4638` | `0.6541 / 0.6541` | `0.111 / 0.110` | Coulomb Deconfined |
| 3.500 | 0.3978 | 2.155 | 8.799 | `0.5281 / 0.5282` | `0.7294 / 0.7293` | `0.076 / 0.074` | `0.5285 / 0.5282` | `0.7296 / 0.7295` | `0.090 / 0.087` | Coulomb Deconfined |
| 4.000 | 0.3481 | 2.155 | 11.492 | `0.5741 / 0.5736` | `0.7801 / 0.7799` | `0.067 / 0.064` | $`n/a`$ | $`n/a`$ | $`n/a`$ | Coulomb Deconfined |

Raising $`\gamma`$ past the sharp first-order threshold **$`\gamma_c = 2.60 \pm 0.05`$** ($`\beta_{rect,c} = 4.85 \pm 0.20`$) locks the 5 slices together into the unified 4D zero mode ($`5 \beta_\triangle = 10.774`$), dropping the string tension cleanly into the weak-coupling Coulomb regime ($`\sigma a_4^2 = 0.089`$ at $`\gamma = 3.50`$ on $`L = 6`$) with $`< 0.001`$ finite-size drift between $`L = 4`$ and $`L = 6`$. The honest physical cost is that fixing $`g_5^2 / a_5 = 1.3922`$ at $`\gamma \ge 2.70`$ simultaneously sets $`g_5^2 / a_4 \le 0.516`$ and narrows the physical slab width to $`L_5^{phys} = 5 a_5 \le 1.85 a_4`$.

### 3B. Negative Control: Varying $`\gamma`$ at Fixed UV Bond-Unit Coupling $`g_5^2 / a_4 = 1.39224`$

Holding $`g_5^2 / a_4 = 1.39224`$ fixed ($`\beta_\triangle = 3 / (1.39224 \gamma)`$, $`\beta_{\mathrm{rect}} = \gamma / 1.39224`$) moves directly toward the continuous fifth-dimension Hamiltonian limit at fixed $`g_5^2 / a_4 = 1.39224`$. Across $`\gamma \in \{1.0, \sqrt{2}, 2.0, 3.0\}`$ on $`D_4 \times [0, 5]`$ ($`L = 4`$), the lattice stays deeply confined and $`\langle P_4\rangle`$ drops monotonically:
- $`\gamma = 1.000`$ ($`\beta_\triangle = 2.155, \beta_{\mathrm{rect}} = 0.718`$): $`\langle P_4\rangle = 0.1529`$, $`\langle P_5\rangle = 0.0427`$, $`\langle|L_4|\rangle = 0.0245`$ (Confined)
- $`\gamma = 1.414`$ ($`\beta_\triangle = 1.524, \beta_{\mathrm{rect}} = 1.016`$): $`\langle P_4\rangle = 0.0986`$, $`\langle P_5\rangle = 0.0613`$, $`\langle|L_4|\rangle = 0.0248`$ (Confined)
- $`\gamma = 2.000`$ ($`\beta_\triangle = 1.077, \beta_{\mathrm{rect}} = 1.437`$): $`\langle P_4\rangle = 0.0662`$, $`\langle P_5\rangle = 0.0894`$, $`\langle|L_4|\rangle = 0.0238`$ (Confined)
- $`\gamma = 3.000`$ ($`\beta_\triangle = 0.718, \beta_{\mathrm{rect}} = 2.155`$): $`\langle P_4\rangle = 0.0428`$, $`\langle P_5\rangle = 0.1404`$, $`\langle|L_4|\rangle = 0.0245`$ (Confined)

This independently confirms that the continuous-$`y`$ Kogut-Susskind $`\mathrm{SU}(3)`$ rotor limit on $`D_4`$ also confines at $`g_5^2 / a_4 = 1.39224`$ (where single-link mean-field theory overestimated $`g_{cont,c}^2`$), consistent with the exact 8,000-state closed-triangle non-perturbative wall discovered in [wall-breakers-chiral-33343-brane-and-d4-clusters.md](wall-breakers-chiral-33343-brane-and-d4-clusters.md).

### 3C. Isotropic ($`\gamma = 1`$) Layer-Count Scan at Fixed $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$

Holding $`\alpha_{\mathrm{GUT}}^{-1} = 4\pi L_5 / g_5^2 = 45.13`$ fixed on an isotropic $`\gamma = 1`$ slab sets $`g_5^2(L_5) = 0.27845 L_5`$:

| $`L_5`$ | $`g_5^2 = 4\pi L_5 / 45.13`$ | $`\beta_\triangle`$ | $`\beta_{\mathrm{rect}}`$ | $`\langle P_4\rangle`$ (c/h) | $`\langle P_5\rangle`$ (c/h) | $`\langle\vert L_4\vert \rangle`$ (c/h) | $`\sigma a_4^2`$ (c/h) | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **2** | 0.5569 | 5.387 | 1.796 | `0.7287 / 0.7285` | `0.5875 / 0.5881` | `0.250 / 0.244` | `0.075 / 0.078` | **Coulomb Deconfined** |
| **3** | 0.8353 | 3.591 | 1.197 | `0.5384 / 0.5396` | `0.2488 / 0.2568` | `0.085 / 0.075` | `0.245 / 0.212` | **Coulomb Edge ($`g_5^2 \approx g_{5,c}^2`$)** |
| 4 | 1.1138 | 2.693 | 0.898 | `0.2144 / 0.2147` | `0.0549 / 0.0550` | `0.027 / 0.025` | `noise / noise` | Confined |
| 5 | 1.3922 | 2.155 | 0.718 | `0.1527 / 0.1530` | `0.0429 / 0.0428` | `0.024 / 0.023` | `noise / noise` | Confined |

---

## 4. Brutally Honest Scientific Conclusion

1. **No free lunch from $`D_4`$ geometry alone under single-plaquette Wilson action:** Replacing $`\mathbb{Z}^4`$ with $`D_4`$ at isotropic spacing $`a_4 = a_5 = 1`$ does **not** rescue $`g_5^2 = 1.39224`$ into the 5D Coulomb phase. On the contrary, exact continuum action matching ($`\beta_\triangle = 3 / g_5^2`$, $`\beta_{\mathrm{rect}} = 1 / g_5^2`$) drops the 5D Coulomb boundary from $`g_{5,c}^2 = 1.34 \pm 0.02`$ ($`\mathbb{Z}^4`$ open) down to **$`g_{5,c,5D}^2 = 0.84 \pm 0.01`$** ($`D_4`$ open, verified on $`L = 6`$), with a narrow Fu-Nielsen decoupled-layer window between 0.84 and 0.88.
2. **Even on $`\mathbb{Z}^4 \times [0, 5]`$, open orbifold boundaries tip $`g_5^2 = 1.39224`$ into confinement:** Periodic $`\mathbb{Z}^4 \times S^1_5`$ straddles $`g_5^2 = 1.39224`$ right inside its first-order hysteresis loop ($`g_{5,c}^2 = 1.38 \pm 0.04`$), whereas open $`\mathbb{Z}^4 \times [0, 5]`$ shifts $`g_{5,c}^2`$ down to $`1.34 \pm 0.02`$, confining $`g_5^2 = 1.39224`$ cleanly on both $`L = 4`$ and $`L = 6`$.
3. **Three concrete, quantitative paths open a genuine non-perturbative $`\mathrm{SU}(3)`$ Coulomb phase on $`D_4 \times [0, L_5]`$ at $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$:**
   - **Anisotropic fifth-dimension spacing $`\gamma = a_4 / a_5 \ge 2.70`$ at fixed $`L_5 = 5`$** (first-order deconfinement at $`\gamma_c = 2.60 \pm 0.05`$, verified on $`L = 6`$ at $`\gamma = 2.80, 3.00, 3.50`$, corresponding to $`a_5 \le 0.37 a_4`$ and $`g_5^2 / a_4 \le 0.516`$).
   - **Thinner isotropic ($`\gamma = 1`$) gauge slab $`L_5 = 2`$ or $`L_5 = 3`$** ($`g_5^2 = 0.557`$ or 0.835, departing from the $`L_5 = \Delta D = 5`$ gravitational warp layer count).
   - **Beyond single-plaquette Wilson action on isotropic $`D_4 \times [0, 5]`$** (a $`1.70\times`$ shift in effective $`\beta`$, e.g. from Symanzik / fundamental-adjoint improvement, or direct cluster Monte Carlo of finite-dimensional quantum links with $`n_r \ge 2`$, since single-plaquette $`\mathrm{SU}(3)`$ Wilson action confines at isotropic $`g_5^2 = 1.39224`$).
