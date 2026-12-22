# Two-Slice `D₄` Transfer-Matrix Positivity (`H^(1)` vs `H_even`) and Flagship Refuto Audit

## 1. Scientific Question & Resolution

In the zero-momentum `0++` time-slice Hankel SDP on the 4D triangular `D₄` lattice, site-hyperplane reflection across `x₀ = t` has zero straddling triangles (`|r₀| ≤ 1` for every `D₄` root), unconditionally proving `3 × 3` `H^(0)(g₀, g₁, g₂, g₃, g₄) ≥ 0` for all real couplings `β`. By contrast, the half-integer link hyperplane `x₀ = t + 1/2` is crossed by `D₄` temporal triangles, leaving open whether the single-step transfer operator `T` between consecutive `x₀` slices is positive semidefinite (`T ≥ 0 ⇔ H^(1) ≥ 0`).

This study resolves that question decisively by exact finite-slab matrix diagonalization, exact arbitrary-precision `BigInt` rational `LDL^T` dual SDP certification, Lean `4.35.0` formalization, and a candid Refuto definition-perturbation audit across seven core Tier-A flagship modules and four recent modules.

### Decisive Findings

1. **Single-step `T_shift` and `T_inv` on `D₄` are STRICTLY INDEFINITE on the full single-slice Hilbert space even at positive coupling `β > 0`:**
   - On the minimal periodic `L_s = 2` `D₄` `K₄` slab (`4` sites/slice, `6` spatial edges/slice, `12` temporal edges forming `Q₃`, `4 + 4` spatial triangles, `12` up-triangles + `12` down-triangles, `64` full `Z₂` link states, `8` gauge-invariant physical states), the shift `S(x₁, x₂, x₃) = (x₁ + 1, x₂, x₃)` is an exact involution (`S² = id`) and `T_shift = S⁻¹ T` is strictly symmetric (`rel_sym_err ≤ 1.1 × 10⁻¹⁶`), yet has a **strictly negative eigenvalue** for every tested `β ∈ {−1.0, −0.5, +0.25, +0.5, +1.0}` (and in `K_shift` at `±2.0` as well).
   - **Exact algebraic mechanism:** On `D₄`, the transverse spatial edge `e₀ = (A₀, A₁)` on slice `0` and the shifted edge `e₁' = (B₂, B₃)` on slice `1` form a closed 4-triangle tetrahedral flux-transfer bridge `{A₀, A₁, B₂, B₃}`. Flipping two temporal links `(A₀, B₂) = (A₁, B₃) = −1` satisfies all four slab triangles simultaneously, making the off-diagonal transition amplitude strictly larger than the diagonal amplitude (`K(3, 4) = 21,774,177 > K(3, 3) = 19,700,577` at `t = tanh(β) = +1/2`). Consequently, the antisymmetric `k₁ = π` transverse-flux state `v = e₃ − e₄` gives the exact integer witness `vᵀ K v = −4,147,200 < 0` (`−66,355,200 / 32` for `4(e₄ − e₃)`), independently verified bit-for-bit across Rust, TypeScript `BigInt`, and Lean `4.35.0`.
   - On the strictly-simple (zero-2-cycle, zero-wrapping) embedded 5-site pyramid `D₄` subcomplex (`8` spatial edges, `13` temporal edges, `12` up + `12` down triangles, `16` physical `Z₂` states), the exact glide-inversion transfer matrix `T_inv = I_s⁻¹ T` has **two strictly negative eigenvalues** (in the `P = −1` parity-odd sector) across `β ∈ {−2.0, −1.0, −0.5, +0.25, +0.5, +1.0, +2.0}`.
   - **Sector separation:** Projecting `K₄` `T_shift` onto the 5D zero-momentum `k = (0,0,0)` subspace (`u = e₃ + e₄` gives `+82,949,508 > 0`) and projecting the 5-site pyramid `T_inv` onto its 10D `P = +1` subspace gives positive spectra across all nine couplings on these minimal slabs, while no general arbitrary-`L_s` half-plane reflection-positivity proof exists for `T_shift|_{k=0}`.
   - On the `SU(2)` 3-site triangular ring (`3` up + `3` down triangles, exact Peter-Weyl `j ≤ 1` and `j ≤ 4` cross-checked against 32-node Gauss-Legendre Haar quadrature to `≤ 1.3 × 10⁻¹¹`), even-power `c_j(β)^6` keeps `T_shift ≥ 0`, whereas the odd 3-triangle slab `c_j(β)^3` is strictly indefinite for `β < 0` (`λ_min = −0.3454` at `β = −2.0`, `−0.0201` at `β = −1.0`) while `T₂ = T† T` stays strictly PSD.
