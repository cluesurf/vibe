# Quark CKM Unification and Dynamical Moduli Stabilization Audit

This technical audit extends the warped `{3,4,3,4}` and `Spin(10)` unification benchmark in [zero-hack-obstruction-breakers.md](./zero-hack-obstruction-breakers.md) across two decisive stress tests: joint quark and lepton unification under the double cover `2T = SL(2, 3)` and `A₄` at shared `ℤ[ζ₇₂]` or dynamically stabilized moduli, and dynamical stabilization of both the modular parameter `τ` via `SL(2, ℤ)`-invariant supergravity potentials and the warped depth `ΔD = 5` and de Sitter horizon depth `D_Λ ≈ 97` via Goldberger-Wise, Casimir, flux, and instanton dynamics.

All calculations live in the zero-dependency deterministic module [code/physics/quark-ckm-and-moduli-stabilization-lab.ts](../code/physics/quark-ckm-and-moduli-stabilization-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/quark-ckm-and-moduli-stabilization-lab.ts](../test/experiment/quark-ckm-and-moduli-stabilization-lab.ts):

```sh
node --experimental-strip-types test/experiment/quark-ckm-and-moduli-stabilization-lab.ts
```

The full run passes all fail-closed invariants (`0` failures) in `~5.3 s`.

---

## Executive Verdict

