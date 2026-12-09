// 4D D_4 Yang-Mills Infinite-Volume Continuous-BZ All-Scale Balaban RG Stability,
// F_1-Absorbed Tight beta_UV Compression, Bhatia-Davis Strong-Coupling Push Past v2.16.0,
// and Live Multi-Volume (L = 4, 6) Luscher-Wilson Gradient Flow (t_0) Continuum Trajectory.
//
// Pure TypeScript mirror of `code/compute/physics/ym-all-scale-balaban-rust/src/main.rs`
// using zero external dependencies, exact outward-rounded IEEE-754 interval arithmetic
// (zero upward .max() clamps in Cholesky), hoisted scratch buffers, and deterministic
// SplitMix64 + RK3 Wilson gradient flow.

export const V216_SU2_BETA_C_B17 = 0.335
export const V216_SU3_BETA_C_B17 = 0.612
export const V216_SU2_BETA_UV_10PCT = 3_953.0
export const V216_SU2_BETA_UV_1PCT = 2_369.0
export const V216_SU3_BETA_UV_10PCT = 7_155.0
export const V216_SU3_BETA_UV_1PCT = 4_431.0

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
  return ivNew(nextDown(a.lo + b.lo), nextUp(a.hi + b.hi))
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

export function ivHypot(a: Iv, b: Iv): Iv {
  return ivSqrt(ivAdd(ivSq(a), ivSq(b)))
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
  let sum = IV_ONE
  let term = IV_ONE
  for (let k = 1; k <= 15; k++) {
    term = ivDiv(ivMul(term, x2), ivPoint((2 * k - 1) * (2 * k)))
    sum = k % 2 === 1 ? ivSub(sum, term) : ivAdd(sum, term)
  }
  const rem = ivDiv(ivMul(term, x2), ivPoint(31 * 32)).hi
  return ivNew(Math.max(-1, nextDown(sum.lo - rem)), Math.min(1, nextUp(sum.hi + rem)))
}

function sinIvPoint0Pi(x: number): Iv {
  const xv = ivPoint(x)
  const x2 = ivSq(xv)
  let sum = xv
  let term = xv
  for (let k = 1; k <= 15; k++) {
    term = ivDiv(ivMul(term, x2), ivPoint((2 * k) * (2 * k + 1)))
    sum = k % 2 === 1 ? ivSub(sum, term) : ivAdd(sum, term)
  }
  const rem = ivDiv(ivMul(term, x2), ivPoint(32 * 33)).hi
  return ivNew(Math.max(0, nextDown(sum.lo - rem)), Math.min(1, nextUp(sum.hi + rem)))
}

export function cosIvOn0Pi(x: Iv): Iv {
  return ivNew(cosIvPoint0Pi(x.hi).lo, cosIvPoint0Pi(x.lo).hi)
}

export function sinIvOn0Pi(x: Iv): Iv {
  const halfPi = ivScalePow2(piIv(), 0.5)
  const sa = sinIvPoint0Pi(x.lo)
  const sb = sinIvPoint0Pi(x.hi)
  const lo = Math.max(0, Math.min(sa.lo, sb.lo))
  const hi = x.lo <= halfPi.hi && x.hi >= halfPi.lo ? 1 : Math.min(1, Math.max(sa.hi, sb.hi))
  return ivNew(lo, hi)
}

export function cosIvAny(x: Iv): Iv {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const y = ivSub(x, ivMul(ivPoint(kShift), twoPi))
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
        const val = (((k % 2) + 2) % 2) === 0 ? c : ivNeg(c)
        if (val.lo < lo) lo = val.lo
        if (val.hi > hi) hi = val.hi
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

export function sinIvAny(x: Iv): Iv {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const y = ivSub(x, ivMul(ivPoint(kShift), twoPi))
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
        const s = sinIvOn0Pi(ivNew(uLo, uHi))
        const val = (((k % 2) + 2) % 2) === 0 ? s : ivNeg(s)
        if (val.lo < lo) lo = val.lo
        if (val.hi > hi) hi = val.hi
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

export function besselIIv(n: number, x: Iv): Iv {
  if (x.lo < 0) throw new Error('besselIIv requires x >= 0')
  const half = ivScalePow2(x, 0.5)
  const h2 = ivMul(half, half)
  let factN = IV_ONE
  for (let k = 2; k <= n; k++) factN = ivMul(factN, ivPoint(k))
  let term = ivDiv(ivPow(half, n), factN)
  let sum = term
  const maxK = 42
  for (let k = 1; k <= maxK; k++) {
    term = ivDiv(ivMul(term, h2), ivPoint(k * (n + k)))
    sum = ivAdd(sum, term)
  }
  const rIv = ivDiv(h2, ivPoint((maxK + 1) * (n + maxK + 1)))
  if (!(rIv.hi < 0.5)) throw new Error(`Bessel ratio too large: ${rIv.hi}`)
  const remIv = ivDiv(ivMul(term, rIv), ivSub(IV_ONE, rIv))
  return ivNew(sum.lo, ivAdd(sum, remIv).hi)
}

export function besselRatioIv(n: number, x: Iv): Iv {
  if (n === 1) return IV_ONE
  return ivDiv(besselIIv(n, x), besselIIv(1, x))
}

export function su3BarsGreenCoeffIv(p: number, q: number, x: Iv): Iv {
  const lam = [p + q, q, 0]
  const det3 = (n: number): Iv => {
    const m: Iv[][] = [[IV_ZERO, IV_ZERO, IV_ZERO], [IV_ZERO, IV_ZERO, IV_ZERO], [IV_ZERO, IV_ZERO, IV_ZERO]]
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
  let tailHi = 0
  const maxN = 10
  for (let n = 1; n <= maxN; n++) {
    sum = ivAdd(sum, ivAdd(det3(n), det3(-n)))
  }
  const halfX = ivScalePow2(x, 0.5)
  let fact = IV_ONE
  for (let k = 2; k <= maxN + 1; k++) fact = ivMul(fact, ivPoint(k))
  const eX = expIvNonneg(x)
  const bMax = ivDiv(ivMul(ivPow(halfX, maxN + 1), eX), fact)
  tailHi = ivMul(ivPoint(24), ivMul(bMax, ivSq(eX))).hi
  return ivNew(nextDown(sum.lo - tailHi), nextUp(sum.hi + tailHi))
}

// =================================================================================================
// 1. EXACT D_4 GEOMETRY, CONTINUOUS-BZ HERMITIAN CHOLESKY, F_1-ABSORBED beta_UV & ALL-SCALE RG
// =================================================================================================

export type Site4 = readonly [number, number, number, number]

export function dot4(a: Site4, b: Site4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

export function d4AllRoots24(): Site4[] {
  const out: Site4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

export function d4PosRoots12(): Site4[] {
  const out: Site4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        out.push(v)
      }
    }
  }
  return out
}

export function d4Shell2_24(): Site4[] {
  const out: Site4[] = []
  for (let a = 0; a < 4; a++) {
    for (const s of [-2, 2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[a] = s
      out.push(v)
    }
  }
  for (let m = 0; m < 16; m++) {
    out.push([
      (m & 1) !== 0 ? -1 : 1,
      (m & 2) !== 0 ? -1 : 1,
      (m & 4) !== 0 ? -1 : 1,
      (m & 8) !== 0 ? -1 : 1,
    ])
  }
  return out
}

export interface D4TriDef {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly sgn: 1 | -1
}

export function d4Tris32(pos12: readonly Site4[]): D4TriDef[] {
  const out: D4TriDef[] = []
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      if (dot4(pos12[a]!, pos12[b]!) === 1) {
        const pa = pos12[a]!
        const pb = pos12[b]!
        const diff: Site4 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2], pb[3] - pa[3]]
        for (let c = 0; c < 12; c++) {
          const pc = pos12[c]!
          if (pc[0] === diff[0] && pc[1] === diff[1] && pc[2] === diff[2] && pc[3] === diff[3]) {
            out.push({ a, b, c, sgn: 1 })
          } else if (
            pc[0] === -diff[0] &&
            pc[1] === -diff[1] &&
            pc[2] === -diff[2] &&
            pc[3] === -diff[3]
          ) {
            out.push({ a, b, c, sgn: -1 })
          }
        }
      }
    }
  }
  return out
}

export function verifyD4BivectorIsotropy(): { readonly ok: boolean; readonly planeSums: number[] } {
  const pos12 = d4PosRoots12()
  const tris32 = d4Tris32(pos12)
  const planeSums: number[] = []
  let ok = true
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      let sum = 0
      for (const t of tris32) {
        const pa = pos12[t.a]!
        const pb = pos12[t.b]!
        const sig = 0.5 * (pa[mu]! * pb[nu]! - pa[nu]! * pb[mu]!)
        sum += sig * sig
      }
      planeSums.push(sum)
      if (Math.abs(sum - 4) > 1e-12) ok = false
    }
  }
  return { ok, planeSums }
}

// Hoisted scratch buffers for pure-Iv 12x12 Hermitian Cholesky (zero GC churn!)
const _cholLreLo = new Float64Array(144)
const _cholLreHi = new Float64Array(144)
const _cholLimLo = new Float64Array(144)
const _cholLimHi = new Float64Array(144)

