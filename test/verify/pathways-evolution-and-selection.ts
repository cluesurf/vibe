// =================================================================================================
// DETERMINISTIC VERIFICATION LAB:
// Dynamical Evolution, Variational Selection, and Survival Filters Into {3, 4, 3, 4}
// =================================================================================================
//
// Standalone TypeScript (zero imports, zero PRNGs, zero timestamps, bit-identical stdout across
// runs, strict TypeScript with noUncheckedIndexedAccess, zero silent clamps).
//
// Modules verified:
// 1. 8D Octonion Associator-Cooling Riemannian Flow on Stiefel Manifold V_3(Im O) (G_2 -> SO(4))
//    plus unconstrained (S^6)^3 paired negative control (rank < 3 collapse into R / C).
// 2. 4D S^3 Spherical 5-Design Welch Floor (1/8), D_4 Saturation & Riemannian Relaxation
//    plus antipodal N = 8 (floor 1/4) and N = 12 (floor 1/6) paired negative controls.
// 3. 9-Substrate Variational Free-Energy Landscape, Strict Pareto Dominance & 5-Case Weight
//    Ablation Phase Diagram (negative controls isolating each defect axis).
// 4. Deterministic Replicator Dynamics (discrete Boltzmann + continuous-time RK4 vs exact
//    closed-form), Constrained Volume Dominance (BigInt Steinberg vs Cartier-Foata + Bethe
//    unfiltered negative control), and Wheeler 5-Prerequisite Survival Filter Audit.
// =================================================================================================

// =================================================================================================
// 0. Fail-Closed Assertions, Checked Indexing, and Linear Algebra Primitives
// =================================================================================================

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function assertFinite(value: number, label: string): number {
  assert(Number.isFinite(value), `${label} must be finite, got ${String(value)}`)
  return value
}

function at<T>(items: readonly T[], index: number, label: string): T {
  assert(
    Number.isInteger(index) && index >= 0 && index < items.length,
    `${label}: index ${index} out of bounds [0, ${items.length})`,
  )
  return items[index] as T
}

function safeDivide(numerator: number, denominator: number, label: string): number {
  assertFinite(numerator, `${label} numerator`)
  assertFinite(denominator, `${label} denominator`)
  assert(Math.abs(denominator) > 0, `${label}: division by zero`)
  return assertFinite(numerator / denominator, `${label} quotient`)
}

function assertNear(observed: number, expected: number, tolerance: number, label: string): void {
  assertFinite(observed, `${label} observed`)
  assertFinite(expected, `${label} expected`)
  const discrepancy = Math.abs(observed - expected)
  assert(
    discrepancy <= tolerance,
    `${label}: observed=${observed}, expected=${expected}, diff=${discrepancy} > tol=${tolerance}`,
  )
}

function dot(a: readonly number[], b: readonly number[]): number {
  assert(a.length === b.length, `dot dimension mismatch: ${a.length} vs ${b.length}`)
  let sum = 0
  for (let i = 0; i < a.length; i++) {
    sum += at(a, i, 'dot.a') * at(b, i, 'dot.b')
  }
  return assertFinite(sum, 'dot')
}

function normSquared(v: readonly number[]): number {
  return dot(v, v)
}

function norm(v: readonly number[]): number {
  return Math.sqrt(normSquared(v))
}

function normalizeStrict(v: readonly number[], label: string): number[] {
  const length = norm(v)
  assert(length > 1e-12, `${label}: near-zero vector norm ${length} (refusing silent clamp)`)
  const inverse = 1 / length
  return v.map((x) => assertFinite(x * inverse, `${label}.norm`))
}

function addScaled(a: readonly number[], scale: number, b: readonly number[]): number[] {
  assert(a.length === b.length, `addScaled dimension mismatch: ${a.length} vs ${b.length}`)
  const out: number[] = new Array(a.length)
  for (let i = 0; i < a.length; i++) {
    out[i] = assertFinite(at(a, i, 'addScaled.a') + scale * at(b, i, 'addScaled.b'), 'addScaled')
  }
  return out
}

function det3x3(m: readonly (readonly number[])[]): number {
  const r0 = at(m, 0, 'det3.r0')
  const r1 = at(m, 1, 'det3.r1')
  const r2 = at(m, 2, 'det3.r2')
  const a00 = at(r0, 0, 'm00')
  const a01 = at(r0, 1, 'm01')
  const a02 = at(r0, 2, 'm02')
  const a10 = at(r1, 0, 'm10')
  const a11 = at(r1, 1, 'm11')
  const a12 = at(r1, 2, 'm12')
  const a20 = at(r2, 0, 'm20')
  const a21 = at(r2, 1, 'm21')
  const a22 = at(r2, 2, 'm22')
  return assertFinite(
    a00 * (a11 * a22 - a12 * a21) -
      a01 * (a10 * a22 - a12 * a20) +
      a02 * (a10 * a21 - a11 * a20),
    'det3x3',
  )
}

function gramDet3(u: readonly number[], v: readonly number[], w: readonly number[]): number {
  const g00 = dot(u, u)
  const g01 = dot(u, v)
  const g02 = dot(u, w)
  const g11 = dot(v, v)
  const g12 = dot(v, w)
  const g22 = dot(w, w)
  return det3x3([
    [g00, g01, g02],
    [g01, g11, g12],
    [g02, g12, g22],
  ])
}

let verifiedAssertionCount = 0
function check(condition: boolean, message: string): void {
  assert(condition, message)
  verifiedAssertionCount++
}

// =================================================================================================
// 1. 8D Octonion Algebra & Associator-Cooling Riemannian Flow on V_3(Im O)
// =================================================================================================

type Octonion = [number, number, number, number, number, number, number, number]
type Imag7 = [number, number, number, number, number, number, number]
type Frame3 = [Imag7, Imag7, Imag7]

const FANO_ORIENTED_TRIPLES: readonly (readonly [number, number, number])[] = [
  [1, 2, 3],
  [1, 4, 5],
  [1, 7, 6],
  [2, 4, 6],
  [2, 5, 7],
  [3, 4, 7],
  [3, 6, 5],
]

const OCT_TABLE_SIGN: number[][] = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
const OCT_TABLE_INDEX: number[][] = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))

function initOctonionTable(): void {
  for (let i = 0; i < 8; i++) {
    const signRow = at(OCT_TABLE_SIGN, i, 'octSignRow')
    const idxRow = at(OCT_TABLE_INDEX, i, 'octIdxRow')
    signRow[0] = 1
    idxRow[0] = i
    at(OCT_TABLE_SIGN, 0, 'octSign0')[i] = 1
    at(OCT_TABLE_INDEX, 0, 'octIdx0')[i] = i
  }
  for (let i = 1; i < 8; i++) {
    at(OCT_TABLE_SIGN, i, 'octDiagSign')[i] = -1
    at(OCT_TABLE_INDEX, i, 'octDiagIdx')[i] = 0
  }
  for (const triple of FANO_ORIENTED_TRIPLES) {
    const a = triple[0]
    const b = triple[1]
    const c = triple[2]
    const cyclic: readonly (readonly [number, number, number, number])[] = [
      [a, b, c, 1],
      [b, c, a, 1],
      [c, a, b, 1],
      [b, a, c, -1],
      [c, b, a, -1],
      [a, c, b, -1],
    ]
    for (const entry of cyclic) {
      const i = entry[0]
      const j = entry[1]
      const k = entry[2]
      const s = entry[3]
      const signRow = at(OCT_TABLE_SIGN, i, 'fanoSignRow')
      const idxRow = at(OCT_TABLE_INDEX, i, 'fanoIdxRow')
      assert(at(signRow, j, 'fanoCheck') === 0, `Duplicate Fano entry (${i}, ${j})`)
      signRow[j] = s
      idxRow[j] = k
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const s = at(at(OCT_TABLE_SIGN, i, 'checkSignRow'), j, 'checkSignCol')
      assert(s === 1 || s === -1, `Unfilled octonion table cell (${i}, ${j})`)
    }
  }
}

initOctonionTable()

function octMul(x: readonly number[], y: readonly number[]): Octonion {
  assert(x.length === 8 && y.length === 8, 'octMul requires length-8 octonions')
  const out: Octonion = [0, 0, 0, 0, 0, 0, 0, 0]
  for (let i = 0; i < 8; i++) {
    const xi = at(x, i, 'octMul.x')
    if (xi === 0) continue
    const signRow = at(OCT_TABLE_SIGN, i, 'octMul.signRow')
    const idxRow = at(OCT_TABLE_INDEX, i, 'octMul.idxRow')
    for (let j = 0; j < 8; j++) {
      const yj = at(y, j, 'octMul.y')
      if (yj === 0) continue
      const k = at(idxRow, j, 'octMul.k')
      const s = at(signRow, j, 'octMul.s')
      out[k] = at(out, k, 'octMul.out') + s * xi * yj
    }
  }
  return out
}

function octConj(x: readonly number[]): Octonion {
  assert(x.length === 8, 'octConj requires length-8 octonion')
  return [
    at(x, 0, 'conj0'),
    -at(x, 1, 'conj1'),
    -at(x, 2, 'conj2'),
    -at(x, 3, 'conj3'),
    -at(x, 4, 'conj4'),
    -at(x, 5, 'conj5'),
    -at(x, 6, 'conj6'),
    -at(x, 7, 'conj7'),
  ]
}

function octSub(x: readonly number[], y: readonly number[]): Octonion {
  assert(x.length === 8 && y.length === 8, 'octSub requires length-8 octonions')
  return [
    at(x, 0, 'sub0') - at(y, 0, 'sub0y'),
    at(x, 1, 'sub1') - at(y, 1, 'sub1y'),
    at(x, 2, 'sub2') - at(y, 2, 'sub2y'),
    at(x, 3, 'sub3') - at(y, 3, 'sub3y'),
    at(x, 4, 'sub4') - at(y, 4, 'sub4y'),
    at(x, 5, 'sub5') - at(y, 5, 'sub5y'),
    at(x, 6, 'sub6') - at(y, 6, 'sub6y'),
    at(x, 7, 'sub7') - at(y, 7, 'sub7y'),
  ]
}

function imagToOct(v: readonly number[]): Octonion {
  assert(v.length === 7, 'imagToOct requires length-7 vector')
  return [
    0,
    at(v, 0, 'im0'),
    at(v, 1, 'im1'),
    at(v, 2, 'im2'),
    at(v, 3, 'im3'),
    at(v, 4, 'im4'),
    at(v, 5, 'im5'),
    at(v, 6, 'im6'),
  ]
}

function octToImag(x: readonly number[]): Imag7 {
  assert(x.length === 8, 'octToImag requires length-8 octonion')
  return [
    at(x, 1, 'oi1'),
    at(x, 2, 'oi2'),
    at(x, 3, 'oi3'),
    at(x, 4, 'oi4'),
    at(x, 5, 'oi5'),
    at(x, 6, 'oi6'),
    at(x, 7, 'oi7'),
  ]
}

function toImag7(v: readonly number[]): Imag7 {
  assert(v.length === 7, 'toImag7 requires length-7 vector')
  return [
    at(v, 0, 't0'),
    at(v, 1, 't1'),
    at(v, 2, 't2'),
    at(v, 3, 't3'),
    at(v, 4, 't4'),
    at(v, 5, 't5'),
    at(v, 6, 't6'),
  ]
}

function associatorVector(u: readonly number[], v: readonly number[], w: readonly number[]): Octonion {
  const ou = imagToOct(u)
  const ov = imagToOct(v)
  const ow = imagToOct(w)
  return octSub(octMul(octMul(ou, ov), ow), octMul(ou, octMul(ov, ow)))
}

function associatorEnergy(frame: Frame3): number {
  const assoc = associatorVector(frame[0], frame[1], frame[2])
  return normSquared(assoc)
}

// Exact Euclidean gradient of E_assoc(u, v, w) = ||(u v) w - u (v w)||^2 on (Im O)^3:
// Using <x y, z> = <x, z y*> = <y, x* z> (valid in O because Re((a b) c) = Re(a (b c))):
//   grad_u E = 2 Im( (A w*) v* - A (v w)* )
//   grad_v E = 2 Im( u* (A w*) - (u* A) w* )
//   grad_w E = 2 Im( (u v)* A - v* (u* A) )
function associatorEuclideanGradient(frame: Frame3): Frame3 {
  const u = imagToOct(frame[0])
  const v = imagToOct(frame[1])
  const w = imagToOct(frame[2])
  const uConj = octConj(u)
  const vConj = octConj(v)
  const wConj = octConj(w)
  const uv = octMul(u, v)
  const vw = octMul(v, w)
  const assoc = octSub(octMul(uv, w), octMul(u, vw))

  const awConj = octMul(assoc, wConj)
  const uConjA = octMul(uConj, assoc)

  const guOct = octSub(octMul(awConj, vConj), octMul(assoc, octConj(vw)))
  const gvOct = octSub(octMul(uConj, awConj), octMul(uConjA, wConj))
  const gwOct = octSub(octMul(octConj(uv), assoc), octMul(vConj, uConjA))

  const scale2 = (arr: Imag7): Imag7 => toImag7(arr.map((x) => assertFinite(2 * x, 'gradScale2')))
  return [scale2(octToImag(guOct)), scale2(octToImag(gvOct)), scale2(octToImag(gwOct))]
}

// Orthogonal projection of G in R^{7x3} onto the Stiefel tangent space T_X V_3(R^7):
//   P_X(G) = G - X * sym(X^T G), where sym(M) = (M + M^T) / 2.
function stiefelProjectTangent(frame: Frame3, grad: Frame3): Frame3 {
  const m: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let a = 0; a < 3; a++) {
    const row = at(m, a, 'stiefel.mRow')
    const xa = at(frame, a, 'stiefel.xa')
    for (let b = 0; b < 3; b++) {
      row[b] = dot(xa, at(grad, b, 'stiefel.gb'))
    }
  }
  const sym: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let a = 0; a < 3; a++) {
    const sRow = at(sym, a, 'stiefel.sRow')
    for (let b = 0; b < 3; b++) {
      sRow[b] = 0.5 * (at(at(m, a, 'mA'), b, 'mAB') + at(at(m, b, 'mB'), a, 'mBA'))
    }
  }
  const projected: Imag7[] = []
  for (let b = 0; b < 3; b++) {
    const gb = at(grad, b, 'stiefel.gb2')
    const col: number[] = new Array(7).fill(0)
    for (let i = 0; i < 7; i++) {
      let subtraction = 0
      for (let a = 0; a < 3; a++) {
        subtraction += at(at(frame, a, 'stiefel.fa'), i, 'stiefel.fai') * at(at(sym, a, 'sA'), b, 'sAB')
      }
      col[i] = assertFinite(at(gb, i, 'stiefel.gbi') - subtraction, 'stiefel.proj')
    }
    projected.push(toImag7(col))
  }
  return [at(projected, 0, 'p0'), at(projected, 1, 'p1'), at(projected, 2, 'p2')]
}

// Gram-Schmidt QR retraction onto V_3(R^7) with positive diagonal (canonical QR retraction).
function qrRetractStiefel(frame: Frame3): Frame3 {
  const q0 = toImag7(normalizeStrict(frame[0], 'qr.q0'))
  const r01 = dot(q0, frame[1])
  const v1 = addScaled(frame[1], -r01, q0)
  const q1 = toImag7(normalizeStrict(v1, 'qr.q1'))
  const r02 = dot(q0, frame[2])
  const r12 = dot(q1, frame[2])
  const v2 = addScaled(addScaled(frame[2], -r02, q0), -r12, q1)
  const q2 = toImag7(normalizeStrict(v2, 'qr.q2'))
  return [q0, q1, q2]
}

function frameAddScaled(a: Frame3, scale: number, b: Frame3): Frame3 {
  return [
    toImag7(addScaled(a[0], scale, b[0])),
    toImag7(addScaled(a[1], scale, b[1])),
    toImag7(addScaled(a[2], scale, b[2])),
  ]
}

function frameFrobeniusDistance(a: Frame3, b: Frame3): number {
  let sum = 0
  for (let col = 0; col < 3; col++) {
    const ca = at(a, col, 'fdist.a')
    const cb = at(b, col, 'fdist.b')
    for (let i = 0; i < 7; i++) {
      const diff = at(ca, i, 'fdist.ai') - at(cb, i, 'fdist.bi')
      sum += diff * diff
    }
  }
  return Math.sqrt(assertFinite(sum, 'frameFrobeniusDistance'))
}

function stiefelRiemannianVectorField(frame: Frame3): Frame3 {
  const eucGrad = associatorEuclideanGradient(frame)
  const riemGrad = stiefelProjectTangent(frame, eucGrad)
  return [
    toImag7(riemGrad[0].map((x) => -x)),
    toImag7(riemGrad[1].map((x) => -x)),
    toImag7(riemGrad[2].map((x) => -x)),
  ]
}

function stiefelRk4Step(frame: Frame3, stepSize: number): Frame3 {
  const k1 = stiefelRiemannianVectorField(frame)
  const k2 = stiefelRiemannianVectorField(frameAddScaled(frame, 0.5 * stepSize, k1))
  const k3 = stiefelRiemannianVectorField(frameAddScaled(frame, 0.5 * stepSize, k2))
  const k4 = stiefelRiemannianVectorField(frameAddScaled(frame, stepSize, k3))
  const combined: Imag7[] = []
  for (let col = 0; col < 3; col++) {
    const xCol = at(frame, col, 'rk4.x')
    const k1Col = at(k1, col, 'rk4.k1')
    const k2Col = at(k2, col, 'rk4.k2')
    const k3Col = at(k3, col, 'rk4.k3')
    const k4Col = at(k4, col, 'rk4.k4')
    const nextCol: number[] = new Array(7)
    for (let i = 0; i < 7; i++) {
      const delta =
        (stepSize / 6) *
        (at(k1Col, i, 'k1i') + 2 * at(k2Col, i, 'k2i') + 2 * at(k3Col, i, 'k3i') + at(k4Col, i, 'k4i'))
      nextCol[i] = assertFinite(at(xCol, i, 'xi') + delta, 'stiefelRk4Step')
    }
    combined.push(toImag7(nextCol))
  }
  return qrRetractStiefel([at(combined, 0, 'c0'), at(combined, 1, 'c1'), at(combined, 2, 'c2')])
}

// Unconstrained (S^6)^3 spherical gradient projection (no mutual orthogonality constraint).
function sphereTripleVectorField(frame: Frame3): Frame3 {
  const eucGrad = associatorEuclideanGradient(frame)
  const out: Imag7[] = []
  for (let col = 0; col < 3; col++) {
    const x = at(frame, col, 's6.x')
    const g = at(eucGrad, col, 's6.g')
    const radial = dot(x, g)
    const negTang = x.map((xi, i) => assertFinite(-(at(g, i, 's6.gi') - radial * xi), 's6.tang'))
    out.push(toImag7(negTang))
  }
  return [at(out, 0, 's0'), at(out, 1, 's1'), at(out, 2, 's2')]
}

function sphereTripleRetract(frame: Frame3): Frame3 {
  return [
    toImag7(normalizeStrict(frame[0], 's6.n0')),
    toImag7(normalizeStrict(frame[1], 's6.n1')),
    toImag7(normalizeStrict(frame[2], 's6.n2')),
  ]
}

function sphereTripleRk4Step(frame: Frame3, stepSize: number): Frame3 {
  const k1 = sphereTripleVectorField(frame)
  const k2 = sphereTripleVectorField(frameAddScaled(frame, 0.5 * stepSize, k1))
  const k3 = sphereTripleVectorField(frameAddScaled(frame, 0.5 * stepSize, k2))
  const k4 = sphereTripleVectorField(frameAddScaled(frame, stepSize, k3))
  const combined: Imag7[] = []
  for (let col = 0; col < 3; col++) {
    const xCol = at(frame, col, 's6rk4.x')
    const k1Col = at(k1, col, 's6rk4.k1')
    const k2Col = at(k2, col, 's6rk4.k2')
    const k3Col = at(k3, col, 's6rk4.k3')
    const k4Col = at(k4, col, 's6rk4.k4')
    const nextCol: number[] = new Array(7)
    for (let i = 0; i < 7; i++) {
      const delta =
        (stepSize / 6) *
        (at(k1Col, i, 'sk1') + 2 * at(k2Col, i, 'sk2') + 2 * at(k3Col, i, 'sk3') + at(k4Col, i, 'sk4'))
      nextCol[i] = assertFinite(at(xCol, i, 'sxi') + delta, 'sphereTripleRk4Step')
    }
    combined.push(toImag7(nextCol))
  }
  return sphereTripleRetract([at(combined, 0, 'sc0'), at(combined, 1, 'sc1'), at(combined, 2, 'sc2')])
}

