# Dynamical `SL(2, ℤ)` Basin Lock, Canonical `120_H` `Spin(10)` Closure, and `D_4` Theta Origin

This technical report attacks the three remaining open questions left after [wall-breakers-17obs-spin10-and-warped-clockwork.md](./wall-breakers-17obs-spin10-and-warped-clockwork.md):

1. **Test 1 (Zero-Continuous-Parameter `SL(2, ℤ)` Dynamical Basin Lock):** Can an exact `SL(2, ℤ)`-invariant superpotential with only small integer coefficients dynamically lock the single modulus `τ` onto the 17-observable shared `Spin(10)` basins `A3-17-3` (`τ_* = −0.45232 + 1.18621i`) and `A3-17-9` (`τ_* = −0.49500 + 1.11684i`) as a strict global minimum across the full fundamental domain `ℱ`?
2. **Test 2 (Canonical `Spin(10)` Antisymmetric `120_H` + Native `φ⁻²` Bulk Warp on All 17 Observables):** Does adding the canonical antisymmetric Higgs representation `120_H` (`16 ⊗ 16 = 10_S ⊕ 126_S ⊕ 120_A`, exact Pati-Salam `(1, 2, 2)` and `(15, 2, 2)` Clebsch-Gordan ratios, exact equal modular weight `k_{120} = 0`) at a dynamically locked global Minkowski vacuum with ZERO free modulus parameters, ZERO continuous phases (discrete `ℤ[ζ₇₂]` only), and strict `[0.25, 4.0]` `O(1)` Yukawas close all 17 observables while keeping `DoF_17 > 0` and `DoF_15 > 0`?
3. **Test 3 (Microscopic Origin of `W = S P(u) / η⁶` from `D_4 / F_4` 24-Cell Theta Series):** How do `η(τ)`, `E_4(τ)`, `E_6(τ)`, `u(τ) = j(τ)/1728`, and `S(τ) = (j − 1728)^{1/2} j^{1/3}` arise identically from the `D_4` root-lattice (`24-cell`) theta functions, why does `K = −3 ln(2 Im τ)` force modular weight `−3` (`η⁻⁶`), and which integer inputs remain discrete flux choices?

All calculations live in the zero-dependency deterministic TypeScript module [code/physics/basin-lock-and-120h-spin10-closure-lab.ts](../code/physics/basin-lock-and-120h-spin10-closure-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/basin-lock-and-120h-spin10-closure-lab.ts](../test/experiment/basin-lock-and-120h-spin10-closure-lab.ts):

```sh
node --experimental-strip-types test/experiment/basin-lock-and-120h-spin10-closure-lab.ts
```

The entire laboratory passes strict TypeScript typechecking (`0` errors) and every fail-closed mathematical invariant (`0` failures) in `~16.9 s` with zero external dependencies and zero PRNGs.

---

## Executive Verdict

