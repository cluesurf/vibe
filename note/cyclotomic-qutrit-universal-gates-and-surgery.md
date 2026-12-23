# Cyclotomic Qutrit Universal Gates and Hyperbolic Lattice Surgery

A fault-tolerant qutrit architecture on $`\{3,4,3,4\}`$ and $`\{3,3,4,3\}`$ requires four coupled layers: an exact universal single-qutrit and two-qutrit gate set over $`\mathbb{Z}[\zeta_9][1/6]`$, a low-overhead magic-state distillation factory, addressable logical Clifford and entangling operations on multi-logical-qutrit blocks, and a runnable hardware compiler targeting both OpenQASM 3.0 and reconfigurable neutral-atom optical tweezers.

This note documents the exact algebraic constructions, formal Lean `4.35.0` certificates, compiler algorithms, and verified quantitative benchmarks across all four layers.

## Native Cyclotomic Gate Algebra

Let $`\zeta_9 = \exp(2\pi i / 9)`$ satisfy the irreducible sixth-degree cyclotomic polynomial $`\zeta_9^6 + \zeta_9^3 + 1 = 0`$, with $`\omega = \zeta_9^3 = \exp(2\pi i / 3)`$ and $`\zeta_9^{-1} = \zeta_9^8 = -\zeta_9^5 - \zeta_9^2`$. Every generator of the single-qutrit Clifford group and the canonical third-level non-Clifford gate lives inside $`\mathbb{Z}[\zeta_9][1/6]`$ without adjoining irrational radicals, because $`i\sqrt{3} = \omega - \omega^2 = 2\omega + 1`$ gives $`-i / \sqrt{3} = -(2\omega + 1) / 3 \in \mathbb{Z}[\omega][1/3] \subset \mathbb{Z}[\zeta_9][1/6]`$.

On computational basis states $`|0\rangle`$, $`|1\rangle`$, $`|2\rangle`$:

- Weyl-Heisenberg Pauli shift $`X_3 |j\rangle = |(j + 1) mod 3\rangle`$ and clock $`Z_3 = \mathrm{diag}(1, \omega, \omega^2)`$ satisfy $`X_3^3 = Z_3^3 = I`$ and $`Z_3 X_3 = \omega X_3 Z_3`$.
- Clifford phase gate $`S_3 = \mathrm{diag}(1, 1, \omega)`$ satisfies $`S_3 X_3 S_3^{\dagger} = X_3 Z_3`$ and $`S_3 Z_3 S_3^{\dagger} = Z_3`$.
- Clifford Fourier gate $`H_3 = -(2\omega + 1) / 3 \cdot (\omega^{jk})`$ satisfies $`H_3 X_3 H_3^{\dagger} = Z_3`$ and $`H_3 Z_3 H_3^{\dagger} = X_3^2`$, generating the full 216-element projective single-qutrit Clifford group $`C_2 / U(1)`$ together with $`S_3`$, $`X_3`$, and $`Z_3`$.
- Two-qutrit controlled-SUM $`CSUM_3 |a, b\rangle = |a, (b + a) mod 3\rangle`$ satisfies $`CSUM_3 (X_3 \otimes I) CSUM_3^{\dagger} = X_3 \otimes X_3`$, $`CSUM_3 (I \otimes X_3) CSUM_3^{\dagger} = I \otimes X_3`$, $`CSUM_3 (Z_3 \otimes I) CSUM_3^{\dagger} = Z_3 \otimes I`$, and $`CSUM_3 (I \otimes Z_3) CSUM_3^{\dagger} = Z_3^2 \otimes Z_3`$.
- Canonical third-level non-Clifford gate $`T_3 = \mathrm{diag}(1, \zeta_9, \zeta_9^8)`$ belongs to $`\mathrm{SU}(3, \mathbb{Z}[\zeta_9])`$ with $`\det(T_3) = 1`$, exact order 9 ($`T_3^9 = I`$ and $`T_3^k \neq I`$ for $`1 \le k \le 8`$), and exact cube-is-Pauli $`T_3^3 = Z_3`$.

