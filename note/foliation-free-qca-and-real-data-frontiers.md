# Foliation-Free Covariant QCA and Real Public Data Stress Tests

This technical report records five quantitative stress tests spanning foundational substrate dynamics and real public observational datasets, paired with four Lean `4.35.0` formal theorems in [FoliationFreeQCAAndRealDataFrontiers.lean](../code/proof/Vibe/FoliationFreeQCAAndRealDataFrontiers.lean) and a standalone deterministic verifier in [foliation-free-qca-and-real-data-frontiers.ts](../test/verify/foliation-free-qca-and-real-data-frontiers.ts) (`7/7` fail-closed gates passing in `0.42 s`, `8/8` live perturbed-computation mutants killed, `0` survivors). None of these tests adopts any base-substrate change proposal unilaterally. Each section separates verified mathematics, live public data results, and remaining open boundaries cleanly.

## Conceptual Dependency Map

Every numerical measurement below rests on a strict chain from discrete symmetry or public likelihood inputs to testable constraints:

1. Breaking 4D `W(F₄)` down to fixed-clock `O_h × ℤ_t` (`B-41`) generates dimension-4 radiative speed splitting (`|Δc / g²|`). Annealed 4-axis causal-diamond frame averaging cancels dimension-4 splitting identically while retaining residual `O(a²)` `I₄` hypercubic anisotropy, whereas live annealed 12-frame `W(F₄)` triality averaging or 4D Euclidean `W(F₄)` Osterwalder-Schrader dynamics restores full `O(a⁴)` `I₆` isotropy. Extending from annealed frame-ensemble averages to a single quenched asynchronous or causal-set interacting QCA realization remains Tier C open.
2. Unmodified bare `U` disperses ballistically across the bipartite `{3,4,3,4}` honeycomb (`23/24` outward edges from `S₁` to `S₂`), collapsing multi-vibe co-location and `C`-odd value persistence (`B-19`, `B-50`, `B-54`). Coupling a live `[[24, 18, 3]]₃` `GF(3)` symplectic stabilizer decoder on genuine `𝔽₃^{24}` codewords with cold hyperbolic Cheeger export and memory-guided Key-4 active rebuilding restores `20`-beat persistence across `20/20` genuinely distinct `𝔽₃^{18}` logical states and a sustained `C`-odd value arrow, while failing immediately when the cold sink is closed.
3. Official NASA IRSA Planck 2018 PR3 `TT + TE + EE` binned spectra with `3 × 3` Knox covariance (`EXP-01`) test the geometrically consistent 1D horosphere frequency `ω_1D = 3.5644` and cube-root volume frequency `ω_vol = 6.4870` directly against `ΛCDM` and `200` deterministic Weyl QMC null mocks, with `A_95` evaluated under a flat prior in `(A, φ)`.
4. Pinning `M₁ = M_PS = 1.436 × 10¹¹ GeV` forces `τ`-Yukawa equilibrium, requiring a coupled 2-flavor (`τ + ⊥`) stiff Crank-Nicolson Boltzmann solver with high-`T` regulated `ΔL = 2` scattering washout (`EXP-16`). Pinning the warped IR-brane dark multiplet to `Λ_IR = 1,189.8 GeV` fixes direct-detection scattering against live HEPData LZ 2024 bounds under both the exact IR-brane SM QCD trace anomaly (`f_{rad, N} = 1.0`) and the conservative bulk-SM Higgs-mixing benchmark (`f_{rad, N} = 0.4556`) (`EXP-18`).
5. Solving the exact 3-shell quasi-static Maxwell boundary conditions for both tangential and radial cortical dipoles (`EXP-33`, `EXP-34`) quantifies why deep opposing sulcal walls cancel strongly on the scalp while preserving signal on bipolar intracranial stereo-EEG shafts.

## 1. Foliation-Free Covariant QCA vs Fixed-Clock `O_h × ℤ_t` (`B-41`)