export function herm12CholeskyPdIv(
  mreLo: Float64Array,
  mreHi: Float64Array,
  mimLo: Float64Array,
  mimHi: Float64Array,
): number | null {
  _cholLreLo.fill(0)
  _cholLreHi.fill(0)
  _cholLimLo.fill(0)
  _cholLimHi.fill(0)
  let minPivLo = Infinity
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j <= i; j++) {
      const idx = i * 12 + j
      if (i === j) {
        let sr = ivNew(mreLo[idx]!, mreHi[idx]!)
        for (let k = 0; k < i; k++) {
          const ik = i * 12 + k
          const r1 = ivNew(_cholLreLo[ik]!, _cholLreHi[ik]!)
          const i1 = ivNew(_cholLimLo[ik]!, _cholLimHi[ik]!)
          sr = ivSub(sr, ivAdd(ivSq(r1), ivSq(i1)))
        }
        if (!(sr.lo > 0) || !Number.isFinite(sr.hi)) {
          return null
        }
        if (sr.lo < minPivLo) minPivLo = sr.lo
        const sq = ivSqrt(sr)
        _cholLreLo[idx] = sq.lo
        _cholLreHi[idx] = sq.hi
        _cholLimLo[idx] = 0
        _cholLimHi[idx] = 0
      } else {
        let sr = ivNew(mreLo[idx]!, mreHi[idx]!)
        let si = ivNew(mimLo[idx]!, mimHi[idx]!)
        for (let k = 0; k < j; k++) {
          const ik = i * 12 + k
          const jk = j * 12 + k
          const r1 = ivNew(_cholLreLo[ik]!, _cholLreHi[ik]!)
          const i1 = ivNew(_cholLimLo[ik]!, _cholLimHi[ik]!)
          const r2 = ivNew(_cholLreLo[jk]!, _cholLreHi[jk]!)
          const i2 = ivNeg(ivNew(_cholLimLo[jk]!, _cholLimHi[jk]!))
          sr = ivSub(sr, ivSub(ivMul(r1, r2), ivMul(i1, i2)))
          si = ivSub(si, ivAdd(ivMul(r1, i2), ivMul(i1, r2)))
        }
        const diagJ = ivNew(_cholLreLo[j * 12 + j]!, _cholLreHi[j * 12 + j]!)
        const qRe = ivDiv(sr, diagJ)
        const qIm = ivDiv(si, diagJ)
        _cholLreLo[idx] = qRe.lo
        _cholLreHi[idx] = qRe.hi
        _cholLimLo[idx] = qIm.lo
        _cholLimHi[idx] = qIm.hi
      }
    }
  }
  return minPivLo
}

const _hreLo = new Float64Array(144)
const _hreHi = new Float64Array(144)
const _himLo = new Float64Array(144)
const _himHi = new Float64Array(144)
const _mreLo = new Float64Array(144)
const _mreHi = new Float64Array(144)
const _mimLo = new Float64Array(144)
const _mimHi = new Float64Array(144)

function dotIvSite(k: readonly [Iv, Iv, Iv, Iv], v: Site4): Iv {
  let acc = IV_ZERO
  for (let mu = 0; mu < 4; mu++) {
    const c = v[mu]!
    if (c === 1) acc = ivAdd(acc, k[mu]!)
    else if (c === -1) acc = ivSub(acc, k[mu]!)
    else if (c !== 0) acc = ivAdd(acc, ivMul(k[mu]!, ivPoint(c)))
  }
  return acc
}

export interface DiscreteBzCheckResult {
  readonly l: number
  readonly certified: boolean
  readonly minFluctIvPivotLo: number
  readonly minUvIvPivotLo: number
}

