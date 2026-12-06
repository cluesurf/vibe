# Ten-Frame Linearized Tensor Jacobson Algebra and Toy Bath Recovery Benchmarks

Extending finite-port entanglement equilibrium from the single rest-frame Hamiltonian constraint `G_00 = 8 π G_eff δT_00` to full linearized 4D gravity exposes four distinct algebraic and toy-model questions, each with sharp open boundaries. First, ten explicit `D₄`-adapted rational observer frames invert `S_μν u^μ u^ν` across all ten symmetric components and pair with contracted Bianchi conservation `∇^μ T_μν = 0`, but this reconstruction is purely algebraic and conditional on BOTH `B-41` boost covariance across discrete lattice frames and local Gibbs modularity (`K_A = ∫ T_00`). Second, the microscopic first law `δS_A = 2 π δ⟨K_A⟩` is tested on a `BareBeat`-inspired toy 6-qutrit circuit, separating exact operator identities from the `81.67%` 3-body nonlocal modular weight that directly blocks local geometric modularity for non-thermal states. Third, a 1-star shifted graph Laplacian `4 I_24 − A_24` on the 24-cell vertex star provides a finite-dimensional indefinite Schur-elimination benchmark (`(1, 4, 19) → (1, 4, 1)`), distinct from a full 4D simplicial Regge Hessian RG flow. Fourth, a 6-qubit toy scrambling register emitting sequentially into an ideal memoryless sink exhibits a unitary Page curve and explicit rotated-Petz diary recovery, paired with an independent `{3,4,3,4}` Cartier-Foata shell-capacity check (`N_D ≥ 18^D`, not dynamically coupled to the 6-qubit circuit).

All numerical checks, spectral decompositions, unitary toy evolutions, and eight fail-closed negative-control mutants run deterministically in `test/verify/tensor-jacobson-and-hyperbolic-bath.ts`. Five public headline algebraic, spectral, combinatorial, and commuting-basis operator theorems are formalized in `code/proof/Vibe/TensorJacobsonAndHyperbolicBath.lean`, bridging directly to `Vibe.ObserverPatchReggeEquilibrium`, `Vibe.Base.D4Roots`, and `Vibe.CuspGrowth`.

## Ten-Frame Tensor Reconstruction and Contracted Bianchi Conservation

In [observer-patch-regge-equilibrium.md](observer-patch-regge-equilibrium.md), fixed-volume geodesic 3-ball equilibrium on a single rest slice with unit 4-velocity `u = (1, 0, 0, 0)` establishes `G_μν u^μ u^ν = 8 π G_eff T_μν u^μ u^ν` with `G_eff = a² / (4 σ̃ s_link)`. A symmetric `4 × 4` tensor has ten independent components `(S_00, S_11, S_22, S_33, S_01, S_02, S_03, S_12, S_13, S_23)`. Evaluating the quadratic contraction `S_μν u^μ u^ν` across ten explicit `D₄`-adapted unit future-directed timelike observer 4-velocities over `ℚ` determines every component uniquely.

```text
u^(0) = (1, 0, 0, 0)                                     (γ = 1, rest frame)
u^(1..3) = (5/4, 3/4, 0, 0), (5/4, 0, 3/4, 0), ...       (γ = 5/4, positive axial boosts)
u^(4..6) = (5/4, −3/4, 0, 0), (5/4, 0, −3/4, 0), ...     (γ = 5/4, negative axial boosts)
u^(7..9) = (3, 2, 2, 0), (3, 2, 0, 2), (3, 0, 2, 2)      (γ = 3 = cosh η₀, spatial D₃ root boosts)
```

Every vector satisfies `u_0² − u_1² − u_2² − u_3² = 1` with `u_0 > 0`. The three spatial root boosts carry exact Lorentz factor `γ = 3 = cosh η₀`, matching the `{3,4,3,4}` cell-center hop hyperbolic distance while aligning their spatial components along the three spatial `D₃ ⊂ D₄` root directions. Assembling the ten symmetric outer-product rows into the `10 × 10` rational frame matrix `M` gives exact determinant `det(M) = −2460375 / 512 = −4805.419922 ≠ 0` and an exact rational inverse `M⁻¹` satisfying `(16 M)(360 M⁻¹) = 5760 I_10` (`‖M M⁻¹ − I_10‖_F = 2.82 × 10⁻¹⁵`).

