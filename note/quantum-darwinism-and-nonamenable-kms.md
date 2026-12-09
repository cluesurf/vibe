# Rule-Grown Quantum Darwinism and Non-Amenable KMS Thermodynamics

This note presents a strictly deterministic unitary analysis and Lean 4 formalization of three coupled structures on the 4D hyperbolic honeycomb `{3,4,3,4}` and its 3D `{4,3,4}` horosphere husk: autonomous rule-grown Quantum Darwinism across disjoint outward bulk cones, exact discrete Kubo-Martin-Schwinger (KMS) and Jarzynski-Crooks fluctuation thermodynamics with suppressed Poincare recurrence, and dynamic 3D horosphere column-sum husk closure across the exact `24 = 6 + 18` port split.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/quantum-darwinism-and-nonamenable-kms.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/quantum-darwinism-kms-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/QuantumDarwinismAndNonamenableKMS.lean`
- Fail-closed mutated verification suite: `test/verify/quantum-darwinism-and-nonamenable-kms.ts`
- Technical dossier: `note/quantum-darwinism-and-nonamenable-kms.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Exact Algebraic and Finite-Spectrum Unitary Identities):** Exact `M`-branch controlled-unitary reduced density matrix redundancy over any commutative star-ring (`thm_qdk_pointer_branching_reduced_density_redundancy`), finite-spectrum entropy bounds, bipartite/tripartite pure-state Schmidt-spectrum entropy equality `H(S F) = H(E')` deriving `I(S : F) + I(S : E') = 2 H(S)`, and direct spectral-entropy plateau/jump proofs on `pointerRhoS`, `pointerRhoF`, and `pointerRhoSF` (`thm_qdk_pure_state_darwinism_conservation_and_plateau`), exact discrete spectral KMS ratio `G_>(ω) / G_<(ω) = exp(β ω)`, quantum FDT ratio `S_sym / χ'' = coth(β ω / 2)`, Crooks detailed fluctuation relation, and Jarzynski equality (`thm_qdk_discrete_kms_ratio_and_jarzynski_crooks`), together with unconditional `{3,4,3,4}` shell growth `N_D ≥ 18^D` and the discrete `1`-hop causal wall-return lower bound `t_return ≥ 2 D_max` (`thm_qdk_nonamenable_shell_growth_and_wall_return_bound`), hold unconditionally.
2. **Tier B (Explicit Local Unitary Branching, Matrix-Exponential KMS, Rooted Branching Trees, and Effective Radial Horosphere Coupling):** Autonomous Quantum Darwinism plateaus (`d_S = 2, M = 6` and `d_S = 3, M = 4`), imperfect-angle and inter-branch crosstalk degradation curves, deterministic global scrambled negative controls (`U_scram`), computational-basis complex matrix-exponential KMS continuation `C_>(t − i β) = C_<(t)`, equal-depth rooted non-amenable branching tree survival (`b = 3, D_max = 5`, `364` sites, and `b = 18, D_max = 2`, `343` sites) and exact Cartier-Foata `{3,4,3,4}` shell-weighted radial adjacency compared against equal-depth 1D Euclidean lines and a 3D reflecting box, and live 3D `{4,3,4}` horosphere column-sum closure with the `18` transverse bulk ports reduced to one effective symmetric radial bulk channel per 3D site (`thm_qdk_horosphere_port_split_and_unitary_flux_continuity`) are simulated under explicit strictly unitary local gates (`U†U = I` certified `< 10⁻¹³`, zero hand-inserted collapse, zero PRNGs).
3. **Tier C (Open Continuum Extensions):** Spontaneous emergence of pointer-basis selection without specified local branching couplings, infinite-volume interacting many-body KMS equilibrium states on loopy `{3,4,3,4}` graphs beyond finite-spectrum exact identities and finite-depth tree/shell models, and general analytic non-Markovian error bounds for arbitrary interacting 18-channel 4D bulk Hamiltonians remain open.

## Autonomous Rule-Grown Quantum Darwinism

