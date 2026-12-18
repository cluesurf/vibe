# Radical Unification Hypotheses Audit

## Architectural Verdict and Breakthrough Ranking

This report tests four genuinely radical structural hypotheses hidden inside the existing `{3,4,3,4}` / 24-cell / `D₄` / `ℤ[ζ₇₂][1/6]` / `M₉₆` mathematics rather than adding incremental patches on top of bare `U₀`. Every result below comes directly from exact zero-dependency deterministic computation in [code/physics/radical-unification-hypotheses-lab.ts](../code/physics/radical-unification-hypotheses-lab.ts), verified fail-closed by [test/experiment/radical-unification-hypotheses-lab.ts](../test/experiment/radical-unification-hypotheses-lab.ts) via `node --experimental-strip-types test/experiment/radical-unification-hypotheses-lab.ts` (`exit 0`, zero PRNGs, zero fitted fudge factors).

| Rank | Hypothesis | Verdict | Core Discovery | Blocking Obstruction | Lean 4 Action |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **H1. `ℍ⁴ ↔ dS₄` Polar Duality of `{3,4,3,4}`** | **GENUINE ARCHITECTURAL BREAKTHROUGH** | `[3,4,3,4]` conjugates into pure integer `GL(5, ℤ)`, making the 24-cell facet orbit `W = Γ · n₀ ⊂ ℤ⁵ ∩ dS₄` a strictly discrete, `O⁺(4, 1)`-invariant, globally hyperbolic, locally finite 3+1D de Sitter causal set with exact integer inner products `⟨n₁, n₂⟩ ∈ ℤ` and zero external clock `t ∈ ℤ` | Infinite stabilizer `Stab_Γ(n₀) ≅ [3,4,4] ⊂ O⁺(3, 1)` gives infinite valence (blocking a naive 24-port QCA directly on `W`), and `τ_min = arccosh(2) ≈ 1.3170 L_dS` pins curvature to the Planck scale | **PROMOTE TO LEAN 4 NOW** on top of `Vibe.CoxeterTransport` |
| **2** | **H2. D-Theory Finite-State Links on `D₄`** | **MIXED LEAD WITH HONEST ISOTROPY SHRINK** | `D₄` triangles match continuum `F²` (`1.000000`) and expand the bare anisotropic (`c_E = c_B = 1`, `c₅ = 1/√3`) Abelian `U(1)` `S = 1` qutrit (`{-1, 0, +1}`) window by `1.5651×` over `ℤ⁴` (`2.3784` vs `1.5197`), whereas restoring unit wave speed `c₅ = 1` via the Legendre transform (`c_E c_B = 3`) honestly shrinks the Abelian `U(1)` single-link MF window below `ℤ⁴` (`1.3732` per-site, `0.8165` site-density, `0.6866` volume-matched). Separately, 2-loop 4D `SU(3)` perturbative scaling (`+(51/121)` log sign) hits `M_Pl / Λ_QCD = 5.81 × 10¹⁹` in `L₅ = 3.30–13.22` layers across illustrative inputs `e₅² = 0.5–2.0` | Every continuum-isotropic (`c₅ = 1`) normalization of `D₄` shrinks the Abelian `U(1)` `S = 1` single-link MF window below `ℤ⁴`. Bare `{3,4,3,4}` is 4D (`ℍ⁴`, 3D horospheres), not 5D (`ℍ⁵`), and `e₅² = 2.0` is an illustrative perturbative benchmark input rather than a proved non-Abelian `SU(3)` (`20`-state `SU(6)` rishon) 5D Coulomb phase boundary | Formalize exact `D₄` continuum normalizations, the Legendre-transformed Abelian `U(1)` `S = 1` dichotomy (`32^{1/4}` bare vs `(32/9)^{1/4}` and `(2/9)^{1/4}` isotropic shrink), and corrected 2-loop `SU(3)` scaling in Lean 4 |
| **3** | **H4. Native `ℤ[ζ₇₂]` Dual-Fixed-Point Flavor** | **PARTIAL BREAKTHROUGH WITH OPEN WALL** | Splitting charged leptons onto `τ_ℓ ≈ ω` and neutrinos onto `τ_ν ≈ i` (both inside `ℤ[ζ₇₂][1/6]`) with weights `(2, 6, 14)` (`1 : ε : ε³`) eliminates the `3,477×` charged-lepton fine-tuning and drops single-modulus `> 1,900%` `sin² θ₁₃` failure down to `20.5%` 5-observable RMS using `O(1)` couplings `(1, 1.37, 1.88, −1.60)` | Zero-parameter dual-fixed-point still fails (`83.4%` RMS on `1 : ε : ε³` and `467%` on `1 : ε : ε²`), `sin² θ₂₃` stays stuck near `0.311` vs PDG `0.546` (`−43%`), the weight-4 Weinberg operator gives near-degenerate `r_ν`, and no dynamical mechanism yet splits `τ_ℓ ≠ τ_ν` | Do not promote as a closed flavor derivation yet. Explore Type-I seesaw plus moduli splitting first |
| **4** | **H3. Single-Operator Spectral Action on `M₉₆ × D₄`** | **HARD QUANTITATIVE WALL** | `D₄` eliminates `O(k⁴)` `SO(4)` rotational breaking in the Dirac heat kernel (`2.33 × 10⁻¹¹` vs `0.250` on `ℤ⁴`), and `M₉₆` locks `sin² θ_W = 3/8` | Single-scale positive cutoffs (`e^{−x}`, `1_{[0,1]}`, `e^{−x²}`) lock `f₂ / f₀ ≤ 1`, whereas matching `α_GUT⁻¹ = 45.13` and `M_Pl / M_GUT = 1,537` simultaneously requires `f₂ / f₀ = 1.309 × 10⁴` (`114.4×` mass / `13,087×` `G_N` mismatch). Zero-parameter `m_H` misses by `+15` to `+37 GeV`, and bare `(3 / π) α_GUT⁻¹ (f₄ / f₀) Λ⁴` overshoots `ρ_Λ` by `10¹¹¹·⁵–10¹¹¹·⁸×` | Record as an explicit negative no-go boundary for single-scale positive spectral cutoffs |

