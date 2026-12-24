# Closure Selection and the Physical Dimension Pinch of `{3, 4, 3, 4}`

*Quantitative cross-substrate benchmarks, all-dimension Coxeter classification, and machine-checked Lean `4.35.0` theorems mapping how `{3, 4, 3, 4}` sits at a unique intersection among algebraic and geometric closures.*

> **Scope and epistemic tiers.** Every claim in this dossier separates three strict tiers. **Tier A** covers exact finite algebra, exact integer/quadratic-ring computations, and machine-checked Lean `4.35.0` theorems (`code/proof/Vibe/ClosureSelectionAndPhysicalPinch.lean`, zero `sorry`, zero `axiom`, zero `native_decide`). **Tier B** covers deterministic cross-substrate open-horizon random-walk and isotropy benchmarks (`test/verify/closure-selection-and-physical-pinch.ts`, zero PRNGs, zero boundary bounce for $`2t \le 2R`$). **Tier C** covers external continuum/GR physics inputs (orbital calculus, linearized graviton polarization kinematics, and Kolpakov's 2012 volume theorem) plus open meta-cosmological boundaries: mathematics proves how structural constraints isolate $`\{3, 4, 3, 4\}`$ with zero free geometric parameters, while proving neither why physical reality must obey those constraints nor whether a wider mathematical landscape exists outside them.

---

## 1. The Exhaustive `27 → 6 → 2 → 1` Collapse Across All Dimensions

In [why-this-closure-uniqueness-and-alternatives.md](why-this-closure-uniqueness-and-alternatives.md), seven structural filters narrow all algebraic closures to the 4D ideal right-angled 24-cell honeycomb $`\{3, 4, 3, 4\}`$. Here we formalize and verify the exact multi-dimensional search space across **every hyperbolic dimension $`n \ge 3`$** over $`\mathbb{Z}[\sqrt{5}]`$ (`Vibe.ClosureSelectionAndPhysicalPinch.thm_cspp_complete_regular_hyperbolic_census` and `Vibe.ClosureSelectionAndPhysicalPinch.thm_cspp_physical_pinch_unique_3434`), including an inductive Schläfli determinant proof (`schlafliDet34`) showing that for every dimension $`n \ge 6`$, every classical candidate with spherical or Euclidean cell and vertex figure satisfies $`\det(B) \ge 0`$, leaving zero hyperbolic honeycombs.

| Hyperbolic dimension $`n`$ | Compact regular | Paracompact regular | Total finite-volume | `S/E` (finite cell, flat cusp) | Right-angled `S/E` ($`p_n = 4`$) | Flat horosphere dimension $`d = n - 1`$ |
| ---: | ---: | ---: | ---: | ---: | :--- | ---: |
| 3 | 4 | 11 | 15 | 4 ($`\{3,3,6\}, \{3,4,4\}, \{4,3,6\}, \{5,3,6\}`$) | 1 ($`\{3, 4, 4\}`$) | 2 |
| **4** | **5** | **2** | **7** | **1 ($`\{3, 4, 3, 4\}`$)** | **1 ($`\{3, 4, 3, 4\}`$)** | **3** |
| 5 | 0 | 5 | 5 | 1 ($`\{3, 3, 3, 4, 3\}`$) | 0 ($`p_5 = 3`$, $`120^\circ`$ wall bisection) | 4 |
| $`n \ge 6`$ | 0 | 0 | **0** | **0** | **0** | $`n - 1`$ |
| **All $`n \ge 3`$** | **9** | **18** | **27** | **6** | **2** | n/a |

Three independent structural locks collapse the entire regular hyperbolic landscape from **27** down to **1**:

1. **Finite regular cells plus flat Euclidean horospheres (`S/E`):** drops `27 → 6`.
2. **Right-angled commuting cell walls ($`p_n = 4`$, free cell-wall mirror bijection):** eliminates all $`p_n = 6`$ symbols in 3D and eliminates 5D $`\{3, 3, 3, 4, 3\}`$, dropping `6 → 2` (leaving ONLY 3D $`\{3, 4, 4\}`$ and 4D $`\{3, 4, 3, 4\}`$).
3. **Physical dimension pinch on flat horosphere dimension $`d = n - 1`$** (continuum orbital calculus and linearized GR kinematics enter as external physical inputs, while Lean certifies the exact algebraic bridge identities and uniqueness):
   - **Upper bound ($`d \le 3`$):** Under Gauss's law central force $`F(r) = -k_F / r^{d-1}`$ in $`d \ge 3`$ flat spatial dimensions, writing potential coupling $`k_V = k_F / (d - 2)`$ gives effective radial potential $`V_{\mathrm{eff}}(r) = L^2 / (2 m r^2) - k_V / r^{d-2}`$ and circular-orbit stiffness $`r_0^d V_{\mathrm{eff}}''(r_0) = [3(d - 2) - (d - 2)(d - 1)] k_V = (d - 2)(4 - d) k_V = (4 - d) k_F`$, which is strictly positive if and only if $`d = 3`$ (Ehrenfest 1917). At $`d = 4`$ (the flat horosphere of 5D $`\{3, 3, 3, 4, 3\}`$), $`(4 - 2)(4 - 4) = 0`$ and all $`d \ge 5`$ turn negative, destabilizing bound inverse-power orbits and Coulomb atoms.
   - **Lower bound ($`d \ge 3`$):** From symmetric traceless transverse tensors in $`D = d + 1`$ spacetime dimensions, twice the number of propagating vacuum graviton polarization degrees of freedom equals $`2 N_{\mathrm{grav}}(d) = (d - 1) d - 2 = (d + 1)(d - 2)`$ (with independent Weyl curvature tensor components $`(d + 1)(d + 2)(d + 3)(d - 2) / 12`$), vanishing identically in $`d = 2`$ ($`0`$ propagating gravitons) and turning strictly positive if and only if $`d \ge 3`$ ($`2`$ polarizations and $`10`$ Weyl components at $`d = 3`$). Independently, Euler's planar edge ceiling $`3 V - 6 = 9 < 10 = \binom{5}{2}`$ blocks crossing-free $`K_5`$ wiring in $`d = 2`$.
   - **Directional isotropy separation (independent of gravity):** Even without gravitational arguments, the 8 octahedral wall normals $`(\pm 1, \pm 1, \pm 1)`$ of 3D $`\{3, 4, 4\}`$ fail leading $`O(a^2)`$ rotational isotropy by **200%** ($`\sum x_1^4 = 8 \neq 24 = 3 \sum x_1^2 x_2^2`$), whereas the 24 $`D_4`$ wall normals of 4D $`\{3, 4, 3, 4\}`$ achieve exact **0%** $`O(a^2)`$ error ($`12 = 12`$).

---

## 2. Exact 5D Wall-Bisection Obstruction (`{3, 3, 3, 4, 3}`)

Why does 5D $`\{3, 3, 3, 4, 3\}`$ fail the bare single-wall Coxeter bijection even before invoking Ehrenfest orbital instability?

In $`\mathbb{R}^{5, 1}`$ with bilinear form $`B(u, v) = \sum_{i=0}^{4} u_i v_i - u_5 v_5`$, take the outward facet normal $`2 n_0 = (1, 1, 1, 1, 1, 1)`$ of the ideal 5-orthoplex together with all five adjacent outward facet normals $`2 n_k`$ (flipping sign on spatial axis $`k \in \{0, 1, 2, 3, 4\}`$) and the scaled base center $`2 c_0 = (0, 0, 0, 0, 0, 2)`$.

`Vibe.ClosureSelectionAndPhysicalPinch.thm_cspp_5d_orthoplex_wall_bisection_obstruction` proves three exact integer identities across **all five spatial axes $`k \in \{0, \dots, 4\}`$** directly in the Lean `4.35.0` kernel:

1. **Exact $`120^\circ`$ dihedral angle:** $`B(2 n_0, 2 n_0) = B(2 n_k, 2 n_k) = 4`$, outward orientation $`B(2 c_0, 2 n_0) = -2 < 0`$, and $`B(2 n_0, 2 n_k) = +2 = \frac{1}{2} \cdot 4 = -4 \cos(2\pi/3)`$.
2. **Internal neighbor bisection:** Reflecting the base center $`c_0`$ across wall $`n_0`$ yields neighbor center $`c_1 = (\frac12, \frac12, \frac12, \frac12, \frac12, \frac32)`$, which satisfies $`B(c_1, n_k) = 0`$ identically for all five $`k`$. Every adjacent wall $`n_k^\perp`$ slices directly through the center of the neighboring 5-orthoplex.
3. **Full $`C_2^5`$ internal cell stabilizer:** For every spatial axis $`k \in \{0, \dots, 4\}`$ and every vector $`x \in \mathbb{Z}^6`$, the three-wall word $`R_{n_0} R_{n_k} R_{n_0}`$ acts identically as the internal coordinate flip $`x_k \mapsto -x_k`$ (leaving all other coordinates fixed and stabilizing $`c_0`$ itself), generating all five generators of $`C_2^5`$ inside the cell stabilizer and ruling out a simply transitive wall-reflection action on cells.

---

## 3. Head-to-Head Open-Horizon Binding-vs-Release Benchmark

To test the **Binding-vs-Release** selection lens quantitatively without finite-box wall-bounce artifacts, `test/verify/closure-selection-and-physical-pinch.ts` constructs exact integer radius-$`R`$ Coxeter and lattice balls around the origin and evaluates four invariants on six rival closures:

1. **Closed 4-cycles per vertex** (local gauge plaquette capacity needed for magnetic flux, interference, and bound states).
2. **Leading $`O(a^2)`$ rotational isotropy error** $`|\sum x_1^4 - 3 \sum x_1^2 x_2^2| / \sum x_1^4`$.
3. **Asymptotic shell growth factor** $`\lambda = \lim_{r \to \infty} |\partial B_{r+1}| / |\partial B_r|`$ (amenable polynomial $`\lambda = 1`$ vs non-amenable exponential $`\lambda > 1`$).
4. **Exact infinite-graph simple random-walk return probability $`p_0(2t)`$** for $`t = 1, 2, 3`$ ($`2t = 2, 4, 6 \le 2R`$, which is strictly exact with zero boundary reflection because any walk returning to the origin in $`2t`$ steps never visits distance $`> t \le R`$).

| Substrate | Degree $`k`$ | 4-Cycles / Vertex | $`O(a^2)`$ Error | Shell Growth $`\lambda`$ | Exact $`p_0(2)`$ | Exact $`p_0(4)`$ | Exact $`p_0(6)`$ | Return Ratio vs $`\{3,4,3,4\}`$ at $`2t = 6`$ |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Finite 24-cell skeleton (compact)** | 8 | 60 | `2.000000` (tangent cube) | 1.00 (finite) | `0.1250000` | `0.0585938` | `0.0456543` | **90.1× more trapped** |
| **Flat 3D $`\mathbb{Z}^3`$ (`{4,3,4}`)** | 6 | 12 | `1.000000` | 1.00 (poly) | `0.1666667` | `0.0694444` | `0.0398663` | **78.7× more trapped** |
| **Flat 4D $`D_4`$ (`{3,3,4,3}` vertices)** | 24 | 1,128 | `0.000000` | 1.00 (poly) | `0.0416667` | `0.0101997` | `0.0047673` | **9.41× more trapped** |
| **24-Regular Bethe tree $`C_2^{*24}`$** | 24 | **0** | N/A (tree) | 23.00 | `0.0416667` | `0.0033999` | `0.0003439` | 0.68× (zero loops) |
| **3D Hyp $`\{3, 4, 4\}`$ (2D cusp)** | 8 | 12 | `2.000000` | 5.00 | `0.1250000` | `0.0351563` | `0.0127563` | **25.2× more trapped** |
| **4D Hyp $`\{3, 4, 3, 4\}`$ (3D cusp)** | **24** | **96** | **`0.000000`** | **18.28** | `0.0416667` | **`0.0039786`** | **`0.0005066`** | **1.00× (baseline)** |

Look at the direct degree-matched comparison between **Flat 4D $`D_4`$** and **4D Hyperbolic $`\{3, 4, 3, 4\}`$** (both degree 24, both exact `0.000000` $`O(a^2)`$ isotropy error):

- At step 2, both start at exact $`1/24 = 0.0416667`$.
- By step 4, flat $`D_4`$ is already **2.56× more trapped** (`0.0101997` vs `0.0039786`).
- By step 6, flat $`D_4`$ is **9.41× more trapped** (`0.0047673` vs `0.0005066`), while $`\{3, 4, 3, 4\}`$ drains within `1.47×` of the loopless 24-regular Bethe tree (`0.0005066` vs `0.0003439`) **while retaining 96 closed 4-cycles per vertex and flat 3D cubic horospheres**.

Notice also the exact shell formula verified for 3D $`\{3, 4, 4\}`$: $`|\partial B_0(\{3, 4, 4\})| = 1`$ and $`|\partial B_r(\{3, 4, 4\})| = 8, 44, 224, 1124, \dots = 9 \cdot 5^{r-1} - 1`$ for $`r \ge 1`$, contrasted with $`\{3, 4, 3, 4\}`$'s exact Steinberg shells $`1, 24, 456, 8376, \dots`$ (`Vibe.CuspGrowth`).

---

## 4. Machine-Checked Structural Pathways Into `{3, 4, 3, 4}`

Three exact algebraic pathways into $`\{3, 4, 3, 4\}`$ and one impossibility trap are formalized directly in `Vibe.ClosureSelectionAndPhysicalPinch`:

1. **16-Fold Mirror Doubling From the 10-Facet Semi-Ideal Orthant $`P^4`$ and Exact Rank-5 Gram Spectrum (`thm_cspp_p4_orthant_16fold_doubling_to_24cell`):** Intersecting the ideal 24-cell $`\{|x_i| + |x_j| \le 1\}`$ with the positive orthant $`\{x_i \ge 0\}`$ yields the exact 10-facet right-angled hyperbolic 4-polytope $`P^4`$ (4 coordinate mirror walls $`x_i = 0`$ + 6 positive $`D_4`$ walls $`x_i + x_j = 1`$, **5 finite vertices** lying on the coordinate walls plus **5 ideal vertices** on $`S^3`$, volume $`\pi^2 / 12`$). Reflecting $`P^4`$ across its 4 orthogonal coordinate mirrors ($`C_2^4`$, $`2^4 = 16`$ copies) maps the 6 positive pairwise facets onto all **24 exact $`D_4`$ walls**, maps the 5 ideal vertices onto all **24 exact ideal corners** ($`8`$ axis tips + $`16`$ half-steps), and dissolves all 5 finite vertices *as vertices* (`v_0 = (0, 0, 0, 0)` enters the 24-cell center while `v_1..v_4` become midpoints of the 32 boundary edges crossing the coordinate mirrors `x_k = 0`), leaving strictly 24 ideal vertices and zero finite vertices. The same theorem proves that every facet of the 24-cell meets strictly `8` orthogonal adjacent facets (giving the merged two-cell face count $`24 + 24 - 2 - 8 = 38`$ and Euler identity $`42 - 168 + 164 - 38 = 0`$), and proves the exact cubic minimal polynomial $`G (G - 12 I)(G + 24 I) = G^3 + 12 G^2 - 288 G = 0`$ of the $`24 \times 24`$ Lorentzian wall-normal Gram matrix $`G_{ab} = r_a \cdot r_b - 1`$ alongside $`\mathrm{Tr}(G) = 24`$ and $`\mathrm{Tr}(G^2) = 1{,}152`$, uniquely pinning its rank-5 spectrum $`\{-24\,(\times 1),\; +12\,(\times 4),\; 0\,(\times 19)\}`$.
2. **8D Octonion Fano-Plane Crystallization (`thm_cspp_octonion_fano_crystallization`):** Across all $`8 \times 8`$ basis pairs of the 8D octonions $`\mathbb{O}`$, every product has unit sign $`\pm 1`$ and obeys left, right, and flexible alternativity. Across the duplicate-free, strictly ordered, exhaustive list of all $`\binom{7}{3} = 35`$ unordered imaginary basis triples, **strictly 7 triples are associative** and **strictly 28 triples anti-associate** ($`(e_i e_j) e_k = - e_i (e_j e_k)`$). All **7 distinct Fano lines** $`\{0, a, b, c\}`$ are certified duplicate-free, closed under multiplication, and associative on all $`4^3 = 64`$ triples, embedding 7 exact associative quaternion subalgebras $`\mathbb{H} \subset \mathbb{O}`$ whose Hurwitz unit ring gives the 24-cell.
3. **Pre-Contrast Fixed-Point Trap, Exogenous Ternary Minimality, `{3, 4, 4}` Anisotropy, and 7-Filter Sequential Non-Redundancy (`thm_cspp_precontrast_trap_and_seven_stage_nonredundancy`):** For any fixed neutral point $`r(z) = z`$, every iterate satisfies $`r^k(z) = z`$ (no internal map inside a 1-element ground can produce polarity). Adjoining a single active witness $`a \neq z`$ with $`r(a) \neq a`$ under an involution $`r^2 = \mathrm{id}`$ forces $`|A| \ge 3`$ (achieved minimally by $`\{-1, 0, +1\}`$). Next, the 8 octahedral wall normals of 3D $`\{3, 4, 4\}`$ fail $`O(a^2)`$ isotropy ($`8 \neq 24`$). Finally, sequential algebraic witnesses aligned 1-to-1 with Filters 1 through 7 in [why-this-closure-uniqueness-and-alternatives.md](why-this-closure-uniqueness-and-alternatives.md) confirm that no filter is redundant:
   - **Filter 1:** non-reversible `monoidCollapse` and non-associative octonions.
   - **Filter 2:** bijective non-involutive `directedStep` on $`\mathbb{Z}`$.
   - **Filter 3:** amenable flat 4D $`\{3, 4, 3, 3\}`$.
   - **Filter 4:** compact 4D $`\{5, 3, 3, 4\}`$ and semi-ideal 10-facet $`P^4`$.
   - **Filter 5:** $`120^\circ`$ 5D $`\{3, 3, 3, 4, 3\}`$ and 3D $`\{3, 3, 6\}`$.
   - **Filter 6:** right-angled 3D $`\{3, 4, 4\}`$ with a 2D cusp.
   - **Filter 7:** the non-trivial **$`\bmod 3`$ congruence quotient of $`W_{24}`$** (`reflectMod3`), which obeys all 24 involutions and all 96 orthogonal wall commutators over $`\mathbb{Z}/3\mathbb{Z}`$ while wrapping opposite-wall bounces back to $`c_0`$ in 2 round-trips versus exact coordinate `577` over $`\mathbb{Z}`$.

---

## 5. Epistemic Grading of the Five Selection Lenses

| Selection Lens | What Is Proved (Tier A / Tier B) | External Inputs and Open Boundaries (Tier C) |
| :--- | :--- | :--- |
| **Plenitude and Physical Pinch** | Exact `27 → 6 → 2` all-dimension regular hyperbolic collapse and Lean-certified algebraic pinch identities (`thm_cspp_complete_regular_hyperbolic_census`, `thm_cspp_physical_pinch_unique_3434`) | Continuum orbital calculus and linearized GR graviton kinematics enter as external physical inputs. Whether a wider mathematical plenitude of non-regular substrates exists remains open |
| **Extremal Economy** | Exact `16×` completion of 10-facet $`P^4`$ into the 24-cell (`thm_cspp_p4_orthant_16fold_doubling_to_24cell`) and minimal ternary neutral alphabet ($`\lvert A \rvert = 3`$) | Kolpakov's (2012) minimal ideal 4-volume ($`4\pi^2/3`$, 24 walls) is an external theorem. Why nature would optimize ideal right-angled volume rather than another cost functional remains open |
| **Binding-vs-Release Balance** | Exact `9.41×` lower step-6 return trapping than degree-matched flat $`D_4`$, `96` closed 4-cycles vs `0` on Bethe tree, exact `0.000000` $`O(a^2)`$ error | Deriving full interacting 3+1D Standard Model and nonlinear Einstein gravity from bare $`U`$ remains open |
| **Participatory Fixed Point** | Unique regular hyperbolic substrate simultaneously supporting flat 3D cubic horosphere sheets, $`d = 3`$ stability, closed 2-faces, and $`18^b`$ open sink | Proving bare $`U`$ dynamically sustains self-maintaining observers remains open |
| **Brute Foundational Bedrock** | Every formal theorem stands with zero tunable geometric parameters and zero reliance on an outside meta-chooser | Any consistent formal theory rich enough for arithmetic cannot prove its own consistency from within (nor non-circularly justify its starting axioms), alongside `Fin 4` `QualiaIndependence` |
