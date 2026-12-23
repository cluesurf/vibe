# 4D $`D_4`$ Plastic-Constant Peierls Induction and Nonlinear Balaban Stability

This dossier documents three rigorous extensions to the 4D $`D_4`$ Wilson lattice Yang-Mills strong-coupling mass-gap and weak-coupling Balaban stability program, building directly on [higher-block-d4-yang-mills-and-balaban-rg.md](higher-block-d4-yang-mills-and-balaban-rg.md):

1. Generalization of the enumeration-free lexicographic undecided-link decision-encoding Peierls induction from 3D $`\mathbb{Z}^3`$ square plaquettes ($`H^3 = H + 1`$) to 4D $`D_4`$ equilateral triangular plaquettes (8 triangles per edge, at most 2 new undecided edges per added triangle), proving exact growth ceilings $`\mu_{D4, Haar} = 15.73326736`$ ($`u^7 = u^3 + 1`$, slashing crude 24 by $`1.53\times`$ and 96 by $`6.10\times`$) for Haar-surviving strong-coupling polymers and $`\mu_{D4, all} = 14^{14} / 13^{13} = 36.68841243`$ (slashing crude 96 by $`2.62\times`$ and the degree-21 plaquette-tree bound 55.72 by $`1.52\times`$) for unrestricted connected polymers. Lean Theorem 1 formalizes the exact $`D_4`$ root incidence and the abstract finite-horizon decision-tree recurrence inequality, while the $`D_4`$ polymer-to-tree injection is verified informally and cross-checked against exact exhaustive $`F = 1\text{–}4`$ Redelmeier enumeration on $`D_4`$ alongside an enumeration-free 4D $`D_4`$ Kotecky-Preiss strong-coupling $`\mathrm{SU}(2)`$ mass-gap domain ($`\beta_{KP} = 0.042`$).
2. Formalization of the exact $`S^3`$ Haar covariance ($`\delta_{ij} / 4`$ via the $`2T`$ spherical 5-design), Jensen ($`J(s) \ge 1`$), and centered-score variance Dobrushin bounds on 4D $`D_4`$ strictly sharpening naive `tanh` baselines for both $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$, paired with pure outward-rounded IEEE-754 interval multi-link contractions using the midpoint-shifted bounded-density covariance factor $`\Phi(1)`$, a rigorous pure outward-rounded interval-subdivision proof of the $`S^3`$ third-cumulant operator bound $`\lVert D^3 \log Z(S) \rVert_{\mathrm{op}} \le r / 16 + r^3 / 192`$ across all $`r \in [0, 3.0]`$ (2,000 subintervals plus exact $`r^2`$-factored near-origin power series on $`[0, 0.25]`$), exact small-ball $`\mathrm{SU}(3)`$ hub sensitivity certification $`c_{B17, hub}`$ and $`c_{S13, hub}`$, and the sharp `su(3)` trace-projection norm bound $`\lVert proj_{su(3)}(A) \rVert_F \le \sqrt{8/3} \lVert A \rVert_{\mathrm{op}}`$. These tightenings strictly push the certified strong-coupling records past $`\mathrm{SU}(2) 0.325`$ / 0.323 to 0.332 ($`B_{17}+S_{13}`$) and 0.330 ($`B_{25}+S_{13}`$) and past $`\mathrm{SU}(3) 0.607`$ / 0.606 to 0.611 ($`B_{17}+S_{13}`$) and 0.610 ($`B_{25}+S_{13}`$), each paired with an honest dual first-fail witness one 0.001 step above.
3. Exact one-step law of total covariance with conditional-contact remainder $`Cov_{\mu_0}(W_C, W_D) = Cov_{\mu_1}(F_C, F_D) + E_{\mu_1}[F_{CD} - F_C F_D]`$, denominator-coupled centered cutoff mark $`H_K(1) = Z_{K+1}(F_{K+1} - F_K)`$, and eligibility-change guard verified to $`8.67 \times 10^{-19}`$ / $`3.55 \times 10^{-15}`$ on a concrete 512-configuration non-Abelian $`Q_8 \subset \mathrm{SU}(2)`$ 4D $`D_4`$ regular tetrahedron, combined with explicit $`4^4 \to 2^4 \to 1^4`$ $`D_4`$ and 24-cell $`73 \to 24 \to 8`$ 2-step Balaban Schur computations, fine-field $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Baker-Campbell-Hausdorff (BCH) coercivity floors $`c_0^{nl} = \lambda_0 / N - K_{\mathrm{nl}} \delta > 0`$ propagated rigorously through the variational 2-step nonlinear Schur complement ($`c_2^{nl} > 0`$), and large-field Peierls contour suppression using unrestricted $`\mu_{D4, all}`$ ($`\beta \delta^2 / N > \ln \mu_{D4, all}`$) with explicit reporting of the remaining Tier C open intermediate crossover windows $`[\beta_c, \beta_{\mathrm{UV}}]`$.