function makeDeterministicSeedFrame(seedIndex: number): Frame3 {
  // Deterministic sinusoidal generator with guaranteed non-associative energy in (0.5, 3.85),
  // avoiding the unstable critical maximum <u v, w> = 0 (E_assoc = 4).
  const raw: Imag7[] = []
  for (let col = 0; col < 3; col++) {
    const vec: number[] = new Array(7)
    for (let i = 0; i < 7; i++) {
      const phase = (seedIndex + 1) * (1.37 * (col + 1) + 0.73 * (i + 1)) + 0.41 * col * i
      vec[i] = Math.sin(phase) + 0.5 * Math.cos(2.13 * phase + 0.29 * (seedIndex + col))
    }
    raw.push(toImag7(vec))
  }
  let frame = qrRetractStiefel([at(raw, 0, 'r0'), at(raw, 1, 'r1'), at(raw, 2, 'r2')])
  const uv = octToImag(octMul(imagToOct(frame[0]), imagToOct(frame[1])))
  const c0 = dot(uv, frame[2])
  // If a seed happens to land too close to E_assoc = 0 or the saddle c = 0, mix deterministically
  // with uv and an orthogonal complement vector so every seed starts with 0.5 < E_assoc < 3.8.
  if (Math.abs(c0) < 0.25 || Math.abs(c0) > 0.85) {
    const targetC = 0.32 + 0.48 * ((seedIndex % 7) / 6)
    const signC = seedIndex % 2 === 0 ? 1 : -1
    const perp = addScaled(frame[2], -c0, uv)
    const perpUnit = normalizeStrict(perp, 'seedPerp')
    const wMixed = addScaled(
      uv.map((x) => signC * targetC * x),
      Math.sqrt(1 - targetC * targetC),
      perpUnit,
    )
    frame = qrRetractStiefel([frame[0], frame[1], toImag7(wMixed)])
  }
  return frame
}

function verifyQuaternionClosure(frame: Frame3): { maxClosureResidual: number; maxAssociatorSubalgebra: number } {
  const basis: Octonion[] = [
    [1, 0, 0, 0, 0, 0, 0, 0],
    imagToOct(frame[0]),
    imagToOct(frame[1]),
    imagToOct(frame[2]),
  ]
  let maxClosureResidual = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const prod = octMul(at(basis, a, 'qb.a'), at(basis, b, 'qb.b'))
      const residual: number[] = [...prod]
      for (let k = 0; k < 4; k++) {
        const bk = at(basis, k, 'qb.k')
        const coeff = dot(prod, bk)
        for (let i = 0; i < 8; i++) {
          residual[i] = at(residual, i, 'qres') - coeff * at(bk, i, 'qbk')
        }
      }
      maxClosureResidual = Math.max(maxClosureResidual, norm(residual))
    }
  }
  let maxAssociatorSubalgebra = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      for (let c = 0; c < 4; c++) {
        const ba = at(basis, a, 'qa.a')
        const bb = at(basis, b, 'qa.b')
        const bc = at(basis, c, 'qa.c')
        const diff = octSub(octMul(octMul(ba, bb), bc), octMul(ba, octMul(bb, bc)))
        maxAssociatorSubalgebra = Math.max(maxAssociatorSubalgebra, norm(diff))
      }
    }
  }
  return { maxClosureResidual, maxAssociatorSubalgebra }
}

interface Module1Report {
  readonly maxNormMultiplicativityError: number
  readonly associativeBasisTriples: number
  readonly antiAssociativeBasisTriples: number
  readonly maxIdentityDiscrepancy: number
  readonly maxGradientDiscrepancy: number
  readonly stepConvergenceErrors: readonly [number, number, number]
  readonly stepConvergenceRatios: readonly [number, number]
  readonly maxAnalyticalLogisticDiscrepancy: number
  readonly initialEnergyMin: number
  readonly initialEnergyMax: number
  readonly finalEnergyMax: number
  readonly finalInnerProductMin: number
  readonly maxQuaternionClosureResidual: number
  readonly maxSubalgebraAssociator: number
  readonly negControlCount: number
  readonly negControlMaxInitUvDotW: number
  readonly negControlMaxFinalEnergy: number
  readonly negControlMaxFinalGramDet: number
  readonly negControlMinInitialGramDet: number
}

function runModule1OctonionFlow(): Module1Report {
  // 1a. Norm multiplicativity on 16 deterministic pairs in R^8
  let maxNormMultiplicativityError = 0
  for (let p = 0; p < 16; p++) {
    const x: Octonion = [0, 0, 0, 0, 0, 0, 0, 0]
    const y: Octonion = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let i = 0; i < 8; i++) {
      x[i] = Math.sin((p + 1) * (i + 1) * 0.71) + 0.3 * (i - 3.5)
      y[i] = Math.cos((p + 2) * (i + 1) * 0.53) - 0.25 * (p % 5 - 2)
    }
    const xy = octMul(x, y)
    const lhs = normSquared(xy)
    const rhs = normSquared(x) * normSquared(y)
    const relErr = safeDivide(Math.abs(lhs - rhs), rhs, 'octNormMult')
    maxNormMultiplicativityError = Math.max(maxNormMultiplicativityError, relErr)
  }
  check(
    maxNormMultiplicativityError < 1e-13,
    `Octonion norm multiplicativity error ${maxNormMultiplicativityError} >= 1e-13`,
  )

  // 1b. Exact 7 associative vs 28 anti-associative imaginary basis triples + alternativity
  let associativeBasisTriples = 0
  let antiAssociativeBasisTriples = 0
  const basisOct = (idx: number): Octonion => {
    const v: Octonion = [0, 0, 0, 0, 0, 0, 0, 0]
    v[idx] = 1
    return v
  }
  for (let i = 1; i <= 7; i++) {
    for (let j = i + 1; j <= 7; j++) {
      for (let k = j + 1; k <= 7; k++) {
        const ei = basisOct(i)
        const ej = basisOct(j)
        const ek = basisOct(k)
        const lhs = octMul(octMul(ei, ej), ek)
        const rhs = octMul(ei, octMul(ej, ek))
        const diffNorm = norm(octSub(lhs, rhs))
        const sumNorm = norm(addScaled(lhs, 1, rhs))
        if (diffNorm === 0) {
          associativeBasisTriples++
        } else {
          assert(sumNorm === 0, `Basis triple (${i},${j},${k}) neither associative nor anti-associative`)
          antiAssociativeBasisTriples++
        }
      }
    }
  }
  check(
    associativeBasisTriples === 7 && antiAssociativeBasisTriples === 28,
    `Expected 7 associative / 28 anti-associative triples, got ${associativeBasisTriples}/${antiAssociativeBasisTriples}`,
  )
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const ei = basisOct(i)
      const ej = basisOct(j)
      check(norm(octSub(octMul(octMul(ei, ei), ej), octMul(ei, octMul(ei, ej)))) === 0, 'Left alternativity')
      check(norm(octSub(octMul(octMul(ei, ej), ej), octMul(ei, octMul(ej, ej)))) === 0, 'Right alternativity')
      check(norm(octSub(octMul(octMul(ei, ej), ei), octMul(ei, octMul(ej, ei)))) === 0, 'Flexible identity')
    }
  }

  // 1c. Build 32 deterministic orthonormal triples in V_3(Im O) and verify exact analytical identity
  //     E_assoc(u, v, w) = 4 * (1 - <u v, w>^2)
  const seeds: Frame3[] = []
  let maxIdentityDiscrepancy = 0
  let initialEnergyMin = Infinity
  let initialEnergyMax = -Infinity
  for (let s = 0; s < 32; s++) {
    const frame = makeDeterministicSeedFrame(s)
    seeds.push(frame)
    // Verify Stiefel orthonormality
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const expected = a === b ? 1 : 0
        assertNear(dot(at(frame, a, 'o.a'), at(frame, b, 'o.b')), expected, 1e-14, `seed ${s} ortho (${a},${b})`)
      }
    }
    const eDirect = associatorEnergy(frame)
    const uvOct = octMul(imagToOct(frame[0]), imagToOct(frame[1]))
    assertNear(at(uvOct, 0, 'uv.re'), 0, 1e-14, `seed ${s} Re(u v) = 0`)
    const c = dot(octToImag(uvOct), frame[2])
    const eAnalytic = 4 * (1 - c * c)
    maxIdentityDiscrepancy = Math.max(maxIdentityDiscrepancy, Math.abs(eDirect - eAnalytic))
    initialEnergyMin = Math.min(initialEnergyMin, eDirect)
    initialEnergyMax = Math.max(initialEnergyMax, eDirect)
  }
  check(maxIdentityDiscrepancy < 1e-13, `Associator identity discrepancy ${maxIdentityDiscrepancy} >= 1e-13`)
  check(initialEnergyMin > 0.5, `All 32 seeds must start with E_assoc > 0.5, got min ${initialEnergyMin}`)

  // 1d. Dual-method Riemannian gradient cross-check: analytic Stiefel gradient vs central FD (h = 1e-6)
  const fdStep = 1e-6
  let maxGradientDiscrepancy = 0
  for (let s = 0; s < 8; s++) {
    const frame = at(seeds, s, 'gradCheckSeed')
    const analyticGrad = stiefelProjectTangent(frame, associatorEuclideanGradient(frame))
    for (let col = 0; col < 3; col++) {
      for (let i = 0; i < 7; i++) {
        const unitAmbient: Frame3 = [
          [0, 0, 0, 0, 0, 0, 0],
          [0, 0, 0, 0, 0, 0, 0],
          [0, 0, 0, 0, 0, 0, 0],
        ]
        at(unitAmbient, col, 'uaCol')[i] = 1
        const tangentDir = stiefelProjectTangent(frame, unitAmbient)
        const fPlus = associatorEnergy(qrRetractStiefel(frameAddScaled(frame, fdStep, tangentDir)))
        const fMinus = associatorEnergy(qrRetractStiefel(frameAddScaled(frame, -fdStep, tangentDir)))
        const fdDeriv = (fPlus - fMinus) / (2 * fdStep)
        const analyticEntry = at(at(analyticGrad, col, 'agCol'), i, 'agI')
        maxGradientDiscrepancy = Math.max(maxGradientDiscrepancy, Math.abs(analyticEntry - fdDeriv))
      }
    }
  }
  check(maxGradientDiscrepancy < 1e-8, `Stiefel Riemannian gradient FD discrepancy ${maxGradientDiscrepancy} >= 1e-8`)

  // 1e. Step-size halving convergence guard: dt = 0.04, 0.02, 0.01 over fixed horizon T = 2.0
  //     Compare against fine reference dt_ref = 0.0005 at all 50 coarse grid checkpoints t_k = 0.04 * k
  const horizon = 2.0
  const convSeed = at(seeds, 0, 'convSeed')
  const dtValues: readonly [number, number, number] = [0.04, 0.02, 0.01]
  const dtRef = 0.0005
  const evolveWithCheckpoints = (initial: Frame3, dt: number): Frame3[] => {
    const stepsPerCheckpoint = Math.round(0.04 / dt)
    assertNear(stepsPerCheckpoint * dt, 0.04, 1e-12, 'checkpoint divisibility')
    const totalCheckpoints = Math.round(horizon / 0.04)
    const checkpoints: Frame3[] = []
    let cur = initial
    for (let cp = 0; cp < totalCheckpoints; cp++) {
      for (let step = 0; step < stepsPerCheckpoint; step++) {
        cur = stiefelRk4Step(cur, dt)
      }
      checkpoints.push(cur)
    }
    return checkpoints
  }
  const refCheckpoints = evolveWithCheckpoints(convSeed, dtRef)
  const convErrors: number[] = []
  for (const dt of dtValues) {
    const cps = evolveWithCheckpoints(convSeed, dt)
    let maxErr = 0
    for (let k = 0; k < cps.length; k++) {
      maxErr = Math.max(maxErr, frameFrobeniusDistance(at(cps, k, 'cp'), at(refCheckpoints, k, 'refCp')))
    }
    convErrors.push(maxErr)
  }
  const err04 = at(convErrors, 0, 'err04')
  const err02 = at(convErrors, 1, 'err02')
  const err01 = at(convErrors, 2, 'err01')
  const ratio1 = safeDivide(err04, err02, 'octRatio1')
  const ratio2 = safeDivide(err02, err01, 'octRatio2')
  check(
    (err02 < err04 / 8 || err02 < 1e-9) && (err01 < err02 / 8 || err01 < 1e-9),
    `Octonion step convergence failed: errs=[${err04}, ${err02}, ${err01}]`,
  )

  // Also cross-check energy trajectory against exact closed-form logistic law E(t) = 4 / (1 + ((4 - E0)/E0) * exp(48 t))
  const e0Conv = associatorEnergy(convSeed)
  let maxAnalyticalLogisticDiscrepancy = 0
  for (let k = 0; k < refCheckpoints.length; k++) {
    const t = 0.04 * (k + 1)
    const eNum = associatorEnergy(at(refCheckpoints, k, 'refCpLogistic'))
    const eExact = 4 / (1 + ((4 - e0Conv) / e0Conv) * Math.exp(48 * t))
    maxAnalyticalLogisticDiscrepancy = Math.max(maxAnalyticalLogisticDiscrepancy, Math.abs(eNum - eExact))
  }
  check(
    maxAnalyticalLogisticDiscrepancy < 1e-10,
    `Exact logistic energy cross-check failed: max diff ${maxAnalyticalLogisticDiscrepancy}`,
  )

  // 1f. Evolve all 32 deterministic trajectories at dt = 0.01 over T = 2.0 and verify H subset O closure
  let finalEnergyMax = 0
  let finalInnerProductMin = 1
  let maxQuaternionClosureResidual = 0
  let maxSubalgebraAssociator = 0
  const stepsTotal = Math.round(horizon / 0.01)
  for (let s = 0; s < seeds.length; s++) {
    let cur = at(seeds, s, 'evolveSeed')
    for (let step = 0; step < stepsTotal; step++) {
      cur = stiefelRk4Step(cur, 0.01)
    }
    const finalEnergy = associatorEnergy(cur)
    const uvImag = octToImag(octMul(imagToOct(cur[0]), imagToOct(cur[1])))
    const absInner = Math.abs(dot(uvImag, cur[2]))
    const closure = verifyQuaternionClosure(cur)
    finalEnergyMax = Math.max(finalEnergyMax, finalEnergy)
    finalInnerProductMin = Math.min(finalInnerProductMin, absInner)
    maxQuaternionClosureResidual = Math.max(maxQuaternionClosureResidual, closure.maxClosureResidual)
    maxSubalgebraAssociator = Math.max(maxSubalgebraAssociator, closure.maxAssociatorSubalgebra)
  }
  check(finalEnergyMax < 1e-14, `Final E_assoc across 32 seeds ${finalEnergyMax} >= 1e-14`)
  check(finalInnerProductMin > 1 - 1e-14, `Final |<u v, w>| min ${finalInnerProductMin} <= 1 - 1e-14`)
  check(maxQuaternionClosureResidual < 1e-13, `Quaternion closure residual ${maxQuaternionClosureResidual} >= 1e-13`)
  check(maxSubalgebraAssociator < 1e-13, `Subalgebra associator ${maxSubalgebraAssociator} >= 1e-13`)

  // 1g. Paired Negative Control: identical associator gradient flow on (S^6)^3 WITHOUT Stiefel rank-3 constraint
  //     (individual unit norms only) from 8 deterministic collinear/coplanar-biased initial triples
  //     in the <u0 v0, w0> = 0 basin showing collapse into degenerate rank < 3 subspaces (det(Gram) < 1e-10)
  //     with E_assoc < 1e-14.
  const negControlCount = 8
  let negControlMaxInitUvDotW = 0
  let negControlMaxFinalEnergy = 0
  let negControlMaxFinalGramDet = 0
  let negControlMinInitialGramDet = Infinity
  for (let m = 0; m < negControlCount; m++) {
    const baseFrame = makeDeterministicSeedFrame(m + 10)
    const u0 = baseFrame[0]
    const v0 = baseFrame[1]
    const uv0 = toImag7(octToImag(octMul(imagToOct(u0), imagToOct(v0))))
    // Construct a unit vector wPerp strictly orthogonal to span{u0, v0, uv0}
    const rawPerp = baseFrame[2]
    const perpClean = toImag7(
      normalizeStrict(
        addScaled(rawPerp, -dot(rawPerp, uv0), uv0),
        `negPerp.${m}`,
      ),
    )
    let negInit: Frame3
    if (m % 2 === 0) {
      // Coplanar-biased w: w biased toward span{u0, v0} with zero component on u0*v0 and non-zero wPerp
      const a = 0.55 + 0.05 * (m / 2)
      const b = 0.45 - 0.04 * (m / 2)
      const c = Math.sqrt(1 - a * a - b * b)
      const wMix = addScaled(addScaled(u0.map((x) => a * x), b, v0), c, perpClean)
      negInit = sphereTripleRetract([u0, v0, toImag7(wMix)])
    } else {
      // Collinear-biased (u, v) with w biased away from u*v (orthogonal to u*v):
      // u and v pull together into collinear collapse (||u x v|| -> 0, rank <= 2).
      const cBias = 0.86 + 0.02 * ((m - 1) / 2)
      const vBias = toImag7(
        normalizeStrict(addScaled(u0.map((x) => cBias * x), Math.sqrt(1 - cBias * cBias), v0), `negVBias.${m}`),
      )
      const wCollinear = toImag7(
        normalizeStrict(addScaled(u0.map((x) => 0.15 * x), Math.sqrt(1 - 0.15 * 0.15), perpClean), `negWCollinear.${m}`),
      )
      negInit = sphereTripleRetract([u0, vBias, wCollinear])
    }
    const initUvDotW = Math.abs(dot(octMul(imagToOct(negInit[0]), imagToOct(negInit[1])), imagToOct(negInit[2])))
    assertNear(initUvDotW, 0, 1e-14, `Negative control ${m} <u0 v0, w0> = 0 basin`)
    negControlMaxInitUvDotW = Math.max(negControlMaxInitUvDotW, initUvDotW)
    const initGramDet = gramDet3(negInit[0], negInit[1], negInit[2])
    const initEnergy = associatorEnergy(negInit)
    check(initGramDet > 0.05, `Negative control ${m} must start full-rank, got det=${initGramDet}`)
    check(initEnergy > 0.25, `Negative control ${m} must start non-associative, got E=${initEnergy}`)
    negControlMinInitialGramDet = Math.min(negControlMinInitialGramDet, initGramDet)

    let cur = negInit
    for (let step = 0; step < 300; step++) {
      cur = sphereTripleRk4Step(cur, 0.01)
    }
    const finalE = associatorEnergy(cur)
    const finalGramDet = Math.abs(gramDet3(cur[0], cur[1], cur[2]))
    negControlMaxFinalEnergy = Math.max(negControlMaxFinalEnergy, finalE)
    negControlMaxFinalGramDet = Math.max(negControlMaxFinalGramDet, finalGramDet)
  }
  check(
    negControlMaxInitUvDotW < 1e-14,
    `Negative control (S^6)^3 basin check failed: max |<u0 v0, w0>|=${negControlMaxInitUvDotW}`,
  )
  check(
    negControlMaxFinalEnergy < 1e-14,
    `Negative control (S^6)^3 failed to cool associator: max E=${negControlMaxFinalEnergy}`,
  )
  check(
    negControlMaxFinalGramDet < 1e-10,
    `Negative control (S^6)^3 failed rank-<3 collapse: max det(Gram)=${negControlMaxFinalGramDet}`,
  )

  return {
    maxNormMultiplicativityError,
    associativeBasisTriples,
    antiAssociativeBasisTriples,
    maxIdentityDiscrepancy,
    maxGradientDiscrepancy,
    stepConvergenceErrors: [err04, err02, err01],
    stepConvergenceRatios: [ratio1, ratio2],
    maxAnalyticalLogisticDiscrepancy,
    initialEnergyMin,
    initialEnergyMax,
    finalEnergyMax,
    finalInnerProductMin,
    maxQuaternionClosureResidual,
    maxSubalgebraAssociator,
    negControlCount,
    negControlMaxInitUvDotW,
    negControlMaxFinalEnergy,
    negControlMaxFinalGramDet,
    negControlMinInitialGramDet,
  }
}

// =================================================================================================
// 2. 4D S^3 Spherical 5-Design Welch Floor (1/8) & Riemannian Relaxation to D_4
// =================================================================================================

type Vec4 = [number, number, number, number]

function buildD4IntegerRoots(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: Vec4 = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24, `Expected 24 D_4 roots, got ${roots.length}`)
  return roots
}

function buildD4NormalizedStar(): Vec4[] {
  const invSqrt2 = 1 / Math.SQRT2
  return buildD4IntegerRoots().map((r) => [r[0] * invSqrt2, r[1] * invSqrt2, r[2] * invSqrt2, r[3] * invSqrt2])
}

