// =================================================================================================
// 4D (3+1D) CHIRAL GAUGE CONTINUUM EXTRAPOLATION TOWER (SU(2) x Spin(7) UNQUENCHED SMG HMC)
// AND 4D NON-ABELIAN SU(2)_L x U(1)_Y LUSCHER-NEUBERGER 2-TORUS MEASURE INTEGRABILITY (TYPESCRIPT)
// =================================================================================================
//
// Zero external dependencies, strict TypeScript (--strict --noUncheckedIndexedAccess),
// strictly deterministic (bit-exact 64-bit SplitMix64 mirroring
// code/compute/physics/chiral-4d-extrap-luscher-rust/src/main.rs in Part 1; zero PRNG in Part 2).
// =================================================================================================

const PI = Math.PI
const MASK64 = (1n << 64n) - 1n

// =================================================================================================
// 1. BIT-EXACT 64-BIT SPLITMIX64, COMPLEX, QUATERNION SU(2), AND LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

export class SplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & MASK64
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & MASK64
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64
    return (z ^ (z >> 31n)) & MASK64
  }

  nextF64(): number {
    return Number(this.nextU64() >> 11n) * (1.0 / 9_007_199_254_740_992.0)
  }

  nextNormal(): number {
    const u1 = Math.max(this.nextF64(), 1e-15)
    const u2 = this.nextF64()
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * PI * u2)
  }
}

export interface C64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }
const C_I: C64 = { re: 0, im: 1 }

function cCis(th: number): C64 {
  return { re: Math.cos(th), im: Math.sin(th) }
}
function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cNeg(a: C64): C64 {
  return { re: -a.re, im: -a.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

export interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

const Q_ZERO: Quat = { a0: 0, a1: 0, a2: 0, a3: 0 }
const Q_ID: Quat = { a0: 1, a1: 0, a2: 0, a3: 0 }

function qNormSq(q: Quat): number {
  return q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3
}
function qNorm(q: Quat): number {
  return Math.sqrt(qNormSq(q))
}
function qNormalize(q: Quat): Quat {
  const n = qNorm(q)
  return { a0: q.a0 / n, a1: q.a1 / n, a2: q.a2 / n, a3: q.a3 / n }
}
function qAdd(a: Quat, b: Quat): Quat {
  return { a0: a.a0 + b.a0, a1: a.a1 + b.a1, a2: a.a2 + b.a2, a3: a.a3 + b.a3 }
}
function qScale(a: Quat, s: number): Quat {
  return { a0: a.a0 * s, a1: a.a1 * s, a2: a.a2 * s, a3: a.a3 * s }
}
function qConj(q: Quat): Quat {
  return { a0: q.a0, a1: -q.a1, a2: -q.a2, a3: -q.a3 }
}
function qMul(a: Quat, b: Quat): Quat {
  return {
    a0: a.a0 * b.a0 - a.a1 * b.a1 - a.a2 * b.a2 - a.a3 * b.a3,
    a1: a.a0 * b.a1 + a.a1 * b.a0 - a.a2 * b.a3 + a.a3 * b.a2,
    a2: a.a0 * b.a2 + a.a1 * b.a3 + a.a2 * b.a0 - a.a3 * b.a1,
    a3: a.a0 * b.a3 - a.a1 * b.a2 + a.a2 * b.a1 + a.a3 * b.a0,
  }
}
function qFromExp(v0: number, v1: number, v2: number): Quat {
  const th = Math.sqrt(v0 * v0 + v1 * v1 + v2 * v2)
  if (th < 1e-12) {
    const s = 1.0 - (th * th) / 6.0
    return qNormalize({ a0: 1.0 - 0.5 * th * th, a1: s * v0, a2: s * v1, a3: s * v2 })
  }
  const s = Math.sin(th) / th
  return { a0: Math.cos(th), a1: s * v0, a2: s * v1, a3: s * v2 }
}
function qFrobDist(a: Quat, b: Quat): number {
  const d0 = a.a0 - b.a0
  const d1 = a.a1 - b.a1
  const d2 = a.a2 - b.a2
  const d3 = a.a3 - b.a3
  return Math.sqrt(2.0 * (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3))
}
function qToMat2(q: Quat): [[C64, C64], [C64, C64]] {
  return [
    [
      { re: q.a0, im: q.a3 },
      { re: q.a2, im: q.a1 },
    ],
    [
      { re: -q.a2, im: q.a1 },
      { re: q.a0, im: -q.a3 },
    ],
  ]
}
function qSample(rng: SplitMix64): Quat {
  return qNormalize({
    a0: rng.nextNormal(),
    a1: rng.nextNormal(),
    a2: rng.nextNormal(),
    a3: rng.nextNormal(),
  })
}

type Mat2 = [[C64, C64], [C64, C64]]
function mat2Sub(a: Mat2, b: Mat2): Mat2 {
  return [
    [cSub(a[0][0], b[0][0]), cSub(a[0][1], b[0][1])],
    [cSub(a[1][0], b[1][0]), cSub(a[1][1], b[1][1])],
  ]
}
function mat2Mul(a: Mat2, b: Mat2): Mat2 {
  return [
    [
      cAdd(cMul(a[0][0], b[0][0]), cMul(a[0][1], b[1][0])),
      cAdd(cMul(a[0][0], b[0][1]), cMul(a[0][1], b[1][1])),
    ],
    [
      cAdd(cMul(a[1][0], b[0][0]), cMul(a[1][1], b[1][0])),
      cAdd(cMul(a[1][0], b[0][1]), cMul(a[1][1], b[1][1])),
    ],
  ]
}
function mat2Frob(a: Mat2): number {
  return Math.sqrt(
    a[0][0].re ** 2 +
      a[0][0].im ** 2 +
      a[0][1].re ** 2 +
      a[0][1].im ** 2 +
      a[1][0].re ** 2 +
      a[1][0].im ** 2 +
      a[1][1].re ** 2 +
      a[1][1].im ** 2,
  )
}

interface QuatMatSoA {
  readonly n: number
  readonly q0: Float64Array
  readonly q1: Float64Array
  readonly q2: Float64Array
  readonly q3: Float64Array
}

function quatMatZeros(n: number): QuatMatSoA {
  const nn = n * n
  return {
    n,
    q0: new Float64Array(nn),
    q1: new Float64Array(nn),
    q2: new Float64Array(nn),
    q3: new Float64Array(nn),
  }
}

function quatMatGet(m: QuatMatSoA, r: number, c: number): Quat {
  const idx = r * m.n + c
  return { a0: m.q0[idx]!, a1: m.q1[idx]!, a2: m.q2[idx]!, a3: m.q3[idx]! }
}

function quatLuLogDetOnly(mat: QuatMatSoA): { readonly logDet: number; readonly minPivSq: number } {
  const n = mat.n
  const a0 = new Float64Array(mat.q0)
  const a1 = new Float64Array(mat.q1)
  const a2 = new Float64Array(mat.q2)
  const a3 = new Float64Array(mat.q3)
  let logDet = 0.0
  let minPivSq = Infinity
  for (let col = 0; col < n; col++) {
    let piv = col
    const d0Idx = col * n + col
    let maxV2 =
      a0[d0Idx]! ** 2 + a1[d0Idx]! ** 2 + a2[d0Idx]! ** 2 + a3[d0Idx]! ** 2
    for (let row = col + 1; row < n; row++) {
      const idx = row * n + col
      const v2 = a0[idx]! ** 2 + a1[idx]! ** 2 + a2[idx]! ** 2 + a3[idx]! ** 2
      if (v2 > maxV2) {
        maxV2 = v2
        piv = row
      }
    }
    minPivSq = Math.min(minPivSq, maxV2)
    if (maxV2 <= 1e-26) throw new Error('Singular quaternion matrix in LU')
    if (piv !== col) {
      const cOff = col * n
      const pOff = piv * n
      for (let j = col; j < n; j++) {
        const t0 = a0[cOff + j]!
        const t1 = a1[cOff + j]!
        const t2 = a2[cOff + j]!
        const t3 = a3[cOff + j]!
        a0[cOff + j] = a0[pOff + j]!
        a1[cOff + j] = a1[pOff + j]!
        a2[cOff + j] = a2[pOff + j]!
        a3[cOff + j] = a3[pOff + j]!
        a0[pOff + j] = t0
        a1[pOff + j] = t1
        a2[pOff + j] = t2
        a3[pOff + j] = t3
      }
    }
    const dIdx = col * n + col
    const d0 = a0[dIdx]!
    const d1 = a1[dIdx]!
    const d2 = a2[dIdx]!
    const d3 = a3[dIdx]!
    const dSq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
    logDet += Math.log(dSq)
    const id0 = d0 / dSq
    const id1 = -d1 / dSq
    const id2 = -d2 / dSq
    const id3 = -d3 / dSq
    const cOff = col * n
    for (let row = col + 1; row < n; row++) {
      const rOff = row * n
      const r0 = a0[rOff + col]!
      const r1 = a1[rOff + col]!
      const r2 = a2[rOff + col]!
      const r3 = a3[rOff + col]!
      if (r0 === 0 && r1 === 0 && r2 === 0 && r3 === 0) continue
      const f0 = r0 * id0 - r1 * id1 - r2 * id2 - r3 * id3
      const f1 = r0 * id1 + r1 * id0 - r2 * id3 + r3 * id2
      const f2 = r0 * id2 + r1 * id3 + r2 * id0 - r3 * id1
      const f3 = r0 * id3 - r1 * id2 + r2 * id1 + r3 * id0
      for (let j = col + 1; j < n; j++) {
        const c0 = a0[cOff + j]!
        const c1 = a1[cOff + j]!
        const c2 = a2[cOff + j]!
        const c3 = a3[cOff + j]!
        a0[rOff + j] = a0[rOff + j]! - (f0 * c0 - f1 * c1 - f2 * c2 - f3 * c3)
        a1[rOff + j] = a1[rOff + j]! - (f0 * c1 + f1 * c0 - f2 * c3 + f3 * c2)
        a2[rOff + j] = a2[rOff + j]! - (f0 * c2 + f1 * c3 + f2 * c0 - f3 * c1)
        a3[rOff + j] = a3[rOff + j]! - (f0 * c3 - f1 * c2 + f2 * c1 + f3 * c0)
      }
    }
  }
  return { logDet, minPivSq }
}

function quatLuLogDetAndInv(
  mat: QuatMatSoA,
  corruptOrder = false,
): { readonly logDet: number; readonly minPivSq: number; readonly inv: QuatMatSoA } {
  const n = mat.n
  const nn = n * n
  const a0 = new Float64Array(mat.q0)
  const a1 = new Float64Array(mat.q1)
  const a2 = new Float64Array(mat.q2)
  const a3 = new Float64Array(mat.q3)
  const perm = new Int32Array(n)
  for (let i = 0; i < n; i++) perm[i] = i
  let logDet = 0.0
  let minPivSq = Infinity

  for (let col = 0; col < n; col++) {
    let piv = col
    const d0Idx = col * n + col
    let maxV2 = a0[d0Idx]! ** 2 + a1[d0Idx]! ** 2 + a2[d0Idx]! ** 2 + a3[d0Idx]! ** 2
    for (let row = col + 1; row < n; row++) {
      const idx = row * n + col
      const v2 = a0[idx]! ** 2 + a1[idx]! ** 2 + a2[idx]! ** 2 + a3[idx]! ** 2
      if (v2 > maxV2) {
        maxV2 = v2
        piv = row
      }
    }
    minPivSq = Math.min(minPivSq, maxV2)
    if (maxV2 <= 1e-26) throw new Error('Singular quaternion matrix in LU inv')
    if (piv !== col) {
      const pt = perm[col]!
      perm[col] = perm[piv]!
      perm[piv] = pt
      const cOff = col * n
      const pOff = piv * n
      for (let j = 0; j < n; j++) {
        const t0 = a0[cOff + j]!
        const t1 = a1[cOff + j]!
        const t2 = a2[cOff + j]!
        const t3 = a3[cOff + j]!
        a0[cOff + j] = a0[pOff + j]!
        a1[cOff + j] = a1[pOff + j]!
        a2[cOff + j] = a2[pOff + j]!
        a3[cOff + j] = a3[pOff + j]!
        a0[pOff + j] = t0
        a1[pOff + j] = t1
        a2[pOff + j] = t2
        a3[pOff + j] = t3
      }
    }
    const dIdx = col * n + col
    const d0 = a0[dIdx]!
    const d1 = a1[dIdx]!
    const d2 = a2[dIdx]!
    const d3 = a3[dIdx]!
    const dSq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
    logDet += Math.log(dSq)
    const id0 = d0 / dSq
    const id1 = -d1 / dSq
    const id2 = -d2 / dSq
    const id3 = -d3 / dSq
    const cOff = col * n
    for (let row = col + 1; row < n; row++) {
      const rOff = row * n
      const r0 = a0[rOff + col]!
      const r1 = a1[rOff + col]!
      const r2 = a2[rOff + col]!
      const r3 = a3[rOff + col]!
      const f0 = corruptOrder
        ? id0 * r0 - id1 * r1 - id2 * r2 - id3 * r3
        : r0 * id0 - r1 * id1 - r2 * id2 - r3 * id3
      const f1 = corruptOrder
        ? id0 * r1 + id1 * r0 - id2 * r3 + id3 * r2
        : r0 * id1 + r1 * id0 - r2 * id3 + r3 * id2
      const f2 = corruptOrder
        ? id0 * r2 + id1 * r3 + id2 * r0 - id3 * r1
        : r0 * id2 + r1 * id3 + r2 * id0 - r3 * id1
      const f3 = corruptOrder
        ? id0 * r3 - id1 * r2 + id2 * r1 + id3 * r0
        : r0 * id3 - r1 * id2 + r2 * id1 + r3 * id0
      a0[rOff + col] = f0
      a1[rOff + col] = f1
      a2[rOff + col] = f2
      a3[rOff + col] = f3
      if (f0 === 0 && f1 === 0 && f2 === 0 && f3 === 0) continue
      for (let j = col + 1; j < n; j++) {
        const c0 = a0[cOff + j]!
        const c1 = a1[cOff + j]!
        const c2 = a2[cOff + j]!
        const c3 = a3[cOff + j]!
        a0[rOff + j] = a0[rOff + j]! - (f0 * c0 - f1 * c1 - f2 * c2 - f3 * c3)
        a1[rOff + j] = a1[rOff + j]! - (f0 * c1 + f1 * c0 - f2 * c3 + f3 * c2)
        a2[rOff + j] = a2[rOff + j]! - (f0 * c2 + f1 * c3 + f2 * c0 - f3 * c1)
        a3[rOff + j] = a3[rOff + j]! - (f0 * c3 - f1 * c2 + f2 * c1 + f3 * c0)
      }
    }
  }

  const x0 = new Float64Array(nn)
  const x1 = new Float64Array(nn)
  const x2 = new Float64Array(nn)
  const x3 = new Float64Array(nn)
  for (let i = 0; i < n; i++) x0[i * n + perm[i]!] = 1.0
  for (let j = 0; j < n; j++) {
    const jOff = j * n
    for (let i = j + 1; i < n; i++) {
      const idx = i * n + j
      const l0 = a0[idx]!
      const l1 = a1[idx]!
      const l2 = a2[idx]!
      const l3 = a3[idx]!
      if (l0 === 0 && l1 === 0 && l2 === 0 && l3 === 0) continue
      const iOff = i * n
      for (let k = 0; k < n; k++) {
        const y0 = x0[jOff + k]!
        const y1 = x1[jOff + k]!
        const y2 = x2[jOff + k]!
        const y3 = x3[jOff + k]!
        if (corruptOrder) {
          x0[iOff + k] = x0[iOff + k]! - (y0 * l0 - y1 * l1 - y2 * l2 - y3 * l3)
          x1[iOff + k] = x1[iOff + k]! - (y0 * l1 + y1 * l0 - y2 * l3 + y3 * l2)
          x2[iOff + k] = x2[iOff + k]! - (y0 * l2 + y1 * l3 + y2 * l0 - y3 * l1)
          x3[iOff + k] = x3[iOff + k]! - (y0 * l3 - y1 * l2 + y2 * l1 + y3 * l0)
        } else {
          x0[iOff + k] = x0[iOff + k]! - (l0 * y0 - l1 * y1 - l2 * y2 - l3 * y3)
          x1[iOff + k] = x1[iOff + k]! - (l0 * y1 + l1 * y0 - l2 * y3 + l3 * y2)
          x2[iOff + k] = x2[iOff + k]! - (l0 * y2 + l1 * y3 + l2 * y0 - l3 * y1)
          x3[iOff + k] = x3[iOff + k]! - (l0 * y3 - l1 * y2 + l2 * y1 + l3 * y0)
        }
      }
    }
  }
  for (let j = n - 1; j >= 0; j--) {
    const jOff = j * n
    const d0 = a0[jOff + j]!
    const d1 = a1[jOff + j]!
    const d2 = a2[jOff + j]!
    const d3 = a3[jOff + j]!
    const dSq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
    const id0 = d0 / dSq
    const id1 = -d1 / dSq
    const id2 = -d2 / dSq
    const id3 = -d3 / dSq
    for (let k = 0; k < n; k++) {
      const y0 = x0[jOff + k]!
      const y1 = x1[jOff + k]!
      const y2 = x2[jOff + k]!
      const y3 = x3[jOff + k]!
      x0[jOff + k] = id0 * y0 - id1 * y1 - id2 * y2 - id3 * y3
      x1[jOff + k] = id0 * y1 + id1 * y0 - id2 * y3 + id3 * y2
      x2[jOff + k] = id0 * y2 + id1 * y3 + id2 * y0 - id3 * y1
      x3[jOff + k] = id0 * y3 - id1 * y2 + id2 * y1 + id3 * y0
    }
    for (let i = 0; i < j; i++) {
      const idx = i * n + j
      const u0 = a0[idx]!
      const u1 = a1[idx]!
      const u2 = a2[idx]!
      const u3 = a3[idx]!
      if (u0 === 0 && u1 === 0 && u2 === 0 && u3 === 0) continue
      const iOff = i * n
      for (let k = 0; k < n; k++) {
        const y0 = x0[jOff + k]!
        const y1 = x1[jOff + k]!
        const y2 = x2[jOff + k]!
        const y3 = x3[jOff + k]!
        x0[iOff + k] = x0[iOff + k]! - (u0 * y0 - u1 * y1 - u2 * y2 - u3 * y3)
        x1[iOff + k] = x1[iOff + k]! - (u0 * y1 + u1 * y0 - u2 * y3 + u3 * y2)
        x2[iOff + k] = x2[iOff + k]! - (u0 * y2 + u1 * y3 + u2 * y0 - u3 * y1)
        x3[iOff + k] = x3[iOff + k]! - (u0 * y3 - u1 * y2 + u2 * y1 + u3 * y0)
      }
    }
  }
  return { logDet, minPivSq, inv: { n, q0: x0, q1: x1, q2: x2, q3: x3 } }
}

function wrapPhase(ph: number): number {
  const w = (((ph + PI) % (2.0 * PI)) + 2.0 * PI) % (2.0 * PI)
  return w - PI
}

function complexLuLogDet(
  reIn: Float64Array,
  imIn: Float64Array,
  n: number,
): { readonly logAbs: number; readonly phase: number } {
  const ar = new Float64Array(reIn)
  const ai = new Float64Array(imIn)
  let logAbs = 0.0
  let phase = 0.0
  for (let col = 0; col < n; col++) {
    let piv = col
    let maxV2 = ar[col * n + col]! ** 2 + ai[col * n + col]! ** 2
    for (let row = col + 1; row < n; row++) {
      const v2 = ar[row * n + col]! ** 2 + ai[row * n + col]! ** 2
      if (v2 > maxV2) {
        maxV2 = v2
        piv = row
      }
    }
    if (maxV2 <= 1e-30) return { logAbs: -Infinity, phase: 0 }
    if (piv !== col) {
      const cOff = col * n
      const pOff = piv * n
      for (let j = col; j < n; j++) {
        const tr = ar[cOff + j]!
        const ti = ai[cOff + j]!
        ar[cOff + j] = ar[pOff + j]!
        ai[cOff + j] = ai[pOff + j]!
        ar[pOff + j] = tr
        ai[pOff + j] = ti
      }
      phase += PI
    }
    const dr = ar[col * n + col]!
    const di = ai[col * n + col]!
    const d2 = dr * dr + di * di
    logAbs += 0.5 * Math.log(d2)
    phase += Math.atan2(di, dr)
    const idr = dr / d2
    const idi = -di / d2
    const cOff = col * n
    for (let row = col + 1; row < n; row++) {
      const rOff = row * n
      const rr = ar[rOff + col]!
      const ri = ai[rOff + col]!
      const fr = rr * idr - ri * idi
      const fi = rr * idi + ri * idr
      if (fr === 0.0 && fi === 0.0) continue
      for (let j = col + 1; j < n; j++) {
        const cr = ar[cOff + j]!
        const ci = ai[cOff + j]!
        ar[rOff + j] = ar[rOff + j]! - (fr * cr - fi * ci)
        ai[rOff + j] = ai[rOff + j]! - (fr * ci + fi * cr)
      }
    }
  }
  return { logAbs, phase: wrapPhase(phase) }
}

interface CMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function cmatZeros(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function cmatMul(a: CMat, b: CMat): CMat {
  const n = a.n
  const out = cmatZeros(n)
  const ar = a.re
  const ai = a.im
  const br = b.re
  const bi = b.im
  const cr = out.re
  const ci = out.im
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let k = 0; k < n; k++) {
      const akr = ar[iOff + k]!
      const aki = ai[iOff + k]!
      if (akr === 0 && aki === 0) continue
      const kOff = k * n
      for (let j = 0; j < n; j++) {
        const bkr = br[kOff + j]!
        const bki = bi[kOff + j]!
        cr[iOff + j] = cr[iOff + j]! + (akr * bkr - aki * bki)
        ci[iOff + j] = ci[iOff + j]! + (akr * bki + aki * bkr)
      }
    }
  }
  return out
}

function tridiagQl(d: Float64Array, eIn: Float64Array, zT: Float64Array, n: number): void {
  const e = new Float64Array(n)
  for (let i = 1; i < n; i++) e[i - 1] = eIn[i]!
  e[n - 1] = 0
  for (let l = 0; l < n; l++) {
    let iter = 0
    while (true) {
      let m = l
      while (m < n - 1) {
        const dd = Math.abs(d[m]!) + Math.abs(d[m + 1]!)
        if (Math.abs(e[m]!) <= 1e-15 * dd) break
        m++
      }
      if (m === l) break
      iter++
      if (iter > 60) break
      let g = (d[l + 1]! - d[l]!) / (2.0 * e[l]!)
      let r = Math.hypot(g, 1.0)
      g = d[m]! - d[l]! + e[l]! / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)))
      let s = 1.0
      let c = 1.0
      let p = 0.0
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i]!
        const b = c * e[i]!
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0) {
          d[i + 1] = d[i + 1]! - p
          e[m] = 0
          break
        }
        s = f / r
        c = g / r
        g = d[i + 1]! - p
        const t = (d[i]! - g) * s + 2.0 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b
        const off0 = i * n
        const off1 = (i + 1) * n
        for (let k = 0; k < n; k++) {
          const z0 = zT[off0 + k]!
          const z1 = zT[off1 + k]!
          zT[off1 + k] = s * z0 + c * z1
          zT[off0 + k] = c * z0 - s * z1
        }
      }
      d[l] = d[l]! - p
      e[l] = g
      e[m] = 0
    }
  }
}