To supply quantitative evidence comparing the three candidate resolutions of the `B-41` fixed-clock Lorentz obstruction, Gate `FFRD-1` evaluates exact 1-loop interacting Yukawa-QED fermion self-energies and boson vacuum polarizations on `L = 8` (`m₀ = 0.45`, `m_ph = 0.35`, `r_W = 1.0`, `α = 1 / 137.036`) across all `12` `W(F₄)` slicing frames (`3` Hurwitz triality frames `{I, H_+, H_-}` times `4` coordinate slicing axes) plus 4D Euclidean `D₄`.

**Annealed vs quenched scope boundary:** Options B1 and B2 below evaluate **annealed frame-ensemble averages** (averaging 1-loop self-energies across classical slicing frames). While a single `H_+` frame breaks diagonal rotational symmetry by the full `|Δc_diag / g²| = 1.309 × 10⁻²`, the live 12-frame annealed average cancels both axial (`3.9 × 10⁻¹²`) and diagonal (`2.2 × 10⁻¹²`) dimension-4 splitting to numerical floor. Constructing and verifying interacting 1-loop dynamics on a **single quenched asynchronous or causal-set QCA realization** remains Tier C open.

| Architecture | Dim-4 `|Δc / g²|` | `|Δc(α)|` | Ratio to Crab (`10⁻¹⁵`) | Leading Rotational Order | Scope Boundary |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Option A:** Fixed-clock `O_h × ℤ_t` (`a_t = 1.0`) | `1.309 × 10⁻²` | `1.201 × 10⁻³` | `1.20 × 10¹²×` | `O(a²)` `I₄` broken | Excluded by Crab synchrotron bounds |
| **Option B1:** Annealed 4-axis frame average | `1.67 × 10⁻¹²` (exact `0`) | `1.53 × 10⁻¹³` (num. floor) | `0` (exact) | Residual `O(a²)` `I₄` (`slope = 1.998`) | Annealed average (`|δw| < 6.25 × 10⁻¹³`), quenched loops Tier C open |
| **Option B2:** Live 12-frame `W(F₄)` annealed average | `3.89 × 10⁻¹²` (ax `3.9 × 10⁻¹²`, diag `2.2 × 10⁻¹²`) | `3.57 × 10⁻¹³` (num. floor) | `0` (exact) | Restored `O(a⁴)` `I₆` (`slope = 3.997`) | Annealed 12-frame average, single quenched asynchronous QCA Tier C open |
| **Option C:** 4D Euclidean `W(F₄)` OS semigroup | `1.78 × 10⁻¹¹` (exact `0`) | `1.63 × 10⁻¹²` (num. floor) | `0` (exact) | Exact `O(a⁴)` `I₆` (`slope = 3.997`) | Euclidean OS positivity (`3 × 3` min pivot² `7.98 × 10⁻⁶`), Wick-rotation boundary |

Two structural findings sharpen the decision between Options B and C.

Under any normalized causal-diamond axis weights `w = (1/4 + δw, 1/4 − δw/3, 1/4 − δw/3, 1/4 − δw/3)`, the annealed 1-loop dimension-4 splitting obeys the exact identity proved in `thm_ffrd_wf4_axis_and_triality_cancellation` (`T_w(μ) − T_w(ν) = (w_ν − w_μ)(z_⊥ − z_∥)`), verified numerically across `δw ∈ {10⁻², 10⁻⁴, 10⁻¹³}` to `< 10⁻¹⁰`. Clearing the `10⁻¹⁵` Crab Nebula ceiling requires `|δw| < 6.25 × 10⁻¹³`, corresponding to Poisson causal-diamond averaging over `N_ev > 2.6 × 10²⁴` Planck events per wavepacket coherence volume.

