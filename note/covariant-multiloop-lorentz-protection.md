# Covariant Multi-Loop Lorentz Protection on the Four-Dimensional D4 Lattice

This technical dossier attacks all four remaining walls of `B-41` (Macroscopic Lorentz Symmetry on `{3,4,3,4}` and `D₄`) left open by the local 12-state unitary register study in [unitary-local-lorentz-balancing.md](./unitary-local-lorentz-balancing.md). Those four open walls were (1) dynamical symmetry protection forcing equal frame step weights (`ε = 0`) without a fine-tuned continuous rate parameter, (2) elimination of the cross-dock 2-vertex mixed-frame phase-lock residual (`Δ ∈ {4, 8}`, `9.32 × 10⁻⁴` at `L = 6` and `7.06 × 10⁻⁴` at `L = 8`) on a single isolated bond with zero spatial disorder, (3) extension beyond 1-loop kinetic tensors to interacting multi-loop diagrams and finite-step non-commutativity, and (4) the bare-rule origin of frame rotation relative to the calm vacuum `|V₁⟩`.

Every numerical audit is produced by the zero-dependency Rust crate in [src/main.rs](../code/compute/physics/covariant-multiloop-lorentz-rust/src/main.rs) (full artifact in [results-full.json](../code/compute/physics/covariant-multiloop-lorentz-rust/results-full.json), `154.2 ms` full wall time, `74.8 ms` smoke wall time, `6/6` Rust unit tests passing with zero warnings and zero `unsafe`), mirrored by the deterministic strict TypeScript implementation in [covariant-multiloop-lorentz-protection.ts](../code/physics/covariant-multiloop-lorentz-protection.ts), audited across `6/6` fail-closed gates with `10/10` live perturbed-computation mutants killed (`0` survivors) in [covariant-multiloop-lorentz-protection.ts](../test/verify/covariant-multiloop-lorentz-protection.ts), and formalized by five constructive Lean `4.35.0` public headline theorems in [CovariantMultiloopLorentzProtection.lean](../code/proof/Vibe/CovariantMultiloopLorentzProtection.lean).

## Scope and Epistemic Boundaries

**Scope:** Discrete `W(F₄)` / `2T / {±1} ≅ A₄` conjugacy generation of the 12 local frame unitaries and the exact discrete `ℤ₁₂` Ward identity (`S₁₂ = Shift₁₂ ⊗ G`), purely local `12 / 144` two-bank and `12 / 144 / 1,728` three-bank unitary odometers verified across all asynchronous starting offsets on the exact `144`-pair `D₄ / (L D₄)` Brillouin-zone integrals (`L = 6, 8`), exact all-order `2T / {±1}` Schur-Hurwitz rank-2 projection on arbitrary symmetric `4 × 4` tensors, explicit interacting 2-loop Yukawa-QED rainbow (`L = 4, 6`) and non-factorizable overlapping sunset (`L = 4`) self-energies across all `12³ = 1,728` mixed frame triples on `D₄`, cyclic vs palindromic Baker-Campbell-Hausdorff (BCH) step-size scaling (`a ∈ {0.16, 0.08, 0.04, 0.02}`), complete exhaustive classification of all `1,152` elements of `W(F₄)` (`576` proper in `W(F₄)⁺`), and exact `24`-slot `ℤ[ζ₉][1/6]` dock evolution under unmodified `U`, `U_B8 = B₈ ∘ U`, and `U_C12 = C₁₂ ∘ U`.

