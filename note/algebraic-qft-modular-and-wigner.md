# Algebraic Quantum Field Theory and Modular Localization

Relativistic quantum field theory connects microscopic local causality to macroscopic thermal, scattering, and symmetry structure through six tightly linked pillars. Local nets of observables enforce Einstein microcausality and time-slice determinism. The GNS construction and Tomita-Takesaki modular theory tie positive states to Hilbert-space representations, KMS thermal periodicity, finite-dimensional full-rank bipartite cyclicity and separating equivalence, and the UV entropy divergence scaling separating Type I lattice factors from continuum Type III₁ factors. Wigner little groups classify massive and massless single-particle representations and lock spin to statistics. Closed-time-path Schwinger-Keldysh contours and Gross-Pitaevskii Bose-Einstein condensates govern real-time nonequilibrium response and collective superfluid modes. Weighted Gelfand triples and spectral Møller wave isometries formalize generalized eigenstates and finite-dimensional unitary scattering completeness.

All exact algebraic, operator, and analytic theorems below are formalized in `code/proof/Vibe/AlgebraicQFTModularAndWigner.lean`. All live numerical nets, Peschel modular Hamiltonians, Berezin Grassmann integrals, exact Bogoliubov-squeezed Schwinger-Keldysh quenches, split-step Gross-Pitaevskii evolutions, separable-potential Lippmann-Schwinger bound-state pole and spectral scattering checks, and eight live perturbed-computation negative-control mutants are reproduced deterministically by `test/verify/algebraic-qft-modular-and-wigner.ts`.

## Local Causal Nets and GNS Representations

On a discrete causal graph with metric `dist` and a unitary quantum cellular automaton step `U` obeying a 1-hop light-cone bound (`c = 1`), single-site algebras propagate under recursive Heisenberg evolution `A(t, x) = (Uᴴ)^t A_0 U^t` into a local net `𝒪 ↦ 𝒜(𝒪)` of `*-subalgebras` inside `M_d(ℂ)`. The theorem `thm_aqft_haag_kastler_net_and_gns_construction` proves three Haag-Kastler axioms unconditionally for every such causal QCA together with a concrete non-vacuous 2-site `SWAP` QCA witness:

```text
Isotony:            𝒪₁ ⊆ 𝒪₂  ⇒  𝒜(𝒪₁) ⊆ 𝒜(𝒪₂)
Microcausality:     |t₁ − t₂| < dist(x₁, x₂)  ⇒  [A, B] = 0
Time-slice axiom:   𝒜(D(Σ)) = 𝒜({0} × Σ)
```

For any finite-dimensional positive linear functional `ω_W(A) = Tr((W Wᴴ) A)` on `M_d(ℂ)`, the same theorem proves exact positivity `ω_W(Aᴴ A) = ‖A W‖_F² ≥ 0`, complex Cauchy-Schwarz `|ω_W(Aᴴ B)|² ≤ ω_W(Aᴴ A) ω_W(Bᴴ B)`, left-ideal closure of the null space `N_ω = {A : A W = 0}`, well-definedness of the `*-representation` `π_ω(A)[B] = [A B]`, and cyclic state reproduction `⟨[1], π_ω(A)[1]⟩ = ω_W(A)`.

In live numerical verification (`AQFT-G1`), a 5-qubit split-step QCA (`dim = 32`) paired with a 128-site 4D `D₄` periodic lattice (`24` nearest neighbors per site) exhibits spacelike commutator `‖[A(1, 0), B(0, 2)]‖_F = 4.5 × 10⁻¹⁶` against timelike commutator `4.19` once the causal cone reaches site `2`. On a rank-3 non-diagonal density matrix `ρ = W Wᴴ` in `M_4(ℂ)`, the explicit 12-dimensional GNS quotient representation reproduces `Tr(ρ A)` to `2.8 × 10⁻¹⁶`. On a 3D free massive scalar lattice (`L = 8`), the Wightman 2-point function satisfies equal-time spacelike locality (`< 10⁻¹³`) and strict Gram positivity (`λ_min = 0.1843 > 0`). On a bipartite `4 × 4` Hilbert space, applying all 16 local left operators to a full-rank thermal purification yields exact finite-dimensional full-rank bipartite cyclicity and separating rank `16 / 16` (`ker = 0`), whereas a product state `|0⟩ ⊗ |0⟩` collapses to rank `4 / 16` (`ker = 12`).

## Tomita-Takesaki Modularity and the Type Boundary

