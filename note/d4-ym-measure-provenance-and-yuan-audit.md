# 4D $`D_4`$ Yang-Mills Measure-to-Gap Provenance and Yuan Weyl-Measure Audit

## Scope and Epistemic Boundary

This technical dossier documents three tightly linked results verified in Lean `4.35.0` ([`D4YangMillsMeasureToGapProvenance.lean`](../code/proof/Vibe/D4YangMillsMeasureToGapProvenance.lean)), deterministic pure Rust ([`d4-ym-measure-provenance-rust`](../code/compute/physics/d4-ym-measure-provenance-rust/src/main.rs)), and standalone TypeScript ([`d4-ym-measure-provenance.ts`](../test/verify/d4-ym-measure-provenance.ts)):

1. **Compositional Incidence-to-Dobrushin Provenance (`OP-11`, `OP-42`):** Pairs live $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ single-link Wilson Haar quadratures ($`\exp((beta/N) \mathrm{Re} \mathrm{Tr} U)`$ with live single-link TV and Pinsker upper bounds) with an end-to-end Lean compositional chain assembling imported outward-rounded multi-link $`B_{17}`$/$`S_{13}`$ oscillation envelopes through explicit `Fin 5`-indexed $`D_4`$ boundary incidence ($`144 + 134 = 278`$), inductive $`k`$-step contraction, exact $`(1 - r)/2 \le (-Real.\log r)/2`$ gap lower bounds, rational stability budgets, and a 5-class dropped-coupling mutation negative control.
2. **Exact $`\mathrm{Spin}(10)`$ Center vs Standard Model Quotient Correction (`OP-12`):** Proves $`|Z(\mathrm{Spin}(10))| = 4`$ with $`6 \nmid 4`$ and zero injections `ZMod 6 -> ZMod 4`, refuting the invalid shorthand $`\mathrm{Spin}(10)/Z_6`$ and establishing the faithful quotient $`(\mathrm{SU}(3) x \mathrm{SU}(2) x U(1))/Z_6 \le \mathrm{SU}(5) \le \mathrm{Spin}(10)`$ across all 16 Weyl states with exact electric charge quantization $`Q = T_3 + Y_{\mathrm{SM}} / 2`$.
3. **Xing-Bo Yuan (`arXiv:2612.01398`) $`D_4`$ Transfer vs Obstruction Audit (`OP-12`):** Audits ordered-trace vanishing ($`Delta_k = 0`$ for $`k \le 4`$, $`Delta_5 \neq 0`$), $`D_4`$ vs $`Z^4`$ overlap Hermitian Wilson-Dirac spectral compression ($`50/9`$ vs 49 at $`M = 1`$), single-axis trisection transverse cross-coupling (100% on $`D_4`$ vs 0% on $`Z^4`$), odd-box vs $`W(D_4)`$ root-hyperplane ($`x_{\mathrm{mu}} = +- x_{\mathrm{nu}}`$, order 192) and $`W(B_4) subset W(F_4)`$ axis ($`x_{\mathrm{mu}} = 0`$, order 384) reflection parity, flat-torus gravitational and torsion blind spots, and the $`10^-11`$ admissibility wall.

**Explicit Open Boundaries:** Single-link Haar quadratures are computed live at the exact Wilson coupling `beta/N`, whereas the multi-link $`B_{17}`$/$`S_{13}`$ cluster oscillation envelopes ($`d0a_{\mathrm{b17}}`$, $`d0a_{\mathrm{s13}}`$, $`d00_{\mathrm{s13}}`$) are imported with strict outward-rounded rational certification from `ym-16to1-fp-ghost-rust` rather than derived from the 1-link Haar integral. Nothing in this note proves the continuum 4D Yang-Mills mass gap as `a -> 0+`, closes the intermediate $`[beta_c, beta_{\mathrm{UV}}]`$ crossover windows ($`\mathrm{SU}(2)`$ above 0.346, $`\mathrm{SU}(3)`$ above 0.635), or constructs an infinite-volume unquenched 3+1D chiral lattice gauge theory at realistic finite `beta`.

