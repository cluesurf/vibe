# Radiative Lorentz Protection and Finite-Cutoff Discrete Bianchi Closure

## Executive Summary

A unitary discrete spacetime theory with a fixed fundamental scale $`a_0 > 0`$ faces two sharp consistency walls even before any continuum limit `a -> 0` is taken. First, radiative matter loops at the cutoff scale generically transmit lattice anisotropy into dimension-4 kinetic terms, splitting the propagation speeds of different particle species far beyond astrophysical bounds unless a discrete symmetry eliminates every anisotropic rank-2 and rank-4 symmetric invariant. Second, discrete gravity at finite $`a_0`$ must preserve nonlinear Bianchi and Ward identities without generating a Planck-scale Boulware-Deser or Stuckelberg graviton mass.

This study evaluates both halves quantitatively in a deterministic, zero-PRNG TypeScript laboratory (`code/physics/radiative-lorentz-o31z-wf4-and-discrete-bianchi-regge-lab.ts`, runner `test/experiment/radiative-lorentz-o31z-wf4-and-discrete-bianchi-regge-lab.ts`, runtime $`0.74 s`$, 0 failures). Every symmetry nullspace dimension is proved exactly over $`Q`$ by combining explicit `BigInt` basis verification with multi-prime modular rank upper bounds across three independent primes (`1000000007`, `1000000009`, `998244353`).

The empirical verdict is sharp and non-evasive:

1. **Fixed-clock $`O_h x Z_t`$ fails catastrophically at 1-loop, and IR RG cannot save it.** Even when tree-level speeds are tuned to $`c = 1`$, the fixed-clock $`D_3 x Z_t`$ 1-loop scalar-bubble QED-coupling proxy yields $`|delta(c^2)| = (1/2) g^2 |Delta Z_2| = 1.881 \times 10^{-4}`$, i.e. $`|delta c| = (1/4) g^2 |Delta Z_2| = 9.404 \times 10^{-5}`$. Integrating the Chadha-Nielsen beta function from $`M_{\mathrm{Pl}}`$ to $`m_e`$ damps flavor-nonsinglet fermion splitting ($`c_e - c_{\mathrm{mu}}`$, fixed photon) by 0.8005 with Standard Model thresholds (0.8468 in 1-flavor QED, 0.7755 in the $`b_1 = 8`$ SM upper envelope), leaving $`7.528 \times 10^{-5}`$ ($`+10.88`$ orders of magnitude above the $`1 \times 10^{-15}`$ Crab Nebula synchrotron bound). Including photon vacuum polarization for the full electron-photon splitting ($`c_e - c_{\mathrm{gamma}}`$) damps by 0.7792 in 1-flavor QED, 0.3588 with multi-threshold SM running, and 0.2805 ($`> 1/4`$) in the $`b_1 = 8`$ universal fermion-photon SM upper envelope, still leaving $`3.374 \times 10^{-5}`$ ($`+10.53`$ orders of magnitude) and $`2.637 \times 10^{-5}`$ ($`+10.42`$ orders of magnitude) above the Crab bound.
2. **Euclidean 4D $`W(F_4)`$ on $`D_4`$ (order 1,152) combined with Osterwalder-Schrader reconstruction on the forward tube $`T_+`$ protects both dimension-4 and dimension-6 operators to all loop orders with finite 24-neighbor locality.** Its invariant polynomial dimensions are 1 in $`Sym^2`$, 1 in $`Sym^4`$, and 2 in $`Sym^6`$. Live 1-loop Brillouin-zone sums on the $`W(F_4)`$-invariant $`D_4^*`$ momentum mesh vanish to $`1.39 \times 10^{-16}`$ at dimension 4 and $`4.6 \times 10^{-14}`$ max relative at dimension 6 ($`2.5 \times 10^{-14}`$ `t-s`, $`4.6 \times 10^{-14}`$ cubic), for both single-species and distinct-mass multi-species loops. The first allowed anisotropy enters at dimension 8 ($`O((E / M_{\mathrm{Pl}})^4)`$), yielding $`4.50 \times 10^{-61}`$ at $`10\,\mathrm{TeV}`$ (LHC), $`4.50 \times 10^{-57}`$ at $`100\,\mathrm{TeV}`$ (Crab), and $`4.50 \times 10^{-33}`$ at $`10^11\,\mathrm{GeV}`$ (UHECR).
3. **The proper Zariski-dense integer subgroup $`Gamma = <O_h, Lambda_{xy}, Lambda_{\mathrm{yz}}, Lambda_{\mathrm{zx}}> < O^+(3, 1; Z)`$ already forces continuous $`\mathrm{SO}^+(3, 1)`$ invariance at all polynomial orders, at the cost of non-local infinite lightcone orbits.** Exact arithmetic nullspaces give $`\dim Inv_{\mathrm{Gamma}} = 1`$ in $`Sym^2`$, $`Sym^4`$, and $`Sym^6`$ (unique powers of $`Q(p) = -p_0^2 + p_1^2 + p_2^2 + p_3^2`$, which are invariant under all of $`O(3, 1; R)`$ and hence all of $`O^+(3, 1; Z)`$). Every matrix in `Gamma` has odd $`M_{00}`$, whereas $`M = [[2,1,1,1],[1,0,1,1],[1,1,0,1],[1,1,1,0]] in \mathrm{SO}^+(3, 1; Z)`$ has $`M_{00} = 2`$, so `Gamma` is a proper subgroup of $`O^+(3, 1; Z)`$ and its $`\dim = 1`$ upper bound is strictly stronger. However, truncating any Lorentzian $`D_{3, 1}`$ operator to a finite time shell $`|v_0| \le N_{\mathrm{cut}}`$ causes $`4/6 = 66.7\%`$ of future null rays to escape at $`N_{\mathrm{cut}} = 1`$ and `~70.5%` asymptotically under $`Lambda_{xy}`$, breaking $`O^+(3, 1; Z)`$ down to $`O_h`$ with $`O(1 / N_{\mathrm{cut}}^2)`$ boost violation ($`6.60 \times 10^{-1}`$ for a 1-hop fixed clock, decaying with slope $`p = -1.65`$ for $`N_{\mathrm{cut}} in [8, 32]`$).
4. **Finite-$`a_0`$ 4D $`D_4`$ Regge calculus has exact diffeomorphism zero modes on flat space, exact nonlinear non-Abelian Bianchi identities at $`O(1)`$ curvature, and quadratic $`O(a_0^4 R^2)`$ curved gauge lift rather than a Stuckelberg mass.** On the periodic $`N = 2`$ $`D_4`$ torus ($`V = 32`$, $`E = 480`$, $`P = 768`$), all $`4V - 4 = 124`$ vertex-displacement modes are exact zero modes of the finite-$`a_0`$ Regge Hessian (`||H_Regge J||_F / ||H_Regge||_F = 1.167e-12`), and the linearized Bianchi identity holds to $`1.455 \times 10^{-12}`$. On closed 2-sphere boundaries ($`dDelta_3`$ tetrahedron and dual 24-cell $`dO_3`$ octahedron), the non-Abelian Bianchi product $`Prod_{f in dB_3} U_f = I_4`$ holds to $`\le 1.22 \times 10^{-14}`$ for both $`\mathrm{SO}(4)`$ and $`\mathrm{SO}^+(3, 1)`$ at $`O(1)`$ non-commuting curvature. On curved backgrounds with exact Hartle-Sorkin boundary completion, flat-simplex Regge lifts vertex displacements quadratically ($`p_K = 1.9952`$, $`p_{\mathrm{eps}} = 2.0056`$), while Bahr-Dittrich curved $`S^4`$ simplices restore exact zero deficit angles ($`\le 9.06 \times 10^{-14}`$) and exact zero Hessian lift ($`2.265 \times 10^{-11}`$) at $`O(1)`$ curvature $`K = 0.25`$.
5. **5D $`\mathrm{SO}(4, 2)`$ Chern-Simons gravity achieves exact off-shell gauge-gravity closure with strictly second-order Lovelock dynamics ($`alpha_{\mathrm{GB}} = L^2 / 4`$), subject to a sharp $`AdS_5`$ kinetic degeneracy boundary.** The explicit `4 x 4` `su(2, 2)` representation verifies curvature splitting ($`1.68 \times 10^{-16}`$), off-shell Bianchi ($`1.78 \times 10^{-16}`$), Lovelock frame and spin-connection variations ($`\le 7.22 \times 10^{-14}`$), off-shell $`\mathrm{SO}(4, 2)`$ gauge invariance up to total divergence ($`4.51 \times 10^{-13}`$), and complete cancellation of higher-than-second-order metric derivatives. Around pure $`AdS_5`$, the linearized kinetic prefactor $`1 - 4 alpha_{\mathrm{GB}} / L^2`$ vanishes identically at the Chern-Simons point ($`alpha_{\mathrm{GB}} = L^2 / 4`$), requiring Lovelock deformation $`0 \le alpha_{\mathrm{GB}} < L^2 / 4`$ (or $`\mathrm{SO}(4, 1)`$ MacDowell-Mansouri reduction) to obtain a non-degenerate ghost-free spin-2 graviton.

---

## Test 1: Radiative Dimension-4 and Dimension-6 Lorentz Protection

### 1A. Exact Symmetric Tensor Invariant Dimensions