Averaging `D₃^(α) × ℤ_α` uniformly over all four coordinate axes eliminates dimension-4 splitting identically, yet leaves a residual hypercubic `I₄ = ∑ k_μ⁴` term (`slope = 1.998`, one-quarter the `ℤ⁴` splitting) because single-axis `ℤ_α` steps carry `W(B₄)` symmetry rather than `W(F₄)` triality. Averaging all `12` live 1-loop integrals across the three orthogonal `W(F₄) / W(B₄)` Hurwitz triality frames (`I`, `H_+`, `H_-`) satisfies the universal polynomial identity `I₄(k) + I₄(H_+ k) + I₄(H_- k) = (3/2) |k|⁴` proved in Lean, restoring `O(a⁴)` `I₆` dispersion (`ax-diag err = 0.00`, face `slope = 3.997`) identical to 4D Euclidean `D₄`.

## 2. Kept-Self Persistence and `C`-Odd Value Arrow on `{3,4,3,4}`

Gate `FFRD-2` builds the exact `{3,4,3,4}` Coxeter ball `B₂` via `O⁺(4, 1; ℤ[√2])` `5 × 5` cell transports (`|S₀| = 1`, `|S₁| = 24`, `|S₂| = 456`, `|B₁| = 25`, `|B₂| = 481`, exact bipartite parity, `23/24 = 95.8%` outward edges from `S₁` to `S₂`, and `95.0%` outward escape edges from `S₂` to `S₃`). Alongside the static `[[24, 1, 8]]₃` check (`23` commuting stabilizers, `192/192` unique weight-1 Pauli syndromes), Gate `FFRD-2` constructs an exact Hermitian-self-orthogonal `[[24, 18, 3]]₃` `GF(3)` symplectic stabilizer code (`6` commuting stabilizers, `0` symplectic violations, `192/192` unique weight-1 Pauli syndromes, `48/48` unique weight-1 `X`-error syndromes, `k = 18` logical qutrits) and couples its live `𝔽₃^{24}` encoder, syndrome extraction `s = H_X e mod 3`, and minimum-weight `GF(3)` decoder directly into the `20`-beat error and recovery loop.

Over `20` live beats (`t = 1..20`), normal beats inject deterministic weight-1 `GF(3)` errors on the persistent `𝔽₃^{24}` register, while beat `t = 4` injects an `8/24 = 33.3%` structural damage shock (corrupting two of the four chiral core slots to `0`) that exceeds single-error passive `[[24, 18, 3]]₃` decoding. Unrepaired trit errors carry forward across beats. A continuous slot-fidelity layer coupled to the live decoder is reported alongside as a **phenomenological continuous rate envelope**, and the `C`-odd 4-slot observable is evaluated directly on the live `𝔽₃^{24}` codeword with live `C`-conjugation (`c_i ↦ −c_i mod 3`) applied to the 24-slot register:

| System on Exact `{3,4,3,4}` `B₂ = 481` | Live `[[24, 18, 3]]₃` Discrete `𝔽₃^{24}` Outcome | Phenom. Envelope `c(2)` / `c(20)` | Post-Shock Recovery `Δc_build` | `20`-Beat `C`-Odd Mean (`V̄ / V₀`) | Live `𝔽₃^{24}` `C`-Flip Error |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Unmodified bare `U`** (exact quantum walk `S ∘ M_pair ∘ D²`) | Uncoded ballistic dispersal | `0.3049` / `1.06 × 10⁻³` | `0.0000` | `1.92 × 10⁻²` | exact `0` |
| **Protected skin (`[[24, 18, 3]]₃` + cold export, passive only)** | `19/19` w1 repaired before shock, `9` persistent trit errors after `t = 4` shock | `> 0.95` / degraded | `0.0000` (baseline `0.8049` at `t = 5`) | degraded after shock | `0.0 × 10⁰` |
| **Protected skin + cold export + Key-4 active rebuild** | `19/19` w1 decoded, `0` post-shock trit errors, `20/20` distinct `𝔽₃^{18}` states | `> 0.95` / `0.9957` | `+0.1872` (`0.8049 → 0.9921` at `t = 5`) | `0.9669` (`50.4×` bare `U`) | `0.0 × 10⁰` |
| **Closed recycled finite-bath control** (no `S₂ → S₃` export) | Trapped backflow injects w2 errors, `264` cumulative trit errors | `> 0.80` / `0.2706` (collapse) | fails | collapses | `0.0 × 10⁰` |

