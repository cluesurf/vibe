# Dynamically Backreacting Regular Horizon and Systole-Certified 4D Hyperbolic qLDPC

This dossier documents the coupled dynamically backreacting regular Hayward-Vaidya horizon and unitary $`\{3,4,3,4\}`$ bath model, the live unitary Page curve and Hayden-Preskill Petz recovery computation, the $`D_4`$ curved-overlap Lichnerowicz induced-gravity $`\mathrm{Spin}(10)`$ mass scan, and the systole-certified compact 4D hyperbolic qLDPC cover tower eliminating weight-4 $`Z`$-logicals with circuit-level single-shot threshold curves.

## Verification Scope and Epistemic Ledger

Every result below is separated into three strict epistemic tiers:

1. **Tier A (Unconditional constructive formal proofs in Lean 4.35.0):** Five machine-checked theorems in `code/proof/Vibe/BackreactingHorizonAndSystolicQLDPC.lean` (0 errors, 0 warnings, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, $`implemented_{\mathrm{by}}`$, `open Classical`, or bare `import Mathlib`):
   - `thm_bhsq_hayward_backreaction_monotone_and_extremal_regular`
   - `thm_bhsq_unitary_page_turnover_and_subadditivity_bound`
   - `thm_bhsq_curved_overlap_spin10_effective_sign_dichotomy`
   - `thm_bhsq_gf3_chain_complex_exactness_and_metacheck_sound`
   - `thm_bhsq_exhaustive_low_weight_logical_exclusion_certificate`
2. **Tier B (Deterministic finite-system computation in pure Rust and TypeScript):** Zero-dependency Rust implementation (`code/compute/physics/backreacting-horizon-systolic-qldpc-rust/`, 0 `unsafe`, 6/6 unit tests, zero `Math.random` or OS entropy, using a deterministic SplitMix64 stream `DetFaultStream` solely for reproducible QEC circuit-level fault sampling and cover search) cross-checked against an independent deterministic TypeScript engine (`code/physics/backreacting-horizon-and-systolic-qldpc.ts`) and gated by `test/verify/backreacting-horizon-and-systolic-qldpc.ts` (10/10 live perturbed-computation mutants killed).
3. **Tier C (Explicit open boundaries):** All continuum, asymptotic, and microscopic gaps remain explicitly unproved and are logged in `open_boundaries` inside both JSON result artifacts.

**Does not prove:**
- Full continuum 4D non-perturbative quantum gravity. The coupled horizon-bath system is a Tier B semi-classical effective backreaction model in which outgoing unitary bath energy flux dynamically updates the Hayward mass parameter $`M(t)`$ and horizon radii $`(R_{\mathrm{in}}(t), R_{\mathrm{out}}(t))`$ beat by beat.
- Microscopic emergence of horizon evaporation directly from unmodified bare $`U`$ without the explicit unitary horizon-bath emitter coupling.
- Full curved-background lattice evaluation of the overlap Dirac heat-kernel $`a_1`$ coefficient. The flat-space Brillouin-zone quadrature measures only the scalar Lichnerowicz shift ratio $`r_{\mathrm{lich}}(m_0)`$ and combines it with the continuum covariant-Laplacian geometric curvature weight $`w_{\mathrm{geom}} = -2`$ ($`w_{\mathrm{Weyl}} = -2 + 3 * r_{\mathrm{lich}}`$). Computing the lattice $`-nabla^2`$ spin-connection curvature term `w_geom` on a genuinely curved discrete background remains explicitly Tier C open.
- Positive induced Newton constant $`G_{\mathrm{ind}} > 0`$ for bare overlap fermions, the Standard Model ($`N_0 = 4, N_{\mathrm{Weyl}} = 48, N_1 = 12`$), or $`\mathrm{Spin}(10)`$ embeddings with $`10_H`$, $`220_H`$, or $`307_H`$ across $`m_0 in [0.25, 1.50]`$. Under the full Weyl weight $`w_{\mathrm{Weyl}} = -2 + 3 * r_{\mathrm{lich}}`$, all of these stay strictly repulsive ($`N_{\mathrm{eff}} < 0`$), raising the minimum $`\mathrm{Spin}(10)`$ scalar multiplicity to $`N_{0,\mathrm{min}}(r_{\mathrm{lich}}) = 276 - 144 * r_{\mathrm{lich}} \ge 312.05`$.
- An infinite asymptotic power-law distance family $`d = Theta(n^{alpha})`$ as `n -> infinity`, or an infinite-volume single-shot circuit threshold theorem. The exact branch-and-bound certificates prove finite-size low-weight exclusion ($`d_Z \ge 6`$ up to $`n = 22{,}320`$) on explicit compact covers.