This ten-frame reconstruction (`thm_tjh_ten_frame_tensor_reconstruction` and `thm_tjh_finite_port_ten_frame_einstein_bridge`) is purely algebraic. Inferring `G_μν = 8 π G_eff T_μν` across all ten components on the discrete substrate is strictly conditional on two open physical assumptions: first, `B-41` boost covariance (that local causal-diamond equilibrium holds with the same `G_eff` across boosted lattice frames despite discrete lattice boost breaking), and second, local Gibbs modularity (`K_A = ∫ T_00`), which Gate `TJH-2` shows fails at `O(1)` (`81.67%` 3-body nonlocal modular weight) for generic non-equilibrium states. Given those two conditional inputs, inverting `M` reconstructs all ten components of `G_μν` across generic metric perturbations `h_μν(k)` to `1.55 × 10⁻¹⁵`.

Replacing the ten timelike diamonds with nine `D₄`-adapted rational null rays `(1, ±1, 0, 0)`, `(1, 0, ±1, 0)`, `(1, 0, 0, ±1)`, `(3, 2, 2, 1)`, `(3, 2, 1, 2)`, and `(3, 1, 2, 2)` produces a Gram matrix of exact rank `9` with smallest eigenvalue `−8.65 × 10⁻¹⁵`. Every null ray obeys `η_μν k^μ k^ν = 0`, leaving the one-dimensional cosmological-constant subspace `Λ η_μν` undetermined.

In momentum space with Minkowski signature `η = diag(−1, 1, 1, 1)`, the linearized 4D Einstein tensor is

```text
2 G_μν(h, k) = k_μ (k · h)_ν + k_ν (k · h)_μ − k² h_μν − k_μ k_ν h − η_μν (k^α k^β h_αβ − k² h)
```

Direct algebraic contraction proves `k^μ G_μν(h, k) = 0` identically for every 4-momentum `k` and every symmetric perturbation `h` (`thm_tjh_linearized_bianchi_and_conservation`). Combining this identity with `G_μν = 8 π G_eff T_μν` forces exact linearized stress-energy conservation `k^μ T_μν = 0` (`max ‖k^μ T_μν‖ = 3.15 × 10⁻¹⁶`), and combining it with the unimodular null-ray relation `G_μν + Λ η_μν = 8 π G_eff T_μν` plus `k^μ T_μν = 0` forces `k_ν Λ = 0`.

## Microscopic Modular First Law on a Toy Six-Qutrit Circuit

For any positive finite-dimensional density matrix `ρ_A` with modular Hamiltonian `K_A = −(1 / (2 π)) ln ρ_A` and any perturbed density matrix `ρ_A(ε) = ρ_A + ε δρ_A` with `Tr(δρ_A) = 0`, the von Neumann entropy variation `δS_A(ε) = S(ρ_A(ε)) − S(ρ_A)` satisfies the exact operator identity

```text
2 π δ⟨K_A⟩ − δS_A(ε) = D(ρ_A(ε) ‖ ρ_A) ≥ 0
```

Here `D(ρ ‖ σ) = Tr(ρ (ln ρ − ln σ))` is the quantum relative entropy. In Lean, `thm_tjh_microscopic_modular_first_law_and_relative_entropy` formalizes the commuting/spectral-basis (diagonal) case `0 ≤ 2 π δ⟨K_q⟩ − δS(q + ε δ, q) ≤ ε² ∑_i δ_i² / q_i` for arbitrary positive diagonal spectra `q` and traceless perturbations `δ` (non-commuting quantum density matrices are verified numerically in Gate `TJH-2` via the full Bogoliubov-Kubo-Mori Fisher metric, not inside Lean).

To test both the non-commuting operator first law and its locality boundary numerically, Gate `TJH-2` evolves a `BareBeat`-inspired toy 6-qutrit circuit (`d = 3`, total Hilbert dimension `3⁶ = 729`, using nearest-neighbor `ζ₉` phase twists, swap-mixing, and local qutrit Fourier transforms, not unmodified `ℤ[ζ₉][1/6]` `BareBeat`) across six steps. Taking the small subsystem `A = {0, 1}` (`dim = 9`, complement `B = {2, 3, 4, 5}`, `dim = 81`) yields a full-rank reduced density matrix `ρ_{01}` with `S(ρ_{01}) = 2.108176` nats and minimum eigenvalue `λ_min = 4.90 × 10⁻²`. Sweeping a one-step perturbation `δρ = σ_{01} − ρ_{01}` across `ε ∈ {10⁻⁴, 10⁻³, 10⁻², 10⁻¹}` confirms exact Klein positivity and exact quadratic Bogoliubov-Kubo-Mori (BKM) Fisher scaling.

