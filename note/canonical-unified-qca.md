# Proposed Extension Candidate $`U_*`$ (Proposal 008), Bare-$`U`$ Spin-1 Obstruction, and Composite Bell Bounds

This note closes three coupled structural questions for Vibe Theory on the 4D hyperbolic honeycomb $`\{3,4,3,4\}`$ and its flat 4D $`D_4`$ Euclidean stand-in ($`\{3,3,4,3\}`$ lattice, distinct from the 3D $`\{4,3,4\}`$ horosphere). First, it extends the $`\mathbb{Z}_2^{216}`$ spin-1 obstruction on unmodified 0-link bare $`U`$ to arbitrary finite-density $`k`$-body states ($`k \ge 1`$), proving exact $`M_{\mathrm{pair}}`$ freezing for dock occupancy $`\ge 3`$ and exact transverse spin-1 blindness on the active $`k = 2`$ pair channel. Second, it evaluates exact $`\ell^2`$ composite doublon Bell transport inside unmodified bare $`U`$, establishing both positive 1D geodesic-line CHSH clearance ($`S = 2.7569 > 2`$, $`\eta = 0.9872`$) and the sharp 1D-versus-3D trapping boundary. Third, it studies **Proposed Extension Candidate $`U_*`$ (Proposal 008)** (a candidate link-bearing extension, NOT adopted bare-$`U`$ base dynamics) uniting the $`2T = \mathrm{SL}(2, 3)`$ spinor fiber, dynamical non-Abelian $`Q_8`$ and $`2T`$ gauge links on 24-cell triangular plaquettes, the chiral $`D_4`$ walk shift, and 4D $`\{3,3,4,3\}`$ 2-form stabilizer compatibility, alongside an explicit 1-loop discrete-time Collins-Perez Lorentz audit and a 1D 6-site confining tight-binding Bell benchmark.

Every mathematical statement below is backed by four public machine-checked Lean 4 headline theorems (plus two demoted private helpers for recycled $`D_4`$ root-moment and $`11/12`$ bridges) in `code/proof/Vibe/CanonicalUnifiedQCA.lean` and deterministic fail-closed verification (7/7 gates, 9/9 negative-control mutants killed) in `test/verify/canonical-unified-qca.ts`.

---

## Challenge 3 Closure on 0-Link Bare $`U`$

Unmodified 9-role bare $`U`$ acts on finite-excitation configurations of $`\{3,4,3,4\}`$ through the palindromic 8-layer beat $`U = S \circ \Phi_{\mathrm{odd}} \circ D \circ M_{\mathrm{meet}} \circ M_{\mathrm{pair}}(\zeta_{18}) \circ K \circ D \circ \Phi_{\mathrm{odd}}`$. Earlier audits proved $`\mathbb{Z}_2`$ per-line parity conservation for single-particle and few-body sectors. Three exact mechanisms close the remaining finite-density ($`k \ge 3`$) and pair-channel ($`k = 2`$) loopholes for transverse spin-1 gauge propagation in 0-link bare $`U`$.

1. **Arbitrary-$`k`$ $`\mathbb{Z}_2^{216}`$ Parity Conservation:** Every layer of `fockBeat9` preserves all $`12 \times 2 \times 9 = 216`$ line-tone-role parities $`P_{l, s, r} = N_{l, s, r} mod 2`$ across all beats $`t \in \mathbb{N}`$ for every finite-excitation state of arbitrary particle number $`k \ge 1`$. Adding an arbitrarily dense sea of pairs or loop-gas excitations never flips any odd-parity line sector $`P_{l_1, s, r} = 1`$ into a distinct transverse line $`l_2 \neq l_1`$.
2. **Exact $`M_{\mathrm{pair}}`$ Identity Freeze at Occupancy $`\ge 3`$:** The pair-line mixer $`M_{\mathrm{pair}}(\zeta_{18})`$ activates exclusively when a dock contains one sole identical pair on a single antipodal line with all remaining 22 slots empty. On any dock with 3 or more occupied slots, `isSoleIdentPairDock9` evaluates to `false` and `siteMPair9Unit` acts as the exact identity. High-density multi-line collision vertices freeze all 216 integer line counts locally.
3. **Exact $`k = 2`$ Transverse Spin-1 Blindness:** On the sole active cross-line channel ($`k = 2`$ identical pair), the 12-line matrix $`M_{\mathrm{pair}}(e^{i \theta}) = I_{12} + ((e^{i \theta} - 1) / 12) J_{12}`$ is completely permutation-invariant ($`S_{12}`$). Every zero-sum polarization vector $`v \in \mathbb{C}^{12}`$ ($`\sum_l v_l = 0`$), spanning the entire 11-dimensional transverse dipole and quadrupole subspace, satisfies $`M_{\mathrm{pair}}(e^{i \theta}) v = v`$ identically. Only the 1-dimensional scalar s-wave `(1, ..., 1) / √12` picks up the scattering phase $`\zeta_{18}`$.