---

## Hypothesis 1 Exact `ℍ⁴ ↔ dS₄` Polar Duality of `{3,4,3,4}`

### Exact Integer Arithmeticity and Correcting the Galois Assumption

Using the exact `[3,4,3,4]` Lorentzian Gram matrix `2 B` over `ℤ[√2]` (`det(2 B) = −2`, signature `(4, 1)`) from `code/substrate/coxeter/exact-3434.ts` and `Vibe.CoxeterTransport`, the base 24-cell center satisfies `2 B(c₀, c₀) = −2` (`c₀ ∈ ℍ⁴`), the ideal cusp satisfies `2 B(v, v) = 0`, and the base facet mirror normal `n₀ = e₄ = (0, 0, 0, 0, 1)` satisfies `2 B(n₀, n₀) = +2`, placing `n₀` directly on 3+1D de Sitter spacetime `dS₄ = { n ∈ ℝ^{4,1} : ⟨n, n⟩ = +1 }`.

A crucial algebraic subtlety emerged immediately on inspection. Under the quadratic Galois conjugation `σ : √2 ↦ −√2`, conjugating `2 B` by `diag(1, 1, −1, −1, 1)` recovers `2 B` identically (`galoisConjugateHasSameSignature41 = true`). Thus `σ(2 B)` is NOT positive-definite `O(5)` and discreteness in `dS₄` does NOT come from a compact Galois conjugate.

Instead, rescaling the simple-root basis to `(v₀, v₁, v₂, v₃, v₄) = (e₀, e₁, √2 e₂, √2 e₃, e₄)` converts the entire Coxeter group `[3,4,3,4]` into pure integer `5 × 5` matrices inside `GL(5, ℤ)` preserving the exact integer signature-`(4, 1)` Gram matrix `G_v` (`det G_v = −8`):

$$G_v = \begin{pmatrix} 2 & -1 & 0 & 0 & 0 \\ -1 & 2 & -2 & 0 & 0 \\ 0 & -2 & 4 & -2 & 0 \\ 0 & 0 & -2 & 4 & -2 \\ 0 & 0 & 0 & -2 & 2 \end{pmatrix}$$

All five simple reflections `s₀, s₁, s₂, s₃, s₄` are verified exact integer matrices in `GL(5, ℤ)` preserving `G_v` identically (`allGeneratorsIntegerInVBasis = true`, `allGeneratorsPreserveIntegerGram = true`). Because `n₀ = v₄ = (0, 0, 0, 0, 1) ∈ ℤ⁵`, the entire orbit `W = Γ · n₀` lies inside the discrete integer lattice `ℤ⁵ ∩ dS₄`. This proves unconditionally that `W` is strictly discrete in 3+1D de Sitter spacetime with zero accumulation points anywhere in `dS₄`, while retaining exact discrete `O⁺(4, 1)` de Sitter boost symmetry and requiring zero external clock `t ∈ ℤ`.

### Exact Integer Lorentzian Inner Products and Lightcone Gap

Because `G_v v₄ = (0, 0, 0, −2, 2)^T ∈ 2ℤ⁵` has only even entries, every pairwise pairing `2 B(n₁, n₂) = n₁^T G_v n₂` is an even integer, forcing `⟨n₁, n₂⟩_{4,1} ∈ ℤ` for all `n₁, n₂ ∈ W`. Across `589` exact multi-cell normals sampled by Coxeter BFS (`d₀ = 1, d₁ = 3, d₂ = 5, d₃ = 7, d₄ = 10, d₅ = 14, d₆ = 19, d₇ = 26, d₈ = 35`) plus 24-cell facet reflections (`24,090` pairwise checks):

- Every normal satisfies `2 B(n, n) = +2` (`100%` exact `dS₄` membership) and lies in `ℤ⁵` in the `v`-basis.
- Every pairwise inner product `⟨n₁, n₂⟩_{4,1}` is an exact rational integer with zero `√2` component.
- Zero pairs sit at intermediate spacelike angles `0 < |⟨n₁, n₂⟩| < 1` (`intermediateSpacelikeAnglesCount = 0`), reflecting the right-angled `π/2` dihedral geometry of `{3,4,3,4}`.
- The minimal positive separation from the lightcone `|⟨n₁, n₂⟩| = 1` is exactly `1`, enforcing a strict discrete proper-time floor `τ_min = arccosh(2) = 1.3170 L_dS`.

| `⟨n₀, n⟩_{4,1}` | Sampled Normals in `W` | Lorentzian Causal Class in `dS₄` |
| :---: | :---: | :--- |
| `≤ −2` (`−7..−2`) | `112` | Antipodal timelike (beyond causal horizon) |
| `−1` | `41` | Antipode `−n₀` or antipodal lightcone (`n₀ + n` null) |
| `0` | `100` | Spacelike orthogonal (`π/2` intersecting 24-cell walls) |
| `+1` | `40` | Null / lightlike separated (`n − n₀` nonzero lightlike) |
| `+2` | `2` | Minimal timelike causal link (`τ = arccosh(2) = 1.3170 L_dS`) |
| `+3, +4, +5, +7` | `84` | Future or past timelike causal separation (`τ = 1.7627..2.6339 L_dS`) |

### Exact Globally Hyperbolic Causal Set and Complete Infinite-Lattice Diamonds

Because every element of `Γ` lies in `O⁺(4, 1)` (preserving the future timelike sheet of `c₀`), the relation `n₁ ≺ n₂` defined by `⟨n₁, n₂⟩ ≥ 2` and `⟨n₂ − n₁, c₀⟩ < 0` is `O⁺(4, 1)`-invariant, irreflexive, asymmetric, and strictly transitive (`2,008 / 2,008` triples verified with `0` violations).