A persistent quantum pointer system `S` interacts strictly unitarily with `M` disjoint outward `{3,4,3,4}` bulk branches `F_1, ..., F_M` with zero hand-inserted classical collapse. Two local pointer dimensions are verified live:
- Qubit pointer system (`d_S = 2`, `M = 6`, Hilbert dimension `128`, initial state `√0.65 |0⟩ + √0.35 e^{i 0.7} |1⟩`, `H(S) = 0.934068` bits) coupled via local controlled-`R_y(2θ)` gates.
- Qutrit flux-loop pointer system (`d_S = 3`, `M = 4`, Hilbert dimension `243`, initial state `√0.50 |0⟩ + √0.30 e^{i 0.5} |1⟩ + √0.20 e^{−i 0.9} |2⟩`, `H(S) = 1.485475` bits) coupled via exact local `SUM_3` gates `|s, b⟩ → |s, (b + s) mod 3⟩`.

Exact reduced density matrices `ρ_S`, `ρ_{F_k}`, and `ρ_{S F_k}` are diagonalized with a self-certifying complex Hermitian Jacobi eigensolver (`‖H V − V diag(E)‖_F < 10⁻¹⁴`), cross-checked directly against Schmidt-complement purity (`|H(S F_1) − H(E')| < 10⁻¹⁵`) and pure-state antisymmetric conservation (`max |I(S : F_k) + I(S : E \ F_k) − 2 H(S)| < 10⁻¹⁵`). Classical accessible information `χ_opt(S : F_k)` and quantum discord `D_opt(S : F_k) = I(S : F_k) − χ_opt(S : F_k)` are computed both in the pointer basis and over a deterministic Bloch-sphere projective scan (`13 × 16` full grid).

| Regime (`d_S`, `M`) | `H(S)` (bits) | `I(S : F_1)` | `⟨I(S : F_1)⟩` | `D_opt(S : F_1)` | `D_opt(S : F_{M-1})` | `I(S : E)` | `R_{0.05}` | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Qubit ideal disjoint `{3,4,3,4}` (`θ = π/2`) | `0.9341` | `0.9341` | `0.9341` | `2.2e-16` | `2.2e-16` | `1.8681` | `6.0` | Exact classical plateau |
| Qutrit ideal `SUM_3` (`d_S = 3, M = 4`) | `1.4855` | `1.4855` | `1.4855` | `0.0000` | `0.0000` | `2.9710` | `4.0` | Exact classical plateau |
| Imperfect branching (`θ = 0.35 π`) | `0.9340` | `0.7895` | `0.7895` | `0.0002` | `0.1447` | `1.8680` | `3.0` | Degraded redundancy |
| Imperfect branching (`θ = 0.22 π`) | `0.9042` | `0.4993` | `0.4993` | `0.0207` | `0.4256` | `1.8084` | `2.0` | Rising discord |
| Imperfect branching (`θ = 0.12 π`) | `0.6278` | `0.2571` | `0.2571` | `0.0535` | `0.4242` | `1.2555` | `2.0` | Weak imprinting |
| Inter-branch crosstalk (`g_cross = 0.25`) | `0.9341` | `0.6172` | `0.5034` | `0.0000` | `0.3169` | `1.8681` | `2.0` | Eroded plateau |
| Inter-branch crosstalk (`g_cross = 0.55`) | `0.9341` | `0.1406` | `0.0655` | `0.0000` | `0.7935` | `1.8681` | `2.0` | Crosstalk kills `k = 1` |
| Scrambled global control (`U_scram`, 0 PRNG) | `0.9901` | `0.0767` | `0.0487` | `0.0186` | `0.9649` | `1.9802` | `2.0` | Page-like anti-redundant S-curve |

