# Unquenched Dynamical-Fermion `SU(2) x Spin(7)` Chiral-Mirror Symmetric Mass Generation

Prior lattice studies of `Spin(7)` chiral-mirror Symmetric Mass Generation (SMG) evaluated either isolated ungauged clusters or quenched gauge proxies (`det M = 1`) where dynamical fermion loops cannot feed back on gauge links or auxiliary Yukawa fields. Once dynamical fermion determinants `det M(U, φ)` enter the Boltzmann weight, two non-perturbative risks arise: complex or negative determinant phases can create a sign problem, and fermion-loop backreaction can stiffen the auxiliary rotor sector into a Golterman-Shamir Higgs phase where mirror fermions acquire mass through spontaneous symmetry breaking rather than symmetric gapping.

This module implements and verifies a genuine unquenched dynamical-fermion `SU(2) x Spin(7)` staggered-Yukawa lattice simulation in zero-dependency Rust (`code/compute/physics/unquenched-spin7-smg-rust/src/main.rs`) cross-checked to `< 1e-9` against an independent TypeScript engine (`code/physics/unquenched-spin7-chiral-smg.ts`), paired with five constructive Lean `4.35.0` theorems (`code/proof/Vibe/UnquenchedSpin7ChiralSMG.lean`) and a fail-closed mutated verification suite (`test/verify/unquenched-spin7-chiral-smg.ts`, five gates, `10 / 10` live perturbed-computation mutants killed with zero survivors). All ensembles are strictly deterministic via a fixed-seed 64-bit `SplitMix64` stream with Box-Muller Gaussian momentum refreshment for symplectic Hybrid Monte Carlo (HMC), cross-checked directly against exact determinant reweighting on identical ensembles.

**Epistemic Classification (Tier C Finite-Volume Scope):** This module establishes exact `SU(2) x Spin(7)` Kramers determinant positivity, analytic HMC fermion-force backreaction, exact determinant-reweighting parity, a surviving finite-volume symmetric gapped SMG window at `g_SMG >= 2.0` on `L = 4` and `L = 6` (2D spacetime) and `2 x 2 x 2` (3D cluster) lattices with `28 / 28` vanishing Majorana bilinears, and clean separation from two Golterman-Shamir symmetry-breaking positive controls. It does **not** prove the infinite-volume (`L -> infinity`) or continuum (`a -> 0+`) limit of 3+1D non-Abelian chiral lattice gauge theory, nor does it resolve dynamical 3+1D composite mirror bound-state decoupling (the continuum limit remains explicitly open).

## Lattice Action and Exact Kramers Determinant Positivity

On a periodic spatial lattice with antiperiodic temporal boundary conditions (`L x L` for `L = 4, 6` and `2 x 2 x 2` in 3D), each site carries an eight-component Majorana flavor multiplet coupled to dynamical `SU(2)` unit-quaternion gauge links `U_{x, μ} ∈ SU(2)` and unit eight-vector `S^7` Yukawa rotors `φ_x ∈ S^7`. The eight-dimensional real skew-symmetric octonion generators `Γ_1, ..., Γ_7` satisfy `{Γ_m, Γ_n} = -2 δ_{mn} I_8` (`maxAntisymErr = 0.0`, `maxCliffordErr = 0.0`) so that the site Yukawa matrix `Y(φ_x) = φ_{x, 0} I_8 + ε(x) ∑_{m=1}^7 φ_{x, m} Γ_m` is strictly orthogonal (`Y(φ_x)^T Y(φ_x) = I_8`, `maxYukawaOrthErr = 1.11e-16`).

The full lattice Dirac-Yukawa operator on `16 V` complex components is

```
M(U, φ) = K_stag(U) ⊗ I_8 + g_SMG I_2 ⊗ Y(φ) + m_break ε(x) I_2 ⊗ Γ_1
```