For any full-rank diagonal density spectrum `p_i > 0` (`∑ p_i = 1`) with GNS purification `Ω_ρ = diag(√p_i)`, the Tomita-Takesaki modular operator `Δ(Ψ)_{ij} = (p_i / p_j) Ψ_{ij}`, antiunitary modular conjugation `J(Ψ) = Ψᴴ`, and modular automorphism group `σ_t(A) = ρ^{i t} A ρ^{-i t}` satisfy exact involution `J² = I`, inversion `J Δ J = Δ⁻¹`, Tomita polar decomposition `J Δ^{1/2} (A Ω_ρ) = Aᴴ Ω_ρ`, and exact KMS periodicity:

```text
Tr(ρ A σ_{-i}(B)) = Tr(ρ B A)
```

The theorem `thm_aqft_tomita_takesaki_kms_and_type_boundary` proves all of these identities, establishes finite-dimensional full-rank bipartite cyclicity and separating equivalence (cyclicity ↔ separating ↔ full rank `∀ i, p_i > 0`), proves the Type I finite-entropy ceiling `S(p) = −∑ p_i ln p_i ≤ ln d`, and proves unbounded UV entropy divergence scaling for both 1+1D logarithmic entanglement `(c / 3) ln(L / ε)` and 3+1D area-law entanglement `α A / ε²` as the UV cutoff `ε → 0⁺` (leaving continuum Type III₁ factor construction open in Tier C).

In live Peschel correlation-matrix calculations (`AQFT-G2`), a 1+1D free massless lattice Dirac fermion on intervals `L = 16, 32, 48, 64` satisfies exact commutation `[K_BW, C_A] = 1.9 × 10⁻¹⁴` with the local Bisognano-Wichmann Rindler Hamiltonian `K_BW = 2 π ∫ (x (L − x) / L) T_{00}(x) dx`, matching the exact Peschel modular spectrum with ratio `K_A / K_BW = 1.0020`, `R² = 0.999999`, and central charge `c_eff = 1.0001`. A 1+1D light lattice scalar (`m = 0.05`) reproduces the linear near-cut kinetic ramp (`slope = 5.6682`, `R² = 0.994193`), and a 3+1D `D₄` spatial-slice free scalar (`m = 0.5`) exhibits transverse area-law scaling `S(12) / S(6) = 3.777` (approaching `4.0` as `L_⊥ / ξ` grows), while exact `4 × 4` KMS periodicity holds to `2.4 × 10⁻¹⁶`. This free-field Bisognano-Wichmann locality stands in explicit contrast to strongly interacting 6-qutrit clusters on `vibe` substrates, where dynamical modular Hamiltonians carry `81.67%` 3-body nonlocal weight.

## Wigner Little Groups and Free Spin Statistics

Under the Minkowski metric `η = diag(1, −1, −1, −1)`, the theorem `thm_aqft_wigner_little_groups_and_spin_statistics` proves both Wigner little-group classifications and the free-field 3+1D spin-statistics algebraic obstructions:

1. Every Lorentz matrix `Λ` (`Λᵀ η Λ = η`) stabilizing the massive rest 4-momentum `p_m = (m, 0, 0, 0)` (`m > 0`) satisfies `Λ_{00} = 1`, `Λ_{i0} = Λ_{0i} = 0`, spatial orthogonality `Rᵀ R = I₃`, and `det Λ = det R`, restricting the proper orthochronous stabilizer to `SO(3)` (double cover `SU(2)`, spin `j ∈ (1/2) ℕ`).
2. Every element of the Lorentz Lie algebra `so(3,1)` annihilating the null 4-momentum `p_0 = (E, 0, 0, E)` (`E > 0`) lies in `span{J_3, T_1, T_2}` where `T_1 = K_1 + J_2` and `T_2 = K_2 − J_1`, obeying the exact Euclidean little-group algebra `[T_1, T_2] = 0`, `[J_3, T_1] = T_2`, `[J_3, T_2] = −T_1` (`iso(2)`).
3. For a spin-0 scalar field over any symmetric momentum set (`k ↦ −k`), the equal-time spacelike commutator kernel vanishes identically while, under the IR hypothesis `∀ k ∈ S, cos(k · r) > 0` (`|k · r| < π/2`), the anticommutator kernel stays strictly positive (`Re > 0`), breaking microcausality. For a spin-1/2 Dirac field, imposing bosonic commutators leaves `H = ω (n_b − n_d)` unbounded below, while fermionic anticommutators restore nonnegative energy `H = ω (n_b + n_d) ≥ 0` with an explicit `2 × 2` CAR matrix witness.

In live numerical verification (`AQFT-G3`), exponential `SO(3)` and `ISO(2)` Lorentz group elements preserve `η` and their reference 4-momenta to `9.4 × 10⁻¹⁶`. On a `10³` 3D momentum grid, the spin-0 equal-time spacelike commutator is `1.9 × 10⁻¹⁷` against an anticommutator violation of `0.0505`. Single-mode Dirac quantization yields `E_min = 0` under anticommutators versus `−26.0` (unbounded below) under truncated bosonic commutators. Explicit exterior-algebra Berezin integration reproduces both a `6 × 6` skew-symmetric Pfaffian (`|Pf(A)² − det(A)| = 8.9 × 10⁻¹⁶`) and a complex `3 × 3` fermion determinant (`err = 5.0 × 10⁻¹⁶`).