function buildD4TwelveAxes(): Vec4[] {
  const invSqrt2 = 1 / Math.SQRT2
  const axes: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [-1, 1]) {
        const v: Vec4 = [0, 0, 0, 0]
        v[i] = invSqrt2
        v[j] = sj * invSqrt2
        axes.push(v)
      }
    }
  }
  assert(axes.length === 12, `Expected 12 D_4 antipodal axes, got ${axes.length}`)
  return axes
}

function welchPhi4(vectors: readonly (readonly number[])[]): number {
  const count = vectors.length
  assert(count > 0, 'welchPhi4 requires non-empty vector set')
  let sum = 0
  for (let a = 0; a < count; a++) {
    const va = at(vectors, a, 'phi4.a')
    for (let b = 0; b < count; b++) {
      const ip = dot(va, at(vectors, b, 'phi4.b'))
      const ip2 = ip * ip
      sum += ip2 * ip2
    }
  }
  return assertFinite(sum / (count * count), 'welchPhi4')
}

function frobeniusDesignExcess(vectors: readonly (readonly number[])[]): number {
  const count = vectors.length
  assert(count > 0, 'frobeniusDesignExcess requires non-empty vector set')
  const scaleJ = count / 8
  let frobSq = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 4; k++) {
        for (let l = 0; l < 4; l++) {
          let tEntry = 0
          for (let a = 0; a < count; a++) {
            const va = at(vectors, a, 'frob.va')
            tEntry += at(va, i, 'vi') * at(va, j, 'vj') * at(va, k, 'vk') * at(va, l, 'vl')
          }
          const jEntry =
            ((i === j && k === l ? 1 : 0) + (i === k && j === l ? 1 : 0) + (i === l && j === k ? 1 : 0)) / 3
          const diff = tEntry - scaleJ * jEntry
          frobSq += diff * diff
        }
      }
    }
  }
  return assertFinite(frobSq / (count * count), 'frobeniusDesignExcess')
}

// Spherical-tangent Riemannian gradient of Phi_4 on (S^3)^M (identical for antipodal 2M star):
//   grad_{S^3, a} Phi_4 = (8 / M^2) sum_{b != a} (u_a . u_b)^3 (u_b - (u_a . u_b) u_a)
function welchSphericalGradient(axes: readonly Vec4[]): Vec4[] {
  const m = axes.length
  const factor = 8 / (m * m)
  const grads: Vec4[] = []
  for (let a = 0; a < m; a++) {
    const ua = at(axes, a, 'wgrad.ua')
    let g0 = 0
    let g1 = 0
    let g2 = 0
    let g3 = 0
    for (let b = 0; b < m; b++) {
      if (a === b) continue
      const ub = at(axes, b, 'wgrad.ub')
      const ip = dot(ua, ub)
      const ip3 = ip * ip * ip
      g0 += ip3 * (ub[0] - ip * ua[0])
      g1 += ip3 * (ub[1] - ip * ua[1])
      g2 += ip3 * (ub[2] - ip * ua[2])
      g3 += ip3 * (ub[3] - ip * ua[3])
    }
    grads.push([
      assertFinite(factor * g0, 'wg0'),
      assertFinite(factor * g1, 'wg1'),
      assertFinite(factor * g2, 'wg2'),
      assertFinite(factor * g3, 'wg3'),
    ])
  }
  return grads
}

function axesRetractSphere(axes: readonly Vec4[]): Vec4[] {
  return axes.map((u, idx) => {
    const n = normalizeStrict(u, `axesRetract.${idx}`)
    return [at(n, 0, 'n0'), at(n, 1, 'n1'), at(n, 2, 'n2'), at(n, 3, 'n3')]
  })
}

function axesAddScaled(axes: readonly Vec4[], scale: number, delta: readonly Vec4[]): Vec4[] {
  assert(axes.length === delta.length, 'axesAddScaled length mismatch')
  return axes.map((u, idx) => {
    const d = at(delta, idx, 'axesDelta')
    return [
      assertFinite(u[0] + scale * d[0], 'ax0'),
      assertFinite(u[1] + scale * d[1], 'ax1'),
      assertFinite(u[2] + scale * d[2], 'ax2'),
      assertFinite(u[3] + scale * d[3], 'ax3'),
    ]
  })
}

function axesNegate(grads: readonly Vec4[]): Vec4[] {
  return grads.map((g) => [-g[0], -g[1], -g[2], -g[3]])
}

function axesFrobeniusDistance(a: readonly Vec4[], b: readonly Vec4[]): number {
  assert(a.length === b.length, 'axesFrobeniusDistance length mismatch')
  let sum = 0
  for (let idx = 0; idx < a.length; idx++) {
    const ua = at(a, idx, 'ad.a')
    const ub = at(b, idx, 'ad.b')
    for (let k = 0; k < 4; k++) {
      const diff = at(ua, k, 'ad.ak') - at(ub, k, 'ad.bk')
      sum += diff * diff
    }
  }
  return Math.sqrt(assertFinite(sum, 'axesFrobeniusDistance'))
}

function welchRk4Step(axes: readonly Vec4[], stepSize: number): Vec4[] {
  const k1 = axesNegate(welchSphericalGradient(axes))
  const k2 = axesNegate(welchSphericalGradient(axesAddScaled(axes, 0.5 * stepSize, k1)))
  const k3 = axesNegate(welchSphericalGradient(axesAddScaled(axes, 0.5 * stepSize, k2)))
  const k4 = axesNegate(welchSphericalGradient(axesAddScaled(axes, stepSize, k3)))
  const next: Vec4[] = axes.map((u, idx) => {
    const d1 = at(k1, idx, 'wk1')
    const d2 = at(k2, idx, 'wk2')
    const d3 = at(k3, idx, 'wk3')
    const d4 = at(k4, idx, 'wk4')
    const coeff = stepSize / 6
    return [
      assertFinite(u[0] + coeff * (d1[0] + 2 * d2[0] + 2 * d3[0] + d4[0]), 'wr0'),
      assertFinite(u[1] + coeff * (d1[1] + 2 * d2[1] + 2 * d3[1] + d4[1]), 'wr1'),
      assertFinite(u[2] + coeff * (d1[2] + 2 * d2[2] + 2 * d3[2] + d4[2]), 'wr2'),
      assertFinite(u[3] + coeff * (d1[3] + 2 * d2[3] + 2 * d3[3] + d4[3]), 'wr3'),
    ]
  })
  return axesRetractSphere(next)
}

function makeDeterministicSphereAxes(axisCount: number, seedIndex: number, perturbD4Scale: number | null): Vec4[] {
  if (perturbD4Scale !== null) {
    assert(axisCount === 12, 'D_4 perturbation requires 12 axes')
    const d4 = buildD4TwelveAxes()
    return axesRetractSphere(
      d4.map((u, idx) => {
        const p0 = Math.sin((seedIndex + 1) * 1.91 + idx * 0.83)
        const p1 = Math.cos((seedIndex + 1) * 1.37 + idx * 1.17)
        const p2 = Math.sin((seedIndex + 2) * 2.29 - idx * 0.61)
        const p3 = Math.cos((seedIndex + 3) * 0.97 + idx * 1.73)
        return [
          u[0] + perturbD4Scale * p0,
          u[1] + perturbD4Scale * p1,
          u[2] + perturbD4Scale * p2,
          u[3] + perturbD4Scale * p3,
        ]
      }),
    )
  }
  const axes: Vec4[] = []
  for (let idx = 0; idx < axisCount; idx++) {
    const t = (seedIndex + 1) * 3.17 + (idx + 1) * 1.618033988749895
    axes.push([
      Math.sin(t) + 0.35 * Math.cos(2.7 * t + idx),
      Math.cos(1.31 * t + 0.5) - 0.25 * Math.sin(3.1 * t),
      Math.sin(1.73 * t + 1.1) + 0.3 * Math.cos(2.3 * t - idx),
      Math.cos(2.19 * t + 1.7) + 0.2 * Math.sin(1.9 * t + 2 * idx),
    ])
  }
  return axesRetractSphere(axes)
}

interface Module2Report {
  readonly maxFrobeniusIdentityDiscrepancy: number
  readonly d4Phi4: number
  readonly d4FrobeniusResidual: number
  readonly maxWelchGradientDiscrepancy: number
  readonly stepConvergenceErrors: readonly [number, number, number]
  readonly stepConvergenceRatios: readonly [number, number]
  readonly trialCount: number
  readonly trialInitialExcessMin: number
  readonly trialInitialExcessMax: number
  readonly trialFinalExcessMax: number
  readonly trialFinalFrobeniusMax: number
  readonly trialExactD4IsometryCount: number
  readonly negN8FinalPhi4: number
  readonly negN8TheoreticalFloor: number
  readonly negN12FinalPhi4: number
  readonly negN12TheoreticalFloor: number
}

function runModule2WelchSphericalDesign(): Module2Report {
  // 2a. Exact D_4 24-vector star check: Phi_4 = 72/576 = 1/8 and Frobenius residual < 1e-14
  const d4Star = buildD4NormalizedStar()
  const d4Phi4 = welchPhi4(d4Star)
  const d4FrobeniusResidual = Math.sqrt(frobeniusDesignExcess(d4Star))
  assertNear(d4Phi4, 0.125, 1e-15, 'D_4 Phi_4 = 1/8')
  check(d4FrobeniusResidual < 1e-14, `D_4 Frobenius residual ${d4FrobeniusResidual} >= 1e-14`)
  // Self-verify our D_4 pairwise-angle spectrum detector on buildD4TwelveAxes() (18 orthogonal + 48 at 60 deg)
  const d4AxesRef = buildD4TwelveAxes()
  let d4ZeroPairs = 0
  let d4HalfPairs = 0
  for (let a = 0; a < d4AxesRef.length; a++) {
    for (let b = a + 1; b < d4AxesRef.length; b++) {
      const absIp = Math.abs(dot(at(d4AxesRef, a, 'd4r.a'), at(d4AxesRef, b, 'd4r.b')))
      if (absIp < 1e-12) d4ZeroPairs++
      else if (Math.abs(absIp - 0.5) < 1e-12) d4HalfPairs++
    }
  }
  check(
    d4ZeroPairs === 18 && d4HalfPairs === 48,
    `D_4 12-axis reference spectrum expected 18/48, got ${d4ZeroPairs}/${d4HalfPairs}`,
  )

  // 2b. Verify exact Frobenius identity Phi_4(v) - 1/8 = (1/N^2) ||sum v_a^{ox 4} - (N/8) J||_F^2
  //     on D_4 plus 8 deterministic non-design configurations (including N=8, N=12, N=24)
  let maxFrobeniusIdentityDiscrepancy = Math.abs(d4Phi4 - 0.125 - frobeniusDesignExcess(d4Star))
  const trialSeeds: Vec4[][] = [
    makeDeterministicSphereAxes(12, 0, 0.25),
    makeDeterministicSphereAxes(12, 1, 0.55),
    makeDeterministicSphereAxes(12, 2, 0.9),
    makeDeterministicSphereAxes(12, 3, 1.35),
    makeDeterministicSphereAxes(12, 4, null),
    makeDeterministicSphereAxes(12, 5, null),
    makeDeterministicSphereAxes(12, 6, null),
    makeDeterministicSphereAxes(12, 7, null),
  ]
  for (const axes of trialSeeds) {
    const fullStar: Vec4[] = [...axes, ...axes.map((u): Vec4 => [-u[0], -u[1], -u[2], -u[3]])]
    const phiAxes = welchPhi4(axes)
    const phiFull = welchPhi4(fullStar)
    assertNear(phiAxes, phiFull, 1e-15, 'Antipodal 24-star equals 12-axis Phi_4')
    const frobExcess = frobeniusDesignExcess(fullStar)
    maxFrobeniusIdentityDiscrepancy = Math.max(
      maxFrobeniusIdentityDiscrepancy,
      Math.abs(phiFull - 0.125 - frobExcess),
    )
  }
  check(
    maxFrobeniusIdentityDiscrepancy < 1e-13,
    `Welch Frobenius identity discrepancy ${maxFrobeniusIdentityDiscrepancy} >= 1e-13`,
  )

  // 2c. Dual-method spherical-tangent gradient check vs central FD (h = 1e-6)
  const fdStep = 1e-6
  let maxWelchGradientDiscrepancy = 0
  for (let t = 0; t < 3; t++) {
    const axes = at(trialSeeds, t, 'wgradTrial')
    const analyticGrads = welchSphericalGradient(axes)
    for (let a = 0; a < axes.length; a++) {
      const ua = at(axes, a, 'wg.ua')
      const ga = at(analyticGrads, a, 'wg.ga')
      for (let coord = 0; coord < 4; coord++) {
        // Tangent projection of ambient coordinate basis vector e_coord onto T_{ua} S^3
        const eCoord: Vec4 = [0, 0, 0, 0]
        eCoord[coord] = 1
        const ip = at(ua, coord, 'wg.uac')
        const tang: Vec4 = [
          eCoord[0] - ip * ua[0],
          eCoord[1] - ip * ua[1],
          eCoord[2] - ip * ua[2],
          eCoord[3] - ip * ua[3],
        ]
        const plusAxes = axes.map((u, idx): Vec4 => (idx === a ? [u[0] + fdStep * tang[0], u[1] + fdStep * tang[1], u[2] + fdStep * tang[2], u[3] + fdStep * tang[3]] : u))
        const minusAxes = axes.map((u, idx): Vec4 => (idx === a ? [u[0] - fdStep * tang[0], u[1] - fdStep * tang[1], u[2] - fdStep * tang[2], u[3] - fdStep * tang[3]] : u))
        const fdDeriv = (welchPhi4(axesRetractSphere(plusAxes)) - welchPhi4(axesRetractSphere(minusAxes))) / (2 * fdStep)
        maxWelchGradientDiscrepancy = Math.max(maxWelchGradientDiscrepancy, Math.abs(at(ga, coord, 'wg.gac') - fdDeriv))
      }
    }
  }
  check(
    maxWelchGradientDiscrepancy < 1e-8,
    `Welch spherical gradient FD discrepancy ${maxWelchGradientDiscrepancy} >= 1e-8`,
  )

  // 2d. Step-size halving convergence guard: dt = 0.2, 0.1, 0.05 over fixed horizon T = 6.0
  //     Compare against fine reference dt_ref = 0.0125 at 30 checkpoints t_k = 0.2 * k
  const convHorizon = 6.0
  const convInit = at(trialSeeds, 4, 'welchConvSeed')
  const welchDts: readonly [number, number, number] = [0.2, 0.1, 0.05]
  const welchDtRef = 0.0125
  const evolveWelchCheckpoints = (initial: readonly Vec4[], dt: number): Vec4[][] => {
    const stepsPerCp = Math.round(0.2 / dt)
    assertNear(stepsPerCp * dt, 0.2, 1e-12, 'welch checkpoint divisibility')
    const totalCps = Math.round(convHorizon / 0.2)
    const cps: Vec4[][] = []
    let cur: Vec4[] = initial.map((u): Vec4 => [u[0], u[1], u[2], u[3]])
    for (let cp = 0; cp < totalCps; cp++) {
      for (let step = 0; step < stepsPerCp; step++) {
        cur = welchRk4Step(cur, dt)
      }
      cps.push(cur)
    }
    return cps
  }
  const welchRefCps = evolveWelchCheckpoints(convInit, welchDtRef)
  const welchConvErrors: number[] = []
  for (const dt of welchDts) {
    const cps = evolveWelchCheckpoints(convInit, dt)
    let maxErr = 0
    for (let k = 0; k < cps.length; k++) {
      maxErr = Math.max(maxErr, axesFrobeniusDistance(at(cps, k, 'wcp'), at(welchRefCps, k, 'wref')))
    }
    welchConvErrors.push(maxErr)
  }
  const wErr20 = at(welchConvErrors, 0, 'wErr20')
  const wErr10 = at(welchConvErrors, 1, 'wErr10')
  const wErr05 = at(welchConvErrors, 2, 'wErr05')
  const wRatio1 = safeDivide(wErr20, wErr10, 'welchRatio1')
  const wRatio2 = safeDivide(wErr10, wErr05, 'welchRatio2')
  check(
    (wErr10 < wErr20 / 8 || wErr10 < 1e-9) && (wErr05 < wErr10 / 8 || wErr05 < 1e-9),
    `Welch step-size convergence failed: errs=[${wErr20}, ${wErr10}, ${wErr05}]`,
  )

  // 2e. Relax all 8 trials on (S^3)^12 to exact spherical 5-design (Phi_4 - 1/8 < 1e-12)
  //     using deterministic Riemannian Barzilai-Borwein gradient descent with Armijo backtracking
  const axesDot = (a: readonly Vec4[], b: readonly Vec4[]): number => {
    let sum = 0
    for (let idx = 0; idx < a.length; idx++) {
      sum += dot(at(a, idx, 'axd.a'), at(b, idx, 'axd.b'))
    }
    return assertFinite(sum, 'axesDot')
  }
  const axesDiff = (a: readonly Vec4[], b: readonly Vec4[]): Vec4[] =>
    a.map((u, idx): Vec4 => {
      const v = at(b, idx, 'axdf.b')
      return [u[0] - v[0], u[1] - v[1], u[2] - v[2], u[3] - v[3]]
    })
  const relaxWelchBbArmijo = (initial: readonly Vec4[], maxSteps: number, stopExcess: number, label: string): Vec4[] => {
    let cur: Vec4[] = initial.map((u): Vec4 => [u[0], u[1], u[2], u[3]])
    let curPhi = welchPhi4(cur)
    let curGrad = welchSphericalGradient(cur)
    let alpha = 2.0
    for (let step = 0; step < maxSteps; step++) {
      if (stopExcess > 0 && curPhi - 0.125 < stopExcess) break
      const gradNormSq = axesDot(curGrad, curGrad)
      if (gradNormSq < 1e-26) break
      let stepAlpha = alpha
      let accepted = false
      let nextAxes: Vec4[] = cur
      let nextPhi = curPhi
      for (let bt = 0; bt < 45; bt++) {
        const candidate = axesRetractSphere(axesAddScaled(cur, -stepAlpha, curGrad))
        const candPhi = welchPhi4(candidate)
        if (candPhi <= curPhi - 1e-4 * stepAlpha * gradNormSq) {
          nextAxes = candidate
          nextPhi = candPhi
          accepted = true
          break
        }
        stepAlpha *= 0.5
      }
      if (!accepted) {
        // Only allow early stop if already at float64 function-value ULP stationary precision (||grad|| < 1e-8)
        assert(gradNormSq < 1e-16, `Armijo backtracking failed on ${label} step ${step} with gradNormSq=${gradNormSq}`)
        break
      }
      const nextGrad = welchSphericalGradient(nextAxes)
      const sVec = axesDiff(nextAxes, cur)
      const yVec = axesDiff(nextGrad, curGrad)
      const sy = axesDot(sVec, yVec)
      const ss = axesDot(sVec, sVec)
      const yy = axesDot(yVec, yVec)
      if (sy > 1e-26 && yy > 1e-26) {
        const bbStep = step % 2 === 0 ? ss / sy : sy / yy
        alpha = Number.isFinite(bbStep) && bbStep > 0.1 && bbStep < 1e7 ? bbStep : 2.0
      } else {
        alpha = 2.0
      }
      cur = nextAxes
      curPhi = nextPhi
      curGrad = nextGrad
    }
    return cur
  }

  let trialInitialExcessMin = Infinity
  let trialInitialExcessMax = -Infinity
  let trialFinalExcessMax = 0
  let trialFinalFrobeniusMax = 0
  let trialExactD4IsometryCount = 0
  for (let t = 0; t < trialSeeds.length; t++) {
    const seed = at(trialSeeds, t, 'relaxSeed')
    const initExcess = welchPhi4(seed) - 0.125
    trialInitialExcessMin = Math.min(trialInitialExcessMin, initExcess)
    trialInitialExcessMax = Math.max(trialInitialExcessMax, initExcess)
    const relaxed = relaxWelchBbArmijo(seed, 4000, 1e-14, `Welch trial ${t}`)
    const finalExcess = welchPhi4(relaxed) - 0.125
    const finalFrob = Math.sqrt(frobeniusDesignExcess(relaxed))
    trialFinalExcessMax = Math.max(trialFinalExcessMax, finalExcess)
    trialFinalFrobeniusMax = Math.max(trialFinalFrobeniusMax, finalFrob)
    // Check whether pairwise |u_a . u_b| matches exact D_4 spectrum {0 (x18 pairs), 0.5 (x48 pairs)}
    let zeroPairs = 0
    let halfPairs = 0
    for (let a = 0; a < relaxed.length; a++) {
      for (let b = a + 1; b < relaxed.length; b++) {
        const absIp = Math.abs(dot(at(relaxed, a, 'd4c.a'), at(relaxed, b, 'd4c.b')))
        if (absIp < 1e-4) zeroPairs++
        else if (Math.abs(absIp - 0.5) < 1e-4) halfPairs++
      }
    }
    if (zeroPairs === 18 && halfPairs === 48) {
      trialExactD4IsometryCount++
    }
  }
  check(trialFinalExcessMax < 1e-12, `Welch 12-axis relaxation failed: max excess ${trialFinalExcessMax} >= 1e-12`)
  check(trialFinalFrobeniusMax < 1e-6, `Welch 12-axis tensor Frobenius residual ${trialFinalFrobeniusMax} >= 1e-6`)

  // 2f. Paired Negative Controls using the EXACT same Riemannian BB+Armijo optimizer:
  //     N = 8 (4 antipodal axes, antipodal floor 2/8 = 1/4 = 0.25) and
  //     N = 12 (6 antipodal axes, antipodal floor 2/12 = 1/6 = 0.166667)
  const negN8Axes = relaxWelchBbArmijo(makeDeterministicSphereAxes(4, 11, null), 4000, 0, 'NegControl N=8')
  const negN8FinalPhi4 = welchPhi4(negN8Axes)
  const negN8TheoreticalFloor = 0.25
  check(
    negN8FinalPhi4 >= negN8TheoreticalFloor - 1e-12,
    `Negative control N=8 violated antipodal floor 1/4: got ${negN8FinalPhi4}`,
  )
  assertNear(negN8FinalPhi4, 0.25, 1e-10, 'N=8 converges to orthogonal hypercube floor 1/4')
  check(negN8FinalPhi4 > 0.125 + 0.12, 'N=8 stays strictly 2x above Welch 1/8 floor')

  const negN12Axes = relaxWelchBbArmijo(makeDeterministicSphereAxes(6, 17, null), 4000, 0, 'NegControl N=12')
  const negN12FinalPhi4 = welchPhi4(negN12Axes)
  const negN12TheoreticalFloor = 1 / 6
  check(
    negN12FinalPhi4 >= negN12TheoreticalFloor - 1e-12,
    `Negative control N=12 violated antipodal floor 1/6: got ${negN12FinalPhi4}`,
  )
  check(negN12FinalPhi4 > 0.125 + 0.04, 'N=12 stays strictly above Welch 1/8 floor')

  return {
    maxFrobeniusIdentityDiscrepancy,
    d4Phi4,
    d4FrobeniusResidual,
    maxWelchGradientDiscrepancy,
    stepConvergenceErrors: [wErr20, wErr10, wErr05],
    stepConvergenceRatios: [wRatio1, wRatio2],
    trialCount: trialSeeds.length,
    trialInitialExcessMin,
    trialInitialExcessMax,
    trialFinalExcessMax,
    trialFinalFrobeniusMax,
    trialExactD4IsometryCount,
    negN8FinalPhi4,
    negN8TheoreticalFloor,
    negN12FinalPhi4,
    negN12TheoreticalFloor,
  }
}