| Perturbation Amplitude `ε` | Exact Relative Entropy `D(ρ + ε δρ ‖ ρ)` | Scaling Diagnostic |
| --- | --- | --- |
| `10⁻⁴` | `2.02 × 10⁻⁹` | BKM match rel error `2.78 × 10⁻⁵`, first-law rel residual `1.08 × 10⁻⁴` |
| `10⁻³` | `2.02 × 10⁻⁷` | `100.0×` jump (`O(ε²)`) |
| `10⁻²` | `2.02 × 10⁻⁵` | Log-log slope across `[10⁻⁴, 10⁻²]` equals `1.9994` (exact `2.0`) |
| `10⁻¹` | `1.97 × 10⁻³` | Positive with small cubic `O(ε³)` softening |

The exact microscopic first law `δS_A = 2 π δ⟨K_A⟩ + O(ε²)` holds for the exact operator `K_A = −(1 / (2 π)) ln ρ_A`, whereas Jacobson's gravitational step further assumes that `K_A` is a local geometric integral of `T_00`. Gate `TJH-2` tests this locality boundary directly on the 3-qutrit subsystem `A_3 = {0, 1, 2}` (`dim = 27`) by projecting the traceless part of `−ln ρ_{012}` orthogonally onto the 216-dimensional span of all 1-body and 2-body Gell-Mann operators.

| State on 3-Qutrit Subsystem `A_3 = {0, 1, 2}` | 3-Body Nonlocal Weight in `K_A` | First-Order Local-`K` Deviation `|δS − 2π δ⟨K_loc⟩| / |δS|` |
| --- | --- | --- |
| Local Gibbs thermal state `exp(−β H_loc) / Z` | `6.49 × 10⁻¹⁶` | `O(ε) → 0` |
| Dynamically evolved toy 6-qutrit circuit | `81.67%` | `1.000000` (persists at `O(1)` as `ε → 0`) |

Generic non-equilibrium toy states satisfy the exact microscopic modular first law while violating local geometric modularity at `O(1)`. Local geometric `K_A = ∫ T_00` remains an open thermal or vacuum-equilibrium wall that directly gates `TJH-1`.

## One-Star Shifted-Graph-Laplacian (`4 I_24 − A_24`) Schur-Elimination Benchmark

On the 24 radial edges connecting an interior vertex `v_0 = 0` to the 24 vertices `r_a` of the regular 24-cell (`D₄` root system), each vertex has eight equilateral-triangle neighbors (`r_a · r_b = 1`) with adjacency matrix `A_24` and graph Laplacian `L_24 = 8 I_24 − A_24`. Gate `TJH-3` benchmarks three-generation indefinite Schur elimination on the `W(F₄)`-covariant 1-star shifted graph Laplacian

```text
H = L_24 − 4 I_24 = 4 I_24 − A_24
```

This matrix is a 1-star shifted graph Laplacian toy operator with `(1, 4, 19)` inertia, NOT a derived multi-cell 4D simplicial Regge Hessian RG flow. Its exact integer spectrum consists of one negative uniform eigenvalue `−4` on `e = (1, ..., 1)`, four zero eigenvalues on the mutually orthogonal coordinate vectors `J_μ = (r_{a, μ})` (`Jᵀ J = 12 I_4`, `eᵀ J = 0`), and nineteen strictly positive eigenvalues `{+4 (×9), +6 (×8), +8 (×2)}`.

The 24 vertices of the 24-cell partition into three disjoint 16-cells `C_0`, `C_1`, and `C_2` of eight vertices each, grouped by coordinate-pair support `{(0,1),(2,3)}`, `{(0,2),(1,3)}`, and `{(0,3),(1,2)}`. Every 16-cell is an exact independent set of `A_24`, so `H` restricted to each 16-cell equals `4 I_8 ≻ 0` (`thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`).

