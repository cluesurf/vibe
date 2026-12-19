# Two-Step Pati-Salam Global Basin Closure and Naturalness Pareto

This technical report resolves the last open flavor boundary identified in [two-step-ps-rg-u1x-orthoplex-and-q24-spinor.md](./two-step-ps-rg-u1x-orthoplex-and-q24-spinor.md). In that previous audit, the locked `+τ_{1610}` (`W = S (1 + 6u + 10u²) / η⁶` [CP+]) `120_down(1+15)` fit (`p = 14`, `δ_PS = 0`) on the true two-step `SM → G_PS (ΔD = 16) → Spin(10)` RG targets stayed inside the old 1-step SM `C6` basin (`s_d ≈ 0.51`, `α_d = −π/6`), leaving `93%` of its `χ² = 50.91` (`PS5`) in a uniform `~23%` quark-lepton offset (`b/τ = −25.4%`, `μ/s = +27.9%`, `d/e = −19.8%`).

To test whether that offset was an irreducible `Spin(10)` floor or merely a local-valley artifact, we execute a zero-hack, strictly deterministic global multi-start audit across:

1. **All 16 zero-parameter locked global Minkowski vacua** (`±τ_{1610}`, `±τ_{133}`, `±τ_{398}`, `±τ_{122}`, `±τ_{145}`, `±τ_{265}`, `±τ_{146}`, `±τ_{157}`), each independently certified as a strict global `V = 0` minimum across `ℱ` with `SL(2, ℤ) < 10⁻¹²`.
2. **Both zero-ad-hoc canonical linear `U(1)_X` bulk fluxes** `(5, 2, 8)` (`n(X) = 2 + 3 q_X`) and `(5, 3, 7)` (`n(X) = 3 + 2 q_X`), all `36` distinct signed `ℤ[ζ₁₂] ⊂ ℤ[ζ₇₂]` phase classes `(α_d, α_u)` (covering all `144` phase pairs modulo `π`), both orthogonal and collinear `120_H` discrete phases, and multi-branch `s_d ∈ {±0.05, ±0.08, ±0.12, ±0.18, ±0.28}` escape starts with `δ_PS = 0` identically and strict `[0.25, 4.0]` `O(1)` Yukawas.
3. **Both two-step Pati-Salam Higgs field contents** (Mode A minimal `Φ = (1, 2, 2)` and Mode B extended `Φ ⊕ Σ_{15}`), comparing `120_down(1+15)` (`p = 14`, `DoF_17 = 3`, `DoF_15 = +1`), `120(15, 2, 2)` (`p = 14`), and full `120(1+15)` (`p = 16`, `DoF_17 = 1`, `DoF_15 = −1`).
4. **Simultaneous Barbieri-Giudice naturalness Pareto frontiers** (`Δ_BG(m_u/m_c) < 50` AND `Δ_BG(excl. u/c) < 50`) and **discrete radial-shell sensitivity** (`ΔD ∈ {15, 16, 17}` corresponding to `M_PS ∈ {5.105 × 10¹¹, 1.950 × 10¹¹, 7.448 × 10¹⁰ GeV}`).

All code lives in the zero-dependency deterministic TypeScript module [code/physics/two-step-ps-global-basin-closure-lab.ts](../code/physics/two-step-ps-global-basin-closure-lab.ts) and runs with fail-closed mathematical invariant assertions via [test/experiment/two-step-ps-global-basin-closure-lab.ts](../test/experiment/two-step-ps-global-basin-closure-lab.ts):

```sh
node --experimental-strip-types test/experiment/two-step-ps-global-basin-closure-lab.ts
```

Both TypeScript files pass strict `tsc --noEmit --strict --noUncheckedIndexedAccess` with `0` errors, and the complete global audit passes every fail-closed mathematical invariant (`0` failures) in `23.32 s` with zero PRNGs and zero external dependencies.

---

## Executive Verdict

The `PS5` (`χ² = 50.91`) quark-lepton offset was **entirely a local-valley artifact** of staying trapped near `C6`'s `s_d ≈ 0.51, α_d = −π/6` basin. Moving to the smaller-`s_d` branch (`s_d ≈ 0.11–0.19`) and rotating the discrete `ℤ[ζ₁₂]` VEV phases **at the exact same zero-parameter locked global Minkowski vacuum `+τ_{1610}` (`W = S (1 + 6u + 10u²) / η⁶` [CP+])** breaks the two-step `G_PS` flavor wall wide open with `δ_PS = 0` and `p = 14` (`DoF_17 = 3`, `DoF_15 = +1`):

