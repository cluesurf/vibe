# Non-Perturbative 5D SU(3) Lattice Monte Carlo on Warped AdS₅ {3, 3, 3, 4, 3} (D₄ × [0, L₅])

This study directly tests non-perturbative 5D SU(3) Wilson lattice gauge theory on the exact warped AdS₅ metric of the {3, 3, 3, 4, 3} honeycomb ($`ds^2 = dy^2 + a(y)^2 \delta_{\mu\nu} dx^\mu dx^\nu`$, k = 1, cell step $`d_{\mathrm{cell}} = \mathrm{arccosh}(3/2) = \ln(\varphi^2) = 0.96242365`$) on D₄ × [0, L₅] with zero external dependencies, exact 64-bit `SplitMix64` deterministic trajectories, cancellation-free high-α Kennedy-Pendleton updates, exact gauge-covariant rigid-column multigrid acceleration, and exact warped continuum $`F_{MN}^2`$ action matching. The specific physical question is whether replacing flat isotropic D₄ × [0, 5] (which confines at g₅² = 1.39224 with $`g_{5,c}^2 = 0.84 \pm 0.01`$, established in [five-d-su3-d4-monte-carlo.md](five-d-su3-d4-monte-carlo.md)) with the native {3, 3, 3, 4, 3} AdS₅ warped metric at zero tuned IR anisotropy ($`\gamma_{\mathrm{IR}} = 1`$) deconfines SU(3) at the minimal Pati-Salam unification coupling $`g_5^2 = 5 \cdot 4\pi / 45.13 = 1.3922416`$.

All simulation routines, warped continuum probes, high-α Bessel checks, and multigrid column updates live in [code/physics/warped-ads5-su3-d4-monte-carlo-lab.ts](../code/physics/warped-ads5-su3-d4-monte-carlo-lab.ts) and execute locally with fail-closed verification via [test/experiment/warped-ads5-su3-d4-monte-carlo-lab.ts](../test/experiment/warped-ads5-su3-d4-monte-carlo-lab.ts):

```sh
node --experimental-strip-types test/experiment/warped-ads5-su3-d4-monte-carlo-lab.ts
```

The production phase-diagram ensembles reported below span 119 independent cold/hot pairs (238 trajectories total, each using 120 thermalization sweeps plus 160 measurement sweeps with 1 single-link Cabibbo-Marinari heatbath sweep, nested gauge-covariant rigid-column heatbath sweeps across `[0, k]` for $`k = L_5 - 1 \text{–} 1`$, 2 single-link over-relaxation sweeps, and 2 rigid-column over-relaxation sweeps per compound sweep, plus 40 Wilson-loop snapshots per trajectory) across L = 4 (640 sites on L₅ = 5, 768 sites on L₅ = 6) and L = 6 (3,240 sites and 41,472 active links on L₅ = 5, 3,888 sites and 49,968 active links on L₅ = 6).

---

## Executive Verdict

| Regime & Discretization (D₄ × [0, L₅]) | Critical Couplings ($`\gamma_{\mathrm{IR}} = 1`$) or $`\gamma_{\mathrm{IR},c}`$ | UV + Bulk Slices ($`y = 0 \text{–} L_5 - 2`$) at g₅² = 1.39224 | IR Brane Slice (y = L₅ - 1) at g₅² = 1.39224 | Honest Non-Perturbative Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Flat D₄ × [0, 5] (γ = 1, L = 6)** | $`g_{5,c}^2 = 0.84 \pm 0.01`$ | **DEEP CONFINED** ($`\langle P_4\rangle = 0.1530`$, W(2,2) = noise) | **DEEP CONFINED** ($`\langle P_4\rangle = 0.1530`$, $`\langle P_5\rangle = 0.0427`$) | **FULL SLAB CONFINED** (baseline control) |
| **Warped AdS₅ L₅ = 5 IR-norm Midpoint ($`\gamma_{\mathrm{IR}} = 1`$, L = 4, 6)** | $`g_{5,c,\mathrm{IR}}^2 = 1.12 \pm 0.02`$, **$`g_{5,c,bulk}^2 = 2.65 \pm 0.03`$** (3.15× flat) | **4D COULOMB DECONFINED** ($`\langle P_4(0\text{–}3)\rangle = [0.768, 0.773, 0.755, 0.573]`$, $`\sigma_0 a_4^2 = 0.064`$, $`g_{4,eff}^2 = 0.546`$) | **DECOUPLED CONFINED** ($`\langle P_4(4)\rangle = 0.1557`$, $`\langle P_5(3)\rangle = 0.1383`$, $`C_L(0,4) \approx 0`$, $`\sigma_{\mathrm{IR}} = noise`$) | **SPLIT TWO-LAYER PHASE** (4-slice UV bulk deconfined with zero tuned $`\gamma_{\mathrm{IR}}`$, IR slice decoupled confined) |
| **Warped AdS₅ L₅ = 5 IR-norm Cell-Integral ($`\gamma_{\mathrm{IR}} = 1`$, L = 4, 6)** | $`g_{5,c,\mathrm{IR}}^2 = 1.18 \pm 0.02`$, **$`g_{5,c,bulk}^2 = 2.70 \pm 0.03`$** (3.21× flat) | **4D COULOMB DECONFINED** ($`\langle P_4(0\text{–}3)\rangle = [0.774, 0.778, 0.763, 0.596]`$, $`\sigma_0 a_4^2 = 0.063`$, $`g_{4,eff}^2 = 0.548`$) | **DECOUPLED CONFINED** ($`\langle P_4(4)\rangle = 0.1586`$, $`\langle P_5(3)\rangle = 0.1729`$, $`C_L(0,4) \approx 0.04`$, $`\sigma_{\mathrm{IR}} = noise`$) | **SPLIT TWO-LAYER PHASE** (cell-integral raises $`\beta_{\mathrm{rect}}`$ by 1.162×, shifting $`g_{5,c,\mathrm{IR}}^2`$ up 5%, IR still confined at $`\gamma_{\mathrm{IR}} = 1`$) |
| **Warped AdS₅ L₅ = 6 (Δ D = 5, a(0) = φ¹⁰) IR-norm Uniform ($`\gamma_{\mathrm{IR}} = 1`$, L = 4, 6)** | $`g_{5,c,\mathrm{IR}}^2 = 1.12 \pm 0.02`$, **$`g_{5,c,bulk}^2 = 3.35 \pm 0.04`$** (3.99× flat) | **5-SLICE 4D COULOMB DECONFINED** ($`\langle P_4(0\text{–}4)\rangle = [0.827, 0.828, 0.828, 0.792, 0.584]`$, $`\sigma_0 a_4^2 = 0.047`$, $`g_{4,eff}^2 = 0.395`$) | **DECOUPLED CONFINED** ($`\langle P_4(5)\rangle = 0.1557`$, $`\langle P_5(4)\rangle = 0.1388`$, $`C_L(0,5) \approx -0.05`$) | **5 LOCKED BULK SLICES AT EXACT $`\alpha_{4,bare}^{-1} = 45.13`$** (y = 0–4 carry full 5 / g₅², IR brane y = 5 decoupled) |
| **Warped AdS₅ L₅ = 6 Trapezoidal ($`\sum w_y = 5.0`$) & Fixed-$`\alpha_{\mathrm{GUT}}`$ (g₅² = 1.671, L = 6)** | Same two-scale split (y = 0–4 locked, y = 5 decoupled) | **4D COULOMB DECONFINED** (Trap: $`\langle P_4(0)\rangle = 0.801`$, $`g_{4,eff}^2 = 0.460`$. g₅²=1.671: $`\langle P_4(0)\rangle = 0.788`$, $`g_{4,eff}^2 = 0.522`$) | **DECOUPLED CONFINED** (Trap: $`\langle P_4(5)\rangle = 0.0676`$. g₅²=1.671: $`\langle P_4(5)\rangle = 0.1214`$) | **ROBUST TO BOUNDARY WEIGHTING** (UV+bulk remains deep Coulomb across every discretization) |
| **Warped AdS₅ L₅ = 5 Fixed $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ with Modest $`\gamma_{\mathrm{IR}}`$ (L = 4, 6)** | Smooth crossover peak **$`\gamma_{\mathrm{IR},peak} = 1.35 \pm 0.05`$** (mid) / **1.30 ± 0.05** (cell), full lock **$`\gamma_{\mathrm{IR}} \ge 1.50\text{–}1.60`$** | **FULL 5-SLICE 4D COULOMB** (L = 6, $`\gamma_{\mathrm{IR}} = 1.80`$: $`\langle P_4(0\text{–}3)\rangle = [0.808, 0.810, 0.808, 0.733]`$, $`g_{4,eff}^2 = 0.437`$) | **LOCKED 4D COULOMB** (L = 6, $`\gamma_{\mathrm{IR}} = 1.60`$: $`\langle P_4(4)\rangle = 0.390`$, $`\langle P_5(3)\rangle = 0.610`$, $`C_L = 0.77`$, $`\sigma_{\mathrm{IR}} = 0.089`$) | **FULL-SLAB COULOMB AT HALF FLAT ANISOTROPY** ($`\gamma_{\mathrm{IR}} = 1.50\text{–}1.60`$ vs flat $`\gamma_c = 2.60`$, zero hysteresis) |
| **Opposite-Sign UV-Normalized Control ($`a(0) = 1, a(4) = \varphi^{-8}`$, $`\gamma_{\mathrm{UV}} = 1`$, L = 4)** | All $`\beta_{\mathrm{rect}}(y) \le 0.32 < 0.718`$ | **DEEP CONFINED** ($`\langle P_4(0\text{–}3)\rangle = 0.1530`$, $`\langle P_5(0)\rangle = 0.0154`$) | **DEEP CONFINED** ($`\langle P_4(4)\rangle = 0.1530`$, $`\langle P_5(3)\rangle = 0.0000`$) | **CONFINED EVERYWHERE** (proves deconfinement comes from $`\gamma_{\mathrm{loc}}(y) = a(y) \gamma_{\mathrm{IR}} > 1`$ on IR-isotropic comoving grid) |

