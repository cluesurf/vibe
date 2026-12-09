# Non-Cyclic Lorentz Protection and Chromatic Odometers on D4 and {3,4,3,4}

This technical dossier resolves the three open structural frontiers left after the local unitary odometer and bare-rule port-twist study in [covariant-multiloop-lorentz-protection.md](./covariant-multiloop-lorentz-protection.md). Those three frontiers are (1) whether finite non-cyclic zero-bit port-permutation words in `⟨B₈, C₁₂⟩` and `2T ⊂ W(F₄)⁺` can simultaneously annihilate all nine traceless symmetric rank-2 tensors `Sym²₀(ℝ⁴)` and the rank-4 quartic invariant `I₄(k)` while escaping cyclotron trapping via sign-lifted prefixes, together with exact universal ballistic speed ceilings and an honest asynchronous clock test, (2) exact global chromatic numbers `χ(D₄)`, `χ₂(D₄)`, `χ({3,4,3,4})`, and `χ₂({3,4,3,4})` paired with CRT-reversed prime-power compressed local unitary odometers below `12^k` and a compact 25-bank distance-2 coprime staircase, and (3) foliation-free `O⁺(4,1)` discrete hyperbolic boosts over `ℤ[√2]` acting on asynchronous causal-diamond unitary schedules with zero preferred Euclidean time slice.

Every numerical audit is produced by the zero-dependency Rust crate in [src/main.rs](../code/compute/physics/noncyclic-lorentz-odometer-rust/src/main.rs) (full artifact in [results-full.json](../code/compute/physics/noncyclic-lorentz-odometer-rust/results-full.json), `118.2 ms` full wall time, `61.0 ms` smoke wall time, `6/6` Rust unit tests passing with zero warnings and zero `unsafe`), mirrored by the deterministic strict TypeScript implementation in [noncyclic-lorentz-chromatic-odometer.ts](../code/physics/noncyclic-lorentz-chromatic-odometer.ts), audited across `5/5` fail-closed gates with `10/10` live perturbed-computation mutants killed (`0` survivors) in [noncyclic-lorentz-chromatic-odometer.ts](../test/verify/noncyclic-lorentz-chromatic-odometer.ts), and formalized by five constructive Lean `4.35.0` public headline theorems in [NoncyclicLorentzChromaticOdometer.lean](../code/proof/Vibe/NoncyclicLorentzChromaticOdometer.lean).

## Scope and Epistemic Boundaries

**Scope:** Exact subgroup census of `⟨B₈, C₁₂⟩ ⊂ W(F₄)⁺` (order `48`, projective order `24`) and exhaustive `2¹² = 4,096` sign-lift census on `2T / {±1} = A₄`, constructive proofs of sign-lift invariance on `Sym²` and `I₄`, the universal `O(4)` rank-2 Cauchy-Schwarz speed ceiling `‖V_eff‖_op ≤ 1 / 2` (saturated at length `8` by half-integer Hurwitz `H_half8`), the sharp `W(F₄)` joint rank-2 plus rank-4 diagonal ceiling `|(V_eff)_{μμ}| ≤ 5 / 12` (saturated with zero deflection by `H_iso24` and palindromic `H_pal48`), bit-exact `ℤ[ζ₉][1/6]` 0D single-dock reversibility and 2-particle 4-momentum conservation, candid asynchronous Floquet-clock desynchronization measurement, exact chromatic and distance-2 chromatic numbers `χ(D₄) = 4`, `χ₂(D₄) = 25` (via the exact perfect 1-code homomorphism `D₄ → 𝔽₅ × 𝔽₅`), `χ({3,4,3,4}) = 2` on Coxeter balls `B₁`, `B₂`, and `B₃`, and `χ₂(B₁) = χ₂(B₂) = 25`, CRT-reversed compressed local unitary odometers `(36, 48)` (`3×` below `144`), `(108, 144, 192)` (`9×` below `1,728`), and `(324, 432, 576, 768)` (`27×` below `20,736`) plus the compact `25`-bank coprime staircase (`p_i ≡ ±1 mod 12`, max register `3,012`), Galois-cyclotomic divisibility obstruction ingredients (`144 ∣ lcm`, odd-`q` parity), all `576` proper orthochronous discrete hyperbolic boosts `Λ_{ab} = k_a k_b ∈ SO⁺(4,1)` over `ℤ[√2]` (`det = +1`, `Λᵀ (2 B) Λ = 2 B`, light-cone invariance, Pell rapidity `cosh(2 η₁) = 17`, `528` non-abelian Thomas-Wigner pairs, closed 4-cell `{3,4,3,4}` square), and 8-port (`256`-dimensional, 4-dock square) causal-diamond asynchronous foliation invariance across `6` rival foliations (`< 5.45 × 10⁻¹⁶`) and boost-conjugacy equivariance.

