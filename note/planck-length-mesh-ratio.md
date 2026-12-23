# Planck Length to Mesh Spacing Ratio on the 4D Honeycomb

Any discrete spacetime model with microscopic lattice spacing $`a`$ and effective gravitational constant `G_eff` defines a dimensionless ratio $`\ell_P / a = \sqrt{\hbar G_{\mathrm{eff}} / c^3} / a`$. Dimensional analysis rules out deriving $`\ell_P`$ or $`a`$ in SI meters from dimensionless combinatorics alone. Rescaling every length by a positive constant $`c`$ maps $`(a, \ell_P)`$ to $`(c a, c \ell_P)`$ and leaves every dimensionless physical observable unchanged. One external length or mass measurement must anchor SI units. By contrast, the dimensionless ratio $`\ell_P / a`$ is an internal prediction of the discrete geometry and matter dynamics.

This note derives, computes, and cross-checks $`\ell_P / a`$ on the $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local 4D $`D_4`$ lattice across three independent physical routes. All numerical results are reproduced by `test/verify/planck-length-mesh-ratio.ts` (seven deterministic fail-closed gates, verified to $`10^{-13}`$ against the 4D Watson constant and $`5 \times 10^{-12}`$ against direct Schwinger proper-time integration). All exact algebraic and combinatorial theorems are formalized in `code/proof/Vibe/PlanckLengthMeshRatio.lean`. The companion analysis in [theory-consistency-resolution.md](theory-consistency-resolution.md) and `test/verify/theory-consistency-closure.ts` resolves the downstream fermion sign wall, multi-beat dynamical entanglement, Dvali coarse-graining compatibility, and $`\{3,4,3,4\}`$ hyperbolic hop geometry audit.

## Lattice Spacing Conventions on 4D $`D_4`$

The 4D root lattice $`D_4 = \{ x \in \mathbb{Z}^4 : x_0 + x_1 + x_2 + x_3 \equiv 0 (mod 2) \}`$ has primitive 4-volume $`V_4 = 2 a_{\mathrm{coord}}^4`$ and 24 nearest-neighbor roots $`(\pm1, \pm1, 0, 0)`$ of length $`\sqrt{2} a_{\mathrm{coord}}`$. Three standard spacing normalizations appear across lattice field theory and discrete geometry.

| Convention | Definition | 4-Volume $`V_4`$ | Link Length | Scale Relative to `a_coord` |
| --- | --- | --- | --- | --- |
| Coordinate spacing `a_coord` | Integer $`\mathbb{Z}^4`$ embedding unit | $`2 a_{\mathrm{coord}}^4`$ | $`\sqrt{2} a_{\mathrm{coord}}`$ | 1 |
| Unit-volume spacing `a_vol1` | $`V_4^{(1/4)}`$ (equal site density to $`\mathbb{Z}^4`$) | $`a_{\mathrm{vol1}}^4`$ | $`2^{(1/4)} a_{\mathrm{vol1}}`$ | $`2^{(1/4)} \approx 1.189207`$ |
| Nearest-neighbor spacing $`a_{\mathrm{NN}}`$ | Physical edge length of a $`D_4`$ root | $`(1/2) a_{\mathrm{NN}}^4`$ | $`a_{\mathrm{NN}}`$ | $`\sqrt{2} \approx 1.414214`$ |

Physical quantities such as $`1 / \ell_P^2`$ do not depend on which convention is chosen. Both the dimensionless link-crossing density $`\sigma_{\mathrm{cut}} a^2`$ (Route 1) and the dimensionless 4D Brillouin-zone tadpole integral $`I_0`$ (Route 2) scale as $`a^2`$. Ratios of $`\ell_P / a`$ across conventions shift by exact powers of $`2^{(1/4)}`$ and `√2`, while the matching condition between Route 1 and Route 2 is strictly invariant under all spacing conventions.

## Route 1 via Horizon Entropy Density

For a 2D horizon surface of area $`A`$, the Bekenstein-Hawking entropy in natural units ($`k_B = 1`$) is

```text
S_BH = A / (4 ℓ_P²)
```

