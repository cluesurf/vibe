# Hyperbolic Quantum Algorithms and Native Qutrit Color-Register Encoding

A discrete ternary quantum cellular automaton on the `{3,4,3,4}` hyperbolic honeycomb and its flat 4D `D₄` Euclidean stand-in (`{3,3,4,3}` lattice, distinct from the 3D `{4,3,4}` horosphere) offers concrete algorithmic properties that differ from 2D binary qubit grids, while remaining strictly bounded by standard quantum complexity and lattice-physics constraints. Hyperbolic spatial expansion does not break the `BQP` boundary and does not speed up unstructured `NP`-complete search beyond the Grover lower bound `Ω(√N)`. Instead, `{3,4,3,4}` quotients, 4D `D₄` geometry, and native ternary registers deliver verifiable operational advantages across spatial search, 3-quark color-register encoding, 4D `D₄` ternary cluster states, and logarithmic-depth variational circuits, each documented alongside its exact baselines and obstructions.

This note documents exact analytical bounds, seven fail-closed deterministic verification gates in `test/verify/hyperbolic-quantum-algorithms-and-qutrit-qcd.ts` (wall time `305 ms`, RSS `160.2 MB`, eight genuine perturbed-computation negative-control mutants killed with zero survivors), and one substantive public headline theorem plus five private arithmetic/bridged helpers in `code/proof/Vibe/HyperbolicQuantumAlgorithmsAndQutritQCD.lean` bridged onto `Vibe.SpectralHomologyAndBoundStates`, `Vibe.CurvedOverlapAndSU3UnifiedQCA`, and `Vibe.Geometry`.

## Quantum Walk Spatial Search on Hyperbolic Quotients and Flat `D₄`

Coined Grover quantum-walk spatial search evolves an initial uniform superposition over directed arcs under `U = S · C'`, where unmarked vertices apply the Grover diffusion coin `C₀ = (2 / d) J_d − I_d` and the marked vertex applies `C_* = −I_d`. On a `d`-regular graph of `N` vertices, both the peak marked-vertex probability `p_peak` and the hitting time `T_*` depend on the spectral structure and spatial dimension.

On the infinite `{3,4,3,4}` universal cover, the Depth-4 reciprocal suffix certificate in `Vibe.SpectralHomologyAndBoundStates` proves `Δ_∞ > 0.52309` (`1 / Δ_4 < 2`). Gate `HQAQ-1` executes exact unitary coined spatial search across the finite `{3,4,3,4}` congruence quotient `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` (`N = 640`, degree `24`, exact non-trivial eigenvalue `λ₂ = 12` giving `Δ = 0.50000` and `1 / Δ = 2.0000`), two flat 4D `D₄` tori (`N = 256` and `N = 512`, degree `24`), and two 2D `ℤ²` torus controls (`N = 256` and `N = 576`, degree `4`). Every trajectory preserves unitarity to `< 10⁻¹²`.

| Graph Geometry | Vertices `N` | Degree `d` | Spectral Gap `Δ` | Peak Probability `p_peak` | Hitting Step `T_*` | Normalized `T_* / √N` |
| --- | --- | --- | --- | --- | --- | --- |
| `{3,4,3,4}` quotient `M₆₄₀` | `640` | `24` | `0.50000` | `0.4718` | `28` | `1.107` |
| Flat 4D `D₄` torus | `256` | `24` | `0.14645` | `0.4983` | `18` | `1.125` |
| Flat 4D `D₄` torus | `512` | `24` | `0.14645` | `0.4908` | `26` | `1.149` |
| 2D `ℤ²` torus control | `256` | `4` | `0.03806` | `0.2559` | `22` | `1.375` |
| 2D `ℤ²` torus control | `576` | `4` | `0.01705` | `0.2219` | `34` | `1.417` |

Both the hyperbolic quotient `M₆₄₀` (`p_peak = 0.4718`, `T_* = 1.107 √N`) and the flat 4D `D₄` tori (`p_peak = 0.4983` at `N = 256` and `0.4908` at `N = 512`, `T_* = 1.125` to `1.149 √N`) achieve optimal `O(√N)` spatial search near the `0.50` coined-search ceiling. Hyperbolic expansion is not required for `O(√N)` spatial search because all flat lattices of dimension `d ≥ 4` (including flat 4D `D₄`) also achieve `O(√N)` hitting time with `O(1)` success probability. The logarithmic `O(1 / log N)` peak-probability depression (`25.59%` dropping to `22.19%`) and `O(√(N log N))` slowdown (`1.375` rising to `1.417`) are specific to `d = 2` grids such as `ℤ²`.