**Does not prove:** Non-perturbative all-order continuum renormalization-group convergence in interacting 4D quantum field theory, asynchronous multi-dock ballistic coherence of 0-bit spatial port words without a synchronized global Floquet clock modulo `L` (explicitly disproved numerically here as `22.54%` drift collapse with `162.98°` deflection under spatially varying dock phases), exact polynomial-period zero-error `25`-bank asynchronous odometers for `G²(D₄)` (obstructed by the exponential `12^k` Galois-cyclotomic lower bound, resolved practically here by the `3,012`-state coprime staircase with uniform `5.34 × 10⁻⁴` pair bound), or continuous `SO⁺(3,1)` ultraviolet symmetry on a fixed discrete lattice.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | Sign-lift invariance of `Sym²` and `I₄`, universal `O(4)` rank-2 Cauchy-Schwarz speed ceiling `≤ 1 / 2` (saturated by `H_half8`), sharp `W(F₄)` joint rank-2 plus rank-4 diagonal ceiling `≤ 5 / 12` via exact short-root identity `|x| = 1 / 3 + x² − (1 / 3) q` (saturated by `H_iso24`), exact chromatic certificates `χ(D₄) = 4`, `χ₂(D₄) = 25` (`𝔽₅ × 𝔽₅`), `χ₂({3,4,3,4}) ≥ 25`, and bipartite `det(k_a) = −1`, exact CRT-reversed odometer bijections `(36, 48)` (`3×`) and `(324, 432, 576, 768)` (`27×`) across all asynchronous offsets plus prime-power divisibility (`144 ∣ lcm`) and odd-`q` parity obstruction, symbolic Kronecker spacelike commutation and Mazurkiewicz / Tomonaga-Schwinger causal-diamond foliation invariance plus boost-conjugacy equivariance, and exact `SO⁺(4,1)` over `ℤ[√2]` boost group closure, light-cone invariance, Pell rapidity `2 B(k_a² c₀, c₀) = −34`, closed 4-cell square, and non-abelian Thomas-Wigner precession | Five unconditional constructive Lean `4.35.0` public headline theorems in `Vibe.NoncyclicLorentzChromaticOdometer` (`0` sorry, `0` axioms beyond Lean core, `0` warnings) plus `10/10` live perturbed-computation mutants killed |
| Tier B | Complete `⟨B₈, C₁₂⟩` subgroup census (`48` elements, `24` projective, mask `2,175` yielding `V_eff = (1 / 12) I₄`), exhaustive `4,096` `A₄` sign-lift census (`160` zero-deflection masks, max `1 / 3` at mask `16`, max operator norm `√7 / 6` at mask `0`), bit-exact `ℤ[ζ₉][1/6]` 0D forward+rewind reversibility across all `7` words up to `H_pal48`, asynchronous clock desynchronization collapse (`22.54%` drift, `162.98°` deflection), explicit `D₄` torus (`L = 4, 5, 6, 8`) and `{3,4,3,4}` Coxeter ball (`B₁, B₂, B₃`) coloring audits, explicit 1-loop `L = 6` and 2-loop `L = 4` dephasing contrast across `5` regimes (`CRT 4-bank` to `9.97 × 10⁻¹⁸` / `3.90 × 10⁻¹⁸`, `25`-bank coprime to `1.46 × 10⁻⁵` / `3.89 × 10⁻⁶`), all `576` boost checks, and live `256`-dim 8-port causal-diamond unitary verification across `6` rival foliations (`5.44 × 10⁻¹⁶`) and acausal swap control (`0.3525`) | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust unit tests, and independent strict TypeScript live cross-checks (`< 10⁻¹⁰` parity) |
| Tier C | Non-perturbative continuum RG convergence in 4D QFT, spontaneous nucleation of synchronized Floquet port-permutation clocks without a shared clock, and whether hyperbolic `{3,4,3,4}` admits a finite-index uniform distance-2 coloring at arbitrary radius `R ≥ 3` matching the `K₂₅` clique lower bound | Explicitly open structural questions documented candidly without overclaim |