2. **Paired Two-Slice Transfer Operator `T₂ = T† T ≥ 0` Unconditionally Resolves `H_even^(1) ≥ 0`:**
   - Because `⟨ψ, T† T ψ⟩ = ‖T ψ‖² ≥ 0` unconditionally for every real `β`, every momentum `k`, every parity `P`, every gauge group `G`, and every spatial volume `L_s`, the even-lag correlator `G(2m) = ⟨Ω | O T₂^m O | Ω⟩` satisfies **both** `3 × 3 H_even^(0)(g₀, g₂, g₄, g₆, g₈) ≥ 0` **and** shifted `2 × 2 H_even^(1)(g₂, g₄, g₆) ≥ 0` unconditionally, with monotone two-step effective mass `m_eff^(2)(2) ≤ m_eff^(2)(0)`.
   - Exact arbitrary-precision `BigInt` rational `LDL^T` dual certificates (verified bit-identically in both pure-stdlib Rust and independent TypeScript `BigInt`) certify `g₂ ≤ r₂ g₀` (`r₂ < 1`, `m_eff^(2) = −(1/2) ln r₂ > 0`) with BOTH `3 × 3 H_even^(0)` and `2 × 2 H_even^(1)` active across `β ∈ {0.5, 1.0, 2.0}` for `SU(2)` and `SU(3)` on `[8, 4, 4, 4]` `D₄` (`N_sp = 256`), with all live MC channels contained inside certified brackets and satisfying periodic `H_even^(0)` and `H_even^(1)` PSD within `3 SE`.

---

## 2. Parameter & Reproducibility Disclosure