export function certifyDiscreteD4TorusBalabanIv(
  lVol: number,
  cInfTarget: number,
  cUvTarget: number,
  gammaBlocking = 8.0,
  alphaGauge = 3.0,
): DiscreteBzCheckResult {
  const roots24 = d4AllRoots24()
  const pos12 = d4PosRoots12()
  const shell2 = d4Shell2_24()
  const tris32 = d4Tris32(pos12)
  const piV = piIv()
  const gammaIv = ivPoint(gammaBlocking)
  const alphaGIv = ivPoint(alphaGauge)
  const cInfIv = ivRat(Math.round(cInfTarget * 1_000_000), 1_000_000)
  const cUvIv = ivRat(Math.round(cUvTarget * 1_000_000), 1_000_000)
  const twoIv = ivPoint(2)
  const halfIv = ivPoint(0.5)
  const eighthIv = ivPoint(0.125)
  const inv16Iv = ivPoint(1 / 16)
  const q0LipIv = ivRat(17, 32)

  const evalQLinkSq = (k: readonly [Iv, Iv, Iv, Iv]): Iv[] => {
    const kMid: [Iv, Iv, Iv, Iv] = [IV_ZERO, IV_ZERO, IV_ZERO, IV_ZERO]
    let radSum = IV_ZERO
    for (let mu = 0; mu < 4; mu++) {
      const m = 0.5 * (k[mu]!.lo + k[mu]!.hi)
      kMid[mu] = ivPoint(m)
      const r = nextUp(Math.max(k[mu]!.hi - m, m - k[mu]!.lo))
      radSum = ivAdd(radSum, ivPoint(r))
    }
    let s1 = IV_ZERO
    for (const r of roots24) s1 = ivAdd(s1, cosIvAny(dotIvSite(kMid, r)))
    let s2 = IV_ZERO
    for (const v of shell2) s2 = ivAdd(s2, cosIvAny(dotIvSite(kMid, v)))
    const q0Mid = ivMul(ivAdd(ivAdd(IV_ONE, ivMul(halfIv, s1)), ivMul(eighthIv, s2)), inv16Iv)
    const pad = ivMul(q0LipIv, radSum).hi
    const q0 = ivNew(ivSub(q0Mid, ivPoint(pad)).lo, ivAdd(q0Mid, ivPoint(pad)).hi)
    const q0Sq = ivSq(q0)
    const out: Iv[] = []
    for (let a = 0; a < 12; a++) {
      const cPh = cosIvAny(dotIvSite(k, pos12[a]!))
      const fac = ivScalePow2(ivClampNonneg(ivAdd(IV_ONE, cPh)), 0.5)
      out.push(ivMul(q0Sq, fac))
    }
    return out
  }

  const checkPointBox = (
    k: readonly [Iv, Iv, Iv, Iv],
    extraDiag: readonly Iv[] | null,
    alphaP: Iv,
    shiftIv: Iv,
  ): number | null => {
    const kMid: [Iv, Iv, Iv, Iv] = [IV_ZERO, IV_ZERO, IV_ZERO, IV_ZERO]
    const kRad = [0, 0, 0, 0]
    for (let mu = 0; mu < 4; mu++) {
      const m = 0.5 * (k[mu]!.lo + k[mu]!.hi)
      kMid[mu] = ivPoint(m)
      kRad[mu] = nextUp(Math.max(k[mu]!.hi - m, m - k[mu]!.lo))
    }
    const phCm: Iv[] = []
    const phSm: Iv[] = []
    const dphiHi: number[] = []
    const d0Re: Iv[] = []
    const d0Im: Iv[] = []
    let d0N2 = IV_ZERO
    let d0RadSqSum = 0
    for (let a = 0; a < 12; a++) {
      const r = pos12[a]!
      const phM = dotIvSite(kMid, r)
      const dp = ivAdd(
        ivAdd(ivPoint(Math.abs(r[0]) * kRad[0]!), ivPoint(Math.abs(r[1]) * kRad[1]!)),
        ivAdd(ivPoint(Math.abs(r[2]) * kRad[2]!), ivPoint(Math.abs(r[3]) * kRad[3]!)),
      ).hi
      dphiHi.push(dp)
      const cm = cosIvAny(phM)
      const sm = sinIvAny(phM)
      phCm.push(cm)
      phSm.push(sm)
      const dr = ivSub(cm, IV_ONE)
      d0Re.push(dr)
      d0Im.push(sm)
      d0N2 = ivAdd(d0N2, ivAdd(ivSq(dr), ivSq(sm)))
      d0RadSqSum = ivAdd(ivPoint(d0RadSqSum), ivSq(ivPoint(dp))).hi
    }
    const diagDbSq = new Float64Array(12)
    _hreLo.fill(0)
    _hreHi.fill(0)
    _himLo.fill(0)
    _himHi.fill(0)
    for (const tri of tris32) {
      const dp = dphiHi[tri.sgn === 1 ? tri.a : tri.b]!
      diagDbSq[tri.c] = ivAdd(ivPoint(diagDbSq[tri.c]!), ivSq(ivPoint(dp))).hi
      const rr: Iv[] = new Array(12).fill(IV_ZERO)
      const ri: Iv[] = new Array(12).fill(IV_ZERO)
      rr[tri.a] = IV_ONE
      rr[tri.b] = ivPoint(-1)
      if (tri.sgn === 1) {
        rr[tri.c] = phCm[tri.a]!
        ri[tri.c] = phSm[tri.a]!
      } else {
        rr[tri.c] = ivNeg(phCm[tri.b]!)
        ri[tri.c] = ivNeg(phSm[tri.b]!)
      }
      const idxs = [tri.a, tri.b, tri.c]
      for (const i of idxs) {
        for (const j of idxs) {
          if (j > i) continue
          const idx = i * 12 + j
          const reT = ivAdd(ivMul(rr[i]!, rr[j]!), ivMul(ri[i]!, ri[j]!))
          const imT = ivSub(ivMul(rr[i]!, ri[j]!), ivMul(ri[i]!, rr[j]!))
          const curRe = ivAdd(ivNew(_hreLo[idx]!, _hreHi[idx]!), reT)
          _hreLo[idx] = curRe.lo
          _hreHi[idx] = curRe.hi
          if (i !== j) {
            const curIm = ivAdd(ivNew(_himLo[idx]!, _himHi[idx]!), imT)
            _himLo[idx] = curIm.lo
            _himHi[idx] = curIm.hi
          }
        }
      }
    }
    let maxDbSq = 0
    for (let i = 0; i < 12; i++) if (diagDbSq[i]! > maxDbSq) maxDbSq = diagDbSq[i]!
    let oneMEta = IV_ONE
    let penFac = IV_ZERO
    if (maxDbSq > 1e-24) {
      const scaleRef = extraDiag !== null ? 2.5 : 0.8
      const etaF = Math.min(0.45, Math.max(1e-4, Math.sqrt(maxDbSq / scaleRef)))
      const etaIv = ivPoint(etaF)
      oneMEta = ivSub(IV_ONE, etaIv)
      penFac = ivDiv(oneMEta, etaIv)
    }

    if (extraDiag !== null) {
      for (let i = 0; i < 12; i++) {
        for (let j = 0; j <= i; j++) {
          const idx = i * 12 + j
          let reV = ivMul(oneMEta, ivNew(_hreLo[idx]!, _hreHi[idx]!))
          if (i === j) {
            reV = ivSub(
              ivAdd(ivSub(reV, ivMul(penFac, ivPoint(diagDbSq[i]!))), ivPoint(ivMul(gammaIv, extraDiag[i]!).lo)),
              shiftIv,
            )
            _mreLo[idx] = reV.lo
            _mreHi[idx] = reV.hi
            _mimLo[idx] = 0
            _mimHi[idx] = 0
          } else {
            const imV = ivMul(oneMEta, ivNew(_himLo[idx]!, _himHi[idx]!))
            _mreLo[idx] = reV.lo
            _mreHi[idx] = reV.hi
            _mimLo[idx] = imV.lo
            _mimHi[idx] = imV.hi
          }
        }
      }
      const p0 = herm12CholeskyPdIv(_mreLo, _mreHi, _mimLo, _mimHi)
      if (p0 !== null) return p0
    }

    const d0NormM = ivSqrt(d0N2)
    const d0DiffNorm = ivSqrt(ivPoint(d0RadSqSum))
    const d0NormLo = ivSub(d0NormM, d0DiffNorm).lo
    if (!(d0NormLo > 1e-4)) return null
    const pgWeylHi = ivDiv(ivMul(ivMul(alphaP, ivPoint(2)), d0DiffNorm), ivPoint(d0NormLo)).hi
    const totalShift = ivAdd(shiftIv, ivPoint(pgWeylHi))
    const invD0N2 = ivDiv(alphaP, d0N2)
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j <= i; j++) {
        const idx = i * 12 + j
        const pgRe = ivAdd(ivMul(d0Re[i]!, d0Re[j]!), ivMul(d0Im[i]!, d0Im[j]!))
        const pgIm = ivSub(ivMul(d0Im[i]!, d0Re[j]!), ivMul(d0Re[i]!, d0Im[j]!))
        let reV = ivAdd(ivMul(oneMEta, ivNew(_hreLo[idx]!, _hreHi[idx]!)), ivMul(pgRe, invD0N2))
        if (i === j) {
          reV = ivSub(reV, ivMul(penFac, ivPoint(diagDbSq[i]!)))
          if (extraDiag !== null) {
            reV = ivAdd(reV, ivPoint(ivMul(gammaIv, extraDiag[i]!).lo))
          }
          reV = ivSub(reV, totalShift)
          _mreLo[idx] = reV.lo
          _mreHi[idx] = reV.hi
          _mimLo[idx] = 0
          _mimHi[idx] = 0
        } else {
          const imV = ivAdd(ivMul(oneMEta, ivNew(_himLo[idx]!, _himHi[idx]!)), ivMul(pgIm, invD0N2))
          _mreLo[idx] = reV.lo
          _mreHi[idx] = reV.hi
          _mimLo[idx] = imV.lo
          _mimHi[idx] = imV.hi
        }
      }
    }
    return herm12CholeskyPdIv(_mreLo, _mreHi, _mimLo, _mimHi)
  }

  let minFluct = Infinity
  let minUv = Infinity
  let ok = true
  // Scan 100% of B_true(D_4) = {|k_i| <= pi, |k_0|+|k_1|+|k_2|+|k_3| <= 2 pi} fundamental B_4 simplex:
  // 0 <= i0 <= i1 <= i2 <= i3 <= lVol and i0 + i1 + i2 + i3 <= 2 * lVol.
  for (let i0 = 0; i0 <= lVol; i0++) {
    for (let i1 = i0; i1 <= lVol; i1++) {
      for (let i2 = i1; i2 <= lVol; i2++) {
        for (let i3 = i2; i3 <= lVol; i3++) {
          if (i0 + i1 + i2 + i3 > 2 * lVol) continue
          const kIv: [Iv, Iv, Iv, Iv] = [
            ivMul(ivRat(i0, lVol), piV),
            ivMul(ivRat(i1, lVol), piV),
            ivMul(ivRat(i2, lVol), piV),
            ivMul(ivRat(i3, lVol), piV),
          ]
          const qSq = evalQLinkSq(kIv)
          let minQDiagLo = Infinity
          for (let a = 0; a < 12; a++) {
            const dLo = ivMul(gammaIv, qSq[a]!).lo
            if (dLo < minQDiagLo) minQDiagLo = dLo
          }
          let pivF: number | null
          if ((i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) || minQDiagLo > cInfIv.hi) {
            pivF = minQDiagLo > cInfIv.hi ? minQDiagLo - cInfIv.hi : null
          } else {
            pivF = checkPointBox(kIv, qSq, alphaGIv, cInfIv)
          }
          if (pivF === null) {
            ok = false
          } else if (pivF < minFluct) {
            minFluct = pivF
          }
          if ((i2 + i3) * 2 >= lVol) {
            const pivU = checkPointBox(kIv, null, twoIv, cUvIv)
            if (pivU === null) {
              ok = false
            } else if (pivU < minUv) {
              minUv = pivU
            }
          }
        }
      }
    }
  }
  return { l: lVol, certified: ok, minFluctIvPivotLo: minFluct, minUvIvPivotLo: minUv }
}