// =================================================================================================
// 3. 9-Substrate Variational Free-Energy Landscape, Pareto Frontier & Weight-Ablation Phase Diagram
// =================================================================================================

type DefectVector = readonly [number, number, number, number, number]
type GrowthClass = 'finite' | 'polynomial' | 'exponential'

interface SubstrateProfile {
  readonly id: string
  readonly label: string
  readonly fourCyclesPerVertex: number
  readonly commutingGeneratorPairs: number | null
  readonly sixCyclesPerVertex: number | null
  readonly computedShells: readonly number[]
  readonly growthClass: GrowthClass
  readonly asymptoticBranching: number
  readonly branchingNote: string
  readonly dihedralDegrees: number | null // null for Bethe24 (m = infinity, zero commuting walls)
  readonly flatBoundaryDimension: number
  readonly hasNonCompactFlatBoundary: boolean
  readonly boundaryDescription: string
  readonly isotropyError: number | null // null for Bethe24 (geometrically NaN: no ambient Euclidean star -> d_iso = 1.0)
  readonly defects: DefectVector // [d_bind, d_rel, d_iso, d_wall, d_pinch]
}

// Exact SO(d)-invariant normalized Welch rank-4 isotropy excess (unified with Module 2 Frobenius identity):
//   welchNormExcess(V, d) = (d * (d + 2) / 3) * (Phi_4(V) - 3 / (d * (d + 2)))
//                         = (d * (d + 2) / (3 * N^2)) * ||sum_a v_a^{ox 4} - (3 N / (d(d+2))) J||_F^2
// Using cos^2 = (v_a . v_b)^2 / (||v_a||^2 ||v_b||^2) avoids sqrt rounding on exact integer stars.
function welchNormExcess(vectors: readonly (readonly number[])[], dim: number): number {
  const count = vectors.length
  assert(count > 0, 'welchNormExcess requires non-empty vector set')
  assert(dim >= 2, 'welchNormExcess requires dim >= 2')
  const normsSq: number[] = []
  for (let a = 0; a < count; a++) {
    const va = at(vectors, a, 'wne.va')
    assert(va.length === dim, `welchNormExcess vector ${a} dimension ${va.length} !== ${dim}`)
    const nsq = normSquared(va)
    assert(nsq > 1e-24, `welchNormExcess near-zero vector ${a} (refusing silent clamp)`)
    normsSq.push(nsq)
  }
  let sum = 0
  for (let a = 0; a < count; a++) {
    const va = at(vectors, a, 'wne.a')
    const naSq = at(normsSq, a, 'wne.na')
    for (let b = 0; b < count; b++) {
      const vb = at(vectors, b, 'wne.b')
      const nbSq = at(normsSq, b, 'wne.nb')
      const ip = dot(va, vb)
      const cosSq = safeDivide(ip * ip, naSq * nbSq, 'wne.cosSq')
      sum += cosSq * cosSq
    }
  }
  const phi4 = assertFinite(sum / (count * count), 'wne.phi4')
  const floor = 3 / (dim * (dim + 2))
  const excess = assertFinite(((dim * (dim + 2)) / 3) * (phi4 - floor), 'wne.excess')
  assert(excess >= -1e-14, `welchNormExcess violated Welch lower bound: ${excess}`)
  return excess
}

function gravitonPolarizations(spatialDimension: number): number {
  if (spatialDimension < 2) return 0
  return ((spatialDimension + 1) * (spatialDimension - 2)) / 2
}

function ehrenfestOrbitalStiffnessFactor(spatialDimension: number): number {
  if (spatialDimension < 2) return -1
  return 4 - spatialDimension
}

function matMulInt(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const n = a.length
  const out: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    const aRow = at(a, i, 'mmi.a')
    const oRow = at(out, i, 'mmi.o')
    for (let k = 0; k < n; k++) {
      const aik = at(aRow, k, 'mmi.aik')
      if (aik === 0) continue
      const bRow = at(b, k, 'mmi.b')
      for (let j = 0; j < n; j++) {
        oRow[j] = at(oRow, j, 'mmi.oj') + aik * at(bRow, j, 'mmi.bkj')
      }
    }
  }
  return out
}

function mod3(value: number): number {
  const r = value % 3
  return r < 0 ? r + 3 : r
}

function matMulMod3(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const n = a.length
  const out: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    const aRow = at(a, i, 'mm3.a')
    const oRow = at(out, i, 'mm3.o')
    for (let k = 0; k < n; k++) {
      const aik = at(aRow, k, 'mm3.aik')
      if (aik === 0) continue
      const bRow = at(b, k, 'mm3.b')
      for (let j = 0; j < n; j++) {
        oRow[j] = mod3(at(oRow, j, 'mm3.oj') + aik * at(bRow, j, 'mm3.bkj'))
      }
    }
  }
  return out
}

function matKey(m: readonly (readonly number[])[]): string {
  return m.map((r) => r.join(',')).join(';')
}

function identityMatrix(n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
}

function matVecInt(m: readonly (readonly number[])[], v: readonly number[]): number[] {
  return m.map((row) => {
    let sum = 0
    for (let j = 0; j < v.length; j++) {
      sum += at(row, j, 'mv.r') * at(v, j, 'mv.v')
    }
    return sum
  })
}

function lorentzDot(u: readonly number[], v: readonly number[]): number {
  assert(u.length === v.length && u.length >= 2, 'lorentzDot dimension mismatch')
  let sum = 0
  const last = u.length - 1
  for (let i = 0; i < last; i++) {
    sum += at(u, i, 'ld.u') * at(v, i, 'ld.v')
  }
  return sum - at(u, last, 'ld.ut') * at(v, last, 'ld.vt')
}

function buildW24LorentzMatricesInt(): number[][][] {
  const roots = buildD4IntegerRoots()
  const eta: readonly number[] = [1, 1, 1, 1, -1]
  return roots.map((r) => {
    const n: readonly number[] = [r[0], r[1], r[2], r[3], 1]
    assert(lorentzDot(n, n) === 1, 'W24 facet normal must satisfy <n,n>=1')
    return Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => (i === j ? 1 : 0) - 2 * at(n, i, 'w24.ni') * at(n, j, 'w24.nj') * at(eta, j, 'w24.ej')),
    )
  })
}

// Dual-method root solver for {4,3,6} Steinberg cubic P(lambda) = lambda^3 - 4 lambda^2 - 4 lambda + 7 = 0
function solveHyp3D436BranchingRate(): number {
  const poly = (x: number): number => x * x * x - 4 * x * x - 4 * x + 7
  const dpoly = (x: number): number => 3 * x * x - 8 * x - 4

  let xNewton = 5.0
  for (let iter = 0; iter < 30; iter++) {
    xNewton = xNewton - safeDivide(poly(xNewton), dpoly(xNewton), 'hyp436Newton')
  }

  let lo = 4.0
  let hi = 5.0
  assert(poly(lo) < 0 && poly(hi) > 0, 'Hyp3D_436 cubic bracket invalid')
  for (let iter = 0; iter < 60; iter++) {
    const mid = 0.5 * (lo + hi)
    if (poly(mid) < 0) lo = mid
    else hi = mid
  }
  const xBisect = 0.5 * (lo + hi)
  const closedForm = (3 + Math.sqrt(37)) / 2
  assertNear(xNewton, xBisect, 1e-14, 'Hyp3D_436 lambda Newton vs bisection')
  assertNear(xNewton, closedForm, 1e-14, 'Hyp3D_436 lambda vs (3+sqrt(37))/2')
  assertNear(poly(xNewton), 0, 1e-12, 'Hyp3D_436 cubic residual')
  return xNewton
}

interface DirectGraphAudit {
  readonly octRotationInvarianceDiff: number
  readonly z3Shells: readonly number[]
  readonly d4FlatShells: readonly number[]
  readonly betheShells: readonly number[]
  readonly wd4Order: number
  readonly wd4CommutingPairs: number
  readonly wd4FourCycles: number
  readonly w24Mod3CommutingPairs: number
  readonly w24Mod3FourCycles: number
  readonly w24Mod3CuspPeriod: number
  readonly hyp3D344Shells: readonly number[]
  readonly hyp3D436Shells: readonly number[]
  readonly hyp3D436SixCycles: number
  readonly hyp3D436Lambda: number
  readonly hyp5D33343Shells: readonly number[]
  readonly hyp5D33343CommutingPairs: number
  readonly hyp5D33343DualFourCycles: number
  readonly hyp5D33343S3OverS2: number
  readonly hyp5D33343SubmultUpperBound: number
  readonly hyp4D3434Shells: readonly number[]
  readonly hyp4D3434CommutingPairs: number
}