## Part 1 Dynamically Backreacting Regular Hayward Horizon and Unitary Bath

### Closed-Loop Hayward-Vaidya Feedback on the 24-Cell Hyperbolic Bath

Instead of evolving a unitary bath over a prescribed fixed mass profile $`M(u)`$, the horizon reservoir mode $`|psi_{\mathrm{hor}}>`$ and the 24-port unitary $`\{3,4,3,4\}`$ branching walk ($`W(F_4)`$ orthogonal coin, orthogonality residual $`8.84 \times 10^{-16}`$) interact through a closed-loop discrete feedback law at every beat $`t`$:

1. Evaluate the exact live Hayward geometry $`(R_{\mathrm{in}}(t), R_{\mathrm{out}}(t), T_H(t))`$ from the current dynamical mass $`M(t)`$ and core scale $`l_0 = 1.0`$ ($`M_{\mathrm{crit}} = (3 sqrt(3) / 4) l_0 = 1.299038105677`$).
2. Compute the live regularized luminosity $`L_{\mathrm{live}}(M(t)) = alpha_H (4 pi R_{\mathrm{out}}(t)^2) T_H(t)^2`$ ($`alpha_H = 1.25`$, $`du = 0.85`$), which vanishes smoothly linearly in $`M(t) - M_{\mathrm{crit}}`$ as the black hole approaches the extremal zero-temperature remnant.
3. Apply an exact 2D unitary Givens rotation coupling $`|psi_{\mathrm{hor}}>`$ to the symmetric origin s-wave bath mode, followed by the exact unitary 24-port $`W(F_4)`$ coin and graph shift.
4. Measure the outgoing bath energy flux $`Phi_{\mathrm{out}}(t) = (E_{\mathrm{bath}}(t) - E_{\mathrm{bath}}(t - 1)) / du`$ and update $`M(t + 1) = \max(M_{\mathrm{crit}}, M(t) - du * Phi_{\mathrm{out}}(t))`$.

Exact finite-difference checks of the outgoing Hayward-Vaidya Einstein tensor $`G_{uu}, G_{\mathrm{null}}`$ and Kretschmann scalar $`K_H`$ agree with the closed-form formulas to $`< 6 \times 10^{-10}`$ across all 4 test radii (`r in {1.2, 2.5, 4.0, 6.0}`). At $`r = 0`$, the Hayward core remains globally nonsingular at $`K_{\mathrm{core}} = 24 / l_0^4 = 24.0`$, contrasted against the singular Schwarzschild control ($`l_0 = 0`$), where $`K_{\mathrm{Schw}}(r = 1 \times 10^{-4}) = 4.32 \times 10^{26}`$ ($`1.80 \times 10^{25}`$ times `K_core`).

Full 52-beat benchmark ($`M_0 = 3.0`$, $`l_0 = 1.0`$, $`alpha_H = 1.25`$, $`du = 0.85`$, from `results-full.json`):

| Bath Geometry | Docks | Final `M_dyn` | Excess $`M - M_{\mathrm{crit}}`$ | `T_peak -> T_end` | Horizon Gap $`R_{\mathrm{out}} - R_{\mathrm{in}}`$ | Echo Reabs Beats | Mean Origin Return | Final Outer Shell $`E`$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| $`\{3,4,3,4\} B_1`$ (Gauss-phase) | 25 | 1.3019 | 0.0028 | `0.0177 -> 0.0033` | 0.1326 | 8 | 0.0503 | 0.9461 |
| $`\{3,4,3,4\} B_2`$ (Gauss-phase) | 481 | 1.3022 | 0.0031 | `0.0177 -> 0.0035` | 0.1387 | 1 | 0.0047 | 0.9220 |
| $`\{3,4,3,4\} B_3`$ (Gauss-phase) | 8,857 | 1.3028 | 0.0038 | `0.0177 -> 0.0038` | 0.1529 | 0 | 0.0006 | 0.9155 |
| $`\{3,4,3,4\} B_3`$ ($`+1`$ reflecting) | 8,857 | 1.9451 | 0.6461 | `0.0172 -> 0.0170` | 2.3849 | 19 | 0.1168 | 0.3697 |
| Static Control ($`alpha_H = 0`$) | 481 | 3.0000 | 1.7010 | `0.0125 -> 0.0125` | 4.7156 | 0 | 0.0000 | 0.0000 |
| $`D_4`$ Finite Box (`L=3`, Gauss-phase) | 41 | 1.3068 | 0.0077 | `0.0177 -> 0.0053` | 0.2190 | 7 | 0.0280 | 0.3825 |
| $`D_4`$ Finite Box (`L=3`, $`+1`$ reflecting) | 41 | 2.8277 | 1.5287 | `0.0138 -> 0.0131` | 4.3500 | 31 | 0.1832 | 0.3815 |