## 1. Non-Cyclic Zero-Bit Words and Sign-Lift Ballistic Speed Ceilings

Previous analysis showed that no single cyclic element of `W(F₄)⁺` annihilates both `Sym²₀(ℝ⁴)` and `I₄(k)` simultaneously, and that iterating `B₈` or `C₁₂` traps multi-dock trajectories completely (`∑ B₈^t = 0`, `∑ C₁₂^t = 0`, zero net ballistic drift across all `24` `D₄` root ports). Part 1 resolves both obstructions for finite non-cyclic 0-bit port-permutation words `g_t ∈ W(F₄)⁺` via the **sign-lift identity** (`thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings`):

```text
For every R in O(4), symmetric T, vector k, and sign eps in {+1, -1}:
  (eps R) T (eps R)^T = R T R^T        (quadratic Sym^2 average unchanged)
  I_4((eps R) k)      = I_4(R k)       (quartic rank-4 average unchanged)
  V_eff = (1 / L) sum_{t=0}^{L-1} eps_t H_t   (linear ballistic drift unlocked)
```

Selecting signs `ε_t ∈ {+1, −1}` on the cumulative frame prefix `H_t = g_t ··· g₁ ∈ W(F₄)⁺` (realized physically by step permutations `g_t = H_t H_{t-1}⁻¹ ∈ W(F₄)⁺` with zero added Hilbert bits) leaves all quadratic and quartic averages strictly invariant while flipping the signed displacement contributions `ε_t H_t v`.

### Universal Ballistic Speed Ceilings

Sign lifts escape cyclotron trapping completely, yet `O(4)` and `W(F₄)` still enforce two exact, tight universal speed ceilings proved constructively in Lean:

1. **General `O(4)` Rank-2 Cauchy-Schwarz Ceiling (`≤ 1 / 2`):** Any finite `O(4)` sequence `{H_t}_{t=0}^{L-1}` whose average kills all `9` traceless symmetric tensors `Sym²₀(ℝ⁴)` obeys `∑_t (v · H_t u)² = (L / 4) ‖v‖² ‖u‖²`, so Cauchy-Schwarz forces `‖V_eff‖_op ≤ 1 / 2`. This bound is **tightly saturated** at length `L = 8` by the half-integer Hurwitz family `H_half8 = {L(u₄), ..., L(u₁₁)} ⊂ 2T`: it kills all `Sym²₀` identically (`0.0`) with exact zero-deflection drift `V_eff = (1 / 2) I₄` (`48 √2 = 67.8823` over `96` beats), at the exact cost of leaving rank-4 `I₄` nonzero (`0.25`).
2. **Sharp `W(F₄)` Joint Rank-2 and Rank-4 Diagonal Ceiling (`≤ 5 / 12`):** Every entry `x = (H_t)_{μμ}` of a `W(F₄)` matrix belongs to `{±1, 0}` on Type-A integer rows (`q = 1`) or `{±1 / 2}` on Type-B half-integer rows (`q = 1 / 4`), satisfying the exact pointwise identity `|x| = 1 / 3 + x² − (1 / 3) q` on all five `(x, q)` pairs. Summing over `L` steps with rank-2 isotropy (`∑ x² = L / 4`) and rank-4 isotropy (`∑ q = L / 2`) proves `|(V_eff)_{μμ}| ≤ 5 / 12` for **every** finite `W(F₄)` sequence annihilating both `Sym²₀` and `I₄`.

### Subgroup Censuses and Exact Saturating Words