## Artifacts and Reproducibility

- Lean `4.35.0` formalization (5 public Grade-A headline theorems, zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, zero warnings): [D4PlasticPeierlsAndNonlinearBalaban.lean](../code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean)
- Strict zero-dependency TypeScript physics engine: [d4-plastic-peierls-and-nonlinear-balaban.ts](../code/physics/d4-plastic-peierls-and-nonlinear-balaban.ts)
- Pure Rust zero-dependency outward-rounded interval certifier (`#![forbid(unsafe_code)]`, `#![deny(warnings)]`, deterministic `BTreeMap` summation, 6 unit tests passing in both debug and release builds): [d4-plastic-peierls-rust](../code/compute/physics/d4-plastic-peierls-rust/)
- Deterministic JSON certificates (`zero_prng: true`, `pure_interval_arithmetic: true`, `zero_unsafe_code: true`): [results-full.json](../code/compute/physics/d4-plastic-peierls-rust/results-full.json) and [results-smoke.json](../code/compute/physics/d4-plastic-peierls-rust/results-smoke.json)
- Fail-closed standalone TypeScript verifier (8 gates, 10/10 live perturbed-computation mutants killed, full mode $`2.06 s`$ and `133.8 MB` peak RSS, plus `--allow-smoke` mode): [d4-plastic-peierls-and-nonlinear-balaban.ts](../test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts)

Reproduce the Rust debug and release unit suites, full pure-interval certification, Lean `4.35.0` proof check, and fail-closed TypeScript verifier from the repository root:

```bash
cargo test --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml
cargo test --release --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/d4-plastic-peierls-rust/Cargo.toml -- --full --out code/compute/physics/d4-plastic-peierls-rust/results-full.json
lake --dir code/proof build Vibe.D4PlasticPeierlsAndNonlinearBalaban
npx tsx --no-warnings=ExperimentalWarning test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts
```

## Part 1: 4D $`D_4`$ Triangular Plastic-Constant Peierls Induction

### Exact $`D_4`$ Triangular Incidence and Finite-Potential Recurrence

Direct `decide` verification on `Vibe.Base.D4.root24` proves that every nearest-neighbor $`D_4`$ edge `(0, r)` has exact 8 incident equilateral triangles (192 ordered origin-incident pairs, 96 undirected origin-incident triangles, 32 triangles per site) and every equilateral $`D_4`$ triangle belongs to exact 3 regular $`D_4`$ tetrahedra ($`K_4`$, minimal Haar-surviving polymer size $`F_{\mathrm{min}} = 4`$). When deciding the remaining $`8 - c`$ incident triangles around an active undecided edge of current valence $`c \in \{1, \text{–}., 8\}`$, each newly added triangle contains 3 edges (one of which is the active parent edge) and therefore introduces at most 2 new undecided edge incidences. Assigning multiplicative edge potential $`h(c) = H^c`$ ($`H \ge 1`$), adding a new triangle multiplies the remaining potential bound by $`z H^2`$ regardless of whether its other two edges are brand new ($`H^1 \cdot H^1`$) or already present ($`H^{c+1} = H \cdot H^c`$).

Starting from a root triangle (3 undecided edges of valence 1, initial potential $`H^3`$), structural induction on the decision horizon proves the abstract decision-tree inequality $`dppnbBranchSum allowEmpty z N cs \le H^{cs.sum}`$ for every finite horizon $`N`$ and every valid edge queue `cs` (Lean Theorem 1 formalizes the $`D_4`$ root incidence and this abstract decision-tree recurrence; the injective encoding of 4D $`D_4`$ polymers into this decision tree is verified informally and cross-checked against exact exhaustive Redelmeier enumeration for $`F = 1\text{–}4`$):

