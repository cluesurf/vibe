# Large-Scale Native 4D D4 Simple-Quotient Gauge Gauged Spin(7) SMG and Massless Overlap Fermions

This study extends [note/loopy-d4-horosphere-gauged-smg-and-overlap-pfaffian.md](./loopy-d4-horosphere-gauged-smg-and-overlap-pfaffian.md) from small period-2 TypeScript lattices to compiled multithreaded safe Rust (`rayon`, `faer`) paired with independent TypeScript dual-method cross-checks and three custom-axiom-free Lean 4.35.0 theorems, directly closing three open boundaries:

1. **Strictly simple 2-cycle-free 4D $`D_4`$ horosphere Binder crossings ($`N = 128`$, $`N = 256`$, $`N = 648`$):** Eliminating all period-2 parallel 2-cycles by simulating strictly simple $`D_4`$ quotients $`[4, 4, 4, 4]`$ ($`N = 128`$, 4,096 simple triangles) and $`[6, 6, 6, 6]`$ ($`N = 648`$, 20,736 simple triangles) in the same orthogonal torus family $`D_4 / (L \mathbb{Z}^4 \cap D_4)`$, plus the isotropic quotient $`D_4 / (4 D_4)`$ ($`N = 256`$, 8,192 simple triangles), paired against matched strictly simple triangle-free $`z_h = 24`$ random-regular bipartite controls ($`N = 128, 256, 648`$, 0 triangles, 0 2-cycles).
2. **Strictly simple 2-cycle-free 4D $`D_4`$ ($`N = 128 \to 256`$) dynamical $`\mathrm{SU}(2)_L`$-gauged $`\mathrm{Spin}(7)`$ SMG phase audit:** Removing all collapsed-edge and collapsed-triangle multiplicity reweighting by simulating unit-multiplicity 1,536 / 3,072 simple links and 4,096 / 8,192 simple equilateral triangles across $`\beta_{\mathrm{gauge}} \in \{0.0, 1.0, 2.0, 4.0, \infty\}`$ with exact $`Z_2`$ Polyakov-loop tunneling cuts along all 4 axes, AF-seeded cold starts for the AF Néel control, hot-versus-cold convergence audits, and converged overrelaxed Landau gauge fixing ($`\max |\partial_\mu A_\mu| \le 4.000 \times 10^{-8} < 5 \times 10^{-8}`$).
3. **True native 4D $`D_4`$ massless Ginsparg-Wilson Neuberger overlap fermions ($`N = 8, 16, 32`$) and head-to-head rough-Haar $`U(1)_Y`$ comparison against matched-volume 4D $`\mathbb{Z}^4`$:** Replacing dimensionally reduced $`[2, 2, 1, 1]`$ / $`[3, 3, 1, 1]`$ hypercubic tori with the genuine 24-root 4D $`D_4`$ Wilson-Dirac kernel and exact Neuberger overlap operator $`D_{\mathrm{ov}} = 1 + \gamma_5 \mathrm{sgn}(H_W(m_0))`$ ($`m_0 = 1.0`$, $`r_W = 1.0`$) on self-loop-free native $`D_4`$ tori $`[2, 2, 2, 2]`$ ($`N = 8`$, $`32 \times 32`$), isotropic $`D_4 / (2 D_4)`$ ($`N = 16`$, $`64 \times 64`$ singlets and $`128 \times 128`$ doublets), and $`[4, 4, 2, 2]`$ ($`N = 32`$, $`128 \times 128`$), tested directly against matched-volume 4D $`\mathbb{Z}^4`$ tori ($`[2, 2, 2, 1]`$, $`[2, 2, 2, 2]`$, $`[4, 2, 2, 2]`$) with full torus topology disclosure.

All compiled Rust simulation engines live in [code/compute/physics/d4-large-scale-gauge-chiral-rust/src/main.rs](../code/compute/physics/d4-large-scale-gauge-chiral-rust/src/main.rs), orchestrated with independent TypeScript dual-method parity checks in [code/physics/d4-large-scale-gauge-chiral-lab.ts](../code/physics/d4-large-scale-gauge-chiral-lab.ts), verified fail-closed via [test/verify/d4-large-scale-gauge-chiral-lab.ts](../test/verify/d4-large-scale-gauge-chiral-lab.ts), and formalized in [code/proof/Vibe/D4LargeScaleGaugeAndChiralOverlap.lean](../code/proof/Vibe/D4LargeScaleGaugeAndChiralOverlap.lean).

```sh
cargo build --release -p d4-large-scale-gauge-chiral-rust
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/d4-large-scale-gauge-chiral-lab.ts
```

Two back-to-back verification runs completed with 15 passed assertions, 0 failures, 0 non-finite outputs, 0 strict TypeScript errors, 0 Rust warnings under `#![forbid(unsafe_code)]` and `#![deny(warnings)]`, and 0-byte `diff` (20,643 bit-identical stdout bytes).

---

## Executive Verdict

| Study | Exact Verified Quantitative Result | Scientific Verdict |
| :--- | :--- | :--- |
| **Part A: Simple 4D $`D_4`$ Binder Crossing ($`N = 128, 256, 648`$)** | All 6 complexes verify $`2cyc = 0`$, $`dNbr = 24`$, local $`\mathrm{SU}(2)`$ gauge invariance $`\le 4.17 \times 10^{-15}`$, overrelaxation conservation $`3.36 \times 10^{-15}`$, free-leaf Bessel residual $`\le 0.00216`$, near-critical hot-vs-cold discrepancy $`\le 0.0194`$, and clean single-crossing monotonicity ($`flips = 1`$) on all 6 pairs. Strictly simple $`D_4`$ crossings sit at $`U_4(128v256) = 0.87281 \pm 0.00333`$ ($`\gamma/(d\nu) = 0.569 \pm 0.077`$), $`U_4(256v648) = 0.87128 \pm 0.00484`$ ($`\gamma/(d\nu) = 0.589 \pm 0.172`$), and same-shape $`U_4(128v648) = 0.87201 \pm 0.00218`$ ($`\Delta\beta_c \text{ vs } BP = +0.01267`$, $`\gamma/(d\nu) = 0.587 \pm 0.062`$). Matched bipartite controls cross at $`0.86283 \pm 0.00519`$, $`0.86468 \pm 0.00231`$, and $`0.86426 \pm 0.00183`$. Head-to-head $`D_4 - Rnd`$ shifts are $`+0.00775 \pm 0.00285`$ ($`+2.72\sigma`$) on the strictly same-shape orthogonal pair `128v648`, and $`+0.00999 \pm 0.00617`$ ($`+1.62\sigma`$) / $`+0.00661 \pm 0.00536`$ ($`+1.23\sigma`$) on the mixed-shape `128v256` and `256v648` pairs | **THE STRICTLY SAME-SHAPE ORTHOGONAL SIMPLE-QUOTIENT PAIR `128v648` RESOLVES AN UPWARD 3-CYCLE SHIFT $`\Delta\beta_c(D_4 - Rnd) = +0.00775 \pm 0.00285`$ ($`+2.72\sigma`$, $`+0.01267`$ ABOVE $`\beta_{\mathrm{BP}} = 0.859335`$) WITH $`\gamma/(d\nu) = 0.587 \pm 0.062`$.** Both mixed-shape pairs involving isotropic $`D_4/(4 D_4)`$ ($`N = 256`$) agree in sign and magnitude ($`+1.62\sigma`$, $`+1.23\sigma`$) but remain individually $`< 2\sigma`$ |
| **Part B: Simple-4D-$`D_4`$ ($`N = 128 \to 256`$) Gauged $`\mathrm{Spin}(7)`$ SMG** | Strictly simple unit-multiplicity $`N = 128`$ (1,536 edges, 4,096 triangles) and $`N = 256`$ (3,072 edges, 8,192 triangles, 0 2-cycles) verify local $`\mathrm{SU}(2)_L`$ gauge invariance $`\le 2.22 \times 10^{-16}`$, exact $`\beta_{\mathrm{gauge}} = 0`$ single-link integrals ($`\max \vert \mathrm{MC} - exact\vert = 0.00167`$, $`\max Z = 2.08`$), converged Landau gauge fixing ($`\max \vert \partial_\mu A_\mu\vert \le 4.000 \times 10^{-8} < 5 \times 10^{-8}`$), SMG hot-vs-cold parity ($`\max \Delta L_H = 0.0028`$, $`\max rel \Delta\chi = 0.166`$), and 6 five-copy Gribov audits across $`\beta_{\mathrm{gauge}} \in \{1.0, 2.0, 4.0\}`$ ($`\max \mathrm{spread} = 5.35 \times 10^{-7}`$). All 15/15 SMG rows across $`\beta_{\mathrm{gauge}} \in \{0.0, 1.0, 2.0, 4.0, \infty\}`$ stay $`O(1)`$ paramagnetic bounded ($`\chi_L(256) \in [0.56, 1.11]`$, $`\vert \alpha_L\vert \le 0.14`$, $`\chi_{\mathrm{sL}}(256) \in [0.97, 1.26]`$, $`\vert \alpha_{\mathrm{sL}}\vert \le 0.13`$, $`\chi_{\mathrm{stag},g}(256) \in [0.96, 1.31]`$), while Higgs FM `(+0.8, 0.0)` grows cleanly at $`\beta_{\mathrm{gauge}} = 2, 4, \infty`$ ($`\alpha_L = +1.03, +0.87, +1.00`$) and AF Néel $`(-4.0, 2.0)`$ grows cleanly at $`\beta_{\mathrm{gauge}} = 2, 4, \infty`$ in both Landau ($`\alpha_{\mathrm{sL}} = +1.15, +0.99, +0.94`$) and gauge-invariant staggered susceptibility ($`\chi_{\mathrm{stag},g}`$: $`5.18 \to 10.71`$, $`9.60 \to 18.08`$, $`21.65 \to 41.46`$) | **THE $`O(1)`$ PARAMAGNETIC $`\mathrm{Spin}(7)`$ SMG WINDOW SURVIVES INTACT ON TRUE 2-CYCLE-FREE 4D $`D_4`$ AT $`N = 128 \to 256`$ ACROSS ALL DYNAMICAL GAUGE COUPLINGS.** Both gauge-invariant ($`\chi_g`$, $`\chi_{\mathrm{stag},g}`$) and converged Landau susceptibilities cleanly separate paramagnetic SMG from $`O(N)`$-growing Higgs FM and AF Néel controls |
| **Part C: Native 4D $`D_4`$ Massless Overlap & Rough-Haar $`D_4`$ vs $`\mathbb{Z}^4`$** | Native 4D $`D_4`$ compresses the Wilson doubler band $`3.00\times`$ ($`W_{D_4} \in [0, 8/3]`$ with all doublers in `[2, 8/3]`, condition ratio 1.667 at $`m_0 = 1.0`$ vs $`\mathbb{Z}^4`$ $`[0, 8]`$, ratio 7.000). On $`D_4 / (2 D_4)`$ ($`64\times64`$ / $`128\times128`$), GW ($`4.55 \times 10^{-14}`$), $`\hat{\gamma}_5^2 = I`$ ($`4.45 \times 10^{-14}`$), $`D_{\mathrm{ov}} \hat{P}_L = P_R D_{\mathrm{ov}}`$ ($`2.25 \times 10^{-14}`$), LU vs QR ($`\le 2.06 \times 10^{-13}`$), charge-conjugation oddness ($`1.78 \times 10^{-15}`$), 4/4 $`Y = 0`$ $`\mathrm{SU}(2)_L`$ Kramers reality ($`5.11 \times 10^{-15}`$), and Lüscher cocycle ($`\le 2.13 \times 10^{-14}`$) hold to machine precision. On self-loop-free $`D_4 [4, 4, 2, 2]`$ ($`N = 32`$, $`128\times128`$, period-2 2-cycles along $`L_2 = L_3 = 2`$), both free ($`4.14 \times 10^{-14}`$) and interacting $`g_1 = 0.08`$ ($`4.72 \times 10^{-14}`$) GW identities hold, and small-amplitude $`\vert \theta\vert \le g_1`$ scaling cleanly separates $`\mathrm{SM} 16_L`$ ($`g_1^5.03`$, 6-config curved GV $`s^5.01`$) from `CubicAnom` ($`g_1^3.02`$, $`s^2.96`$) and `Lin+CubAnom` ($`g_1^3.02`$, $`s^2.95`$). On rough Haar $`U(1)_Y`$, vector-like pairs stay real ($`\le 5.8 \times 10^{-15}`$), while chiral $`\mathrm{SM} 16_L`$ phase RMS is **$`2.26\times\text{–}6.24\times`$ LARGER on $`D_4`$ than on matched-volume $`\mathbb{Z}^4`$** across $`N = 8, 16, 32`$ ($`\pm`$ jackknife SE) under both independent-link ($`0.0496\pm0.0090 \to 0.1151\pm0.0389`$ vs $`0.0219\pm0.0035 \to 0.0335\pm0.0052`$) and matched-`4V`-field ($`0.0494\pm0.0116 \to 0.1560\pm0.0316`$ vs $`0.0201\pm0.0031 \to 0.0250\pm0.0062`$) ensembles | **NATIVE 4D $`D_4`$ ACHIEVES EXACT $`3\times`$ DOUBLER COMPRESSION, EXACT GW/LÜSCHER ALGEBRA, AND EXACT $`O(g_1^5)`$ VS $`O(g_1^3)`$ SMALL-AMPLITUDE ANOMALY SEPARATION, WHILE CANDIDLY REFUTING ROUGH-HAAR $`U(1)_Y`$ PHASE SUPPRESSION.** At $`m_0 = 1.0`$, $`D_4`$'s $`3\times`$ smaller on-site diagonal shift $`2 r_W - m_0 = 1.0`$ versus $`\mathbb{Z}^4`$'s $`4 r_W - m_0 = 3.0`$ leaves $`\mathbb{Z}^4`$'s bulk $`H_W`$ spectrum $`3\times`$ more diagonally dominant ($`\mathrm{sgn}(H_W) \approx \gamma_5`$) under random-phase cancellation while $`D_4`$'s bulk spectrum sits closer to zero (compounded by `12 N` vs `4 N` links) |
| **Part D: Lean `4.35.0` Formalization (`Vibe.D4LargeScaleGaugeAndChiralOverlap`)** | 3 custom-axiom-free public headline theorems compiled with 0 errors, 0 warnings, 0 hygiene findings (`--strict-portability`), and standard axioms `[propext, Classical.choice, Quot.sound]` only, paired with $`10^{-14}`$ pure-TS vs Rust dual-method cross-parity | **ALGEBRAIC SIMPLICITY (0 2-CYCLES, $`192 = 6 \times 32`$ ORDERED ROOT TRIANGLES PER VERTEX), NATIVE $`D_4`$ DOUBLER FLOOR $`W \ge 2`$ + GW OPERATOR ALGEBRA, AND BINDER FSS CONTRACTION + SCOPE BOUNDARIES ARE MACHINE-CHECKED IN LEAN 4.35.0** |

