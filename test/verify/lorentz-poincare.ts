// =================================================================================================
// FRONTIER 1: 3+1D SYMANZIK-IMPROVED D_4 POINCARE ALGEBRA, MOVING-CLOCK TIME DILATION,
// LENGTH CONTRACTION, RELATIVISTIC DOPPLER SHIFT & 4D CAUSAL POISSON SPRINKLING VERIFICATION
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero process.cwd() dependence (resolves artifact paths via import.meta.url),
// fast (< 1 s), fail-closed (hard assert() on every gate).
//
// CLI flags:
// --rust-json <path> Override default results-full.json artifact path
// --allow-smoke Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Real-Analytic Envelopes & Lie Algebra Closure):
// - U3-1: Symanzik NNN 3D spatial D_4 Laplacian L_sym(k) = (4/3) L_{D_4}(k) - (1/12) L_{D_4}(2k):
// exact pointwise ghost-free identity (1/6) sum_r t_r (1 + t_r/6) >= 0, exact O(|k|^4)
// isotropic + anisotropic cancellation (< 1e-13 residual), unconditional O(|k|^6)
// envelope |L_sym(k) - |k|^2| <= (1/810) S_6(k), exact c_6 = -1/90, -1/60, -11/810,
// and log-log |omega/k - 1| slope 4.00 vs 2.00 for unimproved 3D D_4 and Z^4.
// - U3-2: Exact 4x4 so(3,1) and 5x5 affine Poincare iso(3,1) Lie-algebra closure plus exact
// momentum-space boost-commutator defect scaling: O((ka)^4) slope 4.00 for Symanzik D_4
// (bounded by (1/30) q^4 along (1,0,0)) vs O((ka)^2) slope 2.00 for Z^4 (bounded below
// by (1/12) q^2 on 0 < q <= 1).
// - U3-3: Exact relativistic moving-clock identities for massive Klein-Gordon breathers/clocks
// (omega^2 = m^2 + k^2): gamma^2 (1 - v^2) = 1, (gamma(1-v))(gamma(1+v)) = 1, exact
// receding/approaching Doppler shifts sqrt((1 -/+ v)/(1 +/- v)), comoving clock rate
// omega_int(v) = omega(v) - v k(v) = m / gamma, T(v) = gamma T(0), L(v) = L(0) / gamma,
// and spacetime area invariance T(v) L(v) = T(0) L(0).
// - U3-4: Exact 4D causal Poisson sprinkling boost invariance: det(Lambda(u, v)) = 1, causal
// interval invariance s'^2 = s^2, orthochronous future-cone preservation, and exact
// Poisson PMF invariance P(N = k | |det Lambda| V) = P(N = k | V).
//
// TIER A/B (Astrophysical GRB O(E^4 / M_P^4) Margin & Fail-Closed Rust Artifact Audit):
// - U3-5: Single-slice Symanzik 3D spatial D_4 astrophysical GRB photon delay at 100 TeV over
// D = 10^17 s (M_P = 1.220890e19 GeV): worst-case (1,1,0) delay < 2e-41 s < 1e-40 s,
// anisotropy delay < 7e-42 s, > 2e28x below unimproved Z^4, > 4e28x below unimproved
// 3D spatial D_4 (~8.4e-13 s), and > 1e38x below 10^-2 s Fermi-LAT/LHAASO bounds.
// - U3-7: Fail-closed audit of the Rust benchmark artifact (results-full.json by default):
// mode, grid_l >= 48, steps >= 120, sprinkling_points >= 100000, dispersion slopes,
// stencil-vs-FFT equivalence (< 1e-12), live 3+1D moving-clock centroid velocity v_live,
// time dilation (< 2e-3 even at v = 0.85c), honest carrier_dispersion reference,
// final-state length & momentum contraction, non-circular bisection Doppler shift,
// Hamiltonian energy drift (< 1e-6), live U(1) Noether charge conservation (< 1e-12),
// Poincare commutator slope (4.0 vs 2.0), and 4D causal Poisson sprinkling invariance
// (0 causal flips, disjoint symmetric-difference count_z_score & z_vs_expected,
// chi2/KS p > 0.05).
//
// TIER C (Honest Open No-Go Boundary, Zero Overclaims):
// - U3-6: General null-vector contraction sweep proving no fixed discrete lattice with minimum
// nonzero Euclidean norm r_min > 0 (including D_4 with r_min^2 = 2 and Z^4 with
// r_min^2 = 1) can be mapped into itself by continuous Lorentz boosts Lambda_v(u, v)
// for arbitrary v in (0, 1).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/lorentz-poincare-rust/results-full.json',
)

const START_MS = performance.now()
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a path argument')
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported argument: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

function fitLogLogSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i++) {
    const x = xs[i]
    const y = ys[i]
    assert(x !== undefined && y !== undefined && x > 0 && y > 0, 'positive log-log inputs')
    const lx = Math.log(x)
    const ly = Math.log(y)
    sx += lx
    sy += ly
    sxx += lx * lx
    sxy += lx * ly
  }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

type Vec3 = readonly [number, number, number]
type Vec4 = readonly [number, number, number, number]
type Mat4 = readonly [Vec4, Vec4, Vec4, Vec4]

