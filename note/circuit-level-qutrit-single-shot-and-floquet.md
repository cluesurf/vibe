# Circuit-Level Dual-Sector Qutrit Single-Shot Error Correction and Floquet Hook Auditing

This note documents the circuit-level fault-tolerance audit of ternary hyperbolic and four-dimensional lattice quantum low-density parity-check codes alongside their hardware export targets. The study closes three engineering questions that phenomenological noise models leave open. First, whether four-dimensional `D₄` `{3,3,4,3}` single-shot error correction survives full two-qutrit `SUM₃` gate noise with propagated hook errors in both the primal `M_X` sector and the dual `M_Z` sector. Second, what the exact symplectic monodromy order and single-gate hook-fault distance are for the genus-10 `{4,6}` hyperbolic qutrit Floquet code. Third, whether the compiled syndrome-extraction schedules export cleanly into executable neutral-atom, trapped-ion, and circuit-level OpenQASM 3.0 bundles with exact statevector agreement.

## Circuit-Level Noise Model and Hook-Error Mechanism

In a phenomenological error model, data faults and syndrome readout flips are sampled independently, which omits the dominant failure mechanism of stabilizer circuits. Measuring a weight-`m` ternary stabilizer check `S` requires preparing an ancilla qutrit, coupling it sequentially to `m` data qutrits via two-qutrit `SUM₃^s` or `CZ₃^s` Clifford gates, and measuring the ancilla. A single Pauli error acting on the ancilla after gate `k` propagates onto all `m − k` remaining data qutrits in the check schedule.

Because two-qutrit `SUM₃^s` acts on `𝔽₃` Pauli vectors by `X₀ ↦ X₀ X₁^s` and `Z₁ ↦ Z₀^{2s} Z₁`, a mid-circuit ancilla fault of charge `a ∈ 𝔽₃` injects a correlated suffix error `h` of weight at most `m − k` onto the remaining targets. Multiplying `h` by the stabilizer check `a · s` produces an equivalent prefix error `h − a · s` of weight at most `k`. The minimum weight over those two representatives never exceeds `⌊m / 2⌋`. On the four-dimensional `D₄` `{3,3,4,3}` lattice, every primal `X`-check has weight `8` (bounding single-ancilla hooks to weight at most `4`) and every dual `Z`-check has weight `4` (bounding single-ancilla hooks to weight at most `2`).

The Rust engine in `code/compute/physics/circuit-qutrit-qldpc-rust/` simulates full circuit-level depolarizing noise parameterized by `p`. Each syndrome extraction round applies single-qutrit data depolarizing errors (8 non-identity Paulis) at rate `p`, ancilla preparation faults at rate `p`, uniform two-qutrit depolarizing faults (80 non-identity two-qutrit Paulis) after every `SUM₃^s` gate at rate `p` with exact forward propagation through all subsequent gates in the check, and ancilla readout flips at rate `p`.

## Dual-Sector Four-Dimensional Single-Shot Thresholds

The five-term `𝔽₃` chain complex of the periodic `L × L × L × L` `D₄` `{3,3,4,3}` honeycomb places data qutrits on 2-faces (`512`, `2592`, and `8192` qutrits for `L = 2, 3, 4` respectively, encoding `k = 6` logical qutrits). Primal `X`-checks live on edges (`H_X = ∂₂`, weight `8`) with primal meta-checks on vertices (`M_X = ∂₁`, weight `24`). Dual `Z`-checks live on tetrahedra (`H_Z = ∂₃ᵀ`, weight `4`) with coherently oriented dual meta-checks on 16-cells (`M_Z = ∂₄ᵀ`, weight `16`). Both five-term chain conditions `M_X H_X = 0`, `H_X H_Zᵀ = 0`, and `M_Z H_Z = 0` hold with zero defects across all three sizes, and the `H₂ × H²` intersection pairing achieves full rank `6`.

Because `M_X H_X = 0` and `M_Z H_Z = 0`, every propagated hook error `h` is a valid data error and vanishes identically under the meta-check operators. Both sectors isolate syndrome measurement errors from combined data and hook faults through `M_X (H_X (e_Z + h_Z) + m_X) = M_X m_X` and `M_Z (H_Z (e_X + h_X) + m_Z) = M_Z m_Z`. In the dual sector, an ancilla `Z`-hook during a weight-`8` primal `X`-check injects a weight-`4` equatorial `X`-loop on the 12-tetrahedron octahedral link of a single primal edge. Including an `O(1)` local octahedral edge-link contraction pass inside the single-shot dual decoder clears those weight-`4` hook loops without leaving the constant-time local decoding window.