Coupling a positive-definite auxiliary operator `H_mat = m² I_24 + L_24` (`m² = 2`) through an orthogonal projector coupling `K_gm = P_⊥ (I + 0.1 A_24) P_⊥` obeying `K_gmᵀ J_μ = 0` shifts the operator to `H_eff(g) = H − g² K_gm H_mat⁻¹ K_gmᵀ`. On the nine `+4` modes (`λ(H) = 4`, `λ(H_mat) = 10`, `λ(K_gm) = 1`), the exact analytical stability ceiling is `g_crit = √40 ≈ 6.325`. At subcritical `g = 0.45`, applying a local block-Hadamard transform on `C_0` and `C_1` (`Q = Q_8 ⊕ Q_8 ⊕ I_8`, orthogonality error `< 10⁻¹³`) executes three sequential Schur-complement eliminations `24 → 16 → 10 → 6`.

| Elimination Step | Active DOFs | Fine Block `λ_min(D_k)` | Coarse Inertia `(n_−, n_0, n_+)` | Coordinate Zero-Mode Residual |
| --- | --- | --- | --- | --- |
| Shifted Laplacian + rank update (`g = 0.45`) | `24` | `n/a` | `(1, 4, 19)` | `< 4.25 × 10⁻¹⁵` |
| Step 1 (eliminate `C_2`) | `16` | `3.887` (SPD) | `(1, 4, 11)` | `< 4.25 × 10⁻¹⁵` |
| Step 2 (eliminate 6 fine in `C_1`) | `10` | `2.995` (SPD) | `(1, 4, 5)` | `< 4.25 × 10⁻¹⁵` |
| Step 3 (eliminate 4 fine in `C_0/C_1`) | `6` | `2.995` (SPD) | `(1, 4, 1)` (`−8.902`, `0⁴`, `+7.995`) | `4.25 × 10⁻¹⁵` |

Because every eliminated fine block is strictly positive definite, Haynsworth inertia additivity preserves the single negative mode and all four zero modes at every step (`thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`). Sequential three-step elimination matches direct one-step joint elimination (`24 → 6`) to `‖S_3 − S_direct‖_F = 1.33 × 10⁻¹⁵`. Raising the coupling to supercritical `g = 7.0 > √40` flips all nine `+4` modes negative (`n_− = 10`).

## Six-Qubit Toy Scrambling Page and Petz Register with Ideal Memoryless Sink

Gate `TJH-4` runs a 6-qubit toy unitary scrambling register (`dim = 64`, plus a 1-qubit reference register `R` giving `dim = 128` when tracking an injected 1-qubit diary `M`) emitting one qubit per step into an ideal memoryless sink (each emitted qubit stops interacting with the remaining register, with zero reflection back). Separately and independently, `TJH-4` verifies the exact `{3,4,3,4}` Cartier-Foata shell capacities `N_0 = 1`, `N_1 = 18`, `N_2 = 330`, `N_3 = 6034`, `N_4 = 110298`, and `N_D ≥ 18^D` from `Vibe.CuspGrowth` as an uncoupled bath-capacity reference. This finite-register benchmark is NOT a dynamical 1+1D JT/dilaton simulation coupled to `{3,4,3,4}`.

Across emission steps `k = 0 to 6`, exact bipartite spectral evaluation produces a unitary Page curve and a post-Page mutual-information jump.

| Step `k` | Toy Register `S_Rad(k)` (nats) | Page Tent (`min(k, 6−k) ln 2`) | Regime | Diary Mutual Info `I(R : Rad_k)` (nats) |
| --- | --- | --- | --- | --- |
| `0` | `0.000` | `0.000` | Initial | `0.000` |
| `1` | `0.680` | `0.693` | Pre-Page | `0.019` |
| `2` | `1.294` | `1.386` | Pre-Page | `0.169` |
| `3` (Page time) | `1.511` | `2.079` (Haar Page `1.589`) | Crossover (`2 k = 6`) | `0.667` |
| `4` | `1.286` | `1.386` | Post-Page | `1.194` |
| `5` | `0.677` | `0.693` | Post-Page | `1.349` |
| `6` | `0.000` | `0.000` (Hawking gap `4.159`) | Complete emission | `1.386` (`2 ln 2`) |