| Sector / Test | Headline Result | Exact Metrics | Status & Remaining Wall |
| :--- | :--- | :--- | :--- |
| **`2T = SL(2, 3)` Modular Algebra** | Exact double-cover algebra, formal `q^{1/3}`-series, weights `1..11`, and `j(τ)` certified | `||S²+I|| = 3.1 × 10⁻¹⁶`, `q`-series error `1.28 × 10⁻¹⁵`, weights `1..11` max `S, T` error `1.89 × 10⁻¹⁴`, `j(τ)` `SL(2, ℤ)` error `8.05 × 10⁻¹⁵` | **Verified** |
| **Quark Unification (`2T` Weight `11/10`)** | Exact first-quadrant CKM (`δ_CKM = 61.1°–61.4°`, `|V_td| = 0.00937–0.00940`) + 4 mass ratios at `M_GUT = 7.350 × 10¹⁵ GeV` with zero complex coupling phases | `8-obs RMS = 2.18%–2.34%` (`χ² = 3.32–3.85`), `uSpread = 16.5×–52.0×`, `dSpread = 29.6×–38.2×` (`14×–31×` tighter than classic wt-`6/5`'s `4,304×`) | **Partial Closure** (`|Y^{(4)}_{1'}/Y^{(4)}_1| = 28.44×` blocks strict `[0.25, 4]` at `92.97%` RMS and leaves `~4°` `δ_CKM` offset) |
| **Joint 14-Observable Flavor (`6ℓ + 8q`)** | Shared dynamical `τ_q = τ_ℓ = τ_dS(3, 0)` (or native `ℤ[ζ₃₆]` `130°` ray) + `τ_ν` fits all 14 SM flavor observables with 11 real couplings (`DoF = 3`) | **Best (`τ_dS(3,0) + τ_ν`)**: `2.20%` RMS, `χ² = 5.43` (`χ²/DoF = 1.81`), `δ_CP^ℓ = 204.6°`, `Σ m_ν = 61.4 meV`, `δ_CKM = 61.1°` | **Strong Partial Closure** (still needs `τ_ν ≠ τ_ℓ` and splits `L ~ 3` vs `Q ~ 2 ⊕ 1` inside `16_L`) |
| **Dynamical `V_eff(τ)` Near `ω`** | Zero-parameter `H = (j − 1728)^{m/2}` (`m = 1..6`) dynamically stabilizes strictly in the CP-violating interior at `arg(τ − ω_+) ≈ 130.1°` and `|τ − ω_+| ≈ 0.0245 / m` | `m = 2` gives `|τ_dS − ω| = 0.01186` (`Seesaw E2s = 2.25%`) and `m = 3` gives `|τ_dS − ω| = 0.00797` (`Seesaw E2s = 2.05%`, `χ² = 1.68`, bracketing `1/108 = 0.00926`) | **Breakthrough** (dynamically derives both the `~1/108` offset and the `130°` CKM phase ray without hand-picked moduli) |
| **Dynamical `V_eff(τ)` Near `i`** | `(0, n)`, positive `P(j)`, and `h = 2, 4` all pin dead-on `τ = i` (`|τ − i| = 0`). Mixed `(1, n)` slides along `|τ| = 1` as `|τ − i| ≈ 0.31 / √n` | At `(1, 24)`: `|τ_arc − i| = 0.06472` (vs `1/(12√2) = 0.05893`), **zero-hand-picked** `Seesaw E2s = 2.78%` (`χ² = 2.94`, `δ_CP^ℓ = 180.9°`) | **Honest Caveat** (requires large exponent `n = 24`, locks `δ_CP^ℓ ≈ π` on `|τ| = 1`, and still needs two moduli `τ_ℓ ≠ τ_ν`) |
| **Goldberger-Wise `ΔD = 5` and Higgs Stability** | Natural `O(1)` bulk scalar (`m_Φ² L² ∈ [2/3, 3/4]`, `v_UV/v_IR = 3`) locks `D_* = 4.81–5.47` (`Int = 5`), yet its radion (`10¹⁴–10¹⁵ GeV`) sits far above SM `Λ_I ≈ 1.07 × 10¹⁰ GeV` | `ΔD = 5`: `m_rad = 1.04 × 10¹⁵ GeV`, `λ_eff = −0.0055` (**metastable**). **IR Pati-Salam brane (`ΔD = 16`, `m² L² = 1/5`, `v = 5/2`)**: `D_* = 15.94`, `m_rad = 1.11 × 10¹⁰ GeV`, `λ_eff = +0.0140`, `m_H = 125.20 GeV` (**stable**) | **Sharp Split** (`ΔD = 5` is dynamically stabilized with `O(1)` inputs, while absolute Higgs stability requires an IR Pati-Salam brane near `ΔD = 16`) |
| **Horizon Depth `D_Λ ∈ {97, 98}`** | Pure Casimir is monotonic (`0` sign changes), GW does not cancel UV/EW vacuum energy, Bousso-Polchinski (`M₆₄₀`) populates `D = 97..98` without selecting it | `M₉₆` Pati-Salam BPST instanton gives `D_inst = 2π α_GUT⁻¹ / ln(18) = 98.11` (`e^{−283.56} = 7.10 × 10⁻¹²⁴` vs `ρ_Λ / M_{Pl,full}⁴ = 1.15 × 10⁻¹²³`, `1.62×` ratio) | **Genuine Open Problem** (instantonic match is conditional on prior exact UV + EW + QCD CC cancellation and shifts `535.5×` per `±1` in `α_GUT⁻¹`) |

---

## Part 1 Quark and Lepton Unification under `2T = SL(2, 3)`

### Double-Cover Presentation and Modular Covariance Certification

Before testing any Yukawa texture, the laboratory verifies the exact double-cover `2T = SL(2, 3)` representation matrices and modular forms in the `T`-diagonal basis:

- Double-cover generator relations: `||ρ₂(S)² + I₂|| = 3.1 × 10⁻¹⁶`, `||ρ₂(S)⁴ − I₂|| = 6.3 × 10⁻¹⁶`, `||ρ₂(T)³ − I₂|| = 2.5 × 10⁻¹⁶`, and `||(ρ₂(S) ρ₂(T))³ + I₂|| = 3.4 × 10⁻¹⁶`.
- Weight-1 spinorial doublet `Y^{(1)}_2(τ) = (Y₁(τ), Y₂(τ))`: direct formal `q^{1/3}`-series matches the Dedekind `η(τ)` ratio construction to `1.28 × 10⁻¹⁵` relative error, with modular transformation residuals `S = 1.85 × 10⁻¹⁵` and `T = 2.73 × 10⁻¹⁶`.
- Higher-weight ring closure (`weights 1..11`, spanning doublets `2, 2', 2''`, triplets `3`, and singlets `1, 1', 1''`): maximum `S` and `T` covariance error `1.89 × 10⁻¹⁴`.
- Klein invariant `j(τ) = E₄(τ)³ / η(τ)²⁴ = 1728 E₄(τ)³ / (E₄(τ)³ − E₆(τ)²)`: algebraic identity error `2.79 × 10⁻¹³` and `SL(2, ℤ)` invariance error `8.05 × 10⁻¹⁵`.

All quark singular values and right-unitary mixing matrices are extracted via direct complex one-sided Jacobi SVD (`svd3x3RightUnitary`) rather than squaring `M† M`, preserving full machine precision across the `10⁻⁶` `m_u / m_t` hierarchy.

### Running Quark and Georgi-Jarlskog Targets at `M_GUT = 7.350 × 10¹⁵ GeV`

Integrating the coupled `3 × 3` matrix Yukawa RGEs (`Y_u`, `Y_d`, `Y_e`) with two-loop gauge couplings from `M_Z = 91.1876 GeV` up to the warped `ΔD = 5` unification scale `M_GUT = Λ_UV / 18^{5/3} = 7.350 × 10¹⁵ GeV` gives exact scale-consistent flavor targets:

| Scale | `m_u / m_c` | `m_c / m_t` | `m_d / m_s` | `m_s / m_b` | `|V_us|` | `|V_cb|` | `|V_ub|` | `|V_td|` | `J_CKM` | `δ_CKM` | `m_b / m_τ` | `m_μ / m_s` | `m_d / m_e` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `M_Z` (PDG MS-bar) | `0.00200` | `0.00368` | `0.05028` | `0.01874` | `0.22500` | `0.04182` | `0.00369` | `0.00856` | `3.07 × 10⁻⁵` | `65.4°` | `1.6350` | `1.920` | `5.528` |
| **SM at `M_GUT` (`ΔD = 5`)** | **`0.00200`** | **`0.00326`** | **`0.05029`** | **`0.02117`** | **`0.22504`** | **`0.04726`** | **`0.00417`** | **`0.00968`** | **`3.93 × 10⁻⁵`** | **`65.4°`** | **`0.6328`** | **`4.391`** | **`2.418`** |
| MSSM (`tan β = 10`) at `M_GUT` | `0.00200` | `0.00277` | `0.05027` | `0.01739` | `0.22498` | `0.03894` | `0.00344` | `0.00797` | `2.66 × 10⁻⁵` | `65.4°` | `0.7869` | `4.280` | `2.480` |

Crucially, evaluating the CKM fit on the canonical unambiguous basis `(|V_us|, |V_cb|, |V_ub|, δ_CKM)` (with PDG `σ_δ = 2.2°`, alongside `|V_td|` and `J_CKM`) eliminates a subtle second-quadrant trap (`δ ↔ 180° − δ`) where `|J_CKM|` alone can match `3.8 × 10⁻⁵` at `δ = 118.9°` while inflating `|V_td|` by `+36%` to `0.0132`.

### Three Structural Obstructions and the CKM Phase-Angle Law

Direct testing uncovers three sharp algebraic laws governing real-coupling `2T` and `A₄` quark unification near `ω`:

1. **Exact left-boundary CP wall at `τ_ℓ = ω + i / 108`.** Because `Re(τ_ℓ) = −1/2` is fixed by the generalized CP symmetry `CP' = T⁻¹ ∘ CP`, every real-coupling `2T` or `A₄` quark matrix evaluated at `τ_u = τ_d = τ_ℓ` enforces `J_CKM = 0` identically (measured live: `max |J_CKM| = 4.99 × 10⁻¹⁷`). Splitting `τ_u = τ_ℓ` and `τ_d = τ_ν` in a `2T` `2 ⊕ 1` assignment is algebraically forbidden because `k(Q_D) − k(Q_3)` is odd and breaks diagonal `S`-invariance of `V_CKM`. Even in an `A₄` `Q ~ 3` dual-modulus assignment (which preserves independent `SL(2, ℤ)_u × SL(2, ℤ)_d` invariance to `5.2 × 10⁻¹⁴`), evaluating `M_d` at `τ_ν = i + (1 + i)/(12 √2)` destroys the down-quark hierarchy (`m_s / m_b = 0.468`, `997.32%` RMS, `χ² = 606,858`).
2. **Intrinsic `28.44×` triplet norm wall blocking strict `[0.25, 4.0]` `O(1)` couplings.** Near `ω`, every single-Higgs-weight `SL(2, ℤ)`-invariant `2T` quark block combines two independent triplets whose norm ratio is fixed by `|Y^{(4)}_{1'}(τ) / Y^{(4)}_1(τ)| = 28.44×` at `τ_dS(m = 2, n = 0)`. Mixing different Higgs weights (`k(10_H) = 0` and `k(126_H) = 4`) inside the same `2 × 2` block explicitly breaks `SL(2, ℤ)` `S`-invariance by a relative phase `e^{4 i arg(τ)}`. Consequently, hard-clamped `[0.25, 4.0]` real couplings stall at `92.97%` RMS (`p_q = 6`), while allowing the single-sector ratio to match the intrinsic `~20×–40×` triplet ratio immediately drops the 8-observable error to `2.18%–2.48%` RMS.
3. **Exact CKM phase-angle law near `ω_+ = 1/2 + i √3 / 2`.** Near the `ℤ₃` cusp, the `ST` cubic phase of `Y^{(4)}_1 / Y^{(4)}_{1'}` locks the first-quadrant CKM phase tightly to the departure angle `arg(τ − ω_+)`:

$$\delta_{\text{CKM}} \approx 90^\circ - 3\bigl(\arg(\tau - \omega_+) - 120^\circ\bigr)$$

As a result, hand-picked `45°`-diagonal `ℤ[ζ₇₂]` points (`arg = 135°`, `ω_+ + (−1 + i)/(N √2)`) are algebraically pinned to `δ_CKM = 46.2°–47.5°` (`8.5σ` below PDG `65.4°`, `χ² = 66–76`), and pure `ℤ[ω]` `120°` rays sit at `δ_CKM ≈ 91.2°`. By contrast, the **zero-parameter dynamical supergravity minimum `τ_dS(m, 0)` dynamically selects `arg(τ − ω_+) = 130.1°`**, matching the native `ℤ[ζ₃₆] ⊂ ℤ[ζ₇₂]` ray `ω_+ + e^{i 13π/18} / 96` (`130°`) to `0.1°` and landing squarely inside the physical first quadrant at **`δ_CKM = 61.1°–61.4°`** (`~1.9σ` below PDG `65.4° ± 2.2°`).

### Parameter-Tiered Confrontation of Exact Weight-11/10 `2T` Quarks

To eliminate both ad-hoc zero entries and the `4,304×` coupling hierarchy of classic weight-`6/5` `2T` models (`k(Q_D) = 1`, `k(u_D^c) = k(d_D^c) = 5`), the holomorphically exact weight-`11/10` assignment places `Q_D ~ 2` (`k = −1`), `Q_3 ~ 1` (`k = 0`), `u_D^c ~ 2'` (`k = 11`), `d_D^c ~ 2''` (`k = 11`), and `u_3^c, d_3^c ~ 1` (`k = 0`). Row `(3, 1..2)` has modular weight `−1 < 0` and vanishes by holomorphy alone, cutting global coupling spread by `14×–31×` relative to classic weight-`6/5` while preserving `SL(2, ℤ)` observable invariance to `≤ 2.6 × 10⁻¹²`.

