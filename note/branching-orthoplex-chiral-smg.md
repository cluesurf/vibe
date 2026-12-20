# Branching Hyperbolic Radial Chiral Complex Frustrated Spin(7) Symmetric Mass Generation and Kramers Pfaffian Positivity

This study constructs a strictly deterministic computational laboratory addressing three coupled open questions left by the flat-slab radial link and bare `β_rotor = 0` Yukawa study in [note/unquenched-spin7-radial-5d-chiral-and-mixed-q3.md](./unquenched-spin7-radial-5d-chiral-and-mixed-q3.md):

1. **Branching `{3, 3, 3, 4, 3}` hyperbolic radial complex versus flat cylindrical `4D × L₅` slab:** On the finite rooted `b`-ary branching 2-complex `T_b(L₅) × S¹₂` of radial depth `L₅ = 6` (`1` UV root node at `y = 0` branching outward by factor `b ∈ {1, 2, 3, 4}` per radial step to `b^y` nodes at shell `y` and `b^{L₅}` IR leaf nodes at `y = L₅`, `β_UV = 8.88`, golden-ratio bare warp factor `w_y = φ⁻⁽²ʸ⁺¹⁾`), we evaluate exact radial plaquette expectations `u_y = ⟨Re Tr P_y / 2⟩` under the input cumulative effective-coupling scaling ansatz `β_eff(y, b) = (β_UV / φ)(b / φ²)^y` via two independent methods: exact Peter-Weyl / Gauss-Legendre tree transfer-matrix recursion `Z_y(θ) = [(T_y Z_{y+1})(θ)]^b` (`N_q = 96` versus `144` convergence checked) and independent Creutz-Kennedy-Pendleton `SU(2)` heat-bath Monte Carlo on the explicit finite tree complexes (`7` to `5,461` nodes), compared transparently against single-plaquette Bessel baselines `1 − I₂(β_eff(y)) / I₁(β_eff(y))`, the flat-cylinder control (`b = 1`), and the non-cumulative constant-multiplicity control (`M_const(y) = b`) on the identical tree. Separately, we measure domain-wall chiral boundary overlap `chirV_MC` on 1D root-to-leaf chains `S¹₂ × [0, L₅]` extracted from the sampled tree links and compare qualitatively against the single coherent-flux mean-angle proxy `chirV_TM`.
2. **Frustrated `β_rotor < 0` plus direct `Spin(7)` four-fermion mirror-wall SMG phase map:** Deriving the `14`-quartet self-dual Cayley 4-form `W_Spin(7)` directly from the octonionic `Cl(0, 7)` generators `Γ₁..Γ₇`, we sweep `(y_Yukawa, β_rotor ∈ [−2.0, +0.5], g_4f ∈ [0.0, 3.0])` on the isolated mirror boundary cluster using exact `256`-state (`128` even plus `128` odd) complex Hermitian Householder-QL diagonalization with deterministic Gauss-Legendre `S³` integration (`N_q = 24` versus `36` convergence checked), cross-checked against independent unreduced `S³ × S³` Metropolis Monte Carlo on the identical 2-site cluster and extended onto the non-bipartite geometrically frustrated 8-site `[2, 2, 2, 2]` `D₄` mirror boundary torus (`24` edges, `32` triangles, coordination `z = 6`, pair-factorized `1 / 6` per-bond fermion weight so `24 / 6 = 4` two-site clusters = `8` sites of fermion free energy, `4`-block error bars, and explicit `β_rotor = 0.0` controls). Independently, we resolve the true finite-`L₅ = 6` ordered Shamir domain-wall physical-wall residual `σ_min(K)` via direct LU inverse singular-value iteration without squaring `K† K` and cross-check against the exact closed-form see-saw formula.
3. **General `2n × 2n` quaternionic and Kramers-paired skew-symmetric Pfaffian positivity:** Across `2n ∈ {2, 4, 6, 8, 12, 16, 24}`, we implement exact Parlett-Reid skew-symmetric tridiagonalization `P A P^T = L T L^T` (zero silent clamps, explicit reconstruction residual `‖P A P^T − L T L^T‖_∞ / ‖A‖_∞`, fail-closed singularity detection) and cross-check `det(M) = Pf(J M)² ≥ 0` against two independent determinant algorithms (complex partial-pivoting LU and complex Householder QR) across real quaternionic skew, complex Kramers-paired, arbitrary real quaternionic, and general complex skew-symmetric matrices, paired against real and complex `U(1)`-like Kramers-breaking negative controls.

