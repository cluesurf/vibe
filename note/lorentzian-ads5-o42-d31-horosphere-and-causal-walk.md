# Lorentzian `AdS₅` Parent `O(4, 2; ℤ)` on `D_{3, 1} ⊕ U` and Strictly Causal `c = 1` Dirac Walks

This technical audit tests whether passing from the Euclidean 5D hyperbolic parent `O(5, 1; ℤ)` (`{3, 3, 3, 4, 3}`) to the intrinsic Lorentzian `AdS₅` conformal parent `O(4, 2; ℤ)` acting on `L_{4, 2} = D_{3, 1} ⊕ U` resolves the Wick-rotation wall cleanly without losing mathematical rigor or concealing structural trade-offs. All four experiments run deterministically with zero external dependencies, zero PRNGs, and zero fitted parameters.

All calculations live in [code/physics/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts](../code/physics/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts) and execute with fail-closed invariant checks via [test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts](../test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts):

```sh
node --experimental-strip-types test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts
```

The complete suite runs in `0.12 s` and passes all fail-closed assertions (`0` failures).

---

## Executive Verdict

| Audit | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1. Lorentzian `AdS₅` Lattice `L_{4, 2} = D_{3, 1} ⊕ U` and Null Horosphere** | `L_{4, 2}` has exact signature `(4, 2)` (`det G_basis = +4`, even lattice) and slices the `24` minimal `D₄` vectors under Minkowski `η` into `6` future null rays (`c = 1` regular 3D octahedron), `12` spacelike `D₃` links, and `6` past null rays. Evenness of `D_{3, 1}` guarantees exact integer Eichler-Siegel translations `T_v ∈ SO⁺(L_{4, 2})`, giving the exact cusp stabilizer `D_{3, 1} ⋊ O⁺(3, 1; ℤ)` with zero Wick rotation | Ambient `det G = +1`, sig `(4, 2)`. Lattice basis `det B = 2`, `det G_basis = +4`, all diagonal entries even. `40` `T_v` matrices tested: `0` Gram or lattice-basis errors, `det = +1`, `T_v u_∞ = u_∞`, `12` null rays `(T_v − I)² = 0`, `12` spacelike `(T_v − I)³ = 0`, all `576` products `T_v T_w = T_{v+w}` exact, `96` Poincaré semidirect pairs `(Λ ⊕ I₂) T_v (Λ⁻¹ ⊕ I₂) = T_{Λ v}` exact (`0` errors), all `24` special conformal `K_v = J T_v J ∈ SO⁺(L_{4, 2})` (`0.00` Möbius error), pure-integer `H_v = T_v K_{−v}` has exact minimal polynomial `(H − I)(H² − 7H + I) = 0` with leading eigenvalue `φ⁴ = (7 + 3√5)/2` (`err = 8.88 × 10⁻¹⁶`) | **EXACT INTRINSIC LORENTZIAN HOROSPHERE CLOSURE** (Eliminates Wick rotation completely for spacetime translations, boosts, inversions, and special conformal transformations. Diagonal radial dilatations `D_λ` over `U` require extending `ℤ` to algebraic units `ℤ[√2]` or `ℤ[φ²]`, whereas pure `ℤ` contains non-diagonal hyperbolic scalings like `T_v K_{−v}` with eigenvalue `φ⁴`) |
| **Test 2. Infinite-Order Integer Lorentz Boosts and `SU(2, 2)` Twistor Lift** | Explicit diagonal integer boosts `Λ_{xy}, Λ_{yz}, Λ_{zx}` (`γ = 3`, rapidity `arcosh(3)`) and `Λ_{111}` (`γ = 7`) lie in `SO⁺(3, 1; ℤ)` preserving `D_{3, 1}` identically. The three `γ = 3` boosts generate a Zariski-dense infinite subgroup of `SO⁺(3, 1)`. All `24` minimal translations, all `4` boosts, proper conformal inversion `J_+`, special conformal maps `K_v`, and dilatations `D_λ` lift explicitly into `SU(2, 2)` on `∧² ℂ⁴` | All `4` boosts: `det = +1`, `Λᵀ η Λ = η`, `D_{3, 1}` and `L_{4, 2}` basis exact, `Tr(Λ⁸)` matches `2 + 2 cosh(8 ξ)` to `1.40 × 10⁻¹⁵`. Lie-algebra Gram of `{K_{xy}, K_{yz}, K_{zx}, [K_{xy}, K_{yz}], [K_{yz}, K_{zx}], [K_{zx}, K_{xy}]}` has exact eigenvalues `[0.50, 1.00, 1.00, 2.00, 2.00, 4.00]` (full rank `6 = dim 𝔰𝔬(3, 1)`), discrete commutator `[Λ_{xy}, Λ_{yz}] ≠ I` (`Tr = 1`). `Λ_{111}` lifts to pure Gaussian-integer `A_{111} ∈ SL(2, ℤ[i])` (`0.00` err). `SU(2, 2)` lifts: reality err `0.00`, Pfaffian err `1.78 × 10⁻¹⁵`, `g_{J_+}² = −I₄` (`0.00` err), all `24` `T_v` lift err `≤ 2.22 × 10⁻¹⁶`, all boosts and conformal maps lift err `≤ 5.33 × 10⁻¹⁵` | **EXACT DISCRETE LORENTZ AND TWISTOR CLOSURE** (Pure coordinate-axis integer boosts do not exist because `γ² − (βγ)² = 1` has no nontrivial integer solution, so pure-axis `γ = 3` boosts live in `ℤ[√2]`, while `[1, 1, 0]` and `[1, 1, 1]` diagonal boosts live strictly inside `GL(4, ℤ)`) |
| **Test 3. Strictly Causal `c = 1` Unitary Dirac and Weyl Walks on `D_{3, 1}`** | Both the split-step Weyl/Dirac walk (`W = S_z S_y S_x`, massive `U_D`) and a true 1-step `6`-ray octahedral Weyl (`6 × 6`) and massive Dirac (`12 × 12`) walk run directly on the `6` future null rays of `D_{3, 1}` with exact unitarity, exact `c = 1` causality (`0.0` superluminal probability), and exact local `U(1)` and non-abelian `SU(3)` gauge covariance with zero Wick rotation | Unitarity err `≤ 6.73 × 10⁻¹⁶`. `32³` BZ scan of `W(p⃗)`: `8` `E = 0` and `8` `E = π` cones in `[-π, π)³`, bijecting under `p⃗ → p⃗ + (π, π, π)` to `8` distinct physical cones in `BZ(D₃)` (`4` right + `4` left, `∑ χ = 0`). 1-step `6`-ray `U_{Weyl, 6}`: `det(I₆ − U₆) = (64/9)(s₁²c₂²c₃² + c₁²s₂²c₃² + c₁²c₂²s₃²)` verified to `4.47 × 10⁻¹⁵`, exact origin speed `c = 1/3` (`O_h` err `3.10 × 10⁻¹⁷`), `1` isolated origin cone plus `94` axial `E = 0` nodal points from `E = π` flat spectator lines (`0` non-axial spurious zeros). Curved `U(1)` and `SU(3)` position-space walks (`L = 4`, `32` sites/slice, `192` null links/step): `20`-step reversibility `≤ 8.41 × 10⁻¹⁵`, outside-lightcone probability `= 0` at `T = 1, 2`, local gauge covariance `≤ 5.72 × 10⁻¹⁶` | **EXACT CAUSAL GAUGED UNITARITY WITH HONEST DOUBLING AND ISOTROPY BOUNDARIES** (1. A `2`-component 1-step 6-ray octahedral unitary walk cannot exist. 2. Asymmetric `S_z S_y S_x` has `O(p)` parity-breaking speed anisotropy along `[1, 1, 1]` with slope `1.021`, repaired to `O(p²)` with slope `2.000` by symmetrizing or using `U_{Weyl, 6}`. 3. Because the `6` null rays form only a 3D spherical 3-design, 1-step causal walks have `O(p⁴)` anisotropy in `E²`, not `O(p⁶)`. 4. Periodic spatial lattices still obey Nielsen-Ninomiya doubling or axial `E = π` spectator lines) |
| **Test 4. Dual Signature Comparison `O(5, 1; ℤ)` vs `O(4, 2; ℤ)`** | `O(4, 2; ℤ)` eliminates Wick rotation natively, but ANY `AdS₅` point `c` (`Q(c) < 0`) has indefinite orthogonal complement `c^⊥` of signature `(4, 1)` and infinite non-compact stabilizer `Stab(c) ⊃ ⟨Λ_{xy}, Λ_{yz}, Λ_{zx}⟩`, obstructing any finite-volume 5-orthoplex cell tiling of `AdS₅`. Meanwhile both signatures live on the exact same `D₄ ⊕ U` arithmetic lattice (`|det| = 4`, `6 + 12 + 6 = 24` slicing, shared `arcosh(3)` and `φ⁴` scales) | `O(5, 1; ℤ)` `{3, 3, 3, 4, 3}`: `det G_v = −4`, `c₀^⊥` sig `(5, 0)`, compact `|W(B₅)| = 3,840`, Euclidean `D₄` horosphere sig `(4, 0)`. `O(4, 2; ℤ)` `c_AdS = (0, 0, 0, 0, 1, −1)`: `Q = −2`, `c_AdS^⊥` sig `(4, 1)`, all `3` boosts fix `c_AdS`, `10` distinct powers `Λ^1..Λ^{10}` with `Tr(Λ^{10}) = 45,239,078`. Compact stabilizers in `O(4, 2; ℤ)` occur ONLY on maximal negative 2-planes `P` (`P^⊥` sig `(4, 0)`, giving the `8D` Riemannian symmetric space `SO(4, 2)/(SO(4) × SO(2))`, not `5D` `AdS₅`). 4th-moment isotropy: `6` null rays `+2.0`, `12` `D₃` links `−4.0`, `2:1` sum `0.0` | **EXACT DUAL-SIGNATURE COMPLEMENTARITY** (`O(5, 1; ℤ)` supplies compact 5-orthoplex `32`-facet `Spin(10)` cells, `S₃` 3-coloring, and `O(p⁶)` 4D Euclidean isotropy, while `O(4, 2; ℤ)` supplies the intrinsic Lorentzian `D_{3, 1}` lightcone horosphere, discrete Poincaré boosts, `SU(2, 2)` twistors, and strictly causal gauged Dirac evolution without Wick rotation) |

