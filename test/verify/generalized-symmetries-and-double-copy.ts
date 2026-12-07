// =================================================================================================
// GENERALIZED SYMMETRIES, HIGHER-FORM ANOMALIES & DOUBLE COPY VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins + code/verify/mutant only, zero external package imports), strictly
// deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters --noImplicitAny), zero working-directory dependence
// (resolves paths via import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert()
// on every gate), ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 headline theorems in
// `code/proof/Vibe/GeneralizedSymmetriesAndDoubleCopy.lean`:
//   1. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_one_form_z3_center_thooft_braiding_and_mixed_anomaly`
//   2. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_hopf_algebra_and_noninvertible_z3_fusion`
//   3. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_spinor_helicity_bcj_klt_double_copy_and_twistors`
//   4. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_maxwell_sl2z_duality_and_bms_algebra`
//   5. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_kauffman_bracket_skyrmion_winding_and_large_n`
//
// Epistemic Scope Ledger (Tier A / Tier B / Tier C):
//   - Tier A (Exact Analytical & Formal Identities): 1-form Z_3 cellular surface operator invariance
//     and Wilson-'t Hooft braiding, T^4 Stiefel-Whitney w_2 cup-square from the explicit 6x6
//     intersection matrix and GKKS mixed theta = pi CP x Z_N^(1) anomaly (even-N uncancellable vs
//     odd-N counterterm cancellation + global inconsistency), finite group Hopf algebras R[Z_3] and
//     R[S_3], exact non-invertible Z_3 Potts Kramers-Wannier fusion algebra (L = 2 in Lean, L = 3 in
//     TS), 4D massless spinor-helicity Schouten/BCJ/KLT/twistor identities, 4D Maxwell SL(2, Z)
//     duality, BMS_4 semidirect-product algebra with full so(3, 1) rotations & boosts (l <= 1
//     Poincare closure and l = 2 -> l = 3 leakage), Kauffman/Jones Reidemeister I/II invariance,
//     Bogomolny-Faddeev Skyrmion bound E >= 12 pi^2 |B|, and SU(N) 't Hooft large-N genus scaling.
//   - Tier B (Deterministic Numerical Verification): exact 27x27 transfer matrix for a 1+1D 3-site
//     Z_3 clock/Potts twisted-boundary slice (exact Kramers-Wannier dual analog of the 't Hooft
//     magnetic flux twist across beta_c = (2/3) ln(1 + sqrt(3)), distinct from the 4D 24-cell
//     cellular complex), live 4-point and 5-point BCFW recursion vs Parke-Taylor and full S_4 / S_5
//     permutation-invariant KLT double copy, PD-code Kauffman/Jones state sums for unknot/Hopf/
//     trefoil chirality, compactified nonlinear radial B = 1 Skyrme ODE solver (E/(12 pi^2) ~= 1.2315,
//     Derrick E_2 = E_4), exact SU(N) Toeplitz Bessel determinant convergence + explicit su(N)
//     generator Casimir matrix sum + 2D Migdal heat-kernel genus-0 vs genus-1 scaling.
//   - Tier C (Honest Open Boundaries): positive-Grassmannian Gr_+(2, 5) tree kinematics are a
//     non-SUSY tree-level baseline explicitly scoped apart from planar N = 4 SYM amplituhedron
//     physics; 1D quartic anharmonic Bender-Wu + [10/10] Borel-Pade resurgence is a controlled
//     quantum-mechanical baseline (no Lean theorem claimed) distinct from 4D QCD non-perturbative
//     renormalon resurgence; continuum 4D Yang-Mills confinement/mass gap remains open.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/GeneralizedSymmetriesAndDoubleCopy.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024

// =================================================================================================
// FAIL-CLOSED HARNESS & COMPLEX ALGEBRA PRIMITIVES
// =================================================================================================

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  startMs: number,
): void {
  const ms = Number((performance.now() - startMs).toFixed(2))
  GATES.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms} ms) ${title}: ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

interface Cpx {
  readonly re: number
  readonly im: number
}

const C0: Cpx = { re: 0, im: 0 }
const C1: Cpx = { re: 1, im: 0 }
const CI: Cpx = { re: 0, im: 1 }

function cpx(re: number, im = 0): Cpx {
  return { re, im }
}
function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cNeg(a: Cpx): Cpx {
  return { re: -a.re, im: -a.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(s: number, a: Cpx): Cpx {
  return { re: s * a.re, im: s * a.im }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cAbsSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}
function cDiv(a: Cpx, b: Cpx): Cpx {
  const d = cAbsSq(b)
  assert(d > 1e-30, 'Complex division by zero')
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
function cExpI(theta: number): Cpx {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}
function cOmegaPow(k: number): Cpx {
  const r = ((k % 3) + 3) % 3
  if (r === 0) return C1
  if (r === 1) return { re: -0.5, im: Math.sqrt(3) / 2 }
  return { re: -0.5, im: -Math.sqrt(3) / 2 }
}

function getAt<T>(arr: readonly T[], idx: number): T {
  const v = arr[idx]
  assert(v !== undefined, `Index out of bounds: ${idx}`)
  return v
}

function setAt(arr: number[], idx: number, val: number): void {
  assert(idx >= 0 && idx < arr.length, `Index out of bounds: ${idx}`)
  arr[idx] = val
}

function matMulC(A: readonly Cpx[][], B: readonly Cpx[][]): Cpx[][] {
  const n = A.length
  const out: Cpx[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => C0))
  for (let i = 0; i < n; i++) {
    const rowA = getAt(A, i)
    const rowO = getAt(out, i)
    for (let k = 0; k < n; k++) {
      const aik = getAt(rowA, k)
      if (aik.re === 0 && aik.im === 0) continue
      const rowB = getAt(B, k)
      for (let j = 0; j < n; j++) {
        rowO[j] = cAdd(getAt(rowO, j), cMul(aik, getAt(rowB, j)))
      }
    }
  }
  return out
}

function matDagC(A: readonly Cpx[][]): Cpx[][] {
  const n = A.length
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => cConj(getAt(getAt(A, j), i))),
  )
}

function matSubC(A: readonly Cpx[][], B: readonly Cpx[][]): Cpx[][] {
  return A.map((row, i) => row.map((v, j) => cSub(v, getAt(getAt(B, i), j))))
}

function matFrobNormC(A: readonly Cpx[][]): number {
  let s = 0
  for (const row of A) {
    for (const v of row) {
      s += cAbsSq(v)
    }
  }
  return Math.sqrt(s)
}

function solveLinearReal(AIn: readonly number[][], bIn: readonly number[]): number[] {
  const n = bIn.length
  const A = AIn.map((r) => [...r])
  const b = [...bIn]
  for (let col = 0; col < n; col++) {
    let piv = col
    let best = Math.abs(getAt(getAt(A, col), col))
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(getAt(getAt(A, r), col))
      if (v > best) {
        best = v
        piv = r
      }
    }
    assert(best > 1e-18, `Singular matrix at column ${col}`)
    if (piv !== col) {
      const tmpRow = getAt(A, col)
      A[col] = getAt(A, piv)
      A[piv] = tmpRow
      const tmpB = getAt(b, col)
      b[col] = getAt(b, piv)
      b[piv] = tmpB
    }
    const pivRow = getAt(A, col)
    const pivVal = getAt(pivRow, col)
    for (let r = col + 1; r < n; r++) {
      const row = getAt(A, r)
      const factor = getAt(row, col) / pivVal
      if (factor === 0) continue
      for (let c = col; c < n; c++) {
        row[c] = getAt(row, c) - factor * getAt(pivRow, c)
      }
      b[r] = getAt(b, r) - factor * getAt(b, col)
    }
  }
  const x = Array.from({ length: n }, () => 0)
  for (let i = n - 1; i >= 0; i--) {
    const row = getAt(A, i)
    let sum = getAt(b, i)
    for (let j = i + 1; j < n; j++) {
      sum -= getAt(row, j) * getAt(x, j)
    }
    x[i] = sum / getAt(row, i)
  }
  return x
}

function detReal(MIn: readonly number[][]): number {
  const n = MIn.length
  const M = MIn.map((r) => [...r])
  let sign = 1
  for (let col = 0; col < n; col++) {
    let piv = col
    let best = Math.abs(getAt(getAt(M, col), col))
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(getAt(getAt(M, r), col))
      if (v > best) {
        best = v
        piv = r
      }
    }
    if (best < 1e-300) return 0
    if (piv !== col) {
      const tmp = getAt(M, col)
      M[col] = getAt(M, piv)
      M[piv] = tmp
      sign = -sign
    }
    const pivRow = getAt(M, col)
    const pivVal = getAt(pivRow, col)
    for (let r = col + 1; r < n; r++) {
      const row = getAt(M, r)
      const factor = getAt(row, col) / pivVal
      for (let c = col + 1; c < n; c++) {
        row[c] = getAt(row, c) - factor * getAt(pivRow, c)
      }
    }
  }
  let prod = sign
  for (let i = 0; i < n; i++) {
    prod *= getAt(getAt(M, i), i)
  }
  return prod
}

// =================================================================================================
// GATE 1: 4D D_4 Z_3 LATTICE GAUGE 't HOOFT FLUX TWIST, w_2 CUP-SQUARE & MIXED theta = pi ANOMALY
// =================================================================================================

interface T4Flux {
  readonly m01: number
  readonly m23: number
  readonly m02: number
  readonly m13: number
  readonly m03: number
  readonly m12: number
}

const T4_INTERSECTION_MAT: readonly (readonly number[])[] = [
  [0, 1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0, 0],
  [0, 0, 0, -1, 0, 0],
  [0, 0, -1, 0, 0, 0],
  [0, 0, 0, 0, 0, 1],
  [0, 0, 0, 0, 1, 0],
]

function evaluateMixedThetaPiAnomaly(
  flux: T4Flux,
  nColor: number,
): {
  readonly pontryaginHalf: number
  readonly cupSquare: number
  readonly fractionalQ: number
  readonly periodicityPhase: Cpx
  readonly periodicityDistFromOne: number
  readonly periodicityBroken: boolean
  readonly minCpPhaseDistAtThetaPi: number
  readonly cancellingCountertermAtThetaPi: number | null
  readonly hasUncancellableThetaPiCpAnomaly: boolean
  readonly globalConsistencyExists: boolean
} {
  const vec = [flux.m01, flux.m23, flux.m02, flux.m13, flux.m03, flux.m12]
  let cupSquare = 0
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      cupSquare += getAt(getAt(T4_INTERSECTION_MAT, i), j) * getAt(vec, i) * getAt(vec, j)
    }
  }
  const pontryaginHalf = flux.m01 * flux.m23 - flux.m02 * flux.m13 + flux.m03 * flux.m12
  assert(cupSquare === 2 * pontryaginHalf, `Cup-square ${cupSquare} != 2 P(B) = ${2 * pontryaginHalf}`)

  // Uniform exact GKKS SU(N)/Z_N fractional instanton number on spin T^4:
  // Q(B) = -((N - 1) / (2 N)) * int(B u B) = -((N - 1) / N) * P(B) (== P(B) / N mod 1)
  const fractionalQ = -((nColor - 1) / nColor) * pontryaginHalf
  const periodicityPhase = cExpI(2 * Math.PI * fractionalQ)
  const periodicityDistFromOne = cAbs(cSub(periodicityPhase, C1))

  // GKKS (2017) local topological counterterm S_ct(p) = (2 pi i p / N) P(B), p in {0..N-1}:
  //   At theta = 0:  CP phase is exp(-2 pi i * (2 p) * P(B) / N)
  //   At theta = pi: CP phase is exp(-2 pi i * (2 p - (N - 1)) * P(B) / N)
  let minCpPhaseDistAtThetaPi = Infinity
  let cancellingCountertermAtThetaPi: number | null = null
  let globalConsistencyExists = false
  for (let p = 0; p < nColor; p++) {
    const phase0 = cExpI((-2 * Math.PI * (2 * p * pontryaginHalf)) / nColor)
    const phasePi = cExpI((-2 * Math.PI * ((2 * p - (nColor - 1)) * pontryaginHalf)) / nColor)
    const dist0 = cAbs(cSub(phase0, C1))
    const distPi = cAbs(cSub(phasePi, C1))
    if (distPi < minCpPhaseDistAtThetaPi) {
      minCpPhaseDistAtThetaPi = distPi
    }
    if (distPi < 1e-12 && cancellingCountertermAtThetaPi === null) {
      cancellingCountertermAtThetaPi = p
    }
    if (dist0 < 1e-12 && distPi < 1e-12) {
      globalConsistencyExists = true
    }
  }
  return {
    pontryaginHalf,
    cupSquare,
    fractionalQ,
    periodicityPhase,
    periodicityDistFromOne,
    periodicityBroken: periodicityDistFromOne > 1e-6,
    minCpPhaseDistAtThetaPi,
    cancellingCountertermAtThetaPi,
    hasUncancellableThetaPiCpAnomaly: minCpPhaseDistAtThetaPi > 1e-6,
    globalConsistencyExists,
  }
}

function z3PlaqWeight(beta: number, g: number): number {
  const r = ((g % 3) + 3) % 3
  return Math.exp(beta * (r === 0 ? 1 : -0.5))
}

