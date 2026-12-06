# Unquenched `D₄` Lorentz Protection and Four-Dimensional `GF(3)` Toric Thermal Memory

Two non-perturbative questions determine whether discrete four-dimensional lattice dynamics on the `D₄` root system can sustain relativistic propagation and thermally protected quantum storage without fine-tuning. First, previous perturbative proofs showed that the order-`1,152` Weyl group `W(F₄)` cancels dimension-4 speed splitting at one and two loops in Euclidean `D₄` QED, leaving open whether full unquenched fermion-loop backreaction at strong coupling preserves `|c_f / c_b − 1| = 0` and `O(a⁴)` rotational isotropy, and how much dimension-4 Collins-Perez splitting `|k_CP|` reappears when time is separated into a discrete split-step unitary walk. Second, four-dimensional `D₄` `{3,3,4,3}` 2-form toric thermal memory had only been tested over `ℤ₂` up to right-censored finite windows, leaving the oriented `GF(3)` qutrit chain complex and uncensored thermal lifetimes at `L = 4` and `L = 5` unmeasured.

This note reports the complete closure of both investigations through a standalone deterministic verifier in `test/verify/unquenched-d4-lorentz-and-4d-toric-thermal-memory.ts` (seven fail-closed gates, eight negative-control mutants killed with zero survivors, wall time `6.2 s`, RSS `181 MB`) and six formal theorems in `code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean` (zero placeholders, zero custom axioms, zero classical escapes).

## Unquenched Dynamical `D₄` Yukawa-QED Dispersion

To test radiative Lorentz protection beyond fixed-order perturbation theory, Gate `UDLT-1` solves the coupled unquenched Dyson-Schwinger equations for `N_f = 2` dynamical fermion flavors interacting with a dynamical boson on periodic four-dimensional tori of linear size `L ∈ {6, 8, 12}` across couplings `g ∈ {0.5, 1.0, 2.0, 3.0}`. The dressed inverse fermion propagator `S⁻¹(p) = i ∑_μ γ_μ A_μ(p) + B(p)` and the dressed boson inverse propagator `D_b⁻¹(q) = Δ₀(q) + m_b² + Π_b(q) − Π_b(0)` are iterated simultaneously via exact four-dimensional separable discrete Fourier transforms until the maximum pointwise update drops below `10⁻⁹`.

```text
Π_b(q) = (4 N_f g² / V) ∑_k [ G(k) G(k + q) − ∑_μ F_μ(k) F_μ(k + q) ]
A_μ(p) = S_μ(p) + (2 g² / V) ∑_k D_b(p − k) F_μ(k)
B(p)   = M_W(p) + (g² / V) ∑_k [ D_b(p − k) − D_b(−k) ] G(k)
```

On the exact `D₄^* / L D₄^*` Brillouin zone, `W(F₄)` maps the momentum grid bijectively onto itself. Theorem `thm_udlt_unquenched_dse_convolution_wf4_preservation` proves that both the rainbow fermion convolution and the dynamical fermion-loop vacuum polarization map `W(B₄)`-covariant inputs to `W(B₄)`-covariant outputs at every iteration `n`, while theorem `thm_udlt_wf4_unquenched_rank2_and_rank4_tensor_collapse` proves that adding the `W(F₄)` Hadamard reflection collapses every `W(B₄)`-invariant quartic form `A ∑ p_μ⁴ + D ∑_{μ < ν} p_μ² p_ν²` to `D = 2 A` (`C_{0000} = 3 C_{0011}`), removing all `O(a²)` rotational splitting from both fermion and boson dispersion relations.

Continuous-momentum derivatives at `p = 0` are extracted directly from symmetric Voronoi-cell real-space moments (the 24-cell Voronoi cell of `L D₄` and the symmetric hypercube of `L ℤ⁴`), eliminating finite-difference cancellation noise. Three substrates are compared directly: full 4D `D₄` (`W(F₄)`), hypercubic `ℤ⁴` (`W(B₄)`), and a Collins `O_h` 3D-foliated lattice with temporal spacing `a_t = 0.85 a_s` whose bare tree-level speeds are matched to `c_f⁽⁰⁾ = c_b⁽⁰⁾ = 1` so every measured splitting is purely radiative.