Consider a discrete lattice whose unit cell has volume `V_cell` and symmetric nearest-neighbor vector set $`R`$. An edge `(x, x + r)` with $`r \cdot \hat{n} > 0`$ crosses a hyperplane with unit normal $`\hat{n}`$ whenever $`x`$ falls inside a slab of thickness $`r \cdot \hat{n}`$. Dividing slab volume by `V_cell` gives the exact link-crossing density per unit area,

```text
σ_cut(n̂) = (1 / V_cell) ∑_{r ∈ R, r · n̂ > 0} (r · n̂) = (1 / (2 V_cell)) ∑_{r ∈ R} |r · n̂|
```

If each cut link carries mean entropy `s_link` bounded above by $`\ln d_{\mathrm{port}}`$ for local Hilbert dimension `d_port`, then $`S_{\mathrm{horizon}} = (\tilde{\sigma} s_{\mathrm{link}} / a^2) A`$ where $`\tilde{\sigma} = \sigma_{\mathrm{cut}} a^2`$. Equating $`S_{\mathrm{horizon}} = S_{\mathrm{BH}}`$ fixes $`\ell_P / a`$ uniquely as

```text
ℓ_P / a = 1 / (2 √(σ̃ s_link))
```

Because $`s_{\mathrm{link}} \le \ln d_{\mathrm{port}}`$, this identity yields a sharp lower bound on $`\ell_P / a`$ and an equivalent holographic upper bound on the mesh spacing $`a / \ell_P \le 2 \sqrt{\tilde{\sigma} \ln d_{\mathrm{port}}}`$.

### Exact Cut Geometry on $`\{4,3,4\}`$ and $`D_4`$

Three slices arise directly from $`\{3,4,3,4\}`$ and $`D_4`$.

1. On a flat 3D $`\{4,3,4\}`$ cubic horosphere ($`V_3 = a_{\mathrm{horo}}^3`$, six neighbors $`\pm e_i`$), an axial `(100)` plane cuts 1 link per $`a_{\mathrm{horo}}^2`$ ($`\tilde{\sigma} = 1`$), a `(111)` plane cuts `√3` links per $`a_{\mathrm{horo}}^2`$, and the $`S^2`$ isotropic average is $`\tilde{\sigma} = 3/2`$.
2. On the 3D constant-time slice $`x_0 = 0`$ of 4D $`D_4`$, the sites form the face-centered cubic lattice $`D_3`$ (12 spatial roots of length $`\sqrt{2} a_{\mathrm{coord}}`$, $`V_3 = 2 a_{\mathrm{coord}}^3`$). For every spatial axis $`i \in \{1, 2, 3\}`$, exactly 4 spatial roots have $`r_i = +1`$, giving $`\sigma_{\mathrm{cut}} = 4 / (2 a_{\mathrm{coord}}^2) = 2 / a_{\mathrm{coord}}^2`$. Averaging $`|r \cdot \hat{n}|`$ over $`\hat{n} \in S^2`$ yields $`\langle\sigma_{\mathrm{cut}}\rangle = (3 \sqrt{2} / 2) / a_{\mathrm{coord}}^2`$. Converting to unit-volume spacing $`a_{\mathrm{vol1}}^2 = \sqrt{2} a_{\mathrm{coord}}^2`$ produces the exact integer $`\langle\sigma_{\mathrm{cut}}\rangle a_{\mathrm{vol1}}^2 = 3`$.
3. Across a full 4D $`D_4`$ hyperplane (24 roots, $`V_4 = 2 a_{\mathrm{coord}}^4`$), exactly 6 roots satisfy $`r_\mu = +1`$ along any axis, giving $`\sigma_{\mathrm{cut}} = 3 / a_{\mathrm{coord}}^3`$. Along the dual-24-cell diagonal $`\hat{n} = (1/2, 1/2, 1/2, 1/2)`$, 6 roots satisfy $`r \cdot \hat{n} = +1`$ and 12 are orthogonal, reproducing the identical density $`3 / a_{\mathrm{coord}}^3`$ by $`W(F_4)`$ self-duality. Multiplying by one time-layer thickness $`\Delta x_0 = a_{\mathrm{coord}}`$ gives $`\tilde{\sigma}_{\mathrm{coord}} = 3`$ ($`\tilde{\sigma}_{\mathrm{vol1}} = 3 \sqrt{2}`$, $`\tilde{\sigma}_{\mathrm{NN}} = 6`$).

