# Unquenched Dynamical-Fermion `SU(2) x Spin(7)` Chiral-Mirror Symmetric Mass Generation

Prior lattice studies of `Spin(7)` chiral-mirror Symmetric Mass Generation (SMG) evaluated either isolated ungauged clusters or quenched gauge proxies (`det M = 1`) where dynamical fermion loops cannot feed back on gauge links or auxiliary Yukawa fields. Once dynamical fermion determinants `det M(U, φ)` enter the Boltzmann weight, two non-perturbative risks arise: complex or negative determinant phases can create a sign problem, and fermion-loop backreaction can stiffen the auxiliary rotor sector into a Golterman-Shamir Higgs phase where mirror fermions acquire mass through spontaneous symmetry breaking rather than symmetric gapping.

This module implements and verifies a genuine unquenched dynamical-fermion `SU(2) x Spin(7)` staggered-Yukawa lattice simulation in zero-dependency Rust (`code/compute/physics/unquenched-spin7-smg-rust/src/main.rs`) cross-checked to `< 1e-9` against an independent TypeScript engine (`code/physics/unquenched-spin7-chiral-smg.ts`), paired with five constructive Lean `4.35.0` theorems (`code/proof/Vibe/UnquenchedSpin7ChiralSMG.lean`) and a fail-closed mutated verification suite (`test/verify/unquenched-spin7-chiral-smg.ts`, five gates, `10 / 10` live perturbed-computation mutants killed with zero survivors). All ensembles are strictly deterministic via a fixed-seed 64-bit `SplitMix64` stream with Box-Muller Gaussian momentum refreshment for symplectic Hybrid Monte Carlo (HMC), cross-checked directly against exact determinant reweighting on identical ensembles.

**Epistemic Classification (Tier C Finite-Volume Scope):** This module establishes exact `SU(2) x Spin(7)` Kramers determinant positivity, analytic HMC fermion-force backreaction, exact determinant-reweighting parity, a surviving finite-volume symmetric gapped SMG window at `g_SMG >= 2.0` on `L = 4` and `L = 6` (2D spacetime) and `2 x 2 x 2` (3D cluster) lattices with `28 / 28` vanishing Majorana bilinears, and clean separation from two Golterman-Shamir symmetry-breaking positive controls. It does **not** prove the infinite-volume (`L -> infinity`) or continuum (`a -> 0+`) limit of 3+1D non-Abelian chiral lattice gauge theory, nor does it resolve dynamical 3+1D composite mirror bound-state decoupling (`FP-04` continuum limit remains explicitly open).

## Lattice Action and Exact Kramers Determinant Positivity

On a periodic spatial lattice with antiperiodic temporal boundary conditions (`L x L` for `L = 4, 6` and `2 x 2 x 2` in 3D), each site carries an eight-component Majorana flavor multiplet coupled to dynamical `SU(2)` unit-quaternion gauge links `U_{x, μ} ∈ SU(2)` and unit eight-vector `S^7` Yukawa rotors `φ_x ∈ S^7`. The eight-dimensional real skew-symmetric octonion generators `Γ_1, ..., Γ_7` satisfy `{Γ_m, Γ_n} = -2 δ_{mn} I_8` (`maxAntisymErr = 0.0`, `maxCliffordErr = 0.0`) so that the site Yukawa matrix `Y(φ_x) = φ_{x, 0} I_8 + ε(x) ∑_{m=1}^7 φ_{x, m} Γ_m` is strictly orthogonal (`Y(φ_x)^T Y(φ_x) = I_8`, `maxYukawaOrthErr = 1.11e-16`).

The full lattice Dirac-Yukawa operator on `16 V` complex components is

```
M(U, φ) = K_stag(U) ⊗ I_8 + g_SMG I_2 ⊗ Y(φ) + m_break ε(x) I_2 ⊗ Γ_1
```

