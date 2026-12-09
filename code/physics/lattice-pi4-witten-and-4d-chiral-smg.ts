// =================================================================================================
// 4D LATTICE pi_4(SU(2)) = Z_2 EXPLICIT LARGE GAUGE TRANSFORMATION WITTEN ANOMALY
// AND 4D (3+1D) DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG ENGINE (TYPESCRIPT)
// =================================================================================================
//
// Zero external dependencies, strict TypeScript (--strict --noUncheckedIndexedAccess),
// strictly deterministic (zero PRNG in Part 1; bit-exact 64-bit SplitMix64 mirroring
// code/compute/physics/lattice-pi4-witten-4d-smg-rust/src/main.rs in Part 2).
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
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

export interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

const Q_ID: Quat = { a0: 1, a1: 0, a2: 0, a3: 0 }
const Q_NEG_ID: Quat = { a0: -1, a1: 0, a2: 0, a3: 0 }

function qNorm(q: Quat): number {
  return Math.sqrt(q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3)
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
function qGeodesic(u0: Quat, u1: Quat, s: number): { readonly q: Quat; readonly linNorm: number } {
  const linNorm = qNorm(qAdd(qScale(u0, 1.0 - s), qScale(u1, s)))
  const d = qNormalize(qMul(qConj(u0), u1))
  const vnorm = Math.sqrt(d.a1 * d.a1 + d.a2 * d.a2 + d.a3 * d.a3)
  const th = Math.atan2(vnorm, d.a0)
  if (vnorm < 1e-13) return { q: u0, linNorm }
  const step = qFromExp((s * th * d.a1) / vnorm, (s * th * d.a2) / vnorm, (s * th * d.a3) / vnorm)
  return { q: qNormalize(qMul(u0, step)), linNorm }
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
function mat2Zero(): Mat2 {
  return [
    [C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO],
  ]
}
function mat2Add(a: Mat2, b: Mat2): Mat2 {
  return [
    [cAdd(a[0][0], b[0][0]), cAdd(a[0][1], b[0][1])],
    [cAdd(a[1][0], b[1][0]), cAdd(a[1][1], b[1][1])],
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
function mat2Scale(a: Mat2, s: number): Mat2 {
  return [
    [cScale(a[0][0], s), cScale(a[0][1], s)],
    [cScale(a[1][0], s), cScale(a[1][1], s)],
  ]
}
function reTrISigma(k: number, w: Mat2): number {
  if (k === 0) return -(w[1][0].im + w[0][1].im)
  if (k === 1) return w[1][0].re - w[0][1].re
  return -(w[0][0].im - w[1][1].im)
}

function realSymmetricJacobi(
  mat: Float64Array,
  n: number,
): { readonly vals: Float64Array; readonly vecs: Float64Array } {
  const a = new Float64Array(mat)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i++) v[i * n + i] = 1.0
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0.0
    for (let p = 0; p < n; p++) {
      const pOff = p * n
      for (let q = p + 1; q < n; q++) {
        const av = Math.abs(a[pOff + q]!)
        if (av > maxOff) maxOff = av
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < n; p++) {
      const pOff = p * n
      for (let q = p + 1; q < n; q++) {
        const apq = a[pOff + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[pOff + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2.0 * apq)
        const t =
          tau >= 0.0
            ? 1.0 / (tau + Math.sqrt(1.0 + tau * tau))
            : -1.0 / (-tau + Math.sqrt(1.0 + tau * tau))
        const c = 1.0 / Math.sqrt(1.0 + t * t)
        const s = t * c
        a[pOff + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[pOff + q] = 0.0
        a[q * n + p] = 0.0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akq = a[k * n + q]!
          const nkp = c * akp - s * akq
          const nkq = s * akp + c * akq
          a[k * n + p] = nkp
          a[pOff + k] = nkp
          a[k * n + q] = nkq
          a[q * n + k] = nkq
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k * n + p]!
          const vkq = v[k * n + q]!
          v[k * n + p] = c * vkp - s * vkq
          v[k * n + q] = s * vkp + c * vkq
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const vals = new Float64Array(n)
  const vecs = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const idx = order[k]!
    vals[k] = a[idx * n + idx]!
    const kOff = k * n
    for (let r = 0; r < n; r++) vecs[kOff + r] = v[r * n + idx]!
  }
  return { vals, vecs }
}

function realDetSignAndLog(mat: Float64Array, n: number): { readonly sign: number; readonly logAbs: number } {
  const a = new Float64Array(mat)
  let sign = 1.0
  let logAbs = 0.0
  for (let col = 0; col < n; col++) {
    let piv = col
    let maxV = Math.abs(a[col * n + col]!)
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(a[r * n + col]!)
      if (v > maxV) {
        maxV = v
        piv = r
      }
    }
    if (maxV <= 1e-15) return { sign: 0, logAbs: -Infinity }
    if (piv !== col) {
      for (let j = col; j < n; j++) {
        const tmp = a[col * n + j]!
        a[col * n + j] = a[piv * n + j]!
        a[piv * n + j] = tmp
      }
      sign = -sign
    }
    const d = a[col * n + col]!
    if (d < 0.0) sign = -sign
    logAbs += Math.log(Math.abs(d))
    for (let r = col + 1; r < n; r++) {
      const f = a[r * n + col]! / d
      if (f === 0.0) continue
      const rOff = r * n
      const cOff = col * n
      for (let j = col + 1; j < n; j++) {
        a[rOff + j] = a[rOff + j]! - f * a[cOff + j]!
      }
    }
  }
  return { sign, logAbs }
}

function wrapPhase(ph: number): number {
  let w = ((ph + PI) % (2.0 * PI) + 2.0 * PI) % (2.0 * PI)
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

function complexLuLogDetAndInv(
  reIn: Float64Array,
  imIn: Float64Array,
  n: number,
): { readonly logAbs: number; readonly phase: number; readonly invRe: Float64Array; readonly invIm: Float64Array } {
  const nn = n * n
  const ar = new Float64Array(reIn)
  const ai = new Float64Array(imIn)
  const perm = new Int32Array(n)
  for (let i = 0; i < n; i++) perm[i] = i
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
    if (maxV2 <= 1e-30) throw new Error('Singular complex matrix in LU inversion')
    if (piv !== col) {
      const pt = perm[col]!
      perm[col] = perm[piv]!
      perm[piv] = pt
      const cOff = col * n
      const pOff = piv * n
      for (let j = 0; j < n; j++) {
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
      ar[rOff + col] = fr
      ai[rOff + col] = fi
      if (fr === 0.0 && fi === 0.0) continue
      for (let j = col + 1; j < n; j++) {
        const cr = ar[cOff + j]!
        const ci = ai[cOff + j]!
        ar[rOff + j] = ar[rOff + j]! - (fr * cr - fi * ci)
        ai[rOff + j] = ai[rOff + j]! - (fr * ci + fi * cr)
      }
    }
  }
  const xr = new Float64Array(nn)
  const xi = new Float64Array(nn)
  for (let i = 0; i < n; i++) xr[i * n + perm[i]!] = 1.0
  for (let j = 0; j < n; j++) {
    const jOff = j * n
    for (let i = j + 1; i < n; i++) {
      const lr = ar[i * n + j]!
      const li = ai[i * n + j]!
      if (lr === 0.0 && li === 0.0) continue
      const iOff = i * n
      for (let k = 0; k < n; k++) {
        const sr = xr[jOff + k]!
        const si = xi[jOff + k]!
        xr[iOff + k] = xr[iOff + k]! - (lr * sr - li * si)
        xi[iOff + k] = xi[iOff + k]! - (lr * si + li * sr)
      }
    }
  }
  for (let j = n - 1; j >= 0; j--) {
    const dr = ar[j * n + j]!
    const di = ai[j * n + j]!
    const d2 = dr * dr + di * di
    const idr = dr / d2
    const idi = -di / d2
    const jOff = j * n
    for (let k = 0; k < n; k++) {
      const sr = xr[jOff + k]!
      const si = xi[jOff + k]!
      xr[jOff + k] = sr * idr - si * idi
      xi[jOff + k] = sr * idi + si * idr
    }
    for (let i = 0; i < j; i++) {
      const ur = ar[i * n + j]!
      const ui = ai[i * n + j]!
      if (ur === 0.0 && ui === 0.0) continue
      const iOff = i * n
      for (let k = 0; k < n; k++) {
        const sr = xr[jOff + k]!
        const si = xi[jOff + k]!
        xr[iOff + k] = xr[iOff + k]! - (ur * sr - ui * si)
        xi[iOff + k] = xi[iOff + k]! - (ur * si + ui * sr)
      }
    }
  }
  return { logAbs, phase: wrapPhase(phase), invRe: xr, invIm: xi }
}

// =================================================================================================
// 2. PART 1: 4D D_4 HOPF SUSPENSION g_W, WILSON PLAQUETTES, AND W_8 REAL STRUCTURE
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

function buildRealStructureBasis8(): C64[][] {
  const s = 1.0 / Math.SQRT2
  const w: C64[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => C_ZERO))
  for (let blk = 0; blk < 2; blk++) {
    const o = 4 * blk
    w[o]![o + 1] = { re: s, im: 0 }
    w[o]![o + 2] = { re: s, im: 0 }
    w[o + 1]![o] = { re: s, im: 0 }
    w[o + 1]![o + 3] = { re: -s, im: 0 }
    w[o + 2]![o + 1] = { re: 0, im: s }
    w[o + 2]![o + 2] = { re: 0, im: -s }
    w[o + 3]![o] = { re: 0, im: s }
    w[o + 3]![o + 3] = { re: 0, im: s }
  }
  return w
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
  readonly rootTriples: readonly [number, number, number][]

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
              const idx = ((x0 * dims[1] + x1) * dims[2] + x2) * dims[3] + x3
              siteOf[idx] = sites.length
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
    this.sites = sites
    this.siteOf = siteOf

    const roots = d4Roots()
    const triples: [number, number, number][] = []
    for (let i = 0; i < 24; i++) {
      const ri = roots[i]!
      for (let j = i + 1; j < 24; j++) {
        const rj = roots[j]!
        const s0 = ri[0] + rj[0]
        const s1 = ri[1] + rj[1]
        const s2 = ri[2] + rj[2]
        const s3 = ri[3] + rj[3]
        if (s0 * s0 + s1 * s1 + s2 * s2 + s3 * s3 === 2) {
          const k = roots.findIndex((r) => r[0] === -s0 && r[1] === -s1 && r[2] === -s2 && r[3] === -s3)
          if (k > j) triples.push([i, j, k])
        }
      }
    }
    this.rootTriples = triples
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
    const idx = ((x[0] * this.dims[1] + x[1]) * this.dims[2] + x[2]) * this.dims[3] + x[3]
    const s = this.siteOf[idx]!
    if (s < 0) throw new Error('Coordinate not on D_4')
    return s
  }
}

export function hopfSuspensionS4ToSu2(y: readonly [number, number, number, number, number]): Quat {
  const y4 = Math.max(-1.0, Math.min(1.0, y[4]))
  const a0 = -Math.sin(0.5 * PI * y4)
  const oneMY4Sq = 1.0 - y4 * y4
  const f =
    oneMY4Sq < 1e-10
      ? (PI / 4.0) * (1.0 + 0.5 * (1.0 - Math.abs(y4)))
      : Math.cos(0.5 * PI * y4) / oneMY4Sq
  const n1 = 2.0 * (y[0] * y[2] + y[1] * y[3])
  const n2 = 2.0 * (y[1] * y[2] - y[0] * y[3])
  const n3 = y[0] * y[0] + y[1] * y[1] - y[2] * y[2] - y[3] * y[3]
  return qNormalize({ a0, a1: f * n1, a2: f * n2, a3: f * n3 })
}

export function torusToS4Quadratic(
  x: readonly [number, number, number, number],
  dims: readonly [number, number, number, number],
  center: readonly [number, number, number, number],
  rCut: number,
): [number, number, number, number, number] {
  const d = [0, 0, 0, 0]
  for (let mu = 0; mu < 4; mu++) {
    const l = dims[mu]!
    let dm = x[mu]! - center[mu]!
    while (dm > 0.5 * l) dm -= l
    while (dm <= -0.5 * l) dm += l
    d[mu] = dm
  }
  const r2 = d[0]! * d[0]! + d[1]! * d[1]! + d[2]! * d[2]! + d[3]! * d[3]!
  const r = Math.sqrt(r2)
  if (r >= rCut) return [0, 0, 0, 0, -1]
  if (r < 1e-14) return [0, 0, 0, 0, 1]
  const th = PI * (r2 / (rCut * rCut))
  const s = Math.sin(th) / r
  return [d[0]! * s, d[1]! * s, d[2]! * s, d[3]! * s, Math.cos(th)]
}

function d4WilsonAction(torus: D4Torus, links: readonly (readonly Quat[])[]): number {
  const roots = d4Roots()
  let act = 0.0
  for (let sx = 0; sx < torus.sites.length; sx++) {
    const x = torus.sites[sx]!
    for (const [i, j, k] of torus.rootTriples) {
      const y = torus.shiftVec(x, roots[i]!)
      const sy = torus.siteIndex(y)
      const z = torus.shiftVec(y, roots[j]!)
      const sz = torus.siteIndex(z)
      const p = qMul(qMul(links[sx]![i]!, links[sy]![j]!), links[sz]![k]!)
      act += 1.0 - p.a0
    }
  }
  return act
}

function applyD4HwRealSparse(
  torus: D4Torus,
  links: readonly (readonly Quat[])[],
  apDir: number | null,
  rWilson: number,
  m0: number,
  gammas: C64[][][],
  w8: C64[][],
  v: Float64Array,
): { readonly out: Float64Array; readonly maxImagErr: number } {
  const ns = torus.sites.length
  const n = 8 * ns
  const roots = d4Roots()
  const out = new Float64Array(n)
  const diagVal = 2.0 * rWilson - m0
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 8; a++) {
      const g5 = a < 4 ? 1.0 : -1.0
      out[8 * s + a] = g5 * diagVal * v[8 * s + a]!
    }
  }
  let maxIm = 0.0
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (let ri = 0; ri < 24; ri++) {
      const e = roots[ri]!
      const sy = torus.siteIndex(torus.shiftVec(x, e))
      let bc = 1.0
      if (apDir !== null) {
        const next = x[apDir]! + e[apDir]!
        if (next < 0 || next >= torus.dims[apDir]!) bc = -1.0
      }
      const u2 = qToMat2(links[sx]![ri]!)
      const blk: C64[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => C_ZERO))
      for (let a = 0; a < 4; a++) {
        const g5 = a < 2 ? 1.0 : -1.0
        for (let b = 0; b < 4; b++) {
          let ge = C_ZERO
          for (let mu = 0; mu < 4; mu++) {
            if (e[mu]! !== 0) ge = cAdd(ge, cScale(gammas[mu]![a]![b]!, e[mu]!))
          }
          const wab = a === b ? cSub(ge, { re: rWilson, im: 0 }) : ge
          if (wab.re === 0 && wab.im === 0) continue
          const pref = cScale(wab, (g5 * bc) / 12.0)
          for (let ca = 0; ca < 2; ca++) {
            for (let cb = 0; cb < 2; cb++) {
              blk[2 * a + ca]![2 * b + cb] = cMul(pref, u2[ca]![cb]!)
            }
          }
        }
      }
      for (let a = 0; a < 8; a++) {
        let sumV = 0.0
        for (let b = 0; b < 8; b++) {
          let acc = C_ZERO
          for (let p = 0; p < 8; p++) {
            const wap = w8[a]![p]!
            if (wap.re === 0 && wap.im === 0) continue
            for (let q = 0; q < 8; q++) {
              const wbq = w8[b]![q]!
              if (wbq.re === 0 && wbq.im === 0) continue
              acc = cAdd(acc, cMul(cMul(wap, blk[p]![q]!), cConj(wbq)))
            }
          }
          if (Math.abs(acc.im) > maxIm) maxIm = Math.abs(acc.im)
          sumV += acc.re * v[8 * sy + b]!
        }
        out[8 * sx + a] = out[8 * sx + a]! + sumV
      }
    }
  }
  return { out, maxImagErr: maxIm }
}