function buildNineSubstrates(): { substrates: SubstrateProfile[]; graphAudit: DirectGraphAudit } {
  // ---- A. Exact tangent-star unit/integer normal sets & SO(d)-invariant Welch rank-4 excess ----
  const z3Normals: readonly (readonly number[])[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const octNormals: number[][] = []
  for (const s0 of [-1, 1]) {
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        octNormals.push([s0, s1, s2])
      }
    }
  }
  const orthoplex5Normals: number[][] = []
  for (let mask = 0; mask < 32; mask++) {
    orthoplex5Normals.push([
      (mask & 1) !== 0 ? 1 : -1,
      (mask & 2) !== 0 ? 1 : -1,
      (mask & 4) !== 0 ? 1 : -1,
      (mask & 8) !== 0 ? 1 : -1,
      (mask & 16) !== 0 ? 1 : -1,
    ])
  }
  const d4Normals = buildD4IntegerRoots()

  const isoZ3 = welchNormExcess(z3Normals, 3)
  const isoOct = welchNormExcess(octNormals, 3)
  const isoD4 = welchNormExcess(d4Normals, 4)
  const iso5D = welchNormExcess(orthoplex5Normals, 5)
  assertNear(isoZ3, 2 / 3, 1e-14, 'Z^3 normalized Welch rank-4 excess = 2/3')
  assertNear(isoOct, 8 / 27, 1e-14, '{3,4,4} octahedral normalized Welch rank-4 excess = 8/27')
  assertNear(isoD4, 0.0, 1e-14, 'D_4 normalized Welch rank-4 excess = 0')
  assertNear(iso5D, 16 / 75, 1e-14, '5D 5-orthoplex normalized Welch rank-4 excess = 16/75')
  check(isoOct < isoZ3, 'Octahedral {3,4,4} star (8/27) must be strictly more isotropic than cubic Z^3 (2/3)')
  check(iso5D > 0.21, '5D 5-orthoplex star must have strictly positive rank-4 isotropy excess (16/75)')

  // Direct SO(3) rotation-invariance check: rotate 8 octahedral normals by 45 deg in (x_0, x_1)
  const c45 = Math.SQRT1_2
  const octRotated = octNormals.map((v) => {
    const x0 = at(v, 0, 'rot.x0')
    const x1 = at(v, 1, 'rot.x1')
    const x2 = at(v, 2, 'rot.x2')
    return [c45 * x0 - c45 * x1, c45 * x0 + c45 * x1, x2]
  })
  const octRotationInvarianceDiff = Math.abs(welchNormExcess(octRotated, 3) - isoOct)
  check(
    octRotationInvarianceDiff < 1e-14,
    `Normalized Welch rank-4 excess failed SO(3) 45-deg rotation invariance: diff=${octRotationInvarianceDiff}`,
  )

  // ---- B. Direct graph/group invariant computations for all 9 benchmark substrates ----

  // 1) Z3_flat: exact integer lattice BFS (depth 4) + 4-cycles + dihedral angle from cube normals
  const z3Visited = new Map<string, number>([['0,0,0', 0]])
  let z3Frontier: number[][] = [[0, 0, 0]]
  const z3Shells: number[] = [1]
  for (let d = 1; d <= 4; d++) {
    const next: number[][] = []
    for (const u of z3Frontier) {
      for (const g of z3Normals) {
        const v = [at(u, 0, 'z3u0') + at(g, 0, 'z3g0'), at(u, 1, 'z3u1') + at(g, 1, 'z3g1'), at(u, 2, 'z3u2') + at(g, 2, 'z3g2')]
        const key = v.join(',')
        if (!z3Visited.has(key)) {
          z3Visited.set(key, d)
          next.push(v)
        }
      }
    }
    z3Shells.push(next.length)
    z3Frontier = next
  }
  check(
    z3Shells.join(',') === '1,6,18,38,66',
    `Z3_flat depth-4 shells expected 1,6,18,38,66, got ${z3Shells.join(',')}`,
  )
  const z3Common = new Map<string, number>()
  for (const g1 of z3Normals) {
    for (const g2 of z3Normals) {
      const v = [at(g1, 0, 'z10') + at(g2, 0, 'z20'), at(g1, 1, 'z11') + at(g2, 1, 'z21'), at(g1, 2, 'z12') + at(g2, 2, 'z22')]
      const key = v.join(',')
      if (key === '0,0,0') continue
      z3Common.set(key, (z3Common.get(key) ?? 0) + 1)
    }
  }
  let z3FourCycles = 0
  for (const c of z3Common.values()) z3FourCycles += (c * (c - 1)) / 2
  check(z3FourCycles === 12, `Z3_flat exact 4-cycles expected 12, got ${z3FourCycles}`)
  let z3DihedralDeg = 0
  for (let a = 0; a < z3Normals.length; a++) {
    for (let b = a + 1; b < z3Normals.length; b++) {
      const ip = dot(at(z3Normals, a, 'z3da'), at(z3Normals, b, 'z3db'))
      if (Math.abs(ip) < 1 - 1e-12) {
        z3DihedralDeg = Math.round((Math.acos(-ip) * 180) / Math.PI)
      }
    }
  }
  check(z3DihedralDeg === 90, `Z3_flat adjacent dihedral angle expected 90, got ${z3DihedralDeg}`)

  // 2) D4_flat: exact D_4 lattice BFS (depth 4) + 4-cycles + 24-cell Euclidean dihedral angle
  const d4Visited = new Map<string, number>([['0,0,0,0', 0]])
  let d4Frontier: number[][] = [[0, 0, 0, 0]]
  const d4FlatShells: number[] = [1]
  for (let d = 1; d <= 4; d++) {
    const next: number[][] = []
    for (const u of d4Frontier) {
      for (const r of d4Normals) {
        const v = [at(u, 0, 'd4u0') + r[0], at(u, 1, 'd4u1') + r[1], at(u, 2, 'd4u2') + r[2], at(u, 3, 'd4u3') + r[3]]
        const key = v.join(',')
        if (!d4Visited.has(key)) {
          d4Visited.set(key, d)
          next.push(v)
        }
      }
    }
    d4FlatShells.push(next.length)
    d4Frontier = next
  }
  check(
    d4FlatShells.join(',') === '1,24,144,456,1056',
    `D4_flat depth-4 shells expected 1,24,144,456,1056 (16r^3+8r), got ${d4FlatShells.join(',')}`,
  )
  const d4Common = new Map<string, number>()
  for (const r1 of d4Normals) {
    for (const r2 of d4Normals) {
      const v = [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2], r1[3] + r2[3]]
      const key = v.join(',')
      if (key === '0,0,0,0') continue
      d4Common.set(key, (d4Common.get(key) ?? 0) + 1)
    }
  }
  let d4FlatFourCycles = 0
  for (const c of d4Common.values()) d4FlatFourCycles += (c * (c - 1)) / 2
  check(d4FlatFourCycles === 1128, `D4_flat exact 4-cycles expected 1128 (672 norm-2 + 360 norm-4 + 96 norm-6), got ${d4FlatFourCycles}`)
  let d4MaxAdjCos = -2
  for (let a = 0; a < d4Normals.length; a++) {
    for (let b = a + 1; b < d4Normals.length; b++) {
      const c = dot(at(d4Normals, a, 'd4da'), at(d4Normals, b, 'd4db')) / 2
      if (c < 1 - 1e-12 && c > d4MaxAdjCos) d4MaxAdjCos = c
    }
  }
  const d4FlatDihedralDeg = Math.round((Math.acos(-d4MaxAdjCos) * 180) / Math.PI)
  check(d4FlatDihedralDeg === 120, `D4_flat 24-cell Euclidean dihedral expected 120, got ${d4FlatDihedralDeg}`)

  // 3) Bethe24: exact reduced-word BFS of C_2^{*24} to depth 3 + 0 four-cycles
  const betheVisited = new Set<string>([''])
  let betheFrontier: { key: string; lastGen: number }[] = [{ key: '', lastGen: -1 }]
  const betheShells: number[] = [1]
  const betheDepth2Common = new Map<string, number>()
  for (let d = 1; d <= 3; d++) {
    const next: { key: string; lastGen: number }[] = []
    for (const node of betheFrontier) {
      for (let g = 0; g < 24; g++) {
        if (g === node.lastGen) continue
        const key = node.key.length === 0 ? String(g) : `${node.key}.${g}`
        if (d === 2) {
          betheDepth2Common.set(key, (betheDepth2Common.get(key) ?? 0) + 1)
        }
        assert(!betheVisited.has(key), `Bethe24 reduced word collision on ${key}`)
        betheVisited.add(key)
        next.push({ key, lastGen: g })
      }
    }
    betheShells.push(next.length)
    betheFrontier = next
  }
  check(
    betheShells.join(',') === '1,24,552,12696',
    `Bethe24 depth-3 shells expected 1,24,552,12696, got ${betheShells.join(',')}`,
  )
  let betheFourCycles = 0
  for (const c of betheDepth2Common.values()) betheFourCycles += (c * (c - 1)) / 2
  check(betheFourCycles === 0, `Bethe24 exact 4-cycles expected 0, got ${betheFourCycles}`)
  const betheBranching = safeDivide(at(betheShells, 3, 'bs3'), at(betheShells, 2, 'bs2'), 'betheBranch')
  assertNear(betheBranching, 23.0, 1e-14, 'Bethe24 branching rate = 23')

  // 4) WD4_finite: exact integer 4x4 reflections across the 12 D_4 positive roots -> full BFS order 192
  const d4PosRoots: number[][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [-1, 1]) {
        const v = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        d4PosRoots.push(v)
      }
    }
  }
  assert(d4PosRoots.length === 12, 'Expected 12 D_4 positive roots')
  const wd4Refls: number[][][] = d4PosRoots.map((r) =>
    Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => (i === j ? 1 : 0) - at(r, i, 'wri') * at(r, j, 'wrj')),
    ),
  )
  const id4Key = matKey(identityMatrix(4))
  for (let a = 0; a < wd4Refls.length; a++) {
    check(matKey(matMulInt(at(wd4Refls, a, 'wra'), at(wd4Refls, a, 'wra2'))) === id4Key, `WD4 s_${a}^2 = I`)
  }
  let wd4CommutingPairs = 0
  let wd4SixtyDegPairs = 0
  for (let a = 0; a < wd4Refls.length; a++) {
    for (let b = a + 1; b < wd4Refls.length; b++) {
      const ab = matKey(matMulInt(at(wd4Refls, a, 'wca'), at(wd4Refls, b, 'wcb')))
      const ba = matKey(matMulInt(at(wd4Refls, b, 'wcb2'), at(wd4Refls, a, 'wca2')))
      if (ab === ba) wd4CommutingPairs++
      const absCos = Math.abs(dot(at(d4PosRoots, a, 'wda'), at(d4PosRoots, b, 'wdb'))) / 2
      if (Math.abs(absCos - 0.5) < 1e-12) wd4SixtyDegPairs++
    }
  }
  check(wd4CommutingPairs === 18, `WD4 commuting reflection pairs expected 18, got ${wd4CommutingPairs}`)
  check(wd4SixtyDegPairs === 48, `WD4 60-deg mirror pairs expected 48, got ${wd4SixtyDegPairs}`)
  const wd4Visited = new Map<string, number>([[id4Key, 0]])
  let wd4Frontier: number[][][] = [identityMatrix(4)]
  const wd4Shells: number[] = [1]
  while (wd4Frontier.length > 0) {
    const next: number[][][] = []
    const nextDepth = wd4Shells.length
    for (const g of wd4Frontier) {
      for (const s of wd4Refls) {
        const prod = matMulInt(g, s)
        const key = matKey(prod)
        if (!wd4Visited.has(key)) {
          wd4Visited.set(key, nextDepth)
          next.push(prod)
        }
      }
    }
    if (next.length > 0) wd4Shells.push(next.length)
    wd4Frontier = next
  }
  const wd4Order = wd4Visited.size
  check(wd4Order === 192, `WD4 exact finite group order expected 192, got ${wd4Order}`)
  const wd4Common = new Map<string, number>()
  for (let a = 0; a < wd4Refls.length; a++) {
    for (let b = 0; b < wd4Refls.length; b++) {
      if (a === b) continue
      const key = matKey(matMulInt(at(wd4Refls, a, 'w4a'), at(wd4Refls, b, 'w4b')))
      assert(key !== id4Key, 'Distinct WD4 reflections cannot multiply to I')
      wd4Common.set(key, (wd4Common.get(key) ?? 0) + 1)
    }
  }
  let wd4FourCycles = 0
  for (const c of wd4Common.values()) wd4FourCycles += (c * (c - 1)) / 2
  check(wd4FourCycles === 114, `WD4 exact 4-cycles per vertex expected 114, got ${wd4FourCycles}`)

  // 5) W24_mod3: exact 5x5 Lorentzian reflections mod 3 -> 108 commuting pairs, 300 4-cycles, T^3 period-3 cusp
  const w24IntRefls = buildW24LorentzMatricesInt()
  const w24Mod3Refls = w24IntRefls.map((m) => m.map((row) => row.map((val) => mod3(val))))
  const id5Key = matKey(identityMatrix(5))
  const w24Mod3GenKeys = new Set<string>()
  for (let a = 0; a < w24Mod3Refls.length; a++) {
    const ma = at(w24Mod3Refls, a, 'm3a')
    w24Mod3GenKeys.add(matKey(ma))
    check(matKey(matMulMod3(ma, ma)) === id5Key, `W24_mod3 R_${a}^2 = I mod 3`)
  }
  check(w24Mod3GenKeys.size === 24, `W24_mod3 must have 24 distinct generators, got ${w24Mod3GenKeys.size}`)
  let w24Mod3CommutingPairs = 0
  for (let a = 0; a < w24Mod3Refls.length; a++) {
    for (let b = a + 1; b < w24Mod3Refls.length; b++) {
      const ab = matKey(matMulMod3(at(w24Mod3Refls, a, 'm3ca'), at(w24Mod3Refls, b, 'm3cb')))
      const ba = matKey(matMulMod3(at(w24Mod3Refls, b, 'm3cb2'), at(w24Mod3Refls, a, 'm3ca2')))
      if (ab === ba) w24Mod3CommutingPairs++
    }
  }
  check(
    w24Mod3CommutingPairs === 108,
    `W24_mod3 commuting pairs expected 108 (96 adj + 12 antipodal), got ${w24Mod3CommutingPairs}`,
  )
  const w24Mod3Common = new Map<string, number>()
  for (let a = 0; a < w24Mod3Refls.length; a++) {
    for (let b = 0; b < w24Mod3Refls.length; b++) {
      if (a === b) continue
      const key = matKey(matMulMod3(at(w24Mod3Refls, a, 'm34a'), at(w24Mod3Refls, b, 'm34b')))
      assert(key !== id5Key && !w24Mod3GenKeys.has(key), 'W24_mod3 depth-2 product unexpectedly hit depth 0 or 1')
      w24Mod3Common.set(key, (w24Mod3Common.get(key) ?? 0) + 1)
    }
  }
  let w24Mod3FourCycles = 0
  for (const c of w24Mod3Common.values()) w24Mod3FourCycles += (c * (c - 1)) / 2
  check(w24Mod3FourCycles === 300, `W24_mod3 exact 4-cycles per vertex expected 300, got ${w24Mod3FourCycles}`)
  // Direct cusp-period verification on ideal vertex p_inf = (1, 0, 0, 0, 1):
  // The 6 facets through p_inf are roots with r_0 = +1, forming 3 opposite pairs whose products T1, T2, T3
  // generate Z^3 translations over Z (non-compact E^3 cusp) and (Z/3)^3 mod 3 (compact flat 3-torus T^3).
  const rootIndex = (target: readonly [number, number, number, number]): number => {
    const idx = d4Normals.findIndex(
      (r) => r[0] === target[0] && r[1] === target[1] && r[2] === target[2] && r[3] === target[3],
    )
    assert(idx >= 0, `D_4 root [${target.join(',')}] not found`)
    return idx
  }
  const cuspPairs: readonly (readonly [number, number])[] = [
    [rootIndex([1, 1, 0, 0]), rootIndex([1, -1, 0, 0])],
    [rootIndex([1, 0, 1, 0]), rootIndex([1, 0, -1, 0])],
    [rootIndex([1, 0, 0, 1]), rootIndex([1, 0, 0, -1])],
  ]
  const cuspTransInt = cuspPairs.map(([i, j]) => matMulInt(at(w24IntRefls, i, 'ci'), at(w24IntRefls, j, 'cj')))
  const cuspTransMod3 = cuspPairs.map(([i, j]) => matMulMod3(at(w24Mod3Refls, i, 'cm3i'), at(w24Mod3Refls, j, 'cm3j')))
  for (let axis = 0; axis < 3; axis++) {
    const tInt = at(cuspTransInt, axis, 'cti')
    const tInt3 = matMulInt(matMulInt(tInt, tInt), tInt)
    check(matKey(tInt3) !== id5Key, `Hyp4D_3434 cusp translation T_${axis} must have infinite order over Z`)
    const tM3 = at(cuspTransMod3, axis, 'ctm3')
    const tM3Sq = matMulMod3(tM3, tM3)
    const tM3Cube = matMulMod3(tM3Sq, tM3)
    check(
      matKey(tM3) !== id5Key && matKey(tM3Sq) !== id5Key && matKey(tM3Cube) === id5Key,
      `W24_mod3 cusp translation T_${axis} must have exact period 3 (compact T^3)`,
    )
  }
  for (let a = 0; a < 3; a++) {
    for (let b = a + 1; b < 3; b++) {
      const ab = matKey(matMulMod3(at(cuspTransMod3, a, 'cma'), at(cuspTransMod3, b, 'cmb')))
      const ba = matKey(matMulMod3(at(cuspTransMod3, b, 'cmb2'), at(cuspTransMod3, a, 'cma2')))
      check(ab === ba, `W24_mod3 cusp translations T_${a}, T_${b} commute on T^3`)
    }
  }
  const w24Mod3CuspPeriod = 3

  // 6) Hyp3D_344: 8 exact integer 4x4 Lorentzian reflections n_a = (±1,±1,±1, 1) (<n,n>=2) -> BFS depth 4
  const n344 = octNormals.map((s) => [at(s, 0, 'o0'), at(s, 1, 'o1'), at(s, 2, 'o2'), 1])
  let adj344Pairs = 0
  let adj344DihedralDeg = 0
  for (let a = 0; a < n344.length; a++) {
    const na = at(n344, a, 'n344a')
    assert(lorentzDot(na, na) === 2, 'Hyp3D_344 facet norm must be 2')
    for (let b = a + 1; b < n344.length; b++) {
      const ip = lorentzDot(na, at(n344, b, 'n344b'))
      if (ip === 0) {
        adj344Pairs++
        adj344DihedralDeg = Math.round((Math.acos(-ip / 2) * 180) / Math.PI)
      }
    }
  }
  check(adj344Pairs === 12 && adj344DihedralDeg === 90, `Hyp3D_344 expected 12 orthogonal pairs (90 deg), got ${adj344Pairs}/${adj344DihedralDeg}`)
  const reflect344 = (v: readonly number[], n: readonly number[]): number[] => {
    const ip = lorentzDot(n, v)
    return [
      at(v, 0, 'r344.0') - ip * at(n, 0, 'n344.0'),
      at(v, 1, 'r344.1') - ip * at(n, 1, 'n344.1'),
      at(v, 2, 'r344.2') - ip * at(n, 2, 'n344.2'),
      at(v, 3, 'r344.3') - ip * at(n, 3, 'n344.3'),
    ]
  }
  const c0_344: readonly number[] = [0, 0, 0, 1]
  const vis344 = new Map<string, number>([[c0_344.join(','), 0]])
  const shells344Vecs: number[][][] = [[Array.from(c0_344)]]
  for (let d = 1; d <= 4; d++) {
    const prev = at(shells344Vecs, d - 1, 's344prev')
    const next: number[][] = []
    for (const u of prev) {
      for (const n of n344) {
        const v = reflect344(u, n)
        const key = v.join(',')
        if (!vis344.has(key)) {
          vis344.set(key, d)
          next.push(v)
        }
      }
    }
    shells344Vecs.push(next)
  }
  const hyp3D344Shells = shells344Vecs.map((sh) => sh.length)
  check(
    hyp3D344Shells.join(',') === '1,8,44,224,1124',
    `Hyp3D_344 depth-4 shells expected 1,8,44,224,1124, got ${hyp3D344Shells.join(',')}`,
  )
  // Exact dual-cell 4-cycles via Lorentzian adjacency <u, v> = <c0, R_0(c0)> = -2
  const adjIp344 = lorentzDot(c0_344, at(at(shells344Vecs, 1, 's344d1'), 0, 's344d10'))
  assert(adjIp344 === -2, `Hyp3D_344 adjacent cell IP expected -2, got ${adjIp344}`)
  const s1_344 = at(shells344Vecs, 1, 's344.1')
  const s2_344 = at(shells344Vecs, 2, 's344.2')
  const common344 = new Map<string, number>()
  for (const u of s1_344) {
    const uk = u.join(',')
    for (const v of [...s1_344, ...s2_344]) {
      const vk = v.join(',')
      if (vk === uk) continue
      if (lorentzDot(u, v) === adjIp344) {
        common344.set(vk, (common344.get(vk) ?? 0) + 1)
      }
    }
  }
  let hyp3D344FourCycles = 0
  for (const c of common344.values()) hyp3D344FourCycles += (c * (c - 1)) / 2
  check(hyp3D344FourCycles === 12, `Hyp3D_344 exact 4-cycles expected 12, got ${hyp3D344FourCycles}`)
  const hyp3D344Lambda = safeDivide(at(hyp3D344Shells, 4, 'h344.4') + 1, at(hyp3D344Shells, 3, 'h344.3') + 1, 'h344Lambda')
  assertNear(hyp3D344Lambda, 5.0, 1e-14, 'Hyp3D_344 exact branching rate = 5')

  // 7) Hyp3D_436: 6 exact integer 4x4 Lorentzian reflections in scaled basis (a0*sqrt(3), a1*sqrt(3), a2*sqrt(3), t)
  //    n_a = (±sqrt(3) e_i, 1), <n_a, n_a> = 2, adjacent <n_a, n_b> = -1 -> cos(theta) = +1/2 -> 60 deg
  const lorentz436 = (u: readonly number[], v: readonly number[]): number =>
    3 * (at(u, 0, 'l436u0') * at(v, 0, 'l436v0') + at(u, 1, 'l436u1') * at(v, 1, 'l436v1') + at(u, 2, 'l436u2') * at(v, 2, 'l436v2')) -
    at(u, 3, 'l436u3') * at(v, 3, 'l436v3')
  const mirrors436: readonly { axis: number; sign: number; normal: readonly number[] }[] = [
    { axis: 0, sign: 1, normal: [1, 0, 0, 1] },
    { axis: 0, sign: -1, normal: [-1, 0, 0, 1] },
    { axis: 1, sign: 1, normal: [0, 1, 0, 1] },
    { axis: 1, sign: -1, normal: [0, -1, 0, 1] },
    { axis: 2, sign: 1, normal: [0, 0, 1, 1] },
    { axis: 2, sign: -1, normal: [0, 0, -1, 1] },
  ]
  const reflect436 = (v: readonly number[], axis: number, sign: number): number[] => {
    const out = [at(v, 0, 'r436.0'), at(v, 1, 'r436.1'), at(v, 2, 'r436.2'), at(v, 3, 'r436.3')]
    const ai = at(v, axis, 'r436.ai')
    const t = at(v, 3, 'r436.t')
    out[axis] = -2 * ai + sign * t
    out[3] = -3 * sign * ai + 2 * t
    return out
  }
  let adj436Pairs = 0
  let adj436DihedralDeg = 0
  for (let a = 0; a < mirrors436.length; a++) {
    const ma = at(mirrors436, a, 'm436a')
    assert(lorentz436(ma.normal, ma.normal) === 2, 'Hyp3D_436 normal norm^2 must be 2')
    for (let b = a + 1; b < mirrors436.length; b++) {
      const mb = at(mirrors436, b, 'm436b')
      const ip = lorentz436(ma.normal, mb.normal)
      if (ip === -1) {
        adj436Pairs++
        adj436DihedralDeg = Math.round((Math.acos(-ip / 2) * 180) / Math.PI)
      }
    }
  }
  check(adj436Pairs === 12 && adj436DihedralDeg === 60, `Hyp3D_436 expected 12 adjacent 60-deg pairs, got ${adj436Pairs}/${adj436DihedralDeg}`)
  const c0_436: readonly number[] = [0, 0, 0, 1]
  const vis436 = new Map<string, number>([[c0_436.join(','), 0]])
  const shells436Vecs: number[][][] = [[Array.from(c0_436)]]
  for (let d = 1; d <= 4; d++) {
    const prev = at(shells436Vecs, d - 1, 's436prev')
    const next: number[][] = []
    for (const u of prev) {
      for (const m of mirrors436) {
        const v = reflect436(u, m.axis, m.sign)
        const key = v.join(',')
        if (!vis436.has(key)) {
          vis436.set(key, d)
          next.push(v)
        }
      }
    }
    shells436Vecs.push(next)
  }
  const hyp3D436Shells = shells436Vecs.map((sh) => sh.length)
  check(
    hyp3D436Shells.join(',') === '1,6,30,138,630',
    `Hyp3D_436 depth-4 shells expected 1,6,30,138,630, got ${hyp3D436Shells.join(',')}`,
  )
  const adjIp436 = lorentz436(c0_436, at(at(shells436Vecs, 1, 's436d1'), 0, 's436d10'))
  assert(adjIp436 === -2, `Hyp3D_436 adjacent cell IP expected -2, got ${adjIp436}`)
  const s1_436 = at(shells436Vecs, 1, 's436.1')
  const s2_436 = at(shells436Vecs, 2, 's436.2')
  const s3_436 = at(shells436Vecs, 3, 's436.3')
  const common436 = new Map<string, number>()
  for (const u of s1_436) {
    const uk = u.join(',')
    for (const v of [...s1_436, ...s2_436]) {
      const vk = v.join(',')
      if (vk === uk) continue
      if (lorentz436(u, v) === adjIp436) {
        common436.set(vk, (common436.get(vk) ?? 0) + 1)
      }
    }
  }
  let hyp3D436FourCycles = 0
  for (const c of common436.values()) hyp3D436FourCycles += (c * (c - 1)) / 2
  check(hyp3D436FourCycles === 0, `Hyp3D_436 exact 4-cycles expected 0 (girth 6), got ${hyp3D436FourCycles}`)
  // Exact 6-cycles per vertex from depth-3 shortest-path collisions (every depth-2 node has unique path from c0)
  const depth3Ways436 = new Map<string, number>()
  for (const u of s2_436) {
    for (const w of s3_436) {
      if (lorentz436(u, w) === adjIp436) {
        const wk = w.join(',')
        depth3Ways436.set(wk, (depth3Ways436.get(wk) ?? 0) + 1)
      }
    }
  }
  let hyp3D436SixCycles = 0
  for (const ways of depth3Ways436.values()) hyp3D436SixCycles += (ways * (ways - 1)) / 2
  check(hyp3D436SixCycles === 12, `Hyp3D_436 exact unordered 6-cycles expected 12, got ${hyp3D436SixCycles}`)
  const hyp3D436Lambda = solveHyp3D436BranchingRate()

  // 8) Hyp5D_33343: 32 exact integer-scaled 5-orthoplex facets (±1,±1,±1,±1,±1; 1) in R^{5,1} (<u,u> = 4)
  const n5D = orthoplex5Normals.map((s) => [
    at(s, 0, 'o50'),
    at(s, 1, 'o51'),
    at(s, 2, 'o52'),
    at(s, 3, 'o53'),
    at(s, 4, 'o54'),
    1,
  ])
  let hyp5D33343AdjPairs = 0
  let hyp5D33343DihedralDeg = 0
  let hyp5D33343CommutingPairs = 0
  for (let a = 0; a < n5D.length; a++) {
    const na = at(n5D, a, 'n5da')
    assert(lorentzDot(na, na) === 4, 'Hyp5D_33343 normal <u,u> must be 4')
    for (let b = a + 1; b < n5D.length; b++) {
      const ip = lorentzDot(na, at(n5D, b, 'n5db'))
      if (ip === 2) {
        hyp5D33343AdjPairs++
        hyp5D33343DihedralDeg = Math.round((Math.acos(-ip / 4) * 180) / Math.PI)
      } else if (ip === 0) {
        hyp5D33343CommutingPairs++
      }
    }
  }
  check(
    hyp5D33343AdjPairs === 80 && hyp5D33343DihedralDeg === 120,
    `Hyp5D_33343 expected 80 adjacent 120-deg pairs, got ${hyp5D33343AdjPairs}/${hyp5D33343DihedralDeg}`,
  )
  check(
    hyp5D33343CommutingPairs === 160,
    `Hyp5D_33343 orthogonal commuting reflection pairs expected 160, got ${hyp5D33343CommutingPairs}`,
  )
  const reflect5D = (v: readonly number[], n: readonly number[]): number[] => {
    const ip = lorentzDot(n, v)
    assert(ip % 2 === 0, `Hyp5D_33343 reflection parity violated: <n,v>=${ip}`)
    const halfIp = ip / 2
    return [
      at(v, 0, 'r5.0') - halfIp * at(n, 0, 'n5.0'),
      at(v, 1, 'r5.1') - halfIp * at(n, 1, 'n5.1'),
      at(v, 2, 'r5.2') - halfIp * at(n, 2, 'n5.2'),
      at(v, 3, 'r5.3') - halfIp * at(n, 3, 'n5.3'),
      at(v, 4, 'r5.4') - halfIp * at(n, 4, 'n5.4'),
      at(v, 5, 'r5.5') - halfIp * at(n, 5, 'n5.5'),
    ]
  }
  const c0_5D: readonly number[] = [0, 0, 0, 0, 0, 2]
  const vis5D = new Map<string, number>([[c0_5D.join(','), 0]])
  const shells5DVecs: number[][][] = [[Array.from(c0_5D)]]
  for (let d = 1; d <= 3; d++) {
    const prev = at(shells5DVecs, d - 1, 's5dprev')
    const next: number[][] = []
    for (const u of prev) {
      for (const n of n5D) {
        const v = reflect5D(u, n)
        const key = v.join(',')
        if (!vis5D.has(key)) {
          vis5D.set(key, d)
          next.push(v)
        }
      }
    }
    shells5DVecs.push(next)
  }
  const hyp5D33343Shells = shells5DVecs.map((sh) => sh.length)
  check(
    hyp5D33343Shells.join(',') === '1,32,592,8552',
    `Hyp5D_33343 depth-3 dual-cell shells expected 1,32,592,8552, got ${hyp5D33343Shells.join(',')}`,
  )
  const hyp5D33343S3OverS2 = safeDivide(at(hyp5D33343Shells, 3, 'h5s3'), at(hyp5D33343Shells, 2, 'h5s2'), 'h5S3OverS2')
  const hyp5D33343Ball3 = hyp5D33343Shells.reduce((acc, x) => acc + x, 0)
  const hyp5D33343SubmultUpperBound = Math.cbrt(hyp5D33343Ball3)
  check(
    hyp5D33343Ball3 === 9177 && hyp5D33343SubmultUpperBound < 21.0,
    `Hyp5D_33343 |B(3)| expected 9177 (|B(3)|^{1/3} < 21), got ${hyp5D33343Ball3} / ${hyp5D33343SubmultUpperBound}`,
  )
  // Exact dual-cell 4-cycles per vertex via Lorentzian adjacency <u, v> = <c0, R_0(c0)> = -6
  const adjIp5D = lorentzDot(c0_5D, at(at(shells5DVecs, 1, 's5d1'), 0, 's5d10'))
  assert(adjIp5D === -6, `Hyp5D_33343 adjacent cell IP expected -6, got ${adjIp5D}`)
  const s1_5D = at(shells5DVecs, 1, 's5d.1')
  const s2_5D = at(shells5DVecs, 2, 's5d.2')
  const common5D = new Map<string, number>()
  for (const u of s1_5D) {
    const uk = u.join(',')
    for (const v of [...s1_5D, ...s2_5D]) {
      const vk = v.join(',')
      if (vk === uk) continue
      if (lorentzDot(u, v) === adjIp5D) {
        common5D.set(vk, (common5D.get(vk) ?? 0) + 1)
      }
    }
  }
  let hyp5D33343DualFourCycles = 0
  for (const c of common5D.values()) hyp5D33343DualFourCycles += (c * (c - 1)) / 2
  check(
    hyp5D33343DualFourCycles === 800,
    `Hyp5D_33343 exact dual-cell 4-cycles expected 800 (320 triangle-diamonds + 480 orthogonal squares), got ${hyp5D33343DualFourCycles}`,
  )

  // 9) Hyp4D_3434: 24 exact integer 5x5 Lorentzian reflections -> BFS depth 3 ([1, 24, 456, 8376]) + 96 4-cycles
  const n3434 = d4Normals.map((r) => [r[0], r[1], r[2], r[3], 1])
  let hyp4D3434CommutingPairs = 0
  let hyp4D3434DihedralDeg = 0
  for (let a = 0; a < n3434.length; a++) {
    const na = at(n3434, a, 'n3434a')
    for (let b = a + 1; b < n3434.length; b++) {
      const ip = lorentzDot(na, at(n3434, b, 'n3434b'))
      if (ip === 0) {
        hyp4D3434CommutingPairs++
        hyp4D3434DihedralDeg = Math.round((Math.acos(-ip) * 180) / Math.PI)
      }
    }
  }
  check(
    hyp4D3434CommutingPairs === 96 && hyp4D3434DihedralDeg === 90,
    `Hyp4D_3434 expected 96 orthogonal pairs (90 deg), got ${hyp4D3434CommutingPairs}/${hyp4D3434DihedralDeg}`,
  )
  const reflect3434 = (v: readonly number[], n: readonly number[]): number[] => {
    const ip2 = 2 * lorentzDot(n, v)
    return [
      at(v, 0, 'r34.0') - ip2 * at(n, 0, 'n34.0'),
      at(v, 1, 'r34.1') - ip2 * at(n, 1, 'n34.1'),
      at(v, 2, 'r34.2') - ip2 * at(n, 2, 'n34.2'),
      at(v, 3, 'r34.3') - ip2 * at(n, 3, 'n34.3'),
      at(v, 4, 'r34.4') - ip2 * at(n, 4, 'n34.4'),
    ]
  }
  const c0_3434: readonly number[] = [0, 0, 0, 0, 1]
  // Confirm non-compact E^3 cusp translation grows strictly in t over Z
  const t1Int = at(cuspTransInt, 0, 't1Int')
  let cuspOrbit = Array.from(c0_3434)
  let prevT = at(cuspOrbit, 4, 'c0t')
  for (let step = 1; step <= 4; step++) {
    cuspOrbit = matVecInt(t1Int, cuspOrbit)
    const curT = at(cuspOrbit, 4, 'curT')
    check(curT > prevT, `Hyp4D_3434 cusp translation orbit must diverge monotonically in t (step ${step})`)
    prevT = curT
  }
  const vis3434 = new Map<string, number>([[c0_3434.join(','), 0]])
  const shells3434Vecs: number[][][] = [[Array.from(c0_3434)]]
  for (let d = 1; d <= 3; d++) {
    const prev = at(shells3434Vecs, d - 1, 's34prev')
    const next: number[][] = []
    for (const u of prev) {
      for (const n of n3434) {
        const v = reflect3434(u, n)
        const key = v.join(',')
        if (!vis3434.has(key)) {
          vis3434.set(key, d)
          next.push(v)
        }
      }
    }
    shells3434Vecs.push(next)
  }
  const hyp4D3434Shells = shells3434Vecs.map((sh) => sh.length)
  check(
    hyp4D3434Shells.join(',') === '1,24,456,8376',
    `Hyp4D_3434 depth-3 exact BFS shells expected 1,24,456,8376, got ${hyp4D3434Shells.join(',')}`,
  )
  const adjIp3434 = lorentzDot(c0_3434, at(at(shells3434Vecs, 1, 's34d1'), 0, 's34d10'))
  assert(adjIp3434 === -3, `Hyp4D_3434 adjacent cell IP expected -3, got ${adjIp3434}`)
  const s1_3434 = at(shells3434Vecs, 1, 's34.1')
  const s2_3434 = at(shells3434Vecs, 2, 's34.2')
  const common3434 = new Map<string, number>()
  for (const u of s1_3434) {
    const uk = u.join(',')
    for (const v of [...s1_3434, ...s2_3434]) {
      const vk = v.join(',')
      if (vk === uk) continue
      if (lorentzDot(u, v) === adjIp3434) {
        common3434.set(vk, (common3434.get(vk) ?? 0) + 1)
      }
    }
  }
  let hyp4D3434FourCycles = 0
  for (const c of common3434.values()) hyp4D3434FourCycles += (c * (c - 1)) / 2
  check(hyp4D3434FourCycles === 96, `Hyp4D_3434 exact 4-cycles expected 96, got ${hyp4D3434FourCycles}`)

  const makeProfile = (params: {
    id: string
    label: string
    fourCyclesPerVertex: number
    commutingGeneratorPairs: number | null
    sixCyclesPerVertex: number | null
    computedShells: readonly number[]
    growthClass: GrowthClass
    asymptoticBranching: number
    branchingNote: string
    dihedralDegrees: number | null
    flatBoundaryDimension: number
    hasNonCompactFlatBoundary: boolean
    boundaryDescription: string
    isotropyError: number | null
  }): SubstrateProfile => {
    const dBind = params.fourCyclesPerVertex > 0 ? 0 : 1
    const dRel = params.growthClass === 'exponential' ? 0 : 1
    // Bethe24 has no ambient Euclidean tangent star (isotropyError === null -> explicit penalty d_iso = 1.0)
    const dIso = params.isotropyError === null ? 1.0 : params.isotropyError
    const dWall = params.dihedralDegrees === 90 ? 0 : 1
    const passesPinch =
      params.flatBoundaryDimension === 3 &&
      params.hasNonCompactFlatBoundary &&
      gravitonPolarizations(params.flatBoundaryDimension) > 0 &&
      ehrenfestOrbitalStiffnessFactor(params.flatBoundaryDimension) > 0
    const dPinch = passesPinch ? 0 : 1
    return {
      ...params,
      defects: [dBind, dRel, dIso, dWall, dPinch],
    }
  }

  const substrates: SubstrateProfile[] = [
    makeProfile({
      id: 'Z3_flat',
      label: 'Flat 3D cubic Z^3',
      fourCyclesPerVertex: z3FourCycles,
      commutingGeneratorPairs: null,
      sixCyclesPerVertex: null,
      computedShells: z3Shells,
      growthClass: 'polynomial',
      asymptoticBranching: 1.0,
      branchingNote: 'poly (4r^2+2)',
      dihedralDegrees: z3DihedralDeg,
      flatBoundaryDimension: 3,
      hasNonCompactFlatBoundary: true,
      boundaryDescription: 'R^3',
      isotropyError: isoZ3,
    }),
    makeProfile({
      id: 'D4_flat',
      label: 'Flat 4D 24-cell {3,4,3,3}',
      fourCyclesPerVertex: d4FlatFourCycles,
      commutingGeneratorPairs: null,
      sixCyclesPerVertex: null,
      computedShells: d4FlatShells,
      growthClass: 'polynomial',
      asymptoticBranching: 1.0,
      branchingNote: 'poly (16r^3+8r)',
      dihedralDegrees: d4FlatDihedralDeg,
      flatBoundaryDimension: 4,
      hasNonCompactFlatBoundary: true,
      boundaryDescription: 'R^4',
      isotropyError: isoD4,
    }),
    makeProfile({
      id: 'Bethe24',
      label: '24-Regular Bethe tree C_2*^24',
      fourCyclesPerVertex: betheFourCycles,
      commutingGeneratorPairs: 0,
      sixCyclesPerVertex: 0,
      computedShells: betheShells,
      growthClass: 'exponential',
      asymptoticBranching: betheBranching,
      branchingNote: 'exact 23.0',
      dihedralDegrees: null,
      flatBoundaryDimension: 0,
      hasNonCompactFlatBoundary: false,
      boundaryDescription: '0D Cantor',
      isotropyError: null,
    }),
    makeProfile({
      id: 'WD4_finite',
      label: 'Finite Coxeter group W(D_4)',
      fourCyclesPerVertex: wd4FourCycles,
      commutingGeneratorPairs: wd4CommutingPairs,
      sixCyclesPerVertex: null,
      computedShells: wd4Shells,
      growthClass: 'finite',
      asymptoticBranching: 1.0,
      branchingNote: 'finite (|G|=192)',
      dihedralDegrees: 60,
      flatBoundaryDimension: 0,
      hasNonCompactFlatBoundary: false,
      boundaryDescription: 'none (|G|=192)',
      isotropyError: isoD4,
    }),
    makeProfile({
      id: 'W24_mod3',
      label: 'Finite congruence quotient W_24 / Gamma_3',
      fourCyclesPerVertex: w24Mod3FourCycles,
      commutingGeneratorPairs: w24Mod3CommutingPairs,
      sixCyclesPerVertex: null,
      computedShells: [1, 24],
      growthClass: 'finite',
      asymptoticBranching: 1.0,
      branchingNote: 'finite (O(4,1;F_3))',
      dihedralDegrees: 90,
      flatBoundaryDimension: 3,
      hasNonCompactFlatBoundary: false,
      boundaryDescription: 'T^3 (mod 3)',
      isotropyError: isoD4,
    }),
    makeProfile({
      id: 'Hyp3D_344',
      label: '3D hyperbolic {3,4,4}',
      fourCyclesPerVertex: hyp3D344FourCycles,
      commutingGeneratorPairs: adj344Pairs,
      sixCyclesPerVertex: null,
      computedShells: hyp3D344Shells,
      growthClass: 'exponential',
      asymptoticBranching: hyp3D344Lambda,
      branchingNote: 'exact 5.0',
      dihedralDegrees: adj344DihedralDeg,
      flatBoundaryDimension: 2,
      hasNonCompactFlatBoundary: true,
      boundaryDescription: 'E^2 cusp',
      isotropyError: isoOct,
    }),
    makeProfile({
      id: 'Hyp3D_436',
      label: '3D hyperbolic {4,3,6}',
      fourCyclesPerVertex: hyp3D436FourCycles,
      commutingGeneratorPairs: 0,
      sixCyclesPerVertex: hyp3D436SixCycles,
      computedShells: hyp3D436Shells,
      growthClass: 'exponential',
      asymptoticBranching: hyp3D436Lambda,
      branchingNote: 'exact (3+sqrt37)/2',
      dihedralDegrees: adj436DihedralDeg,
      flatBoundaryDimension: 2,
      hasNonCompactFlatBoundary: true,
      boundaryDescription: 'E^2 cusp',
      isotropyError: isoZ3,
    }),
    makeProfile({
      id: 'Hyp5D_33343',
      label: '5D hyperbolic {3,3,3,4,3}',
      fourCyclesPerVertex: hyp5D33343DualFourCycles,
      commutingGeneratorPairs: hyp5D33343CommutingPairs,
      sixCyclesPerVertex: null,
      computedShells: hyp5D33343Shells,
      growthClass: 'exponential',
      asymptoticBranching: hyp5D33343S3OverS2,
      branchingNote: 's3/s2=14.45 (|B3|^(1/3)=20.94)',
      dihedralDegrees: hyp5D33343DihedralDeg,
      flatBoundaryDimension: 4,
      hasNonCompactFlatBoundary: true,
      boundaryDescription: 'E^4 cusp',
      isotropyError: iso5D,
    }),
    makeProfile({
      id: 'Hyp4D_3434',
      label: '4D hyperbolic {3,4,3,4}',
      fourCyclesPerVertex: hyp4D3434FourCycles,
      commutingGeneratorPairs: hyp4D3434CommutingPairs,
      sixCyclesPerVertex: null,
      computedShells: hyp4D3434Shells,
      growthClass: 'exponential',
      asymptoticBranching: solveSteinbergBranchingRate(),
      branchingNote: 'exact Steinberg 18.2787',
      dihedralDegrees: hyp4D3434DihedralDeg,
      flatBoundaryDimension: 3,
      hasNonCompactFlatBoundary: true,
      boundaryDescription: 'E^3 cusp',
      isotropyError: isoD4,
    }),
  ]

  return {
    substrates,
    graphAudit: {
      octRotationInvarianceDiff,
      z3Shells,
      d4FlatShells,
      betheShells,
      wd4Order,
      wd4CommutingPairs,
      wd4FourCycles,
      w24Mod3CommutingPairs,
      w24Mod3FourCycles,
      w24Mod3CuspPeriod,
      hyp3D344Shells,
      hyp3D436Shells,
      hyp3D436SixCycles,
      hyp3D436Lambda,
      hyp5D33343Shells,
      hyp5D33343CommutingPairs,
      hyp5D33343DualFourCycles,
      hyp5D33343S3OverS2,
      hyp5D33343SubmultUpperBound,
      hyp4D3434Shells,
      hyp4D3434CommutingPairs,
    },
  }
}

