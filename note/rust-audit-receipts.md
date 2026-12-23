# Rust Simulation Audit Receipts

This document records three defects found during six independent, blind zero-context AI referee audit passes on unverified Rust numerical crates after every Lean 4 theorem compiled with zero `sorry` and every Rust unit test passed. Passing Lean kernel compilation certifies formal statements inside `code/proof/Vibe/`. Passing green unit tests inside a numerical crate certifies only the assertions those tests actually check.

All three bugs lived in standalone Rust simulation crates outside the Lean kernel. Every fix below is live in the repository, backed by a targeted regression test, and reproducible directly with `cargo test --release`.

## Summary of Audited Findings

| Defect | What Passed CI | What Blind Audit Caught | Fix and Regression Test Added |
| --- | --- | --- | --- |
| $`\mathrm{SU}(3)`$ effective-potential sign typo | Pure-interval Dobrushin sweep and `cargo test --release` passed | Six mixed diagonal terms $`O_{21}\text{–}O_{26}`$ ($`U_{jj} \bar{U}_{kk}`$, $`j \neq k`$) in `su3_iv.rs` used `+1/24` instead of `-1/24`, violating $`H_{\mathrm{eff}} psi_0 = 0`$ and convexity | Restored `Iv::rat(-1.0, 24.0)` ($`c_{\mathrm{m1},24}`$) across $`O_{21}\text{–}O_{26}`$, re-certified pure-interval $`\mathrm{SU}(3)`$ ceilings, and added `test_su3_veff_27_matches_exact_witten_potential_and_convexity` |
| Correlated SplitMix64 noise-benchmark RNG seeds | Multi-threaded qLDPC Monte Carlo noise benchmarks and Wilson CI checks passed | Worker threads seeded linearly by `tid * 0x9e3779b97f4a7c15` landed 1–9 steps apart inside the same SplitMix64 stream, collapsing independent trials by roughly `10x` | Replaced linear stride seeding with double-mixed `DetRng::from_stream(base_seed, stream_id)` per trial across both qLDPC crates and added `test_det_rng_stream_zero_overlap_across_threads` (100,000 draws, 0 overlaps) |
| Ising susceptibility blow-up above the spinodal | Finite-ball loopy BP sweeps and thermodynamic reports passed | Finite-difference `m / dh` ($`dh = 1 \times 10^{-6}`$) kicked loopy BP onto the ordered branch above the spinodal ($`rho_{\mathrm{lin}} \ge 1`$), reporting $`R_{\mathrm{SG}}`$ up to $`1.60 \times 10^{15}`$ against an exact Ising ceiling of $`\vert dB_R\vert = 2{,}040`$ on $`D_4`$ $`R = 5`$ (`7.8e11x` overshoot) | Replaced finite-difference `m / dh` with exact analytical linearized BP susceptibility propagation returning `spinodal_unstable = true` and `null` when $`rho_{\mathrm{lin}} \ge 1`$, gated by `test_intermediate_phase_on_exact_b2_ball` |

---

## Receipt 1: $`\mathrm{SU}(3)`$ Effective-Potential Sign Typo (`+1/24` vs `-1/24`)