## Three-Quark Color-Register Encoding Benchmark

Gate `HQAQ-2` is scoped explicitly as a 3-quark color-register encoding benchmark rather than a full Kogut-Susskind `Δ(27)` lattice gauge theory simulation. In discrete lattice gauge theory, replacing continuous `SU(3)` by its order-27 subgroup `Δ(27) = ⟨C, S⟩ ⊂ SU(3)` encounters a first-order bulk freezing transition at inverse coupling `β_f ≈ 1` to `2` (Bhanot and Rebbi 1981, Alexandru et al. 2019), obstructing a direct `β → ∞` continuum limit to continuous `SU(3)` Yang-Mills theory.

Within the register-encoding problem for `n` three-state color indices, three hardware encodings face distinct space-versus-locality trade-offs:

| Encoding of `n = 12` Color Registers | Hardware Units | Hilbert Dimension | Space Overhead vs `3¹²` | Local Gate Structure |
| --- | --- | --- | --- | --- |
| Native qutrits | `12` qutrits | `531,441` (`3¹²`) | `1.0000×` (`0.00%` unphysical) | Single-qutrit `C = Z₃`, `S = X₃` |
| Compressed block-encoded qubits (`⌈n log₂ 3⌉`) | `20` qubits | `1,048,576` (`2²⁰`) | `1.9731×` (`< 2×` constant) | Non-local multi-qubit encoding gates across registers |
| Naive 2-qubit per-register binary padding | `24` qubits | `16,777,216` (`4¹²`) | `31.5693×` (`96.83%` unphysical) | Entangling 2-qubit CNOT shift per register |

Theorem `thm_hqaq_qutrit_su3_hilbert_waste_elimination` proves strict exponential growth `(4 / 3)^(n + 1) = (4 / 3) · (4 / 3)ⁿ` relative to naive 2-qubit per-register padding (`4¹² > 31 · 3¹²`) and bridges directly to the native `3 × 3` unitary determinant-`1` representation of `Δ(27)` from `Vibe.CurvedOverlapAndSU3UnifiedQCA`. Gate `HQAQ-2` verifies two additional operational properties against naive 2-qubit padding:

1. Single-register gate entanglement: In native qutrit hardware, the `Δ(27)` clock `C = Z₃` and cyclic shift `S = X₃` are single-qutrit gates. In naive 2-qubit padding, the cyclic shift `S_pad` acting on `{|00⟩, |01⟩, |10⟩}` while fixing `|11⟩` has operator entanglement norm `√(Tr(G)² − Tr(G²)) = 2 √3 ≈ 3.4641` (operator Schmidt rank `≥ 2`), requiring multi-qubit entangling gates even for a single-site color shift.
2. Unphysical subspace leakage under depolarizing noise: Evolving the 3-quark Levi-Civita baryon color singlet `|B⟩ = (1 / √6) ∑ ε_{abc} |a, b, c⟩` for `10` steps of `U_step = U_E · U_B · S_cov` (`dim = 27` native qutrit vs `dim = 64` 6-qubit padded) preserves exact baryon fidelity at `p = 0` (`< 10⁻¹³` error). Under local depolarizing noise `p ∈ {0.005, 0.01, 0.02, 0.05}`, native qutrit evolution keeps unphysical leakage identically zero (`1.3 × 10⁻¹⁵` at `p = 0.05`, fidelity `0.2757`). Naive 2-qubit padding leaks steadily into the `37` unphysical states, matching `1 − (3 / 4 + (1 / 4)(1 − p)¹⁰)³` to `< 10⁻¹²` and reaching `27.18%` unphysical leakage (`0.2576` fidelity) at `p = 0.05`.

## Four-Dimensional `D₄` Ternary MBQC Cluster States

A ternary cluster state `|G⟩ = (∏_{(u, v) ∈ E} CZ₃(u, v)) |+⟩^{⊗ N}` is the unique `+1` simultaneous eigenstate of the `GF(3)` graph stabilizers `K_v = X_v ∏_{u ~ v} Z_u^{adj(v, u)}`. Theorem `thm_hqaq_gf3_cz3_cluster_stabilizer_commutativity_and_surface` proves universally for every finite symmetric graph that the symplectic commutator `⟨K_u, K_v⟩_ω = adj(v, u) − adj(u, v)` vanishes identically over `ℤ` and `GF(3)` (`[K_u, K_v] = 0`). It also proves that any signed correlation surface `c : V → ℤ` satisfying `∑_v c(v) adj(v, w) ≡ 0 (mod 3)` at every vertex `w` cancels all `Z` factors modulo `3`, leaving pure `X`-basis parity `∏_v K_v^{c(v)} = ∏_v X_v^{c(v)}`.