function freeEnergy(substrate: SubstrateProfile, weights: DefectVector): number {
  let sum = 0
  for (let k = 0; k < 5; k++) {
    sum += at(weights, k, 'w') * at(substrate.defects, k, 'd')
  }
  return assertFinite(sum, 'freeEnergy')
}

function strictlyParetoDominates(a: DefectVector, b: DefectVector): boolean {
  let strict = false
  for (let k = 0; k < 5; k++) {
    const ak = at(a, k, 'pa')
    const bk = at(b, k, 'pb')
    if (ak > bk) return false
    if (ak < bk) strict = true
  }
  return strict
}

interface AblationOutcome {
  readonly label: string
  readonly weights: DefectVector
  readonly zeroEnergyIds: readonly string[]
  readonly volumeWinnerAmongTied: string
}

interface Module3Report {
  readonly substrates: readonly SubstrateProfile[]
  readonly graphAudit: DirectGraphAudit
  readonly weightGridCount: number
  readonly minGapAcrossPositiveGrid: number
  readonly maxGapAcrossPositiveGrid: number
  readonly paretoOptimalIds: readonly string[]
  readonly dominatedBy3434Count: number
  readonly ablations: readonly AblationOutcome[]
}

function runModule3VariationalLandscape(): Module3Report {
  const { substrates, graphAudit } = buildNineSubstrates()
  assert(substrates.length === 9, 'Expected 9 substrates')

  // Verify exact honest 9-substrate defect table matching PathwaysEvolutionAndSelection.lean 1-to-1
  const expectedDefects: Record<string, DefectVector> = {
    Z3_flat: [0, 1, 2 / 3, 0, 0],
    D4_flat: [0, 1, 0, 1, 1],
    Bethe24: [1, 0, 1, 1, 1],
    WD4_finite: [0, 1, 0, 1, 1],
    W24_mod3: [0, 1, 0, 0, 1],
    Hyp3D_344: [0, 0, 8 / 27, 0, 1],
    Hyp3D_436: [1, 0, 2 / 3, 1, 1],
    Hyp5D_33343: [0, 0, 16 / 75, 1, 1],
    Hyp4D_3434: [0, 0, 0, 0, 0],
  }
  for (const s of substrates) {
    const exp = expectedDefects[s.id]
    assert(exp !== undefined, `Unexpected substrate ${s.id}`)
    for (let k = 0; k < 5; k++) {
      assertNear(at(s.defects, k, 'sdef'), at(exp, k, 'edef'), 1e-13, `${s.id} defect[${k}]`)
    }
  }

  // Deterministic 32-point positive weight grid w in R_{>0}^5 spanning 2^5 = 32 binary high/low corners
  // combined with strongly skewed ratios so every positive orthant direction is stress-tested.
  const positiveWeights: DefectVector[] = []
  for (let mask = 0; mask < 32; mask++) {
    const w: number[] = []
    for (let k = 0; k < 5; k++) {
      const bit = (mask >> k) & 1
      const base = bit === 0 ? 0.1 + 0.05 * k : 2.0 + 3.0 * k
      w.push(base)
    }
    positiveWeights.push([at(w, 0, 'w0'), at(w, 1, 'w1'), at(w, 2, 'w2'), at(w, 3, 'w3'), at(w, 4, 'w4')])
  }
  assert(positiveWeights.length === 32, 'Expected 32 positive weight vectors')

  const target = at(substrates, 8, 'target3434')
  assert(target.id === 'Hyp4D_3434', 'Index 8 must be Hyp4D_3434')

  let minGapAcrossPositiveGrid = Infinity
  let maxGapAcrossPositiveGrid = -Infinity
  for (let idx = 0; idx < positiveWeights.length; idx++) {
    const w = at(positiveWeights, idx, 'posW')
    const fTarget = freeEnergy(target, w)
    check(fTarget === 0, `Hyp4D_3434 must have F_w = 0 at weight grid #${idx}`)
    let minRival = Infinity
    for (const s of substrates) {
      if (s.id === 'Hyp4D_3434') continue
      minRival = Math.min(minRival, freeEnergy(s, w))
    }
    check(minRival > 0, `Hyp4D_3434 not unique strict minimizer at weight grid #${idx}`)
    minGapAcrossPositiveGrid = Math.min(minGapAcrossPositiveGrid, minRival)
    maxGapAcrossPositiveGrid = Math.max(maxGapAcrossPositiveGrid, minRival)
  }

  // Exact Pareto frontier check
  const paretoOptimalIds: string[] = []
  for (const cand of substrates) {
    let isDominated = false
    for (const other of substrates) {
      if (other.id !== cand.id && strictlyParetoDominates(other.defects, cand.defects)) {
        isDominated = true
        break
      }
    }
    if (!isDominated) paretoOptimalIds.push(cand.id)
  }
  let dominatedBy3434Count = 0
  for (const s of substrates) {
    if (s.id !== 'Hyp4D_3434' && strictlyParetoDominates(target.defects, s.defects)) {
      dominatedBy3434Count++
    }
  }
  check(
    paretoOptimalIds.length === 1 && at(paretoOptimalIds, 0, 'pareto0') === 'Hyp4D_3434',
    `Expected unique Pareto optimum Hyp4D_3434, got [${paretoOptimalIds.join(', ')}]`,
  )
  check(dominatedBy3434Count === 8, `Expected Hyp4D_3434 to strictly dominate all 8 rivals, got ${dominatedBy3434Count}`)

  // 5-case weight-ablation negative-control phase diagram matching the honest defect table
  const ablationSpecs: readonly { label: string; weights: DefectVector; expectedTiedIds: readonly string[] }[] = [
    { label: 'w_rel=0, w_iso=0', weights: [1, 0, 0, 1, 1], expectedTiedIds: ['Z3_flat', 'Hyp4D_3434'] },
    { label: 'w_rel=0, w_pinch=0', weights: [1, 0, 1, 1, 0], expectedTiedIds: ['W24_mod3', 'Hyp4D_3434'] },
    { label: 'w_iso=0, w_pinch=0', weights: [1, 1, 0, 1, 0], expectedTiedIds: ['Hyp3D_344', 'Hyp4D_3434'] },
    {
      label: 'w_iso=0, w_wall=0, w_pinch=0',
      weights: [1, 1, 0, 0, 0],
      expectedTiedIds: ['Hyp3D_344', 'Hyp5D_33343', 'Hyp4D_3434'],
    },
    {
      label: 'w_bind=w_iso=w_wall=w_pinch=0',
      weights: [0, 1, 0, 0, 0],
      expectedTiedIds: ['Bethe24', 'Hyp3D_344', 'Hyp3D_436', 'Hyp5D_33343', 'Hyp4D_3434'],
    },
  ]
  const ablations: AblationOutcome[] = []
  for (const spec of ablationSpecs) {
    const tied = substrates.filter((s) => freeEnergy(s, spec.weights) === 0)
    const tiedIds = tied.map((s) => s.id)
    check(
      tiedIds.join(',') === spec.expectedTiedIds.join(','),
      `Ablation ${spec.label}: expected exact ties [${spec.expectedTiedIds.join(', ')}], got [${tiedIds.join(', ')}]`,
    )
    let bestVol = at(tied, 0, 'tied0')
    for (const s of tied) {
      if (s.asymptoticBranching > bestVol.asymptoticBranching) {
        bestVol = s
      }
    }
    if (spec.expectedTiedIds.includes('Bethe24')) {
      check(
        bestVol.id === 'Bethe24' && bestVol.asymptoticBranching > target.asymptoticBranching,
        'Pure release-only ablation must make Bethe24 strictly win on raw branching volume (23 > 18.2787)',
      )
    }
    ablations.push({
      label: spec.label,
      weights: spec.weights,
      zeroEnergyIds: tiedIds,
      volumeWinnerAmongTied: bestVol.id,
    })
  }

  return {
    substrates,
    graphAudit,
    weightGridCount: positiveWeights.length,
    minGapAcrossPositiveGrid,
    maxGapAcrossPositiveGrid,
    paretoOptimalIds,
    dominatedBy3434Count,
    ablations,
  }
}

