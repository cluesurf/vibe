# Relational Experience Geometry on the 24-Port `D₄` Dock

This dossier documents the **Relational Experience Geometry** construction on the 4D `{3,4,3,4}` hyperbolic honeycomb and its 24-port `D₄` root dock. Using only the ternary tone alphabet `τ ∈ {−1, 0, +1}`, the 12 antipodal `D₄` directional lines, local role labels, and exact cyclotomic amplitudes over `ℤ[ζ₉][1/6]`, it separates sensory feature structure from net affect, separates degree of integration from relational content, and connects directly to selective channel veiling in Architecture VI (`ReversibleSelfVeilingAgency`).

## 1. Four-Slot `60°` `D₄` Motif and Parity Split

Select two normalized `D₄` root directions `u` and `v` separated by `60°` (`u · v = 1/2`), such as normalized `(1, 1, 0, 0)` and `(1, 0, 1, 0)`. Ordering the four ports as `(u, −u, v, −v)` and assigning balanced dipole tones `(a, −a, b, −b)` with `a, b ∈ {−1, +1}` fixes total net charge identically at `Q = Σ τ = 0` and occupancy `N = Σ τ² = 4` across all four states.

```text
Candidate valence coordinate   V = (τ[u] − τ[−u]) / 2 = a
Relational feature            F = τ[u] × τ[v] = a × b
Signed directional sum         P = 2 a u + 2 b v
Squared magnitude              |P|² = 8 + 4 F ∈ {4, 12}
```

| Ordered Tones `(u, −u, v, −v)` | Net Charge `Q` | Feature `F = a × b` (Even) | Valence `V = a` (Odd) | Squared Norm `|P|²` |
| --- | ---: | ---: | ---: | ---: |
| `+ − + −` | `0` | `+1` | `+1` | `12` |
| `+ − − +` | `0` | `−1` | `+1` | `4` |
| `− + − +` | `0` | `+1` | `−1` | `12` |
| `− + + −` | `0` | `−1` | `−1` | `4` |

Two exact symmetry operations separate feature from polarity:

- **Second-pair reversal (`(v, −v) → (−v, v)`, `b → −b`):** Flips the relational feature `F → −F` and shifts `|P|²` between `12` and `4` while leaving candidate valence `V = a` unchanged.
- **Global sign negation (`(a, b) → (−a, −b)`):** Flips `V → −V` because `V` is odd under sign reversal, while holding both `F = (−a)(−b) = ab` and `|P|² = 8 + 4F` invariant because `F` is even.

Because `W(F₄)` acts orthogonally on the `D₄` root system, rotating the full four-slot motif by any element of `W(F₄)` preserves inner products and keeps `|P|² ∈ {4, 12}` invariant. Any relational readout sensitive to `|P|²` recovers `F` directly from the geometry of the signed pattern without reading absolute tone sign.

## 2. The 24-Port Zero-Charge Codebook and Three Meanings of `Q = 0`

Partitioning the 12 antipodal lines of the 24-port `D₄` dock into six disjoint `60°` four-slot motifs grouped in three coordinate rows (`(0,3,4,7)` and `(1,2,5,6)`, `(8,11,16,19)` and `(9,10,17,18)`, `(12,15,20,23)` and `(13,14,22,21)` in canonical `D₄` ordering) yields `ℤ₂⁶ × ℤ₂⁶ = 2¹² = 4,096` orthogonal zero-charge configurations. Each configuration carries exactly `12` positive and `12` negative tones (`Q = 0`, `N = 24`).

Averaging the two motifs in each row defines three independent ternary feature coordinates `X_r = (F_{r,1} + F_{r,2}) / 2 ∈ {−1, 0, +1}` and three independent ternary affect coordinates `W_r = (V_{r,1} + V_{r,2}) / 2 ∈ {−1, 0, +1}`. Exhaustive enumeration across all `4,096` assignments verifies surjective coverage of every joint pair `(X, W) ∈ {−1, 0, +1}³ × {−1, 0, +1}³`, yielding `27 × 27 = 729` independent joint readings at fixed `Q = 0`.

Charge neutrality `Q = 0` does not collapse experiential states to a single neutral point. Separating net signed charge `Q = Σ τ` from total activity `N = Σ |τ|` splits zero-net states into structurally distinct regimes:

| Zero-Net Regime | Positive Component | Negative Component | Net Charge `Q` | Total Activity `N` |
| --- | ---: | ---: | ---: | ---: |
| Calm Equilibrium | `0` | `0` | `0` | `0` |
| Bittersweet Balance | `+80` | `−80` | `0` | `160` |
| Intense Conflict | `+1,000` | `−1,000` | `0` | `2,000` |

## 3. Equal Integration vs Distinct Content Across All 14 Cuts

Degree of unity and qualitative content are algebraically independent. On the same four `60°` slots with two occupied roles `r ∈ {0, 1}`, construct two pure four-term equal superpositions `|Ψ_+⟩` (`f = +1`) and `|Ψ_-⟩` (`f = −1`), each weighting four orthogonal basis configurations with amplitude `1/2`:

- Roles `(0, 0, 1, 1)` and `(1, 1, 0, 0)` paired with tone patterns `(+ − + −)` and `(− + − +)` for `|Ψ_+⟩`, or `(+ − − +)` and `(− + + −)` for `|Ψ_-⟩`.

Because every single slot takes four mutually orthogonal local basis states `(+,0), (−,0), (+,1), (−,1)` across the four terms, tracing out the complement of any of the `2⁴ − 2 = 14` nonempty proper subsets `X ⊂ {1, 2, 3, 4}` cancels all cross terms identically. Both `|Ψ_+⟩` and `|Ψ_-⟩` yield the exact same entanglement spectrum on every cut:

```text
For every nonempty proper subset X ⊂ {1, 2, 3, 4} (14 cuts):
S(X) = 2.00 bits    S(Xᶜ) = 2.00 bits    S(A) = 0.00 bits
I(X : Xᶜ) = 4.00 bits    B_int = 4.00 bits    E_ext = 0.00 bits
```

Despite sharing identical one-slot marginals, zero expected valence, and identical subsystem entropies across all `14` bipartitions, the two states are orthogonal (`⟨Ψ_+|Ψ_-⟩ = 0`) and separated with certainty by the signed two-slot correlator (`⟨Z₁ Z₃⟩ = +1` on `|Ψ_+⟩` vs `⟨Z₁ Z₃⟩ = −1` on `|Ψ_-⟩`). Any theory built purely on scalar integration numbers must equate them, whereas signed relational observables distinguish them cleanly.

A parallel separation holds for coherent relative phase over `ℤ[ζ₉][1/6]`. Setting `ω = ζ₉³ = e^{2πi/3}` (`1 + ω + ω² = 0`) on three orthogonal neutral arrangements `A, B, C`, the triplet `ψ₀ = (A + B + C)/√3`, `ψ₁ = (A + ωB + ω²C)/√3`, and `ψ₂ = (A + ω²B + ωC)/√3` shares identical basis probabilities `(1/3, 1/3, 1/3)` yet satisfies exact mutual orthogonality `⟨ψ_j|ψ_k⟩ = δ_{jk}` (`0` overlap). Complete dephasing in the `{A, B, C}` basis erases all off-diagonal coherences and collapses all three states to the identical diagonal mixture `diag(1/3, 1/3, 1/3)` (overlap `1.000`, trace distance `0.000`).

## 4. Modality Geometry, Binding, Appraisal Trajectories, and Propositions

Relational structure naturally induces metric and topological invariants across distinct domains:

- **`A₂` trichromatic and `A₃` tetrachromatic root geometry:** Encoding the rank order of three receptor channels `(L, M, S)` as signed permutations of `(1, 0, −1)` yields the six roots of the `A₂` root system in the zero-sum plane. Starting from `A = (1, 0, −1)`, squared Euclidean distances take exact quantized values `{0, 2, 6, 8}` (`2` for adjacent hues, `6` for second neighbors, `8` for the opposite pole). Because each coordinate is built from even `F` readouts, global microscopic tone reversal leaves the entire `A₂` distance geometry invariant. Adding a fourth UV/spectral receptor lifts the same rank-difference geometry to the `12` roots of `A₃` in the 3D zero-sum hyperplane, separating spectral inputs that collapse to metamers under `A₂`.

| `A₂` Rank State | Coordinate Vector `(r₁, r₂, r₃)` | Squared Distance `d²` from `A` | Relation to `A` |
| --- | --- | ---: | --- |
| `A` | `(1, 0, −1)` | `0` | Identity |
| `B`, `F` | `(0, 1, −1)`, `(1, −1, 0)` | `2` | Immediate chromatic neighbors |
| `C`, `E` | `(−1, 1, 0)`, `(0, −1, 1)` | `6` | Second-shell contrasts |
| `D` | `(−1, 0, 1)` | `8` | Opponent chromatic pole |

- **`180°` vs `360°` modality topology:** Linear light polarization repeats after a half turn and therefore lives on `ℝP¹` via `(cos 2θ, sin 2θ)` (`d(θ, θ + 180°) = 0`), whereas a full directional heading lives on `S¹` via `(cos θ, sin θ)` (`d(θ, θ + 180°) = 2`). Assigning identical angular spaces to both modalities forces false perceptual equivalences.
- **Feature-binding non-factorizability:** Two scenes containing `{Red Square, Green Circle}` versus `{Green Square, Red Circle}` possess identical single-feature marginal histograms (`{Red: 1, Green: 1, Square: 1, Circle: 1}`) yet opposite joint covariance (`+1` vs `−1`). Any marginal bag-of-features summary collapses distinct bound scenes.
- **Appraisal trajectories `(v_now, v_expected, Δv)`:** Tracking present value `v_now`, retained prior expectation `v_expected`, and revision `Δv = v_now − v_expected` separates three arrivals at the same neutral present `v_now = 0`: calm `(0, 0, 0)`, relief `(0, −1, +1)` after expected harm recedes, and disappointment `(0, +1, −1)` after expected reward fails, while grief pairs positive remembered attachment with repeated negative absence revisions.
- **Ordered proposition role-binding:** The propositions `larger(A, B)` and `larger(B, A)` share identical tokens and emotional valence yet invert truth value and inferential consequence (`larger(A, B) ∧ larger(B, C) ⇒ larger(A, C)`), requiring ordered slot-role assignment rather than unordered token counts.