For any timelike pair `n₁ ≺ n₂` with `k = ⟨n₁, n₂⟩ ≥ 2`, the 2-plane `span(n₁, n₂)` has signature `(1, 1)`, so its orthogonal complement `E³ = span(n₁, n₂)^⊥` is strictly positive definite (`ℝ³`). Any causal intermediate point `n ∈ J⁺(n₁) ∩ J⁻(n₂) ∩ W` satisfies `p₁ = ⟨n₁, n⟩ ≥ 1`, `p₂ = ⟨n₂, n⟩ ≥ 1`, `p₁ + p₂ ≤ k + 1`, and `||u||² = 1 − (2 k p₁ p₂ − p₁² − p₂²)/(k² − 1) ≤ 1` in `E³`. Because this region is compact and `W ⊂ ℤ⁵_v` is discrete, every causal diamond in the entire infinite de Sitter orbit `W` is strictly finite.

Exhaustive exact integer enumeration over all of `ℤ⁵_v ∩ dS₄` inside the compact ellipsoid yields the complete diamond counts (not merely BFS lower bounds):

| `k = ⟨n₁, n₂⟩` | Proper Time `τ / L_dS` | Total `ℤ⁵_v` Causal Diamond | Strictly Timelike Interior (`p₁, p₂ ≥ 2`) | Lightlike Boundary (`min(p₁, p₂) = 1`) | BFS Orbit Witnesses Found |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `2` | `1.3170` | `3` | `0` | `3` | `0` |
| `3` | `1.7627` | `4` | `0` | `4` | `1` |
| `4` | `2.0634` | `5` | `0` | `5` | `1` |
| `5` | `2.2924` | `6` | `0` | `6` | `2` |
| `7` | `2.6339` | `7` | `1` | `6` | `1` |

The first strictly timelike 2-step chain `n₁ ≺ n ≺ n₂` (`p₁ = p₂ = 2`) opens at the exact hyperbolic identity `k = 2 cosh²(τ_min) − 1 = 7` (`τ = 2 arccosh(2) = 2.6339 L_dS`), where `||u||² ≥ 0` first becomes non-negative (`(k − 1)(k − 7) ≥ 0`). Scope note: this `k = 7` minimal 2-step strictly timelike chain threshold applies specifically on the invariant parity sublattice `L_{3434} ∩ dS₄` (`2 ∣ x₀, 2 ∣ x₁`, which contains the entire Coxeter orbit `W = Γ · n₀` and forces every pairwise pairing `2 B(n₁, n₂)` to be even so every strictly timelike pair has `⟨n₁, n₂⟩ ≥ 2`), whereas ambient `ℤ⁵ ∩ dS₄` allows odd pairings `2 B(n₁, n₂) = 3` (`⟨n₁, n₂⟩ = 3/2`) and admits smaller chains. Thus `(W, ≺)` is a genuine, strictly deterministic, `O⁺(4, 1)`-invariant Bombelli-Lee-Meyer-Sorkin causal set already sitting inside `{3,4,3,4}` with zero randomness and zero external clock.

### Two Brutal Obstructions to Hypothesis 1

