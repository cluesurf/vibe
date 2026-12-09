# Covariant Multi-Loop Lorentz Protection on the Four-Dimensional D4 Lattice

This technical dossier attacks all four remaining walls of `B-41` (Macroscopic Lorentz Symmetry on `{3,4,3,4}` and `D₄`) left open by the local 12-state unitary register study in [unitary-local-lorentz-balancing.md](./unitary-local-lorentz-balancing.md). Those four open walls were (1) dynamical symmetry protection forcing equal frame step weights (`ε = 0`) without a fine-tuned continuous rate parameter, (2) elimination of the cross-dock 2-vertex mixed-frame phase-lock residual (`Δ ∈ {4, 8}`, `9.32 × 10⁻⁴` at `L = 6` and `7.06 × 10⁻⁴` at `L = 8`) on a single isolated bond with zero spatial disorder, (3) extension beyond 1-loop kinetic tensors to interacting multi-loop diagrams and finite-step non-commutativity, and (4) the bare-rule origin of frame rotation relative to the calm vacuum `|V₁⟩` together with a structural proof of why spatial port twists cannot replace an internal frame register on a multi-dock lattice.

Every numerical audit is produced by the zero-dependency Rust crate in [src/main.rs](../code/compute/physics/covariant-multiloop-lorentz-rust/src/main.rs) (full artifact in [results-full.json](../code/compute/physics/covariant-multiloop-lorentz-rust/results-full.json), `162.6 ms` full wall time, `81.9 ms` smoke wall time, `6/6` Rust unit tests passing with zero warnings and zero `unsafe`), mirrored by the deterministic strict TypeScript implementation in [covariant-multiloop-lorentz-protection.ts](../code/physics/covariant-multiloop-lorentz-protection.ts), audited across `6/6` fail-closed gates with `10/10` live perturbed-computation mutants killed (`0` survivors) in [covariant-multiloop-lorentz-protection.ts](../test/verify/covariant-multiloop-lorentz-protection.ts), and formalized by five constructive Lean `4.35.0` public headline theorems in [CovariantMultiloopLorentzProtection.lean](../code/proof/Vibe/CovariantMultiloopLorentzProtection.lean).

## Scope and Epistemic Boundaries

**Scope:** Exact non-abelian `A₄ ≅ 2T / {±1}` regular-representation Ward identity (`W_g = L_g ⊗ V_g` for all `12` elements `g ∈ A₄`) with the true Dirac-basis `Spin(4)` unitary spinor lift `V_g = U_{W→D} diag(Q(u_g), I₂) U_{W→D}†` (`‖V_g H_f V_g† − H_{g·f}‖_F < 10⁻¹⁴` across all `144` pairs) alongside an explicitly separated cyclic `C₁₂` orbit check on its true `C₁₂^f e₀` axes (`1 / 12` quadrupole matching Pillar 4), purely local `12 / 144` two-bank and `12 / 144 / 1,728` three-bank unitary odometers verified across all asynchronous starting offsets on the shared `W(F₄)`-invariant `D₄ / (L D₄)` Brillouin zone (`L = 6, 8`), exact all-order `2T / {±1}` Schur-Hurwitz rank-2 projection on arbitrary symmetric `4 × 4` tensors, explicit interacting 2-loop boson vacuum-polarization insertion (`Π_b(k)` on `D_c(k)²`, `L = 4, 6`) and non-factorizable overlapping sunset (`L = 4`) across all `12³ = 1,728` mixed frame triples on `D₄`, cyclic vs palindromic Baker-Campbell-Hausdorff (BCH) step-size scaling (`a ∈ {0.16, 0.08, 0.04, 0.02}`), complete exhaustive classification of all `1,152` elements of `W(F₄)` (`576` proper in `W(F₄)⁺`), 0D single-dock `24`-slot `ℤ[ζ₉][1/6]` evolution under `U`, `U_B8 = B₈ ∘ U`, and `U_C12 = C₁₂ ∘ U`, and constructive + live proofs of BOTH multi-dock obstructions (ballistic cyclotron trapping and `B₈` off-diagonal symmetric tensor failure on `T₀₁ = e₀ e₁^T + e₁ e₀^T`).