**Does not prove:** Non-perturbative all-order continuum renormalization-group convergence in interacting 4D quantum field theory, spontaneous dynamical nucleation of `B₈`, `C₁₂`, or `2T / {±1}` frame cycling out of the strictly unmodified bare transition rule `U` acting on `|V₁⟩` alone, zero-extra-bit simultaneous cancellation of both arbitrary rank-2 multi-loop tensors and rank-4 quartic `I₄(k)` via a single cyclic `W(F₄)` element (which our exhaustive `1,152`-element audit disproves), or chromatic register compression below `12^k` for a `k`-colored lattice beyond local 2-bank bonds and 3-bank triangles.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | `W(F₄)`-conjugated frame isospectrality (`Tr(U_f^k) = Tr(U_0^k)`), discrete `ℤ₁₂` Ward zero (`[S₁₂, δH] = 0` forces `ε_eff = 0` and zero quadrupole), exact `12 / 144` bijection across all `1,728` offsets, exact `12 / 144 / 1,728` bijection across all `2,985,984` offsets with exact `12`-fold pairwise marginals on `(A, B)`, `(A, C)`, and `(B, C)`, all-order `2T / {±1}` rank-2 annihilation on every symmetric `4 × 4` tensor plus exact rank-4 quartic isotropy, unmodified `|V₁⟩` period-1 vacuum obstruction, `C₁₂` exact order-12 root / order-6 line action with exact rank-4 quartic zero and exact `9×` rank-2 drop to `1/12`, and `B₈` exact order-8 rank-2 annihilation on diagonal 1-loop tensors with `0` extra Hilbert bits | Five unconditional constructive Lean `4.35.0` public headline theorems in `Vibe.CovariantMultiloopLorentzProtection` (`0` sorry, `0` axioms beyond Lean core, `0` warnings) plus `10/10` live mutants killed |
| Tier B | Explicit `48 × 48` `ℤ₁₂`-equivariant vs symmetry-breaking Ward audits, exact `144`-pair `L = 6, 8` single-bond odometer phase-lock annihilation (`> 3.7 × 10¹²×`), explicit 2-loop interacting rainbow (`L = 4, 6`) and overlapping sunset (`L = 4`) across all `1,728` mixed triples on `D₄`, cyclic `O(a²)` vs palindromic `O(a³)` BCH scaling slopes, complete `1,152`-element `W(F₄)` census, and live `24`-slot `ℤ[ζ₉][1/6]` trajectories under `U_B8` and `U_C12` | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust unit tests, and independent strict TypeScript live cross-checks |
| Tier C | Non-perturbative all-order continuum RG convergence in 4D QFT, whether an excited vacuum background can spontaneously break `|V₁⟩` into a 12-frame orbit under unmodified bare `U` without adding `B₈` / `C₁₂` or an internal register, and `k ≥ 4` multi-bank register scaling on globally colored 4D lattices | Explicitly open physical questions documented candidly as the remaining frontier of `B-41` |

## 1. Equal-Rate Protection via Discrete W(F4) Conjugacy and Z12 Ward Identity

Module 4 established that unitarity alone cannot prevent static step-duration rate bias `ε`: breaking frame symmetry leaves an exact `(108 / 121) ε²` quadrupole floor that survives arbitrarily many epochs (`|ε| < 8.32 × 10⁻¹²` required to clear the Crab synchrotron limit). Rather than fine-tuning 12 independent step weights `a_f`, Pillar 1 eliminates the continuous parameter `ε` structurally by generating all 12 frame unitaries via discrete `W(F₄)` conjugation of a single canonical operator `U₀`:

```text
U_f = G^f U_0 G^{-f}   (G unitary, G^12 = I, order 12)
U_48 = (Shift_12 ⊗ I_4) ∘ diag(U_0, U_1, ..., U_11)
S_12 = Shift_12 ⊗ G
```

Because `G` is unitary of exact order `12`, every frame gate `U_f` is unitarily similar to `U₀` and therefore strictly isospectral (`Tr(U_f^k) = Tr(U_0^k)` and `‖U_f‖_F² = ‖U_0‖_F²` for all `f` and `k`), locking `a_f = a_0` and `ε = 0` identically (`thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero`). The coupled shift `S₁₂ = Shift₁₂ ⊗ G` commutes strictly with `U₄₈` (`[S₁₂, U₄₈] = 0`). Any block-diagonal perturbation `δH = diag(δH_0, ..., δH_11)` commuting with `S₁₂` satisfies `δH_{f+1} = G δH_f G†`, so its per-frame induced step weights are identically equal (`w_f = w_0`), forcing `ε_eff = 0` and zero static-bias quadrupole to all orders in perturbation strength.

To match the exact 12-frame Yukawa-QED operators `C^{(f)} = R_f C^{(0)} R_f^T` of Module 4 directly, we also construct the exact `Spin(4)` spinor lift `V_f` of the 12 Hurwitz matrices `R_f = L(u_f) ∈ 2T / {±1} ≅ A₄ ⊂ W(F₄)⁺`. In the Rust `48 × 48` audit:

- Conjugator and `U₄₈` verification: `‖G¹² − I‖_F = 0.0`, `‖G† G − I‖_F = 0.0`, `‖U₄₈† U₄₈ − I₄₈‖_F = 1.64 × 10⁻¹⁷`, `‖[S₁₂, U₄₈]‖_F = 1.68 × 10⁻¹⁷`, and maximum isospectral trace discrepancy `6.94 × 10⁻¹⁸` across `k ∈ {1, 2, 3}` and all `12` frames.
- Exact `A₄` spinor lift verification: maximum `V_f` unitarity error `0.0`, maximum isospectral trace error `8.33 × 10⁻¹⁷`, and exact `C^{(f)} = R_f C^{(0)} R_f^T` match `1.26 × 10⁻¹⁵` across all 12 frames.

| Perturbation Case | `ℤ₁₂`-Equivariant | Strength | `‖[S₁₂, δH]‖_F` | Measured `ε_eff` | Measured `‖Q‖_F²` | Theory `(108 / 121) ε²` | Measured `|Δc(α)|` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `z12_equivariant_0.01` | yes | `0.01` | `4.02 × 10⁻¹⁸` | `1.39 × 10⁻¹⁷` | `2.41 × 10⁻³⁴` | `0.0` | `0.0` |
| `z12_equivariant_0.05` | yes | `0.05` | `2.10 × 10⁻¹⁷` | `1.39 × 10⁻¹⁷` | `1.06 × 10⁻³³` | `0.0` | `0.0` |
| `z12_equivariant_0.20` | yes | `0.20` | `8.40 × 10⁻¹⁷` | `2.78 × 10⁻¹⁷` | `0.0` | `0.0` | `0.0` |
| `symmetry_breaking_1e-4` | no | `10⁻⁴` | `1.76 × 10⁻³` | `1.00 × 10⁻⁴` | `8.926 × 10⁻⁹` | `8.926 × 10⁻⁹` | `1.292 × 10⁻⁷` |
| `symmetry_breaking_1e-2` | no | `10⁻²` | `1.76 × 10⁻¹` | `1.00 × 10⁻²` | `8.926 × 10⁻⁵` | `8.926 × 10⁻⁵` | `1.292 × 10⁻⁵` |
| `symmetry_breaking_1e-1` | no | `10⁻¹` | `1.76 × 10⁰` | `1.00 × 10⁻¹` | `8.926 × 10⁻³` | `8.926 × 10⁻³` | `1.292 × 10⁻⁴` |

All three `ℤ₁₂`-equivariant perturbations vanish to machine zero (`|Δc(α)| = 0.0`) regardless of amplitude, while all three symmetry-breaking negative controls violate `[S₁₂, δH] = 0` and land on the exact `(108 / 121) ε²` floor.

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

**Candid chromatic boundary:** Two-bank (`12 / 144`) and three-bank (`12 / 144 / 1,728`) odometers handle arbitrary isolated 2-dock bonds and 3-dock triangles. On a globally `k`-colored lattice where a single vertex touches `k` distinct banks simultaneously (on `D₄`, the lattice chromatic number is `4`), strict simultaneous `k`-vertex orthogonality requires a `k`-th register of size `12^k` (`20,736` states for `k = 4`), so global chromatic compression below `12^k` for `k ≥ 4` remains Tier C open.

## 3. Multi-Loop W(F4) Protection and Palindromic BCH Scaling

### All-Order Schur-Hurwitz Rank-2 Projection

Using the 12 proper Hurwitz matrices `R_f = L(u_f) ∈ 2T / {±1} ≅ A₄ ⊂ W(F₄)⁺` (`R_f^T R_f = I₄`, `det R_f = +1`, `R_f e_0 = u_f`), `thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole` proves over `ℝ` that for **every** symmetric `4 × 4` tensor `T` (`T^T = T`, whether arising at 1-loop, 2-loop, `n`-loop, or non-perturbatively):

```text
(1 / 12) ∑_{f=0}^{11} R_f T R_f^T = (Tr(T) / 4) I_4
```

Equivalently, any symmetric `4 × 4` tensor `S` invariant under the 12 Hurwitz rotations (including any uniform `144`-pair or `1,728`-triple odometer sum of covariant multi-vertex loop tensors) is identically isotropic (`S = (Tr(S) / 4) I₄`), and the same 12 frames simultaneously annihilate the rank-4 quartic invariant (`∑_f I₄(R_f k) = 6 |k|⁴`). Numerical verification across all `10` basis matrices of `Sym²(ℝ⁴)` records `0.0` maximum discrepancy.

### Explicit 2-Loop Interacting Rainbow and Overlapping Sunset on D4

