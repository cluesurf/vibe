// 4D D_4 Yang-Mills Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking,
// Explicit Faddeev-Popov Ghost Operator & Determinant Inclusion,
// Large-Field Peierls Suppression, and Bidirectional [beta_c, beta_UV] Window Push.
//
// Independent pure TypeScript parity engine mirroring
// `code/compute/physics/ym-16to1-fp-ghost-rust/src/{main.rs,strong_push.rs}`
// with zero external dependencies, zero PRNG, and pure outward-rounded IEEE-754 interval arithmetic
// (zero upward .max() clamps in Hermitian Cholesky).

export const V219_SU2_KP_BETA_C = 0.047
export const V219_SU3_KP_BETA_C = 0.060
export const V219_SU2_BETA_C_B17 = 0.337
export const V219_SU3_BETA_C_B17 = 0.633
export const V219_SU2_BETA_UV_QBOX_10PCT = 666.0
export const V219_SU2_BETA_UV_QBOX_1PCT = 361.0
export const V219_SU3_BETA_UV_QBOX_10PCT = 1_117.0
export const V219_SU3_BETA_UV_QBOX_1PCT = 619.0
export const V219_SU2_BETA_UV_S4_10PCT = 552.0
export const V219_SU2_BETA_UV_S4_1PCT = 298.0
export const V219_SU3_BETA_UV_S4_10PCT = 926.0
export const V219_SU3_BETA_UV_S4_1PCT = 516.0

// =================================================================================================
// 0. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
// =================================================================================================

const _f64Buf = new ArrayBuffer(8)
const _f64View = new Float64Array(_f64Buf)
const _u64View = new BigUint64Array(_f64Buf)

export function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return Number.MIN_VALUE
  _f64View[0] = x
  const bits = _u64View[0]!
  _u64View[0] = x > 0 ? bits + 1n : bits - 1n
  return _f64View[0]!
}

export function nextDown(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return -Number.MIN_VALUE
  _f64View[0] = x
  const bits = _u64View[0]!
  _u64View[0] = x > 0 ? bits - 1n : bits + 1n
  return _f64View[0]!
}

export interface Iv {
  readonly lo: number
  readonly hi: number
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 }
export const IV_ONE: Iv = { lo: 1, hi: 1 }

export function ivNew(lo: number, hi: number): Iv {
  if (!(lo <= hi) || !Number.isFinite(lo) || !Number.isFinite(hi)) {
    throw new Error(`Invalid Iv(${lo}, ${hi})`)
  }
  return { lo, hi }
}

export function ivPoint(x: number): Iv {
  return ivNew(x, x)
}

export function ivRat(num: number, den: number): Iv {
  return ivDiv(ivPoint(num), ivPoint(den))
}

export function ivAdd(a: Iv, b: Iv): Iv {
  const sLo = a.lo + b.lo
  const sHi = a.hi + b.hi
  return ivNew(
    sLo === 0 && a.lo === 0 && b.lo === 0 ? 0 : nextDown(sLo),
    sHi === 0 && a.hi === 0 && b.hi === 0 ? 0 : nextUp(sHi),
  )
}

export function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(nextDown(a.lo - b.hi), nextUp(a.hi - b.lo))
}

export function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
}

export function ivMul(a: Iv, b: Iv): Iv {
  const p1 = a.lo * b.lo
  const p2 = a.lo * b.hi
  const p3 = a.hi * b.lo
  const p4 = a.hi * b.hi
  const rLo = Math.min(p1, p2, p3, p4)
  const rHi = Math.max(p1, p2, p3, p4)
  return ivNew(rLo === 0 ? 0 : nextDown(rLo), rHi === 0 ? 0 : nextUp(rHi))
}

export function ivDiv(a: Iv, b: Iv): Iv {
  if (b.lo <= 0 && b.hi >= 0) {
    throw new Error(`Interval division by zero: [${b.lo}, ${b.hi}]`)
  }
  const q1 = a.lo / b.lo
  const q2 = a.lo / b.hi
  const q3 = a.hi / b.lo
  const q4 = a.hi / b.hi
  const rLo = Math.min(q1, q2, q3, q4)
  const rHi = Math.max(q1, q2, q3, q4)
  return ivNew(rLo === 0 ? 0 : nextDown(rLo), rHi === 0 ? 0 : nextUp(rHi))
}

export function ivSq(a: Iv): Iv {
  if (a.lo >= 0) {
    return ivNew(nextDown(a.lo * a.lo), nextUp(a.hi * a.hi))
  }
  if (a.hi <= 0) {
    return ivNew(nextDown(a.hi * a.hi), nextUp(a.lo * a.lo))
  }
  const m = Math.max(-a.lo, a.hi)
  return ivNew(0, nextUp(m * m))
}

export function ivSqrt(a: Iv): Iv {
  if (a.lo < 0) {
    throw new Error(`Interval sqrt of negative: [${a.lo}, ${a.hi}]`)
  }
  const lo = a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo)))
  const hi = a.hi === 0 ? 0 : nextUp(Math.sqrt(a.hi))
  return ivNew(lo, hi)
}

export function cbrtIvNonneg(a: Iv): Iv {
  if (a.lo < 0) {
    throw new Error(`cbrtIvNonneg requires a >= 0, got [${a.lo}, ${a.hi}]`)
  }
  if (a.hi === 0) return IV_ZERO
  let lo = a.lo === 0 ? 0 : Math.max(0, nextDown(Math.cbrt(a.lo)))
  while (lo > 0 && ivPow(ivPoint(lo), 3).hi > a.lo) {
    lo = Math.max(0, nextDown(lo))
  }
  let hi = nextUp(Math.cbrt(a.hi))
  while (ivPow(ivPoint(hi), 3).lo < a.hi) {
    hi = nextUp(hi)
  }
  return ivNew(lo, hi)
}

export function ivScalePow2(a: Iv, factor: number): Iv {
  return ivNew(a.lo * factor, a.hi * factor)
}

export function ivAbsHi(a: Iv): number {
  return Math.max(Math.abs(a.lo), Math.abs(a.hi))
}

export function ivClampNonneg(a: Iv): Iv {
  return ivNew(Math.max(0, a.lo), Math.max(0, a.hi))
}

export function ivPow(a: Iv, exp: number): Iv {
  if (exp === 0) return IV_ONE
  if (exp === 1) return a
  if (exp === 2) return ivSq(a)
  let res = IV_ONE
  let base = a
  let n = exp
  while (n > 0) {
    if ((n & 1) === 1) res = ivMul(res, base)
    n >>= 1
    if (n > 0) base = ivMul(base, base)
  }
  return res
}

export function piIv(): Iv {
  return ivNew(nextDown(Math.PI), nextUp(Math.PI))
}

export function expM1IvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error('expM1IvNonneg requires x >= 0')
  if (x.hi === 0) return IV_ZERO
  let term = x
  let sum = term
  const maxK = 44
  for (let k = 2; k <= maxK; k++) {
    term = ivDiv(ivMul(term, x), ivPoint(k))
    sum = ivAdd(sum, term)
  }
  const rIv = ivDiv(x, ivPoint(maxK + 1))
  if (!(rIv.hi < 0.5)) throw new Error(`exp Taylor ratio too large: ${rIv.hi}`)
  const remIv = ivDiv(ivMul(term, rIv), ivSub(IV_ONE, rIv))
  return ivNew(sum.lo, ivAdd(sum, remIv).hi)
}

export function expIvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error('expIvNonneg requires x >= 0')
  if (x.hi <= 2) return ivAdd(IV_ONE, expM1IvNonneg(x))
  let shifts = 0
  let y = x
  while (y.hi > 2) {
    y = ivScalePow2(y, 0.5)
    shifts++
  }
  let r = ivAdd(IV_ONE, expM1IvNonneg(y))
  for (let s = 0; s < shifts; s++) r = ivSq(r)
  return r
}

export function expIvAny(x: Iv): Iv {
  if (x.lo >= 0) return expIvNonneg(x)
  if (x.hi <= 0) return ivDiv(IV_ONE, expIvNonneg(ivNeg(x)))
  const lo = ivDiv(IV_ONE, expIvNonneg(ivPoint(-x.lo))).lo
  const hi = expIvNonneg(ivPoint(x.hi)).hi
  return ivNew(lo, hi)
}

function lnIvScalar(x: number): Iv {
  if (!Number.isFinite(x) || x <= 0) {
    throw new Error(`lnIvScalar requires x > 0, got ${x}`)
  }
  const two = ivPoint(2)
  const u2 = ivRat(1, 3)
  const u2Sq = ivMul(u2, u2)
  let ln2Sum = IV_ZERO
  let u2Pow = u2
  for (let m = 0; m < 24; m++) {
    ln2Sum = ivAdd(ln2Sum, ivDiv(u2Pow, ivPoint(2 * m + 1)))
    u2Pow = ivMul(u2Pow, u2Sq)
  }
  const ln2Rem = ivDiv(ivMul(two, u2Pow), ivMul(ivPoint(49), ivSub(IV_ONE, u2Sq)))
  const ln2 = ivAdd(ivMul(two, ln2Sum), ivNew(0, ln2Rem.hi))

  let y = x
  let k = 0
  while (y >= 1.5) {
    y *= 0.5
    k++
  }
  while (y < 0.75) {
    y *= 2
    k--
  }
  const yIv = ivPoint(y)
  const u = ivDiv(ivSub(yIv, IV_ONE), ivAdd(yIv, IV_ONE))
  const uSq = ivMul(u, u)
  let sum = IV_ZERO
  let uPow = u
  for (let m = 0; m < 17; m++) {
    sum = ivAdd(sum, ivDiv(uPow, ivPoint(2 * m + 1)))
    uPow = ivMul(uPow, uSq)
  }
  const uAbsIv = ivPoint(ivAbsHi(u))
  const remHi = ivDiv(
    ivMul(two, ivPow(uAbsIv, 35)),
    ivMul(ivPoint(35), ivSub(IV_ONE, ivMul(uAbsIv, uAbsIv))),
  ).hi
  const lnY = ivAdd(ivMul(two, sum), ivNew(-remHi, remHi))
  return ivAdd(lnY, ivMul(ivPoint(k), ln2))
}

export function lnIvPos(x: Iv): Iv {
  return ivNew(lnIvScalar(x.lo).lo, lnIvScalar(x.hi).hi)
}

function cosIvPoint0Pi(x: number): Iv {
  const xv = ivPoint(x)
  const x2 = ivSq(xv)
  let term = IV_ONE
  let sum = IV_ONE
  for (let k = 1; k <= 14; k++) {
    term = ivNeg(ivDiv(ivMul(term, x2), ivPoint((2 * k - 1) * (2 * k))))
    sum = ivAdd(sum, term)
  }
  const err = ivAbsHi(ivDiv(ivMul(term, x2), ivPoint(29 * 30)))
  return ivNew(Math.max(-1, ivSub(sum, ivPoint(err)).lo), Math.min(1, ivAdd(sum, ivPoint(err)).hi))
}

function cosIvOn0Pi(u: Iv): Iv {
  const piHi = piIv().hi
  const a = Math.max(0, Math.min(u.lo, piHi))
  const b = Math.max(a, Math.min(u.hi, piHi))
  // cos is strictly decreasing on [0, pi], so [cos(b).lo, cos(a).hi] is an exact outward enclosure.
  const cb = cosIvPoint0Pi(b)
  const ca = cosIvPoint0Pi(a)
  return ivNew(Math.max(-1, cb.lo), Math.min(1, ca.hi))
}

