# Zero-Snapshot Exact-Arithmetic `D₄` Isotropic Rollback Wave Engine

Deterministic multiplayer physics engines, lockstep simulations, and discrete wave solvers face two compounding structural bottlenecks on conventional floating-point cubic grids. First, hypercubic nearest-neighbor stencils on `ℤ²`, `ℤ³`, and `ℤ⁴` break rotational symmetry at `O(k² a²)`, turning circular and spherical wavefronts into visible diamonds and octahedra. Second, IEEE-754 floating-point integrators accumulate irreversible rounding and cross-CPU FMA drift, forcing rollback netcode engines to retain large ring buffers of full world-state snapshots in memory to rewind `60` to `200` frames when late remote inputs arrive.

This dossier documents a pure-integer reversible wave kernel built on the 24-neighbor `D₄` spherical 5-design and exact integer lifting-Verlet arithmetic, paired with four standalone zero-CDN browser playgrounds under `view/`. The engine is implemented in strict TypeScript ([code/compute/isotropic-rollback-wave-engine.ts](../code/compute/isotropic-rollback-wave-engine.ts)), benchmarked up to `16⁴ / 2 = 32,768` 4D `D₄` sites and `1,000`-tick horizons in a zero-dependency Rust crate ([code/compute/physics/isotropic-rollback-wave-rust/](../code/compute/physics/isotropic-rollback-wave-rust/)), formally proved across five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/IsotropicRollbackWaveEngine.lean](../code/proof/Vibe/IsotropicRollbackWaveEngine.lean)), and gated fail-closed by [test/verify/isotropic-rollback-wave-engine.ts](../test/verify/isotropic-rollback-wave-engine.ts) (`9/9` gates and `10/10` live perturbed-computation mutants killed).

## Exact Integer Lifting-Verlet Reversibility

Standard integer bit-shift updates (`q' = (q + p) >> 1`) discard low-order bits and collapse distinct states onto identical outputs, making zero-snapshot inversion impossible. By contrast, a two-field integer state `(q, p) ∈ (ι → ℤ) × (ι → ℤ)` updated by symplectic lifting-Verlet splits the force evaluation from the displacement update so that every step is an exact bijection over `ℤ` for ANY deterministic integer stencil `F : (ι → ℤ) → (ι → ℤ)`:

```text
Forward step:   p' = p + F(q)          q' = q + p'
Backward step:  q  = q' - p'           p  = p' - F(q)
```

Because `q' - p' = (q + p') - p' = q` identically before `F(q)` is re-evaluated, `F` may contain truncating integer division (`tdiv(num * L(q), den)`), floor division, saturation, or nonlinear integer terms while retaining an exact two-sided inverse with `0` stored state snapshots and `0` floating-point operations.

Using exact truncating division toward zero (`tdiv`) preserves sign-inversion parity `F(-q) = -F(q)` with zero DC rounding bias and maps identically onto native `i64` division in Rust, `BigInt` division in TypeScript, `Int.tdiv` in Lean `4.35.0`, and `Math.trunc` in browser JavaScript. Every lattice family matches the identical long-wavelength wave speed `c² = 3/16` strictly inside the CFL interior:

1. 4D `D₄` 24-neighbor checkerboard (`x₀ + x₁ + x₂ + x₃ ≡ 0 mod 2`): `F(q) = tdiv(∑₂₄ q(x + r) - 24 q(x), 32)`, spectral radius `|λ_max| = 32`, CFL factor `32 / 32 = 1.0 < 4`.
2. 3D `D₄` translation-invariant slice (`∂_w = 0`, 18 neighbors): `6` axial neighbors with weight `2` plus `12` face-diagonal neighbors with weight `1`, center weight `-24`, `F(q) = tdiv(L, 32)`, CFL factor `0.75 < 4`.
3. 2D `D₄` translation-invariant slice (`∂_z = ∂_w = 0`, 9-point Mehrstellen stencil): `4` axial neighbors with weight `4` plus `4` diagonal neighbors with weight `1`, center weight `-20`, `F(q) = tdiv(L, 32)`, CFL factor `0.50 < 4`.
4. Cubic negative controls (`ℤ⁴` 8-neighbor, `ℤ³` 6-neighbor, `ℤ²` 4-neighbor): `F(q) = tdiv(3 * L, 16)`, matching `c² = 3/16` with CFL factors `3.0`, `2.25`, and `1.50` respectively.

## Fourth-Moment Isotropy and Wavefront Circularity

All `24` root vectors of `D₄` have squared norm `2`, isotropic second moment `∑ r_i r_j = 12 δ_{ij}`, and exact Celmaster rank-4 `SO(4)` fourth moment `∑ r_i r_j r_k r_l = 4 (δ_{ij} δ_{kl} + δ_{ik} δ_{jl} + δ_{il} δ_{jk})`, giving `∑ r_i⁴ = 12 = 3 ∑ r_i² r_j²` for every `i ≠ j`. Both derived 3D (`weight sum 24`) and 2D (`weight sum 20`) slice stencils inherit the identical `12 = 3 × 4` rank-4 isotropy identity. Because the `O(k⁴)` term in the discrete lattice Laplacian depends solely on `‖k‖⁴`, directional phase-speed anisotropy vanishes at `O(k² a²)` and scales strictly as `O(k⁴ a⁴)`. On cubic `ℤ⁴`, `∑ e_i⁴ = 2 ≠ 0 = 3 ∑ e_i² e_j²`, leaving large `O(k² a²)` diamond distortion.