- **`⟨B₈, C₁₂⟩ ⊂ W(F₄)⁺` subgroup census:** Exact order `48` (index `12` in `W(F₄)⁺`), projective order `24` (`8` Type-A integer plus `16` Type-B half-integer, exact `1 / 3 : 2 / 3` ratio), `21` traceless and `3` nonzero-trace projective elements (`{I, C₁₂², C₁₂¹⁰}`), `6 / 24` overlap with left-Hurwitz `2T`, max word length `6`, full 48-element sum `0.0`. Its index-2 subgroup `⟨C₁₂², B₈², B₈ C₁₂⟩` (proj `12`) kills `I₄` (`1.11 × 10⁻¹⁶`) but fails `Sym²₀` (`1 / 6`). On the `24` projective elements, sign-lift mask `2,175` annihilates the `21` traceless elements and achieves exact isotropic drift `V_eff = (1 / 12) I₄` (`8 √2 = 11.3137` over `96` beats), saturating `⟨B₈, C₁₂⟩`'s trace ceiling `(4 + 2 + 2) / (4 × 24) = 1 / 12`.
- **Exhaustive `2¹² = 4,096` sign-lift census on `2T / {±1} = A₄`:** Exactly `160` masks produce zero-deflection scalar drift `V_eff = c I₄`, peaking at `c = 1 / 3` (`mask = 16`, flipping `u₄`), giving `H_iso12` with `V_eff = (1 / 3) I₄` (`32 √2 = 45.2548`). The unflipped `mask = 0` (`H_plus12`) attains the maximum length-12 operator norm `√7 / 6 = 0.44095855` (`(V_eff)_{00} = 5 / 12`) with a `19.1066°` Hall-like skew deflection.
- **Ceiling-saturating length-24 (`H_iso24`) and palindromic length-48 (`H_pal48`) words in `2T`:** Concatenating `H_+` (`mask = 0`, quaternion sum `(5, 1, 1, 1) / 2`) with `H_-` (flipping `i, j, k`, quaternion sum `(5, −1, −1, −1) / 2`) cancels the skew Hall component identically while doubling the scalar part, achieving exact zero-deflection `V_eff = (5 / 12) I₄` (`40 √2 = 56.5685` over `96` beats) and **saturating the sharp `5 / 12` `W(F₄)` ceiling** while killing all `9` `Sym²₀` tensors (`≤ 1.11 × 10⁻¹⁶`) and rank-4 `I₄` (`≤ 3.89 × 10⁻¹⁶`).

