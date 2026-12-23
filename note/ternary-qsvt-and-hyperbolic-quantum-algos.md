# Ternary QSVT and Hyperbolic Quantum Algorithms

Three native algebraic and geometric primitives of the discrete ternary quantum cellular automaton on $`\{3,4,3,4\}`$ and flat 4D $`D_4`$ support distinct quantum algorithmic routines without leaving standard `BQP` complexity bounds. First, the 24-port shift operator $`S`$ yields an exact unitary block-encoding of the normalized adjacency matrix `A / 24` for Quantum Singular Value Transformation (QSVT) and Quantum Signal Processing (QSP). Second, the cyclotomic ring $`\mathbb{Z}[\zeta_9][1/3]`$ hosts exact base-3 Quantum Fourier Transforms ($`QFT_3`$ and $`QFT_9`$) and exact non-Abelian Fourier sampling over $`\Delta(27)`$ and $`2T = \mathrm{SL}(2, 3)`$. Third, the 18 downward cusp facets of $`\{3,4,3,4\}`$ embed full ternary bucket-brigade qRAM trees with $`O(p log_3^2 N)`$ query infidelity under local router noise.

Every numerical claim in this note is backed by seven deterministic verification gates and eight perturbed-computation negative-control mutants in `test/verify/ternary-qsvt-and-hyperbolic-quantum-algos.ts`, paired with four machine-checked Lean `4.35.0` theorems in `code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean`.

## Qutrit QSVT and QSP on 24-Port Operators

A unitary block-encoding places a Hermitian operator $`H`$ with $`\lVert H \rVert_2 \le 1`$ in the top-left ancilla block $`\langle0| U_H |0\rangle = H`$ of a larger unitary $`U_H`$. On any 24-regular graph with antipodal port map `opp`, the 24-port shift $`S |v, p\rangle = |next(v, p), opp(p)\rangle`$ is a unitary involution ($`S^2 = I`$). Conjugating $`S`$ by a 24-port Householder state-preparation unitary `PREP` satisfying $`PREP |0\rangle = (1 / \sqrt{24}) \sum_p |p\rangle`$ defines the exact block-encoding

$`U_A = (PREP^{\dagger} \otimes I_N) \cdot S \cdot (PREP \otimes I_N)`$

with $`U_A^{\dagger} U_A = I`$, $`U_A^2 = I`$, and $`(\langle0| \otimes I_N) U_A (|0\rangle \otimes I_N) = A / 24`$. Composing $`U_A`$ with the ancilla reflection $`\Pi = (2 |0\rangle\langle0| - I_{24}) \otimes I_N`$ produces the walk operator $`W = \Pi \cdot U_A`$. On every two-dimensional invariant Krylov plane spanned by $`|0, \lambda\rangle`$ and its orthogonal complement with $`\lambda = \cos \theta`$, $`W`$ acts as an exact rotation by $`\theta`$, so $`(\langle0| \otimes I_N) W^k (|0\rangle \otimes I_N) = T_k(A / 24)`$ for every integer $`k \ge 0`$. Theorem `thm_tqsv_block_encoding_chebyshev_contraction_and_parity` proves $`T_n(\cos \theta) = \cos(n \theta)`$, $`|T_n(x)| \le 1`$ on $`|x| \le 1`$, parity $`T_n(-x) = (-1)^n T_n(x)`$, orthogonal walk-block powers $`(W(\theta)^n)_{0,0} = T_n(\cos \theta)`$, and the $`L^\infty`$ contraction bound $`\lVert (A / 24) v \rVert_\infty \le \lVert v \rVert_\infty`$ for every finite 24-regular non-negative adjacency matrix.

Gate `TQSV-1` executes this 24-port block-encoding directly on both the flat 4D $`D_4`$ torus $`T^4_{D_4}(4)`$ ($`N = 128`$, port dimension 3,072) and the hyperbolic $`\{3,4,3,4\}`$ congruence quotient $`M_{640} = Syl_3 \ O_1(5, \mathbb{F}_3)`$ ($`N = 640`$, port dimension 15,360, spectral gap $`\Delta = 0.50`$).

