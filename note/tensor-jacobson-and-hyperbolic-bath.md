# Ten-Frame Linearized Tensor Jacobson Algebra and Toy Bath Recovery Benchmarks

Extending finite-port entanglement equilibrium from the single rest-frame Hamiltonian constraint $`G_{00} = 8 \pi G_{\mathrm{eff}} \delta T_{00}`$ to full linearized 4D gravity exposes four distinct algebraic and toy-model questions, each with sharp open boundaries. First, ten explicit $`D_4`$-adapted rational observer frames invert $`S_\mu\nu u^\mu u^\nu`$ across all ten symmetric components and pair with contracted Bianchi conservation $`\nabla^\mu T_\mu\nu = 0`$, but this reconstruction is purely algebraic and conditional on BOTH `B-41` boost covariance across discrete lattice frames and local Gibbs modularity ($`K_A = \int T_{00}`$). Second, the microscopic first law $`\delta S_A = 2 \pi \delta\langle K_A\rangle`$ is tested on a `BareBeat`-inspired toy 6-qutrit circuit, separating exact operator identities from the 81.67% 3-body nonlocal modular weight that directly blocks local geometric modularity for non-thermal states. Third, a 1-star shifted graph Laplacian $`4 I_{24} - A_{24}`$ on the 24-cell vertex star provides a finite-dimensional indefinite Schur-elimination benchmark ($`(1, 4, 19) \to (1, 4, 1)`$), distinct from a full 4D simplicial Regge Hessian RG flow. Fourth, a 6-qubit toy scrambling register emitting sequentially into an ideal memoryless sink exhibits a unitary Page curve and explicit rotated-Petz diary recovery, paired with an independent $`\{3,4,3,4\}`$ Cartier-Foata shell-capacity check ($`N_D \ge 18^D`$, not dynamically coupled to the 6-qubit circuit).

All numerical checks, spectral decompositions, unitary toy evolutions, and eight fail-closed negative-control mutants run deterministically in `test/verify/tensor-jacobson-and-hyperbolic-bath.ts`. Five public headline algebraic, spectral, combinatorial, and commuting-basis operator theorems are formalized in `code/proof/Vibe/TensorJacobsonAndHyperbolicBath.lean`, bridging directly to `Vibe.ObserverPatchReggeEquilibrium`, `Vibe.Base.D4Roots`, and `Vibe.CuspGrowth`.

## Ten-Frame Tensor Reconstruction and Contracted Bianchi Conservation

In [observer-patch-regge-equilibrium.md](observer-patch-regge-equilibrium.md), fixed-volume geodesic 3-ball equilibrium on a single rest slice with unit 4-velocity $`u = (1, 0, 0, 0)`$ establishes $`G_\mu\nu u^\mu u^\nu = 8 \pi G_{\mathrm{eff}} T_\mu\nu u^\mu u^\nu`$ with $`G_{\mathrm{eff}} = a^2 / (4 \tilde{\sigma} s_{\mathrm{link}})`$. A symmetric $`4 \times 4`$ tensor has ten independent components $`(S_{00}, S_{11}, S_{22}, S_{33}, S_{01}, S_{02}, S_{03}, S_{12}, S_{13}, S_{23})`$. Evaluating the quadratic contraction $`S_\mu\nu u^\mu u^\nu`$ across ten explicit $`D_4`$-adapted unit future-directed timelike observer 4-velocities over $`\mathbb{Q}`$ determines every component uniquely.

```text
u^(0) = (1, 0, 0, 0)                                     (γ = 1, rest frame)
u^(1..3) = (5/4, 3/4, 0, 0), (5/4, 0, 3/4, 0), ...       (γ = 5/4, positive axial boosts)
u^(4..6) = (5/4, −3/4, 0, 0), (5/4, 0, −3/4, 0), ...     (γ = 5/4, negative axial boosts)
u^(7..9) = (3, 2, 2, 0), (3, 2, 0, 2), (3, 0, 2, 2)      (γ = 3 = cosh η₀, spatial D₃ root boosts)
```