On the 8,857-dock $`\{3,4,3,4\}`$ $`B_3`$ ball ($`[1, 24, 456, 8376]`$ hyperbolic shell growth $`\ge 18^D`$), closed-loop evaporation stays 100% monotone (0 echo re-absorption beats), preserves global unitarity (`max_norm_err < 1e-14`) and exact energy conservation $`M(t) + E_{\mathrm{bath}}(t) = M_0`$ (`max_energy_err < 2e-14`), drains 91.55% of emitted energy into the outer hyperbolic shell, and suppresses origin return by `305x` relative to the closed reflecting $`D_4`$ box (0.0006 vs 0.1832, where 31 beats suffer re-absorption revivals and $`M`$ stalls at 2.8277).

### Live Unitary Page Curve Turnover and Hayden-Preskill Petz Recovery

Driving a deterministic unitary $`N = 8`$ (+1 emission auxiliary = 9 qubits, $`\dim = 512`$) BH + Radiation register from the live $`B_3`$ horizon trajectory separates the actual Hayward extremal-remnant evolution from a stylized zero-remnant complete-evaporation benchmark (`max_purity_err = 4.00e-15`, exact Schmidt symmetry $`\max |S(R) - S(BH)| = 0.00 \times 10^{0}`$, exact Hilbert-cut subadditivity $`S(R) \le s_{\mathrm{page},\mathrm{bound}}`$ at all 53 beats). Note that the 9-qubit register uses the $`\{3,4,3,4\}`$ bath's horizon-area and mass-loss profile as an effective coupling dial rather than extracting qubit modes directly from the single-particle bath wavefunction. Both trajectories are benchmarked against an explicit mixed-state Hawking thermal trace-out reduced density matrix (diagonalizing $`I_2 / 2`$ per fully emitted mode and partial-tracing a live 3-qubit pair-creation state $`|Psi_{P,M,A}(alpha)>`$ for partial emission):

- **Primary Hayward extremal-remnant trajectory (area-scaled $`n_{\mathrm{BH}}(t) = 8 * (R_{\mathrm{out}}(t) / R_{\mathrm{out}}(0))^2`$):** Because evaporation halts near the nonzero extremal core ($`M_{\mathrm{crit}} = 1.2990`$, $`R_{\mathrm{ext}} = 1.7321`$, remnant area fraction 8.85%, final $`n_{\mathrm{BH}} = 0.775`$ qubits at beat 52), unitary radiation entropy peaks at $`S_{\mathrm{rad}} = 3.4231`$ bits (beat 10) and turns over onto a strictly positive remnant-entanglement plateau $`S_{\mathrm{rad}}(final) = S_{\mathrm{BH}}(remnant) = 0.9895`$ bits (bounded by the 1-qubit active cut), versus the explicit mixed-state Hawking trace-out control $`S_{\mathrm{Hawking}}(final) = 7.3270`$ bits (purity 0.006933).
- **Stylized complete-evaporation (`M -> 0`, zero-remnant) unitary Page benchmark (normalized excess-mass progress):** Peaks at $`S_{\mathrm{rad}} = 3.4268`$ bits (beat 11, 3.4207 bits at beat 14 in the 40-beat smoke run) and purifies completely to $`S_{\mathrm{rad}}(final) = 0.00 \times 10^{0}`$ bits versus the mixed-state Hawking trace-out control $`S_{\mathrm{Hawking}}(final) = 8.0000`$ bits (purity $`2^-8 = 0.00390625`$).