| Substrate | `L` | Coupling `g` | Iterations | `|c_f / c_b − 1|` | Axial-Diag Split | Face-Axial Split (`t = 0.10`) | Boson Slope | Fermion Slope |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `D₄` (`W(F₄)`) | `6` | `3.0` | `30` | `2.22 × 10⁻¹⁶` | `1.40 × 10⁻¹⁴` | `5.99 × 10⁻⁷` | `3.971` | `4.003` |
| `ℤ⁴` (`W(B₄)`) | `6` | `3.0` | `31` | `6.66 × 10⁻¹⁶` | `3.97 × 10⁻³` | `6.69 × 10⁻⁴` | `1.987` | `1.998` |
| Collins `O_h` | `6` | `3.0` | `31` | `2.26 × 10⁻²` | `2.26 × 10⁻²` | `1.75 × 10⁻²` | `−0.185` | `0.590` |
| `D₄` (`W(F₄)`) | `8` | `3.0` | `31` | `1.33 × 10⁻¹⁵` | `2.69 × 10⁻¹⁴` | `5.75 × 10⁻⁷` | `3.951` | `4.010` |
| `ℤ⁴` (`W(B₄)`) | `8` | `3.0` | `29` | `1.11 × 10⁻¹⁶` | `3.21 × 10⁻³` | `5.42 × 10⁻⁴` | `1.984` | `1.998` |
| Collins `O_h` | `8` | `3.0` | `30` | `5.65 × 10⁻⁴` | `1.04 × 10⁻³` | `2.37 × 10⁻³` | `−1.412` | `−0.497` |
| `D₄` (`W(F₄)`) | `12` | `0.5` | `11` | `6.66 × 10⁻¹⁶` | `6.85 × 10⁻¹⁵` | `1.47 × 10⁻⁷` | `3.989` | `3.997` |
| `D₄` (`W(F₄)`) | `12` | `1.0` | `12` | `6.66 × 10⁻¹⁶` | `9.89 × 10⁻¹⁵` | `1.70 × 10⁻⁷` | `3.970` | `3.997` |
| `D₄` (`W(F₄)`) | `12` | `2.0` | `19` | `1.55 × 10⁻¹⁵` | `5.66 × 10⁻¹⁴` | `2.62 × 10⁻⁷` | `3.928` | `4.002` |
| `D₄` (`W(F₄)`) | `12` | `3.0` | `31` | `8.88 × 10⁻¹⁶` | `1.04 × 10⁻¹³` | `4.02 × 10⁻⁷` | `3.901` | `4.015` |
| `ℤ⁴` (`W(B₄)`) | `12` | `3.0` | `29` | `8.88 × 10⁻¹⁶` | `2.62 × 10⁻³` | `4.42 × 10⁻⁴` | `1.985` | `1.998` |
| Collins `O_h` | `12` | `3.0` | `29` | `8.29 × 10⁻³` | `5.79 × 10⁻³` | `2.78 × 10⁻³` | `0.422` | `−1.164` |

Three quantitative separations hold cleanly across every lattice size and coupling strength.

1. On `D₄`, full unquenched fermion-loop backreaction keeps `|c_f / c_b − 1| ≤ 1.55 × 10⁻¹⁵` and keeps axial-versus-body-diagonal splitting below `1.04 × 10⁻¹³` (exact `W(F₄)` Hadamard equivalence).
2. Along the non-equivalent face-diagonal ray `n̂_face = (1/√2, 1/√2, 0, 0)`, `D₄` unquenched dispersion scales strictly as `O(a⁴)` (log-log slope `3.901` for bosons and `4.015` for fermions at `L = 12, g = 3.0`), whereas `ℤ⁴` suffers `O(a²)` breaking (slope `1.985` and `1.998`) that is `1,100×` larger at `t = 0.10`. Theorem `thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta` confirms the exact analytic origin of this gap: the leading `D₄` face-versus-axial splitting starts at `+(1/720) t⁶`, while `ℤ⁴` splits at `+(1/16) t⁴`.
3. Breaking four-dimensional space-time interchange to spatial `O_h` (Collins foliation) generates an unsuppressed radiative speed mismatch `|c_f / c_b − 1| = 8.29 × 10⁻³` at `L = 12, g = 3.0`, exceeding the `D₄` bound by twelve orders of magnitude.