Every vector satisfies $`u_0^2 - u_1^2 - u_2^2 - u_3^2 = 1`$ with $`u_0 > 0`$. The three spatial root boosts carry exact Lorentz factor $`\gamma = 3 = cosh \eta_0`$, matching the $`\{3,4,3,4\}`$ cell-center hop hyperbolic distance while aligning their spatial components along the three spatial $`D_3 \subset D_4`$ root directions. Assembling the ten symmetric outer-product rows into the $`10 \times 10`$ rational frame matrix $`M`$ gives exact determinant $`\det(M) = -2460375 / 512 = -4805.419922 \neq 0`$ and an exact rational inverse $`M^{-1}`$ satisfying $`(16 M)(360 M^{-1}) = 5760 I_{10}`$ ($`\lVert M M^{-1} - I_{10} \rVert_F = 2.82 \times 10^{-15}`$).

This ten-frame reconstruction (`thm_tjh_ten_frame_tensor_reconstruction` and `thm_tjh_finite_port_ten_frame_einstein_bridge`) is purely algebraic. Inferring $`G_\mu\nu = 8 \pi G_{\mathrm{eff}} T_\mu\nu`$ across all ten components on the discrete substrate is strictly conditional on two open physical assumptions: first, `B-41` boost covariance (that local causal-diamond equilibrium holds with the same `G_eff` across boosted lattice frames despite discrete lattice boost breaking), and second, local Gibbs modularity ($`K_A = \int T_{00}`$), which Gate `TJH-2` shows fails at $`O(1)`$ (81.67% 3-body nonlocal modular weight) for generic non-equilibrium states. Given those two conditional inputs, inverting $`M`$ reconstructs all ten components of $`G_\mu\nu`$ across generic metric perturbations $`h_\mu\nu(k)`$ to $`1.55 \times 10^{-15}`$.

Replacing the ten timelike diamonds with nine $`D_4`$-adapted rational null rays $`(1, \pm1, 0, 0)`$, $`(1, 0, \pm1, 0)`$, $`(1, 0, 0, \pm1)`$, $`(3, 2, 2, 1)`$, $`(3, 2, 1, 2)`$, and $`(3, 1, 2, 2)`$ produces a Gram matrix of exact rank 9 with smallest eigenvalue $`-8.65 \times 10^{-15}`$. Every null ray obeys $`\eta_\mu\nu k^\mu k^\nu = 0`$, leaving the one-dimensional cosmological-constant subspace $`\Lambda \eta_\mu\nu`$ undetermined.

In momentum space with Minkowski signature $`\eta = \mathrm{diag}(-1, 1, 1, 1)`$, the linearized 4D Einstein tensor is

```text
2 G_μν(h, k) = k_μ (k · h)_ν + k_ν (k · h)_μ − k² h_μν − k_μ k_ν h − η_μν (k^α k^β h_αβ − k² h)
```

Direct algebraic contraction proves $`k^\mu G_\mu\nu(h, k) = 0`$ identically for every 4-momentum $`k`$ and every symmetric perturbation $`h`$ (`thm_tjh_linearized_bianchi_and_conservation`). Combining this identity with $`G_\mu\nu = 8 \pi G_{\mathrm{eff}} T_\mu\nu`$ forces exact linearized stress-energy conservation $`k^\mu T_\mu\nu = 0`$ ($`\max \lVert k^\mu T_\mu\nu \rVert = 3.15 \times 10^{-16}`$), and combining it with the unimodular null-ray relation $`G_\mu\nu + \Lambda \eta_\mu\nu = 8 \pi G_{\mathrm{eff}} T_\mu\nu`$ plus $`k^\mu T_\mu\nu = 0`$ forces $`k_\nu \Lambda = 0`$.

## Microscopic Modular First Law on a Toy Six-Qutrit Circuit

For any positive finite-dimensional density matrix $`\rho_A`$ with modular Hamiltonian $`K_A = -(1 / (2 \pi)) \ln \rho_A`$ and any perturbed density matrix $`\rho_A(\varepsilon) = \rho_A + \varepsilon \delta\rho_A`$ with $`\mathrm{Tr}(\delta\rho_A) = 0`$, the von Neumann entropy variation $`\delta S_A(\varepsilon) = S(\rho_A(\varepsilon)) - S(\rho_A)`$ satisfies the exact operator identity