---

## Test 1 Lorentzian `AdS₅` Parent Lattice `L_{4, 2} = D_{3, 1} ⊕ U`

### Exact Signature `(4, 2)` Lattice and `6 + 12 + 6 = 24` Null Lightcone Slicing

Equip `ℝ^{4, 2}` with coordinates `(x₀, x₁, x₂, x₃, a, b)` and ambient Gram matrix `G_{4, 2} = diag(−1, 1, 1, 1) ⊕ [[0, 1], [1, 0]]`, whose eigenvalues are `{−1, −1, 1, 1, 1, 1}` (exact signature `(4, 2)`, `det G_{4, 2} = +1`). Inside `ℤ⁶`, define the even sublattice `L_{4, 2} = D_{3, 1} ⊕ U` by the parity constraint `x₀ + x₁ + x₂ + x₃ ≡ 0 (mod 2)`. In the explicit `ℤ`-basis `B_{4, 2}` with columns `(1, −1, 0, 0, 0, 0)`, `(0, 1, −1, 0, 0, 0)`, `(0, 0, 1, −1, 0, 0)`, `(0, 0, 1, 1, 0, 0)`, `u_∞ = (0, 0, 0, 0, 1, 0)`, and `u₀ = (0, 0, 0, 0, 0, 1)`:

- `det(B_{4, 2}) = 2`, confirming index `2` inside `ℤ⁶`.
- The lattice Gram matrix `G_basis = B_{4, 2}ᵀ G_{4, 2} B_{4, 2}` has exact determinant `det(G_basis) = +4`, signature `(4, 2)`, and all diagonal entries even `(0, 2, 2, 2, 0, 0)`.

Evaluating the `24` minimal Euclidean `D₄` vectors `v = (±1, ±1, 0, 0)` (and coordinate permutations) directly under the Minkowski quadratic form `η(v, v) = −v₀² + v₁² + v₂² + v₃²` produces an exact lightcone partition:

1. **`6` future null rays (`v₀ = +1`, `η(v, v) = 0`):** `(+1, ±1, 0, 0)`, `(+1, 0, ±1, 0)`, and `(+1, 0, 0, ±1)`. Every ray satisfies `|Δx⃗| / Δt = 1` (`c = 1` exact), and the `6` spatial tips form a regular 3D octahedron (`12` edges of squared length `2` and `3` antipodal pairs of squared length `4`).
2. **`12` spacelike `D₃` (3D FCC) links (`v₀ = 0`, `η(v, v) = +2`):** `(0, ±1, ±1, 0)` and spatial permutations.
3. **`6` past null rays (`v₀ = −1`, `η(v, v) = 0`):** `(−1, ±1, 0, 0)`, `(−1, 0, ±1, 0)`, and `(−1, 0, 0, ±1)`.

### Exact Eichler-Siegel Horosphere `D_{3, 1} ⋊ O⁺(3, 1; ℤ)` and Conformal Generators