- **Affected file:** `code/compute/physics/higher-block-d4-ym-rust/src/su3_iv.rs` (lines `1956-1961`)
- **Accompanying test file:** `code/compute/physics/higher-block-d4-ym-rust/src/main.rs` (`test_su3_veff_27_matches_exact_witten_potential_and_convexity`)
- **Defect mechanism:** When building the 27-operator interval representation of the $`\mathrm{SU}(3)`$ Witten effective potential `V_eff`, six off-diagonal mixed terms $`O_{21}\text{–}O_{26}`$ corresponding to $`U_{jj} \bar{U}_{kk}`$ ($`j \neq k`$) carried `c_1_24 = Iv::rat(1.0, 24.0)` instead of `c_m1_24 = Iv::rat(-1.0, 24.0)`. That sign error broke the exact ground-state annihilation identity $`H_{\mathrm{eff}} psi_0 = 0`$ and distorted the interval convexity matrix underlying the $`\mathrm{SU}(3)`$ Dobrushin contraction proof.
- **Fix verified on disk:** All six terms at `su3_iv.rs:1956-1961` now use $`c_{\mathrm{m1},24}`$ (`Iv::rat(-1.0, 24.0)`), matching the diagonal terms $`O_{18}\text{–}O_{20}`$ at lines `1946-1954` and the `alpha27` coefficient table at lines `2243-2262`. The full pure-interval sweep was re-executed (`results-full.json`), re-certifying $`B_{25}/S_{13}`$ at $`beta = 0.606`$ (first fail at $`beta = 0.607`$, $`rho_{\mathrm{hi}} = 1.0076`$) and $`B_{17}/S_{13}`$ at $`beta = 0.607`$ (first fail at $`beta = 0.608`$, $`rho_{\mathrm{hi}} = 1.0015`$).
- **Regression test:** `test_su3_veff_27_matches_exact_witten_potential_and_convexity` evaluates the 27-operator expansion directly against the exact 8-generator Frobenius-orthonormal $`\mathfrak{su}(3)`$ Witten Laplacian $`(-Delta e^{-Phi}) / e^{-Phi}`$ across concrete $`\mathrm{SU}(3)`$ matrices.
- **Reproduce:**
  ```sh
  cargo test --release --manifest-path code/compute/physics/higher-block-d4-ym-rust/Cargo.toml test_su3_veff_27_matches_exact_witten_potential_and_convexity
  ```

---

## Receipt 2: Correlated SplitMix64 Thread-Stride Seeds in qLDPC Noise Benchmarks

- **Affected files:**
  - `code/compute/physics/compact-hyperbolic-thresholds-rust/src/gf3_core.rs` (lines 147-182)
  - `code/compute/physics/compact-hyperbolic-thresholds-rust/src/covers.rs` (line `2559`)
  - `code/compute/physics/compact-hyperbolic-thresholds-rust/src/d4_toric.rs` (line 522)
  - `code/compute/physics/compact-4d-circuit-qldpc-rust/src/gf3_core.rs` (lines 147-182)
  - `code/compute/physics/compact-4d-circuit-qldpc-rust/src/compact_tower.rs` (line `2192`)
  - `code/compute/physics/compact-4d-circuit-qldpc-rust/src/d4_upgraded.rs` (lines `1732, 2285`)
- **Scope clarification:** The base $`\{3,4,3,4\}`$ automaton is strictly deterministic and uses no random number generator. This bug was confined exclusively to the Monte Carlo Pauli noise-injection harness used to benchmark qLDPC decoders.
- **Defect mechanism:** SplitMix64 advances its internal state by adding the golden-ratio constant `0x9e3779b97f4a7c15` on every draw. Initializing thread `tid` with $`base_{\mathrm{seed}}.wrapping_{\mathrm{add}}((tid as u64).wrapping_{\mathrm{mul}}(0x9e3779b97f4a7c15))`$ placed adjacent worker threads exactly 1–9 steps apart inside the identical pseudorandom sequence, causing overlapping fault draws across workers, collapsing effective sample count by roughly `10x`, and generating non-monotone failure-rate artifacts. During the same remediation pass, the 2D toric control decoder sign alignment (`d4_toric.rs`) and per-layer Konig edge-disjoint idle-noise schedules (`covers.rs`) were also corrected.
- **Fix verified on disk:** Both crates now instantiate per-trial streams via `DetRng::from_stream(base_seed, trial_idx as u64)`, applying double-mixed `splitmix64_mix` finalization ($`splitmix64_{\mathrm{mix}}(base_{\mathrm{seed}} \wedge splitmix64_{\mathrm{mix}}((stream_{\mathrm{id}} + 1) * 0x9e3779b97f4a7c15 + 0x517cc1b727220a95))`$) so adjacent streams never share shifted states.
- **Regression tests:** `test_det_rng_stream_zero_overlap_across_threads` draws 10,000 values from each of 10 adjacent streams (100,000 total draws) and asserts 0 duplicates, while `test_2d_toric_all_weight1_x_and_z_errors_decode_to_zero` exhaustively checks every weight-1 $`X`$ and $`Z`$ error on $`L = 3, 5`$.
- **Reproduce:**
  ```sh
  cargo test --release --manifest-path code/compute/physics/compact-hyperbolic-thresholds-rust/Cargo.toml test_det_rng_stream_zero_overlap_across_threads
  ```