### Saturated Port Bounds and Bare-Beat Entanglement

For a ternary $`\mathbb{Z}_3`$ port ($`d_{\mathrm{port}} = 3`$, $`\ln 3 \approx 1.098612`$ nats), the $`[[24, 1, 8]]_3`$ 24-cell holographic stabilizer code is 5-uniform, so every single boundary qutrit has maximally mixed reduced density matrix $`I_3 / 3`$ and achieves exact saturation $`s_{\mathrm{link}} = \ln 3`$.

| Horizon Geometry and State | Spacing Unit | $`\tilde{\sigma}`$ | `s_link` (nats) | $`\ell_P / a`$ | $`a / \ell_P`$ |
| --- | --- | --- | --- | --- | --- |
| $`\{4,3,4\}`$ axial `(100)`, saturated $`\mathbb{Z}_3`$ | `a_horo` | 1 | $`\ln 3 = 1.098612`$ | 0.477032 | 2.0963 |
| $`\{4,3,4\}`$ $`S^2`$-average, saturated $`\mathbb{Z}_3`$ | `a_horo` | 1.5 | $`\ln 3 = 1.098612`$ | 0.389495 | 2.5674 |
| $`\{4,3,4\}`$ axial `(100)`, saturated qubit | `a_horo` | 1 | $`\ln 2 = 0.693147`$ | 0.600561 | 1.6651 |
| $`D_3`$ (FCC) axial `(100)`, saturated $`\mathbb{Z}_3`$ | `a_vol1` | `2 √2` | $`\ln 3 = 1.098612`$ | 0.283645 | 3.5255 |
| $`D_3`$ (FCC) $`S^2`$-average, saturated $`\mathbb{Z}_3`$ | `a_vol1` | 3 | $`\ln 3 = 1.098612`$ | 0.275415 | 3.6309 |
| $`D_3`$ (FCC) $`S^2`$-average, saturated $`\mathbb{Z}_3`$ | $`a_{\mathrm{NN}}`$ | `3 √2` | $`\ln 3 = 1.098612`$ | 0.231595 | 4.3179 |
| $`D_4`$ slab (6 roots / $`V_4`$), saturated $`\mathbb{Z}_3`$ | `a_vol1` | `3 √2` | $`\ln 3 = 1.098612`$ | 0.231595 | 4.3179 |

By contrast, evaluating the microscopic bare-beat rule $`U = S \circ \Phi_{\mathrm{odd}} \circ D \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ D \circ \Phi_{\mathrm{odd}}`$ on simple Fock states exposes a sharp dynamical gap. The quiescent neutral mesh $`|V_1\rangle`$ is a product state with $`s_{\mathrm{link}} = 0`$. A single excitation crossing $`x_0 = 0`$ after one beat splits via $`D^2 = C`$ with probabilities $`1/4`$ and $`3/4`$, generating $`S = 2 \ln 2 - (3/4) \ln 3 = 0.562335`$ nats (51.19% of $`\ln 3`$). An identical two-vibe pair scattered by $`M_{\mathrm{pair}}(\zeta_{18})`$ has per-line hop probability $`p_{\mathrm{hop}} = (2 - 2 \cos(\pi/9)) / 144 \approx 8.376 \times 10^{-4}`$, generating 0.065445 nats (5.96% of $`\ln 3`$) across the cut in one beat. Horizon entropy saturating $`\ln 3`$ per cut link requires an entangled holographic code state rather than the unexcited product vacuum.

Unlike Loop Quantum Gravity, where matching $`S_{\mathrm{BH}} = A / (4 \ell_P^2)`$ fixes a continuous Barbero-Immirzi parameter ($`\gamma_0 = \ln 2 / (\pi \sqrt{3}) \approx 0.12738`$ for minimal spin-$`1/2`$ punctures), the $`\{3,4,3,4\}`$ / $`D_4`$ geometry and ternary alphabet carry zero continuous free parameters. Horizon matching directly pins $`\ell_P / a`$ to 0.23 to 0.48 at saturated $`\mathbb{Z}_3`$ ports.

## Route 2 via Sakharov Induced Gravity on 4D $`D_4`$

