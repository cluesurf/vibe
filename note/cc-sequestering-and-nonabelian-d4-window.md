# Cosmological Constant Sequestering and Non-Abelian `D₄` Quantum-Link Window Audit

This technical audit directly confronts the two remaining observational and non-perturbative walls uncovered in [five-d-hyperbolic-d4-unification.md](five-d-hyperbolic-d4-unification.md) without fitted fudge factors. First, it tests three concrete mechanisms for generating a strictly positive, radiatively immune dark energy density matching Planck 2018 and DESI 2024 bounds: sequestered `M₉₆` BPST instanton axion quintessence, exact local two-4-form Kaloper-Padilla sequestering, and global unimodular frozen-horizon volume fixing. Second, it evaluates whether `D₄`'s strictly positive `B²`-matched 5D Coulomb window actually contains the physical unified couplings at `L₅ = ΔD = 5` (`g₅² = 1.392`) and `L₅ = ΔD = 16` (`g₅² = 4.455`) across Abelian `U(1)` and non-Abelian `SU(2)`, `SU(3)`, and `SO(10)` finite-state quantum links.

All calculations live in the zero-dependency deterministic module [code/physics/cc-sequestering-and-nonabelian-d4-window-lab.ts](../code/physics/cc-sequestering-and-nonabelian-d4-window-lab.ts) and execute with fail-closed mathematical invariant checks via [test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts](../test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts):

```sh
node --experimental-strip-types test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts
```

The full suite passes every fail-closed check (`0` failures) in `~3.3 s` with zero external packages and zero PRNGs.

---

## Executive Verdict

| Frontier & Mechanism | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Obstacles |
| :--- | :--- | :--- | :--- |
| **1A. Sequestered `M₉₆` BPST Instanton Quintessence (`V(φ) = Λ_inst⁴ (1 − cos(φ/f))`)** | Combines global vacuum-energy sequestering with a non-constant BPST instanton potential whose minimum sits at `V(0) = 0`. Proves numerically that once `φ(t)` rolls to `0` in the future (`T ≫ t_roll`), both `⟨ρ_m⟩_T` and `⟨4 V − φ̇²⟩_T` decay as `O(T⁻²) → 0`, killing `100%` of UV/EW/QCD constant shifts (`0` residual), eliminating minimal sequestering's negative-sign `−⟨ρ_m⟩/4` wall, and leaving `99.99%` of today's positive `V(φ(t₀)) > 0` intact with `Ω_φ(1100) ~ 1.2 × 10⁻⁹` | With bare unfixed minimal Pati-Salam `α_GUT⁻¹ = 45.13` and `M_Pl,full`: `Λ_inst⁴ = 1.58 × 10⁻⁴⁷ GeV⁴`, hitting `Ω_φ(0) = 0.671–0.681`, `Ω_φ(1100) = 1.23 × 10⁻⁹` (`7.3 × 10⁶×` below Planck `< 0.009`), `w(0) = −0.990` at `f = 2 M_Pl,red` (`1.3σ` from Planck) and `(w₀, w_a) = (−0.814, −0.301)` at `f = 0.5 M_Pl,red` (inside DESI 2024 thawing band). By `T = 100 t₀`, `|offset| / V₀ = 5.7–6.7 × 10⁻⁵` (`99.993%–99.994%` survival) | **MAJOR MECHANISM CLOSURE WITH TWO HARD OBSTACLES** (1. Strict Weak Gravity Conjecture `f ≤ M_Pl,red / S_BPST = 3.53 × 10⁻³ M_Pl,red` gives `m_φ / H₀ = 406.4`, failing dark energy at generic angles (`⟨w⟩ = −0.0026`) and demanding `10⁻¹¹⁶` hilltop tuning unless `f_eff ~ M_Pl,red` is lifted by `K = 7–10` clockwork alignment, which faces sharpened-WGC caveats. 2. Exponential `e^{2π} = 535.5×` sensitivity per `±1` in `α_GUT⁻¹` and prefactor choice `M_Pl,full` vs `M_Pl,red`) |
| **1B. Local Two-4-Form Kaloper-Padilla Sequestering (PRL 116, 051302)** | Local `F₄ + F̃₄` action enforces `∂_μ Λ = ∂_μ κ² = 0` (`w(z) = −1.000` exact), cancels `10⁷² GeV⁴` UV/EW/QCD shifts with literal `0n` residual across 125 exact `BigInt` digits, and flips minimal sequestering's negative sign to positive `ρ_{Λ,eff} = ΔΛ_flux − (1/4)⟨ρ_m⟩ > 0` | Verified exact across `t_turn / t₀ ∈ {1, 2, 5, 10, ∞}` with `ρ_{Λ,eff} = +2.510 × 10⁻⁴⁷ GeV⁴`, `w = −1.000`, `0n` radiative residual | **CLEAN RADIATIVE & SIGN CLOSURE** (`ΔΛ_flux` remains an unselected boundary/topological flux constant (`D_Λ = 146`) unless set to `0` and paired with Mechanism 1A) |
| **1C. Unimodular Frozen-Horizon (`N_{4,tot} = const`)** | Fixing global total 4-volume `N_{4,tot}` eliminates naive Sorkin `1/√N₄(z)` tracking completely while preserving radiative shift immunity | `N₄(0) = 6.404 × 10²⁴²` (`EdS` analytic error `3.18 × 10⁻¹¹`), `1 / (8π √N₄) = 1.572 × 10⁻¹²³` (`1.392×` obs), `w(z) = −1.000`, `Ω_Λ(1100) = 1.715 × 10⁻⁹` (`5.25 × 10⁶×` below Planck `< 0.009`) | **OBSERVATIONALLY VIABLE WITH GLOBAL BOUNDARY CONDITION** (`N_{4,tot}` is fixed globally at `D_Λ = 146`, not derived dynamically) |
| **2. Non-Abelian Finite-State Quantum Links on `D₄` (`B²`-Matched Window vs `g₅² = 1.392`)** | Even though `D₄` shrinks relative to `ℤ⁴` (`0.37×–0.45×`), **`D₄`'s strictly positive `B²`-matched 5D Coulomb window CONTAINS minimal Pati-Salam's `g₅² = 1.392` (`ΔD = 5`)** across finite-state `SU(2)`, `SU(3)` (`n_r = 1` AND `n_r = 2`), and `SO(10)` links, generating `M_Pl / Λ_QCD` in `L₅ = 9.20` 2-loop layers while suppressing Lorentz breaking by `4.25 × 10⁸×` at `M_GUT` (`0` at `O(k⁴)`) | `g_{cont,c}²(D₄, B²)`: `SU(2)` 5-state `2.616` (`125`-tri cluster), `14`-state `2.020`, `30`-state `1.756`; `SU(3)` 20-state `n_r = 1` `1.924` (`400`-state cluster), `175`-state `n_r = 2` `1.425` (`P₁₇₅` idemp `4.4 × 10⁻¹⁶`, `comm = 6.7 × 10⁻¹⁶`); `SO(10)` `209`-state `1.721`. Bonus discovery: `SU(2)` 4-state spinor (`E_gap = 0`) has `0` isolated triangle singlets (odd-cycle parity), confines at all `g²` on `ℤ³` and `ℤ⁴` (`maxEv(sq256) = 2.0 > 1.3125`), yet stays ordered on `D₄` (`u* = 0.3345`) for all `g² > 0` | **POSITIVE CONTAINMENT AT `ΔD = 5` WITH SHARP FINITE-`n_r` AND MONTE CARLO WALLS** (1. Increasing link dimension monotonically shrinks `g_{cont,c}²(D₄, B²)` down to the exact Kogut-Susskind rotor limit: `SU(2)` `1.166`, `SU(3)` `0.606`, both below `1.392`. 2. `ΔD = 16` (`g₅² = 4.455`) sits outside all gapped models except `SU(2)` `10`-state adjoint `4.619`. 3. Full non-perturbative 5D lattice Monte Carlo on `D₄ × [0, L₅]` remains required to pin `g_c²` to `1%`) |