| Benchmark Regime (`δ_PS = 0`, `p = 14`, `DoF_17 = 3`, `DoF_15 = +1`) | Locked Vacuum and Bulk | Discrete `ℤ[ζ₁₂]` Phases | `χ²_17` (`χ²/DoF_17`) | `RMS17%` | `qRMS% / lRMS%` | `b/τ`, `μ/s`, `d/e` | `BG_uc / BG_ex` | `SL(2, ℤ)` | Honest Status |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Mode A Unconstrained (`GA1`)** | `+τ_{1610}`, `(5, 3, 7)` | `α_d=+π/6, α_u=−π/6, 120=(0,+π/2)` | **`2.36` (`0.79`)** | **`2.45%`** | **`2.62% / 0.50%`** | `0.775, 3.85, 2.63` | `141.5 / 41.1` | `6.3 × 10⁻¹³` | **SUB-UNITY `χ²/DoF_17` CLOSURE** (`21.6×` below `PS5`, `b_1 = 0.250` on lower `O(1)` edge) |
| **Mode A Natural (`PA-45`)** | `+τ_{1610}`, `(5, 3, 7)` | `α_d=+π/6, α_u=−π/6, 120=(0,+π/2)` | **`2.80` (`0.93`)** | **`3.03%`** | **`3.27% / 0.79%`** | `0.777, 3.89, 2.59` | **`45.1 / 41.7`** | `4.8 × 10⁻¹³` | **SIMULTANEOUS `χ²/DoF < 1` AND `BG_all < 50`** (`+0.44` `χ²` cost for `3.1×` `BG_uc` drop) |
| **Mode A Same `(5,2,8)` (`PA528-35`)** | `+τ_{1610}`, `(5, 2, 8)` | `α_d=0, α_u=−π/6, 120=(0,+π/2)` | **`12.24` (`4.08`)** | **`4.92%`** | `5.21% / 2.21%` | `0.676, 4.17, 2.86` | **`35.1 / 19.4`** | `2.2 × 10⁻¹³` | **`4.2×` DROP VS `PS5` AT IDENTICAL `(5,2,8)`** (`BG_ex = 19.4 < 20`, `m_1 = −0.250` on edge) |
| **Mode B Unconstrained (`GB1`)** | `+τ_{1610}`, `(5, 2, 8)` | `α_d=−π/2, α_u=+π/3, 120=(0,0)` | **`1.35` (`0.45`)** | **`2.59%`** | **`2.78% / 0.05%`** | `0.763, 3.52, 2.73` | `257.1 / 80.6` | `1.9 × 10⁻¹²` | **SUB-UNITY `χ²/DoF_17` AND `χ²/DoF_15 = 0.85`** (strictly interior `yuk=[0.427, 2.302]`, `5.39×` spread) |
| **Mode B Natural (`PB2-38`)** | `+τ_{1610}`, `(5, 2, 8)` | `α_d=−π/3, α_u=−π/3, 120=(0,+π/2)` | **`9.03` (`3.01`)** | `6.88%` | `8.92% / 1.83%` | `0.728, 3.71, 2.79` | **`40.3 / 45.7`** | `2.3 × 10⁻¹²` | **NATURAL MODE B CLOSURE** (strictly interior `yuk=[0.256, 1.068]`, `4.17×` spread, steeper Pareto cost than Mode A) |
| **Mode A `120(15,2,2)` (`GP1`)** | `−τ_{157}`, `(5, 3, 7)` | `α_d=+π/3, α_u=+π/6, 120=(0,0)` | `11.45` (`3.82`) | `6.73%` | `7.93% / 0.54%` | `0.754, 4.46, 2.73` | `59.8 / 71.7` | `1.5 × 10⁻¹³` | **OUTPERFORMED `4.8×` BY `120_down(1+15)`** at equal `p = 14` |
| **Full `120(1+15)` (`FA-16 / FB-16`)** | `+τ_{1610}`, `(5,3,7)/(5,2,8)` | `u120 = (0, 0)` | `2.31 / 1.18` | `2.38% / 2.44%` | `2.53% / 2.50%` | `0.775 / 0.767` | `149.1 / 262.6` | `≤ 1.9 × 10⁻¹²` | **NEGLIGIBLE GAIN FOR `p = 16`** (`−0.05` / `−0.17` in `χ²`, loses `DoF_15 = +1 → −1`) |

---

## Part 1 Certified Zero-Parameter Locked Global Minkowski Vacua

Every candidate superpotential `W = S (a + b u + c u²) / η⁶` with irreducible small-integer coefficients (`b² < 4ac`, `gcd(a, b, c) = 1`) produces a CP-conjugate pair of strict global `V = 0` Minkowski vacua `∓|Re τ_*| + i Im τ_* ∈ ℱ` with positive-definite 2×2 Hessian (`H_min ≥ 2.97 × 10²`), strictly positive fundamental-domain barrier outside the two root neighborhoods (`domMin ≥ 0.331`), and exact `SL(2, ℤ)` invariance (`≤ 1.93 × 10⁻¹⁴`):