---

## Parameter and Regulator Disclosure

- **Fitted empirical parameters:** $`k_{\mathrm{continuous}} = 0`$, $`k_{\mathrm{discrete}} = 0`$ (zero empirical curve fitting)
- **Deterministic PRNG:** Pinned 64-bit SplitMix64 seeding per-task 32-bit `xoshiro128**` (Parts A and B) and 64-bit SplitMix64 (topology and Part C) with deterministic `rayon` index collection and zero ambient RNG or wall-clock output on stdout
- **Continuous controls:**
  - Part A: $`\beta_{\mathrm{UV}} = 8.88`$, $`w = \varphi^{-2} = 0.381966011250`$, $`L_5 = 6`$, $`\beta_{\mathrm{horiz}} \in \{0.0, 0.83, 0.850, 0.859335, 0.868, 0.876, 0.884, 0.895, 2.50\}`$
  - Part B: $`\mathrm{Spin}(7)`$ cluster $`y_{\mathrm{Yuk}} = 1.0`$, $`\beta_T = 2.0`$, $`t_{\mathrm{hop}} = 1.0`$, $`(\beta_{\mathrm{rotor}}, g_{\mathrm{4f}}) \in \{(+0.8, 0), (0, 0), (0, 1), (0, 2), (-0.5, 1), (-4.0, 2)\}`$, $`\beta_{\mathrm{gauge}} \in \{0.0, 1.0, 2.0, 4.0, \infty\}`$
  - Part C: native 4D $`D_4`$ vs $`\mathbb{Z}^4`$ massless Neuberger overlap $`m_0 = 1.00`$ (exact symmetric midpoint of single-species window $`(0, 2)`$ for both lattices), $`r_W = 1.00`$, small-amplitude ($`|\theta| \le g_1`$) $`g_1 \in \{0.03, 0.08\}`$, rough Haar $`U(1)`$ in $`[-\pi, \pi)`$
- **Discrete controls:**
  - Part A: strictly simple 2-cycle-free 4D $`D_4`$ quotients $`N = 128`$ ($`[4, 4, 4, 4]`$, 4,096 simple triangles) and $`N = 648`$ ($`[6, 6, 6, 6]`$, 20,736 simple triangles) in the same orthogonal torus family $`D_4 / (L \mathbb{Z}^4 \cap D_4)`$, plus isotropic $`D_4 / (4 D_4)`$ ($`N = 256`$, 8,192 simple triangles), paired against matched strictly simple triangle-free $`z_h = 24`$ random-regular bipartite controls ($`N = 128, 256, 648`$)
  - Part B: strictly simple unit-multiplicity $`N = 128`$ ($`[4, 4, 4, 4]`$, 1,536 edges, 4,096 triangles) and $`N = 256`$ ($`D_4 / (4 D_4)`$, 3,072 edges, 8,192 triangles) with exact $`Z_2`$ Polyakov-loop cuts along all 4 axes
  - Part C: self-loop-free native 4D $`D_4`$ tori $`N = 8`$ ($`[2, 2, 2, 2]`$, $`32 \times 32`$, 144 period-2 2-cycles), $`N = 16`$ ($`D_4 / (2 D_4)`$, $`64 \times 64`$ singlets / $`128 \times 128`$ doublets, 96 period-2 2-cycles), $`N = 32`$ ($`[4, 4, 2, 2]`$, $`128 \times 128`$, 224 period-2 2-cycles along $`L_2 = L_3 = 2`$) paired against matched-volume 4D $`\mathbb{Z}^4`$ tori ($`[2, 2, 2, 1]`$ carrying 8 $`L_3 = 1`$ self-loops, $`[2, 2, 2, 2]`$, $`[4, 2, 2, 2]`$)
- **Regulators and tolerances:**
  - Part A: `12 / 16 / 8` independent hot/cold critical blocks at $`N = 128 / 256 / 648`$, jackknife $`U_4 \pm \mathrm{SE}`$, propagated $`\gamma/(d\nu) \pm \mathrm{SE}`$, Kennedy-Pendleton heat-bath plus microcanonical overrelaxation ($`\Delta S / |S| < 10^{-13}`$) plus embedded-Ising $`Z_2`$ Wolff clusters
  - Part B: $`N_q = 16`$ Gauss-Legendre $`S^3`$ quadrature, 6 hot/cold blocks (8 at $`\beta_{\mathrm{gauge}} = 0`$) with AF-seeded cold starts for AF Néel, overrelaxed Landau gauge fixing with steepest-ascent polishing ($`\max |\partial_\mu A_\mu| < 4 \times 10^{-8}`$) plus 6 five-copy random-gauge-orbit Gribov audits ($`\beta_{\mathrm{gauge}} \in \{1.0, 2.0, 4.0\}`$)
  - Part C: `faer` complex Hermitian eigendecomposition with fail-closed Hermiticity ($`< 10^{-11}`$), $`\min |\lambda(H_W)| > 10^{-8}`$, $`\min \lambda(V_0^{\dagger} \hat{P}_L V_0) > 10^{-8}`$, $`Q_{\mathrm{top}} = 0`$ enforcement, dual partial-pivoted LU and Householder QR determinants, jackknife RMS standard errors, plus independent pure-TypeScript Jacobi/LU parity check on $`N = 8`$

---

## 1. Strictly Simple 2-Cycle-Free 4D D4 Binder Crossings (N = 128 256 648)

Every simulated horosphere complex in Part A is strictly simple (24 distinct neighbors per site, 0 parallel 2-cycles, `12 N` simple edges), eliminating the period-2 parallel-edge mixing present on smaller quotients. Regarding torus geometry, $`N = 128`$ ($`[4, 4, 4, 4]`$) and $`N = 648`$ ($`[6, 6, 6, 6]`$) belong to the exact same orthogonal hypercubic quotient family $`D_4 / (L \mathbb{Z}^4 \cap D_4)`$, whereas $`N = 256`$ ($`D_4 / (4 D_4)`$) is an isotropic quotient whose boundary-shape-dependent universal Binder amplitude $`U_4^*`$ differs slightly. Accordingly, the `128v648` pair provides the cleanest same-shape crossing benchmark, while `128v256` and `256v648` provide independent cross-checks across the intermediate volume:

| Horosphere Complex | Quotient Family | $`N`$ | Simple Edges (`12 N`) | Parallel 2-Cycles | Distinct Neighbors | Simple Triangles (`32 N` or 0) | Local $`\mathrm{SU}(2)`$ Gauge Inv. |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| $`[4, 4, 4, 4]`$ $`D_4`$ | Orthogonal $`D_4/(L \mathbb{Z}^4 \cap D_4)`$ | 128 | 1,536 | 0 | 24 | 4,096 | $`4.17 \times 10^{-15}`$ |
| $`D_4 / (4 D_4)`$ isotropic | Isotropic $`D_4/(4 D_4)`$ | 256 | 3,072 | 0 | 24 | 8,192 | $`1.43 \times 10^{-15}`$ |
| $`[6, 6, 6, 6]`$ $`D_4`$ | Orthogonal $`D_4/(L \mathbb{Z}^4 \cap D_4)`$ | 648 | 7,776 | 0 | 24 | 20,736 | $`3.45 \times 10^{-16}`$ |
| Simple $`z_h = 24`$ bipartite control | Triangle-free random regular | 128 | 1,536 | 0 | 24 | 0 | $`2.17 \times 10^{-16}`$ |
| Simple $`z_h = 24`$ bipartite control | Triangle-free random regular | 256 | 3,072 | 0 | 24 | 0 | $`1.37 \times 10^{-16}`$ |
| Simple $`z_h = 24`$ bipartite control | Triangle-free random regular | 648 | 7,776 | 0 | 24 | 0 | $`5.55 \times 10^{-16}`$ |

Candid jackknife Binder crossings (every pair shows $`flips = 1`$, a unique clean sign-change crossing inside the critical scan $`[0.83, 0.895]`$ with zero noise wobble) and propagated susceptibility scaling exponents $`\gamma / (d \nu) \pm \mathrm{SE}`$:

| Family | Volume Pair | Same Torus Shape | Crossing $`\beta_c \pm \mathrm{SE}`$ | $`\Delta\beta_c`$ vs Bethe-Peierls (0.859335) | $`\gamma / (d \nu) \pm \mathrm{SE}`$ at Crossing | $`D_4 - Rnd`$ Shift ($`z`$-score) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Simple 4D $`D_4`$ | $`U_4(128 \text{ vs } 256)`$ | No (ortho vs iso) | $`0.87281 \pm 0.00333`$ | $`+0.01348`$ | $`0.569 \pm 0.077`$ | $`+0.00999 \pm 0.00617`$ ($`+1.62\sigma`$) |
| Simple 4D $`D_4`$ | $`U_4(256 \text{ vs } 648)`$ | No (iso vs ortho) | $`0.87128 \pm 0.00484`$ | $`+0.01195`$ | $`0.589 \pm 0.172`$ | $`+0.00661 \pm 0.00536`$ ($`+1.23\sigma`$) |
| **Simple 4D $`D_4`$** | **$`U_4(128 \text{ vs } 648)`$** | **Yes ($`[4^4]`$ vs $`[6^4]`$)** | **$`0.87201 \pm 0.00218`$** | **$`+0.01267`$** | **$`0.587 \pm 0.062`$** | **$`+0.00775 \pm 0.00285`$ ($`+2.72\sigma`$)** |
| Simple $`z_h = 24`$ bipartite | $`U_4(128 \text{ vs } 256)`$ | Bipartite control | $`0.86283 \pm 0.00519`$ | $`+0.00349`$ | $`0.508 \pm 0.077`$ | baseline |
| Simple $`z_h = 24`$ bipartite | $`U_4(256 \text{ vs } 648)`$ | Bipartite control | $`0.86468 \pm 0.00231`$ | $`+0.00534`$ | $`0.697 \pm 0.077`$ | baseline |
| Simple $`z_h = 24`$ bipartite | $`U_4(128 \text{ vs } 648)`$ | Bipartite control | $`0.86426 \pm 0.00183`$ | $`+0.00492`$ | $`0.617 \pm 0.047`$ | baseline |

On the strictly same-shape orthogonal pair `128v648`, $`D_4`$ sits $`+0.00775 \pm 0.00285`$ ($`+2.72\sigma`$) above the matched simple triangle-free bipartite control and $`+0.01267`$ ($`+5.8\sigma`$) above the infinite-tree Bethe-Peierls threshold $`\beta_{\mathrm{BP}} = 0.859335`$. The two mixed-shape pairs involving $`N = 256`$ ($`D_4 / (4 D_4)`$) agree closely in crossing value (0.87281 and 0.87128) and shift direction ($`+0.00999`$ and $`+0.00661`$), though their individual $`D_4 - Rnd`$ significances are $`+1.62\sigma`$ and $`+1.23\sigma`$ ($`< 2\sigma`$). Microcanonical overrelaxation preserves the strip action to $`3.36 \times 10^{-15}`$, all six free-leaf $`\beta_{\mathrm{horiz}} = 0`$ runs agree with exact Bessel disorder $`(1 - u_{\mathrm{rad}}(5)) = 0.981954`$ within 0.00216, maximum near-critical hot-versus-cold $`|m|`$ discrepancy across all six complexes is 0.0194, and warped radial plaquettes remain $`0.98445 \pm 0.00145`$ disordered at $`\beta_{\mathrm{horiz}} = 2.50`$ ($`N = 648`$) versus $`0.15838 \pm 0.00350`$ on the congruent unwarped $`N = 128`$ control.

---

## 2. Strictly Simple 4D D4 Gauged Spin(7) SMG Phase Audit (N = 128 to 256)

On $`[4, 4, 4, 4]`$ ($`N = 128`$, 1,536 unit-multiplicity links, 4,096 unit-multiplicity triangles) and isotropic $`D_4 / (4 D_4)`$ ($`N = 256`$, 3,072 unit-multiplicity links, 8,192 unit-multiplicity triangles), every link touches exactly 8 simple equilateral triangles with zero parallel 2-cycles. Local $`\mathrm{SU}(2)_L`$ gauge invariance holds to $`\le 2.22 \times 10^{-16}`$ across all five algebraically gauge-invariant observables on both volumes, exact $`\beta_{\mathrm{gauge}} = 0`$ analytical single-link integrals match Monte Carlo within $`\max |\mathrm{MC} - exact| = 0.00167`$ ($`\max Z = 2.08`$), Landau gauge fixing converges strictly below $`4.000 \times 10^{-8}`$ on every measurement ($`\max |\partial_\mu A_\mu| \le 4.000 \times 10^{-8} < 5 \times 10^{-8}`$), SMG hot-versus-cold blocks agree within $`\max \Delta L_H = 0.0028`$ and $`\max rel \Delta\chi = 0.166`$, and all 6 five-copy Gribov orbit audits across $`\beta_{\mathrm{gauge}} \in \{1.0, 2.0, 4.0\}`$ stay bounded within $`\le 5.35 \times 10^{-7}`$.

Summary of $`N = 128 \to 256`$ finite-size scaling across $`\beta_{\mathrm{gauge}} \in \{0.0, 1.0, 2.0, 4.0, \infty\}`$ (for multi-$`\beta_{\mathrm{gauge}}`$ SMG bands, each arrow shows $`[N = 128 range] \to [N = 256 range]`$ explicitly):