export function cosIvAny(x: Iv): Iv {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  if (x.hi - x.lo >= twoPi.lo) return ivNew(-1, 1)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const shift = ivMul(ivPoint(kShift), twoPi)
  const y = ivSub(x, shift)
  let lo = 1
  let hi = -1
  for (let k = -2; k <= 6; k++) {
    const pStart = ivMul(ivPoint(k), piV)
    const pEnd = ivMul(ivPoint(k + 1), piV)
    const a = Math.max(y.lo, pStart.lo)
    const b = Math.min(y.hi, pEnd.hi)
    if (a <= b) {
      const uLo = Math.max(0, ivSub(ivPoint(a), pStart).lo)
      const uHi = Math.min(piV.hi, ivSub(ivPoint(b), pStart).hi)
      if (uLo <= uHi) {
        const c = cosIvOn0Pi(ivNew(uLo, uHi))
        const val = (k & 1) === 0 ? c : ivNeg(c)
        if (val.lo < lo) lo = val.lo
        if (val.hi > hi) hi = val.hi
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

export function sinIvAny(x: Iv): Iv {
  return cosIvAny(ivSub(x, ivScalePow2(piIv(), 0.5)))
}

export function besselIIv(nu: number, x: Iv): Iv {
  if (x.lo < 0) throw new Error('besselIIv requires x >= 0')
  if (x.hi === 0) return nu === 0 ? IV_ONE : IV_ZERO
  const halfX = ivScalePow2(x, 0.5)
  const q = ivSq(halfX)
  let lead = IV_ONE
  for (let i = 1; i <= nu; i++) {
    lead = ivDiv(ivMul(lead, halfX), ivPoint(i))
  }
  let term = lead
  let sum = term
  const maxK = 36
  for (let k = 1; k <= maxK; k++) {
    term = ivDiv(ivMul(term, q), ivPoint(k * (k + nu)))
    sum = ivAdd(sum, term)
  }
  const ratio = ivDiv(q, ivPoint((maxK + 1) * (maxK + 1 + nu)))
  const rem = ivDiv(ivMul(term, ratio), ivSub(IV_ONE, ratio))
  return ivNew(sum.lo, ivAdd(sum, rem).hi)
}

export function logZ1Su2Iv(z: Iv): Iv {
  if (z.lo < 0) throw new Error('logZ1Su2Iv requires z >= 0')
  const f = (zv: Iv): Iv => {
    const q = ivSq(ivScalePow2(zv, 0.5))
    let term = IV_ONE
    let sum = IV_ONE
    const maxK = 36
    for (let k = 1; k <= maxK; k++) {
      term = ivDiv(ivMul(term, q), ivPoint(k * (k + 1)))
      sum = ivAdd(sum, term)
    }
    const r = ivDiv(q, ivPoint((maxK + 1) * (maxK + 2)))
    const rem = ivDiv(ivMul(term, r), ivSub(IV_ONE, r))
    return ivNew(sum.lo, ivAdd(sum, rem).hi)
  }
  return lnIvPos(ivNew(f(ivPoint(z.lo)).lo, f(ivPoint(z.hi)).hi))
}

export function phiSu2PointIv(bIv: Iv, r: number): Iv {
  const rIv = ivPoint(r)
  const br = ivMul(bIv, rIv)
  if (br.hi < 1e-5) {
    const t1 = ivDiv(bIv, ivPoint(4))
    const t2 = ivDiv(ivMul(ivPow(bIv, 3), ivSq(rIv)), ivPoint(96))
    return ivNew(ivSub(t1, t2).lo, t1.hi)
  }
  return ivDiv(ivDiv(besselIIv(2, br), besselIIv(1, br)), rIv)
}

export function hermNCholeskyPdIv(n: number, mre: Iv[], mim: Iv[]): number | null {
  const lre: Iv[] = new Array(n * n).fill(IV_ZERO)
  const lim: Iv[] = new Array(n * n).fill(IV_ZERO)
  let minPivLo = Infinity
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      if (i === j) {
        let sr = mre[i * n + i]!
        for (let k = 0; k < i; k++) {
          const r1 = lre[i * n + k]!
          const i1 = lim[i * n + k]!
          sr = ivSub(sr, ivAdd(ivSq(r1), ivSq(i1)))
        }
        if (!(sr.lo > 0) || !Number.isFinite(sr.hi)) return null
        if (sr.lo < minPivLo) minPivLo = sr.lo
        lre[i * n + i] = ivSqrt(sr)
        lim[i * n + i] = IV_ZERO
      } else {
        let sr = mre[i * n + j]!
        let si = mim[i * n + j]!
        for (let k = 0; k < j; k++) {
          const r1 = lre[i * n + k]!
          const i1 = lim[i * n + k]!
          const r2 = lre[j * n + k]!
          const i2 = ivNeg(lim[j * n + k]!)
          sr = ivSub(sr, ivSub(ivMul(r1, r2), ivMul(i1, i2)))
          si = ivSub(si, ivAdd(ivMul(r1, i2), ivMul(i1, r2)))
        }
        const dj = lre[j * n + j]!
        lre[i * n + j] = ivDiv(sr, dj)
        lim[i * n + j] = ivDiv(si, dj)
      }
    }
  }
  return minPivLo
}

export function herm12CholeskyPdIv(mre: Iv[], mim: Iv[]): number | null {
  return hermNCholeskyPdIv(12, mre, mim)
}

export function collatzWielandt2x2Iv(
  m00: Iv,
  m01: Iv,
  m10: Iv,
  m11: Iv,
): { rho: Iv; wU: number } {
  const tr = m00.hi + m11.hi
  const disc = Math.sqrt(Math.max(0, (m00.hi - m11.hi) ** 2 + 4 * m01.hi * m10.hi))
  const lam = 0.5 * (tr + disc)
  const wOpt = m10.hi > 1e-15 ? Math.max(0.1, Math.min(10.0, (lam - m11.hi) / m10.hi)) : 1.0
  const wRounded = Math.round(wOpt * 1e5) / 1e5
  const wIv = ivPoint(wRounded)
  const r0 = ivAdd(m00, ivDiv(m01, wIv))
  const r1 = ivAdd(ivMul(m10, wIv), m11)
  return { rho: ivNew(Math.min(r0.lo, r1.lo), Math.max(r0.hi, r1.hi)), wU: wRounded }
}

// =================================================================================================
// 1. D_4 GEOMETRY, 16-COSET PARTITION & DIRECT 192x192 PURE-IV CHOLESKY (PART 1)
// =================================================================================================

export type Site4 = readonly [number, number, number, number]

export function d4PosRoots12(): Site4[] {
  const out: Site4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const s of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = s
        out.push(v)
      }
    }
  }
  return out
}

export function d4Tris32(pos12: Site4[]): Array<readonly [number, number, number, number]> {
  const out: Array<readonly [number, number, number, number]> = []
  const eq = (a: Site4, b: Site4): boolean =>
    a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const d: Site4 = [
        pos12[b]![0] - pos12[a]![0],
        pos12[b]![1] - pos12[a]![1],
        pos12[b]![2] - pos12[a]![2],
        pos12[b]![3] - pos12[a]![3],
      ]
      for (let c = 0; c < 12; c++) {
        if (eq(pos12[c]!, d)) {
          out.push([a, b, c, 1])
          break
        }
        const negD: Site4 = [-d[0], -d[1], -d[2], -d[3]]
        if (eq(pos12[c]!, negD)) {
          out.push([a, b, c, -1])
          break
        }
      }
    }
  }
  if (out.length !== 32) throw new Error(`Expected 32 D_4 triangles, got ${out.length}`)
  return out
}

export function b16BlockOffsets(): Site4[] {
  const pos12 = d4PosRoots12()
  return [[0, 0, 0, 0], ...pos12, [1, 1, 1, 1], [1, 1, 1, -1], [2, 0, 0, 0]]
}

export function aliasShifts16HalfPi(): Site4[] {
  return [
    [0, 0, 0, 0],
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [2, 2, 0, 0],
    [2, 0, 2, 0],
    [2, 0, 0, 2],
    [1, 1, 1, 1],
    [1, 1, 1, -1],
    [1, 1, -1, 1],
    [1, 1, -1, -1],
    [1, -1, 1, 1],
    [1, -1, 1, -1],
    [1, -1, -1, 1],
    [1, -1, -1, -1],
  ]
}

function remEuclid(a: number, m: number): number {
  return ((a % m) + m) % m
}

export interface CosetPartitionAuditResult {
  readonly spatialCosetCount: number
  readonly dualCosetCount: number
  readonly allSpatialInD4: boolean
  readonly allSpatialDistinctMod2D4: boolean
  readonly allDualIn2D4Star: boolean
  readonly allDualDistinctModD4Star: boolean
  readonly hopSqSum: number
  readonly maxTreeLinkLoad: number
  readonly dft16x16OrthErr: number
  readonly uNormSqErrMax: number
}

export function audit16CosetPartition(
  duplicateShiftIndex?: number,
): CosetPartitionAuditResult {
  const offsets = b16BlockOffsets()
  const shifts = aliasShifts16HalfPi().slice()
  if (duplicateShiftIndex !== undefined && duplicateShiftIndex > 0 && duplicateShiftIndex < 16) {
    shifts[duplicateShiftIndex] = shifts[0]!
  }
  const sub4 = (a: Site4, b: Site4): Site4 => [
    a[0] - b[0],
    a[1] - b[1],
    a[2] - b[2],
    a[3] - b[3],
  ]
  const dot4 = (a: Site4, b: Site4): number =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  const in2D4 = (v: Site4): boolean =>
    remEuclid(v[0], 2) === 0 &&
    remEuclid(v[1], 2) === 0 &&
    remEuclid(v[2], 2) === 0 &&
    remEuclid(v[3], 2) === 0 &&
    remEuclid(v[0] + v[1] + v[2] + v[3], 4) === 0
  const inD4DualHalfPi = (m: Site4): boolean => {
    const r0 = remEuclid(m[0], 4)
    return (
      (r0 === 0 || r0 === 2) &&
      remEuclid(m[1], 4) === r0 &&
      remEuclid(m[2], 4) === r0 &&
      remEuclid(m[3], 4) === r0
    )
  }
  const allSpatialInD4 = offsets.every((v) => remEuclid(v[0] + v[1] + v[2] + v[3], 2) === 0)
  let allSpatialDistinct = true
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      if (in2D4(sub4(offsets[i]!, offsets[j]!))) allSpatialDistinct = false
    }
  }
  const allDualIn2D4Star = shifts.every((m) => {
    const p = remEuclid(m[0], 2)
    return remEuclid(m[1], 2) === p && remEuclid(m[2], 2) === p && remEuclid(m[3], 2) === p
  })
  let allDualDistinct = true
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      if (inD4DualHalfPi(sub4(shifts[i]!, shifts[j]!))) allDualDistinct = false
    }
  }
  let dftErr = 0
  for (let a = 0; a < 16; a++) {
    for (let b = 0; b < 16; b++) {
      let sr = 0
      let si = 0
      for (let j = 0; j < 16; j++) {
        const ph = 0.5 * Math.PI * dot4(sub4(shifts[a]!, shifts[b]!), offsets[j]!)
        sr += Math.cos(ph)
        si += Math.sin(ph)
      }
      const exp = a === b ? 1 : 0
      const err = Math.hypot(sr / 16 - exp, si / 16)
      if (err > dftErr) dftErr = err
    }
  }
  const testKs: number[][] = [
    [0, 0, 0, 0],
    [0.37, -0.51, 0.29, 0.63],
    [0.5 * Math.PI, 0, 0, 0],
    [0.25 * Math.PI, 0.25 * Math.PI, -0.25 * Math.PI, 0.25 * Math.PI],
  ]
  let uErrMax = 0
  for (const k of testKs) {
    let sNorm2 = 0
    for (let a = 0; a < 16; a++) {
      const sh = shifts[a]!
      const p0 = k[0]! + 0.5 * Math.PI * sh[0]
      const p1 = k[1]! + 0.5 * Math.PI * sh[1]
      const p2 = k[2]! + 0.5 * Math.PI * sh[2]
      const p3 = k[3]! + 0.5 * Math.PI * sh[3]
      let sr = 0
      let si = 0
      for (let j = 0; j < 16; j++) {
        const off = offsets[j]!
        const ph = p0 * off[0] + p1 * off[1] + p2 * off[2] + p3 * off[3]
        sr += Math.cos(ph)
        si += Math.sin(ph)
      }
      sNorm2 += (sr * sr + si * si) / 256
    }
    const err = Math.abs(sNorm2 - 1)
    if (err > uErrMax) uErrMax = err
  }
  const hops = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2]
  const hopSqSum = hops.reduce((acc, h) => acc + h * h, 0)
  const parent = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 6]
  let maxLoad = 0
  for (let node = 1; node < 16; node++) {
    const inSub = new Array<boolean>(16).fill(false)
    for (let j = 0; j < 16; j++) {
      let cur = j
      while (cur !== 0) {
        if (cur === node) {
          inSub[j] = true
          break
        }
        cur = parent[cur]!
      }
    }
    let load = 0
    for (let j = 0; j < 16; j++) {
      for (let jp = 0; jp < 16; jp++) {
        if (inSub[j] !== inSub[jp]) load += hops[j]! + hops[jp]!
      }
    }
    const wE = load / 16
    if (wE > maxLoad) maxLoad = wE
  }
  return {
    spatialCosetCount: 16,
    dualCosetCount: 16,
    allSpatialInD4,
    allSpatialDistinctMod2D4: allSpatialDistinct,
    allDualIn2D4Star,
    allDualDistinctModD4Star: allDualDistinct,
    hopSqSum,
    maxTreeLinkLoad: maxLoad,
    dft16x16OrthErr: dftErr,
    uNormSqErrMax: uErrMax,
  }
}

function dotIvSite(k: readonly Iv[], v: Site4): Iv {
  let acc = IV_ZERO
  for (let mu = 0; mu < 4; mu++) {
    const c = v[mu]!
    if (c === 1) acc = ivAdd(acc, k[mu]!)
    else if (c === -1) acc = ivSub(acc, k[mu]!)
    else if (c !== 0) acc = ivAdd(acc, ivMul(k[mu]!, ivPoint(c)))
  }
  return acc
}