---

## 1. Wilson Haar Quadrature, `Fin 5` Provenance Chain, and Dropped-Coupling Control

### 1.1 Live Exact Wilson `beta/N` Single-Link Haar Quadratures and TV Bounds

At the exact Wilson action weight $`\exp((beta/N) \mathrm{Re} \mathrm{Tr} U)`$ ($`\exp(beta \cos theta)`$ for $`\mathrm{SU}(2)`$ and $`\exp((beta/3) \mathrm{Re} \mathrm{Tr} U)`$ for $`\mathrm{SU}(3)`$), the Rust verifier computes $`Z(beta)`$, $`a_1(beta)`$, the exact worst-case single-link conditional total-variation oscillation $`d_{\mathrm{tv}}(beta)`$, and the closed-form Schur/Pinsker upper bound ($`sqrt(beta a_1)`$ for $`\mathrm{SU}(2)`$ and $`sqrt((3/4) beta a_1)`$ for $`\mathrm{SU}(3)`$), cross-checked against exact Bessel / Bars-Green expansions in both Rust and TypeScript:

| Group | `beta` | Quadrature ($`\exp((beta/N) \mathrm{Re} \mathrm{Tr} U)`$) | $`\vert Z_{\mathrm{GL}} - Z_{\mathrm{exact}}\vert`$ | $`\vert a_{1,\mathrm{GL}} - a_{1,\mathrm{exact}}\vert`$ | Live Single-Link TV | Pinsker UB |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: |
| $`\mathrm{SU}(2)`$ | 0.346 | 64-pt Gauss-Legendre on $`\sin^2(theta) dtheta`$ | $`0.00 \times 10^{+00}`$ | $`5.55 \times 10^{-17}`$ | 0.145936 | 0.172571 |
| $`\mathrm{SU}(2)`$ | 0.347 | 64-pt Gauss-Legendre on $`\sin^2(theta) dtheta`$ | $`4.44 \times 10^{-16}`$ | $`5.55 \times 10^{-17}`$ | 0.146352 | 0.173067 |
| $`\mathrm{SU}(3)`$ | 0.635 | `32 x 32` 2D Weyl-torus Gauss-Legendre | $`6.66 \times 10^{-16}`$ | $`5.55 \times 10^{-17}`$ | 0.103365 | 0.132988 |
| $`\mathrm{SU}(3)`$ | 0.636 | `32 x 32` 2D Weyl-torus Gauss-Legendre | $`2.22 \times 10^{-15}`$ | $`4.86 \times 10^{-17}`$ | 0.103532 | 0.133202 |

### 1.2 Explicit `Fin 5` Boundary-Coupling Incidence and Contraction Enclosures

Multi-link $`B_{17}`$/$`S_{13}`$ cluster oscillation envelopes ($`d0a_{\mathrm{b17}}`$, $`d0a_{\mathrm{s13}}`$, $`d00_{\mathrm{s13}}`$) are imported with strict outward rounding ($`\mathrm{SU}(2)`$ $`d00_{\mathrm{s13}} = 90917279 / 10^9 \ge 0.09091727878975`$; $`\mathrm{SU}(3)`$ $`d00_{\mathrm{s13}} = 79304050 / 10^9 \ge 0.07930404949992`$) from `ym-16to1-fp-ghost-rust` and assembled into the `2 x 2` block Dobrushin matrix explicitly over the five $`D_4`$ boundary-triangle coupling classes in Lean (`thm_ymmp_d4_block_boundary_incidence_and_dropped_coupling_control`, `thm_ymmp_measure_to_matrix_dobrushin_gap_chain`), Rust, and TypeScript:

- Class 0: `B_17 -> B_17` arm-mediated `d0a` (80 couplings)
- Class 1: `B_17 -> S_13` arm-mediated `d0a` (64 couplings), giving $`B_{17}`$ total $`80 + 64 = 144`$
- Class 2: `S_13 -> B_17` arm-mediated `d0a` (18 couplings)
- Class 3: `S_13 -> S_13` direct hub `d00` (2 couplings)
- Class 4: `S_13 -> S_13` arm-mediated `d0a` (114 couplings), giving $`S_{13}`$ total $`18 + 2 + 114 = 134`$ and grand total 278