Fixing the null boundary cusp `u_∞ = (0, 0, 0, 0, 1, 0)` (`u_∞² = 0`), every `v ∈ D_{3, 1}` satisfies `η(v, v) ≡ v₀ + v₁ + v₂ + v₃ ≡ 0 (mod 2)`, so `(1/2) η(v, v) ∈ ℤ` identically. By contrast, an odd-parity vector such as `(1, 0, 0, 0) ∉ D_{3, 1}` has `η = −1` and fails half-integer integrality. Consequently, the Eichler-Siegel horospherical translation

$$T_v(x, a, b) = \left(x + b v,\; a - \eta(v, x) - \frac{b}{2}\eta(v, v),\; b\right)$$

is an exact integer matrix in `SO⁺(L_{4, 2}) ⊂ GL(6, ℤ)` both in ambient coordinates and after conjugation by `B_{4, 2}`. Direct integer matrix checks across `40` vectors (all `24` minimal vectors plus `16` timelike and composite vectors in `D_{3, 1}`) verify with literally `0` integer error:

- `det(T_v) = +1`, `T_vᵀ G_{4, 2} T_v = G_{4, 2}`, `B_{4, 2}⁻¹ T_v B_{4, 2} ∈ GL(6, ℤ)`, and `T_v u_∞ = u_∞`.
- Exact unipotency: `(T_v − I₆)² = 0` for all `12` null rays (`η(v, v) = 0`), and `(T_v − I₆)² ≠ 0` with `(T_v − I₆)³ = 0` for all `12` spacelike `D₃` links (`η(v, v) = +2`).
- Exact abelian translation law `T_v T_w = T_{v + w}` across all `24 × 24 = 576` minimal pairs and exact projective lightcone action `T_v X(x) = X(x + v)` on `X(x) = (x, −(1/2) η(x, x), 1)`.
- Exact discrete Lorentzian Poincaré semidirect product `(Λ ⊕ I₂) T_v (Λ⁻¹ ⊕ I₂) = T_{Λ v}` across all `4 × 24 = 96` pairs of integer boosts and minimal translations (`0` errors).
- Conformal inversions `J = I₄ ⊕ [[0, 1], [1, 0]] ∈ O(L_{4, 2})` (`det = −1`, swaps `u_∞ ↔ u₀`) and proper `J_+ = diag(−1, 1, 1, 1) ⊕ [[0, 1], [1, 0]] ∈ SO⁺(L_{4, 2})` (`det = +1`, preserves negative 2-plane orientation), yielding exact special conformal integer matrices `K_v = J T_v J ∈ SO⁺(L_{4, 2})` matching the exact 4D Möbius map `x ↦ (x − (1/2) x² v) / (1 − η(v, x) + (1/4) x² v²)` to `0.00` error.
- Exact diagonal radial dilatations `D_λ = I₄ ⊕ diag(λ, λ⁻¹)` over algebraic units `λ ∈ {1 + √2, 3 + 2√2, φ² = (3 + √5)/2}` satisfy `D_λᵀ G D_λ = G` and `D_λ T_v D_λ⁻¹ = T_{λ v}` to `0.00` error. Inside pure `ℤ`, the composite hyperbolic element `H_v = T_v K_{−v} ∈ SO⁺(L_{4, 2})` for `v = (0, 1, 1, 0)` has `det = +1`, `Tr = 11`, exact integer minimal polynomial `(H_v − I₆)(H_v² − 7 H_v + I₆) = 0`, and leading scaling eigenvalue `(7 + 3√5)/2 = φ⁴ = (e^{d_cell})²` (`err = 8.88 × 10⁻¹⁶`).

---

## Test 2 Integer Lorentz Boosts and Penrose Twistor `SU(2, 2)` Lift

### Infinite-Order Pure-Integer Boosts and Zariski Density in `SO⁺(3, 1)`

Pure coordinate-axis integer Lorentz boosts do not exist because `γ² − (βγ)² = 1` has no nontrivial integer solution (`γ = 3` requires `βγ = 2√2 ≈ 2.828427 ∉ ℤ`). Boosting along spatial diagonals splits `8 = 2² + 2²` and `48 = 4² + 4² + 4²` over `ℤ`, producing four explicit pure-integer orthochronous boosts in `SO⁺(3, 1; ℤ)` preserving both `η` and `D_{3, 1}` identically:

| Boost Matrix | Spatial Direction | `γ` | Rapidity `ξ` | `Tr(Λ⁸)` Exact | `SL(2, ℂ)` Lift Max Error |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `Λ_{xy}` | `[1, 1, 0] / √2` | `3` | `arcosh(3) = 1.762747` | `1,331,716` (`err 1.40 × 10⁻¹⁵`) | `8.88 × 10⁻¹⁶` (`SL(2, ℤ[i, 1/√2])`) |
| `Λ_{yz}` | `[0, 1, 1] / √2` | `3` | `arcosh(3) = 1.762747` | `1,331,716` (`err 1.40 × 10⁻¹⁵`) | `4.44 × 10⁻¹⁶` (`SL(2, ℤ[i, 1/√2])`) |
| `Λ_{zx}` | `[1, 0, 1] / √2` | `3` | `arcosh(3) = 1.762747` | `1,331,716` (`err 1.40 × 10⁻¹⁵`) | `4.44 × 10⁻¹⁶` (`SL(2, ℤ[i, 1/√2])`) |
| `Λ_{111}` | `[1, 1, 1] / √3` | `7` | `arcosh(7) = 2.633916` | `1,416,317,956` (`err 1.35 × 10⁻¹⁵`) | `0.00` (`[[3, 1 − i], [1 + i, 1]] ∈ SL(2, ℤ[i])`) |

**Zariski density proof:** Because `Λ_{xy}`, `Λ_{yz}`, and `Λ_{zx}` are infinite-order hyperbolic boosts (eigenvalues `{1, 1, 3 + 2√2, 3 − 2√2}`), the Zariski closure of `⟨Λ_{xy}, Λ_{yz}, Λ_{zx}⟩` inside `SO(3, 1)` contains the full 1-parameter boost subgroups generated by `K_{xy}, K_{yz}, K_{zx} ∈ 𝔰𝔬(3, 1)`. Forming the `6`-element Lie set `{K_{xy}, K_{yz}, K_{zx}, [K_{xy}, K_{yz}], [K_{yz}, K_{zx}], [K_{zx}, K_{xy}]}` yields a `6 × 6` Gram matrix with exact strictly positive eigenvalues `[0.50, 1.00, 1.00, 2.00, 2.00, 4.00]`, proving full rank `6 = dim 𝔰𝔬(3, 1)`. The discrete commutator `[Λ_{xy}, Λ_{yz}]` is nontrivial in `SO⁺(3, 1; ℤ)` (`Tr = 1`, exact Thomas-Wigner precession).

### Exact Penrose Twistor `2`-to-`1` Lift `SU(2, 2) ↠ SO⁺(4, 2)`

With Hermitian twistor form `Φ = [[0, I₂], [I₂, 0]]`, embedding `ℝ^{4, 2}` into `∧² ℂ⁴` via `W(x, a, b) = [[√2 a ε, i X(x) ε], [−i (X(x) ε)ᵀ, −√2 b ε]]` satisfies the exact reality involution `Φ W*̄ Φ = W` (`0.00` error) and exact Pfaffian quadratic form `−Pf(W) = η(x, x) + 2 a b` (`err = 1.78 × 10⁻¹⁵`). Under the exterior-square action `W ↦ g W gᵀ`:

- All `24` minimal `D_{3, 1}` translations `T_v` lift to `g_{T_v} = [[I₂, −(i/√2) X(v)], [0, I₂]] ∈ SU(2, 2)` (`max SU(2, 2) err = 0.00`, `max lift err = 2.22 × 10⁻¹⁶`).
- All `4` integer Lorentz boosts (and the non-abelian product `Λ_{xy} Λ_{yz}`) lift via `g_Λ = diag(A_Λ, (A_Λ†)⁻¹) ∈ SU(2, 2)` (`max lift err = 5.33 × 10⁻¹⁵`).
- Proper conformal inversion `J_+` lifts to `g_{J_+} = [[0, −i I₂], [−i I₂, 0]] ∈ SU(2, 2)` (`lift err = 2.22 × 10⁻¹⁶`), satisfying `g_{J_+}² = −I₄` (`0.00` error) while `J_+² = +I₆`, exhibiting the exact `2`-to-`1` spinor double cover directly.
- Special conformal maps `K_v` lift via `g_{K_v} = [[I₂, 0], [−(i/√2) X(P_T v), I₂]]` (`lift err = 2.22 × 10⁻¹⁶`) and radial dilatations `D_λ` lift via `g_{D_λ} = diag(√λ I₂, (1/√λ) I₂)` (`lift err = 4.44 × 10⁻¹⁶`).