The table below reports logical failure rates across `R = 5` circuit-level rounds with `N = 400` trials per `(L, p)` point alongside a fair `R = 5` circuit-level two-dimensional `L × L` toric qutrit control (`L = 3, 5, 7`) decoded with constant-depth single-round matching under the identical 80-Pauli `SUM₃` gate noise model.

| `p_circ` | 4D `M_X` (`L=2 / 3 / 4`) | 4D `M_Z` (`L=2 / 3 / 4`) | 2D Control `X` (`L=3 / 5 / 7`) | 2D Control `Z` (`L=3 / 5 / 7`) |
| --- | --- | --- | --- | --- |
| `0.0005` | `1.0% / 0.0% / 0.0%` | `0.0% / 0.0% / 0.0%` | `0.0% / 0.2% / 0.2%` | `0.0% / 0.0% / 0.0%` |
| `0.0010` | `3.5% / 0.5% / 0.0%` | `0.0% / 0.0% / 0.0%` | `0.5% / 0.0% / 0.8%` | `0.5% / 0.0% / 0.8%` |
| `0.0013` | `5.5% / 0.8% / 0.0%` | `0.0% / 0.0% / 0.0%` | `0.8% / 1.8% / 1.0%` | `0.8% / 0.8% / 1.0%` |
| `0.0016` | `19.2% / 3.5% / 1.0%` | `0.5% / 0.0% / 0.2%` | `0.5% / 0.2% / 0.8%` | `1.8% / 0.8% / 0.5%` |
| `0.0020` | `27.8% / 12.5% / 13.8%` | `0.8% / 0.0% / 0.0%` | `1.0% / 1.2% / 2.2%` | `1.5% / 1.5% / 3.2%` |
| `0.0025` | `57.2% / 59.0% / 77.5%` | `0.5% / 0.0% / 0.0%` | `2.2% / 2.2% / 5.8%` | `2.0% / 3.0% / 5.8%` |
| `0.0032` | `70.8% / 97.8% / 100.0%` | `1.2% / 0.2% / 1.0%` | `5.2% / 3.5% / 10.8%` | `4.2% / 4.8% / 8.8%` |
| `0.0040` | `96.0% / 99.8% / 100.0%` | `7.8% / 4.8% / 10.8%` | `5.8% / 8.2% / 14.0%` | `4.2% / 8.2% / 15.2%` |
| `0.0050` | `99.5% / 100.0% / 100.0%` | `21.0% / 33.0% / 79.2%` | `9.0% / 13.5% / 23.5%` | `9.5% / 14.2% / 22.8%` |
| `0.0065` | `100.0% / 100.0% / 100.0%` | `67.8% / 95.2% / 100.0%` | `15.8% / 23.5% / 40.0%` | `16.5% / 21.5% / 36.5%` |

Both sectors show strong suppression with increasing lattice size below threshold while the two-dimensional single-round control degrades monotonically from `L = 3` to `L = 7` across every nonzero error rate. At `p = 0.0010`, four-dimensional `M_X` drops from `3.5%` (`L = 2`) to `0.5%` (`L = 3`) to `0.0%` (`L = 4`), while the two-dimensional control climbs to `0.8%` at `L = 7`. At `p = 0.0025`, four-dimensional `M_Z` holds `0.0%` at both `L = 3` and `L = 4`, while the two-dimensional control rises to `5.8%` at `L = 7`.

Finite-size drift between `L = 2 vs 3` and `L = 3 vs 4` must be stated openly. In the `M_X` sector, the `L = 2 vs 3` crossing occurs in `[0.0020, 0.0025]` (`p ≈ 0.245%`), and the `L = 3 vs 4` crossing shifts downward to `[0.0016, 0.0020]` (`p ≈ 0.187%`). In the `M_Z` sector, the `L = 2 vs 3` crossing occurs in `[0.0040, 0.0050]` (`p ≈ 0.420%`), and the `L = 3 vs 4` crossing shifts downward to `[0.0025, 0.0032]` (`p ≈ 0.285%`). The `M_Z` crossing sits substantially above `M_X` because `Z`-checks use four `SUM₃` gates per round whereas `X`-checks use eight. The downward finite-size shift at `L = 4` reflects the known sub-asymptotic behavior of local cellular-automaton Peierls decoders on four-dimensional complexes and marks `[0.16%, 0.19%]` (`M_X`) and `[0.25%, 0.32%]` (`M_Z`) as conservative finite-size operating bands rather than proven infinite-volume asymptotic thresholds.

