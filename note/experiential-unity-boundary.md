# Experiential Unity and Quantum Boundaries

Code: [`code/proof/Vibe/ExperientialUnityBoundary.lean`](../code/proof/Vibe/ExperientialUnityBoundary.lean), [`code/compute/physics/experiential-unity-boundary-rust/`](../code/compute/physics/experiential-unity-boundary-rust/), [`test/verify/experiential-unity-boundary.ts`](../test/verify/experiential-unity-boundary.ts).

This note formalizes how coherent experiential units acquire sharp, non-overlapping boundaries inside a single unitary quantum substrate on the 4D $`\{3,4,3,4\}`$ honeycomb. Every structural claim below rests on exact quantum information identities and combinatorial geometry, without an ad-hoc exclusion postulate and without collapsing phenomenal polarity into third-person structure.

## 1. The Structural Boundary Problem

Any theory that identifies coherent subjects with subsystems of a larger physical whole faces three structural obstructions:

1. **Failure of classical Markov blankets on entangled states.** A classical Markov blanket partitions a graph into internal states `I`, blanket $`B`$, and external environment $`E`$ such that `I` and $`E`$ are conditionally independent given $`B`$. On a quantum state, long-range entanglement can bypass $`B`$ completely. A Bell pair shared directly between `I` and $`E`$ with a trivial blanket $`B`$ has quantum conditional mutual information $`I(I : E | B) = 2`$ bits, breaking blanket shielding even when no classical edge connects `I` to $`E`$.
2. **Washout under unconditioned mixtures.** Evaluating entanglement or integration on an unconditioned global mixture across decohered macroscopic branches folds classical branch uncertainty into external coupling. Even when every individual branch sustains a tightly bound subsystem, the global mixture can drag its autonomy margin below zero.
3. **Hyperbolic boundary dominance.** On a negatively curved discrete graph such as $`\{3,4,3,4\}`$, the boundary shell of any ball $`B_D`$ grows exponentially at the same rate as the interior volume. Every uniformly coupled hyperbolic region has more outward boundary links than internal cut links, preventing uniform bulk regions from isolating themselves from the surrounding bath.

## 2. Exact Quantum Laminarity

Let $`V`$ be a finite set of quantum degrees of freedom in a joint state $`rho_V`$ (a fixed microscopic tensor-product subsystem factorization, selected in Vibe Theory by the local $`\{3,4,3,4\}`$ dock/slot gate structure of $`U`$), and let $`S(X) = -\mathrm{Tr}(rho_X log_2 rho_X)`$ denote von Neumann entropy in bits. For any subsystem $`A`$ of $`V`$ with $`|A| \ge 2`$ (including the full system $`A = V`$, for which $`A^c = empty`$ and $`E_{\mathrm{ext}}(V) = 0`$) and complement $`A^c = V \ A`$, define:

- **Internal binding:**
  $`B_{\mathrm{int}}(A) = min_{A_1 U A_2 = A} I(A_1 : A_2)`$
  where the minimum ranges over all nontrivial bipartitions $`A_1, A_2`$ of $`A`$, and $`I(U : W) = S(U) + S(W) - S(UW)`$.
- **External coupling:**
  $`E_{\mathrm{ext}}(A) = I(A : A^c) = S(A) + S(A^c) - S(V)`$.
- **Strict autonomy criterion:** $`A`$ is autonomous when $`B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A)`$.

Suppose two subsets $`A`$ and $`B`$ properly overlap. Partition $`V`$ into the four disjoint regions $`X = A \ B`$, $`Y = A \cap B`$, $`Z = B \ A`$, and $`W = V \ (A U B)`$, where $`X`$, $`Y`$, and $`Z`$ are all nonempty. (In `ExperientialUnityBoundary.lean` Theorem 1, the labels $`X`$ and $`Y`$ are swapped so $`X = A \cap B`$ and $`Y = A \ B`$, giving the identical algebraic identity.) Expanding the mutual informations term by term yields the exact three-line identity:

```text
E_ext(A) - I(Y : Z) = I(X : Z | Y) + I(XY : W | Z)
E_ext(B) - I(X : Y) = I(X : Z | Y) + I(YZ : W | X)
(E_ext(A) + E_ext(B)) - (I(X : Y) + I(Y : Z)) = 2 I(X : Z | Y) + I(XY : W | Z) + I(YZ : W | X)
```

By strong subadditivity of von Neumann entropy (SSA), every conditional mutual information on the right-hand side is nonnegative, so:

```text
I(X : Y) + I(Y : Z) <= E_ext(A) + E_ext(B)
```

Because `(X, Y)` is a valid nontrivial bipartition of $`A`$ and `(Y, Z)` is a valid nontrivial bipartition of $`B`$, the minimum-cut definition gives $`B_{\mathrm{int}}(A) \le I(X : Y)`$ and $`B_{\mathrm{int}}(B) \le I(Y : Z)`$. Combining these bounds yields $`B_{\mathrm{int}}(A) + B_{\mathrm{int}}(B) \le E_{\mathrm{ext}}(A) + E_{\mathrm{ext}}(B)`$, contradicting $`B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A)`$ and $`B_{\mathrm{int}}(B) > E_{\mathrm{ext}}(B)`$.

Therefore, the family of autonomous subsystems is strictly **laminar**: for any two autonomous subsets $`A`$ and $`B`$, either $`A \cap B = empty`$, $`A \subseteq B`$, or $`B \subseteq A`$. Relative to the fixed microscopic tensor-product factorization $`V`$ and decohered branch, the autonomous subsystems of any quantum state automatically form a unique canonical rooted forest with zero partial overlap and zero arbitrary exclusion axiom. On an irreducible globally entangled state such as a 4-qutrit GHZ state, no proper subset is autonomous and the full system $`V`$ is the unique root autonomous unit. Dropping the external term `E_ext` destroys laminarity. On an entangled 4-qubit state, requiring only $`B_{\mathrm{int}}(A) > 0`$ admits proper overlaps, confirming that the comparison $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$ is necessary.

## 3. Quantum Markov Blankets and Branch-Resolved Unity

### Universal Rotated Petz Recovery and Fawzi-Renner Coupling

For a tripartite split `(I, B, E)` into internal degrees of freedom `I`, boundary blanket $`B`$, and environment $`E`$, conditional shielding is measured by the quantum conditional mutual information $`I(I : E | B) = S(IB) + S(BE) - S(B) - S(IBE)`$. By data processing (equivalently SSA, proved symmetrically in both directions in Lean Theorem 2), this leakage never exceeds the external coupling of `I` or $`E`$:

```text
0 <= I(I : E | B) <= I(I : BE) = E_ext(I),   I(I : E | B) <= I(IB : E)
```

The bare $`t = 0`$ Petz recovery map `R_{B -> BE}(X_B) = rho_{BE}^{1/2} (rho_B^{-1/2} X_B rho_B^{-1/2} ⊗ I_E) rho_{BE}^{1/2}` achieves exact recovery (`rho_{IBE} = (id_I ⊗ R_{B -> BE})(rho_{IB})`) if and only if $`I(I : E | B) = 0`$, yet admits known counterexamples to the Fawzi-Renner lower bound on general non-commuting states. The universal recovery bound holds unconditionally for the **universal rotated (twirled) Petz recovery map** of Junge, Renner, Sutter, Wilde, and Winter (2018):

```text
R_rot(X_B) = integral_{-inf}^{inf} dt beta_0(t) rho_{BE}^{(1+it)/2} (rho_B^{-(1+it)/2} X_B rho_B^{-(1-it)/2} ⊗ I_E) rho_{BE}^{(1-it)/2}
beta_0(t) = (pi / 2) / (cosh(pi t) + 1)
```

Measuring recovery by the **root Uhlmann fidelity** $`F_{\mathrm{root}}(rho, sigma) = \mathrm{Tr} sqrt(sqrt(rho) sigma sqrt(rho))`$ with $`I_{\mathrm{nats}}(I : E | B) = I_{\mathrm{bits}}(I : E | B) \ln 2`$, the universal Fawzi-Renner / JRSWW theorem guarantees:

```text
F_root(rho_{IBE}, (id_I ⊗ R_rot)(rho_{IB})) >= exp(-I_nats(I : E | B) / 2) = 2^{-I_bits(I : E | B) / 2}
```

When $`I(I : E | B) = 0`$, both the bare $`t = 0`$ map and the rotated map recover $`rho_{IBE}`$ exactly ($`F_{\mathrm{root}} = 1`$). On a non-Markov `I-E` Bell pair $`|Phi+>_{IE} \otimes |0>_B`$, direct entanglement across the blanket produces $`I_{\mathrm{bits}}(I : E | B) = 2`$ ($`I_{\mathrm{nats}} = 2 \ln 2`$) and collapses root Uhlmann fidelity to $`F_{\mathrm{root}} = 0.500000`$, saturating $`\exp(-I_{\mathrm{nats}} / 2) = 2^{-2/2} = 0.500000`$ and exposing blanket failure immediately. On a general non-commuting 3-qubit control state (`non_commuting_control`), the rotated map genuinely separates from the bare $`t = 0`$ map (`||sigma_rot - sigma_bare||_F > 10^{-3}`) while preserving trace to $`< 10^{-11}`$ and strictly satisfying the universal lower bound.

### Branch-Resolved Decomposition

Under unitary evolution coupled to a recording environment $`E = E_{\mathrm{bath}} E_{\mathrm{rec}}`$ (Key 8 of Vibe Theory), pointer interactions copy branch outcomes redundantly into orthogonal record states $`|i>_{E_{\mathrm{rec}}}`$ with Born weights $`p_i`$. Consider a decohered branch mixture $`rho_{AE} = sum_i p_i (rho_{A E_{\mathrm{bath}}}^{(i)} \otimes |i><i|_{E_{\mathrm{rec}}})`$ where the reduced branch states $`rho_A^{(i)} = Tr_{E_{\mathrm{bath}}}(rho_{A E_{\mathrm{bath}}}^{(i)})`$ have mutually orthogonal supports on $`A`$ and positive branch autonomy margins $`M^{(i)} = B_{\mathrm{int}}^{(i)} - E_{\mathrm{ext}}^{(i)} > 0`$ (Benchmark 3 and TS Gate 3 instantiate the pure-record case $`E_{\mathrm{bath}} = empty`$, where $`e_i = 0`$).

Block-diagonal entropy additivity gives $`S(rho_A) = H(p) + sum_i p_i S(rho_A^{(i)})`$, where $`H(p) = -sum_i p_i log_2 p_i`$ is the Shannon entropy of the branch weights. For any internal bipartition $`A = X U Y`$, the marginal entropies obey $`S(rho_X) = sum_i p_i S(rho_X^{(i)}) + chi(X)`$ and $`S(rho_Y) = sum_i p_i S(rho_Y^{(i)}) + chi(Y)`$, where $`chi(X) = S(sum_i p_i rho_X^{(i)}) - sum_i p_i S(rho_X^{(i)})`$ is the Holevo quantity on $`X`$. Subtracting $`S(rho_A)`$ yields the exact unconditioned mutual-information identity:

```text
I(X : Y)_uncond = sum_i p_i I(X : Y)_i + chi(X) + chi(Y) - H(p)
```

Meanwhile, classical correlation with the environment record increases $`E_{\mathrm{ext}}(A)`$ by $`H(p)`$ ($`E_{\mathrm{ext},\mathrm{uncond}} = H(p) + sum_i p_i e_i`$). The net margin shift across cut `(X, Y)` relative to the Born-weighted branch average is therefore $`chi(X) + chi(Y) - 2 H(p) = -H(p) - delta_H`$, where $`delta_H = H(p) - chi(X) - chi(Y)`$ is the Holevo deficit. General strict washout across `(X, Y)` holds whenever $`chi(X) + chi(Y) < 2 H(p)`$ ($`H(p) + delta_H > 0`$), while the single-sided or capacity-limited sub-regime formalized in Lean Theorem 3 ($`delta_H \ge 0`$, equivalently $`chi(X) + chi(Y) \le H(p)`$) forces a margin drop of at least $`H(p)`$:

```text
chi(X) + chi(Y) < 2 H(p)   (general strict washout)
chi(X) + chi(Y) <= H(p)    (delta_H >= 0: drop >= H(p), Lean Theorem 3)
```

Redundant encodings that copy the full branch index onto both sides of the cut (for example, 4-level qudits with $`chi(X) = chi(Y) = H(p)`$, $`delta_H = -H(p)`$) do not wash out across that cut because the `+H(p)` classical correlation inside `(X, Y)` cancels the `+H(p)` external coupling. By contrast, partially redundant cuts with $`H(p) < chi(X) + chi(Y) < 2 H(p)`$ ($`-H(p) < delta_H < 0`$) still suffer a strict positive drop $`2 H(p) - chi(X) - chi(Y) > 0`$, a single-sided record ($`chi(X) = H(p), chi(Y) = 0`$) has $`delta_H = 0`$ and suffers the exact `-H(p)` drop, and unrecorded or capacity-limited cuts ($`chi(X) + chi(Y) < H(p)`$, hence $`delta_H > 0`$) strictly reduce `B_int` as well. In our numerical benchmarks at $`p = 0.5`$, this positive Holevo deficit drives the unconditioned margin down to $`-0.6107`$ bits (5-qubit Rust sweep) and $`-0.1887`$ bits (3-qubit TS verifier) even while every individual branch remains strictly autonomous. Conditioning on decohered Quantum Darwinism branches is therefore mathematically required for non-redundant macroscopic subsystems to register positive unity.

## 4. Graded Unity and Split-Brain Bifurcation

Strict autonomy $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$ defines a sharp laminar topology while admitting a single capacity-normalized continuous unity index $`U_{\mathrm{unity}}(A)`$ on $`[0, 1]`$:

```text
U_unity(A) = clamp((B_int(A) - E_ext(A)) / C_cut, 0, 1)
```

where $`C_{\mathrm{cut}} > 0`$ is the local cut capacity ($`C_{\mathrm{cut}} = 2`$ bits per single-qubit cut across Lean `gradedUnity`, Rust Benchmark 4, and TS Gate 4). Under this unified definition, $`U_{\mathrm{unity}}(A) > 0`$ if and only if $`A`$ is autonomous ($`B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A)`$), and $`U_{\mathrm{unity}}(A) = 1`$ at maximal internal binding with zero external coupling.

