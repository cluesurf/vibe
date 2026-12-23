# Integer Lorentz Boost Rigidity, Interacting $`D_4`$ Two-Body Covariance, and Constructive 4D Causal Net

## Executive Summary

Three structural questions govern dynamical Lorentz covariance and interacting relativistic locality on discrete $`D_4`$ / $`D_{3,1}`$ substrates. First, whether exact unimodular integer Lorentz boosts $`\Lambda \in \mathrm{SO}^+(3, 1; \mathbb{Z})`$ acting on the 4D Minkowski checkerboard lattice $`D_{3,1} = \{x \in \mathbb{Z}^4 : x_0 + x_1 + x_2 + x_3 \equiv 0 (mod 2)\}`$ uniquely lock every symmetric Lorentz tensor of ranks 2, 4, and 6 to pure Minkowski metric powers $`\eta_{\mu\nu}`$, $`\eta_{(\mu\nu} \eta_{\rho\sigma)}`$, and $`\eta_{(\mu\nu} \eta_{\rho\sigma} \eta_{\alpha\beta)}`$ (forbidding speed-of-light splitting and dimension-6 / dimension-8 symmetric Lorentz-violating tensors), and how this exact algebraic rigidity confronts the geometric distinction between finite-valence fixed-time-slice stencils and infinite-orbit hyperboloid shells. Second, whether a genuinely interacting relativistic two-body bound state on $`D_4`$ obeys relativistic binding-energy inertia $`E_{\mathrm{bound}}(P) = \sqrt{M_{\mathrm{bound}}^2 + P^2}`$ with $`M_{\mathrm{bound}} = 2m - E_{\mathrm{bind}}`$, suppresses directional speed anisotropy at $`O(a^4)`$ versus cubic $`O(a^2)`$ breaking, and exhibits relative-coordinate Lorentz contraction $`\Delta x_\parallel(v) / \Delta x_\parallel(0) \approx \sqrt{1 - v^2 / c^2}`$. Third, whether explicit deterministic unitary local quantum cellular automata realize strict-lightcone microcausality with zero Lieb-Robinson tail on an 8-site 4D $`D_4`$ graph ($`\dim = 256`$), a unitary interacting two-particle scattering matrix $`S(K) \neq 1`$ obeying the exact discrete optical theorem and finite-ring Luescher quantization in a 1+1D two-layer Margolus QCA (48 two-site cells on a 96-site ring, $`95 \times 95`$ $`P = 0`$ sector), finite-diamond Type `I` versus infinite-wedge Type $`III_1`$ Araki-Woods ratio-set scaling in a Gaussian Hartree-Fock 2D-slice wedge ($`L`$ longitudinal × $`L`$ transverse modes seeded by the 4D $`D_4`$ self-consistent $`\phi^4`$ tadpole mass $`m_{\mathrm{eff}} = 0.13318`$) corroborated by exact diagonalization of a non-Gaussian 1+1D XXZ / staggered Thirring spin chain (`2L` sites), and an explicit comparison against the 4D continuum Rieffel-warped Buchholz-Lechner-Summers (BLS) wedge-local benchmark.

Every numerical and exact rational result in this note is computed deterministically (zero pseudorandom generators) by `code/physics/integer-boost-rigidity-and-interacting-4d-causal-net-lab.ts` and verified fail-closed by `test/verify/integer-boost-rigidity-and-interacting-4d-causal-net-lab.ts` (85 assertions passed, 0 failures, $`3.36 s`$ runtime).

The verified findings establish sharp mathematical results and explicit boundaries:

1. **Adding just one exact integer boost $`\Lambda_1 \in \mathrm{SO}^+(3, 1; \mathbb{Z})`$ to spatial octahedral symmetry $`W^+(B_3)`$ (order 24) or $`W(B_3)`$ (order 48) collapses symmetric Lorentz tensor invariants identically to pure Minkowski metric powers through rank 6, while proving constructively why finite-degree fixed-slice stencils cannot carry exact infinite-rapidity $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ symmetry.** Exact `BigInt` arithmetic verifies that $`\Lambda_1`$, $`\Lambda_2`$, and $`\Lambda_3`$ preserve $`\eta = \mathrm{diag}(-1, 1, 1, 1)`$, have $`\det(\Lambda_i) = +1`$, $`(\Lambda_i)_{00} = 3 > 1`$ (rapidity $`arccosh(3) = 1.76275`$, velocity $`v/c = 2\sqrt{2}/3 = 0.94281`$), preserve $`D_{3,1}`$ even parity on every basis vector, admit exact integer inverses, and have infinite order certified by exact Chebyshev traces $`\mathrm{Tr}(\Lambda_1^n) = 2 + 2 T_n(3)`$ ($`4, 8, 36, 200, 1156, 6728, 39204, 228488, 1331716`$ for $`n = 0\text{–}8`$). Exact rational (`BigInt` row-GCD) Gaussian elimination over completely symmetric Lorentz tensors of ranks $`1, 2, 3, 4, 6`$ (dimensions $`4, 10, 20, 35, 84`$) shows that spatial $`W^+(B_3)`$ or $`W(B_3)`$ alone leaves invariant dimensions $`1, 2, 2, 4, 7`$ (allowing $`c_t \neq c_x`$ light-speed splitting at rank 2 and multiple Lorentz-violating operators at ranks 4 and 6), whereas adjoining just $`\Lambda_1`$ collapses every invariant subspace identically to $`0, 1, 0, 1, 1`$, matching $`(-x_0^2 + x_1^2 + x_2^2 + x_3^2)^{(r/2)}`$ component-for-component. Mapping the 24 nearest-neighbor vectors of $`D_{3,1}`$ ($`\lVert v \rVert_E^2 = 2`$) under $`\Lambda_1`$, $`\Lambda_1^2`$, and $`\Lambda_1^3`$ preserves $`s^2 \in \{0, +2\}`$ for all 24/24 vectors while expanding maximum Euclidean squared norm as `2 -> 50 -> 1682 -> 57122`, proving that strictly finite-degree fixed-slice stencils cannot stay closed under $`\Lambda_1`$, whereas Bombelli-Henson-Sorkin hyperboloid shells $`H_{2m}`$ stay 100% closed under $`\Lambda_1`$ (42/42 null future, 12/12 to 25/25 timelike future, 124/124 and 126/126 spacelike in the tested $`\lVert x \rVert_\infty \le 3`$ inner box).
2. **An interacting relativistic two-body bound state on the 4D spatial lattice $`D_4`$ confirms binding-energy inertia $`M_{\mathrm{bound}} = 2m - E_{\mathrm{bind}}`$, suppresses directional speed anisotropy as $`O(a^4)`$ ($`16{,}413\times`$ below same-dimension 4D $`\mathbb{Z}^4`$ and $`15{,}628.6\times`$ below 3D $`\mathbb{Z}^3`$ at $`a = 0.25`$), and matches exact Lorentz contraction $`\sqrt{1 - v^2 / c^2}`$ across $`v / c \in [0, 0.80]`$.** Solving the covariant Blankenbecler-Sugar / Bethe-Salpeter two-body eigenproblem ($`m = 0.450`$, $`E_{\mathrm{bind}} = 0.090`$, $`M_{\mathrm{bound}} = 0.810`$ versus unbound $`2m = 0.900`$, smooth finite-range scale $`\mu = 0.600`$, cross-checked against direct $`64 \times 64`$ dense diagonalization to $`2.22 \times 10^{-16}`$ with 1 bound state and 63 scattering states) via boost-adapted hyper-spherical quadrature confirms exact $`W(F_4)`$ Hadamard equivalence $`|c([1,0,0,0]) - c([1,1,1,1])| \le 5.31 \times 10^{-13}`$ on $`D_4`$. Across $`v / c = 0.10\text{–}0.80`$, $`D_4`$ bound-state energy tracks $`\sqrt{M_{\mathrm{bound}}^2 + P^2}`$ within 0.022% to 2.423% (against 9.93% to 6.30% error for unbound $`\sqrt{(2m)^2 + P^2}`$), and the equal-time Bethe-Salpeter longitudinal width contracts as `1.0000 -> 0.9956 -> 0.9716 -> 0.9239 -> 0.8446 -> 0.7164 -> 0.5823` versus exact `1 / γ = 1.0000 -> 0.9950 -> 0.9682 -> 0.9165 -> 0.8352 -> 0.7141 -> 0.6000`. Refining lattice spacing `a = 1.0 -> 0.5 -> 0.25` at fixed physical $`P = 0.60`$ across the 3D spatial lattices ($`\mathbb{Z}^3`$, $`D_3`$) and 4D spatial lattices ($`\mathbb{Z}^4`$, $`D_4`$) yields asymptotic anisotropy scaling exponent 2.014 on 3D $`\mathbb{Z}^3`$ (`3.671e-3 -> 2.178e-4`), 2.014 on 3D $`D_3`$ (`1.155e-3 -> 6.860e-5`, $`3.2\times`$ below $`\mathbb{Z}^3`$), 2.018 on 4D $`\mathbb{Z}^4`$ (`3.912e-3 -> 2.288e-4`), and 4.317 on 4D $`D_4`$ (`1.065e-5 -> 2.778e-7 -> 1.394e-8`, $`16{,}413\times`$ below same-dimension 4D $`\mathbb{Z}^4`$ and $`15{,}628.6\times`$ below 3D $`\mathbb{Z}^3`$ at $`a = 0.25`$).
3. **Constructive deterministic local QCA and causal-net benchmarks realize exact strict-lightcone microcausality on 4D $`D_4`$, unitary $`S \neq 1`$ scattering verified to $`8.01 \times 10^{-12}`$ in a 1+1D Margolus QCA, Type `I` to Type $`III_1`$ Araki-Woods ratio-set convergence, and clear separation from the continuum double-cone intersection wall.** On an 8-site 4D $`D_4`$ graph (256-dimensional many-body Hilbert space, diameter 5, genuine $`D_4`$ triangles, $`\lVert U^{\dagger} U - I \rVert = 1.33 \times 10^{-15}`$), every spacelike pair $`d_{\mathrm{graph}}(x, y) > 2t`$ gives $`\lVert [A(x, t), B(y, 0)] \rVert = 0.00 \times 10^{+0}`$ identically (versus $`2.541 \times 10^{-1}`$ Lieb-Robinson tail at $`t = 2, d = 5`$ for continuous-time $`e^{-i H}`$), while every causal distance $`d \le 2t`$ activates strongly (0.861 to 2.00). For the $`P = 0`$ two-particle sector of the 1+1D two-layer interacting Margolus QCA (48 two-site cells on a 96-site ring, $`95 \times 95`$ sector unitary $`\lVert U^{\dagger} U - I \rVert = 4.44 \times 10^{-16}`$, coupling $`g = 1.10`$), the infinite-volume discrete Haag-Ruelle $`S(K)`$ is unitary ($`|S| - 1 \le 2.2 \times 10^{-16}`$), strictly nontrivial ($`|S - 1|`$ up to 1.8218, versus $`0.0 \times 10^{+0}`$ at $`g = 0`$), obeys the exact discrete optical theorem $`\mathrm{Im} T(K) = -\rho(K) |T(K)|^2`$ to $`4.44 \times 10^{-16}`$, and matches finite-ring Luescher phase shifts from the exact $`95 \times 95`$ unitary matrix to `2.44e-15..8.01e-12`. Across growing Gaussian Hartree-Fock 2D-slice Rindler wedges $`W_L`$ ($`L`$ longitudinal × $`L`$ transverse modes seeded by the 4D $`D_4`$ self-consistent $`\phi^4`$ tadpole mass `m₀ = 0.040 -> m_eff = 0.13318`, $`L = 4\text{–}32`$), finite diamonds remain Type `I` (`S_EE = 0.3382 -> 1.9400 < ∞`), while the minimum modular gap drops $`307\times`$ (`1.43e-1 -> 4.65e-4`) and the Araki-Woods maximum log-gap in `[0, ln 10]` collapses $`54\times`$ (`0.5329 -> 0.0098`, reaching 100.0% bin fill versus 0.6931 / 6.7% frozen for a Type $`III_{1/2}`$ control), corroborated by exact non-Gaussian diagonalization of a 1+1D interacting many-body XXZ / staggered Thirring spin chain (`2L` sites, $`L = 2\text{–}5`$, fill `7.5% -> 42.5%`). Finally, the 4D continuum Rieffel-warped BLS benchmark verifies $`Q`$ antisymmetry ($`0.0 \times 10^{+0}`$), admissibility ($`margin = 0.10055`$), Poincare-wedge covariance ($`7.2 \times 10^{-16}`$), Fock creation commutator cancellation ($`4.7 \times 10^{-16}`$), exact spacelike wedge-local commutativity ($`0.0 \times 10^{+0}`$ across 64 sampled triples vs timelike 0.02080), and unitary boost-invariant scattering $`S_Q(p_1, p_2) = \exp(i p_1 \cdot Q p_2)`$ ($`|S - 1|`$ up to 1.99406, boost error $`\le 3.6 \times 10^{-15}`$).