---

## Part 1 Cosmological Constant Sequestering and BPST Instanton Quintessence

### Mechanism 1A Prefactor Sensitivity and Exact Coupled Friedmann + Klein-Gordon Dynamics

In the sequestered BPST instanton mechanism, local or global vacuum-energy sequestering cancels every spacetime-constant vacuum offset (`Λ_UV⁴ = 6.82 × 10⁷¹`, electroweak `−1.20 × 10⁸`, and QCD `−1.94 × 10⁻³ GeV⁴`) with zero algebraic residual. Meanwhile, a non-constant periodic potential `V(φ) = Λ_inst⁴ (1 − cos(φ / f))` with `V(0) = 0` is generated by `M₉₆` Pati-Salam / `Spin(10)` BPST instantons at scale `Λ_inst⁴ = M_scale⁴ exp(−2π α_GUT⁻¹)`.

Because `M_Pl,full⁴ / M_Pl,red⁴ = (8π)² = 631.655`, shifting the prefactor from `M_Pl,full` to `M_Pl,red` shifts the required `α_GUT⁻¹` by only `ln(631.655) / (2π) = 1.026286`. At the same time, exponential sensitivity cuts both ways: shifting `α_GUT⁻¹` by `±1` multiplies `Λ_inst⁴` by `e^{2π} = 535.49×`.

| Prefactor Scale `M_scale` | `α_GUT⁻¹` Required (`Λ_inst⁴ = ρ_Λ,obs`) | `Δ(α_GUT⁻¹)` vs `M_Pl,full` | `Λ_inst⁴` at `α_GUT⁻¹ = 45.13` (GeV⁴) | Ratio to `ρ_Λ,obs` at `45.13` | Exact `θ₀ / π` at `45.13` | Ratio to `ρ_Λ,obs` at `39.39` (5D Orbifold) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`M_Pl,full` (`1.221 × 10¹⁹ GeV`)** | **`45.056`** | `0.000` | **`1.58 × 10⁻⁴⁷`** | **`0.629`** | **`0.701`** | `2.89 × 10¹⁵` |
| `M_Pl,red = M_Pl / √(8π)` (`2.435 × 10¹⁸ GeV`) | `44.030` | `−1.026` | `2.50 × 10⁻⁵⁰` | `9.95 × 10⁻⁴` | none | `4.58 × 10¹²` |
| `Λ_UV = M_Pl / √(4 α_GUT⁻¹)` (`9.087 × 10¹⁷ GeV`) | `43.402` | `−1.654` | `4.84 × 10⁻⁵²` | `1.93 × 10⁻⁵` | none | `8.88 × 10¹⁰` |
| `M_GUT` minimal Pati-Salam (`7.943 × 10¹⁵ GeV`) | `40.385` | `−4.671` | `2.83 × 10⁻⁶⁰` | `1.13 × 10⁻¹³` | none | `5.19 × 10²` |
| `M_GUT` 5D orbifold Pati-Salam (`1.000 × 10¹⁵ GeV`) | `39.066` | `−5.991` | `7.10 × 10⁻⁶⁴` | `2.83 × 10⁻¹⁷` | none | `0.130` |

Two non-circular coincidences stand out immediately alongside the sensitivity caveat. First, with `M_scale = M_Pl,full` and bare minimal Pati-Salam `α_GUT⁻¹ = 45.13`, `Λ_inst⁴ = 1.58 × 10⁻⁴⁷ GeV⁴` lands at `0.629 × ρ_Λ,obs`, matching observed dark energy at the completely natural misalignment angle `θ₀ = 0.701 π`. Second, with the 5D orbifold Pati-Salam coupling `α_GUT⁻¹ = 39.39` from [five-d-hyperbolic-d4-unification.md](five-d-hyperbolic-d4-unification.md) evaluated at its own unification scale `M_GUT = 1.00 × 10¹⁵ GeV`, `Λ_inst⁴` lands at `0.130 × ρ_Λ,obs` (within `Δ(α_GUT⁻¹) = 0.32` of exact matching). Conversely, pairing `α_GUT⁻¹ = 39.39` with `M_Pl,full` overshoots by `+15.5` orders of magnitude, showing that the prefactor scale must be fixed by an explicit instanton zero-mode calculation.

