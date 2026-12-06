# Ternary QSVT and Hyperbolic Quantum Algorithms

Three native algebraic and geometric primitives of the discrete ternary quantum cellular automaton on `{3,4,3,4}` and flat 4D `D₄` support distinct quantum algorithmic routines without leaving standard `BQP` complexity bounds. First, the 24-port shift operator `S` yields an exact unitary block-encoding of the normalized adjacency matrix `A / 24` for Quantum Singular Value Transformation (QSVT) and Quantum Signal Processing (QSP). Second, the cyclotomic ring `ℤ[ζ₉][1/3]` hosts exact base-3 Quantum Fourier Transforms (`QFT₃` and `QFT₉`) and exact non-Abelian Fourier sampling over `Δ(27)` and `2T = SL(2, 3)`. Third, the 18 downward cusp facets of `{3,4,3,4}` embed full ternary bucket-brigade qRAM trees with `O(p log₃² N)` query infidelity under local router noise.

Every numerical claim in this note is backed by seven deterministic verification gates and eight perturbed-computation negative-control mutants in `test/verify/ternary-qsvt-and-hyperbolic-quantum-algos.ts`, paired with four machine-checked Lean `4.35.0` theorems in `code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean`.

## Qutrit QSVT and QSP on 24-Port Operators

A unitary block-encoding places a Hermitian operator `H` with `‖H‖₂ ≤ 1` in the top-left ancilla block `⟨0| U_H |0⟩ = H` of a larger unitary `U_H`. On any 24-regular graph with antipodal port map `opp`, the 24-port shift `S |v, p⟩ = |next(v, p), opp(p)⟩` is a unitary involution (`S² = I`). Conjugating `S` by a 24-port Householder state-preparation unitary `PREP` satisfying `PREP |0⟩ = (1 / √24) ∑_p |p⟩` defines the exact block-encoding

`U_A = (PREP† ⊗ I_N) · S · (PREP ⊗ I_N)`

with `U_A† U_A = I`, `U_A² = I`, and `(⟨0| ⊗ I_N) U_A (|0⟩ ⊗ I_N) = A / 24`. Composing `U_A` with the ancilla reflection `Π = (2 |0⟩⟨0| − I₂₄) ⊗ I_N` produces the walk operator `W = Π · U_A`. On every two-dimensional invariant Krylov plane spanned by `|0, λ⟩` and its orthogonal complement with `λ = cos θ`, `W` acts as an exact rotation by `θ`, so `(⟨0| ⊗ I_N) W^k (|0⟩ ⊗ I_N) = T_k(A / 24)` for every integer `k ≥ 0`. Theorem `thm_tqsv_block_encoding_chebyshev_contraction_and_parity` proves `T_n(cos θ) = cos(n θ)`, `|T_n(x)| ≤ 1` on `|x| ≤ 1`, parity `T_n(−x) = (−1)ⁿ T_n(x)`, orthogonal walk-block powers `(W(θ)ⁿ)_{0,0} = T_n(cos θ)`, and the `L^∞` contraction bound `‖(A / 24) v‖_∞ ≤ ‖v‖_∞` for every finite 24-regular non-negative adjacency matrix.

Gate `TQSV-1` executes this 24-port block-encoding directly on both the flat 4D `D₄` torus `T⁴_{D₄}(4)` (`N = 128`, port dimension `3,072`) and the hyperbolic `{3,4,3,4}` congruence quotient `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` (`N = 640`, port dimension `15,360`, spectral gap `Δ = 0.50`).