function buildD4HwRealDense(
  torus: D4Torus,
  links: readonly (readonly Quat[])[],
  apDir: number | null,
  rWilson: number,
  m0: number,
  gammas: C64[][][],
  w8: C64[][],
): { readonly mat: Float64Array; readonly maxImagErr: number } {
  const ns = torus.sites.length
  const n = 8 * ns
  const roots = d4Roots()
  const mat = new Float64Array(n * n)
  const diagVal = 2.0 * rWilson - m0
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 8; a++) {
      const g5 = a < 4 ? 1.0 : -1.0
      mat[(8 * s + a) * n + (8 * s + a)] = g5 * diagVal
    }
  }
  let maxIm = 0.0
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (let ri = 0; ri < 24; ri++) {
      const e = roots[ri]!
      const sy = torus.siteIndex(torus.shiftVec(x, e))
      let bc = 1.0
      if (apDir !== null) {
        const next = x[apDir]! + e[apDir]!
        if (next < 0 || next >= torus.dims[apDir]!) bc = -1.0
      }
      const u2 = qToMat2(links[sx]![ri]!)
      const blk: C64[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => C_ZERO))
      for (let a = 0; a < 4; a++) {
        const g5 = a < 2 ? 1.0 : -1.0
        for (let b = 0; b < 4; b++) {
          let ge = C_ZERO
          for (let mu = 0; mu < 4; mu++) {
            if (e[mu]! !== 0) ge = cAdd(ge, cScale(gammas[mu]![a]![b]!, e[mu]!))
          }
          const wab = a === b ? cSub(ge, { re: rWilson, im: 0 }) : ge
          if (wab.re === 0 && wab.im === 0) continue
          const pref = cScale(wab, (g5 * bc) / 12.0)
          for (let ca = 0; ca < 2; ca++) {
            for (let cb = 0; cb < 2; cb++) {
              blk[2 * a + ca]![2 * b + cb] = cMul(pref, u2[ca]![cb]!)
            }
          }
        }
      }
      for (let a = 0; a < 8; a++) {
        for (let b = 0; b < 8; b++) {
          let acc = C_ZERO
          for (let p = 0; p < 8; p++) {
            const wap = w8[a]![p]!
            if (wap.re === 0 && wap.im === 0) continue
            for (let q = 0; q < 8; q++) {
              const wbq = w8[b]![q]!
              if (wbq.re === 0 && wbq.im === 0) continue
              acc = cAdd(acc, cMul(cMul(wap, blk[p]![q]!), cConj(wbq)))
            }
          }
          if (Math.abs(acc.im) > maxIm) maxIm = Math.abs(acc.im)
          mat[(8 * sx + a) * n + (8 * sy + b)] = mat[(8 * sx + a) * n + (8 * sy + b)]! + acc.re
        }
      }
    }
  }
  return { mat, maxImagErr: maxIm }
}

function applyGaugeRealVec(gSites: readonly Quat[], w8: C64[][], v: Float64Array): Float64Array {
  const ns = gSites.length
  const out = new Float64Array(8 * ns)
  for (let sx = 0; sx < ns; sx++) {
    const g2 = qToMat2(gSites[sx]!)
    const gBlk: C64[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => C_ZERO))
    for (let a = 0; a < 4; a++) {
      for (let ca = 0; ca < 2; ca++) {
        for (let cb = 0; cb < 2; cb++) gBlk[2 * a + ca]![2 * a + cb] = g2[ca]![cb]!
      }
    }
    for (let a = 0; a < 8; a++) {
      let accV = 0.0
      for (let b = 0; b < 8; b++) {
        let acc = C_ZERO
        for (let p = 0; p < 8; p++) {
          const wap = w8[a]![p]!
          if (wap.re === 0 && wap.im === 0) continue
          for (let q = 0; q < 8; q++) {
            const wbq = w8[b]![q]!
            if (wbq.re === 0 && wbq.im === 0) continue
            acc = cAdd(acc, cMul(cMul(wap, gBlk[p]![q]!), cConj(wbq)))
          }
        }
        accV += acc.re * v[8 * sx + b]!
      }
      out[8 * sx + a] = accV
    }
  }
  return out
}

// =================================================================================================
// 3. PART 2: 4D (3+1D) DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG HMC ENGINE
// =================================================================================================

function buildOctGammas(): number[][][] {
  const entries: readonly (readonly [number, number])[] [] = [
    [[1, 0], [3, 2], [5, 4], [6, 7]],
    [[2, 0], [1, 3], [6, 4], [7, 5]],
    [[3, 0], [2, 1], [7, 4], [5, 6]],
    [[4, 0], [1, 5], [2, 6], [3, 7]],
    [[5, 0], [4, 1], [2, 7], [6, 3]],
    [[6, 0], [7, 1], [4, 2], [3, 5]],
    [[7, 0], [1, 6], [5, 2], [4, 3]],
  ]
  const g: number[][][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 8 }, () => new Array<number>(8).fill(0)),
  )
  for (let m = 0; m < 7; m++) {
    for (const [i, j] of entries[m]!) {
      g[m]![i]![j] = 1.0
      g[m]![j]![i] = -1.0
    }
  }
  return g
}

function buildSiteYukawa(
  phi: Float64Array,
  epsX: number,
  gSmg: number,
  mBreak: number,
  gammas: number[][][],
): Float64Array {
  const a = new Float64Array(64)
  for (let i = 0; i < 8; i++) a[i * 8 + i] = gSmg * phi[0]!
  for (let m = 0; m < 7; m++) {
    let coeff = gSmg * epsX * phi[m + 1]!
    if (m === 0) coeff += mBreak * epsX
    if (coeff === 0) continue
    const gm = gammas[m]!
    for (let i = 0; i < 8; i++) {
      const row = gm[i]!
      for (let j = 0; j < 8; j++) {
        const v = row[j]!
        if (v !== 0) a[i * 8 + j] = a[i * 8 + j]! + coeff * v
      }
    }
  }
  return a
}