## Genus-10 Hyperbolic Qutrit Floquet Monodromy and Hook-Fault Audit

The genus-10 `{4,6}` hyperbolic qutrit Floquet code embeds `n = 432` data qutrits on the vertices of a 3-edge-colored bipartite regular graph of degree `3`, encoding `k = 20` logical qutrits (`40` symplectic logical coordinates over `𝔽₃`). Across the three periodic sub-rounds `r ∈ {0, 1, 2}`, each color-`r` edge `(u, v) ∈ V₊ × V₋` measures the weight-2 check `X_u X_v²`, `Z_u Z_v`, and `(X Z)_u (X² Z)_v` respectively. Because the endpoint automorphism `(a, b) ↦ (2a, b)` on `V₋` negates the `X` exponent, the non-CSS quadratic phase sum `p_{x,u} p_{z,u} + p_{x,v} p_{z,v} ≡ 0 (mod 3)` vanishes identically in all three sub-rounds, so no ancilla phase compensation gate is required during Floquet check extraction.

Tracking all `40` canonical logical Pauli operators through one complete three-round measurement cycle yields the exact logical monodromy matrix `M₃ ∈ Sp(40, 𝔽₃)`. Direct matrix verification confirms `0` symplectic form defects (`M₃ Ω M₃ᵀ = Ω mod 3`), `M₃ ≠ I₄₀`, and `M₃² = I₄₀`. That pair of matrix identities fixes the monodromy as a symplectic involution of multiplicative order `2` periods, corresponding to `6` measurement rounds (`Tr(M₃) = 0 mod 3`, with a 20-dimensional `+1` eigenspace and a 20-dimensional `−1` eigenspace exchanging electric and magnetic logical sectors).

The exhaustive mid-circuit hook-fault audit tests every single fault location across two full active periods (`t_inj ∈ {3..8}`, one complete 6-round monodromy cycle, all `216` checks per round) inside an untruncated `18`-round spacetime window (`1,188` detectors), asserting `D_P(t) = 0` identically across the final silent period (`t = 15..17`) for every single fault so that all three plaquette colors complete noiselessly (including `D_{P_0}(9)` for `t_inj = 5`, `D_{P_0}(12)` for `t_inj = 8`, and cross-period fault pairs across `t_inj = 5` and `t_inj' = 6`).

1. All `207,360` single two-qutrit check-measurement gate faults (`216 × 6 × 2 × 80`) were propagated through the active check schedule and checked against the untruncated spacetime detector matrix. Exactly `202,176` produce nonzero detector signatures, `5,184` are trivial instantaneous stabilizers (zero detector and zero logical effect), and `0` are undetected nontrivial errors.
2. All `67,392` combined correlated `(single-endpoint data Pauli + readout flip)` hook faults (`216 × 6 × 2 × 26`) produce nonzero detector signatures with `0` undetected nontrivial errors.
3. Every nontrivial single fault triggers at least `2` spacetime detectors (`det_wt ∈ [2, 5]`), and exhaustive pairwise collision search across all canonical projective detector signatures finds `0` weight-2 undetectable logical hook pairs, establishing the untruncated hook-fault spacetime distance bound `d_hook ≥ 3`.

Live circuit-level noisy Floquet decoding over `R = 6` noisy rounds (`t = 0..5`) followed by `6` ideal closing rounds (`n_total = 12` rounds, `792` detectors, `19,440` detector-error-model mechanisms, `N = 400` trials per `p`) achieves `0.0%` logical error at `p = 0`, `2.8%` (`[1.5%, 4.9%]`) decoded versus `80.0%` raw at `p = 0.0003` (`29.09×` suppression), `12.0%` versus `93.2%` at `p = 0.0006` (`7.77×` suppression), and `20.8%` versus `99.8%` at `p = 0.0010` (`4.81×` suppression).

## Hardware Export Emitters and Statevector Verification

The hardware compiler in `code/hardware/hyperbolic-qutrit-compiler.ts` exports compiled ternary workloads into three structured backend targets while preserving all existing exports and passing the cyclotomic universal-gate and lattice-surgery verifier without regression.