| QSVT Task on `A / 24` | Operator and Parameters | Polynomial Degree `d` | Verified Error or Fidelity |
| --- | --- | --- | --- |
| Block-encoding `(⟨0\| U_A \|0⟩) v` | `T⁴_{D₄}(4)` (`N = 128`) and `M₆₄₀` (`N = 640`) | `1` | `2.53 × 10⁻¹⁶` and `3.35 × 10⁻¹⁶` |
| Time evolution `e^{−i (A/24) t}` | Jacobi-Anger expansion at `t = 3.0` on `M₆₄₀` | `20` | `1.45 × 10⁻¹⁵` (`< 10⁻¹⁰` by `d = 16`) |
| Single-ancilla QSP phase synthesis | Symmetric phases for `0.5 cos(1.5 x)` on `[−1, 1]` | `10` | `6.35 × 10⁻¹¹` max error |
| Positive-definite inversion `(A/24 + μ I)⁻¹ b` | `M₆₄₀` sweep over `κ ∈ {3, 5, 11, 21, 51}` | `O(√κ log(1/ε))` | Max residual `2.57 × 10⁻¹²` |
| Indefinite inversion `((A/24 − 0.75 I) / 1.75)⁻¹ b` | `M₆₄₀` gap-centered (`κ = 7`, eigenvalues `+1/7` and `[−1, −1/7]`) | `d_Z = 105` (`211` queries to `H_indef`, `O(κ log(1/ε))`) | Residual `1.19 × 10⁻¹³` |
| Spectral top and ground projection | Dolph-Chebyshev filter on `M₆₄₀` (`Δ = 0.50`) | `16` | Fidelity `1.00000000` (both `λ = ±1`) |

Encoding `n` ternary data registers natively uses `3ⁿ` basis states (`0%` unphysical space), whereas naive two-qubit per-register padding uses `4ⁿ` states (`(4 / 3)ⁿ` overhead, `31.57×` at `n = 12`), and block-compressed binary encoding uses `2^{⌈n log₂ 3⌉}` states (`< 2×` constant overhead at the cost of non-local cross-register gates). For the 24-port ancilla itself, `3` qutrits (`27` states) leave `11.1%` spare capacity compared with `5` qubits (`32` states, `25.0%` spare capacity). None of these workspace savings alter `BQP` or bypass the general `Ω(κ)` linear-solver lower bound.

## Exact Base-3 Quantum Fourier Transform over `ℤ[ζ₉][1/3]`

On `m` qutrits (`N = 3ᵐ`), the base-3 Quantum Fourier Transform has matrix entries `(F_{3ᵐ})_{j,k} = 3^{−m/2} exp(2 π i j k / 3ᵐ)`. For `m = 1`, the scaled phase factor `−i / √3 = −(2 ω + 1) / 3` (`ω = ζ₉³`) places `(−i) F₃` strictly inside `ℤ[ζ₉][1/3]`. For `m = 2`, the normalization `1 / √9 = 1 / 3` is rational, so `F₉ = (1 / 3) [ζ₉^{j k}]` is unitary in `ℤ[ζ₉][1/3]` with zero irrational prefactors. Theorem `thm_tqsv_exact_qft3_ninth_unitarity_and_period_orthogonality` proves `ζ₉³ = ω`, exact base-3 and base-9 character orthogonality over `ℤ[ζ₉]`, exact matrix unitarity `F₃ᴴ F₃ = 3 I₃` and `F₉ᴴ F₉ = 9 I₉`, and the divisibility separation `3ᵏ ∣ 3ᵐ` (`k ≤ m`) versus `¬ (3ᵏ ∣ 2ⁿ)` (`k ≥ 1`).

Gate `TQSV-2` verifies exact BigInt `ℤ[ζ₉][1/3]` unitarity of `(−i) F₃` and `F₉` with zero floating-point error, confirms `‖QFT₂₇† QFT₂₇ − I‖_F = 2.57 × 10⁻¹⁵` and `‖QFT₈₁† QFT₈₁ − I‖_F = 5.59 × 10⁻¹⁵`, and compares period extraction on periodic states `|ψ_r⟩`:

| Transform Register | Period `r` | Off-Peak Spectral Leakage | Exact Mechanism |
| --- | --- | --- | --- |
| Ternary `QFT₂₇` (`3³`) | `3` | `0.00%` (`< 10⁻¹⁵`) | `3 ∣ 27`, exact constructive peaks on `{0, 9, 18}` |
| Ternary `QFT₈₁` (`3⁴`) | `9` | `0.00%` (`< 10⁻¹⁵`) | `9 ∣ 81`, exact constructive peaks on `9 ℤ` |
| Binary `QFT₃₂` (`2⁵`) | `3` | `19.63%` | `3 ∤ 32`, Dirichlet-kernel side lobes |
| Binary `QFT₆₄` (`2⁶`) | `9` | `22.78%` | `9 ∤ 64`, Dirichlet-kernel side lobes |