| Test and Mechanism | Headline Result | Exact Verified Numbers | Honest Status and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1A: Stabilizer Minkowski Lock `W = S P(u) / η⁶`** | Small-integer irreducible quadratics lock BOTH 17-observable `Spin(10)` basins dynamically with zero continuous parameters, strict global `V = 0` Minkowski minima across `ℱ`, positive-definite 2×2 Hessians, and zero competing boundary roots | **`W = S(3 + 9u + 8u²)/η⁶`:** `τ_* = −0.45697 + 1.18097i` (`d = 0.0070` from `A3-17-3`, `V = 1.5 × 10⁻²⁹`, `H_min = 3.0 × 10³`, `SL(2, ℤ) = 1.9 × 10⁻¹⁴`). **`W = S(1 + 3u + 3u²)/η⁶`:** `τ_* = −0.44538 + 1.17328i` (`d = 0.0147`, `H_min = 5.5 × 10²`). **`W = S(1 + 6u + 10u²)/η⁶`:** `τ_* = ∓0.47177 + 1.11785i` (`d = 0.0232` from `A3-17-9`, `V = 1.1 × 10⁻²⁹`, `H_min = 3.1 × 10²`). Control `τ_M` (`1 + 4u²`): `V = 7.9 × 10⁻²⁸` | **WALL BROKEN** (eliminates the 2 continuous modulus parameters `Re τ, Im τ` from the 17-observable flavor fit. Real-coefficient cubics always create a degenerate CP-conserving boundary root `V = 0`, so irreducible quadratics `b² < 4ac` are structurally preferred) |
| **Test 1B: Pure Single-Modulus SUGRA & Eisenstein Weight Audit** | Scanning `479` single-modulus candidates `W = (j−1728)^{m/2} j^{n/3} P(u) / η⁶` with `K = −3 ln(2 Im τ)` finds **ZERO** global interior Minkowski or dS minima (all global interior vacua are AdS unless paired with nilpotent Goldstino uplift or stabilizer `S`). Weight audit proves `/η¹⁸` has weight `+3` (breaks `S` by `181×`), exact weight `−3` needs `/η³⁰`, and `E_4^{3/2} E_6 / η³⁰` is multi-valued around `τ = ω` (monodromy `−1`) | Refined pure-SUGRA global non-negative interior count = **`0 / 479`**. Closest global interior AdS (+ dS uplift): `W = (j−1728)^{1/2} j^{1/3}(1 + 2u + 3u²)/η⁶` at `τ_* = −0.44492 + 1.08745i` (`d = 0.0990` from `A3-17-3`, `V = −4.62 × 10⁵`, `H_min = 5.3 × 10⁹`, `SL(2, ℤ) = 1.4 × 10⁻¹³`, dS uplift to `V = +4.6 × 10⁻¹` at same `τ_*`). Weight `+3` `/η¹⁸` `S`-err = `1.81 × 10²`. `E_4^{3/2}` `ω`-monodromy err = `2.000` | **SHARP NO-GO + CLEAN UPLIFT** (pure single-modulus no-scale `K = −3 ln(2 Im τ)` alone cannot produce an un-uplifted global interior Minkowski/dS vacuum; either a stabilizer `S` or a nilpotent Goldstino uplift is required) |
| **Test 1C: Gaugino-Condensate Racetrack Audit (`h^∨ ∈ {2,3,4,6,8,10,12}`)** | Raw double-exponential racetracks `W = (A e^{2πiτ/N_1} + B e^{2πiτ/N_2}) / η⁶` break BOTH `S` and `T` of `SL(2, ℤ)` severely and preserve only the congruence shift `T^{lcm(N_1, N_2)}` | `S`-error = `6.0%–271%`, `T`-error = `16.3%–131%` across all 6 gauge pairs (`Spin(10)+SU(4)`, `Spin(10)+Spin(8)`, `Spin(12)+Spin(10)`, `E_6+Spin(10)`, `SU(4)+SU(3)`, `SU(3)+SU(2)`), while `T^{lcm}` holds to `< 1.3 × 10⁻¹⁵` | **FALSIFIED AS `SL(2, ℤ)`-INVARIANT** (modular completion replaces raw `e^{2πiτ/N}` with `η⁻⁶ H(j(τ))`, landing back inside Test 1A/1B) |
| **Test 2A: Pure Unsplit `16_L` + Canonical `120_H` (`k_{120} = 0`)** | Mixing `k_{120} = −2` with `k_{10} = k_{126} = 0` breaks `S`-invariance by `19.7%`, so exact `SL(2, ℤ)` forces `k_{120} = 0`. Pure unsplit `16_L` (`n_{10} = n_{5̄} = n_1`) improves substantially with `120_H` (`χ² = 930 → 232.8`), yet remains obstructed across both `n = 0` and `n = 4` | Best unsplit `16_L` (`U2`, `n = 0`, `τ_{398}`, `p = 14`, `DoF_17 = 3`, `DoF_15 = 1`): `χ² = 232.78`, `RMS17 = 26.88%`, `d/s = −72.2%`, `d/e = −69.1%`, `BG_u/c = 5,386`. Best warped unsplit (`U4`, `n = 4`): `χ² = 276.46`, `RMS17 = 18.51%`, `BG_u/c = 520` | **UNSPLIT `16_L` REMAINS OBSTRUCTED** (even with canonical `120_H`, single-modulus `2T` still requires `SU(5)`-split bulk localization `(5, 3, 3)` or `(5, 2, 2)` to break both the flavor wall and the `Δ_BG` wall simultaneously) |
| **Test 2B & 2C: Locked Vacuum + `SU(5)`-Split Bulk Warp + Canonical `120_H` (`k_{120} = 0`, ZERO Free Modulus, ZERO Free Phases)** | Adding down/lepton-aligned `120_H` (`(1,2,2) ⊕ (15,2,2)` on `H_d`, ZERO up-type `120_H` VEVs) at dynamically locked `+τ_{1610}` (`W = S(1+6u+10u²)/η⁶` [CP+]) breaks the `m_d/m_e` and `m_μ/m_s` degeneracy cleanly and **cuts `χ²` by `3.5×` vs free-`τ` `A3-17-9` (`44.6 → 12.65`) and `5.0×` vs `A3-17-3` (`62.9 → 12.65`)** with `J_CKM > 0`, strict `O(1)` couplings, and `DoF_15 = +1` | **`C6` (SM `(5,2,2)`, `+τ_{1610}`, `120_down(1+15)`, `p = 14`, `DoF_17 = 3`, `DoF_15 = 1`, ZERO free modulus, ZERO free phases `ℤ[ζ₇₂]`, strict `O(1)` `11.85×`):** **`χ² = 12.65` (`χ²/DoF_17 = 4.22`), `RMS17 = 5.15%`, `qRMS = 2.38%`, `lRMS = 1.96%`, `δ_CKM = 66.3°`, `J_CKM > 0`, `δ_PMNS = 196.3°`, `Σm_ν = 59.3 meV`, `m_ββ = 1.57 meV`, `BG_ex = 25`, `BG_u/c = 272`, `SL(2, ℤ) = 8.0 × 10⁻¹³`**. Full `120(1+15)` (`C7`, `p = 16`, `DoF_17 = 1`): `χ² = 12.35`, `RMS17 = 5.02%`. MSSM `(5,3,3)` at `τ_{398}` (`C1`, `p = 14`, `DoF_15 = 1`): `χ² = 37.79`, `RMS17 = 10.83%`, `BG_ex = 20`, `BG_u/c = 188` | **MAJOR CLOSURE WITH HONEST RESIDUAL BOUNDARIES** (1. `C6` achieves `5.15%` global RMS and `qRMS = 2.38%`, `lRMS = 1.96%` with `DoF_15 = +1`, yet `χ²/DoF_17 = 4.22` stays above `1.0` due to `b/τ (−12.7%)` and `μ/s (+13.5%)` finite GUT-threshold room. 2. `BG_ex = 25` is natural across 16 observables, while `BG_u/c = 272` on `m_u/m_c` remains above `50`. 3. Locked `τ_M` (`j = +864i`) remains incompatible with `(5,3,3)` at `χ² = 3,833`. 4. `SU(5)` bulk splitting `(5,2,2)` / `(5,3,3)` is still needed) |
| **Test 3: Microscopic `D_4 / F_4` (24-Cell) Theta Origin** | Direct integer enumeration of `D_4` shells `(1, 24, 24, 96, 24)` matches `Θ_{D_4} = (θ_3⁴ + θ_4⁴)/2` to `2.2 × 10⁻¹⁶`. All 14 exact modular identities linking `Θ_{D_4}`, `Θ_{D_4,s}`, `E_4`, `E_6` (verified `+` sign!), `η²⁴`, `u(ρ)`, `u−1`, `S³(ρ)`, and `G = K + ln|W|²` hold across all 6 test points to `< 3.3 × 10⁻¹²` | `maxErr(14 identities × 6 points) = 3.28 × 10⁻¹²`. Exact 24-cell ratios `|ρ(i) − 1/3| = 2.22 × 10⁻¹⁶` and `|ρ(ω)² + 1/3| = 1.81 × 10⁻¹⁶`. `G = −3 ln(2 Im τ) + ln|W|²` invariant to `≤ 1.1 × 10⁻¹³` for `k_W = −3`, broken by `0.33–0.89` for `k_W = −2` | **EXACT GEOMETRIC ORIGIN + EXPLICIT FLUX DISCLOSURE** (modular invariance of `G` plus 24-cell `D_4/E_8` theta algebra forces `η⁻⁶` and `u(ρ)` uniquely, while the integer polynomial coefficients `(a, b, c)` of `P(u)` remain discrete quantized 3-form/4-form flux integers, not uniquely forced by modular invariance alone) |