| QSVT Task on `A / 24` | Operator and Parameters | Polynomial Degree $`d`$ | Verified Error or Fidelity |
| --- | --- | --- | --- |
| Block-encoding $`(\langle0\Vert U_A \Vert 0\rangle) v`$ | $`T^4_{D_4}(4)`$ ($`N = 128`$) and $`M_{640}`$ ($`N = 640`$) | 1 | $`2.53 \times 10^{-16}`$ and $`3.35 \times 10^{-16}`$ |
| Time evolution $`e^{-i (A/24) t}`$ | Jacobi-Anger expansion at $`t = 3.0`$ on $`M_{640}`$ | 20 | $`1.45 \times 10^{-15}`$ ($`< 10^{-10}`$ by $`d = 16`$) |
| Single-ancilla QSP phase synthesis | Symmetric phases for `0.5 cos(1.5 x)` on $`[-1, 1]`$ | 10 | $`6.35 \times 10^{-11}`$ max error |
| Positive-definite inversion $`(A/24 + \mu I)^{-1} b`$ | $`M_{640}`$ sweep over $`\kappa \in \{3, 5, 11, 21, 51\}`$ | $`O(\sqrt{}\kappa \log(1/\varepsilon))`$ | Max residual $`2.57 \times 10^{-12}`$ |
| Indefinite inversion $`((A/24 - 0.75 I) / 1.75)^{-1} b`$ | $`M_{640}`$ gap-centered ($`\kappa = 7`$, eigenvalues `+1/7` and $`[-1, -1/7]`$) | $`d_Z = 105`$ (211 queries to `H_indef`, $`O(\kappa \log(1/\varepsilon))`$) | Residual $`1.19 \times 10^{-13}`$ |
| Spectral top and ground projection | Dolph-Chebyshev filter on $`M_{640}`$ ($`\Delta = 0.50`$) | 16 | Fidelity 1.00000000 (both $`\lambda = \pm1`$) |

Encoding $`n`$ ternary data registers natively uses $`3^n`$ basis states (0% unphysical space), whereas naive two-qubit per-register padding uses $`4^n`$ states ($`(4 / 3)^n`$ overhead, $`31.57\times`$ at $`n = 12`$), and block-compressed binary encoding uses $`2^{\lceil n log_2 3\rceil}`$ states ($`< 2\times`$ constant overhead at the cost of non-local cross-register gates). For the 24-port ancilla itself, 3 qutrits (27 states) leave 11.1% spare capacity compared with 5 qubits (32 states, 25.0% spare capacity). None of these workspace savings alter `BQP` or bypass the general $`\Omega(\kappa)`$ linear-solver lower bound.

## Exact Base-3 Quantum Fourier Transform over $`\mathbb{Z}[\zeta_9][1/3]`$

On $`m`$ qutrits ($`N = 3^m`$), the base-3 Quantum Fourier Transform has matrix entries $`(F_{3^m})_{j,k} = 3^{-m/2} \exp(2 \pi i j k / 3^m)`$. For $`m = 1`$, the scaled phase factor $`-i / \sqrt{3} = -(2 \omega + 1) / 3`$ ($`\omega = \zeta_9^3`$) places $`(-i) F_3`$ strictly inside $`\mathbb{Z}[\zeta_9][1/3]`$. For $`m = 2`$, the normalization $`1 / \sqrt{9} = 1 / 3`$ is rational, so $`F_9 = (1 / 3) [\zeta_9^{j k}]`$ is unitary in $`\mathbb{Z}[\zeta_9][1/3]`$ with zero irrational prefactors. Theorem `thm_tqsv_exact_qft3_ninth_unitarity_and_period_orthogonality` proves $`\zeta_9^3 = \omega`$, exact base-3 and base-9 character orthogonality over $`\mathbb{Z}[\zeta_9]`$, exact matrix unitarity $`F_3^H F_3 = 3 I_3`$ and $`F_9^H F_9 = 9 I_9`$, and the divisibility separation $`3^k \mid 3^m`$ ($`k \le m`$) versus $`\neg (3^k \mid 2^n)`$ ($`k \ge 1`$).