Exact Hayden-Preskill Petz recovery on a 4-qubit unitary scrambler (`scrambler_unitarity_err = 3.07e-15`, verified identically in Rust and TypeScript to $`< 1 \times 10^{-12}`$) separates an old maximally entangled black hole ($`n_E = 3`$ early radiation qubits) from a young unentangled black hole ($`n_E = 0`$) and a non-unitary Hawking trace-out channel ($`F = 0.25`$):

| Late Qubits $`k`$ | $`F_{\mathrm{Petz}}`$ (Old BH) | $`I_c`$ (Old BH) | $`F_{\mathrm{Petz}}`$ (Young BH) | $`I_c`$ (Young BH) | $`F_{\mathrm{Petz}}`$ (Hawking Trace-Out) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0.2500 | -1.0000 | 0.2500 | -1.0000 | 0.2500 |
| 1 | 0.7643 | +0.4118 | 0.3463 | -0.7527 | 0.2500 |
| 2 | 0.9653 | +0.9006 | 0.6162 | +0.0646 | 0.2500 |
| 3 | 0.9953 | +0.9866 | 0.8786 | +0.6555 | 0.2500 |
| 4 | 1.0000 | +1.0000 | 1.0000 | +1.0000 | 0.2500 |

### Flat-Space Overlap $`D_4`$ Lichnerowicz Shift and $`\mathrm{Spin}(10)`$ Induced-Gravity Diagnostic

In 4D Seeley-DeWitt Sakharov induced gravity (normalized so 1 minimally coupled real scalar contributes $`+1`$ and 1 massless gauge vector contributes $`-4`$), the continuum IR weight $`+1`$ of 1 Weyl fermion decomposes into $`-2`$ from the covariant-Laplacian $`-nabla^2`$ geometric curvature term plus $`+3`$ from the Lichnerowicz scalar shift `+R/4` ($`-2 + 3 = +1`$). Evaluating the flat-space $`D_4`$ Wilson-overlap Lichnerowicz curvature ratio $`r_{\mathrm{lich}}(m_0)`$ across $`m_0 in [0.25, 1.50]`$ via $`S_4`$-reduced Brillouin-zone quadrature ($`L = 16, 24, 32, 48`$ Neville extrapolation from `results-full.json`, $`I_0 = 0.138230474740`$, analytic vs finite-difference residual $`3.25 \times 10^{-12}`$) and combining it with the continuum geometric curvature weight $`w_{\mathrm{geom}} = -2`$ gives $`w_{\mathrm{Weyl}}(m_0) = -2 + 3 * r_{\mathrm{lich}}(m_0)`$, $`N_{\mathrm{eff}} = N_0 + N_{\mathrm{Weyl}} * w_{\mathrm{Weyl}}(m_0) - 4 * N_1`$ ($`xi = 0`$), and minimum $`\mathrm{Spin}(10)`$ scalar threshold $`N_{0,\mathrm{min}}(r_{\mathrm{lich}}) = 276 - 144 * r_{\mathrm{lich}}`$:

| $`m_0`$ | $`r_{\mathrm{lich}}(m_0)`$ | $`w_{\mathrm{Weyl}}`$ | $`N_{0,\mathrm{min}}`$ | Bare 16 Weyl | Bare 48 Weyl | SM + $`3 nu_R`$ | $`\mathrm{Spin}(10)`$ $`10_H`$ | $`\mathrm{Spin}(10)`$ $`220_H`$ | $`\mathrm{Spin}(10)`$ $`307_H`$ | $`\mathrm{Spin}(10)`$ $`472_H`$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.25 | -0.250380 | -2.751141 | 312.05 | -44.02 | -132.05 | -176.05 | -302.05 | -92.05 | -5.05 | +159.95 |
| 0.40 | -0.278214 | -2.834641 | 316.06 | -45.35 | -136.06 | -180.06 | -306.06 | -96.06 | -9.06 | +155.94 |
| 0.55 | -0.311431 | -2.934294 | 320.85 | -46.95 | -140.85 | -184.85 | -310.85 | -100.85 | -13.85 | +151.15 |
| 0.70 | -0.351987 | -3.055961 | 326.69 | -48.90 | -146.69 | -190.69 | -316.69 | -106.69 | -19.69 | +145.31 |
| 0.85 | -0.402561 | -3.207683 | 333.97 | -51.32 | -153.97 | -197.97 | -323.97 | -113.97 | -26.97 | +138.03 |
| 1.00 | -0.467023 | -3.401069 | 343.25 | -54.42 | -163.25 | -207.25 | -333.25 | -123.25 | -36.25 | +128.75 |
| 1.15 | -0.551172 | -3.653515 | 355.37 | -58.46 | -175.37 | -219.37 | -345.37 | -135.37 | -48.37 | +116.63 |
| 1.30 | -0.664005 | -3.992014 | 371.62 | -63.87 | -191.62 | -235.62 | -361.62 | -151.62 | -64.62 | +100.38 |
| 1.40 | -0.761952 | -4.285856 | 385.72 | -68.57 | -205.72 | -249.72 | -375.72 | -165.72 | -78.72 | +86.28 |
| 1.50 | -0.885153 | -4.655459 | 403.46 | -74.49 | -223.46 | -267.46 | -393.46 | -183.46 | -96.46 | +68.54 |

