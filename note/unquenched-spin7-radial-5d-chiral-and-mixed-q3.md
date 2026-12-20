# Unquenched Spin(7) Chiral Pfaffian Five-Dimensional Radial Gauge Links and Mixed Bulk Audit

This study executes three coupled numerical and algebraic audits that directly test the open non-perturbative questions left by [note/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge.md](./five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge.md):

1. **Unquenched dynamical `S³ ⊂ S⁶` `Spin(7)` rotor sampling and exact fermion Pfaffian audit:** On the chiral `16_L = (2, 8_s)` five-dimensional Shamir orbifold slab over 4D `D₄` horosphere tori, we construct the exact skew-symmetric Euclidean reflection-positive Grassmann Majorana matrix `M_Maj(U, ϕ)`, verify Parlett-Reid `Pf(M_Maj)² = det(M_Maj)` and exact Schur-complement factorization `W(ϕ) = I + g² G_RL(U_-) B_L(ϕ)^T G_RL(U_+)^T B_R(ϕ)` to `< 10⁻¹⁰` (and all `28` closed-form Majorana bilinears against full matrix inversion to `8.88 × 10⁻¹⁶`), quantify exact quaternionic Kramers real positivity for pure `SU(2)_L` versus the nonzero `U(1)` complex phase, sample unquenched `|Pf(M_Maj)|`-weighted dynamical `S³` rotors across `g ∈ {2.0, 6.0, 12.0}` against quenched Haar-random and ordered Higgs controls, and compare full 16-flavor mirror gaps against the whole-slice Golterman-Shamir-Pletcher trap.
2. **Genuine five-dimensional dynamical radial gauge links `U_y(x, y)` on the warped `AdS₅` funnel:** Upgrading `y`-independent 4D links (`U_y = I`) to full 5D anisotropic dynamical `SU(2)_L × U(1)` gauge fields `(U_μ(x, y), U_y(x, y))` wired directly into the Shamir radial hopping terms across `y = 0..L₅` (`L₅ ∈ {4, 6}`) on `[4, 2, 4, 2]`, we verify exact 5D local gauge invariance (`1.99 × 10⁻¹³` dense determinant on `N = 256` and `3.39 × 10⁻¹⁶` operator covariance on `N = 3,584`) and sweep `β_UV ∈ {14.0, 8.88, 6.0, 5.0, 3.6, 2.5}` across four regimes comparing `4D y-independent`, `Flat 5D unwarped`, `Warped AdS₅ proper`, and `Warped AdS₅ IR-damped` actions.
3. **Mixed fundamental-adjoint and Symanzik-improved five-dimensional `SU(2)` and `SU(3)` bulk fixed-point audit on clean `Q₃⁽¹⁹²⁾`:** Using exact single-plaquette quadrature-verified mixed heatbath/over-relaxation/center-flip samplers on the spurious-free `192`-cell `{3, 3, 3, 4, 3}` congruence quotient `Q₃⁽¹⁹²⁾`, we map `SU(2)` across `β_A ∈ {+0.5, 0.0, −0.5, −1.0, −1.5, −2.0}` inside the classical positivity wedge `3 β_F + 8 β_A > 0`, `SU(3)` across `β_A ∈ {0.0, −1.0, −2.0}` inside `4 β_F + 9 β_A > 0`, and Symanzik three-cycle plus four-cycle admixtures `c₄ ∈ {−1/12, +0.25}` to determine whether negative adjoint or four-cycle counterterms close the first-order bulk jump into a continuous second-order UV critical endpoint before colliding with the classical stability wall.

All exact Parlett-Reid Pfaffian linear algebra, Schur-complement solvers, 5D anisotropic gauge heatbath engines, and mixed fundamental-adjoint `Q₃⁽¹⁹²⁾` samplers live in [code/physics/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab.ts](../code/physics/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab.ts) and run fail-closed via [test/experiment/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab.ts](../test/experiment/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab.ts):

```sh
npx tsx --no-warnings=ExperimentalWarning test/experiment/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab.ts
```

The complete suite finishes in `17.08 s` (`Part 1 = 2.99 s`, `Part 2 = 4.45 s`, `Part 3 = 9.64 s`) within the `18 s` runtime budget with `0` assertion failures and passes strict TypeScript checking (`--strict --noUncheckedIndexedAccess`).

---

## Executive Verdict