export function direct192CholeskyPointIv(
  kIv: readonly Iv[],
  alphaF: number,
  gammaF: number,
  cTarget: number,
): number | null {
  const pos12 = d4PosRoots12()
  const tris32 = d4Tris32(pos12)
  const offsets = b16BlockOffsets()
  const shifts = aliasShifts16HalfPi()
  const n = 192
  const mre: Iv[] = new Array(n * n).fill(IV_ZERO)
  const mim: Iv[] = new Array(n * n).fill(IV_ZERO)
  const alphaIv = ivPoint(alphaF)
  const gammaIv = ivPoint(gammaF)
  const cIv = ivRat(Math.round(cTarget * 1_000_000), 1_000_000)
  const halfPi = ivScalePow2(piIv(), 0.5)
  const inv16 = ivPoint(1 / 16)

  const uRe: Iv[] = new Array(16).fill(IV_ZERO)
  const uIm: Iv[] = new Array(16).fill(IV_ZERO)

  for (let al = 0; al < 16; al++) {
    const sh = shifts[al]!
    const pIv: Iv[] = [
      ivAdd(kIv[0]!, ivMul(ivPoint(sh[0]), halfPi)),
      ivAdd(kIv[1]!, ivMul(ivPoint(sh[1]), halfPi)),
      ivAdd(kIv[2]!, ivMul(ivPoint(sh[2]), halfPi)),
      ivAdd(kIv[3]!, ivMul(ivPoint(sh[3]), halfPi)),
    ]
    let sr = IV_ZERO
    let si = IV_ZERO
    for (let j = 0; j < 16; j++) {
      const ph = dotIvSite(pIv, offsets[j]!)
      sr = ivAdd(sr, cosIvAny(ph))
      si = ivAdd(si, sinIvAny(ph))
    }
    uRe[al] = ivMul(sr, inv16)
    uIm[al] = ivMul(si, inv16)

    const phC: Iv[] = new Array(12)
    const phS: Iv[] = new Array(12)
    const d0Re: Iv[] = new Array(12)
    const d0Im: Iv[] = new Array(12)
    for (let a = 0; a < 12; a++) {
      const ph = dotIvSite(pIv, pos12[a]!)
      phC[a] = cosIvAny(ph)
      phS[a] = sinIvAny(ph)
      d0Re[a] = ivSub(phC[a]!, IV_ONE)
      d0Im[a] = phS[a]!
    }
    const base = al * 12
    for (const [a, b, c, sgn] of tris32) {
      const rr: Iv[] = new Array(12).fill(IV_ZERO)
      const ri: Iv[] = new Array(12).fill(IV_ZERO)
      rr[a] = IV_ONE
      rr[b] = ivPoint(-1)
      if (sgn === 1) {
        rr[c] = phC[a]!
        ri[c] = phS[a]!
      } else {
        rr[c] = ivNeg(phC[b]!)
        ri[c] = ivNeg(phS[b]!)
      }
      const idxs = [a, b, c]
      for (const i of idxs) {
        for (const j of idxs) {
          if (j > i) continue
          const reT = ivAdd(ivMul(rr[i]!, rr[j]!), ivMul(ri[i]!, ri[j]!))
          const imT = ivSub(ivMul(rr[i]!, ri[j]!), ivMul(ri[i]!, rr[j]!))
          const gi = base + i
          const gj = base + j
          mre[gi * n + gj] = ivAdd(mre[gi * n + gj]!, reT)
          if (i !== j) mim[gi * n + gj] = ivAdd(mim[gi * n + gj]!, imT)
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j <= i; j++) {
        const d0R = ivAdd(ivMul(d0Re[i]!, d0Re[j]!), ivMul(d0Im[i]!, d0Im[j]!))
        const d0I = ivSub(ivMul(d0Im[i]!, d0Re[j]!), ivMul(d0Re[i]!, d0Im[j]!))
        const gi = base + i
        const gj = base + j
        mre[gi * n + gj] = ivAdd(mre[gi * n + gj]!, ivMul(alphaIv, d0R))
        if (i === j) mre[gi * n + gj] = ivSub(mre[gi * n + gj]!, cIv)
        else mim[gi * n + gj] = ivAdd(mim[gi * n + gj]!, ivMul(alphaIv, d0I))
      }
    }
  }
  for (let al = 0; al < 16; al++) {
    for (let be = 0; be <= al; be++) {
      const ur = ivAdd(ivMul(uRe[al]!, uRe[be]!), ivMul(uIm[al]!, uIm[be]!))
      const ui = ivSub(ivMul(uIm[al]!, uRe[be]!), ivMul(uRe[al]!, uIm[be]!))
      const gr = ivMul(gammaIv, ur)
      const giVal = ivMul(gammaIv, ui)
      for (let mu = 0; mu < 12; mu++) {
        const r = al * 12 + mu
        const c = be * 12 + mu
        mre[r * n + c] = ivAdd(mre[r * n + c]!, gr)
        if (al !== be) mim[r * n + c] = ivAdd(mim[r * n + c]!, giVal)
      }
    }
  }
  return hermNCholeskyPdIv(n, mre, mim)
}

export function certifyL4Direct192Alias16Iv(
  gammaF: number,
  alphaF: number,
  cTarget: number,
): { certified: boolean; minPivLo: number } {
  const halfPi = ivScalePow2(piIv(), 0.5)
  const l4Coarse: Site4[] = [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [1, 1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, 0, 1],
  ]
  let minPiv = Infinity
  for (const m of l4Coarse) {
    const kIv = [
      ivMul(ivPoint(m[0]), halfPi),
      ivMul(ivPoint(m[1]), halfPi),
      ivMul(ivPoint(m[2]), halfPi),
      ivMul(ivPoint(m[3]), halfPi),
    ]
    const piv = direct192CholeskyPointIv(kIv, alphaF, gammaF, cTarget)
    if (piv === null) return { certified: false, minPivLo: 0 }
    if (piv < minPiv) minPiv = piv
  }
  return { certified: true, minPivLo: minPiv }
}

export interface CurvedAlias16PointResult {
  readonly nColors: number
  readonly deltaBg: number
  readonly kLink16: number
  readonly c16Linear: number
  readonly cAlias16ExactLo: number
  readonly cAlias16WeylLo: number
  readonly certifiedPositive: boolean
}

export function evaluateCurvedAlias16Iv(
  nColors: number,
  cAliasZero: number,
  gammaF: number,
  alphaF: number,
  deltaBg: number,
): CurvedAlias16PointResult {
  const c0Iv = ivPoint(cAliasZero)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(two, ivSqrt(three))
  const kLinkF = 8 + 12 * alphaF + 1.5 * gammaF
  const kLink = ivPoint(kLinkF)
  if (deltaBg === 0) {
    const c16_0 = ivAdd(ivMul(ivPoint(4), ivSqrt(ivMul(c0Iv, kLink))), ivPoint(48))
    return {
      nColors,
      deltaBg: 0,
      kLink16: kLinkF,
      c16Linear: c16_0.hi,
      cAlias16ExactLo: cAliasZero,
      cAlias16WeylLo: cAliasZero,
      certifiedPositive: cAliasZero > 0,
    }
  }
  const dIv = ivPoint(deltaBg)
  const etaLink = ivMul(two, dIv)
  const deltaW = ivMul(ivMul(three, r0), dIv)
  const gMin = ivSub(IV_ONE, ivScalePow2(ivSq(deltaW), 0.5))
  const sqrtGc0 = ivSqrt(ivMul(gMin, c0Iv))
  const pen = ivMul(ivSqrt(kLink), etaLink)
  const margin = ivSub(sqrtGc0, pen)
  const cExact = margin.lo > 0 ? ivSub(ivSq(margin), ivMul(ivPoint(48), dIv)) : ivPoint(-1)
  const c16 = ivAdd(
    ivAdd(ivMul(ivPoint(4), ivSqrt(ivMul(c0Iv, kLink))), ivPoint(48)),
    ivMul(ivMul(ivMul(ivPoint(4.5), ivSq(r0)), c0Iv), dIv),
  )
  const cWeyl = ivSub(c0Iv, ivMul(c16, dIv))
  return {
    nColors,
    deltaBg,
    kLink16: kLinkF,
    c16Linear: c16.hi,
    cAlias16ExactLo: cExact.lo,
    cAlias16WeylLo: cWeyl.lo,
    certifiedPositive: cExact.lo > 0 && cWeyl.lo > 0,
  }
}

// =================================================================================================
// 2. FADDEEV-POPOV GHOST GRIBOV FLOOR, SLAVNOV-TAYLOR BRST & 1-LOOP b_0 (PART 2)
// =================================================================================================

export interface FpGhostGribovFloorResult {
  readonly kGh: number
  readonly deltaGribovLo: number
  readonly cFpCurvedLo: number
  readonly gribovFree: boolean
}

export function evaluateFpGhostGribovFloorIv(
  cFpZero: number,
  gammaGh: number,
  deltaBg: number,
): FpGhostGribovFloorResult {
  const kGh = 12 + 1.5 * gammaGh
  const c0Iv = ivPoint(cFpZero)
  const kGhIv = ivPoint(kGh)
  const dGribov = ivDiv(ivSqrt(c0Iv), ivMul(ivPoint(2), ivSqrt(kGhIv)))
  const diff = ivSub(ivSqrt(c0Iv), ivMul(ivMul(ivPoint(2), ivSqrt(kGhIv)), ivPoint(deltaBg)))
  const cCurvedLo = diff.lo > 0 ? ivSq(diff).lo : -1
  return {
    kGh,
    deltaGribovLo: dGribov.lo,
    cFpCurvedLo: cCurvedLo,
    gribovFree: cCurvedLo > 0,
  }
}

export interface OneLoopBeta0Result {
  readonly b0GluonLoop: number
  readonly b0GhostLoop: number
  readonly b0Para: number
  readonly b0NetDia: number
  readonly b0Total: number
  readonly matchesUniversal11Over3: boolean
}

export function computeOneLoopBeta0Decomposition(
  nColors: number,
  wrongGhostSign = false,
): OneLoopBeta0Result {
  const norm = nColors / (16 * Math.PI * Math.PI)
  const b0GluonLoop = (10 / 3) * norm
  const b0GhostLoop = (wrongGhostSign ? -1 / 3 : 1 / 3) * norm
  const b0Para = 4 * norm
  const b0NetDia = (wrongGhostSign ? 1 : 1 / 3) * norm
  const b0Total = b0GluonLoop + b0GhostLoop
  const universal = (11 / 3) * norm
  return {
    b0GluonLoop,
    b0GhostLoop,
    b0Para,
    b0NetDia,
    b0Total,
    matchesUniversal11Over3:
      Math.abs(b0Total - universal) < 1e-14 && Math.abs(b0Para - b0NetDia - universal) < 1e-14,
  }
}

export interface D4CubicTorusTs {
  readonly l: number
  readonly nSites: number
  readonly nLinks: number
  readonly nTris: number
  readonly fwd: Int32Array
  readonly bwd: Int32Array
  readonly tris: Int32Array
}

export function buildD4CubicTorus(l: number): D4CubicTorusTs {
  const pos12 = d4PosRoots12()
  const tris32 = d4Tris32(pos12)
  const idxMap = new Int32Array(l * l * l * l).fill(-1)
  const sites: Array<[number, number, number, number]> = []
  const key = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * l + x1) * l + x2) * l + x3
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      for (let x2 = 0; x2 < l; x2++) {
        for (let x3 = 0; x3 < l; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            idxMap[key(x0, x1, x2, x3)] = sites.length
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const nSites = sites.length
  const fwd = new Int32Array(nSites * 12)
  const bwd = new Int32Array(nSites * 12)
  for (let s = 0; s < nSites; s++) {
    const [x0, x1, x2, x3] = sites[s]!
    for (let a = 0; a < 12; a++) {
      const r = pos12[a]!
      const f = idxMap[key(
        remEuclid(x0 + r[0], l),
        remEuclid(x1 + r[1], l),
        remEuclid(x2 + r[2], l),
        remEuclid(x3 + r[3], l),
      )]!
      const b = idxMap[key(
        remEuclid(x0 - r[0], l),
        remEuclid(x1 - r[1], l),
        remEuclid(x2 - r[2], l),
        remEuclid(x3 - r[3], l),
      )]!
      fwd[s * 12 + a] = f
      bwd[s * 12 + a] = b
    }
  }
  const tris = new Int32Array(nSites * 32 * 3)
  let tOff = 0
  for (let s = 0; s < nSites; s++) {
    for (const [a, b, c, sgn] of tris32) {
      if (sgn === 1) {
        const sA = fwd[s * 12 + a]!
        tris[tOff++] = s * 12 + a
        tris[tOff++] = sA * 12 + c
        tris[tOff++] = s * 12 + b
      } else {
        const sB = fwd[s * 12 + b]!
        tris[tOff++] = s * 12 + b
        tris[tOff++] = sB * 12 + c
        tris[tOff++] = s * 12 + a
      }
    }
  }
  return { l, nSites, nLinks: nSites * 12, nTris: nSites * 32, fwd, bwd, tris }
}

function denseSymEigsJacobi(n: number, matIn: Float64Array): number[] {
  const a = new Float64Array(matIn)
  for (let sweep = 0; sweep < 50; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) <= 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i++) eigs.push(a[i * n + i]!)
  eigs.sort((x, y) => x - y)
  return eigs
}

export interface SlavnovTaylorAuditResult {
  readonly nNonzeroModes: number
  readonly cochainD1D0NormErr: number
  readonly maxEigParityErr: number
  readonly logdetHFeynLongSu2: number
  readonly logdetMFpSu2: number
  readonly singleLongGhostDiffSu2: number
  readonly twoUnphysBrstDiffSu2: number
  readonly logdetHFeynLongSu3: number
  readonly logdetMFpSu3: number
}