| Tier / Benchmark | Moduli `τ_u = τ_d` | `Strict O(1)` / Spread (`u`, `d`, global) | `m_u / m_c` (`0.00200`) | `m_c / m_t` (`0.00326`) | `m_d / m_s` (`0.05029`) | `m_s / m_b` (`0.02117`) | `|V_us|` (`0.22504`) | `|V_cb|` (`0.04726`) | `|V_ub|` (`0.00417`) | `|V_td|` (`0.00968`) | `J_CKM` (`3.93e-5`) | `δ_CKM` (`65.4°`) | 8-Obs RMS (`χ²`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `p_q = 0` (signs `±1`) | `τ_dS(2,0)` | `true` (`1.0×`, `1.0×`, `1.0×`) | `0.00012` | `0.02239` | `0.73226` | `0.13001` | `0.92786` | `0.73024` | `0.00128` | `0.67724` | `3.44e-5` | `8.9°` | `762.74%` (`670,928`) |
| `p_q = 2` (hard `[0.25, 4]`) | `τ_dS(2,0)` | `true` (`4.0×`, `4.0×`, `4.0×`) | `0.00111` | `0.02239` | `0.59141` | `0.14449` | `0.78848` | `0.73170` | `0.00658` | `0.57426` | `3.47e-4` | `12.6°` | `708.25%` (`632,267`) |
| `p_q = 4` (hard `[0.25, 4]`) | `τ_dS(2,0)` | `true` (`14.0×`, `16.0×`, `16.0×`) | `0.00166` | `0.00320` | `0.10655` | `0.05346` | `0.41913` | `0.13310` | `0.00073` | `0.05557` | `3.44e-5` | `70.1°` | `102.07%` (`16,894`) |
| `p_q = 6` (hard `[0.25, 4]`) | `τ_dS(2,0)` | `true` (`16.0×`, `16.0×`, `16.0×`) | `0.00288` | `0.00422` | `0.07294` | `0.05068` | `0.25009` | `0.14268` | `0.00153` | `0.03504` | `4.66e-5` | `62.9°` | `92.97%` (`11,125`) |
| **`p_q = 6` (`DoF = 2`)** | **`τ_dS(2,0)`** | `false` (`39.9×`, `24.0×`, `339.2×`) | **`0.00200`** | **`0.00326`** | **`0.05126`** | **`0.02154`** | **`0.22500`** | **`0.04723`** | **`0.00417`** | **`0.00937`** | **`3.78e-5`** | **`61.1°`** | **`2.48%` (`3.84`)** |
| **`p_q = 7`** | **`τ_dS(2,0)`** | `false` (`34.4×`, `29.6×`, `307.8×`) | **`0.00200`** | **`0.00326`** | **`0.05024`** | **`0.02124`** | **`0.22505`** | **`0.04727`** | **`0.00417`** | **`0.00937`** | **`3.78e-5`** | **`61.1°`** | **`2.34%` (`3.85`)** |
| **`p_q = 7`** | **`τ_dS(3,0)`** | `false` (`52.0×`, `38.2×`, `473.7×`) | **`0.00200`** | **`0.00326`** | **`0.05026`** | **`0.02121`** | **`0.22505`** | **`0.04727`** | **`0.00417`** | **`0.00938`** | **`3.78e-5`** | **`61.1°`** | **`2.30%` (`3.75`)** |
| **`p_q = 7` (tightest)** | **`τ_AdS(1,0)`** | `false` (`16.5×`, `29.6×`, `140.5×`) | **`0.00200`** | **`0.00326`** | **`0.05022`** | **`0.02131`** | **`0.22507`** | **`0.04727`** | **`0.00417`** | **`0.00940`** | **`3.79e-5`** | **`61.4°`** | **`2.18%` (`3.32`)** |
| **`p_q = 7` (`ℤ[ζ₃₆]` `130°`)** | **`ω_+ + e^{i 13π/18}/96`** | `false` (`39.4×`, `29.6×`, `354.7×`) | **`0.00200`** | **`0.00326`** | **`0.05025`** | **`0.02123`** | **`0.22505`** | **`0.04727`** | **`0.00417`** | **`0.00939`** | **`3.78e-5`** | **`61.3°`** | **`2.24%` (`3.54`)** |
| `p_q = 7` (`ℤ[ζ₇₂]` `135°`) | `ω_+ + (−1+i)/(72√2)` | `false` (`29.2×`, `29.6×`, `262.6×`) | `0.00200` | `0.00326` | `0.05009` | `0.02147` | `0.22510` | `0.04727` | `0.00416` | `0.00839` | `3.13e-5` | `46.6°` | `10.15%` (`72.73`) |
| `p_q = 5` (`A₄` dual wall) | `τ_u = τ_ℓ`, `τ_d = τ_ν` | `true` (`4.0×`, `15.4×`, `15.4×`) | `0.02094` | `0.00923` | `0.43217` | `0.46819` | `0.72131` | `0.70552` | `0.00398` | `0.50946` | `9.53e-4` | `106.2°` | `997.32%` (`606,858`) |
| **Pure `ℤ[1/6]` (`0` cont.)** | **`ω_+ + e^{i 13π/18}/96`** | `false` (`39.6×`, `27.7×`, `329.7×`) | **`0.00200`** | **`0.00324`** | **`0.04388`** | **`0.02115`** | **`0.18813`** | **`0.04943`** | **`0.00416`** | **`0.00816`** | **`3.32e-5`** | **`61.2°`** | **`7.87%` (`279.54`)** |
| Control (`wt-6/5`, `p_q = 7`) | `τ_dS(2,0)` | `false` (`481.5×`, `2073.4×`, `4304.3×`) | `0.00200` | `0.00326` | `0.05024` | `0.02124` | `0.22505` | `0.04727` | `0.00417` | `0.00937` | `3.78e-5` | `61.1°` | `2.34%` (`3.85`) |

The pure `ℤ[1/6]` rational coupling vector at `ω_+ + e^{i 13π/18} / 96` (denominators dividing `36`) is `[989/36, −25/36, −38/9, 9/4, 5/36, −1/12, 83/36]`. It preserves all four mass ratios and first-quadrant `δ_CKM = 61.2°` to `7.87%` RMS, while coarse `1/36` rounding on `d_2 = 5/36` and `d_3 = −1/12` pulls `|V_us|` down by `−16.4%` (`0.1881` vs `0.2250`), inflating `χ²` to `279.54`.

### Joint 14-Observable Flavor Unification and Georgi-Jarlskog Audit

Evaluating `Seesaw E2s` (4 real `O(1)` couplings, 6 lepton observables + 2 predictions) and the `2T` weight-`11/10` quark sector (7 real couplings, 8 quark observables) at the **exact same shared modulus `τ_q = τ_ℓ`** yields genuinely overconstrained (`11` real parameters for `14` observables, `DoF = 3`) joint benchmarks:

| Joint Benchmark (`11` Real → `14` Obs, `DoF = 3`) | Shared `τ_q = τ_ℓ` | Neutrino `τ_ν` | Lepton RMS (`χ²`) / `δ_CP^ℓ` / `Σ m_ν` | Quark RMS (`χ²`) / `δ_CKM` | Joint 14-Obs RMS | Joint `χ²` (`χ²/DoF`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **Joint A (Dynamical `m = 2`)** | `τ_dS(2,0) = 0.49236 + 0.87509i` | `i + (1+i)/(12√2)` | `2.25%` (`2.07`) / `205.8°` / `60.8 meV` | `2.34%` (`3.85`) / `61.1°` | `2.30%` | `5.92` (`1.97`) |
| **Joint B (Dynamical `m = 3`, BEST)** | **`τ_dS(3,0) = 0.49488 + 0.87214i`** | **`i + (1+i)/(12√2)`** | **`2.05%` (`1.68`) / `204.6°` / `61.4 meV`** | **`2.30%` (`3.75`) / `61.1°`** | **`2.20%`** | **`5.43` (`1.81`)** |
| **Joint C (ZERO hand-picked moduli)** | **`τ_dS(3,0) = 0.49488 + 0.87214i`** | **`τ_arc(1,24) = 0.06468 + 0.99791i`** | **`2.78%` (`2.94`) / `180.9°` / `61.6 meV`** | **`2.30%` (`3.75`) / `61.1°`** | **`2.52%`** | **`6.69` (`2.23`)** |
| **Joint D (Pure `ℤ[ζ₃₆]` `130°` ray)** | **`ω_+ + e^{i 13π/18}/96`** | **`i + (1+i)/(12√2)`** | **`2.16%` (`1.89`) / `205.3°` / `61.0 meV`** | **`2.24%` (`3.54`) / `61.3°`** | **`2.20%`** | **`5.42` (`1.81`)** |
| Joint E (`ℤ[ζ₇₂]` `135°` diagonal wall) | `ω_+ + (−1+i)/(72√2)` | `i + (1+i)/(12√2)` | `2.43%` (`2.40`) / `206.0°` / `60.6 meV` | `10.15%` (`72.73`) / `46.6°` | `7.84%` | `75.14` (`25.05`) |

On the `Spin(10)` Georgi-Jarlskog `10_H ⊕ 126_H` Clebsch link (`M_d = M_{10} + M_{126}`, `M_e = M_{10} − 3 M_{126}`), the pure minimal asymptotic textbook ratios (`m_b = m_τ`, `m_μ = 3 m_s`, `m_d = 3 m_e`) miss the exact SM `M_GUT` targets (`m_b / m_τ = 0.6328`, `m_μ / m_s = 4.391`, `m_d / m_e = 2.418`, `det(Y_e) / det(Y_d) = 2.870`) by `20%–46%` (and MSSM `tan β = 10` targets `0.7869`, `4.280`, `2.480` by `17%–43%`). Allowing both `10_H` and `126_H` to contribute across all three diagonal rows reproduces all five down/lepton ratios to `0.00%` RMS at `τ_dS(3, 0)` with `O(1)` weights `c_{10} = (0.269, −0.136, 1.000)` and `c_{126} = (0.147, 0.527, −0.127)`, though this uses 5 real ratios for 5 mass targets and is therefore an exact consistency match rather than an overconstrained prediction.

### Honest Remaining Boundaries on Quark Unification

1. **Strict single-`16_L` modular representation mismatch.** `Seesaw E2s` puts `L ~ 3` under `A₄`, whereas the clean quark sector puts `Q ~ 2 ⊕ 1` under `2T`. Unifying both into a single `16_L` multiplet without representation splitting remains unresolved.
2. **Intrinsic `~20×–40×` single-sector coupling spread.** No single-Higgs-weight `SL(2, ℤ)`-invariant `2T` texture near `ω` achieves `< 5%` RMS inside strict `[0.25, 4.0]` because `|Y^{(4)}_{1'} / Y^{(4)}_1| = 28.44×`. Tightening `uSpread` to `16.5×` requires moving outward to `τ_AdS(1, 0)` (`|τ − ω| = 0.02395`).
3. **Structural `~4°` residual on `δ_CKM`.** Along the dynamical SUGRA ray `arg(τ − ω_+) = 130.1°`, first-quadrant `2T` weight-`11/10` predicts `δ_CKM = 61.1°–61.4°` (`|V_td| = 0.00937–0.00940`), sitting `~1.9σ` below PDG `65.4° ± 2.2°` (`|V_td| = 0.00968` at `M_GUT`).

---

## Part 2 Dynamical Moduli and Warped Scale Stabilization

### Exact Analytical `SL(2, ℤ)`-Invariant Moduli Potential `V_eff(τ)`

We implement the exact `N = 1` modular supergravity scalar potential `V(τ) = (2 Im τ)^h |η(τ)|^{4 h} (|D_τ W|² − 3 |W|²)` (`h = 3` canonical Kähler curvature `K = −3 ln(−i(τ − τ̄))`) with `W(τ) = H(τ) / η(τ)⁶` and `H(τ) = (j(τ) − 1728)^{m/2} j(τ)^{n/3} P(j(τ))`, using exact analytical `∂_τ V` gradients (`4.49 × 10⁻¹⁰` agreement against central finite differences) to eliminate cancellation noise on high-exponent `(m, n)` vacua.

| `(m, n)` | Global Minimum `τ_min` | `|τ − ω_+|` | `|τ − i|` | Location Class | `Stable` | `V_min` | Secondary Local Minimum |
| :---: | :---: | :---: | :---: | :--- | :---: | :---: | :--- |
| `(0, 0)` | `0.00000 + 1.23458i` | `0.62115` | `0.23458` | `BOUNDARY_IMAG` | `true` | `−8.93 × 10⁰` | none |
| **`(1, 0)`** | **`0.48444 + 0.88424i`** | **`0.02395`** | `0.49808` | **`INTERIOR_CPV`** | **`true`** | `−1.44 × 10⁴` | none |
| **`(2, 0)`** | **`0.49207 + 0.87539i`** | **`0.01228`** | `0.50760` | **`INTERIOR_CPV`** | **`true`** | `−2.49 × 10⁷` | `τ = i` (`V = 0` Minkowski) |
| **`(3, 0)`** | **`0.49468 + 0.87233i`** | **`0.00825`** | `0.51088` | **`INTERIOR_CPV`** | **`true`** | `−4.30 × 10¹⁰` | `τ = i` (`V = 0` Minkowski) |
| **`(4, 0)`** | **`0.49599 + 0.87078i`** | **`0.00622`** | `0.51255` | **`INTERIOR_CPV`** | **`true`** | `−7.43 × 10¹³` | `τ = i` (`V = 0` Minkowski) |
| **`(5, 0)`** | **`0.49679 + 0.86984i`** | **`0.00499`** | `0.51356` | **`INTERIOR_CPV`** | **`true`** | `−1.28 × 10¹⁷` | `τ = i` (`V = 0` Minkowski) |
| **`(6, 0)`** | **`0.49732 + 0.86921i`** | **`0.00416`** | `0.51423` | **`INTERIOR_CPV`** | **`true`** | `−2.22 × 10²⁰` | `τ = i` (`V = 0` Minkowski) |
| `(0, 1)` | `0.00000 + 1.00000i` | `0.51764` | `0.00000` | `EXACT_I` | `true` | `−1.28 × 10³` | none |
| `(0, 2)` | `0.00000 + 1.00000i` | `0.51764` | `0.00000` | `EXACT_I` | `true` | `−1.84 × 10⁵` | `τ = ω_+` (`V = 0` Minkowski) |
| `(0, 3)` | `0.00000 + 1.00000i` | `0.51764` | `0.00000` | `EXACT_I` | `true` | `−2.65 × 10⁷` | `τ = ω_+` (`V = 0` Minkowski) |
| `(0, 4)` | `0.00000 + 1.00000i` | `0.51764` | `0.00000` | `EXACT_I` | `true` | `−3.82 × 10⁹` | `τ = ω_+` (`V = 0` Minkowski) |
| `(1, 1)` | `0.23776 + 0.97132i` | `0.28259` | `0.23949` | `BOUNDARY_ARC` | `true` | `−7.03 × 10⁵` | none |
| `(2, 1)` | `0.28568 + 0.95832i` | `0.23335` | `0.28871` | `BOUNDARY_ARC` | `true` | `−8.25 × 10⁸` | `τ = i` (`V = 0`) |
| `(1, 2)` | `0.19009 + 0.98177i` | `0.33082` | `0.19096` | `BOUNDARY_ARC` | `true` | `−6.36 × 10⁷` | `τ = ω_+` (`V = 0`) |
| `(2, 2)` | `0.23886 + 0.97105i` | `0.28147` | `0.24061` | `BOUNDARY_ARC` | `true` | `−5.69 × 10¹⁰` | both `τ = i` and `τ = ω_+` (`V = 0`) |

Additional checks confirm that positive rational polynomials `P(j) = 1 + c j / 1728` (`c = 1, 1/2, 1/6`) and higher Kähler curvatures (`h = 2, 4` at `m = 0`) all stay pinned dead-on `τ = i` (`|τ − i| = 0.00000`), while `P(j) = 1 − j / 1728` at `(0, 2)` collapses algebraically onto `(2, 2)` (`BOUNDARY_ARC` at `|τ − i| = 0.24061`) and `(m = 2, n = 0, h = 4)` remains strictly in the CP-violating interior (`0.48866 + 0.87763i`, `|τ − ω_+| = 0.01623`).

### AdS-to-dS Nilpotent Goldstino Uplift and Arc-Slide Bridge to `Seesaw E2s`

Adding a modular-covariant nilpotent Goldstino uplift term `ΔV = α (2 Im τ)^{−k_X} |F_X|²` (preserving exact `SL(2, ℤ)` invariance to `< 10⁻¹¹`, with spontaneous CP-breaking pitchfork threshold `α_{CP,crit} = 0.07505`) lifts both `(2, 0)` and `(3, 0)` to positive metastable de Sitter vacua with huge potential barriers against both collapse to `ω_+` and decompactification (`Im τ → ∞`):

- **`(m = 2, n = 0)` dS vacuum:** `τ_dS = 0.49236 + 0.87509i` (`|τ_dS − ω_+| = 0.01186`), `V_dS = +2.49 × 10¹`, barrier to `ω_+` `= 1.08 × 10³`, barrier to `Im τ = 3` `= 8.74 × 10²⁰`, `λ_min(H) = 7.05 × 10³`. Direct live `Seesaw E2s` evaluation at `τ_dS(2, 0)` yields **`2.25%` RMS (`χ² = 2.07`, `δ_CP^ℓ = 205.8°`, `Σ m_ν = 60.8 meV`)**.
- **`(m = 3, n = 0)` dS vacuum:** `τ_dS = 0.49488 + 0.87214i` (`|τ_dS − ω_+| = 0.00797`, bracketing `1/108 = 0.00926` together with `m = 2`), `V_dS = +4.30 × 10⁴`, barrier to `ω_+` `= 8.44 × 10⁵`, barrier to `Im τ = 3` `= 2.74 × 10²⁹`, `λ_min(H) = 6.23 × 10⁶`. Direct live `Seesaw E2s` evaluation at `τ_dS(3, 0)` yields **`2.05%` RMS (`χ² = 1.68`, `δ_CP^ℓ = 204.6°`, `Σ m_ν = 61.4 meV`)**, improving upon the hand-selected `ω + i / 108` point (`2.26%`, `χ² = 1.98`).

Meanwhile, sliding `(m = 1, n)` along the unit-circle arc `|τ| = 1` monotonically approaches `τ = i` as `|τ_arc − i| ≈ 0.31 / √n`:

| `(1, n)` | `τ_arc` on `|τ| = 1` | `|τ_arc − i|` (target `0.05893`) | `λ_min(H)` | Live `Seesaw E2s` at `(τ_dS(3,0), τ_arc)` | `χ²` | Predicted `δ_CP^ℓ` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `(1, 1)` | `0.23776 + 0.97132i` | `0.23949` | `8.9 × 10⁸` | `71.86%` | `3,029.21` | `180.6°` |
| `(1, 4)` | `0.14568 + 0.98933i` | `0.14607` | `6.4 × 10¹⁵` | `20.47%` | `202.42` | `180.9°` |
| `(1, 8)` | `0.10808 + 0.99414i` | `0.10824` | `4.8 × 10²⁴` | `9.89%` | `38.24` | `181.0°` |
| `(1, 16)` | `0.07848 + 0.99692i` | `0.07855` | `1.6 × 10⁴²` | `4.84%` | `9.07` | `180.9°` |
| **`(1, 24)`** | **`0.06468 + 0.99791i`** | **`0.06472`** | **`4.4 × 10⁵⁹`** | **`2.78%`** | **`2.94`** | **`180.9°`** |

This gives the first completely dynamical, zero-hand-picked-moduli lepton and quark benchmark (`Joint C`, `2.52%` RMS, `χ²/DoF = 2.23`), with three explicit caveats: reaching `|τ − i| ≈ 0.06` demands a large integer exponent `n = 24`, sitting on the unit-circle boundary `|τ| = 1` pins leptonic CP near `δ_CP^ℓ = 180.9°` (losing the `205°` central NuFIT value), and the charged-fermion and neutrino sectors still require two distinct moduli `τ_ℓ ≠ τ_ν`.

### Goldberger-Wise Stabilization of `ΔD = 5` and Live Higgs Vacuum Stability Bridge

Solving the exact two-field Goldberger-Wise + 5D `{3,4,3,4}` warped Casimir effective potential (`V_eff(D, χ)`) with exact Hessian verification (`||∇V|| < 10⁻¹⁰`, `det H > 0`, `Tr H > 0`) and feeding each dynamically computed radion mass `m_rad` directly into the live 2-loop SM + 1-loop `σ`/radion portal RGE (starting from exact PDG `M_Z → M_t` gauge evolution and tracking `min_μ λ(μ)` across the entire run to catch SM metastability above `Λ_I ≈ 1.07 × 10¹⁰ GeV`) reveals a sharp structural split:

| Warped Goldberger-Wise Scenario | `D_*` | Int `ΔD` | IR Scale (GeV) | `m_rad` (GeV) | In `10⁸–10¹¹`? | `λ_eff(m_rad)` | `min_μ λ(μ)` | `m_H` (GeV) | Abs. Stable? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| GUT brane: `m²L² = 5/7`, `v = 3`, `l = 0.2` | `5.07` | **`5`** | `6.85 × 10¹⁵` | `1.04 × 10¹⁵` | `false` | `−0.0055` | `−0.0055` | `125.20` | **`false`** |
| GUT brane: `m²L² = 3/4`, `v = 3`, `l = 0.2` | `4.81` | **`5`** | `8.82 × 10¹⁵` | `1.40 × 10¹⁵` | `false` | `−0.0059` | `−0.0059` | `125.20` | **`false`** |
| GUT brane: `m²L² = 2/3`, `v = 3`, `l = 0.2` | `5.47` | **`5`** | `4.68 × 10¹⁵` | `6.75 × 10¹⁴` | `false` | `−0.0050` | `−0.0050` | `125.20` | **`false`** |
| GUT brane: `m²L² = 5/7`, `v = 3`, `l = 0.05` | `5.07` | **`5`** | `6.85 × 10¹⁵` | `2.61 × 10¹⁴` | `false` | `−0.0038` | `−0.0038` | `125.20` | **`false`** |
| Geodesic warp: `m²L² = 1/2`, `v = 3`, `l = 0.2` | `4.08` | `4` | `6.86 × 10¹⁴` | `7.88 × 10¹³` | `false` | `−0.0022` | `−0.0022` | `125.20` | **`false`** |
| **IR Pati-Salam: `m²L² = 2/9`, `v = 5/2`, `l = 0.2`** | **`14.24`** | **`14`** | **`1.00 × 10¹²`** | **`6.18 × 10¹⁰`** | **`true`** | **`+0.0101`** | **`+0.0101`** | **`125.20`** | **`true`** |
| **IR Pati-Salam: `m²L² = 1/5`, `v = 5/2`, `l = 0.2`** | **`15.94`** | **`16`** | **`1.95 × 10¹¹`** | **`1.11 × 10¹⁰`** | **`true`** | **`+0.0140`** | **`+0.0140`** | **`125.20`** | **`true`** |
| **IR Pati-Salam: `m²L² = 1/6`, `v = 5/2`, `l = 0.2`** | **`19.35`** | **`19`** | **`7.30 × 10⁹`** | **`3.64 × 10⁸`** | **`true`** | **`+0.0232`** | **`+0.0232`** | **`125.20`** | **`true`** |
| **IR Pati-Salam: `m²L² = 1/8`, `v = 2`, `l = 0.1`** | **`18.75`** | **`19`** | **`1.30 × 10¹⁰`** | **`2.64 × 10⁸`** | **`true`** | **`+0.0242`** | **`+0.0242`** | **`125.20`** | **`true`** |

Two sharp physical conclusions follow directly from this table:

1. **Natural `O(1)` stabilization of `ΔD = 5` works cleanly.** An `O(1)` bulk mass `m_Φ² L² ∈ [2/3, 3/4]` and boundary VEV ratio `v_UV / v_IR = 3` dynamically stabilize the GUT brane right at `D_* = 4.81–5.47` (`Int = 5`, `IR scale = 4.68–8.82 × 10¹⁵ GeV`).
2. **A `ΔD = 5` GUT-brane radion does NOT stabilize the Higgs vacuum.** Every natural `ΔD = 5` radion has `m_rad ~ 2.6 × 10¹⁴ – 1.4 × 10¹⁵ GeV ≫ Λ_I ≈ 1.07 × 10¹⁰ GeV`, leaving the electroweak vacuum metastable (`λ_eff = −0.0059` to `−0.0038 < 0`). Lowering a `ΔD = 5` radion to `10¹⁰ GeV` would demand severe backreaction fine-tuning `l_req = 1.92 × 10⁻⁶`. By contrast, stabilizing an intermediate **IR Pati-Salam brane at `ΔD = 16`** (`m_Φ² L² = 1/5`, `v_UV / v_IR = 5/2`, `l = 0.2`, `D_* = 15.94`, `IR scale = 1.95 × 10¹¹ GeV` right at `M_PS = 1.45 × 10¹¹ GeV`) naturally produces **`m_rad = 1.11 × 10¹⁰ GeV`**, placing the portal directly inside the `10⁸–10¹¹ GeV` window with **`m_H = 125.20 GeV`** and strictly positive quartic **`min_μ λ(μ) = +0.0140 > 0`** everywhere below the portal scale.

### Brutally Honest Audit of Horizon Depth Selection `D_Λ ∈ {97, 98}`

Observed de Sitter benchmarks require `D(H_0^{-1} / l_Pl = 18^{D/2}) = 97.21` and `D(S_GH = π (R_dS / l_Pl)² = 18^D) = 97.61`. Testing all four candidate selection mechanisms on `{3,4,3,4}` gives a clear negative verdict on uniqueness:

1. **Pure 5D Casimir potential (`V_Cas ∝ −e^{−4 x} / (1 − e^{−x})⁴`).** Strictly monotonic runaway (`0` derivative sign changes across `D = 1..200`). Pinning `D = 97` against brane tension requires `e^{−97 ln(18)/2} = 1.32 × 10⁻⁶¹` fine-tuning, which is circular.
2. **Goldberger-Wise at `D = 97`.** A mild bulk mass `m_Φ² L² = 0.0198` (`k y = 140.18`) stabilizes an IR Hubble scale `3.21 × 10⁻³⁴ eV ~ H_0`, while `m_Φ² L² = 0.0397` (`k y = 70.09`) stabilizes an IR dark-energy scale `8.83 × 10⁻⁴ eV ~ 2.25 meV`. However, neither cancels the UV Planck-brane tension (`f_4 Λ_UV⁴`) or electroweak/QCD vacuum energy (`cancelsUvAndEwVacuumEnergy = false`).
3. **Bousso-Polchinski flux landscape on `M₆₄₀` (`b₂ = 953`).** With charge unit `q = 1 / √24`, even `J = 256` active fluxes give `log₁₀(ΔΛ / M_Pl⁴) = −65.7` (too coarse). At `J = 128` with horosphere unit `q = 1 / 18`, `log₁₀ N_vac = 122.7` and `log₁₀(ΔΛ / M_Pl⁴) = −124.8`, proving the `{3,4,3,4}` flux grid densely populates `D_Λ ∈ {97, 98}` yet does not uniquely select it over `D = 40` or `D = 200` without an external measure or anthropic filter.
4. **`M₉₆` Pati-Salam BPST instanton / `SU(2)` gaugino condensate.** Using the independent gauge coupling `α_GUT⁻¹ = 45.13` from Pati-Salam unification produces the striking non-circular match:

$$S_{\text{BPST}} = 2 \pi \alpha_{\text{GUT}}^{-1} = 283.56, \qquad D_{\text{inst}} = \frac{S_{\text{BPST}}}{\ln 18} = 98.11$$

$$e^{-S_{\text{BPST}}} = 7.10 \times 10^{-124} \quad \text{vs} \quad \frac{\rho_\Lambda}{M_{\text{Pl,full}}^4} = 1.15 \times 10^{-123} \quad (\text{ratio } 1.62\times)$$

By contrast, SUSY `SU(5)` (`α_GUT⁻¹ = 24.3`) yields `D_inst = 52.82` (`e^{−S} = 4.91 × 10⁻⁶⁷`), missing observation by 57 orders of magnitude. Even so, two severe honest caveats keep `D_Λ ≈ 97` classified as a **genuine open selection problem**: shifting `α_GUT⁻¹` by `±1` changes `e^{−S}` by a factor of `e^{2π} = 535.5×`, and an instanton term of size `e^{−283.56} M_Pl⁴` explains `ρ_Λ` only conditional on a prior exact mechanism cancelling all perturbative UV, electroweak, and QCD vacuum energy contributions.
