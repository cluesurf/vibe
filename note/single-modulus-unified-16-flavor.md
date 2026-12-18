# Single-Modulus Unified `Spin(10)` `16_L` Flavor Unification Audit

This technical audit confronts all three flavor walls left open in [quark-ckm-and-moduli-stabilization.md](./quark-ckm-and-moduli-stabilization.md): placing quarks, charged leptons, Dirac neutrinos, and Majorana neutrinos inside a single `Spin(10)` `16_L` representation of `2T = SL(2, 3)`, collapsing the two-modulus split `τ_ℓ ≠ τ_ν` onto one single dynamically stabilized modulus `τ`, and closing the strict `[0.25, 4.0]` `O(1)` coupling bound with zero complex coupling phases.

All calculations live in the zero-dependency deterministic module [code/physics/single-modulus-unified-16-flavor-lab.ts](../code/physics/single-modulus-unified-16-flavor-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/single-modulus-unified-16-flavor-lab.ts](../test/experiment/single-modulus-unified-16-flavor-lab.ts):

```sh
node --experimental-strip-types test/experiment/single-modulus-unified-16-flavor-lab.ts
```

The full laboratory passes all fail-closed invariants (`0` failures) in `~6.3 s`.

---

## Executive Verdict

| Test / Wall | Headline Result | Exact Metrics | Honest Status and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Complete `2T` Ring (`k = 1..11`) and CP Walls** | Exact double-cover algebra, all three weight-`10` triplets, unified `16_L × 16_L` symmetric/antisymmetric covariance, and two boundary CP walls | `max S/T cov = 1.89 × 10⁻¹⁴`, `16_L block cov = 1.69 × 10⁻¹⁴`, `Re(τ) = −1/2` `max |J| = 2.32 × 10⁻¹⁸`, `|τ| = 1` `max |J| = 5.58 × 10⁻¹⁸` | **Verified** (proves any real-coupling CP-violating single modulus must sit strictly inside `ℱ°`) |
| **Dynamical Interior CP-Violating Vacua (`0` continuous params)** | Two zero-parameter `SL(2, ℤ)`-invariant potentials stabilize globally strictly inside `ℱ°` on the physical `J_CKM > 0` branch `Re(τ) < 0` | **Minkowski stabilizer** `W = S(1 + 4u²)/η⁶`: `τ_M = −0.342195 + 1.126048i` (`j = +864i`, `V = 0`, `λ_min = 1.91 × 10³`). **Pure SUGRA + dS uplift** `H = (j−1728)^{1/2} j^{1/3}(1 + 6u²)`: `τ_dS = −0.387615 + 1.031327i` (`V_dS = +0.455`, barriers `6.6 × 10⁶–2.4 × 10⁴⁰`) | **Breakthrough** (eliminates the `n = 24` arc exponent and lifts both `τ = i` and `τ = ω` above the interior vacuum) |
| **Experiment 4B-1: Single-`16_L` `2 ⊕ 1` Leptons at One `τ`** | Symmetric `16_L = (2, k = 5) ⊕ (1, k = 0)` with holomorphic-zero `M_R` (`k_R = −2`, `M_{R,33} = 0`) reproduces all 6 PDG lepton observables at ONE single dynamical modulus inside `[0.25, 4.0]` | At `τ_M`: `p_ℓ = 6` gives `0.22%` RMS (`χ² = 0.02`, `δ_CP^ℓ = 290.6°`, `Σ m_ν = 62.4 meV`, `m_ββ = 1.86 meV`). At `τ_dS`: `p_ℓ = 5 (DoF = 1)` gives `3.80%` RMS (`χ² = 5.86`, `δ_CP^ℓ = 232.2°`), `p_ℓ = 6` gives `0.00%` RMS (`δ_CP^ℓ = 220.4°`, `BG = 12`) | **Closed** (near-`ω` vacua `τ_dS(2,0)` and `τ_AdS(1,0)` fail at `60%–64%` RMS, proving interior `τ ∈ ℱ°` is essential) |
| **Experiment 4B-2: Strict `[0.25, 4.0]` Quark Wall** | **Two complementary closures:** (A) discrete 5D horosphere layers (`w = 18^{−1/3}`) on chiral `2T` wt-`11/10` at `τ_AdS(1,0)` with low fine-tuning, and (B) unified `16_L (2, k = 5) ⊕ (1, k = 0)` symmetric quarks (`n = 0`) with `2.06×–2.31×` spread and exact `δ_CKM = 65.4°–65.9°` | **Mech A** (`n_Q = 1, n_u = 0, n_{u_3} = 1, n_d = 1, n_{d_3} = 0`): `5.46%` RMS (`χ² = 4.72`, `δ_CKM = 61.4°`, **`Δ_BG = 5.4`**, pure `ℤ[1/6]` `7.53%`). **Mech B** (`n = 0`): `p_q = 5 (DoF = 3)` `4.89%` (`χ² = 2.03`, `2.06×`), `p_q = 7` at `τ_M` `1.88%` (`χ² = 0.30`, `2.06×`, `δ_CKM = 65.6°`), `p_q = 8` `0.05%` (`2.31×`, `δ_CKM = 65.4°`) | **Sharp Trade-Off** (Mech A keeps `Δ_BG = 5.4` while retaining chiral `2T` and `δ_CKM = 61.4°`, whereas Mech B achieves `2.1×` spread, `16_L` unity, and `δ_CKM = 65.6°` at the cost of `Δ_BG ≈ 2,100–2,600` on `m_u / m_c`, vs `Δ_BG = 78–105` on all other 7 observables) |
| **Experiment 4B-3A: Grand Joint 14-Obs Unified `16_L` at One Dynamical `τ`** | All 14 SM flavor observables (`8q + 6ℓ`) reproduced in ONE `16_L = (2, k = 5) ⊕ (1, k = 0)` multiplet at ONE zero-parameter dynamical modulus with strict `[0.25, 4.0]` real couplings (`0` complex phases) | **Locked `τ_M` (`p = 11, DoF = 3`):** `4.39%` RMS, `χ² = 3.35` (`χ²/DoF = 1.12`), `δ_CKM = 65.4°`, `δ_CP^ℓ = 290.4°`, `Σ m_ν = 62.4 meV`. **Locked `τ_M` (`p = 13, DoF = 1`):** `1.52%` RMS, `χ² = 0.53`, spread `4.70×`. **Locked SUGRA `τ_dS` (`p = 12, DoF = 2`):** `3.82%` RMS, `χ² = 4.54`, `δ_CP^ℓ = 228.8°`. **Locked `τ_dS` (`p = 13, DoF = 1`):** `2.41%` RMS, `χ² = 0.92`, spread `4.51×`, **`δ_CP^ℓ = 250.8°`** | **Major Breakthrough** (simultaneously resolves all three Round-3 cracks with `0` hand-picked moduli and `J_CKM > 0` fixing `180° < δ_CP^ℓ < 360°`, with honest caveat `m_u / m_c` fine-tuning `Δ_BG ≈ 2,031–2,808`) |
| **Experiment 4B-3B: Exact `Spin(10)` `10_H ⊕ 126_H (⊕ 120_H)` 17-Obs Sharing** | Enforcing strict real-VEV Yukawa sharing (`Y_d = Y_{10} + Y_{126}`, `Y_e = Y_{10} − 3 Y_{126}`, `Y_u = Y_{10} + r Y_{126}`, `Y_D = Y_{10} − 3 r Y_{126}`, `M_R = Y_{126}`) against all 17 observables (`8q + 6ℓ + m_b/m_τ, m_μ/m_s, m_d/m_e`) | Pure Type-I `10 + 126` (`p = 10, DoF = 7`): `75.6%–80.5%` RMS (`χ² = 1,656–2,240`). Type-I + Type-II (`p = 11, DoF = 6`): `49.4%–53.1%` RMS (`χ² = 781–1,349`). With `120_H` (`p = 14, DoF = 3`): `55.9%` RMS (`χ² = 2,522`) | **Genuine Open Wall** (strict real-`r` sharing with `M_R = Y_{126}` cannot simultaneously reconcile `m_μ/m_s = 4.39`, `m_d/m_e = 2.42`, CKM, and large PMNS mixing without either weight-shifted `M_R` (`k_R = −2`) or a complex Higgs VEV mixing phase `arg(r) ≠ 0`) |