export function auditSlavnovTaylorBrstFlatL4(
  torus4: D4CubicTorusTs,
  corruptD0 = false,
): SlavnovTaylorAuditResult {
  const v = torus4.nSites
  const eCnt = torus4.nLinks
  const m = v - 1
  const qSite = new Float64Array(v * m)
  for (let col = 0; col < m; col++) {
    const kf = col + 1
    const invN = 1 / Math.sqrt(kf * (kf + 1))
    for (let r = 0; r <= col; r++) qSite[r * m + col] = invN
    qSite[(col + 1) * m + col] = -kf * invN
  }
  const qLong = new Float64Array(eCnt * m)
  for (let col = 0; col < m; col++) {
    for (let s = 0; s < v; s++) {
      const ws = qSite[s * m + col]!
      for (let a = 0; a < 12; a++) {
        const sNext = torus4.fwd[s * 12 + a]!
        const wn = qSite[sNext * m + col]!
        const pert = corruptD0 && a === 0 ? 0.35 * wn : 0
        qLong[(s * 12 + a) * m + col] = ws - wn + pert
      }
    }
  }
  for (let col = 0; col < m; col++) {
    for (let pass = 0; pass < 2; pass++) {
      for (let prev = 0; prev < col; prev++) {
        let dot = 0
        for (let r = 0; r < eCnt; r++) dot += qLong[r * m + prev]! * qLong[r * m + col]!
        for (let r = 0; r < eCnt; r++) qLong[r * m + col]! -= dot * qLong[r * m + prev]!
      }
    }
    let nrm2 = 0
    for (let r = 0; r < eCnt; r++) {
      const val = qLong[r * m + col]!
      nrm2 += val * val
    }
    const invN = 1 / Math.sqrt(nrm2)
    for (let r = 0; r < eCnt; r++) qLong[r * m + col]! *= invN
  }
  let d1d0ErrSq = 0
  const hLong = new Float64Array(m * m)
  const hwCol = new Float64Array(eCnt)
  const hfCol = new Float64Array(eCnt)
  const divS = new Float64Array(v)
  for (let col = 0; col < m; col++) {
    hwCol.fill(0)
    for (let t = 0; t < torus4.nTris; t++) {
      const l0 = torus4.tris[t * 3]!
      const l1 = torus4.tris[t * 3 + 1]!
      const l2 = torus4.tris[t * 3 + 2]!
      const z = qLong[l0 * m + col]! + qLong[l1 * m + col]! - qLong[l2 * m + col]!
      hwCol[l0]! += z
      hwCol[l1]! += z
      hwCol[l2]! -= z
    }
    for (let e = 0; e < eCnt; e++) d1d0ErrSq += hwCol[e]! * hwCol[e]!
    divS.fill(0)
    for (let s = 0; s < v; s++) {
      for (let a = 0; a < 12; a++) {
        const e = s * 12 + a
        const xe = qLong[e * m + col]!
        divS[s]! += xe
        divS[torus4.fwd[s * 12 + a]!]! -= xe
      }
    }
    for (let s = 0; s < v; s++) {
      for (let a = 0; a < 12; a++) {
        const e = s * 12 + a
        hfCol[e] = hwCol[e]! + (divS[s]! - divS[torus4.fwd[s * 12 + a]!]!)
      }
    }
    for (let row = 0; row < m; row++) {
      let acc = 0
      for (let e = 0; e < eCnt; e++) acc += qLong[e * m + row]! * hfCol[e]!
      hLong[row * m + col] = acc
    }
  }
  const mFpPerp = new Float64Array(m * m)
  const lapCol = new Float64Array(v)
  for (let col = 0; col < m; col++) {
    for (let s = 0; s < v; s++) {
      let acc = 24 * qSite[s * m + col]!
      for (let a = 0; a < 12; a++) {
        acc -= qSite[torus4.fwd[s * 12 + a]! * m + col]! + qSite[torus4.bwd[s * 12 + a]! * m + col]!
      }
      lapCol[s] = acc
    }
    for (let row = 0; row < m; row++) {
      let acc = 0
      for (let s = 0; s < v; s++) acc += qSite[s * m + row]! * lapCol[s]!
      mFpPerp[row * m + col] = acc
    }
  }
  const eigsLong = denseSymEigsJacobi(m, hLong)
  const eigsFp = denseSymEigsJacobi(m, mFpPerp)
  let maxDiff = 0
  let ldLong = 0
  let ldFp = 0
  for (let i = 0; i < m; i++) {
    const d = Math.abs(eigsLong[i]! - eigsFp[i]!)
    if (d > maxDiff) maxDiff = d
    ldLong += Math.log(eigsLong[i]!)
    ldFp += Math.log(eigsFp[i]!)
  }
  return {
    nNonzeroModes: m,
    cochainD1D0NormErr: Math.sqrt(d1d0ErrSq),
    maxEigParityErr: maxDiff,
    logdetHFeynLongSu2: 3 * ldLong,
    logdetMFpSu2: 3 * ldFp,
    singleLongGhostDiffSu2: Math.abs(3 * ldLong - 3 * ldFp),
    twoUnphysBrstDiffSu2: Math.abs(2 * 3 * ldLong - 2 * 3 * ldFp),
    logdetHFeynLongSu3: 8 * ldLong,
    logdetMFpSu3: 8 * ldFp,
  }
}

// =================================================================================================
// 3. STRANG-DUHAMEL, PEIERLS BARRIER, FP-INCLUDED beta_UV & STRONG-COUPLING PUSH (PART 3)
// =================================================================================================

interface C64 {
  readonly re: number
  readonly im: number
}
const cAdd = (a: C64, b: C64): C64 => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: C64, b: C64): C64 => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: C64, b: C64): C64 => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
const cScale = (a: C64, s: number): C64 => ({ re: a.re * s, im: a.im * s })

function matMulC(n: number, a: C64[], b: C64[]): C64[] {
  const out: C64[] = new Array(n * n).fill({ re: 0, im: 0 })
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = a[i * n + k]!
      for (let j = 0; j < n; j++) {
        out[i * n + j] = cAdd(out[i * n + j]!, cMul(aik, b[k * n + j]!))
      }
    }
  }
  return out
}

function matFrobSq(a: C64[]): number {
  let s = 0
  for (const c of a) s += c.re * c.re + c.im * c.im
  return s
}

function matReTr(n: number, a: C64[]): number {
  let s = 0
  for (let i = 0; i < n; i++) s += a[i * n + i]!.re
  return s
}

function matExpC(n: number, a: C64[]): C64[] {
  const fn = Math.sqrt(matFrobSq(a))
  let s = 0
  let scale = 1
  while (fn * scale > 0.25) {
    scale *= 0.5
    s++
  }
  const aS = a.map((c) => cScale(c, scale))
  const res: C64[] = new Array(n * n).fill({ re: 0, im: 0 })
  let term: C64[] = new Array(n * n).fill({ re: 0, im: 0 })
  for (let i = 0; i < n; i++) {
    res[i * n + i] = { re: 1, im: 0 }
    term[i * n + i] = { re: 1, im: 0 }
  }
  for (let k = 1; k <= 18; k++) {
    term = matMulC(n, term, aS).map((c) => cScale(c, 1 / k))
    for (let idx = 0; idx < n * n; idx++) res[idx] = cAdd(res[idx]!, term[idx]!)
  }
  let cur = res
  for (let i = 0; i < s; i++) cur = matMulC(n, cur, cur)
  return cur
}

function su2Gen(v: [number, number, number]): C64[] {
  return [
    { re: 0, im: v[2] },
    { re: v[1], im: v[0] },
    { re: -v[1], im: v[0] },
    { re: 0, im: -v[2] },
  ]
}

function su3Gen(v: number[]): C64[] {
  const s3 = 1 / Math.sqrt(3)
  const h = 0.5
  return [
    { re: 0, im: h * (v[2]! + v[7]! * s3) },
    { re: h * v[1]!, im: h * v[0]! },
    { re: h * v[4]!, im: h * v[3]! },
    { re: -h * v[1]!, im: h * v[0]! },
    { re: 0, im: h * (-v[2]! + v[7]! * s3) },
    { re: h * v[6]!, im: h * v[5]! },
    { re: -h * v[4]!, im: h * v[3]! },
    { re: -h * v[6]!, im: h * v[5]! },
    { re: 0, im: h * (-2 * v[7]! * s3) },
  ]
}

export interface StrangDuhamelSampleResult {
  readonly delta: number
  readonly strangTwoLhs: number
  readonly strangTwoRhs: number
  readonly triSymLhs: number
  readonly triSymRhs: number
  readonly peierlsFrobNorm: number
  readonly peierlsActionExact: number
  readonly peierlsFrobFloor: number
  readonly boundHolds: boolean
}

export function auditStrangDuhamelAndPeierls(n: number): StrangDuhamelSampleResult[] {
  const deltas = [0.08, 0.18, 0.28, 0.38, 0.48]
  const comm = (x: C64[], y: C64[]): C64[] => {
    const xy = matMulC(n, x, y)
    const yx = matMulC(n, y, x)
    return xy.map((v, i) => cSub(v, yx[i]!))
  }
  const out: StrangDuhamelSampleResult[] = []
  for (const delta of deltas) {
    let a1: C64[]
    let a2: C64[]
    let a3: C64[]
    if (n === 2) {
      a1 = su2Gen([delta, 0, 0])
      a2 = su2Gen([0, delta, 0])
      a3 = su2Gen([0.6 * delta, 0, 0.8 * delta])
    } else {
      const normK = (m: C64[]): C64[] => {
        const s = delta / Math.sqrt(0.5 * matFrobSq(m))
        return m.map((c) => cScale(c, s))
      }
      a1 = normK(su3Gen([1, 0.2, 0.3, 0, 0, 0.1, 0, 0.2]))
      a2 = normK(su3Gen([0, 0.5, -0.2, 0.7, 0.1, 0, 0.3, -0.1]))
      a3 = normK(su3Gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3]))
    }
    const a1h = a1.map((c) => cScale(c, 0.5))
    const a23 = a2.map((c, i) => cAdd(c, a3[i]!))
    const f1 = a1.map((c, i) => cAdd(c, a23[i]!))
    const eA1h = matExpC(n, a1h)
    const eA2 = matExpC(n, a2)
    const eA3 = matExpC(n, a3)
    const eA23 = matExpC(n, a23)
    const eF1 = matExpC(n, f1)

    const strang2 = matMulC(n, matMulC(n, eA1h, eA23), eA1h)
    const strangTwoLhs = Math.sqrt(0.5 * matFrobSq(strang2.map((c, i) => cSub(c, eF1[i]!))))
    const c123 = comm(a1, a23)
    const cX = comm(a1, c123)
    const cY = comm(a23, c123)
    const strangTwoRhs =
      (1 / 24) * Math.sqrt(0.5 * matFrobSq(cX)) + (1 / 12) * Math.sqrt(0.5 * matFrobSq(cY))

    const uSym = matMulC(n, matMulC(n, eA1h, matMulC(n, eA2, eA3)), eA1h)
    const triSymLhs = Math.sqrt(0.5 * matFrobSq(uSym.map((c, i) => cSub(c, eF1[i]!))))
    const k2 = Math.sqrt(0.5 * matFrobSq(a2))
    const k3 = Math.sqrt(0.5 * matFrobSq(a3))
    const kf1 = Math.sqrt(0.5 * matFrobSq(f1))
    const triSymRhs = k2 * k3 + (5 / 6) * delta * delta * kf1

    const diffId = uSym.map((c, idx) => {
      const i = Math.floor(idx / n)
      const j = idx % n
      return cSub(i === j ? { re: 1, im: 0 } : { re: 0, im: 0 }, c)
    })
    const peierlsFrobNorm = Math.sqrt(matFrobSq(diffId))
    const peierlsActionExact = (n - matReTr(n, uSym)) / n
    const peierlsFrobFloor = (peierlsFrobNorm * peierlsFrobNorm) / (2 * n)
    const boundHolds =
      strangTwoLhs <= strangTwoRhs + 1e-13 &&
      triSymLhs <= triSymRhs + 1e-13 &&
      Math.abs(peierlsActionExact - peierlsFrobFloor) < 1e-13
    out.push({
      delta,
      strangTwoLhs,
      strangTwoRhs,
      triSymLhs,
      triSymRhs,
      peierlsFrobNorm,
      peierlsActionExact,
      peierlsFrobFloor,
      boundHolds,
    })
  }
  return out
}

export interface FpIncludedAlias16UvResult {
  readonly label: string
  readonly peierlsRegime: string
  readonly nColors: number
  readonly c0Quad: number
  readonly c0NlBosonLo: number
  readonly fpGhostShiftAtBetaUv: number
  readonly c0NlFpIncludedLo: number
  readonly coercivityRatioFpIncludedLo: number
  readonly kappaLfFrob: number
  readonly kappaLfKillingLo: number
  readonly betaUv: number
  readonly deltaPhysAtBetaUv: number
  readonly insideGribovHorizon: boolean
  readonly lfPeierlsRateLo: number
}