From any `SingleLinkConditionalOscillation` witness satisfying `soundBoundaryEnumeration` and outward-rounded dominance $`matrixFromIncidence \le matHi`$, Lean proves by induction on `k : Nat` that $`weightedRowBound (mat2Pow M_{\mathrm{true}} k) w \le r^k`$, proves the exact real-analytic inequality $`(1 - r)/2 \le (-Real.\log r)/2`$ for every $`0 < r`$, and certifies rational contraction stability for every entrywise perturbation $`0 \le epsilon < (1 - r)/(1 + \max(w, 1/w))`$. For the failure points ($`beta = 0.347`$ and 0.636), Lean assembles the lower-envelope matrix via `matrixFromIncidence` and proves $`(1 - m00)(1 - m11) < m01 * m10`$, ruling out contraction of *this Dobrushin upper-bound matrix* for every positive weight $`w > 0`$ (without claiming that the physical Yang-Mills measure lacks a mass gap at those couplings):

| Group | `beta` | Weight $`w`$ | $`rho_{\mathrm{hi}}`$ | Certified | Rational Gap `(1 - rho)/2` | Stability Budget `epsilon` | Matrix Failure $`(forall w > 0)`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`\mathrm{SU}(2)`$ | 0.346 | 1.13620 | 0.993475 | Pass | 0.003263 (`log`: 0.003273) | 0.003055 ($`> 0.00305`$) | No |
| $`\mathrm{SU}(2)`$ | 0.347 | 1.14099 | 1.003052 | Fail | 0.0 | 0.0 | Yes ($`\det margin = +1.635 \times 10^{-3}`$) |
| $`\mathrm{SU}(3)`$ | 0.635 | 1.04956 | 0.995344 | Pass | 0.002328 (`log`: 0.002334) | 0.002272 ($`> 0.00227`$) | No |
| $`\mathrm{SU}(3)`$ | 0.636 | 1.05178 | 1.000469 | Fail | 0.0 | 0.0 | Yes ($`\det margin = +2.579 \times 10^{-4}`$) |

### 1.3 Dropped-Coupling Mutation Negative Control

Dropping even a single boundary coupling from any of the five classes (`80 -> 79`, `64 -> 63`, `18 -> 17`, `2 -> 1`, or `114 -> 113`) fails `soundBoundaryEnumeration` and strictly decreases the enumerated row sum below the true conditional-variation sum (`thm_ymmp_d4_block_boundary_incidence_and_dropped_coupling_control`). In the Rust and TypeScript verifiers, 10/10 dropped-coupling mutations (5 for $`\mathrm{SU}(2)`$ and 5 for $`\mathrm{SU}(3)`$) are rejected with strictly positive row deficits ($`6.04 \times 10^{-3}`$ to $`9.09 \times 10^{-2}`$).

---

## 2. $`Z(\mathrm{Spin}(10)) = Z_4`$ and the Faithful Standard Model $`Z_6`$ Quotient

Because $`Z(\mathrm{Spin}(10)) \simeq Z_4`$ has order 4 and $`6 \nmid 4`$, $`\mathrm{Spin}(10)`$ admits no normal subgroup of order 6 and no injection `ZMod 6 -> ZMod 4` (`thm_ymmp_spin10_center_z4_and_faithful_sm_quotient`). Writing $`\mathrm{Spin}(10)/Z_6`$ is therefore a group-theoretic notation error.

The true faithful Standard Model quotient is:

```text
G_SM = (SU(3) x SU(2) x U(1)) / Z_6  <=  SU(5)  <=  Spin(10)
```

