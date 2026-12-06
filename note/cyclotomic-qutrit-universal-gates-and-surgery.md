# Cyclotomic Qutrit Universal Gates and Hyperbolic Lattice Surgery

A fault-tolerant qutrit architecture on `{3,4,3,4}` and `{3,3,4,3}` requires four coupled layers: an exact universal single-qutrit and two-qutrit gate set over `ℤ[ζ₉][1/6]`, a low-overhead magic-state distillation factory, addressable logical Clifford and entangling operations on multi-logical-qutrit blocks, and a runnable hardware compiler targeting both OpenQASM 3.0 and reconfigurable neutral-atom optical tweezers.

This note documents the exact algebraic constructions, formal Lean `4.35.0` certificates, compiler algorithms, and verified quantitative benchmarks across all four layers.

## Native Cyclotomic Gate Algebra

Let `ζ₉ = exp(2πi / 9)` satisfy the irreducible sixth-degree cyclotomic polynomial `ζ₉⁶ + ζ₉³ + 1 = 0`, with `ω = ζ₉³ = exp(2πi / 3)` and `ζ₉⁻¹ = ζ₉⁸ = −ζ₉⁵ − ζ₉²`. Every generator of the single-qutrit Clifford group and the canonical third-level non-Clifford gate lives inside `ℤ[ζ₉][1/6]` without adjoining irrational radicals, because `i√3 = ω − ω² = 2ω + 1` gives `−i / √3 = −(2ω + 1) / 3 ∈ ℤ[ω][1/3] ⊂ ℤ[ζ₉][1/6]`.

On computational basis states `|0⟩`, `|1⟩`, `|2⟩`:

- Weyl-Heisenberg Pauli shift `X₃ |j⟩ = |(j + 1) mod 3⟩` and clock `Z₃ = diag(1, ω, ω²)` satisfy `X₃³ = Z₃³ = I` and `Z₃ X₃ = ω X₃ Z₃`.
- Clifford phase gate `S₃ = diag(1, 1, ω)` satisfies `S₃ X₃ S₃† = X₃ Z₃` and `S₃ Z₃ S₃† = Z₃`.
- Clifford Fourier gate `H₃ = −(2ω + 1) / 3 · (ω^{jk})` satisfies `H₃ X₃ H₃† = Z₃` and `H₃ Z₃ H₃† = X₃²`, generating the full `216`-element projective single-qutrit Clifford group `C₂ / U(1)` together with `S₃`, `X₃`, and `Z₃`.
- Two-qutrit controlled-SUM `CSUM₃ |a, b⟩ = |a, (b + a) mod 3⟩` satisfies `CSUM₃ (X₃ ⊗ I) CSUM₃† = X₃ ⊗ X₃`, `CSUM₃ (I ⊗ X₃) CSUM₃† = I ⊗ X₃`, `CSUM₃ (Z₃ ⊗ I) CSUM₃† = Z₃ ⊗ I`, and `CSUM₃ (I ⊗ Z₃) CSUM₃† = Z₃² ⊗ Z₃`.
- Canonical third-level non-Clifford gate `T₃ = diag(1, ζ₉, ζ₉⁸)` belongs to `SU(3, ℤ[ζ₉])` with `det(T₃) = 1`, exact order `9` (`T₃⁹ = I` and `T₃ᵏ ≠ I` for `1 ≤ k ≤ 8`), and exact cube-is-Pauli `T₃³ = Z₃`.

### Third-Level Clifford Separation

Membership in the third level of the qutrit Clifford hierarchy (`T₃ ∈ C₃ \ C₂`) rests on two exact matrix identities over `ℤ[ζ₉]`:

1. Inclusion in `C₃`: `T₃ Z₃ T₃† = Z₃` and `T₃ X₃ T₃† = ζ₉ · C_T`, where `C_T = X₃ Z₃² S₃² ∈ C₂` conjugates `Z₃ ↦ ω² Z₃` and `X₃ ↦ X₃ Z₃²`.
2. Exclusion from `C₂`: every scaled shift Pauli `M = α · X₃ Z₃ᵇ` (for any `b ∈ {0, 1, 2}` and any scalar `α` in any commutative ring) obeys the scalar-independent homogeneous polynomial identity `M₁₀ M₀₂ = M₂₁²`. For `M = T₃ X₃ T₃†`, `M₁₀ M₀₂ = ζ₉²` while `M₂₁² = ζ₉² ω ≠ ζ₉²`. Combined with `M₁₀ = ζ₉ ≠ 0` ruling out `a ∈ {0, 2}`, this excludes `T₃ X₃ T₃† = α · X₃ᵃ Z₃ᵇ` for every `(a, b)` and every scalar `α`.