| Vacuum Family | Superpotential `W` | `∓Re(τ_*)` | `Im(τ_*)` | `V(τ_*)` | `H_min` | `domMin` | `SL(2, ℤ)` Err | Global Min |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`±τ_{1610}`** | **`W = S (1 + 6u + 10u²) / η⁶`** | **`∓0.4717722`** | **`1.1178516`** | `2.71 × 10⁻³⁰` | `3.06 × 10²` | `3.46 × 10⁻¹` | `1.86 × 10⁻¹⁴` | **YES** |
| `±τ_{133}` | `W = S (1 + 3u + 3u²) / η⁶` | `∓0.4453766` | `1.1732764` | `7.86 × 10⁻³⁰` | `5.51 × 10²` | `3.47 × 10⁻¹` | `1.87 × 10⁻¹⁴` | **YES** |
| `±τ_{398}` | `W = S (3 + 9u + 8u²) / η⁶` | `∓0.4569652` | `1.1809742` | `6.07 × 10⁻³¹` | `3.05 × 10³` | `2.51 × 10⁰` | `1.88 × 10⁻¹⁴` | **YES** |
| `±τ_{122}` | `W = S (1 + 2u + 2u²) / η⁶` | `∓0.4135322` | `1.1903719` | `3.06 × 10⁻³⁰` | `9.71 × 10²` | `8.74 × 10⁻¹` | `1.93 × 10⁻¹⁴` | **YES** |
| `±τ_{145}` | `W = S (1 + 4u + 5u²) / η⁶` | `∓0.4549200` | `1.1483375` | `7.44 × 10⁻³¹` | `5.02 × 10²` | `8.11 × 10⁻¹` | `1.85 × 10⁻¹⁴` | **YES** |
| `±τ_{265}` | `W = S (2 + 6u + 5u²) / η⁶` | `∓0.4656534` | `1.1852481` | `4.41 × 10⁻³⁰` | `8.60 × 10²` | `9.93 × 10⁻¹` | `1.86 × 10⁻¹⁴` | **YES** |
| `±τ_{146}` | `W = S (1 + 4u + 6u²) / η⁶` | `∓0.4417304` | `1.1373146` | `1.78 × 10⁻³⁰` | `8.66 × 10²` | `3.31 × 10⁻¹` | `1.91 × 10⁻¹⁴` | **YES** |
| `±τ_{157}` | `W = S (1 + 5u + 7u²) / η⁶` | `∓0.4691219` | `1.1338117` | `1.96 × 10⁻³⁰` | `2.97 × 10²` | `5.29 × 10⁻¹` | `1.88 × 10⁻¹⁴` | **YES** |

---

## Part 2 Two-Step `SM → G_PS → Spin(10)` RG Across Discrete Radial Shells

Stepping by `±1` golden-ratio shell (`w = φ⁻²`, `q = φ²`) around the canonical Goldberger-Wise `ΔD = 16` Pati-Salam brane (`M_PS = 1.950 × 10¹¹ GeV`) gives `M_PS ∈ {5.105 × 10¹¹, 1.950 × 10¹¹, 7.448 × 10¹⁰ GeV}`. At `ΔD = 16`, our standalone two-stage RK4 integrator matches `computeTwoStepPatiSalamTargets()` identically (`maxErr = 0.00 × 10⁰`):

| Radial Shell `ΔD` | `M_PS` (GeV) | Mode A `b/τ` | Mode A `μ/s` | Mode A `d/e` | Mode A `α_{2R,2L,4C}^{-1}(M_GUT)` | Mode B `b/τ` | Mode B `μ/s` | Mode B `d/e` | Mode B `|V_cb|` | Mode B `α_{2R,2L,4C}^{-1}(M_GUT)` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `ΔD = 15` | `5.105 × 10¹¹` | `0.7282` | `3.898` | `2.724` | `(43.84, 45.15, 45.01)` | `0.7603` | `3.611` | `2.539` | `0.0412` | `(34.84, 36.35, 35.48)` |
| **`ΔD = 16`** | **`1.950 × 10¹¹`** | **`0.7410`** | **`3.840`** | **`2.765`** | **`(44.88, 45.12, 45.05)`** | **`0.7750`** | **`3.534`** | **`2.555`** | **`0.0406`** | **`(34.92, 35.40, 34.52)`** |
| `ΔD = 17` | `7.448 × 10¹⁰` | `0.7546` | `3.780` | `2.808` | `(45.91, 45.09, 45.09)` | `0.7901` | `3.456` | `2.572` | `0.0401` | `(34.98, 34.44, 33.55)` |