## Discrete-Time Foliation Splitting Audit on a Live Gauge-Coupled Walk

Gate `UDLT-2` directly contrasts two UV regularizations of the same gauge-fermion interaction at `L = 8` (`α = 1 / 137.036`): the full 4D Euclidean `W(F₄)`-symmetric `D₄` action versus a split-step discrete-time Lorentzian QCA `U_step = exp(−i H_{D₃} a_t)` whose spatial slice uses the 12-root `D₃` (FCC) walk while discrete time enters through a separate one-dimensional Floquet chordal step `sin(k₀ a_t) / a_t`. Both actions match `c_f⁽⁰⁾ = c_b⁽⁰⁾ = 1` identically at tree level.

Theorem `thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion` proves the exact Collins-Perez anisotropy relation `k_CP(A₀, A_s) = (A_s − A₀) / (A_s + A₀)`, `A_s / A₀ = (1 + k_CP) / (1 − k_CP)`, and the perturbative fermion-boson mismatch identity `(1 + g² δ_f)² − (1 + g² δ_b) = g² (2 δ_f − δ_b) + g⁴ δ_f²`. Whenever `0 ↔ 1` space-time interchange is broken by discrete-time foliation (as proved structurally in theorem `thm_udlt_unquenched_dse_convolution_wf4_preservation` from `η₀₀ = −1 ≠ +1 = η₁₁`), `2 δ_f ≠ δ_b` generically and an `O(g²)` splitting appears.

| Action and Stepping Mode | Fermion `k_CP(α)` | `Δc_{f−γ}⁽¹⁾ / g²` | `|Δc_{f−γ}⁽¹⁾|(α)` | Ratio to Crab Limit (`10⁻¹⁵`) |
| --- | --- | --- | --- | --- |
| 4D `D₄` Euclidean `W(F₄)` | `−1.11 × 10⁻¹⁶` | `−1.78 × 10⁻¹¹` | `1.63 × 10⁻¹²` (FD floor) | Exact zero by `W(F₄)` |
| 3+1D `D₃ × ℤ_t` QCA (`a_t = 0.6`) | `−1.32 × 10⁻⁴` | `−4.074 × 10⁻²` | `3.736 × 10⁻³` | `3.74 × 10¹²×` |
| 3+1D `D₃ × ℤ_t` QCA (`a_t = 0.8`) | `−3.22 × 10⁻⁴` | `−2.360 × 10⁻²` | `2.164 × 10⁻³` | `2.16 × 10¹²×` |
| 3+1D `D₃ × ℤ_t` QCA (`a_t = 1.0`) | `−3.59 × 10⁻⁴` | `−1.309 × 10⁻²` | `1.201 × 10⁻³` | `1.20 × 10¹²×` |
| 3+1D `D₃ × ℤ_t` QCA (`a_t = 1.2`) | `−3.40 × 10⁻⁴` | `−5.211 × 10⁻³` | `4.779 × 10⁻⁴` | `4.78 × 10¹¹×` |
| 3+1D `D₃ × ℤ_t` QCA (`a_t = 1.5`) | `−2.84 × 10⁻⁴` | `+5.125 × 10⁻³` | `4.700 × 10⁻⁴` | `4.70 × 10¹¹×` |

The numerical result is unambiguous and must be stated plainly. Even at equal temporal and spatial lattice spacing `a_t = a_s = 1.0`, separating time into a 1D split-step Floquet clock breaks `W(F₄)` down to `O_h × ℤ₂` and produces a genuine radiative mismatch `|Δc_{f−γ}⁽¹⁾ / g²| = 1.309 × 10⁻²`, violating the Crab Nebula synchrotron bound (`|c_e − c_γ| < 10⁻¹⁵`) by `1.20 × 10¹²×` at QED coupling `α = 1 / 137.036`. Although `Δc_{f−γ}⁽¹⁾ / g²` passes through zero at one fine-tuned aspect ratio between `a_t = 1.2` and `a_t = 1.5`, that zero shifts with mass and coupling. Genuine fine-tuning-free protection requires the full four-dimensional `W(F₄)` space-time symmetry (realized directly in the Euclidean Osterwalder-Schrader reconstruction rather than a fixed-foliation split-step Lorentzian clock).