Binary `QFT_{2ⁿ}` still recovers `r = 3ᵏ` in `O(1)` repetitions through continued-fraction post-processing (with per-shot success at least `4 / π² ≈ 40.5%`). Native base-3 `QFT_{3ᵐ}` eliminates spectral leakage on `3ᵏ`-periodic states rather than changing asymptotic `BQP` complexity.

## Non-Abelian Hidden Subgroup Fourier Sampling over `Δ(27)` and `2T`

For a finite group `G` and hidden subgroup `H ≤ G`, discarding the oracle register produces the coset state `ρ_H = (1 / |G|) ∑_{g ∈ G} |g H⟩⟨g H|`. Applying the non-Abelian Fourier transform `QFT_G` block-diagonalizes `ρ_H` into irreducible representations `ρ ∈ Ĝ`, with weak Fourier sampling probability `p_H(ρ) = (d_ρ |H| / |G|) Tr(Π_H^{(ρ)})` where `Π_H^{(ρ)} = (1 / |H|) ∑_{h ∈ H} ρ(h)` is the `H`-invariant projector. Because `Tr(U A U⁻¹) = Tr(A)` for every invertible `U`, weak Fourier sampling gives identical probabilities for conjugate subgroups `H` and `g H g⁻¹` (`‖p_H − p_{g H g⁻¹}‖₁ = 0`). Distinguishing conjugate non-normal subgroups requires strong Fourier sampling inside the higher-dimensional irrep blocks and, in general, entangled multi-register measurements.

Theorem `thm_tqsv_nonabelian_hsp_delta27_and_2t_irrep_conjugacy` proves trace conjugacy invariance over any commutative ring, the Plancherel-Burnside identities `9 · 1² + 2 · 3² = 27 = |Δ(27)|` and `3 · 1² + 3 · 2² + 1 · 3² = 24 = |2T|`, normality of the order-3 center `Z(Δ(27))`, mutual orthogonality of the three conjugate projectors `(3 Π_{H_i})(3 Π_{H_j}) = 0` (`i ≠ j`) inside `ρ_+` of `Δ(27)` alongside identical 1D character sums, and strict non-orthogonality (`cos² = 1 / 9`) of the four conjugate order-3 tetrahedral axes in `2T`.

Gates `TQSV-3` and `TQSV-4` construct exact `27 × 27` (`QFT_{Δ(27)}`, error `1.22 × 10⁻¹⁵`) and `24 × 24` (`QFT_{2T}`, error `1.86 × 10⁻¹⁵`) unitaries, enumerate all `19` subgroups of `Δ(27)` (`7` normal, `12` non-normal order-3 partitioned into four conjugacy classes forming the four Mutually Unbiased Bases of `ℂ³`) and all `15` subgroups of `2T` (`4` normal, `4` conjugate `C₃`, `3` conjugate `C₄`, `4` conjugate `C₆`, zero order-12 subgroups), and compute exact single-register versus two-register entangled Pretty-Good Measurement (PGM) success probabilities:

| Group and Subgroup Family | Conjugacy Class Size | Weak Fourier Separation | 1-Register PGM Success | 2-Register Entangled PGM |
| --- | --- | --- | --- | --- |
| `Δ(27)` normal subgroups (`{e}, Z, 4 × M₉, Δ(27)`) | `7` singletons | Complete (`L¹ > 0.1`) | `1.000000` (distinct classes) | `1.000000` |
| `Δ(27)` single conjugate class `{⟨C⟩, ⟨ω C⟩, ⟨ω² C⟩}` | `3` (orthogonal in `3_±`) | Blind (`TV = 0`) | `0.777778` (`7 / 9`) | `0.925926` (`25 / 27`) |
| `Δ(27)` all non-normal order-3 subgroups (4 MUBs) | `12` (`|⟨v\|w⟩|² = 1 / 3`) | Blind within classes | `0.250000` (`1 / 4`) | `0.632716` |
| `2T` conjugate order-3 subgroups `C₃` | `4` (`cos² = 1 / 9` in `3`) | Blind (`TV = 0`) | `0.562500` (`9 / 16`) | `0.850813` |
| `2T` conjugate order-4 subgroups `C₄` | `3` (orthogonal in `3`) | Blind (`TV = 0`) | `0.666667` (`2 / 3`) | `0.833333` (`5 / 6`) |
| `2T` conjugate order-6 subgroups `C₆` | `4` (`cos² = 1 / 9` in `3`) | Blind (`TV = 0`) | `0.625000` (`5 / 8`) | `0.854640` |

In both groups, single-register strong Fourier sampling cannot reach probability `1` on conjugate non-normal subgroups because nonzero probability lands in 1D irreps (blind to conjugacy) and, for `2T` `C₃`/`C₆` and all-12 `Δ(27)`, the subgroup states are linearly dependent or mutually unbiased inside 3D irreps. Two-register entangled PGM strictly improves every non-normal class.

## Fault-Tolerant Ternary Bucket-Brigade qRAM on `{3,4,3,4}` Trees

In `{3,4,3,4}`, `Vibe.CuspGrowth.thm_cusp_layer_stabilizer_exact` certifies that each 24-cell splits into `6` lateral cusp-layer facets and `18` downward cusp facets. A depth-`D` full ternary routing tree holds `N = 3ᴰ` memory leaves and `R(D) = (3ᴰ − 1) / 2` internal routers, embedding into the downward cusp shells with multiplicity `18ᴰ / 3ᴰ = 6ᴰ`. Each ternary router holds four orthogonal states `{|W⟩, |0⟩, |1⟩, |2⟩}` (encoded in `2` logical qutrits).

During a superposition query `∑_i α_i |i⟩ |0⟩`, sequential route-in activates `D` routers along each basis branch `i`, memory read maps `|b⟩ ↦ |(b + m_i) mod 3⟩`, and reverse uncomputation returns every router to `|W⟩` in `T(D) = 2 D + 1` steps. Under an orthogonal or erasure branch-fault model (where each router survives `T(D)` steps error-free with independent probability `r = (1 − p)^{2 D + 1}` and any faulty router maps its descendant query branches into orthogonal error states), the surviving-branch fraction `g_D = |G_D| / 3ᴰ` determines query fidelity `E[g_D²] = q_D(r)` through the exact second-moment recurrence

`q_0(r) = 1,   q_{D+1}(r) = (r / 3) q_D(r) + (2 r / 3) (rᴰ)²`

matching the Hann et al. (2021) bucket-brigade query-fidelity bound. Theorem `thm_tqsv_ternary_bucket_brigade_qram_active_and_infidelity_bound` proves `2 R(D) + 1 = 3ᴰ`, `18ᴰ = 6ᴰ · 3ᴰ`, `D ≤ R(D)` with `3^{D − 1} ≤ R(D)` (`D ≥ 1`), `(rᴰ)² ≤ q_D(r) ≤ 1`, and the universal polylogarithmic infidelity ceiling

`1 − q_D((1 − p)^{2 D + 1}) ≤ 2 D (2 D + 1) p = O(p log₃² N)`

for all `D : ℕ` and `p ∈ [0, 1]`. Under worst-case coherent phase-flip faults (where every faulty branch picks up an adversarial `−1` phase, giving branch overlap `2 g_D − 1` instead of `g_D`), the infidelity ceiling carries an explicit factor-`2` coefficient `1 − F_coh ≤ 4 D (2 D + 1) p`, preserving the identical `O(p log₃² N)` scaling.

