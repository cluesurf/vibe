# Curved 4D `D₄` Neuberger Overlap `a₁(R)` Extraction and Area-Law Modular Jacobson Locality

This note presents a strictly deterministic computational study and constructive Lean 4 formalization of two open structural questions in discrete 4D `D₄` induced gravity and modular entanglement thermodynamics: direct curved-background extraction of both the geometric (`w_geom`) and Lichnerowicz (`3 r_lich`) contributions to the 4D `D₄` Neuberger overlap Dirac Seeley-DeWitt coefficient `a₁(R)`, and gapped area-law ground-state modular Hamiltonian locality for Jacobson's first-law relation `δS_A = Tr(K_A δρ_A)`.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/curved-d4-overlap-a1-and-area-law-jacobson.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/curved-d4-overlap-a1-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/CurvedD4OverlapA1AndAreaLawJacobson.lean`
- Fail-closed mutated verification suite: `test/verify/curved-d4-overlap-a1-and-area-law-jacobson.ts`
- Technical dossier: `note/curved-d4-overlap-a1-and-area-law-jacobson.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Exact Algebraic and Analytic Identities):** Exact curved-background Neuberger overlap Ginsparg-Wilson identity `m₀ (D_ov γ₅ + γ₅ D_ov) = D_ov γ₅ D_ov`, `γ₅`-Hermiticity, normality, and chiral block decoupling (`thm_curved_overlap_ginsparg_wilson_and_chiral_decomposition`), exact 4D Seeley-DeWitt Sakharov calibration (`ξ = 0 → +1`, conformal `ξ = 1/6 → 0`), Weyl decomposition `w_Weyl = w_geom + 3 r_lich`, and scalar attractiveness threshold `N_eff > 0 ↔ N_0 > 4 N_1 − N_Weyl w_Weyl` (`thm_seeley_dewitt_sakharov_weyl_weight_and_scalar_threshold`), exact curved-metric 4D `D₄` 24-root stencil reproduction bridged directly to `Vibe.Base.D4.root24` (`thm_d4_curved_metric_stencil_isotropy_and_moment_projection`), exact Klein relative-entropy non-negativity and non-asymptotic `O(ε²)` first-law chi-squared bound (`thm_klein_relative_entropy_nonneg_and_modular_first_law`), and exact orthogonal `k`-body Parseval conservation and Bisognano-Wichmann linear-ramp projection optimality (`thm_orthogonal_kbody_parseval_and_bw_projection_optimality`) hold unconditionally.
2. **Tier B (Explicit Finite-Volume Curved `D₄` and Gapped Lattice Computations):** Direct curved-background 4D `D₄` Neuberger overlap heat-kernel and UV 1-loop effective-action extractions on an explicit unimodular curved `Spin(4) = SU(2)_L × SU(2)_R` geometry (`L_0 = 8, L_perp = 8` full, `6 × 6` smoke) and exact Lanczos ground-state modular decompositions on the gapped `2 × 4` qubit Heisenberg ladder (`N = 8, dim = 256, 256` Pauli operators) and `6`-qutrit `U_*`-link `SU(3)`-clock lattice (`N = 6, dim = 729, 729` Gell-Mann operators) are verified deterministically with zero PRNGs and `< 10⁻⁹` TypeScript-to-Rust cross-language parity.
3. **Tier C (Open Continuum Quantum Gravity):** Nonperturbative continuum renormalization-group flow of 4D induced gravity, thermodynamic-limit extrapolation of curved `D₄` overlap UV weights beyond finite-lattice 1-loop effective actions, and deriving the full nonlinear 4D Einstein field equations from interacting 4D `{3,4,3,4}` microscopic dynamics remain open.

## Direct Curved-Background 4D `D₄` Neuberger Overlap `a₁(R)` Extraction

In 4D Seeley-DeWitt Sakharov induced gravity normalized so one minimally coupled real scalar contributes `+1` and one massless gauge vector contributes `−4`, one continuum IR Weyl fermion carries total weight `w_Weyl = w_geom + 3 r_lich = −2 + 3(+1) = +1`, where `w_geom = −2` comes from the curved covariant spinor Laplacian `−∇_spin²` (`R/6`) and `+3` comes from the Lichnerowicz scalar-curvature shift `+R/4` (`r_lich = +1` in the continuum IR). Prior flat-space diagnostics measured only `r_lich` and assumed `w_geom = −2`.

To extract both pieces directly on a curved 4D `D₄` geometry, we construct the unimodular background metric `ds² = dx_0² + exp(+2 β(x_0)) dx_1² + exp(−2 β(x_0)) dx_2² + dx_3²` with `β(x_0) = ε cos(2 π x_0 / L_0)` (`ε = 0.02`, `L_0 = 8`, `L_perp = 8`, `q̂² = 0.585786`, discrete average Ricci scalar `R̄ = −ε² q̂² = −2.343146 × 10⁻⁴`). Because `det g ≡ 1` identically, the cosmological `a₀` volume shift vanishes to all orders. Non-trivial `Spin(4) = SU(2)_L × SU(2)_R` link parallel transporters `U_spin(x, y)` carry exact closed-form curvature (`max ‖U† U − I‖ = 0.0`, non-trivial plaquette holonomy `max ‖P_01 − I‖_F = 1.0142 × 10⁻²`), while the exact `D₄` curved metric weights `w_r(g) = (g_μ + g_ν)/4 − (1/12) ∑_α g_α` reproduce `g^{μν}` identically (`thm_d4_curved_metric_stencil_isotropy_and_moment_projection`). Constant-metric BZ anisotropy is subtracted identically via `f_curv − f_flat − (1/2)(f_const − f_flat)`, and the single finite-volume zero mode `(0,0,0,0)` and its `D₄` mirror `(π,π,π,π)` are excluded from `Tr ln(Δ + μ²)` (`μ² = 0.005`).

Operator sanity and benchmark calibration on the identical curved 4D `D₄` background (`results-full.json`):
- Curved Ginsparg-Wilson residual `max ‖m₀(D_ov γ₅ + γ₅ D_ov) − D_ov γ₅ D_ov‖_F = 8.51 × 10⁻¹⁴`
- Curved left/right Weyl chiral parity error `1.33 × 10⁻¹⁴`
- Flat-space negative control (`ε = 0`) difference `1.78 × 10⁻¹⁵` and analytic-vs-matrix constant-metric parity `2.66 × 10⁻¹⁵`
- Low-mode Lichnerowicz shift ratio `(λ_0(D_ov† D_ov) − λ_0(−∇_spin²)) / (R̄/4) = 0.9553` (approaching `1.0` as `O(q²)` lattice dispersion vanishes)

| Calibration Operator on Curved 4D `D₄` | IR Heat Kernel (`t = 1.2`) | UV 1-Loop Action (`μ² = 0.005`) | Continuum IR Reference |
| --- | --- | --- | --- |
| Minimally coupled real scalar (`ξ = 0`) | `+1.0000` | `+1.0000` | `+1` (calibration anchor) |
| Conformally coupled real scalar (`ξ = 1/6`) | `+0.0059` | `−2.6722` | `0` (IR cancellation, `0.59%` residual) |
| Curved `D₄` covariant spinor Laplacian (`−∇_spin²`) | `−2.0830` | `−1.9935` | `−2` (`0.33%` UV match) |
| Naive curved `D₄` Wilson-Dirac (`D_W† D_W`) | `−2.3567` | `−0.2261` | Breaks chiral symmetry (`w ≠ +1`) |

Evaluating the complete curved-background Neuberger overlap operator `D_ov(R, m₀) = m₀ (1 + γ₅ sign(H_W(R, m₀)))` across `m₀ ∈ {0.25, 0.50, 0.75, 1.00, 1.25, 1.50}` isolates the full curved Weyl weight `w_Weyl(m₀) = w_geom(m₀) + 3 r_lich(m₀)` and tests `N_eff(m₀) = N_0 + N_Weyl w_Weyl(m₀) − 4 N_1` and `N_{0,min}(m₀) = ceil(4 N_1 − N_Weyl w_Weyl(m₀))` for both the Standard Model (`N_0 = 4, N_Weyl = 45, N_1 = 12`) and minimal `Spin(10)` (`N_Weyl = 48, N_1 = 45`, testing `220_H` and `307_H` candidly):

| `m₀` | `w_Weyl` (IR HK) | `w_Weyl` (UV) | `w_geom` (UV) | `3 r_lich` (UV) | SM `N_eff` | SM `N_{0,min}` | `Spin(10) N_{0,min}` | `220_H` `N_eff` | `307_H` `N_eff` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.25` | `−0.7193` | `−1.1159` | `−0.3492` | `−0.7667` | `−94.22` | `99` | `234` | `−13.57` (rep) | `+73.43` (attr) |
| `0.50` | `−1.8792` | `−1.6162` | `−0.6707` | `−0.9455` | `−116.73` | `121` | `258` | `−37.58` (rep) | `+49.42` (attr) |
| `0.75` | `−1.9967` | `−2.2589` | `−1.0956` | `−1.1633` | `−145.65` | `150` | `289` | `−68.43` (rep) | `+18.57` (attr) |
| `1.00` | `−1.5213` | `−3.2547` | `−1.7835` | `−1.4712` | `−190.46` | `195` | `337` | `−116.23` (rep) | `−29.23` (rep) |
| `1.25` | `−1.1783` | `−4.9980` | `−3.0497` | `−1.9483` | `−268.91` | `273` | `420` | `−199.90` (rep) | `−112.90` (rep) |
| `1.50` | `−1.0811` | `−8.4193` | `−5.6637` | `−2.7556` | `−422.87` | `427` | `585` | `−364.13` (rep) | `−277.13` (rep) |