| Bare-$`U`$ Test Sector | Exact $`\mathbb{Z}[\zeta_9][1/6]`$ Result | Physical Consequence |
| --- | --- | --- |
| $`k = 3`$ pair + transverse probe (16 branches at $`t = 2`$) | 0 parity flips, $`M_{\mathrm{pair}}`$ freeze diffs $`= 0`$ | Odd probe cannot transfer to transverse line |
| $`k = 4`$ finite-density loop-gas (2,304 branches at $`t = 2`$) | 0 parity flips, $`M_{\mathrm{pair}}`$ freeze diffs $`= 0`$ | Multi-pair sea cannot unlock single-particle spin-1 hopping |
| $`k = 2`$ transverse dipole $`\vert pair l_0\rangle - \vert pair l_4\rangle`$ | 0 off-line leak, `11D` matrix error $`1.9 \times 10^{-16}`$ | Active pair channel couples strictly to $`l = 0`$ scalar s-wave |

The complete proof lives in `Vibe.CanonicalUnifiedQCA.thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction`.

---

## Bare-$`U`$ Composite Doublon Bell Transport

Whether unmodified bare $`U`$ can transport Bell-entangled composites without waveguides or gauge links splits sharply between 1D pre-aligned geodesic lines and 3D/4D free space.

A distinct-role $`M_{\mathrm{meet}}`$ `sym(+)` doublon consists of two same-tone, distinct-role vibes on a single geodesic line $`l_0`$. Because the two roles differ ($`r_a \neq r_b`$), `isSoleIdentPairDock9` is identically `false` on every branch (`thm_cuq_bare_u_distinct_role_doublon_1d_trapping_and_unitarity`). The doublon never triggers $`M_{\mathrm{pair}}(\zeta_{18})`$, incurs identically zero cross-line leakage off $`l_0`$, and propagates as a clean $`\ell^2`$ bound-state Bloch band $`E_2(P)`$ governed by the exact unitary transfer operator $`U_2(P)`$ with diagonal center-of-mass shift phases $`(e^{i P}, 1, 1, e^{-i P})`$.

At $`P = 0`$, $`U_2(0)`$ reproduces the exact $`\mathbb{Z}[\omega][1/13]`$ eigenvalue $`\lambda_2(0) = (7 + 15 \omega) / 13`$ and coincidence weight $`p(r = 0) = 6 / 13`$ to $`10^{-12}`$. Across $`P \in [0, 0.90]`$, the bound band remains localized ($`p(0) > 0.25`$) and reaches group velocity $`v_{\mathrm{max}} = 0.2174`$ cells per beat at $`P = 0.88`$. Encoding a logical qubit in disjoint role pairs ($`\{|\{0, 1\}\rangle, |\{2, 3\}\rangle\}`$ for Alice at $`-P_*`$ and $`\{|\{4, 5\}\rangle, |\{6, 7\}\rangle\}`$ for Bob at $`+P_*`$) yields exact $`S_9`$ amplitude degeneracy (0 bit-level differences in live 4D $`\{3,4,3,4\}`$ $`\mathbb{Z}[\zeta_9][1/6]`$ evolution over 4 beats, 0 off-line leakage), giving internal role visibility $`V_{\mathrm{role}} = 1.0`$. Evolving a localized Gaussian Bloch wavepacket ($`\sigma_P = 0.14`$, $`L = 64`$) for 36 beats yields detector arrival efficiency $`\eta_{\mathrm{1D}} = 0.9872`$, CHSH value $`S_{\mathrm{1D}} = 2.7569 > 2`$, and Eberhard value $`J_{\mathrm{1D}} = 3.29 \times 10^{-2} > 0`$.