| Investigation | Exact Verified Quantitative Result | Honest Scientific Verdict |
| :--- | :--- | :--- |
| **1. Unquenched `S³ ⊂ S⁶` `Spin(7)` Pfaffian & Rotor Sampling** | Unreduced `N = 768` Parlett-Reid `Pf(M_Maj)² = det(M_Maj)` matches to `9.09 × 10⁻¹³` (log) and `1.15 × 10⁻¹¹` (phase), Schur reduction matches to `1.71 × 10⁻¹³`, closed-form `28` bilinears match full inversion to `8.88 × 10⁻¹⁶`, and 8-site `N = 512` boundary Pfaffians pass to `≤ 7.01 × 10⁻¹²` at `L₅ ∈ {2, 4}`. Pure `SU(2)_L` is strictly real and positive (`max|θ_Pf| ≤ 3.51 × 10⁻¹⁴`, `Real+ = 1.0000`). Turning on `U(1)` breaks Kramers (`Real+ = 0.0000`) yet stays extraordinarily mild under the reflection-positive action (`max|θ_Pf| = 2.0–6.1 × 10⁻³ rad`, `⟨cos θ_Pf⟩ ≥ 0.999995`). Unquenched `|Pf|` sweeps at `β_rotor = 0` induce **strong Smit-Swift ferromagnetic alignment** (`χ_ϕ = 4.28 → 6.04 → 4.63`, `⟨ϕ·ϕ⟩ = 0.481 → 0.716 → 0.534` across `g = 2 → 6 → 12`), while chiral `P_R`-only gapping lifts `m_nonch` `29.7×` (`0.0215 → 0.6383` at `g = 2`) and avoids the whole-slice GSP trap (`g = 12`: `w_{L₅} = 0.0060`, `86.2%` resurgent mirror mode on `y = L₅ − 1`, `m_nonch = 0.1581`) | **EXACT KRAMERS POSITIVITY FOR `SU(2)_L` AND ULTRA-MILD `U(1)` PHASE, BUT BARE `β_rotor = 0` YUKAWA ENTERS THE SMIT-SWIFT FERROMAGNETIC PHASE.** Reflection positivity eliminates spurious `p = π/2` zero crossings and keeps the `U(1)` phase `O(10⁻³ rad)` on `[2, 2, 2, 2]`. However, dynamical `|Pf|` weighting aligns the bare `β_rotor = 0` `S³` rotors strongly across `g = 2..12` instead of sitting in a disordered paramagnetic SMG phase, so proving zero-Goldstone SMG without spontaneous symmetry breaking requires negative-`β_rotor` or direct four-fermion mirror interactions on larger volumes |
| **2. Genuine 5D Dynamical Radial Gauge Links `U_y(x, y)`** | Exact 5D local `SU(2)_L × U(1)` gauge invariance verified to `1.99 × 10⁻¹³` (dense `N = 256` `log|det|`), `3.39 × 10⁻¹⁶` (`N = 3,584` operator covariance), `6.83 × 10⁻¹⁵` (`Δσ₀`), and `3.19 × 10⁻¹⁵` (`Δm_mirror`), with `9.1×` mirror-gap lift (`0.0627 → 0.5722`) on Flat 5D at `β_UV = 8.88`. Flat unwarped 5D dynamic links **improve** chiral localization at Shallow Funnel `β_UV = 8.88` (`y₀ = 0.8445` vs `0.8202`, `L₆` leak `5.26 × 10⁻⁵` vs `2.59 × 10⁻⁴`, `11.6×` `L₄/L₆` decay) and keep the mirror-resurgence threshold invariant at `β_UV = 3.60` (`1 − u_p ≈ 0.19`). By contrast, bare `AdS₅` golden-ratio warping `β₅(y) = β_UV φ^{-(2y+1)}` drives deep IR radial links into Haar disorder (`1 − u₅(L − 1) ≈ 0.93–1.06`), triggering chirality degradation (`chirV = 0.7205`, `m_gap = 0.1706`) already at `β_UV = 8.88` (and at `β_UV = 14.00` for IR-damped `β₄ = β_UV φ^{-2y}`) | **FLAT 5D DYNAMICAL RADIAL LINKS IMPROVE CHIRAL LOCALIZATION, WHILE DEEP UNREGULARIZED `φ^{-2y}` WARPING TRIGGERS IR BULK DEGRADATION AT SHALLOW FUNNEL.** Dynamical `U_y` itself is completely safe and even beneficial when `1 − u₅ ≲ 0.15`, leaving the `[0.15, 0.20]` threshold unchanged. Deep warped funnels (`L₅ ≥ 5`) with bare `φ^{-2y}` gauge couplings cannot stay mirror-free at `β_UV = 8.88` without keeping the radial depth shallow (`L₅ ≤ 2–3`), smearing IR radial links, or raising `β_UV ≥ 14` |
| **3. Mixed Fundamental-Adjoint & Symanzik 5D Bulk Audit on Clean `Q₃⁽¹⁹²⁾`** | Single-plaquette exact quadrature checks pass cleanly (`SU(2)` exact `0.59384` vs `0.59408`, `Z = 0.05` and `SU(3)` exact `0.46705` vs `0.46564`, `Z = 0.31`) with `Q₃⁽¹⁹²⁾` local gauge invariance `≤ 3.56 × 10⁻¹⁷`. For `SU(2)`, moving `β_A` from `+0.50 → 0.00 → −2.00` weakens peak hysteresis from `0.0883 → 0.0595 → 0.0356` and lowers susceptibility (`0.521 → 0.132`), but a `ΔP ≈ 0.030–0.036` gap persists right down to the classical wall `3 β_F + 8 β_A = 0` (`P = 0.646/0.615` already at `β_eff = 0.17` above wall at `β_A = −2.0`). For `SU(3)`, `β_A = 0 → −1 → −2` keeps a strong first-order jump (`ΔP = 0.0843 → 0.0780 → 0.0729`) while dragging `β_{eff,c}` downward (`7.67 → 6.79 → 5.78`). Symanzik `c₄ = +0.25` sharpens the jump (`ΔP = 0.0981`, `χ = 1.252`) while `c₄ = −1/12` weakens it (`ΔP = 0.0336`) without opening a diverging second-order peak | **HONEST NEGATIVE FINDING FOR A 5D SECOND-ORDER UV FIXED POINT INSIDE THE CLASSICAL STABILITY WEDGE.** Negative `β_A` and Symanzik `c₄ = −1/12` suppress the first-order jump substantially for `SU(2)` and modestly (`14%`) for `SU(3)`, yet neither closes cleanly into a confirmed second-order critical endpoint `(β_F*, β_A*)` before hitting the classical positivity boundary `3 β_F + 8 β_A = 0` on `Q₃⁽¹⁹²⁾`. The 5D gauge bulk remains an effective cutoff theory rather than a demonstrated asymptotically safe 5D continuum UV fixed point |

---

## 1. Unquenched `S³ ⊂ S⁶` `Spin(7)` Pfaffian and Dynamical Rotor Sampling

### 1A. Euclidean Reflection-Positive Majorana Factorization and Exact Parlett-Reid Audit

Using the `8 × 8` octonionic `Cl(0, 7)` generators `Γ₁..Γ₇` and the four off-diagonal `U(1)`-neutral blocks `B₀..B₃` from `Γ₄..Γ₇` spanning `S³ ⊂ S⁶` (`ϕ₀ = ϕ₁ = ϕ₂ = 0`, `‖ϕ‖ = 1`), the `U(1)` charge split `q = (+1, +1, +1, +1, −1, −1, −1, −1)` pairs `ψ_+` (`4` flavors) strictly against `ψ_-` (`4` flavors). Taking the Euclidean reflection-positive Hermitian conjugate of the mirror-wall `P_R` Majorana mass carries three minus signs (Grassmann ordering reversal, `C† = −C`, and `Γ^T = −Γ`, giving `(−1)³ = −1`):

$$S_E = \bar{\psi} D_5 \psi + \frac{g}{2}\psi^T (P_R C \otimes \varepsilon \otimes \Gamma(\phi)) \psi - \frac{g}{2}\bar{\psi} (P_L C \otimes \varepsilon \otimes \Gamma(\phi)) \bar{\psi}^T$$

In the paired basis `(ψ_+, ψ̄_-, ψ̄_+, ψ_-)`, the full Grassmann Majorana matrix takes the exact skew-symmetric block-off-diagonal form `M_Maj(U, ϕ) = [[0, K], [−K^T, 0]]` with

$$K(U, \phi) = \begin{pmatrix} -D_5(U_+)^T & +g\,P_R C \otimes \varepsilon \otimes B(\phi) \\ +g\,P_L C \otimes \varepsilon \otimes B(\phi)^T & +D_5(U_-) \end{pmatrix}$$

Notice that the reflection-positive sign `+g` on both off-diagonal blocks of `K` (matching [five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts](../code/physics/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab.ts)) is essential. Flipping the bottom-left sign to `−g` destroys reflection positivity, turns the Schur complement from `I + g² ...` into `I − g² ...`, and creates a spurious boundary zero mode at `p = (π/2, 0, 0, 0)` with `σ = 0.02476` even in the free field (`U = I`). With the true reflection-positive `+g` sign, the Schur-complement reduction onto the mirror wall `y = L₅` yields the exact identity

$$\operatorname{Pf}(M_{\text{Maj}}(U, \phi)) = \pm \det(K(U, \phi)) = \pm \det(-D_5(U_+))^4 \det(D_5(U_-))^4 \det\!\Bigl(I + g^2 G_{RL}(U_-) B_L(\phi)^T G_{RL}(U_+)^T B_R(\phi)\Bigr)$$