```text
2 π δ⟨K_A⟩ − δS_A(ε) = D(ρ_A(ε) ‖ ρ_A) ≥ 0
```

Here $`D(\rho \lVert \sigma) = \mathrm{Tr}(\rho (\ln \rho - \ln \sigma))`$ is the quantum relative entropy. In Lean, `thm_tjh_microscopic_modular_first_law_and_relative_entropy` formalizes the commuting/spectral-basis (diagonal) case $`0 \le 2 \pi \delta\langle K_q\rangle - \delta S(q + \varepsilon \delta, q) \le \varepsilon^2 \sum_i \delta_i^2 / q_i`$ for arbitrary positive diagonal spectra $`q`$ and traceless perturbations $`\delta`$ (non-commuting quantum density matrices are verified numerically in Gate `TJH-2` via the full Bogoliubov-Kubo-Mori Fisher metric, not inside Lean).

To test both the non-commuting operator first law and its locality boundary numerically, Gate `TJH-2` evolves a `BareBeat`-inspired toy 6-qutrit circuit ($`d = 3`$, total Hilbert dimension $`3^6 = 729`$, using nearest-neighbor $`\zeta_9`$ phase twists, swap-mixing, and local qutrit Fourier transforms, not unmodified $`\mathbb{Z}[\zeta_9][1/6]`$ `BareBeat`) across six steps. Taking the small subsystem $`A = \{0, 1\}`$ ($`\dim = 9`$, complement $`B = \{2, 3, 4, 5\}`$, $`\dim = 81`$) yields a full-rank reduced density matrix $`\rho_{01}`$ with $`S(\rho_{01}) = 2.108176`$ nats and minimum eigenvalue $`\lambda_{\mathrm{min}} = 4.90 \times 10^{-2}`$. Sweeping a one-step perturbation $`\delta\rho = \sigma_{01} - \rho_{01}`$ across $`\varepsilon \in \{10^{-4}, 10^{-3}, 10^{-2}, 10^{-1}\}`$ confirms exact Klein positivity and exact quadratic Bogoliubov-Kubo-Mori (BKM) Fisher scaling.

| Perturbation Amplitude $`\varepsilon`$ | Exact Relative Entropy $`D(\rho + \varepsilon \delta\rho \lVert \rho)`$ | Scaling Diagnostic |
| --- | --- | --- |
| $`10^{-4}`$ | $`2.02 \times 10^{-9}`$ | BKM match rel error $`2.78 \times 10^{-5}`$, first-law rel residual $`1.08 \times 10^{-4}`$ |
| $`10^{-3}`$ | $`2.02 \times 10^{-7}`$ | $`100.0\times`$ jump ($`O(\varepsilon^2)`$) |
| $`10^{-2}`$ | $`2.02 \times 10^{-5}`$ | Log-log slope across $`[10^{-4}, 10^{-2}]`$ equals 1.9994 (exact 2.0) |
| $`10^{-1}`$ | $`1.97 \times 10^{-3}`$ | Positive with small cubic $`O(\varepsilon^3)`$ softening |

The exact microscopic first law $`\delta S_A = 2 \pi \delta\langle K_A\rangle + O(\varepsilon^2)`$ holds for the exact operator $`K_A = -(1 / (2 \pi)) \ln \rho_A`$, whereas Jacobson's gravitational step further assumes that $`K_A`$ is a local geometric integral of $`T_{00}`$. Gate `TJH-2` tests this locality boundary directly on the 3-qutrit subsystem $`A_3 = \{0, 1, 2\}`$ ($`\dim = 27`$) by projecting the traceless part of $`-\ln \rho_{012}`$ orthogonally onto the 216-dimensional span of all 1-body and 2-body Gell-Mann operators.

| State on 3-Qutrit Subsystem $`A_3 = \{0, 1, 2\}`$ | 3-Body Nonlocal Weight in $`K_A`$ | First-Order Local-$`K`$ Deviation $`\vert \delta S - 2\pi \delta\langle K_{\mathrm{loc}}\rangle\vert / \vert \delta S\vert`$ |
| --- | --- | --- |
| Local Gibbs thermal state $`\exp(-\beta H_{\mathrm{loc}}) / Z`$ | $`6.49 \times 10^{-16}`$ | $`O(\varepsilon) \to 0`$ |
| Dynamically evolved toy 6-qutrit circuit | 81.67% | 1.000000 (persists at $`O(1)`$ as $`\varepsilon \to 0`$) |