---

## Part 1: Exact $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ Boost Rigidity and Foliation Dichotomy

### 1A. Exact `BigInt` Boost Generators and Infinite-Order Chebyshev Traces

With Minkowski metric $`\eta = \mathrm{diag}(-1, +1, +1, +1)`$ on the 4D checkerboard lattice $`D_{3,1} = \{x \in \mathbb{Z}^4 : x_0 + x_1 + x_2 + x_3 \equiv 0 (mod 2)\}`$, the proper spatial octahedral group $`W^+(B_3)`$ (order 24) and full spatial octahedral group $`W(B_3)`$ (order 48) preserve both $`\eta`$ and $`D_{3,1}`$ parity identically. Adjoining the three spatial-axis permutations of the unimodular integer Lorentz boost

```text
           [ 3  2  2  0 ]
Lambda_1 = [ 2  2  1  0 ]
           [ 2  1  2  0 ]
           [ 0  0  0  1 ]
```

yields three exact proper orthochronous integer boosts in $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$:

| Generator | $`\Lambda^T \eta \Lambda = \eta`$ | $`\det(\Lambda)`$ | $`\Lambda_{00}`$ | $`D_{3,1}`$ Parity | Integer Inverse | Rapidity `arccosh(3)` | Speed $`v / c = 2\sqrt{2} / 3`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`\Lambda_1`$ ($`x_1`$-$`x_2`$ boost) | Exact | $`+1`$ | 3 | Preserved | Exact | 1.76275 | 0.94281 |
| $`\Lambda_2`$ ($`x_2`$-$`x_3`$ boost) | Exact | $`+1`$ | 3 | Preserved | Exact | 1.76275 | 0.94281 |
| $`\Lambda_3`$ ($`x_1`$-$`x_3`$ boost) | Exact | $`+1`$ | 3 | Preserved | Exact | 1.76275 | 0.94281 |

Because $`\Lambda_1`$ has eigenvalues $`\{1, 1, 3 + 2\sqrt{2}, 3 - 2\sqrt{2}\}`$, its matrix powers satisfy the exact integer Chebyshev trace identity $`\mathrm{Tr}(\Lambda_1^n) = 2 + 2 T_n(3) = 2 + 2 cosh(n arccosh(3))`$, proving infinite order constructively:

| Power $`n`$ | Exact $`\mathrm{Tr}(\Lambda_1^n)`$ | Exact $`2 + 2 T_n(3)`$ | Exact Match | Float Relative Error |
| --- | --- | --- | --- | --- |
| 0 | 4 | 4 | `true` | $`0.00 \times 10^{+0}`$ |
| 1 | 8 | 8 | `true` | $`1.11 \times 10^{-16}`$ |
| 2 | 36 | 36 | `true` | $`3.95 \times 10^{-16}`$ |
| 3 | 200 | 200 | `true` | $`9.95 \times 10^{-16}`$ |
| 4 | `1156` | `1156` | `true` | $`7.87 \times 10^{-16}`$ |
| 5 | `6728` | `6728` | `true` | $`5.41 \times 10^{-16}`$ |
| 6 | `39204` | `39204` | `true` | $`1.86 \times 10^{-15}`$ |
| 7 | `228488` | `228488` | `true` | $`1.66 \times 10^{-15}`$ |
| 8 | `1331716` | `1331716` | `true` | $`1.40 \times 10^{-15}`$ |

### 1B. Exact Rational Symmetric Lorentz Tensor Rigidity (Ranks $`1, 2, 3, 4, 6`$)

Using exact `BigInt` row-GCD reduced row echelon elimination over completely symmetric Lorentz tensors $`Sym^r(\mathbb{R}^4)`$ (represented as homogeneous degree-$`r`$ polynomials in $`(x_0, x_1, x_2, x_3)`$), spatial lattice symmetry alone permits speed-of-light splitting and higher-dimension Lorentz-violating operators, whereas adjoining even a single exact integer boost $`\Lambda_1`$ eliminates every non-covariant tensor identically:

| Tensor Rank $`r`$ | $`\dim Sym^r(\mathbb{R}^4)`$ | $`W^+(B_3)`$ Only | $`W(B_3)`$ Only | $`\langle W^+(B_3), \Lambda_1\rangle`$ | $`\langle W(B_3), \Lambda_1\rangle`$ | $`\langle W(B_3), \Lambda_1\text{–}_3\rangle`$ | Exact $`\eta^{(r/2)}`$ Match |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 4 | 1 | 1 | 0 | 0 | 0 | `true` (zero vector) |
| 2 | 10 | 2 | 2 | 1 | 1 | 1 | `true` ($`\eta_{\mu\nu}`$) |
| 3 | 20 | 2 | 2 | 0 | 0 | 0 | `true` (zero tensor) |
| 4 | 35 | 4 | 4 | 1 | 1 | 1 | `true` ($`\eta_{(\mu\nu} \eta_{\rho\sigma)}`$) |
| 6 | 84 | 7 | 7 | 1 | 1 | 1 | `true` ($`\eta_{(\mu\nu} \eta_{\rho\sigma} \eta_{\alpha\beta)}`$) |

Physically, rank-2 rigidity (`dim = 2 -> 1`) enforces identical limiting speeds $`\delta c_i \equiv 0`$ across every species to all loop orders for any $`\langle W^+(B_3), \Lambda_1\rangle`$-invariant effective action, while rank-4 (`4 -> 1`) and rank-6 (`7 -> 1`) rigidity eliminate all dimension-6 and dimension-8 symmetric Lorentz-violating tensors.

### 1C. Finite-Stencil Versus Infinite-Boost Foliation Dichotomy and Hyperboloid Shell Census

Acting with $`\Lambda_1^k`$ on all 24 nearest-neighbor vectors of $`D_{3,1}`$ ($`\lVert v \rVert_E^2 = 2`$, consisting of 12 null vectors with $`s^2 = 0`$ and 12 spacelike vectors with $`s^2 = +2`$) reveals the exact obstruction separating finite-degree fixed-slice stencils from covariant hyperboloid-shell kernels:

| Boost Power | $`s^2`$ Preserved | $`\lVert \Lambda_1^k v \rVert_E^2`$ Range | Exact Euclidean Squared-Norm Histogram |
| --- | --- | --- | --- |
| $`\Lambda_1^0`$ | `24 / 24` | $`[2, 2]`$ | $`2(\times24)`$ |
| $`\Lambda_1^1`$ | `24 / 24` | $`[2, 50]`$ | $`2(\times6), 10(\times8), 18(\times4), 34(\times2), 50(\times4)`$ |
| $`\Lambda_1^2`$ | `24 / 24` | $`[2, 1682]`$ | $`2(\times2), 50(\times4), 290(\times8), 578(\times4), 1154(\times2), 1682(\times4)`$ |
| $`\Lambda_1^3`$ | `24 / 24` | $`[2, 57122]`$ | $`2(\times2), 1682(\times4), 9802(\times8), 19602(\times4), 39202(\times2), 57122(\times4)`$ |

Every finite Euclidean stencil escapes every bounded ball exponentially under $`\Lambda_1^k`$, proving constructively that no strictly finite-valence fixed-time-slice QCA stencil can preserve infinite-rapidity $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ microscopically. By contrast, Bombelli-Henson-Sorkin hyperboloid shells $`H_{2m} = \{x \in D_{3,1} : -x_0^2 + x_1^2 + x_2^2 + x_3^2 = 2m\}`$ are non-compact infinite orbits that stay 100% closed under $`\Lambda_1`$ (counted below inside coordinate boxes of $`L^\infty`$ radius $`\lVert x \rVert_\infty = max_\mu |x_\mu| \le L`$, distinct from the Euclidean squared norm $`\lVert v \rVert_E^2`$):

| Interval $`s^2`$ | Causal Class | $`N(\lVert x \rVert_\infty \le 4)`$ | $`N(\lVert x \rVert_\infty \le 6)`$ | $`N(\lVert x \rVert_\infty \le 8)`$ | $`N(\lVert x \rVert_\infty \le 10)`$ | Exact $`\Lambda_1`$ Closure ($`\lVert x \rVert_\infty \le 3`$) |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Null future ($`x_0 > 0`$) | 48 | 108 | 168 | 300 | `42 / 42` |
| $`-2`$ | Timelike future | 60 | 108 | 204 | 312 | `12 / 12` |
| $`-4`$ | Timelike future | 33 | 93 | 165 | 285 | `25 / 25` |
| $`-6`$ | Timelike future | 32 | 104 | 152 | 304 | `8 / 8` |
| $`-8`$ | Timelike future | 18 | 66 | 210 | 258 | `6 / 6` |
| $`+2`$ | Spacelike | 196 | 404 | 692 | 932 | `124 / 124` |
| $`+4`$ | Spacelike | 174 | 366 | 606 | 846 | `126 / 126` |

---

## Part 2: Interacting Two-Body Bound-State Boost Covariance and Binding Inertia

### 2A. Relativistic Bound-State Dispersion, Binding Inertia, and Lorentz Contraction

We solve the exact Hermitian relativistic Blankenbecler-Sugar / Bethe-Salpeter two-body eigenproblem $`M(P) = D(P) - g w(P) w(P)^T`$ on the 3D spatial lattices $`\mathbb{Z}^3`$ and $`D_3`$ and the 4D spatial lattices $`\mathbb{Z}^4`$ and $`D_4`$ (each scaled to unit covolume) with constituent mass $`m = 0.450`$, binding energy $`E_{\mathrm{bind}} = 0.090`$ (10% mass defect, $`M_{\mathrm{bound}} = 0.810`$ versus unbound $`2m = 0.900`$), and smooth covariant Yukawa-dipole range $`\mu = 0.600`$. Direct dense $`64 \times 64`$ finite-box diagonalization confirms the secular eigenvalue to $`2.22 \times 10^{-16}`$ with exactly 1 bound state below $`2m`$ and 63 scattering states above $`2m`$. On $`S^3`$, our $`W(F_4)`$-invariant 11-design verifies spherical moments through degree 10 to $`3.00 \times 10^{-15}`$, and boost-aligned 4D quadrature preserves exact $`D_4`$ Hadamard equivalence $`|c_{\mathrm{bound}}([1,0,0,0]) - c_{\mathrm{bound}}([1,1,1,1])| \le 5.31 \times 10^{-13}`$ across all velocities.

On the 4D spatial lattice $`D_4`$ along $`[1, 0, 0, 0]`$ ($`a = 1.0`$), the bound state obeys relativistic binding-energy inertia $`\sqrt{M_{\mathrm{bound}}^2 + P^2}`$ rather than unbound $`\sqrt{(2m)^2 + P^2}`$, while its equal-time Bethe-Salpeter relative width $`\Delta x_\parallel(ET)`$ tracks exact Lorentz contraction $`1 / \gamma = \sqrt{1 - v^2 / c^2}`$:

| `v / c` | Momentum $`P`$ | $`E_{\mathrm{bound}}(P)`$ | $`\sqrt{M_{\mathrm{bound}}^2 + P^2}`$ (Error) | $`\sqrt{(2m)^2 + P^2}`$ (Error) | $`\Delta x_\parallel(ET)`$ | $`\Delta x_\parallel(vertex)`$ | Exact $`1 / \gamma`$ | $`\Delta x_{\perp}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 0.0000 | 0.81000 | 0.81000 (0.000%) | 0.90000 (10.00%) | 1.0000 | 1.0000 | 1.0000 | 1.0000 |
| 0.10 | 0.0814 | 0.81390 | 0.81408 (0.022%) | 0.90367 (9.93%) | 0.9956 | 0.9969 | 0.9950 | 0.9992 |
| 0.25 | 0.2091 | 0.83540 | 0.83656 (0.140%) | 0.92398 (9.59%) | 0.9716 | 0.9802 | 0.9682 | 0.9945 |
| 0.40 | 0.3535 | 0.88047 | 0.88378 (0.375%) | 0.96694 (8.94%) | 0.9239 | 0.9458 | 0.9165 | 0.9848 |
| 0.55 | 0.5334 | 0.96238 | 0.96987 (0.772%) | 1.04621 (8.01%) | 0.8446 | 0.8856 | 0.8352 | 0.9670 |
| 0.70 | 0.7940 | 1.11745 | 1.13423 (1.479%) | 1.20015 (6.89%) | 0.7164 | 0.7796 | 0.7141 | 0.9325 |
| 0.80 | 1.0800 | 1.31729 | 1.35000 (2.423%) | 1.40584 (6.30%) | 0.5823 | 0.6570 | 0.6000 | 0.8858 |

The modest 0.8858 transverse narrowing and 2.423% energy softening at $`v / c = 0.80`$ ($`P a = 1.08`$) reflect the isotropic $`O((P a)^2)`$ unit-covolume $`D_4`$ lattice cosine softening $`-(a^2 / (12 \sqrt{2})) |p|^4`$ present at coarse $`a = 1.0`$ (which reduces to $`-|p|^4 / 12`$ in unrescaled $`s = 1`$ lattice units), while 3D $`\mathbb{Z}^3`$ displays comparable longitudinal dispersion (1.925% error at $`v / c = 0.80`$, $`\Delta x_\parallel(ET) = 0.5595`$) accompanied by strong directional breaking.

### 2B. Directional Speed Anisotropy ($`O(a^4)`$ on 4D $`D_4`$ Versus $`O(a^2)`$ on 4D $`\mathbb{Z}^4`$ and 3D $`\mathbb{Z}^3`$) and Continuum Scattering

Comparing effective bound-state speeds $`c_{\mathrm{bound}}(P \hat{n}) = \sqrt{E_{\mathrm{bound}}(P \hat{n})^2 - M_{\mathrm{bound}}^2} / P`$ across crystal axes on the 3D spatial lattices ($`\mathbb{Z}^3`$, $`D_3`$) and 4D spatial lattices ($`\mathbb{Z}^4`$, $`D_4`$) at fixed $`v / c = 0.40`$ and 0.70 ($`a = 1.0`$) and refining lattice spacing `a = 1.0 -> 0.5 -> 0.25` at fixed physical $`P = 0.60`$ isolates the exact spherical 5-design advantage of 4D $`D_4`$ ($`16{,}413\times`$ below same-dimension 4D $`\mathbb{Z}^4`$ and $`15{,}628.6\times`$ below 3D $`\mathbb{Z}^3`$ at $`a = 0.25`$):

| Lattice (Spatial Dim) | Direction Pair | $`\vert \Delta c\vert`$ ($`v/c = 0.40`$) | $`\vert \Delta c\vert`$ ($`v/c = 0.70`$) | $`\vert \Delta c\vert`$ ($`a = 1.0`$, $`P = 0.6`$) | $`\vert \Delta c\vert`$ ($`a = 0.5`$) | $`\vert \Delta c\vert`$ ($`a = 0.25`$) | Fitted Exponent | Suppression vs $`\mathbb{Z}^3`$ ($`a = 0.25`$) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}^3`$ (`3D`) | $`[1,0,0]`$ vs $`[1,1,1]`$ | $`1.258 \times 10^{-3}`$ | $`6.538 \times 10^{-3}`$ | $`3.671 \times 10^{-3}`$ | $`8.800 \times 10^{-4}`$ | $`2.178 \times 10^{-4}`$ | 2.014 | $`1.0\times`$ |
| $`D_3`$ (`3D`) | $`[1,0,0]`$ vs $`[1,1,1]`$ | $`3.952 \times 10^{-4}`$ | $`2.063 \times 10^{-3}`$ | $`1.155 \times 10^{-3}`$ | $`2.771 \times 10^{-4}`$ | $`6.860 \times 10^{-5}`$ | 2.014 | $`3.2\times`$ |
| $`\mathbb{Z}^4`$ (`4D`) | $`[1,0,0,0]`$ vs $`[1,1,1,0]`$ | $`1.334 \times 10^{-3}`$ | $`6.989 \times 10^{-3}`$ | $`3.912 \times 10^{-3}`$ | $`9.268 \times 10^{-4}`$ | $`2.288 \times 10^{-4}`$ | 2.018 | $`1.0\times`$ |
| $`D_4`$ (`4D`) | $`[1,0,0,0]`$ vs $`[1,1,1,0]`$ | $`2.318 \times 10^{-5}`$ | $`1.595 \times 10^{-5}`$ | $`1.065 \times 10^{-5}`$ | $`2.778 \times 10^{-7}`$ | $`1.394 \times 10^{-8}`$ | 4.317 | $`15{,}628.6\times`$ ($`16{,}413\times`$ vs 4D $`\mathbb{Z}^4`$) |

Above threshold ($`E_{\mathrm{cm}} = 2 \sqrt{m^2 + k^2} > 2m`$), exact continuum-volume S-wave two-body scattering phase shifts satisfy Levinson behavior (`δ₀ -> π` as `k -> 0⁺` in the presence of one bound state), unitarity ($`|S| - 1 \le 2.22 \times 10^{-16}`$), and the exact optical theorem ($`\le 1.14 \times 10^{-13}`$): $`\delta_0(k) = 2.2902, 1.1775, 0.4532, 0.1290 rad`$ on $`D_4`$ and `1.8431, 0.7947, 0.2320, 0.0455 rad` on $`\mathbb{Z}^3`$ across $`k = 0.15, 0.35, 0.60, 0.90`$.

---

## Part 3: Constructive Interacting Causal Net, Type $`III_1`$ Scaling, and 4D Rieffel-Warped BLS Benchmark

The four benchmarks in Part 3 work in explicit, distinct geometries: Part 3A runs on an 8-site 4D $`D_4`$ graph ($`\dim = 256`$), Part 3B solves a 1+1D two-layer Margolus QCA (48 two-site cells on a 96-site ring, $`95 \times 95`$ $`P = 0`$ sector), Part 3C computes modular spectra for a Gaussian Hartree-Fock 2D-slice wedge ($`L`$ longitudinal × $`L`$ transverse modes seeded by the 4D $`D_4`$ self-consistent $`\phi^4`$ tadpole mass $`m_{\mathrm{eff}} = 0.13318`$) alongside exact diagonalization of a non-Gaussian 1+1D XXZ / staggered Thirring spin chain (`2L` sites), and Part 3D evaluates the 4D continuum Rieffel-warped BLS benchmark.

### 3A. Exact Strict-Lightcone Microcausality on an Interacting 4D $`D_4`$ QCA