| Word Label | Subgroup | Length | `Sym²₀` Err | `T₀₁` `Frob²` | `I₄` Err | `‖V_eff‖_op` | `V_eff` Iso Err | `disp_96` | Max Deflection | 0D `ℤ[ζ₉][1/6]` Reversible |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cyclic_b8_trapped` | `⟨B₈⟩` | `8` | `0.25` | `0.50` | `0.50` | `0.0` | `0.0` | `0.0` | `0.0°` | `true` (`4.44 × 10⁻¹⁶`) |
| `hurwitz_half8_o4_ceiling` | `2T` | `8` | `0.0` | `0.0` | `0.25` | `0.500000` (`1/2`) | `0.0` | `67.8823` | `0.0°` | `true` (`4.44 × 10⁻¹⁶`) |
| `b8_c12_proj24_sign_lift` | `⟨B₈, C₁₂⟩` | `24` | `8.33 × 10⁻¹⁷` | `3.85 × 10⁻³⁴` | `2.22 × 10⁻¹⁶` | `0.083333` (`1/12`) | `1.04 × 10⁻¹⁷` | `11.3137` | `1.21 × 10⁻⁶°` | `true` (`4.44 × 10⁻¹⁶`) |
| `hurwitz_2t_all_plus12` | `2T` | `12` | `0.0` | `0.0` | `1.67 × 10⁻¹⁶` | `0.440959` (`√7/6`) | `0.083333` | `59.8665` | `19.1066°` | `true` (`3.33 × 10⁻¹⁶`) |
| `hurwitz_2t_iso12_sign_lift` | `2T` | `12` | `0.0` | `0.0` | `1.67 × 10⁻¹⁶` | `0.333333` (`1/3`) | `0.0` | `45.2548` | `1.21 × 10⁻⁶°` | `true` (`2.22 × 10⁻¹⁶`) |
| `hurwitz_2t_iso24_wf4_ceiling` | `2T` | `24` | `8.33 × 10⁻¹⁷` | `0.0` | `2.22 × 10⁻¹⁶` | `0.416667` (`5/12`) | `1.67 × 10⁻¹⁶` | `56.5685` | `1.21 × 10⁻⁶°` | `true` (`3.33 × 10⁻¹⁶`) |
| `hurwitz_2t_pal48_wf4_ceiling` | `2T` | `48` | `1.11 × 10⁻¹⁶` | `0.0` | `3.89 × 10⁻¹⁶` | `0.416667` (`5/12`) | `5.55 × 10⁻¹⁷` | `56.5685` | `1.21 × 10⁻⁶°` | `true` (`4.44 × 10⁻¹⁶`) |

All seven words preserve `|V₁⟩`, preserve 2-particle total 4-momentum (`1.39 × 10⁻¹⁷`), and are bit-exact reversible over `ℤ[ζ₉][1/6]` on a 0D `24`-slot dock.

**Candid operational boundary (asynchronous clock desynchronization):** Because a 0-bit spatial port word rotates the active spatial slot at every dock on beat `t`, coherent ballistic transport across distinct docks requires a synchronized Floquet clock modulo `L`. Assigning spatially asynchronous dock phases `φ(x) = (x₀ + 2 x₁) mod 24` to `H_iso24` collapses the net ballistic drift over `96` beats to **`22.54%`** of the synchronized displacement with a **`162.98°`** deflection. Fully asynchronous multi-dock Lorentz protection without a shared global clock therefore still relies on the local unitary internal chromatic odometers developed in Part 2.

## 2. Exact Global Chromatic Numbers and Compressed CRT Odometers

Periodic 2-bank and 3-bank colorings leave same-bank vertex pairs phase-locked at distance `1` on `D₄` (which contains `K₄` tetrahedra) and at distance `2` on both `D₄` and `{3,4,3,4}`. Part 2 computes the exact global chromatic and distance-2 chromatic numbers (`thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2`) and constructs compressed local unitary odometers (`thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound`).

### Exact Chromatic Numbers on D4 and {3,4,3,4}

- **Flat `D₄` nearest-neighbor chromatic number `χ(D₄) = 4`:** The regular tetrahedron `{(0,0,0,0), (1,1,0,0), (1,0,1,0), (1,0,0,1)}` is a `K₄` clique (`6/6` edges have squared norm `2`), ruling out any 3-coloring, while the explicit group homomorphism `φ(x) = ((x₀ + x₁) mod 2, (x₀ + x₂) mod 2) ∈ ℤ₂ × ℤ₂` properly 4-colors every `D₄` edge with `0` edge conflicts and `0` triangle conflicts on every even torus `D₄ / (2 k D₄)` (`L = 4, 6, 8`). By contrast, 2-bank coloring leaves `33.33%` edge conflicts and 3-bank leaves `25.00%` to `39.06%`, while 4-bank still leaves `23.08%` to `28.57%` distance-2 conflicts.
- **Flat `D₄` distance-2 chromatic number `χ₂(D₄) = 25`:** The closed 1-ball `B₁(0)` has `1 + 24 = 25` vertices all at mutual distance `≤ 2` (`K₂₅` clique in `G²(D₄)`), so `χ₂(D₄) ≥ 25`. Remarkably, `25` is **exact**: the explicit perfect 1-code homomorphism `h(x) = ((x₀ + 2 x₁) mod 5, (x₂ + 2 x₃) mod 5) ∈ 𝔽₅ × 𝔽₅` maps all `24` roots `r_a` to the `24` distinct nonzero elements of `𝔽₅²` and satisfies `h(r_a + r_b) ≠ (0, 0)` for all non-antipodal pairs `r_a + r_b ≠ 0`, yielding `0` distance-1 or distance-2 conflicts globally on `D₄` and periodically on `D₄ / (5 D₄)` (`625` vertices, `deg₂ = 168`). On `L = 4` (where `5 ∤ 4`), DSATUR requires `72` colors for `0` conflicts.
- **Hyperbolic `{3,4,3,4}` honeycomb (`χ = 2`, `χ₂ ≥ 25`):** Because every Coxeter transport `k_a = F_a Z` has `det(k_a) = −1` and every `s₄`-containing `[3,4,3,4]` Coxeter relation has an even exponent (`2, 2, 2, 2, 4`), `{3,4,3,4}` is **strictly bipartite (`χ = 2`, girth `4`, `0` triangles)**. Explicit BFS Coxeter balls confirm `0` triangles on `B₁` (`25` cells, `24` edges), `B₂` (`481` cells, `576` edges), and `B₃` (`8,857` cells, `10,968` edges), and DSATUR achieves `χ₂(B₁) = χ₂(B₂) = 25` tightly matching the `K₂₅` clique lower bound.

| Lattice / Ball | Vertices / Cells | `d = 1` Edges | `χ` Exact | 2-Bank `d = 1` Conflict | 3-Bank `d = 1` Conflict | 4-Bank `d = 1` / `Δ` Conflicts | 4-Bank `d = 2` Conflict | `G²` Colors (`0` Conflicts) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `D₄ / 4 D₄` | `256` | `3,072` | `4` | `33.33%` | `39.06%` | `0 / 0` | `23.08%` | `72` (DSATUR) |
| `D₄ / 5 D₄` | `625` | `7,500` | `5` (odd torus) | `41.33%` | `25.00%` | `900 / 5,920` | `30.36%` | `25` (exact `𝔽₅²`) |
| `D₄ / 6 D₄` | `1,296` | `15,552` | `4` | `33.33%` | `25.00%` | `0 / 0` | `28.57%` | `25` (`12` wrap conflicts) |
| `D₄ / 8 D₄` | `4,096` | `49,152` | `4` | `33.33%` | `25.00%` | `0 / 0` | `28.57%` | `25` (`6` wrap conflicts) |
| `{3,4,3,4} B₁` | `25` | `24` | `2` (bipartite) | `0%` | `0%` | `0 / 0` | `0%` | `25` (tight `K₂₅`) |
| `{3,4,3,4} B₂` | `481` | `576` | `2` (bipartite) | `0%` | `0%` | `0 / 0` | `0%` | `25` (tight `K₂₅`) |
| `{3,4,3,4} B₃` | `8,857` | `10,968` | `2` (bipartite) | `0%` | `0%` | `0 / 0` | `0%` | `≥ 25` (`K₂₅` bound) |

### CRT-Reversed Prime-Power Compression and 25-Bank Distance-2 Staircase

Factoring `12 = 4 × 3` and reversing the prime-power carry exponents `4^{j+1} × 3^{k-j}` across `k` chromatic banks shrinks the maximum local register from `12^k` to `3 · 4^k` (an exact **`3^{k-1}×` compression**):

- **`k = 2` (global `{3,4,3,4}` bipartite):** periods **`(36, 48)`** (`3×` compression below `144`), verified exact bijection `Fin 144 ≃ Fin 12 × Fin 12` across all `1,728 / 1,728` asynchronous offsets.
- **`k = 3`:** periods **`(108, 144, 192)`** (`9×` compression below `1,728`), verified `576 / 576` offsets exact.
- **`k = 4` (global `D₄` nearest-neighbor bonds, triangles, and `K₄` tetrahedra):** periods **`(324, 432, 576, 768)`** (**`27×` compression** below `20,736`), proved unconditionally in Lean to be an exact bijection `Fin 20,736 ≃ Fin 12⁴` across EVERY asynchronous offset `(s₀, s₁, s₂, s₃)` with exact `144`-fold pairwise uniformity on all `6` color pairs and `12`-fold triple uniformity on all `4` triples.
- **Galois-cyclotomic obstruction and compact `25`-bank distance-2 staircase:** Because any exact zero-error `k`-bank pairwise-uniform `Fin 12` schedule requires `144 ∣ lcm(M_i, M_j)` (so `16 ∣ M_i` or `16 ∣ M_j`, `9 ∣ M_i` or `9 ∣ M_j`, plus odd-`q` 2-adic parity obstruction `4(a + b) ≠ 2 q` and `ℚ`-irreducibility of cyclotomic polynomials), exact zero-error decoupling of all `25` distance-2 banks forces an exponential `3 · 4²⁵` register. Assigning the `25` first primes `p_i ≡ ±1 mod 12` (`11, 13, ..., 251`, max register **`12 × 251 = 3,012`**, `3.17 × 10²³×` smaller than `12²⁵`) with dwell step `f_i(t) = ⌊((s_i + t) mod (12 p_i)) / p_i⌋` bounds all `300 / 300` bank pairs uniformly by `|p_{ab} − 1 / 144| ≤ 11 / (144 × 11 × 13) = 5.34188 × 10⁻⁴` with zero global clock.

| Regime | Banks | Max Local Period | Compression vs `12^k` | `L = 6` 1-Loop Worst `|Δc / g²|` | `L = 4` 2-Loop Worst `|Δc / g⁴|` | `d = 1` Bonds | `d = 1` Triangles | `d = 2` Pairs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fixed_delta_phase_lock` | `1` | `12` | `1×` | `1.3146 × 10⁻³` | `1.7454 × 10⁻³` | no | no | no |
| `crt_2bank_36_48_for_3434` | `2` | `48` | `3×` | `1.3146 × 10⁻³` (on `D₄`) | `1.7454 × 10⁻³` (on `D₄`) | `{3,4,3,4}` only | `{3,4,3,4}` (girth 4) | no |
| `crt_3bank_108_144_192` | `3` | `192` | `9×` | `1.3146 × 10⁻³` (on `D₄`) | `1.7454 × 10⁻³` (on `D₄`) | no on `D₄` | no on `D₄` | no |
| `crt_4bank_324_432_576_768_global_d4` | `4` | `768` | `27×` | **`9.9747 × 10⁻¹⁸`** | **`3.9031 × 10⁻¹⁸`** | **yes** | **yes** | no |
| `coprime_25bank_f5sq_distance2_d4` | `25` | `3,012` | `3.17 × 10²³×` | **`1.4617 × 10⁻⁵`** (`mean 4.90 × 10⁻⁷`) | **`3.8915 × 10⁻⁶`** | **yes** | **yes** | **yes** |