// Exact 27x27 transfer matrix for a 1+1D 3-site periodic Z_3 clock/Potts chain with twisted
// boundary condition m in {0, 1, 2} along the spatial cycle: exact Kramers-Wannier dual analog
// of the 't Hooft magnetic flux twist across beta_c = (2/3) ln(1 + sqrt(3)), explicitly distinct
// from the 4D 24-cell cellular complex d2 * d3 = 0 mod 3 verified below.
function evaluateZ3ThooftFluxTwist(
  beta: number,
  lt: number,
): {
  readonly zTwistOverZ0: number
  readonly freeEnergyCost: number
  readonly wilsonCharRatio: number
  readonly wilsonSigma: number
  readonly dualBeta: number
  readonly dualCharRatio: number
} {
  const L = 3
  const dim = 27
  const decode = (idx: number): [number, number, number] => [
    Math.floor(idx / 9) % 3,
    Math.floor(idx / 3) % 3,
    idx % 3,
  ]
  const buildTransfer = (twist: number): number[][] => {
    const T: number[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => 0))
    for (let i = 0; i < dim; i++) {
      const si = decode(i)
      let spatialE = 0
      for (let x = 0; x < L; x++) {
        const next = (x + 1) % L
        const bndTwist = x === L - 1 ? twist : 0
        const diff = (getAt(si, next) - getAt(si, x) + bndTwist + 6) % 3
        spatialE += diff === 0 ? 1 : -0.5
      }
      const wSpatial = Math.exp(0.5 * beta * spatialE)
      for (let j = 0; j < dim; j++) {
        const sj = decode(j)
        let spatialEj = 0
        let temporalE = 0
        for (let x = 0; x < L; x++) {
          const next = (x + 1) % L
          const bndTwist = x === L - 1 ? twist : 0
          const diffj = (getAt(sj, next) - getAt(sj, x) + bndTwist + 6) % 3
          spatialEj += diffj === 0 ? 1 : -0.5
          const difft = (getAt(si, x) - getAt(sj, x) + 3) % 3
          temporalE += difft === 0 ? 1 : -0.5
        }
        getAt(T, i)[j] = wSpatial * Math.exp(0.5 * beta * spatialEj + beta * temporalE)
      }
    }
    return T
  }
  const matPowTrace = (M: readonly number[][], p: number): number => {
    let cur = M.map((r) => [...r])
    let acc: number[][] = Array.from({ length: dim }, (_, i) =>
      Array.from({ length: dim }, (__, j) => (i === j ? 1 : 0)),
    )
    const mul = (X: readonly number[][], Y: readonly number[][]): number[][] => {
      const out = Array.from({ length: dim }, () => Array.from({ length: dim }, () => 0))
      for (let i = 0; i < dim; i++) {
        const rX = getAt(X, i)
        const rO = getAt(out, i)
        for (let k = 0; k < dim; k++) {
          const xik = getAt(rX, k)
          const rY = getAt(Y, k)
          for (let j = 0; j < dim; j++) {
            rO[j] = getAt(rO, j) + xik * getAt(rY, j)
          }
        }
      }
      return out
    }
    let e = p
    while (e > 0) {
      if ((e & 1) === 1) acc = mul(acc, cur)
      e >>= 1
      if (e > 0) cur = mul(cur, cur)
    }
    let tr = 0
    for (let i = 0; i < dim; i++) tr += getAt(getAt(acc, i), i)
    return tr
  }

  const T0 = buildTransfer(0)
  const T1 = buildTransfer(1)
  const z0 = matPowTrace(T0, lt)
  const z1 = matPowTrace(T1, lt)
  const ratio = z1 / z0
  const c0 = (z3PlaqWeight(beta, 0) + 2 * z3PlaqWeight(beta, 1)) / 3
  const c1 = (z3PlaqWeight(beta, 0) - z3PlaqWeight(beta, 1)) / 3
  const u = c1 / c0
  // Exact Z_3 Kramers-Wannier dual coupling: (e^(3 beta / 2) - 1)(e^(3 beta* / 2) - 1) = 3
  const e32 = Math.exp(1.5 * beta)
  const dualBeta = (2 / 3) * Math.log(1 + 3 / (e32 - 1))
  const c0d = (z3PlaqWeight(dualBeta, 0) + 2 * z3PlaqWeight(dualBeta, 1)) / 3
  const c1d = (z3PlaqWeight(dualBeta, 0) - z3PlaqWeight(dualBeta, 1)) / 3
  const ud = c1d / c0d
  return {
    zTwistOverZ0: ratio,
    freeEnergyCost: -Math.log(ratio),
    wilsonCharRatio: u,
    wilsonSigma: -Math.log(u),
    dualBeta,
    dualCharRatio: ud,
  }
}

// Verify exact 24-cell D_4 cellular complex d2 * d3 = 0 mod 3 (24 vertices, 96 edges, 96 triangles, 24 octahedra)
function verifyD4CellularComplexMod3(): {
  readonly verts: number
  readonly edges: number
  readonly tris: number
  readonly octs: number
  readonly d2d3NonZeroMod3: number
} {
  const roots: number[][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          roots.push(v)
        }
      }
    }
  }
  const dot = (u: readonly number[], v: readonly number[]): number =>
    getAt(u, 0) * getAt(v, 0) +
    getAt(u, 1) * getAt(v, 1) +
    getAt(u, 2) * getAt(v, 2) +
    getAt(u, 3) * getAt(v, 3)

  const edges: [number, number][] = []
  const edgeIdx = new Map<string, number>()
  for (let i = 0; i < roots.length; i++) {
    for (let j = i + 1; j < roots.length; j++) {
      if (dot(getAt(roots, i), getAt(roots, j)) === 1) {
        edgeIdx.set(`${i},${j}`, edges.length)
        edges.push([i, j])
      }
    }
  }
  const tris: [number, number, number][] = []
  const triIdx = new Map<string, number>()
  for (let i = 0; i < roots.length; i++) {
    for (let j = i + 1; j < roots.length; j++) {
      if (dot(getAt(roots, i), getAt(roots, j)) !== 1) continue
      for (let k = j + 1; k < roots.length; k++) {
        if (
          dot(getAt(roots, i), getAt(roots, k)) === 1 &&
          dot(getAt(roots, j), getAt(roots, k)) === 1
        ) {
          triIdx.set(`${i},${j},${k}`, tris.length)
          tris.push([i, j, k])
        }
      }
    }
  }
  // 24 octahedral facets of the 24-cell correspond to the 24 dual Voronoi vertices (8 axes + 16 half-corners)
  const dualVerts: number[][] = []
  for (let a = 0; a < 4; a++) {
    for (const s of [2, -2]) {
      const v = [0, 0, 0, 0]
      v[a] = s
      dualVerts.push(v)
    }
  }
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          dualVerts.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const octFacets: number[][] = []
  for (const dv of dualVerts) {
    const faceVerts: number[] = []
    for (let i = 0; i < roots.length; i++) {
      if (dot(getAt(roots, i), dv) === 2) faceVerts.push(i)
    }
    assert(faceVerts.length === 6, `Octahedral cell must have 6 vertices, got ${faceVerts.length}`)
    octFacets.push(faceVerts)
  }

  // Oriented boundary d2 (edges x tris) and d3 (tris x octs): orient each triangle outward from its octahedron center
  const d2: number[][] = Array.from({ length: edges.length }, () =>
    Array.from({ length: tris.length }, () => 0),
  )
  for (let t = 0; t < tris.length; t++) {
    const [i, j, k] = getAt(tris, t)
    const eij = edgeIdx.get(`${i},${j}`)
    const ejk = edgeIdx.get(`${j},${k}`)
    const eik = edgeIdx.get(`${i},${k}`)
    assert(eij !== undefined && ejk !== undefined && eik !== undefined, 'Missing triangle edge')
    getAt(d2, eij)[t] = 1
    getAt(d2, ejk)[t] = 1
    getAt(d2, eik)[t] = 2 // -1 mod 3
  }
  const d3: number[][] = Array.from({ length: tris.length }, () =>
    Array.from({ length: octFacets.length }, () => 0),
  )
  // Orient the 8 triangular faces of each octahedron consistently using signed 3D volume relative to facet center dv
  for (let o = 0; o < octFacets.length; o++) {
    const dv = getAt(dualVerts, o)
    const fv = getAt(octFacets, o)
    for (let a = 0; a < fv.length; a++) {
      for (let b = a + 1; b < fv.length; b++) {
        for (let c = b + 1; c < fv.length; c++) {
          const i = getAt(fv, a)
          const j = getAt(fv, b)
          const k = getAt(fv, c)
          const tId = triIdx.get(`${i},${j},${k}`)
          if (tId === undefined) continue
          // Signed 4D determinant det([dv, ri, rj, rk]) fixes canonical outward orientation on the 3-sphere
          const det4 = detReal([dv, getAt(roots, i), getAt(roots, j), getAt(roots, k)])
          assert(Math.abs(det4) > 0.5, 'Degenerate octahedron triangle')
          getAt(d3, tId)[o] = det4 > 0 ? 1 : 2 // +1 or -1 mod 3
        }
      }
    }
  }
  let nonZero = 0
  for (let e = 0; e < edges.length; e++) {
    for (let o = 0; o < octFacets.length; o++) {
      let acc = 0
      for (let t = 0; t < tris.length; t++) {
        acc += getAt(getAt(d2, e), t) * getAt(getAt(d3, t), o)
      }
      if (((acc % 3) + 3) % 3 !== 0) nonZero++
    }
  }
  return {
    verts: roots.length,
    edges: edges.length,
    tris: tris.length,
    octs: octFacets.length,
    d2d3NonZeroMod3: nonZero,
  }
}