Three physical boundaries emerge cleanly:
1. Under ideal disjoint branching, `I(S : F_k) = H(S)` and `D_opt(S : F_k) = 0` hold across every proper subset `1 ≤ k < M`, with the quantum correlation jump `H(S) → 2 H(S)` confined strictly to `k = M`.
2. Partial-overlap branching (`θ < π/2`) degrades single-branch mutual information smoothly (`0.9341 → 0.7895 → 0.4993 → 0.2571` bits) and raises quantum discord across proper subsets. Environment-only inter-branch crosstalk (`g_cross > 0`) leaves `H(S)` strictly invariant (no-signaling) while collapsing subset-averaged single-branch information (`0.9341 → 0.5034 → 0.0655` bits) and driving `k = 5` discord to `0.7935` bits.
3. Under the deterministic 6-layer global scrambling unitary `U_scram`, small fragments carry nearly zero information (`⟨I(S : F_1)⟩ = 0.0487` bits, `4.9%` of `H(S)`, and `⟨I(S : F_2)⟩ = 0.2513` bits), reproducing a Page-like anti-redundant S-curve with midpoint `⟨I(S : F_3)⟩ = H(S) = 0.9901` bits and zero classical plateau.

## Non-Amenable KMS Thermodynamics and Bath Relaxation

Exact spectral KMS, quantum FDT, Crooks detailed fluctuation, and Jarzynski identities are evaluated on a `16`-dimensional coupled `4`-spin system-plus-bath Hamiltonian (`H_A`, Jacobi residual `3.81 × 10⁻¹⁵`) with Hermitian probe `A = Z_0 + 0.5 X_0`, an asymmetric finite-time unitary quench `U_F = exp(−i 0.55 H_mid) exp(−i 0.45 H_A)` (`‖U_F† U_F − I‖_F = 3.22 × 10⁻¹⁴`, microreversibility error `5.55 × 10⁻¹⁶`), and a symmetric spectrum-preserving spin-flip quench (`Z_A = Z_B`, `ΔF = 0`).