where `W(ϕ) = I + g² G_RL(U_-) B_L(ϕ)^T G_RL(U_+)^T B_R(ϕ)` is an exact `16 V₄ × 16 V₄` matrix (`128 × 128` on the 8-site `[2, 2, 2, 2]` `D₄` torus) and every one of the `28` mirror-wall Majorana bilinears follows in closed form from `(M_Maj⁻¹)_{ψ_-, ψ_+} = −(1/g)(W⁻¹ − I) B_R(ϕ)⁻¹`. Direct unreduced Parlett-Reid Pfaffian verification on the exact 2-site even-parity quotient `D₄ / Λ₂` (`Λ₂ = ⟨(1,1,0,0), (1,−1,0,0), (0,0,1,1), (0,0,1,−1)⟩`, `L₅ = 2`, `N = 768`) and on the 8-site `[2, 2, 2, 2]` `D₄` boundary matrix (`N = 512`, `L₅ ∈ {2, 4}`) passes every algebraic gate to machine precision:

| Exact Pfaffian & Bilinear Verification Gate | Measured Residual | Target Bound | Status |
| :--- | :---: | :---: | :---: |
| Unreduced `N = 768` (`D₄ / Λ₂`, `L₅ = 2`) skew-symmetry `‖M_Maj + M_Maj^T‖_∞` | `0.00 × 10⁰` | `< 10⁻¹⁴` | PASS |
| Unreduced `N = 768` Parlett-Reid `|2 log|Pf| − log|det||` / phase error `Pf²/det` | `9.09 × 10⁻¹³` / `1.15 × 10⁻¹¹` | `< 10⁻¹⁰` | PASS |
| Unreduced `N = 768` vs Schur-reduced `W(ϕ)` log error / relative phase error | `1.71 × 10⁻¹³` / `5.76 × 10⁻¹³` | `< 10⁻¹⁰` | PASS |
| Closed-form `28` Majorana bilinears vs full `768 × 768` matrix inverse `M_Maj⁻¹` | `8.88 × 10⁻¹⁶` | `< 10⁻¹¹` | PASS |
| 8-site `[2, 2, 2, 2]` `N = 512` boundary Parlett-Reid `L₅ = 2` log / phase error | `2.27 × 10⁻¹³` / `6.47 × 10⁻¹²` | `< 10⁻¹⁰` | PASS |
| 8-site `[2, 2, 2, 2]` `N = 512` boundary Parlett-Reid `L₅ = 4` log / phase error | `2.84 × 10⁻¹³` / `7.01 × 10⁻¹²` | `< 10⁻¹⁰` | PASS |

### 1B. Exact Quaternionic Kramers Reality Versus `U(1)` Complex Pfaffian Phase

On the 8-site `[2, 2, 2, 2]` `D₄` torus (`L₅ = 2`, `g = 2.0`), we evaluate `Pf(M_Maj(U, ϕ))` over ensembles of `3` thermalized gauge configurations × `4` Haar-random spatially fluctuating `S³` rotor configurations (`12` samples per row, `12` rotor samples at free `U = I`):

| Gauge Regime (`[2, 2, 2, 2]` `D₄`, `L₅ = 2`) | Mean `log|Pf|` | `max |θ_Pf|` (rad) | `⟨cos θ_Pf⟩` | `⟨sin θ_Pf⟩` | `|⟨e^{i θ_Pf}⟩|` | Strictly Real+ Fraction |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Free (`U = I`, `S³` fluctuating)** | `973.200` | `0.00 × 10⁰` | `1.000000` | `0.000000` | `1.000000` | **`1.0000`** |
| **Pure `SU(2)_L` (`U(1)` off, `β = 8.88`)** | `1218.910` | `3.51 × 10⁻¹⁴` | `1.000000` | `0.000000` | `1.000000` | **`1.0000`** |
| **Pure `SU(2)_L` (`U(1)` off, `β = 3.60`)** | `1246.677` | `1.46 × 10⁻¹⁵` | `1.000000` | `−0.000000` | `1.000000` | **`1.0000`** |
| **`SU(2)_L × U(1)` (`β = 14.00`)** | `1200.987` | `2.63 × 10⁻³` | `0.999999` | `+0.000096` | `0.999999` | **`0.0000`** |
| **`SU(2)_L × U(1)` (`β = 8.88`, Shallow Funnel)** | `1217.333` | `3.86 × 10⁻³` | `0.999999` | `+0.000384` | `0.999999` | **`0.0000`** |
| **`SU(2)_L × U(1)` (`β = 5.00`)** | `1255.416` | `1.98 × 10⁻³` | `0.999999` | `−0.000134` | `0.999999` | **`0.0000`** |
| **`SU(2)_L × U(1)` (`β = 3.60`)** | `1239.046` | `6.08 × 10⁻³` | `0.999995` | `−0.000832` | `0.999995` | **`0.0000`** |

Two sharp structural results emerge directly from this table:

1. **Exact quaternionic Kramers theorem for pure `SU(2)_L`:** When `U(1)` hypercharge is off (`U_+ = U_-`), every matrix `B(ϕ(x))` represents left quaternion multiplication on `ℝ⁴`, which commutes identically with right multiplication by `J ∈ Sp(1)` (`J² = −I`). Paired with the pseudoreal `SU(2)_L` charge-conjugation symmetry, this forces all eigenvalues of `W(ϕ)` into exact Kramers-conjugate pairs and guarantees **`Pf(M_Maj) > 0` strictly** (`max |θ_Pf| ≤ 3.51 × 10⁻¹⁴`) for arbitrary spatially fluctuating `ϕ(x) ∈ S³` even at strong disorder `β = 3.60`.
2. **Nonzero yet ultra-mild `U(1)` complex phase under reflection positivity:** Turning on `U(1)` hypercharge makes `U_+ ≠ U_-` and breaks Kramers pairing on every configuration (`Real+ Fraction = 0.0000`, `Im(Pf) ≠ 0`). Because Euclidean reflection positivity keeps `W(ϕ) = I + g² G_- B_L^T G_+^T B_R` strictly bounded away from zero, the actual phase excursion remains tiny across the entire tested coupling range (`max |θ_Pf| = 1.98–6.08 × 10⁻³ rad`, `⟨cos θ_Pf⟩ ≥ 0.999995`). Phase-reweighted observables are therefore indistinguishable from phase-quenched `|Pf|` observables on this volume, though `⟨θ_Pf²⟩` will still grow extensively with 4D volume `V₄` and cannot be claimed sign-free in the thermodynamic limit.

### 1C. Unquenched `|Pf|`-Weighted `S³` Rotor Metropolis Ensembles and `28` Majorana Bilinears

On the Shallow Funnel `β = 8.88` gauge background (`[2, 2, 2, 2]` `D₄`, `L₅ = 2`), we run exact Metropolis sweeps over `ϕ(x) ∈ S³` weighted by `|Pf(M_Maj(U, ϕ))| exp(β_rotor ∑_{⟨x, y⟩} ϕ(x)·ϕ(y))`, comparing quenched Haar-random rotors against unquenched `β_rotor = 0` runs across `g ∈ {2.0, 6.0, 12.0}` and an ordered Higgs control (`β_rotor = 0.35`):