To test genuine interacting 2-loop diagrams beyond algebraic symmetry theorems, we evaluate two distinct 2-loop Yukawa-QED kinetic tensor corrections on the exact `W(F₄)`-invariant `D₄ / (L D₄)` Brillouin zone across all `12³ = 1,728` mixed frame triples `(a, b, c)`:

1. **2-Loop Dressed-Propagator Rainbow (`L = 4` and `L = 6`):** Fermion propagator in frame `a` dressed by an internal 1-loop self-energy in frame `b` inside an outer gauge/Yukawa loop in frame `c`.
2. **2-Loop Non-Factorizable Overlapping Sunset (`L = 4`):** Full two-momentum convolution over `(q₁, q₂) ∈ BZ × BZ` with third propagator at exact abelian group sum `q₁ + q₂ ∈ D₄ / (4 D₄)`, assigning independent frames `(a, b, c)` to the three internal propagators.

| 2-Loop Diagram | `W(F₄)` Sym Err | Fixed Single Frame `|Δc / g⁴|` | Single-Site `12`-Cycle `|Δc / g⁴|` | Fixed-Offset 3-Bank Peak `|Δc / g⁴|` | `12 / 144 / 1,728` 3-Bank Odometer `|Δc / g⁴|` |
| --- | --- | --- | --- | --- | --- |
| Rainbow (`L = 4`) | `1.30 × 10⁻¹⁸` | `4.14251 × 10⁻⁴` | `0.0` | `1.74543 × 10⁻³` | `9.76 × 10⁻¹⁹` (`max 24 async: 1.14 × 10⁻¹⁸`) |
| Rainbow (`L = 6`) | `3.88 × 10⁻¹⁷` | `1.15319 × 10⁻³` | `5.20 × 10⁻¹⁸` | `5.71994 × 10⁻⁴` | `8.67 × 10⁻¹⁹` (`max 24 async: 4.99 × 10⁻¹⁸`) |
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

## 4. Bare-Rule Origin Vacuum Obstruction and Zero-Extra-Bit Twists

Pillar 4 investigates whether frame averaging requires extra Hilbert-space bits (`ℋ_frame = ℂ¹²`) or can arise directly from a native `W(F₄)⁺` port permutation acting on the bare `24`-slot 24-cell dock. An exhaustive programmatic census of all `|W(F₄)| = 1,152` signed root symmetries (`576` proper in `W(F₄)⁺`) reveals a sharp algebraic structure formalized in `thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction`:

1. **Exact `|V₁⟩` vacuum obstruction:** Because the unmodified bare rule fixes the calm vacuum (`U|V₁⟩ = |V₁⟩`), iterating `U` for any number of beats `t` leaves `|V₁⟩` stationary (`period = 1`). No 12-orientation cycle can nucleate spontaneously out of `|V₁⟩` alone without either an excited background state or an explicit bare-dock port twist / internal register.
2. **No single cyclic 12-line orbit exists in `W(F₄)`:** Across all `1,152` elements of `W(F₄)`, the maximum cycle length on the `12` antipodal lines is **`6`** (`0` elements induce a single 12-cycle on antipodal lines). Every one of the `96` order-12 `F₄` Coxeter elements (`C₁₂ = s₁ s₂ s₃ s₄ ∈ W(F₄)⁺`, `det = +1`, `C₁₂⁶ = −I₄`) acts as two `12`-cycles on the `24` directed roots and two `6`-cycles on the `12` antipodal lines.
3. **Exact rank-4 vs rank-2 trade-off between `C₁₂` and `B₈` (both adding `0` extra Hilbert bits):**
   - **Order-12 Coxeter twist `U_C12 = C₁₂ ∘ U`:** Annihilates the rank-4 quartic invariant `I₄(k)` identically (`avg I₄ = (1/2) |k|⁴`, max error `1.11 × 10⁻¹⁶`) and cuts the rank-2 `e₀ e₀^T` quadrupole by an exact factor of `9×` (`3/4 → 1/12 = 0.083333333333`), where the residual `1/12` is strictly nonzero across all `96` order-12 Coxeter elements because `C₁₂` decomposes `ℝ⁴` into two eigenplanes (`e^{±i π/6}` and `e^{±5i π/6}`) carrying unequal projections of `e₀`.
   - **Order-8 proper twist `U_B8 = B₈ ∘ U` (`144` elements in `W(F₄)⁺`, witness `B₈(x₀, x₁, x₂, x₃) = (−x₃, x₀, x₁, x₂)`, `B₈⁴ = −I₄`):** Acts as three `8`-cycles on the `24` roots and three `4`-cycles on the `12` antipodal lines, annihilates the `O(1)` rank-2 quadrupole of `e₀ e₀^T` and every diagonal 1-loop kinetic tensor `diag(c₀, c_s, c_s, c_s)` to **exact zero** (`0.0` exact in Lean, `|Δc / g²| = 1.39 × 10⁻¹⁷` at `L = 8` in Rust) with **`0` extra Hilbert-space bits**, while candidly leaving nonzero rank-4 quartic anisotropy (`0.04065`).