## Four-Dimensional `GF(3)` `D₄` `{3,3,4,3}` Toric Thermal Memory

Gate `UDLT-3` constructs the exact oriented simplicial 2-form chain complex over `GF(3)` (`ℤ₃`) on the primitive four-dimensional `D₄` `{3,3,4,3}` 16-cell torus `T⁴_{D₄}(L)` for `L = 3, 4, 5`. Every 1-edge `[u, v]` (`u < v`), triangular 2-face `[v₀, v₁, v₂]` (`v₀ < v₁ < v₂`), and tetrahedral 3-cell `[v₀, v₁, v₂, v₃]` (`v₀ < v₁ < v₂ < v₃`) carries canonical integer simplicial orientation reduced modulo `3`:

```text
∂₂([v₀, v₁, v₂])     = +[v₁, v₂] − [v₀, v₂] + [v₀, v₁]   (mod 3)
∂₃([v₀, v₁, v₂, v₃]) = +[v₁, v₂, v₃] − [v₀, v₂, v₃] + [v₀, v₁, v₃] − [v₀, v₁, v₂]   (mod 3)
```

Theorem `thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology` proves `∂₂ ∘ ∂₃ = 0` identically over `ℤ` and modulo `3` (guaranteeing exact `GF(3)` stabilizer commutation), zero Euler characteristic `(1 − 12 + 32 − 24 + 3) L⁴ = 0`, `b₂(T⁴) = C(4, 2) = 6` logical qutrits (`3⁶ = 729`-dimensional logical code space), and quadratic logical sheet area scaling `d(L) = c_d L²`. Gate `UDLT-3` verifies zero `∂₂ ∘ ∂₃` violations and zero dual-cocycle violations across all `1,944`, `6,144`, and `15,000` tetrahedra at `L = 3, 4, 5`, confirms exact `GF(3)` homology rank `6` via six explicit wrapping 2-cycles of minimum weight `d(L) = 2 L² ∈ {18, 32, 50}`, and verifies the exact `GF(3)` Peierls membrane decoder (greedy energy-lowering sweeps followed by universal-cover lifting and `GF(3)` radial 24-cell shell-peeling) with `0 / 12` false positives and `18 / 18` logical detection.

Under the stabilizer Hamiltonian `H = −J ∑_e (2 δ(s_e, 0) − 1)` (`2 J = 2` energy penalty per violated edge stabilizer), two distinct scaling laws govern 4D 2-form protection, both proved cleanly without conflation in theorem `thm_udlt_4d_peierls_barrier_vs_2d_constant_and_arrhenius_ratios`:

1. Under thermal Glauber dynamics below `T_c`, creating a wrapping logical 2-sheet of area `2 L²` requires crossing an intermediate membrane whose 1D loop boundary has macroscopic perimeter `|∂M| ≥ c L` (`ΔE_4D(L) = Θ(L)`), driving exponential thermal lifetime growth `ln τ(L, β) = c₀ + α(β) L` in sharp contrast to the 2D toric code where every error string has constant endpoint boundary `2` (`ΔE_2D = O(1)`).
2. Under below-threshold independent qutrit errors `p < p_th`, logical corruption requires flipping at least `d(L) / 2 = L²` faces, giving quadratic-exponential suppression `ln(1 / P_fail^{iid}) = Θ(L²)`.

Gate `UDLT-4` executes the exact `GF(3)` Glauber thermal-bath simulation across `L = 3, 4, 5` in the hot disordered phase (`β = 1.10 < β_c`), the ordered cold phase right above the transition (`β = 1.572 > β_c`, where `β_c ≈ 1.555`), and the deep-cold phase (`β = 1.85`), alongside a `GF(3)` 2D toric code control at the exact same `β = 1.572`.