Integrating the exact coupled Friedmann and Klein-Gordon equations via fourth-order Runge-Kutta in `N = ln a` from `a = 10⁻⁴` (`z = 10,000`, passing matter-radiation equality `z_eq ≈ 3,400` and CMB recombination `z = 1,100` to `z = 0`, verified against exact `ΛCDM` at `f = 10⁴ M_Pl,red` to `6.29 × 10⁻⁵` and continuity equation conservation `< 7 × 10⁻⁶` on every dark-energy branch) exposes a sharp physical boundary in `(f, θ₀)` space:

| Scenario (`M_Pl,full` unless noted) | `α_GUT⁻¹` | `m_φ / H₀` | `Ω_φ(0)` | `Ω_φ(1100)` | `w(z = 0)` | CPL `w₀` (`z ∈ [0,2]`) | CPL `w_a` (`z ∈ [0,2]`) | DESI Thawing Band? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Calibrated `f = 0.1 M_Pl,red`, `θ₀ = 0.50 π` (capped) | `45.26` | `7.50` | `0.0140` | `3.38 × 10⁻¹⁰` | `−0.1627` | `−0.1341` | `+0.3896` | `false` |
| Calibrated `f = 0.1 M_Pl,red`, `θ₀ = 0.75 π` (capped) | `45.36` | `5.48` | `0.0531` | `3.08 × 10⁻¹⁰` | `−0.1164` | `+0.2211` | `−1.3999` | `false` |
| Calibrated `f = 0.3 M_Pl,red`, `θ₀ = 0.50 π` (capped) | `45.28` | `2.39` | `0.1507` | `3.08 × 10⁻¹⁰` | `+0.2984` | `−0.0291` | `−1.6314` | `false` |
| Calibrated `f = 0.3 M_Pl,red`, `θ₀ = 0.75 π` (capped) | `45.20` | `3.04` | `0.4279` | `8.50 × 10⁻¹⁰` | `−0.0519` | `−0.3537` | `−1.1200` | `false` |
| Calibrated `f = 0.3 M_Pl,red`, `θ₀ = 0.90 π` | `45.12` | `3.88` | `0.6847` | `1.58 × 10⁻⁹` | `−0.6191` | `−0.7553` | `−0.4327` | `true` |
| Calibrated `f = 0.3 M_Pl,red`, `θ₀ = 0.95 π` | `45.16` | `3.47` | `0.6847` | `1.29 × 10⁻⁹` | `−0.9335` | `−0.9564` | `−0.0765` | `false` |
| Calibrated `f = 0.5 M_Pl,red`, `θ₀ = 0.50 π` (capped) | `45.11` | `2.38` | `0.3715` | `8.50 × 10⁻¹⁰` | `−0.0075` | `−0.2318` | `−1.2618` | `false` |
| **Calibrated `f = 0.5 M_Pl,red`, `θ₀ = 0.75 π`** | `45.09` | `2.53` | **`0.6847`** | **`1.64 × 10⁻⁹`** | `−0.7093` | **`−0.7676`** | **`−0.3768`** | **`true`** |
| Calibrated `f = 0.5 M_Pl,red`, `θ₀ = 0.90 π` | `45.16` | `2.09` | `0.6847` | `1.27 × 10⁻⁹` | `−0.9691` | `−0.9747` | `−0.0408` | `false` |
| **Calibrated `f = 1.0 M_Pl,red`, `θ₀ = 0.50 π`** | `45.01` | `1.67` | **`0.6847`** | **`1.68 × 10⁻⁹`** | `−0.7570` | **`−0.7809`** | **`−0.3322`** | **`true`** |
| Calibrated `f = 1.0 M_Pl,red`, `θ₀ = 0.67 π` | `45.11` | `1.22` | `0.6847` | `1.34 × 10⁻⁹` | `−0.9358` | `−0.9410` | `−0.0892` | `false` |
| **Calibrated `f = 1.0 M_Pl,red`, `θ₀ = 0.75 π`** | **`45.13`** | `1.12` | **`0.6847`** | **`1.28 × 10⁻⁹`** | **`−0.9684`** | **`−0.9708`** | `−0.0441` | `false` |
| Calibrated `f = 2.0 M_Pl,red`, `θ₀ = 0.50 π` | `45.05` | `0.74` | `0.6847` | `1.30 × 10⁻⁹` | `−0.9592` | `−0.9611` | `−0.0576` | `false` |
| **Calibrated `f = 2.0 M_Pl,red`, `θ₀ = 0.75 π`** | `45.14` | `0.55` | **`0.6847`** | **`1.24 × 10⁻⁹`** | **`−0.9933`** | **`−0.9936`** | `−0.0095` | `false` |
| **Bare unfixed `M₉₆` (`45.13`, `f = 0.5`, `θ₀ = 0.75 π`)** | **`45.13`** | `2.27` | **`0.6485`** | **`1.32 × 10⁻⁹`** | `−0.7686` | **`−0.8141`** | **`−0.3012`** | **`true`** |
| **Bare unfixed `M₉₆` (`45.13`, `f = 1.0`, `θ₀ = 0.701 π`)** | **`45.13`** | `1.14` | **`0.6711`** | **`1.23 × 10⁻⁹`** | **`−0.9534`** | **`−0.9572`** | `−0.0649` | `false` |
| **Bare unfixed `M₉₆` (`45.13`, `f = 2.0`, `θ₀ = 0.701 π`)** | **`45.13`** | `0.57` | **`0.6811`** | **`1.23 × 10⁻⁹`** | **`−0.9900`** | **`−0.9905`** | `−0.0141` | `false` |
| Bare `M_Pl,red` (`44.10`, `f = 1.0`, `θ₀ = 0.69 π`) | `44.10` | `1.15` | `0.6710` | `1.24 × 10⁻⁹` | `−0.9490` | `−0.9532` | `−0.0710` | `false` |
| Bare 5D orbifold (`39.39`, `M_GUT^orb`, `f = 1.0`, `0.90 π`) | `39.39` | `0.52` | `0.3546` | `3.12 × 10⁻¹⁰` | `−0.9983` | `−0.9986` | `−0.0022` | `false` |