interface C64 {
  readonly re: number
  readonly im: number
}

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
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
function matMulC(n: number, a: readonly C64[], b: readonly C64[]): C64[] {
  const out: C64[] = new Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc: C64 = { re: 0, im: 0 }
      for (let k = 0; k < n; k++) acc = cAdd(acc, cMul(a[i * n + k]!, b[k * n + j]!))
      out[i * n + j] = acc
    }
  }
  return out
}
function matExpC(n: number, a: readonly C64[]): C64[] {
  const sum: C64[] = new Array(n * n)
  let term: C64[] = new Array(n * n)
  for (let i = 0; i < n * n; i++) {
    sum[i] = { re: 0, im: 0 }
    term[i] = { re: 0, im: 0 }
  }
  for (let i = 0; i < n; i++) {
    sum[i * n + i] = { re: 1, im: 0 }
    term[i * n + i] = { re: 1, im: 0 }
  }
  for (let k = 1; k <= 28; k++) {
    term = matMulC(n, term, a).map((v) => cScale(v, 1 / k))
    for (let i = 0; i < n * n; i++) sum[i] = cAdd(sum[i]!, term[i]!)
  }
  return sum
}
function matFrobSq(a: readonly C64[]): number {
  let s = 0
  for (const v of a) s += cNormSq(v)
  return s
}
function su2Gen(v: readonly [number, number, number]): C64[] {
  return [
    { re: 0, im: v[2] },
    { re: v[1], im: v[0] },
    { re: -v[1], im: v[0] },
    { re: 0, im: -v[2] },
  ]
}
function su3Gen(v: readonly number[]): C64[] {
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

export interface F1AbsorbedBchSample {
  readonly delta: number
  readonly exactAction: number
  readonly chordalIdentityErr: number
  readonly f1AbsorptionIdentityErr: number
  readonly wKillingNorm: number
  readonly wF1AbsorbedUb: number
  readonly r3KillingNorm: number
  readonly r3KillingUb: number
  readonly boundHolds: boolean
}

export function auditF1AbsorbedBchSamples(n: 2 | 3): F1AbsorbedBchSample[] {
  const deltas = [0.01, 0.05, 0.1, 0.15, 0.2]
  const opRatio = n === 2 ? 1.0 : 2.0 / Math.sqrt(3)
  const comm = (x: readonly C64[], y: readonly C64[]): C64[] => {
    const xy = matMulC(n, x, y)
    const yx = matMulC(n, y, x)
    return xy.map((v, i) => cSub(v, yx[i]!))
  }
  const out: F1AbsorbedBchSample[] = []
  for (const delta of deltas) {
    const [a1, a2, a3] =
      n === 2
        ? [su2Gen([delta, 0, 0]), su2Gen([0, delta, 0]), su2Gen([0.6 * delta, 0, 0.8 * delta])]
        : (() => {
            const normK = (m: C64[]): C64[] => {
              const s = delta / Math.sqrt(0.5 * matFrobSq(m))
              return m.map((v) => cScale(v, s))
            }
            return [
              normK(su3Gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2])),
              normK(su3Gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1])),
              normK(su3Gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3])),
            ]
          })()
    const up = matMulC(n, matMulC(n, matExpC(n, a1!), matExpC(n, a2!)), matExpC(n, a3!))
    let reTr = 0
    for (let i = 0; i < n; i++) reTr += up[i * n + i]!.re
    const exactAction = 1 - reTr / n
    const upMI = up.map((v, idx) => {
      const i = Math.floor(idx / n)
      const j = idx % n
      return i === j ? cSub(v, { re: 1, im: 0 }) : v
    })
    const chordalIdentityErr = Math.abs(exactAction - matFrobSq(upMI) / (2 * n))
    const upA: C64[] = new Array(n * n)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        upA[i * n + j] = cScale(cSub(up[i * n + j]!, cConj(up[j * n + i]!)), 0.5)
      }
    }
    const f1 = a1!.map((v, i) => cAdd(cAdd(v, a2![i]!), a3![i]!))
    const c12 = comm(a1!, a2!)
    const c13 = comm(a1!, a3!)
    const c23 = comm(a2!, a3!)
    const wDirect = c12.map((v, i) => cScale(cAdd(cAdd(v, c13[i]!), c23[i]!), 0.5))
    const ca1f1 = comm(a1!, f1)
    const cf1a3 = comm(f1, a3!)
    const wId1 = ca1f1.map((v, i) => cScale(cAdd(v, c23[i]!), 0.5))
    const wId2 = cf1a3.map((v, i) => cScale(cAdd(v, c12[i]!), 0.5))
    const err1 = Math.sqrt(wDirect.reduce((acc, v, i) => acc + cNormSq(cSub(v, wId1[i]!)), 0))
    const err2 = Math.sqrt(wDirect.reduce((acc, v, i) => acc + cNormSq(cSub(v, wId2[i]!)), 0))
    const f1AbsorptionIdentityErr = Math.max(err1, err2)

    const k1 = Math.sqrt(0.5 * matFrobSq(a1!))
    const k2 = Math.sqrt(0.5 * matFrobSq(a2!))
    const k3 = Math.sqrt(0.5 * matFrobSq(a3!))
    const kf1 = Math.sqrt(0.5 * matFrobSq(f1))
    const wKillingNorm = Math.sqrt(0.5 * matFrobSq(wDirect))
    const wF1AbsorbedUb = delta * kf1 + Math.min(k1 * k2, k2 * k3)
    const r3 = upA.map((v, i) => cSub(cSub(v, f1[i]!), wDirect[i]!))
    const r3KillingNorm = Math.sqrt(0.5 * matFrobSq(r3))
    const x = 3 * opRatio * delta
    const gX = ((x * x) / 6) / (1 - x / 4)
    const r3KillingUb = gX * (k1 + k2 + k3)
    const boundHolds =
      chordalIdentityErr < 1e-13 &&
      f1AbsorptionIdentityErr < 1e-13 &&
      wKillingNorm <= wF1AbsorbedUb + 1e-15 &&
      r3KillingNorm <= r3KillingUb + 1e-15
    out.push({
      delta,
      exactAction,
      chordalIdentityErr,
      f1AbsorptionIdentityErr,
      wKillingNorm,
      wF1AbsorbedUb,
      r3KillingNorm,
      r3KillingUb,
      boundHolds,
    })
  }
  return out
}

export interface F1AbsorbedBalabanPoint {
  readonly label: string
  readonly lamFloor: number
  readonly deltaStar: number
  readonly epsStar: number
  readonly gTailUb: number
  readonly c0Quad: number
  readonly c0NlLo: number
  readonly coercivityRatioLo: number
  readonly cInfAllScaleLo: number
  readonly curvFactorLo: number
  readonly betaUv: number
  readonly lfPeierlsRateLo: number
  readonly compressionVsV216: number
}

export function evaluateF1AbsorbedBalabanIv(
  label: string,
  nColors: 2 | 3,
  lamLo: number,
  deltaStar: number,
  lnMuAllHi: number,
  v216BetaUv: number,
  commutatorCoeffNum = 8,
  commutatorCoeffDen = 3,
): F1AbsorbedBalabanPoint {
  const nIv = ivPoint(nColors)
  const lamIv = ivPoint(lamLo)
  const dIv = ivPoint(deltaStar)
  const three = ivPoint(3)
  const opRatio = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(three))
  const xIv = ivMul(ivMul(three, opRatio), dIv)
  const gIv = ivDiv(ivDiv(ivSq(xIv), ivPoint(6)), ivSub(IV_ONE, ivDiv(xIv, ivPoint(4))))
  const sqrtLam = ivSqrt(lamIv)
  const effSqrtLam = ivMul(ivSub(IV_ONE, dIv), sqrtLam)
  const sqrtM = ivAdd(
    ivMul(ivSqrt(ivRat(commutatorCoeffNum, commutatorCoeffDen)), dIv),
    ivMul(ivSqrt(ivPoint(24)), gIv),
  )
  const margin = ivSub(effSqrtLam, sqrtM)
  if (!(margin.lo > 0)) {
    throw new Error(`F1-absorbed Balaban coercivity violated at delta=${deltaStar}: margin=${margin.lo}`)
  }
  const epsStar = ivDiv(sqrtM, effSqrtLam).hi
  const c0Quad = ivDiv(lamIv, nIv).lo
  const c0NlIv = ivDiv(ivSq(margin), nIv)
  const gammaAct = ivDiv(ivPoint(8), nIv)
  const cInfAllScaleIv = ivDiv(IV_ONE, ivAdd(ivDiv(IV_ONE, c0NlIv), ivDiv(IV_ONE, ivMul(three, gammaAct))))
  const curvIv = ivSub(IV_ONE, ivDiv(ivSq(dIv), ivPoint(nColors === 2 ? 12 : 9)))
  const effD2 = ivMul(ivSq(dIv), curvIv)
  const rhs = ivDiv(ivMul(nIv, ivAdd(ivPoint(lnMuAllHi), IV_ONE)), effD2).hi
  let lo = 10
  let hi = Math.max(100, rhs * 25)
  while (hi / Math.log(hi) < rhs * 1.01) hi *= 2
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    if (ivDiv(mIv, lnIvPos(mIv)).lo >= rhs) hi = mid
    else lo = mid
  }
  let betaUv = Math.ceil(hi)
  while (ivDiv(ivPoint(betaUv), lnIvPos(ivPoint(betaUv))).lo < rhs) betaUv += 1
  const bIv = ivPoint(betaUv)
  const lfRateLo = ivSub(ivDiv(ivMul(bIv, effD2), nIv), ivPoint(lnMuAllHi)).lo
  return {
    label,
    lamFloor: lamLo,
    deltaStar,
    epsStar,
    gTailUb: gIv.hi,
    c0Quad,
    c0NlLo: c0NlIv.lo,
    coercivityRatioLo: c0NlIv.lo / c0Quad,
    cInfAllScaleLo: cInfAllScaleIv.lo,
    curvFactorLo: curvIv.lo,
    betaUv,
    lfPeierlsRateLo: lfRateLo,
    compressionVsV216: v216BetaUv / betaUv,
  }
}

export interface AllScaleRgTrajectory {
  readonly nColors: 2 | 3
  readonly b0Iv: Iv
  readonly alphaRg: number
  readonly cBch: number
  readonly deltaStar: number
  readonly betaUvStar: number
  readonly gStarSq: number
  readonly beta0IrExample: number
  readonly kMaxIrBlocking: number
  readonly uvGSqK0: number
  readonly uvGSqK50: number
  readonly uvGSqK200: number
  readonly uvDeltaK0: number
  readonly uvDeltaK50: number
  readonly uvDeltaK200: number
  readonly inductiveInvariantHoldsAllK: boolean
  readonly irMaxDeltaWithinStar: boolean
}