function invertReal8x8(aIn: Float64Array): { readonly inv: Float64Array; readonly logAbs: number } {
  const m = new Float64Array(aIn)
  const inv = new Float64Array(64)
  for (let i = 0; i < 8; i++) inv[i * 8 + i] = 1.0
  let logAbs = 0.0
  for (let col = 0; col < 8; col++) {
    let piv = col
    let maxV = Math.abs(m[col * 8 + col]!)
    for (let row = col + 1; row < 8; row++) {
      const v = Math.abs(m[row * 8 + col]!)
      if (v > maxV) {
        maxV = v
        piv = row
      }
    }
    if (maxV <= 1e-14) throw new Error('Singular 8x8 Yukawa block')
    if (piv !== col) {
      for (let j = 0; j < 8; j++) {
        const tm = m[col * 8 + j]!
        m[col * 8 + j] = m[piv * 8 + j]!
        m[piv * 8 + j] = tm
        const ti = inv[col * 8 + j]!
        inv[col * 8 + j] = inv[piv * 8 + j]!
        inv[piv * 8 + j] = ti
      }
    }
    const diag = m[col * 8 + col]!
    logAbs += Math.log(Math.abs(diag))
    const invD = 1.0 / diag
    for (let j = 0; j < 8; j++) {
      m[col * 8 + j] = m[col * 8 + j]! * invD
      inv[col * 8 + j] = inv[col * 8 + j]! * invD
    }
    for (let row = 0; row < 8; row++) {
      if (row === col) continue
      const f = m[row * 8 + col]!
      if (f === 0) continue
      for (let j = 0; j < 8; j++) {
        m[row * 8 + j] = m[row * 8 + j]! - f * m[col * 8 + j]!
        inv[row * 8 + j] = inv[row * 8 + j]! - f * inv[col * 8 + j]!
      }
    }
  }
  return { inv, logAbs }
}

export class SmgLattice4D {
  readonly dims: readonly [number, number, number, number]
  readonly vol: number
  readonly nHalf: number

  constructor(dims: readonly [number, number, number, number]) {
    this.dims = dims
    this.vol = dims[0] * dims[1] * dims[2] * dims[3]
    this.nHalf = this.vol / 2
  }

  coords(site: number): [number, number, number, number] {
    const x3 = site % this.dims[3]
    const q3 = (site - x3) / this.dims[3]
    const x2 = q3 % this.dims[2]
    const q2 = (q3 - x2) / this.dims[2]
    const x1 = q2 % this.dims[1]
    const x0 = (q2 - x1) / this.dims[1]
    return [x0, x1, x2, x3]
  }

  siteOf(c: readonly [number, number, number, number]): number {
    return ((c[0] * this.dims[1] + c[1]) * this.dims[2] + c[2]) * this.dims[3] + c[3]
  }

  parity(site: number): number {
    const c = this.coords(site)
    return (c[0] + c[1] + c[2] + c[3]) & 1
  }

  eps(site: number): number {
    return this.parity(site) === 0 ? 1.0 : -1.0
  }

  fwd(site: number, mu: number): { readonly next: number; readonly bc: number } {
    const c = this.coords(site)
    const bc = mu === 3 && c[3] + 1 === this.dims[3] ? -1.0 : 1.0
    c[mu] = (c[mu]! + 1) % this.dims[mu]!
    return { next: this.siteOf(c), bc }
  }

  bwd(site: number, mu: number): { readonly prev: number; readonly bc: number } {
    const c = this.coords(site)
    const bc = mu === 3 && c[3] === 0 ? -1.0 : 1.0
    c[mu] = (c[mu]! + this.dims[mu]! - 1) % this.dims[mu]!
    return { prev: this.siteOf(c), bc }
  }

  eta(site: number, mu: number): number {
    const c = this.coords(site)
    const s = mu === 0 ? 0 : mu === 1 ? c[0] : mu === 2 ? c[0] + c[1] : c[0] + c[1] + c[2]
    return (s & 1) === 0 ? 1.0 : -1.0
  }

  linkIdx(site: number, mu: number): number {
    return site * 4 + mu
  }

  evenOddMaps(): { readonly evens: number[]; readonly odds: number[]; readonly local: Int32Array } {
    const evens: number[] = []
    const odds: number[] = []
    const local = new Int32Array(this.vol)
    for (let s = 0; s < this.vol; s++) {
      if (this.parity(s) === 0) {
        local[s] = evens.length
        evens.push(s)
      } else {
        local[s] = odds.length
        odds.push(s)
      }
    }
    return { evens, odds, local }
  }
}

interface Smg4DConfig {
  links: Quat[]
  rotors: Float64Array[]
}

interface Smg4DParams {
  readonly betaG: number
  readonly gSmg: number
  readonly kappaRotor: number
  readonly mBreak: number
  readonly hPin: number
}

function dot8(a: Float64Array, b: Float64Array): number {
  let s = 0.0
  for (let i = 0; i < 8; i++) s += a[i]! * b[i]!
  return s
}

function randomSmg4DConfig(lat: SmgLattice4D, rng: SplitMix64): Smg4DConfig {
  const links: Quat[] = []
  for (let i = 0; i < lat.vol * 4; i++) links.push(qSample(rng))
  const rotors: Float64Array[] = []
  for (let x = 0; x < lat.vol; x++) {
    const v = new Float64Array(8)
    let n2 = 0.0
    for (let a = 0; a < 8; a++) {
      const val = rng.nextNormal()
      v[a] = val
      n2 += val * val
    }
    const inv = 1.0 / Math.sqrt(n2)
    for (let a = 0; a < 8; a++) v[a] = v[a]! * inv
    rotors.push(v)
  }
  return { links, rotors }
}

function cloneSmg4DConfig(cfg: Smg4DConfig): Smg4DConfig {
  return {
    links: cfg.links.slice(),
    rotors: cfg.rotors.map((r) => new Float64Array(r)),
  }
}

function gaugeActionAndPlaq4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  betaG: number,
): { readonly action: number; readonly plaq: number } {
  let sumP = 0.0
  for (let x = 0; x < lat.vol; x++) {
    for (let mu = 0; mu < 4; mu++) {
      const xMu = lat.fwd(x, mu).next
      for (let nu = mu + 1; nu < 4; nu++) {
        const xNu = lat.fwd(x, nu).next
        const p = qMul(
          qMul(cfg.links[lat.linkIdx(x, mu)]!, cfg.links[lat.linkIdx(xMu, nu)]!),
          qMul(qConj(cfg.links[lat.linkIdx(xNu, mu)]!), qConj(cfg.links[lat.linkIdx(x, nu)]!)),
        )
        sumP += p.a0
      }
    }
  }
  return { action: -betaG * sumP, plaq: sumP / (6 * lat.vol) }
}

function gaugeStapleSum4D(lat: SmgLattice4D, cfg: Smg4DConfig, x: number, mu: number): Quat {
  const xMu = lat.fwd(x, mu).next
  let sum: Quat = { a0: 0, a1: 0, a2: 0, a3: 0 }
  for (let nu = 0; nu < 4; nu++) {
    if (nu === mu) continue
    const xNu = lat.fwd(x, nu).next
    const fwdSt = qMul(
      qMul(cfg.links[lat.linkIdx(xMu, nu)]!, qConj(cfg.links[lat.linkIdx(xNu, mu)]!)),
      qConj(cfg.links[lat.linkIdx(x, nu)]!),
    )
    const xMnu = lat.bwd(x, nu).prev
    const xMuMnu = lat.bwd(xMu, nu).prev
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
  let nnSum = 0.0
  let pinSum = 0.0
  for (let x = 0; x < lat.vol; x++) {
    pinSum += cfg.rotors[x]![1]!
    for (let mu = 0; mu < 4; mu++) {
      const y = lat.fwd(x, mu).next
      nnSum += dot8(cfg.rotors[x]!, cfg.rotors[y]!)
    }
  }
  return { action: -kappa * nnSum - hPin * pinSum, nn: nnSum / (4 * lat.vol) }
}

interface SchurCore4D {
  readonly evens: number[]
  readonly odds: number[]
  readonly local: Int32Array
  readonly aEvenInv: Float64Array[]
  readonly keoByE: { readonly io: number; readonly m: Mat2 }[][]
  readonly koeByE: { readonly io: number; readonly m: Mat2 }[][]
  readonly logDetEe: number
  readonly schurRe: Float64Array
  readonly schurIm: Float64Array
  readonly nd: number
}

function buildSchurCore4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
  u1Twist = 0.0,
): SchurCore4D {
  const { evens, odds, local } = lat.evenOddMaps()
  const nh = lat.nHalf
  const nd = 16 * nh
  const aEvenInv: Float64Array[] = []
  let logDetEe = 0.0
  for (const xe of evens) {
    const ae = buildSiteYukawa(cfg.rotors[xe]!, lat.eps(xe), p.gSmg, p.mBreak, gammas)
    const { inv, logAbs } = invertReal8x8(ae)
    aEvenInv.push(inv)
    logDetEe += 2.0 * logAbs
  }
  const schurRe = new Float64Array(nd * nd)
  const schurIm = new Float64Array(nd * nd)
  for (let io = 0; io < nh; io++) {
    const xo = odds[io]!
    const ao = buildSiteYukawa(cfg.rotors[xo]!, lat.eps(xo), p.gSmg, p.mBreak, gammas)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = ao[f1 * 8 + f2]!
          if (v !== 0) schurRe[(io * 16 + c * 8 + f1) * nd + (io * 16 + c * 8 + f2)] = v
        }
      }
    }
  }
  const keoByE: { readonly io: number; readonly m: Mat2 }[][] = Array.from({ length: nh }, () => [])
  const koeByE: { readonly io: number; readonly m: Mat2 }[][] = Array.from({ length: nh }, () => [])
  const twistFwd: C64 = { re: Math.cos(u1Twist), im: Math.sin(u1Twist) }
  const twistBwd: C64 = { re: Math.cos(u1Twist), im: -Math.sin(u1Twist) }
  const scaleC = (m: Mat2, z: C64): Mat2 => [
    [cMul(m[0][0], z), cMul(m[0][1], z)],
    [cMul(m[1][0], z), cMul(m[1][1], z)],
  ]
  for (let ie = 0; ie < nh; ie++) {
    const xe = evens[ie]!
    for (let mu = 0; mu < 4; mu++) {
      const etaE = lat.eta(xe, mu)
      const { next: yoF, bc: bcF } = lat.fwd(xe, mu)
      const ioF = local[yoF]!
      const coefF = 0.5 * etaE * bcF
      let uf = qToMat2(cfg.links[lat.linkIdx(xe, mu)]!)
      let ufDag = qToMat2(qConj(cfg.links[lat.linkIdx(xe, mu)]!))
      if (u1Twist !== 0 && mu === 0) {
        uf = scaleC(uf, twistFwd)
        ufDag = scaleC(ufDag, twistBwd)
      }
      keoByE[ie]!.push({ io: ioF, m: mat2Scale(uf, coefF) })
      koeByE[ie]!.push({ io: ioF, m: mat2Scale(ufDag, -coefF) })

      const { prev: yoB, bc: bcB } = lat.bwd(xe, mu)
      const ioB = local[yoB]!
      const etaB = lat.eta(yoB, mu)
      const coefB = 0.5 * etaB * bcB
      let ub = qToMat2(cfg.links[lat.linkIdx(yoB, mu)]!)
      let ubDag = qToMat2(qConj(cfg.links[lat.linkIdx(yoB, mu)]!))
      if (u1Twist !== 0 && mu === 0) {
        ub = scaleC(ub, twistFwd)
        ubDag = scaleC(ubDag, twistBwd)
      }
      keoByE[ie]!.push({ io: ioB, m: mat2Scale(ubDag, -coefB) })
      koeByE[ie]!.push({ io: ioB, m: mat2Scale(ub, coefB) })
    }
    const invE = aEvenInv[ie]!
    for (const { io: io1, m: mOe } of koeByE[ie]!) {
      for (const { io: io2, m: mEo } of keoByE[ie]!) {
        const prod = mat2Mul(mOe, mEo)
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const pc = prod[c1]![c2]!
            if (pc.re === 0 && pc.im === 0) continue
            for (let f1 = 0; f1 < 8; f1++) {
              for (let f2 = 0; f2 < 8; f2++) {
                const ainv = invE[f1 * 8 + f2]!
                if (ainv === 0) continue
                const idx = (io1 * 16 + c1 * 8 + f1) * nd + (io2 * 16 + c2 * 8 + f2)
                schurRe[idx] = schurRe[idx]! - pc.re * ainv
                schurIm[idx] = schurIm[idx]! - pc.im * ainv
              }
            }
          }
        }
      }
    }
  }
  return { evens, odds, local, aEvenInv, keoByE, koeByE, logDetEe, schurRe, schurIm, nd }
}

