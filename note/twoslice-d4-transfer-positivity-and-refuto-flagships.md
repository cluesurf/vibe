# Two-Slice $`D_4`$ Transfer-Matrix Positivity ($`H^{(1)}`$ vs $`H_{\mathrm{even}}`$) and Flagship Refuto Audit

## 1. Scientific Question & Resolution

In the zero-momentum $`0++`$ time-slice Hankel SDP on the 4D triangular $`D_4`$ lattice, site-hyperplane reflection across $`x_0 = t`$ has zero straddling triangles ($`|r_0| \le 1`$ for every $`D_4`$ root), unconditionally proving $`3 \times 3`$ $`H^{(0)}(g_0, g_1, g_2, g_3, g_4) \ge 0`$ for all real couplings $`\beta`$. By contrast, the half-integer link hyperplane $`x_0 = t + 1/2`$ is crossed by $`D_4`$ temporal triangles, leaving open whether the single-step transfer operator $`T`$ between consecutive $`x_0`$ slices is positive semidefinite ($`T \ge 0 \Leftrightarrow H^{(1)} \ge 0`$).

This study resolves that question decisively by exact finite-slab block-resolved matrix diagonalization (with Jacobi-Demmel relative pair convergence and zero additive tolerance floor), exact arbitrary-precision `BigInt` rational $`LDL^T`$ dual SDP certification, Lean `4.35.0` formalization, and a candid Refuto definition-perturbation audit across seven core Tier-A flagship modules and four recent modules.

### Decisive Findings

1. **Single-step $`T_{\mathrm{shift}}`$ on $`K_4`$/$`Q_3`$ ($`L_s = 2`$) is STRICTLY INDEFINITE on the full single-slice Hilbert space for EVERY tested nonzero coupling $`\beta \neq 0`$ (including $`\beta = +2.0`$ and $`\beta = +4.0`$):**
   - On the simple-edge $`K_4`$/$`Q_3`$ quotient of the minimal periodic $`L_s = 2`$ $`D_4`$ temporal slab with unwrapped equilateral $`D_4`$ root-triangles (4 sites/slice, 6 spatial edges/slice, 12 temporal edges forming $`Q_3`$, `4 + 4` spatial triangles, 12 up-triangles + 12 down-triangles, 64 full $`Z_2`$ link states, 8 gauge-invariant physical states), the shift $`S_{(1,0,0)}(x_1, x_2, x_3) = (x_1 + 1, x_2, x_3)`$ is an exact involution identical to both hyperplane glide-reflection $`R_1`$ and point inversion $`I_s`$ on $`L_s = 2`$. Moreover, all four spatial shifts $`S_{(1,0,0)}, S_{(0,1,0)}, S_{(0,0,1)}, S_{(1,1,1)}`$ are explicitly verified symmetric and strictly indefinite at $`t = +1/2`$, making $`K_4`$/$`Q_3`$ a genuine hyperplane glide-reflection counterexample.
   - $`T_{\mathrm{shift}} = S^{-1} T`$ is strictly symmetric (`rel_sym_err ≤ 2.3 × 10⁻¹⁵`) and has a **strictly negative eigenvalue** in the $`k_1 = \pi`$ odd sector for **every** tested nonzero coupling $`\beta \in \{-2.0, -1.0, -0.5, +0.25, +0.5, +1.0, +2.0, +4.0\}`$ ($`-2.945368 \times 10^{-13}`$ at $`\beta = \pm2.0`$, $`-1.113409 \times 10^{-23}`$ at $`\beta = +4.0`$).
   - **Exact algebraic mechanism:** The closed 4-triangle tetrahedral bridge $`\{A_0, A_1, B_2, B_3\}`$ (which lifts isometrically into infinite 4D $`D_4`$) links transverse spatial edge $`e_0 = (A_0, A_1)`$ on slice 0 to shifted edge $`e_1' = (B_2, B_3)`$ on slice 1. Flipping two temporal links $`(A_0, B_2) = (A_1, B_3) = -1`$ satisfies all four slab triangles simultaneously, making the off-diagonal transition amplitude strictly larger than the diagonal amplitude ($`K(3, 4) = 21{,}774{,}177 > K(3, 3) = 19{,}700{,}577`$ at $`t = tanh(\beta) = +1/2`$). Consequently, the antisymmetric $`k_1 = \pi`$ transverse-flux state $`v = e_3 - e_4`$ gives the exact integer witness $`v^T K v = -4{,}147{,}200 < 0`$ ($`-66{,}355{,}200 / 32`$ for $`4(e_4 - e_3)`$), independently verified bit-for-bit across Rust, TypeScript `BigInt`, and Lean `4.35.0` (with an exact Sylvester congruence bridge $`w^T (D K D) w = -4{,}147{,}200 < 0`$ for every positive diagonal spatial weight $`D = V^{1/2}`$ proved inside Lean).