Lower `M_PS` (`ΔD = 17`) starts `G_{422}` running earlier and raises `m_b/m_τ` slightly (`+1.8%` per shell), whereas `ΔD = 16` remains the tightest gauge-unification shell in Mode A (`α_{2R,2L,4C}^{-1}` split `< 0.24`).

---

## Part 3 Global Multi-Start Scan Results

Because every VEV (`s_d`, `r`, `t_{1,d}`, `t_{15,d}`, `t_{15,u}`) is signed real, all `12 × 12 = 144` phase pairs `(α_d, α_u)` in `ℤ[ζ₁₂] ⊂ ℤ[ζ₇₂]` reduce without loss of generality to `6 × 6 = 36` exact classes modulo `π` (`{0, ±π/6, ±π/3, π/2}`). Under CP reflection `τ ↦ −τ̄`, negating all discrete phases leaves every mass ratio and mixing angle invariant while flipping `J_CKM ↦ −J_CKM`, covering all `16` CP-conjugate vacua cleanly. For each of Mode A (`DOWN_1_15`), Mode B (`DOWN_1_15`), and Mode A (`PS15_ONLY`), Stage 1 runs box-constrained Levenberg-Marquardt across `2,304` `(vacuum, bulk, α_d, α_u, 120-phase)` configurations (`3,576` LM runs per `DOWN_1_15` scan including the `10`-branch `s_d ∈ {±0.05, ±0.08, ±0.12, ±0.18, ±0.28}` escape sweep), followed by a `10 × 10` `M_R` grid search and full `17`-observable joint LM convergence (`70` steps on top winners).

### 3A Mode A (`Φ`, `b/τ = 0.7410`, `δ_PS = 0`, `DOWN_1_15`, `p = 14`, `DoF_17 = 3`, `DoF_15 = +1`)

| ID | Vacuum and Bulk | Discrete Phases `ℤ[ζ₁₂]` | `RMS17%` | `χ²_17` | `χ²/D17` | `qRMS%` | `lRMS%` | `δ_CKM` | `b/τ` | `μ/s` | `d/e` | `BG_uc` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`GA1`** | **`+τ_{1610}` `(5,3,7)`** | `α_d=+π/6, α_u=−π/6, 120=(0,+π/2)` | **`2.45`** | **`2.36`** | **`0.79`** | **`2.62`** | **`0.50`** | `66.4°` | `0.775` | `3.85` | `2.63` | `141.5` | **`41.1`** | `6.3 × 10⁻¹³` |
| `GA2` | `+τ_{1610}` `(5,2,8)` | `α_d=0, α_u=−π/6, 120=(0,+π/2)` | `5.70` | `12.55` | `4.18` | `7.08` | `2.24` | `62.3°` | `0.678` | `4.08` | `2.86` | `123.9` | **`19.2`** | `7.0 × 10⁻¹³` |
| `GA3` | `−τ_{265}` `(5,3,7)` | `α_d=+π/3, α_u=+π/6, 120=(0,0)` | `4.57` | `18.60` | `6.20` | `5.07` | `3.94` | `68.1°` | `0.780` | `4.01` | `2.84` | `91.0` | **`32.5`** | `1.2 × 10⁻¹²` |

### 3B Mode B (`Φ ⊕ Σ_{15}`, `b/τ = 0.7750`, `δ_PS = 0`, `DOWN_1_15`, `p = 14`, `DoF_17 = 3`, `DoF_15 = +1`)

| ID | Vacuum and Bulk | Discrete Phases `ℤ[ζ₁₂]` | `RMS17%` | `χ²_17` | `χ²/D17` | `qRMS%` | `lRMS%` | `δ_CKM` | `b/τ` | `μ/s` | `d/e` | `BG_uc` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`GB1`** | **`+τ_{1610}` `(5,2,8)`** | `α_d=−π/2, α_u=+π/3, 120=(0,0)` | **`2.59`** | **`1.35`** | **`0.45`** | **`2.78`** | **`0.05`** | `65.2°` | `0.763` | `3.52` | `2.73` | `257.1` | `80.6` | `1.9 × 10⁻¹²` |
| **`GB2`** | **`+τ_{1610}` `(5,2,8)`** | `α_d=−π/3, α_u=−π/3, 120=(0,+π/2)` | `4.97` | **`4.81`** | `1.60` | `5.92` | **`0.78`** | `64.4°` | `0.747` | `3.62` | `2.83` | `61.4` | `55.9` | `9.6 × 10⁻¹³` |
| `GB3` | `−τ_{157}` `(5,3,7)` | `α_d=+π/3, α_u=+π/6, 120=(0,−π/2)` | **`2.31`** | `5.36` | `1.79` | **`1.40`** | `3.33` | `64.4°` | `0.757` | `3.51` | `2.59` | `313.5` | `55.2` | `7.0 × 10⁻¹³` |
| `GB4` | `−τ_{1610}` `(5,2,8)` | `α_d=−π/3, α_u=+π/2, 120=(0,−π/2)` | `4.63` | `7.32` | `2.44` | `4.84` | `1.55` | `64.8°` | `0.726` | `3.35` | `2.80` | `189.0` | `157.6` | `1.2 × 10⁻¹²` |
| `GB5` | `−τ_{265}` `(5,3,7)` | `α_d=+π/2, α_u=+π/6, 120=(0,−π/2)` | `8.21` | `17.78` | `5.93` | `7.81` | `1.33` | `65.6°` | `0.747` | `3.04` | `3.09` | `333.5` | `39.4` | `1.2 × 10⁻¹²` |
| `GB6` | `−τ_{265}` `(5,3,7)` | `α_d=+π/3, α_u=+π/6, 120=(0,0)` | `4.90` | `17.86` | `5.95` | `4.44` | `3.38` | `70.4°` | `0.686` | `3.78` | `2.56` | `272.6` | `26.2` | `2.5 × 10⁻¹²` |