---

## Part 0 Complete `2T = SL(2, 3)` Modular Ring and Exact CP Walls

Extending the modular ring to the full dimension `dim M_k(Γ(3)) = k + 1` up to weight `11` adds the third linearly independent weight-`10` triplet `Y^{(10)}_{3,3} = (Y^{(4)}_{1'})² (z_2, z_3, z_1)` alongside `Y^{(10)}_{3,1} = (Y^{(4)}_1)² (z_1, z_2, z_3)` and `Y^{(10)}_{3,2} = Y^{(4)}_1 Y^{(4)}_{1'} (z_3, z_1, z_2)`. At generic interior `τ = 0.23 + 1.19i`, the three triplets satisfy `|det(Y^{(10)}_{3,1..3})| = 1.06`, confirming full linear independence, with maximum `S` and `T` covariance residual `1.89 × 10⁻¹⁴` across weights `1..11`.

For a unified `Spin(10)` fermion multiplet `16_L = (16_D ~ 2_a, 16_3 ~ 1_r)` with weights `(k_D, k_3)` and Higgs weight `k_H`, the `16_L × 16_L` bilinear decomposes into exact symmetric (`10_H, 126_H`) and antisymmetric (`120_H`) `3 × 3` blocks with weights `w_{22} = 2 k_D + k_H`, `w_{23} = k_D + k_3 + k_H`, and `w_{33} = 2 k_3 + k_H`. Because `2T` doublets exist only at odd weights while triplets and singlets exist only at even weights, non-vanishing `(1..2, 3)` mixing forces `k_D + k_3` to be odd. Direct verification across `repD ∈ {0, 1, 2}` and `(k_D, k_3, k_H) ∈ {(3,0,0), (5,0,0), (5,0,−2), (4,3,0)}` certifies exact `S` and `T` covariance to `1.69 × 10⁻¹⁴`.