For homogeneous polynomials of degree `2k` in four momentum components $`(p_0, p_1, p_2, p_3)`$, the ambient dimension of $`Sym^{2k}(R^4)`$ is $`C(2k + 3, 3)`$ (10, 35, 84 for degrees 2, 4, 6). For each symmetry group $`G`$, an exact `BigInt` stacked constraint matrix is formed from $`(denom^{2k} rho_{2k}(g) - denom^{2k} I)`$ over all group generators. Reducing this integer matrix modulo three distinct primes yields a rigorous mathematical upper bound on $`dim_Q ker`$, while exhibiting explicit linearly independent `BigInt` invariant polynomials with zero exact residual proves the matching lower bound.

| Symmetry Group | Group Order | $`\dim Inv(Sym^2)`$ (of 10) | $`\dim Inv(Sym^4)`$ (of 35) | $`\dim Inv(Sym^6)`$ (of 84) | Radiative Protection Level |
| --- | --- | --- | --- | --- | --- |
| Fixed-clock $`O_h x Z_t`$ | 96 | 2 ($`p_0^2`$, $`r^2`$) | 4 ($`p_0^4`$, $`p_0^2 r^2`$, $`r^4`$, $`sum p_i^4`$) | 7 | Fails at dim-4 and dim-6 |
| Euclidean $`D_4`$ $`W(F_4)`$ | 1,152 | 1 ($`I_2`$) | 1 ($`I_2^2`$) | 2 ($`I_2^3`$, $`S_6`$) | Exact dim-4 and dim-6 protection (first LV at dim-8) |
| Proper subgroup $`Gamma = <O_h, Lambda_{xy}, Lambda_{\mathrm{yz}}, Lambda_{\mathrm{zx}}> < O^+(3, 1; Z)`$ | infinite | 1 ($`Q`$) | 1 ($`Q^2`$) | 1 ($`Q^3`$) | Exact protection at all polynomial orders (Zariski dense, stronger upper bound for $`O^+(3, 1; Z)`$) |

For $`W(F_4)`$, the result matches the Chevalley-Shephard-Todd fundamental Coxeter degrees $`\{2, 6, 8, 12\}`$: no degree-4 primitive invariant exists, and the first non-isotropic invariant is the degree-6 $`D_4`$ root-sum polynomial $`S_6(p) = sum_{r in Phi(D_4)} (r . p)^6`$. For the proper Zariski-dense integer subgroup $`Gamma = <O_h, Lambda_{xy}, Lambda_{\mathrm{yz}}, Lambda_{\mathrm{zx}}> < O^+(3, 1; Z)`$ (every element of `Gamma` has odd $`M_{00}`$, whereas $`M = [[2,1,1,1],[1,0,1,1],[1,1,0,1],[1,1,1,0]] in \mathrm{SO}^+(3, 1; Z)`$ has $`M_{00} = 2`$), every basis power of $`Q(p) = -p_0^2 + p_1^2 + p_2^2 + p_3^2`$ is universally invariant under all of $`O(3, 1; R)`$ (hence all of $`O^+(3, 1; Z)`$) and was also independently confirmed exact in `BigInt` arithmetic under the $`gamma = 7`$ diagonal boost $`Lambda_{111}`$.

### 1B. Live 1-Loop 4D Brillouin-Zone Scalar-Bubble Proxy and Chadha-Nielsen IR RG

We evaluate the deterministic 1-loop scalar-bubble self-energy $`Sigma(p) = (g^2 / |BZ|) sum_k [(K_A(k) + m_A^2)(K_B(p - k) + m_B^2)]^{-1}`$ at $`N = 12`$ per axis using exact analytical derivatives of $`(K_B(k) + m_B^2)^{-1}`$ (cross-checked against Richardson finite differences to $`1.939 \times 10^{-7}`$). Every kinetic operator is normalized to exact tree-level speed $`c = 1`$ at `k -> 0`. For $`D_4`$, summing over the even-parity subgrid $`sum n_i = 0 mod 2`$ (10,368 modes) preserves the full 1,152-element $`W(F_4)`$ group including the Hadamard reflection $`s_r`$ modulo $`2 pi D_4^*`$.