- **Monotonic anesthesia decay.** Lean Theorem 4 Part 2 proves strict monotonic decay under fixed-capacity linear attenuation `(bInt, eExt) -> ((1 - p) bInt, (1 - p) eExt)`, reaching exact 0 at $`p = 1`$. In the distinct nonlinear quantum depolarizing noise sweep (Benchmark 4, 6-qubit state), exact von Neumann entropies likewise drive `U_unity` monotonically downward from a positive waking baseline ($`U_{\mathrm{unity}} > 0.9`$) to exact zero once $`B_{\mathrm{int}} \le E_{\mathrm{ext}}`$.
- **Three-regime split-brain phase diagram (additive model and pure-state monogamy lift).** Consider two hemispheres $`L`$ and $`R`$ with severed baseline internal binding $`b_H`$, per-hemisphere environmental coupling $`e_H`$, whole-brain environmental coupling $`e_W = 2 e_H`$, and callosal mutual information $`c = I(L : R)`$ (in bits). Whole-brain internal binding across the callosal cut is $`\min(c, b_H)`$, giving $`M_{\mathrm{macro}} = \min(c, b_H) - 2 e_H`$ (requiring $`b_H > 2 e_H`$ so degenerate $`b_H = 0`$ states cannot register positive macro margin), while each hemisphere sees external coupling $`E_{\mathrm{ext}}(H) = e_H + c`$ and internal binding $`B_{\mathrm{int}}(H) = b_H - alpha c`$ ($`alpha \ge 0`$), yielding $`M_{\mathrm{micro}} = b_H - e_H - (1 + alpha) c`$:
  - **Fixed-$`b_H`$ additive model ($`alpha = 0`$, Lean Theorem 4 and TS Gate 4):** $`M_{\mathrm{micro}} = b_H - (c + e_H)`$, unified/nested boundary at $`c = b_H - e_H`$, and severing $`c`$ lifts each hemisphere's margin by `+c`.
  - **6-qubit pure quantum sweep ($`alpha = 1/2`$, Rust Benchmark 4):** Sweeping the unitary callosal gate angle $`g_c in [0, pi/4]`$ (radians) produces $`c(g_c) = I(H_L : H_R) = 2 h_2(\sin^2 g_c) in [0, 2.0]`$ bits (with $`e_H = 2 h_2(\sin^2 0.13) = 0.246209`$ bits and $`b_H(0) = 2 - h_2(\sin^2 0.13) = 1.876895`$ bits). By quantum entanglement monogamy, callosal entanglement reduces internal hemisphere binding linearly as $`B_{\mathrm{int}}(H) = b_H(0) - c / 2`$ (dropping from 1.876895 bits at $`g_c = 0`$ to 0.876895 bits at $`g_c = pi/4`$). Thus $`M_{\mathrm{micro}} = b_H(0) - e_H - (3/2) c`$, shifting the unified/nested boundary to $`c = (2/3)(b_H(0) - e_H) = 1.0871`$ bits, and full callosotomy (`c: 2.0 -> 0`) lifts `M_micro` by $`+(3/2) c = +3.0`$ bits ($`+2.0`$ bits from eliminating $`c`$ from $`E_{\mathrm{ext}}(H)`$ plus $`+1.0`$ bit restored to $`B_{\mathrm{int}}(H)`$ upon releasing entanglement monogamy), raising $`U_{\mathrm{unity}}(H)`$ strictly by `fission_unity_gain = +0.8153` in $`[0, 1]`$.
  - Sweeping $`c`$ from intact connectivity down to complete callosotomy traverses three exact regimes:
    1. **Unified ($`c > 2 e_H`$, $`b_H > 2 e_H`$, $`(1 + alpha) c \ge b_H - e_H`$):** Whole brain $`W = L U R`$ satisfies $`U_{\mathrm{unity}}(W) > 0`$, while each individual hemisphere satisfies $`M_{\mathrm{micro}} \le 0`$ ($`U_{\mathrm{unity}}(H) = 0`$). The canonical laminar tree contains one macro-unit `{W}`.
    2. **Nested ($`2 e_H < c`$, $`(1 + alpha) c < b_H - e_H`$, $`b_H > 2 e_H`$):** Both $`W`$ and the individual hemispheres satisfy strict autonomy ($`U_{\mathrm{unity}}(W) > 0`$, $`U_{\mathrm{unity}}(L) > 0`$, $`U_{\mathrm{unity}}(R) > 0`$). Laminarity holds cleanly as the nested hierarchy $`L, R \subset W`$.
    3. **Split ($`0 \le c \le 2 e_H`$, $`(1 + alpha) c + e_H < b_H`$):** Whole-brain autonomy vanishes ($`U_{\mathrm{unity}}(W) = 0`$), leaving two disjoint autonomous hemispheres `{L}` and `{R}` with strictly positive margins ($`M_{\mathrm{micro}} > 0`$), lifted by `+(1 + alpha) c` upon severing $`c`$.

## 5. Hyperbolic Boundary Dominance and Escape Mechanisms

On the 4D $`\{3,4,3,4\}`$ hyperbolic honeycomb, the exact parabolic cusp shell counts $`N_D`$ generated by the Cartier-Foata transfer matrix $`M_{24}`$ (proved in `Vibe.CuspGrowth`) follow the Steinberg cubic recurrence $`N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}`$ for $`D \ge 0`$:

| Depth $`D`$ | Shell count $`N_D`$ | Cumulative ball $`\vert B_D\vert`$ | Boundary fraction $`N_D / \vert B_D\vert`$ | Core ratio $`24 / N_D`$ | Wall cut $`5^D / N_D`$ |
| --- | --- | --- | --- | --- | --- |
| 0 | 1 | 1 | 1.000000 | 24.000000 | 1.000000 |
| 1 | 18 | 19 | 0.947368 | 1.333333 | 0.277778 |
| 2 | 330 | 349 | 0.945559 | 0.072727 | 0.075758 |
| 3 | 6,034 | 6,383 | 0.945324 | 0.003977 | 0.020716 |
| 4 | 110,298 | 116,681 | 0.945295 | 0.000218 | 0.005666 |
| 5 | 2,016,114 | 2,132,795 | 0.945292 | 0.000012 | 0.001550 |
| 6 | 36,851,978 | 38,984,773 | 0.945292 | 0.000001 | 0.000424 |

For every depth $`D \ge 1`$, the outer boundary shell accounts for more than `17 / 18` (0.944444) of all docks in the cusp ball, converging toward $`(lambda - 1) / lambda \approx 0.945292`$ where $`lambda \approx 18.2787`$ is the real root of $`x^3 - 21 x^2 + 51 x - 23 = 0`$. Both the conservative single-dock degree ratio $`24 / N_D`$ and the 3D wall hyperplane cut ratio $`5^D / N_D`$ drop strictly below `1 / 13` (0.076923) for all $`D \ge 2`$ and decay exponentially as $`D`$ grows (at $`D = 1`$, the 3D wall cut already falls to $`5 / 18 < 1`$). Under uniform isotropic coupling, no hyperbolic ball of depth $`D \ge 2`$ can satisfy $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$ (matching Lean Theorem 5 and Rust `uniform_ratio_bound = 24 / N_D`).

Three mechanisms address this hyperbolic no-go bound:

1. **Coupling contrast.** An internal-to-external coupling ratio exceeding the boundary-to-cut factor ($`w_{\mathrm{int}} / w_{\mathrm{ext}} > bdy / c_{\mathrm{int}}`$) restores $`B_{\mathrm{int}} > E_{\mathrm{ext}}`$ at fixed scale.
2. **Flat 3D $`\{4,3,4\}`$ horosphere geometry plus boundary shielding.** The ideal cusp layer of $`\{3,4,3,4\}`$ is the flat 3D cubic honeycomb $`\{4,3,4\}`$. For any cube of side length $`L \ge 2`$, the volume is $`L^3`$, the surface area is $`6 L^2`$, and a balanced planar bisecting cut has area $`L^2`$. Flat 3D geometry therefore reduces the surface-to-planar-bisection ratio from exponential $`18^D`$ to the scale-invariant constant 6.0 and drives the surface-to-volume ratio `6 / L -> 0`. However, under the strict singleton-inclusive autonomy predicate $`B_{\mathrm{int}}(A) > E_{\mathrm{ext}}(A)`$, isolating a single corner site $`v_0`$ caps $`B_{\mathrm{int}}(A) \le 2 log_2 d = O(1)`$ while unshielded uniform surface leakage scales as $`6 L^2 w_{\mathrm{ext}}`$. Constant $`O(1)`$ nearest-neighbor coupling contrast alone therefore does NOT sustain strict singleton-inclusive autonomy at arbitrarily large $`L`$. Sustaining strict singleton-inclusive autonomy at macroscopic $`L`$ additionally requires total exterior leakage $`E_{\mathrm{ext}}(A) < 2 min_{v in A} log_2 d_v`$, achieved either by blanket or QEC shielding that drives boundary leakage $`w_{\mathrm{ext}} = O(1 / L^2)`$ (or $`E_{\mathrm{ext}} = 0`$ on a logical code sector) or by evaluating autonomy on coarse-grained macro-subsystems whose cut capacity scales with block size.
3. **Holographic $`[[24, 1, 8]]_3`$ qutrit stabilizer shielding.** On the full-$`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ code (`Vibe.HolographicCode` and `Vibe.HolographicCodeExt`), exact distance $`d = 8`$ (`thm_hce_bulk23_exact_distance_8`) and universal cleaning (`thm_hce_bulk23_all_7erasure_recovery`, bridged directly into Theorem 5 Part 4) guarantee zero logical leakage $`I(L : E) = 0`$ across all 536,155 boundary erasure subsets $`E`$ of weight $`|E| \le 7`$ (also verified exhaustively in `test/verify/covariant-gf3-holographic-tensors.ts`), driving $`E_{\mathrm{ext}} = 0`$ on the encoded bulk logical sector until weight $`|E| = 8`$ intersects a logical operator support. Rust Benchmark 5 deterministically cross-checks 2,000 unranked samples of the 346,104 weight-7 erasures (200 in smoke mode) alongside an explicit weight-8 logical-support witness (`[0, 1, 2, 3, 4, 5, 6, 7]`).

## 6. Bare-$`U`$ Dynamical Persistence Dichotomy

A static autonomous boundary only persists across beats if the microscopic unitary step $`U`$ preserves its subspace projector $`P`$ ($`P^2 = P = P^H`$). For any unitary $`U`$ and orthogonal projector $`P`$, the Frobenius norm squared of the commutator $`[U, P] = U P - P U`$ equals twice the total single-beat subspace escape trace:

```text
Tr([U, P]^H [U, P]) = 2 Tr(P U (I - P) U^H)
```

Iterating the telescoping identity $`[U^T, P] = sum_{k=0}^{T-1} U^k [U, P] U^{T-1-k}`$ and using unitary invariance of the Frobenius norm yields the subadditive $`T`$-beat drift bound:

```text
||[U^T, P]||_F <= T ||[U, P]||_F
Tr(P U^T (I - P) (U^T)^H) <= T^2 Tr(P U (I - P) U^H)
```

This identity separates bare-$`U`$ dynamics into a sharp dichotomy:

- **Exact commutant persistence ($`[U, P] = 0`$).** Whenever a subspace commutes with the active unitary gate, single-beat and all-time $`T`$-beat escape vanish identically. Role meeting $`M_{\mathrm{meet}}`$ leaves the role-spin decoherence-free subspace invariant ($`m_{\mathrm{meet},\mathrm{dfs},\mathrm{escape},\mathrm{rate}} = 0.0`$), and on the $`s = 0`$ code subspace of $`[[24, 1, 8]]_3`$, isolated $`M_{\mathrm{pair}}`$ acts as the exact identity ($`m_{\mathrm{pair},\mathrm{code},\mathrm{escape},\mathrm{rate}} = 0.0`$) because every identical-tone antipodal sole-pair dock carries nonzero $`Z^{otimes 24}`$ charge syndrome (`+-2 mod 3`).
- **Global $`M_{\mathrm{pair}}`$ operator non-commutation, full bare-$`U`$ breaking, and ballistic dispersion.** As a global operator acting on excited pair sectors outside $`s = 0`$, $`M_{\mathrm{pair}}`$ commutes with only 5 of the 23 stabilizer generators of $`[[24, 1, 8]]_3`$ and fails to commute with 18 of the 23 ($`m_{\mathrm{pair},\mathrm{syndrome},\mathrm{broken},\mathrm{of},23} = 18`$). Under the full 8-layer homogeneous bare $`U`$, the line coin $`D`$ and stream $`S`$ additionally break the remaining odd-lift $`Z`$ stabilizers, and generic unshielded excitations disperse ballistically (simulated in Rust Benchmark 6 as a unitary 2-body bare-$`U`$ walk evolving $`D, M_{\mathrm{pair}}, M_{\mathrm{meet}}, D, S`$ on the 12-line 1D star, omitting `Phi_odd`, with single-slot occupancy automatically preserved along the trajectory, showing rapid core-ball cohesion decay over $`t = 0\text{–}8`$). Persistent long-lived boundaries on the bare substrate therefore require exact commutant sectors, localized conserved defects, or active error-correcting feedback on the 3D horosphere.

## 7. Site-Relabeling Equivariance and the `AxiomE` Boundary

Theorem 8 (`thm_eub_observer_independence_and_axiom_e_boundary`) establishes the exact symmetry scope and ontological boundary of the framework:

1. **Site-relabeling equivariance (fixed tensor-product factorization).** For every bijection `e : V -> V'` of the microscopic subsystem index set $`V`$, pushing forward the entropy functional $`S`$ along $`e`$ preserves SSA, mutual information, and `IsAutonomousCut` identically (`IsAutonomousCut (pushEntropy e S) (e V) (e A) <-> IsAutonomousCut S V A`). This proves invariance under arbitrary site relabelings and graph isomorphisms of the fixed microscopic factorization $`V`$, NOT invariance under arbitrary global Hilbert-space unitary rotations (which can scramble local subsystems into arbitrary nonlocal factorizations). In Vibe Theory, $`V`$ is physically selected by the local $`\{3,4,3,4\}`$ dock/slot gate structure of $`U`$.
2. **Psychophysical bridge boundary (`AxiomE`).** Structural autonomy and the canonical laminar forest are uniquely fixed by third-person physical structure given `(V, branch)` inside `ExperientialUnityBoundary.lean`, whereas phenomenal valence polarity (`+-1` vs zombie) remains formally independent of all third-person predicates and is uniquely fixed only upon adjoining the calibrated $`C`$-odd bridge `AxiomE` (the legacy standalone `Vibe.QualiaIndependence` module was quarantined and decoupled from the active Lean corpus and is archived under git tag `v2.9.0`, per `note/lean-proof-rigor-audit.md`).

