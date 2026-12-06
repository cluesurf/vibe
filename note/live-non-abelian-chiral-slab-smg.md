# Finite-Subgroup Chiral-Slab Proxy and Isolated `Spin(7)` Mirror-Wall SMG Study

A lattice formulation of chiral gauge theory faces two well-known obstructions. First, any local doubler-free domain-wall regulator puts opposite-chirality Weyl zero modes on opposite walls of a five-dimensional slab, so removing the unwanted mirror fermion without breaking gauge symmetry requires a strong four-fermion interaction that gaps the mirror wall with zero symmetry-breaking bilinear condensate `⟨ψ̄ ψ⟩ = 0`. Second, as Golterman and Shamir emphasized in 2024 and 2025, a single-particle Luttinger zero `G_mirror(0) = 0` does not by itself exclude light dynamical composite mirror bound states (such as three-fermion states) once continuous non-Abelian gauge fields fluctuate dynamically.

This note classifies the module transparently as a **Tier C finite-subgroup (`Q₈`, `2T`) quenched `0+1D` chiral-slab proxy coupled to an isolated ungauged two-site `Spin(7)` SMG self-energy, paired with a one-loop vector-like `D₄*` Abelian QED Ward check and algebraic `Spin(10)` anomaly sums**. It does **not** construct a live dynamical five-dimensional non-Abelian chiral lattice gauge theory, does **not** prove a four-dimensional non-Abelian chiral Ward identity, does **not** pass or resolve the dynamical Golterman-Shamir (2024-2025) composite mirror bound-state test, and does **not** resolve continuous `SU(2)_L` or `Spin(10)` lattice chiral gauge obstructions (all of which remain explicitly open).

All numerical checks are reproduced deterministically by `test/verify/live-non-abelian-chiral-slab-smg.ts` (seven fail-closed gates, eight live perturbed negative-control mutants killed with zero survivors, wall time `~0.52 s`, RSS `< 250 MB`). Exact finite-algebra and single-gap rational identities are formalized in `code/proof/Vibe/LiveNonAbelianChiralSlabSMG.lean` (five headline theorems plus one private auxiliary boundary theorem, zero placeholders, zero custom axioms).

## Finite-Subgroup Matrix Covariance and Bulk Domain-Wall Mass Obstruction

In the four-component Weyl basis with `γ₅ = diag(−I₂, +I₂)`, the chiral projectors `P_L = (I − γ₅) / 2` and `P_R = (I + γ₅) / 2` satisfy `P_L² = P_L`, `P_R² = P_R`, `P_L P_R = P_R P_L = 0`, `P_L + P_R = I`, and `P_L ≠ P_R` (`thm_lncs_chiral_projector_algebra_and_block_split`). For a pure kinetic hopping operator with no bulk mass coupling between `L` and `R`, the asymmetric link operator `W_chiral(U_e) = P_L ⊗ U_e + P_R ⊗ I₂` couples left-handed doublets to finite-subgroup matrices `U_e ∈ Q₈` or `2T = SL(2, 3)` while leaving right-handed modes sterile (`thm_lncs_q8_and_2t_asymmetric_chiral_covariance`).

Gate `LNCS-1` explicitly separates what is covariant from what breaks invariance:

- On a `2 × 2` periodic kinetic plaquette with zero `L ↔ R` mass term, left-only gauging (`asymmetricLeftOnly = true`) is locally covariant to machine precision (`0.0 × 10⁰` for both `Q₈` and `2T`, versus `4.90` on the broken-link negative control), and the `D₄` root system satisfies exact fourth-moment rotational isotropy (`0` split versus `24` on `ℤ⁴`).
- On the five-dimensional Kaplan-Shamir domain-wall slab (`L_s = 4`, Gate 1d), exact gauge covariance (`0.0 × 10⁰`) holds only for **vector-like gauging** (`asymmetricLeftOnly = false`, `U_L = U_R`). True left-only gauging (`asymmetricLeftOnly = true`) explicitly breaks bulk domain-wall mass invariance (Frobenius error `15.26`, confirmed both in Gate 1d and live mutant `M2`) because the bulk Kaplan-Shamir mass term couples gauged `L(s)` directly to ungauged `R(s)`.