| Lattice Model | Symmetry | $`Z2_{00}`$ | $`Z2_{11}`$ | $`\vert Delta_{\mathrm{dim4}}\vert`$ | $`\vert Delta_{\mathrm{dim6}}(t-s)\vert`$ | $`\vert Delta_{\mathrm{dim6}}(cubic)\vert`$ |
| --- | --- | --- | --- | --- | --- | --- |
| Fixed-clock $`D_3`$ space + 1D time | $`O_h x Z_t`$ | $`-0.02421080`$ | $`-0.02010874`$ | $`4.102 \times 10^{-3}`$ | $`2.881 \times 10^{-1}`$ | $`2.298 \times 10^{-1}`$ |
| Euclidean cubic $`Z^4`$ | $`W(B_4)`$ | $`-0.01107310`$ | $`-0.01107310`$ | $`7.147 \times 10^{-16}`$ | $`1.371 \times 10^{-1}`$ | $`1.371 \times 10^{-1}`$ |
| Euclidean $`D_4`$ 24-cell (single species) | $`W(F_4)`$ | $`-0.02965233`$ | $`-0.02965233`$ | $`1.388 \times 10^{-16}`$ | $`2.887 \times 10^{-14}`$ | $`5.329 \times 10^{-14}`$ |
| Euclidean $`D_4`$ (two species, distinct shells and $`m_A \neq m_B`$) | $`W(F_4)`$ | $`-0.00675263`$ | $`-0.00675263`$ | $`1.561 \times 10^{-16}`$ | $`2.526 \times 10^{-15}`$ | $`3.206 \times 10^{-15}`$ |

The two-species $`D_4`$ audit combines the 24-root nearest-neighbor propagator ($`m_A^2 = 0.25`$) with the 24-dual-shell propagator ($`m_B^2 = 0.64`$) and confirms that both `Delta_dim4` and `Delta_dim6` vanish identically to machine precision ($`~ 10^-15`$), proving symmetry protection rather than single-species tuning.

Scaling the fixed-clock $`O_h x Z_t`$ 1-loop scalar-bubble QED-coupling proxy by $`g^2 = 4 pi alpha`$ yields $`|delta(c^2)| = (1/2) g^2 |Delta Z_2| = 1.881 \times 10^{-4}`$, and hence $`|delta c| = (1/4) g^2 |Delta Z_2| = 9.404 \times 10^{-5}`$. Over $`\ln(M_{\mathrm{Pl}} / m_e) = 51.53`$, we integrate BOTH Chadha-Nielsen 1-loop RG flows:
- **Flavor-nonsinglet fermion splitting ($`c_e - c_{\mathrm{mu}}`$, fixed photon):** $`mu d(Delta c_{\mathrm{ns}})/d(mu) = +(4 alpha(mu) / (3 pi)) Delta c_{\mathrm{ns}}`$ gives damping 0.8525 at constant `alpha`, 0.8468 in 1-flavor QED, 0.8005 with multi-threshold SM running, and 0.7755 in the $`b_1 = 8`$ SM upper envelope (leaving $`7.528 \times 10^{-5}`$, $`+10.88`$ orders of magnitude above the $`1 \times 10^{-15}`$ Crab bound).
- **Full electron-photon splitting ($`c_e - c_{\mathrm{gamma}}`$, including photon vacuum polarization $`-(2 alpha / (3 pi)) sum N_c Q_f^2 (c_f - c_{\mathrm{gamma}})`$):** $`mu d(Delta c_{\mathrm{eg}})/d(mu) = +((4 + 2 b_1) alpha(mu) / (3 pi)) Delta c_{\mathrm{eg}}`$ gives damping 0.7792 in 1-flavor QED ($`b_1 = 1`$), 0.3588 with multi-threshold SM running, and 0.2805 ($`(1 - 8 x)^{5/4} > 1/4`$) in the $`b_1 = 8`$ universal fermion-photon SM upper envelope on `alpha(mu)` and the damping rate (leaving $`3.374 \times 10^{-5}`$ / $`+10.53`$ orders of magnitude and $`2.637 \times 10^{-5}`$ / $`+10.42`$ orders of magnitude above the $`1 \times 10^{-15}`$ Crab bound).

By contrast, $`W(F_4)`$ suppresses the leading allowed dimension-8 effect by $`(E / M_{\mathrm{Pl}})^4`$: $`4.50 \times 10^{-61}`$ at $`10\,\mathrm{TeV}`$ (LHC), $`4.50 \times 10^{-57}`$ at $`100\,\mathrm{TeV}`$ (Crab), and $`4.50 \times 10^{-33}`$ at $`10^11\,\mathrm{GeV}`$ (UHECR).

### 1C. Honest Lorentzian $`O^+(3, 1; Z)`$ Cutoff Trade-Off

On the Lorentzian $`D_{3, 1}`$ lattice, the future hyperboloid $`H_2 = \{v in D_{3, 1} : v_0 > 0, v_0^2 - |v|^2 = 2\}`$ is mapped bijectively onto itself by every boost in $`O^+(3, 1; Z)`$. Hence the convergent infinite sum $`I_{\mathrm{inf}}(p) = sum_{v in H_2} (1 + eta(p, v)^2)^{-2}`$ is strictly $`O^+(3, 1; Z)`$-invariant. Truncating to a finite time shell $`1 \le v_0 \le N_{\mathrm{cut}}`$ breaks boost symmetry down to $`O_h`$:

| `N_cut` | Future Null Rays ($`H_0`$) | $`Lambda_{xy}`$ Escape Fraction | $`H_2`$ Modes | Relative Boost Violation |
| --- | --- | --- | --- | --- |
| 1 (1-hop clock) | 6 | 66.7% ($`4/6`$) | 0 | $`6.602 \times 10^{-1}`$ (on $`H_0`$) |
| 4 | 48 | 66.7% | 60 | $`6.274 \times 10^{-1}`$ |
| 8 | 168 | 69.0% | 204 | $`2.427 \times 10^{-1}`$ |
| 12 | 408 | 69.6% | 360 | $`1.538 \times 10^{-1}`$ |
| 16 | 696 | 70.7% | 792 | $`1.013 \times 10^{-1}`$ |
| 24 | 1,584 | 70.5% | 1,560 | $`4.035 \times 10^{-2}`$ |
| 32 | 2,712 | 70.5% | 2,664 | $`2.718 \times 10^{-2}`$ |

At $`N_{\mathrm{cut}} = 1`$, exactly 4 of the 6 future null rays escape (66.7%), while the 2 opposing rays `(1, -1, 0, 0) -> (1, 0, 1, 0)` and `(1, 0, -1, 0) -> (1, 1, 0, 0)` remain at $`v'_0 = 1 \le 1`$. The asymptotic boost violation decays as a power law with fitted slope $`p = -1.65`$ over $`N_{\mathrm{cut}} in [8, 32]`$ (approaching $`O(1 / N_{\mathrm{cut}}^2)`$ as `N_cut -> infinity`), while `~70.5%` of null rays escape every finite shell under $`Lambda_{xy}`$. Thus, achieving exact radiative dimension-4 and dimension-6 protection at finite cutoff forces a clean architectural choice: either Euclidean $`W(F_4)`$ dynamics on $`D_4`$ with finite 24-neighbor locality continued to Lorentzian Wightman functions via Osterwalder-Schrader reconstruction on the forward tube $`T_+`$, or genuinely non-local infinite-orbit $`O^+(3, 1; Z)`$ causal-set dynamics.

---

## Test 2: Finite-$`a_0`$ Discrete Bianchi Identities and Zero Stuckelberg Mass in 4D $`D_4`$ Regge Calculus

### 2A. Exact Flat-Background $`D_4`$ Regge Hessian and `4V - 4` Diffeomorphism Zero Modes

We construct the canonical periodic $`N = 2`$ 4D $`D_4`$ 16-cell honeycomb $`\{3, 3, 4, 3\}`$ on $`T^4`$, splitting each regular 16-cell cleanly along one internal antipodal diagonal (Pair A) into 8 congruent 4-simplices:

- Topology and flat geometry: $`V = 32`$, $`E = 480`$, $`F = 1{,}600`$, $`T = 1{,}920`$, $`P = 768`$, Euler characteristic $`chi = 0`$, 0 non-manifold tetrahedra, flat volume 1.0000000000, maximum flat deficit angle $`1.78 \times 10^{-15}`$.
- Exact analytical Schlafli gradient $`g_e = sum_{t > e} (dA_t / dl_e) eps_t`$ verified against 4th-order Richardson finite differences of $`S_{\mathrm{Regge}}`$ on a curved probe to $`1.481 \times 10^{-11}`$.
- Finite-$`a_0`$ `480 x 480` Regge Hessian $`H_{\mathrm{Regge}}`$ computed via 4th-order Richardson differentiation of `g(l)`: raw asymmetry $`8.498 \times 10^{-13}`$.
- Vertex-displacement Jacobian $`J`$ (`480 x 128`): exact rank $`124 = 4V - 4`$, with 4 global torus translation kernel modes.
- Exact finite-$`a_0`$ diffeomorphism zero-mode proof: `||H_Regge J||_F / ||H_Regge||_F = 1.167e-12` (zero Stuckelberg graviton mass at finite $`a_0`$).
- Exact discrete linearized Bianchi identity: `||J^T H_Regge delta_l|| / ||H_Regge delta_l|| <= 1.455e-12` across independent non-flat perturbations $`delta_l`$.
- Complete 480-mode eigenspectrum decomposition: 230 exact zero modes ($`\max |lambda| = 9.55 \times 10^{-12}`$, separated from the lowest nonzero mode $`|lambda_{\mathrm{min}}| = 4.000`$ by twelve orders of magnitude), 31 positive eigenvalues, and 219 negative Euclidean conformal/bulk eigenvalues. The 230 zero modes decompose with zero remainder as 124 vertex-displacement diffeomorphisms plus 10 global flat $`T^4`$ affine deformations plus 96 internal Pair-A 16-cell splitting diagonals (verified directly as exact zero columns of $`H_{\mathrm{Regge}}`$ with `max ||H[:, e]|| = 1.962e-12`).