- Haar-surviving polymers (every edge has valence $`\ge 2`$, so $`c = 1`$ requires $`m \in \{1, \text{–}., 7\}`$): $`(1 + w)^7 - 1 \le H`$ and $`(1 + w)^{8 - c} \le H^c`$ for $`c = 2, \text{–}., 8`$ where $`w = z H^2`$. Setting $`u = 1 + w`$, the two binding constraints are $`c = 1`$ ($`u^7 - 1 \le H`$) and $`c = 2`$ ($`u^3 \le H`$), whose exact global optimum is the unique root $`u_* > 1`$ of the septic-cubic plastic-type equation $`u^7 = u^3 + 1`$:
  - $`u_* = 1.1381818611`$, $`H_* = u_*^3 = 1.4744667392`$, $`H_*^3 = 3.205568`$, $`z_* = 0.0635595885`$, $`\mu_{D4, Haar} = 1 / z_* = 15.73326736`$, $`\ln \mu_{D4, Haar} = 2.75577741`$.
  - Slashes crude 24-cell coordination 24 ($`\ln 24 = 3.1781`$) by $`1.53\times`$ and crude origin-triangle degree 96 ($`\ln 96 = 4.5643`$) by $`6.10\times`$.
- Unrestricted connected edge-sharing polymers (valence $`\ge 1`$, needed for arbitrary large-field Balaban contours): $`(1 + w)^7 \le H`$ yields the exact rational Fuss-Catalan optimum at $`u = 14/13`$, $`w = 1/13`$:
  - $`H = (14/13)^7 = 1.67993618`$, $`H^3 = 4.741092`$, $`z = 13^{13} / 14^{14} = 0.02725656`$, $`\mu_{D4, all} = 14^{14} / 13^{13} = 36.68841243`$, $`\ln \mu_{D4, all} = 3.60246097`$.
  - Slashes crude 96 by $`2.62\times`$ ($`-21.07\%`$ in $`\ln \mu`$) and beats the degree-21 plaquette-graph tree bound $`21^{21} / 20^{20} = 55.7193`$ by $`1.52\times`$.

### Exhaustive $`D_4`$ Enumeration Cross-Check ($`F = 1\text{–}4`$) and Kotecky-Preiss Domain

Independent Redelmeier enumeration of all connected edge-sharing triangular polymers containing the canonical root triangle `([0,0,0,0], [1,0,1,0], [1,1,0,0])` on 4D $`D_4`$ agrees identically in Rust and TypeScript and obeys $`N_F \le H^3 \mu^{F - 1}`$ strictly at every size:

| Size $`F`$ | Exact $`N_{\mathrm{all}}(F)`$ | $`H_{\mathrm{all}}^3 \mu_{D4, all}^{F - 1}`$ | Exact $`N_{\mathrm{Haar}}(F)`$ | $`H_{\mathrm{Haar}}^3 \mu_{D4, Haar}^{F - 1}`$ |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1 | 4.74 | 0 | 3.21 |
| 2 | 21 | 173.94 | 0 | 50.43 |
| 3 | 486 | 6,381.70 | 0 | 793.49 |
| 4 | 11,941 | 234,134.34 | 3 | 12,484.23 |

Combining $`\mu_{D4, Haar}`$ ($`z_* = 0.063560`$, $`H_*^3 = 3.205568`$) with $`L^8`$ Finner hypergraph Hölder ($`E_{\mathrm{SU}(2)}[\varphi^8] = C_4 / 4^4 = 7/128`$) certifies the enumeration-free 4D $`D_4`$ strong-coupling $`\mathrm{SU}(2)`$ Kotecky-Preiss cluster-expansion condition $`6 R_* < a`$ ($`a = 0.25`$, $`\delta = 0.05`$) up to $`\beta_{KP} = 0.042`$ ($`M_{\mathrm{up}} = 0.041949 < z_*`$, $`6 R_* = 0.231960 < 0.25`$, margin 0.018040, plaquette-graph mass gap $`\ge 0.05`$), with honest first-fail at $`\beta = 0.043`$.

## Part 2: Centered-Score $`S^3`$ / $`\mathrm{SU}(3)`$ Dobrushin and Multi-Link Threshold Push