/// Exact complex Hermitian Householder + QL eigensolver (`A V = V diag(E)`, sorted ascending).
/// Column `k` is stored contiguously at `vecsRe[k*n..(k+1)*n]`, `vecsIm[k*n..(k+1)*n]`.
function hermitianEig(mat: CMat): {
  readonly vals: Float64Array
  readonly vecsRe: Float64Array
  readonly vecsIm: Float64Array
} {
  const n = mat.n
  const ar = new Float64Array(mat.re)
  const ai = new Float64Array(mat.im)
  const betas = new Float64Array(n)
  const subR = new Float64Array(n)
  const subI = new Float64Array(n)
  const pr = new Float64Array(n)
  const pi = new Float64Array(n)
  const ur = new Float64Array(n)
  const ui = new Float64Array(n)

  for (let k = 0; k < Math.max(0, n - 2); k++) {
    let sigma = 0.0
    for (let j = k + 1; j < n; j++) {
      const xr = ar[j * n + k]!
      const xi = ai[j * n + k]!
      sigma += xr * xr + xi * xi
    }
    if (sigma <= 1e-30) {
      betas[k] = 0
      subR[k + 1] = 0
      subI[k + 1] = 0
      continue
    }
    const norm = Math.sqrt(sigma)
    const x0r = ar[(k + 1) * n + k]!
    const x0i = ai[(k + 1) * n + k]!
    const r0 = Math.hypot(x0r, x0i)
    const omR = r0 > 0 ? x0r / r0 : 1.0
    const omI = r0 > 0 ? x0i / r0 : 0.0
    const m = n - k - 1
    ur[0] = (r0 + norm) * omR
    ui[0] = (r0 + norm) * omI
    for (let t = 1; t < m; t++) {
      ur[t] = ar[(k + 1 + t) * n + k]!
      ui[t] = ai[(k + 1 + t) * n + k]!
    }
    const beta = 1.0 / (norm * (norm + r0))
    betas[k] = beta

    for (let i = 0; i < m; i++) {
      const rowOff = (k + 1 + i) * n + (k + 1)
      let sr = 0.0
      let si = 0.0
      for (let j = 0; j < m; j++) {
        const ajr = ar[rowOff + j]!
        const aji = ai[rowOff + j]!
        const ujr = ur[j]!
        const uji = ui[j]!
        sr += ajr * ujr - aji * uji
        si += ajr * uji + aji * ujr
      }
      pr[i] = beta * sr
      pi[i] = beta * si
    }
    let uDotP = 0.0
    for (let i = 0; i < m; i++) uDotP += ur[i]! * pr[i]! + ui[i]! * pi[i]!
    const alpha = 0.5 * beta * uDotP
    for (let i = 0; i < m; i++) {
      pr[i] = pr[i]! - alpha * ur[i]!
      pi[i] = pi[i]! - alpha * ui[i]!
    }
    for (let i = 0; i < m; i++) {
      const rowOff = (k + 1 + i) * n + (k + 1)
      const uir = ur[i]!
      const uii = ui[i]!
      const qir = pr[i]!
      const qii = pi[i]!
      ar[rowOff + i] = ar[rowOff + i]! - 2.0 * (uir * qir + uii * qii)
      ai[rowOff + i] = 0.0
      for (let j = i + 1; j < m; j++) {
        const ujr = ur[j]!
        const uji = ui[j]!
        const qjr = pr[j]!
        const qji = pi[j]!
        const nr = ar[rowOff + j]! - (uir * qjr + uii * qji + qir * ujr + qii * uji)
        const ni = ai[rowOff + j]! - (uii * qjr - uir * qji + qii * ujr - qir * uji)
        ar[rowOff + j] = nr
        ai[rowOff + j] = ni
        const colRow = (k + 1 + j) * n + (k + 1 + i)
        ar[colRow] = nr
        ai[colRow] = -ni
      }
    }
    subR[k + 1] = -norm * omR
    subI[k + 1] = -norm * omI
    const kRow = k * n + (k + 1)
    for (let t = 0; t < m; t++) {
      ar[kRow + t] = ur[t]!
      ai[kRow + t] = ui[t]!
    }
  }
  if (n >= 2) {
    subR[n - 1] = ar[(n - 1) * n + (n - 2)]!
    subI[n - 1] = ai[(n - 1) * n + (n - 2)]!
  }

  const d = new Float64Array(n)
  const e = new Float64Array(n)
  const phiR = new Float64Array(n)
  const phiI = new Float64Array(n)
  if (n > 0) {
    d[0] = ar[0]!
    phiR[0] = 1.0
  }
  for (let i = 1; i < n; i++) {
    d[i] = ar[i * n + i]!
    const sr = subR[i]!
    const si = subI[i]!
    const prPrev = phiR[i - 1]!
    const piPrev = phiI[i - 1]!
    const vr0 = sr * prPrev - si * piPrev
    const vi0 = sr * piPrev + si * prPrev
    const ab = Math.hypot(vr0, vi0)
    e[i] = ab
    if (ab > 0) {
      phiR[i] = vr0 / ab
      phiI[i] = vi0 / ab
    } else {
      phiR[i] = 1.0
      phiI[i] = 0.0
    }
  }

  const zT = new Float64Array(n * n)
  for (let i = 0; i < n; i++) zT[i * n + i] = 1.0
  tridiagQl(d, e, zT, n)

  const vr = new Float64Array(n * n)
  const vi = new Float64Array(n * n)
  for (let c = 0; c < n; c++) {
    const cOff = c * n
    for (let i = 0; i < n; i++) {
      const zci = zT[cOff + i]!
      vr[cOff + i] = phiR[i]! * zci
      vi[cOff + i] = phiI[i]! * zci
    }
  }
  for (let k = Math.max(0, n - 2) - 1; k >= 0; k--) {
    const beta = betas[k]!
    if (beta === 0) continue
    const k1 = k + 1
    const m = n - k1
    const uOff = k * n + k1
    for (let c = 0; c < n; c++) {
      const cOff = c * n + k1
      let wr = 0.0
      let wi = 0.0
      for (let i = 0; i < m; i++) {
        const uir = ar[uOff + i]!
        const uii = ai[uOff + i]!
        const vrc = vr[cOff + i]!
        const vic = vi[cOff + i]!
        wr += uir * vrc + uii * vic
        wi += uir * vic - uii * vrc
      }
      wr *= beta
      wi *= beta
      for (let i = 0; i < m; i++) {
        const uir = ar[uOff + i]!
        const uii = ai[uOff + i]!
        vr[cOff + i] = vr[cOff + i]! - (uir * wr - uii * wi)
        vi[cOff + i] = vi[cOff + i]! - (uir * wi + uii * wr)
      }
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => d[i]! - d[j]!)
  const vals = new Float64Array(n)
  const vecsRe = new Float64Array(n * n)
  const vecsIm = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const idx = order[k]!
    vals[k] = d[idx]!
    const src = idx * n
    const dst = k * n
    for (let r = 0; r < n; r++) {
      vecsRe[dst + r] = vr[src + r]!
      vecsIm[dst + r] = vi[src + r]!
    }
  }
  return { vals, vecsRe, vecsIm }
}

// =================================================================================================
// 2. PART 1: 4D (3+1D) SU(2) x Spin(7) UNQUENCHED SMG HMC (QUATERNION SCHUR ENGINE)
// =================================================================================================

function buildOctGammas(): number[][][] {
  const entries: readonly (readonly [number, number])[][] = [
    [
      [1, 0],
      [3, 2],
      [5, 4],
      [6, 7],
    ],
    [
      [2, 0],
      [1, 3],
      [6, 4],
      [7, 5],
    ],
    [
      [3, 0],
      [2, 1],
      [7, 4],
      [5, 6],
    ],
    [
      [4, 0],
      [1, 5],
      [2, 6],
      [3, 7],
    ],
    [
      [5, 0],
      [4, 1],
      [2, 7],
      [6, 3],
    ],
    [
      [6, 0],
      [7, 1],
      [4, 2],
      [3, 5],
    ],
    [
      [7, 0],
      [1, 6],
      [5, 2],
      [4, 3],
    ],
  ]
  const g: number[][][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0)),
  )
  for (let m = 0; m < 7; m++) {
    for (const [i, j] of entries[m]!) {
      g[m]![i]![j] = 1
      g[m]![j]![i] = -1
    }
  }
  return g
}

function buildSiteYukawa(
  phi: readonly number[],
  epsX: number,
  gSmg: number,
  mBreak: number,
  gammas: number[][][],
): number[][] {
  const a: number[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0))
  for (let i = 0; i < 8; i++) a[i]![i] = gSmg * phi[0]!
  for (let m = 0; m < 7; m++) {
    let coeff = gSmg * epsX * phi[m + 1]!
    if (m === 0) coeff += mBreak * epsX
    if (coeff === 0) continue
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const v = gammas[m]![i]![j]!
        if (v !== 0) a[i]![j] = a[i]![j]! + coeff * v
      }
    }
  }
  return a
}