### 3C Mode A `120(15, 2, 2)` and Full `120(1+15)` Comparisons

- **`120(15, 2, 2)` (`PS15_ONLY`, `p = 14`, `DoF_15 = +1`, `δ_PS = 0`):** Best global hit is `GP1` (`−τ_{157}`, `(5, 3, 7)`, `α_d = +π/3, α_u = +π/6, α_{15,d} = α_{15,u} = 0`): `χ² = 11.45` (`χ²/DoF_17 = 3.82`), `RMS17 = 6.73%`, `qRMS = 7.93%`, `lRMS = 0.54%`, `yuk = [0.469, 2.402]` (`5.12×`), `BG_uc = 59.8`, `BG_ex = 71.7`. Keeping both `(1, 2, 2)` and `(15, 2, 2)` inside `H_d` (`120_down`) beats `120(15, 2, 2)` by `4.8×` in `χ²` at identical parameter count `p = 14`.
- **Full `120(1+15)` (`p = 16`, `DoF_17 = 1`, `DoF_15 = −1`, `δ_PS = 0`):** Activating up-type `120_H` VEVs (`t_{1,u}, t_{15,u}`) shifts Mode A `GA1` only from `2.36 → 2.31` (`FA-16`, `t_{1,u} = 0.004, t_{15,u} = −0.001`) and Mode B `GB1` only from `1.35 → 1.18` (`FB-16`, `t_{1,u} = 0.019, t_{15,u} = −0.005`), confirming that down-aligned `120_down(1+15)` captures nearly all of the antisymmetric `120_H` physics while preserving strict overdetermination (`DoF_15 = +1`).

### 3D Complete Parameters and Individual Residuals of the Four Headline Benchmarks

1. **`GA1` (Mode A Unconstrained, `+τ_{1610}`, `(5, 3, 7)`, `p = 14`, `δ_PS = 0`, `χ² = 2.36`, `RMS17 = 2.45%`, `BG_uc = 141.5`, `BG_ex = 41.1`):**
   - **Parameters `(a_1..a_4, b_1..b_4, s_d, r, t_{1,d}, t_{15,d}, m_1, m_2)`:** `[0.635812, -0.441792, 0.929872, -0.518018, 0.250000, -1.037885, 2.430600, -2.809963, 0.108931, -0.463710, -0.149286, 0.501103, -3.106418, -2.201129]` (`yuk = [0.250, 3.106]`, `12.43×` spread).
   - **Residuals (`17` observables):** `u/c=+2.4%`, `c/t=−0.7%`, `d/s=−4.8%`, `s/b=−4.5%`, `V_us=+0.1%`, `V_cb=+0.8%`, `V_ub=+1.3%`, `δ_CKM=+1.6%`, `e/μ=−0.0%`, `μ/τ=−0.0%`, `r_ν=−0.1%`, `s12=−1.1%`, `s13=+0.0%`, `s23=+0.5%`, `b/τ=+4.6%`, `μ/s=+0.1%`, `d/e=−4.9%` (`δ_PMNS = 292.9°`, `Σm_ν = 59.6 meV`, `m_ββ = 1.02 meV`).