## Isolated Ungauged `Spin(7)` Cayley SMG Cluster

Gate `LNCS-2` and theorem `thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate` diagonalize the `14`-term `Spin(7)` Cayley four-form interaction (seven Fano triples and their seven dual complements across eight Majorana modes) on isolated ungauged one-site (`16`-dimensional) and two-site (`256`-dimensional, `128` even plus `128` odd) clusters at `g_SMG = 0.15` and `t_mir = 0.25`.

The single-site matrix satisfies `H³ + 12 H² − 28 H = 0`, giving unique ground-state eigenvalue `−14` (`|Ω₁₆⟩ = |0110⟩ − |1001⟩`), single-particle gap `Δ₀ = 14 g_SMG = 2.100`, even-sector gap `16 g_SMG`, exact commutation with `S_flip |s⟩ = |15 − s⟩`, and `28 / 28` vanishing Majorana bilinear condensates.

| Isolated Ungauged Cluster Model | Hilbert Dimension | Single-Particle Gap `Δ` | Max Bilinear `|⟨i γ_a γ_b⟩|` | Isolated `G(ω = 0)` | Effective Scale `Δ_eff` |
| --- | --- | --- | --- | --- | --- |
| 1-site `Spin(7)` Cayley SMG (`g_SMG = 0.15`) | `16` | `2.1000` | `0.0 × 10⁰` (`28 / 28` zero) | `0.0 × 10⁰` | `2.1000` |
| 2-site `Spin(7)` Cayley SMG (`t_mir = 0.25`) | `256` (`128 + 128`) | `1.9715` | `2.3 × 10⁻¹⁶` (`28 / 28` zero) | `−4.2 × 10⁻¹⁷` | `2.0839` |
| Symmetry-breaking Higgs bilinear control | `16` | `2.0000` | `1.0000` (condensed) | Non-zero gap via `ψ̄ ψ` | Symmetry broken |

## Quenched `0+1D` Chiral-Slab Proxy Over `Q₈` and `2T` Two-Link Ensembles

Gate `LNCS-3` (Tier C) evaluates quenched deterministic Boltzmann averages (no fermion determinant backreaction and no four-dimensional spatial gauge lattice) over all `64` two-link pairs `(U₁, U₂) ∈ Q₈ × Q₈` and all `576` pairs `(U₁, U₂) ∈ 2T × 2T` weighted by the pure-gauge action `S(U₁, U₂) = (1/2) Re Tr(U₁) + (1/2) Re Tr(U₂) + (1/2) Re Tr(U₁ U₂ U₁⁻¹ U₂⁻¹)`. Each two-link pair enters a `0+1D` (`k = (0, 0, k₃)`) momentum-slice slab proxy whose mirror boundary `s = L_s − 1` receives the precomputed isolated ungauged two-site self-energy `Σ_SMG(ω)` unchanged.

Across fifth-dimension widths `L_s ∈ {4, 6, 8, 10}` at `r = 1 − M₅ = 0.4`, the free Kaplan-Shamir residual mass decays as `r^{L_s}` (`2.1549 × 10⁻²`, `3.4409 × 10⁻³`, `5.5050 × 10⁻⁴`, `8.8080 × 10⁻⁵`). Inserting the precomputed isolated two-site `Σ_SMG(ω)` suppresses physical-to-mirror mixing (`5.379 × 10⁻²` down to `2.202 × 10⁻⁴`) while keeping the physical-wall pole residue at `Z_phys → 1 − r² = 0.840000`.

