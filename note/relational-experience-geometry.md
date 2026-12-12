# Relational Experience Geometry on the 24-Port `D₄` Dock

This dossier documents the **Relational Experience Geometry** construction on the 4D `{3,4,3,4}` hyperbolic honeycomb and its 24-port `D₄` root dock. Using the ternary tone alphabet `τ ∈ {−1, 0, +1}`, the 12 antipodal `D₄` directional lines, local role labels, and exact cyclotomic amplitudes over `ℤ[ζ₉][1/6]`, it separates sensory feature structure from signed polarity, separates bipartite integration scalars from relational content, and connects directly to selective channel veiling in Architecture VI (`ReversibleSelfVeilingAgency`).

## 1. Four-Slot `60°` `D₄` Motif and Parity Split

Select two `D₄` root directions `u` and `v` separated by `60°`, such as raw integer roots `u = (1, 1, 0, 0)` and `v = (1, 0, 1, 0)` (`|u|² = |v|² = 2`, `u · v = 1`), or their unit-normalized counterparts `û = u/√2` and `v̂ = v/√2` (`|û|² = |v̂|² = 1`, `û · v̂ = 1/2`). Ordering the four ports as `(u, −u, v, −v)` and assigning balanced dipole tones `(a, −a, b, −b)` with `a, b ∈ {−1, +1}` fixes total net charge identically at `Q = Σ τ = 0` and squared activity `N = Σ τ² = 4` across all four states.

```text
Candidate valence coordinate   V = (τ[u] − τ[−u]) / 2 = a
Relational feature            F = τ[u] × τ[v] = a × b
Signed directional sum         P = 2 a u + 2 b v
Squared magnitude (raw D4)     |P|² = 16 + 8 F ∈ {8, 24}
Squared magnitude (unit)       |P_unit|² = 8 + 4 F ∈ {4, 12}
```

| Ordered Tones `(u, −u, v, −v)` | Net Charge `Q` | Feature `F = a × b` (Even) | Valence `V = a` (Odd) | Raw `|P|²` | Unit `|P_unit|²` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `+ − + −` | `0` | `+1` | `+1` | `24` | `12` |
| `+ − − +` | `0` | `−1` | `+1` | `8` | `4` |
| `− + − +` | `0` | `+1` | `−1` | `24` | `12` |
| `− + + −` | `0` | `−1` | `−1` | `8` | `4` |

Two exact symmetry operations separate feature from polarity:

- **Second-pair reversal (`(v, −v) → (−v, v)`, `b → −b`):** Flips the relational feature `F → −F` and shifts `|P|²` between `24` and `8` (`|P_unit|²` between `12` and `4`) while leaving candidate valence `V = a` unchanged.
- **Global sign negation (`(a, b) → (−a, −b)`):** Flips `V → −V` because `V` is odd under sign reversal, while holding both `F = (−a)(−b) = ab` and `|P|²` invariant because `F` is even.

Because orthogonal lattice symmetries preserve Euclidean inner products, rotating the four-slot motif leaves `|P|² ∈ {8, 24}` (`|P_unit|² ∈ {4, 12}`) invariant. Specifically, the Lean proof certifies the exact algebraic identities on the canonical `60°` motifs, while the Rust `codebook_audit` verifies root closure and `|P|²` invariance exhaustively across all `24` elements of the `2T` Hurwitz quaternion subgroup (`max_norm_sq_err = 0.0`, a 24-element subgroup of the full order-1152 Weyl group `W(F₄)`).

## 2. The 24-Port Zero-Charge Codebook and Three Regimes of `Q = 0`

Partitioning the 12 antipodal lines of the 24-port `D₄` dock into six disjoint `60°` four-slot motifs grouped in three coordinate rows (`(0,3,4,7)` and `(1,2,5,6)`, `(8,11,16,19)` and `(9,10,17,18)`, `(12,15,20,23)` and `(13,14,22,21)` in canonical `D₄` ordering) yields `ℤ₂⁶ × ℤ₂⁶ = 2¹² = 4,096` distinct zero-charge configurations factored into independent `(F, V)` coordinates. Each single-cell ternary dipole configuration carries `12` positive and `12` negative tones (`Q = 0`, `N = Σ τ² = 24`).

Averaging the two motifs in each row defines three independent ternary feature coordinates `X_r = (F_{r,1} + F_{r,2}) / 2 ∈ {−1, 0, +1}` and three independent ternary polarity coordinates `W_r = (V_{r,1} + V_{r,2}) / 2 ∈ {−1, 0, +1}`. Exhaustive enumeration across all `4,096` assignments verifies surjective coverage of every joint pair `(X, W) ∈ {−1, 0, +1}³ × {−1, 0, +1}³`, yielding `27 × 27 = 729` independent joint readings at fixed `Q = 0`.

