# Quaternionic Dirac Decoupling, Charge Uniqueness, Triality Obstruction, and Qutrit Discriminants

Engineering blueprint for worktree `research/quaternionic-dirac-charge-triality-harvest`, harvesting five genuinely rigorous, non-circular mathematical mechanisms identified during comparative literature review while strictly rejecting non-associative octonionic dynamics, nonlocal hidden-variable maps, and circular measurement axioms.

> **Build dependency note:** Implement new Rust verification engines on top of the curated pure-Rust Cargo workspace (`code/compute/base/`, `nalgebra`, `faer`, `num-complex`, `num-rational`, `serde_json`, `clap`) once `refactor/standard-rust-libs` merges into `make`.

---

## Five Non-Circular Targets

### 1. Exact Riccati/Eriksen Block Decoupling, Unbounded-`P` Lyapunov Gap, and Dressed Quaternionic Product on `D₄`
- **Gap closed:** `Vibe.CurvedHoneycombDiracWalk` proves unitarity, `Spin(4,1)` boosts, `C_4` holonomy, and Lichnerowicz `D²`, but does not yet prove exact positive/negative-frequency block decoupling, an unbounded-`P` spectral gap (`‖w‖ < ‖u‖`), or single-product extraction of Darwin, Thomas (`1/2`), and Fokker-de Sitter geodetic (`γ_PPN + 1/2`) spin-orbit couplings on `D₄`.
- **Deliverables:**
  - Lean `4.35.0`: `code/proof/Vibe/D4RiccatiDiracDecoupling.lean` (Banach Riccati operator equation `2 M R + {G, R} + [R, V] + c R P R = c P`, Eriksen block unitarity, unbounded-`P` Lyapunov coercivity `‖w‖ < ‖u‖`, and `3 × 3` quaternionic dressed product `X̃_W X̃_W†` on `2T ⊂ ℍ*`).
  - Rust (`base` + `faer`/`nalgebra`): `code/compute/physics/d4-riccati-dirac-decoupling-rust/` verifying `‖w‖ < ‖u‖` and isotropic `O(a⁴)` Darwin/Thomas/geodetic precessions on `D₄` vs `ℤ⁴`.

### 2. Parametric 16-State `B − L` Charge-Quantization Uniqueness (Bridging `SpectralTriple24Cell` to `StandardModelCore`)
- **Gap closed:** Proves that solving all four local gauge/gravitational anomalies on one 16-Weyl generation leaves an exact 1-parameter `B − L` family where hydrogen neutrality (`Q_p + Q_e = 0`) holds for every shift `t = Y_{ν_R}`, and turning on `SpectralTriple24Cell`'s Majorana `T`-block (`2 Y_{ν_R} = 0`) uniquely fixes `t = 0`, locking exact neutron neutrality (`Q_n = 0`) and exact quark charges (`Q_u = 2/3, Q_d = −1/3`) without assuming `Spin(10)`.
- **Deliverables:**
  - Lean `4.35.0`: `code/proof/Vibe/ParametricMajoranaChargeUniqueness.lean` (`0 sorry`, `0` custom axioms).

### 3. `S₃` / `D₄`-Triality Degree-`< 6` Flavor-Potential Flat-Circle Obstruction
- **Gap closed:** Proves alongside `Vibe.FlavorAndHiggsClosure` that any smooth `S₃`-invariant (hence `D₄`-triality-invariant) polynomial potential `V(T₁, T₂, D)` of degree `< 6` on 3 eigenvalues has a flat tangent direction along the fixed-`(T₁, T₂)` circle at every 3-distinct-eigenvalue critical point. Therefore renormalizable `deg ≤ 4` triality-invariant potentials split generations at most `2 + 1`, rigorously proving why full 3-generation mass splitting requires either `deg ≥ 6` (`(det Y)²`) or explicit `2T`/`A₄` triality breaking.
- **Deliverables:**
  - Lean `4.35.0`: `code/proof/Vibe/TrialityFlavorDegreeSixObstruction.lean`.