| Regime $`(\beta_{\mathrm{rotor}}, g_{\mathrm{4f}})`$ | $`\beta_{\mathrm{gauge}}`$ | $`P_{\mathrm{tri}}(256)`$ | $`L_H(256)`$ | $`\chi_{\mathrm{gauge}}`$ $`(128 \to 256)`$ | $`\chi_{\mathrm{stag},g}`$ $`(128 \to 256)`$ | $`\chi_{\mathrm{Landau}}`$ $`(128 \to 256)`$ | $`\alpha_L`$ | $`\chi_{\mathrm{stag},L}`$ $`(128 \to 256)`$ | $`\alpha_{\mathrm{sL}}`$ | `hcLH(256)` | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Ordered Higgs FM `(+0.8, 0.0)` | 0.0 | $`-0.0000`$ | $`+0.0689`$ | $`1.17 \to 1.19`$ | $`0.96 \to 0.95`$ | $`1.95 \to 2.34 \pm 0.13`$ | $`+0.27`$ | $`0.82 \to 0.84 \pm 0.03`$ | $`+0.03`$ | 0.0042 | $`GAUGED_{\mathrm{STRONG},\mathrm{COUPLING},\mathrm{OR},\mathrm{CROSSOVER}}`$ |
| Ordered Higgs FM `(+0.8, 0.0)` | 1.0 | 0.2985 | $`+0.0851`$ | $`1.49 \to 1.47`$ | $`0.92 \to 0.92`$ | $`3.12 \to 2.96 \pm 0.17`$ | $`-0.07`$ | $`0.76 \to 0.74 \pm 0.02`$ | $`-0.05`$ | 0.0030 | $`GAUGED_{\mathrm{STRONG},\mathrm{COUPLING},\mathrm{OR},\mathrm{CROSSOVER}}`$ |
| Ordered Higgs FM `(+0.8, 0.0)` | 2.0 | 0.7197 | $`+0.2972`$ | $`17.74 \to 32.49`$ | $`0.67 \to 0.73`$ | $`36.92 \to 75.58 \pm 3.17`$ | **$`+1.03`$** | $`0.53 \to 0.50 \pm 0.02`$ | $`-0.07`$ | 0.0406 | **$`GAUGED_{\mathrm{ORDERED},\mathrm{HIGGS},\mathrm{GROWING}}`$** |
| Ordered Higgs FM `(+0.8, 0.0)` | 4.0 | 0.8664 | $`+0.3709`$ | $`34.97 \to 55.93`$ | $`0.53 \to 0.63`$ | $`50.63 \to 92.77 \pm 7.39`$ | **$`+0.87`$** | $`0.46 \to 0.43 \pm 0.01`$ | $`-0.12`$ | 0.0863 | **$`GAUGED_{\mathrm{ORDERED},\mathrm{HIGGS},\mathrm{GROWING}}`$** |
| Ordered Higgs FM `(+0.8, 0.0)` | $`\infty`$ | 1.0000 | $`+0.4877`$ | $`59.38 \to 117.68`$ | $`0.38 \to 0.40`$ | $`59.19 \to 118.16 \pm 0.73`$ | **$`+1.00`$** | $`0.40 \to 0.41 \pm 0.01`$ | $`+0.05`$ | 0.0030 | **$`GAUGED_{\mathrm{ORDERED},\mathrm{HIGGS},\mathrm{GROWING}}`$** |
| Smit-Swift `(0.0, 0.0)` | 4.0 | 0.8660 | $`+0.0221`$ | $`1.41 \to 1.31`$ | $`0.93 \to 0.94`$ | $`1.55 \to 1.56 \pm 0.06`$ | $`+0.01`$ | $`0.90 \to 0.85 \pm 0.01`$ | $`-0.08`$ | 0.0004 | $`GAUGED_{\mathrm{STRONG},\mathrm{COUPLING},\mathrm{OR},\mathrm{CROSSOVER}}`$ |
| **Unfrustrated SMG `(0.0, 1.0)`** | $`0.0\text{–}\infty`$ | `0.00..1.00` | `+0.0009..+0.0028` | $`[0.99\text{–}1.03] \to [0.97\text{–}1.13]`$ | $`[0.92\text{–}1.01] \to [0.98\text{–}1.01]`$ | $`[1.00\text{–}1.06] \to [0.98\text{–}1.11]`$ | $`-0.12\text{–}+0.14`$ | $`[0.93\text{–}1.00] \to [0.97\text{–}1.06]`$ | $`-0.02\text{–}+0.13`$ | $`\le 0.0015`$ | **$`GAUGED_{\mathrm{PARAMAGNETIC},\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$ (5/5)** |
| **Strong SMG `(0.0, 2.0)`** | $`0.0\text{–}\infty`$ | $`-0.00\text{–}1.00`$ | $`-0.0014\text{–}+0.0013`$ | $`[0.99\text{–}1.07] \to [0.99\text{–}1.05]`$ | $`[0.97\text{–}1.07] \to [0.96\text{–}1.01]`$ | $`[0.94\text{–}1.03] \to [0.96\text{–}1.07]`$ | $`-0.04\text{–}+0.10`$ | $`[0.98\text{–}1.01] \to [1.01\text{–}1.07]`$ | `+0.01..+0.09` | $`\le 0.0017`$ | **$`GAUGED_{\mathrm{PARAMAGNETIC},\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$ (5/5)** |
| **Frustrated SMG $`(-0.5, 1.0)`$** | $`0.0\text{–}\infty`$ | `0.00..1.00` | $`-0.0309\text{–}-0.0249`$ | $`[0.62\text{–}0.93] \to [0.56\text{–}0.93]`$ | $`[1.01\text{–}1.43] \to [1.02\text{–}1.31]`$ | $`[0.56\text{–}0.76] \to [0.56\text{–}0.75]`$ | $`-0.05\text{–}+0.02`$ | $`[1.07\text{–}1.34] \to [1.09\text{–}1.26]`$ | $`-0.12\text{–}+0.10`$ | $`\le 0.0018`$ | **$`GAUGED_{\mathrm{PARAMAGNETIC},\mathrm{SMG},\mathrm{O1},\mathrm{BOUNDED}}`$ (5/5)** |
| AF Néel $`(-4.0, 2.0)`$ | 2.0 | 0.7166 | $`-0.1661`$ | $`0.43 \to 0.48`$ | **$`5.18 \to 10.71`$** | $`0.15 \to 0.15 \pm 0.01`$ | $`+0.01`$ | $`10.31 \to 22.89 \pm 1.72`$ | **$`+1.15`$** | 0.0103 | **$`GAUGED_{\mathrm{AF},\mathrm{NEEL},\mathrm{GROWING}}`$** |
| AF Néel $`(-4.0, 2.0)`$ | 4.0 | 0.8663 | $`-0.1699`$ | $`0.31 \to 0.40`$ | **$`9.60 \to 18.08`$** | $`0.14 \to 0.14 \pm 0.01`$ | $`-0.00`$ | $`14.32 \to 28.35 \pm 3.97`$ | **$`+0.99`$** | 0.0295 | **$`GAUGED_{\mathrm{AF},\mathrm{NEEL},\mathrm{GROWING}}`$** |
| AF Néel $`(-4.0, 2.0)`$ | $`\infty`$ | 1.0000 | $`-0.1967`$ | $`0.13 \to 0.11`$ | **$`21.65 \to 41.46`$** | $`0.12 \to 0.12 \pm 0.00`$ | $`-0.02`$ | $`21.68 \to 41.48 \pm 0.49`$ | **$`+0.94`$** | 0.0023 | **$`GAUGED_{\mathrm{AF},\mathrm{NEEL},\mathrm{GROWING}}`$** |

With AF-seeded cold starts and 6 hot/cold blocks ($`80/72`$ thermalization sweeps on the ordered controls), both Higgs FM ($`\alpha_L = +1.03, +0.87, +1.00`$) and AF Néel ($`\alpha_{\mathrm{sL}} = +1.15, +0.99, +0.94`$) track clean $`O(N)`$ volume scaling ($`\alpha \approx 1`$) at $`\beta_{\mathrm{gauge}} = 2, 4, \infty`$, with only modest crossover/shape-difference overshoot at $`\beta_{\mathrm{gauge}} = 2.0`$ ($`+1.03`$ and $`+1.15`$) as $`[4, 4, 4, 4]`$ transitions to isotropic $`D_4 / (4 D_4)`$. Every one of the 15/15 dynamical $`\mathrm{SU}(2)_L`$-gauged SMG points stays strictly $`O(1)`$ paramagnetic bounded in both Landau and gauge-invariant staggered susceptibilities ($`\chi_{\mathrm{stag},g}(256) \le 1.31`$ vs `10.71–41.46` for AF Néel).

---

## 3. Native 4D D4 Massless Overlap Fermions and Head-to-Head Rough-Haar Comparison

### 3A. Part C Torus Topology Disclosure (Self-Loop-Free vs 2-Cycle-Free)

Dense complex Hermitian eigendecomposition ($`O(N^3)`$) restricts exact Neuberger overlap simulations to $`N \in \{8, 16, 32\}`$ ($`32 \times 32`$ to $`128 \times 128`$). Because 2-cycle-free $`D_4`$ quotients require $`L_\mu \ge 4`$ ($`N \ge 128`$), it is essential to distinguish **self-loop-free** tori ($`L_\mu \ge 2`$, zero $`x \to x`$ hops) from **2-cycle-free** simple tori ($`L_\mu \ge 4`$, $`N \ge 128`$):

| Overlap Torus | Family | $`N`$ | Directed Hops/Site | Distinct Neighbors | Parallel 2-Cycles | Self-Loops | Self-Loop-Free | 2-Cycle-Free |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $`Native 4D [2,2,2,2] D_4`$ | $`D_4`$ | 8 | 12 | 6 | 144 | 0 | Yes | No (period-2) |
| $`Native 4D D_4 / (2 D_4)`$ | $`D_4`$ | 16 | 12 | 12 | 96 | 0 | Yes | No (period-2) |
| $`Native 4D [4,4,2,2] D_4`$ | $`D_4`$ | 32 | 12 | 13 | 224 | 0 | Yes | No ($`L_2 = L_3 = 2`$) |
| $`Hypercubic 4D Z^4 [2,2,2,1]`$ | $`\mathbb{Z}^4`$ | 8 | 4 | 3 | 12 | **8** | **No ($`L_3 = 1`$ self-loop axis)** | No |
| $`Hypercubic 4D Z^4 [2,2,2,2]`$ | $`\mathbb{Z}^4`$ | 16 | 4 | 4 | 32 | 0 | Yes | No (period-2) |
| $`Hypercubic 4D Z^4 [4,2,2,2]`$ | $`\mathbb{Z}^4`$ | 32 | 4 | 5 | 48 | 0 | Yes | No ($`L_1 = L_2 = L_3 = 2`$) |

All three native $`D_4`$ overlap tori are strictly self-loop-free (0 self-loops) while still carrying period-2 parallel 2-cycles (96–224), whereas the $`N = 8`$ matched-volume hypercubic torus $`\mathbb{Z}^4 [2, 2, 2, 1]`$ necessarily has one length-1 self-loop axis (8 self-loops). Both $`N = 16`$ and $`N = 32`$ comparisons are strictly self-loop-free on both $`D_4`$ and $`\mathbb{Z}^4`$.

### 3B. Exact Native 4D $`D_4`$ Wilson-Dirac Operator and 3x Doubler Compression

Using the 12 positive $`D_4`$ roots $`r \in \Phi_+`$, the native 4D $`D_4`$ Wilson-Dirac operator

```text
[D_W^{D_4}(U) psi](x) = (2 r_W - m_0) psi(x)
  + (1/12) sum_{r in Phi_+} [ (-r_W I + gamma . r) U_{x, r} psi(x + r)
                             + (-r_W I - gamma . r) U_{x - r, r}^dag psi(x - r) ]
```

has exact momentum-space dispersion $`K_{D_4, \mu}(p) = (1/3) \sin(p_\mu) \sum_{\nu \neq \mu} \cos(p_\nu)`$ and $`W_{D_4}(p) = 2 r_W - (r_W / 3) \sum_{\mu < \nu} \cos(p_\mu) \cos(p_\nu)`$, matching $`i \gamma \cdot p + (r_W / 2) p^2`$ isotropically through $`O(p^3)`$ and $`O(p^4)`$ while compressing the entire Brillouin-zone Wilson spectrum into `[0, 8/3]` (a $`3.00\times`$ compression versus hypercubic $`\mathbb{Z}^4`$'s $`[0, 8]`$). Every non-physical zero of $`K_{D_4}(p) = 0`$ satisfies $`2 \le W_{D_4}(p) \le 8/3`$, isolating the exact single-species overlap window $`m_0 \in (0, 2)`$ with symmetric midpoint $`m_0 = 1.0`$ (`condition ratio 1.667` on $`D_4`$ versus 7.000 on $`\mathbb{Z}^4`$).

### 3C. Exact Identities and Small-Amplitude Anomaly Separation on Native 4D $`D_4`$

- **Isotropic $`D_4 / (2 D_4)`$ ($`N = 16`$, $`64 \times 64`$ singlets and $`128 \times 128`$ $`\mathrm{SU}(2)_L`$ doublets):** Ginsparg-Wilson identity $`4.55 \times 10^{-14}`$, $`\hat{\gamma}_5^2 - I`$ $`4.45 \times 10^{-14}`$, $`D_{\mathrm{ov}} \hat{P}_L - P_R D_{\mathrm{ov}}`$ $`2.25 \times 10^{-14}`$, polar frame orthonormality $`2.72 \times 10^{-14}`$, dual LU vs Householder QR determinant $`(1.42 \times 10^{-14}, 2.06 \times 10^{-13})`$, charge-conjugation oddness $`1.78 \times 10^{-15}`$, 4/4 accepted $`Y = 0`$ $`\mathrm{SU}(2)_L`$ doublet Kramers reality draws $`\max |\sin arg| = 5.11 \times 10^{-15}`$, and Lüscher gauge-transformation cocycle law $`(modulus 2.13 \times 10^{-14}, phase 1.33 \times 10^{-14})`$.
- **Native 4D $`D_4 [4, 4, 2, 2]`$ ($`N = 32`$, $`128 \times 128`$ singlets, zero self-loops):** Both free ($`4.14 \times 10^{-14}`$) and interacting $`g_1 = 0.08`$, $`6Y = 6`$ ($`4.72 \times 10^{-14}`$) Ginsparg-Wilson identities hold to machine precision. Small-amplitude ($`|\theta| \le g_1`$) perturbative link fields ($`g_1 = 0.03 \to 0.08`$) cleanly separate anomaly-free $`\mathrm{SM} 16_L`$ ($`1.43 \times 10^{-7} \to 2.00 \times 10^{-5}`$, exponent **5.03**) from `CubicAnom` ($`\sum(6Y) = 0, \sum(6Y)^3 \neq 0`$: $`1.94 \times 10^{-5} \to 3.75 \times 10^{-4}`$, exponent **3.02**) and the combined linear+cubic anomalous control `Lin+CubAnom` ($`\sum(6Y) = -12, \sum(6Y)^3 = -432`$: $`6.37 \times 10^{-5} \to 1.24 \times 10^{-3}`$, exponent **3.02**). Six-configuration RMS curved $`U \to U^g`$ gauge variation confirms identical separation ($`\mathrm{SM} 16_L`$ exponent **5.01** versus `CubicAnom` **2.96** and `Lin+CubAnom` **2.95**), while vector-like pairs stay real ($`6.88 \times 10^{-15}`$).
- **Independent pure-TypeScript dual-method parity ($`N = 8 [2, 2, 2, 2]`$, $`32 \times 32`$):** Free $`\min |\lambda(H_W)|`$ difference $`1.11 \times 10^{-15}`$, TS GW residual $`4.82 \times 10^{-14}`$, `log|det|` difference $`7.28 \times 10^{-14}`$, and phase difference $`1.51 \times 10^{-14}`$.

### 3D. Head-to-Head Rough-Haar $`U(1)_Y`$ Comparison ($`D_4`$ vs Matched-Volume $`\mathbb{Z}^4`$)

Testing both independent-link Haar $`U(1)_Y`$ (`12 N` links on $`D_4`$ vs `4 N` on $`\mathbb{Z}^4`$) and matched-DOF forward-projected `4 N` site fields $`\theta_{x, r} = \sum_\mu r_\mu A_\mu(x)`$ ($`A_\mu(x) \in [-\pi, \pi)`$ i.i.d.) at identical $`m_0 = 1.0`$, $`r_W = 1.0`$ with leave-one-out jackknife standard errors on RMS and ratio:

| Volume $`N`$ | Dim | Ensemble Mode | $`D_4`$ $`\min \Vert \lambda(H_W)\Vert`$ | $`D_4`$ $`16_L`$ $`\langle \cos \theta\rangle`$ | $`D_4`$ $`16_L`$ RMS $`\pm \mathrm{SE}`$ | $`\mathbb{Z}^4`$ $`\min \Vert \lambda(H_W)\Vert`$ | $`\mathbb{Z}^4`$ $`16_L`$ $`\langle \cos \theta\rangle`$ | $`\mathbb{Z}^4`$ $`16_L`$ RMS $`\pm \mathrm{SE}`$ | Ratio $`D_4 / \mathbb{Z}^4 \pm \mathrm{SE}`$ | VecLike RMS $`(D_4, \mathbb{Z}^4)`$ |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 8 | 32 | $`INDEPENDENT_{\mathrm{LINKS}}`$ | 0.2827 | 0.9988 | $`0.0496 \pm 0.0090`$ | 0.3856 | 0.9998 | $`0.0219 \pm 0.0035`$ | $`2.26 \pm 0.54`$ | $`(1.4 \times 10^{-15}, 1.9 \times 10^{-15})`$ |
| 16 | 64 | $`INDEPENDENT_{\mathrm{LINKS}}`$ | 0.2778 | 0.9987 | $`0.0510 \pm 0.0072`$ | 0.2699 | 0.9999 | $`0.0138 \pm 0.0033`$ | $`3.69 \pm 1.02`$ | $`(1.9 \times 10^{-15}, 3.9 \times 10^{-15})`$ |
| 32 | 128 | $`INDEPENDENT_{\mathrm{LINKS}}`$ | 0.3189 | 0.9934 | $`0.1151 \pm 0.0389`$ | 0.5616 | 0.9994 | $`0.0335 \pm 0.0052`$ | $`3.44 \pm 1.28`$ | $`(5.3 \times 10^{-15}, 5.7 \times 10^{-15})`$ |
| 8 | 32 | $`MATCHED_{\mathrm{4V},\mathrm{FIELD}}`$ | 0.2605 | 0.9988 | $`0.0494 \pm 0.0116`$ | 0.1587 | 0.9998 | $`0.0201 \pm 0.0031`$ | $`2.46 \pm 0.69`$ | $`(1.1 \times 10^{-15}, 2.1 \times 10^{-15})`$ |
| 16 | 64 | $`MATCHED_{\mathrm{4V},\mathrm{FIELD}}`$ | 0.3199 | 0.9985 | $`0.0547 \pm 0.0066`$ | 0.5542 | 1.0000 | $`0.0090 \pm 0.0015`$ | $`6.05 \pm 1.23`$ | $`(2.0 \times 10^{-15}, 3.7 \times 10^{-15})`$ |
| 32 | 128 | $`MATCHED_{\mathrm{4V},\mathrm{FIELD}}`$ | 0.3115 | 0.9879 | $`0.1560 \pm 0.0316`$ | 0.5422 | 0.9997 | $`0.0250 \pm 0.0062`$ | $`6.24 \pm 2.00`$ | $`(5.8 \times 10^{-15}, 5.0 \times 10^{-15})`$ |

**Candid negative finding on rough-Haar suppression:** $`D_4`$ spherical 5-design isotropy does **not** suppress rough-Haar $`U(1)_Y`$ chiral phase dispersion. Across all six volume-and-ensemble rows (including the strictly self-loop-free $`N = 16`$ and $`N = 32`$ rows), native 4D $`D_4`$ exhibits $`2.26\times\text{–}6.24\times`$ larger $`\mathrm{SM} 16_L`$ rough-Haar phase RMS than matched-volume $`\mathbb{Z}^4`$ at $`m_0 = 1.0`$, growing with volume from $`N = 8`$ to $`N = 32`$ ($`0.0496 \to 0.1151`$ independent links, $`0.0494 \to 0.1560`$ matched `4V` field). Note that extreme single-sample $`\min |\lambda(H_W)|`$ values overlap across the two lattices (`0.26–0.32` on $`D_4`$ versus `0.16–0.56` on $`\mathbb{Z}^4`$). The actual mechanism is **on-site diagonal dominance of the bulk $`H_W`$ spectrum**: at $`m_0 = 1.0`$, $`D_4`$'s $`3\times`$ compressed Wilson bandwidth `[0, 8/3]` gives a $`3\times`$ smaller on-site diagonal shift $`2 r_W - m_0 = 1.0`$ than $`\mathbb{Z}^4`$'s $`4 r_W - m_0 = 3.0`$ ($`W \in [0, 8]`$). Under random $`O(\pi)`$ phase cancellation of off-diagonal hops, $`\mathbb{Z}^4`$'s bulk $`H_W`$ eigenvalues remain $`3\times`$ more diagonally dominant ($`\mathrm{sgn}(H_W) \approx \gamma_5`$), whereas $`D_4`$'s bulk spectrum sits $`3\times`$ closer to zero (compounded by `12 N` vs `4 N` link degrees of freedom), amplifying non-perturbative $`\mathrm{sgn}(H_W)`$ phase sensitivity on rough gauge fields while leaving small-amplitude anomaly cancellation exact ($`O(g_1^5)`$).

---

## 4. Lean 4.35.0 Formalization

[code/proof/Vibe/D4LargeScaleGaugeAndChiralOverlap.lean](../code/proof/Vibe/D4LargeScaleGaugeAndChiralOverlap.lean) compiles cleanly under Lean `4.35.0` with 0 errors, 0 warnings, 0 `sorry`, 0 custom axioms (`[propext, Classical.choice, Quot.sound]` only), and 0 findings under `task/check-lean-hygiene.ts --strict-portability --module D4LargeScaleGaugeAndChiralOverlap`:

1. `Vibe.D4LargeScaleGaugeAndChiralOverlap.thm_dlgc_simple_d4_quotient_girth3_and_zero_2cycles`: Proves all 24 $`D_4`$ roots have $`\lVert r \rVert^2 = 2`$ and even coordinate sum, are pairwise distinct (0 parallel 2-cycles), and form non-degenerate equilateral root triangles with 3 pairwise distinct vertices on every orthogonal torus with $`L_\mu \ge 4`$ (including $`[4, 4, 4, 4]`$ and $`[6, 6, 6, 6]`$) as well as on isotropic $`D_4 / (4 D_4)`$, together with $`orderedRootTrianglesAtOrigin = 6 * 32 = 192`$ per vertex (giving $`32 * 128 = 4{,}096`$, $`32 * 256 = 8{,}192`$, $`32 * 648 = 20{,}736`$), contrasted against an explicit $`L_0 = 2`$ period-2 collision witness.
2. `Vibe.D4LargeScaleGaugeAndChiralOverlap.thm_dlgc_native_d4_wilson_doubler_compression_and_gw_algebra`: Proves global $`3\times`$ Wilson bandwidth compression $`0 \le W_{D_4}(c) \le 8/3`$, uniqueness of the physical zero $`W_{D_4}(c) = 0 \leftrightarrow (\forall \mu, c_\mu = 1) \lor (\forall \mu, c_\mu = -1)`$, exact doubler floor $`2 \le W_{D_4}(c) \le 8/3`$ at every non-physical zero of $`K_{D_4}`$, and universal complex matrix Ginsparg-Wilson and modified-chirality intertwining identities $`D_{\mathrm{ov}} \gamma_5 + \gamma_5 D_{\mathrm{ov}} = D_{\mathrm{ov}} \gamma_5 D_{\mathrm{ov}}`$, $`\hat{\gamma}_5^2 = I`$, $`D_{\mathrm{ov}} \hat{P}_L = P_R D_{\mathrm{ov}}`$.
3. `Vibe.D4LargeScaleGaugeAndChiralOverlap.thm_dlgc_binder_crossing_fss_and_chiral_scope_boundary`: Proves the exact finite-size Binder cumulant crossing shift formula $`\beta_\times(L_1, L_2) = \beta_c + (c / a_1)(L_1^-\omega - L_2^-\omega)/(L_2^{1/\nu} - L_1^{1/\nu})`$, uniqueness, sign law, geometric contraction $`r^{-(\omega + 1/\nu)} < 1`$, exact $`N = 128 \to 256`$ susceptibility doubling ratio separation, and the explicit finite-volume scope-boundary certificate.

---

## Scope and Limitations

**Scope:** This study establishes (i) strictly simple 2-cycle-free Binder crossings ($`N = 128, 256, 648`$) for the coupled 4D $`D_4`$ horosphere $`\mathrm{SU}(2)`$ strip complex against matched simple bipartite controls (with torus-shape families and $`z`$-scores disclosed explicitly), (ii) 2-cycle-free dynamical $`\mathrm{SU}(2)_L`$-gauged $`\mathrm{Spin}(7)`$ two-site cluster SMG scaling ($`N = 128 \to 256`$) with converged Landau gauge fixing ($`< 4.000 \times 10^{-8}`$), hot-vs-cold parity, gauge-invariant staggered susceptibilities, and six five-copy Gribov orbit audits, (iii) exact native 4D $`D_4`$ massless Ginsparg-Wilson Neuberger overlap fermion algebra, small-amplitude $`O(g_1^5)`$ vs $`O(g_1^3)`$ anomaly separation on self-loop-free $`N = 32`$ ($`128 \times 128`$), and a candid head-to-head rough-Haar $`U(1)_Y`$ comparison against matched-volume $`\mathbb{Z}^4`$ with full torus topology disclosure and jackknife standard errors, and (iv) three custom-axiom-free Lean 4.35.0 theorems covering the underlying quotient geometry, doubler compression, GW algebra, and FSS crossing law.

**Does not prove:** This work does not prove the infinite-volume ($`N \to \infty`$) or continuum ($`a \to 0^+`$) existence of a non-perturbative 4D non-Abelian chiral lattice gauge theory, does not eliminate period-2 parallel 2-cycles on the small $`N \le 32`$ dense-eigensolver overlap tori in Part C (which would require $`N \ge 128`$, $`512 \times 512`$ matrices), does not perform dynamical chiral fermion determinant Monte Carlo sampling on rough $`U(1)_Y`$ gauge ensembles (which retains a growing non-perturbative phase dispersion on both $`D_4`$ and $`\mathbb{Z}^4`$), and does not replace the two-site $`\mathrm{Spin}(7)`$ cluster effective weight in Part B with an unquenched lattice-wide four-fermion determinant at $`N = 256`$.

---

## Verbatim Verification Transcript

Bit-identical across two back-to-back runs (20,643 bytes, 0-byte `diff`, `15 PASSED, 0 FAILED`):

```text
============================================================================================================
LARGE-SCALE NATIVE 4D D_4 SIMPLE-QUOTIENT GAUGE (N=128..648), SIMPLE-D_4 SMG & NATIVE 4D D_4 OVERLAP LAB
============================================================================================================

--- PARAMETER & REGULATOR DISCLOSURE ---
Fitted empirical parameters: k_continuous = 0, k_discrete = 0 (zero empirical curve fitting)
Deterministic PRNG: Pinned 64-bit SplitMix64 seeding per-task 32-bit xoshiro128** (Parts A & B) and 64-bit SplitMix64 (topology & Part C); deterministic rayon index collection; zero wall-clock or ambient RNG
  [continuous control] Part A: beta_UV = 8.88, w = phi^-2 = 0.381966011250, L_5 = 6, beta_horiz in {0.0, 0.83, 0.850, 0.859335, 0.868, 0.876, 0.884, 0.895, 2.50}
  [continuous control] Part B: Spin(7) cluster y_Yuk = 1.0, beta_T = 2.0, t_hop = 1.0, (beta_rotor, g_4f) in {(+0.8,0), (0,0), (0,1), (0,2), (-0.5,1), (-4.0,2)}, beta_gauge in {0.0, 1.0, 2.0, 4.0, Inf}
  [continuous control] Part C: native 4D D_4 vs Z^4 Neuberger overlap m_0 = 1.00 (exact midpoint of single-species window (0, 2)), r_W = 1.00, small-amplitude (|theta| <= g_1) g_1 in {0.03, 0.08}, rough Haar U(1) in [-pi, pi)
  [discrete control]   Part A: strictly simple 2-cycle-free 4D D_4 quotients N=128 ([4,4,4,4], 4096 tri) & N=648 ([6,6,6,6], 20736 tri) [same orthogonal torus family] + N=256 (D_4/4D_4 isotropic, 8192 tri) paired against matched simple triangle-free z_h=24 random bipartite controls (N=128, 256, 648)
  [discrete control]   Part B: strictly simple 2-cycle-free 4D D_4 gauge lattices N=128 ([4,4,4,4], 1536 unit-mult edges, 4096 unit-mult triangles) and N=256 (D_4/4D_4, 3072 unit-mult edges, 8192 unit-mult triangles), exact Z_2 Polyakov cuts along all 4 axes
  [discrete control]   Part C: self-loop-free native 4D D_4 tori N=8 ([2,2,2,2], 32x32, period-2 2-cycles), N=16 (D_4/2D_4 isotropic, 64x64 / 128x128 doublet, period-2 2-cycles), N=32 ([4,4,2,2], 128x128, period-2 2-cycles along L_2=L_3=2) paired head-to-head against matched-volume 4D Z^4 tori ([2,2,2,1] with L_3=1 self-loop axis, [2,2,2,2], [4,2,2,2])
  [regulator/tol]      Part A: 12/16/8 independent hot/cold critical blocks at N=128/256/648, jackknife U_4 +/- SE, propagated gamma/(d*nu) +/- SE, Kennedy-Pendleton heat-bath + overrelaxation (dS < 1e-13) + embedded-Ising Z_2 Wolff clusters
  [regulator/tol]      Part B: N_q=16 Gauss-Legendre S^3 quadrature, 6 hot/cold blocks (8 at beta_gauge=0) with AF-seeded cold starts for AF Neel, converged overrelaxed Landau gauge fixing (max |d_mu A_mu| < 4e-8) + 6 five-copy Gribov audits (beta_g = 1, 2, 4)
  [regulator/tol]      Part C: faer complex Hermitian eigendecomposition with fail-closed Hermiticity (< 1e-11), |lambda(H_W)| > 1e-8, min lambda(V_0^dag P_hat_L V_0) > 1e-8, Q_top = 0 enforcement, dual LU & Householder QR determinants, jackknife RMS SEs

--- PART A1: STRICTLY SIMPLE 2-CYCLE-FREE 4D D_4 (N = 128, 256, 648) VS SIMPLE BIPARTITE TOPOLOGY ---
beta_UV = 8.88 | w = phi^-2 = 0.381966011250 | L_5 = 6 | beta_BP(z_h=24) = 0.859335 | exact (1-u_5)_Bess = 0.981954 | overrelax dS = 3.36e-15
  [4,4,4,4] D_4 (N=128)                         | N=128 | sEdges=1536 | 2cyc=0 | dNbr=24 | rootTri= 4096 | simpTri= 4096 | gaugeInv=4.17e-15
  D_4 / (4 D_4) isotropic (N=256)               | N=256 | sEdges=3072 | 2cyc=0 | dNbr=24 | rootTri= 8192 | simpTri= 8192 | gaugeInv=1.43e-15
  [6,6,6,6] D_4 (N=648)                         | N=648 | sEdges=7776 | 2cyc=0 | dNbr=24 | rootTri=20736 | simpTri=20736 | gaugeInv=3.45e-16
  Simple z_h=24 bipartite control (N=128)       | N=128 | sEdges=1536 | 2cyc=0 | dNbr=24 | rootTri=    0 | simpTri=    0 | gaugeInv=2.17e-16
  Simple z_h=24 bipartite control (N=256)       | N=256 | sEdges=3072 | 2cyc=0 | dNbr=24 | rootTri=    0 | simpTri=    0 | gaugeInv=1.37e-16
  Simple z_h=24 bipartite control (N=648)       | N=648 | sEdges=7776 | 2cyc=0 | dNbr=24 | rootTri=    0 | simpTri=    0 | gaugeInv=5.55e-16

--- PART A2: SAME-TOPOLOGY SIMPLE 4D D_4 CRITICAL-WINDOW SCAN (N = 128, 256, 648; JACKKNIFE U_4 +/- SE) ---
beta_h   | u_h(648) | |m|(128) | |m|(256) | |m|(648) | U4(128)+/-SE  | U4(256)+/-SE  | U4(648)+/-SE  | Nm2(128/256/648)     | (1-u5)_D4(648)
0.000000 |   0.0000 |   0.0356 |   0.0243 |   0.0157 |  0.048+/0.044 | -0.014+/0.092 |  0.076+/0.083 |   0.25/  0.23/  0.25 | 0.98116 +/- 0.00080
0.830000 |   0.2035 |   0.1192 |   0.0885 |   0.0579 |  0.157+/0.011 |  0.111+/0.014 |  0.089+/0.037 |   2.74/  3.05/  3.31 | 0.98248 +/- 0.00038
0.850000 |   0.2091 |   0.1492 |   0.1135 |   0.0799 |  0.273+/0.007 |  0.198+/0.011 |  0.133+/0.036 |   4.02/  4.83/  6.25 | 0.98169 +/- 0.00022
0.859335 |   0.2120 |   0.1648 |   0.1331 |   0.0969 |  0.292+/0.011 |  0.274+/0.014 |  0.225+/0.030 |   4.89/  6.41/  8.83 | 0.98202 +/- 0.00035
0.868000 |   0.2152 |   0.1901 |   0.1569 |   0.1205 |  0.353+/0.012 |  0.333+/0.018 |  0.318+/0.029 |   6.21/  8.57/ 13.04 | 0.98195 +/- 0.00030
0.876000 |   0.2197 |   0.2140 |   0.1885 |   0.1669 |  0.408+/0.012 |  0.421+/0.012 |  0.442+/0.016 |   7.62/ 11.72/ 22.80 | 0.98189 +/- 0.00012
0.884000 |   0.2251 |   0.2373 |   0.2229 |   0.2219 |  0.447+/0.012 |  0.480+/0.011 |  0.548+/0.010 |   9.08/ 15.52/ 36.35 | 0.98226 +/- 0.00036
0.895000 |   0.2337 |   0.2811 |   0.2788 |   0.2927 |  0.506+/0.006 |  0.556+/0.006 |  0.617+/0.006 |  12.03/ 22.46/ 58.34 | 0.98210 +/- 0.00032
2.500000 |   0.6849 |   0.9253 |   0.9257 |   0.9255 |  0.667+/0.000 |  0.667+/0.000 |  0.667+/0.000 | 109.59/219.39/555.06 | 0.98445 +/- 0.00145

--- PART A3: MATCHED TRIANGLE-FREE SIMPLE z_h = 24 BIPARTITE CONTROL SCAN (N = 128, 256, 648) ---
beta_h   | u_h(648) | |m|(128) | |m|(256) | |m|(648) | U4(128)+/-SE  | U4(256)+/-SE  | U4(648)+/-SE  | hotCold(D4,648) | hotCold(Rnd,648)
0.000000 |  -0.0004 |   0.0367 |   0.0251 |   0.0162 |  0.011+/0.056 |  0.107+/0.057 |  0.002+/0.042 |          0.0016 |           0.0002
0.830000 |   0.2025 |   0.1261 |   0.0908 |   0.0607 |  0.175+/0.013 |  0.122+/0.015 |  0.107+/0.038 |          0.0001 |           0.0014
0.850000 |   0.2083 |   0.1530 |   0.1235 |   0.0884 |  0.262+/0.012 |  0.241+/0.011 |  0.173+/0.039 |          0.0065 |           0.0095
0.859335 |   0.2114 |   0.1706 |   0.1408 |   0.1101 |  0.309+/0.012 |  0.302+/0.007 |  0.265+/0.009 |          0.0067 |           0.0037
0.868000 |   0.2159 |   0.1977 |   0.1708 |   0.1556 |  0.378+/0.013 |  0.389+/0.009 |  0.412+/0.024 |          0.0061 |           0.0071
0.876000 |   0.2206 |   0.2277 |   0.2072 |   0.1982 |  0.437+/0.011 |  0.461+/0.008 |  0.515+/0.012 |          0.0132 |           0.0094
0.884000 |   0.2271 |   0.2444 |   0.2341 |   0.2618 |  0.462+/0.009 |  0.497+/0.008 |  0.602+/0.004 |          0.0124 |           0.0049
0.895000 |   0.2345 |   0.2832 |   0.3051 |   0.3113 |  0.513+/0.006 |  0.585+/0.003 |  0.631+/0.003 |          0.0194 |           0.0029
2.500000 |   0.6850 |   0.9261 |   0.9259 |   0.9257 |  0.667+/0.000 |  0.667+/0.000 |  0.667+/0.000 |          0.0001 |           0.0003
Same-topology simple 4D D_4 Binder crossings (0 parallel 2-cycles on ALL volumes):
  D_4 U4(128v256): beta_c = 0.87281 +/- 0.00333 | Delta beta_c vs BP = +0.01348 | gamma/(d*nu) = 0.569 +/- 0.077 | flips=1
  D_4 U4(256v648): beta_c = 0.87128 +/- 0.00484 | Delta beta_c vs BP = +0.01195 | gamma/(d*nu) = 0.589 +/- 0.172 | flips=1
  D_4 U4(128v648): beta_c = 0.87201 +/- 0.00218 | Delta beta_c vs BP = +0.01267 | gamma/(d*nu) = 0.587 +/- 0.062 | flips=1
Matched triangle-free simple z_h=24 bipartite control Binder crossings:
  Rnd U4(128v256): beta_c = 0.86283 +/- 0.00519 | Delta beta_c vs BP = +0.00349 | gamma/(d*nu) = 0.508 +/- 0.077 | flips=1
  Rnd U4(256v648): beta_c = 0.86468 +/- 0.00231 | Delta beta_c vs BP = +0.00534 | gamma/(d*nu) = 0.697 +/- 0.077 | flips=1
  Rnd U4(128v648): beta_c = 0.86426 +/- 0.00183 | Delta beta_c vs BP = +0.00492 | gamma/(d*nu) = 0.617 +/- 0.047 | flips=1
Head-to-head D_4 vs matched bipartite crossing shifts (exact z-sigma):
  D_4 - Rnd (128v256, sameTorusShape=false): Delta = +0.00999 +/- 0.00617 (+1.62 sigma)
  D_4 - Rnd (256v648, sameTorusShape=false): Delta = +0.00661 +/- 0.00536 (+1.23 sigma)
  D_4 - Rnd (128v648, sameTorusShape=true ): Delta = +0.00775 +/- 0.00285 (+2.72 sigma)
Part A convergence & controls: max hot-cold near-crit diff = 0.0194 | max free-leaf Bessel res = 0.00216 | congruent unwarped N=128: gaugeInv=1.78e-14, u_h=0.9092, |m|=0.9841, 1-u_rad(5)=0.15838 +/- 0.00350

--- PART B1: STRICTLY SIMPLE 4D D_4 (N = 128, 256; 0 2-CYCLES) GAUGE INVARIANCE & GRIBOV AUDIT ---
  [4,4,4,4] D_4 (N=128)                | N=128 | edges=1536 | tri=4096 | 2cyc=0 | actErr=0.00e+0 | LhErr=0.00e+0 | PtriErr=1.39e-17 | chiErr=0.00e+0 | stagErr=2.22e-16
  D_4 / (4 D_4) isotropic (N=256)      | N=256 | edges=3072 | tri=8192 | 2cyc=0 | actErr=0.00e+0 | LhErr=0.00e+0 | PtriErr=2.17e-19 | chiErr=0.00e+0 | stagErr=0.00e+0
Exact beta_gauge = 0 analytical single-link dual-method check: max |MC - exact| = 0.00167 | max Z = 2.08 | max Landau grad (all runs) = 4.000e-8 | max SMG hot-cold (L_H=0.0028, chiRel=0.166)
  Gribov (5 copies) [4,4,4,4] D_4 (N=128)            | b_g=1.0 | maxGrad=3.949e-8 | maxSw= 48 | spread(chi_L)=2.21e-8 | spread(stag_L)=1.58e-7 | strictDiff=4.44e-16
  Gribov (5 copies) D_4 / (4 D_4) isotropic (N=256)  | b_g=1.0 | maxGrad=3.860e-8 | maxSw=108 | spread(chi_L)=3.89e-7 | spread(stag_L)=5.35e-7 | strictDiff=3.33e-16
  Gribov (5 copies) [4,4,4,4] D_4 (N=128)            | b_g=2.0 | maxGrad=3.647e-8 | maxSw= 30 | spread(chi_L)=9.88e-8 | spread(stag_L)=9.44e-8 | strictDiff=4.44e-16
  Gribov (5 copies) D_4 / (4 D_4) isotropic (N=256)  | b_g=2.0 | maxGrad=2.183e-8 | maxSw= 30 | spread(chi_L)=1.10e-8 | spread(stag_L)=7.74e-9 | strictDiff=4.44e-16
  Gribov (5 copies) [4,4,4,4] D_4 (N=128)            | b_g=4.0 | maxGrad=1.871e-8 | maxSw= 28 | spread(chi_L)=1.77e-8 | spread(stag_L)=1.34e-8 | strictDiff=2.22e-16
  Gribov (5 copies) D_4 / (4 D_4) isotropic (N=256)  | b_g=4.0 | maxGrad=3.510e-8 | maxSw= 28 | spread(chi_L)=2.20e-8 | spread(stag_L)=1.61e-8 | strictDiff=4.44e-16

--- PART B2: SIMPLE-4D-D_4 DYNAMICAL SU(2)_L-GAUGED Spin(7) SMG FSS (N = 128 -> 256) ---
Regime                         | b_g | P_tri(256) | L_H(256) | chi_g(128->256)  | stag_g(128->256) | chi_L(128->256)+/-SE256 | a_L   | stag_L(128->256)+/-SE256 | a_sL  | hcLH(256) | Verdict
Ordered Higgs FM (+0.8, 0.0)   | 0.0 |    -0.0000 |   0.0689 |   1.17 ->   1.19 |   0.96 ->   0.95 |   1.95->  2.34+/ 0.13 |  0.27 |   0.82->  0.84+/ 0.03 |  0.03 |    0.0042 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Ordered Higgs FM (+0.8, 0.0)   | 1.0 |     0.2985 |   0.0851 |   1.49 ->   1.47 |   0.92 ->   0.92 |   3.12->  2.96+/ 0.17 | -0.07 |   0.76->  0.74+/ 0.02 | -0.05 |    0.0030 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Ordered Higgs FM (+0.8, 0.0)   | 2.0 |     0.7197 |   0.2972 |  17.74 ->  32.49 |   0.67 ->   0.73 |  36.92-> 75.58+/ 3.17 |  1.03 |   0.53->  0.50+/ 0.02 | -0.07 |    0.0406 | GAUGED_ORDERED_HIGGS_GROWING
Ordered Higgs FM (+0.8, 0.0)   | 4.0 |     0.8664 |   0.3709 |  34.97 ->  55.93 |   0.53 ->   0.63 |  50.63-> 92.77+/ 7.39 |  0.87 |   0.46->  0.43+/ 0.01 | -0.12 |    0.0863 | GAUGED_ORDERED_HIGGS_GROWING
Ordered Higgs FM (+0.8, 0.0)   | Inf |     1.0000 |   0.4877 |  59.38 -> 117.68 |   0.38 ->   0.40 |  59.19->118.16+/ 0.73 |  1.00 |   0.40->  0.41+/ 0.01 |  0.05 |    0.0030 | GAUGED_ORDERED_HIGGS_GROWING
Smit-Swift Higgs (0.0, 0.0)    | 0.0 |     0.0001 |   0.0196 |   1.01 ->   1.03 |   0.99 ->   0.99 |   1.16->  1.10+/ 0.04 | -0.07 |   0.95->  0.96+/ 0.04 |  0.00 |    0.0009 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Smit-Swift Higgs (0.0, 0.0)    | 1.0 |     0.2978 |   0.0204 |   1.10 ->   1.08 |   0.97 ->   0.99 |   1.29->  1.28+/ 0.05 | -0.02 |   0.95->  0.92+/ 0.02 | -0.05 |    0.0001 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Smit-Swift Higgs (0.0, 0.0)    | 2.0 |     0.7167 |   0.0225 |   1.24 ->   1.22 |   0.94 ->   0.96 |   1.45->  1.55+/ 0.05 |  0.10 |   0.92->  0.90+/ 0.05 | -0.03 |    0.0009 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Smit-Swift Higgs (0.0, 0.0)    | 4.0 |     0.8660 |   0.0221 |   1.41 ->   1.31 |   0.93 ->   0.94 |   1.55->  1.56+/ 0.06 |  0.01 |   0.90->  0.85+/ 0.01 | -0.08 |    0.0004 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Smit-Swift Higgs (0.0, 0.0)    | Inf |     1.0000 |   0.0242 |   1.68 ->   2.00 |   0.82 ->   0.89 |   1.79->  1.92+/ 0.07 |  0.10 |   0.81->  0.88+/ 0.03 |  0.12 |    0.0013 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
Unfrustrated SMG (0.0, 1.0)    | 0.0 |     0.0005 |   0.0022 |   1.01 ->   1.00 |   1.01 ->   1.01 |   1.01->  1.00+/ 0.06 | -0.01 |   0.97->  1.06+/ 0.03 |  0.13 |    0.0002 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Unfrustrated SMG (0.0, 1.0)    | 1.0 |     0.2986 |   0.0012 |   1.01 ->   1.00 |   1.00 ->   1.00 |   1.06->  0.98+/ 0.01 | -0.12 |   0.93->  1.00+/ 0.03 |  0.10 |    0.0015 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Unfrustrated SMG (0.0, 1.0)    | 2.0 |     0.7164 |   0.0028 |   1.03 ->   0.97 |   1.00 ->   1.00 |   1.00->  1.07+/ 0.02 |  0.09 |   1.00->  1.01+/ 0.03 |  0.02 |    0.0009 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Unfrustrated SMG (0.0, 1.0)    | 4.0 |     0.8663 |   0.0009 |   1.00 ->   1.00 |   1.00 ->   1.01 |   1.04->  1.11+/ 0.05 |  0.09 |   0.99->  1.05+/ 0.03 |  0.08 |    0.0004 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Unfrustrated SMG (0.0, 1.0)    | Inf |     1.0000 |   0.0015 |   0.99 ->   1.13 |   0.92 ->   0.98 |   1.01->  1.11+/ 0.04 |  0.14 |   0.99->  0.97+/ 0.02 | -0.02 |    0.0004 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Strong SMG (0.0, 2.0)          | 0.0 |    -0.0002 |  -0.0014 |   1.00 ->   0.99 |   1.00 ->   1.00 |   0.97->  1.04+/ 0.08 |  0.10 |   0.99->  1.02+/ 0.03 |  0.05 |    0.0006 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Strong SMG (0.0, 2.0)          | 1.0 |     0.2983 |  -0.0005 |   0.99 ->   1.00 |   1.00 ->   1.01 |   0.94->  0.96+/ 0.04 |  0.04 |   1.01->  1.07+/ 0.02 |  0.09 |    0.0013 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Strong SMG (0.0, 2.0)          | 2.0 |     0.7168 |   0.0013 |   1.01 ->   1.04 |   0.99 ->   1.01 |   0.98->  1.03+/ 0.03 |  0.06 |   0.99->  1.03+/ 0.04 |  0.06 |    0.0014 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Strong SMG (0.0, 2.0)          | 4.0 |     0.8661 |  -0.0003 |   1.07 ->   1.03 |   0.97 ->   1.00 |   1.03->  0.99+/ 0.07 | -0.04 |   0.98->  1.03+/ 0.02 |  0.08 |    0.0005 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Strong SMG (0.0, 2.0)          | Inf |     1.0000 |   0.0012 |   1.00 ->   1.05 |   1.07 ->   0.96 |   1.02->  1.07+/ 0.02 |  0.08 |   1.00->  1.01+/ 0.02 |  0.01 |    0.0017 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Frustrated SMG (-0.5, 1.0)     | 0.0 |     0.0002 |  -0.0309 |   0.93 ->   0.93 |   1.01 ->   1.02 |   0.76->  0.75+/ 0.04 | -0.00 |   1.07->  1.14+/ 0.03 |  0.10 |    0.0018 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Frustrated SMG (-0.5, 1.0)     | 1.0 |     0.2987 |  -0.0276 |   0.93 ->   0.92 |   1.04 ->   1.03 |   0.73->  0.74+/ 0.06 |  0.01 |   1.10->  1.09+/ 0.03 | -0.01 |    0.0012 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Frustrated SMG (-0.5, 1.0)     | 2.0 |     0.7165 |  -0.0262 |   0.86 ->   0.82 |   1.07 ->   1.10 |   0.63->  0.64+/ 0.01 |  0.02 |   1.17->  1.18+/ 0.02 |  0.01 |    0.0000 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Frustrated SMG (-0.5, 1.0)     | 4.0 |     0.8653 |  -0.0252 |   0.74 ->   0.77 |   1.15 ->   1.16 |   0.64->  0.61+/ 0.03 | -0.05 |   1.23->  1.26+/ 0.04 |  0.03 |    0.0013 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
Frustrated SMG (-0.5, 1.0)     | Inf |     1.0000 |  -0.0249 |   0.62 ->   0.56 |   1.43 ->   1.31 |   0.56->  0.56+/ 0.02 |  0.01 |   1.34->  1.23+/ 0.03 | -0.12 |    0.0015 | GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED
AF Neel control (-4.0, 2.0)    | 0.0 |    -0.0143 |  -0.2410 |   0.82 ->   0.79 |   1.23 ->   1.17 |   0.23->  0.20+/ 0.01 | -0.19 |   2.12->  2.17+/ 0.06 |  0.03 |    0.0018 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
AF Neel control (-4.0, 2.0)    | 1.0 |     0.2890 |  -0.1723 |   0.71 ->   0.71 |   1.27 ->   1.27 |   0.22->  0.21+/ 0.01 | -0.03 |   2.15->  2.32+/ 0.04 |  0.11 |    0.0001 | GAUGED_STRONG_COUPLING_OR_CROSSOVER
AF Neel control (-4.0, 2.0)    | 2.0 |     0.7166 |  -0.1661 |   0.43 ->   0.48 |   5.18 ->  10.71 |   0.15->  0.15+/ 0.01 |  0.01 |  10.31-> 22.89+/ 1.72 |  1.15 |    0.0103 | GAUGED_AF_NEEL_GROWING
AF Neel control (-4.0, 2.0)    | 4.0 |     0.8663 |  -0.1699 |   0.31 ->   0.40 |   9.60 ->  18.08 |   0.14->  0.14+/ 0.01 | -0.00 |  14.32-> 28.35+/ 3.97 |  0.99 |    0.0295 | GAUGED_AF_NEEL_GROWING
AF Neel control (-4.0, 2.0)    | Inf |     1.0000 |  -0.1967 |   0.13 ->   0.11 |  21.65 ->  41.46 |   0.12->  0.12+/ 0.00 | -0.02 |  21.68-> 41.48+/ 0.49 |  0.94 |    0.0023 | GAUGED_AF_NEEL_GROWING

--- PART C1: PART C TORUS TOPOLOGY AUDIT, WILSON DOUBLER SPECTRUM & GW IDENTITIES ---
  Native 4D [2,2,2,2] D_4 (N=8)                 | N= 8 | dirs=12 | dNbr= 6 | 2cyc=144 | selfLoops= 0 | selfLoopFree=true  | 2cycFree=false
  Native 4D D_4 / (2 D_4) isotropic (N=16)      | N=16 | dirs=12 | dNbr=12 | 2cyc= 96 | selfLoops= 0 | selfLoopFree=true  | 2cycFree=false
  Native 4D [4,4,2,2] D_4 (N=32)                | N=32 | dirs=12 | dNbr=13 | 2cyc=224 | selfLoops= 0 | selfLoopFree=true  | 2cycFree=false
  Hypercubic 4D Z^4 [2,2,2,1] (N=8)             | N= 8 | dirs= 4 | dNbr= 3 | 2cyc= 12 | selfLoops= 8 | selfLoopFree=false | 2cycFree=false
  Hypercubic 4D Z^4 [2,2,2,2] (N=16)            | N=16 | dirs= 4 | dNbr= 4 | 2cyc= 32 | selfLoops= 0 | selfLoopFree=true  | 2cycFree=false
  Hypercubic 4D Z^4 [4,2,2,2] (N=32)            | N=32 | dirs= 4 | dNbr= 5 | 2cyc= 48 | selfLoops= 0 | selfLoopFree=true  | 2cycFree=false
Overlap m_0 = 1.00, r_W = 1.00 | D_4 W(0)=0.00, min doubler W=2.00, max BZ W=2.6667 (cond ratio 1.667) vs Z^4 W in [0.00, 8.00] (cond ratio 7.000) => 3.00x bandwidth compression
Native 4D D_4 / (2 D_4) isotropic (N=16) (64x64 / 128x128): GW=4.55e-14 | gh5^2=4.45e-14 | chiral=2.25e-14 | V_ortho=2.72e-14 | V0=(1.99e-15,9.93e-15,0.00e+0)
Dual LU vs QR det=(1.42e-14, 2.06e-13) | ccOdd=1.78e-15 | SU(2) Y=0 Kramers(4/4) max|sin|=5.11e-15 | Luscher cocycle=(mod 2.13e-14, phase 1.33e-14)

--- PART C2: NATIVE 4D D_4 [4,4,2,2] (N = 32, 128x128, ZERO SELF-LOOPS) SMALL-AMPLITUDE (|theta|<=g_1) ANOMALY SCALING ---
Lattice: Native 4D [4,4,2,2] D_4 (N=32) | GW(free) = 4.14e-14 | GW(g1=0.08, 6Y=6) = 4.72e-14 | VecLike RMS max = 6.88e-15
Small-amp g_1 = 0.03 -> 0.08 RMS: SM16 1.43e-7 -> 2.00e-5 (exp 5.03) | CubicAnom 1.94e-5 -> 3.75e-4 (exp 3.02) | Lin+CubAnom 6.37e-5 -> 1.24e-3 (exp 3.02)
Curved U -> U^g gauge variation (6-cfg RMS, s = 0.03 -> 0.08): SM16 1.27e-7 (exp 5.01) | CubicAnom 6.17e-6 (exp 2.96) | Lin+CubAnom 2.01e-5 (exp 2.95)

--- PART C3: HEAD-TO-HEAD ROUGH-HAAR U(1)_Y PHASE DISPERSION (NATIVE 4D D_4 VS MATCHED-VOLUME 4D Z^4) ---
Vol | Dim | Mode              | D4 acc/rej | D4 min|HW| | D4 <cos> | D4 RMS+/-SE     | Z4 acc/rej | Z4 min|HW| | Z4 <cos> | Z4 RMS+/-SE     | D4/Z4 +/- SE  | VecLike(D4,Z4)
  8 |  32 | INDEPENDENT_LINKS | 24/ 0      |     0.2827 |   0.9988 | 0.0496+/0.0090 | 24/ 0      |     0.3856 |   0.9998 | 0.0219+/0.0035 |  2.26+/0.54 | (1.4e-15, 1.9e-15)
 16 |  64 | INDEPENDENT_LINKS | 20/ 0      |     0.2778 |   0.9987 | 0.0510+/0.0072 | 20/ 0      |     0.2699 |   0.9999 | 0.0138+/0.0033 |  3.69+/1.02 | (1.9e-15, 3.9e-15)
 32 | 128 | INDEPENDENT_LINKS | 12/ 0      |     0.3189 |   0.9934 | 0.1151+/0.0389 | 12/ 0      |     0.5616 |   0.9994 | 0.0335+/0.0052 |  3.44+/1.28 | (5.3e-15, 5.7e-15)
  8 |  32 | MATCHED_4V_FIELD  | 24/ 0      |     0.2605 |   0.9988 | 0.0494+/0.0116 | 24/ 0      |     0.1587 |   0.9998 | 0.0201+/0.0031 |  2.46+/0.69 | (1.1e-15, 2.1e-15)
 16 |  64 | MATCHED_4V_FIELD  | 20/ 0      |     0.3199 |   0.9985 | 0.0547+/0.0066 | 20/ 0      |     0.5542 |   1.0000 | 0.0090+/0.0015 |  6.05+/1.23 | (2.0e-15, 3.7e-15)
 32 | 128 | MATCHED_4V_FIELD  | 12/ 0      |     0.3115 |   0.9879 | 0.1560+/0.0316 | 12/ 0      |     0.5422 |   0.9997 | 0.0250+/0.0062 |  6.24+/2.00 | (5.8e-15, 5.0e-15)

--- INDEPENDENT PURE-TYPESCRIPT <-> RUST DUAL-METHOD CROSS-PARITY ---
Simple D_4 topology matches (N=128,256,648) = 3/3 | Bessel beta_BP diff = 1.78e-15 | free-leaf IR5 diff = 5.00e-15 | TS D_4 doubler [min,max] = [2.0000, 2.6667]
Independent TS N=8 [2,2,2,2] (32x32) native D_4 overlap parity: free min|HW| diff = 1.11e-15 | TS GW err = 4.82e-14 | logDet diff = 7.28e-14 | phase diff = 1.51e-14

============================================================================================================
VERIFICATION SUMMARY: 15 PASSED, 0 FAILED
============================================================================================================
```
