# Finite-Subgroup Chiral-Slab Proxy and Isolated $`\mathrm{Spin}(7)`$ Mirror-Wall SMG Study

A lattice formulation of chiral gauge theory faces two well-known obstructions. First, any local doubler-free domain-wall regulator puts opposite-chirality Weyl zero modes on opposite walls of a five-dimensional slab, so removing the unwanted mirror fermion without breaking gauge symmetry requires a strong four-fermion interaction that gaps the mirror wall with zero symmetry-breaking bilinear condensate $`\langle\bar{\psi} \psi\rangle = 0`$. Second, as Golterman and Shamir emphasized in 2024 and 2025, a single-particle Luttinger zero $`G_{\mathrm{mirror}}(0) = 0`$ does not by itself exclude light dynamical composite mirror bound states (such as three-fermion states) once continuous non-Abelian gauge fields fluctuate dynamically.

This note classifies the module transparently as a **Tier C finite-subgroup ($`Q_8`$, $`2T`$) quenched `0+1D` chiral-slab proxy coupled to an isolated ungauged two-site $`\mathrm{Spin}(7)`$ SMG self-energy, paired with a one-loop vector-like $`D_4^*`$ Abelian QED Ward check and algebraic $`\mathrm{Spin}(10)`$ anomaly sums**. It does **not** construct a live dynamical five-dimensional non-Abelian chiral lattice gauge theory, does **not** prove a four-dimensional non-Abelian chiral Ward identity, does **not** pass or resolve the dynamical Golterman-Shamir (2024-2025) composite mirror bound-state test, and does **not** resolve continuous $`\mathrm{SU}(2)_L`$ or $`\mathrm{Spin}(10)`$ lattice chiral gauge obstructions (all of which remain explicitly open).

All numerical checks are reproduced deterministically by `test/verify/live-non-abelian-chiral-slab-smg.ts` (seven fail-closed gates, eight live perturbed negative-control mutants killed with zero survivors, wall time $`~0.52 s`$, RSS $`< 250 MB`$). Exact finite-algebra and single-gap rational identities are formalized in `code/proof/Vibe/LiveNonAbelianChiralSlabSMG.lean` (five headline theorems plus one private auxiliary boundary theorem, zero placeholders, zero custom axioms).

## Finite-Subgroup Matrix Covariance and Bulk Domain-Wall Mass Obstruction

In the four-component Weyl basis with $`\gamma_5 = \mathrm{diag}(-I_2, +I_2)`$, the chiral projectors $`P_L = (I - \gamma_5) / 2`$ and $`P_R = (I + \gamma_5) / 2`$ satisfy $`P_L^2 = P_L`$, $`P_R^2 = P_R`$, $`P_L P_R = P_R P_L = 0`$, $`P_L + P_R = I`$, and $`P_L \neq P_R`$ (`thm_lncs_chiral_projector_algebra_and_block_split`). For a pure kinetic hopping operator with no bulk mass coupling between $`L`$ and $`R`$, the asymmetric link operator $`W_{\mathrm{chiral}}(U_e) = P_L \otimes U_e + P_R \otimes I_2`$ couples left-handed doublets to finite-subgroup matrices $`U_e \in Q_8`$ or $`2T = \mathrm{SL}(2, 3)`$ while leaving right-handed modes sterile (`thm_lncs_q8_and_2t_asymmetric_chiral_covariance`).

Gate `LNCS-1` explicitly separates what is covariant from what breaks invariance:

- On a $`2 \times 2`$ periodic kinetic plaquette with zero $`L \leftrightarrow R`$ mass term, left-only gauging ($`asymmetricLeftOnly = true`$) is locally covariant to machine precision ($`0.0 \times 10^0`$ for both $`Q_8`$ and $`2T`$, versus 4.90 on the broken-link negative control), and the $`D_4`$ root system satisfies exact fourth-moment rotational isotropy (0 split versus 24 on $`\mathbb{Z}^4`$).
- On the five-dimensional Kaplan-Shamir domain-wall slab ($`L_s = 4`$, Gate 1d), exact gauge covariance ($`0.0 \times 10^0`$) holds only for **vector-like gauging** ($`asymmetricLeftOnly = false`$, $`U_L = U_R`$). True left-only gauging ($`asymmetricLeftOnly = true`$) explicitly breaks bulk domain-wall mass invariance (Frobenius error 15.26, confirmed both in Gate 1d and live mutant `M2`) because the bulk Kaplan-Shamir mass term couples gauged $`L(s)`$ directly to ungauged $`R(s)`$.

## Isolated Ungauged $`\mathrm{Spin}(7)`$ Cayley SMG Cluster

Gate `LNCS-2` and theorem `thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate` diagonalize the 14-term $`\mathrm{Spin}(7)`$ Cayley four-form interaction (seven Fano triples and their seven dual complements across eight Majorana modes) on isolated ungauged one-site (16-dimensional) and two-site (256-dimensional, 128 even plus 128 odd) clusters at $`g_{\mathrm{SMG}} = 0.15`$ and $`t_{\mathrm{mir}} = 0.25`$.

The single-site matrix satisfies $`H^3 + 12 H^2 - 28 H = 0`$, giving unique ground-state eigenvalue $`-14`$ ($`|\Omega_{16}\rangle = |0110\rangle - |1001\rangle`$), single-particle gap $`\Delta_0 = 14 g_{\mathrm{SMG}} = 2.100`$, even-sector gap $`16 g_{\mathrm{SMG}}`$, exact commutation with $`S_{\mathrm{flip}} |s\rangle = |15 - s\rangle`$, and `28 / 28` vanishing Majorana bilinear condensates.

| Isolated Ungauged Cluster Model | Hilbert Dimension | Single-Particle Gap $`\Delta`$ | Max Bilinear $`\vert \langle i \gamma_a \gamma_b\rangle\vert`$ | Isolated $`G(\omega = 0)`$ | Effective Scale $`\Delta_{\mathrm{eff}}`$ |
| --- | --- | --- | --- | --- | --- |
| 1-site $`\mathrm{Spin}(7)`$ Cayley SMG ($`g_{\mathrm{SMG}} = 0.15`$) | 16 | 2.1000 | $`0.0 \times 10^0`$ (`28 / 28` zero) | $`0.0 \times 10^0`$ | 2.1000 |
| 2-site $`\mathrm{Spin}(7)`$ Cayley SMG ($`t_{\mathrm{mir}} = 0.25`$) | 256 (`128 + 128`) | 1.9715 | $`2.3 \times 10^{-16}`$ (`28 / 28` zero) | $`-4.2 \times 10^{-17}`$ | 2.0839 |
| Symmetry-breaking Higgs bilinear control | 16 | 2.0000 | 1.0000 (condensed) | Non-zero gap via $`\bar{\psi} \psi`$ | Symmetry broken |

## Quenched `0+1D` Chiral-Slab Proxy Over $`Q_8`$ and $`2T`$ Two-Link Ensembles

Gate `LNCS-3` (Tier C) evaluates quenched deterministic Boltzmann averages (no fermion determinant backreaction and no four-dimensional spatial gauge lattice) over all 64 two-link pairs $`(U_1, U_2) \in Q_8 \times Q_8`$ and all 576 pairs $`(U_1, U_2) \in 2T \times 2T`$ weighted by the pure-gauge action $`S(U_1, U_2) = (1/2) \mathrm{Re} \mathrm{Tr}(U_1) + (1/2) \mathrm{Re} \mathrm{Tr}(U_2) + (1/2) \mathrm{Re} \mathrm{Tr}(U_1 U_2 U_1^{-1} U_2^{-1})`$. Each two-link pair enters a `0+1D` ($`k = (0, 0, k_3)`$) momentum-slice slab proxy whose mirror boundary $`s = L_s - 1`$ receives the precomputed isolated ungauged two-site self-energy $`\Sigma_{\mathrm{SMG}}(\omega)`$ unchanged.