### 4. Quaternionic Gordon Current (`g_s = 2`, Zero Tree-Level EDM) and Von Laue `M_g = M_i` for `D₄` QCD Hadrons
- **Gap closed:** Bridges `Vibe.BoundStatesOPEAndTraceAnomaly` with exact Lean proofs that (a) the `2T ⊂ ℍ*` Dirac current obeys Gordon decomposition (`g_s = 2`, zero tree-level rest EDM, boosted electric dipole `(v/c²) × μ`), and (b) von Laue stress cancellation (`∑_i T_{ii} = 0`) enforces exact `M_g = M_i` independent of `γ_PPN` for `D₄` trace-anomaly hadron mass.
- **Deliverables:**
  - Lean `4.35.0`: `code/proof/Vibe/QuaternionicGordonAndVonLaueEquivalence.lean`.

### 5. Associative Qutrit Glennie `G₈` Null Discriminant (`Q_GL^op ≡ 0`) and Exact-Rational Qutrit Lab Protocol
- **Gap closed:** Proves directly over Vibe's associative `M₃(ℤ[ζ₉][1/6])` qutrit algebra (`Vibe.Ninth`, `X₃, Z₃, S₃, H₃, T₃`) that Glennie's degree-8 Jordan identity vanishes identically (`Q_GL^op ≡ 0`), establishing a sharp, machine-checked experimental discriminant against non-associative `J₃(𝕆)_+` proposals, while adopting exact-rational (`num-rational`) multinomial variance, Neyman shot allocation, and `L₁` systematic-error ceilings for Vibe's own qutrit signatures (`k* = 4` chirality threshold, `T₃` order-9 phase, `D₄` 5-design isotropy).
- **Deliverables:**
  - Lean `4.35.0`: `code/proof/Vibe/AssociativeQutritGlennieDiscriminant.lean`.
  - Rust (`base` + `num-rational` + `serde_json`): `code/compute/physics/qutrit-glennie-and-vibe-witness-rust/`.

### 6. Born `|ψ|²` From 1-Hop Spacelike No-Signaling, `18^D` Equal-Amplitude Bulk Splitting, and Discrete `D₄` Pilot-Guide Equivariance
- **Gap closed:** Shrinks the Born-rule axiom to its irreducible mathematical floor without smuggling collapse or circular axioms. Proves (a) that 1-hop `{3,4,3,4}` spacelike no-signaling PLUS multipartite joint-to-marginal consistency (`∑_b P_{AB} = P_A`, closing the single-party `μ_sq` countermodel in `Vibe.CrossSectorLocksAndQCAFoundations`) across entangled `ℤ[ζ₉][1/6]` pairs uniquely forces linear `Tr(ρ_A Π_k) = |ψ_k|²` (eliminating Gleason and fine-graining additivity as separate quantitative axioms), (b) that `{3,4,3,4}`'s `18 = 2 · 3²` bulk shell branching matches `ℤ[ζ₉][1/6]`'s `{2, 3}` primes so every rational `m_k / 6^{2n}` profile admits an exact equal-amplitude bulk refinement where unweighted `S_M` micro-branch counting equals `|ψ_k|²` (alongside the exact fixed-linear-`U` no-go theorem), (c) the formal 4-way single-outcome trilemma, and (d) a head-to-head Rust benchmark of discrete `D₄` equivariant pilot-guide Valentini `H`-theorem relaxation (`P → |ψ|²`) vs perspectival branching.
- **Deliverables:**
  - Lean `4.35.0`: `code/proof/Vibe/BornFromSpacelikeNoSignaling3434.lean` (`0 sorry`, `0` custom axioms).
  - Rust (`base` + `faer` + `serde_json` + `clap`): `code/compute/physics/born-causality-and-pilot-equivariance-rust/`.
  - Analysis doc: `note/project/vibe/research/born-rule-axiom-and-creative-alternatives.md` (workspace).

---

## Explicitly Rejected Non-Targets (Dead Ends Kept Out of `deck/vibe`)
- Non-associative octonion `𝕆` or `J₃(𝕆)_+` dynamical state spaces (already excluded in `Vibe.Countermodels`, fail BGW tensoring, and `H₃(ℍ₀)` decouples identically under Cayley-Dickson `ℤ₂` parity).
- Continuous uncomputable hidden-variable measurement proposals (Householder Born smuggling, nonlocal `B(a, b, Λ)`, Haar-typical `Λ* ∈ S⁶`, circular Axiom P1 MWI exclusion).
- Hand-picked `SU(2)_L` inside a 24D `Cl(6)` commutant (strictly weaker than `Vibe.SpectralTriple24Cell`'s KO-dim 6 order-one selection).