| Group (Quenched 2-Link Proxy) | `β_gauge` | `⟨W_p⟩` | `⟨[U₁, U₂]⟩` | `Var([U₁, U₂])` | `⟨E_L(U)⟩` | `⟨Z_phys⟩` | `⟨Δ_mirror⟩` | `⟨|G_mir(i η)|⟩` (`η = 10⁻⁵`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Q₈` (`64` cfg) | `0.0` | `0.0833` | `0.2500` | `0.9375` | `0.1405` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `Q₈` (`64` cfg) | `0.5` | `0.3305` | `0.6667` | `0.5555` | `0.1280` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `Q₈` (`64` cfg) | `1.0` | `0.5287` | `0.8949` | `0.1992` | `0.1138` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `Q₈` (`64` cfg) | `2.0` | `0.7419` | `0.9945` | `0.0110` | `0.0812` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `Q₈` (`64` cfg) | `4.0` | `0.9376` | `1.0000` | `0.0000` | `0.0221` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `2T` (`576` cfg) | `0.0` | `0.0833` | `0.2500` | `0.2708` | `0.1454` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `2T` (`576` cfg) | `0.5` | `0.2278` | `0.4046` | `0.2811` | `0.1406` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `2T` (`576` cfg) | `1.0` | `0.3921` | `0.5850` | `0.2581` | `0.1330` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `2T` (`576` cfg) | `2.0` | `0.6608` | `0.8690` | `0.1149` | `0.1139` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |
| `2T` (`576` cfg) | `4.0` | `0.8461` | `0.9944` | `0.0056` | `0.0810` | `0.84001` | `2.2200` | `2.30 × 10⁻⁶` |

Because `Σ_SMG(ω)` is precomputed on an isolated ungauged two-site cluster and plugged into a quenched `0+1D` proxy, `⟨Z_phys⟩`, `⟨Δ_mirror⟩`, and `⟨|G_mir(i η)|⟩` remain virtually constant across `β_gauge`. That stability is a property of the fixed ungauged self-energy insertion rather than a proof of non-perturbative stability under live four-dimensional non-Abelian gauge fluctuations.

## Vector-Like `D₄*` Abelian QED Ward Check and `Spin(10)` Anomaly Sums

Gate `LNCS-4` evaluates `computeD4LatticeWardErr`, which checks the **one-loop vector-like Abelian QED Ward identity** `∑_a (e^{i q · r_a} − 1) Π^{ab}(q) = 0` on the twelve positive `D₄` root directions (including the exact diamagnetic tadpole `T_a(k)`) across constant Abelian momentum twists (`5.37 × 10⁻¹⁷` and `7.68 × 10⁻¹⁷`). This check verifies vector-like Abelian lattice current conservation on `D₄*` and is **not** a non-Abelian chiral Ward identity.

Alongside this check, theorem `thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction` verifies that all six algebraic gauge, mixed, gravitational, Witten `SU(2)_L`, and `U(1)_{B−L}` anomaly sums vanish on the complete `16`-Weyl `Spin(10)` generation (`8` doublet components, `4` doublets). Omitting `e_R^c` leaves `15` Weyl fermions with `∑ (6 Y)³ = −216 ≠ 0` and `∑ (6 Y) = −6 ≠ 0`, omitting `ν_R^c` leaves `15` Weyl fermions with `∑ (3 (B−L))³ = −27 ≠ 0`, `∑ 3 (B−L) = −3 ≠ 0`, and odd Weyl count `15`, and omitting one lepton doublet `L_L` leaves `14` Weyl fermions with `3` weak doublets and `∑ su2Weight · (6 Y) = +6 ≠ 0`.

## Isolated Two-Site Luttinger-Zero Diagnostic

Theorem `thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole` proves the exact rational algebraic identity for an isolated single-gap symmetric propagator `G_mirror(ω, Δ) = ω / (ω² − Δ²)` (`G_mirror(0, Δ) = 0`, `Σ_mirror(ω, Δ) = Δ² / ω`, `|G_mirror(i η, Δ)|² ≤ 1 / (4 Δ²)`, and `|ω G_mirror(ω, Δ)| ≤ (4 / 3) (ω / Δ)²` for `|ω| ≤ Δ / 2`), together with monotone exponential decay `0 < r^{L_s + 1} < r^{L_s}` of the 1D wall overlap.

Gate `LNCS-5` (Tier C) checks these single-particle diagnostics on the `L_s = 8` `0+1D` slab proxy driven by the isolated ungauged two-site `Σ_SMG(ω)`:

| Isolated-Self-Energy Proxy Diagnostic (`L_s = 8`) | Measured Value | Scope Note |
| --- | --- | --- |
| Isolated two-site Luttinger zero `|G_mirror(0)|` | `4.2 × 10⁻¹⁷` | Property of isolated ungauged 2-site cluster, not dynamical 3-fermion correlator |
| Mirror-wall zero-frequency residue `Z_mirror(0)` | `2.3 × 10⁻¹¹` | Vanishes (`< 10⁻¹⁰`) versus `Z_mirror = 0.837` at `g_SMG = 0` |
| Self-energy pole matching `|ω Σ_mirror(ω) − Δ_eff²| / Δ_eff²` | `8.26 × 10⁻⁸` | Matches isolated `Σ_mirror(ω) ~ Δ_eff² / ω` (`Δ_eff = 2.0839`) |
| Imaginary resolvent maximum `max_η |G_mirror(i η)|` | `0.2355` | Strictly below algebraic bound `1 / (2 Δ_eff) = 0.2399` |
| Zero-frequency spectral contrast `A_phys(0) / A_mirror(0)` (`η = 10⁻³`) | `3.65 × 10⁶` | Single-particle spectral separation in `0+1D` proxy |
| Single-particle mid-gap peaks (`|ω| < 0.5 Δ_eff`, `Q₈` / `2T`) | `0 / 0` | Does not audit dynamical gauged 3-fermion composite bound states |

## Formal Verification Summary and Open Obstructions

Gate `LNCS-7` executes eight live perturbed negative-control mutants (corrupted `Q₈` plaquette link, true left-only 5D slab gauging breaking bulk domain-wall mass invariance, perturbed `γ₅`, flipped `Spin(7)` Cayley term, `S_flip`-breaking Majorana bilinear mass perturbation, `g_SMG = 0` slab pole restoration, tadpole-omitted `D₄*` Abelian QED Ward identity, and `15`-Weyl anomaly failure) and rejects `8 / 8` through the positive gate predicates (`0` survivors).

Theorem 6 (`thm_lncs_finite_cluster_and_finite_subgroup_epistemic_boundary`) has been demoted to a `private theorem` so only the five substantive algebraic identities remain headlines in `code/proof/Vibe/LiveNonAbelianChiralSlabSMG.lean`. Finite subgroups `Q₈` and `2T`, isolated ungauged two-site clusters, vector-like `D₄*` QED Ward identities, and quenched `0+1D` proxies do not resolve continuous `SU(2)_L` or `Spin(10)` lattice chiral gauge obstructions or the dynamical Golterman-Shamir (2024-2025) composite bound-state obstruction. Both remain explicitly open.

| Headline Theorem (`Vibe.LiveNonAbelianChiralSlabSMG`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_lncs_chiral_projector_algebra_and_block_split` | `P_L² = P_L`, `P_R² = P_R`, `P_L P_R = 0`, `P_L + P_R = I`, `P_L ≠ P_R`, asymmetric `W_chiral` composition | Finite-dimensional matrix algebra only |
| `thm_lncs_q8_and_2t_asymmetric_chiral_covariance` | `Q₈` relations `i² = j² = k² = ijk = −I₂`, `ij ≠ ji`, left-only `Q₈`/`2T` kinetic link covariance, plaquette invariance | Left-only gauging breaks 5D bulk domain-wall mass invariance, continuous `SU(2)_L` and `Spin(10)` remain open |
| `thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction` | `16`-Weyl `Spin(10)` algebraic anomaly sums (including `B−L`) versus `15`-Weyl `-216`, `-6`, `-27`, `-3` obstructions | Algebraic multiplet sum only, not a lattice chiral gauge construction |
| `thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate` | Isolated `14`-term `Spin(7)` minimal polynomial, `Δ₀ = 14 > 0`, `S_flip` commutation, `28 / 28` zero bilinears | Isolated ungauged single-site cluster |
| `thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole` | Isolated single-gap rational identity `G_mirror = ω / (ω² − Δ²)`, `G_mirror(0) = 0`, `Σ_mirror = Δ² / ω`, `r^{L_s}` decay | Dynamical gauged 3-fermion composite bound states (Golterman-Shamir 2024-2025) remain open |
