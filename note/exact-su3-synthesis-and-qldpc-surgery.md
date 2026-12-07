# Exact `ℤ[ζ₉][1/3]` `PU(3)` Gate Synthesis and Constant-Weight `O(1)` 4D qLDPC Lattice Surgery

This dossier documents the algebraic, computational, and formal closure of two concrete fault-tolerant quantum computing problems for native ternary cyclotomic hardware built over `ℤ[ζ₉]` and compact four-dimensional hyperbolic qLDPC memories over `𝔽₃`.

1. **Exact and `O(log₃(1/ε))` Single-Qutrit `PU(3)` Gate Synthesis over `ℤ[ζ₉][1/χ]`:** A constructive least-denominator-exponent (`lde_χ`) exact decomposition algorithm over the totally ramified cyclotomic prime `χ = 1 − ζ₉` (`N(χ) = 3`), paired with a Ross-Selinger-style `ℤ[ζ₉]` grid-rounding and exact norm-equation synthesizer for arbitrary Cartan `R_Z(θ₁, θ₂)` and general `SU(3)` unitaries achieving exact `O(log₃(1/ε))` `T`-count scaling across `ε ∈ {10⁻², 10⁻³, 10⁻⁴, 10⁻⁵, 10⁻⁶}`.
2. **Constant-Weight `O(1)` `𝔽₃` CKBB Homological Bridge Lattice Surgery:** A ternary generalization of Cohen-Kim-Bartlett-Brown homological bridge surgery that replaces `O(w)` extended checks with strict `O(1)` check weights independent of logical weight `w` and bridge depth `L`, verified on compact zero-cusp `M_Davis` (`[[720, 176, 6]]₃`) for both two-logical and three-logical joint Pauli measurements as well as on two merged non-CSS `[[24, 1, 8]]₃` holographic blocks.

## Artifacts