function evalFermionLogDetOnly4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
  u1Twist = 0.0,
): { readonly logAbs: number; readonly phase: number } {
  const sc = buildSchurCore4D(lat, cfg, p, gammas, u1Twist)
  const { logAbs, phase } = complexLuLogDet(sc.schurRe, sc.schurIm, sc.nd)
  return { logAbs: sc.logDetEe + logAbs, phase }
}

function computeHmcForces4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
): { readonly gForce: [number, number, number][]; readonly rForce: Float64Array[]; readonly logDet: number } {
  const gForce: [number, number, number][] = Array.from({ length: lat.vol * 4 }, () => [0, 0, 0])
  const rForce: Float64Array[] = Array.from({ length: lat.vol }, () => new Float64Array(8))

  for (let x = 0; x < lat.vol; x++) {
    for (let mu = 0; mu < 4; mu++) {
      const st = gaugeStapleSum4D(lat, cfg, x, mu)
      const uv = qToMat2(qMul(cfg.links[lat.linkIdx(x, mu)]!, st))
      const idx = lat.linkIdx(x, mu)
      gForce[idx] = [
        0.5 * p.betaG * reTrISigma(0, uv),
        0.5 * p.betaG * reTrISigma(1, uv),
        0.5 * p.betaG * reTrISigma(2, uv),
      ]
    }
  }

  for (let x = 0; x < lat.vol; x++) {
    const fr = rForce[x]!
    if (p.kappaRotor !== 0) {
      for (let mu = 0; mu < 4; mu++) {
        const yf = lat.fwd(x, mu).next
        const yb = lat.bwd(x, mu).prev
        for (let a = 0; a < 8; a++) {
          fr[a] = fr[a]! + p.kappaRotor * (cfg.rotors[yf]![a]! + cfg.rotors[yb]![a]!)
        }
      }
    }
    if (p.hPin !== 0) fr[1] = fr[1]! + p.hPin
  }

  const sc = buildSchurCore4D(lat, cfg, p, gammas)
  const { logAbs: laS, invRe: sInvRe, invIm: sInvIm } = complexLuLogDetAndInv(
    sc.schurRe,
    sc.schurIm,
    sc.nd,
  )
  const logDet = sc.logDetEe + laS
  const nd = sc.nd

  for (let io = 0; io < sc.odds.length; io++) {
    const xo = sc.odds[io]!
    const epsX = lat.eps(xo)
    const gLoc = new Float64Array(64)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        const r = io * 16 + c * 8 + f1
        for (let f2 = 0; f2 < 8; f2++) {
          gLoc[f1 * 8 + f2] = gLoc[f1 * 8 + f2]! + sInvRe[r * nd + (io * 16 + c * 8 + f2)]!
        }
      }
    }
    let trId = 0.0
    for (let f = 0; f < 8; f++) trId += gLoc[f * 8 + f]!
    rForce[xo]![0] = rForce[xo]![0]! + p.gSmg * trId
    for (let m = 0; m < 7; m++) {
      let trGm = 0.0
      const gm = gammas[m]!
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = gm[f2]![f1]!
          if (v !== 0) trGm += gLoc[f1 * 8 + f2]! * v
        }
      }
      rForce[xo]![m + 1] = rForce[xo]![m + 1]! + p.gSmg * epsX * trGm
    }
  }

  for (let ie = 0; ie < sc.evens.length; ie++) {
    const xe = sc.evens[ie]!
    const invE = sc.aEvenInv[ie]!
    const nbOdds: number[] = []
    for (const { io } of sc.keoByE[ie]!) {
      if (!nbOdds.includes(io)) nbOdds.push(io)
    }
    const geoMap = new Map<number, { readonly re: Float64Array; readonly im: Float64Array }>()
    const goeMap = new Map<number, { readonly re: Float64Array; readonly im: Float64Array }>()

    for (const ioCol of nbOdds) {
      const tmpRe = new Float64Array(256)
      const tmpIm = new Float64Array(256)
      for (const { io: ioK, m } of sc.keoByE[ie]!) {
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const w = m[c1]![c2]!
            if (w.re === 0 && w.im === 0) continue
            for (let f1 = 0; f1 < 8; f1++) {
              const sRow = (ioK * 16 + c2 * 8 + f1) * nd + ioCol * 16
              const tRow = (c1 * 8 + f1) * 16
              for (let idx2 = 0; idx2 < 16; idx2++) {
                const sr = sInvRe[sRow + idx2]!
                const si = sInvIm[sRow + idx2]!
                tmpRe[tRow + idx2] = tmpRe[tRow + idx2]! + (w.re * sr - w.im * si)
                tmpIm[tRow + idx2] = tmpIm[tRow + idx2]! + (w.re * si + w.im * sr)
              }
            }
          }
        }
      }
      const eoRe = new Float64Array(256)
      const eoIm = new Float64Array(256)
      for (let c = 0; c < 2; c++) {
        for (let f1 = 0; f1 < 8; f1++) {
          const dRow = (c * 8 + f1) * 16
          for (let f2 = 0; f2 < 8; f2++) {
            const ainv = -invE[f1 * 8 + f2]!
            if (ainv === 0) continue
            const tRow = (c * 8 + f2) * 16
            for (let idx2 = 0; idx2 < 16; idx2++) {
              eoRe[dRow + idx2] = eoRe[dRow + idx2]! + tmpRe[tRow + idx2]! * ainv
              eoIm[dRow + idx2] = eoIm[dRow + idx2]! + tmpIm[tRow + idx2]! * ainv
            }
          }
        }
      }
      geoMap.set(ioCol, { re: eoRe, im: eoIm })

      const skRe = new Float64Array(256)
      const skIm = new Float64Array(256)
      for (const { io: ioK, m } of sc.koeByE[ie]!) {
        for (let idx1 = 0; idx1 < 16; idx1++) {
          const sRow = (ioCol * 16 + idx1) * nd + ioK * 16
          for (let c2 = 0; c2 < 2; c2++) {
            for (let c1 = 0; c1 < 2; c1++) {
              const w = m[c1]![c2]!
              if (w.re === 0 && w.im === 0) continue
              for (let f = 0; f < 8; f++) {
                const sr = sInvRe[sRow + c1 * 8 + f]!
                const si = sInvIm[sRow + c1 * 8 + f]!
                const dIdx = idx1 * 16 + c2 * 8 + f
                skRe[dIdx] = skRe[dIdx]! + (sr * w.re - si * w.im)
                skIm[dIdx] = skIm[dIdx]! + (sr * w.im + si * w.re)
              }
            }
          }
        }
      }
      const oeRe = new Float64Array(256)
      const oeIm = new Float64Array(256)
      for (let idx1 = 0; idx1 < 16; idx1++) {
        for (let c = 0; c < 2; c++) {
          for (let f2 = 0; f2 < 8; f2++) {
            let ar = 0.0
            let ai = 0.0
            for (let f1 = 0; f1 < 8; f1++) {
              const ainv = -invE[f1 * 8 + f2]!
              if (ainv !== 0) {
                ar += skRe[idx1 * 16 + c * 8 + f1]! * ainv
                ai += skIm[idx1 * 16 + c * 8 + f1]! * ainv
              }
            }
            oeRe[idx1 * 16 + c * 8 + f2] = ar
            oeIm[idx1 * 16 + c * 8 + f2] = ai
          }
        }
      }
      goeMap.set(ioCol, { re: oeRe, im: oeIm })
    }

    const geoKoeRe = new Float64Array(256)
    for (const { io: ioK, m } of sc.koeByE[ie]!) {
      const blk = geoMap.get(ioK)!
      for (let idx1 = 0; idx1 < 16; idx1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          for (let c1 = 0; c1 < 2; c1++) {
            const w = m[c1]![c2]!
            if (w.re === 0 && w.im === 0) continue
            for (let f = 0; f < 8; f++) {
              const br = blk.re[idx1 * 16 + c1 * 8 + f]!
              const bi = blk.im[idx1 * 16 + c1 * 8 + f]!
              const dIdx = idx1 * 16 + c2 * 8 + f
              geoKoeRe[dIdx] = geoKoeRe[dIdx]! + (br * w.re - bi * w.im)
            }
          }
        }
      }
    }
    const gLoc = new Float64Array(64)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          let val = invE[f1 * 8 + f2]!
          for (let fm = 0; fm < 8; fm++) {
            const ainv = -invE[fm * 8 + f2]!
            if (ainv !== 0) val += geoKoeRe[(c * 8 + f1) * 16 + c * 8 + fm]! * ainv
          }
          gLoc[f1 * 8 + f2] = gLoc[f1 * 8 + f2]! + val
        }
      }
    }
    const epsX = lat.eps(xe)
    let trId = 0.0
    for (let f = 0; f < 8; f++) trId += gLoc[f * 8 + f]!
    rForce[xe]![0] = rForce[xe]![0]! + p.gSmg * trId
    for (let m = 0; m < 7; m++) {
      let trGm = 0.0
      const gm = gammas[m]!
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = gm[f2]![f1]!
          if (v !== 0) trGm += gLoc[f1 * 8 + f2]! * v
        }
      }
      rForce[xe]![m + 1] = rForce[xe]![m + 1]! + p.gSmg * epsX * trGm
    }

    for (let mu = 0; mu < 4; mu++) {
      const etaE = lat.eta(xe, mu)
      const { next: yoF, bc: bcF } = lat.fwd(xe, mu)
      const ioF = sc.local[yoF]!
      const coefF = 0.5 * etaE * bcF
      const uf = qToMat2(cfg.links[lat.linkIdx(xe, mu)]!)
      const ufDag = qToMat2(qConj(cfg.links[lat.linkIdx(xe, mu)]!))
      const bOe = goeMap.get(ioF)!
      const bEo = geoMap.get(ioF)!
      const sumGyx = mat2Zero()
      const sumGxy = mat2Zero()
      for (let f = 0; f < 8; f++) {
        for (let ca = 0; ca < 2; ca++) {
          for (let cb = 0; cb < 2; cb++) {
            const idx = (ca * 8 + f) * 16 + (cb * 8 + f)
            sumGyx[ca]![cb] = cAdd(sumGyx[ca]![cb]!, { re: bOe.re[idx]!, im: bOe.im[idx]! })
            sumGxy[ca]![cb] = cAdd(sumGxy[ca]![cb]!, { re: bEo.re[idx]!, im: bEo.im[idx]! })
          }
        }
      }
      const wf = mat2Add(mat2Mul(uf, sumGyx), mat2Mul(sumGxy, ufDag))
      const lf = lat.linkIdx(xe, mu)
      gForce[lf]![0] += coefF * reTrISigma(0, wf)
      gForce[lf]![1] += coefF * reTrISigma(1, wf)
      gForce[lf]![2] += coefF * reTrISigma(2, wf)

      const { prev: yoB, bc: bcB } = lat.bwd(xe, mu)
      const ioB = sc.local[yoB]!
      const etaB = lat.eta(yoB, mu)
      const coefB = 0.5 * etaB * bcB
      const ub = qToMat2(cfg.links[lat.linkIdx(yoB, mu)]!)
      const ubDag = qToMat2(qConj(cfg.links[lat.linkIdx(yoB, mu)]!))
      const bEoB = geoMap.get(ioB)!
      const bOeB = goeMap.get(ioB)!
      const sumGyxB = mat2Zero()
      const sumGxyB = mat2Zero()
      for (let f = 0; f < 8; f++) {
        for (let ca = 0; ca < 2; ca++) {
          for (let cb = 0; cb < 2; cb++) {
            const idx = (ca * 8 + f) * 16 + (cb * 8 + f)
            sumGyxB[ca]![cb] = cAdd(sumGyxB[ca]![cb]!, { re: bEoB.re[idx]!, im: bEoB.im[idx]! })
            sumGxyB[ca]![cb] = cAdd(sumGxyB[ca]![cb]!, { re: bOeB.re[idx]!, im: bOeB.im[idx]! })
          }
        }
      }
      const wb = mat2Add(mat2Mul(ub, sumGyxB), mat2Mul(sumGxyB, ubDag))
      const lb = lat.linkIdx(yoB, mu)
      gForce[lb]![0] += coefB * reTrISigma(0, wb)
      gForce[lb]![1] += coefB * reTrISigma(1, wb)
      gForce[lb]![2] += coefB * reTrISigma(2, wb)
    }
  }

  for (let x = 0; x < lat.vol; x++) {
    const proj = dot8(rForce[x]!, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) rForce[x]![a] = rForce[x]![a]! - proj * cfg.rotors[x]![a]!
  }
  return { gForce, rForce, logDet }
}