| Property | Value |
| --- | --- |
| Fitted continuous parameters `k_continuous` | `0` |
| Fitted discrete parameters `k_discrete` | `0` |
| Ambient / unseeded randomness | `0` (`SplitMix64` fixed seeds only) |
| External Rust crate dependencies | `0` (pure stdlib Rust, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`) |
| Silent clamp sentinels | `0` |
| `Z₂` `K₄` slab dimensions | `64` full link states, `8` physical gauge orbits, `12` up + `12` down + `4 + 4` spatial triangles |
| `Z₂` embedded pyramid dimensions | `16` physical gauge orbits, `8` spatial edges, `13` temporal edges, `12` up + `12` down triangles |
| `SU(2)` quadrature / Peter-Weyl | `32`-node Gauss-Legendre on `[0, π]` vs `j ∈ {0, 1/2, ..., 4}` Peter-Weyl (`max top-3 diff = 1.29e-11`) |
| Live MC lattice | Strictly-simple `[8, 4, 4, 4]` `D₄` (`256` sites, `8,192` triangles, `256` spatial triangles/slice, `0` self-loops, `0` 2-cycles) |
| MC statistics (`smoke` / `full`) | `SU(2)`: `25/100` (`smoke`), `50/300` (`full`); `SU(3)`: `15/50` (`smoke`), `35/140` (`full`) per hot/cold branch |
| Lean toolchain | `leanprover/lean4:v4.35.0` (`0` sorry, `0` custom axioms, `0` hygiene portability findings) |

---

## 3. Part 1 Exact Single-Step vs Paired Two-Slice Spectral Summary

### 3.1 `K₄` `L_s = 2` `D₄` `Z₂` Periodic Slab (`64` full states, `8` physical states)

| `β` | `λ_min(T_shift)` | Neg count | `λ_min(k = 0)` | `λ_min(T₂)` | `T₂` PSD | `64 vs 8` max diff |
| ---: | ---: | ---: | ---: | ---: | :---: | ---: |
| `-2.00` | `-2.945368e-13` | `0` (`1` in `K_shift`) | `+1.202929e-21` | `+3.339406e-33` | `true` | `1.92e-14` |
| `-1.00` | `-4.455047e-8` | `1` | `+7.590070e-12` | `+3.556411e-18` | `true` | `4.42e-16` |
| `-0.50` | `-1.043177e-5` | `1` | `+3.574477e-7` | `+1.277689e-13` | `true` | `2.92e-16` |
| `0.00` | `-1.776357e-15` | `0` | `-3.552714e-15` | `-1.136868e-13` | `true` | `3.47e-17` |
| `+0.25` | `-4.643032e-5` | `1` | `+5.639942e-6` | `+3.180894e-11` | `true` | `1.88e-16` |
| `+0.50` | `-1.043177e-5` | `1` | `+3.574477e-7` | `+1.277689e-13` | `true` | `1.46e-16` |
| `+1.00` | `-4.455047e-8` | `1` | `+7.590070e-12` | `+5.761006e-23` | `true` | `5.33e-17` |
| `+2.00` | `-2.945368e-13` | `0` (`1` in `K_shift`) | `+1.202929e-21` | `+3.339406e-33` | `true` | `2.29e-14` |
| `+4.00` | `+1.785140e-42` | `0` | `+1.785140e-42` | `+2.789290e-46` | `true` | `2.78e-17` |

Exact `t = tanh(β) = +1/2` (`β = atanh(1/2) ≈ 0.549306 > 0`) integer kernel entries (all `64/64` entries bit-identical between Rust, TS `BigInt`, and Lean `k4SingleStepKernelHalf`):
- Diagonal `K(3, 3) = K(4, 4) = 19,700,577` vs off-diagonal `K(3, 4) = K(4, 3) = 21,774,177`
- Antisymmetric `k₁ = π` witness `v = e₃ − e₄`: `vᵀ K v = 2(19,700,577 − 21,774,177) = −4,147,200 < 0`
- Zero-momentum `k = 0` partner `u = e₃ + e₄`: `uᵀ K u = 2(19,700,577 + 21,774,177) = +82,949,508 > 0`

### 3.2 Embedded Strictly-Simple 5-Site Pyramid `D₄` `Z₂` Slab (`16` physical states)

| `β` | `λ_min(T_inv)` | Neg count | `λ_min(P = +1)` | `λ_min(T₂)` | `T₂` PSD |
| ---: | ---: | ---: | ---: | ---: | :---: |
| `-2.00` | `-4.556873e-10` | `2` | `-1.508844e-23` | `+2.826572e-28` | `true` |
| `-1.00` | `-1.652752e-6` | `2` | `-1.975717e-18` | `+1.696355e-18` | `true` |
| `-0.50` | `-9.906434e-5` | `2` | `-2.665142e-17` | `-5.550297e-21` | `true` |
| `+0.25` | `-3.103938e-4` | `2` | `-1.041345e-16` | `-6.076954e-18` | `true` |
| `+0.50` | `-9.906434e-5` | `2` | `-4.490824e-19` | `-1.342956e-21` | `true` |
| `+1.00` | `-1.652752e-6` | `2` | `+1.126419e-19` | `+4.294178e-19` | `true` |
| `+2.00` | `-4.556873e-10` | `2` | `+2.520496e-18` | `+2.826572e-28` | `true` |

---

## 4. Part 2 Paired Even-Lag Zero-Momentum `0++` SDP Certificates & Live `[8, 4, 4, 4]` MC

Both `3 × 3 H_even^(0)` and `2 × 2 H_even^(1)` are active in every certified SDP problem below, and every dual `LDL^T` certificate is verified bit-identically in both Rust and independent TypeScript `BigInt`.

| `β` | Group | Certified `r₂` upper bound | Certified `m_eff^(2)` lower bound | Live `[8,4,4,4]` MC `r₂` (`raw`) | Live MC `H_even^(1)` `λ_min` (`smear`) | Containment & PSD |
| ---: | :---: | ---: | ---: | ---: | ---: | :---: |
| `0.5` | `SU(2)` | `9,999,025 / 10,000,000` | `4.875238e-5` | `-0.0115 ± 0.0151` | `-1.0869e-3` (within `3 SE`) | `PASS` |
| `1.0` | `SU(2)` | `9,999,859 / 10,000,000` | `7.050050e-6` | `-0.0151 ± 0.0151` | `+2.2679e-3` | `PASS` |
| `2.0` | `SU(2)` | `9,999,956 / 10,000,000` | `2.200005e-6` | `-0.0070 ± 0.0147` | `-6.2458e-6` (within `3 SE`) | `PASS` |
| `0.5` | `SU(3)` | `999,999,999,834 / 10¹²` | `8.300000e-11` | `-0.0025 ± 0.0116` | `+7.5264e-4` | `PASS` |
| `1.0` | `SU(3)` | `999,999,999,892 / 10¹²` | `5.400003e-11` | `+0.0038 ± 0.0282` | `-1.4890e-3` (within `3 SE`) | `PASS` |
| `2.0` | `SU(3)` | `999,999,999,941 / 10¹²` | `2.950001e-11` | `+0.0092 ± 0.0151` | `-9.9960e-4` (within `3 SE`) | `PASS` |

---

## 5. Candid Refuto Audit Across Tier-A Flagships, Recent `0056` Modules, and New Module

`task/check-lean-refuto.ts` now exposes `--flagships` (`7` core Tier-A flagship modules) and `--recent` (`4` `0056` modules) while leaving `DEFAULT_AUDIT_MODULES` unchanged (`4` modules). Zero checks were weakened; every live probe and static finding is reported candidly below.

### 5.1 Live Kernel Definition-Perturbation Summary

| Preset / Target | Modules | Headlines | Live Probes | Killed | Survived | Malformed | Static Errors | Static Advisories | Verdict |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `--flagships` (7 Tier-A flagships) | `7` | `59` | `21` | `21` | `0` | `0` | `7` | `13` | `FAIL` (static only; `21/21` live killed) |
| `--recent` (4 `0056` modules) | `4` | `12` | `11` | `11` | `0` | `0` | `0` | `0` | `PASS` |
| `TwoSliceD4TransferPositivityAndRefutoFlagships` | `1` | `3` | `10` | `10` | `0` | `0` | `0` | `0` | `PASS` |

### 5.2 Per-Module Candid Flagship Breakdown (`--flagships`)

| Module | Headlines | Live Killed | Survived | Malformed | Static Errors | Advisories | Candid Static Notes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `Uniqueness4D` | `16` | `3/3` | `0` | `0` | `2` | `11` | Legacy module predates `Scope:` / `Does not prove:` headers; 11 abstract-only classification theorems |
| `Geometry` | `6` | `3/3` | `0` | `0` | `2` | `0` | Legacy module predates `Scope:` / `Does not prove:` headers |
| `CuspGrowth` | `17` | `3/3` | `0` | `0` | `2` | `1` | Legacy module predates `Scope:` / `Does not prove:` headers; 1 abstract-only theorem (`thm_orthogonal_reflections_commute`) |
| `D4HypercubePurityAndQutritGapBootstrap` | `5` | `3/3` | `0` | `0` | `0` | `1` | 1 unused named hypothesis binder advisory (`hWindow` @ L1042) |
| `D4ChiralSU5PfaffianAndGrassmannBlocking` | `5` | `3/3` | `0` | `0` | `0` | `0` | Clean PASS (`0` errors, `0` advisories) |
| `D4HurwitzInclinedO4AndCurvedWaveStability` | `5` | `3/3` | `0` | `0` | `0` | `0` | Clean PASS (`0` errors, `0` advisories) |
| `D4HawkingPagePLRigidityAndModularScaling` | `5` | `3/3` | `0` | `0` | `1` | `0` | Flags `weylConformallyFlat4D := fun _ => 0` (L565) as `trivial-constant-def` (intentional conformally flat `C = 0` reference control, candidly reported without muting the scanner) |

---

## 6. Lean `4.35.0` Formalization (`Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships`)

1. `thm_tdtp_even_lag_transfer_positivity_and_monotone_two_step_mass`: Unconditional `3 × 3 H_even^(0) ≥ 0` and shifted `2 × 2 H_even^(1) ≥ 0` from `T₂ = T† T ≥ 0` for arbitrary real spectra (including `λ_k < 0`), explicit `λ < 0` counterexample breaking 1-step `H^(1)` while preserving `H_even^(1)`, monotone two-step effective mass, and non-vacuous Lean-kernel rational `LDL^T` dual certificates at `β ∈ {1/2, 1, 2}`.
2. `thm_tdtp_d4_k4_slab_single_step_indefiniteness_witness`: Exact `8 × 8` `K₄` `D₄` `Z₂` transfer kernel symmetry at `t = +1/2`, constructive negative `k₁ = π` witness `vᵀ K v = −4,147,200 < 0`, positive `k = 0` partner `uᵀ K u = +82,949,508 > 0`, and unconditional `Kᵀ K ≥ 0` PSD.
3. `thm_tdtp_finite_slice_and_continuum_scope_boundary`: Reflection-positive power-law countermodel `C_pl_even(m) = (1 + 2m)⁻⁴` (`m_eff^(2)(0) = 2 ln 3 > 0`, `inf_m m_eff^(2)(m) = 0`), thermodynamic `N_sp → ∞` vanishing of the finite-slice Cauchy-Schwarz margin, and universal `Aᵀ A ≥ 0` two-slice Gram positivity.

---

## 7. Scope Boundary

- Does **not** prove the Clay Millennium 4D continuum infinite-volume Yang-Mills mass gap (`lim_{τ → ∞, V → ∞, a → 0+} m_eff(τ)/a > 0`).
- Does **not** prove arbitrary-volume `L_s` single-step positivity of `T_shift|_{k=0}` for non-Abelian `SU(2)` or `SU(3)` on `D₄`; instead, it eliminates any dependence on single-step `T ≥ 0` by using the unconditionally proved paired two-slice operator `T₂ = T† T ≥ 0`.
- Does **not** hide or weaken static Refuto findings on legacy flagship modules.

---

## 8. Verbatim Verification Stdout

### 8.1 Rust Full Run (`--mode full`)

```text
========================================================================
TWO-SLICE D4 TRANSFER POSITIVITY & EVEN-LAG 0++ SDP (full)
========================================================================
[PART 1A: K4 L_s=2 Z2] pos_beta_neg_T_shift=true | neg_beta_neg_T_shift=true | all_k0_PSD=true | all_T2_PSD=true
  beta=-2.00 | T_shift min=-2.945368e-13 (neg=0) | k=0 min=+1.202929e-21 (PSD=true) | T2 min=+3.339406e-33 (PSD=true) | 64vs8=1.92e-14
  beta=-1.00 | T_shift min=-4.455047e-8 (neg=1) | k=0 min=+7.590070e-12 (PSD=true) | T2 min=+3.556411e-18 (PSD=true) | 64vs8=4.42e-16
  beta=-0.50 | T_shift min=-1.043177e-5 (neg=1) | k=0 min=+3.574477e-7 (PSD=true) | T2 min=+1.277689e-13 (PSD=true) | 64vs8=2.92e-16
  beta=+0.00 | T_shift min=-1.776357e-15 (neg=0) | k=0 min=-3.552714e-15 (PSD=true) | T2 min=-1.136868e-13 (PSD=true) | 64vs8=3.47e-17
  beta=+0.25 | T_shift min=-4.643032e-5 (neg=1) | k=0 min=+5.639942e-6 (PSD=true) | T2 min=+3.180894e-11 (PSD=true) | 64vs8=1.88e-16
  beta=+0.50 | T_shift min=-1.043177e-5 (neg=1) | k=0 min=+3.574477e-7 (PSD=true) | T2 min=+1.277689e-13 (PSD=true) | 64vs8=1.46e-16
  beta=+1.00 | T_shift min=-4.455047e-8 (neg=1) | k=0 min=+7.590070e-12 (PSD=true) | T2 min=+5.761006e-23 (PSD=true) | 64vs8=5.33e-17
  beta=+2.00 | T_shift min=-2.945368e-13 (neg=0) | k=0 min=+1.202929e-21 (PSD=true) | T2 min=+3.339406e-33 (PSD=true) | 64vs8=2.29e-14
  beta=+4.00 | T_shift min=+1.785140e-42 (neg=0) | k=0 min=+1.785140e-42 (PSD=true) | T2 min=+2.789290e-46 (PSD=true) | 64vs8=2.78e-17
  Exact K4 integer witness t=+1/2: v=(0,0,0,-4,4,0,0,0) rayleigh=-66355200/32 (neg=true)
  Exact K4 integer witness t=-1/2: v=(0,0,0,-4,4,0,0,0) rayleigh=-66355200/32 (neg=true)
[PART 1B: Embedded 5-Site Pyramid Z2] pos_beta_neg_T_inv=true | neg_beta_neg_T_inv=true | all_P_even_PSD=true | all_T2_PSD=true
  beta=-2.00 | T_inv min=-4.556873e-10 (neg=2) | P=+1 min=-1.508844e-23 (PSD=true) | T2 min=+2.826572e-28 (PSD=true)
  beta=-1.00 | T_inv min=-1.652752e-6 (neg=2) | P=+1 min=-1.975717e-18 (PSD=true) | T2 min=+1.696355e-18 (PSD=true)
  beta=-0.50 | T_inv min=-9.906434e-5 (neg=2) | P=+1 min=-2.665142e-17 (PSD=true) | T2 min=-5.550297e-21 (PSD=true)
  beta=+0.00 | T_inv min=-3.552714e-15 (neg=0) | P=+1 min=-7.105427e-15 (PSD=true) | T2 min=-9.094947e-13 (PSD=true)
  beta=+0.25 | T_inv min=-3.103938e-4 (neg=2) | P=+1 min=-1.041345e-16 (PSD=true) | T2 min=-6.076954e-18 (PSD=true)
  beta=+0.50 | T_inv min=-9.906434e-5 (neg=2) | P=+1 min=-4.490824e-19 (PSD=true) | T2 min=-1.342956e-21 (PSD=true)
  beta=+1.00 | T_inv min=-1.652752e-6 (neg=2) | P=+1 min=+1.126419e-19 (PSD=true) | T2 min=+4.294178e-19 (PSD=true)
  beta=+2.00 | T_inv min=-4.556873e-10 (neg=2) | P=+1 min=+2.520496e-18 (PSD=true) | T2 min=+2.826572e-28 (PSD=true)
  beta=+4.00 | T_inv min=+1.029802e-32 (neg=0) | P=+1 min=+1.252979e-30 (PSD=true) | T2 min=-5.916457e-31 (PSD=true)
[PART 1C: SU(2) Triangular Slabs] ring_all_T2_PSD=true | odd_neg_beta_indef=true | odd_all_T2_PSD=true
  beta=-2.00 | ring PW(j<=1) min=+7.324548e-5 | quad32 min=-6.480624e-16 | top3_diff=1.23e-15 | odd3 min=-3.453552e-1 | odd3 T2 min=+6.097772e-5
  beta=-1.00 | ring PW(j<=1) min=+7.142745e-9 | quad32 min=-3.092661e-17 | top3_diff=2.53e-17 | odd3 min=-2.008498e-2 | odd3 T2 min=+6.730665e-9
  beta=-0.50 | ring PW(j<=1) min=+1.381227e-12 | quad32 min=-4.473775e-17 | top3_diff=1.07e-15 | odd3 min=-2.079130e-3 | odd3 T2 min=+1.359992e-12
  beta=+0.00 | ring PW(j<=1) min=+1.658071e-33 | quad32 min=-2.775558e-17 | top3_diff=2.78e-17 | odd3 min=+1.658071e-33 | odd3 T2 min=+1.658071e-33
  beta=+0.25 | ring PW(j<=1) min=+3.180480e-16 | quad32 min=-9.069842e-18 | top3_diff=2.53e-16 | odd3 min=+1.779912e-8 | odd3 T2 min=+3.168103e-16
  beta=+0.50 | ring PW(j<=1) min=+1.381227e-12 | quad32 min=-5.708168e-17 | top3_diff=1.96e-15 | odd3 min=+1.166104e-6 | odd3 T2 min=+1.359799e-12
  beta=+1.00 | ring PW(j<=1) min=+7.142745e-9 | quad32 min=-3.163965e-17 | top3_diff=1.88e-16 | odd3 min=+8.186765e-5 | odd3 T2 min=+6.702312e-9
  beta=+2.00 | ring PW(j<=1) min=+7.324548e-5 | quad32 min=-7.728759e-16 | top3_diff=1.37e-16 | odd3 min=+7.412437e-3 | odd3 T2 min=+5.494422e-5
  beta=+4.00 | ring PW(j<=1) min=+9.353740e0 | quad32 min=-8.958021e-13 | top3_diff=1.29e-11 | odd3 min=+1.478713e0 | odd3 T2 min=+2.186592e0
[PART 2: Paired Even-Lag SDP & [8,4,4,4] MC] all_mc_in=true | H_even0_PSD=true | H_even1_PSD=true | broken_shift=true | stag_1step_fail_even_ok=true | sdp_neg_ctrl=(true,true)
  beta=0.5 | SU2 r2<=9999025/10000000 (m2>=4.875238e-5, MC r2=-0.0115+-0.0151, H_e1_min=-1.0869e-3) | SU3 r2<=999999999834/1000000000000 (m2>=8.300000e-11, MC r2=-0.0025+-0.0116, H_e1_min=+7.5264e-4)
  beta=1.0 | SU2 r2<=9999859/10000000 (m2>=7.050050e-6, MC r2=-0.0151+-0.0151, H_e1_min=+2.2679e-3) | SU3 r2<=999999999892/1000000000000 (m2>=5.400003e-11, MC r2=0.0038+-0.0282, H_e1_min=-1.4890e-3)
  beta=2.0 | SU2 r2<=9999956/10000000 (m2>=2.200005e-6, MC r2=-0.0070+-0.0147, H_e1_min=-6.2458e-6) | SU3 r2<=999999999941/1000000000000 (m2>=2.950001e-11, MC r2=0.0092+-0.0151, H_e1_min=-9.9960e-4)
```

### 8.2 TypeScript Verification Lab (`test/verify/twoslice-d4-transfer-positivity-lab.ts`)

```text
========================================================================
TWO-SLICE D4 TRANSFER POSITIVITY & EVEN-LAG 0++ SDP LAB: PASS
========================================================================
k4_exact_bigint_kernel_ts_vs_rust: 64/64 entries bit-identical (e_3-e_4 = -4147200 < 0, e_3+e_4 = +82949508 > 0)
part_1_spectral_audit: K4 & 5-site pyramid single-step T_shift/T_inv indefinite at beta > 0; T_2 = T^dag T PSD across all 9 betas
part_2_even_lag_sdp_certs: 6/6 BigInt LDL^T dual certs (SU(2) + SU(3), beta in {0.5, 1.0, 2.0}) verified bit-identically with active 3x3 H_even^(0) & 2x2 H_even^(1)
refuto_presets_verified: default=4, flagships=7, recent=4, new_lean_static_errors=0
mutants_killed: 14/14
assertions_passed: 2226
```

### 8.3 Refuto New Module & Recent Preset Audits

```text
[PASS] TwoSliceD4TransferPositivityAndRefutoFlagships | headlines=3 | defs=8 | killed=10/10 | survived=0 | malformed=0 | staticErr=0 | advisories=0
SUMMARY: modules=1, probes=10, killed=10, survived=0, malformed=0, staticErrors=0, advisories=0, verdict=PASS

[PASS] ZeroMomentumGlueballSDPAndLargeVolumeOverlap | headlines=3 | defs=1 | killed=2/2 | survived=0 | malformed=0 | staticErr=0 | advisories=0
[PASS] HyperboloidalExcisionRingdownAndCasimirDeSitterUplift | headlines=3 | defs=23 | killed=3/3 | survived=0 | malformed=0 | staticErr=0 | advisories=0
[PASS] Renormalized4DCausalScatteringAndUnitary2TLinks | headlines=3 | defs=43 | killed=3/3 | survived=0 | malformed=0 | staticErr=0 | advisories=0
[PASS] DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology | headlines=3 | defs=19 | killed=3/3 | survived=0 | malformed=0 | staticErr=0 | advisories=0
SUMMARY: modules=4, probes=11, killed=11, survived=0, malformed=0, staticErrors=0, advisories=0, verdict=PASS
```

### 8.4 Lean Hygiene (`--strict-portability`)

```text
check:hygiene  scanned=1 files, findings=0 (name-dependent-simp-ac=0, large-concrete-fintype-sum=0, mutual-reflexive-inductive=0)
check:hygiene  CLEAN PASS (0 external-kernel portability traps)
```