At step `k = 5` (five of six qubits emitted into the ideal memoryless sink, one qubit remaining), Gate `TJH-5` extracts the exact two-Kraus channel `𝒩_5 : ℂ^{2×2} → ℂ^{32×32}` (`‖K_0† K_0 + K_1† K_1 − I_2‖ < 10⁻¹³`) and executes the explicit JRSWW rotated-Petz recovery map `ℛ_{τ, 𝒩}^{(t)}(Y) = τ^{(1+it)/2} 𝒩†(σ^{−(1+it)/2} Y σ^{−(1−it)/2}) τ^{(1−it)/2}` with reference `τ = I_2 / 2` and `σ = 𝒩_5(τ)`.

| Channel or Control | Recovery or Recurrence Observable | Measured Result |
| --- | --- | --- |
| 6-qubit scrambling register + ideal sink, Petz (`t = 0.0`) | Entanglement fidelity `F_ent`, `|+⟩` fidelity, fixed-point error | `F_ent = 0.9815`, `F(|+⟩) = 0.9841`, `fpErr = 2.55 × 10⁻¹⁴` |
| 6-qubit scrambling register + ideal sink, rotated Petz (`t = 0.5`) | Entanglement fidelity `F_ent`, `|+⟩` fidelity, JRSWW bound | `F_ent = 0.9769`, `F(|+⟩) = 0.9802`, `ΔD = 0.0313 ≥ 0.0205` |
| Negative Control A (non-scrambling integrable `ZZ` chain) | Late-sink Petz entanglement fidelity `F_ent` at `k = 5` | `F_ent = 0.2500` (exact maximally mixed failure) |
| Negative Control B (closed reflecting finite box, `t = 0..24`) | Radiation entropy drop and sign reversals | Max drop `0.1903` nats across `11` recurrence reversals |

Both scrambling inside the register and memoryless outward emission are required for recovery without recurrence. Removing scrambling collapses late-sink Petz decoding to the `0.25` noise floor, and replacing the memoryless sink with a closed reflecting box induces repeated entropy recurrence.

## Proved Results and Open Boundaries

The table below separates exact proved and verified results from open physical walls that remain outside this scope.

| Item | Status | Exact Result or Open Boundary |
| --- | --- | --- |
| Purely algebraic ten-frame `D₄` reconstruction and Bianchi | Proved and tested (Tier A) | `det(M) = −2460375 / 512`, recon error `1.55 × 10⁻¹⁵`, `max ‖k^μ T_μν‖ = 3.15 × 10⁻¹⁶`, 9-null rank `9` (conditional on `B-41` and local modularity) |
| Commuting-basis modular first law (Lean) and toy 6-qutrit BKM test (TS) | Proved and tested (Tier A) | Exact diagonal `O(ε²)` sandwich in Lean, toy 6-qutrit non-commuting BKM slope `1.9994`, match `2.78 × 10⁻⁵` |
| 1-star shifted-Laplacian (`4 I_24 − A_24`) Schur elimination (`24 → 16 → 10 → 6`) | Proved and tested (Tier A) | Exact `(1,4,19) → (1,4,11) → (1,4,5) → (1,4,1)`, semigroup error `1.33 × 10⁻¹⁵`, stability ceiling `g_crit = √40` |
| 6-qubit toy scrambling ideal-sink Page curve and rotated-Petz | Tested (Tier A) | Page return `0.000`, Petz `F_ent = 0.9815` (`t = 0`) / `0.9769` (`t = 0.5`), both controls separated, uncoupled `N_D ≥ 18^D` check |
| Negative-control mutation audit | Verified (`8/8` killed) | Dropping frame 10, flipping trace/KL/diagonal/coupling/threshold/Hawking/integrability all fail closed |
| `B-41` boost covariance and local geometric `K_A = ∫ T_00` | Open (Tier C) | Toy 3-qutrit clusters retain `81.67%` 3-body nonlocal modular weight (`O(1)` deviation), and discrete lattice boost covariance is unproved |
| 4D simplicial Regge Hessian RG and continuum UV gravity | Open (Tier C) | 1-star shifted graph Laplacian `4 I_24 − A_24` is not a derived multi-cell 4D simplicial Regge Hessian RG |
| Full 3+1D dynamical black-hole collapse coupled to `{3,4,3,4}` | Open (Tier C) | The 6-qubit ideal-sink register is a finite toy benchmark, not dynamical 1+1D JT/dilaton or 3+1D bare-`U` collapse |