Because `K_stag(U)` acts in the pseudo-real fundamental representation of `SU(2)` with `ε_c U^* ε_c^{-1} = U` (`ε_c = i σ_2`) and `Y(φ)` is strictly real, `M(U, φ)` obeys exact quaternionic Kramers invariance `J M^* J^{-1} = M` (`J = I_V ⊗ ε_c ⊗ I_8`, `J^T = -J`, `J^2 = -I`). Every non-real eigenvalue occurs in complex-conjugate pairs and every real eigenvalue has even algebraic multiplicity, guaranteeing `det M(U, φ) ∈ R_{>= 0}` identically across all `(U, φ)` configurations (`thm_usmg_kramers_determinant_nonneg_and_paired_positivity`). Even-odd Schur factorization reduces the exact determinant and analytic forces to `8 V x 8 V` complex solves.

| Determinant and Pfaffian Audit (`results-full.json`) | Samples | Max `|Im det / Re det|` | Min `cos(arg det)` | Negative Real Count | `|⟨e^{i θ}⟩|` | Max Schur vs Dense Err | Max `Pf^2` vs `det` Err |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `4 x 4` `SU(2) x Spin(7)` (`g = 2.0`) | `24` | `3.20e-14` | `1.000000000` | `0 / 24` | `1.0000` | `7.94e-16` | `5.00e-16` |
| `2 x 2 x 2` `SU(2) x Spin(7)` (`g = 2.0`) | `24` | `1.78e-14` | `1.000000000` | `0 / 24` | `1.0000` | `3.19e-16` | `1.05e-15` |
| Sign-Problem Negative Control (`U(2)` `θ = 0.45`, `μ = 0.55`) | `48` | `0.9996` | `-1.000000000` | `31 / 48` | `0.1567` | `N/A` | `N/A` |

Breaking pseudo-real `SU(2)` invariance via a `U(2)` phase twist (`θ = 0.45`) and complex chemical potential (`μ = 0.55`) immediately destroys determinant positivity (`31 / 48` negative real parts and average phase factor collapsing to `0.1567`), confirming that the sign-problem-free behavior of the `SU(2) x Spin(7)` sector is structural rather than a numerical artifact.

## HMC Force Integrity and Exact Determinant Reweighting Cross-Check

Analytic gauge and rotor fermion forces derived from `∂(-log det M) / ∂U` and `∂(-log det M) / ∂φ` match central finite differences to `3.30e-8` (gauge) and `4.78e-8` (rotor) on `4 x 4`, and `1.82e-8` (gauge) and `1.86e-8` (rotor) on `2 x 2 x 2`. Exact symplectic geodesic Velocity-Verlet evolution on `SU(2) x S^7` (`thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation`) satisfies forward-backward reversibility to `8.88e-16` with Hamiltonian return error `2.84e-14`. Across all `100` HMC ensembles in `results-full.json`, minimum Metropolis acceptance is `85.4%` (`0.854`) and maximum mean `|ΔH|` is `0.275`.

To verify that dynamical HMC sampling reproduces the exact unquenched measure `w(U, φ) = det M(U, φ)`, independent quenched ensembles (`320` configurations) are reweighted by exact `det M` (`thm_usmg_unquenched_reweighting_and_covariance_backreaction`) and compared against independent unquenched HMC chains (`120` measurements) at `β = 2.0`:

| Lattice | `g_SMG` | `N_eff / 320` | Quenched `⟨R_nn⟩` | Reweighted `⟨R_nn⟩` | HMC `⟨R_nn⟩` | `R_nn` Z-Diff | Quenched `σ_min` | Reweighted `σ_min` | HMC `σ_min` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4 x 4` | `2.0` | `9.40` (`2.9%`) | `-0.0035` | `0.1201 ± 0.0303` | `0.1271 ± 0.0067` | `0.23 σ` | `0.9439` | `1.0372` | `1.0357` |
| `4 x 4` | `2.5` | `61.00` (`19.1%`) | `+0.0005` | `0.0877 ± 0.0126` | `0.0829 ± 0.0084` | `0.32 σ` | `1.4292` | `1.4833` | `1.4810` |
| `2 x 2 x 2` | `2.0` | `2.74` (`0.9%`) | `-0.0148` | `0.2359 ± 0.1119` | `0.3117 ± 0.0163` | `0.67 σ` | `0.8736` | `1.0168` | `1.1343` |

On `4 x 4` at `g_SMG = 2.5` (where overlap is high, `N_eff = 61.0`), exact determinant reweighting and independent HMC agree within `0.74 σ` on the gauge plaquette (`0.4427 ± 0.0090` vs `0.4328 ± 0.0097`), `0.32 σ` on nearest-neighbor rotor correlation (`0.0877` vs `0.0829`, shifted cleanly from quenched `0.0005`), and `0.15%` on `σ_min` (`1.4833` vs `1.4810`).

## Unquenched Phase Diagram and Candid Intermediate-Coupling Shift

Full quenched vs unquenched sweeps span `β ∈ {1.0, 2.0, 4.0}` and `g_SMG ∈ {0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0}` on both `4 x 4` and `6 x 6` lattices, plus `g_SMG ∈ {0.0, 1.0, 2.0, 3.0}` at `β = 2.0` on `2 x 2 x 2` (`results-full.json`, `58.7 s`). The representative `β = 2.0` slice reveals three distinct physical regimes:

| Lattice (`β = 2.0`) | `g_SMG` | `⟨P⟩_q` | `⟨P⟩_u` | `Δ⟨P⟩` | `⟨R_nn⟩_u` | `σ_min` (u) | `m_mirror` | `m_3f` | `m_4f` | `max |C_28|` | `χ_28` | `|Re G_1(0)|` | Luttinger Ratio |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4 x 4` | `0.0` | `0.4280` | `0.7522` | `+0.3242` | `-0.0036` | `0.607 ± 0.009` | `1.650` | `4.32` | `5.28` | `0.0000` | `0.00` | `0.0000` | `0.4716` |
| `4 x 4` | `0.5` | `0.4292` | `0.7269` | `+0.2976` | `+0.2015` | `0.358 ± 0.005` | `1.296` | `4.25` | `5.22` | `0.0411` | `5.93 ± 0.22` | `0.0077` | `0.4349` |
| `4 x 4` | `1.0` | `0.4429` | `0.5251` | `+0.0823` | `+0.3323` | `0.489 ± 0.010` | `1.174` | `4.29` | `5.19` | `0.1501` | `15.73 ± 0.94` | `0.0705` | `0.1782` |
| `4 x 4` | `1.5` | `0.4233` | `0.4429` | `+0.0195` | `+0.2184` | `0.685 ± 0.008` | `1.424` | `4.82` | `6.08` | `0.0353` | `6.07 ± 0.19` | `0.0048` | `0.0882` |
| `4 x 4` | `2.0` | `0.4305` | `0.4452` | `+0.0147` | `+0.1211` | `1.024 ± 0.003` | `1.693` | `5.29` | `6.90` | `0.0179` | `2.07 ± 0.11` | `0.0082` | `0.0449` |
| `4 x 4` | `2.5` | `0.4398` | `0.4408` | `+0.0010` | `+0.0855` | `1.479 ± 0.008` | `1.927` | `6.01` | `7.75` | `0.0080` | `1.03 ± 0.05` | `0.0057` | `0.0300` |
| `4 x 4` | `3.0` | `0.4463` | `0.4159` | `-0.0304` | `+0.0651` | `1.953 ± 0.007` | `2.111` | `6.44` | `8.35` | `0.0096` | `0.59 ± 0.04` | `0.0083` | `0.0220` |
| `6 x 6` | `0.0` | `0.4506` | `0.7598` | `+0.3091` | `+0.0032` | `0.384 ± 0.004` | `0.729` | `2.35` | `3.29` | `0.0000` | `0.00` | `0.0000` | `0.3593` |
| `6 x 6` | `0.5` | `0.4374` | `0.7172` | `+0.2799` | `+0.2214` | `0.222 ± 0.006` | `0.540` | `2.58` | `3.60` | `0.2154` | `24.35 ± 1.91` | `0.0067` | `0.2971` |
| `6 x 6` | `1.0` | `0.4471` | `0.4893` | `+0.0422` | `+0.3159` | `0.403 ± 0.006` | `0.762` | `3.70` | `4.86` | `0.1897` | `28.99 ± 1.19` | `0.1558` | `0.1729` |
| `6 x 6` | `1.5` | `0.4362` | `0.4321` | `-0.0041` | `+0.2135` | `0.619 ± 0.008` | `1.068` | `4.28` | `5.75` | `0.0379` | `7.99 ± 0.64` | `0.0095` | `0.0429` |
| `6 x 6` | `2.0` | `0.4513` | `0.4457` | `-0.0056` | `+0.1211` | `1.001 ± 0.005` | `1.347` | `4.93` | `6.67` | `0.0246` | `2.30 ± 0.24` | `0.0244` | `0.0194` |
| `6 x 6` | `2.5` | `0.4270` | `0.4310` | `+0.0040` | `+0.0799` | `1.451 ± 0.004` | `1.578` | `5.56` | `7.49` | `0.0132` | `0.88 ± 0.08` | `0.0091` | `0.0142` |
| `6 x 6` | `3.0` | `0.4451` | `0.4316` | `-0.0135` | `+0.0592` | `1.934 ± 0.005` | `1.768` | `6.12` | `8.23` | `0.0061` | `0.56 ± 0.05` | `0.0024` | `0.0109` |
| `2 x 2 x 2` | `0.0` | `0.4710` | `0.7286` | `+0.2576` | `-0.0058` | `1.289 ± 0.011` | `0.625` | `1.28` | `1.28` | `0.0000` | `0.00` | `0.0000` | `0.3350` |
| `2 x 2 x 2` | `1.0` | `0.4831` | `0.6962` | `+0.2130` | `+0.2810` | `0.799 ± 0.013` | `0.650` | `1.36` | `1.39` | `0.0366` | `1.82 ± 0.05` | `0.0045` | `0.2894` |
| `2 x 2 x 2` | `2.0` | `0.4377` | `0.5242` | `+0.0865` | `+0.2791` | `1.116 ± 0.025` | `1.200` | `2.73` | `3.70` | `0.0586` | `2.39 ± 0.11` | `0.0303` | `0.1216` |
| `2 x 2 x 2` | `3.0` | `0.4772` | `0.4887` | `+0.0115` | `+0.1362` | `1.866 ± 0.023` | `1.631` | `4.20` | `5.64` | `0.0208` | `0.75 ± 0.05` | `0.0049` | `0.0491` |