**Does not prove:** Non-perturbative all-order continuum renormalization-group convergence in interacting 4D quantum field theory, spontaneous dynamical nucleation of `B₈`, `C₁₂`, or `2T / {±1}` frame cycling out of the strictly unmodified bare transition rule `U` acting on `|V₁⟩` alone, resolution of the multi-dock lattice 1-loop Crab Nebula dispersion bound with `0` extra Hilbert bits via `U_B8 = B₈ ∘ U` (explicitly retracted and disproved here by ballistic cyclotron trapping and off-diagonal `T₀₁` obstruction), same-bank distance `d ≥ 2` phase-lock removal under periodic 2- or 3-bank colorings, or chromatic register compression below `12^k` for a `k`-colored lattice beyond local 2-bank bonds and 3-bank triangles.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | Non-abelian `A₄ = 2T / {±1}` transitive regular-representation Ward identity (`W_g = L_g ⊗ V_g` forces `w_f = 1 / 12`, `ε = 0`, and zero quadrupole on the matching `A₄` Hurwitz `FRAME_AXES_12`, cleanly separated from cyclic `C₁₂` which leaves exact `1 / 12`), exact `12 / 144` bijection across all `1,728` offsets, exact `12 / 144 / 1,728` bijection across all `2,985,984` offsets with exact `12`-fold pairwise marginals on `(A, B)`, `(A, C)`, and `(B, C)`, all-order `2T / {±1}` rank-2 annihilation on every symmetric `4 × 4` tensor plus exact rank-4 quartic isotropy, unmodified `|V₁⟩` period-1 vacuum obstruction, `0D` `C₁₂` / `B₈` orbit identities, AND constructive proof of multi-dock cyclotron trapping (`∑ B₈^t = 0`, `∑ C₁₂^t = 0`, `0` drift on all `24` `D₄` root ports) and `B₈` off-diagonal `T₀₁` failure (`‖Q‖_F² = 1/2` vs `0` under `A₄`) | Five unconditional constructive Lean `4.35.0` public headline theorems in `Vibe.CovariantMultiloopLorentzProtection` (`0` sorry, `0` axioms beyond Lean core, `0` warnings) plus `10/10` live mutants killed |
| Tier B | Explicit `48 × 48` `A₄` regular-representation Ward audits (`144`-pair Dirac `Spin(4)` covariance `< 1.63 × 10⁻¹⁵`, `[W_g, H_reg] < 1.56 × 10⁻¹⁵`, `[W_g, U_reg] < 1.09 × 10⁻¹⁵`) vs symmetry-breaking `(108 / 121) ε²` controls, exact `144`-pair `L = 6, 8` single-bond odometer phase-lock annihilation (`> 3.7 × 10¹²×`), explicit 2-loop boson vacuum-polarization insertion (`L = 4, 6`) and overlapping sunset (`L = 4`) across all `1,728` mixed triples on `D₄`, cyclic `O(a²)` vs palindromic `O(a³)` BCH scaling slopes, complete `1,152`-element `W(F₄)` census, live `0D` `24`-slot `ℤ[ζ₉][1/6]` dock trajectories, and live multi-dock `D₄` lattice ballistic walks confirming `0.0` drift under `B₈` and `C₁₂` vs `96 √2 = 135.76` for an internal frame register | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust unit tests, and independent strict TypeScript live cross-checks |
| Tier C | Non-perturbative all-order continuum RG convergence in 4D QFT, whether an excited vacuum background can spontaneously break `|V₁⟩` into an internal 12-frame orbit under unmodified bare `U`, same-bank `d ≥ 2` multi-bank scaling, and `k ≥ 4` global chromatic register compression on 4D lattices | Explicitly open physical questions documented candidly as the remaining frontier of `B-41` |

## 1. Equal-Rate Protection via Non-Abelian A4 Regular Representation and Dirac Spin(4) Lift

Module 4 established that unitarity alone cannot prevent static step-duration rate bias `ε`: breaking frame symmetry leaves an exact `(108 / 121) ε²` quadrupole floor over the `12` Hurwitz frames `FRAME_AXES_12` (`|ε| < 8.433 × 10⁻¹²` required to clear the Crab synchrotron limit). Because those `12` Hurwitz orientations form the **non-abelian alternating group** `A₄ ≅ 2T / {±1}` (maximum element order `3`, strictly non-isomorphic to cyclic `ℤ₁₂`), equal-rate protection on `FRAME_AXES_12` cannot come from a single cyclic generator `C₁₂` or from `Shift₁₂ ⊗ C₁₂`. Instead, Pillar 1 implements the exact **non-abelian `A₄` regular-representation Ward identity** directly on the `48`-dimensional Hilbert space `ℂ¹² ⊗ ℂ⁴`:

```text
V_g = U_{W->D} diag(Q(u_g), I_2) U_{W->D}^dag        (true Dirac-basis Spin(4) lift, g in A_4)
W_g = L_g ⊗ V_g,   L_g |f> = |g · f>                 (left-regular A_4 representation on C^12 ⊗ C^4)
H_reg = sum_{f in A_4} |f><f| ⊗ H_f,   U_reg = exp(-i a H_reg)
V_g H_f V_g^dag = H_{g · f}   <=>   [W_g, H_reg] = 0   and   [W_g, U_reg] = 0   for all 12 g in A_4
```

Here `Q(u_g) ∈ SU(2)` is the exact quaternion-to-`SU(2)` homomorphism and `U_{W→D} = (1 / √2) [[I₂, I₂], [I₂, −I₂]]` is the unitary Weyl-to-Dirac basis transformation intertwining the four Hermitian Dirac-basis Euclidean gamma matrices `γ_ν^D` (`V_g γ_ν^D V_g† = ∑_μ (R_g)_{μν} γ_μ^D`, max intertwiner error `9.51 × 10⁻¹⁶`). Constructing `H_f` covariantly in the Dirac basis from `k_f = R_f k₀`, `s_f = R_f s₀`, and the Module-4 1-loop tensor `C^{(f)} = R_f C^{(0)} R_f^T` produces `12` strictly distinct Hermitian Hamiltonians (minimum pairwise Frobenius separation `0.8436`, Hermiticity error `0.0`) satisfying exact `144`-pair Dirac `Spin(4)` covariance `‖V_g H_f V_g† − H_{g·f}‖_F ≤ 1.62 × 10⁻¹⁵` for every pair `(g, f) ∈ A₄ × A₄`.

Because `A₄` acts transitively on its own `12` elements (`∀ f ∈ A₄, f = f · 0`), commuting with all `12` regular-representation unitaries `W_g` forces `H_f = V_f H₀ V_f†` and `U_f = V_f U₀ V_f†`, hence exact isospectrality (`Tr(U_f^k) = Tr(U₀^k)` to `1.33 × 10⁻¹⁵`), identical effective step weights `w_f = 1 / 12`, and `ε = 0` identically (`thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero`). Notice candidly that a single deterministic cyclic index shift `Shift₁₂` on the `12` labels is not `A₄`-invariant: equal weights are protected by the full non-abelian `A₄` symmetry of the per-frame blocks `{H_f, U_f}` and any `A₄`-equivariant perturbation `[W_g, δH] = 0`, not by cyclic `Shift₁₂`.

In the Rust `48 × 48` audit:

- Exact `A₄` group and Dirac `Spin(4)` lift: projective Hurwitz law error `0.0`, `a4_is_nonabelian = true`, `a4_max_element_order = 3`, `V_g` unitarity error `8.88 × 10⁻¹⁶`, Dirac Clifford intertwiner error `9.51 × 10⁻¹⁶`, `144`-pair covariance `‖V_g H_f V_g† − H_{g·f}‖_F = 1.62 × 10⁻¹⁵`, `W_g` unitarity `3.08 × 10⁻¹⁵`, `U_reg` unitarity `6.95 × 10⁻¹⁶`, `max_g ‖[W_g, H_reg]‖_F = 1.56 × 10⁻¹⁵`, `max_g ‖[W_g, U_reg]‖_F = 1.09 × 10⁻¹⁵`, isospectral trace error `1.33 × 10⁻¹⁵`, and `C^{(f)} = R_f C^{(0)} R_f^T` match `1.26 × 10⁻¹⁵`.
- Separated cyclic `C₁₂` orbit audit: kept strictly distinct from `A₄`, the order-12 Coxeter generator `C₁₂` (`‖C₁₂¹² − I‖_F = 0.0`, `‖[Shift₁₂ ⊗ C₁₂, U₄₈^{C₁₂}]‖_F = 1.00 × 10⁻¹⁵`, equal-weight spread `1.39 × 10⁻¹⁷`) evaluated on its own true orbit axes `C₁₂^f e₀` yields exact quadrupole Frobenius squared `0.083333333333 = 1 / 12`, matching Pillar 4 with zero contradiction.