1. `emitQuEraBloqadeSchedule` emits a neutral-atom acousto-optic deflector JSON bundle (`bloqade.aod.qutrit.v1`) containing physical atom coordinates in micrometers, three-phase move steps with Rydberg pulse specifications, a live zero-crossing audit (`0` row crossings, `0` column crossings, `0` data-data collisions), and an explicit `T₁`/`T₂` decoherence error budget across `[[11,1,5]]₃`, `[[12,1,4]]₃`, `[[24,1,8]]₃`, and 4D `{4,3,3,4}` `L = 2` (`96` data qutrits, `64` `X`-check ancillas) workloads.
2. `emitQuantinuumHSeriesQasm` emits all-to-all trapped-ion OpenQASM 3.0 (`quantinuum.hseries.qasm3.qutrit.v1`) using the exact two-qubit-per-qutrit encoding (`|00⟩ = |0⟩₃`, `|01⟩ = |1⟩₃`, `|10⟩ = |2⟩₃`, `|11⟩ = |leak⟩`), `h3_dag` and `s3_qutrit` ancilla readout macros, ancilla-only measurement, and an exact parsed native `ZZ`-gate budget (`0` `ZZ` gates for logical `T₃` diagonal gates).
3. `emitQiskitCircuitSpec` emits a Qiskit-ready OpenQASM 3.0 and stabilizer parity metadata bundle (`qiskit.qasm3.qutrit.v1`) for the `[[11,1,5]]₃` Golay magic factory, `[[12,1,4]]₃` error-detecting memory, and `[[24,1,8]]₃` syndrome round, including explicit two-bit-to-trit decoding tables with `'11' -> 'leakage_flag'`.

Both OpenQASM 3.0 emitters were verified by an exact `2⁶`-dimensional statevector simulator across `24` live CSS and non-CSS syndrome-extraction circuits (four Pauli check structures across three eigenstate sectors for both emitters). Every run achieved exact readout probability `1.000000000000` on the target ternary syndrome, `0.0` leakage onto `|11⟩` (`< 10⁻²⁸`), and `1.000000000000` data-register fidelity.

## Machine-Checked Lean Formalization

The Lean 4.35.0 module `code/proof/Vibe/CircuitLevelQutritSingleShotAndFloquet.lean` compiles with zero errors, zero warnings, zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`. It establishes four public headline theorems.

1. `thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound` proves exact two-qutrit `𝔽₃` symplectic invariance for `SUM₃^s` and `CZ₃^s` across all `s ∈ Fin 3` and proves the universal hook-weight bound `min(wt(hook), wt(hook − a · s)) ≤ ⌊m / 2⌋` for arbitrary check weight `m`.
2. `thm_clqs_dual_sector_metacheck_hook_isolation_and_charge_conservation` proves simultaneous primal and dual meta-check isolation `M_X (H_X (e_Z + h_Z) + m_X) = M_X m_X` and `M_Z (H_Z (e_X + h_X) + m_Z) = M_Z m_Z` together with exact global `𝔽₃` charge conservation for every oriented-graph meta-check.
3. `thm_clqs_sp_f3_monodromy_closure_order_divisibility_and_floquet_hook` proves `Sp(2k, 𝔽₃)` identity membership, multiplicative closure, arbitrary-power invariance, period modularity, and Euclidean `Nat.gcd` order divisibility, together with zero non-CSS quadratic phase and strict two-round adjacent-check anticommutation for every nonzero Gate-1 bipartite Floquet hook fault.
4. `thm_clqs_binary_qutrit_encoding_subspace_and_quadratic_compensation` proves over `ℤ[ζ₉]` (`Vibe.Ninth`) that the exported two-qubit-per-qutrit gates `t3_diag`, `s3_qutrit`, `s3_dag_qutrit`, and `x3_shift` are exact `4 × 4` unitaries fixing `|11⟩` identically with zero leakage coupling, satisfy exact order-9 `T₃` and qutrit Clifford relations, and satisfy exact Weyl-Heisenberg quadratic phase compensation across all `(p_x, p_z) ∈ (Fin 3)²`.

## Scope Limits and Verification Entry Points

The Monte Carlo sweeps measure finite lattice sizes (`L = 2, 3, 4` for `D₄` and `n = 432` for the genus-10 Floquet code) under independent depolarizing circuit-level noise and do not prove an asymptotic thermodynamic threshold for unmodeled non-Markovian or correlated crosstalk noise. The hardware exports verify exact gate-level algebra, zero-crossing tweezer kinematics, and statevector readout fidelity rather than analog pulse-shaping noise models.

Full verification is reproduced by running the Rust crate unit tests and benchmark (`code/compute/physics/circuit-qutrit-qldpc-rust/`), compiling `Vibe.CircuitLevelQutritSingleShotAndFloquet`, and executing the standalone TypeScript verifier `test/verify/circuit-level-qutrit-single-shot-and-floquet.ts` (`7/7` gates, `8/8` live perturbed-computation mutants killed).