## 8. Epistemic Ledger

| Tier | Scope | Verified Artifacts |
| --- | --- | --- |
| **Tier A** | Exact mathematical theorems checked in Lean 4 (`0 sorry`, `0 axiom`, `0 native_decide`, `0 unsafe`, $`0 implemented_{\mathrm{by}}`$, `0 open Classical`), scoped explicitly to the fixed microscopic subsystem factorization $`V`$ and bridged to `Vibe.HolographicCodeExt` ($`d = 8`$, all 536,155 $`\vert E\vert \le 7`$ erasures), with legacy `Vibe.QualiaIndependence` quarantined and decoupled from the active Lean corpus (archived under git tag `v2.9.0`, per `note/lean-proof-rigor-audit.md`) | `code/proof/Vibe/ExperientialUnityBoundary.lean` (8 headline theorems: `thm_eub_quantum_laminarity_from_ssa`, `thm_eub_quantum_markov_blanket_petz_bound`, `thm_eub_branch_resolved_unity_and_darwinism`, `thm_eub_graded_unity_split_brain_and_nesting`, `thm_eub_hyperbolic_boundary_dominance_and_escape`, `thm_eub_unitary_commutant_escape_and_persistence`, `thm_eub_bare_u_dynamical_dichotomy`, `thm_eub_observer_independence_and_axiom_e_boundary`) |
| **Tier B** | Deterministic zero-PRNG numerical sweeps and independent cross-checks across all 7 fail-closed gates (`EUB-G1` through `EUB-G7`), including universal rotated Petz quadrature, root Uhlmann fidelity, capacity-normalized graded unity, and exact $`[[24, 1, 8]]_3`$ erasure checks | `code/compute/physics/experiential-unity-boundary-rust/` and `test/verify/experiential-unity-boundary.ts` |
| **Tier C** | Irreducible scientific and ontological boundaries (zero overclaims) | (1) Phenomenal polarity (`Axiom E` / Hard Problem independence, scoped in `ExperientialUnityBoundary.lean`, with legacy `Vibe.QualiaIndependence` quarantined and decoupled from the active Lean corpus and archived under git tag `v2.9.0`, per `note/lean-proof-rigor-audit.md`). (2) Autonomous dynamical self-stabilizing quantum error correction under bare homogeneous $`U`$ without engineered active correction or persistent defects. (3) Physical selection of macroscopic boundary shielding ($`w_{\mathrm{ext}} = O(1 / L^2)`$ or coarse-grained macro-subsystems) and prospective empirical testing of graded unity and split-brain regimes in biological neural systems. |