| Perturbation Case | `A₄`-Equivariant | Strength | `max_g ‖[W_g, δH]‖_F` | Measured `ε_eff` | Measured `‖Q‖_F²` | Theory `(108 / 121) ε²` | Measured `|Δc(α)|` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `a4_equivariant_0.01` | yes | `0.01` | `7.93 × 10⁻¹⁸` | `2.78 × 10⁻¹⁷` | `3.47 × 10⁻³³` | `0.0` | `6.58 × 10⁻²⁰` |
| `a4_equivariant_0.05` | yes | `0.05` | `3.90 × 10⁻¹⁷` | `1.39 × 10⁻¹⁷` | `9.63 × 10⁻³⁵` | `0.0` | `0.0` |
| `a4_equivariant_0.20` | yes | `0.20` | `1.56 × 10⁻¹⁶` | `0.0` | `9.68 × 10⁻³³` | `0.0` | `6.58 × 10⁻²⁰` |
| `a4_symmetry_breaking_1e-4` | no | `10⁻⁴` | `4.13 × 10⁻³` | `1.00 × 10⁻⁴` | `8.926 × 10⁻⁹` | `8.926 × 10⁻⁹` | `1.292 × 10⁻⁷` |
| `a4_symmetry_breaking_1e-2` | no | `10⁻²` | `4.13 × 10⁻¹` | `1.00 × 10⁻²` | `8.926 × 10⁻⁵` | `8.926 × 10⁻⁵` | `1.292 × 10⁻⁵` |
| `a4_symmetry_breaking_1e-1` | no | `10⁻¹` | `4.13 × 10⁰` | `1.00 × 10⁻¹` | `8.926 × 10⁻³` | `8.926 × 10⁻³` | `1.292 × 10⁻⁴` |

All three `A₄`-equivariant perturbations vanish to machine zero (`|Δc(α)| ≤ 6.58 × 10⁻²⁰`) regardless of amplitude, while all three symmetry-breaking negative controls violate `[W_g, δH] = 0` and land on the exact `(108 / 121) ε²` floor.

## 2. Single-Bond Exact Annihilation of Cross-Site Phase-Lock

Module 4 uncovered a genuine nonlinear cross-dock residual: if two neighboring docks run identical 12-cycles at a fixed constant offset `Δ = (f_y − f_x) mod 12`, the 12 visited pairs `{(t, t + Δ)}` do not span `Fin 12 × Fin 12`, leaving a real mixed-frame 1-loop anisotropy peaking at `Δ ∈ {4, 8}` (`9.32 × 10⁻⁴` at `L = 6` and `7.06 × 10⁻⁴` at `L = 8`). Spatial disorder across thousands of bonds suppressed that residual only as `O(1 / √N_bonds)`.

Pillar 2 eliminates the fixed-offset phase-lock identically on **one single isolated bond** with zero inter-dock communication, zero global clock, and zero spatial disorder by assigning purely local unitary odometer shifts to distinct dock banks:

```text
Bank A (12 states):     f_x(t) = (f_x0 + t) mod 12
Bank B (144 states):    g_y(t) = (g_y0 + t) mod 144,   f_y(t) = (g_y(t) + ⌊g_y(t) / 12⌋) mod 12
Bank C (1,728 states):  h_z(t) = (h_z0 + t) mod 1728,  f_z(t) = (h_z(t) + ⌊h_z(t) / 12⌋ + ⌊h_z(t) / 144⌋) mod 12
```

Every bank advances by a purely local unitary cyclic permutation (`+1 mod 12`, `+1 mod 144`, `+1 mod 1,728`). Because the carry term `⌊g_y(t) / 12⌋` shifts the relative difference `(f_y − f_x) mod 12` by `+1` across every 12-beat sub-block, `thm_cmlp_local_12_144_odometer_bijection_all_async_offsets` proves unconditionally that for ALL `12 × 144 = 1,728` arbitrary starting states `(f_x0, g_y0)`, the map `t ↦ (f_x(t), f_y(t))` is an exact bijection `Fin 144 ≃ Fin 12 × Fin 12`. Similarly, `thm_cmlp_three_bank_1728_odometer_bijection` proves unconditionally that for ALL `12 × 144 × 1,728 = 2,985,984` arbitrary starting states `(f_x0, g_y0, h_z0)`, the map `t ↦ (f_x(t), f_y(t), f_z(t))` is an exact bijection `Fin 1728 ≃ Fin 12 × Fin 12 × Fin 12` whose three pairwise projections `(A, B)`, `(A, C)`, and `(B, C)` each hit every pair in `Fin 12 × Fin 12` exactly `12` times.