Generic non-equilibrium toy states satisfy the exact microscopic modular first law while violating local geometric modularity at $`O(1)`$. Local geometric $`K_A = \int T_{00}`$ remains an open thermal or vacuum-equilibrium wall that directly gates `TJH-1`.

## One-Star Shifted-Graph-Laplacian ($`4 I_{24} - A_{24}`$) Schur-Elimination Benchmark

On the 24 radial edges connecting an interior vertex $`v_0 = 0`$ to the 24 vertices $`r_a`$ of the regular 24-cell ($`D_4`$ root system), each vertex has eight equilateral-triangle neighbors ($`r_a \cdot r_b = 1`$) with adjacency matrix $`A_{24}`$ and graph Laplacian $`L_{24} = 8 I_{24} - A_{24}`$. Gate `TJH-3` benchmarks three-generation indefinite Schur elimination on the $`W(F_4)`$-covariant 1-star shifted graph Laplacian

```text
H = L_24 − 4 I_24 = 4 I_24 − A_24
```

This matrix is a 1-star shifted graph Laplacian toy operator with $`(1, 4, 19)`$ inertia, NOT a derived multi-cell 4D simplicial Regge Hessian RG flow. Its exact integer spectrum consists of one negative uniform eigenvalue $`-4`$ on $`e = (1, \text{–}., 1)`$, four zero eigenvalues on the mutually orthogonal coordinate vectors $`J_\mu = (r_{a, \mu})`$ ($`J^T J = 12 I_4`$, $`e^T J = 0`$), and nineteen strictly positive eigenvalues $`\{+4 (\times9), +6 (\times8), +8 (\times2)\}`$.

The 24 vertices of the 24-cell partition into three disjoint 16-cells $`C_0`$, $`C_1`$, and $`C_2`$ of eight vertices each, grouped by coordinate-pair support $`\{(0,1),(2,3)\}`$, $`\{(0,2),(1,3)\}`$, and $`\{(0,3),(1,2)\}`$. Every 16-cell is an exact independent set of $`A_{24}`$, so $`H`$ restricted to each 16-cell equals $`4 I_8 \succ 0`$ (`thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`).

Coupling a positive-definite auxiliary operator $`H_{\mathrm{mat}} = m^2 I_{24} + L_{24}`$ ($`m^2 = 2`$) through an orthogonal projector coupling $`K_{\mathrm{gm}} = P_{\perp} (I + 0.1 A_{24}) P_{\perp}`$ obeying $`K_{\mathrm{gm}}^T J_\mu = 0`$ shifts the operator to $`H_{\mathrm{eff}}(g) = H - g^2 K_{\mathrm{gm}} H_{\mathrm{mat}}^{-1} K_{\mathrm{gm}}^T`$. On the nine $`+4`$ modes ($`\lambda(H) = 4`$, $`\lambda(H_{\mathrm{mat}}) = 10`$, $`\lambda(K_{\mathrm{gm}}) = 1`$), the exact analytical stability ceiling is $`g_{\mathrm{crit}} = \sqrt{40} \approx 6.325`$. At subcritical $`g = 0.45`$, applying a local block-Hadamard transform on $`C_0`$ and $`C_1`$ ($`Q = Q_8 \oplus Q_8 \oplus I_8`$, orthogonality error $`< 10^{-13}`$) executes three sequential Schur-complement eliminations $`24 \to 16 \to 10 \to 6`$.