### Third-Level Clifford Separation

Membership in the third level of the qutrit Clifford hierarchy ($`T_3 \in C_3 \ C_2`$) rests on two exact matrix identities over $`\mathbb{Z}[\zeta_9]`$:

1. Inclusion in $`C_3`$: $`T_3 Z_3 T_3^{\dagger} = Z_3`$ and $`T_3 X_3 T_3^{\dagger} = \zeta_9 \cdot C_T`$, where $`C_T = X_3 Z_3^2 S_3^2 \in C_2`$ conjugates $`Z_3 \mapsto \omega^2 Z_3`$ and $`X_3 \mapsto X_3 Z_3^2`$.
2. Exclusion from $`C_2`$: every scaled shift Pauli $`M = \alpha \cdot X_3 Z_3^b`$ (for any $`b \in \{0, 1, 2\}`$ and any scalar $`\alpha`$ in any commutative ring) obeys the scalar-independent homogeneous polynomial identity $`M_{10} M_{02} = M_{21}^2`$. For $`M = T_3 X_3 T_3^{\dagger}`$, $`M_{10} M_{02} = \zeta_9^2`$ while $`M_{21}^2 = \zeta_9^2 \omega \neq \zeta_9^2`$. Combined with $`M_{10} = \zeta_9 \neq 0`$ ruling out $`a \in \{0, 2\}`$, this excludes $`T_3 X_3 T_3^{\dagger} = \alpha \cdot X_3^a Z_3^b`$ for every `(a, b)` and every scalar $`\alpha`$.

### One-Shot Clifford Magic Teleportation

Preparing the magic state $`|M_T\rangle = T_3 |+_3\rangle`$ on ancilla $`A`$, coupling data qutrit $`D`$ to $`A`$ via $`CSUM_3^2(D \to A)`$ (measuring $`Z_D Z_A^2`$), and reading outcome $`m \in \{0, 1, 2\}`$ leaves data qutrit $`D`$ acted on by $`\mathrm{diag}(\tau_m, \tau_{m+1}, \tau_{m+2})`$ with $`(\tau_0, \tau_1, \tau_2) = (1, \zeta_9, \zeta_9^8)`$. Applying the outcome-conditioned diagonal Clifford correction $`C_0 = I`$, $`C_1 = Z_3 S_3`$, or $`C_2 = S_3^2`$ recovers $`T_3`$ deterministically up to global ninth-root phase 1, $`\zeta_9`$, or $`\zeta_9^8`$ without non-Clifford feed-forward.

## Exact Cyclotomic Gate Synthesis

Because $`T_3`$, $`S_3`$, and $`Z_3`$ are diagonal and commute, every $`Clifford_3 + T_3`$ circuit reduces to alternating layers of non-diagonal Clifford transitions and $`T_3^{\pm1}`$. The compiler in `code/hardware/hyperbolic-qutrit-compiler.ts` provides two deterministic synthesizers verified in `BigInt` $`\mathbb{Z}[\zeta_9][1/6]`$ arithmetic:

- Exact meet-in-the-middle synthesis (`synthesizeExactNinthGate`) searches over canonical $`Clifford_3 + T_3`$ normal forms in ascending $`T_3`$-count order, recovering minimal-$`T_3`$ exact decompositions across all 6/6 benchmark targets (`H S`, $`T_3`$, $`H T_3 H^{\dagger}`$, $`T_3 H T_3`$, $`H T_3 S H T_3^{\dagger}`$, $`T_3 H T_3 H T_3`$) with exact `BigInt` unitarity $`U^{\dagger} U = I`$.
- Heuristic multi-scale commutator beam synthesis (`synthesizeSU3Rotation`) constructs a deterministic $`\mathbb{Z}[\zeta_9][1/3]`$ dictionary containing all 216 projective Cliffords, $`T`$-count 1 and 2 words, pure diagonal Cartan powers, and nested group commutators $`[U, V] = U V U^{\dagger} V^{\dagger}`$ conjugated across 24 Cliffords to span all eight `su(3)` Lie-algebra directions down to fine angular shells. This is a finite-depth heuristic beam search rather than an asymptotically optimal Solovay-Kitaev or number-theoretic normal-form solver, while every returned matrix is verified exact unitary in `BigInt` $`\mathbb{Z}[\zeta_9][1/6]`$. Compiling continuous $`\mathrm{SU}(3)`$ rotations over six beam rounds yields $`T_3 = 113`$ at projective distance 0.0238 for $`R_Z(\pi/7, -\pi/7)`$ and $`T_3 = 152`$ at projective distance 0.0278 for $`R_Z(1.0, -0.37)`$.