### One-Shot Clifford Magic Teleportation

Preparing the magic state `|M_T⟩ = T₃ |+₃⟩` on ancilla `A`, coupling data qutrit `D` to `A` via `CSUM₃²(D → A)` (measuring `Z_D Z_A²`), and reading outcome `m ∈ {0, 1, 2}` leaves data qutrit `D` acted on by `diag(τ_m, τ_{m+1}, τ_{m+2})` with `(τ₀, τ₁, τ₂) = (1, ζ₉, ζ₉⁸)`. Applying the outcome-conditioned diagonal Clifford correction `C₀ = I`, `C₁ = Z₃ S₃`, or `C₂ = S₃²` recovers `T₃` deterministically up to global ninth-root phase `1`, `ζ₉`, or `ζ₉⁸` without non-Clifford feed-forward.

## Exact Cyclotomic Gate Synthesis

Because `T₃`, `S₃`, and `Z₃` are diagonal and commute, every `Clifford₃ + T₃` circuit reduces to alternating layers of non-diagonal Clifford transitions and `T₃^{±1}`. The compiler in `code/hardware/hyperbolic-qutrit-compiler.ts` provides two deterministic synthesizers verified in `BigInt` `ℤ[ζ₉][1/6]` arithmetic:

- Exact meet-in-the-middle synthesis (`synthesizeExactNinthGate`) searches over canonical `Clifford₃ + T₃` normal forms in ascending `T₃`-count order, recovering minimal-`T₃` exact decompositions across all `6/6` benchmark targets (`H S`, `T₃`, `H T₃ H†`, `T₃ H T₃`, `H T₃ S H T₃†`, `T₃ H T₃ H T₃`) with exact `BigInt` unitarity `U† U = I`.
- Heuristic multi-scale commutator beam synthesis (`synthesizeSU3Rotation`) constructs a deterministic `ℤ[ζ₉][1/3]` dictionary containing all `216` projective Cliffords, `T`-count `1` and `2` words, pure diagonal Cartan powers, and nested group commutators `[U, V] = U V U† V†` conjugated across `24` Cliffords to span all eight `su(3)` Lie-algebra directions down to fine angular shells. This is a finite-depth heuristic beam search rather than an asymptotically optimal Solovay-Kitaev or number-theoretic normal-form solver, while every returned matrix is verified exact unitary in `BigInt` `ℤ[ζ₉][1/6]`. Compiling continuous `SU(3)` rotations over six beam rounds yields `T₃ = 113` at projective distance `0.0238` for `R_Z(π/7, −π/7)` and `T₃ = 152` at projective distance `0.0278` for `R_Z(1.0, −0.37)`.

## Qutrit Magic-State Distillation Comparison

Eastin-Knill forbids any single quantum error-correcting code from possessing a universal set of transversal gates. The architecture separates genuine transversal magic-state distillation from non-distilling post-selected storage error-detection codes. Under single-qudit dephasing infidelity `p`, the two genuine magic-state distillation protocols compare directly:

| Distillation Code | Mechanism | Exact `γ = log(n/k)/log(d)` | Threshold `p_th` | `p_out(0.01)` | `P_acc(0.01)` |
| --- | --- | --- | --- | --- | --- |
| Binary `[[15, 1, 3]]₂` Bravyi-Kitaev | Transversal `T₂` on punctured Reed-Muller (`35 p³`, dephasing `p`) | `2.4650` | `0.14148` | `3.61 × 10⁻⁵` | `86.01%` |
| Qutrit `[[11, 1, 5]]₃` Ternary Golay | Exact transversal `C_T = T₃ X₃ T₃†` distilling `|M_T⟩` (`33/8 p⁵`, dephasing `p`) | `1.4899` | `1 − 1/√3 = 0.42265` | `4.34 × 10⁻¹⁰` | `89.53%` |

Two algebraic findings govern the qutrit factory:

1. Sign-normalizing the `[11, 5, 6]₃` dual ternary Golay check matrix `H₅` makes every row both self-orthogonal (`H₅ H₅ᵀ = 0 mod 3`) and orthogonal to the all-ones logical vector (`∑_j H₅[i, j] = 0 mod 3`). Every stabilizer `X(g)` and `Z(g)` of `[[11, 1, 5]]₃` is preserved with `+1` phase by the symmetric quadratic Clifford `P_sym = diag(1, ω, ω)` (`P_sym |j⟩ = ω^{j²} |j⟩`) as well as `X₃`, `Z₃`, and `H₃`. Because `C_T = T₃ X₃ T₃† = ζ₉ X₃ Z₃ P_sym` stabilizes `|M_T⟩ = T₃ |+₃⟩`, `C_T^{⊗11}` acts transversally on `[[11, 1, 5]]₃`, distilling `|M_T⟩` directly with exact dual weights `1 + 132 z⁶ + 110 z⁹` and logical error weights `132 z⁵ + 330 z⁸ + 24 z¹¹`.
2. Over `ℚ`, the Golay fixed-point difference factors identically as `2048 ((1 − p) P_err(p) − p P_ok(p)) = p (3 p − 2) (3 p² − 6 p + 2) Q(p)` with `Q(p) > 0` for all `p ∈ (0, 1/2)`. This proves `p_th = 1 − 1/√3 ≈ 0.42265` as an exact algebraic threshold and yields an `83,198×` error-rate advantage over binary 15-to-1 at `p_in = 0.01` in a single round. As an additional cross-check, direct transversal `T₃†` is also verified on the `26`-qutrit punctured ternary Reed-Muller code `RM₃(1, 3)*` (logical phases `0, 8, 1 mod 9` on logical codewords `0, 1, 2`).

Integer-power bounds establish the distillation overhead exponent separation without transcendental approximations: `11² < 5³` (`γ(11, 5) < 3/2`) and `3¹² < 15⁵` (`γ(15, 3) > 12/5`).

### Post-Selected Storage Error-Detection Codes (Non-Distilling)

Neither `[[12, 1, 4]]₃` nor `[[24, 1, 8]]₃` possesses a transversal third-level non-Clifford gate that distills `|M_T⟩`. Both codes operate strictly as post-selected storage and stabilizer error-detection buffers (receiving magic states from the `[[11, 1, 5]]₃` factory via teleportation or lattice surgery) rather than magic-state distillation factories:

| Storage Detection Code (Non-Distilling) | Mechanism | Exact `log(n/k)/log(d)` | Detection Crossover | `p_out(0.01)` | `P_acc(0.01)` |
| --- | --- | --- | --- | --- | --- |
| Qutrit `[[12, 1, 4]]₃` `W(F₄)` Slice | Post-selected 8-Pauli stabilizer error detection (`9/512 p⁴`, `B₄ = 72`) | `1.7925` | `0.6667` (8-Pauli detection) | `1.85 × 10⁻¹⁰` | `88.64%` |
| Qutrit `[[24, 1, 8]]₃` 24-Cell Bulk | Post-selected distance-8 storage error detection (weight `≥ 8` envelope) | `1.5283` | `0.2649` (all-wt-8 upper bound) | `8.12 × 10⁻¹¹` (upper) | `78.57%` (lower) |

## Fold-Transversal Cliffords and Addressable Lattice Surgery

On the `W(F₄)`-covariant `[[24, 1, 8]]₃` code (`hcBulk23` in `Vibe.HolographicCode`, rank `23`, `0` isotropy defects), the four Bourbaki reflections `s₀, s₁, s₂, s₃` lift linearly to `S₃ < GL₂(3)`. Restricting to determinant `+1` unitary words:

- The pure-permutation fold `w_M = [s₀]` swaps frames `F₀ ↔ F₁` with local identity `I₂`, acting on `(X_L, Z_L)` as `M̄_{−1}: (X_L, Z_L) ↦ (2 X_L, 2 Z_L) mod 3`.
- The proper unitary word `w_P = [s₂, s₃]` fixes every frame and applies `P = (1, 1; 0, 1) ∈ SL₂(3)` locally, acting as `P̄: (X_L, Z_L) ↦ (X_L, X_L + Z_L) mod 3`.
- Together `⟨w_M, w_P⟩` preserve `rowSpan(hcBulk23)` and `hcSymp48` identically while generating an exact order-6 unitary fold-transversal logical Clifford subgroup inside `SL₂(3)`.