## 3. Foliation-Free O+(4,1) Discrete Boosts and Causal-Diamond Invariance

Part 3 eliminates any fixed global Euclidean time slice by pairing the exact `{3,4,3,4}` discrete hyperbolic boost group `SO⁺(4,1)` over `ℤ[√2]` (`thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance`) with asynchronous local causal-diamond unitary schedules (`thm_nlco_foliation_free_causal_diamond_commutation_and_invariance`).

### Exact Discrete Hyperbolic Boost Group Over Z[sqrt(2)]

Every ordered pair of Coxeter facet transports `(k_a, k_b)` defines a proper orthochronous discrete boost `Λ_{ab} = k_a k_b ∈ SO⁺(4,1)` over `ℤ[√2]`:

- **All `576 / 576` boosts exact:** `Λ_{ab}ᵀ (2 B) Λ_{ab} = 2 B` (`576 / 576`), `det(Λ_{ab}) = +1` (`576 / 576`), exact inverse `Λ_{opp(b), opp(a)}` (`576 / 576`), and future-orthochronous sheet preservation (`2 B(Λ_{ab} c₀, c₀)` histogram: `−34` [`24`], `−26` [`192`], `−18` [`144`], `−10` [`192`], `−2` [`24`]).
- **Exact discrete light-cone covariance:** Every boost preserves the timelike base center (`2 B = −2`), the ideal null cusp vertex (`2 B = 0`), and all `24` spacelike facet normals (`2 B = +2`) identically in exact `ℤ[√2]` arithmetic.
- **Pure collinear rapidity and Pell identity:** All `24 / 24` pure collinear boosts `k_a²` satisfy `2 B(k_a² c₀, c₀) = −34`, corresponding to exact discrete boost rapidity `cosh(2 η₁) = 17` and `sinh(2 η₁) = 12 √2` (`17² − 2 × 12² = 1`, Pell residual `0`).
- **Curvature and discrete Thomas-Wigner precession:** Orthogonal facet reflections close an exact 4-cell square plaquette `(k₀ k_{opp(4)})² = I₅`, while `528 / 576` pairs of pure boosts fail to commute (`k₀² k₄² ≠ k₄² k₀²`, separated already on coordinate `3` of `c₀` as `254 √2` vs `542 √2`).