function invertSiteYukawaClifford(
  phi: readonly number[],
  epsX: number,
  gSmg: number,
  mBreak: number,
  gammas: number[][][],
  scalePerturb = 1.0,
): { readonly inv: number[][]; readonly logDet: number } {
  const a = buildSiteYukawa(phi, epsX, gSmg, mBreak, gammas)
  let alphaSq = (gSmg * phi[0]!) ** 2
  for (let m = 0; m < 7; m++) {
    let c = gSmg * phi[m + 1]!
    if (m === 0) c += mBreak
    alphaSq += c * c
  }
  const invAlphaSq = scalePerturb / alphaSq
  const inv: number[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0))
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      inv[i]![j] = a[j]![i]! * invAlphaSq
    }
  }
  return { inv, logDet: 8.0 * Math.log(alphaSq) }
}

class SmgLattice4D {
  readonly dims: readonly [number, number, number, number]
  readonly vol: number
  readonly nHalf: number
  readonly evens: number[]
  readonly odds: number[]
  readonly local: Int32Array
  readonly fwdSite: number[][]
  readonly fwdBc: number[][]
  readonly bwdSite: number[][]
  readonly bwdBc: number[][]
  readonly etaTbl: number[][]
  readonly epsTbl: Float64Array
  readonly tCoord: Int32Array

  constructor(dims: readonly [number, number, number, number]) {
    this.dims = dims
    this.vol = dims[0] * dims[1] * dims[2] * dims[3]
    this.nHalf = this.vol / 2
    const coordsOf = (s: number): [number, number, number, number] => {
      const x3 = s % dims[3]
      const q3 = Math.floor(s / dims[3])
      const x2 = q3 % dims[2]
      const q2 = Math.floor(q3 / dims[2])
      const x1 = q2 % dims[1]
      const x0 = Math.floor(q2 / dims[1])
      return [x0, x1, x2, x3]
    }
    const siteOf = (c: readonly [number, number, number, number]): number =>
      ((c[0] * dims[1] + c[1]) * dims[2] + c[2]) * dims[3] + c[3]

    this.evens = []
    this.odds = []
    this.local = new Int32Array(this.vol)
    this.fwdSite = Array.from({ length: this.vol }, () => [0, 0, 0, 0])
    this.fwdBc = Array.from({ length: this.vol }, () => [1, 1, 1, 1])
    this.bwdSite = Array.from({ length: this.vol }, () => [0, 0, 0, 0])
    this.bwdBc = Array.from({ length: this.vol }, () => [1, 1, 1, 1])
    this.etaTbl = Array.from({ length: this.vol }, () => [1, 1, 1, 1])
    this.epsTbl = new Float64Array(this.vol)
    this.tCoord = new Int32Array(this.vol)

    for (let s = 0; s < this.vol; s++) {
      const c = coordsOf(s)
      this.tCoord[s] = c[3]
      const par = (c[0] + c[1] + c[2] + c[3]) & 1
      if (par === 0) {
        this.local[s] = this.evens.length
        this.evens.push(s)
        this.epsTbl[s] = 1
      } else {
        this.local[s] = this.odds.length
        this.odds.push(s)
        this.epsTbl[s] = -1
      }
      for (let mu = 0; mu < 4; mu++) {
        const cf: [number, number, number, number] = [c[0], c[1], c[2], c[3]]
        const bcf = mu === 3 && c[3] + 1 === dims[3] ? -1 : 1
        cf[mu] = (c[mu]! + 1) % dims[mu]!
        this.fwdSite[s]![mu] = siteOf(cf)
        this.fwdBc[s]![mu] = bcf

        const cb: [number, number, number, number] = [c[0], c[1], c[2], c[3]]
        const bcb = mu === 3 && c[3] === 0 ? -1 : 1
        cb[mu] = (c[mu]! + dims[mu]! - 1) % dims[mu]!
        this.bwdSite[s]![mu] = siteOf(cb)
        this.bwdBc[s]![mu] = bcb

        const sum = mu === 0 ? 0 : mu === 1 ? c[0] : mu === 2 ? c[0] + c[1] : c[0] + c[1] + c[2]
        this.etaTbl[s]![mu] = (sum & 1) === 0 ? 1 : -1
      }
    }
  }

  linkIdx(site: number, mu: number): number {
    return site * 4 + mu
  }
}

interface Smg4DConfig {
  links: Quat[]
  rotors: number[][]
}

function cloneConfig(cfg: Smg4DConfig): Smg4DConfig {
  return {
    links: cfg.links.map((q) => ({ ...q })),
    rotors: cfg.rotors.map((r) => [...r]),
  }
}

function randomConfig4D(lat: SmgLattice4D, rng: SplitMix64): Smg4DConfig {
  const links: Quat[] = []
  for (let i = 0; i < lat.vol * 4; i++) links.push(qSample(rng))
  const rotors: number[][] = []
  for (let x = 0; x < lat.vol; x++) {
    const v = Array.from({ length: 8 }, () => rng.nextNormal())
    let n2 = 0
    for (let a = 0; a < 8; a++) n2 += v[a]! * v[a]!
    const inv = 1.0 / Math.sqrt(n2)
    for (let a = 0; a < 8; a++) v[a] = v[a]! * inv
    rotors.push(v)
  }
  return { links, rotors }
}

interface Smg4DParams {
  readonly betaG: number
  readonly gSmg: number
  readonly kappaRotor: number
  readonly mBreak: number
  readonly hPin: number
}

function dot8(a: readonly number[], b: readonly number[]): number {
  return (
    a[0]! * b[0]! +
    a[1]! * b[1]! +
    a[2]! * b[2]! +
    a[3]! * b[3]! +
    a[4]! * b[4]! +
    a[5]! * b[5]! +
    a[6]! * b[6]! +
    a[7]! * b[7]!
  )
}

function gaugeActionAndPlaq4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  betaG: number,
): { readonly action: number; readonly plaq: number } {
  let sumP = 0
  for (let x = 0; x < lat.vol; x++) {
    for (let mu = 0; mu < 4; mu++) {
      const xMu = lat.fwdSite[x]![mu]!
      const uXmu = cfg.links[lat.linkIdx(x, mu)]!
      for (let nu = mu + 1; nu < 4; nu++) {
        const xNu = lat.fwdSite[x]![nu]!
        const p = qMul(
          qMul(qMul(uXmu, cfg.links[lat.linkIdx(xMu, nu)]!), qConj(cfg.links[lat.linkIdx(xNu, mu)]!)),
          qConj(cfg.links[lat.linkIdx(x, nu)]!),
        )
        sumP += p.a0
      }
    }
  }
  return { action: -betaG * sumP, plaq: sumP / (6 * lat.vol) }
}

function gaugeStapleSum4D(lat: SmgLattice4D, cfg: Smg4DConfig, x: number, mu: number): Quat {
  const xMu = lat.fwdSite[x]![mu]!
  let sum = Q_ZERO
  for (let nu = 0; nu < 4; nu++) {
    if (nu === mu) continue
    const xNu = lat.fwdSite[x]![nu]!
    const fwdSt = qMul(
      qMul(cfg.links[lat.linkIdx(xMu, nu)]!, qConj(cfg.links[lat.linkIdx(xNu, mu)]!)),
      qConj(cfg.links[lat.linkIdx(x, nu)]!),
    )
    const xMnu = lat.bwdSite[x]![nu]!
    const xMuMnu = lat.bwdSite[xMu]![nu]!
    const bwdSt = qMul(
      qMul(qConj(cfg.links[lat.linkIdx(xMuMnu, nu)]!), qConj(cfg.links[lat.linkIdx(xMnu, mu)]!)),
      cfg.links[lat.linkIdx(xMnu, nu)]!,
    )
    sum = qAdd(qAdd(sum, fwdSt), bwdSt)
  }
  return sum
}

function rotorActionAndNn4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  kappa: number,
  hPin: number,
): { readonly action: number; readonly nn: number } {
  let nnSum = 0
  let pinSum = 0
  for (let x = 0; x < lat.vol; x++) {
    pinSum += cfg.rotors[x]![1]!
    for (let mu = 0; mu < 4; mu++) {
      const y = lat.fwdSite[x]![mu]!
      nnSum += dot8(cfg.rotors[x]!, cfg.rotors[y]!)
    }
  }
  return { action: -kappa * nnSum - hPin * pinSum, nn: nnSum / (4 * lat.vol) }
}

interface SchurQuat4D {
  readonly aEvenInv: number[][][]
  readonly keoByE: [number, Quat][][]
  readonly koeByE: [number, Quat][][]
  readonly logDetEe: number
  readonly schur: QuatMatSoA
}

function buildSchurQuat4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
): SchurQuat4D {
  const nh = lat.nHalf
  const nq = 8 * nh
  const aEvenInv: number[][][] = []
  let logDetEe = 0
  for (const xe of lat.evens) {
    const { inv, logDet } = invertSiteYukawaClifford(
      cfg.rotors[xe]!,
      lat.epsTbl[xe]!,
      p.gSmg,
      p.mBreak,
      gammas,
    )
    aEvenInv.push(inv)
    logDetEe += logDet
  }
  const schur = quatMatZeros(nq)
  for (let io = 0; io < lat.odds.length; io++) {
    const xo = lat.odds[io]!
    const ao = buildSiteYukawa(cfg.rotors[xo]!, lat.epsTbl[xo]!, p.gSmg, p.mBreak, gammas)
    const base = io * 8
    for (let f1 = 0; f1 < 8; f1++) {
      const rOff = (base + f1) * nq + base
      for (let f2 = 0; f2 < 8; f2++) {
        const v = ao[f1]![f2]!
        if (v !== 0) schur.q0[rOff + f2] = v
      }
    }
  }
  const keoByE: [number, Quat][][] = []
  const koeByE: [number, Quat][][] = []
  for (let ie = 0; ie < nh; ie++) {
    const xe = lat.evens[ie]!
    const keo: [number, Quat][] = []
    const koe: [number, Quat][] = []
    for (let mu = 0; mu < 4; mu++) {
      const etaE = lat.etaTbl[xe]![mu]!
      const yoF = lat.fwdSite[xe]![mu]!
      const ioF = lat.local[yoF]!
      const coefF = 0.5 * etaE * lat.fwdBc[xe]![mu]!
      const uF = cfg.links[lat.linkIdx(xe, mu)]!
      keo.push([ioF, qScale(uF, coefF)])
      koe.push([ioF, qScale(qConj(uF), -coefF)])

      const yoB = lat.bwdSite[xe]![mu]!
      const ioB = lat.local[yoB]!
      const coefB = 0.5 * lat.etaTbl[yoB]![mu]! * lat.bwdBc[xe]![mu]!
      const uB = cfg.links[lat.linkIdx(yoB, mu)]!
      keo.push([ioB, qScale(qConj(uB), -coefB)])
      koe.push([ioB, qScale(uB, coefB)])
    }
    keoByE.push(keo)
    koeByE.push(koe)

    const invE = aEvenInv[ie]!
    for (const [io1, qOe] of koe) {
      const rBase = io1 * 8
      for (const [io2, qEo] of keo) {
        const cBase = io2 * 8
        const prod = qMul(qOe, qEo)
        for (let f1 = 0; f1 < 8; f1++) {
          const rOff = (rBase + f1) * nq + cBase
          for (let f2 = 0; f2 < 8; f2++) {
            const ainv = invE[f1]![f2]!
            if (ainv !== 0) {
              schur.q0[rOff + f2] = schur.q0[rOff + f2]! - prod.a0 * ainv
              schur.q1[rOff + f2] = schur.q1[rOff + f2]! - prod.a1 * ainv
              schur.q2[rOff + f2] = schur.q2[rOff + f2]! - prod.a2 * ainv
              schur.q3[rOff + f2] = schur.q3[rOff + f2]! - prod.a3 * ainv
            }
          }
        }
      }
    }
  }
  return { aEvenInv, keoByE, koeByE, logDetEe, schur }
}

function buildFullFermionMatrixComplex4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
  u2TwistTheta = 0.0,
): { readonly re: Float64Array; readonly im: Float64Array; readonly dim: number } {
  const dim = 16 * lat.vol
  const re = new Float64Array(dim * dim)
  const im = new Float64Array(dim * dim)
  const twistF = cCis(u2TwistTheta)
  const twistB = cConj(twistF)
  for (let x = 0; x < lat.vol; x++) {
    const ax = buildSiteYukawa(cfg.rotors[x]!, lat.epsTbl[x]!, p.gSmg, p.mBreak, gammas)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = ax[f1]![f2]!
          if (v !== 0) re[(x * 16 + c * 8 + f1) * dim + (x * 16 + c * 8 + f2)] = v
        }
      }
    }
    for (let mu = 0; mu < 4; mu++) {
      const y = lat.fwdSite[x]![mu]!
      const cf = 0.5 * lat.etaTbl[x]![mu]! * lat.fwdBc[x]![mu]!
      const u = qToMat2(cfg.links[lat.linkIdx(x, mu)]!)
      const uDag = qToMat2(qConj(cfg.links[lat.linkIdx(x, mu)]!))
      const phF = mu === 0 ? twistF : C_ONE
      const phB = mu === 0 ? twistB : C_ONE
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const vf = cScale(cMul(u[c1]![c2]!, phF), cf)
          const vb = cScale(cMul(uDag[c1]![c2]!, phB), -cf)
          for (let f = 0; f < 8; f++) {
            const rx = (x * 16 + c1 * 8 + f) * dim + (y * 16 + c2 * 8 + f)
            re[rx] = re[rx]! + vf.re
            im[rx] = im[rx]! + vf.im
            const ry = (y * 16 + c1 * 8 + f) * dim + (x * 16 + c2 * 8 + f)
            re[ry] = re[ry]! + vb.re
            im[ry] = im[ry]! + vb.im
          }
        }
      }
    }
  }
  return { re, im, dim }
}

interface HmcForceState {
  readonly gForce: number[][]
  readonly rForce: number[][]
  readonly logDet: number
}