| Inverse Temp `β` | Transitions | Spectral KMS Rel Err | Quantum FDT Rel Err | Time KMS Err | Asym Jarzynski Err | Asym Crooks Rel Err | Entropy Prod `Σ` | Sym Crooks Rel Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.5` | `120` | `4.65e-16` | `2.21e-15` | `0.00e+00` | `1.02e-14` | `4.91e-13` | `0.0507` | `1.87e-14` |
| `1.0` | `120` | `6.49e-16` | `1.46e-15` | `4.45e-16` | `1.11e-14` | `4.91e-13` | `0.1567` | `1.84e-14` |
| `2.0` | `120` | `9.34e-16` | `8.26e-16` | `2.22e-16` | `1.73e-14` | `4.91e-13` | `0.4436` | `1.87e-14` |

Real-time probe survival `P_0(t)` over `T = 60` discrete `c = 1` staggered unitary beats (`θ_0 = 0.35`, `θ_bulk = 0.44 π`) compares a deep `{3,4,3,4}` non-amenable symmetric-shell bath (`D_max = 40`, exact cusp shells `1, 18, 330, 6034, 110298, ...` obeying `N_{D+1} ≥ 18 N_D`) against a truncated `D_max = 15` wall boundary test and matched reflecting 1D (`L = 10`) and 3D (`5 × 5 × 5 = 125` sites) closed boxes:

| Bath Geometry | Norm Drift | `P_0(60)` | Late Peak `P_0` (`t ∈ [20, 60]`) | Max Revival Step | Causal Boundary Behavior |
| --- | --- | --- | --- | --- | --- |
| Deep `{3,4,3,4}` bath (`D_max = 40`) | `4.66e-15` | `0.01053` | monotone decay | `0.0000` | `t_wall = 80 > T = 60` |
| Truncated `{3,4,3,4}` bath (`D_max = 15`) | `4.55e-15` | reflected | post-wall diff `0.3953` | wall echo | `0.0` diff for `t < 30`, first diff tick `31 ≥ 2 D_max` |
| Reflecting 1D box (`L = 10`) | `3.89e-15` | oscillatory | `0.8689` | `+0.1407` | `0.0` diff for `t < 20`, sharp Poincare revivals |
| Reflecting 3D box (`5 × 5 × 5`) | `7.55e-15` | `0.01430` | `0.9694` | `+0.2552` | strong 3D finite-box revivals |

The truncated `D_max = 15` test states the finite-size physical boundary transparently: on any finite-depth coherent symmetric-shell truncation, unitarity enforces outer-wall reflection back to the probe at `t_return ≥ 2 D_max` (here tick `31` against `2 D_max = 30`), whereas phase-incoherent dispersion across the `N_{15} ≥ 18^{15}` exterior cells carries per-site dilution `≤ 18^{−15} ≈ 1.48 × 10⁻¹⁹`.

## Dynamic 3D Horosphere Column-Sum Husk Closure

A live 3D `{4,3,4}` periodic horosphere slice (`L = 6`, `216` sites in full mode and `L = 4`, `64` sites in smoke mode, `6` lateral ports per site) is coupled via its `18` transverse ports into multi-depth `{3,4,3,4}` bulk shells (`D = 0..24`, `T = 20` beats, `α = 0.35`). Each beat applies the exact unitary `6 × 6` lateral Grover coin `C_6 = (1/3) J_6 − I_6`, the `1`-hop 3D `{4,3,4}` shift, the on-site `2 × 2` unitary coupling between the `6`-port symmetric mode and bulk launch mode `b(x, 0)`, and a unitary radial bulk cascade at hopping angle `θ_bulk`. Comparing the live 4D unitary husk density `O_husk(x, t)` against the closed 3D memoryless Kraus/Lindblad surrogate (`K_0 v = v + (cos α − 1) ⟨u, v⟩ u`) quantifies the exact non-Markovian memory kernel residual `‖Δ_nonMarkov‖_{L1}`:

| Bulk Regime (`L = 6`, `216` sites) | `θ_bulk` | Norm Drift | Local Continuity Err | Final `N_husk` | Fitted `γ_eff` | `‖Δ_nonMarkov‖_{L1}` | Max Backflow `ΔN_husk` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Outward sink (Markov limit) | `π/2` | `1.11e-15` | `1.11e-16` | `0.4890` | `0.03694` | `4.59e-16` | `0.00000` |
| Weak bulk backscatter | `0.47 π` | `1.33e-15` | `1.73e-16` | `0.6054` | `0.02530` | `0.13124` | `0.00000` |
| Strong bulk-husk backflow | `0.18 π` | `1.67e-15` | `1.11e-16` | `0.6883` | `0.01787` | `0.23397` | `+0.00708` |

Global conservation `N_husk(t) + N_bulk(t) = 1` and exact local 3D continuity `Δ_t O_husk(x, t) + divJ_lat(x, t) + J_bulk(x, t) = 0` hold to `< 2 × 10⁻¹⁵` in all three regimes. In the outward-sink limit (`θ_bulk = π/2`, `T < D_max`), closed 3D Markovian Lindblad evolution matches full 4D unitary evolution to `4.59 × 10⁻¹⁶` (`γ_eff = γ_Markov = 0.03694`), whereas decreasing `θ_bulk` introduces genuine bulk-to-husk memory backflow (`‖Δ_nonMarkov‖_{L1} = 0.2340` and positive husk norm revivals `+0.00708` at `θ_bulk = 0.18 π`), marking the exact domain where simple 3D Markovian husk closure breaks down.

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile cleanly in `code/proof/Vibe/QuantumDarwinismAndNonamenableKMS.lean` (`module` line 1, `0` warnings, `0` forbidden tokens):

1. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_pointer_branching_reduced_density_redundancy`
2. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_pure_state_darwinism_conservation_and_plateau`
3. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_discrete_kms_ratio_and_jarzynski_crooks`
4. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_nonamenable_shell_growth_and_wall_return_bound`
5. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_horosphere_port_split_and_unitary_flux_continuity`

Running `test/verify/quantum-darwinism-and-nonamenable-kms.ts` (both standard full mode and `--allow-smoke`) executes all `7` fail-closed gates: autonomous Darwinism, KMS/FDT/Jarzynski-Crooks, real-time survival and causal wall horizon, dynamic 3D horosphere husk closure, zero-dependency Rust (`40.02 ms` full, `17.73 ms` smoke, `4/4` unit tests) `< 10⁻¹⁰` cross-parity, Lean 4.35.0 static hygiene and open-source leak check, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite`.