4. **Live `24`-slot `ℤ[ζ₉][1/6]` dock verification:** Evaluating 1-vibe and 2-vibe excitations on the exact 24-slot cyclotomic bare dock under both `U_B8 = B₈ ∘ U` and `U_C12 = C₁₂ ∘ U` confirms `0` extra Hilbert bits, `|V₁⟩` calm-vacuum stationarity over 12 beats, exact unit norm conservation, exact inverse reversibility, and exact charge `Q` conservation on all four live trajectories.

| Bare-Dock Mechanism | Extra Hilbert Bits | Root / Line Order | Rank-2 `e₀` Quad `‖Q‖_F²` | `L = 8` 1-Loop `|Δc / g²|` | Rank-4 Quartic Err | `|V₁⟩` Fixed |
| --- | --- | --- | --- | --- | --- | --- |
| Unmodified bare `U` | `0` | `1 / 1` | `0.750000` | `1.309 × 10⁻²` | nonzero | yes (period `1`) |
| Coxeter twist `U_C12 = C₁₂ ∘ U` | `0` | `12 / 6` | `1 / 12 = 0.083333` (`9×` cut) | nonzero (`C₁₂` floor) | `1.11 × 10⁻¹⁶` (exact `0`) | yes |
| Signed shift `U_B8 = B₈ ∘ U` | `0` | `8 / 4` | `0.0` (exact `0`) | `1.39 × 10⁻¹⁷` (exact `0`) | `4.065 × 10⁻²` | yes |
| Hurwitz `2T / {±1}` register `U₄₈` | `log₂ 12` | `12`-elem group | `0.0` (all sym `4 × 4`) | `6.25 × 10⁻¹⁷` (exact `0`) | `0.0` (exact `0`) | yes |

This sharpens the architectural picture cleanly: eliminating the `O(1)` rank-2 `1`-loop Crab dispersion crisis costs **`0` extra Hilbert bits** via `U_B8 = B₈ ∘ U`, while simultaneously annihilating arbitrary off-diagonal multi-loop symmetric tensors AND rank-4 quartic dispersion requires the full non-cyclic `12`-element Hurwitz group `2T / {±1} ≅ A₄` (carried by the `12`-state unitary register or paired with `12 / 144 / 1,728` local bank odometers for cross-dock protection).

## 5. Formal Lean 4.35.0 Certificates and Mutant Audit

Five constructive public Lean `4.35.0` headline theorems in [CovariantMultiloopLorentzProtection.lean](../code/proof/Vibe/CovariantMultiloopLorentzProtection.lean) compile with zero errors and zero warnings under `leanprover/lean4:v4.35.0` and pass static hygiene audit gate `CMLP-5` (zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, `open Classical`, `lemma`, bare `import Mathlib`, or private path leaks):

1. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero`
2. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_local_12_144_odometer_bijection_all_async_offsets`
3. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_three_bank_1728_odometer_bijection`
4. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole`
5. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction`

Gate `CMLP-6` in [covariant-multiloop-lorentz-protection.ts](../test/verify/covariant-multiloop-lorentz-protection.ts) runs `10` live perturbed-computation negative controls via `runMutantSuite` (`CMLP-M1` through `CMLP-M10`), verifying `10/10` killed (`0` survivors): `ℤ₁₂`-breaking bias (`ε = 10⁻⁴`), scaled non-unitary conjugator `G`, carry-free Bank B odometer, bad-modulus `132` Bank B odometer, missing `/ 144` carry in Bank C odometer, 11-of-12 truncated Hurwitz average, fixed-frame 2-loop rainbow without averaging, repeated forward non-palindromic clock, substituting `C₁₂` for `B₈` on rank-2 cancellation, and sign-flipped order-4 corrupted `B₈`.