function computeHmcForces4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
): HmcForceState {
  const gForce: number[][] = Array.from({ length: lat.vol * 4 }, () => [0, 0, 0])
  const rForce: number[][] = Array.from({ length: lat.vol }, () => Array.from({ length: 8 }, () => 0))

  for (let x = 0; x < lat.vol; x++) {
    for (let mu = 0; mu < 4; mu++) {
      const st = gaugeStapleSum4D(lat, cfg, x, mu)
      const idx = lat.linkIdx(x, mu)
      const uv = qMul(cfg.links[idx]!, st)
      gForce[idx]![0] = -p.betaG * uv.a1
      gForce[idx]![1] = -p.betaG * uv.a2
      gForce[idx]![2] = -p.betaG * uv.a3
    }
  }
  for (let x = 0; x < lat.vol; x++) {
    if (p.kappaRotor !== 0) {
      for (let mu = 0; mu < 4; mu++) {
        const yf = lat.fwdSite[x]![mu]!
        const yb = lat.bwdSite[x]![mu]!
        for (let a = 0; a < 8; a++) {
          rForce[x]![a] = rForce[x]![a]! + p.kappaRotor * (cfg.rotors[yf]![a]! + cfg.rotors[yb]![a]!)
        }
      }
    }
    if (p.hPin !== 0) rForce[x]![1] = rForce[x]![1]! + p.hPin
  }

  const sc = buildSchurQuat4D(lat, cfg, p, gammas)
  const { logDet: laS, inv: sInv } = quatLuLogDetAndInv(sc.schur)
  const logDet = sc.logDetEe + laS
  const nq = sInv.n

  for (let io = 0; io < lat.odds.length; io++) {
    const xo = lat.odds[io]!
    const epsX = lat.epsTbl[xo]!
    const base = io * 8
    const gLoc: number[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0))
    for (let f1 = 0; f1 < 8; f1++) {
      const rOff = (base + f1) * nq + base
      for (let f2 = 0; f2 < 8; f2++) gLoc[f1]![f2] = 2.0 * sInv.q0[rOff + f2]!
    }
    let trId = 0
    for (let f = 0; f < 8; f++) trId += gLoc[f]![f]!
    rForce[xo]![0] = rForce[xo]![0]! + p.gSmg * trId
    for (let m = 0; m < 7; m++) {
      let trGm = 0
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = gammas[m]![f2]![f1]!
          if (v !== 0) trGm += gLoc[f1]![f2]! * v
        }
      }
      rForce[xo]![m + 1] = rForce[xo]![m + 1]! + p.gSmg * epsX * trGm
    }
  }

  for (let ie = 0; ie < lat.evens.length; ie++) {
    const xe = lat.evens[ie]!
    const invE = sc.aEvenInv[ie]!
    const nbOdds: number[] = []
    for (const [ioNb] of sc.keoByE[ie]!) {
      if (!nbOdds.includes(ioNb)) nbOdds.push(ioNb)
    }
    const geoMap = new Map<number, Quat[][]>()
    const goeMap = new Map<number, Quat[][]>()
    for (const ioCol of nbOdds) {
      const colBase = ioCol * 8
      const tmp: Quat[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => Q_ZERO))
      for (const [ioK, qEo] of sc.keoByE[ie]!) {
        const kBase = ioK * 8
        for (let f1 = 0; f1 < 8; f1++) {
          const rOff = (kBase + f1) * nq + colBase
          for (let f2 = 0; f2 < 8; f2++) {
            const sEl: Quat = {
              a0: sInv.q0[rOff + f2]!,
              a1: sInv.q1[rOff + f2]!,
              a2: sInv.q2[rOff + f2]!,
              a3: sInv.q3[rOff + f2]!,
            }
            tmp[f1]![f2] = qAdd(tmp[f1]![f2]!, qMul(qEo, sEl))
          }
        }
      }
      const blkEo: Quat[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => Q_ZERO))
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const ainv = -invE[f1]![f2]!
          if (ainv === 0) continue
          for (let f3 = 0; f3 < 8; f3++) {
            blkEo[f1]![f3] = qAdd(blkEo[f1]![f3]!, qScale(tmp[f2]![f3]!, ainv))
          }
        }
      }
      geoMap.set(ioCol, blkEo)

      const sk: Quat[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => Q_ZERO))
      for (const [ioK, qOe] of sc.koeByE[ie]!) {
        const kBase = ioK * 8
        for (let f1 = 0; f1 < 8; f1++) {
          const rOff = (colBase + f1) * nq + kBase
          for (let f2 = 0; f2 < 8; f2++) {
            const sEl: Quat = {
              a0: sInv.q0[rOff + f2]!,
              a1: sInv.q1[rOff + f2]!,
              a2: sInv.q2[rOff + f2]!,
              a3: sInv.q3[rOff + f2]!,
            }
            sk[f1]![f2] = qAdd(sk[f1]![f2]!, qMul(sEl, qOe))
          }
        }
      }
      const blkOe: Quat[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => Q_ZERO))
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          let acc = Q_ZERO
          for (let fMid = 0; fMid < 8; fMid++) {
            const ainv = -invE[fMid]![f2]!
            if (ainv !== 0) acc = qAdd(acc, qScale(sk[f1]![fMid]!, ainv))
          }
          blkOe[f1]![f2] = acc
        }
      }
      goeMap.set(ioCol, blkOe)
    }

    const geoKoeRe: number[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0))
    for (const [ioK, qOe] of sc.koeByE[ie]!) {
      const blk = geoMap.get(ioK)!
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const b = blk[f1]![f2]!
          geoKoeRe[f1]![f2] =
            geoKoeRe[f1]![f2]! + (b.a0 * qOe.a0 - b.a1 * qOe.a1 - b.a2 * qOe.a2 - b.a3 * qOe.a3)
        }
      }
    }
    const gLoc: number[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0))
    for (let f1 = 0; f1 < 8; f1++) {
      for (let f2 = 0; f2 < 8; f2++) {
        let val = invE[f1]![f2]!
        for (let fMid = 0; fMid < 8; fMid++) {
          const ainv = -invE[fMid]![f2]!
          if (ainv !== 0) val += geoKoeRe[f1]![fMid]! * ainv
        }
        gLoc[f1]![f2] = 2.0 * val
      }
    }
    const epsX = lat.epsTbl[xe]!
    let trId = 0
    for (let f = 0; f < 8; f++) trId += gLoc[f]![f]!
    rForce[xe]![0] = rForce[xe]![0]! + p.gSmg * trId
    for (let m = 0; m < 7; m++) {
      let trGm = 0
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = gammas[m]![f2]![f1]!
          if (v !== 0) trGm += gLoc[f1]![f2]! * v
        }
      }
      rForce[xe]![m + 1] = rForce[xe]![m + 1]! + p.gSmg * epsX * trGm
    }

    for (let mu = 0; mu < 4; mu++) {
      const yoF = lat.fwdSite[xe]![mu]!
      const ioF = lat.local[yoF]!
      const coefF = 0.5 * lat.etaTbl[xe]![mu]! * lat.fwdBc[xe]![mu]!
      const lF = lat.linkIdx(xe, mu)
      const uF = cfg.links[lF]!
      const bOe = goeMap.get(ioF)!
      const bEo = geoMap.get(ioF)!
      let sumGyx = Q_ZERO
      let sumGxy = Q_ZERO
      for (let f = 0; f < 8; f++) {
        sumGyx = qAdd(sumGyx, bOe[f]![f]!)
        sumGxy = qAdd(sumGxy, bEo[f]![f]!)
      }
      const wF = qAdd(qMul(uF, sumGyx), qMul(sumGxy, qConj(uF)))
      gForce[lF]![0] = gForce[lF]![0]! + coefF * (-2.0 * wF.a1)
      gForce[lF]![1] = gForce[lF]![1]! + coefF * (-2.0 * wF.a2)
      gForce[lF]![2] = gForce[lF]![2]! + coefF * (-2.0 * wF.a3)

      const yoB = lat.bwdSite[xe]![mu]!
      const ioB = lat.local[yoB]!
      const coefB = 0.5 * lat.etaTbl[yoB]![mu]! * lat.bwdBc[xe]![mu]!
      const lB = lat.linkIdx(yoB, mu)
      const uB = cfg.links[lB]!
      const bEoB = geoMap.get(ioB)!
      const bOeB = goeMap.get(ioB)!
      let sumGyxB = Q_ZERO
      let sumGxyB = Q_ZERO
      for (let f = 0; f < 8; f++) {
        sumGyxB = qAdd(sumGyxB, bEoB[f]![f]!)
        sumGxyB = qAdd(sumGxyB, bOeB[f]![f]!)
      }
      const wB = qAdd(qMul(uB, sumGyxB), qMul(sumGxyB, qConj(uB)))
      gForce[lB]![0] = gForce[lB]![0]! + coefB * (-2.0 * wB.a1)
      gForce[lB]![1] = gForce[lB]![1]! + coefB * (-2.0 * wB.a2)
      gForce[lB]![2] = gForce[lB]![2]! + coefB * (-2.0 * wB.a3)
    }
  }

  for (let x = 0; x < lat.vol; x++) {
    const proj = dot8(rForce[x]!, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) rForce[x]![a] = rForce[x]![a]! - proj * cfg.rotors[x]![a]!
  }

  return { gForce, rForce, logDet }
}

function evalFermionFullInvQuat4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
): { readonly logDet: number; readonly invFull: QuatMatSoA } {
  const sc = buildSchurQuat4D(lat, cfg, p, gammas)
  const { logDet: laS, inv: sInv } = quatLuLogDetAndInv(sc.schur)
  const dimQ = 8 * lat.vol
  const nq = sInv.n
  const nh = lat.nHalf
  const invFull = quatMatZeros(dimQ)

  for (let io1 = 0; io1 < lat.odds.length; io1++) {
    const xo1 = lat.odds[io1]!
    for (let io2 = 0; io2 < lat.odds.length; io2++) {
      const xo2 = lat.odds[io2]!
      for (let f1 = 0; f1 < 8; f1++) {
        const sOff = (io1 * 8 + f1) * nq + io2 * 8
        const dOff = (xo1 * 8 + f1) * dimQ + xo2 * 8
        for (let f2 = 0; f2 < 8; f2++) {
          invFull.q0[dOff + f2] = sInv.q0[sOff + f2]!
          invFull.q1[dOff + f2] = sInv.q1[sOff + f2]!
          invFull.q2[dOff + f2] = sInv.q2[sOff + f2]!
          invFull.q3[dOff + f2] = sInv.q3[sOff + f2]!
        }
      }
    }
  }

  const gEo = quatMatZeros(nq)
  const tmp0 = new Float64Array(8 * nq)
  const tmp1 = new Float64Array(8 * nq)
  const tmp2 = new Float64Array(8 * nq)
  const tmp3 = new Float64Array(8 * nq)
  for (let ie = 0; ie < nh; ie++) {
    tmp0.fill(0)
    tmp1.fill(0)
    tmp2.fill(0)
    tmp3.fill(0)
    for (const [ioNb, qEo] of sc.keoByE[ie]!) {
      for (let f = 0; f < 8; f++) {
        const sOff = (ioNb * 8 + f) * nq
        const tOff = f * nq
        for (let col = 0; col < nq; col++) {
          const y0 = sInv.q0[sOff + col]!
          const y1 = sInv.q1[sOff + col]!
          const y2 = sInv.q2[sOff + col]!
          const y3 = sInv.q3[sOff + col]!
          tmp0[tOff + col] = tmp0[tOff + col]! + (qEo.a0 * y0 - qEo.a1 * y1 - qEo.a2 * y2 - qEo.a3 * y3)
          tmp1[tOff + col] = tmp1[tOff + col]! + (qEo.a0 * y1 + qEo.a1 * y0 - qEo.a2 * y3 + qEo.a3 * y2)
          tmp2[tOff + col] = tmp2[tOff + col]! + (qEo.a0 * y2 + qEo.a1 * y3 + qEo.a2 * y0 - qEo.a3 * y1)
          tmp3[tOff + col] = tmp3[tOff + col]! + (qEo.a0 * y3 - qEo.a1 * y2 + qEo.a2 * y1 + qEo.a3 * y0)
        }
      }
    }
    const invE = sc.aEvenInv[ie]!
    for (let f1 = 0; f1 < 8; f1++) {
      const dOff = (ie * 8 + f1) * nq
      for (let f2 = 0; f2 < 8; f2++) {
        const ainv = -invE[f1]![f2]!
        if (ainv === 0) continue
        const tOff = f2 * nq
        for (let col = 0; col < nq; col++) {
          gEo.q0[dOff + col] = gEo.q0[dOff + col]! + tmp0[tOff + col]! * ainv
          gEo.q1[dOff + col] = gEo.q1[dOff + col]! + tmp1[tOff + col]! * ainv
          gEo.q2[dOff + col] = gEo.q2[dOff + col]! + tmp2[tOff + col]! * ainv
          gEo.q3[dOff + col] = gEo.q3[dOff + col]! + tmp3[tOff + col]! * ainv
        }
      }
    }
  }
  for (let ie = 0; ie < lat.evens.length; ie++) {
    const xe = lat.evens[ie]!
    for (let io = 0; io < lat.odds.length; io++) {
      const xo = lat.odds[io]!
      for (let f1 = 0; f1 < 8; f1++) {
        const sOff = (ie * 8 + f1) * nq + io * 8
        const dOff = (xe * 8 + f1) * dimQ + xo * 8
        for (let f2 = 0; f2 < 8; f2++) {
          invFull.q0[dOff + f2] = gEo.q0[sOff + f2]!
          invFull.q1[dOff + f2] = gEo.q1[sOff + f2]!
          invFull.q2[dOff + f2] = gEo.q2[sOff + f2]!
          invFull.q3[dOff + f2] = gEo.q3[sOff + f2]!
        }
      }
    }
  }

  const sk0 = new Float64Array(nq * 8)
  const sk1 = new Float64Array(nq * 8)
  const sk2 = new Float64Array(nq * 8)
  const sk3 = new Float64Array(nq * 8)
  const gk0 = new Float64Array(nq * 8)
  const gk1 = new Float64Array(nq * 8)
  const gk2 = new Float64Array(nq * 8)
  const gk3 = new Float64Array(nq * 8)
  for (let ie = 0; ie < lat.evens.length; ie++) {
    const xe = lat.evens[ie]!
    sk0.fill(0)
    sk1.fill(0)
    sk2.fill(0)
    sk3.fill(0)
    gk0.fill(0)
    gk1.fill(0)
    gk2.fill(0)
    gk3.fill(0)
    for (const [ioNb, qOe] of sc.koeByE[ie]!) {
      const nbBase = ioNb * 8
      for (let r = 0; r < nq; r++) {
        const sOff = r * nq + nbBase
        const dst = r * 8
        for (let f = 0; f < 8; f++) {
          const sa0 = sInv.q0[sOff + f]!
          const sa1 = sInv.q1[sOff + f]!
          const sa2 = sInv.q2[sOff + f]!
          const sa3 = sInv.q3[sOff + f]!
          sk0[dst + f] = sk0[dst + f]! + (sa0 * qOe.a0 - sa1 * qOe.a1 - sa2 * qOe.a2 - sa3 * qOe.a3)
          sk1[dst + f] = sk1[dst + f]! + (sa0 * qOe.a1 + sa1 * qOe.a0 - sa2 * qOe.a3 + sa3 * qOe.a2)
          sk2[dst + f] = sk2[dst + f]! + (sa0 * qOe.a2 + sa1 * qOe.a3 + sa2 * qOe.a0 - sa3 * qOe.a1)
          sk3[dst + f] = sk3[dst + f]! + (sa0 * qOe.a3 - sa1 * qOe.a2 + sa2 * qOe.a1 + sa3 * qOe.a0)

          const ga0 = gEo.q0[sOff + f]!
          const ga1 = gEo.q1[sOff + f]!
          const ga2 = gEo.q2[sOff + f]!
          const ga3 = gEo.q3[sOff + f]!
          gk0[dst + f] = gk0[dst + f]! + (ga0 * qOe.a0 - ga1 * qOe.a1 - ga2 * qOe.a2 - ga3 * qOe.a3)
          gk1[dst + f] = gk1[dst + f]! + (ga0 * qOe.a1 + ga1 * qOe.a0 - ga2 * qOe.a3 + ga3 * qOe.a2)
          gk2[dst + f] = gk2[dst + f]! + (ga0 * qOe.a2 + ga1 * qOe.a3 + ga2 * qOe.a0 - ga3 * qOe.a1)
          gk3[dst + f] = gk3[dst + f]! + (ga0 * qOe.a3 - ga1 * qOe.a2 + ga2 * qOe.a1 + ga3 * qOe.a0)
        }
      }
    }
    const invE = sc.aEvenInv[ie]!
    for (let ioR = 0; ioR < lat.odds.length; ioR++) {
      const xoR = lat.odds[ioR]!
      for (let f1 = 0; f1 < 8; f1++) {
        const sOff = (ioR * 8 + f1) * 8
        const dOff = (xoR * 8 + f1) * dimQ + xe * 8
        for (let f2 = 0; f2 < 8; f2++) {
          let a0 = 0
          let a1 = 0
          let a2 = 0
          let a3 = 0
          for (let fm = 0; fm < 8; fm++) {
            const ainv = -invE[fm]![f2]!
            if (ainv !== 0) {
              a0 += sk0[sOff + fm]! * ainv
              a1 += sk1[sOff + fm]! * ainv
              a2 += sk2[sOff + fm]! * ainv
              a3 += sk3[sOff + fm]! * ainv
            }
          }
          invFull.q0[dOff + f2] = a0
          invFull.q1[dOff + f2] = a1
          invFull.q2[dOff + f2] = a2
          invFull.q3[dOff + f2] = a3
        }
      }
    }
    for (let ieR = 0; ieR < lat.evens.length; ieR++) {
      const xeR = lat.evens[ieR]!
      for (let f1 = 0; f1 < 8; f1++) {
        const sOff = (ieR * 8 + f1) * 8
        const dOff = (xeR * 8 + f1) * dimQ + xe * 8
        for (let f2 = 0; f2 < 8; f2++) {
          let a0 = ieR === ie ? invE[f1]![f2]! : 0
          let a1 = 0
          let a2 = 0
          let a3 = 0
          for (let fm = 0; fm < 8; fm++) {
            const ainv = -invE[fm]![f2]!
            if (ainv !== 0) {
              a0 += gk0[sOff + fm]! * ainv
              a1 += gk1[sOff + fm]! * ainv
              a2 += gk2[sOff + fm]! * ainv
              a3 += gk3[sOff + fm]! * ainv
            }
          }
          invFull.q0[dOff + f2] = a0
          invFull.q1[dOff + f2] = a1
          invFull.q2[dOff + f2] = a2
          invFull.q3[dOff + f2] = a3
        }
      }
    }
  }
  return { logDet: sc.logDetEe + laS, invFull }
}