### 8-Port Causal-Diamond Foliation Invariance

Modeling a closed 4-dock `{3,4,3,4}` square plaquette with `2` distinct facet ports per dock (`8` ports, `256`-dimensional Hilbert space) gives four local dock unitaries `D₀..D₃` and four disjoint-port facet-exchange unitaries `E₀..E₃` whose causal DAG depends only on shared ports:

- **Spacelike commutation:** Distinct docks commute to `1.63 × 10⁻¹⁶`, distinct facet edges commute to `1.08 × 10⁻¹⁶`, and non-incident dock-edge pairs commute to `1.66 × 10⁻¹⁶`, whereas causally dependent incident pairs fail to commute strongly (`min ‖[D_x, E_e]‖ = 0.2338`).
- **Rival foliation equivalence:** All `6 / 6` distinct valid topological orderings of the causal diamond (flat synchronous, forward-boosted tilted Cauchy slice, reverse-boosted tilted slice, DFS-lexicographic, reverse-lexicographic, and bipartite-checkerboard) agree to **`5.44 × 10⁻¹⁶`** (final unitarity error `4.44 × 10⁻¹⁶`).
- **Boost-conjugacy equivariance and acausal negative control:** Conjugating the causal-diamond circuit by the exact square dihedral symmetry `T` matches the permuted schedule to **`0.0`**, while swapping a single causally dependent pair (`D₀` and `E₀`) breaks invariance loudly (`0.3525`).