Evaluated on the exact `144`-pair analytic 1-loop mixed-frame `D₄ / (L D₄)` Brillouin-zone integrals matching Module 4:

| Torus `L` | `W(F₄)` Diag Sym Err | Fixed `Δ ∈ {4, 8}` Peak `|Δc / g²|` | Uniform `144`-Pair `|Δc / g²|` | Single-Bond `12 / 144` Odometer Max (All `1,728` Offsets) | Suppression Factor |
| --- | --- | --- | --- | --- | --- |
| `L = 6` | `4.66 × 10⁻¹⁵` | `9.320245 × 10⁻⁴` | `8.33 × 10⁻¹⁷` | `2.50 × 10⁻¹⁶` | `3.73 × 10¹²×` |
| `L = 8` | `1.89 × 10⁻¹⁵` | `7.056034 × 10⁻⁴` | `6.25 × 10⁻¹⁷` | `9.02 × 10⁻¹⁷` | `7.82 × 10¹²×` |

All `1,728 / 1,728` two-bank offsets and all `1,728 / 1,728` sampled three-bank offsets pass exact bijection checks in Rust, crushing the single-bond phase-lock residual by more than twelve orders of magnitude to floating-point machine zero with zero spatial disorder.

**Candid chromatic and distance-2 boundary:** Two-bank (`12 / 144`) and three-bank (`12 / 144 / 1,728`) odometers decouple every distinct-bank nearest-neighbor bond `(A, B)` and every 3-bank triangle `(A, B, C)`. Under a periodic `2`- or `3`-bank coloring on an extended lattice, however, **same-bank vertex pairs at graph distance `d ≥ 2`** (such as two Bank-A sites separated by two hops) share the same odometer period (`12`, `144`, or `1,728`) and therefore still retain a fixed-offset phase-lock residual across non-local `d ≥ 2` propagators. Eliminating phase-lock on same-bank pairs up to graph distance `d` requires either a `d`-distance chromatic coloring with `k` banks (register size `12^k`, already `20,736` states for `k = 4` on `D₄`) or spatial disorder across distant vertices. Global chromatic compression below `12^k` for `k ≥ 4` remains Tier C open.

## 3. Multi-Loop W(F4) Protection and Palindromic BCH Scaling

### All-Order Schur-Hurwitz Rank-2 Projection

Using the 12 proper Hurwitz matrices `R_f = L(u_f) ∈ 2T / {±1} ≅ A₄ ⊂ W(F₄)⁺` (`R_f^T R_f = I₄`, `det R_f = +1`, `R_f e₀ = u_f`), `thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole` proves over `ℝ` that for **every** symmetric `4 × 4` tensor `T` (`T^T = T`, whether arising at 1-loop, 2-loop, `n`-loop, or non-perturbatively):

```text
(1 / 12) ∑_{f=0}^{11} R_f T R_f^T = (Tr(T) / 4) I_4
```

Equivalently, any symmetric `4 × 4` tensor `S` invariant under the 12 Hurwitz rotations (including any uniform `144`-pair or `1,728`-triple odometer sum of covariant multi-vertex loop tensors) is identically isotropic (`S = (Tr(S) / 4) I₄`), and the same 12 frames simultaneously annihilate the rank-4 quartic invariant (`∑_f I₄(R_f k) = 6 |k|⁴`). Numerical verification across all `10` basis matrices of `Sym²(ℝ⁴)` records `0.0` maximum discrepancy.

### Explicit 2-Loop Boson Vacuum-Polarization Insertion and Overlapping Sunset on D4

To test genuine interacting 2-loop diagrams beyond algebraic symmetry theorems, we evaluate two distinct 2-loop Yukawa-QED kinetic tensor corrections on the exact `W(F₄)`-invariant `D₄ / (L D₄)` Brillouin zone across all `12³ = 1,728` mixed frame triples `(a, b, c)`:

1. **2-Loop Boson Vacuum-Polarization Insertion (`L = 4` and `L = 6`):** Outer fermion line in frame `a` coupled to a dressed boson propagator `D_c(k)² Π_b(k)` carrying an internal 1-loop fermion vacuum-polarization bubble `Π_b(k)` in frame `b` on the boson line in frame `c`.
2. **2-Loop Non-Factorizable Overlapping Sunset (`L = 4`):** Full two-momentum convolution over `(q₁, q₂) ∈ BZ × BZ` with third propagator at exact abelian group sum `q₁ + q₂ ∈ D₄ / (4 D₄)`, assigning independent frames `(a, b, c)` to the three internal propagators.