## Schwinger-Keldysh Contours and Gross-Pitaevskii Condensates

For closed-time-path contour Green's functions `(G^T, G^<, G^>, G^{T̄})`, the theorem `thm_aqft_schwinger_keldysh_and_gross_pitaevskii` proves the exact contour identity `G^T + G^{T̄} = G^< + G^>`, exact Larkin-Ovchinnikov Keldysh rotation `S_K (G_contour τ_3) S_K = [[G^R, G^K], [0, G^A]]` (`S_K² = I₂`), and the exact bosonic KMS fluctuation-dissipation theorem `1 + n_B(β, ω) = exp(β ω) n_B(β, ω)` (`G^>(ω) / G^<(ω) = exp(β ω)`). The same theorem proves global `U(1)` phase invariance of discrete Gross-Pitaevskii particle number `N[ψ]` and energy `E[ψ]` together with the exact Bogoliubov quasiparticle dispersion:

```text
ω_B(k) = √((k² / (2 m)) (k² / (2 m) + 2 g n_0)) = √(c_s² k² + (k² / (2 m))²),    c_s = √(g n_0 / m)
```

together with unconditional infrared sound-speed bounds `0 < ω_B(k) / k − c_s < k² / (8 m² c_s)` and ultraviolet free-particle bounds `0 < ω_B(k) − k² / (2 m) < g n_0`.

In live real-time quenches (`AQFT-G4`) on both a 32-site periodic flat `D₄` box and a 73-site non-amenable 24-cell branching surrogate (`48 / 73 = 65.8%` outer boundary sites, modeling outward expansion rather than a full 2-shell `{3,4,3,4}` Coxeter ball which has 15 outward edges per shell-1 vertex), the exact Bogoliubov-squeezed post-quench correlators `G^>(t, t')` and `G^<(t, t')` exhibit live non-stationarity (`max |G^K(t, t) − G^K(0, 0)| = 0.0841`), retarded causality `G^R(t < t') = 0` holds identically, contour and Keldysh rotation identities hold to `7.9 × 10⁻¹⁷`, and equilibrium KMS/FDT ratios match `exp(β ω)` to `1.4 × 10⁻¹⁴`. On the 73-site non-amenable 24-cell branching surrogate, a central excitation leaks `13.0%` time-averaged weight onto the outer boundary shell, illustrating the open `B-22` boundary between local Gibbs equilibration and ballistic boundary escape on non-amenable hyperbolic balls.

In live split-step Fourier Gross-Pitaevskii simulations (`AQFT-G5`, `N = 128`), a smooth wavepacket conserves particle number to `ΔN / N = 1.1 × 10⁻¹⁴` and energy to `ΔE / E = 1.1 × 10⁻¹¹`. A stationary dark-soliton pair drifts by only `1.32 × 10⁻⁶` over `200` steps. Small-perturbation Bogoliubov frequencies extracted from live nonlinear evolution match `ω_B(k)` to `3.70 × 10⁻⁷` across six modes spanning infrared phonons to ultraviolet particles, while flipping `g → −1` triggers modulational instability (`AQFT-M7`).

## Rigged Hilbert Spaces and Asymptotic Completeness

On polynomial-weighted sequence spaces `Φ_s ⊂ ℓ² ⊂ Φ_{-s}` with weights `(1 + n)^s`, the theorem `thm_aqft_gelfand_triple_and_asymptotic_completeness` proves monotone norm ordering `‖x‖_{-s}² ≤ ‖x‖_0² ≤ ‖x‖_s²`, continuous dual pairing `|⟨f, x⟩|² ≤ ‖f‖_{-s}² ‖x‖_s²`, and exact membership separation for the generalized plane wave `e_n = 1`, whose truncated `ℓ²` norm squared grows as `M` while its dual norm squared `‖e‖_{-1}²` stays strictly below `2` for every `M`. For finite-dimensional Møller wave isometries `Ω_±` with matching scattering projectors `Ω_+ Ω_+ᴴ = Ω_- Ω_-ᴴ`, the theorem proves exact range equality `ran(Ω_+) = ran(Ω_-)`, exact `S`-matrix unitarity (`S = Ω_+ᴴ Ω_-`), exact orthogonal bound-state decomposition `ℋ = ℋ_scatt ⊕ ℋ_bd` (`P_bd Ω_± = 0`), exact energy conservation `[S, H_0] = 0` from intertwining `H Ω_± = Ω_± H_0`, and a concrete 2-channel plus 1-bound-state witness.