function evalFermionFullInv4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  p: Smg4DParams,
  gammas: number[][][],
): { readonly logAbs: number; readonly phase: number; readonly invRe: Float64Array; readonly invIm: Float64Array } {
  const sc = buildSchurCore4D(lat, cfg, p, gammas)
  const { logAbs: laS, phase, invRe: sInvRe, invIm: sInvIm } = complexLuLogDetAndInv(
    sc.schurRe,
    sc.schurIm,
    sc.nd,
  )
  const dim = 16 * lat.vol
  const nd = sc.nd
  const nh = lat.nHalf
  const invRe = new Float64Array(dim * dim)
  const invIm = new Float64Array(dim * dim)

  for (let io1 = 0; io1 < nh; io1++) {
    const xo1 = sc.odds[io1]!
    for (let io2 = 0; io2 < nh; io2++) {
      const xo2 = sc.odds[io2]!
      for (let i1 = 0; i1 < 16; i1++) {
        for (let i2 = 0; i2 < 16; i2++) {
          const sIdx = (io1 * 16 + i1) * nd + (io2 * 16 + i2)
          const dIdx = (xo1 * 16 + i1) * dim + (xo2 * 16 + i2)
          invRe[dIdx] = sInvRe[sIdx]!
          invIm[dIdx] = sInvIm[sIdx]!
        }
      }
    }
  }

  const gEoRe = new Float64Array(nd * nd)
  const gEoIm = new Float64Array(nd * nd)
  for (let ie = 0; ie < nh; ie++) {
    const invE = sc.aEvenInv[ie]!
    const tmpRe = new Float64Array(16 * nd)
    const tmpIm = new Float64Array(16 * nd)
    for (const { io: ioNb, m } of sc.keoByE[ie]!) {
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const w = m[c1]![c2]!
          if (w.re === 0 && w.im === 0) continue
          for (let f = 0; f < 8; f++) {
            const sOff = (ioNb * 16 + c2 * 8 + f) * nd
            const tOff = (c1 * 8 + f) * nd
            for (let col = 0; col < nd; col++) {
              const sr = sInvRe[sOff + col]!
              const si = sInvIm[sOff + col]!
              tmpRe[tOff + col] = tmpRe[tOff + col]! + (w.re * sr - w.im * si)
              tmpIm[tOff + col] = tmpIm[tOff + col]! + (w.re * si + w.im * sr)
            }
          }
        }
      }
    }
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        const dOff = (ie * 16 + c * 8 + f1) * nd
        for (let f2 = 0; f2 < 8; f2++) {
          const ainv = -invE[f1 * 8 + f2]!
          if (ainv === 0) continue
          const tOff = (c * 8 + f2) * nd
          for (let col = 0; col < nd; col++) {
            gEoRe[dOff + col] = gEoRe[dOff + col]! + tmpRe[tOff + col]! * ainv
            gEoIm[dOff + col] = gEoIm[dOff + col]! + tmpIm[tOff + col]! * ainv
          }
        }
      }
    }
  }
  for (let ie = 0; ie < nh; ie++) {
    const xe = sc.evens[ie]!
    for (let io = 0; io < nh; io++) {
      const xo = sc.odds[io]!
      for (let i1 = 0; i1 < 16; i1++) {
        for (let i2 = 0; i2 < 16; i2++) {
          const sIdx = (ie * 16 + i1) * nd + (io * 16 + i2)
          const dIdx = (xe * 16 + i1) * dim + (xo * 16 + i2)
          invRe[dIdx] = gEoRe[sIdx]!
          invIm[dIdx] = gEoIm[sIdx]!
        }
      }
    }
  }
  for (let ie = 0; ie < nh; ie++) {
    const xe = sc.evens[ie]!
    const invE = sc.aEvenInv[ie]!
    const sKoeRe = new Float64Array(nd * 16)
    const sKoeIm = new Float64Array(nd * 16)
    const geoKoeRe = new Float64Array(nd * 16)
    const geoKoeIm = new Float64Array(nd * 16)
    for (const { io: ioNb, m } of sc.koeByE[ie]!) {
      for (let r = 0; r < nd; r++) {
        for (let c2 = 0; c2 < 2; c2++) {
          for (let c1 = 0; c1 < 2; c1++) {
            const w = m[c1]![c2]!
            if (w.re === 0 && w.im === 0) continue
            for (let f = 0; f < 8; f++) {
              const ci = ioNb * 16 + c1 * 8 + f
              const sr = sInvRe[r * nd + ci]!
              const si = sInvIm[r * nd + ci]!
              const gr = gEoRe[r * nd + ci]!
              const gi = gEoIm[r * nd + ci]!
              const dIdx = r * 16 + c2 * 8 + f
              sKoeRe[dIdx] = sKoeRe[dIdx]! + (sr * w.re - si * w.im)
              sKoeIm[dIdx] = sKoeIm[dIdx]! + (sr * w.im + si * w.re)
              geoKoeRe[dIdx] = geoKoeRe[dIdx]! + (gr * w.re - gi * w.im)
              geoKoeIm[dIdx] = geoKoeIm[dIdx]! + (gr * w.im + gi * w.re)
            }
          }
        }
      }
    }
    for (let ioR = 0; ioR < nh; ioR++) {
      const xoR = sc.odds[ioR]!
      for (let i1 = 0; i1 < 16; i1++) {
        const r = ioR * 16 + i1
        for (let c = 0; c < 2; c++) {
          for (let f2 = 0; f2 < 8; f2++) {
            let ar = 0.0
            let ai = 0.0
            for (let f1 = 0; f1 < 8; f1++) {
              const ainv = -invE[f1 * 8 + f2]!
              if (ainv !== 0) {
                ar += sKoeRe[r * 16 + c * 8 + f1]! * ainv
                ai += sKoeIm[r * 16 + c * 8 + f1]! * ainv
              }
            }
            const dIdx = (xoR * 16 + i1) * dim + (xe * 16 + c * 8 + f2)
            invRe[dIdx] = ar
            invIm[dIdx] = ai
          }
        }
      }
    }
    for (let ieR = 0; ieR < nh; ieR++) {
      const xeR = sc.evens[ieR]!
      for (let i1 = 0; i1 < 16; i1++) {
        const r = ieR * 16 + i1
        for (let c = 0; c < 2; c++) {
          for (let f2 = 0; f2 < 8; f2++) {
            let ar = ieR === ie && Math.floor(i1 / 8) === c ? invE[(i1 % 8) * 8 + f2]! : 0.0
            let ai = 0.0
            for (let f1 = 0; f1 < 8; f1++) {
              const ainv = -invE[f1 * 8 + f2]!
              if (ainv !== 0) {
                ar += geoKoeRe[r * 16 + c * 8 + f1]! * ainv
                ai += geoKoeIm[r * 16 + c * 8 + f1]! * ainv
              }
            }
            const dIdx = (xeR * 16 + i1) * dim + (xe * 16 + c * 8 + f2)
            invRe[dIdx] = ar
            invIm[dIdx] = ai
          }
        }
      }
    }
  }
  return { logAbs: sc.logDetEe + laS, phase, invRe, invIm }
}

