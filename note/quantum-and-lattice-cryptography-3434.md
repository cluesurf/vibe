# Qutrit Quantum Cryptography and Cyclotomic Lattice Protocols

The ninth cyclotomic ring $`\mathbb{Z}[\zeta_9]`$ ($`\Phi_9(x) = x^6 + x^3 + 1`$), the $`D_4`$ and $`E_8`$ root lattices, and the $`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ stabilizer code provide a unified algebraic substrate for both qutrit quantum cryptographic protocols and post-quantum lattice cryptography. Each protocol relies on exact discrete structure rather than continuous approximations: the four isotropic lines of `PG(1, 3)` determine four complete Mutually Unbiased Bases (MUBs) inside $`\mathbb{Z}[\zeta_9][1/3]`$, client-side ninth-root phase pads $`T_3^k Z_3^r`$ commute identically through server-side $`CZ_3`$ cluster entanglement, four maximal $`\mathrm{GF}(3)`$ Lagrangians on $`[[24, 1, 8]]_3`$ encode uncloneable private-key quantum banknotes, primes $`q \equiv 1 (mod 9)`$ split $`\Phi_9(x)`$ into six linear factors for exact Number-Theoretic Transform (NTT) leveled homomorphic encryption, and uniform-box rejection sampling produces exact zero-knowledge proofs of short $`D_4`$/$`E_8`$ lattice witnesses.

This note records the exact definitions, algebraic mechanisms, machine-checked Lean `4.35.0` theorems (`code/proof/Vibe/QuantumAndLatticeCryptography3434.lean`), and deterministic verification results (`test/verify/quantum-and-lattice-cryptography-3434.ts`), alongside explicit security scope boundaries.

## Four-MUB Qutrit QKD and CGLMP₃ Device-Independent Certification

In dimension $`d = 3`$, a maximal set of Mutually Unbiased Bases contains $`d + 1 = 4`$ orthonormal bases of $`\mathbb{C}^3`$ such that every pair of vectors from distinct bases satisfies $`|\langle e_a^{(b)} | e_{a'}^{(b')}\rangle|^2 = 1/3`$. These four bases are the eigenbases of the four commuting Pauli subgroups corresponding to the isotropic lines of the projective line `PG(1, 3)`:

- Basis 0: eigenbasis of $`Z_3`$, computational basis $`|0\rangle`$, $`|1\rangle`$, $`|2\rangle`$.
- Basis 1: eigenbasis of $`X_3`$, Fourier basis $`|e_a^{(1)}\rangle = (-i/\sqrt{3}) (|0\rangle + \omega^{-a} |1\rangle + \omega^{-2a} |2\rangle)`$.
- Basis 2: eigenbasis of $`X_3 Z_3`$, phase-twisted basis $`S_3 |e_a^{(1)}\rangle`$.
- Basis 3: eigenbasis of $`X_3 Z_3^2`$, twice phase-twisted basis $`S_3^2 |e_a^{(1)}\rangle`$.

Because $`-i/\sqrt{3} = -(2\omega + 1)/3`$ belongs to $`\mathbb{Z}[\omega][1/3] \subset \mathbb{Z}[\zeta_9][1/3]`$ with squared modulus $`1/3`$, all 12 basis vectors live exactly inside $`\mathbb{Z}[\zeta_9][1/3]^3`$ without adjoining external radicals. Clearing denominators by multiplying each basis vector by `√3` (using $`g = -(2\omega + 1)`$ with $`|g|^2 = 3`$ on Basis 0) places all 12 vectors inside $`\mathbb{Z}[\zeta_9]^3`$ with exact norm squared 3, exact intra-basis orthogonality $`\langle u, v\rangle = 3 \delta_{a,a'}`$, and exact inter-basis unbiasedness $`|\langle u, v\rangle|^2 = 3`$ (normalized $`3/9 = 1/3`$). Moreover, the 12 normalized MUB vectors form an exact complex projective 2-design in $`\mathbb{C}^3`$:

$`(1/12) \sum_{b=0}^3 \sum_{a=0}^2 (|e_a^{(b)}\rangle\langle e_a^{(b)}|)^{\otimes2} = (1/6) \Pi_{Sym^2(\mathbb{C}^3)}`$

Verified numerically in exact `BigInt` $`\mathbb{Z}[\zeta_9][1/3]`$ arithmetic and double precision, the intra-basis, inter-basis, and 2-design errors are all $`< 10^{-15}`$.

### Asymptotic Secret-Key Rates Under Symmetric Depolarizing Noise

Under isotropic depolarizing noise with quantum bit/trit error rate $`Q`$ (probability $`1 - Q`$ of matching Alice's outcome and $`Q / (d - 1)`$ for each of the $`d - 1`$ wrong outcomes), the asymptotic secret-key rate depends strictly on both dimension $`d`$, the number of monitored MUBs (2 versus complete `d + 1`), and the eavesdropper attack model (coherent/collective Devetak-Winter attacks versus optimal individual attacks):

- For 2-MUB protocols (Shor-Preskill and Sheridan-Scarani), $`r_{d,2}(Q) = log_2(d) - 2 H_d(Q)`$, where $`H_d(Q) = -(1 - Q) log_2(1 - Q) - Q log_2(Q / (d - 1))`$.
- For tomographically complete `(d + 1)`-MUB protocols under coherent/collective Devetak-Winter attacks (Sheridan-Scarani), all $`d^2 - 1`$ non-identity generalized Bell weights are constrained to $`p = Q / (d(d - 1))`$ and $`\lambda_0 = 1 - (d^2 - 1) p`$, giving $`r_{d,d+1}^{coh}(Q) = log_2(d) - S(\rho_{AB})`$.
- Under optimal individual cloning/measurement attacks (Cerf-Bourennane-Karlsson-Gisin), Eve's conditional pure states for matching outcomes ($`b = a`$) are distinguished by the optimal square-root measurement with success probability $`(\sqrt{}\lambda_0 + (d - 1) \sqrt{p})^2 / (d (1 - Q))`$, while error outcomes ($`b \neq a`$) reveal Alice's symbol completely, yielding $`r_{d,d+1}^{ind}(Q) = I(A:B) - I_{ind}(A:E)`$.

| Protocol | Dimension $`d`$ | Monitored MUBs | Attack Model | Exact Threshold $`Q_{\mathrm{th}}`$ |
| --- | --- | --- | --- | --- |
| Binary BB84 | 2 | 2 | Coherent / collective | 11.00% (0.110028) |
| Binary 6-state | 2 | 3 | Coherent / collective | 12.62% (0.126193) |
| Binary 6-state | 2 | 3 | Individual (Bruß / Cerf) | 15.64% (0.156373) |
| Qutrit 2-MUB | 3 | 2 | Coherent / collective | 15.95% (0.159462) |
| Qutrit 4-MUB | 3 | 4 | Coherent / collective | 19.14% (0.191391) |
| Qutrit 4-MUB | 3 | 4 | Individual (Cerf et al.) | 22.67% (0.226714) |

Separating coherent attacks (19.14%) from individual attacks (22.67%) avoids conflating distinct security definitions while confirming that complete 4-MUB qutrit monitoring strictly improves noise tolerance over both binary 6-state QKD and qutrit 2-MUB QKD. At $`Q = 17.0\%`$, qutrit 4-MUB maintains a positive coherent key rate while both binary 6-state and qutrit 2-MUB drop below zero.

### CGLMP₃ Bell Violation and Device-Independent Visibility Threshold

Device-independent QKD certifies entanglement without trusting internal measurement devices by violating the Collins-Gisin-Linden-Massar-Popescu ($`CGLMP_3`$) inequality:

$`I_3 = [P(A_1 = B_1) + P(B_1 = A_2 + 1) + P(A_2 = B_2) + P(B_2 = A_1)] - [P(A_1 = B_1 - 1) + P(B_1 = A_2) + P(A_2 = B_2 - 1) + P(B_2 = A_1 - 1)]`$

Exhaustive enumeration over all $`3^4 = 81`$ deterministic local hidden-variable assignments verifies the exact classical ceiling $`I_3 \le 2`$. Using the canonical Fourier measurement bases $`|k\rangle_{A,a} = (1/\sqrt{3}) \sum_j \exp(i 2\pi j (k + \alpha_a) / 3) |j\rangle`$ ($`\alpha_1 = 0`$, $`\alpha_2 = 1/2`$) and $`|l\rangle_{B,b} = (1/\sqrt{3}) \sum_j \exp(i 2\pi j (-l + \beta_b) / 3) |j\rangle`$ ($`\beta_1 = 1/4`$, $`\beta_2 = -1/4`$):

- On the maximally entangled qutrit state $`|\Phi^+\rangle = (|00\rangle + |11\rangle + |22\rangle) / \sqrt{3}`$, $`I_3(|\Phi^+\rangle) = 4 / (6\sqrt{3} - 9) \approx 2.872934`$ ($`\mathrm{err} < 10^{-14}`$), giving isotropic white-noise visibility threshold $`V_{\mathrm{crit}} = (6\sqrt{3} - 9) / 2 \approx 0.696152`$.
- On the Acín-Durt-Gisin-Latorre tilted entangled state $`|\psi_{\mathrm{opt}}\rangle = (|00\rangle + \gamma |11\rangle + |22\rangle) / \sqrt{2 + \gamma^2}`$ with $`\gamma = (\sqrt{11} - \sqrt{3}) / 2 \approx 0.792287`$, $`I_3(|\psi_{\mathrm{opt}}\rangle) = 1 + \sqrt{11/3} \approx 2.914854`$ ($`\mathrm{err} < 10^{-14}`$), lowering the isotropic visibility threshold to $`V_{\mathrm{crit}} = 2 / (1 + \sqrt{11/3}) \approx 0.686141`$.

Both values beat the binary CHSH visibility threshold $`1 / \sqrt{2} \approx 0.707107`$, providing wider noise margin for device-independent key certification.

## Blind Delegated Quantum Computation over $`\mathbb{Z}[\zeta_9]`$

In Universal Blind Quantum Computation (UBQC), a client with limited single-qutrit state preparation delegates a circuit to an untrusted server that applies fixed $`CZ_3`$ cluster entanglers ($`CZ_3 |a, b\rangle = \omega^{ab} |a, b\rangle`$) across a $`D_4`$ brickwork graph and performs single-qutrit measurements at client-instructed angles.

Native $`\mathbb{Z}[\zeta_9]`$ blindness rests on three exact algebraic identities proved universally for every symbolic $`3 \times 3`$ matrix $`\rho`$ over $`\mathbb{Z}[\zeta_9]`$:

1. $`Z_3`$ one-time-pad dephasing: $`\sum_{r=0}^2 Z_3^r \rho (Z_3^r)^{\dagger} = 3 \cdot \mathrm{diag}(\rho_{00}, \rho_{11}, \rho_{22})`$.
2. Ninth-root $`T_3`$ blind-angle averaging ($`T_3 = \mathrm{diag}(1, \zeta_9, \zeta_9^8)`$): $`\sum_{k=0}^8 T_3^k \rho (T_3^k)^{\dagger} = 9 \cdot \mathrm{diag}(\rho_{00}, \rho_{11}, \rho_{22})`$.
3. Full 9-element Weyl-Heisenberg Pauli twirl: $`\sum_{a=0}^2 \sum_{b=0}^2 (X_3^a Z_3^b) \rho (X_3^a Z_3^b)^{\dagger} = 3 \cdot \mathrm{Tr}(\rho) \cdot I_3`$.

Because every client preparation state $`|\psi_{\theta,r}\rangle = T_3^\theta Z_3^r |+_3\rangle`$ ($`\theta \in \{0\text{–}8\}`$, $`r \in \{0, 1, 2\}`$, with $`T_3^3 = Z_3`$) is equatorial with equal diagonal weights $`1/3`$, averaging over the secret pad $`r`$ alone or over the secret ninth-root angle $`\theta`$ maps the server's reduced state identically to $`I_3 / 3`$ (verified trace distance $`\lVert \rho_{\mathrm{server}} - I_3 / 3 \rVert_1 = 1.9 \times 10^{-16}`$). Furthermore, because both $`CZ_3`$ and $`T_3^k \otimes T_3^l`$ are diagonal in the computational basis, they commute identically ($`\lVert [CZ_3, T_3^k \otimes T_3^l] \rVert_F = 0`$), allowing the client's secret preparation phases to pass untouched through server-side cluster entanglement.

On a 2-qutrit $`CZ_3`$ cluster link, averaging over independent pads $`(r_0, r_1)`$ gives exact server marginal blindness $`\lVert \rho_{\mathrm{server}} - I_9 / 9 \rVert_1 = 2.6 \times 10^{-16}`$. Preparing $`T_3^{\theta_0} |\psi_{\mathrm{in}}\rangle`$ on $`q_0`$ and instructing the server to measure $`q_0`$ at the blinded angle $`\delta = \varphi + \theta_0 + 3 r_0 (mod 9)`$ (applying $`H_3 T_3^{-\delta}`$ and reading $`m \in \{0, 1, 2\}`$) yields each outcome with exact probability $`1/3`$ and produces the exact delegated gate output $`H_3 T_3^{-\varphi} |\psi_{\mathrm{in}}\rangle`$ on $`q_1`$ under the deterministic Pauli byproduct $`X_3^{(m - r_0) mod 3}`$ (verified fidelity 1.000000000000 across all 9 $`(r_0, m)`$ pairs). Omitting the $`Z_3`$ blind pad immediately exposes the client's pure state to the server with trace distance $`2/3 \approx 0.6667`$.

## Symplectic Subspace Quantum Money on $`[[24, 1, 8]]_3`$

The $`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ stabilizer code (`hcBulk23` in `Vibe.HolographicCode`) defines a 23-dimensional isotropic stabilizer subspace $`S \subset \mathbb{F}_3^{48}`$ with canonical logical pair $`(X_L, Z_L)`$ ($`\langle X_L, Z_L\rangle_\omega = 1`$), distance $`d = 8`$, and a 6-element unitary fold-transversal Clifford subgroup $`\langle w_M, w_P\rangle < SL_2(3)`$ induced by $`W(F_4)`$ words $`[s_0]`$ and $`[s_2, s_3]`$.

Adjoining each of the four `PG(1, 3)` logical operators $`P_0 = Z_L`$, $`P_1 = X_L`$, $`P_2 = X_L + Z_L`$, and $`P_3 = X_L + 2 Z_L`$ to $`S`$ produces four maximal 24-dimensional isotropic Lagrangians $`L_b = S \oplus \langle P_b\rangle`$ ($`b \in \{0, 1, 2, 3\}`$):

- Every $`L_b`$ has exact $`\mathrm{GF}(3)`$ rank 24 and zero symplectic defects ($`L_b \subset L_b^{\perp}`$).
- Every distinct pair $`b \neq b'`$ satisfies $`\langle P_b, P_{b'}\rangle_\omega \neq 0 (mod 3)`$, so distinct banknote bases intersect strictly in $`S`$ and cannot be simultaneously diagonalized.
- The Mint prepares an $`m`$-register banknote $`\bigotimes_{j=1}^m |e_{a_j}^{(b_j)}\rangle_L`$ using secret choices $`(b_j, a_j)`$ and optional $`W(F_4)`$ fold-transversal Clifford frames, verifying returned bills by reversing the logical frame and measuring the 23 stabilizers of $`S`$ together with $`Z_L`$. Because $`[[24, 1, 8]]_3`$ has distance 8, each register tolerates up to 3 physical qutrit errors or 7 erasures during storage and transit.

Because the 12 encoded logical MUB states form an exact complex projective 2-design in $`\mathbb{C}^3`$, counterfeiting bounds take exact closed forms:

- A measure-and-prepare (intercept-resend) counterfeiter guesses the Mint's basis with probability $`1/4`$ (passing both verifications with probability 1) and guesses a wrong basis with probability $`3/4`$ (passing each verification with probability $`1/3`$, so both with probability $`1/9`$), giving exact single-register pass rate $`P_{\mathrm{MP}} = 1/4 + (3/4)(1/9) = 1/3`$ and $`m`$-register decay $`(1/3)^m`$.
- By Schur's lemma on $`Sym^2(\mathbb{C}^3)`$, the optimal coherent quantum $`1 \to 2`$ cloner $`\Phi_{\mathrm{opt}}(\rho) = (2 / (d + 1)) \Pi_{Sym^2} (\rho \otimes I_3) \Pi_{Sym^2}`$ achieves single-copy marginal fidelity $`F_{1\to2} = (d + 3) / (2(d + 1)) = 3/4`$ and exact joint counterfeiting ceiling $`P_{\mathrm{opt}}^{joint}(1) = 2 / (d + 1) = 1/2`$. Across $`m`$ independent registers, parallel repetition bounds coherent counterfeiting by $`(1/2)^m`$, strictly tighter than binary 6-state $`(2/3)^m`$ and binary Wiesner $`(3/4)^m`$ (at $`m = 20`$, $`(1/2)^{20} = 9.54 \times 10^{-7}`$ versus $`(2/3)^{20} = 3.01 \times 10^{-4}`$, a $`315\times`$ suppression factor).

This security proof applies strictly to private-key quantum money verified by the issuing Mint. Public-key quantum money (allowing any third party to verify hidden-subspace banknotes without learning how to clone them) requires post-quantum indistinguishability obfuscation or unbroken algebraic hardness assumptions and remains an open research problem.

## Native $`\mathbb{Z}[\zeta_9]`$ NTT and BGV Leveled Homomorphic Encryption

Ring-LWE homomorphic encryption over $`R_q = \mathbb{Z}_q[x] / (\Phi_9(x))`$ ($`\Phi_9(x) = x^6 + x^3 + 1`$) requires primes $`q`$ for which $`\Phi_9(x)`$ splits completely into six linear factors modulo $`q`$. Because $`x^9 - 1 = (x^3 - 1)(x^6 + x^3 + 1)`$, complete linear splitting occurs if and only if $`q \equiv 1 (mod 9)`$, guaranteeing a primitive 9th root of unity $`g_9 \in \mathbb{F}_q\times`$ ($`g_9^9 \equiv 1`$, $`g_9^3 \not\equiv 1 mod q`$). Over any integral domain $`R`$, these two conditions force $`\Phi_9(g_9^k) = 0`$ for all six exponents $`k \in \{1, 2, 4, 5, 7, 8\}`$ with all six roots pairwise distinct, yielding the exact Chinese Remainder Theorem isomorphism $`R_q \cong \mathbb{F}_q^6`$ via the Number-Theoretic Transform $`NTT(f) = (f(g_9^k))_k`$.

- Valid $`q \equiv 1 (mod 9)`$ primes: $`q = 16381`$ ($`g_9 = 16135`$), $`q = 1048609`$ ($`g_9 = 660108`$), and $`q = 1048627`$ ($`q \equiv 1 mod 81`$, supporting recursive radix-3 butterfly splitting along the 3-adic cyclotomic tower $`\Phi_{3^k}(x) = x^{2\cdot3^{k-1}} + x^{3^{k-1}} + 1`$).
- Non-splitting control: the standard power-of-two lattice prime $`q = 12289`$ satisfies $`12289 \equiv 4 (mod 9)`$ and possesses zero roots of $`\Phi_9(x)`$ in $`\mathbb{F}_{12289}`$, breaking complete linear NTT splitting.

Using native ternary plaintext modulus $`t = 3`$ ($`R_t = \mathbb{Z}_3[x] / (\Phi_9(x))`$), $`q = 1048609`$, ternary secret key $`s`$, public key `(b, a)` with $`b = -a s + t e (mod q)`$, and 3-level balanced base-128 gadget relinearization keys $`evk[\ell] = (b_\ell, a_\ell)`$ with $`b_\ell + a_\ell s \equiv 128^\ell s^2 + t e_\ell (mod q)`$:

- Every fresh ciphertext $`(c_0, c_1)`$ satisfies $`c_0 + c_1 s \equiv m + t v (mod q)`$.
- Homomorphic addition $`(c_0 + c'_0, c_1 + c'_1)`$ adds noise linearly ($`v_1 + v_2`$).
- Homomorphic multiplication computes $`(d_0, d_1, d_2)`$ via exact $`\Phi_9`$ NTT multiplication and collapses $`d_2`$ via balanced base-128 decomposition against `evk[0..2]`, satisfying $`c'_0 + c'_1 s \equiv m_1 m_2 + t (m_1 v_2 + m_2 v_1 + t v_1 v_2 + \sum_\ell d_{2,\ell} e_\ell) (mod q)`$.
- Exact centered reduction `centerMod(q, x)` recovers `m + t v` with zero wrap-around whenever $`-q < 2 (m + t v) \le q`$, so reducing modulo $`t`$ recovers the exact plaintext.

Across 100/100 deterministic polynomial pairs, NTT multiplication matches schoolbook reduction modulo $`\Phi_9(x)`$ identically, and 100/100 fresh decryptions, homomorphic additions, and homomorphic multiplications with relinearization decrypt with 0 errors ($`\max \lVert m + t v \rVert_\infty = 26`$ fresh, 41 after `Add`, `1191` after `Mul + Relin`, well below $`q / 2 = 524{,}304`$). Injecting noise above `q / (2 t)` wraps modulo $`q`$ ($`q \equiv 1 mod 3`$) and provably breaks decryption.

## Fiat-Shamir-with-Aborts Lattice ZK on $`D_4`$/$`E_8`$ and Core-SVP Scaling

To prove knowledge of a short $`D_4 \times D_4 \subset E_8`$ lattice vector $`s \in \mathbb{Z}^8`$ ($`\sum s_i \equiv 0 mod 2`$, $`\lVert s \rVert_\infty \le \eta = 2`$) satisfying $`A s \equiv t (mod q)`$ ($`A \in \mathbb{Z}_q^{4 \times 8}`$, $`q = 16381`$) without revealing $`s`$:

1. The prover draws a uniform masking vector $`y \in [-B, B]^8`$ ($`B = 256`$) and computes commitment $`w = A y (mod q)`$.
2. The Fiat-Shamir oracle derives a bounded challenge $`c = H(A, t, w) \in \{-2, -1, 1, 2\}`$ ($`\beta_c = 2`$, so $`\lVert c s \rVert_\infty \le \beta = \beta_c \eta = 4`$).
3. The prover computes $`z = y + c s`$ and aborts unless $`\lVert z \rVert_\infty \le B - \beta = 252`$.
4. The verifier accepts if and only if $`\lVert z \rVert_\infty \le 252`$ and $`H(A, t, A z - c t mod q) = c`$.

Algebraic completeness follows from $`A (y + c s) - c (A s) = A y = w (mod q)`$. Two accepting transcripts $`(w, c_1, z_1)`$ and $`(w, c_2, z_2)`$ on the same commitment with $`c_1 \neq c_2`$ satisfy $`A (z_1 - z_2) \equiv (c_1 - c_2) t (mod q)`$, establishing exact special soundness and direct witness extraction $`s = (z_1 - z_2) (c_1 - c_2)^{-1} (mod q)`$. Zero-knowledge follows from the exact uniform-box bijection: for any $`|c s_j| \le \beta`$, every accepted coordinate $`z_j \in [-(B - \beta), B - \beta]`$ has a unique preimage $`y_j = z_j - c s_j \in [-B, B]`$, making the accepted distribution exactly uniform on $`[-252, 252]^8`$ ($`TV = 0`$ independence from $`s`$, theoretical acceptance rate $`(505 / 513)^8 \approx 0.8819`$).

Across 200 deterministic executions, 200/200 proofs verify ($`P_{\mathrm{acc}} = 0.851`$), rewinding extracts all 8/8 coordinates of $`s`$ identically, and comparing 1,000 accepted transcripts each from distinct $`D_4 \times D_4`$ secrets shows zero statistical bias beyond sampling noise. Omitting the abort step immediately breaks both the norm bound and zero-knowledge by leaking $`E[c z_j] = E[c^2] s_j \neq 0`$.

### Honest Core-SVP Parameter Scaling

The executable $`\Phi_9`$ ($`n = 6`$) and $`D_4 \times D_4`$ ($`m = 8`$) instances are algebraic test dimensions (`BKZ` blocksize $`b \approx 12`$, $`< 4`$ bits of classical Core-SVP security) and are NOT cryptographically secure at those dimensions. Reaching 128-bit post-quantum NIST security depends directly on the modulus-to-noise ratio $`(q, \sigma)`$:

- For small-$`q`$ KEM and signature schemes ($`q \approx 2^{12}\text{–}2^{23}`$ with $`q \equiv 1 mod 9`$, centered discrete error standard deviation $`\sigma \approx 1\text{–}3`$), scaling along the 3-adic cyclotomic tower to $`\Phi_{729}(x) = x^{486} + x^{243} + 1`$ ($`n = 486`$) at module rank $`k = 2`$ (total dimension 972, `BKZ` blocksize $`b \approx 486`$) yields $`0.292 b \approx 142`$ classical bits and $`0.265 b \approx 129`$ quantum Core-SVP bits, matching standard ML-KEM-768 and ML-DSA-65 security margins.
- For larger-$`q`$ leveled BGV homomorphic encryption (where supporting multiplicative depth $`L`$ pushes $`log_2 q`$ to `40–100+` at $`\sigma \approx 3.2`$), maintaining $`\ge 128`$-bit Core-SVP security requires increasing the lattice dimension correspondingly ($`N = 2{,}048\text{–}8{,}192`$, such as $`\Phi_{2187}`$ with $`n = 1{,}458`$ at module rank $`k = 2`$ or $`\Phi_{6561}`$ with $`n = 4{,}374`$), following the standard Homomorphic Encryption Security Standard trade-off between $`log_2(q / \sigma)`$ and total dimension $`N`$.

## Formal Verification and Scope Boundaries

The Lean `4.35.0` module `code/proof/Vibe/QuantumAndLatticeCryptography3434.lean` certifies five public headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`:

1. `thm_qlcr_pg13_four_mub_exact_orthogonality_and_unbiasedness`: exact `PG(1, 3)` eigenvectors, intra-basis orthogonality, inter-basis unbiasedness ($`|\langle u, v\rangle|^2 = 3`$), and the exact 4-MUB complex projective 2-design identity over `Vibe.Ninth`.
2. `thm_qlcr_ubqc_exact_blindness_and_cz3_commutation`: universal $`Z_3`$ pad dephasing, $`T_3`$ ninth-root phase averaging, full 9-element Weyl-Heisenberg Pauli twirl, equatorial UBQC blindness, and $`9 \times 9`$ $`CZ_3`$ commutation with $`T_3^k \otimes T_3^l`$.
3. `thm_qlcr_bulk24_four_mub_lagrangians_and_cloning_bound`: strict isotropy of all four $`[[24, 1, 8]]_3`$ MUB Lagrangians, pairwise non-commutation of distinct logical basis generators, and strict multi-register counterfeiting separation $`(1/3)^m < (1/2)^m < (2/3)^m`$.
4. `thm_qlcr_phi9_ntt_splitting_and_bgv_homomorphic_correctness`: universal $`\Phi_9`$ root splitting over any integral domain, concrete $`q \equiv 1 (mod 9)`$ prime witnesses (`16381` and `1048609`), universal BGV `Add` and `Mul + Relin` algebraic invariants over `Vibe.Ninth`, and universal centered-modulus decryption correctness under $`-q < 2(m + t v) \le q`$.
5. `thm_qlcr_fiat_shamir_aborts_completeness_zk_and_soundness`: universal algebraic completeness, two-transcript special soundness, and uniform-box rejection-sampling zero-knowledge bijection.

The standalone verifier `test/verify/quantum-and-lattice-cryptography-3434.ts` passes 7/7 gates (`QLCR-G1` through `QLCR-G7`) and kills 8/8 live perturbed-computation negative-control mutants (dropping 2 of 4 MUBs, separable $`CGLMP_3`$ states, unblinded UBQC, wrong-basis quantum banknotes, non-NTT prime $`q = 12289`$, over-budget BGV noise, tampered Fiat-Shamir response $`z`$, and omitted rejection-sampling aborts) in $`~52\,\mathrm{ms}`$ and `~111 MB` RSS.

Scope boundaries remain explicit: asymptotic QKD rates do not include finite-key composable smoothing terms or detector side-channel models, quantum money security covers private-key Mint verification rather than open public-key verification, and the executable $`n = 6`$ / $`m = 8`$ lattice demonstrations validate exact ring and rejection-sampling algebra rather than standalone 128-bit cryptographic parameters.
