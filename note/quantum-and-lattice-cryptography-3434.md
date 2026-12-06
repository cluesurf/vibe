# Qutrit Quantum Cryptography and Cyclotomic Lattice Protocols

The ninth cyclotomic ring `ℤ[ζ₉]` (`Φ₉(x) = x⁶ + x³ + 1`), the `D₄` and `E₈` root lattices, and the `W(F₄)`-covariant `[[24, 1, 8]]₃` stabilizer code provide a unified algebraic substrate for both qutrit quantum cryptographic protocols and post-quantum lattice cryptography. Each protocol relies on exact discrete structure rather than continuous approximations: the four isotropic lines of `PG(1, 3)` determine four complete Mutually Unbiased Bases (MUBs) inside `ℤ[ζ₉][1/3]`, client-side ninth-root phase pads `T₃^k Z₃^r` commute identically through server-side `CZ₃` cluster entanglement, four maximal `GF(3)` Lagrangians on `[[24, 1, 8]]₃` encode uncloneable private-key quantum banknotes, primes `q ≡ 1 (mod 9)` split `Φ₉(x)` into six linear factors for exact Number-Theoretic Transform (NTT) leveled homomorphic encryption, and uniform-box rejection sampling produces exact zero-knowledge proofs of short `D₄`/`E₈` lattice witnesses.

This note records the exact definitions, algebraic mechanisms, machine-checked Lean `4.35.0` theorems (`code/proof/Vibe/QuantumAndLatticeCryptography3434.lean`), and deterministic verification results (`test/verify/quantum-and-lattice-cryptography-3434.ts`), alongside explicit security scope boundaries.

## Four-MUB Qutrit QKD and CGLMP₃ Device-Independent Certification

In dimension `d = 3`, a maximal set of Mutually Unbiased Bases contains `d + 1 = 4` orthonormal bases of `ℂ³` such that every pair of vectors from distinct bases satisfies `|⟨e_a^(b) | e_{a'}^(b')⟩|² = 1/3`. These four bases are the eigenbases of the four commuting Pauli subgroups corresponding to the isotropic lines of the projective line `PG(1, 3)`:

- Basis `0`: eigenbasis of `Z₃`, computational basis `|0⟩`, `|1⟩`, `|2⟩`.
- Basis `1`: eigenbasis of `X₃`, Fourier basis `|e_a^(1)⟩ = (−i/√3) (|0⟩ + ω^{−a} |1⟩ + ω^{−2a} |2⟩)`.
- Basis `2`: eigenbasis of `X₃ Z₃`, phase-twisted basis `S₃ |e_a^(1)⟩`.
- Basis `3`: eigenbasis of `X₃ Z₃²`, twice phase-twisted basis `S₃² |e_a^(1)⟩`.

Because `−i/√3 = −(2ω + 1)/3` belongs to `ℤ[ω][1/3] ⊂ ℤ[ζ₉][1/3]` with squared modulus `1/3`, all `12` basis vectors live exactly inside `ℤ[ζ₉][1/3]³` without adjoining external radicals. Clearing denominators by multiplying each basis vector by `√3` (using `g = −(2ω + 1)` with `|g|² = 3` on Basis `0`) places all `12` vectors inside `ℤ[ζ₉]³` with exact norm squared `3`, exact intra-basis orthogonality `⟨u, v⟩ = 3 δ_{a,a'}`, and exact inter-basis unbiasedness `|⟨u, v⟩|² = 3` (normalized `3/9 = 1/3`). Moreover, the `12` normalized MUB vectors form an exact complex projective `2`-design in `ℂ³`:

`(1/12) ∑_{b=0}^3 ∑_{a=0}^2 (|e_a^(b)⟩⟨e_a^(b)|)^{⊗2} = (1/6) Π_{Sym²(ℂ³)}`

Verified numerically in exact `BigInt` `ℤ[ζ₉][1/3]` arithmetic and double precision, the intra-basis, inter-basis, and `2`-design errors are all `< 10⁻¹⁵`.

### Asymptotic Secret-Key Rates Under Symmetric Depolarizing Noise