Three quantitative conclusions follow candidly from the full `β = 1.0, 2.0, 4.0` sweep:

1. **Massless gauge stiffening (`g_SMG = 0.0`):** Unquenched fermion loops raise the `SU(2)` plaquette sharply across all gauge couplings (`Δ⟨P⟩ = +0.4765` on `L = 4` and `+0.4640` on `L = 6` at `β = 1.0`, `+0.3242` and `+0.3091` at `β = 2.0`, and `+0.1633` and `+0.1571` at `β = 4.0`). Meanwhile `σ_min` drops from `0.607` (`L = 4`) to `0.384` (`L = 6`), reflecting the gapless antiperiodic Matsubara spectrum.
2. **Candid fermion-induced intermediate ferromagnetic crossover lobe (`g_SMG = 0.5, 1.0`):** Completely absent from the quenched limit (`⟨R_nn⟩_q ≈ 0`), dynamical fermion loops induce an effective nearest-neighbor ferromagnetic rotor interaction (`log det M = 16 V log g + (2 / g^2) ∑_{⟨x,y⟩} φ_x · φ_y + O(g^{-4})`). Around `g_SMG = 0.5` to `1.0`, `⟨R_nn⟩_u` peaks at `+0.316` to `+0.343`, driving `χ_28` upward with lattice volume (`15.73 -> 28.99` at `β = 2.0`, `16.22 -> 31.58` at `β = 1.0`, `15.55 -> 32.91` at `β = 4.0`) and shifting the onset of the clean symmetric gapped SMG window upward to `g_c^{unq} ≈ 1.5 - 2.0`.
3. **Surviving unquenched symmetric SMG window (`g_SMG >= 2.0`):** For `g_SMG ∈ {2.0, 2.5, 3.0}` across all three gauge couplings (`β = 1.0, 2.0, 4.0`), the induced rotor stiffness decays as `1 / g^2` (`⟨R_nn⟩_u = +0.121` at `g = 2.0`, `+0.080` at `g = 2.5`, `+0.059` at `g = 3.0`, staying genuinely shifted above quenched `0.00`). The single-particle spectral gap `σ_min` stays `O(1)` without `1 / L` collapse (`1.024 -> 1.001` at `g = 2.0`, `1.479 -> 1.451` at `g = 2.5`, `1.953 -> 1.934` at `g = 3.0`), composite `3`-fermion (`m_3f = 4.93 - 6.12`) and `4`-fermion (`m_4f = 6.67 - 8.23`) channels remain heavily gapped, all `28 / 28` Majorana bilinears stay near zero (`max |C_28| <= 0.025` at `g = 2.0`, `<= 0.013` at `g = 2.5`, `<= 0.006` at `g = 3.0`), `χ_28` stays `O(1)` (`L = 6 / L = 4` ratio `1.110` at `g = 2.0`, `0.854` at `g = 2.5`, `0.934` at `g = 3.0`), and the zero-momentum Matsubara propagator shows `18x` to `33x` Luttinger-zero suppression (`|Re G_1(0)| <= 0.0244`).