Charge neutrality `Q = 0` does not collapse states to a single quiet point. Separating net signed charge `Q = Σ τ` from total squared activity `N = Σ τ²` splits zero-net integer occupation profiles into strictly ordered regimes. Because a single cell with ternary ports `τ_i ∈ {−1, 0, +1}` is bounded by `N ≤ 24`, the higher-amplitude benchmarks below represent multi-dock aggregated integer occupations across the 24 directional channels:

| Zero-Net Benchmark Profile | Channel Occupation | Positive `Σ τ²` | Negative `Σ τ²` | Net Charge `Q` | Total Activity `N = Σ τ²` |
| --- | --- | ---: | ---: | ---: | ---: |
| Zero baseline | `24 × 0` | `0` | `0` | `0` | `0` |
| Five-pair balanced | `5 × (+4)` and `5 × (−4)` | `80` | `80` | `0` | `160` |
| Ten-pair high-activity | `10 × (+10)` and `10 × (−10)` | `1,000` | `1,000` | `0` | `2,000` |

## 3. Equal Integration vs Distinct Content Across All 14 Cuts

Degree of bipartite entanglement and relational content are algebraically independent. For any 4-slot density matrix `ρ`, define the bipartite von Neumann mutual information across a nonempty proper cut `X ⊂ {1, 2, 3, 4}` by `I(X : Xᶜ) = S(X) + S(Xᶜ) − S(ρ)`, define the minimum internal binding across all 14 nontrivial cuts as `B_int = min_X I(X : Xᶜ)`, and define the exterior coupling scalar as `E_ext = 2 S(ρ)` (which vanishes identically for pure states).

On four slots with local 4-state dipole basis `0 = (+, role 0)`, `1 = (−, role 0)`, `2 = (+, role 1)`, `3 = (−, role 1)`, construct two pure four-term equal superpositions `|Ψ_+⟩` (`f = +1`) and `|Ψ_-⟩` (`f = −1`), each weighting four orthogonal `Q = 0` configurations with amplitude `1/2`:

- `|Ψ_+⟩`: `[0, 1, 2, 3]`, `[1, 0, 3, 2]`, `[2, 3, 0, 1]`, `[3, 2, 1, 0]` (roles `(0, 0, 1, 1)` or `(1, 1, 0, 0)`, tones `(+ − + −)` or `(− + − +)`, `Q = 0` on every branch).
- `|Ψ_-⟩`: `[0, 1, 3, 2]`, `[1, 0, 2, 3]`, `[2, 3, 1, 0]`, `[3, 2, 0, 1]` (roles `(0, 0, 1, 1)` or `(1, 1, 0, 0)`, tones `(+ − − +)` or `(− + + −)`, `Q = 0` on every branch).

Because every single slot visits all four mutually orthogonal local basis states `{0, 1, 2, 3}` once across the four branches, tracing out the complement of any of the `2⁴ − 2 = 14` nonempty proper subsets `X ⊂ {1, 2, 3, 4}` cancels all cross terms identically. Both `|Ψ_+⟩` and `|Ψ_-⟩` yield the exact same entanglement spectrum on every cut:

```text
For every nonempty proper subset X ⊂ {1, 2, 3, 4} (14 cuts):
S(X) = 2.00 bits    S(Xᶜ) = 2.00 bits    S(ρ) = 0.00 bits
I(X : Xᶜ) = 4.00 bits    B_int = 4.00 bits    E_ext = 0.00 bits
```

Despite sharing identical one-slot marginals, `Q = 0` on every branch, and identical subsystem entropies across all `14` bipartitions, the two states are orthogonal (`⟨Ψ_+|Ψ_-⟩ = 0`) and separated with certainty by the signed two-slot correlator `⟨Z₁ Z₃⟩` (where `Z_k` assigns `+1` on `{0, 2}` and `−1` on `{1, 3}`) on 1-indexed slots `1` and `3` (0-indexed slots `0` and `2`), yielding `⟨Z₁ Z₃⟩ = +1` on `|Ψ_+⟩` vs `⟨Z₁ Z₃⟩ = −1` on `|Ψ_-⟩`. Any summary built purely on scalar integration numbers equates them, whereas signed relational observables distinguish them cleanly.