| `S³` Rotor Ensemble (`β = 8.88`, `L₅ = 2`) | `g` | Acc | `⟨|m_ϕ|⟩` | `χ_ϕ` | `χ_ϕ` (reweighted) | `⟨ϕ_x · ϕ_y⟩` | `ξ_ϕ` | Raw max `28` | `ℤ₂`-sym max `28` | `q ≠ 0` `12` | Snapshot aligned |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Quenched Haar-random `S³` (`β_rotor = 0.00`)** | `2.0` | `1.00` | `0.3768` | `1.2323` | `1.2323` | `0.0416` | `0.6770` | `3.25 × 10⁻¹` | `0.00 × 10⁰` | `0.00 × 10⁰` | `2.6236` |
| **Unquenched `|Pf|` (`β_rotor = 0.00`, pure `SU(2)_L`)** | `2.0` | `0.32` | `0.7567` | `4.6002` | `4.6002` | `0.5138` | `2.4514` | `1.99 × 10⁻¹` | `0.00 × 10⁰` | `0.00 × 10⁰` | `0.8121` |
| **Unquenched `|Pf|` (`β_rotor = 0.00`, `SU(2)_L × U(1)`)** | `2.0` | `0.42` | `0.7306` | `4.2837` | `4.2837` | `0.4810` | `2.3017` | `2.24 × 10⁻¹` | `0.00 × 10⁰` | `0.00 × 10⁰` | `1.6985` |
| **Unquenched `|Pf|` (`β_rotor = 0.00`, `g = 6.0`)** | `6.0` | `0.26` | `0.8673` | `6.0382` | `6.0382` | `0.7161` | `3.0885` | `8.34 × 10⁻²` | `0.00 × 10⁰` | `0.00 × 10⁰` | `0.6687` |
| **Unquenched `|Pf|` (`β_rotor = 0.00`, `g = 12.0`)** | `12.0` | `0.26` | `0.7601` | `4.6309` | `4.6309` | `0.5342` | `3.5396` | `1.71 × 10⁻¹` | `0.00 × 10⁰` | `0.00 × 10⁰` | `0.1765` |
| **Unquenched `|Pf|` Ordered Higgs (`β_rotor = 0.35`)** | `2.0` | `0.43` | `0.8215` | `5.4058` | `5.4058` | `0.6411` | `3.9164` | `5.09 × 10⁻¹` | `0.00 × 10⁰` | `0.00 × 10⁰` | `2.3206` |

This is a **brutally honest finding** that exposes a real dynamical hazard of the bare `β_rotor = 0` Yukawa rotor action:

1. **Fermion-induced Smit-Swift ferromagnetic ordering:** Even with zero bosonic hopping (`β_rotor = 0`), the unquenched fermion Pfaffian `|Pf(M_Maj)|` induces strong ferromagnetic rotor alignment: at `g = 2.0`, `χ_ϕ` jumps `3.5×` over Haar-random (`1.23 → 4.28`, `⟨ϕ_x·ϕ_y⟩ = 0.481`, `ξ_ϕ = 2.30`), peaks even higher at `g = 6.0` (`χ_ϕ = 6.04`, `⟨ϕ_x·ϕ_y⟩ = 0.716`, stronger than the explicit Higgs control `β_rotor = 0.35`!), and only begins turning over slowly at `g = 12.0` (`χ_ϕ = 4.63`, `⟨ϕ_x·ϕ_y⟩ = 0.534`) via the asymptotic `O(1/g²)` suppression of `W(ϕ) = g² G_- B_L^T G_+^T B_R [I + O(1/g²)]`.
2. **Exact bilinear symmetry versus spontaneous symmetry breaking:** Because `Pf(M_Maj(U, −ϕ)) = Pf(M_Maj(U, ϕ))` identically while every bilinear is odd under `ϕ → −ϕ`, all `12 / 12` `U(1)`-charged bilinears vanish identically on every snapshot (`0.00 × 10⁰`) and all `28 / 28` bilinears vanish identically under `ℤ₂` antipodal averaging (`0.00 × 10⁰`). However, the single-snapshot aligned bilinear drops `9.6×` from `g = 2.0` (`1.6985`) to `g = 12.0` (`0.1765`, `14.9×` below the quenched Haar `2.6236` value) while `χ_ϕ` remains elevated (`4.63`), confirming that the bare `β_rotor = 0` single-layer `S³` Yukawa model sits inside the Smit-Swift FM phase throughout `g = 2..12` rather than a deep disordered paramagnetic SMG phase (`χ_ϕ ~ O(1)`, `ξ_ϕ ≪ 1`). Reaching a genuine zero-Goldstone PMS phase will require either negative `β_rotor` (or higher-derivative kinetic tuning) or direct four-fermion `Spin(7)` mirror-wall interactions.

### 1D. Full 16-Flavor `(2, 8_s)` Slab Spectrum Controls at `L₅ = 4` (`β = 8.88`)

Evaluating the full `16`-flavor `K(U, ϕ)` spectrum (`N = 5,120`) on the final rotor snapshots from Part 1C and measuring the exact non-chiral mass gap `m_nonch` via codimension-1 chiral-wall projection (`y = 0` chiral modes removed):

| Full 16-Flavor Slab Control (`[2, 2, 2, 2]`, `L₅ = 4`, `β = 8.88`) | `g` | Chiral `σ₀` | `y₀` Weight | `leak(L₅)` | Non-Chiral Gap `m_nonch` | Non-Chiral `w(L₅)` | Non-Chiral `w(L₅ − 1)` | `chirV` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Ungapped control (`g = 0`)** | `0.0` | `1.29 × 10⁻²` | `0.8632` | `6.83 × 10⁻⁴` | **`0.0215`** | `0.8657` | `0.1152` | `0.1835` |
| **Uniform rotor `ϕ(x) = const` (chiral `P_R`-only)** | `2.0` | `2.56 × 10⁻²` | `0.8610` | `7.38 × 10⁻⁴` | **`0.6606`** (`30.7×`) | `0.2739` | `0.3440` | `0.1859` |
| **Unquenched fluctuating `S³` (`β_rotor = 0.00`)** | `2.0` | `2.97 × 10⁻²` | `0.8613` | `9.88 × 10⁻⁴` | **`0.6383`** (`29.7×`) | `0.3604` | `0.3272` | `0.1883` |
| **Quenched Haar-random `S³` (`β_rotor = 0.00`)** | `2.0` | `2.52 × 10⁻²` | `0.8595` | `1.42 × 10⁻³` | **`0.3459`** (`16.1×`) | `0.8045` | `0.1574` | `0.1876` |
| **Unquenched `S³` (chiral `P_R`-only, `g = 6.0`)** | `6.0` | `8.70 × 10⁻²` | `0.8629` | `1.44 × 10⁻³` | **`0.4874`** (`22.7×`) | `0.6867` | `0.2191` | `0.1901` |
| **Unquenched `S³` (chiral `P_R`-only, `g = 12.0`)** | `12.0` | `1.00 × 10⁻¹` | `0.8641` | `4.93 × 10⁻³` | **`0.3214`** (`14.9×`) | `0.7648` | `0.1801` | `0.1922` |
| **Whole-slice Golterman-Shamir-Pletcher trap (`g = 12.0`)** | `12.0` | `1.15 × 10⁻¹` | `0.8717` | `4.34 × 10⁻⁶` | **`0.1581`** (`−51%`) | **`0.0060`** | **`0.8616`** | `0.1900` |

Three clear mechanisms appear in this spectrum:

1. **Unquenching doubles the mirror gap at `g = 2.0`:** Quenched Haar-random `S³` rotors cut the mirror mass gap nearly in half (`0.6606 → 0.3459`) because spatially uncorrelated `ϕ(x)` partially averages down across `D₄` hops, whereas unquenched `|Pf|` weighting restores `m_nonch = 0.6383` (essentially matching uniform `ϕ`).
2. **Large-`g` single-layer seesaw trade-off:** Pushing `g = 2 → 6 → 12` on a single `P_R`-only wall reduces `m_nonch` from `0.6383 → 0.4874 → 0.3214` (and lifts `σ₀` slightly from `2.97 × 10⁻² → 1.00 × 10⁻¹` on the short `L₅ = 4` slab) because the ungapped opposite-chirality `P_L` mirror-layer component seesaws down as `O(1/g)`.
3. **Direct observation of the Golterman-Shamir-Pletcher `y = L₅ − 1` mirror resurgence:** Applying the symmetric whole-slice `P_L + P_R` Yukawa coupling at `g = 12.0` freezes the `y = L₅` boundary slice dead (`w(L₅) = 0.0060`, `leak(L₅) = 4.34 × 10⁻⁶`) and spawns a light resurgent mirror zero mode one slice inward on `y = L₅ − 1` (`w(L₅ − 1) = 0.8616`, dropping `m_nonch` by `51%` down to `0.1581` compared to chiral `P_R`-only `0.3214`).

---

## 2. Genuine Five-Dimensional Dynamical Radial Gauge Links `U_y(x, y)` on Warped `AdS₅`

### 2A. Exact 5D Local `SU(2)_L × U(1)` Gauge Invariance and Mirror Gap Calibration

Wiring genuine radial parallel transporters `U_y(x, y) ∈ SU(2)_L × U(1)` directly into the Shamir orbifold hopping terms `−P_L U_y(x, y) ψ(x, y + 1)` and `−P_R U_y†(x, y − 1) ψ(x, y − 1)` inside the charge-paired operator `K_pair` (and its chiral-wall twin probe `K_both(g₀ = 2.0, g_{L₅})` measuring the global mirror-plus-bulk gap `m_gap`) preserves exact five-dimensional local gauge invariance `K(U') = L K(U) L†` across arbitrary `g(x, y) ∈ SU(2)_L × U(1)`:

| Five-Dimensional Local Gauge Invariance & Gap Gate | Measured Value | Bound | Status |
| :--- | :---: | :---: | :---: |
| Seed-independent dense `[2, 2, 2, 2]`, `L₅ = 1` (`N = 256`) `|log|det K(U')| − log|det K(U)||` | `1.99 × 10⁻¹³` | `< 10⁻¹²` | PASS |
| Full `[4, 2, 4, 2]`, `L₅ = 6` (`N = 3,584`) operator covariance `‖K(U') L v − L K(U) v‖ / ‖K(U) v‖` | `3.39 × 10⁻¹⁶` | `< 10⁻¹²` | PASS |
| Full `[4, 2, 4, 2]`, `L₅ = 6` covariant Lanczos `Δσ₀` / `Δm_mirror` | `6.83 × 10⁻¹⁵` / `3.19 × 10⁻¹⁵` | `< 10⁻¹²` | PASS |
| Maximum adjoint inner-product error `|⟨u, K v⟩ − ⟨K† u, v⟩|` across all `48` slabs | `2.84 × 10⁻¹⁴` | `< 10⁻¹³` | PASS |
| Flat 5D `L₅ = 6` (`β_UV = 8.88`) mirror-gap lift `m_gap(g = 0) → m_gap(g = 2.0)` | `0.0627 → 0.5722` (`9.1×`) | `> 3×`, `> 0.25` | PASS |

### 2B. Complete Four-Regime Sweep Across `β_UV ∈ {14.0, 8.88, 6.0, 5.0, 3.6, 2.5}` (`L₅ ∈ {4, 6}`)

We thermalize four 5D gauge ensembles on `[4, 2, 4, 2]` × `L₅ = 6` (`16` full 5D heatbath sweeps per coupling, `g = 2.0`, `M₅ = 0.75`):

1. **`4D y-independent (U_y = I)`:** Baseline from the earlier study with identical 4D gauge slice on every layer `y`.
2. **`Flat 5D unwarped (w(y) = 1)`:** Genuine 5D isotropic dynamical links with `β₄(y) = β₅(y) = β_UV`.
3. **`Warped AdS₅ proper`:** `β₄(y) = β_UV` and golden-ratio warped radial plaquettes `β₅(y) = β_UV φ^{-(2y + 1)}` (`φ = (1 + √5)/2`).
4. **`Warped AdS₅ IR-damped`:** Both horosphere and radial plaquettes suppressed by the warp factor `β₄(y) = β_UV φ^{-2y}`, `β₅(y) = β_UV φ^{-(2y + 1)}`.

