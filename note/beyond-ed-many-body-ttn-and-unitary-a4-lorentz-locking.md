# Beyond-ED `3^N` Many-Body MPO-TTN and Purely Unitary `A₄` Lorentz Locking

This module closes two explicit boundaries left open by earlier finite-memory exact diagonalization and dissipative frame-synchronization models. First, Part 1 scales matrix-free **Matrix Product Operator DMRG / linear Tree Tensor Network (`MPO-DMRG/TTN`)** strictly beyond desktop exact-diagonalization memory across `N = 8, 10, 12, 16, 20, 24`, reaching `3²⁴ = 282,429,536,481` basis states (`2.259436 TB` dense `f64`) inside `4.491165 MB` of working memory (`479,778.92×` RAM compression and `5,045,727.24×` parameter compression) with **zero dense `3^N` vector allocated for `N ≥ 12`**, exact MPO-squared operator variance `σ_H² = ⟨ψ|W ⊗ W|ψ⟩ − ⟨ψ|W|ψ⟩²`, and certified Kato-Temple bracket width `1.241855 × 10⁻⁸` at `N = 24`. Second, Part 2 replaces dissipative relaxation with **strictly unitary (zero Lindblad and zero dissipation) spontaneous `A₄` Lorentz frame-locking** driven by `A₄`-covariant unitary recoil from the 12-state `A₄` orientation register into the `18`-port `{3,4,3,4}` branching bulk (`‖U†U − I‖₂ = 5.402 × 10⁻¹⁶`, exact forward-then-backward unitary time-reversal error `2.537 × 10⁻¹⁵`, and `16,854.02×` mean local `Sym²₀(ℝ⁴)` anisotropy suppression).