Candid physical conclusions on `G_eff`:
1. The true curved-background overlap geometric weight `w_geom(m₀)` is not pinned at the continuum spinor-Laplacian value `−2`. Because the overlap dispersion compresses high-momentum modes below the cutoff `4 m₀²`, `w_geom(m₀)` runs strongly from `−0.3492` at `m₀ = 0.25` to `−5.6637` at `m₀ = 1.50`.
2. Both the IR heat-kernel and full UV 1-loop curved overlap Weyl weights stay strictly negative across the entire scanned domain `m₀ ∈ [0.25, 1.50]`, confirming the UV fermion sign-reversal obstacle directly on a curved `D₄` background.
3. The Standard Model (`N_0 = 4`, requiring `N_{0,min} = 99..427`) and `Spin(10)` with `220_H` real scalars (`N_eff = −13.57` to `−364.13`) remain strictly repulsive (`G_eff < 0`) at every scanned `m₀`.
4. `Spin(10)` with `307_H` real scalars opens a genuine low-`m₀` attractive window at `m₀ ∈ {0.25, 0.50, 0.75}` (`N_eff = +73.43, +49.42, +18.57`) because `|w_geom(m₀)| < 2` at small `m₀`, but turns strictly repulsive for `m₀ ≥ 1.00` (`N_eff = −29.23` at `m₀ = 1.00`, `N_{0,min} = 337`, worsening to `N_{0,min} = 585` at `m₀ = 1.50`).