Gate `HQAQ-3` verifies this structure and establishes its exact geometric scope:

1. Isolated `3⁶ = 729`-dimensional 6-vertex octahedron cell vs full 4D `D₄`: On the isolated 6-vertex octahedron graph, all six stabilizers satisfy `K_v |G_oct⟩ = |G_oct⟩` to `2.7 × 10⁻¹⁶` and commute pairwise on generic probe states to `2.0 × 10⁻¹⁶`. The full-support signed surface `c = (1, 1, 1, 2, 2, 2)` obeys exact `X`-parity cancellation to `8.1 × 10⁻¹⁶`, and corrupting one directed edge weight breaks `[K₀, K₁] = 0` with norm `√3 ≈ 1.7321`. However, when that same 6-vertex octahedron is embedded inside the full 4D `D₄` torus (`N = 256`), 3-chromatic `D₄` triangles force exterior edge neighbors `w' = u + v`, causing nonzero `Z ≢ 0 (mod 3)` leakage onto `18` exterior sites. Thus the 6-vertex octahedron correlation surface closes only on the isolated octahedron graph and does not close locally inside full 4D `D₄`.
2. Global 4D `D₄` codimension-1 hyperplane correlation sheets: Among the `24` root vectors of `D₄`, `12` satisfy `r₃ = 0`, `6` satisfy `r₃ = +1`, and `6` satisfy `r₃ = −1`. Because `0`, `6`, and `12` are all multiples of `3`, an unsigned flat 3D hyperplane slice `S = {x : x₃ = 0}` (`32` vertices inside the `N = 256` `D₄` torus) closes globally with zero `Z` leakage modulo `3` across all `256` vertices (`∏_{v ∈ S} K_v = ∏_{v ∈ S} X_v`).
3. Isotropic `O(a⁴)` moments and classical 1D graph site percolation: Across `63` unit directions, `∑_{r ∈ D₄} (r · n)⁴ = 12 (‖n‖₂²)²` holds to `1.5 × 10⁻¹⁵` (`1 : 1` rotational isotropy), whereas hypercubic `ℤ⁴` exhibits an exact `4 : 1` directional 4th-moment anisotropy. In deterministic classical site-loss percolation (`24` hash-ordered trials per lattice), the 24-neighbor `D₄` graph has classical 1D site-percolation connectivity threshold `1 − p_c^{site}(D₄) = 0.916`, compared with `0.794` on 4D `ℤ⁴` and `0.693` on 3D `ℤ³`. This `0.916` figure is strictly a classical 1D graph site-percolation threshold (`1 − p_c^{site}`) and is NOT a logical MBQC fault-tolerance or erasure threshold.

## Isometric Tree Tensor Network Trainability vs Shallow and Deep Brickwork

Deep flat variational circuits acting on `N` qutrits form approximate unitary 2-designs whose local observable gradient variance collapses exponentially as `O(3⁻ᴺ)` (a barren plateau). In an `O(log N)`-depth isometric ternary Tree Tensor Network (TTN, zero disentanglers, `N = 3ᴸ` boundary qutrits), every gate outside the causal cone of a local boundary observable `O_loc = (Z₀ + Z₀†) / 2` satisfies `U† U = I` and cancels identically, leaving only `L = log₃ N` isometric layers in the Heisenberg pullback.

Gate `HQAQ-4` cross-checks the `L = 2` (`N = 9`) TTN causal-cone contraction against the full `3⁹ = 19,683`-dimensional unitary statevector to `1.4 × 10⁻¹⁵`, then compares the isometric TTN against BOTH a matched `O(log N)`-depth shallow flat 1D brickwork control (`D = 2`) and an `O(N)`-depth deep flat 1D brickwork barren-plateau control (`D = 2 N`).