## Qutrit Magic-State Distillation Comparison

Eastin-Knill forbids any single quantum error-correcting code from possessing a universal set of transversal gates. The architecture separates genuine transversal magic-state distillation from non-distilling post-selected storage error-detection codes. Under single-qudit dephasing infidelity $`p`$, the two genuine magic-state distillation protocols compare directly:

| Distillation Code | Mechanism | Exact $`\gamma = \log(n/k)/\log(d)`$ | Threshold $`p_{\mathrm{th}}`$ | $`p_{\mathrm{out}}(0.01)`$ | $`P_{\mathrm{acc}}(0.01)`$ |
| --- | --- | --- | --- | --- | --- |
| Binary $`[[15, 1, 3]]_2`$ Bravyi-Kitaev | Transversal $`T_2`$ on punctured Reed-Muller ($`35 p^3`$, dephasing $`p`$) | 2.4650 | 0.14148 | $`3.61 \times 10^{-5}`$ | 86.01% |
| Qutrit $`[[11, 1, 5]]_3`$ Ternary Golay | Exact transversal $`C_T = T_3 X_3 T_3^{\dagger}`$ distilling $`\vert M_T\rangle`$ ($`33/8 p^5`$, dephasing $`p`$) | 1.4899 | $`1 - 1/\sqrt{3} = 0.42265`$ | $`4.34 \times 10^{-10}`$ | 89.53% |

Two algebraic findings govern the qutrit factory:

1. Sign-normalizing the $`[11, 5, 6]_3`$ dual ternary Golay check matrix $`H_5`$ makes every row both self-orthogonal ($`H_5 H_5^T = 0 mod 3`$) and orthogonal to the all-ones logical vector ($`\sum_j H_5[i, j] = 0 mod 3`$). Every stabilizer $`X(g)`$ and $`Z(g)`$ of $`[[11, 1, 5]]_3`$ is preserved with $`+1`$ phase by the symmetric quadratic Clifford $`P_{\mathrm{sym}} = \mathrm{diag}(1, \omega, \omega)`$ ($`P_{\mathrm{sym}} |j\rangle = \omega^{j^2} |j\rangle`$) as well as $`X_3`$, $`Z_3`$, and $`H_3`$. Because $`C_T = T_3 X_3 T_3^{\dagger} = \zeta_9 X_3 Z_3 P_{\mathrm{sym}}`$ stabilizes $`|M_T\rangle = T_3 |+_3\rangle`$, $`C_T^{\otimes11}`$ acts transversally on $`[[11, 1, 5]]_3`$, distilling $`|M_T\rangle`$ directly with exact dual weights $`1 + 132 z^6 + 110 z^9`$ and logical error weights $`132 z^5 + 330 z^8 + 24 z^{11}`$.
2. Over $`\mathbb{Q}`$, the Golay fixed-point difference factors identically as $`2048 ((1 - p) P_{\mathrm{err}}(p) - p P_{\mathrm{ok}}(p)) = p (3 p - 2) (3 p^2 - 6 p + 2) Q(p)`$ with $`Q(p) > 0`$ for all $`p \in (0, 1/2)`$. This proves $`p_{\mathrm{th}} = 1 - 1/\sqrt{3} \approx 0.42265`$ as an exact algebraic threshold and yields an $`83{,}198\times`$ error-rate advantage over binary 15-to-1 at $`p_{\mathrm{in}} = 0.01`$ in a single round. As an additional cross-check, direct transversal $`T_3^{\dagger}`$ is also verified on the 26-qutrit punctured ternary Reed-Muller code $`RM_3(1, 3)*`$ (logical phases `0, 8, 1 mod 9` on logical codewords $`0, 1, 2`$).