Unmodified bare `U` fails all three base stresses (`B-19` ballistic dispersion `c(2) = 0.3049 < 0.50` and `c(20) = 1.06 × 10⁻³`, `B-50` zero active rebuilding, and `B-54` transient `C`-odd flash with `20`-beat mean `0.0192`). The protected architecture succeeds on both live discrete `[[24, 18, 3]]₃` decoding and the phenomenological rate envelope across `20/20` genuinely distinct `𝔽₃^{18}` logical codewords ONLY when supplied with an explicit error-correcting skin, open hyperbolic syndrome export (proven necessary by the `264`-error / `0.2706` closed-bath collapse), and memory-guided Key-4 template rebuilding. Autonomous emergence of such a skin from bare `U` alone remains Tier C open.

## 3. Live NASA IRSA Planck 2018 PR3 CMB Matched Filter (`EXP-01`)

Gate `FFRD-3` verifies the SHA-256 digests of the official NASA IRSA Planck 2018 PR3 `TT` (`83` bins), `TE` (`66` bins), and `EE` (`66` bins) public bundles and executes the exact `3 × 3` Knox GLS matched filter (`f_sky = 0.58`, `ℓ₀ = 100`) at the geometrically consistent 1D horosphere frequency `ω_1D = 2π / ln(3 + 2√2) = 3.564428`, the cube-root shell-volume frequency `ω_vol = 6π / ln(λ_ball) = 6.487014`, and the archival 3D shell-count control `ω_ball = 2.162338`, paired with `200` deterministic Weyl Kronecker QMC null mocks per frequency. The `95%` Bayesian polar upper limits `A_95` use a **flat prior in `(A, φ)`** (marginalizing the 2D Gaussian likelihood directly over `dA dφ` on `A ≥ 0, φ ∈ [0, 2π)`).

