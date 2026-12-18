# Wall-Breakers Audit for Shared `Spin(10)` Yukawas and Warped Golden-Ratio Clockwork

This technical audit attacks the two sharpest remaining theoretical walls left open in [single-modulus-unified-16-flavor.md](./single-modulus-unified-16-flavor.md) and [cc-sequestering-and-nonabelian-d4-window.md](./cc-sequestering-and-nonabelian-d4-window.md). First, it systematically tests four zero-hack remedies for Wall A: the `49%–81%` obstruction on all 17 observables of the shared `Spin(10)` `10_H ⊕ 126_H` Yukawa system and the `Δ_BG ≈ 2,031–2,808` fine-tuning spike on `m_u / m_c`. Second, it builds and audits Wall C: the exact `{3, 3, 3, 4, 3}` discrete radial warped golden-ratio clockwork (`q = φ²`, `K = ΔD + 1`) against full `K × K` Jacobi diagonalization, coupled Friedmann plus Klein-Gordon cosmology, a closed-form 5D bulk-running gauge-instanton protection theorem, live multi-harmonic RK4 integration, and every competing formulation of the axion Weak Gravity Conjecture.

All calculations live in the zero-dependency deterministic TypeScript module [code/physics/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts](../code/physics/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts](../test/experiment/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts):

```sh
node --experimental-strip-types test/experiment/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts
```

The entire laboratory passes strict TypeScript typechecking (`0` errors) and every fail-closed mathematical invariant (`0` failures) in `~59.5 s` with zero external packages and zero PRNGs.

---

## Executive Verdict

| Wall and Mechanism Tested | Headline Result | Exact Verified Numbers | Honest Status and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Wall A1: Distinct `126_H (k = 0)` vs `126_H̄ (k_R = −2, M_{R,33} = 0)` with Real `r`** | Separating `M_R` (`k_R = −2`) from `Y_{126}` (`k = 0`) at `n = 0` rescues neutrino mixing scale, yet real `r` at `n = 0` remains severely obstructed across SM and MSSM | `RMS17 = 46.5%–69.8%`, `χ² = 593–2,473`, `SL(2, ℤ) ≤ 5.3 × 10⁻¹²` across locked `τ_M`, locked `τ_dS`, and free `τ_*` | **OBSTRUCTED ALONE** (proves `k_R = −2` alone does not break the 17-obs shared `Spin(10)` wall at `n = 0`) |
| **Wall A2a/A2b: Modular Phase Audit, Complex Higgs Mixing `r ∈ ℂ`, and `+ 120_H` at `n = 0`** | Raw `arg(E_4)` and `arg(Y^{(2)}_{3,1}/Y^{(2)}_{3,2})` break `S`-invariance by `1.18–1.20 rad`, whereas `arg(j)`, `ℤ[ζ₇₂]` phases, and `E_4 Y_{126}^{(k=-4)}` are exact `SL(2, ℤ)` invariants (`10⁻¹⁴`). At `n = 0`, complex `r`, two VEV phases, and Type-I+II still stay obstructed for pure `10_H ⊕ 126_H` | `10_H + 126_H` at `n = 0`: `36.7%–69.2%` RMS (`χ² = 855–3,058`). Single `126_H (k = −4) × E_4`: `73.0%–750%`. Adding `120_H` at locked `τ_M`: `26.3%` (`χ² = 452.6`, unconstrained `p = 16`) and `38.9%` (`O(1)`, `p = 17`) | **OBSTRUCTED ALONE AT `n = 0`** (the `M_{22} ≈ 58 ≫ M_{33} = 1` inverted block at `n = 0` forces `Y_u, Y_d, Y_e` to cancel `O(1)` triplets down to `10⁻⁵` inside a single shared `2 × 2` block) |
| **Wall A3a: Golden-Ratio Bulk Warp `w = φ⁻²` Alone (Real Couplings, 14-Obs)** | Putting `10_D` on the UV brane (`n_{10_D} = 5 = ΔD`, `w^{2n} = φ⁻²⁰`) and `5̄_D` in the mid-bulk (`n_{5̄_D} = 2..3`) crushes `Δ_BG(m_u / m_c)` by `50×–1,000×` while keeping strict `[0.25, 4.0]` `O(1)` couplings | `BG_u/c` drops from `2,508.1` (`n = 0`) down to `2.4–46.1` (`BG_ex = 2.5–9.5`, `SL(2, ℤ) ≤ 1.4 × 10⁻¹³`). Unsplit `16_D` (`n = 1..4`) fails at `157%–830%` RMS and at `n = 5` kills `M_ν` | **SHARP TRADE-OFF ALONE** (strictly real couplings on the single weight-`5` doublet `Y^{(5)}_2` force `M_{u,3,12} ∥ M_{d,3,12}`, collapsing `δ_CKM` to `6.5°–13.1°` and `qRMS` to `46%–134%`) |
| **Wall A Breakthrough Synergy (`A1 + A2 + A3`): `SU(5)`-Split `(5, 3, 3)` / `(5, 2, 2)` + `k_R = −2` + `ℤ[ζ₇₂]` or Spontaneous VEV Phases on Pure `10_H ⊕ 126_H`** | Combining `SU(5)`-split golden-ratio bulk localization with `k_R = −2` and complex `10_H ⊕ 126_H` Higgs VEV phases gives `M_{u,3,12}` and `M_{d,3,12}` a nonzero relative phase, **simultaneously breaking the 17-obs wall and crushing `Δ_BG(m_u / m_c)`** | **`A3-17-3` (MSSM, ZERO free phases `(+π/2, −π/6) ∈ ℤ[ζ₇₂]`, `p = 14`, `DoF_17 = 3`, `DoF_15 = 1`, strict `O(1)` `7.04×`):** **`8.70%` RMS**, `χ² = 62.9`, `qRMS = 8.43%`, `lRMS = 9.73%`, `δ_CKM = 64.3°`, `|V_td| = 0.00837`, `b/τ = 0.780`, `μ/s = 3.76`, `d/e = 2.43`, `BG_ex = 36`, `SL(2, ℤ) = 7.0 × 10⁻¹³`. **`A3-17-9` (pure SM, `(5, 2, 2)`, 2 VEV phases, `p = 16`, strict `O(1)` `8.17×`):** **`χ² = 44.6`** (`13.92%` RMS, `lRMS = 3.42%`, `δ_CP^ℓ = 263.7°`), **`BG_u/c = 24`, `BG_ex = 28`** (`105×` tuning drop) | **MAJOR WALL-BREAKER WITH TWO OPEN BOUNDARIES** (1. Best solutions sit at free `τ_* = −0.4523 + 1.1862i` and `−0.4950 + 1.1168i`, while locked `τ_AdS_B` gives `31.1%–37.9%` and locked `τ_M` gives `86.3%`, requiring a zero-parameter interior vacuum near `−0.45 + 1.19i`. 2. Residual `χ² = 44.6–62.9` shows `O(10%)` finite-threshold or `120_H` room remains, and `p = 16` exceeds the `15` algebraically independent observables unless phases are discrete `ℤ[ζ₇₂]` as in `A3-17-3`) |
| **Wall C1 and C2: Exact `{3, 3, 3, 4, 3}` Golden-Ratio Warped Clockwork (`q = φ²`, `ΔD = 5, 6`) and RK4 Cosmology** | Exact `K × K` Jacobi diagonalization verifies zero-mode `f_eff = N_0 q^{K−1} f_WGC`, mass gap `m_1 > (q − 1) m = φ m`, and `2π`-periodic warped phase-lattice equivalence. Bare `M₉₆` (`α_GUT⁻¹ = 45.13`) bridges DESI 2024 thawing (`ΔD = 5`) to Planck-like slow roll (`ΔD = 6`) | `ΔD = 5 (K = 6)`: `q⁵ = φ¹⁰ = 122.99`, `N_0 = 1.0820`, `f_eff = 0.4693 M_Pl,red`, `(w_0, w_a) = (−0.7722, −0.3725)` (DESI band), `99.992%` survival at `100 t₀`. **`ΔD = 6 (K = 7)`**: `q⁶ = φ¹² = 322.00`, **`f_eff = 1.2287 M_Pl,red`**, `Ω_φ(0) = 0.6758`, `Ω_CMB = 1.23 × 10⁻⁹`, `w(0) = −0.9712`, `99.994%` survival. All Jacobi/gear residuals `≤ 8.6 × 10⁻¹⁶` | **EXACT MECHANISM CLOSED** (with explicit compact-periodicity caveat: uniform site `f_UV` uses compact integer `q ∈ {2, 3}` or linear-dilaton clockwork, whereas pure `AdS_5` warps the local kinetic scale across shells) |
| **Wall C3–C6: Competing UV Instantons, 5D Bulk-Running Protection Theorem, and Sublattice WGC Audit** | Exact closed-form bulk-running protection theorem proves `R_wiggle^{gauge}(j) = q^{(b_GUT + 2)(K − 1 − j)}` (safe iff `b_GUT < −2`). Live multi-harmonic RK4 locates exact trapping vs slow-roll boundaries for gravitational wormholes | **Case 1 (`S_UV = S_IR = 283.56`):** `R_curv = 1.04 × 10⁵`, `F_slope = 322` → **TRAPPED** (`w = −1.0000`, `|ΔΩ| = 0.232`). **Case 2 (5D bulk `Spin(10)` gauge, `b_GUT = −25`):** `R_wiggle(0) = 8.57 × 10⁻⁴⁹` (`ΔD = 5`) and `2.09 × 10⁻⁵⁸` (`ΔD = 6`), `|Δw| = 4.5 × 10⁻¹²` (**COMPLETELY KILLED**). **Case 3 (gravitational wormhole):** trapping boundary `S_UV = 289.33`, `< 1%` curvature at `S_grav ≥ 299.71` (`f_eff = 1.1625`), and `S_grav = 305` gives `R_curv = 5.06 × 10⁻⁵`, `f_eff = 1.1423 M_Pl,red`, `|Δw| = 8.78 × 10⁻¹⁰` | **SHARP QUANTUM-GRAVITY BOUNDARY** (UV gauge wiggles are completely killed by asymptotic freedom, gravitational wormholes are killed by a `7%` UV-action shift `283.6 → 305` satisfying site-by-site, zero-mode sublattice, and `ΔD = 7` convex-hull WGC with `Λ_sp = 125 × M_GUT`, **yet the strong single-dominant-instanton WGC `S_IR f_eff ≤ M_Pl,red` is EXPLICITLY VIOLATED by `323.9×`**) |