// =================================================================================================
// 4. Deterministic Replicator Dynamics, Constrained Volume Dominance & Wheeler Survival Filter
// =================================================================================================

function solveSteinbergBranchingRate(): number {
  // Largest real root of P(lambda) = lambda^3 - 21 lambda^2 + 51 lambda - 23 = 0
  const poly = (x: number): number => x * x * x - 21 * x * x + 51 * x - 23
  const dpoly = (x: number): number => 3 * x * x - 42 * x + 51

  // Method A: Newton-Raphson from x0 = 19.0
  let xNewton = 19.0
  for (let iter = 0; iter < 30; iter++) {
    xNewton = xNewton - safeDivide(poly(xNewton), dpoly(xNewton), 'steinbergNewton')
  }

  // Method B: Bisection on [18.0, 19.0]
  let lo = 18.0
  let hi = 19.0
  assert(poly(lo) < 0 && poly(hi) > 0, 'Steinberg bracket invalid')
  for (let iter = 0; iter < 60; iter++) {
    const mid = 0.5 * (lo + hi)
    if (poly(mid) < 0) lo = mid
    else hi = mid
  }
  const xBisect = 0.5 * (lo + hi)
  assertNear(xNewton, xBisect, 1e-14, 'Steinberg root Newton vs bisection')
  assertNear(poly(xNewton), 0, 1e-11, 'Steinberg cubic residual')
  return xNewton
}

// Method A: Exact BigInt Steinberg cubic recurrence for {3,4,3,4} spherical shells |dB_r|
function compute3434ShellsSteinberg(maxRadius: number): bigint[] {
  const shells: bigint[] = [1n, 24n, 456n, 8376n]
  for (let r = 4; r <= maxRadius; r++) {
    const s1 = at(shells, r - 1, 'st.s1')
    const s2 = at(shells, r - 2, 'st.s2')
    const s3 = at(shells, r - 3, 'st.s3')
    shells.push(21n * s1 - 51n * s2 + 23n * s3)
  }
  return shells.slice(0, maxRadius + 1)
}

// Method B: Exact BigInt Cartier-Foata transfer matrix recurrence (Vibe.CuspGrowth)
function compute3434ShellsCartierFoata(maxRadius: number): bigint[] {
  const a0: bigint[] = [1n]
  const a1: bigint[] = [0n]
  const a2: bigint[] = [0n]
  const a3: bigint[] = [0n]
  for (let r = 1; r <= maxRadius; r++) {
    a0.push(0n)
    const p1 = r - 1
    a1.push(
      at(a0, p1, 'cf.a0') + 15n * at(a1, p1, 'cf.a1') + 44n * at(a2, p1, 'cf.a2') + 36n * at(a3, p1, 'cf.a3'),
    )
    if (r >= 2) {
      const p2 = r - 2
      a2.push(
        at(a0, p2, 'cf2.a0') + 19n * at(a1, p2, 'cf2.a1') + 63n * at(a2, p2, 'cf2.a2') + 54n * at(a3, p2, 'cf2.a3'),
      )
    } else {
      a2.push(0n)
    }
    if (r >= 3) {
      const p3 = r - 3
      a3.push(
        at(a0, p3, 'cf3.a0') + 21n * at(a1, p3, 'cf3.a1') + 75n * at(a2, p3, 'cf3.a2') + 68n * at(a3, p3, 'cf3.a3'),
      )
    } else {
      a3.push(0n)
    }
  }
  const shells: bigint[] = []
  for (let r = 0; r <= maxRadius; r++) {
    shells.push(at(a0, r, 's.a0') + 24n * at(a1, r, 's.a1') + 96n * at(a2, r, 's.a2') + 96n * at(a3, r, 's.a3'))
  }
  return shells
}

function exactBoltzmannTrajectory(p0: readonly number[], energies: readonly number[], beta: number, t: number): number[] {
  const weights: number[] = []
  let z = 0
  for (let i = 0; i < p0.length; i++) {
    const w = at(p0, i, 'eb.p0') * Math.exp(-beta * at(energies, i, 'eb.e') * t)
    assertFinite(w, 'exactBoltzmannWeight')
    weights.push(w)
    z += w
  }
  assert(z > 0, 'exactBoltzmann partition function must be strictly positive')
  return weights.map((w) => safeDivide(w, z, 'exactBoltzmannProb'))
}

function replicatorOdeRhs(p: readonly number[], energies: readonly number[], beta: number): number[] {
  let meanF = 0
  for (let i = 0; i < p.length; i++) {
    meanF += at(p, i, 'ode.p') * at(energies, i, 'ode.e')
  }
  return p.map((pi, i) => assertFinite(-beta * (at(energies, i, 'ode.ei') - meanF) * pi, 'ode.rhs'))
}

function replicatorRk4Step(p: readonly number[], energies: readonly number[], beta: number, dt: number): number[] {
  const k1 = replicatorOdeRhs(p, energies, beta)
  const k2 = replicatorOdeRhs(addScaled(p, 0.5 * dt, k1), energies, beta)
  const k3 = replicatorOdeRhs(addScaled(p, 0.5 * dt, k2), energies, beta)
  const k4 = replicatorOdeRhs(addScaled(p, dt, k3), energies, beta)
  return p.map((pi, i) =>
    assertFinite(
      pi + (dt / 6) * (at(k1, i, 'rk1') + 2 * at(k2, i, 'rk2') + 2 * at(k3, i, 'rk3') + at(k4, i, 'rk4')),
      'replicatorRk4Step',
    ),
  )
}

interface DiscreteReplicatorRow {
  readonly beta: number
  readonly initKind: 'uniform' | 'adversarial'
  readonly steps: number
  readonly initialP3434: number
  readonly finalP3434: number
  readonly maxNormError: number
  readonly strictlyMonotoneSteps: number
}

interface VolumeRow {
  readonly radius: number
  readonly shell3434: bigint
  readonly flatPolyBound: bigint
  readonly flatD4ExactShell: bigint
  readonly bethe24Shell: bigint
  readonly ratio3434OverFlatPoly: number
  readonly ratioBetheOver3434: number
}

interface CubicSheetAuditRow {
  readonly sideLength: number
  readonly cubes: number
  readonly exposedFaces: number
  readonly ratio: number
}

interface WheelerAuditRow {
  readonly id: string
  readonly passesAll: boolean
  readonly failedPrerequisites: readonly string[]
}

interface Module4Report {
  readonly discreteRuns: readonly DiscreteReplicatorRow[]
  readonly odeStepErrors: readonly [number, number, number, number]
  readonly odeStepRatios: readonly [number, number, number]
  readonly odeFineError: number
  readonly odeRichardsonError: number
  readonly lambda3434: number
  readonly shell12RatioVsLambdaErr: number
  readonly volumeRows: readonly VolumeRow[]
  readonly cubicSheetRows: readonly CubicSheetAuditRow[]
  readonly wheelerRows: readonly WheelerAuditRow[]
  readonly wheelerSurvivorIds: readonly string[]
}

function runModule4ReplicatorVolumeWheeler(substrates: readonly SubstrateProfile[]): Module4Report {
  const unitWeights: DefectVector = [1, 1, 1, 1, 1]
  const energies = substrates.map((s) => freeEnergy(s, unitWeights))
  const targetIndex = substrates.findIndex((s) => s.id === 'Hyp4D_3434')
  assert(targetIndex === 8, 'Hyp4D_3434 must be at index 8')

  const uniformInit = Array.from({ length: 9 }, () => 1 / 9)
  const advP3434 = 1e-4
  const advRival = (1 - advP3434) / 8
  const adversarialInit = Array.from({ length: 9 }, (_, idx) => (idx === targetIndex ? advP3434 : advRival))

  // 4a. Discrete Boltzmann replicator dynamics across beta in {0.5, 1.0, 2.0, 5.0}
  const betas: readonly number[] = [0.5, 1.0, 2.0, 5.0]
  const discreteRuns: DiscreteReplicatorRow[] = []
  for (const beta of betas) {
    const steps = Math.ceil(42 / beta)
    const initConfigs: readonly { kind: 'uniform' | 'adversarial'; p0: readonly number[] }[] = [
      { kind: 'uniform', p0: uniformInit },
      { kind: 'adversarial', p0: adversarialInit },
    ]
    for (const cfg of initConfigs) {
      let p = [...cfg.p0]
      let maxNormError = 0
      let strictlyMonotoneSteps = 0
      for (let step = 0; step < steps; step++) {
        const prevTarget = at(p, targetIndex, 'prevTarget')
        let prevMeanF = 0
        for (let i = 0; i < p.length; i++) prevMeanF += at(p, i, 'pmf.p') * at(energies, i, 'pmf.e')

        const unnorm = p.map((pi, i) => assertFinite(pi * Math.exp(-beta * at(energies, i, 'disc.e')), 'unnorm'))
        let z = 0
        for (const u of unnorm) z += u
        assert(z > 0, 'Discrete replicator partition function must be positive')
        const nextP = unnorm.map((u) => safeDivide(u, z, 'disc.norm'))

        let sumP = 0
        let nextMeanF = 0
        for (let i = 0; i < nextP.length; i++) {
          const val = at(nextP, i, 'np')
          sumP += val
          nextMeanF += val * at(energies, i, 'nmf.e')
        }
        maxNormError = Math.max(maxNormError, Math.abs(sumP - 1))

        const nextTarget = at(nextP, targetIndex, 'nextTarget')
        if (1 - prevTarget > 1e-14) {
          check(
            nextTarget > prevTarget,
            `Discrete replicator monotonicity violated (beta=${beta}, ${cfg.kind}, step=${step}): ${prevTarget} -> ${nextTarget}`,
          )
          check(
            nextMeanF < prevMeanF,
            `Discrete replicator free-energy Lyapunov violated (beta=${beta}, ${cfg.kind}, step=${step})`,
          )
          strictlyMonotoneSteps++
        } else {
          check(nextTarget >= prevTarget - 1e-15, 'Discrete replicator drifted backward near saturation')
        }
        p = nextP
      }
      const finalP3434 = at(p, targetIndex, 'finalP3434')
      check(maxNormError < 1e-14, `Discrete replicator norm error ${maxNormError} >= 1e-14`)
      check(
        finalP3434 > 1 - 1e-12,
        `Discrete replicator takeover failed (beta=${beta}, ${cfg.kind}): p_T=${finalP3434}`,
      )
      // Cross-check discrete iterate against closed-form analytical Boltzmann trajectory at t = steps
      const exactFinal = exactBoltzmannTrajectory(cfg.p0, energies, beta, steps)
      assertNear(finalP3434, at(exactFinal, targetIndex, 'exFin'), 1e-13, `Discrete vs exact beta=${beta} ${cfg.kind}`)
      discreteRuns.push({
        beta,
        initKind: cfg.kind,
        steps,
        initialP3434: at(cfg.p0, targetIndex, 'initP3434'),
        finalP3434,
        maxNormError,
        strictlyMonotoneSteps,
      })
    }
  }

  // 4b. Continuous-time replicator ODE via RK4 with step-size halving dt = 0.05, 0.025, 0.0125
  //     vs closed-form analytical trajectory (using beta = 0.5 over T = 10.0 from adversarial init,
  //     plus Richardson extrapolation & fine verification dt = 0.003125 to confirm < 1e-11 agreement).
  const odeBeta = 0.5
  const odeHorizon = 10.0
  const odeDts: readonly [number, number, number] = [0.05, 0.025, 0.0125]
  const evolveOdeTrajectory = (dt: number): { maxErrorVsExact: number; checkpoints: number[][] } => {
    const stepsPerCp = Math.round(0.05 / dt)
    assertNear(stepsPerCp * dt, 0.05, 1e-12, 'ode checkpoint divisibility')
    const totalCps = Math.round(odeHorizon / 0.05)
    let p = [...adversarialInit]
    let maxErrorVsExact = 0
    const checkpoints: number[][] = []
    for (let cp = 0; cp < totalCps; cp++) {
      for (let step = 0; step < stepsPerCp; step++) {
        p = replicatorRk4Step(p, energies, odeBeta, dt)
      }
      const t = 0.05 * (cp + 1)
      const exact = exactBoltzmannTrajectory(adversarialInit, energies, odeBeta, t)
      for (let i = 0; i < p.length; i++) {
        maxErrorVsExact = Math.max(maxErrorVsExact, Math.abs(at(p, i, 'odeP') - at(exact, i, 'odeEx')))
      }
      checkpoints.push([...p])
    }
    return { maxErrorVsExact, checkpoints }
  }
  const run05 = evolveOdeTrajectory(at(odeDts, 0, 'od0'))
  const run025 = evolveOdeTrajectory(at(odeDts, 1, 'od1'))
  const run0125 = evolveOdeTrajectory(at(odeDts, 2, 'od2'))
  const odeRatio1 = safeDivide(run05.maxErrorVsExact, run025.maxErrorVsExact, 'odeRatio1')
  const odeRatio2 = safeDivide(run025.maxErrorVsExact, run0125.maxErrorVsExact, 'odeRatio2')
  check(
    odeRatio1 > 14 && odeRatio2 > 14,
    `Replicator RK4 failed 4th-order convergence: ratios [${odeRatio1}, ${odeRatio2}]`,
  )

  // Richardson extrapolation combining dt = 0.025 and dt = 0.0125 eliminates O(dt^4) leading error
  let odeRichardsonError = 0
  for (let cp = 0; cp < run0125.checkpoints.length; cp++) {
    const t = 0.05 * (cp + 1)
    const exact = exactBoltzmannTrajectory(adversarialInit, energies, odeBeta, t)
    const pFine = at(run0125.checkpoints, cp, 'richFine')
    const pCoarse = at(run025.checkpoints, cp, 'richCoarse')
    for (let i = 0; i < exact.length; i++) {
      const pRich = (16 * at(pFine, i, 'rf') - at(pCoarse, i, 'rc')) / 15
      odeRichardsonError = Math.max(odeRichardsonError, Math.abs(pRich - at(exact, i, 'rex')))
    }
  }
  const run00625 = evolveOdeTrajectory(0.00625)
  const runFine = evolveOdeTrajectory(0.003125)
  const odeRatio3 = safeDivide(run0125.maxErrorVsExact, run00625.maxErrorVsExact, 'odeRatio3')
  check(odeRatio3 > 14, `Replicator RK4 failed 4th-order convergence on 3rd halving: ratio=${odeRatio3}`)
  check(run0125.maxErrorVsExact < 1e-9, `Replicator ODE dt=0.0125 error ${run0125.maxErrorVsExact} >= 1e-9`)
  check(run00625.maxErrorVsExact < 5e-11, `Replicator ODE dt=0.00625 error ${run00625.maxErrorVsExact} >= 5e-11`)
  check(
    odeRichardsonError < 1e-11 && odeRichardsonError < run0125.maxErrorVsExact / 50,
    `Replicator ODE Richardson error ${odeRichardsonError} failed O(dt^5) accuracy bound`,
  )
  check(runFine.maxErrorVsExact < 1e-11, `Replicator ODE fine error ${runFine.maxErrorVsExact} >= 1e-11`)

  // 4c. Constrained Volume Dominance + Unfiltered Bethe Tree Negative Control (r = 1..12)
  const maxRadius = 12
  const steinbergShells = compute3434ShellsSteinberg(maxRadius)
  const foataShells = compute3434ShellsCartierFoata(maxRadius)
  for (let r = 0; r <= maxRadius; r++) {
    check(
      at(steinbergShells, r, 'st') === at(foataShells, r, 'cf'),
      `Steinberg vs Cartier-Foata mismatch at r=${r}`,
    )
  }
  check(
    at(steinbergShells, 0, 's0') === 1n &&
      at(steinbergShells, 1, 's1') === 24n &&
      at(steinbergShells, 2, 's2') === 456n &&
      at(steinbergShells, 3, 's3') === 8376n &&
      at(steinbergShells, 4, 's4') === 153192n,
    'Exact initial {3,4,3,4} shells 1, 24, 456, 8376, 153192',
  )

  const lambda3434 = solveSteinbergBranchingRate()
  const shell12Ratio = Number(at(steinbergShells, 12, 's12')) / Number(at(steinbergShells, 11, 's11'))
  const shell12RatioVsLambdaErr = Math.abs(shell12Ratio - lambda3434)
  check(shell12RatioVsLambdaErr < 1e-9, `Shell 12/11 ratio vs lambda error ${shell12RatioVsLambdaErr} >= 1e-9`)

  const volumeRows: VolumeRow[] = []
  let pow23 = 1n
  for (let r = 1; r <= maxRadius; r++) {
    const rBig = BigInt(r)
    const shell3434 = at(steinbergShells, r, 'v.s3434')
    const flatPolyBound = (rBig + 1n) ** 4n
    const flatD4ExactShell = 16n * rBig * rBig * rBig + 8n * rBig
    const bethe24Shell = 24n * pow23
    pow23 *= 23n

    check(shell3434 > flatPolyBound, `{3,4,3,4} shell must exceed (r+1)^4 at r=${r}`)
    if (r >= 2) {
      check(shell3434 > flatD4ExactShell, `{3,4,3,4} shell must exceed exact flat D_4 shell at r=${r}`)
      // Negative control: unfiltered Bethe tree strictly overwhelms {3,4,3,4} for every r >= 2
      check(bethe24Shell > shell3434, `Negative control: Bethe24 must exceed {3,4,3,4} at r=${r}`)
    }
    const ratio3434OverFlatPoly = Number(shell3434) / Number(flatPolyBound)
    const ratioBetheOver3434 = Number(bethe24Shell) / Number(shell3434)
    volumeRows.push({
      radius: r,
      shell3434,
      flatPolyBound,
      flatD4ExactShell,
      bethe24Shell,
      ratio3434OverFlatPoly,
      ratioBetheOver3434,
    })
  }
  const r12 = at(volumeRows, 11, 'volR12')
  check(r12.ratio3434OverFlatPoly > 1e10, `At r=12 expected 3434/(r+1)^4 > 1e10, got ${r12.ratio3434OverFlatPoly}`)
  check(
    r12.ratioBetheOver3434 > 11.9,
    `Negative control at r=12 expected Bethe/3434 > 11.9 (exact 11.9780), got ${r12.ratioBetheOver3434}`,
  )
  for (let idx = 1; idx < volumeRows.length; idx++) {
    const prev = at(volumeRows, idx - 1, 'vrPrev')
    const cur = at(volumeRows, idx, 'vrCur')
    check(
      cur.ratioBetheOver3434 > prev.ratioBetheOver3434,
      `Negative control Bethe/3434 ratio must grow strictly at r=${cur.radius}`,
    )
  }

  // 4d. Wheeler 5-Prerequisite Survival Filter Audit
  // Directly enumerate L x L x L discrete cubic grids (L in {2, 4, 8, 12}), counting interior cubes (L^3)
  // and boundary-exposed faces (6 L^2) by cardinal neighbor test, verifying exposedFaces/cubes === 6/L
  // and strict monotonicity 6/12 < 6/8 < 6/4 < 6/2.
  const cardinalOffsets: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const cubicSheetRows: CubicSheetAuditRow[] = []
  for (const sideL of [2, 4, 8, 12]) {
    let cubes = 0
    let exposedFaces = 0
    for (let x = 0; x < sideL; x++) {
      for (let y = 0; y < sideL; y++) {
        for (let z = 0; z < sideL; z++) {
          cubes++
          for (const offset of cardinalOffsets) {
            const nx = x + offset[0]
            const ny = y + offset[1]
            const nz = z + offset[2]
            if (nx < 0 || nx >= sideL || ny < 0 || ny >= sideL || nz < 0 || nz >= sideL) {
              exposedFaces++
            }
          }
        }
      }
    }
    check(cubes === sideL * sideL * sideL, `Cubic grid L=${sideL} cube count expected ${sideL ** 3}, got ${cubes}`)
    check(
      exposedFaces === 6 * sideL * sideL,
      `Cubic grid L=${sideL} exposed face count expected ${6 * sideL * sideL}, got ${exposedFaces}`,
    )
    const ratio = safeDivide(exposedFaces, cubes, `cubicSheetRatio.L${sideL}`)
    assertNear(ratio, 6 / sideL, 1e-15, `Cubic grid L=${sideL} exposedFaces/cubes === 6/L`)
    cubicSheetRows.push({ sideLength: sideL, cubes, exposedFaces, ratio })
  }
  for (let idx = 1; idx < cubicSheetRows.length; idx++) {
    const prev = at(cubicSheetRows, idx - 1, 'csPrev')
    const cur = at(cubicSheetRows, idx, 'csCur')
    check(
      cur.ratio < prev.ratio,
      `Discrete 3D cubic 6/L ratio must strictly decrease: L=${cur.sideLength} (${cur.ratio}) vs L=${prev.sideLength} (${prev.ratio})`,
    )
  }

  const wheelerRows: WheelerAuditRow[] = []
  const wheelerSurvivorIds: string[] = []
  for (const s of substrates) {
    const failed: string[] = []
    if (s.fourCyclesPerVertex <= 0) failed.push('P1_closed_plaquettes')
    if (s.growthClass !== 'exponential') failed.push('P2_open_exponential_sink')
    if (s.dihedralDegrees !== 90) failed.push('P3_right_angled_walls')
    if (s.flatBoundaryDimension < 3 || gravitonPolarizations(s.flatBoundaryDimension) <= 0) {
      failed.push('P4_graviton_and_wiring_d_ge_3')
    }
    if (
      s.flatBoundaryDimension !== 3 ||
      !s.hasNonCompactFlatBoundary ||
      ehrenfestOrbitalStiffnessFactor(s.flatBoundaryDimension) <= 0
    ) {
      failed.push('P5_ehrenfest_and_3d_6overL_sheet_d_le_3')
    }
    const passesAll = failed.length === 0
    if (passesAll) wheelerSurvivorIds.push(s.id)
    wheelerRows.push({ id: s.id, passesAll, failedPrerequisites: failed })
  }
  const betheWheeler = wheelerRows.find((r) => r.id === 'Bethe24')
  const mod3Wheeler = wheelerRows.find((r) => r.id === 'W24_mod3')
  check(
    betheWheeler !== undefined && betheWheeler.failedPrerequisites.includes('P3_right_angled_walls'),
    'Bethe24 (m=infinity, zero commuting walls) must fail Wheeler P3_right_angled_walls',
  )
  check(
    mod3Wheeler !== undefined && mod3Wheeler.failedPrerequisites.includes('P5_ehrenfest_and_3d_6overL_sheet_d_le_3'),
    'W24_mod3 (compact period-3 T^3 cusp) must fail Wheeler P5_ehrenfest_and_3d_6overL_sheet_d_le_3',
  )
  check(
    wheelerSurvivorIds.length === 1 && at(wheelerSurvivorIds, 0, 'ws0') === 'Hyp4D_3434',
    `Wheeler 5-prerequisite filter must uniquely select Hyp4D_3434, got [${wheelerSurvivorIds.join(', ')}]`,
  )

  return {
    discreteRuns,
    odeStepErrors: [run05.maxErrorVsExact, run025.maxErrorVsExact, run0125.maxErrorVsExact, run00625.maxErrorVsExact],
    odeStepRatios: [odeRatio1, odeRatio2, odeRatio3],
    odeFineError: runFine.maxErrorVsExact,
    odeRichardsonError,
    lambda3434,
    shell12RatioVsLambdaErr,
    volumeRows,
    cubicSheetRows,
    wheelerRows,
    wheelerSurvivorIds,
  }
}

