# Curved `{3,4,3,4}` Gauge QCA and Horosphere Bridge

This note documents the formal Lean 4.35.0 bridge, deterministic Rust numerical engine, and fail-closed TypeScript cross-verifier pushing directly past the flat `D_4` stand-in onto the curved 4D `{3,4,3,4}` hyperbolic honeycomb mesh under Key 1 (`Physics is the husk, experience is the bulk`), Key 6 (`The model runs on the real {3,4,3,4} honeycomb`, where flat `D_4` agrees only over one dock and one beat), and Key 8 (the Born rule is posited rather than derived).

All six public formal theorems live in `code/proof/Vibe/Curved3434GaugeBellAndHorosphereBridge.lean`, all deterministic computations live in `code/compute/physics/curved-3434-gauge-bell-and-horosphere-rust/`, and the fail-closed cross-verifier with 14 live computational mutants lives in `test/verify/curved-3434-gauge-bell-and-horosphere.ts`. Every Lean theorem depends strictly on `[propext, Classical.choice, Quot.sound]` with zero `sorry`, zero `admit`, zero `axiom`, zero `native_decide`, and zero `unsafe`.

## Canonical Verification Digests

- Full mode (`results-full.json`): `50b00cfdd5642c916d232df53b159e64618759e1ea8e06b23943d05af6063250`
- Smoke mode (`results-smoke.json`): `31916abcebb63b788223aad7434fa44d848a907ffe7ef0a7c7aa069a4024383f`

## Six Curved `{3,4,3,4}` Bridge Theorems

| Theorem (`Vibe.Curved3434GaugeBellAndHorosphereBridge`) | Imported `Work.*` Modules | Vibe Scope |
| --- | --- | --- |
| `thm_c34_key6_one_dock_coincidence_and_radius2_hyperbolic_divergence` | `Work.Base.Coxeter3434`, `Work.Coxeter3434SpectralAnalysis`, `Work.D4DynamicalQCAGaugeConfinement` | Proves Key 6 one-dock coincidence (`24` neighbors, `8 x 4` triangles) vs radius-2 divergence (`481` vs `169`, ratio `37/13 > 2.84`, antipodal trace `37` vs `5`) |
| `thm_c34_curved_3434_dynamical_quantum_link_qca_and_gauss_law` | `Work.D4DynamicalQCAGaugeConfinement`, `Work.HyperbolicTwoSystoleAndCoboundary` | Lifts `0`-link freeze and `i`-phased `SO(5)` `SU(2)` triangle plaquettes to exact all-time Gauss-law conservation `[U_curved, G_v^a] = 0` on finite curved patches |
| `thm_c34_curved_hyperbolic_flux_tube_bell_vs_exponential_ballistic_collapse` | `Work.Coxeter3434SpectralAnalysis`, `Work.D4DynamicalQCAGaugeConfinement` | Contrasts bare `{3,4,3,4}` exponential dispersal (`eta_bare <= 18^{-L}`, `S_GM < 2`) against `z_perp = 22` curved-geodesic flux-tube Bell violation below `L < 2m / sigma` |
| `thm_c34_busemann_poisson_horosphere_projection_and_cmc_stability` | `Work.Coxeter3434SpectralAnalysis`, `Work.D4CurvedHodgeAndHorosphereGravity` | Formalizes Key 1 bulk-to-husk Busemann-Poisson cocycle, continuum `H^4` spherical gap, `dC_24` Bose-Mesner / Green's / Hodge-de Rham Euler cancellation, and horosphere CMC stability |
| `thm_c34_hyperbolic_2systole_peierls_barrier_and_3434_potts_bracket` | `Work.HyperbolicTwoSystoleAndCoboundary` | Imports `ZMod 3` 4-complex CSS/metachecks, metabelian 2-systole collapse vs `S_4` lifts, 4D Peierls barriers, and `{3,4,3,4}` SAW / Ising / 3-state Potts brackets |
| `thm_c34_curved_key6_and_key8_tier_c_scope_boundary` | `Work.Coxeter3434SpectralAnalysis` | Separates proved finite curved-patch theorems from open infinite-volume curved continuum gauge theory, multi-site string breaking, and Key 8 (`Born rule` / `AxiomE`) |