Gate `TQSV-2` verifies exact BigInt $`\mathbb{Z}[\zeta_9][1/3]`$ unitarity of $`(-i) F_3`$ and $`F_9`$ with zero floating-point error, confirms $`\lVert QFT_{27}^{\dagger} QFT_{27} - I \rVert_F = 2.57 \times 10^{-15}`$ and $`\lVert QFT_{81}^{\dagger} QFT_{81} - I \rVert_F = 5.59 \times 10^{-15}`$, and compares period extraction on periodic states $`|\psi_r\rangle`$:

| Transform Register | Period $`r`$ | Off-Peak Spectral Leakage | Exact Mechanism |
| --- | --- | --- | --- |
| Ternary $`QFT_{27}`$ ($`3^3`$) | 3 | 0.00% ($`< 10^{-15}`$) | $`3 \mid 27`$, exact constructive peaks on $`\{0, 9, 18\}`$ |
| Ternary $`QFT_{81}`$ ($`3^4`$) | 9 | 0.00% ($`< 10^{-15}`$) | $`9 \mid 81`$, exact constructive peaks on $`9 \mathbb{Z}`$ |
| Binary $`QFT_{32}`$ ($`2^5`$) | 3 | 19.63% | $`3 \nmid 32`$, Dirichlet-kernel side lobes |
| Binary $`QFT_{64}`$ ($`2^6`$) | 9 | 22.78% | $`9 \nmid 64`$, Dirichlet-kernel side lobes |

Binary $`QFT_{2^n}`$ still recovers $`r = 3^k`$ in $`O(1)`$ repetitions through continued-fraction post-processing (with per-shot success at least $`4 / \pi^2 \approx 40.5\%`$). Native base-3 $`QFT_{3^m}`$ eliminates spectral leakage on $`3^k`$-periodic states rather than changing asymptotic `BQP` complexity.

## Non-Abelian Hidden Subgroup Fourier Sampling over $`\Delta(27)`$ and $`2T`$

For a finite group $`G`$ and hidden subgroup $`H \le G`$, discarding the oracle register produces the coset state $`\rho_H = (1 / |G|) \sum_{g \in G} |g H\rangle\langle g H|`$. Applying the non-Abelian Fourier transform $`QFT_G`$ block-diagonalizes $`\rho_H`$ into irreducible representations $`\rho \in \hat{G}`$, with weak Fourier sampling probability $`p_H(\rho) = (d_\rho |H| / |G|) \mathrm{Tr}(\Pi_H^{(\rho)})`$ where $`\Pi_H^{(\rho)} = (1 / |H|) \sum_{h \in H} \rho(h)`$ is the $`H`$-invariant projector. Because $`\mathrm{Tr}(U A U^{-1}) = \mathrm{Tr}(A)`$ for every invertible $`U`$, weak Fourier sampling gives identical probabilities for conjugate subgroups $`H`$ and $`g H g^{-1}`$ ($`\lVert p_H - p_{g H g^{-1}} \rVert_1 = 0`$). Distinguishing conjugate non-normal subgroups requires strong Fourier sampling inside the higher-dimensional irrep blocks and, in general, entangled multi-register measurements.