| Elimination Step | Active DOFs | Fine Block $`\lambda_{\mathrm{min}}(D_k)`$ | Coarse Inertia $`(n_-, n_0, n_+)`$ | Coordinate Zero-Mode Residual |
| --- | --- | --- | --- | --- |
| Shifted Laplacian + rank update ($`g = 0.45`$) | 24 | $`n/a`$ | $`(1, 4, 19)`$ | $`< 4.25 \times 10^{-15}`$ |
| Step 1 (eliminate $`C_2`$) | 16 | 3.887 (SPD) | $`(1, 4, 11)`$ | $`< 4.25 \times 10^{-15}`$ |
| Step 2 (eliminate 6 fine in $`C_1`$) | 10 | 2.995 (SPD) | $`(1, 4, 5)`$ | $`< 4.25 \times 10^{-15}`$ |
| Step 3 (eliminate 4 fine in $`C_0/C_1`$) | 6 | 2.995 (SPD) | $`(1, 4, 1)`$ ($`-8.902`$, $`0^4`$, $`+7.995`$) | $`4.25 \times 10^{-15}`$ |

Because every eliminated fine block is strictly positive definite, Haynsworth inertia additivity preserves the single negative mode and all four zero modes at every step (`thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`). Sequential three-step elimination matches direct one-step joint elimination ($`24 \to 6`$) to $`\lVert S_3 - S_{\mathrm{direct}} \rVert_F = 1.33 \times 10^{-15}`$. Raising the coupling to supercritical $`g = 7.0 > \sqrt{40}`$ flips all nine $`+4`$ modes negative ($`n_- = 10`$).

## Six-Qubit Toy Scrambling Page and Petz Register with Ideal Memoryless Sink

Gate `TJH-4` runs a 6-qubit toy unitary scrambling register ($`\dim = 64`$, plus a 1-qubit reference register $`R`$ giving $`\dim = 128`$ when tracking an injected 1-qubit diary $`M`$) emitting one qubit per step into an ideal memoryless sink (each emitted qubit stops interacting with the remaining register, with zero reflection back). Separately and independently, `TJH-4` verifies the exact $`\{3,4,3,4\}`$ Cartier-Foata shell capacities $`N_0 = 1`$, $`N_1 = 18`$, $`N_2 = 330`$, $`N_3 = 6034`$, $`N_4 = 110298`$, and $`N_D \ge 18^D`$ from `Vibe.CuspGrowth` as an uncoupled bath-capacity reference. This finite-register benchmark is NOT a dynamical 1+1D JT/dilaton simulation coupled to $`\{3,4,3,4\}`$.

Across emission steps $`k = 0 \text{ to } 6`$, exact bipartite spectral evaluation produces a unitary Page curve and a post-Page mutual-information jump.

| Step $`k`$ | Toy Register $`S_{\mathrm{Rad}}(k)`$ (nats) | Page Tent ($`\min(k, 6-k) \ln 2`$) | Regime | Diary Mutual Info $`I(R : Rad_k)`$ (nats) |
| --- | --- | --- | --- | --- |
| 0 | 0.000 | 0.000 | Initial | 0.000 |
| 1 | 0.680 | 0.693 | Pre-Page | 0.019 |
| 2 | 1.294 | 1.386 | Pre-Page | 0.169 |
| 3 (Page time) | 1.511 | 2.079 (Haar Page 1.589) | Crossover ($`2 k = 6`$) | 0.667 |
| 4 | 1.286 | 1.386 | Post-Page | 1.194 |
| 5 | 0.677 | 0.693 | Post-Page | 1.349 |
| 6 | 0.000 | 0.000 (Hawking gap 4.159) | Complete emission | 1.386 (`2 ln 2`) |

At step $`k = 5`$ (five of six qubits emitted into the ideal memoryless sink, one qubit remaining), Gate `TJH-5` extracts the exact two-Kraus channel $`\mathcal{N}_5 : \mathbb{C}^{2\times2} \to \mathbb{C}^{32\times32}`$ ($`\lVert K_0^{\dagger} K_0 + K_1^{\dagger} K_1 - I_2 \rVert < 10^{-13}`$) and executes the explicit JRSWW rotated-Petz recovery map $`\mathcal{R}_{\tau, \mathcal{N}}^{(t)}(Y) = \tau^{(1+it)/2} \mathcal{N}^{\dagger}(\sigma^{-(1+it)/2} Y \sigma^{-(1-it)/2}) \tau^{(1-it)/2}`$ with reference $`\tau = I_2 / 2`$ and $`\sigma = \mathcal{N}_5(\tau)`$.