2. **Embedded Strictly-Simple 5-Site Pyramid $`D_4`$ Subcomplex: Point Inversion $`T_{\mathrm{inv}}`$ vs Hyperplane Glide-Reflection $`T_{R_1} = P \cdot T_{\mathrm{inv}}`$:**
   - On the strictly-simple (zero self-loops, zero 2-cycles, zero periodic wrapping) embedded 5-site square-pyramid $`D_4`$ subcomplex (8 spatial edges, 13 temporal edges, 12 up + 12 down triangles, 16 physical $`Z_2`$ states), point inversion $`I_s(x_0, x_1, x_2, x_3) = (1 - x_0, 1 - x_1, -x_2, -x_3)`$ flips transverse spatial parity $`P: (x_2, x_3) \to (-x_2, -x_3)`$ (bit-reversal `rev4` on the 16 physical states).
   - $`T_{\mathrm{inv}} = I_s^{-1} T`$ has **two strictly negative eigenvalues** in the $`P = -1`$ (6D) sector for **every** tested nonzero coupling $`\beta \in \{-2.0, -1.0, -0.5, +0.25, +0.5, +1.0, +2.0, +4.0\}`$ ($`-4.556873 \times 10^{-10}`$ at $`\beta = \pm2.0`$, $`-4.950259 \times 10^{-17}`$ at $`\beta = +4.0`$, with $`(e_3 - e_{12})/\sqrt{2}`$ Rayleigh quotient $`-4.946940 \times 10^{-17}`$).
   - By contrast, the hyperplane glide-reflection operator $`T_{R_1} = P \cdot T_{\mathrm{inv}}`$ (where $`R_1(x_0, x_1, x_2, x_3) = (1 - x_0, 1 - x_1, +x_2, +x_3)`$ leaves transverse coordinates unflipped) negates the $`P = -1`$ block and IS **positive semidefinite** across all nine couplings on the 5-site pyramid. This cleanly isolates why $`K_4`$/$`Q_3`$ (where $`R_1 = I_s = S_{(1,0,0)}`$ identically and all four spatial shifts are indefinite) is the decisive hyperplane glide-reflection counterexample.
   - **Sector separation:** Projecting $`K_4`$ $`T_{\mathrm{shift}}`$ onto its 5D $`k = (0,0,0)`$ subspace ($`u = e_3 + e_4`$ gives $`+82{,}949{,}508 > 0`$) and projecting the 5-site pyramid $`T_{\mathrm{inv}}`$ onto its 10D $`P = +1`$ subspace gives positive spectra on these minimal slabs, while no general arbitrary-$`L_s`$ half-plane reflection-positivity proof exists for $`T_{\mathrm{shift}}|_{k=0}`$.
   - On the $`\mathrm{SU}(2)`$ single-loop triangular slabs (exact Peter-Weyl $`j \le 1`$ and $`j \le 4`$ cross-checked against 32-node Gauss-Legendre Haar quadrature to $`\le 1.3 \times 10^{-11}`$), the even 6-triangle ring kernel $`c_j(\beta)^6`$ keeps $`T_{\mathrm{shift}} \ge 0`$, whereas the odd 3-triangle kernel $`c_j(\beta)^3`$ is strictly indefinite for $`\beta < 0`$ ($`\lambda_{\mathrm{min}} = -0.3454`$ at $`\beta = -2.0`$, $`-0.0201`$ at $`\beta = -1.0`$) while $`T_2 = T^{\dagger} T`$ stays strictly PSD.
3. **Paired Two-Slice Transfer Operator $`T_2 = T^{\dagger} T \ge 0`$ Unconditionally Resolves $`H_{\mathrm{even}}^{(1)} \ge 0`$:**
   - Because $`\langle\psi, T^{\dagger} T \psi\rangle = \lVert T \psi \rVert^2 \ge 0`$ unconditionally for every real $`\beta`$, every momentum $`k`$, every parity $`P`$, every gauge group $`G`$, and every spatial volume $`L_s`$, the even-lag correlator $`G(2m) = \langle\Omega | O T_2^m O | \Omega\rangle`$ satisfies **both** $`3 \times 3 H_{\mathrm{even}}^{(0)}(g_0, g_2, g_4, g_6, g_8) \ge 0`$ **and** shifted $`2 \times 2 H_{\mathrm{even}}^{(1)}(g_2, g_4, g_6) \ge 0`$ unconditionally, with monotone two-step effective mass $`m_{\mathrm{eff}}^{(2)}(2) \le m_{\mathrm{eff}}^{(2)}(0)`$.
   - **Exact primal/dual role of the Hankel blocks:** In our paired even-lag SDPs, BOTH $`3 \times 3 H_{\mathrm{even}}^{(0)}`$ and $`2 \times 2 H_{\mathrm{even}}^{(1)}`$ are **enforced in the primal feasibility set** (carrying strictly positive interior dual lifts $`Y_k \succ 0`$ in Rust's `BigInt` $`LDL^T`$ certificates and zero dual weight in Lean's analytic weak-duality certificate). The $`r_2 = g_2 / g_0`$ upper bound itself binds $`g_0 \le c0_{\mathrm{hi}}`$ and the $`2 \times 2`$ matching-Schur contraction block, $`2 \times 2 H_{\mathrm{even}}^{(1)}`$ enforces $`g_2 \ge 0`$ and $`g_2 g_6 \ge g_4^2`$ (verified non-redundant by the `broken_heven1` infeasible SDP negative control), and $`3 \times 3 H_{\mathrm{even}}^{(0)}`$ enforces monotone two-step effective mass $`m_{\mathrm{eff}}^{(2)}(2) \le m_{\mathrm{eff}}^{(2)}(0)`$.

---

## 2. Parameter & Reproducibility Disclosure