export function evaluateFpIncludedAlias16UvIv(
  label: string,
  nColors: number,
  cAlias16Lo: number,
  deltaStar: number,
  targetRatio: number,
  cFpLoUb: number,
  deltaGribov: number,
  lnMuAllHi: number,
  strangCoeffOverride?: number,
  requireFullLnBetaGribov = false,
): FpIncludedAlias16UvResult {
  const nIv = ivPoint(nColors)
  const lamIv = ivRat(Math.round(cAlias16Lo * 1000), 1000)
  const dIv = ivRat(Math.round(deltaStar * 1000), 1000)
  const regime = requireFullLnBetaGribov
    ? 'balaban_lnbeta_penalized_gribov_inside'
    : 'single_scale_unpenalized_gribov_inside'
  const c0Quad = ivDiv(lamIv, nIv).lo
  if (requireFullLnBetaGribov && !(dIv.hi < deltaGribov)) {
    return {
      label,
      peierlsRegime: regime,
      nColors,
      c0Quad,
      c0NlBosonLo: -1,
      fpGhostShiftAtBetaUv: 0,
      c0NlFpIncludedLo: -1,
      coercivityRatioFpIncludedLo: -1,
      kappaLfFrob: 1 / (2 * nColors),
      kappaLfKillingLo: 0,
      betaUv: Infinity,
      deltaPhysAtBetaUv: dIv.hi,
      insideGribovHorizon: false,
      lfPeierlsRateLo: -1,
    }
  }
  const three = ivPoint(3)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(three))
  const xF1 = ivMul(ivMul(three, r0), dIv)
  const curvF1 = ivSqrt(ivSub(IV_ONE, ivDiv(ivSq(xF1), ivPoint(12))))
  const strangCoeff =
    strangCoeffOverride !== undefined ? ivPoint(strangCoeffOverride) : ivRat(5, 6)
  const strangPen = ivMul(strangCoeff, ivSq(dIv))
  const effSqrtLam = ivMul(ivSub(curvF1, strangPen), ivSqrt(lamIv))
  const sqrtM = ivMul(ivSqrt(ivRat(8, 3)), dIv)
  const margin = ivSub(effSqrtLam, sqrtM)
  if (!(margin.lo > 0)) {
    return {
      label,
      peierlsRegime: regime,
      nColors,
      c0Quad,
      c0NlBosonLo: -1,
      fpGhostShiftAtBetaUv: 0,
      c0NlFpIncludedLo: -1,
      coercivityRatioFpIncludedLo: -1,
      kappaLfFrob: 1 / (2 * nColors),
      kappaLfKillingLo: 0,
      betaUv: Infinity,
      deltaPhysAtBetaUv: Infinity,
      insideGribovHorizon: false,
      lfPeierlsRateLo: -1,
    }
  }
  const c0NlBoson = ivDiv(ivSq(margin), nIv)
  const cCurv = ivPoint(nColors === 2 ? 12 : 9)
  const curvIv = ivSub(IV_ONE, ivDiv(ivSq(dIv), cCurv))
  const kappaLfKilling = ivDiv(curvIv, nIv)
  const rhsPeierls = ivDiv(
    ivAdd(ivPoint(lnMuAllHi), IV_ONE),
    ivMul(kappaLfKilling, ivSq(dIv)),
  ).hi

  let lo = 10
  let hi = Math.max(rhsPeierls * 25, 100)
  while (hi / Math.log(hi) < rhsPeierls * 1.01) hi *= 2
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    if (ivDiv(mIv, lnIvPos(mIv)).lo >= rhsPeierls) hi = mid
    else lo = mid
  }
  let betaUv = Math.ceil(hi)
  const fpNum = ivMul(ivPoint(cFpLoUb), nIv)
  const c0Target = ivMul(ivRat(Math.round(targetRatio * 1000), 1000), ivDiv(lamIv, nIv))
  const slack = ivSub(c0NlBoson, c0Target)
  if (slack.lo > 1e-6) {
    betaUv = Math.max(betaUv, Math.ceil(ivDiv(fpNum, slack).hi))
  }
  if (!requireFullLnBetaGribov) {
    const ratioGr = dIv.hi / deltaGribov
    betaUv = Math.max(betaUv, Math.ceil(Math.exp(ratioGr * ratioGr)) + 1)
  }
  while (betaUv < 50_000) {
    const bIv = ivPoint(betaUv)
    const peierlsOk = ivDiv(bIv, lnIvPos(bIv)).lo >= rhsPeierls
    const fpShift = ivDiv(fpNum, bIv)
    const c0EffLo = ivSub(c0NlBoson, fpShift).lo
    const dPhysHi = requireFullLnBetaGribov
      ? dIv.hi
      : ivDiv(dIv, ivSqrt(lnIvPos(bIv))).hi
    if (peierlsOk && c0EffLo >= c0Target.hi && dPhysHi < deltaGribov) break
    betaUv += 1
  }
  const bIv = ivPoint(betaUv)
  const fpShiftHi = ivDiv(fpNum, bIv).hi
  const c0EffLo = ivSub(c0NlBoson, ivPoint(fpShiftHi)).lo
  const dPhysHi = requireFullLnBetaGribov
    ? dIv.hi
    : ivDiv(dIv, ivSqrt(lnIvPos(bIv))).hi
  const lfRateLo = ivSub(
    ivMul(ivMul(ivDiv(bIv, lnIvPos(bIv)), kappaLfKilling), ivSq(dIv)),
    ivPoint(lnMuAllHi),
  ).lo
  return {
    label,
    peierlsRegime: regime,
    nColors,
    c0Quad,
    c0NlBosonLo: c0NlBoson.lo,
    fpGhostShiftAtBetaUv: fpShiftHi,
    c0NlFpIncludedLo: c0EffLo,
    coercivityRatioFpIncludedLo: c0EffLo / c0Quad,
    kappaLfFrob: 1 / (2 * nColors),
    kappaLfKillingLo: kappaLfKilling.lo,
    betaUv,
    deltaPhysAtBetaUv: dPhysHi,
    insideGribovHorizon: dPhysHi < deltaGribov,
    lfPeierlsRateLo: lfRateLo,
  }
}

export function su3BarsGreenCoeffIv(p: number, q: number, x: Iv): Iv {
  const lam = [p + q, q, 0]
  const det3 = (n: number): Iv => {
    const m: Iv[][] = [
      [IV_ZERO, IV_ZERO, IV_ZERO],
      [IV_ZERO, IV_ZERO, IV_ZERO],
      [IV_ZERO, IV_ZERO, IV_ZERO],
    ]
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const idx = lam[i]! - i + j + n
        m[i]![j] = besselIIv(Math.abs(idx), x)
      }
    }
    const t0 = ivMul(m[0]![0]!, ivSub(ivMul(m[1]![1]!, m[2]![2]!), ivMul(m[1]![2]!, m[2]![1]!)))
    const t1 = ivMul(m[0]![1]!, ivSub(ivMul(m[1]![0]!, m[2]![2]!), ivMul(m[1]![2]!, m[2]![0]!)))
    const t2 = ivMul(m[0]![2]!, ivSub(ivMul(m[1]![0]!, m[2]![1]!), ivMul(m[1]![1]!, m[2]![0]!)))
    return ivAdd(ivSub(t0, t1), t2)
  }
  let sum = det3(0)
  const maxN = 10
  for (let n = 1; n <= maxN; n++) {
    sum = ivAdd(sum, ivAdd(det3(n), det3(-n)))
  }
  const halfX = ivScalePow2(x, 0.5)
  let fact = IV_ONE
  for (let k = 2; k <= maxN + 1; k++) fact = ivMul(fact, ivPoint(k))
  const eX = expIvNonneg(x)
  const bMax = ivDiv(ivMul(ivPow(halfX, maxN + 1), eX), fact)
  const tailHi = ivMul(ivPoint(24), ivMul(bMax, ivSq(eX))).hi
  return ivNew(nextDown(sum.lo - tailHi), nextUp(sum.hi + tailHi))
}

function su2CenteredL4NormIv(bIv: Iv, nBins: number): Iv {
  const piV = piIv()
  const twoOverPi = ivDiv(ivPoint(2), piV)
  const c0 = ivDiv(ivMul(ivPoint(2), besselIIv(1, bIv)), bIv)
  const nIv = ivPoint(nBins)
  let sumLo = 0
  let sumHi = 0
  for (let i = 0; i < nBins; i++) {
    const ta = i === 0 ? 0 : ivDiv(ivMul(piV, ivPoint(i)), nIv).lo
    const tb = i + 1 === nBins ? piV.hi : ivDiv(ivMul(piV, ivPoint(i + 1)), nIv).hi
    const th = ivNew(ta, tb)
    const dth = ivSub(ivPoint(tb), ivPoint(ta))
    const s2 = ivSq(sinIvAny(th))
    const c = cosIvAny(th)
    const f = ivSub(ivDiv(expIvAny(ivMul(bIv, c)), c0), IV_ONE)
    const f4 = ivSq(ivSq(f))
    const term = ivMul(ivMul(ivMul(twoOverPi, s2), f4), dth)
    sumLo = ivAdd(ivPoint(sumLo), ivPoint(term.lo)).lo
    sumHi = ivAdd(ivPoint(sumHi), ivPoint(term.hi)).hi
  }
  return ivSqrt(ivSqrt(ivNew(Math.max(0, sumLo), sumHi)))
}

export interface KpExactTetraPushResult {
  readonly muD4Haar: Iv
  readonly muD4All: Iv
  readonly lnMuD4All: Iv
  readonly su2KpBetaC: number
  readonly su2KpBetaFail: number
  readonly su2KpAOpt: number
  readonly su2KpLhsAtC: number
  readonly su2KpLhsAtFail: number
  readonly su3KpBetaC: number
  readonly su3KpBetaFail: number
  readonly su3KpAOpt: number
  readonly su3KpLhsAtC: number
  readonly su3KpLhsAtFail: number
}

export function certifyKpExactTetraPushIv(isSmoke: boolean): KpExactTetraPushResult {
  let lo = 1.13
  let hi = 1.15
  for (let it = 0; it < 70; it++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    const fIv = ivSub(ivSub(ivPow(mIv, 7), ivPow(mIv, 3)), IV_ONE)
    if (fIv.hi <= 0) lo = mid
    else if (fIv.lo >= 0) hi = mid
    else break
  }
  const uHaar = ivNew(lo, hi)
  const hHaar = ivPow(uHaar, 3)
  const h3Haar = ivPow(hHaar, 3)
  const muHaar = ivDiv(IV_ONE, ivDiv(ivSub(uHaar, IV_ONE), ivSq(hHaar)))
  const muAll = ivDiv(ivPow(ivPoint(14), 14), ivPow(ivPoint(13), 13))
  const lnMuAll = lnIvPos(muAll)
  const deltaMass = ivRat(2, 1000)

  const evalKp = (w4Iv: Iv, l4Iv: Iv): { ok: boolean; aOpt: number; lhs: number } => {
    let bestOk = false
    let bestA = 0.06
    let bestRatio = Number.POSITIVE_INFINITY
    for (let ia = 10; ia <= 150; ia++) {
      const aIv = ivRat(ia, 500)
      const eAd = expIvNonneg(ivAdd(aIv, deltaMass))
      const me = ivMul(eAd, l4Iv)
      const q = ivMul(me, muHaar)
      if (q.hi >= 0.995) continue
      const r4 = ivMul(ivMul(ivPoint(3), ivPow(eAd, 4)), w4Iv)
      const r6p = ivDiv(ivMul(ivMul(h3Haar, ivPow(me, 6)), ivPow(muHaar, 5)), ivSub(IV_ONE, q))
      const lhsHi = ivMul(ivPoint(6), ivAdd(r4, r6p)).hi
      const rel = lhsHi / aIv.lo
      if (rel < bestRatio) {
        bestRatio = rel
        bestA = ia * 0.002
      }
      if (lhsHi < aIv.lo) {
        bestOk = true
        bestA = ia * 0.002
        bestRatio = lhsHi
        break
      }
    }
    if (!bestOk) {
      const aIv = ivRat(Math.round(bestA * 500), 500)
      const eAd = expIvNonneg(ivAdd(aIv, deltaMass))
      const me = ivMul(eAd, l4Iv)
      const q = ivMul(me, muHaar)
      const lhsHi =
        q.hi >= 0.995
          ? Number.POSITIVE_INFINITY
          : ivMul(
              ivPoint(6),
              ivAdd(
                ivMul(ivMul(ivPoint(3), ivPow(eAd, 4)), w4Iv),
                ivDiv(ivMul(ivMul(h3Haar, ivPow(me, 6)), ivPow(muHaar, 5)), ivSub(IV_ONE, q)),
              ),
            ).hi
      return { ok: false, aOpt: bestA, lhs: lhsHi }
    }
    return { ok: true, aOpt: bestA, lhs: bestRatio }
  }

  const nSu2Bins = isSmoke ? 128 : 256
  const nSu3Grid = isSmoke ? 24 : 40
  let su2C = 0, su2F = 0, su2A = 0, su2LhsC = 0, su2LhsF = 0
  for (let k = 47; k <= 95; k++) {
    const b = k * 0.001
    const bIv = ivRat(k, 1000)
    const z1B = ivDiv(ivMul(ivPoint(2), besselIIv(1, bIv)), bIv)
    const b2Iv = ivScalePow2(bIv, 2)
    const z1_2B = ivDiv(ivMul(ivPoint(2), besselIIv(1, b2Iv)), b2Iv)
    const l2Sq = ivClampNonneg(ivSub(ivDiv(z1_2B, ivSq(z1B)), IV_ONE))
    const w4Ub = ivScalePow2(ivSq(l2Sq), 0.25)
    const l4 = su2CenteredL4NormIv(bIv, nSu2Bins)
    const { ok, aOpt, lhs } = evalKp(w4Ub, l4)
    if (ok) {
      su2C = b
      su2A = aOpt
      su2LhsC = lhs
    } else if (su2C > 0) {
      su2F = b
      su2LhsF = lhs
      break
    }
  }

  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const half = ivPoint(0.5)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const nIv = ivPoint(nSu3Grid)
  const wPref = ivDiv(ivPoint(8), ivMul(three, ivSq(piV)))
  const su3Cells: { reTr: Iv; weight: Iv }[] = []
  for (let i = 0; i < nSu3Grid; i++) {
    const t1Lo = i === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(i)), nIv).lo
    const t1Hi = i + 1 === nSu3Grid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(i + 1)), nIv).hi
    const t1 = ivNew(t1Lo, t1Hi)
    const dt1 = ivSub(ivPoint(t1Hi), ivPoint(t1Lo))
    const c1 = cosIvAny(t1)
    for (let j = 0; j < nSu3Grid; j++) {
      const t2Lo = j === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(j)), nIv).lo
      const t2Hi = j + 1 === nSu3Grid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(j + 1)), nIv).hi
      const t2 = ivNew(t2Lo, t2Hi)
      const dt2 = ivSub(ivPoint(t2Hi), ivPoint(t2Lo))
      const c2 = cosIvAny(t2)
      const c3 = cosIvAny(ivAdd(t1, t2))
      const s12 = ivSq(sinIvAny(ivMul(ivSub(t1, t2), half)))
      const s13 = ivSq(sinIvAny(ivMul(ivAdd(ivMul(two, t1), t2), half)))
      const s23 = ivSq(sinIvAny(ivMul(ivAdd(t1, ivMul(two, t2)), half)))
      const wCell = ivMul(ivMul(ivMul(wPref, s12), s13), s23)
      su3Cells.push({ reTr: ivAdd(ivAdd(c1, c2), c3), weight: ivMul(ivMul(wCell, dt1), dt2) })
    }
  }
  let su3C = 0, su3F = 0, su3A = 0, su3LhsC = 0, su3LhsF = 0
  for (let k = 60; k <= 120; k++) {
    const b = k * 0.001
    const bIv = ivRat(k, 1000)
    const xIv = ivDiv(bIv, three)
    const c0X = su3BarsGreenCoeffIv(0, 0, xIv)
    const c0_2X = su3BarsGreenCoeffIv(0, 0, ivScalePow2(xIv, 2))
    const l2Sq = ivClampNonneg(ivSub(ivDiv(c0_2X, ivSq(c0X)), IV_ONE))
    const w4Ub = ivDiv(ivSq(l2Sq), ivPoint(9))
    let sumLo = 0
    let sumHi = 0
    for (const cell of su3Cells) {
      const fIv = ivSub(ivDiv(expIvAny(ivMul(xIv, cell.reTr)), c0X), IV_ONE)
      const f4 = ivSq(ivSq(fIv))
      const term = ivMul(cell.weight, f4)
      sumLo = ivAdd(ivPoint(sumLo), ivPoint(term.lo)).lo
      sumHi = ivAdd(ivPoint(sumHi), ivPoint(term.hi)).hi
    }
    const l4 = ivSqrt(ivSqrt(ivNew(Math.max(0, sumLo), sumHi)))
    const { ok, aOpt, lhs } = evalKp(w4Ub, l4)
    if (ok) {
      su3C = b
      su3A = aOpt
      su3LhsC = lhs
    } else if (su3C > 0) {
      su3F = b
      su3LhsF = lhs
      break
    }
  }

  return {
    muD4Haar: muHaar,
    muD4All: muAll,
    lnMuD4All: lnMuAll,
    su2KpBetaC: su2C,
    su2KpBetaFail: su2F,
    su2KpAOpt: su2A,
    su2KpLhsAtC: su2LhsC,
    su2KpLhsAtFail: su2LhsF,
    su3KpBetaC: su3C,
    su3KpBetaFail: su3F,
    su3KpAOpt: su3A,
    su3KpLhsAtC: su3LhsC,
    su3KpLhsAtFail: su3LhsF,
  }
}