---

## Test 3 Strictly Causal `c = 1` Unitary Dirac Walks on `D_{3, 1}`

### Split-Step Weyl and Massive Dirac Walk on `D_{3, 1}`

Each factor `S_j(p_j) = exp(−i p_j σ_j)` hops strictly along two opposite future null rays `(+1, ±ê_j)` of `D_{3, 1}`, flipping `D₃` parity `even ↔ odd` at every substep. Composing `W(p⃗) = S_z(p₃) S_y(p₂) S_x(p₁)` and `U_D(p⃗, m) = exp(−i m γ⁰)(W(p⃗) ⊕ W†(p⃗))` gives exact unitarity (`err = 2.22 × 10⁻¹⁶`) and exact closed-form dispersion

$$\cos E(\vec{p}) = \cos(m)\,\bigl(\cos p_1 \cos p_2 \cos p_3 + \sin p_1 \sin p_2 \sin p_3\bigr)$$

verified against direct `4 × 4` unitary diagonalization to `4.44 × 10⁻¹⁶` (`rest energy err = 0.00`, massive `m = 0.25` small-`p` slope `2.0000` for `E² − m²`). Scanning all `32³ = 32,768` Brillouin-zone points at `m = 0` finds:

- **Exact doubler count:** `8` zeros at `E = 0` and `8` zeros at `E = π` in `[-π, π)³`. Because `D_{3, 1}` shifts spatial parity by `(1, 0, 0)` every step, the FCC reciprocal vector `(π, π, π)` maps `E = 0` bijectively onto `E = π`, leaving **`8` distinct physical Weyl cones in `BZ(D₃)`**: `4` right-handed (`χ = +1`, `det J = +1`) at `(0, 0, 0)`, `(−π, −π, 0)`, `(−π, 0, −π)`, `(0, −π, −π)` and `4` left-handed (`χ = −1`, `det J = −1`) at `(π/2, π/2, π/2)` and its three even-minus sign flips, with exact Nielsen-Ninomiya cancellation `∑ χ = 4 − 4 = 0`.
- **Honest parity-breaking artifact of asymmetric `S_z S_y S_x`:** The `sin p₁ sin p₂ sin p₃` term breaks `p⃗ ↦ −p⃗` at `O(p³)` in `E²`, producing `O(p)` speed-of-light anisotropy along `[1, 1, 1]` (`|c − 1| = 4.86 × 10⁻³` at `p = 0.025`, log slope `1.021`). Symmetrizing to the `6`-substep integer-hop walk `W_sym = S_x S_y S_z² S_y S_x` eliminates `sin p₁ sin p₂ sin p₃` identically (`parity err = 0.00`), restoring `O(p²)` speed isotropy (`3.47 × 10⁻⁵` at `p = 0.025`, log slope `2.000`).

### True 1-Step `6`-Ray Octahedral Weyl (`6 × 6`) and Massive Dirac (`12 × 12`) Walks

No `2`-component 1-step unitary walk can hop simultaneously along all `6` octahedral null rays because opposite-pair orthogonality `A_{+j}† A_{−j} = 0` and `A_{−j} A_{+j}† = 0` forces orthogonal 1D column and row spans (`u_{+j} ⊥ u_{−j}` and `v_{+j} ⊥ v_{−j}`) for each opposite pair, and cross-axis orthogonality forces each axis pair `(i, j)` into either `(u_{+i} ∥ u_{+j}, v_{+i} ⊥ v_{+j})` or `(u_{+i} ⊥ u_{+j}, v_{+i} ∥ v_{+j})`, which cannot close around the `K₃` 3-cycle of axes since `⊥ ∘ ⊥ = ∥` in `ℂ²`.

Passing natively to the `6`-ray helicity space `ℂ⁶` (one complex amplitude per future null ray of `D_{3, 1}`) with positive-helicity isometry `V_+` (`V_+† V_+ = (1/3) ∑ P_μ^+ = I₂`) and Hermitian unitary reflection coin `C_{Weyl, R} = 2 V_+ V_+† − I₆` yields the true 1-step strictly causal `6`-ray Weyl walk `U_{Weyl, 6}(p⃗) = C_{Weyl, R} S₆(p⃗)` (`unitarity err = 4.44 × 10⁻¹⁶`) and its massive `12 × 12` Dirac partner `U_{Dirac, 12}(p⃗, m)` (`unitarity err = 6.66 × 10⁻¹⁶`):