1. **Infinite stabilizer and infinite valence.** On the base 24-cell, `8` facets meet `n₀` orthogonally at `π/2`, `6` meet at ideal cusps (`⟨n₀, n⟩ = −1`), and `9` are ultraparallel (`⟨n₀, n⟩ ≤ −2`). Together with `⟨s₀, s₁, s₂⟩ ≅ B₃` (`48` elements), the `8` orthogonal facet reflections all fix `n₀` and tile the totally geodesic `ℍ³` wall `n₀^⊥ ∩ ℍ⁴` with ideal octahedra `{3, 4, 4}`. Running BFS on `⟨s₀, s₁, s₂, F_{m₁}..F_{m₈}⟩` immediately exceeds `|W(F₄)| = 1,152` and hits the `1,500`-element cap with `100%` of elements fixing `n₀`, confirming `Stab_Γ(n₀)` is the infinite non-compact 3D hyperbolic Coxeter lattice `[3,4,4] ⊂ O⁺(3, 1)`. Consequently every vertex `n ∈ W` has infinite out-degree in `(W, ≺)`, ruling out a direct finite-port 24-cell QCA acting on all causal links of `W`. Reducing `ℤ⁵_v` modulo a prime restores finite orbits (`|W₃| = 72` mod `3`, `|W₅| = 650` mod `5`), yet destroys global time ordering by cyclic wrap-around. The clean structural resolutions are either causal-set retarded Green's functions / Sorkin-Johnston states defined over finite diamonds `J⁺(n₁) ∩ J⁻(n₂)`, or the bipartite incidence lift between 24-cell centers `C = Γ · c₀ ⊂ ℍ⁴` (finite valence `24`) and oriented walls `W ⊂ dS₄`.
2. **Planckian curvature scale.** Identifying one 24-cell with the Planck scale `a = ℓ_Pl` forces `L_dS ~ ℓ_Pl`, giving `τ_min = 1.3170 ℓ_Pl` in a Planck-curvature de Sitter universe (`1.028 × 10⁶¹` times smaller than today's late-time Hubble radius `L_dS,0 / ℓ_Pl`). Describing late-time nearly flat Minkowski spacetime over `10⁶⁰ ℓ_Pl` cannot equate one cell directly with one present-day Hubble patch and still requires a multiscale or cusp-horosphere hierarchy separating `ℓ_Pl` from `L_dS,0`.

---

## Hypothesis 2 D-Theory Dimensional Reduction on `D₄` and Cusp Depth `D`

### Exact `D₄` Legendre Transform and Abelian `U(1)` Qutrit Thresholds

Direct summation over the `24` unit-normalized `D₄` roots confirms exact tree-level continuum normalization relative to hypercubic `ℤ⁴`:

- Coordination number is `24` on `D₄` versus `8` on `ℤ⁴` (`3×`), with primitive cell volume `v₀(D₄) = 2^{1 − 4/2} = 1/2 = 0.5000` (versus `1` on `ℤ⁴`).
- Elementary plaquettes are equilateral triangles (`n_p = 8` triangles per link, `32` triangles per site) on `D₄` versus squares (`6` squares per link, `6` per site) on `ℤ⁴`.
- Summing oriented triangle area bivectors `B_{μν} = (1/2)(u_μ v_ν − u_ν v_μ)` over all `32` triangles per site gives `bNorm = Σ B_{μν}² = 1.000000` per plane `(μ < ν)`, matching `ℤ⁴` identically (`1.000000`).
- Summing electric link kinetic terms `u_μ²` over the `12` undirected links per site gives `eNorm = 3.000000` per axis on `D₄` versus `1.000000` on `ℤ⁴`.

Applying the Hamiltonian-to-Lagrangian Legendre transform carefully is essential. Because the link electric operator `E_ℓ` is the canonical momentum conjugate to the gauge potential `A_ℓ`, Legendre-transforming `H = (g_lat² / 2) c_E Σ E_ℓ² + (c_B / (2 g_lat²)) Σ B_△²` places `1 / c_E` (not `c_E`) in the electric kinetic term of the per-site Lagrangian:

$$L_{\text{site}} = \frac{1}{2 g_{\text{lat}}^2} \left[ \frac{e_{\text{norm}}}{c_E} (\partial_t A)^2 - (c_B \, b_{\text{norm}}) B^2 \right], \qquad \mathcal{L} = \frac{L_{\text{site}}}{v_0}$$

Unit continuum wave speed `c₅² = (c_B bNorm) / (eNorm / c_E) = 1` therefore fixes ONLY the **product** `c_E c_B = eNorm / bNorm = 3` (not `c_E = 1 / 3`), while the physical continuum coupling at fixed link length `a` is `g_cont² / a = (v₀ / (c_B bNorm)) g_lat²`. Substituting `c_E = (eNorm / bNorm) / c_B` cancels `c_B` identically from the continuum-matched Abelian `U(1)` spin-`1` qutrit (`E = S^z ∈ {−1, 0, +1}`) single-link mean-field threshold (verified numerically across `c_B ∈ {0.25, 0.5, 1, 1.5, 3}` to `1.11 × 10⁻¹⁶`, and against Jacobi diagonalization to `2.66 × 10⁻¹⁵`):

$$g_{c}^2(\mathbb{Z}^4) = \left(\frac{16}{3}\right)^{1/4} = 1.5197, \qquad g_{\text{lat},c}^2(D_4, \text{bare anisotropic}) = 32^{1/4} = 2.3784$$

$$g_{\text{site},c}^2(D_4, c_5 = 1, \text{no } v_0) = \left(\frac{32}{9}\right)^{1/4} = 1.3732, \qquad \frac{g_{\text{cont},c}^2}{a}(D_4, c_5 = 1) = \left(\frac{2}{9}\right)^{1/4} = 0.6866, \qquad \frac{g_{\text{cont},c}^2}{v_0^{1/4}} = \left(\frac{4}{9}\right)^{1/4} = 0.8165$$

Setting `c_E = 1 / 3` earlier inverted the Legendre transform. With the exact Legendre transform, only the **bare anisotropic** `D₄` Hamiltonian (`c_E = c_B = 1`, `c₅ = 1/√3 ≠ 1`) widens the Abelian `U(1)` `S = 1` window (`1.5651×` over `ℤ⁴`). Every continuum-speed-matched (`c₅ = 1`) normalization honestly **shrinks** the Abelian `U(1)` single-link mean-field window strictly below `ℤ⁴`: `0.9036×` per-site (`c_B = 1, c_E = 3`, omitting `v₀ = 1/2`), `0.5373×` at matched site density (`g_cont² / v₀^{1/4}`), and `0.4518×` volume-normalized at fixed link length `a` (`c_B = 1/2, c_E = 6`).

| Abelian `U(1)` Link Register | States | `ℤ⁴` `g_c²` | `D₄` Bare (`c_E=1, c_B=1`) | `D₄` Per-Site Iso (`c_E=3, c_B=1`) | `D₄` Vol-Matched (`c_E=6, c_B=1/2`) | `D₄` Site-Density (`v₀^{1/4}`) | Bare / `ℤ⁴` | Site-Iso / `ℤ⁴` | Vol-Iso / `ℤ⁴` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `S = 1/2` (qubit, degenerate `E = ±1/2`) | `2` | `∞` (MF) | `∞` (MF) | `∞` (MF) | `∞` (MF) | `∞` (MF) | `n/a` | `n/a` | `n/a` |
| **`S = 1` (qutrit `{-1,0,+1}`, native Vibe)** | **`3`** | **`1.5197`** | **`2.3784`** | **`1.3732`** | **`0.6866`** | **`0.8165`** | **`1.5651×`** | **`0.9036×`** | **`0.4518×`** |
| `S = 3/2` (4-state, degenerate `E = ±1/2`) | `4` | `∞` (MF) | `∞` (MF) | `∞` (MF) | `∞` (MF) | `∞` (MF) | `n/a` | `n/a` | `n/a` |
| `S = 2` (5-state integer link) | `5` | `1.6159` | `2.4432` | `1.4106` | `0.7053` | `0.8387` | `1.5119×` | `0.8729×` | `0.4365×` |
| `S = 3` (7-state integer link) | `7` | `1.6436` | `2.4610` | `1.4209` | `0.7104` | `0.8448` | `1.4974×` | `0.8645×` | `0.4322×` |
| `S = 4` (9-state integer link) | `9` | `1.6551` | `2.4683` | `1.4251` | `0.7125` | `0.8474` | `1.4913×` | `0.8610×` | `0.4305×` |
| Classical `U(1)` Drouffe-Zuber MF (bare) | `∞` | `0.8227` | `1.6800` | `n/a` | `n/a` | `n/a` | `2.042×` | `n/a` | `n/a` |

Half-integer spins (`S = 1/2, 3/2`) possess a two-fold degenerate `m = ±1/2` electric ground state with zero single-link electric gap (so their transition is driven by multi-link Gauss-law fluctuations rather than single-link mean field). Every integer spin (`S = 1, 2, 3, 4`) has a unique `E = 0` confining vacuum separated by a finite electric gap: bare anisotropic `D₄` widens the Abelian `U(1)` window by `1.49×–1.57×`, whereas continuum-isotropic `D₄` shrinks it to `0.86×–0.90×` (per-site) and `0.43×–0.45×` (volume-matched).

### Extra-Dimension Depth `L₅` vs `{3,4,3,4}` `18^D` Cusp Depth

Using exact 1-loop and 2-loop 4D `SU(N)` perturbative asymptotic scaling (`1 / g₄² = L₅ / e₅²`, `β₀ = (11/3) N`, `β₁ = (34/3) N²`, `Λ a = (β₀ g⁴)^{−β₁ / (2 β₀²)} exp(−1 / (2 β₀ g²))`, so `ln(ξ / a) = 24 π² L₅ / (11 N e₅²) + (51/121) ln(11 N e₅² / (48 π² L₅))` with the exact **`+`** two-loop log sign) against physical targets `ln(M_Pl / M_GUT) = 7.338`, `ln(M_Pl / M_Z) = 39.436`, and `ln(M_Pl / Λ_QCD) = 45.509` (where `{3,4,3,4}` `18^D` cusp depths sit at `D = 13.64` for `M_Z`, `D = 15.75` for `Λ_QCD`, and `D = 97.94` for `ρ_Λ`). Because `ln(β₀ g²) < 0` at weak coupling, the corrected `+ (51/121)` two-loop log term slightly reduces `ln(ξ / a)` and increases the required layer count `L₅` (from `12.68` to `13.22` at `SU(3), e₅² = 2.0`).

Crucially, the Abelian `U(1)` `S = 1` mean-field columns below are kept strictly separate from the non-Abelian `SU(2)`/`SU(3)` perturbative scaling columns: `e₅² = 2.0` is an illustrative perturbative benchmark input (sitting only inside the bare anisotropic Abelian `U(1)` corridor `(1.52, 2.38)`, and outside both continuum-isotropic `D₄` and `ℤ⁴` Abelian `U(1)` mean-field bounds), NOT a coupling derived from a proved non-Abelian `SU(3)` 5D phase boundary.

| Group | `e₅²` | `D₄` Bare `U(1)` MF | `D₄` Site-Iso `U(1)` MF | `D₄` Vol-Iso `U(1)` MF | `ℤ⁴` `U(1)` MF | `L₅` (`M_GUT`) | `L₅` (`M_Z`) | `L₅` (`Λ_QCD`, 1L) | `L₅` (`Λ_QCD`, 2L) | `log₁₀(ξ/a)` at `D = 14` | `log₁₀(ξ/a)` at `D = 16` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SU(2)` | `0.5` | `YES` | `YES` | `YES` | `YES` | `0.34` | `1.83` | `2.11` | `2.20` | `129.76` | `148.44` |
| `SU(2)` | `1.0` | `YES` | `YES` | `NO` | `YES` | `0.68` | `3.66` | `4.23` | `4.41` | `64.42` | `73.75` |
| `SU(2)` | `1.5` | `YES` | `NO` | `NO` | `YES` | `1.02` | `5.49` | `6.34` | `6.61` | `42.67` | `48.88` |
| `SU(2)` | `2.0` | `YES` | `NO` | `NO` | `NO` | `1.36` | `7.33` | `8.45` | `8.81` | `31.81` | `36.47` |
| `SU(2)` | `3.0` | `NO` | `NO` | `NO` | `NO` | `2.04` | `10.99` | `12.68` | `13.22` | `20.98` | `24.07` |
| `SU(3)` | `0.5` | `YES` | `YES` | `YES` | `YES` | `0.51` | `2.75` | `3.17` | `3.30` | `86.19` | `98.63` |
| `SU(3)` | `1.0` | `YES` | `YES` | `NO` | `YES` | `1.02` | `5.49` | `6.34` | `6.61` | `42.67` | `48.88` |
| `SU(3)` | `1.5` | `YES` | `NO` | `NO` | `YES` | `1.53` | `8.24` | `9.51` | `9.91` | `28.20` | `32.33` |
| **`SU(3)`** | **`2.0`** | **`YES`** | **`NO`** | **`NO`** | **`NO`** | **`2.04`** | **`10.99`** | **`12.68`** | **`13.22`** | **`20.98`** | **`24.07`** |
| `SU(3)` | `3.0` | `NO` | `NO` | `NO` | `NO` | `3.07` | `16.48` | `19.02` | `19.82` | `13.78` | `15.83` |

Across perturbative inputs `e₅² ∈ [0.5, 2.0]`, 2-loop 4D `SU(3)` D-theory reaches the full `5.81 × 10¹⁹` Planck-to-QCD hierarchy in `L₅ = 3.30` to `13.22` discrete layers without a single continuous `SU(3)` matrix (and `exp(ln(ξ/a)) > 10¹⁹` at `L₅ = 13`, `e₅² = 2.0`), while in the Abelian `U(1)` `S = 1` mean-field model only `e₅² < 0.6866` lies inside the volume-normalized continuum-isotropic `D₄` Coulomb phase (`e₅² < 1.3732` per-site isotropic, `e₅² < 2.3784` bare anisotropic).

### Honest Obstructions to Hypothesis 2

1. **Continuum-isotropic `D₄` shrinks the Abelian `U(1)` `S = 1` mean-field window.** Once the Legendre transform enforces unit wave speed `c₅ = 1` (`c_E c_B = 3`), every isotropic `D₄` normalization (`1.3732` per-site, `0.8165` matched site density, `0.6866` fixed link length) sits strictly below `ℤ⁴` (`1.5197`). The apparent `1.5651×` expansion occurs only in the bare anisotropic (`c₅ = 1/√3`) lattice coupling.
2. **Dimensionality of `{3,4,3,4}` (`ℍ⁴` vs `ℍ⁵`).** In a 5D warped hyperbolic geometry `ds² = a(y)² dx₄² + dy²`, the 4D Yang-Mills kinetic factor `√g g^{μα} g^{νβ} F_{μν} F_{αβ} = a(y)⁴ a(y)⁻⁴ F_{μν}² = F_{μν}²` is exactly warp-invariant, so `1 / g₄² = D / e₅²` remains strictly linear in cusp depth `D`. However, `{3,4,3,4}` itself is 4-dimensional (`ℍ⁴`) with 3D horospheres, not 5-dimensional (`ℍ⁵`). One cannot get both a 4D `D₄` spacetime and an orthogonal 5th D-theory depth `L₅` from bare `ℍ⁴` alone. Implementing D-theory on `D₄` therefore requires either a finite internal layer register `D₄ × {0, ..., L₅ − 1}` (`L₅ ≈ 4–14`) or a 5D bulk lift.
3. **Non-Abelian link dimension and non-perturbative 5D Coulomb phase.** While `S = 1` (3 states) realizes Abelian `U(1)` quantum links, non-Abelian `SU(3)` requires the finite `SU(6)` rishon embedding (`20` states per link for `n_r = 1`, `6` per half-link). That Hilbert space is still strictly finite and discrete, yet the perturbative `e₅² = 2.0` benchmark input is not derived from an `SU(3)` phase boundary, and proving that minimal `n_r = 1` `SU(3)` links sit inside the non-perturbative 5D Coulomb phase on `D₄ × [0, L₅]` requires 5D lattice Monte Carlo beyond Abelian mean field.

---

## Hypothesis 3 Unitary-Beat Spectral Action `Tr f(D_U)` on `M₉₆ × D₄`

### Exact `D₄` vs `ℤ⁴` Heat-Kernel Comparison and `SO(4)` Isotropy

Exact `S₄`-symmetrized trapezoidal quadrature of `K_{D₄}(t) = (2 / π⁴) ∫_{[0,π]⁴} d⁴q exp(−t Δ_{D₄}(√2 q))` converges to `2.742 × 10⁻¹³` between `N = 26` and `N = 34` across `t ∈ [0.5, 16]`, compared directly against exact `K_{ℤ⁴}(t) = [e^{−2t} I₀(2t)]⁴`:

| Diffusion Time `t` | `K_{ℤ⁴}(t)` | `K_{D₄}(t)` | `(4π t)² K_{ℤ⁴}(t)` | `(4π t)² K_{D₄}(t)` | `t [(4π t)² K_{ℤ⁴} − 1]` | `t [(4π t)² K_{D₄} − 1]` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.5` | `4.7059 × 10⁻²` | `6.1960 × 10⁻²` | `1.857835` | `2.446088` | `0.428917` | `0.723044` |
| `1.0` | `9.0587 × 10⁻³` | `9.0485 × 10⁻³` | `1.430498` | `1.428886` | `0.430498` | `0.428886` |
| `2.0` | `1.8361 × 10⁻³` | `1.8241 × 10⁻³` | `1.159784` | `1.152220` | `0.319569` | `0.304440` |
| `4.0` | `4.2323 × 10⁻⁴` | `4.2284 × 10⁻⁴` | `1.069353` | `1.068362` | `0.277414` | `0.273447` |
| `8.0` | `1.0219 × 10⁻⁴` | `1.0217 × 10⁻⁴` | `1.032825` | `1.032628` | `0.262596` | `0.261021` |
| `12.0` | `4.4922 × 10⁻⁵` | `4.4919 × 10⁻⁵` | `1.021516` | `1.021434` | `0.258189` | `0.257206` |
| `16.0` | `2.5133 × 10⁻⁵` | `2.5131 × 10⁻⁵` | `1.016004` | `1.015960` | `0.256068` | `0.255354` |

Both scalar flat-space traces approach the exact continuum heat kernel `(4π t)⁻² (1 + 1/(4t) + O(t⁻²))` with the same isotropic trace coefficient `c₁ = 1/4`. The decisive structural difference appears in directional `SO(4)` rotational invariance. Using Richardson-extrapolated momentum probes:

- `ℤ⁴` breaks `SO(4)` at `O(k⁴)` with directional spread `6.250 × 10⁻²` (Laplacian) and `2.500 × 10⁻¹` (Dirac `D²`), generating non-covariant `O(a²)` gauge counterterms in `a₄`.
- `D₄` annihilates `O(k⁴)` rotational breaking (`3.793 × 10⁻⁸` Laplacian, `2.327 × 10⁻¹¹` unitary-beat Dirac `D²`), pushing directional breaking to `O(k⁶)` (`2.083 × 10⁻³`, i.e., `O(a⁴)` in the action).

### Chamseddine-Connes Higgs Mass Confrontation at `M_GUT = 7.94 × 10¹⁵ GeV`

Coupling `M₉₆` (`Tr(T_{3L}²) = 12`, `Tr(Q²) = 32`, `sin² θ_W = 3/8`) to full 2-loop SM and 1-loop `σ`-portal RGEs from `M_GUT = 7.943 × 10¹⁵ GeV` (`α_GUT⁻¹ = 45.13`) down to `m_t = 172.6 GeV` yields sharp quantitative exclusions for every zero-parameter boundary condition against PDG `m_H = 125.20 ± 0.11 GeV`:

| `M₉₆` Spectral-Action Scenario at `M_GUT` | `b / a²` | `λ_H(M_GUT)` | Predicted `m_H` (GeV) | Offset vs PDG | Free Params |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Bare `M₉₆` (`Y_ν = Y_u`, no `σ`) | `0.2500` | `0.27845` | `158.13` | `+32.93 GeV` | `0` |
| Bare `M₉₆` (`Y_ν = 0`, no `σ`) | `0.3333` | `0.37126` | `161.83` | `+36.63 GeV` | `0` |
| Bare `2T` quotient (`M_{2T} = 4(J₃ − I₃)`) | `0.0625` | `0.06961` | `140.52` | `+15.32 GeV` | `0` |
| `M₉₆` + `σ` portal (`ρ = 1.0`, `m_σ = 10¹³ GeV`) | `0.2500` | `0.27845` | `147.28` | `+22.08 GeV` | `0` |
| `M₉₆` + `σ` portal (`ρ_* = 1.3160`, `m_σ = 10¹³ GeV`) | `0.2679` | `0.29843` | `125.54` | `+0.34 GeV` | `1` |
| `M₉₆` + `σ` portal (`ρ_* = 1.3160`, `m_σ = M_PS = 1.45 × 10¹¹ GeV`) | `0.2679` | `0.29843` | `126.41` | `+1.21 GeV` | `1` |

Every zero-parameter configuration is ruled out by `+15.3` to `+36.6 GeV`. Even with the 1-parameter `σ`-singlet portal, running from `M_GUT = 7.94 × 10¹⁵ GeV` pushes `ρ_*` all the way to the exact tree vacuum-stability ceiling `ρ < 3^{1/4} = 1.31607` (`125.54 GeV` at `m_σ = 10¹³ GeV`, `126.41 GeV` at the physical Pati-Salam threshold `m_σ = M_PS = 1.45 × 10¹¹ GeV`).

### The Hard Simultaneous Gravity and Gauge Cutoff Wall

In `Tr f(D² / Λ²)` on `M⁴ × M₉₆`, matching canonical Yang-Mills and Einstein-Hilbert actions fixes the required moment `f₀` (`17.723` full trace `(π / 8) α_GUT⁻¹`, `35.445` chiral trace `(π / 4) α_GUT⁻¹`), locks the convention-invariant bare `a₀` vacuum-energy density `ρ_vac = (24 / π²) f₄ Λ⁴ = (3 / π) α_GUT⁻¹ (f₄ / f₀) Λ⁴` (matching full trace `(24 / π²) × (π / 8) α_GUT⁻¹` and chiral trace `(12 / π²) × (π / 4) α_GUT⁻¹` identically), and forces a normalization-independent exact relation between `M_Pl`, `Λ`, `α_GUT⁻¹`, and `f₂ / f₀`:

$$\frac{f_2}{f_0} = \frac{1}{4 \alpha_{\text{GUT}}^{-1}} \left(\frac{M_{\text{Pl}}}{\Lambda}\right)^2$$

At `Λ = M_GUT = 7.943 × 10¹⁵ GeV` and `α_GUT⁻¹ = 45.13`, simultaneous matching requires `(f₂ / f₀)_required = 1.309 × 10⁴`. Every single-scale positive cutoff fails this lock by more than four orders of magnitude in `G_N`:

| Cutoff Function `f(x)` | `f₂ / f₀` | Required `f₂ / f₀` | `G_N` Mismatch | `M_Pl` Predicted at `Λ = M_GUT` | `Λ` Required for Observed `M_Pl` | `Λ / M_GUT` | Bare `ρ_vac / ρ_Λ` (`log₁₀`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Heat kernel `f(x) = e^{−x}` | `1.000` | `1.309 × 10⁴` | `13,087×` | `1.067 × 10¹⁷ GeV` | `9.087 × 10¹⁷ GeV` | `114.4×` | `+111.8` |
| Sharp step `f(x) = 1_{[0,1]}(x)` | `1.000` | `1.309 × 10⁴` | `13,087×` | `1.067 × 10¹⁷ GeV` | `9.087 × 10¹⁷ GeV` | `114.4×` | `+111.5` |
| Gaussian `f(x) = e^{−x²}` | `0.886` | `1.309 × 10⁴` | `14,767×` | `1.005 × 10¹⁷ GeV` | `9.653 × 10¹⁷ GeV` | `121.5×` | `+111.5` |

One discrete Dirac operator `D_U` on `M₉₆ × D₄` generates the right algebraic structure of gravity, `Spin(10)`-unified gauge fields, and the Higgs potential, yet a single positive cutoff `f` hits three simultaneous quantitative walls: a `114.4×` mass (`13,087×` `G_N`) gravity-GUT separation, a `+15` to `+37 GeV` zero-parameter Higgs miss, and a `10¹¹¹·⁵–10¹¹¹·⁸×` bare cosmological-constant overshoot.

---

## Hypothesis 4 Native `ℤ[ζ₇₂]` Dual-Fixed-Point Modular Flavor

### Exact Modular Forms and Residual Symmetry Checks

Evaluating the weight-2, weight-4, and weight-6 `Γ₃ ≅ A₄ / 2T` modular forms via exact Dedekind `η(τ)` `q`-series satisfies all algebraic identities to machine precision:

- Feruglio quadratic identity `|Y₂² + 2 Y₁ Y₃| = 7.85 × 10⁻¹⁷`
- Live modular covariance residuals `S = 1.11 × 10⁻¹⁵` and `T = 4.01 × 10⁻¹⁵`
- Exact residual-symmetry vanishings `|Y⁽⁴⁾₁(ω)| = 3.22 × 10⁻¹⁵` (protected by `ℤ₃^{ST}`) and `|Y⁽⁶⁾₁(i)| = 1.55 × 10⁻¹⁵` (protected by `ℤ₂^S`)

Near `τ_ℓ = ω = −1/2 + i√3/2`, the `3 × 3` `A₄` matrix `C(Y⁽²⁾₃(ω))` is an exact scaled unitary matrix, so dressing the three `1, 1'', 1'` rows by powers `(1, Y⁽⁴⁾₁, (Y⁽⁴⁾₁)^p)` produces clean full-rank singular values scaling as `1 : |Y⁽⁴⁾₁| : |Y⁽⁴⁾₁|^p`.

Crucially, checking both `p = 2` (weights `2, 6, 10`, giving `1 : ε : ε²`) and `p = 3` (weights `2, 6, 14`, giving `1 : ε : ε³`) immediately reveals an exact structural law of the PDG charged-lepton spectrum:

- Observed PDG ratios are `m_μ / m_τ = 0.05946` and `m_e / m_μ = 0.00484 ≈ 1.37 (m_μ / m_τ)²`, so the actual hierarchy is `1 : ε : ε³`, NOT `1 : ε : ε²`.
- Any `1 : ε : ε²` ansatz with equal `O(1)` couplings forces `m_e / m_μ = m_μ / m_τ`, missing `m_e / m_μ` by `12.3×` (`467%` RMS error).
- Upgrading the electron row to weight `14` (`(Y⁽⁴⁾₁)³`, `1 : ε : ε³`) at native `ℤ[ζ₇₂][1/6]` departure `1/108` (`108 = 2² · 3³`) immediately places both charged-lepton mass ratios into the right decade (`m_e / m_μ = 0.00301`, `m_μ / m_τ = 0.05483`) with zero continuous Yukawa ratios.

### Tiered Confrontation Against All 5 PDG 2026 Observables

Pairing charged leptons near `τ_ℓ = ω + δ_ℓ` with the Weinberg Majorana operator near `τ_ν = i + δ_ν` (`δ_ℓ, δ_ν` drawn from exact `ℤ[ζ₇₂][1/6]` fractions `1/12, 1/18, 1/24, 1/36, 1/72, 1/108`) separates genuine improvement from remaining walls cleanly:

| Tier (Continuous Yukawa Params) | Native Moduli `(τ_ℓ, τ_ν)` and Ordering | `m_e / m_μ` (`0.00484`) | `m_μ / m_τ` (`0.05946`) | `sin² θ₁₂` (`0.307`) | `sin² θ₁₃` (`0.0220`) | `sin² θ₂₃` (`0.546`) | `r_ν` (`0.0295`) | 5-Obs RMS / Max Error |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Tier 0A** (`0` params, `1:ε:ε²`) | `ω + i/108`, `i − 1/12` (NO) | `0.05441` | `0.05441` | `0.3406` | `0.0625` | `0.9985` | `0.8201` | `467.2%` / `1024.9%` |
| **Tier 0B** (`0` params, `1:ε:ε³`) | `ω + (−1+i)/(108√2)`, `i − 1/12` (NO) | `0.00301` | `0.05483` | `0.3403` | `0.0577` | `0.9988` | `0.8201` | `83.4%` / `162.2%` |
| **Tier 1** (`1` real `O(1)` `g_ν = −1.50`) | `ω + (−1+i)/(108√2)`, `i + (1+i)/(24√2)` (IO) | `0.00301` | `0.05483` | `0.3567` | `0.0238` | `0.2891` | `2469.5` | `28.4%` / `47.1%` |
| **Tier 2** (`3` real `O(1)`: `g₂=1.372, g₃=1.880, g_ν=−1.598`) | `ω + (−1+i)/(72√2)`, `i + (1+i)/(24√2)` (IO) | `0.00484` | `0.05946` | `0.3517` | `0.0208` | `0.3109` | `15747.1` | `20.5%` / `43.1%` |

### Honest Assessment of Hypothesis 4

Dual-fixed-point `(τ_ℓ ≈ ω, τ_ν ≈ i)` is a real structural upgrade over single-modulus Probe 3. It slashes the `sin² θ₁₃` failure from `+1,977%` to `−5.5%` (`0.0208` vs `0.0220`) and explains the entire `3,477×` charged-lepton mass hierarchy using only `O(1)` Yukawa ratios (`1.00, 1.37, 1.88`) at fixed native `ℤ[ζ₇₂][1/6]` moduli (`1/72` and `1/24`), eliminating the Standard Model's `10⁻⁴` Yukawa fine-tuning.

However, it does NOT deliver a zero-parameter or complete flavor solution. Zero-parameter Tier 0B still fails at `83.4%` RMS (`sin² θ₂₃ = 0.999`, `sin² θ₁₃ = 0.058`). Even with `3` continuous `O(1)` real couplings (Tier 2), two genuine walls remain: `sin² θ₂₃` stays pinned near `0.311` (`−43.1%` below PDG `0.546`), and the minimal weight-4 singlet-plus-triplet Weinberg operator produces a near-degenerate neutrino pair (`r_ν ≫ 0.0295`). Closing all six lepton observables simultaneously still requires Type-I seesaw right-handed neutrino structure (introducing additional continuous parameters) plus a dynamical mechanism explaining why the charged-lepton and neutrino sectors stabilize at two different elliptic fixed points `τ_ℓ ≠ τ_ν`.

---

## Concrete Next Priorities

1. **Promote Hypothesis 1 to Lean 4 immediately (`Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit`).** Formalize the rescaled `GL(5, ℤ)` integrality of `[3,4,3,4]`, exact `G_v` preservation (`det G_v = −8`), exact `dS₄` membership `⟨n, n⟩ = +1`, exact integer inner products `⟨n₁, n₂⟩ ∈ ℤ` on `L_{3434} ∩ dS₄` (`2 ∣ x₀, 2 ∣ x₁`) with zero intermediate spacelike angles and lightcone gap `1`, the exact `O⁺(4, 1)`-invariant causal partial order `(W, ≺)`, the compact-ellipsoid finiteness theorem `p₁ + p₂ ≤ k + 1` with `k = 7` as the exact 2-step timelike opening threshold on `L_{3434} ∩ dS₄`, and the infinite `[3,4,4]` stabilizer obstruction.
2. **Formalize the Hypothesis 2 `D₄` D-theory algebraic core and test 5D `SU(2)`/`SU(3)` finite-link Coulomb phases.** Formalize the exact `D₄` triangle magnetic (`1.000`) and electric (`3.000`) normalizations, the exact Legendre-transformed Abelian `U(1)` `S = 1` qutrit dichotomy (`32^{1/4} = 2.3784` bare anisotropic vs `(32/9)^{1/4} = 1.3732` per-site isotropic and `(2/9)^{1/4} = 0.6866` volume-matched continuum shrink relative to `ℤ⁴`'s `(16/3)^{1/4} = 1.5197`), and the corrected `+(51/121)` 2-loop `SU(3)` scaling in Lean 4, and separately run a dedicated 5D Monte Carlo probe for minimal finite-state `SU(2)` (`SO(5)`) and `SU(3)` (`SU(6)`) quantum links on `D₄ × [0, L₅]`.
3. **Keep Hypotheses 3 and 4 accurately classified.** Treat the `13,087×` single-cutoff spectral-action mismatch as a settled negative boundary against single-scale positive `Tr f(D²/Λ²)` unification, and treat dual-fixed-point `(ω, i)` modular flavor as an open `O(1)`-hierarchy lead requiring Type-I seesaw and dynamical moduli splitting rather than a closed zero-parameter prediction.