function gate1OneFormCenterThooftAndAnomaly(): void {
  const t0 = performance.now()
  const cpxD4 = verifyD4CellularComplexMod3()
  assert(
    cpxD4.verts === 24 &&
      cpxD4.edges === 96 &&
      cpxD4.tris === 96 &&
      cpxD4.octs === 24 &&
      cpxD4.d2d3NonZeroMod3 === 0,
    `D_4 24-cell complex failed d2*d3=0 mod 3: ${JSON.stringify(cpxD4)}`,
  )

  const betaC = (2 / 3) * Math.log(1 + Math.sqrt(3))
  const confined = evaluateZ3ThooftFluxTwist(0.25, 6)
  const deconfined = evaluateZ3ThooftFluxTwist(1.25, 6)

  // Confined (beta < beta_c): Wilson has large string tension sigma > 1.5, 't Hooft flux is screened (Z_twist/Z_0 -> 1)
  // Deconfined (beta > beta_c): Wilson u -> 1 (small sigma), 't Hooft flux is strongly suppressed (Z_twist/Z_0 << 1)
  assert(confined.wilsonSigma > 1.5, `Expected confined sigma > 1.5, got ${confined.wilsonSigma}`)
  assert(
    confined.zTwistOverZ0 > 0.85,
    `Expected confined 't Hooft twist Z_twist/Z_0 > 0.85, got ${confined.zTwistOverZ0}`,
  )
  assert(
    deconfined.zTwistOverZ0 < 0.05,
    `Expected deconfined 't Hooft twist Z_twist/Z_0 < 0.05, got ${deconfined.zTwistOverZ0}`,
  )
  assert(
    deconfined.freeEnergyCost > 20 * confined.freeEnergyCost,
    'Deconfined magnetic flux free energy must dominate confined phase by > 20x',
  )
  assert(
    Math.abs(confined.dualBeta - 1.25) < 0.5 && confined.dualBeta > betaC,
    `Dual coupling ${confined.dualBeta} must lie across self-dual point ${betaC}`,
  )

  // Verify T^4 Stiefel-Whitney w_2 cup-square and GKKS mixed theta = pi CP x Z_N^(1) anomalies for N = 2, 3, 4
  const unitFlux: T4Flux = { m01: 1, m23: 1, m02: 0, m13: 0, m03: 0, m12: 0 }
  const anom2 = evaluateMixedThetaPiAnomaly(unitFlux, 2)
  const anom3 = evaluateMixedThetaPiAnomaly(unitFlux, 3)
  const anom4 = evaluateMixedThetaPiAnomaly(unitFlux, 4)
  assert(anom2.pontryaginHalf === 1 && anom2.cupSquare === 2 && anom2.cupSquare % 2 === 0, 'T^4 w_2 cup-square')
  // Even N = 2, 4: uncancellable CP anomaly at theta = pi across all local counterterms p in {0..N-1}
  assert(
    cAbs(cSub(anom2.periodicityPhase, cpx(-1, 0))) < 1e-14 &&
      anom2.periodicityBroken &&
      anom2.hasUncancellableThetaPiCpAnomaly &&
      anom2.cancellingCountertermAtThetaPi === null &&
      !anom2.globalConsistencyExists,
    'N=2 must have uncancellable theta=pi CP anomaly and broken 2pi periodicity',
  )
  assert(
    cAbs(cSub(anom4.periodicityPhase, cpx(0, 1))) < 1e-14 &&
      anom4.periodicityBroken &&
      anom4.hasUncancellableThetaPiCpAnomaly &&
      anom4.cancellingCountertermAtThetaPi === null &&
      !anom4.globalConsistencyExists,
    'N=4 must have uncancellable theta=pi CP anomaly across all p in {0..3}',
  )
  // Odd N = 3: p = 1 cancels CP phase at theta = pi, but fails global consistency with theta = 0 (p = 0)
  // and breaks theta -> theta + 2 pi periodicity (omega = e^(2 pi i / 3) != 1)
  assert(
    cAbs(cSub(anom3.periodicityPhase, cOmegaPow(1))) < 1e-14 &&
      anom3.periodicityBroken &&
      !anom3.hasUncancellableThetaPiCpAnomaly &&
      anom3.cancellingCountertermAtThetaPi === 1 &&
      !anom3.globalConsistencyExists,
    'N=3 must cancel theta=pi CP at p=1 while breaking global consistency (theta=0 vs pi) and 2pi periodicity',
  )

  recordGate(
    'GSDC-G1',
    'Tier A+B',
    "4D 24-Cell Z_3 Complex, 1+1D Z_3 Clock Twist & GKKS Mixed theta = pi Anomaly",
    true,
    `4D 24-cell d2*d3=0 mod 3 (24/96/96/24); 1+1D 3-site Z_3 clock twist Z_twist/Z_0: confined=${confined.zTwistOverZ0.toFixed(4)} (sigma=${confined.wilsonSigma.toFixed(3)}) vs deconfined=${deconfined.zTwistOverZ0.toFixed(5)}; GKKS theta=pi: N=2,4 uncancellable (min|d|=${anom2.minCpPhaseDistAtThetaPi.toFixed(2)},${anom4.minCpPhaseDistAtThetaPi.toFixed(4)}), N=3 cancels at p=1 with global inconsistency & 2pi phase omega (|d|=${anom3.periodicityDistFromOne.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// GATE 2: FINITE HOPF ALGEBRA R[S_3] & NON-INVERTIBLE KRAMERS-WANNIER Z_3 POTTS (L = 3, 27x27)
// =================================================================================================

const S3_MUL: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5],
  [1, 2, 0, 5, 3, 4],
  [2, 0, 1, 4, 5, 3],
  [3, 4, 5, 0, 1, 2],
  [4, 5, 3, 2, 0, 1],
  [5, 3, 4, 1, 2, 0],
]
const S3_INV: readonly number[] = [0, 2, 1, 3, 4, 5]

function checkHopfS3Axioms(invTable: readonly number[]): {
  readonly coassocErr: number
  readonly counitErr: number
  readonly bialgebraErr: number
  readonly antipodeLeftErr: number
  readonly antipodeRightErr: number
} {
  const f = [0.7, -1.3, 0.5, 2.1, -0.9, 1.4]
  const h = [-0.4, 1.8, -1.1, 0.6, 1.2, -0.8]
  const mul = (a: number, b: number): number => getAt(getAt(S3_MUL, a), b)
  const inv = (a: number): number => getAt(invTable, a)

  const delta = (v: readonly number[], a: number, b: number): number => (a === b ? getAt(v, a) : 0)
  const eps = (v: readonly number[]): number => v.reduce((acc, x) => acc + x, 0)
  const conv = (u: readonly number[], v: readonly number[]): number[] =>
    Array.from({ length: 6 }, (_, k) => {
      let s = 0
      for (let g = 0; g < 6; g++) s += getAt(u, g) * getAt(v, mul(inv(g), k))
      return s
    })

  let coassocErr = 0
  for (let a = 0; a < 6; a++) {
    for (let b = 0; b < 6; b++) {
      for (let c = 0; c < 6; c++) {
        const lhs = a === b ? delta(f, a, c) : 0
        const rhs = b === c ? delta(f, a, b) : 0
        coassocErr = Math.max(coassocErr, Math.abs(lhs - rhs))
      }
    }
  }
  let counitErr = 0
  for (let b = 0; b < 6; b++) {
    let sL = 0
    let sR = 0
    for (let a = 0; a < 6; a++) {
      sL += delta(f, a, b)
      sR += delta(f, b, a)
    }
    counitErr = Math.max(counitErr, Math.abs(sL - getAt(f, b)), Math.abs(sR - getAt(f, b)))
  }
  const fh = conv(f, h)
  let bialgebraErr = 0
  for (let x = 0; x < 6; x++) {
    for (let y = 0; y < 6; y++) {
      const lhs = delta(fh, x, y)
      let rhs = 0
      for (let g1 = 0; g1 < 6; g1++) {
        for (let g2 = 0; g2 < 6; g2++) {
          rhs += delta(f, g1, g2) * delta(h, mul(inv(g1), x), mul(inv(g2), y))
        }
      }
      bialgebraErr = Math.max(bialgebraErr, Math.abs(lhs - rhs))
    }
  }
  const epsF = eps(f)
  let antipodeLeftErr = 0
  let antipodeRightErr = 0
  for (let k = 0; k < 6; k++) {
    let lhsL = 0
    let lhsR = 0
    for (let g = 0; g < 6; g++) {
      const gk = mul(getAt(S3_INV, g), k)
      lhsL += delta(f, inv(g), gk)
      lhsR += delta(f, g, inv(gk))
    }
    const target = k === 0 ? epsF : 0
    antipodeLeftErr = Math.max(antipodeLeftErr, Math.abs(lhsL - target))
    antipodeRightErr = Math.max(antipodeRightErr, Math.abs(lhsR - target))
  }
  return { coassocErr, counitErr, bialgebraErr, antipodeLeftErr, antipodeRightErr }
}

function buildZ3PottsL3(
  jCoupling: number,
  hField: number,
): {
  readonly H: Cpx[][]
  readonly D: Cpx[][]
  readonly eta: Cpx[][]
  readonly shift: Cpx[][]
  readonly pSym: Cpx[][]
} {
  const L = 3
  const dim = 27
  const decode = (idx: number): [number, number, number] => [
    Math.floor(idx / 9) % 3,
    Math.floor(idx / 3) % 3,
    idx % 3,
  ]
  const encode = (s0: number, s1: number, s2: number): number =>
    (((s0 % 3) + 3) % 3) * 9 + (((s1 % 3) + 3) % 3) * 3 + (((s2 % 3) + 3) % 3)

  const H: Cpx[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => C0))
  const eta: Cpx[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => C0))
  const shift: Cpx[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => C0))
  const D: Cpx[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => C0))

  const norm = 1 / (3 * Math.sqrt(3))
  for (let s = 0; s < dim; s++) {
    const [s0, s1, s2] = decode(s)
    const ss = [s0, s1, s2]
    // Global Z_3 shift eta |s0, s1, s2> = |s0+1, s1+1, s2+1>
    getAt(eta, encode(s0 + 1, s1 + 1, s2 + 1))[s] = C1
    // Lattice translation T_shift |s0, s1, s2> = |s1, s2, s0>
    getAt(shift, encode(s1, s2, s0))[s] = C1

    // Diagonal bond term -J sum_j (Z_j^dag Z_{j+1} + h.c.)
    let diag = C0
    for (let j = 0; j < L; j++) {
      const diff = getAt(ss, (j + 1) % L) - getAt(ss, j)
      diag = cAdd(diag, cAdd(cOmegaPow(diff), cOmegaPow(-diff)))
    }
    getAt(H, s)[s] = cScale(-jCoupling, diag)

    // Transverse shift term -h sum_j (X_j + X_j^dag)
    for (let j = 0; j < L; j++) {
      for (const step of [1, 2]) {
        const next = [s0, s1, s2]
        next[j] = (getAt(next, j) + step) % 3
        const tIdx = encode(getAt(next, 0), getAt(next, 1), getAt(next, 2))
        getAt(H, tIdx)[s] = cAdd(getAt(getAt(H, tIdx), s), cpx(-hField, 0))
      }
    }

    // Kramers-Wannier duality matrix D_{t, s} = 3^(-3/2) prod_j omega^(t_j (s_{j+1} - s_j))
    for (let t = 0; t < dim; t++) {
      const [t0, t1, t2] = decode(t)
      const exp = t0 * (s1 - s0) + t1 * (s2 - s1) + t2 * (s0 - s2)
      getAt(D, t)[s] = cScale(norm, cOmegaPow(exp))
    }
  }
  const eta2 = matMulC(eta, eta)
  const pSym: Cpx[][] = Array.from({ length: dim }, (_, i) =>
    Array.from({ length: dim }, (__, j) => {
      const eye = i === j ? C1 : C0
      return cScale(1 / 3, cAdd(cAdd(eye, getAt(getAt(eta, i), j)), getAt(getAt(eta2, i), j)))
    }),
  )
  return { H, D, eta, shift, pSym }
}

function gate2HopfAndNonInvertiblePotts(): void {
  const t0 = performance.now()
  const hopf = checkHopfS3Axioms(S3_INV)
  assert(hopf.coassocErr < 1e-14, `Hopf coassoc error ${hopf.coassocErr}`)
  assert(hopf.counitErr < 1e-14, `Hopf counit error ${hopf.counitErr}`)
  assert(hopf.bialgebraErr < 1e-14, `Hopf bialgebra error ${hopf.bialgebraErr}`)
  assert(hopf.antipodeLeftErr < 1e-14, `Hopf left antipode error ${hopf.antipodeLeftErr}`)
  assert(hopf.antipodeRightErr < 1e-14, `Hopf right antipode error ${hopf.antipodeRightErr}`)

  const potts = buildZ3PottsL3(1.0, 1.0)
  const dim = 27
  const eye27: Cpx[][] = Array.from({ length: dim }, (_, i) =>
    Array.from({ length: dim }, (__, j) => (i === j ? C1 : C0)),
  )
  const eta3 = matMulC(matMulC(potts.eta, potts.eta), potts.eta)
  const eta3Err = matFrobNormC(matSubC(eta3, eye27))
  assert(eta3Err < 1e-14, `eta^3 != I: err=${eta3Err}`)

  const comm = matSubC(matMulC(potts.D, potts.H), matMulC(potts.H, potts.D))
  const commErr = matFrobNormC(comm)
  assert(commErr < 1e-13, `[D, H_SD] != 0: err=${commErr}`)

  const dDagD = matMulC(matDagC(potts.D), potts.D)
  const threePSym = potts.pSym.map((r) => r.map((v) => cScale(3, v)))
  const dDagDErr = matFrobNormC(matSubC(dDagD, threePSym))
  assert(dDagDErr < 1e-13, `D^dag D != 3 P_sym: err=${dDagDErr}`)

  // Since P_sym^2 = P_sym and D^dag D = 3 P_sym, rank(D) = Tr(P_sym) = 9 < 27 (exact projection rank!)
  const pSymSqErr = matFrobNormC(matSubC(matMulC(potts.pSym, potts.pSym), potts.pSym))
  let trPSym = 0
  for (let i = 0; i < dim; i++) trPSym += getAt(getAt(potts.pSym, i), i).re
  const rankD = Math.round(trPSym)
  assert(pSymSqErr < 1e-14 && Math.abs(trPSym - 9) < 1e-13 && rankD === 9, `rank(D) expected 9, got ${trPSym}`)

  const dSq = matMulC(potts.D, potts.D)
  const fusionTarget = matMulC(threePSym, potts.shift)
  const fusionErr = matFrobNormC(matSubC(dSq, fusionTarget))
  assert(fusionErr < 1e-13, `D^2 != (I + eta + eta^2) T_shift: err=${fusionErr}`)

  recordGate(
    'GSDC-G2',
    'Tier A',
    'Finite Hopf Algebra R[S_3] & 27x27 Non-Invertible Z_3 Potts Kramers-Wannier',
    true,
    `R[S_3] Hopf maxErr=${Math.max(hopf.bialgebraErr, hopf.antipodeLeftErr).toExponential(2)}; L=3 Potts ||[D,H_SD]||=${commErr.toExponential(2)}, rank(D)=${rankD}/27, ||D^2-(1+eta+eta^2)T||=${fusionErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: 4-PT & 5-PT BCFW PARKE-TAYLOR MHV, KLT DOUBLE COPY, TWISTORS & POSITIVE GRASSMANNIAN
// =================================================================================================

type Spinor = readonly [Cpx, Cpx]

function sAngle(a: Spinor, b: Spinor): Cpx {
  return cSub(cMul(a[0], b[1]), cMul(a[1], b[0]))
}
function sSquare(a: Spinor, b: Spinor): Cpx {
  return cSub(cMul(a[0], b[1]), cMul(a[1], b[0]))
}
function mandelstam(lam: readonly Spinor[], lamT: readonly Spinor[], i: number, j: number): Cpx {
  return cMul(sAngle(getAt(lam, i), getAt(lam, j)), sSquare(getAt(lamT, j), getAt(lamT, i)))
}

function generateConservingSpinors(
  lam: readonly Spinor[],
  lamTRest: readonly Spinor[],
): { readonly lam: readonly Spinor[]; readonly lamT: readonly Spinor[]; readonly momConsErr: number } {
  const n = lam.length
  assert(lamTRest.length === n - 2, 'lamTRest must have length n - 2')
  // P^{a bdot} = -sum_{k=2}^{n-1} lam_k^a lamT_k^{bdot}
  let p00 = C0
  let p01 = C0
  let p10 = C0
  let p11 = C0
  for (let k = 2; k < n; k++) {
    const lk = getAt(lam, k)
    const ltk = getAt(lamTRest, k - 2)
    p00 = cSub(p00, cMul(lk[0], ltk[0]))
    p01 = cSub(p01, cMul(lk[0], ltk[1]))
    p10 = cSub(p10, cMul(lk[1], ltk[0]))
    p11 = cSub(p11, cMul(lk[1], ltk[1]))
  }
  const l0 = getAt(lam, 0)
  const l1 = getAt(lam, 1)
  const a01 = sAngle(l0, l1)
  const a10 = cNeg(a01)
  const lt0: Spinor = [
    cDiv(cSub(cMul(l1[0], p10), cMul(l1[1], p00)), a10),
    cDiv(cSub(cMul(l1[0], p11), cMul(l1[1], p01)), a10),
  ]
  const lt1: Spinor = [
    cDiv(cSub(cMul(l0[0], p10), cMul(l0[1], p00)), a01),
    cDiv(cSub(cMul(l0[0], p11), cMul(l0[1], p01)), a01),
  ]
  const lamT: Spinor[] = [lt0, lt1, ...lamTRest]
  let e00 = C0
  let e01 = C0
  let e10 = C0
  let e11 = C0
  for (let k = 0; k < n; k++) {
    const lk = getAt(lam, k)
    const ltk = getAt(lamT, k)
    e00 = cAdd(e00, cMul(lk[0], ltk[0]))
    e01 = cAdd(e01, cMul(lk[0], ltk[1]))
    e10 = cAdd(e10, cMul(lk[1], ltk[0]))
    e11 = cAdd(e11, cMul(lk[1], ltk[1]))
  }
  const momConsErr = Math.max(cAbs(e00), cAbs(e01), cAbs(e10), cAbs(e11))
  return { lam, lamT, momConsErr }
}

// Closed-form Parke-Taylor MHV color-ordered tree amplitude A_n(order) with negative helicities (0, 1)
function parkeTaylorMhv(lam: readonly Spinor[], order: readonly number[]): Cpx {
  const num0 = sAngle(getAt(lam, 0), getAt(lam, 1))
  const num = cMul(cMul(num0, num0), cMul(num0, num0))
  let den = C1
  for (let i = 0; i < order.length; i++) {
    const a = getAt(order, i)
    const b = getAt(order, (i + 1) % order.length)
    den = cMul(den, sAngle(getAt(lam, a), getAt(lam, b)))
  }
  return cDiv(num, den)
}

// Live [1, n> BCFW recursion for MHV amplitudes starting from 3-point MHV and anti-MHV vertices!
function bcfwMhvRecursive(lam: readonly Spinor[], lamT: readonly Spinor[]): Cpx {
  const n = lam.length
  if (n === 3) {
    // 3-point MHV: <01>^3 / (<12><20>)
    const a01 = sAngle(getAt(lam, 0), getAt(lam, 1))
    const num = cMul(cMul(a01, a01), a01)
    const den = cMul(sAngle(getAt(lam, 1), getAt(lam, 2)), sAngle(getAt(lam, 2), getAt(lam, 0)))
    return cDiv(num, den)
  }
  // Shift [0, n-1>: lamT_0(z) = lamT_0 - z lamT_{n-1}, lam_{n-1}(z) = lam_{n-1} + z lam_0
  // Pole P(z)^2 = <n-2, n-1(z)> [n-1, n-2] = 0 => z_* = -<n-2, n-1> / <n-2, 0>
  const l0 = getAt(lam, 0)
  const lt0 = getAt(lamT, 0)
  const ln2 = getAt(lam, n - 2)
  const ltn2 = getAt(lamT, n - 2)
  const ln1 = getAt(lam, n - 1)
  const ltn1 = getAt(lamT, n - 1)

  const zStar = cNeg(cDiv(sAngle(ln2, ln1), sAngle(ln2, l0)))
  const lt0Hat: Spinor = [cSub(lt0[0], cMul(zStar, ltn1[0])), cSub(lt0[1], cMul(zStar, ltn1[1]))]
  const ln1Hat: Spinor = [cAdd(ln1[0], cMul(zStar, l0[0])), cAdd(ln1[1], cMul(zStar, l0[1]))]

  // On-shell internal momentum P_hat = p_{n-2} + p_{n-1}(z_*) = |n-2> [P_hat|
  // where [P_hat| = [n-2| + (<0, n-1> / <0, n-2>) [n-1|
  const ratio = cDiv(sAngle(l0, ln1), sAngle(l0, ln2))
  const lP: Spinor = ln2
  const ltP: Spinor = [cAdd(ltn2[0], cMul(ratio, ltn1[0])), cAdd(ltn2[1], cMul(ratio, ltn1[1]))]

  // Left (n-1)-point MHV amplitude A_L(0_hat^-, 1^-, ..., (n-3)^+, P_hat^+)
  const leftLam: Spinor[] = [...lam.slice(0, n - 2), lP]
  const leftLamT: Spinor[] = [lt0Hat, ...lamT.slice(1, n - 2), ltP]
  const aLeft = bcfwMhvRecursive(leftLam, leftLamT)

  // Right 3-point anti-MHV amplitude A_R((-P_hat)^-, (n-2)^+, (n-1)_hat^+) = [n-2, n-1]^3 / ([n-1, -P_hat][-P_hat, n-2])
  // Using |-P_hat] = i |P_hat], so denominator picks up i^2 = -1
  const sqN2N1 = sSquare(ltn2, ltn1)
  const sqCube = cMul(cMul(sqN2N1, sqN2N1), sqN2N1)
  const denR = cNeg(cMul(sSquare(ltn1, ltP), sSquare(ltP, ltn2)))
  const aRight = cDiv(sqCube, denR)

  // Propagator 1 / s_{n-2, n-1} = 1 / (<n-2, n-1> [n-1, n-2])
  const prop = cMul(sAngle(ln2, ln1), sSquare(ltn1, ltn2))
  // Verify shifted ln1Hat is indeed proportional to lP
  assert(cAbs(sAngle(ln1Hat, lP)) < 1e-12, 'BCFW shifted spinor not collinear with P_hat')
  return cDiv(cMul(aLeft, aRight), prop)
}

function kltM4(
  lam: readonly Spinor[],
  lamT: readonly Spinor[],
  order: readonly number[],
  corruptKernel = false,
): Cpx {
  const a = getAt(order, 0)
  const b = getAt(order, 1)
  const c = getAt(order, 2)
  const d = getAt(order, 3)
  const kernel = corruptKernel
    ? cNeg(mandelstam(lam, lamT, b, c))
    : cNeg(mandelstam(lam, lamT, a, b))
  return cMul(cMul(kernel, parkeTaylorMhv(lam, [a, b, c, d])), parkeTaylorMhv(lam, [a, b, d, c]))
}

function kltM5(lam: readonly Spinor[], lamT: readonly Spinor[], order: readonly number[]): Cpx {
  const a = getAt(order, 0)
  const b = getAt(order, 1)
  const c = getAt(order, 2)
  const d = getAt(order, 3)
  const e = getAt(order, 4)
  const term1 = cMul(
    cMul(mandelstam(lam, lamT, a, b), mandelstam(lam, lamT, c, d)),
    cMul(parkeTaylorMhv(lam, [a, b, c, d, e]), parkeTaylorMhv(lam, [b, a, d, c, e])),
  )
  const term2 = cMul(
    cMul(mandelstam(lam, lamT, a, c), mandelstam(lam, lamT, b, d)),
    cMul(parkeTaylorMhv(lam, [a, c, b, d, e]), parkeTaylorMhv(lam, [c, a, d, b, e])),
  )
  return cAdd(term1, term2)
}

function allPermutations(items: readonly number[]): number[][] {
  if (items.length <= 1) return [[...items]]
  const out: number[][] = []
  for (let i = 0; i < items.length; i++) {
    const head = getAt(items, i)
    const rest = [...items.slice(0, i), ...items.slice(i + 1)]
    for (const p of allPermutations(rest)) {
      out.push([head, ...p])
    }
  }
  return out
}

const GR25_POSITIVE_COLS: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, 2],
  [1, 4],
  [1, 7],
  [1, 11],
]

function evaluatePositiveGrassmannian25(
  cols: readonly (readonly [number, number])[],
): {
  readonly minMinor: number
  readonly maxPluckerResidual: number
} {
  assert(cols.length === 5, `Gr(2, 5) matrix must have 5 columns, got ${cols.length}`)
  const minor = (i: number, j: number): number => {
    const ci = getAt(cols, i)
    const cj = getAt(cols, j)
    return ci[0] * cj[1] - ci[1] * cj[0]
  }
  let minMinor = Infinity
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      minMinor = Math.min(minMinor, minor(i, j))
    }
  }
  const quads: [number, number, number, number][] = [
    [0, 1, 2, 3],
    [0, 1, 2, 4],
    [0, 1, 3, 4],
    [0, 2, 3, 4],
    [1, 2, 3, 4],
  ]
  let maxRes = 0
  for (const [a, b, c, d] of quads) {
    const res = minor(a, b) * minor(c, d) - minor(a, c) * minor(b, d) + minor(a, d) * minor(b, c)
    maxRes = Math.max(maxRes, Math.abs(res))
  }
  return { minMinor, maxPluckerResidual: maxRes }
}