Integer-power bounds establish the distillation overhead exponent separation without transcendental approximations: $`11^2 < 5^3`$ ($`\gamma(11, 5) < 3/2`$) and $`3^{12} < 15^5`$ ($`\gamma(15, 3) > 12/5`$).

### Post-Selected Storage Error-Detection Codes (Non-Distilling)

Neither $`[[12, 1, 4]]_3`$ nor $`[[24, 1, 8]]_3`$ possesses a transversal third-level non-Clifford gate that distills $`|M_T\rangle`$. Both codes operate strictly as post-selected storage and stabilizer error-detection buffers (receiving magic states from the $`[[11, 1, 5]]_3`$ factory via teleportation or lattice surgery) rather than magic-state distillation factories:

| Storage Detection Code (Non-Distilling) | Mechanism | Exact $`\log(n/k)/\log(d)`$ | Detection Crossover | $`p_{\mathrm{out}}(0.01)`$ | $`P_{\mathrm{acc}}(0.01)`$ |
| --- | --- | --- | --- | --- | --- |
| Qutrit $`[[12, 1, 4]]_3`$ $`W(F_4)`$ Slice | Post-selected 8-Pauli stabilizer error detection ($`9/512 p^4`$, $`B_4 = 72`$) | 1.7925 | 0.6667 (8-Pauli detection) | $`1.85 \times 10^{-10}`$ | 88.64% |
| Qutrit $`[[24, 1, 8]]_3`$ 24-Cell Bulk | Post-selected distance-8 storage error detection (weight $`\ge 8`$ envelope) | 1.5283 | 0.2649 (all-wt-8 upper bound) | $`8.12 \times 10^{-11}`$ (upper) | 78.57% (lower) |

## Fold-Transversal Cliffords and Addressable Lattice Surgery

