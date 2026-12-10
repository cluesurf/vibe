# Machine-Checked Uniqueness Classification of `U_*`

## Overview

This note records the exact mathematical classification of local `W(F₄)^+`-covariant 24-port quantum cellular automaton (QCA) coins, two-body scattering operators, palindromic layer splittings, minimal spinor-and-color link extensions, and cyclotomic coefficient rings for the canonical beat `U` and its minimal link-bearing extension `U_*`.

The classification separates what symmetry and locality alone force from what requires exact cyclotomic arithmetic and minimal-order selection. Symmetry and locality compress the 576-dimensional unitary group `U(24)` down to a low-dimensional continuous phase torus, never to zero parameters on their own. Finiteness arises from unit-modulus rigidity in `ℤ[ζ₉][1/6]`, and canonical selection of `D`, `C`, `M_pair`, `M_meet`, `K`, and `Φ_odd` arises from explicit minimal-order, `s`-wave preservation, identity-branch, and upper-half-plane orientation conditions.

## 1. Exact `W(F₄)^+` Commutant and 24-Port Coin Classification

The 24 roots of `D₄` (`(±1, ±1, 0, 0)` and coordinate permutations) carry the action of the Weyl group `W(F₄)` (order `1,152`) and its proper rotation subgroup `W(F₄)^+` (order `576`).

1. **Five-shell Bose-Mesner association scheme.** Direct orbit decomposition of all `24 × 24 = 576` ordered pairs `(r_i, r_j)` under `W(F₄)^+` yields exactly `5` orbits, coinciding 1-to-1 with the five inner-product shells `r_i · r_j ∈ {+2, +1, 0, −1, −2}` of cardinalities `(1, 8, 6, 8, 1)` summing to `24`.
2. **Multiplicity-free decomposition.** All five orbital adjacency matrices `{I, A_{+1}, A_0, A_{-1}, R}` are symmetric (`A_s^T = A_s`) and close under multiplication across all `25` basis pairs into a commutative `5`-dimensional algebra `End_{W(F₄)^+}(ℂ²⁴)`, with `A_{+1}^2 = 8 I + 3 A_{+1} + 4 A_0 + A_{-1}`. Commutativity of the commutant proves that `ℂ²⁴` decomposes multiplicity-free into `5` pairwise non-isomorphic irreps of `W(F₄)^+`, with exact `24 × 24` primitive idempotent orthogonality `(24 E_r)(24 E_s) = 24 δ_{rs} (24 E_r)`:

| Irrep | Dimension | Parity `R` | `I` | `A_{+1}` | `A_0` | `A_{-1}` | `R` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `V_1` (trivial / `s`-wave) | `1` | `+1` | `1` | `8` | `6` | `8` | `1` |
| `V_2` (3-frame contrast) | `2` | `+1` | `1` | `−4` | `6` | `−4` | `1` |
| `V_9` (quadrupole) | `9` | `+1` | `1` | `0` | `−2` | `0` | `1` |
| `V_4` (4-vector / dipole) | `4` | `−1` | `1` | `4` | `0` | `−4` | `−1` |
| `V_8` (octupole) | `8` | `−1` | `1` | `−2` | `0` | `2` | `−1` |