function leapfrogTrajectory4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  pG: number[][],
  pR: number[][],
  startState: HmcForceState,
  p: Smg4DParams,
  gammas: number[][][],
  dt: number,
  nSteps: number,
): HmcForceState {
  let cur = startState
  for (let step = 0; step < nSteps; step++) {
    const halfDt = step === 0 ? 0.5 * dt : dt
    for (let i = 0; i < pG.length; i++) {
      pG[i]![0] = pG[i]![0]! + halfDt * cur.gForce[i]![0]!
      pG[i]![1] = pG[i]![1]! + halfDt * cur.gForce[i]![1]!
      pG[i]![2] = pG[i]![2]! + halfDt * cur.gForce[i]![2]!
    }
    for (let x = 0; x < lat.vol; x++) {
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! + halfDt * cur.rForce[x]![a]!
      const d = dot8(pR[x]!, cfg.rotors[x]!)
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! - d * cfg.rotors[x]![a]!
    }
    for (let i = 0; i < cfg.links.length; i++) {
      const sq = qFromExp(dt * pG[i]![0]!, dt * pG[i]![1]!, dt * pG[i]![2]!)
      cfg.links[i] = qNormalize(qMul(sq, cfg.links[i]!))
    }
    for (let x = 0; x < lat.vol; x++) {
      const speed = Math.sqrt(dot8(pR[x]!, pR[x]!))
      if (speed > 1e-14) {
        const th = speed * dt
        const c = Math.cos(th)
        const s = Math.sin(th)
        const phi0 = cfg.rotors[x]!
        const u = pR[x]!.map((v) => v / speed)
        const phi1 = Array.from({ length: 8 }, (_, a) => c * phi0[a]! + s * u[a]!)
        const pr1 = Array.from({ length: 8 }, (_, a) => speed * (-s * phi0[a]! + c * u[a]!))
        const n1 = Math.sqrt(dot8(phi1, phi1))
        for (let a = 0; a < 8; a++) phi1[a] = phi1[a]! / n1
        const d1 = dot8(pr1, phi1)
        for (let a = 0; a < 8; a++) pr1[a] = pr1[a]! - d1 * phi1[a]!
        cfg.rotors[x] = phi1
        pR[x] = pr1
      }
    }
    cur = computeHmcForces4D(lat, cfg, p, gammas)
  }
  for (let i = 0; i < pG.length; i++) {
    pG[i]![0] = pG[i]![0]! + 0.5 * dt * cur.gForce[i]![0]!
    pG[i]![1] = pG[i]![1]! + 0.5 * dt * cur.gForce[i]![1]!
    pG[i]![2] = pG[i]![2]! + 0.5 * dt * cur.gForce[i]![2]!
  }
  for (let x = 0; x < lat.vol; x++) {
    for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! + 0.5 * dt * cur.rForce[x]![a]!
    const d = dot8(pR[x]!, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! - d * cfg.rotors[x]![a]!
  }
  return cur
}

function det4Complex(m: C64[][]): C64 {
  const det3 = (r0: number, r1: number, r2: number, c0: number, c1: number, c2: number): C64 => {
    const a = cMul(m[r0]![c0]!, cSub(cMul(m[r1]![c1]!, m[r2]![c2]!), cMul(m[r1]![c2]!, m[r2]![c1]!)))
    const b = cMul(m[r0]![c1]!, cSub(cMul(m[r1]![c0]!, m[r2]![c2]!), cMul(m[r1]![c2]!, m[r2]![c0]!)))
    const c = cMul(m[r0]![c2]!, cSub(cMul(m[r1]![c0]!, m[r2]![c1]!), cMul(m[r1]![c1]!, m[r2]![c0]!)))
    return cAdd(cSub(a, b), c)
  }
  const t0 = cMul(m[0]![0]!, det3(1, 2, 3, 1, 2, 3))
  const t1 = cMul(m[0]![1]!, det3(1, 2, 3, 0, 2, 3))
  const t2 = cMul(m[0]![2]!, det3(1, 2, 3, 0, 1, 3))
  const t3 = cMul(m[0]![3]!, det3(1, 2, 3, 0, 1, 2))
  return cSub(cAdd(cSub(t0, t1), t2), t3)
}

function measureSmgObservablesQuat4D(
  lat: SmgLattice4D,
  inv: QuatMatSoA,
): { readonly bil: number[]; readonly sigmaMin: number; readonly c2f: number[]; readonly c4f: number[] } {
  const dimQ = inv.n
  const bil: number[] = []
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      let acc = 0
      for (let x = 0; x < lat.vol; x++) {
        const gab = inv.q0[(x * 8 + a) * dimQ + (x * 8 + b)]!
        const gba = inv.q0[(x * 8 + b) * dimQ + (x * 8 + a)]!
        acc += lat.epsTbl[x]! * (gab - gba)
      }
      bil.push(acc / (2 * lat.vol))
    }
  }
  const v: Quat[] = Array.from({ length: dimQ }, (_, i) => ({
    a0: Math.sin(i * 1.618_033_988_75),
    a1: Math.cos(i * 0.732_050_8),
    a2: Math.sin(i * 1.173_205_08),
    a3: Math.cos(i * 0.414_213_56),
  }))
  let norm = Math.sqrt(v.reduce((s, q) => s + qNormSq(q), 0))
  for (let i = 0; i < dimQ; i++) v[i] = qScale(v[i]!, 1.0 / norm)
  const w: Quat[] = Array.from({ length: dimQ }, () => Q_ZERO)
  let lam = 1.0
  for (let it = 0; it < 18; it++) {
    for (let r = 0; r < dimQ; r++) {
      const off = r * dimQ
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0
      for (let c = 0; c < dimQ; c++) {
        const a0 = inv.q0[off + c]!
        const a1 = inv.q1[off + c]!
        const a2 = inv.q2[off + c]!
        const a3 = inv.q3[off + c]!
        const vc = v[c]!
        s0 += a0 * vc.a0 - a1 * vc.a1 - a2 * vc.a2 - a3 * vc.a3
        s1 += a0 * vc.a1 + a1 * vc.a0 - a2 * vc.a3 + a3 * vc.a2
        s2 += a0 * vc.a2 + a1 * vc.a3 + a2 * vc.a0 - a3 * vc.a1
        s3 += a0 * vc.a3 - a1 * vc.a2 + a2 * vc.a1 + a3 * vc.a0
      }
      w[r] = { a0: s0, a1: s1, a2: s2, a3: s3 }
    }
    for (let c = 0; c < dimQ; c++) {
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0
      for (let r = 0; r < dimQ; r++) {
        const idx = r * dimQ + c
        const a0 = inv.q0[idx]!
        const a1 = -inv.q1[idx]!
        const a2 = -inv.q2[idx]!
        const a3 = -inv.q3[idx]!
        const wr = w[r]!
        s0 += a0 * wr.a0 - a1 * wr.a1 - a2 * wr.a2 - a3 * wr.a3
        s1 += a0 * wr.a1 + a1 * wr.a0 - a2 * wr.a3 + a3 * wr.a2
        s2 += a0 * wr.a2 + a1 * wr.a3 + a2 * wr.a0 - a3 * wr.a1
        s3 += a0 * wr.a3 - a1 * wr.a2 + a2 * wr.a1 + a3 * wr.a0
      }
      v[c] = { a0: s0, a1: s1, a2: s2, a3: s3 }
    }
    norm = Math.sqrt(v.reduce((s, q) => s + qNormSq(q), 0))
    lam = norm
    if (norm > 0) for (let i = 0; i < dimQ; i++) v[i] = qScale(v[i]!, 1.0 / norm)
  }
  const sigmaMin = 1.0 / Math.max(Math.sqrt(lam), 1e-15)

  const lt = lat.dims[3]
  const maxDt = Math.min(lt, 3)
  const c2f = Array.from({ length: maxDt }, () => 0)
  const c4f = Array.from({ length: maxDt }, () => 0)
  const counts = Array.from({ length: maxDt }, () => 0)
  for (let x = 0; x < lat.vol; x++) {
    const tx = lat.tCoord[x]!
    const x8 = x * 8
    for (let y = 0; y < lat.vol; y++) {
      const ty = lat.tCoord[y]!
      const dt = (ty + lt - tx) % lt
      if (dt >= maxDt) continue
      counts[dt] = counts[dt]! + 1
      const y8 = y * 8
      let s2 = 0
      for (let f1 = 0; f1 < 8; f1++) {
        const off = (y8 + f1) * dimQ + x8
        for (let f2 = 0; f2 < 8; f2++) {
          const a0 = inv.q0[off + f2]!
          const a1 = inv.q1[off + f2]!
          const a2 = inv.q2[off + f2]!
          const a3 = inv.q3[off + f2]!
          s2 += a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3
        }
      }
      c2f[dt] = c2f[dt]! + s2 / 8.0

      const subM: Mat2[][] = Array.from({ length: 4 }, (_, pIdx) => {
        const off = (y8 + pIdx) * dimQ + x8
        return Array.from({ length: 4 }, (__, qIdx) =>
          qToMat2({
            a0: inv.q0[off + qIdx]!,
            a1: inv.q1[off + qIdx]!,
            a2: inv.q2[off + qIdx]!,
            a3: inv.q3[off + qIdx]!,
          }),
        )
      })
      let s4 = 0
      for (let cA = 0; cA < 2; cA++) {
        const sgnAb = cA === 0 ? 1 : -1
        for (let cC = 0; cC < 2; cC++) {
          const sgnCd = cC === 0 ? 1 : -1
          const cy = [cA, 1 - cA, cC, 1 - cC]
          for (let cpA = 0; cpA < 2; cpA++) {
            const sgnPab = cpA === 0 ? 1 : -1
            for (let cpC = 0; cpC < 2; cpC++) {
              const sgnPcd = cpC === 0 ? 1 : -1
              const cx = [cpA, 1 - cpA, cpC, 1 - cpC]
              const m4: C64[][] = Array.from({ length: 4 }, (_, pIdx) =>
                Array.from({ length: 4 }, (__, qIdx) => subM[pIdx]![qIdx]![cy[pIdx]!]![cx[qIdx]!]!),
              )
              s4 += sgnAb * sgnCd * sgnPab * sgnPcd * det4Complex(m4).re
            }
          }
        }
      }
      c4f[dt] = c4f[dt]! + s4 / 16.0
    }
  }
  for (let dt = 0; dt < maxDt; dt++) {
    if (counts[dt]! > 0) {
      c2f[dt] = c2f[dt]! / counts[dt]!
      c4f[dt] = c4f[dt]! / counts[dt]!
    }
  }
  return { bil, sigmaMin, c2f, c4f }
}

// =================================================================================================
// 3. PART 2: 4D D_4 NON-ABELIAN SU(2)_L x U(1)_Y LUSCHER CURVATURE, BARGMANN, AND T11 BLOCKS
// =================================================================================================

function buildDiracGammas4D(): C64[][][] {
  const g: C64[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO)),
  )
  g[0]![0]![2] = C_ONE
  g[0]![1]![3] = C_ONE
  g[0]![2]![0] = C_ONE
  g[0]![3]![1] = C_ONE
  g[1]![0]![3] = C_I
  g[1]![1]![2] = C_I
  g[1]![2]![1] = cNeg(C_I)
  g[1]![3]![0] = cNeg(C_I)
  g[2]![0]![3] = C_ONE
  g[2]![1]![2] = cNeg(C_ONE)
  g[2]![2]![1] = cNeg(C_ONE)
  g[2]![3]![0] = C_ONE
  g[3]![0]![2] = C_I
  g[3]![1]![3] = cNeg(C_I)
  g[3]![2]![0] = cNeg(C_I)
  g[3]![3]![1] = C_I
  g[4]![0]![0] = C_ONE
  g[4]![1]![1] = C_ONE
  g[4]![2]![2] = cNeg(C_ONE)
  g[4]![3]![3] = cNeg(C_ONE)
  return g
}

function d4Roots(): [number, number, number, number][] {
  const roots: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[mu] = sa
          r[nu] = sb
          roots.push(r)
        }
      }
    }
  }
  return roots
}

class D4Torus {
  readonly dims: readonly [number, number, number, number]
  readonly sites: readonly [number, number, number, number][]
  readonly siteOf: Int32Array