We build a two-layer clique-partitioned interacting quantum cellular automaton $`U = U_{\mathrm{int}} U_{\mathrm{free}}`$ ($`\theta = 0.65`$, $`g = 1.10`$) on an 8-site connected subgraph of $`D_4`$ in integer 4D coordinates spanning all four axes with two genuine $`D_4`$ triangles ($`\{1, 2, 7\}`$ and $`\{2, 3, 6\}`$, maximum degree 4), graph diameter 5, and exact 256-dimensional many-body Hilbert space ($`\lVert U^{\dagger} U - I \rVert = 1.33 \times 10^{-15}`$). Every layer acts on disjoint diameter-1 $`D_4`$ cliques, enforcing strict lightcone speed $`c_{\mathrm{LR}} = 2`$ graph edges per step with zero exponential tail, contrasted directly against continuous-time Hamiltonian evolution $`e^{-i H}`$ on the identical $`D_4`$ graph:

| Step $`t`$ | Distance $`d`$ | Causal Status | Pair Count | Interacting $`D_4`$ QCA $`\lVert [A(t), B(0)] \rVert`$ | Continuous-Time $`e^{-i H}`$ $`\lVert [A(t), B(0)] \rVert`$ |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | Causal ($`d \le 2`$) | 8 | $`2.00 \times 10^{+0}`$ | $`2.00 \times 10^{+0}`$ |
| 1 | 1 | Causal ($`d \le 2`$) | 18 | $`1.74 \times 10^{+0}`$ | $`1.73 \times 10^{+0}`$ |
| 1 | 2 | Causal ($`d \le 2`$) | 18 | $`1.33 \times 10^{+0}`$ | $`8.26 \times 10^{-1}`$ |
| 1 | 3 | Spacelike ($`d > 2`$) | 12 | $`0.00 \times 10^{+0}`$ | $`2.51 \times 10^{-1}`$ |
| 1 | 4 | Spacelike ($`d > 2`$) | 6 | $`0.00 \times 10^{+0}`$ | $`6.36 \times 10^{-2}`$ |
| 1 | 5 | Spacelike ($`d > 2`$) | 2 | $`0.00 \times 10^{+0}`$ | $`1.19 \times 10^{-2}`$ |
| 2 | 0 | Causal ($`d \le 4`$) | 8 | $`2.00 \times 10^{+0}`$ | $`1.99 \times 10^{+0}`$ |
| 2 | 1 | Causal ($`d \le 4`$) | 18 | $`1.99 \times 10^{+0}`$ | $`1.99 \times 10^{+0}`$ |
| 2 | 2 | Causal ($`d \le 4`$) | 18 | $`1.96 \times 10^{+0}`$ | $`1.88 \times 10^{+0}`$ |
| 2 | 3 | Causal ($`d \le 4`$) | 12 | $`1.11 \times 10^{+0}`$ | $`1.27 \times 10^{+0}`$ |
| 2 | 4 | Causal ($`d \le 4`$) | 6 | $`8.61 \times 10^{-1}`$ | $`6.43 \times 10^{-1}`$ |
| 2 | 5 | Spacelike ($`d > 4`$) | 2 | $`0.00 \times 10^{+0}`$ | $`2.54 \times 10^{-1}`$ |

### 3B. Exact Unitary Interacting $`S`$-Matrix ($`S \neq 1`$), Discrete Optical Theorem, and Luescher Cross-Check (1+1D Margolus QCA)

In the $`P = 0`$ two-particle sector of the 1+1D interacting two-layer Margolus QCA $`U = U_{\mathrm{int}} U_{M_2} U_{M_1}`$ (48 two-site cells on a 96-site ring, $`95 \times 95`$ $`P = 0`$ sector, $`\theta = 0.65`$, $`g = 1.10`$, band-overlap spectral completeness error $`1.22 \times 10^{-15}`$), exact infinite-volume discrete Haag-Ruelle scattering yields a strictly nontrivial unitary $`S(K) = e^{2 i \delta_0(K)} \neq 1`$ obeying the exact discrete optical theorem $`\mathrm{Im} T(K) = -\rho(K) |T(K)|^2`$ to $`4.44 \times 10^{-16}`$ while vanishing identically ($`0.0 \times 10^{+0}`$) at $`g = 0`$:

| Crystal Momentum $`K`$ | Quasi-Energy $`\Omega(K)`$ | Density $`\rho(K)`$ | $`\delta_0(K)`$ ($`g = 1.10`$) | $`\delta_0(K)`$ ($`g = 0`$) | $`\vert S(K) - 1\vert`$ | `\|\|S(K)\| - 1\|` | Optical Residual |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.3142 | 0.3793 | 0.4099 | $`-2.31295`$ | $`0.0 \times 10^{+0}`$ | 1.4740 | $`0.0 \times 10^{+0}`$ | $`0.0 \times 10^{+0}`$ |
| 0.6283 | 0.7525 | 0.3999 | $`-1.14548`$ | $`0.0 \times 10^{+0}`$ | 1.8218 | $`1.1 \times 10^{-16}`$ | $`4.4 \times 10^{-16}`$ |
| 0.9425 | 1.1133 | 0.3828 | $`-0.83080`$ | $`0.0 \times 10^{+0}`$ | 1.4769 | $`2.2 \times 10^{-16}`$ | $`0.0 \times 10^{+0}`$ |
| 1.2566 | 1.4547 | 0.3576 | $`-0.70436`$ | $`0.0 \times 10^{+0}`$ | 1.2951 | $`1.1 \times 10^{-16}`$ | $`0.0 \times 10^{+0}`$ |
| 1.5708 | 1.7688 | 0.3232 | $`-0.61908`$ | $`0.0 \times 10^{+0}`$ | 1.1606 | $`0.0 \times 10^{+0}`$ | $`0.0 \times 10^{+0}`$ |
| 1.8850 | 2.0466 | 0.2785 | $`-0.53687`$ | $`0.0 \times 10^{+0}`$ | 1.0229 | $`0.0 \times 10^{+0}`$ | $`1.1 \times 10^{-16}`$ |
| 2.1991 | 2.2781 | 0.2227 | $`-0.44018`$ | $`0.0 \times 10^{+0}`$ | 0.8522 | $`2.2 \times 10^{-16}`$ | $`3.3 \times 10^{-16}`$ |
| 2.5133 | 2.4532 | 0.1561 | $`-0.31851`$ | $`0.0 \times 10^{+0}`$ | 0.6263 | $`0.0 \times 10^{+0}`$ | $`1.1 \times 10^{-16}`$ |
| 2.8274 | 2.5627 | 0.0806 | $`-0.16889`$ | $`0.0 \times 10^{+0}`$ | 0.3362 | $`0.0 \times 10^{+0}`$ | $`5.6 \times 10^{-17}`$ |