---

## Part 0 Anchors, Global Interior Vacua, and Modular Phase `SL(2, ℤ)` Audit

Two-loop gauge plus one-loop matrix Yukawa RK4 running from `M_Z = 91.1876 GeV` to `M_GUT = 7.35018 × 10¹⁵ GeV` in the unambiguous PDG first-quadrant CKM convention (`δ_CKM = 65.40°`, `J_CKM > 0`) establishes the exact `M_GUT` target anchors:

- **SM at `M_GUT` (`7.35 × 10¹⁵ GeV`):** `m_b / m_τ = 0.6328`, `m_μ / m_s = 4.391`, `m_d / m_e = 2.418`, `δ_CKM = 65.40°`, `|V_td| = 0.00968`.
- **MSSM (`tan β = 10`) at `M_GUT`:** `m_b / m_τ = 0.7869`, `m_μ / m_s = 4.280`, `m_d / m_e = 2.480`, `δ_CKM = 65.40°`, `|V_td| = 0.00797`.

All three zero-continuous-parameter global interior vacua on the physical `J_CKM > 0` branch (`Re(τ) < 0`) are re-certified to `< 10⁻¹²` `SL(2, ℤ)` potential invariance:

- Global Minkowski stabilizer (`W = S (1 + 4 u²) / η⁶`): `τ_M = −0.342195 + 1.126048i` with `j(τ_M) = 0.0000 + 864.0000i` (`< 10⁻¹²` Newton residual).
- Global uplifted SUGRA vacuum (`H = (j − 1728)^{1/2} j^{1/3} (1 + 6 u²)`): `τ_dS = −0.387615 + 1.031327i` with `j(τ_dS) = 27.66 + 274.42i`.
- Global SUGRA AdS vacuum (`H = (j − 1728)^{1/2} j^{2/3} (1 + 2 u + 4 u²)`): `τ_AdS,B = −0.421484 + 1.090076i`.

Before testing zero-free-phase modular Higgs mixing, we audit which candidate phases respect `SL(2, ℤ)`:

| Candidate Phase or Modular Coupling | `S: τ ↦ −1/τ` Error | `T: τ ↦ τ + 1` Error | Verdict |
| :--- | :---: | :---: | :--- |
| Raw `arg(E_4(τ))` (`Y^{(4)}_1`, weight `4`) | `1.180 rad` | `0` | **ILLEGAL** (weight-`4` automorphy factor `τ⁴` shifts phase under `S`) |
| Raw `arg(Y^{(2)}_{3,1}(τ) / Y^{(2)}_{3,2}(τ))` | `1.200 rad` | `≠ 0` | **ILLEGAL** (`ρ₃(S)` rotates triplet components) |
| **`arg(j(τ))`** (weight `0`, exact `SL(2, ℤ)` invariant) | **`1.0 × 10⁻¹⁴ rad`** | **`1.0 × 10⁻¹⁴ rad`** | **EXACT `SL(2, ℤ)` INVARIANT** (`+π/2` at `τ_M`, `+84.2°` at `τ_dS`) |
| **Discrete cyclotomic `ℤ[ζ₇₂]` roots of unity** | **`0`** | **`0`** | **EXACT `SL(2, ℤ)` INVARIANT** (constant spontaneous discrete phase) |
| **Weight-compensated `E_4(τ) · Y_{126}^{(k=-4)}(τ)`** | **`1.3 × 10⁻¹⁴`** | **`1.4 × 10⁻¹⁴`** | **EXACT `SL(2, ℤ)` COVARIANT** (weight `+4` cancels `k_H = −4` identically) |

Every shared `Spin(10)` model also distinguishes the 17 reported observables (`8q + 6ℓ + m_b/m_τ, m_μ/m_s, m_d/m_e`, preserving direct continuity with [single-modulus-unified-16-flavor.md](./single-modulus-unified-16-flavor.md)) from the **15 algebraically independent observables**, because `m_μ / m_s = (m_μ / m_τ) / ((m_b / m_τ)(m_s / m_b))` and `m_d / m_e = (m_d / m_s) / ((m_μ / m_s)(m_e / m_μ))`. Both `DoF_17 = 17 − p` and `DoF_15 = 15 − p` are tracked in every table below.

---

## Part 1 Wall A: 17-Observable Shared `Spin(10)` `10_H ⊕ 126_H` and `Δ_BG` Fine-Tuning

Factorizing the Higgs doublet mixing VEV ratios `s_d = v^d_{126} / v^d_{10}` and `r = (v^u_{126} / v^u_{10}) / (v^d_{126} / v^d_{10})` (`s_u = r s_d`) keeps the exact same parameter count while enforcing strict `[0.25, 4.0]` `O(1)` bounds cleanly on the dimensionless Yukawa matrices `Y^{(10)}` and `Y^{(126)}` (normalized to `a_{33} = b_{33} = 1`):

$$Y_d = Y^{(10)} + s_d e^{i \alpha_d} Y^{(126)}, \qquad Y_e = Y^{(10)\top} - 3 s_d e^{i \alpha_d} Y^{(126)\top},$$
$$Y_u = Y^{(10)} + s_u e^{i \alpha_u} Y^{(126)}, \qquad Y_D = Y^{(10)} - 3 s_u e^{i \alpha_u} Y^{(126)}.$$

### Fix A1: Distinct `126_H (k = 0)` vs `126_H̄ (k_R = −2, M_{R,33} = 0)` with Strictly Real `r`

Freeing `M_R` to carry its exact holomorphic weight `k_R = −2` (enforcing `M_{R,33} = 0`) while holding `r ∈ ℝ` and `n = 0` fails across both SM and MSSM `M_GUT` targets, whether `τ` is locked or free and whether Yukawas are constrained to `[0.25, 4.0]` or unconstrained:

| ID / Model (`n = 0`, `k_R = −2`, real `r`) | `p (D₁₇/D₁₅)` | `O(1)` | `RMS17%` | `χ²` | `qRMS%` | `lRMS%` | `δ_CKM` | `|V_td|` | `b/τ` | `μ/s` | `d/e` | `BG_u/c` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `A1-1` SM, locked `τ_M` | `12 (5/3)` | yes | `51.41` | `1,175.4` | `56.39` | `42.19` | `64.7°` | `0.00873` | `0.523` | `2.68` | `0.39` | `4,262` | `1,356` | `3.0 × 10⁻¹²` |
| `A1-2` SM, locked `τ_dS` | `12 (5/3)` | yes | `64.50` | `2,126.1` | `80.81` | `40.28` | `46.1°` | `0.00367` | `0.858` | `2.87` | `0.50` | `317` | `1,899` | `2.6 × 10⁻¹²` |
| `A1-3` SM, free `τ_*` (`−0.127 + 1.031i`) | `14 (3/1)` | yes | `50.82` | `1,589.9` | `63.12` | `23.23` | `18.8°` | `0.00267` | `1.004` | `1.27` | `2.00` | `1,289` | `289` | `6.3 × 10⁻¹³` |
| `A1-4` SM, free `τ_*` (unconstrained) | `14 (3/1)` | no | `53.46` | `593.1` | `70.02` | `16.73` | `67.8°` | `0.01064` | `0.535` | `3.34` | `0.41` | `123` | `429` | `1.9 × 10⁻¹²` |
| `A1-5` MSSM, locked `τ_M` | `12 (5/3)` | yes | `46.54` | `2,472.7` | `47.61` | `39.91` | `21.9°` | `0.00183` | `1.068` | `3.26` | `0.36` | `2,382` | `1,336` | `9.6 × 10⁻¹³` |
| `A1-6` MSSM, locked `τ_dS` | `12 (5/3)` | yes | `69.80` | `2,133.9` | `87.90` | `40.36` | `45.5°` | `0.00321` | `1.236` | `2.05` | `0.68` | `235` | `149` | `1.3 × 10⁻¹³` |
| `A1-7` MSSM, free `τ_*` (unconstrained) | `14 (3/1)` | no | `52.51` | `1,115.0` | `58.77` | `38.85` | `30.4°` | `0.00589` | `0.567` | `3.39` | `0.13` | `1,804` | `968` | `5.3 × 10⁻¹²` |

**Diagnosis of Fix A1:** Giving `M_R` weight `k_R = −2` drops lepton RMS from `60%–80%` down to `16.7%–23.2%` when `τ` moves freely, yet `qRMS` stays stuck at `47.6%–87.9%` and `m_d / m_e` collapses to `0.13–0.68` (vs `2.42–2.48`). At `n = 0`, the `(2, 2)` block is `(2 Im τ)⁵ ≈ 58×` larger than the `(3, 3)` singlet, so `Y_{10}` and `Y_{126}` must share one inverted `2 × 2` triplet block to generate simultaneously `m_u / m_t = 6.5 × 10⁻⁶`, `m_d / m_b = 4.6 × 10⁻⁴`, `m_e / m_τ = 2.8 × 10⁻⁴`, `m_μ / m_s = 4.39`, and `m_d / m_e = 2.42`.

### Fix A2a and A2b: Zero-Free-Phase Modular Phases, Complex Higgs Mixing `r ∈ ℂ`, Type-I+II, and `+ 120_H` at `n = 0`

Testing both zero-free-phase `SL(2, ℤ)`-invariant phases (`arg(j)`, `ℤ[ζ₇₂]`, and weight-compensated single-`126_H` `E_4(τ) Y_{126}^{(k=-4)}`) and spontaneous complex Higgs mixing phases (`r ∈ ℂ`, two VEV phases `(α_d, α_u)`, Type-I+II `M_R = Y_{126}`, and antisymmetric `120_H`) at `n = 0` proves that phase freedom alone cannot overcome the `n = 0` inverted-block bottleneck:

| ID / Model (`n = 0`) | `p (D₁₇/D₁₅)` | `O(1)` | `RMS17%` | `χ²` | `qRMS%` | `lRMS%` | `δ_CKM` | `|V_td|` | `b/τ` | `μ/s` | `d/e` | `BG_u/c` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `A2a-1` SM, `τ_M`, `arg(r) = arg(j) = +π/2` | `12 (5/3)` | yes | `48.91` | `2,697.1` | `46.32` | `40.69` | `10.1°` | `0.00080` | `1.234` | `2.58` | `1.13` | `2,846` | `4,014` | `1.2 × 10⁻¹¹` |
| `A2a-2` SM, `τ_M`, `arg(r) = −π/3` (`ℤ[ζ₇₂]`) | `12 (5/3)` | yes | `48.08` | `1,401.5` | `58.13` | `23.02` | `57.7°` | `0.00476` | `0.440` | `2.88` | `0.40` | `2,432` | `374` | `2.4 × 10⁻¹²` |
| `A2a-3` SM, `τ_M`, `arg(r) = +2π/3` (`ℤ[ζ₇₂]`) | `12 (5/3)` | yes | `47.78` | `1,728.0` | `53.52` | `40.86` | `45.2°` | `0.00383` | `0.566` | `2.48` | `0.91` | `1,737` | `690` | `4.0 × 10⁻¹²` |
| `A2a-4` MSSM, `τ_M`, `arg(r) = +π/2` | `12 (5/3)` | yes | `51.41` | `2,171.1` | `46.93` | `60.97` | `40.4°` | `0.00438` | `0.728` | `3.70` | `0.77` | `1,572` | `433` | `4.7 × 10⁻¹²` |
| `A2a-5` MSSM, `τ_dS`, `arg(r) = arg(j) = 84.2°` | `12 (5/3)` | yes | `48.71` | `1,490.4` | `49.77` | `49.93` | `38.8°` | `0.00505` | `0.563` | `3.22` | `0.89` | `1,381` | `764` | `1.8 × 10⁻¹¹` |
| `A2a-6` Single `126_H (k = −4) · E_4`, SM `τ_M` | `9 (8/6)` | yes | `750.12` | `168,444` | `1,086.2` | `120.91` | `163.9°` | `0.00853` | `0.384` | `12.84` | `1.67` | `2` | `59` | `3.4 × 10⁻¹¹` |
| `A2a-7` Single `126_H (k = −4) · E_4`, MSSM free `τ` | `11 (6/4)` | no | `73.01` | `5,355.4` | `80.26` | `70.91` | `1.5°` | `0.00219` | `1.317` | `2.01` | `1.49` | `182` | `124` | `8.3 × 10⁻¹²` |
| `A2b-1` SM, `τ_M`, `r ∈ ℂ`, `k_R = −2` | `13 (4/2)` | yes | `47.96` | `1,701.3` | `47.57` | `31.50` | `38.9°` | `0.00353` | `1.066` | `1.85` | `0.39` | `898` | `591` | `7.2 × 10⁻¹³` |
| `A2b-2` SM, `τ_dS`, `r ∈ ℂ`, `k_R = −2` | `13 (4/2)` | yes | `52.80` | `3,057.6` | `49.41` | `56.39` | `38.6°` | `0.00344` | `0.454` | `4.44` | `0.26` | `621` | `114` | `5.6 × 10⁻¹³` |
| `A2b-3` SM, free `τ_*`, `r ∈ ℂ`, `k_R = −2` | `15 (2/0)` | yes | `51.20` | `1,939.1` | `42.11` | `60.11` | `58.2°` | `0.01045` | `0.673` | `2.44` | `0.44` | `1,918` | `661` | `7.3 × 10⁻¹³` |
| `A2b-4` MSSM, `τ_M`, `r ∈ ℂ`, `k_R = −2` | `13 (4/2)` | yes | `48.59` | `2,746.3` | `44.15` | `54.56` | `56.6°` | `0.00235` | `1.137` | `3.23` | `0.89` | `808` | `688` | `1.2 × 10⁻¹²` |
| `A2b-5` MSSM, `τ_dS`, `r ∈ ℂ`, `k_R = −2` | `13 (4/2)` | yes | `69.19` | `1,592.8` | `91.84` | `18.04` | `32.6°` | `0.00278` | `1.236` | `1.70` | `0.71` | `217` | `69` | `5.3 × 10⁻¹³` |
| `A2b-6` SM, `τ_M`, 2 VEV phases, `k_R = −2` | `14 (3/1)` | yes | `46.76` | `1,572.7` | `48.24` | `46.09` | `43.5°` | `0.00442` | `0.680` | `4.07` | `0.59` | `911` | `2,432` | `1.0 × 10⁻¹²` |
| `A2b-7` MSSM, `τ_M`, 2 VEV phases, `k_R = −2` | `14 (3/1)` | yes | `47.95` | `1,923.4` | `49.78` | `46.51` | `37.4°` | `0.00353` | `0.948` | `1.90` | `1.17` | `1,038` | `85` | `6.2 × 10⁻¹³` |
| `A2b-8` SM, free `τ_*`, `r ∈ ℂ`, `M_R = Y_{126}` Type-I | `13 (4/2)` | no | `52.92` | `1,676.0` | `55.56` | `48.20` | `72.6°` | `0.00746` | `0.510` | `2.69` | `0.38` | `1,451` | `979` | `4.7 × 10⁻¹³` |
| `A2b-9` SM, free `τ_*`, `r, c_II ∈ ℂ`, `M_R = Y_{126}` I+II | `15 (2/0)` | yes | `36.68` | `855.3` | `31.75` | `31.69` | `77.0°` | `0.01035` | `0.321` | `5.64` | `0.62` | `1,201` | `664` | `7.4 × 10⁻¹³` |
| `A2b-10` MSSM, free `τ_*`, `r, c_II ∈ ℂ`, `M_R = Y_{126}` I+II | `15 (2/0)` | yes | `44.51` | `1,741.8` | `38.11` | `50.54` | `34.3°` | `0.00388` | `0.946` | `4.83` | `0.53` | `799` | `140` | `1.4 × 10⁻¹²` |
| `A2b-11` SM, `τ_M`, `10 + 126 + 120` (`repD = 1`, `M_R = Y_{126}`) | `16 (1/−1)` | no | `26.30` | `452.6` | `24.47` | `29.47` | `66.1°` | `0.00981` | `0.657` | `2.93` | `1.81` | `270` | `137` | `3.5 × 10⁻¹³` |
| `A2b-12` SM, `τ_M`, `10 + 126 + i 120`, `k_R = −2` | `17 (0/−2)` | yes | `38.94` | `930.2` | `27.83` | `36.44` | `66.2°` | `0.00805` | `0.956` | `1.76` | `4.20` | `1,387` | `153` | `6.3 × 10⁻¹³` |

