# Linearized Tensor Jacobson Gravity and Hyperbolic Bath Recovery

Extending finite-port entanglement equilibrium from the single Hamiltonian constraint `G_00 = 8 π G_eff δT_00` to full linearized 4D gravity requires closing four independent mathematical steps. First, scalar equilibrium across one rest frame fixes only a single projection of the Einstein tensor, so determining all ten symmetric components `G_μν = 8 π G_eff T_μν` requires an invertible set of ten observer frames together with contracted Bianchi conservation `∇^μ T_μν = 0`. Second, the thermodynamic first law `δS_A = 2 π δ⟨K_A⟩` must be tested microscopically on finite multi-qutrit `BareBeat` clusters, separating exact operator identities from the non-thermal breakdown of local geometric modular Hamiltonians. Third, discrete 4D Einstein-Hilbert Regge Hessians carry an indefinite signature with one negative conformal mode and four diffeomorphism zero modes, so multi-generation renormalization must preserve that exact inertia under coupled matter backreaction. Fourth, black-hole evaporation must be coupled directly into an expanding `{3,4,3,4}` hyperbolic radiation bath (`N_D ≥ 18^D`) to verify whether unitary Page-curve return, Quantum Extremal Surface (QES) island switching, and explicit rotated-Petz diary recovery survive without finite-box Poincaré recurrence.

All numerical checks, spectral decompositions, unitary lattice evolutions, and eight fail-closed negative-control mutants run deterministically in `test/verify/tensor-jacobson-and-hyperbolic-bath.ts`. All six exact algebraic, spectral, combinatorial, and operator theorems are formalized in `code/proof/Vibe/TensorJacobsonAndHyperbolicBath.lean`, bridging directly to `Vibe.ObserverPatchReggeEquilibrium`, `Vibe.Base.D4Roots`, and `Vibe.CuspGrowth`.

## Ten-Frame Tensor Reconstruction and Contracted Bianchi Conservation

In [observer-patch-regge-equilibrium.md](observer-patch-regge-equilibrium.md), fixed-volume geodesic 3-ball equilibrium on a single rest slice with unit 4-velocity `u = (1, 0, 0, 0)` establishes `G_μν u^μ u^ν = 8 π G_eff T_μν u^μ u^ν` with `G_eff = a² / (4 σ̃ s_link)`. A symmetric `4 × 4` tensor has ten independent components `(S_00, S_11, S_22, S_33, S_01, S_02, S_03, S_12, S_13, S_23)`. Evaluating the quadratic contraction `S_μν u^μ u^ν` across ten explicit `D₄`-adapted unit future-directed timelike observer 4-velocities over `ℚ` determines every component uniquely.

```text
u^(0) = (1, 0, 0, 0)                                     (γ = 1, rest frame)
u^(1..3) = (5/4, 3/4, 0, 0), (5/4, 0, 3/4, 0), ...       (γ = 5/4, positive axial boosts)
u^(4..6) = (5/4, −3/4, 0, 0), (5/4, 0, −3/4, 0), ...     (γ = 5/4, negative axial boosts)
u^(7..9) = (3, 2, 2, 0), (3, 2, 0, 2), (3, 0, 2, 2)      (γ = 3 = cosh η₀, spatial D₃ root boosts)
```

Every vector satisfies `u_0² − u_1² − u_2² − u_3² = 1` with `u_0 > 0`. The three spatial root boosts carry exact Lorentz factor `γ = 3 = cosh η₀`, matching the `{3,4,3,4}` cell-center hop hyperbolic distance while aligning their spatial components along the three spatial `D₃ ⊂ D₄` root directions. Assembling the ten symmetric outer-product rows into the `10 × 10` rational frame matrix `M` gives exact determinant `det(M) = −2460375 / 512 = −4805.419922 ≠ 0` and an exact rational inverse `M⁻¹` satisfying `(16 M)(360 M⁻¹) = 5760 I_10` (`‖M M⁻¹ − I_10‖_F = 2.82 × 10⁻¹⁵`).