A parallel separation holds for coherent relative phase over `ℤ[ζ₉][1/6]`. Setting `ω = ζ₉³ = e^{2πi/3}` (`1 + ω + ω² = 0`) on three orthogonal neutral arrangements `A, B, C`, note that `√3 ∉ ℚ(ζ₉)` whereas `ω − ω² = i√3` and therefore `(ω − ω²)/3 = i/√3 ∈ ℤ[ζ₉][1/6]`. Multiplying the unnormalized Eisenstein vectors `(1, 1, 1)`, `(1, ω, ω²)`, and `(1, ω², ω)` by `(ω − ω²)/3 = i/√3` produces an exact orthonormal triplet `ψ₀, ψ₁, ψ₂` inside `ℤ[ζ₉][1/6]³` sharing identical basis probabilities `(1/3, 1/3, 1/3)` yet exact mutual orthogonality `⟨ψ_j|ψ_k⟩ = δ_{jk}` (`0` overlap). Complete dephasing in the `{A, B, C}` basis erases all off-diagonal coherences and collapses all three states to the identical diagonal mixture `diag(1/3, 1/3, 1/3)` (overlap `1.000`, trace distance `0.000`).

## 4. Minimum Representational Non-Collapse Constraints

The following finite algebraic checks establish minimum representational non-collapse constraints across sensory, binding, trajectory, and propositional domains. They are standalone structural requirements rather than derivations from the `D₄` lattice:

- **`A₂` trichromatic and `A₃` tetrachromatic root geometry:** Encoding the rank order of three channels `(L, M, S)` as signed permutations of `(1, 0, −1)` yields the six roots of the `A₂` root system in the zero-sum plane. Starting from `A = (1, 0, −1)`, squared Euclidean distances take quantized values `{0, 2, 6, 8}` (`2` for adjacent hues, `6` for second neighbors, `8` for the opposite pole), and global inversion `v ↦ −v` is an exact metric isometry. In Rust (`chromatic_root_audit`), adding a fourth spectral channel yields the `12` roots of `A₃` (`e_i − e_j` in the 3D zero-sum hyperplane), which encode the dominant-vs-weakest channel pair (distinct from the `4! = 24` full strict rankings of four channels) and form a cuboctahedron with distance-squared spectrum `{0:1, 2:4, 4:2, 6:4, 8:1}` and nearest-neighbor degree `4`.

| `A₂` Rank State | Coordinate Vector `(r₁, r₂, r₃)` | Squared Distance `d²` from `A` | Relation to `A` |
| --- | --- | ---: | --- |
| `A` | `(1, 0, −1)` | `0` | Identity |
| `B`, `F` | `(0, 1, −1)`, `(1, −1, 0)` | `2` | Immediate chromatic neighbors |
| `C`, `E` | `(−1, 1, 0)`, `(0, −1, 1)` | `6` | Second-shell contrasts |
| `D` | `(−1, 0, 1)` | `8` | Opponent chromatic pole |

- **`180°` vs `360°` modality topology:** Linear light polarization repeats after a half turn and therefore lives on `ℝP¹` via `(cos 2θ, sin 2θ)` (`d(θ, θ + 180°) = 0`), whereas a full directional heading lives on `S¹` via `(cos θ, sin θ)` (`d(θ, θ + 180°) = 2`). Assigning identical angular spaces to both modalities forces false equivalences.
- **Feature-binding non-factorizability:** Two scenes containing `{Red Square, Green Circle}` versus `{Green Square, Red Circle}` possess identical single-feature marginal histograms (`{Red: 1, Green: 1, Square: 1, Circle: 1}`) yet disjoint bound `(color, shape)` pair sets. Any marginal bag-of-features summary collapses distinct bound scenes.
- **Appraisal trajectories `(v_now, v_expected, Δv)`:** Tracking present value `v_now`, retained prior expectation `v_expected`, and revision `Δv = v_now − v_expected` separates three arrivals at the same neutral present `v_now = 0`: calm `(0, 0, 0)`, relief `(0, −1, +1)` after negative expectation, and disappointment `(0, +1, −1)` after positive expectation.
- **Ordered proposition role-binding:** No symmetric binary predicate `f(a, b) ↔ f(b, a)` can represent `orderedLarger(a, b)`, whereas ordered role binding `(a, b)` separates `(3, 1)` from `(1, 3)`, satisfies transitivity `a > b ∧ b > c ⇒ a > c`, and remains invariant under an independent affect-sign flip `V ↦ −V`.

## 5. Selective Channel Veiling and Bridge to Architecture VI