| 2-Loop Diagram | `W(F₄)` Sym Err | Fixed Single Frame `|Δc / g⁴|` | Single-Site `12`-Cycle `|Δc / g⁴|` | Fixed-Offset 3-Bank Peak `|Δc / g⁴|` | `12 / 144 / 1,728` 3-Bank Odometer `|Δc / g⁴|` |
| --- | --- | --- | --- | --- | --- |
| Boson Vac-Pol (`L = 4`) | `1.30 × 10⁻¹⁸` | `4.14251 × 10⁻⁴` | `0.0` | `1.74543 × 10⁻³` | `9.76 × 10⁻¹⁹` (`max 24 async: 1.14 × 10⁻¹⁸`) |
| Boson Vac-Pol (`L = 6`) | `3.88 × 10⁻¹⁷` | `1.15319 × 10⁻³` | `5.20 × 10⁻¹⁸` | `5.71994 × 10⁻⁴` | `8.67 × 10⁻¹⁹` (`max 24 async: 4.99 × 10⁻¹⁸`) |
| Sunset (`L = 4`) | `1.11 × 10⁻¹⁵` | `1.78118 × 10⁻³` | `1.11 × 10⁻¹⁶` | `1.94207 × 10⁻⁵` | `1.11 × 10⁻¹⁶` |

Both single-site and 3-vertex mixed-frame 2-loop diagrams exhibit genuine nonzero `O(α²)` splitting on a fixed frame or fixed-offset 3-bank lock, and both are crushed to machine zero (`≤ 1.11 × 10⁻¹⁶`) by the single-site 12-cycle and the purely local `12 / 144 / 1,728` 3-bank unitary odometer.

### Finite-Step BCH Non-Commutativity and Planck-Scale Suppression

Because `[H_f, H_{f'}] ≠ 0`, a finite step size `a > 0` leaves a Baker-Campbell-Hausdorff (BCH) commutator discrepancy between the ordered 12-step unitary product `U_epoch(a)` and the averaged evolution `exp(−12 i a H̄)`. Measuring `‖U_epoch(a) − exp(−12 i a H̄)‖_F` across `a ∈ {0.16, 0.08, 0.04, 0.02}` confirms one full order of suppression from the palindromic 24-state clock (`0..11` followed by `11..0` at half-step `a / 2`):

| Step `a` | Cyclic `U₄₈` Unitary Err | Palindromic `U₉₆` Unitary Err | Cyclic Gen Err | Palindromic Gen Err | Palindromic / Cyclic Gain | Cyclic Purity Defect | Palindromic Purity Defect |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `0.16` | `1.284 × 10⁻⁵` | `4.326 × 10⁻⁶` | `6.689 × 10⁻⁶` | `2.253 × 10⁻⁶` | `2.97×` | `5.972 × 10⁻¹⁰` | `1.377 × 10⁻¹⁰` |
| `0.08` | `2.716 × 10⁻⁶` | `5.828 × 10⁻⁷` | `2.829 × 10⁻⁶` | `6.071 × 10⁻⁷` | `4.66×` | `4.018 × 10⁻¹¹` | `1.011 × 10⁻¹¹` |
| `0.04` | `6.398 × 10⁻⁷` | `7.421 × 10⁻⁸` | `1.333 × 10⁻⁶` | `1.546 × 10⁻⁷` | `8.62×` | `2.489 × 10⁻¹²` | `6.443 × 10⁻¹³` |
| `0.02` | `1.573 × 10⁻⁷` | `9.318 × 10⁻⁹` | `6.555 × 10⁻⁷` | `3.883 × 10⁻⁸` | `16.88×` | `1.522 × 10⁻¹³` | `4.075 × 10⁻¹⁴` |

Fitted log-log slopes confirm cyclic unitary scaling `2.114` (`O(a²)`, effective generator `1.114`, `O(a)`) against palindromic unitary scaling `2.955` (`O(a³)`, effective generator `1.955`, `O(a²)`), yielding a `16.88×` palindromic reduction already at `a = 0.02`. At Planck lattice spacing (`E_Pl = 1.22089 × 10¹⁹ GeV`), the quadratic suppression factor `(a E)²` is `6.71 × 10⁻³⁵` at `100 GeV` and `6.71 × 10⁻²⁹` at `100 TeV`. Non-perturbative continuum all-order RG convergence remains explicitly Tier C open.