2. **`PA-45` (Mode A Simultaneous Naturalness `BG_all < 50`, `+τ_{1610}`, `(5, 3, 7)`, `p = 14`, `δ_PS = 0`, `χ² = 2.80`, `RMS17 = 3.03%`, `BG_uc = 45.1`, `BG_ex = 41.7`):**
   - **Parameters:** `[0.639372, -0.442607, 0.932258, -0.518130, 0.250005, -1.039889, 2.427996, -2.829328, 0.105713, -0.468118, -0.148837, 0.499853, -3.105964, -2.200500]` (`yuk = [0.250, 3.106]`, `12.42×` spread).
   - **Residuals (`17` observables):** `u/c=−4.7%`, `c/t=−0.5%`, `d/s=−5.1%`, `s/b=−5.8%`, `V_us=+0.1%`, `V_cb=+0.6%`, `V_ub=+1.1%`, `δ_CKM=+1.4%`, `e/μ=+0.0%`, `μ/τ=+0.1%`, `r_ν=−0.1%`, `s12=−1.9%`, `s13=+0.0%`, `s23=+0.4%`, `b/τ=+4.8%`, `μ/s=+1.4%`, `d/e=−6.4%` (`δ_PMNS = 291.9°`, `Σm_ν = 59.6 meV`, `m_ββ = 1.01 meV`).
3. **`GB1` (Mode B Unconstrained, `+τ_{1610}`, `(5, 2, 8)`, `p = 14`, `δ_PS = 0`, `χ² = 1.35`, `RMS17 = 2.59%`, `BG_uc = 257.1`, `BG_ex = 80.6`):**
   - **Parameters:** `[0.854168, -0.481509, 0.998251, -0.845185, 2.302006, -0.755615, 1.361794, -1.298949, 0.174185, 0.353728, 0.154080, 0.300346, -0.426819, -1.213976]` (`yuk = [0.427, 2.302]`, `5.39×` spread, strictly interior).
   - **Residuals (`17` observables):** `u/c=+3.2%`, `c/t=−1.1%`, `d/s=+6.8%`, `s/b=+2.0%`, `V_us=−0.3%`, `V_cb=+0.2%`, `V_ub=−0.2%`, `δ_CKM=−0.4%`, `e/μ=+0.1%`, `μ/τ=+0.1%`, `r_ν=−0.0%`, `s12=+0.0%`, `s13=+0.0%`, `s23=+0.0%`, `b/τ=−1.6%`, `μ/s=−0.3%`, `d/e=+7.1%` (`δ_PMNS = 323.6°`, `Σm_ν = 59.6 meV`, `m_ββ = 2.70 meV`).
4. **`PB2-38` (Mode B Simultaneous Naturalness `BG_all < 50`, `+τ_{1610}`, `(5, 2, 8)`, `p = 14`, `δ_PS = 0`, `χ² = 9.03`, `RMS17 = 6.88%`, `BG_uc = 40.3`, `BG_ex = 45.7`):**
   - **Parameters:** `[0.474334, -0.256435, 0.527763, -0.257250, 0.473625, -0.453306, 1.068499, -1.061985, 0.527095, -0.444907, 0.118472, 0.125128, -0.278925, -0.992895]` (`yuk = [0.256, 1.068]`, `4.17×` spread, strictly interior).
   - **Residuals (`17` observables):** `u/c=+20.1%`, `c/t=+0.3%`, `d/s=+14.9%`, `s/b=+1.3%`, `V_us=−0.8%`, `V_cb=+0.2%`, `V_ub=+2.3%`, `δ_CKM=+1.4%`, `e/μ=+0.1%`, `μ/τ=+0.0%`, `r_ν=−0.6%`, `s12=−1.5%`, `s13=−1.1%`, `s23=+4.0%`, `b/τ=−6.1%`, `μ/s=+5.1%`, `d/e=+9.2%` (`δ_PMNS = 26.6°`, `Σm_ν = 61.1 meV`, `m_ββ = 2.80 meV`).

---

## Part 4 Simultaneous Naturalness Pareto Frontiers

All four Pareto curves below compute the exact full `17 × 14` Barbieri-Giudice matrix (`BG_uc`, `BG_ex`, and the exact worst excluded observable-parameter pair) at every cap:

| Basin and Target | Point | `χ²_17` | `χ²/DoF_17` | `RMS17%` | `qRMS%` | `lRMS%` | `BG_uc` | `BG_ex` | Worst Excl. Obs |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Mode A Winner** `+τ_{1610}` `(5,3,7)` | `PA-U` (unconstrained) | **`2.36`** | **`0.79`** | **`2.45%`** | `2.62%` | `0.50%` | `141.5` | `41.1` | `r_ν [m_2]` |
| | `PA-90` | `2.53` | `0.84` | `2.65%` | `2.72%` | `0.70%` | `90.3` | `41.5` | `r_ν [m_2]` |
| | `PA-60` | `2.71` | `0.90` | `2.88%` | `3.03%` | `0.77%` | `60.1` | `41.6` | `r_ν [m_2]` |
| | **`PA-45`** | **`2.80`** | **`0.93`** | **`3.03%`** | **`3.27%`** | **`0.79%`** | **`45.1`** | **`41.7`** | `r_ν [m_2]` |
| | **`PA-38`** | **`2.95`** | **`0.98`** | **`3.19%`** | `3.59%` | `0.82%` | **`38.1`** | **`41.1`** | `r_ν [m_2]` |
| | `PA-30` | `5.23` | `1.74` | `4.34%` | `5.48%` | `1.77%` | **`30.1`** | **`38.8`** | `r_ν [m_2]` |
| **Mode A `(5,2,8)`** `+τ_{1610}` `(5,2,8)` | `PA528-U` | `12.55` | `4.18` | `5.70%` | `7.08%` | `2.24%` | `123.9` | `19.2` | `r_ν [m_2]` |
| | `PA528-60` | `12.08` | `4.03` | `4.89%` | `5.25%` | `2.16%` | `60.2` | `19.4` | `r_ν [m_2]` |
| | **`PA528-45`** | **`12.17`** | `4.06` | **`4.91%`** | `5.21%` | `2.21%` | **`45.1`** | **`19.4`** | `r_ν [m_2]` |
| | **`PA528-35`** | **`12.24`** | `4.08` | **`4.92%`** | `5.21%` | `2.21%` | **`35.1`** | **`19.4`** | `r_ν [m_2]` |
| **Mode B Winner** `+τ_{1610}` `(5,2,8)` (`GB1`) | `PB-U` | **`1.35`** | **`0.45`** | **`2.59%`** | `2.78%` | `0.05%` | `257.1` | `80.6` | `d/e [a_2]` |
| | `PB-90` | `5.96` | `1.99` | `6.15%` | `7.44%` | `0.72%` | `91.0` | `73.2` | `d/e [a_2]` |
| | `PB-60` | `7.42` | `2.47` | `6.48%` | `7.27%` | `0.99%` | `60.3` | `65.9` | `d/e [a_2]` |
| | `PB-45` | `13.43` | `4.48` | `8.03%` | `8.37%` | `1.03%` | `44.2` | `51.9` | `d/e [a_3]` |
| | `PB-38` | `17.43` | `5.81` | `8.53%` | `8.86%` | `1.13%` | **`26.1`** | **`44.6`** | `d/e [a_3]` |
| **Mode B Natural** `+τ_{1610}` `(5,2,8)` (`GB2`) | `PB2-U` | `4.81` | `1.60` | `4.97%` | `5.92%` | `0.78%` | `61.4` | `55.9` | `d/e [b_2]` |
| | `PB2-55` | `4.72` | `1.57` | `4.97%` | `6.05%` | `0.69%` | `55.2` | `55.0` | `d/e [b_2]` |
| | `PB2-45` | `5.70` | `1.90` | `5.45%` | `6.81%` | `1.07%` | `44.3` | `50.3` | `d/e [b_2]` |
| | **`PB2-38`** | **`9.03`** | **`3.01`** | `6.88%` | `8.92%` | `1.83%` | **`40.3`** | **`45.7`** | `d/e [b_2]` |
| | `PB2-30` | `21.39` | `7.13` | `10.50%` | `14.21%` | `3.02%` | `35.0` | `37.4` | `d/e [b_2]` |

The contrast between the two Pareto frontiers is sharp and structurally informative:
- On **Mode A (`+τ_{1610}`, `(5, 3, 7)`)**, the Pareto curve is almost completely flat from `BG_uc = 141.5` down to `BG_uc = 38.1` (`χ²: 2.36 → 2.95`, keeping `χ²/DoF_17 < 1.0` the entire way) before steepening below `BG_uc ≈ 30`.
- On **Mode B (`+τ_{1610}`, `(5, 2, 8)`)**, the `1.35` minimum (`GB1`) sits in a noticeably sharper `d/e` valley (`BG_ex = 80.6`), pushing `χ²` up to `17.43` when both `BG_uc` and `BG_ex` are forced under `50`, while the neighboring `GB2` basin achieves `BG_all = 45.7 < 50` at `χ² = 9.03` (`χ² = 5.70` at `BG_ex = 50.3`).

---

## Part 5 Discrete `M_PS` Radial Shell Sensitivity (`ΔD = 15, 16, 17`)

Both the Mode A (`+τ_{1610}`, `(5, 3, 7)`) and Mode B (`+τ_{1610}`, `(5, 2, 8)`) closures remain completely stable across `±1` discrete radial shell around the Goldberger-Wise `ΔD = 16` Pati-Salam brane (`δ_PS = 0`, `p = 14`, `DoF_15 = +1`):