### 2B. Exact Nonlinear Curved Non-Abelian Discrete Bianchi Identities

For arbitrary large $`O(1)`$ non-commuting spin connections $`Omega_e`$ in both Euclidean $`\mathrm{SO}(4)`$ and Lorentzian $`\mathrm{SO}^+(3, 1)`$, we compute whiskered face holonomies $`U_f`$ around two closed 2-sphere boundaries relevant to 4D $`D_4`$ gravity: a 4-simplex tetrahedron boundary $`dDelta_3`$ (4 faces, 6 edges) and a dual 24-cell octahedral 3-cell boundary $`dO_3`$ (8 faces, 12 edges).

| Complex Boundary | Gauge Group | Group Constraint Err | `\|\|U_f - I\|\|_F` Range | `max \|\|[U_f, U_{f'}]\|\|_F` | `\|\|Prod U_f - I_4\|\|_F` |
| --- | --- | --- | --- | --- | --- |
| Tetrahedron $`dDelta_3`$ (4 faces) | $`\mathrm{SO}(4)`$ | $`1.47 \times 10^{-15}`$ | $`[2.34, 2.91]`$ | 3.39 | $`2.594 \times 10^{-15}`$ |
| Tetrahedron $`dDelta_3`$ (4 faces) | $`\mathrm{SO}^+(3, 1)`$ | $`2.96 \times 10^{-15}`$ | $`[0.92, 2.57]`$ | 4.06 | $`1.001 \times 10^{-14}`$ |
| Dual 24-cell octahedron $`dO_3`$ (8 faces) | $`\mathrm{SO}(4)`$ | $`1.75 \times 10^{-15}`$ | $`[2.06, 3.15]`$ | 3.36 | $`6.015 \times 10^{-15}`$ |
| Dual 24-cell octahedron $`dO_3`$ (8 faces) | $`\mathrm{SO}^+(3, 1)`$ | $`4.15 \times 10^{-15}`$ | $`[1.63, 3.57]`$ | 8.18 | $`1.216 \times 10^{-14}`$ |

Even at strong $`O(1)`$ non-Abelian curvature far outside the linearized regime, the exact discrete Bianchi product holds to machine precision $`\le 1.22 \times 10^{-14}`$ at finite $`a_0`$.

### 2C. Curved-Background Bahr-Dittrich Scaling and Exact $`S^4`$ Restoration

To test curved diffeomorphism breaking cleanly without boundary artifacts, we construct the $`D_4`$ 16-cell star (1 interior vertex, 8 boundary vertices, 8 interior edges, 24 boundary edges, 16 4-simplices) with the complete Hartle-Sorkin / Gibbons-Hawking-York boundary term $`sum_{t in dM} A_t (pi - sum theta_{t, s})`$. Without this boundary term, the Schlafli identity fails on a bounded 4-ball and induces a spurious $`O(1)`$ lift even at $`K = 0`$. With the Hartle-Sorkin term included:

- At $`K = 0`$ (flat space), the 4 interior vertex-displacement eigenvalues vanish to $`1.110 \times 10^{-11}`$.
- On curved spherical $`S^4(K)`$ boundary data ($`a_0 = 1`$) at the exact on-shell cosmological constant `Lambda*(K)` ($`|grad| \le 1.45 \times 10^{-8}`$), the 4-fold degenerate vertex-displacement lift scales strictly quadratically in curvature:

| Curvature $`K`$ | Mean Deficit $`eps_t`$ | Exact On-Shell `Lambda*` | $`\vert lambda_{\mathrm{diffeo}}\vert`$ | $`\vert lambda_{\mathrm{phys}}\vert`$ | Ratio $`\vert lambda_{\mathrm{diffeo}}\vert / \vert lambda_{\mathrm{phys}}\vert`$ |
| --- | --- | --- | --- | --- | --- |
| 0.005 | 0.00333 | 0.03002 | $`3.3308 \times 10^{-5}`$ | 7.9667 | $`4.181 \times 10^{-6}`$ |
| 0.010 | 0.00665 | 0.06008 | $`1.3314 \times 10^{-4}`$ | 7.9334 | $`1.678 \times 10^{-5}`$ |
| 0.020 | 0.01328 | 0.12032 | $`5.3146 \times 10^{-4}`$ | 7.8668 | $`6.756 \times 10^{-5}`$ |
| 0.040 | 0.02645 | 0.24129 | $`2.1181 \times 10^{-3}`$ | 7.7340 | $`2.739 \times 10^{-4}`$ |
| 0.080 | 0.05249 | 0.48518 | $`8.4103 \times 10^{-3}`$ | 7.4695 | $`1.126 \times 10^{-3}`$ |

