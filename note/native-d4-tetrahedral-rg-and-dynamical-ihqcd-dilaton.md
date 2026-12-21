# Native 4D D4 Tetrahedral RG Blocking and Dynamical 5D Einstein-Dilaton Glueball Spectroscopy

This study builds a deterministic computational laboratory attacking two open Yang-Mills confinement boundaries left open by hypercubic square decimation proxies and externally prescribed soft-wall dilaton backgrounds:

1. **Part A: Native 4D `D₄` triangular-plaquette / tetrahedral renormalization-group blocking versus the `ℤ⁴` square Migdal-Kadanoff proxy.** Enumerating the `24` minimal `D₄` root vectors (`|v|² = 2`), `96` minimal equilateral triangles per vertex (`32` per site), and index-`16` sublattice `2 D₄ ⊂ D₄` (`b = 2`) proves exact tree-level weak-coupling matching `β^{(ℤ⁴)} = 2 β^{(D₄)}` (`diff = 1.33 × 10⁻¹⁵`), constructs the exact planar `q_tri = 4` subdivision (`3` corner triangles plus `1` inverted center triangle, dual-method verified against direct two-stage `SU(2)` group convolution across `β ∈ {1.0, 2.5, 4.0}` to `maxPointwise = 4.04 × 10⁻¹⁵` against the `j = 0..24` Peter-Weyl sum and `maxCharProj = 3.11 × 10⁻¹⁵` against individual `u_j(β)⁴` character projections across `j = 0..6`) and `6`-cell transverse hexagonal neighborhood in `Π^⊥` (`r² = 4 / 3`, step `60°`, symmetry error `6.66 × 10⁻¹⁶`) yielding `ζ_{D₄} = 4` (`q_tri ζ_{D₄} = 16`), proves an exact `4`-family link-disjoint `A₂`-plane partition of all `16` `A₂` orientations (`8` triangles per site per family, `η_{D₄} = 1 / 4` versus `η_{ℤ⁴} = 1 / 3`), cross-checks weak-coupling decimation drops `Δβ_{D₄}` against exact Cartan-torus quadrature (`relErr ≤ 3.79 × 10⁻⁷`), evaluates exact Balaban-to-FP step counts (`595` for `SU(2)`, `458` for `SU(3)`), and compares the native `D₄` Tomboulis spread `Δf_{D₄} / σ_dec` against `ℤ⁴` across `β ∈ {2, 4, 6, 8, 12}` alongside paired `U(1)` and `5D` (`ζ = 8`) deconfining controls.
2. **Part B: Dynamical 5D Einstein-dilaton (IHQCD / Gursoy-Kiritsis-Nitti) glueball spectroscopy on `{3, 3, 3, 4, 3}`.** Replacing the externally supplied quadratic dilaton `Φ(z) = c z²` of [softwall-dilaton-glueballs-and-fp-polymer-bridge.md](./softwall-dilaton-glueballs-and-fp-polymer-bridge.md) with the coupled nonlinear 5D Einstein-dilaton equations driven by an asymptotically free, confining dilaton potential `V(λ)` (`λ = e^Φ`, UV 2-loop pure `SU(3)` lock `b̄₁ / b̄₀² = 102 / 121` verified dynamically to `3.20 × 10⁻⁵`, IR asymptotics `V(λ) ~ λ^{4/3} (ln λ)^{1/2}`), we verify `O(h⁴)` RK4 step-doubling convergence (`ratio = 15.789` and `15.779`), first-integral 5D Hamiltonian constraint conservation (`2.79 × 10⁻¹³`), and exact agreement between first-order superpotential flow and full backward second-order ODE integration (`2.20 × 10⁻¹¹`). From the dynamical geometry alone, `Φ(z) ~ c z²` (`R² = 0.999592`) and linear radial glueball Regge trajectories `m_n² ~ n` (`R² ≥ 0.998902` across `n = 0..4`) emerge dynamically as outputs of 5D Einstein gravity, verified across all `n = 0..4` radial modes of `0++` and `2++` plus ground states of `0-+`, `1+-`, and `1--` (`Δ = 6, 8`) by dual-method uniform-`z` finite differences and Langer `s = ln z` fourth-order Cooley Numerov shooting (`max relErr = 5.67 × 10⁻⁴`), tested under `{3, 3, 3, 4, 3}` discrete cell metric modulation (`ε_cell ∈ {0, 0.1, 0.3}`), and contrasted against three paired non-confining and non-linear controls.