function leapfrogTrajectory4D(
  lat: SmgLattice4D,
  cfg: Smg4DConfig,
  pG: [number, number, number][],
  pR: Float64Array[],
  p: Smg4DParams,
  gammas: number[][][],
  dt: number,
  nSteps: number,
): void {
  let { gForce: fg, rForce: fr } = computeHmcForces4D(lat, cfg, p, gammas)
  for (let step = 0; step < nSteps; step++) {
    const halfDt = step === 0 ? 0.5 * dt : dt
    for (let i = 0; i < pG.length; i++) {
      pG[i]![0] += halfDt * fg[i]![0]
      pG[i]![1] += halfDt * fg[i]![1]
      pG[i]![2] += halfDt * fg[i]![2]
    }
    for (let x = 0; x < lat.vol; x++) {
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! + halfDt * fr[x]![a]!
      const d = dot8(pR[x]!, cfg.rotors[x]!)
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! - d * cfg.rotors[x]![a]!
    }
    for (let i = 0; i < cfg.links.length; i++) {
      const sq = qFromExp(dt * pG[i]![0], dt * pG[i]![1], dt * pG[i]![2])
      cfg.links[i] = qNormalize(qMul(sq, cfg.links[i]!))
    }
    for (let x = 0; x < lat.vol; x++) {
      const speed = Math.sqrt(dot8(pR[x]!, pR[x]!))
      if (speed > 1e-14) {
        const theta = speed * dt
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const phi0 = cfg.rotors[x]!
        const phi1 = new Float64Array(8)
        const pr1 = new Float64Array(8)
        for (let a = 0; a < 8; a++) {
          const ua = pR[x]![a]! / speed
          phi1[a] = c * phi0[a]! + s * ua
          pr1[a] = speed * (-s * phi0[a]! + c * ua)
        }
        const n1 = Math.sqrt(dot8(phi1, phi1))
        for (let a = 0; a < 8; a++) phi1[a] = phi1[a]! / n1
        const d1 = dot8(pr1, phi1)
        for (let a = 0; a < 8; a++) pr1[a] = pr1[a]! - d1 * phi1[a]!
        cfg.rotors[x] = phi1
        pR[x] = pr1
      }
    }
    const next = computeHmcForces4D(lat, cfg, p, gammas)
    fg = next.gForce
    fr = next.rForce
  }
  for (let i = 0; i < pG.length; i++) {
    pG[i]![0] += 0.5 * dt * fg[i]![0]
    pG[i]![1] += 0.5 * dt * fg[i]![1]
    pG[i]![2] += 0.5 * dt * fg[i]![2]
  }
  for (let x = 0; x < lat.vol; x++) {
    for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! + 0.5 * dt * fr[x]![a]!
    const d = dot8(pR[x]!, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! - d * cfg.rotors[x]![a]!
  }
}

function det4Complex(m: C64[][]): C64 {
  const det3 = (r0: number, r1: number, r2: number, c0: number, c1: number, c2: number): C64 => {
    const a = cMul(m[r0]![c0]!, cSub(cMul(m[r1]![c1]!, m[r2]![c2]!), cMul(m[r1]![c2]!, m[r2]![c1]!)))
    const b = cMul(m[r0]![c1]!, cSub(cMul(m[r1]![c0]!, m[r2]![c2]!), cMul(m[r1]![c2]!, m[r2]![c0]!)))
    const c = cMul(m[r0]![c2]!, cSub(cMul(m[r1]![c0]!, m[r2]![c1]!), cMul(m[r1]![c1]!, m[r2]![c0]!)))
    return cAdd(cSub(a, b), c)
  }
  return cSub(
    cAdd(
      cSub(cMul(m[0]![0]!, det3(1, 2, 3, 1, 2, 3)), cMul(m[0]![1]!, det3(1, 2, 3, 0, 2, 3))),
      cMul(m[0]![2]!, det3(1, 2, 3, 0, 1, 3)),
    ),
    cMul(m[0]![3]!, det3(1, 2, 3, 0, 1, 2)),
  )
}

function measureSmgObservables4D(
  lat: SmgLattice4D,
  invRe: Float64Array,
  invIm: Float64Array,
): { readonly bil: Float64Array; readonly sigmaMin: number; readonly c2f: number[]; readonly c4f: number[] } {
  const dim = 16 * lat.vol
  const bil = new Float64Array(28)
  let pIdx = 0
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      let acc = 0.0
      for (let x = 0; x < lat.vol; x++) {
        const eps = lat.eps(x)
        for (let c = 0; c < 2; c++) {
          const gab = invRe[(x * 16 + c * 8 + a) * dim + (x * 16 + c * 8 + b)]!
          const gba = invRe[(x * 16 + c * 8 + b) * dim + (x * 16 + c * 8 + a)]!
          acc += eps * 0.5 * (gab - gba)
        }
      }
      bil[pIdx++] = acc / (2 * lat.vol)
    }
  }

  const vr = new Float64Array(dim)
  const vi = new Float64Array(dim)
  let norm2 = 0.0
  for (let i = 0; i < dim; i++) {
    vr[i] = Math.sin(i * 1.61803398875)
    vi[i] = Math.cos(i * 0.7320508)
    norm2 += vr[i]! * vr[i]! + vi[i]! * vi[i]!
  }
  let invN = 1.0 / Math.sqrt(norm2)
  for (let i = 0; i < dim; i++) {
    vr[i] = vr[i]! * invN
    vi[i] = vi[i]! * invN
  }
  const wr = new Float64Array(dim)
  const wi = new Float64Array(dim)
  let lam = 1.0
  for (let iter = 0; iter < 16; iter++) {
    for (let r = 0; r < dim; r++) {
      let sr = 0.0
      let si = 0.0
      const rOff = r * dim
      for (let c = 0; c < dim; c++) {
        const ar = invRe[rOff + c]!
        const ai = invIm[rOff + c]!
        sr += ar * vr[c]! - ai * vi[c]!
        si += ar * vi[c]! + ai * vr[c]!
      }
      wr[r] = sr
      wi[r] = si
    }
    norm2 = 0.0
    for (let c = 0; c < dim; c++) {
      let sr = 0.0
      let si = 0.0
      for (let r = 0; r < dim; r++) {
        const ar = invRe[r * dim + c]!
        const ai = -invIm[r * dim + c]!
        sr += ar * wr[r]! - ai * wi[r]!
        si += ar * wi[r]! + ai * wr[r]!
      }
      vr[c] = sr
      vi[c] = si
      norm2 += sr * sr + si * si
    }
    lam = Math.sqrt(norm2)
    if (lam > 0) {
      invN = 1.0 / lam
      for (let i = 0; i < dim; i++) {
        vr[i] = vr[i]! * invN
        vi[i] = vi[i]! * invN
      }
    }
  }
  const sigmaMin = 1.0 / Math.max(Math.sqrt(lam), 1e-15)

  const lt = lat.dims[3]
  const maxDt = Math.min(lt, 3)
  const c2f = new Array<number>(maxDt).fill(0)
  const c4f = new Array<number>(maxDt).fill(0)
  const counts = new Array<number>(maxDt).fill(0)
  for (let x = 0; x < lat.vol; x++) {
    const tx = lat.coords(x)[3]
    for (let y = 0; y < lat.vol; y++) {
      const ty = lat.coords(y)[3]
      const dt = (ty + lt - tx) % lt
      if (dt >= maxDt) continue
      counts[dt] = counts[dt]! + 1
      let s2 = 0.0
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const i00 = (y * 16 + f1) * dim + (x * 16 + f2)
          const i01 = (y * 16 + f1) * dim + (x * 16 + 8 + f2)
          const i10 = (y * 16 + 8 + f1) * dim + (x * 16 + f2)
          const i11 = (y * 16 + 8 + f1) * dim + (x * 16 + 8 + f2)
          const g00: C64 = { re: invRe[i00]!, im: invIm[i00]! }
          const g01: C64 = { re: invRe[i01]!, im: invIm[i01]! }
          const g10: C64 = { re: invRe[i10]!, im: invIm[i10]! }
          const g11: C64 = { re: invRe[i11]!, im: invIm[i11]! }
          s2 += cSub(cMul(g00, g11), cMul(g01, g10)).re
        }
      }
      c2f[dt] = c2f[dt]! + s2 / 8.0

      let s4 = 0.0
      for (let ca = 0; ca < 2; ca++) {
        const sAb = ca === 0 ? 1.0 : -1.0
        for (let cc = 0; cc < 2; cc++) {
          const sCd = cc === 0 ? 1.0 : -1.0
          const cy = [ca, 1 - ca, cc, 1 - cc]
          for (let cpa = 0; cpa < 2; cpa++) {
            const sPab = cpa === 0 ? 1.0 : -1.0
            for (let cpc = 0; cpc < 2; cpc++) {
              const sPcd = cpc === 0 ? 1.0 : -1.0
              const cx = [cpa, 1 - cpa, cpc, 1 - cpc]
              const m4: C64[][] = Array.from({ length: 4 }, (_, pIdx2) =>
                Array.from({ length: 4 }, (_, qIdx2) => {
                  const idx = (y * 16 + cy[pIdx2]! * 8 + pIdx2) * dim + (x * 16 + cx[qIdx2]! * 8 + qIdx2)
                  return { re: invRe[idx]!, im: invIm[idx]! }
                }),
              )
              s4 += sAb * sCd * sPab * sPcd * det4Complex(m4).re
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
// 4. EXPORTED PARITY MICRO-BENCHMARK & LIVE PERTURBED-COMPUTATION MUTANT PROBES
// =================================================================================================

export interface ParityMicroBenchmark {
  readonly pi4MaxSpatialGVarFrob: number
  readonly pi4MinLinkLinearNorm: number
  readonly pi4WilsonActionU0: number
  readonly pi4WilsonActionU1: number
  readonly pi4WilsonActionUmid: number
  readonly pi4HwMidRayleigh: number
  readonly pi4HwMidActionNorm: number
  readonly pi4HwGaugeCommErr: number
  readonly d42x2x2x2HwMinAbsEig: number
  readonly d42x2x2x2GwRelationErr: number
  readonly d42x2x2x2ZWeylLogAbs: number
  readonly d42x2x2x2RealMaxImagErr: number
  readonly smg4dSeed: number
  readonly smg4dPlaquette0: number
  readonly smg4dRotorNn0: number
  readonly smg4dLogDet0: number
  readonly smg4dPhase0: number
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
}

export function runParityMicroBenchmark(): ParityMicroBenchmark {
  const gammas4 = buildDiracGammas4D()
  const w8 = buildRealStructureBasis8()
  const octGammas = buildOctGammas()
  const dims4: [number, number, number, number] = [4, 4, 4, 4]
  const torus4 = new D4Torus(dims4)
  const ns4 = torus4.sites.length
  const n4 = 8 * ns4
  const roots = d4Roots()

  const gHopf: Quat[] = torus4.sites.map((x) =>
    hopfSuspensionS4ToSu2(torusToS4Quadratic(x, dims4, [2, 2, 2, 2], 2.0)),
  )
  const u0: Quat[][] = Array.from({ length: ns4 }, () => Array.from({ length: 24 }, () => Q_ID))
  const u1: Quat[][] = Array.from({ length: ns4 }, () => Array.from({ length: 24 }, () => Q_ID))
  const umid: Quat[][] = Array.from({ length: ns4 }, () => Array.from({ length: 24 }, () => Q_ID))
  let minLin = Infinity
  let maxGVar = 0.0
  for (let sx = 0; sx < ns4; sx++) {
    maxGVar = Math.max(maxGVar, qFrobDist(gHopf[sx]!, gHopf[0]!))
    const x = torus4.sites[sx]!
    for (let ri = 0; ri < 24; ri++) {
      const sy = torus4.siteIndex(torus4.shiftVec(x, roots[ri]!))
      u1[sx]![ri] = qNormalize(qMul(qMul(gHopf[sx]!, u0[sx]![ri]!), qConj(gHopf[sy]!)))
      const { q, linNorm } = qGeodesic(u0[sx]![ri]!, u1[sx]![ri]!, 0.5)
      umid[sx]![ri] = q
      if (linNorm < minLin) minLin = linNorm
    }
  }
  const sw0 = d4WilsonAction(torus4, u0)
  const sw1 = d4WilsonAction(torus4, u1)
  const swm = d4WilsonAction(torus4, umid)

  const vProbe = new Float64Array(n4)
  let vn2 = 0.0
  for (let i = 0; i < n4; i++) {
    const val = Math.sin(i * 0.3719 + 0.17) + 0.5 * Math.cos(i * 1.137)
    vProbe[i] = val
    vn2 += val * val
  }
  const invVn = 1.0 / Math.sqrt(vn2)
  for (let i = 0; i < n4; i++) vProbe[i] = vProbe[i]! * invVn

  const hwmV = applyD4HwRealSparse(torus4, umid, 0, 1.0, 1.8, gammas4, w8, vProbe).out
  let rayleigh = 0.0
  let actNorm2 = 0.0
  for (let i = 0; i < n4; i++) {
    rayleigh += vProbe[i]! * hwmV[i]!
    actNorm2 += hwmV[i]! * hwmV[i]!
  }
  const gv = applyGaugeRealVec(gHopf, w8, vProbe)
  const hw1Gv = applyD4HwRealSparse(torus4, u1, 0, 1.0, 1.8, gammas4, w8, gv).out
  const hw0V = applyD4HwRealSparse(torus4, u0, 0, 1.0, 1.8, gammas4, w8, vProbe).out
  const gHw0V = applyGaugeRealVec(gHopf, w8, hw0V)
  let commErr = 0.0
  for (let i = 0; i < n4; i++) commErr = Math.max(commErr, Math.abs(hw1Gv[i]! - gHw0V[i]!))

  // 2^4 D_4 (dim = 64) dense overlap GW parity probe
  const torus2 = new D4Torus([2, 2, 2, 2])
  const ns2 = torus2.sites.length
  const n2 = 8 * ns2
  const half2 = n2 / 2
  const u2Links: Quat[][] = Array.from({ length: ns2 }, () => Array.from({ length: 24 }, () => Q_ID))
  for (let sx = 0; sx < ns2; sx++) {
    const x = torus2.sites[sx]!
    for (let ri = 0; ri < 24; ri++) {
      const e = roots[ri]!
      const ax = 0.15 * (x[0] + 0.5 * e[0])
      const ay = 0.11 * (x[1] + 0.5 * e[1])
      const az = 0.19 * (x[2] + 0.5 * e[2])
      const q = qFromExp(ax * e[1], ay * e[2], az * e[3])
      const sy = torus2.siteIndex(torus2.shiftVec(x, e))
      if (sx < sy || (sx === sy && ri < 12)) {
        u2Links[sx]![ri] = q
        const opp = roots.findIndex((r) => r[0] === -e[0] && r[1] === -e[1] && r[2] === -e[2] && r[3] === -e[3])
        u2Links[sy]![opp] = qConj(q)
      }
    }
  }
  const { mat: hw2, maxImagErr: realIm2 } = buildD4HwRealDense(torus2, u2Links, 0, 1.0, 1.0, gammas4, w8)
  const { vals: eigs2, vecs: vecs2 } = realSymmetricJacobi(hw2, n2)
  let hw2MinAbs = Infinity
  for (let k = 0; k < n2; k++) hw2MinAbs = Math.min(hw2MinAbs, Math.abs(eigs2[k]!))
  const sMat2 = new Float64Array(n2 * n2)
  for (let k = 0; k < n2; k++) {
    const sk = eigs2[k]! >= 0.0 ? 1.0 : -1.0
    const kOff = k * n2
    for (let i = 0; i < n2; i++) {
      const vi = vecs2[kOff + i]! * sk
      for (let j = 0; j < n2; j++) sMat2[i * n2 + j] = sMat2[i * n2 + j]! + vi * vecs2[kOff + j]!
    }
  }
  const g5R = (idx: number): number => (idx % 8 < 4 ? 1.0 : -1.0)
  const dov2 = new Float64Array(n2 * n2)
  for (let i = 0; i < n2; i++) {
    const gi = g5R(i)
    for (let j = 0; j < n2; j++) dov2[i * n2 + j] = (i === j ? 1.0 : 0.0) + gi * sMat2[i * n2 + j]!
  }
  let gwErr2 = 0.0
  for (let i = 0; i < n2; i++) {
    const gi = g5R(i)
    for (let j = 0; j < n2; j++) {
      const gj = g5R(j)
      const lhs = dov2[i * n2 + j]! * (gi + gj)
      let rhs = 0.0
      for (let l = 0; l < n2; l++) rhs += dov2[i * n2 + l]! * g5R(l) * dov2[l * n2 + j]!
      gwErr2 = Math.max(gwErr2, Math.abs(lhs - rhs))
    }
  }
  const vm2 = new Float64Array(half2 * half2)
  for (let col = 0; col < half2; col++) {
    let rowM = 0
    for (let sx = 0; sx < ns2; sx++) {
      for (let a = 4; a < 8; a++) {
        vm2[rowM * half2 + col] = vecs2[col * n2 + 8 * sx + a]!
        rowM++
      }
    }
  }
  const zLd2 = realDetSignAndLog(vm2, half2).logAbs

  // 4D 2^4 SMG HMC parity micro-benchmark
  const lat4 = new SmgLattice4D([2, 2, 2, 2])
  const p4: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.3, mBreak: 0.0, hPin: 0.0 }
  const seedBig = 0x7061723464534d47n
  const rng = new SplitMix64(seedBig)
  const cfg0 = randomSmg4DConfig(lat4, rng)
  const plaq0 = gaugeActionAndPlaq4D(lat4, cfg0, p4.betaG).plaq
  const rnn0 = rotorActionAndNn4D(lat4, cfg0, p4.kappaRotor, p4.hPin).nn
  const { logAbs: ld0, phase: ph0 } = evalFermionLogDetOnly4D(lat4, cfg0, p4, octGammas)
  const { gForce: fg0, rForce: fr0 } = computeHmcForces4D(lat4, cfg0, p4, octGammas)
  const gfNorm0 = Math.sqrt(fg0.reduce((s, v) => s + v[0] * v[0] + v[1] * v[1] + v[2] * v[2], 0))
  const rfNorm0 = Math.sqrt(fr0.reduce((s, v) => s + dot8(v, v), 0))

  const pG: [number, number, number][] = Array.from({ length: cfg0.links.length }, () => [
    rng.nextNormal(),
    rng.nextNormal(),
    rng.nextNormal(),
  ])
  const pR: Float64Array[] = Array.from({ length: lat4.vol }, (_, x) => {
    const v = new Float64Array(8)
    for (let a = 0; a < 8; a++) v[a] = rng.nextNormal()
    const d = dot8(v, cfg0.rotors[x]!)
    for (let a = 0; a < 8; a++) v[a] = v[a]! - d * cfg0.rotors[x]![a]!
    return v
  })
  const cfg1 = cloneSmg4DConfig(cfg0)
  const pg1: [number, number, number][] = pG.map((v) => [v[0], v[1], v[2]])
  const pr1: Float64Array[] = pR.map((v) => new Float64Array(v))
  leapfrogTrajectory4D(lat4, cfg1, pg1, pr1, p4, octGammas, 0.04, 5)
  const plaq5 = gaugeActionAndPlaq4D(lat4, cfg1, p4.betaG).plaq
  const rnn5 = rotorActionAndNn4D(lat4, cfg1, p4.kappaRotor, p4.hPin).nn
  const { logAbs: ld5, invRe: inv5Re, invIm: inv5Im } = evalFermionFullInv4D(lat4, cfg1, p4, octGammas)
  const { bil: bil5, sigmaMin: sig5, c2f: c2f5, c4f: c4f5 } = measureSmgObservables4D(lat4, inv5Re, inv5Im)
  let b2 = 0.0
  for (let j = 0; j < 28; j++) b2 += bil5[j]! * bil5[j]!
  const chi285 = lat4.vol * b2

  const cfgBack = cloneSmg4DConfig(cfg1)
  const pgBack: [number, number, number][] = pg1.map((v) => [-v[0], -v[1], -v[2]])
  const prBack: Float64Array[] = pr1.map((v) => {
    const u = new Float64Array(8)
    for (let a = 0; a < 8; a++) u[a] = -v[a]!
    return u
  })
  leapfrogTrajectory4D(lat4, cfgBack, pgBack, prBack, p4, octGammas, 0.04, 5)
  let revErr = 0.0
  for (let i = 0; i < cfg0.links.length; i++) revErr = Math.max(revErr, qFrobDist(cfg0.links[i]!, cfgBack.links[i]!))
  for (let x = 0; x < lat4.vol; x++) {
    for (let a = 0; a < 8; a++) revErr = Math.max(revErr, Math.abs(cfg0.rotors[x]![a]! - cfgBack.rotors[x]![a]!))
  }

  return {
    pi4MaxSpatialGVarFrob: maxGVar,
    pi4MinLinkLinearNorm: minLin,
    pi4WilsonActionU0: sw0,
    pi4WilsonActionU1: sw1,
    pi4WilsonActionUmid: swm,
    pi4HwMidRayleigh: rayleigh,
    pi4HwMidActionNorm: Math.sqrt(actNorm2),
    pi4HwGaugeCommErr: commErr,
    d42x2x2x2HwMinAbsEig: hw2MinAbs,
    d42x2x2x2GwRelationErr: gwErr2,
    d42x2x2x2ZWeylLogAbs: zLd2,
    d42x2x2x2RealMaxImagErr: realIm2,
    smg4dSeed: Number(seedBig),
    smg4dPlaquette0: plaq0,
    smg4dRotorNn0: rnn0,
    smg4dLogDet0: ld0,
    smg4dPhase0: ph0,
    smg4dGaugeForceNorm0: gfNorm0,
    smg4dRotorForceNorm0: rfNorm0,
    smg4dPlaquetteAfter5: plaq5,
    smg4dRotorNnAfter5: rnn5,
    smg4dLogDetAfter5: ld5,
    smg4dChi28After5: chi285,
    smg4dSigmaMinAfter5: sig5,
    smg4dC2fDt0: c2f5[0]!,
    smg4dC2fDt1: c2f5[1]!,
    smg4dC4fDt0: c4f5[0]!,
    smg4dC4fDt1: c4f5[1]!,
    smg4dReversibilityMaxErr: revErr,
  }
}

/** Mutant probe 1: Corrupting a site gauge transform breaks D_4 Wilson plaquette gauge invariance. */
export function probeWilsonGaugeBreak(corruptAngle: number): number {
  const dims: [number, number, number, number] = [4, 4, 4, 4]
  const torus = new D4Torus(dims)
  const ns = torus.sites.length
  const roots = d4Roots()
  const gHopf: Quat[] = torus.sites.map((x) =>
    hopfSuspensionS4ToSu2(torusToS4Quadratic(x, dims, [2, 2, 2, 2], 2.0)),
  )
  const u0: Quat[][] = Array.from({ length: ns }, () => Array.from({ length: 24 }, () => Q_ID))
  const u1: Quat[][] = Array.from({ length: ns }, () => Array.from({ length: 24 }, () => Q_ID))
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (let ri = 0; ri < 24; ri++) {
      const sy = torus.siteIndex(torus.shiftVec(x, roots[ri]!))
      let q = qNormalize(qMul(qMul(gHopf[sx]!, u0[sx]![ri]!), qConj(gHopf[sy]!)))
      if (sx === 0 && ri === 0 && corruptAngle !== 0) {
        q = qNormalize(qMul(qFromExp(corruptAngle, 0, 0), q))
      }
      u1[sx]![ri] = q
    }
  }
  return Math.abs(d4WilsonAction(torus, u1) - d4WilsonAction(torus, u0))
}

/** Mutant probe 2: Breaking the Hopf equator (multiplying g_W by a non-SU(2) complex phase) breaks W_8 real structure. */
export function probeRealStructureBreak(u1Phase: number): number {
  const gammas4 = buildDiracGammas4D()
  const w8 = buildRealStructureBasis8()
  const torus2 = new D4Torus([2, 2, 2, 2])
  const ns = torus2.sites.length
  const roots = d4Roots()
  const links: Quat[][] = Array.from({ length: ns }, () => Array.from({ length: 24 }, () => Q_ID))
  // Inject a U(1) phase into link (0, 0) by multiplying u2 by exp(i u1Phase) directly in the 8x8 block
  const e0 = roots[0]!
  const u2 = qToMat2(links[0]![0]!)
  const ph: C64 = { re: Math.cos(u1Phase), im: Math.sin(u1Phase) }
  const blk: C64[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => C_ZERO))
  for (let a = 0; a < 4; a++) {
    const g5 = a < 2 ? 1.0 : -1.0
    for (let b = 0; b < 4; b++) {
      let ge = C_ZERO
      for (let mu = 0; mu < 4; mu++) {
        if (e0[mu]! !== 0) ge = cAdd(ge, cScale(gammas4[mu]![a]![b]!, e0[mu]!))
      }
      const wab = a === b ? cSub(ge, C_ONE) : ge
      if (wab.re === 0 && wab.im === 0) continue
      const pref = cScale(cMul(wab, ph), g5 / 12.0)
      for (let ca = 0; ca < 2; ca++) {
        for (let cb = 0; cb < 2; cb++) blk[2 * a + ca]![2 * b + cb] = cMul(pref, u2[ca]![cb]!)
      }
    }
  }
  let maxIm = 0.0
  for (let a = 0; a < 8; a++) {
    for (let b = 0; b < 8; b++) {
      let acc = C_ZERO
      for (let p = 0; p < 8; p++) {
        const wap = w8[a]![p]!
        if (wap.re === 0 && wap.im === 0) continue
        for (let q = 0; q < 8; q++) {
          const wbq = w8[b]![q]!
          if (wbq.re === 0 && wbq.im === 0) continue
          acc = cAdd(acc, cMul(cMul(wap, blk[p]![q]!), cConj(wbq)))
        }
      }
      maxIm = Math.max(maxIm, Math.abs(acc.im))
    }
  }
  return maxIm
}

/** Mutant probe 3: Shifting the overlap sign operator S -> (1 + eps) S destroys the Ginsparg-Wilson relation. */
export function probeOverlapGwBreak(signScaleOffset: number): number {
  const gammas4 = buildDiracGammas4D()
  const w8 = buildRealStructureBasis8()
  const torus2 = new D4Torus([2, 2, 2, 2])
  const ns2 = torus2.sites.length
  const n2 = 8 * ns2
  const links: Quat[][] = Array.from({ length: ns2 }, () => Array.from({ length: 24 }, () => Q_ID))
  const { mat } = buildD4HwRealDense(torus2, links, 0, 1.0, 1.0, gammas4, w8)
  const { vals, vecs } = realSymmetricJacobi(mat, n2)
  const scale = 1.0 + signScaleOffset
  const sMat = new Float64Array(n2 * n2)
  for (let k = 0; k < n2; k++) {
    const sk = (vals[k]! >= 0 ? 1.0 : -1.0) * scale
    const kOff = k * n2
    for (let i = 0; i < n2; i++) {
      const vi = vecs[kOff + i]! * sk
      for (let j = 0; j < n2; j++) sMat[i * n2 + j] = sMat[i * n2 + j]! + vi * vecs[kOff + j]!
    }
  }
  const g5R = (idx: number): number => (idx % 8 < 4 ? 1.0 : -1.0)
  const dov = new Float64Array(n2 * n2)
  for (let i = 0; i < n2; i++) {
    const gi = g5R(i)
    for (let j = 0; j < n2; j++) dov[i * n2 + j] = (i === j ? 1.0 : 0.0) + gi * sMat[i * n2 + j]!
  }
  let gwErr = 0.0
  for (let i = 0; i < n2; i++) {
    const gi = g5R(i)
    for (let j = 0; j < n2; j++) {
      const gj = g5R(j)
      const lhs = dov[i * n2 + j]! * (gi + gj)
      let rhs = 0.0
      for (let l = 0; l < n2; l++) rhs += dov[i * n2 + l]! * g5R(l) * dov[l * n2 + j]!
      gwErr = Math.max(gwErr, Math.abs(lhs - rhs))
    }
  }
  return gwErr
}

/** Mutant probe 4: Non-unitary perturbation of the Hopf suspension breaks SU(2) norm closure. */
export function probeHopfPoleAndNorm(y4: number, hopfScale: number): { readonly normErr: number; readonly distFromNegId: number } {
  const r3 = Math.sqrt(Math.max(0, 1.0 - y4 * y4))
  const y0 = r3 * Math.cos(0.7)
  const y1 = r3 * Math.sin(0.7) * Math.cos(0.4)
  const y2 = r3 * Math.sin(0.7) * Math.sin(0.4) * Math.cos(0.9)
  const y3 = r3 * Math.sin(0.7) * Math.sin(0.4) * Math.sin(0.9)
  const a0 = -Math.sin(0.5 * PI * y4)
  const f = 1.0 - y4 * y4 < 1e-10 ? PI / 4.0 : Math.cos(0.5 * PI * y4) / (1.0 - y4 * y4)
  const q: Quat = {
    a0,
    a1: hopfScale * f * 2.0 * (y0 * y2 + y1 * y3),
    a2: hopfScale * f * 2.0 * (y1 * y2 - y0 * y3),
    a3: hopfScale * f * (y0 * y0 + y1 * y1 - y2 * y2 - y3 * y3),
  }
  return { normErr: Math.abs(qNorm(q) - 1.0), distFromNegId: qFrobDist(q, Q_NEG_ID) }
}

/** Mutant probe 5: 4D staggered Kogut-Susskind plaquette product (corrupting a phase breaks -1). */
export function probe4DStaggeredPlaquetteErr(corruptEtaSign: number): number {
  const lat = new SmgLattice4D([2, 2, 2, 2])
  let maxErr = 0.0
  for (let x = 0; x < lat.vol; x++) {
    for (let mu = 0; mu < 4; mu++) {
      const xMu = lat.fwd(x, mu).next
      for (let nu = mu + 1; nu < 4; nu++) {
        const xNu = lat.fwd(x, nu).next
        let prod = lat.eta(x, mu) * lat.eta(xMu, nu) * lat.eta(xNu, mu) * lat.eta(x, nu)
        if (x === 0 && mu === 0 && nu === 1) prod *= corruptEtaSign
        maxErr = Math.max(maxErr, Math.abs(prod + 1.0))
      }
    }
  }
  return maxErr
}

/** Mutant probe 6: 4D U(2) twist injects a genuine complex fermion phase (Kramers negative control). */
export function probe4DU2TwistSignProblem(u1Twist: number): number {
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 0.65, kappaRotor: 0.0, mBreak: 0.0, hPin: 0.0 }
  const rng = new SplitMix64(0x5532_3444_0000_0001n)
  const cfg = randomSmg4DConfig(lat, rng)
  const { phase } = evalFermionLogDetOnly4D(lat, cfg, p, buildOctGammas(), u1Twist)
  return Math.abs(Math.sin(phase))
}