Because `[[24, 1, 8]]₃` is non-CSS (`W₉⁽⁶⁾` mixes `X` and `Z`), transversal `CSUM₃^{⊗24}` does not preserve `S ⊗ S`. To demonstrate algebraic spectator-invariant multi-logical surgery on a concrete multi-logical block, we construct the flat `4D` hypercubic `{4,3,3,4}` toric chain complex over `𝔽₃` at both `L = 2` (`16` vertices, `64` edges, `96` data plaquettes, `64` cubes, `16` 4-cells, `rank(H_X) = rank(H_Z) = 45`, `K = 6`, `[[96, 6, 4]]₃`) and `L = 3` (`81` vertices, `324` edges, `486` data plaquettes, `324` cubes, `81` 4-cells, `K = 6`, `[[486, 6, 9]]₃`), verifying `∂₁ ∂₂ = ∂₂ ∂₃ = ∂₃ ∂₄ = 0 mod 3` on both sizes:

- Targeting any distinct logical pair `(i, j)` (`i ≠ j`) attaches a 1D cyclic ternary ancilla ring of weight `w = |supp(X̄_i + X̄_j)|` with local merge checks `m_r = c_r X_{q_r} + X_{a_r} + 2 X_{a_{r+1}}`.
- Summing all `w` merge checks cancels the ancilla ring identically mod `3`, reconstructing `M_{ij} = X̄_i + X̄_j`.
- Every base `Z`-stabilizer (`64/64` at `L = 2`) and every spectator logical `Z̄_k` (`k ∉ {i, j}`) extends uniquely onto the ancilla ring via the prefix recurrence `u_{r+1} = u_r + c_r z[q_r] mod 3`, guaranteeing exact commutation with every individual merge check and zero disturbance to all four spectators.
- Individual target duals `Z̄_i` and `Z̄_j` satisfy `⟨M_{ij}, Z̄_i⟩ = ⟨M_{ij}, Z̄_j⟩ = 1`, while the merged dual `Z̄_merged = Z̄_i + 2 Z̄_j` satisfies `⟨M_{ij}, Z̄_merged⟩ = 0` and `⟨X̄_i, Z̄_merged⟩ = 1`, reducing the active logical dimension cleanly from `6` to `5`.
- Explicit scope caveat: this 1D ancilla-ring construction is a minimal algebraic spectator-invariance proof-of-concept whose extended `Z`-check weight scales as `O(w)` (reaching weight `12` at `L = 2`) with single-round measurement distance `d_meas = 1`, rather than an asymptotically LDPC 2D homological surgery bridge.

## OpenQASM 3.0 and Neutral-Atom Tweezer Compiler

`code/hardware/hyperbolic-qutrit-compiler.ts` compiles three end-to-end workloads (plus a separate non-distilling `[[12, 1, 4]]₃` detection workload) onto two distinct hardware targets: strict OpenQASM 3.0 programs for binary qubit backends (2 qubits per qutrit: `|0⟩ = |00⟩`, `|1⟩ = |01⟩`, `|2⟩ = |10⟩`, `|11⟩ = leakage`, official `stdgates.inc` plus custom `gate` declarations `prep_plus3`, `t3_diag`, `s3_qutrit`, `s3_dag_qutrit`, `h3_dag`, `cz3_qutrit`, `sum3_qutrit`) and crossing-free 3-phase 2D optical-tweezer Acousto-Optic Deflector (AOD) shuttling schedules for native single-atom 3-level qutrit Rydberg arrays (`1` atom per qutrit):