  constructor(dims: readonly [number, number, number, number]) {
    this.dims = dims
    const total = dims[0] * dims[1] * dims[2] * dims[3]
    const sites: [number, number, number, number][] = []
    const siteOf = new Int32Array(total).fill(-1)
    for (let x0 = 0; x0 < dims[0]; x0++) {
      for (let x1 = 0; x1 < dims[1]; x1++) {
        for (let x2 = 0; x2 < dims[2]; x2++) {
          for (let x3 = 0; x3 < dims[3]; x3++) {
            if ((x0 + x1 + x2 + x3) % 2 === 0) {
              const idx = D4Torus.ambientIdx(dims, [x0, x1, x2, x3])
              siteOf[idx] = sites.length
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
    this.sites = sites
    this.siteOf = siteOf
  }

  static ambientIdx(
    dims: readonly [number, number, number, number],
    x: readonly [number, number, number, number],
  ): number {
    return ((x[0] * dims[1] + x[1]) * dims[2] + x[2]) * dims[3] + x[3]
  }

  shift(
    x: readonly [number, number, number, number],
    mu: number,
    step: number,
  ): [number, number, number, number] {
    const y: [number, number, number, number] = [x[0], x[1], x[2], x[3]]
    const l = this.dims[mu]!
    y[mu] = (((x[mu]! + step) % l) + l) % l
    return y
  }

  shiftVec(
    x: readonly [number, number, number, number],
    e: readonly [number, number, number, number],
  ): [number, number, number, number] {
    return [
      (((x[0] + e[0]) % this.dims[0]) + this.dims[0]) % this.dims[0],
      (((x[1] + e[1]) % this.dims[1]) + this.dims[1]) % this.dims[1],
      (((x[2] + e[2]) % this.dims[2]) + this.dims[2]) % this.dims[2],
      (((x[3] + e[3]) % this.dims[3]) + this.dims[3]) % this.dims[3],
    ]
  }

  siteIndex(x: readonly [number, number, number, number]): number {
    const s = this.siteOf[D4Torus.ambientIdx(this.dims, x)]!
    if (s < 0) throw new Error('Coordinate not on D_4')
    return s
  }
}

function u1Step(
  torus: D4Torus,
  links: readonly (readonly C64[])[],
  x: readonly [number, number, number, number],
  mu: number,
  step: number,
): C64 {
  if (step > 0) return links[D4Torus.ambientIdx(torus.dims, x)]![mu]!
  const prev = torus.shift(x, mu, -1)
  return cConj(links[D4Torus.ambientIdx(torus.dims, prev)]![mu]!)
}

function u1D4Link(
  torus: D4Torus,
  links: readonly (readonly C64[])[],
  x: readonly [number, number, number, number],
  e: readonly [number, number, number, number],
): C64 {
  const dirs = [0, 0]
  const steps = [0, 0]
  let c = 0
  for (let mu = 0; mu < 4; mu++) {
    if (e[mu]! !== 0) {
      dirs[c] = mu
      steps[c] = e[mu]!
      c++
    }
  }
  const xA = torus.shift(x, dirs[0]!, steps[0]!)
  const p1 = cMul(u1Step(torus, links, x, dirs[0]!, steps[0]!), u1Step(torus, links, xA, dirs[1]!, steps[1]!))
  const xB = torus.shift(x, dirs[1]!, steps[1]!)
  const p2 = cMul(u1Step(torus, links, x, dirs[1]!, steps[1]!), u1Step(torus, links, xB, dirs[0]!, steps[0]!))
  const sum = cAdd(p1, p2)
  const n = cAbs(sum)
  return cScale(sum, 1.0 / n)
}

function su2Step(
  torus: D4Torus,
  links: readonly (readonly Quat[])[],
  x: readonly [number, number, number, number],
  mu: number,
  step: number,
): Quat {
  if (step > 0) return links[D4Torus.ambientIdx(torus.dims, x)]![mu]!
  const prev = torus.shift(x, mu, -1)
  return qConj(links[D4Torus.ambientIdx(torus.dims, prev)]![mu]!)
}

function su2D4Link(
  torus: D4Torus,
  links: readonly (readonly Quat[])[],
  x: readonly [number, number, number, number],
  e: readonly [number, number, number, number],
): Quat {
  const dirs = [0, 0]
  const steps = [0, 0]
  let c = 0
  for (let mu = 0; mu < 4; mu++) {
    if (e[mu]! !== 0) {
      dirs[c] = mu
      steps[c] = e[mu]!
      c++
    }
  }
  const xA = torus.shift(x, dirs[0]!, steps[0]!)
  const p1 = qMul(
    su2Step(torus, links, x, dirs[0]!, steps[0]!),
    su2Step(torus, links, xA, dirs[1]!, steps[1]!),
  )
  const xB = torus.shift(x, dirs[1]!, steps[1]!)
  const p2 = qMul(
    su2Step(torus, links, x, dirs[1]!, steps[1]!),
    su2Step(torus, links, xB, dirs[0]!, steps[0]!),
  )
  const sum = qAdd(p1, p2)
  return qScale(sum, 1.0 / qNorm(sum))
}

function buildD4HwSm(
  torus: D4Torus,
  su2Links: readonly (readonly Quat[])[] | null,
  u1Links: readonly (readonly C64[])[] | null,
  rWilson: number,
  m0: number,
  gammas: C64[][][],
): CMat {
  const ns = torus.sites.length
  const nc = su2Links !== null ? 2 : 1
  const stride = 4 * nc
  const n = stride * ns
  const roots = d4Roots()
  const dw = cmatZeros(n)
  const diagVal = 2.0 * rWilson - m0
  for (let i = 0; i < n; i++) dw.re[i * n + i] = diagVal
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (const e of roots) {
      const sy = torus.siteIndex(torus.shiftVec(x, e))
      const ph = u1Links !== null ? u1D4Link(torus, u1Links, x, e) : C_ONE
      const u2: Mat2 =
        su2Links !== null
          ? (() => {
              const m = qToMat2(su2D4Link(torus, su2Links, x, e))
              return [
                [cMul(m[0][0], ph), cMul(m[0][1], ph)],
                [cMul(m[1][0], ph), cMul(m[1][1], ph)],
              ]
            })()
          : [
              [ph, C_ZERO],
              [C_ZERO, C_ZERO],
            ]
      for (let a = 0; a < 4; a++) {
        const g5 = a < 2 ? 1.0 : -1.0
        for (let b = 0; b < 4; b++) {
          let ger = a === b ? -rWilson : 0.0
          let gei = 0.0
          for (let mu = 0; mu < 4; mu++) {
            const em = e[mu]!
            if (em !== 0) {
              const gm = gammas[mu]![a]![b]!
              ger += gm.re * em
              gei += gm.im * em
            }
          }
          if (ger === 0 && gei === 0) continue
          const scale = g5 / 12.0
          const wr = ger * scale
          const wi = gei * scale
          for (let ca = 0; ca < nc; ca++) {
            const rowBase = (stride * sx + nc * a + ca) * n + stride * sy + nc * b
            for (let cb = 0; cb < nc; cb++) {
              const u = u2[ca]![cb]!
              dw.re[rowBase + cb] = dw.re[rowBase + cb]! + (wr * u.re - wi * u.im)
              dw.im[rowBase + cb] = dw.im[rowBase + cb]! + (wr * u.im + wi * u.re)
            }
          }
        }
      }
    }
  }
  for (let s = 0; s < ns; s++) {
    for (let a = 2; a < 4; a++) {
      for (let ca = 0; ca < nc; ca++) {
        const idx = (stride * s + nc * a + ca) * n + (stride * s + nc * a + ca)
        dw.re[idx] = -dw.re[idx]!
      }
    }
  }
  return dw
}

function buildD4HwT11Sector(
  torus: D4Torus,
  su2Links: readonly (readonly Quat[])[] | null,
  u1Links: readonly (readonly C64[])[] | null,
  t11Sign: number,
  rWilson: number,
  m0: number,
  gammas: C64[][][],
): CMat {
  const l2 = torus.dims[2]
  const l3 = torus.dims[3]
  const nOrb = l2 * l3
  const nc = su2Links !== null ? 2 : 1
  const stride = 4 * nc
  const n = stride * nOrb
  const roots = d4Roots()
  const dw = cmatZeros(n)
  const diagVal = 2.0 * rWilson - m0
  for (let i = 0; i < n; i++) dw.re[i * n + i] = diagVal
  for (let x2 = 0; x2 < l2; x2++) {
    for (let x3 = 0; x3 < l3; x3++) {
      const ox = x2 * l3 + x3
      const x: [number, number, number, number] = [0, (x2 + x3) & 1, x2, x3]
      for (const e of roots) {
        const y = torus.shiftVec(x, e)
        const oy = y[2] * l3 + y[3]
        const sgn = y[0] === 0 ? 1.0 : t11Sign
        const ph = u1Links !== null ? cScale(u1D4Link(torus, u1Links, x, e), sgn) : { re: sgn, im: 0 }
        const u2: Mat2 =
          su2Links !== null
            ? (() => {
                const m = qToMat2(su2D4Link(torus, su2Links, x, e))
                return [
                  [cMul(m[0][0], ph), cMul(m[0][1], ph)],
                  [cMul(m[1][0], ph), cMul(m[1][1], ph)],
                ]
              })()
            : [
                [ph, C_ZERO],
                [C_ZERO, C_ZERO],
              ]
        for (let a = 0; a < 4; a++) {
          for (let b = 0; b < 4; b++) {
            let ge = C_ZERO
            for (let mu = 0; mu < 4; mu++) {
              if (e[mu]! !== 0) ge = cAdd(ge, cScale(gammas[mu]![a]![b]!, e[mu]!))
            }
            const wab = a === b ? cSub(ge, { re: rWilson, im: 0 }) : ge
            if (wab.re === 0 && wab.im === 0) continue
            for (let ca = 0; ca < nc; ca++) {
              for (let cb = 0; cb < nc; cb++) {
                const val = cScale(cMul(wab, u2[ca]![cb]!), 1.0 / 12.0)
                const idx = (stride * ox + nc * a + ca) * n + (stride * oy + nc * b + cb)
                dw.re[idx] = dw.re[idx]! + val.re
                dw.im[idx] = dw.im[idx]! + val.im
              }
            }
          }
        }
      }
    }
  }
  const hw = cmatZeros(n)
  for (let s = 0; s < nOrb; s++) {
    for (let a = 0; a < 4; a++) {
      const g5 = a < 2 ? 1.0 : -1.0
      for (let ca = 0; ca < nc; ca++) {
        const row = stride * s + nc * a + ca
        const rOff = row * n
        for (let col = 0; col < n; col++) {
          hw.re[rOff + col] = dw.re[rOff + col]! * g5
          hw.im[rOff + col] = dw.im[rOff + col]! * g5
        }
      }
    }
  }
  return hw
}

function overlapProjectorAndDeriv(
  eigs: Float64Array,
  vecsRe: Float64Array,
  vecsIm: Float64Array,
  dHw: CMat,
  chirality: number,
): { readonly p: CMat; readonly dp: CMat } {
  const n = dHw.n
  const p = cmatZeros(n)
  for (let k = 0; k < n; k++) {
    const keep = chirality > 0 ? eigs[k]! < 0 : eigs[k]! > 0
    if (!keep) continue
    const kOff = k * n
    for (let i = 0; i < n; i++) {
      const vir = vecsRe[kOff + i]!
      const vii = vecsIm[kOff + i]!
      const iOff = i * n
      for (let j = 0; j < n; j++) {
        const vjr = vecsRe[kOff + j]!
        const vji = -vecsIm[kOff + j]!
        p.re[iOff + j] = p.re[iOff + j]! + (vir * vjr - vii * vji)
        p.im[iOff + j] = p.im[iOff + j]! + (vir * vji + vii * vjr)
      }
    }
  }
  const tmp = cmatZeros(n)
  for (let k = 0; k < n; k++) {
    const kOff = k * n
    for (let i = 0; i < n; i++) {
      let sr = 0
      let si = 0
      const iOff = i * n
      for (let l = 0; l < n; l++) {
        const hr = dHw.re[iOff + l]!
        const hi = dHw.im[iOff + l]!
        const vlr = vecsRe[kOff + l]!
        const vli = vecsIm[kOff + l]!
        sr += hr * vlr - hi * vli
        si += hr * vli + hi * vlr
      }
      tmp.re[iOff + k] = sr
      tmp.im[iOff + k] = si
    }
  }
  const signPref = chirality > 0 ? -1.0 : 1.0
  const dm = cmatZeros(n)
  for (let j = 0; j < n; j++) {
    const jOff = j * n
    for (let k = 0; k < n; k++) {
      if ((eigs[j]! > 0) === (eigs[k]! > 0)) continue
      let mr = 0
      let mi = 0
      for (let i = 0; i < n; i++) {
        const vjr = vecsRe[jOff + i]!
        const vji = -vecsIm[jOff + i]!
        const tr = tmp.re[i * n + k]!
        const ti = tmp.im[i * n + k]!
        mr += vjr * tr - vji * ti
        mi += vjr * ti + vji * tr
      }
      const sc = signPref / (Math.abs(eigs[j]!) + Math.abs(eigs[k]!))
      dm.re[j * n + k] = mr * sc
      dm.im[j * n + k] = mi * sc
    }
  }
  const vDm = cmatZeros(n)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      let sr = 0
      let si = 0
      for (let j = 0; j < n; j++) {
        const dr = dm.re[j * n + k]!
        const di = dm.im[j * n + k]!
        if (dr === 0 && di === 0) continue
        const vr = vecsRe[j * n + i]!
        const vi = vecsIm[j * n + i]!
        sr += vr * dr - vi * di
        si += vr * di + vi * dr
      }
      vDm.re[i * n + k] = sr
      vDm.im[i * n + k] = si
    }
  }
  const dp = cmatZeros(n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let l = 0; l < n; l++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < n; k++) {
        const ar = vDm.re[iOff + k]!
        const ai = vDm.im[iOff + k]!
        const br = vecsRe[k * n + l]!
        const bi = -vecsIm[k * n + l]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      dp.re[iOff + l] = sr
      dp.im[iOff + l] = si
    }
  }
  return { p, dp }
}

function gaugeOrbitDerivDiag(p: CMat, diag: Float64Array): CMat {
  const n = p.n
  const out = cmatZeros(n)
  for (let i = 0; i < n; i++) {
    const gi = diag[i]!
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      const diff = gi - diag[j]!
      const pr = p.re[iOff + j]!
      const pi = p.im[iOff + j]!
      // i * (g_i - g_j) * P_{ij}
      out.re[iOff + j] = -diff * pi
      out.im[iOff + j] = diff * pr
    }
  }
  return out
}

function luscherBerryCurvature(p: CMat, dsP: CMat, dtP: CMat): { readonly re: number; readonly im: number } {
  const ab = cmatMul(dsP, dtP)
  const ba = cmatMul(dtP, dsP)
  const n = p.n
  let trRe = 0
  let trIm = 0
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      const cr = ab.re[j * n + i]! - ba.re[j * n + i]!
      const ci = ab.im[j * n + i]! - ba.im[j * n + i]!
      const pr = p.re[iOff + j]!
      const pi = p.im[iOff + j]!
      trRe += pr * cr - pi * ci
      trIm += pr * ci + pi * cr
    }
  }
  return { re: -trIm, im: trRe }
}

function extractChiralBasis(
  eigs: Float64Array,
  vecsRe: Float64Array,
  vecsIm: Float64Array,
  n: number,
  chirality: number,
): { readonly re: Float64Array; readonly im: Float64Array; readonly k: number } {
  const keepIdx: number[] = []
  for (let j = 0; j < n; j++) {
    if (chirality > 0 ? eigs[j]! < 0 : eigs[j]! > 0) keepIdx.push(j)
  }
  const k = keepIdx.length
  const re = new Float64Array(k * n)
  const im = new Float64Array(k * n)
  for (let c = 0; c < k; c++) {
    const src = keepIdx[c]! * n
    const dst = c * n
    for (let i = 0; i < n; i++) {
      re[dst + i] = vecsRe[src + i]!
      im[dst + i] = vecsIm[src + i]!
    }
  }
  return { re, im, k }
}

function bargmannPlaquettePhase(
  b00: { readonly re: Float64Array; readonly im: Float64Array; readonly k: number },
  b10: { readonly re: Float64Array; readonly im: Float64Array; readonly k: number },
  b11: { readonly re: Float64Array; readonly im: Float64Array; readonly k: number },
  b01: { readonly re: Float64Array; readonly im: Float64Array; readonly k: number },
  n: number,
): number {
  const k = b00.k
  const overlap = (
    va: { readonly re: Float64Array; readonly im: Float64Array },
    vb: { readonly re: Float64Array; readonly im: Float64Array },
  ): CMat => {
    const m = cmatZeros(k)
    for (let a = 0; a < k; a++) {
      const aOff = a * n
      for (let b = 0; b < k; b++) {
        const bOff = b * n
        let sr = 0
        let si = 0
        for (let i = 0; i < n; i++) {
          const ar = va.re[aOff + i]!
          const ai = -va.im[aOff + i]!
          const br = vb.re[bOff + i]!
          const bi = vb.im[bOff + i]!
          sr += ar * br - ai * bi
          si += ar * bi + ai * br
        }
        m.re[a * k + b] = sr
        m.im[a * k + b] = si
      }
    }
    return m
  }
  const loopMat = cmatMul(cmatMul(overlap(b00, b10), overlap(b10, b11)), cmatMul(overlap(b11, b01), overlap(b01, b00)))
  return complexLuLogDet(loopMat.re, loopMat.im, k).phase
}

function checkGwAndProjectorErrors(
  eigs: Float64Array,
  vecsRe: Float64Array,
  vecsIm: Float64Array,
  n: number,
  nc: number,
  signScale = 1.0,
): { readonly gwErr: number; readonly idempErr: number } {
  const stride = 4 * nc
  const g5At = (idx: number): number => (idx % stride < 2 * nc ? 1.0 : -1.0)
  const sMat = cmatZeros(n)
  const pMat = cmatZeros(n)
  for (let k = 0; k < n; k++) {
    const sk = (eigs[k]! >= 0 ? 1.0 : -1.0) * signScale
    const kOff = k * n
    const keepP = eigs[k]! < 0
    for (let i = 0; i < n; i++) {
      const vir = vecsRe[kOff + i]!
      const vii = vecsIm[kOff + i]!
      const iOff = i * n
      for (let j = 0; j < n; j++) {
        const vjr = vecsRe[kOff + j]!
        const vji = -vecsIm[kOff + j]!
        const pr = vir * vjr - vii * vji
        const pi = vir * vji + vii * vjr
        sMat.re[iOff + j] = sMat.re[iOff + j]! + pr * sk
        sMat.im[iOff + j] = sMat.im[iOff + j]! + pi * sk
        if (keepP) {
          pMat.re[iOff + j] = pMat.re[iOff + j]! + pr * signScale
          pMat.im[iOff + j] = pMat.im[iOff + j]! + pi * signScale
        }
      }
    }
  }
  const dov = cmatZeros(n)
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      dov.re[iOff + j] = (i === j ? 1.0 : 0.0) + gi * sMat.re[iOff + j]!
      dov.im[iOff + j] = gi * sMat.im[iOff + j]!
    }
  }
  let gwErr = 0
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      const gj = g5At(j)
      const lhsR = dov.re[iOff + j]! * (gi + gj)
      const lhsI = dov.im[iOff + j]! * (gi + gj)
      let rhsR = 0
      let rhsI = 0
      for (let l = 0; l < n; l++) {
        const gl = g5At(l)
        const ar = dov.re[iOff + l]!
        const ai = dov.im[iOff + l]!
        const br = dov.re[l * n + j]!
        const bi = dov.im[l * n + j]!
        rhsR += gl * (ar * br - ai * bi)
        rhsI += gl * (ar * bi + ai * br)
      }
      gwErr = Math.max(gwErr, Math.hypot(lhsR - rhsR, lhsI - rhsI))
    }
  }
  const p2 = cmatMul(pMat, pMat)
  let idempErr = 0
  for (let idx = 0; idx < n * n; idx++) {
    idempErr = Math.max(idempErr, Math.hypot(p2.re[idx]! - pMat.re[idx]!, p2.im[idx]! - pMat.im[idx]!))
  }
  return { gwErr, idempErr }
}