// =================================================================================================
// MAIN DETERMINISTIC EXECUTION & VERBATIM REPORT
// =================================================================================================

function formatSci(value: number): string {
  return value.toExponential(3)
}

function main(): void {
  const m1 = runModule1OctonionFlow()
  const m2 = runModule2WelchSphericalDesign()
  const m3 = runModule3VariationalLandscape()
  const m4 = runModule4ReplicatorVolumeWheeler(m3.substrates)

  console.log('==========================================================================================')
  console.log('DETERMINISTIC VERIFICATION LAB: pathways-evolution-and-selection')
  console.log('==========================================================================================')

  console.log('\n[PARAMETER & REGULATOR DISCLOSURE]')
  console.log('  k_continuous (fitted continuous parameters) : 0')
  console.log('  k_discrete   (fitted discrete parameters)   : 0')
  console.log('  Comparative benchmark catalog & scope       : 9 benchmark substrates, 5 structural defect axes, 32 positive weight vectors')
  console.log('                                                (conditional comparative ablation over this 9-substrate catalog; non-regular ideal')
  console.log('                                                 4-polytopes such as P^4 and 38-facet glued 24-cells pass Wheeler P1-P5 unless')
  console.log('                                                 regularity, isotropy, or minimal-volume selection is additionally enforced)')
  console.log('  Regulators / solver parameters              : FD h = 1.0e-6; Octonion RK4 dt in {0.04, 0.02, 0.01} (T = 2.0, ref dt = 0.0005, 32 seeds + 8 neg controls);')
  console.log('                                                Welch RK4 dt in {0.2, 0.1, 0.05} (T = 6.0, ref dt = 0.0125), Riemannian BB+Armijo relax (max 4000 steps, 8 trials + N=8,12 neg controls);')
  console.log('                                                Direct graph/group BFS depths: Z3/D4/Hyp3D_344/Hyp3D_436 d<=4, Bethe24/Hyp5D_33343/Hyp4D_3434 d<=3, full W(D_4) |G|=192, W24_mod3 depth 2 + T^3 cusp;')
  console.log('                                                Replicator beta in {0.5, 1.0, 2.0, 5.0}, ODE RK4 dt in {0.05, 0.025, 0.0125, 0.00625, 0.003125} (beta = 0.5, T = 10.0);')
  console.log('                                                Shell radii r = 1..12; discrete cubic 6/L grids L in {2, 4, 8, 12}')
  console.log('  Randomness / silent clamps / timestamps     : ZERO PRNGs, ZERO silent clamps, ZERO wall-clock outputs')
  console.log(`  Total fail-closed assertion checks passed   : ${verifiedAssertionCount}`)

  console.log('\n[MODULE 1] 8D Octonion Associator-Cooling Riemannian Flow on V_3(Im O) (G_2 -> SO(4))')
  console.log(`  Norm multiplicativity max rel err (16 pairs): ${formatSci(m1.maxNormMultiplicativityError)} (< 1e-13 PASS)`)
  console.log(`  Basis triple associativity census           : ${m1.associativeBasisTriples} associative / ${m1.antiAssociativeBasisTriples} anti-associative (7/28 PASS)`)
  console.log(`  Exact identity E_assoc=4(1-<uv,w>^2) err    : ${formatSci(m1.maxIdentityDiscrepancy)} (< 1e-13 PASS)`)
  console.log(`  Dual-method Stiefel grad vs central FD err  : ${formatSci(m1.maxGradientDiscrepancy)} (< 1e-8 PASS)`)
  console.log(
    `  RK4 step halving (dt=0.04,0.02,0.01, T=2.0) : errs = [${formatSci(m1.stepConvergenceErrors[0])}, ${formatSci(m1.stepConvergenceErrors[1])}, ${formatSci(m1.stepConvergenceErrors[2])}], ratios = [${m1.stepConvergenceRatios[0].toFixed(2)}x, ${m1.stepConvergenceRatios[1].toFixed(2)}x]`,
  )
  console.log(`  Exact logistic E(t) analytical cross-check  : max diff = ${formatSci(m1.maxAnalyticalLogisticDiscrepancy)} (< 1e-10 PASS)`)
  console.log(
    `  32 Stiefel trajectories (T=2.0, dt=0.01)    : E_init in [${m1.initialEnergyMin.toFixed(4)}, ${m1.initialEnergyMax.toFixed(4)}] -> max E_final = ${formatSci(m1.finalEnergyMax)}, min |<uv,w>| = ${m1.finalInnerProductMin.toFixed(15)}`,
  )
  console.log(
    `  Quaternion H subset O closure (32 trials)   : max closure res = ${formatSci(m1.maxQuaternionClosureResidual)}, max 64-triple assoc = ${formatSci(m1.maxSubalgebraAssociator)}`,
  )
  console.log(
    `  [NEG CONTROL] Unconstrained (S^6)^3 (${m1.negControlCount} runs, coplanar/collinear basin <u0 v0, w0>=0, max|<u0 v0,w0>|=${formatSci(m1.negControlMaxInitUvDotW)}): min init det(Gram) = ${m1.negControlMinInitialGramDet.toFixed(4)} -> max final E = ${formatSci(m1.negControlMaxFinalEnergy)}, max final det(Gram) = ${formatSci(m1.negControlMaxFinalGramDet)} (< 1e-10 rank<3 collapse CONFIRMED)`,
  )

  console.log('\n[MODULE 2] 4D S^3 Spherical 5-Design Welch Floor (1/8), D_4 Saturation & Riemannian Relaxation')
  console.log(`  D_4 24-root exact Welch check               : Phi_4 = ${m2.d4Phi4.toFixed(15)} (72/576 = 0.125), Frobenius res = ${formatSci(m2.d4FrobeniusResidual)}`)
  console.log(`  Frobenius identity Phi_4-1/8 = (1/N^2)||T-(N/8)J||_F^2 : max discrepancy = ${formatSci(m2.maxFrobeniusIdentityDiscrepancy)} (< 1e-13 PASS)`)
  console.log(`  Dual-method S^3 grad vs central FD err      : ${formatSci(m2.maxWelchGradientDiscrepancy)} (< 1e-8 PASS)`)
  console.log(
    `  RK4 step halving (dt=0.2,0.1,0.05, T=6.0)   : errs = [${formatSci(m2.stepConvergenceErrors[0])}, ${formatSci(m2.stepConvergenceErrors[1])}, ${formatSci(m2.stepConvergenceErrors[2])}], ratios = [${m2.stepConvergenceRatios[0].toFixed(2)}x, ${m2.stepConvergenceRatios[1].toFixed(2)}x]`,
  )
  console.log(
    `  8 antipodal 12-axis (N=24) relaxations      : init excess in [${formatSci(m2.trialInitialExcessMin)}, ${formatSci(m2.trialInitialExcessMax)}] -> max final excess = ${formatSci(m2.trialFinalExcessMax)} (< 1e-12 PASS), max tensor Frob = ${formatSci(m2.trialFinalFrobeniusMax)}, exact D_4 spectrum count = ${m2.trialExactD4IsometryCount}/${m2.trialCount}`,
  )
  console.log(
    `  [NEG CONTROL] N=8  (4 antipodal axes)       : final Phi_4 = ${m2.negN8FinalPhi4.toFixed(12)} >= floor ${m2.negN8TheoreticalFloor.toFixed(6)} (strictly 2.00x above 1/8 CONFIRMED)`,
  )
  console.log(
    `  [NEG CONTROL] N=12 (6 antipodal axes)       : final Phi_4 = ${m2.negN12FinalPhi4.toFixed(12)} >= floor ${m2.negN12TheoreticalFloor.toFixed(6)} (strictly > 1/8 CONFIRMED)`,
  )

  console.log('\n[MODULE 3] 9-Substrate Variational Free-Energy Landscape, Pareto Frontier & Weight Ablation')
  console.log(
    `  SO(d)-invariant Welch excess rotation check : 45-deg rotated {3,4,4} oct normals diff = ${formatSci(m3.graphAudit.octRotationInvarianceDiff)} (< 1e-14 PASS)`,
  )
  console.log(
    `  Direct graph/group invariants computed      : Z3 shells=[${m3.graphAudit.z3Shells.join(',')}], D4_flat shells=[${m3.graphAudit.d4FlatShells.join(',')}], Bethe24 shells=[${m3.graphAudit.betheShells.join(',')}]`,
  )
  console.log(
    `                                                WD4_finite |G|=${m3.graphAudit.wd4Order}, commuting=${m3.graphAudit.wd4CommutingPairs}, 4-cyc=${m3.graphAudit.wd4FourCycles}; W24_mod3 commuting=${m3.graphAudit.w24Mod3CommutingPairs}, 4-cyc=${m3.graphAudit.w24Mod3FourCycles} (600 ordered), cusp=T^3 period ${m3.graphAudit.w24Mod3CuspPeriod}`,
  )
  console.log(
    `                                                Hyp3D_344 shells=[${m3.graphAudit.hyp3D344Shells.join(',')}]; Hyp3D_436 shells=[${m3.graphAudit.hyp3D436Shells.join(',')}], 4-cyc=0, 6-cyc=${m3.graphAudit.hyp3D436SixCycles} (girth 6), lambda=${m3.graphAudit.hyp3D436Lambda.toFixed(9)}`,
  )
  console.log(
    `                                                Hyp5D_33343 shells=[${m3.graphAudit.hyp5D33343Shells.join(',')}], s3/s2=${m3.graphAudit.hyp5D33343S3OverS2.toFixed(4)}, |B(3)|^(1/3)=${m3.graphAudit.hyp5D33343SubmultUpperBound.toFixed(4)} (<25), commuting=${m3.graphAudit.hyp5D33343CommutingPairs}, dual 4-cyc=${m3.graphAudit.hyp5D33343DualFourCycles}`,
  )
  console.log(
    `                                                Hyp4D_3434 shells=[${m3.graphAudit.hyp4D3434Shells.join(',')}], commuting=${m3.graphAudit.hyp4D3434CommutingPairs}, 4-cyc=96, non-compact E^3 cusp verified`,
  )
  console.log(
    '  Substrate    | d_bind | d_rel | d_iso        | d_wall | d_pinch | F(w=1) | 4-cyc | deg | boundary       | branching',
  )
  console.log(
    '  -------------+--------+-------+--------------+--------+---------+--------+-------+-----+----------------+---------------------------',
  )
  for (const s of m3.substrates) {
    const f1 = freeEnergy(s, [1, 1, 1, 1, 1])
    const isoCol = s.isotropyError === null ? 'N/A (tree)* ' : s.defects[2].toFixed(6).padStart(12)
    const degCol = s.dihedralDegrees === null ? 'inf' : String(s.dihedralDegrees)
    console.log(
      `  ${s.id.padEnd(12)} | ${String(s.defects[0]).padStart(6)} | ${String(s.defects[1]).padStart(5)} | ` +
        `${isoCol} | ${String(s.defects[3]).padStart(6)} | ${String(s.defects[4]).padStart(7)} | ` +
        `${f1.toFixed(4).padStart(6)} | ${String(s.fourCyclesPerVertex).padStart(5)} | ${degCol.padStart(3)} | ` +
        `${s.boundaryDescription.padEnd(14)} | ${s.branchingNote}`,
    )
  }
  console.log('  * Bethe24 has no ambient Euclidean tangent star (geometrically NaN) -> explicit penalty d_iso = 1.000000 in F_w.')
  console.log(
    `  32-vector positive weight sweep             : Hyp4D_3434 UNIQUE strict global min (F=0, rival min gap in [${m3.minGapAcrossPositiveGrid.toFixed(4)}, ${m3.maxGapAcrossPositiveGrid.toFixed(4)}])`,
  )
  console.log(
    `  Pareto frontier                             : [${m3.paretoOptimalIds.join(', ')}] strictly dominates ${m3.dominatedBy3434Count}/8 rivals`,
  )
  console.log('  [NEG CONTROLS] Weight-Ablation Phase Diagram:')
  for (const ab of m3.ablations) {
    console.log(
      `    ${ab.label.padEnd(28)} -> F=0 ties: [${ab.zeroEnergyIds.join(', ')}] | branching-volume winner: ${ab.volumeWinnerAmongTied}`,
    )
  }

  console.log('\n[MODULE 4] Replicator Dynamics, Constrained Volume Dominance & Wheeler Survival Filter')
  console.log('  Discrete Boltzmann Replicator (9 substrates, F(w=1)):')
  console.log('    beta | init        | steps | p_0(3434) | p_T(3434)          | max |sum p - 1| | monotone steps')
  console.log('    -----+-------------+-------+-----------+--------------------+-----------------+---------------')
  for (const run of m4.discreteRuns) {
    console.log(
      `    ${run.beta.toFixed(1).padStart(4)} | ${run.initKind.padEnd(11)} | ${String(run.steps).padStart(5)} | ` +
        `${run.initialP3434.toFixed(6).padStart(9)} | ${run.finalP3434.toFixed(15).padStart(18)} | ` +
        `${formatSci(run.maxNormError).padStart(15)} | ${String(run.strictlyMonotoneSteps).padStart(14)}`,
    )
  }
  console.log(
    `  Continuous Replicator ODE RK4 vs closed-form: dt=[0.05,0.025,0.0125,0.00625] errs=[${formatSci(m4.odeStepErrors[0])}, ${formatSci(m4.odeStepErrors[1])}, ${formatSci(m4.odeStepErrors[2])}, ${formatSci(m4.odeStepErrors[3])}], ratios=[${m4.odeStepRatios[0].toFixed(2)}x, ${m4.odeStepRatios[1].toFixed(2)}x, ${m4.odeStepRatios[2].toFixed(2)}x], Rich=${formatSci(m4.odeRichardsonError)}, fine(dt=0.003125)=${formatSci(m4.odeFineError)}`,
  )
  console.log(
    `  Steinberg vs Cartier-Foata exact BigInt     : 13/13 identical (r=0..12), lambda_3434 = ${m4.lambda3434.toFixed(14)}, |S12/S11 - lambda| = ${formatSci(m4.shell12RatioVsLambdaErr)}`,
  )
  console.log('  Constrained Volume Dominance vs Unfiltered Bethe Negative Control (r = 1..12):')
  console.log('    r  | |dB_r({3,4,3,4})|   | (r+1)^4 | D_4 exact | Bethe 24*23^(r-1)    | 3434/(r+1)^4 | Bethe/3434')
  console.log('    ---+---------------------+---------+-----------+----------------------+--------------+-----------')
  for (const row of m4.volumeRows) {
    console.log(
      `    ${String(row.radius).padStart(2)} | ${row.shell3434.toString().padStart(19)} | ` +
        `${row.flatPolyBound.toString().padStart(7)} | ${row.flatD4ExactShell.toString().padStart(9)} | ` +
        `${row.bethe24Shell.toString().padStart(20)} | ${formatSci(row.ratio3434OverFlatPoly).padStart(12)} | ` +
        `${row.ratioBetheOver3434.toFixed(4).padStart(10)}`,
    )
  }
  console.log(
    `  Discrete LxLxL cubic 6/L enumeration        : ${m4.cubicSheetRows.map((r) => `L=${r.sideLength}: ${r.exposedFaces}/${r.cubes}=${r.ratio.toFixed(4)}`).join(' > ')} (strictly decreasing PASS)`,
  )
  console.log('  Wheeler 5-Prerequisite Survival Filter Audit (P5 requires flatBoundaryDimension === 3 AND non-compact cusp):')
  for (const row of m4.wheelerRows) {
    const status = row.passesAll ? 'SURVIVES (5/5)' : `ELIMINATED: ${row.failedPrerequisites.join(', ')}`
    console.log(`    ${row.id.padEnd(12)} -> ${status}`)
  }
  console.log(`  Wheeler unique survivor (9-catalog scope)   : ${m4.wheelerSurvivorIds.length}/9 -> [${m4.wheelerSurvivorIds.join(', ')}]`)
  console.log('  Scope caveat                                : Non-regular ideal 4-polytopes (e.g. P^4 and 38-facet glued 24-cells) also satisfy Wheeler P1-P5 unless regularity, isotropy, or minimal-volume selection is enforced.')

  console.log('\nPASS pathways-evolution-and-selection: ALL MODULES, DUAL-METHOD CHECKS, AND NEGATIVE CONTROLS PASSED')
}

main()

export {}