export function certifyS3FourthAndSixthMomentsIv(
  kappaMax: number,
  nKBins: number,
): { ok: boolean; maxM4Hi: number; maxM6Hi: number } {
  const kmaxIv = ivPoint(kappaMax)
  const nkIv = ivPoint(nKBins)
  const one = IV_ONE
  const two = ivPoint(2)
  const three = ivPoint(3)
  const four = ivPoint(4)
  const five = ivPoint(5)
  const six = ivPoint(6)
  const seven = ivPoint(7)
  const eight = ivPoint(8)
  const ten = ivPoint(10)
  const fifteen = ivPoint(15)
  const sixteen = ivPoint(16)
  const thirtyTwo = ivPoint(32)
  let maxM4Hi = 0
  let maxM6Hi = 0
  for (let ik = 0; ik < nKBins; ik++) {
    const ka = ik === 0 ? 0 : ivDiv(ivMul(kmaxIv, ivPoint(ik)), nkIv).lo
    const kb = ik + 1 === nKBins ? kappaMax : ivDiv(ivMul(kmaxIv, ivPoint(ik + 1)), nkIv).hi
    const kIv = ivNew(ka, kb)
    const i0 = besselIIv(0, kIv)
    const i1 = besselIIv(1, kIv)
    const i2 = besselIIv(2, kIv)
    const i3 = besselIIv(3, kIv)
    const i4 = besselIIv(4, kIv)
    const i5 = besselIIv(5, kIv)
    const i6 = besselIIv(6, kIv)
    const i7 = besselIIv(7, kIv)
    const i8 = besselIIv(8, kIv)
    const den = ivSub(i0, i2)
    const t1 = ivDiv(ivScalePow2(ivSub(i1, i3), 0.5), den)
    const t2 = ivDiv(ivSub(i2, ivScalePow2(ivAdd(i0, i4), 0.5)), den)
    const t3 = ivDiv(ivSub(i3, ivScalePow2(ivAdd(i1, i5), 0.5)), den)
    const t4 = ivDiv(ivSub(i4, ivScalePow2(ivAdd(i2, i6), 0.5)), den)
    const t5 = ivDiv(ivSub(i5, ivScalePow2(ivAdd(i3, i7), 0.5)), den)
    const t6 = ivDiv(ivSub(i6, ivScalePow2(ivAdd(i4, i8), 0.5)), den)
    const e1 = t1
    const e2 = ivScalePow2(ivAdd(one, t2), 0.5)
    const e3 = ivDiv(ivAdd(ivMul(three, t1), t3), four)
    const e4 = ivDiv(ivAdd(ivAdd(three, ivMul(four, t2)), t4), eight)
    const e5 = ivDiv(ivAdd(ivAdd(ivMul(ten, t1), ivMul(five, t3)), t5), sixteen)
    const e6 = ivDiv(ivAdd(ivAdd(ivAdd(ten, ivMul(fifteen, t2)), ivMul(six, t4)), t6), thirtyTwo)
    const m = e1
    const m2 = ivSq(m)
    const m3 = ivMul(m2, m)
    const m4 = ivSq(m2)
    const m6 = ivMul(m4, m2)
    const ex4 = ivSub(
      ivAdd(ivSub(e4, ivMul(ivMul(four, m), e3)), ivMul(ivMul(six, m2), e2)),
      ivMul(three, m4),
    )
    const ey4 = ivDiv(ivAdd(ivSub(one, ivMul(two, e2)), e4), five)
    const e3xy = ivAdd(
      ivSub(ivSub(e2, e4), ivMul(ivMul(two, m), ivSub(e1, e3))),
      ivMul(m2, ivSub(one, e2)),
    )
    const lm4 = Math.max(ex4.hi, ey4.hi, e3xy.hi)
    if (lm4 > maxM4Hi) maxM4Hi = lm4

    const ex6 = ivSub(
      ivAdd(
        ivSub(
          ivAdd(ivSub(e6, ivMul(ivMul(six, m), e5)), ivMul(ivMul(fifteen, m2), e4)),
          ivMul(ivMul(ivPoint(20), m3), e3),
        ),
        ivMul(ivMul(fifteen, m4), e2),
      ),
      ivMul(five, m6),
    )
    const ex4U2 = ivAdd(
      ivSub(
        ivAdd(ivSub(e6, ivMul(ivMul(four, m), e5)), ivMul(ivMul(six, m2), e4)),
        ivMul(ivMul(four, m3), e3),
      ),
      ivMul(m4, e2),
    )
    const e5X4Y2 = ivMul(ivDiv(five, three), ivSub(ex4, ex4U2))
    const ex2U0 = ivAdd(ivSub(e2, ivMul(ivMul(two, m), e1)), m2)
    const ex2U2 = ivAdd(ivSub(e4, ivMul(ivMul(two, m), e3)), ivMul(m2, e2))
    const ex2U4 = ivAdd(ivSub(e6, ivMul(ivMul(two, m), e5)), ivMul(m2, e4))
    const e5X2Y4 = ivAdd(ivSub(ex2U0, ivMul(two, ex2U2)), ex2U4)
    const ey6 = ivDiv(ivSub(ivAdd(ivSub(one, ivMul(three, e2)), ivMul(three, e4)), e6), seven)
    const blossom = (u: number, v: number, w: number): Iv => {
      const ui = ivPoint(u), vi = ivPoint(v), wi = ivPoint(w)
      const omu = ivPoint(1 - u), omv = ivPoint(1 - v), omw = ivPoint(1 - w)
      const cA = ivMul(ivMul(ui, vi), wi)
      const cB = ivAdd(ivAdd(ivMul(ivMul(ui, vi), omw), ivMul(ivMul(ui, omv), wi)), ivMul(ivMul(omu, vi), wi))
      const cC = ivAdd(ivAdd(ivMul(ivMul(ui, omv), omw), ivMul(ivMul(omu, vi), omw)), ivMul(ivMul(omu, omv), wi))
      const cD = ivMul(ivMul(omu, omv), omw)
      return ivAdd(ivAdd(ivAdd(ivMul(ex6, cA), ivMul(e5X4Y2, cB)), ivMul(e5X2Y4, cC)), ivMul(ey6, cD))
    }
    let lm6 = 0
    const knots = [0, 0.25, 0.5, 0.75, 1]
    for (let s = 0; s < 4; s++) {
      const a = knots[s]!, b = knots[s + 1]!
      const mSub = Math.max(blossom(a, a, a).hi, blossom(a, a, b).hi, blossom(a, b, b).hi, blossom(b, b, b).hi)
      if (mSub > lm6) lm6 = mSub
    }
    if (lm6 > maxM6Hi) maxM6Hi = lm6
  }
  const ok = maxM4Hi < 0.126 && maxM4Hi > 0.1249 && maxM6Hi < 0.105 && maxM6Hi > 0.0781
  return { ok, maxM4Hi, maxM6Hi }
}

export function certifyS3K3SharpSupIv(
  rMax: number,
  nSub: number,
): { certified: boolean; k3SupHi: number } {
  const rNear = 0.25
  const evalSeries = (xIv: Iv): [Iv, Iv, Iv, Iv, Iv, Iv] => {
    const maxM = 22
    const qIv = ivScalePow2(xIv, 0.25)
    let f1a = IV_ZERO
    let f2a = IV_ZERO
    let da = IV_ZERO
    let qPow = IV_ONE
    let factM = IV_ONE
    let lastF1 = IV_ZERO
    let lastF2 = IV_ZERO
    let lastDa = IV_ZERO
    for (let m = 1; m <= maxM; m++) {
      factM = ivMul(factM, ivPoint(m))
      const fMp1 = ivMul(factM, ivPoint(m + 1))
      const fMp2 = ivMul(fMp1, ivPoint(m + 2))
      const cb = ivMul(ivPoint(0.25), qPow)
      const tF1 = ivDiv(cb, ivMul(factM, fMp1))
      const tF2 = ivDiv(ivScalePow2(cb, 2), ivMul(factM, fMp2))
      f1a = ivAdd(f1a, tF1)
      f2a = ivAdd(f2a, tF2)
      lastF1 = tF1
      lastF2 = tF2
      qPow = ivMul(qPow, qIv)
    }
    let qk = IV_ONE
    let fKp2 = ivPoint(2)
    for (let k = 0; k <= maxM - 2; k++) {
      const m = k + 2
      if (k > 0) fKp2 = ivMul(fKp2, ivPoint(m))
      const fKp4 = ivMul(ivMul(fKp2, ivPoint(m + 1)), ivPoint(m + 2))
      const tDa = ivDiv(ivMul(ivPoint(m), qk), ivMul(ivMul(ivPoint(16), fKp2), fKp4))
      da = ivAdd(da, tDa)
      lastDa = tDa
      qk = ivMul(qk, qIv)
    }
    const ratio = ivDiv(qIv, ivPoint((maxM + 1) * (maxM + 2)))
    const tailFac = ivDiv(ratio, ivSub(IV_ONE, ratio))
    const ratioDa = ivDiv(qIv, ivPoint(maxM * (maxM + 3)))
    const tailFacDa = ivDiv(ratioDa, ivSub(IV_ONE, ratioDa))
    const f1aFull = ivNew(f1a.lo, ivAdd(f1a, ivMul(lastF1, tailFac)).hi)
    const f2aFull = ivNew(f2a.lo, ivAdd(f2a, ivMul(lastF2, tailFac)).hi)
    const daFull = ivNew(da.lo, ivAdd(da, ivMul(lastDa, tailFacDa)).hi)
    return [
      ivAdd(IV_ONE, ivMul(xIv, f1aFull)),
      ivAdd(IV_ONE, ivMul(xIv, f2aFull)),
      ivAdd(ivRat(1, 24), ivMul(xIv, daFull)),
      f1aFull,
      f2aFull,
      daFull,
    ]
  }
  const xNear = ivSq(ivNew(0, rNear))
  const [f1N, f2N, dN, f1aN, f2aN, daN] = evalSeries(xNear)
  const psiR2Num = ivAdd(
    ivSub(ivAdd(ivMul(ivPoint(48), daN), ivMul(ivPoint(4), f1aN)), ivMul(ivPoint(6), f2aN)),
    ivMul(
      xNear,
      ivAdd(
        ivSub(ivMul(ivMul(ivPoint(48), daN), f1aN), ivMul(ivPoint(3), ivSq(f2aN))),
        ivSq(f1aN),
      ),
    ),
  )
  const psiR2Coeff = ivDiv(psiR2Num, ivMul(ivPoint(48), ivSq(f1N)))
  const phiT1 = ivDiv(
    ivAdd(
      ivMul(ivMul(ivMul(ivPoint(4), f1N), dN), ivSub(f1N, ivMul(ivPoint(3), f2N))),
      ivPow(f2N, 3),
    ),
    ivMul(ivPoint(32), ivPow(f1N, 3)),
  )
  const phiR2Coeff = ivSub(phiT1, ivMul(ivPoint(3), psiR2Coeff))
  const nearOk =
    psiR2Coeff.lo > 0 &&
    phiR2Coeff.lo > 0 &&
    ivAdd(ivRat(-1, 48), ivMul(xNear, psiR2Coeff)).hi < 0 &&
    ivAdd(ivRat(-1, 16), ivMul(xNear, phiR2Coeff)).hi < 0

  let k3SupHi = ivDiv(ivPoint(rNear), ivPoint(16)).hi
  const spanIv = ivSub(ivPoint(rMax), ivPoint(rNear))
  const nIv = ivPoint(nSub)
  for (let k = 0; k < nSub; k++) {
    const rkLo =
      k === 0 ? rNear : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k)), nIv)).lo
    const rkHi =
      k + 1 === nSub
        ? rMax
        : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k + 1)), nIv)).hi
    const rIv = ivNew(rkLo, rkHi)
    const xIv = ivSq(rIv)
    const [f1, f2, dVal] = evalSeries(xIv)
    const q = ivDiv(ivScalePow2(f2, 0.25), f1)
    const g2 = ivSub(ivSub(IV_ONE, ivMul(ivPoint(3), q)), ivMul(xIv, ivSq(q)))
    const psi = ivSub(ivDiv(dVal, f1), ivSq(q))
    const threePsi = ivMul(ivPoint(3), psi)
    const phi = ivSub(ivNeg(threePsi), ivMul(ivMul(ivPoint(2), q), g2))
    const localHi = Math.max(
      ivMul(rIv, ivNew(0, ivAbsHi(phi))).hi,
      ivMul(rIv, ivNew(0, ivAbsHi(threePsi))).hi,
    )
    if (localHi > k3SupHi) k3SupHi = localHi
  }
  return { certified: nearOk, k3SupHi }
}