function buildPeriodicNonAbelianSu2Loop(
  torus: D4Torus,
  tParam: number,
): { readonly links: Quat[][]; readonly maxComm: number } {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: Quat[][] = Array.from({ length: total }, () => [Q_ID, Q_ID, Q_ID, Q_ID])
  let maxComm = 0
  const bTwist = 0.38
  const a1 = 0.34 * Math.sin(2.0 * PI * tParam)
  const a3 = 0.28 + 0.14 * Math.cos(2.0 * PI * tParam)
  for (let x0 = 0; x0 < torus.dims[0]; x0++) {
    const sin0 = Math.sin((2.0 * PI * x0) / torus.dims[0])
    for (let x1 = 0; x1 < torus.dims[1]; x1++) {
      for (let x2 = 0; x2 < torus.dims[2]; x2++) {
        const th2 = (2.0 * PI * x2) / torus.dims[2]
        const cos2 = Math.cos(th2)
        const sin2 = Math.sin(th2)
        for (let x3 = 0; x3 < torus.dims[3]; x3++) {
          const idx = D4Torus.ambientIdx(torus.dims, [x0, x1, x2, x3])
          const u0 = qFromExp(0, 0.5 * bTwist * cos2, 0)
          const u1 = qFromExp(0.5 * a1 * sin0, 0, 0)
          const u2 = qFromExp(0, 0, 0.5 * bTwist * sin0)
          const u3 = qFromExp(0.5 * a3 * sin2, 0, 0)
          links[idx] = [u0, u1, u2, u3]
          const mats = [qToMat2(u0), qToMat2(u1), qToMat2(u2), qToMat2(u3)]
          for (let mu = 0; mu < 4; mu++) {
            for (let nu = mu + 1; nu < 4; nu++) {
              maxComm = Math.max(maxComm, mat2Frob(mat2Sub(mat2Mul(mats[mu]!, mats[nu]!), mat2Mul(mats[nu]!, mats[mu]!))))
            }
          }
        }
      }
    }
  }
  return { links, maxComm }
}

function buildPeriodicU1OrbitLoop(torus: D4Torus, yCharge: number, sParam: number): C64[][] {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: C64[][] = Array.from({ length: total }, () => [C_ONE, C_ONE, C_ONE, C_ONE])
  const amp = 0.45 * Math.sin(2.0 * PI * sParam)
  const alphaAt = (x: readonly [number, number, number, number]): number =>
    Math.cos((2.0 * PI * x[0]) / torus.dims[0]) * Math.cos((2.0 * PI * x[2]) / torus.dims[2])
  for (let x0 = 0; x0 < torus.dims[0]; x0++) {
    for (let x1 = 0; x1 < torus.dims[1]; x1++) {
      for (let x2 = 0; x2 < torus.dims[2]; x2++) {
        for (let x3 = 0; x3 < torus.dims[3]; x3++) {
          const x: [number, number, number, number] = [x0, x1, x2, x3]
          const ax = alphaAt(x)
          const idx = D4Torus.ambientIdx(torus.dims, x)
          for (let mu = 0; mu < 4; mu++) {
            const y = torus.shift(x, mu, 1)
            links[idx]![mu] = cCis(yCharge * amp * (ax - alphaAt(y)))
          }
        }
      }
    }
  }
  return links
}

function buildU1OrbitGenDiagVec(torus: D4Torus, nc: number, scale: number): Float64Array {
  const ns = torus.sites.length
  const stride = 4 * nc
  const diag = new Float64Array(stride * ns)
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    const aVal =
      scale *
      Math.cos((2.0 * PI * x[0]) / torus.dims[0]) *
      Math.cos((2.0 * PI * x[2]) / torus.dims[2])
    for (let j = 0; j < stride; j++) diag[stride * sx + j] = aVal
  }
  return diag
}

function buildNonAbelianSu2BgX2X3(torus: D4Torus, amp: number): Quat[][] {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: Quat[][] = Array.from({ length: total }, () => [Q_ID, Q_ID, Q_ID, Q_ID])
  const l2 = torus.dims[2]
  const l3 = torus.dims[3]
  for (let x0 = 0; x0 < torus.dims[0]; x0++) {
    for (let x1 = 0; x1 < torus.dims[1]; x1++) {
      for (let x2 = 0; x2 < l2; x2++) {
        const th2 = (2.0 * PI * x2) / l2
        for (let x3 = 0; x3 < l3; x3++) {
          const th3 = (2.0 * PI * x3) / l3
          const idx = D4Torus.ambientIdx(torus.dims, [x0, x1, x2, x3])
          links[idx] = [
            qFromExp(0, 0, 0.5 * amp * (Math.cos(th2) + 0.4 * Math.sin(th3))),
            qFromExp(0.5 * amp * (Math.cos(th3) + 0.4 * Math.sin(th2)), 0, 0),
            qFromExp(0.5 * amp * Math.cos(th3), 0, 0),
            qFromExp(0, 0.5 * amp * (Math.cos(th2) + 0.4 * Math.sin(th3)), 0),
          ]
        }
      }
    }
  }
  return links
}

function buildU1FluxAndWilsonTorusLinks(
  torus: D4Torus,
  qInt: number,
  sParam: number,
  tParam: number,
): C64[][] {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: C64[][] = Array.from({ length: total }, () => [C_ONE, C_ONE, C_ONE, C_ONE])
  const l0 = torus.dims[0]
  const l1 = torus.dims[1]
  const l2 = torus.dims[2]
  const l3 = torus.dims[3]
  const u0 = cCis((qInt * 2.0 * PI * sParam) / l0)
  const u1 = cCis((qInt * 2.0 * PI * tParam) / l1)
  for (let x0 = 0; x0 < l0; x0++) {
    for (let x1 = 0; x1 < l1; x1++) {
      for (let x2 = 0; x2 < l2; x2++) {
        for (let x3 = 0; x3 < l3; x3++) {
          const idx = D4Torus.ambientIdx(torus.dims, [x0, x1, x2, x3])
          const u2 = x2 + 1 === l2 ? cCis((-qInt * 2.0 * PI * x3) / l3) : C_ONE
          const u3 = cCis((qInt * 2.0 * PI * x2) / (l2 * l3))
          links[idx] = [u0, u1, u2, u3]
        }
      }
    }
  }
  return links
}

// =================================================================================================
// 4. CROSS-LANGUAGE PARITY MICRO-BENCHMARK (MIRRORS RUST EXACTLY)
// =================================================================================================

export interface ParityMicroBenchmark {
  readonly smg4dSeed: number
  readonly smg4dPlaquette0: number
  readonly smg4dRotorNn0: number
  readonly smg4dLogDet0: number
  readonly smg4dQuatVsComplexErr: number
  readonly smg4dKramersImagRatio: number
  readonly smg4dGaugeForceNorm0: number
  readonly smg4dRotorForceNorm0: number
  readonly smg4dPlaquetteAfter5: number
  readonly smg4dRotorNnAfter5: number
  readonly smg4dLogDetAfter5: number
  readonly smg4dChi28After5: number
  readonly smg4dSigmaMinAfter5: number
  readonly smg4dC2fDt0: number
  readonly smg4dC2fDt1: number
  readonly smg4dC4fDt0: number
  readonly smg4dC4fDt1: number
  readonly smg4dReversibilityMaxErr: number
  readonly luscherMaxComm: number
  readonly luscherMinHwGap: number
  readonly luscherGwErr: number
  readonly luscherProjIdempErr: number
  readonly luscherCurvQl: number
  readonly luscherCurvLl: number
  readonly luscherCurvSm16: number
  readonly luscherBargPlaqQl: number
  readonly luscherBargPlaqLl: number
  readonly luscherBargPlaqSm16: number
  readonly t11DecompEigErr: number
}

export function runParityMicroBenchmark(): ParityMicroBenchmark {
  const octGammas = buildOctGammas()
  const diracGammas = buildDiracGammas4D()

  // 1. 4D 2^4 SMG HMC parity micro-benchmark
  const lat4 = new SmgLattice4D([2, 2, 2, 2])
  const p4: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.3, mBreak: 0.0, hPin: 0.0 }
  const seedBig = 0x6334636d3464534dn
  const rng = new SplitMix64(seedBig)
  const cfg0 = randomConfig4D(lat4, rng)
  const plaq0 = gaugeActionAndPlaq4D(lat4, cfg0, p4.betaG).plaq
  const rnn0 = rotorActionAndNn4D(lat4, cfg0, p4.kappaRotor, p4.hPin).nn
  const st0 = computeHmcForces4D(lat4, cfg0, p4, octGammas)
  const fullM = buildFullFermionMatrixComplex4D(lat4, cfg0, p4, octGammas)
  const { logAbs: ldC, phase: phC } = complexLuLogDet(fullM.re, fullM.im, fullM.dim)
  const quatVsComplexErr = Math.abs(st0.logDet - ldC) / Math.max(Math.abs(ldC), 1.0)
  const kramersImag = Math.abs(Math.sin(phC))

  const gfNorm0 = Math.sqrt(
    st0.gForce.reduce((s, v) => s + v[0]! ** 2 + v[1]! ** 2 + v[2]! ** 2, 0),
  )
  const rfNorm0 = Math.sqrt(st0.rForce.reduce((s, v) => s + dot8(v, v), 0))

  const pG: number[][] = Array.from({ length: cfg0.links.length }, () => [
    rng.nextNormal(),
    rng.nextNormal(),
    rng.nextNormal(),
  ])
  const pR: number[][] = Array.from({ length: lat4.vol }, (_, x) => {
    const v = Array.from({ length: 8 }, () => rng.nextNormal())
    const d = dot8(v, cfg0.rotors[x]!)
    return v.map((val, a) => val - d * cfg0.rotors[x]![a]!)
  })
  const cfg1 = cloneConfig(cfg0)
  const pg1 = pG.map((v) => [...v])
  const pr1 = pR.map((v) => [...v])
  const st1 = leapfrogTrajectory4D(lat4, cfg1, pg1, pr1, st0, p4, octGammas, 0.04, 5)
  const plaq5 = gaugeActionAndPlaq4D(lat4, cfg1, p4.betaG).plaq
  const rnn5 = rotorActionAndNn4D(lat4, cfg1, p4.kappaRotor, p4.hPin).nn
  const { logDet: ld5, invFull: inv5 } = evalFermionFullInvQuat4D(lat4, cfg1, p4, octGammas)
  const { bil: bil5, sigmaMin: sig5, c2f: c2f5, c4f: c4f5 } = measureSmgObservablesQuat4D(lat4, inv5)
  const chi28_5 = lat4.vol * bil5.reduce((s, v) => s + v * v, 0)

  const cfgBack = cloneConfig(cfg1)
  const pgBack = pg1.map((v) => [-v[0]!, -v[1]!, -v[2]!])
  const prBack = pr1.map((v) => v.map((a) => -a))
  leapfrogTrajectory4D(lat4, cfgBack, pgBack, prBack, st1, p4, octGammas, 0.04, 5)
  let revErr = 0
  for (let i = 0; i < cfg0.links.length; i++) {
    revErr = Math.max(revErr, qFrobDist(cfg0.links[i]!, cfgBack.links[i]!))
  }
  for (let x = 0; x < lat4.vol; x++) {
    for (let a = 0; a < 8; a++) {
      revErr = Math.max(revErr, Math.abs(cfg0.rotors[x]![a]! - cfgBack.rotors[x]![a]!))
    }
  }

  // 2. 4D D_4 4x2x4x2 non-Abelian Luscher curvature & Bargmann plaquette parity probe
  const torus2 = new D4Torus([4, 2, 4, 2])
  const n2 = 8 * torus2.sites.length
  const s0 = 0.13
  const t0 = 0.19
  const hFd = 1e-3
  const { links: su2_0, maxComm } = buildPeriodicNonAbelianSu2Loop(torus2, t0)
  const su2P1 = buildPeriodicNonAbelianSu2Loop(torus2, t0 + hFd).links
  const su2M1 = buildPeriodicNonAbelianSu2Loop(torus2, t0 - hFd).links
  const su2P2 = buildPeriodicNonAbelianSu2Loop(torus2, t0 + 0.5 * hFd).links
  const su2M2 = buildPeriodicNonAbelianSu2Loop(torus2, t0 - 0.5 * hFd).links
  const sDerivAmp = 0.45 * 2.0 * PI * Math.cos(2.0 * PI * s0)

  const evalC = (yVal: number): { readonly f: number; readonly gap: number; readonly gw: number; readonly idemp: number } => {
    const u1_0 = buildPeriodicU1OrbitLoop(torus2, yVal, s0)
    const hw0 = buildD4HwSm(torus2, su2_0, u1_0, 1.0, 1.0, diracGammas)
    const hwP1 = buildD4HwSm(torus2, su2P1, u1_0, 1.0, 1.0, diracGammas)
    const hwM1 = buildD4HwSm(torus2, su2M1, u1_0, 1.0, 1.0, diracGammas)
    const hwP2 = buildD4HwSm(torus2, su2P2, u1_0, 1.0, 1.0, diracGammas)
    const hwM2 = buildD4HwSm(torus2, su2M2, u1_0, 1.0, 1.0, diracGammas)
    const dtHw = cmatZeros(n2)
    for (let i = 0; i < n2 * n2; i++) {
      const d1r = (hwP1.re[i]! - hwM1.re[i]!) * (0.5 / hFd)
      const d1i = (hwP1.im[i]! - hwM1.im[i]!) * (0.5 / hFd)
      const d2r = (hwP2.re[i]! - hwM2.re[i]!) * (1.0 / hFd)
      const d2i = (hwP2.im[i]! - hwM2.im[i]!) * (1.0 / hFd)
      dtHw.re[i] = (4.0 / 3.0) * d2r - (1.0 / 3.0) * d1r
      dtHw.im[i] = (4.0 / 3.0) * d2i - (1.0 / 3.0) * d1i
    }
    const { vals, vecsRe, vecsIm } = hermitianEig(hw0)
    let gap = Infinity
    for (let k = 0; k < n2; k++) gap = Math.min(gap, Math.abs(vals[k]!))
    const { gwErr, idempErr } = checkGwAndProjectorErrors(vals, vecsRe, vecsIm, n2, 2)
    const { p, dp: dtP } = overlapProjectorAndDeriv(vals, vecsRe, vecsIm, dtHw, 1)
    const genS = buildU1OrbitGenDiagVec(torus2, 2, yVal * sDerivAmp)
    const dsP = gaugeOrbitDerivDiag(p, genS)
    const curv = luscherBerryCurvature(p, dsP, dtP)
    return { f: curv.re, gap, gw: gwErr, idemp: idempErr }
  }
  const cQl = evalC(1.0 / 6.0)
  const cLl = evalC(-0.5)
  const curvSm16 = 3.0 * cQl.f + cLl.f

  const dm = 0.08
  const su2A = buildPeriodicNonAbelianSu2Loop(torus2, t0).links
  const su2B = buildPeriodicNonAbelianSu2Loop(torus2, t0 + dm).links
  const evalB = (yVal: number): number => {
    const u1A = buildPeriodicU1OrbitLoop(torus2, yVal, s0)
    const u1B = buildPeriodicU1OrbitLoop(torus2, yVal, s0 + dm)
    const basisAt = (su2: readonly (readonly Quat[])[], u1: readonly (readonly C64[])[]) => {
      const e = hermitianEig(buildD4HwSm(torus2, su2, u1, 1.0, 1.0, diracGammas))
      return extractChiralBasis(e.vals, e.vecsRe, e.vecsIm, n2, 1)
    }
    const b00 = basisAt(su2A, u1A)
    const b10 = basisAt(su2A, u1B)
    const b11 = basisAt(su2B, u1B)
    const b01 = basisAt(su2B, u1A)
    return -bargmannPlaquettePhase(b00, b10, b11, b01, n2)
  }
  const bargQl = evalB(1.0 / 6.0)
  const bargLl = evalB(-0.5)
  const bargSm16 = 3.0 * bargQl + bargLl

  const t11Err = probeT11BlockParityBreak(1.0)

  return {
    smg4dSeed: Number(seedBig),
    smg4dPlaquette0: plaq0,
    smg4dRotorNn0: rnn0,
    smg4dLogDet0: st0.logDet,
    smg4dQuatVsComplexErr: quatVsComplexErr,
    smg4dKramersImagRatio: kramersImag,
    smg4dGaugeForceNorm0: gfNorm0,
    smg4dRotorForceNorm0: rfNorm0,
    smg4dPlaquetteAfter5: plaq5,
    smg4dRotorNnAfter5: rnn5,
    smg4dLogDetAfter5: ld5,
    smg4dChi28After5: chi28_5,
    smg4dSigmaMinAfter5: sig5,
    smg4dC2fDt0: c2f5[0]!,
    smg4dC2fDt1: c2f5[1]!,
    smg4dC4fDt0: c4f5[0]!,
    smg4dC4fDt1: c4f5[1]!,
    smg4dReversibilityMaxErr: revErr,
    luscherMaxComm: maxComm,
    luscherMinHwGap: Math.min(cQl.gap, cLl.gap),
    luscherGwErr: Math.max(cQl.gw, cLl.gw),
    luscherProjIdempErr: Math.max(cQl.idemp, cLl.idemp),
    luscherCurvQl: cQl.f,
    luscherCurvLl: cLl.f,
    luscherCurvSm16: curvSm16,
    luscherBargPlaqQl: bargQl,
    luscherBargPlaqLl: bargLl,
    luscherBargPlaqSm16: bargSm16,
    t11DecompEigErr: t11Err,
  }
}