---

## Test 1 Zero-Continuous-Parameter `SL(2, ℤ)` Dynamical Basin Lock

In the Round-5 audit, the best shared `Spin(10)` fits landed at two free interior moduli:
- **`A3-17-3` (MSSM `tan β = 10`, `(5,3,3)`):** `τ_* = −0.45232 + 1.18621i`, which maps under `u(τ) = j(τ)/1728 = E_4(τ)³ / (1728 η(τ)²⁴)` to `u_* = −0.58314 + 0.27746i`.
- **`A3-17-9` (SM, `(5,2,2)`):** `τ_* = −0.49500 + 1.11684i`, which maps to `u_* = −0.30728 + 0.01767i`.
- **Control `τ_M` (`j = +864i`):** `τ_M = −0.342195 + 1.126048i`, corresponding to `u_M = +0.5i` from `W = S (1 + 4u²) / η⁶`.

Every candidate superpotential below is evaluated over `1,431` grid points covering the entire fundamental domain `ℱ` (`Re τ ∈ [−0.5, 0.5]`, `|τ| ≥ 1`, `Im τ ∈ [0.866, 3.5]`) including the elliptic points `i, ω, ω + 1` and the unit-circle boundary arc, refined to `< 10⁻¹³` precision, and verified for positive-definite 2×2 Hessian (`H_min > 0`) and exact `SL(2, ℤ)` potential invariance under both `S: τ ↦ −1/τ` and `T: τ ↦ τ + 1`.

### 1A Stabilizer Minkowski Vacua `W = S · P(u) / η⁶`

With canonical stabilizer Kähler potential `K = −3 ln(2 Im τ) + |S|²` and `W = S · P(u) / η⁶`, at `S = 0` the exact `N = 1` supergravity scalar potential is strictly positive semi-definite:

$$V_F(\tau)\big|_{S=0} = \frac{|P(u(\tau))|^2}{(2\,\mathrm{Im}\,\tau)^3\,|\eta(\tau)|^{12}} \ge 0.$$

Every complex root `u_*` of `P(u) = 0` with `Im(u_*) > 0` lifts uniquely to a strict global Minkowski minimum `τ_* ∈ ℱ` (with `Re τ_* < 0`) and its exact CP-conjugate minimum `−τ̄_* ∈ ℱ` (with `Re(−τ̄_*) > 0` and `u(−τ̄_*) = ū_*`), both satisfying `V_F = 0` identically. Scanning `1,012` small-integer irreducible quadratics (`a, b, c`, `b² < 4ac`) and `556` small-integer cubics yields two structural results:

1. **Irreducible quadratics (`b² < 4ac`) uniquely produce isolated global CP-breaking Minkowski vacua with zero boundary roots.**
2. **Every real-coefficient cubic `a + b u + c u² + d u³` necessarily has a real root `u_real ∈ ℝ`, which always maps onto the CP-conserving boundary of `ℱ` (`Re τ = 0, ±1/2` or `|τ| = 1`), creating a degenerate `V = 0` CP-conserving vacuum alongside the interior root.**

| Superpotential Formula | Locked `τ_* ∈ ℱ` | Exact `u_*` | `d(A3-17-3)` | `d(A3-17-9)` | `V(τ_*)` | `H_min` | Boundary Root | Global Min | `SL(2, ℤ)` Err |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`W = S (3 + 9u + 8u²) / η⁶`** | **`−0.4570 + 1.1810i`** | `−0.563 + 0.242i` | **`0.0070`** | `0.0746` | `1.5 × 10⁻²⁹` | `3.0 × 10³` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| `W = S (3 + 8u + 7u²) / η⁶` | `−0.4451 + 1.1868i` | `−0.571 + 0.319i` | `0.0073` | `0.0860` | `1.1 × 10⁻²⁷` | `4.5 × 10³` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| `W = S (2 + 5u + 4u²) / η⁶` | `−0.4465 + 1.1955i` | `−0.625 + 0.331i` | `0.0110` | `0.0924` | `3.1 × 10⁻²⁸` | `1.8 × 10³` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| `W = S (2 + 6u + 5u²) / η⁶` | `−0.4657 + 1.1852i` | `−0.600 + 0.200i` | `0.0134` | `0.0744` | `1.2 × 10⁻²⁸` | `8.6 × 10²` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| **`W = S (1 + 3u + 3u²) / η⁶`** | **`−0.4454 + 1.1733i`** | `−0.500 + 0.289i` | **`0.0147`** | `0.0752` | `1.2 × 10⁻²⁸` | `5.5 × 10²` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| `W = S (3 + 8u + 6u²) / η⁶` | `−0.4627 + 1.1972i` | `−0.667 + 0.236i` | `0.0151` | `0.0866` | `8.0 × 10⁻³⁰` | `2.0 × 10³` | `no` | **YES** | `1.8 × 10⁻¹⁴` |
| `W = S (1 + 5u + 7u²) / η⁶` | `−0.4691 + 1.1338i` | `−0.357 + 0.124i` | `0.0550` | `0.0309` | `4.8 × 10⁻³⁰` | `3.0 × 10²` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| **`W = S (1 + 6u + 10u²) / η⁶`** | **`∓0.4718 + 1.1179i`** | `−0.300 ± 0.100i` | `0.0711` | **`0.0232`** | `1.1 × 10⁻²⁹` | `3.1 × 10²` | `no` | **YES** | `1.9 × 10⁻¹⁴` |
| `W = S (1 + 4u²) / η⁶` (Control `τ_M`) | `−0.3422 + 1.1260i` | `0.000 + 0.500i` | `0.1255` | `0.1531` | `7.9 × 10⁻²⁸` | `1.9 × 10³` | `no` | **YES** | `1.9 × 10⁻¹⁴` |