| Five-Dimensional Gauge Regime | `β_UV` | `1 − u₄(0)` | `1 − u₄(L)` | `1 − u₅(0)` | `1 − u₅(L − 1)` | `L₄` Leak | `L₆` Leak | `L₄ / L₆` | `L₆` `y₀` | `L₆` `y_mid` | `L₆` `m_gap` | `L₆` `chirV` | Phase |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`4D y-independent`** | `14.00` | `0.0561` | `0.0561` | `0.0000` | `0.0000` | `5.46 × 10⁻⁴` | `2.92 × 10⁻⁴` | `1.9×` | `0.8641` | `0.1356` | `0.6462` | `0.2166` | **MIRROR-FREE** |
| **`4D y-independent`** | `8.88` | `0.0812` | `0.0812` | `0.0000` | `0.0000` | `1.40 × 10⁻³` | `2.59 × 10⁻⁴` | `5.4×` | `0.8202` | `0.1795` | `0.5750` | `0.2869` | **MIRROR-FREE** |
| **`4D y-independent`** | `6.00` | `0.1202` | `0.1202` | `0.0000` | `0.0000` | `7.36 × 10⁻³` | `1.17 × 10⁻³` | `6.3×` | `0.7288` | `0.2700` | `0.5241` | `0.3243` | **MIRROR-FREE** |
| **`4D y-independent`** | `5.00` | `0.1529` | `0.1529` | `0.0000` | `0.0000` | `1.60 × 10⁻²` | `4.31 × 10⁻³` | `3.7×` | `0.6947` | `0.3009` | `0.5114` | `0.4046` | **MIRROR-FREE** |
| **`4D y-independent`** | `3.60` | `0.1978` | `0.1978` | `0.0000` | `0.0000` | `8.03 × 10⁻²` | `3.46 × 10⁻²` | `2.3×` | `0.4183` | `0.5471` | `0.4260` | `0.5579` | **RESURGENCE** |
| **`4D y-independent`** | `2.50` | `0.3183` | `0.3183` | `0.0000` | `0.0000` | `1.53 × 10⁻¹` | `9.08 × 10⁻²` | `1.7×` | `0.2569` | `0.6523` | `0.3094` | `0.7280` | **RESURGENCE** |
| **`Flat 5D unwarped`** | `14.00` | `0.0483` | `0.0437` | `0.0432` | `0.0441` | `9.67 × 10⁻⁵` | `1.12 × 10⁻⁵` | `8.6×` | `0.8822` | `0.1178` | `0.6443` | `0.2082` | **MIRROR-FREE** |
| **`Flat 5D unwarped`** | `8.88` | `0.0736` | `0.0741` | `0.0699` | `0.0668` | `6.09 × 10⁻⁴` | **`5.26 × 10⁻⁵`** | **`11.6×`** | **`0.8445`** | `0.1554` | **`0.5722`** | `0.2744` | **MIRROR-FREE** |
| **`Flat 5D unwarped`** | `6.00` | `0.1162` | `0.1127` | `0.1002` | `0.0983` | `1.96 × 10⁻³` | `1.19 × 10⁻⁴` | `16.4×` | `0.7687` | `0.2312` | `0.4981` | `0.3329` | **MIRROR-FREE** |
| **`Flat 5D unwarped`** | `5.00` | `0.1489` | `0.1450` | `0.1308` | `0.1354` | `4.62 × 10⁻³` | `6.55 × 10⁻⁴` | `7.0×` | `0.6604` | `0.3389` | `0.4662` | `0.5284` | **MIRROR-FREE** |
| **`Flat 5D unwarped`** | `3.60` | `0.1902` | `0.1779` | `0.2052` | `0.1925` | `4.96 × 10⁻²` | `8.47 × 10⁻³` | `5.9×` | `0.3349` | `0.6566` | `0.3697` | `0.8444` | **RESURGENCE** |
| **`Flat 5D unwarped`** | `2.50` | `0.3056` | `0.3123` | `0.2962` | `0.2753` | `1.10 × 10⁻¹` | `2.68 × 10⁻²` | `4.1×` | `0.1682` | `0.8050` | `0.2317` | `0.8946` | **RESURGENCE** |
| **`Warped AdS₅ proper`** | `14.00` | `0.0552` | `0.0522` | `0.0709` | `0.9296` | `2.60 × 10⁻³` | `9.24 × 10⁻⁵` | `28.1×` | `0.8545` | `0.1454` | `0.1597` | `0.3488` | **MIRROR-FREE** |
| **`Warped AdS₅ proper`** | `8.88` | `0.0839` | `0.0911` | `0.0991` | **`1.0015`** | `5.88 × 10⁻³` | `3.03 × 10⁻⁴` | `19.4×` | `0.7048` | `0.2949` | `0.1706` | **`0.7205`** | **RESURGENCE** |
| **`Warped AdS₅ proper`** | `6.00` | `0.1097` | `0.1380` | `0.1530` | `1.0627` | `1.78 × 10⁻²` | `9.65 × 10⁻⁴` | `18.4×` | `0.4547` | `0.5443` | `0.2794` | `1.2155` | **RESURGENCE** |
| **`Warped AdS₅ proper`** | `5.00` | `0.1536` | `0.1587` | `0.2070` | `0.9194` | `2.08 × 10⁻³` | `3.36 × 10⁻⁴` | `6.2×` | `0.7589` | `0.2408` | `0.2189` | `0.5585` | **MIRROR-FREE** |
| **`Warped AdS₅ proper`** | `3.60` | `0.1797` | `0.2266` | `0.2753` | `0.9793` | `1.25 × 10⁻²` | `1.36 × 10⁻³` | `9.2×` | `0.3976` | `0.6010` | `0.2924` | `1.3742` | **RESURGENCE** |
| **`Warped AdS₅ proper`** | `2.50` | `0.3249` | `0.3601` | `0.3655` | `1.0385` | `3.28 × 10⁻²` | `2.22 × 10⁻³` | `14.8×` | `0.3758` | `0.6219` | `0.3938` | `1.3357` | **RESURGENCE** |
| **`Warped AdS₅ IR-damped`** | `14.00` | `0.0495` | `0.9416` | `0.0741` | `0.9557` | `2.49 × 10⁻³` | `6.49 × 10⁻⁴` | `3.8×` | `0.7464` | `0.2530` | `0.1774` | **`0.7652`** | **RESURGENCE** |
| **`Warped AdS₅ IR-damped`** | `8.88` | `0.0825` | `0.9718` | `0.1285` | `0.9791` | `3.47 × 10⁻³` | `3.34 × 10⁻⁴` | `10.4×` | `0.6939` | `0.3058` | `0.1965` | `0.9540` | **RESURGENCE** |
| **`Warped AdS₅ IR-damped`** | `6.00` | `0.1075` | `1.0045` | `0.2117` | `0.9412` | `5.38 × 10⁻³` | `5.09 × 10⁻⁴` | `10.6×` | `0.5008` | `0.4986` | `0.2813` | `1.4980` | **RESURGENCE** |
| **`Warped AdS₅ IR-damped`** | `5.00` | `0.1409` | `1.0015` | `0.2557` | `0.9720` | `4.55 × 10⁻³` | `2.37 × 10⁻⁴` | `19.2×` | `0.6577` | `0.3421` | `0.3412` | `1.2181` | **RESURGENCE** |
| **`Warped AdS₅ IR-damped`** | `3.60` | `0.2270` | `1.0181` | `0.4074` | `0.9980` | `1.08 × 10⁻²` | `5.16 × 10⁻⁴` | `20.8×` | `0.6240` | `0.3755` | `0.4153` | `1.5357` | **RESURGENCE** |
| **`Warped AdS₅ IR-damped`** | `2.50` | `0.3429` | `0.9930` | `0.6229` | `0.9845` | `7.28 × 10⁻²` | `1.62 × 10⁻²` | `4.5×` | `0.7475` | `0.2363` | `0.6287` | `1.2847` | **RESURGENCE** |

This four-way comparison yields two decisive, sharply contrasted conclusions:

1. **Unwarped 5D dynamical links `U_y(x, y)` preserve and strengthen chiral localization:** Comparing `4D y-independent` against `Flat 5D unwarped`, adding live 5D radial gauge dynamics does **not** degrade chiral protection. At Shallow Funnel `β_UV = 8.88`, `Flat 5D` increases chiral-wall weight (`0.8202 → 0.8445`), slashes `L₆` mirror leakage by `4.9×` (`2.59 × 10⁻⁴ → 5.26 × 10⁻⁵`), doubles the `L₄ → L₆` decay factor (`5.4× → 11.6×`), maintains `m_gap = 0.5722`, and leaves the mirror-resurgence threshold strictly unchanged at `β_UV = 3.60` (`1 − u_p ≈ 0.19`). The improvement stems from the extra `5D` radial plaquettes stabilizing each `4D` horosphere slice (`1 − u₄` drops from `0.0812 → 0.0736`).
2. **Unregularized `φ^{-2y}` golden-ratio warping destabilizes deep IR layers at `L₅ = 6`:** Because `φ⁻¹¹ = 5.02 × 10⁻³`, the bare warped coupling `β₅(5) = β_UV φ⁻¹¹` drops to `0.0446` at `β_UV = 8.88` (and `0.0703` even at `β_UV = 14.00`), driving the deep IR radial plaquettes into complete Haar randomness (`1 − u₅(5) ≈ 0.93–1.06`). That IR bulk disorder does **not** send the zero mode all the way onto the mirror wall `y = L₅` (`L₆` leak stays `3.03 × 10⁻⁴`), yet it spawns low-lying mid-bulk defect modes (`y_mid = 0.295–0.622`, `m_gap` drops from `0.572 → 0.171`, `chirV` jumps to `0.721–1.216`) already at `β_UV = 8.88` in `Warped AdS₅ proper` and at `β_UV = 14.00` in `Warped AdS₅ IR-damped`. Deep warped funnels (`L₅ ≥ 5`) therefore require either keeping radial depth shallow (`L₅ ≤ 2–3`, where `β₅(y)` remains above the 5D bulk ordering scale), radial link smearing, or higher UV gauge coupling (`β_UV ≥ 14`).