| Workload | Data + Ancilla Qutrits | QASM Qubits / Measured Ancilla Bits | OpenQASM 3.0 Ops | AOD Rydberg Layers (Primitive Ops) | Verification Certificate |
| --- | --- | --- | --- | --- | --- |
| `[[24, 1, 8]]₃` syndrome & erasure | `24 + 23` | `94 / 46` | `376` | `67` (`330`) | `0` QASM errors, `0` data qubits measured, `0` AOD crossings/clearance defects, `3/3` maximal `|E| = 7` erasures recovered |
| Flat `4D` `{4,3,3,4}` single-shot round (`L = 2` circuit, `L = 3` meta-repair) | `96 + 64` | `320 / 128` | `704` | `29` (`576`) | `0` QASM errors, `0` AOD crossings, `L = 3` unique single-edge meta-repair `648/648` (`maxAmbig = 1`), `L = 2` twin-edge ambiguity `128/128` (`maxAmbig = 2`) |
| `[[11, 1, 5]]₃` Golay `ζ₉` magic factory | `11 + 10` | `42 / 20` | `126` | `21` (`84`) | `0` QASM errors, `0` AOD crossings, zero-CNOT `t3_diag` Frobenius error `0.0` |

Three hardware compilation properties are verified end to end:

1. Every syndrome ancilla applies `cz3_qutrit` then `sum3_qutrit` (matching standard `X₃^{p_x} Z₃^{p_z}` Pauli ordering), applies non-CSS quadratic phase compensation `s3_qutrit` or `s3_dag_qutrit` (`diag(1, 1, ω^{∑ p_{x,q} p_{z,q}}, 1)`) whenever `∑ p_{x,q} p_{z,q} mod 3 ≠ 0`, applies the exact 2-qubit-encoded inverse qutrit Fourier gate `h3_dag` (12 `stdgates.inc` gates fixing `|11⟩`), and measures ONLY the ancilla qubits (`c[i] = measure q[ancStart + i]`) so data qutrits stay coherent. A fail-closed OpenQASM 3.0 statevector simulator executing the parsed custom gates across `12/12` CSS and non-CSS mixed `XZ` stabilizer eigenstates (`s ∈ {0, 1, 2}`) verifies `prob(s) = 1.000000000000`, leakage `< 10⁻³²`, and data-state fidelity `1.000000000000`, while killing mutants that omit `h3_dag` (collapsing to uniform `1/3` noise) or omit `s3_qutrit`.
2. In the binary 2-qubit qutrit encoding, `T₃ = diag(1, ζ₉, ζ₉⁸, 1)` compiles to `rz(−2π/9)` on `q₀` and `rz(+2π/9)` on `q₁`, requiring zero two-qubit CNOT gates, zero leakage coupling, and exact `+1` phase on `|11⟩`.
3. On the native single-atom qutrit Rydberg AOD target, every `CheckInteraction` expands into its exact primitive gate multiplicity (`pauliZ` copies of `cz3` and `pauliX` copies of `sum3`, never deduplicated) and decomposes into strictly order-preserving monotone matchings (`a₁ < a₂` implies `d₁ < d₂`). Each Rydberg layer executes an explicit 3-phase vertical-pickup (`y = 4 → 2`), horizontal-shift in an empty transit lane (`y = 2`, guaranteed clear of all stationary ancillas at `y = 4` and data atoms at `y = 0`), and vertical-drop (`y = 2 → 1`) followed by the symmetric 3-phase return, with zero AOD row/column crossings, zero stationary-row clearance violations, zero diagonal moves, and zero dropped gate multiplicities.

## Formal Verification and Scope Boundaries

The Lean `4.35.0` module `code/proof/Vibe/CyclotomicQutritUniversalGatesAndSurgery.lean` certifies six headline theorems (`thm_cqus_weyl_heisenberg_and_clifford_algebra`, `thm_cqus_t3_order9_and_cube_pauli`, `thm_cqus_t3_third_level_clifford_separation`, `thm_cqus_qutrit_magic_distillation_suppression_and_gamma`, `thm_cqus_wf4_fold_transversal_cliffords`, and `thm_cqus_addressable_lattice_surgery_spectator_invariance`) with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`.

The standalone verifier `test/verify/cyclotomic-qutrit-universal-gates-and-surgery.ts` executes all seven gates (`CQUS-G1` through `CQUS-G7`) and kills `12/12` per-equation negative-control mutants in `~0.55 s` and `~195 MB` RSS.

Scope boundaries are explicit: the proofs and compiler verify exact discrete algebraic, combinatorial, homological, statevector, grammar, and geometric crossing invariants. Analog pulse calibration fidelities, finite-temperature atomic loss during AOD transport, 2D LDPC surgery bridges, and physical circuit-level thresholds under hardware-specific non-Markovian noise remain outside the scope of these discrete algebraic certificates.