All solvers, lattice combinatorics, quadrature routines, and dynamical ODE integrators live in [code/physics/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab.ts](../code/physics/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab.ts) and execute fail-closed through [test/verify/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab.ts](../test/verify/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab.ts
```

Two consecutive fresh-process runs produce the exact bit-identical deterministic payload SHA-256 digest `34772845e843008534f1daede3c8ddb2dd66248a4e5b98c4cb8081429a2de8e4` with `47` passed assertions (`1` aggregate finiteness assertion plus `46` substantive mathematical, dual-method, convergence, and negative-control assertions), `0` failures, `0` strict TypeScript errors, `0` stochastic or PRNG calls, and wall runtime `0.775 s` to `0.800 s` (well inside the `12.0 s` budget).

---

## Executive Verdict

| Experiment | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **Part A: Native 4D `D₄` Tetrahedral RG Blocking vs `ℤ⁴` Square Proxy** | Exact integer enumeration verifies `24` minimal `D₄` roots, `32` triangles/site, covolume `2`, `O(4)` flux Gram isotropy `max |G^{(D₄)} − 2 I₆| = 1.33 × 10⁻¹⁵`, and tree-level matching `β^{(ℤ⁴)} / β^{(D₄)} = 2.000000000000001` (`diff = 1.33 × 10⁻¹⁵`). On `2 D₄ ⊂ D₄` (`b = 2`, index `16`), planar subdivision `q_tri = 4` (direct `SU(2)` group convolution across `β ∈ {1.0, 2.5, 4.0}` vs full `j = 0..24` Peter-Weyl sum `maxPointwise = 4.04 × 10⁻¹⁵` and individual `j = 0..6` character projection `maxCharProj = 3.11 × 10⁻¹⁵`) and `6` transverse cells forming a regular hexagon in `Π^⊥` (`r² = 4 / 3`, `symErr = 6.66 × 10⁻¹⁶`) yield exact `ζ_{D₄} = 4` (`q_tri ζ_{D₄} = 16`). All `16` `A₂` planes partition into `4` link-disjoint families (`η_{D₄} = 1 / 4` vs `η_{ℤ⁴} = 1 / 3`). Dual-method Cartan-torus weak-coupling drop at `β = 2 × 10⁶` matches `Δβ_sym = N² / 8` (`0.500000` `SU(2)`, `1.125000` `SU(3)`) to `≤ 3.79 × 10⁻⁷`, yielding `595` (`SU(2)`) and `458` (`SU(3)`) steps from Balaban floors (`298.0`, `516.0`) to `D₄` FP balls (`0.03128`, `0.04989`). Native `D₄` Tomboulis spread per plaquette is `1.14×` to `1.40×` wider than `ℤ⁴` at identical bare `β`, `0.38×` to `0.55×` smaller per plaquette at matched `β^{(ℤ⁴)} = 2 β^{(D₄)}`, and `2.01×` to `2.93×` wider per unit 4-volume at unit covolume (`V_cell = 1`), while `Δf_{D₄} / σ_dec` diverges exponentially (`2.49 × 10¹ → 1.07 × 10¹⁴` for `SU(2)`, `6.44 × 10⁻¹ → 6.40 × 10⁵` for `SU(3)`). Paired controls confirm `U(1)` deconfinement (`β_c = 1.3251`) and `5D` `ζ = 8` deconfinement (`β_c = 1.0282` `SU(2)`, `2.5863` `SU(3)`) | **EXACT NATIVE `D₄` BLOCKING CONSTRUCTED AND CANDIDLY AUDITED.** Native `D₄` tetrahedral blocking replaces the `ℤ⁴` proxy with exact 4D `D₄` combinatorics (`q_tri = 4, ζ_{D₄} = 4, m_{D₄} = 4`). However, moving from `ℤ⁴` to native `D₄` does **not** shrink the per-volume or same-`β` Tomboulis spread, and `Δf / σ_dec` still diverges exponentially with `β`. The unconditional `a → 0` crossover windows `[0.03128, 298.0]` (`SU(2)`) and `[0.04989, 516.0]` (`SU(3)`) remain strictly open |
| **Part B: Dynamical 5D Einstein-Dilaton (IHQCD) Glueballs on `{3, 3, 3, 4, 3}`** | Coupled 5D Einstein-dilaton RK4 achieves `O(h⁴)` step-doubling (`ratio = 15.789` for `A`, `15.779` for `Φ`), first-integral constraint residual `2.79 × 10⁻¹³`, backward 2nd-order vs 1st-order agreement `2.20 × 10⁻¹¹`, dynamic UV 2-loop pure `SU(3)` ratio `0.84300216` vs `102 / 121 = 0.84297521` (`relErr = 3.20 × 10⁻⁵`), and emergent IR quadratic dilaton `Φ(z) ~ c z²` (`R² = 0.999592`). Dual-method uniform-`z` FD (`O(h²)` Richardson ratio `3.870`) and Langer Cooley Numerov agree to `≤ 5.67 × 10⁻⁴` across all channels and all `n = 0..4` radial modes. Zero-parameter canonical IHQCD (`k_c = 0, k_d = 0, c₁ = 1.0, s_max = 2.6`) dynamically breaks minimal KKSS `0++`/`2++` degeneracy (`1.0000 → 1.0730`) with linear Regge `R² = 0.999775` (`0++`) and `0.999805` (`2++`) and universal slopes (`1.3553` vs `1.3555`). Scanning 1 continuous UV-to-IR shape parameter `c₁` (`k_c = 1, k_d = 0`, `c₁ c₂ = 790 / 363` locked) reaches `0++* / 0++ = 1.5538` inside lattice `[1.54, 1.66]` at `c₁ = 6.0` (`s_max = 2.3`, `2++ / 0++ = 1.2648`), and `2++ / 0++ = 1.3985` inside `[1.39, 1.48]` at `c₁ = 18.0` (`s_max = 2.1`, `1+- / 0++ = 1.8298`, `1-- (Δ = 8) / 0++ = 2.0056`), while exposing an honest 1-parameter overshoot in `0++* / 0++ = 1.8862` and `0-+ / 0++ = 1.9349` at `c_a = 1`. Discrete `{3, 3, 3, 4, 3}` cell modulation (`ε_cell ≤ 0.30`) shifts `2++ / 0++` by at most `0.33%` while preserving `R² ≥ 0.999799`. All 3 negative controls behave as predicted: pure AdS gives Bessel hard-wall `m_n² ~ n²` (`j_{2,1}` err `6.01 × 10⁻⁹`), sub-critical `2 Q = 1.0 < 4 / 3` collapses box ground states (`0.2730×`), and critical `2 Q = 4 / 3, P = 0` yields a gapped continuum (`gap ratio = 0.2402`) | **LINEAR REGGE AND `0++`/`2++` SPLITTING EMERGE DYNAMICALLY FROM 5D EINSTEIN GRAVITY.** Both quadratic dilaton confinement and linear glueball Regge trajectories arise dynamically from coupled 5D Einstein-dilaton gravity rather than an external soft-wall ansatz, and survive `{3, 3, 3, 4, 3}` discrete cell modulation. Exact simultaneous fit of `2++`, `0++*`, `0-+`, and `1--` exceeds a 1-parameter superpotential with un-tuned `c_a = 1`, and the 5D bulk action itself remains an effective holographic model rather than a first-principles derivation from the 4D lattice measure |

---

## 1. Part A: Native 4D `D₄` Triangular-Plaquette / Tetrahedral RG Blocking

### 1A. Exact Tree-Level Weak-Coupling Normalization (`D₄` Versus `ℤ⁴`)

On the integer `D₄` lattice `{ x ∈ ℤ⁴ : x₀ + x₁ + x₂ + x₃ ≡ 0 (mod 2) }` of covolume `V_cell(D₄) = 2`, direct enumeration produces `24` minimal root vectors `v` (`|v|² = 2`), `96` minimal equilateral triangles `{0, u, v}` (`u · v = 1`) incident on the origin, and `32` minimal triangles per lattice site (`96 / 3`), each of squared area `A_tri² = 3 / 4` in integer coordinates (`3 / 8` after rescaling to unit covolume `V_cell = 1`). In contrast, integer `ℤ⁴` has `V_cell(ℤ⁴) = 1` and `6` unit squares per site (`A_sq² = 1`).

Expanding a smooth continuum Yang-Mills field strength `F_{μν}` across every plaquette `p` per lattice site defines the scale-invariant `6 × 6` flux Gram matrix in `Λ²(ℝ⁴)`:

$$G_{(\mu\nu),(\rho\sigma)}^{(\Lambda)} = \frac{1}{V_{\mathrm{cell}}(\Lambda)} \sum_{p \text{ per site}} \Phi_{p,(\mu\nu)} \Phi_{p,(\rho\sigma)}, \qquad \Phi_{p,(\mu\nu)} = \frac{1}{2}(u_\mu v_\nu - u_\nu v_\mu)$$

Direct evaluation proves exact `O(4)` isotropy on both lattices:

- `D₄`: `max |G^{(D₄)} − 2 I₆| = 1.33 × 10⁻¹⁵` (`c_lat(D₄) = 2`).
- `ℤ⁴`: `max |G^{(ℤ⁴)} − I₆| = 0.00 × 10⁰` (`c_lat(ℤ⁴) = 1`).
- Tree-level continuum Yang-Mills action matching `β^{(Λ)} c_lat(Λ) = 2 N_c / g₀²` therefore gives exact ratio:

$$\frac{\beta^{(\mathbb{Z}^4)}}{\beta^{(D_4)}} = \frac{c_{\mathrm{lat}}(D_4)}{c_{\mathrm{lat}}(\mathbb{Z}^4)} = 2.000000000000001 \quad (\text{analytic } 2.000000000000000,\ \text{diff} = 1.33 \times 10^{-15})$$

At fixed physical bare coupling `1 / g₀²`, `D₄` always carries half the single-plaquette bare coupling `β^{(D₄)} = β^{(ℤ⁴)} / 2` because its `32` triangles per site (`16` per integer unit 4-volume with `A_tri² = 3 / 4`, equivalently `32` per unit covolume with `A_tri² = 3 / 8`) cover twice the integrated squared flux density of `ℤ⁴`'s `6` unit squares.

### 1B. Native `2 D₄ ⊂ D₄` Subdivision and Four-Family `A₂` Cover

Blocking `D₄` onto its index-`16` coarse sublattice `2 D₄ ⊂ D₄` (`b = 2`, `[D₄ : 2 D₄] = 16`) decomposes a coarse equilateral triangle `T = {0, 2u, 2v}` (`u = (1, 1, 0, 0)`, `v = (1, 0, 1, 0)`) in two exact steps:

1. **Planar `A₂` subdivision (`q_tri = 4`):** Connecting the `3` midpoints `u`, `v`, `u + v` tiles `T` with `q_tri = 4` valid fine equilateral `D₄` triangles (`3` corner triangles plus `1` inverted central triangle `t₄ = {u, v, u + v}`, exact area ratio `4.000000`, `3` interior links). Integrating out the `3` interior links in the Peter-Weyl character basis sends `u_r ↦ u_r⁴` exactly. As a dual-method check independent of character orthogonality, direct two-stage `SU(2)` group convolution (`96 × 64` Gauss-Legendre quadrature plus order-`48` Chebyshev projection) across `β ∈ {1.0, 2.5, 4.0}` matches BOTH (a) the full `j = 0..24` Peter-Weyl class-function sum `f₄(θ)` pointwise (`maxPointwise = 4.04 × 10⁻¹⁵`: `1.76 × 10⁻¹⁵` at `β = 1.0`, `4.04 × 10⁻¹⁵` at `β = 2.5`, `3.87 × 10⁻¹⁵` at `β = 4.0`) and (b) individual Haar character projections of `f₄(θ)` onto `χ_j(θ)` reproducing `u_j(β)⁴` across `j = 0..6` (`2j = 0..12`, `maxCharProj = 3.11 × 10⁻¹⁵`: `2.22 × 10⁻¹⁶` at `β = 1.0`, `3.11 × 10⁻¹⁵` at `β = 2.5`, `3.11 × 10⁻¹⁵` at `β = 4.0`).
2. **Exact 4D transverse neighborhood (`6` hexagonal cells, `ζ_{D₄} = 4`):** In `ℝ⁴`, `3` coarse regular tetrahedra share `T`. Each coarse tetrahedron subdivides into `4` fine corner tetrahedra plus `1` central regular octahedron resting on `t₄` (verified directly by `12` edges of `|e|² = 2`, `3` diagonals of `|d|² = 4`, and explicit enumeration of all `8` equilateral `D₄` faces of area² `3 / 4` including `t₄`). Together with the `3` opposite-normal fine tetrahedra glued to `t₄`, exactly `6` transverse 4D cells surround `T`. Projecting their `6` apexes into the orthogonal 2-plane `Π^⊥` forms an exact regular hexagon of squared radius `r² = 4 / 3 = 1.333333`, angular step `60°`, and maximum symmetry error `6.66 × 10⁻¹⁶`. Because the planar `A₂` sublattice has index `[A₂ : 2 A₂] = 4`, the quotient transverse coset multiplicity is exact:

$$\zeta_{D_4} = \frac{[D_4 : 2 D_4]}{[A_2 : 2 A_2]} = \frac{16}{4} = 4, \qquad q_{\mathrm{tri}} \cdot \zeta_{D_4} = 4 \times 4 = 16 = b^4$$

This matches the hypercubic `ℤ⁴` `b = 2` scaling (`q_sq = 4, ζ_{ℤ⁴} = 4`) through exact `D₄` coset geometry rather than a square-lattice proxy.

3. **Exact `4`-family link-disjoint `A₂`-plane cover of `D₄`:** Every minimal triangle lies in one of `16` distinct `A₂` root planes in `D₄`. Exhaustive combinatorial search proves that all `16` `A₂` planes partition cleanly into `m_{D₄} = 4` families of `4` pairwise link-disjoint `A₂` planes, with each family covering all `24` minimal links exactly once and contributing `8` triangles per site (`4 × 8 = 32`, fraction `η_{D₄} = 1 / 4 = 0.2500`). By contrast, `ℤ⁴` partitions its `6` coordinate planes into `m_{ℤ⁴} = 3` orthogonal-plane pairs (`η_{ℤ⁴} = 1 / 3`). Because link-disjoint `A₂` planes factorize completely into decoupled 2D triangular gauge theories (whose exact free energy per triangle is `−ln c₀(β)`), Hölder and Jensen inequalities across the `m_{D₄} = 4` families give exact native `D₄` free-energy bounds per plaquette:

$$f_{\mathrm{free}}^{(D_4)}(\beta) \ge \max\!\left(f_{\mathrm{Kadanoff}}(\beta),\ -\frac{1}{4}\ln c_0(4\beta)\right), \qquad f_{\mathrm{free}}^{(D_4)}(\beta) \le -\frac{1}{4}\ln c_0(\beta)$$

### 1C. Weak-Coupling Decimation Drop `Δβ_{D₄}` and Balaban-to-FP Step Counts

For any compact simple group `SU(N)` with heat-kernel character weights `u_r^{HK}(β) = exp(−(N / β) C₂(r))` under `q = 4, ζ = 4`, expanding the group-space bond-moving step `B_α` (`W ↦ W^α`) around the identity via the Lie-algebra Casimir curvature gives the exact asymptotic weak-coupling coupling shifts per `b = 2` step:

$$\Delta\beta_{\mathrm{sym}} = \frac{N^2}{8}, \qquad \Delta\beta_{\mathrm{Kadanoff}} = \frac{N^2}{16}, \qquad \Delta\beta_{\mathrm{Migdal}} = \frac{N^2}{4}$$

We verify all three formulas against two independent numerical integrations: (i) finite-`β` compact-group Weyl quadrature (`SU(2)` at `β ∈ {6.0, 12.0}` on `192` Gauss-Legendre nodes with `j ≤ 24`, `SU(3)` at `β ∈ {6.0, 8.0}` on `76 × 76` Weyl nodes with `p + q ≤ 16`, `153` full / `81` folded irreps), and (ii) large-`β` (`β = 2 × 10⁶`) exact Cartan-torus quadrature (`SU(2)` `80`-node Gauss-Legendre on `[0, 12 σ]`, `SU(3)` `64 × 24` polar Gauss-Legendre on `[0, 9.5 σ] × [0, π / 3]`):

| Group | Casimir `N² / 8` | Quad (`β_low`) | Quad (`β_high`) | Cartan (`2 × 10⁶`) | Sym Rel Err | Kad Rel Err | Mig Rel Err | `D₄` Floor to FP Steps | `ℤ⁴` Matched Steps |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`SU(2)`** | `0.500000` | `0.52527` (`β = 6`) | `0.51191` (`β = 12`) | `0.500000` | `1.40 × 10⁻⁷` | `4.28 × 10⁻⁸` | `1.67 × 10⁻⁷` | `595` | `1191` |
| **`SU(3)`** | `1.125000` | `1.28068` (`β = 6`) | `1.23191` (`β = 8`) | `1.125000` | `3.11 × 10⁻⁷` | `9.73 × 10⁻⁸` | `3.79 × 10⁻⁷` | `458` | `917` |

Matching the `D₄` 1% Balaban UV floors (`298.0` for `SU(2)`, `516.0` for `SU(3)`) down to `β = 8.0` via `Δβ_sym = N² / 8` and then running direct symmetrized `B₂ ∘ D₄ ∘ B₂` iteration into the certified `D₄` Wilson multi-plaquette Fernández-Procacci balls (`0.03128` for `SU(2)`, `0.04989` for `SU(3)`) yields `595` steps for `SU(2)` and `458` steps for `SU(3)` (reproducing the step counts in [softwall-dilaton-glueballs-and-fp-polymer-bridge.md](./softwall-dilaton-glueballs-and-fp-polymer-bridge.md)). At tree-level-matched `β^{(ℤ⁴)} = 2 β^{(D₄)}` (`596.0` for `SU(2)`, `1032.0` for `SU(3)`), `ℤ⁴` requires `1191` and `917` steps respectively. This `2×` ratio is an explicit diagnostic of a known lattice-dependent artifact of Migdal-Kadanoff recursion: because both lattices satisfy `q = 4, ζ = 4`, both give the same `Δβ = N² / 8` in bare `β`, which corresponds to twice the running slope in physical `1 / g₀²` on `D₄` relative to `ℤ⁴`.

### 1D. Native `D₄` Versus `ℤ⁴` Tomboulis Spread Ratio `Δf / σ_dec`

To test candidly whether native `D₄` tetrahedral blocking shrinks the Tomboulis free-energy upper-minus-lower spread `Δf = f_upper − f_lower` relative to `ℤ⁴`, we compare all three physical normalizations across `β_{D₄} ∈ {2, 4, 6, 8, 12}`:

1. **Same bare coupling (`β_{ℤ⁴} = β_{D₄}`, column `D4/Z4(same)`):** Native `D₄` is `13.8%` to `40.0%` **wider** per plaquette than `ℤ⁴` (`1.2161 → 1.1379` for `SU(2)`, `1.3996 → 1.1638` for `SU(3)`), approaching `(3 / 4) / (2 / 3) = 9 / 8 = 1.125` at large `β` because `D₄` requires `m_{D₄} = 4` link-disjoint families instead of `m_{ℤ⁴} = 3`.
2. **Tree-level-matched physical `1 / g₀²` (`β_{ℤ⁴} = 2 β_{D₄}`), per plaquette (`D4/Z4(2b plq)`):** Native `D₄` spread per single triangle is `0.4830×` to `0.5491×` (`SU(2)`) and `0.3774×` to `0.5248×` (`SU(3)`) smaller than `ℤ⁴`'s spread per square (approaching `(3 / 8) / (2 / 3) = 9 / 16 = 0.5625`), and `D4_df/sig` is many orders of magnitude below `Z4_df/sig(2b)` solely because MK decimates `1 / g₀²` twice as fast on `D₄` (`σ_dec(β)` vs `σ_dec(2β)`).
3. **Tree-level-matched physical `1 / g₀²` (`β_{ℤ⁴} = 2 β_{D₄}`), per unit 4-volume at unit covolume (`D4/Z4(2b vol)`):** Scaling `D₄` to unit covolume (`V_cell = 1`, matching `ℤ⁴` at one lattice site per unit 4-volume, where `A_tri² = 3 / 8`) gives `32` triangles per unit 4-volume on `D₄` versus `6` squares per unit 4-volume on `ℤ⁴` (plaquette density ratio `32 / 6 = 16 / 3`). Multiplying the per-plaquette ratio by `32 / 6` shows that native `D₄` is `2.5762×` to `2.9287×` wider than `ℤ⁴` for `SU(2)` and `2.0126×` to `2.7991×` wider for `SU(3)` per unit 4-volume, approaching `(16 / 3) × (9 / 16) = 3.0` as `β → ∞`. (At matched link length `a = 1`, `D₄` has `V_cell = 1 / 2` and `64` triangles per unit 4-volume, making the per-volume ratio twice as wide again.)

| Group | `β_{D₄}` | `β_{ℤ⁴}` | `D₄ Δf / plq` | `ℤ⁴ Δf (same)` | `D4 / Z4 (same)` | `D₄ σ_dec` | `D₄ Δf / σ_dec` | `ℤ⁴ Δf (2β)` | `D4 / Z4 (2β plq)` | `D4 / Z4 (2β vol)` | `ℤ⁴ Δf / σ (2β)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SU(2)` | `2.0` | `4.0` | `1.03518` | `0.85124` | `1.2161` | `4.16 × 10⁻²` | `2.49 × 10¹` | `2.14303` | `0.4830` | `2.5762` | `9.68 × 10³` |
| `SU(2)` | `4.0` | `8.0` | `2.50151` | `2.14303` | `1.1673` | `2.21 × 10⁻⁴` | `1.13 × 10⁴` | `4.79544` | `0.5216` | `2.7821` | `1.08 × 10⁹` |
| `SU(2)` | `6.0` | `12.0` | `3.99333` | `3.46645` | `1.1520` | `1.02 × 10⁻⁶` | `3.93 × 10⁶` | `7.45806` | `0.5354` | `2.8557` | `9.42 × 10¹³` |
| `SU(2)` | `8.0` | `16.0` | `5.48971` | `4.79544` | `1.1448` | `4.44 × 10⁻⁹` | `1.24 × 10⁹` | `10.12280` | `0.5423` | `2.8923` | `7.51 × 10¹⁸` |
| `SU(2)` | `12.0` | `24.0` | `8.48633` | `7.45806` | `1.1379` | `7.92 × 10⁻¹⁴` | `1.07 × 10¹⁴` | `15.45427` | `0.5491` | `2.9287` | `4.23 × 10²⁸` |
| `SU(3)` | `2.0` | `4.0` | `0.51916` | `0.37094` | `1.3996` | `8.06 × 10⁻¹` | `6.44 × 10⁻¹` | `1.37575` | `0.3774` | `2.0126` | `9.48 × 10⁰` |
| `SU(3)` | `4.0` | `8.0` | `1.75181` | `1.37575` | `1.2733` | `1.45 × 10⁻¹` | `1.21 × 10¹` | `3.91418` | `0.4476` | `2.3870` | `2.77 × 10³` |
| `SU(3)` | `6.0` | `12.0` | `3.17659` | `2.61316` | `1.2156` | `1.49 × 10⁻²` | `2.13 × 10²` | `6.55986` | `0.4842` | `2.5826` | `5.50 × 10⁵` |
| `SU(3)` | `8.0` | `16.0` | `4.65104` | `3.91418` | `1.1883` | `1.41 × 10⁻³` | `3.29 × 10³` | `9.21888` | `0.5045` | `2.6907` | `9.58 × 10⁷` |
| `SU(3)` | `12.0` | `24.0` | `7.63415` | `6.55986` | `1.1638` | `1.19 × 10⁻⁵` | `6.40 × 10⁵` | `14.54573` | `0.5248` | `2.7991` | `2.47 × 10¹²` |

Regardless of normalization, `Δf_{D₄} ~ (3 / 4) β` grows linearly with `β` while `σ_dec ~ exp(−const · β)` decays exponentially, so `Δf_{D₄} / σ_dec` diverges monotonically with `β` (`true` across every row). Native `D₄` tetrahedral blocking eliminates the square-lattice geometric proxy cleanly, yet it does **not** close the unconditional `a → 0` continuum crossover gap.

### 1E. Part A Paired Negative Controls

Two paired controls confirm that the native `D₄` decimation operator separates genuinely confining 4D non-Abelian dynamics from deconfining regimes:

- **4D Abelian `U(1)` on `D₄` (`q = 4, ζ = 4`):** Confines at `β = 0.8` (`σ = 5.95 × 10⁻²`), transitions cleanly at `β_c = 1.3251`, and deconfines at `β = 2.0` (`σ = 2.58 × 10⁻¹³`) and `β = 6.0` (`deconf = true`).
- **5D non-confining `ζ = 8` fixed point:** Both non-Abelian groups lose unconditional weak-coupling confinement above a finite critical point, with `SU(2)` `β_c = 1.0282` and `SU(3)` `β_c = 2.5863`.

---

## 2. Part B: Dynamical 5D Einstein-Dilaton (IHQCD) Glueball Spectroscopy

### 2A. Coupled 5D Einstein-Dilaton Background and RK4 Verification

We solve the coupled nonlinear 5D Einstein-dilaton equations in the standard Gursoy-Kiritsis-Nitti Einstein-frame action with signature `(−, +, +, +, +)` and conformal metric `ds² = e^{2 A(z)} (dz² + η_{μν} dx^μ dx^ν)` (`λ = e^Φ`, primes denote `d / dz`):

$$S_5 = M_p^3 N_c^2 \int d^5 x \sqrt{-g} \left[ R - \frac{4}{3} (\partial\Phi)^2 + V(\Phi) \right]$$

$$12 (A')^2 - \frac{4}{3} (\Phi')^2 = e^{2 A} V(\Phi), \qquad A'' - (A')^2 = -\frac{4}{9} (\Phi')^2, \qquad \Phi'' + 3 A' \Phi' = -\frac{3}{8} e^{2 A} \frac{dV}{d\Phi}$$

Note the sign convention explicitly: because `V_AdS = +12 > 0` enters the action with `+V(Φ)` (equivalently `−U(Φ)` with `U = −V`), exact conservation of the 5D first-integral Hamiltonian constraint `12 (A')² − (4 / 3)(Φ')² = e^{2 A} V(Φ)` requires `−(3 / 8) e^{2 A} dV / dΦ` on the right-hand side of the dilaton equation (which equals `+(3 / 8) e^{2 A} dU / dΦ` when written in terms of `U = −V`).

The confining IHQCD potential `V(Φ) = 12 W(Φ)² − (27 / 4) (W'(Φ))²` is generated by the exact superpotential:

$$W(\Phi) = (1 + e^\Phi)^Q \left[ 1 + c_1 \ln\!\left(1 + c_2 e^{2\Phi}\right) \right]^\alpha$$

For confining linear Regge trajectories, the Gursoy-Kiritsis-Nitti theorem fixes `Q = 2 / 3` and `α = 1 / 4`, which yields `V(λ) ~ λ^{4/3} (ln λ)^{1/2}` as `λ → ∞` while staying unconditionally Gubser-safe (`d ln W / dΦ < 7 / 6 < 4 / 3` for all `c₁ > 0`). In the UV (`λ = e^Φ → 0`), exact two-loop pure `SU(3)` Yang-Mills running:

$$\frac{d\lambda}{d\ln(\mu^2)} = -\bar{b}_0 \lambda^2 - \bar{b}_1 \lambda^3, \quad \frac{\bar{b}_1}{\bar{b}_0^2} = \frac{102}{121} \iff \frac{d\lambda}{dA} = -b_0 \lambda^2 - b_1 \lambda^3, \quad \frac{b_1}{b_0^2} = \frac{51}{121}$$

locks the product `c₁ c₂ = 2 (2 / 3 + 51 / 121) = 790 / 363` identically. Scale invariance `z ↦ κ z` is anchored once by `Φ(s = 0) = 0` (`λ(z = 1) = 1`). Integrating in nonsingular log-conformal coordinate `s = ln z` from `s_min = −6.0` (`z_min = 0.00248`) to per-model IR cutoffs `s_max = 2.6` (`z_max = 13.464`) for `c₁ = 1.0`, `s_max = 2.3` (`z_max = 9.974`) for `c₁ = 6.0`, and `s_max = 2.1` (`z_max = 8.166`) for `c₁ = 18.0` via fourth-order Runge-Kutta yields (step-doubling and constraint audits run on the canonical `c₁ = 1.0` domain `[−6.0, 2.6]`):

- **RK4 step-doubling (`N_s ∈ {1600, 3200, 6400}`):** `diffA = 5.82 × 10⁻¹⁰ → 3.69 × 10⁻¹¹` (`ratio = 15.789`, exact `O(h⁴) = 16`), `diffPhi = 8.83 × 10⁻¹⁰ → 5.60 × 10⁻¹¹` (`ratio = 15.779`).
- **5D Einstein first-integral constraint residual:** `2.79 × 10⁻¹³` (`< 10⁻¹²`), with direct cross-check against full backward second-order nonlinear ODE integration on `[s_min, 0.3]` agreeing to `2.20 × 10⁻¹¹` and analytic `dV / dΦ`, `d²V / dΦ²` matching fourth-order finite differences to `1.69 × 10⁻¹¹` and `6.91 × 10⁻¹⁰`.
- **Dynamic UV 2-loop pure `SU(3)` running:** Measured directly from the RK4 UV trajectory, `b̄₁ / b̄₀² = 0.84300216` versus exact `102 / 121 = 0.84297521` (`relErr = 3.20 × 10⁻⁵`).
- **Emergent IR quadratic dilaton:** Without prescribing `Φ(z) = c z²` externally, the dynamical 5D Einstein-dilaton IR solution fits `Φ(z) ~ c z²` with `R² = 0.999592`.
- **Schrödinger `O(h²)` convergence (`2++` canonical, `N_z ∈ {120, 240, 480}` vs Numerov):** `FD(240)` `relErr = 5.24 × 10⁻⁵ → FD(480)` `relErr = 1.99 × 10⁻⁵`, pure three-grid Richardson ratio `3.870` (`O(h²) = 4`).

### 2B. Exact 5D Fluctuation Schrödinger Potentials and Glueball Spectrum

Every gauge-invariant 5D bulk glueball mode satisfies `−ψ''(z) + V_ch(z) ψ(z) = m² ψ(z)` with `V_ch(z) = B_ch''(z) + (B_ch'(z))² + M_ch² e^{2 A(z)} + (ε_cell / z²) cos(2 π ln z / d_cell)` (`d_cell = arccosh(3 / 2) = 2 ln φ = 0.962423650119`):

- **Tensor graviton `2++` (`Δ = 4`):** `B_T = (3 / 2) A`, `M_T² = 0`.
- **Gauge-invariant Mukhanov-Sasaki scalar `0++` (`Δ = 4`):** `B_S = (3 / 2) A + ln |X|` with `X = Φ' / (3 A')` and `M_S² = 0`. Notice that in 5D bulk (`d = 4` boundary dimensions), the Einstein-frame measure is `e^{(d−1)A} = e^{3 A}`, so both `2++` and `0++` carry `(3 / 2) A` (ensuring exact UV `z² V_S → 15 / 4` and universal IR Regge slopes matching `2++`, whereas `A + ln |X|` corresponds to 4D cosmology `d = 3`).
- **Pseudoscalar axion `0-+` (`Δ = 4`):** `B_P = (3 / 2) A + (1 / 2) ln(1 + c_a e^{4 Φ})`, `M_P² = 0`.
- **Kalb-Ramond two-form `1+-` (`Δ = 6, ν = 4`):** `B₂ = −(1 / 2) A − (4 / 3) Φ`, `M₂² = 16`.
- **Odderon vector `1--` (`Δ = 6, ν = 4` and `Δ = 8, ν = 6`):** `B₁ = +(1 / 2) A − (2 / 3) Φ`, `M₁² = 15` (`Δ = 6`) and `M₁² = 35` (`Δ = 8`).

Every eigenvalue across all `n = 0..4` radial modes of `0++` and `2++` and the ground modes of `0-+`, `1+-`, and `1--` (`Δ = 6, 8`) is computed independently by (i) uniform-`z` symmetric tridiagonal finite differences (`N_z = 480`, Sturm tolerance `10⁻¹⁴`, evaluated directly from forward conformal-`z` RK4 with zero interpolation) and (ii) Langer `s = ln z` fourth-order Cooley Numerov shooting (`N_s = 960`, tolerance `10⁻¹³`) on each model's IR domain (`s_max = 2.6` for `c₁ = 1.0`, `s_max = 2.3` for `c₁ = 6.0`, `s_max = 2.1` for `c₁ = 18.0`). All channel and radial-mode pairs agree to `≤ 5.67 × 10⁻⁴` (the two external KKSS reference rows reproduce the soft-wall benchmarks verified in [softwall-dilaton-glueballs-and-fp-polymer-bridge.md](./softwall-dilaton-glueballs-and-fp-polymer-bridge.md)):

| Model | `(k_c, k_d)` | `2++ / 0++` | `0++* / 0++` | `0-+ / 0++` | `1+- / 0++` | `1-- (Δ = 6)` | `1-- (Δ = 8)` | `R² (0++)` | `R² (2++)` | FD / Num Err | Constr Res |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Canonical IHQCD (`c₁ = 1.0, c_a = 1, s_max = 2.6`)** | `(0, 0)` | `1.0730` | `1.2450` | `1.1661` | `1.1489` | `1.1356` | `1.1759` | `0.999775` | `0.999805` | `1.34 × 10⁻⁴` | `2.80 × 10⁻¹⁴` |
| **Steep-log IHQCD (`c₁ = 6.0, c_a = 1, s_max = 2.3`)** | `(1, 0)` | `1.2648` | **`1.5538`** | `1.6311` | `1.5398` | `1.4866` | `1.5996` | `0.999536` | `0.999881` | `3.65 × 10⁻⁴` | `3.95 × 10⁻¹⁴` |
| **Lattice-matched IHQCD (`c₁ = 18.0, c_a = 1, s_max = 2.1`)** | `(1, 0)` | **`1.3985`** | `1.8862` | `1.9349` | `1.8298` | `1.7671` | `2.0056` | `0.999811` | `0.998902` | `5.67 × 10⁻⁴` | `4.80 × 10⁻¹³` |
| **External minimal KKSS (ref: `softwall-dilaton-glueballs-and-fp-polymer-bridge.md`)** | `(0, 0)` | `1.0000` | `1.2247` | `n/a` | `1.2247` | `1.2247` | `1.4142` | `1.000000` | `1.000000` | `4.01 × 10⁻⁹` | `n/a` |
| **External split KKSS (ref: `softwall-dilaton-glueballs-and-fp-polymer-bridge.md`)** | `(0, 1..2)` | `1.4142` | `1.4142` | `n/a` | `1.7321` | `1.7321` | `2.0000` | `1.000000` | `1.000000` | `6.01 × 10⁻⁹` | `n/a` |
| **Quenched `SU(3)` Lattice QCD (MP 1999)** | reference | `1.39` to `1.48` | `1.54` to `1.66` | `1.50` | `1.70` | `2.26` | `2.26` | linear | linear | `n/a` | `n/a` |

Radial `0++` towers `m_n²` (`n = 0..4`) and fitted Regge slopes:

- **Canonical (`c₁ = 1.0`):** `m_n² = [2.5790, 3.9976, 5.3592, 6.6932, 8.0075]`, `slope(0++) = 1.3553` versus `slope(2++) = 1.3555`.
- **Steep-log (`c₁ = 6.0`):** `m_n² = [4.4778, 10.8104, 16.5040, 22.1679, 27.9200]`, `slope(0++) = 5.8242` versus `slope(2++) = 5.5846`.
- **Lattice-matched (`c₁ = 18.0`):** `m_n² = [4.5360, 16.1374, 27.3395, 38.9293, 51.0775]`, `slope(0++) = 11.5875` versus `slope(2++) = 11.2595`.

Two structural results stand out directly from this comparison:

1. **Dynamic symmetry breaking over external KKSS:** With zero continuous tuning `(0, 0)`, coupled 5D Einstein-dilaton gravity automatically breaks the unphysical `0++`/`2++` degeneracy of minimal KKSS (`1.0000 → 1.0730`), raises `0++* / 0++` (`1.2247 → 1.2450`), generates a finite `0-+ / 0++ = 1.1661` pseudoscalar mass, and produces linear Regge trajectories (`R² = 0.999775` and `0.999805`) with universal `0++`/`2++` slope (`1.3553` vs `1.3555`).
2. **Honest 1-parameter tension against quenched `SU(3)` lattice QCD:** Scanning the single continuous UV-to-IR crossover log amplitude `c₁` with `c₁ c₂ = 790 / 363` locked and `c_a = 1` un-tuned matches `0++* / 0++ = 1.5538` inside `[1.54, 1.66]` at `c₁ = 6.0` (where `2++ / 0++ = 1.2648` still undershoots `[1.39, 1.48]`), and matches `2++ / 0++ = 1.3985` inside `[1.39, 1.48]` at `c₁ = 18.0` (with `1+- / 0++ = 1.8298` within `7.6%` of `1.70` and `1-- (Δ = 8) / 0++ = 2.0056` within `11.3%` of `2.26`), while `0++* / 0++ = 1.8862` and `0-+ / 0++ = 1.9349` overshoot lattice QCD (`[1.54, 1.66]` and `1.50`). Matching all four lattice ratios simultaneously requires either an additional potential shape parameter (higher `k_c`) or tuning the axion kinetic coupling `c_a`.

### 2C. Stability Under `{3, 3, 3, 4, 3}` Discrete Cell Metric Modulation

Adding the scale-covariant `{3, 3, 3, 4, 3}` hyperbolic shell modulation `δV(z) = (ε_cell / z²) cos(2 π ln z / d_cell)` (`d_cell = 2 ln φ = 0.962423650119`) across `ε_cell ∈ {0, 0.10, 0.30}` leaves both dynamical IHQCD spectra and linear Regge trajectories stable to better than `0.8%` across every channel:

| Baseline | `k_c` | `ε_cell` | `2++ / 0++` | `0++* / 0++` | `0-+ / 0++` | `1+- / 0++` | `1-- (Δ = 6)` | `1-- (Δ = 8)` | `R² (0++)` | FD / Num Err |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Canonical (`c₁ = 1.0`, `s_max = 2.6`) | `0` | `0.00` | `1.0730` | `1.2450` | `1.1661` | `1.1489` | `1.1356` | `1.1759` | `0.999775` | `1.34 × 10⁻⁴` |
| Canonical (`c₁ = 1.0`, `s_max = 2.6`) | `1` | `0.10` | `1.0731` | `1.2442` | `1.1658` | `1.1491` | `1.1357` | `1.1760` | `0.999788` | `1.34 × 10⁻⁴` |
| Canonical (`c₁ = 1.0`, `s_max = 2.6`) | `1` | `0.30` | `1.0734` | `1.2426` | `1.1653` | `1.1495` | `1.1361` | `1.1761` | `0.999808` | `1.34 × 10⁻⁴` |
| Lattice-matched (`c₁ = 18.0`, `s_max = 2.1`) | `1` | `0.00` | `1.3985` | `1.8862` | `1.9349` | `1.8298` | `1.7671` | `2.0056` | `0.999811` | `5.67 × 10⁻⁴` |
| Lattice-matched (`c₁ = 18.0`, `s_max = 2.1`) | `2` | `0.10` | `1.3969` | `1.8811` | `1.9320` | `1.8277` | `1.7646` | `2.0018` | `0.999810` | `5.67 × 10⁻⁴` |
| Lattice-matched (`c₁ = 18.0`, `s_max = 2.1`) | `2` | `0.30` | `1.3939` | `1.8713` | `1.9263` | `1.8238` | `1.7597` | `1.9945` | `0.999799` | `5.67 × 10⁻⁴` |

Even at `ε_cell = 0.30`, `2++ / 0++` shifts by only `+0.04%` (`1.0730 → 1.0734`) in the canonical model and `−0.33%` (`1.3985 → 1.3939`) in the lattice-matched model, while `R² (0++)` remains `≥ 0.999799` and dual-method FD/Numerov agreement across all `n = 0..4` modes stays `≤ 5.67 × 10⁻⁴`.

### 2D. Part B Paired Negative Controls

Three paired negative controls run through the exact same RK4 and Schrödinger pipeline verify that discrete linear Regge trajectories depend strictly on the critical `V(λ) ~ λ^{4/3} (ln λ)^{1/2}` IR asymptotics:

- **Control (a): Pure AdS `V(Φ) = 12 = const` (`Q = 0, α = 0`, hard wall `z_IR = 1`):** Recovers exact Bessel zeros `j_{2,1} = 5.13562` (`err = 6.01 × 10⁻⁹`) and `j_{4,1} = 7.58834` (`err = 9.93 × 10⁻⁹`), switching immediately to quadratic Kaluza-Klein growth (`max |Δ² m²| = 19.7352`, `R² = 0.975773`).
- **Control (b): Sub-critical power `2 Q = 1.00 < 4 / 3` (`Q = 1 / 2, α = 0`):** The tensor Schrödinger potential decays to zero in the IR (`V_T(z = 6) = 1.59 × 10⁻¹ → V_T(z = 12) = 4.99 × 10⁻²`), and the Dirichlet box ground state collapses as the IR cutoff doubles (`E₀(6) = 0.8367 → E₀(12) = 0.2284`, collapse ratio `0.2730`, box `R² = 0.976821`), proving a non-confining gapless continuum.
- **Control (c): Critical power without log (`2 Q = 4 / 3, P = 2 α = 0`):** The tensor potential levels off at a positive asymptotic plateau (`V_T(z = 8) = 0.3357 → V_T(z = 16) = 0.3183`), while the first discrete gap `m₁² − m₀²` above the plateau collapses by a factor of `4` when the box length doubles (`0.7208 → 0.1732`, ratio `0.2402`), proving a gapped continuum with no linear Regge tower.

---

## 3. Regulator and Parameter-Count Disclosure

| Component | `k_continuous` | `k_discrete` | Independent Observables | Regulators and Tolerances |
| :--- | :---: | :---: | :---: | :--- |
| Part A: Tree-level normalization, `2 D₄` subdivision, `4`-family `A₂` cover, Tomboulis bounds | `0` | `0` | `20` | Exact integer `D₄` combinatorics, `U(1)` `128`-node GL (`|n| ≤ 32`), `SU(2)` `192`-node GL (`j ≤ 24`, `49` irreps), `SU(3)` `76 × 76` GL (`p + q ≤ 16`, `153` full / `81` folded irreps), Cartan-torus dual check at `β = 2 × 10⁶` (`SU(2)` `80`-node GL on `[0, 12 σ]`, `SU(3)` `64 × 24` polar GL on `[0, 9.5 σ] × [0, π / 3]`), `SU(2)` `q = 4` direct convolution `96 × 64` GL + order-`48` Chebyshev across `β ∈ {1.0, 2.5, 4.0}` pointwise (`j = 0..24`) and by individual character projection (`j = 0..6`), `k = 10..56` decimation steps with zero clamps |
| Part B: Canonical confining dynamical IHQCD (`c₁ = 1.0, c₁ c₂ = 790 / 363, c_a = 1.0, s_max = 2.6`) | `0` | `0` | `8` | RK4 in `s = ln z ∈ [−6.0, 2.6]` (`z ∈ [0.00248, 13.464]`), `Φ(s = 0) = 0`, `N_s ∈ {1600, 3200, 6400}`, cross-checked vs backward full 2nd-order ODEs on `[s_min, 0.3]`. Dual eigensolvers across all `n = 0..4` (`0++`, `2++`) and ground (`0-+`, `1+-`, `1--`) modes: Langer Cooley Numerov (`N_s = 960`, tol `10⁻¹³`) vs uniform-`z` symmetric tridiagonal FD (`N_z = 480`, Sturm tol `10⁻¹⁴`, forward conformal-`z` RK4 with zero interpolation) |
| Part B: Shape-scanned dynamical IHQCD (`c₁ = 6.0` at `s_max = 2.3`, `c₁ = 18.0` at `s_max = 2.1`; `c₁ c₂ = 790 / 363, c_a = 1.0`) | `1` | `0` | `8` | Same regulators and full `n = 0..4` dual eigensolvers on per-model IR cutoffs `s_max = 2.3` (`z_max = 9.974`) for `c₁ = 6.0` and `s_max = 2.1` (`z_max = 8.166`) for `c₁ = 18.0`, scanning 1 continuous UV-to-IR crossover log amplitude `c₁` (`c₂ = 790 / (363 c₁)` locked, `c_a = 1` un-tuned) |
| Part B: Canonical (`c₁ = 1.0`) + discrete `{3, 3, 3, 4, 3}` shell modulation (`ε_cell ∈ {0.1, 0.3}`) | `1` | `0` | `7` | Same regulators (`s_max = 2.6`) and full `n = 0..4` dual eigensolvers at fixed geometric cell step `d_cell = 2 ln φ = 0.962423650119` (`1` continuous parameter: `ε_cell`) |
| Part B: Lattice-matched (`c₁ = 18.0`) + discrete `{3, 3, 3, 4, 3}` shell modulation (`ε_cell ∈ {0.1, 0.3}`) | `2` | `0` | `7` | Same regulators (`s_max = 2.1`) and full `n = 0..4` dual eigensolvers at fixed geometric cell step `d_cell = 2 ln φ = 0.962423650119` (`2` continuous parameters: `c₁` plus `ε_cell`) |

---

## 4. Does Not Prove and Open Boundaries

1. **Unconditional 4D `a → 0` Yang-Mills mass gap remains strictly open:** Replacing the hypercubic `ℤ⁴` proxy with native 4D `D₄` triangular-plaquette / tetrahedral blocking (`q_tri = 4, ζ_{D₄} = 4, m_{D₄} = 4`) removes the lattice-geometry mismatch, yet `Δf_{D₄} / σ_dec` still diverges exponentially with `β` (`2.49 × 10¹ → 1.07 × 10¹⁴` for `SU(2)`, `6.44 × 10⁻¹ → 6.40 × 10⁵` for `SU(3)`). The unconditional `4D` `D₄` Wilson crossover windows `[0.03128, 298.0]` (`SU(2)`) and `[0.04989, 516.0]` (`SU(3)`) remain rigorously unclosed.
2. **Native `D₄` Migdal-Kadanoff recursion distorts the physical `1 / g₀²` running slope by `2×`:** Because `β^{(ℤ⁴)} = 2 β^{(D₄)}` while both lattices yield `Δβ_sym = N² / 8` per `b = 2` decimation step, Migdal-Kadanoff bond moving runs twice as fast in physical `1 / g₀²` on `D₄` as on `ℤ⁴` (`595` vs `1191` steps for `SU(2)`, `458` vs `917` steps for `SU(3)`). Moreover, neither `D₄` nor `ℤ⁴` MK recursion reproduces the exact perturbative 1-loop Yang-Mills beta function `11 N / (24 π²)`, which proves that bond-moving remainder control is non-negotiable for any continuum transfer theorem.
3. **One-parameter IHQCD superpotential with un-tuned `c_a = 1` does not simultaneously fit all four lattice QCD glueball ratios:** While `c₁ = 6.0` hits `0++* / 0++ = 1.5538` inside `[1.54, 1.66]` and `c₁ = 18.0` hits `2++ / 0++ = 1.3985` inside `[1.39, 1.48]`, `c₁ = 18.0` overshoots `0++* / 0++ = 1.8862` and `0-+ / 0++ = 1.9349` while leaving `1-- (Δ = 8) / 0++ = 2.0056` below `2.26`. Closing those residuals requires higher-parameter IHQCD potentials (`k_c ≥ 2`) or a tuned axion coupling `c_a`.
4. **5D Einstein-dilaton gravity remains an effective holographic description, not a first-principles derivation from 4D lattice Yang-Mills:** Part B demonstrates that linear Regge trajectories, dynamical `0++`/`2++` splitting, and UV 2-loop pure `SU(3)` running coexist self-consistently in coupled 5D Einstein-dilaton gravity and remain stable under `{3, 3, 3, 4, 3}` discrete cell modulation. Deriving the 5D bulk Einstein-dilaton action and `V(λ)` rigorously from the interacting 4D `D₄` lattice Yang-Mills measure remains open.