export function evaluateAllScaleRgTrajectoryIv(
  nColors: 2 | 3,
  deltaStar: number,
  betaUvStar: number,
  beta0Ir: number,
  alphaRg = 0.5,
): AllScaleRgTrajectory {
  const piV = piIv()
  const b0Iv = ivDiv(ivPoint(11 * nColors), ivMul(ivPoint(48), ivSq(piV)))
  const ln2Iv = lnIvPos(ivPoint(2))
  const cBch = Math.sqrt(8 / 3) + 1
  // Exact D_4 coupling normalization: by Theorem 4 (sum_{p=1}^{32} (Sigma_p^{mu nu})^2 = 4)
  // and D_4 site covolume 2 a^4, S_W^{D4} = (beta g^2 / N) S_YM, so g^2 = N / beta.
  // Evaluates the conditional algebraic RG recursion under a postulated contraction factor alphaRg.
  const nIv = ivPoint(nColors)
  const gStarSqIv = ivDiv(nIv, ivPoint(betaUvStar))
  const g0SqIv = ivDiv(nIv, ivPoint(beta0Ir))
  const invGapLo = ivSub(ivDiv(IV_ONE, g0SqIv), ivDiv(IV_ONE, gStarSqIv)).lo
  if (!(invGapLo > 0)) throw new Error('beta0Ir must exceed betaUvStar')
  const stepHi = ivMul(ivMul(ivPoint(2), b0Iv), ln2Iv).hi
  const kMaxIr = Math.max(0, Math.floor(invGapLo / stepHi))

  const gStar3Hi = ivPow(ivSqrt(gStarSqIv), 3).hi
  const steadyUb = (cBch * gStar3Hi) / (1 - alphaRg)
  const inductiveOk = alphaRg < 1 && steadyUb <= deltaStar

  let irOk = true
  let dIr = deltaStar * 0.25
  for (let k = 0; k <= kMaxIr; k++) {
    const den = ivSub(IV_ONE, ivMul(ivMul(ivMul(ivPoint(2 * k), b0Iv), g0SqIv), ln2Iv))
    const gk2 = ivDiv(g0SqIv, den)
    if (gk2.hi > gStarSqIv.hi + 1e-12) irOk = false
    const gk3 = ivPow(ivSqrt(gk2), 3).hi
    dIr = alphaRg * dIr + cBch * gk3
    if (dIr > deltaStar) irOk = false
  }

  let dUv = deltaStar
  const uvG2 = [0, 0, 0]
  const uvD = [0, 0, 0]
  for (let k = 0; k <= 200; k++) {
    const den = ivAdd(IV_ONE, ivMul(ivMul(ivMul(ivPoint(2 * k), b0Iv), gStarSqIv), ln2Iv))
    const gk2 = ivDiv(gStarSqIv, den)
    if (k === 0) {
      uvG2[0] = gk2.hi
      uvD[0] = dUv
    } else if (k === 50) {
      uvG2[1] = gk2.hi
      uvD[1] = dUv
    } else if (k === 200) {
      uvG2[2] = gk2.hi
      uvD[2] = dUv
    }
    const gk3 = ivPow(ivSqrt(gk2), 3).hi
    dUv = alphaRg * dUv + cBch * gk3
  }
  return {
    nColors,
    b0Iv,
    alphaRg,
    cBch,
    deltaStar,
    betaUvStar,
    gStarSq: gStarSqIv.hi,
    beta0IrExample: beta0Ir,
    kMaxIrBlocking: kMaxIr,
    uvGSqK0: uvG2[0]!,
    uvGSqK50: uvG2[1]!,
    uvGSqK200: uvG2[2]!,
    uvDeltaK0: uvD[0]!,
    uvDeltaK50: uvD[1]!,
    uvDeltaK200: uvD[2]!,
    inductiveInvariantHoldsAllK: inductiveOk && uvD[2]! < uvD[1]! && uvD[1]! < uvD[0]!,
    irMaxDeltaWithinStar: irOk,
  }
}

// =================================================================================================
// 2. PURE-INTERVAL STRONG-COUPLING PUSH (BHATIA-DAVIS + EXACT Z_lin + COLLATZ-WIELANDT + KP L^8)
// =================================================================================================

export function collatzWielandt2x2Iv(
  m00: Iv,
  m01: Iv,
  m10: Iv,
  m11: Iv,
): { readonly rho: Iv; readonly wU: number } {
  const tr = m00.hi + m11.hi
  const diff = m00.hi - m11.hi
  const disc = Math.sqrt(Math.max(0, diff * diff + 4 * m01.hi * m10.hi))
  const rhoEst = 0.5 * (tr + disc)
  const wRaw = m10.hi > 1e-12 ? Math.max(1e-6, (rhoEst - m11.hi) / m10.hi) : 1.0
  const wU = Math.round(wRaw * 100_000) / 100_000
  const wIv = ivPoint(wU)
  const r0 = ivDiv(ivAdd(ivMul(m00, wIv), m01), wIv)
  const r1 = ivAdd(ivMul(m10, wIv), m11)
  return { rho: ivNew(Math.min(r0.lo, r1.lo), Math.max(r0.hi, r1.hi)), wU }
}

export interface CharacterExpansionKpCert {
  readonly muD4Haar: Iv
  readonly muD4All: Iv
  readonly lnMuD4All: Iv
  readonly su2KpBetaC: number
  readonly su2KpBetaFail: number
  readonly su3KpBetaC: number
  readonly su3KpBetaFail: number
}

export function certifyCharacterExpansionKpIv(): CharacterExpansionKpCert {
  let lo = 1.13
  let hi = 1.15
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    const fIv = ivSub(ivSub(ivPow(mIv, 7), ivPow(mIv, 3)), IV_ONE)
    if (fIv.hi <= 0) lo = mid
    else if (fIv.lo >= 0) hi = mid
    else break
  }
  const uHaar = ivNew(lo, hi)
  const hHaar = ivPow(uHaar, 3)
  const muHaar = ivDiv(IV_ONE, ivDiv(ivSub(uHaar, IV_ONE), ivSq(hHaar)))
  const muAll = ivDiv(ivPow(ivPoint(14), 14), ivPow(ivPoint(13), 13))
  const lnMuAll = lnIvPos(muAll)
  const aIv = ivPoint(0.25)
  const expAd = expIvNonneg(ivPoint(0.3))
  const h3Haar = ivPow(hHaar, 3)
  const b8Su2 = ivSqrt(ivSqrt(ivSqrt(ivRat(7, 128))))
  const kpOk = (mIv: Iv): boolean => {
    const q = ivMul(mIv, muHaar)
    if (q.hi >= 0.99) return false
    const rStar = ivDiv(ivMul(ivMul(h3Haar, ivPow(mIv, 4)), ivPow(muHaar, 3)), ivSub(IV_ONE, q))
    return ivMul(ivPoint(6), rStar).hi < aIv.lo
  }
  let su2C = 0
  let su2F = 0
  for (let k = 1; k <= 200; k++) {
    const b = k * 0.001
    const bIv = ivRat(k, 1000)
    const z1 = ivDiv(ivMul(ivPoint(2), besselIIv(1, bIv)), bIv)
    const w = ivDiv(
      ivAdd(ivMul(b8Su2, expM1IvNonneg(bIv)), ivClampNonneg(ivSub(z1, IV_ONE))),
      z1,
    )
    if (kpOk(ivMul(expAd, w))) su2C = b
    else {
      su2F = b
      break
    }
  }
  const b8Su3 = ivSqrt(ivSqrt(ivSqrt(ivRat(1, 18))))
  let su3C = 0
  let su3F = 0
  for (let k = 1; k <= 250; k++) {
    const b = k * 0.001
    const bIv = ivRat(k, 1000)
    const z1 = su3BarsGreenCoeffIv(0, 0, ivDiv(bIv, ivPoint(3)))
    const w = ivDiv(
      ivAdd(ivMul(b8Su3, expM1IvNonneg(bIv)), ivClampNonneg(ivSub(z1, IV_ONE))),
      z1,
    )
    if (kpOk(ivMul(expAd, w))) su3C = b
    else {
      su3F = b
      break
    }
  }
  return {
    muD4Haar: muHaar,
    muD4All: muAll,
    lnMuD4All: lnMuAll,
    su2KpBetaC: su2C,
    su2KpBetaFail: su2F,
    su3KpBetaC: su3C,
    su3KpBetaFail: su3F,
  }
}

export interface S3K3SharpSup {
  readonly certified: boolean
  readonly rMax: number
  readonly subdivisions: number
  readonly k3SupHi: number
}

export function certifyS3K3SharpSupIv(
  rMax: number,
  nSub: number,
  useCorruptTailDenom = false,
): S3K3SharpSup {
  const rNear = 0.25
  const evalSeriesIv = (xIv: Iv): [Iv, Iv, Iv, Iv, Iv, Iv] => {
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
    const daDenom = useCorruptTailDenom ? (maxM + 1) * (maxM + 4) : maxM * (maxM + 3)
    const ratioDa = ivDiv(qIv, ivPoint(daDenom))
    const tailFacDa = ivDiv(ratioDa, ivSub(IV_ONE, ratioDa))
    const f1aFull = ivNew(f1a.lo, ivAdd(f1a, ivMul(lastF1, tailFac)).hi)
    const f2aFull = ivNew(f2a.lo, ivAdd(f2a, ivMul(lastF2, tailFac)).hi)
    const daFull = ivNew(da.lo, ivAdd(da, ivMul(lastDa, tailFacDa)).hi)
    const f1 = ivAdd(IV_ONE, ivMul(xIv, f1aFull))
    const f2 = ivAdd(IV_ONE, ivMul(xIv, f2aFull))
    const dVal = ivAdd(ivRat(1, 24), ivMul(xIv, daFull))
    return [f1, f2, dVal, f1aFull, f2aFull, daFull]
  }
  const xNear = ivSq(ivNew(0, rNear))
  const [f1N, f2N, dN, f1aN, f2aN, daN] = evalSeriesIv(xNear)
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
    const rkLo = k === 0 ? rNear : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k)), nIv)).lo
    const rkHi =
      k + 1 === nSub ? rMax : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k + 1)), nIv)).hi
    const rIv = ivNew(rkLo, rkHi)
    const xIv = ivSq(rIv)
    const [f1, f2, dVal] = evalSeriesIv(xIv)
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
  return { certified: nearOk && k3SupHi < 0.085, rMax, subdivisions: nSub, k3SupHi }
}

function logZ1Su2Iv(z: Iv): Iv {
  const evalPt = (zp: number): Iv => {
    if (zp === 0) return IV_ZERO
    const zIv = ivPoint(zp)
    if (zp < 1e-4) {
      const z2 = ivSq(zIv)
      const loZ1 = ivAdd(IV_ONE, ivDiv(z2, ivPoint(8)))
      const hiZ1 = ivAdd(loZ1, ivDiv(ivSq(z2), ivPoint(180)))
      return lnIvPos(ivNew(loZ1.lo, hiZ1.hi))
    }
    return lnIvPos(ivDiv(ivMul(ivPoint(2), besselIIv(1, zIv)), zIv))
  }
  return ivNew(Math.max(0, evalPt(z.lo).lo), evalPt(z.hi).hi)
}