Every observable is cross-checked to `< 10⁻⁹` between the pure TypeScript engine [beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts](../code/physics/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts) and the zero-dependency Rust crate [beyond-ed-ttn-unitary-a4-rust](../code/compute/physics/beyond-ed-ttn-unitary-a4-rust/src/main.rs) (`4/4` debug and release unit tests, zero external crates, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, writing `results-full.json` and `results-smoke.json`), audited fail-closed by [test/verify/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts](../test/verify/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts) (`7/7` gates passing and `10/10` live perturbed-computation mutants killed), and backed by five constructive Lean `4.35.0` headline theorems in [BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean](../code/proof/Vibe/BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact exponential Hilbert-space scaling through `3²⁴ = 282,429,536,481` (`2,259,436,291,848 > 2 × 10¹²` bytes dense) against the polynomial TTN ceiling `∑ b_L · 3 · b_R ≤ N · 3 · χ²` (`73,728` at `N = 24, χ = 32`, `> 3.8 × 10⁶×` compression and `n · 3 · 32² < 3^n` for all `n ≥ 10`), constructive variational Rayleigh-Ritz upper bound, energy-variance identity `σ_H² = ⟨H²⟩ − E² ≥ 0`, unconditional Weinstein nearest-eigenvalue and ground-state lower bounds, quadratic-variance Kato-Temple lower bound `E − σ_H² / (E₁ − E) ≤ λ₀ ≤ E` with strict tightening over Weinstein, exact 12-element `A₄ = 2T / {±1}` orthogonality and annihilation of every traceless symmetric tensor in `Sym²₀(ℝ⁴)` with covariant dark-state annihilation `H_int |Φ_sym, vac⟩ = 0` and exact bulk-recoil decoupling, exact finite-dimensional unitary norm preservation `‖U ψ‖² = ‖ψ‖²` and all-time reversal `(U†)^t U^t = I`, closed-system anisotropy-energy conservation and bare-`U₀` fixed-frame no-go obstruction, and strict `18`-port bulk capacity and passband dominance (`D + 1 < 18^D`, `2 t_hop < 2 t_hop √18`) | Five kernel-checked Lean `4.35.0` theorems (`thm_beua_*`, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, `lemma`, or `open Classical`), independent TS/Rust parity (`< 10⁻⁹`), and `10/10` live perturbed-computation mutants killed |
| **Tier B** | Matrix-free 2-site MPO-DMRG/TTN (`D_W = 6`, `J₁ = 0.65`, `J₂ = 0.12`, `h = 1.0`, `g_chiral = 0.15`) across `N = 8, 10, 12, 16, 20, 24` (`χ = 16, 24, 32`), matching full-`3^N` Lanczos ED at `N = 8, 10` to `9.198 × 10⁻¹²` and dense variance `‖(H − E)|ψ⟩‖²` to `1.193 × 10⁻¹²` (`max_raw_negative_glitch = 0`), delivering at `N = 24, χ = 32` variational ground energy `E₀ = −52.585575`, certified first-excited lower bound `E₁_lb = −51.719001`, operator std `σ_H = 1.037381 × 10⁻⁴`, Weinstein bound `−52.585679`, Kato-Temple lower bound `−52.585575` (width `1.241855 × 10⁻⁸`), central Schmidt entropy `S_vN = 0.280885` versus `0.0` product control, `55,974` MPS parameters (`5,045,727.24×` compression), and `4.491165 MB` working RAM (`479,778.92×` compression), plus strictly unitary `18`-port `{3,4,3,4}` bulk-recoil `A₄` locking (`D = 64`, `‖U†U − I‖₂ = 5.402 × 10⁻¹⁶`, `‖U†U − I‖_F = 1.826 × 10⁻¹⁵`, `max |‖ψ(t)‖² − 1| = 1.776 × 10⁻¹⁵`, time-reversal error `2.537 × 10⁻¹⁵`, `16,854.020849×` mean suppression and `8,263.151346×` worst-case late-window suppression, dark-state fidelity `0.9999997`), outperforming the equal-coupling same-dimension `1`-port 1D chain by `2,835.588463×`, the band-matched finite 1D cavity by `2,274.399892×`, and the isolated `g = 0` husk by `6,534.475689×`, paired with a live un-projected 40-node complex Hermitian tree-plaquette control (`‖U†U − I‖₂ = 8.137 × 10⁻¹⁶`, `4.647614×` cleaner than the unphased depth-3 cavity) | Deterministic pure Rust (`results-full.json`, `results-smoke.json`) and independent pure TypeScript engine verified fail-closed |
| **Tier C** | Explicitly **OPEN** boundaries: literal un-renormalized physical simulation at the cosmological `3.51 × 10⁷⁶`-site scale and spontaneous nucleation of the `12`-state `A₄` frame register itself out of unmodified 0-frame `U₀` without an explicit orientation degree of freedom | Explicitly encoded in `epistemic_ledger`, Lean theorem `thm_beua_scale_ceiling_and_bare_nucleation_tier_c_honesty`, and enforced fail-closed in the verifier |

## Part 1 Matrix-Free `3^N` Many-Body MPO-DMRG Beyond Desktop ED Memory

Part 1 solves the non-integrable interacting qutrit (`d = 3`) `U_*`-derived chiral `ℤ₃` clock plus next-nearest-neighbor Hamiltonian on `ℋ_N = (ℂ³)^{⊗ N}` with parameters `J₁ = 0.65`, `J₂ = 0.12`, `h = 1.0`, and `g_chiral = 0.15`:

```
H_N = -J_1 sum_{i=0}^{N-2} (Z_i Z_{i+1}^dag + h.c.) - J_2 sum_{i=0}^{N-3} (Z_i Z_{i+2}^dag + h.c.)
      - h sum_{i=0}^{N-1} (X_i + X_i^dag) + g_chiral sum_{i=0}^{N-2} i (Z_i Z_{i+1}^dag - h.c.)
```

In the real diagonal basis `Z = C + i S` with `C = diag(1, −1/2, −1/2)` and `S = diag(0, √3/2, −√3/2)`, `H_N` admits an exact `D_W = 6` Matrix Product Operator `W` with only `11` nonzero `3 × 3` operator blocks. Every ground state is optimized by warm-started canonical 2-site MPO-DMRG (`χ = 1 → 16 → 24 → 32`), and the first excited state `|ψ₁⟩` is computed by orthogonalized 2-site DMRG targeting `H_N + w |ψ₀⟩⟨ψ₀|` (`w = 10.0`), yielding a rigorous Weinstein first-excited lower bound `E₁_lb = E₁^DMRG − σ_{H,1} − 10 |⟨ψ₀|ψ₁⟩|`.

Operator variance `σ_H²` is computed strictly matrix-free by contracting the exact `D_W² = 36`-bond MPO-squared tensor `⟨ψ|W ⊗ W|ψ⟩ − E₀²` with zero intermediate truncation and cross-checked against the shift-stabilized MPO `⟨ψ|(W − (E₀/N) I)²|ψ⟩`. At `N = 8` (`dim = 6,561`) and `N = 10` (`dim = 59,049`), exact Lanczos ED (`ed_res0 ≤ 1.323 × 10⁻¹³`, `ed_res1 ≤ 1.081 × 10⁻¹³`) confirms ground-energy parity `≤ 9.198 × 10⁻¹²` and dense variance parity `≤ 1.193 × 10⁻¹²`. Above `N = 10`, zero dense `3^N` vectors are ever allocated.

Summary across all six chain lengths at maximum bond dimension `χ = 32`:

| Sites `N` | `dim = 3^N` | Dense `f64` RAM | MPS Params | Working RAM | `E₀^DMRG` | `E₁_lb` | `σ_H` | Kato-Temple Width | Central `S_vN` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`8`** | `6,561` | `52.5 KB` | `6,822` | `2.25 MB` | `−17.355115` | `−16.206286` | `2.489 × 10⁻⁶` | `5.819 × 10⁻¹²` | `0.270358` |
| **`10`** | `59,049` | `472.4 KB` | `12,966` | `2.85 MB` | `−21.758863` | `−20.700938` | `1.181 × 10⁻⁵` | `1.330 × 10⁻¹⁰` | `0.275899` |
| **`12`** | `531,441` | `4.25 MB` | `19,110` | `3.08 MB` | `−26.162666` | `−25.163503` | `2.338 × 10⁻⁵` | `5.471 × 10⁻¹⁰` | `0.278488` |
| **`16`** | `43,046,721` | `344.37 MB` | `31,398` | `3.55 MB` | `−34.970299` | `−34.040635` | `4.892 × 10⁻⁵` | `2.574 × 10⁻⁹` | `0.280330` |
| **`20`** | `3,486,784,401` | `27.89 GB` | `43,686` | `4.02 MB` | `−43.777937` | `−42.887053` | `8.131 × 10⁻⁵` | `7.422 × 10⁻⁹` | `0.280774` |
| **`24`** | `282,429,536,481` | `2.259436 TB` | `55,974` | `4.491165 MB` | `−52.585575` | `−51.719001` | `1.037 × 10⁻⁴` | `1.242 × 10⁻⁸` | `0.280885` |

Convergence across bond dimensions at `N = 24` (`3²⁴ = 282,429,536,481`, `2.259436 TB` dense):

| Bond Dim `χ` | MPS Params | Param Compression | Working RAM | RAM Compression | `E₀^DMRG` | `σ_H` | Kato-Temple Lower Bound | Central `S_vN` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`1` (product)** | `72` | `3.92 × 10⁹×` | `0.005 MB` | `4.75 × 10⁸×` | `−47.999995` | `4.593854` | `−52.593850` (Weinstein) | `0.000000` |
| **`16`** | `14,868` | `1.90 × 10⁷×` | `1.16 MB` | `1.86 × 10⁶×` | `−52.585574` | `2.180 × 10⁻³` | `−52.585580` | `0.280881` |
| **`24`** | `32,580` | `8.67 × 10⁶×` | `2.57 MB` | `8.38 × 10⁵×` | `−52.585575` | `3.506 × 10⁻⁴` | `−52.585575` | `0.280885` |
| **`32`** | `55,974` | `5.05 × 10⁶×` | `4.491165 MB` | `479,778.92×` | `−52.585575` | `1.037 × 10⁻⁴` | `−52.585575` | `0.280885` |

## Part 2 Purely Unitary `A₄` Lorentz Frame-Locking via `18`-Port Bulk Recoil

Part 2 constructs a strictly unitary closed quantum system `H_tot = H_husk_A4 ⊗ I_bulk + I_husk ⊗ H_bulk_18 + H_int` with zero Lindblad operators, zero external thermostat, and zero dissipation. On the `12`-state `A₄ = 2T / {±1}` orientation register `ℂ¹²`, the exact `A₄`-bi-invariant Cayley Laplacian (`J₂ = 0.20`, `J₃ = 0.15`, covariance error `0.0`) places the uniform symmetric state `|Φ_sym⟩ = (1/√12) ∑_{f ∈ A₄} |f⟩` at exact zero energy (`−6.661 × 10⁻¹⁶`) with zero local `Sym²₀(ℝ⁴)` anisotropy (`1.120 × 10⁻¹⁶`), while lifting the `11` anisotropic irreps to positive excitation energies `Δ₁ = 1.80` (`1', 1''`, dim `2`) and `Δ₃ = 2.00` (`3 × 3`, dim `9`).

The Hermitian `A₄`-covariant recoil coupling `H_int = g_recoil ∑_{m=1}^{11} (|Φ_sym⟩⟨Φ_m| ⊗ |r=0, m⟩⟨vac| + h.c.)` (`g_recoil = 1.15`) annihilates the isotropic ground state identically (`‖H_int |Φ_sym, vac⟩‖ = 4.638 × 10⁻¹⁶`) and transfers every anisotropic excitation unitarily into the `18`-port `{3,4,3,4}` branching bulk tree (`t_hop = 0.50`, radial hopping `J₁₈ = t_hop √18 = 2.121320`, passband `[−4.242641, +4.242641]`, depth `D = 64` representing `18⁶⁴` modes). Starting from the maximally symmetry-broken single-frame state `|f₀⟩ ⊗ |vac⟩` (`‖Q_aniso(0)‖_F = √(3/2) = 1.224745`), strict step-by-step unitary evolution `|ψ(t + Δt)⟩ = U(Δt)|ψ(t)⟩` (`Δt = 1.0`, `T = 28.0`) drains the anisotropic sector into the bulk so the exact partial trace `ρ_husk(t) = Tr_bulk(|ψ(t)⟩⟨ψ(t)|)` locks onto `|Φ_sym⟩⟨Φ_sym|`:

| Scenario | Branching `b` | Depth `D` | `‖U†U − I‖₂` | Reversal Error | Late Mean `‖⟨Q⟩‖_F` | Mean Suppression | Dark Fidelity | Ratio vs `18`-Port |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`18`-Port `{3,4,3,4}` Bulk** | `18` | `64` | `5.402 × 10⁻¹⁶` | `2.537 × 10⁻¹⁵` | `7.267 × 10⁻⁵` | `16,854.020849×` | `0.9999997` | `1.00×` |
| **`1`-Port 1D Chain (Same Dim)** | `1` | `64` | `4.622 × 10⁻¹⁶` | `2.317 × 10⁻¹⁵` | `0.206056` | `5.94×` | `0.402851` | `2,835.588463×` |
| **Band-Matched 1D Cavity** | `1` | `6` | `3.804 × 10⁻¹⁶` | `2.582 × 10⁻¹⁵` | `0.165276` | `7.41×` | `0.719768` | `2,274.399892×` |
| **Isolated `A₄` Husk (`g = 0`)** | `18` | `64` | `5.241 × 10⁻¹⁶` | `1.221 × 10⁻¹⁵` | `0.474846` | `2.58×` | `0.083333` | `6,534.475689×` |
| **Live 40-Node Phased Tree** | `3` | `3` | `8.137 × 10⁻¹⁶` | `3.194 × 10⁻¹⁵` | `0.039389` | `31.09×` | `0.942667` | `4.647614×` vs D=3 1D |
| **Unphased Depth-3 Cavity** | `3` | `3` | `3.747 × 10⁻¹⁶` | `3.276 × 10⁻¹⁵` | `0.183065` | `6.69×` | `0.604177` | baseline for D=3 |

Across all `28` forward and `28` backward unitary ticks on the primary `18`-port bulk, global norm conservation holds to `1.776 × 10⁻¹⁵`, trace conservation of `ρ_husk(t)` holds to `1.776 × 10⁻¹⁵`, worst-case post-transient anisotropy stays suppressed by `8,263.151346×` (`max ‖⟨Q⟩‖_F = 1.482 × 10⁻⁴`), and exact backward evolution recovers `|ψ(0)⟩` to `2.537 × 10⁻¹⁵`, proving zero information erasure. On the isolated `g = 0` husk control, anisotropy energy is conserved to `1.998 × 10⁻¹⁵` with perpetual recurrence. On the live un-projected 40-node multi-branch complex Hermitian tree with non-gaugeable chiral `ℤ₃` sibling plaquette fluxes and deterministic branch detuning, post-reflection anisotropy is suppressed `4.647614×` below the unphased 4-shell cavity of identical depth `D = 3`.

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean](../code/proof/Vibe/BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean) carry explicit `Scope:` and `Does not prove:` contracts and compile cleanly under Lean `4.35.0` with zero warnings:

1. `Vibe.BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.thm_beua_mpo_ttn_exponential_memory_gap_at_n24`
2. `Vibe.BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.thm_beua_kato_temple_and_weinstein_eigenvalue_brackets`
3. `Vibe.BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.thm_beua_a4_uniform_state_zero_anisotropy_and_covariant_dark_state`
4. `Vibe.BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.thm_beua_unitary_norm_conservation_and_closed_finite_poincare_no_go`
5. `Vibe.BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.thm_beua_scale_ceiling_and_bare_nucleation_tier_c_honesty`