Theorem `thm_tqsv_nonabelian_hsp_delta27_and_2t_irrep_conjugacy` proves trace conjugacy invariance over any commutative ring, the Plancherel-Burnside identities $`9 \cdot 1^2 + 2 \cdot 3^2 = 27 = |\Delta(27)|`$ and $`3 \cdot 1^2 + 3 \cdot 2^2 + 1 \cdot 3^2 = 24 = |2T|`$, normality of the order-3 center $`Z(\Delta(27))`$, mutual orthogonality of the three conjugate projectors $`(3 \Pi_{H_i})(3 \Pi_{H_j}) = 0`$ ($`i \neq j`$) inside $`\rho_+`$ of $`\Delta(27)`$ alongside identical 1D character sums, and strict non-orthogonality ($`\cos^2 = 1 / 9`$) of the four conjugate order-3 tetrahedral axes in $`2T`$.

Gates `TQSV-3` and `TQSV-4` construct exact $`27 \times 27`$ ($`QFT_{\Delta(27)}`$, error $`1.22 \times 10^{-15}`$) and $`24 \times 24`$ ($`QFT_{2T}`$, error $`1.86 \times 10^{-15}`$) unitaries, enumerate all 19 subgroups of $`\Delta(27)`$ (7 normal, 12 non-normal order-3 partitioned into four conjugacy classes forming the four Mutually Unbiased Bases of $`\mathbb{C}^3`$) and all 15 subgroups of $`2T`$ (4 normal, 4 conjugate $`C_3`$, 3 conjugate $`C_4`$, 4 conjugate $`C_6`$, zero order-12 subgroups), and compute exact single-register versus two-register entangled Pretty-Good Measurement (PGM) success probabilities:

| Group and Subgroup Family | Conjugacy Class Size | Weak Fourier Separation | 1-Register PGM Success | 2-Register Entangled PGM |
| --- | --- | --- | --- | --- |
| $`\Delta(27)`$ normal subgroups ($`\{e\}, Z, 4 \times M_9, \Delta(27)`$) | 7 singletons | Complete ($`L^1 > 0.1`$) | 1.000000 (distinct classes) | 1.000000 |
| $`\Delta(27)`$ single conjugate class $`\{\langle C\rangle, \langle\omega C\rangle, \langle\omega^2 C\rangle\}`$ | 3 (orthogonal in $`3_\pm`$) | Blind ($`TV = 0`$) | 0.777778 (`7 / 9`) | 0.925926 (`25 / 27`) |
| $`\Delta(27)`$ all non-normal order-3 subgroups (4 MUBs) | 12 ($`\vert \langle v\Vert w\rangle\vert ^2 = 1 / 3`$) | Blind within classes | 0.250000 (`1 / 4`) | 0.632716 |
| $`2T`$ conjugate order-3 subgroups $`C_3`$ | 4 ($`\cos^2 = 1 / 9`$ in 3) | Blind ($`TV = 0`$) | 0.562500 (`9 / 16`) | 0.850813 |
| $`2T`$ conjugate order-4 subgroups $`C_4`$ | 3 (orthogonal in 3) | Blind ($`TV = 0`$) | 0.666667 (`2 / 3`) | 0.833333 (`5 / 6`) |
| $`2T`$ conjugate order-6 subgroups $`C_6`$ | 4 ($`\cos^2 = 1 / 9`$ in 3) | Blind ($`TV = 0`$) | 0.625000 (`5 / 8`) | 0.854640 |

In both groups, single-register strong Fourier sampling cannot reach probability 1 on conjugate non-normal subgroups because nonzero probability lands in 1D irreps (blind to conjugacy) and, for $`2T`$ $`C_3`$/$`C_6`$ and all-12 $`\Delta(27)`$, the subgroup states are linearly dependent or mutually unbiased inside 3D irreps. Two-register entangled PGM strictly improves every non-normal class.

## Fault-Tolerant Ternary Bucket-Brigade qRAM on $`\{3,4,3,4\}`$ Trees