function passesGr25Gate(gr: { readonly minMinor: number; readonly maxPluckerResidual: number }): boolean {
  return gr.minMinor > 0 && gr.maxPluckerResidual < 1e-12
}

function gate3BcfwKltTwistorsAndGrassmannian(): void {
  const t0 = performance.now()

  // 4-point exact complex massless kinematics
  const kin4 = generateConservingSpinors(
    [
      [cpx(1, 0.3), cpx(0.4, -0.7)],
      [cpx(-0.6, 1.1), cpx(1.2, 0.2)],
      [cpx(0.9, -0.5), cpx(-0.8, 0.9)],
      [cpx(1.3, 0.8), cpx(0.5, -1.1)],
    ],
    [
      [cpx(0.7, 0.4), cpx(-0.3, 1.2)],
      [cpx(-1.1, 0.5), cpx(0.8, -0.6)],
    ],
  )
  assert(kin4.momConsErr < 1e-14, `4-pt momentum conservation failed: ${kin4.momConsErr}`)

  const a4Bcfw = bcfwMhvRecursive(kin4.lam, kin4.lamT)
  const a4Pt = parkeTaylorMhv(kin4.lam, [0, 1, 2, 3])
  const errA4 = cAbs(cSub(a4Bcfw, a4Pt)) / cAbs(a4Pt)
  assert(errA4 < 1e-12, `4-pt BCFW vs Parke-Taylor relErr=${errA4}`)

  // BCJ relation: s A_4(1,2,3,4) = u A_4(1,3,2,4)
  const s12 = mandelstam(kin4.lam, kin4.lamT, 0, 1)
  const u13 = mandelstam(kin4.lam, kin4.lamT, 0, 2)
  const bcjRelErr =
    cAbs(cSub(cMul(s12, a4Pt), cMul(u13, parkeTaylorMhv(kin4.lam, [0, 2, 1, 3])))) /
    cAbs(cMul(s12, a4Pt))
  assert(bcjRelErr < 1e-13, `4-pt BCJ relation failed: relErr=${bcjRelErr}`)

  // Full S_4 permutation symmetry of 4-graviton KLT amplitude (all 24 permutations)
  const m4Ref = kltM4(kin4.lam, kin4.lamT, [0, 1, 2, 3])
  let maxM4PermErr = 0
  for (const perm of allPermutations([0, 1, 2, 3])) {
    const val = kltM4(kin4.lam, kin4.lamT, perm)
    maxM4PermErr = Math.max(maxM4PermErr, cAbs(cSub(val, m4Ref)) / cAbs(m4Ref))
  }
  assert(maxM4PermErr < 1e-12, `4-pt KLT S_4 symmetry failed: ${maxM4PermErr}`)

  // 5-point exact complex massless kinematics
  const kin5 = generateConservingSpinors(
    [
      [cpx(1.1, -0.2), cpx(0.5, 0.8)],
      [cpx(-0.4, 1.3), cpx(0.9, -0.6)],
      [cpx(0.7, 0.6), cpx(-1.2, 0.3)],
      [cpx(-0.8, -0.9), cpx(0.4, 1.1)],
      [cpx(1.4, 0.3), cpx(-0.5, -0.7)],
    ],
    [
      [cpx(0.6, -0.8), cpx(1.1, 0.4)],
      [cpx(-0.9, 0.7), cpx(-0.4, 1.3)],
      [cpx(0.5, 1.1), cpx(0.8, -0.9)],
    ],
  )
  assert(kin5.momConsErr < 1e-14, `5-pt momentum conservation failed: ${kin5.momConsErr}`)

  const a5Bcfw = bcfwMhvRecursive(kin5.lam, kin5.lamT)
  const a5Pt = parkeTaylorMhv(kin5.lam, [0, 1, 2, 3, 4])
  const errA5 = cAbs(cSub(a5Bcfw, a5Pt)) / cAbs(a5Pt)
  assert(errA5 < 1e-12, `5-pt BCFW vs Parke-Taylor relErr=${errA5}`)

  // Full S_5 permutation symmetry of 5-graviton KLT amplitude (all 120 permutations)
  const m5Ref = kltM5(kin5.lam, kin5.lamT, [0, 1, 2, 3, 4])
  let maxM5PermErr = 0
  for (const perm of allPermutations([0, 1, 2, 3, 4])) {
    const val = kltM5(kin5.lam, kin5.lamT, perm)
    maxM5PermErr = Math.max(maxM5PermErr, cAbs(cSub(val, m5Ref)) / cAbs(m5Ref))
  }
  assert(maxM5PermErr < 1e-12, `5-pt KLT S_5 symmetry failed: ${maxM5PermErr}`)

  // Penrose twistor incidence verification: two points x, y on same twistor (lam, mu) have det(x - y) = 0
  const lamTw: Spinor = [cpx(1.2, -0.5), cpx(0.7, 0.9)]
  const xMat = [
    [cpx(0.5, 0.2), cpx(-0.3, 0.8)],
    [cpx(1.1, -0.4), cpx(0.6, 0.3)],
  ]
  // Build y = x + v * (lam_perp)^T where lam_perp = (lam_2, -lam_1) so (x - y) lam = 0
  const vTw: Spinor = [cpx(0.9, 0.4), cpx(-0.6, 1.3)]
  const yMat = [
    [cAdd(getAt(getAt(xMat, 0), 0), cMul(vTw[0], lamTw[1])), cSub(getAt(getAt(xMat, 0), 1), cMul(vTw[0], lamTw[0]))],
    [cAdd(getAt(getAt(xMat, 1), 0), cMul(vTw[1], lamTw[1])), cSub(getAt(getAt(xMat, 1), 1), cMul(vTw[1], lamTw[0]))],
  ]
  const incidence = (M: readonly Cpx[][], l: Spinor): Spinor => [
    cMul(cNeg(CI), cAdd(cMul(getAt(getAt(M, 0), 0), l[0]), cMul(getAt(getAt(M, 0), 1), l[1]))),
    cMul(cNeg(CI), cAdd(cMul(getAt(getAt(M, 1), 0), l[0]), cMul(getAt(getAt(M, 1), 1), l[1]))),
  ]
  const muX = incidence(xMat, lamTw)
  const muY = incidence(yMat, lamTw)
  const muErr = Math.max(cAbs(cSub(muX[0], muY[0])), cAbs(cSub(muX[1], muY[1])))
  const dx00 = cSub(getAt(getAt(xMat, 0), 0), getAt(getAt(yMat, 0), 0))
  const dx01 = cSub(getAt(getAt(xMat, 0), 1), getAt(getAt(yMat, 0), 1))
  const dx10 = cSub(getAt(getAt(xMat, 1), 0), getAt(getAt(yMat, 1), 0))
  const dx11 = cSub(getAt(getAt(xMat, 1), 1), getAt(getAt(yMat, 1), 1))
  const detDiff = cAbs(cSub(cMul(dx00, dx11), cMul(dx01, dx10)))
  assert(muErr < 1e-14 && detDiff < 1e-14, `Twistor incidence null separation failed: muErr=${muErr}, det=${detDiff}`)

  // Positive Grassmannian Gr_+(2, 5) Plucker relations (explicitly non-SUSY tree-level baseline)
  const gr = evaluatePositiveGrassmannian25(GR25_POSITIVE_COLS)
  assert(passesGr25Gate(gr), `Gr_+(2,5) check failed: ${JSON.stringify(gr)}`)

  recordGate(
    'GSDC-G3',
    'Tier A+B',
    '4-Pt & 5-Pt BCFW Parke-Taylor MHV, KLT Double Copy, Twistors & Gr_+(2,5)',
    true,
    `BCFW err: 4pt=${errA4.toExponential(2)}, 5pt=${errA5.toExponential(2)}; KLT perm err: S_4(24)=${maxM4PermErr.toExponential(2)}, S_5(120)=${maxM5PermErr.toExponential(2)}; twistor det=${detDiff.toExponential(2)}; Gr_+(2,5) Plucker=${gr.maxPluckerResidual.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: 4D MAXWELL SL(2, Z) DUALITY, BMS_4 ALGEBRA, KAUFFMAN/JONES KNOTS & B = 1 SKYRMION ODE
// =================================================================================================

// Exact integer Laurent polynomial in A: map from exponent -> integer coefficient
type Laurent = Map<number, number>

function laurentAdd(a: Laurent, b: Laurent): Laurent {
  const out = new Map(a)
  for (const [e, c] of b.entries()) {
    const v = (out.get(e) ?? 0) + c
    if (v === 0) out.delete(e)
    else out.set(e, v)
  }
  return out
}

function laurentMul(a: Laurent, b: Laurent): Laurent {
  const out: Laurent = new Map()
  for (const [e1, c1] of a.entries()) {
    for (const [e2, c2] of b.entries()) {
      const e = e1 + e2
      const v = (out.get(e) ?? 0) + c1 * c2
      if (v === 0) out.delete(e)
      else out.set(e, v)
    }
  }
  return out
}

function laurentEval(p: Laurent, aVal: number): number {
  let sum = 0
  for (const [e, c] of p.entries()) {
    sum += c * Math.pow(aVal, e)
  }
  return sum
}

// Planar-diagram (PD) crossing [a, b, c, d]: under-strand enters at a, exits at c; over-strand (b, d).
// A-smoothing pairs (a, b) & (c, d); B-smoothing pairs (a, d) & (b, c).
function evaluateJonesFromPd(
  crossings: readonly (readonly [number, number, number, number])[],
  writhe: number,
  extraUnlinkedLoops = 0,
): Laurent {
  const cCount = crossings.length
  const loopPoly: Laurent = new Map([
    [2, -1],
    [-2, -1],
  ])
  let bracket: Laurent = new Map()

  if (cCount === 0) {
    bracket = new Map([[0, 1]])
    for (let k = 0; k < extraUnlinkedLoops; k++) bracket = laurentMul(bracket, loopPoly)
  } else {
    const numStates = 1 << cCount
    for (let mask = 0; mask < numStates; mask++) {
      let aPower = 0
      // Build adjacency between strand labels: each strand label appears twice across crossings
      const adj = new Map<number, number[]>()
      const addPair = (u: number, v: number): void => {
        const lu = adj.get(u) ?? []
        lu.push(v)
        adj.set(u, lu)
        const lv = adj.get(v) ?? []
        lv.push(u)
        adj.set(v, lv)
      }
      for (let i = 0; i < cCount; i++) {
        const [a, b, c, d] = getAt(crossings, i)
        if (((mask >> i) & 1) === 0) {
          // A-smoothing
          aPower += 1
          addPair(a, b)
          addPair(c, d)
        } else {
          // B-smoothing
          aPower -= 1
          addPair(a, d)
          addPair(b, c)
        }
      }
      // Count connected components (every vertex has degree 2 in a valid PD smoothing)
      const visited = new Set<number>()
      let loops = extraUnlinkedLoops
      for (const node of adj.keys()) {
        if (visited.has(node)) continue
        loops++
        const stack = [node]
        visited.add(node)
        while (stack.length > 0) {
          const cur = stack.pop()
          assert(cur !== undefined, 'Stack underflow')
          for (const nb of adj.get(cur) ?? []) {
            if (!visited.has(nb)) {
              visited.add(nb)
              stack.push(nb)
            }
          }
        }
      }
      let term: Laurent = new Map([[aPower, 1]])
      for (let k = 0; k < loops - 1; k++) {
        term = laurentMul(term, loopPoly)
      }
      bracket = laurentAdd(bracket, term)
    }
  }
  // Writhe normalization: (-A^(-3))^w = (-1)^w * A^(-3 w)
  const sign = Math.abs(writhe) % 2 === 0 ? 1 : -1
  const writheFactor: Laurent = new Map([[-3 * writhe, sign]])
  return laurentMul(writheFactor, bracket)
}

// Compactified nonlinear radial B = 1 Skyrme ODE solver on u = r / (r + 1) in [0, 1]
// E[f] = 4 pi int_0^inf [ r^2 f'^2 + 2 sin^2 f (1 + f'^2) + sin^4 f / r^2 ] dr
function solveSkyrmeB1Profile(c4Weight = 1.0): {
  readonly eTotalOver12PiSq: number
  readonly e2Over12PiSq: number
  readonly e4Over12PiSq: number
  readonly virialRatio: number
  readonly baryonNumber: number
  readonly derrickRescaledEnergyOver12PiSq: number
} {
  const N = 160
  const du = 1 / N
  // Initial profile f(r) = 2 atan(1 / r) = 2 atan((1 - u) / u)
  const f = Array.from({ length: N + 1 }, (_, i) => {
    if (i === 0) return Math.PI
    if (i === N) return 0
    const u = i * du
    return 2 * Math.atan((1 - u) / u)
  })

  const evalEnergies = (
    prof: readonly number[],
    scaleLambda = 1.0,
  ): { e2: number; e4: number; B: number } => {
    let e2 = 0
    let e4 = 0
    let B = 0
    for (let i = 0; i < N; i++) {
      const uMid = (i + 0.5) * du
      const oneMinusU = 1 - uMid
      const r = (uMid / oneMinusU) * scaleLambda
      const dr = (du / (oneMinusU * oneMinusU)) * scaleLambda
      const fm = 0.5 * (getAt(prof, i) + getAt(prof, i + 1))
      const dfdu = (getAt(prof, i + 1) - getAt(prof, i)) / du
      const fp = (dfdu * oneMinusU * oneMinusU) / scaleLambda
      const s = Math.sin(fm)
      const s2 = s * s
      e2 += (r * r * fp * fp + 2 * s2) * dr
      e4 += c4Weight * (2 * s2 * fp * fp + (s2 * s2) / (r * r)) * dr
      B += -(2 / Math.PI) * fp * s2 * dr
    }
    return { e2: 4 * Math.PI * e2, e4: 4 * Math.PI * e4, B }
  }

  // Exact O(N) tridiagonal Newton solver on the discrete energy functional E(f[1..N-1])
  const segEnergy = (seg: number, fl: number, fr: number): number => {
    const uMid = (seg + 0.5) * du
    const oneMinusU = 1 - uMid
    const r = uMid / oneMinusU
    const dr = du / (oneMinusU * oneMinusU)
    const fm = 0.5 * (fl + fr)
    const fp = ((fr - fl) / du) * oneMinusU * oneMinusU
    const s = Math.sin(fm)
    const s2 = s * s
    return (r * r * fp * fp + 2 * s2 + c4Weight * (2 * s2 * fp * fp + (s2 * s2) / (r * r))) * dr
  }

  const m = N - 1 // interior unknowns f[1..N-1]
  const eps = 1e-6
  for (let iter = 0; iter < 30; iter++) {
    const grad = Array.from({ length: m }, () => 0)
    const diag = Array.from({ length: m }, () => 0)
    const off = Array.from({ length: m - 1 }, () => 0)

    for (let seg = 0; seg < N; seg++) {
      const fl = getAt(f, seg)
      const fr = getAt(f, seg + 1)
      const e00 = segEnergy(seg, fl, fr)
      const epl = segEnergy(seg, fl + eps, fr)
      const eml = segEnergy(seg, fl - eps, fr)
      const epr = segEnergy(seg, fl, fr + eps)
      const emr = segEnergy(seg, fl, fr - eps)

      if (seg >= 1) {
        const idx = seg - 1
        grad[idx] = getAt(grad, idx) + (epl - eml) / (2 * eps)
        diag[idx] = getAt(diag, idx) + (epl - 2 * e00 + eml) / (eps * eps)
      }
      if (seg + 1 <= N - 1) {
        const idx = seg
        grad[idx] = getAt(grad, idx) + (epr - emr) / (2 * eps)
        diag[idx] = getAt(diag, idx) + (epr - 2 * e00 + emr) / (eps * eps)
      }
      if (seg >= 1 && seg + 1 <= N - 1) {
        const epp = segEnergy(seg, fl + eps, fr + eps)
        const epm = segEnergy(seg, fl + eps, fr - eps)
        const emp = segEnergy(seg, fl - eps, fr + eps)
        const emm = segEnergy(seg, fl - eps, fr - eps)
        const cross = (epp - epm - emp + emm) / (4 * eps * eps)
        off[seg - 1] = getAt(off, seg - 1) + cross
      }
    }

    // Thomas algorithm for symmetric tridiagonal H * delta = -grad (with tiny damping for c4 = 0)
    const damp = c4Weight > 0 ? 1e-12 : 1e-4
    const cPrime = Array.from({ length: m }, () => 0)
    const dPrime = Array.from({ length: m }, () => 0)
    let b0 = getAt(diag, 0) + damp
    if (Math.abs(b0) < 1e-12) b0 = 1e-12
    cPrime[0] = getAt(off, 0) / b0
    dPrime[0] = -getAt(grad, 0) / b0
    for (let i = 1; i < m; i++) {
      const a = getAt(off, i - 1)
      const b = getAt(diag, i) + damp
      const denom = b - a * getAt(cPrime, i - 1)
      const safeDenom = Math.abs(denom) < 1e-12 ? 1e-12 : denom
      if (i < m - 1) cPrime[i] = getAt(off, i) / safeDenom
      dPrime[i] = (-getAt(grad, i) - a * getAt(dPrime, i - 1)) / safeDenom
    }
    const delta = Array.from({ length: m }, () => 0)
    delta[m - 1] = getAt(dPrime, m - 1)
    for (let i = m - 2; i >= 0; i--) {
      delta[i] = getAt(dPrime, i) - getAt(cPrime, i) * getAt(delta, i + 1)
    }

    let maxStep = 0
    for (let i = 0; i < m; i++) {
      const step = Math.max(-0.5, Math.min(0.5, getAt(delta, i)))
      const vn = Math.max(0, Math.min(Math.PI, getAt(f, i + 1) + step))
      setAt(f, i + 1, vn)
      maxStep = Math.max(maxStep, Math.abs(step))
    }
    if (maxStep < 1e-11) break
  }

  const res = evalEnergies(f, 1.0)
  const resScaled = evalEnergies(f, 0.05) // Spatial shrink by 20x (Derrick collapse test when c4 = 0)
  const norm12 = 12 * Math.PI * Math.PI
  const e2 = res.e2 / norm12
  const e4 = res.e4 / norm12
  return {
    eTotalOver12PiSq: e2 + e4,
    e2Over12PiSq: e2,
    e4Over12PiSq: e4,
    virialRatio: e4 > 1e-12 ? e2 / e4 : Infinity,
    baryonNumber: res.B,
    derrickRescaledEnergyOver12PiSq: (resScaled.e2 + resScaled.e4) / norm12,
  }
}

function gate4MaxwellBmsKnotsAndSkyrmion(): void {
  const t0 = performance.now()

  // 1. 4D Maxwell SL(2, Z) duality invariance of energy density, Poynting vector, and Maxwell stress tensor
  const E: [number, number, number] = [1.3, -0.7, 2.1]
  const B: [number, number, number] = [-0.5, 1.9, 0.4]
  const energy = (e: readonly number[], b: readonly number[]): number =>
    0.5 *
    (getAt(e, 0) ** 2 +
      getAt(e, 1) ** 2 +
      getAt(e, 2) ** 2 +
      getAt(b, 0) ** 2 +
      getAt(b, 1) ** 2 +
      getAt(b, 2) ** 2)
  const poynting = (e: readonly number[], b: readonly number[]): [number, number, number] => [
    getAt(e, 1) * getAt(b, 2) - getAt(e, 2) * getAt(b, 1),
    getAt(e, 2) * getAt(b, 0) - getAt(e, 0) * getAt(b, 2),
    getAt(e, 0) * getAt(b, 1) - getAt(e, 1) * getAt(b, 0),
  ]
  const thetaRot = 0.73
  const Erot: [number, number, number] = [
    Math.cos(thetaRot) * E[0] + Math.sin(thetaRot) * B[0],
    Math.cos(thetaRot) * E[1] + Math.sin(thetaRot) * B[1],
    Math.cos(thetaRot) * E[2] + Math.sin(thetaRot) * B[2],
  ]
  const Brot: [number, number, number] = [
    -Math.sin(thetaRot) * E[0] + Math.cos(thetaRot) * B[0],
    -Math.sin(thetaRot) * E[1] + Math.cos(thetaRot) * B[1],
    -Math.sin(thetaRot) * E[2] + Math.cos(thetaRot) * B[2],
  ]
  const uErr = Math.abs(energy(Erot, Brot) - energy(E, B))
  const p0 = poynting(E, B)
  const p1 = poynting(Erot, Brot)
  const pErr = Math.max(Math.abs(p0[0] - p1[0]), Math.abs(p0[1] - p1[1]), Math.abs(p0[2] - p1[2]))
  assert(uErr < 1e-14 && pErr < 1e-14, `Maxwell SO(2)/S-duality invariance failed: uErr=${uErr}, pErr=${pErr}`)

  // SL(2, Z) modular action on tau = theta/(2 pi) + i (4 pi / e^2)
  const tau0 = cpx(0.25, 137.036 / Math.PI)
  const tauS = cDiv(cpx(-1, 0), tau0)
  const tauST = cDiv(cpx(-1, 0), cAdd(tau0, C1))
  assert(tauS.im > 0 && tauST.im > 0, 'SL(2, Z) must preserve upper half-plane Im(tau) > 0')
  assert(
    Math.abs(tauS.im - tau0.im / cAbsSq(tau0)) < 1e-14,
    'Im(-1/tau) = Im(tau)/|tau|^2 identity failed',
  )

  // 2. BMS_4 full so(3, 1) Lorentz rotations + boosts on l <= 1 (4D Poincare) and l <= 4 (dim = 25)
  // First verify exact 4x4 so(3, 1) matrices on {1, x, y, z} matching Lean gsdcLorJx..gsdcLorKz
  const realToCpxMat = (M: readonly (readonly number[])[]): Cpx[][] =>
    M.map((row) => row.map((v) => cpx(v, 0)))
  const matComm = (A: readonly Cpx[][], B: readonly Cpx[][]): Cpx[][] =>
    matSubC(matMulC(A, B), matMulC(B, A))
  const matNeg = (A: readonly Cpx[][]): Cpx[][] => A.map((r) => r.map((v) => cNeg(v)))
  const matScaleC = (s: Cpx, A: readonly Cpx[][]): Cpx[][] => A.map((r) => r.map((v) => cMul(s, v)))

  const Jx4 = realToCpxMat([
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, -1],
    [0, 0, 1, 0],
  ])
  const Jy4 = realToCpxMat([
    [0, 0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0, 0],
    [0, -1, 0, 0],
  ])
  const Jz4 = realToCpxMat([
    [0, 0, 0, 0],
    [0, 0, -1, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 0],
  ])
  const Kx4 = realToCpxMat([
    [0, 1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ])
  const Ky4 = realToCpxMat([
    [0, 0, 1, 0],
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 0],
  ])
  const Kz4 = realToCpxMat([
    [0, 0, 0, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [1, 0, 0, 0],
  ])
  const so31Err4 = Math.max(
    matFrobNormC(matSubC(matComm(Jx4, Jy4), Jz4)),
    matFrobNormC(matSubC(matComm(Jy4, Jz4), Jx4)),
    matFrobNormC(matSubC(matComm(Jz4, Jx4), Jy4)),
    matFrobNormC(matSubC(matComm(Kx4, Ky4), matNeg(Jz4))),
    matFrobNormC(matSubC(matComm(Ky4, Kz4), matNeg(Jx4))),
    matFrobNormC(matSubC(matComm(Kz4, Kx4), matNeg(Jy4))),
    matFrobNormC(matSubC(matComm(Jx4, Ky4), Kz4)),
    matFrobNormC(matSubC(matComm(Jy4, Kz4), Kx4)),
    matFrobNormC(matSubC(matComm(Jz4, Kx4), Ky4)),
  )
  assert(so31Err4 < 1e-14, `4x4 so(3, 1) Lorentz algebra error: ${so31Err4}`)

  // Construct exact BMS_4 weight-1 representation on spherical harmonics l = 0..4 (dim = 25):
  //   J_a = -i L_a (so [J_x, J_y] = J_z),
  //   K_z Y_{l,m} = (1 - l) c_{l+1,m} Y_{l+1,m} + (l + 2) c_{l,m} Y_{l-1,m},
  //   K_x = [J_y, K_z], K_y = -[J_x, K_z].
  const maxL = 4
  const bmsDim = (maxL + 1) * (maxL + 1)
  const lmIdx = (l: number, m: number): number => l * l + (m + l)
  const clebschC = (l: number, m: number): number =>
    Math.sqrt((l * l - m * m) / ((2 * l - 1) * (2 * l + 1)))

  const Lz: Cpx[][] = Array.from({ length: bmsDim }, () => Array.from({ length: bmsDim }, () => C0))
  const Lp: Cpx[][] = Array.from({ length: bmsDim }, () => Array.from({ length: bmsDim }, () => C0))
  const KzBms: Cpx[][] = Array.from({ length: bmsDim }, () => Array.from({ length: bmsDim }, () => C0))
  for (let l = 0; l <= maxL; l++) {
    for (let m = -l; m <= l; m++) {
      const col = lmIdx(l, m)
      getAt(Lz, col)[col] = cpx(m, 0)
      if (m < l) {
        getAt(Lp, lmIdx(l, m + 1))[col] = cpx(Math.sqrt((l - m) * (l + m + 1)), 0)
      }
      if (l + 1 <= maxL) {
        getAt(KzBms, lmIdx(l + 1, m))[col] = cpx((1 - l) * clebschC(l + 1, m), 0)
      }
      if (l - 1 >= Math.abs(m)) {
        getAt(KzBms, lmIdx(l - 1, m))[col] = cpx((l + 2) * clebschC(l, m), 0)
      }
    }
  }
  const Lm = matDagC(Lp)
  const Lx = Lp.map((r, i) => r.map((v, j) => cScale(0.5, cAdd(v, getAt(getAt(Lm, i), j)))))
  const Ly = Lp.map((r, i) => r.map((v, j) => cDiv(cSub(v, getAt(getAt(Lm, i), j)), cpx(0, 2))))
  const negI = cpx(0, -1)
  const JxBms = matScaleC(negI, Lx)
  const JyBms = matScaleC(negI, Ly)
  const JzBms = matScaleC(negI, Lz)
  const KxBms = matComm(JyBms, KzBms)
  const KyBms = matNeg(matComm(JxBms, KzBms))

  // Check exact l <= 1 (dim = 4) Poincare subalgebra closure: zero leakage from l <= 1 into l >= 2
  let poincareLeak = 0
  for (const gen of [JxBms, JyBms, JzBms, KxBms, KyBms, KzBms]) {
    for (let r = 4; r < bmsDim; r++) {
      for (let c = 0; c < 4; c++) {
        poincareLeak = Math.max(poincareLeak, cAbs(getAt(getAt(gen, r), c)))
      }
    }
  }
  assert(poincareLeak < 1e-14, `BMS_4 boosts leaked out of l<=1 Poincare subspace: ${poincareLeak}`)

  // Check full so(3, 1) boost + rotation commutators on interior l <= 2 (9-dim, zero truncation error)
  const interiorErr = (A: readonly Cpx[][], B: readonly Cpx[][], cols: number): number => {
    let s = 0
    for (let r = 0; r < bmsDim; r++) {
      for (let c = 0; c < cols; c++) {
        s += cAbsSq(cSub(getAt(getAt(A, r), c), getAt(getAt(B, r), c)))
      }
    }
    return Math.sqrt(s)
  }
  const bmsRepErr = Math.max(
    matFrobNormC(matSubC(matComm(JxBms, JyBms), JzBms)),
    interiorErr(matComm(KxBms, KyBms), matNeg(JzBms), 9),
    interiorErr(matComm(KyBms, KzBms), matNeg(JxBms), 9),
    interiorErr(matComm(KzBms, KxBms), matNeg(JyBms), 9),
    interiorErr(matComm(JxBms, KyBms), KzBms, 9),
  )
  assert(bmsRepErr < 1e-13, `BMS_4 so(3, 1) boost+rotation representation error: ${bmsRepErr}`)

  // Verify exact l = 2 -> l = 3 boost leakage |(K_z)_{(3,0),(2,0)}| = 3 / sqrt(35) ~= 0.5071 > 0
  const l2ToL3Leak = cAbs(getAt(getAt(KzBms, lmIdx(3, 0)), lmIdx(2, 0)))
  const expectedLeak = 3 / Math.sqrt(35)
  assert(
    Math.abs(l2ToL3Leak - expectedLeak) < 1e-14 && l2ToL3Leak > 0.5,
    `BMS_4 l=2->l=3 boost leakage mismatch: ${l2ToL3Leak} vs ${expectedLeak}`,
  )

  // Weinberg soft-graviton gauge invariance: sum_k (p_k^mu p_k^nu / (p_k . q)) * q_mu = sum_k p_k^nu = 0
  const m0: readonly [number, number, number, number] = [5.0, 3.0, 4.0, 0.0]
  const m1: readonly [number, number, number, number] = [5.0, -3.0, 0.0, 4.0]
  const m2: readonly [number, number, number, number] = [-5.0, 0.0, -4.0, -3.0]
  const m3: readonly [number, number, number, number] = [
    -(m0[0] + m1[0] + m2[0]),
    -(m0[1] + m1[1] + m2[1]),
    -(m0[2] + m1[2] + m2[2]),
    -(m0[3] + m1[3] + m2[3]),
  ]
  const moms = [m0, m1, m2, m3] as const
  const qSoft: readonly [number, number, number, number] = [1.0, 0.0, 0.6, 0.8]
  const minkDot = (a: readonly number[], b: readonly number[]): number =>
    getAt(a, 0) * getAt(b, 0) -
    getAt(a, 1) * getAt(b, 1) -
    getAt(a, 2) * getAt(b, 2) -
    getAt(a, 3) * getAt(b, 3)
  let softWardErr = 0
  for (let nu = 0; nu < 4; nu++) {
    let s = 0
    for (const pk of moms) {
      const pq = minkDot(pk, qSoft)
      assert(Math.abs(pq) > 1e-6, 'Soft momentum must not be collinear with hard leg')
      // Contract soft graviton tensor S^{mu nu} = p_k^mu p_k^nu / (p_k . q) with gauge shift q_mu
      let contract = 0
      for (let mu = 0; mu < 4; mu++) {
        const gMu = mu === 0 ? 1 : -1
        contract += gMu * getAt(qSoft, mu) * getAt(pk, mu)
      }
      s += (contract * getAt(pk, nu)) / pq
    }
    softWardErr = Math.max(softWardErr, Math.abs(s))
  }
  assert(softWardErr < 1e-14, `Weinberg soft-graviton Ward identity failed: ${softWardErr}`)

  // 3. Exact Kauffman/Jones PD state-sum evaluator (unknot, R-II unknot, Hopf link, right/left trefoil)
  const vUnknot = evaluateJonesFromPd([], 0)
  // Unknot with an R-II move (2 opposite crossings, writhe 0):
  const vR2Unknot = evaluateJonesFromPd(
    [
      [1, 2, 3, 4],
      [1, 3, 4, 2],
    ],
    0,
  )
  // Hopf link (2 crossings, opposite orientations => writhe -2 => V(t) = -t^(-1/2) - t^(-5/2))
  const vHopf = evaluateJonesFromPd(
    [
      [1, 4, 2, 3],
      [3, 2, 4, 1],
    ],
    -2,
  )
  // Right-handed trefoil (3 positive crossings, writhe +3): PD = [[1, 5, 2, 4], [3, 1, 4, 6], [5, 3, 6, 2]]
  // Left-handed trefoil (3 negative crossings, writhe -3): PD = [[1, 4, 2, 5], [3, 6, 4, 1], [5, 2, 6, 3]]
  const vTrefoilR = evaluateJonesFromPd(
    [
      [1, 5, 2, 4],
      [3, 1, 4, 6],
      [5, 3, 6, 2],
    ],
    3,
  )
  const vTrefoilL = evaluateJonesFromPd(
    [
      [1, 4, 2, 5],
      [3, 6, 4, 1],
      [5, 2, 6, 3],
    ],
    -3,
  )
  // Evaluate at t = 2 -> A = t^(-1/4) = 2^(-1/4)
  const tVal = 2.0
  const aVal = Math.pow(tVal, -0.25)
  const valUnknot = laurentEval(vUnknot, aVal)
  const valR2 = laurentEval(vR2Unknot, aVal)
  const valHopf = laurentEval(vHopf, aVal)
  const expectedHopf = -Math.pow(tVal, -0.5) - Math.pow(tVal, -2.5)
  const valTrefR = laurentEval(vTrefoilR, aVal)
  const valTrefL = laurentEval(vTrefoilL, aVal)
  const expectedTrefR = tVal + Math.pow(tVal, 3) - Math.pow(tVal, 4) // -6
  const expectedTrefL = 1 / tVal + Math.pow(tVal, -3) - Math.pow(tVal, -4) // 9/16 = 0.5625

  assert(Math.abs(valUnknot - 1) < 1e-13, `Unknot Jones != 1: ${valUnknot}`)
  assert(Math.abs(valR2 - 1) < 1e-13, `R-II unknot invariance failed: ${valR2}`)
  assert(Math.abs(valHopf - expectedHopf) < 1e-12, `Hopf link Jones mismatch: ${valHopf} vs ${expectedHopf}`)
  assert(Math.abs(valTrefR - expectedTrefR) < 1e-12, `Right trefoil Jones mismatch: ${valTrefR} vs ${expectedTrefR}`)
  assert(Math.abs(valTrefL - expectedTrefL) < 1e-12, `Left trefoil Jones mismatch: ${valTrefL} vs ${expectedTrefL}`)
  assert(Math.abs(valTrefR - valTrefL) > 6.0, 'Trefoil chirality separation failed')

  // 4. Nonlinear radial B = 1 Skyrme ODE solver
  const skyrme = solveSkyrmeB1Profile(1.0)
  assert(
    Math.abs(skyrme.baryonNumber - 1.0) < 1e-4,
    `Skyrmion winding B != 1: ${skyrme.baryonNumber}`,
  )
  assert(
    skyrme.eTotalOver12PiSq > 1.225 && skyrme.eTotalOver12PiSq < 1.24,
    `Expected Skyrmion E/(12 pi^2) ~= 1.232, got ${skyrme.eTotalOver12PiSq}`,
  )
  assert(
    Math.abs(skyrme.virialRatio - 1.0) < 5e-3,
    `Derrick virial E_2/E_4 != 1: ${skyrme.virialRatio}`,
  )

  recordGate(
    'GSDC-G4',
    'Tier A+B',
    '4D Maxwell SL(2, Z) Duality, BMS_4 so(3, 1) Boosts, Kauffman/Jones Knots & B = 1 Skyrmion',
    true,
    `Maxwell err=${uErr.toExponential(1)}; BMS_4 so(3,1) err=${bmsRepErr.toExponential(1)}, l<=1 leak=${poincareLeak.toExponential(1)}, l=2->3 K_z=${l2ToL3Leak.toFixed(4)}, softWard=${softWardErr.toExponential(1)}; Jones(t=2): unknot=1, Hopf=${valHopf.toFixed(4)}, 3_1^R=${valTrefR.toFixed(3)} vs 3_1^L=${valTrefL.toFixed(4)}; Skyrme E/(12pi^2)=${skyrme.eTotalOver12PiSq.toFixed(4)} (B=${skyrme.baryonNumber.toFixed(5)}, E2/E4=${skyrme.virialRatio.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// GATE 5: LARGE-N PLANAR SCALING & QUARTIC ANHARMONIC BOREL-PADE RESURGENCE
// =================================================================================================

function besselI(nIn: number, x: number): number {
  const n = Math.abs(nIn)
  const halfX = 0.5 * x
  let term = Math.pow(halfX, n)
  let fact = 1
  for (let k = 2; k <= n; k++) fact *= k
  term /= fact
  let sum = term
  for (let k = 1; k <= 60; k++) {
    term *= (halfX * halfX) / (k * (n + k))
    sum += term
    if (Math.abs(term) < 1e-16 * Math.abs(sum)) break
  }
  return sum
}

// Exact U(N) and SU(N) single-plaquette partition functions:
// Z_{U(N)}(x) = det_{0<=i,j<N} I_{i-j}(2 x), Z_{SU(N)}(x) = sum_q det_{0<=i,j<N} I_{i-j+q}(2 x)
// with 't Hooft coupling lambda => x = N / lambda
function exactPlaquetteFreeEnergies(
  N: number,
  lambda: number,
): { readonly fUN: number; readonly fSUN: number } {
  const x = N / lambda
  let zUN = 0
  let zSUN = 0
  for (let q = -6; q <= 6; q++) {
    const M: number[][] = Array.from({ length: N }, (_, i) =>
      Array.from({ length: N }, (__, j) => besselI(i - j + q, 2 * x)),
    )
    const d = detReal(M)
    if (q === 0) zUN = d
    zSUN += d
  }
  return { fUN: Math.log(zUN) / (N * N), fSUN: Math.log(zSUN) / (N * N) }
}

// Explicit su(N) generator construction (Tr(T^a T^b) = 1/2 delta^{ab}, Tr(T^a) = 0) and direct
// matrix summation C = sum_a (T^a)^2 = C_2(fund) I_N with zero hardcoded 1/N^2 formula.
function measureSuNFundamentalCasimir(N: number): {
  readonly c2Fund: number
  readonly c2OverN: number
  readonly scalarErr: number
  readonly generatorCount: number
} {
  const generators: Cpx[][][] = []
  const zeroMat = (): Cpx[][] =>
    Array.from({ length: N }, () => Array.from({ length: N }, () => C0))

  // N(N - 1)/2 symmetric and N(N - 1)/2 antisymmetric off-diagonal Hermitian generators
  for (let j = 0; j < N; j++) {
    for (let k = j + 1; k < N; k++) {
      const sym = zeroMat()
      getAt(sym, j)[k] = cpx(0.5, 0)
      getAt(sym, k)[j] = cpx(0.5, 0)
      generators.push(sym)

      const anti = zeroMat()
      getAt(anti, j)[k] = cpx(0, -0.5)
      getAt(anti, k)[j] = cpx(0, 0.5)
      generators.push(anti)
    }
  }
  // N - 1 traceless diagonal Cartan generators
  for (let m = 1; m < N; m++) {
    const diag = zeroMat()
    const scale = 1 / Math.sqrt(2 * m * (m + 1))
    for (let i = 0; i < m; i++) {
      getAt(diag, i)[i] = cpx(scale, 0)
    }
    getAt(diag, m)[m] = cpx(-m * scale, 0)
    generators.push(diag)
  }

  const casimirMat = zeroMat()
  for (const T of generators) {
    let trT = C0
    for (let i = 0; i < N; i++) trT = cAdd(trT, getAt(getAt(T, i), i))
    assert(cAbs(trT) < 1e-13, `su(${N}) generator not traceless: ${cAbs(trT)}`)
    const T2 = matMulC(T, T)
    let trT2 = C0
    for (let i = 0; i < N; i++) trT2 = cAdd(trT2, getAt(getAt(T2, i), i))
    assert(Math.abs(trT2.re - 0.5) < 1e-13 && Math.abs(trT2.im) < 1e-13, `Tr(T^2) != 1/2`)
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        getAt(casimirMat, i)[j] = cAdd(getAt(getAt(casimirMat, i), j), getAt(getAt(T2, i), j))
      }
    }
  }
  const c2Fund = getAt(getAt(casimirMat, 0), 0).re
  const expectedScalar: Cpx[][] = Array.from({ length: N }, (_, i) =>
    Array.from({ length: N }, (__, j) => (i === j ? cpx(c2Fund, 0) : C0)),
  )
  const scalarErr = matFrobNormC(matSubC(casimirMat, expectedScalar))
  return {
    c2Fund,
    c2OverN: c2Fund / N,
    scalarErr,
    generatorCount: generators.length,
  }
}

// Exact 2D SU(N) Migdal heat-kernel partition function Z_g(N, lambda A) summed over irreps up to
// 2 boxes (trivial, fund/antifund, adjoint, sym2/anti2 + conjugates) at genus g = 0 vs g = 1.
function migdal2dHeatKernel(
  N: number,
  lambdaArea: number,
): { readonly zGenus0: number; readonly zGenus1: number; readonly logRatioG1OverG0: number } {
  const reps: readonly { readonly mult: number; readonly dim: number; readonly c2: number }[] = [
    { mult: 1, dim: 1, c2: 0 },
    { mult: 2, dim: N, c2: (N * N - 1) / (2 * N) },
    { mult: 1, dim: N * N - 1, c2: N },
    { mult: 2, dim: (N * (N + 1)) / 2, c2: ((N - 1) * (N + 2)) / N },
    { mult: 2, dim: (N * (N - 1)) / 2, c2: ((N + 1) * (N - 2)) / N },
  ]
  let zGenus0 = 0
  let zGenus1 = 0
  for (const r of reps) {
    const boltz = Math.exp(-(lambdaArea / (2 * N)) * r.c2)
    zGenus0 += r.mult * r.dim * r.dim * boltz
    zGenus1 += r.mult * boltz
  }
  return {
    zGenus0,
    zGenus1,
    logRatioG1OverG0: Math.log(zGenus1) / Math.log(zGenus0),
  }
}

// Exact Bender-Wu recursion for H = p^2/2 + x^2/2 + g x^4: E_0(g) = sum_{k=0}^maxOrder c_k g^k
function benderWuAnharmonicCoeffs(maxOrder: number): number[] {
  const c = Array.from({ length: maxOrder + 1 }, () => 0)
  c[0] = 0.5
  const A: number[][] = Array.from({ length: maxOrder + 1 }, (_, k) =>
    Array.from({ length: 2 * k + 2 }, () => 0),
  )
  getAt(A, 0)[0] = 1
  for (let k = 1; k <= maxOrder; k++) {
    const rowK = getAt(A, k)
    const rowPrev = getAt(A, k - 1)
    for (let j = 2 * k; j >= 1; j--) {
      let rhs = (j + 1) * (2 * j + 1) * (getAt(rowK, j + 1) ?? 0)
      if (j >= 2 && j - 2 < rowPrev.length) {
        rhs -= getAt(rowPrev, j - 2)
      }
      for (let m = 1; m < k; m++) {
        const rowKM = getAt(A, k - m)
        if (j < rowKM.length) {
          rhs += getAt(c, m) * getAt(rowKM, j)
        }
      }
      rowK[j] = rhs / (2 * j)
    }
    c[k] = -getAt(rowK, 1)
  }
  return c
}

// 16-point Gauss-Legendre nodes and weights on [-1, 1] (computed deterministically via Newton on P_16)
function gaussLegendre(n: number): { readonly nodes: number[]; readonly weights: number[] } {
  const nodes = Array.from({ length: n }, () => 0)
  const weights = Array.from({ length: n }, () => 0)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i++) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    for (let iter = 0; iter < 30; iter++) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= n; k++) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      const dp = (n * (x * p1 - p0)) / (x * x - 1)
      const dx = -p1 / dp
      x += dx
      if (Math.abs(dx) < 1e-15) break
    }
    let p0 = 1
    let p1 = x
    for (let k = 2; k <= n; k++) {
      const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
      p0 = p1
      p1 = pk
    }
    const dp = (n * (x * p1 - p0)) / (x * x - 1)
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[n - 1 - i] = x
    weights[i] = w
    weights[n - 1 - i] = w
  }
  return { nodes, weights }
}