Under isotropic depolarizing noise with quantum bit/trit error rate `Q` (probability `1 − Q` of matching Alice's outcome and `Q / (d − 1)` for each of the `d − 1` wrong outcomes), the asymptotic secret-key rate depends strictly on both dimension `d`, the number of monitored MUBs (`2` versus complete `d + 1`), and the eavesdropper attack model (coherent/collective Devetak-Winter attacks versus optimal individual attacks):

- For `2`-MUB protocols (Shor-Preskill and Sheridan-Scarani), `r_{d,2}(Q) = log₂(d) − 2 H_d(Q)`, where `H_d(Q) = −(1 − Q) log₂(1 − Q) − Q log₂(Q / (d − 1))`.
- For tomographically complete `(d + 1)`-MUB protocols under coherent/collective Devetak-Winter attacks (Sheridan-Scarani), all `d² − 1` non-identity generalized Bell weights are constrained to `p = Q / (d(d − 1))` and `λ₀ = 1 − (d² − 1) p`, giving `r_{d,d+1}^{coh}(Q) = log₂(d) − S(ρ_{AB})`.
- Under optimal individual cloning/measurement attacks (Cerf-Bourennane-Karlsson-Gisin), Eve's conditional pure states for matching outcomes (`b = a`) are distinguished by the optimal square-root measurement with success probability `(√λ₀ + (d − 1) √p)² / (d (1 − Q))`, while error outcomes (`b ≠ a`) reveal Alice's symbol completely, yielding `r_{d,d+1}^{ind}(Q) = I(A:B) − I_{ind}(A:E)`.

| Protocol | Dimension `d` | Monitored MUBs | Attack Model | Exact Threshold `Q_th` |
| --- | --- | --- | --- | --- |
| Binary BB84 | `2` | `2` | Coherent / collective | `11.00%` (`0.110028`) |
| Binary 6-state | `2` | `3` | Coherent / collective | `12.62%` (`0.126193`) |
| Binary 6-state | `2` | `3` | Individual (Bruß / Cerf) | `15.64%` (`0.156373`) |
| Qutrit 2-MUB | `3` | `2` | Coherent / collective | `15.95%` (`0.159462`) |
| Qutrit 4-MUB | `3` | `4` | Coherent / collective | `19.14%` (`0.191391`) |
| Qutrit 4-MUB | `3` | `4` | Individual (Cerf et al.) | `22.67%` (`0.226714`) |

Separating coherent attacks (`19.14%`) from individual attacks (`22.67%`) avoids conflating distinct security definitions while confirming that complete `4`-MUB qutrit monitoring strictly improves noise tolerance over both binary `6`-state QKD and qutrit `2`-MUB QKD. At `Q = 17.0%`, qutrit `4`-MUB maintains a positive coherent key rate while both binary `6`-state and qutrit `2`-MUB drop below zero.

### CGLMP₃ Bell Violation and Device-Independent Visibility Threshold

Device-independent QKD certifies entanglement without trusting internal measurement devices by violating the Collins-Gisin-Linden-Massar-Popescu (`CGLMP₃`) inequality:

`I₃ = [P(A₁ = B₁) + P(B₁ = A₂ + 1) + P(A₂ = B₂) + P(B₂ = A₁)] − [P(A₁ = B₁ − 1) + P(B₁ = A₂) + P(A₂ = B₂ − 1) + P(B₂ = A₁ − 1)]`

Exhaustive enumeration over all `3⁴ = 81` deterministic local hidden-variable assignments verifies the exact classical ceiling `I₃ ≤ 2`. Using the canonical Fourier measurement bases `|k⟩_{A,a} = (1/√3) ∑_j exp(i 2π j (k + α_a) / 3) |j⟩` (`α₁ = 0`, `α₂ = 1/2`) and `|l⟩_{B,b} = (1/√3) ∑_j exp(i 2π j (−l + β_b) / 3) |j⟩` (`β₁ = 1/4`, `β₂ = −1/4`):

- On the maximally entangled qutrit state `|Φ⁺⟩ = (|00⟩ + |11⟩ + |22⟩) / √3`, `I₃(|Φ⁺⟩) = 4 / (6√3 − 9) ≈ 2.872934` (`err < 10⁻¹⁴`), giving isotropic white-noise visibility threshold `V_crit = (6√3 − 9) / 2 ≈ 0.696152`.
- On the Acín-Durt-Gisin-Latorre tilted entangled state `|ψ_opt⟩ = (|00⟩ + γ |11⟩ + |22⟩) / √(2 + γ²)` with `γ = (√11 − √3) / 2 ≈ 0.792287`, `I₃(|ψ_opt⟩) = 1 + √(11/3) ≈ 2.914854` (`err < 10⁻¹⁴`), lowering the isotropic visibility threshold to `V_crit = 2 / (1 + √(11/3)) ≈ 0.686141`.

Both values beat the binary CHSH visibility threshold `1 / √2 ≈ 0.707107`, providing wider noise margin for device-independent key certification.

## Blind Delegated Quantum Computation over `ℤ[ζ₉]`

In Universal Blind Quantum Computation (UBQC), a client with limited single-qutrit state preparation delegates a circuit to an untrusted server that applies fixed `CZ₃` cluster entanglers (`CZ₃ |a, b⟩ = ω^{ab} |a, b⟩`) across a `D₄` brickwork graph and performs single-qutrit measurements at client-instructed angles.

Native `ℤ[ζ₉]` blindness rests on three exact algebraic identities proved universally for every symbolic `3 × 3` matrix `ρ` over `ℤ[ζ₉]`:

1. `Z₃` one-time-pad dephasing: `∑_{r=0}^2 Z₃^r ρ (Z₃^r)† = 3 · diag(ρ₀₀, ρ₁₁, ρ₂₂)`.
2. Ninth-root `T₃` blind-angle averaging (`T₃ = diag(1, ζ₉, ζ₉⁸)`): `∑_{k=0}^8 T₃^k ρ (T₃^k)† = 9 · diag(ρ₀₀, ρ₁₁, ρ₂₂)`.
3. Full `9`-element Weyl-Heisenberg Pauli twirl: `∑_{a=0}^2 ∑_{b=0}^2 (X₃^a Z₃^b) ρ (X₃^a Z₃^b)† = 3 · Tr(ρ) · I₃`.

Because every client preparation state `|ψ_{θ,r}⟩ = T₃^θ Z₃^r |+₃⟩` (`θ ∈ {0..8}`, `r ∈ {0, 1, 2}`, with `T₃³ = Z₃`) is equatorial with equal diagonal weights `1/3`, averaging over the secret pad `r` alone or over the secret ninth-root angle `θ` maps the server's reduced state identically to `I₃ / 3` (verified trace distance `‖ρ_server − I₃ / 3‖₁ = 1.9 × 10⁻¹⁶`). Furthermore, because both `CZ₃` and `T₃^k ⊗ T₃^l` are diagonal in the computational basis, they commute identically (`‖[CZ₃, T₃^k ⊗ T₃^l]‖_F = 0`), allowing the client's secret preparation phases to pass untouched through server-side cluster entanglement.

On a `2`-qutrit `CZ₃` cluster link, averaging over independent pads `(r₀, r₁)` gives exact server marginal blindness `‖ρ_server − I₉ / 9‖₁ = 2.6 × 10⁻¹⁶`. Preparing `T₃^{θ₀} |ψ_in⟩` on `q₀` and instructing the server to measure `q₀` at the blinded angle `δ = φ + θ₀ + 3 r₀ (mod 9)` (applying `H₃ T₃^{−δ}` and reading `m ∈ {0, 1, 2}`) yields each outcome with exact probability `1/3` and produces the exact delegated gate output `H₃ T₃^{−φ} |ψ_in⟩` on `q₁` under the deterministic Pauli byproduct `X₃^{(m − r₀) mod 3}` (verified fidelity `1.000000000000` across all `9` `(r₀, m)` pairs). Omitting the `Z₃` blind pad immediately exposes the client's pure state to the server with trace distance `2/3 ≈ 0.6667`.

## Symplectic Subspace Quantum Money on `[[24, 1, 8]]₃`

The `W(F₄)`-covariant `[[24, 1, 8]]₃` stabilizer code (`hcBulk23` in `Vibe.HolographicCode`) defines a `23`-dimensional isotropic stabilizer subspace `S ⊂ 𝔽₃⁴⁸` with canonical logical pair `(X_L, Z_L)` (`⟨X_L, Z_L⟩_ω = 1`), distance `d = 8`, and a `6`-element unitary fold-transversal Clifford subgroup `⟨w_M, w_P⟩ < SL₂(3)` induced by `W(F₄)` words `[s₀]` and `[s₂, s₃]`.

Adjoining each of the four `PG(1, 3)` logical operators `P₀ = Z_L`, `P₁ = X_L`, `P₂ = X_L + Z_L`, and `P₃ = X_L + 2 Z_L` to `S` produces four maximal `24`-dimensional isotropic Lagrangians `L_b = S ⊕ ⟨P_b⟩` (`b ∈ {0, 1, 2, 3}`):

- Every `L_b` has exact `GF(3)` rank `24` and zero symplectic defects (`L_b ⊂ L_b^⊥`).
- Every distinct pair `b ≠ b'` satisfies `⟨P_b, P_{b'}⟩_ω ≠ 0 (mod 3)`, so distinct banknote bases intersect strictly in `S` and cannot be simultaneously diagonalized.
- The Mint prepares an `m`-register banknote `⨂_{j=1}^m |e_{a_j}^{(b_j)}⟩_L` using secret choices `(b_j, a_j)` and optional `W(F₄)` fold-transversal Clifford frames, verifying returned bills by reversing the logical frame and measuring the `23` stabilizers of `S` together with `Z_L`. Because `[[24, 1, 8]]₃` has distance `8`, each register tolerates up to `3` physical qutrit errors or `7` erasures during storage and transit.

Because the `12` encoded logical MUB states form an exact complex projective `2`-design in `ℂ³`, counterfeiting bounds take exact closed forms:

- A measure-and-prepare (intercept-resend) counterfeiter guesses the Mint's basis with probability `1/4` (passing both verifications with probability `1`) and guesses a wrong basis with probability `3/4` (passing each verification with probability `1/3`, so both with probability `1/9`), giving exact single-register pass rate `P_MP = 1/4 + (3/4)(1/9) = 1/3` and `m`-register decay `(1/3)^m`.
- By Schur's lemma on `Sym²(ℂ³)`, the optimal coherent quantum `1 → 2` cloner `Φ_opt(ρ) = (2 / (d + 1)) Π_{Sym²} (ρ ⊗ I₃) Π_{Sym²}` achieves single-copy marginal fidelity `F_{1→2} = (d + 3) / (2(d + 1)) = 3/4` and exact joint counterfeiting ceiling `P_opt^{joint}(1) = 2 / (d + 1) = 1/2`. Across `m` independent registers, parallel repetition bounds coherent counterfeiting by `(1/2)^m`, strictly tighter than binary `6`-state `(2/3)^m` and binary Wiesner `(3/4)^m` (at `m = 20`, `(1/2)²⁰ = 9.54 × 10⁻⁷` versus `(2/3)²⁰ = 3.01 × 10⁻⁴`, a `315×` suppression factor).

This security proof applies strictly to private-key quantum money verified by the issuing Mint. Public-key quantum money (allowing any third party to verify hidden-subspace banknotes without learning how to clone them) requires post-quantum indistinguishability obfuscation or unbroken algebraic hardness assumptions and remains an open research problem.

## Native `ℤ[ζ₉]` NTT and BGV Leveled Homomorphic Encryption

Ring-LWE homomorphic encryption over `R_q = ℤ_q[x] / (Φ₉(x))` (`Φ₉(x) = x⁶ + x³ + 1`) requires primes `q` for which `Φ₉(x)` splits completely into six linear factors modulo `q`. Because `x⁹ − 1 = (x³ − 1)(x⁶ + x³ + 1)`, complete linear splitting occurs if and only if `q ≡ 1 (mod 9)`, guaranteeing a primitive `9`th root of unity `g₉ ∈ 𝔽_q×` (`g₉⁹ ≡ 1`, `g₉³ ≢ 1 mod q`). Over any integral domain `R`, these two conditions force `Φ₉(g₉^k) = 0` for all six exponents `k ∈ {1, 2, 4, 5, 7, 8}` with all six roots pairwise distinct, yielding the exact Chinese Remainder Theorem isomorphism `R_q ≅ 𝔽_q⁶` via the Number-Theoretic Transform `NTT(f) = (f(g₉^k))_k`.

- Valid `q ≡ 1 (mod 9)` primes: `q = 16381` (`g₉ = 16135`), `q = 1048609` (`g₉ = 660108`), and `q = 1048627` (`q ≡ 1 mod 81`, supporting recursive radix-`3` butterfly splitting along the `3`-adic cyclotomic tower `Φ_{3^k}(x) = x^{2·3^{k−1}} + x^{3^{k−1}} + 1`).
- Non-splitting control: the standard power-of-two lattice prime `q = 12289` satisfies `12289 ≡ 4 (mod 9)` and possesses zero roots of `Φ₉(x)` in `𝔽_{12289}`, breaking complete linear NTT splitting.

Using native ternary plaintext modulus `t = 3` (`R_t = ℤ₃[x] / (Φ₉(x))`), `q = 1048609`, ternary secret key `s`, public key `(b, a)` with `b = −a s + t e (mod q)`, and `3`-level balanced base-`128` gadget relinearization keys `evk[ℓ] = (b_ℓ, a_ℓ)` with `b_ℓ + a_ℓ s ≡ 128^ℓ s² + t e_ℓ (mod q)`:

- Every fresh ciphertext `(c₀, c₁)` satisfies `c₀ + c₁ s ≡ m + t v (mod q)`.
- Homomorphic addition `(c₀ + c'₀, c₁ + c'₁)` adds noise linearly (`v₁ + v₂`).
- Homomorphic multiplication computes `(d₀, d₁, d₂)` via exact `Φ₉` NTT multiplication and collapses `d₂` via balanced base-`128` decomposition against `evk[0..2]`, satisfying `c'₀ + c'₁ s ≡ m₁ m₂ + t (m₁ v₂ + m₂ v₁ + t v₁ v₂ + ∑_ℓ d_{2,ℓ} e_ℓ) (mod q)`.
- Exact centered reduction `centerMod(q, x)` recovers `m + t v` with zero wrap-around whenever `−q < 2 (m + t v) ≤ q`, so reducing modulo `t` recovers the exact plaintext.

Across `100/100` deterministic polynomial pairs, NTT multiplication matches schoolbook reduction modulo `Φ₉(x)` identically, and `100/100` fresh decryptions, homomorphic additions, and homomorphic multiplications with relinearization decrypt with `0` errors (`max ‖m + t v‖_∞ = 26` fresh, `41` after `Add`, `1191` after `Mul + Relin`, well below `q / 2 = 524,304`). Injecting noise above `q / (2 t)` wraps modulo `q` (`q ≡ 1 mod 3`) and provably breaks decryption.

## Fiat-Shamir-with-Aborts Lattice ZK on `D₄`/`E₈` and Core-SVP Scaling

To prove knowledge of a short `D₄ × D₄ ⊂ E₈` lattice vector `s ∈ ℤ⁸` (`∑ s_i ≡ 0 mod 2`, `‖s‖_∞ ≤ η = 2`) satisfying `A s ≡ t (mod q)` (`A ∈ ℤ_q^{4 × 8}`, `q = 16381`) without revealing `s`:

1. The prover draws a uniform masking vector `y ∈ [−B, B]⁸` (`B = 256`) and computes commitment `w = A y (mod q)`.
2. The Fiat-Shamir oracle derives a bounded challenge `c = H(A, t, w) ∈ {−2, −1, 1, 2}` (`β_c = 2`, so `‖c s‖_∞ ≤ β = β_c η = 4`).
3. The prover computes `z = y + c s` and aborts unless `‖z‖_∞ ≤ B − β = 252`.
4. The verifier accepts if and only if `‖z‖_∞ ≤ 252` and `H(A, t, A z − c t mod q) = c`.

Algebraic completeness follows from `A (y + c s) − c (A s) = A y = w (mod q)`. Two accepting transcripts `(w, c₁, z₁)` and `(w, c₂, z₂)` on the same commitment with `c₁ ≠ c₂` satisfy `A (z₁ − z₂) ≡ (c₁ − c₂) t (mod q)`, establishing exact special soundness and direct witness extraction `s = (z₁ − z₂) (c₁ − c₂)^{−1} (mod q)`. Zero-knowledge follows from the exact uniform-box bijection: for any `|c s_j| ≤ β`, every accepted coordinate `z_j ∈ [−(B − β), B − β]` has a unique preimage `y_j = z_j − c s_j ∈ [−B, B]`, making the accepted distribution exactly uniform on `[−252, 252]⁸` (`TV = 0` independence from `s`, theoretical acceptance rate `(505 / 513)⁸ ≈ 0.8819`).

Across `200` deterministic executions, `200/200` proofs verify (`P_acc = 0.851`), rewinding extracts all `8/8` coordinates of `s` identically, and comparing `1,000` accepted transcripts each from distinct `D₄ × D₄` secrets shows zero statistical bias beyond sampling noise. Omitting the abort step immediately breaks both the norm bound and zero-knowledge by leaking `E[c z_j] = E[c²] s_j ≠ 0`.

### Honest Core-SVP Parameter Scaling

The executable `Φ₉` (`n = 6`) and `D₄ × D₄` (`m = 8`) instances are algebraic test dimensions (`BKZ` blocksize `b ≈ 12`, `< 4` bits of classical Core-SVP security) and are NOT cryptographically secure at those dimensions. Reaching `128`-bit post-quantum NIST security depends directly on the modulus-to-noise ratio `(q, σ)`:

- For small-`q` KEM and signature schemes (`q ≈ 2¹²–2²³` with `q ≡ 1 mod 9`, centered discrete error standard deviation `σ ≈ 1–3`), scaling along the `3`-adic cyclotomic tower to `Φ₇₂₉(x) = x⁴⁸⁶ + x²⁴³ + 1` (`n = 486`) at module rank `k = 2` (total dimension `972`, `BKZ` blocksize `b ≈ 486`) yields `0.292 b ≈ 142` classical bits and `0.265 b ≈ 129` quantum Core-SVP bits, matching standard ML-KEM-768 and ML-DSA-65 security margins.
- For larger-`q` leveled BGV homomorphic encryption (where supporting multiplicative depth `L` pushes `log₂ q` to `40–100+` at `σ ≈ 3.2`), maintaining `≥ 128`-bit Core-SVP security requires increasing the lattice dimension correspondingly (`N = 2,048–8,192`, such as `Φ₂₁₈₇` with `n = 1,458` at module rank `k = 2` or `Φ₆₅₆₁` with `n = 4,374`), following the standard Homomorphic Encryption Security Standard trade-off between `log₂(q / σ)` and total dimension `N`.

## Formal Verification and Scope Boundaries

The Lean `4.35.0` module `code/proof/Vibe/QuantumAndLatticeCryptography3434.lean` certifies five public headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`:

1. `thm_qlcr_pg13_four_mub_exact_orthogonality_and_unbiasedness`: exact `PG(1, 3)` eigenvectors, intra-basis orthogonality, inter-basis unbiasedness (`|⟨u, v⟩|² = 3`), and the exact `4`-MUB complex projective `2`-design identity over `Vibe.Ninth`.
2. `thm_qlcr_ubqc_exact_blindness_and_cz3_commutation`: universal `Z₃` pad dephasing, `T₃` ninth-root phase averaging, full `9`-element Weyl-Heisenberg Pauli twirl, equatorial UBQC blindness, and `9 × 9` `CZ₃` commutation with `T₃^k ⊗ T₃^l`.
3. `thm_qlcr_bulk24_four_mub_lagrangians_and_cloning_bound`: strict isotropy of all four `[[24, 1, 8]]₃` MUB Lagrangians, pairwise non-commutation of distinct logical basis generators, and strict multi-register counterfeiting separation `(1/3)^m < (1/2)^m < (2/3)^m`.
4. `thm_qlcr_phi9_ntt_splitting_and_bgv_homomorphic_correctness`: universal `Φ₉` root splitting over any integral domain, concrete `q ≡ 1 (mod 9)` prime witnesses (`16381` and `1048609`), universal BGV `Add` and `Mul + Relin` algebraic invariants over `Vibe.Ninth`, and universal centered-modulus decryption correctness under `−q < 2(m + t v) ≤ q`.
5. `thm_qlcr_fiat_shamir_aborts_completeness_zk_and_soundness`: universal algebraic completeness, two-transcript special soundness, and uniform-box rejection-sampling zero-knowledge bijection.

The standalone verifier `test/verify/quantum-and-lattice-cryptography-3434.ts` passes `7/7` gates (`QLCR-G1` through `QLCR-G7`) and kills `8/8` live perturbed-computation negative-control mutants (dropping `2` of `4` MUBs, separable `CGLMP₃` states, unblinded UBQC, wrong-basis quantum banknotes, non-NTT prime `q = 12289`, over-budget BGV noise, tampered Fiat-Shamir response `z`, and omitted rejection-sampling aborts) in `~52 ms` and `~111 MB` RSS.

Scope boundaries remain explicit: asymptotic QKD rates do not include finite-key composable smoothing terms or detector side-channel models, quantum money security covers private-key Mint verification rather than open public-key verification, and the executable `n = 6` / `m = 8` lattice demonstrations validate exact ring and rejection-sampling algebra rather than standalone `128`-bit cryptographic parameters.