In Euclidean signature, integrating out free quantum fields at one loop generates an induced Einstein-Hilbert term $`-(1 / (16 \pi G_{\mathrm{ind}})) \int d^4x \sqrt{g} R`$ in the effective action. Writing the heat kernel per unit 4-volume on a 4D lattice as

```text
K_lat(s) = ∫_BZ (d⁴p / (2π)⁴) exp(−s Δ_lat(p))
```

the Schwinger proper-time integral for the Seeley-DeWitt $`a_1`$ curvature coefficient cancels the $`1/s`$ factor and reduces identically to the UV-finite and IR-finite 4D lattice tadpole integral,

```text
∫_0^∞ ds K_lat(s) = ∫_BZ (d⁴p / (2π)⁴) (1 / Δ_lat(p)) = I_lat / a²
```

Summing minimally or non-minimally coupled real scalars ($`N_0`$, curvature coupling $`\xi`$), Weyl fermions ($`N_{\mathrm{Weyl}}`$), and massless gauge vectors with Faddeev-Popov ghosts ($`N_1`$) gives the exact Visser and Frolov-Fursaev induced Newton constant,

```text
1 / (16 π G_ind) = (1 / (2 a²)) [ N₀ (1/6 − ξ) I₀ + (1/6) N_Weyl I_{1/2} − (2/3) N₁ I₁ ]
```

Every sign and factor passes the $`N = 4`$ Super Yang-Mills check ($`N_0 = 6`$ conformal scalars at $`\xi = 1/6`$, $`N_{\mathrm{Weyl}} = 4`$, $`N_1 = 1`$): both the cosmological count $`a_0 = 6 - 8 + 2 = 0`$ and the Newton coefficient $`c_1 = 0 + 4(1/6) - 2/3 = 0`$ vanish identically. Under a universal UV dispersion ($`I_0 = I_{1/2} = I_1`$), writing $`N_{\mathrm{eff}} = 6 c_1 = (1 - 6 \xi) N_0 + N_{\mathrm{Weyl}} - 4 N_1`$ yields

```text
C_ind = (N_eff / 12) I₀,    ℓ_P / a = 1 / √(16 π C_ind) = 1 / (2 √((π / 3) N_eff I₀))
```

### Exact 4D $`D_4`$ vs $`\mathbb{Z}^4`$ Brillouin-Zone Heat-Kernel Integrals

On 4D $`D_4`$ in coordinate units, the scalar and Feynman-gauge vector Laplacian is $`\Delta_0(p) = 4 - (2/3) \sum_{\mu < \nu} \cos p_\mu \cos p_\nu`$, which is periodic under $`p \mapsto p + (\pi, \pi, \pi, \pi)`$ so the $`D_4`$ Brillouin zone occupies half of $`[-\pi, \pi]^4`$. The doubler-free $`D_4`$ Wilson-Dirac operator at $`r_W = 1`$ has squared kinetic operator $`\Delta_{1/2,W}(p) = (\Delta_0(p) / 2)^2 + \sum_\mu S_\mu(p)^2`$ with $`S_\mu(p) = (1/3) \sin p_\mu \sum_{\nu \neq \mu} \cos p_\nu`$.

Evaluating the $`S_4`$-symmetry-reduced Brillouin-zone sums at $`L \in \{16, 24, 32, 48, 64\}`$ with Neville extrapolation in $`1 / L^2`$ reproduces the exact 4D $`\mathbb{Z}^4`$ Watson integral 0.15493339023106021 to $`9.85 \times 10^{-14}`$ and matches direct Gauss-Legendre proper-time integration $`\int_0^\infty ds K_{\mathrm{lat}}(s)`$ at $`L = 16`$ to $`4.91 \times 10^{-12}`$.

| Lattice and Operator | `I_lat` (`coord`) | `I_lat` (`vol1`) | `I_lat` (`NN`) | Ratio $`I_W / I_0`$ |
| --- | --- | --- | --- | --- |
| $`\mathbb{Z}^4`$ scalar and Feynman-gauge vector $`I_0`$ | 0.154933390231 | 0.154933390231 | 0.154933390231 | 1.000000 |
| $`\mathbb{Z}^4`$ Wilson-Dirac ($`r_W = 1`$) $`I_{1/2,W}`$ | 0.085390363602 | 0.085390363602 | 0.085390363602 | 0.551142 |
| $`D_4`$ scalar and Feynman-gauge vector $`I_0`$ | 0.138230474740 | 0.195487412111 | 0.276460949480 | 1.000000 |
| $`D_4`$ Wilson-Dirac ($`r_W = 1`$) $`I_{1/2,W}`$ | 0.126643265021 | 0.179100622976 | 0.253286530042 | 0.916175 |