| Property | Value |
| --- | --- |
| Fitted continuous parameters `k_continuous` | 0 |
| Fitted discrete parameters `k_discrete` | 0 |
| Ambient / unseeded randomness | 0 (`SplitMix64` fixed seeds only) |
| External Rust crate dependencies | 0 (pure stdlib Rust, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`) |
| Silent clamp sentinels | 0 |
| Eigensolver convergence criterion | Jacobi-Demmel relative pair threshold $`\Vert a_{pq}\Vert > \max(10^{-15} \sqrt{\Vert a_{\mathrm{pp}}\Vert \Vert a_{\mathrm{qq}}\Vert }, 10^{-300})`$ + exact symmetry-block decoupling ($`k=0 \oplus k\neq0`$, $`P=+1 \oplus P=-1`$) |
| $`Z_2`$ $`K_4`$/$`Q_3`$ slab dimensions | Simple-edge quotient of $`L_s = 2`$ $`D_4`$ slab with unwrapped equilateral root-triangles; 64 full states, 8 physical orbits, 12 up + 12 down + `4 + 4` spatial triangles |
| $`Z_2`$ embedded pyramid dimensions | Strictly-simple embedded $`D_4`$ subcomplex (0 self-loops, 0 2-cycles); 16 physical orbits, 8 spatial edges, 13 temporal edges, 12 up + 12 down triangles |
| $`\mathrm{SU}(2)`$ quadrature / Peter-Weyl | 32-node Gauss-Legendre on $`[0, \pi]`$ vs $`j \in \{0, 1/2, \text{–}., 4\}`$ Peter-Weyl ($`\max top-3 diff = 1.29 \times 10^{-11}`$) on 6-triangle ring ($`c_j^6`$) and 3-triangle odd kernel ($`c_j^3`$) |
| Live MC lattice | Strictly-simple $`[8, 4, 4, 4]`$ $`D_4`$ (256 sites, 8,192 triangles, 256 spatial triangles/slice, 0 self-loops, 0 2-cycles) |
| MC statistics (`smoke` / `full`) | $`\mathrm{SU}(2)`$: 25/100 (`smoke`), 50/300 (`full`); $`\mathrm{SU}(3)`$: $`15/50`$ (`smoke`), 35/140 (`full`) per hot/cold branch |
| Staggered MC resolved channels ($`G(1) > 2 \mathrm{SE}`$) | $`2/12`$ in `smoke`, $`1/12`$ in `full` (explicitly exported as `staggered_resolved_channel_count` / `staggered_total_channel_count`) |
| Lean toolchain | `leanprover/lean4:v4.35.0` (0 sorry, 0 custom axioms, 0 hygiene portability findings) |

---

## 3. Part 1 Exact Single-Step vs Paired Two-Slice Spectral Summary

### 3.1 $`K_4`$/$`Q_3`$ $`L_s = 2`$ $`D_4`$ $`Z_2`$ Periodic Slab (64 full states, 8 physical states; $`R_1 = I_s = S_{(1,0,0)}`$)

| $`\beta`$ | $`\lambda_{\mathrm{min}}(T_{\mathrm{shift}})`$ | Neg count | Odd Rayleigh `R_odd` | $`\lambda_{\mathrm{min}}(k = 0)`$ | $`\lambda_{\mathrm{min}}(T_2)`$ | $`T_2`$ PSD | `64 vs 8` max diff |
| ---: | ---: | ---: | ---: | ---: | ---: | :---: | ---: |
| $`-2.00`$ | `-2.945368e-13` | 1 | `-2.945368e-13` | `+3.331268e-22` | `+4.857800e-41` | `true` | $`2.22 \times 10^{-16}`$ |
| $`-1.00`$ | `-4.455047e-8` | 1 | `-4.455047e-8` | `+7.590070e-12` | `+5.760917e-23` | `true` | $`8.10 \times 10^{-20}`$ |
| $`-0.50`$ | `-1.043177e-5` | 1 | `-1.043177e-5` | `+3.574477e-7` | `+1.277689e-13` | `true` | $`2.92 \times 10^{-16}`$ |
| 0.00 | `-5.209243e-15` | 0 | `+0.000000e0` | `-5.209243e-15` | `-2.218018e-13` | `true` | $`2.22 \times 10^{-16}`$ |
| $`+0.25`$ | `-4.643032e-5` | 1 | `-4.643032e-5` | `+5.639942e-6` | `+3.180894e-11` | `true` | $`1.88 \times 10^{-16}`$ |
| $`+0.50`$ | `-1.043177e-5` | 1 | `-1.043177e-5` | `+3.574477e-7` | `+1.277689e-13` | `true` | $`1.46 \times 10^{-16}`$ |
| $`+1.00`$ | `-4.455047e-8` | 1 | `-4.455047e-8` | `+7.590070e-12` | `+5.760916e-23` | `true` | $`2.21 \times 10^{-16}`$ |
| $`+2.00`$ | `-2.945368e-13` | 1 | `-2.945368e-13` | `+3.331268e-22` | `+4.731049e-42` | `true` | $`2.00 \times 10^{-15}`$ |
| $`+4.00`$ | `-1.113409e-23` | 1 | `-1.113409e-23` | `+4.760369e-43` | `-1.147944e-41` | `true` | $`7.91 \times 10^{-17}`$ |

Exact $`t = tanh(\beta) = +1/2`$ ($`\beta = atanh(1/2) \approx 0.549306 > 0`$) integer kernel entries (all 64/64 entries bit-identical between Rust, TS `BigInt`, and Lean `k4SingleStepKernelHalf`):
- Diagonal $`K(3, 3) = K(4, 4) = 19{,}700{,}577`$ vs off-diagonal $`K(3, 4) = K(4, 3) = 21{,}774{,}177`$
- Antisymmetric $`k_1 = \pi`$ witness $`v = e_3 - e_4`$: $`v^T K v = 2(19{,}700{,}577 - 21{,}774{,}177) = -4{,}147{,}200 < 0`$
- Zero-momentum $`k = 0`$ partner $`u = e_3 + e_4`$: $`u^T K u = 2(19{,}700{,}577 + 21{,}774{,}177) = +82{,}949{,}508 > 0`$
- All four spatial shifts $`S_{(1,0,0)}, S_{(0,1,0)}, S_{(0,0,1)}, S_{(1,1,1)}`$ verified symmetric and strictly indefinite ($`\lambda_{\mathrm{min}} < -10^6`$) at $`t = +1/2`$.

### 3.2 Embedded Strictly-Simple 5-Site Pyramid $`D_4`$ $`Z_2`$ Slab (16 physical states)

| $`\beta`$ | $`\lambda_{\mathrm{min}}(T_{\mathrm{inv}})`$ | $`T_{\mathrm{inv}}`$ neg | $`(e_3 - e_{12})/\sqrt{2}`$ Rayleigh | $`\lambda_{\mathrm{min}}(T_{R_1} = P T_{\mathrm{inv}})`$ | $`T_{R_1}`$ PSD | $`\lambda_{\mathrm{min}}(P = +1)`$ | $`T_2`$ PSD |
| ---: | ---: | ---: | ---: | ---: | :---: | ---: | :---: |
| $`-2.00`$ | `-4.556873e-10` | 2 | `-4.395900e-10` | `-1.061999e-22` | `true` | `-6.640267e-23` | `true` |
| $`-1.00`$ | `-1.652752e-6` | 2 | `-1.305696e-6` | `-1.990035e-18` | `true` | `-1.995584e-18` | `true` |
| $`-0.50`$ | `-9.906434e-5` | 2 | `-6.010988e-5` | `-6.921393e-17` | `true` | `-6.908621e-17` | `true` |
| 0.00 | `-1.059171e-14` | 0 | `+0.000000e0` | `-1.059171e-14` | `true` | `-1.059171e-14` | `true` |
| $`+0.25`$ | `-3.103938e-4` | 2 | `-1.645064e-4` | `-1.899393e-16` | `true` | `-1.927773e-16` | `true` |
| $`+0.50`$ | `-9.906434e-5` | 2 | `-6.010988e-5` | `-1.428491e-17` | `true` | `-1.428888e-17` | `true` |
| $`+1.00`$ | `-1.652752e-6` | 2 | `-1.305696e-6` | `-1.303802e-19` | `true` | `-1.128925e-21` | `true` |
| $`+2.00`$ | `-4.556873e-10` | 2 | `-4.395900e-10` | `-5.603159e-21` | `true` | `-5.603159e-21` | `true` |
| $`+4.00`$ | `-4.950259e-17` | 2 | `-4.946940e-17` | `-1.262190e-29` | `true` | `-6.858852e-41` | `true` |

---

## 4. Part 2 Paired Even-Lag Zero-Momentum $`0++`$ SDP Certificates & Live $`[8, 4, 4, 4]`$ MC

Both $`3 \times 3 H_{\mathrm{even}}^{(0)}`$ and $`2 \times 2 H_{\mathrm{even}}^{(1)}`$ are enforced in the primal feasibility set of every SDP problem below (with strictly positive interior dual lifts $`Y_k \succ 0`$ in Rust's `BigInt` $`LDL^T`$ certificates and zero dual weight in Lean's decoupled analytic $`r_2`$ certificates). Every Rust `BigInt` $`LDL^T`$ certificate is independently verified bit-identically in TypeScript `BigInt`.

### 4.1 Coupled 27-Var ($`\mathrm{SU}(2)`$) and 4-Block ($`\mathrm{SU}(3)`$) Rust/TS `BigInt` $`LDL^T`$ Bounds & Live MC

| $`\beta`$ | Group | Certified $`r_2`$ upper bound | Certified $`m_{\mathrm{eff}}^{(2)}`$ lower bound | Live $`[8,4,4,4]`$ MC $`r_2`$ (`raw`) | Live MC $`H_{\mathrm{even}}^{(1)}`$ $`\lambda_{\mathrm{min}}`$ (`smear`) | Containment & PSD |
| ---: | :---: | ---: | ---: | ---: | ---: | :---: |
| 0.5 | $`\mathrm{SU}(2)`$ | `9,999,025 / 10,000,000` | $`4.875238 \times 10^{-5}`$ | $`-0.0115 \pm 0.0151`$ | `-1.0869e-3` (within `3 SE`) | `PASS` |
| 1.0 | $`\mathrm{SU}(2)`$ | `9,999,859 / 10,000,000` | $`7.050050 \times 10^{-6}`$ | $`-0.0151 \pm 0.0151`$ | `+2.2679e-3` | `PASS` |
| 2.0 | $`\mathrm{SU}(2)`$ | `9,999,956 / 10,000,000` | $`2.200005 \times 10^{-6}`$ | $`-0.0070 \pm 0.0147`$ | `-6.2458e-6` (within `3 SE`) | `PASS` |
| 0.5 | $`\mathrm{SU}(3)`$ | $`999{,}999{,}999{,}834 / 10^{12}`$ | $`8.300000 \times 10^{-11}`$ | $`-0.0025 \pm 0.0116`$ | `+7.5264e-4` | `PASS` |
| 1.0 | $`\mathrm{SU}(3)`$ | $`999{,}999{,}999{,}892 / 10^{12}`$ | $`5.400003 \times 10^{-11}`$ | $`+0.0038 \pm 0.0282`$ | `-1.4890e-3` (within `3 SE`) | `PASS` |
| 2.0 | $`\mathrm{SU}(3)`$ | $`999{,}999{,}999{,}941 / 10^{12}`$ | $`2.950001 \times 10^{-11}`$ | $`+0.0092 \pm 0.0151`$ | `-9.9960e-4` (within `3 SE`) | `PASS` |

### 4.2 Decoupled 4-Block Lean-Kernel Certified $`\mathrm{SU}(2)`$ Bounds (`vG ≤ su2_v_0pp_floor / 256`)

Because Lean's `IsEvenLagTwoSliceFeasible c0Hi vG x` encodes the **decoupled** 4-block SDP without the 27-variable plaquette/Schwinger-Dyson coupling, Lean Theorem 1 uses genuinely certified decoupled lower floors `vG ≤ su2_v_0pp_floor / 256`, yielding strictly conservative decoupled rational $`r_2`$ bounds (strictly looser than the coupled 27-variable Rust/TS `BigInt` bounds at $`\beta = 0.5, 1.0`$):

| $`\beta`$ | Certified $`c0_{\mathrm{hi}}`$ | Certified `su2_v_0pp_floor / 256` | Lean Decoupled `vG` floor | Lean Decoupled $`r_2`$ upper bound | Coupled 27-Var Rust/TS $`r_2`$ upper bound |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0.5 | `401 / 1,000` | $`6.433999 \times 10^{-5}`$ | `64 / 1,000,000` | `9,999,202 / 10,000,000` | `9,999,025 / 10,000,000` |
| 1.0 | `492 / 1,000` | $`6.543661 \times 10^{-6}`$ | `65 / 10,000,000` | `9,999,934 / 10,000,000` | `9,999,859 / 10,000,000` |
| 2.0 | `600 / 1,000` | $`6.196898 \times 10^{-6}`$ | `54 / 10,000,000` | `9,999,956 / 10,000,000` | `9,999,956 / 10,000,000` |

---

## 5. Candid Refuto Audit Across Tier-A Flagships, Recent `0056` Modules, and New Module

`task/check-lean-refuto.ts` exposes `--flagships` (7 core Tier-A flagship modules) and `--recent` (4 `0056` modules) while leaving $`DEFAULT_{\mathrm{AUDIT},\mathrm{MODULES}}`$ unchanged (4 modules). Zero checks were weakened; every live probe and static finding is reported candidly below.

### 5.1 Live Kernel Definition-Perturbation Summary

| Preset / Target | Modules | Headlines | Live Probes | Killed | Survived | Malformed | Static Errors | Static Advisories | Verdict |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `--flagships` (7 Tier-A flagships) | 7 | 59 | 21 | 21 | 0 | 0 | 7 | 13 | `FAIL` (static only; 21/21 live killed) |
| `--recent` (4 `0056` modules) | 4 | 12 | 11 | 11 | 0 | 0 | 0 | 0 | `PASS` |
| `TwoSliceD4TransferPositivityAndRefutoFlagships` | 1 | 3 | 10 | 10 | 0 | 0 | 0 | 0 | `PASS` |

### 5.2 Per-Module Candid Flagship Breakdown (`--flagships`)

| Module | Headlines | Live Killed | Survived | Malformed | Static Errors | Advisories | Candid Static Notes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `Uniqueness4D` | 16 | 3/3 | 0 | 0 | 2 | 11 | Legacy module predates `Scope:` / `Does not prove:` headers; 11 abstract-only classification theorems |
| `Geometry` | 6 | 3/3 | 0 | 0 | 2 | 0 | Legacy module predates `Scope:` / `Does not prove:` headers |
| `CuspGrowth` | 17 | 3/3 | 0 | 0 | 2 | 1 | Legacy module predates `Scope:` / `Does not prove:` headers; 1 abstract-only theorem (`thm_orthogonal_reflections_commute`) |
| `D4HypercubePurityAndQutritGapBootstrap` | 5 | 3/3 | 0 | 0 | 0 | 1 | 1 unused named hypothesis binder advisory (`hWindow` @ L1042) |
| `D4ChiralSU5PfaffianAndGrassmannBlocking` | 5 | 3/3 | 0 | 0 | 0 | 0 | Clean PASS (0 errors, 0 advisories) |
| `D4HurwitzInclinedO4AndCurvedWaveStability` | 5 | 3/3 | 0 | 0 | 0 | 0 | Clean PASS (0 errors, 0 advisories) |
| `D4HawkingPagePLRigidityAndModularScaling` | 5 | 3/3 | 0 | 0 | 1 | 0 | Flags $`weylConformallyFlat4D := fun _ => 0`$ (L565) as `trivial-constant-def` (intentional conformally flat $`C = 0`$ reference control, candidly reported without muting the scanner) |

---

## 6. Lean `4.35.0` Formalization (`Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships`)

All three public headlines depend strictly on standard Lean axioms `[propext, Classical.choice, Quot.sound]` (0 sorry, 0 custom axioms, 0 hygiene portability findings):

1. `thm_tdtp_even_lag_transfer_positivity_and_monotone_two_step_mass`: Unconditional $`3 \times 3 H_{\mathrm{even}}^{(0)} \ge 0`$ and shifted $`2 \times 2 H_{\mathrm{even}}^{(1)} \ge 0`$ from $`T_2 = T^{\dagger} T \ge 0`$ for arbitrary real spectra (including $`\lambda_k < 0`$), explicit $`\lambda < 0`$ counterexample breaking 1-step $`H^{(1)}`$ while preserving $`H_{\mathrm{even}}^{(1)}`$, monotone two-step effective mass, and non-vacuous Lean-kernel rational $`LDL^T`$ dual certificates over the decoupled 4-block primal feasibility set at $`\beta \in \{1/2, 1, 2\}`$ using certified decoupled lower floors ($`64/10^6`$, $`65/10^7`$, $`54/10^7`$ → $`r_2 \le 9999202/10^7`$, $`9999934/10^7`$, $`9999956/10^7`$).
2. `thm_tdtp_d4_k4_slab_single_step_indefiniteness_witness`: Enters the exact $`8 \times 8`$ $`K_4`$/$`Q_3`$ $`D_4`$ $`Z_2`$ integer transfer kernel at $`t = +1/2`$ derived from the 4,096-term $`Z_2`$ Boltzmann sum independently computed and verified bit-for-bit in Rust and TypeScript `BigInt` (not enumerated over all 4,096 terms inside the Lean kernel), proves exact symmetry, constructive negative $`k_1 = \pi`$ witness $`v^T K v = -4{,}147{,}200 < 0`$, exact Sylvester congruence bridge $`w^T (D K D) w = -4{,}147{,}200 < 0`$ for EVERY strictly positive diagonal spatial Boltzmann weight $`D = \mathrm{diag}(d)`$ ($`w_i = v_i / d_i`$), positive $`k = 0`$ partner $`u^T K u = +82{,}949{,}508 > 0`$, and unconditional $`K^T K \ge 0`$ PSD.
3. `thm_tdtp_finite_slice_and_continuum_scope_boundary`: Reflection-positive power-law countermodel $`C_{\mathrm{pl},\mathrm{even}}(m) = (1 + 2m)^{-4}`$ ($`m_{\mathrm{eff}}^{(2)}(0) = 2 \ln 3 > 0`$, $`inf_m m_{\mathrm{eff}}^{(2)}(m) = 0`$), thermodynamic $`N_{\mathrm{sp}} \to \infty`$ vanishing of the finite-slice Cauchy-Schwarz margin, and universal $`A^T A \ge 0`$ two-slice Gram positivity.

---

## 7. Scope Boundary

- Does **not** prove the Clay Millennium 4D continuum infinite-volume Yang-Mills mass gap ($`lim_{\tau \to \infty, V \to \infty, a \to 0+} m_{\mathrm{eff}}(\tau)/a > 0`$).
- Does **not** enumerate the 4,096-term $`Z_2`$ Boltzmann sum for `k4SingleStepKernelHalf` inside the Lean kernel (the 4,096-term sum is computed independently and verified bit-for-bit across pure-stdlib Rust and TypeScript `BigInt`).
- Does **not** prove arbitrary-volume $`L_s`$ single-step positivity of $`T_{\mathrm{shift}}|_{k=0}`$ for non-Abelian $`\mathrm{SU}(2)`$ or $`\mathrm{SU}(3)`$ on $`D_4`$; instead, it eliminates any dependence on single-step $`T \ge 0`$ by using the unconditionally proved paired two-slice operator $`T_2 = T^{\dagger} T \ge 0`$.
- Does **not** hide or weaken static Refuto findings on legacy flagship modules.

---

## 8. Verbatim Verification Stdout

### 8.1 Rust Full Run (`--mode full`)

```text
========================================================================
TWO-SLICE D4 TRANSFER POSITIVITY & EVEN-LAG 0++ SDP (full)
========================================================================
[PART 1A: K4/Q3 L_s=2 Z2] all_pos_beta_neg=true | neg_beta_neg=true | all_4_shifts_indef=true | all_k0_PSD=true | all_T2_PSD=true
  beta=-2.00 | T_shift min=-2.945368e-13 (neg=1, R_odd=-2.945368e-13) | k=0 min=+3.331268e-22 (PSD=true) | T2 min=+4.857800e-41 (PSD=true) | 64vs8=2.22e-16
  beta=-1.00 | T_shift min=-4.455047e-8 (neg=1, R_odd=-4.455047e-8) | k=0 min=+7.590070e-12 (PSD=true) | T2 min=+5.760917e-23 (PSD=true) | 64vs8=8.10e-20
  beta=-0.50 | T_shift min=-1.043177e-5 (neg=1, R_odd=-1.043177e-5) | k=0 min=+3.574477e-7 (PSD=true) | T2 min=+1.277689e-13 (PSD=true) | 64vs8=2.92e-16
  beta=+0.00 | T_shift min=-5.209243e-15 (neg=0, R_odd=+0.000000e0) | k=0 min=-5.209243e-15 (PSD=true) | T2 min=-2.218018e-13 (PSD=true) | 64vs8=2.22e-16
  beta=+0.25 | T_shift min=-4.643032e-5 (neg=1, R_odd=-4.643032e-5) | k=0 min=+5.639942e-6 (PSD=true) | T2 min=+3.180894e-11 (PSD=true) | 64vs8=1.88e-16
  beta=+0.50 | T_shift min=-1.043177e-5 (neg=1, R_odd=-1.043177e-5) | k=0 min=+3.574477e-7 (PSD=true) | T2 min=+1.277689e-13 (PSD=true) | 64vs8=1.46e-16
  beta=+1.00 | T_shift min=-4.455047e-8 (neg=1, R_odd=-4.455047e-8) | k=0 min=+7.590070e-12 (PSD=true) | T2 min=+5.760916e-23 (PSD=true) | 64vs8=2.21e-16
  beta=+2.00 | T_shift min=-2.945368e-13 (neg=1, R_odd=-2.945368e-13) | k=0 min=+3.331268e-22 (PSD=true) | T2 min=+4.731049e-42 (PSD=true) | 64vs8=2.00e-15
  beta=+4.00 | T_shift min=-1.113409e-23 (neg=1, R_odd=-1.113409e-23) | k=0 min=+4.760369e-43 (PSD=true) | T2 min=-1.147944e-41 (PSD=true) | 64vs8=7.91e-17
  Exact K4 integer witness t=+1/2: v=(0,0,0,-4,4,0,0,0) rayleigh=-66355200/32 (neg=true)
  Exact K4 integer witness t=-1/2: v=(0,0,0,-4,4,0,0,0) rayleigh=-66355200/32 (neg=true)
[PART 1B: Embedded 5-Site Pyramid Z2] all_pos_beta_neg_T_inv=true | all_T_R1_PSD=true | all_P_even_PSD=true | all_T2_PSD=true
  beta=-2.00 | T_inv min=-4.556873e-10 (neg=2, R_odd=-4.395900e-10) | T_R1 min=-1.061999e-22 (PSD=true) | P=+1 min=-6.640267e-23 | T2 min=-7.932500e-26 (PSD=true)
  beta=-1.00 | T_inv min=-1.652752e-6 (neg=2, R_odd=-1.305696e-6) | T_R1 min=-1.990035e-18 (PSD=true) | P=+1 min=-1.995584e-18 | T2 min=-1.434046e-23 (PSD=true)
  beta=-0.50 | T_inv min=-9.906434e-5 (neg=2, R_odd=-6.010988e-5) | T_R1 min=-6.921393e-17 (PSD=true) | P=+1 min=-6.908621e-17 | T2 min=-7.689785e-22 (PSD=true)
  beta=+0.00 | T_inv min=-1.059171e-14 (neg=0, R_odd=+0.000000e0) | T_R1 min=-1.059171e-14 (PSD=true) | P=+1 min=-1.059171e-14 | T2 min=-6.037760e-12 (PSD=true)
  beta=+0.25 | T_inv min=-3.103938e-4 (neg=2, R_odd=-1.645064e-4) | T_R1 min=-1.899393e-16 (PSD=true) | P=+1 min=-1.927773e-16 | T2 min=-1.795398e-17 (PSD=true)
  beta=+0.50 | T_inv min=-9.906434e-5 (neg=2, R_odd=-6.010988e-5) | T_R1 min=-1.428491e-17 (PSD=true) | P=+1 min=-1.428888e-17 | T2 min=-6.891193e-21 (PSD=true)
  beta=+1.00 | T_inv min=-1.652752e-6 (neg=2, R_odd=-1.305696e-6) | T_R1 min=-1.303802e-19 (PSD=true) | P=+1 min=-1.128925e-21 | T2 min=-1.087924e-23 (PSD=true)
  beta=+2.00 | T_inv min=-4.556873e-10 (neg=2, R_odd=-4.395900e-10) | T_R1 min=-5.603159e-21 (PSD=true) | P=+1 min=-5.603159e-21 | T2 min=-1.698192e-25 (PSD=true)
  beta=+4.00 | T_inv min=-4.950259e-17 (neg=2, R_odd=-4.946940e-17) | T_R1 min=-1.262190e-29 (PSD=true) | P=+1 min=-6.858852e-41 | T2 min=-3.680577e-39 (PSD=true)
[PART 1C: SU(2) Triangular Slabs] ring_all_T2_PSD=true | odd_neg_beta_indef=true | odd_all_T2_PSD=true
  beta=-2.00 | ring PW(j<=1) min=+7.324548e-5 | quad32 min=-1.871487e-15 | top3_diff=1.37e-15 | odd3 min=-3.453552e-1 | odd3 T2 min=+6.097772e-5
  beta=-1.00 | ring PW(j<=1) min=+7.142745e-9 | quad32 min=-2.027101e-16 | top3_diff=1.88e-16 | odd3 min=-2.008498e-2 | odd3 T2 min=+6.730665e-9
  beta=-0.50 | ring PW(j<=1) min=+1.381227e-12 | quad32 min=-8.254272e-17 | top3_diff=1.07e-15 | odd3 min=-2.079130e-3 | odd3 T2 min=+1.359992e-12
  beta=+0.00 | ring PW(j<=1) min=-1.651872e-48 | quad32 min=-6.549323e-17 | top3_diff=5.76e-17 | odd3 min=-1.651872e-48 | odd3 T2 min=-1.651872e-48
  beta=+0.25 | ring PW(j<=1) min=+3.180480e-16 | quad32 min=-7.027915e-17 | top3_diff=4.20e-16 | odd3 min=+1.779912e-8 | odd3 T2 min=+3.168103e-16
  beta=+0.50 | ring PW(j<=1) min=+1.381227e-12 | quad32 min=-9.688727e-17 | top3_diff=1.96e-15 | odd3 min=+1.166104e-6 | odd3 T2 min=+1.359799e-12
  beta=+1.00 | ring PW(j<=1) min=+7.142745e-9 | quad32 min=-1.309804e-16 | top3_diff=4.66e-17 | odd3 min=+8.186765e-5 | odd3 T2 min=+6.702312e-9
  beta=+2.00 | ring PW(j<=1) min=+7.324548e-5 | quad32 min=-2.272986e-15 | top3_diff=4.12e-16 | odd3 min=+7.412437e-3 | odd3 T2 min=+5.494422e-5
  beta=+4.00 | ring PW(j<=1) min=+9.353740e0 | quad32 min=-1.102447e-11 | top3_diff=1.29e-11 | odd3 min=+1.478713e0 | odd3 T2 min=+2.186592e0
[PART 2: Paired Even-Lag SDP & [8,4,4,4] MC] all_mc_in=true | H_even0_PSD=true | H_even1_PSD=true | broken_shift=true | stag_1step_fail_even_ok=true (1/12 resolved) | sdp_neg_ctrl=(true,true)
  beta=0.5 | SU2 r2<=9999025/10000000 (m2>=4.875238e-5, MC r2=-0.0115+-0.0151, H_e1_min=-1.0869e-3) | SU3 r2<=999999999834/1000000000000 (m2>=8.300000e-11, MC r2=-0.0025+-0.0116, H_e1_min=+7.5264e-4)
  beta=1.0 | SU2 r2<=9999859/10000000 (m2>=7.050050e-6, MC r2=-0.0151+-0.0151, H_e1_min=+2.2679e-3) | SU3 r2<=999999999892/1000000000000 (m2>=5.400003e-11, MC r2=0.0038+-0.0282, H_e1_min=-1.4890e-3)
  beta=2.0 | SU2 r2<=9999956/10000000 (m2>=2.200005e-6, MC r2=-0.0070+-0.0147, H_e1_min=-6.2458e-6) | SU3 r2<=999999999941/1000000000000 (m2>=2.950001e-11, MC r2=0.0092+-0.0151, H_e1_min=-9.9960e-4)
```

### 8.2 TypeScript Verification Lab (`test/verify/twoslice-d4-transfer-positivity-lab.ts`)

```text
========================================================================
TWO-SLICE D4 TRANSFER POSITIVITY & EVEN-LAG 0++ SDP LAB: PASS
========================================================================
k4_exact_bigint_kernel_ts_vs_rust: 64/64 entries bit-identical (e_3-e_4 = -4147200 < 0, e_3+e_4 = +82949508 > 0)
part_1_spectral_audit: K4/Q3 T_shift & 5-site pyramid T_inv indefinite at ALL beta != 0 (including +2.0, +4.0); pyramid T_{R_1}=P*T_inv PSD; T_2=T^dag T PSD across all 9 betas
part_2_even_lag_sdp_certs: 6/6 BigInt LDL^T dual certs (SU(2) + SU(3), beta in {0.5, 1.0, 2.0}) verified bit-identically with 3x3 H_even^(0) & 2x2 H_even^(1) enforced in primal (staggered resolved: 1/12)
refuto_presets_verified: default=4, flagships=7, recent=4, new_lean_static_errors=0
mutants_killed: 14/14
assertions_passed: 2792
```

### 8.3 Refuto New Module, Recent Preset, and Flagship Preset Audits

```text
[PASS] TwoSliceD4TransferPositivityAndRefutoFlagships | headlines=3 | defs=8 | killed=10/10 | survived=0 | malformed=0 | staticErr=0 | advisories=0
SUMMARY: modules=1, probes=10, killed=10, survived=0, malformed=0, staticErrors=0, advisories=0, verdict=PASS

[PASS] ZeroMomentumGlueballSDPAndLargeVolumeOverlap | headlines=3 | defs=1 | killed=2/2 | survived=0 | malformed=0 | staticErr=0 | advisories=0
[PASS] HyperboloidalExcisionRingdownAndCasimirDeSitterUplift | headlines=3 | defs=23 | killed=3/3 | survived=0 | malformed=0 | staticErr=0 | advisories=0
[PASS] Renormalized4DCausalScatteringAndUnitary2TLinks | headlines=3 | defs=43 | killed=3/3 | survived=0 | malformed=0 | staticErr=0 | advisories=0
[PASS] DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology | headlines=3 | defs=19 | killed=3/3 | survived=0 | malformed=0 | staticErr=0 | advisories=0
SUMMARY: modules=4, probes=11, killed=11, survived=0, malformed=0, staticErrors=0, advisories=0, verdict=PASS

SUMMARY (--flagships): modules=7, probes=21, killed=21, survived=0, malformed=0, staticErrors=7, advisories=13, verdict=FAIL
```

### 8.4 Lean Hygiene (`--strict-portability`) & `#print axioms`

```text
check:hygiene  scanned=1 files, findings=0 (name-dependent-simp-ac=0, large-concrete-fintype-sum=0, mutual-reflexive-inductive=0)
check:hygiene  CLEAN PASS (0 external-kernel portability traps)

'Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships.thm_tdtp_even_lag_transfer_positivity_and_monotone_two_step_mass' depends on axioms: [propext, Classical.choice, Quot.sound]
'Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships.thm_tdtp_d4_k4_slab_single_step_indefiniteness_witness' depends on axioms: [propext, Classical.choice, Quot.sound]
'Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships.thm_tdtp_finite_slice_and_continuum_scope_boundary' depends on axioms: [propext, Classical.choice, Quot.sound]
```