Across fifth-dimension widths $`L_s \in \{4, 6, 8, 10\}`$ at $`r = 1 - M_5 = 0.4`$, the free Kaplan-Shamir residual mass decays as $`r^{L_s}`$ ($`2.1549 \times 10^{-2}`$, $`3.4409 \times 10^{-3}`$, $`5.5050 \times 10^{-4}`$, $`8.8080 \times 10^{-5}`$). Inserting the precomputed isolated two-site $`\Sigma_{\mathrm{SMG}}(\omega)`$ suppresses physical-to-mirror mixing ($`5.379 \times 10^{-2}`$ down to $`2.202 \times 10^{-4}`$) while keeping the physical-wall pole residue at $`Z_{\mathrm{phys}} \to 1 - r^2 = 0.840000`$.

| Group (Quenched 2-Link Proxy) | $`\beta_{\mathrm{gauge}}`$ | $`\langle W_p\rangle`$ | $`\langle[U_1, U_2]\rangle`$ | $`Var([U_1, U_2])`$ | $`\langle E_L(U)\rangle`$ | $`\langle Z_{\mathrm{phys}}\rangle`$ | $`\langle\Delta_{\mathrm{mirror}}\rangle`$ | $`\langle\vert G_{\mathrm{mir}}(i \eta)\vert \rangle`$ ($`\eta = 10^{-5}`$) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`Q_8`$ (64 cfg) | 0.0 | 0.0833 | 0.2500 | 0.9375 | 0.1405 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`Q_8`$ (64 cfg) | 0.5 | 0.3305 | 0.6667 | 0.5555 | 0.1280 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`Q_8`$ (64 cfg) | 1.0 | 0.5287 | 0.8949 | 0.1992 | 0.1138 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`Q_8`$ (64 cfg) | 2.0 | 0.7419 | 0.9945 | 0.0110 | 0.0812 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`Q_8`$ (64 cfg) | 4.0 | 0.9376 | 1.0000 | 0.0000 | 0.0221 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`2T`$ (576 cfg) | 0.0 | 0.0833 | 0.2500 | 0.2708 | 0.1454 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`2T`$ (576 cfg) | 0.5 | 0.2278 | 0.4046 | 0.2811 | 0.1406 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`2T`$ (576 cfg) | 1.0 | 0.3921 | 0.5850 | 0.2581 | 0.1330 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`2T`$ (576 cfg) | 2.0 | 0.6608 | 0.8690 | 0.1149 | 0.1139 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |
| $`2T`$ (576 cfg) | 4.0 | 0.8461 | 0.9944 | 0.0056 | 0.0810 | 0.84001 | 2.2200 | $`2.30 \times 10^{-6}`$ |

Because $`\Sigma_{\mathrm{SMG}}(\omega)`$ is precomputed on an isolated ungauged two-site cluster and plugged into a quenched `0+1D` proxy, $`\langle Z_{\mathrm{phys}}\rangle`$, $`\langle\Delta_{\mathrm{mirror}}\rangle`$, and $`\langle|G_{\mathrm{mir}}(i \eta)|\rangle`$ remain virtually constant across $`\beta_{\mathrm{gauge}}`$. That stability is a property of the fixed ungauged self-energy insertion rather than a proof of non-perturbative stability under live four-dimensional non-Abelian gauge fluctuations.

## Vector-Like $`D_4^*`$ Abelian QED Ward Check and $`\mathrm{Spin}(10)`$ Anomaly Sums

