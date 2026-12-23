# 4D D4 Local Plaquette Correlator Contraction SDP and Landau-Fixed Admissible U(1)_Y Neuberger Overlap Audit

**Scope.** This note reports two dual-verified studies on the 4D $`D_4`$ root-lattice gauge-fermion architecture:

1. **4D $`D_4`$ Local Single-Plaquette Correlator Contraction SDP ($`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$):** Exact 23-variable $`\mathrm{SU}(2)`$ and 14-variable $`\mathrm{SU}(3)`$ moment SDPs coupling the $`D_4`$ Makeenko-Migdal Schwinger-Dyson equations, $`L \le 8`$ $`W(F_4)`$ Wilson-loop Gram and single-slice ($`H_0`$ and $`H_{23}`$) reflection-positivity blocks, and the exact single-link conditional-variance Schur contraction $`[[C_{\mathrm{loc}}(0), C_{\mathrm{loc}}(1)], [C_{\mathrm{loc}}(1), C_{\mathrm{loc}}(0) - v_{\mathrm{min}}]] \ge 0`$ across `beta in {0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0}`. Unproved multi-step Hankel blocks and sign constraints on $`C_{\mathrm{loc}}(1)`$ are omitted because $`C_{\mathrm{loc}}(tau) = <O_p(0) O_p(tau (1,1,0,0))>`$ is a **local single-plaquette correlator** (summing all spatial momenta and strictly distinct from the zero-momentum $`0++`$ time-slice glueball correlator $`C_{0++}(t)`$). Every bound is backed by exact `BigInt` rational $`LDL^T`$ dual certificates independently re-verified in TypeScript `BigInt` arithmetic and cross-checked against live deterministic 4D $`D_4`$ $`[8, 4, 4, 4]`$ Monte Carlo (256 sites, 8,192 simple triangular plaquettes, 0 2-cycles).
2. **Landau-Fixed Admissibility-Constrained (`||1 - U_p|| < eps_adm`) 4D $`D_4`$ $`U(1)_Y`$ Neuberger Overlap and Luescher Measure Audit:** Exact dense massless Neuberger overlap ($`D_{\mathrm{ov}}`$, Ginsparg-Wilson residual $`\le 4.81 \times 10^{-14}`$) on self-loop-free 4D $`D_4`$ quotients ($`N = 16`$ $`D_4 / (2 D_4)`$ and $`N = 32`$ $`[4, 4, 2, 2]`$) versus matched-volume $`Z^4`$ controls ($`[2, 2, 2, 2]`$ and $`[4, 2, 2, 2]`$) across hard-wall Metropolis admissible ensembles $`eps_{\mathrm{adm}} in \{0.05, 0.10, 0.20, 0.40, 0.80, 1.60\}`$ plus genuine unconstrained $`rough_{\mathrm{Haar}}`$, and a dedicated **matched continuum field-strength** $`rms(6 F_p / Area_p)`$ sweep ($`Area(D_4) = sqrt(3)/2`$ vs $`Area(Z^4) = 1`$). All ensembles are fixed to exact $`U(1)`$ Landau gauge ($`\max |div \sin(6 A)| < 1 \times 10^{-12}`$) to remove un-gauge-fixed $`O(A^5)`$ pure-gauge link-RMS drift, and frame-independent Luescher gauge-variation curvature `delta_eta` and contractible 2-parameter Berry/Wess-Zumino holonomy are evaluated on **both $`D_4`$ and $`Z^4`$**.
3. **Lean 4.35.0 Formalization:** Three non-vacuous public headline theorems (`thm_dgsac_*`) in [`code/proof/Vibe/D4GlueballSDPAndAdmissibleChiralOverlap.lean`](../code/proof/Vibe/D4GlueballSDPAndAdmissibleChiralOverlap.lean) compiling with zero `sorry`, zero warnings, and zero external-kernel portability findings.

**Does not prove.**

- Does **not** prove the continuum 4D Clay Yang-Mills mass gap `lim_{t -> inf, a -> 0+} m_eff(t) / a > 0`. The SDP certifies strictly positive finite-$`t`$ contraction $`R_{1,\mathrm{loc}} = C_{\mathrm{loc}}(1) / C_{\mathrm{loc}}(0) < 1`$ ($`m_{\mathrm{eff},\mathrm{loc}}(0) > 0`$) for the **local single-plaquette correlator** $`C_{\mathrm{loc}}(t)`$ at finite lattice spacing $`a > 0`$. Because $`C_{\mathrm{loc}}(t)`$ sums all spatial momenta, it is UV-dominated and exhibits $`m_{\mathrm{eff},\mathrm{loc}}(0) > 0`$ even in free massless gauge theory. Moreover, the constructive reflection-positive power-law countermodel $`C(t) = (1 + t)^{-4}`$ satisfies every abstract Hankel inequality with $`m_{\mathrm{eff}}(0) = 4 \ln 2 > 0`$ while `lim_{t -> inf} m_eff(t) = 0`.
- Does **not** impose or claim multi-step Hankel reflection positivity for the local single-plaquette correlator $`C_{\mathrm{loc}}(tau)`$ along $`(1, 1, 0, 0)`$ (which carries $`\cos(p_1 tau)`$ momentum sign factors and lacks link-hyperplane reflection `x_0 -> 1 - x_0` on $`D_4`$). Lean's Hankel monotonicity theorem applies strictly to abstract $`T \ge 0`$ reflection-positive correlators.
- Does **not** construct a non-perturbative rough-orbit or non-Abelian chiral lattice gauge theory. Admissibility `||1 - U_p|| < eps_adm` controls smooth abelian $`U(1)_Y`$ overlap phase dispersion and anomaly-cancellation ratios below $`eps_{\mathrm{adm}}^* = 1.80`$, whereas genuine rough-Haar $`D_4`$ orbits still exhibit a `3.52x` to `4.12x` Landau-fixed phase-RMS penalty relative to $`Z^4`$ and breakdown of anomaly suppression (`0.5x` to `2.8x`).

**Parameter and Regulator Disclosure.**

- Free continuous fit parameters: $`k_{\mathrm{continuous}} = 0`$.
- Free discrete fit parameters: $`k_{\mathrm{discrete}} = 0`$.
- Fixed lattice/overlap parameters: $`D_4`$ 24-root triangulation (8 triangles per link, 8 spatial triangles per site in $`x_0 = t`$, 24 slab triangles per site, plaquette 2-form area `sqrt(3)/2`), $`Z^4`$ square plaquette area 1.0, Wilson parameter $`r = 1`$, overlap mass $`m_0 = 1`$, fixed deterministic `SplitMix64` PRNG seeds, zero silent clamps (`zero_silent_clamps = true`).
- Exact rational versus floating-point boundary: All exported $`LDL^T`$ dual certificates in `results-full.json` are exact integer-scaled rational numbers re-verified bit-exact in TypeScript `BigInt` arithmetic and in Lean `4.35.0` kernel proofs for the `1 x 1 + 2 x 2` local-correlator contraction blocks. For $`\mathrm{SU}(3)`$, the 14-variable rational $`LDL^T`$ certificate certifies $`C_{\mathrm{loc}}(0) \le c0_{\mathrm{hi},\mathrm{rat}}`$, and the exact rational contraction $`R_{1,\mathrm{loc}} \le 1 - v_{\mathrm{su3},\mathrm{rat}} / (2 * c0_{\mathrm{hi},\mathrm{rat}}) < 1`$ is derived in exact `BigInt` arithmetic directly from $`(v_{\mathrm{su3},\mathrm{rat}}, c0_{\mathrm{hi},\mathrm{rat}})`$ with zero `10000/10000` fallback. Monte Carlo averages, jackknife errors, Landau gauge fixing, and dense complex overlap eigendecompositions run in IEEE-754 `f64` with independent LU versus QR cross-checks ($`\le 1.5 \times 10^{-14}`$).

## 1. Exact 4D D4 Geometry and Analytic Bounds Audit

Every combinatorial and analytic input entering both parts was computed in Rust and independently cross-checked in TypeScript (`G02`) and Lean (`thm_dgsac_u1y_anomaly_cancellation_and_d4_admissibility_gap`):

| Quantity | Exact Value | Role |
| --- | --- | --- |
| $`D_4`$ nearest-neighbor roots $`z`$ | 24 | 8 spatial ($`x_0 = 0`$) + 16 timelike ($`x_0 = +-1`$) |
| Triangles incident to each link | 8 | Enters Makeenko-Migdal SD equations and heat-bath coupling `8 beta` |
| Spatial triangles per site ($`x_0 = t`$) | 8 | Local plaquette operator $`O_p(t) = W_p(t) - <W_p>`$ |
| Slab triangles per site ($`x_0 in \{t, t+1\}`$) | 24 | One-step temporal transfer slab |
| Triangles crossing $`x_0 = t`$ | 0 | Exact site-hyperplane reflection positivity along $`x_0`$ |
| $`H_{23} = \{x_2 = x_3\}`$ crossing triangles self-reflected | `48 / 48` | Exact $`H_{23}`$ single-slice reflection positivity |
| Minimal octahedron lateral triangles ($`t = 0`$ to $`t = 1`$) | 6 | Exact strong-coupling cylinder $`C(t) \sim u(beta)^{6t}`$ |
| Link-disjoint triangle packing density on $`D_4`$ | `27 / 256` | Verified in `note/d4-high-order-loop-bootstrap-sdp.md`, enters Gibbs-Bogoliubov free-energy floor |
| `24 x 24` commutator tiling census `(0-tri / 2-tri / 4-tri)` | `48 / 384 / 144` | Weighted triangle sum `1344` |
| $`[W, D_{\mathrm{slash}}]`$ commutator norm $`K_{\mathrm{WD}}`$ | $`(28 / 3) sqrt(2) = 13.199327`$ | Bounds `\|\|[W, D_slash]\|\|_op <= K_WD eps_adm` in $`H_W^2`$ |
| Pauli/clover magnetic commutator norm `K_clover` | $`(8 / 3) sqrt(3) + 4 = 8.618802`$ | Bounds antisymmetric `Sigma_clover` in $`D_{\mathrm{slash}}^{dag} D_{\mathrm{slash}}`$ (`1536 sqrt(3)/576 + 2304/576`) |
| Combined HJL commutator norm `K_HJL_total` | $`K_{\mathrm{WD}} + K_{\mathrm{clover}} = 21.818129`$ | Total HJL $`H_W^2`$ commutator budget ($`eps_{\mathrm{adm}} < 1 / 21.8181 = 0.04583`$) |
| Free 4D $`D_4`$ $`min_p H_W(p)^2`$ on $`16^4`$ Brillouin zone | 1.000000 | Exact free overlap spectral gap $`m_0^2 = 1`$ |
| $`\mathrm{SU}(2)`$ conditional variance ordering $`\max(Var_{\mathrm{par}} - Var_{\mathrm{perp}})`$ | $`-5.21 \times 10^{-5} < 0`$ on `(0, 200]` | Proves $`Var(a . e) \ge Var_{\mathrm{parallel}}(alpha)`$ for every staple alignment |
| $`\mathrm{SU}(3)`$ uniform gradient bound $`\max \vert grad W_P\vert ^2`$ | $`0.114736 < 1 / 8`$ | Enters rigorous uniform Casimir IBP constant ($`\mathrm{Tr}(T_a T_b) = 1/2 delta_{ab}`$) |

**Analytic justification of $`Var_{\mathrm{parallel}}(alpha) \le Var_{\mathrm{perp}}(alpha)`$ ($`\mathrm{SU}(2)`$):** Under the single-link heat-bath density proportional to $`\exp(alpha a_0)`$ on $`S^3`$, any unit direction $`e`$ at angle `phi` to the staple axis has conditional variance $`Var(a . e) = \cos^2(phi) Var_{\mathrm{parallel}}(alpha) + \sin^2(phi) Var_{\mathrm{perp}}(alpha)`$, where $`Var_{\mathrm{parallel}}(alpha) = 1 - 3 r/alpha - r^2`$ and $`Var_{\mathrm{perp}}(alpha) = r/alpha`$ ($`r = I_2(alpha)/I_1(alpha)`$). The inequality $`Var_{\mathrm{parallel}}(alpha) \le Var_{\mathrm{perp}}(alpha)`$ is equivalent to the Bessel/Turan-type inequality $`r^2 + (4/alpha) r \ge 1`$, which holds strictly for all $`alpha > 0`$ ($`1 + alpha^2/48 + \text{–}.`$ as `alpha -> 0`, $`1 + 1/alpha - 3/alpha^2 + \text{–}.`$ as `alpha -> inf`, and verified numerically across 4,000 points on `(0, 200]` with $`\max(Var_{\mathrm{parallel}} - Var_{\mathrm{perp}}) = -5.21 \times 10^{-5} < 0`$).

**Analytic justification of $`\mathrm{SU}(3)`$ Casimir IBP constant:** For the single-link action $`S_l(U) = beta sum_{k=1}^8 W_{P_k}(U)`$ ($`W_P = (1/3) \mathrm{Re} \mathrm{Tr}(U_P)`$) with standard generators $`\mathrm{Tr}(T_a T_b) = (1/2) delta_{ab}`$ ($`C_F = 4/3`$), we have $`E[-Delta W_P] = (4/3) u_P`$, $`|Delta S_l| = (4/3) |S_l| \le (32/3) beta`$, and $`|grad W_P|^2 = (1/18) [sum_j \sin^2(t_j) - (1/3)(sum_j \sin(t_j))^2] \le 0.11475 < 1/8`$, whence $`|grad S_l|^2 \le (8 beta sqrt(1/8))^2 = 8 beta^2`$. Integration by parts on the conditional measure $`dmu_l proportional \text{ to } \exp(S_l(U)) dU`$ and Cauchy-Schwarz give the uniform lower bound

```
E[Var(W_P | U_{\ l})] >= ((4/3) u_P)^2 / (8 beta^2 + (32/3) beta)^2 = u_P^2 / (36 * (beta^2 + (4/3) beta)^2).
```

Combining this with the exact Haar lower bound $`v_{\mathrm{sc}} = (1/18) \exp(-16 beta)`$ gives a strictly positive, assumption-free $`\mathrm{SU}(3)`$ conditional-variance floor $`v_{\mathrm{su3}} = \max(v_{\mathrm{sc}}, v_{\mathrm{cas}})`$ at every $`beta > 0`$.

## 2. Part 1: 4D D4 Local Plaquette Correlator Contraction SDP

### 2.1 Valid Constraints Only (Zero Unproved Hankel Blocks)

For the local single-plaquette correlator $`C_{\mathrm{loc}}(tau) = <O_p(0) O_p(tau (1,1,0,0))>`$ ($`O_p = W_p - <W_p>`$), multi-step Hankel blocks and $`C_{\mathrm{loc}}(1) \ge 0`$ are intentionally omitted. The 23-variable $`\mathrm{SU}(2)`$ SDP and 14-variable $`\mathrm{SU}(3)`$ SDP enforce **only** mathematically proved constraints:

1. Exact $`D_4`$ Makeenko-Migdal Schwinger-Dyson equalities and exact variance / $`H_{23}`$-adjacent correlator identities,
2. Valid positive-semidefinite closed-loop Gram matrices and single-slice $`H_0`$ and $`H_{23}`$ reflection-positivity matrices,
3. Exact $`\mathrm{SU}(2)`$ Bessel heat-bath secant/tangent bounds and exact convex Gibbs-Bogoliubov free-energy lower bounds $`u(beta) \ge \max(f_{\mathrm{var}}(beta) / beta, (f_{\mathrm{var}}(beta) - f_{\mathrm{hi}}(prev)) / (beta - prev))`$ (using the 27/256 link-disjoint triangle packing free-energy floor and mean-field KL bound with **zero** unproved $`\mathrm{SU}(3)`$ Griffiths derivative assumption),
4. Exact Cauchy-Schwarz $`[[C_{\mathrm{loc}}(0), C_{\mathrm{adj}}], [C_{\mathrm{adj}}, C_{\mathrm{loc}}(0)]] \ge 0`$,
5. Exact Law-of-Total-Variance plus Cauchy-Schwarz single-link conditional-variance Schur contraction $`[[C_{\mathrm{loc}}(0), C_{\mathrm{loc}}(1)], [C_{\mathrm{loc}}(1), C_{\mathrm{loc}}(0) - v_{\mathrm{min}}]] \ge 0`$ ($`C_{\mathrm{loc}}(1)`$ unconstrained in sign within $`[-1, 1]`$).

### 2.2 Certified Crossover Sweep vs Live 4D D4 $`[8, 4, 4, 4]`$ Monte Carlo

All 8/8 couplings across the crossover ($`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$) have 100% Monte Carlo containment inside the certified SDP brackets (`all_mc_inside_certified_brackets = true` on $`[8, 4, 4, 4]`$, 256 sites, 8,192 simple triangles, 0 2-cycles). Both local single-plaquette $`\mathrm{MC} C_{\mathrm{loc}} m_{\mathrm{eff}}(0)`$ (matching the SDP observable `C_loc`) and zero-momentum $`\mathrm{MC} 0++ Slice m_{\mathrm{eff}}(0)`$ (a separate physical channel) are displayed side by side:

#### SU(2) Crossover Table (23-Variable SDP, Exact Rational $`LDL^T`$ Ratio Certificates)

| `beta` | SDP $`u_p`$ Bracket | MC $`u_p`$ | SDP $`C_{\mathrm{loc}}(0)`$ Bracket | MC $`C_{\mathrm{loc}}(0)`$ | Certified $`R_{1,\mathrm{loc}}`$ Upper | MC $`R_{1,\mathrm{loc}}`$ | SDP $`C_{\mathrm{loc}} m_{\mathrm{eff}}(0)`$ Lower | MC $`C_{\mathrm{loc}} m_{\mathrm{eff}}(0)`$ | MC $`0++`$ Slice $`m_{\mathrm{eff}}(0)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | $`[0.0866, 0.6581]`$ | `0.1296 +- 0.0003` | $`[0.0734, 0.4006]`$ | 0.2416 | `8471 / 10000` | $`-0.0002`$ | 0.1659 | noise-dominated | noise-dominated |
| 1.0 | $`[0.1113, 0.8193]`$ | `0.2980 +- 0.0004` | $`[0.0216, 0.4914]`$ | 0.2069 | `9601 / 10000` | 0.0027 | 0.0407 | `5.920 +- 0.546` | `3.618 +- 0.819` |
| 1.5 | $`[0.1210, 0.8779]`$ | `0.5967 +- 0.0002` | $`[0.0099, 0.5538]`$ | 0.0914 | `9834 / 10000` | 0.0030 | 0.0167 | `5.795 +- 1.216` | `4.003 +- 0.390` |
| 2.0 | $`[0.2015, 0.9078]`$ | `0.7168 +- 0.0002` | $`[0.0056, 0.5996]`$ | 0.0479 | `9912 / 10000` | 0.0036 | 0.0088 | 5.641 | `4.334 +- 1.052` |
| 3.0 | $`[0.3826, 0.9382]`$ | `0.8189 +- 0.0002` | $`[0.0025, 0.6407]`$ | 0.0208 | `9964 / 10000` | 0.0198 | 0.0036 | `3.920 +- 0.354` | noise-dominated |
| 4.0 | $`[0.4926, 0.9535]`$ | `0.8661 +- 0.0002` | $`[0.0014, 0.6124]`$ | 0.0116 | `9981 / 10000` | 0.0197 | 0.0019 | `3.928 +- 0.999` | `3.932 +- 1.035` |
| 5.0 | $`[0.5669, 0.9628]`$ | `0.8938 +- 0.0001` | $`[0.0009, 0.5701]`$ | 0.0074 | `9988 / 10000` | 0.0276 | 0.0012 | `3.590 +- 0.393` | noise-dominated |
| 6.0 | $`[0.6206, 0.9689]`$ | `0.9120 +- 0.0001` | $`[0.0006, 0.5286]`$ | 0.0051 | `9992 / 10000` | 0.0090 | 0.0008 | 4.716 | noise-dominated |

#### SU(3) Crossover Table (14-Variable SDP, $`C_{\mathrm{loc}}(0)`$ Rational $`LDL^T`$ + Exact Rational Schur Contraction)

| `beta` | SDP $`u_p`$ Bracket | MC $`u_p`$ | SDP $`C_{\mathrm{loc}}(0)`$ Upper | MC $`C_{\mathrm{loc}}(0)`$ | Certified $`v_{\mathrm{su3}}`$ Floor | Exact Rational $`R_{1,\mathrm{loc}}`$ Upper | MC $`R_{1,\mathrm{loc}}`$ | SDP $`C_{\mathrm{loc}} m_{\mathrm{eff}}(0)`$ Lower |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | $`[0.0015, 0.5178]`$ | 0.0289 | 0.6914 | 0.0602 | $`1.86 \times 10^{-5}`$ | 0.999986522 | 0.0011 | $`1.35 \times 10^{-5}`$ |
| 1.0 | $`[0.0031, 0.7042]`$ | 0.0608 | 0.6945 | 0.0646 | $`4.84 \times 10^{-8}`$ | 0.999999965 | 0.0011 | $`3.49 \times 10^{-8}`$ |
| 1.5 | $`[0.0047, 0.7885]`$ | 0.0967 | 0.6945 | 0.0692 | $`3.46 \times 10^{-8}`$ | 0.999999975 | 0.0007 | $`2.49 \times 10^{-8}`$ |
| 2.0 | $`[0.0065, 0.8358]`$ | 0.1386 | 0.6945 | 0.0728 | $`2.62 \times 10^{-8}`$ | 0.999999981 | 0.0014 | $`1.89 \times 10^{-8}`$ |
| 3.0 | $`[0.0101, 0.8867]`$ | 0.2626 | 0.6945 | 0.0762 | $`1.69 \times 10^{-8}`$ | 0.999999988 | $`-0.0004`$ | $`1.22 \times 10^{-8}`$ |
| 4.0 | $`[0.0140, 0.9136]`$ | 0.5897 | 0.6945 | 0.0349 | $`1.19 \times 10^{-8}`$ | 0.999999991 | 0.0110 | $`8.57 \times 10^{-9}`$ |
| 5.0 | $`[0.1304, 0.9302]`$ | 0.6909 | 0.6945 | 0.0212 | $`4.71 \times 10^{-7}`$ | 0.999999661 | 0.0223 | $`3.39 \times 10^{-7}`$ |
| 6.0 | $`[0.2235, 0.9414]`$ | 0.7489 | 0.6912 | 0.0140 | $`7.17 \times 10^{-7}`$ | 0.999999482 | $`-0.0064`$ | $`5.18 \times 10^{-7}`$ |

All six exported dual certificates for `beta in {0.5, 1.0, 2.0}` (3 full 23-variable $`\mathrm{SU}(2)`$ direct $`R_{1,\mathrm{loc}} < 1`$ rational $`LDL^T`$ certs plus 3 full 14-variable $`\mathrm{SU}(3)`$ $`C_{\mathrm{loc}}(0) \le c0_{\mathrm{hi},\mathrm{rat}}`$ rational $`LDL^T`$ certs paired with exact `BigInt` Schur contraction $`R_{1,\mathrm{loc}} \le 1 - v_{\mathrm{su3},\mathrm{rat}} / (2 * c0_{\mathrm{hi},\mathrm{rat}}) < 1`$) pass bit-exact TypeScript `BigInt` verification (`G04`, 0 Hankel blocks, minimum pivot $`1.00 \times 10^{-9}`$).

### 2.3 Part 1 Negative Controls and Strong-Coupling Analytic Check

- **Broken conditional-variance contraction ($`beta = 1.0`$):** Forcing $`C_{\mathrm{loc}}(1) \ge C_{\mathrm{loc}}(0) + 1/20`$ contradicts the exact Schur contraction $`[[C_{\mathrm{loc}}(0), C_{\mathrm{loc}}(1)], [C_{\mathrm{loc}}(1), C_{\mathrm{loc}}(0) - v_{\mathrm{min}}]] \ge 0`$ and makes the primal infeasible (`broken_contraction_infeasible = true`, $`primal_{\mathrm{res}} = 0.014815`$).
- **Flipped Schwinger-Dyson sign ($`beta = 1.0`$):** Negating the $`D_4`$ Makeenko-Migdal loop-splitting term produces an infeasible primal ($`primal_{\mathrm{res}} = 0.019285`$) and collapses the $`u_p`$ bracket to $`[0.0395, 0.0395]`$, violating the live MC measurement `0.2980 +- 0.0004`.
- **Analytic strong-coupling check ($`beta = 0.25`$, $`\mathrm{SU}(2)`$):** Live MC measures $`C_{\mathrm{loc}}(0) = 0.248418`$ against the exact analytic leading expansion 0.248060 (0.145% relative error) and $`u_p = 0.063701`$ against 0.062338 (2.19% relative error). The SDP lower bound $`m_{\mathrm{eff},\mathrm{loc}}(0) \ge 0.4360`$ sits cleanly below the exact 6-triangle octahedron strong-coupling cylinder mass $`m_{\mathrm{SC}} = 16.6511`$.
- **Scope-boundary power-law countermodel:** $`C(t) = (1 + t)^{-4}`$ satisfies every abstract Hankel reflection-positivity minor with $`m_{\mathrm{eff}}(0) = 2.7726`$, $`m_{\mathrm{eff}}(1) = 1.6219`$, and `m_eff(100) = 0.0394 -> 0`, proving constructively that finite-$`t`$ effective-mass positivity does not imply a nonzero asymptotic spectral gap.

## 3. Part 2: Landau-Fixed Admissible 4D D4 vs Z4 U(1)_Y Neuberger Overlap Audit

### 3.1 Exact Overlap Identities and Exact U(1) Landau Gauge Fixing

Dense complex eigendecomposition of the native 4D $`D_4`$ Wilson-Dirac Hermitian kernel $`H_W = gamma_5 (D_W - m_0)`$ ($`m_0 = 1`$, $`r = 1`$) and exact massless Neuberger overlap $`D_{\mathrm{ov}} = 1 + gamma_5 sign(H_W)`$ satisfies every chiral identity to machine precision:

- $`N = 16`$ ($`D_4 / (2 D_4)`$, singlet dimension 64): free GW residual $`2.89 \times 10^{-14}`$, interacting GW residual $`2.81 \times 10^{-14}`$, `gamma_hat_5^2 - I` residual $`2.69 \times 10^{-14}`$, chiral projector residual $`1.39 \times 10^{-14}`$, LU versus QR log-determinant difference $`7.11 \times 10^{-15}`$, LU versus QR phase difference $`1.42 \times 10^{-14}`$.
- $`N = 32`$ ($`D_4 [4, 4, 2, 2]`$, singlet dimension 128): free GW residual $`3.80 \times 10^{-14}`$, interacting GW residual $`4.81 \times 10^{-14}`$.

Every sampled $`D_4`$ and $`Z^4`$ configuration is fixed to exact $`U(1)`$ Landau gauge by iterative over-relaxed maximization of $`sum_e \cos(6 A_e)`$ until $`max_x |div \sin(6 A)| < 1 \times 10^{-12}`$ (with an assertion confirming that `max_p ||1 - U_p||` is invariant to $`< 1 \times 10^{-10}`$). This removes arbitrary un-gauge-fixed $`O(A^5)`$ pure-gauge link-RMS drift. Note two transparent geometric differences between the matched-volume tori that remain after Landau gauge fixing: (i) $`D_4`$ has 12 links/site ($`z = 24`$) versus 4 links/site ($`z = 8`$) on $`Z^4`$, so at equal plaquette flux $`D_4`$ distributes the vector potential across `3x` more links ($`d4_{\mathrm{rms},\mathrm{link},\mathrm{landau}} < z4_{\mathrm{rms},\mathrm{link},\mathrm{landau}}`$), and (ii) the $`Z^4`$ $`[2, 2, 2, 2]`$ control has length-2 directions with degenerate opposite-edge parallel links (2-cycles) whereas $`D_4 / (2 D_4)`$ is self-loop-free with 24 neighbors per site.

### 3.2 Matched `eps_adm` Sweep (Landau-Fixed Phase RMS + Frame-Independent $`D_4`$ & $`Z^4`$ Luescher GV & Berry Holonomy)

Explicit admissible $`eps_{\mathrm{adm}} = 1.60`$ is reported separately from genuine unconstrained $`rough_{\mathrm{Haar}}`$ (zero silent substitution):

#### Volume $`N = 16`$ (20 Landau-fixed samples/row, $`D_4 / (2 D_4)`$ vs $`Z^4 [2, 2, 2, 2]`$)

| `eps_adm` | $`D_4`$ `rms(F/A)` | $`Z^4`$ `rms(F/A)` | $`D_4`$ $`rms_L`$ | $`Z^4`$ $`rms_L`$ | $`D_4`$ `gap` | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS | $`D_4 / Z^4`$ Luescher GV | $`D_4`$ GV $`14_L/16_L`$ | $`D_4 / Z^4`$ Berry Curv | $`D_4`$ Berry $`14_L/16_L`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.0270 | 0.0257 | 0.0208 | 0.0286 | 0.994 | `0.34x` | `22.10x` | `47.9x` | `0.02x` | `4,959.1x` |
| 0.10 | 0.0552 | 0.0508 | 0.0417 | 0.0603 | 0.984 | `0.32x` | `5.03x` | `236.1x` | `0.02x` | `1,826.5x` |
| 0.20 | 0.1094 | 0.0990 | 0.0823 | 0.1003 | 0.971 | `0.30x` | `3.83x` | `151.6x` | `0.06x` | `1,113.3x` |
| 0.40 | 0.2193 | 0.2019 | 0.1603 | 0.1997 | 0.941 | `1.11x` | `0.51x` | `396.3x` | `0.01x` | `401.0x` |
| 0.80 | 0.4522 | 0.4113 | 0.3587 | 0.4575 | 0.825 | `0.57x` | `0.08x` | `122.7x` | `3.61x` | `5.7x` |
| 1.60 | 1.0114 | 0.9094 | 0.7335 | 0.8939 | 0.601 | `0.34x` | `0.94x` | `2.2x` | `13.22x` | `1.8x` |
| $`rough_{\mathrm{Haar}}`$ | 2.0970 | 1.8164 | 1.4590 | 1.2013 | 0.281 | `4.12x` | `17.27x` | `0.5x` | `10.35x` | `1.5x` |

#### Volume $`N = 32`$ (10 Landau-fixed samples/row, $`D_4 [4, 4, 2, 2]`$ vs $`Z^4 [4, 2, 2, 2]`$)

| `eps_adm` | $`D_4`$ `rms(F/A)` | $`Z^4`$ `rms(F/A)` | $`D_4`$ $`rms_L`$ | $`Z^4`$ $`rms_L`$ | $`D_4`$ `gap` | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS | $`D_4 / Z^4`$ Luescher GV | $`D_4`$ GV $`14_L/16_L`$ | $`D_4 / Z^4`$ Berry Curv | $`D_4`$ Berry $`14_L/16_L`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.0274 | 0.0251 | 0.0178 | 0.0209 | 0.990 | `0.03x` | `25.74x` | `64.9x` | `0.06x` | `23,135.6x` |
| 0.10 | 0.0550 | 0.0494 | 0.0368 | 0.0441 | 0.985 | `0.11x` | `2.29x` | `528.4x` | `0.06x` | `4,813.5x` |
| 0.20 | 0.1101 | 0.1022 | 0.0734 | 0.0859 | 0.957 | `0.04x` | `0.49x` | `3,179.6x` | `3.33x` | `148.8x` |
| 0.40 | 0.2183 | 0.1997 | 0.1407 | 0.1657 | 0.912 | `0.01x` | `0.14x` | `95.7x` | `0.17x` | `76.7x` |
| 0.80 | 0.4458 | 0.4106 | 0.2793 | 0.3119 | 0.779 | `0.02x` | `0.11x` | `96.4x` | `0.06x` | `136.0x` |
| 1.60 | 1.0160 | 0.9154 | 0.6612 | 0.6857 | 0.439 | `0.13x` | `0.02x` | `75.7x` | `0.04x` | `71.9x` |
| $`rough_{\mathrm{Haar}}`$ | 2.0914 | 1.8155 | 1.4495 | 1.1847 | 0.337 | `3.52x` | `1.06x` | `2.8x` | `0.21x` | `0.8x` |

### 3.3 Matched Continuum Field-Strength Comparison ($`N = 16`$, $`eps_{D_4} = (sqrt(3)/2) * eps_{\mathrm{Z4}}`$)

Scaling $`D_4`$'s admissibility wall by $`Area(D_4) / Area(Z^4) = sqrt(3)/2`$ matches physical continuum field strength $`rms(6 F_p / Area_p)`$ directly between $`D_4`$ and $`Z^4`$:

| Flux Level ($`eps_{\mathrm{Z4}}`$) | $`D_4`$ `rms(F/A)` | $`Z^4`$ `rms(F/A)` | $`D_4`$ $`rms_L`$ | $`Z^4`$ $`rms_L`$ | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS | $`D_4 / Z^4`$ Luescher GV | $`D_4`$ GV $`14_L/16_L`$ | $`D_4 / Z^4`$ Berry Curv | $`D_4`$ Berry $`14_L/16_L`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.0237 | 0.0249 | 0.0180 | 0.0299 | `0.16x` | `4.07x` | `293.2x` | `0.02x` | `4,725.8x` |
| 0.10 | 0.0473 | 0.0496 | 0.0372 | 0.0633 | `0.10x` | `1.44x` | `232.0x` | `0.02x` | `15.9x` |
| 0.20 | 0.0947 | 0.0998 | 0.0695 | 0.1164 | `0.17x` | `0.06x` | `203.9x` | `0.09x` | `1,669.6x` |
| 0.40 | 0.1903 | 0.2016 | 0.1526 | 0.2462 | `0.14x` | `0.14x` | `115.5x` | `0.01x` | `240.8x` |
| 0.80 | 0.3855 | 0.3984 | 0.2861 | 0.4267 | `1.22x` | `0.55x` | `3.4x` | `0.04x` | `106.4x` |

**Honest physical interpretation of the unconflated $`D_4`$ vs $`Z^4`$ comparison:**

1. **Landau-fixed $`\mathrm{SM} 16_L`$ phase RMS:** Removing un-gauge-fixed $`O(A^5)`$ pure-gauge drift preserves the smooth-regime improvement (`0.10x` to `0.17x` at matched continuum flux for $`eps_{\mathrm{Z4}} \le 0.40`$ on $`N = 16`$, and `0.01x` to `0.11x` for $`eps_{\mathrm{adm}} \le 0.80`$ on $`N = 32`$), while reversing sharply on genuine $`rough_{\mathrm{Haar}}`$ (`4.12x` on $`N = 16`$, `3.52x` on $`N = 32`$).
2. **Frame-independent curved Berry holonomy:** Across all five matched-continuum-flux points (0.05 to 0.80), $`D_4`$'s frame-independent curved Berry holonomy is `11x` to `100x` smaller than $`Z^4`$ (`0.01x` to `0.09x`), and on $`N = 16`$ matched $`eps_{\mathrm{adm}} \le 0.40`$ it is `16x` to `100x` smaller (`0.01x` to `0.06x`) before reversing to `3.61x` at 0.80, `13.22x` at 1.60, and `10.35x` on $`rough_{\mathrm{Haar}}`$.
3. **Frame-independent Luescher gauge-variation curvature `delta_eta`:** The comparison is **regime-dependent** and must not be overstated. At moderate admissible flux (0.20 to 0.80 matched-flux on $`N = 16`$, and 0.20 to 1.60 on $`N = 32`$), $`D_4`$'s `delta_eta` is strictly smaller than $`Z^4`$ (`0.06x` to `0.55x` on $`N = 16`$ flux-matched, `0.02x` to `0.49x` on $`N = 32`$). At ultra-small flux (0.05 to 0.10), $`D_4`$'s `delta_eta` is **larger** than $`Z^4`$ (`4.07x, 1.44x` flux-matched, `22.1x, 5.03x` at matched `eps_adm`, `25.74x, 2.29x` on $`N = 32`$) even though $`D_4`$ shows `47.9x` to `528.4x` $`14_L / 16_L`$ anomaly suppression while $`Z^4`$ ($`[2, 2, 2, 2]`$ and $`[4, 2, 2, 2]`$, which have degenerate $`L = 2`$ opposite-edge 2-cycles) shows `0.8x` suppression on the gauge-variation loop. On genuine $`rough_{\mathrm{Haar}}`$, $`D_4`$ anomaly suppression collapses (`0.5x` GV / `1.5x` Berry on $`N = 16`$, `2.8x` GV / `0.8x` Berry on $`N = 32`$).
4. **Vector-like negative control (`+6, -6`):** Remains at machine roundoff ($`\le 2.26 \times 10^{-13}`$ phase RMS, $`\le 1.34 \times 10^{-15}`$ Luescher GV and Berry curvature) across every threshold on both lattices.

### 3.4 Fine Critical-Threshold Scan ($`eps_{\mathrm{adm}}^*`$) on $`N = 16`$ (Landau-Fixed)

| `eps_adm` | $`D_4`$ $`\min \Vert lambda(H_W)\Vert`$ | $`Z^4`$ $`\min \Vert lambda(H_W)\Vert`$ | $`D_4`$ $`rms_L`$ | $`Z^4`$ $`rms_L`$ | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS |
| --- | --- | --- | --- | --- | --- |
| 0.05 | 0.991 | 0.988 | 0.021 | 0.027 | 0.54 |
| 0.10 | 0.987 | 0.974 | 0.041 | 0.058 | 0.34 |
| 0.20 | 0.970 | 0.954 | 0.086 | 0.107 | 0.56 |
| 0.40 | 0.926 | 0.902 | 0.161 | 0.235 | 0.35 |
| 0.60 | 0.885 | 0.847 | 0.277 | 0.387 | 1.08 |
| 0.80 | 0.828 | 0.881 | 0.346 | 0.441 | 1.77 |
| 1.00 | 0.758 | 0.758 | 0.427 | 0.636 | 0.05 |
| 1.20 | 0.720 | 0.797 | 0.542 | 0.814 | 0.30 |
| 1.50 | 0.597 | 0.530 | 0.686 | 0.949 | 0.24 |
| 1.80 | 0.499 | 0.526 | 0.857 | 0.941 | 0.52 |
| 1.99 | 0.308 | 0.326 | 1.419 | 1.131 | 3.29 |

$`D_4`$'s $`\min |lambda(H_W)|`$ remains strictly above 50% of the free gap (0.50) through $`eps_{\mathrm{adm}} = 1.50`$ (0.597), crosses below 0.50 at **$`eps_{\mathrm{adm}}^* = 1.80`$** (0.499), and collapses to 0.308 at 1.99 (0.281 on unconstrained rough Haar, where $`D_4`$ Landau link RMS 1.459 exceeds $`Z^4`$'s 1.201 and phase RMS climbs to `4.12x` $`Z^4`$).

## 4. Lean 4.35.0 Formalization

[`code/proof/Vibe/D4GlueballSDPAndAdmissibleChiralOverlap.lean`](../code/proof/Vibe/D4GlueballSDPAndAdmissibleChiralOverlap.lean) compiles cleanly under Lean `4.35.0` with zero errors, zero warnings, zero `sorry`, zero banned tokens, and 0 external-kernel portability findings (`check-lean-hygiene.ts --strict-portability`):

1. **`thm_dgsac_hankel_rp_monotonicity_and_glueball_sdp_dual`**: Proves `2 x 2` and `3 x 3` Hankel spectral monotonicity ($`m_{\mathrm{eff}}(3) \le m_{\mathrm{eff}}(2) \le m_{\mathrm{eff}}(1) \le m_{\mathrm{eff}}(0)`$, using all 5 entries `c0..c4`) for abstract $`T \ge 0`$ reflection-positive correlators, proves the single-link conditional-variance Schur contraction $`-(1/2) \ln(1 - v / C_{\mathrm{loc}}(0)) \le m_{\mathrm{eff},\mathrm{loc}}(0)`$, and constructs non-vacuous Lean-kernel rational $`LDL^T`$ dual certificates (invoking `thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`) proving $`C_{\mathrm{loc}}(1) \le (91/100) C_{\mathrm{loc}}(0)`$ at $`beta = 1/2`$, $`C_{\mathrm{loc}}(1) \le (98/100) C_{\mathrm{loc}}(0)`$ at $`beta = 1`$, and $`C_{\mathrm{loc}}(1) \le (996/1000) C_{\mathrm{loc}}(0)`$ at $`beta = 2`$.
2. **`thm_dgsac_u1y_anomaly_cancellation_and_d4_admissibility_gap`**: Proves exact $`\mathrm{SM} 16_L`$ hypercharge anomaly cancellation ($`sum (6Y) = 0`$, $`sum (6Y)^3 = 0`$) against anomalous $`14_L`$ ($`-6`$, $`-216`$), single-Weyl ($`+6`$, $`+216`$), and vector-like (0, 0) controls, proves the exact `24 x 24` $`D_4`$ root-pair triangle-tiling census (`1344` weighted triangles, explicit $`D_4`$ square-pyramid apex $`v in D_4`$ for all 144 orthogonal pairs, $`[W, D_{\mathrm{slash}}]`$ factor $`1344/144 = 28/3`$, and Pauli/clover factors $`1536/576 = 8/3`$ and $`2304/576 = 4`$), and proves the abstract scalar spectral-gap lower bound $`0 < (lambda_0^2 - K_{\mathrm{comm}} eps_{\mathrm{adm}}) normSq \le qCov + cComm`$ instantiated non-vacuously with the full combined $`D_4`$ constant $`d4HjlTotalCoeff = (28/3) sqrt 2 + (8/3) sqrt 3 + 4`$ at $`eps_{\mathrm{adm}} = 1/30 < 1 / d4HjlTotalCoeff`$.
3. **`thm_dgsac_continuum_massgap_and_rough_chiral_scope_boundary`**: Constructively proves (a) the reflection-positive power-law correlator $`C_{\mathrm{pl}}(t) = (1 + t)^{-4}`$ with $`m_{\mathrm{eff}}(0) = 4 \ln 2 > 0`$ while $`inf_t m_{\mathrm{eff}}(t) = 0`$, (b) finite-$`t`$ exponential-matching failure against slower-than-exponential tails, (c) explicit breakdown of the $`D_4`$ admissibility spectral-gap lower bound at the antipodal rough-plaquette limit $`eps = 2`$ ($`1 - d4HjlTotalCoeff * 2 < 0`$), and (d) the abstract smooth-admissible versus rough-orbit chiral scope boundary.

## 5. Verbatim Verification Output

Running `test/verify/d4-glueball-sdp-and-admissible-chiral-overlap-lab.ts` against `results-smoke.json`, `results-full.json`, `D4GlueballSDPAndAdmissibleChiralOverlap.lean`, and this note produces:

```text
=== d4-glueball-sdp-and-admissible-chiral-overlap-lab verifier ===
[PASS] G01 Smoke & full JSON provenance and parameter disclosure: smoke(4 betas) + full(8 betas, 7 N=16 + 7 N=32 adm + 5 matched-flux rows), Landau-fixed, k_continuous=0, k_discrete=0
[PASS] G02 Independent TS D4 geometry, H_23, Pauli/clover HJL, and U(1)_Y anomaly cross-check: D4 tiling=48/384/144 (sum=1344), K_WD=13.1993, K_clover=8.6188, K_HJL=21.8181, Var_par<Var_perp, |grad W_P|^2<1/8, SM16=(0,0) vs 14L=(-6,-216)
[PASS] G03 Part 1 local-plaquette SDP crossover brackets, live [8,4,4,4] MC, and negative controls: 8/8 SU(2)+SU(3) MC 100% inside SDP brackets, SU(2) m_eff_loc(0) lb in [0.0008, 0.1659], strong-coupling C0 err=0.14%, broken-contraction & flip-SD rejected
[PASS] G04 Independent TS BigInt rational LDL^T verification of all SU(2) & SU(3) SDP dual certs: 6/6 full 23-var SU(2) R1 & 14-var SU(3) C0_hi+Schur rational LDL^T certs bit-exact verified in TS BigInt (0 Hankel blocks, min pivot=1.00e-9)
[PASS] G05 Part 2 Landau-fixed admissible D4 vs Z4 overlap, matched flux, Luscher GV & Berry, eps_adm*: GW<=4.81e-14, Landau div<1e-12, N=16 D4/Z4 RMS: 0.34x @0.05 (0.16x flux-matched) -> 4.12x @rough; N=32: 0.03x -> 3.52x; Berry flux-matched 0.01x-0.09x; eps_adm*=1.80
[PASS] G06 Lean 4.35.0 module structural, hygiene, and theorem sync guard: 3/3 thm_dgsac_* theorems, header closes line 54, constructive non-vacuity present, 0 banned tokens
[PASS] G07 Live perturbed-computation mutant suite (8 mutants): 8/8 live mutants killed (0 survived)
[PASS] G08 Public-safety path leak and timeless naming scan: 4/4 owned files clean (0 private paths, 0 phase prefixes, 0 em-dashes)
Summary: 8/8 gates passed (ALL GATES PASSED)
```