Because `M` is invertible, imposing finite-port Jacobson equilibrium `δS_UV(u^(a)) + δS_matter(u^(a)) = 0` across these ten causal-diamond frames forces `G_μν = 8 π G_eff T_μν` across all ten components identically (`thm_tjh_ten_frame_tensor_reconstruction` and `thm_tjh_finite_port_ten_frame_einstein_bridge`). Across generic non-diagonal ten-component metric perturbations `h_μν(k)` and three non-collinear 4-momenta `k`, inverting `M` reconstructs all ten components of `G_μν` to `1.55 × 10⁻¹⁵`.

Replacing the ten timelike diamonds with nine `D₄`-adapted rational null rays `(1, ±1, 0, 0)`, `(1, 0, ±1, 0)`, `(1, 0, 0, ±1)`, `(3, 2, 2, 1)`, `(3, 2, 1, 2)`, and `(3, 1, 2, 2)` produces a Gram matrix of exact rank `9` with smallest eigenvalue `−8.65 × 10⁻¹⁵`. Every null ray obeys `η_μν k^μ k^ν = 0`, leaving the one-dimensional cosmological-constant subspace `Λ η_μν` undetermined.

In momentum space with Minkowski signature `η = diag(−1, 1, 1, 1)`, the linearized 4D Einstein tensor is

```text
2 G_μν(h, k) = k_μ (k · h)_ν + k_ν (k · h)_μ − k² h_μν − k_μ k_ν h − η_μν (k^α k^β h_αβ − k² h)
```

Direct algebraic contraction proves `k^μ G_μν(h, k) = 0` identically for every 4-momentum `k` and every symmetric perturbation `h` (`thm_tjh_linearized_bianchi_and_conservation`). Combining this identity with `G_μν = 8 π G_eff T_μν` forces exact linearized stress-energy conservation `k^μ T_μν = 0` (`max ‖k^μ T_μν‖ = 3.15 × 10⁻¹⁶`), and combining it with the unimodular null-ray relation `G_μν + Λ η_μν = 8 π G_eff T_μν` plus `k^μ T_μν = 0` forces `k_ν Λ = 0`.

## Microscopic Modular First Law on Finite `BareBeat` Clusters

For any positive finite-dimensional density matrix `ρ_A` with modular Hamiltonian `K_A = −(1 / (2 π)) ln ρ_A` and any perturbed density matrix `ρ_A(ε) = ρ_A + ε δρ_A` with `Tr(δρ_A) = 0`, the von Neumann entropy variation `δS_A(ε) = S(ρ_A(ε)) − S(ρ_A)` satisfies the exact operator identity

```text
2 π δ⟨K_A⟩ − δS_A(ε) = D(ρ_A(ε) ‖ ρ_A) ≥ 0
```

Here `D(ρ ‖ σ) = Tr(ρ (ln ρ − ln σ))` is the quantum relative entropy. Using `ln x ≤ x − 1`, `thm_tjh_microscopic_modular_first_law_and_relative_entropy` proves the exact two-sided `O(ε²)` sandwich `0 ≤ 2 π δ⟨K_A⟩ − δS_A(q + ε δ, q) ≤ ε² ∑_i δ_i² / q_i` for arbitrary positive spectra `q` and traceless perturbations `δ`.

To test both the exact operator first law and its physical limits on a live discrete substrate, Gate TJH-2 evolves a 6-qutrit `BareBeat` cluster (`d = 3`, total Hilbert dimension `3⁶ = 729`) across six beats of local `ζ₉` nearest-neighbor unitary gates. Taking the small diamond subsystem `A = {0, 1}` (`dim = 9`, complement bath `B = {2, 3, 4, 5}`, `dim = 81`) yields a full-rank reduced density matrix `ρ_{01}` with `S(ρ_{01}) = 2.108176` nats and minimum eigenvalue `λ_min = 4.90 × 10⁻²`. Sweeping a physical one-beat state perturbation `δρ = σ_{01} − ρ_{01}` across `ε ∈ {10⁻⁴, 10⁻³, 10⁻², 10⁻¹}` confirms exact Klein positivity and exact quadratic Bogoliubov-Kubo-Mori (BKM) Fisher scaling.