/** Mutant probe 7: 4D analytic gauge force vs central finite difference (corrupting force scale fails). */
export function probe4DGaugeForceErr(forceScale: number): number {
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.4, mBreak: 0.0, hPin: 0.0 }
  const gammas = buildOctGammas()
  const rng = new SplitMix64(0x464f_5243_4534_4401n)
  const cfg = randomSmg4DConfig(lat, rng)
  const { gForce } = computeHmcForces4D(lat, cfg, p, gammas)
  const pot = (c: Smg4DConfig): number =>
    gaugeActionAndPlaq4D(lat, c, p.betaG).action +
    rotorActionAndNn4D(lat, c, p.kappaRotor, p.hPin).action -
    evalFermionLogDetOnly4D(lat, c, p, gammas).logAbs
  const eps = 1e-6
  let maxRel = 0.0
  for (let l = 0; l < 3; l++) {
    for (let k = 0; k < 3; k++) {
      const vp = [0, 0, 0]
      vp[k] = eps
      const vm = [0, 0, 0]
      vm[k] = -eps
      const cp = cloneSmg4DConfig(cfg)
      cp.links[l] = qNormalize(qMul(qFromExp(vp[0]!, vp[1]!, vp[2]!), cfg.links[l]!))
      const cm = cloneSmg4DConfig(cfg)
      cm.links[l] = qNormalize(qMul(qFromExp(vm[0]!, vm[1]!, vm[2]!), cfg.links[l]!))
      const fd = -(pot(cp) - pot(cm)) / (2.0 * eps)
      const an = forceScale * gForce[l]![k]!
      maxRel = Math.max(maxRel, Math.abs(an - fd) / Math.max(Math.abs(an), Math.abs(fd), 1.0))
    }
  }
  return maxRel
}