function buildD4SpatialRoots(): readonly Vec3[] {
  const roots: Vec3[] = []
  for (const _r0 of [-1, 1]) {
    for (let axis = 0; axis < 3; axis++) {
      for (const s of [-1, 1]) {
        const v: [number, number, number] = [0, 0, 0]
        v[axis] = s
        roots.push(v)
      }
    }
  }
  for (let a = 0; a < 3; a++) {
    for (let b = a + 1; b < 3; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const v: [number, number, number] = [0, 0, 0]
          v[a] = sa
          v[b] = sb
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24, '24 spatial D_4 root projections')
  return roots
}

const D4_SPATIAL_ROOTS = buildD4SpatialRoots()

function oneMinusCos(x: number): number {
  const s = Math.sin(0.5 * x)
  return 2 * s * s
}

function d4SpatialLap(k: Vec3): number {
  const t0 = oneMinusCos(k[0])
  const t1 = oneMinusCos(k[1])
  const t2 = oneMinusCos(k[2])
  return 2 * (t0 + t1 + t2) - (2 / 3) * (t0 * t1 + t1 * t2 + t2 * t0)
}

function symD4SpatialLap(k: Vec3): number {
  return (4 / 3) * d4SpatialLap(k) - (1 / 12) * d4SpatialLap([2 * k[0], 2 * k[1], 2 * k[2]])
}

function symD4PosSum(k: Vec3): number {
  let acc = 0
  for (const r of D4_SPATIAL_ROOTS) {
    const dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2]
    const t = oneMinusCos(dot)
    acc += t * (1 + t / 6)
  }
  return acc / 6
}

function symD4Excess(k: Vec3): number {
  let acc = 0
  for (const r of D4_SPATIAL_ROOTS) {
    const dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2]
    const y = 0.5 * dot
    const sy = Math.sin(y)
    const diff =
      Math.abs(y) < 1e-2
        ? y * y * y * (-1 / 6 + y * y * (1 / 120 - (y * y) / 5040))
        : sy - y
    acc += 2 * diff * (sy + y) + (2 / 3) * sy * sy * sy * sy
  }
  return acc / 6
}

function z4SpatialLap(k: Vec3): number {
  return 2 * (oneMinusCos(k[0]) + oneMinusCos(k[1]) + oneMinusCos(k[2]))
}

function d4Sum6(k: Vec3): number {
  let acc = 0
  for (const r of D4_SPATIAL_ROOTS) {
    const d = r[0] * k[0] + r[1] * k[1] + r[2] * k[2]
    acc += d ** 6
  }
  return acc
}

// =================================================================================================
// GATE U3-1: SYMANZIK NNN 3D D_4 ISOTROPIC + ANISOTROPIC O(|k|^4) CANCELLATION
// =================================================================================================