Candid physical finding: because $`r_{\mathrm{lich}}(m_0) < 0`$ across the entire topological overlap window $`[0.25, 1.50]`$, including the full Seeley-DeWitt Weyl weight $`w_{\mathrm{Weyl}} = -2 + 3 * r_{\mathrm{lich}}`$ drives each Weyl fermion even more negative ($`-2.751`$ at $`m_0 = 0.25`$ to $`-4.655`$ at $`m_0 = 1.50`$). Consequently, bare overlap fermions, the Standard Model ($`N_0 = 4, N_{\mathrm{Weyl}} = 48, N_1 = 12`$), and $`\mathrm{Spin}(10)`$ embeddings with $`10_H`$, $`220_H`$, AND $`307_H`$ are ALL strictly repulsive ($`N_{\mathrm{eff}} < 0`$) everywhere across $`[0.25, 1.50]`$ (the minimum $`\mathrm{Spin}(10)`$ scalar multiplicity rises from 312.05 at $`m_0 = 0.25`$ to 343.25 at $`m_0 = 1.00`$ and 403.46 at $`m_0 = 1.50`$). Only $`472_H`$ stays positive across $`[0.25, 1.50]`$ under the continuum $`w_{\mathrm{geom}} = -2`$ ansatz, and full curved-background lattice computation of the overlap $`a_1`$ geometric weight `w_geom` remains explicitly Tier C open.

## Part 2 Systole-Certified Compact 4D Hyperbolic qLDPC Covers

### Eliminating the Weight-4 $`Z`$-Logical on $`Z_{31} |x|_2 Z_5`$

An unfiltered involution-free metabelian cover `pi_1(M_Davis) -> Z_31 |x|_2 Z_5` ($`n = 22{,}320, k = 4{,}408`$) can still map two short non-homologous pentagonal pairs onto a single coset, admitting an exact weight-4 $`Z`$-logical witness ($`d_Z = 4`$). By running exact deck-group orbit-reduced branch-and-bound logical exclusion ($`ker(H_X) \ im(H_Z^T)`$ and $`ker(H_Z) \ im(H_X^T)`$ over $`\mathrm{GF}(3)`$) as a systole filter over surjective homomorphisms, the search rejects 11 vulnerable $`Z_{31} |x|_2 Z_5`$ homomorphisms in $`407\,\mathrm{ms}`$ and returns a systole-certified $`n = 22{,}320, k = 4{,}692`$ cover with **zero logicals of Hamming weight $`\le 5`$** ($`d_Z in [6, 10]`$, $`d_X in [6, 10]`$).

Every cover in the 11-manifold tower satisfies exact multiplicative Euler characteristic, $`[0, 0, 0]`$ integer $`Z`$ chain defects, $`[0, 0, 0]`$ $`\mathrm{GF}(3)`$ chain defects, and exact Poincare duality ($`b_0 = b_4 = 1`$, $`b_1 = b_3`$):

