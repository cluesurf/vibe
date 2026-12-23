# Exact $`\mathbb{Z}[\zeta_9][1/3]`$ `PU(3)` Gate Synthesis and Constant-Weight $`O(1)`$ 4D qLDPC Lattice Surgery

This dossier documents the algebraic, computational, and formal closure of two concrete fault-tolerant quantum computing problems for native ternary cyclotomic hardware built over $`\mathbb{Z}[\zeta_9]`$ and compact four-dimensional hyperbolic qLDPC memories over $`\mathbb{F}_3`$.

1. **Exact and $`O(log_3(1/\varepsilon))`$ Single-Qutrit `PU(3)` Gate Synthesis over $`\mathbb{Z}[\zeta_9][1/\chi]`$:** A constructive least-denominator-exponent ($`lde_\chi`$) exact decomposition algorithm over the totally ramified cyclotomic prime $`\chi = 1 - \zeta_9`$ ($`N(\chi) = 3`$), paired with a Ross-Selinger-style $`\mathbb{Z}[\zeta_9]`$ grid-rounding and exact norm-equation synthesizer for arbitrary Cartan $`R_Z(\theta_1, \theta_2)`$ and general $`\mathrm{SU}(3)`$ unitaries achieving exact $`O(log_3(1/\varepsilon))`$ $`T`$-count scaling across $`\varepsilon \in \{10^{-2}, 10^{-3}, 10^{-4}, 10^{-5}, 10^{-6}\}`$.
2. **Constant-Weight $`O(1)`$ $`\mathbb{F}_3`$ CKBB Homological Bridge Lattice Surgery:** A ternary generalization of Cohen-Kim-Bartlett-Brown homological bridge surgery that replaces $`O(w)`$ extended checks with strict $`O(1)`$ check weights independent of logical weight $`w`$ and bridge depth $`L`$, verified on compact zero-cusp $`M_{\mathrm{Davis}}`$ ($`[[720, 176, 6]]_3`$) for both two-logical and three-logical joint Pauli measurements as well as on two merged non-CSS $`[[24, 1, 8]]_3`$ holographic blocks.

## Artifacts