Because `K_stag(U)` acts in the pseudo-real fundamental representation of `SU(2)` with `ε_c U^* ε_c^{-1} = U` (`ε_c = i σ_2`) and `Y(φ)` is strictly real, `M(U, φ)` obeys exact `2n x 2n` quaternionic Kramers invariance `J_{2n} M^* = M J_{2n}` (`J_{2n} = I_V ⊗ ε_c ⊗ I_8`, `J_{2n}^T = -J_{2n}`, `J_{2n}^2 = -I_{2n}`). Constructively in arbitrary dimension `2n` (`thm_usmg_kramers_determinant_nonneg_and_paired_positivity`), the anti-unitary partner `K(v) = J_{2n} v^*` is strictly orthogonal to `v` (`v^H J_{2n} v^* = 0`), preserves norms, satisfies `K^2 = -I`, pairs every eigenvector `M v = λ v` with `M K(v) = λ^* K(v)` (forcing even geometric multiplicity for every real eigenvalue), and makes any `2n`-eigenvalue Kramers-paired determinant product `∏_k (λ_k λ_k^*)` strictly real and non-negative. General algebraic-multiplicity parity for defective non-diagonalizable Jordan blocks is cited from standard quaternionic linear algebra and verified numerically via `|Im det M|` and `Re det M >= 0` across every HMC configuration. Even-odd Schur factorization reduces the exact determinant and analytic forces to `8 V x 8 V` complex solves.

| Determinant and Pfaffian Audit (`results-full.json`) | Samples | Max `|Im det / Re det|` | Min `cos(arg det)` | Negative Real Count | `|⟨e^{i θ}⟩|` | Max Schur vs Dense Err | Max `Pf^2` vs `det` Err |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `4 x 4` `SU(2) x Spin(7)` (`g = 2.0`) | `24` | `3.20e-14` | `1.000000000` | `0 / 24` | `1.0000` | `7.94e-16` | `5.00e-16` |
| `2 x 2 x 2` `SU(2) x Spin(7)` (`g = 2.0`) | `24` | `1.78e-14` | `1.000000000` | `0 / 24` | `1.0000` | `3.19e-16` | `1.05e-15` |
| Sign-Problem Negative Control (`U(2)` `θ = 0.45`, `μ = 0.55`) | `48` | `0.9996` | `-1.000000000` | `31 / 48` | `0.1567` | `N/A` | `N/A` |

Breaking pseudo-real `SU(2)` invariance via a `U(2)` phase twist (`θ = 0.45`) and complex chemical potential (`μ = 0.55`) immediately destroys determinant positivity (`31 / 48` negative real parts and average phase factor collapsing to `0.1567`), confirming that the sign-problem-free behavior of the `SU(2) x Spin(7)` sector is structural rather than a numerical artifact.

## HMC Force Integrity and Exact Determinant Reweighting Cross-Check

Analytic gauge and rotor fermion forces derived from `∂(-log det M) / ∂U` and `∂(-log det M) / ∂φ` match central finite differences to `3.30e-8` (gauge) and `4.78e-8` (rotor) on `4 x 4`, and `1.82e-8` (gauge) and `1.86e-8` (rotor) on `2 x 2 x 2`. Exact symplectic geodesic Velocity-Verlet evolution on `SU(2) x S^7` (`thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation`) satisfies forward-backward reversibility to `8.88e-16` with Hamiltonian return error `2.84e-14`. Across all `100` HMC ensembles in `results-full.json`, minimum Metropolis acceptance is `87.3%` (`0.873`) and maximum mean `|ΔH|` is `0.263`.

To verify that dynamical HMC sampling reproduces the exact unquenched measure `w(U, φ) = det M(U, φ)`, independent quenched ensembles (`320` configurations) are reweighted by exact `det M` (`thm_usmg_unquenched_reweighting_and_covariance_backreaction`) and compared against independent unquenched HMC chains (`120` measurements) at `β = 2.0`:

| Lattice | `g_SMG` | `N_eff / 320` | Quenched `⟨R_nn⟩` | Reweighted `⟨R_nn⟩` | HMC `⟨R_nn⟩` | `R_nn` Z-Diff | Quenched `σ_min` | Reweighted `σ_min` | HMC `σ_min` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4 x 4` | `2.0` | `9.40` (`2.9%`) | `-0.0035` | `0.1201 ± 0.0303` | `0.1271 ± 0.0067` | `0.23 σ` | `0.9439` | `1.0372` | `1.0357` |
| `4 x 4` | `2.5` | `61.00` (`19.1%`) | `+0.0005` | `0.0877 ± 0.0126` | `0.0829 ± 0.0084` | `0.32 σ` | `1.4292` | `1.4833` | `1.4810` |
| `2 x 2 x 2` | `2.0` | `2.74` (`0.9%`) | `-0.0148` | `0.2359 ± 0.1119` | `0.3117 ± 0.0163` | `0.67 σ` | `0.8736` | `1.0168` | `1.1343` |

On `4 x 4` at `g_SMG = 2.5` (where overlap is high, `N_eff = 61.0`), exact determinant reweighting and independent HMC agree within `0.74 σ` on the gauge plaquette (`0.4427 ± 0.0090` vs `0.4328 ± 0.0097`), `0.32 σ` on nearest-neighbor rotor correlation (`0.0877` vs `0.0829`, shifted cleanly from quenched `0.0005`), and `0.15%` on `σ_min` (`1.4833` vs `1.4810`).

## Phase-Coherent Gauge-Invariant Correlators and Autocorrelation Control

In an `SU(2)` lattice gauge theory, open `3`-fermion color doublets carry half-integer color spin and have identically zero gauge-invariant two-point functions by Elitzur's theorem. We therefore measure exclusively strictly `SU(2)` gauge-invariant composite operators summed phase-coherently over spatial translations and HMC configurations before taking any effective-mass logarithm:

1. **Gauge-invariant `2f` meson (`m_mirror = 0.5 m_2f`):** `C_2f(Δt) = ⟨∑_{x,y: Δt} Tr(G(y, x) G(y, x)^dag)⟩`.
2. **Gauge-invariant `SU(2) x Spin(7)` singlet `2f` scalar diquark (`m_2f_singlet`):** `O_2f(x) = (1/2) ∑_{i=0}^7 ε_{ab} ψ_{x,a,i} ψ_{x,b,i}`, whose exact Wick contraction `(1/8) ∑_{i,j} det_{2x2}[G^{(i,j)}(y, x)]` is strictly real by Kramers invariance and obeys exact Pauli-Gursey `SU(2)` diquark-meson degeneracy (`m_2f_singlet = 2 m_mirror` to `< 1e-12`).
3. **Gauge-invariant `4f` Cayley-quadruple singlet quartet (`m_4f`):** `O_4f(x) = (1/4) ε_{ab} ε_{cd} ψ_{x,a,0} ψ_{x,b,1} ψ_{x,c,2} ψ_{x,d,3}`, contracted via the exact `16`-term color-singlet sum of `4 x 4` complex determinants `det_{4x4}[G(y, c_p, p | x, c'_q, q)]` including all `4! = 24` direct and exchange Wick contractions with exact Fermi signs (strictly real and `SU(2)` gauge-invariant to `< 1e-12`).

On `L_t = 6`, effective masses are extracted from same-parity staggered time slices `(Δt = 1, 3)` (`C(1) / C(3) = cosh(2 m)`), eliminating even-odd staggered parity oscillations and reproducing the light massless threshold at `g_SMG = 0.0` (`m_4f = 1.60` unquenched, `< 1.2` free lattice). On `L_t = 4`, antiperiodic temporal boundary conditions place an exact destructive `cos(2 ω_n) = 0` node at the midpoint `Δt = 2`, which elevates the finite-`L_t = 4` `g_SMG = 0.0` ratio (`m_4f = 5.19`) compared with node-free `L_t = 6`.

Every ensemble reports Madras-Sokal automatic-windowing integrated autocorrelation times (`c = 5.0`) `τ_int(χ_28)` and `τ_int(B_max)` alongside effective independent sample counts `N_eff = N_meas / (2 τ_int)`, with conservative error bars `max(σ_jk, √(2 τ_int Var / (N_meas - 1)))` over decorrelated chains (`N_meas = 160`, `n_skip = 3`, `16` blocks on `4 x 4` and `2 x 2 x 2`, and `N_meas = 96`, `n_skip = 3`, `12` blocks on `6 x 6`).

## Unquenched Phase Diagram and Candid Intermediate-Coupling Shift

Full quenched vs unquenched sweeps span `β ∈ {1.0, 2.0, 4.0}` and `g_SMG ∈ {0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0}` on both `4 x 4` and `6 x 6` lattices, plus `g_SMG ∈ {0.0, 1.0, 2.0, 3.0}` at `β = 2.0` on `2 x 2 x 2` (`results-full.json`, `124.2 s`). The representative `β = 2.0` slice reveals three distinct physical regimes:

| Lattice (`β = 2.0`) | `g_SMG` | `⟨P⟩_q` | `⟨P⟩_u` | `Δ⟨P⟩` | `⟨R_nn⟩_u` | `σ_min` (u) | `m_mirror` | `m_2f_singlet` | `m_4f` | `max |C_28|` | Max Z | `χ_28` | `τ_int(χ_28)` / `τ_int(B_max)` | `|Re G_1(0)|` | Luttinger Ratio |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `4 x 4` | `0.0` | `0.4380` | `0.7473` | `+0.3093` | `-0.0029` | `0.600 ± 0.006` | `1.619` | `3.237` | `5.19 ± 0.08` | `0.0000` | `0.00 σ` | `0.00` | `0.50 / 0.50` | `0.0000` | `0.4711` |
| `4 x 4` | `0.5` | `0.4343` | `0.7271` | `+0.2927` | `+0.1759` | `0.351 ± 0.004` | `1.286` | `2.572` | `5.34 ± 0.06` | `0.0112` | `0.89 σ` | `5.50 ± 0.19` | `0.79 / 2.93` | `0.0291` | `0.4340` |
| `4 x 4` | `1.0` | `0.4359` | `0.5080` | `+0.0721` | `+0.3380` | `0.482 ± 0.005` | `1.185` | `2.369` | `5.53 ± 0.07` | `0.0848` | `2.04 σ` | `15.88 ± 0.39` | `1.15 / 9.33` | `0.0576` | `0.1806` |
| `4 x 4` | `1.5` | `0.4320` | `0.4385` | `+0.0065` | `+0.2222` | `0.687 ± 0.007` | `1.431` | `2.863` | `6.97 ± 0.12` | `0.0207` | `2.16 σ` | `6.34 ± 0.18` | `0.59 / 1.78` | `0.0119` | `0.0820` |
| `4 x 4` | `2.0` | `0.4240` | `0.4301` | `+0.0061` | `+0.1247` | `1.028 ± 0.004` | `1.694` | `3.388` | `8.34 ± 0.21` | `0.0087` | `1.42 σ` | `2.10 ± 0.07` | `0.50 / 0.78` | `0.0109` | `0.0377` |
| `4 x 4` | `2.5` | `0.4361` | `0.4703` | `+0.0343` | `+0.0792` | `1.479 ± 0.004` | `1.924` | `3.848` | `9.01 ± 0.21` | `0.0092` | `2.01 σ` | `1.06 ± 0.04` | `0.56 / 0.78` | `0.0037` | `0.0262` |
| `4 x 4` | `3.0` | `0.4312` | `0.4175` | `-0.0137` | `+0.0528` | `1.951 ± 0.004` | `2.116` | `4.233` | `9.60 ± 0.19` | `0.0099` | `3.56 σ` | `0.56 ± 0.03` | `0.70 / 0.70` | `0.0036` | `0.0204` |
| `6 x 6` | `0.0` | `0.4365` | `0.7487` | `+0.3122` | `+0.0003` | `0.386 ± 0.003` | `0.547` | `1.093` | `1.60 ± 0.01` | `0.0000` | `0.00 σ` | `0.00` | `0.50 / 0.50` | `0.0000` | `0.3607` |
| `6 x 6` | `0.5` | `0.4334` | `0.7079` | `+0.2745` | `+0.2157` | `0.213 ± 0.003` | `0.564` | `1.128` | `1.88 ± 0.01` | `0.1241` | `2.96 σ` | `22.50 ± 1.06` | `1.02 / 5.42` | `0.0341` | `0.3002` |
| `6 x 6` | `1.0` | `0.4266` | `0.4889` | `+0.0623` | `+0.3220` | `0.408 ± 0.007` | `0.936` | `1.872` | `4.16 ± 0.04` | `0.1509` | `4.08 σ` | `30.43 ± 0.73` | `0.89 / 11.68` | `0.0135` | `0.1083` |
| `6 x 6` | `1.5` | `0.4317` | `0.4274` | `-0.0043` | `+0.2064` | `0.619 ± 0.005` | `1.238` | `2.475` | `5.89 ± 0.13` | `0.0298` | `1.97 σ` | `7.39 ± 0.34` | `0.69 / 2.99` | `0.0008` | `0.0478` |
| `6 x 6` | `2.0` | `0.4403` | `0.4409` | `+0.0006` | `+0.1227` | `1.003 ± 0.004` | `1.519` | `3.037` | `7.07 ± 0.10` | `0.0089` | `1.48 σ` | `2.14 ± 0.13` | `0.65 / 1.27` | `0.0009` | `0.0239` |
| `6 x 6` | `2.5` | `0.4278` | `0.4337` | `+0.0059` | `+0.0844` | `1.458 ± 0.003` | `1.753` | `3.505` | `7.93 ± 0.07` | `0.0045` | `1.30 σ` | `1.06 ± 0.05` | `0.50 / 1.16` | `0.0055` | `0.0141` |
| `6 x 6` | `3.0` | `0.4250` | `0.4319` | `+0.0069` | `+0.0661` | `1.944 ± 0.004` | `1.942` | `3.883` | `8.78 ± 0.07` | `0.0063` | `1.90 σ` | `0.58 ± 0.04` | `0.62 / 1.09` | `0.0026` | `0.0103` |
| `2 x 2 x 2` | `0.0` | `0.4792` | `0.7237` | `+0.2445` | `-0.0035` | `1.284 ± 0.007` | `0.633` | `1.266` | `1.33 ± 0.02` | `0.0000` | `0.00 σ` | `0.00` | `0.50 / 0.50` | `0.0000` | `0.3312` |
| `2 x 2 x 2` | `1.0` | `0.4711` | `0.6959` | `+0.2248` | `+0.2851` | `0.797 ± 0.009` | `0.661` | `1.321` | `1.44 ± 0.04` | `0.0277` | `2.24 σ` | `1.84 ± 0.05` | `0.79 / 2.70` | `0.0064` | `0.2883` |
| `2 x 2 x 2` | `2.0` | `0.4750` | `0.5242` | `+0.0492` | `+0.3017` | `1.145 ± 0.011` | `1.208` | `2.416` | `4.04 ± 0.12` | `0.0254` | `2.77 σ` | `2.44 ± 0.07` | `1.35 / 1.93` | `0.0101` | `0.1216` |
| `2 x 2 x 2` | `3.0` | `0.4837` | `0.4911` | `+0.0074` | `+0.1215` | `1.893 ± 0.018` | `1.731` | `3.462` | `6.62 ± 0.13` | `0.0100` | `2.03 σ` | `0.70 ± 0.03` | `0.57 / 0.79` | `0.0048` | `0.0485` |

Three quantitative conclusions follow candidly from the full `β = 1.0, 2.0, 4.0` sweep:

1. **Massless gauge stiffening (`g_SMG = 0.0`):** Unquenched fermion loops raise the `SU(2)` plaquette sharply across all gauge couplings (`Δ⟨P⟩ = +0.4560` on `L = 4` and `+0.4649` on `L = 6` at `β = 1.0`, `+0.3093` and `+0.3122` at `β = 2.0`, and `+0.1504` and `+0.1708` at `β = 4.0`). Meanwhile `σ_min` drops from `0.600` (`L = 4`) to `0.386` (`L = 6`), and on `6 x 6` the phase-coherent Wick-contracted `4f` quartet sits at its light massless/confining threshold `m_4f = 1.60 ± 0.01`.
2. **Candid fermion-induced intermediate ferromagnetic crossover lobe (`g_SMG = 0.5, 1.0`):** Completely absent from the quenched limit (`⟨R_nn⟩_q ≈ 0`), dynamical fermion loops induce an effective nearest-neighbor ferromagnetic rotor interaction (`log det M = 16 V log g + (2 / g^2) ∑_{⟨x,y⟩} φ_x · φ_y + O(g^{-4})`). Around `g_SMG = 0.5` to `1.0`, `⟨R_nn⟩_u` peaks at `+0.315` to `+0.342`, driving `χ_28` upward with lattice volume (`15.88 -> 30.43` at `β = 2.0`, `16.76 -> 31.63` at `β = 1.0`, `15.45 -> 31.93` at `β = 4.0`) with slow rotor autocorrelation (`τ_int(B_max) = 9.33 - 11.68`) and shifting the onset of the clean symmetric gapped SMG window upward to `g_c^{unq} ≈ 1.5 - 2.0`.
3. **Surviving unquenched symmetric SMG window (`g_SMG >= 2.0`):** For `g_SMG ∈ {2.0, 2.5, 3.0}` across all three gauge couplings (`β = 1.0, 2.0, 4.0`), the induced rotor stiffness decays as `1 / g^2` (`⟨R_nn⟩_u = +0.123` at `g = 2.0`, `+0.084` at `g = 2.5`, `+0.066` at `g = 3.0` on `6 x 6`, staying genuinely shifted above quenched `0.00`) and rotor chains decorrelate rapidly (`τ_int(χ_28) = 0.50 - 0.89`, `τ_int(B_max) = 0.57 - 1.37`, `N_eff(B_min) = 35.1 - 141.1`). The single-particle spectral gap `σ_min` stays `O(1)` without `1 / L` collapse (`1.028 -> 1.003` at `g = 2.0`, `1.479 -> 1.458` at `g = 2.5`, `1.951 -> 1.944` at `g = 3.0`), phase-coherent gauge-invariant `2f` singlet (`m_2f_singlet = 3.04 - 3.88` on `6 x 6`) and `4f` quartet (`m_4f = 7.07 - 8.78`, jumping `4.4x` to `5.5x` above `g = 0.0`) channels remain heavily gapped, all `28 / 28` Majorana bilinears remain statistically consistent with zero (`max |C_28| <= 0.0089` and `max Z = 1.30 - 1.90 σ` across `6 x 6` at `β = 2.0`, `<= 2.63 σ` across all `9` `6 x 6` SMG ensembles, and global max `3.56 σ` across all `20 x 28 = 560` SMG channels against the `560`-test Bonferroni threshold `3.91 σ`), `χ_28` stays `O(1)` (`L = 6 / L = 4` ratio `1.017` at `g = 2.0`, `1.005` at `g = 2.5`, `1.035` at `g = 3.0`), and the zero-momentum Matsubara propagator shows `15x` to `35x` Luttinger-zero suppression (`|Re G_1(0)| <= 0.0055` on `6 x 6`).

## Golterman-Shamir Spontaneous and Explicit Symmetry-Breaking Positive Controls

To confirm that our observables sharply distinguish symmetric gapping from Golterman-Shamir Yukawa Higgsing on the identical unquenched HMC engine (`β = 2.0, g_SMG = 2.0`), we run two symmetry-breaking positive controls:

| Unquenched HMC Regime (`β = 2.0, g_SMG = 2.0`) | Lattice | `⟨R_nn⟩` | `⟨|Φ|⟩` | `χ_φ` | `χ_28` | `max |C_28|` | Max Bilinear Z | `τ_int(χ_28)` / `τ_int(B_max)` | `σ_min` | `m_mirror` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Symmetric SMG (`κ = 0, h = 0`) | `4 x 4` | `0.1247` | `0.328` | `1.80` | `2.10` | `0.0087` | `1.42 σ` | `0.50 / 0.78` | `1.028` | `1.694` |
| Symmetric SMG (`κ = 0, h = 0`) | `6 x 6` | `0.1227` | `0.226` | `1.96` | `2.14` | `0.0089` | `1.48 σ` | `0.65 / 1.27` | `1.003` | `1.519` |
| Control #1 Higgs (`κ = 4.0, h = 0`) | `4 x 4` | `0.6519` | `0.777` | `9.69` | `7.30` | `0.0475` | `3.01 σ` | `1.75 / 11.17` | `1.556` | `1.788` |
| Control #1 Higgs (`κ = 4.0, h = 0`) | `6 x 6` | `0.6378` | `0.715` | `18.47` | `14.45` | `0.1325` | `3.88 σ` | `3.31 / 16.83` | `1.496` | `1.612` |
| Symmetric SMG Pinned (`κ = 0, h = 0.05`) | `4 x 4` | `0.1212` | `0.327` | `1.79` | `1.98` | `0.0126` | `1.84 σ` | `0.50 / 0.84` | `1.028` | `1.691` |
| Symmetric SMG Pinned (`κ = 0, h = 0.05`) | `6 x 6` | `0.1180` | `0.214` | `1.76` | `2.08` | `0.0196` | `3.27 σ` | `0.80 / 1.43` | `1.002` | `1.519` |
| Control #1 Higgs Pinned (`κ = 4.0, h = 0.05`) | `4 x 4` | `0.6608` | `0.787` | `9.94` | `7.27` | `0.0533` | `2.41 σ` | `3.59 / 9.16` | `1.571` | `1.803` |
| Control #1 Higgs Pinned (`κ = 4.0, h = 0.05`) | `6 x 6` | `0.6359` | `0.718` | `18.59` | `14.53` | `0.1388` | `5.83 σ` | `1.96 / 16.49` | `1.498` | `1.612` |
| Control #2 Explicit Break (`m_break = 0.6`) | `4 x 4` | `0.2566` | `0.528` | `4.51` | `5.27` | `0.2735` | `268.31 σ` | `0.55 / 0.67` | `1.591` | `1.906` |
| Control #2 Explicit Break (`m_break = 0.6`) | `6 x 6` | `0.2617` | `0.501` | `9.06` | `11.39` | `0.2759` | `365.88 σ` | `0.50 / 1.18` | `1.549` | `1.733` |

In Control #1 (`κ_rotor = 4.0 > κ_c`), the `28`-bilinear susceptibility scales with lattice volume (`χ_28(L=6) / χ_28(L=4) = 1.979` against the exact area ratio `V_6 / V_4 = 2.250`, and `χ_φ(L=6) / χ_φ(L=4) = 1.906`) with slow `S^7` Goldstone-mode diffusion (`τ_int(B_max) = 11.17 - 16.83`), compared against `O(1)` volume stability (`1.017` for `χ_28` and `1.086` for `χ_φ`) and fast decorrelation (`τ_int(B_max) = 0.78 - 1.27`) in the symmetric SMG phase. Applying a tiny symmetry-pinning field `h = 0.05` drives the Higgs condensate to `0.1388` (`5.83 σ`) on `6 x 6` vs `0.0196` in symmetric SMG (a `7.1x` separation). In Control #2 (`m_break = 0.6` along `Γ_1`), all four Fano bilinear channels `(0, 1), (2, 3), (4, 5), (6, 7)` light up to `>= 0.2735` (`268.3 σ`, `L = 4`) and `>= 0.2759` (`365.9 σ`, `L = 6`), while all `24` orthogonal channels remain suppressed (`<= 0.0049` on `L = 4` and `<= 0.0039` on `L = 6`).

## Constructive Lean `4.35.0` Theorems and Verification Gates

`code/proof/Vibe/UnquenchedSpin7ChiralSMG.lean` compiles cleanly under Lean `v4.35.0` (`0` warnings, `0` placeholders, `0` custom axioms, `0` classical choice) with exactly five public headline theorems:

| Headline Theorem (`Vibe.UnquenchedSpin7ChiralSMG`) | Exact Constructive Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_usmg_kramers_determinant_nonneg_and_paired_positivity` | General `2n x 2n` symplectic Kramers structure (`J_{2n}^T = -J_{2n}`, `J_{2n}^2 = -I_{2n}`, universal orthogonality `v^H J_{2n} v^* = 0`, norm preservation, involution `K^2 = -I`, conjugate-eigenvalue pairing `M (J_{2n} v^*) = λ^* (J_{2n} v^*)`, and paired-spectrum determinant product `∏_k (λ_k λ_k^*) ∈ R_{>= 0}`), exact `det(M^dag M) = |det M|^2 >= 0`, exact `2 x 2` quaternion `det >= 0`, and `U(2)` sign-problem negative control | General defective Jordan-block algebraic multiplicity is cited from quaternionic linear algebra and checked numerically across all HMC configs, finite-dimensional algebra only |
| `thm_usmg_spin7_28_bilinear_symmetry_cancellation` | Exact `8`-component `Cl(0, 7)` octonion Clifford relations `{Γ_m, Γ_n} = -2 δ_{mn} I_8`, exact `S^7` Yukawa orthogonality `Y(φ)^T Y(φ) = ‖φ‖^2 I_8`, and exact `Z_2^3` flavor sign-flip subgroup inside `Spin(7)` forcing all `28 = C(8, 2)` Majorana bilinear expectation values to vanish on any invariant ensemble | Symmetry identity on unbroken ensembles, does not rule out spontaneous symmetry breaking |
| `thm_usmg_unquenched_reweighting_and_covariance_backreaction` | Strict positivity of Boltzmann partition function `Z_unq > 0` for positive determinant weights `w_i > 0`, exact reweighting identity, and exact covariance shift `⟨O⟩_unq - ⟨O⟩_q = Cov_q(O, w) / ⟨w⟩_q` | Finite-sample exact statistical identity, does not bound finite-sample overlap `N_eff` |
| `thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation` | Exact Velocity-Verlet Jacobian determinant `det J_leapfrog = 1` (Liouville volume preservation) and exact momentum-flip involution `R o Φ_dt o R o Φ_dt = id` guaranteeing Metropolis-Hastings detailed balance | Exact discrete integrator identity on `R^2`, not Markov-chain ergodicity proof |
| `thm_usmg_luttinger_zero_and_two_pole_gap` | Exact Luttinger self-energy `Σ(ω) = +Δ^2 / ω` yields `G(ω) = (ω - Σ(ω))^{-1} = ω / (ω^2 - Δ^2)` with `G(0) = 0`, two symmetric poles `±Δ`, Euclidean Matsubara suppression `|G(i ω)| <= 1 / (2 Δ)`, and zero bilinear mass | Single-particle Green function pole-zero algebra, not dynamical 3+1D composite bound-state decoupling |

Running `test/verify/unquenched-spin7-chiral-smg.ts` (full mode or `--allow-smoke`) executes five fail-closed gates: `USMG-1` (octonion Clifford algebra, Kramers determinant positivity, Pfaffian identity, sign-problem negative control, HMC analytic-vs-FD forces and reversibility), `USMG-2` (unquenched `L = 4, 6` and `2 x 2 x 2` sweeps, HMC chain thermalization and Madras-Sokal `τ_int` audit across all `100` ensembles, exact Pauli-Gursey `2f` singlet and phase-coherent `det_{4x4}` `4f` quartet masses, exact reweighting parity, and both Golterman-Shamir controls), `USMG-3` (zero-dependency Rust hygiene with `#![forbid(unsafe_code)]` and `#![deny(warnings)]`, artifact freshness, and `< 1e-9` TS-to-Rust parity across `27` micro-benchmark observables), `USMG-4` (Lean `4.35.0` static hygiene, private-leak and internal-ID scan, and dossier audit), and `USMG-5` (`10 / 10` live perturbed-computation negative-control mutants killed with zero survivors).