In live numerical checks (`AQFT-G6`), the generalized cosine eigenstate `cos(0.7 n)` grows to `‖e‖_{ℓ²}² = 512.4` at `M = 1024` while remaining bounded in `Φ_{-1}` at `1.2932 < 2`, with dual pairing against `e^{-n/8}` converging to `7.4 × 10⁻¹⁵`. On a 32-site 1D tight-binding chain perturbed by an attractive rank-1 separable potential (`λ = 2.5`), exact diagonalization isolates one bound state at `E_bd = −3.7857` below the `[-2, 2]` band, matching the live rank-1 Lippmann-Schwinger bound-state pole equation `1 + λ ⟨χ | (E_bd − H_0)^{-1} | χ⟩ = 0` to `6.0 × 10⁻¹⁵`, alongside 31 continuum scattering states whose spectral phase-shift representation `Ω_±` on `ℋ_scatt = ℋ_bd^⊥` verifies unitarity, range equality, bound-state orthogonality, and completeness to `5.3 × 10⁻¹⁴` (leaving continuum Haag-Ruelle asymptotic completeness open in Tier C).

## Coverage Ledger and Open Boundaries

All 14 target items and eight live perturbed-computation mutants (`AQFT-M1..M8`, `8 / 8` killed under the exact positive gate predicates, well within the `5 s` wall-time and `256 MB` RSS budgets) are audited below.

| Inventory Items | Component | Tier | Verified Result or Open Boundary |
| --- | --- | --- | --- |
| `3.22`, `17.13`, `17.14`, `17.18`, `18.18` | Haag-Kastler net, GNS, Wightman, bipartite cyclicity | Tier A/B | `thm_aqft_haag_kastler_net_and_gns_construction`, 128-site `D₄` net + 5q QCA (`4.5 × 10⁻¹⁶`), GNS `dim = 12` (`2.8 × 10⁻¹⁶`), bipartite rank `16 / 16` vs product `4 / 16` |
| `3.23`, `17.19` | Tomita-Takesaki KMS, Bisognano-Wichmann, UV entropy divergence scaling | Tier A/B | `thm_aqft_tomita_takesaki_kms_and_type_boundary`, 1+1D fermion `K_A / K_BW = 1.0020` (`R² = 0.999999`), 3+1D `D₄` area ratio `3.777`, KMS `2.4 × 10⁻¹⁶` |
| `4.20`, `8.10`, `17.10` | Wigner `SO(3)`/`ISO(2)`, 3+1D spin-statistics, Berezin | Tier A/B | `thm_aqft_wigner_little_groups_and_spin_statistics`, little groups `9.4 × 10⁻¹⁶`, scalar comm `1.9 × 10⁻¹⁷` vs anticomm `0.0505`, `Pf(A)² − det(A) = 8.9 × 10⁻¹⁶` |
| `5.20`, `8.23` | Schwinger-Keldysh contours and Gross-Pitaevskii BEC | Tier A/B | `thm_aqft_schwinger_keldysh_and_gross_pitaevskii`, `G^R(t < t') = 0`, Bogoliubov `|Δ G^K| = 0.0841`, KMS/FDT `1.4 × 10⁻¹⁴`, GP `ΔN / N = 1.1 × 10⁻¹⁴`, Bogoliubov `3.70 × 10⁻⁷` |
| `3.4`, `17.16` | Rigged Hilbert space, LS bound pole, and spectral `Ω_±` | Tier A/B | `thm_aqft_gelfand_triple_and_asymptotic_completeness`, `‖e‖_{-1}² = 1.2932 < 2`, `E_bd = −3.7857` (LS pole err `6.0 × 10⁻¹⁵`), spectral `Ω_±` err `5.3 × 10⁻¹⁴` |
| `17.13`, `17.14`, `18.18` | Continuum interacting 3+1D Wightman/Haag-Kastler QFT | Tier C (open) | Non-perturbative construction of interacting continuum 3+1D Minkowski QFT remains open beyond finite-cutoff lattice nets |
| `3.23`, `17.19` | Continuum Type III₁ factor and interacting modularity | Tier C (open) | Continuum Type III₁ factor construction requires removing the UV cutoff, and interacting 6-qutrit clusters retain `81.67%` 3-body nonlocal modular weight |
| `17.16` | Continuum Haag-Ruelle asymptotic completeness | Tier C (open) | Continuum interacting Haag-Ruelle scattering completeness remains open beyond finite-dimensional spectral phase-shift wave isometries `Ω_±` |
| `8.23` (`B-22`) | Non-amenable many-body thermalization on `{3,4,3,4}` | Tier C (open) | The 73-site non-amenable 24-cell branching surrogate exhibits `13.0%` outer-shell ballistic leakage, and autonomous closed-box Gibbs equilibration on full `{3,4,3,4}` balls remains open |