| Perturbation Amplitude `ε` | Exact Relative Entropy `D(ρ + ε δρ ‖ ρ)` | Scaling Diagnostic |
| --- | --- | --- |
| `10⁻⁴` | `2.02 × 10⁻⁹` | BKM match rel error `2.78 × 10⁻⁵`, first-law rel residual `1.08 × 10⁻⁴` |
| `10⁻³` | `2.02 × 10⁻⁷` | `100.0×` jump (`O(ε²)`) |
| `10⁻²` | `2.02 × 10⁻⁵` | Log-log slope across `[10⁻⁴, 10⁻²]` equals `1.9994` (exact `2.0`) |
| `10⁻¹` | `1.97 × 10⁻³` | Positive with small cubic `O(ε³)` softening |

The exact microscopic first law `δS_A = 2 π δ⟨K_A⟩ + O(ε²)` holds for the exact operator `K_A = −(1 / (2 π)) ln ρ_A`, whereas Jacobson's gravitational step further assumes that `K_A` is a local geometric integral of `T_00`. Gate TJH-2 tests this locality boundary directly on the 3-qutrit subsystem `A_3 = {0, 1, 2}` (`dim = 27`) by projecting the traceless part of `−ln ρ_{012}` orthogonally onto the 216-dimensional span of all 1-body and 2-body Gell-Mann operators.

| State on 3-Qutrit Subsystem `A_3 = {0, 1, 2}` | 3-Body Nonlocal Weight in `K_A` | First-Order Local-`K` Deviation `|δS − 2π δ⟨K_loc⟩| / |δS|` |
| --- | --- | --- |
| Local Gibbs thermal state `exp(−β H_loc) / Z` | `6.49 × 10⁻¹⁶` | `O(ε) → 0` |
| Dynamically evolved 6-qutrit `BareBeat` cluster | `81.67%` | `1.000000` (persists at `O(1)` as `ε → 0`) |

Generic non-equilibrium `BareBeat` states satisfy the exact microscopic modular first law while violating local geometric modularity at `O(1)`. Local geometric `K_A = ∫ T_00` remains a thermal or vacuum-equilibrium assumption rather than an unconditional identity for arbitrary dynamical states.

## Three-Generation Indefinite 24-Cell Regge Schur RG

On the 24 radial edges connecting an interior vertex `v_0 = 0` to the 24 vertices `r_a` of the regular 24-cell (`D₄` root system), each vertex has eight equilateral-triangle neighbors (`r_a · r_b = 1`) with adjacency matrix `A_24` and graph Laplacian `L_24 = 8 I_24 − A_24`. The `W(F₄)`-covariant discrete Einstein-Hilbert Regge Hessian is

```text
H_EH = L_24 − 4 I_24 = 4 I_24 − A_24
```

Its exact integer spectrum consists of one negative conformal eigenvalue `−4` on the uniform vector `e_conf = (1, ..., 1)`, four zero eigenvalues on the mutually orthogonal vertex-translation Jacobian vectors `J_μ = (r_{a, μ})` (`Jᵀ J = 12 I_4`, `e_confᵀ J = 0`), and nineteen strictly positive transverse-traceless and higher-multipole eigenvalues `{+4 (×9), +6 (×8), +8 (×2)}`. Its exact inertia is `(n_−, n_0, n_+) = (1, 4, 19)`.

The 24 vertices of the 24-cell partition into three disjoint 16-cells `C_0`, `C_1`, and `C_2` of eight vertices each, grouped by coordinate-pair support `{(0,1),(2,3)}`, `{(0,2),(1,3)}`, and `{(0,3),(1,2)}`. Every 16-cell is an exact independent set of `A_24`, so `H_EH` restricted to each 16-cell equals `4 I_8 ≻ 0` (`thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`).

Coupling a positive-definite scalar matter field `H_mat = m² I_24 + L_24` (`m² = 2`) through a diffeomorphism-invariant operator `K_gm = P_⊥ (I + 0.1 A_24) P_⊥` obeying `K_gmᵀ J_μ = 0` shifts the effective gravitational Hessian to `H_eff(g) = H_EH − g² K_gm H_mat⁻¹ K_gmᵀ`. On the nine quadrupole modes (`λ(H_EH) = 4`, `λ(H_mat) = 10`, `λ(K_gm) = 1`), the exact analytical backreaction stability ceiling is `g_crit = √40 ≈ 6.325`. At physical subcritical coupling `g = 0.45`, applying a local block-Hadamard transform on `C_0` and `C_1` (`Q = Q_8 ⊕ Q_8 ⊕ I_8`, orthogonality error `< 10⁻¹³`) executes three sequential Schur-complement RG generations `24 → 16 → 10 → 6`.