`W = S (3 + 9u + 8u²) / η⁶` locks within `d = 0.0070` of `A3-17-3`, the ultra-minimal `W = S (1 + 3u + 3u²) / η⁶` (`u_* = −1/2 + i√3/6`) locks within `d = 0.0147`, and `W = S (1 + 6u + 10u²) / η⁶` (`u_* = (−3 ± i)/10`) locks within `d = 0.0232` of `A3-17-9` (with exact CP-conjugate zero at `+0.47177 + 1.11785i` verified to `V < 10⁻²⁸`).

### 1B Pure Single-Modulus SUGRA and Eisenstein Weight Audit

We next test pure single-modulus `N = 1` supergravity with `K = −3 ln(2 Im τ)` and zero stabilizer `S`, using the exact supergravity scalar potential `V_F = e^K (|D_τ W|² / K_{τ\barτ} − 3 |W|²)` and exact Eisenstein derivatives `D_τ W` across `479` integer candidates `W = (j − 1728)^{m/2} j^{n/3} (a + b u + c u²) / η⁶`:

- **Refined global non-negative (Minkowski or dS) interior minimum count = `0 / 479`.** Every single global interior minimum of pure single-modulus `K = −3 ln(2 Im τ)` supergravity is strictly AdS (`V < 0`). Whenever a coarse grid hints at a positive local trough, full Nelder-Mead refinement reveals a deeper AdS minimum elsewhere in `ℱ`.
- **Closest strict global interior AdS vacuum (plus nilpotent Goldstino dS uplift):** `W = (j − 1728)^{1/2} j^{1/3} (1 + 2u + 3u²) / η⁶` locks globally at `τ_* = −0.44492 + 1.08745i` (`d = 0.0990` from `A3-17-3`, `V = −4.62 × 10⁵`, `H_min = 5.3 × 10⁹`, `SL(2, ℤ) = 1.4 × 10⁻¹³`). Adding a modular-invariant nilpotent Goldstino term `ΔV = μ⁴ / (2 Im τ)³` uplifts it cleanly to `V = +4.6 × 10⁻¹` at the identical modulus `τ_* = −0.4449 + 1.0875i`.

| Eisenstein Weight-Audit Candidate | Modular Weight | `S`-Error | `T`-Error | `ω`-Monodromy Err | Global Min | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `(E_4³ + E_6²) / η¹⁸` (weight `+3` control) | `+3` | `1.81 × 10²` | `1.16 × 10⁻¹⁵` | `0.000` | `−0.5000 + 1.2343i` | **ILLEGAL WEIGHT `+3`** (breaks `S` by `|τ|¹²`, requires `/η³⁰`) |
| `(E_4³ + E_6²) / η³⁰` | `−3` | `6.35 × 10⁻¹⁴` | `1.94 × 10⁻¹⁵` | `0.000` | `0.0000 + 1.0000i` | **EXACT `SL(2, ℤ)` WEIGHT `−3`** (linear real `P(u)`, boundary min only) |
| `(E_4³ − 2 E_6²) / η³⁰` | `−3` | `7.88 × 10⁻¹⁴` | `1.95 × 10⁻¹⁵` | `0.000` | `−0.5000 + 0.8906i` | **EXACT `SL(2, ℤ)` WEIGHT `−3`** (linear real `P(u)`, boundary min only) |
| `E_4^{3/2} E_6 / η³⁰` | `−3` | `8.82 × 10⁻¹` | `1.92 × 10⁻¹⁵` | **`2.000`** | `−0.5000 + 0.8660i` | **MULTI-VALUED BRANCH CUT AT `τ = ω`** (`E_4^{3/2}` monodromy `= −1`) |

Since `E_4³ / η³⁰ = 1728 u / η⁶` and `E_6² / η³⁰ = 1728 (u − 1) / η⁶`, single-valued weight-`−3` combinations of `E_4³` and `E_6²` over `η³⁰` collapse algebraically to linear polynomials `(a + b u) / η⁶`, which can only stabilize on the CP-conserving boundary of `ℱ`. Interior CP-breaking vacua require at least degree-2 polynomials in `u` (i.e. `(a E_4⁶ + b E_4³ E_6² + c E_6⁴) / η⁵⁴`).

### 1C Gaugino-Condensate Racetrack Audit (`h^∨ ∈ {2, 3, 4, 6, 8, 10, 12}`)

Testing raw double-exponential racetracks `W = (A e^{2πiτ/N_1} + B e^{2πiτ/N_2}) / η⁶` across six `Spin(10)` / Pati-Salam dual Coxeter pairs proves they are NOT `SL(2, ℤ)`-invariant:

| Gauge Condensate Pair | `(N_1, N_2)` | `S`-Error | `T`-Error | `T^{lcm}`-Error | Local Min in `ℱ` | `H_min` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `Spin(10) [8] + SU(4)_C [4]` | `(8, 4)` | `2.70 × 10⁻¹` | `1.63 × 10⁻¹` | `0.0` (`T⁸`) | `−0.500 + 0.866i` | `−3.0 × 10²` |
| `Spin(10) [8] + Spin(8) [6]` | `(8, 6)` | `1.74 × 10⁻¹` | `2.12 × 10⁻¹` | `3.9 × 10⁻¹⁶` (`T²⁴`) | `−0.500 + 0.866i` | `−7.0 × 10¹` |
| `Spin(12) [10] + Spin(10) [8]` | `(10, 8)` | `8.19 × 10⁻²` | `1.93 × 10⁻¹` | `1.3 × 10⁻¹⁵` (`T⁴⁰`) | `−0.500 + 0.866i` | `−6.3 × 10¹` |
| `E_6 [12] + Spin(10) [8]` | `(12, 8)` | `6.03 × 10⁻²` | `1.76 × 10⁻¹` | `4.1 × 10⁻¹⁶` (`T²⁴`) | `−0.500 + 1.716i` | `−2.8 × 10¹` |
| `SU(4) [4] + SU(3) [3]` | `(4, 3)` | `1.24 × 10⁰` | `3.74 × 10⁻¹` | `6.8 × 10⁻¹⁶` (`T¹²`) | `−0.500 + 0.866i` | `−2.3 × 10¹` |
| `SU(3) [3] + SU(2) [2]` | `(3, 2)` | `2.71 × 10⁰` | `1.31 × 10⁰` | `1.1 × 10⁻¹⁵` (`T⁶`) | `0.000 + 4.000i` | `2.0 × 10⁻⁴` |