**Diagnosis of Fix A2:** At `n = 0`, every pure `10_H ⊕ 126_H` variant stays between `36.7%` and `69.2%` RMS (`χ² ≥ 855`). Only adding `120_H` at `p = 16` (`DoF_15 = −1`, `128×` coupling spread) dips to `26.30%` RMS (`χ² = 452.6`), confirming that the bottleneck at `n = 0` is structural rather than merely a missing phase.

### Fix A3a: Native `{3, 3, 3, 4, 3}` Golden-Ratio Bulk Localization (`w = φ⁻² = 0.381966`) on 14 Observables

Placing the `2T` doublet `16_D` (or its `SU(5)` submultiplets `10_D ⊕ 5̄_D ⊕ 1_D` inside `16_L`) at discrete radial layers `n` along the `{3, 3, 3, 4, 3}` warped 5th dimension multiplies every doublet index by `w^n = φ^{−2n}` while commuting identically with `ρ₂(S)` and `ρ₂(T)`, preserving exact `SL(2, ℤ)` invariance (`≤ 1.4 × 10⁻¹²`):

| Benchmark (14-Obs, Real Couplings, Strict `[0.25, 4.0]`) | Layers `(n₁₀, n₅̄, n₁)` | `p` | Spread | `14RMS%` | `χ²` | `qRMS%` | `lRMS%` | `δ_CKM` | `|V_td|` | `BG_u/c` | `BG_ex` | `BG_ℓ` | `SL(2, ℤ)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Unsplit `16_D` `n = 0` baseline (`τ_M`) | `0,0,0` | `13` | `4.70×` | `1.52` | `0.53` | `1.88` | `0.80` | `65.6°` | `0.00970` | `2,508.1` | `105.1` | `19.1` | `5.5 × 10⁻¹³` |
| Unsplit `16_D` `n = 1` (`φ⁻⁴`, `τ_M`) | `1,1,1` | `13` | `6.64×` | `701.72` | `286,146` | `927.66` | `39.33` | `56.4°` | `0.14460` | `2,648.1` | `1,777.8` | `530.8` | `1.4 × 10⁻¹²` |
| Unsplit `16_D` `n = 2` (`φ⁻⁸`, `τ_M`) | `2,2,2` | `13` | `4.00×` | `830.18` | `156,362` | `1,097.7` | `38.52` | `19.5°` | `0.02473` | `1,176.2` | `634.7` | `240.6` | `4.2 × 10⁻¹³` |
| Unsplit `16_D` `n = 3` (`φ⁻¹²`, `τ_M`) | `3,3,3` | `13` | `5.20×` | `186.21` | `6,681` | `244.99` | `29.59` | `5.2°` | `0.00639` | `1,510.0` | `509.0` | `81.8` | `1.4 × 10⁻¹³` |
| Unsplit `16_D` `n = 4` (`φ⁻¹⁶`, `τ_M`) | `4,4,4` | `13` | `16.00×` | `157.04` | `3,051` | `205.22` | `37.30` | `78.6°` | `0.00933` | `76.5` | `224.0` | `48.5` | `6.9 × 10⁻¹⁴` |
| `SU(5)`-split `(4, 2, 2, τ_M)` | `4,2,2` | `13` | `4.01×` | `184.77` | `8,020` | `243.74` | `21.20` | `10.2°` | `0.00326` | `153.3` | `15.6` | `100.2` | `5.1 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 2, 2, τ_M)` | `5,2,2` | `13` | `8.57×` | `102.24` | `2,772` | `133.78` | `22.96` | `8.7°` | `0.00504` | **`46.1`** | **`4.1`** | `78.2` | `3.1 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 3, 3, τ_M)` | `5,3,3` | `13` | `11.08×` | `53.57` | `1,111` | `67.86` | `23.57` | `13.1°` | `0.00683` | `300.4` | `8.8` | `51.1` | `4.3 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 3, 3, τ_M)` | `5,3,3` | `14` | `16.00×` | `67.98` | `1,634` | `86.77` | `27.31` | `11.8°` | `0.00647` | `280.7` | `9.5` | `128.5` | `1.4 × 10⁻¹³` |
| `SU(5)`-split `(5, 2, 2, τ_dS)` | `5,2,2` | `14` | `15.98×` | `76.08` | `1,776` | `100.25` | `10.24` | `10.4°` | `0.00497` | **`2.4`** | **`2.5`** | **`4.3`** | `2.9 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 3, 3, τ_dS)` | `5,3,3` | `14` | `7.33×` | `68.53` | `1,316` | `88.18` | `24.33` | `10.1°` | `0.01019` | **`4.7`** | **`4.2`** | `12.4` | `2.2 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 2, 2, τ_AdS,B)` | `5,2,2` | `14` | `4.00×` | `35.12` | `1,224` | `46.39` | **`2.89`** | `9.4°` | `0.01207` | **`19.2`** | **`5.1`** | `16.7` | `9.9 × 10⁻¹⁵` |
| `SU(5)`-split `(5, 3, 3, τ_AdS,B)` | `5,3,3` | `14` | `16.00×` | `54.48` | `1,504` | `67.95` | `27.73` | `6.5°` | `0.01139` | **`16.8`** | **`9.1`** | `65.1` | `2.4 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 3, 3, τ_M, repD = 2)` | `5,3,3` | `14` | `13.26×` | `168.07` | `6,904` | `221.79` | `18.02` | `158.5°` | `0.01394` | `2.2` | `1.9` | `2.5` | `1.2 × 10⁻¹⁴` |
| `SU(5)`-split `(5, 3, 3, τ_AdS,B, repD = 2)` | `5,3,3` | `14` | `16.00×` | `139.22` | `7,565` | `182.62` | `27.46` | `164.9°` | `0.01811` | `2.7` | `2.3` | `2.9` | `9.3 × 10⁻¹⁵` |

Two exact physical laws emerge directly from Fix A3a:

1. **Why `n_{10_D} = 5 = ΔD` (UV brane) and `n_{5̄_D} = 2..3` (mid-bulk) is the exact physical hierarchy:** At `n_{10_D} = 5`, the up-sector `2 × 2` block scales as `(2 Im τ)⁵ φ⁻²⁰ ≈ 58 × 6.61 × 10⁻⁵ = 0.0038 ≈ m_c / m_t`, while the down-sector `2 × 2` block at `n_{5̄_D} = 3` scales as `(2 Im τ)⁵ φ⁻¹⁶ ≈ 0.026 ≈ m_s / m_b`, and the left-handed `(3, 12)` mixing scales as `(2 Im τ)^{5/2} φ⁻¹⁰ ≈ 0.062 ≈ |V_cb|`. Putting `M_{33} = 1` as the true 3rd generation immediately drops `Δ_BG(m_u / m_c)` by `50×–1,000×` (from `2,508` down to `2.4–46.1`, with `Δ_BG(excl. u/c) = 2.5–9.5`). Conversely, unsplit `16_D` fails at `n = 1..3` (because `M_{22}` and `M_{33}` collide) and at `n = 5` suppresses the `(1, 2)` neutrino block by `φ⁻²⁰ = 6.6 × 10⁻⁵`, destroying solar mixing (`A3-17-1`).
2. **Why real couplings alone collapse `δ_CKM` to `6.5°–13.1°`:** Once `M_{33} = 1` dominates, both `M_{u, 3, 12} = u_4 w⁵ (2 Im τ)^{5/2} Y^{(5)}_2` and `M_{d, 3, 12} = d_4 w⁵ (2 Im τ)^{5/2} Y^{(5)}_2` point along the exact same single weight-`5` doublet `Y^{(5)}_2(τ)` with real scalars `u_4, d_4`, quenching the `1-2-3` CKM CP phase down to `6.5°–13.1°`.

### Fix A3b: The Breakthrough Synergy (`A1 + A2 + A3`) on All 17 Shared `Spin(10)` Observables

Combining `SU(5)`-split golden-ratio bulk localization (`n_{10_D} = 5`, `n_{5̄_D} = n_{1_D} ∈ {2, 3}`) with `k_R = −2` and complex `10_H ⊕ 126_H` Higgs VEV mixing phases restores the missing relative phase between `M_{u, 3, 12}` and `M_{d, 3, 12}` (`arg((1 + s_u e^{i α_u} b_4/a_4) / (1 + s_d e^{i α_d} b_4/a_4)) ≠ 0`), **breaking both walls simultaneously** inside strict `[0.25, 4.0]` `O(1)` Yukawas:

| ID / Model (`SU(5)`-split + `10_H ⊕ 126_H`, `k_R = −2`) | `p (D₁₇/D₁₅)` | `O(1)` (Spread) | `RMS17%` | `χ²` | `qRMS%` | `lRMS%` | `δ_CKM` | `|V_td|` | `δ_CP^ℓ` | `b/τ` | `μ/s` | `d/e` | `BG_u/c` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `A3-17-1` Unsplit `16_D` `(5,5,5)`, SM `τ_M`, `r ∈ ℂ` | `13 (4/2)` | yes (`16.0×`) | `132.12` | `5,341.2` | `151.04` | `58.62` | `46.2°` | `0.00955` | `355.8°` | `1.794` | `14.64` | `0.64` | `19` | `29` | `1.1 × 10⁻¹²` |
| `A3-17-2` `(5,3,3)`, MSSM locked `τ_AdS,B`, `ℤ[ζ₇₂]` `(+π/2, −π/6)` | `12 (5/3)` | yes (`10.9×`) | `31.08` | `1,076.0` | `32.00` | `34.73` | `13.4°` | `0.00525` | `11.3°` | `0.819` | `3.10` | `2.84` | `179` | `63` | `2.9 × 10⁻¹²` |
| **`A3-17-3` `(5,3,3)`, MSSM free `τ_*`, ZERO-PHASE `ℤ[ζ₇₂]` `(+π/2, −π/6)`** | **`14 (3/1)`** | **yes (`7.04×`)** | **`8.70`** | **`62.9`** | **`8.43`** | **`9.73`** | **`64.3°`** | **`0.00837`** | `353.7°` | **`0.780`** | **`3.76`** | **`2.43`** | `535` | **`36`** | **`7.0 × 10⁻¹³`** |
| `A3-17-4` `(5,3,3)`, MSSM locked `τ_AdS,B`, 2 VEV phases | `14 (3/1)` | yes (`6.47×`) | `37.92` | `746.4` | `37.88` | `39.48` | `58.4°` | `0.00669` | `342.0°` | `0.949` | `2.31` | `3.29` | `118` | `61` | `1.5 × 10⁻¹²` |
| `A3-17-5` `(5,3,3)`, MSSM locked `τ_M`, 2 VEV phases | `14 (3/1)` | yes (`2.76×`) | `86.26` | `1,802.7` | `114.64` | `40.01` | `76.3°` | `0.01091` | `259.4°` | `1.327` | `7.53` | `1.59` | `35` | `34` | `1.1 × 10⁻¹²` |
| `A3-17-6` `(5,3,3)`, MSSM free `τ_*`, 1 phase `r ∈ ℂ` | `15 (2/0)` | yes (`10.4×`) | `30.33` | `458.8` | `39.00` | `12.72` | `73.1°` | `0.01075` | `210.6°` | `1.067` | `3.00` | `2.93` | `39` | `55` | `1.1 × 10⁻¹²` |
| `A3-17-7` `(5,3,3)`, MSSM free `τ_*`, 2 VEV phases | `16 (1/−1)` | yes (`9.70×`) | `16.48` | `188.4` | `11.04` | `18.84` | `66.7°` | `0.00798` | `348.0°` | `0.865` | `5.36` | `1.79` | `230` | `18` | `8.3 × 10⁻¹³` |
| `A3-17-8` `(5,3,3)`, SM free `τ_*`, 2 VEV phases | `16 (1/−1)` | yes (`9.15×`) | `17.52` | `209.0` | `14.69` | `18.38` | `67.3°` | `0.00986` | `345.9°` | `0.751` | `5.32` | `1.79` | `86` | `14` | `2.5 × 10⁻¹³` |
| **`A3-17-9` `(5,2,2)`, SM free `τ_*`, 2 VEV phases** | **`16 (1/−1)`** | **yes (`8.17×`)** | **`13.92`** | **`44.6`** | `19.23` | **`3.42`** | **`60.7°`** | **`0.00929`** | **`263.7°`** | **`0.697`** | **`4.53`** | **`2.72`** | **`24`** | **`28`** | **`1.3 × 10⁻¹²`** |

Key takeaways and honest remaining Wall A boundaries:

1. **Zero-free-phase breakthrough (`A3-17-3`):** Locking both Higgs mixing phases to exact discrete elements `(+π/2, −π/6) ∈ ℤ[ζ₇₂]` at `τ_* = −0.45232 + 1.18621i` (`s_d = +0.2909`, `r = −0.437`, `s_u = −0.1271`, `Σ m_ν = 58.9 meV`, `m_ββ = 1.02 meV`, Takagi residual `5.6 × 10⁻¹⁶`) achieves **`8.70%` RMS (`χ² = 62.9`) across all 17 observables** while remaining strictly overdetermined even on the 15 algebraically independent observables (`p = 14`, `DoF_17 = 3`, `DoF_15 = 1`) and strictly `O(1)` (`7.04×` spread).
2. **Simultaneous `105×` fine-tuning collapse on pure non-SUSY SM (`A3-17-9`):** At `n_{10_D} = 5, n_{5̄_D} = n_{1_D} = 2` (`τ_* = −0.49500 + 1.11684i`, `α_d = 32.0°`, `α_u = 20.8°`, `Σ m_ν = 59.7 meV`, `m_ββ = 1.29 meV`), pure non-SUSY SM `10_H ⊕ 126_H` reaches **`χ² = 44.6`** (`13.92%` RMS, `lRMS = 3.42%`, `δ_CP^ℓ = 263.7°`, `m_μ / m_s = 4.53` vs `4.39`, `m_d / m_e = 2.72` vs `2.42`, `m_b / m_τ = 0.697` vs `0.633`) while dropping **`Δ_BG(m_u / m_c)` from `2,508` down to `24`** (`Δ_BG(excl. u/c) = 28`).
3. **Honest open Wall A items:** First, neither `A3-17-3` (`τ_* = −0.4523 + 1.1862i`) nor `A3-17-9` (`−0.4950 + 1.1168i`) sits at the already-derived global vacua `τ_M` or `τ_dS` (`A3-17-4` at locked `τ_AdS,B = −0.4215 + 1.0901i` reaches `37.9%` / `χ² = 746`, and `A3-17-5` at locked `τ_M` stays at `86.3%`). Stabilizing `τ` dynamically near `−0.45 + 1.19i` via a zero-parameter `SL(2, ℤ)` superpotential is an explicit open target. Second, `SU(5)`-split bulk localization `(n_{10_D} ≠ n_{5̄_D})` requires `Spin(10) → SU(5)` boundary breaking (orbifold or Wilson-line splitting) rather than a single unsplit `16_D` bulk mass. Third, `χ² = 44.6–62.9` is a huge `20×–40×` drop from Round 4B (`χ² = 781–2,522`), yet still leaves `O(10%)` finite threshold or `120_H` room before reaching `χ²/DoF ≈ 1`.

---

## Part 2 Wall C: Native `{3, 3, 3, 4, 3}` Golden-Ratio Warped Clockwork and Competing UV Instantons

### Wall C1: Exact `K × K` Clockwork Diagonalization and Warped Phase-Lattice Equivalence

Across `K = ΔD + 1` radial shells (`j = 0, 1, ..., ΔD`) with nearest-neighbor golden-ratio warp step `q = φ² = (3 + √5)/2 = 2.618033988749895` (`w = q⁻¹ = φ⁻² = 0.381966011250105`), the clockwork mass potential is:

$$V_{\text{CW}} = \frac{m^2}{2} \sum_{j=0}^{K-2} (\phi_j - q \phi_{j+1})^2 = \frac{m^2}{2} \phi^\top M_{\text{CW}}^2 \phi.$$

Exact symmetric Jacobi diagonalization (`≤ 10⁻¹⁶` residual) confirms every analytic Kaplan-Rattazzi theorem across `q = φ²` (`ΔD = 4..7`), horosphere doubling `q = 2` (`ΔD = 5, 8, 9`), and compact integer `q = 3` (`ΔD = 5, 6`):

- Exact zero mode `v_0(j) = q^{-j} / N_0` with `N_0 = √((q² − q^{-2(K−1)}) / (q² − 1))`, matching Jacobi to `< 10⁻¹³`.
- Exact heavy gear spectrum `m_n² / m² = 1 + q² − 2 q cos(n π / K)` (`n = 1..K−1`), matching Jacobi to `≤ 8.6 × 10⁻¹⁶`, with strict mass gap `m_1 / m > q − 1` (`= φ = 1.6180` for `q = φ²`).
- Exact algebraic equivalence between the `2π`-periodic warped phase-lattice kinetic action `∑_{j=0}^{K−2} Z_j (θ_j − θ_{j+1})²` (`Z_j = q^{-2j}`) and the canonical clockwork potential `∑ (\phi_j − q \phi_{j+1})²` (`≤ 1.8 × 10⁻¹⁵`), noting honestly that uniform microscopic `f_j = f_UV` requires compact integer `q ∈ {2, 3}` or linear-dilaton clockwork whereas pure `AdS_5` carries a warped local kinetic scale `√Z_j` across shells.
- Exact effective IR decay constant `f_eff(K, q) = N_0 · q^{K−1} f_WGC` anchored at bare `M₉₆` BPST action `S_BPST = 2π × 45.13 = 283.560` (`f_WGC = M_Pl,red / S_BPST = 3.5266 × 10⁻³ M_Pl,red`):

| Clockwork Lattice | `q` | `K` | `q^{K−1}` | `N_0` | Boost `N_0 q^{K−1}` | `f_eff / M_Pl,red` | `m_1 / m` | `|λ_0|` | Gear Err | Phase Equiv Err |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `{3,3,3,4,3}` `q = φ²`, `ΔD = 4` | `2.6180` | `5` | `46.98` | `1.0820` | `50.83` | `0.1793` | `1.9021` | `4.0 × 10⁻¹⁷` | `1.9 × 10⁻¹⁶` | `8.9 × 10⁻¹⁶` |
| **`{3,3,3,4,3}` `q = φ²`, `ΔD = 5`** | **`2.6180`** | **`6`** | **`122.99`** | **`1.0820`** | **`133.08`** | **`0.4693`** | **`1.8220`** | `4.7 × 10⁻¹⁷` | `4.0 × 10⁻¹⁶` | `8.9 × 10⁻¹⁶` |
| **`{3,3,3,4,3}` `q = φ²`, `ΔD = 6`** | **`2.6180`** | **`7`** | **`322.00`** | **`1.0820`** | **`348.41`** | **`1.2287`** | **`1.7710`** | `3.6 × 10⁻¹⁷` | `1.9 × 10⁻¹⁶` | `8.9 × 10⁻¹⁶` |
| `{3,3,3,4,3}` `q = φ²`, `ΔD = 7` | `2.6180` | `8` | `843.00` | `1.0820` | `912.16` | `3.2168` | `1.7368` | `4.2 × 10⁻¹⁷` | `4.6 × 10⁻¹⁶` | `8.9 × 10⁻¹⁶` |
| Horosphere doubling `q = 2`, `ΔD = 5` | `2.0000` | `6` | `32.00` | `1.1546` | `36.95` | `0.1303` | `1.2393` | `1.1 × 10⁻¹⁶` | `5.8 × 10⁻¹⁶` | `0.0` |
| Horosphere doubling `q = 2`, `ΔD = 8` | `2.0000` | `9` | `256.00` | `1.1547` | `295.60` | `1.0425` | `1.1141` | `1.4 × 10⁻¹⁶` | `5.4 × 10⁻¹⁶` | `0.0` |
| Horosphere doubling `q = 2`, `ΔD = 9` | `2.0000` | `10` | `512.00` | `1.1547` | `591.21` | `2.0849` | `1.0935` | `1.4 × 10⁻¹⁶` | `8.6 × 10⁻¹⁶` | `0.0` |
| Compact integer `q = 3`, `ΔD = 5` | `3.0000` | `6` | `243.00` | `1.0607` | `257.74` | `0.9089` | `2.1918` | `5.1 × 10⁻¹⁷` | `2.5 × 10⁻¹⁶` | `1.8 × 10⁻¹⁵` |
| Compact integer `q = 3`, `ΔD = 6` | `3.0000` | `7` | `729.00` | `1.0607` | `773.22` | `2.7268` | `2.1434` | `5.2 × 10⁻¹⁷` | `6.3 × 10⁻¹⁶` | `1.8 × 10⁻¹⁵` |

### Wall C2: Exact Coupled Friedmann plus Klein-Gordon RK4 Cosmology (Bare `M₉₆` `α_GUT⁻¹ = 45.13`)

Feeding the exact clockwork `f_eff` values directly into the coupled Friedmann + Klein-Gordon RK4 integrator from `z = 10,000` to `z = 0` (`maxContinuityResidual < 2 × 10⁻⁴`) and through `T = 100 t₀` global sequestering proves that bare `M₉₆` (`Λ_inst⁴ = 1.58 × 10⁻⁴⁷ GeV⁴`) needs zero parameter adjustments to span both DESI 2024 thawing dark energy (`ΔD = 5`) and Planck-like `ΛCDM` slow roll (`ΔD = 6`):

| Bare `M₉₆` (`α_GUT⁻¹ = 45.13`) Scenario | `f_eff / M_Pl,red` | `m_φ / H₀` | `Ω_φ(0)` | `Ω_φ(1100)` | `w(0)` | CPL `w₀` | CPL `w_a` | DESI Band? | `100 t₀` Survival |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`q = φ²`, `ΔD = 5` (`θ₀ = 0.75 π`, DESI thawing)** | **`0.4693`** | `2.42` | `0.6378` | `1.32 × 10⁻⁹` | `−0.7099` | **`−0.7722`** | **`−0.3725`** | **yes** | `99.992%` |
| `q = φ²`, `ΔD = 5` (`θ₀ = 0.85 π`) | `0.4693` | `2.42` | `0.6994` | `1.46 × 10⁻⁹` | `−0.8966` | `−0.9175` | `−0.1343` | no | `99.994%` |
| **`q = φ²`, `ΔD = 6` (`θ₀ = 0.701 π`, natural)** | **`1.2287`** | `0.92` | **`0.6758`** | **`1.23 × 10⁻⁹`** | **`−0.9712`** | **`−0.9731`** | `−0.0404` | no | **`99.994%`** |
| `q = φ²`, `ΔD = 6` (`θ₀ = 0.75 π`) | `1.2287` | `0.92` | `0.6936` | `1.32 × 10⁻⁹` | `−0.9801` | `−0.9813` | `−0.0279` | no | `99.994%` |
| **`q = φ²`, `ΔD = 6`, `S_grav = 305` (`0.701 π`)** | **`1.1423`** | `0.99` | **`0.6744`** | **`1.23 × 10⁻⁹`** | **`−0.9659`** | **`−0.9684`** | `−0.0476` | no | **`99.994%`** |
| `q = 3`, `ΔD = 5` (`θ₀ = 0.701 π`) | `0.9089` | `1.25` | `0.6679` | `1.23 × 10⁻⁹` | `−0.9411` | `−0.9466` | `−0.0815` | no | `99.994%` |
| **`q = 3`, `ΔD = 6` (`θ₀ = 0.701 π`, Planck `ΛCDM`)** | **`2.7268`** | `0.42` | **`0.6826`** | **`1.23 × 10⁻⁹`** | **`−0.9948`** | **`−0.9950`** | `−0.0074` | no | `99.992%` |
| `q = 2`, `ΔD = 8` (`θ₀ = 0.701 π`) | `1.0425` | `1.09` | `0.6722` | `1.23 × 10⁻⁹` | `−0.9578` | `−0.9611` | `−0.0588` | no | `99.994%` |

### Wall C3: Exact 5D Bulk-Running Gauge-Instanton Protection Theorem

Every clockwork shell `j = 0..K−1` can couple to microscopic gauge or gravitational instantons generating a high-frequency harmonic `Λ_{UV,j}⁴ (1 − cos(q^{K−1−j} a_0 / f_eff))` on the zero mode. Under an equal-prefactor ansatz (`d_pref = 0`, `Λ_{UV,j}⁴ / Λ_IR⁴ = e^{-(S_j - S_IR)}`), the curvature-to-IR ratio is `R_wiggle(j) = e^{-(S_j − S_IR)} q^{2(K−1−j)}`. Under a warped 5D local instanton measure (`d_pref = 4`, `(μ_j / μ_IR)⁴ = q^{4(K−1−j)}`), the general curvature ratio carries exponent `d_pref + 2`: `R_wiggle(d_pref, j) = e^{-(S_j − S_IR)} q^{(d_pref + 2)(K−1−j)}`.

In the warped `{3, 3, 3, 4, 3}` bulk, 1-loop RG running of the unified `Spin(10)` coupling between the IR brane (`j = K−1`) and shell `j` obeys `α_GUT⁻¹(j) − α_GUT⁻¹(IR) = −(b_GUT / (2π)) · (K − 1 − j) ln q`. Because the BPST action `S_BPST = 2π α⁻¹` cancels the factor `1 / (2π)` identically, the gauge-instanton wiggle ratio reduces to an **exact closed-form power law** (verified to `< 10⁻¹¹` across all 12 cases):

$$R_{\text{wiggle}}^{\text{gauge}}(d_{\text{pref}}, j) = e^{-(S_{\text{UV}}(j) - S_{\text{IR}})} \, q^{(d_{\text{pref}} + 2)(K - 1 - j)} = q^{(b_{\text{GUT}} + d_{\text{pref}} + 2)(K - 1 - j)}.$$

Consequently, UV gauge-instanton wiggles are **exponentially suppressed across every shell `j < K − 1` if and only if `b_GUT < −(d_pref + 2)`** (`b_GUT < −2` for equal prefactors `d_pref = 0`, and **`b_GUT < −6`** for warped 5D `μ⁴` prefactors `d_pref = 4`). Note that `Spin(10) + 3 × 16_L + 10_H(ℂ)` (`b_GUT = −25` in 4D `11/3`, or `−71/3 = −23.67` in 5D RS1 `7/2`) clears BOTH thresholds cleanly (`R_wiggle(4, 0) = φ^{−228} < 10^{−45}` at `ΔD = 6`), whereas minimal `10_H(ℂ) + 126̄_H(ℂ) + 210_H(ℝ)` (`b_GUT = −4`) sits strictly inside `(−6, −2)` (suppressed at `d_pref = 0` yet amplified under warped `d_pref = 4`), and the `+17` non-asymptotically-free counterexample corresponds to `10_H(ℂ) + 126_H(ℂ) + 126̄_H(ℂ) + 210_H(ℂ)` (`+16/3` for single `126̄_H(ℂ) + 210_H(ℂ)`):

| 5D `Spin(10)` Bulk Spectrum | Loop Conv. | `b_GUT` | `ΔD` | `α_UV⁻¹` | `S_UV(0)` | `ΔS` | `R_wiggle(d_pref=0, 0)` | Safe (`d_pref=0 / 4`)? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Pure `Spin(10)` bulk gauge | `11/3` | `−29.33` | `5` | `67.60` | `424.7` | `+141.2` | `7.53 × 10⁻⁵⁸` | **YES / YES** |
| **`Spin(10) + 3 × 16_L` (chiral) `+ 10_H(ℂ)`** | **`11/3`** | **`−25.00`** | **`5`** | **`64.28`** | **`403.9`** | **`+120.3`** | **`8.57 × 10⁻⁴⁹`** | **YES / YES** |
| `Spin(10) + 3 × 16_L` (chiral) `+ 10_H(ℂ)` | `7/2` | `−23.67` | `5` | `63.26` | `397.4` | `+113.9` | `5.24 × 10⁻⁴⁶` | **YES / YES** |
| `Spin(10) + 3 × 16` (5D Dirac) `+ 10_H(ℂ)` | `11/3` | `−21.00` | `5` | `61.21` | `384.6` | `+101.1` | `1.96 × 10⁻⁴⁰` | **YES / YES** |
| `Spin(10) + 3 × 16_L + 10_H(ℂ) + 126_H(ℂ)` | `11/3` | `−13.33` | `5` | `55.34` | `347.7` | `+64.2` | `2.06 × 10⁻²⁴` | **YES / YES** |
| Counterexample: heavy bulk Higgs (`10_ℂ+126_ℂ+126̄_ℂ+210_ℂ`) | `11/3` | `+17.00` | `5` | `32.11` | `201.8` | `−81.8` | **`5.10 × 10⁺³⁹`** | **NO / NO** |
| Pure `Spin(10)` bulk gauge | `11/3` | `−29.33` | `6` | `72.09` | `452.9` | `+169.4` | `2.83 × 10⁻⁶⁹` | **YES / YES** |
| **`Spin(10) + 3 × 16_L` (chiral) `+ 10_H(ℂ)`** | **`11/3`** | **`−25.00`** | **`6`** | **`68.11`** | **`427.9`** | **`+144.4`** | **`2.09 × 10⁻⁵⁸`** | **YES / YES** |
| `Spin(10) + 3 × 16_L` (chiral) `+ 10_H(ℂ)` | `7/2` | `−23.67` | `6` | `66.88` | `420.2` | `+136.7` | `4.60 × 10⁻⁵⁵` | **YES / YES** |
| `Spin(10) + 3 × 16` (5D Dirac) `+ 10_H(ℂ)` | `11/3` | `−21.00` | `6` | `64.43` | `404.8` | `+121.3` | `2.24 × 10⁻⁴⁸` | **YES / YES** |
| `Spin(10) + 3 × 16_L + 10_H(ℂ) + 126_H(ℂ)` | `11/3` | `−13.33` | `6` | `57.38` | `360.6` | `+77.0` | `3.78 × 10⁻²⁹` | **YES / YES** |
| Counterexample: heavy bulk Higgs (`10_ℂ+126_ℂ+126̄_ℂ+210_ℂ`) | `11/3` | `+17.00` | `6` | `29.51` | `185.4` | `−98.2` | **`4.46 × 10⁺⁴⁷`** | **NO / NO** |

Asymptotic freedom of `Spin(10)` in the warped bulk therefore annihilates all UV gauge-instanton harmonics by `24` to `58` orders of magnitude (`> 45` orders of magnitude even under warped `d_pref = 4` `μ⁴` scaling at `b_GUT = −25, ΔD = 6`), while proving simultaneously that large GUT-breaking Higgs representations (`126̄_H, 210_H`) must remain IR-brane localized so `b_GUT < −6` holds across the bulk. Under warped `d_pref = 4` prefactors, gravitational wormholes (`S_grav` non-running) require `S_grav > S_IR + 30 ln q = 312.4` to avoid slope trapping and `S_grav > S_IR + 36 ln q = 318.2` (`> 327.4` for `< 10⁻⁴` curvature) instead of the equal-prefactor `d_pref = 0` values (`289.3 / 295.1 / 305.0`) tabulated below.

### Wall C4 and C5: Shell-by-Shell Harmonic Audit and Live Multi-Harmonic RK4 Integration (`ΔD = 6`)

Gravitational wormholes do not run with `α_GUT⁻¹(y)` and must be audited shell by shell at `ΔD = 6` (`K = 7`, `q = φ²`):

| Shell `j` | Harmonic `q^{6−j}` | Case 1 (`S = 283.6`) | Case 2 (`b = −25`) | Case 2 (`b = −13.3`) | Case 3 (`S = 300`) | Case 3 (`S = 305`) | Case 3 (`S_GS = 545`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` (UV) | `322.00` | **`1.04 × 10⁺⁵`** | `2.09 × 10⁻⁵⁸` | `3.78 × 10⁻²⁹` | `7.52 × 10⁻³` | `5.06 × 10⁻⁵` | `1.77 × 10⁻¹⁰⁹` |
| `1` | `122.99` | `1.51 × 10⁺⁴` | `8.57 × 10⁻⁴⁹` | `2.06 × 10⁻²⁴` | `1.10 × 10⁻³` | `7.39 × 10⁻⁶` | `2.58 × 10⁻¹¹⁰` |
| `2` | `46.98` | `2.21 × 10⁺³` | `3.52 × 10⁻³⁹` | `1.13 × 10⁻¹⁹` | `1.60 × 10⁻⁴` | `1.08 × 10⁻⁶` | `3.77 × 10⁻¹¹¹` |
| `3` | `17.94` | `3.22 × 10⁺²` | `1.44 × 10⁻²⁹` | `6.15 × 10⁻¹⁵` | `2.33 × 10⁻⁵` | `1.57 × 10⁻⁷` | `5.50 × 10⁻¹¹²` |
| `4` | `6.85` | `4.70 × 10⁺¹` | `5.93 × 10⁻²⁰` | `3.36 × 10⁻¹⁰` | `3.41 × 10⁻⁶` | `2.29 × 10⁻⁸` | `8.02 × 10⁻¹¹³` |
| `5` | `2.62` | `6.85 × 10⁺⁰` | `2.44 × 10⁻¹⁰` | `1.83 × 10⁻⁵` | `4.97 × 10⁻⁷` | `3.35 × 10⁻⁹` | `1.17 × 10⁻¹¹³` |
| `6` (IR) | `1.00` | `1.00` | `1.00` | `1.00` | `1.00` | `1.00` | `1.00` |