Two structural findings emerge directly from the exact ODE integration:

1. **Every trajectory crushes the Planck CMB bound by six orders of magnitude.** Unlike naive `1/√N₄(z)` tracking (`Ω_Λ(1100) = 1.499`), the cosine axion sits Hubble-frozen during radiation and early matter domination (`Ω_φ(1100) = 1.23–1.68 × 10⁻⁹`, over `5 × 10⁶×` below Planck `< 0.009`).
2. **Exact sub-Planckian oscillation ceiling.** For `f ≲ 0.5 M_Pl,red` at generic angles (`θ₀ ≤ π/2`), increasing `Λ_inst⁴` simultaneously raises `m_φ = Λ_inst² / f`, triggering early oscillations when `3 H(a_osc) ≈ m_φ` where `Λ_inst⁴` cancels out of `ρ_φ(a = 1) ∝ f² H₀²`. Consequently `f = 0.1` and `f = 0.3 M_Pl,red` cannot reach `Ω_φ(0) = 0.6847` at `θ₀ ≤ 0.75 π` for any `Λ_inst⁴`, requiring either `f ∈ [0.5, 2.0] M_Pl,red` or hilltop placement (`θ₀ ≥ 0.90 π`). Inside `f ∈ [0.5, 2.0] M_Pl,red`, bare unfixed `M₉₆` (`α_GUT⁻¹ = 45.13`) continuously bridges DESI 2024 thawing dark energy (`(w₀, w_a) = (−0.814, −0.301)` at `f = 0.5`) to Planck 2018 `ΛCDM` (`w₀ = −0.990`, `1.3σ` from `−1.03 ± 0.03` at `f = 2.0`).

### Brutally Honest Weak Gravity Conjecture Sub-Planckian Audit

The axion Weak Gravity Conjecture bounds a single instanton's decay constant by `S_inst · f ≤ M_Pl,red`. For the `M₉₆` BPST instanton (`S_BPST = 2π × 45.13 = 283.560`), this caps a single unaligned axion at:

$$f_{\text{WGC}} = \frac{M_{\text{Pl,red}}}{S_{\text{BPST}}} = 3.5266 \times 10^{-3} M_{\text{Pl,red}}$$

Direct exact integration exposes the full severity of this bound:

- **Generic misalignment (`θ₀ = π / 2`) fails completely.** At `f = f_WGC`, `m_φ / H₀ = 406.40`, so the field begins oscillating during matter domination long before today, diluting to `Ω_φ(0) = 1.830 × 10⁻⁵` with time-averaged `⟨w(0)⟩ = −0.0026` (cold dark matter, not dark energy).
- **Hilltop tuning at `f = f_WGC` is exponentially severe.** Integrating the exact Riccati tachyonic growth equation on the flat `ΛCDM` background (`m_hilltop / H₀ = 287.48`) yields `ln(δ_today / δ₀) = 266.59`, requiring `log₁₀(π − θ₀) ≤ −116.28` to hold `w(0) < −0.95`. That trades the `10¹²⁰` CC tuning for a `10¹¹⁶` initial-angle tuning.
- **Lifting `f_eff ~ M_Pl,red` requires alignment or clockwork.** Unaligned `N`-flation (`f_eff = √N f_WGC`) requires `N = 80,407` axions. By contrast, a warped-throat clockwork chain (`f_eff = q^{K − 1} f_WGC`) lifts `f_WGC` to `M_Pl,red` in just `K = 7` sites at charge `q = 3` (`3⁵ = 243` at `K = 6` matching `ΔD = 5` steps `0..5`, `3⁶ = 729` at `K = 7`) or `K = 10` sites at `q = 2` (`2⁹ = 512`). Honest caveat: the sublattice and sharpened WGC still restrict clockwork and Kim-Nilles-Peloso alignment against higher instanton harmonics, leaving super-WGC `f_eff ~ 0.5–1.0 M_Pl,red` as an open quantum-gravity requirement.

### Exact Numerical Proof of the Global Sequestering `⟨V(φ)⟩ → 0` Future-Integral Theorem

In global Kaloper-Padilla sequestering, the effective constant CC offset is `ρ_{Λ,const}(T) = Λ_bare + ρ_vac = −(1/4) ⟨ρ_m⟩_T − (1/4) ⟨4 V(φ) − φ̇²⟩_T`. Constant radiative shifts (`10⁷²`, `10⁸`, `10⁻³ GeV⁴`) cancel identically (`0` residual). If `φ` sits forever on a constant plateau, global sequestering subtracts `V(φ₀)` right back out. However, because `V(φ) = Λ_inst⁴ (1 − cos(φ / f))` has its true global minimum at `V(0) = 0`, once `φ(t)` exits cosmic acceleration at `t_roll` and oscillates harmonically around `φ = 0`, the virial identity `⟨φ̇²⟩ = 2 ⟨V⟩` makes `4 V − φ̇² → 2 V ≈ ρ_φ ∝ a⁻³`, so the spacetime-averaged offset decays strictly as `O(T⁻²) → 0` while `a(t)³ ∝ t²` grows.

Integrating the exact coupled Friedmann, Klein-Gordon, and rescaled 4-volume ODEs (`dR_X / dτ = X − 3 E R_X`, zero overflow up to `a ~ 7,000`) from `t = 0` to `T = 100 t₀` verifies this theorem across all four decay constants:

| `f / M_Pl,red` (at `θ₀`) | `T / t₀` | `a(T)` | `θ(T)` (rad) | `⟨ρ_m⟩_T / V₀` | `⟨V(φ)⟩_T / V₀` | `⟨4 V − φ̇²⟩_T / (4 V₀)` | Total `|offset| / V₀` | Surviving Positive `V(t₀)` Today |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.3` (`0.95 π`) | `1` | `1.00` | `2.562` | `1.69` | `1.04` | `1.04` | `1.46` | `0.000%` |
| `0.3` (`0.95 π`) | `5` | `4.19` | `0.118` | `2.16 × 10⁻²` | `4.36 × 10⁻²` | `2.38 × 10⁻²` | `2.92 × 10⁻²` | `97.084%` |
| `0.3` (`0.95 π`) | `20` | `11.14` | `−0.055` | `1.06 × 10⁻³` | `2.45 × 10⁻³` | `1.28 × 10⁻³` | `1.55 × 10⁻³` | `99.845%` |
| `0.3` (`0.95 π`) | **`100`** | `33.02` | `−0.012` | `3.99 × 10⁻⁵` | `9.35 × 10⁻⁵` | `4.69 × 10⁻⁵` | **`5.69 × 10⁻⁵`** | **`99.994%`** |
| `0.5` (`0.75 π`) | `1` | `1.00` | `1.665` | `1.92` | `1.23` | `1.17` | `1.65` | `0.000%` |
| `0.5` (`0.75 π`) | `5` | `3.63` | `−0.187` | `3.58 × 10⁻²` | `3.91 × 10⁻²` | `1.94 × 10⁻²` | `2.83 × 10⁻²` | `97.169%` |
| `0.5` (`0.75 π`) | **`100`** | `27.63` | `0.011` | `7.68 × 10⁻⁵` | `9.43 × 10⁻⁵` | `4.72 × 10⁻⁵` | **`6.64 × 10⁻⁵`** | **`99.993%`** |
| `1.0` (`0.70 π`) | `2` | `2.24` | `1.634` | `2.00 × 10⁻¹` | `8.42 × 10⁻¹` | `8.15 × 10⁻¹` | `8.65 × 10⁻¹` | `13.494%` |
| `1.0` (`0.70 π`) | `5` | `8.10` | `−0.116` | `4.01 × 10⁻³` | `8.51 × 10⁻²` | `4.09 × 10⁻²` | `4.19 × 10⁻²` | `95.806%` |
| `1.0` (`0.70 π`) | `20` | `24.28` | `0.072` | `1.07 × 10⁻⁴` | `3.13 × 10⁻³` | `1.55 × 10⁻³` | `1.57 × 10⁻³` | `99.843%` |
| `1.0` (`0.70 π`) | **`100`** | `73.93` | `0.013` | `3.55 × 10⁻⁶` | `1.13 × 10⁻⁴` | `5.74 × 10⁻⁵` | **`5.82 × 10⁻⁵`** | **`99.994%`** |
| `2.0` (`0.70 π`) | `5` | `20.72` | `1.710` | `5.44 × 10⁻⁴` | `7.70 × 10⁻¹` | `7.60 × 10⁻¹` | `7.61 × 10⁻¹` | `23.940%` |
| `2.0` (`0.70 π`) | `10` | `337.42` | `0.895` | `1.65 × 10⁻⁷` | `3.06 × 10⁻¹` | `2.88 × 10⁻¹` | `2.88 × 10⁻¹` | `71.164%` |
| `2.0` (`0.70 π`) | `20` | `1710.85` | `−0.072` | `5.06 × 10⁻¹⁰` | `9.48 × 10⁻³` | `5.55 × 10⁻³` | `5.55 × 10⁻³` | `99.445%` |
| `2.0` (`0.70 π`) | **`100`** | `6904.65` | `−0.015` | `4.62 × 10⁻¹²` | `1.31 × 10⁻⁴` | `6.70 × 10⁻⁵` | **`6.70 × 10⁻⁵`** | **`99.993%`** |

Between `T = 50 t₀` and `T = 100 t₀`, the offset drops by `4.05×–4.79×` (matching exact `O(T⁻²)` scaling). Notice also the sharp dynamical condition: if the universe turned around too early (`T ≲ t_roll`, such as `T = 5 t₀` at `f = 2.0`), global sequestering would still cancel `76%` of `V(φ₀)`. Whenever `T ≫ t_roll`, global sequestering simultaneously cancels `100%` of constant UV/EW/QCD shifts, drives minimal sequestering's negative `−⟨ρ_m⟩ / 4` wall below `10⁻⁴ V₀` (and in fact that tiny negative residual `−6 × 10⁻⁵ V₀` naturally triggers a finite future turnaround at `T_turn ~ 100 t₀`, keeping total `V₄` finite), and preserves `> 99.99%` of today's positive BPST instanton dark energy.

### Mechanisms 1B and 1C Exact Local Two-4-Form Sequestering and Frozen-Horizon Unimodular Check

1. **Mechanism 1B (Local Two-4-Form Kaloper-Padilla Sequestering, PRL 116, 051302 (2016)).** Varying `A₃` and `Ã₃` in `S = ∫ √−g [(κ²/2) R − Λ − ρ_vac − ℒ_m] + ∫ σ(Λ / μ⁴) F₄ + ∫ σ̃(κ² / M⁴) F̃₄` fixes `∂_μ Λ = ∂_μ κ² = 0` (`w(z) = −1.000` identically) and sets `ρ_{Λ,eff} = ΔΛ_flux − (1/4) ⟨ρ_m⟩` where `ΔΛ_flux = (κ² / 4) ⟨R⟩` is fixed by the 4-form flux ratio `∫ F̃₄ / ∫ F₄`. Across turnaround ratios `t_turn / t₀ ∈ {1, 2, 5, 10, ∞}` (`⟨ρ_m⟩ = 2.11 × 10⁻⁴⁷` down to `0 GeV⁴`), exact 125-digit `BigInt` verification proves literal `0n` residual across `10⁷² GeV⁴` UV, `−1.20 × 10⁸ GeV⁴` EW, and `−1.94 × 10⁻³ GeV⁴` QCD shifts while yielding strictly positive `ρ_{Λ,eff} = +2.510 × 10⁻⁴⁷ GeV⁴` for `ΔΛ_flux = 3.038 × 10⁻⁴⁷` down to `2.510 × 10⁻⁴⁷ GeV⁴`. Honest caveat: `ΔΛ_flux` itself is a boundary flux constant (`M₆₄₀` landscape / `D_Λ = 146`) rather than dynamically derived unless set to zero and paired with Mechanism 1A.
2. **Mechanism 1C (Unimodular Frozen-Horizon `N_{4,tot} = const`).** Fixing global total 4-volume `N_{4,tot} = N₄(0) = 6.4040 × 10²⁴²` (verified against the exact Einstein-de Sitter past-lightcone analytic formula `(3π / 55) t⁴` to `3.18 × 10⁻¹¹`) produces `w(z) = −1.000`, `1 / (8π √N₄(0)) = 1.5723 × 10⁻¹²³` (`1.392×` observed `1.130 × 10⁻¹²³`), and `Ω_Λ(z = 1100) = 1.232 × 10⁻⁹` calibrated or `1.715 × 10⁻⁹` raw (`5.25 × 10⁶×` below Planck `< 0.009`), while honestly leaving `N_{4,tot}` (`D_Λ = 146` in `{3,3,3,4,3}`) as a global boundary condition.

---

## Part 2 Non-Abelian Finite-State Quantum Links on `D₄` Physical Window Audit

### Exact Algebra Certification of Higher Non-Abelian Quantum-Link Representations

Beyond the `U(1)` `S = 1`, `SU(2)` `4`- and `5`-state, and `SU(3)` `20`-state representations verified previously, the laboratory constructs and verifies four higher non-Abelian finite-state representations directly from first principles:

1. **`SU(2)` `SO(5)` `10`-state adjoint (`Λ² ℝ⁵ = (3, 1) ⊕ (1, 3) ⊕ (2, 2)`):** `max commErr = 1.1 × 10⁻¹⁶`, `max linkErr < 10⁻¹³`, symmetric electric Casimir `(1/2)(E_L² + E_R²) = {3/4 (×4), 1 (×6)}` with electric gap `Δ = 1/4`.
2. **`SU(2)` `SO(5)` `14`-state symmetric traceless (`Sym²₀ ℝ⁵ = (1, 1) ⊕ (2, 2) ⊕ (3, 3)`):** `max commErr = 2.2 × 10⁻¹⁶`, `||E_L² − E_R²|| < 10⁻¹³`, electric spectrum `{0 (×1), 3/4 (×4), 2 (×9)}`, matching the exact `(k + 1) × (k + 1)` `SO(3)_diag`-invariant tridiagonal tower `⟨ℓ + 1 | Tr(U_coh) + h.c. | ℓ⟩ = (2/k) √((k − ℓ)(k + ℓ + 3))` (`k = 2`) to `6.66 × 10⁻¹⁶`.
3. **`SU(3)` `SU(6)` `175`-state `n_r = 2` rectangular `3 × 2` rishon (`V(2 ω₃)`):** Constructed directly on `Sym²(20)` (`dim = 210 = 175 ⊕ 35`) via the exact rational Casimir projector `P₁₇₅ = (S_swap + 3 I) / 6` (`||P₁₇₅² − P₁₇₅|| = 4.4 × 10⁻¹⁶`, `Tr(P₁₇₅) = 175.000000`), verifying `max SU(3) commErr = 6.7 × 10⁻¹⁶`, `max linkErr = 5.6 × 10⁻¹⁶`, `||E_L² − E_R²|| = 1.8 × 10⁻¹⁵`, exact `10`-irrep branching `3×(1,1) + 2×(3,3̄) + 2×(3̄,3) + (6,6̄) + (6̄,6) + (8,8) = 175` with exact Casimir multiplicities `{0: 3, 4/3: 36, 3: 64, 10/3: 72}`, exact `u_max = 1.000000`, and `175 × 175` Lanczos vs exact `10 × 10` `SU(3)_diag`-singlet response agreement `2.2 × 10⁻¹⁵`. Note on `SU(6)` dimensions: the rectangular `3 × 2` `n_r = 2` rishon representation has exact Weyl dimension `175`, whereas `V(ω₁ + ω₅)` (`dim = 35`) is the `SU(6)` adjoint and `V(2 ω₂)` (`dim = 105`) has `4` boxes (`4 mod 3 ≠ 0`, carrying nonzero baryon charge with no `(1, 1)` electric vacuum).
4. **`Spin(10)` / `SO(10)` minimal link hierarchy:** Explicit `20 × 20` `SO(20)` vector `(10, 1) ⊕ (1, 10)` (`commErr = 0.0`, `linkErr = 0.0`, constant `E_L² + E_R² = 9/2`, zero electric gap), `190`-state `SO(20)` adjoint `(45, 1) ⊕ (1, 45) ⊕ (10, 10)`, `209`-state `SO(20)` `Sym²₀(ℝ²⁰) = (1, 1) ⊕ (10, 10) ⊕ (54, 1) ⊕ (1, 54)` (gapped with `(1, 1)` vacuum and `Δ = C₂(10) = 9/2` in GUT normalization `Tr(T^A T^B) = 1`), `512`-state `Spin(20)` chiral spinor `(16, 16) ⊕ (16̄, 16̄)` (minimal faithful `Spin(10)` link, zero gap), versus `C(20, 10) = 184,756` for `SU(20)` `n_r = 1` rishons.

Exact `c_B`-invariance of `g_{cont,c}²(D₄)` across `c_E c_B = 3` (`c_B ∈ {0.25, 0.5, 1.0, 2.0}`) holds to `0.00` error across all new `SU(2)`, `SU(3)`, and `SO(10)` representations.

### Exact `SU(2)` `SO(5)` `4`-State Spinor Gauss-Law and Cluster Discovery

Because the `4`-state `SO(5)` spinor `(2, 1) ⊕ (1, 2)` satisfies `E_L² + E_R² = (3/4) I₄` identically, `1 / g²` factors completely out of the purely magnetic Hamiltonian and the phase is `100%` independent of `g²`. Exact Gauss-law projection (`G_x² = 0`) and sparse-Lanczos multi-link cluster MF reveal an unexpected lattice-topology split:

- **Gauss-law odd-cycle parity:** An isolated `3`-link triangle (`dim = 64`) carries `3` spin-`1/2` rishons and therefore has **`0` pure-gauge Gauss-law singlets** (whereas the full `D₄` lattice has even coordination `24` at every site, admitting exponentially many Gauss-law singlets). An isolated `4`-link square (`dim = 256`) has **exact `2` Gauss-law singlets** (`(L,R,L,R)` and `(R,L,R,L)`), which `Tr(U_square) + h.c.` flips non-trivially.
- **Exact multi-link confining vs ordered split:** On the `256`-state square cluster, the unpolarized plaquette-singlet resonance reaches `maxEv(sq256) = 2.0000`, beating the polarized coherent energy on both `ℤ³` (`n_p = 4`) and `ℤ⁴` (`n_p = 6`, polarized energy `−1.3125`), driving **`u* = 0` (confining plaquette-singlet phase at ALL couplings `g² > 0`)** (`max(u_out − u) = −0.0353 < 0`). On `D₃` (`64`-state triangle, `n_p = 4`), `max(u_out − u) = −0.0036 < 0` is also confining. By contrast, on **`4 + 1D` `D₄` (`64`-state triangle, `n_p = 8`, `maxEv(tri64) = 1.4142`)**, the `8` triangles per link beat the `3`-link singlet resonance decisively (`max(u_out − u) = +0.0425 > 0`, `u* = 0.3345` out of `u_max = 0.3536`), keeping the `4`-state spinor in an ordered `4 + 1D` Coulomb phase for all `g² > 0` in single-triangle cluster MF.

### Complete `D₄` vs `ℤ⁴` `B²`-Matched 5D Coulomb Window Table

In 5D D-theory (`1 / g₄² = L₅ / g₅²`), minimal Pati-Salam unification (`α_GUT⁻¹ = 45.13`) requires `g₅² = 1.3922` at `L₅ = ΔD = 5` and `g₅² = 4.4552` at `L₅ = ΔD = 16`, while 5D orbifold Pati-Salam (`α_GUT⁻¹ = 39.39`) requires `g₅² = 1.5951` at `ΔD = 5`. Evaluating every finite-state representation and its exact Kogut-Susskind rotor limit yields:

| Finite-State Quantum Link Model | Link Dim | `D₄` Raw `g_c²` | `D₄` `B²` `g_c²` | `ℤ⁴` `B²` `g_c²` | `D₄ / ℤ⁴` (`B²`) | Holds `1.392` (`ΔD=5`)? | Holds `1.595` (Orb)? | Holds `4.455` (`ΔD=16`)? | Max `L₅` (2L `Λ_QCD`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `U(1)` `S = 1` Qutrit | `3` | `0.687` | `1.155` | `3.039` | `0.380` | `false` | `false` | `false` | `n/a` |
| `U(1)` `S = 2` Link | `5` | `0.705` | `0.956` | `2.424` | `0.394` | `false` | `false` | `false` | `n/a` |
| `U(1)` `S = 3` Link | `7` | `0.710` | `0.882` | `2.191` | `0.402` | `false` | `false` | `false` | `n/a` |
| `U(1)` Kogut-Susskind Rotor (`S = 24`) | `49` | `0.738` | `0.738` | `1.742` | `0.424` | `false` | `false` | `false` | `n/a` |
| `SU(2)` `SO(5)` `4`-State Spinor (`64`-tri vs `256`-sq) | `4` | `∞` | `∞` | `0.000` | `∞` | `true` | `true` | `true` | `∞` |
| `SU(2)` `SO(5)` `5`-State Vector (single-link) | `5` | `0.943` | **`2.667`** | `7.019` | `0.380` | **`true`** | **`true`** | `false` | `11.75` |
| **`SU(2)` `SO(5)` `5`-State Vector (`125`-tri vs `625`-sq cluster)** | `5` | `0.925` | **`2.616`** | `5.899` | `0.444` | **`true`** | **`true`** | `false` | **`11.53`** |
| `SU(2)` `SO(5)` `10`-State Adjoint (`Δ = 1/4`) | `10` | `n/a` | **`4.619`** | `12.157` | `0.380` | **`true`** | **`true`** | **`true`** | `20.35` |
| `SU(2)` `SO(5)` `14`-State `Sym²₀` (`k = 2`) | `14` | `n/a` | **`2.020`** | `5.166` | `0.391` | **`true`** | **`true`** | `false` | `8.90` |
| `SU(2)` `SO(5)` `30`-State `Sym³₀` (`k = 3`) | `30` | `n/a` | **`1.756`** | `4.400` | `0.399` | **`true`** | **`true`** | `false` | `7.74` |
| `SU(2)` Kogut-Susskind Rotor Limit (`k = 30`) | `10,416` | `1.166` | `1.166` | `2.655` | `0.439` | **`false`** | **`false`** | `false` | `5.14` |
| `SU(3)` `SU(6)` `20`-State `n_r = 1` Rishon (single-link) | `20` | `0.689` | **`1.949`** | `5.324` | `0.366` | **`true`** | **`true`** | `false` | `12.88` |
| **`SU(3)` `SU(6)` `20`-State `n_r = 1` Rishon (`400`-state cluster)** | `20` | `0.680` | **`1.924`** | `5.104` | `0.377` | **`true`** | **`true`** | `false` | **`12.72`** |
| `SU(3)` `SU(6)` `35`-State Adjoint `V(ω₁ + ω₅)` | `35` | `n/a` | **`2.449`** | `6.447` | `0.380` | **`true`** | **`true`** | `false` | `16.19` |
| **`SU(3)` `SU(6)` `175`-State `n_r = 2` Rishon `V(2 ω₃)`** | `175` | `1.425` | **`1.425`** | `3.793` | `0.376` | **`true`** | `false` | `false` | **`9.41`** |
| `SU(3)` Kogut-Susskind Peter-Weyl Limit (`p + q ≤ 8`) | `45` | `0.606` | `0.606` | `1.357` | `0.446` | **`false`** | **`false`** | `false` | `4.00` |
| **`SO(10)` `SO(20)` `209`-State `Sym²₀(ℝ²⁰)` (GUT norm)** | `209` | `0.154` | **`1.721`** | `4.531` | `0.380` | **`true`** | **`true`** | `false` | `n/a` |

### Physical Unified Matching, 2-Loop `Λ_QCD` Layers, and Exact `O(k⁶)` `SO(4)` Isotropy Advantage

| Coupling Benchmark | `g₅²` | `SU(2)` 2-Loop `L₅` (`M_Pl / Λ_QCD`) | `SU(3)` 2-Loop `L₅` (`M_Pl / Λ_QCD`) | Inside `SU(2)` 5-State Cluster? | Inside `SU(3)` 20-State Cluster? | Inside `SU(3)` 175-State `n_r = 2`? | Inside `SO(10)` 209-State? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Weak benchmark | `0.500` | `2.20` | `3.30` | `true` | `true` | `true` | `true` |
| Weak benchmark | `0.800` | `3.52` | `5.29` | `true` | `true` | `true` | `true` |
| Unit benchmark | `1.000` | `4.41` | `6.61` | `true` | `true` | `true` | `true` |
| **Minimal Pati-Salam at `ΔD = 5` (`α_GUT⁻¹ = 45.13`)** | **`1.392`** | **`6.13`** | **`9.20`** | **`true`** | **`true`** | **`true`** | **`true`** |
| 5D Orbifold Pati-Salam at `ΔD = 5` (`α_GUT⁻¹ = 39.39`) | `1.595` | `7.03` | `10.54` | `true` | `true` | `false` | `true` |
| Minimal Pati-Salam at `ΔD = 16` (`α_GUT⁻¹ = 45.13`) | `4.455` | `19.63` | `29.44` | `false` | `false` | `false` | `false` |

Inside this exact same 5D Coulomb window, direct summation over the `24` unit roots of `D₄` versus the `8` axes of `ℤ⁴` quantifies the exact `SO(4)` rotational-symmetry reason for choosing `D₄`:

- **`D₄` fourth-moment isotropy:** `M₄(axial) = M₄(face) = M₄(body) = 0.5000`, giving exact `O(k⁴)` rotational anisotropy `2.22 × 10⁻¹⁶` (identically `0`). The leading lattice dispersion anisotropy enters only at `O(k⁶)` with coefficient `1 / 2880 = 3.472 × 10⁻⁴ (a k)⁴`.
- **`ℤ⁴` fourth-moment breaking:** `M₄(axial) = 1.0000` versus `M₄(body) = 0.2500`, generating `O(k⁴)` speed-of-light anisotropy `(1 − 0.25) / 12 = 1 / 16 = 0.0625 (a k)²`.
- **Suppression factor:** At `M_GUT = 7.943 × 10¹⁵ GeV`, `D₄` suppresses rotational and Lorentz symmetry breaking relative to `ℤ⁴` by **`4.25 × 10⁸×`**, and at `100 TeV` by **`2.68 × 10³⁰×`**.

### Brutally Honest Remaining Walls on Part 2

1. **Finite-`n_r` boost versus Kogut-Susskind `n_r → ∞` shrink.** Raising the link Hilbert space (`U(1)`: `S = 1 → 2 → 3 → 24`; `SU(2)`: `5 → 14 → 30 → KS`; `SU(3)`: `20 → 175 → KS`) monotonically **decreases** `g_{cont,c}²(D₄, B²)` rather than increasing it. Finite-spin `B²`-matching (`U_coh = U / u_max`) enhances the vacuum-to-first-excited operator norm above unity (`U_coh† U_coh |0⟩ = u_max⁻² |0⟩`), widening the `B²`-matched window for minimal finite-state links (`SU(3)` `n_r = 1`: `1.924`, `n_r = 2`: `1.425`) above `1.392`, whereas in the exact Kogut-Susskind continuum-link limit (`SU(2)`: `1.166`, `SU(3)`: `0.606`) or raw vacuum-unitary normalization (`SU(3)` `n_r = 1`: `0.680`), `g_c²(D₄)` drops below `1.392` (still strictly positive and cleanly holding `g₅² = 0.50–1.0` for `SU(2)` and `g₅² = 0.50` for `SU(3)`).
2. **`ΔD = 16` (`g₅² = 4.455`) lies outside the gapped window.** Except for the `SU(2)` `10`-state adjoint (`4.619`) and zero-gap `4`-state spinor, `g₅² = 4.455` sits far in the strong-coupling confined phase of `D₄`. Matching `ΔD = 16` in D-theory therefore requires weak `g₅² ≤ 1.4` with a correspondingly smaller effective 4D coupling or a warped bulk gauge kinetic function rather than flat `L₅ = 16` layers at `g₅² = 4.455`.
3. **Full 5D lattice Monte Carlo on `D₄ × [0, L₅]` remains mandatory.** Exact multi-link clusters (`dim = 64, 125, 256, 400, 625`) prove `g_{cont,c}²(D₄) > 0`, uncover the `4`-state spinor `D₄` vs `ℤ⁴` split, and show containment of `g₅² = 1.392` for finite-state non-Abelian links, yet full non-perturbative 5D Monte Carlo on `D₄ × [0, L₅]` is still required to pin down the exact critical coupling to `1%` beyond cluster mean field.