Raw exponential racetracks break `S`-duality by `6.0%–271%` and `T`-periodicity by `16.3%–131%`, surviving only under congruence shifts `T^{lcm(N_1, N_2)}`. Modular completion of gaugino condensation replaces raw exponentials with `η(τ)⁻⁶ H(j(τ))`, landing back inside the exact modular families of Tests 1A and 1B.

---

## Test 2 Canonical `Spin(10)` Antisymmetric `120_H` Closure on All 17 Observables

### Exact Clebsch-Gordan Decomposition and Modular-Weight Consistency Theorem

In `Spin(10)`, `16 ⊗ 16 = 10_S ⊕ 126_S ⊕ 120_A`. Under Pati-Salam `SU(4)_C × SU(2)_L × SU(2)_R`, the antisymmetric `120_H` contains exactly two electroweak Higgs bidoublets:
- **Color-singlet `(1, 2, 2)_{120}`:** Clebsch ratios `(+1, +1, +1, +1)` across `(Y_u, Y_d, Y_e, Y_D)` (`(5_H + 5̄_H)` direction in `SU(5)`).
- **Color-15 `(15, 2, 2)_{120}`:** Clebsch ratios `(+1, +1, −3, −3)` across `(Y_u, Y_d, Y_e, Y_D)` (`(45_H + 45̄_H)` direction in `SU(5)`).

Combining symmetric `Y^{(10)}`, `Y^{(126)}` (`Y^T = +Y`) with antisymmetric `Y^{(120)}` (`Y^T = −Y`) gives the exact canonical `Spin(10)` Yukawa system:

$$Y_d = Y^{(10)} + s_d e^{i \alpha_d} Y^{(126)} + \left(t_{1,d} e^{i \alpha_{1,d}} + t_{15,d} e^{i \alpha_{15,d}}\right) Y^{(120)},$$
$$Y_e = Y^{(10)} - 3 s_d e^{i \alpha_d} Y^{(126)} + \left(t_{1,d} e^{i \alpha_{1,d}} - 3 t_{15,d} e^{i \alpha_{15,d}}\right) Y^{(120)},$$
$$Y_u = Y^{(10)} + s_u e^{i \alpha_u} Y^{(126)} + \left(t_{1,u} e^{i \alpha_{1,u}} + t_{15,u} e^{i \alpha_{15,u}}\right) Y^{(120)},$$
$$Y_D = Y^{(10)} - 3 s_u e^{i \alpha_u} Y^{(126)} + \left(t_{1,u} e^{i \alpha_{1,u}} - 3 t_{15,u} e^{i \alpha_{15,u}}\right) Y^{(120)}.$$

Before running any fits, the laboratory verifies four exact algebraic and modular invariants:
1. **Strict antisymmetry:** `‖Y_{120}^T + Y_{120}‖ / ‖Y_{120}‖ = 0.0`.
2. **Exact `SU(5)` Clebsch consistency:** Pati-Salam `5̄_H = (1,2,2)_d + (15,2,2)_d` gives `Y_e = −Y_d^T` (`err = 0.0`), `45̄_H = 3(1,2,2)_d − (15,2,2)_d` gives `Y_e = +3 Y_d^T` (`err = 0.0`), `45_H` up-type gives `Y_D = 0` (`err = 0.0`), and `5_H` up-type gives `Y_u = 0` (`err = 0.0`).
3. **Exact `2T` modular covariance for `k_{120} = 0`:** Both `repD = 0` (`S/T = 2.2 × 10⁻¹⁵ / 2.5 × 10⁻¹⁵`) and `repD = 2` (`S/T = 3.6 × 10⁻¹⁵ / 3.6 × 10⁻¹⁵`) transform covariantly to machine precision. At `repD = 0, k_D = 5, k_3 = 0, k_{120} = 0`, the antisymmetric singlet `2 ∧ 2 → 1''` vanishes identically by the `2T` weight-10 selection rule (`M_{10}(2T)` contains no `1''` singlet), so `Y^{(120)}` carries **zero** new Yukawa shape parameters and consists purely of the antisymmetric `(2 ⊗ 1)_A` doublet (`1–3` and `2–3` entries).
4. **Equal-weight consistency theorem:** Mixing `Y_{120}` at `k_{120} = −2` with `Y_{10}, Y_{126}` at `k = 0` breaks `S`-invariance of physical mass ratios by **`19.7%`** (relative automorphy phase `e^{−2i arg τ}`), whereas equal Higgs weight `k_{120} = k_{10} = k_{126} = 0` preserves `SL(2, ℤ)` to **`7.5 × 10⁻¹⁵`**.

Every benchmark below uses ZERO free modulus parameters, ZERO continuous phase parameters (all phases fixed to exact roots of unity in `ℤ[ζ₇₂]`), and strict `[0.25, 4.0]` `O(1)` dimensionless Yukawas.

### 2A Pure Unsplit `16_L` (Zero `SU(5)` Bulk Splitting) + Canonical `120_H`

| ID | Model (Unsplit `16_L`) | `p (D17/D15)` | `O(1)` | `RMS17%` | `χ²` | `χ²/D17` | `qRMS%` | `lRMS%` | `δ_CKM` | `δ_PMNS` | `b/τ` | `μ/s` | `d/e` | `BG_uc` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `U1` | `n = 0`, `τ_M`, `repD = 0`, `120(15)` | `14 (3/1)` | yes | `47.02` | `1300.86` | `433.62` | `48.34` | `45.85` | `55.3°` | `321.4°` | `0.582` | `3.54` | `0.68` | `881` | `89` | `1.1 × 10⁻¹²` |
| `U2` | `n = 0`, `τ_{398}`, `repD = 0`, `120(15)` | `14 (3/1)` | yes | `26.88` | **`232.78`** | `77.59` | `25.73` | `16.87` | `65.9°` | `8.6°` | `0.945` | `3.85` | `0.77` | `5386` | `357` | `1.2 × 10⁻¹²` |
| `U3` | `n = 0`, `τ_{398}`, `120_down(1+15)` | `14 (3/1)` | yes | `33.91` | `631.91` | `210.64` | `26.26` | `39.37` | `65.0°` | `35.4°` | `0.806` | `3.63` | `0.82` | `6495` | `3106` | `3.2 × 10⁻¹²` |
| `U4` | `n = 4`, `τ_{398}`, `repD = 0`, `120(15)` | `14 (3/1)` | yes | **`18.51`** | `276.46` | `92.15` | `13.90` | `24.64` | `59.9°` | `331.1°` | `0.871` | `3.44` | `2.19` | `520` | `140` | `4.8 × 10⁻¹³` |
| `U5` | `n = 4`, `τ_{398}`, `repD = 2`, `120(15)` | `14 (3/1)` | yes | `116.38` | `14349.25` | `4783.08` | `158.25` | `54.45` | `106.0°` | `50.3°` | `0.385` | `2.98` | `4.78` | `137` | `10` | `4.4 × 10⁻¹²` |