| Channel or Control | Recovery or Recurrence Observable | Measured Result |
| --- | --- | --- |
| 6-qubit scrambling register + ideal sink, Petz ($`t = 0.0`$) | Entanglement fidelity `F_ent`, $`\vert +\rangle`$ fidelity, fixed-point error | $`F_{\mathrm{ent}} = 0.9815`$, $`F(\vert +\rangle) = 0.9841`$, $`fpErr = 2.55 \times 10^{-14}`$ |
| 6-qubit scrambling register + ideal sink, rotated Petz ($`t = 0.5`$) | Entanglement fidelity `F_ent`, $`\vert +\rangle`$ fidelity, JRSWW bound | $`F_{\mathrm{ent}} = 0.9769`$, $`F(\vert +\rangle) = 0.9802`$, $`\Delta D = 0.0313 \ge 0.0205`$ |
| Negative Control A (non-scrambling integrable `ZZ` chain) | Late-sink Petz entanglement fidelity `F_ent` at $`k = 5`$ | $`F_{\mathrm{ent}} = 0.2500`$ (exact maximally mixed failure) |
| Negative Control B (closed reflecting finite box, $`t = 0\text{–}24`$) | Radiation entropy drop and sign reversals | Max drop 0.1903 nats across 11 recurrence reversals |

Both scrambling inside the register and memoryless outward emission are required for recovery without recurrence. Removing scrambling collapses late-sink Petz decoding to the 0.25 noise floor, and replacing the memoryless sink with a closed reflecting box induces repeated entropy recurrence.

## Proved Results and Open Boundaries

The table below separates exact proved and verified results from open physical walls that remain outside this scope.

| Item | Status | Exact Result or Open Boundary |
| --- | --- | --- |
| Purely algebraic ten-frame $`D_4`$ reconstruction and Bianchi | Proved and tested (Tier A) | $`\det(M) = -2460375 / 512`$, recon error $`1.55 \times 10^{-15}`$, $`\max \lVert k^\mu T_\mu\nu \rVert = 3.15 \times 10^{-16}`$, 9-null rank 9 (conditional on `B-41` and local modularity) |
| Commuting-basis modular first law (Lean) and toy 6-qutrit BKM test (TS) | Proved and tested (Tier A) | Exact diagonal $`O(\varepsilon^2)`$ sandwich in Lean, toy 6-qutrit non-commuting BKM slope 1.9994, match $`2.78 \times 10^{-5}`$ |
| 1-star shifted-Laplacian ($`4 I_{24} - A_{24}`$) Schur elimination ($`24 \to 16 \to 10 \to 6`$) | Proved and tested (Tier A) | Exact $`(1,4,19) \to (1,4,11) \to (1,4,5) \to (1,4,1)`$, semigroup error $`1.33 \times 10^{-15}`$, stability ceiling $`g_{\mathrm{crit}} = \sqrt{40}`$ |
| 6-qubit toy scrambling ideal-sink Page curve and rotated-Petz | Tested (Tier A) | Page return 0.000, Petz $`F_{\mathrm{ent}} = 0.9815`$ ($`t = 0`$) / 0.9769 ($`t = 0.5`$), both controls separated, uncoupled $`N_D \ge 18^D`$ check |
| Negative-control mutation audit | Verified (8/8 killed) | Dropping frame 10, flipping trace/KL/diagonal/coupling/threshold/Hawking/integrability all fail closed |
| `B-41` boost covariance and local geometric $`K_A = \int T_{00}`$ | Open (Tier C) | Toy 3-qutrit clusters retain 81.67% 3-body nonlocal modular weight ($`O(1)`$ deviation), and discrete lattice boost covariance is unproved |
| 4D simplicial Regge Hessian RG and continuum UV gravity | Open (Tier C) | 1-star shifted graph Laplacian $`4 I_{24} - A_{24}`$ is not a derived multi-cell 4D simplicial Regge Hessian RG |
| Full 3+1D dynamical black-hole collapse coupled to $`\{3,4,3,4\}`$ | Open (Tier C) | The 6-qubit ideal-sink register is a finite toy benchmark, not dynamical 1+1D JT/dilaton or 3+1D bare-$`U`$ collapse |