At equal 4-volume density ($`V_4 = 1`$), $`I_0^{D_{4,\mathrm{vol1}}}`$ is 26.18% larger than $`I_0^{\mathbb{Z}^4}`$, corresponding to a higher effective UV momentum cutoff $`\Lambda_{\mathrm{eff}} a_{\mathrm{vol1}} = 4 \pi \sqrt{I}_0 = 5.5561`$ on $`D_4`$ versus 4.9463 on $`\mathbb{Z}^4`$. In addition, the $`D_4`$ Wilson mass term suppresses the fermion heat kernel by only 8.38% ($`I_W / I_0 = 0.916175`$), compared with a 44.89% suppression on hypercubic $`\mathbb{Z}^4`$ (0.551142).

### Species Sign Audit and the `11 / 12` Wilson Sign Wall

Evaluating `C_ind` across realistic particle spectra reveals a severe sensitivity to the gauge-boson minus sign ($`-4`$ per vector in `N_eff`) and the lattice fermion dispersion.

| Matter Spectrum | Universal `N_eff` | Universal $`\ell_P / a_{\mathrm{vol1}}`$ | $`D_4`$ Wilson `N_eff` | $`D_4`$ Wilson $`\ell_P / a_{\mathrm{vol1}}`$ |
| --- | --- | --- | --- | --- |
| Single real scalar ($`\xi = 0`$) | $`+1.00`$ | 1.10509 | $`+1.00`$ | 1.10509 |
| Minimal SM ($`4 H, 45 W, 12 V, \xi = 0`$) | $`+1.00`$ | 1.10509 | $`-2.77`$ | Negative `G_ind` |
| Minimal SM ($`\xi = 1/6`$) | $`-3.00`$ | Negative `G_ind` | $`-6.77`$ | Negative `G_ind` |
| SM plus $`3 \nu_R`$ ($`4 H, 48 W, 12 V, \xi = 0`$) | $`+4.00`$ | 0.55254 | $`-0.0236`$ | Negative `G_ind` |
| 24 minimally coupled port modes | $`+24.00`$ | 0.22557 | $`+24.00`$ | 0.22557 |
| Minimal $`\mathrm{Spin}(10)`$ (`10 H, 48 W, 45 V`) | $`-122.00`$ | Negative `G_ind` | $`-126.02`$ | Negative `G_ind` |
| $`\mathrm{Spin}(10)`$ plus $`10 + 45 + 126_C`$ (`307 H`) | $`+175.00`$ | 0.08354 | $`+170.98`$ | 0.08451 |
| UV $`48 \times 16`$ Dirac tower (`4 H, 1536 W, 45 V`) | $`+1360.00`$ | 0.02997 | $`+1231.24`$ | 0.03149 |

Two exact sign walls appear directly from this algebra.

1. In minimal SM without right-handed neutrinos, $`N_{\mathrm{eff}} = 4 + 45 - 48 - 24 \xi = 1 - 24 \xi`$, which flips negative for any non-minimal Higgs coupling $`\xi > 1/24`$. Adding three right-handed neutrinos ($`3 \times 16 = 48`$ Weyl) cancels the 12 gauge bosons identically under universal cutoff ($`48 - 48 = 0`$), leaving $`N_{\mathrm{eff}} = 4(1 - 6 \xi)`$.
2. With lattice Wilson-Dirac fermions ($`r_W = 1`$), $`4 + 48 r - 48 < 0`$ whenever $`r = I_{1/2,W} / I_0 < 11/12 = 0.916667`$. Because 4D $`D_4`$ gives $`r = 0.916175`$, it falls below $`11/12`$ by $`4.9 \times 10^{-4}`$, tipping both minimal SM ($`-2.772`$) and SM plus $`3 \nu_R`$ ($`-0.0236`$) to negative `G_ind`. Minimal $`\mathrm{Spin}(10)`$ (45 gauge bosons) requires $`N_0 > 132`$ minimally coupled scalars (or extra heavy fermions, or a positive bare Regge coupling $`\kappa_R`$) to restore attractive gravity.