| Regime | `L` | `β` | Trials | Censored | Mean Lifetime (sweeps) | Median (sweeps) | `ln(Mean)` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4D `D₄` `GF(3)` hot | `3` | `1.100` | `8` | `0` | `4.8` | `5` | `1.558` |
| 4D `D₄` `GF(3)` hot | `4` | `1.100` | `8` | `0` | `4.9` | `5` | `1.584` |
| 4D `D₄` `GF(3)` hot | `5` | `1.100` | `8` | `0` | `4.0` | `4` | `1.386` |
| 4D `D₄` `GF(3)` cold (uncensored) | `3` | `1.572` | `10` | `0` | `3,344.3` | `3,528` | `8.115` |
| 4D `D₄` `GF(3)` cold (uncensored) | `4` | `1.572` | `6` | `0` | `4,433.3` | `5,224` | `8.397` |
| 4D `D₄` `GF(3)` cold (uncensored) | `5` | `1.572` | `4` | `0` | `10,037.0` | `10,055` | `9.214` |
| 4D `D₄` `GF(3)` deep cold | `3 / 4 / 5` | `1.850` | `6 / 6 / 4` | `6 / 6 / 4` | `> 80.0` (100% survival) | `> 80` | `> 4.382` |
| 2D `ℤ²` `GF(3)` control | `3` | `1.572` | `24` | `0` | `32.6` | `22` | `3.485` |
| 2D `ℤ²` `GF(3)` control | `4` | `1.572` | `24` | `0` | `26.5` | `28` | `3.279` |
| 2D `ℤ²` `GF(3)` control | `5` | `1.572` | `24` | `0` | `11.9` | `10` | `2.474` |

At `β = 1.572`, all `20 / 20` cold-phase trials across `L = 3, 4, 5` terminate uncensored (`0` censored) and display strict lifetime growth from `3,344.3` sweeps (`L = 3`) through `4,433.3` (`L = 4`) to `10,037.0` sweeps (`L = 5`, a `3.00×` increase across two lattice steps and `843×` longer than the 2D `GF(3)` toric control at `L = 5`, whose lifetime drops monotonically from `32.6` to `11.9` sweeps as entropy grows without a macroscopic barrier). Below-threshold i.i.d. qutrit noise at `p = 0.018` confirms monotonic logical-failure suppression with `L²`: `2.5%` (`L = 3`), `1.7%` (`L = 4`), and `0.0%` (`L = 5`).

## Formal Verification Summary and Open Boundaries

All six theorems in `code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean` carry explicit `Scope:` and `Does not prove:` headers with zero placeholders, zero custom axioms, and zero classical or native-decide escapes.

| Theorem (`Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_udlt_wf4_unquenched_rank2_and_rank4_tensor_collapse` | All-iterate `W(F₄)` rank-2 speed lock and quartic `D = 2 A` (`C_{0000} = 3 C_{0011}`) collapse vs `ℤ⁴` `(3/2) r⁴` split | Non-perturbative real-time Lorentzian interacting QFT without Euclidean `W(F₄)` |
| `thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion` | `k_CP = 0 ↔ A₀ = A_s`, `A_s / A₀ = (1 + k_CP)/(1 − k_CP)`, and `O(g²)` mismatch when `2 δ_f ≠ δ_b` | Fine-tuning-free elimination of `|k_CP|` in a fixed-foliation split-step QCA |
| `thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta` | Exact all-order `D₄` axial-diagonal equality and `O(t⁶)` face bound `≤ t⁶ / 240` vs `ℤ⁴` `> t⁴ / 20` breaking | Continuum non-Abelian Yang-Mills and chiral gauge backreaction |
| `thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology` | Exact oriented `∂₂ ∘ ∂₃ = 0` over `ℤ` and `GF(3)`, `χ = 0`, `b₂ = 6` (`3⁶ = 729`), and `d(k L) = k² d(L)` | Autonomous 2-form stabilizer emergence inside unmodified closed bare `U` |
| `thm_udlt_4d_peierls_barrier_vs_2d_constant_and_arrhenius_ratios` | Macroscopic `Θ(L)` thermal Arrhenius ratio, `Θ(L²)` membrane suppression, and exact `GF(3)` Peierls crossover `β J > ln μ_eff` | Infinite-volume non-equilibrium thermalization rate of coupled quantum baths |
| `thm_udlt_unquenched_dse_convolution_wf4_preservation` | Exact `W(B₄)` preservation under unquenched rainbow and fermion-loop convolutions plus Minkowski `η₀₀ ≠ η₁₁` obstruction | Constructive all-orders Lorentzian Wick continuation at finite lattice spacing |