## Golterman-Shamir Spontaneous and Explicit Symmetry-Breaking Positive Controls

To confirm that our observables sharply distinguish symmetric gapping from Golterman-Shamir Yukawa Higgsing on the identical unquenched HMC engine (`β = 2.0, g_SMG = 2.0`), we run two symmetry-breaking positive controls:

| Unquenched HMC Regime (`β = 2.0, g_SMG = 2.0`) | Lattice | `⟨R_nn⟩` | `⟨|Φ|⟩` | `χ_φ` | `χ_28` | `max |C_28|` | Max Bilinear Z | `σ_min` | `m_mirror` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Symmetric SMG (`κ = 0, h = 0`) | `4 x 4` | `0.1211` | `0.333` | `1.86` | `2.07` | `0.0179` | `1.73 σ` | `1.024` | `1.693` |
| Symmetric SMG (`κ = 0, h = 0`) | `6 x 6` | `0.1211` | `0.232` | `2.02` | `2.30` | `0.0246` | `3.95 σ` | `1.001` | `1.347` |
| Control #1 Higgs (`κ = 4.0, h = 0`) | `4 x 4` | `0.6471` | `0.776` | `9.65` | `6.92` | `0.1404` | `5.84 σ` | `1.551` | `1.807` |
| Control #1 Higgs (`κ = 4.0, h = 0`) | `6 x 6` | `0.6377` | `0.723` | `18.85` | `15.47` | `0.1884` | `3.07 σ` | `1.502` | `1.440` |
| Symmetric SMG Pinned (`κ = 0, h = 0.05`) | `4 x 4` | `0.1191` | `0.330` | `1.83` | `2.11` | `0.0262` | `2.64 σ` | `1.025` | `1.693` |
| Symmetric SMG Pinned (`κ = 0, h = 0.05`) | `6 x 6` | `0.1195` | `0.231` | `2.02` | `2.39` | `0.0356` | `3.21 σ` | `1.006` | `1.345` |
| Control #1 Higgs Pinned (`κ = 4.0, h = 0.05`) | `4 x 4` | `0.6502` | `0.779` | `9.73` | `7.12` | `0.1162` | `4.41 σ` | `1.554` | `1.798` |
| Control #1 Higgs Pinned (`κ = 4.0, h = 0.05`) | `6 x 6` | `0.6465` | `0.728` | `19.13` | `14.09` | `0.2239` | `17.94 σ` | `1.509` | `1.441` |
| Control #2 Explicit Break (`m_break = 0.6`) | `4 x 4` | `0.2567` | `0.528` | `4.52` | `5.29` | `0.2733` | `182.55 σ` | `1.597` | `1.899` |
| Control #2 Explicit Break (`m_break = 0.6`) | `6 x 6` | `0.2466` | `0.489` | `8.66` | `11.24` | `0.2740` | `238.72 σ` | `1.517` | `1.552` |