This positive 1D geodesic result exposes an equally sharp 3D boundary.

1. **Strict 1D Line Confinement:** Because $`M_{\mathrm{pair}}`$ freezes on distinct roles and $`\mathbb{Z}_2^{216}`$ blocks single-vibe line changes, a bare-$`U`$ doublon can never scatter, steer, or radiate into the other 11 antipodal lines. It transports Bell pairs only along pre-aligned 1D geodesics.
2. **Isotropic 3D/4D Dilution Failure:** Any uncollimated 0-link bare-$`U`$ source distributed isotropically over the 12 lines ($`\eta = 1 / 12`$) or 24 ports ($`\eta = 1 / 24`$) yields $`S_{\mathrm{ZX}}(1/12) = 1.7002 < 2`$, $`S_{\mathrm{ZX}}(1/24) = 1.8417 < 2`$, and $`J < 0`$ for every tilt parameter $`r > 0`$ (`thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy`).
3. **Detector Basis Rotation:** Because bare $`U`$ conserves every per-role count $`N_{s, r}`$ identically, computational $`Z`$ readout is native whereas rotated `(X, Y)` Bell analyzer bases require external or link-mediated role-mixing gates at the detector stations.

---

## Proposed Extension Candidate $`U_*`$ (Proposal 008)

Closing the bare-$`U`$ obstructions simultaneously (`VR-01` through `VR-04`) motivates testing **Proposed Extension Candidate $`U_*`$ (Proposal 008)** (not adopted bare-$`U`$ base dynamics), an explicit link-bearing candidate unitary operator on $`\{3,4,3,4\}`$ and its flat 4D $`D_4`$ Euclidean stand-in ($`\{3,3,4,3\}`$ lattice):

```text
U_* = U_2form(γ_A, γ_B) ∘ U_E(α) ∘ U_B(β) ∘ S_cov ∘ (C_chiral ⊗ I_color ⊗ I_links ⊗ I_2form)
```

In Lean, Theorem `thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation` proves **abstract layer-composition invariance** (assuming per-layer unitarity and Gauss commutation as hypotheses, while `test/verify/canonical-unified-qca.ts` tests finite-dimensional realizations) together with exact $`2T`$ triangular Wilson-holonomy trace invariance. The Hilbert space factors as $`\mathcal{H}_* = \mathcal{H}_{\mathrm{matter}} \otimes \mathcal{H}_{\mathrm{links}} \otimes \mathcal{H}_{\mathrm{2form}}`$. Matter sites carry a $`2T = \mathrm{SL}(2, 3)`$ spinor fiber ($`\mathbb{C}^2`$ or $`\mathbb{C}^4 = 2_L \oplus 2_R`$, where $`rep_2(-1) = -I_2`$ and $`\det = +1`$ resolve the odd-dimension $`3^k`$ commutator-determinant obstruction) paired with a color doublet $`\mathbb{C}^2`$. Oriented 24-cell edges carry dynamical non-Abelian group registers in $`\mathbb{C}[Q_8]`$ or $`\mathbb{C}[2T]`$. Triangular 2-faces of the 4D $`\{3,3,4,3\}`$ 24-cell carry 2-form stabilizer qubits governed by $`U_{\mathrm{2form}}`$.

