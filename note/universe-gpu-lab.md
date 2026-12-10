# 4D {3,4,3,4} Playable WebGPU Universe Engine (`view/universe-gpu-lab.html`)

Single-file, zero-CDN, zero-PRNG interactive browser instrument implementing five live physics modes on the discrete 4D `{3,4,3,4}` substrate, pairing embedded WebGPU (`WGSL`) compute shaders with a bit-exact deterministic TypedArray CPU fallback.

## Architecture and Compute Parity

- **Single-file offline delivery:** `view/universe-gpu-lab.html` embeds all HTML, Dark-Instrument CSS (`#09090b` obsidian canvas, `#18181b` / `#27272a` surfaces, Tailwind violet/blue/emerald/rose accents), WGSL compute shaders, physics kernels, and 60 fps canvas renderers with zero external URLs and zero JS PRNG calls.
- **WebGPU (`WGSL`) compute kernels (`@workgroup_size(8, 8)`):**
  - `WGSL_DUEL_SHADER` exposes `step_d4_isotropic` (`(2/3) * axial + (1/6) * diag`, `O(a⁴)` isotropic 18-neighbor 4D slice) and `step_z3_cubic` (4-neighbor `O(a²)` cubic slice).
  - `WGSL_LIFTING_VERLET_SHADER` splits the exact `i32` lifting-Verlet step into race-free two-pass dispatches: `step_forward_p` (`p += (4*axial + diag - 20*c) >> shift_bits`) followed by `step_forward_q` (`q += p`), inverted with zero snapshots by `step_backward_q` (`q -= p`) followed by `step_backward_p` (`p -= F(q)`).
  - At startup, `initWebGPU()` auto-detects `navigator.gpu`, compiles all six `@compute` pipelines, and falls back seamlessly to the bit-identical deterministic `Int32Array` / `Float64Array` CPU engine when WebGPU is absent.
- **Programmatic capture and verification hook:** `window.__VIBE_ENGINE__` exposes `setMode`, `step`, `reverse`, `setVelocity`, `setColliderCharge`, `dropPulse`, `resetMode`, `runProof200Rewind`, `runParitySelfTest`, `getTelemetry`, `renderFrame`, `wgslShaders`, and `kernels`. URL query parameters `?mode=duel|rewind|lorentz|bulk|collider`, `?autoplay=0|1`, `?v=0.80`, and `?charge=opposite|same` configure deterministic launch states.

## Five Live Physics Modes and Lean Theorem Links

| Mode | Query | Core Mechanism | Live Verified Telemetry | Linked Lean 4.35.0 Module |
| --- | --- | --- | --- | --- |
| 1. `D₄` vs `ℤ³` Isotropy Duel | `?mode=duel` | 128×128 split-screen `D₄` 9-point slice vs cubic `ℤ³` 4-point wavefield with overlaid `r = c·t` circle and click-to-pulse injection | `D₄` anisotropy `0.293%` vs cubic `ℤ³` `5.13%` (`17.5×` cleaner at `t = 72`) | `Vibe.IsotropicRollbackWaveEngine` |
| 2. 0-Bit Time Machine | `?mode=rewind` | Exact `Int32Array` lifting-Verlet forward/backward twin-pulse collision side-by-side against a float-damped broken control | `+200 / -200` ticks returns to `t = 0` with `maxBitDrift = 0` (`0` bits) vs `76.0%` control error | `Vibe.IsotropicRollbackWaveEngine` |
| 3. Lorentz Light-Clock | `?mode=lorentz` | Stationary (`v = 0`) vs moving `D₄` cavity (`v ∈ [0, 0.85c]`), Lorentz contraction `L_∥ = L₀/γ`, diagonal zig-zag photon worldline, `D₄` vs `ℤ³` boost-angle skew | At `v = 0.80c`, `t_mov / t_rest = 0.600000` (`|err| < 1e-12`), `γ = 1.6667` | `Vibe.LorentzBoost` |
| 4. `{3,4,3,4}` Bulk vs Husk | `?mode=bulk` | Poincaré projection of exact `{3,4,3,4}` spherical shells (`1, 24, 456, 8376`) and cusp shells (`1, 18, 330, 6034 ≥ 18^D`), paired with exact `18:1` unitary radial venting vs closed reflecting box | `99.0%` outward bulk venting vs `100.0%` closed-box trapping, `|1 - ||ψ||²| < 1e-12` | `Vibe.CuspGrowth` |
| 5. `U_*` Soliton Collider | `?mode=collider` | Exact `SU(2)` chiral split-step unitary walk (`U = P · S · C(x)`) comparing opposite-charge Jackiw-Rebbi flux-loop trapping against same-charge repulsive core reflection plus exact `U†` rewind | Opposite-charge bound probability `47.2%` vs same-charge `8.5%`, `||U†U - I|| = 2.2e-16`, rewind error `6.7e-16` | `Vibe.UStarSolitonCollider` |

## Fail-Closed Verification (`test/verify/universe-gpu-lab.ts`)

Run standalone with zero working-directory dependence:

- **UGL-G1:** Offline zero-CDN hygiene, zero external `http://`/`https://` URLs, zero PRNG, zero private paths, JS syntax parsing (`vm.Script` + `new Function`), structural WGSL validation across all 6 `@compute` entrypoints, and theorem-link presence.
- **UGL-G2:** Live mock-DOM `node:vm` execution of `view/universe-gpu-lab.html` verifying `runParitySelfTest()` and all 5 physics modes quantitatively.
- **UGL-G3:** `8/8` live perturbed-computation negative-control mutants killed (`0` survivors): cubic-weight corruption, skipped lifting-Verlet negation, dropped `1/γ` dilation, collapsed `18/19` bulk venting, non-unitary `1.03` coin scaling, inverted charge-trapping ordering, sub-`18^D` cusp shells, and injected CDN script URL.
- **UGL-G4:** Wall-clock `< 10 s` and RSS `< 350 MB` budget check.