## 4. Bare-Rule Origin 0D Dock Audit and Multi-Dock Obstructions

Pillar 4 investigates whether frame averaging can be achieved with `0` extra Hilbert-space bits by composing a native `W(F₄)⁺` spatial port permutation (`B₈` or `C₁₂`) with the bare `24`-slot 24-cell dock rule `U`, or whether an internal register `ℋ_frame = ℂ¹²` is structurally forced on a multi-dock lattice. An exhaustive census of all `|W(F₄)| = 1,152` signed root symmetries (`576` proper in `W(F₄)⁺`) combined with live multi-dock `D₄` lattice walks and off-diagonal tensor checks (formalized in `thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction`) **retracts any claim that `U_B8 = B₈ ∘ U` resolves the multi-dock lattice Crab Nebula dispersion bound with `0` extra bits**, and proves two structural obstructions:

1. **Exact `|V₁⟩` vacuum obstruction:** Because the unmodified bare rule fixes the calm vacuum (`U|V₁⟩ = |V₁⟩`), iterating `U` for any number of beats `t` leaves `|V₁⟩` stationary (`period = 1`). No 12-orientation cycle can nucleate spontaneously out of `|V₁⟩` alone without either an excited background state or an explicit register / rule modification.
2. **0D single-dock port-symmetry and external diagonal-tensor census (`|W(F₄)| = 1,152`):**
   - Across all `1,152` elements of `W(F₄)`, the maximum cycle length on the `12` antipodal lines is **`6`** (`0` elements induce a single 12-cycle on antipodal lines).
   - **Order-12 Coxeter twist `C₁₂` (`96` elements in `W(F₄)⁺`, `C₁₂⁶ = −I₄`):** Acts as two `12`-cycles on the `24` directed roots and two `6`-cycles on the `12` antipodal lines. On an isolated 0D single dock it preserves `|V₁⟩`, exact unit norm, reversibility, and charge `Q` over `ℤ[ζ₉][1/6]`. As an external static tensor average it annihilates the rank-4 quartic invariant `I₄(k)` (`1.11 × 10⁻¹⁶`) and cuts the rank-2 `e₀ e₀^T` quadrupole by `9×` to an irreducible `1 / 12 = 0.083333333333` floor (`0` of `96` order-12 Coxeter elements vanish on rank-2).
   - **Order-8 signed shift `B₈` (`144` elements in `W(F₄)⁺`, `B₈(x₀, x₁, x₂, x₃) = (−x₃, x₀, x₁, x₂)`, `B₈⁴ = −I₄`):** Acts as three `8`-cycles on the `24` roots and three `4`-cycles on the `12` antipodal lines. On an isolated 0D single dock it preserves `|V₁⟩`, unit norm, reversibility, and charge `Q`. As an external static **diagonal**-tensor average it annihilates `e₀ e₀^T` (`0.0`) and diagonal 1-loop tensors `diag(c₀, c_s, c_s, c_s)` (`1.39 × 10⁻¹⁷` on the shared `D₄ / (8 D₄)` BZ), while leaving nonzero rank-4 quartic anisotropy (`4.065 × 10⁻²`).
3. **Multi-Dock Obstruction 1 (Ballistic Cyclotron Trapping):** On a multi-dock `D₄` lattice where every beat applies the lattice shift `S` followed by the spatial port rotation `B₈` or `C₁₂`, exact matrix cancellation `∑_{t=0}^7 B₈^t = 0` and `∑_{t=0}^{11} C₁₂^t = 0` (`‖∑‖_F = 0.0` in both Lean and Rust) forces **every** ballistic ray from all `24 / 24` initial `D₄` root ports into a closed period-8 or period-12 cyclotron loop with exact net displacement **`0.0`** (maximum excursion bounded at `3.4641` for `B₈` and `4.8990` for `C₁₂`, net drift `0.0` after `96` beats). Spatial port rotation therefore destroys ballistic propagation and 4-momentum conservation, whereas an internal `A₄` register `ℋ_frame = ℂ¹²` leaves spatial momentum `k` untouched (exact net displacement `96 √2 = 135.7645` after `96` beats).
4. **Multi-Dock Obstruction 2 (Off-Diagonal Symmetric Tensor Failure of `B₈`):** Even at the static tensor level, `B₈` only annihilates diagonal tensors. Evaluated on the off-diagonal symmetric tensor `T₀₁ = e₀ e₁^T + e₁ e₀^T`, the 8-beat `B₈` orbit average leaves exact nonzero Frobenius squared **`0.500000`** (`1 / 2`, eigenvalue spread `√2 / 2 = 0.707107`), whereas the `12`-state `A₄` Hurwitz internal register annihilates `T₀₁` and all `10 / 10` basis tensors of `Sym²(ℝ⁴)` identically (`0.0`).