Measured analytical Fourier dispersion sweeps ([results-full.json](../code/compute/physics/isotropic-rollback-wave-rust/results-full.json)) confirm exact `O(k⁴ a⁴)` scaling (`slope = 4.006`) for `D₄` against `O(k² a²)` (`slope = 2.004`) for `ℤ⁴`:

```text
Wavelength   k_mag      D_4 Anisotropy   Z^4 Anisotropy   Improvement Factor
4a           1.5708     4.596e-3         8.140e-2         17.7x
8a           0.7854     2.701e-4         1.955e-2         72.4x
16a          0.3927     1.661e-5         4.836e-3         291.2x
32a          0.1963     1.034e-6         1.206e-3         1,166.6x
```

Live pure-integer time-domain propagation from identical compact radial bumps (`q₀(r²) = tdiv(A (R² - r²)³, R⁶)`, zero floating-point calls) confirms dramatic equal-radius wavefront isotropy gains across all three dimensions:

```text
Dimension   Equal-Radius Probe Pair        D_4 Rel Diff   Cubic Rel Diff   Reduction
4D (L=12)   (4,0,0,0) vs (2,2,2,2), r=4    0.28%          20.47%           72.0x
4D (L=12)   (4,2,0,0) vs (3,3,1,1), r^2=20 0.16%          3.65%            23.0x
3D (L=24)   (6,0,0) vs (4,4,2), r=6        1.16%          10.51%           9.1x
2D (L=64)   (10,0) vs (8,6), r=10          0.28%          9.52%            33.7x
```

## Zero-Snapshot Rollback and Netcode Benchmarks

Full Rust benchmarks ([results-full.json](../code/compute/physics/isotropic-rollback-wave-rust/results-full.json), total wall time `451.4 ms`, `0` external dependencies, `0` `unsafe` blocks) and live TypeScript parity runs confirm `100%` bit-identical 64-bit FNV-1a checksums across Rust, TypeScript, and browser JavaScript with `0` stored snapshots:

```text
Lattice   Side   Sites    Ticks (Fwd+Back)   Snapshots   Mismatches   60f RAM Saved   Throughput (Site-Steps/s)   Init/Rewound Digest
d4_4d     12     10,368   200 + 200          0           0            9.95 MB         139.3M                      e80ff21af2e118d8
d4_4d     16     32,768   200 + 200          0           0            31.46 MB        139.3M                      8b96a47976bb91f8
z4_4d     12     20,736   200 + 200          0           0            19.91 MB        337.8M                      7cece75e40bff1f8
d4_3d     24     13,824   200 + 200          0           0            13.27 MB        127.8M                      e4df050acf00b6ac
d4_2d     64     4,096    200 + 200          0           0            3.93 MB         288.0M                      bbabc161b4e52860
d4_2d     64     4,096    1000 + 1000        0           0            3.93 MB         292.0M                      bbabc161b4e52860
```

In the multiplayer rollback-netcode benchmark (`t_inject = 140`, prediction lag `60` frames, `t_final = 200`), a speculative client predicts all the way to tick `200` storing `0` world snapshots, rewinds `60` ticks on receiving a late remote momentum impulse (`+500,000`), injects the impulse, and steps forward `60` ticks. Across `d4_4d (L=12, 16)`, `d4_3d (L=24)`, and `d4_2d (L=64)`, the repaired client matches the authoritative timeline with `0` mismatches and bit-identical FNV-1a hashes (`98c66320975f758e` on `16⁴/2`, saving `31.46 MB` of 60-frame snapshot RAM). By contrast, the matched IEEE-754 `Float32` negative control drifts on `1,024 / 1,024` (`100%`) sites after `200` forward and `200` backward ticks (`max_abs_error = 0.4025`).

## Standalone Interactive Browser Playgrounds

Four self-contained zero-CDN dark-zinc HTML/JS playgrounds under `view/` expose live computation directly in any browser with zero external network requests and zero `Math.random` calls:

1. [view/vibenet-playground.html](../view/vibenet-playground.html) compiles lambda and arithmetic expressions onto a hyperbolic `{3,4,3,4}` Poincare disk, executes maximal conflict-free parallel active-pair reduction waves (firing disjoint `OP2-NUM-NUM` and `APP-LAM` redexes simultaneously with capture-avoiding alpha-renaming), toggles associative hash-consing structural deduplication live, and rewinds step-by-step via minimal inverse wake-delta rewrites with zero full-graph snapshots and bit-exact graph digest recovery.
2. [view/coxeter-crdt-playground.html](../view/coxeter-crdt-playground.html) runs split-screen offline Replica A and Replica B `CoxeterCRDT` trees using unbounded collision-free prefix-free Coxeter generator words and canonical hex path codes, supporting concurrent inserts, cascade-safe tombstoning, incomparable subtree grafts, classic `A -> B` vs `B -> A` cyclic swaps, live physical slot relocation auditing, and a from-scratch three-order empty-replica commutativity audit (`Fwd`, `Rev`, `Alt`).
3. [view/d4-rollback-wave-playground.html](../view/d4-rollback-wave-playground.html) runs side-by-side cubic 5-point and `D₄`-projected 9-point `Int32Array` lifting-Verlet wave grids (`|q|, |p| < 2³¹`, `1.97 MB` saved per 60 frames) with logged click-to-drop impulses inverted on rewind, `Forward +200` / `Rewind -200 (0 Snapshots)` exact bit-match verification matching the Rust and TypeScript digest `bbabc161b4e52860`, synchronized cubic and `D₄` live late-input netcode rollback, and a live `Float32` drift control.
4. [view/qutrit-zx-holographic-playground.html](../view/qutrit-zx-holographic-playground.html) combines an exact `ℤ[ζ₉][1/6]` 6-tuple `BigInt` qutrit ZX-calculus `T₃`-optimizer (with exact `3 × 3` unitary matrix verification) and an interactive `[[24, 1, 8]]₃` 24-cell holographic erasure sandbox solving the genuine `23 × 48` `GF(3)` stabilizer check matrix live to recover the bulk logical qutrit for all `|E| ≤ 7` erasures and fail cleanly on weight-8 logical supports.

## Constructive Lean `4.35.0` Formalization

Five unconditional public headline theorems are proved in [code/proof/Vibe/IsotropicRollbackWaveEngine.lean](../code/proof/Vibe/IsotropicRollbackWaveEngine.lean) (`0` `sorry`, `0` custom axioms, `0` `native_decide`, `0` `Classical` imports, `0` compiler warnings), bridging directly to `Vibe.Geometry`:

1. `thm_irwe_lifting_verlet_step_exact_bijection` proves universally over any site index type `ι` and any integer stencil operator `F : (ι → ℤ) → (ι → ℤ)` that `liftingStep F` and `liftingRewind F` are exact two-sided inverses and global bijections on `WaveState ι`.
2. `thm_irwe_multistep_zero_snapshot_rollback_exact` proves inductively for every horizon `T : ℕ` that `rewindN F T (stepN F T s) = s` and `stepN F T (rewindN F T s) = s` using zero stored snapshots, together with semigroup composition and global bijectivity.
3. `thm_irwe_late_input_rollback_matches_authoritative` proves universally that rewinding `lag` ticks from a speculatively predicted state, applying a late remote input, and re-stepping `lag` ticks reproduces the authoritative timeline identically, and that additive momentum kicks are invertible for cancelling mispredicted inputs.
4. `thm_irwe_d4_fourth_moment_isotropy_cancels_oa2` bridges to `Vibe.Geometry` to certify exact 2nd-moment and 256-component 4th-moment `SO(4)` isotropy of `d4Roots` (`12 = 3 × 4`), exact 4th-moment isotropy of the derived 3D 18-neighbor and 2D 9-point `D₄` slice stencils, and the exact isotropy failure of cubic `z4Roots` (`2 ≠ 0`).
5. `thm_irwe_lossy_bitshift_non_invertible_control` proves constructively that naive lossy arithmetic right-shift updates collapse distinct states `(0, 0) ≠ (1, 0)` onto `(0, 0)` and admit no zero-snapshot left inverse for any `T ≥ 1`.

## Epistemic Tiers and Operational Boundaries

1. Tier A (Constructive Mathematics and Exact Algebraic Invariants): All five Lean `4.35.0` headline theorems, exact two-sided lifting-Verlet invertibility over `ℤ`, arbitrary-horizon zero-snapshot rollback equivalence, `D₄` rank-4 `SO(4)` 4th-moment isotropy across 4D/3D/2D stencils, and non-invertibility of lossy right-shift updates are proved unconditionally.
2. Tier B (Deterministic Cross-Language Software Benchmarks): Bit-exact 64-bit FNV-1a state checksum parity across TypeScript, zero-dependency Rust, and browser JavaScript, live time-domain wavefront isotropy reductions (`9.1×` to `72.0×`), `1,000`-tick bounded evolution, multiplayer netcode rollback, live VM verification of all four browser playgrounds, and `10/10` perturbed-computation mutant kills are verified deterministically.
3. Tier C (Physical Hardware and Deployment Boundaries): Exact lifting-Verlet reversibility assumes bounded energy within signed 64-bit integer range (`|q|, |p| ≪ 2⁶³`, enforced by CFL stability and bounded impulse inputs, because unbounded non-conservative energy injection could eventually overflow fixed-width `i64` registers). Rewinding `k` ticks replaces `O(k · N)` snapshot RAM with `O(k · N)` CPU re-simulation work, which is advantageous when state memory bandwidth is tighter than integer stencil throughput or when checkpoints are spaced far apart. Real-world multiplayer deployments still require deterministic input ordering, packet transport, and clock synchronization outside the reversible physics kernel.