| ID | RG Mode and Shell | `M_PS` (GeV) | Naturalness | `RMS17%` | `χ²_17` | `χ²/DoF_17` | `qRMS%` | `lRMS%` | `b/τ` | `μ/s` | `d/e` | `BG_uc` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SA-D15` | Mode A, `ΔD = 15` | `5.105 × 10¹¹` | unconstrained | `2.58` | `3.07` | `1.02` | `2.63` | `0.59` | `0.775` | `3.84` | `2.63` | `140.4` | `41.3` | `7.3 × 10⁻¹³` |
| **`SA-D16`** | **Mode A, `ΔD = 16`** | **`1.950 × 10¹¹`** | unconstrained | **`2.45`** | **`2.36`** | **`0.79`** | `2.62` | `0.50` | `0.775` | `3.84` | `2.63` | `141.8` | `41.1` | `6.2 × 10⁻¹³` |
| `SA-D17` | Mode A, `ΔD = 17` | `7.448 × 10¹⁰` | unconstrained | `2.49` | **`2.05`** | **`0.68`** | `2.60` | `0.40` | `0.775` | `3.85` | `2.63` | `146.5` | `40.9` | `1.2 × 10⁻¹²` |
| `SA-D15N` | Mode A, `ΔD = 15` | `5.105 × 10¹¹` | `BG ≤ 45` | `3.18` | `3.52` | `1.17` | `3.51` | `0.85` | `0.777` | `3.88` | `2.59` | **`45.1`** | **`41.9`** | `8.7 × 10⁻¹³` |
| **`SA-D16N`** | **Mode A, `ΔD = 16`** | **`1.950 × 10¹¹`** | **`BG ≤ 45`** | **`3.21`** | **`2.86`** | **`0.95`** | `3.63` | `0.73` | `0.776` | `3.89` | `2.58` | **`45.1`** | **`41.9`** | `1.1 × 10⁻¹²` |
| `SA-D17N` | Mode A, `ΔD = 17` | `7.448 × 10¹⁰` | `BG ≤ 45` | `3.54` | **`2.69`** | **`0.90`** | `4.09` | `0.66` | `0.776` | `3.88` | `2.59` | **`43.6`** | **`41.8`** | `2.7 × 10⁻¹³` |
| `SB-D15` | Mode B, `ΔD = 15` | `5.105 × 10¹¹` | unconstrained | `2.79` | `1.55` | `0.52` | `2.95` | `0.12` | `0.749` | `3.60` | `2.74` | `247.0` | `80.4` | `8.7 × 10⁻¹³` |
| **`SB-D16`** | **Mode B, `ΔD = 16`** | **`1.950 × 10¹¹`** | unconstrained | **`2.59`** | **`1.35`** | **`0.45`** | `2.78` | `0.05` | `0.763` | `3.52` | `2.73` | `257.1` | `80.6` | `7.7 × 10⁻¹³` |
| `SB-D17` | Mode B, `ΔD = 17` | `7.448 × 10¹⁰` | unconstrained | `2.51` | `1.40` | `0.47` | `2.75` | `0.11` | `0.778` | `3.45` | `2.74` | `262.7` | `75.8` | `1.5 × 10⁻¹²` |

---

## Honest Boundaries and Open Structural Questions

1. **Lower `O(1)` Box Edge in Mode A `GA1`/`PA-45`:** While strictly satisfying `O(1)` (`[0.25, 4.0]`), `b_1 = 0.250000` sits at the lower boundary in `GA1` and `PA-45` (`yuk = [0.250, 3.106]`, `12.42×` spread), though `SA-D15N` (`b_1 = 0.255`) stays strictly interior. By contrast, Mode B `GB1` (`[0.427, 2.302]`, `5.39×`) and natural `PB2-38` (`[0.256, 1.068]`, `4.17×`) stay strictly interior with compact Yukawa spreads.
2. **Mode A vs Mode B Naturalness Tradeoff:** Mode A `(5, 3, 7)` simultaneously satisfies `χ²/DoF_17 = 0.93 < 1.0`, `RMS17 = 3.03%`, and `BG_all = 45.1 < 50`, whereas Mode B `(5, 2, 8)` achieves a slightly lower unconstrained `χ² = 1.35` (`χ²/DoF_17 = 0.45`) but pays a steeper naturalness penalty (`χ² = 9.03` on `PB2-38`, `17.43` on `PB-38`) when forcing both `BG_uc` and `BG_ex` below `50`.
3. **Discrete UV-Brane Selections Remain Discrete Inputs:** Although every continuous modulus (`Re τ, Im τ`), continuous VEV phase, ad-hoc bulk exponent, and Pati-Salam threshold (`δ_PS = 0`) is eliminated, the choice of flux integer polynomial `1 + 6u + 10u²` (and its CP+ vacuum branch), the choice between canonical linear `U(1)_X` fluxes `(5, 3, 7)` and `(5, 2, 8)`, and the discrete `ℤ[ζ₁₂]` VEV phases remain discrete vacuum selections, and the linear `U(1)_X` bulk profile still requires UV-brane `U(1)_X` flux breaking distinct from the intermediate `G_{422}` gauge running.