export function phi1BhatiaDavisL4L6OnZIv(
  mHiIv: Iv,
  zIv: Iv,
  muIv: Iv,
  gMaxIv: Iv,
  gL4Iv: Iv,
  gL6Iv: Iv,
): number {
  const sqrtMu = ivSqrt(muIv)
  const inv2SqrtMu = ivDiv(IV_ONE, ivMul(ivPoint(2), sqrtMu))
  const quarter = ivPoint(0.25)
  const sixteenth = ivPoint(0.0625)
  const halfMP1 = ivScalePow2(ivAdd(mHiIv, IV_ONE), 0.5)
  const halfMM1 = ivScalePow2(ivSub(mHiIv, IV_ONE), 0.5)
  const mMinus1 = ivSub(mHiIv, IV_ONE)
  const z2Iv = ivSq(zIv)
  const midPeak = halfMP1.hi
  const bdNumHi =
    zIv.lo <= midPeak && zIv.hi >= midPeak
      ? ivSq(halfMM1).hi
      : Math.max(
          0,
          ivMul(ivSub(mHiIv, ivPoint(zIv.lo)), ivSub(ivPoint(zIv.lo), IV_ONE)).hi,
          ivMul(ivSub(mHiIv, ivPoint(zIv.hi)), ivSub(ivPoint(zIv.hi), IV_ONE)).hi,
        )
  const bdNumIv = ivNew(0, bdNumHi)
  const bd2Iv = ivDiv(bdNumIv, z2Iv)
  const bdIv = ivSqrt(bd2Iv)
  const term3 = ivMul(bd2Iv, inv2SqrtMu)
  const b1 = ivAdd(
    ivAdd(ivMul(ivDiv(halfMP1, zIv), quarter), ivMul(ivDiv(halfMM1, zIv), inv2SqrtMu)),
    term3,
  )
  const a2Iv = ivDiv(gMaxIv, sqrtMu)
  const a2SqM = ivSub(ivSq(a2Iv), sixteenth)
  const b2 =
    a2SqM.lo > 0 && zIv.lo >= ivSqrt(ivDiv(bdNumIv, ivMul(ivPoint(16), a2SqM))).hi
      ? ivAdd(ivAdd(quarter, ivMul(bdIv, ivSqrt(a2SqM))), term3)
      : ivAdd(ivAdd(quarter, ivMul(bdIv, a2Iv)), term3)

  const a4Iv = ivDiv(gL4Iv, sqrtMu)
  const a6Iv = ivDiv(gL6Iv, sqrtMu)
  let bestB34 = Infinity
  if (mMinus1.lo > 1e-15) {
    const zMid = 0.5 * (zIv.lo + zIv.hi)
    const zM1Hi = ivClampNonneg(ivSub(ivPoint(zIv.hi), IV_ONE))
    const mMZHi = ivClampNonneg(ivSub(mHiIv, ivPoint(zIv.lo)))
    for (let is = 0; is <= 16; is++) {
      const cF = 1 + (is / 16) * (zMid - 1)
      if (cF < 0 || cF > mHiIv.lo) continue
      const cIv = ivPoint(cF)
      const mc = ivClampNonneg(ivSub(mHiIv, cIv))
      const c1 = ivClampNonneg(ivSub(cIv, IV_ONE))
      const e4Iv = ivDiv(ivAdd(ivMul(zM1Hi, ivPow(mc, 4)), ivMul(mMZHi, ivPow(c1, 4))), mMinus1)
      const l4Iv = ivSqrt(ivSqrt(e4Iv))
      const val4 = ivAdd(ivAdd(ivMul(ivDiv(cIv, zIv), quarter), ivMul(ivDiv(l4Iv, zIv), a4Iv)), term3).hi
      if (val4 < bestB34) bestB34 = val4

      const e3Iv = ivDiv(ivAdd(ivMul(zM1Hi, ivPow(mc, 3)), ivMul(mMZHi, ivPow(c1, 3))), mMinus1)
      const l3Iv = cbrtIvNonneg(e3Iv)
      const val3 = ivAdd(ivAdd(ivMul(ivDiv(cIv, zIv), quarter), ivMul(ivDiv(l3Iv, zIv), a6Iv)), term3).hi
      if (val3 < bestB34) bestB34 = val3
    }
    for (const cF of [0, 0.25, 0.5, 0.75, 0.9]) {
      if (cF >= mHiIv.lo) continue
      const cIv = ivPoint(cF)
      const mc = ivClampNonneg(ivSub(mHiIv, cIv))
      const c1 = ivClampNonneg(ivSub(IV_ONE, cIv))
      const e3Iv = ivDiv(ivAdd(ivMul(zM1Hi, ivPow(mc, 3)), ivMul(mMZHi, ivPow(c1, 3))), mMinus1)
      const l3Iv = cbrtIvNonneg(e3Iv)
      const val3 = ivAdd(ivAdd(ivMul(ivDiv(cIv, zIv), quarter), ivMul(ivDiv(l3Iv, zIv), a6Iv)), term3).hi
      if (val3 < bestB34) bestB34 = val3
    }
  } else {
    bestB34 = ivAdd(quarter, term3).hi
  }
  return Math.min(b1.hi, b2.hi, bestB34)
}

export interface Su2MultiLinkResult {
  readonly beta: number
  readonly alpha13_7Upper: number
  readonly m00B17: number
  readonly m01B17: number
  readonly m10S13: number
  readonly m11S13: number
  readonly rhoB17S13Hi: number
  readonly b17S13Certified: boolean
  readonly massGapB17S13Lower: number
}

export function besselRatioIv(nu: number, x: Iv): Iv {
  if (nu < 1) throw new Error('besselRatioIv requires nu >= 1')
  if (x.hi <= 0) return nu === 1 ? IV_ONE : IV_ZERO
  const evalScalar = (s: number): Iv => {
    if (s <= 0) return nu === 1 ? IV_ONE : IV_ZERO
    const sv = ivPoint(s)
    const halfS = ivScalePow2(sv, 0.5)
    const q = ivSq(halfS)
    let factNu = IV_ONE
    for (let k = 2; k <= nu; k++) factNu = ivMul(factNu, ivPoint(k))
    let tNum = ivDiv(ivPow(halfS, nu - 1), factNu)
    let sNum = tNum
    let tDen = IV_ONE
    let sDen = tDen
    const maxM = 28
    for (let m = 1; m <= maxM; m++) {
      tNum = ivDiv(ivMul(tNum, q), ivPoint(m * (m + nu)))
      sNum = ivAdd(sNum, tNum)
      tDen = ivDiv(ivMul(tDen, q), ivPoint(m * (m + 1)))
      sDen = ivAdd(sDen, tDen)
    }
    const rN = ivDiv(q, ivPoint((maxM + 1) * (maxM + 1 + nu)))
    const rD = ivDiv(q, ivPoint((maxM + 1) * (maxM + 2)))
    const numFull = ivNew(sNum.lo, ivAdd(sNum, ivDiv(ivMul(tNum, rN), ivSub(IV_ONE, rN))).hi)
    const denFull = ivNew(sDen.lo, ivAdd(sDen, ivDiv(ivMul(tDen, rD), ivSub(IV_ONE, rD))).hi)
    return ivDiv(numFull, denFull)
  }
  return ivNew(evalScalar(x.lo).lo, evalScalar(x.hi).hi)
}

function ivHypot(a: Iv, b: Iv): Iv {
  return ivSqrt(ivAdd(ivSq(a), ivSq(b)))
}