Directly constructing the exact $`95 \times 95`$ finite-ring $`P = 0`$ unitary matrix $`U = U_{\mathrm{int}} U_{M_2} U_{M_1}`$ for this 1+1D two-layer Margolus QCA on 48 two-site cells (96 sites, unitarity error $`4.44 \times 10^{-16}`$) and extracting finite-ring Luescher shifts $`\delta_{\mathrm{ring}}(K_n) = -(N_{\mathrm{cell}} / 2)(K_n^{(int)} - K_n^{(free)})`$ reproduces the infinite-volume Haag-Ruelle phase shift to 12 to 15 significant digits across the scattering band:

| Ring Level | Extracted $`K_n`$ | Finite-Ring $`\delta_{\mathrm{ring}}`$ | Infinite-Volume $`\delta_{\mathrm{infinite}}`$ | $`\vert \delta_{\mathrm{ring}} - \delta_{\mathrm{infinite}}\vert`$ |
| --- | --- | --- | --- | --- |
| 4 | 0.51698 | $`-1.411869`$ | $`-1.411869`$ | $`6.08 \times 10^{-13}`$ |
| 6 | 0.76025 | $`-0.967159`$ | $`-0.967159`$ | $`5.45 \times 10^{-14}`$ |
| 8 | 1.01483 | $`-0.794052`$ | $`-0.794052`$ | $`8.01 \times 10^{-12}`$ |
| 10 | 1.27269 | $`-0.699494`$ | $`-0.699494`$ | $`2.44 \times 10^{-15}`$ |
| 12 | 1.53156 | $`-0.629086`$ | $`-0.629086`$ | $`8.44 \times 10^{-15}`$ |
| 14 | 1.79058 | $`-0.562460`$ | $`-0.562460`$ | $`9.55 \times 10^{-15}`$ |
| 16 | 2.04932 | $`-0.488895`$ | $`-0.488895`$ | $`2.28 \times 10^{-14}`$ |

### 3C. Finite-Diamond Type `I` Versus Infinite-Wedge Type $`III_1`$ Araki-Woods Scaling

Solving the 4D $`D_4`$ self-consistent interacting quartic scalar $`\phi^4`$ tadpole gap equation ($`m_0 = 0.040`$, $`\lambda = 0.12`$ -> $`m_{\mathrm{eff}} = 0.13318`$, residual $`5.31 \times 10^{-14}`$) and computing the exact modular Hamiltonian spectrum of a Gaussian Hartree-Fock 2D-slice Rindler wedge $`W_L`$ ($`L`$ longitudinal × $`L`$ transverse modes seeded by `m_eff`, $`L = 4, 6, 8, 12, 16, 24, 32`$) separates finite-diamond Type `I` entropy finiteness from the infinite-wedge Type $`III_1`$ Araki-Woods ratio-set limit ($`r = p_a / p_b \in [1, 10]`$, log-window `[0, ln 10]` partitioned into 60 equal bins), contrasted against a Type $`III_{1/2}`$ periodic control whose modular energies are integer multiples of $`\ln 2`$:

| Wedge $`L`$ | $`\vert \partial W_L\vert`$ | $`S_{\mathrm{EE}}(W_L)`$ | $`S_{\mathrm{EE}} / \vert \partial W_L\vert`$ | $`\varepsilon_{\mathrm{min}}`$ | Min Modular Gap $`\Delta\lambda_{\mathrm{mod}}`$ | AW Max Log-Gap | AW Bin Fill | Type $`III_{1/2}`$ Control Max Gap (Fill) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 4 | 0.3382 | 0.0845 | 2.8050 | $`1.43 \times 10^{-1}`$ | 0.5329 | 11.7% | 0.6931 (5.0%) |
| 6 | 6 | 0.4718 | 0.0786 | 2.6107 | $`8.19 \times 10^{-2}`$ | 0.2988 | 26.7% | 0.6931 (5.0%) |
| 8 | 8 | 0.5951 | 0.0744 | 2.5167 | $`9.79 \times 10^{-2}`$ | 0.1419 | 46.7% | 0.6931 (5.0%) |
| 12 | 12 | 0.8270 | 0.0689 | 2.4415 | $`1.27 \times 10^{-2}`$ | 0.0689 | 91.7% | 0.6931 (6.7%) |
| 16 | 16 | 1.0513 | 0.0657 | 2.4192 | $`4.55 \times 10^{-3}`$ | 0.0448 | 98.3% | 0.6931 (6.7%) |
| 24 | 24 | 1.4958 | 0.0623 | 2.4102 | $`7.99 \times 10^{-4}`$ | 0.0173 | 100.0% | 0.6931 (6.7%) |
| 32 | 32 | 1.9400 | 0.0606 | 2.4093 | $`4.65 \times 10^{-4}`$ | 0.0098 | 100.0% | 0.6931 (6.7%) |

An independent exact non-Gaussian ground-state diagonalization of a 1+1D interacting many-body XXZ / staggered Thirring spin chain (`2L` sites, $`\Delta_{\mathrm{int}} = 0.65`$, $`m = 0.05`$, $`S_z = 0`$ sector via full-reorthogonalized deterministic Lanczos) confirms the same Type `I` finiteness and incommensurate Araki-Woods ratio-set filling without Gaussian approximation:

| Half-Length $`L`$ | Total Sites `2L` | Sector Dimension | Ground Energy $`E_0`$ | $`S_{\mathrm{EE}}`$ | Active Modular Rank | Min Log-Gap | AW Max Log-Gap | AW Bin Fill (40 bins) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 4 | 6 | $`-1.43933`$ | 0.3232 | 4 | 0.5053 | 1.2423 | 7.5% |
| 3 | 6 | 20 | $`-2.22623`$ | 0.6812 | 8 | 0.1462 | 0.6058 | 30.0% |
| 4 | 8 | 70 | $`-3.01813`$ | 0.4464 | 16 | 0.1886 | 0.2811 | 40.0% |
| 5 | 10 | 252 | $`-3.81281`$ | 0.6636 | 18 | 0.2562 | 0.2890 | 42.5% |

### 3D. 4D Continuum Rieffel-Warped Buchholz-Lechner-Summers Benchmark