| Compact 4D Cover | Deck Group | Role | $`n`$ | $`k`$ | `k / n` | $`H_X / H_Z`$ Max Wt | Certified $`d_Z`$ | Certified $`d_X`$ | Weight-4 Free |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- | --- |
| $`M_{\mathrm{Davis}} S_3`$ | $`Z_3 \vert x\vert Z_2`$ | Involution control | 864 | 234 | 0.2708 | 12 / 12 | 2 (exact) | 2 (exact) | `false` |
| $`M_{\mathrm{Davis}} Z_{31}\vert x\vert Z_5`$ (unfiltered) | $`Z_{31} \vert x\vert _2 Z_5`$ | Vulnerable control | 22,320 | 4,408 | 0.1975 | 12 / 12 | 4 (exact) | $`[5, 62]`$ | `false` |
| $`M_{\mathrm{Davis}} Z_{31}\vert x\vert Z_5`$ (certified) | $`Z_{31} \vert x\vert _2 Z_5`$ | Systole-certified | 22,320 | 4,692 | 0.2102 | 12 / 12 | $`[6, 10]`$ | $`[6, 10]`$ | `true` |
| $`M_{\mathrm{Davis}} Z_5`$ | $`Z_5`$ | Systole-certified | 720 | 176 | 0.2444 | 12 / 12 | $`[6, 10]`$ | $`[6, 10]`$ | `true` |
| $`M_{\mathrm{Davis}} Z_7`$ | $`Z_7`$ | Systole-certified | 1,008 | 228 | 0.2262 | 12 / 12 | $`[7, 14]`$ | $`[7, 14]`$ | `true` |
| $`M_{\mathrm{Davis}} Z_{11}`$ | $`Z_{11}`$ | Systole-certified | 1,584 | 332 | 0.2096 | 12 / 12 | $`[6, 22]`$ | $`[6, 22]`$ | `true` |
| $`M_{\mathrm{Davis}} Z_{19}\vert x\vert Z_3`$ | $`Z_{19} \vert x\vert _7 Z_3`$ | Systole-certified | 8,208 | 1,696 | 0.2066 | 12 / 12 | $`[6, 38]`$ | $`[6, 38]`$ | `true` |
| $`M_{\mathrm{Davis}} Z_{31}\vert x\vert Z_3`$ | $`Z_{31} \vert x\vert _5 Z_3`$ | Systole-certified | 13,392 | 2,728 | 0.2037 | 12 / 12 | 6 (exact) | $`[6, 62]`$ | `true` |
| $`M_{\mathrm{Davis}} Heis(F_5)`$ | $`Heis(F_5)`$ | Systole-certified | 18,000 | 3,392 | 0.1884 | 12 / 12 | $`[6, 10]`$ | $`[6, 10]`$ | `true` |
| $`M_{\mathrm{RA}} \{5,3,3,4\} (N=32)`$ | $`F_2^5`$ | Systole-certified | 5,760 | 270 | 0.0469 | 6 / 12 | $`[5, 939]`$ | $`[5, 653]`$ | `true` |
| $`M_{\mathrm{RA}} \{5,3,3,4\} (N=64)`$ | $`F_2^6`$ | Systole-certified | 11,520 | 548 | 0.0476 | 6 / 12 | $`[5, 2014]`$ | $`[5, 120]`$ | `true` |

### Circuit-Level Noisy-Syndrome Single-Shot Threshold Curves

All five 4D hyperbolic schedules ($`M_{\mathrm{RA}} N=32/64`$, $`M_{\mathrm{Davis}} Z_5/Z_7/Z_{11}`$) compile via exact Konig edge coloring with 0 gate collisions ($`6/12`$ layers for $`M_{\mathrm{RA}}`$, 12/12 layers for $`M_{\mathrm{Davis}}`$). Both the 4D hyperbolic codes and the 2D qutrit toric controls ($`L = 3, 5, 7`$, zero meta-checks) are evaluated across `p in {0.001, 0.002, 0.003, 0.004, 0.005}` and $`R = 1\text{–}8`$ noisy rounds under the identical circuit-level fault channel $`(p_{\mathrm{data}} = p, p_{\mathrm{hook}} = 0.35 * p, p_{\mathrm{meas}} = 4.0 * p)`$, recording 0 post-repair meta-check violations across every trial and round.

Round $`R = 8`$ logical failure rates with 95% Wilson confidence intervals (`results-full.json`):