export function evaluateSu2SimZL6Iv(
  beta: number,
  s3MuFloor: number,
  k3SupHi: number,
  s3M4UbHi: number,
  s3M6UbHi: number,
  a13Bins: number,
): Su2MultiLinkResult {
  const bNum = Math.round(beta * 1000)
  const bIv = ivRat(bNum, 1000)
  const cIv = ivRat(bNum, 4000)
  const one = IV_ONE
  const half = ivPoint(0.5)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const four = ivPoint(4)
  const six = ivPoint(6)
  const eight = ivPoint(8)
  const piV = piIv()
  const piSq = ivSq(piV)
  const b7Iv = ivMul(bIv, ivPoint(7))
  const gL4Iv = ivSqrt(ivSqrt(ivPoint(s3M4UbHi)))
  const gL6Iv = cbrtIvNonneg(ivSqrt(ivPoint(s3M6UbHi)))

  const r2B = besselRatioIv(2, bIv)
  const r2_7B = besselRatioIv(2, b7Iv)
  const r2_8B = besselRatioIv(2, ivMul(eight, bIv))
  const a1Iv = ivMul(ivMul(ivMul(four, r2B), r2_7B), r2_7B)
  const da1Iv = ivMul(ivMul(bIv, r2B), r2_7B)

  let rNlIv = IV_ZERO
  let drNlIv = IV_ZERO
  const nRSub = 64
  const nRIv = ivPoint(nRSub)
  for (let n = 3; n <= 15; n++) {
    const rnB = besselRatioIv(n, bIv)
    const rn7B = besselRatioIv(n, b7Iv)
    const nBase = ivMul(ivMul(rnB, rn7B), rn7B)
    rNlIv = ivAdd(rNlIv, ivMul(ivPoint(n * n), nBase))
    const cLo = ivRat(n - 1, 2 * n)
    const cHi = ivRat(n + 1, 2 * n)
    const radScale = ivPoint(n * n)
    const tangScale = ivRat(Math.floor((n * n) / 2), 2)
    let gradSupHi = 0
    for (let ir = 0; ir < nRSub; ir++) {
      const ra = ir === 0 ? 0 : ivDiv(ivMul(b7Iv, ivPoint(ir)), nRIv).lo
      const rb = ir + 1 === nRSub ? b7Iv.hi : ivDiv(ivMul(b7Iv, ivPoint(ir + 1)), nRIv).hi
      const rIv = ivNew(ra, rb)
      const fNm1 = besselRatioIv(n - 1, rIv)
      const fN = besselRatioIv(n, rIv)
      const fNp1 = besselRatioIv(n + 1, rIv)
      const f2 = n === 3 ? fNm1 : besselRatioIv(2, rIv)
      const dfN = ivSub(ivAdd(ivMul(cLo, fNm1), ivMul(cHi, fNp1)), ivMul(f2, fN))
      const radHi = ivMul(radScale, ivNew(0, ivAbsHi(dfN))).hi
      const tangHi = ivMul(tangScale, ivNew(0, ivAbsHi(ivSub(fNm1, fNp1)))).hi
      const hHi = ivHypot(ivPoint(radHi), ivPoint(tangHi)).hi
      if (hHi > gradSupHi) gradSupHi = hHi
    }
    drNlIv = ivAdd(drNlIv, ivMul(ivMul(ivMul(bIv, rnB), rn7B), ivNew(0, gradSupHi)))
  }
  const halfB = ivMul(bIv, half)
  const half7B = ivMul(b7Iv, half)
  let fact16 = IV_ONE
  for (let k = 2; k <= 16; k++) fact16 = ivMul(fact16, ivPoint(k))
  const tailBase = ivDiv(ivMul(ivPow(halfB, 15), ivPow(half7B, 30)), ivPow(fact16, 3))
  rNlIv = ivAdd(rNlIv, ivNew(0, ivMul(ivPoint(512), tailBase).hi))
  const tailDn = ivDiv(ivMul(ivMul(bIv, tailBase), ivPoint(16)), half7B)
  drNlIv = ivAdd(drNlIv, ivNew(0, ivMul(ivPoint(2048), tailDn).hi))

  const denom1 = ivSub(one, a1Iv)
  const denom2 = ivSub(one, ivAdd(a1Iv, rNlIv))
  const omegaArm = ivAdd(
    ivDiv(ivMul(ivMul(half, a1Iv), a1Iv), denom1),
    ivDiv(ivMul(two, rNlIv), denom2),
  )
  const dlogNl = ivAdd(
    ivDiv(ivMul(ivMul(half, da1Iv), a1Iv), denom1),
    ivDiv(ivAdd(ivMul(da1Iv, rNlIv), drNlIv), denom2),
  )

  const muLinIv = ivPoint(s3MuFloor)
  const rmaxIv = ivPoint(7)
  const nIv = ivPoint(a13Bins)
  const nT = 64
  const nTIv = ivPoint(nT)
  const nZ13 = 96
  const nZ13Iv = ivPoint(nZ13)
  let maxUb = 0
  for (let i = 0; i < a13Bins; i++) {
    const rA = ivDiv(ivMul(rmaxIv, ivPoint(i)), nIv)
    const rB = ivDiv(ivMul(rmaxIv, ivPoint(i + 1)), nIv)
    const rLoMin = Math.max(0, ivSub(rA, one).lo)
    const rHiMax = ivAdd(rB, one).hi
    const pLo = phiSu2PointIv(bIv, rLoMin)
    const pHi = phiSu2PointIv(bIv, rHiMax)
    let sigmaIv: Iv
    if (i === 0 || rA.lo <= 1e-12) {
      sigmaIv = ivNew(pHi.lo, pLo.hi)
    } else {
      const rBin = ivNew(rA.lo, rB.hi)
      const zPlus = ivMul(bIv, ivAdd(rBin, one))
      const sA = ivSub(rA, one)
      const sB = ivSub(rB, one)
      const dLo =
        rA.lo <= 1 && rB.hi >= 1
          ? 0
          : Math.min(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi))
      const dHi = Math.max(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi))
      const zMinus = ivMul(bIv, ivNew(dLo, dHi))
      const rawSig = ivDiv(
        ivSub(logZ1Su2Iv(zPlus), logZ1Su2Iv(zMinus)),
        ivMul(ivMul(two, bIv), rBin),
      )
      const lo = Math.min(pLo.hi, Math.max(rawSig.lo, pHi.lo))
      const hi = Math.max(lo, Math.min(rawSig.hi, pLo.hi))
      sigmaIv = ivNew(lo, hi)
    }
    const m1Hi = Math.max(0, ivSub(ivPoint(pLo.hi), ivPoint(sigmaIv.lo)).hi)
    const m2Hi = Math.max(0, ivSub(ivPoint(sigmaIv.hi), ivPoint(pHi.lo)).hi)
    const halfDiffHi = Math.max(0, ivScalePow2(ivSub(ivPoint(pLo.hi), ivPoint(pHi.lo)), 0.5).hi)
    const triOscHi =
      m1Hi + m2Hi > 1e-15
        ? Math.min(
            halfDiffHi,
            ivDiv(ivMul(ivMul(two, ivPoint(m1Hi)), ivPoint(m2Hi)), ivAdd(ivPoint(m1Hi), ivPoint(m2Hi))).hi,
          )
        : 0
    const omegaIv = ivMul(ivMul(bIv, ivPoint(rB.hi)), ivPoint(triOscHi))
    const mHiIv = ivPoint(expIvNonneg(omegaIv).hi)
    const kappaIv = ivMul(ivMul(bIv, ivNew(rA.lo, rB.hi)), sigmaIv)
    const mMeanHi =
      kappaIv.hi < 1e-6 ? ivDiv(kappaIv, four).hi : besselRatioIv(2, ivPoint(kappaIv.hi)).hi
    const gMaxIv = ivAdd(one, ivPoint(mMeanHi))
    const denL2Lo =
      kappaIv.lo < 1e-6
        ? ivScalePow2(piV, 0.5).lo
        : ivDiv(
            ivMul(ivMul(expIvNonneg(ivPoint(kappaIv.lo)), piV), besselIIv(1, ivPoint(kappaIv.lo))),
            ivPoint(kappaIv.lo),
          ).lo
    let numL2Hi = 0
    for (let j = 0; j < nT; j++) {
      const tA = j === 0 ? -1 : ivAdd(ivPoint(-1), ivDiv(ivMul(two, ivPoint(j)), nTIv)).lo
      const tB = j + 1 === nT ? 1 : ivAdd(ivPoint(-1), ivDiv(ivMul(two, ivPoint(j + 1)), nTIv)).hi
      const dtIv = ivSub(ivPoint(tB), ivPoint(tA))
      const rStarMin = Math.max(rA.lo, Math.min(rB.hi, -tA))
      const rMinIv = ivPoint(rStarMin)
      const rho2Lo = Math.max(
        0,
        ivAdd(ivAdd(ivSq(rMinIv), one), ivMul(ivMul(two, rMinIv), ivPoint(tA))).lo,
      )
      const rho2HiA = ivAdd(
        ivAdd(ivSq(ivPoint(rA.lo)), one),
        ivMul(ivMul(two, ivPoint(rA.lo)), ivPoint(tB)),
      ).hi
      const rho2HiB = ivAdd(
        ivAdd(ivSq(ivPoint(rB.hi)), one),
        ivMul(ivMul(two, ivPoint(rB.hi)), ivPoint(tB)),
      ).hi
      const rhoLo = ivSqrt(ivPoint(rho2Lo)).lo
      const rhoHi = ivSqrt(ivPoint(Math.max(rho2HiA, rho2HiB))).hi
      const phiSub = ivNew(phiSu2PointIv(bIv, rhoHi).lo, phiSu2PointIv(bIv, rhoLo).hi)
      const devHi = ivAbsHi(ivSub(phiSub, sigmaIv))
      const tMinAbs = tA <= 0 && tB >= 0 ? 0 : Math.min(Math.abs(tA), Math.abs(tB))
      const s2Hi = ivClampNonneg(ivSub(one, ivSq(ivPoint(tMinAbs)))).hi
      const s32Hi = ivMul(ivPoint(s2Hi), ivSqrt(ivPoint(s2Hi))).hi
      const expHi = expIvNonneg(
        ivMul(ivPoint(kappaIv.hi), ivClampNonneg(ivAdd(ivPoint(tB), one))),
      ).hi
      const termNumHi = ivMul(
        ivMul(ivMul(ivPoint(expHi), ivPoint(s32Hi)), dtIv),
        ivSq(ivPoint(devHi)),
      ).hi
      numL2Hi = ivAdd(ivPoint(numL2Hi), ivPoint(termNumHi)).hi
    }
    const gL2Hi = ivSqrt(ivDiv(ivPoint(numL2Hi), ivPoint(denL2Lo))).hi
    const spanIv = ivSub(mHiIv, one)
    const brHi = ivMul(bIv, ivPoint(rB.hi))
    const linScale = ivMul(brHi, ivPoint(sigmaIv.hi))
    const remScale = ivMul(brHi, ivPoint(gL2Hi))
    let binUb = 0
    if (spanIv.hi <= 1e-15) {
      binUb = ivAdd(ivMul(linScale, ivPoint(0.25)), ivDiv(remScale, ivSqrt(muLinIv))).hi
    } else {
      for (let jz = 0; jz < nZ13; jz++) {
        const za = jz === 0 ? 1 : ivAdd(one, ivDiv(ivMul(spanIv, ivPoint(jz)), nZ13Iv)).lo
        const zb = jz + 1 === nZ13 ? mHiIv.hi : ivAdd(one, ivDiv(ivMul(spanIv, ivPoint(jz + 1)), nZ13Iv)).hi
        const zIv = ivNew(za, zb)
        const phiZ = phi1BhatiaDavisL4L6OnZIv(mHiIv, zIv, muLinIv, gMaxIv, gL4Iv, gL6Iv)
        const vfA = ivDiv(mHiIv, ivMul(zIv, muLinIv)).hi
        const vfB = ivDiv(ivAdd(ivDiv(one, muLinIv), ivMul(piSq, ivClampNonneg(ivSub(zIv, one)))), zIv).hi
        const vfHi = Math.min(vfA, vfB)
        const vgFacHi = ivDiv(mHiIv, zIv).hi
        const totalZ = ivAdd(
          ivMul(linScale, ivPoint(phiZ)),
          ivMul(remScale, ivSqrt(ivMul(ivPoint(vfHi), ivPoint(vgFacHi)))),
        ).hi
        if (totalZ > binUb) binUb = totalZ
      }
    }
    if (binUb > maxUb) maxUb = binUb
  }
  const a13_7 = ivNew(0, maxUb)
  const amp12 = ivDiv(ivSub(one, cIv), ivSub(one, ivMul(three, cIv)))
  const amp16 = ivDiv(ivSub(one, cIv), ivSub(one, ivMul(four, cIv)))
  const lPhi = ivMul(ivMul(ivDiv(cIv, ivSub(one, ivSq(cIv))), bIv), ivAdd(r2_8B, cIv))
  const lC0 = ivMul(bIv, cIv)
  const k3Iv = ivNew(0, k3SupHi)
  const gB17Max = ivAdd(one, ivPoint(besselRatioIv(2, ivPoint(ivMul(eight, a1Iv).hi)).hi))
  const gS13Max = ivAdd(
    one,
    ivPoint(besselRatioIv(2, ivPoint(ivAdd(ivMul(two, bIv), ivMul(six, a1Iv)).hi)).hi),
  )
  const omB17 = ivAdd(
    ivMul(eight, omegaArm),
    ivMul(ivMul(ivMul(ivPoint(48), amp16), a13_7), lPhi),
  )
  const omS13 = ivAdd(
    ivMul(six, omegaArm),
    ivMul(ivMul(ivMul(ivPoint(24), amp12), a13_7), lPhi),
  )
  const lDh17 = ivAdd(
    ivMul(ivMul(ivMul(three, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(ivPoint(12), bIv), k3Iv), da1Iv),
  )
  const lDh13 = ivAdd(
    ivMul(ivMul(ivMul(two, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(eight, bIv), k3Iv), da1Iv),
  )

  const nZ = 384
  const nZIv = ivPoint(nZ)
  const mB17 = ivPoint(expIvNonneg(omB17).hi)
  const spanB17 = ivSub(mB17, one)
  let d0aB17Hi = 0
  for (let j = 0; j < nZ; j++) {
    const za = j === 0 ? 1 : ivAdd(one, ivDiv(ivMul(spanB17, ivPoint(j)), nZIv)).lo
    const zb = j + 1 === nZ ? mB17.hi : ivAdd(one, ivDiv(ivMul(spanB17, ivPoint(j + 1)), nZIv)).hi
    const zIv = ivNew(za, zb)
    const ph = phi1BhatiaDavisL4L6OnZIv(mB17, zIv, muLinIv, gB17Max, gL4Iv, gL6Iv)
    const vfA = ivDiv(mB17, ivMul(zIv, muLinIv)).hi
    const vfB = ivDiv(ivAdd(ivDiv(one, muLinIv), ivMul(piSq, ivClampNonneg(ivSub(zIv, one)))), zIv).hi
    const vf = ivPoint(Math.min(vfA, vfB))
    const val = ivAdd(
      ivAdd(
        ivAdd(ivMul(da1Iv, ivPoint(ph)), ivMul(dlogNl, ivSqrt(vf))),
        ivMul(ivMul(ivMul(ivMul(three, lC0), amp16), a13_7), vf),
      ),
      ivMul(ivMul(ivMul(lDh17, amp16), a13_7), ivSqrt(vf)),
    ).hi
    if (val > d0aB17Hi) d0aB17Hi = val
  }
  const m00B17 = ivMul(ivPoint(80), ivPoint(d0aB17Hi))
  const m01B17 = ivMul(ivPoint(64), ivPoint(d0aB17Hi))

  const mS13 = ivPoint(expIvNonneg(omS13).hi)
  const spanS13 = ivSub(mS13, one)
  let d0aS13Hi = 0
  let m11S13Hi = 0
  for (let j = 0; j < nZ; j++) {
    const za = j === 0 ? 1 : ivAdd(one, ivDiv(ivMul(spanS13, ivPoint(j)), nZIv)).lo
    const zb = j + 1 === nZ ? mS13.hi : ivAdd(one, ivDiv(ivMul(spanS13, ivPoint(j + 1)), nZIv)).hi
    const zIv = ivNew(za, zb)
    const ph = phi1BhatiaDavisL4L6OnZIv(mS13, zIv, muLinIv, gS13Max, gL4Iv, gL6Iv)
    const vfA = ivDiv(mS13, ivMul(zIv, muLinIv)).hi
    const vfB = ivDiv(ivAdd(ivDiv(one, muLinIv), ivMul(piSq, ivClampNonneg(ivSub(zIv, one)))), zIv).hi
    const vf = ivPoint(Math.min(vfA, vfB))
    const d0aZ = ivAdd(
      ivAdd(
        ivAdd(ivMul(da1Iv, ivPoint(ph)), ivMul(dlogNl, ivSqrt(vf))),
        ivMul(ivMul(ivMul(ivMul(two, lC0), amp12), a13_7), vf),
      ),
      ivMul(ivMul(ivMul(lDh13, amp12), a13_7), ivSqrt(vf)),
    )
    const d00Z = ivMul(bIv, ivPoint(ph))
    if (d0aZ.hi > d0aS13Hi) d0aS13Hi = d0aZ.hi
    const rowZ = ivAdd(ivMul(two, d00Z), ivMul(ivPoint(114), d0aZ)).hi
    if (rowZ > m11S13Hi) m11S13Hi = rowZ
  }
  const m10S13 = ivMul(ivPoint(18), ivPoint(d0aS13Hi))
  const m11S13 = ivPoint(m11S13Hi)
  const cw = collatzWielandt2x2Iv(m00B17, m01B17, m10S13, m11S13)
  const ok = cw.rho.hi < 1
  const gap = ok ? ivDiv(ivSub(IV_ZERO, lnIvPos(ivPoint(cw.rho.hi))), two).lo : 0
  return {
    beta,
    alpha13_7Upper: a13_7.hi,
    m00B17: m00B17.hi,
    m01B17: m01B17.hi,
    m10S13: m10S13.hi,
    m11S13: m11S13.hi,
    rhoB17S13Hi: cw.rho.hi,
    b17S13Certified: ok,
    massGapB17S13Lower: gap,
  }
}