1. **Color-Blind Chiral Coin `C_chiral`:** Acts locally on spinor/port degrees of freedom using the $`2T`$ $`\mathrm{SU}(2)`$ spinor coin (or $`D_4`$ Ginsparg-Wilson chiral unitary $`V_{\mathrm{GW}}`$ on the flat 4D $`D_4`$ Euclidean stand-in), commuting with all vertex gauge generators $`G_v(g)`$.
2. **Covariant Parallel-Transport Shift `S_cov`:** Transports matter along oriented edges $`e = (v \to w)`$ while rotating color doublets by $`rep_2(u_e)`$ (or $`rep_2(u_e^{-1})`$ on reversed hops), satisfying $`S_{\mathrm{cov}} G_v(g) = G_v(g) S_{\mathrm{cov}}`$ identically.
3. **Magnetic Plaquette Gate $`U_B(\beta)`$:** Applies diagonal unitary phases $`\exp(i \beta \mathrm{Re} \mathrm{Tr}(W_\Delta))`$ built from the ordered triangular holonomy $`W_\Delta = rep_2(u_2) rep_2(u_1) rep_2(u_0)`$. Under local vertex gauge transforms $`(g_0, g_1, g_2) \in (2T)^3`$, $`W_\Delta`$ transforms by conjugation $`rep_2(g_0) W_\Delta rep_2(g_0)^{-1}`$, keeping $`\mathrm{Tr}(W_\Delta)`$ strictly invariant.
4. **Non-Abelian Electric Kinetic Gate $`U_E(\alpha)`$:** Applies the bi-invariant Peter-Weyl Casimir unitary $`\exp(-i \alpha P_{\mathrm{triv}})`$ on every link register, commuting with all left and right vertex gauge actions while failing to commute with $`U_B(\beta)`$ ($`\lVert [U_E, U_B] \rVert_F = 0.443`$), generating live electric-magnetic gauge dynamics.
5. **Commuting 24-Cell 2-Form Stabilizer Layer $`U_{\mathrm{2form}}(\gamma_A, \gamma_B)`$:** Acts via $`\exp(i \gamma_A A_e) \exp(i \gamma_B B_c)`$ on the 24-cell chain complex (24 vertices, 96 edges, 96 triangles, 24 octahedra, Euler characteristic 0, $`\partial_2 \partial_3 = 0 mod 2`$), preserving exact unitarity and commuting with all stabilizers $`A_e`$, $`B_c`$, and gauge generators $`G_v(g)`$.

---

## Simultaneous Verification Results on $`U_*`$ and 1D Confining Benchmark

All five requirements on Proposed Extension Candidate $`U_*`$ (Proposal 008) plus the separate 1D 6-site confining tight-binding Bell benchmark were audited deterministically in `test/verify/canonical-unified-qca.ts` with per-equation negative-control mutants.