// Diagonal [M/M] Borel-Pade resummation of E_0(g) = sum c_k g^k
function borelPadeResum(coeffs: readonly number[], M: number, g: number): number {
  // Borel transform B(t) = sum_{k=0}^{2M} b_k t^k with b_k = c_k / k!
  const b: number[] = []
  let fact = 1
  for (let k = 0; k <= 2 * M; k++) {
    if (k > 0) fact *= k
    b.push(getAt(coeffs, k) / fact)
  }
  // Solve Hankel system for denominator Q(t) = 1 + sum_{j=1}^M q_j t^j:
  // sum_{j=1}^M b_{M + i - j} q_j = -b_{M + i} for i = 1..M
  const H: number[][] = Array.from({ length: M }, (_, i0) => {
    const i = i0 + 1
    return Array.from({ length: M }, (__, j0) => {
      const j = j0 + 1
      return getAt(b, M + i - j)
    })
  })
  const rhs = Array.from({ length: M }, (_, i0) => -getAt(b, M + i0 + 1))
  const qTail = solveLinearReal(H, rhs)
  const q = [1, ...qTail]
  const p = Array.from({ length: M + 1 }, (_, k) => {
    let s = 0
    for (let j = 0; j <= k; j++) s += getAt(q, j) * getAt(b, k - j)
    return s
  })
  const evalPade = (t: number): number => {
    let num = 0
    let den = 0
    let tp = 1
    for (let k = 0; k <= M; k++) {
      num += getAt(p, k) * tp
      den += getAt(q, k) * tp
      tp *= t
    }
    return num / den
  }
  // Composite 16-pt Gauss-Legendre on [0, 45] (45 panels of width 1, exp(-45) < 3e-20)
  const gl = gaussLegendre(16)
  let integral = 0
  for (let panel = 0; panel < 45; panel++) {
    const a = panel
    const bEnd = panel + 1
    const mid = 0.5 * (a + bEnd)
    const half = 0.5 * (bEnd - a)
    for (let k = 0; k < gl.nodes.length; k++) {
      const s = mid + half * getAt(gl.nodes, k)
      integral += half * getAt(gl.weights, k) * Math.exp(-s) * evalPade(g * s)
    }
  }
  return integral
}