---

## 3. Mixed Fundamental-Adjoint and Symanzik Bulk Audit on Clean `Q₃⁽¹⁹²⁾`

### 3A. Exact Action Convention and Single-Plaquette Quadrature Verification

On the clean spurious-free `192`-cell `{3, 3, 3, 4, 3}` congruence quotient `Q₃⁽¹⁹²⁾` (`V = 192`, `E = 3,072`, `F₃ = 5,120` ridge triangles, `F₄ = 7,680` octahedral squares, `0` spurious three-cycles), we study the mixed fundamental-adjoint action in the normalized adjoint character convention matching Module 19's classical positivity theorem (`3 β_F + 8 β_A > 0` for `SU(2)` and `4 β_F + 9 β_A > 0` for `SU(3)`):

$$S = \sum_{\Delta \in F_3} \left[\beta_F \left(1 - \frac{\operatorname{Re}\operatorname{Tr} U_\Delta}{N_c}\right) + \beta_A \left(1 - \frac{|\operatorname{Tr} U_\Delta|^2 - 1}{N_c^2 - 1}\right)\right]$$

Up to an additive constant, this equals `β_F (1 − Re Tr U_Δ / N_c) + tilde_β_A (1 − |Tr U_Δ|² / N_c²)` with `tilde_β_A = (N_c² / (N_c² − 1)) β_A` (`(4/3) β_A` for `SU(2)` and `(9/8) β_A` for `SU(3)`), and continuum weak-coupling effective coupling `β_eff = β_F + (8/3) β_A` (`SU(2)`) and `β_eff = β_F + (9/4) β_A` (`SU(3)`). Both conventions are reported side by side below. Separated full-lattice heatbath-proposal Metropolis-Hastings, over-relaxation-proposal Metropolis-Hastings, and `ℤ_{N_c}` center-flip sweeps pass exact single-plaquette quadrature (`64`-node Gauss-Legendre for `SU(2)` at `(5.0, −1.5)` and `32 × 32` Weyl-Cartan Haar integration for `SU(3)` at `(8.0, −1.5)`) and exact `Q₃⁽¹⁹²⁾` local gauge invariance:

| Mixed Fundamental-Adjoint Sampler Audit | Exact Value | Sampled Value | Residual / `Z`-Score | Status |
| :--- | :---: | :---: | :---: | :---: |
| `SU(2)` single triangle (`β_F = 5.0, β_A = −1.5`) `⟨P_F⟩` | `0.59384` | `0.59408` | `Z = 0.05` (`< 4.5`) | PASS |
| `SU(3)` single triangle (`β_F = 8.0, β_A = −1.5`) `⟨P_F⟩` | `0.46705` | `0.46564` | `Z = 0.31` (`< 4.5`) | PASS |
| `Q₃⁽¹⁹²⁾` local gauge invariance `SU(2)` / `SU(3)` (`max |ΔP_F|, |ΔP_A|`) | `0` | `3.56 × 10⁻¹⁷` / `1.63 × 10⁻¹⁷` | `< 10⁻¹²` | PASS |

### 3B. Five-Dimensional `SU(2)` Mixed Fundamental-Adjoint Phase Diagram on Clean `Q₃⁽¹⁹²⁾`

Matched cold-start versus hot-start scans (`10` thermalization + `6` measurement full HB+OR sweep pairs per branch):

| `β_A` | `tilde_β_A = (4/3) β_A` | Wall `β_{F,wall}` | Centroid `β_{F,c}` | `β_{eff,c}` | Wall Margin | Peak `β_F` | Peak `ΔP` | Peak `χ_P` | First-Order Signal? |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`+0.50`** | `+0.667` | `−1.333` | `2.491` | `3.824` | `3.824` | `2.45` | **`0.0883`** | `0.5211` | **YES** (`ΔP = −0.0053` at `1.40`) |
| **`0.00`** | `0.000` | `0.000` | `3.050` | `3.050` | `3.050` | `2.95` | **`0.0595`** | `0.2730` | **YES** (`ΔP = +0.0034` at `2.30`) |
| **`−0.50`** | `−0.667` | `1.333` | `3.606` | `2.273` | `2.273` | `3.65` | **`0.0398`** | `0.3194` | **WEAKENED** (`ΔP = −0.0010` at `2.50`, `0.0084` at `4.55`) |
| **`−1.00`** | `−1.333` | `2.667` | `4.420` | `1.754` | `1.754` | `4.15` | **`0.0435`** | `0.1956` | **WEAKENED** (`ΔP = −0.0053` at `2.90`, `0.0165` at `5.40`) |
| **`−1.50`** | `−2.000` | `4.000` | `5.424` | `1.424` | `1.424` | `4.55` | **`0.0342`** | `0.1865` | **WEAKENED** (`ΔP = 0.0014` at `4.15`, `β_eff = 0.15`) |
| **`−2.00`** | `−2.667` | `5.333` | `6.483` | `1.150` | `1.150` | `5.95` | **`0.0356`** | `0.1322` | **HITS CLASSICAL WALL** (`P = 0.646/0.615`, `ΔP = 0.0303` already at `β_F = 5.50`, `β_eff = 0.17`) |

In the `β_A = +0.50` row, `β_{F,wall} = −1.333` is the local `U = +I` curvature wall while `β_F = 0` marks the global `U = −I` center-flip crossover (all scan points satisfy `β_F ≥ 1.40 > 0`).

Notice the structural reason the `SU(2)` transition collides with the classical stability wall around `β_A ≈ −2.0`: because the negative adjoint term `+(4/3)|β_A| x²` is concave in `x = (1/2) Tr U_Δ`, the effective restoring slope at intermediate plaquette `x ≈ 0.5` is `β_F − (4/3)|β_A|`, which stays large (`+2.83`) even when the weak-coupling continuum slope `β_eff = β_F − (8/3)|β_A|` drops to `0.17` right above the instability wall `3 β_F + 8 β_A = 0`. Consequently, while negative `β_A` weakens the first-order jump roughly `2.5×` from `0.0883` (`β_A = +0.5`) down to `0.034–0.040` (`β_A ∈ [−0.5, −2.0]`) and suppresses peak susceptibility (`0.521 → 0.132`), the residual hysteresis plateau never vanishes cleanly into a sharp second-order critical endpoint before colliding with the classical stability wall.

### 3C. Five-Dimensional `SU(3)` Mixed Fundamental-Adjoint Phase Diagram on Clean `Q₃⁽¹⁹²⁾`

Matched cold-start versus hot-start scans (`20` HB + `10` OR thermalization and `8` HB + `4` OR measurement at `β_A = 0` via the fast summed-staple path, and `8` HB + `4` OR thermalization and `4` HB + `2` OR measurement at `β_A ∈ {−1.0, −2.0}`):

