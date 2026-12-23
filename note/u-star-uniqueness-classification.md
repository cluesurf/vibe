# Machine-Checked Uniqueness Classification of $`U_*`$

## Overview

This note records the exact mathematical classification of local $`W(F_4)^+`$-covariant 24-port quantum cellular automaton (QCA) coins, two-body scattering operators, palindromic layer splittings, minimal spinor-and-color link extensions, and cyclotomic coefficient rings for the canonical beat $`U`$ and its minimal link-bearing extension $`U_*`$.

The classification separates what symmetry and locality alone force from what requires exact cyclotomic arithmetic and minimal-order selection. Symmetry and locality compress the 576-dimensional unitary group $`U(24)`$ down to a low-dimensional continuous phase torus, never to zero parameters on their own. Finiteness arises from unit-modulus rigidity in $`\mathbb{Z}[\zeta_9][1/6]`$, and canonical selection of $`D`$, $`C`$, $`M_{\mathrm{pair}}`$, $`M_{\mathrm{meet}}`$, $`K`$, and $`\Phi_{\mathrm{odd}}`$ arises from explicit minimal-order, $`s`$-wave preservation, identity-branch, and upper-half-plane orientation conditions.

## 1. Exact $`W(F_4)^+`$ Commutant and 24-Port Coin Classification

The 24 roots of $`D_4`$ ($`(\pm1, \pm1, 0, 0)`$ and coordinate permutations) carry the action of the Weyl group $`W(F_4)`$ (order 1,152) and its proper rotation subgroup $`W(F_4)^+`$ (order 576).

1. **Five-shell Bose-Mesner association scheme.** Direct orbit decomposition of all $`24 \times 24 = 576`$ ordered pairs $`(r_i, r_j)`$ under $`W(F_4)^+`$ yields exactly 5 orbits, coinciding 1-to-1 with the five inner-product shells $`r_i \cdot r_j \in \{+2, +1, 0, -1, -2\}`$ of cardinalities $`(1, 8, 6, 8, 1)`$ summing to 24.
2. **Multiplicity-free decomposition.** All five orbital adjacency matrices $`\{I, A_{+1}, A_0, A_{-1}, R\}`$ are symmetric ($`A_s^T = A_s`$) and close under multiplication across all 25 basis pairs into a commutative 5-dimensional algebra $`End_{W(F_4)^+}(\mathbb{C}^{24})`$, with $`A_{+1}^2 = 8 I + 3 A_{+1} + 4 A_0 + A_{-1}`$. Commutativity of the commutant proves that $`\mathbb{C}^{24}`$ decomposes multiplicity-free into 5 pairwise non-isomorphic irreps of $`W(F_4)^+`$, with exact $`24 \times 24`$ primitive idempotent orthogonality $`(24 E_r)(24 E_s) = 24 \delta_{rs} (24 E_r)`$:

| Irrep | Dimension | Parity $`R`$ | `I` | $`A_{+1}`$ | $`A_0`$ | $`A_{-1}`$ | $`R`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`V_1`$ (trivial / $`s`$-wave) | 1 | $`+1`$ | 1 | 8 | 6 | 8 | 1 |
| $`V_2`$ (3-frame contrast) | 2 | $`+1`$ | 1 | $`-4`$ | 6 | $`-4`$ | 1 |
| $`V_9`$ (quadrupole) | 9 | $`+1`$ | 1 | 0 | $`-2`$ | 0 | 1 |
| $`V_4`$ (4-vector / dipole) | 4 | $`-1`$ | 1 | 4 | 0 | $`-4`$ | $`-1`$ |
| $`V_8`$ (octupole) | 8 | $`-1`$ | 1 | $`-2`$ | 0 | 2 | $`-1`$ |