Two exact generalized CP walls hold for every real-coupling `2T` texture:

- Vertical boundary `Re(τ) = ±1/2` (`T^{∓1} ∘ CP` fixed locus): `max |J_CKM| = 2.32 × 10⁻¹⁸`.
- Unit-circle arc `|τ| = 1` (`S ∘ CP` fixed locus): `max |J_CKM| = 5.58 × 10⁻¹⁸`.

Both boundaries enforce `J_CKM = 0` identically. Any single-modulus real-coupling unification of quarks and leptons must therefore stabilize strictly inside the interior `ℱ°` (`0 < |Re(τ)| < 1/2`, `|τ| > 1`).

---

## Part 1 Zero-Parameter `SL(2, ℤ)` Dynamical Stabilization Inside `ℱ°`

Scanning low-exponent `SL(2, ℤ)`-invariant superpotentials `W(τ) = H(τ) / η(τ)⁶` across the entire fundamental domain `ℱ` (`u = j(τ) / 1728`) reveals why simple `j^{1/3}(1 + u²)` is insufficient and identifies two exact zero-continuous-parameter global interior mechanisms:

| Superpotential Mechanism | Vacuum Class | Physical `τ` (`J_CKM > 0`) | `u = j(τ) / 1728` | `V_min` | `V(i)` | `V(ω)` | `λ_min(H)` | `SL(2, ℤ)` Err |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`W = S (1 + 4 u²) / η⁶`** (`K = −3 ln(2 Im τ) + |S|²`) | **Global Minkowski** | **`−0.342195 + 1.126048i`** | **`+0.00000 + 0.50000i`** | **`0` (`2.5 × 10⁻¹⁴`)** | `+7.40 × 10¹` | `+2.78 × 10⁰` | `1.91 × 10³` | `1.9 × 10⁻¹⁴` |
| **`W = (j−1728)^{1/2} j^{1/3} (1 + 6 u²) / η⁶`** + nilpotent uplift | **Global AdS → dS** | **`−0.387615 + 1.031327i`** | **`+0.01601 + 0.15881i`** | `−4.55 × 10⁵` (`V_dS = +0.455`) | `+6.91 × 10⁸` | `+6.14 × 10⁶` | `9.67 × 10⁹` | `1.3 × 10⁻¹³` |
| `W = (j−1728)^{1/2} j^{2/3} (1 + 2u + 4 u²) / η⁶` | Global AdS | `−0.421484 + 1.090076i` | `−0.14889 + 0.21233i` | `−2.45 × 10⁷` | `+9.95 × 10¹⁰` | `0` | `1.69 × 10¹²` | `1.4 × 10⁻¹³` |
| Control: `W = j^{1/3} (1 + u²) / η⁶` | **Local Only** | `−0.353662 + 1.101556i` | `+0.00402 + 0.38859i` | `−4.90 × 10²` | **`−5.11 × 10³`** | `+3.55 × 10³` | `3.25 × 10⁶` | `7.4 × 10⁻¹⁴` |

Two structural lessons emerge directly from this scan:

1. Without the cusp-killing factor `(j − 1728)^{1/2}`, `H = j^{1/3}(1 + u²)` produces a metastable interior minimum (`V = −490`) sitting above the deeper CP-conserving global minimum at `τ = i` (`V(i) = −5,110`). Including `(j − 1728)^{1/2} j^{1/3}` forces `V(i) > 0` and `V(ω) ≥ 0`, turning `τ_AdS = −0.387615 + 1.031327i` into the **unique global minimum** of `ℱ` (up to `τ ↔ −τ̄`), which uplifts cleanly via a modular-covariant nilpotent Goldstino term to `V_dS = +0.455` behind barriers `V(i) = 6.9 × 10⁸`, `V(ω) = 6.6 × 10⁶`, and `V(y = 3) = 2.4 × 10⁴⁰`.
2. In canonical `N = 1` stabilizer supergravity (`W = S (1 + 4 u²) / η⁶`), the modular weights of `(2 Im τ)^{−3}` and `|η(τ)|^{−12}` cancel identically under `S: τ ↦ −1/τ`, giving the strictly non-negative `SL(2, ℤ)`-invariant potential `V_S(τ) = (2 Im τ)^{−3} |η(τ)|^{−12} |1 + 4 u(τ)²|² ≥ 0`. Its unique zero-energy global minimum sits at the purely imaginary rational invariant `j(τ_M) = +864i` (`u = +i/2`, `τ_M = −0.342195 + 1.126048i`), breaking CP spontaneously from pure real integers `(1, 4)`.

---

## Part 2 Experiment 4B-1: Single-`16_L` `2T` Leptons and Type-I Seesaw at One Modulus

Assigning all leptons to the same symmetric `Spin(10)` multiplet `16_L = (2, k = 5) ⊕ (1, k = 0)` with Higgs weight `k_H = 0` for `M_e, M_D` and `k_R = −2` for `M_R = ⟨126_H̄⟩` gives `w_{22}(M_R) = 8`, `w_{23}(M_R) = 3` (`Y^{(3)}_{2''}`), and `w_{33}(M_R) = −2 < 0`, enforcing an **exact holomorphic texture zero `M_{R,33} = 0`** while keeping `M_R` fully invertible (`det(M_R) = −bᵀ adj(A) b ≠ 0`, verified `||M_R M_R⁻¹ − I|| < 10⁻¹⁵`). Removing the `M_{R,33}` dominance immediately restores large PMNS mixing angles `(θ₁₂, θ₂₃)` at the exact same interior modulus `τ` used by quarks:

| Benchmark (`16_L = (2, 5) ⊕ (1, 0)`, `M_R` at `k_R = −2`) | `p_ℓ (DoF)` | Strict `O(1)` (Spread) | 6-Obs RMS (`χ²`) | `sin² θ₁₂` (`0.307`) | `sin² θ₁₃` (`0.0220`) | `sin² θ₂₃` (`0.546`) | `r_ν` (`0.02951`) | `δ_CP^ℓ` | `Σ m_ν` (meV) | `m_ββ` (meV) | `Δ_BG` | `SL(2, ℤ)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Near-`ω` control: `τ_dS(2,0)` | `6 (0)` | `true` (`13.4×`) | `63.90%` (`2,306`) | `0.503` | `0.0175` | `0.000` | `0.00000` | `95.5°` | `50.1` | `0.87` | `32` | `1.7 × 10⁻¹⁰` |
| Near-`ω` control: `τ_AdS(1,0)` | `6 (0)` | `true` (`14.6×`) | `60.05%` (`2,103`) | `0.449` | `0.0224` | `0.007` | `0.00041` | `357.9°` | `53.7` | `1.17` | `27` | `1.5 × 10⁻¹³` |
| Global Minkowski `τ_M` | `5 (1)` | `true` (`6.9×`) | `10.10%` (`38.91`) | `0.244` | `0.0202` | `0.603` | `0.03037` | `272.0°` | `62.6` | `0.78` | `15` | `1.2 × 10⁻¹⁴` |
| **Global Minkowski `τ_M`** | **`6 (0)`** | **`true` (`6.9×`)** | **`0.22%` (`0.02`)** | **`0.306`** | **`0.0220`** | **`0.545`** | **`0.02951`** | **`290.6°`** | **`62.4`** | **`1.86`** | **`15`** | **`1.2 × 10⁻¹⁴`** |
| **Global SUGRA `τ_dS(1,1,1+6u²)`** | **`5 (1)`** | **`true` (`4.5×`)** | **`3.80%` (`5.86`)** | **`0.324`** | **`0.0213`** | **`0.582`** | **`0.02977`** | **`232.2°`** | **`63.9`** | **`0.37`** | **`28`** | **`2.4 × 10⁻¹⁴`** |
| **Global SUGRA `τ_dS(1,1,1+6u²)`** | **`6 (0)`** | **`true` (`4.6×`)** | **`0.00%` (`0.00`)** | **`0.307`** | **`0.0220`** | **`0.546`** | **`0.02951`** | **`220.4°`** | **`64.0`** | **`0.55`** | **`12`** | **`2.2 × 10⁻¹⁴`** |
| Global SUGRA `τ_AdS(1,2,1+2u+4u²)` | `6 (0)` | `true` (`5.2×`) | `0.00%` (`0.00`) | `0.307` | `0.0220` | `0.546` | `0.02951` | `254.7°` | `64.5` | `0.28` | `14` | `4.4 × 10⁻¹⁴` |

Every interior row has low lepton fine-tuning (`Δ_BG = 12–28`), Takagi residual `< 5 × 10⁻¹⁶`, `m_ββ` two-path cross-check error `< 10⁻¹⁴`, and `SL(2, ℤ)` observable invariance `< 5 × 10⁻¹⁴`. By contrast, near-`ω` vacua (`τ_dS(2,0)` and `τ_AdS(1,0)`) collapse `sin² θ₂₃ → 0` and `r_ν → 0` (`60%–64%` RMS), confirming that single-modulus `16_L` unification requires an interior modulus `τ ∈ ℱ°`.

---

## Part 3 Experiment 4B-2: Breaking the Strict `[0.25, 4.0]` Quark Wall

Testing both discrete 5D bulk-fermion localization (`f(n) = w^n` with `w = 18^{−1/3} = 0.38157` per horosphere layer, preserving `SL(2, ℤ)` invariance identically because `diag(w^{n_D}, w^{n_D}, w^{n_3})` commutes with `ρ₂(S)` and `ρ₂(T)`) and unified symmetric `16_L = (2, k = 5) ⊕ (1, k = 0)` quarks exposes two distinct closures and an illuminating fine-tuning trade-off:

| Mechanism / Benchmark | `τ` | Bulk Layers | `p_q (DoF)` | Strict `O(1)` (Spread) | 8-Obs RMS (`χ²`) | `δ_CKM` (`65.4°`) | `|V_td|` (`0.00968`) | `Δ_BG` (all) | `Δ_BG` (excl. `u/c`) | `SL(2, ℤ)` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| R3 Control: Chiral wt-`11/10` (`n = 0`) | `τ_dS(2,0)` | `0,0,0,0,0` | `7 (1)` | `false` (`308.0×`) | `2.35%` (`3.89`) | `61.1°` | `0.00937` | `5.3` | `5.3` | `1.3 × 10⁻¹²` |
| **Mech A: Chiral wt-`11/10` + 5D layers** | **`τ_AdS(1,0)`** | **`n_Q=1, n_u=0, n_{u3}=1, n_d=1, n_{d3}=0`** | **`7 (1)`** | **`true` (`16.0×`)** | **`5.46%` (`4.72`)** | **`61.4°`** | **`0.00945`** | **`5.4`** | **`5.4`** | **`2.1 × 10⁻¹²`** |
| **Mech A (Pure `ℤ[1/6]`, `0` cont.)** | **`τ_AdS(1,0)`** | **`1,0,1,1,0`** | **`0 (8)`** | **`true` (`16.0×`)** | **`7.53%` (`198.7`)** | **`61.6°`** | **`0.01099`** | **`4.7`** | **`4.7`** | **`8.5 × 10⁻¹³`** |
| Wall Check: Chiral wt-`11/10` + 5D layers | `τ_dS(2,0)` | `0,0,1,1,0` | `7 (1)` | `true` (`16.0×`) | `51.77%` (`1,862`) | `61.5°` | `0.01688` | `7.2` | `7.2` | `1.6 × 10⁻¹²` |
| **Mech B1: Unified `16_L` (`p_q = 5`)** | `−0.3280 + 1.1153i` | `n_{16} = 0` | **`5 (3)`** | **`true` (`2.06×`)** | **`4.89%` (`2.03`)** | **`65.8°`** | **`0.00974`** | `2,187` | `106.2` | `3.2 × 10⁻¹³` |
| **Mech B2: Unified `16_L` (`p_q = 6`)** | `−0.2676 + 1.4315i` | `n_{16} = 0` | **`6 (2)`** | **`true` (`4.00×`)** | **`2.11%` (`0.38`)** | **`65.6°`** | **`0.00971`** | `2,778` | `85.6` | `2.6 × 10⁻¹³` |
| **Mech B3: Unified `16_L` at `τ_M`** | **`τ_M` (locked)** | `n_{16} = 0` | **`7 (1)`** | **`true` (`2.06×`)** | **`1.88%` (`0.30`)** | **`65.6°`** | **`0.00970`** | `2,508` | `105.1` | `6.4 × 10⁻¹³` |
| **Mech B4: Unified `16_L` at `τ_dS`** | **`τ_dS` (locked)** | `n_{16} = 0` | **`7 (1)`** | **`true` (`2.22×`)** | **`3.19%` (`0.92`)** | **`65.9°`** | **`0.00973`** | `2,596` | `81.0` | `1.1 × 10⁻¹²` |
| **Mech B5: Unified `16_L` (`p_q = 8`)** | `−0.4114 + 1.0407i` | `n_{16} = 0` | `8 (0)` | **`true` (`2.31×`)** | **`0.05%` (`0.00`)** | **`65.4°`** | **`0.00968`** | `2,126` | `78.4` | `6.5 × 10⁻¹³` |

Two quantitative conclusions stand out:

1. **Mechanism A preserves ultra-low fine-tuning (`Δ_BG = 5.4`).** Putting `Q_D, u_3^c, d_D^c` one horosphere step behind the IR brane (`n_Q = 1, n_{u_3} = 1, n_d = 1`, matching `y_t(M_GUT) ≈ 0.48 ≈ 1.25 w`) collapses Round 3's strict-`O(1)` wall from `92.97%` RMS (`χ² = 11,125`) down to `5.46%` RMS (`χ² = 4.72`) at `τ_AdS(1,0)` and allows a zero-continuous-parameter pure `ℤ[1/6]` rational vector `[4, −1/4, −47/36, 103/36, 4/9, −1/4, 101/36]` (`7.53%` RMS) fully inside `[0.25, 4.0]`. At `τ_dS(2,0)`, however, no diagonal bulk layer can break `|Y^{(4)}_{1'} / Y^{(4)}_1| = 28.44× > 16×` inside the same `2 × 2` block, leaving an irreducible `51.77%` strict-`O(1)` wall.
2. **Mechanism B achieves `2.06×–2.31×` spread, exact `δ_CKM = 65.4°–65.9°`, and strict symmetric `16_L` unity (`n = 0`) with a measurable `m_u / m_c` tuning trade-off.** Including all three weight-`10` triplets in `16_L = (2, k = 5) ⊕ (1, k = 0)` eliminates both the `308×` coupling hierarchy and the `4°` CKM phase offset, fitting all 8 quark observables with as few as `p_q = 5` real couplings (`DoF = 3`, `χ² = 2.03`, spread `2.06×`). Because `(2 Im τ)⁵ |Y^{(10)}_3| ~ 70` supplies `m_t` while `m_u ~ 5 × 10⁻⁴`, generating `m_u / m_t = 6.5 × 10⁻⁶` inside `[0.25, 4.0]` carries a Barbieri-Giudice sensitivity `Δ_BG ≈ 2,126–2,778` specifically on `m_u / m_c` (while all other 7 quark observables have `Δ_BG = 78–106`).

---

## Part 4 Experiment 4B-3: Grand Joint 14-Observable Closure and Exact `Spin(10)` 17-Observable Wall

### Grand Joint 14-Observable (`6ℓ + 8q`) Unified Single-`16_L` Benchmarks

Combining Experiments 4B-1 and 4B-2 in the single symmetric `Spin(10)` multiplet `16_L = (2, k = 5) ⊕ (1, k = 0)` (`M_u, M_d, M_e, M_D` at `k_H = 0`, `M_R` at `k_R = −2` with exact `M_{R,33} = 0`, shared `(1..2, 3)` doublet coupling `u_4 = d_4 = e_4`) at ONE single dynamically stabilized modulus closes all three Round-3 cracks simultaneously. Enforcing the physical quark CP sign `J_CKM = +3.9 × 10⁻⁵ > 0` uniquely selects the `Re(τ) < 0` branch and fixes `δ_CP^ℓ` unambiguously into the lower hemisphere `180° < δ_CP^ℓ < 360°`:

| Joint 14-Obs Benchmark (Single `16_L`, Single `τ`, `0` Complex Phases) | Single `τ` (`J_CKM > 0`) | `p (DoF)` | Strict `O(1)` (Spread) | Joint RMS (`χ²`, `χ²/DoF`) | Quark RMS (`χ²`, `δ_CKM`, `|V_td|`) | Lepton RMS (`χ²`) | Pred. `δ_CP^ℓ` / `Σ m_ν` / `m_ββ` | `Δ_BG` (`q_all` / `q_{excl}` / `ℓ`) | `SL(2, ℤ)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Free interior `τ_*` (`5q + 6ℓ`) | `−0.34181 + 1.12853i` | `11 (3)` | `true` (`6.75×`) | `4.40%` (`3.12`, **`1.04`**) | `5.82%` (`3.08`, `65.7°`, `0.00976`) | `0.33%` (`0.04`) | `291.7°` / `62.4 meV` / `1.89 meV` | `2,040` / `103.5` / `15.1` | `8.0 × 10⁻¹³` |
| **Locked `τ_M` (`W = S(1+4u²)/η⁶`, `5q + 6ℓ`)** | **`−0.34219 + 1.12605i`** | **`11 (3)`** | **`true` (`6.81×`)** | **`4.39%` (`3.35`, `1.12`)** | **`5.80%` (`3.33`, `65.4°`, `0.00979`)** | **`0.24%` (`0.02`)** | **`290.4°` / `62.4 meV` / `1.86 meV`** | `2,031` / `103.2` / `14.9` | `2.2 × 10⁻¹³` |
| **Locked `τ_M` (`W = S(1+4u²)/η⁶`, `7q + 6ℓ`)** | **`−0.34219 + 1.12605i`** | **`13 (1)`** | **`true` (`4.70×`)** | **`1.52%` (`0.53`, `0.53`)** | **`1.89%` (`0.30`, `65.6°`, `0.00970`)** | **`0.80%` (`0.23`)** | **`286.0°` / `62.4 meV` / `1.85 meV`** | `2,507` / `105.1` / `19.1` | `2.5 × 10⁻¹³` |
| **Locked SUGRA `τ_dS(1,1,1+6u²)` (`7q + 5ℓ`)** | **`−0.38761 + 1.03133i`** | **`12 (2)`** | **`true` (`5.88×`)** | **`3.82%` (`4.54`, `2.27`)** | **`4.69%` (`2.52`, `65.9°`, `0.00968`)** | **`2.18%` (`2.03`)** | **`228.8°` / `63.3 meV` / `0.30 meV`** | `2,808` / `80.6` / `46.3` | `7.7 × 10⁻¹³` |
| **Locked SUGRA `τ_dS(1,1,1+6u²)` (`7q + 6ℓ`)** | **`−0.38761 + 1.03133i`** | **`13 (1)`** | **`true` (`4.51×`)** | **`2.41%` (`0.92`, `0.92`)** | **`3.19%` (`0.92`, `65.9°`, `0.00973`)** | **`0.00%` (`0.00`)** | **`250.8°` / `62.2 meV` / `1.59 meV`** | `2,596` / `81.0` / `23.1` | `9.0 × 10⁻¹³` |

Every benchmark satisfies exact `SL(2, ℤ)` observable invariance (`≤ 9.0 × 10⁻¹³`), Takagi residual `≤ 4.3 × 10⁻¹⁶`, `M_R M_R⁻¹ = I` residual `≤ 6.7 × 10⁻¹⁶`, and independent two-path `m_ββ` cross-check agreement `≤ 6.9 × 10⁻¹⁵`. Notice in particular the pure single-modulus SUGRA dS benchmark at `τ_dS(1, 1, 1 + 6u²)`: with zero hand-picked moduli and all 13 couplings in `[0.522, 2.356]` (`4.51×` spread), it hits `2.41%` RMS (`χ²/DoF = 0.92`), `δ_CKM = 65.9°`, `|V_td| = 0.00973`, and predicts `δ_CP^ℓ = 250.8°` (`228.8°` at `p = 12, DoF = 2`), `Σ m_ν = 62.2 meV`, and `m_ββ = 1.59 meV`.

### Honest Remaining Wall: Exact `Spin(10)` `10_H ⊕ 126_H (⊕ 120_H)` 17-Observable Yukawa Sharing

Although the 14-observable benchmarks above place all five Yukawa matrices inside one single symmetric `16_L = (2, k = 5) ⊕ (1, k = 0)` representation at one single dynamical modulus, they still allow distinct real `O(1)` coupling vectors for `M_u, M_d, M_e, M_D` and shift `M_R` to weight `k_R = −2`. Imposing strict minimal `Spin(10)` Higgs-Yukawa sharing (`Y_d = Y_{10} + Y_{126}`, `Y_e = Y_{10} − 3 Y_{126}`, `Y_u = Y_{10} + r Y_{126}`, `Y_D = Y_{10} − 3 r Y_{126}`, `M_R = Y_{126}` with strictly real `r`) against all 17 observables (`8q + 6ℓ + m_b/m_τ, m_μ/m_s, m_d/m_e`) hits a clear quantitative wall:

| Exact `Spin(10)` Shared-Yukawa Test | Scale | Higgs / Seesaw | `p (DoF)` | Strict `O(1)` | 17-Obs RMS (`χ²`) | Quark RMS (`χ²`, `δ_CKM`) | Lepton RMS (`χ²`) | `b/τ` / `μ/s` / `d/e` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `10_H ⊕ 126_H` Type-I (`O(1)`) | SM `M_GUT` | `M_R = Y_{126}` | `10 (7)` | `true` | `80.51%` (`2,240`) | `109.1%` (`1,554`, `76.3°`) | `21.9%` (`448`) | `0.261` / `2.31` / `0.48` |
| `10_H ⊕ 126_H` Type-I (unconstrained real) | SM `M_GUT` | `M_R = Y_{126}` | `10 (7)` | `false` | `75.61%` (`1,656`) | `101.8%` (`1,335`, `73.5°`) | `17.6%` (`175`) | `0.731` / `2.15` / `0.06` |
| `10_H ⊕ 126_H` Type-I + Type-II | SM `M_GUT` | `c_II Y_{126} − M_Dᵀ Y_{126}⁻¹ M_D` | `11 (6)` | `false` | `53.07%` (`781`) | `68.7%` (`473`, `65.8°`) | `20.6%` (`200`) | `0.758` / `1.77` / `0.96` |
| `10_H ⊕ 126_H` Type-I + Type-II | MSSM `tan β = 10` | `c_II Y_{126} − M_Dᵀ Y_{126}⁻¹ M_D` | `11 (6)` | `false` | `49.35%` (`1,349`) | `48.0%` (`243`, `54.7°`) | `49.5%` (`1,015`) | `0.729` / `2.95` / `0.36` |
| `10_H ⊕ 126_H ⊕ 120_H` Type-I | SM `M_GUT` | `M_R = Y_{126}` | `14 (3)` | `false` | `55.85%` (`2,522`) | `59.1%` (`345`, `64.2°`) | `58.6%` (`2,097`) | `0.777` / `1.79` / `2.97` |

Target cross-sector ratios at `M_GUT = 7.350 × 10¹⁵ GeV` are `m_b / m_τ = 0.6328`, `m_μ / m_s = 4.391`, `m_d / m_e = 2.418` (SM) and `0.7869`, `4.280`, `2.480` (MSSM `tan β = 10`). Two interlocking obstructions drive this `49%–81%` wall: forcing `M_R = Y_{126}` at `k_R = 0` reintroduces the `~70:1` `(1..2, 1..2)` vs `(3, 3)` hierarchy in `M_R⁻¹` (suppressing `sin² θ₁₂` unless `M_R` sits at `k_R = −2` with `M_{R,33} = 0`), and enforcing strictly real Higgs VEV ratio `r` prevents `Y_{10} + Y_{126}` and `Y_{10} − 3 Y_{126}` from simultaneously generating both `m_μ / m_s ≈ 4.3` and `m_d / m_e ≈ 2.4` alongside CKM and PMNS mixing.

---

## Summary of Remaining Open Boundaries

1. **Exact 17-observable `10_H ⊕ 126_H` Yukawa sharing:** Real-`r` minimal `Spin(10)` sharing with `M_R = Y_{126}` stalls at `49%–81%` RMS. Closing all 17 observables simultaneously requires either weight-shifted `M_R` (`k_R = −2`, breaking `M_R ∝ Y_{126}` into distinct `126_H` and `126_H̄` modular weights) or a spontaneous Higgs-sector VEV mixing phase `arg(r) ≠ 0`.
2. **Fine-tuning vs. unification trade-off on `m_u / m_c`:** Chiral `2T` weight-`11/10` with discrete 5D horosphere bulk layers at `τ_AdS(1,0)` closes strict `[0.25, 4.0]` with `Δ_BG = 5.4` (zero cancellation), whereas single-`16_L` symmetric `k = (5, 0)` achieves `2.1×–6.8×` coupling spread and exact `δ_CKM = 65.4°–65.9°` at one dynamical modulus with `Δ_BG ≈ 2,031–2,808` specifically on `m_u / m_c` (versus `Δ_BG = 78–106` on the other 7 quark observables and `12–46` on all 6 lepton observables).
3. **Dynamical selection of the superpotential polynomial:** Both `W = S(1 + 4 u²) / η⁶` and `W = (j−1728)^{1/2} j^{1/3}(1 + 6 u²) / η⁶` use zero continuous parameters and small real integers, yet deriving the specific polynomial coefficients `(1, 4)` or `(1, 6)` from the discrete `{3,4,3,4}` / `{3,3,4,3,3}` instanton or flux spectrum remains an open microscopic problem.