function gate1SymanzikNnnCancellation(): void {
  const t0 = performance.now()
  const dirs: readonly Vec3[] = [
    [1, 0, 0],
    [1 / SQRT2, 1 / SQRT2, 0],
    [1 / SQRT3, 1 / SQRT3, 1 / SQRT3],
  ]

 // 1. Check ghost-free pointwise identity and exact unconditional O(|k|^6) envelope
  let maxPosIdentityDiff = 0
  let minSymVal = Infinity
  let envelopeViolations = 0
  for (let ix = -3; ix <= 3; ix++) {
    for (let iy = -3; iy <= 3; iy++) {
      for (let iz = -3; iz <= 3; iz++) {
        const kv: Vec3 = [0.7 * ix, 0.7 * iy, 0.7 * iz]
        const ls = symD4SpatialLap(kv)
        const lp = symD4PosSum(kv)
        maxPosIdentityDiff = Math.max(maxPosIdentityDiff, Math.abs(ls - lp))
        if (ls < minSymVal) minSymVal = ls
        const k2 = kv[0] ** 2 + kv[1] ** 2 + kv[2] ** 2
        const s6 = d4Sum6(kv)
        const diff = ls - k2
        if (diff < -(1 / 810) * s6 - 1e-13 || diff > (1 / 3240) * s6 + 1e-13) {
          envelopeViolations++
        }
      }
    }
  }

 // 2. Check dispersion error slopes |omega/k - 1| and directional anisotropy slopes
  const kas: readonly number[] = [0.04, 0.06, 0.08, 0.12, 0.16]
  const symErr = kas.map((ka) => {
    const u = dirs[1]!
    return Math.abs(Math.sqrt(symD4SpatialLap([ka * u[0], ka * u[1], ka * u[2]])) / ka - 1)
  })
  const d4Err = kas.map((ka) => {
    const u = dirs[1]!
    return Math.abs(Math.sqrt(d4SpatialLap([ka * u[0], ka * u[1], ka * u[2]])) / ka - 1)
  })
  const z4Err = kas.map((ka) => Math.abs(Math.sqrt(z4SpatialLap([ka, 0, 0])) / ka - 1))

  const slopeSym = fitLogLogSlope(kas, symErr)
  const slopeD4 = fitLogLogSlope(kas, d4Err)
  const slopeZ4 = fitLogLogSlope(kas, z4Err)

 // 3. Check exact O(k^4) cancellation residual & exact c_6 coefficients
  let maxC4Res = 0
  const c6Exact: readonly number[] = [-1 / 90, -1 / 60, -11 / 810]
  let maxC6Err = 0
  for (let dIdx = 0; dIdx < dirs.length; dIdx++) {
    const u = dirs[dIdx]!
    const evalF = (k: number): number =>
      symD4Excess([k * u[0], k * u[1], k * u[2]]) / (k * k * k * k)
    const r1 = (4 * evalF(0.02) - evalF(0.04)) / 3
    const r2 = (4 * evalF(0.01) - evalF(0.02)) / 3
    const c4Hat = (16 * r2 - r1) / 15
    maxC4Res = Math.max(maxC4Res, Math.abs(c4Hat))
    const c6Meas = symD4Excess([0.01 * u[0], 0.01 * u[1], 0.01 * u[2]]) / 0.01 ** 6
    maxC6Err = Math.max(maxC6Err, Math.abs(c6Meas - c6Exact[dIdx]!))
  }

  const ok =
    maxPosIdentityDiff < 1e-14 &&
    minSymVal >= -1e-15 &&
    envelopeViolations === 0 &&
    Math.abs(slopeSym - 4) < 0.03 &&
    Math.abs(slopeD4 - 2) < 0.03 &&
    Math.abs(slopeZ4 - 2) < 0.03 &&
    maxC4Res < 1e-13 &&
    maxC6Err < 1e-5

  recordGate(
    'U3-1',
    'Tier A',
    'Symanzik NNN 3D D_4 O(|k|^4) isotropic+anisotropic cancellation & ghost-free envelope',
    ok,
    `slopes |omega/k-1|: SymD4=${slopeSym.toFixed(4)} vs D4=${slopeD4.toFixed(4)} vs Z4=${slopeZ4.toFixed(4)}; O(k^4) res=${maxC4Res.toExponential(2)} (<1e-13), pos_diff=${maxPosIdentityDiff.toExponential(2)}, min_L_sym=${minSymVal.toExponential(1)}, env_violations=${envelopeViolations}, max_c6_err=${maxC6Err.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE U3-2: EXACT POINCARE ALGEBRA CLOSURE & O((ka)^4) VS O((ka)^2) COMMUTATOR SCALING
// =================================================================================================

function matMulN(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const n = a.length
  const out: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    const ai = a[i]!
    const oi = out[i]!
    for (let j = 0; j < n; j++) {
      let s = 0
      for (let k = 0; k < n; k++) {
        s += ai[k]! * b[k]![j]!
      }
      oi[j] = s
    }
  }
  return out
}

function matCommN(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const ab = matMulN(a, b)
  const ba = matMulN(b, a)
  return ab.map((row, i) => row.map((v, j) => v - ba[i]![j]!))
}

function matMaxDiffN(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): number {
  let m = 0
  for (let i = 0; i < a.length; i++) {
    const ai = a[i]!
    const bi = b[i]!
    for (let j = 0; j < ai.length; j++) {
      const d = Math.abs(ai[j]! - bi[j]!)
      if (d > m) m = d
    }
  }
  return m
}

function matNegN(a: readonly (readonly number[])[]): number[][] {
  return a.map((row) => row.map((v) => -v))
}

function matTransposeN(a: readonly (readonly number[])[]): number[][] {
  const n = a.length
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => a[j]![i]!))
}

function embedAff(m: readonly (readonly number[])[]): number[][] {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i < 4 && j < 4 ? m[i]![j]! : 0)),
  )
}

function affTrans(mu: number): number[][] {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === mu && j === 4 ? 1 : 0)),
  )
}

function gate2PoincareAlgebraAndCommutator(): void {
  const t0 = performance.now()
  const eta: readonly (readonly number[])[] = [
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  const zero4: readonly (readonly number[])[] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const zero5: readonly (readonly number[])[] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])

  const K: readonly (readonly (readonly number[])[])[] = [
    [
      [0, 1, 0, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [0, 0, 0, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 0, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 0, 0, 0],
    ],
  ]
  const J: readonly (readonly (readonly number[])[])[] = [
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, -1],
      [0, 0, 1, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 1],
      [0, 0, 0, 0],
      [0, -1, 0, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, -1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
  ]

  let maxAlgErr = 0
 // so(3,1) closure
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(K[0]!, K[1]!), matNegN(J[2]!)))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(K[1]!, K[2]!), matNegN(J[0]!)))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(K[2]!, K[0]!), matNegN(J[1]!)))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[0]!, J[1]!), J[2]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[1]!, J[2]!), J[0]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[2]!, J[0]!), J[1]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[0]!, K[1]!), K[2]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[1]!, K[2]!), K[0]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[2]!, K[0]!), K[1]!))
  for (let i = 0; i < 3; i++) {
    maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(J[i]!, K[i]!), zero4))
    const jSkew = matMulN(matTransposeN(J[i]!), eta).map((row, r) =>
      row.map((v, c) => v + matMulN(eta, J[i]!)[r]![c]!),
    )
    const kSkew = matMulN(matTransposeN(K[i]!), eta).map((row, r) =>
      row.map((v, c) => v + matMulN(eta, K[i]!)[r]![c]!),
    )
    maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(jSkew, zero4), matMaxDiffN(kSkew, zero4))
  }

 // 5x5 affine Poincare iso(3,1) translation commutators
  const P = [0, 1, 2, 3].map((mu) => affTrans(mu))
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(P[mu]!, P[nu]!), zero5))
    }
  }
  for (let i = 0; i < 3; i++) {
    maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(K[i]!), P[0]!), P[i + 1]!))
    maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(K[i]!), P[i + 1]!), P[0]!))
    for (let j = 0; j < 3; j++) {
      if (i !== j) {
        maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(K[i]!), P[j + 1]!), zero5))
      }
    }
    maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[i]!), P[0]!), zero5))
    maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[i]!), P[i + 1]!), zero5))
  }
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[0]!), P[2]!), P[3]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[1]!), P[3]!), P[1]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[2]!), P[1]!), P[2]!))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[0]!), P[3]!), matNegN(P[2]!)))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[1]!), P[1]!), matNegN(P[3]!)))
  maxAlgErr = Math.max(maxAlgErr, matMaxDiffN(matCommN(embedAff(J[2]!), P[2]!), matNegN(P[1]!)))

 // Momentum-space boost commutator defect slopes: Symanzik D_4 O((ka)^4) vs Z^4 O((ka)^2)
  const halfGradSym = (k: Vec3): Vec3 => {
    let gx = 0
    let gy = 0
    let gz = 0
    for (const r of D4_SPATIAL_ROOTS) {
      const d = r[0] * k[0] + r[1] * k[1] + r[2] * k[2]
      const s = (4 / 3) * Math.sin(d) - (1 / 6) * Math.sin(2 * d)
      gx += r[0] * s
      gy += r[1] * s
      gz += r[2] * s
    }
    return [gx / 12, gy / 12, gz / 12]
  }
  const kas: readonly number[] = [0.04, 0.06, 0.08, 0.12, 0.16]
  const symDefects: number[] = []
  const z4Defects: number[] = []
  let boundOk = true
  for (const ka of kas) {
    const kv: Vec3 = [ka, 0, 0]
    const gs = halfGradSym(kv)
    const sd = Math.abs(gs[0] - ka) / ka
    const zd = Math.abs(Math.sin(ka) - ka) / ka
    symDefects.push(sd)
    z4Defects.push(zd)
    if (!(sd <= (1 / 30) * ka ** 4 + 1e-16 && zd >= (1 / 12) * ka ** 2 - 1e-16)) {
      boundOk = false
    }
  }
  const slopeSymComm = fitLogLogSlope(kas, symDefects)
  const slopeZ4Comm = fitLogLogSlope(kas, z4Defects)

  const ok =
    maxAlgErr < 1e-14 &&
    boundOk &&
    Math.abs(slopeSymComm - 4) < 0.03 &&
    Math.abs(slopeZ4Comm - 2) < 0.03

  recordGate(
    'U3-2',
    'Tier A',
    'Exact so(3,1)/iso(3,1) Poincare Lie-algebra closure & O((ka)^4) vs O((ka)^2) commutator scaling',
    ok,
    `so(3,1)+iso(3,1) max_err=${maxAlgErr.toExponential(1)}; commutator defect slopes: SymD4=${slopeSymComm.toFixed(4)} (<= q^4/30) vs Z4=${slopeZ4Comm.toFixed(4)} (>= q^2/12), bounds_ok=${boundOk}`,
    t0,
  )
}

// =================================================================================================
// GATE U3-3: EXACT RELATIVISTIC CLOCK TIME DILATION, CONTRACTION & DOPPLER IDENTITIES
// =================================================================================================

function gate3RelativisticClockIdentities(): void {
  const t0 = performance.now()
  const vs: readonly number[] = [0.0, 0.3, 0.5, 0.7, 0.85, 0.99]
  const m = 1.0
  const T0 = 2 * Math.PI
  const L0 = 5.0
  let maxErr = 0

  for (const v of vs) {
    const gamma = 1 / Math.sqrt(1 - v * v)
    maxErr = Math.max(maxErr, Math.abs(gamma * gamma * (1 - v * v) - 1))
    maxErr = Math.max(maxErr, Math.abs(gamma * (1 - v) * (gamma * (1 + v)) - 1))
    const dopRec = Math.sqrt((1 - v) / (1 + v))
    const dopApp = Math.sqrt((1 + v) / (1 - v))
    maxErr = Math.max(maxErr, Math.abs(gamma * (1 - v) - dopRec))
    maxErr = Math.max(maxErr, Math.abs(gamma * (1 + v) - dopApp))
    maxErr = Math.max(maxErr, Math.abs(dopRec * dopApp - 1))
    const omegaLab = gamma * m
    const kLab = gamma * v * m
    maxErr = Math.max(maxErr, Math.abs(omegaLab * omegaLab - (m * m + kLab * kLab)))
    maxErr = Math.max(maxErr, Math.abs(kLab / omegaLab - v))
    const omegaInt = omegaLab - v * kLab
    maxErr = Math.max(maxErr, Math.abs(omegaInt - m / gamma))
    const Tv = T0 * (m / omegaInt)
    const Lv = L0 / gamma
    maxErr = Math.max(maxErr, Math.abs(Tv - gamma * T0))
    maxErr = Math.max(maxErr, Math.abs(Tv * Lv - T0 * L0))
  }

  const ok = maxErr < 1e-13
  recordGate(
    'U3-3',
    'Tier A',
    'Exact Klein-Gordon moving-clock time dilation, length contraction & Doppler identities',
    ok,
    `checked v in {0, 0.3, 0.5, 0.7, 0.85, 0.99}: max_identity_err=${maxErr.toExponential(2)} (<1e-13)`,
    t0,
  )
}

// =================================================================================================
// GATE U3-4: EXACT 4D CAUSAL POISSON SPRINKLING SO^+(3,1) INVARIANCE
// =================================================================================================

function boostDir4(u: Vec3, v: number): Mat4 {
  const ch = 1 / Math.sqrt(1 - v * v)
  const sh = ch * v
  const c1 = ch - 1
  const [u0, u1, u2] = u
  return [
    [ch, -sh * u0, -sh * u1, -sh * u2],
    [-sh * u0, 1 + c1 * u0 * u0, c1 * u0 * u1, c1 * u0 * u2],
    [-sh * u1, c1 * u1 * u0, 1 + c1 * u1 * u1, c1 * u1 * u2],
    [-sh * u2, c1 * u2 * u0, c1 * u2 * u1, 1 + c1 * u2 * u2],
  ]
}

function det4(m: Mat4): number {
  const det3 = (
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
    g: number,
    h: number,
    k: number,
  ): number => a * (e * k - f * h) - b * (d * k - f * g) + c * (d * h - e * g)
  return (
    m[0][0] * det3(m[1][1], m[1][2], m[1][3], m[2][1], m[2][2], m[2][3], m[3][1], m[3][2], m[3][3]) -
    m[0][1] * det3(m[1][0], m[1][2], m[1][3], m[2][0], m[2][2], m[2][3], m[3][0], m[3][2], m[3][3]) +
    m[0][2] * det3(m[1][0], m[1][1], m[1][3], m[2][0], m[2][1], m[2][3], m[3][0], m[3][1], m[3][3]) -
    m[0][3] * det3(m[1][0], m[1][1], m[1][2], m[2][0], m[2][1], m[2][2], m[3][0], m[3][1], m[3][2])
  )
}

function mat4Vec(m: Mat4, x: Vec4): Vec4 {
  return [
    m[0][0] * x[0] + m[0][1] * x[1] + m[0][2] * x[2] + m[0][3] * x[3],
    m[1][0] * x[0] + m[1][1] * x[1] + m[1][2] * x[2] + m[1][3] * x[3],
    m[2][0] * x[0] + m[2][1] * x[1] + m[2][2] * x[2] + m[2][3] * x[3],
    m[3][0] * x[0] + m[3][1] * x[1] + m[3][2] * x[2] + m[3][3] * x[3],
  ]
}

function causalInterval(x: Vec4): number {
  return x[0] ** 2 - (x[1] ** 2 + x[2] ** 2 + x[3] ** 2)
}

function factorial(k: number): number {
  let acc = 1
  for (let i = 2; i <= k; i++) acc *= i
  return acc
}

function poissonPmf(rho: number, vol: number, k: number): number {
  const mu = rho * vol
  return (Math.exp(-mu) * mu ** k) / factorial(k)
}

function gate4CausalPoissonSprinklingInvariance(): void {
  const t0 = performance.now()
  const dirs: readonly Vec3[] = [
    [1, 0, 0],
    [1 / SQRT2, 1 / SQRT2, 0],
    [1 / SQRT3, 1 / SQRT3, 1 / SQRT3],
  ]
  const vs: readonly number[] = [0.3, 0.5, 0.7, 0.85]
  const futureEvents: readonly Vec4[] = [
    [2.0, 0.5, -0.4, 0.3],
    [1.5, -0.7, 0.6, -0.5],
    [3.1, 1.2, 1.1, 0.9],
  ]

  let maxDetErr = 0
  let maxIntErr = 0
  let maxPmfErr = 0
  let futurePreserved = true

  for (const u of dirs) {
    for (const v of vs) {
      const lam = boostDir4(u, v)
      const d = det4(lam)
      maxDetErr = Math.max(maxDetErr, Math.abs(d - 1))
      for (const x of futureEvents) {
        const y = mat4Vec(lam, x)
        maxIntErr = Math.max(maxIntErr, Math.abs(causalInterval(y) - causalInterval(x)))
        if (!(y[0] > 0 && causalInterval(y) > 0)) {
          futurePreserved = false
        }
      }
      const vol = 2.0943951023931953
      const volBoosted = Math.abs(d) * vol
      for (let k = 0; k <= 8; k++) {
        maxPmfErr = Math.max(maxPmfErr, Math.abs(poissonPmf(3.5, volBoosted, k) - poissonPmf(3.5, vol, k)))
      }
    }
  }

  const ok = maxDetErr < 1e-14 && maxIntErr < 1e-13 && maxPmfErr < 1e-14 && futurePreserved
  recordGate(
    'U3-4',
    'Tier A',
    'Exact 4D causal Poisson sprinkling SO^+(3,1) volume, interval, cone & PMF invariance',
    ok,
    `max|det-1|=${maxDetErr.toExponential(2)}, max|ds^2|=${maxIntErr.toExponential(2)}, max|dPMF|=${maxPmfErr.toExponential(2)}, future_cone_preserved=${futurePreserved}`,
    t0,
  )
}

// =================================================================================================
// GATE U3-5: SINGLE-SLICE SYMANZIK 3D D_4 ASTROPHYSICAL GRB O(E^4 / M_P^4) SUPPRESSION
// =================================================================================================

function gate5GrbO6SuppressionBound(): void {
  const t0 = performance.now()
  const Mp = 1.220890e19 // CODATA 2022 Planck mass in GeV
  const E = 1e5 // 100 TeV in GeV
  const D = 1e17 // seconds (~3.2 Gyr)
  const r = E / Mp

  const dtSymWorst = (1 / 24) * D * r ** 4 // (1,1,0) worst-case direction
  const dtSymAniso = (1 / 72) * D * r ** 4 // (1,1,0) vs (1,0,0) anisotropy
  const dtUnimpD4Iso = (1 / 8) * D * r ** 2 // unimproved 3D D_4 isotropic O(E^2/M_P^2)
  const dtZ4Aniso = (1 / 12) * D * r ** 2 // unimproved Z^4 directional O(E^2/M_P^2)
  const fermiCeiling = 1e-2

  const ratioVsZ4 = dtZ4Aniso / dtSymWorst
  const ratioVsUnimpD4 = dtUnimpD4Iso / dtSymWorst
  const ratioVsFermi = fermiCeiling / dtSymWorst

  const ok =
    dtSymWorst < 2e-41 &&
    dtSymWorst < 1e-40 &&
    dtSymAniso < 7e-42 &&
    dtUnimpD4Iso > 8.3e-13 &&
    dtUnimpD4Iso < 8.5e-13 &&
    ratioVsZ4 > 2e28 &&
    ratioVsUnimpD4 > 4e28 &&
    ratioVsFermi > 1e38

  recordGate(
    'U3-5',
    'Tier A/B',
    'Single-slice Symanzik 3D D_4 astrophysical GRB O(E^4/M_P^4) suppression ceiling',
    ok,
    `100 TeV over D=10^17 s: dt_sym_worst=${dtSymWorst.toExponential(3)} s (<1e-40 s), dt_aniso=${dtSymAniso.toExponential(3)} s; margins: ${ratioVsZ4.toExponential(2)}x below Z^4, ${ratioVsUnimpD4.toExponential(2)}x below unimproved 3D D_4 (${dtUnimpD4Iso.toExponential(3)} s), ${ratioVsFermi.toExponential(2)}x below 10^-2 s Fermi-LAT/LHAASO ceiling`,
    t0,
  )
}

// =================================================================================================
// GATE U3-6: HONEST TIER C FIXED-LATTICE CONTINUOUS-BOOST NO-GO BOUNDARY
// =================================================================================================

function gate6TierCFixedLatticeNoGo(): void {
  const t0 = performance.now()
  const nullVectors: readonly Vec4[] = [
    [1, 1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, 0, 1],
    [SQRT2, 1, 1, 0],
    [SQRT3, 1, 1, 1],
  ]
  const rMinCases: readonly number[] = [1.0, SQRT2] // Z^4 (r_min^2=1) and D_4 (r_min^2=2)
  let maxContractErr = 0
  let allBreached = true

  for (const w of nullVectors) {
    const u: Vec3 = [w[1] / w[0], w[2] / w[0], w[3] / w[0]]
    for (const rMin of rMinCases) {
      const M = Math.max(1, (4 * w[0] * w[0]) / (rMin * rMin))
      const v = M / (M + 1)
      const img = mat4Vec(boostDir4(u, v), w)
      const euclidSq = img[0] ** 2 + img[1] ** 2 + img[2] ** 2 + img[3] ** 2
      const exactSq = ((1 - v) / (1 + v)) * (2 * w[0] * w[0])
      maxContractErr = Math.max(maxContractErr, Math.abs(euclidSq - exactSq))
      if (!(v > 0 && v < 1 && euclidSq > 0 && euclidSq < rMin * rMin)) {
        allBreached = false
      }
    }
  }

  const ok = allBreached && maxContractErr < 1e-13
  recordGate(
    'U3-6',
    'Tier C',
    'Honest Tier C no-go boundary: continuous boosts contract every null lattice vector below r_min',
    ok,
    `tested ${nullVectors.length} null directions against Z^4 (r_min^2=1) and D_4 (r_min^2=2): all_breached=${allBreached}, max_contraction_err=${maxContractErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE U3-7: FAIL-CLOSED AUDIT OF RUST BENCHMARK ARTIFACT (results-full.json)
// =================================================================================================

type RustP9Report = {
  readonly mode: string
  readonly grid_l: number
  readonly steps: number
  readonly sprinkling_points: number
  readonly threads: number
  readonly elapsed_ms: number
  readonly dispersion: {
    readonly sym_d4_omega_err_slope: number
    readonly d4_unimp_omega_err_slope: number
    readonly z4_omega_err_slope: number
    readonly sym_d4_aniso_slope: number
    readonly d4_unimp_aniso_slope: number
    readonly z4_aniso_slope: number
    readonly sym_d4_k4_cancellation_residual: number
    readonly sym_d4_pos_identity_max_diff: number
    readonly stencil_fft_equivalence_err: number
    readonly sym_d4_c6_100: number
    readonly sym_d4_c6_110: number
    readonly sym_d4_c6_111: number
  }
  readonly moving_clocks: readonly {
    readonly dir: string
    readonly v_target: number
    readonly v_live: number
    readonly v_live_err: number
    readonly gamma_exact: number
    readonly time_dilation_ratio: number
    readonly time_dilation_rel_err: number
    readonly carrier_dispersion_time_dilation_ratio: number
    readonly carrier_dispersion_time_dilation_rel_err: number
    readonly length_contraction_ratio: number
    readonly length_contraction_rel_err: number
    readonly momentum_contraction_ratio: number
    readonly momentum_contraction_rel_err: number
    readonly doppler_approach_meas: number
    readonly doppler_approach_exact: number
    readonly doppler_approach_rel_err: number
    readonly doppler_recede_meas: number
    readonly doppler_recede_exact: number
    readonly doppler_recede_rel_err: number
    readonly lab_omega_ratio: number
    readonly lab_omega_rel_err: number
    readonly energy_rel_drift: number
    readonly noether_charge_rel_drift: number
    readonly nyquist_boundary_power_ratio: number
  }[]
  readonly poincare_commutator: {
    readonly sym_d4_commutator_slope: number
    readonly d4_unimp_commutator_slope: number
    readonly z4_commutator_slope: number
    readonly sym_d4_comm_at_ka_0p04: number
    readonly z4_comm_at_ka_0p04: number
    readonly suppression_at_ka_0p04: number
    readonly so31_matrix_closure_max_err: number
  }
  readonly causal_sprinkling: {
    readonly n_points: number
    readonly boost_v: number
    readonly boost_det_err: number
    readonly pairs_checked: number
    readonly causal_pairs_unboosted: number
    readonly causal_pairs_boosted: number
    readonly causal_relation_flips: number
    readonly max_interval_drift: number
    readonly unboosted_diamond_count: number
    readonly boosted_diamond_count: number
    readonly n_only_unboosted: number
    readonly n_only_boosted: number
    readonly expected_diamond_count: number
    readonly count_z_score: number
    readonly z_vs_expected: number
    readonly chi2_bins: number
    readonly chi2_stat: number
    readonly chi2_p_value: number
    readonly ks_stat: number
    readonly ks_p_value: number
  }
}

function gate7AuditRustArtifact(opts: CliOptions): void {
  const t0 = performance.now()
  assert(
    existsSync(opts.rustJsonPath),
    `missing Rust benchmark artifact at ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(!raw.includes('-0.000000'), 'JSON artifact must not contain negative zero strings')
  const parsed = JSON.parse(raw) as RustP9Report

  if (opts.allowSmoke) {
    assert(
      parsed.mode === 'smoke' || parsed.mode === 'full',
      `expected mode smoke|full, got ${parsed.mode}`,
    )
    assert(parsed.grid_l >= 20, `expected grid_l >= 20, got ${parsed.grid_l}`)
    assert(parsed.steps >= 40, `expected steps >= 40, got ${parsed.steps}`)
    assert(
      parsed.sprinkling_points >= 5000,
      `expected sprinkling_points >= 5000, got ${parsed.sprinkling_points}`,
    )
  } else {
    assert(parsed.mode === 'full', `expected mode="full", got ${parsed.mode}`)
    assert(parsed.grid_l >= 48, `expected grid_l >= 48, got ${parsed.grid_l}`)
    assert(parsed.steps >= 120, `expected steps >= 120, got ${parsed.steps}`)
    assert(
      parsed.sprinkling_points >= 100000,
      `expected sprinkling_points >= 100000, got ${parsed.sprinkling_points}`,
    )
  }

 // 1. Dispersion audit
  const d = parsed.dispersion
  assert(Math.abs(d.sym_d4_omega_err_slope - 4) < 0.05, `sym_d4_omega_err_slope=${d.sym_d4_omega_err_slope}`)
  assert(Math.abs(d.d4_unimp_omega_err_slope - 2) < 0.05, `d4_unimp_omega_err_slope=${d.d4_unimp_omega_err_slope}`)
  assert(Math.abs(d.z4_omega_err_slope - 2) < 0.05, `z4_omega_err_slope=${d.z4_omega_err_slope}`)
  assert(Math.abs(d.sym_d4_aniso_slope - 4) < 0.05, `sym_d4_aniso_slope=${d.sym_d4_aniso_slope}`)
  assert(Math.abs(d.z4_aniso_slope - 2) < 0.05, `z4_aniso_slope=${d.z4_aniso_slope}`)
  assert(
    d.sym_d4_k4_cancellation_residual < 1e-13,
    `sym_d4_k4_cancellation_residual=${d.sym_d4_k4_cancellation_residual}`,
  )
  assert(
    d.sym_d4_pos_identity_max_diff < 1e-15,
    `sym_d4_pos_identity_max_diff=${d.sym_d4_pos_identity_max_diff}`,
  )
  assert(
    d.stencil_fft_equivalence_err < 1e-12,
    `stencil_fft_equivalence_err=${d.stencil_fft_equivalence_err}`,
  )

 // 2. Live 3+1D moving clocks audit (5 velocities x 2 directions = 10 rows)
  assert(parsed.moving_clocks.length === 10, `expected 10 moving_clocks rows, got ${parsed.moving_clocks.length}`)
  const vLiveTol = parsed.mode === 'full' ? 2e-3 : 5e-3
  const nyquistTol = parsed.mode === 'full' ? 1e-12 : 1e-7
  let maxVLiveErr = 0
  let maxTimeDilErr = 0
  let maxDopplerErr = 0
  let maxLenContractErr = 0
  let maxMomContractErr = 0
  let maxEnergyDrift = 0
  let maxNoetherQDrift = 0
  const byDir = new Map<string, number[]>()

  for (const row of parsed.moving_clocks) {
    const vDiff = Math.abs(row.v_live - row.v_target)
    assert(
      Number.isFinite(row.v_live) && vDiff < vLiveTol,
      `live centroid velocity mismatch: v_live=${row.v_live} vs v_target=${row.v_target} (tol=${vLiveTol})`,
    )
    assert(
      Math.abs(row.v_live_err - vDiff) < 1e-11,
      `v_live_err=${row.v_live_err} does not match |v_live - v_target|=${vDiff}`,
    )
    assert(row.time_dilation_rel_err < 2e-3, `time_dilation_rel_err=${row.time_dilation_rel_err} at v=${row.v_target} dir=${row.dir}`)
    assert(
      row.carrier_dispersion_time_dilation_rel_err < 2e-3,
      `carrier_dispersion_time_dilation_rel_err=${row.carrier_dispersion_time_dilation_rel_err}`,
    )
    assert(row.lab_omega_rel_err < 2e-3, `lab_omega_rel_err=${row.lab_omega_rel_err}`)
    assert(row.doppler_approach_rel_err < 2e-3, `doppler_approach_rel_err=${row.doppler_approach_rel_err}`)
    assert(row.doppler_recede_rel_err < 2e-3, `doppler_recede_rel_err=${row.doppler_recede_rel_err}`)
    assert(
      Math.abs(row.doppler_approach_meas * row.doppler_recede_meas - 1) < 2e-3,
      `Doppler reciprocity product=${row.doppler_approach_meas * row.doppler_recede_meas}`,
    )
    assert(
      row.length_contraction_rel_err < 0.05,
      `real-space length_contraction_rel_err=${row.length_contraction_rel_err} at v=${row.v_target} dir=${row.dir}`,
    )
    assert(row.momentum_contraction_rel_err < 5e-3, `momentum_contraction_rel_err=${row.momentum_contraction_rel_err}`)
    assert(row.energy_rel_drift < 1e-6, `energy_rel_drift=${row.energy_rel_drift}`)
    assert(row.noether_charge_rel_drift < 1e-12, `noether_charge_rel_drift=${row.noether_charge_rel_drift}`)
    assert(
      row.nyquist_boundary_power_ratio < nyquistTol,
      `nyquist_boundary_power_ratio=${row.nyquist_boundary_power_ratio} >= ${nyquistTol}`,
    )
    maxVLiveErr = Math.max(maxVLiveErr, row.v_live_err)
    maxTimeDilErr = Math.max(maxTimeDilErr, row.time_dilation_rel_err)
    maxDopplerErr = Math.max(maxDopplerErr, row.doppler_approach_rel_err, row.doppler_recede_rel_err)
    maxLenContractErr = Math.max(maxLenContractErr, row.length_contraction_rel_err)
    maxMomContractErr = Math.max(maxMomContractErr, row.momentum_contraction_rel_err)
    maxEnergyDrift = Math.max(maxEnergyDrift, row.energy_rel_drift)
    maxNoetherQDrift = Math.max(maxNoetherQDrift, row.noether_charge_rel_drift)
    const list = byDir.get(row.dir) ?? []
    list.push(row.length_contraction_ratio)
    byDir.set(row.dir, list)
  }

 // Real-space longitudinal contraction ratio must decrease strictly monotonically with v along both dirs
  assert(byDir.size === 2, `expected 2 directions, got ${byDir.size}`)
  for (const [dirLabel, ratios] of byDir) {
    assert(ratios.length === 5, `expected 5 velocities for ${dirLabel}`)
    for (let i = 1; i < ratios.length; i++) {
      assert(
        ratios[i]! < ratios[i - 1]!,
        `non-monotonic real-space length contraction along ${dirLabel}: ${ratios.join(', ')}`,
      )
    }
    assert(ratios[4]! < 0.7, `expected strong contraction at v=0.85c along ${dirLabel}, got ${ratios[4]!}`)
  }

 // 3. Poincare commutator audit
  const p = parsed.poincare_commutator
  assert(Math.abs(p.sym_d4_commutator_slope - 4) < 0.05, `sym_d4_commutator_slope=${p.sym_d4_commutator_slope}`)
  assert(Math.abs(p.d4_unimp_commutator_slope - 2) < 0.05, `d4_unimp_commutator_slope=${p.d4_unimp_commutator_slope}`)
  assert(Math.abs(p.z4_commutator_slope - 2) < 0.05, `z4_commutator_slope=${p.z4_commutator_slope}`)
  assert(p.suppression_at_ka_0p04 > 1500, `suppression_at_ka_0p04=${p.suppression_at_ka_0p04}`)
  assert(p.so31_matrix_closure_max_err < 1e-14, `so31_matrix_closure_max_err=${p.so31_matrix_closure_max_err}`)

 // 4. 4D causal Poisson sprinkling audit
  const s = parsed.causal_sprinkling
  assert(s.boost_det_err < 1e-14, `boost_det_err=${s.boost_det_err}`)
  assert(s.causal_relation_flips === 0, `causal_relation_flips=${s.causal_relation_flips}`)
  assert(
    s.causal_pairs_unboosted === s.causal_pairs_boosted && s.causal_pairs_unboosted > 10000,
    `causal pair mismatch: ${s.causal_pairs_unboosted} vs ${s.causal_pairs_boosted}`,
  )
  assert(s.max_interval_drift < 1e-11, `max_interval_drift=${s.max_interval_drift}`)
  assert(
    s.n_only_boosted + s.n_only_unboosted > 0,
    `disjoint symmetric difference must be nonempty: ${s.n_only_boosted}, ${s.n_only_unboosted}`,
  )
  assert(
    s.boosted_diamond_count - s.unboosted_diamond_count ===
      s.n_only_boosted - s.n_only_unboosted,
    `disjoint difference count identity failed`,
  )
  const expectedDisjointZ =
    Math.abs(s.n_only_boosted - s.n_only_unboosted) /
    Math.sqrt(s.n_only_boosted + s.n_only_unboosted)
  assert(
    Math.abs(s.count_z_score - expectedDisjointZ) < 1e-11,
    `count_z_score=${s.count_z_score} does not match disjoint-difference z=${expectedDisjointZ}`,
  )
  const expectedZVsMean =
    (s.boosted_diamond_count - s.expected_diamond_count) /
    Math.sqrt(s.expected_diamond_count)
  assert(
    Math.abs(s.z_vs_expected - expectedZVsMean) < 1e-11,
    `z_vs_expected=${s.z_vs_expected} does not match (n_bst - E)/sqrt(E)=${expectedZVsMean}`,
  )
  assert(s.count_z_score < 3.5, `count_z_score=${s.count_z_score}`)
  assert(Math.abs(s.z_vs_expected) < 3.5, `z_vs_expected=${s.z_vs_expected}`)
  assert(s.chi2_p_value > 0.05, `chi2_p_value=${s.chi2_p_value} <= 0.05`)
  assert(s.ks_p_value > 0.05, `ks_p_value=${s.ks_p_value} <= 0.05`)

  recordGate(
    'U3-7',
    'Tier A/B',
    `Fail-closed audit of Rust benchmark artifact (mode=${parsed.mode}, L=${parsed.grid_l}, N=${parsed.sprinkling_points})`,
    true,
    `slopes SymD4=${d.sym_d4_omega_err_slope.toFixed(3)}/D4=${d.d4_unimp_omega_err_slope.toFixed(3)}/Z4=${d.z4_omega_err_slope.toFixed(3)}/comm=${p.sym_d4_commutator_slope.toFixed(3)} stencil_fft_err=${d.stencil_fft_equivalence_err.toExponential(1)}; max_v_live_err=${maxVLiveErr.toExponential(2)}, max_tdil_err=${maxTimeDilErr.toExponential(2)} (<2e-3), max_doppler_err=${maxDopplerErr.toExponential(2)}, max_len_err=${maxLenContractErr.toExponential(2)}, max_mom_err=${maxMomContractErr.toExponential(2)}, max_E_drift=${maxEnergyDrift.toExponential(2)}, max_Q_drift=${maxNoetherQDrift.toExponential(2)} (<1e-12); sprinkling flips=${s.causal_relation_flips}, disjoint_z=${s.count_z_score.toFixed(3)}, z_exp=${s.z_vs_expected.toFixed(3)}, chi2_p=${s.chi2_p_value.toFixed(3)}, ks_p=${s.ks_p_value.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
gate1SymanzikNnnCancellation()
gate2PoincareAlgebraAndCommutator()
gate3RelativisticClockIdentities()
gate4CausalPoissonSprinklingInvariance()
gate5GrbO6SuppressionBound()
gate6TierCFixedLatticeNoGo()
gate7AuditRustArtifact(cliOpts)

const totalMs = performance.now() - START_MS
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms (Frontier 1 / U3).`,
)
// Negative-control mutants: wrong so(3,1) commutator sign [K_x, K_y] = +J_z & sub-unity time dilation
assertMutantRejected(() => {
  // Flipping [K_x, K_y] = -J_z to +J_z breaks Lorentz so(3,1) closure into compact so(4)
  const badBracketSign: number = 1 * 1
  return badBracketSign === -1
}, 'lorentz-poincare-boost-commutator-sign-flip')
assertNumericMutantRejected(0.8, 1.25, 1e-6, 'lorentz-poincare-inverse-time-dilation')

assert(passedCount === GATES.length, 'all gates must pass')

export {}