3. **Unitary coin torus and automatic $`T`$-symmetry.** Every $`W(F_4)^+`$-covariant unitary 24-port coin has the form $`M(\lambda) = \sum_r \lambda_r E_r`$ with $`|\lambda_r| = 1`$, forming an exact 5-torus $`U(1)^5`$ (4 relative phases modulo overall global phase). Because every basis matrix is symmetric and commutes with antipodal reversal $`R`$, the time-reversal condition $`R M R = M^T`$ holds automatically on the entire $`U(1)^5`$ torus.
4. **Real orthogonal coins and half-coin $`D`$ rigidity.** Restricting to real orthogonal coins forces $`\lambda_r \in \{+1, -1\}`$, yielding exactly $`2^5 = 32`$ real coins (16 modulo global sign), including the 24-port Grover diffusion coin $`C_{\mathrm{Grover24}} = (1/12) J_{24} - I_{24}`$ with eigenvalues $`(+1, -1, -1, -1, -1)`$. Every square root of $`C_{\mathrm{Grover24}}`$ in the commutant has $`\pm i`$ eigenvalues (32 roots total, requiring $`m = 4`$, absent from $`\mathbb{Z}[\zeta_9][1/6]`$). Restricting instead to antipodal-line-local coins `span{I, R}` ($`\dim = 2`$, $`\lambda_1 = \lambda_2 = \lambda_9 = \lambda_+`$, $`\lambda_4 = \lambda_8 = \lambda_-`$) puts the order-3 coin $`C = ((1+\omega)/2) I + ((1-\omega)/2) R`$ ($`|C_{\mathrm{diag}}|^2 = 1/4`$, $`|C_{\mathrm{off}}|^2 = 3/4`$, $`C^3 = I`$) and its order-6 half-coin $`D = ((2+\omega)/2) I + (-\omega/2) R`$ ($`|D_{\mathrm{diag}}|^2 = 3/4`$, $`|D_{\mathrm{off}}|^2 = 1/4`$, $`D^2 = C`$, $`D^6 = I`$) at $`(\lambda_+, \lambda_-) = (1, \omega)`$ and $`(1, \zeta_6)`$. Across `span{I, R}`, $`C`$ has exactly 4 square roots $`(\pm1, \pm\zeta_6)`$, and imposing $`s`$-wave preservation ($`\lambda_+ = 1`$) together with identity-branch dominance ($`|D_{\mathrm{diag}}|^2 > |D_{\mathrm{off}}|^2`$) selects $`D`$ uniquely.

## 2. Cyclotomic Conductor Census over $`\mathbb{Z}[\zeta_m][1/6]`$

Because all five primitive idempotents $`E_r`$ have denominators dividing $`24 = 2^3 \cdot 3`$, every $`E_r`$ lies in $`M_{24}(\mathbb{Z}[1/6])`$. Whether $`|\lambda| = 1`$ in $`\mathbb{Z}[\zeta_m][1/6]`$ collapses to finite roots of unity depends on prime splitting above 2 and 3 in $`\mathbb{Q}(\zeta_m)`$:

| $`m`$ | $`\varphi(m)`$ | $`\vert \mu(\mathbb{Q}(\zeta_m))\vert`$ | $`g_2`$ | $`g_3`$ | `[1/6]` Unit-Rigid | $`\omega, \zeta_6`$ | Chiral $`\Phi_{\mathrm{odd}}`$ | $`\zeta_9, T_3`$ | Full 24-Port Coins (`mod global`) | Line-Local (`mod global`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 2 | 1 | 1 | Yes | No | No | No | 32 (16) | 4 (2) |
| 2 | 1 | 2 | 1 | 1 | Yes | No | No | No | 32 (16) | 4 (2) |
| 3 | 2 | 6 | 1 | 1 | Yes | Yes | Yes | No | 7,776 (1,296) | 36 (6) |
| 4 | 2 | 4 | 1 | 1 | Yes | No | Yes | No | 1,024 (256) | 16 (4) |
| 6 | 2 | 6 | 1 | 1 | Yes | Yes | Yes | No | 7,776 (1,296) | 36 (6) |
| 8 | 4 | 8 | 1 | 2 | **No** | No | Yes | No | Infinite | Infinite |
| 9 | 6 | 18 | 1 | 1 | **Yes** | **Yes** | **Yes** | **Yes** | 1,889,568 (104,976) | 324 (18) |
| 12 | 4 | 12 | 1 | 1 | Yes | Yes | Yes | No | 248,832 (20,736) | 144 (12) |

At $`m = 8`$, the rational prime 3 splits into two conjugate primes ($`3 = (1 + i\sqrt{2})(1 - i\sqrt{2})`$, $`g_3 = 2`$), producing the infinite-order unit-modulus element $`\alpha = (-1 + 2i\sqrt{2})/3 \in \mathbb{Z}[\zeta_8][1/6]`$ ($`|\alpha|^2 = 1`$, $`2 \mathrm{Re}(\alpha)^2 = 2/9 \notin \{0, 1, 2\}`$). At $`m = 9`$, 2 is completely inert ($`ord_9(2) = 6 = \varphi(9)`$, $`g_2 = 1`$) and 3 is totally ramified ($`g_3 = 1`$), guaranteeing unit rigidity while containing $`\omega`$, $`\zeta_6`$, $`\zeta_9`$, $`\zeta_{18} = -\zeta_9^5`$, and the non-Clifford $`\mathrm{SU}(3)`$ gate $`T_3 = \mathrm{diag}(1, \zeta_9, \zeta_9^8)`$.

## 3. Two-Body Scattering ($`K`$, $`M_{\mathrm{pair}}`$, $`M_{\mathrm{meet}}`$) and $`k^* = 4`$ Chiral Threshold

1. **12-line pair commutant.** Under $`W(F_4)^+`$, the $`12 \times 12`$ pairs of antipodal lines partition into 3 orbits of sizes $`(1, 3, 8)`$ (self, same 4-line frame, cross-frame), decomposing $`\mathbb{C}^{12} = V_1 \oplus V_2 \oplus V_9`$ ($`\dim End_{W(F_4)^+}(\mathbb{C}^{12}) = 3`$, unitary torus $`U(1)^3`$, 2 relative phases). Requiring isotropic 12-line hopping and transverse fixation ($`\nu_2 = \nu_9 = 1`$) yields the 1-parameter family $`M_{\mathrm{pair}}(u) = I_{12} + ((u - 1)/12) J_{12}`$, which collapses to 18 discrete operators in $`\mathbb{Z}[\zeta_9][1/6]`$ (6 primitive order-18 roots, including $`u = \zeta_{18}`$).
2. **Exact two-body commutativity.** On the complete 192-dimensional two-body antipodal Hilbert space (12 lines × 16 tone/role assignments), $`[K, M_{\mathrm{pair}}] = [K, M_{\mathrm{meet}}] = [M_{\mathrm{pair}}, M_{\mathrm{meet}}] = 0`$ holds identically, while $`K`$ has 4 line-local $`C/T`$-invariant involutions ($`\pm I, \pm X`$, 2 non-trivial $`\pm X`$).
3. **Exhaustive $`k = 1\text{–}4`$ chiral orbit census under $`W(F_4) \times \mathbb{Z}_2^C`$ (2,304 elements):**

| Occupied Ports $`k`$ | Total Configs $`C(24, k) 2^k`$ | Total Orbits | Achiral Orbits | Chiral Orbits | Chiral Configs |
| --- | --- | --- | --- | --- | --- |
| 1 | 48 | 1 | 1 | 0 | 0 |
| 2 | 1,104 | 8 | 8 | 0 | 0 |
| 3 | 16,192 | 29 | 29 | 0 | 0 |
| 4 | 170,016 | 180 | 160 | 20 | 39,168 |

Thus $`k^* = 4`$ is forced directly by the $`D_4`$ root geometry rather than chosen as an arbitrary threshold.

## 4. Palindromic Layer Ordering and Minimal Link Extensions ($`U_*`$)

1. **Palindromic Strang splitting.** Because $`M_{\mathrm{meet}}, M_{\mathrm{pair}}, K`$ are symmetric, unitary, and pairwise commuting, $`B = M_{\mathrm{meet}} M_{\mathrm{pair}} K`$ is symmetric and unitary, and the 7-layer local palindromic block $`P = \Phi_{\mathrm{odd}} D B D \Phi_{\mathrm{odd}}`$ (forming the 8-layer beat $`U = S \circ P`$ together with the antipodal shift $`S`$) satisfies $`P^T = P`$, $`P^{\dagger} P = I`$, and $`R P R = P^T`$, guaranteeing exact $`T`$ and $`CPT`$ invariance. Breaking the palindrome destroys $`P^T = P`$, and balanced Strang splitting $`e^{aX/2} e^{aY} e^{aX/2}`$ reduces local BCH error from $`O(a^2)`$ (empirical slope 1.9999) to $`O(a^3)`$ (empirical slope 2.9999).
2. **Link-group classification across eight candidates:**

| Group | Ambient | Order | Spinor $`-I_2`$ | $`W(F_4)`$ Covariant | Avoids Low-Order Bulk Freezing | Exact in $`\mathbb{Z}[\zeta_9][1/6]`$ |
| --- | --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}_2`$ | $`Z(\mathrm{SU}(2))`$ | 2 | Yes | Yes | No | Yes |
| $`\mathbb{Z}_3`$ | $`Z(\mathrm{SU}(3))`$ | 3 | No | Yes | No | Yes |
| $`Q_8`$ | $`\mathrm{SU}(2)`$ | 8 | Yes | No ($`3 \nmid 4`$) | No | No ($`\mathbb{Q}(i)`$) |
| $`2T = \mathrm{SL}(2, 3)`$ | $`\mathrm{SU}(2)`$ | 24 | Yes | Yes (dual 24-cell) | No (finite) | $`Z(2T)=\mathbb{Z}_2`$ yes, Pauli $`\mathbb{Q}(i)`$ |
| `2O` | $`\mathrm{SU}(2)`$ | 48 | Yes | Yes | No (finite) | No ($`\mathbb{Q}(\zeta_8)`$) |
| $`2I = \mathrm{SL}(2, 5)`$ | $`\mathrm{SU}(2)`$ | 120 | Yes | No ($`5 \nmid 1152`$) | High $`\beta_f`$ | No ($`\mathbb{Q}(\zeta_5, i)`$) |
| $`\Delta(27)`$ | $`\mathrm{SU}(3)`$ | 27 | No | Yes | No (finite) | Yes ($`\mathbb{Q}(\omega)`$) |
| $`W_2 \times \mathbb{Z}_2`$ | $`\mathrm{SU}(3) \times Z(\mathrm{SU}(2))`$ | Infinite $`\times 2`$ | Yes | Yes | **Yes** ($`W_2`$ dense in $`\mathrm{SU}(3)`$) | **Yes** ($`\mathbb{Q}(\zeta_9)`$) |

$`2T = \mathrm{SL}(2, 3)`$ is the unique minimal binary polyhedral spinor cover with 3-fold symmetry, closed under exact Hamilton quaternion multiplication on its 24 Hurwitz units (with central $`-I_2`$ and order-6 element `(1 + i + j + k)/2` whose cube is $`-I_2`$), and its 24 elements coincide geometrically with the vertices of the dual 24-cell (shell spectrum $`(1, 8, 6, 8, 1)`$). In $`\mathrm{SU}(3)`$, $`W_2 = \langle X_3, Z_3, V_H, T_3\rangle`$ satisfies exact unitarity and $`\det = 1`$ over $`\mathbb{Z}[\zeta_9][1/6]`$ with $`\mathrm{Tr}(V_H T_3)`$ carrying exact denominator 3. Escaping algebraic integrality proves $`W_2`$ has infinite order. Under $`Ad(V_H)`$, the subgroup $`\langle X_3, Z_3, V_H\rangle`$ splits $`\mathfrak{s}\mathfrak{u}(3)`$ into two 4-dimensional subspaces `V_axes` and `V_diag` admitting no proper nonzero invariant Lie subalgebra, and $`Ad(T_3)`$ couples `V_axes` to `V_diag` so $`W_2`$ itself acts linearly irreducibly on $`\mathfrak{s}\mathfrak{u}(3)`$, yielding topological density in $`\mathrm{SU}(3)`$.

## 5. Candid Moduli-Space Dimension Summary

| Constraint Stage | Surviving Space | Dimension / Cardinality |
| --- | --- | --- |
| Unrestricted 24-port unitary coin $`U(24)`$ | Continuous Lie group | $`\dim = 576`$ |
| $`W(F_4)^+`$-covariant unitary + $`T`$-invariant coin | $`U(1)^5`$ phase torus | $`\dim = 5`$ (4 relative phases) |
| Line-local $`s`$-wave-normalized 1-particle coin | $`U(1)`$ circle | $`\dim = 1`$ |
| Full $`W(F_4)^+`$ 1+2+4-body family (single $`\chi_{\mathrm{odd}}`$, $`K^2 = I`$) | $`(S^1)^8 \times \{\pm X\}`$ | $`\dim = 8`$ (4 coin + 2 $`M_{\mathrm{pair}}`$ + 1 $`M_{\mathrm{meet}}`$ + 1 $`\Phi_{\mathrm{odd}}`$) |
| Line-local coin + isotropic $`M_{\mathrm{pair}}`$ + $`M_{\mathrm{meet}}`$ + $`\Phi_{\mathrm{odd}}`$ | $`(S^1)^4`$ | $`\dim = 4`$ (`1 + 1 + 1 + 1`) |
| Impose unit-rigid $`\mathbb{Z}[\zeta_9][1/6]`$ closure ($`\vert \mu_{18}\vert = 18`$) | Finite discrete set $`\mu_{18}^4`$ | 104,976 discrete rules ($`18^4`$) |
| Impose exact minimal orders $`(6, 18, 3, 6)`$ on $`(\lambda_D, u_{\mathrm{pair}}, \lambda_{\mathrm{meet}}, \lambda_{\mathrm{odd}})`$ | Primitive-order product | 48 rules ($`\varphi(6) \cdot \varphi(18) \cdot \varphi(3) \cdot \varphi(6) = 2 \times 6 \times 2 \times 2`$) |
| Add $`M_{\mathrm{pair}}`$ identity-branch dominance ($`\mathrm{Re}(u_{\mathrm{pair}})`$ maximal, $`\zeta_{18}^{\pm1}`$) | Independent sign tuples $`(\pm, \pm, \pm, \pm)`$ | 16 rules ($`2^4`$) |
| Quotient by global complex conjugation `conj` (order 2) | Conjugate pairs | 8 classes (`16 / 2`) |
| Quotient by $`\langle conj, P\rangle`$ (order 4, $`P`$ flips only $`\lambda_{\mathrm{odd}}`$) | Symmetry equivalence classes | 4 classes (`16 / 4`) |
| Impose coherent upper-half-plane orientation ($`\mathrm{Im} > 0`$ on all 4 sectors) | Canonical representative $`(\zeta_6, \zeta_{18}, \omega, \zeta_6)`$ | 1 canonical $`U`$ (exponents `[3, 1, 6, 3] mod 18`) |

Under the coupled-sector relation $`\lambda_{\mathrm{meet}} = \lambda_D^2`$, the 16 independent sign tuples narrow directly to 8 coupled tuples, 4 conjugate pairs, 2 classes modulo $`\langle conj, P\rangle`$, and 1 canonical representative under coherent $`\mathrm{Im} > 0`$ orientation. Symmetry and locality alone therefore do not select a zero-parameter rule. They reduce $`U(24)`$ by a factor of $`115.2\times`$ to an explicit continuous phase torus, while finiteness and canonical selection follow transparently from $`\mathbb{Z}[\zeta_9][1/6]`$ unit rigidity, minimal-order selection, identity-branch dominance, and coherent orientation.