The fitted log-log slopes are $`p_K = 1.9952`$ against $`K`$ and $`p_{\mathrm{eps}} = 2.0056`$ against $`eps_t`$, confirming exact $`O(a_0^4 R^2)`$ Bahr-Dittrich scaling rather than an $`O(1 / a_0^2)`$ Stuckelberg mass. On the periodic $`N = 2`$ $`D_4`$ torus perturbed by a unimodular shear metric ($`eps_{\mathrm{curv}} = 0.05, 0.10, 0.20`$), the vertex-displacement Rayleigh quotient similarly scales quadratically ($`5.685 \times 10^{-3}`$, $`2.314 \times 10^{-2}`$, $`9.949 \times 10^{-2}`$, fitted slope 2.0647).

Finally, replacing flat Euclidean dihedral angles by exact spherical $`S^4(R_0)`$ dihedral angles ($`G_{ij} = \cos(l_{ij} / R_0)`$, $`H = G^{-1}`$, $`\cos theta_{ij}^{S^4} = -H_{ij} / sqrt(H_{ii} H_{jj})`$) restores exact vertex-relocation invariance even at strong $`O(1)`$ curvature:

- On a `1 -> 5` Pachner subdivision of a spherical 4-simplex at fixed physical scale ($`K = 0.10, 0.25, 0.50`$) under large $`O(1)`$ interior vertex shifts, flat-simplex deficits grow from 0.157 to 0.889, while exact spherical $`S^4`$ deficits vanish identically ($`\le 9.059 \times 10^{-14}`$).
- On the $`S^4`$ 16-cell star at $`K = 0.25`$, $`\max |eps^{S^4}| = 5.329 \times 10^{-15}`$ (versus 0.3374 for flat simplices). Differentiating the exact spherical Schlafli gradient yields a symmetric `8 x 8` curved-simplex Hessian (asymmetry $`1.14 \times 10^{-11}`$, independently confirming the 4D spherical Schlafli identity $`sum A_t^{S^4} d theta_t^{S^4} = 3 K dV_4^{S^4}`$) whose 4 vertex-displacement eigenvalues drop to $`2.265 \times 10^{-11}`$.

---

## Test 3: 5D $`\mathrm{SO}(4, 2)`$ MacDowell-Mansouri and Chern-Simons Gauge-Gravity Closure

We construct the explicit `4 x 4` $`su(2, 2) = so(4, 2)`$ representation (15 generators $`J_{AB} = (1/4)[Gamma_A, Gamma_B]`$ and $`P_A = J_{A 5} = (1/2) Gamma_A`$, invariant under $`H = i Gamma_0`$ of signature $`(2, 2)`$) and test the 5D gauge connection $`A_{\mathrm{mu}} = (1/2) omega_{\mathrm{mu}}^{AB} J_{AB} + (1 / L) e_{\mathrm{mu}}^A P_A`$ ($`L = 1.7`$) on an analytic curved, torsionful 5D background (`||R|| = 2.174`, `||T|| = 3.047`):

| Identity Audited | Max Residual |
| --- | --- |
| 5D Clifford anticommutators $`\{Gamma_A, Gamma_B\} = 2 eta_{AB} I_4`$ | $`0.00 \times 10^{+0}`$ |
| `su(2, 2)` $`H`$-anti-Hermiticity and tracelessness (15 generators) | $`0.00 \times 10^{+0}`$ |
| All 225 `so(4, 2)` Lie bracket relations | $`0.00 \times 10^{+0}`$ |
| Pfaffian trace $`\mathrm{Tr}(Gamma_A Gamma_B Gamma_C Gamma_D Gamma_E) = 4 i eps_{ABCDE}`$ (120 permutations) | $`0.00 \times 10^{+0}`$ |
| Curvature splitting $`F^{AB} = R^{AB} + (1/L^2)(e^A \wedge e^B)`$ and $`F^{A5} = (1/L) T^A`$ | $`1.68 \times 10^{-16}`$ |
| Off-shell $`\mathrm{SO}(4, 2)`$ Bianchi identity $`D_{[lam} F_{mu nu]} = 0`$ (10 triples) | $`1.78 \times 10^{-16}`$ |
| 5D Chern-Simons frame variation $`delta_e Q_5 = (3 i / (8 L)) eps_{ABCDE} delta e^E \wedge F^{AB} \wedge F^{CD} + d B_4`$ | $`1.52 \times 10^{-14}`$ |
| 5D Chern-Simons spin-connection variation $`delta_{\mathrm{omega}} Q_5 = (3 i / (4 L)) eps_{ABCDE} delta omega^{AB} \wedge F^{CD} \wedge T^E + d B_4`$ | $`7.22 \times 10^{-14}`$ |
| Off-shell $`\mathrm{SO}(4, 2)`$ gauge invariance $`delta_{\mathrm{xi}} Q_5 - d(3 \mathrm{Tr}(xi F^2) + B_4(D xi, A)) = 0`$ | $`4.51 \times 10^{-13}`$ |
| Diagonal Bianchi-I 5D Gauss-Bonnet higher-derivative cancellation ($`sqrt(-g) G = -8 a_1' a_2' a_3' a_4' + d/dt(\text{–}.)`$) | $`5.00 \times 10^{-8}`$ |