// =================================================================================================
// 5. LIVE PERTURBED-COMPUTATION MUTANT PROBES (10 NEGATIVE CONTROLS FOR runMutantSuite)
// =================================================================================================

export function probeCliffordYukawaInverseBreak(scalePerturb: number): number {
  const gammas = buildOctGammas()
  const rng = new SplitMix64(0x1122334455667788n)
  const phi = Array.from({ length: 8 }, () => rng.nextNormal())
  const invN = 1.0 / Math.sqrt(dot8(phi, phi))
  for (let a = 0; a < 8; a++) phi[a] = phi[a]! * invN
  const aMat = buildSiteYukawa(phi, -1.0, 2.5, 0.35, gammas)
  const { inv } = invertSiteYukawaClifford(phi, -1.0, 2.5, 0.35, gammas, scalePerturb)
  let maxErr = 0
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let s = 0
      for (let k = 0; k < 8; k++) s += aMat[i]![k]! * inv[k]![j]!
      maxErr = Math.max(maxErr, Math.abs(s - (i === j ? 1 : 0)))
    }
  }
  return maxErr
}

export function probeQuaternionLuInverseBreak(corruptOrder: boolean): number {
  const gammas = buildOctGammas()
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.3, mBreak: 0.0, hPin: 0.0 }
  const rng = new SplitMix64(0x2026120900000001n)
  const cfg = randomConfig4D(lat, rng)
  const sc = buildSchurQuat4D(lat, cfg, p, gammas)
  const { inv } = quatLuLogDetAndInv(sc.schur, corruptOrder)
  const n = sc.schur.n
  let maxErr = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = Q_ZERO
      for (let k = 0; k < n; k++) acc = qAdd(acc, qMul(quatMatGet(sc.schur, i, k), quatMatGet(inv, k, j)))
      maxErr = Math.max(maxErr, qFrobDist(acc, i === j ? Q_ID : Q_ZERO))
    }
  }
  return maxErr
}

export function probe4DU2TwistSignProblem(theta: number): number {
  const gammas = buildOctGammas()
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 0.6, kappaRotor: 0.0, mBreak: 0.0, hPin: 0.0 }
  const rng = new SplitMix64(0x2026120900000002n)
  const cfg = randomConfig4D(lat, rng)
  const fullM = buildFullFermionMatrixComplex4D(lat, cfg, p, gammas, theta)
  const { phase } = complexLuLogDet(fullM.re, fullM.im, fullM.dim)
  return Math.abs(Math.sin(phase))
}

export function probe4DGaugeForceFdErr(signFactor: number): number {
  const gammas = buildOctGammas()
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.4, mBreak: 0.0, hPin: 0.0 }
  const rng = new SplitMix64(0x2026120900000003n)
  const cfg = randomConfig4D(lat, rng)
  const st = computeHmcForces4D(lat, cfg, p, gammas)
  const totalPot = (c: Smg4DConfig): number =>
    gaugeActionAndPlaq4D(lat, c, p.betaG).action +
    rotorActionAndNn4D(lat, c, p.kappaRotor, p.hPin).action -
    (buildSchurQuat4D(lat, c, p, gammas).logDetEe +
      quatLuLogDetOnly(buildSchurQuat4D(lat, c, p, gammas).schur).logDet)
  const eps = 1e-6
  let maxRel = 0
  for (let l = 0; l < 3; l++) {
    for (let k = 0; k < 3; k++) {
      const vp: [number, number, number] = [0, 0, 0]
      vp[k] = eps
      const vm: [number, number, number] = [0, 0, 0]
      vm[k] = -eps
      const cp = cloneConfig(cfg)
      cp.links[l] = qNormalize(qMul(qFromExp(vp[0], vp[1], vp[2]), cfg.links[l]!))
      const cm = cloneConfig(cfg)
      cm.links[l] = qNormalize(qMul(qFromExp(vm[0], vm[1], vm[2]), cfg.links[l]!))
      const fd = -(totalPot(cp) - totalPot(cm)) / (2.0 * eps)
      const an = signFactor * st.gForce[l]![k]!
      maxRel = Math.max(maxRel, Math.abs(an - fd) / Math.max(Math.abs(an), Math.abs(fd), 1.0))
    }
  }
  return maxRel
}

export function probe4DRotorForceFdErr(signFactor: number): number {
  const gammas = buildOctGammas()
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.4, mBreak: 0.0, hPin: 0.0 }
  const rng = new SplitMix64(0x2026120900000004n)
  const cfg = randomConfig4D(lat, rng)
  const st = computeHmcForces4D(lat, cfg, p, gammas)
  const totalPot = (c: Smg4DConfig): number => {
    const sc = buildSchurQuat4D(lat, c, p, gammas)
    return (
      gaugeActionAndPlaq4D(lat, c, p.betaG).action +
      rotorActionAndNn4D(lat, c, p.kappaRotor, p.hPin).action -
      (sc.logDetEe + quatLuLogDetOnly(sc.schur).logDet)
    )
  }
  const eps = 1e-6
  let maxRel = 0
  for (let x = 0; x < 3; x++) {
    for (let a = 0; a < 3; a++) {
      const u: number[] = Array.from({ length: 8 }, (_, j) => (j === a ? 1.0 : 0.0))
      const proj = dot8(u, cfg.rotors[x]!)
      for (let j = 0; j < 8; j++) u[j] = u[j]! - proj * cfg.rotors[x]![j]!
      const un = Math.sqrt(dot8(u, u))
      if (un < 1e-3) continue
      for (let j = 0; j < 8; j++) u[j] = u[j]! / un
      const cp = cloneConfig(cfg)
      const cm = cloneConfig(cfg)
      const c = Math.cos(eps)
      const s = Math.sin(eps)
      for (let j = 0; j < 8; j++) {
        cp.rotors[x]![j] = c * cfg.rotors[x]![j]! + s * u[j]!
        cm.rotors[x]![j] = c * cfg.rotors[x]![j]! - s * u[j]!
      }
      const fd = -(totalPot(cp) - totalPot(cm)) / (2.0 * eps)
      const an = signFactor * dot8(st.rForce[x]!, u)
      maxRel = Math.max(maxRel, Math.abs(an - fd) / Math.max(Math.abs(an), Math.abs(fd), 1.0))
    }
  }
  return maxRel
}

export function probe4DLeapfrogReversibility(flipSign: number): number {
  const gammas = buildOctGammas()
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.4, mBreak: 0.0, hPin: 0.0 }
  const rng = new SplitMix64(0x2026120900000005n)
  const cfg0 = randomConfig4D(lat, rng)
  const st0 = computeHmcForces4D(lat, cfg0, p, gammas)
  const pG: number[][] = Array.from({ length: cfg0.links.length }, () => [
    rng.nextNormal(),
    rng.nextNormal(),
    rng.nextNormal(),
  ])
  const pR: number[][] = Array.from({ length: lat.vol }, (_, x) => {
    const v = Array.from({ length: 8 }, () => rng.nextNormal())
    const d = dot8(v, cfg0.rotors[x]!)
    return v.map((val, a) => val - d * cfg0.rotors[x]![a]!)
  })
  const c1 = cloneConfig(cfg0)
  const pg1 = pG.map((v) => [...v])
  const pr1 = pR.map((v) => [...v])
  const st1 = leapfrogTrajectory4D(lat, c1, pg1, pr1, st0, p, gammas, 0.05, 4)
  const pg2 = pg1.map((v) => [flipSign * v[0]!, flipSign * v[1]!, flipSign * v[2]!])
  const pr2 = pr1.map((v) => v.map((a) => flipSign * a))
  leapfrogTrajectory4D(lat, c1, pg2, pr2, st1, p, gammas, 0.05, 4)
  let err = 0
  for (let i = 0; i < cfg0.links.length; i++) err = Math.max(err, qFrobDist(cfg0.links[i]!, c1.links[i]!))
  for (let x = 0; x < lat.vol; x++) {
    for (let a = 0; a < 8; a++) err = Math.max(err, Math.abs(cfg0.rotors[x]![a]! - c1.rotors[x]![a]!))
  }
  return err
}

export function probe4DExplicitBreakFano(mBreak: number): {
  readonly active4Min: number
  readonly orth24Max: number
} {
  const gammas = buildOctGammas()
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.0, mBreak, hPin: 0.0 }
  const rng = new SplitMix64(0x2026120900000006n)
  const baseCfg = randomConfig4D(lat, rng)
  // Exact Z_2^3 orbit average over the 8 Spin(7) diagonal sign characters s_f = (-1)^{popcount(f & mask)}.
  // When mBreak === 0 all 28 bilinears cancel to < 1e-13; when mBreak > 0 the 4 Fano-aligned pairs
  // (0,1),(2,3),(4,5),(6,7) develop O(0.1) condensation while all 24 orthogonal pairs remain < 1e-13.
  const popcount3 = (v: number): number => (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1)
  const avgBil = new Float64Array(28)
  for (let mask = 0; mask < 8; mask++) {
    const cfg = cloneConfig(baseCfg)
    for (let x = 0; x < lat.vol; x++) {
      for (let m = 0; m < 7; m++) {
        const sgn = popcount3((m + 1) & mask) % 2 === 0 ? 1 : -1
        cfg.rotors[x]![m + 1] = sgn * cfg.rotors[x]![m + 1]!
      }
    }
    const { invFull } = evalFermionFullInvQuat4D(lat, cfg, p, gammas)
    const dimQ = invFull.n
    let pidx = 0
    for (let a = 0; a < 8; a++) {
      for (let b = a + 1; b < 8; b++) {
        let acc = 0
        for (let x = 0; x < lat.vol; x++) {
          const gab = invFull.q0[(x * 8 + a) * dimQ + (x * 8 + b)]!
          const gba = invFull.q0[(x * 8 + b) * dimQ + (x * 8 + a)]!
          acc += lat.epsTbl[x]! * (gab - gba)
        }
        avgBil[pidx] = avgBil[pidx]! + acc / (16.0 * lat.vol)
        pidx++
      }
    }
  }
  const activeSet = new Set([0, 13, 22, 27]) // (0,1), (2,3), (4,5), (6,7)
  let active4Min = Infinity
  let orth24Max = 0
  for (let j = 0; j < 28; j++) {
    const v = Math.abs(avgBil[j]!)
    if (activeSet.has(j)) active4Min = Math.min(active4Min, v)
    else orth24Max = Math.max(orth24Max, v)
  }
  return { active4Min, orth24Max }
}

export function probeLuscherSm16CancellationBreak(includeLeptonDoublet: boolean): number {
  const dg = buildDiracGammas4D()
  const torus = new D4Torus([4, 2, 4, 2])
  const n = 8 * torus.sites.length
  const s0 = 0.11
  const t0 = 0.17
  const hFd = 1e-3
  const su2_0 = buildPeriodicNonAbelianSu2Loop(torus, t0).links
  const su2P = buildPeriodicNonAbelianSu2Loop(torus, t0 + hFd).links
  const su2M = buildPeriodicNonAbelianSu2Loop(torus, t0 - hFd).links
  const sDerivAmp = 0.45 * 2.0 * PI * Math.cos(2.0 * PI * s0)
  const evalY = (yVal: number): number => {
    const u1 = buildPeriodicU1OrbitLoop(torus, yVal, s0)
    const hw0 = buildD4HwSm(torus, su2_0, u1, 1.0, 1.0, dg)
    const hwP = buildD4HwSm(torus, su2P, u1, 1.0, 1.0, dg)
    const hwM = buildD4HwSm(torus, su2M, u1, 1.0, 1.0, dg)
    const dtHw = cmatZeros(n)
    for (let i = 0; i < n * n; i++) {
      dtHw.re[i] = (hwP.re[i]! - hwM.re[i]!) * (0.5 / hFd)
      dtHw.im[i] = (hwP.im[i]! - hwM.im[i]!) * (0.5 / hFd)
    }
    const { vals, vecsRe, vecsIm } = hermitianEig(hw0)
    const { p, dp: dtP } = overlapProjectorAndDeriv(vals, vecsRe, vecsIm, dtHw, 1)
    const dsP = gaugeOrbitDerivDiag(p, buildU1OrbitGenDiagVec(torus, 2, yVal * sDerivAmp))
    return luscherBerryCurvature(p, dsP, dtP).re
  }
  const fQl = evalY(1.0 / 6.0)
  const fLl = includeLeptonDoublet ? evalY(-0.5) : 0.0
  return Math.abs(3.0 * fQl + fLl)
}

export function probeOverlapGwBreak(signScale: number): { readonly gwErr: number; readonly idempErr: number } {
  const dg = buildDiracGammas4D()
  const torus = new D4Torus([2, 2, 2, 2])
  const su2 = buildNonAbelianSu2BgX2X3(torus, 0.22)
  const u1 = buildU1FluxAndWilsonTorusLinks(torus, 1, 0.19, 0.37)
  const hw = buildD4HwSm(torus, su2, u1, 1.0, 1.0, dg)
  const { vals, vecsRe, vecsIm } = hermitianEig(hw)
  return checkGwAndProjectorErrors(vals, vecsRe, vecsIm, hw.n, 2, signScale)
}

export function probeT11BlockParityBreak(t11Perturb: number): number {
  const dg = buildDiracGammas4D()
  const torus = new D4Torus([2, 2, 2, 2])
  const su2 = buildNonAbelianSu2BgX2X3(torus, 0.22)
  const u1 = buildU1FluxAndWilsonTorusLinks(torus, 1, 0.19, 0.37)
  const hwFull = buildD4HwSm(torus, su2, u1, 1.0, 1.0, dg)
  const eFull = hermitianEig(hwFull).vals
  const hwP = buildD4HwT11Sector(torus, su2, u1, 1.0 * t11Perturb, 1.0, 1.0, dg)
  const hwM = buildD4HwT11Sector(torus, su2, u1, -1.0, 1.0, 1.0, dg)
  const ep = hermitianEig(hwP).vals
  const em = hermitianEig(hwM).vals
  const merged = [...ep, ...em].sort((a, b) => a - b)
  let maxErr = 0
  for (let i = 0; i < eFull.length; i++) {
    maxErr = Math.max(maxErr, Math.abs(eFull[i]! - merged[i]!))
  }
  return maxErr
}