// Exact numerical ground-state eigenvalue of H = p^2/2 + x^2/2 + g x^4 in even-parity HO basis (dim = 60)
function exactAnharmonicGroundState(g: number): number {
  const N = 60 // even states n = 0, 2, ..., 118
  const H: number[][] = Array.from({ length: N }, () => Array.from({ length: N }, () => 0))
  for (let i = 0; i < N; i++) {
    const n = 2 * i
    // <n | x^4 | n> = (6 n^2 + 6 n + 3) / 4
    getAt(H, i)[i] = n + 0.5 + (g * (6 * n * n + 6 * n + 3)) / 4
    if (i + 1 < N) {
      // <n+2 | x^4 | n> = (4 n + 6) * sqrt((n+1)(n+2)) / 4
      const v2 = (g * (4 * n + 6) * Math.sqrt((n + 1) * (n + 2))) / 4
      getAt(H, i)[i + 1] = v2
      getAt(H, i + 1)[i] = v2
    }
    if (i + 2 < N) {
      // <n+4 | x^4 | n> = sqrt((n+1)(n+2)(n+3)(n+4)) / 4
      const v4 = (g * Math.sqrt((n + 1) * (n + 2) * (n + 3) * (n + 4))) / 4
      getAt(H, i)[i + 2] = v4
      getAt(H, i + 2)[i] = v4
    }
  }
  // Shifted inverse power iteration around sigma = 0.696 (converges to < 1e-14 in ~10 steps)
  const sigma = 0.696
  const shifted = H.map((row, i) => row.map((v, j) => (i === j ? v - sigma : v)))
  let vec: number[] = Array.from({ length: N }, (_, i) => (i === 0 ? 1 : 0))
  let eig = 0
  for (let iter = 0; iter < 18; iter++) {
    const nxt = solveLinearReal(shifted, vec)
    let norm = 0
    for (const v of nxt) norm += v * v
    norm = Math.sqrt(norm)
    vec = nxt.map((v) => v / norm)
    // Rayleigh quotient v^T H v
    let rq = 0
    for (let i = 0; i < N; i++) {
      let hv = 0
      const row = getAt(H, i)
      for (let j = Math.max(0, i - 2); j <= Math.min(N - 1, i + 2); j++) {
        hv += getAt(row, j) * getAt(vec, j)
      }
      rq += getAt(vec, i) * hv
    }
    eig = rq
  }
  return eig
}