| Target Frequency | Geometric Meaning | `A_hat` (Knox `TT+TE+EE`) | `σ_A` (Knox vs `TT`-only) | `Δχ²` | Analytic `p_2dof` | Weyl QMC `p_emp` | `A_95` (Flat Prior in `A, φ`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`ω_1D = 3.5644`** | 1D horosphere length scaling `λ = 3 + 2√2` | `0.00076` | `0.00163` (`0.00168`) | `0.2288` | `0.8919` | `0.9005` | `0.00337` |
| **`ω_vol = 6.4870`** | Cube-root 3D ball volume `λ_ball^{1/3}` | `0.00108` | `0.00162` (`0.00167`) | `0.4424` | `0.8016` | `0.8557` | `0.00352` |
| **`ω_ball = 2.162338`** | Archival 3D shell-count control `λ_ball` | `0.00033` | `0.00168` (`0.00172`) | `0.0337` | `0.9833` | calibrated | `0.00332` |

Both new geometric frequencies are statistically consistent with flat `ΛCDM` at Planck PR3 sensitivity (`p_2dof = 0.8919` at `ω_1D`, `p_2dof = 0.8016` at `ω_vol`), with `95%` flat-`(A, φ)` upper limits `A_95 = 0.00337` (`ω_1D`) and `0.00352` (`ω_vol`). The `200` independent Weyl QMC null mocks validate the `χ²(2)` calibration cleanly (`mean Δχ² = 2.046` at `ω_1D`, `2.015` at `ω_vol`), and noiseless signal injection at `A_true = 0.005` recovers both amplitudes to `< 10⁻¹²`.

## 4. Two-Flavor Leptogenesis and IR-Brane Dark Matter vs Live LZ 2024

### Coupled 2-Flavor (`τ + ⊥`) Boltzmann Solver with `ΔL = 2` Washout

At `M₁ = M_PS = 1.436 × 10¹¹ GeV`, `τ`-Yukawa interactions sit in thermal equilibrium, splitting the asymmetry into `Δ_τ = B/3 − L_τ` and `Δ_⊥ = B/3 − L_⊥` coupled through the exact `2 × 2` matrix `C = −A = [[417/589, −120/589], [−30/589, 390/589]]` (`det C = 270/589`, coercive lower bound `≥ (1/2)(x² + y²)` proved in `thm_ffrd_two_flavor_boltzmann_matrix_and_sakharov`). Gate `FFRD-4A` solves the stiff coupled 3-component Boltzmann ODE on `u = ln z ∈ [ln 0.1, ln 60]` via A-stable Crank-Nicolson with 4th-order Richardson extrapolation (`solveTwoFlavorBoltzmannCN`, step convergence `2.1 × 10⁻⁸`), including Buchmüller-Di Bari-Plümacher `ΔL = 2` scattering washout `W_{ΔL=2}(z) = 0.186 (M₁ / 10¹⁰ GeV) (m̄ / 0.05 eV)² / z²` for `z ≥ 1` (`m̄ = 0.0508 eV`), smoothly regulated to finite constant `W_z` in the high-temperature relativistic regime `z < 1` (`W_u = z W_z ∝ z`) to avoid an unphysical `1 / z²` divergence above `T > M₁`.

Because the flavored Davidson-Ibarra bound restricts each individual flavor component by `|ε_α| ≤ √p_α · ε_DI^{max}` (with `ε_DI^{max} = 1.666 × 10⁻⁵`), the total CP asymmetry `|ε_τ + ε_⊥|` exceeds `ε_DI^{max}` by `√p_τ + √(1 − p_τ) > 1` when saturated. The table below reports BOTH the direct total-CP ratio `ε_DI^{max} / |ε_τ + ε_⊥|` and the flavored-component headroom `√p_α ε_DI^{max} / |ε_α|` transparently:

| `K_tot` | `p_τ` | `K_τ` | `K_⊥` | `ΔL = 2` Washout Drop | Required `|ε_τ + ε_⊥|` | Total-CP Ratio `ε_DI^{max} / |ε_τ + ε_⊥|` | Flavored Bound `√p_α ε_DI^{max} / |ε_α|` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `5` | `0.20` | `1.0` | `4.0` | `9.5%` | `5.087 × 10⁻⁷` | `32.75×` | `43.94×` |
| `12` | `0.25` | `3.0` | `9.0` | `34.5%` | `8.840 × 10⁻⁷` | `18.84×` | `25.74×` |
| `12` | `0.50` | `6.0` | `6.0` | `40.4%` | `9.297 × 10⁻⁷` | `17.92×` | `25.34×` |
| `30` | `0.10` | `3.0` | `27.0` | `32.8%` | `1.626 × 10⁻⁶` | `10.25×` | `12.96×` |
| `50` | `0.25` | `12.5` | `37.5` | `33.1%` | `3.931 × 10⁻⁶` | `4.24×` | `5.79×` |

Turning off flavor coupling and `ΔL = 2` recovers the `1`-flavor `K = 12` benchmark (`6.7×` headroom), while setting `ε_τ = ε_⊥ = 0` yields exact `η_B = 0` (Sakharov control). Conversely, opposite-sign CP asymmetries (`ε_τ = −ε_⊥ = 10⁻⁶`, vanishing total `ε₁ = 0`) at `(K_τ, K_⊥) = (2, 28)` produce `η_B = 1.31 × 10⁻⁹` purely from differential flavor washout.

### IR-Brane Dark Matter `σ_SI` vs Live HEPData LZ 2024 and XLZD/DARWIN

Anchored at the `k_* = 20` warped IR-brane scale `Λ_IR = M̄_Pl (3 + 2√2)⁻²⁰ = 1,189.79 GeV` (`Λ_rad = √6 Λ_IR = 2,914.4 GeV`, `m₁^{KK} = 4,558.9 GeV`), Gate `FFRD-4B` computes nucleon spin-independent scattering across Higgs-portal (`λ_H`), Goldberger-Wise radion (`c_rad`, `m_rad`), and spin-2 KK-graviton exchange directly against the live HEPData LZ 2024 exclusion curve (`σ_LZ(1,189.8 GeV) = 3.559 × 10⁻⁴⁷ cm²`) and projected XLZD/DARWIN sensitivity (`2.380 × 10⁻⁴⁸ cm²`). Because an IR-brane-localized Standard Model couples the radion directly to the full QCD trace anomaly (`⟨N | T^μ_μ | N⟩ = m_N`, giving exact `f_{rad, N} = 1.0`), while a bulk-localized Standard Model with Higgs-radion mixing gives the smaller conservative coupling `f_{rad, N} = 2/9 + (7/9) f_N = 0.4556`, both benchmarks are reported explicitly:

| IR-Brane Dark Multiplet Benchmark (`m_DM = 1,189.8 GeV`) | `f_{rad, N}` | `σ_SI` (`cm²`) | Ratio to Live LZ 2024 | Ratio to XLZD/DARWIN | Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Unprotected radion (`c_rad = 1.0`, `m_rad = 169 GeV`, IR-brane SM) | `1.0000` | `2.333 × 10⁻⁴⁵` | `65.5×` | `980×` | **Excluded** (requires `c_rad < 0.124`) |
| Unprotected radion (`c_rad = 1.0`, `m_rad = 169 GeV`, bulk-SM benchmark) | `0.4556` | `4.888 × 10⁻⁴⁶` | `13.7×` | `205×` | **Excluded** (requires `c_rad < 0.272`) |
| Unprotected radion (`c_rad = 1.0`, `m_rad = 245 GeV`, IR-brane SM) | `1.0000` | `5.329 × 10⁻⁴⁶` | `14.97×` | `224×` | **Excluded** (requires `c_rad < 0.261`) |
| Unprotected radion (`c_rad = 1.0`, `m_rad = 245 GeV`, bulk-SM benchmark) | `0.4556` | `1.129 × 10⁻⁴⁶` | `3.17×` | `47.4×` | **Excluded** (requires `c_rad < 0.572`) |
| Heavy radion (`c_rad = 1.0`, `m_rad = 1,430 GeV`, IR-brane / bulk-SM) | `1.0 / 0.4556` | `7.57 / 2.54 × 10⁻⁴⁹` | `0.021× / 0.0071×` | `0.318× / 0.107×` | **Allowed** (near neutrino fog) |
| Pure Higgs portal ceiling (`λ_H = 0.0755`, `c_rad = 0`) | n/a | `3.559 × 10⁻⁴⁷` | `1.00×` | `15.0×` | **Allowed for `λ_H < 0.0755`** |
| Spin-2 KK-graviton exchange floor (`m₁^{KK} = 4.56 TeV`) | n/a | `3.932 × 10⁻⁵⁰` | `0.0011×` | `0.0165×` | **Allowed** (below XLZD floor) |

Live LZ 2024 data already exclude an elementary unprotected (`c_rad = 1`) IR-brane dark multiplet paired with a light `k = 20` radion (`169` to `245 GeV`) by `15.0×` to `65.5×` under the exact IR-brane QCD trace anomaly (`f_{rad, N} = 1.0`, requiring `c_rad < 0.124` at `169 GeV` and `c_rad < 0.261` at `245 GeV`), and by `3.2×` to `13.7×` under the conservative bulk-SM Higgs-mixing benchmark (`f_{rad, N} = 0.4556`, requiring `c_rad < 0.272` to `0.572`). Viable TeV IR-brane dark matter requires either a heavier radion (such as `k = 19` at `1.43 TeV`), shift-symmetric composite pNGB suppression (`c_rad < 0.124`), or a sub-`0.0755` Higgs portal.

## 5. Tangential and Radial Folded-Sulcus Forward Model (`EXP-34` vs Scalp FAA)

Gate `FFRD-5` solves the exact 3-shell quasi-static Maxwell boundary-value problem (brain `r₁ = 80 mm`, `σ₁ = 0.33 S/m`, skull `r₂ = 85 mm`, `σ₂ = 0.0042 S/m`, scalp `r₃ = 92 mm`, `σ₃ = 0.33 S/m`, boundary residual `1.25 × 10⁻¹⁵`, exact homogeneous Neumann limit `h_ℓ = (2ℓ + 1) / ℓ` verified through `ℓ = 20`) for arbitrary tangential and radial dipoles in a `3.5 mm`-wide folded deep sulcus (`r = 55 mm`, OFC and anterior insula geometry).

| Recording Modality & Geometry (`d_cortical = 0.70`, `α = 0.005`) | Scalp Attenuation / sEEG Retention | Required `N` (`80%` Power) | Required `N` (`90%` Power) | Operational Consequence |
| :--- | :---: | :---: | :---: | :--- |
| Raw scalp FAA on opposing **tangential** sulcus | `20.8×` attenuation (`N = 49` gives `p = 0.813`) | `11,711` | `14,724` | Explains open FAA nulls (`ds002721`, `ds003751`) |
| Raw scalp FAA on tilted **mixed `30°`** sulcus | `21.5×` attenuation | `12,512` | `15,732` | Raw scalp `N = 84` has `< 1%` power |
| Raw scalp FAA on opposing **radial** control | `30.0×` attenuation | `24,413` | `30,695` | Reproduces prior radial upper bound |
| Cortical source-localized TMS-EEG (`EXP-33`, `d_eff = 0.48`) | beamformer / sLORETA spatial filter | `58` | `73` | Fits pre-registered `N = 84` TMS-EEG design |
| Bipolar intracranial sEEG (`2 mm` shaft across wall 1, `EXP-34`) | `105.5%` tangential (`105.6%` mixed) | `28` | `35` | Directly testable in archival clinical sEEG cohorts |

The `105.5%` bipolar retention occurs because the opposing wall dipole sits on the far side of the `+1 mm` contact with reversed polarity, reinforcing rather than canceling the local potential gradient across the `2 mm` bipolar pair. Direct ingestion of public OpenNeuro or DANDI BIDS intracranial sEEG recordings remains the next empirical step.

## 6. Lean `4.35.0` Formalization and Negative-Control Mutants

All four headline theorems in [FoliationFreeQCAAndRealDataFrontiers.lean](../code/proof/Vibe/FoliationFreeQCAAndRealDataFrontiers.lean) compile under Lean `4.35.0` with zero errors, zero warnings, zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`, and axioms restricted strictly to `{propext, Classical.choice, Quot.sound}`:

1. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_wf4_axis_and_triality_cancellation`
2. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_two_flavor_boltzmann_matrix_and_sakharov`
3. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_kept_self_c_odd_cycle_mean_persistence`
4. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_bipolar_seeg_vs_opposing_sulcus_cancellation`

Gate `FFRD-7` kills `8/8` live perturbed-computation negative-control mutants (`FFRD-M1` biased 4-axis weights, `FFRD-M2` corrupted `H_-` triality frame, `FFRD-M3` closed recycled bath, `FFRD-M4` disabled Key-4 active rebuild, `FFRD-M5` live `A = 0.015` Planck PR3 signal injection, `FFRD-M6` corrupted 2-flavor `A`-matrix off-diagonal, `FFRD-M7` unprotected `m_rad = 169 GeV` IR-brane DM vs LZ 2024, and `FFRD-M8` constructive same-sign tangential sulcal dipoles).