Gate `LNCS-4` evaluates `computeD4LatticeWardErr`, which checks the **one-loop vector-like Abelian QED Ward identity** $`\sum_a (e^{i q \cdot r_a} - 1) \Pi^{ab}(q) = 0`$ on the twelve positive $`D_4`$ root directions (including the exact diamagnetic tadpole $`T_a(k)`$) across constant Abelian momentum twists ($`5.37 \times 10^{-17}`$ and $`7.68 \times 10^{-17}`$). This check verifies vector-like Abelian lattice current conservation on $`D_4^*`$ and is **not** a non-Abelian chiral Ward identity.

Alongside this check, theorem `thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction` verifies that all six algebraic gauge, mixed, gravitational, Witten $`\mathrm{SU}(2)_L`$, and $`U(1)_{B-L}`$ anomaly sums vanish on the complete 16-Weyl $`\mathrm{Spin}(10)`$ generation (8 doublet components, 4 doublets). Omitting $`e_R^c`$ leaves 15 Weyl fermions with $`\sum (6 Y)^3 = -216 \neq 0`$ and $`\sum (6 Y) = -6 \neq 0`$, omitting $`\nu_R^c`$ leaves 15 Weyl fermions with $`\sum (3 (B-L))^3 = -27 \neq 0`$, $`\sum 3 (B-L) = -3 \neq 0`$, and odd Weyl count 15, and omitting one lepton doublet $`L_L`$ leaves 14 Weyl fermions with 3 weak doublets and $`\sum su2Weight \cdot (6 Y) = +6 \neq 0`$.

## Isolated Two-Site Luttinger-Zero Diagnostic

Theorem `thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole` proves the exact rational algebraic identity for an isolated single-gap symmetric propagator $`G_{\mathrm{mirror}}(\omega, \Delta) = \omega / (\omega^2 - \Delta^2)`$ ($`G_{\mathrm{mirror}}(0, \Delta) = 0`$, $`\Sigma_{\mathrm{mirror}}(\omega, \Delta) = \Delta^2 / \omega`$, $`|G_{\mathrm{mirror}}(i \eta, \Delta)|^2 \le 1 / (4 \Delta^2)`$, and $`|\omega G_{\mathrm{mirror}}(\omega, \Delta)| \le (4 / 3) (\omega / \Delta)^2`$ for $`|\omega| \le \Delta / 2`$), together with monotone exponential decay $`0 < r^{L_s + 1} < r^{L_s}`$ of the 1D wall overlap.

Gate `LNCS-5` (Tier C) checks these single-particle diagnostics on the $`L_s = 8`$ `0+1D` slab proxy driven by the isolated ungauged two-site $`\Sigma_{\mathrm{SMG}}(\omega)`$:

| Isolated-Self-Energy Proxy Diagnostic ($`L_s = 8`$) | Measured Value | Scope Note |
| --- | --- | --- |
| Isolated two-site Luttinger zero $`\vert G_{\mathrm{mirror}}(0)\vert`$ | $`4.2 \times 10^{-17}`$ | Property of isolated ungauged 2-site cluster, not dynamical 3-fermion correlator |
| Mirror-wall zero-frequency residue $`Z_{\mathrm{mirror}}(0)`$ | $`2.3 \times 10^{-11}`$ | Vanishes ($`< 10^{-10}`$) versus $`Z_{\mathrm{mirror}} = 0.837`$ at $`g_{\mathrm{SMG}} = 0`$ |
| Self-energy pole matching $`\vert \omega \Sigma_{\mathrm{mirror}}(\omega) - \Delta_{\mathrm{eff}}^2\vert / \Delta_{\mathrm{eff}}^2`$ | $`8.26 \times 10^{-8}`$ | Matches isolated $`\Sigma_{\mathrm{mirror}}(\omega) \sim \Delta_{\mathrm{eff}}^2 / \omega`$ ($`\Delta_{\mathrm{eff}} = 2.0839`$) |
| Imaginary resolvent maximum $`max_\eta \vert G_{\mathrm{mirror}}(i \eta)\vert`$ | 0.2355 | Strictly below algebraic bound $`1 / (2 \Delta_{\mathrm{eff}}) = 0.2399`$ |
| Zero-frequency spectral contrast $`A_{\mathrm{phys}}(0) / A_{\mathrm{mirror}}(0)`$ ($`\eta = 10^{-3}`$) | $`3.65 \times 10^6`$ | Single-particle spectral separation in `0+1D` proxy |
| Single-particle mid-gap peaks ($`\vert \omega\vert < 0.5 \Delta_{\mathrm{eff}}`$, $`Q_8`$ / $`2T`$) | `0 / 0` | Does not audit dynamical gauged 3-fermion composite bound states |