- Exact `O_h` symmetry (`axis err = 3.10 × 10⁻¹⁷`), exact `O(p²)` spectator cancellation giving origin Weyl speed `c = 1/3` (`err = 6.17 × 10⁻⁹` at `p = 10⁻³`), and exact `O(p²)` speed isotropy along `[1, 0, 0]`, `[1, 1, 0]`, and `[1, 1, 1]` (log slopes `2.000`, zero `O(p)` parity breaking).
- Massive `U_{Dirac, 12}` gives exact rest energy `E(0) = ±m` (`err = 1.11 × 10⁻¹⁶`) and effective continuum velocity `c_eff(m = 0.01) = 0.333311 → 1/3` (with finite-lattice `m a` renormalization `c_eff(0.25) = 0.319071`).
- Exact closed-form determinant identity verified across `32³` points to `4.47 × 10⁻¹⁵`:

$$\det\bigl(I_6 - U_{\text{Weyl}, 6}(\vec{p})\bigr) = \frac{64}{9}\Bigl(s_1^2 c_2^2 c_3^2 + c_1^2 s_2^2 c_3^2 + c_1^2 c_2^2 s_3^2\Bigr), \quad s_j = \sin\frac{p_j}{2},\; c_j = \cos\frac{p_j}{2}$$

This formula proves simultaneously that `p⃗ = (0, 0, 0)` is the unique isolated `E = 0` Weyl cone (`0` non-axial spurious zeros) and honestly exposes `3` axial `E = 0` nodal lines `(π, π, p₃)`, `(π, p₂, π)`, `(p₁, π, π)` (`94` grid points on `32³`), which are the `(π, π, π)`-folded images of `E = π` flat spectator bands along the coordinate axes.

### Position-Space `D_{3, 1}` Causal Walks Coupled to Curved `U(1)` and `SU(3)` Gauge Fields

On a periodic `L = 4` `D_{3, 1}` checkerboard (`32` sites per time slice, `192` directed future null links per step), placing deterministic curved `U(1)` and non-abelian `SU(3)` parallel transporters directly on the `6` future null rays yields exact Lorentzian gauged evolution with zero Wick rotation:

| Position-Space Gauged Causal Walk (`L = 4`) | Dim/Slice | Plaquette Curvature | `‖U†U − I‖` | `20`-Step Reversibility | Outside Lightcone `T = 1, 2` | Active Sites `T = 1` | Local Gauge Covariance |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1-step `6`-ray octahedral Weyl (`U(1)`) | `192` | `0.3216` | `6.73 × 10⁻¹⁶` | `8.08 × 10⁻¹⁵` | `0, 0` | `6` | `2.32 × 10⁻¹⁶` |
| 1-step `6`-ray octahedral Weyl (`SU(3)`) | `576` | `0.1744` | `6.35 × 10⁻¹⁶` | `8.41 × 10⁻¹⁵` | `0, 0` | `6` | `3.42 × 10⁻¹⁶` |
| 4-comp massive split-step Dirac (`U(1)`) | `128` | `0.3216` | `2.97 × 10⁻¹⁶` | `2.49 × 10⁻¹⁵` | `0, 0` | `4` | `3.26 × 10⁻¹⁶` |
| 4-comp massive split-step Dirac (`SU(3)`) | `384` | `0.1744` | `5.07 × 10⁻¹⁶` | `3.05 × 10⁻¹⁵` | `0, 0` | `4` | `5.72 × 10⁻¹⁶` |

---

## Test 4 Structural Comparison of Euclidean `O(5, 1; ℤ)` and Lorentzian `O(4, 2; ℤ)`

### The Non-Compact Point Stabilizer Wall in `O(4, 2; ℤ)`

In Euclidean `O(5, 1; ℤ)` (`{3, 3, 3, 4, 3}`), the base cell center `c₀` (`⟨c₀, c₀⟩ = −4`) has positive-definite orthogonal complement `c₀^⊥` of signature `(5, 0)`, yielding a compact finite stabilizer `W(B₅)` of order `3,840` and a finite-volume 5-orthoplex cell with `32 = 16_L + 16_R` `Spin(10)` facets and exact `S₃` 3-coloring.