## Gapped Area-Law Ground-State Modular Locality for Jacobson `δS_A = Tr(K_A δρ_A)`

Mid-spectrum chaotic states exhibit `~80%` nonlocal 3-body and 4-body modular weight, which obstructs a local Bisognano-Wichmann energy-ramp representation of `K_A = −log(ρ_A)`. Replacing chaotic states with exact Lanczos ground states (`residual < 6 × 10⁻¹⁴`) of concrete local gapped link-bearing Hamiltonians reverses this completely.

Two deterministic lattice systems are analyzed across mass sweep `m ∈ {2.0, 1.0, 0.5, 0.1}` alongside deterministic volume-law chaotic negative controls (one-sided Jacobi Schmidt SVD directly on `|Ω⟩` to preserve precision down to `λ_min ~ 10⁻¹²`, eigenvalue floor `10⁻¹²`, local perturbation `ε = 10⁻⁴`, zero PRNGs):
- **Qubit `2 × 4` gapped antiferromagnetic Heisenberg ladder (`N = 8, dim = 256, |A| = 4, dim_A = 16`, exact `256`-element Pauli decomposition):** Strong rung coupling `J_perp = 0.6 + 0.5 m` (`m ∈ {2.0, 1.0, 0.5, 0.1}`), leg coupling `J_par = 1.0`, pair-flip anisotropy `J_aniso = 0.15`, and local field `h_z = 0.15`.
- **Qutrit `N = 6` gapped `U_*`-link `SU(3)`-clock 2-tier lattice (`dim = 729, |A| = 3, dim_A = 27`, exact `729`-element Gell-Mann decomposition):** Rung coupling `J_rung = 0.4 + 0.3 m`, leg coupling `J_leg = 0.65`, horizon cut coupling `J_cut = 1.25`, `U_*`-link clock pair-shift `c_pair = 0.22`, transverse clock field `h_x = 0.20`, and mass-gapped `Z_3`-asymmetric diagonal field `[0.22, −0.08, −0.14]`.