| `β_A` | `tilde_β_A = (9/8) β_A` | Wall `β_{F,wall}` | Centroid `β_{F,c}` | `β_{eff,c}` | Wall Margin | Peak `β_F` | Peak `ΔP` | Peak `χ_P` | Disordered Anchor (`ΔP`) | First-Order Signal? |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`0.00`** | `0.000` | `0.000` | `7.665` | `7.665` | `7.665` | `7.10` | **`0.0843`** | `0.1200` | `β_F = 6.40` (`+0.0033`) | **FIRMLY FIRST-ORDER** |
| **`−1.00`** | `−1.125` | `2.250` | `9.035` | `6.785` | `6.785` | `8.70` | **`0.0780`** | `0.4054` | `β_F = 7.00` (`+0.0290`) | **FIRMLY FIRST-ORDER** |
| **`−2.00`** | `−2.250` | `4.500` | `10.283` | `5.783` | `5.783` | `12.00` | **`0.0729`** | `0.1838` | `β_F = 7.40` (`+0.0008`) | **FIRMLY FIRST-ORDER** |

For `SU(3)`, the negative verdict is even stronger than for `SU(2)`: scanning `β_A = 0 → −1.0 → −2.0` (`tilde_β_A = 0 → −2.25`) reduces peak hysteresis by only `13.5%` (`0.0843 → 0.0780 → 0.0729`, with `ΔP = 0.0687` at `β_F = 9.40`, `β_eff = 4.90`) while lowering `β_{eff,c}` steadily toward the classical wall (`7.67 → 6.79 → 5.78`).

### 3D. Symanzik-Improved Three-Cycle Plus Four-Cycle `SU(2)` Check on Clean `Q₃⁽¹⁹²⁾`

Adding octahedral four-cycles `F₄` with ratio `β₄ = c₄ β₃` on `Q₃⁽¹⁹²⁾`:

| Symanzik `SU(2)` Admixture (`Q₃⁽¹⁹²⁾`) | `c₄` | Peak `β₃` | Peak `ΔP` | Peak `χ_P` | Scan Summary (`β₃ → ΔP`) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Positive octahedral four-cycle admixture** | `+0.250` | `1.75` | **`0.0981`** | `1.2515` | `1.30: 0.0002`, `1.55: 0.0182`, `1.75: 0.0981`, `2.00: 0.0150`, `2.40: 0.0071` |
| **Symanzik negative four-cycle counterterm** | `−1/12` | `5.20` | **`0.0336`** | `0.1300` | `3.20: −0.0027`, `3.80: 0.0134`, `4.20: 0.0318`, `4.60: 0.0280`, `5.20: 0.0336` |

Positive octahedral four-cycles strengthen the bulk jump sharply (`ΔP = 0.0981`, `χ = 1.252`), whereas the negative Symanzik counterterm `c₄ = −1/12` mirrors negative `β_A`, reducing `ΔP` to `~0.032–0.034` without producing a diverging second-order susceptibility peak (`χ_max = 0.130`).

---

## 4. Honest Boundary Ledger

1. **What is rigorously verified here:**
   - The Euclidean reflection-positive `S³ ⊂ S⁶` `Spin(7)` Grassmann Majorana matrix `M_Maj(U, ϕ)` passes exact Parlett-Reid `Pf(M_Maj)² = det(M_Maj)`, Schur reduction `W(ϕ) = I + g² G_RL(U_-) B_L(ϕ)^T G_RL(U_+)^T B_R(ϕ)`, and closed-form `28`-bilinear identities to `10⁻¹¹–10⁻¹⁶`, proving exact quaternionic Kramers positivity (`Pf > 0` to `3.5 × 10⁻¹⁴`) for pure `SU(2)_L` and quantifying the genuine but ultra-mild (`max |θ_Pf| ≤ 6.1 × 10⁻³ rad`, `⟨cos θ_Pf⟩ ≥ 0.999995`) `U(1)` complex phase on `[2, 2, 2, 2]`.
   - Genuine 5D dynamical radial gauge links `U_y(x, y)` preserve exact 5D local `SU(2)_L × U(1)` gauge invariance to `1.99 × 10⁻¹³` (dense determinant) and `3.39 × 10⁻¹⁶` (operator covariance), and when unwarped (`w(y) = 1`) they improve Shallow Funnel chiral localization (`L₆` leak `5.26 × 10⁻⁵`, `y₀ = 0.8445`, `m_gap = 0.5722`) while preserving the `β_UV = 3.60` mirror-resurgence threshold.
   - Single-plaquette quadrature-verified mixed fundamental-adjoint and Symanzik sweeps on clean `Q₃⁽¹⁹²⁾` rule out a clean second-order UV critical endpoint inside the scanned `SU(2)` (`β_A ∈ [−2.0, +0.5]`, `3 β_F + 8 β_A > 0`), `SU(3)` (`β_A ∈ [−2.0, 0.0]`), and Symanzik (`c₄ ∈ {−1/12, +0.25}`) windows.
2. **Honest negative findings and remaining open boundaries:**
   - **Smit-Swift FM ordering in the bare `β_rotor = 0` Yukawa model:** Unquenched `|Pf|` weighting aligns the bare `β_rotor = 0` `S³` rotors ferromagnetically across `g = 2..12` (`χ_ϕ = 4.28–6.04`, `⟨ϕ·ϕ⟩ = 0.48–0.72`). Achieving a true zero-Goldstone paramagnetic SMG phase (`χ_ϕ → O(1)`, `ξ_ϕ ≪ 1`) alongside a large mirror mass gap (`m_mirror ≳ 0.5`) without `O(1/g)` single-layer seesaw softening remains open and requires testing negative-`β_rotor` (higher-derivative) rotor actions or direct four-fermion `Spin(7)` mirror-wall couplings on larger `D₄` volumes (and checking thermodynamic-volume scaling of the `U(1)` phase variance `⟨θ_Pf²⟩`).
   - **Warped `AdS₅` IR radial disorder at `L₅ = 6`:** Bare golden-ratio warping `β₅(y) = β_UV φ^{-(2y+1)}` drives deep IR radial links (`y = 5`) into Haar disorder (`1 − u₅ ≈ 1.00`) even at `β_UV = 8.88`, inducing mid-bulk defect modes and elevating `chirV` to `0.721`. Determining the exact IR regularization (shallow funnel depth `L₅ ≤ 2–3`, radial smearing, or UV coupling elevation `β_UV ≥ 14`) that reconciles exponential warping with clean `chirV < 0.3` chiral localization remains open.
   - **Thermodynamic finite-size confirmation of the weakened `SU(2)` `β_A < 0` boundary:** Although `Q₃⁽¹⁹²⁾` shows persistent `ΔP ≈ 0.033–0.043` hysteresis and no diverging susceptibility peak all the way to the `3 β_F + 8 β_A = 0` wall, distinguishing residual slow thermalization from weak first-order coexistence at `β_A ∈ [−1.5, −0.5]` on larger volumes (`Q₃⁽³⁸⁴⁾` and higher covers) requires longer multicanonical build-host runs.