## Cross-Checking Route 1 Against Route 2

Equating Route 1 ($`1 / (4 \ell_P^2) = \tilde{\sigma} s_{\mathrm{link}} / a^2`$) and Route 2 ($`1 / (16 \pi \ell_P^2) = (N_{\mathrm{eff}} / 12) I_0 / a^2`$, at $`\kappa_R = 0`$) produces a spacing-convention-invariant match condition,

```text
N_eff_match = (3 / π) (σ̃ s_link / I₀)
```

Because $`\tilde{\sigma}`$ and $`I_0`$ both rescale by $`c^2`$ under $`a \mapsto c a`$, `N_eff_match` is identical in `a_coord`, `a_vol1`, and $`a_{\mathrm{NN}}`$ units. For saturated ternary ports ($`s_{\mathrm{link}} = \ln 3`$), exact agreement requires:

| Cut Geometry | Lattice Heat Kernel | `N_eff_match` ($`s_{\mathrm{link}} = \ln 3`$) | Route 2 ($`\mathrm{SM} + 3 \nu_R`$, `N=4`) / Route 1 | Required $`s_{\mathrm{link}} / \ln 3`$ for `N=4` |
| --- | --- | --- | --- | --- |
| $`D_3`$ (FCC) axial `(100)` | $`D_4`$ scalar $`I_0`$ | 15.1790 | $`1.9480\times`$ | 26.35% |
| $`D_3`$ (FCC) $`S^2`$-average | $`D_4`$ scalar $`I_0`$ | 16.0997 | $`2.0062\times`$ | 24.85% |
| $`D_4`$ slab (6 roots / $`V_4`$) | $`D_4`$ scalar $`I_0`$ | 22.7684 | $`2.3858\times`$ | 17.57% |
| $`\{4,3,4\}`$ axial `(100)` | $`\mathbb{Z}^4`$ scalar $`I_0`$ | 6.7713 | $`1.3011\times`$ | 59.07% |

The comparison yields three sharp quantitative outcomes.

1. Route 1 and Route 2 agree to $`O(1)`$ for modest effective species counts ($`N_{\mathrm{eff}} \sim 4`$ to 24). Universal-cutoff SM plus $`3 \nu_R`$ ($`N_{\mathrm{eff}} = 4`$) gives $`\ell_P / a_{\mathrm{vol1}} = 0.5525`$, a factor of $`2.006\times`$ larger than saturated $`D_3`$ $`S^2`$-average Route 1 (0.2754), and matches Route 1 identically if the dynamical horizon carries 24.85% of the ternary ceiling ($`s_{\mathrm{link}} = 0.2730`$ nats). Twenty-four minimally coupled port modes ($`N_{\mathrm{eff}} = 24`$) give $`\ell_P / a_{\mathrm{vol1}} = 0.2256`$, within 2.6% of the saturated $`D_4`$ slab (0.2316) and 18.1% of the $`D_3`$ $`S^2`$-average (0.2754).
2. Large UV spectra hit the Dvali species ceiling. For $`\mathrm{Spin}(10)`$ plus $`10 + 45 + 126_C`$ ($`N_{\mathrm{eff}} = 175`$), Route 2 gives $`a_{\mathrm{vol1}} / \ell_P = 11.97`$, exceeding the single-qutrit Bekenstein ceiling (3.63) by $`3.30\times`$. For the heavy UV $`48 \times 16`$ Dirac tower ($`N_{\mathrm{eff}} = 1360`$), Route 2 gives $`a_{\mathrm{vol1}} / \ell_P = 33.37`$, exceeding the single-qutrit ceiling by $`9.19\times`$. A single $`\mathbb{Z}_3`$ port per cut link cannot hold the entropy of hundreds of light species. Consistency with $`\kappa_R \ge 0`$ forces $`N_{\mathrm{eff}} \le 16.10`$ for $`d_{\mathrm{port}} = 3`$ ($`\mathbb{Z}_3`$ qutrit) and $`N_{\mathrm{eff}} \le 43.15`$ for $`d_{\mathrm{port}} = 19`$ (9-role `BareBeat` port).
3. Under actual $`D_4`$ Wilson-Dirac fermions ($`r_W = 1`$), Route 2 alone fails to produce positive `G_ind` for SM or SM plus $`3 \nu_R`$, forcing either a positive bare Regge coupling $`\kappa_R > 0`$, a non-Wilson chiral lattice fermion action with $`I_{1/2} / I_0 > 11/12`$, or additional UV scalar degrees of freedom.