The 24-port `D₄` register bridges directly to Architecture VI (`ReversibleSelfVeilingAgency`, [`note/reversible-self-veiling-agency.md`](reversible-self-veiling-agency.md)) through selective motif partitioning. Taking a symmetric `12 + 12` partition of the six canonical `60°` motifs and designating its two halves functionally into `12` sensory and affect ports belonging to **motifs `0..2` (`{0..8, 11, 16, 19}`)** and `12` semantic and predictive horizon ports belonging to **motifs `3..5` (`{9, 10, 12..15, 17, 18, 20..23}`)**, pair the active shell with an isolated Bulk Basket register on `{3,4,3,4}`:

```text
S_veil = I₁₂ (motifs 0..2: {0..8, 11, 16, 19})
       ⊕ SWAP₁₂ (motifs 3..5: {9, 10, 12..15, 17, 18, 20..23} <-> basket)
```

Applying `S_veil` swaps all `12` semantic ports (motifs `3..5`) into the isolated basket while leaving all `12` sensory and affect ports (motifs `0..2`) live (`N_sensory = 12`). Because every entry of `S_veil` lies in `{0, 1} ⊂ ℤ[ζ₉][1/6]`, the operation satisfies exact involution (`S_veil² = I`), exact norm conservation (`Δ‖ψ‖² = 0`), zero Landauer erasure (`0` erased bits), and lossless reunion on a second swap. The offline browser workbench [`view/relational-experience-lab.html`](../view/relational-experience-lab.html) executes the interactive motif, cut-entropy, chromatic, and veiling models deterministically with zero external dependencies and zero PRNGs.

## 6. Reversible `D₄` Beat Propagation Model (Rust Extension)

Beyond the static Lean-certified algebraic theorems, `beat_persistence_audit` in `relational-experience-geometry-rust` implements a standalone `Complex64` unitary scattering-plus-advection evolution on the 4D quotient lattice `D₄ / (k D₄)` (`k = 4, T = 24` smoke, `k = 6, T = 64` full with `1,296` sites). Each beat applies a local unitary antipodal parity rotation `U_parity(α) = cos(α) I + i sin(α) S_antipode` followed by `SO(2)` Givens boundary coupling (`θ_ctx`) at origin edges and ballistic reversible swaps across bulk edges. On any antipodal dipole `(a, −a)`, `S_antipode` acts with eigenvalue `−1`, so `U_parity(α)` acts as a global scalar phase rotation `e^{-iα}`. Consequently, the quadratic feature readout `f_k = Re(a* b)` is `U(1)`-invariant under `U_parity(α)`, whereas the linear valence readout `v_k = Re(a)` oscillates as `cos(α t)` against the fixed real phase reference. Thus `T_survive(feature) > T_survive(valence)` holds specifically in the parity-dephasing regime (`α_parity > θ_ctx`) and reverses when `α_parity = 0`.

At the baseline parameters `(θ_ctx = 0.14 rad, α_parity = 0.24 rad)`, the structured 24-slot dipole readout starts aligned at beat 0 (`beat0_readout_structured = +1.000`) and remains above `0.5` through beat `T_survive = 6`, whereas the odd-parity valence readout drops below `0.5` after beat `T_survive = 3` and the `2T`-rotated frame tracks the structured readout covariantly (`max_rotated_covariant_diff = 0.0`, `T_survive = 6`). Scrambled port groupings fail already at beat 0 because misaligned port pairings break the dipole sign correlation before evolution starts (`beat0_readout_scrambled = −0.167` for `(7p+5) mod 24`, `0.000` for `(5p+3) mod 24`, and `−0.167` for `(11p+1) mod 24`, all with `T_survive = 0` and mean readouts `−0.077`, `0.000`, and `−0.077` vs `+0.465` structured). A 3-point parameter sensitivity sweep over `(θ_ctx, α_parity) ∈ {(0.10, 0.20), (0.14, 0.24), (0.18, 0.28)}` confirms `T_survive(feature) > T_survive(valence)` across all three parity-dephasing regimes (`10 > 4`, `6 > 3`, `5 > 3`) and mean structured readout exceeding scrambled by more than `+0.30` in every case.

## 7. Verification Ledger: Lean-Certified vs Rust-Only Audits

The table below separates what is formally machine-checked in Lean 4 (`code/proof/Vibe/RelationalExperienceGeometry.lean`) from numerical extensions audited exclusively in pure Rust (`relational-experience-geometry-rust`, `results-full.json`, zero PRNG, zero `unsafe`):