| Mechanism | Extra Hilbert Bits | Scope | `L = 8` `D₄ / (8 D₄)` Diag 1-Loop `|Δc / g²|` | Off-Diag `T₀₁` `‖Q‖_F²` | Rank-4 Quartic Err | `96`-Beat Multi-Dock Drift (`24` Ports) | Multi-Dock Crab Resolved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Unmodified bare `U` | `0` | Multi-dock | `1.292 × 10⁻²` | `2.000000` | nonzero | `135.76` (`96 √2`) | no |
| 0D Coxeter twist `U_C12 = C₁₂ ∘ U` | `0` | 0D dock / static | nonzero (`1 / 12` floor) | nonzero | `1.11 × 10⁻¹⁶` | `0.0` (trapped, max `4.90`) | **no (retracted)** |
| 0D signed shift `U_B8 = B₈ ∘ U` | `0` | 0D dock / static diag | `1.39 × 10⁻¹⁷` (static diag only) | `0.500000` (`1 / 2`) | `4.065 × 10⁻²` | `0.0` (trapped, max `3.46`) | **no (retracted)** |
| Hurwitz `A₄` internal register `ℋ_frame = ℂ¹²` | `log₂ 12` | Multi-dock (`A₄`) | `6.25 × 10⁻¹⁷` (`0.0` exact) | `0.0` (all `10/10` `Sym²`) | `0.0` (exact) | `135.76` (`96 √2`) | yes (1- & 2-loop on `D₄`) |

Both Module 4 and Module 14 evaluate the unmodified single-frame `L = 8` 1-loop dispersion splitting on the identical `W(F₄)`-invariant `D₄ / (8 D₄)` Brillouin zone, reporting the exact shared value `1.2920109356 × 10⁻²` (`1.292 × 10⁻²`). Pillar 4 therefore establishes structurally why a `0`-bit spatial port twist cannot replace an internal frame register: preserving ballistic `4`-momentum transport AND annihilating all `10 / 10` symmetric rank-2 tensors alongside rank-4 quartic dispersion requires an internal `12`-state `A₄` register `ℋ_frame = ℂ¹²` (paired with `12 / 144 / 1,728` local bank odometers for cross-dock protection).

## 5. Formal Lean 4.35.0 Certificates and Mutant Audit

Five constructive public Lean `4.35.0` headline theorems in [CovariantMultiloopLorentzProtection.lean](../code/proof/Vibe/CovariantMultiloopLorentzProtection.lean) compile with zero errors and zero warnings under `leanprover/lean4:v4.35.0` and pass static hygiene audit gate `CMLP-5` (zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, `open Classical`, `lemma`, bare `import Mathlib`, or private path leaks):

1. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero`
2. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_local_12_144_odometer_bijection_all_async_offsets`
3. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_three_bank_1728_odometer_bijection`
4. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole`
5. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction`

Gate `CMLP-6` in [covariant-multiloop-lorentz-protection.ts](../test/verify/covariant-multiloop-lorentz-protection.ts) runs `10` live perturbed-computation negative controls via `runMutantSuite` (`CMLP-M1` through `CMLP-M10`), verifying `10/10` killed (`0` survivors): `A₄`-breaking bias (`ε = 10⁻⁴`), unrotated Weyl-basis spinor substituted onto Dirac-basis `H_f`, carry-free Bank B odometer, bad-modulus `132` Bank B odometer, missing `/ 144` carry in Bank C odometer, 11-of-12 truncated Hurwitz average, fixed-frame 2-loop boson vacuum-polarization insertion without averaging, repeated forward non-palindromic clock, claiming `B₈` annihilates off-diagonal `T₀₁`, and claiming multi-dock `B₈` preserves ballistic transport over `96` beats.