## Key 6 One-Dock Coincidence vs Radius-2 Hyperbolic Divergence

On one dock over one beat, the curved `{3,4,3,4}` honeycomb shares the exact local `W(F_4)` cell stabilizer (`|F_4| = 1152`, `24` octahedral facets, f-vector `(24, 96, 96, 24)`), exact `24`-neighbor `D_4` Gram isomorphism, and the optimal `8 x 4` triangular plaquette partition (`chi_P = 8`, pure-gauge depth `9`, matter depth `34`).

At radius `2`, exact `O^+(4,1)` breadth-first search over `Z[sqrt(2)]` diverges sharply from flat `D_4`. Curved `{3,4,3,4}` expands through shells `(1, 24, 456, 8376)` with radius-2 ball `|B_2({3,4,3,4})| = 481`, whereas flat `D_4` expands through `(1, 24, 144, 456)` with radius-2 ball `|B_2(D_4)| = 169`, yielding an exact volume ratio of `481 / 169 = 37 / 13 = 2.8462 > 2.84`. All `24` facet reflections over `Z[sqrt(2)]` satisfy `F_a^2 = I_5` and preserve the Lorentzian form (`0` errors). Exactly `96` unordered orthogonal facet pairs commute and generate curved 4-cycles `(F_a F_b)^2 = I_5`, while `180` unordered pairs fail to commute. Every antipodal reflection product has trace `tr(F_a F_{-a}) = 37`, breaking flat translational cancellation `tr(I_5) = 5`.

## Curved `{3,4,3,4}` Dynamical Quantum-Link QCA

Both Abelian and non-Abelian quantum-link dynamics lift cleanly onto curved `{3,4,3,4}` hyperbolic-corner hinges built from adjacent triangular 2-faces of `dC_24` sharing a common edge:

- On the curved 2-triangle `U(1)` spin-1 hinge (`4` vertices, `5` links, `243`-dimensional Hilbert space), the exact discrete-time beat `U_curved = U_{Delta 2} U_{Delta 1} U_E` is unitary (`1.66 x 10^{-13}` error), commutes identically with all `4` vertex Gauss generators (`0.0` error, versus `25.46` under the non-gauge-invariant hinge-flip control), has non-commuting plaquettes (`||[P_1, P_2]||_F = 8.0`), and drives live holonomy oscillations of amplitude `2.23`.
- On the curved 1-triangle (`125`-dimensional) and 2-triangle (`3125`-dimensional) `i`-phased `SO(5)` `SU(2)` hinges, `P_Delta` is Hermitian (`0.0` error, contrasting with exact skew-Hermiticity of unphased real rishons), exact 1-triangle Gauss commutation holds to `2.59 x 10^{-15}`, and exact 2-triangle commutation holds across all `12` vertex `SU(2)` Gauss generators to `4.15 x 10^{-16}` (versus `0.716` under the hinge-flip control). Real-time evolution over `40` beats shows genuine non-Abelian holonomy oscillation (`2.687` amplitude) and `86.2%` peak inter-plaquette glueball transfer across the shared curved hinge edge.

## Curved Geodesic Flux-Tube Bell vs Exponential `18^{-L}` Dispersal

Without gauge confinement, the exponential shell growth `|S_L| >= 18^L` of `{3,4,3,4}` (`24, 456, 8376, 153192, 2800344, 51187080` for `L = 1..6`) drives bare single-target survival down as `eta_bare(L) <= 18^{-L}` (`4.17 x 10^{-2}` at `L = 1` down to `1.95 x 10^{-8}` at `L = 6`), with radial quantum-walk per-site arrival probabilities bounded strictly below `1 / |S_L|`. At every depth `L >= 1`, bare curved dispersal fails both Eberhard (`2/3`) and Garg-Mermin CHSH (`S_GM < 2`).