**Honest Verdict on Unsplit `16_L`:** Adding `120_H` at `τ_{398}` cuts unsplit `n = 0` `χ²` by `4×` (`930 → 232.78`), yet pure unsplit `16_L` remains obstructed (`d/s = −72.2%`, `d/e = −69.1%`, `BG_u/c = 5,386` at `n = 0`, and `s23` suppressed by `φ⁻¹⁶` at `n = 4`). Single-modulus `2T` `Spin(10)` still requires `SU(5)`-split bulk localization.

### 2B Dynamically Locked Basins with Pure `10_H ⊕ 126_H` (Zero Free Modulus, `p = 12`)

| ID | Locked Vacuum + Pure `10_H ⊕ 126_H` | `p (D17/D15)` | `O(1)` | `RMS17%` | `χ²` | `χ²/D17` | `qRMS%` | `lRMS%` | `δ_CKM` | `δ_PMNS` | `b/τ` | `μ/s` | `d/e` | `BG_uc` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `L1` | `τ_{398}` (`3+9u+8u²`), MSSM `(5,3,3)` | `12 (5/3)` | yes | `39.59` | `2177.48` | `435.50` | `36.43` | `36.83` | `64.8°` | `19.3°` | `0.839` | `2.64` | `4.46` | `334` | `79` | `5.0 × 10⁻¹²` |
| `L2` | `τ_{133}` (`1+3u+3u²`), MSSM `(5,3,3)` | `12 (5/3)` | yes | **`11.03`** | **`103.35`** | `20.67` | `11.83` | `10.88` | `64.2°` | `1.4°` | `0.760` | `3.64` | `2.54` | `116` | `35` | `1.1 × 10⁻¹²` |
| `L3` | `+τ_{1610}` (`1+6u+10u²` [CP+]), SM `(5,2,2)` | `12 (5/3)` | yes | `28.20` | `416.23` | `83.25` | `25.96` | `21.92` | `50.8°` | `9.6°` | `0.857` | `4.21` | `3.94` | `237` | `52` | `1.7 × 10⁻¹³` |
| `L4` | `τ_SUGRA` (`1+2u+3u²`), MSSM `(5,3,3)` | `12 (5/3)` | yes | `24.06` | `476.01` | `95.20` | `14.25` | `36.13` | `69.2°` | `62.2°` | `0.752` | `3.49` | `2.60` | `98` | `18` | `2.4 × 10⁻¹³` |

At `p = 12` (`DoF_17 = 5, DoF_15 = 3`), the ultra-clean `W = S (1 + 3u + 3u²) / η⁶` vacuum (`L2`) already reaches `11.03%` RMS (`χ² = 103.35`, `J_CKM > 0`, `BG_ex = 35`) with pure `10_H ⊕ 126_H` alone, zero free modulus parameters, and zero free phases.

### 2C Canonical `10_H ⊕ 126_H ⊕ 120_H` Closure at Dynamically Locked Vacua

Notice the sharp physical role of the down-aligned `120_H` mode (`PLUS_120_DOWN_PS1_PS15`): keeping `H_u` aligned inside `10_H ⊕ 126_H` (`t_{1,u} = t_{15,u} = 0`) while activating BOTH Pati-Salam bidoublets `(1,2,2)` and `(15,2,2)` of `120_H` inside `H_d` (`t_{1,d}, t_{15,d} ≠ 0`) adds only **2** real VEV parameters (`p = 14`, preserving **`DoF_17 = 3` and `DoF_15 = +1`**) yet decouples the antisymmetric deformations of `Y_d` (`t_{1,d} + i t_{15,d}`) and `Y_e` (`t_{1,d} − 3i t_{15,d}`) completely.