| Observable | Measured Value | Target / Verdict |
| --- | --- | --- |
| $`Q_8`$ triangular plaquette ($`\dim = 6{,}144`$) unitarity & Gauss | $`unitErr = 8.2 \times 10^{-15}`$, $`\lVert [U_*, G_v] \rVert = 0.0`$ | Pass (9/9 mutants kill broken links $`\lVert [U_*, G_v] \rVert > 1`$) |
| $`2T = \mathrm{SL}(2, 3)`$ closed loop ($`\dim = 4{,}608`$) unitarity & Gauss | $`unitErr < 10^{-14}`$, $`\lVert [U_*, G_v] \rVert = 1.4 \times 10^{-16}`$ | Pass across all $`2 \times 24 = 48`$ vertex-group generators |
| 24-cell 2-form chain complex & stabilizer layer | `24 / 96 / 96 / 24`, 0 $`\partial_2\partial_3 mod 2`$ violations | Pass ($`unitErr < 10^{-14}`$, $`[U_F, A_e] = [U_F, B_c] = 0`$) |
| IR fermion-boson speed gap ($`c_f / c_b`$ on axial, root, dual) | $`\max \vert c_f / c_b - 1\vert = 3.04 \times 10^{-9}`$ | Pass ($`46\times`$ bare speed gap closed cleanly) |
| Sakharov 1-loop induced gravity `G_ind` ($`\mathrm{SM} + 3 \nu_R`$) | Flat chordal $`m_0 = 1`$: $`r = 1.08475 > 11/12`$, $`N_{\mathrm{eff}} = +8.068`$ | Pass on flat chordal $`D_{\mathrm{ov}}^{\dagger} D_{\mathrm{ov}}`$ ($`\ell_P / a = 0.3891`$), while $`E_{\mathrm{GW}}^2`$ requires $`m_0 < 0.7842`$ and curved-space overlap at $`m_0 = 1`$ remains OPEN |
| 1-loop Collins-Perez $`\vert k_{\mathrm{CP}}\vert / g^2`$ on fixed-clock `3+1D` $`U_*`$ | 0.77725 ($`L = 16`$), 0.77609 ($`L = 12`$) | **No-Go for single fixed clock:** $`O_h`$ allows dim-4 $`k_{\mathrm{CP}} \neq 0`$ |
| 1-loop Collins-Perez $`\vert k_{\mathrm{CP}}\vert`$ & anisotropy on 4D $`W(F_4)`$ $`D_4`$ | $`\vert k_{\mathrm{CP}}\vert = 6.3 \times 10^{-15}`$, $`O(a^{3.93})`$ ($`2.89 \times 10^{-9}`$) | Pass ($`868\times`$ smaller than $`\mathbb{Z}^4`$ $`O(a^{1.96})`$ = $`2.51 \times 10^{-6}`$) |
| 1D 6-site confining tight-binding Bell benchmark (`CUQ-6`, not dynamical-link $`U_*`$) | $`\eta = 0.9715`$, $`V_{\mathrm{blind}} = 1.000000`$, $`V_{\mathrm{detuned}}(\delta g = 0.15) = 0.99530`$ (computed dynamically from evolved state), $`S_{\mathrm{ZX}} = 2.6650`$, $`S_{\mathrm{XY}} = 2.6588`$, $`J = 2.97 \times 10^{-2}`$ | Pass ($`S > 2`$ and $`J > 0`$ on 1D confining tight-binding chain, while unlinked $`1/24`$ and dephased $`V = 0.25`$ fail) |

---

## Scope Boundaries

Three critical physical boundaries remain explicit and unsoftened by this construction.

1. **Extension Candidate Status (Proposal 008):** $`U_*`$ is a Proposed Extension Candidate (Proposal 008), not adopted bare-$`U`$ base dynamics. Gate `CUQ-6` is a 1D 6-site confining tight-binding Bell benchmark computing visibility dynamically from evolved spin-branch wavefunctions, not a dynamical-link $`U_*`$ Bell simulation.
2. **Fixed-Clock Discrete Stepping versus 4D $`W(F_4)`$ Protection:** Gate `CUQ-5` proves directly at 1-loop that executing $`U_*`$ on a single fixed temporal foliation (`3+1D` discrete beat along $`e_0`$, leaving only spatial octahedral symmetry $`O_h = Stab_{W(F_4)}(e_0)`$) generates a nonzero $`O(g^2)`$ dimension-4 Collins-Perez Lorentz violation ($`|k_{\mathrm{CP}}| / g^2 = 0.77725`$). Exact 1-loop protection ($`|k_{\mathrm{CP}}| = 0`$ and $`O(a^4)`$ leading rotational anisotropy) holds in the 4D $`W(F_4)`$-symmetric $`D_4`$ formulation (realized via Osterwalder-Schrader reflection-positive Euclidean Wick continuation or $`W(F_4)`$-orbit foliation averaging). Resolving non-perturbative real-time Lorentz restoration without a preferred clock frame remains open.
3. **Discrete Group Links versus Continuum Standard Model Gauge Theory:** Unifying $`Q_8`$ and $`2T = \mathrm{SL}(2, 3)`$ gauge links with $`2T`$ spinors and 24-cell 2-form stabilizers closes exact local non-Abelian Gauss invariance and speed matching inside candidate $`U_*`$. Continuous $`\mathrm{SU}(3) \times \mathrm{SU}(2) \times U(1)`$ Yang-Mills scaling ($`\beta \to \infty`$), non-Abelian lattice chiral anomaly cancellation, and the sign of curved-space overlap 1-loop induced gravity at $`m_0 = 1.0`$ remain open problems.