Extracting the Lovelock coefficients directly from the numerical $`delta_e Q_5`$ constant-curvature variation ($`V(kappa)`$ at `kappa in {-1, 0, 1}` in the `4 x 4` `su(2, 2)` representation) reproduces exact Lovelock Einstein-Hilbert plus cosmological constant plus Gauss-Bonnet gravity with $`alpha_{\mathrm{GB}} = L^2 / 4`$ (0.722500 at $`L = 1.7`$, error $`1.11 \times 10^{-16}`$), bare cosmological constant $`Lambda_{\mathrm{bare}} = -3 / L^2`$ ($`-1.038062`$, error $`3.11 \times 10^{-15}`$), and effective $`AdS_5`$ vacuum constant $`Lambda_5 = -6 / L^2`$, with strictly second-order metric field equations and zero Ostrogradsky ghosts.

---

## Honest Structural Boundaries

1. **Radiative Lorentz protection requires Euclidean $`W(F_4)`$ + OS forward tube $`T_+`$ OR non-local $`O^+(3, 1; Z)`$ orbits.** A local 1-hop fixed-clock Lorentzian lattice breaks $`O^+(3, 1; Z)`$ to $`O_h`$, generates $`O(10^-4)`$ 1-loop scalar-bubble QED-coupling proxy speed splitting that Chadha-Nielsen IR RG cannot cure (even including photon vacuum polarization in the $`b_1 = 8`$ SM upper envelope), and fails astrophysical bounds by more than 10 orders of magnitude. Finite-neighbor locality with exact dim-4 and dim-6 radiative protection is achieved cleanly on the Euclidean $`D_4`$ 24-cell ($`W(F_4)`$) continued via the forward tube $`T_+`$, whereas direct Lorentzian $`O^+(3, 1; Z)`$ invariance requires summing over unbounded boosted lightcone/hyperboloid orbits.
2. **Curved-simplex restoration is exact on constant-curvature backgrounds, while generic inhomogeneous curvature leaves an $`O(a_0^4 R^2)`$ lift.** Bahr-Dittrich curved simplices eliminate vertex-relocation breaking completely on constant-curvature $`S^4`$, $`dS_4`$, and $`AdS_4`$ backgrounds, even at $`O(1)`$ curvature. On generic inhomogeneous curved 4D geometries with non-constant Weyl curvature, flat-simplex Regge retains a tiny $`O(a_0^4 R^2)`$ residual diffeomorphism lift (suppressed by $`(a_0^2 R)^2 \sim 10^-240`$ at cosmological curvature and $`~ 10^-152`$ at solar-mass black hole horizons), which never creates a Planck-scale Stuckelberg mass.
3. **Pure 5D $`\mathrm{SO}(4, 2)`$ Chern-Simons gravity has a degenerate linearized phase space at pure $`AdS_5`$.** Because the $`e^E`$ equation of motion factorizes as $`eps_{ABCDE} F^{AB} \wedge F^{CD} = 0`$ with a double zero $`(kappa + 1/L^2)^2 = 0`$ at $`F^{AB} = 0`$, the linearized graviton kinetic prefactor $`1 - 4 alpha_{\mathrm{GB}} / L^2`$ vanishes identically at the exact Chern-Simons point $`alpha_{\mathrm{GB}} = L^2 / 4`$. Recovering a non-degenerate, ghost-free propagating spin-2 graviton around $`AdS_5`$ requires either breaking $`\mathrm{SO}(4, 2)`$ to $`\mathrm{SO}(4, 1)`$ MacDowell-Mansouri / Einstein-Hilbert or staying inside the non-degenerate Lovelock window $`0 \le alpha_{\mathrm{GB}} < L^2 / 4`$ (for instance $`alpha_{\mathrm{GB}} = L^2 / 8`$, giving kinetic factor $`0.500 > 0`$).