### Single-Link TV Comparison on 4D $`D_4`$

The $`2T`$ spherical 5-design (`Vibe.Base.BinaryTetrahedral.hurwitz2T`) certifies exact zero mean and isotropic Haar covariance $`\int_{S^3} u_i u_j dH = \delta_{ij} / 4`$, while the exact Hadamard product $`2 I_1(\kappa) / \kappa = \prod (1 + \kappa^2 / j_{1,n}^2)`$ gives global linear-tilt variance $`Var_{\pi_s}(u \cdot v) \le (1/4) \lVert v \rVert^2`$. On $`\mathrm{SU}(3)`$, the exact Frobenius diameter $`diam_F(\mathrm{SU}(3)) = 3`$ gives $`E_{Haar}[(\Delta\varphi)^2] \le 1/6`$. Across all 16 unfixed neighbors (or $`4 + 4 \sqrt{7} \approx 14.583`$ under 1D axial gauge):

| Gauge Group and Bound | Certified $`\beta_c`$ | Dual First-Fail $`\beta_{\mathrm{fail}}`$ |
| --- | ---: | ---: |
| $`\mathrm{SU}(2)`$ naive likelihood-ratio $`16 tanh(\beta)`$ | 0.062 | 0.063 |
| $`\mathrm{SU}(2)`$ 4D $`D_4`$ centered-score $`8 \beta e^{4 \beta}`$ | 0.087 | 0.088 |
| $`\mathrm{SU}(2)`$ exact Hadamard global variance $`8 \beta`$ (unfixed) | 0.124 | 0.125 |
| $`\mathrm{SU}(2)`$ exact Hadamard global variance (1D axial) | 0.137 | 0.138 |
| $`\mathrm{SU}(3)`$ naive likelihood-ratio $`16 tanh((\sqrt{3} / 2) \beta)`$ | 0.072 | 0.073 |
| $`\mathrm{SU}(3)`$ 4D $`D_4`$ centered-score $`(8 / \sqrt{6}) \beta e^{4 \beta}`$ (unfixed) | 0.160 | 0.161 |
| $`\mathrm{SU}(3)`$ 4D $`D_4`$ centered-score (1D axial) | 0.170 | 0.171 |

### Pure-Interval Multi-Link $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Push Past Prior Records

Two new exact algebraic tightenings sharpen $`\mathrm{SU}(2)`$ ($`S^3`$ 4,096-bin pure-interval spectral-gap Cholesky on $`\kappa \in [0, 1.25]`$, $`\mu \ge 2.999`$, `min_iv_pivot_lo = 7.711e−4 > 0`, $`a13_{\mathrm{bins}} = 2{,}000`$):

