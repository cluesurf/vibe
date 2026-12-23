# Single-Slab Purity Contraction and Quotient Curvature Obstructions in Non-Abelian Lattice Yang-Mills Theory

## Scope and Executive Summary

This note records the analytical derivations, compiled pure-Rust numerical results (`code/compute/physics/yang-mills-3d-crossover-mass-gap-rust/`, Schema v2), independent TypeScript verification (`test/verify/yang-mills-3d-crossover-mass-gap-lab.ts`), and custom-axiom-free Lean `4.35.0` formalization (`code/proof/Vibe/YangMills3DCrossoverMassGap.lean`) attacking the non-perturbative crossover regime of 3D and 4D $`\mathrm{SU}(2)`$ lattice Yang-Mills theory across three complementary mechanisms:

1. **Sharp Single-Slab Reflection-Positivity Purity Contraction and Antipodal CRN Interface-Swap Bridge.** Improving the 1D transfer-matrix purity squaring inequality from the loose $`4 p^2`$ factor to the exact sharp envelope $`\Psi(p) = 2 \ln(1 + S_{\max}(p)^2) \sim \tfrac{1}\{2\} p^2`$ and closing the $`d`$-dimensional doubling recursion directly on the single-slab defect $`C_d(n) = 2 \ln Z((2n)^{d-1}, n) - \ln Z((2n)^d)`$ widens the numerical contraction basin by $`94.7\times`$ in matched 4D ($`u_*^{(4)} = 0.023125717`$) and $`306.8\times`$ in 3D ($`u_*^{(3)} = 0.074894139`$, of which $`3.24\times`$ reflects the $`4\text{D} \to 3\text{D}`$ dimensionality reduction) relative to the prior 4D hypercube threshold $`2^{-12} \approx 0.00024414`$, with tighter Lean-certified rational basins $`C_3(n_0) \le 1/18 \approx 0.055556`$ ($`227.6\times`$) and $`C_4(n_0) \le 1/60 \approx 0.016667`$ ($`68.3\times`$). Measuring $`C_d(n_0; \beta)`$ via an antipodal common-random-number (CRN) coupled interface-swap identity cancels the mean local $`O(\mathrm{Area})`$ interface energy identically and reduces sampling variance. Under the strict physical non-negativity bound $`u_{\mathrm{ub}}^{\mathrm{phys}} = \max(\hat{C}_d, 0) + 3\,\mathrm{SE}`$, 3D $`\mathrm{SU}(2)`$ clears $`u_*^{(3)}`$ statistically at $`+3.93\sigma`$ to $`+22.33\sigma`$ across $`\beta \in [0.50, 1.80]`$ ($`+3.93\sigma`$ to $`+10.34\sigma`$ strictly past $`\beta_D = 0.521`$, up to $`3.45\times \beta_D`$) on $`n_0 = 2`$ (cross-checked at $`n_0 = 2`$ by exact `GL12` within $`0.74\sigma`$ at $`\beta = 1.50`$ and within $`0.70\sigma`$ at crossover $`\beta = 2.50`$, and by hot start within $`0.11\sigma`$ at $`\beta = 1.80`$). At $`n_0 = 3`$ (`96k–160k` sweeps), 3D $`\mathrm{SU}(2)`$ clears both $`u_*^{(3)}`$ ($`+6.57\sigma`$, $`+5.52\sigma`$, $`+4.58\sigma`$) and the tighter Lean rational basin $`1/18`$ ($`z_{1/18} = +4.63\sigma, +4.09\sigma, +3.40\sigma`$) across $`\beta \in \{1.50, 2.00, 2.50\}`$ (reaching $`4.80\times \beta_D`$). In 4D, $`\mathrm{SU}(2)`$ drops to zero within error at $`\beta = 1.80`$ ($`1.19 \pm 0.09 \to 0.18 \pm 0.22`$) and $`\beta = 2.00`$ ($`5.50 \pm 0.18 \to -0.32 \pm 0.30`$), and drops $`5.06\times`$ ($`5.1\times`$) at the crossover peak $`\beta = 2.20`$ ($`12.888 \to 2.549`$ at 3,200 sweeps), contrasted against a paired 4D $`U(1)`$ gapless Coulomb negative control staying flat at $`433\times\text{–}545\times u_*^{(4)}`$ ($`10.60 \to 10.00`$ at $`\beta = 1.15`$, $`12.31 \to 12.60`$ at $`\beta = 1.50`$). Zero 4D $`\mathrm{SU}(2)`$ rows achieve a $`+3\sigma`$ clearance below $`u_*^{(4)}`$ ($`\beta \ge 2.20`$ sits $`7.0\sigma\text{–}13.3\sigma`$ above $`u_*^{(4)}`$ at $`n_0 = 3`$ and requires thicker slabs $`n_0 \ge 4`$).
2. **Exact Lott-O'Neill Quotient Bakry-Emery Curvature on $`\mathcal{A}/\mathcal{G}`$ and Weak-Coupling Paramagnetic Obstruction.** Quotienting compact link space $`\mathcal{P} = \mathrm{SU}(2)^E`$ by the local gauge group $`\mathcal{G} = \mathrm{SU}(2)^V`$ with Faddeev-Popov volume density $`f = \sqrt{\det' D^\dagger D}`$ cancels the indefinite second derivative $`-f''/f`$ identically against mixed vertical-horizontal curvature $`-\sum_a K_{\mathcal{P}}(X, U_a)`$, producing the exact non-negative geometric boost $`2 A^* A + T^* T \succeq 0`$ (verified dual-method to $`\le 1.68 \times 10^{-6}`$ on all 7 thermal $`L = 2`$ configurations and $`1.07 \times 10^{-5}`$ on a perturbed toron, with Haar-random $`\beta = 0`$ numerical Abelian $`U(1)`$ controls giving $`\max(2 A^* A) = 0.0`$ and $`\max(T^* T) = 8.73 \times 10^{-25}`$). The minimum boost grows on canonical snapshots from `1.141–1.333` ($`L = 2`$) to `1.649–1.852` ($`L = 3`$, tracking the isotropic-projection 3D lattice Green-function scale $`B_{\mathrm{iso}} = \frac{32}{3}(G_3(0) - 1/12) = 1.8069`$ where $`G_3(0) = W_3 / 2 = 0.252731`$ and Watson's integral is $`W_3 = 0.505462`$, and across all $`N = 8`$ thermal ensembles, $`\lambda_{\min}(\text{boost}) \in [1.16, 2.24]`$). Across independent $`N = 8`$ thermal ensembles at $`\beta = 0.50 \ge 3\beta_{\mathrm{BE}}`$ (still below $`\beta_D = 0.521`$, with $`\beta_{\mathrm{BE}} \in [1/8, 1/6]`$ bounded below by the unconditional $`-16`$ plaquette-sum floor $`1/8`$ and above by the exact all-antipodal frustrated $`-12`$ eigenvalue ceiling $`1/6`$ on even-extent periodic tori), 8/8 snapshots flip from negative $`B_{\mathrm{bare}}`$ to strictly positive $`B_{\mathrm{Lott}}`$ on both $`L = 2`$ (median $`+0.904`$) and $`L = 3`$ (median $`+0.868`$), before thermal positivity breaks down by $`\beta = 1.00`$ ($`1/8`$ positive at $`L = 2`$, canonical $`L = 2, 3`$ negative, 0/8 at $`L = 3, \beta = 4.00`$). Even at $`\beta = 0.50`$, positivity is not global on the smooth irreducible orbit space $`\mathcal{A}^*/\mathcal{G}`$: while the all-antipodal $`H = 51`$ row is a reducible $`\mathrm{SU}(2)`$-centralizer orbifold singularity (rank-21 pseudoinverse diagnostic only), multiplying the smooth irreducible $`\alpha = 0.60`$ torus by $`\mathbb{Z}_2`$ center signs $`((-1)^y, (-1)^z, (-1)^x)`$ preserves $`D`$, $`G`$, $`\mathcal{H}`$, and $`2 A^* A + T^* T`$ identically ($`H = 48`$, $`\lambda_{\min}(\text{boost}) = +1.368`$, dual error $`1.22 \times 10^{-6}`$) while flipping all plaquettes negative ($`\lambda_{\min}(H_W) = -10.725`$, $`B_{\mathrm{Lott}} = -1.315 < 0`$). At weak coupling ($`\beta = 12.0`$), 0/8 snapshots stay positive on both $`L = 2`$ (median $`-2.535`$) and $`L = 3`$ (median $`-2.532`$). We trace this obstruction to an exact ambient 4-link commutator curvature $`f_\theta''(0) = -4\sin\theta < 0`$ (vanishing on $`U(1)`$) that projects onto genuinely horizontal ($`D^\dagger X = 0`$) periodic-torus constant-flux modes ($`-0.0913`$ at $`\theta = 0.0447`$ down to $`-1.6819`$ at $`\theta = 0.6490`$, identical on $`L = 2, 3`$ at matched flux), yielding the exact linear-in-$`\beta`$ Rayleigh upper bound $`B_{\mathrm{Lott}}(\alpha; \beta) \le 2 + \langle X_\alpha, (2 A^* A + T^* T) X_\alpha \rangle - c(\alpha)\beta \to -\infty`$ as $`\beta \to \infty`$ for every fixed $`\alpha > 0`$, while in fixed-volume $`L = 2, 3`$ thermal ensembles linear $`O(A)`$ perturbations vanish on flat zero modes and leave $`O(A^2) = O(1/\beta)`$ negative modes so $`\beta \lambda_{\min}(H_W)`$ stays $`O(1)`$ negative across $`\beta = 4, 12`$, ruling out pointwise weak-coupling quotient Bakry-Emery convexity.
3. **Karabali-Nair $`\mathbb{H}^3`$ Geodesic Convexity and Converged Finite-Box `2+1D` Spin-Network Spectrum.** Replacing compact $`S^3`$ links by gauge-invariant Karabali-Nair matrix variables $`H = M^\dagger M \in \mathbb{H}^3 = \mathrm{SL}(2,\mathbb{C})/\mathrm{SU}(2)`$ converts the single-endpoint geodesic-distance kinetic potential $`\cosh d_{\mathbb{H}^3}(\gamma(t), y)`$ into a globally strictly geodesically convex functional ($`f''(t) = f(t) \ge 1`$ everywhere, Lean-proved) whose pinned $`3 \times 3`$ lattice Dirichlet Hessian minimum (omitting the Wess-Zumino 3-form and magnetic potential $`V`$) stiffens from $`+0.4384`$ ($`A = 0`$) to $`+54.3832`$ ($`A = 3.0`$), whereas the matched compact $`S^3`$ control turns concave immediately ($`-0.5023`$ at $`A = 0.5`$, $`-3.8253`$ at $`A = 1.5`$). Exact finite-volume `2+1D` gauge-invariant 2-plaquette Kogut-Susskind spin-network diagonalization ($`j_{\max} = 3, 4, 5`$, dimensions $`106, 215, 381`$, interior magnetic commutator $`\Vert [P_L, P_R]\Vert _{\max} \le 1.10 \times 10^{-14}`$, doubly reorthogonalized 200-step Lanczos with Ritz residual $`\le 2.87 \times 10^{-12}`$, strict Rayleigh-Ritz monotonicity $`E_k(j_{\max}=5) \le E_k(j_{\max}=4)`$, relative truncation shift $`4 \to 5`$ of $`1.72 \times 10^{-9}`$ at $`\beta = 4`$ and $`3.41 \times 10^{-4}`$ at $`\beta = 12`$) resolves a smooth non-closing finite-box mass gap across the crossover (24.0007 and 24.0009 doublet at $`\beta = 0.25`$ down to minimum 2.9694 at $`\beta = 3.0`$ and rising to 3.3553 at $`\beta = 12.0`$ toward the finite-box normal-mode limit $`2\sqrt{3} \approx 3.4641`$).

**Explicit Open Scope Boundaries.** This work does **not** prove the Clay Millennium 4D Yang-Mills mass gap or a deterministic zero-Monte-Carlo bound $`C_d(n_0; \beta) \le u_*^{(d)}`$ above the Dobrushin ceilings. The Monte Carlo clearances above $`\beta_D = 0.521`$ are finite-sample statistical $`+3\sigma`$ clearances (with zero 4D $`+3\sigma`$ clearances), the Lean formalization verifies algebraic proxies and single-endpoint/finite-spectrum theorems rather than the full Riemannian submersion manifold theorem or continuum operator bounds, the Lott-O'Neill quotient curvature hits the weak-coupling paramagnetic obstruction on compact links, the $`\mathbb{H}^3`$ Dirichlet proxy omits the Wess-Zumino 3-form and magnetic potential $`V`$, and the exact Kogut-Susskind diagonalization is a finite 2-plaquette benchmark (with an $`O(1)`$ finite-box harmonic-oscillator plateau at large $`\beta`$) rather than an infinite-volume $`a \to 0`$ continuum operator bound.

---

## Pillar 1: Sharp Single-Slab Purity Contraction and Antipodal Interface-Swap Monte Carlo

### 1.1 Exact 1D Purity Squaring Envelope

Let $`T \succeq 0`$ be a self-adjoint transfer matrix with unique ground eigenvalue $`\lambda_0 > 0`$ and excited ratios $`r_j = (\lambda_j / \lambda_0)^L \in [0, 1]`$ ($`j \ge 1`$). Writing $`S = \sum_{j \ge 1} r_j`$ and $`S_2 = \sum_{j \ge 1} r_j^2`$, the 1D purity defect is
$$p(L) = 2 \ln Z(L) - \ln Z(2L) = 2 \ln(1 + S) - \ln(1 + S_2).$$
Because $`0 \le S_2 \le S^2`$ and $`S_2 \le S`$, whenever $`p(L) < \ln 2`$ we have $`S < 1`$ and $`(1 + S)^2 / (1 + S^2) \le e^{p(L)} = 1 + E`$, which rearranges to $`E S^2 - 2 S + E \ge 0`$ and enforces the sharp bound
$$S \le S_{\max}(p) = \frac{E}{1 + \sqrt{1 - E^2}}, \qquad E = e^p - 1 \in [0, 1).$$
At doubled length $`2L`$, $`p(2L) = 2 \ln(1 + S_2) - \ln(1 + S_4) \le 2 \ln(1 + S^2)`$, giving the unconditional sharp contraction envelope
$$p(2L) \le \Psi(p(L)) = 2 \ln\!\bigl(1 + S_{\max}(p(L))^2\bigr) = \tfrac{1}{2} p^2 + O(p^3).$$
On $`[0, 1/4]`$ and $`[0, 1/5]`$, `thm_ym3d_sharp_single_slab_contraction` certifies $`\Psi(p) \le (7/9) p^2`$ and $`\Psi(p) \le (7/10) p^2`$ respectively.

### 1.2 Single-Slab $`d`$-Dimensional Doubling Recursion

Define the single-slab purity defect $`C_d(n) = 2 \ln Z((2n)^{d-1}, n) - \ln Z((2n)^d)`$. By cubic/hypercubic isotropy and exact reflection-positivity subadditivity across transverse axes, doubling one axis at a time yields the closed nonlinear maps:
- **3D:** $`x_1 = \Psi(u)`$, $`y_1 = 2 u + x_1`$, $`x_2 = \Psi(y_1)`$, $`y_2 = 2 y_1 + x_2`$, $`C_3(2n) \le F_3(u) = \Psi(y_2)`$.
- **4D:** extend by $`x_3 = \Psi(y_2)`$, $`y_3 = 2 y_2 + x_3`$, $`C_4(2n) \le F_4(u) = \Psi(y_3)`$.

Numerical fixed points and Lean-certified rational basins:
- **3D numerical fixed point:** $`u_*^{(3)} = 0.074894139044`$ ($`306.77\times`$ larger than prior 4D hypercube $`2^{-12} \approx 2.4414 \times 10^{-4}`$, including $`3.24\times`$ from $`4\text{D} \to 3\text{D}`$). Lean rational basin: $`C_3(n_0) \le 1/18 \approx 0.055556`$ ($`227.56\times`$ larger), certifying both geometric decay $`C_3(2^k n_0) \le (7/8)^k C_3(n_0)`$ and double-exponential contraction $`\frac{63}{4} C_3(2^k n_0) \le (7/8)^{2^k}`$ (implying via paper Corollary 2 the uniform dyadic-volume spectral gap $`m_1(2^{k+1} n_0) > \ln(8/7) / n_0 > 0`$ for strictly positive trace-class transfer matrices). Under $`F_3`$, a 7-point orbit collapses $`0.070 \to 0.06273 \to 0.04748 \to 0.02425 \to 5.418 \times 10^{-3} \to 2.421 \times 10^{-4} \to 4.694 \times 10^{-7}`$.
- **4D numerical fixed point:** $`u_*^{(4)} = 0.023125716520`$ ($`94.72\times`$ larger than matched 4D $`2^{-12}`$). Lean rational basin: $`C_4(n_0) \le 1/60 \approx 0.016667`$ ($`68.27\times`$ larger), certifying both $`C_4(2^k n_0) \le (7/8)^k C_4(n_0)`$ and $`\frac{105}{2} C_4(2^k n_0) \le (7/8)^{2^k}`$ (uniform dyadic-volume gap $`m_1(2^{k+1} n_0) > \ln(8/7) / n_0 > 0`$). Under $`F_4`$, a 7-point orbit collapses $`0.020 \to 0.01653 \to 0.01075 \to 4.213 \times 10^{-3} \to 5.967 \times 10^{-4} \to 1.147 \times 10^{-5} \to 4.212 \times 10^{-9}`$.

### 1.3 Antipodal CRN-Coupled Interface-Swap Identity and Full Converged Measurements

Consider two replicas of a $`(2 n_0)^{d-1} \times n_0`$ lattice ($`n_0 \ge 2`$) weighted by $`\exp(+\beta[S_{\mathrm{bulk}} + (1 - \lambda) S_{\mathrm{self}} + \lambda S_{\mathrm{cross}}])`$ for $`\lambda \in [0, 1]`$, where $`S_{\mathrm{self}} = +\sum_{p \in \mathrm{cut}} q_0(U_p^{\mathrm{self}})`$ closes each replica onto itself across $`t = n_0 - 1 \to 0`$ and $`S_{\mathrm{cross}}`$ swaps replicas $`0 \leftrightarrow 1`$. By $`\lambda \leftrightarrow 1 - \lambda`$ symmetry between straight system `(0)` and antipodally twisted system `(1)` (carrying a fixed replica swap at $`t_{\mathrm{mid}} = \lfloor n_0/2 \rfloor - 1`$),
$$C_d(n_0; \beta) = \beta \int_0^{1/2} \Bigl(\langle S_{\mathrm{self}} - S_{\mathrm{cross}} \rangle_\lambda^{(0)} - \langle S_{\mathrm{self}} - S_{\mathrm{cross}} \rangle_\lambda^{(1)}\Bigr)\, d\lambda.$$
Driving systems `(0)` and `(1)` with synchronized site-level common random numbers (separated scalar and angular sub-streams in exact Kennedy-Pendleton $`\mathrm{SU}(2)`$ and Best-Fisher $`U(1)`$ heatbaths) cancels the mean local $`O(\mathrm{Area})`$ interface energy identically and strongly suppresses local bulk and boundary variance. Because reflection positivity forces $`C_d^{\mathrm{true}}(n_0; \beta) \ge 0`$, we enforce the physically non-negative $`+3\sigma`$ upper envelope
$$u_{\mathrm{ub}}^{\mathrm{phys}} = \max(\hat{C}_d, 0) + 3\,\mathrm{SE}, \qquad z_{\mathrm{phys}} = \frac{u_*^{(d)} - \max(\hat{C}_d, 0)}{\mathrm{SE}}, \qquad z_{1/18} = \frac{1/18 - \max(\hat{C}_3, 0)}{\mathrm{SE}}, \qquad m_{\mathrm{LB}}^{(2n_0)} = -\frac{1}{n_0}\ln S_{\max}(u_{\mathrm{ub}}^{\mathrm{phys}}).$$
Note that $`m_{\mathrm{LB}}^{(2n_0)}`$ bounds the finite cross-section spectral gap $`m_1(2n_0)`$ directly, distinct from the asymptotic dyadic-doubling rate $`\ln(8/7)/n_0`$ of Corollary 2 (which requires entering the tighter Lean rational basin $`1/18`$ or $`1/60`$). Each of the $`\binom{d-1}\{2\}(2n_0)^{d-1}`$ spatial plaquettes supports one self-conjugate fundamental ($`j = 1/2`$) minimal temporal flux tube contributing $`u(\beta)^{4n_0}`$ to $`\ln Z((2n_0)^{d-1}, n_0)`$ ($`\chi_{1/2}(U^\dagger) = \chi_{1/2}(U)`$, $`\chi(T^2) = 0`$), and $`C_d(n_0) = 2\ln Z((2n_0)^{d-1}, n_0) - \ln Z((2n_0)^d) \approx 2 S`$ doubles that contribution to give $`C_d^{\mathrm{tube}}(n_0; \beta) = 2\binom{d-1}\{2\}(2n_0)^{d-1} u(\beta)^{4n_0}`$ with $`u(\beta) = I_2(\beta)/I_1(\beta)`$ (on $`n_0 = 2`$, flat spatial-temporal torelon sheets also occur at order $`u(\beta)^8`$, becoming subleading $`u(\beta)^{2 n_0^2}`$ for $`n_0 \ge 3`$).

#### Table 1.1: Live Converged 3D $`\mathbb{Z}^3`$ $`\mathrm{SU}(2)`$ Antipodal Swap

Parameters: $`u_*^{(3)} = 0.074894`$, Lean rational basin $`1/18 \approx 0.055556`$, Dobrushin ceiling $`\beta_D = 0.521`$, exact `GL8` quadrature on `[0, 1/2]`. Notice $`z_{\mathrm{phys}}`$ is measured against $`u_*^{(3)}`$, while at $`n_0 = 3`$ the physical margins against the tighter Lean basin $`1/18`$ are $`z_{1/18} = +4.63\sigma`$ ($`\beta = 1.50`$), $`+4.09\sigma`$ ($`\beta = 2.00`$), and $`+3.40\sigma`$ ($`\beta = 2.50`$).

| $`n_0`$ | $`\beta`$ | $`\beta / \beta_D`$ | Sweeps | $`\hat{C}_3(n_0; \beta)`$ | $`\mathrm{SE}`$ | $`u_{\mathrm{ub}}^{\mathrm{phys}}`$ | $`z_{\mathrm{phys}}`$ | Clears $`u_*^{(3)}`$ / $`1/18`$ | $`m_{\mathrm{LB}}^{(2n_0)}`$ | Tube $`2(2n_0)^2 u^{4n_0}`$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: | ---: | ---: |
| 2 | 0.50 | 0.96 | 48,000 | $`-0.00279`$ | 0.00335 | 0.01006 | $`+22.33`$ | yes / yes | 2.644 | $`1.76 \times 10^{-6}`$ |
| 2 | 1.00 | 1.92 | 48,000 | $`+0.01326`$ | 0.00596 | 0.03115 | $`+10.34`$ | yes / yes | 2.073 | $`3.55 \times 10^{-4}`$ |
| 2 | 1.50 | 2.88 | 48,000 | $`+0.01428`$ | 0.00875 | 0.04053 | $`+6.93`$ | yes / yes | 1.939 | $`6.30 \times 10^{-3}`$ |
| 2 | 1.80 | 3.45 | 48,000 | $`+0.03665`$ | 0.00973 | 0.06583 | $`+3.93`$ | yes / no | 1.690 | $`2.07 \times 10^{-2}`$ |
| 2 | 2.00 | 3.84 | 24,000 | $`+0.08502`$ | 0.01852 | 0.14058 | $`-0.55`$ | no / no | 0.000 | $`3.96 \times 10^{-2}`$ |
| 2 | 2.20 | 4.22 | 24,000 | $`+0.12227`$ | 0.02454 | 0.19588 | $`-1.93`$ | no / no | 0.000 | $`6.93 \times 10^{-2}`$ |
| 2 | 2.50 | 4.80 | 24,000 | $`+0.36936`$ | 0.02917 | 0.45688 | $`-10.09`$ | no / no | 0.000 | $`1.40 \times 10^{-1}`$ |
| 2 | 3.00 | 5.76 | 24,000 | $`+0.96125`$ | 0.03352 | 1.06179 | $`-26.45`$ | no / no | 0.000 | $`3.46 \times 10^{-1}`$ |
| 3 | 1.50 | 2.88 | 96,000 | $`+0.00931`$ | 0.00998 | 0.03927 | $`+6.57`$ | yes / yes | 1.303 | $`1.99 \times 10^{-4}`$ |
| 3 | 2.00 | 3.84 | 128,000 | $`-0.00414`$ | 0.01358 | 0.04073 | $`+5.52`$ | yes / yes | 1.291 | $`3.14 \times 10^{-3}`$ |
| 3 | 2.50 | 4.80 | 160,000 | $`-0.01013`$ | 0.01634 | 0.04903 | $`+4.58`$ | yes / yes | 1.228 | $`2.09 \times 10^{-2}`$ |
| 3 | 3.00 | 5.76 | 64,000 | $`+0.03667`$ | 0.03058 | 0.12842 | $`+1.25`$ | no / no | 0.000 | $`8.11 \times 10^{-2}`$ |
| 3 | 3.50 | 6.72 | 16,000 | $`+0.29941`$ | 0.09680 | 0.58981 | $`-2.32`$ | no / no | 0.000 | $`2.21 \times 10^{-1}`$ |
| 3 | 4.00 | 7.68 | 16,000 | $`+0.75212`$ | 0.11011 | 1.08244 | $`-6.15`$ | no / no | 0.000 | $`4.75 \times 10^{-1}`$ |

*Quadrature and thermalization cross-checks (performed at $`n_0 = 2`$ in 3D, not at $`n_0 = 3`$ or in 4D):* exact 12-point Gauss-Legendre (verified through degree 23 to $`\le 6.67 \times 10^{-16}`$) gives $`+0.02517 \pm 0.01189`$ at $`n_0 = 2, \beta = 1.50`$ ($`0.74\sigma`$ vs `GL8`) and $`+0.34172 \pm 0.02731`$ at crossover $`n_0 = 2, \beta = 2.50`$ ($`0.69\sigma`$ vs `GL8`), while an independent hot-start run at $`n_0 = 2, \beta = 1.80`$ gives $`+0.03897 \pm 0.01884`$ ($`0.11\sigma`$ vs cold start).

#### Table 1.2: Live 4D $`\mathbb{Z}^4`$ $`\mathrm{SU}(2)`$ Crossover Collapse vs 4D $`U(1)`$ Gapless Coulomb Negative Control

Parameters: $`u_*^{(4)} = 0.023126`$. Zero 4D $`\mathrm{SU}(2)`$ rows clear $`u_*^{(4)}`$ at $`+3\sigma`$ ($`\beta \ge 2.20`$ requires $`n_0 \ge 4`$).

| Theory | $`n_0`$ | $`\beta`$ | Regime | Sweeps | $`\hat{C}_4(n_0; \beta)`$ | $`\mathrm{SE}`$ | $`\hat{C}_4 / u_*^{(4)}`$ |
| :--- | ---: | ---: | :--- | ---: | ---: | ---: | ---: |
| 4D $`\mathrm{SU}(2)`$ | 2 | 0.50 | strong | 32,000 | $`-0.00472`$ | 0.00939 | $`-0.20\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 2 | 1.00 | strong | 32,000 | $`+0.01556`$ | 0.01884 | $`+0.67\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 2 | 1.30 | intermediate | 24,000 | $`+0.04106`$ | 0.03050 | $`+1.78\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 2 | 1.50 | intermediate | 16,000 | $`+0.06694`$ | 0.04984 | $`+2.89\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 2 | 1.80 | crossover | 8,000 | $`+1.18999`$ | 0.08534 | $`+51.5\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 2 | 2.00 | crossover | 4,800 | $`+5.49581`$ | 0.17608 | $`+237.6\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 2 | 2.20 | crossover | 4,800 | $`+12.88815`$ | 0.18657 | $`+557.3\times`$ |
| 4D $`\mathrm{SU}(2)`$ | 3 | 1.80 | crossover | 3,200 | $`+0.18418`$ | 0.22116 | $`+8.0\times`$ (within $`1\sigma`$ of 0) |
| 4D $`\mathrm{SU}(2)`$ | 3 | 2.00 | crossover | 3,200 | $`-0.32252`$ | 0.29643 | $`-13.9\times`$ (within error of 0) |
| 4D $`\mathrm{SU}(2)`$ | 3 | 2.20 | crossover | 3,200 | $`+2.54858`$ | 0.36236 | $`+110.2\times`$ ($`5.1\times`$ drop) |
| 4D $`\mathrm{SU}(2)`$ | 3 | 2.30 | weak | 3,200 | $`+7.50616`$ | 0.56168 | $`+324.6\times`$ |
| 4D $`U(1)`$ | 2 | 0.50 | confined | 24,000 | $`+0.02475`$ | 0.01528 | $`+1.07\times`$ |
| 4D $`U(1)`$ | 2 | 1.15 | Coulomb | 4,800 | $`+10.59929`$ | 0.34547 | $`+458.3\times`$ |
| 4D $`U(1)`$ | 3 | 1.15 | Coulomb | 1,600 | $`+10.00330`$ | 1.13266 | $`+432.6\times`$ (flat) |
| 4D $`U(1)`$ | 2 | 1.50 | Coulomb | 4,800 | $`+12.31368`$ | 0.51445 | $`+532.5\times`$ |
| 4D $`U(1)`$ | 3 | 1.50 | Coulomb | 1,600 | $`+12.59990`$ | 1.57180 | $`+544.8\times`$ (flat) |

---

## Pillar 2: Exact Lott-O'Neill Quotient Curvature on $`\mathcal{A}/\mathcal{G}`$ and Paramagnetic Weak-Coupling Obstruction

### 2.1 Exact Cancellation of Indefinite Faddeev-Popov Curvature

On the compact link space $`\mathcal{P} = \mathrm{SU}(2)^E`$ with unit-$`S^3`$ metric ($`\operatorname{Ric}_{\mathcal{P}} = 2 g`$) and gauge orbits $`\mathcal{G} = \mathrm{SU}(2)^V`$, pushing the Haar measure forward to the quotient $`\mathcal{B} = \mathcal{P}/\mathcal{G}`$ introduces the Faddeev-Popov volume density $`f = \sqrt{\det' G}`$ ($`G = D^\dagger D`$). Combining O'Neill's submersion Ricci formula with the Bakry-Emery Hessian of $`-\ln f`$ cancels the indefinite fiber-acceleration term identically:
$$\operatorname{Ric}_{\mathcal{B}}(X, X) + \operatorname{Hess}_{\mathcal{B}}(-\ln f)(X, X) = \operatorname{Ric}_{\mathcal{P}}(X, X) + 2 \|A_X\|_{\mathrm{HS}}^2 + \|T_X\|_{\mathrm{HS}}^2,$$
where $`A`$ is O'Neill's integrability tensor ($`A^* A \succeq 0`$) and $`T`$ is the fiber second fundamental form ($`T^* T = \tfrac{1}\{4\}\operatorname{\mathrm{Tr}}(G^+ G'_a G^+ G'_b) \succeq 0`$). Direct numerical evaluation on a Haar-random ($`\beta = 0`$) $`L = 2`$ Abelian $`U(1)`$ lattice yields $`\max(2 A^* A) = 0.0`$ and $`\max(T^* T) = 8.73 \times 10^{-25}`$. On $`L = 2`$ ($`H = 48`$ on generic/perturbed connections, $`H = 49`$ on the reducible flat Abelian toron with 1-parameter $`U(1)`$ centralizer), the analytical formula $`2 A^* A + T^* T`$ matches direct $`-\sum K_{\mathcal{P}}(X, U_a) + 3 A^* A + \operatorname{Hess}(-\tfrac{1}\{2\}\ln\det' G)`$ to $`\le 1.68 \times 10^{-6}`$ on all 7 thermal configurations and $`1.07 \times 10^{-5}`$ on the perturbed toron. The horizontal Wilson Hessian $`H_W = \operatorname{Hess}_{\mathcal{H}}(V_0)`$ is built from the symmetrized Levi-Civita ambient Hessian $`\tfrac{1}\{2\}(E_r(E_c V_0) + E_c(E_r V_0))`$ and unit-tested against direct geodesic polarization to $`< 1 \times 10^{-5}`$. (On $`L = 3`$ with $`H = 162`$, the $`O(H^2)`$ finite-difference FP Hessian cross-check is omitted and recorded as `null`, and on the maximally reducible $`\mathrm{SU}(2)`$-centralizer all-antipodal orbifold stratum $`H = 51`$ it is recorded as `null` because the smooth irreducible submersion identity does not apply there and $`\ln\det' G`$ jumps across strata. As a smooth irreducible counterexample on $`\mathcal{A}^*/\mathcal{G}`$ at $`\beta = 0.50`$, the Rust unit test multiplies the irreducible $`\alpha = 0.60`$ torus by $`\mathbb{Z}_2`$ center signs $`((-1)^y, (-1)^z, (-1)^x)`$, preserving $`H = 48`$ and $`\lambda_{\min}(\text{boost}) = +1.368`$ with dual error $`1.22 \times 10^{-6}`$ while yielding $`\lambda_{\min}(H_W) = -10.725`$ and $`B_{\mathrm{Lott}} = -1.315 < 0`$.)

#### Table 2.1: Lott-O'Neill Quotient Curvature Boost vs Symmetrized Wilson Hessian

Parameters: $`\operatorname{Ric}_{\mathcal{P}} = 2`$, link-space ceiling $`\beta_{\mathrm{BE}} \in [1/8, 1/6]`$ (plaquette-sum floor $`1/8`$, exact even-extent all-antipodal frustrated ceiling $`1/6`$), isotropic Green-function scale $`B_{\mathrm{iso}} = \frac{32}{3}(G_3(0) - 1/12) = 1.8069`$ with $`G_3(0) = W_3/2 = 0.252731`$.

| Config | $`L`$ | $`\beta`$ | $`H`$ | $`\min_p q_0`$ | $`\lambda_{\min}(2 A^* A + T^* T)`$ | $`\lambda_{\max}(\text{boost})`$ | $`\lambda_{\min}(H_W)`$ | $`B_{\mathrm{bare}}`$ | $`B_{\mathrm{Lott}}`$ | Dual Err |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `thermal_l2_b0.25` | 2 | 0.25 | 48 | $`-0.989`$ | $`+1.220`$ | $`+2.432`$ | $`-6.554`$ | $`+0.361`$ | $`+2.262`$ | $`1.34 \times 10^{-6}`$ |
| `thermal_l2_b0.50` | 2 | 0.50 | 48 | $`-0.836`$ | $`+1.241`$ | $`+2.299`$ | $`-6.802`$ | $`-1.401`$ | $`+0.290`$ | $`1.27 \times 10^{-6}`$ |
| `thermal_l2_b1.00` | 2 | 1.00 | 48 | $`-0.825`$ | $`+1.215`$ | $`+2.365`$ | $`-5.823`$ | $`-3.823`$ | $`-2.070`$ | $`1.66 \times 10^{-6}`$ |
| `thermal_l2_b2.00` | 2 | 2.00 | 48 | $`+0.355`$ | $`+1.245`$ | $`+3.019`$ | $`-1.344`$ | $`-0.689`$ | $`+0.991`$ | $`1.53 \times 10^{-6}`$ |
| `thermal_l2_b4.00` | 2 | 4.00 | 48 | $`+0.355`$ | $`+1.261`$ | $`+2.996`$ | $`-1.633`$ | $`-4.532`$ | $`-2.627`$ | $`1.67 \times 10^{-6}`$ |
| `thermal_l2_b8.00` | 2 | 8.00 | 48 | $`+0.602`$ | $`+1.141`$ | $`+5.819`$ | $`-0.491`$ | $`-1.930`$ | $`-0.292`$ | $`1.26 \times 10^{-6}`$ |
| `thermal_l2_b12.00` | 2 | 12.00 | 48 | $`+0.786`$ | $`+1.333`$ | $`+5.080`$ | $`-0.599`$ | $`-5.185`$ | $`-3.220`$ | $`1.41 \times 10^{-6}`$ |
| `flat_abelian_toron_l2` | 2 | 1.00 | 49 | $`+1.000`$ | $`+1.308`$ | $`+1.954`$ | 0.000 | $`+2.000`$ | $`+3.331`$ | $`1.49 \times 10^{-6}`$ |
| `perturbed_toron_l2` | 2 | 1.00 | 48 | $`+0.981`$ | $`+1.324`$ | $`+60.541`$ | $`-0.033`$ | $`+1.967`$ | $`+3.309`$ | $`1.07 \times 10^{-5}`$ |
| `frustrated_antipodal_l2` (red. rank-21) | 2 | 0.50 | 51 | $`-1.000`$ | $`+0.938`$ | $`+1.250`$ | $`-12.000`$ | $`-4.000`$ | $`-3.000`$ | `null` |
| `thermal_l3_b0.25` | 3 | 0.25 | 162 | $`-0.930`$ | $`+1.649`$ | $`+1.991`$ | $`-6.233`$ | $`+0.442`$ | $`+2.290`$ | `null` |
| `thermal_l3_b0.50` | 3 | 0.50 | 162 | $`-0.789`$ | $`+1.650`$ | $`+1.959`$ | $`-5.613`$ | $`-0.807`$ | $`+1.008`$ | `null` |
| `thermal_l3_b1.00` | 3 | 1.00 | 162 | $`-0.950`$ | $`+1.679`$ | $`+2.005`$ | $`-5.529`$ | $`-3.529`$ | $`-1.672`$ | `null` |
| `thermal_l3_b2.00` | 3 | 2.00 | 162 | $`-0.510`$ | $`+1.675`$ | $`+2.024`$ | $`-4.680`$ | $`-7.359`$ | $`-5.534`$ | `null` |
| `thermal_l3_b4.00` | 3 | 4.00 | 162 | $`+0.325`$ | $`+1.694`$ | $`+2.153`$ | $`-1.539`$ | $`-4.155`$ | $`-2.280`$ | `null` |
| `thermal_l3_b6.00` | 3 | 6.00 | 162 | $`+0.525`$ | $`+1.777`$ | $`+2.579`$ | $`-0.796`$ | $`-2.778`$ | $`-0.763`$ | `null` |
| `thermal_l3_b8.00` | 3 | 8.00 | 162 | $`+0.510`$ | $`+1.683`$ | $`+2.556`$ | $`-0.686`$ | $`-3.485`$ | $`-1.703`$ | `null` |
| `thermal_l3_b12.00` | 3 | 12.00 | 162 | $`+0.655`$ | $`+1.852`$ | $`+3.068`$ | $`-0.496`$ | $`-3.950`$ | $`-1.777`$ | `null` |

#### Table 2.2: Independent $`N = 8`$ Thermal Ensemble Summary

Reported ranges are `[min, median, max]` across 8 independent thermal snapshots per `(L, beta)`.

| $`L`$ | $`\beta`$ | $`N`$ | $`\lambda_{\min}(\text{boost})`$ `[min, med, max]` | $`B_{\mathrm{bare}}`$ `[min, med, max]` | $`B_{\mathrm{Lott}}`$ `[min, med, max]` | Positive $`B_{\mathrm{Lott}}`$ |
| ---: | ---: | ---: | :--- | :--- | :--- | :---: |
| 2 | 0.25 | 8 | `[+1.214, +1.227, +1.312]` | `[+0.182, +0.505, +0.774]` | `[+1.760, +2.250, +2.516]` | 8/8 |
| 2 | 0.50 | 8 | `[+1.208, +1.238, +1.287]` | `[-1.301, -0.892, -0.676]` | `[+0.391, +0.904, +1.042]` | 8/8 |
| 2 | 1.00 | 8 | `[+1.208, +1.229, +1.280]` | `[-3.680, -3.046, -1.956]` | `[-1.774, -1.191, +0.063]` | $`1/8`$ |
| 2 | 4.00 | 8 | `[+1.183, +1.310, +1.605]` | `[-6.050, -4.272, -1.428]` | `[-4.031, -2.419, +1.585]` | $`1/8`$ |
| 2 | 12.00 | 8 | `[+1.163, +1.345, +2.240]` | `[-7.038, -4.293, -2.264]` | `[-5.010, -2.535, -0.147]` | 0/8 |
| 3 | 0.25 | 8 | `[+1.649, +1.660, +1.669]` | `[+0.357, +0.425, +0.684]` | `[+2.212, +2.271, +2.508]` | 8/8 |
| 3 | 0.50 | 8 | `[+1.648, +1.657, +1.667]` | `[-1.223, -1.000, -0.880]` | `[+0.639, +0.868, +0.957]` | 8/8 |
| 3 | 4.00 | 8 | `[+1.666, +1.703, +1.725]` | `[-7.883, -5.376, -3.420]` | `[-6.043, -3.479, -1.452]` | 0/8 |
| 3 | 12.00 | 8 | `[+1.707, +1.761, +1.940]` | `[-6.171, -4.516, -1.878]` | `[-4.280, -2.532, -0.019]` | 0/8 |

### 2.2 Ambient $`-4 \sin \theta`$ Commutator Curvature and Horizontal Periodic-Torus Landau Modes

On a single plaquette with background non-Abelian flux $`U_0 = e^{\theta q_3}`$ ($`\theta \in (0, \pi)`$), direct quaternion multiplication reduces the Wilson energy along the 4-link commutator path $`U_p(t) = e^{t q_1} e^{-t q_2} e^{-t q_1} e^{t q_2} e^{\theta q_3}`$ to
$$-q_0(U_p(t)) = -(1 - 2 \sin^4 t)\cos\theta - 2 \cos^2 t \sin^2 t \sin\theta, \qquad f'(0) = 0, \qquad f''(0) = -4 \sin\theta < 0.$$
This matches numerical central differences across $`\theta \in [0.05, 1.50]`$ to $`\le 6.84 \times 10^{-8}`$ (vanishing identically on $`U(1)`$), and the trigonometric derivatives $`f'(0) = 0, f''(0) = -4\sin\theta < 0`$ are formally proved in `thm_ym3d_lott_oneill_quotient_curvature_and_paramagnetic_obstruction` (Lean checks the scalar algebraic cancellation, sum-of-squares positivity, and pre-expanded trigonometric derivatives rather than quaternion matrix exponentials or manifold submersions). On an isolated single plaquette, the 4-link tangent is pure gauge (vertical), so to verify that negative curvature survives gauge projection onto $`\mathcal{H} = (\operatorname{im} D)^\perp`$, we evaluate spatially coherent constant-flux periodic 3D tori $`U_{x,0} = e^{\alpha q_1}`$, $`U_{x,1} = e^{\alpha q_2}`$, $`U_{x,2} = I`$ on $`L = 2`$ ($`H = 48`$) and $`L = 3`$ ($`H = 162`$):

#### Table 2.3: Genuinely Horizontal Periodic-Torus Constant-Flux Paramagnetic Modes

Evaluated inside $`\mathcal{H} = (\operatorname{im} D)^\perp`$ ($`D^\dagger X = 0`$). Note that $`\lambda_{\min}(\text{boost})`$ grows as $`\alpha \to 0`$ near the reducible flat stratum, while at any fixed $`\alpha > 0`$ taking $`\beta`$ sufficiently large forces $`B_{\mathrm{Lott}} < 0`$.

| $`L`$ | Link Angle $`\alpha`$ | Plaquette Flux $`\theta`$ (rad) | $`\min_p q_0`$ | $`H`$ | $`\lambda_{\min}(H_W\vert _{\mathcal{H}})`$ | $`\lambda_{\min}(\text{boost})`$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 0.15 | 0.04467 | $`+0.99900`$ | 48 | $`-0.09132`$ | $`+9.417`$ |
| 2 | 0.25 | 0.12249 | $`+0.99251`$ | 48 | $`-0.25982`$ | $`+4.022`$ |
| 2 | 0.40 | 0.30447 | $`+0.95401`$ | 48 | $`-0.69857`$ | $`+2.093`$ |
| 2 | 0.60 | 0.64897 | $`+0.79671`$ | 48 | $`-1.68187`$ | $`+1.368`$ |
| 3 | 0.25 | 0.12249 | $`+0.99251`$ | 162 | $`-0.25982`$ | $`+2.315`$ |
| 3 | 0.40 | 0.30447 | $`+0.95401`$ | 162 | $`-0.69857`$ | $`+1.798`$ |

Along the unit horizontal eigenvector $`X_\alpha \in \mathcal{H}`$ attaining $`\lambda_{\min}(H_W|_{\mathcal{H}}) = -c(\alpha) < 0`$ on the constant-flux torus, the Rayleigh quotient gives the exact linear-in-$`\beta`$ obstruction $`B_{\mathrm{Lott}}(\alpha; \beta) \le 2 + \langle X_\alpha, (2 A^* A + T^* T) X_\alpha \rangle - c(\alpha)\beta \to -\infty`$ as $`\beta \to \infty`$ for every fixed $`\alpha > 0`$. In fixed-volume $`L = 2, 3`$ thermal ensembles at large $`\beta`$, linear $`O(A)`$ perturbations vanish on flat zero modes by trace and Stokes cancellation, leaving second-order $`O(A^2) = O(1/\beta)`$ negative eigenvalues so $`\beta \lambda_{\min}(H_W)`$ remains $`O(1)`$ negative (explaining why median $`B_{\mathrm{bare}}`$ and $`B_{\mathrm{Lott}}`$ stay flat and strictly negative between $`\beta = 4`$ and $`\beta = 12`$ with 0/8 positive at $`\beta = 12`$).

---

## Pillar 3: Karabali-Nair $`\mathbb{H}^3`$ Geodesic Convexity and Converged Finite-Box `2+1D` Spin-Network Spectrum

### 3.1 Single-Endpoint Geodesic Convexity on $`\mathbb{H}^3 = \mathrm{SL}(2, \mathbb{C})/\mathrm{SU}(2)`$ vs Compact $`S^3`$

For any fixed second point $`y \in \mathbb{H}^3`$, any $`u \in \mathbb{H}^3 = \{x \in \mathbb{R}^{1,3} : \langle x, x \rangle_M = 1, x_0 > 0\}`$, and unit tangent $`w`$ at $`u`$, the geodesic $`\gamma(t) = \cosh(t) u + \sinh(t) w`$ stays on $`\mathbb{H}^3`$ and satisfies $`f(t) = \cosh d_{\mathbb{H}^3}(\gamma(t), y) = \langle \gamma(t), y \rangle_M \ge 1`$ with $`f''(t) = f(t) \ge 1 > 0`$ globally (`thm_ym3d_karabali_nair_h3_geodesic_convexity_and_bare_gap`, alongside $`g'(\pi) = 0, g''(\pi) = -1`$ on compact $`S^3`$ and evaluation of the defined bare kinetic scale $`m_0 = g^2 C_A / (2\pi)`$ at $`C_A = 2, 0`$). On a pinned $`3 \times 3`$ 2D spatial lattice ($`24`$ degrees of freedom, omitting the Wess-Zumino 3-form and magnetic potential $`V`$), the $`\mathbb{H}^3`$ Dirichlet Hessian minimum stiffens strictly with roughness while the matched compact $`S^3`$ control turns concave immediately:

| Amplitude | $`\mathbb{H}^3`$ Energy | $`\lambda_{\min}(\mathrm{Hess}_{\mathbb{H}^3})`$ | $`\lambda_{\max}(\mathrm{Hess}_{\mathbb{H}^3})`$ | $`S^3`$ Energy | $`\lambda_{\min}(\mathrm{Hess}_{S^3})`$ | $`\lambda_{\max}(\mathrm{Hess}_{S^3})`$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.0 | 0.000 | $`+0.4384`$ | $`+6.000`$ | 0.000 | $`+0.4384`$ | $`+6.000`$ |
| 0.5 | 4.944 | $`+0.8917`$ | $`+8.758`$ | 4.138 | $`-0.5023`$ | $`+5.326`$ |
| 1.5 | 67.714 | $`+4.1160`$ | $`+54.352`$ | 18.008 | $`-3.8253`$ | $`+2.696`$ |
| 3.0 | `1196.276` | $`+54.3832`$ | $`+888.037`$ | 10.098 | $`-1.1333`$ | $`+5.370`$ |

### 3.2 Exact Finite-Box `2+1D` $`\mathrm{SU}(2)`$ 2-Plaquette Kogut-Susskind Spin-Network Spectrum

In the exact gauge-invariant 2-plaquette spin-network basis $`|j_1, j_2, j_3\rangle`$ ($`|j_1 - j_2| \le j_3 \le j_1 + j_2`$, $`j_1 + j_2 + j_3 \in \mathbb{Z}`$, $`H_{\mathrm{KS}} = \frac{g^2}{2}(3 C_2(j_1) + 3 C_2(j_2) + C_2(j_3)) - \frac{2}{g^2}(P_L + P_R)`$ with $`\beta = 4/g^2`$), Wigner-$`6j`$ recoupling yields exact interior magnetic commutativity $`\Vert [P_L, P_R]\Vert _{\max} = 3.00 \times 10^{-15}`$ ($`j_{\max} = 3`$, $`\dim = 106`$), $`6.66 \times 10^{-15}`$ ($`j_{\max} = 4`$, $`\dim = 215`$), and $`1.10 \times 10^{-14}`$ ($`j_{\max} = 5`$, $`\dim = 381`$). Doubly reorthogonalized 200-step Lanczos certifies Ritz residuals $`\le 2.87 \times 10^{-12}`$ across every coupling with strict Rayleigh-Ritz monotonicity $`E_k(j_{\max}=5) \le E_k(j_{\max}=4)`$. Relative truncation shifts from $`j_{\max} = 4`$ to $`5`$ are $`1.72 \times 10^{-9}`$ ($`\beta = 4`$), $`5.84 \times 10^{-5}`$ ($`\beta = 8`$), and $`3.41 \times 10^{-4}`$ ($`\beta = 12`$). At large $`\beta`$, $`\Delta_1^{(2p)}`$ approaches the finite-box harmonic-oscillator normal-mode limit $`2\sqrt{3} \approx 3.4641`$ (a finite-volume plateau distinct from the infinite-volume continuum gap):

| $`\beta`$ | $`g^2 = 4/\beta`$ | $`E_0^{(2p)}`$ | $`\Delta_1^{(2p)}`$ | $`\Delta_2^{(2p)}`$ | $`\Delta_1^{(1p)}`$ | $`m_0 = g^2/\pi`$ | $`\Delta_1^{(2p)} / m_0`$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.25 | 16.000 | $`-0.0013`$ | 24.0007 | 24.0009 | 24.0009 | 5.0930 | 4.713 |
| 0.50 | 8.000 | $`-0.0104`$ | 12.0058 | 12.0073 | 12.0073 | 2.5465 | 4.715 |
| 1.00 | 4.000 | $`-0.0830`$ | 6.0463 | 6.0580 | 6.0580 | 1.2732 | 4.749 |
| 2.00 | 2.000 | $`-0.6278`$ | 3.3546 | 3.4273 | 3.4263 | 0.6366 | 5.269 |
| 3.00 | 1.333 | $`-1.7935`$ | 2.9694 | 3.1151 | 3.1103 | 0.4244 | 6.996 |
| 4.00 | 1.000 | $`-3.3480`$ | 3.0620 | 3.2729 | 3.2691 | 0.3183 | 9.620 |
| 6.00 | 0.667 | $`-6.9079`$ | 3.2247 | 3.5307 | 3.5374 | 0.2122 | 15.196 |
| 8.00 | 0.500 | $`-10.6906`$ | 3.2937 | 3.6503 | 3.6636 | 0.1592 | 20.695 |
| 12.00 | 0.333 | $`-18.4747`$ | 3.3553 | 3.7632 | 3.7817 | 0.1061 | 31.623 |

---

## Lean 4 Formalization and Verification Stack

- **Lean `4.35.0` Module:** `code/proof/Vibe/YangMills3DCrossoverMassGap.lean` (4 custom-axiom-free headline theorems: `thm_ym3d_sharp_single_slab_contraction`, `thm_ym3d_lott_oneill_quotient_curvature_and_paramagnetic_obstruction`, `thm_ym3d_karabali_nair_h3_geodesic_convexity_and_bare_gap`, `thm_ym3d_honest_crossover_scope_boundary`), audited with `check:lean-refuto` (30/30 live probes killed out of 44 candidates across 23 local definitions, 0 survivors, 0 static errors, 0 advisories) and `check:hygiene` (0 portability findings in module).
- **Compiled Rust Suite:** `cargo test --manifest-path code/compute/physics/yang-mills-3d-crossover-mass-gap-rust/Cargo.toml --release` (21/21 unit tests, including the smooth irreducible $`H = 48`$ center-flipped frustrated torus at $`\beta = 0.50`$).
- **Independent TypeScript Verifier:** `test/verify/yang-mills-3d-crossover-mass-gap-lab.ts` (16/16 strictly target-gate-guarded payload mutants killed + 11/11 global mutants killed via `check:verify`, independent recomputations of all identities, elliptic-AGM recomputed Watson $`G_3(0)`$ and $`B_{\mathrm{iso}}`$, single-plaquette Jacobi eigensolver, and full smoke-vs-full cross-payload consistency and Rayleigh-Ritz monotonicity).