**Brutally honest physical verdict:** Native {3, 3, 3, 4, 3} AdS₅ warping on an IR-isotropic comoving D₄ × [0, L₅] slab ($`a(y_{\mathrm{IR}}) = 1`$, $`\gamma_{\mathrm{IR}} = 1.0`$, zero tuned anisotropy) produces a **two-zone warped phase** at the physical minimal Pati-Salam coupling g₅² = 1.39224, rather than a uniform all-slice phase. The **UV and bulk slices $`y = 0 \text{–} L_5 - 2`$** (4 slices on L₅ = 5, 5 slices on L₅ = 6 matching exact Δ D = 5) lock tightly together ($`\langle P_5(0)\rangle = 0.9935\text{–}0.9992`$, $`C_L(0, L_5 - 2) = 0.97\text{–}0.98`$) and **deconfine decisively into the weak-coupling 4D SU(3) Coulomb phase** ($`\langle P_4(0)\rangle = 0.768\text{–}0.830`$, rhombic $`\sigma a_4^2 = 0.046\text{–}0.064`$, finite-volume-corrected residual string tension $`\sigma_{\mathrm{res}} a_4^2 = 0.007\text{–}0.011`$, and exact $`g_{4,eff}^2 \propto g_5^2 / K_{\mathrm{locked}}`$ scaling), widening the bulk Coulomb window by **3.15× ($`g_{5,c,bulk}^2 = 2.65 \pm 0.03`$)** on L₅ = 5 and **3.99× ($`g_{5,c,bulk}^2 = 3.35 \pm 0.04`$)** on L₅ = 6. However, at strict $`\gamma_{\mathrm{IR}} = 1.0`$, the single **IR brane slice y = L₅ - 1** (coupled only by $`\beta_{\mathrm{rect}} = 1.880`$ midpoint or 2.184 cell-integral) **decouples into a 4D confined layer** ($`\langle P_4(\mathrm{IR})\rangle = 0.156\text{–}0.159`$, $`\langle P_5(\mathrm{IR})\rangle = 0.138\text{–}0.173`$, $`C_L(0, \mathrm{IR}) \approx 0`$), because its own decoupling threshold sits at **$`g_{5,c,\mathrm{IR}}^2 = 1.12 \pm 0.02`$** (midpoint) or **1.18 ± 0.02** (cell-integral), 18% to 24% below 1.39224. Pulling the IR slice itself into the deconfined Coulomb phase while keeping $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ fixed requires only a modest IR aspect ratio **$`\gamma_{\mathrm{IR}} \ge 1.50`$ (cell-integral) to 1.60 (midpoint)** (smooth crossover centered at $`\gamma_{\mathrm{IR},peak} = 1.30\text{–}1.35`$, nearly half of flat space's first-order $`\gamma_c = 2.60`$). Finally, the opposite-sign UV-normalized control (a(0) = 1, $`\gamma_{\mathrm{UV}} = 1`$) confines every slice completely, exposing an essential geometric caveat: on a fixed-comoving-N₄ lattice, $`\beta_{\mathrm{rect}}(y) = (\gamma_{\mathrm{IR}}^2 / (g_5^2/a_5)) a(y)^2`$ grows UV-ward precisely because the UV slices are coarse-grained at the IR momentum scale ($`a_{4,phys}(y) = a(y) a_5 \gg a_5`$), whereas an un-coarse-grained uniform-cell hyperbolic mesh with N₄(y) ∝ a(y)⁴ sites per horosphere remains a separate open computation.

---

## 1. Exact Warped AdS₅ Continuum Action Matching and Engine Verification

### Exact Continuum Derivation on $`ds^2 = dy^2 + a(y)^2 \delta_{\mu\nu} dx^\mu dx^\nu`$

For a 5D SU(3) gauge field $`A = A_\mu dx^\mu + A_5 dy`$ with $`F_{MN} = F_{MN}^a T^a`$ ($`\mathrm{Tr}(T^a T^b) = 1/2 \delta^{ab}`$) on the warped AdS₅ metric $`g_{\mu\nu} = a(y)^2 \delta_{\mu\nu}`$, g₅₅ = 1, $`\sqrt{g} = a(y)^4`$, the Euclidean continuum Yang-Mills action splits into two exact metric factors:

1. **4D slices (μ < ν, exact conformal invariance):** $`\sqrt{g} g^{\mu\rho} g^{\nu\sigma} = a(y)^4 \cdot a(y)^{-4} = 1`$. Every 4D D₄ slice $`y \in \{0, \text{–}., L_5 - 1\}`$ with comoving nearest-neighbor spacing a₄ = 1 ($`V_{site,4D}(D_4) = 1/2 a_4^4`$, 32 unique equilateral triangles per site) and transverse step $`a_5 = a_4 / \gamma_{\mathrm{IR}}`$ receives a strictly `a(y)`-independent coupling:

   $$\beta_\triangle(y) = \frac{3 w_y a_5}{g_5^2} = \frac{3 w_y}{\gamma_{\text{IR}} (g_5^2 / a_4)} = \frac{3 w_y}{g_5^2 / a_5}$$

   where $`w_y = 1`$ for uniform slice weighting ($`\sum w_y = L_5`$) or $`w_0 = w_{L_5 - 1} = 1/2`$, $`w_{interior} = 1`$ for trapezoidal weighting ($`\sum w_y = L_5 - 1 = \Delta D`$).
2. **5D vertical intervals ($`y \leftrightarrow y + 1`$, exact warp amplification):** $`\sqrt{g} g^{\mu\rho} g^{55} = a(y)^4 \cdot a(y)^{-2} \cdot 1 = a(y)^2`$. Because the comoving holonomy around a vertical rectangle along eₐ is $`U_{\mathrm{rect}} = \exp(i a_5 e_a^\mu F_{\mu5})`$, summing over the 12 forward D₄ links per site ($`\sum_a e_a^\mu e_a^\nu = 3 a_4^2 \delta^{\mu\nu}`$) and integrating $`\int_{y a_5}^{(y+1) a_5} a(s)^2 ds`$ matches the continuum action identically with:

   $$\beta_{\text{rect}}(y) = \frac{a_4^2}{a_5 g_5^2} \, \overline{a^2}(y) = \frac{\gamma_{\text{IR}}^2}{g_5^2 / a_5} \, \overline{a^2}(y) = \frac{1}{g_5^2 / a_5} \, \overline{\gamma_{\text{loc}}^2}(y)$$

   where $`\gamma_{\mathrm{loc}}(y) \equiv a_{4,phys}(y) / a_5 = a(y) \gamma_{\mathrm{IR}}`$ is the exact local proper aspect ratio of a lattice cell at slice y. On the {3, 3, 3, 4, 3} honeycomb ($`d_{\mathrm{cell}} = \mathrm{arccosh}(3/2) = \ln(\varphi^2) = 0.96242365`$, $`e^{d_{\mathrm{cell}}} = \varphi^2 = 2.61803399`$), for IR-normalized $`a(y) = \exp((L_5 - 1 - y) d_{\mathrm{cell}})`$ (a(L₅ - 1) = 1):
   - **Midpoint discretization:** $`a^2_{\mathrm{mid}}(y) = a(y + 1/2)^2 = \varphi^{4(L_5 - 3/2 - y)}`$. At $`L_5 = 5, g_5^2 = 1.39224, \gamma_{\mathrm{IR}} = 1`$: $`\beta_{\mathrm{rect}} = [605.50, 88.34, 12.89, 1.880]`$. At L₅ = 6: $`\beta_{\mathrm{rect}} = [4150.14, 605.50, 88.34, 12.89, 1.880]`$.
   - **Exact cell-averaged integral:** $`a^2_{\mathrm{cell}}(y) = (a(y)^2 - a(y + 1)^2) / (2 d_{\mathrm{cell}}) = (\sinh(d_{\mathrm{cell}}) / d_{\mathrm{cell}}) \cdot a^2_{\mathrm{mid}}(y) = 1.1616859 \cdot a^2_{\mathrm{mid}}(y)`$. At $`L_5 = 5, g_5^2 = 1.39224, \gamma_{\mathrm{IR}} = 1`$: $`\beta_{\mathrm{rect}} = [703.40, 102.62, 14.97, 2.184]`$. At L₅ = 6: $`\beta_{\mathrm{rect}} = [4821.16, 703.40, 102.62, 14.97, 2.184]`$.
   - **Opposite-sign UV-normalized control ($`a(0) = 1, a(y) = \varphi^{-2y}`$, $`\gamma_{\mathrm{UV}} = 1`$):** $`\beta_{\mathrm{rect}} = [0.2744, 0.0400, 0.0058, 0.00085]`$ (midpoint) and `[0.3187, 0.0465, 0.0068, 0.00099]` (cell-integral).

### Cancellation-Free High-α Heatbath and Exact Gauge-Covariant Rigid-Column Acceleration

Because $`\beta_{\mathrm{rect}}(0)`$ reaches 605 to 4,821 (giving 24-rectangle vertical-link staples with `α = (2/3) ||V|| ~ 10⁴` to 8 × 10⁴), two algorithmic upgrades are essential and verified fail-closed before any production run:

1. **Cancellation-free Kennedy-Pendleton SU(2) heatbath:** Returning delta = (1 - x₀) / 2 directly and computing $`\sin(\theta) = 2 \sqrt{delta (1 - delta)}`$ eliminates catastrophic 1 - x₀² cancellation up to α = 10⁵ and beyond, matching both exact $`1 - I_2(\alpha) / I_1(\alpha)`$ and exact second-moment $`\langle \sin^2 \theta\rangle = (3 / \alpha) (I_2(\alpha) / I_1(\alpha))`$ across $`\alpha \in \{0.3, 1, 2, 5, 500, 2000, 10000, 100000\}`$.
2. **Exact gauge-covariant rigid-column multigrid heatbath and over-relaxation:** Standard single-link updates across $`\beta_{\mathrm{rect}} \sim 700`$ to 4,800 suffer diffusive critical slowing down ($`\tau \sim \beta_{\mathrm{rect}} / \beta_\triangle \sim 300\text{–}2{,}000`$ sweeps). Simultaneously updating an entire vertical stack of horizontal links across slices y ∈ [y₀, y₁] via parallel-transported left multiplication $`U'_a(x, y) = (W_y^{\dagger} R W_y) U_a(x, y)`$ (where $`W_y = U_5(x, y_0) \cdots U_5(x, y - 1)`$) leaves **every internal 5D rectangle in [y₀, y₁ - 1] identically invariant** ($`\Delta S_{\mathrm{int}} = 0`$ algebraically, regardless of how large $`\beta_{\mathrm{rect}}`$ is) while keeping total action strictly linear in R: $`\Delta S(R) = -(1/3) \mathrm{Re} \mathrm{Tr}((R - I) \Omega_{\mathrm{col}})`$. Sweeping nested prefix stacks `[0, k]` ($`k = L_5 - 1 \text{–} 1`$) by Cabibbo-Marinari heatbath and microcanonical over-relaxation obeys exact detailed balance and collapses cold-vs-hot equilibration at $`\beta_{\mathrm{rect}}(0) = 4{,}821`$ (49,968 links) to ≤ 0.0001 discrepancy.

### Automated Fail-Closed Engine Audit Results

| Verification Check (`test/experiment/warped-ads5-su3-d4-monte-carlo-lab.ts`) | Measured Error or Value | Tolerance / Exact Target | Status |
| :--- | :--- | :--- | :---: |
| Fast 64-bit `SplitMix64` vs exact `BigInt` reference (1,000 draws) | `1,000 / 1,000` bit-identical (`true`) | exact 0 bit mismatch | PASS |
| Bessel ratio $`1 - I_2(\alpha) / I_1(\alpha)`$ power series vs Hankel asymptotic at α = 30 | 1.46 × 10⁻¹⁶ | < 10⁻¹¹ | PASS |
| High-α Kennedy-Pendleton $`\langle2 \delta\rangle`$ & $`\langle \sin^2 \theta\rangle`$ (32,000 samples each, $`\alpha \in [0.3, 10^5]`$) | max $`\vert Z\vert = 2.12`$ (α = 10⁵: exact $`1.50000 \times 10^{-5}`$, meas $`1.50352 \times 10^{-5}`$, Z = 0.51) | < 4.5 | PASS |
| Warped continuum Abelian linear slab ($`F_{01}, F_{02}, F_{05}`$, ε = 10⁻⁴, mid & cell, IR & UV, L₅ = 5, 6) | max rel error 1.04 × 10⁻¹⁰ (total & per-slice/interval) | < 10⁻⁹ | PASS |
| Warped non-Abelian open slab ($`F_{01}, F_{02}, F_{05}`$, $`\alpha = 2 \times 10^{-3}`$, full `WarpedSu3GaugeField5D`) | max rel error 5.00 × 10⁻⁷ (total & per-slice/interval) | < 10⁻⁶ | PASS |
| SU(3) unitarity $`\Vert \Vert U^{\dagger}U - I\Vert \Vert _\infty`$ and $`\vert \det U - 1\vert`$ after warped compound sweep | 8.88 × 10⁻¹⁶ and 8.89 × 10⁻¹⁶ | < 10⁻¹³ | PASS |
| Single-link staple identity across all slices y = 0–4 and intervals y = 0–3 ($`\beta_{\mathrm{rect}} \le 703`$) | 1.07 × 10⁻¹¹ | < 10⁻⁹ | PASS |
| Collective rigid-column staple identity across `[0..4]`, `[0..3]`, `[0..2]`, `[1..4]` | 4.82 × 10⁻¹² | < 10⁻⁹ | PASS |
| Single-link and rigid-column microcanonical over-relaxation action drift | 7.28 × 10⁻¹² and 5.82 × 10⁻¹¹ | < 10⁻⁸ | PASS |
| Local SU(3) gauge invariance (Δ S, all slice $`P_4/P_5/\vert L_4\vert /W`$, and polar zero-mode $`W_{\mathrm{zm}}`$) | $`\Delta S = 7.28 \times 10^{-12}`$, $`\Delta Obs = 1.11 \times 10^{-16}`$ | < 10⁻⁹, < 10⁻¹² | PASS |
| Weak-coupling warped equipartition $`\langle S\rangle / [4 (N_{\mathrm{link}} - N_{\mathrm{site}} + 1)]`$ at g₅² = 0.05 | 1.0055 | 1.00 ± 0.04 | PASS |
| Detailed-balance cross-check: column-accelerated vs pure single-link ($`g_5^2 = 0.90, d = 0.30`$) | Z(P₄) = 2.47, Z(P₅) = 0.69 | < 4.0 | PASS |

---

## 2. Exact Physical Point $`g_5^2 = 1.39224, \gamma_{\mathrm{IR}} = 1.0`$: Slice-by-Slice L = 6 Profiles

### 2A. D₄ × [0, 5] (L₅ = 5, L = 6, 3,240 Sites, 41,472 Active Links, Cold / Hot)

#### Midpoint Warp Weights ($`a(y + 1/2)^2 = [843.0, 123.0, 17.94, 2.618]`$, $`\gamma_{\mathrm{IR}} = 1.0`$)

| Slice y | `a(y)` | $`\beta_\triangle`$ | ⟨ P₄(y)⟩ Cold / Hot | $`\chi_{P_4}(y)`$ (c/h) | $`\langle\vert L_4(y)\vert \rangle`$ (c/h) | $`\sigma_{\mathrm{rh}}(y) a_4^2`$ (c/h) | $`\beta_{\mathrm{rect}}(y)`$ | ⟨ P₅(y)⟩ Cold / Hot | $`C_L(y, y+1)`$ (c/h) | Local Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0 (UV) | 46.98 | 2.155 | `0.7679(1) / 0.7679(1)` | `0.035 / 0.045` | `0.252 / 0.137` | `0.065(1) / 0.063(2)` | 605.50 | `0.9935(0) / 0.9935(0)` | `0.999 / 0.998` | **4D Coulomb (Locked)** |
| 1 | 17.94 | 2.155 | `0.7730(1) / 0.7730(1)` | `0.032 / 0.041` | `0.256 / 0.138` | `0.066(2) / 0.064(1)` | 88.34 | `0.9596(0) / 0.9596(0)` | `0.997 / 0.989` | **4D Coulomb (Locked)** |
| 2 (mid) | 6.85 | 2.155 | `0.7548(1) / 0.7547(1)` | `0.034 / 0.044` | `0.245 / 0.130` | `0.066(1) / 0.066(1)` | 12.89 | `0.8056(1) / 0.8056(1)` | `0.973 / 0.924` | **4D Coulomb (Locked)** |
| 3 (pre-IR) | 2.62 | 2.155 | `0.5730(2) / 0.5729(2)` | `0.118 / 0.134` | `0.125 / 0.069` | `0.077(3) / 0.073(2)` | 1.88 | `0.1382(3) / 0.1384(3)` | −0.061 / -0.004 | **4D Coulomb (Locked)** |
| **4 (IR)** | **1.00** | **2.155** | **`0.1554(1) / 0.1560(3)`** | `0.072 / 0.113` | **`0.030 / 0.029`** | **`noise / noise`** | `-` | `-` | `-` | **Decoupled Confined** |

#### Cell-Integral Warp Weights ($`a^2_{\mathrm{cell}} = [979.3, 142.9, 20.85, 3.041]`$, $`\gamma_{\mathrm{IR}} = 1.0`$)

| Slice y | `a(y)` | $`\beta_\triangle`$ | ⟨ P₄(y)⟩ Cold / Hot | $`\chi_{P_4}(y)`$ (c/h) | $`\langle\vert L_4(y)\vert \rangle`$ (c/h) | $`\sigma_{\mathrm{rh}}(y) a_4^2`$ (c/h) | $`\beta_{\mathrm{rect}}(y)`$ | ⟨ P₅(y)⟩ Cold / Hot | $`C_L(y, y+1)`$ (c/h) | Local Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0 (UV) | 46.98 | 2.155 | `0.7737(1) / 0.7738(1)` | `0.033 / 0.038` | `0.228 / 0.293` | `0.063(1) / 0.063(1)` | 703.40 | `0.9944(0) / 0.9944(0)` | `1.000 / 1.000` | **4D Coulomb (Locked)** |
| 1 | 17.94 | 2.155 | `0.7782(1) / 0.7784(1)` | `0.034 / 0.035` | `0.232 / 0.297` | `0.063(1) / 0.063(1)` | 102.62 | `0.9648(0) / 0.9647(0)` | `0.997 / 0.998` | **4D Coulomb (Locked)** |
| 2 (mid) | 6.85 | 2.155 | `0.7632(1) / 0.7632(1)` | `0.038 / 0.039` | `0.226 / 0.285` | `0.064(1) / 0.064(1)` | 14.97 | `0.8259(1) / 0.8259(1)` | `0.976 / 0.983` | **4D Coulomb (Locked)** |
| 3 (pre-IR) | 2.62 | 2.155 | `0.5959(1) / 0.5960(2)` | `0.080 / 0.110` | `0.127 / 0.159` | `0.072(2) / 0.073(3)` | 2.18 | `0.1727(3) / 0.1731(5)` | `0.069 / 0.006` | **4D Coulomb (Locked)** |
| **4 (IR)** | **1.00** | **2.155** | **`0.1584(2) / 0.1587(2)`** | `0.093 / 0.103` | **`0.028 / 0.028`** | **`noise / noise`** | `-` | `-` | `-` | **Decoupled Confined** |

### 2B. D₄ × [0, 6] (L₅ = 6, Exact Δ D = 5 Geodesic Span $`a(0) = \varphi^{10} = 122.99`$, L = 6, 49,968 Links)

With 6 shells y = 0–5 separated by 5 intervals (Δ D = 5), 5 locked slices (y = 0–4) sit above the single IR-most link $`y = 4 \leftrightarrow 5`$ ($`\beta_{\mathrm{rect}}(4) = 1.880`$ midpoint / 2.184 cell-integral). In the uniform g₅² = 1.39224 ensemble, those 5 locked UV+bulk slices carry the exact minimal Pati-Salam bare zero-mode coupling $`1 / g_{4,bare,\mathrm{UV}}^2 = 5 / 1.39224 \Rightarrow \alpha_{4,bare}^{-1} = 45.13`$:

| Slice y | `a(y)` | Uniform Midpoint ⟨ P₄⟩ (g₅²=1.392) | Uniform Cell-Int ⟨ P₄⟩ (g₅²=1.392) | Trapezoidal Mid ⟨ P₄⟩ ($`\sum w=5`$) | Uniform Fixed-$`\alpha_{\mathrm{GUT}}`$ Mid ⟨ P₄⟩ (g₅²=1.671) | $`\beta_{\mathrm{rect}}(y)`$ (Mid 1.392) | ⟨ P₅(y)⟩ (Uni Mid 1.392) | $`C_L(y, y+1)`$ (Uni Mid) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 (UV) | 122.99 | `0.8270 / 0.8269` | `0.8303 / 0.8303` | `0.8009 / 0.8008` | `0.7883 / 0.7883` | `4150.14` | `0.9990 / 0.9990` | `1.000 / 1.000` |
| 1 | 46.98 | `0.8281 / 0.8281` | `0.8313 / 0.8313` | `0.8025 / 0.8024` | `0.7896 / 0.7896` | 605.50 | `0.9935 / 0.9936` | `1.000 / 1.000` |
| 2 | 17.94 | `0.8281 / 0.8281` | `0.8315 / 0.8314` | `0.8048 / 0.8046` | `0.7895 / 0.7895` | 88.34 | `0.9604 / 0.9604` | `0.999 / 0.998` |
| 3 | 6.85 | `0.7917 / 0.7917` | `0.8004 / 0.8004` | `0.7762 / 0.7762` | `0.7464 / 0.7466` | 12.89 | `0.8097 / 0.8096` | `0.982 / 0.975` |
| 4 (pre-IR) | 2.62 | `0.5839 / 0.5842` | `0.6080 / 0.6079` | `0.5789 / 0.5788` | `0.4964 / 0.4961` | 1.88 | `0.1385 / 0.1390` | −0.012 / -0.095 |
| **5 (IR)** | **1.00** | **`0.1557 / 0.1556`** | **`0.1591 / 0.1589`** | **`0.0675 / 0.0676`** | **`0.1214 / 0.1213`** | `-` | `-` | `-` |

Finite-size agreement between L = 4 and L = 6 across all eight $`g_5^2 = 1.39224 / 1.67069`$ physical ensembles is tighter than 0.0005 on every plaquette (for instance L₅ = 5 midpoint UV-bulk average `0.7175 / 0.7171` on L = 4 vs `0.7172 / 0.7171` on L = 6, and L₅ = 6 uniform midpoint `0.7718 / 0.7718` on L = 4 vs `0.7717 / 0.7718` on L = 6), while the decoupled IR slice Polyakov loop scales down strictly as the $`1 / \sqrt{N}_{\mathrm{loops}}`$ confined noise floor ($`0.053 \times (4/6)^{3/2} = 0.0289`$ vs measured 0.0288).

### 2C. Opposite-Sign UV-Normalized Control ($`a(0) = 1, a(y) = \varphi^{-2y}`$, $`\gamma_{\mathrm{UV}} = 1.0`$, L = 4)

Reversing the coordinate normalization so that the lattice is isotropic at the UV brane (a(0) = 1) and contracts exponentially toward the IR brane ($`a(4) = \varphi^{-8} = 0.0213`$) drives every vertical coupling below the flat value ($`\beta_{\mathrm{rect}}(0) = 0.274`$ midpoint / 0.319 cell-integral, dropping to 0.00085 at y = 3). Every slice immediately decouples and confines identically to an isolated 4D D₄ layer:

- L₅ = 5 midpoint (`UV-norm`): $`\langle P_4(\mathrm{UV}-bulk)\rangle = 0.1530 / 0.1532`$, $`\langle P_4(\mathrm{IR})\rangle = 0.1524 / 0.1535`$, $`\langle P_5(3)\rangle = -0.0001 / -0.0004`$, σ = noise on every slice ($`FULL_{\mathrm{SLAB},\mathrm{CONFINED}}`$).
- L₅ = 5 cell-integral (`UV-norm`): $`\langle P_4(\mathrm{UV}-bulk)\rangle = 0.1527 / 0.1529`$, $`\langle P_4(\mathrm{IR})\rangle = 0.1530 / 0.1526`$, $`\langle P_5(3)\rangle = 0.0001 / 0.0009`$ ($`FULL_{\mathrm{SLAB},\mathrm{CONFINED}}`$).
- L₅ = 6 midpoint (`UV-norm`): $`\langle P_4(\mathrm{UV}-bulk)\rangle = 0.1526 / 0.1527`$, $`\langle P_4(\mathrm{IR})\rangle = 0.1531 / 0.1531`$, $`\langle P_5(4)\rangle = 0.0003 / 0.0004`$ ($`FULL_{\mathrm{SLAB},\mathrm{CONFINED}}`$).

---

## 3. Full g₅² Warped Phase Diagram at $`\gamma_{\mathrm{IR}} = 1.0`$: Two Distinct Critical Boundaries

Scanning $`g_5^2 \in [0.50, 5.00]`$ at strict $`\gamma_{\mathrm{IR}} = 1.0`$ exposes **two sharply separated phase transitions** on the warped AdS₅ slab: first the single IR brane slice y = L₅ - 1 decouples at $`g_{5,c,\mathrm{IR}}^2`$, and much later the locked UV+bulk system $`y = 0 \text{–} L_5 - 2`$ crosses into 4D confinement at $`g_{5,c,bulk}^2`$.

### 3A. L₅ = 5 Midpoint Coupling Scan (L = 4 Full Scan + L = 6 Verification, $`\gamma_{\mathrm{IR}} = 1.0`$)

| g₅² | ⟨ P₄(0)⟩ (c/h) | ⟨ P₄(3)⟩ (c/h) | ⟨ P₄(4)⟩ IR (c/h) | ⟨ P₅(3)⟩ IR (c/h) | $`\chi_{P_4}(0)`$ | $`\chi_{P_4}(4)`$ | $`\chi_{P_5}(3)`$ | $`C_L(0,4)`$ | σ₀ a₄² / $`\sigma_{\mathrm{IR}} a_4^2`$ | L = 6 Check (P₄(0) / P₄(4)) | Phase Regime |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 0.500 | `0.9217 / 0.9218` | `0.8596 / 0.8595` | `0.7801 / 0.7793` | `0.8102 / 0.8097` | 0.00 | 0.03 | 0.02 | 0.99 | `0.016 / 0.044` | n/a | Full-Slab Coulomb |
| 0.800 | `0.8730 / 0.8730` | `0.7711 / 0.7715` | `0.6224 / 0.6219` | `0.6734 / 0.6743` | 0.01 | 0.12 | 0.06 | 0.97 | `0.026 / 0.078` | `0.8729 / 0.6221` | Full-Slab Coulomb |
| 1.000 | `0.8390 / 0.8389` | `0.7095 / 0.7094` | `0.4878 / 0.4897` | `0.5564 / 0.5576` | 0.02 | 0.28 | 0.11 | 0.82 | `0.037 / 0.144` | `0.8390 / 0.4887` | Full-Slab Coulomb |
| 1.080 | `0.8251 / 0.8247` | `0.6838 / 0.6830` | `0.4117 / 0.4122` | `0.4877 / 0.4874` | 0.02 | 0.36 | 0.16 | 0.75 | `0.041 / 0.197` | n/a | Full-Slab Coulomb |
| **1.120** | `0.8182 / 0.8181` | `0.6691 / 0.6692` | **`0.3449 / 0.3368`** | **`0.4178 / 0.4086`** | 0.02 | **`0.73 / 0.64`** | **`0.36 / 0.38`** | 0.54 | `0.045 / 0.228` | **`0.8179 / 0.3386`** ($`\chi_{\mathrm{IR}} = 0.82`$) | **IR Decoupling Peak ($`g_{5,c,\mathrm{IR}}^2 = 1.12`$)** |
| 1.160 | `0.8102 / 0.8105` | `0.6496 / 0.6499` | `0.2188 / 0.2171` | `0.2212 / 0.2218` | 0.03 | 0.18 | 0.27 | 0.06 | `0.046 / noise` | n/a | UV Coulomb + IR Confined |
| **1.392** | **`0.7685 / 0.7680`** | **`0.5730 / 0.5728`** | **`0.1562 / 0.1549`** | **`0.1384 / 0.1385`** | 0.03 | 0.09 | 0.10 | 0.07 | **`0.061 / noise`** | **`0.7679 / 0.1557`** | **Physical Point (UV Coulomb + IR Confined)** |
| 1.800 | `0.6880 / 0.6884` | `0.4366 / 0.4378` | `0.1104 / 0.1105` | `0.0949 / 0.0953` | 0.06 | 0.08 | 0.08 | −0.01 | `0.100 / noise` | `0.6875 / 0.1105` | UV Coulomb + IR Confined |
| 2.200 | `0.5946 / 0.5949` | `0.2995 / 0.2984` | `0.0866 / 0.0865` | `0.0743 / 0.0740` | 0.11 | 0.09 | 0.07 | 0.00 | `0.158 / noise` | `0.5946 / 0.0866` | UV Coulomb + IR Confined |
| 2.550 | `0.4814 / 0.4808` | `0.1863 / 0.1866` | `0.0726 / 0.0731` | `0.0623 / 0.0625` | 0.26 | 0.06 | 0.06 | −0.02 | `0.335 / noise` | `0.4792 / 0.0733` | UV Coulomb Edge |
| 2.600 | `0.4499 / 0.4518` | `0.1677 / 0.1673` | `0.0716 / 0.0722` | `0.0609 / 0.0609` | 0.57 | 0.06 | 0.06 | −0.01 | `0.436 / noise` | n/a | UV Bulk Transition |
| **2.650** | **`0.3599 / 0.3572`** | `0.1335 / 0.1316` | `0.0700 / 0.0701` | `0.0595 / 0.0585` | **`0.78 / 0.70`** | 0.06 | 0.06 | 0.00 | `0.760 / noise` | n/a | **UV Bulk Peak ($`g_{5,c,bulk}^2 = 2.65`$)** |
| 2.800 | `0.2769 / 0.2785` | `0.1022 / 0.1032` | `0.0656 / 0.0659` | `0.0560 / 0.0562` | 0.25 | 0.07 | 0.07 | −0.01 | `noise / noise` | `0.2764 / 0.0657` | Full-Slab Confined |
| 3.500 | `0.1687 / 0.1690` | `0.0605 / 0.0607` | `0.0516 / 0.0514` | `0.0443 / 0.0443` | 0.11 | 0.06 | 0.06 | −0.01 | `noise / noise` | `0.1694 / 0.0514` | Deep Confined |

### 3B. Comparison Across Discretization and Layer Count (L₅ = 5 Cell-Integral and L₅ = 6 Uniform Midpoint)

| Warped Ensemble ($`\gamma_{\mathrm{IR}} = 1.0`$) | Locked UV+Bulk Slices `K_lock` | IR Decoupling Peak $`g_{5,c,\mathrm{IR}}^2`$ ($`\chi_{\mathrm{IR}} / \chi_{P_5}`$) | UV+Bulk Peak $`g_{5,c,bulk}^2`$ ($`\chi_{P_4}(0)`$) | Ratio $`g_{5,c,bulk}^2 / g_{5,c,flat}^2`$ | Scaling Check $`3 K_{\mathrm{lock}} / g_{5,c,bulk}^2`$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Flat D₄ × [0, 5] (open) | 0 (isotropic) | 0.84 ± 0.01 (5D) / 0.88 (4D) | 0.84 ± 0.01 | 1.00× | 3.41 (1-slice 4D crossover) |
| **L₅ = 5 Midpoint** | **4** (y = 0–3) | **1.12 ± 0.02** ($`\chi_{\mathrm{IR}} = 0.82`$, $`\chi_{P_5} = 0.46`$ on L = 6) | **2.65 ± 0.03** (χ₀ = 0.78) | **3.15×** | 4.53 (effective 3.41 after `y=3` partial load) |
| **L₅ = 5 Cell-Integral** | **4** (y = 0–3) | **1.18 ± 0.02** ($`\chi_{\mathrm{IR}} = 0.50`$ at 1.16, $`\chi_{P_5} = 0.58`$ at 1.20) | **2.70 ± 0.03** (χ₀ = 0.75) | **3.21×** | 4.44 (+1.9% over midpoint) |
| **L₅ = 6 (Δ D = 5) Midpoint** | **5** (y = 0–4) | **1.12 ± 0.02** (identical $`\beta_{\mathrm{rect}}(\mathrm{IR}) = \varphi^2 / g_5^2`$) | **3.35 ± 0.04** (χ₀ = 1.00) | **3.99×** | 4.48 (exact 5 / 4 = 1.25× of 2.65 → 3.31!) |

Notice the exact geometric scaling of the UV+bulk critical coupling: increasing L₅ from 5 (4 locked UV+bulk slices) to 6 (5 locked UV+bulk slices) raises $`g_{5,c,bulk}^2`$ by 3.35 / 2.65 = 1.264, matching the exact slice ratio 5 / 4 = 1.250 to 1%, because the UV bulk behaves non-perturbatively as a single 4D SU(3) theory with effective coupling $`\beta_{4D,eff} \approx K_{\mathrm{lock}} \beta_\triangle`$ whose 4D D₄ crossover sits near $`\beta_{4D,eff} \approx 3.41`$ (plus finite $`\beta_{\mathrm{rect}}(L_5 - 3)`$ renormalization from the pre-IR slice).

---

## 4. IR-Slice Locking Threshold $`\gamma_{\mathrm{IR}}`$ at Fixed $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ (g₅² / a₅ = 1.39224)

Holding L₅ = 5 and fixing $`\alpha_{\mathrm{GUT}}^{-1} = 45.13`$ ($`\beta_\triangle = 2.1548`$ strictly constant on all 5 slices) while raising the IR-brane aspect ratio $`\gamma_{\mathrm{IR}} = a_{4,phys}(\mathrm{IR}) / a_5`$ scales $`\beta_{\mathrm{rect}}(y) = \gamma_{\mathrm{IR}}^2 a^2_{\mathrm{bar}}(y) / 1.39224`$ identically across all intervals.

| $`\gamma_{\mathrm{IR}}`$ | $`\beta_{\mathrm{rect}}(3)`$ Mid / Cell | L = 4 Mid P₄(0) | L = 4 Mid P₄(4) (c/h) | L = 4 Mid P₅(3) (c/h) | $`\chi_{\mathrm{IR}}`$ / $`\chi_{P_5}`$ (Mid L = 4) | $`C_L(0,4)`$ Mid L = 4 | L = 6 Mid P₄(4) / P₅(3) / $`C_L`$ | L = 4 Cell P₄(4) / P₅(3) / $`C_L`$ | IR Slice Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1.00 | `1.88 / 2.18` | 0.7683 | `0.1562 / 0.1549` | `0.1384 / 0.1385` | `0.09 / 0.10` | 0.07 | $`0.1557 / 0.1383 / -0.02`$ | $`0.1591 / 0.1723 / -0.02`$ | Decoupled Confined |
| 1.15 | `2.49 / 2.89` | 0.7782 | `0.1635 / 0.1645` | `0.2131 / 0.2147` | `0.13 / 0.15` | 0.06 | n/a | `0.1840 / 0.2926 / 0.08` | Decoupled Confined |
| 1.25 | `2.94 / 3.41` | 0.7842 | `0.1879 / 0.1889` | `0.3048 / 0.3029` | `0.25 / 0.28` | 0.05 | n/a | n/a | Crossover Onset |
| **1.30** | `3.18 / 3.69` | 0.7869 | `0.2201 / 0.2171` | `0.3743 / 0.3695` | `0.38 / 0.32` | 0.16 | `0.2199 / 0.3740 / 0.08` | **`0.3013 / 0.4989 / 0.55`** ($`\chi_{\mathrm{IR}} = 0.42`$) | **Cell Peak ($`\gamma_{\mathrm{IR},peak} = 1.30`$)** |
| **1.35** | `3.43 / 3.98` | 0.7898 | **`0.2626 / 0.2627`** | **`0.4442 / 0.4437`** | **`0.53 / 0.26`** | 0.43 | n/a | n/a | **Mid Peak ($`\gamma_{\mathrm{IR},peak} = 1.35`$)** |
| 1.40 | `3.69 / 4.28` | 0.7922 | `0.2990 / 0.3002` | `0.4949 / 0.4965` | `0.39 / 0.16` | 0.62 | `0.3005 / 0.4972 / 0.24` | `0.3571 / 0.5688 / 0.74` | Partial IR Lock |
| **1.50** | `4.23 / 4.92` | 0.7973 | `0.3540 / 0.3543` | `0.5646 / 0.5649` | `0.32 / 0.09` | 0.72 | `0.3526 / 0.5635 / 0.54` | **`0.3955 / 0.6156 / 0.80`** ($`\sigma_{\mathrm{IR}} = 0.068`$) | **Cell Full-Slab Coulomb** |
| **1.60** | `4.81 / 5.59` | 0.8013 | **`0.3902 / 0.3896`** | **`0.6091 / 0.6079`** | `0.26 / 0.06` | **0.81** | **`0.3904 / 0.6094 / 0.77`** ($`\sigma_{\mathrm{IR}} = 0.089`$) | `0.4281 / 0.6531 / 0.91` | **Mid Full-Slab Coulomb** |
| 1.80 | `6.09 / 7.08` | 0.8081 | `0.4459 / 0.4462` | `0.6739 / 0.6737` | `0.22 / 0.04` | 0.92 | `0.4463 / 0.6740 / 0.88` ($`\sigma_{\mathrm{IR}} = 0.079`$) | n/a | Deep Full-Slab Coulomb |
| 2.00 | `7.52 / 8.74` | 0.8139 | `0.4889 / 0.4897` | `0.7195 / 0.7200` | `0.16 / 0.03` | 0.93 | `0.4897 / 0.7201 / 0.92` ($`\sigma_{\mathrm{IR}} = 0.069`$) | `0.5177 / 0.7488 / 0.95` | Deep Full-Slab Coulomb |

Two sharp physical contrasts with flat D₄ × [0, 5] stand out immediately:

1. **Smooth crossover instead of first-order hysteresis:** Across the entire transition band $`\gamma_{\mathrm{IR}} \in [1.25, 1.60]`$ on both L = 4 and L = 6, cold and hot trajectories converge to < 0.001 with zero hysteresis, and $`\chi_{\mathrm{IR}}`$ stays bounded (0.38–0.53 on L = 4, 0.36–0.38 on L = 6). Because slice y = 3 is already ordered by the locked UV bulk, $`\beta_{\mathrm{rect}}(3)`$ acts as an external symmetry-breaking field on the single IR layer y = 4, turning flat space's first-order transition (Δ P₄ = 0.180 at $`\gamma_c = 2.60`$) into a smooth crossover centered at $`\gamma_{\mathrm{IR},peak} = 1.30\text{–}1.35`$ ($`\beta_{\mathrm{rect}}(3) \approx 3.4\text{–}3.7`$).
2. **Half the flat anisotropy budget:** Full-slab Coulomb locking ($`P_4(\mathrm{IR}) \ge 0.39`$, $`P_5(\mathrm{IR}) \ge 0.61`$, $`C_L(0, \mathrm{IR}) \ge 0.77`$, $`\sigma_{\mathrm{IR}} a_4^2 \le 0.09`$) is achieved by $`\gamma_{\mathrm{IR}} = 1.50`$ (cell-integral) to 1.60 (midpoint), compared to γ ≥ 2.70 on flat D₄ × [0, 5]. In the negative control holding g₅² / a₄ = 1.39224 fixed ($`\beta_\triangle = 3 / (\gamma_{\mathrm{IR}} \cdot 1.39224)`$), raising $`\gamma_{\mathrm{IR}} = 1.41, 2.00, 3.00`$ weakens $`\beta_\triangle`$ monotonically and drives $`\langle P_4(\mathrm{UV}-bulk)\rangle`$ down (0.648 → 0.533 → 0.205), confining the bulk once $`4 \cdot 3 / (\gamma_{\mathrm{IR}} \cdot 1.39224)`$ drops below the 4D D₄ crossover ($`\gamma_{\mathrm{IR}} \gtrsim 2.5`$).

---

## 5. Exact 4D Gauge-Coupling Renormalization and Static Coulomb Potential V(R) on L = 6

To extract the non-perturbative 4D effective coupling $`g_{4,eff}^2`$ and static quark-antiquark potential V(R) without 60-degree shear or finite-volume antipodal artifacts, we measure all 18 exact 90° orthogonal square/rectangular planes on D₄ ($`v_a \cdot v_b = 0`$, `||v_a|| = ||v_b|| = a₄ = 1`) for R, T ∈ {1, 2, 3} on every slice AND on the exact gauge-covariant polar-projected zero-mode 4D link field $`U_a^{zm}(x) = argmax_{U \in \mathrm{SU}(3)} \mathrm{Re} \mathrm{Tr}(U \sum_y W_y U_a(x, y) W_y^{\dagger})`$.

On the periodic L = 6 D₄ torus (648 sites, 647 nonzero dual Brillouin-zone modes), exact Feynman-gauge tree-level perturbation theory gives $`-\ln W_{\perp}^{tree}(R, T) = C_F g_4^2 C_{D_{4,6}}(R, T)`$ ($`C_F = 4/3`$) averaged over the same 18 orthogonal planes:

- $`C_{D_{4,6}}(1,1) = 0.49923`$, $`C_{D_{4,6}}(1,2) = 0.79559`$, $`C_{D_{4,6}}(2,2) = 1.15308`$, $`C_{D_{4,6}}(1,3) = 1.07709`$, $`C_{D_{4,6}}(2,3) = 1.46781`$, $`C_{D_{4,6}}(3,3) = 1.77337`$.
- Tree-level L = 6 Creutz coefficients: $`\chi_{\perp}^{tree}(2, 2) / (C_F g_4^2) = 0.06112`$ (vs 0.06803 at L = 16), and $`\chi_{\perp}^{tree}(3, 3) / (C_F g_4^2) = -0.00917`$ (negative solely because R = T = 3 = L/2 sits on the periodic torus antipode where image forces cancel, compared to +0.02183 at L = 16).

Fitting our L = 6 zero-mode $`W_{\perp}(R, T)`$ measurements directly to $`C_{D_{4,6}}(R, T)`$ yields an exact, apples-to-apples comparison of the renormalized 4D Coulomb coupling $`g_{4,eff}^2`$ and residual string tension $`\sigma_{\mathrm{res}}`$ ($`V(3, T = 2) - V(2, T = 2)`$ minus the exact periodic L = 6 Coulomb contribution):

| L = 6 Ensemble | Locked Slices `K_lock` | Bare $`g_4^2 = g_5^2 / K_{\mathrm{lock}}`$ | $`g_4^2(P_4 \mathrm{UV})`$ = (24/11)(1 - P₄(0)) | $`V_{\mathrm{zm}}(1, 2, 3 \text{ at } T = 1)`$ | $`V_{\mathrm{zm}}(1, 2, 3 \text{ at } T = 2)`$ | $`\chi_{\perp}(2, 2)`$ | $`g_{4,eff}^2`$ from $`\chi_{\perp}(2, 2)`$ (raw y = 0) | Renorm Factor $`g_{4,eff}^2 / g_{4,bare}^2`$ | $`\sigma_{\mathrm{res}} a_4^2`$ (T = 2) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Flat D₄ × [0, 5] ($`\gamma = 1, g_5^2 = 1.392`$)** | 0 | 0.278 (all) | 1.848 | `noise` | `noise` | `noise` | `confined` | n/a | > 1.0 (confined) |
| **Flat D₄ × [0, 5] ($`\gamma = 3, \alpha_{\mathrm{GUT}}^{-1} = 45.13`$)** | 5 | 0.278 | 1.319 | 0.367, 0.437, 0.481 | 0.358, 0.402, 0.409 | `0.0695(14)` | 0.853 (1.376) | 3.06× | 0.0184 |
| **Flat D₄ × [0, 5] ($`\gamma = 1, g_5^2 = 0.70`$)** | 5 | 0.140 | 0.782 | 0.244, 0.268, 0.284 | 0.239, 0.255, 0.247 | `0.0238(8)` | 0.291 (1.094) | 2.08× | −0.0029 |
| **Warped L₅ = 5 Mid ($`\gamma_{\mathrm{IR}} = 1, g_5^2 = 1.392`$)** | **4** | **0.348** | **0.506** | 0.249, 0.294, 0.323 | 0.242, 0.271, 0.272 | `0.0445(11)` | **0.546 (0.568)** | **1.57×** | **0.0089** |
| **Warped L₅ = 5 Cell ($`\gamma_{\mathrm{IR}} = 1, g_5^2 = 1.392`$)** | **4** | **0.348** | **0.494** | 0.245, 0.290, 0.319 | 0.239, 0.269, 0.272 | `0.0447(6)` | **0.548 (0.547)** | **1.57×** | **0.0114** |
| **Warped L₅ = 6 Uni Mid ($`\gamma_{\mathrm{IR}} = 1, g_5^2 = 1.392`$)** | **5** | **0.278** | **0.378** | 0.184, 0.216, 0.237 | 0.180, 0.200, 0.202 | `0.0322(6)` | **0.395 (0.394)** | **1.42×** | **0.0071** |
| **Warped L₅ = 6 Uni Cell ($`\gamma_{\mathrm{IR}} = 1, g_5^2 = 1.392`$)** | **5** | **0.278** | **0.370** | 0.181, 0.213, 0.235 | 0.177, 0.198, 0.202 | `0.0320(5)` | **0.393 (0.391)** | **1.41×** | **0.0096** |
| **Warped L₅ = 6 Trap Mid ($`\gamma_{\mathrm{IR}} = 1, \sum w = 5`$)** | **4.5** | **0.309** | **0.434** | 0.212, 0.249, 0.274 | 0.206, 0.231, 0.236 | `0.0375(7)` | **0.460 (0.460)** | **1.49×** | **0.0115** |
| **Warped L₅ = 6 Uni Mid ($`\gamma_{\mathrm{IR}} = 1, g_5^2 = 1.671`$)** | **5** | **0.334** | **0.462** | 0.237, 0.280, 0.307 | 0.232, 0.259, 0.261 | `0.0426(5)` | **0.522 (0.519)** | **1.56×** | **0.0092** |
| **Warped L₅ = 5 Mid ($`\gamma_{\mathrm{IR}} = 1.80, \alpha_{\mathrm{GUT}}^{-1} = 45.13`$)** | **5** | **0.278** | **0.419** | 0.209, 0.244, 0.268 | 0.204, 0.228, 0.234 | `0.0356(7)` | **0.437 (0.437)** | **1.57×** | **0.0127** |

Three quantitative laws emerge with precision:

1. **Exact zero-mode sum rule $`1 / g_{4,eff}^2 \propto K_{\mathrm{lock}} / g_5^2`$:** Locking the 5th (IR) slice on L₅ = 5 by raising $`\gamma_{\mathrm{IR}}`$ from 1.0 (4 locked slices, $`g_{4,eff}^2 = 0.5458`$) to 1.80 (5 locked slices, $`g_{4,eff}^2 = 0.4365`$) reduces $`g_{4,eff}^2`$ by the exact ratio $`0.4365 / 0.5458 = 0.7997`$, matching 4 / 5 = 0.8000 to 0.04%. Likewise, comparing L₅ = 6 (5 locked slices, $`g_{4,eff}^2 = 0.3946`$) against L₅ = 5 (4 locked slices, 0.5458) gives 0.723 (matching `4 / 5` times the tadpole ratio $`P_4(L_5=5) / P_4(L_5=6) = 0.929 \to 0.743`$ within 2.7%).
2. **Clean KK decoupling in warped AdS₅ vs flat D₄ × [0, 5]:** In warped AdS₅, the raw single-slice y = 0 Wilson-loop coupling (0.394 on L₅ = 6, 0.547 on L₅ = 5 cell-int) matches the polar-projected zero-mode coupling (0.395, 0.548) to < 0.5%, showing that heavy KK fluctuations are exponentially frozen out of the UV+bulk slices. By contrast, on flat D₄ × [0, 5] at γ = 3.0, single-slice KK noise inflates y = 0 g₄² to 1.376 (1.61× above its zero-mode 0.853) and $`g_{4,eff}^2 / g_{4,bare}^2 = 3.06\times`$ (2× stronger renormalization than warped AdS₅'s 1.42×–1.57×).
3. **Pure 4D Coulomb static potential ($`\sigma_{\mathrm{res}} a_4^2 \approx 0.007\text{–}0.012`$):** Across every warped g₅² = 1.39224 UV+bulk ensemble, the measured potential V(R) tracks the exact periodic L = 6 D₄ lattice Coulomb propagator with residual linear slope $`\sigma_{\mathrm{res}} a_4^2 \le 0.012`$ (~100× smaller than the confined phase > 1.0), confirming a genuine perturbative 4D SU(3) Coulomb regime on the L = 6 volume (with asymptotic 4D confinement length $`\xi_{\mathrm{conf}} \sim \exp(1 / (2 b_0 g_{4,eff}^2)) \sim 10^5\text{–}10^7 a_4 \gg L`$).

---

## 6. Brutally Honest Physical Interpretation and Remaining Caveats

1. **What native {3, 3, 3, 4, 3} AdS₅ warping genuinely achieves at $`\gamma_{\mathrm{IR}} = 1.0`$:** Unlike flat isotropic D₄ × [0, 5] (which confines every slice at g₅² = 1.39224), exact IR-normalized AdS₅ warping immediately puts the entire UV+bulk ($`y = 0 \text{–} L_5 - 2`$) deep inside the weak-coupling 4D SU(3) Coulomb phase with **zero tuned anisotropy** ($`\gamma_{\mathrm{IR}} = 1.0`$). On the exact Δ D = 5 interval (L₅ = 6, shells 0–5), the 5 locked bulk slices y = 0–4 carry the full bare $`1 / g_{4,bare}^2 = 5 / g_5^2 \Rightarrow \alpha_{4,bare}^{-1} = 45.13`$ coupling ($`g_{4,eff}^2 = 0.393\text{–}0.395`$, $`\sigma_{\mathrm{res}} = 0.007\text{–}0.010`$), and the bulk Coulomb boundary widens by 3.15× (L₅ = 5: $`g_{5,c,bulk}^2 = 2.65 \pm 0.03`$) to 3.99× (L₅ = 6: $`g_{5,c,bulk}^2 = 3.35 \pm 0.04`$).
2. **Honest wall #1 (IR brane slice decoupling at strict $`\gamma_{\mathrm{IR}} = 1.0`$):** Because the IR-most interval $`y = L_5 - 2 \leftrightarrow L_5 - 1`$ carries $`\beta_{\mathrm{rect}}(\mathrm{IR}) = \varphi^2 / g_5^2 = 1.880`$ (midpoint) or 3.041 / g₅² = 2.184 (cell-integral), its own critical coupling is $`g_{5,c,\mathrm{IR}}^2 = 1.12 \pm 0.02`$ (midpoint) or 1.18 ± 0.02 (cell-integral). At $`g_5^2 = 1.39224, \gamma_{\mathrm{IR}} = 1.0`$, the single IR brane slice y = L₅ - 1 decouples into a 4D confined layer ($`\langle P_4(\mathrm{IR})\rangle = 0.156\text{–}0.159`$, $`C_L(0, \mathrm{IR}) \approx 0`$). Closing that 18%–24% gap so that an IR-localized sector also shares the deconfined 4D zero mode directly requires either a modest IR aspect ratio **$`\gamma_{\mathrm{IR}} \ge 1.50`$ (cell-integral) to 1.60 (midpoint)** (still nearly half of flat space's $`\gamma_c = 2.60`$, and a smooth crossover with zero hysteresis) or a ~1.2×–1.5× Symanzik/fundamental-adjoint improvement on the IR boundary link. Alternatively, if the chiral Standard Model zero modes reside on the UV/bulk side (y ≤ L₅ - 2) while an IR-confined boundary layer plays the role of a strongly coupled confining IR sector, the split two-layer phase at strict $`\gamma_{\mathrm{IR}} = 1.0`$ already keeps the 5 UV+bulk slices (L₅ = 6) deconfined.
3. **Honest wall #2 (fixed-comoving-grid coarse-graining vs uniform-cell branching hyperbolic mesh):** Our UV-normalized opposite-sign control ($`a(0) = 1, a(y) = \varphi^{-2y}`$, $`\gamma_{\mathrm{UV}} = 1.0`$) confines every slice completely ($`\langle P_4\rangle = 0.153`$, $`\langle P_5\rangle \le 0.016`$). Mathematically, this happens because $`\beta_{\mathrm{rect}}(y) = (a_5 / g_5^2) \cdot (a_{4,phys}(y) / a_5)^2`$: the fixed-comoving D₄ × [0, L₅] lattice at $`a(y_{\mathrm{IR}}) = 1`$ sets physical proper spacing isotropic at the IR brane ($`a_{4,phys}(\mathrm{IR}) = a_5`$) and exponentially coarser in the UV ($`a_{4,phys}(0) = \varphi^{2(L_5-1)} a_5`$), representing an effective lattice gauge theory coarse-grained to the IR momentum cutoff $`k_{\mathrm{com}} \le \pi / a_5`$. In a microscopic uniform-cell {3, 3, 3, 4, 3} hyperbolic tiling where every cell everywhere has proper size $`a_{4,phys}(y) \approx a_5`$, each horosphere instead carries N₄(y) ∝ a(y)⁴ sites arranged in a branching hyperbolic tree. Integrating out UV modes above the IR scale on that branching tree produces an effective IR-scale comoving action of the form simulated here, whereas simulating the full un-coarse-grained branching hyperbolic SU(3) gauge network directly (with exponentially growing horosphere vertex counts `1, 16, 256, ...`) remains an independent open non-perturbative calculation.