- Machine-checked Lean `4.35.0` formalization: [`code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean`](../code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean) (5 public headline theorems `thm_essq_*`, zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`)
- Pure zero-dependency Rust engine and unit tests: [`code/compute/physics/su3-synthesis-qldpc-surgery-rust/src/main.rs`](../code/compute/physics/su3-synthesis-qldpc-surgery-rust/src/main.rs)
- Full deterministic Rust benchmark output: [`code/compute/physics/su3-synthesis-qldpc-surgery-rust/results-full.json`](../code/compute/physics/su3-synthesis-qldpc-surgery-rust/results-full.json)
- Standalone fail-closed TypeScript verifier: [`test/verify/exact-su3-synthesis-and-qldpc-surgery.ts`](../test/verify/exact-su3-synthesis-and-qldpc-surgery.ts) (7/7 gates, 10/10 live perturbed-computation mutants killed)

## Part 1: Exact $`\mathbb{Z}[\zeta_9][1/\chi]`$ `PU(3)` Synthesis and $`O(log_3(1/\varepsilon))`$ Scaling

### Algebraic Foundation ($`\chi = 1 - \zeta_9`$)

In the ninth cyclotomic ring $`\mathbb{Z}[\zeta_9] = \mathbb{Z}[z]/(z^6 + z^3 + 1)`$, the prime 3 is totally ramified above the prime element $`\chi = 1 - \zeta_9`$:

- Exact cyclotomic field norm: $`N_{\mathbb{Q}(\zeta_9)/\mathbb{Q}}(1 - \zeta_9) = \prod_{gcd(k,9)=1} (1 - \zeta_9^k) = \Phi_9(1) = 3`$.
- Exact cofactor factorization: $`3 = \chi \cdot (2 + 2 \zeta_9 + 2 \zeta_9^2 + \zeta_9^3 + \zeta_9^4 + \zeta_9^5)`$.
- Exact total ramification: $`3 = u \cdot \chi^6`$ and $`1 - \omega = u_3 \cdot \chi^3`$ with explicit inverse units $`u, u_3 \in \mathbb{Z}[\zeta_9]^\times`$, and $`3 H_3 = (u_H \cdot \chi^3) \cdot DFT_3`$ so $`lde_\chi(H_3) = 3`$.
- Constructive divisibility criterion: $`\chi | x`$ in $`\mathbb{Z}[\zeta_9]`$ if and only if $`c_0 + c_1 + c_2 + c_3 + c_4 + c_5 \equiv 0 (mod 3)`$, yielding exact quotient $`x / \chi`$ in $`O(1)`$ integer operations.
- Real cyclotomic subfield $`\mathcal{O}_{K^+} = \mathbb{Z}[\alpha]`$ ($`\alpha = \zeta_9 + \zeta_9^{-1} = 2 \cos(2\pi/9)`$, $`\alpha^3 - 3\alpha + 1 = 0`$, $`|\chi|^2 = \mu = 2 - \alpha`$, $`3/\mu = (\alpha + 1)^2`$): narrow class number 1, so every totally positive unit in $`\mathbb{Z}[\alpha]`$ is an exact square.

### Exact $`lde_\chi`$ Decomposition and the Index-3 Determinant Coset

Left-multiplication by any unitary monomial gate in $`\{X_3, Z_3, S_3, T_3, T_a\}`$ leaves $`\chi^k`$-divisibility and $`lde_\chi`$ invariant. Every step of exact synthesis multiplies on the left by a single layer $`H_3 D`$ that strictly reduces $`lde_\chi`$ ($`s \to s - 1`$ or $`s \to s - 2`$) until $`s = 0`$, where the residual matrix is an exact signed permutation with cyclotomic phases.

- Inside the determinant-cube subgroup $`\langle H_3, S_3, T_3\rangle`$ ($`T_3 = \mathrm{diag}(1, \zeta_9, \zeta_9^8)`$, $`\det(T_3) = 1`$), the 27-layer set $`\{H_3 Z_3^a S_3^b T_3^c\}`$ achieves **520 / 520** exact projective recoveries (0 failures, `max_input_lde = 20`, `2837 / 2837` strict $`lde_\chi`$ drops, average $`T_3`$-count compressed from 9.47 input to 5.44 output in $`106\,\mathrm{ms}`$).
- Arbitrary exact unit vectors in $`(\mathbb{Z}[\zeta_9][1/\chi])^3`$ produced by norm equations span all three cosets of $`\det \in \langle\zeta_9\rangle / \langle\omega\rangle`$. Adjoining the canonical single-phase generator $`T_a = \mathrm{diag}(1, 1, \zeta_9)`$ ($`\det(T_a) = \zeta_9`$, $`T_a^3 = S_3`$, $`T_a^9 = I`$, $`T_3 = (P_{12} T_a P_{12}) T_a^{\dagger}`$) expands the reduction set to 81 layers $`\{H_3 \mathrm{diag}(1, \zeta_9^j, \zeta_9^k)\}`$ and guarantees strictly monotone $`lde_\chi`$ descent on every exact unit vector with zero backtracking.

### Approximate $`O(log_3(1/\varepsilon))`$ $`R_Z`$ and Arbitrary $`\mathrm{SU}(3)`$ Synthesis

Because $`-1`$ is a quadratic non-residue modulo 3, nontrivial two-level unitaries do not exist inside $`U_3(\mathbb{Z}[\zeta_9][1/\chi])`$. The synthesizer circumvents this obstruction exactly via order-3 Householder reflections $`R_w(\omega) = I - (1 - \omega) w w^{\dagger} = W (X_3 S_3 X_3^{\dagger}) W^{\dagger}`$ ($`T`$-count of $`R_{e_0}(\omega)`$ and $`R_{e_1}(\omega^2)`$ is 0):

1. For target unit vector $`(0, \cos \alpha, e^{i\beta} \sin \alpha)`$ and precision $`\varepsilon`$, 6D LLL lattice reduction in 106-bit double-double (`Dd`) arithmetic finds grid candidates $`(u_1, u_2) \in \mathbb{Z}[\zeta_9]^2`$ inside the shrunk disk $`|u_1/\chi^s|^2 + |u_2/\chi^s|^2 < 1`$ with $`O(\varepsilon^2)`$ radial slack and bounded Galois conjugates ($`|\sigma_2|, |\sigma_4| < 0.68`$).
2. Balancing $`\xi = \mu^s - |u_1|^2 - |u_2|^2 \in \mathbb{Z}[\alpha]`$ by a fundamental unit square $`\eta^2`$ reduces the relative norm equation $`|u_0|^2 = \xi`$ to rational prime factorization of $`N_{K^+/\mathbb{Q}}(\xi_{\mathrm{bal}})`$ plus exact CRT lifting and 6D LLL short-vector extraction in $`\mathbb{Z}[\zeta_9]`$.
3. Exact product identity $`M(\alpha, 0) \cdot M(\alpha, 2\psi + \pi) = \mathrm{diag}(1, e^{2i\psi}, e^{-2i\psi})`$, where $`M(\alpha, \beta) = R_{e_1}(\omega^2) R_{w(\alpha,\beta)}(\omega)`$, synthesizes any two-level $`R_Z`$, any full Cartan rotation $`R_Z(\theta_1, \theta_2)`$, and (via Givens $`\mathrm{SU}(2) \times \mathrm{SU}(2) \times \mathrm{SU}(2)`$ reduction) any arbitrary non-diagonal $`\mathrm{SU}(3)`$ unitary.

### Verified Precision Sweep ($`\varepsilon \in \{10^{-2}, 10^{-3}, 10^{-4}, 10^{-5}, 10^{-6}\}`$)

All 15 synthesized circuits across the 5 precision targets were verified both for cancellation-free projective Frobenius error $`d_{\mathrm{proj}} < \varepsilon`$ and for exact `BigInt` unitarity $`U^{\dagger} U = I`$ over $`\mathbb{Z}[\zeta_9][1/\chi]`$ ($`17.48 s`$ total sweep runtime):

- $`\varepsilon = 10^{-2}`$ ($`log_3(1/\varepsilon) = 4.19`$): $`R_Z(\pi/7)`$ uses 76 $`T`$-gates ($`\mathrm{err} = 3.94 \times 10^{-3}`$), Cartan $`R_Z(1.0, -0.37)`$ uses 164 ($`\mathrm{err} = 2.52 \times 10^{-3}`$), arbitrary $`\mathrm{SU}(3)`$ uses 640 ($`\mathrm{err} = 1.02 \times 10^{-3}`$), vs binary Ross-Selinger $`3 log_2(1/\varepsilon) = 19.9`$ and binary Solovay-Kitaev reference `3682`.
- $`\varepsilon = 10^{-3}`$ ($`log_3(1/\varepsilon) = 6.29`$): $`R_Z(\pi/7)`$ uses 92 ($`\mathrm{err} = 3.29 \times 10^{-4}`$), Cartan uses 234 ($`\mathrm{err} = 2.67 \times 10^{-4}`$), arbitrary $`\mathrm{SU}(3)`$ uses 864 ($`\mathrm{err} = 1.15 \times 10^{-4}`$), vs binary Ross-Selinger 29.9 and binary Solovay-Kitaev `18413`.
- $`\varepsilon = 10^{-4}`$ ($`log_3(1/\varepsilon) = 8.38`$): $`R_Z(\pi/7)`$ uses 134 ($`\mathrm{err} = 3.61 \times 10^{-5}`$), Cartan uses 278 ($`\mathrm{err} = 3.24 \times 10^{-5}`$), arbitrary $`\mathrm{SU}(3)`$ uses `1042` ($`\mathrm{err} = 2.92 \times 10^{-5}`$), vs binary Ross-Selinger 39.9 and binary Solovay-Kitaev `57694`.
- $`\varepsilon = 10^{-5}`$ ($`log_3(1/\varepsilon) = 10.48`$): $`R_Z(\pi/7)`$ uses 158 ($`\mathrm{err} = 3.27 \times 10^{-6}`$), Cartan uses 348 ($`\mathrm{err} = 3.33 \times 10^{-6}`$), arbitrary $`\mathrm{SU}(3)`$ uses `1288` ($`\mathrm{err} = 2.94 \times 10^{-6}`$), vs binary Ross-Selinger 49.8 and binary Solovay-Kitaev `139914`.
- $`\varepsilon = 10^{-6}`$ ($`log_3(1/\varepsilon) = 12.58`$): $`R_Z(\pi/7)`$ uses 190 ($`\mathrm{err} = 3.83 \times 10^{-7}`$), Cartan uses 396 ($`\mathrm{err} = 3.42 \times 10^{-7}`$), arbitrary $`\mathrm{SU}(3)`$ uses `1504` ($`\mathrm{err} = 1.65 \times 10^{-7}`$), vs binary Ross-Selinger 59.8 and binary Solovay-Kitaev `288542` ($`191.8\times`$ reduction for full $`\mathrm{SU}(3)`$ at $`\varepsilon = 10^{-6}`$).

Ordinary least-squares linear fits against $`log_3(1/\varepsilon)`$:

- Two-level $`R_Z(\pi/7)`$: $`T(\varepsilon) = 14.03 \cdot log_3(1/\varepsilon) + 12.4`$ ($`R^2 = 0.9867`$).
- Full Cartan $`R_Z(1.0, -0.37)`$: $`T(\varepsilon) = 27.58 \cdot log_3(1/\varepsilon) + 52.8`$ ($`R^2 = 0.9950`$).
- Arbitrary non-diagonal $`\mathrm{SU}(3)`$: $`T(\varepsilon) = 102.68 \cdot log_3(1/\varepsilon) + 206.8`$ ($`R^2 = 0.9981`$).

## Part 2: Constant-Weight $`O(1)`$ $`\mathbb{F}_3`$ CKBB Homological Bridge Lattice Surgery

### Ternary Homological Bridge Construction

Given an $`\mathbb{F}_3`$ CSS code $`(H_X, H_Z)`$ with $`H_X H_Z^T = 0 (mod 3)`$ and a target multi-logical $`X`$-operator $`M = \sum_{v=0}^{w-1} Q_v`$ supported on $`w`$ data qutrits, form the induced bipartite restriction matrix $`B`$ ($`m_B \times w`$) whose rows collect the restricted $`Z`$-checks hitting `supp(M)` plus weight-2 pure-ancilla link rows $`(1, 2)`$ collapsing `ker(B)` strictly onto $`span(1_w)`$. Coupling $`B`$ to an $`L`$-layer ternary path complex ($`P_L[t, e] = 1`$ for $`t = e`$ and 2 for $`t = e + 1`$) introduces $`n_{\mathrm{anc}} = L \cdot m_B + (L - 1) \cdot w`$ ancilla qutrits partitioned into check-ancillas $`A_C`$ and vertex-ancillas $`A_V`$:

- Merged $`X`$-checks: original $`[H_X | 0 | 0]`$ plus $`L \cdot w`$ bridge checks $`[E_0 \otimes Q | I_L \otimes B^T | P_L \otimes I_w]`$. Summing all $`L \cdot w`$ bridge checks reproduces $`M`$ identically on data $`D`$ with 0 residual on $`A_C`$ and $`A_V`$.
- Merged $`Z`$-checks: original checks extended onto layer 0 of $`A_C`$ as $`[H_Z | 2 (E_0^T \otimes J_C) | 0]`$, bulk bridge checks $`[0 | P_L^T \otimes I_{m_B} | 2 (I_{L-1} \otimes B)]`$, and BFS-localized shortest loop checks on $`A_C[0]`$ spanning $`ker(B^T)`$.
- Strict $`O(1)`$ check weights: $`wt(Z_0) \le wt(H_Z) + 1`$, $`wt(X_{\mathrm{bridge}}) \le 1 + colWt(B) + 2`$, and $`wt(Z_1) \le 2 + rowWt(B)`$, completely independent of logical weight $`w`$ and bridge depth $`L`$.
- Every spectator logical `Z_spec` ($`\langle M, Z_{\mathrm{spec}}\rangle = 0`$) extends onto layer 0 of $`A_C`$ via $`B^T u + Q Z_{\mathrm{spec}}^T = 0 (mod 3)`$, commuting identically with every original and bridge $`X`$-check while preserving its canonical symplectic pairing on data.

### Verified $`M_{\mathrm{Davis}}`$ ($`[[720, 176, 6]]_3`$) Surgery Results

Lifting minimal weight-2 cycles from the compact zero-cusp Davis 120-cell manifold ($`n = 144`$) into its $`Z_5`$ abelian cover ($`n = 720, k = 176, d = 6`$, initial max check weights $`w_X = 12, w_Z = 12`$) yields weight-10 minimal logicals ($`w = 20`$ for pairs, $`w = 30`$ for triples). All three $`L = 6`$ CKBB surgeries pass with 0 commutation defects, 100% spectator preservation, $`k = 176 \to 175`$, and preserved distance $`d_{\mathrm{merged}} \ge 6`$ ($`197\,\mathrm{ms}`$ total):

- $`M_{\mathrm{Davis},\mathrm{pair},0,1}`$ ($`\bar{X}_0 + \bar{X}_1`$): $`w = 20`$, $`L = 6`$, $`n_{\mathrm{anc}} = 376`$ ($`n' = 1096`$), 1 link row, 16 loop checks ($`\max loopZ = 4`$), $`maxW_X: 12 \to 12`$, $`maxW_Z: 12 \to 13`$, $`bridgeX = 8`$, $`bridgeZ = 6`$, `174 / 174` spectators undisturbed, $`d_{\mathrm{merged}} \ge 6`$, 0 defects.
- $`M_{\mathrm{Davis},\mathrm{pair},2,5}`$ ($`\bar{X}_2 + \bar{X}_5`$): $`w = 20`$, $`L = 6`$, $`n_{\mathrm{anc}} = 376`$ ($`n' = 1096`$), 1 link row, 16 loop checks ($`\max loopZ = 4`$), $`maxW_X: 12 \to 12`$, $`maxW_Z: 12 \to 13`$, $`bridgeX = 8`$, $`bridgeZ = 6`$, `174 / 174` spectators undisturbed, $`d_{\mathrm{merged}} \ge 6`$, 0 defects.
- $`M_{\mathrm{Davis},\mathrm{triple},0,1,2}`$ ($`\bar{X}_0 + \bar{X}_1 + \bar{X}_2`$): $`w = 30`$, $`L = 6`$, $`n_{\mathrm{anc}} = 552`$ ($`n' = 1272`$), 2 link rows, 24 loop checks ($`\max loopZ = 4`$), $`maxW_X: 12 \to 12`$, $`maxW_Z: 12 \to 13`$, $`bridgeX = 9`$, $`bridgeZ = 8`$, `173 / 173` spectators undisturbed, $`d_{\mathrm{merged}} \ge 6`$, 0 defects.

### Verified Non-CSS $`2 \times [[24, 1, 8]]_3`$ Holographic Block Merge

Applying the identical $`L = 8`$ symplectic ternary bridge to two disjoint $`W(F_4)`$-covariant non-CSS $`[[24, 1, 8]]_3`$ blocks ($`n_{\mathrm{data}} = 48, k = 2`$, canonical weight-8 logical `hcXLWt8`, joint target weight $`w = 16`$) merges them cleanly in $`2\,\mathrm{ms}`$:

- Total qutrits $`n' = 344`$ (296 ancillas), logical count $`k: 2 \to 1`$, 0 symplectic commutation defects across all stabilizer pairs.
- Original stabilizer weight increase strictly bounded by $`+1`$ (`max_orig_stab_weight: 24 → 25`, `max_orig_weight_delta = 1`), with $`bridgeX = 10`$, $`bridgeZ = 10`$, and $`loopZ = 5`$.
- Exact bridge-sum reconstruction of $`M = \bar{X}_A + \bar{X}_B`$ with 0 ancilla residual and valid extended merged dual $`\bar{Z}_A + 2 \bar{Z}_B`$ commuting with every merged stabilizer while pairing nontrivially with $`\bar{X}_A`$.

## Part 3: Lean `4.35.0` Formalization Summary

[`code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean`](../code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean) exports five public headline theorems:

- `thm_essq_chi_norm_and_ramification_identity`: Exact field norm $`N(1 - \zeta_9) = 3`$, cofactor $`3 = \chi \cdot (3/\chi)`$, total ramification $`3 = u \cdot \chi^6`$ and $`1 - \omega = u_3 \cdot \chi^3`$ with explicit inverse units, cubic $`\alpha^3 - 3\alpha + 1 = 0`$, $`|\chi|^2 = 2 - \alpha`$, and universal $`\chi`$-divisibility equivalence $`essqChiSum x \% 3 = 0 \leftrightarrow \exists q, x = \chi \cdot q`$.
- `thm_essq_lde_invariance_and_step_reduction`: Universal $`\chi^k`$-divisibility invariance $`\chi^k | (G M) \leftrightarrow \chi^k | M`$ for every unitary $`G \in Mat3Ninth`$, exact $`3 H_3 = (u_H \cdot \chi^3) \cdot DFT_3`$, exact $`T_a`$ unitarity and identities $`T_a^3 = S_3`$, $`T_a^9 = I`$, $`T_3 = (P_{12} T_a P_{12}) T_a^{\dagger}`$, and constructive $`lde_\chi`$ step-reduction certificate ($`4 \to 3 \to 0`$) on $`H_3 T_3 H_3`$.
- `thm_essq_householder_reflection_and_rz_identity`: Universal order-3 Householder unitarity $`R_v(\omega)^{\dagger} R_v(\omega) = |d|^4 I`$ for every $`v_0, v_1, v_2, d \in \mathbb{Z}[\zeta_9]`$ with $`|v_0|^2 + |v_1|^2 + |v_2|^2 = |d|^2`$, $`T`$-count-0 Clifford realizations $`R_{e_0}(\omega) = X_3 S_3 X_3^{\dagger}`$ and $`R_{e_1}(\omega^2) = X_3^{\dagger} S_3^{\dagger} X_3`$, and universal two-level $`R_Z`$ trace and off-diagonal cancellation identities.
- `thm_essq_ckbb_homological_bridge_surgery_gf3`: Universal $`\mathbb{F}_3`$ constant-weight $`O(1)`$ CKBB homological bridge theorem for arbitrary $`(n, m_X, m_Z, w, m_B, m_{\mathrm{loop}}, L)`$ ($`L \ge 2`$), proving all 6 merged CSS commutation blocks, exact bridge-sum reconstruction of $`M`$ with 0 ancilla residual, strict $`O(1)`$ check-weight upper bounds independent of $`w`$ and $`L`$, and universal spectator logical preservation.
- `thm_essq_noncss_bridge_and_dimension_reduction`: Universal non-CSS $`\mathbb{F}_3`$ symplectic CKBB bridge commutation across all 6 stabilizer block pairs, paired with a concrete rank-verified $`L = 2`$ CSS witness proving $`k = 2 \to 1`$ ($`8 - 5 - 2 = 1`$) and 0 spectator disturbance.

## Scope Boundaries

- **Proved in Lean `4.35.0`:** Exact $`\mathbb{Z}[\zeta_9]`$ prime ramification $`N(\chi) = 3`$ and $`3 = u \cdot \chi^6`$, universal $`\chi`$-divisibility and $`lde_\chi`$ invariance under unitary monomial gates, universal order-3 Householder reflection unitarity over $`\mathbb{Z}[\zeta_9]`$, universal $`\mathbb{F}_3`$ constant-weight $`O(1)`$ CKBB homological bridge commutation, bridge-sum reconstruction, weight bounds, and spectator invariance for CSS and non-CSS codes, plus a concrete $`L = 2`$ rank-verified $`k: 2 \to 1`$ witness.
- **Verified computationally in Rust and standalone TypeScript:** `520 / 520` exact $`lde_\chi`$ recoveries (0 failures), `15 / 15` exact-`BigInt`-unitary $`O(log_3(1/\varepsilon))`$ approximate syntheses across $`\varepsilon \in \{10^{-2}\text{–}10^{-6}\}`$ with OLS fits ($`R^2 > 0.986`$), `3 / 3` $`M_{\mathrm{Davis}}`$ ($`[[720, 176, 6]]_3`$) CKBB surgeries ($`maxW_X = 12, maxW_Z = 13, k = 175, d_{\mathrm{merged}} \ge 6`$), $`2 \times [[24, 1, 8]]_3`$ non-CSS bridge merge ($`k = 1`$, `orig_wt_delta ≤ +1`, 0 defects), and `10 / 10` live perturbed-computation negative-control mutants killed.
- **Does not prove:** Worst-case runtime latency bounds of LLL lattice reduction heuristics, physical pulse-level gate calibration fidelities, or circuit-level fault-tolerance thresholds under non-Markovian hardware noise.