| RG Generation | Active DOFs | Fine Block `λ_min(D_k)` | Coarse Inertia `(n_−, n_0, n_+)` | Translation Zero-Mode Residual |
| --- | --- | --- | --- | --- |
| Bare + Matter (`g = 0.45`) | `24` | `n/a` | `(1, 4, 19)` | `< 4.25 × 10⁻¹⁵` |
| Generation 1 (eliminate `C_2`) | `16` | `3.887` (SPD) | `(1, 4, 11)` | `< 4.25 × 10⁻¹⁵` |
| Generation 2 (eliminate 6 fine in `C_1`) | `10` | `2.995` (SPD) | `(1, 4, 5)` | `< 4.25 × 10⁻¹⁵` |
| Generation 3 (eliminate 4 fine in `C_0/C_1`) | `6` | `2.995` (SPD) | `(1, 4, 1)` (`−8.902`, `0⁴`, `+7.995`) | `4.25 × 10⁻¹⁵` |

Because every eliminated fine block is strictly positive definite, Haynsworth inertia additivity preserves the single negative conformal mode and all four translation zero modes at every generation (`thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`). Sequential three-generation elimination matches direct one-step joint elimination (`24 → 6`) to `‖S_3 − S_direct‖_F = 1.33 × 10⁻¹⁵`. Raising the matter coupling to supercritical `g = 7.0 > √40` flips all nine quadrupole modes negative (`n_− = 10`), triggering the physical Jeans backreaction instability.

## Live 1+1D JT/Dilaton Evaporation into a `{3,4,3,4}` Hyperbolic Bath

To model evaporating black-hole radiation without finite-box Poincaré recurrence, Gate TJH-4 couples a live 6-qubit 1+1D unitary scrambling black-hole register (`dim = 64`, plus a 1-qubit reference register `R` giving `dim = 128` when tracking an injected interior diary `M`) directly into expanding outgoing shells of the `{3,4,3,4}` hyperbolic honeycomb. Using the exact Cartier-Foata transfer matrix of `Vibe.CuspGrowth`, the hyperbolic bath shell capacities satisfy `N_0 = 1`, `N_1 = 18`, `N_2 = 330`, `N_3 = 6034`, `N_4 = 110298`, and `N_D ≥ 18^D` unconditionally for all depths `D` (`thm_tjh_hyperbolic_bath_page_bound_and_petz_floor`). Each emitted quantum enters an orthogonal fresh bath shell with zero reflection back toward the horizon.

Across evaporation steps `k = 0 to 6` (with discrete 1+1D JT/dilaton horizon entropy decreasing as `S_BH(k) = (6 − k) ln 2`), exact bipartite spectral evaluation produces a live unitary Page curve and a sharp post-Page mutual-information transition.

| Step `k` | Pure BH `S_Rad(k)` (nats) | QES Saddle (`min(k, 6−k) ln 2`) | Active QES Island | Diary Mutual Info `I(R : Rad_k)` (nats) |
| --- | --- | --- | --- | --- |
| `0` | `0.000` | `0.000` | Empty | `0.000` |
| `1` | `0.680` | `0.693` | Empty | `0.019` |
| `2` | `1.294` | `1.386` | Empty | `0.169` |
| `3` (Page time) | `1.511` | `2.079` (Haar Page `1.589`) | Crossover (`2 k = 6`) | `0.667` |
| `4` | `1.286` | `1.386` | Non-empty island | `1.194` |
| `5` | `0.677` | `0.693` | Non-empty island | `1.349` |
| `6` | `0.000` | `0.000` (Hawking gap `4.159`) | Complete evaporation | `1.386` (`2 ln 2`) |