- Machine-checked Lean `4.35.0` formalization: [`code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean`](../code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean) (5 public headline theorems `thm_essq_*`, zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`)
- Pure zero-dependency Rust engine and unit tests: [`code/compute/physics/su3-synthesis-qldpc-surgery-rust/src/main.rs`](../code/compute/physics/su3-synthesis-qldpc-surgery-rust/src/main.rs)
- Full deterministic Rust benchmark output: [`code/compute/physics/su3-synthesis-qldpc-surgery-rust/results-full.json`](../code/compute/physics/su3-synthesis-qldpc-surgery-rust/results-full.json)
- Standalone fail-closed TypeScript verifier: [`test/verify/exact-su3-synthesis-and-qldpc-surgery.ts`](../test/verify/exact-su3-synthesis-and-qldpc-surgery.ts) (7/7 gates, 10/10 live perturbed-computation mutants killed)

## Part 1: Exact `ℤ[ζ₉][1/χ]` `PU(3)` Synthesis and `O(log₃(1/ε))` Scaling

### Algebraic Foundation (`χ = 1 − ζ₉`)

In the ninth cyclotomic ring `ℤ[ζ₉] = ℤ[z]/(z⁶ + z³ + 1)`, the prime `3` is totally ramified above the prime element `χ = 1 − ζ₉`:

- Exact cyclotomic field norm: `N_{ℚ(ζ₉)/ℚ}(1 − ζ₉) = ∏_{gcd(k,9)=1} (1 − ζ₉^k) = Φ₉(1) = 3`.
- Exact cofactor factorization: `3 = χ · (2 + 2 ζ₉ + 2 ζ₉² + ζ₉³ + ζ₉⁴ + ζ₉⁵)`.
- Exact total ramification: `3 = u · χ⁶` and `1 − ω = u₃ · χ³` with explicit inverse units `u, u₃ ∈ ℤ[ζ₉]^×`, and `3 H₃ = (u_H · χ³) · DFT₃` so `lde_χ(H₃) = 3`.
- Constructive divisibility criterion: `χ | x` in `ℤ[ζ₉]` if and only if `c₀ + c₁ + c₂ + c₃ + c₄ + c₅ ≡ 0 (mod 3)`, yielding exact quotient `x / χ` in `O(1)` integer operations.
- Real cyclotomic subfield `𝒪_{K⁺} = ℤ[α]` (`α = ζ₉ + ζ₉⁻¹ = 2 cos(2π/9)`, `α³ − 3α + 1 = 0`, `|χ|² = μ = 2 − α`, `3/μ = (α + 1)²`): narrow class number `1`, so every totally positive unit in `ℤ[α]` is an exact square.

### Exact `lde_χ` Decomposition and the Index-3 Determinant Coset

Left-multiplication by any unitary monomial gate in `{X₃, Z₃, S₃, T₃, T_a}` leaves `χ^k`-divisibility and `lde_χ` invariant. Every step of exact synthesis multiplies on the left by a single layer `H₃ D` that strictly reduces `lde_χ` (`s → s − 1` or `s → s − 2`) until `s = 0`, where the residual matrix is an exact signed permutation with cyclotomic phases.

- Inside the determinant-cube subgroup `⟨H₃, S₃, T₃⟩` (`T₃ = diag(1, ζ₉, ζ₉⁸)`, `det(T₃) = 1`), the 27-layer set `{H₃ Z₃^a S₃^b T₃^c}` achieves **520 / 520** exact projective recoveries (`0` failures, `max_input_lde = 20`, `2837 / 2837` strict `lde_χ` drops, average `T₃`-count compressed from `9.47` input to `5.44` output in `106 ms`).
- Arbitrary exact unit vectors in `(ℤ[ζ₉][1/χ])³` produced by norm equations span all three cosets of `det ∈ ⟨ζ₉⟩ / ⟨ω⟩`. Adjoining the canonical single-phase generator `T_a = diag(1, 1, ζ₉)` (`det(T_a) = ζ₉`, `T_a³ = S₃`, `T_a⁹ = I`, `T₃ = (P₁₂ T_a P₁₂) T_a†`) expands the reduction set to 81 layers `{H₃ diag(1, ζ₉^j, ζ₉^k)}` and guarantees strictly monotone `lde_χ` descent on every exact unit vector with zero backtracking.

### Approximate `O(log₃(1/ε))` `R_Z` and Arbitrary `SU(3)` Synthesis

Because `−1` is a quadratic non-residue modulo `3`, nontrivial two-level unitaries do not exist inside `U₃(ℤ[ζ₉][1/χ])`. The synthesizer circumvents this obstruction exactly via order-3 Householder reflections `R_w(ω) = I − (1 − ω) w w† = W (X₃ S₃ X₃†) W†` (`T`-count of `R_{e₀}(ω)` and `R_{e₁}(ω²)` is `0`):

1. For target unit vector `(0, cos α, e^{iβ} sin α)` and precision `ε`, 6D LLL lattice reduction in 106-bit double-double (`Dd`) arithmetic finds grid candidates `(u₁, u₂) ∈ ℤ[ζ₉]²` inside the shrunk disk `|u₁/χ^s|² + |u₂/χ^s|² < 1` with `O(ε²)` radial slack and bounded Galois conjugates (`|σ₂|, |σ₄| < 0.68`).
2. Balancing `ξ = μ^s − |u₁|² − |u₂|² ∈ ℤ[α]` by a fundamental unit square `η²` reduces the relative norm equation `|u₀|² = ξ` to rational prime factorization of `N_{K⁺/ℚ}(ξ_bal)` plus exact CRT lifting and 6D LLL short-vector extraction in `ℤ[ζ₉]`.
3. Exact product identity `M(α, 0) · M(α, 2ψ + π) = diag(1, e^{2iψ}, e^{-2iψ})`, where `M(α, β) = R_{e₁}(ω²) R_{w(α,β)}(ω)`, synthesizes any two-level `R_Z`, any full Cartan rotation `R_Z(θ₁, θ₂)`, and (via Givens `SU(2) × SU(2) × SU(2)` reduction) any arbitrary non-diagonal `SU(3)` unitary.

### Verified Precision Sweep (`ε ∈ {10⁻², 10⁻³, 10⁻⁴, 10⁻⁵, 10⁻⁶}`)

All 15 synthesized circuits across the 5 precision targets were verified both for cancellation-free projective Frobenius error `d_proj < ε` and for exact `BigInt` unitarity `U† U = I` over `ℤ[ζ₉][1/χ]` (`17.48 s` total sweep runtime):

- `ε = 10⁻²` (`log₃(1/ε) = 4.19`): `R_Z(π/7)` uses `76` `T`-gates (`err = 3.94 × 10⁻³`), Cartan `R_Z(1.0, −0.37)` uses `164` (`err = 2.52 × 10⁻³`), arbitrary `SU(3)` uses `640` (`err = 1.02 × 10⁻³`), vs binary Ross-Selinger `3 log₂(1/ε) = 19.9` and binary Solovay-Kitaev reference `3682`.
- `ε = 10⁻³` (`log₃(1/ε) = 6.29`): `R_Z(π/7)` uses `92` (`err = 3.29 × 10⁻⁴`), Cartan uses `234` (`err = 2.67 × 10⁻⁴`), arbitrary `SU(3)` uses `864` (`err = 1.15 × 10⁻⁴`), vs binary Ross-Selinger `29.9` and binary Solovay-Kitaev `18413`.
- `ε = 10⁻⁴` (`log₃(1/ε) = 8.38`): `R_Z(π/7)` uses `134` (`err = 3.61 × 10⁻⁵`), Cartan uses `278` (`err = 3.24 × 10⁻⁵`), arbitrary `SU(3)` uses `1042` (`err = 2.92 × 10⁻⁵`), vs binary Ross-Selinger `39.9` and binary Solovay-Kitaev `57694`.
- `ε = 10⁻⁵` (`log₃(1/ε) = 10.48`): `R_Z(π/7)` uses `158` (`err = 3.27 × 10⁻⁶`), Cartan uses `348` (`err = 3.33 × 10⁻⁶`), arbitrary `SU(3)` uses `1288` (`err = 2.94 × 10⁻⁶`), vs binary Ross-Selinger `49.8` and binary Solovay-Kitaev `139914`.
- `ε = 10⁻⁶` (`log₃(1/ε) = 12.58`): `R_Z(π/7)` uses `190` (`err = 3.83 × 10⁻⁷`), Cartan uses `396` (`err = 3.42 × 10⁻⁷`), arbitrary `SU(3)` uses `1504` (`err = 1.65 × 10⁻⁷`), vs binary Ross-Selinger `59.8` and binary Solovay-Kitaev `288542` (`191.8×` reduction for full `SU(3)` at `ε = 10⁻⁶`).

Ordinary least-squares linear fits against `log₃(1/ε)`:

- Two-level `R_Z(π/7)`: `T(ε) = 14.03 · log₃(1/ε) + 12.4` (`R² = 0.9867`).
- Full Cartan `R_Z(1.0, −0.37)`: `T(ε) = 27.58 · log₃(1/ε) + 52.8` (`R² = 0.9950`).
- Arbitrary non-diagonal `SU(3)`: `T(ε) = 102.68 · log₃(1/ε) + 206.8` (`R² = 0.9981`).

## Part 2: Constant-Weight `O(1)` `𝔽₃` CKBB Homological Bridge Lattice Surgery

### Ternary Homological Bridge Construction

Given an `𝔽₃` CSS code `(H_X, H_Z)` with `H_X H_Z^T = 0 (mod 3)` and a target multi-logical `X`-operator `M = ∑_{v=0}^{w−1} Q_v` supported on `w` data qutrits, form the induced bipartite restriction matrix `B` (`m_B × w`) whose rows collect the restricted `Z`-checks hitting `supp(M)` plus weight-2 pure-ancilla link rows `(1, 2)` collapsing `ker(B)` strictly onto `span(1_w)`. Coupling `B` to an `L`-layer ternary path complex (`P_L[t, e] = 1` for `t = e` and `2` for `t = e + 1`) introduces `n_anc = L · m_B + (L − 1) · w` ancilla qutrits partitioned into check-ancillas `A_C` and vertex-ancillas `A_V`:

- Merged `X`-checks: original `[H_X | 0 | 0]` plus `L · w` bridge checks `[E_0 ⊗ Q | I_L ⊗ B^T | P_L ⊗ I_w]`. Summing all `L · w` bridge checks reproduces `M` identically on data `D` with `0` residual on `A_C` and `A_V`.
- Merged `Z`-checks: original checks extended onto layer `0` of `A_C` as `[H_Z | 2 (E_0^T ⊗ J_C) | 0]`, bulk bridge checks `[0 | P_L^T ⊗ I_{m_B} | 2 (I_{L−1} ⊗ B)]`, and BFS-localized shortest loop checks on `A_C[0]` spanning `ker(B^T)`.
- Strict `O(1)` check weights: `wt(Z_0) ≤ wt(H_Z) + 1`, `wt(X_bridge) ≤ 1 + colWt(B) + 2`, and `wt(Z_1) ≤ 2 + rowWt(B)`, completely independent of logical weight `w` and bridge depth `L`.
- Every spectator logical `Z_spec` (`⟨M, Z_spec⟩ = 0`) extends onto layer `0` of `A_C` via `B^T u + Q Z_spec^T = 0 (mod 3)`, commuting identically with every original and bridge `X`-check while preserving its canonical symplectic pairing on data.

### Verified `M_Davis` (`[[720, 176, 6]]₃`) Surgery Results

Lifting minimal weight-2 cycles from the compact zero-cusp Davis 120-cell manifold (`n = 144`) into its `Z₅` abelian cover (`n = 720, k = 176, d = 6`, initial max check weights `w_X = 12, w_Z = 12`) yields weight-10 minimal logicals (`w = 20` for pairs, `w = 30` for triples). All three `L = 6` CKBB surgeries pass with `0` commutation defects, `100%` spectator preservation, `k = 176 → 175`, and preserved distance `d_merged ≥ 6` (`197 ms` total):

- `M_Davis_pair_0_1` (`X̄₀ + X̄₁`): `w = 20`, `L = 6`, `n_anc = 376` (`n' = 1096`), `1` link row, `16` loop checks (`max loopZ = 4`), `maxW_X: 12 → 12`, `maxW_Z: 12 → 13`, `bridgeX = 8`, `bridgeZ = 6`, `174 / 174` spectators undisturbed, `d_merged ≥ 6`, `0` defects.
- `M_Davis_pair_2_5` (`X̄₂ + X̄₅`): `w = 20`, `L = 6`, `n_anc = 376` (`n' = 1096`), `1` link row, `16` loop checks (`max loopZ = 4`), `maxW_X: 12 → 12`, `maxW_Z: 12 → 13`, `bridgeX = 8`, `bridgeZ = 6`, `174 / 174` spectators undisturbed, `d_merged ≥ 6`, `0` defects.
- `M_Davis_triple_0_1_2` (`X̄₀ + X̄₁ + X̄₂`): `w = 30`, `L = 6`, `n_anc = 552` (`n' = 1272`), `2` link rows, `24` loop checks (`max loopZ = 4`), `maxW_X: 12 → 12`, `maxW_Z: 12 → 13`, `bridgeX = 9`, `bridgeZ = 8`, `173 / 173` spectators undisturbed, `d_merged ≥ 6`, `0` defects.

### Verified Non-CSS `2 × [[24, 1, 8]]₃` Holographic Block Merge

Applying the identical `L = 8` symplectic ternary bridge to two disjoint `W(F₄)`-covariant non-CSS `[[24, 1, 8]]₃` blocks (`n_data = 48, k = 2`, canonical weight-8 logical `hcXLWt8`, joint target weight `w = 16`) merges them cleanly in `2 ms`:

- Total qutrits `n' = 344` (`296` ancillas), logical count `k: 2 → 1`, `0` symplectic commutation defects across all stabilizer pairs.
- Original stabilizer weight increase strictly bounded by `+1` (`max_orig_stab_weight: 24 → 25`, `max_orig_weight_delta = 1`), with `bridgeX = 10`, `bridgeZ = 10`, and `loopZ = 5`.
- Exact bridge-sum reconstruction of `M = X̄_A + X̄_B` with `0` ancilla residual and valid extended merged dual `Z̄_A + 2 Z̄_B` commuting with every merged stabilizer while pairing nontrivially with `X̄_A`.

## Part 3: Lean `4.35.0` Formalization Summary

[`code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean`](../code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean) exports five public headline theorems:

- `thm_essq_chi_norm_and_ramification_identity`: Exact field norm `N(1 − ζ₉) = 3`, cofactor `3 = χ · (3/χ)`, total ramification `3 = u · χ⁶` and `1 − ω = u₃ · χ³` with explicit inverse units, cubic `α³ − 3α + 1 = 0`, `|χ|² = 2 − α`, and universal `χ`-divisibility equivalence `essqChiSum x % 3 = 0 ↔ ∃ q, x = χ · q`.
- `thm_essq_lde_invariance_and_step_reduction`: Universal `χ^k`-divisibility invariance `χ^k | (G M) ↔ χ^k | M` for every unitary `G ∈ Mat3Ninth`, exact `3 H₃ = (u_H · χ³) · DFT₃`, exact `T_a` unitarity and identities `T_a³ = S₃`, `T_a⁹ = I`, `T₃ = (P₁₂ T_a P₁₂) T_a†`, and constructive `lde_χ` step-reduction certificate (`4 → 3 → 0`) on `H₃ T₃ H₃`.
- `thm_essq_householder_reflection_and_rz_identity`: Universal order-3 Householder unitarity `R_v(ω)† R_v(ω) = |d|⁴ I` for every `v₀, v₁, v₂, d ∈ ℤ[ζ₉]` with `|v₀|² + |v₁|² + |v₂|² = |d|²`, `T`-count-0 Clifford realizations `R_{e₀}(ω) = X₃ S₃ X₃†` and `R_{e₁}(ω²) = X₃† S₃† X₃`, and universal two-level `R_Z` trace and off-diagonal cancellation identities.
- `thm_essq_ckbb_homological_bridge_surgery_gf3`: Universal `𝔽₃` constant-weight `O(1)` CKBB homological bridge theorem for arbitrary `(n, m_X, m_Z, w, m_B, m_loop, L)` (`L ≥ 2`), proving all 6 merged CSS commutation blocks, exact bridge-sum reconstruction of `M` with `0` ancilla residual, strict `O(1)` check-weight upper bounds independent of `w` and `L`, and universal spectator logical preservation.
- `thm_essq_noncss_bridge_and_dimension_reduction`: Universal non-CSS `𝔽₃` symplectic CKBB bridge commutation across all 6 stabilizer block pairs, paired with a concrete rank-verified `L = 2` CSS witness proving `k = 2 → 1` (`8 − 5 − 2 = 1`) and `0` spectator disturbance.

## Scope Boundaries

- **Proved in Lean `4.35.0`:** Exact `ℤ[ζ₉]` prime ramification `N(χ) = 3` and `3 = u · χ⁶`, universal `χ`-divisibility and `lde_χ` invariance under unitary monomial gates, universal order-3 Householder reflection unitarity over `ℤ[ζ₉]`, universal `𝔽₃` constant-weight `O(1)` CKBB homological bridge commutation, bridge-sum reconstruction, weight bounds, and spectator invariance for CSS and non-CSS codes, plus a concrete `L = 2` rank-verified `k: 2 → 1` witness.
- **Verified computationally in Rust and standalone TypeScript:** `520 / 520` exact `lde_χ` recoveries (`0` failures), `15 / 15` exact-`BigInt`-unitary `O(log₃(1/ε))` approximate syntheses across `ε ∈ {10⁻²..10⁻⁶}` with OLS fits (`R² > 0.986`), `3 / 3` `M_Davis` (`[[720, 176, 6]]₃`) CKBB surgeries (`maxW_X = 12, maxW_Z = 13, k = 175, d_merged ≥ 6`), `2 × [[24, 1, 8]]₃` non-CSS bridge merge (`k = 1`, `orig_wt_delta ≤ +1`, `0` defects), and `10 / 10` live perturbed-computation negative-control mutants killed.
- **Does not prove:** Worst-case runtime latency bounds of LLL lattice reduction heuristics, physical pulse-level gate calibration fidelities, or circuit-level fault-tolerance thresholds under non-Markovian hardware noise.