Adding self-confined electric-flux tension suppresses transverse leakage into the `z_perp = 24 - 2 = 22` hyperbolic branches at every dock along a curved geodesic. Both single-dock transverse dynamics and multi-dock curved geodesic chains (`L = 1..5`) clear Eberhard (`eta > 2/3`) for `g^2 / J > sqrt(704)` (`eta = 0.7768` at `g^2 / J = 35`) and loophole-free Garg-Mermin CHSH at `g^2 / J = 50` (`eta = 0.8766`, `S_GM = 2.2038 > 2` on 1 dock and `S_GM = 2.2040` on `L = 5`) and `g^2 / J = 120` (`eta = 0.9761`, `S_GM = 2.6962` on 1 dock and `S_GM = 2.7001` on `L = 5`), whereas unconfined `g^2 / J = 0` collapses below `0.012` retention. This waveguide-free channeling holds up to the exact string-breaking ceiling `L < 2m / sigma` (`sigma = g^2 / 2`, certified by the exact `L = 3` ground-state switch at `2m / g^2 = 1.5`).

## Busemann-Poisson Horosphere Projection and Topological Shielding

On the Key 1 bulk-to-husk projection, the `24`-cell boundary `dC_24` (`24` vertices, `96` edges, `96` triangular faces) satisfies exact discrete exterior calculus nilpotency `||d_1 d_0||_F = 0.0`, exact Hodge Laplacian `L_0 = d_0^T d_0 = 8 I - A` eigenvalue matching (`1.24 x 10^{-14}` error across `{0, 4, 8, 10, 12}`), `S^3` Betti numbers `beta_0 = 1, beta_1 = 0`, and exact rational Green's inverse `(L_0 + I) G(1) = I` (`1.03 x 10^{-15}` residual, `G_0(1) = 329 / 2145`). The Minkowski Busemann-Poisson cocycle holds across `24` boundary directions to `1.60 x 10^{-14}` with exact `[6, 12, 6]` cusp census (`Lambda_cusp(1) = 56/5`, `Lambda_cusp(2) = 568/75`), exact continuum `H^4` harmonic horosphere flux conservation `|phi_3(arccosh 3) - 1| = 6.66 x 10^{-16}`, exact Harish-Chandra reflection symmetry (`1.78 x 10^{-15}`), exact horosphere Gauss-Codazzi flatness (`R^{(3)} = 0`) and CMC Jacobi stability (`q_J = 0`), and `18`-point `D_3` quartic `O(3)` isotropy (`5.68 x 10^{-14}`).

In the hyperbolic 2-systole shielding layer, the `8`-regular facet commutation graph `Gamma_24` has `96` unordered 2-cliques, `96` unordered 3-cliques, and `0` 4-cliques, pinning the reciprocal Poincare growth rate to `lambda_vol = 18.27870777` and the 4-cycle-avoiding SAW ceiling to `mu_no4 = 22.985516 < 23`. The `[4, 2, 3]_3` ternary tetracode yields exact product distance `9`, metabelian `Heisenberg3(3)` collapses every double commutator to `1` while non-metabelian `S_4` blocks single-sheet 2-cycle closure, and the `{3,4,3,4}` critical brackets enclose Ising (`0.043533 < beta_c < 0.054763`) and 3-state Potts (`0.127833 < beta_c < 0.160096`).

## Tier C Scope Boundaries

`thm_c34_curved_key6_and_key8_tier_c_scope_boundary` records five candid Tier C boundaries:

1. Infinite-volume curved `{3,4,3,4}` continuum non-Abelian gauge theory and mass gap remain open beyond finite curved-patch and local-star theorems.
2. Multi-site curved `{3,4,3,4}` dynamical string-breaking scattering amplitudes remain open beyond the exact `L = 3` local threshold.
3. Asymptotically good linear-distance 4D qLDPC code families from hyperbolic 24-cell congruence manifolds alone remain open.
4. Under Key 6, flat `D_4` stand-in results agree with curved `{3,4,3,4}` only over one dock and one beat, diverging at radius `2` (`481` vs `169`).
5. Under Key 8, the Born rule is posited rather than derived, and the experiential-bulk postulate (`AxiomE`) is witnessed independent of third-person curved-husk dynamics by the two-model separation (`curvedModelExperiential` vs `curvedModelPureHusk`).