Gate `TQSV-5` executes full dense unitary simulations at `D = 1` (dimension `36`) and `D = 2` (dimension `6,912`), verifying output fidelity `1.00000000000000` and post-uncomputation router entanglement entropy `S_vN = 9.61 × 10⁻¹⁶` bits. Omitting reverse uncomputation (mutant `M7_QRAM_OMIT_UNCOMPUTATION`) raises router entanglement above `2.0` bits and collapses address-bus fidelity below `0.25`. Full-subset Kraus enumeration over all `2^{R(D)}` fault patterns at `D = 1, 2` under the orthogonal branch-fault model matches `q_D(r)` to `2.22 × 10⁻¹⁶`. At `D = 5` (`N = 243`, `R = 121`, `T = 11`, `p = 10⁻⁴`), ternary bucket-brigade infidelity is `9.313 × 10⁻³` (`max (1 − F) / (p D²) = 3.805`) compared with `1.246 × 10⁻¹` (`13.4×` larger) for naive fanout control, widening at `D = 8` (`N = 6,561`) to `< 0.03` versus `> 0.99`.

Encoding each 2-qutrit router in the `W(F₄)`-covariant holographic code `[[24, 1, 8]]₃` (`48` physical qutrits per router) activates `48 D` physical qutrits along each computational-basis query path (`240` active physical qutrits at `D = 5`), while the full stored tree still requires `24 (3ᴰ − 1)` physical qutrits (`5,808` at `D = 5`). Bucket-brigade qRAM reduces active per-query error and gate volume from `O(N)` to `O(log₃² N)` without eliminating `O(N)` total spatial memory hardware.

## Formal Verification and Open Boundaries

All four headline theorems in `code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean` carry explicit scope and non-claim headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes. Gate `TQSV-7` kills `8 / 8` live perturbed-computation mutants (`M1_QSVT_UNNORMALIZED_WALK`, `M2_QSVT_WRONG_CHEB_SIGN`, `M3_QFT3_CORRUPTED_PHASE`, `M4_QFT_CORRUPTED_NORMALIZATION`, `M5_HSP_BROKEN_IRREP_ORTHOGONALITY`, `M6_HSP_CORRUPTED_SUBGROUP_CLOSURE`, `M7_QRAM_OMIT_UNCOMPUTATION`, `M8_QRAM_FANOUT_DECOHERENCE`) via `assertMutantRejected` against the exact positive gate predicates.

| Public Headline Theorem (`Vibe.TernaryQSVTAndHyperbolicQuantumAlgos`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_tqsv_block_encoding_chebyshev_contraction_and_parity` | Universal `T_n(cos θ) = cos(n θ)`, `\|T_n(x)\| ≤ 1`, parity, orthogonal walk-block `(W(θ)ⁿ)_{0,0} = T_n(cos θ)`, and 24-regular `L^∞` contraction | Remains inside `BQP` and obeys the `Ω(κ)` linear-solver lower bound |
| `thm_tqsv_exact_qft3_ninth_unitarity_and_period_orthogonality` | Exact `ℤ[ζ₉]` character orthogonality, `F₃ᴴ F₃ = 3 I₃`, `F₉ᴴ F₉ = 9 I₉`, and `3ᵏ ∣ 3ᵐ` versus `¬ (3ᵏ ∣ 2ⁿ)` | Eliminates spectral leakage for `3ᵏ`-periodic states without changing asymptotic `BQP` scaling |
| `thm_tqsv_nonabelian_hsp_delta27_and_2t_irrep_conjugacy` | Universal trace conjugacy blindness, Plancherel sums, `Δ(27)` normal center versus orthogonal conjugate projectors, and `2T` `cos² = 1 / 9` tetrahedral non-orthogonality | General non-Abelian HSP (such as dihedral or symmetric groups) remains open |
| `thm_tqsv_ternary_bucket_brigade_qram_active_and_infidelity_bound` | Universal `2 R(D) + 1 = 3ᴰ`, `18ᴰ = 6ᴰ · 3ᴰ`, `q_D(r) ≥ r^{2 D}`, `1 − q_D((1 − p)^{2 D + 1}) ≤ 2 D (2 D + 1) p`, and `[[24, 1, 8]]₃` active versus total qutrit counts | Total stored physical hardware remains `O(N)` and circuit-level `[[24, 1, 8]]₃` qRAM decoder thresholds are not proved |