## Formal Verification Summary and Open Obstructions

Gate `LNCS-7` executes eight live perturbed negative-control mutants (corrupted $`Q_8`$ plaquette link, true left-only 5D slab gauging breaking bulk domain-wall mass invariance, perturbed $`\gamma_5`$, flipped $`\mathrm{Spin}(7)`$ Cayley term, `S_flip`-breaking Majorana bilinear mass perturbation, $`g_{\mathrm{SMG}} = 0`$ slab pole restoration, tadpole-omitted $`D_4^*`$ Abelian QED Ward identity, and 15-Weyl anomaly failure) and rejects `8 / 8` through the positive gate predicates (0 survivors).

Theorem 6 (`thm_lncs_finite_cluster_and_finite_subgroup_epistemic_boundary`) has been demoted to a `private theorem` so only the five substantive algebraic identities remain headlines in `code/proof/Vibe/LiveNonAbelianChiralSlabSMG.lean`. Finite subgroups $`Q_8`$ and $`2T`$, isolated ungauged two-site clusters, vector-like $`D_4^*`$ QED Ward identities, and quenched `0+1D` proxies do not resolve continuous $`\mathrm{SU}(2)_L`$ or $`\mathrm{Spin}(10)`$ lattice chiral gauge obstructions or the dynamical Golterman-Shamir (2024-2025) composite bound-state obstruction. Both remain explicitly open.

| Headline Theorem (`Vibe.LiveNonAbelianChiralSlabSMG`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_lncs_chiral_projector_algebra_and_block_split` | $`P_L^2 = P_L`$, $`P_R^2 = P_R`$, $`P_L P_R = 0`$, $`P_L + P_R = I`$, $`P_L \neq P_R`$, asymmetric `W_chiral` composition | Finite-dimensional matrix algebra only |
| `thm_lncs_q8_and_2t_asymmetric_chiral_covariance` | $`Q_8`$ relations $`i^2 = j^2 = k^2 = ijk = -I_2`$, $`ij \neq ji`$, left-only $`Q_8`$/$`2T`$ kinetic link covariance, plaquette invariance | Left-only gauging breaks 5D bulk domain-wall mass invariance, continuous $`\mathrm{SU}(2)_L`$ and $`\mathrm{Spin}(10)`$ remain open |
| `thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction` | 16-Weyl $`\mathrm{Spin}(10)`$ algebraic anomaly sums (including $`B-L`$) versus 15-Weyl $`-216`$, $`-6`$, $`-27`$, $`-3`$ obstructions | Algebraic multiplet sum only, not a lattice chiral gauge construction |
| `thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate` | Isolated 14-term $`\mathrm{Spin}(7)`$ minimal polynomial, $`\Delta_0 = 14 > 0`$, `S_flip` commutation, `28 / 28` zero bilinears | Isolated ungauged single-site cluster |
| `thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole` | Isolated single-gap rational identity $`G_{\mathrm{mirror}} = \omega / (\omega^2 - \Delta^2)`$, $`G_{\mathrm{mirror}}(0) = 0`$, $`\Sigma_{\mathrm{mirror}} = \Delta^2 / \omega`$, $`r^{L_s}`$ decay | Dynamical gauged 3-fermion composite bound states (Golterman-Shamir 2024-2025) remain open |