In $`\{3,4,3,4\}`$, `Vibe.CuspGrowth.thm_cusp_layer_stabilizer_exact` certifies that each 24-cell splits into 6 lateral cusp-layer facets and 18 downward cusp facets. A depth-$`D`$ full ternary routing tree holds $`N = 3^D`$ memory leaves and $`R(D) = (3^D - 1) / 2`$ internal routers, embedding into the downward cusp shells with multiplicity $`18^D / 3^D = 6^D`$. Each ternary router holds four orthogonal states $`\{|W\rangle, |0\rangle, |1\rangle, |2\rangle\}`$ (encoded in 2 logical qutrits).

During a superposition query $`\sum_i \alpha_i |i\rangle |0\rangle`$, sequential route-in activates $`D`$ routers along each basis branch $`i`$, memory read maps $`|b\rangle \mapsto |(b + m_i) mod 3\rangle`$, and reverse uncomputation returns every router to $`|W\rangle`$ in $`T(D) = 2 D + 1`$ steps. Under an orthogonal or erasure branch-fault model (where each router survives $`T(D)`$ steps error-free with independent probability $`r = (1 - p)^{2 D + 1}`$ and any faulty router maps its descendant query branches into orthogonal error states), the surviving-branch fraction $`g_D = |G_D| / 3^D`$ determines query fidelity $`E[g_D^2] = q_D(r)`$ through the exact second-moment recurrence

$`q_0(r) = 1, q_{D+1}(r) = (r / 3) q_D(r) + (2 r / 3) (r^D)^2`$

matching the Hann et al. (2021) bucket-brigade query-fidelity bound. Theorem `thm_tqsv_ternary_bucket_brigade_qram_active_and_infidelity_bound` proves $`2 R(D) + 1 = 3^D`$, $`18^D = 6^D \cdot 3^D`$, $`D \le R(D)`$ with $`3^{D - 1} \le R(D)`$ ($`D \ge 1`$), $`(r^D)^2 \le q_D(r) \le 1`$, and the universal polylogarithmic infidelity ceiling

$`1 - q_D((1 - p)^{2 D + 1}) \le 2 D (2 D + 1) p = O(p log_3^2 N)`$

for all $`D : \mathbb{N}`$ and $`p \in [0, 1]`$. Under worst-case coherent phase-flip faults (where every faulty branch picks up an adversarial $`-1`$ phase, giving branch overlap $`2 g_D - 1`$ instead of $`g_D`$), the infidelity ceiling carries an explicit factor-2 coefficient $`1 - F_{\mathrm{coh}} \le 4 D (2 D + 1) p`$, preserving the identical $`O(p log_3^2 N)`$ scaling.

Gate `TQSV-5` executes full dense unitary simulations at $`D = 1`$ (dimension 36) and $`D = 2`$ (dimension 6,912), verifying output fidelity 1.00000000000000 and post-uncomputation router entanglement entropy $`S_{\mathrm{vN}} = 9.61 \times 10^{-16}`$ bits. Omitting reverse uncomputation (mutant $`M7_{\mathrm{QRAM},\mathrm{OMIT},\mathrm{UNCOMPUTATION}}`$) raises router entanglement above 2.0 bits and collapses address-bus fidelity below 0.25. Full-subset Kraus enumeration over all $`2^{R(D)}`$ fault patterns at $`D = 1, 2`$ under the orthogonal branch-fault model matches $`q_D(r)`$ to $`2.22 \times 10^{-16}`$. At $`D = 5`$ ($`N = 243`$, $`R = 121`$, $`T = 11`$, $`p = 10^{-4}`$), ternary bucket-brigade infidelity is $`9.313 \times 10^{-3}`$ ($`\max (1 - F) / (p D^2) = 3.805`$) compared with $`1.246 \times 10^{-1}`$ ($`13.4\times`$ larger) for naive fanout control, widening at $`D = 8`$ ($`N = 6{,}561`$) to $`< 0.03`$ versus $`> 0.99`$.