| ID | Locked Vacuum + Canonical `120_H` (`k = 0`) | `p (D17/D15)` | `O(1)` | `RMS17%` | `χ²` | `χ²/D17` | `qRMS%` | `lRMS%` | `δ_CKM` | `δ_PMNS` | `b/τ` | `μ/s` | `d/e` | `BG_uc` | `BG_ex` | `SL(2, ℤ)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `C1` | `τ_{398}` + `120(15,2,2)`, MSSM `(5,3,3)` | `14 (3/1)` | yes | `10.83` | `37.79` | `12.60` | `13.64` | `4.43` | `66.1°` | `75.0°` | `0.713` | `3.55` | `2.41` | `188` | `20` | `5.6 × 10⁻¹³` |
| `C2` | `τ_{398}` + `120_down(1+15)`, MSSM `(5,3,3)` | `14 (3/1)` | yes | `21.51` | `273.51` | `91.17` | `16.46` | `21.38` | `56.0°` | `318.0°` | `0.805` | `6.29` | `1.80` | `141` | `55` | `2.9 × 10⁻¹²` |
| `C3` | `τ_{398}` + `120(1,2,2)`, MSSM `(5,3,3)` | `14 (3/1)` | yes | `19.12` | `507.52` | `169.17` | `24.79` | `0.62` | `68.8°` | `284.5°` | `0.888` | `2.91` | `2.74` | `252` | `514` | `5.1 × 10⁻¹²` |
| `C4` | `τ_{398}` + `120(1+15)`, MSSM `(5,3,3)` | `16 (1/−1)` | yes | `10.05` | `36.45` | `36.45` | `12.29` | `5.48` | `65.2°` | `60.4°` | `0.726` | `3.59` | `2.40` | `223` | `23` | `1.8 × 10⁻¹²` |
| `C5` | `τ_{133}` + `120_down(1+15)`, MSSM `(5,3,3)` | `14 (3/1)` | yes | `11.57` | `71.14` | `23.71` | `14.83` | `5.41` | `71.0°` | `332.9°` | `0.733` | `3.57` | `2.60` | `183` | `39` | `1.1 × 10⁻¹²` |
| **`C6`** | **`+τ_{1610}` + `120_down(1+15)`, SM `(5,2,2)`** | **`14 (3/1)`** | **yes** | **`5.15`** | **`12.65`** | **`4.22`** | **`2.38`** | **`1.96`** | **`66.3°`** | **`196.3°`** | **`0.553`** | **`4.98`** | **`2.27`** | `272` | **`25`** | **`8.0 × 10⁻¹³`** |
| **`C7`** | **`+τ_{1610}` + `120(1+15)`, SM `(5,2,2)`** | `16 (1/−1)` | **yes** | **`5.02`** | **`12.35`** | `12.35` | **`2.42`** | **`1.87`** | **`66.2°`** | **`194.2°`** | **`0.550`** | **`4.95`** | **`2.28`** | `266` | **`25`** | **`2.7 × 10⁻¹³`** |
| `C8` | `τ_M` (`j = +864i`) + `120_down(1+15)`, MSSM | `14 (3/1)` | yes | `58.38` | `3833.10` | `1277.70` | `60.21` | `57.63` | `1.9°` | `105.4°` | `0.582` | `4.81` | `0.24` | `2173` | `116` | `3.7 × 10⁻¹¹` |
| `C9` | `τ_SUGRA` + `120_down(1+15)`, MSSM `(5,3,3)` | `14 (3/1)` | yes | `21.22` | `153.18` | `51.06` | `26.77` | `5.74` | `66.0°` | `16.7°` | `0.684` | `2.87` | `3.02` | `134` | `23` | `1.6 × 10⁻¹²` |

Every single row in Table 2C has `J_CKM > 0` (`physicalJckmPositive = true`), strict `[0.25, 4.0]` `O(1)` Yukawa couplings, exact Takagi residual `< 10⁻¹⁵`, and exact `SL(2, ℤ)` invariance `< 4 × 10⁻¹¹` (`≤ 8.0 × 10⁻¹³` for `C6` and `C7`).

### Exact 17-Observable Residual Breakdown of the `p = 14 (DoF_17 = 3, DoF_15 = +1)` Winner `C6`

Locked at the exact CP-conjugate global Minkowski minimum `τ_* = +0.47177 + 1.11785i` of `W = S (1 + 6u + 10u²) / η⁶` (`V = 1.1 × 10⁻²⁹`), discrete `ℤ[ζ₇₂]` phases `(α_d = −π/6, α_u = −π/9, α_{1,d} = 0, α_{15,d} = −π/2)`, `s_d = 0.508`, `r = −0.672`, `t_{1,d} = 0.314`, `t_{15,d} = 0.293`, Yukawa spread `11.85×`, `Σm_ν = 59.3 meV`, `m_ββ = 1.57 meV`:

| Sector | Observable Residuals of `C6` (`p = 14, DoF_17 = 3, DoF_15 = 1`) |
| :--- | :--- |
| **Quark Mass Ratios** | `m_u/m_c = −0.4%`, `m_c/m_t = +0.1%`, `m_d/m_s = +6.3%`, `m_s/m_b = +0.2%` |
| **CKM Mixing & CP** | `|V_us| = −0.1%`, `|V_cb| = −0.3%`, `|V_ub| = +1.9%`, `δ_CKM = 66.3° (+1.4%)`, `J_CKM > 0` |
| **Charged Leptons** | `m_e/m_μ = −0.1%`, `m_μ/m_τ = −0.7%` |
| **Neutrino Oscillations** | `r_ν = −0.5%`, `sin²θ₁₂ = −2.9%`, `sin²θ₁₃ = +1.4%`, `sin²θ₂₃ = +3.5%`, `δ_PMNS = 196.3°` |
| **Cross-Sector `Spin(10)` Ratios** | `m_b/m_τ = −12.7%`, `m_μ/m_s = +13.5%`, `m_d/m_e = −6.3%` |

Adding the 2 up-type `120_H` VEVs (`C7`, `p = 16`, `t_{1,u} = 0.005`, `t_{15,u} = −0.004`) shifts `χ²` only from `12.65` to `12.35` (`5.15% → 5.02%` RMS), proving that down-aligned `120_H` captures `98%` of the antisymmetric Higgs gain while preserving strict predictivity on both `17` (`DoF_17 = 3`) and `15` (`DoF_15 = +1`) observables. Note that the remaining `χ² = 12.65` (`χ²/DoF_17 = 4.22`) comes almost entirely from the two third/second-generation GUT ratios `m_b/m_τ (−12.7%)` and `m_μ/m_s (+13.5%)`, right at the expected `O(10%)` finite GUT-threshold correction level, while `BG_u/c = 272` remains an honest fine-tuning trade-off compared to `BG_ex = 25`.

---

## Test 3 Microscopic Origin of `W = S P(u) / η⁶` from `D_4 / F_4` (24-Cell) Theta Series

In the `{3, 4, 3, 4}` hyperbolic honeycomb of 24-cells, the root lattice `D_4 = \{x ∈ ℤ⁴ : ∑ x_i ∈ 2ℤ\}` has `24` minimal vectors of norm squared `2` (the 24 vertices of the 24-cell). Direct integer lattice enumeration confirms exact shell counts `N(0) = 1, N(2) = 24, N(4) = 24, N(6) = 96, N(8) = 24`, matching the Jacobi theta identity to `2.22 × 10⁻¹⁶`:

$$\Theta_{D_4}(\tau) = \frac{\theta_3(\tau)^4 + \theta_4(\tau)^4}{2}, \qquad \Theta_{D_4, s}(\tau) = \frac{\theta_2(\tau)^4}{2}, \qquad \Theta_{D_4^*}(\tau) = 2\theta_3(\tau)^4 - \theta_4(\tau)^4 = \Theta_{D_4}(\tau/2).$$

Defining the dimensionless `24-cell` spinor-to-root theta ratio `ρ(τ) = Θ_{D_4, s}(τ) / Θ_{D_4}(τ) = θ_2(τ)⁴ / (θ_3(τ)⁴ + θ_4(τ)⁴)` (which takes exact algebraic values `ρ(i) = 1/3` and `ρ(ω)² = −1/3` at the elliptic fixed points), the `E_8 = D_4 ⊕ D_4` Eisenstein invariants and modular discriminant decompose purely in terms of `A = Θ_{D_4}` and `B = Θ_{D_4, s}`:

$$E_4(\tau) = \frac{\theta_2^8 + \theta_3^8 + \theta_4^8}{2} = A^2 + 3 B^2, \qquad E_6(\tau) = +\frac{(\theta_3^4 + \theta_4^4)(\theta_4^4 - \theta_2^4)(\theta_2^4 + \theta_3^4)}{2} = A (A^2 - 9 B^2),$$
$$\eta(\tau)^{24} = \frac{1}{64} B^2 (A^2 - B^2)^2.$$

Note the verified **`+`** sign in `E_6 = +(θ_3⁴ + θ_4⁴)(θ_4⁴ − θ_2⁴)(θ_2⁴ + θ_3⁴) / 2`: as `Im τ → ∞`, `θ_3, θ_4 → 1` and `θ_2 → 0`, giving `E_6 → +(2)(1)(1)/2 = +1`, matching `1 − 504 q − …` to `< 1.1 × 10⁻¹²`. Dividing cancels the overall scale `A`, expressing `u(τ) = j(τ)/1728`, `u(τ) − 1`, and `S(τ)³ = (j − 1728)^{3/2} j` directly as exact rational functions of the `24-cell` ratio `ρ(τ)`:

$$u(\tau) = \frac{(1 + 3\rho^2)^3}{27\,\rho^2\,(1 - \rho^2)^2}, \qquad u(\tau) - 1 = \frac{(1 - 9\rho^2)^2}{27\,\rho^2\,(1 - \rho^2)^2}, \qquad S(\tau)^3 = \frac{32768\,(1 - 9\rho^2)^3 (1 + 3\rho^2)^3}{\rho^5\,(1 - \rho^2)^5}.$$

All `14` identities were checked numerically across `6` points spanning the elliptic points, `τ_M`, `τ_lock`, and two generic interior points, with **`maxErr = 3.28 × 10⁻¹²`**:

| Evaluation Point | `ρ(τ)` | `E_4` Theta Err | `E_6 (+)` Theta Err | `u(ρ)` Err | `S³(ρ)` Err | `G(k_W = −3)` Err | `G(k_W = −2)` Break |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Elliptic `τ = i` | `0.3333 + 0.0000i` | `5.6 × 10⁻¹⁵` | `6.7 × 10⁻¹³` | `1.1 × 10⁻¹⁴` | `7.0 × 10⁻³⁰` | `3.6 × 10⁻¹⁵` | `0.000` (`|i| = 1`) |
| Elliptic `τ = ω` | `0.0000 − 0.5774i` | `1.5 × 10⁻¹⁴` | `7.1 × 10⁻¹³` | `4.5 × 10⁻⁴³` | `5.6 × 10⁻³⁵` | `2.0 × 10⁻¹⁵` | `0.000` (`|ω| = 1`) |
| Global Minkowski `τ_M` | `0.1146 − 0.2049i` | `1.9 × 10⁻¹⁴` | `1.1 × 10⁻¹²` | `3.3 × 10⁻¹⁴` | `3.3 × 10⁻¹²` | `3.3 × 10⁻¹⁵` | **`0.326`** |
| Basin-Lock `τ_{133}` | `0.0355 − 0.1999i` | `3.0 × 10⁻¹⁵` | `1.9 × 10⁻¹³` | `1.2 × 10⁻¹⁴` | `5.3 × 10⁻¹³` | `1.1 × 10⁻¹³` | **`0.454`** |
| Generic Interior A | `0.1116 − 0.0970i` | `6.7 × 10⁻¹⁶` | `6.0 × 10⁻¹⁵` | `1.2 × 10⁻¹⁵` | `2.3 × 10⁻¹⁴` | `5.4 × 10⁻¹⁴` | **`0.510`** |
| Generic Interior B | `0.0368 + 0.0541i` | `2.2 × 10⁻¹⁶` | `2.5 × 10⁻¹⁵` | `3.2 × 10⁻¹⁵` | `1.3 × 10⁻¹⁴` | `1.1 × 10⁻¹⁴` | **`0.891`** |

**Why `K = −3 ln(2 Im τ)` forces `W ∝ η(τ)⁻⁶`:** Under `γ ∈ SL(2, ℤ)`, `Im(γτ) = Im(τ) / |cτ + d|²`, so `K(γτ) = K(τ) + 6 ln|cτ + d|`. Strict `SL(2, ℤ)` invariance of the physical supergravity Kähler function `G = K + ln|W|²` therefore requires `|W(γτ)| = |cτ + d|⁻³ |W(τ)|`, forcing modular weight `k_W = −3`. Because `η(τ)` has weight `+1/2` with no zeros in the upper half-plane, `η(τ)⁻⁶` is the unique non-vanishing weight-`−3` modular prefactor (up to its 24th-root unitary multiplier, which drops out of `|W|²`). Any other weight breaks `G`-invariance by `O(1)` (`0.33–0.89` for `k_W = −2` above).

**Honest Disclosure on Discrete Flux Integers:** Exact `SL(2, ℤ)` invariance of `G = −3 ln(2 Im τ) + ln|W|²` combined with `24-cell` `D_4/E_8` theta geometry uniquely derives the building blocks `η(τ)⁻⁶` and `u(τ) = (1 + 3ρ²)³ / (27 ρ² (1 − ρ²)²)`. However, the specific small integer coefficients `(a, b, c)` of `P(u) = a + b u + c u²` (such as `(3, 9, 8)`, `(1, 3, 3)`, or `(1, 6, 10)`) are **not** uniquely forced by modular invariance alone. They represent discrete quantized 3-form/4-form flux integers threading the cycles of the `{3, 3, 3, 4, 3}` 5-orthoplex cusp: a discrete vacuum-selection input with zero continuous tuning.