| Ansatz Family | System Size `N` | Depth Scaling | Gradient Variance `Var(∂_θ ⟨O_loc⟩)` | Empirical Scaling Law |
| --- | --- | --- | --- | --- |
| Isometric ternary TTN (zero disentanglers, `L = 2`) | `9` | `O(log N)` | `1.35 × 10⁻¹` | Polynomial `N⁻⁰.⁴³` |
| Isometric ternary TTN (zero disentanglers, `L = 3`) | `27` | `O(log N)` | `8.50 × 10⁻²` | Polynomial `N⁻⁰.⁴³` |
| Isometric ternary TTN (zero disentanglers, `L = 4`) | `81` | `O(log N)` | `5.25 × 10⁻²` | Polynomial `N⁻⁰.⁴³` |
| Matched shallow flat 1D brickwork (`D = 2`) | `3, 5, 7` | `O(log N)` | `2.49 × 10⁻¹, 2.49 × 10⁻¹, 3.24 × 10⁻¹` | Constant `O(1)` (no barren plateau) |
| Deep flat 1D brickwork (`D = 6`) | `3` | `O(N)` | `6.02 × 10⁻²` | Exponential `2.93⁻ᴺ` |
| Deep flat 1D brickwork (`D = 10`) | `5` | `O(N)` | `3.83 × 10⁻³` | Exponential `2.93⁻ᴺ` |
| Deep flat 1D brickwork (`D = 14`) | `7` | `O(N)` | `8.18 × 10⁻⁴` | Exponential `2.93⁻ᴺ` |

Both the `O(log N)` isometric TTN (`5.25 × 10⁻²` at `N = 81`) and the matched `O(log N)` shallow flat 1D brickwork control (`3.24 × 10⁻¹` at `N = 7`) avoid the exponential barren plateau seen in the deep `O(N)` brickwork circuit (`8.18 × 10⁻⁴` at `N = 7`, exponential base `2.93⁻ᴺ`). This matched control confirms directly that logarithmic causal-cone depth, rather than hyperbolic curvature alone, drives local-observable trainability.

## Honest `BQP` Boundary and Canonical `T₃ ∈ C₃ \ C₂` Universality

Every finite-degree local quantum cellular automaton on `{3,4,3,4}` or `D₄` simulates `T` discrete steps on `N` sites with `24 N T` local elementary operations, placing it strictly inside `BQP`. Conversely, adding the canonical determinant-`1` cyclotomic phase gate `T₃ = diag(1, ζ₉, ζ₉⁸) ∈ ℤ[ζ₉]` (standardized to match the third-level Clifford-hierarchy gate in the qutrit magic-state module) to the ternary Clifford gates `{X₃, Z₃, CZ₃}` yields universal qutrit quantum computation. Gate `HQAQ-5` verifies `det(T₃) = 1`, `T₃⁹ = I` to `3.4 × 10⁻¹⁵`, confirms `T₃ ∉ C₂` via minimum Frobenius distance `min dist(T₃ X₃ T₃†, Pauli₃) = √(6 − 2 √3) ≈ 1.5925`, and verifies `T₃ ∈ C₃` explicitly by checking that `C_X = T₃ X₃ T₃†` conjugates both `X₃` and `Z₃` back into the 27-element ternary Pauli group to `0.0` error (`< 10⁻¹³`).

Gate `HQAQ-5` also confirms across all five quantum-walk runs that the actual Euclidean state separation never exceeds the Bennett-Bernstein-Brassard-Vazirani (BBBV) hybrid ceiling (`0` violations) and that every hitting time obeys `T_* ≥ 1.409 · (π / 4) √N`. Hyperbolic `{3,4,3,4}` geometry and native qutrits respect `BQP` and `Ω(√N)` without exception.

## Formal Verification Summary and Open Boundaries

In `code/proof/Vibe/HyperbolicQuantumAlgorithmsAndQutritQCD.lean`, one substantive public headline theorem carries explicit `Scope:` and `Does not prove:` declarations with zero placeholders, zero custom axioms, and zero classical or native-decide escapes. Five elementary arithmetic or previously bridged helpers (`thm_hqaq_spectral_gap_hitting_time_constant_overhead`, `thm_hqaq_qutrit_su3_hilbert_waste_elimination`, `thm_hqaq_mera_log_depth_trainability_vs_barren_plateau`, `thm_hqaq_bqp_completeness_and_grover_lower_bound`, and `thm_hqaq_d4_cluster_fourth_moment_isotropy_and_z4_control`) are demoted to `private theorem` so they do not inflate the public headline ledger.

| Public Headline Theorem (`Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_hqaq_gf3_cz3_cluster_stabilizer_commutativity_and_surface` | Universal `[K_u, K_v] = 0` on symmetric graphs, signed `Z`-cancellation, isolated 6-vertex octahedron witness and broken-edge control | Isolated 6-vertex octahedron surface does not close locally inside full 4D `D₄` (`18` exterior leaked sites), and logical MBQC fault-tolerance thresholds are distinct from classical site percolation `1 − p_c^{site}` |