In $`Z_3 x Z_2 x Z_6`$, the cyclic generator $`(1, 1, 1)`$ has exact order 6 and acts trivially on every one of the 16 left-handed Weyl states via $`2 t + 3 d + 6 Y = 0 (mod 6)`$. Every fermion obeys $`Q = T_3 + Y_{\mathrm{SM}} / 2`$ ($`Y_{\mathrm{SM}} = 2 Y_{\mathrm{GUT}}`$), yielding exact integer charges (`0, +-1`) for all 4 color singlets ($`L_L`$, $`e_R^c`$, $`nu_R^c`$) and exact fractional charges (`+-1/3, +-2/3`) for all 12 colored quark states.

---

## 3. Xing-Bo Yuan (`arXiv:2612.01398`) $`D_4`$ Transfer vs Obstruction Audit

### 3.1 Ordered-Trace Vanishing and Character Degree

For a chiral representation $`R`$, Yuan's ordered-trace asymmetry $`Delta_k(X) = Tr_R(X^k) - Tr_{Rbar}(X^k)`$ must vanish through $`k \le 4`$ alongside even long-root $`\mathrm{SU}(2)`$ Dynkin index $`2 T_i(R)`$ to cancel local and Witten anomalies on the lattice. Both symbolic Lean (`thm_ymmp_yuan_ordered_trace_and_d4_transfer_obstructions`) and live Rust/TS audits verify:

| Representation | $`Delta_1\text{–}4`$ | $`Delta_5`$ Witness | First Nonzero `d(R)` | $`2 T_{\mathrm{SU}(2)}`$ | Flat Torus Cubic | K3 Grav $`\mathrm{Tr}(Y)`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| $`\mathrm{SU}(5)`$ `10 (+) 5bar` | $`0, 0, 0, 0`$ | $`-240`$ | 5 | 4 (even) | Pass | Pass (0) |
| $`\mathrm{Spin}(10)`$ 16 | $`0, 0, 0, 0`$ | $`+184320`$ | 5 | 4 (even) | Pass | Pass (0) |
| $`G_{\mathrm{SM}}`$ 15-Weyl | $`0, 0, 0, 0`$ | $`-11520`$ | 5 | 4 (even) | Pass | Pass (0) |
| $`U(1)`$ `8(+1) (+) (-2)` | $`12, 0, 0, 0`$ | $`-48`$ | 1 | 0 | Pass ($`Delta_3 = 0`$) | **Fail ($`\mathrm{Tr}(Y) = 6 \neq 0`$)** |

In addition, the $`\mathrm{SU}(2)^3`$ trifundamental `2 (x) 2 (x) 2` has even doublet multiplicity $`[4, 4, 4]`$ on every single $`\mathrm{SU}(2)`$ factor (passing every individual Witten $`Z_2`$ test) yet carries odd trifundamental count 1, witnessing the non-cyclic torsion global anomaly in $`Omega_5^{\mathrm{Spin}}(B(\mathrm{SU}(2)^3))`$ (`thm_ymmp_yuan_torus_blind_spots_and_admissibility_wall`).

### 3.2 $`D_4`$ vs $`Z^4`$ Overlap HJL Spectral Compression and Admissibility Wall

At $`M = 1`$, Lean evaluates `freeD4HwSq 1` at the two extremal Brillouin-zone points `(pi/2, 0, 0, 0)` ($`1/2`$) and `(pi, pi, 0, 0)` ($`25/9`$) alongside `freeZ4HwSq 1` at $`(0, 0, 0, 0)`$ (1) and `(pi, pi, pi, pi)` (49), proving the exact extremal ratios $`50/9 = 5.556`$ vs 49.0 (`8.82x` reduction, paired with `9x` doubler-band compression `[2, 8/3]` vs $`[2, 8]`$), while Rust confirms those values are the global extremes across the full $`32^4`$ Brillouin-zone grid ($`\min = 0.500000`$, $`\max = 2.777778`$ on $`D_4`$; $`\min = 1.000000`$, $`\max = 49.000000`$ on $`Z^4`$). Across smooth deterministic $`\mathrm{SU}(2)`$ backgrounds on $`4^4`$:

| Gauge Amp | $`D_4`$ Max Plaq Dev | $`D_4`$ $`lambda_{\mathrm{min}}(H_W^2)`$ | $`D_4`$ $`cond(H_W^2)`$ | $`Z^4`$ Max Plaq Dev | $`Z^4`$ $`lambda_{\mathrm{min}}(H_W^2)`$ | $`Z^4`$ $`cond(H_W^2)`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.00 | 0.000 | 0.5000 | 5.556 | 0.000 | 1.0000 | 49.00 |
| 0.02 | 0.030 | 0.4974 | 5.584 | 0.041 | 0.9528 | 51.42 |
| 0.08 | 0.133 | 0.4621 | 5.999 | 0.172 | 0.8002 | 61.10 |
| 0.20 | 0.383 | 0.3314 | 8.279 | 0.468 | 0.5083 | 95.09 |
| 0.45 | 0.974 | 0.0835 | 31.52 | 1.143 | 0.1088 | 420.58 |

Even with this `8.8x` to `13.3x` conditioning advantage on $`D_4`$, Yuan's analytic admissibility ceiling $`epsilon_{\mathrm{Yuan}} = 10^-11`$ lies $`10^10x`$ below $`O(0.1)`$ finite-`beta` plaquette fluctuations and more than $`6.5 x 10^6x`$ below the already severe $`1/15360`$ coarsened-link threshold.

### 3.3 Geometric Obstructions to Dropping Rectangular Trisection onto $`D_4`$

Yuan's lattice construction relies on single-axis rectangular trisections and coordinate-box reflections. On $`D_4`$, two concrete geometric obstructions block a naive drop-in transfer:

1. **Transverse Cross-Coupling (100% vs 0%):** Every $`D_4`$ root `(+-1, +-1, 0, 0)` has coordinate support size 2 (never 1, unlike $`Z^4`$). All 12/12 $`D_4`$ roots crossing any single-axis slab cut $`x_0 = c`$ simultaneously step `+-1` along a transverse coordinate, giving transverse cut-coupling fraction 1.0 (`||T_{cut, perp}||_F = 3.2660`, spectral norm 1.000) compared to 0.0 (0/2 crossing directions) on $`Z^4`$.
2. **Reflection Parity (24/24 Violations vs 0):** Odd-length coordinate-box reflection `x_0 -> L - x_0` ($`L = 3, 5`$) breaks $`D_4`$ even-sum parity ($`sum x_i = 0 mod 2`$) on 24/24 roots and every $`D_4`$ lattice site. In contrast, all $`W(D_4)`$ root-hyperplane reflections ($`x_{\mathrm{mu}} = +- x_{\mathrm{nu}}`$, order 192, even sign flips) and the outer coordinate-axis reflections $`x_{\mathrm{mu}} = 0`$ in $`W(B_4) subset W(F_4)`$ (order 384, single sign flips) preserve $`D_4`$ parity with 0 violations across all 24 roots.

Any future adaptation of Yuan's gauge-invariant Weyl-measure strategy to 4D $`D_4`$ must therefore replace single-axis rectangular trisections with $`W(D_4)`$ / $`W(B_4)`$ hyperplane domain decompositions while confronting the $`epsilon_{\mathrm{Yuan}} < 10^-11`$ finite-`beta` admissibility wall.

---

## 4. Verification Summary

- **Lean 4.35.0:** `code/proof/Vibe/D4YangMillsMeasureToGapProvenance.lean` (5 public `thm_ymmp_*` headline theorems, 0 placeholders, 0 custom axioms, 0 `native_decide`).
- **Rust Compute:** `code/compute/physics/d4-ym-measure-provenance-rust/` (4/4 unit tests pass, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, `results-smoke.json` and `results-full.json` generated).
- **TypeScript Verifier:** `test/verify/d4-ym-measure-provenance.ts` (6/6 gates pass in both full and smoke modes, 10/10 live computation mutants killed, 0 strict `tsc --noUncheckedIndexedAccess` errors).