## 5. Selective Channel Veiling and Bridge to Architecture VI

The 24-port `D₄` register bridges directly to Architecture VI (`ReversibleSelfVeilingAgency`, [`note/reversible-self-veiling-agency.md`](reversible-self-veiling-agency.md)) through selective channel partitioning. Partition the 24 ports into `12` sensory and affect ports (`0..11`) and `12` semantic and predictive horizon ports (`12..23`), paired with an isolated Bulk Basket register on `{3,4,3,4}`:

```text
S_veil = I₁₂ (sensory 0..11) ⊕ SWAP₁₂ (semantic 12..23 <-> basket 12..23)
```

Applying `S_veil` swaps all `12` predictive and semantic forecast ports into the isolated basket while leaving all `12` sensory and affect ports live (`N_sensory = 12`). Because every entry of `S_veil` lies in `{0, 1} ⊂ ℤ[ζ₉][1/6]`, the operation satisfies exact involution (`S_veil² = I`), exact norm conservation (`Δ‖ψ‖² = 0`), zero Landauer erasure (`0` erased bits), and lossless reunion on a second swap. The offline browser workbench [`view/relational-experience-lab.html`](../view/relational-experience-lab.html) executes all four constructions deterministically with zero external dependencies and zero PRNGs.

## 6. Verified Deterministic Rust Benchmarks

The pure-Rust verifier crate `relational-experience-geometry-rust` (`results-full.json`, zero PRNG, zero `unsafe`) audits all five constructions exhaustively and confirms exact agreement with the Lean theorems:

| Audit | Key Verified Measurements (`results-full.json`) | Status |
| --- | --- | --- |
| `codebook_audit` | `4,096/4,096` zero-charge dipole states (`24,576` motif evaluations, `|P|² ∈ {8, 24}` raw `D₄` / `{4.0, 12.0}` unit-normalized), `729/729` surjective ternary `(X, W)` coverage, `24/24` `2T` Hurwitz invariance (`max_norm_sq_err = 0.0`), three zeros `N ∈ {0, 160, 2,000}` | `PASS` |
| `integration_content_audit` | `256 × 256` exact density matrices across `14/14` cuts (`S = 2.0` bits, `max_entropy_err = 0.0`, `I = 4.0` bits, `B_int = 4.0`, `E_ext = 0.0`), `⟨Ψ_+|Ψ_-⟩ = 0.0`, `⟨Z₁ Z₃⟩ = +1.0` vs `−1.0`, `ℤ[ζ₉]` triplet max off-diagonal overlap `7.40e-17` | `PASS` |
| `beat_persistence_audit` | Reversible `D₄` beat propagation on `D₄ / 6 D₄` (`1,296` sites, `64` beats, unitarity error `3.27e-13`): `T_survive = 6` structured (`24`-slot, `4`-slot, `2T`-rotated) vs `0` scrambled (`3` valence), mean readout `+0.465` vs `−0.077`, `max_rotated_covariant_diff = 0.0` | `PASS` |
| `chromatic_root_audit` | `A₂` 6-vertex hexagon (`{0, 2, 6, 8}`), `A₃` 12-vertex cuboctahedron (`{0:1, 2:4, 4:2, 6:4, 8:1}`, degree `4`), `180°` polarization (`1.58e-15`) vs `360°` heading (`1.11e-16`), 4-object binding (`0` shared bound pairs, identical marginals) | `PASS` |
| `selective_veiling_audit` | `12/12` sensory ports active and `12/12` semantic ports masked across all `4,096/4,096` states (`N_sensory = 12`, `0` erased bits, exact `S_veil² = I` reunion and invariant conservation) | `PASS` |

## 7. Scope and Open Boundaries

Every theorem and computational audit in this dossier establishes **structural and representational separability** inside deterministic reversible dynamics. Three foundational boundaries remain candidly open:

1. **No derivation of subjective qualia (`QualiaIndependence`):** Showing that `|P|² ∈ {4, 12}`, `A₂` root distances `{0, 2, 6, 8}`, and 14-cut orthogonal states encode independent distinctions does not explain why a particular pattern feels like scarlet, relief, or bitterness. The algebraic structure stands independently of Vibe Theory's experience-first postulate.
2. **Dynamical reachability and stability:** The four-slot `60°` motifs, `729`-state 24-port codebook, and ideal four-term entangled states are exact algebraic constructions. Whether realistic multi-cell biological or physical dynamics under the bare unitary update maintain these frames over macroscopic durations remains open.
3. **Metric calibration beyond discrete symmetry:** Rank-order `A₂` and `A₃` root spaces capture exact symmetry skeletons but ignore contrast magnitude, adaptation shifts, and non-uniform perceptual thresholds, which require empirical calibration against psychophysical similarity data.