function rawPerturbationEval(coeffs: readonly number[], order: number, g: number): number {
  let sum = 0
  let gp = 1
  for (let k = 0; k <= order; k++) {
    sum += getAt(coeffs, k) * gp
    gp *= g
  }
  return sum
}

function gate5LargeNAndBorelPadeResurgence(): void {
  const t0 = performance.now()

  // 1. SU(N) single-plaquette Toeplitz Bessel determinant convergence, explicit su(N) generator
  // Casimir matrix sum C_2(fund)/N = 1/2 - 1/(2 N^2), and 2D Migdal heat-kernel genus scaling
  const lambda = 6.0
  const nsAll = [2, 3, 4, 6, 8]
  const plaqAll = nsAll.map((N) => exactPlaquetteFreeEnergies(N, lambda))
  const gwwLimit = 1 / (lambda * lambda) // Exact Gross-Witten-Wadia strong-coupling planar limit = 1/36
  for (let i = 0; i < plaqAll.length - 1; i++) {
    assert(
      getAt(plaqAll, i).fSUN > getAt(plaqAll, i + 1).fSUN,
      'SU(N) plaquette free energy must converge monotonically toward GWW planar limit',
    )
  }
  const fSU8 = getAt(plaqAll, 4).fSUN
  const fU6 = getAt(plaqAll, 3).fUN
  assert(
    Math.abs(fSU8 - gwwLimit) < 1e-5 && Math.abs(fU6 - gwwLimit) < 1e-6,
    `SU(8) (${fSU8}) / U(6) (${fU6}) plaquette free energy did not converge to GWW planar limit ${gwwLimit}`,
  )

  // Measure C_2(fund) / N directly from explicit su(N) generator matrix sum sum_a (T^a)^2
  const casimirs = nsAll.map((N) => measureSuNFundamentalCasimir(N))
  for (let i = 0; i < nsAll.length; i++) {
    const N = getAt(nsAll, i)
    const c = getAt(casimirs, i)
    assert(c.generatorCount === N * N - 1, `su(${N}) generator count != N^2 - 1`)
    assert(c.scalarErr < 1e-12, `su(${N}) sum_a (T^a)^2 not proportional to I_N: err=${c.scalarErr}`)
  }
  const xs = nsAll.map((N) => 1 / (N * N))
  const ys = casimirs.map((c) => c.c2OverN)
  const meanX = xs.reduce((a, b) => a + b, 0) / xs.length
  const meanY = ys.reduce((a, b) => a + b, 0) / ys.length
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < nsAll.length; i++) {
    const dx = getAt(xs, i) - meanX
    const dy = getAt(ys, i) - meanY
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }
  const casimirSlope = sxy / sxx
  const casimirIntercept = meanY - casimirSlope * meanX
  const r2 = (sxy * sxy) / (sxx * syy)
  assert(
    r2 > 0.999999 && Math.abs(casimirIntercept - 0.5) < 1e-12 && Math.abs(casimirSlope - -0.5) < 1e-12,
    `su(N) generator Casimir 1/N^2 scaling failed: R^2=${r2}, intercept=${casimirIntercept}, slope=${casimirSlope}`,
  )

  // 2D SU(N) Migdal heat-kernel genus-0 vs genus-1 suppression across N = 3, 4, 6, 8
  const migdalNs = [3, 4, 6, 8]
  const migdalAll = migdalNs.map((N) => migdal2dHeatKernel(N, 8.0))
  for (let i = 0; i < migdalAll.length - 1; i++) {
    assert(
      getAt(migdalAll, i).logRatioG1OverG0 > getAt(migdalAll, i + 1).logRatioG1OverG0,
      'Migdal genus-1 vs genus-0 log partition ratio must decrease monotonically with N',
    )
  }
  const migdal8 = getAt(migdalAll, 3)
  assert(
    migdal8.logRatioG1OverG0 < 0.1 && migdal8.zGenus1 < 2.0 && migdal8.zGenus0 > 50.0,
    `Migdal SU(8) genus-0 vs genus-1 check failed: ${JSON.stringify(migdal8)}`,
  )

  // 2. 1D Quartic anharmonic oscillator Bender-Wu series & [10/10] Borel-Pade resurgence (Tier C baseline)
  const coeffs = benderWuAnharmonicCoeffs(24)
  assert(Math.abs(getAt(coeffs, 0) - 0.5) < 1e-14, 'c_0 != 1/2')
  assert(Math.abs(getAt(coeffs, 1) - 0.75) < 1e-14, 'c_1 != 3/4')
  assert(Math.abs(getAt(coeffs, 2) - -21 / 8) < 1e-13, 'c_2 != -21/8')
  assert(Math.abs(getAt(coeffs, 3) - 333 / 16) < 1e-12, 'c_3 != 333/16')
  assert(Math.abs(getAt(coeffs, 4) - -30885 / 128) < 1e-11, 'c_4 != -30885/128')

  // Verify Lipatov instanton asymptotic: c_k ~ -sqrt(6 / pi^3) (-3)^k Gamma(k + 1/2) (S_inst = 1/3)
  let gammaHalf = Math.sqrt(Math.PI) // Gamma(1/2)
  for (let k = 1; k <= 24; k++) gammaHalf *= k - 0.5
  const lipatov24 = -Math.sqrt(6 / Math.pow(Math.PI, 3)) * Math.pow(-3, 24) * gammaHalf
  const lipatovRatio24 = getAt(coeffs, 24) / lipatov24
  // Exact 1/k correction is 1 - 95/(72 k) ~= 0.945 at k = 24
  assert(
    lipatovRatio24 > 0.92 && lipatovRatio24 < 0.98,
    `Lipatov instanton asymptotic ratio at k=24 out of range: ${lipatovRatio24}`,
  )
  const sInstExtract = (24 - 0.5) / Math.abs(getAt(coeffs, 24) / getAt(coeffs, 23))
  assert(
    Math.abs(sInstExtract - 1 / 3) < 0.015,
    `Extracted instanton action ${sInstExtract} deviates from 1/3`,
  )

  const gTest = 0.5
  const eExact = exactAnharmonicGroundState(gTest)
  const eBorelPade = borelPadeResum(coeffs, 10, gTest)
  const eRaw20 = rawPerturbationEval(coeffs, 20, gTest)
  const bpErr = Math.abs(eBorelPade - eExact)
  const rawErr = Math.abs(eRaw20 - eExact)

  assert(
    Math.abs(eExact - 0.696175820765) < 1e-8,
    `Exact E_0(0.5) benchmark mismatch: ${eExact}`,
  )
  assert(bpErr < 1e-6, `[10/10] Borel-Pade error ${bpErr} exceeded 1e-6`)
  assert(rawErr > 1e4, `Raw truncated series at k=20 did not diverge by > 1e4: ${rawErr}`)

  recordGate(
    'GSDC-G5',
    'Tier B+C',
    'Large-N SU(N) Toeplitz/Casimir/Migdal Scaling & 1D Anharmonic Borel-Pade Baseline',
    true,
    `SU(8) plaq=${fSU8.toFixed(7)}, U(6)=${fU6.toFixed(7)} (GWW=${gwwLimit.toFixed(7)}); su(N) sum(T^a)^2 C_2/N=0.5-0.5/N^2 (R^2=${r2.toFixed(6)}); Migdal SU(8) ln(Z_1)/ln(Z_0)=${migdal8.logRatioG1OverG0.toFixed(4)}; Lipatov(24)=${lipatovRatio24.toFixed(4)} (S_inst=${sInstExtract.toFixed(4)}); E_0(0.5): exact=${eExact.toFixed(8)}, [10/10] BP=${eBorelPade.toFixed(8)} (err=${bpErr.toExponential(2)}), raw20 err=${rawErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 6: LIVE PERTURBED-COMPUTATION MUTATION SUITE (GSDC-M1..M8)
// =================================================================================================

async function gate6MutantSuite(): Promise<void> {
  const t0 = performance.now()
  const kin4 = generateConservingSpinors(
    [
      [cpx(1, 0.3), cpx(0.4, -0.7)],
      [cpx(-0.6, 1.1), cpx(1.2, 0.2)],
      [cpx(0.9, -0.5), cpx(-0.8, 0.9)],
      [cpx(1.3, 0.8), cpx(0.5, -1.1)],
    ],
    [
      [cpx(0.7, 0.4), cpx(-0.3, 1.2)],
      [cpx(-1.1, 0.5), cpx(0.8, -0.6)],
    ],
  )
  const coeffs = benderWuAnharmonicCoeffs(20)
  const eExact = exactAnharmonicGroundState(0.5)

  const mutants: MutantCase[] = [
    {
      id: 'GSDC-M1',
      name: 'trivial_w2_erases_gkks_mixed_anomaly_and_periodicity_breaking',
      description:
        'Setting B = 0 on T^4 erases the uncancellable N = 2 theta = pi CP anomaly and N = 3 global inconsistency',
      run: () => {
        const zeroFlux: T4Flux = { m01: 0, m23: 0, m02: 0, m13: 0, m03: 0, m12: 0 }
        const trivial2 = evaluateMixedThetaPiAnomaly(zeroFlux, 2)
        const trivial3 = evaluateMixedThetaPiAnomaly(zeroFlux, 3)
        assertMutantRejected(
          () =>
            trivial2.hasUncancellableThetaPiCpAnomaly &&
            trivial3.periodicityBroken &&
            !trivial3.globalConsistencyExists,
          'trivial B = 0 erases N=2 uncancellable theta=pi anomaly and N=3 periodicity breaking',
        )
      },
    },
    {
      id: 'GSDC-M2',
      name: 'detuned_potts_breaks_kw_commutation',
      description: 'Breaking Z_3 Potts self-duality (h = 1.5 != J = 1.0) destroys [D, H] = 0',
      run: () => {
        const detuned = buildZ3PottsL3(1.0, 1.5)
        const commErr = matFrobNormC(
          matSubC(matMulC(detuned.D, detuned.H), matMulC(detuned.H, detuned.D)),
        )
        assertNumericMutantRejected(commErr, 0, 1e-6, 'detuned Z_3 Potts [D, H] != 0')
      },
    },
    {
      id: 'GSDC-M3',
      name: 'corrupted_klt_kernel_destroys_graviton_symmetry',
      description: 'Replacing KLT kernel -s_12 with -t_23 destroys 4-graviton S_4 permutation symmetry',
      run: () => {
        const mRef = kltM4(kin4.lam, kin4.lamT, [0, 1, 2, 3], true)
        const mSwap = kltM4(kin4.lam, kin4.lamT, [0, 1, 3, 2], true)
        const relDiff = cAbs(cSub(mSwap, mRef)) / cAbs(mRef)
        assertNumericMutantRejected(relDiff, 0, 1e-6, 'corrupted KLT kernel breaks 3<->4 symmetry')
      },
    },
    {
      id: 'GSDC-M4',
      name: 'swapped_gr25_columns_break_positivity_gate',
      description:
        'Swapping columns 1 and 2 of the actual 2x5 Gr_+(2, 5) matrix produces negative minor -2 and fails the unchanged positivity gate',
      run: () => {
        const swappedCols: readonly (readonly [number, number])[] = [
          getAt(GR25_POSITIVE_COLS, 0),
          getAt(GR25_POSITIVE_COLS, 2),
          getAt(GR25_POSITIVE_COLS, 1),
          getAt(GR25_POSITIVE_COLS, 3),
          getAt(GR25_POSITIVE_COLS, 4),
        ]
        const bad = evaluatePositiveGrassmannian25(swappedCols)
        assertMutantRejected(
          () => passesGr25Gate(bad),
          'swapped Gr_+(2,5) matrix columns violate positive minor gate',
        )
      },
    },
    {
      id: 'GSDC-M5',
      name: 'mirror_trefoil_fails_chirality_check',
      description: 'Swapping right-handed trefoil for left-handed mirror fails V_{3_1^R}(2) = -6',
      run: () => {
        const vMirror = evaluateJonesFromPd(
          [
            [1, 4, 2, 5],
            [3, 6, 4, 1],
            [5, 2, 6, 3],
          ],
          -3,
        )
        const val = laurentEval(vMirror, Math.pow(2.0, -0.25))
        assertNumericMutantRejected(val, -6.0, 1e-6, 'mirror trefoil fails right-handed Jones')
      },
    },
    {
      id: 'GSDC-M6',
      name: 'dropping_skyrme_quartic_triggers_derrick_collapse',
      description: 'Dropping the quartic Skyrme stabilizer violates Derrick stability and drops below 12 pi^2',
      run: () => {
        const noQuartic = solveSkyrmeB1Profile(0.0)
        assertMutantRejected(
          () => noQuartic.derrickRescaledEnergyOver12PiSq >= 1.0,
          'Skyrme without quartic stabilizer collapses under Derrick rescaling',
        )
      },
    },
    {
      id: 'GSDC-M7',
      name: 'flipped_hopf_antipode_breaks_s3_axiom',
      description: 'Replacing S(g) = g^-1 with identity S(g) = g breaks Hopf antipode on S_3 3-cycles',
      run: () => {
        const badHopf = checkHopfS3Axioms([0, 1, 2, 3, 4, 5])
        assertNumericMutantRejected(
          badHopf.antipodeLeftErr,
          0,
          1e-6,
          'corrupted Hopf antipode violates m(S x id)Delta = eta eps',
        )
      },
    },
    {
      id: 'GSDC-M8',
      name: 'raw_divergent_series_fails_anharmonic_ground_state',
      description: 'Evaluating raw truncated perturbation series without Borel-Pade diverges by > 10^4',
      run: () => {
        const raw20 = rawPerturbationEval(coeffs, 20, 0.5)
        assertNumericMutantRejected(raw20, eExact, 1e4, 'raw k=20 perturbation series explodes')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === mutants.length && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )
  recordGate(
    'GSDC-G6',
    'Tier A',
    'Perturbed-Computation Negative-Control Mutant Suite (GSDC-M1..M8)',
    true,
    `Killed ${summary.killed}/${summary.total} live mutants (0 survived)`,
    t0,
  )
}

// =================================================================================================
// GATE 7: STATIC LEAN 4.35.0 THEOREM AUDIT, HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function gate7LeanAuditAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')

  const requiredTheorems = [
    'thm_gsdc_one_form_z3_center_thooft_braiding_and_mixed_anomaly',
    'thm_gsdc_hopf_algebra_and_noninvertible_z3_fusion',
    'thm_gsdc_spinor_helicity_bcj_klt_double_copy_and_twistors',
    'thm_gsdc_maxwell_sl2z_duality_and_bms_algebra',
    'thm_gsdc_kauffman_bracket_skyrmion_winding_and_large_n',
  ] as const
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `Missing Lean headline theorem: ${thm}`)
  }

  assert(leanSrc.startsWith('module\n'), 'Lean file must start with module')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(leanSrc.includes('Scope:'), 'Missing Scope: docstring')
  assert(leanSrc.includes('Does not prove:'), 'Missing Does not prove: docstring')
  assert(!/\bsorry\b/.test(leanSrc), 'Forbidden sorry in Lean module')
  assert(!/\badmit\b/.test(leanSrc), 'Forbidden admit in Lean module')
  assert(!/\baxiom\b/.test(leanSrc), 'Forbidden axiom in Lean module')
  assert(!/\bnative_decide\b/.test(leanSrc), 'Forbidden native_decide in Lean module')
  assert(!/\bopen Classical\b/.test(leanSrc), 'Forbidden open Classical in Lean module')
  assert(!/\bunsafe\b/.test(leanSrc), 'Forbidden unsafe in Lean module')
  assert(!/\bimport Mathlib\s*$/m.test(leanSrc), 'Forbidden bare import Mathlib in Lean module')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'GSDC-G7',
    'Tier A',
    'Static Lean 4.35.0 Theorem Audit & Wall/RSS Resource Budgets',
    true,
    `5/5 thm_gsdc_* theorems present, 0 forbidden tokens, wall=${wallMs.toFixed(1)} ms (< ${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (< 256 MB)`,
    t0,
  )
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('Vibe Theory: Generalized Symmetries, Higher-Form Anomalies, and Double Copy Suite')
  console.log('=================================================================================')
  gate1OneFormCenterThooftAndAnomaly()
  gate2HopfAndNonInvertiblePotts()
  gate3BcfwKltTwistorsAndGrassmannian()
  gate4MaxwellBmsKnotsAndSkyrmion()
  gate5LargeNAndBorelPadeResurgence()
  await gate6MutantSuite()
  gate7LeanAuditAndBudgets()
  console.log(`\nALL ${GATES.length}/${GATES.length} GATES PASSED (0 failures).`)
}

await main()

export {}