All numerical solvers, branching-complex heat-bath samplers, exact `256`-state `Spin(7)` diagonalization engines, and Parlett-Reid / LU / QR linear algebra routines live in [code/physics/branching-orthoplex-chiral-smg-lab.ts](../code/physics/branching-orthoplex-chiral-smg-lab.ts) and run fail-closed via [test/verify/branching-orthoplex-chiral-smg-lab.ts](../test/verify/branching-orthoplex-chiral-smg-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/branching-orthoplex-chiral-smg-lab.ts
```

The complete verification suite finishes in `6.516 s` (inside the `12.0 s` runtime budget) with `1,731` passed assertions, `0` failures, `0` non-finite values, `0` strict TypeScript errors (`--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters`), and bit-identical output across independent fresh processes.

---

## Executive Verdict

| Experiment | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **1. Branching `{3, 3, 3, 4, 3}` Hyperbolic Radial Complex vs Flat Slab** | Under the input cumulative effective-coupling ansatz `β_eff(y, b) = (β_UV / φ)(b / φ²)^y`, the geometric threshold sits at `b_c = φ² = 2.618033988750`. Exact Peter-Weyl transfer matrix (`N_q = 96` vs `144` diff `≤ 2.33 × 10⁻¹⁵`, adjoint normalization `≤ 1.93 × 10⁻¹⁵`) matches independent finite-tree `SU(2)` heat-bath MC (`localGaugeInv ≤ 4.00 × 10⁻¹⁵`) within `max \|Ex − MC\| ≤ 0.01224` (`max Z ≤ 3.02`) across all `b ∈ {1, 2, 3, 4}`. Deep IR disorder `1 − u₅` tracks and modestly tightens the single-plaquette Bessel baseline `1 − I₂(β_eff(5)) / I₁(β_eff(5))` (`0.988845 → 0.669948 → 0.134810 → 0.032644`), dropping from `0.988845` (Ex) / `0.976604` (MC) at `b = 1` down to **`0.124045` / `0.123885`** at `b = 3` and **`0.031612` / `0.031737`** at `b = 4`. Extracted 1D chain chiral violation `chirV_MC` drops `7.4×` (`1.1810 ± 0.0400 → 0.7302 → 0.2018 → 0.1599 ± 0.0154`), mirror leakage drops five orders of magnitude (`1.68 × 10⁻¹ → 7.69 × 10⁻⁷`), and the mean-angle proxy `chirV_TM` drops `4.7×` (`0.3731 → 0.0797`). Non-cumulative `M_const(y) = b` on the exact same `b = 4` tree stays Haar-disordered (`1 − u₅ = 0.955384`) | **SUPER-CRITICAL CUMULATIVE COUPLING (`b > φ²`) SUPPRESSES IR HAAR DISORDER AND 1D CHAIN CHIRAL VIOLATION ON FINITE `L₅ = 6` TREES.** Comparison against single-plaquette Bessel baselines and the non-cumulative `M_const = b` control isolates the exponentially growing `β_eff(y, b)` ansatz (not bare tree topology alone) as the driver of IR ordering. Deriving `β_eff(y, b)` from an isometric `{3, 3, 3, 4, 3}` lattice action and constructing infinite-volume `3+1D` continuum chiral gauge theory remain open boundaries |
| **2. Frustrated `β_rotor < 0` + Direct `Spin(7)` 4-Fermion Mirror SMG Phase Map** | The `14`-quartet Cayley 4-form `W_Spin(7)` verifies the exact single-site spectrum `{−2.00 (7×), 0.00 (8×), +14.00 (1×)}` to `1.78 × 10⁻¹⁵`, free BdG cross-check to `2.80 × 10⁻¹⁴`, exact `Spin(7)` `S³ × S³` spectral covariance to `6.75 × 10⁻¹⁴`, and `N_q = 24` vs `36` convergence to `5.33 × 10⁻¹⁵`, with crossover `g_c = 1.00`. Direct LU inverse iteration on the ordered `L₅ = 6` Shamir slab (`M₅ = 0.75, g_mirror = 2`) resolves the true nonzero finite-`L₅` see-saw residual `σ_min(K) = 1.7462 × 10⁻⁹` matching the closed-form formula to `9.31 × 10⁻¹⁰` (vs `5.7220 × 10⁻⁵` at `g_mirror = 0`). Unreduced `S³ × S³` MC matches exact `256`-state quadrature across all five regimes (`Z_χ ≤ 1.51`). At `g_4f ≥ 1.0`, `dE_FM` drops `22×` to `487×` (`3.3137 → 0.1476 → 0.0068`), driving both 2-site clusters and the `1 / 6`-normalized 8-site `D₄` torus out of Smit-Swift FM (`χ_ϕ = 1.3871` on 2 sites, `1.7382 ± 0.0243` on `D₄`) into `PARAMAGNETIC_SMG` even at `β_rotor = 0.0` (`χ_ϕ = 1.0017` on 2 sites, `0.9966 ± 0.0114` on `D₄` at `g_4f = 3.0`), while frustrated `β_rotor < 0` suppresses `χ_ϕ` further (`0.5908 ± 0.0112` at `β_rotor = −0.5, g_4f = 1.0` on `D₄`) with bounded `χ_stag` and large 2-site gap proxies (`m_mir(proxy) = 11.8627`, `Δ_SMG(proxy) = 15.9977`) | **ZERO-GOLDSTONE PARAMAGNETIC SMG WINDOW MAPPED ON ISOLATED 2-SITE `Spin(7)` CLUSTERS AND `1 / 6`-NORMALIZED FRUSTRATED `D₄` TORUS.** Direct `Spin(7)` 4-fermion pairing (`g_4f ≥ g_c = 1.00`) alone kills Smit-Swift FM alignment down to free-rotor `χ_ϕ ≈ 1`, and negative `β_rotor < 0` on non-bipartite `D₄` suppresses `χ_ϕ` further without Neel divergence. Finite-`L₅` physical-wall coupling leaves a tiny nonzero see-saw residual (`1.75 × 10⁻⁹` at `L₅ = 6`), and full `2³²`-state 8-site and thermodynamic-limit (`V₄ → ∞`) many-body confirmation remain open |
| **3. General `2n × 2n` Quaternionic / Kramers Pfaffian Positivity** | Across every `2n ∈ {2, 4, 6, 8, 12, 16, 24}`, exact Parlett-Reid `P A P^T = L T L^T` reconstruction holds to `≤ 1.15 × 10⁻¹⁵`, and `Pf(J M)² = det(M) ≥ 0` matches independent complex LU and Householder QR determinants to **`≤ 5.68 × 10⁻¹⁴`** (real quaternionic skew, complex Kramers-paired `\|sin arg Pf\| ≤ 1.9 × 10⁻¹⁵`, arbitrary real quaternionic `det(M) = \|det(A + i B)\|²`, and arbitrary complex skew stress matrices). Paired negative controls break Kramers symmetry and produce strictly negative real determinants (`arg det = ±π`, `2n ∈ {4, 8, 16}`) and genuine complex phases (`arg det ∈ {2.79461, 1.85191, −2.36849}` while preserving `Pf² = det` to `≤ 2.04 × 10⁻¹⁵`). Singular `6 × 6` skew matrices fail closed cleanly (`isSingular = true, logMag = −Infinity`) | **EXACT ALGEBRAIC `2n × 2n` KRAMERS PFAFFIAN POSITIVITY VERIFIED TO `5.68 × 10⁻¹⁴` WITH SHARP SIGN-PROBLEM CONTROLS.** Exact `O(n³)` Parlett-Reid, LU, and QR factorizations verify `det(M) = Pf(J M)² ≥ 0` whenever Kramers symmetry holds and isolate exact real-negative and complex-phase sign problems whenever Kramers symmetry is broken (mirroring the `U(1)` hypercharge phase) |

---

## Parameter and Regulator Disclosure

Printed verbatim from live verification stdout:

- **Fitted empirical parameters:** `k_continuous = 0`, `k_discrete = 0` (zero empirical curve fitting, all parameters are explicit model and scan controls)
- **Deterministic PRNG specification:** 64-bit SplitMix64 with pinned hexadecimal seeds (`0x5011a001`, `0x13a10001..4`, `0x22c0a001`, `0x22b00001..5`, `0x22d40001..a`, `0x33f00001`), zero ambient random generator calls, zero wall-clock seeds
- **Continuous model controls:**
  - `β_UV = 8.88` (Shallow Funnel anchor), `β_UV_hol = 8.88`, `β_IR_hol = 2`
  - `M₅ = 0.75`, `g_mirror = 2`
  - `t_hop = 1`, `β_T = 2`
  - Experiment 2 scan grid: `y_Yukawa ∈ {0.5, 1.0, 1.5}`, `β_rotor ∈ {−2.0, −1.0, −0.5, −0.25, 0.0, +0.5}`, `g_4f ∈ {0.0, 0.1, 0.25, 0.5, 1.0, 2.0, 3.0}`
  - Experiment 3 Kramers-breaking complex chemical potential `μ = 0.65`
- **Discrete model controls:**
  - Experiment 1 radial depth `L₅ = 6`, lateral cycle `L_x = 2`, branching `b ∈ {1, 2, 3, 4}`
  - Experiment 2 2-site 16-Majorana `Spin(7)` cluster (`256` states = `128` even + `128` odd) and 8-site `[2, 2, 2, 2]` `D₄` torus (`24` edges, `32` triangles, `z = 6`, pair-factorized `1 / 6` per-bond fermion free-energy weight)
  - Experiment 3 matrix dimensions `2n ∈ {2, 4, 6, 8, 12, 16, 24}`
- **Regulators and tolerances:**
  - Experiment 1 `SU(2)` character truncation `2j ≤ 36` (`N_q = 96`) versus `2j ≤ 48` (`N_q = 144`) Gauss-Legendre convergence check
  - Experiment 1 MC: `4` independent hot/cold deterministic seed blocks per `b`, sweep convergence short versus long
  - Experiment 2 `S³` `θ`-quadrature `N_q = 24` versus `N_q = 36` Gauss-Legendre convergence check, and `D₄` MC: `4` independent hot/cold seed blocks (`160` thermalization plus `640` measurement sweeps per block)
  - Experiment 3 singularity cutoff `10⁻¹⁴ × ‖A‖_∞` (fail-closed `isSingular` flag, zero silent clamping)

---

## 1. Branching `{3, 3, 3, 4, 3}` Hyperbolic Radial Complex Versus Flat Cylindrical Slab

### 1A. Model Definition, Tree Orientation, and Exact Calibration

We work on the finite rooted `b`-ary radial tree 2-complex `T_b(L₅) × S¹₂` of depth `L₅ = 6`: a single UV root node at `y = 0` branches outward by factor `b` at each radial step `y = 0..5`, producing `b^y` nodes at shell `y`, `b^{L₅}` IR leaf nodes at `y = L₅`, `∑_{y=0}^{L₅} b^y` total nodes (`7` to `5,461`), and `∑_{y=1}^{L₅} b^y` radial tree edges (`6` to `5,460`). Each node carries a 2-link lateral cycle `S¹₂` with closed holonomy `W_v = V_{v,0} V_{v,1} ∈ SU(2)`, and each tree edge carries `2` radial links forming two radial plaquettes `P_{e,0}, P_{e,1}` with bare golden-ratio warp factor `w_y = φ⁻⁽²ʸ⁺¹⁾` (`φ = 1.618033988750`).

To test when cumulative exponential branching overcomes bare golden-ratio warping, we evaluate the input effective-coupling scaling ansatz:

$$\beta_{\mathrm{eff}}(y, b) = \beta_{\mathrm{UV}} \, \varphi^{-(2y + 1)} \, b^y = \frac{\beta_{\mathrm{UV}}}{\varphi} \left(\frac{b}{\varphi^2}\right)^y$$

This input law has an exact geometric critical threshold at `b_c = φ² = (3 + √5) / 2 = 2.618033988750`. Importantly, `β_eff(y, b)` is tested here as an explicit input effective-coupling scaling ansatz rather than derived from an isometric `{3, 3, 3, 4, 3}` lattice gauge action (where local per-cell plaquette couplings remain `O(β_UV)` rather than growing exponentially with depth `y`). Integrating the `L_x = 2` radial links along each tree edge projects onto exact `SU(2)` class-function transfer kernels `T_y(W_v, W_c) = ∑_j c_j(β_eff(y))² χ_j(W_v) χ_j(W_c)`, giving the exact non-linear tree recursion `Z_y(θ) = [(T_y Z_{y+1})(θ)]^b` with UV root coupling `β_UV_hol = 8.88` and IR leaf coupling `β_IR_hol = 2.0`.

Two chiral overlap diagnostics are reported and explicitly distinguished:
- **`chirV_MC`:** Evaluated by extracting 1D root-to-leaf chains `S¹₂ × [0, L₅]` from the sampled tree link configurations and solving the exact `112 × 112` locally `SU(2)_L` gauge-invariant Shamir domain-wall operator on those fluctuating chains.
- **`chirV_TM` (mean-angle proxy):** Evaluated on a single deterministic coherent-flux chain constructed from the exact transfer-matrix shell averages `(u_y, w_y)`. It is a qualitative mean-angle proxy, NOT an independent dual-method estimator of the fluctuating ensemble average `chirV_MC`, which explains why `chirV_MC` exceeds `chirV_TM` by `1.7×` to `3.2×` as non-Abelian link fluctuations around the mean angle add extra chiral mixing. The true dual-method cross-check in Experiment 1 is the exact Peter-Weyl tree transfer matrix versus independent finite-tree heat-bath MC for `u_y`, which agrees to `≤ 0.01224` across all shells and all `b`.

Calibration gates pass to machine precision:
- `SU(2)` Peter-Weyl orthogonality error: `3.50 × 10⁻¹⁵` (`N_q = 96`, `2j ≤ 36`) and `3.87 × 10⁻¹⁵` (`N_q = 144`, `2j ≤ 48`)
- Miller modified Bessel analytic cross-check `2 I_{2j+1}(8.88) / 8.88`: `6.02 × 10⁻¹⁶`
- Single-plaquette Creutz-Kennedy-Pendleton heat-bath check (`β = 2.4`, `12,000` draws): exact `I₂ / I₁ = 0.49351` versus sampled `0.48539` (`Z = 2.35`)

### 1B. Branching Factor Summary (`b ∈ {1, 2, 3, 4}`, `β_UV = 8.88`, `L₅ = 6`)

| `b` | `b / φ²` | Nodes | Edges | Gauge Inv. | Adj. Norm | Quad `96` v `144` | `max \|Ex − MC\|` | `max Z` | `(1 − u₅)_Bess` | `(1 − u₅)_Ex` | `(1 − u₅)_MC` | `chirV_TM` (proxy) | `chirV_MC ± SE` | `y₀_MC` | `leak_MC` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`1`** | `0.3820` | `7` | `6` | `4.80 × 10⁻¹⁶` | `7.77 × 10⁻¹⁶` | `1.05 × 10⁻¹⁵` | `0.01224` | `2.31` | `0.988845` | **`0.988845`** | **`0.976604`** | `0.3731` | **`1.1810 ± 0.0400`** | `0.2682` | `1.68 × 10⁻¹` |
| **`2`** | `0.7639` | `127` | `126` | `3.05 × 10⁻¹⁵` | `1.33 × 10⁻¹⁵` | `9.99 × 10⁻¹⁶` | `0.00678` | `1.76` | `0.669948` | **`0.663977`** | **`0.667661`** | `0.2873` | **`0.7302 ± 0.0746`** | `0.5892` | `1.13 × 10⁻¹` |
| **`3`** | `1.1459` | `1,093` | `1,092` | `6.28 × 10⁻¹⁶` | `1.93 × 10⁻¹⁵` | `2.33 × 10⁻¹⁵` | `0.01030` | `1.85` | `0.134810` | **`0.124045`** | **`0.123885`** | `0.1201` | **`0.2018 ± 0.0280`** | `0.8994` | `1.51 × 10⁻⁶` |
| **`4`** | `1.5279` | `5,461` | `5,460` | `4.00 × 10⁻¹⁵` | `7.77 × 10⁻¹⁶` | `9.99 × 10⁻¹⁶` | `0.00333` | `3.02` | `0.032644` | **`0.031612`** | **`0.031737`** | `0.0797` | **`0.1599 ± 0.0154`** | `0.9036` | `7.69 × 10⁻⁷` |

Comparing `(1 − u₅)_Bess = 1 − I₂(β_eff(5)) / I₁(β_eff(5))` directly against `(1 − u₅)_Ex` and `(1 − u₅)_MC` makes the driving mechanism transparent: the exponential growth of the input scaling law `β_eff(y, b)` when `b > φ²` carries `1 − I₂ / I₁` from `0.988845` down to `0.134810` (`b = 3`) and `0.032644` (`b = 4`), while tree holonomy correlations tighten exact `1 − u₅` modestly further (`0.124045` and `0.031612`).

### 1C. Shell-by-Shell Dual-Method Table (`y = 0..5`)

#### `b = 1` Flat Cylinder Negative Control (`short = 0.96799`, `long = 0.97660`)

| `y` | `w_y` | `β_eff(y)` | `1 − I₂ / I₁` | `u_y` (Exact) | `1 − u_y` (Ex) | `u_y` (MC `± SE`) | `\|Ex − MC\|` | `Z` | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `6.18 × 10⁻¹` | `5.4881` | `0.257731` | `0.742269` | `0.257731` | `0.742900 ± 0.00411` | `0.00063` | `0.15` | `6.7 × 10⁻¹⁶` |
| `1` | `2.36 × 10⁻¹` | `2.0963` | `0.551484` | `0.448516` | `0.551484` | `0.440806 ± 0.00652` | `0.00771` | `1.18` | `1.1 × 10⁻¹⁵` |
| `2` | `9.02 × 10⁻²` | `0.8007` | `0.804965` | `0.195035` | `0.804965` | `0.199282 ± 0.00825` | `0.00425` | `0.51` | `4.7 × 10⁻¹⁶` |
| `3` | `3.44 × 10⁻²` | `0.3058` | `0.923835` | `0.076165` | `0.923835` | `0.072975 ± 0.00722` | `0.00319` | `0.44` | `2.1 × 10⁻¹⁶` |
| `4` | `1.32 × 10⁻²` | `0.1168` | `0.970811` | `0.029189` | `0.970811` | `0.041291 ± 0.01294` | `0.01210` | `0.94` | `3.1 × 10⁻¹⁷` |
| `5` | `5.02 × 10⁻³` | `0.0446` | `0.988845` | `0.011155` | `0.988845` | `0.023396 ± 0.00531` | `0.01224` | `2.31` | `1.2 × 10⁻¹⁷` |

#### `b = 2` Sub-Critical Branching (`short = 0.66914`, `long = 0.66766`)

| `y` | `w_y` | `β_eff(y)` | `1 − I₂ / I₁` | `u_y` (Exact) | `1 − u_y` (Ex) | `u_y` (MC `± SE`) | `\|Ex − MC\|` | `Z` | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `6.18 × 10⁻¹` | `5.4881` | `0.257731` | `0.743326` | `0.256674` | `0.744600 ± 0.00379` | `0.00127` | `0.34` | `1.0 × 10⁻¹⁵` |
| `1` | `2.36 × 10⁻¹` | `4.1926` | `0.328321` | `0.672608` | `0.327392` | `0.665832 ± 0.00385` | `0.00678` | `1.76` | `2.2 × 10⁻¹⁶` |
| `2` | `9.02 × 10⁻²` | `3.2028` | `0.410751` | `0.590052` | `0.409948` | `0.589193 ± 0.00292` | `0.00086` | `0.29` | `6.7 × 10⁻¹⁶` |
| `3` | `3.44 × 10⁻²` | `2.4467` | `0.500023` | `0.500688` | `0.499312` | `0.500485 ± 0.00377` | `0.00020` | `0.05` | `4.4 × 10⁻¹⁶` |
| `4` | `1.32 × 10⁻²` | `1.8692` | `0.588681` | `0.412273` | `0.587727` | `0.412903 ± 0.00150` | `0.00063` | `0.42` | `1.1 × 10⁻¹⁶` |
| `5` | `5.02 × 10⁻³` | `1.4279` | `0.669948` | `0.336023` | `0.663977` | `0.332339 ± 0.00258` | `0.00368` | `1.43` | `1.1 × 10⁻¹⁶` |

#### `b = 3` Super-Critical Coxeter Branching (`short = 0.12416`, `long = 0.12389`)

| `y` | `w_y` | `β_eff(y)` | `1 − I₂ / I₁` | `u_y` (Exact) | `1 − u_y` (Ex) | `u_y` (MC `± SE`) | `\|Ex − MC\|` | `Z` | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `6.18 × 10⁻¹` | `5.4881` | `0.257731` | `0.807775` | `0.192225` | `0.818079 ± 0.00757` | `0.01030` | `1.36` | `1.2 × 10⁻¹⁵` |
| `1` | `2.36 × 10⁻¹` | `6.2889` | `0.227066` | `0.820220` | `0.179780` | `0.820843 ± 0.00257` | `0.00062` | `0.24` | `1.3 × 10⁻¹⁵` |
| `2` | `9.02 × 10⁻²` | `7.2064` | `0.199676` | `0.840235` | `0.159765` | `0.838758 ± 0.00080` | `0.00148` | `1.85` | `1.7 × 10⁻¹⁵` |
| `3` | `3.44 × 10⁻²` | `8.2578` | `0.175344` | `0.856390` | `0.143610` | `0.856376 ± 0.00060` | `0.00001` | `0.02` | `2.1 × 10⁻¹⁵` |
| `4` | `1.32 × 10⁻²` | `9.4626` | `0.153812` | `0.867385` | `0.132615` | `0.867092 ± 0.00053` | `0.00029` | `0.56` | `1.7 × 10⁻¹⁵` |
| `5` | `5.02 × 10⁻³` | `10.8431` | `0.134810` | `0.875955` | `0.124045` | `0.876115 ± 0.00020` | `0.00016` | `0.80` | `2.3 × 10⁻¹⁵` |

#### `b = 4` Strong Hyperbolic Branching (`short = 0.03179`, `long = 0.03174`)

| `y` | `w_y` | `β_eff(y)` | `1 − I₂ / I₁` | `u_y` (Exact) | `1 − u_y` (Ex) | `u_y` (MC `± SE`) | `\|Ex − MC\|` | `Z` | Quad Err |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `6.18 × 10⁻¹` | `5.4881` | `0.257731` | `0.826998` | `0.173002` | `0.826248 ± 0.00290` | `0.00075` | `0.26` | `6.7 × 10⁻¹⁶` |
| `1` | `2.36 × 10⁻¹` | `8.3851` | `0.172790` | `0.878669` | `0.121331` | `0.875913 ± 0.00204` | `0.00276` | `1.35` | `2.2 × 10⁻¹⁶` |
| `2` | `9.02 × 10⁻²` | `12.8113` | `0.114599` | `0.919095` | `0.080905` | `0.915765 ± 0.00269` | `0.00333` | `1.24` | `1.1 × 10⁻¹⁶` |
| `3` | `3.44 × 10⁻²` | `19.5740` | `0.075600` | `0.942902` | `0.057098` | `0.940066 ± 0.00173` | `0.00284` | `1.64` | `3.3 × 10⁻¹⁶` |
| `4` | `1.32 × 10⁻²` | `29.9064` | `0.049723` | `0.956301` | `0.043699` | `0.955718 ± 0.00035` | `0.00058` | `1.68` | `1.1 × 10⁻¹⁶` |
| `5` | `5.02 × 10⁻³` | `45.6929` | `0.032644` | `0.968388` | `0.031612` | `0.968263 ± 0.00004` | `0.00012` | `3.02` | `1.0 × 10⁻¹⁵` |

### 1D. Paired Negative Control: Non-Cumulative Constant Multiplicity (`M_const(y) = b`)

Keeping the exact same `b`-ary branching tree topology while replacing cumulative `b^y` coupling growth with a fixed constant factor `M_const(y) = b` fails to counter `φ⁻⁽²ʸ⁺¹⁾` warping at `y = 5`:

| `b` | `β_eff(y = 5)` | `1 − I₂ / I₁ (y = 5)` | `1 − u₅` (Exact) | `chirV_TM` (proxy) |
| :---: | :---: | :---: | :---: | :---: |
| `1` | `0.04462` | `0.988845` | `0.988845` | `0.3731` |
| `2` | `0.08924` | `0.977696` | `0.977694` | `0.2389` |
| `3` | `0.13387` | `0.966558` | `0.966544` | `0.1805` |
| `4` | `0.17849` | `0.955437` | `0.955384` | `0.1466` |

Even on the `5,461`-node `b = 4` tree, fixed non-cumulative coupling leaves `1 − u₅ = 0.955384` (nearly full Haar disorder).

---

## 2. Frustrated `β_rotor < 0` Plus Direct `Spin(7)` Four-Fermion Mirror-Wall SMG Phase Map

### 2A. Exact `Spin(7)` Cayley 4-Form Algebra, Finite-`L₅` Shamir See-Saw Residual, and Calibration

On the isolated mirror boundary wall, we construct the `14`-quartet self-dual `Spin(7)` Cayley 4-form `Ω_{abcd}` directly from the `Cl(0, 7)` octonionic matrices `Γ₁..Γ₇` and assemble the exact `256`-state (`128` even plus `128` odd parity) 2-site `16`-Majorana cluster Hamiltonian:

$$H_{\mathrm{cluster}}(\phi_0, \phi_1) = t_{\mathrm{hop}} \sum_{a=1}^{8} i \gamma_{0, a} \gamma_{1, a} + y_{\mathrm{Yuk}} \left[ \frac{i}{2} \gamma_0^T \Gamma(\phi_0) \gamma_0 - \frac{i}{2} \gamma_1^T \Gamma(\phi_1) \gamma_1 \right] - g_{4f} \left[ W_{\mathrm{Spin}(7)}(0) + W_{\mathrm{Spin}(7)}(1) \right]$$

Every algebraic and numerical calibration gate passes to machine precision:
- Exact Cayley 4-form quartet count: `14`
- Exact single-site `W_Spin(7)` spectrum on `16` Fock states: `{−2.00 (7×), 0.00 (8×), +14.00 (1×)}` (with unique singlet `|0111⟩ − |1000⟩` and `7_v` both in the odd-popcount sector `popcount4 i % 2 = 1`, and `8_s` in the even-popcount sector), maximum error `1.78 × 10⁻¹⁵`
- Exact free BdG analytical cross-check at `g_4f = 0`: `2.80 × 10⁻¹⁴`
- Exact `Spin(7)` / `SO(4)` `S³ × S³` spectral covariance across arbitrary pairs with identical `ϕ₀ · ϕ₁`: `6.75 × 10⁻¹⁴`
- Maximum Hermiticity error: `0.00 × 10⁰`
- `S³` `θ`-quadrature convergence (`N_q = 24` versus `N_q = 36`): `5.33 × 10⁻¹⁵`
- Four-fermion crossover at `y_Yukawa = 1.0, β_rotor = 0.0`: `crossover g_c = 1.00`
- Ordered `L₅ = 6` Shamir domain-wall physical-wall residual (`M₅ = 0.75`, `q = 1 − M₅ = 0.25`): direct partial-pivoting LU inverse singular-value iteration on the `112 × 112` paired matrix `K` (without squaring `K† K`) resolves the true strictly positive finite-`L₅` residual `σ_min(K) = 1.7462 × 10⁻⁹` at `g_mirror = 2.0`, matching the closed-form see-saw formula `(1 − q²) q^(2 L₅ + 2) / (g_mirror (1 − q^(2 L₅ + 2))) = 1.7462 × 10⁻⁹` to relative difference `9.31 × 10⁻¹⁰` (compared to uncoupled `g_mirror = 0`, where `σ_min(D₅) = 5.7220 × 10⁻⁵`). Experiments 2B and 2D below simulate the isolated mirror boundary wall only and therefore omit any artificial `m_phys = 0` column.

### 2B. Exact 2-Site `Spin(7)` Isolated Mirror Cluster Phase Map (`y_Yukawa = 1.0`)

`PARAMAGNETIC_SMG` requires genuine four-fermion interaction dominance (`g_4f ≥ 0.5`, suppressed FM splitting `dE_FM < 0.5` or `< 20%` of free `dE_FM(0) = 3.3137`, `Δ_SMG` exceeding the free Yukawa gap at the same `β_rotor`, and bounded `χ_ϕ < 1.15`, `χ_stag ≤ 1.45`), eliminating both weak-`g_4f` false positives (`g_4f = 0.10`) and unfrustrated strong-`g_4f` false negatives (`β_rotor = 0.0, g_4f ∈ {1.0, 2.0, 3.0}`).

| `y_Yuk` | `β_rotor` | `g_4f` | `⟨\|ϕ\|⟩` | `χ_ϕ` | `χ_stag` | `⟨ϕ₀ · ϕ₁⟩` | `m_mirror` | `Δ_SMG` | `dE_FM` | Phase |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `1.00` | `+0.50` | `0.00` | `0.8466` | `1.4637` | `0.5363` | `+0.4637` | `1.9935` | `3.9870` | `3.3137` | `ORDERED_HIGGS` |
| **`1.00`** | **`0.00`** | **`0.00`** | **`0.8213`** | **`1.3871`** | `0.6129` | **`+0.3871`** | `1.9142` | `3.8283` | **`3.3137`** | **`SMIT_SWIFT_FM` (Neg. Control)** |
| `1.00` | `−0.50` | `0.00` | `0.7909` | `1.2979` | `0.7021` | `+0.2979` | `1.8225` | `3.6450` | `3.3137` | `SMIT_SWIFT_FM` |
| `1.00` | `−2.00` | `0.00` | `0.6718` | `0.9735` | `1.0265` | `−0.0265` | `1.4901` | `2.9801` | `3.3137` | `CROSSOVER_WEAK_GAP` |
| `1.00` | `−2.00` | `0.10` | `0.6821` | `0.9974` | `1.0026` | `−0.0026` | `1.9276` | `3.5758` | `2.5867` | `CROSSOVER_WEAK_GAP` |
| `1.00` | `0.00` | `0.10` | `0.8245` | `1.3957` | `0.6043` | `+0.3957` | `2.3163` | `4.3494` | `2.5867` | `SMIT_SWIFT_FM` |
| `1.00` | `−2.00` | `0.25` | `0.6400` | `0.8943` | `1.1057` | `−0.1057` | `2.9023` | `4.7957` | `1.6203` | `CROSSOVER_WEAK_GAP` |
| `1.00` | `0.00` | `0.25` | `0.8024` | `1.3321` | `0.6679` | `+0.3321` | `3.2452` | `5.4544` | `1.6203` | `CROSSOVER_WEAK_GAP` |
| `1.00` | `−1.00` | `0.50` | `0.6472` | `0.9181` | `1.0819` | `−0.0819` | `5.5215` | `8.1974` | `0.6698` | `CROSSOVER_WEAK_GAP` |
| `1.00` | `0.00` | `0.50` | `0.7407` | `1.1623` | `0.8377` | `+0.1623` | `5.6516` | `8.3888` | `0.6698` | `CROSSOVER_WEAK_GAP` |
| **`1.00`** | **`0.00`** | **`1.00`** | **`0.6933`** | **`1.0368`** | `0.9632` | `+0.0368` | **`11.9084`** | **`16.0226`** | **`0.1476`** | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−0.25` | `1.00` | `0.6691` | `0.9744` | `1.0256` | `−0.0256` | `11.8835` | `16.0090` | `0.1476` | **`PARAMAGNETIC_SMG`** |
| **`1.00`** | **`−0.50`** | **`1.00`** | **`0.6446`** | **`0.9124`** | `1.0876` | `−0.0876` | **`11.8593`** | **`15.9956`** | **`0.1476`** | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−1.00` | `1.00` | `0.5958` | `0.7931` | `1.2069` | `−0.2069` | `11.8144` | `15.9699` | `0.1476` | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−2.00` | `1.00` | `0.5078` | `0.5916` | `1.4084` | `−0.4084` | `11.7430` | `15.9266` | `0.1476` | **`PARAMAGNETIC_SMG`** |
| **`1.00`** | **`0.00`** | **`2.00`** | `0.6812` | **`1.0055`** | `0.9945` | `+0.0055` | `25.5368` | `31.9849` | `0.0222` | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−0.50` | `2.00` | `0.6322` | `0.8817` | `1.1183` | `−0.1183` | `25.4944` | `31.9805` | `0.0222` | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−1.00` | `2.00` | `0.5839` | `0.7647` | `1.2353` | `−0.2353` | `25.4562` | `31.9763` | `0.0222` | **`PARAMAGNETIC_SMG`** |
| **`1.00`** | **`0.00`** | **`3.00`** | `0.6797` | **`1.0017`** | `0.9983` | `+0.0017` | `39.4228` | `47.9867` | **`0.0068`** | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−0.50` | `3.00` | `0.6307` | `0.8779` | `1.1221` | `−0.1221` | `39.3827` | `47.9853` | `0.0068` | **`PARAMAGNETIC_SMG`** |
| `1.00` | `−2.00` | `3.00` | `0.4968` | `0.5680` | `1.4320` | `−0.4320` | `39.2902` | `47.9818` | `0.0068` | **`PARAMAGNETIC_SMG`** |

Secondary Yukawa slices confirm the same scaling across `y_Yukawa ∈ {0.5, 1.5}`: at `y_Yukawa = 0.5, β_rotor = −0.5, g_4f = 0.5` (`χ_ϕ = 0.9498`, `m_mirror = 5.5178`, `Δ_SMG = 7.1256`, `dE_FM = 0.2986`, `PARAMAGNETIC_SMG`) and at `y_Yukawa = 1.5, β_rotor = −0.5, g_4f = 1.5` (`χ_ϕ = 0.9001`, `m_mirror = 18.3220`, `Δ_SMG = 24.7309`, `dE_FM = 0.0977`, `PARAMAGNETIC_SMG`), whereas `y_Yukawa = 1.5, β_rotor = 0.0, g_4f = 0.0` sits deeper in `SMIT_SWIFT_FM` (`χ_ϕ = 1.4197`, `dE_FM = 2.4222`).

### 2C. Dual-Method Cross-Check: Exact `256`-State Quadrature Versus Unreduced `S³ × S³` Metropolis MC

| Regime (`y_Yukawa = 1.0`) | `⟨\|ϕ\|⟩` (Ex / MC) | `χ_ϕ` (Exact) | `χ_ϕ` (MC `± SE`) | `Z_χ` | `m_mirror` (Ex / MC) | `Δ_SMG` (Ex / MC) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Negative control: Smit-Swift FM (`β_rotor = 0.0, g_4f = 0.0`) | `0.8213` / `0.8221` | `1.3871` | `1.3891 ± 0.0068` | `0.29` | `1.914` / `1.916` | `3.828` / `3.832` |
| Ordered Higgs control (`β_rotor = +0.5, g_4f = 0.0`) | `0.8466` / `0.8465` | `1.4637` | `1.4633 ± 0.0022` | `0.18` | `1.994` / `1.993` | `3.987` / `3.986` |
| Frustrated Yukawa crossover (`β_rotor = −0.5, g_4f = 0.25`) | `0.7679` / `0.7689` | `1.2335` | `1.2369 ± 0.0023` | `1.51` | `3.165` / `3.168` | `5.304` / `5.309` |
| Zero-Goldstone Paramagnetic SMG (`β_rotor = −0.5, g_4f = 1.0`) | `0.6446` / `0.6470` | `0.9124` | `0.9183 ± 0.0043` | `1.39` | `11.859` / `11.861` | `15.996` / `15.997` |
| Deep Frustrated SMG (`β_rotor = −1.0, g_4f = 2.0`) | `0.5839` / `0.5845` | `0.7647` | `0.7658 ± 0.0042` | `0.25` | `25.456` / `25.457` | `31.976` / `31.976` |

### 2D. Non-Bipartite Geometrically Frustrated 8-Site `[2, 2, 2, 2]` `D₄` Mirror Rotor Lattice (`1 / 6` Per-Bond Weight, 4-Block SE)

On the 8-site `[2, 2, 2, 2]` `D₄` torus (`24` undirected edges, `32` equilateral triangles, coordination `z = 6`), each site belongs to `6` bonds. Weighting each bond's exact 2-site cluster log-trace by `1 / 6` sums across all `24` edges to `24 / 6 = 4` full 2-site clusters (`8` sites of fermion free energy), matching the per-site scale 1:1 with Experiment 2B. Every entry below averages `4` independent hot/cold deterministic seed blocks (`160` thermalization plus `640` measurement sweeps per block). The gap columns `m_mir(2-site proxy)` and `Δ_SMG(2-site proxy)` report **bond-averaged 2-site cluster gap proxies** under this pair-factorized effective action, NOT full `2³²`-state 8-site spectral gaps.

| `D₄` Mirror Lattice Regime (`y_Yukawa = 1.0`) | `⟨\|ϕ\|⟩ ± SE` | `χ_ϕ ± SE` | `χ_stag ± SE` | `⟨ϕ_x · ϕ_y⟩ ± SE` | `m_mir(2-site proxy)` | `Δ_SMG(2-site proxy)` | Acc | Phase |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `D₄` Ordered Higgs control (`β = +0.50, g_4f = 0.0`) | `0.6906 ± 0.0061` | `3.9233 ± 0.0598` | `0.4990 ± 0.0094` | `+0.4280 ± 0.0091` | `1.9567 ± 0.0095` | `3.9134 ± 0.0190` | `0.53` | `ORDERED_HIGGS` |
| `D₄` Smit-Swift FM control (`β = 0.00, g_4f = 0.0`) | `0.4454 ± 0.0034` | **`1.7382 ± 0.0243`** | `0.8331 ± 0.0152` | `+0.1132 ± 0.0034` | `1.6329 ± 0.0035` | `3.2658 ± 0.0070` | `0.80` | **`SMIT_SWIFT_FM`** |
| `D₄` Bare frustrated Yukawa (`β = −0.50, g_4f = 0.0`) | `0.2961 ± 0.0014` | `0.7860 ± 0.0065` | `1.1029 ± 0.0149` | `−0.0363 ± 0.0011` | `1.4777 ± 0.0012` | `2.9555 ± 0.0023` | `0.91` | `CROSSOVER` |
| `D₄` Unfrustrated 4-fermion control (`β = 0.00, g_4f = 1.0`) | `0.3394 ± 0.0027` | **`1.0351 ± 0.0158`** | `0.9780 ± 0.0146` | `+0.0072 ± 0.0019` | `11.8965 ± 0.0007` | `16.0161 ± 0.0004` | `0.99` | **`PARAMAGNETIC_SMG`** |
| `D₄` Unfrustrated 4-fermion control (`β = 0.00, g_4f = 2.0`) | `0.3397 ± 0.0024` | **`1.0346 ± 0.0147`** | `0.9910 ± 0.0024` | `+0.0060 ± 0.0019` | `25.5371 ± 0.0007` | `31.9850 ± 0.0001` | `1.00` | **`PARAMAGNETIC_SMG`** |
| `D₄` Unfrustrated 4-fermion control (`β = 0.00, g_4f = 3.0`) | `0.3330 ± 0.0020` | **`0.9966 ± 0.0114`** | `0.9968 ± 0.0138` | `−0.0005 ± 0.0017` | `39.4221 ± 0.0007` | `47.9867 ± 0.0000` | `1.00` | **`PARAMAGNETIC_SMG`** |
| `D₄` Frustrated crossover (`β = −0.25, g_4f = 0.5`) | `0.3053 ± 0.0027` | `0.8348 ± 0.0138` | `1.0591 ± 0.0170` | `−0.0294 ± 0.0022` | `5.5492 ± 0.0013` | `8.2385 ± 0.0018` | `0.93` | `CROSSOVER` |
| `D₄` Zero-Goldstone SMG (`β = −0.50, g_4f = 1.0`) | `0.2558 ± 0.0023` | **`0.5908 ± 0.0112`** | `1.2107 ± 0.0169` | `−0.0782 ± 0.0012` | **`11.8627 ± 0.0005`** | **`15.9977 ± 0.0003`** | `0.80` | **`PARAMAGNETIC_SMG`** |
| `D₄` Strong frustrated SMG (`β = −1.00, g_4f = 2.0`) | `0.2013 ± 0.0020` | **`0.3663 ± 0.0070`** | `1.4740 ± 0.0321` | `−0.1352 ± 0.0022` | **`25.4887 ± 0.0008`** | **`31.9799 ± 0.0001`** | `0.62` | **`PARAMAGNETIC_SMG`** |
| `D₄` Deep frustrated SMG (`β = −2.00, g_4f = 3.0`) | `0.1541 ± 0.0005` | **`0.2141 ± 0.0011`** | `1.6746 ± 0.0581` | `−0.1956 ± 0.0016` | **`39.3597 ± 0.0006`** | **`47.9845 ± 0.0000`** | `0.41` | **`PARAMAGNETIC_SMG`** |

The three unfrustrated `β_rotor = 0.0` controls cleanly separate the two physical effects: turning on `g_4f = 1.0 → 3.0` alone drives `χ_ϕ` from the Smit-Swift FM value `1.7382 ± 0.0243` straight down to the free-rotor paramagnetic baseline `0.9966 ± 0.0114`, and adding frustrated `β_rotor < 0` on the `32`-triangle `D₄` torus suppresses `χ_ϕ` further (`0.5908 → 0.3663 → 0.2141`) while keeping `χ_stag` bounded (`1.21 → 1.47 → 1.67`).

---

## 3. General `2n × 2n` Quaternionic and Kramers-Paired Skew-Symmetric Pfaffian Positivity

### 3A. Positive Dual-Method Verification Across `2n ∈ {2, 4, 6, 8, 12, 16, 24}`

For any complex `2n × 2n` Kramers-paired Dirac operator `M = [[A, −B*], [B, A*]]` with `A = A†` and `B = −B^T` (including real quaternionic skew `M = [[A, −B], [B, A]]` with `A = A^T, B = −B^T`), the product `J M` (`J = [[0, −I_n], [I_n, 0]]`) is skew-symmetric and obeys `J (J M) J^T = (J M)*`. Because `det(J) = +1`, this forces `Pf(J M)* = Pf(J (J M) J^T) = Pf(J M) ∈ ℝ`, yielding the exact identity `det(M) = det(J M) = Pf(J M)² ≥ 0`.

Across all `28` positive test matrices (`7` dimensions × `4` families), the maximum relative error across Parlett-Reid `Pf²`, complex partial-pivoting LU `det`, and complex Householder QR `det` is **`5.68 × 10⁻¹⁴`** (strictly below `10⁻¹¹`):

#### Real Quaternionic Skew-Paired `M = [[A, −B], [B, A]]` (`A = A^T`, `B = −B^T`)

| `2n` | `log \|Pf(J M)\|` | `log \|det_LU\|` | `\|2 ln Pf − ln LU\|` | `phErr(Pf², LU)` | `\|ln LU − ln QR\|` | `‖P A P^T − L T L^T‖` | `det ≥ 0` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `2` | `0.88070` | `1.76140` | `0.00 × 10⁰` | `2.45 × 10⁻¹⁶` | `0.00 × 10⁰` | `0.00 × 10⁰` | YES |
| `4` | `−0.42383` | `−0.84767` | `2.22 × 10⁻¹⁶` | `2.45 × 10⁻¹⁶` | `4.44 × 10⁻¹⁶` | `9.74 × 10⁻¹⁷` | YES |
| `6` | `0.14750` | `0.29499` | `2.22 × 10⁻¹⁶` | `2.45 × 10⁻¹⁶` | `8.33 × 10⁻¹⁶` | `7.18 × 10⁻¹⁷` | YES |
| `8` | `−1.38461` | `−2.76923` | `1.60 × 10⁻¹⁶` | `2.45 × 10⁻¹⁶` | `3.21 × 10⁻¹⁶` | `1.54 × 10⁻¹⁶` | YES |
| `12` | `1.77952` | `3.55905` | `1.25 × 10⁻¹⁶` | `2.45 × 10⁻¹⁶` | `1.25 × 10⁻¹⁶` | `2.64 × 10⁻¹⁶` | YES |
| `16` | `−1.41899` | `−2.83799` | `1.25 × 10⁻¹⁵` | `1.45 × 10⁻¹⁴` | `0.00 × 10⁰` | `2.77 × 10⁻¹⁶` | YES |
| `24` | `2.34218` | `4.68437` | `3.79 × 10⁻¹⁶` | `5.68 × 10⁻¹⁴` | `7.58 × 10⁻¹⁶` | `4.38 × 10⁻¹⁶` | YES |

#### Complex Kramers-Paired `M = [[A, −B*], [B, A*]]` (`A = A†`, `B = −B^T`)

| `2n` | `log \|Pf(J M)\|` | `\|sin arg(Pf)\|` | `log \|det_LU\|` | `\|2 ln Pf − ln LU\|` | `phErr(Pf², LU)` | `\|ln LU − ln QR\|` | `‖P A P^T − L T L^T‖` | `det ≥ 0` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `2` | `0.00975` | `1.2 × 10⁻¹⁶` | `0.01950` | `3.82 × 10⁻¹⁷` | `2.45 × 10⁻¹⁶` | `3.82 × 10⁻¹⁷` | `0.00 × 10⁰` | YES |
| `4` | `−0.42219` | `1.4 × 10⁻¹⁷` | `−0.84437` | `0.00 × 10⁰` | `2.78 × 10⁻¹⁷` | `5.55 × 10⁻¹⁶` | `1.23 × 10⁻¹⁶` | YES |
| `6` | `−0.66246` | `5.7 × 10⁻¹⁶` | `−1.32492` | `0.00 × 10⁰` | `1.13 × 10⁻¹⁵` | `3.35 × 10⁻¹⁶` | `8.16 × 10⁻¹⁷` | YES |
| `8` | `1.49849` | `1.2 × 10⁻¹⁶` | `2.99698` | `1.48 × 10⁻¹⁶` | `2.45 × 10⁻¹⁶` | `1.48 × 10⁻¹⁶` | `1.83 × 10⁻¹⁶` | YES |
| `12` | `−1.09211` | `0.0 × 10⁰` | `−2.18423` | `1.42 × 10⁻¹⁵` | `0.00 × 10⁰` | `2.03 × 10⁻¹⁵` | `3.35 × 10⁻¹⁶` | YES |
| `16` | `4.36620` | `1.5 × 10⁻¹⁵` | `8.73240` | `0.00 × 10⁰` | `6.46 × 10⁻¹⁵` | `0.00 × 10⁰` | `5.46 × 10⁻¹⁶` | YES |
| `24` | `6.28596` | `1.9 × 10⁻¹⁵` | `12.57193` | `1.41 × 10⁻¹⁶` | `1.80 × 10⁻¹⁴` | `1.41 × 10⁻¹⁶` | `9.88 × 10⁻¹⁶` | YES |

Both additional stress suites pass to machine precision across all `2n ∈ {2, 4, 6, 8, 12, 16, 24}`:
- Arbitrary real quaternionic `M = [[A, −B], [B, A]]` (non-symmetric `A, B`): `det(M) = |det(A + i B)|² > 0` matches LU and QR to `≤ 1.11 × 10⁻¹⁵`
- General complex skew-symmetric `A = −A^T`: `Pf(A)² = det(A)` matches LU and QR to `≤ 1.75 × 10⁻¹⁴` with `‖P A P^T − L T L^T‖_∞ / ‖A‖_∞ ≤ 1.15 × 10⁻¹⁵`

### 3B. Paired Negative Controls: Kramers Breaking and Singular Fail-Closed Diagnostic

| Negative Control | `2n` | `log \|det\|` | `arg(LU)` | `arg(QR)` | `phErr(LU, QR)` | `Pf² − LU` Err | Sign Problem? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Real Kramers-breaking (`M₁₁ ≠ M₂₂`, `det < 0`) | `4` | `1.1077` | `+3.14159` | `+3.14159` | `0.00 × 10⁰` | `n/a` | **YES** |
| Real Kramers-breaking (`M₁₁ ≠ M₂₂`, `det < 0`) | `8` | `3.4699` | `+3.14159` | `+3.14159` | `0.00 × 10⁰` | `n/a` | **YES** |
| Real Kramers-breaking (`M₁₁ ≠ M₂₂`, `det < 0`) | `16` | `10.8092` | `+3.14159` | `−3.14159` | `1.09 × 10⁻¹⁴` | `n/a` | **YES** |
| Complex `U(1)`-like Kramers-breaking (`M₁₁* ≠ M₂₂`) | `4` | `0.7877` | `+2.79461` | `+2.79461` | `4.48 × 10⁻¹⁶` | `2.78 × 10⁻¹⁶` | **YES** |
| Complex `U(1)`-like Kramers-breaking (`M₁₁* ≠ M₂₂`) | `8` | `0.9016` | `+1.85191` | `+1.85191` | `3.53 × 10⁻¹⁵` | `4.44 × 10⁻¹⁶` | **YES** |
| Complex `U(1)`-like Kramers-breaking (`M₁₁* ≠ M₂₂`) | `16` | `8.4050` | `−2.36849` | `−2.36849` | `3.53 × 10⁻¹⁵` | `2.04 × 10⁻¹⁵` | **YES** |

Rank-deficient singular `6 × 6` skew-symmetric matrix control passes fail-closed (`isSingular = true`, `logMagnitude = −Infinity` in Parlett-Reid, LU, and QR with zero silent pivot clamping).

---

## 4. Does Not Prove and Open Boundaries

1. **Input effective-coupling ansatz and finite-tree suppression versus isometric `{3, 3, 3, 4, 3}` action and `3+1D` continuum chiral gauge existence:** Experiment 1 evaluates the input cumulative effective-coupling scaling ansatz `β_eff(y, b) = (β_UV / φ)(b / φ²)^y` on finite depth `L₅ = 6` rooted branching 2-complexes `T_b(L₅) × S¹₂` and verifies that `b > φ²` suppresses IR disorder (`1 − u₅: 0.9888 → 0.1240 → 0.0316`) and 1D extracted-chain chiral violation (`chirV_MC: 1.1810 → 0.2018 → 0.1599`), while fixed non-cumulative `M_const = b` stays Haar-disordered (`0.9554` at `b = 4`). It does not derive `β_eff(y, b)` from an isometric `{3, 3, 3, 4, 3}` lattice gauge action (where local per-cell couplings remain `O(β_UV)`), does not equate the mean-angle proxy `chirV_TM` with the fluctuating ensemble `chirV_MC`, and does not construct the infinite-volume continuum `3+1D` chiral gauge theory (`V₄ → ∞, a → 0`).
2. **Isolated finite-cluster and pair-factorized `D₄` SMG proxies versus full many-body thermodynamic-limit SMG and finite-`L₅` residual mass:** Experiment 2 solves the exact `256`-state isolated 2-site `Spin(7)` mirror cluster and maps the `1 / 6`-normalized pair-factorized 8-site `[2, 2, 2, 2]` `D₄` mirror rotor torus (reporting bond-averaged 2-site cluster gap proxies rather than full `2³²`-state 8-site spectral gaps). Independently, the ordered `L₅ = 6` Shamir slab exhibits a strictly positive finite-`L₅` see-saw residual `σ_min(K) = 1.7462 × 10⁻⁹` (vanishing exponentially as `L₅ → ∞`, not identically zero at finite `L₅`). This study does not prove absence of a first-order phase transition or full many-body thermodynamic-limit (`V₄ → ∞`) symmetric mass generation coupled dynamically to 4D chiral gauge fields.
3. **Algebraic Kramers positivity versus `U(1)` hypercharge phase and Lean scope boundary:** Experiment 3 verifies `det(M) = Pf(J M)² ≥ 0` to `5.68 × 10⁻¹⁴` for finite `2n × 2n` real and complex Kramers-paired operators and reproduces real-negative and complex-phase sign problems when Kramers symmetry is broken. The companion Lean module [code/proof/Vibe/BranchingOrthoplexChiralSMGAndKramersPfaffian.lean](../code/proof/Vibe/BranchingOrthoplexChiralSMGAndKramersPfaffian.lean) formalizes the all-`n` real quaternionic block identity `det([[A, −B], [B, A]]) = |det(A + i B)|² ≥ 0`, the geometric threshold of the assumed `β_eff(y, b)` ansatz, the single-site `16 × 16` `W_Spin(7)` operator with Weyl perturbative gap stability (`‖V‖ < 7 g_4f`), and finite-`L₅` Shamir exponential wall decay and see-saw scaling. Neither the numerical lab nor the Lean proof removes the nonzero complex `U(1)` hypercharge Pfaffian phase whenever `U_+ ≠ U_-` breaks Kramers pairing on infinite four-dimensional volumes.