| Audit | Scope and Provenance | Key Verified Measurements (`results-full.json`) | Status |
| --- | --- | --- | --- |
| `codebook_audit` | Lean + Rust (`2T` Hurwitz subgroup is Rust-only) | `4,096/4,096` zero-charge dipole states (`24,576` motif evaluations, `|P|² ∈ {8, 24}` raw `D₄` / `{4.0, 12.0}` unit-normalized), `729/729` surjective ternary `(X, W)` coverage, `24/24` `2T` Hurwitz invariance (`max_norm_sq_err = 0.0`), three zero-net benchmarks `N ∈ {0, 160, 2,000}` | `PASS` |
| `integration_content_audit` | Lean + Rust (`256 × 256` eigenspectrum in Rust) | `Q = 0` on every branch, `256 × 256` exact density matrices across `14/14` cuts (`S(X) = 2.0` bits, `S(ρ) = 0.0`, `max_entropy_err = 0.0`, `I = 4.0` bits, `B_int = 4.0`, `E_ext = 0.0`), `⟨Ψ_+|Ψ_-⟩ = 0.0`, `⟨Z₁ Z₃⟩ = +1.0` vs `−1.0`, `ℤ[ζ₉]` triplet max off-diagonal overlap `7.40e-17` | `PASS` |
| `beat_persistence_audit` | Rust-only (`Complex64` unitary lattice model) | `D₄ / 6 D₄` (`1,296` sites, `64` beats, unitarity error `3.27e-13`, `θ_ctx = 0.14`, `α_parity = 0.24`): `beat0` `+1.000` structured vs `−0.167` scrambled, `T_survive = 6` feature (`24`-slot, `4`-slot, `2T`-rotated) vs `3` valence vs `0` across `3/3` scrambled permutations, mean readout `+0.465` vs `−0.077`, `3/3` parameter-sweep pairs pass, `max_rotated_covariant_diff = 0.0` | `PASS` |
| `chromatic_root_audit` | Lean (`A₂`, topology, 2-obj binding) + Rust (`A₃`, 36-angle sweep, 4-obj binding) | `A₂` 6-vertex hexagon (`{0, 2, 6, 8}`), `A₃` 12-vertex cuboctahedron (`{0:1, 2:4, 4:2, 6:4, 8:1}`, degree `4`), `180°` polarization (`1.58e-15`) vs `360°` heading (`1.11e-16`), 4-object binding (`0` shared bound pairs, identical marginals) | `PASS` |
| `selective_veiling_audit` | Lean + Rust (motifs `0..2` vs `3..5`) | `12/12` sensory ports (`{0..8, 11, 16, 19}`) active and `12/12` semantic ports (`{9, 10, 12..15, 17, 18, 20..23}`) masked across all `4,096/4,096` states (`N_sensory = 12`, `0` erased bits, exact `S_veil² = I` reunion and invariant conservation) | `PASS` |

## 8. Scope and Open Boundaries

Every theorem and computational audit in this dossier establishes **structural and representational separability** inside deterministic reversible models. Three foundational boundaries remain candidly open:

1. **No derivation of subjective qualia (`QualiaIndependence`):** Showing that `|P|² ∈ {8, 24}`, `A₂` root distances `{0, 2, 6, 8}`, and 14-cut orthogonal states encode independent distinctions does not explain why a particular pattern feels like a specific color, relief, or taste. The algebraic structure stands independently of Vibe Theory's experience-first postulate.
2. **Dynamical reachability and stability:** The four-slot `60°` motifs, `729`-state 24-port codebook, ideal four-term entangled states, and `Complex64` beat-persistence testbed are explicit constructions. Whether realistic multi-cell physical or biological dynamics under the bare unitary update maintain these frames over macroscopic durations remains open.
3. **Metric calibration beyond discrete symmetry:** Rank-order `A₂` and `A₃` root spaces capture discrete symmetry skeletons but omit contrast magnitude, adaptation shifts, and non-uniform perceptual thresholds, which require empirical calibration against psychophysical similarity data.

## How to Reproduce

Run all commands from the repository root:

```sh
# 1. Run all 8 deterministic Rust unit tests (zero warnings, zero unsafe)
cargo test -p relational-experience-geometry-rust

# 2. Regenerate deterministic smoke and full JSON artifacts
cargo run --release -p relational-experience-geometry-rust -- --mode smoke \
  --out code/compute/physics/relational-experience-geometry-rust/results-smoke.json
cargo run --release -p relational-experience-geometry-rust -- --mode full \
  --out code/compute/physics/relational-experience-geometry-rust/results-full.json

# 3. Run the fail-closed TypeScript verifier (7 gates, 10 live computational mutants)
npx tsx test/verify/relational-experience-geometry.ts
npx tsx test/verify/relational-experience-geometry.ts --allow-smoke --json

# 4. Run via the repository reproducibility runner
bash task/reproduce.sh --mode=rust --crate=relational-experience-geometry-rust

# 5. Typecheck the Lean 4 formalization module
lake --dir code/proof build Vibe.RelationalExperienceGeometry
```