---

## Receipt 3: Ising Spin-Glass Susceptibility Blow-Up Above the Spinodal (`7.8e11x` Overshoot)

- **Affected file:** `code/compute/physics/non-amenable-thermo-rust/src/main.rs` (lines 723-815, `1288-1302`, `1721-1739`)
- **Defect mechanism:** The free-boundary Ising spin-glass overlap $`R_{\mathrm{SG}} = sum_{v in dB_R} (d m_v / d h_0)^2`$ was previously approximated by finite differencing loopy belief propagation with a tiny origin field $`dh = 1 \times 10^{-6}`$. Whenever the inverse temperature `beta` crossed the finite-ball BP spinodal ($`rho_{\mathrm{lin}} = \tanh(beta) * rho(B_{\mathrm{NB}}) \ge 1`$), the $`1 \times 10^{-6}`$ perturbation tipped loopy BP out of the unstable paramagnetic fixed point onto the ordered ferromagnetic branch ($`m_v \sim O(1)`$), producing $`m_v / dh \sim 10^6`$ and squaring to $`R_{\mathrm{SG}} \sim 10^14 - 1.60 \times 10^{15}`$. Because every spin obeys $`|d m_v / d h_0| \le 1`$ on a ferromagnetic Ising ball (or $`|m_v| \le 1`$ with exact linear ceiling bounded by $`|dB_R|`$), the reported $`1.60 \times 10^{15}`$ value exceeded the exact $`D_4`$ $`R = 5`$ boundary ceiling $`|dB_5| = 2{,}040`$ by a factor of $`7.8 \times 10^{11}`$.
- **Fix verified on disk:** `measure_free_boundary_sg_overlap` (`main.rs:736-815`) now computes the exact non-backtracking spectral radius $`rho(B_{\mathrm{NB}})`$ and $`rho_{\mathrm{lin}} = \tanh(beta) * rho(B_{\mathrm{NB}})`$ first. Below the spinodal ($`rho_{\mathrm{lin}} < 1 - 1 \times 10^{-12}`$), it solves the exact analytical linearized BP equation $`eta = b_0 + \tanh(beta) B_{\mathrm{NB}} eta`$ via monotone Neumann iteration with zero finite-difference division. At or above the spinodal ($`rho_{\mathrm{lin}} \ge 1 - 1 \times 10^{-12}`$), it reports `spinodal_unstable = true` and `None` (`null` in `results-full.json`) instead of a spurious blow-up.
- **Regression test:** `test_intermediate_phase_on_exact_b2_ball` verifies both decaying free-boundary SG overlap inside the linearly stable intermediate window on $`\{3,4,3,4\}`$ ($`beta = 0.10`$) and clean spinodal instability reporting ($`spinodal_{\mathrm{unstable}} == true`$, `bp_spectral_radius >= 1.0`, $`sg_{\mathrm{free}}.is_{\mathrm{none}}()`$) on flat $`D_4`$ $`R = 2`$ at $`beta = 0.10`$.
- **Reproduce:**
  ```sh
  cargo test --release --manifest-path code/compute/physics/non-amenable-thermo-rust/Cargo.toml test_intermediate_phase_on_exact_b2_ball
  ```

---

## Relationship to the Lean Rigor Audit

These Rust receipts pair directly with `note/lean-proof-rigor-audit.md`. Formal proofs in Lean 4 eliminate algebraic errors inside proved theorems, whereas Rust numerical crates require independent unit tests against exact analytical identities, decorrelated stream verification, and bounded-regime checks to prevent silent simulation bugs from passing green CI.