function phiSu2PointIv(bIv: Iv, r: number): Iv {
  const rIv = ivPoint(r)
  const br = ivMul(bIv, rIv)
  if (br.hi < 1e-5) {
    const t1 = ivDiv(bIv, ivPoint(4))
    const t2 = ivDiv(ivMul(ivPow(bIv, 3), ivSq(rIv)), ivPoint(96))
    return ivNew(ivSub(t1, t2).lo, t1.hi)
  }
  return ivDiv(ivDiv(besselIIv(2, br), besselIIv(1, br)), rIv)
}

export function phi1BhatiaDavisSharpIv(omegaIv: Iv, muIv: Iv, gMaxIv: Iv): Iv {
  const mHiIv = ivPoint(expIvNonneg(omegaIv).hi)
  if (ivSub(mHiIv, IV_ONE).hi <= 0) return ivPoint(0.25)
  const sqrtMu = ivSqrt(muIv)
  const inv2SqrtMu = ivDiv(IV_ONE, ivMul(ivPoint(2), sqrtMu))
  const gDivSqrtMu = ivDiv(gMaxIv, sqrtMu)
  const quarter = ivPoint(0.25)
  const halfMPlus1 = ivScalePow2(ivAdd(mHiIv, IV_ONE), 0.5)
  const halfMMinus1 = ivScalePow2(ivSub(mHiIv, IV_ONE), 0.5)
  const nSub = 64
  const nIv = ivPoint(nSub)
  const spanIv = ivSub(mHiIv, IV_ONE)
  let maxHi = 0.25
  for (let j = 0; j < nSub; j++) {
    const za = j === 0 ? 1 : ivAdd(IV_ONE, ivDiv(ivMul(spanIv, ivPoint(j)), nIv)).lo
    const zb = j + 1 === nSub ? mHiIv.hi : ivAdd(IV_ONE, ivDiv(ivMul(spanIv, ivPoint(j + 1)), nIv)).hi
    const zIv = ivNew(za, zb)
    const z2Iv = ivSq(zIv)
    const midPeak = halfMPlus1.hi
    let bdNumHi: number
    if (za <= midPeak && zb >= midPeak) {
      bdNumHi = ivSq(halfMMinus1).hi
    } else {
      const va = ivMul(ivSub(mHiIv, ivPoint(za)), ivSub(ivPoint(za), IV_ONE)).hi
      const vb = ivMul(ivSub(mHiIv, ivPoint(zb)), ivSub(ivPoint(zb), IV_ONE)).hi
      bdNumHi = Math.max(0, va, vb)
    }
    const bd2Iv = ivDiv(ivNew(0, bdNumHi), z2Iv)
    const bdIv = ivSqrt(bd2Iv)
    const term3 = ivMul(bd2Iv, inv2SqrtMu)
    const b1 = ivAdd(
      ivAdd(ivMul(ivDiv(halfMPlus1, zIv), quarter), ivMul(ivDiv(halfMMinus1, zIv), inv2SqrtMu)),
      term3,
    )
    const b2 = ivAdd(ivAdd(quarter, ivMul(bdIv, gDivSqrtMu)), term3)
    const localUb = Math.min(b1.hi, b2.hi)
    if (localUb > maxHi) maxHi = localUb
  }
  return ivNew(0.25, maxHi)
}

export function certifiedAlpha13Su2L2Iv(bIv: Iv, rMax: number, nBins: number, muFloorIv: Iv): Iv {
  const two = ivPoint(2)
  const sqrtMuFloor = ivSqrt(muFloorIv)
  const nIv = ivPoint(nBins)
  const rmaxIv = ivPoint(rMax)
  const nT = 48
  const nTIv = ivPoint(nT)
  const piV = piIv()
  let maxUb = 0

  for (let i = 0; i < nBins; i++) {
    const rA = ivDiv(ivMul(rmaxIv, ivPoint(i)), nIv)
    const rB = ivDiv(ivMul(rmaxIv, ivPoint(i + 1)), nIv)
    const rLoMin = Math.max(0, ivSub(rA, IV_ONE).lo)
    const rHiMax = ivAdd(rB, IV_ONE).hi
    const pLo = phiSu2PointIv(bIv, rLoMin)
    const pHi = phiSu2PointIv(bIv, rHiMax)

    let sigmaIv: Iv
    if (i === 0 || rA.lo <= 1e-12) {
      sigmaIv = ivNew(pHi.lo, pLo.hi)
    } else {
      const rBin = ivNew(rA.lo, rB.hi)
      const zPlus = ivMul(bIv, ivAdd(rBin, IV_ONE))
      const sA = ivSub(rA, IV_ONE)
      const sB = ivSub(rB, IV_ONE)
      const dLo =
        rA.lo <= 1 && rB.hi >= 1
          ? 0
          : Math.min(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi))
      const dHi = Math.max(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi))
      const zMinus = ivMul(bIv, ivNew(dLo, dHi))
      const rawSig = ivDiv(ivSub(logZ1Su2Iv(zPlus), logZ1Su2Iv(zMinus)), ivMul(ivMul(two, bIv), rBin))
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
    const expOmIv = expIvNonneg(omegaIv)
    const kappaIv = ivMul(ivMul(bIv, ivNew(rA.lo, rB.hi)), sigmaIv)
    const mMeanHi =
      kappaIv.hi < 1e-6 ? ivDiv(kappaIv, ivPoint(4)).hi : besselRatioIv(2, ivPoint(kappaIv.hi)).hi
    const linFactorIv = phi1BhatiaDavisSharpIv(omegaIv, muFloorIv, ivAdd(IV_ONE, ivPoint(mMeanHi)))
    const linTermIv = ivMul(ivMul(ivMul(bIv, ivPoint(sigmaIv.hi)), ivPoint(rB.hi)), linFactorIv)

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
      const rStarMin = Math.min(rB.hi, Math.max(rA.lo, -tA))
      const rMinIv = ivPoint(rStarMin)
      const rho2Lo = Math.max(
        0,
        ivAdd(ivAdd(ivSq(rMinIv), IV_ONE), ivMul(ivMul(two, rMinIv), ivPoint(tA))).lo,
      )
      const rho2HiA = ivAdd(
        ivAdd(ivSq(ivPoint(rA.lo)), IV_ONE),
        ivMul(ivMul(two, ivPoint(rA.lo)), ivPoint(tB)),
      ).hi
      const rho2HiB = ivAdd(
        ivAdd(ivSq(ivPoint(rB.hi)), IV_ONE),
        ivMul(ivMul(two, ivPoint(rB.hi)), ivPoint(tB)),
      ).hi
      const rhoLo = ivSqrt(ivPoint(rho2Lo)).lo
      const rhoHi = ivSqrt(ivPoint(Math.max(rho2HiA, rho2HiB))).hi
      const phiSub = ivNew(phiSu2PointIv(bIv, rhoHi).lo, phiSu2PointIv(bIv, rhoLo).hi)
      const devHi = ivAbsHi(ivSub(phiSub, sigmaIv))
      const tMinAbs = tA <= 0 && tB >= 0 ? 0 : Math.min(Math.abs(tA), Math.abs(tB))
      const s2Hi = ivClampNonneg(ivSub(IV_ONE, ivSq(ivPoint(tMinAbs)))).hi
      const s32Hi = ivMul(ivPoint(s2Hi), ivSqrt(ivPoint(s2Hi))).hi
      const expHi = expIvNonneg(ivMul(ivPoint(kappaIv.hi), ivClampNonneg(ivAdd(ivPoint(tB), IV_ONE)))).hi
      const termNumHi = ivMul(
        ivMul(ivMul(ivPoint(expHi), ivPoint(s32Hi)), dtIv),
        ivSq(ivPoint(devHi)),
      ).hi
      numL2Hi = ivAdd(ivPoint(numL2Hi), ivPoint(termNumHi)).hi
    }
    const gL2Hi = ivSqrt(ivDiv(ivPoint(numL2Hi), ivPoint(denL2Lo))).hi
    const remTermIv = ivMul(ivMul(ivMul(bIv, ivPoint(gL2Hi)), ivPoint(rB.hi)), ivDiv(expOmIv, sqrtMuFloor))
    const ub = ivAdd(linTermIv, remTermIv).hi
    if (ub > maxUb) maxUb = ub
  }
  return ivNew(0, maxUb)
}

export interface Su2MultiLinkPoint {
  readonly beta: number
  readonly alpha13_7Upper: number
  readonly linB17Upper: number
  readonly linS13Upper: number
  readonly m00B17: number
  readonly m01B17: number
  readonly m10S13: number
  readonly m11S13: number
  readonly rhoB17S13Hi: number
  readonly wB17S13U: number
  readonly b17S13Certified: boolean
  readonly massGapB17S13Lower: number
}