At step `k = 5` (five of six qubits emitted into the `{3,4,3,4}` bath, one qubit remaining inside the black hole), Gate TJH-5 extracts the exact two-Kraus evaporation channel `𝒩_5 : ℂ^{2×2} → ℂ^{32×32}` (`‖K_0† K_0 + K_1† K_1 − I_2‖ < 10⁻¹³`) and executes the explicit JRSWW rotated-Petz recovery map `ℛ_{τ, 𝒩}^{(t)}(Y) = τ^{(1+it)/2} 𝒩†(σ^{−(1+it)/2} Y σ^{−(1−it)/2}) τ^{(1−it)/2}` with reference `τ = I_2 / 2` and `σ = 𝒩_5(τ)`.

| Channel or Control | Recovery or Recurrence Observable | Measured Result |
| --- | --- | --- |
| Scrambling BH + `{3,4,3,4}` bath, Petz (`t = 0.0`) | Entanglement fidelity `F_ent`, `|+⟩` fidelity, fixed-point error | `F_ent = 0.9815`, `F(|+⟩) = 0.9841`, `fpErr = 2.55 × 10⁻¹⁴` |
| Scrambling BH + `{3,4,3,4}` bath, rotated Petz (`t = 0.5`) | Entanglement fidelity `F_ent`, `|+⟩` fidelity, JRSWW bound | `F_ent = 0.9769`, `F(|+⟩) = 0.9802`, `ΔD = 0.0313 ≥ 0.0205` |
| Negative Control A (non-scrambling integrable `ZZ` chain) | Late-bath Petz entanglement fidelity `F_ent` at `k = 5` | `F_ent = 0.2500` (exact maximally mixed failure) |
| Negative Control B (closed reflecting finite box, `t = 0..24`) | Radiation entropy drop and sign reversals | Max drop `0.1903` nats across `11` recurrence reversals |

Both scrambling inside the black hole and exponential outward dilution into the `{3,4,3,4}` bath are required for recovery without recurrence. Removing scrambling collapses late-bath Petz decoding to the `0.25` noise floor, and replacing the hyperbolic bath with a closed reflecting box induces repeated entropy recurrence.

## Proved Results and Open Boundaries

The table below separates exact proved and verified results from open physical walls that remain outside this scope.

| Item | Status | Exact Result or Open Boundary |
| --- | --- | --- |
| Ten-frame `D₄` linearized tensor `G_μν = 8 π G_eff T_μν` and Bianchi | Proved and tested (Tier A) | `det(M) = −2460375 / 512`, recon error `1.55 × 10⁻¹⁵`, `max ‖k^μ T_μν‖ = 3.15 × 10⁻¹⁶`, 9-null rank `9` |
| Microscopic modular first law `2 π δ⟨K_A⟩ − δS_A = D ≥ 0` | Proved and tested (Tier A) | Exact two-sided `O(ε²)` sandwich, 6-qutrit `BareBeat` BKM slope `1.9994`, match `2.78 × 10⁻⁵` |
| Three-generation indefinite 24-cell Regge Schur RG (`24 → 16 → 10 → 6`) | Proved and tested (Tier A) | Exact `(1,4,19) → (1,4,11) → (1,4,5) → (1,4,1)`, semigroup error `1.33 × 10⁻¹⁵`, Jeans wall `g_crit = √40` |
| Live 1+1D JT/dilaton + `{3,4,3,4}` bath Page curve and rotated-Petz | Proved and tested (Tier A) | `N_D ≥ 18^D`, Page return `0.000`, Petz `F_ent = 0.9815` (`t = 0`) / `0.9769` (`t = 0.5`), both controls separated |
| Negative-control mutation audit | Verified (`8/8` killed) | Dropping frame 10, flipping trace/KL/Hessian/coupling/Jeans/Hawking/integrability all fail closed |
| Local geometric `K_A = ∫ T_00` for non-thermal `BareBeat` states | Open (Tier C) | Dynamically evolved 3-qutrit `BareBeat` clusters retain `81.67%` 3-body nonlocal modular weight (`O(1)` deviation) |
| Non-perturbative UV-complete 4D nonlinear quantum gravity | Open (Tier C) | Linearized ten-frame Jacobson gravity and finite-star 24-cell Regge RG do not prove continuum UV completeness |
| Full 3+1D dynamical black-hole collapse directly from unmodified bare `U` | Open (Tier C) | The 1+1D JT/dilaton + `{3,4,3,4}` bath simulation is a finite-register lattice model, not 3+1D bare-`U` collapse |