| $`p`$ | $`M_{\mathrm{RA}} N=32`$ X / Z (32 trials) | $`M_{\mathrm{RA}} N=64`$ X / Z (24 trials) | 2D Toric `L=3` X (400 trials) | 2D Toric `L=5` X (400 trials) | 2D Toric `L=7` X (400 trials) |
| --- | --- | --- | --- | --- | --- |
| 0.001 | 0.0% [0.0, 10.7] / 0.0% [0.0, 10.7] | 0.0% [0.0, 13.8] / 0.0% [0.0, 13.8] | 0.5% [0.1, 1.8] | 0.2% [0.0, 1.4] | 0.2% [0.0, 1.4] |
| 0.002 | 0.0% [0.0, 10.7] / 0.0% [0.0, 10.7] | 0.0% [0.0, 13.8] / 0.0% [0.0, 13.8] | 0.5% [0.1, 1.8] | 1.2% [0.5, 2.9] | 5.2% [3.5, 7.9] |
| 0.003 | 0.0% [0.0, 10.7] / 0.0% [0.0, 10.7] | 0.0% [0.0, 13.8] / 0.0% [0.0, 13.8] | 2.5% [1.4, 4.5] | 2.8% [1.5, 4.9] | 11.5% [8.7, 15.0] |
| 0.004 | 0.0% [0.0, 10.7] / 25.0% [13.3, 42.1] | 0.0% [0.0, 13.8] / 16.7% [6.7, 35.9] | 4.0% [2.5, 6.4] | 7.5% [5.3, 10.5] | 22.2% [18.4, 26.6] |
| 0.005 | 9.4% [3.2, 24.2] / 50.0% [33.6, 66.4] | 4.2% [0.7, 20.2] / 37.5% [21.2, 57.3] | 8.0% [5.7, 11.1] | 12.0% [9.2, 15.6] | 36.5% [31.9, 41.3] |

Round-by-round progression at $`p = 0.004`$ ($`R = 1\text{–}8`$) contrasts sustained single-shot stability on $`M_{\mathrm{RA}} N=64`$ (weight-8 $`M_X`$ meta-checks) against accumulating measurement-fault degradation on 2D Toric `L=7`:

| Round $`R`$ | $`M_{\mathrm{RA}} N=64`$ X | $`M_{\mathrm{RA}} N=64`$ Z | $`M_{\mathrm{RA}} N=32`$ X | $`M_{\mathrm{RA}} N=32`$ Z | 2D Toric `L=7` X | 2D Toric `L=7` Z |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0.0% | 0.0% | 0.0% | 0.0% | 0.8% | 0.8% |
| 2 | 0.0% | 0.0% | 0.0% | 3.1% | 4.8% | 6.0% |
| 3 | 0.0% | 0.0% | 0.0% | 6.2% | 7.5% | 8.2% |
| 4 | 0.0% | 4.2% | 0.0% | 9.4% | 9.5% | 10.0% |
| 5 | 0.0% | 0.0% | 0.0% | 3.1% | 12.2% | 13.0% |
| 6 | 0.0% | 16.7% | 0.0% | 12.5% | 14.0% | 14.8% |
| 7 | 0.0% | 4.2% | 0.0% | 21.9% | 19.0% | 18.0% |
| 8 | 0.0% | 16.7% | 0.0% | 25.0% | 22.2% | 21.0% |

Engineering tradeoff noted candidly: while $`M_{\mathrm{Davis}}`$ covers achieve `~20%` encoding rate and certified $`d_Z \ge 6`$ up to $`n = 22{,}320`$, their vertex links are 120-cells ($`M_X, M_Z`$ meta-check weights `100..120`), which puts $`M_{\mathrm{Davis}}`$ above its single-shot meta-check threshold at $`p_{\mathrm{meas}} = 4 * p`$ (`25%..94%` at $`R = 8`$). By contrast, $`M_{\mathrm{RA}} \{5,3,3,4\}`$ ($`k/n = 4.76\%`$, constant weight-8 $`M_X`$ meta-checks) stays cleanly below threshold through $`p = 0.004`$ (0.0% X failure across all 8 rounds) and suppresses both X and Z logical error rates as $`N`$ grows from 32 to 64.

## Reproducibility Commands

All artifacts can be rebuilt and verified independently from the repository root:

- Lean 4.35.0 proof check: `elan run leanprover/lean4:v4.35.0 lake --dir code/proof build Vibe.BackreactingHorizonAndSystolicQLDPC`
- Pure-Rust unit tests: `cargo test --release --manifest-path code/compute/physics/backreacting-horizon-systolic-qldpc-rust/Cargo.toml`
- Full deterministic Rust benchmark: `cargo run --release --manifest-path code/compute/physics/backreacting-horizon-systolic-qldpc-rust/Cargo.toml -- --full --out code/compute/physics/backreacting-horizon-systolic-qldpc-rust/results-full.json`
- Fail-closed TypeScript verifier (10/10 mutants): `npx tsx --no-warnings=ExperimentalWarning test/verify/backreacting-horizon-and-systolic-qldpc.ts`