export function evaluateSu2BhatiaDavisIv(
  beta: number,
  s3MuFloor: number,
  k3SupHi: number,
  a13Bins: number,
): Su2MultiLinkPoint {
  const bNum = Math.round(beta * 1000)
  const bIv = ivRat(bNum, 1000)
  const cIv = ivRat(bNum, 4000)
  const half = ivPoint(0.5)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const four = ivPoint(4)
  const six = ivPoint(6)
  const eight = ivPoint(8)
  const b7Iv = ivMul(bIv, ivPoint(7))

  const r2B = besselRatioIv(2, bIv)
  const r2_7B = besselRatioIv(2, b7Iv)
  const r2_8B = besselRatioIv(2, ivMul(eight, bIv))
  const a1Iv = ivMul(ivMul(ivMul(four, r2B), r2_7B), r2_7B)
  const da1Iv = ivMul(ivMul(bIv, r2B), r2_7B)

  let rNlIv = IV_ZERO
  let drNlIv = IV_ZERO
  for (let n = 3; n <= 15; n++) {
    const rnB = besselRatioIv(n, bIv)
    const rn7B = besselRatioIv(n, b7Iv)
    const rnm1_7B = besselRatioIv(n - 1, b7Iv)
    const nBase = ivMul(ivMul(rnB, rn7B), rn7B)
    const dnBase = ivMul(ivMul(ivMul(bIv, rnB), rn7B), rnm1_7B)
    rNlIv = ivAdd(rNlIv, ivMul(ivPoint(n * n), nBase))
    const radFac = n * n
    const tangFac = (n * (n * n - 1)) / 6
    drNlIv = ivAdd(drNlIv, ivMul(ivHypot(ivPoint(radFac), ivPoint(tangFac)), dnBase))
  }
  const halfB = ivMul(bIv, half)
  const half7B = ivMul(b7Iv, half)
  let fact16 = IV_ONE
  for (let k = 2; k <= 16; k++) fact16 = ivMul(fact16, ivPoint(k))
  const tailBase = ivDiv(ivMul(ivPow(halfB, 15), ivPow(half7B, 30)), ivPow(fact16, 3))
  rNlIv = ivAdd(rNlIv, ivNew(0, ivMul(ivPoint(512), tailBase).hi))
  const tailDn = ivDiv(ivMul(ivMul(bIv, tailBase), ivPoint(16)), half7B)
  drNlIv = ivAdd(drNlIv, ivNew(0, ivMul(ivPoint(2048), tailDn).hi))

  const denom1 = ivSub(IV_ONE, a1Iv)
  const denom2 = ivSub(IV_ONE, ivAdd(a1Iv, rNlIv))
  const omegaArm = ivAdd(
    ivDiv(ivMul(ivMul(half, a1Iv), a1Iv), denom1),
    ivDiv(ivMul(two, rNlIv), denom2),
  )
  const dlogNl = ivAdd(
    ivDiv(ivMul(ivMul(half, da1Iv), a1Iv), denom1),
    ivDiv(ivAdd(ivMul(da1Iv, rNlIv), drNlIv), denom2),
  )

  const muLinIv = ivPoint(s3MuFloor)
  const a13_7 = certifiedAlpha13Su2L2Iv(bIv, 7.0, a13Bins, muLinIv)
  const amp12 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(three, cIv)))
  const amp16 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(four, cIv)))
  const lPhi = ivMul(ivMul(ivDiv(cIv, ivSub(IV_ONE, ivSq(cIv))), bIv), ivAdd(r2_8B, cIv))
  const lC0 = ivMul(bIv, cIv)
  const k3Iv = ivNew(0, k3SupHi)

  const hB17Max = ivMul(eight, a1Iv)
  const gB17Max = ivAdd(IV_ONE, ivPoint(besselRatioIv(2, ivPoint(hB17Max.hi)).hi))
  const hS13Max = ivAdd(ivMul(two, bIv), ivMul(six, a1Iv))
  const gS13Max = ivAdd(IV_ONE, ivPoint(besselRatioIv(2, ivPoint(hS13Max.hi)).hi))

  const omB17 = ivAdd(ivMul(eight, omegaArm), ivMul(ivMul(ivMul(ivPoint(48), amp16), a13_7), lPhi))
  const effB17 = ivDiv(muLinIv, expIvNonneg(omB17))
  const linB17 = phi1BhatiaDavisSharpIv(omB17, muLinIv, gB17Max)
  const lDh17 = ivAdd(
    ivMul(ivMul(ivMul(three, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(ivPoint(12), bIv), k3Iv), da1Iv),
  )
  const d0aB17 = ivAdd(
    ivAdd(ivMul(da1Iv, linB17), ivDiv(dlogNl, ivSqrt(effB17))),
    ivAdd(
      ivDiv(ivMul(ivMul(ivMul(three, lC0), amp16), a13_7), effB17),
      ivDiv(ivMul(ivMul(lDh17, amp16), a13_7), ivSqrt(effB17)),
    ),
  )
  const m00B17 = ivMul(ivPoint(80), d0aB17)
  const m01B17 = ivMul(ivPoint(64), d0aB17)

  const omS13 = ivAdd(ivMul(six, omegaArm), ivMul(ivMul(ivMul(ivPoint(24), amp12), a13_7), lPhi))
  const effS13 = ivDiv(muLinIv, expIvNonneg(omS13))
  const linS13 = phi1BhatiaDavisSharpIv(omS13, muLinIv, gS13Max)
  const d00S13 = ivMul(bIv, linS13)
  const lDh13 = ivAdd(
    ivMul(ivMul(ivMul(two, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(eight, bIv), k3Iv), da1Iv),
  )
  const d0aS13 = ivAdd(
    ivAdd(ivMul(da1Iv, linS13), ivDiv(dlogNl, ivSqrt(effS13))),
    ivAdd(
      ivDiv(ivMul(ivMul(ivMul(two, lC0), amp12), a13_7), effS13),
      ivDiv(ivMul(ivMul(lDh13, amp12), a13_7), ivSqrt(effS13)),
    ),
  )
  const m10S13 = ivMul(ivPoint(18), d0aS13)
  const m11S13 = ivAdd(ivMul(two, d00S13), ivMul(ivPoint(114), d0aS13))

  const { rho, wU } = collatzWielandt2x2Iv(m00B17, m01B17, m10S13, m11S13)
  const ok = rho.hi < 1.0
  const gap = ok ? ivDiv(ivSub(IV_ZERO, lnIvPos(ivPoint(rho.hi))), two).lo : 0
  return {
    beta,
    alpha13_7Upper: a13_7.hi,
    linB17Upper: linB17.hi,
    linS13Upper: linS13.hi,
    m00B17: m00B17.hi,
    m01B17: m01B17.hi,
    m10S13: m10S13.hi,
    m11S13: m11S13.hi,
    rhoB17S13Hi: rho.hi,
    wB17S13U: wU,
    b17S13Certified: ok,
    massGapB17S13Lower: gap,
  }
}

// =================================================================================================
// 3. DETERMINISTIC 4D D_4 SU(2) TORUS, SPLITMIX64, LUSCHER RK3 WILSON FLOW & DELTA(27) CONTROL
// =================================================================================================

export class SplitMix64 {
  private state: bigint
  constructor(seed: bigint) {
    this.state = BigInt.asUintN(64, seed)
  }
  nextU64(): bigint {
    this.state = BigInt.asUintN(64, this.state + 0x9e3779b97f4a7c15n)
    let z = this.state
    z = BigInt.asUintN(64, (z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n)
    z = BigInt.asUintN(64, (z ^ (z >> 27n)) * 0x94d049bb133111ebn)
    return BigInt.asUintN(64, z ^ (z >> 31n))
  }
  uniformOpen(): number {
    const u = Number(this.nextU64() >> 11n) / 9007199254740992
    return Math.min(1 - 1e-15, Math.max(1e-15, u))
  }
}

export interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

export const QUAT_ID: Quat = { a0: 1, a1: 0, a2: 0, a3: 0 }

export function quatAdd(x: Quat, y: Quat): Quat {
  return { a0: x.a0 + y.a0, a1: x.a1 + y.a1, a2: x.a2 + y.a2, a3: x.a3 + y.a3 }
}
export function quatDag(x: Quat): Quat {
  return { a0: x.a0, a1: -x.a1, a2: -x.a2, a3: -x.a3 }
}
export function quatMul(x: Quat, y: Quat): Quat {
  return {
    a0: x.a0 * y.a0 - x.a1 * y.a1 - x.a2 * y.a2 - x.a3 * y.a3,
    a1: x.a0 * y.a1 + x.a1 * y.a0 + x.a2 * y.a3 - x.a3 * y.a2,
    a2: x.a0 * y.a2 - x.a1 * y.a3 + x.a2 * y.a0 + x.a3 * y.a1,
    a3: x.a0 * y.a3 + x.a1 * y.a2 - x.a2 * y.a1 + x.a3 * y.a0,
  }
}
export function quatNormSq(x: Quat): number {
  return x.a0 * x.a0 + x.a1 * x.a1 + x.a2 * x.a2 + x.a3 * x.a3
}
export function quatNormalize(x: Quat): Quat {
  const n = Math.sqrt(quatNormSq(x))
  return { a0: x.a0 / n, a1: x.a1 / n, a2: x.a2 / n, a3: x.a3 / n }
}
export function quatExpSu2(w0: number, w1: number, w2: number): Quat {
  const n = Math.sqrt(w0 * w0 + w1 * w1 + w2 * w2)
  if (n < 1e-12) {
    const c = 1 - 0.5 * n * n
    const s = 1 - (n * n) / 6
    return quatNormalize({ a0: c, a1: s * w0, a2: s * w1, a3: s * w2 })
  }
  const s = Math.sin(n) / n
  return { a0: Math.cos(n), a1: s * w0, a2: s * w1, a3: s * w2 }
}
export function quatRandomHaar(rng: SplitMix64): Quat {
  const g = (): number => {
    const u1 = rng.uniformOpen()
    const u2 = rng.uniformOpen()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  }
  return quatNormalize({ a0: g(), a1: g(), a2: g(), a3: g() })
}

export interface D4Torus {
  readonly l: number
  readonly nSites: number
  readonly nLinks: number
  readonly nTris: number
  readonly tris: ReadonlyArray<readonly [number, number, number]>
  readonly linkStaples: ReadonlyArray<ReadonlyArray<readonly [number, number, boolean]>>
}

function d4PrimCoords(v: Site4): [number, number, number, number] {
  const s = v[0] + v[1] + v[2] + v[3]
  return [s / 2, (v[0] - v[1] - v[2] - v[3]) / 2, -(v[2] + v[3]), -v[3]]
}

export function buildD4Torus(l: number): D4Torus {
  const pos12 = d4PosRoots12()
  const tris32 = d4Tris32(pos12)
  const prim12 = pos12.map(d4PrimCoords)
  const nSites = l * l * l * l
  const nLinks = nSites * 12
  const siteIdx = (c0: number, c1: number, c2: number, c3: number): number =>
    (((c0 * l + c1) * l + c2) * l + c3)
  const shift = (c: readonly [number, number, number, number], d: readonly [number, number, number, number]): number =>
    siteIdx(
      (((c[0] + d[0]) % l) + l) % l,
      (((c[1] + d[1]) % l) + l) % l,
      (((c[2] + d[2]) % l) + l) % l,
      (((c[3] + d[3]) % l) + l) % l,
    )
  const tris: Array<[number, number, number]> = []
  const linkStaples: Array<Array<[number, number, boolean]>> = Array.from({ length: nLinks }, () => [])
  for (let c0 = 0; c0 < l; c0++) {
    for (let c1 = 0; c1 < l; c1++) {
      for (let c2 = 0; c2 < l; c2++) {
        for (let c3 = 0; c3 < l; c3++) {
          const x = siteIdx(c0, c1, c2, c3)
          const cc: [number, number, number, number] = [c0, c1, c2, c3]
          for (const t of tris32) {
            let l0: number
            let l1: number
            let l2: number
            if (t.sgn === 1) {
              const xa = shift(cc, prim12[t.a]!)
              l0 = x * 12 + t.a
              l1 = xa * 12 + t.c
              l2 = x * 12 + t.b
            } else {
              const xb = shift(cc, prim12[t.b]!)
              l0 = x * 12 + t.b
              l1 = xb * 12 + t.c
              l2 = x * 12 + t.a
            }
            tris.push([l0, l1, l2])
            linkStaples[l0]!.push([l1, l2, false])
            linkStaples[l1]!.push([l2, l0, true])
            linkStaples[l2]!.push([l0, l1, false])
          }
        }
      }
    }
  }
  return { l, nSites, nLinks, nTris: tris.length, tris, linkStaples }
}

export function meanPlaqSu2(torus: D4Torus, links: readonly Quat[]): number {
  let acc = 0
  for (const [l0, l1, l2] of torus.tris) {
    acc += quatMul(quatMul(links[l0]!, links[l1]!), quatDag(links[l2]!)).a0
  }
  return acc / torus.nTris
}

export function wilsonFlowRk3StepSu2(
  torus: D4Torus,
  links: Quat[],
  z0: Float64Array,
  z1: Float64Array,
  z2: Float64Array,
  dt: number,
  corruptSign = false,
): void {
  const sign = corruptSign ? -1 : 1
  const computeForce = (cur: readonly Quat[], out: Float64Array): void => {
    for (let e = 0; e < torus.nLinks; e++) {
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0
      for (const [a, b, isMid] of torus.linkStaples[e]!) {
        const st = isMid ? quatMul(quatDag(cur[a]!), cur[b]!) : quatMul(cur[a]!, quatDag(cur[b]!))
        s0 += st.a0
        s1 += st.a1
        s2 += st.a2
        s3 += st.a3
      }
      const x = quatMul(cur[e]!, { a0: s0, a1: s1, a2: s2, a3: s3 })
      out[e * 3] = sign * -x.a1
      out[e * 3 + 1] = sign * -x.a2
      out[e * 3 + 2] = sign * -x.a3
    }
  }
  // Exact 3rd-order Luscher RK3 (b = (1/4, 0, 3/4), c = (0, 1/4, 2/3), a21 = 1/4, a31 = -2/9, a32 = 8/9)
  computeForce(links, z0)
  for (let e = 0; e < torus.nLinks; e++) {
    links[e] = quatNormalize(
      quatMul(quatExpSu2(0.25 * dt * z0[e * 3]!, 0.25 * dt * z0[e * 3 + 1]!, 0.25 * dt * z0[e * 3 + 2]!), links[e]!),
    )
  }
  computeForce(links, z1)
  for (let e = 0; e < torus.nLinks; e++) {
    const w0 = dt * ((8 / 9) * z1[e * 3]! - (17 / 36) * z0[e * 3]!)
    const w1 = dt * ((8 / 9) * z1[e * 3 + 1]! - (17 / 36) * z0[e * 3 + 1]!)
    const w2 = dt * ((8 / 9) * z1[e * 3 + 2]! - (17 / 36) * z0[e * 3 + 2]!)
    links[e] = quatNormalize(quatMul(quatExpSu2(w0, w1, w2), links[e]!))
  }
  computeForce(links, z2)
  for (let e = 0; e < torus.nLinks; e++) {
    const w0 = dt * (0.75 * z2[e * 3]! - (8 / 9) * z1[e * 3]! + (17 / 36) * z0[e * 3]!)
    const w1 = dt * (0.75 * z2[e * 3 + 1]! - (8 / 9) * z1[e * 3 + 1]! + (17 / 36) * z0[e * 3 + 1]!)
    const w2 = dt * (0.75 * z2[e * 3 + 2]! - (8 / 9) * z1[e * 3 + 2]! + (17 / 36) * z0[e * 3 + 2]!)
    links[e] = quatNormalize(quatMul(quatExpSu2(w0, w1, w2), links[e]!))
  }
}

export function checkWilsonFlowRk3ButcherConditions(): {
  readonly ok: boolean
  readonly maxErr: number
} {
  const b1 = 1 / 4
  const b2 = 0
  const b3 = 3 / 4
  const c1 = 0
  const c2 = 1 / 4
  const c3 = 2 / 3
  const a21 = 1 / 4
  const a31 = -2 / 9
  const a32 = 8 / 9
  const e1 = Math.abs(b1 + b2 + b3 - 1)
  const e2 = Math.abs(b1 * c1 + b2 * c2 + b3 * c3 - 0.5)
  const e3 = Math.abs(b1 * c1 * c1 + b2 * c2 * c2 + b3 * c3 * c3 - 1 / 3)
  const e4 = Math.abs(b3 * a32 * c2 - 1 / 6)
  const e5 = Math.abs(a21 - c2)
  const e6 = Math.abs(a31 + a32 - c3)
  const maxErr = Math.max(e1, e2, e3, e4, e5, e6)
  return { ok: maxErr < 1e-14, maxErr }
}

export function buildDelta27TracePartition(): {
  readonly order: number
  readonly nIdentity: number
  readonly nCenter: number
  readonly nZeroTrace: number
  readonly minNonzeroGap: number
} {
  const th = (2 * Math.PI) / 3
  const om: C64 = { re: Math.cos(th), im: Math.sin(th) }
  const powOm = (k: number): C64 => {
    const m = ((k % 3) + 3) % 3
    if (m === 0) return { re: 1, im: 0 }
    if (m === 1) return om
    return { re: om.re, im: -om.im }
  }
  let nIdentity = 0
  let nCenter = 0
  let nZeroTrace = 0
  let minNonzeroGap = Infinity
  for (let p = 0; p < 3; p++) {
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const d0 = powOm(a)
        const d1 = powOm(b)
        const d2 = powOm(-a - b)
        const reTr = p === 0 ? d0.re + d1.re + d2.re : 0
        const plaq = reTr / 3
        const gap = 1 - plaq
        if (Math.abs(plaq - 1) < 1e-12) nIdentity++
        else if (Math.abs(plaq + 0.5) < 1e-12) {
          nCenter++
          if (gap < minNonzeroGap) minNonzeroGap = gap
        } else {
          nZeroTrace++
          if (gap < minNonzeroGap) minNonzeroGap = gap
        }
      }
    }
  }
  return { order: 27, nIdentity, nCenter, nZeroTrace, minNonzeroGap }
}

export function madrasSokalStats(xs: readonly number[]): {
  readonly mean: number
  readonly err: number
  readonly tauInt: number
} {
  const n = xs.length
  if (n < 2) return { mean: xs[0] ?? 0, err: 0, tauInt: 0.5 }
  let sum = 0
  for (const x of xs) sum += x
  const mean = sum / n
  let g0 = 0
  for (const x of xs) g0 += (x - mean) * (x - mean)
  g0 /= n
  if (g0 < 1e-24) return { mean, err: 0, tauInt: 0.5 }
  let tau = 0.5
  const maxLag = Math.min(Math.floor(n / 2), 64)
  for (let t = 1; t <= maxLag; t++) {
    let gt = 0
    for (let i = 0; i < n - t; i++) gt += (xs[i]! - mean) * (xs[i + t]! - mean)
    gt /= n - t
    const rho = gt / g0
    if (rho <= 0) break
    tau += rho
    if (t >= 6 * tau) break
  }
  const err = Math.sqrt(Math.max(0, (2 * tau * g0) / n))
  return { mean, err, tauInt: tau }
}