## 4. Formal Lean 4.35.0 Proofs and Fail-Closed Verification

All five constructive headline theorems in [NoncyclicLorentzChromaticOdometer.lean](../code/proof/Vibe/NoncyclicLorentzChromaticOdometer.lean) compile with zero errors, zero warnings, and zero axioms beyond `[propext, Classical.choice, Quot.sound]`:

1. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings`
2. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2`
3. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound`
4. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_foliation_free_causal_diamond_commutation_and_invariance`
5. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance`

The standalone verifier [noncyclic-lorentz-chromatic-odometer.ts](../test/verify/noncyclic-lorentz-chromatic-odometer.ts) passes `5/5` gates in both full mode (`121.6 ms`, `124.6 MB` RSS) and `--allow-smoke` mode (`119.1 ms`, `106.6 MB` RSS) and kills **`10/10` live perturbed-computation negative-control mutants** (`0` survivors, zero JSON-tamper mutants):

- `NLCO-M1`: Truncating `H_iso24` to `23` steps breaks simultaneous `Sym²₀` annihilation (`< 10⁻¹²` rejects).
- `NLCO-M2`: Requiring `H_half8` (`O(4)` ceiling `1 / 2`) to kill rank-4 `I₄` fails on exact `0.25` obstruction.
- `NLCO-M3`: Requiring cyclic `B₈` powers to escape cyclotron trapping fails on exact `0.0` drift.
- `NLCO-M4`: Requiring `H_iso24` under spatially asynchronous dock clocks to keep `≥ 90%` drift fails on the `22.54%` collapse.
- `NLCO-M5`: Testing a 3-coloring on `D₄`'s `K₄` tetrahedron fails with a monochromatic edge.
- `NLCO-M6`: Corrupting the `𝔽₅ × 𝔽₅` distance-2 weights `(1, 2)` to `(1, 1)` fails on `B₁(0)` collisions.
- `NLCO-M7`: Dropping the `⌊u / 4⌋` carry from Bank 1 of the CRT `(324, 432, 576, 768)` odometer breaks the `20,736` bijection.
- `NLCO-M8`: Replacing coprime primes `(11, 13)` with non-coprime `(12, 12)` breaks the uniform pair-deviation bound.
- `NLCO-M9`: Perturbing entry `(0, 0)` of `O⁺(4,1)` transport `k₀` by `+1` breaks `Λᵀ (2 B) Λ = 2 B`.
- `NLCO-M10`: Swapping causally dependent `Dock(0)` and `Edge(0)` in the 8-port diamond breaks foliation invariance (`0.3525`).
