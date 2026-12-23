# Independent Numerical and Formal Audit of the 2026 Chiral SU(5) Construction on 4D D_4 vs Z^4

## Executive Verdict

This dossier audits the 2026 non-Abelian chiral $`\mathrm{SU}(5)`$ `10 (+) 5bar` lattice overlap construction (`OpenAI-chiral-20261115` / `yang-mills-group/chiral`) and its finite-cutoff reflection-positivity workaround (Lu-Shao `arXiv:2611.20084`) directly on 4D $`D_4`$ against standard 4D $`Z^4`$. Every claim below is backed jointly by five zero-sorry Lean `4.35.0` theorems in `Vibe.ChiralSU5D4AuditAndObstructions` and five live pure-Rust numerical stress tests (`results-full.json`, wall time 16.80 s).

The construction splits cleanly into two sharply distinct halves. On smooth $`Q = 0`$ gauge backgrounds, the algebraic and overlap machinery works with high precision on both $`Z^4`$ and $`D_4`$, and 4D $`D_4`$ improves the free $`m_0 = 1`$ overlap kernel conditioning by an exact factor of `8.82x` ($`50/9`$ vs 49). At the same time, four concrete finite-cutoff obstructions and physical gaps remain unresolved in the finite-lattice construction: the $`1/15360`$ coarsened-link hard mask excludes 100% of thermalized Wilson Monte Carlo ensembles at standard weak couplings $`beta = 20, 30, 50`$, topological $`Q \neq 0`$ sectors force exact rank-collapse singularities ($`\det stage = 0`$) on $`\mathrm{SU}(2)`$-charged frames $`u in S^9`$, unbuffered chiral overlap Weyl fields exhibit negative reflection-positivity eigenvalues on both $`Z^4`$ (−0.4559) and $`D_4`$ (−0.5737), and finite-$`u`$ heat-kernel donors carry persistent mirror-mode leakage that surges above 34% at $`u = 1`$ on rough backgrounds.

## Formal Audit Summary (Lean 4.35.0)

Five headline theorems in `Vibe.ChiralSU5D4AuditAndObstructions` establish the exact algebraic and analytic boundaries audited numerically below:

1. `thm_csau_admissibility_cliff_and_binomial_correlation_length` proves `256 * e <= 1/60 <-> e <= 1/15360 < 7/100000`, proves $`(511/512)^512 > 1/3`$ and $`1 / \log(512/511) \ge 511`$ (showing why the proof's worst-case decay base forces correlation lengths above 511 lattice spacings), and proves `1 - 30 * eps >= 1/2 <-> eps <= 1/60` with collapse at $`eps \ge 1/30`$.
2. `thm_csau_stage_invertibility_threshold_and_rank_obstruction` proves $`stage(P, C) C^{dagger} = I + (2P - I)(C P^* C^{dagger} - P)`$, proves Neumann-series invertibility with `||stage(P, C)^{-1}|| <= (1 - delta)^{-1}` ($`3/2 \le 2`$ at $`delta = 1/3`$) in any complete normed operator ring, and proves that any spectral-flow crossing vector $`v \neq 0`$ with $`P v = v`$ and $`C P^* C^{dagger} v = 0`$ forces $`C^{dagger} v \neq 0`$, $`stage(P, C)(C^{dagger} v) = 0`$, and $`\det(stage(P, C)) = 0`$.
3. `thm_csau_finite_u_heat_donor_mirror_leakage_and_lu_shao_gap` proves that $`w(u, lam) = \exp(u lam) / (\exp(u lam) + \exp(-u lam))`$ converges on positive modes with $`1 - w(u, lam) < \exp(-2 u Delta)`$, retains strictly positive mirror-mode leakage $`w(u, -|lam|) > 0`$ for every finite $`u > 0`$, reaches $`1/2`$ at $`lam = 0`$ ($`> 1/4`$ whenever $`u |lam| \le 1/2`$), and yields the sharp two-functional reflection-positivity lower bound $`G_X \ge -delta`$ when $`G_Z \ge 0`$ and $`|G_X - G_Z| \le delta`$.
4. `thm_csau_d4_vs_z4_wilson_doubler_mass_windows` proves exact global Wilson bands $`W_{Z4}(p) in [0, 8]`$ and $`W_{D4}(p) in [0, 8/3]`$, evaluates $`W_{Z4}`$ at 5 corner representatives and $`W_{D4}`$ at 7 high-symmetry momentum representatives, proves the shared $`0 < m_0 < 2`$ sign-change bracket on those representatives, proves `9x` narrower doubler-band compression (`[2, 8/3]` vs [2, 8]), and checks the integer multiplicity/chirality sums (16 corners and 72 Brillouin-zone modes, net 0), while full Brillouin-zone $`S_{\mathrm{mu}}(p) = 0`$ root enumeration and Jacobian chiralities across all six $`D_4`$ orbits are verified numerically in Rust.
5. `thm_csau_verified_audit_certificates_and_tier_c_boundary` connects these four theorems to an explicit `2 x 2` zero-determinant crossing witness and to upstream $`\mathrm{SU}(5)`$ `10 (+) 5bar` anomaly cancellation ($`A(10) + A(5bar) = 0`$, $`b_0 = 43/3`$).

## What Holds Up Cleanly on 4D D_4

1. **Exact $`\mathrm{SU}(5)`$ pairing algebra, gauge invariance, and anomaly cancellation.** Across 14 deterministic $`\mathfrak{su}(5)`$ generators (364 triples), the symmetric cubic tensor $`d^{abc} = (1/2) \mathrm{Tr}(T^a \{T^b, T^c\})`$ cancels to $`3.89 \times 10^{-16}`$ on `10 (+) 5bar`, while single-representation negative controls remain strongly anomalous (0.300 on 10-only and 0.300 on `5bar`-only). On the full `4 x 4 x 4 x 4` 4D $`D_4`$ torus (128 sites, $`\dim = 7680`$) in the $`Q \neq 0`$ $`\mathrm{SU}(2) subset \mathrm{SU}(5)`$ instanton sector, the lattice covariant chiral anomaly Ward identity $`-(1/2) \mathrm{Tr}(rho_R(H_A) sign(H_W))`$ for $`H_A = \mathrm{diag}(1, 1, -2, 0, 0)`$ equals +2.0 on 10-only, −2.0 on `5bar`-only, and 0.0 on `10 (+) 5bar`. Finite local $`\mathrm{SU}(5)`$ gauge invariance of `Im(accord)` holds to $`9.24 \times 10^{-16}`$.
2. **Smooth $`Q = 0`$ invertibility and superior $`D_4`$ kernel conditioning.** On smooth $`Q = 0`$ $`D_4`$ links (`max ||1 - P||_op = 0.0252`), the overlap index is 0, `||P C - C P^*||_op = 0.0107 << 1/3`, and $`sigma_{\mathrm{min}}(stage) = 0.99994`$. Because $`W_{D4}(p) \le 8/3`$ while $`W_{Z4}(p) \le 8`$, the free $`m_0 = 1.0`$ overlap kernel squared condition number $`kappa(H_W^2)`$ drops from 49.000 on $`Z^4`$ to 5.556 ($`50/9`$) on $`D_4`$, an `8.82x` improvement. At roughness $`eps = 1.0`$, the interacting 15-color $`H_W`$ spectral gap remains 0.798 on $`D_4`$ vs 0.508 on $`Z^4`$.
3. **Actual link locality is orders of magnitude tighter than the 511/512 proof envelope.** Single-link finite-difference derivatives $`|d_l \mathrm{Im}(accord)|`$ on a 10-site periodic strip fit actual correlation lengths $`xi_{\mathrm{actual}} = 0.619`$ on $`D_4`$ ($`mu = 1.616`$) and $`xi_{\mathrm{actual}} = 0.200`$ on $`Z^4`$ ($`mu = 4.988`$), compared with $`xi_{\mathrm{analytic}} = -1 / \ln(511/512) = 511.50`$. The formal proof's worst-case binomial envelope is conservative by `827x` on $`D_4`$ and `2552x` on $`Z^4`$.
4. **Local 5D buffered donor reflection positivity.** On both $`Z^4`$ and temporally projected $`D_4`$ ($`r_{\mathrm{time}} = 1`$), the strictly time-local 5D Shamir chiral boundary donor $`M_Z(d)`$ satisfies $`lambda_{\mathrm{min}}(M_Z) \ge -2.59 \times 10^{-17}`$ (positive semidefinite to machine precision across all 18 tested $`(lattice, d, L_5)`$ configurations), and `||M_X(d) - M_Z(d)||_op` decreases monotonically as the Euclidean time buffer $`d`$ grows from 0 to 2.

## Concrete Finite-Cutoff Breakdowns and Physical Gaps

### 1. The $`1/15360`$ Admissibility Cliff Excludes 100% of Realistic Finite-Beta MC Ensembles

Coarsening `PlaqBound` ($`1/60`$) across 256 sub-plaquettes forces every elementary plaquette to satisfy `||1 - P||_op <= 1/15360 = 6.51e-5`, with configurations outside that mask hard-zeroed. Direct thermalized $`\mathrm{SU}(5)`$ Wilson Metropolis Monte Carlo simulations (36 sweeps, 75% to 85% acceptance) show 100.0% violation of both $`1/15360`$ and $`1/60`$ at every standard weak coupling:

| Lattice | `beta` | Plaquettes | Mean $`\Vert \Vert 1 - P\Vert \Vert _{\mathrm{op}}`$ | Min $`\Vert \Vert 1 - P\Vert \Vert _{\mathrm{op}}`$ | Violating $`1/15360`$ | Violating $`1/60`$ | Ratio to $`1/15360`$ | Est. `beta` for $`1/15360`$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| $`Z^4`$ (`4x4x2x2`) | 20 | 384 | 0.9405 | 0.5456 | 100.0% | 100.0% | `14,446x` | $`4.17 \times 10^{9}`$ |
| $`Z^4`$ (`4x4x2x2`) | 30 | 384 | 0.7935 | 0.4756 | 100.0% | 100.0% | `12,187x` | $`4.46 \times 10^{9}`$ |
| $`Z^4`$ (`4x4x2x2`) | 50 | 384 | 0.6145 | 0.4131 | 100.0% | 100.0% | `9,438x` | $`4.45 \times 10^{9}`$ |
| $`D_4`$ (`4x2x2x2`) | 20 | 768 | 0.6544 | 0.3854 | 100.0% | 100.0% | `10,052x` | $`2.02 \times 10^{9}`$ |
| $`D_4`$ (`4x2x2x2`) | 30 | 768 | 0.5327 | 0.3172 | 100.0% | 100.0% | `8,183x` | $`2.01 \times 10^{9}`$ |
| $`D_4`$ (`4x2x2x2`) | 50 | 768 | 0.4333 | 0.2294 | 100.0% | 100.0% | `6,656x` | $`2.21 \times 10^{9}`$ |

Reaching typical thermal plaquette norms below $`1/15360`$ requires bare couplings `beta ~ 2.0e9` on $`D_4`$ and $`4.4 \times 10^{9}`$ on $`Z^4`$, completely outside the physical scaling window of non-perturbative lattice gauge simulations. On Haar-random $`\mathrm{SU}(5)`$ links, the $`D_4`$ $`H_W`$ gap collapses to 0.309, failing the `Safe` ($`\ge 1/2`$) lower bound.

### 2. Exact `stage(P, C(u))` Rank-Collapse Singularity in $`Q \neq 0`$ Instanton Sectors

On the `4 x 4 x 4 x 4` 4D $`D_4`$ torus (128 sites, $`\dim = 7680`$), the smooth constant-flux $`\mathrm{SU}(2) subset \mathrm{SU}(5)`$ instanton (`max ||1 - P||_op = 0.390`, $`hw_{\mathrm{gap}} = 0.518`$) carries exact nonzero overlap index $`Ind(D_{\mathrm{ov}}) = 8`$ (4 doublets contributing +2 each).

1. A frame $`u = e_5`$ living in the $`\mathrm{SU}(4)`$ stabilizer of the $`\mathrm{SU}(2)`$ instanton pairs equal-index sectors (`q = +1 <-> q = -1`, `q = 0 <-> q = 0`), preserving `||P C(e_5) - C(e_5) P^*||_op = 9.04e-15` and $`sigma_{\mathrm{min}}(stage) = 1.000000`$.
2. Any frame $`u = e_1`$ charged under the $`\mathrm{SU}(2)`$ instanton mixes the $`q = +1`$ subspace (occupied rank 255) with the $`q = 0`$ subspace (occupied rank 256). By rank mismatch alone, `||P C(e_1) - C(e_1) P^*||_op = 1.000000` and $`sigma_{\mathrm{min}}(stage)`$ collapses to $`1.51 \times 10^{-8}`$ (numerical zero of $`sqrt(lambda_{\mathrm{min}}(A^H A))`$).
3. Along the homotopy `s in [0, 1]` from $`Q = 0`$ to $`Q \neq 0`$, `hw_gap` dips to 0.0377 at $`s = 0.55`$ before jumping to $`Ind = 8`$ at $`s = 0.70`$, where the cross-sector staging operator hits exact `||P C - C P^*||_op = 1.000000`, $`sigma_{\mathrm{min}} = 0.0`$, and $`|\det(stage)| = 0.0`$. Even a parallel-transported $`e_1`$ frame on the 8-site torus reaches `||P C - C P^*||_op = 0.9883` ($`sigma_{\mathrm{min}} = 0.152`$), nearly `3x` above the $`1/3`$ Neumann invertibility threshold.

Consequently, uniform path-averaging of `accord(U)` over the full $`S^9`$ sphere of frames $`u`$ encounters exact zero-determinant singularities whenever topology $`Q \neq 0`$ is active.

### 3. Direct Finite-Cutoff Lu-Shao RP Negativity and an Isotropic $`D_4`$ RP Caveat

For the actual Ginsparg-Wilson overlap Weyl field $`\hat{\psi}_L = \hat{P}_- psi`$ ($`\hat{P}_- = (1 + sign(H_W))/2`$, $`m_0 = 1.0`$, $`mu_0 = 0.08`$, $`L_t = 12`$, $`p_s = (0.4, 0, 0)`$), non-local Euclidean time tails across the reflection plane produce large negative eigenvalues in $`M_X(d)`$ at $`d = 0`$, confirming Lu-Shao (`arXiv:2611.20084`) directly on both lattices:

| Lattice | Buffer $`d`$ | Overlap $`X_s`$ `lambda_min` | Local 5D Donor $`Z_s`$ ($`r_t = 1`$) `lambda_min` | Naive Isotropic 5D `lambda_min` | $`\Vert \Vert M_X - M_Z\Vert \Vert _{\mathrm{op}}`$ ($`L_5 = 24`$) |
| --- | ---: | ---: | ---: | ---: | ---: |
| $`Z^4`$ | 0 | −0.45587 | `-8.18e-18` | `-8.18e-18` | 2.048 |
| $`Z^4`$ | 1 | −0.01084 | `-1.36e-18` | `-1.36e-18` | 1.181 |
| $`Z^4`$ | 2 | −0.0000321 | `-2.31e-19` | `-2.31e-19` | 0.481 |
| $`D_4`$ | 0 | −0.57369 | `-4.18e-18` | −0.01018 | 2.622 |
| $`D_4`$ | 1 | −0.04107 | `-1.43e-18` | −0.000172 | 1.399 |
| $`D_4`$ | 2 | −0.00199 | 0.0 | −0.0000696 | 0.504 |

Two distinct conclusions follow. First, actual unbuffered overlap $`X_s`$ never satisfies finite-cutoff reflection positivity on either $`Z^4`$ or $`D_4`$, and negativity decays exponentially with buffer $`d`$ (`14,200x` on $`Z^4`$ and `288x` on $`D_4`$ from $`d = 0`$ to $`d = 2`$). Second, the audit uncovers a $`D_4`$-specific caveat: isotropic 24-neighbor $`D_4`$ temporal hopping $`-(1/2)(1 - gamma_0 / sqrt(2))`$ carries effective temporal Wilson parameter $`r_{\mathrm{time}} = sqrt(2) \neq 1`$ and is not a rank-2 projector, leaving residual negativity −0.01018 at $`d = 0`$ even in a naive isotropic 5D Shamir $`D_4`$ donor unless temporal hopping is projected to $`(1 +/- gamma_0)/2`$ or implemented via a two-slab Trotterized heat-kernel transfer matrix.

### 4. Finite-$`u`$ Heat-Kernel Donor Mirror Leakage and Open Continuum Questions

At any finite cooling time $`u`$, the heat-kernel donor projector $`P_u = (1 + \tanh(u H_W))/2`$ retains strictly positive mirror-mode contamination $`w(u, -|lam|) = 1 / (1 + \exp(2 u |lam|))`$ and identical chiral handedness distortion `||gamma_5 (P_u - P)||_op = ||P_u - P||_op`:

| Cooling $`u`$ | $`D_4`$ Smooth Mirror Leakage ($`gap = 0.998`$) | $`D_4`$ Rough Mirror Leakage ($`gap = 0.307`$) | $`Z^4`$ Smooth Mirror Leakage ($`gap = 0.996`$) | $`Z^4`$ Rough Mirror Leakage ($`gap = 0.691`$) |
| ---: | ---: | ---: | ---: | ---: |
| 0.5 | $`2.69 \times 10^{-1}`$ | $`4.22 \times 10^{-1}`$ | $`2.70 \times 10^{-1}`$ | $`3.30 \times 10^{-1}`$ |
| 1.0 | $`1.20 \times 10^{-1}`$ | $`3.47 \times 10^{-1}`$ | $`1.20 \times 10^{-1}`$ | $`1.95 \times 10^{-1}`$ |
| 2.0 | $`1.81 \times 10^{-2}`$ | $`2.21 \times 10^{-1}`$ | $`1.83 \times 10^{-2}`$ | $`5.54 \times 10^{-2}`$ |
| 5.0 | $`4.64 \times 10^{-5}`$ | $`4.09 \times 10^{-2}`$ | $`4.73 \times 10^{-5}`$ | $`8.31 \times 10^{-4}`$ |
| 10.0 | $`2.15 \times 10^{-9}`$ | $`1.82 \times 10^{-3}`$ | $`2.24 \times 10^{-9}`$ | $`6.92 \times 10^{-7}`$ |
| 25.0 | $`2.15 \times 10^{-22}`$ | $`1.42 \times 10^{-7}`$ | $`2.37 \times 10^{-22}`$ | $`3.99 \times 10^{-16}`$ |

Whenever rough gauge fields drive $`H_W`$ near a zero-mode crossing (`Delta -> 0`), mirror-mode leakage surges toward 50% ($`1/2`$) at fixed $`u`$. Together with the $`1/15360`$ admissibility cliff, this confirms that non-perturbative mirror-fermion decoupling across all couplings, full continuum $`b_0 = 43/3`$ running normalization, and infinite-volume continuum unquenched 3+1D chiral gauge theory existence remain candidly OPEN.

## Implications for 4D D_4 Chiral Lattice Gauge Theory (`OP-12`)

1. **Adopt $`D_4`$ for its `8.82x` overlap conditioning advantage, but keep $`m_0`$ strictly inside (0, 2).** On $`D_4`$, all 71 doublers crowd into `[2, 8/3]` (crossing 12 doublers simultaneously at $`m_0 = 2`$ and reaching the trivial phase at $`m_0 = 8/3`$), so $`m_0 = 1.0`$ sits cleanly at the midpoint of the single-flavor window with $`kappa(H_W^2) = 50/9`$.
2. **Replace the $`1/15360`$ hard mask with smooth smeared/gradient-flow links or RG-blocked actions.** Any hard admissibility mask at $`1/15360`$ discards 100% of finite-`beta` Monte Carlo configurations (`beta ~ 20..50`).
3. **Restrict frame averaging in $`Q \neq 0`$ sectors or formulate the measure via topological-sector-aware determinant lines.** Averaging `accord` across $`S^9`$ hits exact $`\det(stage) = 0`$ singularities on charged frames whenever $`Ind(D_{\mathrm{ov}}) \neq 0`$.
4. **Use an $`r_{\mathrm{time}} = 1`$ projected or Trotterized heat-kernel donor for $`D_4`$ reflection-positivity transfers.** An isotropic 24-neighbor 5D Shamir $`D_4`$ donor does not automatically inherit $`Z^4`$'s single-slice reflection positivity at $`d = 0`$.