In Lorentzian `O(4, 2; ℤ)` (`L_{4, 2} = D_{3, 1} ⊕ U`), ANY negative-norm vector representing a point in `AdS₅` (for instance `c_AdS = (0, 0, 0, 0, 1, −1)` with `Q(c_AdS) = −2`) has indefinite orthogonal complement `c_AdS^⊥` of signature **`(4, 1)`** (`4` positive eigenvalues, `1` negative eigenvalue). Direct matrix checks confirm that all three infinite-order boosts `Λ_{xy} ⊕ I₂`, `Λ_{yz} ⊕ I₂`, and `Λ_{zx} ⊕ I₂` fix `c_AdS` identically, with `10` distinct verified powers `Λ_{xy}^1..Λ_{xy}^{10}` (`Tr(Λ^{10}) = 45,239,078`), proving `|Stab_{O⁺(L_{4, 2})}(c_AdS)| = ∞`. Consequently:

- `O(4, 2; ℤ)` cannot tile `5D` `AdS₅` with finite-volume 5-orthoplex cells having compact point stabilizers.
- Compact stabilizers in `O(4, 2; ℤ)` occur only for maximal negative-definite `2`-planes `P` (`P^⊥` signature `(4, 0)`), which parametrize the `8D` Riemannian symmetric space `SO(4, 2) / (SO(4) × SO(2))`, not `5D` `AdS₅`.

### Exact Spherical 5-Design Isotropy Trade-Off and Shared Arithmetic Bridge

Computing the 4th-moment cubic anisotropy `((∑ x_i⁴) − 3 ∑_{i < j} x_i² x_j²) / 3` across the `D₄` slicing yields `+2.0000` for the `6` future null rays alone and `−4.0000` for the `12` spacelike `D₃` links alone, with exact cancellation `2(+2.0) + (−4.0) = 0.0000` in the `2:1` Euclidean `D₄` 24-shell. Because a strictly causal 1-step walk excludes spacelike `Δt = 0` hops, its nearest-neighbor step shell is a 3D spherical 3-design (`O(p⁴)` in `E²`) rather than a 4D spherical 5-design (`O(p⁶)` in Euclidean `D₄`).

| Property | Euclidean `O(5, 1; ℤ)` (`{3, 3, 3, 4, 3}`) | Lorentzian `O(4, 2; ℤ)` (`D_{3, 1} ⊕ U`) |
| :--- | :--- | :--- |
| Ambient lattice invariant | Rank `6`, even, `det = −4`, sig `(5, 1)` | Rank `6`, even, `det = +4`, sig `(4, 2)` |
| Horosphere geometry | Euclidean `D₄` (`+ + + +`), needs Wick/OS | Native Minkowski `D_{3, 1}` (`− + + +`), zero Wick rotation |
| Cusp stabilizer | `D₄ ⋊ W(F₄)` (finite point group `1,152`) | `D_{3, 1} ⋊ O⁺(3, 1; ℤ)` (infinite Zariski-dense boosts) |
| Conformal / spinor group | Euclidean `SO⁺(5, 1) ≅ PSL(2, ℍ)` | Lorentzian `SO⁺(4, 2) ≅ SU(2, 2) / ℤ₂` (Penrose twistors) |
| Bulk point stabilizer | Compact `W(B₅)` (order `3,840`), `32`-facet `Spin(10)` cell | Non-compact `SO⁺(4, 1)` (`|Stab| = ∞`), no finite 5-orthoplex cell |
| `24`-shell slicing and isotropy | `6 + 12 + 6 = 24`, 5-design `O(p⁶)` Euclidean | `6` null (`c = 1`) `+ 12` `D₃` `+ 6` past null, 1-step walk `O(p⁴)` |
| Shared algebraic scales | `arcosh(3)` in `[3, 4, 3, 4]`, `φ² = e^{d_cell}` in `{3, 3, 3, 4, 3}` | `arcosh(3)` exact integer boosts, `φ⁴` exact integer `T_v K_{−v}` |

Both signatures operate on the exact same underlying arithmetic lattice `D₄ ⊕ U` (`|det| = 4`, identical `24`-vector `6 + 12 + 6` slicing, shared `arcosh(3)` and `φ²`/`φ⁴` algebraic scales). Rather than replacing `O(5, 1; ℤ)`, `O(4, 2; ℤ)` serves as its exact Lorentzian conformal-twistor dual: `O(5, 1; ℤ)` supplies the compact 5-orthoplex `32`-facet `Spin(10)` internal geometry, `S₃` generation coloring, and OS-positive Euclidean path integral, while `O(4, 2; ℤ)` supplies the native Lorentzian `D_{3, 1}` null horosphere, exact discrete Poincaré boosts, `SU(2, 2)` twistors, and strictly causal `c = 1` gauged unitary Dirac evolution with zero Wick rotation.