/** Mutant probe 8: 4D leapfrog reversibility (corrupting reverse momentum sign destroys reversibility). */
export function probe4DReversibility(flipMomentumFactor: number): number {
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.3, mBreak: 0.0, hPin: 0.0 }
  const gammas = buildOctGammas()
  const rng = new SplitMix64(0x5245_5634_4400_0001n)
  const cfg0 = randomSmg4DConfig(lat, rng)
  const pG: [number, number, number][] = Array.from({ length: cfg0.links.length }, () => [
    rng.nextNormal(),
    rng.nextNormal(),
    rng.nextNormal(),
  ])
  const pR: Float64Array[] = Array.from({ length: lat.vol }, (_, x) => {
    const v = new Float64Array(8)
    for (let a = 0; a < 8; a++) v[a] = rng.nextNormal()
    const d = dot8(v, cfg0.rotors[x]!)
    for (let a = 0; a < 8; a++) v[a] = v[a]! - d * cfg0.rotors[x]![a]!
    return v
  })
  const c1 = cloneSmg4DConfig(cfg0)
  const pg1: [number, number, number][] = pG.map((v) => [v[0], v[1], v[2]])
  const pr1: Float64Array[] = pR.map((v) => new Float64Array(v))
  leapfrogTrajectory4D(lat, c1, pg1, pr1, p, gammas, 0.04, 3)
  const pg2: [number, number, number][] = pg1.map((v) => [
    flipMomentumFactor * v[0],
    flipMomentumFactor * v[1],
    flipMomentumFactor * v[2],
  ])
  const pr2: Float64Array[] = pr1.map((v) => {
    const u = new Float64Array(8)
    for (let a = 0; a < 8; a++) u[a] = flipMomentumFactor * v[a]!
    return u
  })
  leapfrogTrajectory4D(lat, c1, pg2, pr2, p, gammas, 0.04, 3)
  let err = 0.0
  for (let i = 0; i < cfg0.links.length; i++) err = Math.max(err, qFrobDist(cfg0.links[i]!, c1.links[i]!))
  return err
}

/** Mutant probe 9: Explicit-breaking m_break > 0 lights up the 4 Fano active pairs of Gamma_0 on 4D 2^4. */
export function probe4DExplicitBreakFano(mBreak: number): { readonly active4Min: number; readonly orth24Max: number } {
  const lat = new SmgLattice4D([2, 2, 2, 2])
  const p: Smg4DParams = { betaG: 2.0, gSmg: 2.5, kappaRotor: 0.0, mBreak, hPin: 0.0 }
  const gammas = buildOctGammas()
  // Average over the full 8-element Z_2^3 character orbit so all 28 symmetric bilinears cancel exactly
  const rng = new SplitMix64(0x4641_4e4f_3444_0001n)
  const baseCfg = randomSmg4DConfig(lat, rng)
  const avgBil = new Float64Array(28)
  const signs: readonly number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, -1, 1, -1, 1, -1, 1, -1],
    [1, 1, -1, -1, 1, 1, -1, -1],
    [1, -1, -1, 1, 1, -1, -1, 1],
    [1, 1, 1, 1, -1, -1, -1, -1],
    [1, -1, 1, -1, -1, 1, -1, 1],
    [1, 1, -1, -1, -1, -1, 1, 1],
    [1, -1, -1, 1, -1, 1, 1, -1],
  ]
  for (const sgn of signs) {
    const cfg = cloneSmg4DConfig(baseCfg)
    for (let x = 0; x < lat.vol; x++) {
      for (let a = 0; a < 8; a++) cfg.rotors[x]![a] = cfg.rotors[x]![a]! * sgn[a]!
    }
    const { invRe, invIm } = evalFermionFullInv4D(lat, cfg, p, gammas)
    const { bil } = measureSmgObservables4D(lat, invRe, invIm)
    for (let j = 0; j < 28; j++) avgBil[j] = avgBil[j]! + bil[j]! / signs.length
  }
  const activeIdx = new Set<number>()
  let idx = 0
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      if ((a === 0 && b === 1) || (a === 2 && b === 3) || (a === 4 && b === 5) || (a === 6 && b === 7)) {
        activeIdx.add(idx)
      }
      idx++
    }
  }
  let active4Min = Infinity
  let orth24Max = 0.0
  for (let j = 0; j < 28; j++) {
    const v = Math.abs(avgBil[j]!)
    if (activeIdx.has(j)) active4Min = Math.min(active4Min, v)
    else orth24Max = Math.max(orth24Max, v)
  }
  return { active4Min, orth24Max }
}