## Route 3 via Bare Regge Coupling and Observational Bounds

In 4D simplicial Regge calculus on $`D_4`$, the bare gravitational action $`S_{\mathrm{Regge}} = (1 / (16 \pi G_{\mathrm{bare}})) \sum_t A_t \varepsilon_t = \kappa_R \sum_t \tilde{A}_t \varepsilon_t`$ introduces a dimensionless bare coupling $`\kappa_R = a^2 / (16 \pi G_{\mathrm{bare}})`$. Combining bare Regge gravity with one-loop induced gravity gives

```text
1 / (16 π G_eff) = (κ_R + C_ind) / a²,    ℓ_P / a = 1 / √(16 π (κ_R + C_ind))
```

Joint consistency of all three routes reduces to one exact algebraic identity,

```text
(σ̃ s_link) / (4 π) = κ_R + (N_eff / 12) I₀
```

Matching the saturated $`D_3`$ $`S^2`$-average ternary horizon ($`\tilde{\sigma}_{\mathrm{vol1}} = 3`$, $`s_{\mathrm{link}} = \ln 3`$) with $`C_{\mathrm{ind}} = 0`$ corresponds to $`\kappa_R = 3 \ln 3 / (4 \pi) = 0.262274`$ (and $`\kappa_R = 0.262659`$ when compensating the tiny negative $`D_4`$ Wilson-Dirac $`\mathrm{SM} + 3 \nu_R`$ shift $`C_{\mathrm{ind}} = -0.000385`$). A naive unit bare coupling $`\kappa_R = 1`$ gives $`\ell_P / a = 1 / \sqrt{16 \pi} = 0.141047`$ ($`a / \ell_P = 7.0898`$), which exceeds the single-qutrit $`D_3`$ ceiling 3.63 unless $`d_{\mathrm{port}} \ge 11`$.

### Hyperbolic $`\{3,4,3,4\}`$ Warp and Electroweak Hierarchy

Along the radial direction of $`\{3,4,3,4\}`$, the exact cell-center-to-cell-center hop rapidity satisfies $`cosh \eta_0 = 3`$, giving $`\eta_0 = arccosh(3) = \ln(3 + 2 \sqrt{2}) = 1.762747`$ and per-shell warp factor $`\lambda = 3 + 2 \sqrt{2} = (1 + \sqrt{2})^2`$ (whose square root matches the 24-cell inradius $`r_{\mathrm{in}} = arccosh(\sqrt{2})`$). Comparing against a hypothetical $`cosh \eta = 2`$ warp ($`\mu = 2 + \sqrt{3}`$, $`arccosh(2) = 1.316958`$), the actual $`\{3,4,3,4\}`$ warp decays strictly faster ($`\lambda^{-1k} < \mu^{-1k}`$ for every $`k \ge 1`$), placing $`v_{\mathrm{EW}} / M_{\mathrm{Pl},\mathrm{red}} = 1.011 \times 10^{-16}`$ at $`k = 20.89`$ shells (21.81 shells for full $`M_{\mathrm{Pl}}`$), rather than 27.97 shells for `arccosh(2)`. This warp relates the electroweak scale to the Planck scale through an integer shell count, leaving the ratio $`\ell_P / a`$ and SI meters unchanged.

### Astrophysical Dispersion Window on $`a / \ell_P`$

Gamma-ray burst arrival-time observations bound energy-dependent dispersion $`E^2 = p^2 (1 \pm \xi_n (p a)^n)`$ with $`E_{QG,n} = \xi_n^{(-1/n)} a^{-1}`$, translating into upper bounds on $`a / \ell_P = \xi_n^{(-1/n)} M_{\mathrm{Pl}} / E_{QG,n}`$.