| System and State | Gap `ΔE` | `S_A` | Active Rank | `f_loc` (`1+2`-body) | `f_nonloc` (`3+`-body) | BW `R²` | BW Cosine | First-Law Rel Err | BW First-Law Dev |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Qubit ladder `m = 2.00` | `4.2447` | `0.3909` | `16/16` | `0.9840` | `0.0160` | `0.9598` | `0.9797` | `1.80e-5` | `0.2495` |
| Qubit ladder `m = 1.00` | `2.8657` | `0.5397` | `16/16` | `0.9920` | `0.0080` | `0.9634` | `0.9815` | `2.71e-5` | `0.3723` |
| Qubit ladder `m = 0.50` | `2.3166` | `0.6090` | `16/16` | `0.9956` | `0.0044` | `0.9670` | `0.9834` | `3.71e-5` | `0.5269` |
| Qubit ladder `m = 0.10` | `1.9854` | `0.6475` | `16/16` | `0.9978` | `0.0022` | `0.9708` | `0.9853` | `5.33e-5` | `0.7574` |
| Qubit chaotic control | `0.0000` | `2.2373` | `16/16` | `0.1979` | `0.8021` | `0.0141` | `−0.1189` | control | control |
| Qutrit lattice `m = 2.00` | `0.5827` | `0.8310` | `27/27` | `0.8918` | `0.1082` | `0.4682` | `0.6843` | `2.12e-5` | `0.4809` |
| Qutrit lattice `m = 1.00` | `0.4201` | `1.1753` | `27/27` | `0.8870` | `0.1130` | `0.4643` | `0.6814` | `2.54e-5` | `0.4906` |
| Qutrit lattice `m = 0.50` | `0.3073` | `1.3889` | `27/27` | `0.9015` | `0.0985` | `0.4957` | `0.7040` | `2.67e-5` | `0.4689` |
| Qutrit lattice `m = 0.10` | `0.2076` | `1.5677` | `27/27` | `0.9013` | `0.0987` | `0.5064` | `0.7116` | `2.73e-5` | `0.4444` |
| Qutrit chaotic control | `0.0000` | `2.7381` | `27/27` | `0.3717` | `0.6283` | `0.0003` | `−0.0159` | control | control |

Three quantitative results stand out:
1. **Sharp modular localization in gapped area-law ground states:** In the gapped `2 × 4` qubit ladder, `98.40%` to `99.78%` of non-identity modular Frobenius weight lies on local `1`-body and `2`-body Pauli operators (versus `19.79%` local and `80.21%` nonlocal in the chaotic control), and `S_A` saturates across the dimer cut (`S(|A|=1..4) = 0.6931, 0.6766, 0.8000, 0.5397` at `m = 1.0` versus volume-law growth `0.6834, 1.3360, 1.9076, 2.2373` in the chaotic control). In the `6`-qutrit `U_*`-link lattice, `88.70%` to `90.15%` lies on local `1`-body and `2`-body Gell-Mann operators (versus `37.17%` in the chaotic control).
2. **Bisognano-Wichmann linear-ramp alignment and candid residual:** On the qubit ladder, the single-parameter local energy-ramp ansatz `K_BW = c_0 I + α ∑_{x ∈ A} d(x, ∂A) h_x` captures `R² = 0.9598..0.9708` (cosine `0.9797..0.9853`, versus `R² = 0.0141` chaotic). On the smaller `3`-site qutrit half-lattice, finite-size boundary effects leave a larger residual (`R² = 0.4643..0.5064`, cosine `0.6814..0.7116`, versus `R² = 0.0003` chaotic).
3. **Exact first-law Jacobson identity and local-ramp deviation:** Under deterministic local boundary perturbations `ε V_A` (`ε = 10⁻⁴`), the exact nonlinear entropy change `ΔS_A` matches `Tr(K_A δρ_A)` to `1.80 × 10⁻⁵..5.33 × 10⁻⁵` relative error (qubit) and `2.12 × 10⁻⁵..2.73 × 10⁻⁵` (qutrit), consistent with the Lean-proved `O(ε²)` chi-squared relative-entropy bound. Replacing exact `K_A` by the single-slope local ansatz `K_BW` leaves a finite-lattice relative deviation of `24.95%..75.74%` (qubit) and `44.44%..49.06%` (qutrit) due to subleading local `2`-body couplings beyond the single-slope ramp, underscoring why full continuum 4D Einstein-equation derivation remains Tier C open.

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile cleanly in `code/proof/Vibe/CurvedD4OverlapA1AndAreaLawJacobson.lean` (`module` line 1, `0` warnings, `0` forbidden tokens):

1. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_curved_overlap_ginsparg_wilson_and_chiral_decomposition`
2. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_seeley_dewitt_sakharov_weyl_weight_and_scalar_threshold`
3. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_d4_curved_metric_stencil_isotropy_and_moment_projection`
4. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_klein_relative_entropy_nonneg_and_modular_first_law`
5. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_orthogonal_kbody_parseval_and_bw_projection_optimality`

Running `test/verify/curved-d4-overlap-a1-and-area-law-jacobson.ts` (both standard full mode and `--allow-smoke`) executes all `5` fail-closed gates: direct curved 4D `D₄` overlap `a₁(R)` invariants and candid `N_{0,min}` checks, qubit and qutrit gapped area-law modular locality and Jacobson first-law checks, zero-dependency Rust (`406.5 ms` full, `286.7 ms` smoke, `4/4` release unit tests) `< 10⁻⁹` cross-language parity, Lean `4.35.0` static hygiene and open-source leak check, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite`.