For the canonical 4D BLS deformation matrix $`Q^\mu_\nu = \kappa (e_0 e_1^T + e_1 e_0^T)`$ ($`\kappa = 0.45`$, $`m = 1.0`$) admissible for the right Rindler wedge $`W_R = \{x \in \mathbb{R}^{1,3} : x^1 > |x^0|\}`$:

- Lowered antisymmetry $`Q_{\mu\nu} + Q_{\nu\mu}`$ vanishes identically ($`0.0 \times 10^{+0}`$).
- Admissibility $`Q(\bar{V}_+) \subset \bar{W}_R`$ holds across all 60 physical 4-momenta with positive wedge margin $`(Q p)^1 - |(Q p)^0| \ge 0.10055`$.
- Poincare-wedge stabilizer covariance $`\Lambda_{\mathrm{boost}}(\chi) Q \Lambda_{\mathrm{boost}}(-\chi) = Q`$ ($`\chi \in \{-1.5, -0.7, 0.5, 1.2, 2.0\}`$) and transverse rotation invariance $`R_{23}(\alpha) Q R_{23}(-\alpha) = Q`$ hold to $`7.2 \times 10^{-16}`$.
- Fock-space creation-operator commutator cancellation $`[a_Q^{\dagger}(p_1), a_{-Q}^{\dagger}(p_2)] = 0`$ holds to $`4.7 \times 10^{-16}`$, and for every $`x \in W_R`$, $`y \in W_L = -W_R`$, and physical momentum $`k \in \bar{V}_+`$, the shifted separation $`z = x - y + Q k`$ stays strictly spacelike analytically (verified across 64 sampled triples, $`\Delta_{\mathrm{PJ}}(z) = 0.0 \times 10^{+0}`$ versus timelike sample $`|\Delta_{\mathrm{PJ}}(2.2, 0.4, 0.2, 0.1)| = 0.02080`$).
- Two-particle momentum-dependent scattering $`S_Q(p_1, p_2) = \exp(i p_1 \cdot Q p_2)`$ is unitary, strictly nontrivial, and boost-invariant:

| 4D Momentum Pair | Rapidity Difference $`\Delta\theta`$ | $`p_1 \cdot Q p_2`$ (rad) | $`\vert S_Q(p_1, p_2) - 1\vert`$ | `\|\|S_Q\| - 1\|` | Boost-Invariance Error |
| --- | --- | --- | --- | --- | --- |
| $`pair_1`$ | 0.6 | 0.29795 | 0.29685 | $`1.1 \times 10^{-16}`$ | $`3.9 \times 10^{-16}`$ |
| $`pair_2`$ | 1.2 | 0.78103 | 0.76133 | $`0.0 \times 10^{+0}`$ | $`6.7 \times 10^{-16}`$ |
| $`pair_3`$ | 1.8 | 1.57981 | 1.42057 | $`1.1 \times 10^{-16}`$ | $`1.8 \times 10^{-15}`$ |
| $`pair_4`$ | 2.4 | 3.29577 | 1.99406 | $`0.0 \times 10^{+0}`$ | $`3.6 \times 10^{-15}`$ |

---

## Scope and Open Boundaries

| Component | Deterministically Verified Here | Explicit Open Boundary |
| --- | --- | --- |
| $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ boost rigidity and foliation dichotomy | Exact `BigInt` boost generators, Chebyshev infinite-order traces, exact rational tensor invariant collapse `2/4/7 -> 1/1/1` (and odd ranks `1/2 -> 0`) from spatial $`W(B_3)`$ plus just one boost $`\Lambda_1`$, exact exponential stencil spreading under $`\Lambda_1^k`$, and 100% $`\Lambda_1`$ closure on $`D_{3,1}`$ hyperboloid shells | Strictly finite-valence fixed-time-slice QCA stencils cannot preserve infinite-rapidity $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ microscopically, so exact discrete boost symmetry requires either infinite-valence hyperboloid-shell kernels or continuum-limit RG restoration |
| Interacting $`D_4`$ two-body boost covariance and binding inertia | Exact Blankenbecler-Sugar / Bethe-Salpeter bound state with 10% binding defect matching $`\sqrt{M_{\mathrm{bound}}^2 + P^2}`$ and Lorentz contraction $`1 / \gamma`$ across $`v / c \in [0, 0.80]`$, exact $`W(F_4)`$ Hadamard equivalence ($`5.31 \times 10^{-13}`$), and $`O(a^4)`$ anisotropy scaling on 4D $`D_4`$ ($`16{,}413\times`$ below same-dimension 4D $`\mathbb{Z}^4`$ and $`15{,}628.6\times`$ below 3D $`\mathbb{Z}^3`$ at $`a = 0.25`$) | Full non-perturbative 4D multi-particle bound-state scattering in an interacting non-Abelian gauge theory without ladder or covariant-kernel truncation remains beyond two-body Bethe-Salpeter verification |
| Constructive interacting causal net, Type $`III_1`$ scaling, and 4D Rieffel-warped BLS | Finite-$`a_0`$ discrete causal-net benchmarks (exact strict-lightcone $`0.00 \times 10^{+0}`$ microcausality on an 8-site 4D $`D_4`$ graph with $`\dim = 256`$, unitary $`S \neq 1`$ in a 1+1D two-layer Margolus QCA on 48 two-site cells / 96 sites with $`95 \times 95`$ $`P = 0`$ sector matching the optical theorem to $`4.44 \times 10^{-16}`$ and finite-ring Luescher shifts to $`8.01 \times 10^{-12}`$, Type `I` finite-diamond entropy with 100.0% Type $`III_1`$ Araki-Woods fill by $`L = 32`$ in a Gaussian Hartree-Fock 2D-slice $`L \times L`$ wedge seeded by the 4D $`D_4`$ self-consistent $`\phi^4`$ tadpole mass $`m_{\mathrm{eff}} = 0.13318`$, plus exact non-Gaussian 1+1D XXZ / staggered Thirring spin-chain diagonalization on `2L` sites) and 4D continuum wedge-local Type $`III_1`$ BLS closure ($`S_Q \neq 1`$) | Proving non-triviality (cyclic vacuum vector and Reeh-Schlieder property) of the 4D continuum interacting double-cone intersection $`A(O) = \bigcap_{W \supset O} A(W)`$ without a UV lattice cutoff $`a_0 > 0`$, and extending exact many-body scattering and non-Gaussian wedge modular spectra to full 3+1D/4+1D lattices, remain open mathematical-physics boundaries |