Integrating the full multi-harmonic potential `V_total(a_0) = Λ_IR⁴ (1 − cos(a_0 / f_eff)) + ∑_{j=0}^{5} Λ_{UV,j}⁴ (1 − cos(q^{6−j} a_0 / f_eff))` directly inside the coupled Friedmann + Klein-Gordon RK4 solver (`θ₀ = 0.701 π`, `ΔD = 6`) cleanly separates slope trapping (`F_slope = e^{-(S_UV − S_IR)} q^{6} > 1`, threshold `S_UV = S_IR + 6 ln q = 289.33`) from curvature ripples (`R_curv = e^{-(S_UV − S_IR)} q^{12}`, threshold `S_UV = 295.11`):

| Live Multi-Harmonic RK4 Scenario (`ΔD = 6`, `θ₀ = 0.701 π`) | `F_slope` | `R_curv` | `f_eff / M_Pl,red` | `Ω_φ(0)` | `w(0)` | `|Δw|` vs Pure Cosine | `|ΔΩ|` vs Pure Cosine | Slow Roll Intact? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Case 1: Generic UV `S_UV = S_IR = 283.56` | `3.22 × 10⁺²` | `1.04 × 10⁺⁵` | `1.2287` | `0.9079` | `−1.0000` | `2.88 × 10⁻²` | `2.32 × 10⁻¹` | **NO (TRAPPED)** |
| Case 3a-slope: `S_UV = 289.00` (`F_slope = 1.40 > 1`) | `1.40` | `4.50 × 10⁺²` | `1.2056` | `0.6875` | `−1.0000` | `3.01 × 10⁻²` | `1.20 × 10⁻²` | **NO (TRAPPED)** |
| Case 3a-curv: `S_UV = 295.11` (`R_curv = 1.0`, `F_slope = 3.1 × 10⁻³`) | `3.11 × 10⁻³` | `1.00` | `1.1806` | `0.6751` | `−0.9684` | `1.73 × 10⁻⁶` | `5.92 × 10⁻⁶` | **YES** |
| Case 3b: `< 1%` curvature `S_UV = 299.71` (`R_curv = 0.01`) | `3.11 × 10⁻⁵` | `1.00 × 10⁻²` | `1.1625` | `0.6747` | `−0.9673` | `1.19 × 10⁻⁷` | `5.84 × 10⁻⁸` | **YES** |
| **Case 3c: Safe grav `S_UV = 305.00` (`R_curv = 5.06 × 10⁻⁵`)** | **`1.57 × 10⁻⁷`** | **`5.06 × 10⁻⁵`** | **`1.1423`** | **`0.6744`** | **`−0.9659`** | **`8.78 × 10⁻¹⁰`** | **`2.87 × 10⁻¹⁰`** | **YES** |
| **Case 2: Bulk gauge `b = −25` (`S_UV(0) = 427.9`)** | **`9.30 × 10⁻¹¹`** | **`2.44 × 10⁻¹⁰`** | **`1.2287`** | **`0.6758`** | **`−0.9712`** | **`4.48 × 10⁻¹²`** | **`1.79 × 10⁻¹²`** | **YES** |