On the $`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ code (`hcBulk23` in `Vibe.HolographicCode`, rank 23, 0 isotropy defects), the four Bourbaki reflections $`s_0, s_1, s_2, s_3`$ lift linearly to $`S_3 < GL_2(3)`$. Restricting to determinant $`+1`$ unitary words:

- The pure-permutation fold $`w_M = [s_0]`$ swaps frames $`F_0 \leftrightarrow F_1`$ with local identity $`I_2`$, acting on $`(X_L, Z_L)`$ as $`\bar{M}_{-1}: (X_L, Z_L) \mapsto (2 X_L, 2 Z_L) mod 3`$.
- The proper unitary word $`w_P = [s_2, s_3]`$ fixes every frame and applies $`P = (1, 1; 0, 1) \in SL_2(3)`$ locally, acting as $`\bar{P}: (X_L, Z_L) \mapsto (X_L, X_L + Z_L) mod 3`$.
- Together $`\langle w_M, w_P\rangle`$ preserve `rowSpan(hcBulk23)` and `hcSymp48` identically while generating an exact order-6 unitary fold-transversal logical Clifford subgroup inside $`SL_2(3)`$.

Because $`[[24, 1, 8]]_3`$ is non-CSS ($`W_9^{(6)}`$ mixes $`X`$ and $`Z`$), transversal $`CSUM_3^{\otimes24}`$ does not preserve $`S \otimes S`$. To demonstrate algebraic spectator-invariant multi-logical surgery on a concrete multi-logical block, we construct the flat `4D` hypercubic $`\{4,3,3,4\}`$ toric chain complex over $`\mathbb{F}_3`$ at both $`L = 2`$ (16 vertices, 64 edges, 96 data plaquettes, 64 cubes, 16 4-cells, $`rank(H_X) = rank(H_Z) = 45`$, $`K = 6`$, $`[[96, 6, 4]]_3`$) and $`L = 3`$ (81 vertices, 324 edges, 486 data plaquettes, 324 cubes, 81 4-cells, $`K = 6`$, $`[[486, 6, 9]]_3`$), verifying $`\partial_1 \partial_2 = \partial_2 \partial_3 = \partial_3 \partial_4 = 0 mod 3`$ on both sizes:

- Targeting any distinct logical pair `(i, j)` ($`i \neq j`$) attaches a 1D cyclic ternary ancilla ring of weight $`w = |supp(\bar{X}_i + \bar{X}_j)|`$ with local merge checks $`m_r = c_r X_{q_r} + X_{a_r} + 2 X_{a_{r+1}}`$.
- Summing all $`w`$ merge checks cancels the ancilla ring identically mod 3, reconstructing $`M_{ij} = \bar{X}_i + \bar{X}_j`$.
- Every base $`Z`$-stabilizer (64/64 at $`L = 2`$) and every spectator logical $`\bar{Z}_k`$ ($`k \notin \{i, j\}`$) extends uniquely onto the ancilla ring via the prefix recurrence $`u_{r+1} = u_r + c_r z[q_r] mod 3`$, guaranteeing exact commutation with every individual merge check and zero disturbance to all four spectators.
- Individual target duals $`\bar{Z}_i`$ and $`\bar{Z}_j`$ satisfy $`\langle M_{ij}, \bar{Z}_i\rangle = \langle M_{ij}, \bar{Z}_j\rangle = 1`$, while the merged dual $`\bar{Z}_{\mathrm{merged}} = \bar{Z}_i + 2 \bar{Z}_j`$ satisfies $`\langle M_{ij}, \bar{Z}_{\mathrm{merged}}\rangle = 0`$ and $`\langle\bar{X}_i, \bar{Z}_{\mathrm{merged}}\rangle = 1`$, reducing the active logical dimension cleanly from 6 to 5.
- Explicit scope caveat: this 1D ancilla-ring construction is a minimal algebraic spectator-invariance proof-of-concept whose extended $`Z`$-check weight scales as $`O(w)`$ (reaching weight 12 at $`L = 2`$) with single-round measurement distance $`d_{\mathrm{meas}} = 1`$, rather than an asymptotically LDPC 2D homological surgery bridge.

## OpenQASM 3.0 and Neutral-Atom Tweezer Compiler

`code/hardware/hyperbolic-qutrit-compiler.ts` compiles three end-to-end workloads (plus a separate non-distilling $`[[12, 1, 4]]_3`$ detection workload) onto two distinct hardware targets: strict OpenQASM 3.0 programs for binary qubit backends (2 qubits per qutrit: $`|0\rangle = |00\rangle`$, $`|1\rangle = |01\rangle`$, $`|2\rangle = |10\rangle`$, $`|11\rangle = leakage`$, official `stdgates.inc` plus custom `gate` declarations `prep_plus3`, `t3_diag`, `s3_qutrit`, `s3_dag_qutrit`, `h3_dag`, `cz3_qutrit`, `sum3_qutrit`) and crossing-free 3-phase 2D optical-tweezer Acousto-Optic Deflector (AOD) shuttling schedules for native single-atom 3-level qutrit Rydberg arrays (1 atom per qutrit):

| Workload | Data + Ancilla Qutrits | QASM Qubits / Measured Ancilla Bits | OpenQASM 3.0 Ops | AOD Rydberg Layers (Primitive Ops) | Verification Certificate |
| --- | --- | --- | --- | --- | --- |
| $`[[24, 1, 8]]_3`$ syndrome & erasure | `24 + 23` | `94 / 46` | 376 | 67 (330) | 0 QASM errors, 0 data qubits measured, 0 AOD crossings/clearance defects, 3/3 maximal $`\vert E\vert = 7`$ erasures recovered |
| Flat `4D` $`\{4,3,3,4\}`$ single-shot round ($`L = 2`$ circuit, $`L = 3`$ meta-repair) | `96 + 64` | `320 / 128` | 704 | 29 (576) | 0 QASM errors, 0 AOD crossings, $`L = 3`$ unique single-edge meta-repair 648/648 ($`maxAmbig = 1`$), $`L = 2`$ twin-edge ambiguity 128/128 ($`maxAmbig = 2`$) |
| $`[[11, 1, 5]]_3`$ Golay $`\zeta_9`$ magic factory | `11 + 10` | `42 / 20` | 126 | 21 (84) | 0 QASM errors, 0 AOD crossings, zero-CNOT `t3_diag` Frobenius error 0.0 |

Three hardware compilation properties are verified end to end:

1. Every syndrome ancilla applies `cz3_qutrit` then `sum3_qutrit` (matching standard $`X_3^{p_x} Z_3^{p_z}`$ Pauli ordering), applies non-CSS quadratic phase compensation `s3_qutrit` or `s3_dag_qutrit` ($`\mathrm{diag}(1, 1, \omega^{\sum p_{x,q} p_{z,q}}, 1)`$) whenever $`\sum p_{x,q} p_{z,q} mod 3 \neq 0`$, applies the exact 2-qubit-encoded inverse qutrit Fourier gate `h3_dag` (12 `stdgates.inc` gates fixing $`|11\rangle`$), and measures ONLY the ancilla qubits ($`c[i] = measure q[ancStart + i]`$) so data qutrits stay coherent. A fail-closed OpenQASM 3.0 statevector simulator executing the parsed custom gates across 12/12 CSS and non-CSS mixed `XZ` stabilizer eigenstates ($`s \in \{0, 1, 2\}`$) verifies $`prob(s) = 1.000000000000`$, leakage $`< 10^{-32}`$, and data-state fidelity 1.000000000000, while killing mutants that omit `h3_dag` (collapsing to uniform $`1/3`$ noise) or omit `s3_qutrit`.
2. In the binary 2-qubit qutrit encoding, $`T_3 = \mathrm{diag}(1, \zeta_9, \zeta_9^8, 1)`$ compiles to $`rz(-2\pi/9)`$ on $`q_0`$ and $`rz(+2\pi/9)`$ on $`q_1`$, requiring zero two-qubit CNOT gates, zero leakage coupling, and exact $`+1`$ phase on $`|11\rangle`$.
3. On the native single-atom qutrit Rydberg AOD target, every `CheckInteraction` expands into its exact primitive gate multiplicity (`pauliZ` copies of `cz3` and `pauliX` copies of `sum3`, never deduplicated) and decomposes into strictly order-preserving monotone matchings ($`a_1 < a_2`$ implies $`d_1 < d_2`$). Each Rydberg layer executes an explicit 3-phase vertical-pickup ($`y = 4 \to 2`$), horizontal-shift in an empty transit lane ($`y = 2`$, guaranteed clear of all stationary ancillas at $`y = 4`$ and data atoms at $`y = 0`$), and vertical-drop ($`y = 2 \to 1`$) followed by the symmetric 3-phase return, with zero AOD row/column crossings, zero stationary-row clearance violations, zero diagonal moves, and zero dropped gate multiplicities.

## Formal Verification and Scope Boundaries

The Lean `4.35.0` module `code/proof/Vibe/CyclotomicQutritUniversalGatesAndSurgery.lean` certifies six headline theorems (`thm_cqus_weyl_heisenberg_and_clifford_algebra`, `thm_cqus_t3_order9_and_cube_pauli`, `thm_cqus_t3_third_level_clifford_separation`, `thm_cqus_qutrit_magic_distillation_suppression_and_gamma`, `thm_cqus_wf4_fold_transversal_cliffords`, and `thm_cqus_addressable_lattice_surgery_spectator_invariance`) with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`.

The standalone verifier `test/verify/cyclotomic-qutrit-universal-gates-and-surgery.ts` executes all seven gates (`CQUS-G1` through `CQUS-G7`) and kills 12/12 per-equation negative-control mutants in $`~0.55 s`$ and `~195 MB` RSS.

Scope boundaries are explicit: the proofs and compiler verify exact discrete algebraic, combinatorial, homological, statevector, grammar, and geometric crossing invariants. Analog pulse calibration fidelities, finite-temperature atomic loss during AOD transport, 2D LDPC surgery bridges, and physical circuit-level thresholds under hardware-specific non-Markovian noise remain outside the scope of these discrete algebraic certificates.