- Midpoint-shifted bounded-density covariance factor $`\Phi(t) \le \Phi(1) = 1/4 + \eta (1/8 + 1 / (4 \sqrt{}\mu))`$ for $`t = 1/Z \in [e^{-\omega}, 1]`$ whenever $`\eta / (4 \sqrt{}\mu) \le (e^\omega + 1) / 8`$, replacing the looser $`1/4 + \eta(1 + 2 \eta)/((1 + \eta) \mu)`$.
- Pure outward-rounded interval-subdivision proof of the $`S^3`$ third-cumulant operator bound $`\lVert D^3 \log Z(S) \rVert_{\mathrm{op}} \le r / 16 + r^3 / 192`$ ($`\approx 0.211`$ at $`r = 7 \beta`$ vs crude 0.5) paired with exact $`3 \beta r_2(\beta) c < 3 \beta c^2`$. By Banach's theorem on symmetric trilinear forms on $`\mathbb{R}^4`$ and the radial trilinear envelope $`|g'''(r) a^3 + 3 h_2(r) a (1 - a^2)| \le \max(|g'''(r)|, |3 h_2(r)|)`$ proved in Lean Theorem 2 ($`h_2(r) = (g''(r) - g'(r)/r)/r`$), the Rust and TypeScript interval engines prove continuously over ALL of $`r \in [0, 3.0]`$ that both $`|g'''(r)| \le r / 16 + r^3 / 192`$ and $`|3 h_2(r)| \le r / 16 + r^3 / 192`$: on $`[0, 0.25]`$ via exact $`r^2`$-factored Bessel power series with zero 0/0 cancellation (`near_psi_r2_lo = 2.544e−3 > 0`, `near_phi_r2_lo = 1.220e−2 > 0`), and on $`[0.25, 3.0]`$ across 2,000 outward-rounded subintervals (`k3_interval_proof_certified = true`, minimum subinterval margin $`7.787 \times 10^{-4} > 0`$).

Two new exact sharpenings upgrade 100% pure outward-rounded interval $`\mathrm{SU}(3)`$ ($`K = 2`$ Peter-Weyl, $`\dim = 155`$, 2,697,897 pure-interval Hermitian Cholesky passes with `global_min_iv_pivot_lo = 1.865e−5 > 0`, zero `f64`-anchored steps):

- Direct pure-interval small-ball hub sensitivity certification $`c_{B17, hub}`$ and $`c_{S13, hub}`$ simultaneously with Witten-Schrodinger spectral gaps $`\mu_{B17, hub}`$ and $`\mu_{S13, hub}`$ on the actual Frobenius hub balls $`\lVert H_* \rVert_F \le h_{frob, B17}`$ and $`\le h_{frob, S13}`$.
- Exact sharp trace-projection norm bound $`\lVert proj_{su(3)}(A) \rVert_F \le \sqrt{8/3} \lVert A \rVert_{\mathrm{op}}`$ ($`1.632993 < \sqrt{3} = 1.732051`$), proved by convexity of $`3(s_1^2 + s_2^2 + s_3^2) - (s_1 + s_2 + s_3)^2 \le 8`$ on $`[-1, 1]^3`$ (with equality at $`\mathrm{diag}(i, i, -i)`$).

Exact certified multi-link ceilings and dual first-fail witnesses (synced verbatim to `results-full.json`):

| Gauge Group and Block | Prior Record | New Certified $`\beta_c`$ | $`\rho_{\mathrm{hi}}(\beta_c)`$ | Mass Gap $`m_D \ge`$ | Dual First-Fail $`\beta_{\mathrm{fail}}`$ | $`\rho_{\mathrm{hi}}(\beta_{\mathrm{fail}})`$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| $`\mathrm{SU}(2)`$ $`B_{25}(U) + S_{13}(R)`$ | 0.323 | **0.330** ($`+0.007`$) | 0.993643 | 0.003189 | 0.331 | 1.004915 |
| $`\mathrm{SU}(2)`$ $`B_{17}(U) + S_{13}(R)`$ | 0.325 | **0.332** ($`+0.007`$) | 0.998269 | 0.000866 | 0.333 | 1.009352 |
| $`\mathrm{SU}(3)`$ $`B_{25}(U) + S_{13}(R)`$ | 0.606 | **0.610** ($`+0.004`$) | 0.999192 | 0.000404 | 0.611 | 1.009297 |
| $`\mathrm{SU}(3)`$ $`B_{17}(U) + S_{13}(R)`$ | 0.607 | **0.611** ($`+0.004`$) | 0.992082 | 0.003975 | 0.612 | 1.003255 |

## Part 3: Conditional-Contact Bookkeeping and Nonlinear Balaban Stability

### Exact $`Q_8 \subset \mathrm{SU}(2)`$ Tetrahedron Bookkeeping and Eligibility Guard

On the 4D $`D_4`$ regular tetrahedron (4 vertices, 6 edges, 3 spanning-tree edges fixed to identity, 3 physical links in the non-Abelian quaternion group $`Q_8 \subset \mathrm{SU}(2)`$, 512 exact configurations at $`\beta = 0.4`$, blocking map $`M(U_1, U_2, U_3) = U_1 U_2`$ into 8 coarse buckets of 64 fine configurations each):

- Exact law of total covariance with conditional contact $`H_{CD} = F_{CD} - F_C F_D`$: $`Cov_{\mu_0}(W_C, W_D) = 0.002639407432`$, $`Cov_{\mu_1}(F_C, F_D) = -0.001192543246`$, $`E_{\mu_1}[H_{CD}] = +0.003831950678`$ (strictly nonzero and opposite in sign to the coarse covariance), identity residual $`8.6736 \times 10^{-19}`$ (synced verbatim with `results-full.json`).
- Exact denominator-coupled centered cutoff mark across shifted small-field masks (301 eligible configurations at scale $`K`$ vs 37 at scale `K + 1`, symmetric difference 264, $`\kappa_K = 1.0`$, $`\kappa_{K+1} = 1.05`$, $`c_K = 0.8`$): $`H_K(1) = (N_{K+1} - c_K N_K) - F_K (Z_{K+1} - c_K Z_K) = 27.663586118280`$, matching $`Z_{K+1}(F_{K+1} - F_K) = 27.663586118280`$ ($`F_K = 0.453934`$, $`F_{K+1} = 0.779111`$) with residual $`3.5527 \times 10^{-15} < 10^{-12}`$.
- Eligibility-change guard negative control: shifting the cutoff mask without denominator centering yields $`H_K^{naive} = -77.629889269470`$, injecting an exact denominator bias $`|F_K (Z_{K+1} - c_K Z_K)| = 105.293475387752`$ that the eligibility guard detects and rejects.

### Nonlinear 2-Step Balaban Small-Field Stability and Large-Field Peierls Suppression

Exact complex matrix-exponential evaluation of the triangular Wilson plaquette $`1 - (1/N) \mathrm{Re} \mathrm{Tr}(e^{A_1} e^{A_2} e^{A_3})`$ across $`\delta \in \{0.002, 0.01, 0.03, 0.08, 0.15\}`$ confirms the all-orders BCH remainder envelope $`|S_p(A) - (1/(2N)) \lVert (d_1 A)_p \rVert_F^2| \le (9/2) \delta^3 / (1 - 3 \delta / 4)`$ and cubic commutator coefficient $`-(1/(2N)) \mathrm{Re} \mathrm{Tr}([A_1, A_2] F_1)`$ for both $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ (at $`\delta = 0.01`$, $`\mathrm{SU}(2)`$ remainder is $`8.14 \times 10^{-7} \le 4.53 \times 10^{-6}`$ with cubic residual $`1.37 \times 10^{-8}`$, and $`\mathrm{SU}(3)`$ remainder is $`8.12 \times 10^{-8} \le 4.53 \times 10^{-6}`$ with cubic residual $`1.08 \times 10^{-9}`$). Working in the unified Lie-algebra Killing norm $`\lVert X \rVert_K^2 = (1/2) \lVert X \rVert_F^2`$ where $`S_p^{(2)}(A) = (1/N) \lVert (d_1 A)_p \rVert_K^2`$ ($`\lVert X \rVert_{\mathrm{op}} = \lVert X \rVert_K`$ for $`\mathrm{SU}(2)`$ and $`\lVert X \rVert_{\mathrm{op}} \le (2/\sqrt{3}) \lVert X \rVert_K`$ for $`\mathrm{SU}(3)`$, proved in Lean Theorem 4) and summing over the exact 8 triangles incident to every $`D_4`$ edge gives $`K_{\mathrm{nl}}^{\mathrm{SU}(2)}(\delta) = 36 / (1 - 3 \delta / 4)`$ and $`K_{\mathrm{nl}}^{\mathrm{SU}(3)}(\delta) = 16 \sqrt{3} / (1 - (\sqrt{3} / 2) \delta)`$. Rather than subtracting fine-field BCH remainders from coarse linearized Schur eigenvalues, nonlinear small-field coercivity $`c_0^{nl} = \lambda_0 / N - K_{\mathrm{nl}}(\delta_*) \delta_* > 0`$ is certified directly at the fine-field eigenvalue $`\lambda_0`$ and propagated rigorously through the variational 2-step nonlinear Balaban Schur complement via the exact harmonic-resistance law $`1 / c_2^{nl} = 1 / c_0^{nl} + 2 / \gamma_{act}`$ ($`\gamma_{act} = 8 / N`$, $`\sigma_1 = \sigma_2 = 1`$):

- Explicit $`4^4 \to 2^4 \to 1^4`$ $`D_4`$ torus 2-step Schur spectrum computed directly across all 256 fine momenta and 16 coarse momenta (zero hardcoded eigenvalues): Step 0 minimum physical transverse eigenvalue $`\lambda_0^{phys} = 1.527864`$ ($`k = 0`$ optical $`\lambda_0^{opt} = 12.0`$), Step 1 ($`\gamma_1 = 8`$) $`\lambda_1^{phys} = 2.891611`$ ($`\lambda_1^{opt} = 4.8`$, `max_aliasing_err = 0.0`), Step 2 ($`\gamma_2 = 8`$) $`\lambda_2^{opt} = 3.0`$ (8 optical modes, 4 acoustic zero modes, pure-interval enclosed $`[3.0, 3.0]`$). Global fine-field nonlinear coercivity at $`\lambda_0^{phys} = 1.527864`$ (covering all 256 momenta simultaneously):
  - $`\mathrm{SU}(2)`$: quadratic floor 0.763932, $`\delta_* = 0.010`$, $`K_{\mathrm{nl}} = 36.272040`$, fine-field nonlinear floor $`c_0^{nl} = 0.401212`$ (52.52% coercivity preserved), variational 2-step nonlinear Schur floor $`c_2^{nl} = 0.334174 > 0`$.
  - $`\mathrm{SU}(3)`$: quadratic floor 0.509288, $`\delta_* = 0.009`$, $`K_{\mathrm{nl}} = 27.930510`$, fine-field nonlinear floor $`c_0^{nl} = 0.257913`$ (50.64% coercivity preserved), variational 2-step nonlinear Schur floor $`c_2^{nl} = 0.216110 > 0`$.
- Isolated 24-cell $`73 \to 24 \to 8`$ 2-step Schur complement using a contiguous partition of lexicographically sorted non-tree edges into 24 blocks: linearized eigenvalues rise monotonically $`\lambda_0 = 0.046072 \to \lambda_1 = 0.054285 \to \lambda_2 = 0.058423 > 4/1057 = 0.003784`$, with exact linearized 2-step saddle-point amplification norm $`\lVert A_*(B_2) \rVert_2 / \lVert B_2 \rVert_2 = 1.730193`$ (explicitly demonstrating why fine-field coercivity is certified at $`\lambda_0`$ rather than $`\lambda_2`$). Fine-field nonlinear coercivity at $`\lambda_0 = 0.046072`$:
  - $`\mathrm{SU}(2)`$: quadratic floor 0.023036, $`\delta_* = 0.0003`$, $`K_{\mathrm{nl}} = 36.008102`$, $`c_0^{nl} = 0.012234`$ (53.11% preserved), variational 2-step floor $`c_2^{nl} = 0.012159 > 0`$.
  - $`\mathrm{SU}(3)`$: quadratic floor 0.015357, $`\delta_* = 0.00025`$, $`K_{\mathrm{nl}} = 27.718814`$, $`c_0^{nl} = 0.008428`$ (54.88% preserved), variational 2-step floor $`c_2^{nl} = 0.008375 > 0`$.
  - Omitting one spanning-tree edge breaks coercivity via an exact zero mode ($`\lambda_{\mathrm{min}} < 10^{-12}`$).
- Large-field Balaban Peierls contour suppression $`\beta \delta^2 / N > \ln \mu_{D4, all}`$ solving $`\beta / \ln \beta \ge N (\ln \mu_{D4, all} + 1) / \delta_*^2`$ in pure outward-rounded interval arithmetic using ONLY the unrestricted connected polymer constant $`\mu_{D4, all} = 36.6884`$ ($`\ln \mu_{D4, all} = 3.6025`$, $`-21.07\%`$ in $`\ln \mu`$ vs crude $`\ln 96 = 4.5643`$; $`\mu_{D4, Haar} = 15.7333`$ is restricted strictly to Part 1's strong-coupling Haar-cluster section):
  - $`\mathrm{SU}(2)`$ ($`N = 2`$, $`\delta_* = 0.010`$): certified $`\beta_{\mathrm{UV}} = 1{,}295{,}542`$ (exact Peierls rate 61.1746 per large-field plaquette, $`-18.47\%`$ in $`\beta_{\mathrm{UV}}`$ vs crude $`\ln 96`$ threshold 1,589,026).
  - $`\mathrm{SU}(3)`$ ($`N = 3`$, $`\delta_* = 0.009`$): certified $`\beta_{\mathrm{UV}} = 2{,}512{,}024`$ (exact Peierls rate 64.2222 per large-field plaquette, $`-18.41\%`$ in $`\beta_{\mathrm{UV}}`$ vs crude $`\ln 96`$ threshold 3,078,961).
- Explicit remaining Tier C open intermediate crossover windows: $`[0.332, 1295542]`$ for $`\mathrm{SU}(2)`$ and $`[0.611, 2512024]`$ for $`\mathrm{SU}(3)`$.

## Machine-Checked Lean `4.35.0` Headline Theorems

All five `public` headline theorems live in [D4PlasticPeierlsAndNonlinearBalaban.lean](../code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean) and compile cleanly under Lean `v4.35.0` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_d4_triangular_plastic_peierls_induction`
2. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_s3_centered_score_haar_variance_and_multilink_dobrushin`
3. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_total_covariance_conditional_contact_and_cutoff_mark`
4. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_nonlinear_small_field_balaban_hessian_stability`
5. `Vibe.D4PlasticPeierlsAndNonlinearBalaban.thm_dppnb_d4_large_field_peierls_suppression_and_crossover_honesty`

## Epistemic Scope Ledger

- Tier A (Unconditional machine-checked theorems in Lean `4.35.0`): All five `thm_dppnb_*` theorems covering exact $`D_4`$ triangular incidence, constructive finite-horizon abstract decision-tree Peierls recurrence induction for both Haar-surviving and unrestricted branching rules, rational $`\mu_{D4}`$ and KP $`\mathrm{SU}(2)`$ bounds, $`2T`$ $`S^3`$ Haar covariance $`\delta_{ij}/4`$, Jensen and centered-score TV sharpening, $`\Phi(t) \le \Phi(1)`$, Hadamard termwise and radial trilinear envelopes for the $`S^3`$ third cumulant, $`\lVert proj_{su(3)}(A) \rVert_F^2 \le 8/3`$, Weitz decay and rational CW pass/fail certificates, arbitrary finite-probability-space law of total covariance with conditional contact and centered cutoff mark, fine-field $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ nonlinear BCH coercivity margins propagated through the variational 2-step harmonic-resistance law, `su(3)` Killing-to-operator eigenvalue bound $`3 a^2 \le 2 (a^2 + b^2 + c^2)`$, strict monotonicity of $`\beta / \log \beta`$ on $`[e, \infty)`$, all-$`\beta \ge \beta_{\mathrm{UV}}`$ parameterized $`\mathrm{SU}(2)`$/$`\mathrm{SU}(3)`$ large-field Peierls propagation, and kernel-certified $`\mathrm{SU}(2)`$ ($`0.332 < 1{,}295{,}542`$) and $`\mathrm{SU}(3)`$ ($`0.611 < 2{,}512{,}024`$) UV threshold inequalities.
- Tier B (100% deterministic zero-PRNG pure outward-rounded interval Rust and standalone TS verification): Exact $`F = 1\text{–}4`$ $`D_4`$ Redelmeier enumeration cross-checking the informal graph-to-tree injection, pure-interval $`S^3`$ third-cumulant proof across $`[0, 3.0]`$ (2,000 subintervals plus $`[0, 0.25]`$ power series), pure-interval $`\mathrm{SU}(2)`$ (0.332 / 0.330) and $`\mathrm{SU}(3)`$ (0.611 / 0.610) multi-link push with dual first-fails, exact 512-config $`Q_8`$ tetrahedron bookkeeping and eligibility guard, exact $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ BCH matrix-exponential, explicit $`4^4 \to 2^4 \to 1^4`$ torus and 24-cell $`73 \to 24 \to 8`$ Schur audits (with linearized saddle-point amplification 1.7302), 6/6 Rust debug and release unit tests (`#![deny(warnings)]`), and the 8-gate standalone TypeScript verifier killing 10/10 live perturbed-computation mutants.
- Tier C (Explicitly open and NOT proved here): Formalizing the 4D $`D_4`$ 2-skeleton graph-to-decision-tree injection in Lean, all-scale $`k \to \infty`$ non-Abelian non-zero-background ($`A_{\mathrm{bg}} \neq 0`$) Balaban RG iteration, unconditional bridging of the remaining intermediate crossover windows ($`[0.332, 1295542]`$ for $`\mathrm{SU}(2)`$ and $`[0.611, 2512024]`$ for $`\mathrm{SU}(3)`$, `intermediate_crossover_unconditionally_bridged: false`), infinite-volume weak-* thermodynamic limit passage, continuum scaling $`a \to 0^+`$, and the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem (`continuum_4d_ym_mass_gap_proved: false`).