Encoding each 2-qutrit router in the $`W(F_4)`$-covariant holographic code $`[[24, 1, 8]]_3`$ (48 physical qutrits per router) activates `48 D` physical qutrits along each computational-basis query path (240 active physical qutrits at $`D = 5`$), while the full stored tree still requires $`24 (3^D - 1)`$ physical qutrits (5,808 at $`D = 5`$). Bucket-brigade qRAM reduces active per-query error and gate volume from $`O(N)`$ to $`O(log_3^2 N)`$ without eliminating $`O(N)`$ total spatial memory hardware.

## Formal Verification and Open Boundaries

All four headline theorems in `code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean` carry explicit scope and non-claim headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes. Gate `TQSV-7` kills `8 / 8` live perturbed-computation mutants ($`M1_{\mathrm{QSVT},\mathrm{UNNORMALIZED},\mathrm{WALK}}`$, $`M2_{\mathrm{QSVT},\mathrm{WRONG},\mathrm{CHEB},\mathrm{SIGN}}`$, $`M3_{\mathrm{QFT3},\mathrm{CORRUPTED},\mathrm{PHASE}}`$, $`M4_{\mathrm{QFT},\mathrm{CORRUPTED},\mathrm{NORMALIZATION}}`$, $`M5_{\mathrm{HSP},\mathrm{BROKEN},\mathrm{IRREP},\mathrm{ORTHOGONALITY}}`$, $`M6_{\mathrm{HSP},\mathrm{CORRUPTED},\mathrm{SUBGROUP},\mathrm{CLOSURE}}`$, $`M7_{\mathrm{QRAM},\mathrm{OMIT},\mathrm{UNCOMPUTATION}}`$, $`M8_{\mathrm{QRAM},\mathrm{FANOUT},\mathrm{DECOHERENCE}}`$) via `assertMutantRejected` against the exact positive gate predicates.

| Public Headline Theorem (`Vibe.TernaryQSVTAndHyperbolicQuantumAlgos`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_tqsv_block_encoding_chebyshev_contraction_and_parity` | Universal $`T_n(\cos \theta) = \cos(n \theta)`$, $`\Vert T_n(x)\Vert \le 1`$, parity, orthogonal walk-block $`(W(\theta)^n)_{0,0} = T_n(\cos \theta)`$, and 24-regular $`L^\infty`$ contraction | Remains inside `BQP` and obeys the $`\Omega(\kappa)`$ linear-solver lower bound |
| `thm_tqsv_exact_qft3_ninth_unitarity_and_period_orthogonality` | Exact $`\mathbb{Z}[\zeta_9]`$ character orthogonality, $`F_3^H F_3 = 3 I_3`$, $`F_9^H F_9 = 9 I_9`$, and $`3^k \mid 3^m`$ versus $`\neg (3^k \mid 2^n)`$ | Eliminates spectral leakage for $`3^k`$-periodic states without changing asymptotic `BQP` scaling |
| `thm_tqsv_nonabelian_hsp_delta27_and_2t_irrep_conjugacy` | Universal trace conjugacy blindness, Plancherel sums, $`\Delta(27)`$ normal center versus orthogonal conjugate projectors, and $`2T`$ $`\cos^2 = 1 / 9`$ tetrahedral non-orthogonality | General non-Abelian HSP (such as dihedral or symmetric groups) remains open |
| `thm_tqsv_ternary_bucket_brigade_qram_active_and_infidelity_bound` | Universal $`2 R(D) + 1 = 3^D`$, $`18^D = 6^D \cdot 3^D`$, $`q_D(r) \ge r^{2 D}`$, $`1 - q_D((1 - p)^{2 D + 1}) \le 2 D (2 D + 1) p`$, and $`[[24, 1, 8]]_3`$ active versus total qutrit counts | Total stored physical hardware remains $`O(N)`$ and circuit-level $`[[24, 1, 8]]_3`$ qRAM decoder thresholds are not proved |