| Constraint Source | Dispersion Order | Upper Bound on $`a / \ell_P`$ |
| --- | --- | --- |
| Fermi-LAT GRB 090510 ($`E_{\mathrm{QG},2} > 1.3 \times 10^{11}\,\mathrm{GeV}`$) | $`n = 2`$, $`\xi_2 = 1/12`$ (fixed foliation or $`\mathbb{Z}^4`$) | $`a / \ell_P < 3.25 \times 10^8`$ |
| LHAASO GRB 221009A ($`E_{\mathrm{QG},2} > 6.0 \times 10^{10}\,\mathrm{GeV}`$) | $`n = 2`$, $`\xi_2 = 1/12`$ (fixed foliation or $`\mathbb{Z}^4`$) | $`a / \ell_P < 7.05 \times 10^8`$ |
| LHAASO GRB 221009A ($`18\,\mathrm{TeV}`$, $`z = 0.151`$, $`\Delta t < 10 s`$) | $`n = 4`$, $`\xi_4 = 1/360`$ ($`D_4`$ on-shell protected) | $`a / \ell_P < 2.43 \times 10^{11}`$ |
| Bekenstein $`D_3`$ $`S^2`$-average ($`\mathbb{Z}_3`$ saturated) | Holographic horizon bound | $`a_{\mathrm{vol1}} / \ell_P \le 3.63`$ |

On 4D $`D_4`$ with Wick-rotated $`\mathrm{SO}(4)`$ symmetry, the isotropic $`O(k^4 a^2)`$ term $`(k_\mu k^\mu)^2`$ vanishes on shell for massless photons ($`k^2 = 0`$), pushing the first on-shell dispersion shift to quartic order $`O((E a)^4)`$. Even without that protection, gamma-ray burst bounds allow $`a / \ell_P`$ up to $`3 \times 10^8`$, nearly eight orders of magnitude looser than the Bekenstein single-port ceiling $`a_{\mathrm{vol1}} / \ell_P \le 3.63`$.

## Proved Results and Open Walls

The table below separates what is derived with zero free parameters from what requires external input or remains open.

| Item | Status | Exact Result or Open Wall |
| --- | --- | --- |
| $`D_4`$, $`D_3`$, and $`\{4,3,4\}`$ link-crossing densities | Proved (zero free parameters) | $`\sigma_{D_4}(1000) = \sigma_{D_4}(1/2,1/2,1/2,1/2) = 3 / a_{\mathrm{coord}}^3`$, $`\langle\sigma_{\mathrm{D3}}\rangle a_{\mathrm{vol1}}^2 = 3`$ |
| Horizon ratio law and Bekenstein bound | Proved (zero free parameters) | $`\ell_P / a = 1 / (2 \sqrt{\tilde{\sigma} s_{\mathrm{link}}})`$, $`a_{\mathrm{vol1}} / \ell_P \le 3.6309`$ for saturated $`\mathbb{Z}_3`$ |
| 4D $`D_4`$ vs $`\mathbb{Z}^4`$ Brillouin-zone heat kernels | Computed to $`10^{-12}`$ | $`I_0^{D_{4,\mathrm{vol1}}} = 0.1954874121`$, $`I_{1/2,W}^{D_4} / I_0^{D_4} = 0.916175 < 11/12`$ |
| Sakharov sign walls and Route 1/2 unification | Proved (zero free parameters) | $`(\tilde{\sigma} s_{\mathrm{link}}) / (4 \pi) = \kappa_R + (N_{\mathrm{eff}} / 12) I_0`$, $`N_{\mathrm{eff}} \le 16.10`$ ($`\mathbb{Z}_3`$, $`\kappa_R \ge 0`$) |
| SI meter or second scale anchor | External input required | Dimensionless rules are invariant under $`(a, \ell_P) \mapsto (c a, c \ell_P)`$ |
| Bare Regge coupling $`\kappa_R`$ | Open | Bare $`U`$ does not fix whether $`\kappa_R = 0`$ (pure induced) or $`\kappa_R > 0`$ |
| Dynamical horizon entropy fraction $`s_{\mathrm{link}} / \ln 3`$ | Open | Product vacuum $`\vert V_1\rangle`$ has $`s_{\mathrm{link}} = 0`$, and curved $`\{3,4,3,4\}`$ horizon equilibrium is uncomputed |
| Non-perturbative 4D quantum gravity running of `G_eff` | Open | All-orders gravitational renormalization beyond one-loop heat kernel and bare Regge remains open |