3. **Unitary coin torus and automatic `T`-symmetry.** Every `W(F₄)^+`-covariant unitary 24-port coin has the form `M(λ) = ∑_r λ_r E_r` with `|λ_r| = 1`, forming an exact `5`-torus `U(1)^5` (`4` relative phases modulo overall global phase). Because every basis matrix is symmetric and commutes with antipodal reversal `R`, the time-reversal condition `R M R = M^T` holds automatically on the entire `U(1)^5` torus.
4. **Real orthogonal coins and half-coin `D` rigidity.** Restricting to real orthogonal coins forces `λ_r ∈ {+1, −1}`, yielding exactly `2^5 = 32` real coins (`16` modulo global sign), including the 24-port Grover diffusion coin `C_Grover24 = (1/12) J_{24} − I_{24}` with eigenvalues `(+1, −1, −1, −1, −1)`. Every square root of `C_Grover24` in the commutant has `±i` eigenvalues (`32` roots total, requiring `m = 4`, absent from `ℤ[ζ₉][1/6]`). Restricting instead to antipodal-line-local coins `span{I, R}` (`dim = 2`, `λ_1 = λ_2 = λ_9 = λ_+`, `λ_4 = λ_8 = λ_-`) puts the order-3 coin `C = ((1+ω)/2) I + ((1−ω)/2) R` (`|C_diag|^2 = 1/4`, `|C_off|^2 = 3/4`, `C^3 = I`) and its order-6 half-coin `D = ((2+ω)/2) I + (−ω/2) R` (`|D_diag|^2 = 3/4`, `|D_off|^2 = 1/4`, `D^2 = C`, `D^6 = I`) at `(λ_+, λ_-) = (1, ω)` and `(1, ζ₆)`. Across `span{I, R}`, `C` has exactly `4` square roots `(±1, ±ζ₆)`, and imposing `s`-wave preservation (`λ_+ = 1`) together with identity-branch dominance (`|D_diag|^2 > |D_off|^2`) selects `D` uniquely.

## 2. Cyclotomic Conductor Census over `ℤ[ζ_m][1/6]`

Because all five primitive idempotents `E_r` have denominators dividing `24 = 2^3 · 3`, every `E_r` lies in `M_{24}(ℤ[1/6])`. Whether `|λ| = 1` in `ℤ[ζ_m][1/6]` collapses to finite roots of unity depends on prime splitting above `2` and `3` in `ℚ(ζ_m)`:

| `m` | `φ(m)` | `|μ(ℚ(ζ_m))|` | `g_2` | `g_3` | `[1/6]` Unit-Rigid | `ω, ζ₆` | Chiral `Φ_odd` | `ζ₉, T_3` | Full `24`-Port Coins (`mod global`) | Line-Local (`mod global`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | `1` | `2` | `1` | `1` | Yes | No | No | No | `32` (`16`) | `4` (`2`) |
| `2` | `1` | `2` | `1` | `1` | Yes | No | No | No | `32` (`16`) | `4` (`2`) |
| `3` | `2` | `6` | `1` | `1` | Yes | Yes | Yes | No | `7,776` (`1,296`) | `36` (`6`) |
| `4` | `2` | `4` | `1` | `1` | Yes | No | Yes | No | `1,024` (`256`) | `16` (`4`) |
| `6` | `2` | `6` | `1` | `1` | Yes | Yes | Yes | No | `7,776` (`1,296`) | `36` (`6`) |
| `8` | `4` | `8` | `1` | `2` | **No** | No | Yes | No | Infinite | Infinite |
| `9` | `6` | `18` | `1` | `1` | **Yes** | **Yes** | **Yes** | **Yes** | `1,889,568` (`104,976`) | `324` (`18`) |
| `12` | `4` | `12` | `1` | `1` | Yes | Yes | Yes | No | `248,832` (`20,736`) | `144` (`12`) |

At `m = 8`, the rational prime `3` splits into two conjugate primes (`3 = (1 + i√2)(1 − i√2)`, `g_3 = 2`), producing the infinite-order unit-modulus element `α = (−1 + 2i√2)/3 ∈ ℤ[ζ₈][1/6]` (`|α|^2 = 1`, `2 Re(α)^2 = 2/9 ∉ {0, 1, 2}`). At `m = 9`, `2` is completely inert (`ord_9(2) = 6 = φ(9)`, `g_2 = 1`) and `3` is totally ramified (`g_3 = 1`), guaranteeing unit rigidity while containing `ω`, `ζ₆`, `ζ₉`, `ζ₁₈ = −ζ₉^5`, and the non-Clifford `SU(3)` gate `T_3 = diag(1, ζ₉, ζ₉^8)`.

## 3. Two-Body Scattering (`K`, `M_pair`, `M_meet`) and `k* = 4` Chiral Threshold

1. **12-line pair commutant.** Under `W(F₄)^+`, the `12 × 12` pairs of antipodal lines partition into `3` orbits of sizes `(1, 3, 8)` (self, same 4-line frame, cross-frame), decomposing `ℂ¹² = V_1 ⊕ V_2 ⊕ V_9` (`dim End_{W(F₄)^+}(ℂ¹²) = 3`, unitary torus `U(1)^3`, `2` relative phases). Requiring isotropic 12-line hopping and transverse fixation (`ν_2 = ν_9 = 1`) yields the 1-parameter family `M_pair(u) = I_{12} + ((u − 1)/12) J_{12}`, which collapses to `18` discrete operators in `ℤ[ζ₉][1/6]` (`6` primitive order-18 roots, including `u = ζ₁₈`).
2. **Exact two-body commutativity.** On the complete 192-dimensional two-body antipodal Hilbert space (`12` lines × `16` tone/role assignments), `[K, M_pair] = [K, M_meet] = [M_pair, M_meet] = 0` holds identically, while `K` has `4` line-local `C/T`-invariant involutions (`±I, ±X`, `2` non-trivial `±X`).
3. **Exhaustive `k = 1..4` chiral orbit census under `W(F₄) × ℤ₂^C` (`2,304` elements):**

| Occupied Ports `k` | Total Configs `C(24, k) 2^k` | Total Orbits | Achiral Orbits | Chiral Orbits | Chiral Configs |
| --- | --- | --- | --- | --- | --- |
| `1` | `48` | `1` | `1` | `0` | `0` |
| `2` | `1,104` | `8` | `8` | `0` | `0` |
| `3` | `16,192` | `29` | `29` | `0` | `0` |
| `4` | `170,016` | `180` | `160` | `20` | `39,168` |

Thus `k* = 4` is forced directly by the `D₄` root geometry rather than chosen as an arbitrary threshold.

## 4. Palindromic Layer Ordering and Minimal Link Extensions (`U_*`)

1. **Palindromic Strang splitting.** Because `M_meet, M_pair, K` are symmetric, unitary, and pairwise commuting, `B = M_meet M_pair K` is symmetric and unitary, and the 7-layer local palindromic block `P = Φ_odd D B D Φ_odd` (forming the 8-layer beat `U = S ∘ P` together with the antipodal shift `S`) satisfies `P^T = P`, `P† P = I`, and `R P R = P^T`, guaranteeing exact `T` and `CPT` invariance. Breaking the palindrome destroys `P^T = P`, and balanced Strang splitting `e^{aX/2} e^{aY} e^{aX/2}` reduces local BCH error from `O(a²)` (empirical slope `1.9999`) to `O(a³)` (empirical slope `2.9999`).
2. **Link-group classification across eight candidates:**

| Group | Ambient | Order | Spinor `−I_2` | `W(F₄)` Covariant | Avoids Low-Order Bulk Freezing | Exact in `ℤ[ζ₉][1/6]` |
| --- | --- | --- | --- | --- | --- | --- |
| `ℤ_2` | `Z(SU(2))` | `2` | Yes | Yes | No | Yes |
| `ℤ_3` | `Z(SU(3))` | `3` | No | Yes | No | Yes |
| `Q_8` | `SU(2)` | `8` | Yes | No (`3 ∤ 4`) | No | No (`ℚ(i)`) |
| `2T = SL(2, 3)` | `SU(2)` | `24` | Yes | Yes (dual 24-cell) | No (finite) | `Z(2T)=ℤ_2` yes, Pauli `ℚ(i)` |
| `2O` | `SU(2)` | `48` | Yes | Yes | No (finite) | No (`ℚ(ζ₈)`) |
| `2I = SL(2, 5)` | `SU(2)` | `120` | Yes | No (`5 ∤ 1152`) | High `β_f` | No (`ℚ(ζ₅, i)`) |
| `Δ(27)` | `SU(3)` | `27` | No | Yes | No (finite) | Yes (`ℚ(ω)`) |
| `W_2 × ℤ_2` | `SU(3) × Z(SU(2))` | Infinite `× 2` | Yes | Yes | **Yes** (`W_2` dense in `SU(3)`) | **Yes** (`ℚ(ζ₉)`) |

`2T = SL(2, 3)` is the unique minimal binary polyhedral spinor cover with 3-fold symmetry, closed under exact Hamilton quaternion multiplication on its `24` Hurwitz units (with central `−I_2` and order-6 element `(1 + i + j + k)/2` whose cube is `−I_2`), and its `24` elements coincide geometrically with the vertices of the dual 24-cell (shell spectrum `(1, 8, 6, 8, 1)`). In `SU(3)`, `W_2 = ⟨X_3, Z_3, V_H, T_3⟩` satisfies exact unitarity and `det = 1` over `ℤ[ζ₉][1/6]` with `Tr(V_H T_3)` carrying exact denominator `3`. Escaping algebraic integrality proves `W_2` has infinite order. Under `Ad(V_H)`, the subgroup `⟨X_3, Z_3, V_H⟩` splits `𝔰𝔲(3)` into two 4-dimensional subspaces `V_axes` and `V_diag` admitting no proper nonzero invariant Lie subalgebra, and `Ad(T_3)` couples `V_axes` to `V_diag` so `W_2` itself acts linearly irreducibly on `𝔰𝔲(3)`, yielding topological density in `SU(3)`.

## 5. Candid Moduli-Space Dimension Summary

| Constraint Stage | Surviving Space | Dimension / Cardinality |
| --- | --- | --- |
| Unrestricted 24-port unitary coin `U(24)` | Continuous Lie group | `dim = 576` |
| `W(F₄)^+`-covariant unitary + `T`-invariant coin | `U(1)^5` phase torus | `dim = 5` (`4` relative phases) |
| Line-local `s`-wave-normalized 1-particle coin | `U(1)` circle | `dim = 1` |
| Full `W(F₄)^+` 1+2+4-body family (single `χ_odd`, `K^2 = I`) | `(S^1)^8 × {±X}` | `dim = 8` (`4` coin + `2` `M_pair` + `1` `M_meet` + `1` `Φ_odd`) |
| Line-local coin + isotropic `M_pair` + `M_meet` + `Φ_odd` | `(S^1)^4` | `dim = 4` (`1 + 1 + 1 + 1`) |
| Impose unit-rigid `ℤ[ζ₉][1/6]` closure (`|μ_{18}| = 18`) | Finite discrete set `μ_{18}^4` | `104,976` discrete rules (`18^4`) |
| Impose exact minimal orders `(6, 18, 3, 6)` on `(λ_D, u_pair, λ_meet, λ_odd)` | Primitive-order product | `48` rules (`φ(6) · φ(18) · φ(3) · φ(6) = 2 × 6 × 2 × 2`) |
| Add `M_pair` identity-branch dominance (`Re(u_pair)` maximal, `ζ_{18}^{±1}`) | Independent sign tuples `(±, ±, ±, ±)` | `16` rules (`2^4`) |
| Quotient by global complex conjugation `conj` (order `2`) | Conjugate pairs | `8` classes (`16 / 2`) |
| Quotient by `⟨conj, P⟩` (order `4`, `P` flips only `λ_odd`) | Symmetry equivalence classes | `4` classes (`16 / 4`) |
| Impose coherent upper-half-plane orientation (`Im > 0` on all 4 sectors) | Canonical representative `(ζ₆, ζ₁₈, ω, ζ₆)` | `1` canonical `U` (exponents `[3, 1, 6, 3] mod 18`) |

Under the coupled-sector relation `λ_meet = λ_D^2`, the `16` independent sign tuples narrow directly to `8` coupled tuples, `4` conjugate pairs, `2` classes modulo `⟨conj, P⟩`, and `1` canonical representative under coherent `Im > 0` orientation. Symmetry and locality alone therefore do not select a zero-parameter rule. They reduce `U(24)` by a factor of `115.2×` to an explicit continuous phase torus, while finiteness and canonical selection follow transparently from `ℤ[ζ₉][1/6]` unit rigidity, minimal-order selection, identity-branch dominance, and coherent orientation.