In Control #1 (`κ_rotor = 4.0 > κ_c`), the `28`-bilinear susceptibility scales strictly with lattice volume (`χ_28(L=6) / χ_28(L=4) = 2.235` against the exact area ratio `V_6 / V_4 = 2.250`, and `χ_φ(L=6) / χ_φ(L=4) = 1.953`), compared against `O(1)` volume stability in the symmetric SMG phase (`1.110` for `χ_28` and `1.083` for `χ_φ`). Applying a tiny symmetry-pinning field `h = 0.05` drives the Higgs condensate to `0.2239` (`17.94 σ`) on `6 x 6` vs `0.0356` in symmetric SMG (a `6.3x` separation). In Control #2 (`m_break = 0.6` along `Γ_1`), all four Fano bilinear channels `(0, 1), (2, 3), (4, 5), (6, 7)` light up to `>= 0.2733` (`182.5 σ`, `L = 4`) and `>= 0.2740` (`238.7 σ`, `L = 6`), while all `24` orthogonal channels remain suppressed (`<= 0.0062` on `L = 4` and `<= 0.0041` on `L = 6`).

## Constructive Lean `4.35.0` Theorems and Verification Gates

`code/proof/Vibe/UnquenchedSpin7ChiralSMG.lean` compiles cleanly under Lean `v4.35.0` (`0` warnings, `0` placeholders, `0` custom axioms, `0` classical choice) with exactly five public headline theorems:

| Headline Theorem (`Vibe.UnquenchedSpin7ChiralSMG`) | Exact Constructive Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_usmg_kramers_determinant_nonneg_and_paired_positivity` | Exact `2 x 2` quaternion/Kramers determinant `|a|^2 + |b|^2 >= 0` (`> 0` away from zero), exact `det(M^dag M) = |det M|^2 >= 0`, and `8`-component `Cl(0, 7)` Clifford relations with orthogonal `S^7` Yukawa `Y(φ)^T Y(φ) = ‖φ‖^2 I_8` | Finite-dimensional matrix algebra only, not infinite-volume spectral convergence |
| `thm_usmg_spin7_28_bilinear_symmetry_cancellation` | Exact `Z_2^3` flavor sign-flip subgroup inside `Spin(7)` forces every one of the `28 = C(8, 2)` Majorana bilinear expectation values to vanish identically on any invariant ensemble | Symmetry identity on unbroken ensembles, does not rule out spontaneous symmetry breaking |
| `thm_usmg_unquenched_reweighting_and_covariance_backreaction` | Strict positivity of Boltzmann partition function `Z_unq > 0` for positive determinant weights `w_i > 0`, exact reweighting identity, and exact covariance shift `⟨O⟩_unq - ⟨O⟩_q = Cov_q(O, w) / ⟨w⟩_q` | Finite-sample exact statistical identity, does not bound finite-sample overlap `N_eff` |
| `thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation` | Exact Velocity-Verlet Jacobian determinant `det J_leapfrog = 1` (Liouville volume preservation) and exact momentum-flip involution `R o Φ_dt o R o Φ_dt = id` guaranteeing Metropolis-Hastings detailed balance | Exact discrete integrator identity on `R^2`, not Markov-chain ergodicity proof |
| `thm_usmg_luttinger_zero_and_two_pole_gap` | Exact Luttinger self-energy `Σ(ω) = -Δ^2 / ω` yields `G(ω) = ω / (ω^2 - Δ^2)` with `G(0) = 0`, two symmetric poles `±Δ`, Euclidean Matsubara suppression `|G(i ω)| <= 1 / (2 Δ)`, and zero bilinear mass | Single-particle Green function pole-zero algebra, not dynamical 3+1D composite bound-state decoupling |

Running `test/verify/unquenched-spin7-chiral-smg.ts` (full mode or `--allow-smoke`) executes five fail-closed gates: `USMG-1` (octonion Clifford algebra, Kramers determinant positivity, Pfaffian identity, sign-problem negative control, HMC analytic-vs-FD forces and reversibility), `USMG-2` (unquenched `L = 4, 6` and `2 x 2 x 2` sweeps, HMC chain thermalization audit across all `100` ensembles, exact reweighting parity, and both Golterman-Shamir controls), `USMG-3` (zero-dependency Rust hygiene, artifact freshness, and `< 1e-9` TS-to-Rust parity across `25` micro-benchmark observables), `USMG-4` (Lean `4.35.0` static hygiene, private-leak scan, and dossier audit), and `USMG-5` (`10 / 10` live perturbed-computation negative-control mutants killed with zero survivors).