Note a subtle physical feature in Case 2 (`b = −25`): the UV brane harmonic `j = 0` is suppressed to `2.09 × 10⁻⁵⁸`, so the largest remaining bulk-gauge harmonic comes from the shell immediately adjacent to the IR brane (`j = 5`, `R_curv = 2.44 × 10⁻¹⁰`), shifting `w(0)` by only `4.48 × 10⁻¹²`.

### Wall C6: Brutally Honest Weak Gravity Conjecture Ledger

Evaluating every version of the axion Weak Gravity Conjecture at `ΔD = 6` (`K = 7`, `q = φ²`, `S_IR = 283.560`, `S_grav = 305.0`, `f_UV = M_Pl,red / 305 = 3.2787 × 10⁻³ M_Pl,red`, `f_eff = 1.1423 M_Pl,red`) separates what clockwork genuinely satisfies from what it genuinely violates:

| WGC / Quantum-Gravity Criterion | Exact Value at `S_grav = 305` (`ΔD = 6`) | Verdict |
| :--- | :--- | :--- |
| **1. UV Gauge-Instanton Suppression (`b_GUT = −25`)** | `R_wiggle(0) = 2.09 × 10⁻⁵⁸`, max shell `j = 5` `2.44 × 10⁻¹⁰`, `|Δw| = 4.5 × 10⁻¹²` | **SATISFIED (KILLED BY ASYMPTOTIC FREEDOM)** |
| **2. Gravitational Wormhole Suppression (`S_grav = 305`)** | `R_wiggle(0) = 5.064 × 10⁻⁵` (`|Δw| = 8.78 × 10⁻¹⁰`), Giddings-Strominger (`c_GS = π√6/4 = 1.924`, `S_GS = 545.5`) `1.77 × 10⁻¹⁰⁹` | **SATISFIED** (`7%` lower `f_UV` preserves `f_eff = 1.1423 M_Pl,red`) |
| **3. Site-by-Site WGC (`S_grav · f_UV ≤ M_Pl,red`)** | `S_grav · f_UV = 1.000 M_Pl,red` | **SATISFIED** |
| **4. Zero-Mode UV Sublattice WGC (`S_grav · f_eff / q⁶ ≤ M_Pl,red`)** | `1.0820 M_Pl,red` at `N_0 = 1.0820`, and lowering `f_UV` by `8.2%` strictly enforces `≤ 1.00` while retaining **`f_eff = 1.0557 M_Pl,red`** | **SATISFIED** |
| **5. Full `K`-Dim Convex-Hull WGC (`S_grav · f_UV ≤ M_Pl,red / √K`)** | `1 / √7 = 0.3780` caps `ΔD = 6` at `f_eff = 0.4318 M_Pl,red` (DESI thawing range), while **`ΔD = 7` (`K = 8`) restores `f_eff = 1.0574 M_Pl,red`** | **SATISFIED AT `ΔD = 7`** |
| **6. Species Scale Cutoff (`Λ_sp = M_Pl,red / √K`)** | `Λ_sp = 9.205 × 10¹⁷ GeV` (`125.2×` above `M_GUT = 7.35 × 10¹⁵ GeV`) | **SATISFIED** |
| **7. Strong Single-Dominant-Instanton WGC (`S_IR · f_eff ≤ M_Pl,red`)** | **`S_IR · f_eff = 283.56 × 1.1423 = 323.9 M_Pl,red`** | **EXPLICITLY VIOLATED BY `323.9×`** |

This final line is the irreducible quantum-gravity boundary of Wall C. The `{3, 3, 3, 4, 3}` golden-ratio clockwork (`ΔD = 5` or `6`, `q = φ²`) completely eliminates the `f_WGC = 3.53 × 10⁻³ M_Pl,red` early-oscillation failure, kills all UV bulk gauge-instanton wiggles to `10⁻⁴⁹–10⁻⁵⁸` via `Spin(10)` asymptotic freedom, survives gravitational wormhole harmonics to `|Δw| < 10⁻⁹` via a `7%` reduction in `f_UV`, and satisfies site-by-site, sublattice (on the `q^{K−1}` charge-1 UV lattice), and `ΔD = 7` convex-hull WGC bounds. However, because the low-energy IR potential is controlled by the single IR-brane instanton of action `S_IR = 283.56` with `f_eff = 1.14 M_Pl,red`, it explicitly violates the **strong (dominant-instanton) axion WGC** by a factor of `323.9×`, placing its ultimate UV consistency directly on whether quantum gravity enforces the mild/sublattice WGC (where the `q^{K−1}` UV harmonics carry the sublattice charge) or the strong dominant-instanton WGC (which forbids every trans-Planckian natural-quintessence mechanism).
